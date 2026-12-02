// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Soma, Kakimura, Inaba, Kawarabayashi, Optimal Budget Allocation: Theoretical Guarantee
// and Efficient Algorithm (ICML 2014). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図); scene 3 runs the paper's Algorithm 2 (one unit at a time,
// gain = p_s^(b(s)+1) * phi(s)) on a toy graph. Scene 4 uses numbers stated in the paper's text.
// Colours: orange = the set-function view / simple heuristics; blue = lattice submodularity and greedy.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'チャネルに予算を何単位ずつ配るかで、影響を受ける顧客の期待数が決まる（Alon らのモデル）。', en: '' },
    { ja: '同じチャネルに何単位も配れるので、目的は<span class="A">集合ではなく整数ベクトルの関数</span>になる。', en: '' },
    { ja: '<span class="B">増え方が最大のチャネルに1単位ずつ配る貪欲法</span>で、(1−1/e) 近似がほぼ線形時間で求まる。', en: '' },
    { ja: 'チャネル 20万・顧客 200万の合成グラフで、1,000 単位の配分が平均 3.36 秒で終わった。', en: '' },
    { ja: '予算配分を整数格子上の劣モジュラ最大化として、近似の保証つきで解いた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 660;

  // toy graph: 4 channels, 8 customers
  var CH = ['A', 'B', 'C', 'D'];
  var P0 = [0.5, 0.35, 0.6, 0.3], R = [0.6, 0.8, 0.4, 0.9];
  var NB = [[0, 1, 2], [2, 3, 4, 5], [5, 6], [1, 4, 6, 7]];
  function p(s, i) { return P0[s] * Math.pow(R[s], i); }   // i = 0,1,... : nonincreasing
  // run Algorithm 2 for 5 units, record gains before each step
  var STEPS = (function () {
    var b = [0, 0, 0, 0], phi = [1, 1, 1, 1, 1, 1, 1, 1], out = [];
    for (var k = 0; k < 5; k++) {
      var gains = CH.map(function (_, s) {
        var ps = NB[s].reduce(function (a, t) { return a + phi[t]; }, 0);
        return p(s, b[s]) * ps;
      });
      var best = 0; gains.forEach(function (g, s) { if (g > gains[best]) best = s; });
      out.push({ b: b.slice(), gains: gains, best: best, phi: phi.slice() });
      NB[best].forEach(function (t) { phi[t] *= 1 - p(best, b[best]); });
      b[best]++;
    }
    out.push({ b: b.slice(), gains: null, best: -1, phi: phi.slice() });
    return out;
  })();

  function graph(g, x0, x1, y0) {
    var o = { ch: [], cu: [], units: [] };
    NB.forEach(function (ns, s) {
      ns.forEach(function (t) {
        el('line', { x1: x0, y1: y0 + s * 90, x2: x1, y2: y0 - 20 + t * 45, stroke: C.hair, 'stroke-width': 1.6 }, g);
      });
    });
    CH.forEach(function (c, s) {
      o.ch.push(el('circle', { cx: x0, cy: y0 + s * 90, r: 20, fill: C.ink }, g));
      el('text', { x: x0, y: y0 + s * 90 + 6, 'font-size': 17, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' }, g).textContent = c;
      var us = [];
      for (var k = 0; k < 4; k++) us.push(el('rect', { x: x0 - 52 - k * 18, y: y0 + s * 90 - 7, width: 14, height: 14, rx: 2, fill: C.b }, g));
      o.units.push(us);
    });
    for (var t = 0; t < 8; t++) {
      o.cu.push(el('circle', { cx: x1, cy: y0 - 20 + t * 45, r: 14, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g));
    }
    return o;
  }
  function paint(o, st) {
    o.units.forEach(function (us, s) { us.forEach(function (u, k) { u.setAttribute('opacity', k < st.b[s] ? 1 : 0); }); });
    o.cu.forEach(function (c, t) { c.setAttribute('fill', H.mix('#FFFFFF', C.b, 1 - st.phi[t])); });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 70, 'チャネル', { 'font-size': 15, fill: C.muted });
    T(g1, 420, 70, '顧客', { 'font-size': 15, fill: C.muted });
    S.G1 = graph(g1, 200, 440, 120);
    S.p1 = TZ.panel(g1, PX, 140, '予算配分の問題', C.ink, [['青い四角 = 予算 1 単位', 15, C.b], ['1 単位ごとに、つながる顧客へ', 15], ['確率 p で働きかける', 15], null, ['色の濃さ = 影響を受ける確率', 15, C.muted], ['目的：期待人数の最大化', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 90, '集合：どのチャネルを選ぶか', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    T(g2, 70, 125, '{A, C, D}', { 'font-size': 26, fill: C.ink });
    S.v2 = el('g', {}, g2);
    T(S.v2, 70, 210, '整数ベクトル：何単位ずつ配るか', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(S.v2, 70, 248, 'b = (2, 0, 1, 3)', { 'font-size': 26, fill: C.a });
    S.d2 = el('g', {}, g2);
    T(S.d2, 70, 320, '1 単位足したときの増え方（同じチャネル）', { 'font-size': 15, fill: C.muted });
    [[0.2, 0.35, 0.5], [0.5, 0.35, 0.2]].forEach(function (hs, j) {
      var x = 90 + j * 260;
      hs.forEach(function (h, k) {
        el('rect', { x: x + k * 50, y: 470 - h * 220, width: 36, height: h * 220, rx: 3, fill: j ? C.b : C.a }, S.d2);
        T(S.d2, x + k * 50 + 18, 492, String(k + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      });
      T(S.d2, x + 70, 520, j ? '確率が増えない → 逓減' : '確率が増える → 逓減しない', { 'font-size': 14, fill: j ? C.b : C.a, 'text-anchor': 'middle' });
    });
    S.p2 = TZ.panel(g2, PX, 140, '整数格子上の劣モジュラ性', C.a, [['f(x)+f(y) ≥ f(x∨y)+f(x∧y)', 15], null, ['集合関数と違い、', 15], ['収穫逓減は付いてこない', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: greedy (Algorithm 2) on the toy graph =====
    var g3 = S.g[2];
    S.G3 = graph(g3, 200, 440, 120);
    T(g3, PX, 110, '1 単位足したときの増え方', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.bars = CH.map(function (c, s) {
      var y = 150 + s * 50;
      T(g3, PX, y + 20, c, { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      return { r: el('rect', { x: PX + 24, y: y + 4, width: 0, height: 22, rx: 3, fill: C.gray }, g3),
               v: el('text', { x: PX + 30, y: y + 21, 'font-size': 14, fill: C.ink }, g3) };
    });
    S.step3 = el('text', { x: PX, y: 380, 'font-size': 16, fill: C.ink }, g3);
    T(g3, PX, 420, '最大のチャネルに 1 単位足し、', { 'font-size': 15, fill: C.muted });
    T(g3, PX, 444, 'これを B 回繰り返す', { 'font-size': 15, fill: C.muted });
    TZ.note(g3, '模式図（論文の Algorithm 2 を小さなグラフで実行）');

    // ===== scene 4: numbers from the text =====
    var g4 = S.g[3];
    T(g4, 70, 80, '合成グラフ（次数はべき乗則、γ = 2.0）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.n4 = [['チャネル', '200,000'], ['顧客', '2,000,000'], ['辺', '約 8,000,000']].map(function (r, i) {
      var g = el('g', {}, g4);
      T(g, 90, 140 + i * 50, r[0], { 'font-size': 17, fill: C.muted });
      T(g, 400, 140 + i * 50, r[1], { 'font-size': 22, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      return g;
    });
    S.big4 = el('g', {}, g4);
    T(S.big4, 90, 330, '予算 1,000 単位の配分', { 'font-size': 17, fill: C.muted });
    S.sec4 = el('text', { x: 90, y: 410, 'font-size': 64, 'font-weight': 700, fill: C.b }, S.big4);
    T(S.big4, 90, 450, 'グラフの生成を含む平均（Xeon E5-2690 2.9GHz）', { 'font-size': 14, fill: C.muted });
    S.p4 = TZ.panel(g4, PX, 140, '計算時間', C.b, [['一般の場合', 15, C.muted], ['O(B⁵|S|⁴θ)', 16, C.ink, 600], null, ['確率が増えない場合', 15, C.muted], ['O(B(|S|+|T|+|E|))', 16, C.b, 600]]);
    TZ.note(g4, '論文の本文の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['近似の比', '1 − 1/e'], ['約800万辺の配分', '平均 3.36 秒']],
      venue: 'ICML 2014', title: ['Optimal Budget Allocation: Theoretical', 'Guarantee and Efficient Algorithm'], tsize: 30,
      sub: '最適な予算配分：理論的な保証と効率のよいアルゴリズム', authors: ['T. Soma, N. Kakimura, K. Inaba, K. Kawarabayashi'], url: 'proceedings.mlr.press/v32/soma14.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: units arrive, customers get coloured
    var k1 = Math.max(0, Math.min(5, Math.floor((t - 1.5) / 0.9)));
    paint(S.G1, STEPS[k1]);
    S.p1.setAttribute('opacity', seg(t, 1.0, 1.8));
    // scene 2
    S.v2.setAttribute('opacity', seg(t, 9.6, 10.4));
    S.d2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.p2.setAttribute('opacity', seg(t, 10.6, 11.4));
    // scene 3: one greedy step every 1.2 s
    var k = Math.max(0, Math.min(5, Math.floor((t - 17.2) / 1.2)));
    var st = STEPS[Math.min(k, 4)];
    paint(S.G3, STEPS[k]);
    var gmax = 1.6;
    S.bars.forEach(function (b, s) {
      var g = st.gains[s];
      b.r.setAttribute('width', 180 * g / gmax);
      b.r.setAttribute('fill', s === st.best ? C.b : C.gray);
      b.v.setAttribute('x', PX + 30 + 180 * g / gmax);
      b.v.textContent = g.toFixed(2);
    });
    S.step3.textContent = k < 5 ? (k + 1) + ' 単位目 → ' + CH[st.best] : '5 単位を配り終えた';
    // scene 4
    S.n4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.5, 25.1 + i * 0.5)); });
    S.big4.setAttribute('opacity', seg(t, 26.4, 27));
    S.sec4.textContent = (3.36 * seg(t, 26.6, 28.2)).toFixed(2) + ' 秒';
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
