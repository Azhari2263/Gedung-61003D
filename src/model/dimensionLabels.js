/**
 * Pembangun Garis Dimensi 3D CAD (Extension Lines + Dimension Line + Ticks) & Label Ukuran Real-Time
 * Menampilkan dimensi gedung, ruangan, dan elemen bangunan secara akurat dalam satuan meter (m).
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.DimensionLabels = (function () {
  function fmtM(v) {
    return `${Number(v).toFixed(2)} m`;
  }

  function makeBadgeSprite(text, theme = "cyan", scaleW = 3.2, scaleH = 0.68) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 104;
    const ctx = canvas.getContext("2d");

    const palettes = {
      cyan:  { bg: "rgba(12, 24, 42, 0.90)", stroke: "#38bdf8", text: "#e0f2fe" },
      amber: { bg: "rgba(28, 22, 12, 0.92)", stroke: "#f59e0b", text: "#fef3c7" },
      green: { bg: "rgba(12, 29, 24, 0.90)", stroke: "#34d399", text: "#d1fae5" },
      sub:   { bg: "rgba(15, 23, 42, 0.78)", stroke: "rgba(56, 189, 248, 0.55)", text: "#bae6fd" }
    };
    const pal = palettes[theme] || palettes.cyan;

    const r = 18;
    ctx.fillStyle = pal.bg;
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(r, 8); ctx.lineTo(504 - r, 8);
    ctx.quadraticCurveTo(504, 8, 504, 8 + r);
    ctx.lineTo(504, 96 - r);
    ctx.quadraticCurveTo(504, 96, 504 - r, 96);
    ctx.lineTo(r, 96);
    ctx.quadraticCurveTo(8, 96, 8, 96 - r);
    ctx.lineTo(8, 8 + r);
    ctx.quadraticCurveTo(8, 8, r, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.text;
    ctx.font = "bold 28px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 52, 470);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: false,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(scaleW, scaleH, 1);
    sprite.renderOrder = 32;
    return sprite;
  }

  /**
   * Membuat garis dimensi linear antara A dan B dengan garis penunjuk dari P0->A dan P1->B serta tanda tick ujung
   */
  function addLinearDimension(parent, p0, p1, offsetVec, labelText, theme = "cyan", badgeScale = 1.0) {
    const colorHex = theme === "amber" ? 0xf59e0b : theme === "green" ? 0x34d399 : 0x38bdf8;
    const lineMat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.92,
      depthTest: false
    });
    const extMat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.48,
      depthTest: false
    });

    const a = p0.clone().add(offsetVec);
    const b = p1.clone().add(offsetVec);

    // Garis utama dimensi (A -> B)
    const mainGeom = new THREE.BufferGeometry().setFromPoints([a, b]);
    const mainLine = new THREE.Line(mainGeom, lineMat);
    mainLine.renderOrder = 30;
    parent.add(mainLine);

    // Dua garis penunjuk (witness extension lines) dari objek ke garis dimensi
    const extPts = [p0, a, p1, b];
    const extGeom = new THREE.BufferGeometry().setFromPoints(extPts);
    const extLines = new THREE.LineSegments(extGeom, extMat);
    extLines.renderOrder = 29;
    parent.add(extLines);

    // Tanda tick diagonal / tegak lurus di ujung A dan B agar tampak jelas seperti gambar teknik CAD
    const dir = b.clone().sub(a);
    const len = dir.length();
    if (len > 0.05) {
      dir.normalize();
      const perp = offsetVec.lengthSq() > 0.0001
        ? offsetVec.clone().normalize()
        : new THREE.Vector3(0, 1, 0);
      const tickHalf = 0.28 * badgeScale;
      const tickA0 = a.clone().addScaledVector(perp, -tickHalf).addScaledVector(dir, -tickHalf * 0.5);
      const tickA1 = a.clone().addScaledVector(perp, tickHalf).addScaledVector(dir, tickHalf * 0.5);
      const tickB0 = b.clone().addScaledVector(perp, -tickHalf).addScaledVector(dir, -tickHalf * 0.5);
      const tickB1 = b.clone().addScaledVector(perp, tickHalf).addScaledVector(dir, tickHalf * 0.5);
      const tickGeom = new THREE.BufferGeometry().setFromPoints([tickA0, tickA1, tickB0, tickB1]);
      const ticks = new THREE.LineSegments(tickGeom, lineMat);
      ticks.renderOrder = 30;
      parent.add(ticks);
    }

    // Label teks metrik di titik tengah garis dimensi
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const sprite = makeBadgeSprite(labelText, theme, 3.25 * badgeScale, 0.68 * badgeScale);
    sprite.position.copy(mid).addScaledVector(
      offsetVec.lengthSq() > 0.001 ? offsetVec.clone().normalize() : new THREE.Vector3(0, 1, 0),
      0.52 * badgeScale
    );
    parent.add(sprite);
  }

  /**
   * Garis dimensi gedung utama (Panjang Z, Lebar X, Tinggi Y + Teras) mengikuti skala gedung aktual
   */
  function buildBuildingDimGroup(dimState) {
    const grp = new THREE.Group();
    grp.name = "Dimensi_Gedung_3D";
    const S = window.BPS3D.Specs;
    const { sx, sy, sz } = window.BPS3D.Dimensions.getBuildingScales(dimState);
    const L = S.levels;

    const halfW = (S.gridX.wallOuterX) * sx;       // default 13.25 * sx
    const zBack = S.gridZ.backWallZ * sz;           // default -25.675 * sz
    const zFront = S.gridZ.frontWallZ * sz;         // default +25.675 * sz
    const zPorch = S.gridZ.porchFrontZ * sz;        // default +31.40 * sz
    const hMainRoof = L.mainRoofRidgeY * sy;        // default 16.95 * sy
    const hPeakDayak = L.gablePeakY * sy;           // default 21.85 * sy

    // 1. Lebar Gedung (X) — di sisi depan (+Z, di luar teras) agar terlihat jelas pada Tampak Isometrik, Depan & Atas
    addLinearDimension(
      grp,
      new THREE.Vector3(-halfW, 0.30, zFront),
      new THREE.Vector3(halfW, 0.30, zFront),
      new THREE.Vector3(0, 0, (zPorch - zFront) + 2.8),
      `Lebar Gedung: ${fmtM(halfW * 2)}`,
      "cyan",
      1.85
    );

    // 2. Panjang Gedung (Z) — di sisi kanan (+X, sepanjang area paving samping yang terbuka menghadap kamera Isometrik)
    addLinearDimension(
      grp,
      new THREE.Vector3(halfW, 0.30, zBack),
      new THREE.Vector3(halfW, 0.30, zFront),
      new THREE.Vector3(3.0, 0, 0),
      `Panjang Gedung: ${fmtM(zFront - zBack)}`,
      "cyan",
      1.85
    );

    // 3. Panjang Proyeksi Teras Depan (Z) — di sebelah kanan teras
    const porchHalfW = S.porch.halfWidth * sx;
    addLinearDimension(
      grp,
      new THREE.Vector3(porchHalfW, 0.90 * sy, zFront),
      new THREE.Vector3(porchHalfW, 0.90 * sy, zPorch),
      new THREE.Vector3(2.4, 0, 0),
      `Teras: ${fmtM(zPorch - zFront)}`,
      "green",
      1.45
    );

    // 4. Tinggi Atap Utama Gedung (Y) — sudut depan kanan (jelas di depan fasad samping, terpisah dari Puncak Dayak)
    addLinearDimension(
      grp,
      new THREE.Vector3(halfW, 0, zFront),
      new THREE.Vector3(halfW, hMainRoof, zFront),
      new THREE.Vector3(2.4, 0, 1.2),
      `Tinggi Gedung: ${fmtM(hMainRoof)}`,
      "cyan",
      1.80
    );

    // 5. Tinggi Puncak Pelana Dayak (Y) — di sisi depan kiri menara teras
    addLinearDimension(
      grp,
      new THREE.Vector3(-porchHalfW, 0, zPorch),
      new THREE.Vector3(-porchHalfW, hPeakDayak, zPorch),
      new THREE.Vector3(-2.4, 0, 1.8),
      `Puncak Dayak: ${fmtM(hPeakDayak)}`,
      "cyan",
      1.60
    );

    return grp;
  }

  /**
   * Membangun grup label & garis dimensi untuk semua ruangan lantai aktif + garis CAD ruangan terpilih
   */
  function buildRoomsDimGroup(dimState, floorKey, activeRoomId, activeTab) {
    const grp = new THREE.Group();
    grp.name = `Dimensi_Ruangan_${floorKey}`;
    const D = window.BPS3D.Dimensions;
    const S = window.BPS3D.Specs;
    const { sx, sy, sz } = D.getBuildingScales(dimState);

    const floorYBase = floorKey === "basement"
      ? 0.05
      : floorKey === "lantai1"
        ? S.levels.l1TopY
        : S.levels.l2TopY;

    const floorRooms = floorKey === "full" ? [] : D.getRoomsForFloor(floorKey);
    const hiddenIds = new Set(dimState.labels.hiddenRoomIds || []);

    floorRooms.forEach((rm) => {
      if (hiddenIds.has(rm.id)) return;
      const box = D.getRoomBox(rm.id, dimState);
      if (!box) return;

      const x0 = box.x0 * sx;
      const x1 = box.x1 * sx;
      const z0 = box.z0 * sz;
      const z1 = box.z1 * sz;
      const wReal = x1 - x0;
      const lReal = z1 - z0;
      const hReal = box.h * sy;
      const yTop = (floorYBase + box.h) * sy;

      const isSelected = rm.id === activeRoomId;
      if (isSelected) {
        // Garis dimensi CAD 3D penuh (Lebar X, Panjang Z, Tinggi Y) untuk ruangan yang sedang dipilih/fokus
        const lineY = yTop + 0.18;
        addLinearDimension(
          grp,
          new THREE.Vector3(x0, lineY, z0),
          new THREE.Vector3(x1, lineY, z0),
          new THREE.Vector3(0, 0.35, -0.55),
          `L: ${fmtM(wReal)}`,
          "amber",
          0.95
        );
        addLinearDimension(
          grp,
          new THREE.Vector3(x1, lineY, z0),
          new THREE.Vector3(x1, lineY, z1),
          new THREE.Vector3(0.65, 0.35, 0),
          `P: ${fmtM(lReal)}`,
          "amber",
          0.95
        );
        addLinearDimension(
          grp,
          new THREE.Vector3(x0, floorYBase * sy, z1),
          new THREE.Vector3(x0, yTop, z1),
          new THREE.Vector3(-0.65, 0, 0.55),
          `T: ${fmtM(hReal)}`,
          "green",
          0.90
        );
      } else {
        // Badge ukuran ringkas diposisikan rapi di bawah label nama ruangan (yTop + 0.42) agar tidak saling menumpuk
        const subBadge = makeBadgeSprite(
          `${wReal.toFixed(1)} × ${lReal.toFixed(1)} × ${hReal.toFixed(1)} m`,
          "sub",
          2.45,
          0.48
        );
        subBadge.position.set((x0 + x1) * 0.5, yTop - 0.58, (z0 + z1) * 0.5);
        subBadge.renderOrder = 19;
        grp.add(subBadge);
      }
    });

    // Penunjuk dimensi elemen bangunan terpilih (bila sedang menyunting di tab Elemen atau Scope "all")
    if (dimState.labels.showElementTarget && activeTab === "elements") {
      const elKey = dimState.labels.activeElementKey;
      const el = dimState.elements;
      const L = S.levels;

      if (elKey === "corridorWidthL2") {
        const xStart = 2.50 * sx;
        const xEnd = (2.50 + el.corridorWidthL2) * sx;
        const cz = 6.0 * sz;
        const cy = (L.l2TopY + 1.2) * sy;
        addLinearDimension(
          grp,
          new THREE.Vector3(xStart, cy, cz),
          new THREE.Vector3(xEnd, cy, cz),
          new THREE.Vector3(0, 2.2, 0),
          `Koridor Lt.2: ${fmtM((xEnd - xStart))}`,
          "amber",
          0.95
        );
      } else if (elKey === "sideWindowWidth" || elKey === "sideWindowHeight") {
        const bayCZ = 13.575 * sz;
        const fCY = ((L.l2TopY + L.l3SoffitY) * 0.5 + 0.12) * sy;
        const xOut = S.gridX.wallOuterX * sx;
        const wHalf = (el.sideWindowWidth * 0.5) * sz;
        const hHalf = (el.sideWindowHeight * 0.5) * sy;
        addLinearDimension(
          grp,
          new THREE.Vector3(xOut, fCY + hHalf, bayCZ - wHalf),
          new THREE.Vector3(xOut, fCY + hHalf, bayCZ + wHalf),
          new THREE.Vector3(0.95, 0.45, 0),
          `Jendela L: ${fmtM(wHalf * 2)}`,
          "amber",
          0.95
        );
        addLinearDimension(
          grp,
          new THREE.Vector3(xOut, fCY - hHalf, bayCZ + wHalf),
          new THREE.Vector3(xOut, fCY + hHalf, bayCZ + wHalf),
          new THREE.Vector3(0.95, 0, 0.35),
          `Jendela T: ${fmtM(hHalf * 2)}`,
          "green",
          0.90
        );
      } else if (elKey === "backWindowWidth" || elKey === "backWindowHeight") {
        const bayCX = 10.25 * sx;
        const fCY = ((L.l2TopY + L.l3SoffitY) * 0.5 + 0.05) * sy;
        const zOut = S.gridZ.backWallZ * sz;
        const wHalf = (el.backWindowWidth * 0.5) * sx;
        const hHalf = (el.backWindowHeight * 0.5) * sy;
        addLinearDimension(
          grp,
          new THREE.Vector3(bayCX - wHalf, fCY + hHalf, zOut),
          new THREE.Vector3(bayCX + wHalf, fCY + hHalf, zOut),
          new THREE.Vector3(0, 0.45, -0.95),
          `Jendela Blk: ${fmtM(wHalf * 2)} × ${fmtM(hHalf * 2)}`,
          "amber",
          0.95
        );
      } else if (elKey === "lobbyPortalWidth") {
        const pwHalf = (el.lobbyPortalWidth * 0.5) * sx;
        const py = L.l1TopY * sy;
        const pz = S.gridZ.frontWallZ * sz;
        addLinearDimension(
          grp,
          new THREE.Vector3(-pwHalf, py + 0.2, pz),
          new THREE.Vector3(pwHalf, py + 0.2, pz),
          new THREE.Vector3(0, 0.4, 1.3),
          `Pintu Utama Lobi: ${fmtM(pwHalf * 2)}`,
          "amber",
          1.0
        );
      } else {
        const summary = elKey === "wallThickness"
          ? `Tebal Dinding Interior: ${fmtM(el.wallThickness)}`
          : elKey === "doubleDoorWidth"
            ? `Pintu Ganda: ${fmtM(el.doubleDoorWidth)} × T ${fmtM(el.doorHeight)}`
            : `Pintu Tunggal: ${fmtM(el.singleDoorWidth)} × T ${fmtM(el.doorHeight)}`;
        const badge = makeBadgeSprite(summary, "amber", 3.6, 0.72);
        badge.position.set(0, (floorYBase + 2.8) * sy, 10.0 * sz);
        grp.add(badge);
      }
    }

    return grp;
  }

  return {
    buildBuildingDimGroup,
    buildRoomsDimGroup
  };
})();
