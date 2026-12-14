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
// teaser-scenes.js — Li, Ye, Zhou, Zha, Learning to Match via Inverse Optimal Transport (JMLR 2019). Unofficial
// explainer. Scenes 1-3 are schematics with explainer-chosen toy matrices (labelled 模式図). Scene 4 uses the cost
// distances in Section 6.1.2 and Table 1 (marriage data) of the paper (arXiv v3).
// Colours: orange = IOT (hard marginals) and conventional recommenders; blue = RIOT.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '観測されたマッチングの行列には雑音や欠けがあり、どの相手も限られた数としか組めない。', en: '' },
    { ja: 'この行列を、特徴から決まるコストのもとでの<span class="B">正則化つき最適輸送の解</span>とみなし、コストを逆に推定する。', en: '' },
    { ja: '<span class="A">周辺分布を観測値に固定する IOT</span> は誤差に弱い。<span class="B">RIOT</span> はワッサースタイン距離で緩める。', en: '' },
    { ja: '合成データではコストの誤差がほぼ半分になり、結婚のデータでは通常の推薦手法より予測の誤差が小さかった。', en: '' },
    { ja: '最適輸送をマッチングの観測のモデルとして使い、両側の作用をデータから学んだ研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var N = 6, CS = 40;

  function plan(seed, noise) {
    var r = H.rng(seed), M = [];
    for (var i = 0; i < N; i++) { M.push([]); for (var j = 0; j < N; j++) {
      var d = Math.abs(i - j), v = Math.exp(-0.9 * d) + noise * r();
      M[i].push(v);
    } }
    return M;
  }
  function heat(g, x0, y0, M, color, label) {
    var cells = [], mx = 0;
    M.forEach(function (row) { row.forEach(function (v) { mx = Math.max(mx, v); }); });
    if (label) T(g, x0, y0 - 14, label, { 'font-size': 15, fill: C.muted });
    M.forEach(function (row, i) { row.forEach(function (v, j) {
      cells.push(el('rect', { x: x0 + j * CS, y: y0 + i * CS, width: CS - 3, height: CS - 3, rx: 3, fill: color, 'fill-opacity': 0.08 + 0.85 * v / mx }, g));
    }); });
    return cells;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: observed matching =====
    var g1 = S.g[0];
    var obs = plan(7, 0.45);
    obs[1][4] = 0; obs[4][0] = 0; obs[2][2] *= 0.3; // missing / corrupted entries
    S.h1 = heat(g1, 120, 130, obs, C.ink, '観測されたマッチング π̂（行：男性の型、列：女性の型）');
    T(g1, 120, 400, '濃いほど、その組の型の夫婦が多い', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 150, '観測されたマッチング', C.ink, [['どの型の人も、限られた数の', 15], ['相手としか組めない', 15], null, ['観測には雑音や', 15, C.muted], ['欠けた値がある', 15, C.muted]]);
    TZ.note(g1, '模式図（値は解説者が置いた例）');

    // ===== scene 2: forward model and inverse =====
    var g2 = S.g[1];
    var bx = [[60, '特徴 u, v'], [250, 'コスト C = f(uᵀ A v)'], [500, '正則化つき最適輸送'], [740, 'マッチング π']];
    S.box2 = bx.map(function (b, k) {
      var gg = el('g', {}, g2);
      el('rect', { x: b[0], y: 150, width: k === 1 ? 210 : (k === 2 ? 200 : 160), height: 60, rx: 10, fill: k === 1 ? C.bsoft : '#fff', stroke: k === 1 ? C.b : C.ink, 'stroke-width': 1.6 }, gg);
      T(gg, b[0] + (k === 1 ? 105 : (k === 2 ? 100 : 80)), 186, b[1], { 'font-size': 15, 'font-weight': 600, fill: k === 1 ? C.b : C.ink, 'text-anchor': 'middle' });
      return gg;
    });
    S.ar2 = el('g', {}, g2);
    [[220, 250], [460, 500], [700, 740]].forEach(function (a) {
      el('line', { x1: a[0], x2: a[1] - 6, y1: 180, y2: 180, stroke: C.ink, 'stroke-width': 1.6 }, S.ar2);
      el('path', { d: 'M' + (a[1] - 6) + ',174 L' + a[1] + ',180 L' + (a[1] - 6) + ',186 Z', fill: C.ink }, S.ar2);
    });
    T(S.ar2, 600, 240, 'Sinkhorn 法で解く', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.inv2 = el('g', {}, g2);
    el('path', { d: 'M820,215 C820,320 360,320 360,215', fill: 'none', stroke: C.b, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }, S.inv2);
    el('path', { d: 'M354,224 L360,212 L366,224 Z', fill: C.b }, S.inv2);
    T(S.inv2, 590, 340, '逆問題：観測 π̂ の対数尤度が最大になる A を学ぶ', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.t2 = T(g2, 80, 420, 'A は両側の特徴の組み合わせの効きを表す。学んだ A で、新しい集団のマッチングも予測できる', { 'font-size': 15, fill: C.ink });
    TZ.note(g2, '模式図');

    // ===== scene 3: IOT vs RIOT marginals =====
    var g3 = S.g[2];
    T(g3, 60, 90, '行の和（男性の型の分布）：観測には誤差がある', { 'font-size': 15, fill: C.muted });
    var truth = [0.22, 0.18, 0.16, 0.16, 0.14, 0.14], seen = [0.30, 0.10, 0.20, 0.12, 0.18, 0.10], riot = [0.25, 0.15, 0.18, 0.14, 0.15, 0.13];
    S.m3 = [];
    function bars(x0, label, vals, color, t0) {
      T(g3, x0, 140, label, { 'font-size': 15, 'font-weight': 650, fill: color });
      vals.forEach(function (v, i) {
        var h = v * 700, x = x0 + i * 34;
        el('rect', { x: x, y: 360 - truth[i] * 700, width: 26, height: truth[i] * 700, fill: 'none', stroke: C.muted, 'stroke-dasharray': '3 3' }, g3);
        var r = el('rect', { x: x, y: 360, width: 26, height: 0, fill: color, 'fill-opacity': 0.85 }, g3);
        S.m3.push({ r: r, h: h, t0: t0 + i * 0.12 });
      });
    }
    bars(60, 'IOT：観測の値に固定', seen, C.a, 16.6);
    bars(330, 'RIOT：ずれを罰則で許す', riot, C.b, 18.2);
    T(g3, 60, 390, '点線：真の分布（解説者が置いた例）', { 'font-size': 14, fill: C.muted });
    S.f3 = T(g3, 60, 440, '目的 = −Σ π̂ log π + δ ×（観測の周辺分布からのワッサースタイン距離）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, 640, 160, '周辺分布を緩める', C.b, [['観測の周辺分布の誤差は', 15], ['マッチングとコストの', 15], ['誤差に残る（命題 3、5）', 15], null, ['欠けた値があっても', 15, C.muted], ['距離が定義できる', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    T(g4, 60, 70, '合成データ：学んだコストと真のコストの距離', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b4 = TZ.pairs(g4, { x0: 200, x1: 560, v0: 0, v1: 10, y0: 100, rowH: 60, rows: [{ label: 'IOT / RIOT', a: 8.4623, b: 4.7075, la: 'IOT 8.46', lb: 'RIOT 4.71' }], t0: 24.6, ticks: [0, 5, 10] });
    T(g4, 60, 250, '結婚のデータ：予測の RMSE（×10⁻⁴、論文 Table 1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rm = [['SVD', 29.9], ['PMF', 8.4], ['FM', 3.6], ['itemKNN', 2.4], ['RIOT', 2.3]];
    S.r4 = [];
    rm.forEach(function (d, k) {
      var y = 270 + k * 40, col = d[0] === 'RIOT' ? C.b : C.a, w = d[1] * 14;
      T(g4, 190, y + 22, d[0], { 'font-size': 15, fill: col, 'text-anchor': 'end' });
      var r = el('rect', { x: 200, y: y + 6, width: 0, height: 24, fill: col }, g4);
      var lab = el('text', { x: 200 + w + 8, y: y + 24, 'font-size': 14, 'font-weight': 600, fill: col }, g4);
      lab.textContent = d[1].toFixed(1);
      S.r4.push({ rect: r, lab: lab, w: w, t0: 26.6 + k * 0.35 });
    });
    S.p4 = TZ.panel(g4, 700, 280, '', C.ink, [['Random は 54.5', 14, C.muted], ['（図の外）', 14, C.muted]]);
    TZ.note(g4, '論文 6.1.2 節と Table 1 の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['コストの誤差（合成データ）', '8.46 → 4.71'], ['結婚のデータの RMSE', '2.3（×10⁻⁴）']],
      venue: 'JMLR 2019', title: ['Learning to Match via', 'Inverse Optimal Transport'], tsize: 32,
      sub: '逆最適輸送によるマッチングの学習', authors: ['Ruilin Li, Xiaojing Ye, Haomin Zhou, Hongyuan Zha'], url: 'jmlr.org/papers/v20/18-700.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.h1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.6 + i * 0.05, 1.0 + i * 0.05)); });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.box2.forEach(function (b, k) { b.setAttribute('opacity', seg(t, 8.5 + k * 0.6, 9.0 + k * 0.6)); });
    S.ar2.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.inv2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.t2.setAttribute('opacity', seg(t, 13.0, 13.6));
    S.m3.forEach(function (m) {
      var h = m.h * H.ease(seg(t, m.t0, m.t0 + 0.6));
      m.r.setAttribute('height', h); m.r.setAttribute('y', 360 - h);
    });
    S.f3.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.p3.setAttribute('opacity', seg(t, 19.4, 20.2));
    TZ.renderBars(S.b4, t);
    S.r4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
