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
  function pairs(g, o) {
    var sc = function (v) { return o.x0 + (v - o.v0) / (o.v1 - o.v0) * (o.x1 - o.x0); };
    var yEnd = o.y0 + o.rows.length * o.rowH;
    (o.ticks || []).forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: o.y0 - 8, y2: yEnd, stroke: C.hair, 'stroke-width': 1 }, g);
      el('text', { x: sc(v), y: yEnd + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.fmt ? o.fmt(v) : String(v);
    });
    el('line', { x1: o.x0, x2: o.x0, y1: o.y0 - 8, y2: yEnd, stroke: C.ink, 'stroke-width': 1.5 }, g);
    var items = [];
    o.rows.forEach(function (r, i) {
      var y = o.y0 + i * o.rowH, bh = (o.rowH - 14) / 2;
      T(g, o.x0 - 12, y + bh + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 2), width: 0, height: bh, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 6, y: y + k[2] * (bh + 2) + bh - 3, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.5) + k[2] * 0.25 });
      });
    });
    return items;
  }
  function renderBars(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }
  function title(g, o) {
    var n = o.cards.length, w = 310, gap = 50, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 38, width: w, height: 72, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 66, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 162, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 210 + i * 36, 'font-size': o.tsize || 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 210 + o.title.length * 36;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 52 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Chen, Chan, Perry, Jin, Sun, Wang, Koehler,
// Bias Correction For Paid Search In Media Mix Modeling (arXiv 1807.03292, 2018).
// Unofficial explainer. Scenes 1-3 are schematics (模式図). Scene 4 uses the indexed
// ROAS values in Sections 6.1-6.3 (geo experiment = 1).
// Colours: orange = naive regression / selection bias; blue = search bias correction (SBC).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '需要が高いと検索も検索広告も売上も増えるため、<span class="A">素朴な回帰</span>は検索広告の効果を過大に見積もる。', en: '' },
    { ja: '需要から広告費への経路は<span class="B">関連する検索クエリの量</span>を通るので、それで調整すれば裏口がふさがる。', en: '' },
    { ja: 'クエリを自然検索の結果で3種類に分け、その量の滑らかな関数と広告費を同時に当てはめる。', en: '' },
    { ja: 'ジオ実験を1とすると、<span class="A">素朴な回帰</span>は 2.9〜14.7、<span class="B">補正法</span>は 0.8〜3.0 だった。', en: '' },
    { ja: '因果ダイアグラムと back-door 基準で MMM の検索広告の偏りを補正し、ジオ実験と照合した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function node(g, x, y, w, label, fill, stroke, color) {
    var n = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: 54, rx: 12, fill: fill, stroke: stroke, 'stroke-width': 2 }, n);
    T(n, x + w / 2, y + 33, label, { 'font-size': 16, 'font-weight': 600, fill: color, 'text-anchor': 'middle' });
    return n;
  }
  function arrow(g, x1, y1, x2, y2, color, w) {
    return el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, 'stroke-width': w || 2.5 }, g);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: selection bias =====
    var g1 = S.g[0];
    T(g1, 60, 86, '日次の検索広告費と売上（模式図）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    var A0 = 110, A1 = 580, B0 = 415, B1 = 135;
    el('line', { x1: A0, x2: A1, y1: B0, y2: B0, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: A0, x2: A0, y1: B0, y2: B1, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, A1, B0 + 28, '検索広告費', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g1, A0 - 8, B1 - 16, '売上', { 'font-size': 15, fill: C.muted });
    var R1 = H.rng(7), pts = [];
    for (var i = 0; i < 20; i++) {
      var u = R1();
      pts.push(el('circle', { cx: A0 + 40 + u * 390 + (R1() - 0.5) * 30, cy: B0 - 35 - u * 220 + (R1() - 0.5) * 30, r: 7, fill: C.a, opacity: 0 }, g1));
    }
    S.pts1 = pts;
    S.ln1 = arrow(g1, A0 + 30, B0 - 30, A0 + 30, B0 - 30, C.a, 3.5);
    S.ln1.setAttribute('stroke-dasharray', '7 5');
    S.ln1b = arrow(g1, A0 + 30, B0 - 30, A0 + 30, B0 - 30, C.b, 3.5);
    S.lb1 = T(g1, A1 - 10, B1 + 30, '傾き＝需要の効果＋広告の効果', { 'font-size': 15, fill: C.a, 'font-weight': 650, 'text-anchor': 'end' });
    S.lb1b = T(g1, A1 - 10, B0 - 70, '広告だけの効果', { 'font-size': 15, fill: C.b, 'font-weight': 650, 'text-anchor': 'end' });
    S.p1 = TZ.panel(g1, PX, 165, '選択バイアス', C.a, [
      ['需要が高い日は', 15], ['検索が増え、広告も多く出る', 15], null,
      ['売上を広告費に回帰すると', 15, C.ink, 600], ['需要の分まで広告の効果に', 15, C.ink, 600], ['数えてしまう', 15, C.a, 650]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: causal diagram & back-door =====
    var g2 = S.g[1];
    T(g2, 60, 86, '検索広告の因果ダイアグラム（簡単な場合）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    node(g2, 40, 236, 110, '需要', C.panel, C.muted, C.ink);
    S.v2 = node(g2, 195, 236, 140, 'クエリ量 V', C.bsoft, C.b, C.b);
    node(g2, 385, 140, 140, '検索広告費 X', '#FCEBDF', C.a, C.a);
    node(g2, 385, 332, 140, '自然検索', C.panel, C.muted, C.ink);
    node(g2, 560, 236, 80, '売上 Y', C.ink, C.ink, '#fff');
    arrow(g2, 150, 263, 195, 263, C.muted);
    arrow(g2, 335, 252, 385, 172, C.muted);
    arrow(g2, 335, 276, 385, 356, C.muted);
    arrow(g2, 525, 356, 575, 290, C.muted);
    arrow(g2, 525, 170, 575, 236, C.b, 4);
    T(g2, 556, 190, 'β₁', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    el('path', { d: 'M95 290 Q95 470 330 470 Q590 470 600 292', fill: 'none', stroke: C.muted, 'stroke-width': 2.5 }, g2);
    T(g2, 330, 494, '需要 → 売上', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.ring2 = el('rect', { x: 187, y: 228, width: 156, height: 70, rx: 16, fill: 'none', stroke: C.b, 'stroke-width': 4, opacity: 0 }, g2);
    S.p2 = TZ.panel(g2, PX, 165, 'back-door 基準', C.b, [
      ['仮定 a：検索の予算に上限なし', 15], ['仮定 b：V を固定すれば', 15], ['需要は入札に効かない', 15], null,
      ['X への矢印は V からだけ', 15, C.b, 650], ['V で調整すれば', 15, C.b, 650], ['ROAS β₁ を識別できる', 15, C.b, 650]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: query classification & GAM =====
    var g3 = S.g[2];
    T(g3, 60, 86, '関連クエリを自然検索の結果で3つに分ける', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    var cats = [['広告主寄り V₁', '広告主の URL が 50% 超', C.b], ['競合寄り V₂', '上位競合の URL が 50% 超', C.muted], ['一般の関心 V₃', 'それ以外の業種内クエリ', C.muted]];
    S.c3 = cats.map(function (c, i) {
      var cg = el('g', { opacity: 0 }, g3);
      el('rect', { x: 60, y: 130 + i * 82, width: 300, height: 64, rx: 12, fill: i === 0 ? C.bsoft : C.panel, stroke: c[2], 'stroke-width': 2 }, cg);
      T(cg, 80, 158 + i * 82, c[0], { 'font-size': 16, 'font-weight': 650, fill: c[2] });
      T(cg, 80, 182 + i * 82, c[1], { 'font-size': 14, fill: C.ink });
      return cg;
    });
    S.eq3 = el('g', { opacity: 0 }, g3);
    el('rect', { x: 60, y: 392, width: 560, height: 62, rx: 12, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, S.eq3);
    T(S.eq3, 340, 431, 'Y ~ β₀ + β₁X + s(V₁) + s(V₂) + s(V₃)', { 'font-size': 20, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.cv3 = el('path', { d: 'M420 330 C 470 300, 520 240, 600 150', fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 300, 'stroke-dashoffset': 300 }, g3);
    el('line', { x1: 410, x2: 610, y1: 340, y2: 340, stroke: C.hair, 'stroke-width': 1.5 }, g3);
    el('line', { x1: 410, x2: 410, y1: 340, y2: 140, stroke: C.hair, 'stroke-width': 1.5 }, g3);
    T(g3, 610, 362, 'V₁', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, 420, 136, 's(V₁)', { 'font-size': 14, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 165, '加法モデル（GAM）', C.b, [
      ['R の mgcv・REML で推定', 15], null,
      ['s(V₁) はほぼ直線で増加', 15, C.b, 600], ['競合寄りは有意でない', 15], ['ことが多かった', 15]
    ]);
    TZ.note(g3, '模式図（しきい値 50% は論文 5.1 節）');

    // ===== scene 4: case studies =====
    var g4 = S.g[3];
    T(g4, 60, 96, '検索広告の ROAS（ジオ実験の推定値 = 1）', { 'font-size': 16, fill: C.ink, 'font-weight': 650 });
    el('rect', { x: 220, y: 116, width: 14, height: 14, fill: C.a }, g4);
    T(g4, 240, 128, '素朴な回帰', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 360, y: 116, width: 14, height: 14, fill: C.b }, g4);
    T(g4, 380, 128, '補正法（SBC）', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    var sc4 = function (v) { return 220 + v / 16 * 360; };
    S.b4 = TZ.pairs(g4, {
      x0: 220, x1: 580, v0: 0, v1: 16, y0: 158, rowH: 88, t0: 25.0, dt: 0.7, ticks: [0, 5, 10, 15],
      rows: [
        { label: '事例1（65日）', a: 14.7, b: 3.0, la: '14.7', lb: '3.0' },
        { label: '事例2（135日）', a: 8.4, b: 1.9, la: '8.4', lb: '1.9' },
        { label: '事例3（88日）', a: 2.9, b: 0.8, la: '2.9', lb: '0.8' }
      ]
    });
    S.exp4 = el('g', { opacity: 0 }, g4);
    el('line', { x1: sc4(1), x2: sc4(1), y1: 146, y2: 430, stroke: C.ink, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, S.exp4);
    T(S.exp4, sc4(1) - 4, 472, 'ジオ実験 = 1', { 'font-size': 13, fill: C.ink, 'font-weight': 600 });
    S.p4 = TZ.panel(g4, PX, 160, '3つの事例の共通点', C.b, [
      ['素朴な回帰は大きく過大', 15, C.a, 600], ['需要の調整だけでは不十分', 15], null,
      ['補正法は標準誤差を考えると', 15], ['実験とおおむね整合', 15, C.b, 650], null,
      ['事例1の需要調整は 7.1', 14, C.muted]
    ]);
    TZ.note(g4, '論文 6.1〜6.3 節の値');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['識別の鍵', '関連クエリ量で back-door 調整'], ['事例1（実験 = 1）', '素朴 14.7 → 補正 3.0']],
      venue: 'ARXIV · GOOGLE · 2018',
      title: ['Bias Correction For Paid Search', 'In Media Mix Modeling'],
      tsize: 30,
      sub: 'メディアミックスモデルにおける検索広告の偏りの補正',
      authors: ['A. Chen, D. Chan, M. Perry, Y. Jin,', 'Y. Sun, Y. Wang, J. Koehler（Google）'],
      url: 'arxiv.org/abs/1807.03292'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.pts1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.6 + i * 0.07, 1.0 + i * 0.07)); });
    var k1 = seg(t, 2.4, 3.6);
    S.ln1.setAttribute('x2', 140 + (560 - 140) * k1);
    S.ln1.setAttribute('y2', 385 + (150 - 385) * k1);
    S.lb1.setAttribute('opacity', seg(t, 3.4, 4.0));
    var k1b = seg(t, 4.4, 5.4);
    S.ln1b.setAttribute('x2', 140 + (560 - 140) * k1b);
    S.ln1b.setAttribute('y2', 385 + (330 - 385) * k1b);
    S.lb1b.setAttribute('opacity', seg(t, 5.2, 5.8));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    // scene 2
    S.ring2.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    // scene 3
    S.c3.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 16.6 + i * 0.6, 17.2 + i * 0.6)); });
    S.eq3.setAttribute('opacity', seg(t, 18.8, 19.6));
    S.cv3.setAttribute('stroke-dashoffset', 300 * (1 - seg(t, 19.6, 20.8)));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    // scene 4
    TZ.renderBars(S.b4, t);
    S.exp4.setAttribute('opacity', seg(t, 27.4, 28.0));
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
