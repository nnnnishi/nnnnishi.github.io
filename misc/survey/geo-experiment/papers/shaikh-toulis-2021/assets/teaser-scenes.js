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
    T(g, 480, 512, o.foot || '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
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
// teaser-scenes.js — Shaikh & Toulis, Randomization Tests in Observational Studies with Staggered
// Adoption of Treatment (JASA 2021; read as arXiv v3). Unofficial explainer.
// Scenes 1–4 are schematics (labelled 模式図) with 8 made-up units; the rejection rates quoted in
// scene 2 and the p-values on the title card are from the paper (Table 1 and Section 6).
// Colours: orange = uniform placebo weights; blue = Cox-model weights of the first adopter.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '単位ごとに施策の導入時期が違う。<span class="B">最初に導入した単位</span>に注目する。', en: '' },
    { ja: '並べ替え検定はどの単位も等しく最初になりえたとみなすが、<span class="A">導入が特徴に依存すると過剰に棄却する</span>。', en: '' },
    { ja: 'Cox モデルから、<span class="B">最初の導入者である確率 ω</span> ∝ exp(X′β) を推定する。', en: '' },
    { ja: '統計量が観測値以上になる単位の<span class="B">重みを足したもの</span>が p 値になる。', en: '' },
    { ja: '段階的な導入の観察データで、導入時期のモデルに基づくランダム化検定を行う。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // 8 schematic units: adoption week (null = not yet), covariate x in [0,1], statistic s
  var U = [
    { n: 'A', adopt: 5, x: 0.90, s: 0.62 },
    { n: 'B', adopt: 9, x: 0.80, s: 0.71 },
    { n: 'C', adopt: 13, x: 0.65, s: 0.35 },
    { n: 'D', adopt: 16, x: 0.55, s: 0.48 },
    { n: 'E', adopt: 19, x: 0.40, s: 0.22 },
    { n: 'F', adopt: 22, x: 0.30, s: 0.55 },
    { n: 'G', adopt: null, x: 0.20, s: 0.15 },
    { n: 'H', adopt: null, x: 0.10, s: 0.30 }
  ];
  var NW = 24;
  var wsum = 0; U.forEach(function (u) { u.w = Math.exp(3 * u.x); wsum += u.w; });
  U.forEach(function (u) { u.w /= wsum; });

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: staggered adoption grid =====
    var g1 = S.g[0], X0 = 120, Y0 = 70, CW = 20, CH = 42;
    S.c1 = [];
    U.forEach(function (u, i) {
      T(g1, X0 - 14, Y0 + i * CH + 26, '単位 ' + u.n, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      for (var k = 0; k < NW; k++) {
        var on = u.adopt != null && k >= u.adopt;
        var r = el('rect', { x: X0 + k * CW, y: Y0 + i * CH, width: CW - 3, height: CH - 8, rx: 3, fill: on ? C.b : '#fff', stroke: on ? 'none' : C.hair, 'stroke-width': 1.2 }, g1);
        S.c1.push({ r: r, k: k, on: on });
      }
    });
    S.hl1 = el('rect', { x: X0 - 70, y: Y0 - 5, width: NW * CW + 76, height: CH + 2, rx: 8, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g1);
    T(g1, X0, Y0 + 8 * CH + 22, '時間 →', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, X0 + NW * CW + 24, 120, '最初の導入者', C.b, [['I₁ = A（時刻 T₍₁₎）', 16], null, ['他の単位は', 15], ['まだ処置されていない', 15], null, ['G, H は観測期間内に', 15, C.muted], ['導入しない（打ち切り）', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: uniform weights =====
    var g2 = S.g[1], BX = 110, BY = 420, BW = 46, BG = 12, BHmax = 600;
    el('line', { x1: BX - 10, x2: BX + 8 * (BW + BG), y1: BY, y2: BY, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.b2 = U.map(function (u, i) {
      var cx = BX + i * (BW + BG);
      T(g2, cx + BW / 2, BY + 22, u.n, { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      el('circle', { cx: cx + BW / 2, cy: BY + 46, r: 6 + 10 * u.x, fill: C.gray }, g2);
      return el('rect', { x: cx, y: BY, width: BW, height: 0, fill: C.a }, g2);
    });
    T(g2, BX - 10, BY + 84, '灰の円の大きさ = 特徴 X（大きいほど早く導入しやすい）', { 'font-size': 14, fill: C.muted });
    T(g2, BX - 10, 110, '重み = 1/n（どの単位も等しく最初になりえた）', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 160, '名目 5% の検定の棄却率', C.a, [['特徴が結果に効くとき', 15], null, ['14〜21%', 30, C.a, 650], null, ['論文のシミュレーション（表1）', 14, C.muted], ['n = 25〜100、帰無仮説のもと', 14, C.muted]]);
    TZ.note(g2, '模式図（棄却率は論文の値）');

    // ===== scene 3: Cox weights =====
    var g3 = S.g[2];
    el('line', { x1: BX - 10, x2: BX + 8 * (BW + BG), y1: BY, y2: BY, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = U.map(function (u, i) {
      var cx = BX + i * (BW + BG);
      T(g3, cx + BW / 2, BY + 22, u.n, { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      el('circle', { cx: cx + BW / 2, cy: BY + 46, r: 6 + 10 * u.x, fill: C.gray }, g3);
      return el('rect', { x: cx, y: BY - BHmax / 8, width: BW, height: BHmax / 8, fill: C.a }, g3);
    });
    el('line', { x1: BX - 10, x2: BX + 8 * (BW + BG), y1: BY - BHmax / 8, y2: BY - BHmax / 8, stroke: C.a, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g3);
    T(g3, BX + 8 * (BW + BG) + 4, BY - BHmax / 8 + 5, '1/n', { 'font-size': 14, fill: C.a });
    S.p3 = TZ.panel(g3, PX, 130, '比例ハザードモデル', C.b, [['ハザード λ(t)·exp(X′β)', 16], null, ['最初の導入者の確率', 15], ['ω = exp(X′β) / Σ exp(X′β)', 16, C.b, 650], null, ['基準ハザード λ(t) は消える', 15, C.muted], ['β は部分尤度で推定', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: weighted p-value =====
    var g4 = S.g[3];
    var order = U.map(function (u, i) { return i; }).sort(function (a, b) { return U[b].s - U[a].s; });
    var obs = 0; // unit A is the observed first adopter
    var LX = 110, LY = 80, RH = 40;
    T(g4, LX, LY - 18, '仮に最初の導入者を i に置き換えた統計量 S(i)', { 'font-size': 15, fill: C.muted });
    S.r4 = order.map(function (ix, j) {
      var u = U[ix], y = LY + j * RH;
      T(g4, LX + 30, y + 22, u.n + (ix === obs ? '（観測）' : ''), { 'font-size': 15, fill: C.ink, 'text-anchor': 'end', 'font-weight': ix === obs ? 700 : 400 });
      el('rect', { x: LX + 44, y: y + 6, width: 260 * u.s, height: 24, fill: ix === obs ? C.ink : C.gray }, g4);
      var ge = u.s >= U[obs].s;
      var wr = el('rect', { x: LX + 330, y: y + 6, width: 0, height: 24, fill: ge ? C.b : C.bsoft }, g4);
      return { wr: wr, w: u.w, ge: ge, j: j };
    });
    T(g4, LX + 330, LY - 18, '重み ω', { 'font-size': 15, fill: C.muted });
    el('line', { x1: LX + 20, x2: LX + 560, y1: LY + 2 * RH + 2, y2: LY + 2 * RH + 2, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g4);
    var pw = 0; S.r4.forEach(function (r) { if (r.ge) pw += r.w; });
    S.pt4 = TZ.panel(g4, 690, 150, 'p 値', C.b, [['重みつき = 青の重みの和', 15], null, ['≈ ' + pw.toFixed(2), 26, C.b, 650], null, ['一様な重みなら 2/8 = 0.25', 15, C.a]]);
    TZ.note(g4, '模式図（8単位の架空の例）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['名目5%での一様な重みの棄却率', '14〜21%（特徴が効くとき）'], ['Proposition 99 の p 値', '0.026 → 0.044']],
      venue: 'JOURNAL OF THE AMERICAN STATISTICAL ASSOCIATION 2021', title: ['Randomization Tests in Observational Studies', 'with Staggered Adoption of Treatment'], tsize: 28,
      sub: '処置が段階的に導入される観察研究でのランダム化検定',
      authors: ['Azeem M. Shaikh, Panos Toulis'], url: 'doi.org/10.1080/01621459.2021.1974458'
    });
    S.scale = BHmax;
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u1 = seg(t, 0.6, 5.0);
    S.c1.forEach(function (c) { c.r.setAttribute('opacity', u1 * NW > c.k ? 1 : 0.15); });
    S.hl1.setAttribute('opacity', seg(t, 4.6, 5.3));
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    var u2 = seg(t, 8.8, 10.2);
    S.b2.forEach(function (r) { var h = S.scale / 8 * u2; r.setAttribute('height', h); r.setAttribute('y', 420 - h); });
    S.p2.setAttribute('opacity', seg(t, 10.8, 11.6));
    var u3 = seg(t, 17.0, 19.5);
    S.b3.forEach(function (r, i) {
      var h = S.scale * (1 / 8 + (U[i].w - 1 / 8) * u3);
      r.setAttribute('height', h); r.setAttribute('y', 420 - h);
      r.setAttribute('fill', u3 > 0.5 ? C.b : C.a);
    });
    S.p3.setAttribute('opacity', seg(t, 19.0, 19.8));
    S.r4.forEach(function (r) { r.wr.setAttribute('width', 600 * r.w * seg(t, 25.0 + r.j * 0.35, 25.6 + r.j * 0.35)); });
    S.pt4.setAttribute('opacity', seg(t, 28.5, 29.3));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
