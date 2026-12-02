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
// teaser-scenes.js — Sedlářová Nehézová, Kvasnička, Brožová, Hlavatý, Kvasničková Stanislavská,
// A robust optimization approach to budget optimization in online marketing campaigns (CEJOR 2025).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図; coefficients are made up).
// Scene 4 uses values stated in the text of the paper (loss over 740 units ≈ $24,422.528; 102.59 ≈ $3,385.628;
// allocation differences 21% and 34%).
// Colours: orange = nominal allocation (Γ = 0); blue = Γ-robust allocation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '4つのキャンペーンに、<span class="A">点推定のコンバージョン係数</span>を信じて予算を配る。', en: '' },
    { ja: '係数は区間の中で外れうる。外れると、係数を信じた配分は成果を大きく落とす。', en: '' },
    { ja: '<span class="B">Γ</span> 個までの係数が端まで外れる最悪の場合に備えて、線形計画で配分する。', en: '' },
    { ja: '大学の募集広告では Γ = 0 の配分を Γ = 4 の条件で使うと目的関数の値で 740 以上を失った。', en: '' },
    { ja: '係数の区間と Γ の頑健な線形計画を、広告の予算配分に当てはめた事例。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var NAMES = ['ディスプレイ・国内', 'ディスプレイ・留学生', '検索・国内', '検索・留学生'];
  var CEN = [3.2, 2.0, 2.8, 2.4], DEL = [1.4, 0.5, 0.6, 0.9];
  var NOM = [0.42, 0.08, 0.32, 0.18], ROB = [0.25, 0.25, 0.28, 0.22];
  var LX = 260, VX = 300, VW = 300; // coefficient axis 0..4.8

  function cx(v) { return VX + v / 4.8 * VW; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });
    function rows(g, title) {
      T(g, 70, 80, title, { 'font-size': 15, fill: C.muted });
      NAMES.forEach(function (n, i) { T(g, LX, 150 + i * 80, n, { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' }); });
    }
    function alloc(g, shares, col) {
      return shares.map(function (s, i) {
        var y = 128 + i * 80;
        var r = el('rect', { x: VX, y: y, width: s * 600, height: 34, rx: 4, fill: col }, g);
        var l = el('text', { x: VX + s * 600 + 8, y: y + 24, 'font-size': 15, 'font-weight': 600, fill: col }, g);
        l.textContent = Math.round(s * 100) + '%';
        return [r, l];
      });
    }

    // ===== scene 1 =====
    var g1 = S.g[0];
    rows(g1, '予算の配分（模式図）');
    S.a1 = alloc(g1, NOM, C.a);
    S.p1 = TZ.panel(g1, PX, 140, 'Γ = 0', C.a, [['係数の点推定を信じて', 15], ['コンバージョンを最大化', 15], null, ['制約：総予算、層ごとの', 15, C.muted], ['最低の成果、比率など', 15, C.muted]]);
    TZ.note(g1, '模式図（数値は架空）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    rows(g2, 'コンバージョン係数の区間 [c − δ, c + δ]');
    S.iv = CEN.map(function (c, i) {
      var y = 145 + i * 80, g = el('g', {}, g2);
      el('line', { x1: cx(c - DEL[i]), x2: cx(c + DEL[i]), y1: y, y2: y, stroke: C.gray, 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
      el('circle', { cx: cx(c), cy: y, r: 7, fill: C.ink }, g);
      return g;
    });
    S.dn = CEN.map(function (c, i) {
      return el('circle', { cx: cx(c - DEL[i]), cy: 145 + i * 80, r: 8, fill: C.a }, g2);
    });
    S.p2 = TZ.panel(g2, PX, 140, '外れると', C.a, [['係数を信じた配分は', 15], ['最悪の場合に', 15], ['成果を落としうる', 15], null, ['δ は履歴データか', 15, C.muted], ['専門家の評価で決める', 15, C.muted]]);
    TZ.note(g2, '模式図（数値は架空）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    rows(g3, '頑健な配分（模式図）');
    S.a3n = alloc(g3, NOM, C.gray);
    S.a3 = alloc(g3, ROB, C.b);
    S.gam = T(g3, 70, 480, '', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, 'Bertsimas–Sim の Γ', C.b, [['端まで外れる係数は', 15], ['Γ 個まで', 15], null, ['Γ = 0：係数を信じる', 15, C.muted], ['Γ = 4：全部が外れる', 15, C.muted], ['線形計画のまま解ける', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は架空）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 70, '配分を誤った条件で使ったときの損失（論文の本文の値）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rws = [['Γ = 0 の配分を Γ = 4 の条件で', 740, C.a, '740 以上（約 24,423 ドル）'], ['評価 feb2 の配分を feb1 の条件で', 102.59, C.a, '約 102.59（約 3,386 ドル）']];
    S.b4 = rws.map(function (r, i) {
      var y = 140 + i * 110;
      T(g4, 70, y - 12, r[0], { 'font-size': 16, fill: C.ink });
      var rect = el('rect', { x: 70, y: y, width: 0, height: 44, rx: 4, fill: r[2] }, g4);
      var lab = el('text', { x: 70 + r[1] * 0.5 + 10, y: y + 29, 'font-size': 16, 'font-weight': 650, fill: r[2] }, g4);
      lab.textContent = r[3];
      return { r: rect, lab: lab, w: r[1] * 0.5, t0: 24.6 + i * 1.0 };
    });
    S.n4 = T(g4, 70, 400, '目的関数の値の差。ドルは 1 コンバージョン 33 ドルとした論文の換算', { 'font-size': 15, fill: C.muted });
    S.p4 = TZ.panel(g4, PX + 40, 140, '幅の決め方で配分が変わる', C.ink, [['データにもとづく幅と', 15], ['ファジィ評価の幅の差は', 15], ['最大 21%（feb）、', 15, C.ink, 600], ['34%（feb2）', 15, C.ink, 600]]);
    TZ.note(g4, '論文の本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['Γ = 0 の配分を最悪の条件で', '740 以上の損失'], ['不確実性', '係数の区間 + Γ']],
      venue: 'CEJOR 2025', title: ['A Robust Optimization Approach to Budget', 'Optimization in Online Marketing Campaigns'], tsize: 27,
      sub: 'オンライン広告キャンペーンの予算最適化への頑健最適化の適用', authors: ['T. Sedlářová Nehézová, R. Kvasnička, H. Brožová,', 'R. Hlavatý, L. Kvasničková Stanislavská'], url: 'doi.org/10.1007/s10100-025-00984-x'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.a1.forEach(function (p, i) { var k = seg(t, 0.8 + i * 0.5, 1.6 + i * 0.5); p[0].setAttribute('width', NOM[i] * 600 * k); p[1].setAttribute('opacity', k); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.iv.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.4, 9.2 + i * 0.4)); });
    S.dn.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 11.0 + i * 0.3, 11.4 + i * 0.3)); });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    var k3 = seg(t, 18.0, 20.5);
    S.a3.forEach(function (p, i) { var s = NOM[i] + (ROB[i] - NOM[i]) * k3; p[0].setAttribute('width', s * 600); p[1].setAttribute('x', 300 + s * 600 + 8); p[1].textContent = Math.round(s * 100) + '%'; p[0].setAttribute('opacity', seg(t, 17.0, 17.6)); p[1].setAttribute('opacity', seg(t, 17.0, 17.6)); });
    S.a3n.forEach(function (p) { p[0].setAttribute('opacity', 0.5 * seg(t, 17.0, 17.6)); p[1].setAttribute('opacity', 0); });
    var gm = Math.min(4, Math.floor(k3 * 4.999));
    S.gam.querySelector('text').textContent = 'Γ = ' + (t < 18 ? 0 : gm) + ' の解';
    S.p3.setAttribute('opacity', seg(t, 17.6, 18.4));
    S.b4.forEach(function (b) { b.r.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.8))); b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0)); });
    S.n4.setAttribute('opacity', seg(t, 27.0, 27.6));
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
