/**
 * Spesifikasi Geometris & Material Gedung BPS Provinsi Kalimantan Barat
 * Sumber acuan tunggal: Gedung.pdf (Lembar 3–10, Skala 1:142 & 1:222)
 * Satuan: Meter (m). Sumbu: +X = Kanan gedung, +Y = Atas, +Z = Depan (menghadap jalan).
 */
window.BPS3D = window.BPS3D || {};

window.BPS3D.Specs = {
  meta: {
    title: "Gedung Kantor BPS Provinsi Kalimantan Barat",
    location: "Jl. Sutan Syahrir No. 24/42, Pontianak 78116",
    source: "Gedung.pdf (Lembar 3–10: Tampak Depan, Miring, Atas, Kanan, Kiri, Belakang)",
    scaleNote: "Proporsi ortografis terukur dari Tampak Depan/Belakang (1:142) & Tampak Kanan/Kiri (1:222)"
  },

  // Grid Struktur X (5 Bentang Depan/Belakang = 26.00 m as-ke-as kolom)
  gridX: {
    bays: [5.50, 5.00, 5.00, 5.00, 5.50],
    cols: [-13.00, -7.50, -2.50, 2.50, 7.50, 13.00],
    colSize: 0.50,
    wallOuterX: 13.25,       // Sisi luar dinding utama
    pilasterGapX: 13.43,     // Celah vertikal sudut belakang (slot)
    pilasterOuterX: 13.75,   // Pilaster luar sudut
    slabOverhangX: 14.15,    // Kantilever lisplank lantai samping
    roofCorniceX: 14.40      // Overhang listplank atap teratas
  },

  // Grid Struktur Z (8 Bentang Utama: 7x6.0m + 1x8.85m = 50.85 m as-ke-as, plus Teras Depan 5.725 m)
  gridZ: {
    bays: [6.00, 6.00, 6.00, 6.00, 6.00, 6.00, 6.00, 8.85],
    cols: [-25.425, -19.425, -13.425, -7.425, -1.425, 4.575, 10.575, 16.575, 25.425],
    backWallZ: -25.675,
    backCorniceZ: -26.25,
    frontWallZ: 25.675,
    frontSlabZ: 26.05,
    porchFrontZ: 31.40,      // Proyeksi teras depan (porte-cochere)
    porchPierDepth: 0.72,
    porchRoofFrontZ: 32.15,  // Overhang atap pelana Dayak ke depan
    porchRoofBackZ: 25.55    // Pertemuan atap pelana tepat di bidang fasad utama
  },

  // Teras / Paviliun Tengah Depan
  porch: {
    halfWidth: 4.325,        // Lebar total 8.65 m
    pierWidth: 2.225,        // Lebar masing-masing pilar utama depan
    portalHalfWidth: 2.10,   // Bukaan tengah portal 4.20 m
    hexWinCenterX: 3.21,     // Sumbu jendela heksagonal di pilar
    hexWinW: 0.44,
    hexWinH: 2.15
  },

  // Elevasi Vertikal (Y = 0.00 m pada halaman parkir depan)
  levels: {
    plazaY: 0.00,
    drivePorchY: 0.85,       // Dek drop-off porte-cochere (5 anak tangga x 0.17 m)
    undercroftBotY: 1.15,    // Plinth beton bawah kolong
    l1SlabBotY: 1.75,        // Bawah balok/plat Lantai 1 (tinggi celah kolong 0.60 m)
    l1TopY: 2.25,            // Permukaan Lantai 1 (8 anak tangga dalam x 0.175 m)
    l2SoffitY: 5.85,         // Plafon/bawah balok Lantai 1
    l2TopY: 6.40,            // Permukaan Lantai 2 (slab+balok 0.55 m)
    l3SoffitY: 10.50,        // Plafon/bawah balok Lantai 2
    l3TopY: 11.05,           // Permukaan Lantai 3
    roofSoffitY: 14.15,      // Plafon Lantai 3
    friezeBotY: 14.70,       // Bawah lisplank frieze parapet
    friezeTopY: 15.70,       // Atas frieze parapet
    parapetTopY: 16.25,      // Puncak listplank cornice atap utama
    mainRoofRidgeY: 16.95,   // Bubungan atap utama pelana menonjol ke atas melampaui parapet (~17.0 m)
    gableEaveY: 14.32,       // Ujung cucuran atap pelana Dayak sejajar plafon Lt.3
    gableKneeY: 16.38,       // Titik tekuk kemiringan atap Dayak
    gablePeakY: 21.85,       // Puncak atap pelana Dayak
    gableEaveHalfW: 6.35,    // Setengah bentang ujung cucuran pelana
    gableKneeHalfW: 2.85     // Setengah bentang tekuk pelana
  },

  // Parameter Geometris Fasad Miring Depan (Lantai 2 & 3 sayap kiri-kanan)
  frontWing: {
    // Balok diagonal Lantai 2 (slope dx/dy = 0.40)
    diagBotInnerX: 8.65,     // Tepi dalam balok miring di lantai 2 bawah (y = 6.40)
    diagTopInnerX: 10.29,    // Tepi dalam balok miring di lantai 2 atas (y = 10.50)
    diagBeamWidthX: 0.92,    // Lebar horizontal balok miring
    // Batas miring Chevron vs Kerawang di Lantai 3 meneruskan sudut 0.40
    l3DiagBotX: 10.52,       // y = 11.05
    l3DiagTopX: 11.76        // y = 14.15
  },

  // Tapak / Lingkungan Site Plan (dari Lembar 3, 5, 6, 7, 10)
  site: {
    lotMinX: -23.5,          // Batas kiri (termasuk jalur masuk & tiang listrik)
    lotMaxX: 17.5,           // Batas kanan
    lotBackZ: -29.0,         // Pagar belakang
    lotFrontZ: 55.5,         // Garis pagar & tugu nama depan
    monumentHalfW: 4.325,    // Lebar tugu depan 8.65 m (sejajar teras)
    monumentH: 1.58,
    monumentDepth: 0.65,
    fenceH: 1.55,
    guardhouse: { x: -20.6, z: 52.8, w: 3.1, d: 2.7, h: 2.95 },
    billboard: { x: -23.2, z: 55.2, w: 6.2, h: 3.4, postH: 7.4 },
    flagpole: { x: 0.0, z: 40.5, h: 12.2 },
    utilityPolesX: -21.2,
    utilityPolesZ: [46.5, 38.5, 30.5, 10.0],
    rearFenceH: 2.05
  },

  // Palet Warna & Material Sesuai Rendering Gedung.pdf
  colors: {
    concreteLight: 0xb6b9bc,     // Kolom, balok, cornice abu terang
    concreteMid: 0x8a8d91,       // Dinding plester abu sedang (teras & samping)
    concreteDark: 0x565a5e,      // Dinding abu gelap (belakang)
    plinthGrey: 0x9fa3a7,        // Plinth pondasi bawah
    glassCurtain: 0x163844,      // Kaca curtain wall biru-teal gelap
    glassGreenTint: 0x18484f,    // Kaca sayap tengah lt.2
    glassBackWindow: 0x1a1e1a,   // Kaca jendela samping & belakang gelap
    mullionAluminum: 0xcbd0d4,   // Frame aluminium jendela
    mullionCyan: 0x62b4c8,       // Garis aksen transoms biru muda depan
    doorBlueFrame: 0x2674b8,     // Kusen biru pintu utama lobi
    orangeAccent: 0xd97324,      // Aksen dinding/pintu oranye lobi
    blackGranite: 0x1b1918,      // Batu alam granit hitam lt.1
    roofShingle: 0x1c1e21,       // Genteng aspal pasir hitam
    kerawangWhite: 0xe6e7e4,     // Krawangan putih Dayak
    monumentDark: 0x2a2926,      // Dinding tugu nama abu arang tua
    asphalt: 0x3b3f44,           // Aspal jalan & porte-cochere
    courtyardConcrete: 0x8e9296, // Pelataran parkir abu beton
    woodSlat: 0x8a6d4b,          // Kisi kayu pagar & lobi samping
    foliageGreen: 0x355c2b,
    foliageLight: 0x5c8539
  }
};
