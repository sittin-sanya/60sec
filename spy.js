/* ============================================================
   «٦٠ ثانية» — وضع «أنا الجاسوس»
   ملف مستقل: بيضيف قسم في الصفحة + أوفرلاي كامل، من غير ما يلمس
   كود اللعبة الأصلي. بيستخدم نفس الألوان والأزرار والأصوات.
   ============================================================ */
(function () {
  'use strict';
  if (window.__spy60Loaded) return;
  window.__spy60Loaded = true;

  var MIN_PLAYERS = 3;
  var ROUND_SECONDS = 60;

  /* ---------- كلمات الجاسوس (مصري) ---------- */
  var WORDS = [
    // أكل وشرب
    ['كشري', 'أكل وشرب'], ['ملوخية', 'أكل وشرب'], ['فول وطعمية', 'أكل وشرب'],
    ['كبدة إسكندراني', 'أكل وشرب'], ['حواوشي', 'أكل وشرب'], ['فتة', 'أكل وشرب'],
    ['بسبوسة', 'أكل وشرب'], ['كنافة', 'أكل وشرب'], ['عصير قصب', 'أكل وشرب'],
    ['شاي بالنعناع', 'أكل وشرب'], ['رز بلبن', 'أكل وشرب'], ['ممبار', 'أكل وشرب'],
    ['حمام محشي', 'أكل وشرب'], ['سمبوسة', 'أكل وشرب'], ['بيتزا', 'أكل وشرب'],
    ['شيبسي', 'أكل وشرب'], ['شاورما', 'أكل وشرب'], ['فطير مشلتت', 'أكل وشرب'],
    ['عيش بلدي', 'أكل وشرب'], ['قهوة تركي', 'أكل وشرب'], ['بامية', 'أكل وشرب'],
    ['محشي كرنب', 'أكل وشرب'], ['أم علي', 'أكل وشرب'], ['عاشوراء', 'أكل وشرب'],
    // مواصلات
    ['توك توك', 'مواصلات'], ['ميكروباص', 'مواصلات'], ['مترو الأنفاق', 'مواصلات'],
    ['أتوبيس', 'مواصلات'], ['عجلة', 'مواصلات'], ['سكوتر', 'مواصلات'],
    ['قطر', 'مواصلات'], ['طيارة', 'مواصلات'], ['تاكسي', 'مواصلات'],
    ['مركب نيلي', 'مواصلات'], ['موتوسيكل', 'مواصلات'], ['عربية نقل', 'مواصلات'],
    ['إشارة مرور', 'مواصلات'], ['بنزينة', 'مواصلات'], ['مطبات', 'مواصلات'],
    ['كوبري', 'مواصلات'], ['رخصة سواقة', 'مواصلات'], ['زحمة', 'مواصلات'],
    // أماكن
    ['كورنيش النيل', 'أماكن'], ['خان الخليلي', 'أماكن'], ['الأهرامات', 'أماكن'],
    ['مول', 'أماكن'], ['كافيه', 'أماكن'], ['سينما', 'أماكن'],
    ['المدرسة', 'أماكن'], ['الجامعة', 'أماكن'], ['الملعب', 'أماكن'],
    ['المستشفى', 'أماكن'], ['البنك', 'أماكن'], ['الصيدلية', 'أماكن'],
    ['الجيم', 'أماكن'], ['مكتب البريد', 'أماكن'], ['المتحف', 'أماكن'],
    ['البحر', 'أماكن'], ['الحديقة', 'أماكن'], ['المسجد', 'أماكن'],
    ['السوق', 'أماكن'], ['المغسلة', 'أماكن'],
    // البيت
    ['تكييف', 'البيت'], ['مروحة', 'البيت'], ['غسالة', 'البيت'],
    ['تلاجة', 'البيت'], ['مكنسة', 'البيت'], ['سجادة', 'البيت'],
    ['مرايا', 'البيت'], ['بلكونة', 'البيت'], ['سطوح', 'البيت'],
    ['كنبة', 'البيت'], ['مرتبة', 'البيت'], ['شماعة', 'البيت'],
    ['مفتاح', 'البيت'], ['ستارة', 'البيت'], ['لمبة', 'البيت'],
    // موبايل وتكنولوجيا
    ['واتساب', 'موبايل'], ['فيسبوك', 'موبايل'], ['تيك توك', 'موبايل'],
    ['يوتيوب', 'موبايل'], ['شاحن', 'موبايل'], ['واي فاي', 'موبايل'],
    ['كاميرا', 'موبايل'], ['بلوتوث', 'موبايل'], ['بطارية', 'موبايل'],
    ['سكرين شوت', 'موبايل'], ['باسورد', 'موبايل'], ['إنستجرام', 'موبايل'],
    ['إيميل', 'موبايل'], ['فلاتر', 'موبايل'], ['فولو', 'موبايل'],
    // شغل ودراسة
    ['امتحان', 'شغل ودراسة'], ['محاضرة', 'شغل ودراسة'], ['شيفت', 'شغل ودراسة'],
    ['سي في', 'شغل ودراسة'], ['انترفيو', 'شغل ودراسة'], ['اجتماع', 'شغل ودراسة'],
    ['مكتب', 'شغل ودراسة'], ['مدير', 'شغل ودراسة'], ['مرتب', 'شغل ودراسة'],
    ['أجازة', 'شغل ودراسة'], ['بونص', 'شغل ودراسة'], ['مشروع التخرج', 'شغل ودراسة'],
    ['سكشن', 'شغل ودراسة'], ['تاسك', 'شغل ودراسة'], ['ديدلاين', 'شغل ودراسة'],
    // لبس
    ['جلابية', 'لبس'], ['بدلة', 'لبس'], ['تيشرت', 'لبس'],
    ['كوتشي', 'لبس'], ['شبشب', 'لبس'], ['طرحة', 'لبس'],
    ['كاب', 'لبس'], ['نظارة شمس', 'لبس'], ['ساعة', 'لبس'],
    ['شنطة', 'لبس'], ['ترنج', 'لبس'], ['بيجامة', 'لبس'],
    // رياضة
    ['كورة', 'رياضة'], ['ماتش', 'رياضة'], ['جول', 'رياضة'],
    ['حكم', 'رياضة'], ['منتخب مصر', 'رياضة'], ['الأهلي', 'رياضة'],
    ['الزمالك', 'رياضة'], ['ميدالية', 'رياضة'], ['أولمبياد', 'رياضة'],
    ['كأس العالم', 'رياضة'], ['بلاي ستيشن', 'رياضة'], ['شوط إضافي', 'رياضة'],
    // مناسبات
    ['فرح', 'مناسبات'], ['سبوع', 'مناسبات'], ['عيد ميلاد', 'مناسبات'],
    ['خطوبة', 'مناسبات'], ['عزومة', 'مناسبات'], ['عزا', 'مناسبات'],
    ['خروجة', 'مناسبات'], ['حنة', 'مناسبات'], ['فانوس رمضان', 'مناسبات'],
    ['عيدية', 'مناسبات'], ['فطار رمضان', 'مناسبات'], ['سحور', 'مناسبات'],
    // عيلة
    ['ماما', 'عيلة'], ['تيتة', 'عيلة'], ['ابن عم', 'عيلة'],
    ['خالة', 'عيلة'], ['عم', 'عيلة'], ['سلفة', 'عيلة'],
    ['حمو', 'عيلة'], ['نسيبة', 'عيلة'], ['جوز', 'عيلة'], ['مرة', 'عيلة']
  ];

  var PROMPTS = [
    'الكلمة دي بتشوفها فين أكتر حاجة؟',
    'بتستخدمها لوحدك ولا مع ناس تانيين؟',
    'الكلمة دي غالية ولا رخيصة؟',
    'الكلمة دي بتاعت صيف ولا شتا؟',
    'لو الكلمة دي اتشالت من حياتك، هيحصل إيه؟',
    'الكلمة دي بتلاقيها في البيت ولا بره؟',
    'الكلمة دي بتحبها ولا بتكرهها؟ ليه؟',
    'الكلمة دي ليها ريحة أو طعم معين؟',
    'مين في القاعدة دي بيحب الكلمة دي أكتر منكم؟',
    'الكلمة دي بتحصل كل يوم ولا كل فين وفين؟',
    'لو الكلمة دي كانت شخص، هتبقى مين في القعدة؟',
    'الكلمة دي بتفضل تعملها لوحدك ولا لازم حد معاك؟',
    'الكلمة دي بتاعة ناس كبار ولا صغيرة؟',
    'الكلمة دي كانت موجودة أيام زمان ولا جديدة؟'
  ];

  // فئات الكلمات، بترتيب ظهورها في الديك
  var CATS = [];
  WORDS.forEach(function (w) { if (CATS.indexOf(w[1]) < 0) CATS.push(w[1]); });

  var LS_ROSTER = 'qa3da-spy-roster';
  var LS_DECK = 'qa3da-spy-deck';
  var LS_LAST = 'qa3da-spy-last';
  var LS_CAT = 'qa3da-spy-cat';

  function lsGet(k, fb) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; }
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function $(id) { return document.getElementById(id); }
  function ar(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function beep(name) { try { if (typeof sfx === 'function') sfx(name); } catch (e) {} }
  function track(path) { try { if (typeof gcEvent === 'function') gcEvent(path); } catch (e) {} }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- حالة ---------- */
  var roster = lsGet(LS_ROSTER, null);
  if (!Array.isArray(roster)) roster = [];
  var cat = lsGet(LS_CAT, 'all');
  if (cat !== 'all' && CATS.indexOf(cat) < 0) cat = 'all';
  var order = [];       // أسماء اللاعبين في الجولة
  var idx = 0;          // مين واقف دلوقتي
  var spyName = null;   // الجاسوس (مرة واحدة بس في الجولة)
  var word = null;
  var wordCat = null;
  var timerId = null;
  var timeLeft = 0;
  var promptIdx = 0;
  var revealed = false;

  function appPlayerNames() {
    try {
      if (typeof players !== 'undefined' && Array.isArray(players)) {
        return players.map(function (p) { return p && p.name ? String(p.name) : ''; }).filter(Boolean);
      }
    } catch (e) {}
    return [];
  }

  /* ---------- اختيار الكلمة ---------- */
  function nextWord() {
    var used = lsGet(LS_DECK, []);
    if (!Array.isArray(used)) used = [];
    var inCat = WORDS.filter(function (w) { return cat === 'all' || w[1] === cat; });
    var pool = inCat.filter(function (w) { return used.indexOf(w[0]) < 0; });
    if (!pool.length) {
      // الفئة دي خلصت، بنرجع نخلطها من الأول لوحدها
      used = used.filter(function (u) {
        return !inCat.some(function (w) { return w[0] === u; });
      });
      pool = inCat.slice();
    }
    var chosen = pick(pool);
    used.push(chosen[0]);
    lsSet(LS_DECK, used);
    return { w: chosen[0], c: chosen[1] };
  }

  /* ---------- واجهة القسم ---------- */
  function buildSection() {
    var catRow = $('catRow');
    if (!catRow) return;
    var host = catRow.closest ? catRow.closest('section') : null;
    if (!host || $('spySection')) return;
    var sec = document.createElement('section');
    sec.id = 'spySection';
    sec.innerHTML =
      '<h2>🕵️ أنا الجاسوس</h2>' +
      '<p class="hint">واحد فيكم جاسوس ومش شايف الكلمة السرية، والباقي شايفينها. كل واحد يمسك الموبايل يشوف كلمته لوحده، وبعدين اسألوا بعض أسئلة عن الكلمة من غير ما تنطقوها، وفي الآخر كل واحد يصوّت مين الجاسوس.</p>' +
      '<div class="row"><button class="teal" id="spyOpenBtn">🕵️ ابدأ جولة جاسوس</button></div>' +
      '<p class="hint" id="spyMiniNote">محتاج ٣ لاعبين على الأقل، وموبايل واحد بيتعدّى بينكم.</p>';
    host.insertAdjacentElement('afterend', sec);
    $('spyOpenBtn').onclick = open;
  }

  function buildOverlay() {
    if ($('spyView')) return;
    var ov = document.createElement('div');
    ov.className = 'overlay spy-overlay';
    ov.id = 'spyView';
    ov.style.display = 'none';
    ov.innerHTML = '<div class="overlay-card spy-card" id="spyCard"></div>';
    document.body.appendChild(ov);
  }

  function style() {
    if ($('spyStyle')) return;
    var st = document.createElement('style');
    st.id = 'spyStyle';
    st.textContent = [
      '.spy-card { max-width: 420px; }',
      '.spy-who { color: var(--ink2); font-size: 14px; }',
      '.spy-name { font-size: 26px; font-weight: 800; margin: 4px 0 10px; line-height: 1.4; }',
      '.spy-role { color: var(--ink2); font-size: 15px; }',
      '.spy-word { font-size: 34px; font-weight: 800; color: var(--teal-dark); margin: 10px 0 6px; line-height: 1.5; word-break: break-word; }',
      '.spy-cat { color: var(--ink2); font-size: 13px; margin-bottom: 16px; }',
      '.spy-spy { font-size: 27px; font-weight: 800; color: var(--red); margin: 10px 0 12px; line-height: 1.5; }',
      '.spy-spy-note { font-size: 15px; line-height: 1.9; color: var(--ink2); margin-bottom: 16px; }',
      '.spy-progress { color: var(--ink2); font-size: 13px; margin: 12px 0 4px; }',
      '.spy-timer { font-size: 44px; font-weight: 800; color: var(--teal-dark); line-height: 1.2; margin: 6px 0 2px; }',
      '.spy-timer.low { color: var(--red); animation: pulse 1s ease-in-out infinite; }',
      '.spy-prompt { font-size: 17px; line-height: 1.9; margin: 12px 0; padding: 12px 14px; border-radius: 14px; background: var(--bg); border: 1px solid var(--line); }',
      '.spy-catlabel { color: var(--ink2); font-size: 13px; margin: 14px 0 0; }',
      '.spy-chips { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 12px 0 4px; }',
      '.spy-chips button { min-height: 40px; padding: 8px 14px; font-size: 14px; }',
      'body[data-theme="night"] .spy-word { color: var(--teal); }',
      '.spy-err { color: var(--red); font-size: 14px; line-height: 1.8; margin: 8px 0 0; }',
      '.spy-tag { display: inline-block; background: var(--bg); border: 1px solid var(--line); color: var(--ink2); border-radius: 20px; padding: 4px 12px; font-size: 12px; margin-bottom: 12px; }',
      '.spy-btnrow { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 14px; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ---------- خطوات الشاشة ---------- */
  function show() {
    var ov = $('spyView');
    if (ov) ov.style.display = 'flex';
  }
  function hide() {
    stopTimer();
    var ov = $('spyView');
    if (ov) ov.style.display = 'none';
    var card = $('spyCard');
    if (card) card.innerHTML = '';   // مسح الكلمة من الصفحة خالص
    revealed = false;
  }

  function open() {
    track('spy/open');
    style();
    buildOverlay();
    if (!roster.length) {
      var names = appPlayerNames();
      if (names.length >= MIN_PLAYERS) roster = names.slice();
    }
    lsSet(LS_ROSTER, roster);
    show();
    renderSetup();
  }

  function renderSetup() {
    stopTimer();
    var card = $('spyCard');
    var chips = roster.map(function (n, i) {
      return '<button class="ghost" data-del="' + i + '">' + esc(n) + ' ✕</button>';
    }).join('');
    var enough = roster.length >= MIN_PLAYERS;
    var catChips = '<button class="' + (cat === 'all' ? 'selected' : 'ghost') + '" data-cat="all">🎲 عشوائي</button>';
    CATS.forEach(function (c) {
      catChips += '<button class="' + (cat === c ? 'selected' : 'ghost') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    });
    card.innerHTML =
      '<h2>🕵️ أنا الجاسوس</h2>' +
      '<p class="hint">مين اللي قاعد معاكم؟ سجّلوا الأسماء، وبعدين الموبايل هيتعدى على كل واحد لوحده.</p>' +
      '<input type="text" id="spyNameInput" placeholder="اسم اللاعب" autocomplete="off">' +
      '<div class="spy-btnrow"><button class="teal" id="spyAddName">➕ ضيف</button>' +
      '<button class="ghost" id="spyUseGame">👥 استخدم أسماء اللعبة</button></div>' +
      '<div class="spy-chips" id="spyChips">' + chips + '</div>' +
      '<div class="spy-catlabel">فئة الكلمات</div>' +
      '<div class="spy-chips" id="spyCatRow">' + catChips + '</div>' +
      (enough ? '' : '<p class="spy-err">محتاج ' + ar(MIN_PLAYERS) + ' لاعبين على الأقل. لسه ناقص ' + ar(MIN_PLAYERS - roster.length) + '.</p>') +
      '<div class="spy-btnrow">' +
      '<button class="teal" id="spyGo"' + (enough ? '' : ' disabled') + '>يلا نوزّع الكلمات</button>' +
      '<button class="ghost" id="spyCancel">إلغاء</button>' +
      '</div>';

    $('spyAddName').onclick = addName;
    $('spyNameInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') addName(); });
    $('spyUseGame').onclick = useGameNames;
    $('spyCancel').onclick = hide;
    $('spyGo').onclick = startRound;
    Array.prototype.forEach.call(card.querySelectorAll('[data-cat]'), function (b) {
      b.onclick = function () {
        cat = b.getAttribute('data-cat');
        lsSet(LS_CAT, cat);
        beep('add');
        renderSetup();
      };
    });
    Array.prototype.forEach.call(card.querySelectorAll('[data-del]'), function (b) {
      b.onclick = function () {
        roster.splice(Number(b.getAttribute('data-del')), 1);
        lsSet(LS_ROSTER, roster);
        renderSetup();
      };
    });
    setTimeout(function () { var el = $('spyNameInput'); if (el) el.focus(); }, 80);
  }

  function addName() {
    var el = $('spyNameInput');
    if (!el) return;
    var v = (el.value || '').trim().slice(0, 18);
    if (!v) return;
    if (roster.some(function (n) { return n === v; })) { el.value = ''; return; }
    roster.push(v);
    lsSet(LS_ROSTER, roster);
    beep('add');
    renderSetup();
  }

  function useGameNames() {
    var names = appPlayerNames();
    if (!names.length) return;
    roster = names.slice();
    lsSet(LS_ROSTER, roster);
    beep('add');
    renderSetup();
  }

  /* ---------- الجولة ---------- */
  function startRound() {
    if (roster.length < MIN_PLAYERS) return;
    order = roster.slice();
    idx = 0;
    revealed = false;
    var w = nextWord();
    word = w.w;
    wordCat = w.c;
    // الجاسوس مرة واحدة بس، وبنجرب مانكررش نفس الجاسوس من جولة لجولة
    var lastSpy = lsGet(LS_LAST, null);
    var pool = order.filter(function (n) { return n !== lastSpy; });
    if (pool.length < 1) pool = order.slice();
    spyName = pick(pool);
    lsSet(LS_LAST, spyName);
    track('spy/round');
    renderPass();
  }

  function renderPass() {
    stopTimer();
    var card = $('spyCard');
    var name = order[idx];
    card.innerHTML =
      '<div class="spy-tag">🕵️ أنا الجاسوس</div>' +
      '<div class="spy-who">مرّر الموبايل لـ</div>' +
      '<div class="spy-name">' + esc(name) + '</div>' +
      '<p class="hint">محدش يبص معاك. دوس الزرار عشان تشوف كلمتك انت بس.</p>' +
      '<div class="spy-btnrow"><button class="teal" id="spyRevealBtn">أنا ' + esc(name) + '، وريني 👀</button></div>' +
      '<div class="spy-progress">' + ar(idx + 1) + ' من ' + ar(order.length) + '</div>';
    $('spyRevealBtn').onclick = showSecret;
  }

  function showSecret() {
    var card = $('spyCard');
    var name = order[idx];
    var isSpy = name === spyName;
    var last = idx === order.length - 1;
    var body;
    if (isSpy) {
      body =
        '<div class="spy-spy">أنت الجاسوس 🕵️</div>' +
        '<div class="spy-cat">الفئة: ' + esc(wordCat) + '</div>' +
        '<p class="spy-spy-note">مفيش كلمة عندك. اسمع أسئلة الباقي كويس، وحاول تعرف الكلمة من كلامهم، وخلّيهم يشكوا في حد تاني.</p>';
    } else {
      body =
        '<div class="spy-role">كلمتك السرية</div>' +
        '<div class="spy-word">' + esc(word) + '</div>' +
        '<div class="spy-cat">الفئة: ' + esc(wordCat) + '</div>';
    }
    card.innerHTML =
      '<div class="spy-who">' + esc(name) + '</div>' +
      body +
      '<div class="spy-btnrow"><button class="teal" id="spyHideBtn">' +
      (last ? 'تمام، يلا نبدأ الأسئلة ➡️' : 'خبّي ومرّر اللي بعده 👋') +
      '</button></div>' +
      '<div class="spy-progress">' + ar(idx + 1) + ' من ' + ar(order.length) + '</div>';
    beep(isSpy ? 'punish' : 'draw');
    $('spyHideBtn').onclick = function () {
      card.innerHTML = '';          // الكلمة بتتشال من الصفحة قبل ما الموبايل يتعدى
      if (last) { renderRound(); return; }
      idx += 1;
      renderPass();
    };
  }

  function renderRound() {
    revealed = false;
    var card = $('spyCard');
    promptIdx = Math.floor(Math.random() * PROMPTS.length);
    card.innerHTML =
      '<div class="spy-tag">🕵️ أنا الجاسوس</div>' +
      '<h2>اسألوا بعض</h2>' +
      '<p class="hint">دقيقة واحدة. كل واحد يسأل اللي جنبه سؤال عن الكلمة، والجاسوس يحاول يجاوب من غير ما يبان.</p>' +
      '<div class="spy-timer" id="spyTimer">' + ar(ROUND_SECONDS) + '</div>' +
      '<div class="spy-prompt" id="spyPrompt">' + esc(PROMPTS[promptIdx]) + '</div>' +
      '<div class="spy-btnrow">' +
      '<button class="ghost" id="spyNextPrompt">سؤال تاني 🔄</button>' +
      '<button id="spyMore">➕ دقيقة كمان</button>' +
      '</div>' +
      '<div class="spy-btnrow"><button class="teal" id="spyReveal">اكشفوا الجاسوس 👀</button></div>';
    $('spyNextPrompt').onclick = function () {
      promptIdx = (promptIdx + 1) % PROMPTS.length;
      $('spyPrompt').textContent = PROMPTS[promptIdx];
    };
    $('spyMore').onclick = function () { startTimer(ROUND_SECONDS); };
    $('spyReveal').onclick = renderEnd;
    startTimer(ROUND_SECONDS);
  }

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
        beep('bell');
        var el = $('spyPrompt');
        if (el) el.textContent = 'خلص الوقت! كلكم صوتوا مين الجاسوس، وبعدين دوسوا «اكشفوا الجاسوس» 👇';
        return;
      }
      paintTimer();
      if (timeLeft <= 5) beep('tick');
    }, 1000);
  }
  function paintTimer() {
    var el = $('spyTimer');
    if (!el) return;
    el.textContent = ar(timeLeft);
    el.classList.toggle('low', timeLeft <= 10);
  }
  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function renderEnd() {
    stopTimer();
    revealed = true;
    var card = $('spyCard');
    card.innerHTML =
      '<div class="spy-tag">🕵️ أنا الجاسوس</div>' +
      '<h2>الجاسوس كان</h2>' +
      '<div class="spy-name">' + esc(spyName) + '</div>' +
      '<div class="spy-role">الكلمة كانت</div>' +
      '<div class="spy-word">' + esc(word) + '</div>' +
      '<div class="spy-cat">الفئة: ' + esc(wordCat) + '</div>' +
      '<div class="spy-btnrow">' +
      '<button class="teal" id="spyAgain">🔄 جولة تانية</button>' +
      '<button class="ghost" id="spyChange">غيّر اللاعبين</button>' +
      '<button class="ghost" id="spyClose">اقفل</button>' +
      '</div>';
    beep('fanfare');
    try { if (typeof confetti === 'function') confetti(card, 18); } catch (e) {}
    $('spyAgain').onclick = startRound;
    $('spyChange').onclick = renderSetup;
    $('spyClose').onclick = hide;
  }

  /* ---------- تشغيل ---------- */
  function boot() {
    style();
    buildSection();
    buildOverlay();
    // اللعبة بقت نسخة ١٢ بوجود وضع الجاسوس
    try {
      var tag = document.getElementById('buildTag');
      if (tag && tag.textContent.indexOf('نسخة ١١') === 0) {
        tag.textContent = 'نسخة ١٢ (لازم كل اللاعبين على نفس النسخة)';
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
