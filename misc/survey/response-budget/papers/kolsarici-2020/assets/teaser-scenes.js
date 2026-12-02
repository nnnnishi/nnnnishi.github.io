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
// teaser-scenes.js — Kolsarici, Vakratsas, Naik, The Anatomy of the Advertising Budget Decision
// (Journal of Marketing Research 2020). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 draws the budget shares of the paper's Table 8.
// Colours: orange = heuristics (A/S ratio, competitive parity); blue = analytics (baseline, experimentation).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '広告予算は<span class="B">分析</span>と<span class="A">経験則</span>を混ぜて決まる。論文は決め方を4つに分ける。', en: '' },
    { ja: '広告の効果は時間で変わる。効果が不確実なときほど、学ぶための実験的な支出を増やすのが双対制御の考え方。', en: '' },
    { ja: '実際の予算を4つの部分の和とみなし、売上の反応と同時に状態空間モデルで推定する。', en: '' },
    { ja: '8ブランドの予算の内訳は大きく違い、不確実性の高いハイブリッド車で実験の割合が大きかった。', en: '' },
    { ja: '実際の広告予算がどう決まっているかを、市場のデータから読み解いた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  var COLS = [C.b, '#7EA0EE', C.a, '#E8A27F'];   // baseline, experimentation, A/S ratio, competitive parity
  var NAMES = ['基礎の支出', '適応的な実験', '売上比率', '競合対抗'];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: four ways =====
    var g1 = S.g[0];
    var DESC = [['利益を最大にする量', '分析'], ['効果が不確実なほど多く', '分析'], ['売上の何%', '経験則'], ['市場シェアに見合う広告シェア', '経験則']];
    S.c1 = NAMES.map(function (n, i) {
      var g = el('g', {}, g1), x = 70 + (i % 2) * 280, y = 110 + Math.floor(i / 2) * 170;
      el('rect', { x: x, y: y, width: 250, height: 130, rx: 12, fill: '#fff', stroke: COLS[i], 'stroke-width': 2.4 }, g);
      T(g, x + 18, y + 36, DESC[i][1], { 'font-size': 14, fill: i < 2 ? C.b : C.a });
      T(g, x + 18, y + 70, n, { 'font-size': 20, 'font-weight': 650, fill: C.ink });
      T(g, x + 18, y + 104, DESC[i][0], { 'font-size': 15, fill: C.muted });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 140, '「複数の杭を打つ」', C.ink, [['経営者は決め方を', 15], ['組み合わせて使う', 15], null, ['最適から外れても、', 15, C.muted], ['限定合理性のもとでは', 15, C.muted], ['筋が通ることがある', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: time-varying effectiveness with band =====
    var g2 = S.g[1];
    var X0 = 80, Y0 = 100, W = 500, HH = 180;
    var rnd = H.rng(11), beta = [], sd = [], b = 0.5;
    for (var k = 0; k <= 40; k++) { b += (rnd() - 0.5) * 0.06; beta.push(b); sd.push(0.06 + 0.16 * Math.exp(-Math.pow((k - 26) / 6, 2))); }
    function px(k) { return X0 + k / 40 * W; }
    function py(v) { return Y0 + HH - v * HH; }
    var up = '', lo = '';
    beta.forEach(function (v, k) { up += (k ? 'L' : 'M') + px(k).toFixed(1) + ',' + py(v + sd[k]).toFixed(1); });
    for (var k2 = 40; k2 >= 0; k2--) lo += 'L' + px(k2).toFixed(1) + ',' + py(beta[k2] - sd[k2]).toFixed(1);
    S.band = el('path', { d: up + lo + 'Z', fill: C.b, 'fill-opacity': 0.15 }, g2);
    var line = ''; beta.forEach(function (v, k) { line += (k ? 'L' : 'M') + px(k).toFixed(1) + ',' + py(v).toFixed(1); });
    S.bl = el('path', { d: line, fill: 'none', stroke: C.b, 'stroke-width': 2.4 }, g2);
    T(g2, X0, Y0 - 14, '広告の効果 βₜ の推定と不確実さ σ²βₜ', { 'font-size': 15, fill: C.muted });
    el('line', { x1: X0, y1: Y0 + HH, x2: X0 + W, y2: Y0 + HH, stroke: C.ink, 'stroke-width': 1.2 }, g2);
    // experimental spending bars below
    S.ex = [];
    var Y1 = 330;
    T(g2, X0, Y1 - 12, '実験的な支出 γ₁σ²βₜ', { 'font-size': 15, fill: C.muted });
    for (var k3 = 0; k3 <= 40; k3 += 2) {
      var h = sd[k3] * 520;
      S.ex.push({ r: el('rect', { x: px(k3) - 7, y: Y1 + 140 - h, width: 14, height: h, fill: '#7EA0EE' }, g2), k: k3 });
    }
    el('line', { x1: X0, y1: Y1 + 140, x2: X0 + W, y2: Y1 + 140, stroke: C.ink, 'stroke-width': 1.2 }, g2);
    T(g2, X0 + W, Y1 + 164, '月', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.p2 = TZ.panel(g2, PX, 140, '双対制御', C.b, [['今の売上を上げる支出と', 15], ['効果を学ぶ支出', 15], null, ['不確実さが大きい時期ほど', 15, C.muted], ['実験の予算を多く取る', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: budget equation builds a stacked bar =====
    var g3 = S.g[2];
    T(g3, 70, 100, 'uₜ = u<tspan baseline-shift="sub" font-size="16">b</tspan> + γ₁σ²βₜ + γ₂Eₜ + γ₃Cₜ + Z′δ', { 'font-size': 24, fill: C.ink });
    var parts = [32, 22, 24, 22];
    S.st = [];
    var x = 80;
    parts.forEach(function (v, i) {
      var w = v * 5.2, g = el('g', {}, g3);
      el('rect', { x: x, y: 170, width: w - 3, height: 70, fill: COLS[i] }, g);
      T(g, x + w / 2, 268, NAMES[i], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      S.st.push(g); x += w;
    });
    T(g3, 120, 330, 'Eₜ：過去 11 か月の売上の平均', { 'font-size': 15, fill: C.muted });
    T(g3, 120, 358, 'Cₜ：前期の業界の広告費 × 前期の自社シェア', { 'font-size': 15, fill: C.muted });
    T(g3, 120, 386, 'σ²βₜ：カルマンフィルタが毎期返す分散', { 'font-size': 15, fill: C.muted });
    S.q3 = T(g3, 120, 440, '売上の式と一緒に最尤法で推定する', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    TZ.note(g3, '模式図（割合は例）');

    // ===== scene 4: Table 8 stacked bars =====
    var g4 = S.g[3];
    var DATA = [['Bud Light', [78, 1, 19, 2]], ['Budweiser', [16, 1, 78, 5]], ['Coors Light', [52, 1, 43, 4]], ['Miller Lite', [17, 1, 56, 26]],
                ['Yoplait', [4, 1, 53, 42]], ['Danone', [11, 1, 34, 54]], ['Prius', [1, 20, 33, 46]], ['Civic', [19, 41, 33, 7]]];
    T(g4, 70, 62, '広告予算の内訳（%、論文 Table 8）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var BX = 190, BW = 420;
    S.r4 = DATA.map(function (d, i) {
      var y = 84 + i * 44, g = el('g', {}, g4), xx = BX;
      T(g, BX - 12, y + 22, d[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      d[1].forEach(function (v, j) {
        var w = v / 100 * BW;
        el('rect', { x: xx, y: y + 4, width: Math.max(w - 1, 0), height: 26, fill: COLS[j] }, g);
        if (v >= 12) T(g, xx + w / 2, y + 23, String(v), { 'font-size': 14, fill: '#fff', 'text-anchor': 'middle', 'font-weight': 600 });
        xx += w;
      });
      return g;
    });
    var lg = el('g', {}, g4);
    NAMES.forEach(function (n, j) {
      var lx = 90 + j * 135;
      el('rect', { x: lx, y: 452, width: 14, height: 14, fill: COLS[j] }, lg);
      T(lg, lx + 20, 465, n, { 'font-size': 14, fill: C.ink });
    });
    S.p4 = TZ.panel(g4, PX + 10, 120, '実験に回すと', C.b, [['競合対抗の 50% を実験へ', 15], null, ['Prius   売上 +23.24%', 16, C.b, 600], ['Civic   売上 +11.89%', 16, C.b, 600], ['ビール・ヨーグルト', 15, C.muted], ['+0.97〜1.89%', 15, C.muted]]);
    S.lg4 = lg;
    TZ.note(g4, '論文 Table 8、Table 9 の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['実験の係数', '8ブランドすべてで正'], ['Prius で実験を増やすと', '売上 +23.24%']],
      venue: 'JOURNAL OF MARKETING RESEARCH 2020', title: ['The Anatomy of the', 'Advertising Budget Decision'], tsize: 32,
      sub: '広告予算の決定の解剖：分析と経験則は売上の成果をどう動かすか', authors: ['C. Kolsarici, D. Vakratsas, P. A. Naik'], url: 'doi.org/10.1177/0022243720907578'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.7, 1.4 + i * 0.7)); });
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    var k = seg(t, 8.6, 12.6);
    S.bl.setAttribute('stroke-dasharray', '2000'); S.bl.setAttribute('stroke-dashoffset', String(2000 - 600 * k));
    S.band.setAttribute('opacity', seg(t, 9.0, 10.0));
    S.ex.forEach(function (e) { e.r.setAttribute('opacity', seg(t, 8.6 + e.k / 40 * 4, 9.0 + e.k / 40 * 4)); });
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    S.st.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17.0 + i * 0.7, 17.6 + i * 0.7)); });
    S.q3.setAttribute('opacity', seg(t, 20.6, 21.2));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.35, 25.0 + i * 0.35)); });
    S.lg4.setAttribute('opacity', seg(t, 24.6, 25.2));
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
