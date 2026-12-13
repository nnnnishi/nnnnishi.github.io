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
// teaser-scenes.js — Theocharous, Thomas, Ghavamzadeh, Personalized Ad Recommendation Systems for
// Life-Time Value Optimization with Guarantees (IJCAI 2015). Unofficial explainer.
// Scene 1-2 redraw the example of Figure 1 of the paper (totals: policy 2 has 4 users, 17 visits, 6 clicks;
// how the visits and clicks are spread over the users, and the users of policy 1, are placed by the explainer).
// Scenes 3-4 are schematics with explainer-chosen numbers (labelled 模式図).
// Colours: orange = greedy policy / CTR; blue = LTV optimisation / lower bounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">訪問ごとにクリックされやすい広告</span>を出す方策と、<span class="B">利用者が何度も戻ってくる</span>方策を比べる。', en: '' },
    { ja: 'クリック率では方策 1 が勝つが、利用者 1 人あたりのクリック数（生涯価値）では方策 2 が 3 倍になる。', en: '' },
    { ja: '運用前に、過去のデータを重要度重みで引き直し、新しい方策の性能の<span class="B">下界</span>を確率 1−δ で求める。', en: '' },
    { ja: '強化学習（FQI）は反復で単調によくならないので、検証データの下界が最も高い反復を残す。', en: '' },
    { ja: '広告の推薦の目的をクリック率から生涯価値に移し、運用前の安全確認を付けた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 660;

  // a row of visits for one user: visits = array of 0/1 (click)
  function userRow(g, x, y, label, visits, color, t0, items) {
    T(g, x, y + 6, label, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    visits.forEach(function (c, k) {
      var ci = el('circle', { cx: x + 26 + k * 30, cy: y, r: 10, fill: c ? C.ink : '#fff', stroke: color, 'stroke-width': 2 }, g);
      items.push({ el: ci, t: t0 + k * 0.18 });
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two policies =====
    var g1 = S.g[0];
    S.v1 = [];
    T(g1, 70, 70, '方策 1：利用者は戻らない', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    [[1], [0], [1], [0]].forEach(function (v, i) { userRow(g1, 110, 105 + i * 34, '人' + (i + 1), v, C.a, 1.0 + i * 0.2, S.v1); });
    T(g1, 70, 270, '方策 2：利用者が何度も戻る', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    [[0, 1, 0, 0, 1], [0, 0, 1, 0], [1, 0, 0, 1], [0, 0, 1, 0]].forEach(function (v, i) { userRow(g1, 110, 305 + i * 34, '人' + (i + 1), v, C.b, 3.0 + i * 0.5, S.v1); });
    S.p1 = TZ.panel(g1, PX, 140, '訪問とクリック', C.ink, [['○ は訪問、● はクリック', 15], null, ['方策 1：1 人 1 回の訪問', 15, C.a], ['方策 2：4 人で 17 訪問、', 15, C.b], ['6 クリック', 15, C.b]]);
    TZ.note(g1, '論文 Figure 1 の例を解説者が描き直した模式図（訪問の割り振りは解説者による）');

    // ===== scene 2: CTR vs LTV bars =====
    var g2 = S.g[1];
    var X0 = 300, X1 = 700, VMAX = 1.6;
    function sx(v) { return X0 + v / VMAX * (X1 - X0); }
    el('line', { x1: X0, x2: X0, y1: 90, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.bars2 = [];
    [['クリック率', [[0.5, '0.5'], [6 / 17, '6/17 ≈ 0.35']], '÷ 訪問の数'], ['生涯価値', [[0.5, '0.5'], [1.5, '6/4 = 1.5']], '÷ 訪問者の数']].forEach(function (d, i) {
      var y0 = 100 + i * 170;
      T(g2, 70, y0 + 22, d[0], { 'font-size': 17, 'font-weight': 650, fill: C.ink });
      T(g2, 70, y0 + 48, d[2], { 'font-size': 14, fill: C.muted });
      d[1].forEach(function (v, k) {
        var y = y0 + 10 + k * 56, col = k ? C.b : C.a;
        T(g2, X0 - 10, y + 26, '方策 ' + (k + 1), { 'font-size': 14, fill: col, 'text-anchor': 'end' });
        var r = el('rect', { x: X0, y: y + 6, width: 0, height: 30, fill: col }, g2);
        var lab = el('text', { x: sx(v[0]) + 8, y: y + 27, 'font-size': 15, 'font-weight': 600, fill: col }, g2);
        lab.textContent = v[1];
        S.bars2.push({ rect: r, lab: lab, w: sx(v[0]) - X0, t0: 8.8 + i * 2.0 + k * 0.5 });
      });
    });
    S.p2 = T(g2, 70, 470, 'クリック率だけを見ると、利用者を呼び戻す方策 2 を見落とす', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    TZ.note(g2, '論文 Figure 1 の数値から作図');

    // ===== scene 3: off-policy evaluation and a lower bound =====
    var g3 = S.g[2];
    T(g3, 70, 80, '過去の方策で集めた利用者ごとの軌跡', { 'font-size': 15, fill: C.muted });
    var rnd = H.rng(7);
    S.dots3 = [];
    var AX0 = 90, AX1 = 590, AY = 330;
    el('line', { x1: AX0, x2: AX1, y1: AY, y2: AY, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, AX1, AY + 28, '重要度重みつきのリターン', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var xs = [], cnt = {};
    for (var i = 0; i < 40; i++) {
      var bin = Math.round(Math.pow(rnd(), 2.2) * 21);
      cnt[bin] = (cnt[bin] || 0) + 1;
      if (cnt[bin] > 8) { i--; continue; }
      var x = AX0 + 20 + bin * 21, y = AY - 14 - (cnt[bin] - 1) * 22;
      xs.push(x);
      var d = el('circle', { cx: x, cy: y, r: 6, fill: C.b, 'fill-opacity': 0.55 }, g3);
      S.dots3.push({ el: d, t: 16.5 + i * 0.05 });
    }
    var mean = xs.reduce(function (a, b) { return a + b; }, 0) / xs.length;
    S.mean3 = el('g', {}, g3);
    el('line', { x1: mean, x2: mean, y1: 120, y2: AY, stroke: C.ink, 'stroke-width': 2 }, S.mean3);
    T(S.mean3, mean + 6, 115, '推定値の平均', { 'font-size': 14, fill: C.ink });
    S.lb3 = el('g', {}, g3);
    var lbx = mean - 85;
    el('line', { x1: lbx, x2: lbx, y1: 120, y2: AY, stroke: C.b, 'stroke-width': 3 }, S.lb3);
    T(S.lb3, lbx - 6, 115, '下界', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    S.p3 = TZ.panel(g3, PX, 130, '運用前の評価', C.b, [['行動の確率の比', 15], ['π_e(a|s) / π_b(a|s) で', 15], ['過去の軌跡を引き直す', 15], null, ['集中不等式・t 検定・', 15, C.muted], ['BCa で下界を出す', 15, C.muted]]);
    TZ.note(g3, '模式図（点の位置は解説者が置いた例）');

    // ===== scene 4: choosing the FQI iteration by the lower bound =====
    var g4 = S.g[3];
    T(g4, 70, 80, '検証データでの LTV の下界（FQI の反復ごと）', { 'font-size': 15, fill: C.muted });
    var vals = [0.30, 0.52, 0.61, 0.57, 0.66, 0.59, 0.63, 0.55];
    var best = 4;
    S.bars4 = [];
    el('line', { x1: 90, x2: 590, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    vals.forEach(function (v, k) {
      var x = 110 + k * 60, h = v * 400;
      var r = el('rect', { x: x, y: 400, width: 40, height: 0, fill: k === best ? C.b : C.gray }, g4);
      var lb = el('text', { x: x + 20, y: 424, 'font-size': 14, 'text-anchor': 'middle', fill: C.muted }, g4); lb.textContent = String(k + 1);
      S.bars4.push({ r: r, h: h, t: 24.6 + k * 0.4 });
    });
    T(g4, 340, 452, '反復の回数', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.best4 = T(g4, 110 + best * 60 + 20, 400 - vals[best] * 400 - 14, 'この Q を残す', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX, 130, '生涯価値の方策', C.b, [['ランダムフォレストで', 15], ['Q を近似する FQI', 15], ['y = r + γ max Q(x′)', 15], null, ['下界が上がった反復だけ', 15, C.muted], ['を残す（Algorithm 2）', 15, C.muted]]);
    TZ.note(g4, '模式図（棒の高さは解説者が置いた例）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['論文 Figure 1 の例（生涯価値）', '0.5 → 1.5'], ['評価に使った実データ', '銀行の広告キャンペーン 2 つ']],
      venue: 'IJCAI 2015', title: ['Personalized Ad Recommendation Systems for', 'Life-Time Value Optimization with Guarantees'], tsize: 27,
      sub: '生涯価値を保証つきで最適化する個人化広告の推薦', authors: ['Georgios Theocharous, Philip S. Thomas, Mohammad Ghavamzadeh'], url: 'ijcai.org/Abstract/15/257'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.v1.forEach(function (c) { c.el.setAttribute('opacity', seg(t, c.t, c.t + 0.3)); });
    S.p1.setAttribute('opacity', seg(t, 5.2, 5.9));
    S.bars2.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p2.setAttribute('opacity', seg(t, 13.6, 14.2));
    S.dots3.forEach(function (d) { d.el.setAttribute('opacity', seg(t, d.t, d.t + 0.3)); });
    S.mean3.setAttribute('opacity', seg(t, 19.0, 19.5));
    S.lb3.setAttribute('opacity', seg(t, 20.2, 20.8));
    S.p3.setAttribute('opacity', seg(t, 17.2, 17.9));
    S.bars4.forEach(function (b) {
      var k = H.ease(seg(t, b.t, b.t + 0.5));
      b.r.setAttribute('height', b.h * k); b.r.setAttribute('y', 400 - b.h * k);
    });
    S.best4.setAttribute('opacity', seg(t, 28.6, 29.2));
    S.p4.setAttribute('opacity', seg(t, 25.2, 25.9));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 34 });
})();
