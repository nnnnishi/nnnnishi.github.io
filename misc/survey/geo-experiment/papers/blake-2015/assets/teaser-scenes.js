// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 44; }
    lines.forEach(function (l) {
      if (l === null) { yy += 22; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  function title(g, o) {
    var n = o.cards.length, w = 300, gap = 60, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 220 + o.title.length * 40;
    T(g, 480, y + 2, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Blake, Nosko & Tadelis, Consumer Heterogeneity and Paid Search Effectiveness (Econometrica 2015 / NBER WP 20171).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図).
// Scene 4 uses exact ROI values from Table 4 (OLS +4173%, +1632%; IV/DiD -63%, 95% CI [-124%, -3%]).
// Colours: orange = observational OLS / wasted spend on loyal users; blue = controlled geo-experiment / informative effect on new users.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'ブランド検索広告を止めても、<span class="B">99.5% のクリックは無料の自然検索に移る</span>。', en: '' },
    { ja: '全米 210 DMA のうち <span class="B">68 地域</span>で非ブランド検索広告を 60 日間止め、差の差と操作変数法で測る。', en: '' },
    { ja: '非ブランド広告は<span class="B">新規・低頻度の顧客</span>にだけ効くが、広告費の大半は<span class="A">常連客</span>に費やされる。', en: '' },
    { ja: '観察回帰は ROI を <span class="A">+1,632%〜+4,173%</span> と見積もるが、地域実験では <span class="B">−63%</span> となった。', en: '' },
    { ja: '地域単位の対照実験で検索連動型広告の過大評価と消費者の異質性を実証した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: brand search substitution (paid -> organic) =====
    var g1 = S.g[0];
    T(g1, 60, 86, '検索結果ページでの経路の置き換わり（模式図）', { 'font-size': 15, fill: C.muted });
    // Search box
    el('rect', { x: 70, y: 112, width: 510, height: 48, rx: 24, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g1);
    T(g1, 100, 142, '検索語： "ebay shoes"', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    // Paid ad slot
    S.adBox = el('g', {}, g1);
    el('rect', { x: 70, y: 186, width: 510, height: 84, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.adBox);
    T(S.adBox, 94, 218, '[広告] eBay 公式（有料の検索広告枠）', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(S.adBox, 94, 246, 'クリックごとに広告費が発生する', { 'font-size': 14, fill: C.muted });
    // Cross-out line when stopped
    S.cross1 = el('line', { x1: 78, y1: 194, x2: 572, y2: 262, stroke: C.a, 'stroke-width': 3.5, opacity: 0 }, g1);
    S.stopBadge = el('g', { opacity: 0 }, g1);
    el('rect', { x: 420, y: 204, width: 140, height: 34, rx: 8, fill: C.a }, S.stopBadge);
    T(S.stopBadge, 490, 226, '広告を停止', { 'font-size': 14, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    // Organic result slot
    el('rect', { x: 70, y: 312, width: 510, height: 92, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g1);
    T(g1, 94, 346, '[自然検索 1位] eBay（無料の検索結果）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(g1, 94, 376, '広告を止めてもクリックの 99.5% がここに流入', { 'font-size': 14, fill: C.ink });
    // Downward flow arrow
    S.flow1 = el('g', { opacity: 0 }, g1);
    el('line', { x1: 325, y1: 274, x2: 325, y2: 304, stroke: C.b, 'stroke-width': 4 }, S.flow1);
    el('polygon', { points: '325,312 315,296 335,296', fill: C.b }, S.flow1);
    S.p1 = TZ.panel(g1, PX, 155, 'ブランド検索の実験', C.b, [
      ['MSN・Yahoo! で停止', 15], ['Google を対照群に設定', 14, C.muted], null,
      ['総クリック減少 0.529%', 15, C.b, 600], ['（統計的に非有意）', 14, C.muted], null,
      ['ドイツ 16 州の実験でも', 15], ['売上への影響は非有意', 14, C.muted]
    ]);
    TZ.note(g1, '模式図（表 1・表 5 の結果に基づく）');

    // ===== scene 2: 210 DMA stratified geo experiment =====
    var g2 = S.g[1];
    T(g2, 60, 86, '全米 210 DMA の地域割当（68 停止 対 142 継続、模式図）', { 'font-size': 15, fill: C.muted });
    S.cells2 = [];
    var R2 = H.rng(23);
    // 15 cols x 14 rows = 210 DMAs
    var idx = [];
    for (var i = 0; i < 210; i++) idx.push(i);
    // Deterministic shuffle
    for (var k = 209; k > 0; k--) {
      var j = Math.floor(R2() * (k + 1));
      var tmp = idx[k]; idx[k] = idx[j]; idx[j] = tmp;
    }
    var stateOf = new Array(210);
    for (var m = 0; m < 210; m++) {
      stateOf[idx[m]] = m < 68 ? 2 : m < 133 ? 1 : 0; // 2=off(68), 1=matched(65), 0=rest(77)
    }
    for (var r = 0; r < 14; r++) {
      for (var c = 0; c < 15; c++) {
        var id = r * 15 + c;
        var rect = el('rect', { x: 74 + c * 35, y: 112 + r * 22, width: 29, height: 17, rx: 3, fill: C.gray }, g2);
        S.cells2.push({ rect: rect, st: stateOf[id], delay: (r * 0.08 + c * 0.05) });
      }
    }
    // Legend
    el('rect', { x: 74, y: 440, width: 16, height: 16, rx: 3, fill: C.b }, g2);
    T(g2, 98, 453, '処置群 68 DMA（60日停止）', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 300, y: 440, width: 16, height: 16, rx: 3, fill: '#94A3B8' }, g2);
    T(g2, 324, 453, 'マッチ対照 65', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 444, y: 440, width: 16, height: 16, rx: 3, fill: C.gray }, g2);
    T(g2, 468, 453, 'その他対照 77', { 'font-size': 14, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 155, '非ブランド地域実験', C.b, [
      ['1 億語以上の非ブランド語', 15], ['60 日間 68 地域で停止', 15, C.b, 600], null,
      ['アトリビューション売上は', 15], ['72% 超減少', 15], null,
      ['全体の売上差は +0.66%', 15, C.b, 600], ['（統計的に非有意）', 14, C.muted]
    ]);
    TZ.note(g2, '模式図（210 マス = 210 DMA）');

    // ===== scene 3: consumer heterogeneity (causal lift vs spend share) =====
    var g3 = S.g[2];
    T(g3, 60, 86, '前年購買回数ごとの広告の因果効果と広告費の偏り（模式図）', { 'font-size': 15, fill: C.muted });
    var segs = ['0回\n(新規)', '1回', '2回', '3回', '4回', '5回+', '常連'];
    var liftVals = [0.88, 0.56, 0.34, 0.08, 0.04, 0.02, 0.01];
    var spendVals = [0.10, 0.14, 0.16, 0.24, 0.36, 0.58, 0.85];
    var BX0 = 100, BY1 = 236, BY2 = 415;
    // Upper plot: causal effect
    T(g3, BX0, 120, '広告の因果的な売上増分（情報提供効果）', { 'font-size': 14, 'font-weight': 600, fill: C.b });
    el('line', { x1: BX0, x2: 600, y1: BY1, y2: BY1, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    // Lower plot: attributed clicks / ad spend
    T(g3, BX0, 290, '広告クリック・広告費が集中する層', { 'font-size': 14, 'font-weight': 600, fill: C.a });
    el('line', { x1: BX0, x2: 600, y1: BY2, y2: BY2, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    S.lift3 = []; S.spend3 = [];
    segs.forEach(function (lb, i) {
      var x = BX0 + 18 + i * 68;
      var h1 = liftVals[i] * 92;
      var h2 = spendVals[i] * 92;
      var r1 = el('rect', { x: x, y: BY1, width: 42, height: 0, rx: 4, fill: i <= 2 ? C.b : C.gray }, g3);
      var r2 = el('rect', { x: x, y: BY2, width: 42, height: 0, rx: 4, fill: i >= 3 ? C.a : '#F4B896' }, g3);
      S.lift3.push({ r: r1, h: h1, yb: BY1, t0: 16.8 + i * 0.22 });
      S.spend3.push({ r: r2, h: h2, yb: BY2, t0: 18.8 + i * 0.22 });
      T(g3, x + 21, BY2 + 24, lb.replace('\n(新規)', ''), { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      if (i === 0) T(g3, x + 21, BY2 + 44, '(新規)', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    });
    S.p3 = TZ.panel(g3, PX, 155, 'なぜ ROI が負か', C.ink, [
      ['新規・1〜2 回購買層には', 15, C.b, 600], ['有意な正の効果がある', 15, C.b, 600], null,
      ['年 3 回以上の常連客には', 15, C.a, 600], ['効果がほぼゼロ', 15, C.a, 600], null,
      ['しかし広告費の大半が', 15, C.muted], ['常連客に費やされる', 15, C.muted]
    ]);
    TZ.note(g3, '模式図（図 4・図 5 の傾向に基づく）');

    // ===== scene 4: real ROI numbers from Table 4 (two clean linear axes) =====
    var g4 = S.g[3];
    // Top sub-chart: Observational OLS (0% to 4500%)
    T(g4, 60, 86, '観察データによる回帰推定（OLS）の ROI（表 4）', { 'font-size': 15, 'font-weight': 600, fill: C.a });
    var OX0 = 225, OX1 = 515;
    function ox(v) { return OX0 + v / 4500 * (OX1 - OX0); }
    [0, 1500, 3000, 4500].forEach(function (v) {
      el('line', { x1: ox(v), x2: ox(v), y1: 104, y2: 222, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, ox(v), 244, '+' + v + '%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: OX0, x2: OX0, y1: 104, y2: 222, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, OX0 - 12, 138, 'OLS（固定効果なし）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
    T(g4, OX0 - 12, 196, 'OLS（固定効果あり）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
    S.ols1 = el('rect', { x: OX0, y: 118, width: 0, height: 30, rx: 4, fill: C.a }, g4);
    S.ols1L = T(g4, ox(4173) + 8, 139, '+4,173%', { 'font-size': 14, 'font-weight': 650, fill: C.a, opacity: 0 });
    S.ols2 = el('rect', { x: OX0, y: 176, width: 0, height: 30, rx: 4, fill: C.a }, g4);
    S.ols2L = T(g4, ox(1632) + 8, 197, '+1,632%', { 'font-size': 14, 'font-weight': 650, fill: C.a, opacity: 0 });

    // Bottom sub-chart: Geo-experiment IV & DiD (-150% to +50%)
    T(g4, 60, 294, '地域実験による因果推定（IV・差の差）の ROI（表 4）', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    function ex(v) { return OX0 + (v + 150) / 200 * (OX1 - OX0); }
    [-150, -100, -50, 0, 50].forEach(function (v) {
      el('line', { x1: ex(v), x2: ex(v), y1: 312, y2: 432, stroke: v === 0 ? C.ink : C.hair, 'stroke-width': v === 0 ? 1.8 : 1 }, g4);
      T(g4, ex(v), 454, (v > 0 ? '+' : '') + v + '%', { 'font-size': 14, fill: v === 0 ? C.ink : C.muted, 'text-anchor': 'middle', 'font-weight': v === 0 ? 600 : 400 });
    });
    T(g4, OX0 - 12, 346, 'IV（固定効果あり）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
    T(g4, OX0 - 12, 404, '差の差（DiD）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
    // Bars going left from 0% to -63%
    S.ivBar = el('rect', { x: ex(0), y: 326, width: 0, height: 28, rx: 4, fill: C.b }, g4);
    S.didBar = el('rect', { x: ex(0), y: 384, width: 0, height: 28, rx: 4, fill: C.b }, g4);
    // 95% CI whiskers [-124%, -3%]
    S.ci1 = el('line', { x1: ex(-124), x2: ex(-3), y1: 340, y2: 340, stroke: C.ink, 'stroke-width': 2.4, opacity: 0 }, g4);
    S.ci2 = el('line', { x1: ex(-124), x2: ex(-3), y1: 398, y2: 398, stroke: C.ink, 'stroke-width': 2.4, opacity: 0 }, g4);
    S.ivL = T(g4, ex(0) + 10, 346, '−63% [−124%, −3%]', { 'font-size': 14, 'font-weight': 650, fill: C.b, opacity: 0 });
    S.didL = T(g4, ex(0) + 10, 404, '−63% [−124%, −3%]', { 'font-size': 14, 'font-weight': 650, fill: C.b, opacity: 0 });

    S.p4 = TZ.panel(g4, PX, 145, '表 4 の結果', C.ink, [
      ['観察 OLS は内生性で', 15, C.a, 600], ['極端な過大推定', 15, C.a, 600], null,
      ['地域実験の IV・DiD は', 15, C.b, 600], ['ROI −63%', 16, C.b, 650], ['95% CI [−124%, −3%]', 14, C.b], null,
      ['短期で正の ROI を棄却', 15, C.muted]
    ]);
    TZ.note(g4, '論文の表 4 の値（NBER WP 版）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['非ブランド広告 ROI', '−63%（OLS は +1,632%〜）'], ['ブランド検索広告', '99.5% が自然検索へ代替']],
      venue: 'ECONOMETRICA 2015', title: ['Consumer Heterogeneity and', 'Paid Search Effectiveness'], tsize: 30,
      sub: '消費者の異質性と検索連動型広告の効果：eBay での大規模フィールド実験',
      authors: ['Thomas Blake, Chris Nosko, Steven Tadelis'],
      url: 'doi.org/10.3982/ECTA12423'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    var k1 = seg(t, 2.2, 3.0);
    S.cross1.setAttribute('opacity', k1);
    S.stopBadge.setAttribute('opacity', k1);
    S.adBox.setAttribute('opacity', 1 - 0.45 * k1);
    S.flow1.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    // Scene 2
    S.cells2.forEach(function (c) {
      var k = seg(t, 9.2 + c.delay, 10.0 + c.delay);
      var target = c.st === 2 ? C.b : c.st === 1 ? '#94A3B8' : C.gray;
      c.rect.setAttribute('fill', H.mix(C.gray, target, k));
    });
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    // Scene 3
    S.lift3.forEach(function (b) {
      var h = b.h * H.ease(seg(t, b.t0, b.t0 + 0.6));
      b.r.setAttribute('height', h);
      b.r.setAttribute('y', b.yb - h);
    });
    S.spend3.forEach(function (b) {
      var h = b.h * H.ease(seg(t, b.t0, b.t0 + 0.6));
      b.r.setAttribute('height', h);
      b.r.setAttribute('y', b.yb - h);
    });
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    // Scene 4
    var OX0 = 225, OX1 = 515;
    function ox(v) { return OX0 + v / 4500 * (OX1 - OX0); }
    function ex(v) { return OX0 + (v + 150) / 200 * (OX1 - OX0); }
    S.ols1.setAttribute('width', (ox(4173) - OX0) * H.ease(seg(t, 24.8, 25.6)));
    S.ols1L.setAttribute('opacity', seg(t, 25.4, 25.9));
    S.ols2.setAttribute('width', (ox(1632) - OX0) * H.ease(seg(t, 25.4, 26.2)));
    S.ols2L.setAttribute('opacity', seg(t, 26.0, 26.5));
    var wNeg = (ex(0) - ex(-63));
    var kIv = H.ease(seg(t, 26.4, 27.2));
    S.ivBar.setAttribute('x', ex(0) - wNeg * kIv);
    S.ivBar.setAttribute('width', wNeg * kIv);
    var kDid = H.ease(seg(t, 27.0, 27.8));
    S.didBar.setAttribute('x', ex(0) - wNeg * kDid);
    S.didBar.setAttribute('width', wNeg * kDid);
    S.ci1.setAttribute('opacity', seg(t, 27.2, 27.8));
    S.ci2.setAttribute('opacity', seg(t, 27.8, 28.4));
    S.ivL.setAttribute('opacity', seg(t, 27.4, 28.0));
    S.didL.setAttribute('opacity', seg(t, 28.0, 28.6));
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29.5 });
})();
