/**
 * Kontroler Kamera 3D Interaktif: Orbit 360°, Pan, Zoom, Perspektif/Ortografik, FOV, & Preset Tampak
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.CameraController = (function () {
  let perspCam, orthoCam, activeCam, controls, container;
  let projectionMode = "perspective";
  let autoRotate = false;
  let animState = null;

  // Pusat bangunan utama berada di sekitar (0, 8, 4)
  const presets = {
    iso: {
      label: "Isometrik",
      pos: [45, 25, 76],
      target: [-1, 7.5, 14],
      orthoSpan: 68
    },
    front: {
      label: "Tampak Depan",
      pos: [0, 10.2, 88],
      target: [0, 9.5, 12],
      orthoSpan: 34
    },
    back: {
      label: "Tampak Belakang",
      pos: [0, 10.5, -72],
      target: [0, 9.5, 0],
      orthoSpan: 34
    },
    right: {
      label: "Tampak Kanan",
      pos: [74, 10, 7],
      target: [0, 8.5, 7],
      orthoSpan: 50
    },
    left: {
      label: "Tampak Kiri",
      pos: [-74, 10, 7],
      target: [0, 8.5, 7],
      orthoSpan: 50
    },
    top: {
      label: "Tampak Atas",
      pos: [0, 95, 14.01],
      target: [0, 0, 14],
      orthoSpan: 62
    },
    closeup: {
      label: "Close Up Teras",
      pos: [-16, 11.5, 48],
      target: [0, 10, 27],
      orthoSpan: 28
    },
    aerial: {
      label: "Depan Atas (Site)",
      pos: [0, 32, 82],
      target: [0, 5, 22],
      orthoSpan: 58
    }
  };

  const floorPresets = {
    full: presets.iso,
    basement: {
      pos: [34, 30, 44],
      target: [3.5, 0.8, 0.5],
      orthoSpan: 58
    },
    lantai1: {
      pos: [36, 33, 46],
      target: [3.5, 3.6, 1.0],
      orthoSpan: 58
    },
    lantai2: {
      pos: [38, 39, 48],
      target: [3.5, 9.0, 2.0],
      orthoSpan: 60
    }
  };

  function makeControls(cam) {
    if (controls) controls.dispose();
    controls = new THREE.OrbitControls(cam, container);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.78;
    controls.panSpeed = 0.85;
    controls.zoomSpeed = 1.05;
    controls.minDistance = 1.8;
    controls.maxDistance = 195;
    controls.maxPolarAngle = Math.PI * 0.495; // Cegah kamera menembus bawah tanah
    controls.minPolarAngle = 0.01;
    controls.screenSpacePanning = true;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.9;
    // Dukungan sentuh mobile lengkap
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN
    };
    return controls;
  }

  function updateOrthoFrustum(span) {
    const aspect = container.clientWidth / Math.max(1, container.clientHeight);
    const halfH = span * 0.5;
    const halfW = halfH * aspect;
    orthoCam.left = -halfW;
    orthoCam.right = halfW;
    orthoCam.top = halfH;
    orthoCam.bottom = -halfH;
    orthoCam.updateProjectionMatrix();
  }

  function init(containerEl) {
    container = containerEl;
    const aspect = container.clientWidth / Math.max(1, container.clientHeight);
    perspCam = new THREE.PerspectiveCamera(44, aspect, 0.4, 550);
    orthoCam = new THREE.OrthographicCamera(-32 * aspect, 32 * aspect, 32, -32, 0.4, 550);

    const p = presets.iso;
    perspCam.position.set(...p.pos);
    orthoCam.position.set(...p.pos);
    activeCam = perspCam;

    makeControls(activeCam);
    controls.target.set(...p.target);
    controls.update();
  }

  function animateTo(posVec, lookVec, orthoSpan = 42, duration = 680) {
    animState = {
      startPos: activeCam.position.clone(),
      endPos: posVec,
      startTarget: controls.target.clone(),
      endTarget: lookVec,
      startZoom: orthoCam.zoom,
      startTime: performance.now(),
      duration,
      orthoSpan
    };
  }

  function goToPreset(key, instant = false) {
    const p = presets[key] || presets.iso;
    let targetPos = new THREE.Vector3(...p.pos);
    let targetLook = new THREE.Vector3(...p.target);
    let orthoSpan = p.orthoSpan;

    const sm = window.BPS3D.SceneManager;
    const floorMode = sm && sm.getFloorMode ? sm.getFloorMode() : "full";
    if (key === "top" && floorMode !== "full") {
      const fy = floorMode === "basement" ? 0.8 : floorMode === "lantai1" ? 3.5 : 8.5;
      const desktopOffset = window.innerWidth > 820 ? 5.2 : 0;
      targetPos = new THREE.Vector3(desktopOffset, fy + 76, 1.51);
      targetLook = new THREE.Vector3(desktopOffset, fy, 1.5);
      orthoSpan = 64;
    }

    if (instant) {
      activeCam.position.copy(targetPos);
      controls.target.copy(targetLook);
      if (projectionMode === "orthographic") {
        updateOrthoFrustum(orthoSpan);
        orthoCam.zoom = 1;
        orthoCam.updateProjectionMatrix();
      }
      controls.update();
      return;
    }

    animateTo(targetPos, targetLook, orthoSpan, 680);
  }

  function goToFloorPreset(floorKey) {
    const p = floorPresets[floorKey] || floorPresets.full;
    animateTo(new THREE.Vector3(...p.pos), new THREE.Vector3(...p.target), p.orthoSpan, 720);
  }

  function focusRoom(room) {
    if (!room) return;
    const [tx, ty, tz] = room.target;
    const [ox, oy, oz] = room.camOffset || [11, 10, 13];
    const lookY = Math.max(0.5, ty - 1.8);
    // Geser sedikit target secara lateral agar ruangan tidak tertutup panel kontrol di sisi kanan desktop
    const panShift = window.innerWidth > 820 ? 1.8 : 0;
    const lookVec = new THREE.Vector3(tx + panShift, lookY, tz);
    const posVec = new THREE.Vector3(tx + ox + panShift, lookY + oy, tz + oz);
    animateTo(posVec, lookVec, 22, 680);
  }

  function setProjection(mode) {
    if (mode === projectionMode) return;
    const curPos = activeCam.position.clone();
    const curTarget = controls.target.clone();
    const dist = curPos.distanceTo(curTarget);

    projectionMode = mode;
    if (mode === "orthographic") {
      // Samakan bingkai ortografik dengan jarak & FOV perspektif saat ini
      const span = 2 * dist * Math.tan(THREE.MathUtils.degToRad(perspCam.fov * 0.5));
      orthoCam.position.copy(curPos);
      orthoCam.zoom = 1;
      updateOrthoFrustum(span);
      activeCam = orthoCam;
    } else {
      perspCam.position.copy(curPos);
      activeCam = perspCam;
    }

    makeControls(activeCam);
    controls.target.copy(curTarget);
    controls.update();
  }

  function setFov(deg) {
    perspCam.fov = deg;
    perspCam.updateProjectionMatrix();
  }

  function setAutoRotate(enabled) {
    autoRotate = enabled;
    if (controls) controls.autoRotate = enabled;
  }

  function zoomStep(factor) {
    if (projectionMode === "orthographic") {
      orthoCam.zoom = THREE.MathUtils.clamp(orthoCam.zoom * (1 / factor), 0.35, 6.0);
      orthoCam.updateProjectionMatrix();
      return;
    }
    const offset = activeCam.position.clone().sub(controls.target);
    const nextLen = THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance);
    offset.setLength(nextLen);
    activeCam.position.copy(controls.target).add(offset);
    controls.update();
  }

  function panStep(dx, dy) {
    const offset = activeCam.position.clone().sub(controls.target);
    const forward = offset.clone().normalize();
    const right = new THREE.Vector3().crossVectors(activeCam.up, forward).normalize();
    const up = new THREE.Vector3().crossVectors(forward, right).normalize();
    const scale = projectionMode === "orthographic" ? 3.0 / orthoCam.zoom : offset.length() * 0.06;
    const move = right.multiplyScalar(dx * scale).add(up.multiplyScalar(dy * scale));
    activeCam.position.add(move);
    controls.target.add(move);
    controls.update();
  }

  function rotateStep(dAzimuth) {
    const offset = activeCam.position.clone().sub(controls.target);
    const cos = Math.cos(dAzimuth);
    const sin = Math.sin(dAzimuth);
    const nx = offset.x * cos - offset.z * sin;
    const nz = offset.x * sin + offset.z * cos;
    offset.x = nx;
    offset.z = nz;
    activeCam.position.copy(controls.target).add(offset);
    controls.update();
  }

  function resize(w, h) {
    const aspect = w / Math.max(1, h);
    perspCam.aspect = aspect;
    perspCam.updateProjectionMatrix();
    const curH = orthoCam.top - orthoCam.bottom;
    updateOrthoFrustum(curH);
  }

  function update(nowMs) {
    if (animState) {
      const t = Math.min(1, (nowMs - animState.startTime) / animState.duration);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      activeCam.position.lerpVectors(animState.startPos, animState.endPos, ease);
      controls.target.lerpVectors(animState.startTarget, animState.endTarget, ease);
      if (projectionMode === "orthographic") {
        updateOrthoFrustum(animState.orthoSpan);
        orthoCam.zoom = THREE.MathUtils.lerp(animState.startZoom, 1, ease);
        orthoCam.updateProjectionMatrix();
      }
      if (t >= 1) animState = null;
    }
    controls.update();
  }

  return {
    init,
    goToPreset,
    goToFloorPreset,
    focusRoom,
    setProjection,
    setFov,
    setAutoRotate,
    zoomStep,
    panStep,
    rotateStep,
    resize,
    update,
    getActiveCamera: () => activeCam,
    getPresets: () => presets,
    getProjectionMode: () => projectionMode
  };
})();
