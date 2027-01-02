/**
 * TOTKASD — Script Landing Page
 */
(function () {
  'use strict';

  const CFG = window.TOTKASD_CONFIG || {};
  const EVENT = CFG.EVENT || {};

  const $ = function (sel) { return document.querySelector(sel); };
  const $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  function buildWaUrl(phone, name) {
    const cleanPhone = String(phone || '6285895068150').replace(/\D/g, '');
    const sapaan = name ? ('Assalamu\'alaikum ' + name + '. ') : 'Assalamu\'alaikum. ';
    const text = sapaan + 'Saya ingin menanyakan informasi pendaftaran terkait Try Out TKA ONLINE SMP DAFI';
    return 'https://wa.me/' + cleanPhone + '?text=' + encodeURIComponent(text);
  }

  function hydrate() {
    const map = {
      tahunLabel: EVENT.tahunLabel || '2027',
      penyelenggaraLengkap: EVENT.penyelenggaraLengkap || 'SMP Islam Terpadu Darul Fikri',
      alamat: EVENT.alamat || 'Jl. Baitul Mustaqim, RT.14/RW.03, Sarirogo, Sidoarjo',
      telepon: EVENT.telepon || '(031) 806 85 30',
      websiteLabel: EVENT.websiteLabel || 'www.dafi.sch.id',
      instagram: EVENT.instagram || '@smpdafisidoarjo',
      tanggalPelaksanaan: EVENT.tanggalPelaksanaan || 'Selasa, 2 Februari 2027',
      platform: EVENT.platform || 'Ujian Online Khusus',
      sasaran: EVENT.sasaran || 'Kelas 4, 5, dan 6 SD/MI sederajat'
    };

    $$('[data-cfg]').forEach(function (el) {
      const k = el.getAttribute('data-cfg');
      if (Object.prototype.hasOwnProperty.call(map, k)) {
        el.textContent = map[k];
      }
    });

    const kontak = Array.isArray(EVENT.kontakPanitia) ? EVENT.kontakPanitia : [];
    const eka = kontak[0] || { nama: 'Ustadzah Eka', wa: '6285895068150' };
    const sofi = kontak[1] || { nama: 'Ustadzah Sofi', wa: '6287775542006' };

    $$('[data-wa-eka]').forEach(function (a) { a.href = buildWaUrl(eka.wa, eka.nama); });
    $$('[data-wa-sofi]').forEach(function (a) { a.href = buildWaUrl(sofi.wa, sofi.nama); });

    const igUrl = EVENT.instagramUrl || 'https://www.instagram.com/smpdafisidoarjo/';
    $$('[data-ig-link]').forEach(function (a) { a.href = igUrl; });

    const webLink = $('#footerWebLink');
    if (webLink && EVENT.website) webLink.href = EVENT.website;

    const topWebLink = $('#topWebLink');
    if (topWebLink && EVENT.website) topWebLink.href = EVENT.website;

    const ytUrl = EVENT.videoUrl || 'https://www.youtube.com/watch?v=LtKHXyF5h54&t=1s';
    $$('[data-yt-link]').forEach(function (a) { a.href = ytUrl; });

    // Aktifkan tombol ke daftar.html jika pendaftaranDibuka = true di js/config.js
    if (EVENT.pendaftaranDibuka) {
      const notice = $('#statusNotice');
      if (notice) notice.textContent = 'SMP DAFI Sidoarjo — Pendaftaran telah dibuka.';
      const primary = $('#heroPrimaryBtn');
      if (primary) {
        primary.href = 'daftar.html';
        primary.textContent = 'DAFTAR SEKARANG';
      }
      $$('[data-track-slot]').forEach(function (slot) {
        const mode = slot.getAttribute('data-track-slot');
        slot.innerHTML = '<a class="btn-readmore" href="daftar.html#' + mode + '">' +
          (mode === 'rombongan' ? 'Daftar Rombongan &rarr;' : 'Daftar Mandiri &rarr;') + '</a>';
      });
    }
  }

  function initVideo() {
    const facade = $('#ytFacade');
    const thumb = $('#ytThumb');
    const frame = $('#videoFrame');
    if (!facade || !frame) return;

    const videoId = EVENT.videoYoutubeId || 'LtKHXyF5h54';
    const startSec = Number(EVENT.videoStartSec) || 1;
    const directUrl = EVENT.videoUrl || ('https://www.youtube.com/watch?v=' + videoId + '&t=' + startSec + 's');

    if (thumb) {
      let fallback = 0;
      thumb.addEventListener('error', function () {
        fallback += 1;
        if (fallback === 1) {
          thumb.src = 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg';
        } else if (fallback === 2) {
          thumb.src = 'assets/hero-dafi.jpg';
          thumb.style.objectPosition = 'center 16%';
        }
      });
    }

    facade.addEventListener('click', function () {
      if (window.location.protocol === 'file:') {
        window.open(directUrl, '_blank', 'noopener,noreferrer');
        return;
      }
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?start=' + startSec + '&autoplay=1&rel=0';
      iframe.title = 'Video SMP DAFI';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      frame.innerHTML = '';
      frame.appendChild(iframe);
    });
  }

  function initHeroSlider() {
    const slider = $('#heroSlider');
    if (!slider) return;
    const slides = $$('.hero-slide');
    const dots = $$('.hero-dot');
    if (slides.length < 2) return;

    let current = 0;
    let timer = null;
    const INTERVAL_MS = 5000;
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (img, i) {
        img.classList.toggle('is-active', i === current);
      });
      dots.forEach(function (dot, i) {
        const active = i === current;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function start() {
      if (prefersReduced) return;
      stop();
      timer = setInterval(function () {
        goTo(current + 1);
      }, INTERVAL_MS);
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        const idx = Number(dot.getAttribute('data-slide'));
        if (!Number.isNaN(idx)) {
          goTo(idx);
          start();
        }
      });
    });

    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });

    start();
  }

  function initCountdown() {
    const wrap = $('#countdownWrap');
    const grid = $('#countdownGrid');
    const elDays = $('#cdDays');
    const elHours = $('#cdHours');
    const elMinutes = $('#cdMinutes');
    const elSeconds = $('#cdSeconds');
    if (!wrap || !grid || !elDays || !elHours || !elMinutes || !elSeconds) return;

    const targetIso = EVENT.pembukaanPendaftaranIso || '2027-01-04T08:00:00+07:00';
    let targetMs = new Date(targetIso).getTime();
    if (Number.isNaN(targetMs)) {
      // Fallback universal: 4 Januari 2027 pukul 08.00 WIB = 01.00 UTC
      targetMs = Date.UTC(2027, 0, 4, 1, 0, 0);
    }

    const pad = function (n) { return String(Math.max(0, n)).padStart(2, '0'); };
    let timer = null;

    function tick() {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
        grid.outerHTML = '<div class="countdown-open">Pendaftaran telah dibuka.</div>';
        const notice = $('#statusNotice');
        if (notice && !EVENT.pendaftaranDibuka) {
          notice.textContent = 'SMP DAFI Sidoarjo — Pendaftaran telah dibuka.';
        }
        return;
      }
      const totalSec = Math.floor(diff / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      const seconds = totalSec % 60;

      elDays.textContent = pad(days);
      elHours.textContent = pad(hours);
      elMinutes.textContent = pad(minutes);
      elSeconds.textContent = pad(seconds);
    }

    tick();
    timer = setInterval(tick, 1000);
  }

  document.addEventListener('DOMContentLoaded', function () {
    hydrate();
    initHeroSlider();
    initCountdown();
    initVideo();
  });
})();
