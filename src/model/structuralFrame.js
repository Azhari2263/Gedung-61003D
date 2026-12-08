/**
 * Modul Struktur Utama Bangunan: Plinth Kolong, Grid Kolom 6x9, Plat Lantai L1–Dak, dan Pilaster Sudut
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.Structure = (function () {
  const S = window.BPS3D.Specs;
  const H = window.BPS3D.Helpers;

  function build(mats) {
    const group = new THREE.Group();
    group.name = "Struktur_Utama";

    const { cols: colsX, colSize, wallOuterX, pilasterOuterX, pilasterGapX, slabOverhangX } = S.gridX;
    const { cols: colsZ, backWallZ, frontWallZ, frontSlabZ, backCorniceZ } = S.gridZ;
    const L = S.levels;

    const mainW = wallOuterX * 2;                    // 26.50 m
    const mainD = frontWallZ - backWallZ;            // 51.35 m
    const mainCenterZ = (frontWallZ + backWallZ) * 0.5;

    // 1. Plinth Pondasi & Kolong Bawah Lantai 1 (Y = 0 .. 1.75 m)
    // Dibuat sebagai dinding keliling berongga agar bagian dalam Basement dapat dieksplorasi penuh
    // sambil mempertahankan 100% tampilan eksterior & bukaan masuk mobil 1 bentang (Bay 7 kiri).
    const plinthGrp = new THREE.Group();
    plinthGrp.name = "Plinth_Dan_Kolong";
    const bmZ0 = colsZ[7] + colSize * 0.5;   // 16.825 m (tepi dalam kolom bentang 7)
    const bmZ1 = frontWallZ - 0.52;          // 25.155 m (tepi pilar sudut depan kiri)
    const bmDepthX = 6.8;
    const bmFloorY = 0.05;                   // sedikit di atas pelataran (0.03) agar bebas z-fighting

    const segBackD = bmZ0 - backWallZ;
    const segBackCZ = (backWallZ + bmZ0) * 0.5;
    const segFrontD = frontWallZ - bmZ1;
    const segFrontCZ = (bmZ1 + frontWallZ) * 0.5;
    const bmSpanZ = bmZ1 - bmZ0;
    const bmCenterZ = (bmZ0 + bmZ1) * 0.5;

    // Dinding keliling Plinth Bawah (Y = 0 .. 1.15) & Celah Gelap Atas (Y = 1.15 .. 1.75)
    // Belakang (-Z)
    H.addBoxBot(plinthGrp, mainW, L.undercroftBotY, 0.52, 0, 0, backWallZ + 0.26, mats.plinthGrey);
    H.addBoxBot(plinthGrp, mainW - 0.8, L.l1SlabBotY - L.undercroftBotY, 0.36, 0, L.undercroftBotY, backWallZ + 0.38, mats.wallDark);
    // Depan (+Z)
    H.addBoxBot(plinthGrp, mainW, L.undercroftBotY, 0.52, 0, 0, frontWallZ - 0.26, mats.plinthGrey);
    H.addBoxBot(plinthGrp, mainW - 0.8, L.l1SlabBotY - L.undercroftBotY, 0.36, 0, L.undercroftBotY, frontWallZ - 0.38, mats.wallDark);
    // Samping Kanan (+X) penuh
    H.addBoxBot(plinthGrp, 0.52, L.undercroftBotY, mainD, wallOuterX - 0.26, 0, mainCenterZ, mats.plinthGrey);
    H.addBoxBot(plinthGrp, 0.36, L.l1SlabBotY - L.undercroftBotY, mainD - 0.4, wallOuterX - 0.38, L.undercroftBotY, mainCenterZ, mats.wallDark);
    // Samping Kiri (-X) segmen belakang (Z = backWallZ .. bmZ0)
    H.addBoxBot(plinthGrp, 0.52, L.undercroftBotY, segBackD, -wallOuterX + 0.26, 0, segBackCZ, mats.plinthGrey);
    H.addBoxBot(plinthGrp, 0.36, L.l1SlabBotY - L.undercroftBotY, segBackD - 0.2, -wallOuterX + 0.38, L.undercroftBotY, segBackCZ + 0.1, mats.wallDark);
    // Samping Kiri (-X) segmen sudut depan (Z = bmZ1 .. frontWallZ)
    H.addBoxBot(plinthGrp, 0.52, L.undercroftBotY, segFrontD, -wallOuterX + 0.26, 0, segFrontCZ, mats.plinthGrey);
    H.addBoxBot(plinthGrp, 0.36, L.l1SlabBotY - L.undercroftBotY, segFrontD - 0.2, -wallOuterX + 0.38, L.undercroftBotY, segFrontCZ - 0.1, mats.wallDark);

    // Pintu Masuk Basement Mobil Terbuka Penuh 1 Bentang (X = -wallOuterX, Z = 16.825 .. 25.155 m)
    const bmGrp = new THREE.Group();
    bmGrp.name = "Pintu_Masuk_Basement_Kiri";
    const bmX = -wallOuterX;
    const clearH = L.l1SlabBotY - bmFloorY;
    // Lantai apron aspal di mulut masuk menyatu jalan luar
    H.addBoxBot(bmGrp, bmDepthX + 0.4, 0.045, bmSpanZ + 0.2, bmX + bmDepthX * 0.5, 0.0, bmCenterZ, mats.asphalt, false, true);
    // Pilar sudut tepi bukaan 1 bentang penuh
    H.addBoxBot(bmGrp, 0.52, clearH, 0.52, bmX + 0.14, bmFloorY, bmZ1 + 0.22, mats.concreteLight);

    // Lampu penerangan plafon di dalam mulut basement agar ruang masuk tampak terang & lega
    const lightStripMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e6, emissive: 0xffecb8, emissiveIntensity: 1.5, roughness: 0.35
    });
    H.addBox(bmGrp, 0.22, 0.05, bmSpanZ * 0.72, bmX + 1.25, L.l1SlabBotY - 0.04, bmCenterZ, lightStripMat, false, false);
    H.addBox(bmGrp, 0.22, 0.05, bmSpanZ * 0.72, bmX + 3.85, L.l1SlabBotY - 0.04, bmCenterZ, lightStripMat, false, false);
    // Garis cat marka lajur masuk basement & sepasang bollard pengaman di tepi bentang
    H.addBox(bmGrp, bmDepthX * 0.90, 0.015, 0.14, bmX + bmDepthX * 0.45, bmFloorY + 0.01, bmZ0 + 0.55, mats.orangeAccent, false, true);
    H.addBox(bmGrp, bmDepthX * 0.90, 0.015, 0.14, bmX + bmDepthX * 0.45, bmFloorY + 0.01, bmZ1 - 0.55, mats.orangeAccent, false, true);
    for (const bz of [bmZ0 + 0.25, bmZ1 - 0.25]) {
      const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.72, 10), mats.orangeAccent);
      bol.position.set(bmX - 0.22, bmFloorY + 0.36, bz);
      H.enableShadows(bol, true, true);
      bmGrp.add(bol);
      H.addBox(bmGrp, 0.18, 0.09, 0.18, bmX - 0.22, bmFloorY + 0.62, bz, mats.concreteLight);
    }
    plinthGrp.add(bmGrp);

    // Jendela rendah semi-basement pada bentang ke-2 dari belakang (Z: -19.425 .. -13.425) di kiri & kanan
    const lowWinZ = (colsZ[1] + colsZ[2]) * 0.5;
    for (const sideSign of [-1, 1]) {
      const lowWin = H.buildBovenlightStrip(4.6, 0.52, 4, mats.aluminum, mats.glassWindowDark);
      lowWin.position.set(sideSign * (wallOuterX - 0.12), 1.46, lowWinZ);
      lowWin.rotation.y = sideSign > 0 ? Math.PI / 2 : -Math.PI / 2;
      plinthGrp.add(lowWin);
    }

    // Detail belakang kolong bentang ke-4 dari kiri tampak belakang (X = -7.50 .. -2.50, Z = backWallZ):
    // Panel aksen oranye + deretan kisi kayu vertikal seperti pada zoom_p8_bottom_gate.png
    H.addBoxBot(plinthGrp, 0.72, 0.58, 0.12, -6.85, L.undercroftBotY, backWallZ - 0.02, mats.orangeAccent);
    for (let i = 0; i < 16; i++) {
      const sx = -6.25 + i * 0.22;
      H.addBoxBot(plinthGrp, 0.06, 0.56, 0.08, sx, L.undercroftBotY, backWallZ - 0.02, mats.woodSlat);
    }
    group.add(plinthGrp);

    // 2. Plat Lantai & Lisplank Kantilever (L1, L2, L3, Dak Atap)
    const slabsGrp = new THREE.Group();
    slabsGrp.name = "Plat_Lantai_Dan_Balok";

    // Plat Lantai 1 (Y = 1.75 .. 2.25 m) dengan bukaan tangga tengah (X = -0.80..+0.72, Z = -10.75..-8.45)
    const slabL1 = new THREE.Group();
    slabL1.name = "Plat_Lantai_1";
    const l1H = L.l1TopY - L.l1SlabBotY;
    const l1Z0 = backWallZ - 0.25;
    const l1Z1 = frontWallZ + 0.25;
    const st1X0 = -0.80, st1X1 = 0.72, st1Z0 = -10.75, st1Z1 = -8.45;
    H.addBoxBot(slabL1, slabOverhangX * 2, l1H, st1Z0 - l1Z0, 0, L.l1SlabBotY, (l1Z0 + st1Z0) * 0.5, mats.concreteLight);
    H.addBoxBot(slabL1, slabOverhangX * 2, l1H, l1Z1 - st1Z1, 0, L.l1SlabBotY, (st1Z1 + l1Z1) * 0.5, mats.concreteLight);
    H.addBoxBot(slabL1, st1X0 - (-slabOverhangX), l1H, st1Z1 - st1Z0, (-slabOverhangX + st1X0) * 0.5, L.l1SlabBotY, (st1Z0 + st1Z1) * 0.5, mats.concreteLight);
    H.addBoxBot(slabL1, slabOverhangX - st1X1, l1H, st1Z1 - st1Z0, (st1X1 + slabOverhangX) * 0.5, L.l1SlabBotY, (st1Z0 + st1Z1) * 0.5, mats.concreteLight);
    slabsGrp.add(slabL1);

    // Plat Lantai 2 (Y = 5.85 .. 6.40 m) dengan bukaan tangga tengah & tangga depan kanan
    const slabZ = (frontSlabZ + backCorniceZ) * 0.5;
    const slabD = frontSlabZ - backCorniceZ;
    const l2H = L.l2TopY - L.l2SoffitY;
    const slabL2 = new THREE.Group();
    slabL2.name = "Plat_Lantai_2";
    const st2X0 = -0.85, st2X1 = 2.25, st2Z0 = -10.30, st2Z1 = -5.70;
    const stFX0 = 7.60, stFX1 = 11.65, stFZ0 = 16.65, stFZ1 = 19.85;
    // Strip belakang penuh (backCorniceZ .. st2Z0)
    H.addBoxBot(slabL2, slabOverhangX * 2, l2H, st2Z0 - backCorniceZ, 0, L.l2SoffitY, (backCorniceZ + st2Z0) * 0.5, mats.concreteLight);
    // Zona tangga tengah (st2Z0 .. st2Z1) terbelah kiri-kanan
    H.addBoxBot(slabL2, st2X0 - (-slabOverhangX), l2H, st2Z1 - st2Z0, (-slabOverhangX + st2X0) * 0.5, L.l2SoffitY, (st2Z0 + st2Z1) * 0.5, mats.concreteLight);
    H.addBoxBot(slabL2, slabOverhangX - st2X1, l2H, st2Z1 - st2Z0, (st2X1 + slabOverhangX) * 0.5, L.l2SoffitY, (st2Z0 + st2Z1) * 0.5, mats.concreteLight);
    // Strip tengah penuh (st2Z1 .. stFZ0)
    H.addBoxBot(slabL2, slabOverhangX * 2, l2H, stFZ0 - st2Z1, 0, L.l2SoffitY, (st2Z1 + stFZ0) * 0.5, mats.concreteLight);
    // Zona tangga depan (stFZ0 .. stFZ1) terbelah kiri-kanan
    H.addBoxBot(slabL2, stFX0 - (-slabOverhangX), l2H, stFZ1 - stFZ0, (-slabOverhangX + stFX0) * 0.5, L.l2SoffitY, (stFZ0 + stFZ1) * 0.5, mats.concreteLight);
    H.addBoxBot(slabL2, slabOverhangX - stFX1, l2H, stFZ1 - stFZ0, (stFX1 + slabOverhangX) * 0.5, L.l2SoffitY, (stFZ0 + stFZ1) * 0.5, mats.concreteLight);
    // Strip depan penuh (stFZ1 .. frontSlabZ)
    H.addBoxBot(slabL2, slabOverhangX * 2, l2H, frontSlabZ - stFZ1, 0, L.l2SoffitY, (stFZ1 + frontSlabZ) * 0.5, mats.concreteLight);
    slabsGrp.add(slabL2);

    // Plat Lantai 3 (Y = 10.50 .. 11.05 m): membuka void double-height pada Aula Besar (X=-13..+2.5, Z=-4.6..+16.575)
    const slabL3 = new THREE.Group();
    slabL3.name = "Plat_Lantai_3";
    const l3H = L.l3TopY - L.l3SoffitY;
    const aulaVoidZ0 = -4.60;
    const aulaVoidZ1 = colsZ[7]; // 16.575
    const aulaVoidX0 = -13.00;
    const aulaVoidX1 = 2.50;
    // Lisplank overhang luar keliling agar eksterior tetap utuh 100%
    const rimW = slabOverhangX - 13.00; // 1.15 m
    H.addBoxBot(slabL3, rimW, l3H, slabD, -13.00 - rimW * 0.5, L.l3SoffitY, slabZ, mats.concreteLight);
    H.addBoxBot(slabL3, rimW, l3H, slabD, 13.00 + rimW * 0.5, L.l3SoffitY, slabZ, mats.concreteLight);
    // Segmen belakang penuh (Z = backCorniceZ .. aulaVoidZ0)
    H.addBoxBot(slabL3, 26.00, l3H, aulaVoidZ0 - backCorniceZ, 0, L.l3SoffitY, (backCorniceZ + aulaVoidZ0) * 0.5, mats.concreteLight);
    // Segmen depan penuh (Z = aulaVoidZ1 .. frontSlabZ)
    H.addBoxBot(slabL3, 26.00, l3H, frontSlabZ - aulaVoidZ1, 0, L.l3SoffitY, (aulaVoidZ1 + frontSlabZ) * 0.5, mats.concreteLight);
    // Sayap kanan di samping Aula (X = aulaVoidX1 .. 13.00, Z = aulaVoidZ0 .. aulaVoidZ1)
    H.addBoxBot(slabL3, 13.00 - aulaVoidX1, l3H, aulaVoidZ1 - aulaVoidZ0, (aulaVoidX1 + 13.00) * 0.5, L.l3SoffitY, (aulaVoidZ0 + aulaVoidZ1) * 0.5, mats.concreteLight);
    slabsGrp.add(slabL3);

    const slabRoof = H.addBoxBot(slabsGrp, slabOverhangX * 2, L.friezeBotY - L.roofSoffitY, slabD, 0, L.roofSoffitY, slabZ, mats.concreteLight);
    slabRoof.name = "Plat_Dak_Atap";
    group.add(slabsGrp);

    // 3. Grid Kolom Struktural 6x9 (semua 54 kolom dari plinth hingga dak atap;
    //    6 kolom di dalam void Aula Besar berhenti di Lantai 2 agar panggung & aula bebas kolom)
    const colsGrp = new THREE.Group();
    colsGrp.name = "Grid_Kolom_6x9";
    const colsL3NonAula = new THREE.Group();
    colsL3NonAula.name = "Kolom_Lt3_Non_Aula";
    const colStartY = L.undercroftBotY;
    const colFullH = L.roofSoffitY - colStartY;

    for (let ix = 0; ix < colsX.length; ix++) {
      for (let iz = 0; iz < colsZ.length; iz++) {
        let cx = colsX[ix];
        let cz = colsZ[iz];
        const isFrontCorner = iz === colsZ.length - 1 && (ix === 0 || ix === colsX.length - 1);
        const isPerim = ix === 0 || ix === colsX.length - 1 || iz === 0 || iz === colsZ.length - 1;
        if (isFrontCorner) {
          cx = (ix === 0 ? -1 : 1) * (wallOuterX - 0.38);
          cz = frontWallZ - 0.38;
        }
        const sx = isPerim && !isFrontCorner ? colSize + 0.08 : colSize;
        const sz = isPerim && !isFrontCorner ? colSize + 0.08 : colSize;
        const isInsideAulaVoid = (ix === 1 || ix === 2) && (iz >= 4 && iz <= 6);
        const isAulaBorderCol = (ix === 0 || ix === 3) && (iz >= 4 && iz <= 7);

        if (isInsideAulaVoid) {
          H.addBoxBot(colsGrp, sx, L.l2TopY - colStartY, sz, cx, colStartY, cz, mats.concreteLight);
        } else if (isAulaBorderCol) {
          H.addBoxBot(colsGrp, sx, colFullH, sz, cx, colStartY, cz, mats.concreteLight);
        } else {
          H.addBoxBot(colsGrp, sx, L.l3SoffitY - colStartY, sz, cx, colStartY, cz, mats.concreteLight);
          H.addBoxBot(colsL3NonAula, sx, L.roofSoffitY - L.l3SoffitY, sz, cx, L.l3SoffitY, cz, mats.concreteLight);
        }
      }
    }
    colsGrp.add(colsL3NonAula);

    // Pilaster sudut luar belakang-kiri dan belakang-kanan (membentuk celah vertikal di Tampak Belakang)
    const pilasterW = pilasterOuterX - pilasterGapX; // 0.32 m
    const pilasterX = (pilasterOuterX + pilasterGapX) * 0.5;
    for (const sideSign of [-1, 1]) {
      // Hanya di sudut belakang sampai balok atap
      H.addBoxBot(
        colsGrp,
        pilasterW,
        L.parapetTopY - L.undercroftBotY,
        0.55,
        sideSign * pilasterX,
        L.undercroftBotY,
        backWallZ + 0.05,
        mats.concreteLight
      );
    }

    group.add(colsGrp);
    group.userData.parts = {
      plinth: plinthGrp,
      slabL1,
      slabL2,
      slabL3,
      slabRoof,
      colsGrp,
      colsL3NonAula
    };
    return group;
  }

  return { build };
})();
