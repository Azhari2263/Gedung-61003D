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
        if (room) cam.focusRoom(room);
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
