// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 40; }
    lines.forEach(function (l) {
      if (l === null) { yy += 20; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  function title(g, o) {
    var n = o.cards.length, w = 310, gap = 50, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 38, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 66, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 94, c[1], { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 164, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 212 + i * 38, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 212 + o.title.length * 38;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 52 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 62 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();

// =====================================================================
// teaser-scenes.js — Ugander, Karrer, Backstrom & Kleinberg (KDD 2013).
// Unofficial explainer. Scenes 1-3 are schematics (模式図).
// Scene 4 uses exact asymptotic variance coefficients from Section 4.1 for the
// cycle graph (d = 2, p = 1/2): c = 1 gives 15/2 = 7.50; c >= 2 gives c/2 + 2 + 4/c.
// Colours: orange = independent vertex randomization / exponential blow-up;
//          blue = graph cluster randomization (GCR) / 3-net clustering / linear bound.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">頂点ごとに独立して割り当てる</span>と、近隣まで同じ条件に入る確率が次数に指数的に小さくなる。', en: '' },
    { ja: '近隣の処置状態から曝露条件を定め、曝露確率の逆数で重みづける Horvitz-Thompson 推定量を使う。', en: '' },
    { ja: '<span class="B">グラフをクラスタに分けてクラスタ単位で割り当てる</span>と、接続クラスタ数が減り分散が抑えられる。', en: '' },
    { ja: '閉路グラフでは近傍の大きさに合うクラスタ規模 <span class="B">c = 3</span> で漸近分散が最小（7.50 → 4.83）になる。', en: '' },
    { ja: '成長制限グラフで 3-net クラスタ化を行うと、推定量の分散の上界が次数に線形へ下がる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  // Shared 12-node schematic graph arranged in 3 clusters of 4
  var NODES = [
    // Cluster 0 (left-top)
    [135, 165], [215, 135], [225, 225], [140, 255],
    // Cluster 1 (center-bottom)
    [325, 295], [405, 270], [415, 365], [330, 390],
    // Cluster 2 (right-top)
    [455, 130], [540, 115], [555, 200], [470, 215]
  ];
  var EDGES = [
    [0,1],[1,2],[2,3],[3,0],[0,2],[1,3],
    [4,5],[5,6],[6,7],[7,4],[4,6],[5,7],
    [8,9],[9,10],[10,11],[11,8],[8,10],[9,11],
    [2,4],[2,8],[5,11],[1,8]
  ];
  // Vertex randomization (mixed) vs cluster randomization (cluster 0 & 2 treated, cluster 1 control)
  var VERTEX_T = [1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1];
  var CLUST_T  = [1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: independent vertex randomization =====
    var g1 = S.g[0];
    T(g1, 60, 72, '頂点単位の独立なランダム化（p = 1/2）', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    EDGES.forEach(function (e) {
      el('line', { x1: NODES[e[0]][0], y1: NODES[e[0]][1], x2: NODES[e[1]][0], y2: NODES[e[1]][1], stroke: '#B8C2D0', 'stroke-width': 2 }, g1);
    });
    S.v1 = NODES.map(function (p, i) {
      return {
        c: el('circle', { cx: p[0], cy: p[1], r: 19, fill: C.gray, stroke: '#fff', 'stroke-width': 2.5 }, g1),
        t: VERTEX_T[i], i: i
      };
    });
    S.hi1 = el('circle', { cx: NODES[2][0], cy: NODES[2][1], r: 27, fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '5 4', opacity: 0 }, g1);
    S.lb1 = T(g1, 345, 455, '隣接頂点に処置（橙）と対照（灰）が混在', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
    S.p1 = TZ.panel(g1, PX, 140, '頂点ランダム化の壁', C.a, [
      ['全近傍が同じ条件になる', 15],
      ['確率は p^(d+1)', 16, C.a, 650],
      null,
      ['次数 d が大きいほど', 15],
      ['確率が指数的に低下', 15],
      null,
      ['分散の下界は', 15, C.muted],
      ['次数 d に指数的', 15, C.a, 650]
    ]);
    TZ.note(g1, '模式図');

    // ===== Scene 2: network exposure & HT weighting =====
    var g2 = S.g[1];
    T(g2, 60, 72, 'ネットワーク曝露と逆確率重みづけ（HT 推定量）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    // Center node + 5 neighbors on left
    var cx2 = 240, cy2 = 250, R2 = 115;
    var nb2 = [];
    for (var k = 0; k < 5; k++) {
      var ang = -Math.PI / 2 + k * (2 * Math.PI / 5);
      nb2.push([cx2 + R2 * Math.cos(ang), cy2 + R2 * Math.sin(ang)]);
    }
    nb2.forEach(function (p) {
      el('line', { x1: cx2, y1: cy2, x2: p[0], y2: p[1], stroke: '#94A3B8', 'stroke-width': 2.5 }, g2);
    });
    S.nb2 = nb2.map(function (p) {
      return el('circle', { cx: p[0], cy: p[1], r: 22, fill: C.gray, stroke: '#fff', 'stroke-width': 2.5 }, g2);
    });
    S.c2 = el('circle', { cx: cx2, cy: cy2, r: 26, fill: C.b, stroke: C.ink, 'stroke-width': 2.5 }, g2);
    el('text', { x: cx2, y: cy2 + 6, 'font-size': 17, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' }, g2).textContent = 'i';
    S.ring2 = el('circle', { cx: cx2, cy: cy2, r: 152, fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '7 5', opacity: 0 }, g2);
    S.eq2 = el('g', { opacity: 0 }, g2);
    el('rect', { x: 420, y: 175, width: 215, height: 150, rx: 12, fill: C.panel, stroke: C.hair }, S.eq2);
    T(S.eq2, 527, 210, 'HT 推定量の各項', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(S.eq2, 527, 248, 'Yᵢ · 1[Z ∈ σᵢ¹] / πᵢ¹', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.eq2, 527, 286, 'πᵢ¹ が小さすぎると', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(S.eq2, 527, 308, '重み 1/πᵢ¹ が跳ね上がる', { 'font-size': 14, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 140, '曝露条件の設計', C.ink, [
      ['全近傍・絶対 k 近傍・', 15],
      ['割合 q 近傍などを定義', 15],
      null,
      ['曝露確率 πᵢ を知れば', 15],
      ['HT 推定量は不偏', 15, C.b, 600],
      null,
      ['課題：πᵢ を大きく保ち', 15, C.muted],
      ['分散を抑える割当設計', 15, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== Scene 3: graph cluster randomization =====
    var g3 = S.g[2];
    T(g3, 60, 72, 'グラフクラスタランダム化（クラスタ単位で割当）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.cl3 = [
      el('rect', { x: 98, y: 100, width: 162, height: 188, rx: 24, fill: C.bsoft, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4', opacity: 0 }, g3),
      el('rect', { x: 290, y: 235, width: 162, height: 188, rx: 24, fill: '#F2F4F7', stroke: '#94A3B8', 'stroke-width': 2, 'stroke-dasharray': '6 4', opacity: 0 }, g3),
      el('rect', { x: 422, y: 80, width: 168, height: 168, rx: 24, fill: C.bsoft, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4', opacity: 0 }, g3)
    ];
    EDGES.forEach(function (e) {
      el('line', { x1: NODES[e[0]][0], y1: NODES[e[0]][1], x2: NODES[e[1]][0], y2: NODES[e[1]][1], stroke: '#B8C2D0', 'stroke-width': 2 }, g3);
    });
    S.v3 = NODES.map(function (p, i) {
      return {
        c: el('circle', { cx: p[0], cy: p[1], r: 19, fill: C.gray, stroke: '#fff', 'stroke-width': 2.5 }, g3),
        t: CLUST_T[i], i: i
      };
    });
    S.clab3 = [
      T(g3, 179, 92, 'クラスタ C₁', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' }),
      T(g3, 371, 446, 'クラスタ C₂', { 'font-size': 14, 'font-weight': 600, fill: C.muted, 'text-anchor': 'middle' }),
      T(g3, 506, 72, 'クラスタ C₃', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' })
    ];
    S.p3 = TZ.panel(g3, PX, 140, '3-net クラスタ化', C.b, [
      ['各頂点が接する', 15],
      ['クラスタ数 |Sᵢ| ≤ κ³', 16, C.b, 650],
      null,
      ['曝露確率は動的計画法', 15],
      ['O(d_max · s) で厳密計算', 15, C.ink, 600],
      null,
      ['分散の上界が', 15, C.muted],
      ['次数 d に線形へ改善', 15, C.b, 650]
    ]);
    TZ.note(g3, '模式図');

    // ===== Scene 4: cycle graph exact asymptotic variance (Section 4.1) =====
    var g4 = S.g[3];
    T(g4, 60, 72, '閉路グラフの漸近分散係数（d = 2, p = 1/2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 155, X1 = 565, VMAX = 8.5, Y0 = 120, ROWH = 56;
    function sc(v) { return X0 + (v / VMAX) * (X1 - X0); }
    var rows = [
      { label: 'c = 1（頂点）', v: 7.50, txt: '7.50', col: C.a },
      { label: 'c = 2', v: 5.00, txt: '5.00', col: '#94A3B8' },
      { label: 'c = 3（最小）', v: 29 / 6, txt: '4.83', col: C.b },
      { label: 'c = 4', v: 5.00, txt: '5.00', col: '#94A3B8' },
      { label: 'c = 6', v: 17 / 3, txt: '5.67', col: '#94A3B8' },
      { label: 'c = 10', v: 7.40, txt: '7.40', col: '#94A3B8' }
    ];
    [0, 2, 4, 6, 8].forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: Y0 - 8, y2: Y0 + rows.length * ROWH - 8, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: sc(v), y: Y0 + rows.length * ROWH + 14, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = String(v);
    });
    el('line', { x1: X0, x2: X0, y1: Y0 - 8, y2: Y0 + rows.length * ROWH - 8, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, (X0 + X1) / 2, Y0 + rows.length * ROWH + 40, '漸近分散の係数（Ȳ² / n 倍）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.b4 = rows.map(function (r, i) {
      var y = Y0 + i * ROWH + 4;
      T(g4, X0 - 12, y + 23, r.label, { 'font-size': 15, fill: r.col === C.b ? C.b : r.col === C.a ? C.a : C.ink, 'font-weight': (r.col === C.b || r.col === C.a) ? 650 : 400, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y, width: 0, height: 32, rx: 4, fill: r.col }, g4);
      var lab = el('text', { x: sc(r.v) + 8, y: y + 22, 'font-size': 15, 'font-weight': 650, fill: r.col === '#94A3B8' ? C.muted : r.col, opacity: 0 }, g4);
      lab.textContent = r.txt;
      return { rect: rect, lab: lab, w: sc(r.v) - X0, t0: 24.8 + i * 0.45 };
    });
    S.p4 = TZ.panel(g4, PX, 140, '閉路グラフの結果', C.ink, [
      ['式：c/2 + 2 + 4/c', 15, C.ink, 600],
      ['（c ≥ 2、全近傍曝露）', 14, C.muted],
      null,
      ['c = 3（近傍規模 d+1）で', 15, C.b, 650],
      ['分散が最小に', 15, C.b, 650],
      null,
      ['c が大きすぎると', 15, C.muted],
      ['相関が増え分散が再上昇', 15, C.muted]
    ]);
    TZ.note(g4, '論文 4.1 節の閉路グラフ漸近分散式');

    // ===== Scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['3-net クラスタ化', '分散上界が次数に線形'], ['厳密な曝露確率', '動的計画法 O(d_max s)']],
      venue: 'KDD 2013',
      title: ['Graph Cluster Randomization:', 'Network Exposure to Multiple Universes'],
      tsize: 28,
      sub: 'グラフクラスタによるランダム化：複数の宇宙へのネットワーク曝露',
      authors: ['Johan Ugander, Brian Karrer, Lars Backstrom, Jon Kleinberg'],
      url: 'arxiv.org/abs/1305.6979'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.v1.forEach(function (v) {
      var k = v.t ? seg(t, 1.0 + v.i * 0.14, 1.5 + v.i * 0.14) : 0;
      v.c.setAttribute('fill', H.mix(C.gray, C.a, k));
    });
    S.hi1.setAttribute('opacity', seg(t, 3.0, 3.6));
    S.lb1.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));

    // Scene 2
    S.nb2.forEach(function (c, i) {
      var k = seg(t, 9.0 + i * 0.35, 9.5 + i * 0.35);
      c.setAttribute('fill', H.mix(C.gray, C.b, k));
    });
    S.ring2.setAttribute('opacity', seg(t, 11.2, 11.8));
    S.eq2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));

    // Scene 3
    S.cl3.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 16.8 + i * 0.35, 17.4 + i * 0.35)); });
    S.clab3.forEach(function (l, i) { l.setAttribute('opacity', seg(t, 17.0 + i * 0.35, 17.6 + i * 0.35)); });
    S.v3.forEach(function (v) {
      var k = v.t ? seg(t, 18.6 + Math.floor(v.i / 4) * 0.45, 19.2 + Math.floor(v.i / 4) * 0.45) : 0;
      v.c.setAttribute('fill', H.mix(C.gray, C.b, k));
    });
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));

    // Scene 4
    S.b4.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.65))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.45, b.t0 + 0.85));
    });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
