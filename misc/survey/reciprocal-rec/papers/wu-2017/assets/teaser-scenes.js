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
// teaser-scenes.js — Wu, Wang, Hong, Shi, Returning is Believing: Optimizing Long-term User Engagement in
// Recommender Systems (CIKM 2017). Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen numbers (labelled 模式図). Scene 4 draws the ratios stated
// in the text of Section 4.2 ("about twice", "around 1.8 times"); the paper reports these results in figures only.
// Colours: orange = click-only bandit (GLM-UCB); blue = r2Bandit (click + return).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'クリックの確率が同じ 2 つの記事でも、<span class="B">利用者を早く呼び戻す記事</span>のほうが長い目で見たクリックは多い。', en: '' },
    { ja: '目的は、その場のクリックの確率に、ふだんのクリック率 ε × 24 時間以内に戻る確率を足したもの。', en: '' },
    { ja: '<span class="B">r²Bandit</span> は 2 つのモデルの信頼区間の上限を足して記事を選び、後悔は線形より遅く増える。', en: '' },
    { ja: 'ニュースの推薦ログでは、クリック率が <span class="A">GLM-UCB</span> の約 2 倍、戻ってくる率が約 1.8 倍になった。', en: '' },
    { ja: '利用者が戻ってくることを、推薦の目的に直接入れたバンディットの研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 660;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two timelines =====
    var g1 = S.g[0];
    var X0 = 120, X1 = 600;
    function tx(h) { return X0 + h / 72 * (X1 - X0); }
    S.v1 = [];
    [['記事 A を推薦', C.a, [0, 50], [1, 0]], ['記事 B を推薦', C.b, [0, 20, 40, 62], [1, 0, 1, 1]]].forEach(function (r, i) {
      var y = 160 + i * 150;
      T(g1, 70, y - 40, r[0], { 'font-size': 16, 'font-weight': 650, fill: r[1] });
      el('line', { x1: X0, x2: X1, y1: y, y2: y, stroke: C.hair, 'stroke-width': 2 }, g1);
      r[2].forEach(function (h, k) {
        var c = el('circle', { cx: tx(h), cy: y, r: 11, fill: r[3][k] ? C.ink : '#fff', stroke: r[1], 'stroke-width': 2.2 }, g1);
        S.v1.push({ el: c, t: 1.0 + i * 1.6 + k * 0.4 });
      });
    });
    [0, 24, 48, 72].forEach(function (h) { T(g1, tx(h), 440, h + ' 時間', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    S.p1 = TZ.panel(g1, PX, 140, '再訪が将来のクリックを生む', C.ink, [['○ は訪問、● はクリック', 15], null, ['A：その場でクリックされるが', 15, C.a], ['なかなか戻ってこない', 15, C.a], ['B：同じくらいクリックされ', 15, C.b], ['すぐまた戻ってくる', 15, C.b]]);
    TZ.note(g1, '模式図（訪問の時刻は解説者が置いた例）');

    // ===== scene 2: stacked objective =====
    var g2 = S.g[1];
    T(g2, 70, 80, '記事ごとの目的の値', { 'font-size': 15, fill: C.muted });
    var B0 = 400, SC = 600;
    el('line', { x1: 90, x2: 560, y1: B0, y2: B0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.st2 = [];
    [['記事 A', 0.30, 0.2, C.a], ['記事 B', 0.30, 0.9, C.b]].forEach(function (d, i) {
      var x = 150 + i * 220, eps = 0.25;
      var h1 = d[1] * SC, h2 = eps * d[2] * SC;
      var r1 = el('rect', { x: x, y: B0, width: 100, height: 0, fill: C.gray }, g2);
      var r2 = el('rect', { x: x, y: B0, width: 100, height: 0, fill: d[3] }, g2);
      T(g2, x + 50, B0 + 26, d[0], { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: d[3] });
      var l2 = T(g2, x + 112, B0 - h1 - h2 / 2 + 5, 'ε × 戻る確率 ' + d[2], { 'font-size': 14, fill: d[3] });
      var l1 = T(g2, x + 112, B0 - h1 / 2 + 5, 'クリック ' + d[1].toFixed(2), { 'font-size': 14, fill: C.muted });
      S.st2.push({ r1: r1, r2: r2, h1: h1, h2: h2, l1: l1, l2: l2, t: 8.8 + i * 1.2 });
    });
    S.p2 = TZ.panel(g2, PX, 120, '目的（式 3）', C.b, [['P(クリック)', 16], ['+ ε × P(τ 以内に戻る)', 16, C.b], null, ['ε：ふだんのクリック率', 15, C.muted], ['τ：実データでは 24 時間', 15, C.muted], ['クリックは logit、再訪は', 15, C.muted], ['指数分布のモデル', 15, C.muted]]);
    TZ.note(g2, '模式図（ε = 0.25 などの数値は解説者が置いた例）');

    // ===== scene 3: UCB + regret =====
    var g3 = S.g[2];
    T(g3, 70, 80, '推定した目的 ＋ 信頼区間の幅', { 'font-size': 15, fill: C.muted });
    var B3 = 330;
    el('line', { x1: 90, x2: 380, y1: B3, y2: B3, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.u3 = [];
    [[0.40, 0.10], [0.30, 0.28], [0.34, 0.06]].forEach(function (d, k) {
      var x = 110 + k * 90, h = d[0] * 300, w = d[1] * 300, best = k === 1;
      var r = el('rect', { x: x, y: B3 - h, width: 56, height: h, fill: best ? C.b : C.gray }, g3);
      var u = el('rect', { x: x, y: B3 - h - w, width: 56, height: w, fill: 'none', stroke: best ? C.b : C.muted, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g3);
      T(g3, x + 28, B3 + 24, '記事 ' + (k + 1), { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
      S.u3.push({ r: r, u: u, t: 16.6 + k * 0.4 });
    });
    S.pick3 = T(g3, 110 + 90 + 28, B3 - (0.30 + 0.28) * 300 - 12, '上限が最大', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    // regret curves
    var RX0 = 440, RX1 = 620, RY0 = 330, RY1 = 130;
    el('line', { x1: RX0, x2: RX1, y1: RY0, y2: RY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: RX0, x2: RX0, y1: RY0, y2: RY1, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, RX0, 110, '累積の後悔', { 'font-size': 14, fill: C.muted });
    T(g3, RX1, RY0 + 24, '回数 N', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    function path(f) { var d = ''; for (var i = 0; i <= 40; i++) { var u = i / 40; d += (i ? 'L' : 'M') + (RX0 + u * (RX1 - RX0)) + ' ' + (RY0 - f(u) * (RY0 - RY1)); } return d; }
    S.c3a = el('path', { d: path(function (u) { return 0.95 * u; }), fill: 'none', stroke: C.a, 'stroke-width': 3 }, g3);
    S.c3b = el('path', { d: path(function (u) { return 0.42 * Math.sqrt(u); }), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    S.l3a = T(g3, RX1 - 60, RY1 + 4, '線形', { 'font-size': 14, fill: C.a, 'text-anchor': 'end' });
    S.l3b = T(g3, RX1, RY0 - 0.42 * (RY0 - RY1) - 10, '√N log N', { 'font-size': 14, fill: C.b, 'text-anchor': 'end' });
    S.p3 = TZ.panel(g3, 680, 130, 'r²Bandit', C.b, [['クリックの幅 ＋', 15], ['ε × 再訪の幅 を足した', 15], ['上限で選ぶ（式 6）', 15], null, ['クリックだけを見ると', 15, C.a], ['後悔が線形に増える', 15, C.a], ['例がある', 15, C.a]]);
    TZ.note(g3, '模式図（棒と曲線の形は解説者による）');

    // ===== scene 4: ratios =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'GLM-UCB を 1 としたときの倍率（ニュースの推薦ログ）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars4 = TZ.pairs(g4, { x0: 260, x1: 760, v0: 0, v1: 2.4, y0: 120, rowH: 110, t0: 24.6, dt: 1.0, ticks: [0, 1, 2], fmt: function (v) { return v + ' 倍'; },
      rows: [{ label: 'クリック率', a: 1, b: 2, la: 'GLM-UCB 1', lb: 'r²Bandit 約 2' }, { label: '戻ってくる率', a: 1, b: 1.8, la: 'GLM-UCB 1', lb: 'r²Bandit 約 1.8' }] });
    S.p4 = T(g4, 70, 430, 'naive-r²Bandit はログの平均の再訪の間隔を 18〜25% 短くした', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    TZ.note(g4, '論文 4.2 節の本文の「約 2 倍」「約 1.8 倍」から作図（論文は値を図でだけ示す）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['クリック率（GLM-UCB 比）', '約 2 倍'], ['再訪の間隔（naive-r²Bandit）', '18〜25% 短縮']],
      venue: 'CIKM 2017', title: ['Returning is Believing: Optimizing Long-term', 'User Engagement in Recommender Systems'], tsize: 27,
      sub: '戻ってくることこそ信頼の証：推薦で長期のエンゲージメントを最適化する', authors: ['Qingyun Wu, Hongning Wang, Liangjie Hong, Yue Shi'], url: 'doi.org/10.1145/3132847.3133025'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.v1.forEach(function (c) { c.el.setAttribute('opacity', seg(t, c.t, c.t + 0.3)); });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.3));
    S.st2.forEach(function (s) {
      var a = H.ease(seg(t, s.t, s.t + 0.6)), b = H.ease(seg(t, s.t + 0.6, s.t + 1.2));
      s.r1.setAttribute('height', s.h1 * a); s.r1.setAttribute('y', 400 - s.h1 * a);
      s.r2.setAttribute('height', s.h2 * b); s.r2.setAttribute('y', 400 - s.h1 - s.h2 * b);
      s.l1.setAttribute('opacity', seg(t, s.t + 0.4, s.t + 0.8)); s.l2.setAttribute('opacity', seg(t, s.t + 1.0, s.t + 1.4));
    });
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.6));
    S.u3.forEach(function (u) { u.r.setAttribute('opacity', seg(t, u.t, u.t + 0.3)); u.u.setAttribute('opacity', seg(t, u.t + 1.4, u.t + 1.8)); });
    S.pick3.setAttribute('opacity', seg(t, 19.4, 19.9));
    S.c3a.setAttribute('opacity', seg(t, 20.4, 20.9)); S.l3a.setAttribute('opacity', seg(t, 20.4, 20.9));
    S.c3b.setAttribute('opacity', seg(t, 21.0, 21.5)); S.l3b.setAttribute('opacity', seg(t, 21.0, 21.5));
    S.p3.setAttribute('opacity', seg(t, 17.6, 18.2));
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 27.8, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 34 });
})();
