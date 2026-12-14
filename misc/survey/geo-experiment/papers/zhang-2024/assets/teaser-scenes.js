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
// teaser-scenes.js — Zhang, Wurm, Li, Wakim, Kelly, Price & Liu, Media Mix Model Calibration With
// Bayesian Priors (Google technical report, January 2024). Unofficial explainer.
// All scenes are schematics (labelled 模式図). Scene 4 draws posterior densities whose SD ratio is 5,
// the only number the paper states in text ("approximately five times"); shapes are not read off its figures.
// Colours: orange = uncalibrated MMM / manual prior tuning; blue = ROAS-prior calibration.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'MMM は全チャネルの長期の効果、<span class="A">実験は1チャネルの短期の効果</span>を測る。', en: '' },
    { ja: 'ROAS の式を β について解き、<span class="B">ROAS を直接のパラメータ</span>にする。', en: '' },
    { ja: '飽和曲線のため、出稿の少ない時期の実験は ROAS が高く出る。<span class="B">測る期間</span>を選べる。', en: '' },
    { ja: '較正なしの事後 ROAS は、較正ありの<span class="B">約5倍の標準偏差</span>をもつ。', en: '' },
    { ja: 'ジオ実験の結果を、ベイズ MMM の ROAS の事前分布として入れる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 650;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: MMM window vs experiment window =====
    var g1 = S.g[0];
    var X0 = 90, X1 = 870, NW = 104;
    function wx(w) { return X0 + w / NW * (X1 - X0); }
    var CH = ['検索', '動画', 'テレビ', 'SNS'];
    S.r1 = CH.map(function (c, i) {
      var y = 140 + i * 56;
      T(g1, X0 - 12, y + 26, c, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      return el('rect', { x: X0, y: y, width: 0, height: 36, rx: 6, fill: C.bsoft }, g1);
    });
    S.m1 = T(g1, X0, 120, 'MMM：2 年分の週次データ、全チャネル（観察データ）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.e1 = el('rect', { x: wx(60), y: 196, width: wx(66) - wx(60), height: 36, rx: 6, fill: C.a }, g1);
    S.el1 = T(g1, wx(63), 400, '実験：動画だけ、6 週間（因果効果）', { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    S.ar1 = el('line', { x1: wx(63), x2: wx(63), y1: 375, y2: 240, stroke: C.a, 'stroke-width': 2 }, g1);
    T(g1, X0, 460, '→ 週', { 'font-size': 14, fill: C.muted });
    TZ.note(g1, '模式図');

    // ===== scene 2: reparameterisation =====
    var g2 = S.g[1];
    S.f2 = T(g2, 70, 150, 'ROAS = Σ β F(K, S, α) / Σ 出稿額', { 'font-size': 24, 'font-weight': 600, fill: C.ink });
    S.s2 = T(g2, 70, 250, 'β = H(ROAS, η, K, S, α, Z)', { 'font-size': 24, 'font-weight': 650, fill: C.b });
    S.a2 = T(g2, 90, 205, '↓ β について解く', { 'font-size': 16, fill: C.muted });
    S.o2 = el('g', {}, g2);
    T(S.o2, 70, 340, '従来：β に事前分布 → ROAS の分布が合うまで調整', { 'font-size': 17, fill: C.a });
    S.n2 = el('g', {}, g2);
    T(S.n2, 70, 390, '提案：ROAS に事前分布 → β は式で決まる', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    T(S.n2, 70, 440, '実験の平均と区間から ROAS の事前分布（対数正規）を作る', { 'font-size': 15, fill: C.muted });
    TZ.note(g2, '模式図（F は出稿を止めた場合との Hill(Adstock) の差）');

    // ===== scene 3: saturation curve =====
    var g3 = S.g[2];
    var AX0 = 110, AX1 = 560, AY0 = 430, AY1 = 130;
    function hx(s) { return AX0 + s / 4 * (AX1 - AX0); }
    function hy(v) { return AY0 - v * (AY0 - AY1); }
    function hill(s) { return s / (s + 1); }
    el('line', { x1: AX0, x2: AX1 + 20, y1: AY0, y2: AY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: AX0, x2: AX0, y1: AY0, y2: AY1 - 20, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, AX1 + 20, AY0 + 30, '出稿額', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, AX0 - 10, AY1 - 34, '増分の売上', { 'font-size': 15, fill: C.muted });
    var d = '';
    for (var s = 0; s <= 4.001; s += 0.05) d += (s ? 'L' : 'M') + hx(s).toFixed(1) + ' ' + hy(hill(s) * 1.1).toFixed(1);
    el('path', { d: d, fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g3);
    S.l3 = [[0.6, C.a, '実験期間（出稿が少ない）'], [2.4, C.b, 'モデルの期間全体の平均']].map(function (p, i) {
      var g = el('g', {}, g3), v = hill(p[0]) * 1.1;
      el('line', { x1: hx(0), y1: hy(0), x2: hx(p[0]), y2: hy(v), stroke: p[1], 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g);
      el('circle', { cx: hx(p[0]), cy: hy(v), r: 8, fill: p[1] }, g);
      T(g, hx(p[0]) + (i ? 0 : 14), hy(v) + (i ? 40 : 80), p[2], { 'font-size': 14, 'font-weight': 600, fill: p[1] });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 170, 'ROAS = 傾き（原点から）', C.ink, [['出稿が少ないと傾きが大きい', 15], null, ['実験が全体を代表しない →', 15], ['[T₀, T₁] = 実験期間', 15, C.b, 600], ['代表する →', 15], ['[T₀, T₁] = 全期間', 15, C.b, 600]]);
    TZ.note(g3, '模式図（Hill 型の飽和曲線）');

    // ===== scene 4: posterior densities =====
    var g4 = S.g[3];
    var DX0 = 90, DX1 = 590, DY0 = 430, TRUE = 0.5;
    function dx(v) { return DX0 + v * (DX1 - DX0); }
    el('line', { x1: DX0, x2: DX1, y1: DY0, y2: DY0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, DX1, DY0 + 30, '事後 ROAS', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    function dens(mu, sd, hmax) {
      var dd = '';
      for (var v = 0; v <= 1.0001; v += 0.005) {
        var y = Math.exp(-0.5 * Math.pow((v - mu) / sd, 2));
        dd += (v ? 'L' : 'M') + dx(v).toFixed(1) + ' ' + (DY0 - y * hmax).toFixed(1);
      }
      return dd;
    }
    // equal areas: height inversely proportional to sd (sd ratio 5)
    S.wide4 = el('path', { d: dens(0.46, 0.15, 56), fill: 'none', stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': 1600, 'stroke-dashoffset': 1600 }, g4);
    S.nar4 = el('path', { d: dens(0.5, 0.03, 280), fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1600, 'stroke-dashoffset': 1600 }, g4);
    el('line', { x1: dx(TRUE), x2: dx(TRUE), y1: DY0, y2: 110, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g4);
    T(g4, dx(TRUE), 100, '真の ROAS', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.lw4 = T(g4, dx(0.12), 350, '較正なし', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.ln4 = T(g4, dx(0.55), 180, 'ROAS の事前分布で較正', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.p4 = TZ.panel(g4, PX + 10, 170, '合成データ', C.ink, [['100 地域 × 104 週', 15], ['メディア 1、統制変数 1', 15], null, ['標準偏差の比 ≈ 5', 17, C.b, 650], null, ['代理変数で交絡を調整する', 15, C.muted], ['場合も、較正で偏りが減る', 15, C.muted]]);
    TZ.note(g4, '模式図（幅の比 5 だけが本文の値）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['較正の方法', 'ROAS を直接のパラメータに'], ['シミュレーション', '事後の標準偏差が約 1/5']],
      venue: 'GOOGLE TECHNICAL REPORT 2024', title: ['Media Mix Model Calibration', 'With Bayesian Priors'], tsize: 32,
      sub: 'ベイズ事前分布によるメディアミックスモデルの較正',
      authors: ['Yingxiang Zhang, Mike Wurm, Eddie Li, Alexander Wakim,', 'Joseph Kelly, Brenda Price, Ying Liu'], url: 'research.google/pubs/media-mix-model-calibration-with-bayesian-priors'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var u = seg(t, 0.8, 2.8);
    S.r1.forEach(function (r) { r.setAttribute('width', (870 - 90) * u); });
    S.m1.setAttribute('opacity', seg(t, 1.0, 1.8));
    var e = seg(t, 3.6, 4.4);
    S.e1.setAttribute('opacity', e); S.el1.setAttribute('opacity', e); S.ar1.setAttribute('opacity', e);
    S.f2.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.a2.setAttribute('opacity', seg(t, 9.8, 10.4));
    S.s2.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.o2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.n2.setAttribute('opacity', seg(t, 12.8, 13.6));
    S.l3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17.5 + i * 1.6, 18.3 + i * 1.6)); });
    S.p3.setAttribute('opacity', seg(t, 20.5, 21.3));
    S.wide4.setAttribute('stroke-dashoffset', 1600 * (1 - seg(t, 25.0, 27.0)));
    S.lw4.setAttribute('opacity', seg(t, 26.5, 27.2));
    S.nar4.setAttribute('stroke-dashoffset', 1600 * (1 - seg(t, 27.6, 29.6)));
    S.ln4.setAttribute('opacity', seg(t, 29.0, 29.7));
    S.p4.setAttribute('opacity', seg(t, 29.8, 30.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
