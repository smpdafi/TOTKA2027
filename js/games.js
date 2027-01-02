/**
 * TOTKASD — Latihan 10 Soal Berformat TKA SD (Orisinal)
 * Mengacu pada Kerangka Asesmen TKA SD:
 * - Pilihan Ganda (single)
 * - Pilihan Ganda Kompleks — Pilih Banyak / MCMA (multi)
 * - Pilihan Ganda Kompleks — Kategori Benar/Salah atau Sesuai/Tidak Sesuai (category)
 * 5 Bahasa Indonesia (Teks Informasi & Teks Fiksi) + 5 Matematika (Bilangan, Geometri/Pengukuran, Data)
 */
(function () {
  'use strict';

  const BEST_KEY = 'totkasd_game_best_v2';
  const LETTERS = ['A', 'B', 'C', 'D'];

  const QUESTION_BANK = [
    {
      id: 'bi-1',
      subject: 'Bahasa Indonesia',
      type: 'single',
      formatLabel: 'Pilihan Ganda',
      stimulusKind: 'Teks Informasi',
      stimulus: 'Setiap pagi sebelum berangkat sekolah, Rani menyiram tanaman di halaman rumah. Ia juga mencabut rumput liar agar tanaman tumbuh subur. Selain itu, seminggu sekali ia memberi pupuk organik buatan ayahnya.',
      question: 'Ide pokok paragraf tersebut adalah …',
      options: [
        'Jenis pupuk organik buatan ayah Rani',
        'Kebiasaan Rani merawat tanaman di rumah',
        'Jadwal berangkat sekolah Rani setiap pagi',
        'Cara mencabut rumput liar di halaman'
      ],
      answer: 1,
      explain: 'Seluruh kalimat menjelaskan kegiatan Rani merawat tanamannya setiap pagi dan seminggu sekali.'
    },
    {
      id: 'mtk-1',
      subject: 'Matematika',
      type: 'single',
      formatLabel: 'Pilihan Ganda',
      stimulusKind: '',
      stimulus: '',
      question: 'Sebuah toko roti membuat 40 donat. Sebanyak 1/4 bagian adalah rasa cokelat, 35% rasa stroberi, dan sisanya rasa keju. Berapa banyak donat rasa keju?',
      options: ['12 donat', '14 donat', '16 donat', '24 donat'],
      answer: 2,
      explain: 'Cokelat = 1/4 × 40 = 10 donat. Stroberi = 35% × 40 = 14 donat. Keju = 40 − (10 + 14) = 16 donat.'
    },
    {
      id: 'bi-2',
      subject: 'Bahasa Indonesia',
      type: 'multi',
      formatLabel: 'PG Kompleks • Pilih 2',
      stimulusKind: 'Teks Informasi',
      stimulus: 'Perpustakaan SD Harapan buka setiap Senin hingga Jumat pukul 07.30–14.00 WIB. Setiap siswa boleh meminjam paling banyak 2 buku selama 7 hari. Pengembalian dapat diperpanjang satu kali jika tidak sedang dipesan siswa lain. Keterlambatan pengembalian tidak dikenai denda uang, melainkan tugas merangkum satu halaman bacaan.',
      question: 'Manakah pernyataan yang sesuai dengan teks tersebut?',
      options: [
        'Perpustakaan melayani peminjaman hingga hari Sabtu.',
        'Masa peminjaman satu kali adalah 1 minggu.',
        'Buku yang dipinjam selalu boleh diperpanjang tanpa syarat.',
        'Siswa yang terlambat mengembalikan buku mendapat tugas merangkum.'
      ],
      answers: [1, 3],
      explain: 'Peminjaman berlangsung 7 hari (1 minggu) dan keterlambatan diberi tugas merangkum. Perpustakaan tutup hari Sabtu, serta perpanjangan ada syaratnya (tidak dipesan siswa lain).'
    },
    {
      id: 'mtk-2',
      subject: 'Matematika',
      type: 'category',
      formatLabel: 'PG Kompleks • Benar / Salah',
      stimulusKind: '',
      stimulus: '',
      chart: {
        title: 'Jumlah Pengunjung Perpustakaan (Senin–Jumat)',
        max: 35,
        step: 5,
        data: [
          { label: 'Senin', value: 24 },
          { label: 'Selasa', value: 18 },
          { label: 'Rabu', value: 30 },
          { label: 'Kamis', value: 22 },
          { label: 'Jumat', value: 16 }
        ]
      },
      question: 'Berdasarkan diagram batang di atas, tentukan Benar atau Salah untuk setiap pernyataan berikut!',
      categories: ['Benar', 'Salah'],
      statements: [
        { text: 'Hari Rabu mencatat pengunjung terbanyak, yaitu 30 siswa.', answer: 0 },
        { text: 'Selisih pengunjung hari Senin dan Jumat adalah 6 siswa.', answer: 1 },
        { text: 'Rata-rata jumlah pengunjung per hari adalah 22 siswa.', answer: 0 }
      ],
      explain: 'Rabu tertinggi (30). Selisih Senin–Jumat = 24 − 16 = 8 siswa (bukan 6). Rata-rata = (24 + 18 + 30 + 22 + 16) ÷ 5 = 110 ÷ 5 = 22 siswa.'
    },
    {
      id: 'bi-3',
      subject: 'Bahasa Indonesia',
      type: 'single',
      formatLabel: 'Pilihan Ganda',
      stimulusKind: 'Teks Fiksi',
      stimulus: 'Menjelang lomba lari estafet, tali sepatu Dimas putus di halaman sekolah. Ia hampir menyerah karena perlombaan tinggal sepuluh menit lagi. Tiba-tiba, Raka datang dari kelas sebelah sambil membawa tali sepatu cadangan dari tasnya. "Pakai dulu punya aku, Dim. Aku juga ingin tim kita bertanding dengan tenang," kata Raka sambil tersenyum. Dimas pun mengikat sepatunya erat-erat dan mengucapkan terima kasih.',
      question: 'Berdasarkan kutipan cerita tersebut, watak tokoh Raka adalah …',
      options: [
        'Pemalu dan pendiam',
        'Peduli dan suka menolong',
        'Ceroboh dan mudah panik',
        'Sombong dan suka pamer'
      ],
      answer: 1,
      explain: 'Raka berinisiatif meminjamkan tali sepatu cadangannya dengan ramah agar Dimas bisa bertanding tenang.'
    },
    {
      id: 'mtk-3',
      subject: 'Matematika',
      type: 'single',
      formatLabel: 'Pilihan Ganda',
      stimulusKind: '',
      stimulus: '',
      question: 'Lampu taman A menyala setiap 4 menit sekali dan lampu taman B menyala setiap 6 menit sekali. Jika keduanya menyala bersama pukul 18.20, pada pukul berapa keduanya menyala bersama lagi untuk pertama kalinya?',
      options: ['18.28', '18.30', '18.32', '18.44'],
      answer: 2,
      explain: 'KPK dari 4 dan 6 adalah 12 menit. Jadi 18.20 + 12 menit = pukul 18.32.'
    },
    {
      id: 'bi-4',
      subject: 'Bahasa Indonesia',
      type: 'category',
      formatLabel: 'PG Kompleks • Sesuai / Tidak Sesuai',
      stimulusKind: 'Teks Fiksi',
      stimulus: 'Di desa pesisir, Laila menemukan botol kaca berisi pesan kecil di tepi pantai. Pesan itu bertuliskan: "Tolong jaga laut tetap bersih agar penyu bisa kembali bertelur." Sejak hari itu, Laila mengajak teman-temannya mengumpulkan sampah plastik di pantai setiap Minggu sore. Meski awalnya hanya tiga orang yang ikut, lama-kelamaan warga sekitar pun turut membantu.',
      question: 'Tentukan Sesuai atau Tidak Sesuai untuk setiap pernyataan berikut berdasarkan cerita!',
      categories: ['Sesuai', 'Tidak Sesuai'],
      statements: [
        { text: 'Laila menemukan pesan tentang menjaga kebersihan laut di tepi pantai.', answer: 0 },
        { text: 'Sejak minggu pertama, seluruh warga desa langsung ikut membersihkan pantai.', answer: 1 },
        { text: 'Kegiatan bersih pantai dilakukan secara rutin setiap Minggu sore.', answer: 0 }
      ],
      explain: 'Awalnya hanya tiga orang yang ikut, lalu warga sekitar turut membantu secara bertahap. Pernyataan 1 dan 3 tertulis jelas dalam cerita.'
    },
    {
      id: 'mtk-4',
      subject: 'Matematika',
      type: 'multi',
      formatLabel: 'PG Kompleks • Pilih 2',
      stimulusKind: 'Data Bangun Datar',
      stimulus: 'Sebuah kebun berbentuk persegi panjang memiliki panjang 14 meter dan lebar 8 meter.',
      question: 'Manakah pernyataan yang benar mengenai kebun tersebut?',
      options: [
        'Keliling kebun adalah 44 meter.',
        'Luas kebun adalah 96 meter persegi.',
        'Jika dipasang tiang pagar setiap 4 meter di sekeliling kebun, dibutuhkan 11 tiang.',
        'Setengah luas kebun adalah 44 meter persegi.'
      ],
      answers: [0, 2],
      explain: 'Keliling = 2 × (14 + 8) = 44 m. Jumlah tiang melingkar tertutup = 44 ÷ 4 = 11 tiang. Luas sebenarnya 14 × 8 = 112 m² (setengahnya 56 m²).'
    },
    {
      id: 'bi-5',
      subject: 'Bahasa Indonesia',
      type: 'single',
      formatLabel: 'Pilihan Ganda',
      stimulusKind: 'Teks Informasi',
      stimulus: 'Gerakan daur ulang sampah plastik di sekolah dimulai dengan memisahkan botol bekas dari sampah makanan. Botol yang sudah bersih kemudian diolah menjadi pot tanaman dan hiasan kelas. Kegiatan ini berhasil mengurangi tumpukan sampah harian sekaligus menumbuhkan kreativitas siswa.',
      question: 'Simpulan yang paling tepat dan didukung oleh teks tersebut adalah …',
      options: [
        'Semua jenis sampah dapat dijadikan pot tanaman tanpa dipilah terlebih dahulu.',
        'Pengolahan kembali botol plastik bekas membantu mengurangi sampah sekaligus melatih kreativitas siswa.',
        'Siswa dilarang membawa botol minum ke sekolah agar sampah berkurang.',
        'Daur ulang plastik hanya bisa dilakukan oleh petugas kebersihan di luar sekolah.'
      ],
      answer: 1,
      explain: 'Kalimat terakhir merangkum dampak langsung kegiatan: mengurangi tumpukan sampah harian dan menumbuhkan kreativitas siswa.'
    },
    {
      id: 'mtk-5',
      subject: 'Matematika',
      type: 'category',
      formatLabel: 'PG Kompleks • Benar / Salah',
      stimulusKind: 'Soal Cerita',
      stimulus: 'Ayah berangkat ke kantor mengendarai sepeda motor pukul 07.15 dengan kecepatan rata-rata 40 km/jam. Jarak rumah ke kantor adalah 20 km.',
      question: 'Tentukan Benar atau Salah untuk setiap pernyataan berikut!',
      categories: ['Benar', 'Salah'],
      statements: [
        { text: 'Waktu tempuh Ayah dari rumah ke kantor adalah 30 menit.', answer: 0 },
        { text: 'Ayah tiba di kantor tepat pukul 08.00.', answer: 1 },
        { text: 'Jika kecepatannya 60 km/jam, Ayah akan tiba pukul 07.35.', answer: 0 }
      ],
      explain: 'Waktu tempuh = 20 ÷ 40 = 0,5 jam (30 menit), sehingga tiba pukul 07.45. Pada kecepatan 60 km/jam, waktu = 20 ÷ 60 = 20 menit → tiba pukul 07.35.'
    }
  ];

  const state = {
    playerName: '',
    questions: [],
    index: 0,
    score: 0,
    streak: 0,
    answered: false,
    multiPicked: [],
    catPicked: [],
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

  function renderBarChartSvg(chart) {
    const W = 520;
    const H = 215;
    const padL = 40;
    const padR = 16;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxVal = chart.max || 35;
    const step = chart.step || 5;

    let grid = '';
    for (let v = 0; v <= maxVal; v += step) {
      const y = padT + plotH - (v / maxVal) * plotH;
      grid += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="' + (v === 0 ? '#666' : '#e0e0e0') + '" stroke-width="' + (v === 0 ? '1.5' : '1') + '" />';
      grid += '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#6e6e6e" font-family="Plus Jakarta Sans, sans-serif">' + v + '</text>';
    }

    const n = chart.data.length;
    const slotW = plotW / n;
    const barW = Math.min(46, slotW * 0.54);
    let bars = '';
    chart.data.forEach(function (d, i) {
      const x = padL + i * slotW + (slotW - barW) / 2;
      const h = (d.value / maxVal) * plotH;
      const y = padT + plotH - h;
      const cx = x + barW / 2;
      bars += '<rect x="' + x + '" y="' + y + '" width="' + barW + '" height="' + h + '" fill="#e21b22" />';
      bars += '<text x="' + cx + '" y="' + (y - 6) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#000000" font-family="Bricolage Grotesque, sans-serif">' + d.value + '</text>';
      bars += '<text x="' + cx + '" y="' + (H - 12) + '" text-anchor="middle" font-size="12" font-weight="600" fill="#3a3a3a" font-family="Plus Jakarta Sans, sans-serif">' + escapeHtml(d.label) + '</text>';
    });

    return (
      '<p class="chart-title">' + escapeHtml(chart.title) + '</p>' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + escapeHtml(chart.title) + '">' +
      grid + bars +
      '</svg>'
    );
  }

  function prepareQuestions(shouldShuffle) {
    const base = shouldShuffle ? shuffle(QUESTION_BANK) : QUESTION_BANK.slice();
    return base.map(function (q) {
      const cloned = {
        id: q.id,
        subject: q.subject,
        type: q.type,
        formatLabel: q.formatLabel,
        stimulusKind: q.stimulusKind || '',
        stimulus: q.stimulus || '',
        chart: q.chart || null,
        question: q.question,
        explain: q.explain
      };

      if (q.type === 'single') {
        const opts = shouldShuffle ? shuffle(q.options) : q.options.slice();
        cloned.options = opts;
        cloned.answer = shouldShuffle ? opts.indexOf(q.options[q.answer]) : q.answer;
      } else if (q.type === 'multi') {
        const correctTexts = q.answers.map(function (i) { return q.options[i]; });
        const opts = shouldShuffle ? shuffle(q.options) : q.options.slice();
        cloned.options = opts;
        cloned.answers = correctTexts.map(function (t) { return opts.indexOf(t); }).sort(function (a, b) { return a - b; });
      } else if (q.type === 'category') {
        cloned.categories = q.categories.slice();
        const stmts = q.statements.map(function (s) { return { text: s.text, answer: s.answer }; });
        cloned.statements = shouldShuffle ? shuffle(stmts) : stmts;
      }
      return cloned;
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
    state.multiPicked = [];
    state.catPicked = q.type === 'category' ? q.statements.map(function () { return null; }) : [];

    $('#hudProgress').textContent = (state.index + 1) + ' / ' + total;
    $('#hudScore').textContent = String(state.score);
    $('#hudStreak').textContent = state.streak + 'x';
    $('#progressFill').style.width = (((state.index + 1) / total) * 100) + '%';

    const subjEl = $('#qSubject');
    subjEl.textContent = q.subject;
    subjEl.classList.toggle('is-math', q.subject === 'Matematika');
    $('#qFormat').textContent = q.formatLabel;
    $('#qNumber').textContent = 'Soal ' + (state.index + 1);

    const stimEl = $('#qStimulus');
    if (q.stimulus) {
      stimEl.innerHTML = (q.stimulusKind ? '<span class="stimulus-kind">' + escapeHtml(q.stimulusKind) + '</span>' : '') + escapeHtml(q.stimulus);
      stimEl.hidden = false;
    } else {
      stimEl.innerHTML = '';
      stimEl.hidden = true;
    }

    const chartEl = $('#qChart');
    if (q.chart) {
      chartEl.innerHTML = renderBarChartSvg(q.chart);
      chartEl.hidden = false;
    } else {
      chartEl.innerHTML = '';
      chartEl.hidden = true;
    }

    $('#qText').textContent = q.question;

    const area = $('#answerArea');
    const checkBtn = $('#btnCheck');
    const nextBtn = $('#btnNext');
    const hint = $('#shortcutHint');

    checkBtn.hidden = true;
    checkBtn.disabled = true;
    nextBtn.hidden = true;
    nextBtn.textContent = state.index === total - 1 ? 'LIHAT HASIL' : 'SOAL BERIKUTNYA \u2192';

    const fb = $('#feedbackBox');
    fb.hidden = true;
    fb.classList.remove('is-wrong');

    if (q.type === 'single') {
      hint.textContent = 'Tekan A/B/C/D untuk memilih \u00b7 Enter untuk lanjut';
      area.innerHTML = '<div class="options-grid">' +
        q.options.map(function (opt, idx) {
          return (
            '<button type="button" class="opt-btn" data-opt="' + idx + '">' +
            '  <span class="opt-key">' + LETTERS[idx] + '</span>' +
            '  <span>' + escapeHtml(opt) + '</span>' +
            '</button>'
          );
        }).join('') + '</div>';

      $$('.opt-btn', area).forEach(function (btn) {
        btn.addEventListener('click', function () {
          submitSingle(Number(btn.getAttribute('data-opt')));
        });
      });
    } else if (q.type === 'multi') {
      hint.textContent = 'Pilih semua jawaban yang benar lalu klik Cek Jawaban';
      checkBtn.hidden = false;
      area.innerHTML =
        '<p class="helper-note">Pilih tepat <strong>' + q.answers.length + ' jawaban</strong> benar, kemudian klik <strong>Cek Jawaban</strong>.</p>' +
        '<div class="options-grid">' +
        q.options.map(function (opt, idx) {
          return (
            '<button type="button" class="opt-btn" data-mopt="' + idx + '" aria-pressed="false">' +
            '  <span class="opt-check" aria-hidden="true"></span>' +
            '  <span>' + escapeHtml(opt) + '</span>' +
            '</button>'
          );
        }).join('') + '</div>';

      $$('.opt-btn', area).forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (state.answered) return;
          const idx = Number(btn.getAttribute('data-mopt'));
          const pos = state.multiPicked.indexOf(idx);
          if (pos >= 0) {
            state.multiPicked.splice(pos, 1);
            btn.classList.remove('is-selected');
            btn.setAttribute('aria-pressed', 'false');
            btn.querySelector('.opt-check').textContent = '';
          } else {
            state.multiPicked.push(idx);
            btn.classList.add('is-selected');
            btn.setAttribute('aria-pressed', 'true');
            btn.querySelector('.opt-check').textContent = '\u2713';
          }
          checkBtn.disabled = state.multiPicked.length !== q.answers.length;
        });
      });
    } else if (q.type === 'category') {
      hint.textContent = 'Pilih ' + q.categories[0] + ' / ' + q.categories[1] + ' pada setiap baris lalu klik Cek Jawaban';
      checkBtn.hidden = false;
      area.innerHTML =
        '<div class="cat-table-wrap">' +
        '  <table class="cat-table">' +
        '    <thead><tr><th>Pernyataan</th>' +
        '      <th class="cat-col">' + escapeHtml(q.categories[0]) + '</th>' +
        '      <th class="cat-col">' + escapeHtml(q.categories[1]) + '</th>' +
        '    </tr></thead>' +
        '    <tbody>' +
        q.statements.map(function (s, rowIdx) {
          return (
            '<tr data-row="' + rowIdx + '">' +
            '  <td>' + escapeHtml(s.text) + '</td>' +
            '  <td class="cat-choice-cell"><button type="button" class="cat-btn" data-crow="' + rowIdx + '" data-cval="0">' + escapeHtml(q.categories[0]) + '</button></td>' +
            '  <td class="cat-choice-cell"><button type="button" class="cat-btn" data-crow="' + rowIdx + '" data-cval="1">' + escapeHtml(q.categories[1]) + '</button></td>' +
            '</tr>'
          );
        }).join('') +
        '    </tbody>' +
        '  </table>' +
        '</div>';

      $$('.cat-btn', area).forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (state.answered) return;
          const r = Number(btn.getAttribute('data-crow'));
          const v = Number(btn.getAttribute('data-cval'));
          state.catPicked[r] = v;
          $$('.cat-btn[data-crow="' + r + '"]', area).forEach(function (sib) {
            sib.classList.toggle('is-selected', Number(sib.getAttribute('data-cval')) === v);
          });
          checkBtn.disabled = state.catPicked.some(function (val) { return val === null; });
        });
      });
    }
  }

  function finishQuestion(isCorrect, summaryUser, summaryCorrect, explanation) {
    state.answered = true;
    if (isCorrect) {
      state.score += 10;
      state.streak += 1;
    } else {
      state.streak = 0;
    }

    state.history.push({
      q: state.questions[state.index],
      isCorrect: isCorrect,
      summaryUser: summaryUser,
      summaryCorrect: summaryCorrect
    });

    $('#hudScore').textContent = String(state.score);
    $('#hudStreak').textContent = state.streak + 'x';
    $('#btnCheck').hidden = true;
    $('#btnNext').hidden = false;

    const fb = $('#feedbackBox');
    fb.hidden = false;
    fb.classList.toggle('is-wrong', !isCorrect);
    $('#feedbackTitle').textContent = isCorrect
      ? 'Benar! +10 poin' + (state.streak >= 3 ? ' (Beruntun ' + state.streak + 'x!)' : '')
      : 'Belum tepat. Perhatikan kunci jawaban di atas.';
    $('#feedbackExplain').textContent = explanation;
  }

  function submitSingle(pickedIdx) {
    if (state.answered) return;
    const q = state.questions[state.index];
    const isCorrect = pickedIdx === q.answer;

    $$('.opt-btn').forEach(function (btn) {
      const idx = Number(btn.getAttribute('data-opt'));
      btn.disabled = true;
      if (idx === q.answer) btn.classList.add('is-correct');
      else if (idx === pickedIdx && !isCorrect) btn.classList.add('is-wrong');
      else btn.classList.add('is-dim');
    });

    finishQuestion(
      isCorrect,
      LETTERS[pickedIdx] + '. ' + q.options[pickedIdx],
      LETTERS[q.answer] + '. ' + q.options[q.answer],
      q.explain
    );
  }

  function submitComplex() {
    if (state.answered) return;
    const q = state.questions[state.index];

    if (q.type === 'multi') {
      const pickedSorted = state.multiPicked.slice().sort(function (a, b) { return a - b; });
      const ansSorted = q.answers.slice().sort(function (a, b) { return a - b; });
      const isCorrect = pickedSorted.length === ansSorted.length &&
        pickedSorted.every(function (v, i) { return v === ansSorted[i]; });

      $$('.opt-btn').forEach(function (btn) {
        const idx = Number(btn.getAttribute('data-mopt'));
        const picked = pickedSorted.indexOf(idx) >= 0;
        const shouldPick = ansSorted.indexOf(idx) >= 0;
        btn.disabled = true;
        btn.classList.remove('is-selected');
        if (picked && shouldPick) {
          btn.classList.add('is-correct');
          btn.querySelector('.opt-check').textContent = '\u2713';
        } else if (picked && !shouldPick) {
          btn.classList.add('is-wrong');
          btn.querySelector('.opt-check').textContent = '\u2715';
        } else if (!picked && shouldPick) {
          btn.classList.add('is-missed');
          btn.querySelector('.opt-check').textContent = '\u2713';
        } else {
          btn.classList.add('is-dim');
        }
      });

      finishQuestion(
        isCorrect,
        pickedSorted.map(function (i) { return q.options[i]; }).join(' | '),
        ansSorted.map(function (i) { return q.options[i]; }).join(' | '),
        q.explain
      );
    } else if (q.type === 'category') {
      if (state.catPicked.some(function (val) { return val === null; })) return;
      const isCorrect = q.statements.every(function (s, i) { return state.catPicked[i] === s.answer; });

      q.statements.forEach(function (s, r) {
        const tr = $('tr[data-row="' + r + '"]');
        const rowOk = state.catPicked[r] === s.answer;
        if (tr) tr.classList.add(rowOk ? 'is-row-ok' : 'is-row-bad');
        $$('.cat-btn[data-crow="' + r + '"]').forEach(function (btn) {
          const val = Number(btn.getAttribute('data-cval'));
          btn.disabled = true;
          btn.classList.remove('is-selected');
          if (val === s.answer) btn.classList.add('is-answer-ok');
          else if (val === state.catPicked[r] && !rowOk) btn.classList.add('is-answer-bad');
        });
      });

      const userStr = q.statements.map(function (s, i) { return (i + 1) + ') ' + q.categories[state.catPicked[i]]; }).join(', ');
      const rightStr = q.statements.map(function (s, i) { return (i + 1) + ') ' + q.categories[s.answer]; }).join(', ');
      finishQuestion(isCorrect, userStr, rightStr, q.explain);
    }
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
    $('#resultGreeting').textContent = state.score > prevBest && prevBest > 0 ? 'Rekor Baru!' : 'Latihan Selesai';
    $('#resScore').textContent = String(state.score);
    $('#resCorrect').textContent = correctCount + ' / ' + total;
    $('#resIndo').textContent = indoRight + ' / 5';
    $('#resMath').textContent = mathRight + ' / 5';
    $('#resTime').textContent = formatTime(state.seconds);
    $('#resBest').textContent = String(best);

    let msg = '';
    if (state.score >= 90) msg = displayName + 'luar biasa! Kamu sudah sangat siap menghadapi Try Out TKA SD.';
    else if (state.score >= 70) msg = displayName + 'bagus sekali! Sedikit latihan lagi dan nilaimu makin maksimal.';
    else if (state.score >= 50) msg = displayName + 'awal yang bagus. Cek pembahasannya lalu coba sekali lagi.';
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
        '    <div class="tag-group">' +
        '      <span class="subject-tag' + (q.subject === 'Matematika' ? ' is-math' : '') + '">' + (idx + 1) + '. ' + escapeHtml(q.subject) + '</span>' +
        '      <span class="format-tag">' + escapeHtml(q.formatLabel) + '</span>' +
        '    </div>' +
        '    <span class="review-status ' + (item.isCorrect ? 'ok' : 'bad') + '">' + (item.isCorrect ? 'Benar' : 'Salah') + '</span>' +
        '  </div>' +
        '  <h3>' + escapeHtml(q.question) + '</h3>' +
        '  <p>Jawaban kamu: <strong>' + escapeHtml(item.summaryUser) + '</strong></p>' +
        (item.isCorrect ? '' : '<p>Kunci jawaban: <strong>' + escapeHtml(item.summaryCorrect) + '</strong></p>') +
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

    $('#btnCheck').addEventListener('click', submitComplex);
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

    document.addEventListener('keydown', function (e) {
      if (!$('#screenQuiz').classList.contains('is-active')) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

      const q = state.questions[state.index];
      if (!q) return;

      if (!state.answered && q.type === 'single') {
        const key = e.key.toUpperCase();
        const idxMap = { A: 0, B: 1, C: 2, D: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
        if (Object.prototype.hasOwnProperty.call(idxMap, key)) {
          submitSingle(idxMap[key]);
        }
      } else if (state.answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        nextQuestion();
      }
    });
  });
})();
