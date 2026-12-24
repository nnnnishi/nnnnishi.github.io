// ---- shared helpers for the explainer teasers (Japanese-only pages) ----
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
  // a row of slot cells (one resource's timeline). returns array of rects; fill set in render or here
  // o: {x, y, n, w, h, label, states:[0 free | 1 booked | 2 highlight-a | 3 highlight-b], gap}
  function slots(g, o) {
    var cells = [], gap = o.gap == null ? 3 : o.gap;
    if (o.label) T(g, o.x - 12, o.y + o.h / 2 + 6, o.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    for (var k = 0; k < o.n; k++) {
      var s = o.states ? o.states[k] : 0;
      cells.push(el('rect', { x: o.x + k * o.w, y: o.y, width: o.w - gap, height: o.h, rx: 4,
        fill: s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : '#fff', stroke: s ? 'none' : C.hair, 'stroke-width': 1.4 }, g));
    }
    return cells;
  }
  function fillOf(s) { return s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : s === 4 ? '#FCEBDF' : s === 5 ? C.bsoft : '#fff'; }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree, slots: slots, fillOf: fillOf };
})();
// =====================================================================
// teaser-scenes.js — Puthiya Parambath et al., A Coverage-Based Approach to Recommendation Diversity (RecSys 2016).
// Unofficial explainer. Scenes 1-3 are schematics; the numbers in scene 3 are an example made for this page.
// Scene 4 plots values printed in Tables 1 and 2 of the paper (k = 10).
// Colours: orange = separate relevance/diversity terms, or plain sums; blue = saturating coverage.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '従来の並べ替えは<span class="A">関連度と多様性を別々に測り</span>、重みで釣り合わせる。', en: '' },
    { ja: '論文は高く評価したアイテムを<span class="B">推薦がどれだけ広く覆うか</span>だけを見る。', en: '' },
    { ja: '似た2件目では被覆が<span class="B">あまり伸びない</span>ので、別の好みに合う候補が選ばれる。', en: '' },
    { ja: 'MovieLens では関連度も多様性も上がったが、Yahoo! Movies での差は小さかった。', en: '' },
    { ja: '覆う対象が関連度を、飽和する関数が多様性を受け持つ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: slider =====
    var g1 = S.g[0];
    [['関連度の項', 90], ['多様性の項', 380]].forEach(function (r, i) {
      el('rect', { x: r[1], y: 90, width: 210, height: 200, rx: 10, fill: '#fff', stroke: C.hair, 'stroke-width': 1.6 }, g1);
      T(g1, r[1] + 105, 76, r[0], { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
      S['r' + i] = el('rect', { x: r[1] + 55, y: 270, width: 100, height: 0, rx: 4, fill: C.a }, g1);
    });
    el('line', { x1: 140, x2: 540, y1: 370, y2: 370, stroke: C.gray, 'stroke-width': 6, 'stroke-linecap': 'round' }, g1);
    S.kn = el('circle', { cx: 340, cy: 370, r: 15, fill: C.a }, g1);
    T(g1, 340, 426, '重み λ は人が決める', { 'font-size': 19, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
    S.p1 = TZ.panel(g1, 690, 130, 'MMR などの並べ替え', C.a, [['関連度の高い候補を出し、', 16], ['2つの項を足した', 16], ['目的関数で並べ替える', 16], null, ['一方を重く見ると、', 16], ['他方は軽くなる', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: coverage graph =====
    var g2 = S.g[1];
    T(g2, 150, 58, '高く評価した映画', { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
    T(g2, 500, 58, '推薦する映画', { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
    var LY = [110, 190, 300, 380], RY = [150, 340];
    S.e2 = [];
    [[0, 0, 7], [1, 0, 9], [2, 1, 8], [3, 1, 6], [2, 0, 1.5], [1, 1, 1.5]].forEach(function (e) {
      S.e2.push({ k: e[1], el: el('line', { x1: 172, y1: LY[e[0]], x2: 474, y2: RY[e[1]], stroke: C.b, 'stroke-opacity': 0.45, 'stroke-width': e[2] }, g2) });
    });
    S.n2 = LY.map(function (y, i) {
      var c = el('circle', { cx: 150, cy: y, r: 24, fill: '#fff', stroke: C.muted, 'stroke-width': 2.2 }, g2);
      T(g2, 108, y + 6, i < 2 ? 'SF' : '恋愛', { 'font-size': 16, 'text-anchor': 'end', fill: C.muted });
      return { c: c, k: i < 2 ? 0 : 1 };
    });
    S.m2 = RY.map(function (y, i) {
      var g = el('g', {}, g2);
      el('rect', { x: 474, y: y - 24, width: 52, height: 48, rx: 8, fill: C.b }, g);
      T(g, 500, y + 7, String(i + 1), { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle', fill: '#fff' });
      return g;
    });
    T(g2, 320, 450, '線の太さは類似度', { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
    S.p2 = TZ.panel(g2, 690, 130, '被覆', C.b, [['高く評価した映画に', 16], ['似ていれば、覆える', 16], ['→ 関連度', 16, C.b, 600], null, ['まだ覆っていない映画を', 16], ['覆うほうが得になる', 16], ['→ 多様性', 16, C.b, 600]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: example =====
    var g3 = S.g[2], sc = 230;
    T(g3, 70, 56, '2件のリストの被覆', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b3 = [];
    [['類似度の単純な合計', C.a, [['x と y', 1.90], ['x と z', 1.70]], 0], ['飽和する関数（γ = 0.5）', C.b, [['x と y', 1.35], ['x と z', 1.51]], 1]].forEach(function (r, j) {
      var y = 100 + j * 180;
      T(g3, 70, y, r[0], { 'font-size': 18, 'font-weight': 650, fill: r[1] });
      r[2].forEach(function (b, i) {
        var yy = y + 18 + i * 48, win = i === r[3];
        T(g3, 70, yy + 24, b[0], { 'font-size': 17, fill: C.ink });
        var rect = el('rect', { x: 140, y: yy, width: 0, height: 36, rx: 4, fill: win ? r[1] : C.gray }, g3);
        var lab = T(g3, 140 + b[1] * sc + 10, yy + 25, b[1].toFixed(2) + (win ? '（選ばれる）' : ''), { 'font-size': 17, 'font-weight': win ? 700 : 400, fill: win ? r[1] : C.muted });
        S.b3.push({ r: rect, l: lab, w: b[1] * sc, t: 17.4 + j * 2.2 + i * 0.5 });
      });
    });
    S.p3 = TZ.panel(g3, 740, 110, '候補の3件', C.ink, [['x：A によく似る', 16], ['y：A によく似る', 16], ['z：B に似る', 16], null, ['利用者は A と B を', 16], ['高く評価した', 16]]);
    TZ.note(g3, '解説者が置いた例の計算');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 270, 56, 'MMR（λ = 0.1）', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    T(g4, 430, 56, '被覆（γ = 0.1）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.b4 = TZ.pairs(g4, { x0: 270, x1: 620, v0: 0, v1: 80, y0: 88, rowH: 88, t0: 25, dt: 0.7, ticks: [0], fmt: function (v) { return v + '%'; },
      rows: [{ label: 'MovieLens ジャンル網羅', a: 67.12, b: 70.04, la: '67.12', lb: '70.04' }, { label: 'MovieLens DCG', a: 31.83, b: 34.86, la: '31.83', lb: '34.86' },
        { label: 'Yahoo! ジャンル網羅', a: 72.61, b: 73.61, la: '72.61', lb: '73.61' }, { label: 'Yahoo! DCG', a: 13.59, b: 12.92, la: '13.59', lb: '12.92' }] });
    S.p4 = TZ.panel(g4, 720, 130, '上位 10 件の評価', C.ink, [['ジャンル網羅は多様性、', 16], ['DCG は関連度を見る', 16], ['（大きいほどよい）', 16], null, ['Yahoo! Movies の DCG は', 16], ['MMR に少し届かない', 16]]);
    TZ.note(g4, '論文の Table 1、Table 2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['目的関数', '高評価アイテムの被覆'], ['貪欲法の保証', '最適値の 1 − 1/e 倍以上']],
      venue: 'RecSys 2016', title: ['A Coverage-Based Approach to Recommendation', 'Diversity On Similarity Graph'], tsize: 30,
      sub: '類似度グラフ上の被覆による推薦の多様化', authors: ['Shameem A Puthiya Parambath, Nicolas Usunier, Yves Grandvalet'], url: 'doi.org/10.1145/2959100.2959149'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k = 0.5 + 0.35 * seg(t, 1.4, 2.8) - 0.7 * seg(t, 3.2, 5.0) + 0.35 * seg(t, 5.4, 6.8);
    [k, 1 - k].forEach(function (v, i) { S['r' + i].setAttribute('height', v * 170); S['r' + i].setAttribute('y', 280 - v * 170); });
    S.kn.setAttribute('cx', 540 - k * 400);
    S.p1.setAttribute('opacity', seg(t, 2.4, 3.1));
    var a = [seg(t, 9.2, 9.9), seg(t, 11.0, 11.7)];
    S.m2.forEach(function (g, i) { g.setAttribute('opacity', a[i]); });
    S.e2.forEach(function (e) { e.el.setAttribute('opacity', a[e.k]); });
    S.n2.forEach(function (n) { n.c.setAttribute('fill', H.mix('#FFFFFF', '#9DB8F5', a[n.k])); n.c.setAttribute('stroke', H.mix(C.muted, C.b, a[n.k])); });
    S.p2.setAttribute('opacity', seg(t, 10.0, 10.7));
    S.b3.forEach(function (b) { b.r.setAttribute('width', b.w * seg(t, b.t, b.t + 0.8)); b.l.setAttribute('opacity', seg(t, b.t + 0.6, b.t + 1.0)); });
    S.p3.setAttribute('opacity', seg(t, 16.7, 17.3));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 27.8, 28.5));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
