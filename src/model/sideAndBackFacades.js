/**
 * Modul Fasad Samping Kanan (Tampak Kanan - Lembar 8), Kiri (Tampak Kiri - Lembar 9),
 * dan Belakang (Tampak Belakang - Lembar 10)
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.SideBackFacades = (function () {
  const S = window.BPS3D.Specs;
  const H = window.BPS3D.Helpers;

  /**
   * Memasang elemen ke satu bentang dinding samping menghadap outward (+1 untuk Kanan, -1 untuk Kiri)
   */
  function populateSideBay(group, sideSign, bayIdx, z0, z1, spec, mats) {
    const L = S.levels;
    const xWall = sideSign * (S.gridX.wallOuterX - 0.14);
    const xFace = sideSign * (S.gridX.wallOuterX - 0.02);
    const rotY = sideSign > 0 ? Math.PI / 2 : -Math.PI / 2;

    const isFrontCornerBay = bayIdx === 7;
    const zStart = z0 + S.gridX.colSize * 0.5;
    const zEnd = isFrontCornerBay ? S.gridZ.frontWallZ : z1 - S.gridX.colSize * 0.5;
    const bayW = zEnd - zStart;
    const bayCZ = (zStart + zEnd) * 0.5;

    const floors = [
      { key: "l1", yBot: L.l1TopY, yTop: L.l2SoffitY },
      { key: "l2", yBot: L.l2TopY, yTop: L.l3SoffitY },
      { key: "l3", yBot: L.l3TopY, yTop: L.roofSoffitY }
    ];

    floors.forEach((fl) => {
      const flGrp = new THREE.Group();
      flGrp.userData.floorLevel = fl.key;
      flGrp.userData.isAulaSideWall = (sideSign < 0 && fl.key === "l3" && bayIdx >= 3 && bayIdx <= 6);
      group.add(flGrp);

      const fSpec = spec[fl.key];
      const fH = fl.yTop - fl.yBot;
      const fCY = (fl.yBot + fl.yTop) * 0.5;

      const placeItem = (obj, localZ = 0, localY = 0, outOffset = 0) => {
        obj.position.set(xFace + sideSign * outOffset, fCY + localY, bayCZ + localZ);
        obj.rotation.y = rotY;
        flGrp.add(obj);
      };

      // Dinding latar solid jika bukan full curtain wall
      if (fSpec.type === "solid" || fSpec.type === "win4" || fSpec.type === "win2_left" ||
          fSpec.type === "boven4" || fSpec.type === "vent1" || fSpec.type === "louvers_door") {
        H.addBox(flGrp, 0.24, fH, bayW, xWall, fCY, bayCZ, mats.wallMid);
      }

      if (fSpec.type === "curtain") {
        const cw = H.buildCurtainWall(bayW, fH, fSpec.cols || 3, fSpec.rows || 2, mats.glassWindowDark, mats.aluminum, 0.05);
        placeItem(cw, 0, 0, -0.02);
      } else if (fSpec.type === "chevron") {
        const chevMat = mats.chevron.clone();
        chevMat.map = mats.chevron.map.clone();
        chevMat.map.repeat.set(3.2, 1.4);
        chevMat.map.needsUpdate = true;
        H.addBox(flGrp, 0.24, fH, bayW, xWall, fCY, bayCZ, mats.wallMid);
        const panel = new THREE.Mesh(new THREE.PlaneGeometry(bayW, fH), chevMat);
        placeItem(panel, 0, 0, 0.01);
      } else if (fSpec.type === "win4") {
        const elDim = (window.BPS3D.Dimensions && window.BPS3D.Dimensions.getState().elements) || {};
        const winW = Math.min(elDim.sideWindowWidth || 4.25, bayW - 0.35);
        const winH = Math.min(elDim.sideWindowHeight || 2.35, fH - 0.40);
        const win = H.buildMultiPaneWindow(winW, winH, 4, mats.aluminum, mats.glassWindowDark, true);
        placeItem(win, 0, 0.12, 0.02);
      } else if (fSpec.type === "win2_left") {
        // Bentang 6 (kanan) L1: jendela 2 daun di sisi kiri bentang
        const win2 = H.buildMultiPaneWindow(2.25, 2.35, 2, mats.aluminum, mats.glassWindowDark, true);
        placeItem(win2, -bayW * 0.22, 0.12, 0.02);
      } else if (fSpec.type === "boven4") {
        const bov = H.buildBovenlightStrip(3.2, 0.62, 4, mats.aluminum, mats.glassWindowDark);
        placeItem(bov, 0, fH * 0.22, 0.02);
      } else if (fSpec.type === "vent1") {
        const v = H.buildBovenlightStrip(0.95, 0.42, 1, mats.aluminum, mats.glassWindowDark);
        placeItem(v, 0, fH * 0.26, 0.02);
      } else if (fSpec.type === "partial_curtain_vent") {
        // Bentang 5 (kanan) L2: 72% kaca curtain wall + 28% dinding abu dengan kisi 2x2
        const glassW = bayW * 0.72;
        const wallW = bayW - glassW;
        const gZ = -bayW * 0.5 + glassW * 0.5;
        const wZ = bayW * 0.5 - wallW * 0.5;
        const cw = H.buildCurtainWall(glassW, fH, 2, 2, mats.glassWindowDark, mats.aluminum, 0.05);
        placeItem(cw, gZ, 0, -0.02);
        H.addBox(flGrp, 0.24, fH, wallW, xWall, fCY, bayCZ + wZ, mats.wallMid);
        const vent = H.buildBovenlightStrip(0.95, 0.52, 2, mats.aluminum, mats.glassWindowDark);
        placeItem(vent, wZ, fH * 0.15, 0.02);
      } else if (fSpec.type === "louvers_door") {
        // Bentang 7 (kanan) L1: kisi kayu vertikal + pintu samping kanan
        const louverSpan = bayW * 0.66;
        const louverStart = -bayW * 0.5 + 0.15;
        const count = 24;
        for (let k = 0; k < count; k++) {
          const lz = louverStart + (k / (count - 1)) * louverSpan;
          H.addBox(flGrp, 0.12, fH - 0.35, 0.07, xFace + sideSign * 0.08, fCY, bayCZ + lz, mats.woodSlat);
        }
        // Pintu masuk samping tinggi di ujung depan
        const doorZ = bayW * 0.34;
        const doorW = 1.65;
        const doorH = fH - 0.12;
        H.addBox(flGrp, 0.10, doorH, doorW, xFace + sideSign * 0.03, fCY, bayCZ + doorZ, mats.glassWindowDark);
        // Bilah kayu vertikal di pintu
        for (let s = -2; s <= 2; s++) {
          H.addBox(flGrp, 0.12, doorH, 0.06, xFace + sideSign * 0.06, fCY, bayCZ + doorZ + s * 0.28, mats.woodSlat);
        }
        // Gagang pintu perak
        H.addBox(flGrp, 0.06, 0.35, 0.05, xFace + sideSign * 0.13, fCY - 0.65, bayCZ + doorZ - 0.12, mats.stainlessMetal);
      }

      // Pemasangan Unit Outdoor AC sesuai lokasi di Lembar 8 & Lembar 9
      if (fSpec.acs && fSpec.acs.length) {
        fSpec.acs.forEach((relZ) => {
          const ac = H.buildACUnit(mats.acUnit, mats.aluminum);
          placeItem(ac, relZ * bayW, -fH * 0.5 + 0.36, 0.16);
        });
      }
    });
  }

  function build(mats) {
    const group = new THREE.Group();
    group.name = "Fasad_Samping_Dan_Belakang";
    const CZ = S.gridZ.cols;
    const CX = S.gridX.cols;
    const L = S.levels;

    // 1. Spesifikasi Tampak Kanan (+X) dari belakang (0) ke depan (7)
    //    Seluruh bagian berkaca disamakan menggunakan jendela 4 daun + boven atas (win4)
    const rightSpecs = [
      { l1: { type: "win4" },         l2: { type: "win4", acs: [0] },            l3: { type: "solid", acs: [0.32] } },
      { l1: { type: "win4" },         l2: { type: "win4", acs: [0] },            l3: { type: "solid" } },
      { l1: { type: "win4" },         l2: { type: "win4", acs: [0] },            l3: { type: "solid" } },
      { l1: { type: "win4" },         l2: { type: "win4", acs: [0] },            l3: { type: "solid", acs: [0.32] } },
      { l1: { type: "win4" },         l2: { type: "win4", acs: [0] },            l3: { type: "solid", acs: [-0.30, 0.32] } },
      { l1: { type: "win4" },         l2: { type: "win4", acs: [-0.15] },        l3: { type: "solid" } },
      { l1: { type: "win4" },         l2: { type: "win4", acs: [-0.32, 0.32] },  l3: { type: "solid", acs: [-0.30, 0.32] } },
      { l1: { type: "louvers_door" }, l2: { type: "win4" },                      l3: { type: "chevron" } }
    ];

    // 2. Spesifikasi Tampak Kiri (-X) dari belakang (0) ke depan (7)
    //    Seluruh bagian berkaca disamakan menggunakan jendela 4 daun + boven atas (win4)
    const leftSpecs = [
      { l1: { type: "win4" }, l2: { type: "win4", acs: [0] }, l3: { type: "solid", acs: [0] } },
      { l1: { type: "win4" }, l2: { type: "win4", acs: [0] }, l3: { type: "solid", acs: [0] } },
      { l1: { type: "win4" }, l2: { type: "win4", acs: [0] }, l3: { type: "solid", acs: [0] } },
      { l1: { type: "win4" }, l2: { type: "win4", acs: [0] }, l3: { type: "solid", acs: [0] } },
      { l1: { type: "win4" }, l2: { type: "win4", acs: [0] }, l3: { type: "solid", acs: [0] } },
      { l1: { type: "win4" }, l2: { type: "win4", acs: [0] }, l3: { type: "solid", acs: [0] } },
      { l1: { type: "win4" }, l2: { type: "win4" },           l3: { type: "solid" } },
      { l1: { type: "win4" }, l2: { type: "win4" },           l3: { type: "chevron" } }
    ];

    const rightGrp = new THREE.Group();
    rightGrp.name = "Fasad_Samping_Kanan";
    const leftGrp = new THREE.Group();
    leftGrp.name = "Fasad_Samping_Kiri";

    for (let i = 0; i < 8; i++) {
      populateSideBay(rightGrp, 1, i, CZ[i], CZ[i + 1], rightSpecs[i], mats);
      populateSideBay(leftGrp, -1, i, CZ[i], CZ[i + 1], leftSpecs[i], mats);
    }
    group.add(rightGrp, leftGrp);

    // 3. Fasad Belakang (-Z, Tampak Belakang - Lembar 10)
    const backGrp = new THREE.Group();
    backGrp.name = "Fasad_Belakang";
    const zBack = S.gridZ.backWallZ + 0.14;
    const zBackFace = S.gridZ.backWallZ;

    const backFloors = [
      { key: "l1", yBot: L.l1TopY, yTop: L.l2SoffitY },
      { key: "l2", yBot: L.l2TopY, yTop: L.l3SoffitY },
      { key: "l3", yBot: L.l3TopY, yTop: L.roofSoffitY }
    ];

    for (let bx = 0; bx < 5; bx++) {
      const bayW = (CX[bx + 1] - CX[bx]) - S.gridX.colSize;
      const bayCX = (CX[bx] + CX[bx + 1]) * 0.5;
      const isCenter = bx === 2;

      backFloors.forEach((fl) => {
        const flGrp = new THREE.Group();
        flGrp.userData.floorLevel = fl.key;
        backGrp.add(flGrp);

        const fH = fl.yTop - fl.yBot;
        const fCY = (fl.yBot + fl.yTop) * 0.5;
        H.addBox(flGrp, bayW, fH, 0.28, bayCX, fCY, zBack, mats.wallDark);

        if (fl.key === "l2") {
          if (isCenter) {
            const bov = H.buildBovenlightStrip(3.25, 0.62, 4, mats.aluminum, mats.glassWindowDark);
            bov.position.set(bayCX, fCY + fH * 0.18, zBackFace - 0.02);
            bov.rotation.y = Math.PI;
            flGrp.add(bov);
          } else {
            const elDim = (window.BPS3D.Dimensions && window.BPS3D.Dimensions.getState().elements) || {};
            const bWinW = Math.min(elDim.backWindowWidth || 3.45, bayW - 0.35);
            const bWinH = Math.min(elDim.backWindowHeight || 2.55, fH - 0.40);
            const win3 = H.buildMultiPaneWindow(bWinW, bWinH, 3, mats.aluminum, mats.glassWindowDark, true);
            win3.position.set(bayCX, fCY + 0.05, zBackFace - 0.02);
            win3.rotation.y = Math.PI;
            flGrp.add(win3);
          }
        } else if (fl.key === "l1" && isCenter) {
          const bov = H.buildBovenlightStrip(3.25, 0.62, 4, mats.aluminum, mats.glassWindowDark);
          bov.position.set(bayCX, fCY + fH * 0.18, zBackFace - 0.02);
          bov.rotation.y = Math.PI;
          flGrp.add(bov);
        }
      });
    }
    group.add(backGrp);

    return group;
  }

  return { build };
})();
