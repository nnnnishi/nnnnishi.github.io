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
// teaser-scenes.js — W. Duan, S. Ba, C. Zhang,
// Online Experimentation with Surrogate Metrics: Guidelines and a Case Study (WSDM 2021). Unofficial explainer.
// Scene 1: the hiring funnel and the lag of confirmed hires (模式図 after the paper's description in Section 5.1-5.2).
// Scene 2: Var(mu_Y) = Var(mu_S) + 2 sigma^2 / n; confidence intervals drawn by the explainer (模式図).
// Scene 3: numbers from Section 4.1 (R^2_pred = 0.85: p 0.05 -> 0.07; simulation 560 vs 500 of 10,000).
// Scene 4: numbers from Sections 5.3.3 and 5.4 (203 experiments: 30, 2, 10 significant on PCH).
// Colours: orange = direct comparison on the surrogate (ignores its prediction error); blue = adjusted comparison.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '求人サービスの最終目標の「採用の確定」は、結果がわかるまで数か月かかる。そこで予測値を代理指標にする。', en: '' },
    { ja: '<span class="A">代理指標をそのまま比べる</span>と、予測の誤差のぶんだけ分散を小さく見積もってしまう。', en: '' },
    { ja: '分散を小さく見積もると p 値も小さくなり、効果がないのに有意と判定する偽陽性が増える。', en: '' },
    { ja: 'LinkedIn の 203 件の実験で、<span class="B">誤差を足して補正</span>すると有意は 30 件から 2 件に。分散削減で 10 件に戻る。', en: '' },
    { ja: '代理指標で A/B テストを早く判定するための、補正と選び方の指針をまとめた事例研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: funnel with lags =====
    var g1 = S.g[0];
    T(g1, 60, 70, '求人の市場のファネル（上から下へ進む）', { 'font-size': 15, fill: C.muted });
    var steps = [['求人の閲覧', 'すぐ', 440], ['応募', 'すぐ', 380], ['雇用者とのやりとり', '数日', 320], ['採用の確定（CH）', '数か月', 260]];
    S.f1 = steps.map(function (s, k) {
      var y = 100 + k * 78, g = el('g', {}, g1), x = 60 + (440 - s[2]) / 2;
      el('rect', { x: x, y: y, width: s[2], height: 54, rx: 8, fill: k === 3 ? C.a : C.panel, 'fill-opacity': k === 3 ? 0.18 : 1, stroke: k === 3 ? C.a : 'none', 'stroke-width': 1.6 }, g);
      T(g, 280, y + 33, s[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      T(g, 530, y + 33, s[1], { 'font-size': 15, 'font-weight': k === 3 ? 650 : 400, fill: k === 3 ? C.a : C.muted });
      return { g: g, t0: 0.6 + k * 0.6 };
    });
    T(g1, 530, 92, 'わかるまで', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX + 20, 130, '代理指標 PCH', C.b, [['応募ごとに採用の確定の', 15], ['確率を予測し、それを', 15], ['A/B テストの指標にする', 15], null, ['遅れは数日で済む', 15, C.b, 600]]);
    TZ.note(g1, '模式図（論文 5.1〜5.2 節の説明から作図）');

    // ===== scene 2: variance understated =====
    var g2 = S.g[1];
    T(g2, 60, 70, '処置の効果の推定値と 95% 信頼区間', { 'font-size': 15, fill: C.muted });
    var ZX = 300, SC = 42;
    el('line', { x1: ZX, y1: 110, x2: ZX, y2: 380, stroke: C.ink, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, g2);
    T(g2, ZX, 400, '効果 0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    function ci(y, lo, hi, col, lab, verdict) {
      var g = el('g', {}, g2);
      T(g, 60, y - 18, lab, { 'font-size': 15, 'font-weight': 600, fill: col });
      var ln = el('line', { x1: ZX + lo * SC, y1: y, x2: ZX + hi * SC, y2: y, stroke: col, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      el('circle', { cx: ZX + (lo + hi) / 2 * SC, cy: y, r: 8, fill: col }, g);
      T(g, ZX + hi * SC + 16, y + 5, verdict, { 'font-size': 15, 'font-weight': 650, fill: col });
      return g;
    }
    S.ci1 = ci(180, 0.6, 3.4, C.a, '代理指標をそのまま比べる', '有意');
    S.ci2 = ci(310, -1.2, 5.2, C.b, '予測の誤差を分散に足す', '有意でない');
    S.p2 = TZ.panel(g2, PX + 20, 140, '分散の補正', C.b, [['Var(μ_Y) =', 16], ['  Var(μ_S) + 2σ²/n', 16], null, ['σ² は代理指標の', 15, C.muted], ['予測誤差の分散', 15, C.muted]]);
    TZ.note(g2, '模式図（区間の長さは解説者が置いた例）');

    // ===== scene 3: p-values and simulation =====
    var g3 = S.g[2];
    T(g3, 60, 70, '予測の決定係数 R² = 0.85 のとき（論文 4.1 節）', { 'font-size': 15, fill: C.muted });
    var X0 = 250, PS = 2600;
    S.bars3 = [];
    [['代理指標の p 値', 0.05, C.a, '0.05'], ['本当の p 値', 0.07, C.b, '約 0.07']].forEach(function (r, k) {
      var y = 100 + k * 56;
      T(g3, X0 - 14, y + 24, r[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 4, width: 0, height: 28, fill: r[2] }, g3);
      var lab = el('text', { x: X0 + r[1] * PS + 8, y: y + 24, 'font-size': 15, 'font-weight': 650, fill: r[2] }, g3);
      lab.textContent = r[3];
      S.bars3.push({ rect: rect, lab: lab, w: r[1] * PS, t0: 16.6 + k * 0.5 });
    });
    T(g3, 60, 270, '効果が 0 の実験を 10,000 回まねたとき、有意になった回数（R² = 0.951）', { 'font-size': 15, fill: C.muted });
    var SC3 = 0.5;
    [['期待される回数（α = 0.05）', 500, C.gray, '500'], ['代理指標で有意', 560, C.a, '560']].forEach(function (r, k) {
      var y = 300 + k * 56;
      T(g3, X0 - 14, y + 24, r[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 4, width: 0, height: 28, fill: r[2] }, g3);
      var lab = el('text', { x: X0 + r[1] * SC3 + 8, y: y + 24, 'font-size': 15, 'font-weight': 650, fill: k ? C.a : C.muted }, g3);
      lab.textContent = r[3];
      S.bars3.push({ rect: rect, lab: lab, w: r[1] * SC3, t0: 19.0 + k * 0.5 });
    });
    S.p3 = TZ.panel(g3, PX + 20, 120, '偽陽性が増える', C.a, [['予測力が低いほど', 15], ['二つの p 値の差は', 15], ['広がる', 15]]);
    TZ.note(g3, '論文 4.1 節の数値から作図');

    // ===== scene 4: 203 experiments =====
    var g4 = S.g[3];
    T(g4, 60, 70, 'LinkedIn の 203 件の実験のうち PCH で有意になった数（α = 0.05）', { 'font-size': 15, fill: C.muted });
    var data = [['補正なし', 30, C.a], ['予測の誤差で補正', 2, C.b], ['補正 + CUPED', 10, C.b]];
    var X4 = 250, S4 = 11;
    S.bars4 = data.map(function (d, k) {
      var y = 110 + k * 80;
      T(g4, X4 - 14, y + 30, d[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X4, y: y + 6, width: 0, height: 36, fill: d[2], 'fill-opacity': k === 1 ? 0.55 : 1 }, g4);
      var lab = el('text', { x: X4 + d[1] * S4 + 10, y: y + 31, 'font-size': 17, 'font-weight': 650, fill: d[2] }, g4);
      lab.textContent = d[1] + ' 件';
      return { rect: rect, lab: lab, w: d[1] * S4, t0: 24.8 + k * 1.2 };
    });
    S.p4 = TZ.panel(g4, PX + 20, 120, '補正した PCH', C.b, [['補正後の t 値は', 15], ['採用の確定（CH）の', 15], ['t 値とよく合う', 15], null, ['CUPED で分散は', 15, C.muted], ['多くの実験で 30〜50% 減', 15, C.muted]]);
    TZ.note(g4, '論文 5.3.3 節・5.4 節の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['PCH で有意な実験（203 件中）', '30 → 2 → 10 件'], ['指標がわかるまで', '数か月 → 数日']],
      venue: 'WSDM 2021', title: ['Online Experimentation with Surrogate Metrics:', 'Guidelines and a Case Study'], tsize: 29,
      sub: '代理指標によるオンライン実験：指針と事例', authors: ['Weitao Duan, Shan Ba, Chunzhe Zhang'], url: 'arxiv.org/abs/2106.01421'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.f1.forEach(function (f) { f.g.setAttribute('opacity', seg(t, f.t0, f.t0 + 0.5)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.ci1.setAttribute('opacity', seg(t, 8.8, 9.4));
    S.ci2.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.bars3.forEach(function (b) {
      b.rect.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.7));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.7));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
