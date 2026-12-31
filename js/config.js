/**
 * Konfigurasi Global Pendaftaran Tryout TKA SD — SMP DAFI
 * ----------------------------------------------------------------------------
 * Ubah informasi jadwal, biaya, rekening, nomor WhatsApp panitia, dan URL
 * Google Apps Script (GAS) Web App di file ini sebelum dipublikasikan.
 *
 * MODE OPERASI:
 * - Jika API_URL kosong (''), aplikasi berjalan dalam MODE DEMO LOKAL
 *   menggunakan localStorage (cocok untuk uji coba & pratinjau langsung).
 * - Jika API_URL diisi URL Web App GAS (/exec), aplikasi otomatis terhubung
 *   ke Google Sheets + Google Drive untuk penyimpanan produksi.
 */
window.TOTKASD_CONFIG = {
  // Isi dengan URL Web App Google Apps Script (/exec) untuk mode produksi.
  API_URL: '',

  // Identitas Event & Penyelenggara (mudah disesuaikan panitia)
  EVENT: {
    // Set ke true jika pendaftaran sudah resmi dibuka (tombol pada landing page akan mengarah ke daftar.html)
    pendaftaranDibuka: false,
    namaPendek: 'Tryout TKA SD',
    namaLengkap: 'Tryout Tes Kemampuan Akademik (TKA) Jenjang SD/MI',
    tahunLabel: '2027',
    penyelenggara: 'SMP DAFI',
    penyelenggaraLengkap: 'SMP Islam Terpadu Darul Fikri (DAFI Pesantren Alquran Science)',
    alamat: 'Jl. Baitul Mustaqim, RT.14/RW.03, Sarirogo, Sidoarjo',
    telepon: '(031) 806 85 30',
    website: 'https://www.dafi.sch.id',
    websiteLabel: 'www.dafi.sch.id',
    instagram: '@dafipesantren_official',
    instagramUrl: 'https://www.instagram.com/dafipesantren_official/',
    tanggalPelaksanaan: 'Akan segera diumumkan',
    waktuPelaksanaan: '07.30 – 11.30 WIB (Tentatif)',
    batasPendaftaran: 'Akan segera diumumkan',
    materi: 'Literasi Bahasa Indonesia & Numerasi Matematika',
    sasaran: 'Siswa/i SD/MI (utamanya Kelas 6)',
    // Video YouTube pengenalan / cuplikan pada Landing Page
    videoYoutubeId: 'LtKHXyF5h54',
    videoStartSec: 1,
    videoUrl: 'https://www.youtube.com/watch?v=LtKHXyF5h54&t=1s',
    // Nomor WhatsApp panitia dalam format internasional tanpa '+' (628...)
    waPanitia: '6287863423544',
    waPanitiaDisplay: '0878-6342-3544',
    namaPanitia: 'Panitia Tryout TKA SD SMP DAFI'
  },

  // Pengaturan Biaya & Rekening Transfer
  PEMBAYARAN: {
    biayaMandiri: 25000,
    biayaRombongan: 20000, // per siswa
    minPesertaRombongan: 5, // ambang rekomendasi rombongan (validasi form mengizinkan >= 2 dengan catatan)
    minSubmitRombongan: 2,
    maxPesertaRombongan: 100,
    bank: 'BSI (Bank Syariah Indonesia)',
    noRekening: '7123456789',
    atasNama: 'SMP DAFI Sidoarjo (Panitia TKA)',
    catatan: 'Cantumkan keterangan "TKA SD - Nama Peserta / Nama Sekolah" pada berita transfer, lalu kirim bukti transfer ke WhatsApp panitia untuk mendapatkan Kode Konfirmasi.'
  },

  // Pilihan Sesi & Lokasi Pelaksanaan
  SESSIONS: [
    {
      id: 'sarirogo-pagi',
      label: 'Sesi 1 — Kampus Sarirogo',
      detail: '07.30 – 11.30 WIB • Jl. Baitul Mustaqim, Sarirogo, Sidoarjo',
      kuotaLabel: 'Utama'
    },
    {
      id: 'anggaswangi-pagi',
      label: 'Sesi 2 — Kampus Anggaswangi',
      detail: '07.30 – 11.30 WIB • Kampus Anggaswangi, Sukodono, Sidoarjo',
      kuotaLabel: 'Alternatif'
    }
  ],

  // Aturan Upload Surat Rekomendasi Sekolah (Daftar Rombongan)
  UPLOAD: {
    maxSizeMB: 5,
    allowedExtensions: ['pdf', 'jpg', 'jpeg', 'png'],
    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png']
  },

  // Kunci penyimpanan lokal
  STORAGE_KEYS: {
    theme: 'totkasd_theme_v1',
    demoDb: 'totkasd_demo_db_v1',
    authToken: 'totkasd_admin_token_v1',
    authUser: 'totkasd_admin_user_v1'
  }
};
