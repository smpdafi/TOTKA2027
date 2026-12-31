/**
 * TOTKASD — Logika Landing Page (Segera Dibuka)
 */
(function () {
  'use strict';

  const CFG = window.TOTKASD_CONFIG || {};
  const EVENT = CFG.EVENT || {};
  const THEME_KEY = (CFG.STORAGE_KEYS && CFG.STORAGE_KEYS.theme) || 'totkasd_theme_v1';

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function buildWaUrl(msg) {
    const phone = String(EVENT.waPanitia || '6287863423544').replace(/\D/g, '');
    return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(msg);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#lpToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 3200);
  }

  function hydrateLanding() {
    const map = {
      tahunLabel: EVENT.tahunLabel || '2027',
      penyelenggaraLengkap: EVENT.penyelenggaraLengkap || 'SMP Islam Terpadu Darul Fikri (DAFI Pesantren Alquran Science)',
      alamat: EVENT.alamat || 'Jl. Baitul Mustaqim, RT.14/RW.03, Sarirogo, Sidoarjo',
      telepon: EVENT.telepon || '(031) 806 85 30',
      websiteLabel: EVENT.websiteLabel || 'www.dafi.sch.id',
      instagram: EVENT.instagram || '@dafipesantren_official',
      waPanitiaDisplay: EVENT.waPanitiaDisplay || '0878-6342-3544',
      tanggalPelaksanaan: EVENT.tanggalPelaksanaan || 'Akan segera diumumkan',
      sasaran: EVENT.sasaran || 'Siswa/i SD/MI'
    };

    $$('[data-cfg]').forEach(function (el) {
      const k = el.getAttribute('data-cfg');
      if (Object.prototype.hasOwnProperty.call(map, k)) {
        el.textContent = map[k];
      }
    });

    const waMsg = 'Assalamu\'alaikum Panitia Tryout TKA SD SMP DAFI.\nSaya ingin mendapatkan informasi terbaru saat pendaftaran Tryout TKA Jenjang SD resmi dibuka. Terima kasih.';
    const waHref = buildWaUrl(waMsg);
    $$('[data-wa-link]').forEach(function (a) { a.href = waHref; });

    const igHref = EVENT.instagramUrl || 'https://www.instagram.com/dafipesantren_official/';
    $$('[data-ig-link]').forEach(function (a) { a.href = igHref; });

    const webLink = $('#footerWebLink');
    if (webLink && EVENT.website) webLink.href = EVENT.website;

    const ytUrl = EVENT.videoUrl || 'https://www.youtube.com/watch?v=LtKHXyF5h54&t=1s';
    $$('[data-yt-link]').forEach(function (a) { a.href = ytUrl; });

    // Toggle tombol jika pendaftaran sudah dibuka di config.js
    if (EVENT.pendaftaranDibuka) {
      const statusText = $('#heroStatusText');
      if (statusText) statusText.textContent = 'Pendaftaran Telah Dibuka';
      $$('[data-track-btn]').forEach(function (btn) {
        const mode = btn.getAttribute('data-track-btn');
        const link = document.createElement('a');
        link.className = 'btn btn-primary btn-sm';
        link.href = 'daftar.html#' + mode;
        link.textContent = mode === 'rombongan' ? 'Buka Form Rombongan →' : 'Buka Form Mandiri →';
        btn.replaceWith(link);
      });
    } else {
      $$('[data-track-btn]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          showToast('Pendaftaran akan segera dibuka. Hubungi WhatsApp panitia untuk informasi terbaru.');
        });
      });
    }
  }

  function initYouTubeFacade() {
    const facade = $('#ytFacade');
    const thumb = $('#ytThumb');
    const box = $('#videoPlayerBox');
    if (!facade || !box) return;

    const videoId = EVENT.videoYoutubeId || 'LtKHXyF5h54';
    const startSec = Number(EVENT.videoStartSec) || 1;
    const ytDirectUrl = EVENT.videoUrl || ('https://www.youtube.com/watch?v=' + videoId + '&t=' + startSec + 's');

    // Fallback berjenjang agar thumbnail tidak pernah pecah
    if (thumb) {
      let step = 0;
      thumb.addEventListener('error', function () {
        step += 1;
        if (step === 1) {
          thumb.src = 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg';
        } else if (step === 2) {
          thumb.src = 'assets/hero-dafi.jpg';
          thumb.style.objectPosition = 'center 16%';
        }
      });
    }

    facade.addEventListener('click', function () {
      // Pada file:// lokal YouTube embed sering diblokir Error 153 karena tidak ada HTTP Referer
      if (window.location.protocol === 'file:') {
        window.open(ytDirectUrl, '_blank', 'noopener,noreferrer');
        showToast('Membuka video di tab YouTube.');
        return;
      }

      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?start=' + startSec + '&autoplay=1&rel=0';
      iframe.title = 'Video SMP DAFI — Tryout TKA SD';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      box.innerHTML = '';
      box.appendChild(iframe);
    });
  }

  function initChrome() {
    const themeBtn = $('#btnThemeToggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        const isDark = document.documentElement.classList.toggle('dark');
        try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'); } catch (e) { }
      });
    }

    const menuBtn = $('#btnMenuToggle');
    const drawer = $('#mobileDrawer');
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', function () {
        const open = drawer.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      $$('a', drawer).forEach(function (a) {
        a.addEventListener('click', function () {
          drawer.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Active nav highlight on scroll
    const navLinks = $$('.lp-nav a');
    const sections = navLinks.map(function (a) {
      const id = (a.getAttribute('href') || '').replace('#', '');
      return document.getElementById(id);
    }).filter(Boolean);

    if (window.IntersectionObserver && sections.length) {
      const obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (a) {
              a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
            });
          }
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      sections.forEach(function (s) { obs.observe(s); });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    hydrateLanding();
    initYouTubeFacade();
    initChrome();
  });
})();
