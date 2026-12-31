/**
 * TOTKASD — Game Latihan 10 Soal TKA Jenjang SD
 * 5 soal Literasi Bahasa Indonesia + 5 soal Numerasi Matematika
 */
(function () {
  'use strict';

  const BEST_KEY = 'totkasd_game_best_v1';
  const LETTERS = ['A', 'B', 'C', 'D'];

  // 10 soal terverifikasi (urutan awal berselang-seling B. Indonesia & Matematika)
  const QUESTION_BANK = [
    {
      id: 'bi-1',
      subject: 'Bahasa Indonesia',
      stimulus: 'Setiap pagi sebelum berangkat sekolah, Rani menyiram tanaman di halaman rumah. Ia juga mencabut rumput liar agar tanaman tumbuh subur. Selain itu, seminggu sekali ia memberi pupuk organik buatan ayahnya.',
      question: 'Apa ide pokok paragraf tersebut?',
      options: [
        'Jenis pupuk organik buatan ayah Rani',
        'Kebiasaan Rani merawat tanaman di rumah',
        'Jadwal berangkat sekolah Rani setiap pagi',
        'Cara mencabut rumput liar di halaman'
      ],
      answer: 1,
      explain: 'Seluruh kalimat menjelaskan aktivitas Rani dalam merawat tanamannya setiap pagi dan seminggu sekali.'
    },
    {
      id: 'mtk-1',
      subject: 'Matematika',
      stimulus: '',
      question: 'Sebuah toko memiliki 4 kotak pensil. Setiap kotak berisi 12 pensil. Setelah terjual 19 pensil, berapa sisa pensil di toko tersebut?',
      options: ['27 pensil', '29 pensil', '31 pensil', '39 pensil'],
      answer: 1,
      explain: 'Total pensil mula-mula = 4 × 12 = 48 pensil. Sisa pensil = 48 − 19 = 29 pensil.'
    },
    {
      id: 'bi-2',
      subject: 'Bahasa Indonesia',
      stimulus: 'Meskipun hujan deras turun sejak pagi, para peserta lomba tetap antusias mengikuti pembukaan acara di aula sekolah.',
      question: 'Makna kata "antusias" pada kalimat tersebut adalah …',
      options: ['Ragu-ragu', 'Kelelahan', 'Bersemangat', 'Terkejut'],
      answer: 2,
      explain: 'Dalam kalimat tersebut, peserta tetap mengikuti acara dengan penuh semangat meski turun hujan.'
    },
    {
      id: 'mtk-2',
      subject: 'Matematika',
      stimulus: '',
      question: 'Ayah memotong sebuah semangka menjadi 8 bagian sama besar. Dinda memakan 2/8 bagian dan Adik memakan 3/8 bagian. Berapa bagian semangka yang tersisa?',
      options: ['2/8 bagian', '3/8 bagian', '5/8 bagian', '6/8 bagian'],
      answer: 1,
      explain: 'Bagian yang dimakan = 2/8 + 3/8 = 5/8. Sisa semangka = 8/8 − 5/8 = 3/8 bagian.'
    },
    {
      id: 'bi-3',
      subject: 'Bahasa Indonesia',
      stimulus: 'Perpustakaan sekolah buka setiap hari Senin hingga Jumat pukul 07.30–14.00 WIB. Siswa diperbolehkan meminjam maksimal 2 buku selama 7 hari. Jika terlambat mengembalikan, siswa diminta merangkum satu halaman buku cerita.',
      question: 'Pernyataan yang sesuai dengan isi teks tersebut adalah …',
      options: [
        'Perpustakaan buka pada hari Sabtu sampai pukul 14.00 WIB',
        'Setiap siswa boleh meminjam hingga 4 buku sekaligus',
        'Batas waktu peminjaman buku selama 1 minggu',
        'Keterlambatan pengembalian dikenai denda uang'
      ],
      answer: 2,
      explain: 'Teks menyebutkan peminjaman berlangsung selama 7 hari, yang setara dengan 1 minggu.'
    },
    {
      id: 'mtk-3',
      subject: 'Matematika',
      stimulus: '',
      question: 'Bima berenang setiap 4 hari sekali, sedangkan Raka berenang setiap 6 hari sekali. Jika hari ini mereka berenang bersama, berapa hari lagi mereka akan berenang bersama untuk pertama kalinya?',
      options: ['8 hari', '10 hari', '12 hari', '24 hari'],
      answer: 2,
      explain: 'Gunakan KPK dari 4 dan 6. Kelipatan 4: 4, 8, 12, … dan kelipatan 6: 6, 12, … Jadi mereka bertemu lagi 12 hari kemudian.'
    },
    {
      id: 'bi-4',
      subject: 'Bahasa Indonesia',
      stimulus: 'Menjaga kebersihan kelas adalah tanggung jawab seluruh warga kelas. Jadwal piket yang dijalankan bersama membuat ruang belajar terasa nyaman. Selain itu, membuang sampah pada tempatnya membantu mencegah munculnya penyakit.',
      question: 'Simpulan yang tepat berdasarkan paragraf tersebut adalah …',
      options: [
        'Kebersihan kelas cukup dikerjakan oleh ketua kelas saja',
        'Kerja sama menjaga kebersihan kelas menciptakan lingkungan belajar yang nyaman dan sehat',
        'Jadwal piket hanya diperlukan saat ada kunjungan tamu',
        'Sampah di sekolah sebaiknya dibakar setiap sore'
      ],
      answer: 1,
      explain: 'Paragraf menekankan bahwa piket bersama dan membuang sampah pada tempatnya membuat kelas nyaman sekaligus mencegah penyakit.'
    },
    {
      id: 'mtk-4',
      subject: 'Matematika',
      stimulus: '',
      question: 'Sebuah taman berbentuk persegi panjang memiliki panjang 14 m dan lebar 8 m. Jika sekeliling taman akan dipasang pagar, berapa meter panjang pagar yang dibutuhkan?',
      options: ['22 meter', '44 meter', '56 meter', '112 meter'],
      answer: 1,
      explain: 'Panjang pagar = keliling persegi panjang = 2 × (14 + 8) = 2 × 22 = 44 meter.'
    },
    {
      id: 'bi-5',
      subject: 'Bahasa Indonesia',
      stimulus: '',
      question: 'Manakah kalimat berikut yang penulisannya paling tepat sesuai ejaan bahasa Indonesia?',
      options: [
        'Kakak membeli buku di toko gramedia sidoarjo pada hari senin.',
        'Di hari Minggu keluarga kami berkunjung ke kota Surabaya.',
        'Pada hari Minggu, keluarga kami berkunjung ke Kota Surabaya.',
        'pada hari minggu, Keluarga kami berkunjung ke kota Surabaya.'
      ],
      answer: 2,
      explain: 'Awal kalimat, nama hari (Minggu), dan nama wilayah administratif (Kota Surabaya) diawali huruf kapital serta menggunakan tanda koma yang tepat.'
    },
    {
      id: 'mtk-5',
      subject: 'Matematika',
      stimulus: '',
      question: 'Ujian Try Out dimulai pukul 08.15 dan berlangsung selama 1 jam 50 menit. Pada pukul berapa ujian tersebut selesai?',
      options: ['09.55', '10.00', '10.05', '10.15'],
      answer: 2,
      explain: '08.15 + 1 jam = 09.15. Lalu 09.15 + 50 menit = 09.65, atau pukul 10.05.'
    }
  ];

  const state = {
    playerName: '',
    questions: [],
    index: 0,
    score: 0,
    streak: 0,
    answered: false,
    history: [],
    seconds: 0,
    timerId: null
  };

  const $ = function (sel) { return document.querySelector(sel); };
  const $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function getBestScore() {
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch (e) { return 0; }
  }

  function setBestScore(val) {
    try { localStorage.setItem(BEST_KEY, String(val)); } catch (e) { }
  }

  function showScreen(id) {
    $$('.panel').forEach(function (el) {
      el.classList.toggle('is-active', el.id === id);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startTimer() {
    stopTimer();
    state.seconds = 0;
    $('#hudTimer').textContent = '00:00';
    state.timerId = setInterval(function () {
      state.seconds += 1;
      $('#hudTimer').textContent = formatTime(state.seconds);
    }, 1000);
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function prepareQuestions(shouldShuffle) {
    const base = shouldShuffle ? shuffle(QUESTION_BANK) : QUESTION_BANK.slice();
    return base.map(function (q) {
      if (!shouldShuffle) {
        return {
          id: q.id,
          subject: q.subject,
          stimulus: q.stimulus,
          question: q.question,
          options: q.options.slice(),
          answer: q.answer,
          explain: q.explain
        };
      }
      const correctText = q.options[q.answer];
      const shuffledOpts = shuffle(q.options);
      return {
        id: q.id,
        subject: q.subject,
        stimulus: q.stimulus,
        question: q.question,
        options: shuffledOpts,
        answer: shuffledOpts.indexOf(correctText),
        explain: q.explain
      };
    });
  }

  function startGame(shouldShuffle) {
    state.questions = prepareQuestions(shouldShuffle);
    state.index = 0;
    state.score = 0;
    state.streak = 0;
    state.answered = false;
    state.history = [];
    $('#reviewWrap').hidden = true;
    $('#btnToggleReview').textContent = 'LIHAT PEMBAHASAN';

    showScreen('screenQuiz');
    renderQuestion();
    startTimer();
  }

  function renderQuestion() {
    const q = state.questions[state.index];
    const total = state.questions.length;
    state.answered = false;

    $('#hudProgress').textContent = (state.index + 1) + ' / ' + total;
    $('#hudScore').textContent = String(state.score);
    $('#hudStreak').textContent = state.streak + 'x';
    $('#progressFill').style.width = (((state.index + 1) / total) * 100) + '%';

    const subjEl = $('#qSubject');
    subjEl.textContent = q.subject;
    subjEl.classList.toggle('is-math', q.subject === 'Matematika');
    $('#qNumber').textContent = 'Soal ' + (state.index + 1);

    const stimEl = $('#qStimulus');
    if (q.stimulus) {
      stimEl.textContent = q.stimulus;
      stimEl.hidden = false;
    } else {
      stimEl.textContent = '';
      stimEl.hidden = true;
    }

    $('#qText').textContent = q.question;

    const optsEl = $('#optionsGrid');
    optsEl.innerHTML = q.options.map(function (opt, idx) {
      return (
        '<button type="button" class="opt-btn" data-opt="' + idx + '">' +
        '  <span class="opt-key">' + LETTERS[idx] + '</span>' +
        '  <span>' + escapeHtml(opt) + '</span>' +
        '</button>'
      );
    }).join('');

    $$('.opt-btn', optsEl).forEach(function (btn) {
      btn.addEventListener('click', function () {
        chooseAnswer(Number(btn.getAttribute('data-opt')));
      });
    });

    const fb = $('#feedbackBox');
    fb.hidden = true;
    fb.classList.remove('is-wrong');

    const nextBtn = $('#btnNext');
    nextBtn.hidden = true;
    nextBtn.textContent = state.index === total - 1 ? 'LIHAT HASIL' : 'SOAL BERIKUTNYA \u2192';
  }

  function chooseAnswer(pickedIdx) {
    if (state.answered) return;
    state.answered = true;

    const q = state.questions[state.index];
    const isCorrect = pickedIdx === q.answer;

    if (isCorrect) {
      state.score += 10;
      state.streak += 1;
    } else {
      state.streak = 0;
    }

    state.history.push({
      q: q,
      pickedIdx: pickedIdx,
      isCorrect: isCorrect
    });

    $('#hudScore').textContent = String(state.score);
    $('#hudStreak').textContent = state.streak + 'x';

    $$('.opt-btn').forEach(function (btn) {
      const idx = Number(btn.getAttribute('data-opt'));
      btn.disabled = true;
      if (idx === q.answer) btn.classList.add('is-correct');
      else if (idx === pickedIdx && !isCorrect) btn.classList.add('is-wrong');
      else btn.classList.add('is-dim');
    });

    const fb = $('#feedbackBox');
    fb.hidden = false;
    fb.classList.toggle('is-wrong', !isCorrect);
    $('#feedbackTitle').textContent = isCorrect
      ? 'Benar! +10 poin' + (state.streak >= 3 ? ' (Beruntun ' + state.streak + 'x!)' : '')
      : 'Belum tepat. Jawaban benar: ' + LETTERS[q.answer];
    $('#feedbackExplain').textContent = q.explain;

    $('#btnNext').hidden = false;
  }

  function nextQuestion() {
    if (!state.answered) return;
    if (state.index < state.questions.length - 1) {
      state.index += 1;
      renderQuestion();
    } else {
      finishGame();
    }
  }

  function finishGame() {
    stopTimer();
    const total = state.questions.length;
    const correctCount = state.history.filter(function (h) { return h.isCorrect; }).length;
    const indoRight = state.history.filter(function (h) { return h.q.subject === 'Bahasa Indonesia' && h.isCorrect; }).length;
    const mathRight = state.history.filter(function (h) { return h.q.subject === 'Matematika' && h.isCorrect; }).length;

    const prevBest = getBestScore();
    const best = Math.max(prevBest, state.score);
    setBestScore(best);

    const displayName = state.playerName ? state.playerName + ', ' : '';
    $('#resultGreeting').textContent = state.score > prevBest && prevBest > 0
      ? 'Rekor Baru!'
      : 'Permainan Selesai';
    $('#resScore').textContent = String(state.score);
    $('#resCorrect').textContent = correctCount + ' / ' + total;
    $('#resIndo').textContent = indoRight + ' / 5';
    $('#resMath').textContent = mathRight + ' / 5';
    $('#resTime').textContent = formatTime(state.seconds);
    $('#resBest').textContent = String(best);

    let msg = '';
    if (state.score >= 90) msg = displayName + 'luar biasa! Kamu sudah sangat siap menghadapi Try Out TKA SD.';
    else if (state.score >= 70) msg = displayName + 'bagus sekali! Sedikit latihan lagi dan nilaimu bisa makin maksimal.';
    else if (state.score >= 50) msg = displayName + 'awal yang bagus. Cek pembahasannya lalu coba main sekali lagi.';
    else msg = displayName + 'tetap semangat! Pelajari pembahasannya agar latihan berikutnya makin lancar.';
    $('#resMessage').textContent = msg;

    renderReview();
    updateBestNote();
    showScreen('screenResult');
  }

  function renderReview() {
    const list = $('#reviewList');
    list.innerHTML = state.history.map(function (item, idx) {
      const q = item.q;
      return (
        '<div class="review-item">' +
        '  <div class="review-item-head">' +
        '    <span class="subject-tag' + (q.subject === 'Matematika' ? ' is-math' : '') + '">' + (idx + 1) + '. ' + escapeHtml(q.subject) + '</span>' +
        '    <span class="review-status ' + (item.isCorrect ? 'ok' : 'bad') + '">' + (item.isCorrect ? 'Benar' : 'Salah') + '</span>' +
        '  </div>' +
        '  <h3>' + escapeHtml(q.question) + '</h3>' +
        '  <p>Jawaban kamu: <strong>' + LETTERS[item.pickedIdx] + '. ' + escapeHtml(q.options[item.pickedIdx]) + '</strong></p>' +
        (item.isCorrect ? '' : '<p>Jawaban benar: <strong>' + LETTERS[q.answer] + '. ' + escapeHtml(q.options[q.answer]) + '</strong></p>') +
        '  <p>Pembahasan: ' + escapeHtml(q.explain) + '</p>' +
        '</div>'
      );
    }).join('');
  }

  function updateBestNote() {
    const best = getBestScore();
    const note = $('#bestScoreNote');
    if (best > 0) {
      note.textContent = 'Skor terbaikmu sebelumnya: ' + best + ' / 100';
      note.hidden = false;
    } else {
      note.hidden = true;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateBestNote();

    $('#startForm').addEventListener('submit', function (e) {
      e.preventDefault();
      state.playerName = $('#playerName').value.trim();
      startGame(false);
    });

    $('#btnNext').addEventListener('click', nextQuestion);

    $('#btnPlayAgain').addEventListener('click', function () {
      startGame(true);
    });

    $('#btnToggleReview').addEventListener('click', function () {
      const wrap = $('#reviewWrap');
      wrap.hidden = !wrap.hidden;
      $('#btnToggleReview').textContent = wrap.hidden ? 'LIHAT PEMBAHASAN' : 'SEMBUNYIKAN PEMBAHASAN';
      if (!wrap.hidden) {
        wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    // Pintasan keyboard (A-D / 1-4 / Enter) saat bermain
    document.addEventListener('keydown', function (e) {
      if (!$('#screenQuiz').classList.contains('is-active')) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

      const key = e.key.toUpperCase();
      if (!state.answered) {
        const idxMap = { A: 0, B: 1, C: 2, D: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
        if (Object.prototype.hasOwnProperty.call(idxMap, key)) {
          chooseAnswer(idxMap[key]);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        nextQuestion();
      }
    });
  });
})();
