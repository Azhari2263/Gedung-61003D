/**
 * Modul Fasad Depan (Sayap Kiri & Kanan Lantai 1–3, Balok Miring, Krawangan, Chevron, Granit)
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.FrontFacade = (function () {
  const S = window.BPS3D.Specs;
  const H = window.BPS3D.Helpers;

  /**
   * Membuat poligon datar ber-UV metrik (X, Y dalam meter) agar tekstur tidak terdistorsi
   */
  function createWorldMappedPolygon(ptsXY, zPos, mat, tileScale = 1.0, facing = 1) {
    const shape = new THREE.Shape();
    shape.moveTo(ptsXY[0][0], ptsXY[0][1]);
    for (let i = 1; i < ptsXY.length; i++) shape.lineTo(ptsXY[i][0], ptsXY[i][1]);
    shape.closePath();

    const geom = new THREE.ShapeGeometry(shape);
    const pos = geom.attributes.position;
    const uv = geom.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, pos.getX(i) / tileScale, pos.getY(i) / tileScale);
    }
    uv.needsUpdate = true;

    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.z = zPos;
    if (facing < 0) mesh.rotation.y = Math.PI;
    H.enableShadows(mesh, true, true);
    return mesh;
  }

  function buildWingSide(sideSign, mats) {
    const g = new THREE.Group();
    g.name = sideSign < 0 ? "Fasad_Depan_Kiri" : "Fasad_Depan_Kanan";

    const L = S.levels;
    const Z = S.gridZ.frontWallZ;
    const outerX = S.gridX.wallOuterX;    // 13.25 m (membungkus sudut depan menerus)
    const col2CenterX = S.gridX.cols[4];  // 7.50 m
    const col2OuterX = 7.75;
    const col2InnerX = 7.25;
    const porchEdgeX = S.porch.halfWidth; // 4.325 m

    const mapX = (absX) => sideSign * absX;
    const orderedQuad = (ax0, y0, ax1, y1, ax2, y2, ax3, y3) => {
      const pts = [
        [mapX(ax0), y0],
        [mapX(ax1), y1],
        [mapX(ax2), y2],
        [mapX(ax3), y3]
      ];
      return sideSign > 0 ? pts : pts.reverse();
    };

    const gL1 = new THREE.Group();
    const gL2 = new THREE.Group();
    const gL3 = new THREE.Group();
    gL1.userData.floorLevel = "l1";
    gL2.userData.floorLevel = "l2";
    gL3.userData.floorLevel = "l3";
    g.add(gL1, gL2, gL3);

    // --- LANTAI 1 (Y = 2.25 .. 5.85 m) ---
    const l1H = L.l2SoffitY - L.l1TopY;
    const l1CY = (L.l1TopY + L.l2SoffitY) * 0.5;

    // 1A. Curtain Wall Sayap Luar (|X| = 7.75 .. 13.00 m)
    const cw1W = outerX - col2OuterX;
    const cw1CX = sideSign * (col2OuterX + cw1W * 0.5);
    const cw1 = H.buildCurtainWall(cw1W, l1H, 2, 1, mats.glassCurtain, mats.cyanTrim, 0.04);
    // Garis transoms biru muda horizontal di ~2/3 tinggi lantai 1
    H.addBox(cw1, cw1W, 0.08, 0.10, 0, l1H * 0.16, 0.02, mats.cyanTrim, false, false);
    cw1.position.set(cw1CX, l1CY, Z - 0.05);
    gL1.add(cw1);

    // 1B. Granit Hitam + Krawangan Putih Lantai 1 (|X| = 4.325 .. 7.25 m)
    const granW = col2InnerX - porchEdgeX;
    const granCX = sideSign * (porchEdgeX + granW * 0.5);
    H.addBox(gL1, granW, l1H, 0.22, granCX, l1CY, Z - 0.12, mats.blackGranite);

    // Panel ukiran putih vertikal di tengah granit hitam
    const carvedMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 2.85),
      mats.carvedPanel
    );
    carvedMesh.position.set(granCX, l1CY + 0.05, Z + 0.02);
    H.enableShadows(carvedMesh, true, true);
    gL1.add(carvedMesh);

    // --- LANTAI 2 (Y = 6.40 .. 10.50 m) ---
    const l2H = L.l3SoffitY - L.l2TopY;
    const l2CY = (L.l2TopY + L.l3SoffitY) * 0.5;

    // Koordinat balok diagonal (slope dx/dy = 0.40)
    const dBotIn = 8.75;
    const dBotOut = 9.70;
    const dTopIn = 10.22;
    const dTopOut = 11.17;

    // 2A. Kaca Curtain Wall Trapesium Luar
    const glassL2Pts = orderedQuad(
      dBotOut, L.l2TopY,
      outerX, L.l2TopY,
      outerX, L.l3SoffitY,
      dTopOut, L.l3SoffitY
    );
    const glassL2 = createWorldMappedPolygon(glassL2Pts, Z - 0.08, mats.glassCurtain, 2.5);
    gL2.add(glassL2);
    // Garis mullion horizontal aksen di lantai 2 kaca luar
    const mulMidX = sideSign * ((dBotOut + dTopOut) * 0.5 + outerX) * 0.5;
    const mulMidW = outerX - (dBotOut + dTopOut) * 0.5;
    H.addBox(gL2, mulMidW, 0.06, 0.09, mulMidX, l2CY, Z - 0.03, mats.cyanTrim, false, false);

    // 2B. Balok Beton Miring Penopang Fasad Lantai 2
    const beamPts = orderedQuad(
      dBotIn, L.l2TopY,
      dBotOut, L.l2TopY,
      dTopOut, L.l3SoffitY,
      dTopIn, L.l3SoffitY
    );
    const beamMesh = H.createExtrudedShape(beamPts, 0.52, mats.concreteLight);
    beamMesh.position.z = Z + 0.08;
    gL2.add(beamMesh);

    // 2C. Krawangan Putih Trapesium Lantai 2 (antara balok miring & Kolom 2)
    const kw2Pts = orderedQuad(
      col2OuterX, L.l2TopY,
      dBotIn, L.l2TopY,
      dTopIn, L.l3SoffitY,
      col2OuterX, L.l3SoffitY
    );
    const kw2Back = createWorldMappedPolygon(kw2Pts, Z - 0.14, mats.kerawangBacking, 2.0);
    const kw2Front = createWorldMappedPolygon(kw2Pts, Z - 0.02, mats.kerawang, 1.35);
    gL2.add(kw2Back, kw2Front);

    // 2D. Curtain Wall Hijau-Teal Berjalur Lantai 2 (|X| = 4.325 .. 7.25 m)
    const cw2W = col2InnerX - porchEdgeX;
    const cw2CX = sideSign * (porchEdgeX + cw2W * 0.5);
    const cw2 = H.buildCurtainWall(cw2W, l2H, 2, 2, mats.glassBanded, mats.cyanTrim, 0.04);
    cw2.position.set(cw2CX, l2CY, Z - 0.06);
    gL2.add(cw2);

    // --- LANTAI 3 (Y = 11.05 .. 14.15 m) ---
    // Batas miring meneruskan balok Lantai 2 (dx/dy = 0.40)
    const l3BotSplit = 10.50;
    const l3TopSplit = 11.74;

    // 3A. Panel Chevron Abu-Arang Sayap Luar Lantai 3
    const chevPts = orderedQuad(
      l3BotSplit, L.l3TopY,
      outerX, L.l3TopY,
      outerX, L.roofSoffitY,
      l3TopSplit, L.roofSoffitY
    );
    const chevMesh = createWorldMappedPolygon(chevPts, Z - 0.03, mats.chevron, 2.35);
    gL3.add(chevMesh);

    // 3B. Krawangan Putih Lantai 3 (menerus dari batas chevron hingga dinding menara teras)
    const kw3Pts = orderedQuad(
      porchEdgeX, L.l3TopY,
      l3BotSplit, L.l3TopY,
      l3TopSplit, L.roofSoffitY,
      porchEdgeX, L.roofSoffitY
    );
    const kw3Back = createWorldMappedPolygon(kw3Pts, Z - 0.16, mats.kerawangBacking, 2.0);
    const kw3Front = createWorldMappedPolygon(kw3Pts, Z - 0.01, mats.kerawang, 1.45);
    gL3.add(kw3Back, kw3Front);

    // Kolom pembingkai khusus pada garis batas Col 2 (dipecah per lantai agar isolasi rapi)
    H.addBoxBot(gL1, 0.52, L.l2TopY - L.l1TopY, 0.56, sideSign * col2CenterX, L.l1TopY, Z - 0.02, mats.concreteLight);
    H.addBoxBot(gL2, 0.52, L.l3TopY - L.l2TopY, 0.56, sideSign * col2CenterX, L.l2TopY, Z - 0.02, mats.concreteLight);
    // Garis mullion sudut tipis membungkus kaca sudut Lt.1 & Lt.2
    H.addBoxBot(gL1, 0.08, L.l2SoffitY - L.l1TopY, 0.08, sideSign * outerX, L.l1TopY, Z, mats.cyanTrim);
    H.addBoxBot(gL2, 0.08, L.l3SoffitY - L.l2TopY, 0.08, sideSign * outerX, L.l2TopY, Z, mats.cyanTrim);

    return g;
  }

  function build(mats) {
    const group = new THREE.Group();
    group.name = "Fasad_Depan_Sayap";
    group.add(buildWingSide(-1, mats));
    group.add(buildWingSide(1, mats));
    return group;
  }

  return { build };
})();
