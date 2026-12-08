/**
 * Pustaka Material & Tekstur Prosedural Interior Gedung BPS Provinsi Kalimantan Barat
 * Semua material interior terdaftar pada clipping plane dan tetap solid saat mode Transparan / X-Ray.
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.InteriorMaterials = (function () {
  let cache = null;

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return [c, c.getContext("2d")];
  }

  function makeTex(canvas, repeatX = 1, repeatY = 1) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  function buildTileTexture(baseHex, groutHex, cells = 4) {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    // Variasi halus keramik/granit
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.025)";
      ctx.fillRect((i * 53) % 256, (i * 97) % 256, 3, 3);
    }
    ctx.strokeStyle = groutHex;
    ctx.lineWidth = 2;
    const step = 256 / cells;
    for (let k = 0; k <= cells; k++) {
      const p = k * step;
      ctx.beginPath();
      ctx.moveTo(p, 0); ctx.lineTo(p, 256);
      ctx.moveTo(0, p); ctx.lineTo(256, p);
      ctx.stroke();
    }
    return makeTex(c, 4, 4);
  }

  function buildWoodTexture(baseHex, grainHex) {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = grainHex;
    ctx.lineWidth = 1.5;
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)";
      ctx.fillRect(0, y, 256, 32);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
      for (let g = 6; g < 28; g += 8) {
        ctx.beginPath();
        ctx.moveTo(0, y + g);
        ctx.bezierCurveTo(85, y + g - 2, 170, y + g + 2, 256, y + g);
        ctx.stroke();
      }
    }
    return makeTex(c, 3, 3);
  }

  function buildSajadahTexture() {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = "#196943";
    ctx.fillRect(0, 0, 256, 256);
    // Baris shaf sajadah
    ctx.strokeStyle = "#d9c27a";
    ctx.lineWidth = 4;
    for (let y = 16; y < 256; y += 64) {
      ctx.strokeRect(8, y, 240, 52);
      ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
      ctx.fillRect(16, y + 6, 224, 40);
    }
    return makeTex(c, 2, 2);
  }

  function buildVideotronTexture(titleText, subtitleText) {
    const [c, ctx] = makeCanvas(1024, 512);
    const grad = ctx.createLinearGradient(0, 0, 1024, 512);
    grad.addColorStop(0, "#0b2e4d");
    grad.addColorStop(0.55, "#114e82");
    grad.addColorStop(1, "#0d365c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Garis grafis statistik modern
    ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(60, 420);
    ctx.lineTo(220, 340);
    ctx.lineTo(410, 370);
    ctx.lineTo(620, 250);
    ctx.lineTo(840, 280);
    ctx.lineTo(980, 140);
    ctx.stroke();

    // Garis aksen warna identitas BPS (biru, oranye, hijau)
    ctx.fillStyle = "#0ea5e9"; ctx.fillRect(0, 0, 1024, 14);
    ctx.fillStyle = "#f97316"; ctx.fillRect(0, 14, 1024, 8);
    ctx.fillStyle = "#22c55e"; ctx.fillRect(0, 22, 1024, 6);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 52px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(titleText, 512, 220);

    ctx.fillStyle = "#bae6fd";
    ctx.font = "600 32px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(subtitleText, 512, 295);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function buildAcousticSlatTexture() {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = "#2a231d";
    ctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 16) {
      ctx.fillStyle = "#8a623c";
      ctx.fillRect(x + 2, 0, 10, 256);
    }
    return makeTex(c, 4, 2);
  }

  function init() {
    if (cache) return cache;
    const M = window.BPS3D.Materials;
    const reg = (mat) => M.register(mat, "interior");
    const std = (opts) => reg(new THREE.MeshStandardMaterial(opts));

    const tileCreamTex = buildTileTexture("#dfd4c2", "#c4b7a2", 4);
    const tileGreenTex = buildTileTexture("#b6d3b0", "#99b993", 4);
    const tileYellowTex = buildTileTexture("#e6cf8e", "#cab26f", 4);
    const tileBlueTex = buildTileTexture("#abc1d9", "#8ea7c2", 4);
    const tilePeachTex = buildTileTexture("#e5b89c", "#ca9c7e", 4);
    const tileToiletTex = buildTileTexture("#cedde9", "#aebfcb", 6);
    const woodFloorTex = buildWoodTexture("#cea978", "#b28b59");
    const woodDeckTex = buildWoodTexture("#8d6741", "#6c4c2d");
    const sajadahTex = buildSajadahTexture();
    const slatTex = buildAcousticSlatTexture();
    const videotronAulaTex = buildVideotronTexture("BADAN PUSAT STATISTIK", "PROVINSI KALIMANTAN BARAT");
    const videotronVconTex = buildVideotronTexture("RUANG RAPAT KEPALA", "BPS PROVINSI KALIMANTAN BARAT");

    cache = {
      // Dinding & Partisi
      wallPlaster: std({ color: 0xedeff2, roughness: 0.88, metalness: 0.02 }),
      wallPlasterSoft: std({ color: 0xe2e5e9, roughness: 0.88, metalness: 0.02 }),
      wallAccentOrange: std({ color: 0xd97324, roughness: 0.72, metalness: 0.04 }),
      wallAccentBlue: std({ color: 0x2674b8, roughness: 0.68, metalness: 0.06 }),
      wallAcousticWood: std({ map: slatTex, roughness: 0.72, metalness: 0.05 }),
      wallAcousticDark: std({ color: 0x2a2f36, roughness: 0.85, metalness: 0.06 }),
      wallMirrorPillar: reg(new THREE.MeshPhysicalMaterial({
        color: 0xb8c4cf, roughness: 0.10, metalness: 0.78, clearcoat: 0.85, envMapIntensity: 0.85
      })),
      glassPartition: reg(new THREE.MeshPhysicalMaterial({
        color: 0xb9dde8, roughness: 0.08, metalness: 0.08, clearcoat: 0.9,
        transparent: true, opacity: 0.36, depthWrite: false
      })),
      doorWood: std({ color: 0x8c5f38, roughness: 0.65, metalness: 0.04 }),
      doorFrame: std({ color: 0x333940, roughness: 0.50, metalness: 0.35 }),
      aluminumTrim: std({ color: 0xc8cfd6, roughness: 0.35, metalness: 0.6 }),
      stainless: std({ color: 0xd6dbe0, roughness: 0.22, metalness: 0.85 }),

      // Lantai Ruangan
      floorBasementEpoxy: std({ color: 0x8da380, roughness: 0.76, metalness: 0.04 }),
      floorConcreteRoom: std({ color: 0xc9cdd1, roughness: 0.84, metalness: 0.02 }),
      floorMushola: std({ color: 0xdbd7ce, roughness: 0.45, metalness: 0.05 }),
      floorSajadah: std({ map: sajadahTex, roughness: 0.92, metalness: 0.0 }),
      floorTurf: std({ color: 0x457c33, roughness: 0.94, metalness: 0.0 }),
      floorPoolWater: reg(new THREE.MeshPhysicalMaterial({
        color: 0x2884c7, roughness: 0.08, metalness: 0.05, clearcoat: 0.95,
        transparent: true, opacity: 0.84
      })),
      floorAulaWood: std({ map: woodFloorTex, roughness: 0.55, metalness: 0.04 }),
      floorWoodDeck: std({ map: woodDeckTex, roughness: 0.78, metalness: 0.02 }),
      floorTileCream: std({ map: tileCreamTex, roughness: 0.42, metalness: 0.05 }),
      floorTileGreen: std({ map: tileGreenTex, roughness: 0.62, metalness: 0.03 }),
      floorTileYellow: std({ map: tileYellowTex, roughness: 0.62, metalness: 0.03 }),
      floorTileBlue: std({ map: tileBlueTex, roughness: 0.68, metalness: 0.03 }),
      floorTilePeach: std({ map: tilePeachTex, roughness: 0.56, metalness: 0.03 }),
      floorTileGrey: std({ color: 0xb6bcc3, roughness: 0.74, metalness: 0.06 }),
      floorTileToilet: std({ map: tileToiletTex, roughness: 0.38, metalness: 0.04 }),
      floorTileDwp: std({ color: 0xd696cb, roughness: 0.72, metalness: 0.02 }),
      floorSoundOrange: std({ color: 0xd97925, roughness: 0.75, metalness: 0.03 }),
      floorGreenConf: std({ color: 0x67a882, roughness: 0.76, metalness: 0.02 }),
      markYellow: std({ color: 0xeab308, roughness: 0.75, metalness: 0.02 }),

      // Furnitur & Peralatan
      deskTopWhite: std({ color: 0xf0f2f5, roughness: 0.52, metalness: 0.04 }),
      deskTopMaple: std({ color: 0xd7b98e, roughness: 0.58, metalness: 0.04 }),
      deskTopWalnut: std({ color: 0x694227, roughness: 0.48, metalness: 0.06 }),
      deskPartition: std({ color: 0x5c758d, roughness: 0.86, metalness: 0.02 }),
      chairDark: std({ color: 0x262b33, roughness: 0.75, metalness: 0.08 }),
      chairBlue: std({ color: 0x2f5f94, roughness: 0.78, metalness: 0.04 }),
      chairRed: std({ color: 0xb8242a, roughness: 0.72, metalness: 0.05 }),
      chairCream: std({ color: 0xe3dcd0, roughness: 0.74, metalness: 0.04 }),
      sofaCream: std({ color: 0xd9d2c5, roughness: 0.82, metalness: 0.02 }),
      sofaNavy: std({ color: 0x2e455d, roughness: 0.84, metalness: 0.02 }),
      sofaGrey: std({ color: 0x67707b, roughness: 0.84, metalness: 0.02 }),
      metalDark: std({ color: 0x2a2f35, roughness: 0.46, metalness: 0.55 }),
      metalGrey: std({ color: 0x6d747d, roughness: 0.45, metalness: 0.50 }),
      porcelain: std({ color: 0xf7f9fb, roughness: 0.22, metalness: 0.06 }),
      cubicleYellow: std({ color: 0xead69e, roughness: 0.65, metalness: 0.03 }),
      cabinetBrown: std({ color: 0x805532, roughness: 0.62, metalness: 0.04 }),
      cabinetGrey: std({ color: 0x9aa1aa, roughness: 0.52, metalness: 0.28 }),
      gensetRed: std({ color: 0xc92a2a, roughness: 0.44, metalness: 0.28 }),
      serverBlack: std({ color: 0x161a20, roughness: 0.42, metalness: 0.48 }),
      acWhite: std({ color: 0xf3f5f8, roughness: 0.42, metalness: 0.08 }),
      screenDark: std({ color: 0x10161e, roughness: 0.18, metalness: 0.20, emissive: 0x0c1c2c, emissiveIntensity: 0.55 }),
      screenAula: std({ map: videotronAulaTex, emissiveMap: videotronAulaTex, emissive: 0xffffff, emissiveIntensity: 0.65, roughness: 0.25 }),
      screenVcon: std({ map: videotronVconTex, emissiveMap: videotronVconTex, emissive: 0xffffff, emissiveIntensity: 0.60, roughness: 0.25 }),
      foliage: std({ color: 0x3b6e2f, roughness: 0.86, metalness: 0.0 }),
      planterBox: std({ color: 0x6e6962, roughness: 0.86, metalness: 0.02 }),
      bedSheet: std({ color: 0xeaf0f6, roughness: 0.86, metalness: 0.0 }),
      playmatColor: std({ color: 0xf59e0b, roughness: 0.82, metalness: 0.0 }),

      // Kendaraan Basement
      carPaints: [
        std({ color: 0xcfd6de, roughness: 0.22, metalness: 0.62 }),
        std({ color: 0x22262b, roughness: 0.20, metalness: 0.65 }),
        std({ color: 0xeef1f5, roughness: 0.24, metalness: 0.35 }),
        std({ color: 0x27405e, roughness: 0.22, metalness: 0.58 }),
        std({ color: 0x6e242a, roughness: 0.22, metalness: 0.56 })
      ],
      motoPaints: [
        std({ color: 0x1f242b, roughness: 0.30, metalness: 0.48 }),
        std({ color: 0xb91c1c, roughness: 0.28, metalness: 0.46 }),
        std({ color: 0x1d4ed8, roughness: 0.28, metalness: 0.46 }),
        std({ color: 0xd1d5db, roughness: 0.26, metalness: 0.55 })
      ],
      tireRubber: std({ color: 0x1a1c20, roughness: 0.90, metalness: 0.04 }),
      carGlass: reg(new THREE.MeshPhysicalMaterial({
        color: 0x10222c, roughness: 0.08, metalness: 0.12, clearcoat: 0.9, transparent: true, opacity: 0.85
      })),
      lightWarm: std({ color: 0xfff8e8, emissive: 0xffebb8, emissiveIntensity: 1.2, roughness: 0.3 })
    };

    return cache;
  }

  return { init };
})();
