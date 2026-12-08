/**
 * Pembantu Geometri Arsitektural Terstruktur
 * Menyediakan primitif presisi untuk jendela, curtain wall, kisi, krawangan, dan poligon ekstrusi.
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.Helpers = (function () {
  function enableShadows(mesh, cast = true, receive = true) {
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    return mesh;
  }

  function addBox(parent, w, h, d, x, y, z, mat, cast = true, receive = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    enableShadows(mesh, cast, receive);
    parent.add(mesh);
    return mesh;
  }

  /**
   * Menempatkan balok dengan dasar pada yBot
   */
  function addBoxBot(parent, w, h, d, x, yBot, z, mat, cast = true, receive = true) {
    return addBox(parent, w, h, d, x, yBot + h * 0.5, z, mat, cast, receive);
  }

  /**
   * Ekstrusi poligon 2D (koordinat XY) sepanjang sumbu Z terpusat (-depth/2 .. +depth/2)
   */
  function createExtrudedShape(pts, depth, mat, cast = true, receive = true) {
    const shape = new THREE.Shape();
    shape.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(pts[i][0], pts[i][1]);
    }
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments: 1
    });
    geom.translate(0, 0, -depth * 0.5);
    const mesh = new THREE.Mesh(geom, mat);
    enableShadows(mesh, cast, receive);
    return mesh;
  }

  /**
   * Jendela aluminium standar BPS (3 atau 4 daun dengan bovenlight atas)
   * Terpusat di (0,0,0), menghadap +Z
   */
  function buildMultiPaneWindow(w, h, panes, matFrame, matGlass, hasTransom = true) {
    const g = new THREE.Group();
    const frameT = 0.09;
    const frameD = 0.16;

    // Bingkai luar
    addBox(g, w, frameT, frameD, 0, h * 0.5 - frameT * 0.5, 0, matFrame);
    addBox(g, w, frameT, frameD, 0, -h * 0.5 + frameT * 0.5, 0, matFrame);
    addBox(g, frameT, h - frameT * 2, frameD, -w * 0.5 + frameT * 0.5, 0, 0, matFrame);
    addBox(g, frameT, h - frameT * 2, frameD, w * 0.5 - frameT * 0.5, 0, 0, matFrame);

    const innerW = w - frameT * 2;
    const innerH = h - frameT * 2;
    const transomY = hasTransom ? h * 0.20 : h * 0.5 - frameT;

    if (hasTransom) {
      addBox(g, innerW, 0.08, frameD * 0.9, 0, transomY, 0, matFrame);
    }

    // Kaca belakang keseluruhan
    addBox(g, innerW, innerH, 0.03, 0, 0, -0.02, matGlass, false, true);

    // Mullion vertikal per daun
    const step = innerW / panes;
    for (let i = 1; i < panes; i++) {
      const mx = -innerW * 0.5 + i * step;
      addBox(g, 0.075, innerH, frameD * 0.85, mx, 0, 0, matFrame);
    }

    // Bingkai daun jendela bagian bawah agar detail realistis
    for (let i = 0; i < panes; i++) {
      const px = -innerW * 0.5 + (i + 0.5) * step;
      const paneW = step - 0.09;
      const lowerH = (transomY - (-innerH * 0.5)) - 0.06;
      const lowerCY = (-innerH * 0.5 + transomY) * 0.5;
      if (lowerH > 0.25) {
        addBox(g, paneW, 0.035, 0.07, px, lowerCY + lowerH * 0.5 - 0.02, 0.01, matFrame, false, false);
        addBox(g, paneW, 0.035, 0.07, px, lowerCY - lowerH * 0.5 + 0.02, 0.01, matFrame, false, false);
      }
    }

    return g;
  }

  /**
   * Strip jendela bovenlight tinggi 4 petak (toilet/koridor belakang & samping)
   */
  function buildBovenlightStrip(w, h, panes, matFrame, matGlass) {
    const g = new THREE.Group();
    const f = 0.06;
    const d = 0.14;
    addBox(g, w, f, d, 0, h * 0.5 - f * 0.5, 0, matFrame);
    addBox(g, w, f, d, 0, -h * 0.5 + f * 0.5, 0, matFrame);
    addBox(g, f, h - f * 2, d, -w * 0.5 + f * 0.5, 0, 0, matFrame);
    addBox(g, f, h - f * 2, d, w * 0.5 - f * 0.5, 0, 0, matFrame);
    addBox(g, w - f * 2, h - f * 2, 0.03, 0, 0, -0.015, matGlass, false, true);

    const innerW = w - f * 2;
    for (let i = 1; i < panes; i++) {
      addBox(g, 0.05, h - f * 2, d * 0.85, -innerW * 0.5 + (i * innerW) / panes, 0, 0, matFrame);
    }
    addBox(g, innerW, 0.04, d * 0.7, 0, h * 0.08, 0, matFrame);
    return g;
  }

  /**
   * Dinding kaca Curtain Wall dengan mullion teratur
   */
  function buildCurtainWall(w, h, cols, rows, matGlass, matMullion, mullionThick = 0.045) {
    const g = new THREE.Group();
    addBox(g, w, h, 0.05, 0, 0, -0.02, matGlass, false, true);

    for (let i = 0; i <= cols; i++) {
      const mx = -w * 0.5 + (i / cols) * w;
      addBox(g, mullionThick, h, 0.09, mx, 0, 0.01, matMullion, false, false);
    }
    for (let j = 0; j <= rows; j++) {
      const my = -h * 0.5 + (j / rows) * h;
      addBox(g, w, mullionThick, 0.09, 0, my, 0.01, matMullion, false, false);
    }
    return g;
  }

  /**
   * Kisi Belah Ketupat 45° (Fasad Teras Lantai 2)
   */
  function buildDiamondLattice(w, h, diamondCountX, matBar, matGlassBack) {
    const g = new THREE.Group();
    // Lapisan kaca gelap di belakang kisi
    if (matGlassBack) {
      addBox(g, w - 0.06, h - 0.06, 0.04, 0, 0, -0.07, matGlassBack, false, true);
    }
    // Bingkai luar
    const f = 0.08;
    addBox(g, w, f, 0.14, 0, h * 0.5 - f * 0.5, 0, matBar);
    addBox(g, w, f, 0.14, 0, -h * 0.5 + f * 0.5, 0, matBar);
    addBox(g, f, h, 0.14, -w * 0.5 + f * 0.5, 0, 0, matBar);
    addBox(g, f, h, 0.14, w * 0.5 - f * 0.5, 0, 0, matBar);

    // Kisi diagonal dipotong menggunakan clipping atau dibentuk presisi dalam batas persegi panjang
    const innerW = w - f * 2;
    const innerH = h - f * 2;
    const stepX = innerW / diamondCountX;
    const barThick = 0.065;
    const barDepth = 0.08;
    const angle = Math.atan2(innerH, stepX * 2); // ~45 deg sesuai tinggi/lebar
    // Gunakan sudut ~45 derajat persis seperti detail_p1_porch_lattice.png (10 belah ketupat)
    const pitch = innerW / diamondCountX;
    const diagAngle = Math.PI / 4;
    const sinA = Math.sin(diagAngle);
    const cosA = Math.cos(diagAngle);

    // Hasilkan batang miring +45° dan -45° yang ter-klip tepat di kotak innerW x innerH
    for (const dir of [-1, 1]) {
      const span = innerW + innerH;
      const count = Math.ceil(span / pitch) + 1;
      for (let i = -count; i <= count; i++) {
        const cx = i * pitch;
        // Garis melalui (cx, 0) dengan arah (dir*cosA, sinA)
        // Cari rentang t agar |cx + t*dir*cosA| <= innerW/2 dan |t*sinA| <= innerH/2
        const tY = (innerH * 0.5) / sinA;
        let tMin = -tY;
        let tMax = tY;
        const dx = dir * cosA;
        const tx1 = (-innerW * 0.5 - cx) / dx;
        const tx2 = (innerW * 0.5 - cx) / dx;
        const tXMin = Math.min(tx1, tx2);
        const tXMax = Math.max(tx1, tx2);
        tMin = Math.max(tMin, tXMin);
        tMax = Math.min(tMax, tXMax);
        const len = tMax - tMin;
        if (len > 0.08) {
          const tMid = (tMin + tMax) * 0.5;
          const bx = cx + tMid * dx;
          const by = tMid * sinA;
          const bar = new THREE.Mesh(
            new THREE.BoxGeometry(barThick, len, barDepth),
            matBar
          );
          bar.position.set(bx, by, 0);
          bar.rotation.z = dir === 1 ? -Math.PI / 4 : Math.PI / 4;
          enableShadows(bar, true, true);
          g.add(bar);
        }
      }
    }
    return g;
  }

  /**
   * Unit Outdoor AC Split terpasang di dinding
   */
  function buildACUnit(matAC, matFrame) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.58, 0.30), [
      matFrame, matFrame, matFrame, matFrame, matAC, matFrame
    ]);
    enableShadows(body, true, true);
    g.add(body);
    return g;
  }

  return {
    enableShadows,
    addBox,
    addBoxBot,
    createExtrudedShape,
    buildMultiPaneWindow,
    buildBovenlightStrip,
    buildCurtainWall,
    buildDiamondLattice,
    buildACUnit
  };
})();
