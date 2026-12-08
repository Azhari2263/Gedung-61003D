/**
 * Titik Masuk Aplikasi Visualisasi 3D Interaktif Gedung BPS Provinsi Kalimantan Barat
 */
(function () {
  function boot() {
    const viewport = document.getElementById("viewport");
    const loadingEl = document.getElementById("loading-overlay");

    const { renderer, scene } = window.BPS3D.SceneManager.init(viewport);
    window.BPS3D.CameraController.init(viewport);
    window.BPS3D.UI.init();

    function handleResize() {
      const w = viewport.clientWidth;
      const h = viewport.clientHeight;
      window.BPS3D.SceneManager.resize(w, h);
      window.BPS3D.CameraController.resize(w, h);
    }
    window.addEventListener("resize", handleResize);

    // Sembunyikan overlay pemuatan setelah frame pertama siap
    requestAnimationFrame(() => {
      loadingEl.classList.add("hidden");
    });

    function animate(nowMs) {
      requestAnimationFrame(animate);
      const timeSec = nowMs * 0.001;
      window.BPS3D.Site.updateAnimation(timeSec);
      window.BPS3D.CameraController.update(nowMs);
      renderer.render(scene, window.BPS3D.CameraController.getActiveCamera());
    }
    requestAnimationFrame(animate);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
