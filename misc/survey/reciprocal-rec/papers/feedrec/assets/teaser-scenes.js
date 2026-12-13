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
// teaser-scenes.js — Zou, Xia, Ding, Song, Liu, Yin, Reinforcement Learning to Optimize Long-term User
// Engagement in Recommender Systems (KDD 2019). Unofficial explainer.
// Scenes 1-3 are schematics drawn by the explainer (labelled 模式図). Scene 4 uses Table 2 of the paper
// (arXiv v2): NCIS estimates on the e-commerce log.
// Colours: orange = baselines / instant-only view; blue = FeedRec.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'フィードでは利用者がクリックし、飛ばし、やがて離れる。<span class="A">クリックだけ</span>を見ても、どれだけ見続け、いつ戻るかはわからない。', en: '' },
    { ja: '<span class="B">FeedRec</span> はクリック数、閲覧の深さ、再訪までの間隔の逆数を重みつきで足して報酬にし、その累積を最大化する。', en: '' },
    { ja: 'Q ネットワークは行動の種類ごとの LSTM で履歴を要約する。S ネットワークはログから利用者の反応を模擬し、Q 学習の相手役になる。', en: '' },
    { ja: 'EC サイトのログでの推定では、セッションあたりのクリックは最良のベースラインの 2.56 から 4.03 に増えた。', en: '' },
    { ja: '即時の指標と遅れて出る指標をまとめて、ログからの強化学習で最適化した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: a feed with clicks, skips and a leave =====
    var g1 = S.g[0];
    T(g1, 80, 92, '1 回の訪問で流れてくるアイテム', { 'font-size': 15, fill: C.muted });
    var fb = [['クリック', C.b], ['スキップ', C.muted], ['スキップ', C.muted], ['クリック', C.b], ['スキップ', C.muted], ['離脱', C.a]];
    S.feed = fb.map(function (f, k) {
      var y = 112 + k * 56, g = el('g', {}, g1);
      el('rect', { x: 80, y: y, width: 200, height: 44, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.4 }, g);
      T(g, 100, y + 28, 'アイテム ' + (k + 1), { 'font-size': 15, fill: C.ink });
      T(g, 300, y + 28, f[0], { 'font-size': 15, 'font-weight': 600, fill: f[1] });
      return { g: g, t0: 0.8 + k * 0.6 };
    });
    S.p1 = TZ.panel(g1, PX, 140, '見えている反応と遅れて出る反応', C.ink, [['その場：クリック 2 回', 16, C.a, 600], null, ['あとから：何件見たか（深さ）', 16, C.b, 600], ['次にいつ戻ってきたか（再訪）', 16, C.b, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: the reward =====
    var g2 = S.g[1];
    T(g2, 80, 110, '報酬', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    T(g2, 80, 150, 'r = ω₁ × クリック数 + ω₂ × スクロール数 + ω₃ × β ／ 再訪までの間隔', { 'font-size': 18, fill: C.ink });
    var terms = [['クリック数', '即時の指標', C.a, 'ω₁ = 1.0'], ['スクロール数（閲覧の深さ）', '遅れて出る指標', C.b, 'ω₂ = 0.005'], ['再訪までの間隔の逆数', '遅れて出る指標', C.b, 'ω₃ = 0.005']];
    S.terms2 = terms.map(function (tm, k) {
      var x = 80 + k * 270, g = el('g', {}, g2);
      el('rect', { x: x, y: 200, width: 250, height: 150, rx: 12, fill: k === 0 ? '#FCEBDF' : C.bsoft }, g);
      T(g, x + 18, 240, tm[0], { 'font-size': 16, 'font-weight': 650, fill: tm[2] });
      T(g, x + 18, 272, tm[1], { 'font-size': 15, fill: C.muted });
      T(g, x + 18, 320, tm[3], { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      return { g: g, t0: 9.0 + k * 0.9 };
    });
    S.s2 = T(g2, 80, 410, '累積を最大化する ＝ 長く見続け、頻繁に戻ってもらうことも目指す', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    T(g2, 80, 440, '重みは論文の実験の値', { 'font-size': 14, fill: C.muted });
    TZ.note(g2, '模式図（式は論文の式 1 を言葉で書いたもの）');

    // ===== scene 3: Q-Network and S-Network =====
    var g3 = S.g[2];
    function box(g, x, y, w, h, label, col, sub) {
      el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: '#fff', stroke: col, 'stroke-width': 2 }, g);
      T(g, x + w / 2, y + (sub ? h / 2 - 2 : h / 2 + 6), label, { 'font-size': 16, 'font-weight': 650, fill: col, 'text-anchor': 'middle' });
      if (sub) T(g, x + w / 2, y + h / 2 + 22, sub, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    }
    var q = el('g', {}, g3);
    T(q, 60, 84, 'Q ネットワーク', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    box(q, 60, 104, 380, 50, '閲覧の履歴（アイテム・反応・滞在時間）', C.ink);
    box(q, 60, 180, 380, 50, 'Time-LSTM（滞在時間のゲート）', C.b);
    ['スキップ', 'クリック', '注文'].forEach(function (s, k) { box(q, 60 + k * 130, 256, 120, 50, s, C.b, 'LSTM'); });
    box(q, 60, 332, 380, 50, '連結 → MLP → Q(s, アイテム)', C.b);
    S.q3 = q;
    var s = el('g', {}, g3);
    T(s, 560, 84, 'S ネットワーク（利用者の模擬）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    box(s, 560, 104, 340, 50, 'ログで学習（重要度の重みつき）', C.ink);
    ['反応', '滞在時間', '離脱', '再訪までの時間'].forEach(function (lab, k) { box(s, 560 + (k % 2) * 175, 180 + Math.floor(k / 2) * 66, 165, 50, lab, C.ink); });
    S.s3 = s;
    var loop = el('g', {}, g3);
    el('rect', { x: 60, y: 408, width: 840, height: 64, rx: 10, fill: C.bsoft }, loop);
    T(loop, 80, 436, '交互に学習：Q が S の「利用者」に推薦を出す → S が反応を返す → Q を更新', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    T(loop, 80, 460, '→ 変わった方策に合わせて、ログで S も更新する', { 'font-size': 15, fill: C.ink });
    S.loop3 = loop;
    TZ.note(g3, '模式図（論文 Figure 1、2 と Algorithm 1 の要約）');

    // ===== scene 4: Table 2 =====
    var g4 = S.g[3];
    T(g4, 70, 64, 'EC サイトのログでの NCIS 推定（論文 Table 2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var groups = [
      ['クリック／セッション', 'DDPG-KNN', 2.5569, 4.0321, 5, '2.56', '4.03'],
      ['深さ／セッション', 'DEERs', 18.0602, 25.5652, 30, '18.06', '25.57'],
      ['再訪までの日数（短いほどよい）', 'DEERs', 5.7363, 3.9010, 8, '5.74', '3.90']
    ];
    var X0 = 330, X1 = 800;
    S.bars4 = [];
    groups.forEach(function (gr, i) {
      var y0 = 96 + i * 136;
      T(g4, 70, y0 + 20, gr[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      el('line', { x1: X0, x2: X0, y1: y0 + 30, y2: y0 + 112, stroke: C.ink, 'stroke-width': 1.5 }, g4);
      [[gr[1], gr[2], C.a, gr[5]], ['FeedRec', gr[3], C.b, gr[6]]].forEach(function (r, k) {
        var y = y0 + 34 + k * 40;
        T(g4, X0 - 10, y + 22, r[0], { 'font-size': 15, fill: r[2], 'text-anchor': 'end' });
        var w = r[1] / gr[4] * (X1 - X0);
        var rect = el('rect', { x: X0, y: y + 4, width: 0, height: 26, fill: r[2] }, g4);
        var lab = el('text', { x: X0 + w + 8, y: y + 23, 'font-size': 15, 'font-weight': 600, fill: r[2] }, g4);
        lab.textContent = r[3];
        S.bars4.push({ rect: rect, lab: lab, w: w, t0: 24.6 + i * 1.3 + k * 0.35 });
      });
    });
    TZ.note(g4, '論文 Table 2 の数値から作図（比較は各指標で最良のベースライン）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['クリック／セッション', '2.56 → 4.03'], ['再訪までの日数', '5.74 → 3.90']],
      venue: 'KDD 2019', title: ['Reinforcement Learning to Optimize Long-term', 'User Engagement in Recommender Systems'], tsize: 28,
      sub: '推薦システムで長期のエンゲージメントを強化学習で最適化する',
      authors: ['Lixin Zou, Long Xia, Zhuoye Ding, Jiaxing Song, Weidong Liu, Dawei Yin'], url: 'arxiv.org/abs/1902.05570'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.feed.forEach(function (f) { f.g.setAttribute('opacity', seg(t, f.t0, f.t0 + 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));
    S.terms2.forEach(function (x) { x.g.setAttribute('opacity', seg(t, x.t0, x.t0 + 0.5)); });
    S.s2.setAttribute('opacity', seg(t, 12.4, 13.0));
    S.q3.setAttribute('opacity', seg(t, 16.5, 17.2));
    S.s3.setAttribute('opacity', seg(t, 18.6, 19.3));
    S.loop3.setAttribute('opacity', seg(t, 20.4, 21.0));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
