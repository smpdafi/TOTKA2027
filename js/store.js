/**
 * TOTKASD Data Store & API Client
 * ----------------------------------------------------------------------------
 * Otomatis menggunakan backend Google Apps Script (GAS) ketika API_URL di
 * js/config.js terisi. Jika kosong, beralih ke MODE DEMO LOKAL berbasis
 * localStorage agar seluruh alur pendaftaran, upload, kode konfirmasi, dan
 * panel panitia langsung dapat diuji.
 */
(function (global) {
  'use strict';

  const CFG = global.TOTKASD_CONFIG || {};
  const KEYS = CFG.STORAGE_KEYS || {
    theme: 'totkasd_theme_v1',
    demoDb: 'totkasd_demo_db_v1',
    authToken: 'totkasd_admin_token_v1',
    authUser: 'totkasd_admin_user_v1'
  };

  function getApiUrl() {
    return String(CFG.API_URL || '').trim();
  }

  function isDemoMode() {
    return !getApiUrl();
  }

  // ---------- Utility Helpers ----------
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRupiah(amount) {
    const num = Number(amount) || 0;
    return 'Rp' + num.toLocaleString('id-ID');
  }

  function formatFileSize(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function formatDateID(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) + ' WIB';
  }

  function normalizeCode(code) {
    return String(code || '').trim().toUpperCase().replace(/\s+/g, '');
  }

  function normalizePhone(phone) {
    let cleaned = String(phone || '').replace(/[^\d+]/g, '');
    if (cleaned.startsWith('+62')) cleaned = '0' + cleaned.slice(3);
    else if (cleaned.startsWith('62')) cleaned = '0' + cleaned.slice(2);
    return cleaned;
  }

  function toWaNumber(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return String((CFG.EVENT && CFG.EVENT.waPanitia) || '');
    if (digits.startsWith('0')) return '62' + digits.slice(1);
    if (digits.startsWith('62')) return digits;
    return digits;
  }

  function buildWaUrl(phoneDigits, message) {
    const target = toWaNumber(phoneDigits || (CFG.EVENT && CFG.EVENT.waPanitia));
    return 'https://wa.me/' + target + '?text=' + encodeURIComponent(message || '');
  }

  function getSessionLabel(sessionId) {
    const sessions = CFG.SESSIONS || [];
    const found = sessions.find(function (s) { return s.id === sessionId; });
    return found ? found.label : (sessionId || '-');
  }

  function randomChars(len) {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < len; i++) {
      out += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    }
    return out;
  }

  // ---------- Remote GAS API ----------
  function getToken() {
    try { return localStorage.getItem(KEYS.authToken) || ''; } catch (e) { return ''; }
  }

  function setAdminSession(token, user) {
    try {
      if (token) localStorage.setItem(KEYS.authToken, token);
      if (user) localStorage.setItem(KEYS.authUser, JSON.stringify(user));
    } catch (e) { }
  }

  function clearAdminSession() {
    try {
      localStorage.removeItem(KEYS.authToken);
      localStorage.removeItem(KEYS.authUser);
    } catch (e) { }
  }

  function getStoredAdminUser() {
    try {
      const raw = localStorage.getItem(KEYS.authUser);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  async function callGas(action, payload, options) {
    const opts = options || {};
    const url = getApiUrl();
    const body = { action: action, payload: payload || {} };
    const token = opts.token !== undefined ? opts.token : getToken();
    if (token && !opts.noAuth) body.token = token;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
      redirect: 'follow'
    });

    if (!response.ok) throw new Error('HTTP Error ' + response.status);
    const text = await response.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch (e) {
      throw new Error('Respons server GAS tidak valid. Pastikan Web App di-deploy dengan akses "Anyone".');
    }
    if (!json || !json.ok) {
      const errObj = (json && json.error) || {};
      const err = new Error(errObj.message || 'Terjadi kesalahan pada server.');
      err.code = errObj.code || 'API_ERROR';
      if (err.code === 'UNAUTHORIZED') clearAdminSession();
      throw err;
    }
    return json.data;
  }

  // ---------- Demo Database (localStorage) ----------
  function createSeedDemoDb() {
    const now = new Date();
    const earlier = new Date(now.getTime() - 1000 * 60 * 60 * 5).toISOString();
    const biayaMandiri = (CFG.PEMBAYARAN && CFG.PEMBAYARAN.biayaMandiri) || 25000;
    const biayaRombongan = (CFG.PEMBAYARAN && CFG.PEMBAYARAN.biayaRombongan) || 20000;

    return {
      version: 1,
      admin: {
        username: 'admin',
        passwordHash: 'dafitka2027' // khusus simulasi mode demo lokal
      },
      counters: {
        mandiri: 1,
        rombongan: 1
      },
      codes: [
        {
          kode: 'DAFI-M-2027A',
          jenis: 'MANDIRI',
          maxPeserta: 1,
          kuotaPakai: 1,
          sudahDipakai: 0,
          status: 'Aktif',
          namaPengirim: 'Bpk. Hendra (Demo)',
          nominal: biayaMandiri,
          catatan: 'Kode contoh untuk uji coba Daftar Mandiri',
          createdAt: earlier,
          usedByRegId: ''
        },
        {
          kode: 'DAFI-M-2027B',
          jenis: 'MANDIRI',
          maxPeserta: 1,
          kuotaPakai: 1,
          sudahDipakai: 0,
          status: 'Aktif',
          namaPengirim: 'Ibu Nadia (Demo)',
          nominal: biayaMandiri,
          catatan: 'Kode contoh cadangan Mandiri',
          createdAt: earlier,
          usedByRegId: ''
        },
        {
          kode: 'DAFI-R-2027A',
          jenis: 'ROMBONGAN',
          maxPeserta: 40,
          kuotaPakai: 1,
          sudahDipakai: 0,
          status: 'Aktif',
          namaPengirim: 'SD Contoh Nusantara (Demo)',
          nominal: biayaRombongan * 40,
          catatan: 'Kode contoh untuk uji coba Rombongan (maks 40 siswa)',
          createdAt: earlier,
          usedByRegId: ''
        },
        {
          kode: 'DAFI-R-2027B',
          jenis: 'ROMBONGAN',
          maxPeserta: 15,
          kuotaPakai: 1,
          sudahDipakai: 0,
          status: 'Aktif',
          namaPengirim: 'MI Contoh Al-Ikhlas (Demo)',
          nominal: biayaRombongan * 15,
          catatan: 'Kode contoh cadangan Rombongan (maks 15 siswa)',
          createdAt: earlier,
          usedByRegId: ''
        },
        {
          kode: 'DAFI-M-USED01',
          jenis: 'MANDIRI',
          maxPeserta: 1,
          kuotaPakai: 1,
          sudahDipakai: 1,
          status: 'Terpakai',
          namaPengirim: 'Ibu Rahma (Contoh Terpakai)',
          nominal: biayaMandiri,
          catatan: 'Bukti transfer BSI #DEMO-001',
          createdAt: earlier,
          usedByRegId: 'TKA-M-270001'
        }
      ],
      registrations: [
        {
          regId: 'TKA-M-270001',
          jenis: 'MANDIRI',
          status: 'Terverifikasi',
          createdAt: earlier,
          kodeKonfirmasi: 'DAFI-M-USED01',
          sesiId: 'sarirogo-pagi',
          sesiLabel: getSessionLabel('sarirogo-pagi'),
          totalPeserta: 1,
          totalBiaya: biayaMandiri,
          namaPeserta: 'Naufal Azka Ramadhan',
          asalSekolah: 'SDN Sarirogo 1 Sidoarjo',
          kelas: 'Kelas 6',
          jenisKelamin: 'Laki-laki',
          nisn: '0124889911',
          namaOrtu: 'Ibu Rahmawati',
          noWa: '081234560001',
          catatanPanitia: 'Data contoh awal (mode demo).'
        }
      ]
    };
  }

  function loadDemoDb() {
    try {
      const raw = localStorage.getItem(KEYS.demoDb);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.codes) && Array.isArray(parsed.registrations)) {
          return parsed;
        }
      }
    } catch (e) { }
    const seed = createSeedDemoDb();
    saveDemoDb(seed);
    return seed;
  }

  function saveDemoDb(db) {
    try {
      localStorage.setItem(KEYS.demoDb, JSON.stringify(db));
    } catch (e) {
      throw new Error('Penyimpanan lokal browser penuh. Hapus data lama di Panel Panitia atau gunakan file yang lebih kecil.');
    }
  }

  function evaluateCode(db, rawCode, jenis, jumlahPeserta) {
    const kode = normalizeCode(rawCode);
    if (!kode) {
      return { valid: false, reason: 'EMPTY', message: 'Silakan masukkan Kode Konfirmasi dari panitia.' };
    }
    const rec = db.codes.find(function (c) { return normalizeCode(c.kode) === kode; });
    if (!rec) {
      return {
        valid: false,
        reason: 'NOT_FOUND',
        message: 'Kode konfirmasi "' + kode + '" tidak ditemukan. Pastikan penulisan benar atau minta kode ke WhatsApp panitia.'
      };
    }
    if (rec.status === 'Nonaktif') {
      return {
        valid: false,
        reason: 'INACTIVE',
        message: 'Kode konfirmasi "' + kode + '" sedang dinonaktifkan oleh panitia.'
      };
    }
    if (rec.sudahDipakai >= rec.kuotaPakai || rec.status === 'Terpakai') {
      return {
        valid: false,
        reason: 'USED',
        message: 'Kode konfirmasi "' + kode + '" sudah pernah digunakan' + (rec.usedByRegId ? ' (' + rec.usedByRegId + ')' : '') + '. Hubungi panitia jika perlu bantuan.'
      };
    }
    if (rec.jenis !== 'ALL' && jenis && rec.jenis !== jenis) {
      const labelRec = rec.jenis === 'MANDIRI' ? 'Daftar Mandiri' : 'Daftar Rombongan';
      return {
        valid: false,
        reason: 'WRONG_TYPE',
        message: 'Kode "' + kode + '" khusus untuk jalur ' + labelRec + '. Silakan pindah ke tab yang sesuai.'
      };
    }
    const count = Number(jumlahPeserta) || 1;
    if (jenis === 'ROMBONGAN' && count > Number(rec.maxPeserta || 0)) {
      return {
        valid: false,
        reason: 'EXCEEDS_QUOTA',
        message: 'Jumlah peserta (' + count + ' siswa) melebihi kuota pembayaran kode ini (maksimal ' + rec.maxPeserta + ' siswa). Kurangi daftar atau hubungi panitia.'
      };
    }

    return {
      valid: true,
      code: {
        kode: rec.kode,
        jenis: rec.jenis,
        maxPeserta: rec.maxPeserta,
        namaPengirim: rec.namaPengirim || '',
        nominal: rec.nominal || 0
      },
      message: rec.jenis === 'ROMBONGAN'
        ? 'Kode valid! Berlaku untuk Daftar Rombongan hingga maksimal ' + rec.maxPeserta + ' siswa.'
        : 'Kode valid! Pembayaran Daftar Mandiri terkonfirmasi.'
    };
  }

  // ---------- Public API Methods ----------
  async function verifyConfirmationCode(code, jenis, jumlahPeserta) {
    const cleanCode = normalizeCode(code);
    if (!isDemoMode()) {
      return callGas('verifyCode', {
        kode: cleanCode,
        jenis: jenis,
        jumlahPeserta: Number(jumlahPeserta) || 1
      }, { noAuth: true });
    }
    const db = loadDemoDb();
    return evaluateCode(db, cleanCode, jenis, jumlahPeserta);
  }

  async function submitMandiri(payload) {
    if (!isDemoMode()) {
      return callGas('submitMandiri', payload, { noAuth: true });
    }

    const db = loadDemoDb();
    const check = evaluateCode(db, payload.kodeKonfirmasi, 'MANDIRI', 1);
    if (!check.valid) {
      const err = new Error(check.message);
      err.code = check.reason;
      throw err;
    }

    db.counters.mandiri = (db.counters.mandiri || 0) + 1;
    const seq = String(db.counters.mandiri).padStart(4, '0');
    const yearShort = String((CFG.EVENT && CFG.EVENT.tahunLabel) || '2027').slice(-2);
    const regId = 'TKA-M-' + yearShort + seq;
    const nowIso = new Date().toISOString();
    const biaya = (CFG.PEMBAYARAN && CFG.PEMBAYARAN.biayaMandiri) || 25000;

    const codeRec = db.codes.find(function (c) { return normalizeCode(c.kode) === normalizeCode(payload.kodeKonfirmasi); });
    codeRec.sudahDipakai += 1;
    codeRec.usedByRegId = regId;
    if (codeRec.sudahDipakai >= codeRec.kuotaPakai) codeRec.status = 'Terpakai';

    const registration = {
      regId: regId,
      jenis: 'MANDIRI',
      status: 'Terverifikasi',
      createdAt: nowIso,
      kodeKonfirmasi: codeRec.kode,
      sesiId: payload.sesiId,
      sesiLabel: getSessionLabel(payload.sesiId),
      totalPeserta: 1,
      totalBiaya: biaya,
      namaPeserta: payload.namaPeserta,
      asalSekolah: payload.asalSekolah,
      kelas: payload.kelas,
      jenisKelamin: payload.jenisKelamin,
      nisn: payload.nisn || '',
      namaOrtu: payload.namaOrtu,
      noWa: normalizePhone(payload.noWa),
      catatanPanitia: ''
    };

    db.registrations.unshift(registration);
    saveDemoDb(db);
    return { registration: registration };
  }

  async function submitRombongan(payload) {
    if (!isDemoMode()) {
      return callGas('submitRombongan', payload, { noAuth: true });
    }

    const db = loadDemoDb();
    const pesertaList = Array.isArray(payload.peserta) ? payload.peserta : [];
    const check = evaluateCode(db, payload.kodeKonfirmasi, 'ROMBONGAN', pesertaList.length);
    if (!check.valid) {
      const err = new Error(check.message);
      err.code = check.reason;
      throw err;
    }

    if (!payload.surat || !payload.surat.name) {
      const err = new Error('Surat rekomendasi sekolah wajib diunggah.');
      err.code = 'NO_LETTER';
      throw err;
    }

    db.counters.rombongan = (db.counters.rombongan || 0) + 1;
    const seq = String(db.counters.rombongan).padStart(4, '0');
    const yearShort = String((CFG.EVENT && CFG.EVENT.tahunLabel) || '2027').slice(-2);
    const regId = 'TKA-R-' + yearShort + seq;
    const nowIso = new Date().toISOString();
    const biayaPerSiswa = (CFG.PEMBAYARAN && CFG.PEMBAYARAN.biayaRombongan) || 20000;

    // Hindari menyimpan file besar (>250KB) ke localStorage demo
    let safeDataUrl = '';
    if (payload.surat.dataUrl && payload.surat.size <= 250 * 1024) {
      safeDataUrl = payload.surat.dataUrl;
    }

    const codeRec = db.codes.find(function (c) { return normalizeCode(c.kode) === normalizeCode(payload.kodeKonfirmasi); });
    codeRec.sudahDipakai += 1;
    codeRec.usedByRegId = regId;
    if (codeRec.sudahDipakai >= codeRec.kuotaPakai) codeRec.status = 'Terpakai';

    const registration = {
      regId: regId,
      jenis: 'ROMBONGAN',
      status: 'Terverifikasi',
      createdAt: nowIso,
      kodeKonfirmasi: codeRec.kode,
      sesiId: payload.sesiId,
      sesiLabel: getSessionLabel(payload.sesiId),
      totalPeserta: pesertaList.length,
      totalBiaya: pesertaList.length * biayaPerSiswa,
      asalSekolah: payload.namaSekolah,
      npsn: payload.npsn || '',
      namaKoordinator: payload.namaKoordinator,
      jabatanKoordinator: payload.jabatanKoordinator,
      noWa: normalizePhone(payload.noWa),
      email: payload.email || '',
      suratNama: payload.surat.name,
      suratTipe: payload.surat.type,
      suratUkuran: payload.surat.size,
      suratUrl: safeDataUrl,
      peserta: pesertaList.map(function (p, i) {
        return {
          no: i + 1,
          nama: p.nama,
          kelas: p.kelas,
          jenisKelamin: p.jenisKelamin,
          nisn: p.nisn || '',
          waWali: p.waWali ? normalizePhone(p.waWali) : ''
        };
      }),
      catatanPanitia: ''
    };

    db.registrations.unshift(registration);
    saveDemoDb(db);
    return { registration: registration };
  }

  async function lookupRegistration(query) {
    const q = normalizeCode(query);
    if (!q) throw new Error('Masukkan Nomor Pendaftaran atau Kode Konfirmasi.');

    if (!isDemoMode()) {
      return callGas('lookupRegistration', { query: q }, { noAuth: true });
    }

    const db = loadDemoDb();
    const found = db.registrations.find(function (r) {
      return normalizeCode(r.regId) === q || normalizeCode(r.kodeKonfirmasi) === q;
    });
    if (!found) {
      throw new Error('Data pendaftaran tidak ditemukan untuk "' + q + '". Periksa kembali Nomor Pendaftaran atau Kode Konfirmasi Anda.');
    }
    return { registration: found };
  }

  // ---------- Admin API Methods ----------
  async function loginAdmin(username, password) {
    if (!isDemoMode()) {
      const data = await callGas('adminLogin', { username: username, password: password }, { noAuth: true });
      setAdminSession(data.token, data.user);
      return data;
    }

    const db = loadDemoDb();
    const u = String(username || '').trim();
    const p = String(password || '');
    if (u === db.admin.username && p === db.admin.passwordHash) {
      const token = 'DEMO-' + randomChars(16);
      const user = { username: u, nama: 'Admin Panitia (Demo)', role: 'Admin' };
      setAdminSession(token, user);
      return { token: token, user: user };
    }
    throw new Error('Username atau password salah. (Demo: admin / dafitka2027)');
  }

  async function logoutAdmin() {
    if (!isDemoMode() && getToken()) {
      try { await callGas('adminLogout', {}); } catch (e) { }
    }
    clearAdminSession();
  }

  async function getAdminDashboardData() {
    if (!isDemoMode()) {
      return callGas('adminGetDashboard', {});
    }
    if (!getToken()) {
      const err = new Error('Sesi berakhir. Silakan login kembali.');
      err.code = 'UNAUTHORIZED';
      throw err;
    }
    const db = loadDemoDb();
    return {
      codes: db.codes.slice().reverse(),
      registrations: db.registrations.slice()
    };
  }

  async function createConfirmationCode(payload) {
    if (!isDemoMode()) {
      return callGas('adminCreateCode', payload);
    }
    const db = loadDemoDb();
    const prefix = payload.jenis === 'ROMBONGAN' ? 'DAFI-R-' : 'DAFI-M-';
    let kode = normalizeCode(payload.kode);
    if (!kode) {
      do {
        kode = prefix + randomChars(6);
      } while (db.codes.some(function (c) { return normalizeCode(c.kode) === kode; }));
    } else if (db.codes.some(function (c) { return normalizeCode(c.kode) === kode; })) {
      throw new Error('Kode "' + kode + '" sudah ada. Gunakan kode lain.');
    }

    const rec = {
      kode: kode,
      jenis: payload.jenis === 'ROMBONGAN' ? 'ROMBONGAN' : 'MANDIRI',
      maxPeserta: payload.jenis === 'ROMBONGAN' ? Math.max(1, Number(payload.maxPeserta) || 1) : 1,
      kuotaPakai: Math.max(1, Number(payload.kuotaPakai) || 1),
      sudahDipakai: 0,
      status: 'Aktif',
      namaPengirim: String(payload.namaPengirim || '').trim(),
      nominal: Number(payload.nominal) || 0,
      catatan: String(payload.catatan || '').trim(),
      createdAt: new Date().toISOString(),
      usedByRegId: ''
    };
    db.codes.push(rec);
    saveDemoDb(db);
    return { code: rec };
  }

  async function toggleCodeStatus(kode, nextStatus) {
    if (!isDemoMode()) {
      return callGas('adminToggleCode', { kode: kode, status: nextStatus });
    }
    const db = loadDemoDb();
    const rec = db.codes.find(function (c) { return normalizeCode(c.kode) === normalizeCode(kode); });
    if (!rec) throw new Error('Kode tidak ditemukan.');
    rec.status = nextStatus;
    saveDemoDb(db);
    return { code: rec };
  }

  async function deleteCode(kode) {
    if (!isDemoMode()) {
      return callGas('adminDeleteCode', { kode: kode });
    }
    const db = loadDemoDb();
    const idx = db.codes.findIndex(function (c) { return normalizeCode(c.kode) === normalizeCode(kode); });
    if (idx === -1) throw new Error('Kode tidak ditemukan.');
    if (db.codes[idx].sudahDipakai > 0) {
      throw new Error('Kode yang sudah dipakai tidak dapat dihapus. Nonaktifkan saja bila diperlukan.');
    }
    db.codes.splice(idx, 1);
    saveDemoDb(db);
    return { deleted: kode };
  }

  async function updateRegistrationStatus(regId, status, catatanPanitia) {
    if (!isDemoMode()) {
      return callGas('adminUpdateRegistration', {
        regId: regId,
        status: status,
        catatanPanitia: catatanPanitia || ''
      });
    }
    const db = loadDemoDb();
    const rec = db.registrations.find(function (r) { return r.regId === regId; });
    if (!rec) throw new Error('Data pendaftaran tidak ditemukan.');
    rec.status = status;
    rec.catatanPanitia = catatanPanitia || '';
    saveDemoDb(db);
    return { registration: rec };
  }

  async function changeAdminPassword(oldPassword, newPassword) {
    if (!isDemoMode()) {
      return callGas('adminChangePassword', { oldPassword: oldPassword, newPassword: newPassword });
    }
    const db = loadDemoDb();
    if (oldPassword !== db.admin.passwordHash) {
      throw new Error('Password lama tidak sesuai.');
    }
    if (!newPassword || newPassword.length < 6) {
      throw new Error('Password baru minimal 6 karakter.');
    }
    db.admin.passwordHash = newPassword;
    saveDemoDb(db);
    return { ok: true };
  }

  function resetDemoData() {
    if (!isDemoMode()) return;
    const seed = createSeedDemoDb();
    saveDemoDb(seed);
  }

  global.TOTKASDStore = {
    isDemoMode: isDemoMode,
    getApiUrl: getApiUrl,
    getToken: getToken,
    getStoredAdminUser: getStoredAdminUser,
    clearAdminSession: clearAdminSession,

    // Helpers
    escapeHtml: escapeHtml,
    formatRupiah: formatRupiah,
    formatFileSize: formatFileSize,
    formatDateID: formatDateID,
    normalizeCode: normalizeCode,
    normalizePhone: normalizePhone,
    buildWaUrl: buildWaUrl,
    getSessionLabel: getSessionLabel,
    randomChars: randomChars,

    // Public
    verifyConfirmationCode: verifyConfirmationCode,
    submitMandiri: submitMandiri,
    submitRombongan: submitRombongan,
    lookupRegistration: lookupRegistration,

    // Admin
    loginAdmin: loginAdmin,
    logoutAdmin: logoutAdmin,
    getAdminDashboardData: getAdminDashboardData,
    createConfirmationCode: createConfirmationCode,
    toggleCodeStatus: toggleCodeStatus,
    deleteCode: deleteCode,
    updateRegistrationStatus: updateRegistrationStatus,
    changeAdminPassword: changeAdminPassword,
    resetDemoData: resetDemoData
  };
})(window);
