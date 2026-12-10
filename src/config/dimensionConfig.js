/**
 * Konfigurasi, Validasi, Draft State & Persistensi Dimensi Gedung, Ruangan, dan Elemen Bangunan
 * Menjaga kesesuaian arsitektur Gedung.pdf & tata ruang Desain Layout Gedung.pdf tanpa tabrakan struktur.
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.Dimensions = (function () {
  const STORAGE_KEY = "bps3d_dimensions_v1";

  const BASE_BUILDING = {
    widthX: 26.50,     // Lebar utama bangunan (X = -13.25 .. +13.25)
    lengthZ: 51.35,    // Panjang utama bangunan (Z = -25.675 .. +25.675)
    heightY: 16.95     // Tinggi bubungan atap utama (level ground -> puncak utama; atap Dayak ikut proporsional)
  };

  const BASE_ELEMENTS = {
    wallThickness: 0.14,
    singleDoorWidth: 1.00,
    doubleDoorWidth: 1.50,
    doorHeight: 2.15,
    lobbyPortalWidth: 4.20,
    sideWindowWidth: 4.25,
    sideWindowHeight: 2.35,
    backWindowWidth: 3.45,
    backWindowHeight: 2.55,
    corridorWidthL2: 2.05
  };

  const BUILDING_LIMITS = {
    widthX: { min: 19.0, max: 30.0, label: "Lebar Gedung (X)" },
    lengthZ: { min: 38.0, max: 60.0, label: "Panjang Gedung (Z)" },
    heightY: { min: 12.5, max: 23.0, label: "Tinggi Atap Utama (Y)" }
  };

  const ELEMENT_LIMITS = {
    wallThickness: { min: 0.08, max: 0.30, label: "Tebal Dinding" },
    singleDoorWidth: { min: 0.75, max: 1.35, label: "Lebar Pintu Tunggal" },
    doubleDoorWidth: { min: 1.20, max: 2.25, label: "Lebar Pintu Ganda" },
    doorHeight: { min: 1.80, max: 2.75, label: "Tinggi Daun Pintu" },
    lobbyPortalWidth: { min: 3.20, max: 5.00, label: "Lebar Pintu Utama Lobi" },
    sideWindowWidth: { min: 2.00, max: 4.95, label: "Lebar Jendela Samping" },
    sideWindowHeight: { min: 1.10, max: 2.85, label: "Tinggi Jendela Samping" },
    backWindowWidth: { min: 1.80, max: 4.15, label: "Lebar Jendela Belakang" },
    backWindowHeight: { min: 1.10, max: 2.85, label: "Tinggi Jendela Belakang" },
    corridorWidthL2: { min: 1.20, max: 3.10, label: "Lebar Koridor Lantai 2" }
  };

  // Katalog seluruh ruangan Basement, Lantai 1, dan Lantai 2 beserta batas aman anti-tabrakan
  const ROOM_CATALOG = [
    // BASEMENT (yBot = 0.05, tinggi dinding bersih maks 1.66 m di bawah plat L1)
    { id: "bs_mushola", floor: "basement", name: "Mushola (Cowok & Cewek)", bx0: 2.50, bx1: 13.00, bz0: -25.30, bz1: -13.45, bh: 1.62, ax: "x1", az: "z0", minW: 5.50, maxW: 10.50, minL: 6.00, maxL: 11.85, minH: 1.20, maxH: 1.66 },
    { id: "bs_taman", floor: "basement", name: "Taman", bx0: -2.45, bx1: 2.45, bz0: -25.30, bz1: -19.45, bh: 1.62, ax: "center", az: "z0", minW: 2.60, maxW: 4.90, minL: 3.00, maxL: 5.85, minH: 1.20, maxH: 1.66 },
    { id: "bs_kolam", floor: "basement", name: "Kolam", bx0: -2.45, bx1: 2.45, bz0: -19.40, bz1: -13.45, bh: 1.62, ax: "center", az: "z1", minW: 2.60, maxW: 4.90, minL: 3.00, maxL: 5.95, minH: 1.20, maxH: 1.66 },
    { id: "bs_wudhu", floor: "basement", name: "Wudhu & Toilet", bx0: 7.50, bx1: 13.00, bz0: -13.425, bz1: -7.425, bh: 1.62, ax: "x1", az: "center", minW: 3.60, maxW: 6.40, minL: 4.60, maxL: 6.00, minH: 1.20, maxH: 1.66 },
    { id: "bs_tangga", floor: "basement", name: "Tangga & Panel Listrik", bx0: -2.50, bx1: 2.50, bz0: -13.40, bz1: -7.45, bh: 1.62, ax: "center", az: "z0", minW: 4.00, maxW: 5.40, minL: 5.00, maxL: 6.40, minH: 1.20, maxH: 1.66 },
    { id: "bs_genset", floor: "basement", name: "Area Genset", bx0: 7.50, bx1: 13.00, bz0: -7.425, bz1: -1.425, bh: 1.62, ax: "x1", az: "center", minW: 3.60, maxW: 6.40, minL: 4.80, maxL: 6.00, minH: 1.20, maxH: 1.66 },
    { id: "bs_pantry", floor: "basement", name: "Pantry / Smoking", bx0: -13.00, bx1: -7.50, bz0: -25.30, bz1: -19.425, bh: 1.62, ax: "x0", az: "z0", minW: 3.80, maxW: 7.20, minL: 4.00, maxL: 5.88, minH: 1.20, maxH: 1.66 },
    { id: "bs_serbaguna", floor: "basement", name: "Ruang Serba Guna", bx0: -13.00, bx1: -7.50, bz0: -19.425, bz1: -7.425, bh: 1.62, ax: "x0", az: "center", minW: 3.80, maxW: 7.40, minL: 6.00, maxL: 12.00, minH: 1.20, maxH: 1.66 },
    { id: "bs_gudang", floor: "basement", name: "Gudang Basement", bx0: -13.00, bx1: -7.50, bz0: -7.425, bz1: 4.575, bh: 1.62, ax: "x0", az: "center", minW: 3.80, maxW: 7.40, minL: 6.00, maxL: 12.00, minH: 1.20, maxH: 1.66 },
    { id: "bs_parkir", floor: "basement", name: "Parkir Motor & Mobil", bx0: -2.50, bx1: 13.00, bz0: -7.425, bz1: 10.575, bh: 1.62, ax: "center", az: "center", minW: 10.00, maxW: 15.50, minL: 12.00, maxL: 18.00, minH: 1.20, maxH: 1.66 },
    { id: "bs_arsip", floor: "basement", name: "Ruang Arsip", bx0: 2.50, bx1: 13.00, bz0: 10.575, bz1: 16.575, bh: 1.62, ax: "x1", az: "z1", minW: 5.50, maxW: 10.50, minL: 4.20, maxL: 6.00, minH: 1.20, maxH: 1.66 },
    { id: "bs_aula", floor: "basement", name: "Ruang Aula (Basement)", bx0: -2.50, bx1: 13.00, bz0: 16.575, bz1: 25.35, bh: 1.62, ax: "x1", az: "z1", minW: 8.50, maxW: 15.50, minL: 6.00, maxL: 8.78, minH: 1.20, maxH: 1.66 },
    { id: "bs_freeway", floor: "basement", name: "Jalur Freeway Basement", bx0: -13.00, bx1: -2.50, bz0: 4.575, bz1: 25.35, bh: 1.62, ax: "x0", az: "center", minW: 6.00, maxW: 10.50, minL: 12.00, maxL: 20.78, minH: 1.20, maxH: 1.66 },

    // LANTAI 1 (y = 2.25, tinggi dinding maks 3.55 m di bawah plafon L2)
    { id: "l1_lobi", floor: "lantai1", name: "Lobi Utama & Resepsionis", bx0: -2.50, bx1: 7.50, bz0: 20.50, bz1: 25.35, bh: 3.45, ax: "x1", az: "z1", minW: 6.00, maxW: 10.00, minL: 3.60, maxL: 5.50, minH: 2.20, maxH: 3.55 },
    { id: "l1_pst", floor: "lantai1", name: "Pelayanan Statistik Terpadu (PST)", bx0: -13.05, bx1: -2.50, bz0: 20.50, bz1: 25.35, bh: 3.45, ax: "x0", az: "z1", minW: 6.00, maxW: 10.55, minL: 3.20, maxL: 4.85, minH: 2.20, maxH: 3.55 },
    { id: "l1_rapat", floor: "lantai1", name: "R. Rapat (Lt. 1)", bx0: -2.50, bx1: 2.50, bz0: 16.575, bz1: 20.50, bh: 3.45, ax: "center", az: "z0", minW: 3.80, maxW: 5.00, minL: 3.20, maxL: 4.90, minH: 2.20, maxH: 3.55 },
    { id: "l1_konsultasi", floor: "lantai1", name: "Ruang Konsultasi", bx0: -7.50, bx1: -2.50, bz0: 16.575, bz1: 20.50, bh: 3.45, ax: "center", az: "z0", minW: 3.80, maxW: 5.00, minL: 3.20, maxL: 4.90, minH: 2.20, maxH: 3.55 },
    { id: "l1_kabid1", floor: "lantai1", name: "R. Kabid I", bx0: -13.05, bx1: -7.50, bz0: 16.575, bz1: 22.00, bh: 3.45, ax: "x0", az: "z0", minW: 4.00, maxW: 6.20, minL: 4.00, maxL: 6.20, minH: 2.20, maxH: 3.55 },
    { id: "l1_p3k", floor: "lantai1", name: "R. Kesehatan / P3K & Playground", bx0: 10.10, bx1: 13.05, bz0: 20.20, bz1: 25.25, bh: 3.45, ax: "x1", az: "z0", minW: 2.30, maxW: 4.00, minL: 3.80, maxL: 5.05, minH: 2.20, maxH: 3.55 },
    { id: "l1_laktasi", floor: "lantai1", name: "R. Laktasi", bx0: 7.60, bx1: 10.00, bz0: 23.00, bz1: 25.25, bh: 3.45, ax: "x1", az: "z1", minW: 1.80, maxW: 3.40, minL: 1.80, maxL: 3.40, minH: 2.20, maxH: 3.55 },
    { id: "l1_tangga_depan", floor: "lantai1", name: "Tangga Depan", bx0: 7.50, bx1: 13.05, bz0: 16.575, bz1: 20.20, bh: 3.45, ax: "x1", az: "center", minW: 4.40, maxW: 6.00, minL: 3.10, maxL: 3.63, minH: 2.20, maxH: 3.55 },
    { id: "l1_toilet_depan", floor: "lantai1", name: "Toilet Depan (Pria & Wanita)", bx0: 7.50, bx1: 13.05, bz0: 10.575, bz1: 16.575, bh: 3.45, ax: "x1", az: "center", minW: 4.20, maxW: 6.50, minL: 4.80, maxL: 6.00, minH: 2.20, maxH: 3.55 },
    { id: "l1_intersection", floor: "lantai1", name: "Intersection", bx0: 3.60, bx1: 7.50, bz0: 6.575, bz1: 10.575, bh: 3.45, ax: "center", az: "center", minW: 2.60, maxW: 4.80, minL: 2.60, maxL: 5.20, minH: 2.20, maxH: 3.55 },
    { id: "l1_kabag_umum", floor: "lantai1", name: "R. Kabag Umum", bx0: 7.50, bx1: 13.05, bz0: 4.575, bz1: 10.575, bh: 3.45, ax: "x1", az: "center", minW: 4.00, maxW: 6.20, minL: 4.50, maxL: 6.00, minH: 2.20, maxH: 3.55 },
    { id: "l1_umum", floor: "lantai1", name: "Ruang Kerja Bagian Umum", bx0: 2.50, bx1: 13.05, bz0: -25.35, bz1: 4.575, bh: 3.45, ax: "x1", az: "z0", minW: 7.50, maxW: 10.55, minL: 20.00, maxL: 29.93, minH: 2.20, maxH: 3.55 },
    { id: "l1_teknis", floor: "lantai1", name: "R. Bagian Teknis", bx0: -13.05, bx1: -2.50, bz0: -25.35, bz1: 16.575, bh: 3.45, ax: "x0", az: "z0", minW: 7.50, maxW: 10.55, minL: 28.00, maxL: 41.93, minH: 2.20, maxH: 3.55 },
    { id: "l1_server", floor: "lantai1", name: "Ruang Server", bx0: -2.50, bx1: 2.50, bz0: 0.40, bz1: 6.40, bh: 3.45, ax: "x1", az: "z0", minW: 3.60, maxW: 6.00, minL: 4.20, maxL: 7.00, minH: 2.20, maxH: 3.55 },
    { id: "l1_kabid2", floor: "lantai1", name: "R. Kabid II", bx0: -2.50, bx1: 2.50, bz0: -5.20, bz1: 0.40, bh: 3.45, ax: "x1", az: "center", minW: 3.80, maxW: 5.80, minL: 4.20, maxL: 5.60, minH: 2.20, maxH: 3.55 },
    { id: "l1_tangga_tengah", floor: "lantai1", name: "Tangga Tengah", bx0: -2.50, bx1: 2.50, bz0: -10.80, bz1: -5.20, bh: 3.45, ax: "center", az: "center", minW: 4.20, maxW: 5.20, minL: 4.80, maxL: 5.60, minH: 2.20, maxH: 3.55 },
    { id: "l1_pantri", floor: "lantai1", name: "Pantri", bx0: -2.50, bx1: 2.50, bz0: -13.40, bz1: -10.80, bh: 3.45, ax: "center", az: "center", minW: 3.60, maxW: 5.60, minL: 2.00, maxL: 2.60, minH: 2.20, maxH: 3.55 },
    { id: "l1_toilet_utama", floor: "lantai1", name: "Toilet Utama (Pria & Wanita)", bx0: -2.50, bx1: 2.50, bz0: -25.35, bz1: -16.40, bh: 3.45, ax: "center", az: "z0", minW: 4.20, maxW: 5.40, minL: 6.50, maxL: 8.95, minH: 2.20, maxH: 3.55 },

    // LANTAI 2 (y = 6.40, standar maks 4.08 m; Aula Besar double-height maks 7.70 m)
    { id: "l2_aula", floor: "lantai2", name: "Aula Besar (Double-Height 2 Lantai)", bx0: -13.05, bx1: 2.50, bz0: -4.60, bz1: 16.575, bh: 7.70, ax: "x0", az: "z0", minW: 11.00, maxW: 15.55, minL: 16.00, maxL: 21.18, minH: 4.20, maxH: 7.75 },
    { id: "l2_gudang", floor: "lantai2", name: "Gudang (Lt. 2)", bx0: -13.05, bx1: -2.50, bz0: -13.425, bz1: -4.60, bh: 4.00, ax: "x0", az: "z1", minW: 6.50, maxW: 10.55, minL: 5.00, maxL: 8.83, minH: 2.40, maxH: 4.08 },
    { id: "l2_rapat", floor: "lantai2", name: "R. Rapat (Lt. 2)", bx0: -13.05, bx1: -2.50, bz0: -25.35, bz1: -13.425, bh: 4.00, ax: "x0", az: "z0", minW: 7.50, maxW: 10.55, minL: 8.00, maxL: 11.93, minH: 2.40, maxH: 4.08 },
    { id: "l2_toilet_utama", floor: "lantai2", name: "Toilet Utama (Lt. 2)", bx0: -2.50, bx1: 2.50, bz0: -25.35, bz1: -16.40, bh: 4.00, ax: "center", az: "z0", minW: 4.20, maxW: 5.40, minL: 6.50, maxL: 8.95, minH: 2.40, maxH: 4.08 },
    { id: "l2_pengolahan1", floor: "lantai2", name: "Ruang Pengolahan 1", bx0: 2.50, bx1: 13.05, bz0: -25.35, bz1: -19.425, bh: 4.00, ax: "x1", az: "z0", minW: 7.00, maxW: 10.55, minL: 4.50, maxL: 5.93, minH: 2.40, maxH: 4.08 },
    { id: "l2_dwp", floor: "lantai2", name: "Ruang DWP", bx0: 4.55, bx1: 13.05, bz0: -19.425, bz1: -13.425, bh: 4.00, ax: "x1", az: "center", minW: 5.50, maxW: 9.35, minL: 4.40, maxL: 6.00, minH: 2.40, maxH: 4.08, corridorLinked: true },
    { id: "l2_pelatihan", floor: "lantai2", name: "Ruang Rapat / Pelatihan", bx0: 4.55, bx1: 13.05, bz0: -13.425, bz1: -1.425, bh: 4.00, ax: "x1", az: "center", minW: 6.20, maxW: 9.35, minL: 8.00, maxL: 12.00, minH: 2.40, maxH: 4.08, corridorLinked: true },
    { id: "l2_studio", floor: "lantai2", name: "Ruang Studio", bx0: 4.55, bx1: 13.05, bz0: -1.425, bz1: 4.575, bh: 4.00, ax: "x1", az: "center", minW: 5.20, maxW: 9.35, minL: 4.20, maxL: 6.00, minH: 2.40, maxH: 4.08, corridorLinked: true },
    { id: "l2_mako", floor: "lantai2", name: "Ruang Mako / Agro / Toko", bx0: 4.55, bx1: 13.05, bz0: 4.575, bz1: 10.575, bh: 4.00, ax: "x1", az: "center", minW: 5.00, maxW: 9.35, minL: 4.20, maxL: 6.00, minH: 2.40, maxH: 4.08, corridorLinked: true },
    { id: "l2_inspirasi", floor: "lantai2", name: "Ruang Inspirasi", bx0: 4.55, bx1: 13.05, bz0: 10.575, bz1: 16.575, bh: 4.00, ax: "x1", az: "center", minW: 5.50, maxW: 9.35, minL: 4.20, maxL: 6.00, minH: 2.40, maxH: 4.08, corridorLinked: true },
    { id: "l2_sound", floor: "lantai2", name: "Ruang Sound System", bx0: -6.00, bx1: 2.50, bz0: 16.575, bz1: 18.45, bh: 4.00, ax: "x1", az: "z0", minW: 5.00, maxW: 8.50, minL: 1.50, maxL: 2.25, minH: 2.40, maxH: 4.08 },
    { id: "l2_tunggu", floor: "lantai2", name: "Ruang Tunggu", bx0: -1.50, bx1: 2.50, bz0: 18.45, bz1: 21.75, bh: 4.00, ax: "x0", az: "center", minW: 2.80, maxW: 4.20, minL: 2.40, maxL: 3.30, minH: 2.40, maxH: 4.08 },
    { id: "l2_sekretaris", floor: "lantai2", name: "Ruang Sekretaris", bx0: -6.00, bx1: -1.50, bz0: 18.45, bz1: 21.75, bh: 4.00, ax: "x0", az: "center", minW: 3.20, maxW: 4.50, minL: 2.40, maxL: 3.30, minH: 2.40, maxH: 4.08 },
    { id: "l2_kepala", floor: "lantai2", name: "Ruang Kepala", bx0: -13.05, bx1: -6.00, bz0: 19.65, bz1: 25.35, bh: 4.00, ax: "x0", az: "z1", minW: 5.20, maxW: 7.05, minL: 4.40, maxL: 5.70, minH: 2.40, maxH: 4.08 },
    { id: "l2_rapat_kepala", floor: "lantai2", name: "Ruang Rapat Kepala", bx0: -6.00, bx1: 2.50, bz0: 21.75, bz1: 25.35, bh: 4.00, ax: "x0", az: "z1", minW: 6.20, maxW: 8.85, minL: 2.90, maxL: 3.60, minH: 2.40, maxH: 4.08 },
    { id: "l2_merokok", floor: "lantai2", name: "Ruang Merokok (Teras Lt. 2)", bx0: -4.20, bx1: 4.20, bz0: 25.75, bz1: 31.10, bh: 4.00, ax: "center", az: "z0", minW: 4.50, maxW: 8.40, minL: 3.50, maxL: 5.35, minH: 2.40, maxH: 4.08 }
  ];

  const roomById = {};
  const roomByName = {};
  ROOM_CATALOG.forEach((r) => {
    r.bw = Number((r.bx1 - r.bx0).toFixed(2));
    r.bl = Number((r.bz1 - r.bz0).toFixed(2));
    roomById[r.id] = r;
    roomByName[r.name] = r;
  });

  function cloneState(src) {
    return JSON.parse(JSON.stringify(src));
  }

  function makeDefaultState() {
    const rooms = {};
    ROOM_CATALOG.forEach((r) => {
      rooms[r.id] = { w: r.bw, l: r.bl, h: r.bh };
    });
    return {
      building: { ...BASE_BUILDING },
      elements: { ...BASE_ELEMENTS },
      rooms,
      labels: {
        visible: false,          // Label dimensi default dapat dinyalakan langsung oleh user
        scope: "all",            // "all" | "building" | "rooms"
        showBuilding: true,
        showElementTarget: true,
        activeElementKey: "corridorWidthL2",
        hiddenRoomIds: []        // ID ruangan yang label dimensinya disembunyikan secara spesifik
      }
    };
  }

  function loadPersisted() {
    const def = makeDefaultState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      if (parsed.building) {
        Object.keys(BASE_BUILDING).forEach((k) => {
          const val = Number(parsed.building[k]);
          const lim = BUILDING_LIMITS[k];
          if (Number.isFinite(val) && val >= lim.min && val <= lim.max) {
            def.building[k] = Number(val.toFixed(2));
          }
        });
      }
      if (parsed.elements) {
        Object.keys(BASE_ELEMENTS).forEach((k) => {
          const val = Number(parsed.elements[k]);
          const lim = ELEMENT_LIMITS[k];
          if (Number.isFinite(val) && val >= lim.min && val <= lim.max) {
            def.elements[k] = Number(val.toFixed(2));
          }
        });
      }
      if (parsed.rooms) {
        ROOM_CATALOG.forEach((r) => {
          const sr = parsed.rooms[r.id];
          if (!sr) return;
          const nw = Number(sr.w), nl = Number(sr.l), nh = Number(sr.h);
          if (Number.isFinite(nw) && nw >= r.minW && nw <= r.maxW) def.rooms[r.id].w = Number(nw.toFixed(2));
          if (Number.isFinite(nl) && nl >= r.minL && nl <= r.maxL) def.rooms[r.id].l = Number(nl.toFixed(2));
          if (Number.isFinite(nh) && nh >= r.minH && nh <= r.maxH) def.rooms[r.id].h = Number(nh.toFixed(2));
        });
      }
      if (parsed.labels) {
        if (typeof parsed.labels.visible === "boolean") def.labels.visible = parsed.labels.visible;
        if (["all", "building", "rooms"].includes(parsed.labels.scope)) def.labels.scope = parsed.labels.scope;
        if (typeof parsed.labels.showBuilding === "boolean") def.labels.showBuilding = parsed.labels.showBuilding;
        if (typeof parsed.labels.showElementTarget === "boolean") def.labels.showElementTarget = parsed.labels.showElementTarget;
        if (Array.isArray(parsed.labels.hiddenRoomIds)) {
          def.labels.hiddenRoomIds = parsed.labels.hiddenRoomIds.filter((id) => Boolean(roomById[id]));
        }
      }
    } catch (_err) {
      // Abaikan jika localStorage diblokir
    }
    return def;
  }

  let savedState = loadPersisted();
  let draftState = cloneState(savedState);

  function validateNumeric(val, lim, label) {
    if (!Number.isFinite(val)) {
      return `${label} harus berupa angka yang valid (satuan meter).`;
    }
    if (val < lim.min || val > lim.max) {
      return `${label} harus berada pada rentang aman ${lim.min.toFixed(2)} m – ${lim.max.toFixed(2)} m untuk mencegah tabrakan struktur.`;
    }
    return null;
  }

  function validateAll(state = draftState) {
    const errors = [];
    Object.keys(BUILDING_LIMITS).forEach((k) => {
      const err = validateNumeric(Number(state.building[k]), BUILDING_LIMITS[k], BUILDING_LIMITS[k].label);
      if (err) errors.push(err);
    });
    Object.keys(ELEMENT_LIMITS).forEach((k) => {
      const err = validateNumeric(Number(state.elements[k]), ELEMENT_LIMITS[k], ELEMENT_LIMITS[k].label);
      if (err) errors.push(err);
    });
    // Cegah tinggi pintu melampaui batas dinding Lantai 1
    if (Number(state.elements.doorHeight) >= 3.30) {
      errors.push("Tinggi daun pintu harus lebih rendah dari plafon Lantai 1 (maks 2.75 m).");
    }
    ROOM_CATALOG.forEach((r) => {
      const dim = state.rooms[r.id];
      if (!dim) return;
      const ew = validateNumeric(Number(dim.w), { min: r.minW, max: r.maxW }, `${r.name} (Lebar X)`);
      const el = validateNumeric(Number(dim.l), { min: r.minL, max: r.maxL }, `${r.name} (Panjang Z)`);
      const eh = validateNumeric(Number(dim.h), { min: r.minH, max: r.maxH }, `${r.name} (Tinggi Y)`);
      if (ew) errors.push(ew);
      if (el) errors.push(el);
      if (eh) errors.push(eh);

      // Pastikan ruangan koridor-linked tidak membuat koridor L2 < 1.20 m
      if (r.corridorLinked) {
        const impliedCorrX = r.bx1 - Number(dim.w);
        if (impliedCorrX - 2.50 < 1.15) {
          errors.push(`Lebar ${r.name} tidak boleh mempersempit koridor Lantai 2 di bawah 1.20 m.`);
        }
      }
    });
    return { valid: errors.length === 0, errors };
  }

  function getBuildingScales(state = draftState) {
    return {
      sx: Number(state.building.widthX) / BASE_BUILDING.widthX,
      sy: Number(state.building.heightY) / BASE_BUILDING.heightY,
      sz: Number(state.building.lengthZ) / BASE_BUILDING.lengthZ
    };
  }

  /**
   * Menghitung koordinat ruang efektif dalam koordinat lokal bangunan (memperhitungkan koridor L2 jika terhubung)
   */
  function getRoomBox(roomId, state = draftState) {
    const def = roomById[roomId];
    if (!def) return null;
    const dim = (state.rooms && state.rooms[roomId]) || { w: def.bw, l: def.bl, h: def.bh };
    let targetW = THREE.MathUtils.clamp(Number(dim.w) || def.bw, def.minW, def.maxW);
    const targetL = THREE.MathUtils.clamp(Number(dim.l) || def.bl, def.minL, def.maxL);
    const targetH = THREE.MathUtils.clamp(Number(dim.h) || def.bh, def.minH, def.maxH);

    // Bila ruangan terhubung ke koridor Lantai 2 dan lebar ruangan belum di-override terpisah dari koridor
    if (def.corridorLinked) {
      const corrW = THREE.MathUtils.clamp(
        Number(state.elements.corridorWidthL2) || BASE_ELEMENTS.corridorWidthL2,
        ELEMENT_LIMITS.corridorWidthL2.min,
        ELEMENT_LIMITS.corridorWidthL2.max
      );
      const corrEdgeX = 2.50 + corrW;
      const roomDefaultAtCorr = def.bx1 - corrEdgeX;
      if (Math.abs(targetW - def.bw) < 0.015) {
        targetW = THREE.MathUtils.clamp(roomDefaultAtCorr, def.minW, def.maxW);
      }
    }

    let x0 = def.bx0, x1 = def.bx1;
    if (def.ax === "x0") {
      x0 = def.bx0;
      x1 = def.bx0 + targetW;
    } else if (def.ax === "x1") {
      x1 = def.bx1;
      x0 = def.bx1 - targetW;
    } else {
      const cx = (def.bx0 + def.bx1) * 0.5;
      x0 = cx - targetW * 0.5;
      x1 = cx + targetW * 0.5;
    }

    let z0 = def.bz0, z1 = def.bz1;
    if (def.az === "z0") {
      z0 = def.bz0;
      z1 = def.bz0 + targetL;
    } else if (def.az === "z1") {
      z1 = def.bz1;
      z0 = def.bz1 - targetL;
    } else {
      const cz = (def.bz0 + def.bz1) * 0.5;
      z0 = cz - targetL * 0.5;
      z1 = cz + targetL * 0.5;
    }

    return {
      def,
      x0, x1, z0, z1,
      w: Number((x1 - x0).toFixed(2)),
      l: Number((z1 - z0).toFixed(2)),
      h: Number(targetH.toFixed(2))
    };
  }

  function hasUnsavedChanges() {
    return (
      JSON.stringify(draftState.building) !== JSON.stringify(savedState.building) ||
      JSON.stringify(draftState.elements) !== JSON.stringify(savedState.elements) ||
      JSON.stringify(draftState.rooms) !== JSON.stringify(savedState.rooms)
    );
  }

  function saveDraft() {
    const check = validateAll(draftState);
    if (!check.valid) return check;
    savedState = cloneState(draftState);
    persistSaved();
    return { valid: true, errors: [] };
  }

  function cancelDraft() {
    const keepLabels = cloneState(draftState.labels);
    draftState = cloneState(savedState);
    draftState.labels = keepLabels;
    return draftState;
  }

  function resetToDefaults() {
    const keepLabels = cloneState(draftState.labels);
    draftState = makeDefaultState();
    draftState.labels = keepLabels;
    savedState = cloneState(draftState);
    persistSaved();
    return draftState;
  }

  function persistSaved() {
    try {
      const toStore = cloneState(savedState);
      toStore.labels = cloneState(draftState.labels);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
    } catch (_err) {
      // Abaikan jika penyimpanan gagal
    }
  }

  function isRoomLabelHidden(roomId) {
    return draftState.labels.hiddenRoomIds.includes(roomId);
  }

  function setRoomLabelVisible(roomId, visible) {
    const set = new Set(draftState.labels.hiddenRoomIds);
    if (visible) set.delete(roomId);
    else set.add(roomId);
    draftState.labels.hiddenRoomIds = Array.from(set);
    persistSaved();
  }

  function setLabelConfig(patch) {
    Object.assign(draftState.labels, patch);
    persistSaved();
  }

  return {
    BASE_BUILDING,
    BASE_ELEMENTS,
    BUILDING_LIMITS,
    ELEMENT_LIMITS,
    ROOM_CATALOG,
    getState: () => draftState,
    getSavedState: () => savedState,
    getRoomMeta: (id) => roomById[id] || null,
    getRoomMetaByName: (name) => roomByName[name] || null,
    getRoomsForFloor: (floorKey) => ROOM_CATALOG.filter((r) => r.floor === floorKey),
    getBuildingScales,
    getRoomBox,
    validateAll,
    hasUnsavedChanges,
    saveDraft,
    cancelDraft,
    resetToDefaults,
    isRoomLabelHidden,
    setRoomLabelVisible,
    setLabelConfig
  };
})();
