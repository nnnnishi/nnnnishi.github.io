// =====================================================================
// teaser-scenes.js — Caljon, Van Belle, Berrevoets & Verbeke (EJOR 2026), unofficial explainer.
// Player: ../../../assets/teaser-engine.js (shared, not copied).
// Scenes 1–3 are schematics with explainer-chosen toy values (labelled 模式図): own effect tau_i on each
// node, and every node gains 0.4 x (share of treated neighbours). Totals follow from that toy model.
// Scene 4 uses the allocation-similarity numbers printed in the paper's Figure 8 (Flickr test set,
// column OG; arXiv v2). No values are read off a plot.
// Colours: orange = ranking by each person's own effect (UM / TARNet);
//          blue = OTAPI, optimising the predicted total effect of the whole allocation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '<span class="A">自分への効果の順</span>に上位 k 人へ配ると、隣人への波及を見落とす。', en: '' },
    { ja: 'ハブの 1 人に配るだけで、隣人 4 人の結果が上がる。誰に配ると得かはほかに誰に配るかで変わる。', en: '' },
    { ja: '<span class="B">OTAPI</span> は推定器で総効果を予測し、総効果が最も増える人を 1 人ずつ加える（貪欲法の場合）。', en: '' },
    { ja: 'Flickr で k = 5% のとき、<span class="B">OTAPI-GA</span> の配布先の 82% が OG と重なり、<span class="A">TARNet</span> は 8% だった。', en: '' },
    { ja: '干渉があるときは並べるのをやめ、総効果の予測を目的関数にして配り方の組合せを探す。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;   // right-hand explanation column

  // toy network: hub H with four leaves, and a connected pair X–Y
  var NODES = {
    H: { x: 200, y: 280, r: 30, tau: '0.20', lx: 200, ly: 342 },
    L1: { x: 100, y: 180, r: 22, tau: '0.25', lx: 100, ly: 142 },
    L2: { x: 300, y: 180, r: 22, tau: '0.25', lx: 300, ly: 142 },
    L3: { x: 100, y: 380, r: 22, tau: '0.25', lx: 100, ly: 432 },
    L4: { x: 300, y: 380, r: 22, tau: '0.25', lx: 300, ly: 432 },
    X: { x: 450, y: 200, r: 30, tau: '0.35', lx: 450, ly: 152 },
    Y: { x: 540, y: 330, r: 30, tau: '0.30', lx: 540, ly: 392 }
  };
  var EDGES = [['H', 'L1'], ['H', 'L2'], ['H', 'L3'], ['H', 'L4'], ['X', 'Y']];
  var LEAVES = ['L1', 'L2', 'L3', 'L4'];

  function txt(g, x, y, s, a) { var e = el('text', Object.assign({ x: x, y: y }, a || {}), g); e.innerHTML = s; return e; }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  // draw the toy network into group g; returns circles keyed by node name
  function network(g, withTau) {
    EDGES.forEach(function (e) {
      var a = NODES[e[0]], b = NODES[e[1]];
      el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: C.gray, 'stroke-width': 3 }, g);
    });
    var o = {};
    Object.keys(NODES).forEach(function (k) {
      var n = NODES[k];
      o[k] = el('circle', { cx: n.x, cy: n.y, r: n.r, fill: '#fff', stroke: C.gray, 'stroke-width': 2.5 }, g);
      if (k.charAt(0) !== 'L') {
        o[k + 'lab'] = txt(g, n.x, n.y + 7, k, { 'font-size': 20, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      }
    });
    if (withTau) {
      o.tau = el('g', {}, g);
      Object.keys(NODES).forEach(function (k) {
        var n = NODES[k];
        txt(o.tau, n.lx, n.ly, n.tau, { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
      });
    }
    return o;
  }
  function fillNode(o, k, color, on) {
    o[k].setAttribute('fill', on ? color : '#fff');
    o[k].setAttribute('stroke', on ? color : C.gray);
    if (o[k + 'lab']) o[k + 'lab'].setAttribute('fill', on ? '#fff' : C.ink);
  }
  function softNode(o, k, color, soft, on) {
    o[k].setAttribute('fill', on ? soft : '#fff');
    o[k].setAttribute('stroke', on ? color : C.gray);
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: rank by own effect, pick the top two (X, Y) =====
    var g1 = S.g[0];
    S.n1 = network(g1, true);
    t2(g1, 70, 70, 'ノードの数字：自分が処置されたときの効果 ' + m('τ'), '', { 'font-size': 16, fill: C.muted });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 120, '予算 ' + m('k') + ' = 2 人', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    t2(p1, PX, 160, '自分への効果の順に選ぶと', '', { 'font-size': 17, fill: C.ink });
    t2(p1, PX, 200, 'X（0.35）、Y（0.30）', '', { 'font-size': 22, 'font-weight': 650, fill: C.a });
    var p1b = S.p1b = el('g', {}, g1);
    t2(p1b, PX, 270, '総効果', '', { 'font-size': 17, fill: C.ink });
    t2(p1b, PX, 314, '1.45', '', { 'font-size': 40, 'font-weight': 650, fill: C.a });
    t2(p1b, PX, 350, 'X と Y は互いに 0.4 ずつ波及', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 520, '模式図（数値は解説者が置いた例）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: treating the hub spills over to four leaves =====
    var g2 = S.g[1];
    S.n2 = network(g2, false);
    S.plus2 = LEAVES.map(function (k) {
      var n = NODES[k];
      return txt(g2, n.x, n.y + (n.y < 280 ? -36 : 52), '+0.4', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    t2(g2, 70, 70, '隣人のうち処置された割合 × 0.4 だけ結果が上がるとする', '', { 'font-size': 16, fill: C.muted });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 120, 'H 1 人に配ると', '', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    t2(p2, PX, 158, '0.20 + 0.4 × 4 = 1.80', '', { 'font-size': 20, 'font-weight': 600, fill: C.ink });
    var p2b = S.p2b = el('g', {}, g2);
    t2(p2b, PX, 230, 'X 1 人なら', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    t2(p2b, PX, 268, '0.35 + 0.4 = 0.75', '', { 'font-size': 20, 'font-weight': 600, fill: C.ink });
    var p2c = S.p2c = el('g', {}, g2);
    t2(p2c, PX, 340, 'H の効果は 0.20 と小さいが、', '', { 'font-size': 16, fill: C.muted });
    t2(p2c, PX, 366, '配ったときの総効果は最大', '', { 'font-size': 16, fill: C.muted });
    t2(g2, 940, 520, '模式図（数値は解説者が置いた例）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: OTAPI greedy adds H, then X =====
    var g3 = S.g[2];
    S.n3 = network(g3, false);
    t2(g3, 70, 70, '推定器 ' + m('M') + ' の予測から総効果を計算し、増分が最大の人を加える', '', { 'font-size': 16, fill: C.muted });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 110, 'OTAPI-GR（貪欲法）', '', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.step3a = el('g', {}, p3);
    t2(S.step3a, PX, 160, '1 人目：H（+1.80）', '', { 'font-size': 18, fill: C.ink });
    S.step3b = el('g', {}, p3);
    t2(S.step3b, PX, 200, '2 人目：X（+0.75）', '', { 'font-size': 18, fill: C.ink });
    S.tot3 = el('g', {}, p3);
    t2(S.tot3, PX, 262, '総効果', '', { 'font-size': 17, fill: C.ink });
    S.tot3v = txt(S.tot3, PX, 306, '0', { 'font-size': 40, 'font-weight': 650, fill: C.b });
    S.cmp3 = el('g', {}, p3);
    t2(S.cmp3, PX, 360, '効果の順に選ぶと 1.45', '', { 'font-size': 16, fill: C.a });
    t2(g3, 940, 520, '模式図（数値は解説者が置いた例）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: overlap with OG, Flickr, k = 5% (paper's Figure 8) =====
    var g4 = S.g[3];
    var BARS = [
      ['OTAPI-GA', 0.82, C.b], ['OTAPI-GR', 0.81, C.b], ['SD', 0.75, C.muted],
      ['DEG', 0.69, C.muted], ['CELF', 0.36, C.muted], ['TARNet', 0.08, C.a]
    ];
    var BX = 200, BW = 360, BY = 120, BH = 34, BG = 20;
    t2(g4, 70, 80, 'OG の配布先と重なった割合', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    el('line', { x1: BX, x2: BX, y1: BY - 12, y2: BY + 6 * (BH + BG) - 8, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.bars4 = BARS.map(function (b, i) {
      var y = BY + i * (BH + BG), o = {};
      txt(g4, BX - 14, y + BH / 2 + 6, b[0], { 'font-size': 17, 'font-weight': 600, fill: b[2] === C.muted ? C.ink : b[2], 'text-anchor': 'end' });
      o.r = el('rect', { x: BX, y: y, width: 0, height: BH, rx: 4, fill: b[2] }, g4);
      o.v = txt(g4, BX + BW * b[1] + 10, y + BH / 2 + 6, b[1].toFixed(2), { 'font-size': 17, 'font-weight': 650, fill: b[2] === C.muted ? C.ink : b[2] });
      o.w = BW * b[1];
      return o;
    });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 120, 'Flickr（テスト用）', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    t2(p4, PX, 150, m('k') + ' = 5%', '', { 'font-size': 18, fill: C.ink });
    t2(p4, PX, 200, 'OG：真の生成過程を', '', { 'font-size': 15, fill: C.muted });
    t2(p4, PX, 224, '目的関数にした貪欲法', '', { 'font-size': 15, fill: C.muted });
    S.p4b = el('g', {}, g4);
    t2(S.p4b, PX, 290, m('k') + ' = 40% では', '', { 'font-size': 16, fill: C.ink });
    t2(S.p4b, PX, 318, 'TARNet 0.73、OTAPI-GA 0.81', '', { 'font-size': 16, fill: C.ink });
    t2(S.p4b, PX, 350, '処置が増えると自分への', '', { 'font-size': 15, fill: C.muted });
    t2(S.p4b, PX, 374, '効果の大きさが効いてくる', '', { 'font-size': 15, fill: C.muted });
    t2(g4, 940, 520, '論文の Figure 8 の数値（arXiv v2）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    el('text', { x: 480, y: 140, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'EUROPEAN JOURNAL OF OPERATIONAL RESEARCH · 2026';
    el('text', { x: 480, y: 200, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Optimizing Treatment Allocation';
    el('text', { x: 480, y: 242, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'in the Presence of Interference';
    t2(g5, 480, 290, '干渉があるときの処置の割当てを最適化する', '', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 342, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Daan Caljon · Jente Van Belle · Jeroen Berrevoets · Wouter Verbeke';
    el('text', { x: 480, y: 400, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2410.00075';
    t2(g5, 480, 466, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // scene 1: tau labels, then X and Y picked, then the total
    S.n1.tau.setAttribute('opacity', seg(t, 1.0, 1.8));
    fillNode(S.n1, 'X', C.a, t >= 3.0);
    fillNode(S.n1, 'Y', C.a, t >= 3.6);
    S.p1.setAttribute('opacity', seg(t, 2.6, 3.4));
    S.p1b.setAttribute('opacity', seg(t, 4.6, 5.4));
    // scene 2: H treated, spillover to leaves
    fillNode(S.n2, 'H', C.b, t >= 9.2);
    LEAVES.forEach(function (k, i) {
      softNode(S.n2, k, C.b, C.bsoft, t >= 10.0 + i * 0.25);
      S.plus2[i].setAttribute('opacity', seg(t, 10.0 + i * 0.25, 10.4 + i * 0.25));
    });
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.p2b.setAttribute('opacity', seg(t, 12.2, 12.8));
    S.p2c.setAttribute('opacity', seg(t, 13.2, 13.8));
    // scene 3: greedy adds H, then X; the total counts up
    var a3 = t >= 18.0, b3 = t >= 20.2;
    fillNode(S.n3, 'H', C.b, a3);
    LEAVES.forEach(function (k) { softNode(S.n3, k, C.b, C.bsoft, a3); });
    fillNode(S.n3, 'X', C.b, b3);
    softNode(S.n3, 'Y', C.b, C.bsoft, b3);
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.4));
    S.step3a.setAttribute('opacity', seg(t, 18.0, 18.5));
    S.step3b.setAttribute('opacity', seg(t, 20.2, 20.7));
    S.tot3v.textContent = b3 ? '2.55' : a3 ? '1.80' : '0';
    S.cmp3.setAttribute('opacity', seg(t, 21.6, 22.2));
    // scene 4: bars grow in order
    S.bars4.forEach(function (o, i) {
      var s = seg(t, 25.0 + i * 0.45, 25.8 + i * 0.45);
      o.r.setAttribute('width', o.w * s);
      o.v.setAttribute('opacity', seg(t, 25.6 + i * 0.45, 26.0 + i * 0.45));
    });
    S.p4.setAttribute('opacity', seg(t, 24.8, 25.4));
    S.p4b.setAttribute('opacity', seg(t, 28.8, 29.5));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
