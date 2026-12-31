/**
 * TOTKASD — Logika Panel Panitia (admin.html)
 */
(function () {
  'use strict';

  const CFG = window.TOTKASD_CONFIG || {};
  const S = window.TOTKASDStore;
  const PAY = CFG.PEMBAYARAN || {};
  const EVENT = CFG.EVENT || {};
  const THEME_KEY = (CFG.STORAGE_KEYS && CFG.STORAGE_KEYS.theme) || 'totkasd_theme_v1';

  const state = {
    codes: [],
    registrations: [],
    lastCreatedWaText: ''
  };

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function showToast(msg, type) {
    const c = $('#toastContainer');
    if (!c) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (type || 'info');
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(function () { el.remove(); }, 220);
    }, 3000);
  }

  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg || 'Berhasil disalin.', 'success');
      }).catch(function () { fallbackCopy(text, successMsg); });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { }
    ta.remove();
    showToast(successMsg || 'Berhasil disalin.', 'success');
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('open');
    if (!$$('.modal-backdrop.open').length) document.body.style.overflow = '';
  }

  function buildCodeWaReply(codeRec) {
    const isRomb = codeRec.jenis === 'ROMBONGAN';
    const jalur = isRomb ? 'Daftar Rombongan Sekolah (maks. ' + codeRec.maxPeserta + ' siswa)' : 'Daftar Mandiri (1 siswa)';
    return (
      'Assalamu\'alaikum ' + (codeRec.namaPengirim || 'Bapak/Ibu') + '.\n' +
      'Terima kasih, bukti pembayaran *' + (EVENT.namaPendek || 'Tryout TKA SD') + ' SMP DAFI* telah kami verifikasi.\n\n' +
      'Jalur: *' + jalur + '*\n' +
      'Kode Konfirmasi: *' + codeRec.kode + '*\n\n' +
      'Silakan masukkan kode tersebut pada formulir pendaftaran online (berlaku 1x pakai).\n' +
      (isRomb ? 'Jangan lupa unggah *Surat Rekomendasi Sekolah* saat mengisi formulir rombongan.\n' : '') +
      'Terima kasih.'
    );
  }

  function statusBadge(status) {
    if (status === 'Terverifikasi' || status === 'Aktif') return '<span class="badge badge-success">' + S.escapeHtml(status) + '</span>';
    if (status === 'Terpakai') return '<span class="badge badge-info">Terpakai</span>';
    if (status === 'Perlu Review') return '<span class="badge badge-warn">Perlu Review</span>';
    return '<span class="badge badge-danger">' + S.escapeHtml(status || '-') + '</span>';
  }

  function initThemeAndMode() {
    $('#btnThemeToggle').addEventListener('click', function () {
      const isDark = document.documentElement.classList.toggle('dark');
      try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'); } catch (e) { }
    });

    const badge = $('#modeBadge');
    const demoHint = $('#demoLoginHint');
    const demoResetCard = $('#demoResetCard');
    const statusText = $('#backendStatusText');

    if (S.isDemoMode()) {
      badge.textContent = 'Mode Demo';
      badge.className = 'mode-badge badge-warn';
      demoHint.hidden = false;
      demoResetCard.hidden = false;
      statusText.innerHTML = 'Saat ini Panel Panitia berjalan dalam <strong>Mode Demo Lokal</strong> (data tersimpan di browser Anda via <code>localStorage</code>). Isi <code>API_URL</code> di <code>js/config.js</code> untuk menghubungkan ke Google Sheets &amp; Google Drive.';
    } else {
      badge.textContent = 'Terhubung GAS';
      badge.className = 'mode-badge badge-success';
      demoHint.hidden = true;
      demoResetCard.hidden = true;
      statusText.innerHTML = 'Terhubung ke backend produksi Google Apps Script: <code>' + S.escapeHtml(S.getApiUrl()) + '</code>';
    }

    $$('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () { closeModal(btn.getAttribute('data-close-modal')); });
    });
    $$('.modal-backdrop').forEach(function (bd) {
      bd.addEventListener('click', function (e) { if (e.target === bd) closeModal(bd.id); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') $$('.modal-backdrop.open').forEach(function (bd) { closeModal(bd.id); });
    });

    // Admin tabs
    $$('.admin-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        const target = tab.getAttribute('data-admin-tab');
        $$('.admin-tab').forEach(function (t) { t.classList.toggle('active', t === tab); });
        $('#panelPendaftar').classList.toggle('active', target === 'pendaftar');
        $('#panelKode').classList.toggle('active', target === 'kode');
        $('#panelPengaturan').classList.toggle('active', target === 'pengaturan');
      });
    });
  }

  function showView(isLoggedIn) {
    $('#loginView').hidden = isLoggedIn;
    $('#dashboardView').hidden = !isLoggedIn;
    $('#btnLogout').hidden = !isLoggedIn;
    if (isLoggedIn) {
      const user = S.getStoredAdminUser();
      $('#adminWelcome').textContent = 'Masuk sebagai ' + ((user && user.nama) || 'Admin Panitia') + ' • ' + (EVENT.namaPendek || 'Tryout TKA SD');
    }
  }

  async function loadDashboard() {
    try {
      const data = await S.getAdminDashboardData();
      state.codes = Array.isArray(data.codes) ? data.codes : [];
      state.registrations = Array.isArray(data.registrations) ? data.registrations : [];
      renderKpi();
      renderRegistrations();
      renderCodes();
    } catch (err) {
      if (err.code === 'UNAUTHORIZED') {
        S.clearAdminSession();
        showView(false);
        showToast('Sesi login berakhir. Silakan masuk kembali.', 'error');
      } else {
        showToast(err.message || 'Gagal memuat data.', 'error');
      }
    }
  }

  function renderKpi() {
    const activeRegs = state.registrations.filter(function (r) { return r.status !== 'Dibatalkan'; });
    const mandiriRegs = activeRegs.filter(function (r) { return r.jenis === 'MANDIRI'; });
    const rombRegs = activeRegs.filter(function (r) { return r.jenis === 'ROMBONGAN'; });
    const totalSiswaRomb = rombRegs.reduce(function (sum, r) { return sum + (Number(r.totalPeserta) || 0); }, 0);
    const totalSiswa = mandiriRegs.length + totalSiswaRomb;
    const totalBiaya = activeRegs.reduce(function (sum, r) { return sum + (Number(r.totalBiaya) || 0); }, 0);

    const kodeAktif = state.codes.filter(function (c) { return c.status === 'Aktif' && c.sudahDipakai < c.kuotaPakai; }).length;
    const kodeTerpakai = state.codes.filter(function (c) { return c.status === 'Terpakai' || c.sudahDipakai >= c.kuotaPakai; }).length;

    $('#kpiTotalSiswa').textContent = String(totalSiswa);
    $('#kpiTotalPendapatan').textContent = 'Total terkonfirmasi ' + S.formatRupiah(totalBiaya);
    $('#kpiMandiri').textContent = String(mandiriRegs.length);
    $('#kpiRombonganSekolah').textContent = String(rombRegs.length) + ' SD';
    $('#kpiRombonganSiswa').textContent = totalSiswaRomb + ' total siswa rombongan';
    $('#kpiKodeAktif').textContent = String(kodeAktif);
    $('#kpiKodeTerpakai').textContent = kodeTerpakai + ' kode sudah terpakai';
  }

  function renderRegistrations() {
    const q = String($('#filterSearch').value || '').trim().toLowerCase();
    const jenis = $('#filterJenis').value;
    const status = $('#filterStatus').value;

    const filtered = state.registrations.filter(function (r) {
      if (jenis !== 'ALL' && r.jenis !== jenis) return false;
      if (status !== 'ALL' && r.status !== status) return false;
      if (q) {
        const hay = [
          r.regId, r.kodeKonfirmasi, r.namaPeserta, r.asalSekolah,
          r.namaOrtu, r.namaKoordinator, r.noWa
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    $('#regCountSummary').textContent = filtered.length + ' data ditemukan';
    const tbody = $('#regTableBody');

    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="9" class="empty-state">Belum ada data pendaftaran yang sesuai filter.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (r) {
      const isRomb = r.jenis === 'ROMBONGAN';
      const title = isRomb ? r.asalSekolah : r.namaPeserta;
      const sub = isRomb
        ? ('Koord: ' + (r.namaKoordinator || '-') + ' • WA: ' + (r.noWa || '-'))
        : ((r.asalSekolah || '-') + ' • ' + (r.kelas || '-'));

      return (
        '<tr>' +
        '  <td><div class="cell-primary font-mono">' + S.escapeHtml(r.regId) + '</div><div class="cell-sub">' + S.escapeHtml(S.formatDateID(r.createdAt)) + '</div></td>' +
        '  <td>' + (isRomb ? '<span class="badge badge-warn">Rombongan</span>' : '<span class="badge badge-neutral">Mandiri</span>') + '</td>' +
        '  <td><div class="cell-primary">' + S.escapeHtml(title) + '</div><div class="cell-sub">' + S.escapeHtml(sub) + '</div></td>' +
        '  <td><strong>' + S.escapeHtml(String(r.totalPeserta)) + '</strong> siswa</td>' +
        '  <td class="font-mono">' + S.escapeHtml(S.formatRupiah(r.totalBiaya)) + '</td>' +
        '  <td><span class="font-mono" style="font-size:12px;">' + S.escapeHtml(r.kodeKonfirmasi) + '</span></td>' +
        '  <td><div style="font-size:12px;">' + S.escapeHtml(r.sesiLabel || S.getSessionLabel(r.sesiId)) + '</div></td>' +
        '  <td>' + statusBadge(r.status) + '</td>' +
        '  <td><button type="button" class="btn btn-secondary btn-sm" data-view-reg="' + S.escapeHtml(r.regId) + '">Detail</button></td>' +
        '</tr>'
      );
    }).join('');

    $$('[data-view-reg]', tbody).forEach(function (btn) {
      btn.addEventListener('click', function () {
        const regId = btn.getAttribute('data-view-reg');
        const rec = state.registrations.find(function (r) { return r.regId === regId; });
        if (rec) openDetailModal(rec);
      });
    });
  }

  function openDetailModal(reg) {
    const isRomb = reg.jenis === 'ROMBONGAN';
    $('#detailModalTitle').textContent = 'Detail ' + reg.regId + ' (' + (isRomb ? 'Rombongan' : 'Mandiri') + ')';

    let suratHtml = '';
    if (isRomb) {
      const hasUrl = Boolean(reg.suratUrl);
      const isHttp = hasUrl && /^https?:\/\//i.test(reg.suratUrl);
      const isDataImg = hasUrl && /^data:image\//i.test(reg.suratUrl);
      const isDataPdf = hasUrl && /^data:application\/pdf/i.test(reg.suratUrl);

      let previewAction = '<span style="font-size:12.5px;color:var(--text-subtle);">File demo berukuran besar (&gt;250 KB) tidak disimpan ulang di localStorage. Pada mode GAS, file otomatis tersimpan di Google Drive.</span>';
      if (isHttp) {
        previewAction = '<a class="btn btn-secondary btn-sm" href="' + S.escapeHtml(reg.suratUrl) + '" target="_blank" rel="noopener noreferrer">Buka di Google Drive</a>';
      } else if (isDataImg) {
        previewAction = '<img src="' + reg.suratUrl + '" alt="Surat Rekomendasi" style="max-width:100%;max-height:280px;border-radius:8px;border:1px solid var(--border);margin-top:8px;" />';
      } else if (isDataPdf) {
        previewAction = '<a class="btn btn-secondary btn-sm" href="' + reg.suratUrl + '" download="' + S.escapeHtml(reg.suratNama || 'surat-rekomendasi.pdf') + '">Unduh PDF</a>';
      }

      suratHtml = (
        '<div style="margin-top:16px;padding:14px;border-radius:12px;background:var(--surface-soft);border:1px solid var(--border);">' +
        '  <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:var(--text-subtle);margin-bottom:4px;">Surat Rekomendasi Sekolah</div>' +
        '  <div style="font-weight:700;margin-bottom:6px;">' + S.escapeHtml(reg.suratNama || '-') + (reg.suratUkuran ? ' (' + S.formatFileSize(reg.suratUkuran) + ')' : '') + '</div>' +
        previewAction +
        '</div>'
      );
    }

    const rosterHtml = isRomb && Array.isArray(reg.peserta)
      ? (
        '<div style="margin-top:16px;">' +
        '  <h4 style="font-size:14px;margin-bottom:8px;">Daftar Siswa Rombongan (' + reg.peserta.length + ' siswa)</h4>' +
        '  <div class="table-wrap">' +
        '    <table class="data-table" style="min-width:520px;">' +
        '      <thead><tr><th>No</th><th>Nama Lengkap</th><th>Kelas</th><th>L/P</th><th>NISN</th><th>WA Wali</th></tr></thead>' +
        '      <tbody>' + reg.peserta.map(function (p, i) {
          return '<tr><td>' + (i + 1) + '</td><td><strong>' + S.escapeHtml(p.nama) + '</strong></td><td>' + S.escapeHtml(p.kelas) + '</td><td>' + S.escapeHtml(p.jenisKelamin) + '</td><td class="font-mono">' + S.escapeHtml(p.nisn || '-') + '</td><td class="font-mono">' + S.escapeHtml(p.waWali || '-') + '</td></tr>';
        }).join('') + '</tbody>' +
        '    </table>' +
        '  </div>' +
        '</div>'
      )
      : '';

    const kvRows = isRomb
      ? [
        ['Asal Sekolah', reg.asalSekolah],
        ['NPSN', reg.npsn || '-'],
        ['Guru Pendamping', (reg.namaKoordinator || '-') + (reg.jabatanKoordinator ? ' (' + reg.jabatanKoordinator + ')' : '')],
        ['WhatsApp / Email', (reg.noWa || '-') + (reg.email ? ' • ' + reg.email : '')],
        ['Sesi', reg.sesiLabel || S.getSessionLabel(reg.sesiId)],
        ['Kode Konfirmasi', reg.kodeKonfirmasi],
        ['Total Biaya', S.formatRupiah(reg.totalBiaya) + ' (' + reg.totalPeserta + ' siswa)'],
        ['Waktu Daftar', S.formatDateID(reg.createdAt)]
      ]
      : [
        ['Nama Peserta', reg.namaPeserta],
        ['Asal Sekolah', reg.asalSekolah],
        ['Kelas / L/P', (reg.kelas || '-') + ' • ' + (reg.jenisKelamin || '-')],
        ['NISN', reg.nisn || '-'],
        ['Orang Tua / Wali', reg.namaOrtu || '-'],
        ['WhatsApp', reg.noWa || '-'],
        ['Sesi', reg.sesiLabel || S.getSessionLabel(reg.sesiId)],
        ['Kode Konfirmasi', reg.kodeKonfirmasi],
        ['Total Biaya', S.formatRupiah(reg.totalBiaya)],
        ['Waktu Daftar', S.formatDateID(reg.createdAt)]
      ];

    $('#detailModalBody').innerHTML = (
      '<div class="receipt-kv" style="margin-bottom:14px;">' +
      kvRows.map(function (pair) {
        return '<div class="receipt-kv-item" style="border-bottom-color:var(--border);"><small style="color:var(--text-subtle);">' + S.escapeHtml(pair[0]) + '</small><strong style="color:var(--text);">' + S.escapeHtml(pair[1]) + '</strong></div>';
      }).join('') +
      '</div>' +
      suratHtml +
      rosterHtml +
      '<form id="updateRegStatusForm" style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border);">' +
      '  <div class="form-grid">' +
      '    <div class="field">' +
      '      <label for="detStatus">Status Verifikasi</label>' +
      '      <select class="select" id="detStatus">' +
      '        <option value="Terverifikasi"' + (reg.status === 'Terverifikasi' ? ' selected' : '') + '>Terverifikasi</option>' +
      '        <option value="Perlu Review"' + (reg.status === 'Perlu Review' ? ' selected' : '') + '>Perlu Review</option>' +
      '        <option value="Dibatalkan"' + (reg.status === 'Dibatalkan' ? ' selected' : '') + '>Dibatalkan</option>' +
      '      </select>' +
      '    </div>' +
      '    <div class="field">' +
      '      <label for="detNote">Catatan Panitia</label>' +
      '      <input type="text" class="input" id="detNote" value="' + S.escapeHtml(reg.catatanPanitia || '') + '" placeholder="Opsional (ruang ujian / revisi)" />' +
      '    </div>' +
      '  </div>' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;flex-wrap:wrap;gap:10px;">' +
      '    <a class="btn btn-wa btn-sm" href="' + S.buildWaUrl(reg.noWa, 'Assalamu\'alaikum. Informasi pendaftaran Tryout TKA SD SMP DAFI No: ' + reg.regId) + '" target="_blank" rel="noopener noreferrer">Hubungi via WA</a>' +
      '    <button type="submit" class="btn btn-primary btn-sm">Simpan Status</button>' +
      '  </div>' +
      '</form>'
    );

    $('#updateRegStatusForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      try {
        await S.updateRegistrationStatus(reg.regId, $('#detStatus').value, $('#detNote').value.trim());
        showToast('Status ' + reg.regId + ' diperbarui.', 'success');
        closeModal('detailModal');
        await loadDashboard();
      } catch (err) {
        showToast(err.message || 'Gagal memperbarui status.', 'error');
      }
    });

    openModal('detailModal');
  }

  function renderCodes() {
    const statusFilter = $('#filterCodeStatus').value;
    const filtered = state.codes.filter(function (c) {
      if (statusFilter === 'ALL') return true;
      return c.status === statusFilter;
    });

    const tbody = $('#codeTableBody');
    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Tidak ada kode konfirmasi pada filter ini.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (c) {
      const isUsed = c.sudahDipakai >= c.kuotaPakai || c.status === 'Terpakai';
      const isInactive = c.status === 'Nonaktif';
      return (
        '<tr>' +
        '  <td><div class="cell-primary font-mono">' + S.escapeHtml(c.kode) + '</div><div class="cell-sub">' + S.escapeHtml(c.catatan || S.formatDateID(c.createdAt)) + '</div></td>' +
        '  <td>' + (c.jenis === 'ROMBONGAN'
          ? '<span class="badge badge-warn">Rombongan</span><div class="cell-sub">Maks. ' + c.maxPeserta + ' siswa</div>'
          : '<span class="badge badge-neutral">Mandiri</span><div class="cell-sub">1 siswa</div>') + '</td>' +
        '  <td><div class="cell-primary">' + S.escapeHtml(c.namaPengirim || '-') + '</div></td>' +
        '  <td class="font-mono">' + S.escapeHtml(S.formatRupiah(c.nominal)) + '</td>' +
        '  <td>' + S.escapeHtml(String(c.sudahDipakai || 0)) + '/' + S.escapeHtml(String(c.kuotaPakai || 1)) +
          (c.usedByRegId ? '<div class="cell-sub font-mono">' + S.escapeHtml(c.usedByRegId) + '</div>' : '') + '</td>' +
        '  <td>' + statusBadge(c.status) + '</td>' +
        '  <td>' +
        '    <div class="row-actions">' +
        '      <button type="button" class="btn btn-wa btn-sm" data-copy-wa="' + S.escapeHtml(c.kode) + '" title="Salin pesan WA balasan">Salin WA</button>' +
        (!isUsed
          ? '<button type="button" class="btn btn-secondary btn-sm" data-toggle-code="' + S.escapeHtml(c.kode) + '" data-next="' + (isInactive ? 'Aktif' : 'Nonaktif') + '">' + (isInactive ? 'Aktifkan' : 'Nonaktifkan') + '</button>'
          : '') +
        (c.sudahDipakai === 0
          ? '<button type="button" class="btn btn-danger-soft btn-sm" data-del-code="' + S.escapeHtml(c.kode) + '">Hapus</button>'
          : '') +
        '    </div>' +
        '  </td>' +
        '</tr>'
      );
    }).join('');

    $$('[data-copy-wa]', tbody).forEach(function (btn) {
      btn.addEventListener('click', function () {
        const kode = btn.getAttribute('data-copy-wa');
        const rec = state.codes.find(function (c) { return c.kode === kode; });
        if (rec) copyToClipboard(buildCodeWaReply(rec), 'Pesan WA untuk ' + kode + ' disalin!');
      });
    });

    $$('[data-toggle-code]', tbody).forEach(function (btn) {
      btn.addEventListener('click', async function () {
        const kode = btn.getAttribute('data-toggle-code');
        const next = btn.getAttribute('data-next');
        try {
          await S.toggleCodeStatus(kode, next);
          showToast('Kode ' + kode + ' menjadi ' + next + '.', 'success');
          await loadDashboard();
        } catch (err) {
          showToast(err.message || 'Gagal mengubah status kode.', 'error');
        }
      });
    });

    $$('[data-del-code]', tbody).forEach(function (btn) {
      btn.addEventListener('click', async function () {
        const kode = btn.getAttribute('data-del-code');
        if (!window.confirm('Hapus kode konfirmasi "' + kode + '"?')) return;
        try {
          await S.deleteCode(kode);
          showToast('Kode ' + kode + ' dihapus.', 'info');
          await loadDashboard();
        } catch (err) {
          showToast(err.message || 'Gagal menghapus kode.', 'error');
        }
      });
    });
  }

  function exportAllStudentsCsv() {
    const header = [
      'No Pendaftaran', 'Jalur', 'Status', 'Waktu Daftar', 'Kode Konfirmasi',
      'Sesi', 'Nama Peserta', 'Asal Sekolah', 'Kelas', 'Jenis Kelamin',
      'NISN', 'Nama Wali / Koordinator', 'No WA', 'Biaya Per Siswa', 'Surat Rekomendasi'
    ];

    const csvCell = function (val) {
      const s = String(val == null ? '' : val).replace(/"/g, '""');
      return '"' + s + '"';
    };

    const rows = [header.map(csvCell).join(',')];
    const biayaMandiri = PAY.biayaMandiri || 25000;
    const biayaRombongan = PAY.biayaRombongan || 20000;

    state.registrations.forEach(function (r) {
      if (r.jenis === 'ROMBONGAN' && Array.isArray(r.peserta) && r.peserta.length) {
        r.peserta.forEach(function (p) {
          rows.push([
            r.regId, 'ROMBONGAN', r.status, S.formatDateID(r.createdAt), r.kodeKonfirmasi,
            r.sesiLabel || S.getSessionLabel(r.sesiId), p.nama, r.asalSekolah, p.kelas,
            p.jenisKelamin, p.nisn || '', r.namaKoordinator || '', p.waWali || r.noWa || '',
            biayaRombongan, r.suratNama || ''
          ].map(csvCell).join(','));
        });
      } else {
        rows.push([
          r.regId, 'MANDIRI', r.status, S.formatDateID(r.createdAt), r.kodeKonfirmasi,
          r.sesiLabel || S.getSessionLabel(r.sesiId), r.namaPeserta || '', r.asalSekolah || '',
          r.kelas || '', r.jenisKelamin || '', r.nisn || '', r.namaOrtu || '', r.noWa || '',
          r.totalBiaya || biayaMandiri, ''
        ].map(csvCell).join(','));
      }
    });

    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Data-Peserta-Tryout-TKA-SD-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showToast('File CSV peserta berhasil diekspor.', 'success');
  }

  function initEvents() {
    // Login
    $('#loginForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      const alertEl = $('#loginAlert');
      alertEl.classList.remove('show');
      const btn = $('#btnLoginSubmit');
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Memverifikasi...';
      try {
        await S.loginAdmin($('#loginUser').value.trim(), $('#loginPass').value);
        showView(true);
        await loadDashboard();
        $('#loginPass').value = '';
      } catch (err) {
        alertEl.textContent = err.message || 'Gagal login.';
        alertEl.classList.add('show');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Masuk';
      }
    });

    $('#btnLogout').addEventListener('click', async function () {
      await S.logoutAdmin();
      showView(false);
      showToast('Anda telah keluar dari Panel Panitia.', 'info');
    });

    $('#btnRefresh').addEventListener('click', function () {
      loadDashboard();
      showToast('Data diperbarui.', 'info');
    });

    $('#btnExportCsv').addEventListener('click', exportAllStudentsCsv);

    // Filters
    $('#filterSearch').addEventListener('input', renderRegistrations);
    $('#filterJenis').addEventListener('change', renderRegistrations);
    $('#filterStatus').addEventListener('change', renderRegistrations);
    $('#filterCodeStatus').addEventListener('change', renderCodes);

    // Code Generator auto nominal
    const syncNominal = function () {
      const jenis = $('#cgJenis').value;
      const maxInp = $('#cgMaxPeserta');
      const nomInp = $('#cgNominal');
      if (jenis === 'MANDIRI') {
        maxInp.value = '1';
        maxInp.readOnly = true;
        nomInp.value = String(PAY.biayaMandiri || 25000);
        $('#cgKodeCustom').placeholder = 'Otomatis DAFI-M-XXXXXX';
      } else {
        if (Number(maxInp.value) < 2) maxInp.value = '10';
        maxInp.readOnly = false;
        nomInp.value = String((Number(maxInp.value) || 10) * (PAY.biayaRombongan || 20000));
        $('#cgKodeCustom').placeholder = 'Otomatis DAFI-R-XXXXXX';
      }
    };
    $('#cgJenis').addEventListener('change', syncNominal);
    $('#cgMaxPeserta').addEventListener('input', function () {
      if ($('#cgJenis').value === 'ROMBONGAN') {
        $('#cgNominal').value = String((Number($('#cgMaxPeserta').value) || 0) * (PAY.biayaRombongan || 20000));
      }
    });
    syncNominal();

    $('#createCodeForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      const btn = $('#btnCreateCode');
      btn.disabled = true;
      try {
        const res = await S.createConfirmationCode({
          jenis: $('#cgJenis').value,
          maxPeserta: Number($('#cgMaxPeserta').value) || 1,
          nominal: Number($('#cgNominal').value) || 0,
          namaPengirim: $('#cgPengirim').value.trim(),
          kode: $('#cgKodeCustom').value.trim(),
          catatan: $('#cgCatatan').value.trim(),
          kuotaPakai: 1
        });
        const rec = res.code;
        state.lastCreatedWaText = buildCodeWaReply(rec);
        $('#codeCreatedBody').innerHTML = (
          '<div style="text-align:center;padding:8px 0 14px;">' +
          '  <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-subtle);font-weight:700;">Kode Konfirmasi Baru</div>' +
          '  <div class="font-mono" style="font-size:28px;font-weight:700;color:var(--primary);margin:6px 0;">' + S.escapeHtml(rec.kode) + '</div>' +
          '  <div style="font-size:13px;color:var(--text-muted);">' + (rec.jenis === 'ROMBONGAN' ? 'Jalur Rombongan • Maks. ' + rec.maxPeserta + ' siswa' : 'Jalur Mandiri • 1 siswa') + ' • ' + S.formatRupiah(rec.nominal) + '</div>' +
          '</div>' +
          '<div class="field"><label>Pratinjau Pesan Balasan WhatsApp</label><textarea class="textarea" readonly style="min-height:140px;font-size:12.5px;">' + S.escapeHtml(state.lastCreatedWaText) + '</textarea></div>'
        );
        openModal('codeCreatedModal');
        $('#cgPengirim').value = '';
        $('#cgKodeCustom').value = '';
        $('#cgCatatan').value = '';
        await loadDashboard();
      } catch (err) {
        showToast(err.message || 'Gagal menerbitkan kode.', 'error');
      } finally {
        btn.disabled = false;
      }
    });

    $('#btnCopyWaCreated').addEventListener('click', function () {
      copyToClipboard(state.lastCreatedWaText, 'Pesan balasan WhatsApp berhasil disalin!');
    });

    // Change Password
    $('#changePassForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      try {
        await S.changeAdminPassword($('#oldPass').value, $('#newPass').value);
        $('#oldPass').value = '';
        $('#newPass').value = '';
        showToast('Password panitia berhasil diperbarui.', 'success');
      } catch (err) {
        showToast(err.message || 'Gagal mengganti password.', 'error');
      }
    });

    // Reset Demo Data
    $('#btnResetDemo').addEventListener('click', function () {
      if (!window.confirm('Reset seluruh data demo lokal ke kondisi awal?')) return;
      S.resetDemoData();
      loadDashboard();
      showToast('Data demo dikembalikan ke kondisi awal.', 'info');
    });
  }

  document.addEventListener('DOMContentLoaded', async function () {
    initThemeAndMode();
    initEvents();
    if (S.getToken()) {
      showView(true);
      await loadDashboard();
    } else {
      showView(false);
    }
  });
})();
