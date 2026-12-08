/**
 * Manajer Adegan WebGL, Pencahayaan Realistis, Bayangan, Environment PBR, Hierarki Model & Level Lantai
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.SceneManager = (function () {
  let renderer, scene, sunLight, hemiLight, fillLight;
  let buildingRoot, layerGroups = {};
  let interiorGroups = {};
  let labelGroups = {};
  let roomRegistry = [];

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
      Mats.setSectionHeight(userSectionHeight);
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
      Mats.setSectionHeight(1.73);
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
      Mats.setSectionHeight(5.83);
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
      Mats.setSectionHeight(14.13);
    }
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

    layerGroups.structure = window.BPS3D.Structure.build(mats);
    layerGroups.frontWing = window.BPS3D.FrontFacade.build(mats);
    layerGroups.sideBack = window.BPS3D.SideBackFacades.build(mats);
    layerGroups.porchRoof = window.BPS3D.PorchAndRoof.build(mats);
    layerGroups.site = window.BPS3D.Site.build(mats);

    // Rakit Interior 3 Level & Label Ruangan
    const interiorRoot = new THREE.Group();
    interiorRoot.name = "Interior_Gedung";

    ["basement", "lantai1", "lantai2"].forEach((k) => {
      labelGroups[k] = new THREE.Group();
      labelGroups[k].name = `Label_${k}`;
      labelGroups[k].visible = false;
      interiorRoot.add(labelGroups[k]);
    });

    interiorGroups.basement = window.BPS3D.InteriorBasement.build(iMats, labelGroups.basement, roomRegistry);
    interiorGroups.lantai1 = window.BPS3D.InteriorLantai1.build(iMats, labelGroups.lantai1, roomRegistry);
    interiorGroups.lantai2 = window.BPS3D.InteriorLantai2.build(iMats, labelGroups.lantai2, roomRegistry);
    interiorRoot.add(interiorGroups.basement, interiorGroups.lantai1, interiorGroups.lantai2);
    layerGroups.interior = interiorRoot;

    Object.values(layerGroups).forEach((grp) => buildingRoot.add(grp));
    scene.add(buildingRoot);

    applyFloorViewState();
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
      window.BPS3D.Materials.setSectionHeight(yMeters);
    }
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
    getFloorMode: () => currentFloorMode,
    getRooms: (floorKey) => roomRegistry.filter((r) => !floorKey || r.floor === floorKey),
    getActiveLabelSprites: () => {
      const grp = labelGroups[currentFloorMode];
      return grp && grp.visible ? grp.children : [];
    },
    resize,
    getRenderer: () => renderer,
    getScene: () => scene
  };
})();
