/**
 * Modul Interior Basement (Mengacu penuh pada Desain Layout Gedung.pdf Lembar 11–12)
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.InteriorBasement = (function () {
  const IH = window.BPS3D.InteriorHelpers;

  function build(mats, labelGroup, roomRegistry) {
    const group = new THREE.Group();
    group.name = "Interior_Basement";

    const y = 0.05;
    const h = 1.62; // Bersih di bawah plat L1 (1.75 m)
    const t = 0.14;

    // 1. Dasar Lantai Epoksi Parkir & Jalur Freeway (X = -7.50 .. -2.50 bebas sepanjang gedung)
    IH.addFloorZone(group, -13.05, 13.05, -25.35, 25.35, y, mats.floorBasementEpoxy, 0.03);

    // 2. Taman (Inti Tengah Bay 0: X = -2.50 .. +2.50, Z = -25.35 .. -19.425)
    {
      const R = IH.beginRoom(group, "bs_taman", y);
      R.addFloorZone(group, -2.45, 2.45, -25.30, -19.45, y + 0.02, mats.floorTurf, 0.04);
      R.addWall(group, -2.45, -25.30, -2.45, -19.45, y, 0.25, 0.14, mats.wallPlasterSoft);
      R.addWall(group, -2.45, -19.45, 2.45, -19.45, y, 0.25, 0.14, mats.wallPlasterSoft);
      for (const [px, pz, sc] of [
        [-1.3, -24.0, 1.05], [1.2, -23.8, 0.95], [0.0, -22.2, 1.15],
        [-1.4, -20.8, 0.90], [1.3, -20.6, 1.0]
      ]) {
        R.addIndoorPlant(group, px, y + 0.02, pz, sc, mats);
      }
    }

    // 3. Kolam (Inti Tengah Bay 1: X = -2.50 .. +2.50, Z = -19.425 .. -13.425)
    {
      const R = IH.beginRoom(group, "bs_kolam", y);
      R.addFloorZone(group, -2.40, 2.40, -19.35, -13.50, y + 0.02, mats.floorPoolWater, 0.04);
      R.addWall(group, -2.45, -19.40, -2.45, -13.45, y, 0.28, 0.14, mats.wallPlasterSoft);
      R.addWall(group, -2.45, -13.45, 2.45, -13.45, y, 0.28, 0.14, mats.wallPlasterSoft);
    }

    // 4. Mushola: Jemaah Cowok (Bay 0) + Jemaah Cewek & Tirai Hijab Pembatas (Bay 1) (X = +2.50 .. +13.05)
    {
      const R = IH.beginRoom(group, "bs_mushola", y);
      R.addFloorZone(group, 2.50, 13.00, -25.30, -13.45, y + 0.015, mats.floorMushola, 0.025);
      R.addFloorZone(group, 2.85, 12.60, -25.00, -19.80, y + 0.025, mats.floorSajadah, 0.015);
      R.addFloorZone(group, 2.85, 12.60, -19.15, -13.85, y + 0.022, mats.floorConcreteRoom, 0.015);
      R.addFloorZone(group, 3.15, 12.40, -18.90, -14.10, y + 0.028, mats.floorSajadah, 0.012);
      R.addWall(group, 4.70, -23.60, 12.90, -23.60, y, 1.45, 0.06, mats.floorTurf);
      R.addWall(group, 4.70, -23.60, 4.70, -14.80, y, 1.45, 0.06, mats.floorTurf);
      R.addWall(group, 2.50, -25.30, 2.50, -13.45, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, 2.50, -13.45, 7.50, -13.45, y, h, t, mats.wallPlaster, [
        { dist: 0.90, width: 1.10, doorHeight: 1.52, swingSign: -1 },
        { dist: 4.10, width: 1.10, doorHeight: 1.52, swingSign: -1 }
      ], mats);
      R.addWall(group, 7.50, -13.45, 13.00, -13.45, y, h, t, mats.wallPlaster);
      R.addCabinet(group, 12.65, y, -22.5, -Math.PI / 2, 1.8, 1.2, 0.40, mats.cabinetBrown, mats);
      R.addWallAC(group, 12.85, y + 1.35, -22.5, -Math.PI / 2, mats);
      R.addWallAC(group, 12.85, y + 1.35, -16.5, -Math.PI / 2, mats);
    }

    // 5. Wudhu Wanita + Toilet & Wudhu Laki-Laki + Toilet (Bay 2, X = 7.50 .. 13.00)
    {
      const R = IH.beginRoom(group, "bs_wudhu", y);
      R.addFloorZone(group, 7.50, 13.00, -13.425, -7.425, y + 0.015, mats.floorTileToilet, 0.025);
      R.addWall(group, 7.50, -10.425, 13.00, -10.425, y, h, t, mats.wallPlaster);
      R.addWall(group, 7.50, -7.425, 13.00, -7.425, y, h, t, mats.wallPlaster);

      for (const [wcZ, tapZ, sinkZ, doorSwing] of [
        [-12.50, -11.05, -12.60, 1],
        [-9.50,  -8.05,  -9.60,  1]
      ]) {
        R.addWall(group, 9.35, wcZ - 0.72, 9.35, wcZ + 0.72, y, 1.50, 0.06, mats.cubicleYellow);
        R.addDoorWall(group, 7.60, wcZ + 0.72, 9.35, wcZ + 0.72, y, 1.50, 0.06, mats.cubicleYellow, [
          { dist: 0.90, width: 0.72, doorHeight: 1.45, swingSign: doorSwing }
        ], mats);
        R.addToiletFixture(group, 8.45, y, wcZ, 0, mats);
        const wBench = R.makeMesh(new THREE.BoxGeometry(3.8 * Math.min(1.05, R.sx), 0.26, 0.60), mats.porcelain);
        wBench.position.set(R.mx(10.8), y + 0.13, R.mz(tapZ));
        R.group.add(wBench);
        for (let w = 0; w < 5; w++) {
          const kx = 9.2 + w * 0.78;
          const faucet = R.makeMesh(new THREE.BoxGeometry(0.05, 0.42, 0.14), mats.stainless, false, false);
          faucet.position.set(R.mx(kx), y + 0.48, R.mz(tapZ - 0.18));
          R.group.add(faucet);
        }
        R.addSinkCounter(group, 12.65, y, sinkZ, -Math.PI / 2, 2, mats);
      }
    }

    // 6. Tangga Tengah & Panel Listrik (Inti Tengah Bay 2: X = -2.50 .. +2.50, Z = -13.425 .. -7.425)
    {
      const R = IH.beginRoom(group, "bs_tangga", y);
      R.addFloorZone(group, -2.50, 2.50, -13.40, -7.45, y + 0.015, mats.floorConcreteRoom, 0.025);
      IH.addStaircase(R.group, -0.04, -10.72, -8.48, y, 2.25, 1.45, 10, mats, false, "z");
      IH.addWall(R.group, -1.80, -13.20, -1.80, -8.50, y, R.h(h), 0.95, mats.wallPlasterSoft);
      R.addWall(group, -2.45, -7.45, 2.45, -7.45, y, h, t, mats.wallPlaster);
      R.addFloorZone(group, -2.35, 2.35, -8.35, -7.50, y + 0.06, mats.floorTileGrey, 0.06);
      for (let p = 0; p < 4; p++) {
        R.addCabinet(group, -1.75 + p * 1.15, y + 0.06, -7.90, 0, 0.85, 1.35, 0.45, mats.cabinetGrey, mats);
      }
    }

    // 7. Area Genset 4.5 x 2.2 m (Bay 3, X = 7.50 .. 13.00, Z = -7.425 .. -1.425)
    {
      const R = IH.beginRoom(group, "bs_genset", y);
      R.addWall(group, 7.50, -7.425, 7.50, -1.425, y, 0.22, 0.14, mats.markYellow);
      R.addWall(group, 7.50, -1.425, 13.00, -1.425, y, 0.22, 0.14, mats.markYellow);
      const gx = R.mx(10.35), gz = R.mz(-4.425);
      const genBody = R.makeMesh(new THREE.BoxGeometry(2.20, Math.min(1.32, R.h(h) - 0.15), 4.50), mats.gensetRed);
      genBody.position.set(gx, y + 0.68, gz);
      const genBase = R.makeMesh(new THREE.BoxGeometry(2.50, 0.12, 4.80), mats.metalDark);
      genBase.position.set(gx, y + 0.06, gz);
      const genVent = R.makeMesh(new THREE.BoxGeometry(1.60, 0.72, 0.12), mats.metalDark, false, false);
      genVent.position.set(gx, y + 0.75, gz + 2.285);
      const exhaust = R.makeMesh(new THREE.CylinderGeometry(0.10, 0.10, 0.45, 10), mats.stainless);
      exhaust.position.set(gx, y + 1.40, gz - 1.675);
      R.group.add(genBody, genBase, genVent, exhaust);
    }

    // 8. Pantry/Smoking (Bay 0, X = -13.05 .. -7.50, Z = -25.35 .. -19.425)
    {
      const R = IH.beginRoom(group, "bs_pantry", y);
      R.addFloorZone(group, -13.00, -7.50, -25.30, -19.45, y + 0.015, mats.floorConcreteRoom, 0.025);
      R.addWall(group, -7.50, -25.30, -7.50, -19.425, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, -13.00, -19.425, -7.50, -19.425, y, h, t, mats.wallPlaster, [
        { dist: 4.65, width: 1.00, doorHeight: 1.52, swingSign: -1 }
      ], mats);
      R.addMeetingTable(group, -10.35, y, -23.15, 0, 3.20, 1.10, 5, 0, mats, mats.chairCream);
      R.addCabinet(group, -10.80, y, -20.55, 0, 2.80, 0.85, 0.55, mats.deskTopMaple, mats);
      R.addChair(group, -11.35, y, -19.95, Math.PI, mats.chairDark, mats);
      R.addChair(group, -10.25, y, -19.95, Math.PI, mats.chairDark, mats);
    }

    // 9. Ruang Serba Guna (Bays 1 & 2, X = -13.05 .. -7.50, Z = -19.425 .. -7.425)
    {
      const R = IH.beginRoom(group, "bs_serbaguna", y);
      R.addFloorZone(group, -13.00, -7.50, -19.425, -7.425, y + 0.015, mats.floorConcreteRoom, 0.025);
      R.addDoorWall(group, -7.50, -19.425, -7.50, -7.425, y, h, t, mats.wallPlaster, [
        { dist: 0.90, width: 1.10, doorHeight: 1.52, swingSign: -1 }
      ], mats);
      R.addWall(group, -13.00, -7.425, -7.50, -7.425, y, h, t, mats.wallPlaster);
      R.addMeetingTable(group, -10.30, y, -15.20, Math.PI / 2, 3.20, 1.20, 4, 1, mats, mats.chairBlue);
      R.addMeetingTable(group, -10.30, y, -10.50, Math.PI / 2, 3.20, 1.20, 4, 1, mats, mats.chairBlue);
      R.addWallAC(group, -12.82, y + 1.35, -16.4, Math.PI / 2, mats);
      R.addWallAC(group, -12.82, y + 1.35, -10.4, Math.PI / 2, mats);
    }

    // 10. Gudang Basement (Bays 3 & 4, X = -13.05 .. -7.50, Z = -7.425 .. 4.575)
    {
      const R = IH.beginRoom(group, "bs_gudang", y);
      R.addFloorZone(group, -13.00, -7.50, -7.425, 4.575, y + 0.015, mats.floorConcreteRoom, 0.025);
      R.addDoorWall(group, -7.50, -7.425, -7.50, 4.575, y, h, t, mats.wallPlaster, [
        { dist: 10.50, width: 1.60, doorHeight: 1.55, isDouble: true, swingSign: -1 }
      ], mats);
      R.addWall(group, -13.00, 4.575, -7.50, 4.575, y, h, t, mats.wallPlaster);
      for (let r = 0; r < 3; r++) {
        R.addRack(group, -11.4, y, -5.2 + r * 3.6, 0, 2.3, 1.45, 0.65, 4, mats);
        R.addRack(group, -8.9, y, -5.2 + r * 3.6, 0, 1.6, 1.45, 0.65, 4, mats);
      }
    }

    // 11. Ruang Arsip (Bay 6, X = 2.50 .. 13.00, Z = 10.575 .. 16.575)
    {
      const R = IH.beginRoom(group, "bs_arsip", y);
      R.addFloorZone(group, 2.50, 13.00, 10.575, 16.575, y + 0.015, mats.floorConcreteRoom, 0.025);
      R.addWall(group, 2.50, 10.575, 13.00, 10.575, y, h, t, mats.wallPlaster);
      R.addWall(group, 2.50, 16.575, 13.00, 16.575, y, h, t, mats.wallPlaster);
      R.addDoorWall(group, 2.50, 10.575, 2.50, 16.575, y, h, t, mats.wallPlaster, [
        { dist: 4.55, width: 1.45, doorHeight: 1.55, isDouble: true, swingSign: -1 }
      ], mats);
      for (let row = 0; row < 4; row++) {
        const rx = 5.1 + row * 2.15;
        R.addRack(group, rx, y, 13.2, Math.PI / 2, 3.8, 1.50, 0.70, 4, mats);
      }
    }

    // 12. Ruang Aula Basement (Bay 7, X = -2.50 .. 13.00, Z = 16.575 .. 25.35)
    {
      const R = IH.beginRoom(group, "bs_aula", y);
      R.addFloorZone(group, -2.50, 13.00, 16.575, 25.35, y + 0.018, mats.floorAulaWood, 0.025);
      R.addDoorWall(group, -2.50, 16.575, -2.50, 25.35, y, h, t, mats.wallPlaster, [
        { dist: 1.45, width: 1.45, doorHeight: 1.55, isDouble: true, swingSign: -1 }
      ], mats);
      R.addWall(group, -2.50, 16.575, 2.50, 16.575, y, h, t, mats.wallPlaster);
      R.addWallTV(group, 12.75, y + 0.95, 20.96, -Math.PI / 2, 3.8, 1.05, mats, mats.screenAula);
      R.addSofa(group, 10.75, y, 19.95, -Math.PI / 2, 1.25, 0.80, mats.sofaCream, mats);
      R.addSofa(group, 10.75, y, 21.95, -Math.PI / 2, 1.25, 0.80, mats.sofaCream, mats);
      for (let r = 0; r < 10; r++) {
        const cx = -1.15 + r * 1.14;
        for (let c = 0; c < 5; c++) {
          const cz = 18.26 + c * 1.35;
          R.addChair(group, cx, y, cz, Math.PI / 2, mats.chairBlue, mats, 0.92);
        }
      }
    }

    // 13. Parkir Mobil (11 Mobil) & Marka Kuning
    function placeCarBayAlongX(cx, cz, paintIdx, rotY) {
      IH.addFloorZone(group, cx - 2.25, cx + 2.25, cz - 1.02, cz - 0.96, y + 0.016, mats.markYellow, 0.01);
      IH.addFloorZone(group, cx - 2.25, cx + 2.25, cz + 0.96, cz + 1.02, y + 0.016, mats.markYellow, 0.01);
      IH.addParkedCar(group, cx, y, cz, rotY, mats.carPaints[paintIdx % mats.carPaints.length], mats, 0.78);
    }

    // Deretan tengah X = 0.0 (7 mobil menghadap ke jalur freeway -X)
    [-5.9, -2.9, -0.35, 1.55, 3.45, 6.1, 8.9].forEach((cz, idx) => {
      placeCarBayAlongX(-0.10, cz, idx, -Math.PI / 2);
    });
    // Deretan sisi -X (X = -10.2, Bay 5 & 6: 4 mobil menghadap jalur freeway +X)
    [6.1, 8.9, 12.1, 14.9].forEach((cz, idx) => {
      placeCarBayAlongX(-10.20, cz, idx + 2, Math.PI / 2);
    });

    // 14. Parkir Motor (53 Unit sesuai denah)
    for (let i = 0; i < 10; i++) {
      const mz = -0.7 + i * 1.12;
      if (Math.abs(mz - 4.575) < 0.45) continue;
      IH.addParkedMoto(group, 11.75, y, mz, -Math.PI / 2, mats.motoPaints[i % mats.motoPaints.length], mats);
      IH.addParkedMoto(group, 9.65, y, mz, Math.PI / 2, mats.motoPaints[(i + 1) % mats.motoPaints.length], mats);
      IH.addParkedMoto(group, 8.15, y, mz, -Math.PI / 2, mats.motoPaints[(i + 2) % mats.motoPaints.length], mats);
    }
    for (let i = 0; i < 14; i++) {
      const mz = -6.7 + i * 1.25;
      if (Math.abs(mz + 1.425) < 0.4 || Math.abs(mz - 4.575) < 0.4) continue;
      IH.addParkedMoto(group, 5.85, y, mz, Math.PI / 2, mats.motoPaints[(i + 3) % mats.motoPaints.length], mats);
    }
    for (let i = 0; i < 5; i++) {
      const mz = 11.35 + i * 1.12;
      IH.addParkedMoto(group, 1.35, y, mz, -Math.PI / 2, mats.motoPaints[i % mats.motoPaints.length], mats);
      IH.addParkedMoto(group, -1.15, y, mz, Math.PI / 2, mats.motoPaints[(i + 2) % mats.motoPaints.length], mats);
    }

    // 15. Label Ruangan Basement
    const ly = y + 2.05;
    IH.addRoomLabel(labelGroup, roomRegistry, "basement", "Mushola (Cowok & Cewek)", 7.8, ly, -19.5);
    IH.addRoomLabel(labelGroup, roomRegistry, "basement", "Taman", 0.0, ly, -22.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "basement", "Kolam", 0.0, ly, -16.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "basement", "Wudhu & Toilet", 10.2, ly, -10.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "basement", "Tangga & Panel Listrik", 0.0, ly, -10.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "basement", "Area Genset", 10.2, ly, -4.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "basement", "Pantry / Smoking", -10.3, ly, -22.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "basement", "Ruang Serba Guna", -10.3, ly, -13.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "basement", "Gudang Basement", -10.3, ly, -1.4);
    IH.addRoomLabel(labelGroup, roomRegistry, "basement", "Parkir Motor & Mobil", 2.0, ly, 3.0);
    IH.addRoomLabel(labelGroup, roomRegistry, "basement", "Ruang Arsip", 7.8, ly, 13.5);
    IH.addRoomLabel(labelGroup, roomRegistry, "basement", "Ruang Aula (Basement)", 5.2, ly, 21.0);
    IH.addRoomLabel(labelGroup, roomRegistry, "basement", "Jalur Freeway Basement", -5.0, ly, 19.0);

    return group;
  }

  return { build };
})();
