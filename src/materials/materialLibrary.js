/**
 * Pustaka Material PBR Terpusat & Kontrol Mode Transparansi / Potongan
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.Materials = (function () {
  const S = window.BPS3D.Specs;
  const T = window.BPS3D.Textures;

  const clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), 100)];
  const trackedByRole = {
    structure: [],
    facade: [],
    glass: [],
    roof: [],
    site: [],
    interior: []
  };

  let library = null;

  function srgb(hex) {
    return new THREE.Color(hex).convertSRGBToLinear();
  }

  function register(mat, role) {
    if (mat.color && !mat.map) {
      mat.color.convertSRGBToLinear();
    }
    mat.clippingPlanes = clippingPlanes;
    mat.clipShadows = true;
    mat.userData.baseOpacity = mat.opacity;
    mat.userData.baseTransparent = mat.transparent;
    mat.userData.baseDepthWrite = mat.depthWrite;
    mat.userData.role = role;
    if (trackedByRole[role]) trackedByRole[role].push(mat);
    return mat;
  }

  function siteMat(opts) {
    if (opts.color !== undefined && !opts.map) {
      opts.color = srgb(opts.color);
    }
    return opts;
  }

  function init() {
    if (library) return library;
    const kw = T.getKerawangMaps();
    const carved = T.getCarvedDoorPanelMaps();
    const shingle = T.getRoofShingleMaps();
    const listplank = T.getDayakListplankMaps();
    const stuccoBump = T.getStuccoBumpMap();
    const courtyardMaps = T.getCourtyardPavingMaps();
    const asphaltMaps = T.getAsphaltMaps();
    const palmMaps = T.getPalmFrondMaps();
    const leafMaps = T.getTropicalLeafClusterMaps();

    library = {
      // Struktur utama (kolom, plat lantai, balok, tangga, rangka atap)
      concreteLight: register(new THREE.MeshStandardMaterial({
        color: 0xb8bcc0, bumpMap: stuccoBump, bumpScale: 0.012, roughness: 0.85, metalness: 0.03
      }), "structure"),

      plinthGrey: register(new THREE.MeshStandardMaterial({
        color: 0x9fa3a7, bumpMap: stuccoBump, bumpScale: 0.015, roughness: 0.88, metalness: 0.02
      }), "structure"),

      stairStep: register(new THREE.MeshStandardMaterial({
        color: 0xaab0b4, bumpMap: stuccoBump, bumpScale: 0.012, roughness: 0.82, metalness: 0.03
      }), "structure"),

      stairRiserDark: register(new THREE.MeshStandardMaterial({
        color: 0x6c7075, roughness: 0.85, metalness: 0.03
      }), "structure"),

      stainlessMetal: register(new THREE.MeshStandardMaterial({
        color: 0xc5cad0, roughness: 0.25, metalness: 0.85
      }), "structure"),

      // Fasad & Dinding Pengisi
      wallMid: register(new THREE.MeshStandardMaterial({
        color: 0x84878b, bumpMap: stuccoBump, bumpScale: 0.014, roughness: 0.86, metalness: 0.02
      }), "facade"),

      wallDark: register(new THREE.MeshStandardMaterial({
        color: 0x55595d, bumpMap: stuccoBump, bumpScale: 0.014, roughness: 0.88, metalness: 0.02
      }), "facade"),

      wallDarkBack: register(new THREE.MeshStandardMaterial({
        color: 0x3b3e42, roughness: 0.90, metalness: 0.02
      }), "facade"),

      aluminum: register(new THREE.MeshStandardMaterial({
        color: 0xbec4c9, roughness: 0.38, metalness: 0.55
      }), "facade"),

      cyanTrim: register(new THREE.MeshStandardMaterial({
        color: 0x5aaec2, roughness: 0.35, metalness: 0.35
      }), "facade"),

      blueDoorFrame: register(new THREE.MeshStandardMaterial({
        color: S.colors.doorBlueFrame, roughness: 0.45, metalness: 0.2
      }), "structure"),

      orangeAccent: register(new THREE.MeshStandardMaterial({
        color: S.colors.orangeAccent, roughness: 0.72, metalness: 0.04
      }), "structure"),

      blackGranite: register(new THREE.MeshStandardMaterial({
        map: T.getBlackGraniteTexture(), roughness: 0.36, metalness: 0.1
      }), "facade"),

      woodSlat: register(new THREE.MeshStandardMaterial({
        color: S.colors.woodSlat, roughness: 0.74, metalness: 0.03
      }), "facade"),

      chevron: register(new THREE.MeshStandardMaterial({
        map: T.getChevronTexture(), roughness: 0.65, metalness: 0.12
      }), "facade"),

      kerawang: register(new THREE.MeshStandardMaterial({
        map: kw.map,
        alphaMap: kw.alphaMap,
        transparent: true,
        alphaTest: 0.38,
        side: THREE.DoubleSide,
        roughness: 0.72,
        metalness: 0.05
      }), "facade"),

      kerawangBacking: register(new THREE.MeshStandardMaterial({
        color: 0x10181c, roughness: 0.6, metalness: 0.15
      }), "facade"),

      carvedPanel: register(new THREE.MeshStandardMaterial({
        map: carved.map,
        alphaMap: carved.alphaMap,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.65,
        metalness: 0.04
      }), "facade"),

      latticeWhite: register(new THREE.MeshStandardMaterial({
        color: 0xd8dad8, roughness: 0.68, metalness: 0.06
      }), "facade"),

      gableLogoMat: register(new THREE.MeshStandardMaterial({
        map: T.getGableLogoTexture(),
        transparent: true,
        alphaTest: 0.08,
        roughness: 0.65,
        metalness: 0.04
      }), "facade"),

      acUnit: register(new THREE.MeshStandardMaterial({
        map: T.getACUnitTexture(), roughness: 0.62, metalness: 0.2
      }), "facade"),

      // Kaca (Curtain wall & Jendela)
      glassCurtain: register(new THREE.MeshPhysicalMaterial({
        color: 0x133844,
        roughness: 0.12,
        metalness: 0.15,
        reflectivity: 0.75,
        clearcoat: 0.65,
        envMapIntensity: 0.45,
        transparent: true,
        opacity: 0.86
      }), "glass"),

      glassBanded: register(new THREE.MeshPhysicalMaterial({
        map: T.getBandedGlassTexture(),
        roughness: 0.14,
        metalness: 0.12,
        clearcoat: 0.6,
        envMapIntensity: 0.4,
        transparent: true,
        opacity: 0.88
      }), "glass"),

      glassWindowDark: register(new THREE.MeshPhysicalMaterial({
        color: 0x141b17,
        roughness: 0.14,
        metalness: 0.15,
        clearcoat: 0.6,
        envMapIntensity: 0.35,
        transparent: true,
        opacity: 0.90
      }), "glass"),

      glassDoor: register(new THREE.MeshPhysicalMaterial({
        color: 0x184255,
        roughness: 0.10,
        metalness: 0.15,
        clearcoat: 0.75,
        envMapIntensity: 0.45,
        transparent: true,
        opacity: 0.80
      }), "glass"),

      // Atap
      roofShingle: register(new THREE.MeshStandardMaterial({
        map: shingle.map,
        bumpMap: shingle.bumpMap,
        bumpScale: 0.05,
        roughness: 0.92,
        metalness: 0.02,
        envMapIntensity: 0.14,
        side: THREE.DoubleSide
      }), "roof"),

      listplankDayak: register(new THREE.MeshStandardMaterial({
        map: listplank.map,
        bumpMap: listplank.bumpMap,
        bumpScale: 0.025,
        roughness: 0.72,
        metalness: 0.03,
        side: THREE.DoubleSide
      }), "roof"),

      roofTrussGrey: register(new THREE.MeshStandardMaterial({
        color: 0xb2b6ba, roughness: 0.78, metalness: 0.06
      }), "structure"),

      // Tapak / Site (konversi sRGB->Linear agar warna akurat sesuai Gedung.pdf)
      monumentDark: new THREE.MeshStandardMaterial(siteMat({
        color: 0x2a2926, roughness: 0.80, metalness: 0.06
      })),
      monumentPlaque: new THREE.MeshStandardMaterial({
        map: T.getMonumentTexture(), roughness: 0.55, metalness: 0.14
      }),
      stackedStone: new THREE.MeshStandardMaterial({
        map: T.getStackedStoneTexture(), roughness: 0.88, metalness: 0.02
      }),
      asphalt: new THREE.MeshStandardMaterial({
        map: asphaltMaps.map, bumpMap: asphaltMaps.bumpMap, bumpScale: 0.03,
        roughness: 0.94, metalness: 0.02, envMapIntensity: 0.12
      }),
      courtyard: new THREE.MeshStandardMaterial({
        map: courtyardMaps.map, bumpMap: courtyardMaps.bumpMap, bumpScale: 0.02,
        roughness: 0.90, metalness: 0.02, envMapIntensity: 0.12
      }),
      grass: new THREE.MeshStandardMaterial(siteMat({
        color: 0x4c722c, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.1
      })),
      waterSpout: new THREE.MeshPhysicalMaterial({
        map: T.getWaterfallTexture(), roughness: 0.14, metalness: 0.08, transparent: true, opacity: 0.88
      }),
      palmFrondMat: new THREE.MeshStandardMaterial({
        map: palmMaps.map, alphaMap: palmMaps.alphaMap,
        transparent: true, alphaTest: 0.35, side: THREE.DoubleSide,
        roughness: 0.78, metalness: 0.0, envMapIntensity: 0.15
      }),
      leafClusterMat: new THREE.MeshStandardMaterial({
        map: leafMaps.map, alphaMap: leafMaps.alphaMap,
        transparent: true, alphaTest: 0.35, side: THREE.DoubleSide,
        roughness: 0.82, metalness: 0.0, envMapIntensity: 0.12
      }),
      foliageDark: new THREE.MeshStandardMaterial(siteMat({
        color: 0x305525, roughness: 0.88, metalness: 0.0
      })),
      foliageLight: new THREE.MeshStandardMaterial(siteMat({
        color: 0x4b7430, roughness: 0.86, metalness: 0.0
      })),
      trunk: new THREE.MeshStandardMaterial(siteMat({
        color: 0x6b533c, roughness: 0.92, metalness: 0.0
      })),
      poleBrown: new THREE.MeshStandardMaterial(siteMat({
        color: 0x62462d, roughness: 0.74, metalness: 0.15
      })),
      carBlack: new THREE.MeshPhysicalMaterial(siteMat({
        color: 0x15171b, roughness: 0.16, metalness: 0.65, clearcoat: 0.9, envMapIntensity: 0.65
      })),
      flowerYellow: new THREE.MeshStandardMaterial(siteMat({
        color: 0xd4a024, roughness: 0.78, metalness: 0.0
      }))
    };

    return library;
  }

  /**
   * Terapkan mode transparansi: 'solid' | 'transparent' | 'xray'
   */
  function setTransparencyMode(mode) {
    if (!library) return;
    const resetMat = (mat) => {
      mat.opacity = mat.userData.baseOpacity;
      mat.transparent = mat.userData.baseTransparent;
      mat.depthWrite = mat.userData.baseDepthWrite;
      mat.needsUpdate = true;
    };

    if (mode === "solid") {
      ["structure", "facade", "glass", "roof", "interior"].forEach((r) => trackedByRole[r].forEach(resetMat));
      return;
    }

    if (mode === "transparent") {
      trackedByRole.structure.forEach(resetMat);
      trackedByRole.interior.forEach(resetMat);
      trackedByRole.facade.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.24;
        m.depthWrite = false;
        m.needsUpdate = true;
      });
      trackedByRole.glass.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.18;
        m.depthWrite = false;
        m.needsUpdate = true;
      });
      trackedByRole.roof.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.28;
        m.depthWrite = false;
        m.needsUpdate = true;
      });
      return;
    }

    if (mode === "xray") {
      trackedByRole.interior.forEach(resetMat);
      trackedByRole.structure.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.85;
        m.depthWrite = true;
        m.needsUpdate = true;
      });
      trackedByRole.facade.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.10;
        m.depthWrite = false;
        m.needsUpdate = true;
      });
      trackedByRole.glass.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.10;
        m.depthWrite = false;
        m.needsUpdate = true;
      });
      trackedByRole.roof.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.14;
        m.depthWrite = false;
        m.needsUpdate = true;
      });
    }
  }

  /**
   * Atur ketinggian bidang potong horizontal (meter)
   */
  function setSectionHeight(yMeters) {
    clippingPlanes[0].constant = yMeters;
  }

  return {
    init,
    register,
    setTransparencyMode,
    setSectionHeight,
    getClippingPlanes: () => clippingPlanes
  };
})();
