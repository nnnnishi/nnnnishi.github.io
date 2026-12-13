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
// teaser-scenes.js — Wang et al., Surrogate for Long-Term User Experience in Recommender Systems (KDD 2022).
// Unofficial explainer.
// Scene 1 uses the 2.3% and 15.32 / 14 weeks of Section 4.2.1; the dot grid is a schematic. Scene 2 lists the
// candidate measures of Section 3 with the directions reported in Section 4.2. Scene 3 uses Table 2 of the paper.
// Scene 4 is a schematic of Eq. 10 and 11.
// Colours: orange = users who stay low-frequency / baseline reward; blue = users who become high-frequency /
// surrogate behaviours and surrogate-augmented rewards.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '低頻度の利用者のうち、5 か月後に<span class="B">高頻度になる人</span>は約 2.3%。長期の成果はまれで、出るまでに何か月もかかる。', en: '' },
    { ja: '<span class="B">高頻度になった人</span>と<span class="A">低頻度のままの人</span>で、はじめの数週間の消費のしかたを比べる。', en: '' },
    { ja: '5 か月後に高頻度になるかを予測するランダムフォレストで、<span class="B">ホームへの再訪の間隔</span>と<span class="B">話題の多様性</span>が上位に来た。', en: '' },
    { ja: '選んだ 2 つの代理を、REINFORCE の推薦の<span class="B">報酬に倍率として掛ける</span>。オンライン実験で長期の指標が上がった。', en: '' },
    { ja: '長期の成果の代わりに、それを予測する短期の行動をデータから選んで報酬にした研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: sparse and slow =====
    var g1 = S.g[0];
    T(g1, 60, 80, '低頻度から始めた利用者（1 点 ≈ 0.5%）', { 'font-size': 15, fill: C.muted });
    S.d1 = [];
    var hi = { 37: 1, 112: 1, 163: 1, 188: 1, 85: 1 };
    for (var i = 0; i < 200; i++) {
      var x = 76 + (i % 20) * 24, y = 110 + Math.floor(i / 20) * 24;
      var c = el('circle', { cx: x, cy: y, r: 7, fill: C.a, 'fill-opacity': 0.35 }, g1);
      S.d1.push({ c: c, hi: !!hi[i] });
    }
    T(g1, 60, 380, '5 か月後に高頻度になったのは約 2.3%（約 200 万人中）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.tl1 = el('g', {}, g1);
    for (var k = 0; k < 10; k++) el('rect', { x: 60 + k * 46, y: 410, width: 42, height: 18, rx: 3, fill: C.panel }, S.tl1);
    T(S.tl1, 60, 452, '14 日ずつ 10 区間（20 週）', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 130, 'まれで遅い', C.ink, [['高頻度になるまでの時間', 15], ['平均 15.32 週', 15, C.b, 650], ['中央値 14 週', 15, C.b, 650], null, ['（40 週に延ばして測った値）', 14, C.muted]]);
    TZ.note(g1, '点の並びは模式図。割合と週数は論文 4.2.1 節');

    // ===== scene 2: candidate behaviours =====
    var g2 = S.g[1];
    T(g2, 60, 80, '候補の行動（消費の履歴から計算）と、高頻度になった人での変化', { 'font-size': 15, fill: C.muted });
    var rows = [['話題のエントロピー（多様性）', '上がる'], ['比による多様性・KL による多様性', '下がる'], ['くり返し消費の割合', '上がる'],
      ['質の高い消費の割合', '20% 未満 → 46.0%'], ['何度も消費した話題の割合', '15.3% → 46.9%'], ['ホームへの再訪の間隔', '短い']];
    S.r2 = rows.map(function (r, k) {
      var y = 110 + k * 50, g = el('g', {}, g2);
      el('rect', { x: 60, y: y, width: 520, height: 40, rx: 8, fill: k === 0 || k === 5 ? C.bsoft : C.panel }, g);
      T(g, 76, y + 26, r[0], { 'font-size': 15, fill: C.ink });
      T(g, 566, y + 26, r[1], { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'end' });
      return { g: g, t0: 8.6 + k * 0.5 };
    });
    S.p2 = TZ.panel(g2, PX, 130, '比べる 2 つの群', C.ink, [['低頻度 → 高頻度', 15, C.b, 600], ['低頻度のまま', 15, C.a, 600], null, ['関心は一部の話題に', 14, C.muted], ['集まりつつ、エントロピーは', 14, C.muted], ['上がる（論文 4.2 節）', 14, C.muted]]);
    TZ.note(g2, '変化の向きと数値は論文 4.2 節の記述');

    // ===== scene 3: Table 2 importances =====
    var g3 = S.g[2];
    T(g3, 60, 70, '特徴の重要度（論文 Table 2 の上位 6 つと最下位）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var imp = [['ホームの再訪の間隔', 0.13, 1], ['同・差分', 0.072, 0], ['エントロピー多様性', 0.068, 1], ['KL 多様性・差分', 0.062, 0],
      ['エントロピー多様性・差分', 0.058, 0], ['KL 多様性', 0.058, 0], ['訪問日数', 0.012, 0]];
    var X0 = 290, SC = 2400;
    el('line', { x1: X0, x2: X0, y1: 92, y2: 452, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = imp.map(function (d, k) {
      var y = 100 + k * 50 + (k === 6 ? 10 : 0), col = d[2] ? C.b : C.gray;
      T(g3, X0 - 12, y + 24, d[0], { 'font-size': 15, fill: d[2] ? C.b : C.ink, 'text-anchor': 'end', 'font-weight': d[2] ? 650 : 400 });
      var r = el('rect', { x: X0, y: y + 6, width: 0, height: 26, fill: col }, g3);
      var lb = el('text', { x: X0 + d[1] * SC + 8, y: y + 25, 'font-size': 14, 'font-weight': 600, fill: d[2] ? C.b : C.muted }, g3);
      lb.textContent = String(d[1]);
      return { rect: r, lab: lb, w: d[1] * SC, t0: 16.6 + k * 0.35 };
    });
    S.p3 = TZ.panel(g3, PX + 40, 130, '選んだ代理', C.b, [['ホームへの再訪の間隔', 15], ['話題のエントロピー', 15], null, ['AUC 0.691', 14, C.muted], ['（層別のモデルは 0.61）', 14, C.muted]]);
    TZ.note(g3, '論文 Table 2 の数値から作図');

    // ===== scene 4: reward shaping =====
    var g4 = S.g[3];
    T(g4, 60, 80, '元の報酬 r に代理の倍率を掛ける（REINFORCE の推薦）', { 'font-size': 15, fill: C.muted });
    S.e4 = [
      ['多様性（式 10）', 'r × exp[ m (Dₜ − Dₜ₋₁) ]', '直近 2 週間の話題のエントロピーが増えれば大きく（m = 5）'],
      ['ホームの再訪（式 11）', 'r × ( 1 + c · 1[ 再訪 < T₀ ] )', '消費のあと T₀ 以内にホームへ戻れば上乗せ（c = 10）']
    ].map(function (e, k) {
      var y = 120 + k * 150, g = el('g', {}, g4);
      el('rect', { x: 60, y: y, width: 520, height: 120, rx: 10, fill: C.bsoft }, g);
      T(g, 80, y + 32, e[0], { 'font-size': 16, 'font-weight': 650, fill: C.b });
      el('text', { x: 80, y: y + 70, 'font-size': 20, fill: C.ink, 'font-weight': 600 }, g).textContent = e[1];
      T(g, 80, y + 102, e[2], { 'font-size': 14, fill: C.muted });
      return { g: g, t0: 24.6 + k * 1.4 };
    });
    S.p4 = TZ.panel(g4, PX, 130, 'オンラインの A/B テスト', C.b, [['多様性：主要な指標と', 15], ['利用の継続が有意に改善', 15], null, ['再訪：訪問の頻度が上がり、', 15], ['主に低頻度の利用者から', 15], null, ['増加の数値は本文になし', 14, C.muted]]);
    TZ.note(g4, '模式図（式は論文の式 10、11 を簡略化）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['5 か月後に高頻度になった割合', '約 2.3%'], ['重要度の 1 位', 'ホームの再訪の間隔']],
      venue: 'KDD 2022', title: ['Surrogate for Long-Term User Experience', 'in Recommender Systems'], tsize: 30,
      sub: '推薦システムの長期の利用者の体験の代理指標',
      authors: ['Yuyan Wang, Mohit Sharma, Can Xu, Sriraj Badam, Qian Sun,', 'Lee Richardson, Lisa Chung, Ed H. Chi, Minmin Chen'], url: 'doi.org/10.1145/3534678.3539073'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k1 = seg(t, 2.0, 3.2);
    S.d1.forEach(function (d, i) {
      d.c.setAttribute('opacity', seg(t, 0.4 + i * 0.006, 0.8 + i * 0.006));
      if (d.hi) { d.c.setAttribute('fill', H.mix(C.a, C.b, k1)); d.c.setAttribute('fill-opacity', 0.35 + 0.65 * k1); }
    });
    S.tl1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.r2.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.4)); });
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.b3.forEach(function (b) {
      b.rect.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.7));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.e4.forEach(function (e) { e.g.setAttribute('opacity', seg(t, e.t0, e.t0 + 0.5)); });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
