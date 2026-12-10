/**
 * Manajer Adegan WebGL, Pencahayaan Realistis, Bayangan, Environment PBR, Hierarki Model & Level Lantai
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.SceneManager = (function () {
  let renderer, scene, sunLight, hemiLight, fillLight;
  let buildingRoot, buildingScaleGroup, annotationRoot, dimLabelRoot;
  let layerGroups = {};
  let interiorGroups = {};
  let labelGroups = {};
  let roomRegistry = [];

  let activeDimRoomId = null;
  let activeDimTab = "building";

  let currentFloorMode = "full"; // "full" | "basement" | "lantai1" | "lantai2"
  let isolateFloorOnly = false;
  let showRoomLabels = true;
  let userLayerVisibility = {
    structure: true,
    facades: true,
    porchRoof: true,
    site: true,
    interior: true
  };
  let userSectionHeight = 100;

  const lightingPresets = {
    morning: {
      sunPos: [48, 32, 46],
      sunColor: 0xfff0d8,
      sunIntensity: 1.48,
      hemiSky: 0xd0e4ff,
      hemiGround: 0x5c564e,
      hemiIntensity: 0.52,
      bgTop: "#6ba4d6",
      bgBot: "#dde8f2",
      fogColor: 0xd5e1ec
    },
    noon: {
      sunPos: [34, 58, 44],
      sunColor: 0xfffdf8,
      sunIntensity: 1.62,
      hemiSky: 0xd8ecff,
      hemiGround: 0x5e5a54,
      hemiIntensity: 0.58,
      bgTop: "#4f8fc9",
      bgBot: "#dbe7f2",
      fogColor: 0xd6e2ed
    },
    afternoon: {
      sunPos: [-52, 24, 42],
      sunColor: 0xffcca0,
      sunIntensity: 1.45,
      hemiSky: 0xffd9ba,
      hemiGround: 0x4e463e,
      hemiIntensity: 0.48,
      bgTop: "#4a6c98",
      bgBot: "#edd0b5",
      fogColor: 0xe0ccba
    }
  };

  function createSkyDome(topHex, botHex) {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 256;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, topHex);
    grad.addColorStop(0.52, botHex);
    grad.addColorStop(1.0, "#cfd6dc");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 4, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function setGroupFloorFilter(rootGroup, predicate) {
    if (!rootGroup) return;
    rootGroup.traverse((obj) => {
      if (obj.userData && obj.userData.floorLevel !== undefined) {
        obj.visible = predicate(obj.userData.floorLevel, obj.userData);
      }
    });
  }

  function applyFloorViewState() {
    const Mats = window.BPS3D.Materials;
    const D = window.BPS3D.Dimensions;
    const sy = D ? D.getBuildingScales().sy : 1;
    const structParts = layerGroups.structure && layerGroups.structure.userData.parts;
    const porchParts = layerGroups.porchRoof && layerGroups.porchRoof.userData.parts;

    if (currentFloorMode === "full") {
      // Kembalikan visibilitas penuh eksterior sesuai checkbox user
      if (layerGroups.structure) layerGroups.structure.visible = userLayerVisibility.structure;
      if (layerGroups.frontWing) layerGroups.frontWing.visible = userLayerVisibility.facades;
      if (layerGroups.sideBack) layerGroups.sideBack.visible = userLayerVisibility.facades;
      if (layerGroups.porchRoof) layerGroups.porchRoof.visible = userLayerVisibility.porchRoof;
      if (layerGroups.site) layerGroups.site.visible = userLayerVisibility.site;
      if (layerGroups.interior) layerGroups.interior.visible = userLayerVisibility.interior;

      if (structParts) {
        structParts.plinth.visible = true;
        structParts.slabL1.visible = true;
        structParts.slabL2.visible = true;
        structParts.slabL3.visible = true;
        structParts.slabRoof.visible = true;
        structParts.colsGrp.visible = true;
        if (structParts.colsL3NonAula) structParts.colsL3NonAula.visible = true;
      }
      setGroupFloorFilter(layerGroups.frontWing, () => true);
      setGroupFloorFilter(layerGroups.sideBack, () => true);
      if (porchParts) {
        porchParts.lobi.visible = true;
        porchParts.pierL.visible = true;
        porchParts.pierR.visible = true;
        porchParts.porchL2.visible = true;
        porchParts.dayakRoof.visible = true;
        porchParts.mainRoof.visible = true;
        setGroupFloorFilter(porchParts.porchL2, () => true);
      }

      Object.values(interiorGroups).forEach((g) => { g.visible = true; });
      Object.values(labelGroups).forEach((g) => { g.visible = false; });
      Mats.setSectionHeight(userSectionHeight >= 99 ? 100 : userSectionHeight * sy);
      refreshDimensionLabels();
      return;
    }

    // Mode tampilan per lantai (Basement / Lantai 1 / Lantai 2)
    if (layerGroups.interior) layerGroups.interior.visible = userLayerVisibility.interior;
    if (layerGroups.structure) layerGroups.structure.visible = userLayerVisibility.structure;
    if (layerGroups.site) {
      layerGroups.site.visible = isolateFloorOnly ? false : userLayerVisibility.site;
    }

    if (currentFloorMode === "basement") {
      if (structParts) {
        structParts.plinth.visible = true;
        structParts.slabL1.visible = false;
        structParts.slabL2.visible = false;
        structParts.slabL3.visible = false;
        structParts.slabRoof.visible = false;
        structParts.colsGrp.visible = true;
        if (structParts.colsL3NonAula) structParts.colsL3NonAula.visible = false;
      }
      if (layerGroups.frontWing) layerGroups.frontWing.visible = false;
      if (layerGroups.sideBack) layerGroups.sideBack.visible = false;
      if (layerGroups.porchRoof) layerGroups.porchRoof.visible = false;

      interiorGroups.basement.visible = true;
      interiorGroups.lantai1.visible = false;
      interiorGroups.lantai2.visible = false;

      labelGroups.basement.visible = showRoomLabels;
      labelGroups.lantai1.visible = false;
      labelGroups.lantai2.visible = false;
      Mats.setSectionHeight(1.73 * sy);
      refreshDimensionLabels();
      return;
    }

    if (currentFloorMode === "lantai1") {
      if (structParts) {
        structParts.plinth.visible = !isolateFloorOnly;
        structParts.slabL1.visible = true;
        structParts.slabL2.visible = false;
        structParts.slabL3.visible = false;
        structParts.slabRoof.visible = false;
        structParts.colsGrp.visible = true;
        if (structParts.colsL3NonAula) structParts.colsL3NonAula.visible = false;
      }
      if (layerGroups.frontWing) layerGroups.frontWing.visible = userLayerVisibility.facades;
      if (layerGroups.sideBack) layerGroups.sideBack.visible = userLayerVisibility.facades;
      setGroupFloorFilter(layerGroups.frontWing, (lvl) => lvl === "l1");
      setGroupFloorFilter(layerGroups.sideBack, (lvl) => lvl === "l1");

      if (layerGroups.porchRoof) layerGroups.porchRoof.visible = userLayerVisibility.porchRoof;
      if (porchParts) {
        porchParts.lobi.visible = true;
        porchParts.pierL.visible = true;
        porchParts.pierR.visible = true;
        porchParts.porchL2.visible = false;
        porchParts.dayakRoof.visible = false;
        porchParts.mainRoof.visible = false;
      }

      interiorGroups.basement.visible = false;
      interiorGroups.lantai1.visible = true;
      interiorGroups.lantai2.visible = false;

      labelGroups.basement.visible = false;
      labelGroups.lantai1.visible = showRoomLabels;
      labelGroups.lantai2.visible = false;
      Mats.setSectionHeight(5.83 * sy);
      refreshDimensionLabels();
      return;
    }

    if (currentFloorMode === "lantai2") {
      // Gabungan Lantai 2 & Lantai 3 dengan Aula Besar Double-Height (Y = 6.40 .. 14.15 m)
      if (structParts) {
        structParts.plinth.visible = !isolateFloorOnly;
        structParts.slabL1.visible = !isolateFloorOnly;
        structParts.slabL2.visible = true;
        structParts.slabL3.visible = false; // Dihapus di tampilan Lt.2 agar seluruh ruang terbuka & aula double-height tampak penuh
        structParts.slabRoof.visible = false;
        structParts.colsGrp.visible = true;
        if (structParts.colsL3NonAula) structParts.colsL3NonAula.visible = false;
      }
      if (layerGroups.frontWing) layerGroups.frontWing.visible = userLayerVisibility.facades;
      if (layerGroups.sideBack) layerGroups.sideBack.visible = userLayerVisibility.facades;
      setGroupFloorFilter(layerGroups.frontWing, (lvl) => isolateFloorOnly ? (lvl === "l2") : (lvl === "l1" || lvl === "l2"));
      setGroupFloorFilter(layerGroups.sideBack, (lvl, data) => {
        if (lvl === "l2") return true;
        if (lvl === "l1") return !isolateFloorOnly;
        if (lvl === "l3") return Boolean(data.isAulaSideWall);
        return false;
      });

      if (layerGroups.porchRoof) layerGroups.porchRoof.visible = userLayerVisibility.porchRoof;
      if (porchParts) {
        porchParts.lobi.visible = !isolateFloorOnly;
        porchParts.pierL.visible = !isolateFloorOnly;
        porchParts.pierR.visible = !isolateFloorOnly;
        porchParts.porchL2.visible = true;
        setGroupFloorFilter(porchParts.porchL2, (lvl) => lvl !== "l3"); // Buka atap Ruang Merokok
        porchParts.dayakRoof.visible = false;
        porchParts.mainRoof.visible = false;
      }

      interiorGroups.basement.visible = false;
      interiorGroups.lantai1.visible = false;
      interiorGroups.lantai2.visible = true;

      labelGroups.basement.visible = false;
      labelGroups.lantai1.visible = false;
      labelGroups.lantai2.visible = showRoomLabels;
      Mats.setSectionHeight(14.13 * sy);
    }
    refreshDimensionLabels();
  }

  function disposeGroupTree(root, keepSharedGeoms = true) {
    if (!root) return;
    root.traverse((obj) => {
      if (obj.geometry && !keepSharedGeoms) obj.geometry.dispose();
      if (obj.isSprite && obj.material) {
        if (obj.material.map) obj.material.map.dispose();
        obj.material.dispose();
      } else if ((obj.isLine || obj.isLineSegments) && obj.material) {
        if (obj.geometry) obj.geometry.dispose();
        obj.material.dispose();
      }
    });
  }

  function scaleLabelSpritesToBuilding() {
    const D = window.BPS3D.Dimensions;
    if (!D) return;
    const { sx, sy, sz } = D.getBuildingScales();
    ["basement", "lantai1", "lantai2"].forEach((fk) => {
      const grp = labelGroups[fk];
      if (!grp) return;
      grp.children.forEach((sp) => {
        if (!sp.userData.basePos) {
          sp.userData.basePos = [sp.position.x, sp.position.y, sp.position.z];
        }
        const [bx, by, bz] = sp.userData.basePos;
        sp.position.set(bx * sx, by * sy, bz * sz);
      });
    });
  }

  function refreshDimensionLabels() {
    if (!dimLabelRoot || !window.BPS3D.Dimensions || !window.BPS3D.DimensionLabels) return;
    disposeGroupTree(dimLabelRoot, false);
    while (dimLabelRoot.children.length > 0) {
      dimLabelRoot.remove(dimLabelRoot.children[0]);
    }

    const D = window.BPS3D.Dimensions;
    const DL = window.BPS3D.DimensionLabels;
    const st = D.getState();
    const lbl = st.labels;
    if (!lbl.visible) {
      dimLabelRoot.visible = false;
      return;
    }

    dimLabelRoot.visible = true;
    const scope = lbl.scope || "all";
    const showBuilding = (scope === "all" || scope === "building") && lbl.showBuilding !== false;
    const showRooms = scope === "all" || scope === "rooms";

    if (showBuilding) {
      dimLabelRoot.add(DL.buildBuildingDimGroup(st));
    }

    if (showRooms && currentFloorMode !== "full") {
      dimLabelRoot.add(DL.buildRoomsDimGroup(st, currentFloorMode, activeDimRoomId, activeDimTab));
    } else if (activeDimTab === "elements" && lbl.showElementTarget && lbl.visible) {
      dimLabelRoot.add(DL.buildRoomsDimGroup(st, currentFloorMode, activeDimRoomId, activeDimTab));
    }
  }

  function applyBuildingScale() {
    if (!buildingScaleGroup || !window.BPS3D.Dimensions) return;
    const { sx, sy, sz } = window.BPS3D.Dimensions.getBuildingScales();
    buildingScaleGroup.scale.set(sx, sy, sz);
    scaleLabelSpritesToBuilding();
    applyFloorViewState();
  }

  function rebuildInterior() {
    if (!layerGroups.interior) return;
    const iMats = window.BPS3D.InteriorMaterials.init();
    const interiorRoot = layerGroups.interior;

    ["basement", "lantai1", "lantai2"].forEach((k) => {
      if (interiorGroups[k]) {
        interiorRoot.remove(interiorGroups[k]);
        disposeGroupTree(interiorGroups[k], true);
      }
      if (labelGroups[k]) {
        annotationRoot.remove(labelGroups[k]);
        disposeGroupTree(labelGroups[k], false);
      }
      labelGroups[k] = new THREE.Group();
      labelGroups[k].name = `Label_${k}`;
      labelGroups[k].visible = false;
      annotationRoot.add(labelGroups[k]);
    });

    roomRegistry.length = 0;
    interiorGroups.basement = window.BPS3D.InteriorBasement.build(iMats, labelGroups.basement, roomRegistry);
    interiorGroups.lantai1 = window.BPS3D.InteriorLantai1.build(iMats, labelGroups.lantai1, roomRegistry);
    interiorGroups.lantai2 = window.BPS3D.InteriorLantai2.build(iMats, labelGroups.lantai2, roomRegistry);
    interiorRoot.add(interiorGroups.basement, interiorGroups.lantai1, interiorGroups.lantai2);

    scaleLabelSpritesToBuilding();
    applyFloorViewState();
  }

  function rebuildFacades() {
    if (!buildingScaleGroup) return;
    const mats = window.BPS3D.Materials.init();
    if (layerGroups.sideBack) {
      buildingScaleGroup.remove(layerGroups.sideBack);
      disposeGroupTree(layerGroups.sideBack, false);
    }
    if (layerGroups.porchRoof) {
      buildingScaleGroup.remove(layerGroups.porchRoof);
      disposeGroupTree(layerGroups.porchRoof, false);
    }
    layerGroups.sideBack = window.BPS3D.SideBackFacades.build(mats);
    layerGroups.porchRoof = window.BPS3D.PorchAndRoof.build(mats);
    buildingScaleGroup.add(layerGroups.sideBack, layerGroups.porchRoof);
    applyFloorViewState();
  }

  function init(containerEl) {
    scene = new THREE.Scene();
    scene.background = createSkyDome(lightingPresets.noon.bgTop, lightingPresets.noon.bgBot);
    scene.fog = new THREE.Fog(lightingPresets.noon.fogColor, 120, 320);

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(containerEl.clientWidth, containerEl.clientHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
    containerEl.appendChild(renderer.domElement);

    if (typeof THREE.RoomEnvironment === "function") {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new THREE.RoomEnvironment(), 0.08).texture;
      scene.environment = envTex;
      pmrem.dispose();
    }

    hemiLight = new THREE.HemisphereLight(0xd8ecff, 0x5e5a54, 0.58);
    hemiLight.position.set(0, 60, 0);
    scene.add(hemiLight);

    sunLight = new THREE.DirectionalLight(0xfffdf8, 1.62);
    sunLight.position.set(34, 58, 44);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 190;
    const d = 58;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.03;
    scene.add(sunLight);

    fillLight = new THREE.DirectionalLight(0xbcd9ff, 0.32);
    fillLight.position.set(-40, 22, -45);
    scene.add(fillLight);

    const outerGround = new THREE.Mesh(
      new THREE.PlaneGeometry(420, 420),
      new THREE.MeshStandardMaterial({ color: 0xa2a8ae, roughness: 0.96, metalness: 0.0 })
    );
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.31;
    outerGround.receiveShadow = true;
    scene.add(outerGround);

    // Rakit seluruh modul eksterior & interior terstruktur
    const mats = window.BPS3D.Materials.init();
    const iMats = window.BPS3D.InteriorMaterials.init();

    buildingRoot = new THREE.Group();
    buildingRoot.name = "Gedung_BPS_Kalbar";

    buildingScaleGroup = new THREE.Group();
    buildingScaleGroup.name = "Gedung_Skala_Utama";

    annotationRoot = new THREE.Group();
    annotationRoot.name = "Anotasi_3D";
    dimLabelRoot = new THREE.Group();
    dimLabelRoot.name = "Dimensi_3D_Root";

    layerGroups.structure = window.BPS3D.Structure.build(mats);
    layerGroups.frontWing = window.BPS3D.FrontFacade.build(mats);
    layerGroups.sideBack = window.BPS3D.SideBackFacades.build(mats);
    layerGroups.porchRoof = window.BPS3D.PorchAndRoof.build(mats);
    layerGroups.site = window.BPS3D.Site.build(mats);

    // Rakit Interior 3 Level & Label Ruangan (Label ditempatkan di annotationRoot agar tidak ikut teregang saat skala gedung berubah)
    const interiorRoot = new THREE.Group();
    interiorRoot.name = "Interior_Gedung";

    ["basement", "lantai1", "lantai2"].forEach((k) => {
      labelGroups[k] = new THREE.Group();
      labelGroups[k].name = `Label_${k}`;
      labelGroups[k].visible = false;
      annotationRoot.add(labelGroups[k]);
    });

    interiorGroups.basement = window.BPS3D.InteriorBasement.build(iMats, labelGroups.basement, roomRegistry);
    interiorGroups.lantai1 = window.BPS3D.InteriorLantai1.build(iMats, labelGroups.lantai1, roomRegistry);
    interiorGroups.lantai2 = window.BPS3D.InteriorLantai2.build(iMats, labelGroups.lantai2, roomRegistry);
    interiorRoot.add(interiorGroups.basement, interiorGroups.lantai1, interiorGroups.lantai2);
    layerGroups.interior = interiorRoot;

    buildingScaleGroup.add(
      layerGroups.structure,
      layerGroups.frontWing,
      layerGroups.sideBack,
      layerGroups.porchRoof,
      layerGroups.interior
    );
    annotationRoot.add(dimLabelRoot);
    buildingRoot.add(buildingScaleGroup, layerGroups.site, annotationRoot);
    scene.add(buildingRoot);

    applyBuildingScale();
    return { renderer, scene, buildingRoot, layerGroups };
  }

  function setLightingPreset(name) {
    const p = lightingPresets[name] || lightingPresets.noon;
    sunLight.position.set(p.sunPos[0], p.sunPos[1], p.sunPos[2]);
    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunIntensity;
    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    hemiLight.intensity = p.hemiIntensity;
    scene.background = createSkyDome(p.bgTop, p.bgBot);
    scene.fog.color.setHex(p.fogColor);
  }

  function setLayerVisibility(layerKey, visible) {
    userLayerVisibility[layerKey] = visible;
    applyFloorViewState();
  }

  function setFloorMode(mode) {
    currentFloorMode = mode || "full";
    applyFloorViewState();
  }

  function setIsolateFloorOnly(flag) {
    isolateFloorOnly = Boolean(flag);
    applyFloorViewState();
  }

  function setShowRoomLabels(flag) {
    showRoomLabels = Boolean(flag);
    applyFloorViewState();
  }

  function setUserSectionHeight(yMeters) {
    userSectionHeight = yMeters;
    if (currentFloorMode === "full") {
      const D = window.BPS3D.Dimensions;
      const sy = D ? D.getBuildingScales().sy : 1;
      window.BPS3D.Materials.setSectionHeight(yMeters >= 99 ? 100 : yMeters * sy);
    }
  }

  function setActiveDimensionContext(ctx = {}) {
    if (ctx.roomId !== undefined) activeDimRoomId = ctx.roomId;
    if (ctx.tab !== undefined) activeDimTab = ctx.tab;
    refreshDimensionLabels();
  }

  function resize(w, h) {
    if (!renderer) return;
    renderer.setSize(w, h);
  }

  return {
    init,
    setLightingPreset,
    setLayerVisibility,
    setFloorMode,
    setIsolateFloorOnly,
    setShowRoomLabels,
    setUserSectionHeight,
    setActiveDimensionContext,
    applyBuildingScale,
    rebuildInterior,
    rebuildFacades,
    refreshDimensionLabels,
    getFloorMode: () => currentFloorMode,
    getRooms: (floorKey) => {
      const D = window.BPS3D.Dimensions;
      const { sx, sy, sz } = D ? D.getBuildingScales() : { sx: 1, sy: 1, sz: 1 };
      return roomRegistry
        .filter((r) => !floorKey || r.floor === floorKey)
        .map((r) => ({
          id: r.id,
          floor: r.floor,
          name: r.name,
          target: [r.target[0] * sx, r.target[1] * sy, r.target[2] * sz],
          camOffset: r.camOffset
        }));
    },
    getActiveLabelSprites: () => {
      const grp = labelGroups[currentFloorMode];
      return grp && grp.visible ? grp.children : [];
    },
    resize,
    getRenderer: () => renderer,
    getScene: () => scene
  };
})();
