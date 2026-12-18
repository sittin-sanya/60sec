/* ============================================================
   «٦٠ ثانية» — وضع «مين القاتل؟»
   ملف مستقل زي وضع الجاسوس: بيضيف قسم في الصفحة + أوفرلاي كامل،
   من غير ما يلمس كود اللعبة الأصلي. نفس الألوان والأزرار والأصوات.
   ============================================================ */
(function () {
  'use strict';
  if (window.__killer60Loaded) return;
  window.__killer60Loaded = true;

  var ROUND_SECONDS = 60;
  var MAX_CLUES = 4;
  var GRID = 9;
  var LS_BEST = 'qa3da-killer-best';
  var LS_SEEN = 'qa3da-killer-seen';

  /* ---------- المشتبهين ----------
     كل مشتبه ليه صفات ظاهرة في وشه (الايموجي): النوع، لون الشعر،
     الصلع، الدقن، والغطا على الراس. التلميحات بتتشال من الصفات دي. */
  /* كل مشتبه ليه صفات ظاهرة في وشه ومش ممكن تغلط فيها:
     النوع، نظارة، شنب، دقن، كمامة، وحاجة على الراس.
     الصفات دي هي كل اللي التلميحات بتتكلم عنه. */
  var SUSPECTS = [
    { e: '👨', g: 'm', glasses: false, mustache: false, beard: false, mask: false, head: false },
    { e: '👴', g: 'm', glasses: false, mustache: false, beard: false, mask: false, head: false },
    { e: '🧔', g: 'm', glasses: false, mustache: false, beard: true, mask: false, head: false },
    { e: '🎅', g: 'm', glasses: false, mustache: false, beard: true, mask: false, head: true },
    { e: '👮', g: 'm', glasses: false, mustache: false, beard: false, mask: false, head: true },
    { e: '👷', g: 'm', glasses: false, mustache: false, beard: false, mask: false, head: true },
    { e: '👳', g: 'm', glasses: false, mustache: false, beard: false, mask: false, head: true },
    { e: '🤴', g: 'm', glasses: false, mustache: false, beard: false, mask: false, head: true },
    { e: '👩', g: 'f', glasses: false, mustache: false, beard: false, mask: false, head: false },
    { e: '👵', g: 'f', glasses: false, mustache: false, beard: false, mask: false, head: false },
    { e: '🧕', g: 'f', glasses: false, mustache: false, beard: false, mask: false, head: true },
    { e: '🤶', g: 'f', glasses: false, mustache: false, beard: false, mask: false, head: true },
    { e: '👸', g: 'f', glasses: false, mustache: false, beard: false, mask: false, head: true },
    { e: '👰', g: 'f', glasses: false, mustache: false, beard: false, mask: false, head: true },
    { e: '🤓', g: 'x', glasses: true, mustache: false, beard: false, mask: false, head: false },
    { e: '🥸', g: 'x', glasses: true, mustache: true, beard: false, mask: false, head: false },
    { e: '😷', g: 'x', glasses: false, mustache: false, beard: false, mask: true, head: false },
    { e: '🥷', g: 'x', glasses: false, mustache: false, beard: false, mask: true, head: true }
  ];

  /* ---------- التلميحات ---------- */
  /* كل تلميح بيتكلم عن صفة واحدة بس، وواضحة في الوش من غير أي تخمين.
     مفيش أي تلميح عن لون الشعر خلاص. */
  var CLUES = [
    { t: 'القاتل راجل.', gender: 1, f: function (s) { return s.g === 'm' || s.g === 'x'; } },
    { t: 'القاتل ست.', gender: 1, f: function (s) { return s.g === 'f' || s.g === 'x'; } },
    { t: 'القاتل لابس نظارة.', f: function (s) { return s.glasses; } },
    { t: 'القاتل مش لابس نظارة.', f: function (s) { return !s.glasses; } },
    { t: 'القاتل عنده شنب.', f: function (s) { return s.mustache; } },
    { t: 'القاتل مش عنده شنب.', f: function (s) { return !s.mustache; } },
    { t: 'القاتل عنده دقن.', f: function (s) { return s.beard; } },
    { t: 'القاتل مش عنده دقن.', f: function (s) { return !s.beard; } },
    { t: 'القاتل لابس كمامة على وشه.', f: function (s) { return s.mask; } },
    { t: 'القاتل مش لابس كمامة.', f: function (s) { return !s.mask; } },
    { t: 'القاتل لابس حاجة على راسه.', f: function (s) { return s.head; } },
    { t: 'القاتل مش لابس حاجة على راسه.', f: function (s) { return !s.head; } }
  ];

  var NAMES_M = ['كريم', 'هشام', 'تامر', 'عمر', 'شريف', 'مازن', 'أيمن', 'خالد', 'زياد', 'سيف',
    'فادي', 'طارق', 'محمود', 'باسم', 'حسام', 'رامي'];
  var NAMES_F = ['سلمى', 'نور', 'ياسمين', 'ليلى', 'دينا', 'هالة', 'رنا', 'مروة', 'هنا', 'ندى',
    'أميرة', 'جيهان', 'سارة', 'مريم', 'شيماء', 'هدى'];
  var PLACES = ['المعادي', 'شبرا', 'مدينة نصر', 'الزمالك', 'فيصل', 'المحلة', 'طنطا', 'أسوان',
    'الإسكندرية', 'بورسعيد', 'المنصورة', 'حلوان'];
  var VICTIMS = ['صاحب محل ذهب', 'مدرب كورة', 'طباخ مشهور', 'مغني مهرجانات', 'سواق تاكسي',
    'صاحب كافيه', 'مذيع راديو', 'مهندس ديكور', 'صاحب جيم', 'بائع فول'];
  var CRIMES = ['اتلقى ضربة على راسه في الجراج', 'اتسمم في كوباية القهوة', 'اتلقى مقتول بعد ما الخزنة اتسرقت',
    'اتلقى مقتول في السطوح', 'اتخطف واتلقى تحت الكوبري', 'اتلقى مقتول جوه المحل'];
  var MOTIVES = ['خناقة على إيجار', 'خسارة كبيرة في القمار', 'غيرة', 'سر قديم', 'فلوس مش بتاعته',
    'خلاف على ورث', 'وعد اتاخد ومحصلش'];

  /* ---------- أدوات ---------- */
  function $(id) { return document.getElementById(id); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function beep(name) { try { if (typeof sfx === 'function') sfx(name); } catch (e) {} }
  function track(path) { try { if (typeof gcEvent === 'function') gcEvent(path); } catch (e) {} }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffled(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lsGet(k, fb) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; }
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  /* ---------- توليد القضية ---------- */
  // بيرجع تلميحات سليمة للقضية، أو null لو مش قادر يضمن الحل
  function solveFor(set, killer, minClues) {
    var remaining = set.slice();
    var pool = CLUES.filter(function (c) {
      if (!c.f(killer)) return false;                              // القاتل لازم يحقق التلميح
      if (killer.g === 'x' && c.gender) return false;               // وش محايد: مفيش تلميح نوع
      return set.some(function (s) { return s !== killer && !c.f(s); }); // لازم يشيل واحد على الأقل
    });
    var chosen = [];
    while (remaining.length > 1) {
      if (chosen.length >= MAX_CLUES) return null;
      var target = (remaining.length - 1) * 0.6;
      var best = null, bestScore = Infinity;
      for (var i = 0; i < pool.length; i++) {
        var out = remaining.filter(function (s) { return s !== killer && !pool[i].f(s); }).length;
        if (!out) continue;
        var score = Math.abs(out - target) + Math.random() * 0.9;
        if (score < bestScore) { bestScore = score; best = pool[i]; }
      }
      if (!best) return null;
      chosen.push(best);
      pool = pool.filter(function (c) { return c !== best; });
      remaining = remaining.filter(function (s) { return best.f(s); });
    }
    if (chosen.length < (minClues || 3)) return null;
    // تأكيد نهائي: مفيش غير القاتل، وكل تلميح بيشيل واحد على الأقل
    var survivors = set.filter(function (s) {
      return chosen.every(function (c) { return c.f(s); });
    });
    if (survivors.length !== 1 || survivors[0] !== killer) return null;
    for (var j = 0; j < chosen.length; j++) {
      var c2 = chosen[j];
      var kills = set.filter(function (s) { return !c2.f(s); }).length;
      if (!kills) return null;
    }
    return chosen;
  }

  function buildCase() {
    var set = null, killer = null, chosen = null, attempt;
    for (attempt = 0; attempt < 600 && !chosen; attempt++) {
      set = shuffled(SUSPECTS).slice(0, GRID);
      killer = pick(set);
      chosen = solveFor(set, killer, 3);
    }
    // خطة احتياطية: نفس الشروط بالظبط، بس بنقبل قضية بتلميحين بدل تلاتة
    for (attempt = 0; attempt < 600 && !chosen; attempt++) {
      set = shuffled(SUSPECTS).slice(0, GRID);
      killer = pick(set);
      chosen = solveFor(set, killer, 2);
    }
    var qm = shuffled(NAMES_M), qf = shuffled(NAMES_F), im = 0, jf = 0;
    var board = shuffled(set).map(function (x) {
      var isF = x.g === 'f';
      return { s: x, name: isF ? qf[jf++] : qm[im++] };
    });
    var kIdx = board.findIndex(function (b) { return b.s === killer; });
    return {
      id: Math.floor(Math.random() * 900) + 100,
      place: pick(PLACES),
      victim: pick(VICTIMS),
      crime: pick(CRIMES),
      motive: pick(MOTIVES),
      board: board,
      killer: kIdx,
      clues: chosen.map(function (c) { return c.t; })
    };
  }

  /* ---------- حالة ---------- */
  var cs = null;          // القضية الحالية
  var out = [];           // المشتبهين المشالين
  var clueIdx = 0;        // عدد التلميحات الظاهرة
  var timerId = null;
  var timeLeft = 0;
  var startedAt = 0;
  var done = false;

  /* ---------- الستايل ---------- */
  function style() {
    if ($('killerStyle')) return;
    var st = document.createElement('style');
    st.id = 'killerStyle';
    st.textContent = [
      '.kl-card { max-width: 420px; padding: 14px 12px 16px; max-height: 94vh; overflow-y: auto; }',
      '.kl-tag { display: inline-block; background: var(--bg); border: 1px solid var(--line); color: var(--ink2); border-radius: 20px; padding: 4px 12px; font-size: 12px; }',
      '.kl-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }',
      '.kl-timer { font-size: 24px; font-weight: 700; color: var(--teal-dark); line-height: 1; }',
      '.kl-timer.low { color: var(--red); animation: pulse 1s ease-in-out infinite; }',
      '.kl-story { font-size: 13px; line-height: 1.7; color: var(--ink); background: var(--bg); border: 1px solid var(--line); border-radius: 14px; padding: 10px 12px; text-align: right; }',
      '.kl-story b { color: var(--ink); }',
      '.kl-clues { display: flex; flex-direction: column; gap: 6px; margin: 10px 0 4px; }',
      '.kl-clue { display: flex; gap: 7px; align-items: flex-start; border: 2px solid var(--teal); border-radius: 12px; padding: 5px 9px; background: var(--card); text-align: right; animation: klIn .3s ease; }',
      '.kl-clue:first-child { box-shadow: 0 0 0 3px rgba(115,168,154,.18); }',
      '.kl-clue .n { flex: 0 0 auto; width: 22px; height: 22px; border-radius: 50%; background: var(--teal); color: #fff; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; margin-top: 2px; }',
      '.kl-clue .t { font-size: 14.5px; font-weight: 700; line-height: 1.4; }',
      '@keyframes klIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }',
      '.kl-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 10px 0 4px; }',
      '.kl-s { position: relative; width: 100%; font-family: inherit; color: var(--ink); border: 1px solid var(--line); border-radius: 14px; background: var(--bg); padding: 6px 3px 5px; cursor: pointer; text-align: center; min-height: 74px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; transition: opacity .15s, transform .12s; }',
      '.kl-s:active { transform: scale(.96); }',
      '.kl-s .em { font-size: 26px; line-height: 1.05; }',
      '.kl-s .nm { font-size: 10.5px; color: var(--ink2); }',
      '.kl-s .x { position: absolute; inset: 0; display: none; align-items: center; justify-content: center; font-size: 40px; color: var(--red); font-weight: 800; }',
      '.kl-s.out { opacity: .45; }',
      '.kl-s.out .em { filter: grayscale(1); }',
      '.kl-s.out .x { display: flex; }',
      '.kl-s.out .nm { text-decoration: line-through; }',
      '.kl-s.killer { border: 2px solid var(--red); background: #fdf0f0; opacity: 1; }',
      'body[data-theme="night"] .kl-s.killer { background: #3a1d24; }',
      '.kl-s.killer .em { filter: none; }',
      '.kl-s.killer .nm { color: var(--red); font-weight: 700; text-decoration: none; }',
      '.kl-btnrow { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 10px; }',
      '.kl-btnrow button { flex: 1 1 auto; }',
      '.kl-mini { font-size: 14px; min-height: 38px; padding: 6px 10px; }',
      '.kl-note { color: var(--ink2); font-size: 12px; line-height: 1.8; margin-top: 10px; }',
      '.kl-res { font-size: 15px; line-height: 1.9; color: var(--ink2); }',
      '.kl-who { font-size: 26px; font-weight: 800; margin: 6px 0 2px; }',
      '.kl-face { font-size: 64px; line-height: 1.1; }',
      '.kl-motive { font-size: 14px; line-height: 1.9; color: var(--ink2); background: var(--bg); border: 1px solid var(--line); border-radius: 14px; padding: 10px 12px; margin-top: 12px; text-align: right; }',
      '.kl-best { font-size: 13px; color: var(--teal-dark); font-weight: 700; margin-top: 8px; }',
      '.kl-win { font-size: 15px; color: var(--teal-dark); font-weight: 700; }',
      '.kl-lose { font-size: 15px; color: var(--red); font-weight: 700; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ---------- القسم في الصفحة ---------- */
  function buildSection() {
    if ($('killerSection')) return;
    var anchor = $('spySection');
    if (!anchor) {
      var catRow = $('catRow');
      anchor = catRow && catRow.closest ? catRow.closest('section') : null;
    }
    if (!anchor || !anchor.parentNode) return;
    var sec = document.createElement('section');
    sec.id = 'killerSection';
    sec.innerHTML =
      '<h2>🕵️ مين القاتل؟</h2>' +
      '<p class="hint">قضية قصيرة، ٩ مشتبهين، وتلميحات بتضيّق الدايرة. استبعدوا اللي مش القاتل واحد واحد، ولما يفضل واحد بس دوسوا «اقفل القضية». عندكم ٦٠ ثانية، ولو احتجتوا وقت زيادة فيه زرار.</p>' +
      '<div class="row"><button class="teal" id="klOpenBtn">🕵️ افتحوا قضية</button></div>' +
      '<p class="hint" id="klMiniNote">موبايل واحد بيتعدى بينكم، ومن غير أي تحميل.</p>';
    anchor.insertAdjacentElement('afterend', sec);
    $('klOpenBtn').onclick = open;
    var best = lsGet(LS_BEST, 0);
    if (best) $('klMiniNote').textContent = 'أسرع قضية اتحلت: ' + ar(best) + ' ثانية. موبايل واحد بيتعدى بينكم.';
  }

  function buildOverlay() {
    if ($('klView')) return;
    var ov = document.createElement('div');
    ov.className = 'overlay';
    ov.id = 'klView';
    ov.style.display = 'none';
    ov.innerHTML = '<div class="overlay-card kl-card" id="klCard"></div>';
    document.body.appendChild(ov);
  }

  function show() { var ov = $('klView'); if (ov) ov.style.display = 'flex'; }
  function hide() {
    stopTimer();
    var ov = $('klView');
    if (ov) ov.style.display = 'none';
    var card = $('klCard');
    if (card) card.innerHTML = '';
    cs = null; out = []; clueIdx = 0; done = false;
  }

  function open() {
    track('killer/open');
    style();
    buildOverlay();
    show();
    renderIntro();
  }

  /* ---------- شاشة البداية ---------- */
  function renderIntro() {
    stopTimer();
    var card = $('klCard');
    var best = lsGet(LS_BEST, 0);
    card.innerHTML =
      '<div class="kl-top"><span class="kl-tag">🕵️ مين القاتل؟</span></div>' +
      '<h2 style="margin:6px 0 10px">قضية جديدة</h2>' +
      '<p class="kl-res">٩ مشتبهين قدامكم. جريمة حصلت، والشاهد وصف القاتل بجملة واحدة. كل تلميح بيشيل ناس من الدايرة، ولما يفضل واحد بس يبقى هو القاتل.</p>' +
      '<p class="kl-res" style="margin-top:10px">دوسوا على أي مشتبه عشان تشيلوه، ودوسوا تاني لو شيلتوه بالغلط.</p>' +
      (best ? '<p class="kl-best">🏅 أسرع قضية اتحلت: ' + ar(best) + ' ثانية</p>' : '') +
      '<div class="kl-btnrow"><button class="teal" id="klStart">🔍 ابدأ القضية</button>' +
      '<button class="ghost" id="klClose0">اقفل</button></div>';
    $('klStart').onclick = startCase;
    $('klClose0').onclick = hide;
  }

  /* ---------- القضية ---------- */
  function startCase() {
    cs = buildCase();
    out = [];
    clueIdx = 1;
    done = false;
    startedAt = Date.now();
    renderCase();
    startTimer(ROUND_SECONDS);
    beep('draw');
    track('killer/case');
  }

  function renderCase() {
    if (!cs) return;
    var card = $('klCard');
    card.innerHTML =
      '<div class="kl-top"><span class="kl-tag">🕵️ قضية رقم ' + ar(cs.id) + '</span>' +
      '<span class="kl-timer" id="klTimer">' + ar(timeLeft || ROUND_SECONDS) + '</span></div>' +
      '<div class="kl-story">في <b>' + esc(cs.place) + '</b>، ' + esc(cs.victim) + ' ' + esc(cs.crime) +
      '. الشاهد شاف اللي عملها وهو بيجري، ووصف لنا وصف واحد بس.</div>' +
      '<div class="kl-clues" id="klClues"></div>' +
      '<div class="kl-grid" id="klGrid"></div>' +
      '<div class="kl-btnrow">' +
      '<button id="klMore">➕ تلميح تاني</button>' +
      '<button class="primary" id="klClose">✅ اقفل القضية</button>' +
      '</div>' +
      '<p class="kl-note" id="klNote">دوس على المشتبه فيه عشان تشيله من الدايرة.</p>' +
      '<div class="kl-btnrow" style="margin-top:8px">' +
      '<button class="ghost kl-mini" id="klMore2">⏱️ دقيقة</button>' +
      '<button class="ghost kl-mini" id="klGiveUp">👀 الحل</button></div>';
    renderClues();
    renderGrid();
    $('klMore').onclick = moreClue;
    $('klClose').onclick = closeCase;
    $('klGiveUp').onclick = function () { finish(false, true); };
    $('klMore2').onclick = function () { if (!done) { startTimer(timeLeft + 60); beep('add'); } };
    paintTimer();
  }

  function renderClues() {
    var box = $('klClues');
    if (!box || !cs) return;
    box.innerHTML = '';
    for (var i = 0; i < clueIdx; i++) {
      var d = document.createElement('div');
      d.className = 'kl-clue';
      d.innerHTML = '<span class="n">' + ar(i + 1) + '</span><span class="t">' + esc(cs.clues[i]) + '</span>';
      box.appendChild(d);
    }
    var more = $('klMore');
    if (more) {
      more.disabled = clueIdx >= MAX_CLUES || clueIdx >= cs.clues.length;
      more.textContent = more.disabled ? '➕ خلصت التلميحات' : '➕ تلميح تاني (' + ar(clueIdx) + '/' + ar(Math.min(MAX_CLUES, cs.clues.length)) + ')';
    }
  }

  function renderGrid() {
    var g = $('klGrid');
    if (!g || !cs) return;
    g.innerHTML = '';
    cs.board.forEach(function (b, i) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'kl-s' + (out.indexOf(i) >= 0 ? ' out' : '');
      d.setAttribute('data-i', String(i));
      d.setAttribute('aria-pressed', out.indexOf(i) >= 0 ? 'true' : 'false');
      d.innerHTML = '<span class="em">' + b.s.e + '</span><span class="nm">' + esc(b.name) + '</span><span class="x">✕</span>';
      d.onclick = function () { toggleSuspect(i, d); };
      g.appendChild(d);
    });
  }

  function toggleSuspect(i, el) {
    if (done) return;
    var at = out.indexOf(i);
    if (at >= 0) out.splice(at, 1); else out.push(i);
    el.classList.toggle('out');
    el.setAttribute('aria-pressed', out.indexOf(i) >= 0 ? 'true' : 'false');
    var left = GRID - out.length;
    var note = $('klNote');
    if (note) {
      note.textContent = left === 1
        ? 'فضل واحد بس! دوس «اقفل القضية» لو شايف إنه هو.'
        : 'فاضل ' + ar(left) + ' في الدايرة. دوس على المشتبه فيه عشان تشيله، وتاني لو شيلتوه بالغلط.';
    }
    beep('tick');
  }

  function moreClue() {
    if (done || !cs) return;
    if (clueIdx >= MAX_CLUES || clueIdx >= cs.clues.length) return;
    clueIdx += 1;
    renderClues();
    beep('add');
    track('killer/clue');
  }

  function closeCase() {
    if (done || !cs) return;
    var left = GRID - out.length;
    if (left > 1) {
      var note = $('klNote');
      if (note) note.textContent = 'لسه فاضل ' + ar(left) + ' في الدايرة. شيل اللي متأكد إنه مش هو الأول.';
      beep('punish');
      return;
    }
    var survivor = -1;
    for (var i = 0; i < GRID; i++) if (out.indexOf(i) < 0) survivor = i;
    finish(survivor === cs.killer, false);
  }

  /* ---------- الحل ---------- */
  function finish(won, gaveUp) {
    if (done) return;
    done = true;
    stopTimer();
    var secs = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    var card = $('klCard');
    var k = cs.board[cs.killer];
    var best = lsGet(LS_BEST, 0);
    var newBest = false;
    if (won && (!best || secs < best)) { lsSet(LS_BEST, secs); best = secs; newBest = true; }

    card.innerHTML =
      '<div class="kl-top"><span class="kl-tag">🕵️ قضية رقم ' + ar(cs.id) + '</span></div>' +
      '<div class="kl-face">' + k.s.e + '</div>' +
      '<div class="kl-res">القاتل هو</div>' +
      '<div class="kl-who">' + esc(k.name) + '</div>' +
      '<p class="' + (won ? 'kl-win' : 'kl-lose') + '">' +
      (won ? '✅ حلّيتوها في ' + ar(secs) + ' ثانية' : (gaveUp ? '👀 دي الإجابة' : '⏰ خلص الوقت')) + '</p>' +
      '<div class="kl-motive">السبب: ' + esc(cs.motive) + '. ' + esc(cs.victim) + ' في ' + esc(cs.place) + ' — والقضية اتقفلت.</div>' +
      '<div class="kl-clues" style="margin-top:14px">' +
      cs.clues.map(function (c, i) {
        return '<div class="kl-clue"><span class="n">' + ar(i + 1) + '</span><span class="t" style="font-size:15px">' + esc(c) + '</span></div>';
      }).join('') + '</div>' +
      (newBest ? '<p class="kl-best">🏅 أسرع قضية لحد دلوقتي!</p>' : (best ? '<p class="kl-best">أسرع قضية: ' + ar(best) + ' ثانية</p>' : '')) +
      '<div class="kl-btnrow"><button class="teal" id="klAgain">🔄 قضية تانية</button>' +
      '<button class="ghost" id="klClose2">اقفل</button></div>';

    $('klAgain').onclick = startCase;
    $('klClose2').onclick = hide;
    track(won ? 'killer/solved' : 'killer/revealed');
    if (won) {
      beep('fanfare');
      try { if (typeof confetti === 'function') confetti(card, 24); } catch (e) {}
    } else {
      beep('bell');
    }
  }

  /* ---------- التايمر ---------- */
  function startTimer(seconds) {
    stopTimer();
    timeLeft = seconds;
    paintTimer();
    timerId = setInterval(function () {
      timeLeft -= 1;
      if (timeLeft <= 0) {
        timeLeft = 0;
        paintTimer();
        stopTimer();
        if (!done) finish(false, false);
        return;
      }
      paintTimer();
      if (timeLeft <= 5) beep('tick');
    }, 1000);
  }
  function paintTimer() {
    var el = $('klTimer');
    if (!el) return;
    el.textContent = ar(timeLeft);
    el.classList.toggle('low', timeLeft <= 10);
  }
  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  /* ---------- تشغيل ---------- */
  function boot() {
    style();
    buildSection();
    buildOverlay();
    try {
      var tag = document.getElementById('buildTag');
      if (tag && tag.textContent.indexOf('نسخة ١٤') !== 0) {
        tag.textContent = 'نسخة ١٤ (لازم كل اللاعبين على نفس النسخة)';
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
