/**
 * Pembantu Geometri Interior & Furnitur Terstruktur (Berbagi Geometri untuk Performa Optimal)
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.InteriorHelpers = (function () {
  const H = window.BPS3D.Helpers;
  const geomCache = {};

  function getBoxGeom(key, w, h, d) {
    if (!geomCache[key]) {
      geomCache[key] = new THREE.BoxGeometry(w, h, d);
    }
    return geomCache[key];
  }

  function getCylGeom(key, rTop, rBot, h, segs = 12) {
    if (!geomCache[key]) {
      geomCache[key] = new THREE.CylinderGeometry(rTop, rBot, h, segs);
    }
    return geomCache[key];
  }

  function makeMesh(geom, mat, cast = true, receive = true) {
    const m = new THREE.Mesh(geom, mat);
    m.castShadow = cast;
    m.receiveShadow = receive;
    return m;
  }

  /**
   * Lantai zona ruangan dari x0..x1, z0..z1 dengan permukaan atas pada yTop
   */
  function addFloorZone(parent, x0, x1, z0, z1, yTop, mat, thickness = 0.025) {
    const w = Math.abs(x1 - x0);
    const d = Math.abs(z1 - z0);
    if (w < 0.02 || d < 0.02) return null;
    const mesh = makeMesh(new THREE.BoxGeometry(w, thickness, d), mat, false, true);
    mesh.position.set((x0 + x1) * 0.5, yTop - thickness * 0.5, (z0 + z1) * 0.5);
    parent.add(mesh);
    return mesh;
  }

  /**
   * Segmen dinding lurus dari (x0, z0) ke (x1, z1)
   */
  function addWall(parent, x0, z0, x1, z1, yBot, height, thick, mat) {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.02) return null;
    const mesh = makeMesh(new THREE.BoxGeometry(thick, height, len), mat, true, true);
    mesh.position.set((x0 + x1) * 0.5, yBot + height * 0.5, (z0 + z1) * 0.5);
    mesh.rotation.y = Math.atan2(dx, dz);
    parent.add(mesh);
    return mesh;
  }

  /**
   * Dinding dengan bukaan pintu + kusen + daun pintu terbuka sebagian (~28°)
   * doors: [{ dist: jarakDariAwal, width, doorHeight, isDouble, swingSign, isGlass }]
   */
  function addDoorWall(parent, x0, z0, x1, z1, yBot, height, thick, wallMat, doors, mats) {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) return;

    const grp = new THREE.Group();
    grp.position.set(x0, yBot, z0);
    grp.rotation.y = Math.atan2(dx, dz);

    const sorted = (doors || []).slice().sort((a, b) => a.dist - b.dist);
    let cursor = 0;

    sorted.forEach((door) => {
      const dw = door.width || 0.90;
      const dh = Math.min(height - 0.05, door.doorHeight || 2.15);
      const dStart = Math.max(cursor, door.dist - dw * 0.5);
      const dEnd = Math.min(len, dStart + dw);

      if (dStart - cursor > 0.03) {
        const segLen = dStart - cursor;
        const m = makeMesh(new THREE.BoxGeometry(thick, height, segLen), wallMat, true, true);
        m.position.set(0, height * 0.5, cursor + segLen * 0.5);
        grp.add(m);
      }

      const actualW = dEnd - dStart;
      if (actualW > 0.2) {
        const lintelH = height - dh;
        if (lintelH > 0.04) {
          const lm = makeMesh(new THREE.BoxGeometry(thick, lintelH, actualW), wallMat, true, true);
          lm.position.set(0, dh + lintelH * 0.5, dStart + actualW * 0.5);
          grp.add(lm);
        }

        // Kusen
        const frameT = 0.05;
        const frameD = thick + 0.03;
        const j1 = makeMesh(new THREE.BoxGeometry(frameD, dh, frameT), mats.doorFrame);
        j1.position.set(0, dh * 0.5, dStart + frameT * 0.5);
        const j2 = makeMesh(new THREE.BoxGeometry(frameD, dh, frameT), mats.doorFrame);
        j2.position.set(0, dh * 0.5, dEnd - frameT * 0.5);
        const hdr = makeMesh(new THREE.BoxGeometry(frameD, frameT, actualW), mats.doorFrame);
        hdr.position.set(0, dh - frameT * 0.5, dStart + actualW * 0.5);
        grp.add(j1, j2, hdr);

        // Daun pintu
        const leafMat = door.isGlass ? mats.glassPartition : mats.doorWood;
        const leafH = dh - frameT;
        const sSign = door.swingSign || 1;
        if (door.isDouble) {
          const leafW = (actualW - frameT * 2) * 0.5;
          for (const side of [-1, 1]) {
            const pivot = new THREE.Group();
            const hingeZ = side < 0 ? dStart + frameT : dEnd - frameT;
            pivot.position.set(0, 0, hingeZ);
            pivot.rotation.y = side * sSign * -0.45;
            const leaf = makeMesh(new THREE.BoxGeometry(0.045, leafH, leafW), leafMat);
            leaf.position.set(0, leafH * 0.5, side < 0 ? leafW * 0.5 : -leafW * 0.5);
            pivot.add(leaf);
            grp.add(pivot);
          }
        } else {
          const leafW = actualW - frameT * 2;
          const pivot = new THREE.Group();
          pivot.position.set(0, 0, dStart + frameT);
          pivot.rotation.y = sSign * 0.45;
          const leaf = makeMesh(new THREE.BoxGeometry(0.045, leafH, leafW), leafMat);
          leaf.position.set(0, leafH * 0.5, leafW * 0.5);
          pivot.add(leaf);
          grp.add(pivot);
        }
      }

      cursor = dEnd;
    });

    if (len - cursor > 0.03) {
      const segLen = len - cursor;
      const m = makeMesh(new THREE.BoxGeometry(thick, height, segLen), wallMat, true, true);
      m.position.set(0, height * 0.5, cursor + segLen * 0.5);
      grp.add(m);
    }

    parent.add(grp);
    return grp;
  }

  /**
   * Partisi kaca berbingkai aluminium (dengan dinding bawah opsional)
   */
  function addGlassPartition(parent, x0, z0, x1, z1, yBot, height, dadoH, mats) {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.1) return;
    const grp = new THREE.Group();
    grp.position.set(x0, yBot, z0);
    grp.rotation.y = Math.atan2(dx, dz);

    if (dadoH > 0.05) {
      const dado = makeMesh(new THREE.BoxGeometry(0.12, dadoH, len), mats.wallPlaster);
      dado.position.set(0, dadoH * 0.5, len * 0.5);
      grp.add(dado);
    }
    const glassH = height - dadoH;
    const glassY = dadoH + glassH * 0.5;
    const glass = makeMesh(new THREE.BoxGeometry(0.03, glassH, len), mats.glassPartition, false, true);
    glass.position.set(0, glassY, len * 0.5);
    grp.add(glass);

    // Mullion aluminium vertikal tiap ~1.5 m + top rail
    const panels = Math.max(1, Math.round(len / 1.5));
    for (let i = 0; i <= panels; i++) {
      const mz = (i / panels) * len;
      const mul = makeMesh(new THREE.BoxGeometry(0.06, glassH, 0.05), mats.aluminumTrim, false, false);
      mul.position.set(0, glassY, mz);
      grp.add(mul);
    }
    const topRail = makeMesh(new THREE.BoxGeometry(0.07, 0.05, len), mats.aluminumTrim, false, false);
    topRail.position.set(0, height - 0.025, len * 0.5);
    grp.add(topRail);

    parent.add(grp);
    return grp;
  }

  /**
   * Kursi kantor / rapat ergonomis standar
   */
  function addChair(parent, x, y, z, rotY, seatMat, mats, scale = 1.0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    if (scale !== 1.0) g.scale.setScalar(scale);

    const base = makeMesh(getCylGeom("ch_base", 0.22, 0.24, 0.04, 8), mats.metalDark, false, true);
    base.position.y = 0.04;
    const stem = makeMesh(getCylGeom("ch_stem", 0.028, 0.028, 0.38, 6), mats.metalDark, false, false);
    stem.position.y = 0.23;
    const seat = makeMesh(getBoxGeom("ch_seat", 0.44, 0.07, 0.44), seatMat);
    seat.position.y = 0.44;
    const back = makeMesh(getBoxGeom("ch_back", 0.42, 0.42, 0.06), seatMat);
    back.position.set(0, 0.67, -0.20);
    back.rotation.x = -0.10;
    g.add(base, stem, seat, back);
    parent.add(g);
    return g;
  }

  /**
   * Meja kerja tunggal + komputer/monitor + kursi
   */
  function addSingleDesk(parent, x, y, z, rotY, w, d, mats, opts = {}) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const h = opts.height || 0.74;
    const topMat = opts.topMat || mats.deskTopWhite;
    const top = makeMesh(new THREE.BoxGeometry(w, 0.04, d), topMat);
    top.position.y = h - 0.02;
    g.add(top);

    for (const sx of [-w * 0.46, w * 0.46]) {
      const leg = makeMesh(new THREE.BoxGeometry(0.05, h - 0.04, d * 0.85), mats.metalGrey);
      leg.position.set(sx, (h - 0.04) * 0.5, 0);
      g.add(leg);
    }

    if (opts.hasMonitor !== false) {
      const stand = makeMesh(getBoxGeom("mon_stand", 0.14, 0.12, 0.10), mats.metalDark, false, false);
      stand.position.set(0, h + 0.06, -d * 0.18);
      const scr = makeMesh(getBoxGeom("mon_scr", 0.50, 0.30, 0.03), mats.screenDark, false, false);
      scr.position.set(0, h + 0.26, -d * 0.18);
      g.add(stand, scr);
    }

    if (opts.chairFront) {
      addChair(g, 0, 0, d * 0.55, Math.PI, opts.chairMat || mats.chairDark, mats);
    }
    if (opts.chairBack) {
      addChair(g, 0, 0, -d * 0.55, 0, opts.chairMat || mats.chairDark, mats);
    }

    parent.add(g);
    return g;
  }

  /**
   * Kluster Meja Kerja Berpartisi 2 Sisi (seperti denah Lantai 1: 2 x N meja @ 1.2 m)
   * Memanjang sepanjang sumbu lokal X
   */
  function addWorkstationCluster(parent, cx, y, cz, rotY, pairsCount, mats, opts = {}) {
    const g = new THREE.Group();
    g.position.set(cx, y, cz);
    g.rotation.y = rotY;

    const unitW = opts.unitW || 1.15;
    const depthOne = opts.depthOne || 0.65;
    const totalW = pairsCount * unitW;
    const totalD = depthOne * 2;
    const deskH = 0.74;
    const partH = 1.12;

    // Bidang meja ganda
    const top = makeMesh(new THREE.BoxGeometry(totalW, 0.04, totalD), opts.topMat || mats.deskTopWhite);
    top.position.y = deskH - 0.02;
    g.add(top);

    // Kaki penyangga
    for (let i = 0; i <= pairsCount; i++) {
      const lx = -totalW * 0.5 + i * unitW;
      const leg = makeMesh(new THREE.BoxGeometry(0.045, deskH - 0.04, totalD * 0.9), mats.metalGrey);
      leg.position.set(lx, (deskH - 0.04) * 0.5, 0);
      g.add(leg);
    }

    // Partisi tengah sepanjang X
    const midPart = makeMesh(new THREE.BoxGeometry(totalW, partH, 0.04), mats.deskPartition);
    midPart.position.set(0, partH * 0.5, 0);
    g.add(midPart);

    // Partisi pembatas antar meja sepanjang Z + monitor + kursi
    const chairMat = opts.chairMat || mats.chairDark;
    for (let i = 0; i < pairsCount; i++) {
      const ux = -totalW * 0.5 + (i + 0.5) * unitW;
      if (i > 0) {
        const div = makeMesh(new THREE.BoxGeometry(0.035, 0.38, totalD), mats.deskPartition);
        div.position.set(ux - unitW * 0.5, deskH + 0.19, 0);
        g.add(div);
      }
      for (const side of [-1, 1]) {
        const czLocal = side * (depthOne + 0.34);
        addChair(g, ux, 0, czLocal, side > 0 ? Math.PI : 0, chairMat, mats);

        const stand = makeMesh(getBoxGeom("mon_stand", 0.14, 0.12, 0.10), mats.metalDark, false, false);
        stand.position.set(ux, deskH + 0.06, side * 0.16);
        const scr = makeMesh(getBoxGeom("mon_scr", 0.48, 0.28, 0.03), mats.screenDark, false, false);
        scr.position.set(ux, deskH + 0.25, side * 0.16);
        g.add(stand, scr);
      }
    }

    parent.add(g);
    return g;
  }

  /**
   * Meja Pimpinan L-Shape (2.0 x 0.8 m) + Kursi Eksekutif + 2 Kursi Tamu
   */
  function addExecDesk(parent, x, y, z, rotY, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    // Meja utama 2.0 x 0.80 m
    const top = makeMesh(new THREE.BoxGeometry(1.95, 0.05, 0.80), mats.deskTopWalnut);
    top.position.y = 0.74;
    const mod = makeMesh(new THREE.BoxGeometry(1.85, 0.68, 0.05), mats.deskTopWalnut);
    mod.position.set(0, 0.36, 0.34);
    const side1 = makeMesh(new THREE.BoxGeometry(0.45, 0.72, 0.78), mats.deskTopWalnut);
    side1.position.set(-0.74, 0.36, 0);
    const side2 = makeMesh(new THREE.BoxGeometry(0.45, 0.72, 0.78), mats.deskTopWalnut);
    side2.position.set(0.74, 0.36, 0);
    // Meja samping L-return
    const ret = makeMesh(new THREE.BoxGeometry(0.95, 0.68, 0.44), mats.deskTopWalnut);
    ret.position.set(0.95, 0.34, -0.52);
    g.add(top, mod, side1, side2, ret);

    // Monitor/Laptop
    const mon = makeMesh(getBoxGeom("exec_mon", 0.56, 0.32, 0.03), mats.screenDark, false, false);
    mon.position.set(0, 0.96, 0.05);
    const stand = makeMesh(getBoxGeom("mon_stand", 0.14, 0.12, 0.10), mats.metalDark, false, false);
    stand.position.set(0, 0.80, 0.05);
    g.add(mon, stand);

    // Kursi pimpinan (-Z) & 2 kursi tamu (+Z)
    addChair(g, 0, 0, -0.68, 0, mats.chairDark, mats, 1.12);
    addChair(g, -0.52, 0, 0.78, Math.PI, mats.chairDark, mats);
    addChair(g, 0.52, 0, 0.78, Math.PI, mats.chairDark, mats);

    parent.add(g);
    return g;
  }

  /**
   * Meja Rapat (dengan deretan kursi panjang & ujung)
   */
  function addMeetingTable(parent, x, y, z, rotY, w, d, chairsLong, chairsEnd, mats, chairMat) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const top = makeMesh(new THREE.BoxGeometry(w, 0.05, d), mats.deskTopMaple);
    top.position.y = 0.74;
    const ped1 = makeMesh(new THREE.BoxGeometry(w * 0.12, 0.72, d * 0.55), mats.metalDark);
    ped1.position.set(-w * 0.28, 0.36, 0);
    const ped2 = makeMesh(new THREE.BoxGeometry(w * 0.12, 0.72, d * 0.55), mats.metalDark);
    ped2.position.set(w * 0.28, 0.36, 0);
    g.add(top, ped1, ped2);

    const cMat = chairMat || mats.chairDark;
    if (chairsLong > 0) {
      const step = (w * 0.84) / chairsLong;
      for (let i = 0; i < chairsLong; i++) {
        const cx = -w * 0.42 + (i + 0.5) * step;
        addChair(g, cx, 0, d * 0.5 + 0.35, Math.PI, cMat, mats);
        addChair(g, cx, 0, -d * 0.5 - 0.35, 0, cMat, mats);
      }
    }
    if (chairsEnd > 0) {
      const stepE = (d * 0.75) / chairsEnd;
      for (let j = 0; j < chairsEnd; j++) {
        const cz = -d * 0.375 + (j + 0.5) * stepE;
        addChair(g, -w * 0.5 - 0.36, 0, cz, Math.PI / 2, cMat, mats);
        addChair(g, w * 0.5 + 0.36, 0, cz, -Math.PI / 2, cMat, mats);
      }
    }

    parent.add(g);
    return g;
  }

  /**
   * Sofa Modern (1, 2, atau 3 dudukan) + Meja Tamu
   */
  function addSofa(parent, x, y, z, rotY, w, d, sofaMat, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const mat = sofaMat || mats.sofaCream;
    const base = makeMesh(new THREE.BoxGeometry(w, 0.24, d), mat);
    base.position.y = 0.18;
    const cush = makeMesh(new THREE.BoxGeometry(w - 0.18, 0.14, d - 0.12), mat);
    cush.position.set(0, 0.36, 0.04);
    const back = makeMesh(new THREE.BoxGeometry(w, 0.52, 0.18), mat);
    back.position.set(0, 0.50, -d * 0.5 + 0.09);
    for (const ax of [-w * 0.5 + 0.08, w * 0.5 - 0.08]) {
      const arm = makeMesh(new THREE.BoxGeometry(0.16, 0.46, d), mat);
      arm.position.set(ax, 0.35, 0);
      g.add(arm);
    }
    g.add(base, cush, back);
    parent.add(g);
    return g;
  }

  function addCoffeeTable(parent, x, y, z, rotY, w, d, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const top = makeMesh(new THREE.BoxGeometry(w, 0.04, d), mats.deskTopWalnut);
    top.position.y = 0.42;
    const leg = makeMesh(new THREE.BoxGeometry(w * 0.65, 0.38, d * 0.55), mats.metalDark);
    leg.position.y = 0.20;
    g.add(top, leg);
    parent.add(g);
    return g;
  }

  function addCabinet(parent, x, y, z, rotY, w, h, d, mat, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const body = makeMesh(new THREE.BoxGeometry(w, h, d), mat || mats.cabinetBrown);
    body.position.y = h * 0.5;
    g.add(body);
    parent.add(g);
    return g;
  }

  /**
   * Lemari Penyimpanan Loker / Laci 9 Kompartemen (3 kolom x 3 baris, tinggi 150 cm)
   * Realistis & proporsional di antara workstation Bagian Umum & Teknis
   */
  function addLockerCabinet9(parent, x, y, z, rotY, mats, w = 1.38, h = 1.50, d = 0.45) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const plinthH = 0.08;
    const topThick = 0.035;
    const bodyH = h - plinthH - topThick; // 1.385 m
    const bodyCenterY = plinthH + bodyH * 0.5;

    // Alas kaki plinth gelap + bodi utama + penutup atas
    const plinth = makeMesh(getBoxGeom("lc9_plinth", w - 0.04, plinthH, d - 0.04), mats.metalDark);
    plinth.position.y = plinthH * 0.5;
    const body = makeMesh(getBoxGeom("lc9_body", w, bodyH, d), mats.deskTopWhite);
    body.position.y = bodyCenterY;
    const topCap = makeMesh(getBoxGeom("lc9_cap", w + 0.02, topThick, d + 0.02), mats.deskTopMaple);
    topCap.position.y = h - topThick * 0.5;
    g.add(plinth, body, topCap);

    // 3 kolom x 3 baris = 9 kompartemen loker/laci pada kedua sisi (agar rapi diakses antar workstation)
    const padX = 0.045;
    const padY = 0.045;
    const gap = 0.024;
    const cellW = (w - padX * 2 - gap * 2) / 3;
    const cellH = (bodyH - padY * 2 - gap * 2) / 3;
    const doorGeom = getBoxGeom("lc9_door", cellW, cellH, 0.018);
    const handleGeom = getBoxGeom("lc9_hdl", 0.024, 0.095, 0.018);
    const ventGeom = getBoxGeom("lc9_vent", cellW * 0.42, 0.014, 0.014);

    for (let col = 0; col < 3; col++) {
      const lx = -w * 0.5 + padX + cellW * 0.5 + col * (cellW + gap);
      for (let row = 0; row < 3; row++) {
        const ly = plinthH + padY + cellH * 0.5 + row * (cellH + gap);
        for (const sideSign of [-1, 1]) {
          const faceZ = sideSign * (d * 0.5 + 0.008);
          const door = makeMesh(doorGeom, mats.cabinetBrown);
          door.position.set(lx, ly, faceZ);
          const handle = makeMesh(handleGeom, mats.stainless, false, false);
          handle.position.set(lx + cellW * 0.34, ly, faceZ + sideSign * 0.014);
          const vent = makeMesh(ventGeom, mats.metalDark, false, false);
          vent.position.set(lx - cellW * 0.10, ly + cellH * 0.32, faceZ + sideSign * 0.012);
          g.add(door, handle, vent);
        }
      }
    }

    parent.add(g);
    return g;
  }

  /**
   * Lemari Laci 3 Susun / 3 Kompartemen (dipertahankan untuk kompatibilitas)
   */
  function addDrawerCabinet3(parent, x, y, z, rotY, mats, w = 1.44, h = 0.86, d = 0.46) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const body = makeMesh(new THREE.BoxGeometry(w, h, d), mats.deskTopWhite);
    body.position.y = h * 0.5;
    const topTrim = makeMesh(new THREE.BoxGeometry(w + 0.02, 0.035, d + 0.02), mats.deskTopMaple);
    topTrim.position.y = h + 0.015;
    g.add(body, topTrim);

    // 3 Laci berjajar atau bertingkat dengan sekat & gagang laci yang jelas
    const bayW = (w - 0.10) / 3;
    for (let i = 0; i < 3; i++) {
      const lx = -w * 0.5 + 0.05 + (i + 0.5) * bayW;
      for (const faceZ of [d * 0.5 + 0.01, -d * 0.5 - 0.01]) {
        const front = makeMesh(new THREE.BoxGeometry(bayW - 0.04, h - 0.14, 0.02), mats.cabinetBrown);
        front.position.set(lx, h * 0.5, faceZ);
        const handle = makeMesh(new THREE.BoxGeometry(0.16, 0.025, 0.03), mats.stainless, false, false);
        handle.position.set(lx, h * 0.72, faceZ + (faceZ > 0 ? 0.018 : -0.018));
        g.add(front, handle);
      }
    }
    parent.add(g);
    return g;
  }

  /**
   * Dispenser Air Minum Kantor
   */
  function addWaterDispenser(parent, x, y, z, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const body = makeMesh(getBoxGeom("disp_body", 0.34, 0.96, 0.34), mats.acWhite);
    body.position.y = 0.48;
    const jug = makeMesh(getCylGeom("disp_jug", 0.14, 0.14, 0.38, 12), mats.floorPoolWater, false, false);
    jug.position.y = 1.15;
    g.add(body, jug);
    parent.add(g);
    return g;
  }

  /**
   * Rak Arsip / Gudang Baja Bertingkat
   */
  function addRack(parent, x, y, z, rotY, w, h, d, shelves, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    for (const px of [-w * 0.48, w * 0.48]) {
      for (const pz of [-d * 0.45, d * 0.45]) {
        const post = makeMesh(new THREE.BoxGeometry(0.04, h, 0.04), mats.metalDark);
        post.position.set(px, h * 0.5, pz);
        g.add(post);
      }
    }
    for (let s = 0; s < shelves; s++) {
      const sy = 0.14 + (s / Math.max(1, shelves - 1)) * (h - 0.22);
      const shelf = makeMesh(new THREE.BoxGeometry(w, 0.03, d), mats.cabinetGrey);
      shelf.position.y = sy;
      g.add(shelf);
      if (s < shelves - 1) {
        // Kotak arsip dekoratif di rak
        const boxCount = Math.max(2, Math.floor(w / 0.45));
        for (let b = 0; b < boxCount; b++) {
          if ((s + b) % 3 === 0) continue;
          const bx = -w * 0.42 + (b / Math.max(1, boxCount - 1)) * w * 0.84;
          const box = makeMesh(
            getBoxGeom("arch_box", 0.26, 0.22, d * 0.72),
            (s + b) % 2 === 0 ? mats.deskTopMaple : mats.wallPlasterSoft
          );
          box.position.set(bx, sy + 0.125, 0);
          g.add(box);
        }
      }
    }
    parent.add(g);
    return g;
  }

  /**
   * Rak Server Hitam dengan Lampu Indikator LED
   */
  function addServerRack(parent, x, y, z, rotY, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const body = makeMesh(getBoxGeom("srv_body", 0.75, 2.05, 0.95), mats.serverBlack);
    body.position.y = 1.025;
    const trim = makeMesh(getBoxGeom("srv_trim", 0.66, 1.85, 0.02), mats.metalDark, false, false);
    trim.position.set(0, 1.025, 0.48);
    const led = makeMesh(getBoxGeom("srv_led", 0.05, 1.4, 0.025), mats.wallAccentBlue, false, false);
    led.position.set(0.24, 1.05, 0.485);
    g.add(body, trim, led);
    parent.add(g);
    return g;
  }

  /**
   * Unit AC Split Dinding & TV / Videotron
   */
  function addWallAC(parent, x, y, z, rotY, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const body = makeMesh(getBoxGeom("ac_split", 1.05, 0.30, 0.22), mats.acWhite);
    const vent = makeMesh(getBoxGeom("ac_vent", 0.92, 0.05, 0.04), mats.metalDark, false, false);
    vent.position.set(0, -0.09, 0.10);
    g.add(body, vent);
    parent.add(g);
    return g;
  }

  function addWallTV(parent, x, y, z, rotY, w, h, mats, screenMat) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const bezel = makeMesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.06), mats.metalDark);
    const scr = makeMesh(new THREE.BoxGeometry(w, h, 0.02), screenMat || mats.screenDark, false, false);
    scr.position.z = 0.035;
    g.add(bezel, scr);
    parent.add(g);
    return g;
  }

  /**
   * Perlengkapan Sanitair: Kloset Duduk, Wastafel, Urinoir
   */
  function addToiletFixture(parent, x, y, z, rotY, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const bowl = makeMesh(getCylGeom("wc_bowl", 0.19, 0.14, 0.40, 10), mats.porcelain);
    bowl.position.set(0, 0.20, 0.08);
    const tank = makeMesh(getBoxGeom("wc_tank", 0.38, 0.42, 0.18), mats.porcelain);
    tank.position.set(0, 0.56, -0.18);
    const seat = makeMesh(getCylGeom("wc_seat", 0.18, 0.18, 0.03, 10), mats.plasticWhite || mats.porcelain, false, false);
    seat.position.set(0, 0.415, 0.08);
    g.add(bowl, tank, seat);
    parent.add(g);
    return g;
  }

  function addSinkCounter(parent, x, y, z, rotY, count, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const w = count * 0.72;
    const counter = makeMesh(new THREE.BoxGeometry(w, 0.08, 0.52), mats.porcelain);
    counter.position.y = 0.80;
    const mirror = makeMesh(new THREE.BoxGeometry(w - 0.10, 0.90, 0.03), mats.wallMirrorPillar, false, false);
    mirror.position.set(0, 1.48, -0.23);
    g.add(counter, mirror);
    for (let i = 0; i < count; i++) {
      const bx = -w * 0.5 + (i + 0.5) * 0.72;
      const basin = makeMesh(getBoxGeom("sink_b", 0.44, 0.12, 0.34), mats.wallPlasterSoft);
      basin.position.set(bx, 0.82, 0.02);
      const faucet = makeMesh(getBoxGeom("sink_f", 0.04, 0.16, 0.12), mats.stainless, false, false);
      faucet.position.set(bx, 0.92, -0.15);
      g.add(basin, faucet);
    }
    parent.add(g);
    return g;
  }

  function addUrinal(parent, x, y, z, rotY, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const body = makeMesh(getBoxGeom("urin", 0.34, 0.56, 0.26), mats.porcelain);
    body.position.set(0, 0.88, 0.14);
    g.add(body);
    parent.add(g);
    return g;
  }

  /**
   * Tangga Interior sepanjang Z atau X (axis: 'z' | 'x') antar lantai
   */
  function addStaircase(parent, cx, startCoord, endCoord, yBot, yTop, width, numSteps, mats, dual = true, axis = "z", fixedCoord = null) {
    const g = new THREE.Group();
    const totalLen = endCoord - startCoord;
    const dStep = totalLen / numSteps;
    const dy = (yTop - yBot) / numSteps;
    const isX = axis === "x";

    for (let i = 0; i < numSteps; i++) {
      const sy = yBot + (i + 0.5) * dy;
      const sc = startCoord + (i + 0.5) * dStep;
      const geom = isX
        ? new THREE.BoxGeometry(Math.abs(dStep) + 0.03, dy, width)
        : new THREE.BoxGeometry(width, dy, Math.abs(dStep) + 0.03);
      const step = makeMesh(geom, mats.floorTileGrey);
      step.position.set(isX ? sc : cx, sy, isX ? (fixedCoord || 0) : sc);
      g.add(step);
    }

    const railOffsets = dual ? [-width * 0.48, 0, width * 0.48] : [-width * 0.48, width * 0.48];
    const hyp = Math.hypot(totalLen, yTop - yBot);
    const pitch = Math.atan2(yTop - yBot, totalLen);
    railOffsets.forEach((ro) => {
      const geom = isX
        ? new THREE.BoxGeometry(hyp, 0.04, 0.04)
        : new THREE.BoxGeometry(0.04, 0.04, hyp);
      const rail = makeMesh(geom, mats.stainless, false, false);
      if (isX) {
        rail.position.set((startCoord + endCoord) * 0.5, (yBot + yTop) * 0.5 + 0.86, (fixedCoord || 0) + ro);
        rail.rotation.z = pitch;
      } else {
        rail.position.set(cx + ro, (yBot + yTop) * 0.5 + 0.86, (startCoord + endCoord) * 0.5);
        rail.rotation.x = -pitch;
      }
      g.add(rail);
    });
    parent.add(g);
    return g;
  }

  /**
   * Tanaman Hias Dalam Pot
   */
  function addIndoorPlant(parent, x, y, z, scale, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    const pot = makeMesh(getCylGeom("pl_pot", 0.20, 0.15, 0.38, 10), mats.planterBox);
    pot.position.y = 0.19;
    const bush1 = makeMesh(getCylGeom("pl_b1", 0.06, 0.34, 0.65, 8), mats.foliage);
    bush1.position.y = 0.62;
    const bush2 = makeMesh(getCylGeom("pl_b2", 0.04, 0.24, 0.48, 8), mats.foliage);
    bush2.position.y = 0.90;
    g.add(pot, bush1, bush2);
    parent.add(g);
    return g;
  }

  /**
   * Mobil Parkir Basement (proporsional masuk di bawah plat lantai 1)
   */
  function addParkedCar(parent, x, y, z, rotY, paintMat, mats, scale = 0.84) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    g.scale.setScalar(scale);

    const chassis = makeMesh(getBoxGeom("car_ch", 1.82, 0.58, 4.35), paintMat);
    chassis.position.y = 0.50;
    const cabin = makeMesh(getBoxGeom("car_cab", 1.58, 0.56, 2.25), paintMat);
    cabin.position.set(0, 1.04, -0.15);
    const glass = makeMesh(getBoxGeom("car_gls", 1.60, 0.44, 2.15), mats.carGlass, false, false);
    glass.position.set(0, 1.03, -0.15);
    g.add(chassis, cabin, glass);

    for (const wx of [-0.84, 0.84]) {
      for (const wz of [-1.35, 1.35]) {
        const w = makeMesh(getCylGeom("car_wh", 0.31, 0.31, 0.20, 12), mats.tireRubber);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.31, wz);
        g.add(w);
      }
    }
    parent.add(g);
    return g;
  }

  /**
   * Sepeda Motor Parkir Basement
   */
  function addParkedMoto(parent, x, y, z, rotY, paintMat, mats) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const body = makeMesh(getBoxGeom("mt_body", 0.38, 0.46, 1.35), paintMat);
    body.position.set(0, 0.56, 0);
    const seat = makeMesh(getBoxGeom("mt_seat", 0.30, 0.12, 0.65), mats.chairDark);
    seat.position.set(0, 0.80, -0.15);
    const bar = makeMesh(getBoxGeom("mt_bar", 0.62, 0.06, 0.08), mats.metalDark, false, false);
    bar.position.set(0, 0.98, 0.46);
    for (const wz of [-0.52, 0.52]) {
      const w = makeMesh(getCylGeom("mt_wh", 0.24, 0.24, 0.10, 10), mats.tireRubber);
      w.rotation.z = Math.PI / 2;
      w.position.set(0, 0.24, wz);
      g.add(w);
    }
    g.add(body, seat, bar);
    parent.add(g);
    return g;
  }

  /**
   * Membuat label ruangan 3D (Sprite crisp) & menyimpannya di daftar ruangan lantai
   */
  function addRoomLabel(labelGroup, roomRegistry, floorKey, name, x, y, z, camOffset = [12, 11, 14]) {
    const D = window.BPS3D.Dimensions;
    const meta = D ? D.getRoomMetaByName(name) : null;
    let effX = x, effY = y, effZ = z;
    if (meta && D) {
      const box = D.getRoomBox(meta.id);
      if (box) {
        effX = (box.x0 + box.x1) * 0.5;
        effZ = (box.z0 + box.z1) * 0.5;
        const baseY = floorKey === "basement" ? 0.05 : floorKey === "lantai1" ? 2.25 : 6.40;
        effY = baseY + box.h + 0.42;
      }
    }
    roomRegistry.push({
      id: meta ? meta.id : null,
      floor: floorKey,
      name,
      target: [effX, effY, effZ],
      camOffset
    });

    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 112;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.72)";
    ctx.lineWidth = 4;
    const r = 20;
    ctx.beginPath();
    ctx.moveTo(r, 8); ctx.lineTo(504 - r, 8);
    ctx.quadraticCurveTo(504, 8, 504, 8 + r);
    ctx.lineTo(504, 104 - r);
    ctx.quadraticCurveTo(504, 104, 504 - r, 104);
    ctx.lineTo(r, 104);
    ctx.quadraticCurveTo(8, 104, 8, 104 - r);
    ctx.lineTo(8, 8 + r);
    ctx.quadraticCurveTo(8, 8, r, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 28px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(name, 256, 56, 468);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(effX, effY, effZ);
    sprite.scale.set(4.2, 0.92, 1);
    sprite.renderOrder = 20;
    sprite.userData = { roomName: name, roomId: meta ? meta.id : null, floor: floorKey };
    labelGroup.add(sprite);
    return sprite;
  }

  function getRoomHeight(roomId, fallbackH) {
    const D = window.BPS3D.Dimensions;
    const box = D ? D.getRoomBox(roomId) : null;
    return box ? box.h : fallbackH;
  }

  function getEffectiveCorridorX2(defaultX = 4.55) {
    const D = window.BPS3D.Dimensions;
    if (!D) return defaultX;
    const cw = D.getState().elements.corridorWidthL2;
    return Number.isFinite(cw) ? 2.50 + cw : defaultX;
  }

  /**
   * Wrapper Parametrik Ruangan: memetakan koordinat dasar ruang -> ukuran target real-time
   * tanpa mengubah proporsi kursi/perlengkapan & mencegah pintu/dinding bertabrakan.
   */
  function beginRoom(floorGroup, roomId, baseFloorY = 0) {
    const D = window.BPS3D.Dimensions;
    const box = D ? D.getRoomBox(roomId) : null;
    const el = D ? D.getState().elements : { wallThickness: 0.14, singleDoorWidth: 1.0, doubleDoorWidth: 1.5, doorHeight: 2.15 };

    if (!box) {
      return {
        group: floorGroup,
        mx: (x) => x,
        mz: (z) => z,
        sx: 1,
        sz: 1,
        h: (origH) => origH,
        t: (origT) => origT,
        box: null,
        addFloorZone, addWall, addDoorWall, addGlassPartition, addChair,
        addSingleDesk, addWorkstationCluster, addExecDesk, addMeetingTable,
        addSofa, addCoffeeTable, addCabinet, addLockerCabinet9, addDrawerCabinet3,
        addWaterDispenser, addRack, addServerRack, addWallAC, addWallTV,
        addToiletFixture, addSinkCounter, addUrinal, addStaircase,
        addIndoorPlant, addParkedCar, addParkedMoto, makeMesh
      };
    }

    const sub = new THREE.Group();
    sub.name = `Room_${roomId}`;
    sub.userData.roomId = roomId;
    floorGroup.add(sub);

    const { bx0, bx1, bz0, bz1, bh } = box.def;
    const { x0: tx0, x1: tx1, z0: tz0, z1: tz1, h: th } = box;
    const bw = Math.max(0.01, bx1 - bx0);
    const bl = Math.max(0.01, bz1 - bz0);
    const scaleX = (tx1 - tx0) / bw;
    const scaleZ = (tz1 - tz0) / bl;

    const mx = (x) => tx0 + ((x - bx0) / bw) * (tx1 - tx0);
    const mz = (z) => tz0 + ((z - bz0) / bl) * (tz1 - tz0);
    const mapH = (origH) => (Math.abs(origH - bh) < 0.12 ? th : Math.min(origH, Math.max(0.18, th - 0.04)));
    const mapT = (origT) => (origT >= 0.095 && origT <= 0.20 ? el.wallThickness : origT);
    const fitAlongRot = (rotY, w, d) => {
      const horiz = Math.abs(Math.cos(rotY)) > 0.7;
      const sxF = horiz ? scaleX : scaleZ;
      const szF = horiz ? scaleZ : scaleX;
      return [
        w * THREE.MathUtils.clamp(sxF, 0.55, 1.15),
        d * THREE.MathUtils.clamp(szF, 0.70, 1.10)
      ];
    };

    return {
      group: sub,
      mx,
      mz,
      sx: scaleX,
      sz: scaleZ,
      h: mapH,
      t: mapT,
      box,
      makeMesh,
      addFloorZone: (_p, fx0, fx1, fz0, fz1, yTop, mat, thick = 0.025) =>
        addFloorZone(sub, mx(fx0), mx(fx1), mz(fz0), mz(fz1), yTop, mat, thick),
      addWall: (_p, wx0, wz0, wx1, wz1, yBot, wh, wt, mat) => {
        const wy = yBot - baseFloorY > 0.2 ? Math.min(yBot, baseFloorY + th - 0.15) : yBot;
        const nH = Math.abs(wh - bh) < 0.12 ? th : Math.min(wh, Math.max(0.18, th - (wy - baseFloorY)));
        return addWall(sub, mx(wx0), mz(wz0), mx(wx1), mz(wz1), wy, nH, mapT(wt), mat);
      },
      addDoorWall: (_p, wx0, wz0, wx1, wz1, yBot, wh, wt, wallMat, doors, mats) => {
        const nx0 = mx(wx0), nz0 = mz(wz0), nx1 = mx(wx1), nz1 = mz(wz1);
        const origLen = Math.hypot(wx1 - wx0, wz1 - wz0);
        const newLen = Math.hypot(nx1 - nx0, nz1 - nz0);
        const actualH = mapH(wh);
        const mappedDoors = (doors || []).map((dr) => {
          const ratio = origLen > 0.05 ? dr.dist / origLen : 0.5;
          const prefW = dr.isDouble ? el.doubleDoorWidth : (dr.width >= 0.84 ? el.singleDoorWidth : dr.width);
          const safeW = Math.min(prefW, Math.max(0.45, newLen - 0.22));
          const prefH = dr.doorHeight >= 2.0 ? el.doorHeight : dr.doorHeight;
          const safeH = Math.min(prefH, Math.max(1.20, actualH - 0.08));
          return Object.assign({}, dr, {
            dist: THREE.MathUtils.clamp(ratio * newLen, safeW * 0.5 + 0.06, Math.max(safeW * 0.5 + 0.06, newLen - safeW * 0.5 - 0.06)),
            width: safeW,
            doorHeight: safeH
          });
        });
        return addDoorWall(sub, nx0, nz0, nx1, nz1, yBot, actualH, mapT(wt), wallMat, mappedDoors, mats);
      },
      addGlassPartition: (_p, gx0, gz0, gx1, gz1, yBot, gh, dadoH, mats) =>
        addGlassPartition(sub, mx(gx0), mz(gz0), mx(gx1), mz(gz1), yBot, Math.min(gh, Math.max(0.5, th - (yBot - baseFloorY))), dadoH, mats),
      addChair: (_p, x, y, z, rotY, seatMat, mats, scale = 1.0) =>
        addChair(sub, mx(x), y, mz(z), rotY, seatMat, mats, scale),
      addSingleDesk: (_p, x, y, z, rotY, w, d, mats, opts = {}) => {
        const [nw, nd] = fitAlongRot(rotY, w, d);
        return addSingleDesk(sub, mx(x), y, mz(z), rotY, Math.max(0.55, nw), Math.max(0.42, nd), mats, opts);
      },
      addWorkstationCluster: (_p, cx, y, cz, rotY, pairsCount, mats, opts = {}) => {
        const horiz = Math.abs(Math.cos(rotY)) > 0.7;
        const uScale = THREE.MathUtils.clamp(horiz ? scaleX : scaleZ, 0.72, 1.12);
        const dScale = THREE.MathUtils.clamp(horiz ? scaleZ : scaleX, 0.76, 1.10);
        const scaledOpts = Object.assign({}, opts, {
          unitW: (opts.unitW || 1.15) * uScale,
          depthOne: (opts.depthOne || 0.65) * dScale
        });
        return addWorkstationCluster(sub, mx(cx), y, mz(cz), rotY, pairsCount, mats, scaledOpts);
      },
      addExecDesk: (_p, x, y, z, rotY, mats) =>
        addExecDesk(sub, mx(x), y, mz(z), rotY, mats),
      addMeetingTable: (_p, x, y, z, rotY, w, d, chairsLong, chairsEnd, mats, chairMat) => {
        const [nw, nd] = fitAlongRot(rotY, w, d);
        return addMeetingTable(sub, mx(x), y, mz(z), rotY, nw, nd, chairsLong, chairsEnd, mats, chairMat);
      },
      addSofa: (_p, x, y, z, rotY, w, d, sofaMat, mats) => {
        const [nw] = fitAlongRot(rotY, w, d);
        return addSofa(sub, mx(x), y, mz(z), rotY, Math.max(0.68, nw), d, sofaMat, mats);
      },
      addCoffeeTable: (_p, x, y, z, rotY, w, d, mats) =>
        addCoffeeTable(sub, mx(x), y, mz(z), rotY, w, d, mats),
      addCabinet: (_p, x, y, z, rotY, w, h, d, mat, mats) => {
        const [nw] = w >= 1.5 ? fitAlongRot(rotY, w, d) : [w];
        return addCabinet(sub, mx(x), y, mz(z), rotY, nw, Math.min(h, Math.max(0.3, th - 0.12)), d, mat, mats);
      },
      addLockerCabinet9: (_p, x, y, z, rotY, mats, w = 1.38, h = 1.50, d = 0.45) =>
        addLockerCabinet9(sub, mx(x), y, mz(z), rotY, mats, w, Math.min(h, Math.max(0.9, th - 0.15)), d),
      addDrawerCabinet3: (_p, x, y, z, rotY, mats, w = 1.44, h = 0.86, d = 0.46) =>
        addDrawerCabinet3(sub, mx(x), y, mz(z), rotY, mats, w, h, d),
      addWaterDispenser: (_p, x, y, z, mats) =>
        addWaterDispenser(sub, mx(x), y, mz(z), mats),
      addRack: (_p, x, y, z, rotY, w, h, d, shelves, mats) => {
        const [nw] = fitAlongRot(rotY, w, d);
        return addRack(sub, mx(x), y, mz(z), rotY, Math.max(1.2, nw), Math.min(h, Math.max(0.9, th - 0.12)), d, shelves, mats);
      },
      addServerRack: (_p, x, y, z, rotY, mats) =>
        addServerRack(sub, mx(x), y, mz(z), rotY, mats),
      addWallAC: (_p, x, ay, z, rotY, mats) => {
        const cy = baseFloorY + Math.min(ay - baseFloorY, Math.max(1.2, th - 0.32));
        return addWallAC(sub, mx(x), cy, mz(z), rotY, mats);
      },
      addWallTV: (_p, x, ty, z, rotY, w, h, mats, screenMat) => {
        const [nw] = fitAlongRot(rotY, w, 0.1);
        const cy = baseFloorY + Math.min(ty - baseFloorY, Math.max(1.1, th - h * 0.5 - 0.15));
        return addWallTV(sub, mx(x), cy, mz(z), rotY, Math.max(0.9, nw), Math.min(h, th - 0.5), mats, screenMat);
      },
      addToiletFixture: (_p, x, y, z, rotY, mats) =>
        addToiletFixture(sub, mx(x), y, mz(z), rotY, mats),
      addSinkCounter: (_p, x, y, z, rotY, count, mats) =>
        addSinkCounter(sub, mx(x), y, mz(z), rotY, count, mats),
      addUrinal: (_p, x, y, z, rotY, mats) =>
        addUrinal(sub, mx(x), y, mz(z), rotY, mats),
      addStaircase: (_p, cx, sCoord, eCoord, yBot, yTop, width, numSteps, mats, dual, axis, fixedCoord) =>
        addStaircase(
          sub,
          axis === "x" ? cx : mx(cx),
          axis === "x" ? mx(sCoord) : mz(sCoord),
          axis === "x" ? mx(eCoord) : mz(eCoord),
          yBot, yTop, width, numSteps, mats, dual, axis,
          fixedCoord != null ? mz(fixedCoord) : null
        ),
      addIndoorPlant: (_p, x, y, z, scale, mats) =>
        addIndoorPlant(sub, mx(x), y, mz(z), scale, mats),
      addParkedCar: (_p, x, y, z, rotY, paintMat, mats, scale) =>
        addParkedCar(sub, mx(x), y, mz(z), rotY, paintMat, mats, scale),
      addParkedMoto: (_p, x, y, z, rotY, paintMat, mats) =>
        addParkedMoto(sub, mx(x), y, mz(z), rotY, paintMat, mats)
    };
  }

  return {
    getRoomHeight,
    getEffectiveCorridorX2,
    beginRoom,
    makeMesh,
    addFloorZone,
    addWall,
    addDoorWall,
    addGlassPartition,
    addChair,
    addSingleDesk,
    addWorkstationCluster,
    addExecDesk,
    addMeetingTable,
    addSofa,
    addCoffeeTable,
    addCabinet,
    addLockerCabinet9,
    addDrawerCabinet3,
    addWaterDispenser,
    addRack,
    addServerRack,
    addWallAC,
    addWallTV,
    addToiletFixture,
    addSinkCounter,
    addUrinal,
    addStaircase,
    addIndoorPlant,
    addParkedCar,
    addParkedMoto,
    addRoomLabel
  };
})();
