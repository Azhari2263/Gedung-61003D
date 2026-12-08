/**
 * Modul Tapak, Tugu Papan Nama, Pagar, Pos Satpam, Tiang Bendera, Jalur Porte-Cochere,
 * Tiang Listrik, Papan Reklame, Mobil, dan Lanskap sesuai Lembar 3–10 Gedung.pdf
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.Site = (function () {
  const S = window.BPS3D.Specs;
  const H = window.BPS3D.Helpers;

  let flagMeshRef = null;
  let flagBasePositions = null;

  /**
   * Membuat 1 segmen pagar depan (bingkai putih + batu alam bawah + kisi kayu atas + taman bunga depan)
   */
  function buildFenceBay(x0, x1, z, mats) {
    const g = new THREE.Group();
    const w = x1 - x0;
    const cx = (x0 + x1) * 0.5;
    const h = S.site.fenceH; // 1.55 m

    // Kolom & balok bingkai putih
    H.addBoxBot(g, 0.24, h + 0.08, 0.26, x0 + 0.12, 0, z, mats.concreteLight);
    H.addBoxBot(g, 0.24, h + 0.08, 0.26, x1 - 0.12, 0, z, mats.concreteLight);
    H.addBoxBot(g, w, 0.16, 0.24, cx, h - 0.16, z, mats.concreteLight);

    // Dinding batu alam susun bagian bawah (Y = 0 .. 0.80 m)
    const innerW = w - 0.44;
    H.addBoxBot(g, innerW, 0.80, 0.18, cx, 0, z, mats.stackedStone);

    // Kisi-kisi kayu vertikal bagian atas (Y = 0.80 .. h - 0.16 m)
    const slatH = (h - 0.16) - 0.80;
    const slatCount = Math.max(4, Math.floor(innerW / 0.24));
    for (let i = 0; i < slatCount; i++) {
      const sx = (x0 + 0.30) + ((i + 0.5) / slatCount) * (innerW - 0.16);
      H.addBoxBot(g, 0.09, slatH, 0.06, sx, 0.80, z, mats.woodSlat);
    }

    // Pot tanaman semak + bunga kuning di depan pagar
    H.addBoxBot(g, w, 0.14, 0.85, cx, 0, z + 0.55, mats.grass);
    const bushCount = Math.max(3, Math.floor(w / 0.65));
    for (let b = 0; b < bushCount; b++) {
      const bx = x0 + 0.35 + (b / Math.max(1, bushCount - 1)) * (w - 0.70);
      addLeafCluster(g, bx, 0.14, z + 0.55, 0.58, 0.48, mats);
      const flower = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 5), mats.flowerYellow);
      flower.position.set(bx + 0.04, 0.56, z + 0.58);
      g.add(flower);
    }

    return g;
  }

  /**
   * Rumpun daun tropis bersilang (alpha-cutout realistis)
   */
  function addLeafCluster(parent, x, yBot, z, width, height, mats) {
    const g = new THREE.Group();
    g.position.set(x, yBot + height * 0.48, z);
    for (const rotY of [0, Math.PI / 3, -Math.PI / 3]) {
      const card = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mats.leafClusterMat);
      card.rotation.y = rotY;
      H.enableShadows(card, true, true);
      g.add(card);
    }
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.85, width * 0.85), mats.leafClusterMat);
    cap.rotation.x = -Math.PI / 2;
    cap.position.y = height * 0.15;
    g.add(cap);
    parent.add(g);
    return g;
  }

  /**
   * Membuat pohon palem tropis halaman depan dengan pelepah melengkung alami (sesuai P1 & P5)
   */
  function buildPalmTree(x, z, scale, mats) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    // 2 batang palem ramping sedikit miring alami (khas palem kuning/raja rumpun)
    const stems = [
      { ox: -0.14, oz: 0.05, tiltX: 0.06, tiltZ: -0.05, h: 3.3 * scale },
      { ox: 0.14, oz: -0.06, tiltX: -0.05, tiltZ: 0.06, h: 2.8 * scale }
    ];
    stems.forEach((st) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.17 * scale, st.h, 8), mats.trunk);
      trunk.position.set(st.ox, st.h * 0.5, st.oz);
      trunk.rotation.set(st.tiltX, 0, st.tiltZ);
      H.enableShadows(trunk, true, true);
      g.add(trunk);
    });

    // Geometri pelepah melengkung (PlaneGeometry tertekuk sepanjang sumbu X)
    const frondLen = 2.85 * scale;
    const frondW = 1.25 * scale;
    const baseGeom = new THREE.PlaneGeometry(frondLen, frondW, 10, 1);
    baseGeom.translate(frondLen * 0.5, 0, 0);
    baseGeom.rotateX(-Math.PI / 2);
    const pos = baseGeom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const t = lx / frondLen;
      // Lengkungan parabola alami ke atas lalu menjuntai ke bawah
      const archY = Math.sin(t * Math.PI * 0.85) * 0.65 * scale - t * t * 1.15 * scale;
      pos.setY(i, archY);
    }
    baseGeom.computeVertexNormals();

    const crownY = 3.25 * scale;
    const frondCount = 18;
    for (let i = 0; i < frondCount; i++) {
      const az = (i / frondCount) * Math.PI * 2 + (i % 3) * 0.16;
      const tier = i % 3;
      const frond = new THREE.Mesh(baseGeom, mats.palmFrondMat);
      frond.position.set(0, crownY - tier * 0.22, 0);
      frond.rotation.y = az;
      frond.rotation.z = 0.28 - tier * 0.22; // lapisan atas lebih tegak, bawah lebih menjuntai
      H.enableShadows(frond, true, true);
      g.add(frond);
    }
    return g;
  }

  /**
   * Semak cemara/pucuk merah berlapis daun (sepanjang jalan samping & pagar belakang)
   */
  function buildConiferShrub(x, y, z, h, r, mats) {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.ConeGeometry(r * 0.72, h * 0.92, 7), mats.foliageDark);
    core.position.set(x, y + h * 0.46, z);
    H.enableShadows(core, true, true);
    g.add(core);
    // Kartu daun bersilang agar siluet tidak kaku seperti kerucut polos
    for (const rotY of [0.3, 1.85]) {
      const card = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.1, h), mats.leafClusterMat);
      card.position.set(x, y + h * 0.50, z);
      card.rotation.y = rotY;
      g.add(card);
    }
    return g;
  }

  /**
   * Tiang Listrik dengan Rangka V Segitiga & Trafo
   */
  function buildUtilityPole(x, z, mats) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const poleH = 10.6;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.19, poleH, 8), mats.poleBrown);
    pole.position.y = poleH * 0.5;
    H.enableShadows(pole, true, true);
    g.add(pole);

    for (const dir of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.2, 0.10), mats.wallDark);
      arm.position.set(dir * 0.58, poleH - 1.15, 0);
      arm.rotation.z = dir * -0.52;
      g.add(arm);
    }
    H.addBox(g, 2.4, 0.14, 0.14, 0, poleH - 0.15, 0, mats.wallDark);
    for (const ix of [-1.0, 0, 1.0]) {
      H.addBox(g, 0.10, 0.25, 0.10, ix, poleH + 0.05, 0, mats.aluminum);
    }
    H.addBox(g, 0.55, 1.10, 0.55, 0.35, poleH - 2.65, 0, mats.concreteLight);
    return g;
  }

  /**
   * Mobil SUV Hitam Realistis terparkir di driveway kiri (menghadap gedung -Z)
   */
  function buildParkedSUV(x, y, z, rotY, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const glassDark = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x0d1b22).convertSRGBToLinear(),
      roughness: 0.06, metalness: 0.15, clearcoat: 1.0, envMapIntensity: 0.9
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xb81618).convertSRGBToLinear(),
      emissive: new THREE.Color(0x700a0c).convertSRGBToLinear(),
      emissiveIntensity: 0.7, roughness: 0.25
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: 0xfff4dc, emissiveIntensity: 0.55, roughness: 0.18
    });
    const bumperDarkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x25282c).convertSRGBToLinear(),
      roughness: 0.65, metalness: 0.15
    });

    const profile = new THREE.Shape();
    profile.moveTo(-2.36, 0.30);
    profile.lineTo(2.38, 0.30);
    profile.lineTo(2.42, 0.86);
    profile.lineTo(2.26, 1.04);
    profile.lineTo(1.38, 1.12);
    profile.lineTo(0.72, 1.74);
    profile.lineTo(-1.72, 1.74);
    profile.lineTo(-2.14, 1.18);
    profile.lineTo(-2.34, 1.04);
    profile.lineTo(-2.40, 0.52);
    profile.closePath();

    const bodyGeom = new THREE.ExtrudeGeometry(profile, {
      depth: 1.74, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3
    });
    bodyGeom.translate(0, 0, -0.87);
    bodyGeom.rotateY(Math.PI / 2);
    const body = new THREE.Mesh(bodyGeom, mats.carBlack);
    H.enableShadows(body, true, true);
    g.add(body);

    H.addBox(g, 1.88, 0.22, 0.28, 0, 0.34, -2.32, bumperDarkMat);
    H.addBox(g, 1.88, 0.24, 0.28, 0, 0.35, 2.34, bumperDarkMat);
    H.addBox(g, 1.12, 0.10, 0.10, 0, 0.27, 2.40, mats.stainlessMetal);
    for (const sx of [-0.94, 0.94]) {
      H.addBox(g, 0.14, 0.07, 1.92, sx, 0.31, 0.0, bumperDarkMat);
      H.addBox(g, 0.04, 0.04, 1.88, sx + (sx > 0 ? 0.06 : -0.06), 0.31, 0.0, mats.aluminum);
    }

    for (const wx of [-0.88, 0.88]) {
      for (const wz of [-1.44, 1.44]) {
        const arch = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.45, 0.14, 16, 1, false, 0, Math.PI),
          bumperDarkMat
        );
        arch.rotation.z = Math.PI / 2;
        arch.rotation.x = Math.PI / 2;
        arch.position.set(wx > 0 ? 0.89 : -0.89, 0.39, wz);
        g.add(arch);

        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.25, 22), mats.wallDarkBack);
        tire.rotation.z = Math.PI / 2;
        tire.position.set(wx, 0.37, wz);
        H.enableShadows(tire, true, true);
        g.add(tire);

        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.265, 16), mats.stainlessMetal);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(wx, 0.37, wz);
        g.add(rim);

        for (let sp = 0; sp < 5; sp++) {
          const ang = (sp / 5) * Math.PI * 2;
          const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.275, 0.045, 0.42), mats.aluminum);
          spoke.position.set(wx, 0.37, wz);
          spoke.rotation.x = ang;
          g.add(spoke);
        }
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.28, 12), mats.carBlack);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(wx, 0.37, wz);
        g.add(hub);
      }
    }

    const windF = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.78, 0.06), glassDark);
    windF.position.set(0, 1.44, -1.07);
    windF.rotation.x = 0.82;
    g.add(windF);
    const windB = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.62, 0.06), glassDark);
    windB.position.set(0, 1.45, 1.98);
    windB.rotation.x = -0.66;
    g.add(windB);

    for (const side of [-1, 1]) {
      const gx = side * 0.90;
      H.addBox(g, 0.04, 0.44, 2.38, gx, 1.38, 0.46, glassDark, false, false);
      H.addBox(g, 0.06, 0.50, 0.14, side * 0.905, 1.40, 0.12, mats.carBlack);
      H.addBox(g, 0.06, 0.50, 0.16, side * 0.905, 1.40, 1.05, mats.carBlack);
      H.addBox(g, 0.05, 0.035, 2.48, side * 0.91, 1.15, 0.46, mats.stainlessMetal);

      H.addBox(g, 0.20, 0.13, 0.14, side * 1.01, 1.18, -0.62, mats.carBlack);
      H.addBox(g, 0.05, 0.045, 0.18, side * 0.95, 0.96, -0.04, mats.stainlessMetal);
      H.addBox(g, 0.05, 0.045, 0.18, side * 0.95, 0.96, 0.86, mats.stainlessMetal);

      H.addBox(g, 0.06, 0.07, 2.15, side * 0.64, 1.81, 0.48, mats.aluminum);
    }
    H.addBox(g, 0.06, 0.10, 0.18, 0, 1.84, 1.45, mats.carBlack);

    H.addBox(g, 1.06, 0.34, 0.06, 0, 0.78, -2.41, bumperDarkMat);
    for (let gr = 0; gr < 3; gr++) {
      H.addBox(g, 0.98, 0.035, 0.08, 0, 0.68 + gr * 0.10, -2.42, mats.stainlessMetal);
    }
    H.addBox(g, 0.46, 0.12, 0.04, 0, 0.48, -2.45, mats.aluminum, false, false);

    for (const lx of [-0.68, 0.68]) {
      H.addBox(g, 0.34, 0.15, 0.08, lx, 0.84, -2.39, headlightMat, false, false);
      H.addBox(g, 0.16, 0.10, 0.06, lx + (lx > 0 ? 0.06 : -0.06), 0.48, -2.43, headlightMat, false, false);
      H.addBox(g, 0.42, 0.18, 0.10, lx, 0.94, 2.38, taillightMat, false, false);
      H.addBox(g, 0.08, 0.18, 0.24, lx > 0 ? 0.88 : -0.88, 0.94, 2.28, taillightMat, false, false);
      H.addBox(g, 0.22, 0.05, 0.04, lx, 0.46, 2.47, taillightMat, false, false);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 10), mats.stainlessMetal);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(lx * 0.85, 0.26, 2.42);
      g.add(pipe);
    }
    H.addBox(g, 0.92, 0.07, 0.05, 0, 0.94, 2.41, mats.stainlessMetal);
    H.addBox(g, 0.44, 0.13, 0.04, 0, 0.72, 2.42, mats.aluminum, false, false);

    return g;
  }

  function build(mats) {
    const group = new THREE.Group();
    group.name = "Lingkungan_Dan_Tapak";
    const site = S.site;
    const L = S.levels;

    // 1. Dasar Tanah Tapak, Pelataran, & Jalan Aspal Rata Konsisten (elevasi permukaan aspal seragam Y = 0.04 m)
    const siteW = site.lotMaxX - site.lotMinX; // 41.0 m
    const siteD = site.lotFrontZ - site.lotBackZ; // 84.5 m
    const siteCX = (site.lotMaxX + site.lotMinX) * 0.5;
    const siteCZ = (site.lotFrontZ + site.lotBackZ) * 0.5;

    // Lapisan dasar tanah tapak rata penuh (Y = -0.30 .. 0.00 m)
    H.addBox(group, siteW + 24, 0.30, siteD + 24, siteCX, -0.15, siteCZ, mats.courtyard, false, true);

    // Pelataran beton rata konsisten di halaman depan dan sepanjang sisi kanan gedung (Y_top = 0.03 m, tanpa undakan)
    H.addBox(group, 30.6, 0.04, 84.5, 2.05, 0.01, siteCZ, mats.courtyard, false, true);

    // Seluruh permukaan jalan aspal datar seragam pada elevasi Y_top = 0.04 m (tanpa undakan di basement & kanan gedung)
    // 1a. Akses masuk aspal dari jalan raya depan
    H.addBox(group, 7.2, 0.04, 11.0, -16.1, 0.02, 61.0, mats.asphalt, false, true);
    // 1b. Seluruh jalan aspal sisi kiri (menerus datar penuh di depan pintu basement 1-bentang hingga belakang)
    H.addBox(group, 6.85, 0.04, 81.5, -16.675, 0.02, 14.75, mats.asphalt, false, true);
    // 1c. Apron aspal penyambung mulus antara jalur kiri dan pangkal ramp porte-cochere kiri
    H.addBox(group, 4.4, 0.04, 11.2, -12.6, 0.02, 34.2, mats.asphalt, false, true);

    // 2. Jalan Lingkar Drop-off Porte-Cochere Natural & Mulus (menyatu mulus ke dek teras Y=0.85 m)
    const arcSegs = 44;
    const loopStartZ = 39.8;
    const porchCenterZ = 29.65;
    const porchHalfLane = 1.72; // jalur aspal teras selebar 3.44 m (Z = 27.93 .. 31.37 m)

    function evalLanePoint(sideSign, t, isInner) {
      // Kurva Kubik Bezier mulus: pangkal di halaman (tangent sepanjang Z) -> mulut teras (tangent sepanjang X)
      const p0 = isInner
        ? [sideSign * 8.15, loopStartZ]
        : [sideSign * 12.65, loopStartZ];
      const p1 = isInner
        ? [sideSign * 8.15, porchCenterZ + porchHalfLane + 3.6]
        : [sideSign * 12.50, porchCenterZ - porchHalfLane + 4.4];
      const p2 = isInner
        ? [sideSign * 6.35, porchCenterZ + porchHalfLane]
        : [sideSign * 8.25, porchCenterZ - porchHalfLane];
      const p3 = isInner
        ? [sideSign * 4.30, porchCenterZ + porchHalfLane]
        : [sideSign * 4.30, porchCenterZ - porchHalfLane];
      const u = 1 - t;
      const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
      const z = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
      return [x, z];
    }

    function evalLaneHeight(t) {
      // Naik mulus (Hermite) tepat dari permukaan aspal Y=0.04 di t=0 hingga dek teras Y=0.85 pada t>=0.88
      const s = Math.min(1, Math.max(0, t / 0.88));
      const smooth = s * s * (3 - 2 * s);
      return 0.04 + (L.drivePorchY - 0.04) * smooth;
    }

    function buildNaturalDriveMesh(sideSign, mode, yOffset, mat, tStart = 0) {
      const positions = [];
      const uvs = [];
      const indices = [];
      for (let i = 0; i <= arcSegs; i++) {
        const t = tStart + (i / arcSegs) * (1 - tStart);
        const yTop = evalLaneHeight(t) + yOffset;
        let [xA, zA] = evalLanePoint(sideSign, t, true);
        let [xB, zB] = evalLanePoint(sideSign, t, false);

        if (mode === "innerCurb") {
          const dx = xB - xA, dz = zB - zA, len = Math.hypot(dx, dz) || 1;
          xB = xA; zB = zA;
          xA = xB - (dx / len) * 0.22; zA = zB - (dz / len) * 0.22;
        } else if (mode === "outerCurb") {
          const dx = xB - xA, dz = zB - zA, len = Math.hypot(dx, dz) || 1;
          xA = xB; zA = zB;
          xB = xA + (dx / len) * 0.24; zB = zB + (dz / len) * 0.24;
        }

        // Susun (dalam -> luar) selalu searah agar normal atas (+Y) konsisten di kiri & kanan
        if (sideSign > 0) {
          positions.push(xA, 0, zA, xA, yTop, zA, xB, yTop, zB, xB, 0, zB);
        } else {
          positions.push(xB, 0, zB, xB, yTop, zB, xA, yTop, zA, xA, 0, zA);
        }
        uvs.push(0, t * 4, 0, t * 4, 1, t * 4, 1, t * 4);
      }
      for (let i = 0; i < arcSegs; i++) {
        const b0 = i * 4;
        const b1 = (i + 1) * 4;
        indices.push(b0 + 1, b0 + 2, b1 + 2, b0 + 1, b1 + 2, b1 + 1);
        indices.push(b0 + 0, b0 + 1, b1 + 1, b0 + 0, b1 + 1, b1 + 0);
        indices.push(b0 + 2, b0 + 3, b1 + 3, b0 + 2, b1 + 3, b1 + 2);
      }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      const mesh = new THREE.Mesh(geom, mat);
      H.enableShadows(mesh, true, true);
      return mesh;
    }

    for (const sideSign of [-1, 1]) {
      group.add(buildNaturalDriveMesh(sideSign, "road", 0.0, mats.asphalt, 0));
      group.add(buildNaturalDriveMesh(sideSign, "innerCurb", 0.06, mats.concreteLight, 0));
      // Pada sisi kiri, kanstin luar & railing dimulai tepat di titik tanjakan (t=0.38) agar jalur masuk tetap terbuka mulus
      group.add(buildNaturalDriveMesh(sideSign, "outerCurb", 0.07, mats.concreteLight, sideSign < 0 ? 0.38 : 0));

      // Railing pengaman stainless 2-palang di sisi luar ramp yang menanjak (sesuai audit_p2_left_drive.png)
      const railSteps = 8;
      let prevPt = null;
      for (let r = 0; r <= railSteps; r++) {
        const t = 0.40 + (r / railSteps) * 0.58;
        const [rx, rz] = evalLanePoint(sideSign, t, false);
        const [ix, iz] = evalLanePoint(sideSign, t, true);
        const dx = rx - ix, dz = rz - iz, l = Math.hypot(dx, dz) || 1;
        const px = rx + (dx / l) * 0.14;
        const pz = rz + (dz / l) * 0.14;
        const py = evalLaneHeight(t) + 0.06;
        H.addBoxBot(group, 0.05, 0.85, 0.05, px, py, pz, mats.stainlessMetal);
        if (prevPt) {
          const sx = px - prevPt[0], sy = py - prevPt[1], sz = pz - prevPt[2];
          const segL = Math.hypot(sx, sy, sz);
          for (const hOff of [0.45, 0.82]) {
            const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, segL, 6), mats.stainlessMetal);
            bar.position.set((px + prevPt[0]) * 0.5, (py + prevPt[1]) * 0.5 + hOff, (pz + prevPt[2]) * 0.5);
            bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(sx, sy, sz).normalize());
            group.add(bar);
          }
        }
        prevPt = [px, py, pz];
      }

      // Lis beton lurus batas dalam pulau taman bulan sabit (sisi tangga luar)
      H.addBoxBot(group, 0.18, 0.14, 6.4, sideSign * 4.44, 0, 36.2, mats.concreteLight);

      // Pulau taman bulan sabit mulus mengikuti kurva dalam jalan (antara tangga luar & kurva innerCurb)
      const grassPos = [];
      const grassIdx = [];
      const islandSegs = 20;
      for (let i = 0; i <= islandSegs; i++) {
        const t = (i / islandSegs) * 0.86;
        const [ix, iz] = evalLanePoint(sideSign, t, true);
        // Batas dalam pulau taman: sejajar sisi tangga luar (|X| = 4.45) melengkung mulus ke Z=39.8
        const innerEdgeX = sideSign * (4.45 + Math.pow(1 - t / 0.86, 1.4) * 2.15);
        const innerEdgeZ = iz;
        if (sideSign > 0) {
          grassPos.push(innerEdgeX, 0.12, innerEdgeZ, ix, 0.12, iz);
        } else {
          grassPos.push(ix, 0.12, iz, innerEdgeX, 0.12, innerEdgeZ);
        }
      }
      for (let i = 0; i < islandSegs; i++) {
        const b = i * 2;
        grassIdx.push(b, b + 1, b + 3, b, b + 3, b + 2);
      }
      const gGeom = new THREE.BufferGeometry();
      gGeom.setAttribute("position", new THREE.Float32BufferAttribute(grassPos, 3));
      gGeom.setIndex(grassIdx);
      gGeom.computeVertexNormals();
      const gMesh = new THREE.Mesh(gGeom, mats.grass);
      H.enableShadows(gMesh, false, true);
      group.add(gMesh);

      // Tanaman bunga kuning & semak sepanjang pulau taman bulan sabit
      for (let k = 0; k < 5; k++) {
        const t = 0.12 + (k / 4) * 0.72;
        const [ix, iz] = evalLanePoint(sideSign, t, true);
        const gx = ix - sideSign * 0.85;
        const gz = iz + 0.15;
        addLeafCluster(group, gx, 0.12, gz, 0.92, 0.58, mats);
        const yw = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.40, 5), mats.flowerYellow);
        yw.position.set(gx + sideSign * 0.16, 0.54, gz - 0.10);
        group.add(yw);
      }

      // 2 pohon topiari kecil bertingkat di sisi tangga luar (sesuai crop_p2_building_closeup)
      const tx = sideSign * 5.35;
      const tz = 33.8;
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.85, 7), mats.trunk);
      tr.position.set(tx, 0.92, tz);
      H.enableShadows(tr, true, true);
      group.add(tr);
      addLeafCluster(group, tx, 1.38, tz, 1.15, 0.95, mats);
      addLeafCluster(group, tx + sideSign * 0.2, 0.92, tz, 0.72, 0.55, mats);

      // Bedeng tanaman berdaun lebar di sepanjang kaki sayap depan (|X| = 5.5 .. 13.0)
      H.addBoxBot(group, 7.6, 0.18, 2.2, sideSign * 9.3, 0, 27.6, mats.grass);
      for (let p = 0; p < 8; p++) {
        const px = sideSign * (5.8 + p * 0.92);
        addLeafCluster(group, px, 0.18, 27.6 + (p % 2) * 0.32, 1.25, 1.05, mats);
      }
    }

    // 3. Tiang Bendera Merah-Putih di Tengah Halaman (X = 0, Z = 40.5 m)
    const fp = site.flagpole;
    for (let ring = 0; ring < 3; ring++) {
      const r = 1.65 - ring * 0.42;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.08, 0.14, 24), mats.concreteLight);
      cyl.position.set(fp.x, 0.07 + ring * 0.14, fp.z);
      H.enableShadows(cyl, true, true);
      group.add(cyl);
    }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, fp.h, 12), mats.stainlessMetal);
    pole.position.set(fp.x, fp.h * 0.5 + 0.42, fp.z);
    H.enableShadows(pole, true, true);
    group.add(pole);

    // Bendera Merah Putih bersegmen agar bisa berkibar halus
    const flagW = 2.30;
    const flagH = 1.48;
    const flagGeom = new THREE.PlaneGeometry(flagW, flagH, 14, 6);
    flagGeom.translate(flagW * 0.5, 0, 0);
    // Warnai vertex atas merah, bawah putih
    const fPos = flagGeom.attributes.position;
    const colors = new Float32Array(fPos.count * 3);
    const colRed = new THREE.Color(0xc91a1e).convertSRGBToLinear();
    const colWhite = new THREE.Color(0xebebeb).convertSRGBToLinear();
    for (let i = 0; i < fPos.count; i++) {
      const y = fPos.getY(i);
      const c = y >= 0 ? colRed : colWhite;
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    flagGeom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const flagMat = new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.72, metalness: 0.02, side: THREE.DoubleSide
    });
    flagMeshRef = new THREE.Mesh(flagGeom, flagMat);
    flagMeshRef.position.set(fp.x, fp.h - 0.55, fp.z);
    H.enableShadows(flagMeshRef, true, false);
    flagBasePositions = new Float32Array(fPos.array);
    group.add(flagMeshRef);

    // 4. Tugu Papan Nama BPS Provinsi Kalimantan Barat + 3 Air Terjun (X = 0, Z = 55.5 m)
    const monW = site.monumentHalfW * 2;
    const monH = site.monumentH;
    const monD = site.monumentDepth;
    H.addBoxBot(group, monW, monH, monD, 0, 0, site.lotFrontZ, mats.monumentDark);
    // Muka depan bertuliskan nama & logo
    const monFace = new THREE.Mesh(new THREE.PlaneGeometry(monW - 0.25, monH - 0.18), mats.monumentPlaque);
    monFace.position.set(0, monH * 0.5 + 0.04, site.lotFrontZ + monD * 0.5 + 0.02);
    group.add(monFace);
    // Kolam air tipis + 3 pancuran air terjun biru
    H.addBoxBot(group, monW + 0.4, 0.08, 0.95, 0, 0, site.lotFrontZ + monD * 0.5 + 0.48, mats.waterSpout);
    for (const wx of [-2.45, 0, 2.45]) {
      const spout = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.44, 0.26), mats.waterSpout);
      spout.position.set(wx, 0.24, site.lotFrontZ + monD * 0.5 + 0.14);
      spout.rotation.x = 0.25;
      group.add(spout);
    }

    // 5. Pagar Depan Kanan (4 bentang) & Kiri (2 bentang + 1 bentang samping pos satpam)
    const rightFenceStart = site.monumentHalfW;
    const rightFenceStep = (site.lotMaxX - rightFenceStart) / 4;
    for (let i = 0; i < 4; i++) {
      group.add(buildFenceBay(rightFenceStart + i * rightFenceStep, rightFenceStart + (i + 1) * rightFenceStep, site.lotFrontZ, mats));
    }

    const leftFenceEnd = -site.monumentHalfW;
    const leftGateRight = -12.6;
    const leftFenceStep = (leftFenceEnd - leftGateRight) / 2;
    for (let i = 0; i < 2; i++) {
      group.add(buildFenceBay(leftGateRight + i * leftFenceStep, leftGateRight + (i + 1) * leftFenceStep, site.lotFrontZ, mats));
    }
    // 1 bentang pagar di sebelah kiri gerbang masuk (depan pos satpam)
    group.add(buildFenceBay(-22.6, -19.5, site.lotFrontZ, mats));

    // Pagar Samping & Pagar Belakang (sesuai P8 Tampak Belakang + P4 Tampak Atas)
    const wallSideH = 1.65;
    H.addBoxBot(group, 0.28, wallSideH, siteD, site.lotMaxX, 0, siteCZ, mats.concreteLight);
    H.addBoxBot(group, 0.28, wallSideH, siteD, site.lotMinX + 1.0, 0, siteCZ, mats.concreteLight);
    H.addBoxBot(group, siteW - 1.0, site.rearFenceH, 0.32, siteCX + 0.5, 0, site.lotBackZ, mats.plinthGrey);

    // Deretan cemara/semak rapi di depan pagar belakang & samping kanan
    for (let x = -15.5; x <= 15.5; x += 2.2) {
      group.add(buildConiferShrub(x, 0, site.lotBackZ + 1.25, 1.95, 0.58, mats));
    }
    for (let z = 28.0; z <= 53.5; z += 1.65) {
      group.add(buildConiferShrub(site.lotMaxX - 1.05, 0, z, 1.55, 0.65, mats));
    }
    // Pulau semak sepanjang jalan masuk kiri
    for (const islandZ of [36.5, 42.5, 48.5]) {
      H.addBoxBot(group, 1.15, 0.14, 4.4, -20.1, 0, islandZ, mats.grass);
      for (let dz = -1.5; dz <= 1.5; dz += 1.0) {
        group.add(buildConiferShrub(-20.1, 0.14, islandZ + dz, 1.85, 0.55, mats));
      }
    }

    // 6. Pos Satpam di Gerbang Kiri (X = -20.6, Z = 52.8 m)
    const gh = site.guardhouse;
    H.addBoxBot(group, gh.w, 1.05, gh.d, gh.x, 0, gh.z, mats.wallDark);
    H.addBoxBot(group, gh.w - 0.12, 1.25, gh.d - 0.12, gh.x, 1.05, gh.z, mats.glassCurtain);
    H.addBoxBot(group, 0.16, 1.25, 0.16, gh.x + gh.w * 0.45, 1.05, gh.z + gh.d * 0.45, mats.wallMid);
    H.addBoxBot(group, 0.16, 1.25, 0.16, gh.x - gh.w * 0.45, 1.05, gh.z + gh.d * 0.45, mats.wallMid);
    H.addBoxBot(group, gh.w + 0.55, 0.46, gh.d + 0.55, gh.x, 2.30, gh.z, mats.concreteLight);

    // 7. Papan Reklame Besar di Sudut Kiri Depan (X = -23.2, Z = 55.2 m) & Tiang Sudut P1
    const bb = site.billboard;
    const bbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, bb.postH, 10), mats.poleBrown);
    bbPole.position.set(bb.x, bb.postH * 0.5, bb.z);
    H.enableShadows(bbPole, true, true);
    group.add(bbPole);
    const bbPanel = H.addBox(group, 0.25, bb.h, bb.w, bb.x, bb.postH - bb.h * 0.15, bb.z, mats.wallMid);
    bbPanel.rotation.y = 0.08;

    // Tiang lampu/menara sudut kiri depan sesuai crop_p1_left_pole_fence.png
    const cornerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 6.2, 10), mats.concreteLight);
    cornerPole.position.set(-22.2, 3.1, 56.2);
    H.enableShadows(cornerPole, true, true);
    group.add(cornerPole);
    H.addBoxBot(group, 0.42, 5.4, 0.42, -22.2, 6.2, 56.2, mats.wallDark);

    // 8. 4 Tiang Listrik & Kabel Sepanjang Sisi Kiri
    const px = site.utilityPolesX;
    const pzs = site.utilityPolesZ;
    pzs.forEach((pz) => group.add(buildUtilityPole(px, pz, mats)));
    // Kabel listrik antartiang
    for (let i = 0; i < pzs.length - 1; i++) {
      const zA = pzs[i];
      const zB = pzs[i + 1];
      const span = Math.abs(zA - zB);
      for (const kx of [-1.0, 0, 1.0]) {
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, span, 4), mats.wallDarkBack);
        wire.rotation.x = Math.PI / 2;
        wire.position.set(px + kx, 10.65, (zA + zB) * 0.5);
        group.add(wire);
      }
    }

    // 9. 2 Pohon Palem Besar Halaman Depan + Mobil SUV Hitam Realistis di Driveway Kiri
    group.add(buildPalmTree(-6.8, 48.2, 1.12, mats));
    group.add(buildPalmTree(6.8, 48.2, 1.12, mats));
    group.add(buildParkedSUV(-17.8, 0.04, 30.8, 0.12, mats));

    return group;
  }

  /**
   * Animasi ringan berkibarnya bendera Merah Putih
   */
  function updateAnimation(timeSec) {
    if (!flagMeshRef || !flagBasePositions) return;
    const pos = flagMeshRef.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const bx = flagBasePositions[i * 3];
      const by = flagBasePositions[i * 3 + 1];
      const distRatio = Math.min(1, bx / 2.3);
      const wave = Math.sin(bx * 3.1 - timeSec * 4.2) * 0.14 * distRatio;
      const flutter = Math.cos(by * 4.0 - timeSec * 5.8) * 0.03 * distRatio;
      pos.setZ(i, wave + flutter);
    }
    pos.needsUpdate = true;
    flagMeshRef.geometry.computeVertexNormals();
  }

  return { build, updateAnimation };
})();
