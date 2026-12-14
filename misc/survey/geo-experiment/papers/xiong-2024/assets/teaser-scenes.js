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
// teaser-scenes.js — Xiong, Athey, Bayati & Imbens, Optimal Experimental Design for Staggered Rollouts
// (Management Science 2024; read as arXiv 1911.03764v6). Unofficial explainer.
// Scene 1/3 are schematics. Scene 2 plots the optimal treated fractions for T = 12 computed from the
// closed forms in the paper (Examples 3.4 / 3.5 for one-way fixed effects, 3.2 for l = 0, 3.7 for l = 2).
// Scene 4 only restates numbers written in the text (Section 5). Colours: orange = benchmark designs;
// blue = optimal staggered design / PGAE.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '単位ごとに処置を<span class="B">始める時期</span>をずらして導入する。一度処置した単位は対照に戻らない。', en: '' },
    { ja: '最適な処置割合は、2方向の固定効果があれば段階的に増え、<span class="B">遅れの効果があると両端がゆるやかな S 字形</span>になる。', en: '' },
    { ja: '<span class="B">PGAE</span> は単位を3つに分け、精度が目標に達したら実験を打ち切る。', en: '' },
    { ja: '<span class="A">半々や一斉切替の設計</span>より、段階導入は少ない単位で同じ精度に届く。', en: '' },
    { ja: '処置開始時期の割当を、推定精度を最大にする設計問題として解く。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 640;
  var TT = 12;
  function f0(t) { return (2 * t - 1) / (2 * TT); }
  function f2(t) {
    if (t === 1) return 0;
    if (t === 2) return 1 / (2 * TT - 5);
    if (t === TT - 1) return 1 - 1 / (2 * TT - 5);
    if (t === TT) return 1;
    return (2 * t - 3) / (2 * (TT - 2));
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: staggered rollout grid (12 units x 12 periods, l = 2 fractions rounded) =====
    var g1 = S.g[0];
    var start = [];   // start period (1-based) of unit i; units sorted so later rows start earlier
    for (var i = 0; i < 12; i++) {
      for (var t = 1; t <= TT; t++) { if (i >= 12 - Math.round(12 * f2(t))) { start.push(t); break; } }
      if (start.length < i + 1) start.push(99);
    }
    var GX = 120, GY = 90, CW = 34, CH = 26;
    T(g1, GX, GY - 40, '期間', { 'font-size': 15, fill: C.muted });
    T(g1, GX - 14, GY + 6 * CH, '単位', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.c1 = [];
    for (var u = 0; u < 12; u++) {
      for (var s = 1; s <= TT; s++) {
        var r = el('rect', { x: GX + (s - 1) * CW, y: GY + u * CH, width: CW - 3, height: CH - 3, rx: 3, fill: '#fff', stroke: C.hair, 'stroke-width': 1.2 }, g1);
        S.c1.push({ r: r, s: s, on: s >= start[u] });
      }
    }
    for (var s2 = 1; s2 <= TT; s2++) T(g1, GX + (s2 - 1) * CW + CW / 2 - 1, GY - 10, String(s2), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, 560, 150, '設計するもの', C.b, [['各単位が処置を始める期 A', 16], null, ['推定したいもの', 16, C.muted, 600], ['瞬時効果 τ₀', 16], ['遅れの効果 τ₁, …, τℓ', 16]]);
    TZ.note(g1, '模式図（行 = 単位、青 = 処置中）');

    // ===== scene 2: optimal treated fraction curves, T = 12 =====
    var g2 = S.g[1];
    var X0 = 110, X1 = 560, Y0 = 440, Y1 = 120;
    function px(t) { return X0 + (t - 1) / (TT - 1) * (X1 - X0); }
    function py(p) { return Y0 - p * (Y0 - Y1); }
    el('line', { x1: X0, x2: X1 + 10, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    [1, 6, 12].forEach(function (t) { T(g2, px(t), Y0 + 22, String(t), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g2, X0 - 8, py(1) + 5, '100%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, X0 - 8, py(0.5) + 5, '50%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, X0 - 8, py(0) + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, X1 + 10, Y0 + 46, '期間 t（T = 12）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, X0 - 10, Y1 - 24, '処置中の単位の割合', { 'font-size': 15, fill: C.muted });
    function fT(t) { return 0.5; }
    function fU(t) { return t <= TT / 2 ? 0 : 1; }
    S.cv2 = [[fT, '時間効果だけ：全期間で半々', C.gray, 3], [fU, '単位効果だけ：中間で一斉に', '#9AA5B5', 3], [f0, '両方（ℓ = 0）：直線', '#6F8FE6', 3], [f2, '両方（ℓ = 2）：両端がゆるやか', C.b, 4.5]].map(function (c, k) {
      var d = '';
      for (var t = 1; t <= TT; t++) d += (t > 1 ? 'L' : 'M') + px(t).toFixed(1) + ' ' + py(c[0](t)).toFixed(1);
      var path = el('path', { d: d, fill: 'none', stroke: c[2], 'stroke-width': c[3], 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2);
      var dots = [];
      for (var t2 = 1; t2 <= TT; t2++) dots.push(el('circle', { cx: px(t2), cy: py(c[0](t2)), r: c[3] + 0.5, fill: c[2], opacity: 0 }, g2));
      var lg = el('g', {}, g2), ly = 190 + k * 52;
      el('line', { x1: PX, x2: PX + 34, y1: ly - 5, y2: ly - 5, stroke: c[2], 'stroke-width': c[3] + 1 }, lg);
      T(lg, PX + 46, ly, c[1], { 'font-size': 16, fill: k === 3 ? C.b : C.ink, 'font-weight': k === 3 ? 650 : 400 });
      return { p: path, d: dots, l: lg };
    });
    S.p2 = TZ.panel(g2, PX, 410, '', C.b, [['共変量があれば層ごとに同じ割合', 15, C.muted]]);
    TZ.note(g2, '論文の閉じた式（例 3.2・3.4・3.5・3.7）から計算、T = 12');

    // ===== scene 3: PGAE =====
    var g3 = S.g[2];
    S.b3 = [['NTU（10）', '最初の設計のまま。σ² の信念を作り、', '動的計画法で次の割合を決める', 70], ['ATU 1（20）', '更新した割合で処置。', '打ち切りを判定する', 200], ['ATU 2（20）', '更新した割合で処置。', '推論用の σ² だけを推定する', 330]].map(function (b) {
      var g = el('g', {}, g3);
      el('rect', { x: 60, y: b[3], width: 120, height: 90, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g);
      T(g, 120, b[3] + 51, b[0], { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      T(g, 200, b[3] + 38, b[1], { 'font-size': 15, fill: C.ink });
      T(g, 200, b[3] + 64, b[2], { 'font-size': 15, fill: C.ink });
      return g;
    });
    // precision meter
    var MX = 650, MW = 250, MY = 230;
    T(g3, MX, MY - 30, '推定した精度', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('rect', { x: MX, y: MY, width: MW, height: 26, rx: 6, fill: C.panel }, g3);
    S.m3 = el('rect', { x: MX, y: MY, width: 0, height: 26, rx: 6, fill: C.b }, g3);
    el('line', { x1: MX + MW * 0.72, x2: MX + MW * 0.72, y1: MY - 8, y2: MY + 34, stroke: C.a, 'stroke-width': 2.5 }, g3);
    T(g3, MX + MW * 0.72, MY + 56, '目標 c', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    S.t3 = el('text', { x: MX, y: MY + 100, 'font-size': 17, 'font-weight': 650, fill: C.b }, g3);
    S.s3 = T(g3, MX, MY + 134, '効果はすべての単位のデータで推定', { 'font-size': 15, fill: C.muted });
    TZ.note(g3, '模式図（単位数は論文の実験の設定）');

    // ===== scene 4: results stated in Section 5 =====
    var g4 = S.g[3];
    S.r4 = [
      ['25 単位', 'で、後半に半々の設計の 50 単位より誤差が小さい', C.b],
      ['約 10%', '多くの単位が、割合を直線で増やす設計では必要（ℓ = 2）', C.a],
      ['約 20%', 'さらに少ない単位で済む（潜在共変量の層別）', C.b],
      ['20% 超', 'PGAE による精度の改善（最長期間 14 期以上）', C.b]
    ].map(function (r, k) {
      var g = el('g', {}, g4), y = 120 + k * 88;
      T(g, 290, y, r[0], { 'font-size': 34, 'font-weight': 650, fill: r[2], 'text-anchor': 'end' });
      T(g, 310, y - 4, r[1], { 'font-size': 18, fill: C.ink });
      return g;
    });
    TZ.note(g4, 'インフルエンザ受診率のパネル（185 都市圏）での仮想実験、本文の数値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['非適応の設計', 'S 字形の段階導入'], ['適応的な設計', 'PGAE で早期終了']],
      venue: 'MANAGEMENT SCIENCE 2024', title: ['Optimal Experimental Design', 'for Staggered Rollouts'], tsize: 30,
      sub: '段階導入（staggered rollout）の実験の最適設計',
      authors: ['Ruoxuan Xiong, Susan Athey, Mohsen Bayati, Guido Imbens'], url: 'doi.org/10.1287/mnsc.2023.4928'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var per = 1 + Math.floor(seg(t, 0.8, 5.6) * TT);
    S.c1.forEach(function (c) {
      var on = c.on && c.s <= per && t >= 0.8;
      c.r.setAttribute('fill', on ? C.b : '#fff');
      c.r.setAttribute('stroke', on ? C.b : C.hair);
    });
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    S.cv2.forEach(function (c, k) {
      var u = seg(t, 8.8 + k * 1.3, 10.0 + k * 1.3);
      c.p.setAttribute('stroke-dashoffset', 800 * (1 - u));
      c.d.forEach(function (d) { d.setAttribute('opacity', u); });
      c.l.setAttribute('opacity', seg(t, 9.2 + k * 1.3, 9.8 + k * 1.3));
    });
    S.p2.setAttribute('opacity', seg(t, 13.8, 14.4));
    S.b3.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 16.6 + k * 0.8, 17.2 + k * 0.8)); });
    var m = seg(t, 19.2, 22.0);
    S.m3.setAttribute('width', 250 * 0.78 * m);
    S.t3.textContent = m > 0.92 ? '目標を超えたので打ち切る' : '';
    S.s3.setAttribute('opacity', seg(t, 22.2, 22.8));
    S.r4.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 24.8 + k * 1.2, 25.4 + k * 1.2)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
