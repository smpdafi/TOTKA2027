/**
 * TOTKASD — Logika Halaman Utama Pendaftaran Tryout TKA SD (SMP DAFI)
 */
(function () {
  'use strict';

  const CFG = window.TOTKASD_CONFIG || {};
  const S = window.TOTKASDStore;
  const EVENT = CFG.EVENT || {};
  const PAY = CFG.PEMBAYARAN || {};
  const UPLOAD = CFG.UPLOAD || { maxSizeMB: 5, allowedExtensions: ['pdf', 'jpg', 'jpeg', 'png'], allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png'] };
  const SESSIONS = CFG.SESSIONS || [];
  const THEME_KEY = (CFG.STORAGE_KEYS && CFG.STORAGE_KEYS.theme) || 'totkasd_theme_v1';

  // Application State
  const state = {
    activeTab: 'mandiri',
    verifiedMandiri: null, // { kode, ... }
    verifiedRombongan: null, // { kode, maxPeserta, ... }
    suratFile: null, // { name, type, size, dataUrl, base64 }
    roster: [],
    lastReceipt: null
  };

  let rowCounter = 0;

  // ---------- Small DOM Helpers ----------
  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function showToast(message, type) {
    const container = $('#toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (type || 'info');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(function () { el.remove(); }, 220);
    }, 3200);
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
    if (!$$('.modal-backdrop.open').length) {
      document.body.style.overflow = '';
    }
  }

  function copyText(text, triggerBtn, defaultLabel) {
    const finish = function () {
      showToast('Berhasil disalin: ' + text, 'success');
      if (triggerBtn) {
        triggerBtn.classList.add('copied');
        const oldHtml = triggerBtn.innerHTML;
        triggerBtn.textContent = 'Tersalin!';
        setTimeout(function () {
          triggerBtn.classList.remove('copied');
          triggerBtn.innerHTML = defaultLabel || oldHtml;
        }, 1800);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(finish).catch(function () {
        fallbackCopy(text);
        finish();
      });
    } else {
      fallbackCopy(text);
      finish();
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { }
    ta.remove();
  }

  function setFieldError(id, msg) {
    const errEl = document.getElementById('err_' + id);
    if (errEl) errEl.textContent = msg || '';
    const input = document.getElementById(id);
    if (input) {
      if (msg) input.classList.add('invalid');
      else input.classList.remove('invalid');
    }
  }

  function showFormAlert(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    if (!msg) {
      el.classList.remove('show');
      el.textContent = '';
      return;
    }
    el.textContent = msg;
    el.classList.add('show');
  }

  function statusIconSvg(kind) {
    if (kind === 'valid') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';
    }
    if (kind === 'error') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';
  }

  function setCodeStatus(elId, kind, message) {
    const el = document.getElementById(elId);
    if (!el) return;
    if (!message) {
      el.className = 'code-status';
      el.innerHTML = '';
      return;
    }
    el.className = 'code-status show ' + kind;
    el.innerHTML = statusIconSvg(kind) + '<span>' + S.escapeHtml(message) + '</span>';
  }

  // ---------- Config Hydration ----------
  function hydrateConfig() {
    const map = {
      tahunLabel: EVENT.tahunLabel || '2027',
      tanggalPelaksanaan: EVENT.tanggalPelaksanaan || '-',
      waktuPelaksanaan: EVENT.waktuPelaksanaan || '-',
      batasPendaftaran: EVENT.batasPendaftaran || '-',
      penyelenggaraLengkap: EVENT.penyelenggaraLengkap || 'SMP DAFI Sidoarjo',
      alamat: EVENT.alamat || '-',
      telepon: EVENT.telepon || '-',
      websiteLabel: EVENT.websiteLabel || 'www.dafi.sch.id',
      instagram: EVENT.instagram || '@dafipesantren_official',
      waPanitiaDisplay: EVENT.waPanitiaDisplay || '-',
      bank: PAY.bank || '-',
      noRekening: PAY.noRekening || '-',
      atasNama: PAY.atasNama || '-',
      biayaMandiri: S.formatRupiah(PAY.biayaMandiri || 25000),
      biayaRombongan: S.formatRupiah(PAY.biayaRombongan || 20000),
      catatanBayar: PAY.catatan || '',
      minPesertaRombongan: String(PAY.minPesertaRombongan || 5),
      maxSizeMB: String(UPLOAD.maxSizeMB || 5) + ' MB'
    };

    $$('[data-cfg]').forEach(function (el) {
      const key = el.getAttribute('data-cfg');
      if (Object.prototype.hasOwnProperty.call(map, key)) {
        el.textContent = map[key];
      }
    });

    // Update website anchor if present
    const webLink = $('a[data-cfg="websiteLabel"]');
    if (webLink && EVENT.website) webLink.href = EVENT.website;

    // Demo banner & hints
    if (S.isDemoMode()) {
      const banner = $('#demoBanner');
      if (banner) banner.hidden = false;
      const mHints = $('#mDemoHints');
      const rHints = $('#rDemoHints');
      if (mHints) mHints.hidden = false;
      if (rHints) rHints.hidden = false;
    }

    // Render sessions radio groups
    renderSessionGroup('mSessionGroup', 'mSession');
    renderSessionGroup('rSessionGroup', 'rSession');

    // Initialize WhatsApp links
    updateWaLinks();
  }

  function renderSessionGroup(containerId, inputName) {
    const wrap = document.getElementById(containerId);
    if (!wrap) return;
    wrap.innerHTML = SESSIONS.map(function (sesi, idx) {
      return (
        '<label class="radio-card' + (idx === 0 ? ' selected' : '') + '">' +
        '  <input type="radio" name="' + inputName + '" value="' + S.escapeHtml(sesi.id) + '"' + (idx === 0 ? ' checked' : '') + ' />' +
        '  <span class="radio-dot"></span>' +
        '  <span class="radio-label">' +
        '    <strong>' + S.escapeHtml(sesi.label) + '</strong>' +
        '    <span>' + S.escapeHtml(sesi.detail) + '</span>' +
        '  </span>' +
        '</label>'
      );
    }).join('');
    bindRadioCards(wrap);
  }

  function bindRadioCards(root) {
    const cards = $$('.radio-card', root);
    cards.forEach(function (card) {
      const radio = $('input[type="radio"]', card);
      if (!radio) return;
      radio.addEventListener('change', function () {
        cards.forEach(function (c) {
          const r = $('input[type="radio"]', c);
          c.classList.toggle('selected', Boolean(r && r.checked));
        });
      });
    });
  }

  // ---------- Dynamic WhatsApp Links ----------
  function getValidRosterEntries() {
    return state.roster.filter(function (row) {
      return String(row.nama || '').trim().length > 0;
    });
  }

  function updateWaLinks() {
    const waGeneral = S.buildWaUrl(
      EVENT.waPanitia,
      'Assalamu\'alaikum Panitia Tryout TKA SD SMP DAFI.\n' +
      'Saya ingin mengirim bukti pembayaran pendaftaran dan memohon Kode Konfirmasi.\n' +
      'Jalur: (Mandiri / Rombongan)\n' +
      'Nama Peserta / Sekolah: \n' +
      'Jumlah Siswa: \n' +
      'Nominal Transfer: '
    );
    const btnHeader = $('#btnWaHeader');
    const footerWa = $('#footerWaLink');
    if (btnHeader) btnHeader.href = waGeneral;
    if (footerWa) footerWa.href = waGeneral;

    // Mandiri WA prefill
    const mNama = ($('#mNama') && $('#mNama').value.trim()) || '[Nama Peserta]';
    const mSekolah = ($('#mSekolah') && $('#mSekolah').value.trim()) || '[Asal SD/MI]';
    const mOrtu = ($('#mOrtu') && $('#mOrtu').value.trim()) || '[Nama Wali]';
    const btnWaM = $('#btnWaMandiri');
    if (btnWaM) {
      btnWaM.href = S.buildWaUrl(
        EVENT.waPanitia,
        'Assalamu\'alaikum Panitia Tryout TKA SD SMP DAFI.\n' +
        'Saya ingin mengirim bukti pembayaran untuk *Daftar Mandiri*:\n' +
        '- Nama Peserta: ' + mNama + '\n' +
        '- Asal Sekolah: ' + mSekolah + '\n' +
        '- Orang Tua/Wali: ' + mOrtu + '\n' +
        '- Nominal Transfer: ' + S.formatRupiah(PAY.biayaMandiri || 25000) + '\n\n' +
        'Mohon verifikasi dan kirimkan Kode Konfirmasi. Terima kasih.'
      );
    }

    // Rombongan WA prefill
    const rSekolah = ($('#rSekolah') && $('#rSekolah').value.trim()) || '[Nama Sekolah]';
    const rKoord = ($('#rKoordinator') && $('#rKoordinator').value.trim()) || '[Nama Koordinator]';
    const filledCount = getValidRosterEntries().length;
    const totalBiaya = filledCount * (PAY.biayaRombongan || 20000);
    const btnWaR = $('#btnWaRombongan');
    if (btnWaR) {
      btnWaR.href = S.buildWaUrl(
        EVENT.waPanitia,
        'Assalamu\'alaikum Panitia Tryout TKA SD SMP DAFI.\n' +
        'Kami ingin mengirim bukti pembayaran untuk *Daftar Rombongan*:\n' +
        '- Nama Sekolah: ' + rSekolah + '\n' +
        '- Guru Pendamping: ' + rKoord + '\n' +
        '- Jumlah Peserta: ' + (filledCount || '[Jumlah]') + ' siswa\n' +
        '- Nominal Transfer: ' + (filledCount ? S.formatRupiah(totalBiaya) : '[Total Nominal]') + '\n\n' +
        'Mohon verifikasi dan kirimkan Kode Konfirmasi Rombongan. Terima kasih.'
      );
    }
  }

  // ---------- Tab Navigation ----------
  function switchTab(tabName) {
    state.activeTab = tabName === 'rombongan' ? 'rombongan' : 'mandiri';
    $$('.reg-tab').forEach(function (btn) {
      const isAct = btn.getAttribute('data-tab') === state.activeTab;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    const pm = $('#panelMandiri');
    const pr = $('#panelRombongan');
    if (pm) pm.classList.toggle('active', state.activeTab === 'mandiri');
    if (pr) pr.classList.toggle('active', state.activeTab === 'rombongan');
  }

  // ---------- Theme & Navigation ----------
  function initChrome() {
    const themeBtn = $('#btnThemeToggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        const isDark = document.documentElement.classList.toggle('dark');
        try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'); } catch (e) { }
      });
    }

    const menuBtn = $('#btnMenuToggle');
    const mobileNav = $('#mobileNav');
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener('click', function () {
        const open = mobileNav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      $$('a', mobileNav).forEach(function (a) {
        a.addEventListener('click', function () {
          mobileNav.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Active nav highlight on scroll
    const navLinks = $$('.nav-links .nav-link');
    const sections = navLinks.map(function (a) {
      const id = (a.getAttribute('href') || '').replace('#', '');
      return document.getElementById(id);
    }).filter(Boolean);

    if (window.IntersectionObserver && sections.length) {
      const obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach(function (a) {
              a.classList.toggle('active', a.getAttribute('href') === '#' + id);
            });
          }
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      sections.forEach(function (sec) { obs.observe(sec); });
    }

    // Close demo banner
    const btnCloseDemo = $('#btnCloseDemoBanner');
    if (btnCloseDemo) {
      btnCloseDemo.addEventListener('click', function () {
        const banner = $('#demoBanner');
        if (banner) banner.hidden = true;
      });
    }

    // Demo code quick fill chips
    $$('[data-fill-code]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const code = btn.getAttribute('data-fill-code');
        const mode = btn.getAttribute('data-fill-mode');
        switchTab(mode);
        const regSec = $('#pendaftaran');
        if (regSec) regSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (mode === 'mandiri') {
          const inp = $('#mKode');
          if (inp) { inp.value = code; inp.focus(); }
          runVerifyCode('MANDIRI');
        } else {
          const inp = $('#rKode');
          if (inp) { inp.value = code; inp.focus(); }
          runVerifyCode('ROMBONGAN');
        }
        showToast('Kode demo ' + code + ' diisi ke formulir.', 'info');
      });
    });

    // Jump buttons (hero & footer)
    $$('[data-jump-tab]').forEach(function (el) {
      el.addEventListener('click', function () {
        const mode = el.getAttribute('data-jump-tab');
        switchTab(mode);
        const sec = $('#pendaftaran');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Tab clicks
    $$('.reg-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-tab'));
      });
    });

    // Copy rekening
    const btnCopyRek = $('#btnCopyRekening');
    if (btnCopyRek) {
      const origHtml = btnCopyRek.innerHTML;
      btnCopyRek.addEventListener('click', function () {
        copyText(String(PAY.noRekening || ''), btnCopyRek, origHtml);
      });
    }

    // Modals close buttons & backdrop click & ESC
    $$('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeModal(btn.getAttribute('data-close-modal'));
      });
    });
    $$('.modal-backdrop').forEach(function (bd) {
      bd.addEventListener('click', function (e) {
        if (e.target === bd) closeModal(bd.id);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        $$('.modal-backdrop.open').forEach(function (bd) { closeModal(bd.id); });
      }
    });
  }

  // ---------- Confirmation Code Verification ----------
  async function runVerifyCode(jenis) {
    const isMandiri = jenis === 'MANDIRI';
    const inp = isMandiri ? $('#mKode') : $('#rKode');
    const btn = isMandiri ? $('#btnCekKodeMandiri') : $('#btnCekKodeRombongan');
    const statusId = isMandiri ? 'mKodeStatus' : 'rKodeStatus';
    const code = S.normalizeCode(inp ? inp.value : '');
    if (inp) inp.value = code;

    if (!code) {
      if (isMandiri) state.verifiedMandiri = null;
      else state.verifiedRombongan = null;
      setCodeStatus(statusId, 'error', 'Silakan masukkan Kode Konfirmasi terlebih dahulu.');
      if (inp) inp.classList.add('invalid');
      return false;
    }

    const jumlah = isMandiri ? 1 : Math.max(1, getValidRosterEntries().length);
    const oldBtnText = btn ? btn.textContent : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Mengecek...';
    }
    setCodeStatus(statusId, 'info', 'Memeriksa validitas kode konfirmasi...');

    try {
      const result = await S.verifyConfirmationCode(code, jenis, jumlah);
      if (result && result.valid) {
        if (isMandiri) {
          state.verifiedMandiri = result.code;
          updateMandiriMeta();
        } else {
          state.verifiedRombongan = result.code;
          updateRombonganTotals();
        }
        if (inp) {
          inp.classList.remove('invalid');
          inp.classList.add('valid');
        }
        setCodeStatus(statusId, 'valid', result.message);
        return true;
      } else {
        if (isMandiri) {
          state.verifiedMandiri = null;
          updateMandiriMeta();
        } else {
          state.verifiedRombongan = null;
          updateRombonganTotals();
        }
        if (inp) {
          inp.classList.remove('valid');
          inp.classList.add('invalid');
        }
        setCodeStatus(statusId, 'error', (result && result.message) || 'Kode konfirmasi tidak valid.');
        return false;
      }
    } catch (err) {
      if (isMandiri) state.verifiedMandiri = null;
      else state.verifiedRombongan = null;
      setCodeStatus(statusId, 'error', 'Gagal memverifikasi kode: ' + (err.message || 'Coba lagi.'));
      return false;
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = oldBtnText;
      }
    }
  }

  function updateMandiriMeta() {
    const meta = $('#mSubmitMeta');
    if (!meta) return;
    if (state.verifiedMandiri) {
      meta.textContent = 'Kode ' + state.verifiedMandiri.kode + ' terverifikasi • Siap dikirim';
      meta.style.color = 'var(--success)';
    } else {
      meta.textContent = 'Lengkapi formulir & verifikasi kode konfirmasi';
      meta.style.color = 'var(--text-subtle)';
    }
  }

  // ---------- Roster Table (Daftar Rombongan) ----------
  function createEmptyRow() {
    rowCounter += 1;
    return {
      id: 'row_' + rowCounter,
      nama: '',
      kelas: 'Kelas 6',
      jenisKelamin: 'Laki-laki',
      nisn: '',
      waWali: ''
    };
  }

  function renderRoster() {
    const tbody = $('#rRosterBody');
    if (!tbody) return;

    if (!state.roster.length) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--text-subtle);font-size:13px;">Belum ada baris peserta. Klik <strong>+ Tambah Peserta</strong> atau <strong>Import CSV / Tempel Excel</strong>.</td></tr>';
      updateRombonganTotals();
      return;
    }

    tbody.innerHTML = state.roster.map(function (row, idx) {
      return (
        '<tr data-row-id="' + row.id + '">' +
        '  <td class="row-num">' + (idx + 1) + '</td>' +
        '  <td><input type="text" class="input" data-field="nama" placeholder="Nama lengkap siswa" value="' + S.escapeHtml(row.nama) + '" /></td>' +
        '  <td>' +
        '    <select class="select" data-field="kelas">' +
        '      <option value="Kelas 6"' + (row.kelas === 'Kelas 6' ? ' selected' : '') + '>Kelas 6</option>' +
        '      <option value="Kelas 5"' + (row.kelas === 'Kelas 5' ? ' selected' : '') + '>Kelas 5</option>' +
        '      <option value="Kelas 4"' + (row.kelas === 'Kelas 4' ? ' selected' : '') + '>Kelas 4</option>' +
        '    </select>' +
        '  </td>' +
        '  <td>' +
        '    <select class="select" data-field="jenisKelamin">' +
        '      <option value="Laki-laki"' + (row.jenisKelamin === 'Laki-laki' ? ' selected' : '') + '>Laki-laki</option>' +
        '      <option value="Perempuan"' + (row.jenisKelamin === 'Perempuan' ? ' selected' : '') + '>Perempuan</option>' +
        '    </select>' +
        '  </td>' +
        '  <td><input type="text" class="input font-mono" data-field="nisn" inputmode="numeric" maxlength="10" placeholder="Opsional" value="' + S.escapeHtml(row.nisn) + '" /></td>' +
        '  <td><input type="tel" class="input font-mono" data-field="waWali" inputmode="tel" placeholder="Opsional" value="' + S.escapeHtml(row.waWali) + '" /></td>' +
        '  <td style="text-align:center;">' +
        '    <button type="button" class="row-del-btn" data-del-row="' + row.id + '" title="Hapus baris">' +
        '      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>' +
        '    </button>' +
        '  </td>' +
        '</tr>'
      );
    }).join('');

    // Bind row input updates without full re-render
    $$('tr[data-row-id]', tbody).forEach(function (tr) {
      const id = tr.getAttribute('data-row-id');
      const item = state.roster.find(function (r) { return r.id === id; });
      if (!item) return;

      $$('[data-field]', tr).forEach(function (ctrl) {
        const field = ctrl.getAttribute('data-field');
        const evt = ctrl.tagName === 'SELECT' ? 'change' : 'input';
        ctrl.addEventListener(evt, function () {
          let val = ctrl.value;
          if (field === 'nisn') {
            val = val.replace(/\D/g, '').slice(0, 10);
            if (ctrl.value !== val) ctrl.value = val;
          }
          item[field] = val;
          updateRombonganTotals();
        });
      });

      const delBtn = $('[data-del-row]', tr);
      if (delBtn) {
        delBtn.addEventListener('click', function () {
          state.roster = state.roster.filter(function (r) { return r.id !== id; });
          renderRoster();
        });
      }
    });

    updateRombonganTotals();
  }

  function updateRombonganTotals() {
    const valid = getValidRosterEntries();
    const count = valid.length;
    const total = count * (PAY.biayaRombongan || 20000);

    const setText = function (id, txt) { const el = document.getElementById(id); if (el) el.textContent = txt; };
    setText('rCountLabel', String(count));
    setText('rTotalLabel', S.formatRupiah(total));
    setText('rBoxCount', String(count));
    setText('rBoxTotal', S.formatRupiah(total));
    setText('rSubmitCount', String(count));
    setText('rSubmitTotal', S.formatRupiah(total));

    const meta = $('#rSubmitMeta');
    if (meta) {
      const parts = [];
      parts.push(state.suratFile ? 'Surat: ' + state.suratFile.name : 'Surat rekomendasi: belum diunggah');
      if (state.verifiedRombongan) {
        if (count > Number(state.verifiedRombongan.maxPeserta || 0)) {
          parts.push('Melebihi kuota kode (' + state.verifiedRombongan.maxPeserta + ')');
          meta.style.color = 'var(--danger)';
        } else {
          parts.push('Kode ' + state.verifiedRombongan.kode + ' (maks ' + state.verifiedRombongan.maxPeserta + ')');
          meta.style.color = 'var(--success)';
        }
      } else {
        meta.style.color = 'var(--text-subtle)';
      }
      meta.textContent = parts.join(' • ');
    }

    // Re-check quota warning if code already verified
    if (state.verifiedRombongan) {
      const maxP = Number(state.verifiedRombongan.maxPeserta || 0);
      if (count > maxP) {
        setCodeStatus('rKodeStatus', 'error', 'Jumlah peserta terisi (' + count + ' siswa) melebihi kuota kode ' + state.verifiedRombongan.kode + ' (maksimal ' + maxP + ' siswa).');
      } else {
        setCodeStatus('rKodeStatus', 'valid', 'Kode valid! Berlaku untuk Daftar Rombongan hingga maksimal ' + maxP + ' siswa (' + count + '/' + maxP + ' terisi).');
      }
    }

    updateWaLinks();
  }

  // ---------- Import CSV / Paste Excel ----------
  function parseCsvLine(line, delimiter) {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = !inQuotes;
      } else if (ch === delimiter && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function normalizeImportedKelas(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (s.includes('4') || s === 'iv') return 'Kelas 4';
    if (s.includes('5') || s === 'v') return 'Kelas 5';
    return 'Kelas 6';
  }

  function normalizeImportedGender(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (s.startsWith('p') || s.includes('wanita') || s.includes('perempuan') || s === 'f') return 'Perempuan';
    return 'Laki-laki';
  }

  function parseRosterText(rawText) {
    const lines = String(rawText || '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .map(function (l) { return l.trim(); })
      .filter(Boolean);

    if (!lines.length) return [];

    // Deteksi delimiter otomatis: tab, titik koma, atau koma
    const sample = lines[0];
    let delimiter = ',';
    if (sample.includes('\t')) delimiter = '\t';
    else if (sample.split(';').length > sample.split(',').length) delimiter = ';';

    const rows = [];
    lines.forEach(function (line, idx) {
      const cols = parseCsvLine(line, delimiter);
      const first = (cols[0] || '').toLowerCase();
      // Lewati baris header jika terdeteksi
      if (idx === 0 && (first.includes('nama') || first === 'no' || first === 'name')) {
        return;
      }
      // Jika kolom pertama berupa nomor urut (angka kecil 1-200) dan kolom kedua nama
      let offset = 0;
      if (/^\d{1,3}$/.test(cols[0] || '') && cols[1] && !/^\d+$/.test(cols[1])) {
        offset = 1;
      }
      const nama = (cols[offset] || '').trim();
      if (!nama) return;

      rowCounter += 1;
      rows.push({
        id: 'row_' + rowCounter,
        nama: nama,
        kelas: normalizeImportedKelas(cols[offset + 1]),
        jenisKelamin: normalizeImportedGender(cols[offset + 2]),
        nisn: String(cols[offset + 3] || '').replace(/\D/g, '').slice(0, 10),
        waWali: String(cols[offset + 4] || '').trim()
      });
    });

    return rows;
  }

  function initRosterControls() {
    state.roster = [createEmptyRow(), createEmptyRow(), createEmptyRow()];
    renderRoster();

    $('#btnAddRow').addEventListener('click', function () {
      state.roster.push(createEmptyRow());
      renderRoster();
    });
    $('#btnAdd5Rows').addEventListener('click', function () {
      for (let i = 0; i < 5; i++) state.roster.push(createEmptyRow());
      renderRoster();
      showToast('5 baris peserta ditambahkan.', 'info');
    });

    $('#btnDownloadCsvTemplate').addEventListener('click', function () {
      const csv = '\uFEFFNama Lengkap,Kelas,Jenis Kelamin,NISN,No WA Wali\n' +
        'Ahmad Fauzan,Kelas 6,Laki-laki,0123456781,081234567891\n' +
        'Aisyah Humaira,Kelas 6,Perempuan,0123456782,081234567892\n';
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Template-Peserta-Rombongan-TKA-SD.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast('Template CSV berhasil diunduh.', 'success');
    });

    // Import Modal
    const pasteArea = $('#pasteArea');
    const previewInfo = $('#importPreviewInfo');
    const csvInput = $('#csvFileInput');

    const updateImportPreview = function () {
      const parsed = parseRosterText(pasteArea.value);
      if (!pasteArea.value.trim()) {
        previewInfo.textContent = '';
      } else if (!parsed.length) {
        previewInfo.innerHTML = '<span style="color:var(--danger);font-weight:600;">Tidak ditemukan baris peserta yang valid.</span>';
      } else {
        previewInfo.innerHTML = '<span style="color:var(--success);font-weight:700;">Terdeteksi ' + parsed.length + ' siswa siap diimpor.</span>';
      }
    };

    $('#btnOpenImportModal').addEventListener('click', function () {
      openModal('importModal');
      updateImportPreview();
    });
    $('#btnPickCsvFile').addEventListener('click', function () { csvInput.click(); });
    csvInput.addEventListener('change', function () {
      const file = csvInput.files && csvInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        pasteArea.value = String(reader.result || '').replace(/^\uFEFF/, '');
        updateImportPreview();
      };
      reader.readAsText(file, 'utf-8');
      csvInput.value = '';
    });
    $('#btnInsertSamplePaste').addEventListener('click', function () {
      pasteArea.value =
        'Nama Lengkap\tKelas\tJenis Kelamin\tNISN\tNo WA Wali\n' +
        'Muhammad Rayyan\tKelas 6\tLaki-laki\t0124112233\t081234560101\n' +
        'Fatimah Azzahra\tKelas 6\tPerempuan\t0124112234\t081234560102\n' +
        'Daffa Alfarizi\tKelas 5\tLaki-laki\t0124112235\t081234560103\n' +
        'Salsabila Putri\tKelas 6\tPerempuan\t0124112236\t081234560104\n' +
        'Rafka Ramadhan\tKelas 6\tLaki-laki\t0124112237\t081234560105';
      updateImportPreview();
    });
    pasteArea.addEventListener('input', updateImportPreview);

    const applyImport = function (replaceAll) {
      const parsed = parseRosterText(pasteArea.value);
      if (!parsed.length) {
        showToast('Belum ada data peserta valid untuk diimpor.', 'error');
        return;
      }
      const maxP = Number(PAY.maxPesertaRombongan || 100);
      if (replaceAll) {
        state.roster = parsed.slice(0, maxP);
      } else {
        // Buang baris kosong bawaan jika semua masih kosong
        const filled = getValidRosterEntries();
        state.roster = filled.concat(parsed).slice(0, maxP);
      }
      renderRoster();
      closeModal('importModal');
      showToast(parsed.length + ' siswa berhasil ditambahkan ke tabel.', 'success');
    };

    $('#btnImportAppend').addEventListener('click', function () { applyImport(false); });
    $('#btnImportReplace').addEventListener('click', function () { applyImport(true); });
  }

  // ---------- Upload Surat Rekomendasi Sekolah ----------
  function initUploadSurat() {
    const input = $('#rSuratInput');
    const dropzone = $('#rDropzone');
    const previewWrap = $('#rFilePreview');

    const handleFile = function (file) {
      if (!file) return;
      setFieldError('rSurat', '');
      dropzone.classList.remove('invalid');

      const ext = (file.name.split('.').pop() || '').toLowerCase();
      const allowedExt = UPLOAD.allowedExtensions || ['pdf', 'jpg', 'jpeg', 'png'];
      if (allowedExt.indexOf(ext) === -1) {
        setFieldError('rSurat', 'Format file tidak didukung. Unggah file PDF, JPG, JPEG, atau PNG.');
        dropzone.classList.add('invalid');
        return;
      }

      const maxBytes = (UPLOAD.maxSizeMB || 5) * 1024 * 1024;
      if (file.size > maxBytes) {
        setFieldError('rSurat', 'Ukuran file melebihi batas maksimal ' + (UPLOAD.maxSizeMB || 5) + ' MB (' + S.formatFileSize(file.size) + ').');
        dropzone.classList.add('invalid');
        return;
      }

      const reader = new FileReader();
      reader.onload = function () {
        const dataUrl = String(reader.result || '');
        const commaIdx = dataUrl.indexOf(',');
        const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '';
        state.suratFile = {
          name: file.name,
          type: file.type || (ext === 'pdf' ? 'application/pdf' : 'image/' + (ext === 'jpg' ? 'jpeg' : ext)),
          size: file.size,
          dataUrl: dataUrl,
          base64: base64
        };
        renderFilePreview();
        updateRombonganTotals();
        showToast('Surat rekomendasi "' + file.name + '" siap diunggah.', 'success');
      };
      reader.onerror = function () {
        setFieldError('rSurat', 'Gagal membaca file. Silakan coba pilih ulang.');
      };
      reader.readAsDataURL(file);
    };

    const renderFilePreview = function () {
      if (!state.suratFile) {
        dropzone.hidden = false;
        previewWrap.hidden = true;
        previewWrap.innerHTML = '';
        return;
      }
      const f = state.suratFile;
      const isImg = f.type.startsWith('image/');
      dropzone.hidden = true;
      previewWrap.hidden = false;
      previewWrap.innerHTML = (
        '<div class="file-preview-card">' +
        '  <div class="file-thumb">' + (isImg ? '<img src="' + f.dataUrl + '" alt="Pratinjau surat rekomendasi" />' : 'PDF') + '</div>' +
        '  <div class="file-meta">' +
        '    <strong title="' + S.escapeHtml(f.name) + '">' + S.escapeHtml(f.name) + '</strong>' +
        '    <span>Siap diunggah • ' + S.formatFileSize(f.size) + '</span>' +
        '  </div>' +
        '  <div class="file-actions">' +
        '    <button type="button" class="btn btn-secondary btn-sm" id="btnPreviewSurat">Lihat</button>' +
        '    <button type="button" class="btn btn-secondary btn-sm" id="btnReplaceSurat">Ganti</button>' +
        '    <button type="button" class="btn btn-danger-soft btn-sm" id="btnRemoveSurat">Hapus</button>' +
        '  </div>' +
        '</div>'
      );

      $('#btnPreviewSurat').addEventListener('click', function () {
        const body = $('#filePreviewModalBody');
        $('#filePreviewTitle').textContent = f.name;
        if (isImg) {
          body.innerHTML = '<img src="' + f.dataUrl + '" alt="Surat Rekomendasi" style="max-width:100%;max-height:70vh;margin:0 auto;border-radius:8px;border:1px solid var(--border);" />';
        } else {
          body.innerHTML = '<iframe src="' + f.dataUrl + '" style="width:100%;height:70vh;border:1px solid var(--border);border-radius:8px;" title="Pratinjau PDF Surat Rekomendasi"></iframe>';
        }
        openModal('filePreviewModal');
      });

      $('#btnReplaceSurat').addEventListener('click', function () { input.click(); });
      $('#btnRemoveSurat').addEventListener('click', function () {
        state.suratFile = null;
        input.value = '';
        renderFilePreview();
        updateRombonganTotals();
      });
    };

    dropzone.addEventListener('click', function () { input.click(); });
    dropzone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        input.click();
      }
    });
    input.addEventListener('change', function () {
      if (input.files && input.files[0]) handleFile(input.files[0]);
    });

    ['dragenter', 'dragover'].forEach(function (evtName) {
      dropzone.addEventListener(evtName, function (e) {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('dragover');
      });
    });
    ['dragleave', 'drop'].forEach(function (evtName) {
      dropzone.addEventListener(evtName, function (e) {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('dragover');
      });
    });
    dropzone.addEventListener('drop', function (e) {
      const files = e.dataTransfer && e.dataTransfer.files;
      if (files && files[0]) handleFile(files[0]);
    });

    // Template Surat Rekomendasi Modal
    $('#btnOpenTemplateSurat').addEventListener('click', function () {
      const sekolah = ($('#rSekolah').value.trim()) || '[NAMA SD / MI ASAL]';
      const koord = ($('#rKoordinator').value.trim()) || '[Nama Guru Pendamping]';
      const jabatan = ($('#rJabatan').value.trim()) || 'Guru Kelas 6';
      const wa = ($('#rWa').value.trim()) || '[Nomor WhatsApp]';
      const filled = getValidRosterEntries();
      const totalSiswa = filled.length || '[Jumlah]';
      const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

      const tableRows = (filled.length ? filled : [
        { nama: '....................................', kelas: 'Kelas 6', jenisKelamin: 'L / P' },
        { nama: '....................................', kelas: 'Kelas 6', jenisKelamin: 'L / P' },
        { nama: '....................................', kelas: 'Kelas 6', jenisKelamin: 'L / P' }
      ]).map(function (p, i) {
        return '<tr><td style="text-align:center;width:36px;">' + (i + 1) + '</td><td>' + S.escapeHtml(p.nama) + '</td><td style="text-align:center;width:90px;">' + S.escapeHtml(p.kelas) + '</td><td style="text-align:center;width:100px;">' + S.escapeHtml(p.jenisKelamin) + '</td></tr>';
      }).join('');

      $('#templateSuratBody').innerHTML = (
        '<div class="letter-paper">' +
        '  <div class="letter-kop">' +
        '    <strong>' + S.escapeHtml(sekolah) + '</strong>' +
        '    <div>Alamat Sekolah: ........................................................ • Telp: ................</div>' +
        '  </div>' +
        '  <div class="letter-title">' +
        '    <strong>SURAT REKOMENDASI PESERTA</strong><br />' +
        '    <span>Nomor: .... / .... / .... / ' + S.escapeHtml(EVENT.tahunLabel || '2027') + '</span>' +
        '  </div>' +
        '  <p>Yang bertanda tangan di bawah ini Kepala Sekolah <strong>' + S.escapeHtml(sekolah) + '</strong>, dengan ini memberikan rekomendasi dan menugaskan:</p>' +
        '  <table style="margin:6px 0 12px 14px;font-size:13px;">' +
        '    <tr><td style="width:170px;">Nama Guru Pendamping</td><td>: ' + S.escapeHtml(koord) + '</td></tr>' +
        '    <tr><td>Jabatan</td><td>: ' + S.escapeHtml(jabatan) + '</td></tr>' +
        '    <tr><td>No. WhatsApp Aktif</td><td>: ' + S.escapeHtml(wa) + '</td></tr>' +
        '    <tr><td>Jumlah Peserta</td><td>: <strong>' + S.escapeHtml(String(totalSiswa)) + ' siswa</strong></td></tr>' +
        '  </table>' +
        '  <p>Untuk mengikuti kegiatan <strong>' + S.escapeHtml(EVENT.namaLengkap || 'Tryout TKA Jenjang SD/MI') + '</strong> yang diselenggarakan oleh <strong>SMP DAFI Sidoarjo</strong> pada tanggal ' + S.escapeHtml(EVENT.tanggalPelaksanaan || '-') + '.</p>' +
        '  <p style="margin-bottom:4px;"><strong>Daftar Peserta Rombongan:</strong></p>' +
        '  <table class="letter-tbl">' +
        '    <thead><tr><th style="text-align:center;">No</th><th>Nama Lengkap Siswa</th><th style="text-align:center;">Kelas</th><th style="text-align:center;">L/P</th></tr></thead>' +
        '    <tbody>' + tableRows + '</tbody>' +
        '  </table>' +
        '  <p>Demikian surat rekomendasi ini dibuat dengan sebenar-benarnya untuk dapat digunakan sebagaimana mestinya.</p>' +
        '  <div class="letter-sign">' +
        '    <div class="letter-sign-box">' +
        '      <div>Sidoarjo, ' + S.escapeHtml(todayStr) + '</div>' +
        '      <div>Kepala Sekolah,</div>' +
        '      <div style="height:56px;"></div>' +
        '      <div style="border-top:1px solid #0F172A;padding-top:4px;"><strong>( ...................................... )</strong><br />NIP. ..............................</div>' +
        '    </div>' +
        '  </div>' +
        '</div>' +
        '<p style="margin:12px 0 0;font-size:12.5px;color:var(--text-subtle);">Tips: Cetak/simpan sebagai PDF, pindahkan ke kop resmi sekolah bila diperlukan, tanda tangani &amp; stempel Kepala Sekolah, lalu unggah scan/foto surat tersebut pada formulir.</p>'
      );
      openModal('templateSuratModal');
    });

    $('#btnPrintTemplateSurat').addEventListener('click', function () { window.print(); });
  }

  // ---------- Receipt Rendering ----------
  function renderReceiptHtml(reg) {
    const isRombongan = reg.jenis === 'ROMBONGAN';
    const statusCls = reg.status === 'Terverifikasi' ? '' : (reg.status === 'Dibatalkan' ? 'cancelled' : 'pending');
    const studentTable = isRombongan && Array.isArray(reg.peserta)
      ? (
        '<div class="receipt-students-wrap">' +
        '  <h4>Daftar Peserta Rombongan (' + reg.peserta.length + ' Siswa)</h4>' +
        '  <table class="receipt-students-table">' +
        '    <thead><tr><th style="width:36px;text-align:center;">No</th><th>Nama Lengkap Siswa</th><th style="width:82px;">Kelas</th><th style="width:94px;">L/P</th><th style="width:115px;">NISN</th></tr></thead>' +
        '    <tbody>' +
        reg.peserta.map(function (p, i) {
          return '<tr><td style="text-align:center;">' + (i + 1) + '</td><td>' + S.escapeHtml(p.nama) + '</td><td>' + S.escapeHtml(p.kelas) + '</td><td>' + S.escapeHtml(p.jenisKelamin) + '</td><td class="font-mono">' + S.escapeHtml(p.nisn || '-') + '</td></tr>';
        }).join('') +
        '    </tbody>' +
        '  </table>' +
        '</div>'
      )
      : '';

    const kvItems = isRombongan
      ? [
        ['Jalur Pendaftaran', 'Rombongan Sekolah (Kolektif)'],
        ['Asal Sekolah', reg.asalSekolah],
        ['NPSN', reg.npsn || '-'],
        ['Guru Pendamping', (reg.namaKoordinator || '-') + (reg.jabatanKoordinator ? ' (' + reg.jabatanKoordinator + ')' : '')],
        ['WhatsApp Koordinator', reg.noWa || '-'],
        ['Jumlah Peserta', reg.totalPeserta + ' siswa'],
        ['Total Biaya Terkonfirmasi', S.formatRupiah(reg.totalBiaya)],
        ['Kode Konfirmasi', reg.kodeKonfirmasi],
        ['Sesi / Lokasi', reg.sesiLabel || S.getSessionLabel(reg.sesiId)],
        ['Surat Rekomendasi', reg.suratNama || 'Terunggah'],
        ['Waktu Daftar', S.formatDateID(reg.createdAt)],
        ['Pelaksanaan', (EVENT.tanggalPelaksanaan || '-') + ' • ' + (EVENT.waktuPelaksanaan || '')]
      ]
      : [
        ['Jalur Pendaftaran', 'Mandiri (Perorangan)'],
        ['Nama Lengkap Peserta', reg.namaPeserta],
        ['Asal Sekolah', reg.asalSekolah],
        ['Kelas / Jenis Kelamin', (reg.kelas || '-') + ' • ' + (reg.jenisKelamin || '-')],
        ['NISN', reg.nisn || '-'],
        ['Nama Orang Tua / Wali', reg.namaOrtu || '-'],
        ['WhatsApp Aktif', reg.noWa || '-'],
        ['Total Biaya Terkonfirmasi', S.formatRupiah(reg.totalBiaya)],
        ['Kode Konfirmasi', reg.kodeKonfirmasi],
        ['Sesi / Lokasi', reg.sesiLabel || S.getSessionLabel(reg.sesiId)],
        ['Waktu Daftar', S.formatDateID(reg.createdAt)],
        ['Pelaksanaan', (EVENT.tanggalPelaksanaan || '-') + ' • ' + (EVENT.waktuPelaksanaan || '')]
      ];

    return (
      '<div class="receipt-card">' +
      '  <div class="receipt-header">' +
      '    <div class="receipt-brand">' +
      '      <div class="receipt-brand-logo"><img src="assets/logo-dafi.png" alt="Logo SMP DAFI" /></div>' +
      '      <div>' +
      '        <strong>Kartu Bukti Pendaftaran</strong>' +
      '        <span>' + S.escapeHtml(EVENT.namaLengkap || 'Tryout TKA Jenjang SD/MI') + ' — SMP DAFI Sidoarjo</span>' +
      '      </div>' +
      '    </div>' +
      '    <div class="receipt-badge-id">' +
      '      <small>No. Pendaftaran</small>' +
      '      <strong>' + S.escapeHtml(reg.regId) + '</strong>' +
      '    </div>' +
      '  </div>' +
      '  <div class="receipt-body">' +
      '    <div class="receipt-status-pill ' + statusCls + '">Status: ' + S.escapeHtml(reg.status || 'Terverifikasi') + '</div>' +
      '    <div class="receipt-kv">' +
      kvItems.map(function (pair) {
        return '<div class="receipt-kv-item"><small>' + S.escapeHtml(pair[0]) + '</small><strong>' + S.escapeHtml(pair[1]) + '</strong></div>';
      }).join('') +
      '    </div>' +
      studentTable +
      (reg.catatanPanitia ? '<div style="margin-top:14px;padding:10px 12px;border-radius:8px;background:#F8FAFC;border:1px solid #CBD5E1;font-size:12.5px;color:#334155;"><strong>Catatan Panitia:</strong> ' + S.escapeHtml(reg.catatanPanitia) + '</div>' : '') +
      '  </div>' +
      '  <div class="receipt-foot">' +
      '    <span>Tunjukkan kartu ini (cetak/HP) saat registrasi ulang di lokasi ujian.</span>' +
      '    <span>WA Panitia: ' + S.escapeHtml(EVENT.waPanitiaDisplay || '-') + '</span>' +
      '  </div>' +
      '</div>'
    );
  }

  function showReceiptModal(reg, title) {
    state.lastReceipt = reg;
    $('#receiptModalTitle').textContent = title || 'Kartu Bukti Pendaftaran';
    $('#receiptModalBody').innerHTML = renderReceiptHtml(reg);
    const waMsg = reg.jenis === 'ROMBONGAN'
      ? 'Assalamu\'alaikum Panitia Tryout TKA SD SMP DAFI.\nPendaftaran *Rombongan* kami telah berhasil:\n- No. Pendaftaran: ' + reg.regId + '\n- Sekolah: ' + reg.asalSekolah + '\n- Jumlah Siswa: ' + reg.totalPeserta + '\n- Kode Konfirmasi: ' + reg.kodeKonfirmasi
      : 'Assalamu\'alaikum Panitia Tryout TKA SD SMP DAFI.\nPendaftaran *Mandiri* kami telah berhasil:\n- No. Pendaftaran: ' + reg.regId + '\n- Nama Peserta: ' + reg.namaPeserta + '\n- Asal Sekolah: ' + reg.asalSekolah + '\n- Kode Konfirmasi: ' + reg.kodeKonfirmasi;
    $('#btnReceiptWa').href = S.buildWaUrl(EVENT.waPanitia, waMsg);
    openModal('receiptModal');
  }

  // ---------- Submit Handlers ----------
  function initForms() {
    // Re-sync WA links on input
    ['mNama', 'mSekolah', 'mOrtu', 'rSekolah', 'rKoordinator'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', updateWaLinks);
    });

    // Numeric filter for NISN & NPSN
    ['mNisn', 'rNpsn'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', function () {
          el.value = el.value.replace(/\D/g, '');
        });
      }
    });

    // Normalize confirmation code inputs and reset verified badge on edit
    $('#mKode').addEventListener('input', function () {
      const clean = S.normalizeCode($('#mKode').value);
      if (!state.verifiedMandiri || state.verifiedMandiri.kode !== clean) {
        state.verifiedMandiri = null;
        $('#mKode').classList.remove('valid', 'invalid');
        setCodeStatus('mKodeStatus', '', '');
        updateMandiriMeta();
      }
    });
    $('#rKode').addEventListener('input', function () {
      const clean = S.normalizeCode($('#rKode').value);
      if (!state.verifiedRombongan || state.verifiedRombongan.kode !== clean) {
        state.verifiedRombongan = null;
        $('#rKode').classList.remove('valid', 'invalid');
        setCodeStatus('rKodeStatus', '', '');
        updateRombonganTotals();
      }
    });

    $('#mKode').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); runVerifyCode('MANDIRI'); }
    });
    $('#rKode').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); runVerifyCode('ROMBONGAN'); }
    });

    $('#btnCekKodeMandiri').addEventListener('click', function () { runVerifyCode('MANDIRI'); });
    $('#btnCekKodeRombongan').addEventListener('click', function () { runVerifyCode('ROMBONGAN'); });
    $('#btnPrintReceipt').addEventListener('click', function () { window.print(); });

    // Submit Mandiri
    $('#panelMandiri').addEventListener('submit', async function (e) {
      e.preventDefault();
      showFormAlert('mFormAlert', '');
      ['mNama', 'mSekolah', 'mKelas', 'mNisn', 'mOrtu', 'mWa', 'mSession', 'mConsent'].forEach(function (id) { setFieldError(id, ''); });

      const namaPeserta = $('#mNama').value.trim();
      const asalSekolah = $('#mSekolah').value.trim();
      const kelas = $('#mKelas').value;
      const nisn = $('#mNisn').value.trim();
      const jkRadio = $('input[name="mJk"]:checked');
      const jenisKelamin = jkRadio ? jkRadio.value : 'Laki-laki';
      const namaOrtu = $('#mOrtu').value.trim();
      const noWa = $('#mWa').value.trim();
      const sesiRadio = $('input[name="mSession"]:checked');
      const sesiId = sesiRadio ? sesiRadio.value : '';
      const kode = S.normalizeCode($('#mKode').value);
      const consent = $('#mConsent').checked;

      let firstErrEl = null;
      const flagErr = function (id, msg) {
        setFieldError(id, msg);
        if (!firstErrEl) firstErrEl = document.getElementById(id) || document.getElementById('err_' + id);
      };

      if (namaPeserta.length < 3) flagErr('mNama', 'Nama lengkap peserta wajib diisi (minimal 3 karakter).');
      if (asalSekolah.length < 3) flagErr('mSekolah', 'Asal sekolah (SD/MI) wajib diisi.');
      if (!kelas) flagErr('mKelas', 'Pilih kelas peserta.');
      if (nisn && !/^\d{10}$/.test(nisn)) flagErr('mNisn', 'NISN harus tepat 10 digit angka (atau kosongkan).');
      if (namaOrtu.length < 2) flagErr('mOrtu', 'Nama orang tua/wali wajib diisi.');
      const waDigits = noWa.replace(/\D/g, '');
      if (waDigits.length < 9 || waDigits.length > 15) flagErr('mWa', 'Masukkan nomor WhatsApp aktif yang valid.');
      if (!sesiId) flagErr('mSession', 'Pilih salah satu sesi pelaksanaan.');
      if (!consent) flagErr('mConsent', 'Centang pernyataan persetujuan & konfirmasi pembayaran terlebih dahulu.');

      if (firstErrEl) {
        firstErrEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (firstErrEl.focus) firstErrEl.focus();
        showFormAlert('mFormAlert', 'Mohon lengkapi bagian yang bertanda merah sebelum mengirim.');
        return;
      }

      // Pastikan kode konfirmasi terverifikasi
      if (!state.verifiedMandiri || state.verifiedMandiri.kode !== kode) {
        const ok = await runVerifyCode('MANDIRI');
        if (!ok) {
          $('#mKode').scrollIntoView({ behavior: 'smooth', block: 'center' });
          $('#mKode').focus();
          showFormAlert('mFormAlert', 'Kode Konfirmasi belum valid. Pastikan pembayaran sudah diverifikasi oleh panitia.');
          return;
        }
      }

      const btn = $('#btnSubmitMandiri');
      const oldText = btn.textContent;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Mengirim Pendaftaran...';

      try {
        const res = await S.submitMandiri({
          namaPeserta: namaPeserta,
          asalSekolah: asalSekolah,
          kelas: kelas,
          nisn: nisn,
          jenisKelamin: jenisKelamin,
          namaOrtu: namaOrtu,
          noWa: noWa,
          sesiId: sesiId,
          kodeKonfirmasi: kode
        });

        showToast('Pendaftaran Mandiri berhasil! No: ' + res.registration.regId, 'success');
        $('#panelMandiri').reset();
        state.verifiedMandiri = null;
        $('#mKode').classList.remove('valid', 'invalid');
        setCodeStatus('mKodeStatus', '', '');
        renderSessionGroup('mSessionGroup', 'mSession');
        // reset radio card highlight for gender
        $$('#mGenderGroup .radio-card').forEach(function (c, i) { c.classList.toggle('selected', i === 0); });
        updateMandiriMeta();
        updateWaLinks();
        showReceiptModal(res.registration, 'Pendaftaran Mandiri Berhasil!');
      } catch (err) {
        showFormAlert('mFormAlert', err.message || 'Terjadi kesalahan saat menyimpan pendaftaran.');
      } finally {
        btn.disabled = false;
        btn.textContent = oldText;
      }
    });

    // Submit Rombongan
    $('#panelRombongan').addEventListener('submit', async function (e) {
      e.preventDefault();
      showFormAlert('rFormAlert', '');
      ['rSekolah', 'rNpsn', 'rKoordinator', 'rJabatan', 'rWa', 'rEmail', 'rSession', 'rSurat', 'rRoster', 'rConsent'].forEach(function (id) { setFieldError(id, ''); });
      $('#rDropzone').classList.remove('invalid');

      const namaSekolah = $('#rSekolah').value.trim();
      const npsn = $('#rNpsn').value.trim();
      const namaKoordinator = $('#rKoordinator').value.trim();
      const jabatanKoordinator = $('#rJabatan').value.trim();
      const noWa = $('#rWa').value.trim();
      const email = $('#rEmail').value.trim();
      const sesiRadio = $('input[name="rSession"]:checked');
      const sesiId = sesiRadio ? sesiRadio.value : '';
      const kode = S.normalizeCode($('#rKode').value);
      const consent = $('#rConsent').checked;
      const validPeserta = getValidRosterEntries();
      const minSubmit = Number(PAY.minSubmitRombongan || 2);

      let firstErrEl = null;
      const flagErr = function (id, msg) {
        setFieldError(id, msg);
        if (!firstErrEl) firstErrEl = document.getElementById(id) || document.getElementById('err_' + id);
      };

      if (namaSekolah.length < 3) flagErr('rSekolah', 'Nama sekolah (SD/MI) wajib diisi.');
      if (npsn && !/^\d{8}$/.test(npsn)) flagErr('rNpsn', 'NPSN harus 8 digit angka (atau kosongkan).');
      if (namaKoordinator.length < 3) flagErr('rKoordinator', 'Nama guru pendamping / koordinator wajib diisi.');
      if (jabatanKoordinator.length < 2) flagErr('rJabatan', 'Jabatan koordinator wajib diisi.');
      const waDigits = noWa.replace(/\D/g, '');
      if (waDigits.length < 9 || waDigits.length > 15) flagErr('rWa', 'Masukkan nomor WhatsApp koordinator yang valid.');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) flagErr('rEmail', 'Format email tidak valid.');
      if (!sesiId) flagErr('rSession', 'Pilih salah satu sesi pelaksanaan.');
      if (!state.suratFile) {
        flagErr('rSurat', 'Surat rekomendasi sekolah wajib diunggah (PDF, JPG, atau PNG).');
        $('#rDropzone').classList.add('invalid');
      }
      if (validPeserta.length < minSubmit) {
        flagErr('rRoster', 'Minimal ' + minSubmit + ' nama peserta harus diisi untuk jalur Daftar Rombongan.');
      } else {
        const badNisn = validPeserta.findIndex(function (p) { return p.nisn && !/^\d{10}$/.test(p.nisn); });
        if (badNisn >= 0) {
          flagErr('rRoster', 'NISN pada peserta "' + validPeserta[badNisn].nama + '" harus 10 digit angka (atau kosongkan).');
        }
      }
      if (!consent) flagErr('rConsent', 'Centang pernyataan kebenaran data & konfirmasi pembayaran terlebih dahulu.');

      if (firstErrEl) {
        firstErrEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showFormAlert('rFormAlert', 'Mohon lengkapi seluruh kolom wajib, unggah surat rekomendasi, dan isi daftar peserta.');
        return;
      }

      // Pastikan kode konfirmasi terverifikasi & cukup kuota peserta
      if (!state.verifiedRombongan || state.verifiedRombongan.kode !== kode || validPeserta.length > Number(state.verifiedRombongan.maxPeserta || 0)) {
        const ok = await runVerifyCode('ROMBONGAN');
        if (!ok) {
          $('#rKode').scrollIntoView({ behavior: 'smooth', block: 'center' });
          $('#rKode').focus();
          showFormAlert('rFormAlert', 'Kode Konfirmasi Rombongan belum valid atau kuota siswa tidak mencukupi.');
          return;
        }
      }

      const btn = $('#btnSubmitRombongan');
      const oldText = btn.textContent;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Mengirim &amp; Mengunggah Surat...';

      try {
        const res = await S.submitRombongan({
          namaSekolah: namaSekolah,
          npsn: npsn,
          namaKoordinator: namaKoordinator,
          jabatanKoordinator: jabatanKoordinator,
          noWa: noWa,
          email: email,
          sesiId: sesiId,
          kodeKonfirmasi: kode,
          surat: {
            name: state.suratFile.name,
            type: state.suratFile.type,
            size: state.suratFile.size,
            dataUrl: state.suratFile.dataUrl,
            base64: state.suratFile.base64
          },
          peserta: validPeserta.map(function (p) {
            return {
              nama: p.nama.trim(),
              kelas: p.kelas,
              jenisKelamin: p.jenisKelamin,
              nisn: p.nisn.trim(),
              waWali: p.waWali.trim()
            };
          })
        });

        showToast('Pendaftaran Rombongan berhasil! No: ' + res.registration.regId, 'success');
        $('#panelRombongan').reset();
        state.verifiedRombongan = null;
        state.suratFile = null;
        state.roster = [createEmptyRow(), createEmptyRow(), createEmptyRow()];
        $('#rKode').classList.remove('valid', 'invalid');
        setCodeStatus('rKodeStatus', '', '');
        $('#rDropzone').hidden = false;
        $('#rFilePreview').hidden = true;
        $('#rFilePreview').innerHTML = '';
        renderSessionGroup('rSessionGroup', 'rSession');
        renderRoster();
        showReceiptModal(res.registration, 'Pendaftaran Rombongan Berhasil!');
      } catch (err) {
        showFormAlert('rFormAlert', err.message || 'Terjadi kesalahan saat menyimpan pendaftaran rombongan.');
      } finally {
        btn.disabled = false;
        btn.textContent = oldText;
      }
    });
  }

  // ---------- Lookup Status ----------
  function initStatusLookup() {
    $('#statusForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      const q = S.normalizeCode($('#statusQuery').value);
      const resultEl = $('#statusResult');
      const btn = $('#btnStatusSearch');
      if (!q) return;

      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Mencari...';
      resultEl.innerHTML = '';

      try {
        const data = await S.lookupRegistration(q);
        const reg = data.registration;
        resultEl.innerHTML = renderReceiptHtml(reg) +
          '<div style="display:flex;justify-content:flex-end;margin-top:12px;gap:10px;flex-wrap:wrap;">' +
          '  <button type="button" class="btn btn-primary btn-sm" id="btnOpenFoundModal">Buka &amp; Cetak Kartu</button>' +
          '</div>';
        $('#btnOpenFoundModal').addEventListener('click', function () {
          showReceiptModal(reg, 'Kartu Bukti Pendaftaran — ' + reg.regId);
        });
      } catch (err) {
        resultEl.innerHTML = '<div class="alert alert-error show">' + S.escapeHtml(err.message || 'Data tidak ditemukan.') + '</div>';
      } finally {
        btn.disabled = false;
        btn.textContent = 'Cari Data';
      }
    });
  }

  // ---------- Boot ----------
  document.addEventListener('DOMContentLoaded', function () {
    hydrateConfig();
    initChrome();
    initRosterControls();
    initUploadSurat();
    initForms();
    initStatusLookup();
  });
})();
