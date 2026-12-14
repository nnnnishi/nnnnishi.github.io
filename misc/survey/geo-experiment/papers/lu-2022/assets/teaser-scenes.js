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
// teaser-scenes.js — Lu, Li, Ying & Blanchet, Synthetic Principal Component Design: Fast Covariate
// Balancing with Synthetic Controls (NeurIPS 2022 workshop CML4Impact; read as arXiv v1). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 draws Table 1 (Prop 99 smoking data) RMSE values.
// Colours: orange = random design / one-unit synthetic control; blue = SPCD.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置する単位と対照の単位と重みを同時に選ぶ設計は、<span class="A">NP 困難な組合せ最適化</span>になる。', en: '' },
    { ja: '<span class="B">符号つきの重み W<sub>i</sub> = w<sub>i</sub>D<sub>i</sub></span> にまとめると、二次形式の最小化（位相同期問題）になる。', en: '' },
    { ja: '最小固有ベクトルの符号で始め、<span class="B">行列を掛けて符号をとる</span>反復で割当を改善する。', en: '' },
    { ja: '喫煙データの RMSE は <span class="B">SPCD 1.14</span>、<span class="A">ランダムな設計 4.32</span>（処置前15年）。', en: '' },
    { ja: '合成コントロール設計を、固有ベクトルとべき乗法で速く解く。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var N = 12;
  var rnd = H.rng(5);
  var WTS = [];
  for (var i = 0; i < N; i++) WTS.push(0.25 + rnd() * 0.75);
  var FINAL = [1, -1, -1, 1, -1, -1, 1, -1, -1, 1, -1, -1];   // schematic final signs (treated = +1, minority)
  var INIT = [1, -1, 1, 1, -1, -1, -1, -1, 1, 1, -1, -1];
  var MID = [1, -1, -1, 1, -1, -1, -1, -1, -1, 1, -1, -1];

  // signed bar chart around a zero line
  var BX = 100, BZ = 280, BW = 34, BHmax = 120;
  function signedBars(g, signs) {
    el('line', { x1: BX - 10, x2: BX + N * (BW + 8), y1: BZ, y2: BZ, stroke: C.ink, 'stroke-width': 1.5 }, g);
    return signs.map(function (s, i) {
      var h = WTS[i] * BHmax;
      return el('rect', { x: BX + i * (BW + 8), y: s > 0 ? BZ - h : BZ, width: BW, height: h, fill: s > 0 ? C.b : C.gray }, g);
    });
  }
  function setSign(r, i, s) {
    var h = WTS[i] * BHmax;
    r.setAttribute('y', s > 0 ? BZ - h : BZ);
    r.setAttribute('fill', s > 0 ? C.b : C.gray);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: combinatorial choice =====
    var g1 = S.g[0];
    S.u1 = [];
    for (var i = 0; i < N; i++) {
      var cx = 120 + (i % 4) * 110, cy = 150 + Math.floor(i / 4) * 110;
      var c = el('circle', { cx: cx, cy: cy, r: 32, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, g1);
      var tx = T(g1, cx, cy + 6, String(i + 1), { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
      S.u1.push({ c: c, k: i });
    }
    S.p1 = TZ.panel(g1, PX, 150, '設計の問題', C.a, [['どの単位を処置にするか', 15], ['（2^N 通り）', 15, C.a, 600], ['＋ 処置側と対照側の重み', 15], null, ['処置前の加重平均の差', 15], ['と重みの集中を最小にする', 15], null, ['Doudchenko ら（2021）', 14, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: signed weights =====
    var g2 = S.g[1];
    S.b2 = signedBars(g2, FINAL);
    T(g2, BX - 14, BZ - 100, '処置', { 'font-size': 15, fill: C.b, 'text-anchor': 'end' });
    T(g2, BX - 14, BZ + 110, '対照', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, BX, BZ + 160, '単位 i ごとの W_i = w_i D_i', { 'font-size': 15, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 140, '置き換え', C.b, [['符号 = 割当 D_i', 15], ['大きさ = 重み w_i', 15], null, ['min W\'(YY\' + σI)W', 16, C.ink, 650], ['1\'W = 0、‖W‖₁ = 1', 15], null, ['符号の決定は', 15, C.muted], ['位相同期問題と同じ形', 15, C.muted]]);
    TZ.note(g2, '模式図（棒の長さは例示）');

    // ===== scene 3: power iteration =====
    var g3 = S.g[2];
    S.b3 = signedBars(g3, INIT);
    S.it3 = el('text', { x: BX, y: 110, 'font-size': 18, 'font-weight': 650, fill: C.ink }, g3);
    S.p3 = TZ.panel(g3, PX, 140, 'SPCD', C.b, [['① y₀ = sgn(最小固有ベクトル)', 15], ['② y ← sgn[(M⁻¹ + βI) y]', 15, C.ink, 600], ['③ 符号が決まれば重みは', 15], ['　凸計画で求まる', 15], null, ['M = YY\' + αI + λ11\'', 14, C.muted], ['NormSPCD は対角で正規化', 14, C.muted]]);
    TZ.note(g3, '模式図（符号の変化は例示）');

    // ===== scene 4: RMSE (Table 1, smoking data) =====
    var g4 = S.g[3];
    T(g4, 100, 110, 'カリフォルニアを除く38州の喫煙データ、ATT の RMSE', { 'font-size': 16, fill: C.ink });
    S.bars4 = TZ.pairs(g4, {
      x0: 200, x1: 560, v0: 0, v1: 5, y0: 170, rowH: 100, t0: 25.0, dt: 1.2,
      rows: [{ label: '処置前 15年', a: 4.32, b: 1.14, la: 'ランダム 4.32', lb: 'SPCD 1.14' }, { label: '処置前 25年', a: 3.13, b: 0.98, la: 'ランダム 3.13', lb: 'SPCD 0.98' }],
      ticks: [0, 1, 2, 3, 4, 5]
    });
    S.p4 = TZ.panel(g4, PX + 40, 170, '表1より', C.ink, [['1州を処置する SC', 15], ['は 11.65 と 7.89', 15, C.a, 600], null, ['失業率のデータでも', 15], ['SPCD が最小', 15, C.b, 600]]);
    TZ.note(g4, '論文の表1の数値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['設計問題の形', '位相同期と同じ'], ['喫煙データの RMSE', '1.14（ランダム 4.32）']],
      venue: 'NEURIPS 2022 WORKSHOP (CML4IMPACT)', title: ['Synthetic Principal Component Design:', 'Fast Covariate Balancing with Synthetic Controls'], tsize: 27,
      sub: '合成主成分設計：合成コントロールによる共変量の釣り合わせを速く解く',
      authors: ['Yiping Lu, Jiajin Li, Lexing Ying, Jose Blanchet'], url: 'arxiv.org/abs/2211.15241'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u1 = seg(t, 1.0, 5.0);
    S.u1.forEach(function (u) {
      var on = u1 * N > u.k, s = FINAL[u.k];
      u.c.setAttribute('fill', on ? (((u.k * 7 + Math.floor(t * 2)) % 3 === 0) ? C.bsoft : '#fff') : '#fff');
    });
    S.p1.setAttribute('opacity', seg(t, 3.5, 4.3));
    S.b2.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 9.0 + i * 0.15, 9.5 + i * 0.15)); });
    S.p2.setAttribute('opacity', seg(t, 11.5, 12.3));
    var step = t < 18.5 ? 0 : t < 21 ? 1 : 2;
    var sg = [INIT, MID, FINAL][step];
    S.b3.forEach(function (r, i) { setSign(r, i, sg[i]); });
    S.it3.textContent = ['初期値：固有ベクトルの符号', '反復 1 回目', '収束'][step];
    S.p3.setAttribute('opacity', seg(t, 17.5, 18.3));
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 28.5, 29.3));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
