/* ============================================================
   «٦٠ ثانية» — وضع «سكرو»
   ملف مستقل زي وضع الجاسوس ووضع مين القاتل: بيضيف قسم في الصفحة
   وأوفرلاي كامل، من غير ما يلمس كود اللعبة الأصلي.
   ============================================================ */
(function () {
  'use strict';
  if (window.__screw60Loaded) return;
  window.__screw60Loaded = true;
  /* ===== ENGINE START ===== */
  /* محرك اللعبة: منطق سكرو بس، من غير أي لمس للصفحة.
     ده اللي بيتست في الهارنس (build/test-engine.js). */

  var COMMANDS = ['seeOwn', 'seeOther', 'swap', 'give', 'all', 'basra', 'seeswap', 'wild'];

  var AR_D = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function arNum(n) {
    var s = String(n), out = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      out += (ch >= '0' && ch <= '9') ? AR_D[+ch] : ch;
    }
    return out;
  }
  function cardLabel(c) {
    switch (c.k) {
      case 'num': return arNum(c.v);
      case 'seeOwn': return arNum(c.v);
      case 'seeOther': return arNum(c.v);
      case 'swap': return 'خد وهات';
      case 'give': return 'خد بس';
      case 'all': return 'كعب داير';
      case 'basra': return 'البصرة';
      case 'seeswap': return 'شوف وبدّل';
      case 'wild': return 'على كيفك';
      case 'plus20': return '+٢٠';
      case 'minus1': return '-١';
      case 'redscrew': return 'سكرو أحمر';
      case 'greenscrew': return 'سكرو أخضر';
    }
    return '?';
  }
  function cardSub(c) {
    switch (c.k) {
      case 'seeOwn': return 'بص على كارت من عندك';
      case 'seeOther': return 'بص على كارت عند حد';
      case 'swap': return 'بدّل كارت عمياني';
      case 'give': return 'ادي كارت لحد';
      case 'all': return 'شوف كارت من كل لاعب';
      case 'basra': return 'ارمي كارت من عندك';
      case 'seeswap': return 'شوف وبعدين بدّل';
      case 'wild': return 'اختار أي أمر';
      case 'plus20': return 'لازم تتخلص منه';
      case 'minus1': return 'احتفظ بيه';
      case 'redscrew': return '٢٥ نقطة';
      case 'greenscrew': return 'صفر نقطة';
      default: return 'نقطة';
    }
  }
  function cardPts(c) {
    if (c.k === 'num') return c.v;
    if (c.k === 'plus20') return 20;
    if (c.k === 'minus1') return -1;
    if (c.k === 'redscrew') return 25;
    return 0;
  }
  function isCommand(c) { return COMMANDS.indexOf(c.k) >= 0; }
  function matchKey(c) {
    if (c.k === 'num' || c.k === 'seeOwn' || c.k === 'seeOther') return 'v' + c.v;
    return c.k;
  }

  /* الكوتشة: ٦٠ كارت زي العلبة المصرية */
  function buildDeck() {
    var d = [];
    function add(k, v, n) { for (var i = 0; i < n; i++) d.push({ k: k, v: v }); }
    add('num', 1, 5); add('num', 2, 4); add('num', 3, 4);
    add('num', 4, 4); add('num', 5, 5); add('num', 6, 5);
    add('seeOwn', 7, 2); add('seeOwn', 8, 2);
    add('seeOther', 9, 2); add('seeOther', 10, 2);
    add('swap', 0, 4); add('give', 0, 3); add('all', 0, 3); add('basra', 0, 3);
    add('seeswap', 0, 2); add('wild', 0, 2);
    add('plus20', 0, 3); add('minus1', 0, 3);
    add('redscrew', 0, 1); add('greenscrew', 0, 1);
    return d;
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function newGame(names, target) {
    return {
      players: names.slice(),
      target: target || 50,
      scores: names.map(function () { return 0; }),
      round: 0,
      phase: 'idle',
      hands: [],
      deck: [],
      discard: [],
      drawn: null,
      turn: 0,
      caller: null,
      peeked: [],
      lastResult: null
    };
  }

  function startRound(g) {
    g.round += 1;
    g.deck = shuffle(buildDeck());
    g.discard = [];
    g.drawn = null;
    g.caller = null;
    g.phase = 'playing';
    g.lastResult = null;
    g.peeked = g.players.map(function () { return false; });
    g.hands = g.players.map(function () { return { cards: [], known: [] }; });
    for (var i = 0; i < 4; i++) {
      for (var p = 0; p < g.players.length; p++) {
        g.hands[p].cards.push(g.deck.pop());
        g.hands[p].known.push(false);
      }
    }
    g.discard.push(g.deck.pop());
    g.turn = 0;
    return g;
  }

  function topDiscard(g) { return g.discard.length ? g.discard[g.discard.length - 1] : null; }
  function handOf(g, pi) { return g.hands[pi]; }
  function handPts(h) {
    var s = 0;
    for (var i = 0; i < h.cards.length; i++) s += cardPts(h.cards[i]);
    return s;
  }
  function canMatch(g, slot) {
    var t = topDiscard(g);
    var h = g.hands[g.turn];
    if (!t || !h || !h.cards[slot]) return false;
    return matchKey(h.cards[slot]) === matchKey(t);
  }
  function reshuffle(g) {
    if (g.discard.length <= 1) return;
    var top = g.discard.pop();
    g.deck = shuffle(g.discard);
    g.discard = [top];
  }
  function draw(g) {
    if (g.drawn) return g.drawn;
    if (!g.deck.length) reshuffle(g);
    g.drawn = g.deck.pop() || null;
    return g.drawn;
  }
  function placeDrawn(g, slot) {
    var h = g.hands[g.turn];
    if (!g.drawn || !h || slot < 0 || slot >= h.cards.length) return false;
    var old = h.cards[slot];
    h.cards[slot] = g.drawn;
    h.known[slot] = true;
    g.drawn = null;
    if (old) g.discard.push(old);
    return true;
  }
  function discardDrawn(g) {
    if (!g.drawn) return false;
    g.discard.push(g.drawn);
    g.drawn = null;
    return true;
  }
  function discardMatch(g, slot) {
    if (!canMatch(g, slot)) return false;
    var h = g.hands[g.turn];
    var c = h.cards.splice(slot, 1)[0];
    h.known.splice(slot, 1);
    g.discard.push(c);
    return true;
  }
  function playCommand(g, slot) {
    var h = g.hands[g.turn];
    var c = h && h.cards[slot];
    if (!c || !isCommand(c)) return null;
    h.cards.splice(slot, 1);
    h.known.splice(slot, 1);
    g.discard.push(c);
    return c;
  }
  function peekOwn(g, pi, slot) {
    var h = g.hands[pi];
    if (!h || !h.cards[slot]) return null;
    h.known[slot] = true;
    return h.cards[slot];
  }
  function peekStart(g, pi) {
    var h = g.hands[pi];
    if (!h) return [];
    var out = [];
    for (var i = Math.max(0, h.cards.length - 2); i < h.cards.length; i++) {
      h.known[i] = true;
      out.push(h.cards[i]);
    }
    g.peeked[pi] = true;
    return out;
  }
  function swapCards(g, pi, si, pj, sj) {
    var a = g.hands[pi], b = g.hands[pj];
    if (!a || !b || !a.cards[si] || !b.cards[sj]) return false;
    var ca = a.cards[si], cb = b.cards[sj];
    a.cards[si] = cb;
    b.cards[sj] = ca;
    a.known[si] = false;
    b.known[sj] = false;
    return true;
  }
  function giveCard(g, pi, si, pj) {
    var a = g.hands[pi], b = g.hands[pj];
    if (!a || !b || !a.cards[si]) return false;
    var c = a.cards.splice(si, 1)[0];
    a.known.splice(si, 1);
    b.cards.push(c);
    b.known.push(false);
    return true;
  }
  function takeCard(g, pi, si, pj) {
    /* بياخد كارت من لاعب من غير ما يدي حاجة */
    return giveCard(g, pi, si, pj);
  }
  function removeOwn(g, pi, si) {
    var a = g.hands[pi];
    if (!a || !a.cards[si]) return false;
    var c = a.cards.splice(si, 1)[0];
    a.known.splice(si, 1);
    g.discard.push(c);
    return true;
  }
  function callScrew(g) {
    if (g.caller === null) g.caller = g.turn;
    return g.caller;
  }
  function endTurn(g) {
    g.drawn = null;
    g.turn = (g.turn + 1) % g.players.length;
    if (g.caller !== null && g.turn === g.caller) return reveal(g);
    return null;
  }
  function reveal(g) {
    if (g.phase !== 'playing' && g.lastResult) return g.lastResult;
    var n = g.players.length;
    var totals = [], added = [], best = Infinity;
    for (var i = 0; i < n; i++) {
      totals.push(handPts(g.hands[i]));
      if (totals[i] < best) best = totals[i];
    }
    for (i = 0; i < n; i++) {
      var add = totals[i];
      if (totals[i] === best) add = 0;
      if (g.caller === i && totals[i] !== best) add = totals[i] * 2;
      added.push(add);
      g.scores[i] += add;
    }
    var over = false, loser = -1;
    for (i = 0; i < n; i++) {
      if (g.scores[i] >= g.target) {
        over = true;
        if (loser < 0 || g.scores[i] > g.scores[loser]) loser = i;
      }
    }
    g.phase = over ? 'over' : 'revealed';
    g.lastResult = { totals: totals, added: added, winner: best, caller: g.caller, over: over, loser: loser };
    return g.lastResult;
  }
  /* ===== ENGINE END ===== */

  /* ===== UI ===== */
  function $(id) { return document.getElementById(id); }
  var AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function ar(n) {
    var s = String(n), out = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (ch >= '0' && ch <= '9') out += AR_DIGITS[+ch];
      else if (ch === '-') out += '−';
      else out += ch;
    }
    return out;
  }
  function beep(name) { try { if (typeof sfx === 'function') sfx(name); } catch (e) {} }
  function track(path) { try { if (typeof gcEvent === 'function') gcEvent(path); } catch (e) {} }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lsGet(k, fb) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- ستايل ---------- */
  function style() {
    if ($('screwStyle')) return;
    var st = document.createElement('style');
    st.id = 'screwStyle';
    st.textContent = [
      '.sc-card { max-width: 430px; padding: 14px 12px 16px; max-height: 94vh; overflow-y: auto; }',
      '.sc-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }',
      '.sc-tag { display: inline-block; background: var(--bg); border: 1px solid var(--line); color: var(--ink2); border-radius: 20px; padding: 4px 12px; font-size: 12px; }',
      '.sc-turn { font-size: 12px; color: var(--ink2); }',
      '.sc-h { font-size: 20px; font-weight: 800; margin: 4px 0 8px; }',
      '.sc-p { font-size: 14px; line-height: 1.9; color: var(--ink2); text-align: right; }',
      '.sc-table { display: flex; gap: 8px; justify-content: center; align-items: stretch; margin: 10px 0 6px; }',
      '.sc-pile { flex: 1 1 0; border: 1px solid var(--line); border-radius: 14px; background: var(--bg); padding: 8px 6px; text-align: center; cursor: pointer; min-height: 96px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }',
      '.sc-pile .lbl { font-size: 11px; color: var(--ink2); }',
      '.sc-hand { display: flex; gap: 6px; justify-content: center; margin: 8px 0 4px; }',
      '.sc-hand .sc-slot { flex: 1 1 0; max-width: 92px; }',
      '.sc-hand.compact { gap: 4px; }',
      '.sc-hand.compact .sc-slot { max-width: 66px; }',
      '.sc-c.small { min-height: 58px; }',
      '.sc-c { position: relative; border-radius: 12px; border: 2px solid var(--line); background: var(--card); padding: 8px 4px 6px; text-align: center; min-height: 92px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; cursor: pointer; user-select: none; }',
      '.sc-c .v { font-size: 26px; font-weight: 800; line-height: 1.05; }',
      '.sc-c .l { font-size: 11px; font-weight: 700; line-height: 1.2; }',
      '.sc-c .s { font-size: 9px; color: var(--ink2); line-height: 1.2; }',
      '.sc-c.cmd { border-color: var(--teal); background: rgba(115,168,154,.10); }',
      '.sc-c.cmd .v { font-size: 20px; color: var(--teal-dark); }',
      '.sc-c.bad { border-color: var(--red); background: rgba(237,49,62,.08); }',
      '.sc-c.bad .v { color: var(--red); }',
      '.sc-c.good { border-color: var(--teal-dark); background: rgba(115,168,154,.16); }',
      '.sc-c.back { background: repeating-linear-gradient(45deg, var(--bg), var(--bg) 6px, var(--line) 6px, var(--line) 12px); border-style: dashed; }',
      '.sc-c.back .v { font-size: 26px; color: var(--ink2); opacity: .5; }',
      '.sc-c.dim { opacity: .45; }',
      '.sc-c.sel { border-color: var(--red); box-shadow: 0 0 0 3px rgba(237,49,62,.2); }',
      '.sc-c.match { box-shadow: 0 0 0 3px rgba(115,168,154,.35); }',
      '.sc-c .badge { position: absolute; top: -6px; left: -6px; background: var(--ink); color: #fff; font-size: 9px; border-radius: 10px; padding: 1px 5px; }',
      '.sc-c.small { min-height: 64px; padding: 5px 3px; }',
      '.sc-c.small .v { font-size: 17px; }',
      '.sc-c.small .l { font-size: 9px; }',
      '.sc-c.small .s { font-size: 8px; }',
      '.sc-pile .sc-c { width: 76px; min-height: 108px; flex: 0 0 auto; }',
      '.sc-pile .sc-c .v { font-size: 22px; }',
      '.sc-row { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 10px 0 4px; }',
      '.sc-row button { flex: 1 1 auto; }',
      '.sc-mini { font-size: 13px; min-height: 38px; padding: 6px 10px; }',
      '.sc-note { font-size: 12px; line-height: 1.8; color: var(--ink2); margin-top: 8px; text-align: right; }',
      '.sc-score { display: flex; flex-direction: column; gap: 6px; margin: 10px 0; }',
      '.sc-prow { display: flex; align-items: center; gap: 8px; border: 1px solid var(--line); border-radius: 12px; padding: 6px 10px; text-align: right; font-size: 14px; }',
      '.sc-prow.win { border-color: var(--teal-dark); background: rgba(115,168,154,.12); }',
      '.sc-prow.lose { border-color: var(--red); background: rgba(237,49,62,.08); }',
      '.sc-prow .nm { flex: 1 1 auto; font-weight: 700; }',
      '.sc-prow .pt { font-size: 13px; color: var(--ink2); }',
      '.sc-prow .tt { font-size: 13px; font-weight: 700; min-width: 34px; text-align: left; }',
      '.sc-players { display: flex; flex-direction: column; gap: 6px; margin: 8px 0; }',
      '.sc-pl { display: flex; align-items: center; gap: 8px; border: 1px solid var(--line); border-radius: 12px; padding: 8px 10px; }',
      '.sc-pl .nm { flex: 1 1 auto; text-align: right; font-weight: 700; }',
      '.sc-pl .rm { min-height: 32px; padding: 2px 10px; font-size: 13px; }',
      '.sc-inputrow { display: flex; gap: 8px; align-items: center; margin: 8px 0; }',
      '.sc-inputrow input { flex: 1 1 auto; margin: 0; }',
      '.sc-rules { text-align: right; font-size: 13.5px; line-height: 1.95; color: var(--ink); }',
      '.sc-rules b { color: var(--teal-dark); }',
      '.sc-rules ul { padding-right: 18px; margin: 6px 0; }',
      '.sc-rules li { margin: 3px 0; }',
      '.sc-veil { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 120; display: flex; align-items: center; justify-content: center; padding: 16px; }',
      '.sc-veil .sc-card { background: var(--card); border-radius: 20px; width: 100%; }',
      '.sc-big { font-size: 34px; font-weight: 800; margin: 6px 0; }',
      '.sc-flash { font-size: 13px; color: var(--teal-dark); font-weight: 700; }',
      '.sc-warn { font-size: 13px; color: var(--red); font-weight: 700; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ---------- القسم في الصفحة ---------- */
  function buildSection() {
    if ($('screwSection')) return;
    var anchor = $('killerSection');
    if (!anchor) anchor = $('spySection');
    if (!anchor) {
      var catRow = $('catRow');
      anchor = catRow && catRow.closest ? catRow.closest('section') : null;
    }
    if (!anchor || !anchor.parentNode) return;
    var sec = document.createElement('section');
    sec.id = 'screwSection';
    sec.innerHTML =
      '<h2>🎴 سكرو</h2>' +
      '<p class="hint">لعبة الورق المصرية اللي الكل بيلعبها: ٤ كروت قدام كل واحد، تشوف اتنين بس، وتسحب وتبدّل لحد ما مجموعك يبقى الأقل وتصيح «سكرو». موبايل واحد بيتعدى بينكم، من ٢ لـ ٦ لاعبين.</p>' +
      '<div class="row"><button class="teal" id="scOpenBtn">🎴 افتحوا الطرابيزة</button>' +
      '<button class="ghost" id="scRulesBtn">📖 القواعد</button></div>' +
      '<p class="hint" id="scMiniNote">جولات متسلسلة، وأول واحد يوصل الهدف هو «السكرو» اللي خسر.</p>';
    anchor.insertAdjacentElement('afterend', sec);
    $('scOpenBtn').onclick = function () { track('screw/open'); open(); };
    $('scRulesBtn').onclick = function () { track('screw/rules'); open(); renderRules(); };
  }

  /* ---------- حالة الواجهة ---------- */
  var g = null;
  var S = { names: [], target: 50, effect: null, picked: null, card: null };

  function buildOverlay() {
    if ($('scView')) return;
    var ov = document.createElement('div');
    ov.className = 'overlay';
    ov.id = 'scView';
    ov.style.display = 'none';
    ov.innerHTML = '<div class="overlay-card sc-card" id="scCard"></div>';
    document.body.appendChild(ov);
  }
  function show() { var ov = $('scView'); if (ov) ov.style.display = 'flex'; }
  function hide() { var ov = $('scView'); if (ov) ov.style.display = 'none'; var c = $('scCard'); if (c) c.innerHTML = ''; g = null; S = { names: [], target: 50, effect: null, picked: null, card: null }; }
  function open() { style(); buildOverlay(); show(); renderIntro(); }
  function closeBtn(id) { return '<button class="ghost sc-mini" id="' + id + '">اقفل</button>'; }
  function head(right) {
    return '<div class="sc-top"><span class="sc-tag">🎴 سكرو</span><span class="sc-turn">' + (right || '') + '</span></div>';
  }

  /* ---------- كارت ---------- */
  function cardHTML(c, extra, badge) {
    var cls = 'sc-c';
    if (isCommand(c)) cls += ' cmd';
    else if (c.k === 'plus20' || c.k === 'redscrew') cls += ' bad';
    else if (c.k === 'minus1' || c.k === 'greenscrew') cls += ' good';
    var label = cardLabel(c);
    var isTxt = label.length > 3;
    if (isTxt) cls += ' txt';
    if (extra) cls += ' ' + extra;
    var pts = cardPts(c);
    var ptsTxt = c.k === 'num' ? 'نقطة' : (pts > 0 ? ar(pts) + ' نقطة' : (pts < 0 ? 'ناقص نقطة' : 'صفر نقطة'));
    var ltr = (c.k === 'plus20' || c.k === 'minus1') ? ' dir="ltr"' : '';
    var valBadge = badge;
    if (!valBadge && c.k !== 'num') valBadge = pts === 0 ? '٠' : (pts < 0 ? '-١' : ar(pts));
    return '<div class="' + cls + '">' +
      (valBadge ? '<span class="badge">' + esc(valBadge) + '</span>' : '') +
      '<span class="v"' + ltr + '>' + esc(label) + '</span>' +
      '<span class="s">' + esc(ptsTxt) + '</span>' +
      '</div>';
  }
  function backHTML(extra, badge) {
    return '<div class="sc-c back ' + (extra || '') + '">' +
      (badge ? '<span class="badge">' + esc(badge) + '</span>' : '') +
      '<span class="v">؟</span></div>';
  }
  function slotHTML(pi, i, extra, badge) {
    var h = g.hands[pi];
    var known = h.known[i];
    return '<div class="sc-slot" data-p="' + pi + '" data-i="' + i + '">' +
      (known ? cardHTML(h.cards[i], extra, badge) : backHTML(extra, badge)) + '</div>';
  }

  /* ---------- البداية ---------- */
  function renderIntro() {
    var card = $('scCard');
    card.innerHTML =
      head('') +
      '<div class="sc-h">🎴 سكرو</div>' +
      '<p class="sc-p">٤ كروت قدام كل واحد، بتشوف اتنين بس. في دورك اسحب كارت وبدّله بحاجة من كروتك، أو ارمي كارت زي اللي على الأرض، أو استخدم كارت أمر. ولما تحس إن مجموعك الأقل، صيح «سكرو».</p>' +
      '<p class="sc-p" style="margin-top:8px">موبايل واحد بيتعدى بينكم. من ٢ لـ ٦ لاعبين.</p>' +
      '<div class="sc-row"><button class="teal" id="scStart">▶️ ابدأ لعبة</button></div>' +
      '<div class="sc-row"><button class="ghost" id="scRules">📖 القواعد</button>' + closeBtn('scClose0') + '</div>';
    $('scStart').onclick = renderSetup;
    $('scRules').onclick = renderRules;
    $('scClose0').onclick = hide;
  }

  /* ---------- الأسماء ---------- */
  function renderSetup() {
    var card = $('scCard');
    card.innerHTML =
      head('') +
      '<div class="sc-h">مين اللي قاعد؟</div>' +
      '<p class="sc-p">اكتب اسم كل واحد ودوس «ضيف». من ٢ لـ ٦ لاعبين.</p>' +
      '<div class="sc-inputrow"><input type="text" id="scName" placeholder="اسم اللاعب" maxlength="14">' +
      '<button class="teal sc-mini" id="scAdd">➕</button></div>' +
      '<div class="sc-players" id="scPlList"></div>' +
      '<p class="sc-note">الهدف: أول واحد يوصل <b id="scTgtTxt">٥٠</b> نقطة يبقى هو «السكرو» ويخسر.</p>' +
      '<div class="sc-row">' +
      '<button class="ghost sc-mini" id="scTgt50">٥٠</button>' +
      '<button class="ghost sc-mini" id="scTgt100">١٠٠</button></div>' +
      '<div class="sc-row"><button class="teal" id="scGo">🎴 ابدأ</button><button class="ghost" id="scBack">رجوع</button></div>';
    paintPlayers();
    $('scAdd').onclick = addName;
    $('scName').onkeydown = function (e) { if (e.key === 'Enter') addName(); };
    $('scTgt50').onclick = function () { S.target = 50; paintPlayers(); };
    $('scTgt100').onclick = function () { S.target = 100; paintPlayers(); };
    $('scGo').onclick = startGame;
    $('scBack').onclick = renderIntro;
    try { $('scName').focus(); } catch (e) {}
  }
  function addName() {
    var el = $('scName');
    if (!el) return;
    var v = (el.value || '').trim();
    if (!v) return;
    if (S.names.length >= 6) return;
    S.names.push(v.slice(0, 14));
    el.value = '';
    paintPlayers();
    beep('draw');
  }
  function paintPlayers() {
    var list = $('scPlList');
    if (!list) return;
    list.innerHTML = S.names.length ? S.names.map(function (n, i) {
      return '<div class="sc-pl"><span class="nm">' + esc(n) + '</span>' +
        '<button class="ghost rm" data-rm="' + i + '">✖️</button></div>';
    }).join('') : '<p class="sc-note">لسه مفيش حد. اكتب اسم وابدأ.</p>';
    Array.prototype.forEach.call(list.querySelectorAll('[data-rm]'), function (b) {
      b.onclick = function () { S.names.splice(+b.getAttribute('data-rm'), 1); paintPlayers(); };
    });
    if ($('scTgtTxt')) $('scTgtTxt').textContent = ar(S.target);
    if ($('scTgt50')) $('scTgt50').className = 'ghost sc-mini' + (S.target === 50 ? ' selected' : '');
    if ($('scTgt100')) $('scTgt100').className = 'ghost sc-mini' + (S.target === 100 ? ' selected' : '');
    if ($('scGo')) $('scGo').disabled = S.names.length < 2;
  }

  /* ---------- القواعد ---------- */
  function renderRules() {
    var card = $('scCard');
    card.innerHTML =
      head('') +
      '<div class="sc-h">📖 قواعد سكرو</div>' +
      '<div class="sc-rules">' +
      '<b>الهدف:</b> تخلص من الكروت التقيلة. اللي مجموع كروته أقل في آخر الجولة ياخد صفر، والباقي بياخدوا مجموع كروتهم. أول واحد يوصل الهدف (٥٠ أو ١٠٠) يبقى هو «السكرو» ويخسر.' +
      '<ul>' +
      '<li>كل لاعب بياخد ٤ كروت مقلوبة، وبيشوف <b>الكارتين اللي تحت بس</b>.</li>' +
      '<li>في دورك: <b>اسحب كارت</b> من الكومة وشوفه لوحدك، وبعدها يا تحطه مكان كارت من كروتك (والكارت القديم يروح الأرض)، يا ترميه.</li>' +
      '<li>أو <b>ارمي كارت من كروتك لو قيمته زي اللي على الأرض</b>.</li>' +
      '<li>أو <b>استخدم كارت أمر</b> من كروتك.</li>' +
      '<li><b>«سكرو»:</b> لما تحس إن مجموعك الأقل. الجولة بتكمل لحد ما الدور يرجعلك، وبعدها بنكشف الورق. لو طلعت مش الأقل، نقطك بتتضاعف.</li>' +
      '</ul>' +
      '<b>الأوامر:</b>' +
      '<ul>' +
      '<li><b>٧ و ٨:</b> تشوف كارت من عندك.</li>' +
      '<li><b>٩ و ١٠:</b> تشوف كارت عند أي لاعب.</li>' +
      '<li><b>خد وهات:</b> تبديل كارت مع لاعب من غير ما حد يشوف.</li>' +
      '<li><b>خد بس:</b> تدي كارت لحد من غير ما تاخد حاجة.</li>' +
      '<li><b>كعب داير:</b> تشوف كارت من كل لاعب.</li>' +
      '<li><b>البصرة:</b> ترمي أي كارت من عندك.</li>' +
      '<li><b>شوف وبدّل:</b> تشوف كارت عند حد، ولو عجبك تبدله بحاجة من عندك.</li>' +
      '<li><b>على كيفك:</b> تنفّذ أي أمر من اللي فوق.</li>' +
      '</ul>' +
      '<b>كروت النقط:</b> الأرقام ١-٦ بقيمتها، <b>+٢٠</b> = ٢٠، <b>سكرو أحمر</b> = ٢٥، <b>سكرو أخضر</b> = ٠، <b>−١</b> = ناقص نقطة، وكروت الأوامر = ٠.' +
      '<br><span style="color:var(--ink2);font-size:12.5px">الكوتشة ٦٠ كارت. ده مود كلاسيك (من غير كارت الحرامي والبينج بونج).</span>' +
      '</div>' +
      '<div class="sc-row"><button class="teal" id="scRulesBack">تمام</button></div>';
    $('scRulesBack').onclick = function () { if (g && g.phase === 'playing') renderPass(); else if (g) renderTurn(); else renderIntro(); };
  }

  /* ---------- تشغيل الجولة ---------- */
  function startGame() {
    if (S.names.length < 2) return;
    g = newGame(S.names, S.target);
    startRound(g);
    track('screw/start');
    beep('answer');
    renderPass();
  }

  /* شاشة التسليم */
  function renderPass() {
    var p = g.players[g.turn];
    var card = $('scCard');
    var last = g.lastResult;
    card.innerHTML =
      head('جولة ' + ar(g.round)) +
      '<div class="sc-h">دور ' + esc(p) + '</div>' +
      '<p class="sc-p">سلّم الموبايل لـ <b>' + esc(p) + '</b>، وخلّي الباقي يبص بعيد. الشاشة الجاية فيها ورقك إنت بس.</p>' +
      (g.peeked[g.turn] ? '' : '<p class="sc-p" style="margin-top:8px">دي أول لفة في الجولة، فهتشوف <b>كارتينك اللي تحت</b>.</p>') +
      (g.caller !== null ? '<p class="sc-warn" style="margin-top:10px">🔴 ' + esc(g.players[g.caller]) + ' قال سكرو! الجولة بتخلص بعد دورك ده.</p>' : '') +
      '<div class="sc-row"><button class="teal" id="scReady">أنا ' + esc(p) + '، ابدأ</button></div>' +
      '<div class="sc-row"><button class="ghost sc-mini" id="scScores">📊 النقط</button></div>';
    $('scReady').onclick = function () {
      if (!g.peeked[g.turn]) renderPeek(); else renderTurn();
    };
    $('scScores').onclick = renderScores;
    beep('draw');
  }

  /* شوف كارتينك */
  function renderPeek() {
    var pi = g.turn;
    var h = g.hands[pi];
    var cards = peekStart(g, pi);
    var card = $('scCard');
    card.innerHTML =
      head(esc(g.players[pi])) +
      '<div class="sc-h">كارتينك اللي تحت 👀</div>' +
      '<div class="sc-hand">' + cards.map(function (c) { return '<div class="sc-slot">' + cardHTML(c) + '</div>'; }).join('') + '</div>' +
      '<p class="sc-note">الكروت اللي شفتها هتفضل ظاهرة في دورك إنت بس. اللي مش شايفه بيفضل مقفول لحد ما تستخدم ٧ أو ٨.</p>' +
      '<div class="sc-row"><button class="teal" id="scPeekOk">تمام، ابدأ دوري</button></div>';
    $('scPeekOk').onclick = function () { renderTurn(); };
    beep('draw');
  }

  /* ---------- الطرابيزة ---------- */
  function renderTurn(msg) {
    if (!g || g.phase !== 'playing') return;
    var pi = g.turn;
    var h = g.hands[pi];
    var t = topDiscard(g);
    var card = $('scCard');
    var matchSlots = [];
    for (var i = 0; i < h.cards.length; i++) if (h.known[i] && canMatch(g, i)) matchSlots.push(i);

    var handHTML = h.cards.map(function (c, i) {
      var cls = h.known[i] ? (matchSlots.indexOf(i) >= 0 ? 'match' : '') : '';
      return slotHTML(pi, i, cls, '');
    }).join('');

    card.innerHTML =
      head('جولة ' + ar(g.round) + ' • ' + esc(g.players[pi])) +
      '<div class="sc-h">دورك يا ' + esc(g.players[pi]) + '</div>' +
      '<div class="sc-table">' +
      '<div class="sc-pile" id="scPile">' + (t ? cardHTML(t) : '<span class="lbl">الأرض فاضية</span>') +
      '<span class="lbl">اللي على الأرض</span></div>' +
      '<div class="sc-pile" id="scDeck">' +
      (g.drawn ? cardHTML(g.drawn) : '<div class="sc-c back"><span class="v">؟</span></div>') +
      '<span class="lbl">' + (g.drawn ? 'الكارت اللي سحبته' : 'الكومة: ' + ar(g.deck.length) + ' — دوس اسحب') + '</span></div>' +
      '</div>' +
      '<div class="sc-hand">' + handHTML + '</div>' +
      '<p class="sc-note">كروتك (' + ar(h.cards.length) + '). دوس على أي كارت عشان تستخدمه' + (matchSlots.length ? ' — اللي عليه إطار أخضر زي اللي على الأرض' : '') + '.</p>' +
      (h.cards.length === 0 ? '<p class="sc-flash">كروتك خلصت — مجموعك صفر. دوس «سكرو!» واكسب الجولة.</p>' : '') +
      (!g.deck.length && !g.drawn ? '<p class="sc-warn">الكومة خلصت. ارمي كارت مطابق أو قول سكرو.</p>' : '') +
      (msg ? '<p class="sc-flash">' + esc(msg) + '</p>' : '') +
      '<div class="sc-row">' +
      '<button class="teal" id="scDraw"' + (g.drawn ? ' disabled' : '') + '>🃏 اسحب كارت</button>' +
      (g.drawn ? '<button class="primary" id="scThrowDrawn">ارميه</button>' : '') +
      '</div>' +
      '<div class="sc-row">' +
      '<button class="ghost sc-mini" id="scScrewCall"' + (g.caller !== null ? ' disabled' : '') + '>🔴 سكرو!</button>' +
      '<button class="ghost sc-mini" id="scScores2">📊 النقط</button>' +
      '<button class="ghost sc-mini" id="scPassTurn">⏭️ فوت دوري</button>' +
      '</div>';

    if ($('scDraw')) $('scDraw').onclick = function () { draw(g); beep('draw'); renderTurn(); };
    if ($('scThrowDrawn')) $('scThrowDrawn').onclick = function () { discardDrawn(g); beep('draw'); afterAction(); };
    if ($('scPile')) $('scPile').onclick = function () {
      if (!t) return;
      renderTurn('اللي على الأرض قيمته ' + cardLabel(t) + ' — لو معاك كارت بنفس القيمة دوس عليه وهو هيترمي.');
    };
    if ($('scDeck')) $('scDeck').onclick = function () { if (!g.drawn) { draw(g); beep('draw'); renderTurn(); } };
    Array.prototype.forEach.call(card.querySelectorAll('.sc-slot'), function (el) {
      el.onclick = function () {
        var i = +el.getAttribute('data-i');
        var p = +el.getAttribute('data-p');
        if (p !== g.turn) return;
        onTapOwn(i);
      };
    });
    if ($('scScrewCall')) $('scScrewCall').onclick = confirmScrew;
    if ($('scScores2')) $('scScores2').onclick = renderScores;
    if ($('scPassTurn')) $('scPassTurn').onclick = function () { afterAction(true); };
  }

  function onTapOwn(i) {
    var pi = g.turn;
    var h = g.hands[pi];
    var c = h.cards[i];
    if (!h.known[i]) {
      renderTurn('الكارت ده مش شايفه. تقدر تشوفه بكارت ٧ أو ٨.');
      return;
    }
    if (g.drawn) {
      // بدّل الكارت اللي سحبته بالمكان ده
      placeDrawn(g, i);
      beep('answer');
      afterAction();
      return;
    }
    var opts = [];
    if (canMatch(g, i)) opts.push({ t: '🃏 ارميه على الأرض', go: function () { discardMatch(g, i); beep('draw'); afterAction(); } });
    if (isCommand(c)) opts.push({ t: '⚡ استخدمه: ' + cardSub(c), go: function () { useCommand(i); } });
    opts.push({ t: '✖️ سيبه', go: function () { renderTurn(); } });
    renderSheet('كارت ' + cardLabel(c), cardHTML(c), opts);
  }

  function renderSheet(title, cardH, opts) {
    var card = $('scCard');
    card.innerHTML =
      head(esc(g.players[g.turn])) +
      '<div class="sc-h">' + esc(title) + '</div>' +
      '<div class="sc-hand"><div class="sc-slot">' + cardH + '</div></div>' +
      '<div class="sc-row" id="scSheetBtns"></div>';
    var box = $('scSheetBtns');
    opts.forEach(function (o) {
      var b = document.createElement('button');
      b.className = o.ghost ? 'ghost sc-mini' : 'teal';
      b.textContent = o.t;
      b.onclick = o.go;
      box.appendChild(b);
    });
  }

  function confirmScrew() {
    var card = $('scCard');
    var p = g.players[g.turn];
    card.innerHTML =
      head(esc(p)) +
      '<div class="sc-h">🔴 هتقول سكرو؟</div>' +
      '<p class="sc-p">لو مجموعك أقل واحد، بتاخد صفر والباقي بياخدوا نقطهم. لو طلعت مش الأقل، <b>نقطك بتتضاعف</b>.</p>' +
      '<p class="sc-p" style="margin-top:8px">الجولة هتكمل لحد ما الدور يرجعلك تاني، وبعدها بنكشف الورق.</p>' +
      '<div class="sc-row"><button class="primary" id="scYes">🔴 سكرو!</button><button class="ghost" id="scNo">رجوع</button></div>';
    $('scYes').onclick = function () {
      callScrew(g);
      beep('punish');
      track('screw/call');
      afterAction();
    };
    $('scNo').onclick = function () { renderTurn(); };
  }

  function afterAction(skip) {
    var res = endTurn(g);
    if (res) { renderReveal(); return; }
    renderPass();
  }

  /* ---------- الأوامر ---------- */
  function useCommand(slot) {
    var c = playCommand(g, slot);
    if (!c) { renderTurn('الكارت ده مش أمر.'); return; }
    beep('answer');
    track('screw/cmd/' + c.k);
    routeEffect(c.k);
  }
  function routeEffect(kind) {
    if (kind === 'seeOwn') return effSeeOwn();
    if (kind === 'seeOther') return effSeeOther();
    if (kind === 'swap') return effSwap();
    if (kind === 'give') return effGive();
    if (kind === 'all') return effAll();
    if (kind === 'basra') return effBasra();
    if (kind === 'seeswap') return effSeeSwap();
    if (kind === 'wild') return effWild();
    afterAction();
  }
  function renderPick(title, hint, opts, backFn) {
    var card = $('scCard');
    card.innerHTML =
      head(esc(g.players[g.turn])) +
      '<div class="sc-h">' + esc(title) + '</div>' +
      (hint ? '<p class="sc-p">' + esc(hint) + '</p>' : '') +
      '<div class="sc-row" id="scPickBtns"></div>' +
      '<div class="sc-row"><button class="ghost sc-mini" id="scPickBack">رجوع</button></div>';
    var box = $('scPickBtns');
    opts.forEach(function (o) {
      var b = document.createElement('button');
      b.className = o.primary ? 'primary' : (o.ghost ? 'ghost sc-mini' : 'teal');
      b.textContent = o.t;
      if (o.disabled) b.disabled = true;
      b.onclick = o.go;
      box.appendChild(b);
    });
    $('scPickBack').onclick = backFn || renderTurn;
  }
  function renderHandPick(title, hint, onlyUnknown, cb) {
    var pi = g.turn;
    var h = g.hands[pi];
    var card = $('scCard');
    card.innerHTML =
      head(esc(g.players[pi])) +
      '<div class="sc-h">' + esc(title) + '</div>' +
      (hint ? '<p class="sc-p">' + esc(hint) + '</p>' : '') +
      '<div class="sc-hand">' + h.cards.map(function (c, i) {
        var extra = (onlyUnknown && h.known[i]) ? 'dim' : '';
        return slotHTML(pi, i, extra);
      }).join('') + '</div>' +
      '<div class="sc-row"><button class="ghost sc-mini" id="scHpBack">رجوع</button></div>';
    Array.prototype.forEach.call(card.querySelectorAll('.sc-slot'), function (el) {
      el.onclick = function () {
        var i = +el.getAttribute('data-i');
        if (onlyUnknown && h.known[i]) return;
        cb(i);
      };
    });
    $('scHpBack').onclick = function () { renderTurn(); };
  }
  function renderRevealCard(c, title, note, opts) {
    var card = $('scCard');
    card.innerHTML =
      head(esc(g.players[g.turn])) +
      '<div class="sc-h">' + esc(title) + '</div>' +
      '<div class="sc-hand"><div class="sc-slot">' + cardHTML(c) + '</div></div>' +
      (note ? '<p class="sc-p">' + esc(note) + '</p>' : '') +
      '<div class="sc-row" id="scRevBtns"></div>';
    var box = $('scRevBtns');
    opts.forEach(function (o) {
      var b = document.createElement('button');
      b.className = o.ghost ? 'ghost sc-mini' : 'teal';
      b.textContent = o.t;
      b.onclick = o.go;
      box.appendChild(b);
    });
  }

  function effSeeOwn() {
    renderHandPick('👀 شوف كارت من عندك', 'اختار كارت من كروتك تشوفه. الكروت اللي شايفها باهتة.', true, function (i) {
      var c = peekOwn(g, g.turn, i);
      beep('draw');
      renderRevealCard(c, 'الكارت بتاعك', 'افتكره كويس.', [{ t: 'تمام', go: function () { afterAction(); } }]);
    });
  }

  function effSeeOther() {
    var pi = g.turn;
    var opts = g.players.map(function (n, i) {
      return {
        t: n, disabled: i === pi, go: function () {
          pickOtherSlot(i, 'اختار كارت عند ' + n, function (sj) {
            var c = peekOwn(g, i, sj);
            beep('draw');
            renderRevealCard(c, 'كارت ' + n, 'إنت بس اللي شفته.', [{ t: 'تمام', go: function () { afterAction(); } }]);
          });
        }
      };
    });
    renderPick('👀 شوف كارت عند مين؟', 'اختار لاعب، وبعدها اختار كارت من كروته.', opts);
  }
  function pickOtherSlot(pj, title, done) {
    var h = g.hands[pj];
    var card = $('scCard');
    card.innerHTML =
      head(esc(g.players[g.turn])) +
      '<div class="sc-h">' + esc(title) + '</div>' +
      '<p class="sc-p">دوس على أي كارت — هتشوفه إنت بس.</p>' +
      '<div class="sc-hand">' + h.cards.map(function (c, i) {
        return '<div class="sc-slot" data-i="' + i + '">' + backHTML('') + '</div>';
      }).join('') + '</div>' +
      '<div class="sc-row"><button class="ghost sc-mini" id="scPosBack">رجوع</button></div>';
    Array.prototype.forEach.call(card.querySelectorAll('.sc-slot'), function (el) {
      el.onclick = function () { done(+el.getAttribute('data-i')); };
    });
    $('scPosBack').onclick = function () { renderTurn(); };
  }

  function effSwap() {
    var pi = g.turn;
    var opts = g.players.map(function (n, i) {
      return {
        t: n, disabled: i === pi, go: function () {
          renderHandPick('🔁 هتدي مين كارت؟', 'اختار كارت من عندك تديه لـ ' + n + '، وهتاخد منه كارت عمياني.', false, function (si) {
            pickOtherSlot(i, 'هتاخد كارت من ' + n, function (sj) {
              swapCards(g, pi, si, i, sj);
              beep('draw');
              afterAction();
            });
          });
        }
      };
    });
    renderPick('🔁 خد وهات', 'تبديل كارت مع لاعب من غير ما حد يشوف. اختار اللاعب.', opts);
  }

  function effGive() {
    var pi = g.turn;
    renderHandPick('🎁 خد بس', 'اختار كارت من عندك تديه لحد، من غير ما تاخد حاجة.', false, function (si) {
      var opts = g.players.map(function (n, i) {
        return {
          t: n, disabled: i === pi, go: function () {
            giveCard(g, pi, si, i);
            beep('draw');
            afterAction();
          }
        };
      });
      renderPick('مين هياخده؟', 'الكارت هيروحله وهو مش شايفه.', opts);
    });
  }

  function effAll() {
    var pi = g.turn;
    var others = [];
    g.players.forEach(function (n, i) { if (i !== pi && g.hands[i].cards.length) others.push(i); });
    if (!others.length) { afterAction(); return; }
    var shown = others.map(function (i) {
      var h = g.hands[i];
      var idx = h.cards.length - 1;
      for (var k = 0; k < h.cards.length; k++) { if (!h.known[k]) { idx = k; break; } }
      h.known[idx] = true;
      return { name: g.players[i], c: h.cards[idx] };
    });
    var card = $('scCard');
    card.innerHTML =
      head(esc(g.players[pi])) +
      '<div class="sc-h">🌀 كعب داير</div>' +
      '<p class="sc-p">دي كارت من كل لاعب، شوفهم إنت بس:</p>' +
      '<div class="sc-score">' + shown.map(function (s) {
        return '<div class="sc-prow"><span class="nm">' + esc(s.name) + '</span>' +
          '<span class="pt">' + esc(cardLabel(s.c)) + '</span>' +
          '<span class="tt">' + ar(cardPts(s.c)) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="sc-row"><button class="teal" id="scAllOk">تمام</button></div>';
    $('scAllOk').onclick = function () { afterAction(); };
    beep('draw');
  }

  function effBasra() {
    renderHandPick('🗑️ البصرة', 'اختار أي كارت من عندك ترميه على الأرض.', false, function (si) {
      removeOwn(g, g.turn, si);
      beep('draw');
      afterAction();
    });
  }

  function effSeeSwap() {
    var pi = g.turn;
    var opts = g.players.map(function (n, i) {
      return {
        t: n, disabled: i === pi, go: function () {
          pickOtherSlot(i, 'شوف كارت عند ' + n, function (sj) {
            var c = peekOwn(g, i, sj);
            renderRevealCard(c, 'كارت ' + n, 'لو عجبك خده، وادي كارت من عندك.', [
              {
                t: 'خده وبدّل', go: function () {
                  renderHandPick('هتدي مين؟', 'اختار كارت تديه لـ ' + n + '.', false, function (si) {
                    swapCards(g, pi, si, i, sj);
                    beep('draw');
                    afterAction();
                  });
                }
              },
              { t: 'سيبه', ghost: true, go: function () { afterAction(); } }
            ]);
          });
        }
      };
    });
    renderPick('🔍 شوف وبدّل', 'اختار لاعب تشوف كارت عنده.', opts);
  }

  function effWild() {
    var opts = [
      { t: '👀 كارت من عندي', go: function () { effSeeOwn(); } },
      { t: '👀 كارت عند حد', go: function () { effSeeOther(); } },
      { t: '🔁 خد وهات', go: function () { effSwap(); } },
      { t: '🎁 خد بس', go: function () { effGive(); } },
      { t: '🗑️ ارمي كارت', go: function () { effBasra(); } }
    ];
    renderPick('🎲 على كيفك', 'اختار الأمر اللي عايزه.', opts);
  }

  /* ---------- النقط ---------- */
  function renderScores() {
    var card = $('scCard');
    var order = g.players.map(function (n, i) { return { n: n, i: i, s: g.scores[i] }; });
    order.sort(function (a, b) { return a.s - b.s; });
    card.innerHTML =
      head('جولة ' + ar(g.round)) +
      '<div class="sc-h">📊 النقط</div>' +
      '<p class="sc-p">الأقل أحسن. أول واحد يوصل ' + ar(g.target) + ' بيبقى هو السكرو.</p>' +
      '<div class="sc-score">' + order.map(function (o, k) {
        return '<div class="sc-prow' + (k === 0 ? ' win' : '') + '">' +
          '<span class="nm">' + esc(o.n) + (g.caller === o.i ? ' 🔴' : '') + '</span>' +
          '<span class="tt">' + ar(o.s) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="sc-row"><button class="teal" id="scScoresBack">رجوع</button></div>';
    $('scScoresBack').onclick = function () {
      if (g.phase === 'playing') renderPass(); else renderReveal();
    };
  }

  /* ---------- كشف الورق ---------- */
  function renderReveal() {
    if (!g) return renderIntro();
    if (!g.lastResult) { reveal(g); }
    var lr = g.lastResult;
    var card = $('scCard');
    var rows = g.players.map(function (n, i) {
      var h = g.hands[i];
      var isWin = lr.totals[i] === lr.winner;
      return '<div class="sc-prow' + (isWin ? ' win' : '') + '">' +
        '<span class="nm">' + esc(n) + (lr.caller === i ? ' 🔴' : '') + '</span>' +
        '<span class="pt">' + (isWin ? 'أقل مجموع' : '+' + ar(lr.added[i])) + '</span>' +
        '<span class="tt">' + ar(g.scores[i]) + '</span></div>' +
        '<div class="sc-hand compact" style="margin:2px 0 8px">' + h.cards.map(function (c) {
          return '<div class="sc-slot">' + cardHTML(c, 'small') + '</div>';
        }).join('') + '</div>';
    }).join('');

    var callerNote = '';
    if (lr.caller !== null) {
      var cn = g.players[lr.caller];
      if (lr.totals[lr.caller] === lr.winner) callerNote = '🔴 ' + cn + ' قال سكرو وطلع صح — خد صفر.';
      else callerNote = '🔴 ' + cn + ' قال سكرو وطلع غلط — نقطه اتضاعفت.';
    }
    var overHTML = '';
    if (lr.over) {
      var loser = lr.loser;
      var best = 0;
      for (var i = 1; i < g.players.length; i++) if (g.scores[i] < g.scores[best]) best = i;
      overHTML = '<div class="sc-h" style="margin-top:12px">🏁 خلصت اللعبة</div>' +
        '<p class="sc-p"><b>' + esc(g.players[loser]) + '</b> وصل ' + ar(g.scores[loser]) + ' نقطة، فهو «السكرو» اللي خسر. 👎</p>' +
        '<p class="sc-p" style="margin-top:6px"><b>' + esc(g.players[best]) + '</b> كسب اللعبة بأقل مجموع: ' + ar(g.scores[best]) + ' نقطة. 🏆</p>';
    }

    card.innerHTML =
      head('جولة ' + ar(g.round)) +
      '<div class="sc-h">🃏 الورق اتكشف</div>' +
      (callerNote ? '<p class="sc-p">' + esc(callerNote) + '</p>' : '') +
      '<div class="sc-prow" style="border:0;padding:2px 10px;color:var(--ink2);font-size:11px">' +
      '<span class="nm" style="font-weight:400">اللاعب</span><span class="pt">الجولة</span><span class="tt">المجموع</span></div>' +
      '<div class="sc-score">' + rows + '</div>' +
      overHTML +
      '<div class="sc-row">' +
      (lr.over ? '<button class="teal" id="scAgain">🔁 لعبة جديدة</button>' : '<button class="teal" id="scNext">➡️ جولة تانية</button>') +
      '<button class="ghost sc-mini" id="scQuit">اقفل</button></div>';
    if ($('scNext')) $('scNext').onclick = function () { startRound(g); track('screw/round'); renderPass(); };
    if ($('scAgain')) $('scAgain').onclick = function () { S.names = g.players.slice(); renderSetup(); };
    $('scQuit').onclick = hide;
    if (lr.over) { beep('fanfare'); try { if (typeof confetti === 'function') confetti($('scCard'), 24); } catch (e) {} }
    else beep('bell');
  }

  /* ---------- تشغيل ---------- */
  function boot() {
    style();
    buildSection();
    buildOverlay();
    try {
      var tag = document.getElementById('buildTag');
      if (tag) tag.textContent = 'نسخة ١٥ (لازم كل اللاعبين على نفس النسخة)';
    } catch (e) {}
  }
  /* خطّاف تجربة: بيشتغل بس لما اللينك فيه sctest=1 (مش بيأثر على اللعب) */
  try {
    if (location.search.indexOf('sctest=1') >= 0) {
      window.__screw = {
        state: function () { return g; },
        S: function () { return S; },
        turn: renderTurn, pass: renderPass, reveal: renderReveal,
        setup: renderSetup, intro: renderIntro, rules: renderRules,
        scores: renderScores, sheet: renderSheet,
        finish: function () { reveal(g); renderReveal(); },
        startGame: function (names, target) { S.names = names; S.target = target || 50; startGame(); },
        engine: { draw: draw, placeDrawn: placeDrawn, discardDrawn: discardDrawn, discardMatch: discardMatch,
          playCommand: playCommand, peekOwn: peekOwn, peekStart: peekStart, swapCards: swapCards,
          giveCard: giveCard, removeOwn: removeOwn, callScrew: callScrew, endTurn: endTurn,
          startRound: startRound, cardLabel: cardLabel, isCommand: isCommand, handPts: handPts }
      };
    }
  } catch (e) {}

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
