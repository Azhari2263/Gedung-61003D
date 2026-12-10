/**
 * Modul Teras Depan (Porte-Cochere, Tangga, Ramp, Pintu Lobi),
 * Menara Logo BPS, Atap Pelana Dayak Bertingkat, dan Atap Utama + Parapet
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.PorchAndRoof = (function () {
  const S = window.BPS3D.Specs;
  const H = window.BPS3D.Helpers;

  /**
   * Membuat Pilar Utama Teras Depan dengan bukaan jendela heksagonal lancip atas-bawah
   */
  function buildFrontPorchPier(sideSign, mats) {
    const L = S.levels;
    const P = S.porch;
    const elDim = (window.BPS3D.Dimensions && window.BPS3D.Dimensions.getState().elements) || {};
    const effPortalHalfW = elDim.lobbyPortalWidth ? elDim.lobbyPortalWidth * 0.5 : P.portalHalfWidth;
    const g = new THREE.Group();
    const pierH = L.l2SoffitY - L.drivePorchY; // 5.00 m (Y = 0.85 .. 5.85)
    const pierW = Math.max(1.2, P.halfWidth - effPortalHalfW);
    const pierD = S.gridZ.porchPierDepth;      // 0.72 m
    const pierCX = sideSign * (effPortalHalfW + pierW * 0.5);
    const pierZ = S.gridZ.porchFrontZ - pierD * 0.5;

    // Koordinat lokal relatif terhadap (pierCX, Y = drivePorchY)
    const shape = new THREE.Shape();
    shape.moveTo(-pierW * 0.5, 0);
    shape.lineTo(pierW * 0.5, 0);
    shape.lineTo(pierW * 0.5, pierH);
    shape.lineTo(-pierW * 0.5, pierH);
    shape.closePath();

    // Lubang jendela heksagonal lancip atas & bawah
    const hw = P.hexWinW * 0.5;
    const localHexX = 0;
    const yBot = 1.05;
    const yMidBot = 1.40;
    const yMidTop = 2.95;
    const yTop = 3.30;

    const hole = new THREE.Path();
    hole.moveTo(localHexX, yBot);
    hole.lineTo(localHexX + hw, yMidBot);
    hole.lineTo(localHexX + hw, yMidTop);
    hole.lineTo(localHexX, yTop);
    hole.lineTo(localHexX - hw, yMidTop);
    hole.lineTo(localHexX - hw, yMidBot);
    hole.closePath();
    shape.holes.push(hole);

    const geom = new THREE.ExtrudeGeometry(shape, { depth: pierD, bevelEnabled: false });
    geom.translate(0, 0, -pierD * 0.5);
    const pierMesh = new THREE.Mesh(geom, mats.wallMid);
    pierMesh.position.set(pierCX, L.drivePorchY, pierZ);
    H.enableShadows(pierMesh, true, true);
    g.add(pierMesh);

    // Kaca & bingkai jendela heksagonal (segitiga bawah terisi abu terang sesuai detail_p1_side_stone_kerawang)
    const glassShape = new THREE.Shape();
    glassShape.moveTo(localHexX - hw + 0.04, yMidBot + 0.02);
    glassShape.lineTo(localHexX + hw - 0.04, yMidBot + 0.02);
    glassShape.lineTo(localHexX + hw - 0.04, yMidTop - 0.02);
    glassShape.lineTo(localHexX, yTop - 0.04);
    glassShape.lineTo(localHexX - hw + 0.04, yMidTop - 0.02);
    glassShape.closePath();
    const glassMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(glassShape, { depth: 0.05, bevelEnabled: false }),
      mats.glassCurtain
    );
    glassMesh.position.set(pierCX, L.drivePorchY, pierZ - 0.025);
    g.add(glassMesh);

    // Kusen putih bingkai heksagonal + lis vertikal pilaster sisi dalam pilar
    const sillTri = new THREE.Shape();
    sillTri.moveTo(localHexX, yBot + 0.04);
    sillTri.lineTo(localHexX + hw - 0.04, yMidBot + 0.02);
    sillTri.lineTo(localHexX - hw + 0.04, yMidBot + 0.02);
    sillTri.closePath();
    const sillMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sillTri, { depth: 0.14, bevelEnabled: false }),
      mats.concreteLight
    );
    sillMesh.position.set(pierCX, L.drivePorchY, pierZ - 0.07);
    g.add(sillMesh);

    // Garis frame putih mengelilingi lubang heksagonal
    const framePts = [
      [localHexX, yBot], [localHexX + hw, yMidBot], [localHexX + hw, yMidTop],
      [localHexX, yTop], [localHexX - hw, yMidTop], [localHexX - hw, yMidBot]
    ];
    for (let i = 0; i < framePts.length; i++) {
      const a = framePts[i];
      const b = framePts[(i + 1) % framePts.length];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, len, pierD * 0.45), mats.aluminum);
      bar.position.set(pierCX + (a[0] + b[0]) * 0.5, L.drivePorchY + (a[1] + b[1]) * 0.5, pierZ + pierD * 0.28);
      bar.rotation.z = Math.atan2(dy, dx) - Math.PI / 2;
      g.add(bar);
    }

    // Pilaster dalam & luar pilar depan (seperti tampak pada crop_p2_building_closeup)
    H.addBoxBot(g, 0.36, pierH, pierD + 0.12, sideSign * (effPortalHalfW + 0.18), L.drivePorchY, pierZ, mats.wallMid);

    return g;
  }

  /**
   * Anak tangga luar, porte-cochere, tangga dalam 8 trap, ramp difabel + railing, dan pintu lobi
   */
  function buildApproachAndLobby(mats) {
    const g = new THREE.Group();
    g.name = "Tangga_Ramp_Dan_Lobi";
    const L = S.levels;
    const P = S.porch;
    const Zfront = S.gridZ.frontWallZ;
    const Zporch = S.gridZ.porchFrontZ;

    // 1. Tangga Luar (5 anak tangga dari pelataran Y=0.00 ke dek porte-cochere Y=0.85 m)
    const outerSteps = 5;
    const outerRise = L.drivePorchY / outerSteps;
    const outerTread = 0.34;
    const outerZStart = Zporch + 1.15;
    for (let i = 0; i < outerSteps; i++) {
      const stepY = (i + 1) * outerRise;
      const stepZ = outerZStart + (outerSteps - 1 - i) * outerTread;
      const stepD = outerTread + 0.05;
      H.addBoxBot(g, P.halfWidth * 2 + 0.2, stepY, stepD, 0, 0, stepZ - stepD * 0.5, i % 2 === 0 ? mats.stairStep : mats.stairRiserDark);
    }
    // Boks pendaratan tengah kecil di dasar tangga luar (sesuai crop_p2_building_closeup)
    H.addBoxBot(g, 2.65, 0.34, 1.05, 0, 0, outerZStart + outerSteps * outerTread + 0.25, mats.stairStep);

    // 2. Dek Porte-Cochere (Y = 0.85 m) menghubungkan tangga luar ke jalur aspal melengkung
    const deckZ0 = Zfront + 2.45; // Z = 28.125
    const deckZ1 = outerZStart;   // Z = 32.55
    H.addBoxBot(g, P.halfWidth * 2 + 0.2, L.drivePorchY, deckZ1 - deckZ0, 0, 0, (deckZ0 + deckZ1) * 0.5, mats.asphalt);

    // 3. Tangga Dalam Lobi (8 anak tangga dari Y=0.85 m ke Y=2.25 m) + Ramp Kiri
    const innerSteps = 8;
    const innerRise = (L.l1TopY - L.drivePorchY) / innerSteps;
    const innerTread = 0.30;
    const innerZFront = Zfront + 2.45;
    const innerW = 6.20;
    const innerCX = 1.22; // X = -1.88 .. +4.325 (sisi kiri disisakan untuk ramp)

    for (let i = 0; i < innerSteps; i++) {
      const h = (i + 1) * innerRise;
      const z = innerZFront - i * innerTread;
      H.addBoxBot(g, innerW, L.drivePorchY + h, innerTread + 0.02, innerCX, 0, z - innerTread * 0.5, i % 2 === 0 ? mats.stairStep : mats.stairRiserDark);
    }

    // Teras atas lobi di belakang tangga (Z = Zfront .. Zfront + 0.35)
    H.addBoxBot(g, P.halfWidth * 2, L.l1TopY, 0.45, 0, 0, Zfront + 0.12, mats.stairStep);

    // Ramp Aksesibilitas Difabel di sebelah kiri tangga dalam (X = -4.25 .. -1.95 m)
    const rampW = 1.25;
    const rampX = -3.40;
    const rampZ0 = Zfront + 0.25;
    const rampZ1 = Zfront + 3.25;
    const rampLen = rampZ1 - rampZ0;
    const rampRise = L.l1TopY - L.drivePorchY;
    const rampAng = Math.atan2(rampRise, rampLen);
    const rampHyp = Math.hypot(rampLen, rampRise);

    // Dinding penyangga bawah ramp
    const rampBasePts = [
      [rampZ0, L.drivePorchY],
      [rampZ1, L.drivePorchY],
      [rampZ0, L.l1TopY]
    ];
    const rampSupport = H.createExtrudedShape(rampBasePts, rampW, mats.concreteLight);
    rampSupport.rotation.y = Math.PI / 2;
    rampSupport.position.x = rampX;
    g.add(rampSupport);

    const rampDeck = new THREE.Mesh(new THREE.BoxGeometry(rampW, 0.14, rampHyp), mats.stairStep);
    rampDeck.position.set(rampX, (L.drivePorchY + L.l1TopY) * 0.5 + 0.04, (rampZ0 + rampZ1) * 0.5);
    rampDeck.rotation.x = rampAng;
    H.enableShadows(rampDeck, true, true);
    g.add(rampDeck);

    // Railing stainless 3 batang sepanjang sisi luar ramp
    for (const rxOff of [-rampW * 0.46, rampW * 0.46]) {
      const rx = rampX + rxOff;
      for (let p = 0; p <= 4; p++) {
        const t = p / 4;
        const pz = rampZ0 + t * rampLen;
        const py = L.l1TopY - t * rampRise;
        H.addBoxBot(g, 0.045, 0.92, 0.045, rx, py, pz, mats.stainlessMetal);
      }
      for (const railH of [0.35, 0.62, 0.90]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, rampHyp + 0.1), mats.stainlessMetal);
        rail.position.set(rx, (L.drivePorchY + L.l1TopY) * 0.5 + railH, (rampZ0 + rampZ1) * 0.5);
        rail.rotation.x = rampAng;
        g.add(rail);
      }
    }

    // Kolom penyangga teras tengah kiri (seperti pada p2_stairs_zoom)
    H.addBoxBot(g, 0.44, L.l2SoffitY - L.drivePorchY, 0.44, -2.05, L.drivePorchY, Zfront + 2.35, mats.concreteLight);

    // 4. Pintu Masuk Utama Lobi (Kusen biru + pintu kaca geser ganda + aksen oranye kiri)
    const elDim = (window.BPS3D.Dimensions && window.BPS3D.Dimensions.getState().elements) || {};
    const effPortalHalfW = elDim.lobbyPortalWidth ? elDim.lobbyPortalWidth * 0.5 : P.portalHalfWidth;
    const portalH = L.l2SoffitY - L.l1TopY; // 3.60 m
    const portalW = effPortalHalfW * 2;
    // Kusen biru keliling
    H.addBoxBot(g, portalW, 0.55, 0.24, 0, L.l2SoffitY - 0.55, Zfront - 0.02, mats.blueDoorFrame);
    H.addBoxBot(g, 0.22, portalH, 0.24, -effPortalHalfW + 0.11, L.l1TopY, Zfront - 0.02, mats.blueDoorFrame);
    H.addBoxBot(g, 0.22, portalH, 0.24, effPortalHalfW - 0.11, L.l1TopY, Zfront - 0.02, mats.blueDoorFrame);

    // Daun pintu kaca ganda
    const doorW = portalW - 0.44;
    const doorH = portalH - 0.58;
    H.addBoxBot(g, doorW, doorH, 0.06, 0, L.l1TopY, Zfront - 0.06, mats.glassDoor);
    // Garis belah tengah pintu + handle + 3 stiker frosted kecil
    H.addBoxBot(g, 0.04, doorH, 0.08, 0, L.l1TopY, Zfront - 0.04, mats.aluminum);
    H.addBoxBot(g, 0.04, 0.75, 0.08, -0.10, L.l1TopY + 0.95, Zfront, mats.stainlessMetal);
    H.addBoxBot(g, 0.04, 0.75, 0.08, 0.10, L.l1TopY + 0.95, Zfront, mats.stainlessMetal);
    const stickerOff = doorW * 0.28;
    for (const sx of [-stickerOff, 0, stickerOff]) {
      H.addBox(g, 0.34, 0.11, 0.02, sx, L.l1TopY + 2.25, Zfront - 0.02, mats.aluminum, false, false);
    }

    // Dinding aksen oranye di sisi kiri teras dalam (sesuai crop_p2_building_closeup)
    const sideWallW = Math.max(0.8, P.halfWidth - effPortalHalfW);
    const sideWallCX = effPortalHalfW + sideWallW * 0.5;
    H.addBoxBot(g, sideWallW, portalH, 0.26, -sideWallCX, L.l1TopY, Zfront - 0.04, mats.orangeAccent);
    H.addBoxBot(g, sideWallW, portalH, 0.26, sideWallCX, L.l1TopY, Zfront - 0.04, mats.wallMid);

    return g;
  }

  /**
   * Kotak Teras Lantai 2 (6 Jendela celah vertikal + Kisi Belah Ketupat 3 sisi)
   */
  function buildPorchFloor2(mats) {
    const g = new THREE.Group();
    g.name = "Teras_Lantai_2";
    const L = S.levels;
    const P = S.porch;
    const Z0 = S.gridZ.frontWallZ;
    const Z1 = S.gridZ.porchFrontZ;
    const depth = Z1 - Z0;
    const midZ = (Z0 + Z1) * 0.5;
    const W = P.halfWidth * 2; // 8.65 m

    // Balok lantai bawah (Y = 5.85 .. 6.40 m) & plafon atas (Y = 10.50 .. 11.05 m)
    const porchFloorSlab = H.addBoxBot(g, W + 0.14, L.l2TopY - L.l2SoffitY, depth + 0.12, 0, L.l2SoffitY, midZ, mats.concreteLight);
    porchFloorSlab.name = "Teras_Lantai_2_Lantai";
    const porchCeilSlab = H.addBoxBot(g, W + 0.14, L.l3TopY - L.l3SoffitY, depth + 0.12, 0, L.l3SoffitY, midZ, mats.concreteLight);
    porchCeilSlab.name = "Teras_Lantai_2_Plafond";
    porchCeilSlab.userData.floorLevel = "l3";

    // Zona Dinding Bawah Lantai 2 (Y = 6.40 .. 8.55 m)
    const wallBotY = L.l2TopY;
    const wallTopY = 8.55;
    const wallH = wallTopY - wallBotY;
    const wallCY = (wallBotY + wallTopY) * 0.5;

    // Dinding depan dengan 6 bukaan jendela vertikal (1 + 4 + 1)
    const slitXs = [-3.20, -1.42, -0.48, 0.48, 1.42, 3.20];
    const slitW = 0.42;
    const slitH = 1.02;
    const frontShape = new THREE.Shape();
    frontShape.moveTo(-P.halfWidth, 0);
    frontShape.lineTo(P.halfWidth, 0);
    frontShape.lineTo(P.halfWidth, wallH);
    frontShape.lineTo(-P.halfWidth, wallH);
    frontShape.closePath();

    slitXs.forEach((sx) => {
      const hole = new THREE.Path();
      const y0 = (wallH - slitH) * 0.5;
      hole.moveTo(sx - slitW * 0.5, y0);
      hole.lineTo(sx + slitW * 0.5, y0);
      hole.lineTo(sx + slitW * 0.5, y0 + slitH);
      hole.lineTo(sx - slitW * 0.5, y0 + slitH);
      hole.closePath();
      frontShape.holes.push(hole);

      // Kaca celah gelap
      H.addBox(g, slitW, slitH, 0.04, sx, wallCY, Z1 - 0.14, mats.glassCurtain, false, true);
    });

    const fWallGeom = new THREE.ExtrudeGeometry(frontShape, { depth: 0.24, bevelEnabled: false });
    const fWall = new THREE.Mesh(fWallGeom, mats.wallMid);
    fWall.position.set(0, wallBotY, Z1 - 0.24);
    H.enableShadows(fWall, true, true);
    g.add(fWall);

    // 4 pilaster vertikal tipis pada fasad teras Lt.2 (sesuai detail_p1_porch_lattice)
    for (const px of [-P.halfWidth + 0.18, -2.15, 2.15, P.halfWidth - 0.18]) {
      H.addBoxBot(g, 0.26, wallH, 0.08, px, wallBotY, Z1 + 0.02, mats.wallMid);
    }

    // Dinding samping kiri & kanan teras Lt.2 dengan 1 celah jendela vertikal di tengah
    for (const sideSign of [-1, 1]) {
      const sShape = new THREE.Shape();
      sShape.moveTo(-depth * 0.5, 0);
      sShape.lineTo(depth * 0.5, 0);
      sShape.lineTo(depth * 0.5, wallH);
      sShape.lineTo(-depth * 0.5, wallH);
      sShape.closePath();

      const hole = new THREE.Path();
      const y0 = (wallH - slitH) * 0.5;
      hole.moveTo(-0.21, y0);
      hole.lineTo(0.21, y0);
      hole.lineTo(0.21, y0 + slitH);
      hole.lineTo(-0.21, y0 + slitH);
      hole.closePath();
      sShape.holes.push(hole);

      const sGeom = new THREE.ExtrudeGeometry(sShape, { depth: 0.24, bevelEnabled: false });
      const sMesh = new THREE.Mesh(sGeom, mats.wallMid);
      sMesh.rotation.y = Math.PI / 2;
      sMesh.position.set(sideSign * (P.halfWidth - 0.12), wallBotY, midZ);
      H.enableShadows(sMesh, true, true);
      g.add(sMesh);

      H.addBox(g, 0.04, slitH, 0.42, sideSign * (P.halfWidth - 0.12), wallCY, midZ, mats.glassCurtain, false, true);
    }

    // Zona Atas Lantai 2: Kisi Belah Ketupat 45° di 3 Sisi (Y = 8.55 .. 10.50 m)
    const latH = L.l3SoffitY - wallTopY; // 1.95 m
    const latCY = (wallTopY + L.l3SoffitY) * 0.5;

    const frontLat = H.buildDiamondLattice(W, latH, 10, mats.latticeWhite, mats.glassCurtain);
    frontLat.position.set(0, latCY, Z1 - 0.06);
    g.add(frontLat);

    for (const sideSign of [-1, 1]) {
      const sideLat = H.buildDiamondLattice(depth - 0.08, latH, 6, mats.latticeWhite, mats.glassCurtain);
      sideLat.position.set(sideSign * (P.halfWidth - 0.06), latCY, midZ);
      sideLat.rotation.y = sideSign > 0 ? Math.PI / 2 : -Math.PI / 2;
      g.add(sideLat);
    }

    return g;
  }

  /**
   * Menara Gable Lantai 3 (Logo BPS + Arkade sudut terbuka) & Atap Pelana Dayak Bertingkat
   */
  function buildGableAndDayakRoof(mats) {
    const g = new THREE.Group();
    g.name = "Menara_BPS_Dan_Atap_Dayak";
    const L = S.levels;
    const P = S.porch;
    const Z0 = S.gridZ.frontWallZ;
    const Z1 = S.gridZ.porchFrontZ;
    const ZroofF = S.gridZ.porchRoofFrontZ;
    const ZroofB = S.gridZ.porchRoofBackZ;

    // 1. Menara Dinding Depan Lantai 3 + Logo BPS (X = -2.85 .. +2.85 m, Y = 11.05 .. 16.65 m)
    const coreHalfW = L.gableKneeHalfW; // 2.85 m
    const wallH = L.gableKneeY - L.l3TopY; // 5.60 m
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-coreHalfW, L.l3TopY);
    gableShape.lineTo(coreHalfW, L.l3TopY);
    gableShape.lineTo(coreHalfW, L.gableKneeY);
    gableShape.lineTo(0, L.gablePeakY - 1.35);
    gableShape.lineTo(-coreHalfW, L.gableKneeY);
    gableShape.closePath();

    // Potong lubang segitiga terbuka di puncak dinding gable (Y = 16.65 .. 19.65 m)
    const triHole = new THREE.Path();
    triHole.moveTo(-1.75, 16.65);
    triHole.lineTo(1.75, 16.65);
    triHole.lineTo(0, 19.60);
    triHole.closePath();
    gableShape.holes.push(triHole);

    const gGeom = new THREE.ExtrudeGeometry(gableShape, { depth: 0.28, bevelEnabled: false });
    const gMesh = new THREE.Mesh(gGeom, mats.wallMid);
    gMesh.position.z = Z1 - 0.30;
    H.enableShadows(gMesh, true, true);
    g.add(gMesh);

    // Panel Logo Resmi BPS + tulisan "BADAN PUSAT STATISTIK" tepat di tengah menara
    const logoPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.10, 3.20), mats.gableLogoMat);
    logoPlane.position.set(0, 14.35, Z1 - 0.01);
    g.add(logoPlane);

    // Dua konsol/braket T kecil di kiri & kanan atas logo (sesuai zoom_p1_bps_logo)
    for (const sx of [-3.35, 3.35]) {
      H.addBox(g, 0.85, 0.14, 0.14, sx, 14.40, Z1 - 0.08, mats.concreteLight);
      H.addBox(g, 0.34, 0.24, 0.14, sx, 14.55, Z1 - 0.08, mats.concreteLight);
    }

    // Rangka balok palang horizontal & penopang V di dalam lubang segitiga atap (detail_p1_gable_ornament)
    H.addBox(g, 2.35, 0.18, 0.22, 0, 17.85, Z1 - 0.16, mats.roofTrussGrey);
    for (const dir of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.55, 0.22), mats.roofTrussGrey);
      strut.position.set(dir * 0.48, 17.22, Z1 - 0.16);
      strut.rotation.z = dir * -0.52;
      H.enableShadows(strut, true, true);
      g.add(strut);
    }

    // Dua sayap dinding Lantai 3 kiri-kanan & penutup penuh dinding sisi kiri-kanan area teras atas ("BADAN PUSAT STATISTIK")
    const sideWallMidZ = (Z0 + Z1) * 0.5;
    const sideWallD = Z1 - Z0;
    const sideWallTopY = 15.45; // tepat menyentuh bawah atap pelana Dayak
    for (const sideSign of [-1, 1]) {
      const wingCenterX = sideSign * 3.58;
      // Kolom sudut depan teras Lt.3 & dinding penuh menutup sisi kiri dan kanan ruang teras atas
      H.addBoxBot(g, 0.44, sideWallTopY - L.l3TopY, 0.44, sideSign * (P.halfWidth - 0.22), L.l3TopY, Z1 - 0.22, mats.wallMid);
      H.addBoxBot(g, 0.24, sideWallTopY - L.l3TopY, sideWallD, sideSign * (P.halfWidth - 0.12), L.l3TopY, sideWallMidZ, mats.wallMid);
      // Lintel bertangga di atas bukaan dekoratif depan menara
      H.addBoxBot(g, 1.48, 0.58, 0.30, wingCenterX, 14.38, Z1 - 0.18, mats.wallMid);
      H.addBoxBot(g, 0.65, 0.42, 0.30, sideSign * 3.15, 13.98, Z1 - 0.18, mats.wallMid);
    }

    // 2. Atap Pelana Dayak Bertingkat (2 sudut kemiringan + Listplank Ukiran Dayak)
    const roofLen = ZroofF - ZroofB; // 7.35 m
    const roofMidZ = (ZroofF + ZroofB) * 0.5;

    // Profil potongan atap kiri & kanan (titik eave -> knee -> puncak)
    const profilePts = [
      [-L.gableEaveHalfW, L.gableEaveY],
      [-L.gableKneeHalfW, L.gableKneeY],
      [0, L.gablePeakY],
      [L.gableKneeHalfW, L.gableKneeY],
      [L.gableEaveHalfW, L.gableEaveY]
    ];

    // Bangun atap pelana Dayak & listplank miter bersambung rapi tanpa tumpang tindih di sudut
    const roofThick = 0.22;
    const listH = 0.74;
    // Hitung titik dalam (offset ke bawah secara vertikal/normal untuk miter presisi)
    const botPts = [
      [-L.gableEaveHalfW + 0.35, L.gableEaveY - listH * 0.90],
      [-L.gableKneeHalfW - 0.12, L.gableKneeY - listH * 1.15],
      [0, L.gablePeakY - listH * 1.65],
      [L.gableKneeHalfW + 0.12, L.gableKneeY - listH * 1.15],
      [L.gableEaveHalfW - 0.35, L.gableEaveY - listH * 0.90]
    ];

    // Mesh listplank depan miter mulus dengan UV mengikuti panjang bentang
    const lpPos = [];
    const lpUV = [];
    const lpIdx = [];
    let cumLen = 0;
    for (let i = 0; i < profilePts.length; i++) {
      const [tx, ty] = profilePts[i];
      const [bx, by] = botPts[i];
      if (i > 0) cumLen += Math.hypot(tx - profilePts[i - 1][0], ty - profilePts[i - 1][1]);
      const u = cumLen / 3.4;
      lpPos.push(tx, ty + 0.02, ZroofF + 0.08, bx, by, ZroofF + 0.08);
      lpUV.push(u, 1, u, 0);
    }
    for (let i = 0; i < profilePts.length - 1; i++) {
      const a = i * 2;
      const b = (i + 1) * 2;
      lpIdx.push(a, a + 1, b + 1, a, b + 1, b);
    }
    const lpGeom = new THREE.BufferGeometry();
    lpGeom.setAttribute("position", new THREE.Float32BufferAttribute(lpPos, 3));
    lpGeom.setAttribute("uv", new THREE.Float32BufferAttribute(lpUV, 2));
    lpGeom.setIndex(lpIdx);
    lpGeom.computeVertexNormals();
    const lpFront = new THREE.Mesh(lpGeom, mats.listplankDayak);
    H.enableShadows(lpFront, true, true);
    g.add(lpFront);

    // Listplank belakang miter berwarna abu gelap menghadap -Z (tampak pada Tampak Belakang Lembar 10)
    const lpBackGeom = lpGeom.clone();
    const backIdx = lpBackGeom.index.array;
    for (let i = 0; i < backIdx.length; i += 3) {
      const tmp = backIdx[i + 1];
      backIdx[i + 1] = backIdx[i + 2];
      backIdx[i + 2] = tmp;
    }
    lpBackGeom.index.needsUpdate = true;
    lpBackGeom.computeVertexNormals();
    const lpBack = new THREE.Mesh(lpBackGeom, mats.wallDark);
    lpBack.position.z = ZroofB - (ZroofF + 0.08);
    g.add(lpBack);

    // Pita genteng hitam & soffit gelap per segmen
    for (let s = 0; s < profilePts.length - 1; s++) {
      const [x0, y0] = profilePts[s];
      const [x1, y1] = profilePts[s + 1];
      const dx = x1 - x0;
      const dy = y1 - y0;
      const segLen = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const cx = (x0 + x1) * 0.5;
      const cy = (y0 + y1) * 0.5;

      const slab = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.25, roofThick, roofLen), mats.roofShingle);
      slab.position.set(cx, cy + 0.08, roofMidZ);
      slab.rotation.z = ang;
      H.enableShadows(slab, true, true);
      g.add(slab);
    }

    // Dinding penutup bawah rongga belakang atap pelana agar rongga atas tampil teduh realistis seperti detail_p1_gable_ornament
    const innerBaffleShape = new THREE.Shape();
    innerBaffleShape.moveTo(-2.75, L.gableKneeY - 0.1);
    innerBaffleShape.lineTo(2.75, L.gableKneeY - 0.1);
    innerBaffleShape.lineTo(0, 17.35);
    innerBaffleShape.closePath();
    const baffle = new THREE.Mesh(
      new THREE.ExtrudeGeometry(innerBaffleShape, { depth: roofLen - 0.6, bevelEnabled: false }),
      mats.wallDark
    );
    baffle.position.z = ZroofB + 0.2;
    g.add(baffle);

    // Nok / bubungan puncak hitam di puncak pelana
    H.addBox(g, 0.34, 0.28, roofLen + 0.12, 0, L.gablePeakY + 0.14, roofMidZ, mats.roofShingle);

    return g;
  }

  /**
   * Parapet Atap Keliling (Cornice + Frieze panel) & Atap Utama Limasan Landai
   */
  function buildMainRoofAndParapet(mats) {
    const g = new THREE.Group();
    g.name = "Atap_Utama_Dan_Parapet";
    const L = S.levels;
    const CX = S.gridX.cols;
    const CZ = S.gridZ.cols;
    const roofX = S.gridX.roofCorniceX;   // 14.40 m
    const roofW = roofX * 2;              // 28.80 m
    const zBack = S.gridZ.backCorniceZ;   // -26.25 m
    const zFront = S.gridZ.frontSlabZ;    // +26.05 m
    const roofMidZ = (zFront + zBack) * 0.5;
    const roofD = zFront - zBack;

    // 1. Dinding Parapet Frieze (Y = 14.70 .. 15.70 m) & Cornice Topi Atas (Y = 15.70 .. 16.25 m)
    const wallX = S.gridX.wallOuterX;
    const wallZBack = S.gridZ.backWallZ;
    const wallZFront = S.gridZ.frontWallZ;
    const friezeH = L.friezeTopY - L.friezeBotY; // 1.00 m
    const friezeCY = (L.friezeBotY + L.friezeTopY) * 0.5;

    const parapetThick = 0.42;
    H.addBoxBot(g, wallX * 2, friezeH, parapetThick, 0, L.friezeBotY, wallZFront - parapetThick * 0.5, mats.wallMid);
    H.addBoxBot(g, wallX * 2, friezeH, parapetThick, 0, L.friezeBotY, wallZBack + parapetThick * 0.5, mats.wallDark);
    H.addBoxBot(g, parapetThick, friezeH, wallZFront - wallZBack, -wallX + parapetThick * 0.5, L.friezeBotY, (wallZFront + wallZBack) * 0.5, mats.wallMid);
    H.addBoxBot(g, parapetThick, friezeH, wallZFront - wallZBack, wallX - parapetThick * 0.5, L.friezeBotY, (wallZFront + wallZBack) * 0.5, mats.wallMid);

    // Panel inset horizontal di frieze depan & belakang (1 per bentang)
    for (let bx = 0; bx < 5; bx++) {
      const bayCX = (CX[bx] + CX[bx + 1]) * 0.5;
      const bayW = (CX[bx + 1] - CX[bx]) - 0.85;
      H.addBox(g, bayW, 0.36, 0.08, bayCX, friezeCY, wallZFront + 0.02, mats.concreteLight);
      H.addBox(g, bayW, 0.36, 0.08, bayCX, friezeCY, wallZBack - 0.02, mats.concreteLight);
    }

    // Slot kisi ventilasi gelap di frieze samping kiri & kanan
    for (let bz = 0; bz < 8; bz++) {
      const bayCZ = (CZ[bz] + CZ[bz + 1]) * 0.5;
      const bayD = (CZ[bz + 1] - CZ[bz]) - 0.85;
      for (const sideSign of [-1, 1]) {
        H.addBox(g, 0.08, 0.38, bayD, sideSign * (wallX + 0.02), friezeCY, bayCZ, mats.wallDarkBack);
      }
    }

    // Topi Cornice Keliling Teratas (Y = 15.70 .. 16.25 m)
    const cornH = L.parapetTopY - L.friezeTopY; // 0.55 m
    H.addBoxBot(g, roofW, cornH, 1.25, 0, L.friezeTopY, zFront - 0.45, mats.concreteLight);
    H.addBoxBot(g, roofW, cornH, 1.25, 0, L.friezeTopY, zBack + 0.45, mats.concreteLight);
    H.addBoxBot(g, 1.45, cornH, roofD, -roofX + 0.725, L.friezeTopY, roofMidZ, mats.concreteLight);
    H.addBoxBot(g, 1.45, cornH, roofD, roofX - 0.725, L.friezeTopY, roofMidZ, mats.concreteLight);

    // 2. Atap Utama Pelana (genteng pasir hitam menonjol naik ke bubungan ~17.0 m sesuai Lembar 3, 6, 8, 9, 10)
    const eaveX = wallX - 0.30;          // 12.95 m (rapat di bibir dalam cornice samping)
    const eaveZB = zBack + 1.07;         // -25.18 m (tepat di belakang bibir dalam cornice belakang)
    const eaveZF = zFront - 1.07;        // +24.98 m (tepat di belakang bibir dalam cornice depan)
    const porchMeetZ = S.gridZ.porchRoofBackZ; // +25.55 m (bertemu belakang atap pelana Dayak)
    const eaveY = L.friezeBotY;          // 14.70 m
    const ridgeY = L.mainRoofRidgeY;     // 16.95 m
    const roofThick = 0.16;

    const dx = eaveX;
    const dy = ridgeY - eaveY;
    const slopeLen = Math.hypot(dx, dy);
    const slopeAng = Math.atan2(dy, dx);
    const crossHalfW = eaveX * ((ridgeY - L.parapetTopY) / dy); // ±4.03 m saat menyilang parapetTopY

    function scaleBoxUV(geom, w, d) {
      const uv = geom.attributes.uv;
      const uScale = w / 12.0;
      const vScale = d / 12.0;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, uv.getX(i) * uScale, uv.getY(i) * vScale);
      }
      uv.needsUpdate = true;
      return geom;
    }

    function addGableSlopes(xReach, yBottom, zStart, zEnd) {
      const lenZ = zEnd - zStart;
      const midZ = (zStart + zEnd) * 0.5;
      const wingLen = Math.hypot(xReach, ridgeY - yBottom);
      const wingMidY = (yBottom + ridgeY) * 0.5;
      for (const sideSign of [-1, 1]) {
        const geom = scaleBoxUV(new THREE.BoxGeometry(wingLen, roofThick, lenZ), wingLen, lenZ);
        const slab = new THREE.Mesh(geom, mats.roofShingle);
        const cx = sideSign * xReach * 0.5 - sideSign * Math.sin(slopeAng) * roofThick * 0.5;
        const cy = wingMidY - Math.cos(slopeAng) * roofThick * 0.5;
        slab.position.set(cx, cy, midZ);
        slab.rotation.z = -sideSign * slopeAng;
        H.enableShadows(slab, true, true);
        g.add(slab);
      }
    }

    // Bentang utama atap pelana di dalam keliling parapet (Z = -25.18 .. +24.98 m)
    addGableSlopes(eaveX, eaveY, eaveZB, eaveZF);

    // Sambungan puncak atap pelana di atas cornice depan hingga bertemu atap Dayak (Z = +24.98 .. +25.55 m)
    addGableSlopes(crossHalfW, L.parapetTopY, eaveZF, porchMeetZ);

    // Dinding sopi-sopi segitiga beton penutup ujung pelana depan & belakang (tampak di Lembar 3 & 10)
    const gableWallShape = new THREE.Shape();
    gableWallShape.moveTo(-crossHalfW + 0.05, L.parapetTopY - 0.06);
    gableWallShape.lineTo(crossHalfW - 0.05, L.parapetTopY - 0.06);
    gableWallShape.lineTo(0, ridgeY - 0.13);
    gableWallShape.closePath();
    const sopiGeom = new THREE.ExtrudeGeometry(gableWallShape, { depth: 0.22, bevelEnabled: false });
    const rearSopi = new THREE.Mesh(sopiGeom, mats.concreteLight);
    rearSopi.position.z = eaveZB + 0.03;
    H.enableShadows(rearSopi, true, true);
    g.add(rearSopi);

    const frontSopi = new THREE.Mesh(sopiGeom, mats.concreteLight);
    frontSopi.position.z = porchMeetZ - 0.25;
    H.enableShadows(frontSopi, true, true);
    g.add(frontSopi);

    // Bubungan / nok puncak atap utama memanjang sepanjang puncak pelana
    const fullRidgeLen = porchMeetZ - eaveZB;
    const nokGeom = scaleBoxUV(new THREE.BoxGeometry(0.36, 0.16, fullRidgeLen), 0.6, fullRidgeLen);
    const nokMesh = new THREE.Mesh(nokGeom, mats.roofShingle);
    nokMesh.position.set(0, ridgeY - 0.02, (eaveZB + porchMeetZ) * 0.5);
    H.enableShadows(nokMesh, true, true);
    g.add(nokMesh);

    return g;
  }

  function build(mats) {
    const group = new THREE.Group();
    group.name = "Teras_Dan_Atap";
    const lobi = buildApproachAndLobby(mats);
    lobi.userData.floorLevel = "l1";
    const pierL = buildFrontPorchPier(-1, mats);
    pierL.userData.floorLevel = "l1";
    const pierR = buildFrontPorchPier(1, mats);
    pierR.userData.floorLevel = "l1";
    const porchL2 = buildPorchFloor2(mats);
    porchL2.userData.floorLevel = "l2";
    const dayakRoof = buildGableAndDayakRoof(mats);
    dayakRoof.userData.floorLevel = "roof";
    const mainRoof = buildMainRoofAndParapet(mats);
    mainRoof.userData.floorLevel = "roof";
    group.add(lobi, pierL, pierR, porchL2, dayakRoof, mainRoof);
    group.userData.parts = { lobi, pierL, pierR, porchL2, dayakRoof, mainRoof };
    return group;
  }

  return { build };
})();
