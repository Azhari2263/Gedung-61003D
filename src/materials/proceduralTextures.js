/**
 * Generator Tekstur Prosedural Kanvas Resolusi Tinggi
 * Merekonstruksi ornamen Dayak, logo BPS, krawangan, motif chevron, batu alam, genteng,
 * perkerasan beton/aspal, air terjun tugu, dan dedaunan tropis bertekstur realistis.
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.Textures = (function () {
  const cache = {};

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return [c, c.getContext("2d")];
  }

  function toTex(canvas, opts = {}) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = opts.linear ? THREE.LinearEncoding : THREE.sRGBEncoding;
    tex.wrapS = opts.repeatX ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = opts.repeatY ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    if (opts.repeat) {
      tex.repeat.set(opts.repeat[0], opts.repeat[1]);
    }
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }

  function drawBPSLogo(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    ctx.strokeStyle = "#dc6a18";
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.arc(10, -2, 68, -Math.PI * 0.65, Math.PI * 0.12);
    ctx.stroke();

    ctx.strokeStyle = "#0e7eb9";
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.arc(-8, 6, 70, Math.PI * 0.35, Math.PI * 1.15);
    ctx.stroke();

    ctx.fillStyle = "#0e7eb9";
    ctx.beginPath();
    ctx.moveTo(-48, -56);
    ctx.lineTo(-18, -56);
    ctx.lineTo(-22, -16);
    ctx.lineTo(2, -16);
    ctx.lineTo(-4, 24);
    ctx.quadraticCurveTo(-8, 44, -36, 44);
    ctx.lineTo(-44, 44);
    ctx.quadraticCurveTo(-24, 34, -22, 16);
    ctx.lineTo(-20, 4);
    ctx.lineTo(-46, 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#dc6a18";
    ctx.beginPath();
    ctx.moveTo(10, -56);
    ctx.lineTo(44, -56);
    ctx.lineTo(38, -32);
    ctx.lineTo(20, -32);
    ctx.lineTo(18, -14);
    ctx.lineTo(48, -14);
    ctx.lineTo(42, 24);
    ctx.lineTo(16, 24);
    ctx.lineTo(22, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#379c3f";
    ctx.beginPath();
    ctx.moveTo(-8, 6);
    ctx.lineTo(14, 6);
    ctx.lineTo(10, 32);
    ctx.lineTo(-14, 32);
    ctx.lineTo(-18, 66);
    ctx.lineTo(-40, 66);
    ctx.lineTo(-30, 18);
    ctx.lineTo(-10, 18);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function getGableLogoTexture() {
    if (cache.gableLogo) return cache.gableLogo;
    const [c, ctx] = makeCanvas(1024, 640);
    ctx.clearRect(0, 0, 1024, 640);

    drawBPSLogo(ctx, 512, 270, 2.48);

    ctx.shadowColor = "rgba(0,0,0,0.22)";
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = "#0f6ca8";
    ctx.font = "bold 50px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("BADAN PUSAT STATISTIK", 512, 522);

    cache.gableLogo = toTex(c);
    return cache.gableLogo;
  }

  function getMonumentTexture() {
    if (cache.monument) return cache.monument;
    const [c, ctx] = makeCanvas(2048, 560);
    ctx.fillStyle = "#262421";
    ctx.fillRect(0, 0, 2048, 560);

    // Panel prasasti timbul di bagian tengah tugu
    const grad = ctx.createLinearGradient(0, 44, 0, 464);
    grad.addColorStop(0, "#3b3935");
    grad.addColorStop(1, "#2f2d2a");
    ctx.fillStyle = grad;
    ctx.fillRect(112, 44, 1824, 416);
    ctx.strokeStyle = "#524e48";
    ctx.lineWidth = 4;
    ctx.strokeRect(112, 44, 1824, 416);

    drawBPSLogo(ctx, 1024, 118, 0.72);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 4;

    ctx.fillStyle = "#eef0f2";
    ctx.font = "italic bold 72px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("BADAN PUSAT STATISTIK", 1024, 232);
    ctx.font = "italic bold 68px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("PROVINSI KALIMANTAN BARAT", 1024, 316);

    ctx.shadowBlur = 3;
    ctx.fillStyle = "#d8dbde";
    ctx.font = "italic 32px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("Jl. Sutan Syahrir No. 24/42 Pontianak 78116", 1024, 392);

    cache.monument = toTex(c);
    return cache.monument;
  }

  /**
   * Listplank Ukiran Dayak Berkontras Tinggi + Bump Map Timbul
   */
  function getDayakListplankMaps() {
    if (cache.listplank) return cache.listplank;
    const [colC, colCtx] = makeCanvas(1024, 224);
    const [bmpC, bmpCtx] = makeCanvas(1024, 224);

    // Frame luar putih terang, dasar ceruk abu gelap
    colCtx.fillStyle = "#dcdee0";
    colCtx.fillRect(0, 0, 1024, 224);
    colCtx.fillStyle = "#4d5054";
    colCtx.fillRect(0, 28, 1024, 168);

    bmpCtx.fillStyle = "#e0e0e0";
    bmpCtx.fillRect(0, 0, 1024, 224);
    bmpCtx.fillStyle = "#303030";
    bmpCtx.fillRect(0, 28, 1024, 168);

    const drawMotifs = (ctx, strokeCol, fillCol) => {
      ctx.strokeStyle = strokeCol;
      ctx.fillStyle = fillCol;
      ctx.lineCap = "round";
      const step = 128;
      for (let x = 0; x < 1024; x += step) {
        const cx = x + step * 0.5;
        const cy = 112;
        for (const dir of [-1, 1]) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(dir, 1);

          ctx.lineWidth = 11;
          ctx.beginPath();
          ctx.moveTo(4, -52);
          ctx.bezierCurveTo(42, -52, 56, -16, 36, 12);
          ctx.bezierCurveTo(24, 28, 8, 20, 15, 2);
          ctx.bezierCurveTo(20, -9, 30, -4, 25, 7);
          ctx.stroke();

          ctx.lineWidth = 8.5;
          ctx.beginPath();
          ctx.moveTo(6, 52);
          ctx.bezierCurveTo(48, 48, 60, 20, 48, -14);
          ctx.stroke();

          ctx.beginPath();
          ctx.ellipse(44, -36, 12, 6, -0.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.ellipse(38, 38, 10, 5, 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // Perisai Dayak tengah
        ctx.beginPath();
        ctx.moveTo(cx, 50);
        ctx.lineTo(cx + 13, 112);
        ctx.lineTo(cx, 174);
        ctx.lineTo(cx - 13, 112);
        ctx.closePath();
        ctx.fill();
      }
    };

    drawMotifs(colCtx, "#eceeef", "#eceeef");
    drawMotifs(bmpCtx, "#f0f0f0", "#f0f0f0");

    cache.listplank = {
      map: toTex(colC, { repeatX: true, repeat: [3.5, 1] }),
      bumpMap: toTex(bmpC, { repeatX: true, repeat: [3.5, 1], linear: true })
    };
    return cache.listplank;
  }

  /**
   * Krawangan Putih Geometris Dayak (Lantai 2 segitiga & Lantai 3 fasad depan)
   */
  function getKerawangMaps() {
    if (cache.kerawang) return cache.kerawang;
    const sz = 256;
    const [colC, colCtx] = makeCanvas(sz, sz);
    const [alpC, alpCtx] = makeCanvas(sz, sz);

    colCtx.fillStyle = "#e6e7e4";
    colCtx.fillRect(0, 0, sz, sz);
    alpCtx.fillStyle = "#ffffff";
    alpCtx.fillRect(0, 0, sz, sz);

    function punchHole(drawFn) {
      alpCtx.fillStyle = "#000000";
      drawFn(alpCtx);
      colCtx.fillStyle = "#aeb2b5";
      drawFn(colCtx);
    }

    const cells = 2;
    const step = sz / cells;
    for (let gy = 0; gy < cells; gy++) {
      for (let gx = 0; gx < cells; gx++) {
        const cx = (gx + 0.5) * step;
        const cy = (gy + 0.5) * step;
        const d = step * 0.25;
        const r = step * 0.145;
        for (const [ox, oy] of [[-d, -d], [d, -d], [-d, d], [d, d]]) {
          punchHole((ctx) => {
            ctx.beginPath();
            ctx.moveTo(cx + ox, cy + oy - r);
            ctx.lineTo(cx + ox + r, cy + oy);
            ctx.lineTo(cx + ox, cy + oy + r);
            ctx.lineTo(cx + ox - r, cy + oy);
            ctx.closePath();
            ctx.fill();
          });
        }
        const rMid = step * 0.115;
        punchHole((ctx) => {
          ctx.beginPath();
          ctx.moveTo(cx, cy - rMid);
          ctx.lineTo(cx + rMid, cy);
          ctx.lineTo(cx, cy + rMid);
          ctx.lineTo(cx - rMid, cy);
          ctx.closePath();
          ctx.fill();
        });
        const rEdge = step * 0.085;
        for (const [ox, oy] of [
          [0, -step * 0.48], [0, step * 0.48],
          [-step * 0.48, 0], [step * 0.48, 0]
        ]) {
          punchHole((ctx) => {
            ctx.beginPath();
            ctx.arc(cx + ox, cy + oy, rEdge, 0, Math.PI * 2);
            ctx.fill();
          });
        }
      }
    }

    cache.kerawang = {
      map: toTex(colC, { repeatX: true, repeatY: true }),
      alphaMap: toTex(alpC, { repeatX: true, repeatY: true, linear: true })
    };
    return cache.kerawang;
  }

  /**
   * Panel Krawangan Vertikal Berfiligri Rapat pada Granit Hitam Lantai 1 (512x1024)
   */
  function getCarvedDoorPanelMaps() {
    if (cache.carvedPanel) return cache.carvedPanel;
    const [colC, colCtx] = makeCanvas(512, 1024);
    const [alpC, alpCtx] = makeCanvas(512, 1024);

    colCtx.fillStyle = "#e6e8e6";
    colCtx.fillRect(0, 0, 512, 1024);

    alpCtx.fillStyle = "#000000";
    alpCtx.fillRect(0, 0, 512, 1024);

    // Bingkai luar & jala filigri Dayak rapat
    alpCtx.strokeStyle = "#ffffff";
    alpCtx.lineWidth = 22;
    alpCtx.strokeRect(11, 11, 490, 1002);

    const rows = 10;
    const rowH = 980 / rows;
    for (let r = 0; r < rows; r++) {
      const cy = 22 + (r + 0.5) * rowH;
      for (const dir of [-1, 1]) {
        alpCtx.save();
        alpCtx.translate(256, cy);
        alpCtx.scale(dir, 1);

        // Sulur besar melengkung
        alpCtx.lineWidth = 10;
        alpCtx.beginPath();
        alpCtx.moveTo(0, -rowH * 0.42);
        alpCtx.bezierCurveTo(105, -rowH * 0.44, 175, -8, 92, rowH * 0.25);
        alpCtx.bezierCurveTo(42, rowH * 0.40, 18, 14, 58, 0);
        alpCtx.stroke();

        // Sulur luar & daun kecil rapat
        alpCtx.lineWidth = 7;
        alpCtx.beginPath();
        alpCtx.moveTo(120, -rowH * 0.28);
        alpCtx.bezierCurveTo(215, -rowH * 0.32, 222, rowH * 0.24, 130, rowH * 0.36);
        alpCtx.stroke();

        alpCtx.fillStyle = "#ffffff";
        for (const [lx, ly, lr] of [[75, -24, 11], [162, -16, 12], [185, 18, 10], [95, 28, 9]]) {
          alpCtx.beginPath();
          alpCtx.ellipse(lx, ly, lr * 1.4, lr * 0.75, 0.4, 0, Math.PI * 2);
          alpCtx.fill();
        }
        alpCtx.restore();
      }
      // Ornamen perisai berlian di sumbu tengah
      alpCtx.fillStyle = "#ffffff";
      alpCtx.beginPath();
      alpCtx.moveTo(256, cy - 26);
      alpCtx.lineTo(286, cy);
      alpCtx.lineTo(256, cy + 26);
      alpCtx.lineTo(226, cy);
      alpCtx.closePath();
      alpCtx.fill();
    }

    cache.carvedPanel = {
      map: toTex(colC),
      alphaMap: toTex(alpC, { linear: true })
    };
    return cache.carvedPanel;
  }

  /**
   * Motif Chevron / Zigzag Lantai 3 (Corak Insang Kalimantan Barat)
   */
  function getChevronTexture() {
    if (cache.chevron) return cache.chevron;
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = "#888c90";
    ctx.fillRect(0, 0, 256, 256);

    const cols = 4;
    const rows = 4;
    const cw = 256 / cols;
    const rh = 256 / rows;

    for (let r = -1; r <= rows; r++) {
      const yBase = r * rh;
      ctx.fillStyle = "#4d5257";
      ctx.beginPath();
      for (let i = 0; i <= cols; i++) {
        const x = i * cw;
        ctx.lineTo(x, yBase);
        ctx.lineTo(x + cw * 0.5, yBase + rh * 0.55);
      }
      for (let i = cols; i >= 0; i--) {
        const x = i * cw;
        ctx.lineTo(x + cw * 0.5, yBase + rh * 0.86);
        ctx.lineTo(x, yBase + rh * 0.31);
      }
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#9da1a6";
      ctx.beginPath();
      for (let i = 0; i <= cols; i++) {
        const x = i * cw;
        ctx.lineTo(x, yBase + rh * 0.35);
        ctx.lineTo(x + cw * 0.5, yBase + rh * 0.90);
      }
      for (let i = cols; i >= 0; i--) {
        const x = i * cw;
        ctx.lineTo(x + cw * 0.5, yBase + rh * 1.04);
        ctx.lineTo(x, yBase + rh * 0.49);
      }
      ctx.closePath();
      ctx.fill();
    }

    cache.chevron = toTex(c, { repeatX: true, repeatY: true });
    return cache.chevron;
  }

  function getBlackGraniteTexture() {
    if (cache.granite) return cache.granite;
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = "#171514";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 750; i++) {
      const x = (i * 73) % 256;
      const y = (i * 139) % 256;
      const r = 3 + (i % 14);
      ctx.fillStyle = i % 3 === 0 ? "rgba(64,57,50,0.24)" : "rgba(8,8,8,0.34)";
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.55, (i % 7) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(6,6,6,0.55)";
    ctx.lineWidth = 2;
    for (let k = 64; k < 256; k += 64) {
      ctx.beginPath(); ctx.moveTo(0, k); ctx.lineTo(256, k); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k, 256); ctx.stroke();
    }
    cache.granite = toTex(c, { repeatX: true, repeatY: true });
    return cache.granite;
  }

  /**
   * Genteng Aspal Pasir Hitam 512x512 Detail Tinggi
   */
  function getRoofShingleMaps() {
    if (cache.shingle) return cache.shingle;
    const [colC, colCtx] = makeCanvas(512, 512);
    const [bmpC, bmpCtx] = makeCanvas(512, 512);

    colCtx.fillStyle = "#1b1d20";
    colCtx.fillRect(0, 0, 512, 512);
    bmpCtx.fillStyle = "#787878";
    bmpCtx.fillRect(0, 0, 512, 512);

    const rows = 12;
    const rowH = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const off = (r % 2) * 32;
      for (let x = -64 + off; x < 512; x += 64) {
        const shade = 22 + ((r * 7 + x) % 14);
        colCtx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
        colCtx.fillRect(x + 2, y + 2, 60, rowH - 4);
        const bVal = 110 + ((r * 13 + x) % 40);
        bmpCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
        bmpCtx.fillRect(x + 2, y + 2, 60, rowH - 4);
      }
      // Garis bayangan sambungan genteng
      colCtx.fillStyle = "#101214";
      colCtx.fillRect(0, y, 512, 4);
      bmpCtx.fillStyle = "#222222";
      bmpCtx.fillRect(0, y, 512, 4);
    }

    for (let i = 0; i < 12000; i++) {
      const x = (i * 53) % 512;
      const y = (i * 97) % 512;
      const v = 18 + (i % 52);
      colCtx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
      colCtx.fillRect(x, y, 2, 2);
      const bv = 80 + (i % 150);
      bmpCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bmpCtx.fillRect(x, y, 2, 2);
    }

    cache.shingle = {
      map: toTex(colC, { repeatX: true, repeatY: true, repeat: [6, 6] }),
      bumpMap: toTex(bmpC, { repeatX: true, repeatY: true, repeat: [6, 6], linear: true })
    };
    return cache.shingle;
  }

  /**
   * Mikro-tekstur Plester Beton & Fasad Arsitektural
   */
  function getStuccoBumpMap() {
    if (cache.stuccoBump) return cache.stuccoBump;
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5000; i++) {
      const x = (i * 89) % 256;
      const y = (i * 173) % 256;
      const v = 104 + (i % 48);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
    cache.stuccoBump = toTex(c, { repeatX: true, repeatY: true, repeat: [4, 4], linear: true });
    return cache.stuccoBump;
  }

  /**
   * Perkerasan Halaman Beton (Garis Nat Blok + Grain)
   */
  function getCourtyardPavingMaps() {
    if (cache.courtyard) return cache.courtyard;
    const [colC, colCtx] = makeCanvas(512, 512);
    const [bmpC, bmpCtx] = makeCanvas(512, 512);

    colCtx.fillStyle = "#8d9195";
    colCtx.fillRect(0, 0, 512, 512);
    bmpCtx.fillStyle = "#909090";
    bmpCtx.fillRect(0, 0, 512, 512);

    // Variasi slab beton lembut
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 128) {
        const d = ((x / 128 + y / 128) % 2) * 4;
        colCtx.fillStyle = `rgb(${139 + d},${143 + d},${147 + d})`;
        colCtx.fillRect(x + 2, y + 2, 124, 124);
      }
    }
    // Nat beton halus
    colCtx.strokeStyle = "rgba(65,68,72,0.45)";
    colCtx.lineWidth = 3;
    bmpCtx.strokeStyle = "#353535";
    bmpCtx.lineWidth = 4;
    for (let k = 0; k <= 512; k += 128) {
      colCtx.beginPath(); colCtx.moveTo(0, k); colCtx.lineTo(512, k); colCtx.stroke();
      colCtx.beginPath(); colCtx.moveTo(k, 0); colCtx.lineTo(k, 512); colCtx.stroke();
      bmpCtx.beginPath(); bmpCtx.moveTo(0, k); bmpCtx.lineTo(512, k); bmpCtx.stroke();
      bmpCtx.beginPath(); bmpCtx.moveTo(k, 0); bmpCtx.lineTo(k, 512); bmpCtx.stroke();
    }
    for (let i = 0; i < 6000; i++) {
      const x = (i * 61) % 512;
      const y = (i * 149) % 512;
      const v = 124 + (i % 34);
      colCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      colCtx.fillRect(x, y, 2, 2);
    }

    cache.courtyard = {
      map: toTex(colC, { repeatX: true, repeatY: true, repeat: [10, 10] }),
      bumpMap: toTex(bmpC, { repeatX: true, repeatY: true, repeat: [10, 10], linear: true })
    };
    return cache.courtyard;
  }

  /**
   * Aspal Jalan Berbutir Halus
   */
  function getAsphaltMaps() {
    if (cache.asphalt) return cache.asphalt;
    const [colC, colCtx] = makeCanvas(256, 256);
    const [bmpC, bmpCtx] = makeCanvas(256, 256);
    colCtx.fillStyle = "#3a3d42";
    colCtx.fillRect(0, 0, 256, 256);
    bmpCtx.fillStyle = "#808080";
    bmpCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 7000; i++) {
      const x = (i * 47) % 256;
      const y = (i * 113) % 256;
      const v = 42 + (i % 34);
      colCtx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
      colCtx.fillRect(x, y, 2, 2);
      const b = 95 + (i % 70);
      bmpCtx.fillStyle = `rgb(${b},${b},${b})`;
      bmpCtx.fillRect(x, y, 2, 2);
    }
    cache.asphalt = {
      map: toTex(colC, { repeatX: true, repeatY: true, repeat: [8, 8] }),
      bumpMap: toTex(bmpC, { repeatX: true, repeatY: true, repeat: [8, 8], linear: true })
    };
    return cache.asphalt;
  }

  /**
   * Kaca Curtain Wall Lantai 2 dengan garis horizontal interior samar
   */
  function getBandedGlassTexture() {
    if (cache.bandedGlass) return cache.bandedGlass;
    const [c, ctx] = makeCanvas(256, 256);
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, "#104950");
    grad.addColorStop(0.5, "#1a6870");
    grad.addColorStop(1, "#0d3940");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 24) {
      ctx.fillStyle = (y / 24) % 2 === 0 ? "rgba(65,170,175,0.22)" : "rgba(5,22,28,0.28)";
      ctx.fillRect(0, y, 256, 12);
    }
    for (let x = 0; x < 256; x += 64) {
      ctx.fillStyle = "rgba(180,225,235,0.24)";
      ctx.fillRect(x, 0, 2, 256);
    }
    cache.bandedGlass = toTex(c, { repeatX: true, repeatY: true });
    return cache.bandedGlass;
  }

  function getStackedStoneTexture() {
    if (cache.stone) return cache.stone;
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = "#5c4d3c";
    ctx.fillRect(0, 0, 256, 256);

    const palette = ["#8c765a", "#74614b", "#a28d70", "#61513e", "#826b50"];
    const rowH = 16;
    for (let row = 0; row < 16; row++) {
      let x = -((row * 27) % 40);
      let idx = row * 5;
      while (x < 256) {
        const w = 28 + ((idx * 19) % 38);
        ctx.fillStyle = palette[idx % palette.length];
        ctx.fillRect(x + 1, row * rowH + 1, w - 2, rowH - 2);
        x += w;
        idx++;
      }
    }
    cache.stone = toTex(c, { repeatX: true, repeatY: true, repeat: [2, 1] });
    return cache.stone;
  }

  function getACUnitTexture() {
    if (cache.acUnit) return cache.acUnit;
    const [c, ctx] = makeCanvas(128, 96);
    ctx.fillStyle = "#b8bcc0";
    ctx.fillRect(0, 0, 128, 96);
    ctx.strokeStyle = "#8a8e92";
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 124, 92);

    ctx.fillStyle = "#3a3d40";
    ctx.beginPath();
    ctx.arc(42, 48, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7a7e82";
    ctx.lineWidth = 2;
    for (let r = 8; r <= 24; r += 8) {
      ctx.beginPath();
      ctx.arc(42, 48, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(42, 48, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#a3a7ab";
    ctx.fillRect(82, 14, 34, 68);
    ctx.fillStyle = "#b53a2a";
    ctx.beginPath();
    ctx.arc(98, 28, 3, 0, Math.PI * 2);
    ctx.fill();

    cache.acUnit = toTex(c);
    return cache.acUnit;
  }

  /**
   * Pelepah Daun Palem Berbulu (Alpha Cutout Realistis)
   */
  function getPalmFrondMaps() {
    if (cache.palmFrond) return cache.palmFrond;
    const [colC, colCtx] = makeCanvas(512, 256);
    const [alpC, alpCtx] = makeCanvas(512, 256);

    colCtx.fillStyle = "#486e2b";
    colCtx.fillRect(0, 0, 512, 256);
    alpCtx.fillStyle = "#000000";
    alpCtx.fillRect(0, 0, 512, 256);

    // Tangkai tengah
    colCtx.fillStyle = "#6c8738";
    colCtx.fillRect(0, 124, 500, 8);
    alpCtx.fillStyle = "#ffffff";
    alpCtx.fillRect(0, 124, 500, 8);

    // 30 pasang anak daun palem menyirip
    const pairs = 30;
    for (let i = 1; i <= pairs; i++) {
      const t = i / pairs;
      const x = 16 + t * 480;
      const bladeLen = Math.sin(Math.pow(t, 0.72) * Math.PI) * 116 + 14;
      for (const side of [-1, 1]) {
        const shade = (i % 3 === 0) ? "#5a8235" : (i % 2 === 0 ? "#436b28" : "#4e762d");
        for (const [ctx, col] of [[colCtx, shade], [alpCtx, "#ffffff"]]) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(x - 4, 128);
          ctx.quadraticCurveTo(x + 28, 128 + side * bladeLen * 0.55, x + 52, 128 + side * bladeLen);
          ctx.quadraticCurveTo(x + 18, 128 + side * bladeLen * 0.62, x + 5, 128);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    cache.palmFrond = {
      map: toTex(colC),
      alphaMap: toTex(alpC, { linear: true })
    };
    return cache.palmFrond;
  }

  /**
   * Rumpun Dedaunan Tropis (Alpha Cutout untuk Semak, Topiari, & Bedeng Bunga)
   */
  function getTropicalLeafClusterMaps() {
    if (cache.leafCluster) return cache.leafCluster;
    const [colC, colCtx] = makeCanvas(256, 256);
    const [alpC, alpCtx] = makeCanvas(256, 256);

    colCtx.fillStyle = "#3b6127";
    colCtx.fillRect(0, 0, 256, 256);
    alpCtx.fillStyle = "#000000";
    alpCtx.fillRect(0, 0, 256, 256);

    const greens = ["#335723", "#416c2c", "#507d35", "#2d4e1f"];
    for (let i = 0; i < 42; i++) {
      const ang = (i * 2.39996); // sudut emas agar sebaran merata
      const rad = Math.sqrt(i / 42) * 86;
      const cx = 128 + Math.cos(ang) * rad;
      const cy = 132 + Math.sin(ang) * rad * 0.85;
      const rx = 24 + (i % 14);
      const ry = 13 + (i % 7);

      colCtx.save();
      colCtx.translate(cx, cy);
      colCtx.rotate(ang);
      colCtx.fillStyle = greens[i % greens.length];
      colCtx.beginPath();
      colCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      colCtx.fill();
      colCtx.restore();

      alpCtx.save();
      alpCtx.translate(cx, cy);
      alpCtx.rotate(ang);
      alpCtx.fillStyle = "#ffffff";
      alpCtx.beginPath();
      alpCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      alpCtx.fill();
      alpCtx.restore();
    }

    cache.leafCluster = {
      map: toTex(colC),
      alphaMap: toTex(alpC, { linear: true })
    };
    return cache.leafCluster;
  }

  /**
   * Tekstur Air Terjun Berbuih untuk 3 Pancuran Tugu Depan
   */
  function getWaterfallTexture() {
    if (cache.waterfall) return cache.waterfall;
    const [c, ctx] = makeCanvas(128, 128);
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, "#2c8ac4");
    grad.addColorStop(0.5, "#5eb8e8");
    grad.addColorStop(1, "#aee0fa");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 90; i++) {
      const x = (i * 17) % 128;
      const y = (i * 29) % 128;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.45)" : "rgba(20,90,140,0.3)";
      ctx.fillRect(x, y, 3, 18 + (i % 20));
    }
    cache.waterfall = toTex(c, { repeatX: true, repeatY: true });
    return cache.waterfall;
  }

  return {
    getGableLogoTexture,
    getMonumentTexture,
    getDayakListplankMaps,
    getKerawangMaps,
    getCarvedDoorPanelMaps,
    getChevronTexture,
    getBlackGraniteTexture,
    getRoofShingleMaps,
    getStuccoBumpMap,
    getCourtyardPavingMaps,
    getAsphaltMaps,
    getBandedGlassTexture,
    getStackedStoneTexture,
    getACUnitTexture,
    getPalmFrondMaps,
    getTropicalLeafClusterMaps,
    getWaterfallTexture
  };
})();
