/**
 * Modul Interior Lantai 2 — Menggabungkan Lantai 2 & Lantai 3 dengan Aula Double-Height
 * (Mengacu penuh pada Desain Layout Gedung.pdf Lembar 15–16)
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.InteriorLantai2 = (function () {
  const S = window.BPS3D.Specs;
  const IH = window.BPS3D.InteriorHelpers;

  function build(mats, labelGroup, roomRegistry) {
    const group = new THREE.Group();
    group.name = "Interior_Lantai_2";

    const y = S.levels.l2TopY;                  // 6.40 m
    const h = 4.00;                             // Tinggi ruang standar L2 (6.40 .. 10.40 m)
    const hAula = S.levels.roofSoffitY - y - 0.05; // 7.70 m Double-Height (6.40 .. 14.10 m)
    const t = 0.14;

    // 1. Koridor Utama Menerus (+X = 2.50..corrEdgeX dari Z=-19.425 s/d +25.35) & Lantai Dasar Non-Tangga
    const corrEdgeX = IH.getEffectiveCorridorX2(4.55);
    IH.addFloorZone(group, 2.50, Math.max(4.55, corrEdgeX + 0.5), -19.425, 25.35, y, mats.floorTileCream, 0.025);
    // Lantai cadangan di bawah zona ruangan (bila ruangan diperkecil, koridor tetap rapi tanpa celah pelat)
    IH.addFloorZone(group, 2.50, 13.05, -25.35, 16.575, y - 0.005, mats.floorTileCream, 0.015);
    IH.addFloorZone(group, -13.05, 4.35, 16.575, 25.35, y - 0.005, mats.floorTileCream, 0.015);
    IH.addFloorZone(group, -13.05, -2.50, -25.35, -4.60, y - 0.005, mats.floorTileCream, 0.015);
    IH.addFloorZone(group, -2.50, 2.50, -16.40, -10.30, y, mats.floorTileCream, 0.025);
    IH.addFloorZone(group, -2.50, -0.85, -10.30, -5.20, y, mats.floorTileCream, 0.025);
    IH.addFloorZone(group, -0.85, 2.50, -5.70, -5.20, y, mats.floorTileCream, 0.025);
    IH.addFloorZone(group, 2.25, 2.50, -10.30, -5.70, y, mats.floorTileCream, 0.025);

    // 2. Sayap Belakang Kanan (+X)
    // 2A. Ruang Pengolahan 1 / Ruang Kelas Besar (Bay 0, X = 2.50 .. 13.05, Z = -25.35 .. -19.425)
    {
      const R = IH.beginRoom(group, "l2_pengolahan1", y);
      R.addFloorZone(group, 2.50, 13.05, -25.35, -19.425, y + 0.008, mats.floorTileYellow, 0.025);
      R.addWall(group, 2.50, -25.35, 2.50, -19.425, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, 2.50, -19.425, 13.05, -19.425, y, h, t, mats.wallPlaster, [
        { dist: 0.85, width: 1.05, doorHeight: 2.15, swingSign: -1 }
      ], mats);
      for (let c = 0; c < 6; c++) {
        R.addSingleDesk(group, 3.60 + c * 1.15, y, -24.65, 0, 0.65, 0.48, mats, { chairFront: true, hasMonitor: false });
      }
      for (const bz of [-23.20, -21.80, -20.40]) {
        R.addWorkstationCluster(group, 6.45, y, bz, 0, 6, mats, { unitW: 0.96, depthOne: 0.46, chairMat: mats.chairDark });
      }
      R.addSingleDesk(group, 11.45, y, -22.20, Math.PI / 2, 2.20, 0.72, mats, { hasMonitor: false });
      for (let p = 0; p < 4; p++) {
        R.addChair(group, 12.15, y, -23.00 + p * 0.54, -Math.PI / 2, mats.chairDark, mats);
      }
      R.addWallAC(group, 12.90, y + 2.85, -22.4, -Math.PI / 2, mats);
    }

    // 2B. Ruang DWP (Bay 1, X = 4.55 .. 13.05, Z = -19.425 .. -13.425)
    {
      const R = IH.beginRoom(group, "l2_dwp", y);
      R.addFloorZone(group, 4.55, 13.05, -19.425, -13.425, y + 0.008, mats.floorTileDwp, 0.025);
      R.addWall(group, 4.55, -13.425, 13.05, -13.425, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, 4.55, -19.425, 4.55, -13.425, y, h, t, mats.wallPlaster, [
        { dist: 5.15, width: 1.00, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      R.addSingleDesk(group, 11.75, y, -16.42, -Math.PI / 2, 1.35, 0.65, mats, { hasMonitor: false });
      R.addChair(group, 12.35, y, -16.75, -Math.PI / 2, mats.chairCream, mats);
      R.addChair(group, 12.35, y, -16.10, -Math.PI / 2, mats.chairCream, mats);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const dx = 6.00 + r * 2.05;
          const dz = -18.00 + c * 1.58;
          R.addSingleDesk(group, dx, y, dz, Math.PI / 2, 1.15, 0.62, mats, { hasMonitor: false });
          R.addChair(group, dx + 0.55, y, dz - 0.28, -Math.PI / 2, mats.chairCream, mats);
          R.addChair(group, dx + 0.55, y, dz + 0.28, -Math.PI / 2, mats.chairCream, mats);
        }
      }
    }

    // 2C. Ruang Pelatihan / Konferensi Hijau (Bays 2 & 3, X = 4.55 .. 13.05, Z = -13.425 .. -1.425)
    {
      const R = IH.beginRoom(group, "l2_pelatihan", y);
      R.addFloorZone(group, 4.55, 13.05, -13.425, -1.425, y + 0.008, mats.floorGreenConf, 0.025);
      R.addWall(group, 4.55, -1.425, 13.05, -1.425, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, 4.55, -13.425, 4.55, -1.425, y, h, t, mats.wallPlaster, [
        { dist: 10.95, width: 1.45, doorHeight: 2.20, isDouble: true, swingSign: 1 }
      ], mats);
      R.addMeetingTable(group, 8.85, y, -10.35, 0, 5.80, 1.75, 7, 0, mats, mats.chairDark);
      R.addMeetingTable(group, 8.85, y, -4.45, 0, 5.80, 1.75, 7, 0, mats, mats.chairDark);
    }

    // 2D. Ruang Studio (Bay 4, X = 4.55 .. 13.05, Z = -1.425 .. +4.575)
    {
      const R = IH.beginRoom(group, "l2_studio", y);
      R.addFloorZone(group, 4.55, 13.05, -1.425, 4.575, y + 0.008, mats.floorTileGrey, 0.025);
      R.addWall(group, 4.55, 4.575, 13.05, 4.575, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, 4.55, -1.425, 4.55, 4.575, y, h, t, mats.wallPlaster, [
        { dist: 5.10, width: 1.00, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      const radT = 1.42 * Math.min(1.1, Math.min(R.sx, R.sz));
      const studioTable = R.makeMesh(new THREE.CylinderGeometry(radT, radT, 0.05, 24), mats.deskTopMaple);
      studioTable.position.set(R.mx(9.75), y + 0.74, R.mz(1.55));
      const studioLeg = R.makeMesh(new THREE.CylinderGeometry(0.45, 0.55, 0.72, 16), mats.metalDark);
      studioLeg.position.set(R.mx(9.75), y + 0.36, R.mz(1.55));
      R.group.add(studioTable, studioLeg);
      for (const [sx, sz, rot] of [
        [8.00, 0.35, Math.PI / 4], [11.50, 0.35, -Math.PI / 4],
        [8.00, 2.75, Math.PI * 0.75], [11.50, 2.75, -Math.PI * 0.75]
      ]) {
        R.addSingleDesk(group, sx, y, sz, rot, 0.90, 0.60, mats, { chairBack: false });
      }
      R.addWallAC(group, 12.90, y + 2.85, 1.55, -Math.PI / 2, mats);
    }

    // 2E. Ruang Mako (SP) / Agro (ST) / Toko (SE) (Bay 5)
    {
      const R = IH.beginRoom(group, "l2_mako", y);
      R.addFloorZone(group, 4.55, 13.05, 4.575, 10.575, y + 0.008, mats.floorTileBlue, 0.025);
      R.addWall(group, 4.55, 10.575, 13.05, 10.575, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, 4.55, 4.575, 4.55, 10.575, y, h, t, mats.wallPlaster, [
        { dist: 5.10, width: 1.00, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      R.addSingleDesk(group, 10.55, y, 6.20, Math.PI, 2.00, 0.95, mats, { chairBack: true });
      R.addSingleDesk(group, 8.20, y, 8.75, Math.PI / 2, 1.45, 0.85, mats, { chairBack: true });
      R.addWallAC(group, 12.90, y + 2.85, 7.55, -Math.PI / 2, mats);
    }

    // 2F. Ruang Inspirasi (Bay 6)
    {
      const R = IH.beginRoom(group, "l2_inspirasi", y);
      R.addFloorZone(group, 4.55, 13.05, 10.575, 16.575, y + 0.008, mats.floorTileGreen, 0.025);
      R.addWall(group, 4.55, 16.575, 13.05, 16.575, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, 4.55, 10.575, 4.55, 16.575, y, h, t, mats.wallPlaster, [
        { dist: 5.10, width: 1.00, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      R.addMeetingTable(group, 10.85, y, 13.55, Math.PI / 2, 3.85, 1.45, 5, 1, mats, mats.chairCream);
      for (const cz of [12.10, 15.05]) {
        const rug = R.makeMesh(new THREE.CylinderGeometry(1.15 * Math.min(1.05, R.sx), 1.15 * Math.min(1.05, R.sx), 0.03, 24), mats.floorTileCream);
        rug.position.set(R.mx(6.75), y + 0.02, R.mz(cz));
        const pod = R.makeMesh(new THREE.CylinderGeometry(0.45, 0.45, 0.42, 16), mats.deskTopMaple);
        pod.position.set(R.mx(6.75), y + 0.22, R.mz(cz));
        R.group.add(rug, pod);
      }
      R.addWallAC(group, 12.90, y + 2.85, 13.55, -Math.PI / 2, mats);
    }

    // 2G. Depan Kanan Bay 7: Bukaan Tangga Depan, Toilet Kecil, Gudang Kebersihan, Kafe (X = 4.55 .. 13.05)
    IH.addFloorZone(group, 4.55, 7.60, 16.575, 25.35, y, mats.floorTileCream, 0.025);
    IH.addFloorZone(group, 7.60, 13.05, 19.85, 25.35, y, mats.floorTileCream, 0.025);
    IH.addFloorZone(group, 11.65, 13.05, 16.575, 19.85, y, mats.floorTileGrey, 0.025); // Balok landing tangga depan
    // Pagar pengaman lubang tangga depan (X = 7.60..11.65, Z = 16.65..19.85)
    IH.addGlassPartition(group, 7.60, 19.85, 11.65, 19.85, y, 1.05, 0.05, mats);
    IH.addGlassPartition(group, 11.65, 16.65, 11.65, 19.85, y, 1.05, 0.05, mats);

    // Toilet Wanita, Pria & Gudang Kebersihan (Z = 20.20 .. 22.05)
    IH.addFloorZone(group, 7.50, 13.05, 20.20, 22.05, y + 0.008, mats.floorTileToilet, 0.02);
    IH.addWall(group, 11.35, 20.20, 11.35, 22.05, y, h, 0.10, mats.wallPlaster);
    IH.addWall(group, 9.65, 20.20, 9.65, 22.05, y, h, 0.10, mats.wallPlaster);
    IH.addWall(group, 7.50, 20.20, 7.50, 22.05, y, h, 0.10, mats.wallPlaster);
    IH.addDoorWall(group, 7.50, 22.05, 13.05, 22.05, y, h, 0.10, mats.wallPlaster, [
      { dist: 1.10, width: 0.78, doorHeight: 2.10, swingSign: 1 },
      { dist: 3.00, width: 0.78, doorHeight: 2.10, swingSign: 1 },
      { dist: 4.70, width: 0.78, doorHeight: 2.10, swingSign: 1 }
    ], mats);
    IH.addToiletFixture(group, 12.45, y, 20.75, 0, mats);
    IH.addToiletFixture(group, 10.65, y, 20.75, 0, mats);
    for (const cz of [23.25, 24.45]) {
      const bt = IH.makeMesh(new THREE.CylinderGeometry(0.35, 0.35, 0.04, 16), mats.deskTopMaple);
      bt.position.set(7.40, y + 0.74, cz);
      const bl = IH.makeMesh(new THREE.CylinderGeometry(0.05, 0.18, 0.72, 10), mats.metalDark);
      bl.position.set(7.40, y + 0.36, cz);
      group.add(bt, bl);
      IH.addChair(group, 6.65, y, cz, Math.PI / 2, mats.chairCream, mats, 0.90);
      IH.addChair(group, 8.15, y, cz, -Math.PI / 2, mats.chairCream, mats, 0.90);
    }

    // 3. Sayap Belakang Kiri & Tengah (-X, Z = -25.35 .. -4.60)
    // 3A. Toilet Tengah (Z = -25.35 .. -16.40, X = -2.50 .. +2.50)
    {
      const R = IH.beginRoom(group, "l2_toilet_utama", y);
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
    }

    // 3B. R. Rapat Besar Belakang Kiri (Z = -25.35 .. -13.425, X = -13.05 .. -2.50)
    {
      const R = IH.beginRoom(group, "l2_rapat", y);
      R.addFloorZone(group, -13.05, -2.50, -25.35, -13.425, y + 0.008, mats.floorTileGreen, 0.025);
      R.addDoorWall(group, -2.50, -16.40, -2.50, -13.425, y, h, t, mats.wallPlaster, [
        { dist: 1.50, width: 1.35, doorHeight: 2.20, isDouble: true, swingSign: -1 }
      ], mats);
      R.addDoorWall(group, -13.05, -13.425, -2.50, -13.425, y, h, t, mats.wallPlaster, [
        { dist: 9.75, width: 1.05, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      for (const rz of [-24.10, -21.95, -19.80, -17.65]) {
        R.addWorkstationCluster(group, -10.35, y, rz, 0, 5, mats, { unitW: 0.88, depthOne: 0.44, chairMat: mats.chairDark });
        R.addWorkstationCluster(group, -5.20, y, rz, 0, 5, mats, { unitW: 0.88, depthOne: 0.44, chairMat: mats.chairDark });
      }
      R.addSingleDesk(group, -7.80, y, -14.70, Math.PI, 2.40, 0.72, mats, { hasMonitor: false });
      for (let p = 0; p < 4; p++) {
        R.addChair(group, -8.60 + p * 0.54, y, -14.05, 0, mats.chairDark, mats);
      }
      R.addWallAC(group, -12.90, y + 2.85, -22.2, Math.PI / 2, mats);
      R.addWallAC(group, -12.90, y + 2.85, -16.5, Math.PI / 2, mats);
    }

    // 3C. Bukaan Tangga Tengah (Z = -10.30 .. -5.70, X = -0.85 .. +2.25) + Pagar Pengaman
    IH.addGlassPartition(group, -0.85, -10.30, 2.25, -10.30, y, 1.05, 0.05, mats);
    IH.addGlassPartition(group, -0.85, -10.30, -0.85, -5.70, y, 1.05, 0.05, mats);
    IH.addGlassPartition(group, 2.25, -10.30, 2.25, -6.55, y, 1.05, 0.05, mats);
    IH.addWall(group, -1.80, -9.60, -1.80, -5.60, y, h, 0.95, mats.wallPlasterSoft);

    // 3D. Gudang Belakang Panggung Aula (Z = -13.425 .. -4.60, X = -13.05 .. -2.50)
    {
      const R = IH.beginRoom(group, "l2_gudang", y);
      R.addFloorZone(group, -13.05, -2.50, -13.425, -4.60, y + 0.008, mats.floorConcreteRoom, 0.025);
      R.addDoorWall(group, -2.50, -13.425, -2.50, -4.60, y, h, t, mats.wallPlaster, [
        { dist: 1.05, width: 1.25, doorHeight: 2.20, isDouble: true, swingSign: 1 }
      ], mats);
      for (let g = 0; g < 3; g++) {
        R.addRack(group, -11.2 + g * 3.1, y, -8.8, Math.PI / 2, 4.8, 2.10, 0.72, 4, mats);
      }
    }

    // 4. AULA BESAR — DOUBLE-HEIGHT SPACE (X = -13.05 .. +2.50, Z = -4.60 .. +16.575, Tinggi Dinamis!)
    {
      const R = IH.beginRoom(group, "l2_aula", y);
      const effHAula = R.box ? R.box.h : hAula;
      R.addFloorZone(group, -13.05, 2.50, -4.60, 16.575, y + 0.012, mats.floorAulaWood, 0.03);
      R.addWall(group, -13.05, -4.60, 2.50, -4.60, y, hAula, 0.18, mats.wallPlaster);
      R.addWall(group, -13.05, 16.575, 2.50, 16.575, y, hAula, 0.18, mats.wallPlaster);
      R.addDoorWall(group, 2.50, -4.60, 2.50, 16.575, y, hAula, 0.18, mats.wallPlaster, [
        { dist: 3.40, width: 1.50, doorHeight: 2.30, isDouble: true, swingSign: 1 },
        { dist: 19.30, width: 1.85, doorHeight: 2.35, isDouble: true, swingSign: -1 }
      ], mats);

      R.addWall(group, -12.60, -4.46, 2.10, -4.46, y, effHAula - 0.3, 0.08, mats.wallAcousticDark);
      for (const px of [-12.0, -7.5, -2.5, 2.0]) {
        R.addWall(group, px, -4.44, px, -4.40, y, effHAula - 0.15, 0.42, mats.wallAcousticWood);
      }
      const trussW = (R.box ? R.box.w - 0.25 : 15.40);
      const lampW = Math.max(4.0, trussW - 1.6);
      const trussCX = R.mx(-5.275);
      for (const az of [-2.0, 2.0, 6.0, 10.0, 14.0]) {
        R.addWall(group, 2.36, az - 0.85, 2.36, az + 0.85, y, effHAula - 0.35, 0.06, mats.wallAcousticWood);
        R.addWall(group, -12.90, az - 0.85, -12.90, az + 0.85, y, effHAula - 0.35, 0.06, mats.wallAcousticWood);
        const truss = R.makeMesh(new THREE.BoxGeometry(trussW, 0.28, 0.26), mats.wallAcousticWood);
        truss.position.set(trussCX, y + effHAula - 0.25, R.mz(az));
        const lamp = R.makeMesh(new THREE.BoxGeometry(lampW, 0.06, 0.14), mats.lightWarm, false, false);
        lamp.position.set(trussCX, y + effHAula - 0.41, R.mz(az));
        R.group.add(truss, lamp);
      }
      if (effHAula > 4.40) {
        R.addWall(group, 2.36, -4.5, 2.36, 16.45, y + 4.00, 0.22, 0.10, mats.aluminumTrim);
        R.addWall(group, -12.95, 16.44, 2.36, 16.44, y + 4.00, 0.22, 0.10, mats.aluminumTrim);
      }

      const aulaCenterX = -5.275;
      const stageW = 7.60 * Math.min(1.05, R.sx);
      const stage = R.makeMesh(new THREE.BoxGeometry(stageW, 0.48, 2.15 * Math.min(1.05, R.sz)), mats.deskTopWalnut);
      stage.position.set(R.mx(aulaCenterX), y + 0.24, R.mz(-3.30));
      R.group.add(stage);
      for (const sx of [aulaCenterX - 4.25, aulaCenterX + 4.25]) {
        for (let st = 0; st < 3; st++) {
          const sMesh = R.makeMesh(new THREE.BoxGeometry(0.32, (st + 1) * 0.15, 1.40), mats.floorTileGrey);
          sMesh.position.set(R.mx(sx + (sx < aulaCenterX ? st * 0.32 : -st * 0.32)), y + (st + 1) * 0.075, R.mz(-3.30));
          R.group.add(sMesh);
        }
      }
      R.addFloorZone(group, aulaCenterX - 3.80, aulaCenterX + 3.80, -2.22, -1.78, y + 0.24, mats.planterBox, 0.24);
      for (let pl = 0; pl < 8; pl++) {
        R.addIndoorPlant(group, aulaCenterX - 3.3 + pl * 0.94, y + 0.24, -2.00, 0.52, mats);
      }
      R.addWallTV(group, aulaCenterX, y + Math.min(2.95, effHAula * 0.48), -4.32, 0, 5.60, Math.min(2.95, effHAula * 0.42), mats, mats.screenAula);
      for (const [spx, spz] of [[-12.50, -4.10], [-1.00, -4.10], [-12.50, 16.10], [2.05, 16.10]]) {
        R.addCabinet(group, spx, y, spz, 0, 0.55, 1.85, 0.55, mats.serverBlack, mats);
      }

      R.addSingleDesk(group, 1.10, y, -3.55, 0, 2.15, 0.68, mats, { hasMonitor: true });
      for (let o = 0; o < 3; o++) {
        R.addChair(group, 0.35 + o * 0.72, y, -4.18, 0, mats.chairDark, mats);
      }
      R.addCabinet(group, 2.18, y, -4.20, 0, 0.55, 1.50, 0.55, mats.serverBlack, mats);

      for (let v = 0; v < 6; v++) {
        const vx = -10.625 + v * 2.14;
        R.addSofa(group, vx, y, 0.45, Math.PI, 1.32, 0.80, mats.sofaCream, mats);
        if (v % 2 === 0) {
          R.addCoffeeTable(group, vx + 1.07, y, -0.55, 0, 1.00, 0.45, mats);
        }
      }

      const xColsAula = [
        -10.825, -9.975, -9.125, -8.275,
        -6.975, -6.295, -5.615, -4.935, -4.255, -3.575,
        -2.275, -1.425, -0.575, 0.275
      ];
      for (let row = 0; row < 10; row++) {
        const rz = 2.80 + row * 1.16;
        xColsAula.forEach((cx) => {
          R.addChair(group, cx, y, rz, Math.PI, mats.chairRed, mats, 0.96);
        });
      }
    }

    // 5. Zona Depan Lantai 2 (Z = 16.575 .. 25.35)
    // 5A. Ruang Sound System
    {
      const R = IH.beginRoom(group, "l2_sound", y);
      R.addFloorZone(group, -6.00, 2.50, 16.575, 18.45, y + 0.008, mats.floorSoundOrange, 0.025);
      R.addDoorWall(group, -6.00, 16.575, -6.00, 18.45, y, h, t, mats.wallPlaster, [
        { dist: 0.95, width: 0.85, doorHeight: 2.15, swingSign: -1 }
      ], mats);
      R.addDoorWall(group, 2.50, 16.575, 2.50, 18.45, y, h, t, mats.wallPlaster, [
        { dist: 0.95, width: 0.85, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      R.addWall(group, -6.00, 18.45, 2.50, 18.45, y, h, t, mats.wallPlaster);
      for (let r = 0; r < 4; r++) {
        R.addServerRack(group, -4.10 + r * 1.45, y, 17.45, 0, mats);
      }
    }

    // 5B. WC Kepala & Kasur Dinding + Foyer Pribadi
    IH.addFloorZone(group, -13.05, -11.35, 16.575, 19.65, y + 0.008, mats.floorTileToilet, 0.02);
    IH.addFloorZone(group, -11.35, -6.00, 16.575, 19.65, y + 0.008, mats.floorTileGreen, 0.02);
    IH.addDoorWall(group, -11.35, 16.575, -11.35, 19.65, y, h, 0.12, mats.wallPlaster, [
      { dist: 1.50, width: 0.80, doorHeight: 2.10, swingSign: 1 }
    ], mats);
    IH.addToiletFixture(group, -12.45, y, 17.35, 0, mats);
    const bedBase = IH.makeMesh(new THREE.BoxGeometry(1.95, 0.35, 1.05), mats.deskTopWalnut);
    bedBase.position.set(-9.55, y + 0.175, 17.20);
    const bedMatt = IH.makeMesh(new THREE.BoxGeometry(1.88, 0.22, 0.98), mats.bedSheet);
    bedMatt.position.set(-9.55, y + 0.44, 17.20);
    group.add(bedBase, bedMatt);
    IH.addCabinet(group, -7.50, y, 17.05, 0, 0.65, 1.70, 0.65, mats.cabinetGrey, mats);

    // 5C. Ruang Tunggu
    {
      const R = IH.beginRoom(group, "l2_tunggu", y);
      R.addFloorZone(group, -1.50, 2.50, 18.45, 21.75, y + 0.008, mats.floorTileGrey, 0.025);
      R.addDoorWall(group, 2.50, 18.45, 2.50, 21.75, y, h, t, mats.wallPlaster, [
        { dist: 2.50, width: 1.00, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      R.addDoorWall(group, -1.50, 18.45, -1.50, 21.75, y, h, t, mats.wallPlaster, [
        { dist: 2.45, width: 0.95, doorHeight: 2.15, swingSign: -1 }
      ], mats);
      for (let w = 0; w < 5; w++) {
        R.addChair(group, -0.75 + w * 0.62, y, 18.95, 0, mats.chairCream, mats);
        R.addChair(group, -0.75 + w * 0.62, y, 21.25, Math.PI, mats.chairCream, mats);
      }
    }

    // 5D. Ruang Sekretaris
    {
      const R = IH.beginRoom(group, "l2_sekretaris", y);
      R.addFloorZone(group, -6.00, -1.50, 18.45, 21.75, y + 0.008, mats.floorTileYellow, 0.025);
      R.addDoorWall(group, -6.00, 18.45, -6.00, 21.75, y, h, t, mats.wallPlaster, [
        { dist: 0.60, width: 0.95, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      R.addWall(group, -6.00, 18.45, -1.50, 18.45, y, h, t, mats.wallPlaster);
      R.addSingleDesk(group, -3.35, y, 19.95, Math.PI, 1.55, 0.75, mats, { chairFront: true, chairBack: true });
      R.addSingleDesk(group, -4.60, y, 19.30, 0, 0.75, 0.52, mats, { hasMonitor: false });
      R.addCabinet(group, -5.72, y, 20.65, Math.PI / 2, 1.90, 2.10, 0.40, mats.wallAccentBlue, mats);
    }

    // 5E. Ruang Kepala (X = -13.05 .. -6.00, Z = 19.65 .. 25.35)
    {
      const R = IH.beginRoom(group, "l2_kepala", y);
      R.addFloorZone(group, -13.05, -6.00, 19.65, 25.35, y + 0.01, mats.floorTileGreen, 0.025);
      R.addDoorWall(group, -13.05, 19.65, -6.00, 19.65, y, h, t, mats.wallPlaster, [
        { dist: 6.30, width: 1.00, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      R.addWall(group, -6.00, 19.65, -6.00, 25.35, y, h, t, mats.wallPlaster);
      R.addMeetingTable(group, -10.50, y, 21.15, 0, 3.20, 1.25, 4, 1, mats, mats.chairDark);
      R.addSofa(group, -10.75, y, 22.85, 0, 1.32, 0.80, mats.sofaCream, mats);
      R.addSofa(group, -10.75, y, 24.48, Math.PI, 1.32, 0.80, mats.sofaCream, mats);
      R.addSofa(group, -11.90, y, 23.66, Math.PI / 2, 0.90, 0.78, mats.sofaCream, mats);
      R.addSofa(group, -9.60, y, 23.66, -Math.PI / 2, 0.90, 0.78, mats.sofaCream, mats);
      R.addCoffeeTable(group, -10.75, y, 23.66, 0, 0.95, 0.45, mats);
      R.addExecDesk(group, -7.45, y, 23.85, Math.PI, mats);
      R.addCabinet(group, -7.45, y, 25.14, 0, 1.75, 0.78, 0.36, mats.deskTopWalnut, mats);
      R.addWallTV(group, -12.88, y + 1.65, 22.85, Math.PI / 2, 1.35, 0.78, mats);
      R.addWallAC(group, -12.90, y + 2.85, 20.7, Math.PI / 2, mats);
      R.addWallAC(group, -12.90, y + 2.85, 23.5, Math.PI / 2, mats);
    }

    // 5F. Ruang Rapat Kepala (X = -6.00 .. +2.50, Z = 21.75 .. 25.35)
    {
      const R = IH.beginRoom(group, "l2_rapat_kepala", y);
      R.addFloorZone(group, -6.00, 2.50, 21.75, 25.35, y + 0.01, mats.floorTileBlue, 0.025);
      R.addDoorWall(group, -6.00, 21.75, 2.50, 21.75, y, h, t, mats.wallPlaster, [
        { dist: 0.85, width: 1.00, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      R.addDoorWall(group, 2.50, 21.75, 2.50, 25.35, y, h, t, mats.wallPlaster, [
        { dist: 1.65, width: 1.05, doorHeight: 2.15, swingSign: 1 }
      ], mats);
      IH.addDoorWall(R.group, -6.00, 25.42, 4.325, 25.42, y, R.h(h), R.t(0.12), mats.wallPlaster, [
        { dist: 9.45, width: 1.15, doorHeight: 2.20, isGlass: true, swingSign: 1 }
      ], mats);
      R.addMeetingTable(group, -1.75, y, 23.55, 0, 5.80, 1.25, 7, 1, mats, mats.chairBlue);
      R.addCabinet(group, -1.75, y, 21.98, 0, 5.80, 0.45, 0.45, mats.sofaNavy, mats);
      R.addCabinet(group, -1.75, y, 25.12, 0, 5.80, 0.45, 0.45, mats.sofaNavy, mats);
      R.addWallTV(group, -5.85, y + 1.85, 23.55, Math.PI / 2, 3.10, 1.45, mats, mats.screenVcon);
    }

    // 5G. Ruang Merokok (Teras Lantai 2, X = -4.20 .. +4.20, Z = 25.75 .. 31.10)
    {
      const R = IH.beginRoom(group, "l2_merokok", y);
      R.addFloorZone(group, -4.18, 4.18, 25.75, 31.10, y, mats.floorWoodDeck, 0.025);
      R.addSofa(group, -2.60, y, 28.40, Math.PI / 2, 2.20, 0.78, mats.sofaGrey, mats);
      R.addSofa(group, 2.60, y, 28.40, -Math.PI / 2, 2.20, 0.78, mats.sofaGrey, mats);
      R.addCoffeeTable(group, 0.0, y, 28.40, 0, 1.40, 0.70, mats);
      R.addIndoorPlant(group, -3.55, y, 26.45, 0.90, mats);
      R.addIndoorPlant(group, 3.55, y, 26.45, 0.90, mats);
    }

    // 6. Label Ruangan Lantai 2
    const ly = y + 4.35;
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Aula Besar (Double-Height 2 Lantai)", -5.275, y + 8.15, 6.0, [7, 11, 14]);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Panggung & Videotron Aula", -5.275, y + 8.15, -3.3, [4, 7, 11]);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Gudang (Lt. 2)", -7.8, ly, -9.0);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "R. Rapat (Lt. 2)", -7.8, ly, -19.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Toilet Utama (Lt. 2)", 0.0, ly, -20.8);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Ruang Pengolahan 1", 7.8, ly, -22.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Ruang DWP", 8.8, ly, -16.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Ruang Rapat / Pelatihan", 8.8, ly, -7.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Ruang Studio", 8.8, ly, 1.5);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Ruang Mako / Agro / Toko", 8.8, ly, 7.6);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Ruang Inspirasi", 8.8, ly, 13.6);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Ruang Sound System", -1.8, ly, 17.5, [5, 11, -8]);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Ruang Tunggu", 0.5, ly, 20.1, [5, 11, -8]);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Ruang Sekretaris", -3.8, ly, 20.1, [4, 12, -8]);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Ruang Kepala", -9.5, ly, 22.0, [-5, 13, -7]);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Ruang Rapat Kepala", -1.75, ly, 23.5, [4, 13, -9]);
    IH.addRoomLabel(labelGroup, roomRegistry, "lantai2", "Ruang Merokok (Teras Lt. 2)", 0.0, ly, 28.4, [9, 10, 11]);

    return group;
  }

  return { build };
})();
