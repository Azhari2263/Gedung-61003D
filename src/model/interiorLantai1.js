/**
 * Modul Interior Lantai 1 (Mengacu penuh pada Desain Layout Gedung.pdf Lembar 13–15)
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.InteriorLantai1 = (function () {
  const S = window.BPS3D.Specs;
  const IH = window.BPS3D.InteriorHelpers;

  function build(mats, labelGroup, roomRegistry) {
    const group = new THREE.Group();
    group.name = "Interior_Lantai_1";

    const y = S.levels.l1TopY; // 2.25 m
    const h = 3.45;            // Bersih di bawah plafon L2 (5.85 m)
    const t = 0.14;

    // 1. Dasar Lantai Zona Utama Lantai 1 (dengan celah bukaan tangga Basement->L1)
    IH.addFloorZone(group, 2.50, 13.05, -25.35, 10.575, y, mats.floorTileYellow, 0.025);
    IH.addFloorZone(group, -13.05, -2.50, -25.35, 16.575, y, mats.floorTileGreen, 0.025);
    IH.addFloorZone(group, -13.05, 13.05, 16.575, 25.35, y, mats.floorTileCream, 0.025);
    IH.addFloorZone(group, 2.50, 7.50, 10.575, 16.575, y, mats.floorTileCream, 0.025);

    // 2. Ruang Kerja Terbuka Bagian Umum (+X, Z = -25.35 .. +4.575) — 5 Kluster + Lemari 3 Laci
    const umumClustersZ = [-22.4, -16.4, -10.4, -4.4, 1.6];
    umumClustersZ.forEach((cz, idx) => {
      IH.addWorkstationCluster(group, 6.50, y, cz, 0, 5, mats, { unitW: 1.20, depthOne: 0.60, chairMat: mats.chairDark });
      // Meja Printer (0.6x0.6 m) di ujung +X/-Z kluster + 1 Meja Koordinator sejajar sumbu X
      IH.addSingleDesk(group, 10.05, y, cz - 0.85, 0, 0.65, 0.60, mats, { hasMonitor: false });
      IH.addSingleDesk(group, 11.55, y, cz, 0, 1.45, 0.78, mats, { chairFront: true, chairBack: true });
      IH.addWallAC(group, 12.90, y + 2.75, cz, -Math.PI / 2, mats);

      if (idx < 4) {
        // Lemari Arsip dinding koridor X = +2.68
        IH.addCabinet(group, 2.72, y, cz, Math.PI / 2, 1.80, 1.25, 0.40, mats.cabinetBrown, mats);
        // Sepasang Lemari Laci 3 Laci mengapit kolom tengah X = 7.50 di antara setiap workstation
        const colZ = -19.425 + idx * 6.0;
        IH.addDrawerCabinet3(group, 6.15, y, colZ, 0, mats);
        IH.addDrawerCabinet3(group, 8.85, y, colZ, 0, mats);
        IH.addWaterDispenser(group, 7.50, y, colZ - 0.52, mats);
      }
    });

    // 3. R. Kabag Umum (X = 7.50 .. 13.05, Z = 4.575 .. 10.575)
    IH.addFloorZone(group, 7.50, 13.05, 4.575, 10.575, y + 0.006, mats.floorTileYellow, 0.02);
    IH.addWall(group, 7.50, 4.575, 13.05, 4.575, y, h, t, mats.wallPlaster);
    IH.addWall(group, 7.50, 10.575, 13.05, 10.575, y, h, t, mats.wallPlaster);
    IH.addDoorWall(group, 7.50, 4.575, 7.50, 10.575, y, h, t, mats.wallPlaster, [
      { dist: 0.90, width: 1.00, doorHeight: 2.15, swingSign: 1 }
    ], mats);
    IH.addCabinet(group, 10.25, y, 10.28, 0, 4.20, 2.25, 0.42, mats.cabinetBrown, mats);
    IH.addExecDesk(group, 10.25, y, 8.75, Math.PI, mats);
    IH.addSofa(group, 11.70, y, 5.45, 0, 1.65, 0.78, mats.sofaCream, mats);
    IH.addSofa(group, 12.40, y, 6.75, -Math.PI / 2, 1.45, 0.78, mats.sofaCream, mats);
    IH.addCoffeeTable(group, 11.40, y, 6.65, 0, 0.95, 0.48, mats);
    IH.addWallTV(group, 7.66, y + 1.55, 6.55, Math.PI / 2, 1.35, 0.78, mats);
    IH.addWallAC(group, 12.90, y + 2.75, 7.50, -Math.PI / 2, mats);

    // 4. Intersection (X = 3.60 .. 7.50, Z = 6.575 .. 10.575)
    IH.addFloorZone(group, 3.60, 7.50, 6.575, 10.575, y + 0.008, mats.floorTilePeach, 0.02);
    IH.addFloorZone(group, 2.50, 7.50, 4.575, 6.575, y + 0.005, mats.floorTileYellow, 0.02);
    IH.addWall(group, 3.60, 10.575, 7.50, 10.575, y, h, t, mats.wallAccentOrange);
    IH.addDoorWall(group, 3.60, 6.575, 7.50, 6.575, y, h, t, mats.wallAccentOrange, [
      { dist: 1.95, width: 1.50, doorHeight: 2.20, isDouble: true, isGlass: true, swingSign: -1 }
    ], mats);
    IH.addDoorWall(group, 3.60, 6.575, 3.60, 10.575, y, h, t, mats.wallAccentOrange, [
      { dist: 2.00, width: 1.50, doorHeight: 2.20, isDouble: true, isGlass: true, swingSign: 1 }
    ], mats);
    IH.addWallTV(group, 5.55, y + 1.65, 10.42, Math.PI, 1.50, 0.88, mats, mats.screenAula);

    // 5. Inti Tengah (X = -2.50 .. +2.50, Z = -25.35 .. +6.40)
    // 5A. Toilet Wanita & Toilet Pria (Z = -25.35 .. -16.40)
    IH.addFloorZone(group, -2.50, 2.50, -25.35, -16.40, y + 0.008, mats.floorTileToilet, 0.02);
    IH.addWall(group, 0.0, -25.35, 0.0, -16.40, y, h, 0.12, mats.wallPlaster);
    IH.addWall(group, 2.50, -25.35, 2.50, -16.40, y, h, t, mats.wallPlaster);
    IH.addWall(group, -2.50, -25.35, -2.50, -16.40, y, h, t, mats.wallPlaster);
    IH.addDoorWall(group, -2.50, -16.40, 2.50, -16.40, y, h, t, mats.wallPlaster, [
      { dist: 1.10, width: 0.95, doorHeight: 2.15, swingSign: -1 },
      { dist: 3.90, width: 0.95, doorHeight: 2.15, swingSign: 1 }
    ], mats);
    for (let s = 0; s < 4; s++) {
      const sz = -24.55 + s * 1.25;
      IH.addWall(group, 0.85, sz + 0.62, 2.45, sz + 0.62, y, 2.10, 0.05, mats.cubicleYellow);
      IH.addDoorWall(group, 0.85, sz - 0.62, 0.85, sz + 0.62, y, 2.10, 0.05, mats.cubicleYellow, [
        { dist: 0.62, width: 0.68, doorHeight: 2.00, swingSign: 1 }
      ], mats);
      IH.addToiletFixture(group, 2.08, y, sz, -Math.PI / 2, mats);

      IH.addWall(group, -2.45, sz + 0.62, -0.85, sz + 0.62, y, 2.10, 0.05, mats.cubicleYellow);
      IH.addDoorWall(group, -0.85, sz - 0.62, -0.85, sz + 0.62, y, 2.10, 0.05, mats.cubicleYellow, [
        { dist: 0.62, width: 0.68, doorHeight: 2.00, swingSign: -1 }
      ], mats);
      IH.addToiletFixture(group, -2.08, y, sz, Math.PI / 2, mats);
    }
    IH.addSinkCounter(group, 0.34, y, -22.2, Math.PI / 2, 2, mats);
    IH.addSinkCounter(group, -0.34, y, -23.4, -Math.PI / 2, 2, mats);
    for (let u = 0; u < 3; u++) {
      IH.addUrinal(group, -0.14, y, -21.4 + u * 0.72, -Math.PI / 2, mats);
    }
    IH.addWall(group, 0.85, -18.8, 2.45, -18.8, y, 2.20, 0.08, mats.wallPlaster);
    IH.addToiletFixture(group, 1.95, y, -17.6, -Math.PI / 2, mats);
    IH.addWall(group, -2.45, -18.8, -0.85, -18.8, y, 2.20, 0.08, mats.wallPlaster);
    IH.addToiletFixture(group, -1.95, y, -17.6, Math.PI / 2, mats);

    // 5B. Kursi Tunggu WC / Laktasi / Difabel (Z = -16.40 .. -13.40) — jalur silang -X<->+X terbuka
    IH.addFloorZone(group, -2.50, 2.50, -16.40, -13.40, y + 0.008, mats.floorTilePeach, 0.02);
    IH.addDoorWall(group, 2.50, -16.40, 2.50, -13.40, y, h, t, mats.wallPlaster, [
      { dist: 1.50, width: 1.90, doorHeight: 2.35, isDouble: true, swingSign: 1 }
    ], mats);
    IH.addDoorWall(group, -2.50, -16.40, -2.50, -13.40, y, h, t, mats.wallPlaster, [
      { dist: 1.50, width: 1.90, doorHeight: 2.35, isDouble: true, swingSign: -1 }
    ], mats);
    IH.addSofa(group, 0, y, -13.95, Math.PI, 2.00, 0.72, mats.sofaCream, mats);

    // 5C. Pantri (Z = -13.40 .. -10.80, X = -2.50 .. +2.50)
    IH.addFloorZone(group, -2.50, 2.50, -13.40, -10.80, y + 0.008, mats.floorTilePeach, 0.02);
    IH.addWall(group, -2.50, -13.40, 2.50, -13.40, y, h, t, mats.wallPlaster);
    IH.addDoorWall(group, 2.50, -13.40, 2.50, -10.80, y, h, t, mats.wallPlaster, [
      { dist: 1.30, width: 1.15, doorHeight: 2.20, swingSign: 1 }
    ], mats);
    IH.addDoorWall(group, -2.50, -13.40, -2.50, -10.80, y, h, t, mats.wallPlaster, [
      { dist: 1.85, width: 1.10, doorHeight: 2.20, swingSign: -1 }
    ], mats);
    IH.addCabinet(group, 0.55, y, -11.20, 0, 3.00, 0.90, 0.58, mats.deskTopMaple, mats);
    for (let b = 0; b < 6; b++) {
      const bx = -0.70 + b * 0.50;
      IH.addChair(group, bx, y, -11.75, 0, mats.chairCream, mats, 0.95);
      IH.addCabinet(group, bx, y, -12.65, 0, 0.42, 0.72, 0.42, mats.cabinetBrown, mats);
    }
    IH.addCabinet(group, -1.95, y, -11.30, 0, 0.70, 1.75, 0.70, mats.cabinetGrey, mats);

    // 5D. Tangga Utama Tengah (Z = -10.80 .. -5.20, X = -2.50 .. +2.50)
    //     Lajur kiri = bukaan kedatangan Basement (-10.75..-8.45), lajur kanan = naik ke Lantai 2 (-10.20..-5.80)
    IH.addFloorZone(group, -2.50, -0.80, -10.80, -5.20, y + 0.006, mats.floorTileGrey, 0.02);
    IH.addFloorZone(group, -0.80, 2.50, -8.45, -5.20, y + 0.006, mats.floorTileGrey, 0.02);
    IH.addFloorZone(group, 0.72, 2.50, -10.80, -8.45, y + 0.006, mats.floorTileGrey, 0.02);
    IH.addWall(group, -2.50, -10.80, 2.50, -10.80, y, h, t, mats.wallPlaster);
    // Pagar kaca pengaman di tepi lubang kedatangan Basement
    IH.addGlassPartition(group, -0.80, -10.72, 0.72, -10.72, y, 1.00, 0.05, mats);
    IH.addGlassPartition(group, -0.80, -10.72, -0.80, -8.45, y, 1.00, 0.05, mats);
    // Tangga kanan naik dari L1 (Z=-10.20, Y=2.25) ke L2 (Z=-5.80, Y=6.40)
    IH.addStaircase(group, 1.48, -10.20, -5.80, y, S.levels.l2TopY, 1.45, 16, mats, false, "z");
    // Shaft blok sisi -X tangga (terbuka di Z=-10.80..-9.80 agar bisa diakses dari sisi kiri juga)
    IH.addWall(group, -1.80, -9.60, -1.80, -5.60, y, h, 0.95, mats.wallPlasterSoft);

    // 5E. R. Kabid II (Z = -5.20 .. +0.40, X = -2.50 .. +2.50)
    IH.addFloorZone(group, -2.50, 2.50, -5.20, 0.40, y + 0.008, mats.floorTileYellow, 0.02);
    IH.addWall(group, -2.50, -5.20, 2.50, -5.20, y, h, t, mats.wallPlaster);
    IH.addWall(group, -2.50, 0.40, 2.50, 0.40, y, h, t, mats.wallPlaster);
    IH.addWall(group, 2.50, -5.20, 2.50, 0.40, y, h, t, mats.wallPlaster);
    IH.addDoorWall(group, -2.50, -5.20, -2.50, 0.40, y, h, t, mats.wallPlaster, [
      { dist: 0.95, width: 1.00, doorHeight: 2.15, swingSign: -1 }
    ], mats);
    IH.addExecDesk(group, 0.45, y, -2.25, -Math.PI / 2, mats);
    IH.addSofa(group, 1.45, y, -4.45, 0, 1.45, 0.72, mats.sofaCream, mats);
    IH.addSofa(group, 0.30, y, -3.70, Math.PI / 2, 1.05, 0.72, mats.sofaCream, mats);
    IH.addCoffeeTable(group, 1.35, y, -3.55, 0, 0.85, 0.42, mats);
    IH.addWallTV(group, -2.35, y + 1.55, -2.25, Math.PI / 2, 1.35, 0.78, mats);
    IH.addWallAC(group, 2.34, y + 2.75, -2.20, -Math.PI / 2, mats);

    // 5F. Ruang Server (Z = 0.40 .. 6.40, X = -2.50 .. +2.50) — Pintu sesuai denah di sisi -X (X=-2.50, Z=+5.65)
    IH.addFloorZone(group, -2.50, 2.50, 0.40, 6.40, y + 0.01, mats.floorTileGrey, 0.025);
    IH.addWall(group, 2.50, 0.40, 2.50, 6.40, y, h, t, mats.wallPlaster);
    IH.addWall(group, -2.50, 6.40, 2.50, 6.40, y, h, t, mats.wallPlaster);
    IH.addDoorWall(group, -2.50, 0.40, -2.50, 6.40, y, h, t, mats.wallPlaster, [
      { dist: 5.25, width: 1.15, doorHeight: 2.20, isGlass: true, swingSign: -1 }
    ], mats);
    for (let sr = 0; sr < 4; sr++) {
      IH.addServerRack(group, -1.05, y, 1.40 + sr * 1.05, Math.PI / 2, mats);
      IH.addServerRack(group, 1.15, y, 1.40 + sr * 1.05, -Math.PI / 2, mats);
    }
    IH.addWallAC(group, 0, y + 2.75, 0.56, 0, mats);

    // 6. Ruang Kerja Terbuka Bagian Teknis (-X, Z = -25.35 .. +16.575) — 6 Kluster + Lemari 3 Laci + Lounge
    IH.addRack(group, -10.5, y, -24.90, 0, 2.6, 2.0, 0.55, 5, mats);
    IH.addRack(group, -5.2, y, -24.90, 0, 2.6, 2.0, 0.55, 5, mats);

    const teknisClusters = [
      { z: -22.2, cx: -6.50, pairs: 5 },
      { z: -16.2, cx: -6.50, pairs: 5 },
      { z: -10.2, cx: -6.50, pairs: 5 },
      { z: -4.2,  cx: -6.50, pairs: 5 },
      { z: 1.8,   cx: -6.50, pairs: 5 },
      { z: 13.0,  cx: -7.20, pairs: 4 } // Sisakan jalur jalan lebar X = -4.8 .. -2.5 menuju R. Rapat & R. Konsultasi
    ];
    teknisClusters.forEach((tc, idx) => {
      IH.addWorkstationCluster(group, tc.cx, y, tc.z, 0, tc.pairs, mats, { unitW: 1.20, depthOne: 0.60, chairMat: mats.chairDark });
      // Printer di ujung -X kluster + 2 Meja Koordinator sejajar sumbu X
      IH.addSingleDesk(group, -10.05, y, tc.z, 0, 0.65, 0.60, mats, { hasMonitor: false });
      IH.addSingleDesk(group, -11.55, y, tc.z - 1.15, 0, 1.35, 0.72, mats, { chairFront: true, chairBack: true });
      IH.addSingleDesk(group, -11.55, y, tc.z + 1.15, 0, 1.35, 0.72, mats, { chairFront: true, chairBack: true });
      IH.addWallAC(group, -12.90, y + 2.75, tc.z, Math.PI / 2, mats);

      if (idx < 4) {
        // Sepasang Lemari Laci 3 Laci mengapit kolom tengah X = -7.50 di antara setiap workstation
        const colZ = -19.425 + idx * 6.0;
        IH.addDrawerCabinet3(group, -8.85, y, colZ, 0, mats);
        IH.addDrawerCabinet3(group, -6.15, y, colZ, 0, mats);
        IH.addWaterDispenser(group, -7.50, y, colZ - 0.52, mats);
      }
    });
    // Tambahan lemari 3 laci di antara Kluster 4 (Z=1.8) dan area Lounge (Z=4.575)
    IH.addDrawerCabinet3(group, -8.85, y, 4.575, 0, mats);
    IH.addDrawerCabinet3(group, -6.15, y, 4.575, 0, mats);
    IH.addWaterDispenser(group, -7.50, y, 4.05, mats);

    // Lounge Area Bagian Teknis (X = -6.8 .. -2.7, Z = 6.8 .. 11.2)
    IH.addCabinet(group, -4.60, y, 6.75, 0, 2.40, 1.05, 0.55, mats.deskTopMaple, mats);
    IH.addSofa(group, -3.40, y, 8.85, -Math.PI / 2, 1.65, 0.80, mats.sofaCream, mats);
    IH.addSofa(group, -4.65, y, 7.65, 0, 1.40, 0.78, mats.sofaCream, mats);
    IH.addSofa(group, -4.65, y, 10.05, Math.PI, 1.40, 0.78, mats.sofaCream, mats);
    IH.addCoffeeTable(group, -4.65, y, 8.85, 0, 0.90, 0.65, mats);
    for (let k = 0; k < 4; k++) {
      IH.addSofa(group, -5.80 + k * 1.15, y, 15.65, Math.PI, 0.82, 0.75, mats.sofaCream, mats);
    }

    // 7. Area Depan Kanan (+X, Z = 10.575 .. 25.35): Toilet Depan, Tangga Depan, P3K, Playground, Laktasi
    // 7A. Toilet Wanita (Z = 10.575 .. 13.575) & Toilet Pria (Z = 13.575 .. 16.575)
    IH.addFloorZone(group, 7.50, 13.05, 10.575, 16.575, y + 0.008, mats.floorTileToilet, 0.02);
    IH.addWall(group, 7.50, 13.575, 13.05, 13.575, y, h, 0.12, mats.wallPlaster);
    IH.addWall(group, 7.50, 16.575, 13.05, 16.575, y, h, t, mats.wallPlaster);
    IH.addDoorWall(group, 7.50, 10.575, 7.50, 16.575, y, h, t, mats.wallPlaster, [
      { dist: 1.50, width: 0.95, doorHeight: 2.15, swingSign: -1 },
      { dist: 4.50, width: 0.95, doorHeight: 2.15, swingSign: 1 }
    ], mats);
    for (const [tzBase, hasUr] of [[11.05, false], [14.05, true]]) {
      for (let st = 0; st < 3; st++) {
        const sx = 10.15 + st * 0.95;
        IH.addWall(group, sx + 0.45, tzBase, sx + 0.45, tzBase + 1.65, y, 2.10, 0.05, mats.cubicleYellow);
        IH.addDoorWall(group, sx - 0.45, tzBase + 1.65, sx + 0.45, tzBase + 1.65, y, 2.10, 0.05, mats.cubicleYellow, [
          { dist: 0.45, width: 0.65, doorHeight: 2.00, swingSign: 1 }
        ], mats);
        IH.addToiletFixture(group, sx, y, tzBase + 0.40, 0, mats);
      }
      IH.addSinkCounter(group, 11.2, y, tzBase + 2.25, Math.PI, 2, mats);
      if (hasUr) {
        IH.addUrinal(group, 9.55, y, tzBase + 2.35, Math.PI, mats);
      }
    }

    // 7B. Tangga Depan Kanan + Gudang Kebersihan Bawah Tangga (Z = 16.575 .. 20.20, X = 7.50 .. 13.05)
    //     Sesuai denah: anak tangga naik sepanjang sumbu X dari X=7.65 (L1) ke Balok/Landing X=11.65..13.05 (L2)
    IH.addFloorZone(group, 7.50, 13.05, 16.575, 20.20, y + 0.006, mats.floorTileGrey, 0.02);
    IH.addStaircase(group, null, 7.65, 11.65, y, S.levels.l2TopY, 2.90, 14, mats, true, "x", 18.25);
    IH.addWall(group, 7.50, 20.20, 9.40, 20.20, y, h, t, mats.wallPlaster);
    IH.addDoorWall(group, 9.40, 20.20, 13.05, 20.20, y, h, t, mats.wallPlaster, [
      { dist: 0.65, width: 0.85, doorHeight: 2.10, swingSign: -1 }
    ], mats);

    // 7C. Ruang Kesehatan / P3K, Playground, R. Laktasi (Z = 20.20 .. 25.35, X = 7.60 .. 13.05)
    IH.addFloorZone(group, 10.20, 13.05, 20.20, 23.00, y + 0.008, mats.floorTileCream, 0.02);
    IH.addDoorWall(group, 10.10, 20.20, 10.10, 23.00, y, h, 0.12, mats.wallPlaster, [
      { dist: 2.10, width: 0.90, doorHeight: 2.15, swingSign: 1 }
    ], mats);
    IH.addWall(group, 10.10, 23.00, 13.05, 23.00, y, h, 0.12, mats.wallPlaster);
    for (const bx of [10.85, 12.15]) {
      const frame = IH.makeMesh(new THREE.BoxGeometry(0.95, 0.45, 1.90), mats.metalGrey);
      frame.position.set(bx, y + 0.225, 21.35);
      const matt = IH.makeMesh(new THREE.BoxGeometry(0.88, 0.14, 1.82), mats.bedSheet);
      matt.position.set(bx, y + 0.50, 21.35);
      group.add(frame, matt);
    }
    // Playground (X = 10.1 .. 12.6, Z = 23.2 .. 25.2)
    IH.addFloorZone(group, 10.10, 12.60, 23.20, 25.20, y + 0.014, mats.playmatColor, 0.025);
    IH.addCoffeeTable(group, 11.35, y + 0.015, 24.20, 0, 1.10, 0.70, mats);
    // R. Laktasi (X = 7.60 .. 10.00, Z = 23.00 .. 25.25)
    IH.addDoorWall(group, 7.60, 23.00, 10.00, 23.00, y, h, 0.12, mats.wallPlaster, [
      { dist: 0.80, width: 0.85, doorHeight: 2.15, swingSign: -1 }
    ], mats);
    IH.addWall(group, 7.60, 23.00, 7.60, 25.25, y, h, 0.12, mats.wallPlaster);
    IH.addSofa(group, 8.65, y, 24.55, Math.PI, 1.35, 0.78, mats.sofaCream, mats);

    // 8. Tiga Ruang Tertutup Belakang Resepsionis (Z = 16.575 .. 20.50, X = -13.05 .. +2.50)
    // 8A. R. Rapat (X = -2.50 .. +2.50, Z = 16.575 .. 20.50) — 2 Pintu sesuai denah (Z=20.50 & Z=16.575)
    IH.addFloorZone(group, -2.50, 2.50, 16.575, 20.50, y + 0.01, mats.floorTileBlue, 0.025);
    IH.addDoorWall(group, -2.50, 16.575, 2.50, 16.575, y, h, t, mats.wallPlaster, [
      { dist: 0.65, width: 1.00, doorHeight: 2.15, swingSign: -1 }
    ], mats);
    IH.addWall(group, 2.50, 16.575, 2.50, 20.50, y, h, t, mats.wallPlaster);
    IH.addDoorWall(group, -2.50, 20.50, 2.50, 20.50, y, h, t, mats.wallPlaster, [
      { dist: 4.35, width: 1.00, doorHeight: 2.15, isGlass: true, swingSign: 1 }
    ], mats);
    IH.addGlassPartition(group, -2.45, 20.48, 1.35, 20.48, y + 0.90, h - 0.90, 0, mats);
    IH.addMeetingTable(group, 0, y, 18.55, 0, 3.55, 1.45, 4, 2, mats, mats.chairBlue);
    IH.addWallAC(group, -2.35, y + 2.75, 18.0, Math.PI / 2, mats);
    IH.addWallAC(group, -2.35, y + 2.75, 19.3, Math.PI / 2, mats);

    // 8B. Ruang Konsultasi (X = -7.50 .. -2.50, Z = 16.575 .. 20.50) — 2 Pintu sesuai denah (Z=20.50 & Z=16.575)
    IH.addFloorZone(group, -7.50, -2.50, 16.575, 20.50, y + 0.01, mats.floorTilePeach, 0.025);
    IH.addDoorWall(group, -7.50, 16.575, -2.50, 16.575, y, h, t, mats.wallPlaster, [
      { dist: 4.35, width: 1.00, doorHeight: 2.15, swingSign: -1 }
    ], mats);
    IH.addWall(group, -2.50, 16.575, -2.50, 20.50, y, h, t, mats.wallPlaster);
    IH.addDoorWall(group, -7.50, 20.50, -2.50, 20.50, y, h, t, mats.wallPlaster, [
      { dist: 4.35, width: 1.00, doorHeight: 2.15, isGlass: true, swingSign: -1 }
    ], mats);
    IH.addSingleDesk(group, -6.10, y, 19.35, 0, 1.30, 0.65, mats, { chairFront: true, chairBack: true });
    IH.addSingleDesk(group, -3.90, y, 19.35, 0, 1.30, 0.65, mats, { chairFront: true, chairBack: true });
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 5; c++) {
        IH.addChair(group, -6.75 + c * 0.88, y, 17.30 + r * 0.85, 0, mats.chairCream, mats);
      }
    }
    IH.addWallTV(group, -5.00, y + 1.65, 20.32, Math.PI, 1.45, 0.85, mats);

    // 8C. R. Kabid I (X = -13.05 .. -7.50, Z = 16.575 .. 22.00) — Pintu masuk dari R. Bagian Teknis (Z=16.575, X=-8.25)
    IH.addFloorZone(group, -13.05, -7.50, 16.575, 22.00, y + 0.01, mats.floorTileYellow, 0.025);
    IH.addDoorWall(group, -13.05, 16.575, -7.50, 16.575, y, h, t, mats.wallPlaster, [
      { dist: 4.75, width: 1.00, doorHeight: 2.15, swingSign: -1 }
    ], mats);
    IH.addWall(group, -13.05, 22.00, -7.50, 22.00, y, h, t, mats.wallPlaster);
    IH.addWall(group, -7.50, 16.575, -7.50, 22.00, y, h, t, mats.wallPlaster);
    IH.addExecDesk(group, -10.25, y, 19.85, Math.PI, mats);
    IH.addSofa(group, -11.90, y, 17.45, 0, 1.55, 0.78, mats.sofaCream, mats);
    IH.addSofa(group, -12.40, y, 18.75, Math.PI / 2, 1.35, 0.78, mats.sofaCream, mats);
    IH.addCoffeeTable(group, -11.40, y, 18.65, 0, 0.90, 0.45, mats);
    IH.addWallTV(group, -7.66, y + 1.55, 19.50, -Math.PI / 2, 1.35, 0.78, mats);
    IH.addWallAC(group, -12.90, y + 2.75, 19.30, Math.PI / 2, mats);

    // 9. Lobi Utama, Meja Resepsionis, Konter Pelayanan & PST (Z = 20.50 .. 25.35)
    IH.addFloorZone(group, -2.40, 2.40, 20.60, 22.20, y + 0.008, mats.floorTilePeach, 0.02);
    const recDesk = IH.makeMesh(new THREE.BoxGeometry(4.10, 1.05, 0.75), mats.deskTopWhite);
    recDesk.position.set(0, y + 0.525, 22.05);
    const recTop = IH.makeMesh(new THREE.BoxGeometry(4.18, 0.06, 0.85), mats.deskTopWalnut);
    recTop.position.set(0, y + 1.08, 22.05);
    group.add(recDesk, recTop);
    IH.addChair(group, -1.05, y, 21.25, 0, mats.chairDark, mats);
    IH.addChair(group, 1.05, y, 21.25, 0, mats.chairDark, mats);
    for (const px of [-2.45, 2.45, -7.50]) {
      const mp = IH.makeMesh(new THREE.BoxGeometry(0.50, h, 0.50), mats.wallMirrorPillar);
      mp.position.set(px, y + h * 0.5, 22.05);
      group.add(mp);
    }

    for (let k = 0; k < 3; k++) {
      IH.addSingleDesk(group, -6.30 + k * 1.35, y, 22.05, 0, 1.25, 0.68, mats, { chairFront: true, chairBack: true });
    }

    for (const [lx, lz] of [[4.25, 22.15], [5.85, 22.15], [-0.45, 23.60], [-5.20, 23.80]]) {
      IH.addSofa(group, lx - 0.65, y, lz, Math.PI / 2, 0.85, 0.78, mats.sofaCream, mats);
      IH.addSofa(group, lx + 0.65, y, lz, -Math.PI / 2, 0.85, 0.78, mats.sofaCream, mats);
      IH.addCoffeeTable(group, lx, y, lz, 0, 0.45, 0.45, mats);
    }
    IH.addSingleDesk(group, 3.45, y, 24.55, Math.PI, 1.25, 0.62, mats, { chairFront: true });
    IH.addSingleDesk(group, 4.85, y, 24.55, Math.PI, 1.15, 0.62, mats, { chairFront: true });

    IH.addSingleDesk(group, -9.20, y, 24.55, Math.PI, 1.65, 0.68, mats, { chairBack: true });
    IH.addCabinet(group, -11.40, y, 24.65, 0, 3.05, 1.95, 0.75, mats.wallAccentBlue, mats);
    for (let sx = 0; sx < 3; sx++) {
      for (let sz = 0; sz < 2; sz++) {
        const ott = IH.makeMesh(new THREE.BoxGeometry(0.45, 0.42, 0.45), mats.sofaNavy);
        ott.position.set(-9.75 + sx * 0.55, y + 0.21, 22.85 + sz * 0.58);
        group.add(ott);
      }
    }

    // 10. Label Ruangan Lantai 1
    const ly = y + 3.75;
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "Lobi Utama & Resepsionis", 0.0, ly, 23.0, [5, 13, -9]);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "Pelayanan Statistik Terpadu (PST)", -6.5, ly, 23.8, [-4, 13, -9]);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "R. Rapat (Lt. 1)", 0.0, ly, 18.5, [5, 12, -8]);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "Ruang Konsultasi", -5.0, ly, 18.5, [4, 12, -8]);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "R. Kabid I", -10.3, ly, 19.3, [-5, 13, -7]);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "R. Kesehatan / P3K & Playground", 11.4, ly, 22.5);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "R. Laktasi", 8.8, ly, 24.1);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "Tangga Depan", 10.2, ly, 18.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "Toilet Depan (Pria & Wanita)", 10.2, ly, 13.5);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "Intersection", 5.5, ly, 8.6);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "R. Kabag Umum", 10.2, ly, 7.6);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "Ruang Kerja Bagian Umum", 7.8, ly, -10.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "R. Bagian Teknis", -7.8, ly, -10.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "Ruang Server", 0.0, ly, 3.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "R. Kabid II", 0.0, ly, -2.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "Tangga Tengah", 0.0, ly, -8.0);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "Pantri", 0.0, ly, -12.1);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai1", "Toilet Utama (Pria & Wanita)", 0.0, ly, -20.8);

    return group;
  }

  return { build };
})();
