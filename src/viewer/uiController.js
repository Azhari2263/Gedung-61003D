/**
 * Pengendali Antarmuka Pengguna (UI Responsif Desktop & Mobile)
 * Menghubungkan pemilih level lantai (Eksterior/Basement/Lantai 1/Lantai 2), fokus ruangan,
 * preset tampak, mode transparansi, potongan lantai, layer, dan navigasi sentuh.
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.UI = (function () {
  function init() {
    const cam = window.BPS3D.CameraController;
    const sm = window.BPS3D.SceneManager;
    const mats = window.BPS3D.Materials;
    const D = window.BPS3D.Dimensions;
    let syncDimOnFloorChange = null;
    let syncDimOnRoomPick = null;

    const floorLabels = {
      full: "Eksterior",
      basement: "Basement",
      lantai1: "Lantai 1",
      lantai2: "Lantai 2 (Lt.2–3)"
    };

    // 0. Pemilih Level Lantai & Fokus Ruangan
    const floorBtns = document.querySelectorAll("[data-floor]");
    const floorBadge = document.getElementById("floor-badge");
    const roomSelect = document.getElementById("room-jump-select");
    const chkLabels = document.getElementById("chk-room-labels");
    const chkIsolate = document.getElementById("chk-isolate-floor");

    function populateRoomDropdown(floorKey) {
      roomSelect.innerHTML = '<option value="">— Fokus Ruangan —</option>';
      if (floorKey === "full") {
        roomSelect.classList.add("hidden");
        return;
      }
      const rooms = sm.getRooms(floorKey);
      rooms.forEach((r, idx) => {
        const opt = document.createElement("option");
        opt.value = String(idx);
        opt.textContent = r.name;
        roomSelect.appendChild(opt);
      });
      roomSelect.classList.remove("hidden");
    }

    function setFloorModeUI(floorKey, moveCamera = true) {
      floorBtns.forEach((b) => b.classList.toggle("active", b.dataset.floor === floorKey));
      if (floorBadge) floorBadge.textContent = floorLabels[floorKey] || "Eksterior";
      sm.setFloorMode(floorKey);
      populateRoomDropdown(floorKey);
      if (syncDimOnFloorChange) syncDimOnFloorChange(floorKey);
      if (moveCamera) {
        setActivePresetBtn("iso");
        cam.goToFloorPreset(floorKey);
      }
    }

    floorBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setFloorModeUI(btn.dataset.floor, true);
      });
    });

    if (chkLabels) {
      chkLabels.addEventListener("change", () => {
        sm.setShowRoomLabels(chkLabels.checked);
      });
    }

    if (chkIsolate) {
      chkIsolate.addEventListener("change", () => {
        sm.setIsolateFloorOnly(chkIsolate.checked);
      });
    }

    if (roomSelect) {
      roomSelect.addEventListener("change", () => {
        const idx = roomSelect.value;
        if (idx === "") return;
        const rooms = sm.getRooms(sm.getFloorMode());
        const room = rooms[Number(idx)];
        if (room) {
          cam.focusRoom(room);
          if (syncDimOnRoomPick) syncDimOnRoomPick(room.name);
        }
      });
    }

    // Klik langsung pada label ruangan 3D di kanvas
    const viewport = document.getElementById("viewport");
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0, downY = 0;

    viewport.addEventListener("pointerdown", (e) => {
      downX = e.clientX;
      downY = e.clientY;
    });

    viewport.addEventListener("pointerup", (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const sprites = sm.getActiveLabelSprites();
      if (!sprites || sprites.length === 0) return;

      const rect = viewport.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, cam.getActiveCamera());
      const hits = raycaster.intersectObjects(sprites, false);
      if (hits.length > 0) {
        const roomName = hits[0].object.userData.roomName;
        const rooms = sm.getRooms(sm.getFloorMode());
        const idx = rooms.findIndex((r) => r.name === roomName);
        if (idx >= 0) {
          roomSelect.value = String(idx);
          cam.focusRoom(rooms[idx]);
          if (syncDimOnRoomPick) syncDimOnRoomPick(rooms[idx].name);
        }
      }
    });

    // 1. Preset Sudut Pandang Kamera
    const presetBtns = document.querySelectorAll("[data-preset]");
    function setActivePresetBtn(key) {
      presetBtns.forEach((b) => b.classList.toggle("active", b.dataset.preset === key));
    }
    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.preset;
        setActivePresetBtn(key);
        cam.goToPreset(key);
      });
    });

    // 2. Proyeksi Kamera (Perspektif vs Ortografik) & FOV
    const projBtns = document.querySelectorAll("[data-proj]");
    const fovRow = document.getElementById("fov-row");
    const fovSlider = document.getElementById("fov-slider");
    const fovVal = document.getElementById("fov-val");

    projBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.proj;
        projBtns.forEach((b) => b.classList.toggle("active", b.dataset.proj === mode));
        cam.setProjection(mode);
        fovRow.classList.toggle("disabled", mode === "orthographic");
      });
    });

    fovSlider.addEventListener("input", () => {
      const v = Number(fovSlider.value);
      fovVal.textContent = `${v}°`;
      cam.setFov(v);
    });

    // 3. Mode Transparansi (Solid / Semi-Transparan / X-Ray)
    const transBtns = document.querySelectorAll("[data-trans]");
    transBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.trans;
        transBtns.forEach((b) => b.classList.toggle("active", b.dataset.trans === mode));
        mats.setTransparencyMode(mode);
      });
    });

    // 4. Potongan Lantai Horizontal (Section Cut)
    const cutSlider = document.getElementById("cut-slider");
    const cutVal = document.getElementById("cut-val");
    const cutBtns = document.querySelectorAll("[data-cut]");

    function applySectionCut(yMeters, fromUser = true) {
      cutSlider.value = yMeters;
      cutVal.textContent = yMeters >= 23.5 ? "Penuh" : `${yMeters.toFixed(1)} m`;
      const h = yMeters >= 23.5 ? 100 : yMeters;
      if (fromUser && sm.getFloorMode() !== "full") {
        setFloorModeUI("full", false);
      }
      sm.setUserSectionHeight(h);
      cutBtns.forEach((b) => {
        const target = Number(b.dataset.cut);
        b.classList.toggle("active", Math.abs(target - yMeters) < 0.25);
      });
    }

    cutSlider.addEventListener("input", () => applySectionCut(Number(cutSlider.value), true));
    cutBtns.forEach((btn) => {
      btn.addEventListener("click", () => applySectionCut(Number(btn.dataset.cut), true));
    });

    // 5. Visibilitas Layer Terstruktur
    document.querySelectorAll("[data-layer]").forEach((chk) => {
      chk.addEventListener("change", () => {
        sm.setLayerVisibility(chk.dataset.layer, chk.checked);
      });
    });

    // 6. Pencahayaan
    const lightBtns = document.querySelectorAll("[data-light]");
    lightBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.light;
        lightBtns.forEach((b) => b.classList.toggle("active", b.dataset.light === mode));
        sm.setLightingPreset(mode);
      });
    });

    // 7. Putar Otomatis & Reset & Panel Toggle Mobile
    const autoBtn = document.getElementById("btn-autorotate");
    let isAuto = false;
    autoBtn.addEventListener("click", () => {
      isAuto = !isAuto;
      autoBtn.classList.toggle("active", isAuto);
      cam.setAutoRotate(isAuto);
    });

    document.getElementById("btn-reset").addEventListener("click", () => {
      setActivePresetBtn("iso");
      cam.setProjection("perspective");
      projBtns.forEach((b) => b.classList.toggle("active", b.dataset.proj === "perspective"));
      fovRow.classList.remove("disabled");
      fovSlider.value = 44;
      fovVal.textContent = "44°";
      cam.setFov(44);
      if (chkIsolate) {
        chkIsolate.checked = false;
        sm.setIsolateFloorOnly(false);
      }
      if (chkLabels) {
        chkLabels.checked = true;
        sm.setShowRoomLabels(true);
      }
      applySectionCut(24.0, false);
      setFloorModeUI("full", false);
      transBtns.forEach((b) => b.classList.toggle("active", b.dataset.trans === "solid"));
      mats.setTransparencyMode("solid");
      cam.goToPreset("iso");
    });

    // Navigasi Sentuh / Tombol On-Screen (Zoom, Pan, Orbit)
    document.getElementById("nav-zoom-in").addEventListener("click", () => cam.zoomStep(0.82));
    document.getElementById("nav-zoom-out").addEventListener("click", () => cam.zoomStep(1.22));
    document.getElementById("nav-pan-left").addEventListener("click", () => cam.panStep(-1, 0));
    document.getElementById("nav-pan-right").addEventListener("click", () => cam.panStep(1, 0));
    document.getElementById("nav-pan-up").addEventListener("click", () => cam.panStep(0, 1));
    document.getElementById("nav-pan-down").addEventListener("click", () => cam.panStep(0, -1));
    document.getElementById("nav-rot-left").addEventListener("click", () => cam.rotateStep(-Math.PI / 8));
    document.getElementById("nav-rot-right").addEventListener("click", () => cam.rotateStep(Math.PI / 8));

    // Tampilkan atau sembunyikan panel kontrol
    const panel = document.getElementById("control-panel");
    const panelToggle = document.getElementById("btn-toggle-panel");
    const panelClose = document.getElementById("btn-close-panel");

    const setPanelVisible = (visible) => {
      panel.classList.toggle("panel-hidden", !visible);
      panel.classList.toggle("open", visible);
      document.body.classList.toggle("panel-hidden", !visible);
    };

    panelToggle.addEventListener("click", () => setPanelVisible(true));
    panelClose.addEventListener("click", () => setPanelVisible(false));

    // Pintasan Keyboard Desktop
    // 6. Editor Dimensi & Kontrol Visibilitas Label Dimensi 3D
    initDimensionEditorUI();

    function initDimensionEditorUI() {
      if (!D) return;
      const drawer = document.getElementById("dimension-editor-panel");
      const btnQuickEdit = document.getElementById("btn-toggle-dim-editor");
      const btnOpenFromCtrl = document.getElementById("btn-open-dim-drawer");
      const btnCloseDrawer = document.getElementById("btn-close-dim-editor");
      const btnQuickLabels = document.getElementById("btn-toggle-dim-labels");
      const chkLabelsCtrl = document.getElementById("chk-dim-labels");
      const chkLabelsDrawer = document.getElementById("chk-dim-labels-drawer");
      const scopeBtns = document.querySelectorAll("[data-dim-scope]");
      const tabBtns = document.querySelectorAll("[data-dim-tab]");
      const tabBodies = {
        building: document.getElementById("dim-tab-building"),
        rooms: document.getElementById("dim-tab-rooms"),
        elements: document.getElementById("dim-tab-elements")
      };
      const bldInputs = {
        widthX: document.getElementById("inp-bld-width"),
        lengthZ: document.getElementById("inp-bld-length"),
        heightY: document.getElementById("inp-bld-height")
      };
      const chkShowBuilding = document.getElementById("chk-dim-show-building");
      const dimRoomSelect = document.getElementById("dim-room-select");
      const btnFocusRoom = document.getElementById("btn-dim-focus-room");
      const dimRoomLimits = document.getElementById("dim-room-limits");
      const rmInputs = {
        w: document.getElementById("inp-rm-w"),
        l: document.getElementById("inp-rm-l"),
        h: document.getElementById("inp-rm-h")
      };
      const chkShowThisRoom = document.getElementById("chk-dim-this-room");
      const chkShowEl = document.getElementById("chk-dim-show-el");
      const elInputs = document.querySelectorAll("[data-el-key]");
      const errBox = document.getElementById("dim-validation-error");
      const dirtyBadge = document.getElementById("dim-dirty-badge");
      const specSummary = document.getElementById("spec-dims-summary");
      const btnSave = document.getElementById("btn-dim-save");
      const btnCancel = document.getElementById("btn-dim-cancel");
      const btnReset = document.getElementById("btn-dim-reset");

      let activeTab = "building";
      let selectedRoomId = (D.getRoomsForFloor("lantai1")[0] || D.ROOM_CATALOG[0]).id;
      const rawFieldErrors = new Map();

      const floorNames = { basement: "Basement", lantai1: "Lantai 1", lantai2: "Lantai 2" };
      const structuralElKeys = new Set([
        "corridorWidthL2",
        "wallThickness",
        "singleDoorWidth",
        "doubleDoorWidth",
        "doorHeight"
      ]);

      function setFieldInvalid(inputEl, fieldId, errorMsg) {
        if (!inputEl) return;
        const wrap = inputEl.closest(".dim-input-wrap");
        if (errorMsg) {
          rawFieldErrors.set(fieldId, errorMsg);
          if (wrap) wrap.classList.add("invalid");
        } else {
          rawFieldErrors.delete(fieldId);
          if (wrap) wrap.classList.remove("invalid");
        }
        renderErrorBanner();
      }

      function clearAllFieldErrors() {
        rawFieldErrors.clear();
        drawer.querySelectorAll(".dim-input-wrap.invalid").forEach((w) => w.classList.remove("invalid"));
        renderErrorBanner();
      }

      function renderErrorBanner(extraMsg = "") {
        const firstMsg = extraMsg || Array.from(rawFieldErrors.values())[0] || "";
        if (!firstMsg) {
          errBox.textContent = "";
          errBox.classList.add("hidden");
        } else {
          errBox.textContent = firstMsg;
          errBox.classList.remove("hidden");
        }
      }

      function updateSpecSummary() {
        if (!specSummary) return;
        const b = D.getState().building;
        specSummary.textContent = `${Number(b.widthX).toFixed(2).replace(".", ",")} m × ${Number(b.lengthZ).toFixed(2).replace(".", ",")} m × ${Number(b.heightY).toFixed(2).replace(".", ",")} m`;
      }

      function updateDirtyBadge(justSaved = false) {
        if (!dirtyBadge) return;
        if (justSaved) {
          dirtyBadge.textContent = "Tersimpan ✓";
          dirtyBadge.className = "dim-status-pill saved";
          return;
        }
        const dirty = D.hasUnsavedChanges();
        dirtyBadge.textContent = dirty ? "Belum Disimpan" : "Tersimpan";
        dirtyBadge.className = `dim-status-pill ${dirty ? "dirty" : "saved"}`;
      }

      function syncLabelUI() {
        const lbl = D.getState().labels;
        if (btnQuickLabels) btnQuickLabels.classList.toggle("active", lbl.visible);
        if (chkLabelsCtrl) chkLabelsCtrl.checked = lbl.visible;
        if (chkLabelsDrawer) chkLabelsDrawer.checked = lbl.visible;
        if (chkShowBuilding) chkShowBuilding.checked = lbl.showBuilding !== false;
        if (chkShowEl) chkShowEl.checked = lbl.showElementTarget !== false;
        scopeBtns.forEach((b) => b.classList.toggle("active", b.dataset.dimScope === lbl.scope));
        if (chkShowThisRoom) chkShowThisRoom.checked = !D.isRoomLabelHidden(selectedRoomId);
      }

      function syncRoomFields() {
        const meta = D.getRoomMeta(selectedRoomId);
        if (!meta) return;
        const box = D.getRoomBox(selectedRoomId);
        if (dimRoomSelect) dimRoomSelect.value = selectedRoomId;
        if (rmInputs.w) {
          rmInputs.w.min = meta.minW;
          rmInputs.w.max = meta.maxW;
          rmInputs.w.value = (box ? box.w : meta.bw).toFixed(2);
        }
        if (rmInputs.l) {
          rmInputs.l.min = meta.minL;
          rmInputs.l.max = meta.maxL;
          rmInputs.l.value = (box ? box.l : meta.bl).toFixed(2);
        }
        if (rmInputs.h) {
          rmInputs.h.min = meta.minH;
          rmInputs.h.max = meta.maxH;
          rmInputs.h.value = (box ? box.h : meta.bh).toFixed(2);
        }
        if (dimRoomLimits) {
          dimRoomLimits.textContent =
            `Batas aman (${floorNames[meta.floor] || meta.floor}): ` +
            `L ${meta.minW.toFixed(2)}–${meta.maxW.toFixed(2)} m · ` +
            `P ${meta.minL.toFixed(2)}–${meta.maxL.toFixed(2)} m · ` +
            `T ${meta.minH.toFixed(2)}–${meta.maxH.toFixed(2)} m`;
        }
        if (chkShowThisRoom) chkShowThisRoom.checked = !D.isRoomLabelHidden(selectedRoomId);
      }

      function syncAllInputs() {
        const st = D.getState();
        Object.keys(bldInputs).forEach((k) => {
          if (bldInputs[k]) bldInputs[k].value = Number(st.building[k]).toFixed(2);
        });
        elInputs.forEach((inp) => {
          const k = inp.dataset.elKey;
          if (k && st.elements[k] !== undefined) {
            inp.value = Number(st.elements[k]).toFixed(2);
          }
        });
        syncRoomFields();
        syncLabelUI();
        updateSpecSummary();
        updateDirtyBadge();
      }

      function populateDimRoomSelect() {
        if (!dimRoomSelect) return;
        dimRoomSelect.innerHTML = "";
        ["basement", "lantai1", "lantai2"].forEach((fk) => {
          const grp = document.createElement("optgroup");
          grp.label = floorNames[fk];
          D.getRoomsForFloor(fk).forEach((r) => {
            const opt = document.createElement("option");
            opt.value = r.id;
            opt.textContent = r.name;
            grp.appendChild(opt);
          });
          dimRoomSelect.appendChild(grp);
        });
        dimRoomSelect.value = selectedRoomId;
      }

      function setDrawerOpen(open) {
        if (!drawer) return;
        drawer.classList.toggle("hidden", !open);
        document.body.classList.toggle("dim-panel-open", open);
        if (btnQuickEdit) btnQuickEdit.classList.toggle("active", open);
        if (open) {
          syncAllInputs();
          sm.setActiveDimensionContext({ roomId: selectedRoomId, tab: activeTab });
        }
      }

      function setDimTab(tab) {
        activeTab = tab;
        tabBtns.forEach((b) => b.classList.toggle("active", b.dataset.dimTab === tab));
        Object.keys(tabBodies).forEach((k) => {
          if (tabBodies[k]) tabBodies[k].classList.toggle("hidden", k !== tab);
        });
        sm.setActiveDimensionContext({ roomId: selectedRoomId, tab: activeTab });
      }

      function setMasterLabelsVisible(visible) {
        D.setLabelConfig({ visible: Boolean(visible) });
        syncLabelUI();
        sm.refreshDimensionLabels();
      }

      function preserveRoomJumpDropdown(prevName) {
        const floorMode = sm.getFloorMode();
        populateRoomDropdown(floorMode);
        if (!roomSelect || !prevName) return;
        const rooms = sm.getRooms(floorMode);
        const idx = rooms.findIndex((r) => r.name === prevName);
        if (idx >= 0) roomSelect.value = String(idx);
      }

      function applyBuildingField(key, inputEl) {
        const val = parseFloat(inputEl.value);
        const lim = D.BUILDING_LIMITS[key];
        if (!Number.isFinite(val)) {
          setFieldInvalid(inputEl, `bld_${key}`, `${lim.label} harus berupa angka yang valid (m).`);
          return;
        }
        if (val < lim.min || val > lim.max) {
          setFieldInvalid(inputEl, `bld_${key}`, `${lim.label} harus di antara ${lim.min.toFixed(2)} m – ${lim.max.toFixed(2)} m.`);
          return;
        }
        setFieldInvalid(inputEl, `bld_${key}`, null);
        D.getState().building[key] = Math.round(val * 100) / 100;
        sm.applyBuildingScale();
        updateSpecSummary();
        updateDirtyBadge();
      }

      function applyRoomField(dimKey, inputEl) {
        const meta = D.getRoomMeta(selectedRoomId);
        if (!meta) return;
        const val = parseFloat(inputEl.value);
        const limMap = {
          w: { min: meta.minW, max: meta.maxW, label: `Lebar ${meta.name}` },
          l: { min: meta.minL, max: meta.maxL, label: `Panjang ${meta.name}` },
          h: { min: meta.minH, max: meta.maxH, label: `Tinggi ${meta.name}` }
        };
        const lim = limMap[dimKey];
        if (!Number.isFinite(val)) {
          setFieldInvalid(inputEl, `rm_${dimKey}`, `${lim.label} harus berupa angka yang valid (m).`);
          return;
        }
        if (val < lim.min || val > lim.max) {
          setFieldInvalid(inputEl, `rm_${dimKey}`, `${lim.label} harus di antara ${lim.min.toFixed(2)} m – ${lim.max.toFixed(2)} m untuk mencegah tabrakan ruang.`);
          return;
        }
        const st = D.getState();
        const rounded = Math.round(val * 100) / 100;
        if (dimKey === "w" && meta.corridorLinked && (meta.bx1 - rounded - 2.50 < 1.15)) {
          setFieldInvalid(inputEl, "rm_w", `Lebar ${meta.name} tidak boleh mempersempit koridor Lantai 2 di bawah 1.20 m.`);
          return;
        }
        setFieldInvalid(inputEl, `rm_${dimKey}`, null);
        st.rooms[selectedRoomId][dimKey] = rounded;
        const prevName = meta.name;
        sm.rebuildInterior();
        preserveRoomJumpDropdown(prevName);
        sm.setActiveDimensionContext({ roomId: selectedRoomId, tab: activeTab });
        updateDirtyBadge();
      }

      function applyElementField(key, inputEl) {
        const val = parseFloat(inputEl.value);
        const lim = D.ELEMENT_LIMITS[key];
        if (!Number.isFinite(val)) {
          setFieldInvalid(inputEl, `el_${key}`, `${lim.label} harus berupa angka yang valid (m).`);
          return;
        }
        if (val < lim.min || val > lim.max) {
          setFieldInvalid(inputEl, `el_${key}`, `${lim.label} harus di antara ${lim.min.toFixed(2)} m – ${lim.max.toFixed(2)} m.`);
          return;
        }
        setFieldInvalid(inputEl, `el_${key}`, null);
        const rounded = Math.round(val * 100) / 100;
        D.getState().elements[key] = rounded;
        D.setLabelConfig({ activeElementKey: key });
        if (structuralElKeys.has(key)) {
          sm.rebuildInterior();
          preserveRoomJumpDropdown("");
          syncRoomFields();
        } else {
          sm.rebuildFacades();
        }
        sm.refreshDimensionLabels();
        updateDirtyBadge();
      }

      populateDimRoomSelect();
      syncAllInputs();

      // Hooks saat lantai atau ruangan dipilih dari toolbar/3D label
      syncDimOnFloorChange = function (floorKey) {
        const curMeta = D.getRoomMeta(selectedRoomId);
        if (floorKey !== "full" && (!curMeta || curMeta.floor !== floorKey)) {
          const list = D.getRoomsForFloor(floorKey);
          if (list.length > 0) {
            selectedRoomId = list[0].id;
            clearAllFieldErrors();
            syncRoomFields();
          }
        }
        sm.setActiveDimensionContext({ roomId: selectedRoomId, tab: activeTab });
      };

      syncDimOnRoomPick = function (roomName) {
        const meta = D.getRoomMetaByName(roomName);
        if (!meta) return;
        selectedRoomId = meta.id;
        clearAllFieldErrors();
        syncRoomFields();
        sm.setActiveDimensionContext({ roomId: selectedRoomId, tab: activeTab });
      };

      if (btnQuickEdit) btnQuickEdit.addEventListener("click", () => setDrawerOpen(drawer.classList.contains("hidden")));
      if (btnOpenFromCtrl) btnOpenFromCtrl.addEventListener("click", () => setDrawerOpen(true));
      if (btnCloseDrawer) btnCloseDrawer.addEventListener("click", () => setDrawerOpen(false));
      if (btnQuickLabels) btnQuickLabels.addEventListener("click", () => setMasterLabelsVisible(!D.getState().labels.visible));
      if (chkLabelsCtrl) chkLabelsCtrl.addEventListener("change", () => setMasterLabelsVisible(chkLabelsCtrl.checked));
      if (chkLabelsDrawer) chkLabelsDrawer.addEventListener("change", () => setMasterLabelsVisible(chkLabelsDrawer.checked));

      scopeBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          D.setLabelConfig({ scope: btn.dataset.dimScope });
          syncLabelUI();
          sm.refreshDimensionLabels();
        });
      });

      tabBtns.forEach((btn) => {
        btn.addEventListener("click", () => setDimTab(btn.dataset.dimTab));
      });

      Object.keys(bldInputs).forEach((key) => {
        if (bldInputs[key]) {
          bldInputs[key].addEventListener("input", () => applyBuildingField(key, bldInputs[key]));
        }
      });

      if (chkShowBuilding) {
        chkShowBuilding.addEventListener("change", () => {
          D.setLabelConfig({ showBuilding: chkShowBuilding.checked });
          sm.refreshDimensionLabels();
        });
      }

      if (dimRoomSelect) {
        dimRoomSelect.addEventListener("change", () => {
          selectedRoomId = dimRoomSelect.value;
          clearAllFieldErrors();
          const meta = D.getRoomMeta(selectedRoomId);
          if (meta && sm.getFloorMode() !== meta.floor) {
            setFloorModeUI(meta.floor, false);
          }
          syncRoomFields();
          sm.setActiveDimensionContext({ roomId: selectedRoomId, tab: activeTab });
        });
      }

      if (btnFocusRoom) {
        btnFocusRoom.addEventListener("click", () => {
          const meta = D.getRoomMeta(selectedRoomId);
          if (!meta) return;
          if (sm.getFloorMode() !== meta.floor) setFloorModeUI(meta.floor, false);
          const rooms = sm.getRooms(meta.floor);
          const idx = rooms.findIndex((r) => r.name === meta.name);
          if (idx >= 0) {
            if (roomSelect) roomSelect.value = String(idx);
            cam.focusRoom(rooms[idx]);
          }
          sm.setActiveDimensionContext({ roomId: selectedRoomId, tab: activeTab });
        });
      }

      Object.keys(rmInputs).forEach((dimKey) => {
        if (rmInputs[dimKey]) {
          rmInputs[dimKey].addEventListener("input", () => applyRoomField(dimKey, rmInputs[dimKey]));
        }
      });

      if (chkShowThisRoom) {
        chkShowThisRoom.addEventListener("change", () => {
          D.setRoomLabelVisible(selectedRoomId, chkShowThisRoom.checked);
          sm.refreshDimensionLabels();
        });
      }

      elInputs.forEach((inp) => {
        const key = inp.dataset.elKey;
        if (!key) return;
        inp.addEventListener("focus", () => {
          D.setLabelConfig({ activeElementKey: key });
          sm.refreshDimensionLabels();
        });
        inp.addEventListener("input", () => applyElementField(key, inp));
      });

      if (chkShowEl) {
        chkShowEl.addEventListener("change", () => {
          D.setLabelConfig({ showElementTarget: chkShowEl.checked });
          sm.refreshDimensionLabels();
        });
      }

      if (btnSave) {
        btnSave.addEventListener("click", () => {
          if (rawFieldErrors.size > 0) {
            renderErrorBanner();
            return;
          }
          const check = D.saveDraft();
          if (!check.valid) {
            renderErrorBanner(check.errors[0]);
            return;
          }
          renderErrorBanner("");
          updateDirtyBadge(true);
        });
      }

      if (btnCancel) {
        btnCancel.addEventListener("click", () => {
          D.cancelDraft();
          clearAllFieldErrors();
          syncAllInputs();
          sm.applyBuildingScale();
          sm.rebuildFacades();
          sm.rebuildInterior();
          preserveRoomJumpDropdown("");
          sm.setActiveDimensionContext({ roomId: selectedRoomId, tab: activeTab });
        });
      }

      if (btnReset) {
        btnReset.addEventListener("click", () => {
          D.resetToDefaults();
          clearAllFieldErrors();
          syncAllInputs();
          sm.applyBuildingScale();
          sm.rebuildFacades();
          sm.rebuildInterior();
          preserveRoomJumpDropdown("");
          sm.setActiveDimensionContext({ roomId: selectedRoomId, tab: activeTab });
        });
      }
    }

    // 7. Keyboard shortcuts: 1-8 tampak kamera, H toggle panel
    window.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
      const keyMap = {
        "1": "iso",
        "2": "front",
        "3": "back",
        "4": "right",
        "5": "left",
        "6": "top",
        "7": "closeup",
        "8": "aerial"
      };
      if (keyMap[e.key]) {
        setActivePresetBtn(keyMap[e.key]);
        cam.goToPreset(keyMap[e.key]);
      } else if (e.key.toLowerCase() === "r") {
        document.getElementById("btn-reset").click();
      } else if (e.key.toLowerCase() === "p") {
        const next = cam.getProjectionMode() === "perspective" ? "orthographic" : "perspective";
        document.querySelector(`[data-proj="${next}"]`).click();
      }
    });
  }

  return { init };
})();
