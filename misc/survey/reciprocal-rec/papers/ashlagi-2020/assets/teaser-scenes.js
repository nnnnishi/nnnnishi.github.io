// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  // explanation column: title + lines [[text, size?, fill?, weight?], ...]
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
  // paired horizontal bars (orange vs blue) on a common linear axis
  // o: {x0, x1, v0, v1, y0, rowH, rows:[{label, a, b, la, lb}], t0, dt, ticks:[..], fmt}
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
  // title card: o = {cards:[[label, value]...], venue, title:[l1,l2], sub, authors:[..lines], url}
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
  // a small binary tree drawn from a nested spec: {l:'B', y:[..], n:[..]} or {leaf:'1'}
  // returns {g, nodes:[{el, depth}], edges:[...]} ; dx halves per level
  function tree(g, spec, x, y, dx, dy, color) {
    var out = { nodes: [], edges: [] };
    (function rec(s, x, y, dx, d) {
      if (s.leaf != null) {
        var r = el('rect', { x: x - 20, y: y - 16, width: 40, height: 32, rx: 6, fill: '#fff', stroke: color, 'stroke-width': 1.8 }, g);
        var tx = el('text', { x: x, y: y + 6, 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }, g); tx.textContent = s.leaf;
        out.nodes.push({ el: r, tx: tx, d: d, leaf: true });
        return;
      }
      [[s.yes, -1, '1'], [s.no, 1, '0']].forEach(function (c) {
        var e = el('line', { x1: x, y1: y + 18, x2: x + c[1] * dx, y2: y + dy - 18, stroke: color, 'stroke-width': 1.8 }, g);
        var lb = el('text', { x: x + c[1] * dx / 2 + c[1] * 10, y: y + dy / 2 + 4, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g); lb.textContent = c[2];
        out.edges.push({ el: e, lb: lb, d: d });
        rec(c[0], x + c[1] * dx, y + dy, dx / 2, d + 1);
      });
      var ci = el('circle', { cx: x, cy: y, r: 20, fill: color }, g);
      var tx = el('text', { x: x, y: y + 6, 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: '#fff' }, g); tx.textContent = s.l;
      out.nodes.push({ el: ci, tx: tx, d: d });
    })(spec, x, y, dx, 0);
    return out;
  }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — Ashlagi, Braverman, Kanoria, Shi, Clearing Matching Markets Efficiently:
// Informative Signals and Match Recommendations (Management Science 2020). Unofficial explainer.
// All scenes are schematics (labelled 模式図). The orders of growth (Ω(n), O*(√n), O(log⁴ n)) are the
// paper's results; the curves only illustrate them and carry no data.
// Colours: orange = congestion and the cost without structure on preferences; blue = the paper's protocols.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'マッチング市場では<span class="A">応募や連絡が一部に集まり</span>、多くは返事をもらえない。この混雑を、合意までに必要な情報の量で測る。', en: '' },
    { ja: '選好に何の構造もないと、安定マッチングに届くには 1 人あたり<span class="A">市場の大きさに比例する</span>通信が要る。', en: '' },
    { ja: '<span class="B">CEDA</span> では企業が気に入った人に合図を送り、応募の基準を公開する。応募者は資格のある企業にだけ応募する。', en: '' },
    { ja: '1 人あたりの通信は<span class="B">分離可能な市場で √n 程度、階層のある市場で log n の多項式</span>程度に下がる。', en: '' },
    { ja: '「互いに気に入る見込みのある相手だけを推薦する」ことで、混雑を抑えて安定マッチングに届くことを示した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    var rnd = H.rng(7);

    // ===== scene 1: congestion =====
    var g1 = S.g[0];
    T(g1, 110, 92, '働き手', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 470, 92, '企業', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    var wy = [], fy = [];
    for (var i = 0; i < 7; i++) wy.push(120 + i * 48);
    for (var j = 0; j < 4; j++) fy.push(150 + j * 80);
    S.l1 = [];
    for (i = 0; i < 7; i++) {
      for (var k = 0; k < 2; k++) {
        var f = rnd() < 0.7 ? 0 : 1 + Math.floor(rnd() * 3);
        S.l1.push({ el: el('line', { x1: 130, y1: wy[i], x2: 440, y2: fy[f], stroke: C.a, 'stroke-width': 1.6, 'stroke-opacity': 0.7 }, g1), t0: 0.8 + (i * 2 + k) * 0.12 });
      }
    }
    wy.forEach(function (y) { el('circle', { cx: 110, cy: y, r: 16, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g1); });
    fy.forEach(function (y, j) {
      el('rect', { x: 440, y: y - 22, width: 60, height: 44, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g1);
      T(g1, 470, y + 6, j === 0 ? '人気' : '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.p1 = TZ.panel(g1, PX + 20, 140, '混雑', C.a, [['人気の企業は応募を見きれない', 15], ['多くの応募に返事が来ない', 15], null, ['論文はこれを、安定マッチング', 15, C.muted], ['までに要るビット数と選好の', 15, C.muted], ['問い合わせの回数で測る', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: separable preferences =====
    var g2 = S.g[1];
    S.lb2 = el('g', {}, g2);
    T(S.lb2, 70, 110, '選好が任意のとき', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(S.lb2, 70, 146, '1 人あたり Ω(n) ビットの通信が要る市場がある（命題 1）', { 'font-size': 15, fill: C.ink });
    S.sep2 = el('g', {}, g2);
    T(S.sep2, 70, 220, '分離可能な市場：企業 j の働き手 i への効用', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    el('rect', { x: 70, y: 245, width: 220, height: 70, rx: 10, fill: C.bsoft }, S.sep2);
    T(S.sep2, 180, 276, '体系的な得点 a', { 'font-size': 16, 'text-anchor': 'middle', fill: C.b, 'font-weight': 600 });
    T(S.sep2, 180, 300, '両者が知っている', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    T(S.sep2, 310, 288, '＋', { 'font-size': 22, 'text-anchor': 'middle', fill: C.ink });
    el('rect', { x: 330, y: 245, width: 220, height: 70, rx: 10, fill: C.panel }, S.sep2);
    T(S.sep2, 440, 276, '個別の得点 ε', { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink, 'font-weight': 600 });
    T(S.sep2, 440, 300, '独立、企業だけが知る', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    T(S.sep2, 70, 360, 'a の幅は n の対数の多項式まで、ε の危険率は有界（裾の重い分布も可）', { 'font-size': 14, fill: C.muted });
    S.p2 = TZ.panel(g2, PX + 20, 210, '観測できる部分を使う', C.b, [['a は公開の情報から', 15], ['推定できる部分', 15], null, ['推薦は a と相手の', 15], ['合図を手がかりにする', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: CEDA =====
    var g3 = S.g[2];
    var steps = [
      ['1', '企業が合図を送る', '得点の区間ごとに上位 2e√n 人へ'],
      ['2', '企業が応募の基準を公開', '体系的な得点の下限'],
      ['3', '働き手は資格のある企業にだけ応募', '基準を満たすか、合図を受けたか'],
      ['4', '応募が一定数たまると基準を 1 上げる', '働き手が提案する受入保留を進める']
    ];
    S.s3 = steps.map(function (s, i) {
      var g = el('g', {}, g3), y = 100 + i * 92;
      el('circle', { cx: 92, cy: y + 24, r: 20, fill: C.b }, g);
      T(g, 92, y + 30, s[0], { 'font-size': 17, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
      T(g, 128, y + 20, s[1], { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      T(g, 128, y + 46, s[2], { 'font-size': 14, fill: C.muted });
      return g;
    });
    S.p3 = TZ.panel(g3, PX + 20, 150, 'CEDA（定理 1）', C.b, [['安定マッチングに', 15], ['高い確率で届く', 15], null, ['1 人あたりの通信と問い', 15], ['合わせは最悪でも O*(√n)', 15], null, ['どの方法でも √n 程度は', 14, C.muted], ['必要（定理 2）', 14, C.muted]]);
    TZ.note(g3, '模式図（論文の手順 2 を要約）');

    // ===== scene 4: orders of growth =====
    var g4 = S.g[3];
    var X0 = 90, Y0 = 440, W = 460, Hh = 300;
    el('line', { x1: X0, y1: Y0, x2: X0 + W, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y0 - Hh, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, X0 + W, Y0 + 24, '市場の大きさ n', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, X0 + 8, Y0 - Hh - 8, '1 人あたりの通信', { 'font-size': 14, fill: C.muted });
    function curve(fn) {
      var pts = [];
      for (var q = 15; q <= 50; q++) { var u = q / 50; pts.push((X0 + (u - 0.3) / 0.7 * W) + ',' + (Y0 - fn(u) * Hh)); }
      return pts.join(' ');
    }
    S.c4 = [
      [function (u) { return u; }, C.a, '任意の選好：Ω(n)', 0.92],
      [function (u) { return 0.55 * Math.sqrt(u); }, C.b, '分離可能：O*(√n)', 0.5],
      [function (u) { return 0.06 + 0.12 * Math.log(1 + 9 * u) / Math.log(10); }, C.b, '階層あり：O(log⁴ n)', 0.18]
    ].map(function (c, i) {
      var g = el('g', {}, g4);
      el('polyline', { points: curve(c[0]), fill: 'none', stroke: c[1], 'stroke-width': 3, 'stroke-dasharray': i === 2 ? '8 5' : '' }, g);
      T(g, X0 + W + 8, Y0 - c[3] * Hh + 5, c[2], { 'font-size': 14, 'font-weight': 600, fill: c[1] });
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 120, 150, '2 回のやりとりで', C.b, [['階層のある市場：', 14], ['各自が目標の階層の', 14], ['少数に私的な合図を', 14], ['送り、合図でつながった', 14], ['相手だけで受入保留', 14], ['（定理 3）', 14, C.muted]]);
    TZ.note(g4, '模式図（曲線は増え方の次数を示すだけで、値は持たない）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['分離可能な市場（CEDA）', '1 人あたり O*(√n)'], ['階層のある市場（2 回）', '1 人あたり O(log⁴ n)']],
      venue: 'MANAGEMENT SCIENCE 2020', title: ['Clearing Matching Markets Efficiently:', 'Informative Signals and', 'Match Recommendations'], tsize: 28,
      sub: '情報を持つ合図と相互の推薦で、マッチング市場を効率よく清算する', authors: ['Itai Ashlagi, Mark Braverman, Yash Kanoria, Peng Shi'], url: 'doi.org/10.1287/mnsc.2018.3265'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.forEach(function (l) { l.el.setAttribute('opacity', seg(t, l.t0, l.t0 + 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.lb2.setAttribute('opacity', seg(t, 8.6, 9.2));
    S.sep2.setAttribute('opacity', seg(t, 10.4, 11.0));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.s3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 1.1, 17.1 + i * 1.1)); });
    S.p3.setAttribute('opacity', seg(t, 21.2, 22.0));
    S.c4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 25.6 + i * 1.2, 26.2 + i * 1.2)); });
    S.p4.setAttribute('opacity', seg(t, 29.2, 30.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
