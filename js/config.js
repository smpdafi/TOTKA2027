/**
 * Konfigurasi Global Pendaftaran Tryout TKA SD — SMP DAFI
 * ----------------------------------------------------------------------------
 * Mengacu pada flyer resmi National Online Try Out TKA SD.
 *
 * MODE OPERASI:
 * - Jika API_URL kosong (''), form berjalan dalam MODE DEMO LOKAL (localStorage).
 * - Jika API_URL diisi URL Web App GAS (/exec), otomatis terhubung ke
 *   Google Sheets + Google Drive.
 */
window.TOTKASD_CONFIG = {
  // Isi dengan URL Web App Google Apps Script (/exec) untuk mode produksi.
  API_URL: '',

  // Identitas Event & Penyelenggara
  EVENT: {
    // Ubah ke true saat pendaftaran resmi dibuka (tombol landing page akan mengarah ke daftar.html)
    pendaftaranDibuka: false,
    namaPendek: 'Try Out TKA SD',
    namaLengkap: 'National Online Try Out TKA SD',
    tahunLabel: '2027',
    penyelenggara: 'SMP DAFI',
    penyelenggaraLengkap: 'SMP Islam Terpadu Darul Fikri (DAFI Pesantren Alquran Science)',
    alamat: 'Jl. Baitul Mustaqim, RT.14/RW.03, Sarirogo, Sidoarjo',
    telepon: '(031) 806 85 30',
    website: 'https://www.dafi.sch.id',
    websiteLabel: 'www.dafi.sch.id',
    instagram: '@smpdafisidoarjo',
    instagramUrl: 'https://www.instagram.com/smpdafisidoarjo/',
    tanggalPelaksanaan: 'Selasa, 2 Februari 2027',
    pembukaanPendaftaranIso: '2027-01-09T08:00:00+07:00',
    waktuPelaksanaan: 'Ujian Online Khusus',
    batasPendaftaran: 'Sebelum 2 Februari 2027',
    platform: 'Ujian Online Khusus',
    materi: 'Bahasa Indonesia & Matematika',
    sasaran: 'Kelas 4, 5, dan 6 SD/MI sederajat',
    // Video YouTube pada Landing Page
    videoYoutubeId: 'LtKHXyF5h54',
    videoStartSec: 1,
    videoUrl: 'https://www.youtube.com/watch?v=LtKHXyF5h54&t=1s',
    // Kontak resmi panitia (sesuai flyer)
    waPanitia: '6285895068150',
    waPanitiaDisplay: '0858 9506 8150',
    namaPanitia: 'Panitia National Online Try Out TKA SD SMP DAFI',
    kontakPanitia: [
      { nama: 'Ustadzah Eka', wa: '6285895068150', display: '0858 9506 8150' },
      { nama: 'Ustadzah Sofi', wa: '6287775542006', display: '0877 7554 2006' }
    ]
  },

  // Pengaturan Biaya & Rekening Transfer (sesuai flyer)
  PEMBAYARAN: {
    biayaMandiri: 10000,
    biayaRombongan: 7500, // per siswa (khusus sekolah min. 5 murid)
    minPesertaRombongan: 5,
    minSubmitRombongan: 5,
    maxPesertaRombongan: 200,
    bank: 'Belum diumumkan',
    noRekening: '-',
    atasNama: 'Panitia Try Out TKA SD SMP DAFI',
    catatan: 'Cantumkan keterangan "TO TKA SD - Nama Peserta / Nama Sekolah" pada berita transfer, lalu kirim bukti transfer ke WhatsApp panitia (Eka / Sofi) untuk mendapatkan Kode Konfirmasi.'
  },

  // Pilihan Sesi / Platform Pelaksanaan
  SESSIONS: [
    {
      id: 'ujian-online',
      label: 'Ujian Online Khusus',
      detail: 'Selasa, 2 Februari 2027 • Daring, fleksibel dari mana saja',
      kuotaLabel: 'Nasional'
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
