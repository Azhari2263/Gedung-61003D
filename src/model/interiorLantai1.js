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

    // 2. Ruang Kerja Terbuka Bagian Umum (+X, Z = -25.35 .. +4.575) — 5 Kluster + Lemari 9 Loker
    {
      const R = IH.beginRoom(group, "l1_umum", y);
      const umumClustersZ = [-22.4, -16.4, -10.4, -4.4, 1.6];
      umumClustersZ.forEach((cz, idx) => {
        R.addWorkstationCluster(group, 6.50, y, cz, 0, 5, mats, { unitW: 1.20, depthOne: 0.60, chairMat: mats.chairDark });
        R.addSingleDesk(group, 10.05, y, cz - 0.85, 0, 0.65, 0.60, mats, { hasMonitor: false });
        R.addSingleDesk(group, 11.55, y, cz, 0, 1.45, 0.78, mats, { chairFront: true, chairBack: true });
        R.addWallAC(group, 12.90, y + 2.75, cz, -Math.PI / 2, mats);

        if (idx < 4) {
          R.addCabinet(group, 2.72, y, cz, Math.PI / 2, 1.80, 1.25, 0.40, mats.cabinetBrown, mats);
          const colZ = -19.425 + idx * 6.0;
          R.addLockerCabinet9(group, 6.15, y, colZ, 0, mats);
          R.addLockerCabinet9(group, 8.85, y, colZ, 0, mats);
          R.addWaterDispenser(group, 7.50, y, colZ - 0.52, mats);
        }
      });
    }

    // 3. R. Kabag Umum (X = 7.50 .. 13.05, Z = 4.575 .. 10.575)
    {
      const R = IH.beginRoom(group, "l1_kabag_umum", y);
      R.addFloorZone(group, 7.50, 13.05, 4.575, 10.575, y + 0.006, mats.floorTileYellow, 0.02);
      R.addWall(group, 7.50, 4.575, 13.05, 4.575, y, h, t, mats.wallPlaster);
      R.addWall(group, 7.50, 10.575, 13.05, 10.575, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, 7.50, 4.575, 7.50, 10.575, y, h, t, mats.wallPlaster, [
        { dist: 0.90, width: 1.00, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      R.addCabinet(group, 10.25, y, 10.28, 0, 4.20, 2.25, 0.42, mats.cabinetBrown, mats);
      R.addExecDesk(group, 10.25, y, 8.75, Math.PI, mats);
      R.addSofa(group, 11.70, y, 5.45, 0, 1.65, 0.78, mats.sofaCream, mats);
      R.addSofa(group, 12.40, y, 6.75, -Math.PI / 2, 1.45, 0.78, mats.sofaCream, mats);
      R.addCoffeeTable(group, 11.40, y, 6.65, 0, 0.95, 0.48, mats);
      R.addWallTV(group, 7.66, y + 1.55, 6.55, Math.PI / 2, 1.35, 0.78, mats);
      R.addWallAC(group, 12.90, y + 2.75, 7.50, -Math.PI / 2, mats);
    }

    // 4. Intersection (X = 3.60 .. 7.50, Z = 6.575 .. 10.575) — terbuka penuh di sisi +Z (4 m) ke Lobi & Toilet Depan
    {
      const R = IH.beginRoom(group, "l1_intersection", y);
      R.addFloorZone(group, 3.60, 7.50, 6.575, 10.575, y + 0.008, mats.floorTilePeach, 0.02);
      IH.addFloorZone(group, 2.50, 7.50, 4.575, 6.575, y + 0.005, mats.floorTileYellow, 0.02);
      R.addDoorWall(group, 3.60, 6.575, 7.50, 6.575, y, h, t, mats.wallAccentOrange, [
        { dist: 1.95, width: 1.50, doorHeight: 2.20, isDouble: true, isGlass: true, swingSign: -1 }
      ], mats);
      R.addDoorWall(group, 3.60, 6.575, 3.60, 10.575, y, h, t, mats.wallAccentOrange, [
        { dist: 2.00, width: 1.50, doorHeight: 2.20, isDouble: true, isGlass: true, swingSign: 1 }
      ], mats);
      R.addWallTV(group, 7.36, y + 1.65, 8.55, -Math.PI / 2, 1.50, 0.88, mats, mats.screenAula);
    }

    // 5. Inti Tengah (X = -2.50 .. +2.50, Z = -25.35 .. +6.40)
    // 5A. Toilet Wanita & Toilet Pria (Z = -25.35 .. -16.40)
    {
      const R = IH.beginRoom(group, "l1_toilet_utama", y);
      R.addFloorZone(group, -2.50, 2.50, -25.35, -16.40, y + 0.008, mats.floorTileToilet, 0.02);
      R.addWall(group, 0.0, -25.35, 0.0, -16.40, y, h, 0.12, mats.wallPlaster);
      R.addWall(group, 2.50, -25.35, 2.50, -16.40, y, h, t, mats.wallPlaster);
      R.addWall(group, -2.50, -25.35, -2.50, -16.40, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, -2.50, -16.40, 2.50, -16.40, y, h, t, mats.wallPlaster, [
        { dist: 1.10, width: 0.95, doorHeight: 2.15, swingSign: -1 },
        { dist: 3.90, width: 0.95, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      for (let s = 0; s < 4; s++) {
        const sz = -24.55 + s * 1.25;
        R.addWall(group, 0.85, sz + 0.62, 2.45, sz + 0.62, y, 2.10, 0.05, mats.cubicleYellow);
        R.addDoorWall(group, 0.85, sz - 0.62, 0.85, sz + 0.62, y, 2.10, 0.05, mats.cubicleYellow, [
          { dist: 0.62, width: 0.68, doorHeight: 2.00, swingSign: 1 }
        ], mats);
        R.addToiletFixture(group, 2.08, y, sz, -Math.PI / 2, mats);

        R.addWall(group, -2.45, sz + 0.62, -0.85, sz + 0.62, y, 2.10, 0.05, mats.cubicleYellow);
        R.addDoorWall(group, -0.85, sz - 0.62, -0.85, sz + 0.62, y, 2.10, 0.05, mats.cubicleYellow, [
          { dist: 0.62, width: 0.68, doorHeight: 2.00, swingSign: -1 }
        ], mats);
        R.addToiletFixture(group, -2.08, y, sz, Math.PI / 2, mats);
      }
      R.addSinkCounter(group, 0.34, y, -22.2, Math.PI / 2, 2, mats);
      R.addSinkCounter(group, -0.34, y, -23.4, -Math.PI / 2, 2, mats);
      for (let u = 0; u < 3; u++) {
        R.addUrinal(group, -0.14, y, -21.4 + u * 0.72, -Math.PI / 2, mats);
      }
      R.addWall(group, 0.85, -18.8, 2.45, -18.8, y, 2.20, 0.08, mats.wallPlaster);
      R.addToiletFixture(group, 1.95, y, -17.6, -Math.PI / 2, mats);
      R.addWall(group, -2.45, -18.8, -0.85, -18.8, y, 2.20, 0.08, mats.wallPlaster);
      R.addToiletFixture(group, -1.95, y, -17.6, Math.PI / 2, mats);
    }

    // 5B. Kursi Tunggu WC / Laktasi / Difabel (Z = -16.40 .. -13.40) — jalur silang -X<->+X terbuka
    {
      const R = IH.beginRoom(group, "l1_pantri", y);
      IH.addFloorZone(group, -2.50, 2.50, -16.40, -13.40, y + 0.008, mats.floorTilePeach, 0.02);
      const wtCore = R.t(t);
      const dhCore = Math.min(window.BPS3D.Dimensions ? window.BPS3D.Dimensions.getState().elements.doorHeight : 2.15, R.h(h) - 0.10);
      IH.addDoorWall(group, 2.50, -16.40, 2.50, -13.40, y, R.h(h), wtCore, mats.wallPlaster, [
        { dist: 1.50, width: 1.90, doorHeight: dhCore, isDouble: true, swingSign: 1 }
      ], mats);
      IH.addDoorWall(group, -2.50, -16.40, -2.50, -13.40, y, R.h(h), wtCore, mats.wallPlaster, [
        { dist: 1.50, width: 1.90, doorHeight: dhCore, isDouble: true, swingSign: -1 }
      ], mats);
      IH.addSofa(group, 0, y, -13.95, Math.PI, 2.00, 0.72, mats.sofaCream, mats);

      // 5C. Pantri (Z = -13.40 .. -10.80, X = -2.50 .. +2.50)
      R.addFloorZone(group, -2.50, 2.50, -13.40, -10.80, y + 0.008, mats.floorTilePeach, 0.02);
      R.addWall(group, -2.50, -13.40, 2.50, -13.40, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, 2.50, -13.40, 2.50, -10.80, y, h, t, mats.wallPlaster, [
        { dist: 1.30, width: 1.15, doorHeight: 2.20, swingSign: 1 }
      ], mats);
      R.addDoorWall(group, -2.50, -13.40, -2.50, -10.80, y, h, t, mats.wallPlaster, [
        { dist: 1.85, width: 1.10, doorHeight: 2.20, swingSign: -1 }
      ], mats);
      R.addCabinet(group, 0.55, y, -11.20, 0, 3.00, 0.90, 0.58, mats.deskTopMaple, mats);
      for (let b = 0; b < 6; b++) {
        const bx = -0.70 + b * 0.50;
        R.addChair(group, bx, y, -11.75, 0, mats.chairCream, mats, 0.95);
        R.addCabinet(group, bx, y, -12.65, 0, 0.42, 0.72, 0.42, mats.cabinetBrown, mats);
      }
      R.addCabinet(group, -1.95, y, -11.30, 0, 0.70, 1.75, 0.70, mats.cabinetGrey, mats);
    }

    // 5D. Tangga Utama Tengah (Z = -10.80 .. -5.20, X = -2.50 .. +2.50)
    {
      const R = IH.beginRoom(group, "l1_tangga_tengah", y);
      const stH = R.h(h);
      IH.addFloorZone(group, -2.50, -0.80, -10.80, -5.20, y + 0.006, mats.floorTileGrey, 0.02);
      IH.addFloorZone(group, -0.80, 2.50, -8.45, -5.20, y + 0.006, mats.floorTileGrey, 0.02);
      IH.addFloorZone(group, 0.72, 2.50, -10.80, -8.45, y + 0.006, mats.floorTileGrey, 0.02);
      R.addWall(group, -2.50, -10.80, 2.50, -10.80, y, h, t, mats.wallPlaster);
      IH.addGlassPartition(R.group, -0.80, -10.72, 0.72, -10.72, y, 1.00, 0.05, mats);
      IH.addGlassPartition(R.group, -0.80, -10.72, -0.80, -8.45, y, 1.00, 0.05, mats);
      IH.addStaircase(R.group, 1.48, -10.20, -5.80, y, S.levels.l2TopY, 1.45, 16, mats, false, "z");
      IH.addWall(R.group, -1.80, -9.60, -1.80, -5.60, y, stH, 0.95, mats.wallPlasterSoft);
    }

    // 5E. R. Kabid II (Z = -5.20 .. +0.40, X = -2.50 .. +2.50)
    {
      const R = IH.beginRoom(group, "l1_kabid2", y);
      R.addFloorZone(group, -2.50, 2.50, -5.20, 0.40, y + 0.008, mats.floorTileYellow, 0.02);
      R.addWall(group, -2.50, -5.20, 2.50, -5.20, y, h, t, mats.wallPlaster);
      R.addWall(group, -2.50, 0.40, 2.50, 0.40, y, h, t, mats.wallPlaster);
      R.addWall(group, 2.50, -5.20, 2.50, 0.40, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, -2.50, -5.20, -2.50, 0.40, y, h, t, mats.wallPlaster, [
        { dist: 0.95, width: 1.00, doorHeight: 2.15, swingSign: -1 }
      ], mats);
      R.addExecDesk(group, 0.45, y, -2.25, -Math.PI / 2, mats);
      R.addSofa(group, 1.45, y, -4.45, 0, 1.45, 0.72, mats.sofaCream, mats);
      R.addSofa(group, 0.30, y, -3.70, Math.PI / 2, 1.05, 0.72, mats.sofaCream, mats);
      R.addCoffeeTable(group, 1.35, y, -3.55, 0, 0.85, 0.42, mats);
      R.addWallTV(group, -2.35, y + 1.55, -2.25, Math.PI / 2, 1.35, 0.78, mats);
      R.addWallAC(group, 2.34, y + 2.75, -2.20, -Math.PI / 2, mats);
    }

    // 5F. Ruang Server (Z = 0.40 .. 6.40, X = -2.50 .. +2.50)
    {
      const R = IH.beginRoom(group, "l1_server", y);
      R.addFloorZone(group, -2.50, 2.50, 0.40, 6.40, y + 0.01, mats.floorTileGrey, 0.025);
      R.addWall(group, 2.50, 0.40, 2.50, 6.40, y, h, t, mats.wallPlaster);
      R.addWall(group, -2.50, 6.40, 2.50, 6.40, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, -2.50, 0.40, -2.50, 6.40, y, h, t, mats.wallPlaster, [
        { dist: 5.25, width: 1.15, doorHeight: 2.20, isGlass: true, swingSign: -1 }
      ], mats);
      for (let sr = 0; sr < 4; sr++) {
        R.addServerRack(group, -1.05, y, 1.40 + sr * 1.05, Math.PI / 2, mats);
        R.addServerRack(group, 1.15, y, 1.40 + sr * 1.05, -Math.PI / 2, mats);
      }
      R.addWallAC(group, 0, y + 2.75, 0.56, 0, mats);
    }

    // 6. Ruang Kerja Terbuka Bagian Teknis (-X, Z = -25.35 .. +16.575) — 6 Kluster + Lemari 9 Loker + Lounge
    {
      const R = IH.beginRoom(group, "l1_teknis", y);
      R.addRack(group, -10.5, y, -24.90, 0, 2.6, 2.0, 0.55, 5, mats);
      R.addRack(group, -5.2, y, -24.90, 0, 2.6, 2.0, 0.55, 5, mats);

      const teknisClusters = [
        { z: -22.2, cx: -6.50, pairs: 5 },
        { z: -16.2, cx: -6.50, pairs: 5 },
        { z: -10.2, cx: -6.50, pairs: 5 },
        { z: -4.2,  cx: -6.50, pairs: 5 },
        { z: 1.8,   cx: -6.50, pairs: 5 },
        { z: 13.0,  cx: -7.20, pairs: 4 }
      ];
      teknisClusters.forEach((tc, idx) => {
        R.addWorkstationCluster(group, tc.cx, y, tc.z, 0, tc.pairs, mats, { unitW: 1.20, depthOne: 0.60, chairMat: mats.chairDark });
        R.addSingleDesk(group, -10.05, y, tc.z, 0, 0.65, 0.60, mats, { hasMonitor: false });
        R.addSingleDesk(group, -11.55, y, tc.z - 1.15, 0, 1.35, 0.72, mats, { chairFront: true, chairBack: true });
        R.addSingleDesk(group, -11.55, y, tc.z + 1.15, 0, 1.35, 0.72, mats, { chairFront: true, chairBack: true });
        R.addWallAC(group, -12.90, y + 2.75, tc.z, Math.PI / 2, mats);

        if (idx < 4) {
          const colZ = -19.425 + idx * 6.0;
          R.addLockerCabinet9(group, -8.85, y, colZ, 0, mats);
          R.addLockerCabinet9(group, -6.15, y, colZ, 0, mats);
          R.addWaterDispenser(group, -7.50, y, colZ - 0.52, mats);
        }
      });
      R.addLockerCabinet9(group, -8.85, y, 4.575, 0, mats);
      R.addLockerCabinet9(group, -6.15, y, 4.575, 0, mats);
      R.addWaterDispenser(group, -7.50, y, 4.05, mats);

      R.addCabinet(group, -4.60, y, 6.75, 0, 2.40, 1.05, 0.55, mats.deskTopMaple, mats);
      R.addSofa(group, -3.40, y, 8.85, -Math.PI / 2, 1.65, 0.80, mats.sofaCream, mats);
      R.addSofa(group, -4.65, y, 7.65, 0, 1.40, 0.78, mats.sofaCream, mats);
      R.addSofa(group, -4.65, y, 10.05, Math.PI, 1.40, 0.78, mats.sofaCream, mats);
      R.addCoffeeTable(group, -4.65, y, 8.85, 0, 0.90, 0.65, mats);
      for (let k = 0; k < 4; k++) {
        R.addSofa(group, -5.80 + k * 1.15, y, 15.65, Math.PI, 0.82, 0.75, mats.sofaCream, mats);
      }
    }

    // 7. Area Depan Kanan (+X, Z = 10.575 .. 25.35): Toilet Depan, Tangga Depan, P3K, Playground, Laktasi
    // 7A. Toilet Wanita & Pria Depan
    {
      const R = IH.beginRoom(group, "l1_toilet_depan", y);
      R.addFloorZone(group, 7.50, 13.05, 10.575, 16.575, y + 0.008, mats.floorTileToilet, 0.02);
      R.addWall(group, 7.50, 13.575, 13.05, 13.575, y, h, 0.12, mats.wallPlaster);
      R.addWall(group, 7.50, 16.575, 13.05, 16.575, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, 7.50, 10.575, 7.50, 16.575, y, h, t, mats.wallPlaster, [
        { dist: 1.50, width: 0.95, doorHeight: 2.15, swingSign: -1 },
        { dist: 4.50, width: 0.95, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      for (const [tzBase, sinkDir, sinkZ, hasUr] of [[10.75, 0, 12.95, false], [16.40, Math.PI, 14.15, true]]) {
        const zSign = tzBase < 13.5 ? 1 : -1;
        for (let st = 0; st < 3; st++) {
          const sx = 10.45 + st * 0.85;
          R.addWall(group, sx + 0.42, tzBase, sx + 0.42, tzBase + zSign * 1.55, y, 2.10, 0.05, mats.cubicleYellow);
          R.addDoorWall(group, sx - 0.42, tzBase + zSign * 1.55, sx + 0.42, tzBase + zSign * 1.55, y, 2.10, 0.05, mats.cubicleYellow, [
            { dist: 0.42, width: 0.65, doorHeight: 2.00, swingSign: -zSign }
          ], mats);
          R.addToiletFixture(group, sx, y, tzBase + zSign * 0.38, zSign > 0 ? 0 : Math.PI, mats);
        }
        R.addSinkCounter(group, 8.75, y, sinkZ, sinkDir, 2, mats);
        if (hasUr) {
          R.addUrinal(group, 10.65, y, sinkZ + 0.15, 0, mats);
        }
      }
    }

    // 7B. Tangga Depan Kanan + Gudang Kebersihan Bawah Tangga (Z = 16.575 .. 20.20, X = 7.50 .. 13.05)
    {
      const R = IH.beginRoom(group, "l1_tangga_depan", y);
      IH.addFloorZone(R.group, 7.50, 13.05, 16.575, 20.20, y + 0.006, mats.floorTileGrey, 0.02);
      IH.addStaircase(R.group, null, 7.65, 11.65, y, S.levels.l2TopY, 2.90, 14, mats, true, "x", 18.25);
      R.addWall(group, 7.50, 20.20, 9.40, 20.20, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, 9.40, 20.20, 13.05, 20.20, y, h, t, mats.wallPlaster, [
        { dist: 0.65, width: 0.85, doorHeight: 2.10, swingSign: -1 }
      ], mats);
    }

    // 7C. Ruang Kesehatan / P3K & Playground (Z = 20.20 .. 25.25, X = 10.10 .. 13.05)
    {
      const R = IH.beginRoom(group, "l1_p3k", y);
      R.addFloorZone(group, 10.20, 13.05, 20.20, 23.00, y + 0.008, mats.floorTileCream, 0.02);
      R.addDoorWall(group, 10.10, 20.20, 10.10, 23.00, y, h, 0.12, mats.wallPlaster, [
        { dist: 2.10, width: 0.90, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      R.addWall(group, 10.10, 23.00, 13.05, 23.00, y, h, 0.12, mats.wallPlaster);
      for (const bx of [10.85, 12.15]) {
        const bmx = R.mx(bx), bmz = R.mz(21.35);
        for (const pxOff of [-0.45, 0.45]) {
          for (const pzOff of [-0.90, 0.90]) {
            const post = R.makeMesh(new THREE.BoxGeometry(0.06, 1.75, 0.06), mats.metalGrey);
            post.position.set(bmx + pxOff, y + 0.875, bmz + pzOff);
            R.group.add(post);
          }
        }
        for (const levelY of [0.38, 1.28]) {
          const frame = R.makeMesh(new THREE.BoxGeometry(0.95, 0.08, 1.90), mats.metalGrey);
          frame.position.set(bmx, y + levelY, bmz);
          const matt = R.makeMesh(new THREE.BoxGeometry(0.88, 0.14, 1.82), mats.bedSheet);
          matt.position.set(bmx, y + levelY + 0.11, bmz);
          R.group.add(frame, matt);
        }
      }
      R.addFloorZone(group, 10.10, 12.60, 23.20, 25.20, y + 0.014, mats.playmatColor, 0.025);
      R.addCoffeeTable(group, 11.35, y + 0.015, 24.20, 0, 1.10, 0.70, mats);
    }

    // R. Laktasi (X = 7.60 .. 10.00, Z = 23.00 .. 25.25)
    {
      const R = IH.beginRoom(group, "l1_laktasi", y);
      R.addFloorZone(group, 7.60, 10.00, 23.00, 25.25, y + 0.008, mats.floorTilePeach, 0.02);
      R.addDoorWall(group, 7.60, 23.00, 10.00, 23.00, y, h, 0.12, mats.wallPlaster, [
        { dist: 0.80, width: 0.85, doorHeight: 2.15, swingSign: -1 }
      ], mats);
      R.addWall(group, 7.60, 23.00, 7.60, 25.25, y, h, 0.12, mats.wallPlaster);
      R.addSofa(group, 8.65, y, 24.55, Math.PI, 1.35, 0.78, mats.sofaCream, mats);
    }

    // 8. Tiga Ruang Tertutup Belakang Resepsionis
    // 8A. R. Rapat (X = -2.50 .. +2.50, Z = 16.575 .. 20.50)
    {
      const R = IH.beginRoom(group, "l1_rapat", y);
      R.addFloorZone(group, -2.50, 2.50, 16.575, 20.50, y + 0.01, mats.floorTileBlue, 0.025);
      R.addDoorWall(group, -2.50, 16.575, 2.50, 16.575, y, h, t, mats.wallPlaster, [
        { dist: 0.65, width: 1.00, doorHeight: 2.15, swingSign: -1 }
      ], mats);
      R.addWall(group, 2.50, 16.575, 2.50, 20.50, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, -2.50, 20.50, 2.50, 20.50, y, h, t, mats.wallPlaster, [
        { dist: 4.35, width: 1.00, doorHeight: 2.15, isGlass: true, swingSign: 1 }
      ], mats);
      R.addGlassPartition(group, -2.45, 20.48, 1.35, 20.48, y + 0.90, h - 0.90, 0, mats);
      R.addMeetingTable(group, 0, y, 18.55, 0, 3.55, 1.45, 4, 1, mats, mats.chairBlue);
      R.addWallAC(group, -2.35, y + 2.75, 18.0, Math.PI / 2, mats);
      R.addWallAC(group, -2.35, y + 2.75, 19.3, Math.PI / 2, mats);
    }

    // 8B. Ruang Konsultasi (X = -7.50 .. -2.50, Z = 16.575 .. 20.50)
    {
      const R = IH.beginRoom(group, "l1_konsultasi", y);
      R.addFloorZone(group, -7.50, -2.50, 16.575, 20.50, y + 0.01, mats.floorTilePeach, 0.025);
      R.addDoorWall(group, -7.50, 16.575, -2.50, 16.575, y, h, t, mats.wallPlaster, [
        { dist: 4.35, width: 1.00, doorHeight: 2.15, swingSign: -1 }
      ], mats);
      R.addWall(group, -2.50, 16.575, -2.50, 20.50, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, -7.50, 20.50, -2.50, 20.50, y, h, t, mats.wallPlaster, [
        { dist: 4.35, width: 1.00, doorHeight: 2.15, isGlass: true, swingSign: -1 }
      ], mats);
      R.addSingleDesk(group, -6.10, y, 19.35, 0, 1.30, 0.65, mats, { chairFront: true, chairBack: true });
      R.addSingleDesk(group, -3.90, y, 19.35, 0, 1.30, 0.65, mats, { chairFront: true, chairBack: true });
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 5; c++) {
          R.addChair(group, -6.75 + c * 0.88, y, 17.30 + r * 0.85, 0, mats.chairCream, mats);
        }
      }
      R.addWallTV(group, -5.00, y + 1.65, 20.32, Math.PI, 1.45, 0.85, mats);
    }

    // 8C. R. Kabid I (X = -13.05 .. -7.50, Z = 16.575 .. 22.00)
    {
      const R = IH.beginRoom(group, "l1_kabid1", y);
      R.addFloorZone(group, -13.05, -7.50, 16.575, 22.00, y + 0.01, mats.floorTileYellow, 0.025);
      R.addDoorWall(group, -13.05, 16.575, -7.50, 16.575, y, h, t, mats.wallPlaster, [
        { dist: 4.75, width: 1.00, doorHeight: 2.15, swingSign: -1 }
      ], mats);
      R.addWall(group, -13.05, 22.00, -7.50, 22.00, y, h, t, mats.wallPlaster);
      R.addWall(group, -7.50, 16.575, -7.50, 22.00, y, h, t, mats.wallPlaster);
      R.addExecDesk(group, -10.25, y, 19.85, Math.PI, mats);
      R.addSofa(group, -11.90, y, 17.45, 0, 1.55, 0.78, mats.sofaCream, mats);
      R.addSofa(group, -12.40, y, 18.75, Math.PI / 2, 1.35, 0.78, mats.sofaCream, mats);
      R.addCoffeeTable(group, -11.40, y, 18.65, 0, 0.90, 0.45, mats);
      R.addWallTV(group, -7.66, y + 1.55, 19.50, -Math.PI / 2, 1.35, 0.78, mats);
      R.addWallAC(group, -12.90, y + 2.75, 19.30, Math.PI / 2, mats);
    }

    // 9. Lobi Utama, Meja Resepsionis, Konter Pelayanan & PST (Z = 20.50 .. 25.35)
    {
      const R = IH.beginRoom(group, "l1_lobi", y);
      R.addFloorZone(group, -2.40, 2.40, 20.60, 22.20, y + 0.008, mats.floorTilePeach, 0.02);
      const recW = 4.10 * Math.min(1.1, R.sx);
      const recDesk = R.makeMesh(new THREE.BoxGeometry(recW, 1.05, 0.75), mats.deskTopWhite);
      recDesk.position.set(R.mx(0), y + 0.525, R.mz(22.05));
      const recTop = R.makeMesh(new THREE.BoxGeometry(recW + 0.08, 0.06, 0.85), mats.deskTopWalnut);
      recTop.position.set(R.mx(0), y + 1.08, R.mz(22.05));
      R.group.add(recDesk, recTop);
      R.addChair(group, -1.05, y, 21.25, 0, mats.chairDark, mats);
      R.addChair(group, 1.05, y, 21.25, 0, mats.chairDark, mats);
      for (const px of [-2.45, 2.45]) {
        const mp = R.makeMesh(new THREE.BoxGeometry(0.50, R.h(h), 0.50), mats.wallMirrorPillar);
        mp.position.set(R.mx(px), y + R.h(h) * 0.5, R.mz(22.05));
        R.group.add(mp);
      }
      for (const [lx, lz] of [[4.25, 22.15], [5.85, 22.15], [-0.45, 23.60]]) {
        R.addSofa(group, lx - 0.65, y, lz, Math.PI / 2, 0.85, 0.78, mats.sofaCream, mats);
        R.addSofa(group, lx + 0.65, y, lz, -Math.PI / 2, 0.85, 0.78, mats.sofaCream, mats);
        R.addCoffeeTable(group, lx, y, lz, 0, 0.45, 0.45, mats);
      }
    }

    {
      const R = IH.beginRoom(group, "l1_pst", y);
      const mp = R.makeMesh(new THREE.BoxGeometry(0.50, R.h(h), 0.50), mats.wallMirrorPillar);
      mp.position.set(R.mx(-7.50), y + R.h(h) * 0.5, R.mz(22.05));
      R.group.add(mp);
      for (let k = 0; k < 3; k++) {
        R.addSingleDesk(group, -6.30 + k * 1.35, y, 22.05, 0, 1.25, 0.68, mats, { chairFront: true, chairBack: true });
      }
      R.addSofa(group, -5.85, y, 23.80, Math.PI / 2, 0.85, 0.78, mats.sofaCream, mats);
      R.addSofa(group, -4.55, y, 23.80, -Math.PI / 2, 0.85, 0.78, mats.sofaCream, mats);
      R.addCoffeeTable(group, -5.20, y, 23.80, 0, 0.45, 0.45, mats);
      R.addSingleDesk(group, -4.25, y, 24.55, Math.PI, 1.25, 0.62, mats, { chairFront: true });
      R.addSingleDesk(group, -5.65, y, 24.55, Math.PI, 1.20, 0.62, mats, { chairFront: true });
      R.addSingleDesk(group, -9.20, y, 24.55, Math.PI, 1.65, 0.68, mats, { chairBack: true });
      R.addCabinet(group, -11.40, y, 24.65, 0, 3.05, 1.95, 0.75, mats.wallAccentBlue, mats);
      for (let sx = 0; sx < 4; sx++) {
        for (let sz = 0; sz < 2; sz++) {
          const ott = R.makeMesh(new THREE.BoxGeometry(0.45, 0.42, 0.45), mats.sofaNavy);
          ott.position.set(R.mx(-10.00 + sx * 0.54), y + 0.21, R.mz(22.85 + sz * 0.58));
          R.group.add(ott);
        }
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
