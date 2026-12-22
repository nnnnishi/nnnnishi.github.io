// =====================================================================
// teaser-scenes.js — A. N. Elmachtoub, J. Shi, Tight Guarantees for Static Policies in Vehicle Sharing
// Networks (arXiv:2610.13089), unofficial explainer. Player: ../../../assets/teaser-engine.js.
// Scene 1: N locations, C vehicles; price moves demand and where vehicles end up; customers at an
//          empty location leave; the dynamic state is too large (Sec 1-2; 模式図 with made-up trips).
// Scene 2: prior guarantees B_{C,N} (Benjaafar & Shen) and C/(C+N-1) (zero travel) for C = 10,
//          computed by the explainer from the formulas quoted in Sec 1 and 3.
// Scene 3: the static policy lambda~ = v/alpha built from the optimal dynamic policy: availabilities
//          shrink by a common ratio; a balanced policy has equal availability (Lemma 1; 模式図).
// Scene 4: gamma_{C,N}, its lower bound and B_{C,N} for C = 10 (Theorem 1, Corollary 1; computed).
// Scene 5: takeaway badges + title card.
// Colours: orange = existing balanced approach / prior bounds / lost customers;
//          blue = the constructed static policy, gamma_{C,N}, the convex program.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '価格は乗車の需要だけでなく、車両がどこに残るかも変える。<span class="A">最適な動的価格は状態が多すぎて計算できない</span>。', en: '' },
    { ja: 'これまでの静的価格の保証は、<span class="A">地点の数 N が車両の数 C を大きく上回ると 0 に近づく</span>。', en: '' },
    { ja: '<span class="B">最適な動的方策で車両がいるときの平均の需要を固定価格にすると、どの地点の利用可能性も同じ比率で縮む</span>。', en: '' },
    { ja: 'その比率の最悪値 γ<sub>C,N</sub> はタイトで、<span class="B">どの C, N でも 1/2 以上</span>になる。', en: '' },
    { ja: '最適な静的方策は凸最適化問題1つで求まり、空車の回送を加えても同じ保証が成り立つ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 650;
  function sub(s) { return '<tspan baseline-shift="sub" font-size="72%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- formulas (Theorem 1, Corollary 1, zero-travel bound of Waserhole & Jost) ----------
  function gammaCN(Cv, N) {
    var m = Math.min(N, Cv), rho = Cv - m, G = [], k, i, term = rho > 0 ? Math.exp(-rho) : 1;
    for (k = 0; k <= Cv; k++) { G.push(rho > 0 ? term : (k === 0 ? 1 : 0)); if (rho > 0) term = term * rho / (k + 1); }
    for (i = 0; i < m; i++) for (k = 1; k <= Cv; k++) G[k] = G[k] + G[k - 1];
    return G[Cv - 1] / G[Cv];
  }
  function lowerCN(Cv, N) { return Cv / (Cv + Math.min(Cv - 1, Math.sqrt(Cv * N))); }
  function bCN(Cv, N) {
    var x = (N - 1) / (2 * Cv) + 1 / (2 * (N + Cv));
    return 1 + x - Math.sqrt(x * x + (N - 1) / Cv + 1 / (N + Cv));
  }
  function wjCN(Cv, N) { return Cv / (Cv + N - 1); }

  // ---------- scene 1: toy network (N = 6, C = 4), made-up trips ----------
  var NODES = [[150, 170], [330, 130], [520, 180], [560, 370], [360, 440], [150, 380]];
  var START = [0, 0, 2, 4];
  var TRIPS = [
    [[0, 1, 1.0, 2.6], [1, 2, 4.0, 5.6]],
    [[0, 5, 2.0, 3.4], [5, 4, 5.0, 6.4]],
    [[2, 3, 1.5, 3.0], [3, 4, 3.8, 5.2]],
    [[4, 0, 2.5, 4.5]]
  ];
  var LOST = [[1, 0.8], [3, 1.0], [5, 6.0]];
  function vehicleAt(v, s) {
    var at = START[v], tr = TRIPS[v];
    for (var i = 0; i < tr.length; i++) {
      var a = tr[i];
      if (s < a[2]) return { node: at };
      if (s < a[3]) { var k = H.ease((s - a[2]) / (a[3] - a[2])); return { x: NODES[a[0]][0] + (NODES[a[1]][0] - NODES[a[0]][0]) * k, y: NODES[a[0]][1] + (NODES[a[1]][1] - NODES[a[0]][1]) * k, moving: true }; }
      at = a[1];
    }
    return { node: at };
  }

  // ---------- charts (scenes 2 and 4): C = 10, N = 1..60 ----------
  var CC = 10, NM = 60;
  var P = { x0: 90, x1: 590, y0: 440, y1: 130 };
  function px(n) { return P.x0 + (n - 1) / (NM - 1) * (P.x1 - P.x0); }
  function py(v) { return P.y0 - v * (P.y0 - P.y1); }
  function series(f) { var a = []; for (var n = 1; n <= NM; n++) a.push([px(n), py(f(n))]); return a; }
  var SB = series(function (n) { return bCN(CC, n); });
  var SW = series(function (n) { return wjCN(CC, n); });
  var SG = series(function (n) { return n >= CC ? CC / (2 * CC - 1) : gammaCN(CC, n); });
  var SL = series(function (n) { return lowerCN(CC, n); });
  function pts(a, k) { var n = Math.max(1, Math.round(k * (a.length - 1))); return a.slice(0, n + 1).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
  function chartAxes(g) {
    el('line', { x1: P.x0, y1: P.y0, x2: P.x1, y2: P.y0, stroke: C.ink, 'stroke-width': 1.3 }, g);
    el('line', { x1: P.x0, y1: P.y0, x2: P.x0, y2: P.y1 - 10, stroke: C.ink, 'stroke-width': 1.3 }, g);
    [0, 0.5, 1].forEach(function (v) { t2(g, P.x0 - 10, py(v) + 5, String(v), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); });
    [1, 10, 20, 40, 60].forEach(function (n) { t2(g, px(n), P.y0 + 24, String(n), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    t2(g, P.x1, P.y0 + 48, '地点の数 N（C = 10）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    el('line', { x1: px(CC), y1: P.y1 - 6, x2: px(CC), y2: P.y0, stroke: '#8A94A6', 'stroke-width': 1.2, 'stroke-dasharray': '3 4' }, g);
    t2(g, px(CC) + 6, P.y1 + 8, 'N = C', '', { 'font-size': 14, fill: C.muted });
  }

  // ---------- scene 3: availability bars (made-up heights) ----------
  var ALPHA = [0.92, 0.75, 0.55, 0.30, 0.15], RATIO = 0.62, BAL = 0.42;
  var BX = 100, BY = 440, BH = 280, BW = 96;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '車両シェアリング網（N = 6、C = 4 の模式図）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 0], [1, 4]];
    E.forEach(function (e) {
      el('line', { x1: NODES[e[0]][0], y1: NODES[e[0]][1], x2: NODES[e[1]][0], y2: NODES[e[1]][1], stroke: '#D9DEE6', 'stroke-width': 3 }, g1);
    });
    NODES.forEach(function (n, i) {
      el('circle', { cx: n[0], cy: n[1], r: 30, fill: '#F8FAFC', stroke: '#8A94A6', 'stroke-width': 2 }, g1);
      t2(g1, n[0], n[1] + 50, '地点 ' + (i + 1), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.veh = [0, 1, 2, 3].map(function () { return el('rect', { width: 26, height: 16, rx: 4, fill: C.b }, g1); });
    S.lost = LOST.map(function (L) {
      var g = el('g', {}, g1), n = NODES[L[0]];
      t2(g, n[0] + 34, n[1] - 22, '×', '', { 'font-size': 26, 'font-weight': 700, fill: C.a });
      t2(g, n[0] + 56, n[1] - 24, '去る', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
      return g;
    });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, 'N 地点・C 台', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 168, '地点の組ごとに客が来る', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 214, '価格 → 乗車の需要', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 242, '→ どこに車両が残るか', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 288, '車両がなければ客は去る', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 334, '動的価格の状態', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 362, '各地点の台数と、移動中の', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 388, '各車両の経過時間', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 424, '→ 計算できない', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(g1, 940, 518, '模式図（論文 1〜2 節。乗車の動きは架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, 'これまでの静的価格の保証（C = 10）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    chartAxes(g2);
    S.s2b = el('polyline', { points: '', fill: 'none', stroke: C.a, 'stroke-width': 3 }, g2);
    S.s2w = el('polyline', { points: '', fill: 'none', stroke: C.a, 'stroke-width': 2.2, 'stroke-dasharray': '7 5' }, g2);
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 150, 'B' + sub('C,N') + '（実線）', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 178, 'Benjaafar & Shen (2023)', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 204, 'N = 60 で ' + bCN(CC, 60).toFixed(3), '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 250, 'C/(C+N−1)（破線）', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 278, '移動時間ゼロの場合', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 304, 'N = 60 で ' + wjCN(CC, 60).toFixed(3), '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 360, 'N が C を大きく上回ると', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 388, '0 に近づく', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(g2, 940, 518, '論文の式から解説者が計算', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '各地点の利用可能性 α' + sub('i') + '（車両が1台以上いる確率）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: BX - 20, y1: BY, x2: BX + BW * 5, y2: BY, stroke: C.ink, 'stroke-width': 1.3 }, g3);
    S.s3dyn = el('g', {}, g3); S.s3sta = []; S.s3bal = el('g', {}, g3);
    ALPHA.forEach(function (a, i) {
      var x = BX + i * BW;
      el('rect', { x: x, y: BY - a * BH, width: 60, height: a * BH, fill: 'none', stroke: '#8A94A6', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, S.s3dyn);
      t2(g3, x + 30, BY + 26, '地点 ' + (i + 1), '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      S.s3sta.push(el('rect', { x: x + 10, y: BY, width: 40, height: 0, fill: C.b }, g3));
    });
    el('line', { x1: BX - 12, y1: BY - BAL * BH, x2: BX + BW * 5 - 20, y2: BY - BAL * BH, stroke: C.a, 'stroke-width': 4 }, S.s3bal);
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, '最適な動的方策（破線の枠）', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    t2(p3, PX, 166, '利用可能性は地点ごとに偏る', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 212, '到着率 = v' + sub('ij') + ' / α' + sub('i'), '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 240, '車両がいるときの平均の需要', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 266, 'を固定価格にする（青）', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 292, '→ どの地点も同じ比率で縮む', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    S.p3b = el('g', {}, g3);
    t2(S.p3b, PX, 342, '均衡させた静的方策（線）', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    t2(S.p3b, PX, 368, '利用可能性はどの地点も同じ', '', { 'font-size': 15, fill: C.ink });
    t2(g3, 940, 518, '模式図（論文 3 節、Lemma 1。高さは架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '本論文の保証 γ' + sub('C,N') + ' と既存の保証（C = 10）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    chartAxes(g4);
    el('line', { x1: P.x0, y1: py(0.5), x2: P.x1, y2: py(0.5), stroke: '#8A94A6', 'stroke-width': 1.2, 'stroke-dasharray': '3 4' }, g4);
    S.s4b = el('polyline', { points: '', fill: 'none', stroke: C.a, 'stroke-width': 2.6 }, g4);
    S.s4l = el('polyline', { points: '', fill: 'none', stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, g4);
    S.s4g = el('polyline', { points: '', fill: 'none', stroke: C.b, 'stroke-width': 3.4 }, g4);
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 150, 'γ' + sub('C,N') + '（青の実線、タイト）', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 178, 'N ≥ C では C/(2C−1) = ' + (CC / (2 * CC - 1)).toFixed(3), '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 222, '下界（青の破線）', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 250, 'C/(C + min{C−1, √(CN)})', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 294, 'B' + sub('C,N') + ' を常に上回る', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p4, PX, 322, '（Corollary 1、オレンジ）', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 376, '1/2 を下回らない', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(g4, 940, 518, '論文の式（Theorem 1）から解説者が計算', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: 'γ' + sub('C,N') + ' ≥ C/(C + min{C−1, √(CN)}) ≥ 1/2（タイト）', desc: '一般の移動時間と凹の目的関数で成り立つ（Theorem 1）。移動時間ゼロなら C/(C+min{C,N}−1)。' },
      { y: 144, title: '最適な静的方策は凸最適化問題1つ', desc: 'z' + sub('ij') + ' = ω' + sub('i') + 'λ' + sub('ij') + ' と置き換える（Theorem 3）。均衡させた方策は平均 94.29〜99.56%、最小 71.08%。' },
      { y: 228, title: '空車の回送を加えても同じ保証', desc: '価格と回送の確率を固定した静的方策で γ' + sub('C,N') + ' 以上（Theorem 4）。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
      t2(bg, 82, b.y + 55, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 326, width: 840, height: 166, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 362, 'arXiv · 2026 · 2610.13089', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 404, 'Tight Guarantees for Static Policies', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 432, 'in Vehicle Sharing Networks', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 460, 'Adam N. Elmachtoub, Jiaqi Shi（Columbia University）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 484, 'https://arxiv.org/abs/2610.13089', '', { 'font-size': 14, fill: '#94A3B8' });

    return S;
  }

  function render(S, t) {
    var a1 = seg(t, 0.0, 0.5) * (1 - seg(t, 7.6, 8.0));
    var a2 = seg(t, 8.0, 8.5) * (1 - seg(t, 15.6, 16.0));
    var a3 = seg(t, 16.0, 16.5) * (1 - seg(t, 23.6, 24.0));
    var a4 = seg(t, 24.0, 24.5) * (1 - seg(t, 32.6, 33.0));
    var a5 = seg(t, 33.0, 33.5) * (1 - seg(t, 39.6, 40.0));
    [a1, a2, a3, a4, a5].forEach(function (v, i) {
      S.g[i].setAttribute('opacity', v.toFixed(3));
      S.g[i].style.display = v > 0.002 ? '' : 'none';
    });

    if (a1 > 0.002) {
      var s = t, stack = {};
      S.veh.forEach(function (r, v) {
        var p = vehicleAt(v, s), x, y;
        if (p.moving) { x = p.x; y = p.y; }
        else { var k = stack[p.node] || 0; stack[p.node] = k + 1; var off = [[0, -9], [0, 11], [-15, 1], [15, 1]][k]; x = NODES[p.node][0] + off[0]; y = NODES[p.node][1] + off[1]; }
        r.setAttribute('x', (x - 13).toFixed(1)); r.setAttribute('y', (y - 8).toFixed(1));
        r.setAttribute('fill', p.moving ? C.ink : C.b);
      });
      S.lost.forEach(function (g, i) { var tl = LOST[i][1]; op(g, seg(s, tl, tl + 0.3) * (1 - seg(s, tl + 1.6, tl + 2.0))); });
      op(S.p1, seg(t, 1.2, 2.0));
    }

    if (a2 > 0.002) {
      S.s2b.setAttribute('points', pts(SB, seg(t, 8.6, 12.0)));
      S.s2w.setAttribute('points', pts(SW, seg(t, 9.4, 12.8)));
      op(S.p2, seg(t, 9.6, 10.4));
    }

    if (a3 > 0.002) {
      op(S.s3dyn, seg(t, 16.5, 17.3));
      var k = seg(t, 18.0, 19.8), sh = 1 - (1 - RATIO) * seg(t, 19.8, 21.0);
      S.s3sta.forEach(function (r, i) { var h = ALPHA[i] * BH * k * sh; r.setAttribute('y', (BY - h).toFixed(1)); r.setAttribute('height', h.toFixed(1)); });
      op(S.p3, seg(t, 17.3, 18.1));
      op(S.s3bal, seg(t, 21.4, 22.0));
      op(S.p3b, seg(t, 21.4, 22.0));
    }

    if (a4 > 0.002) {
      S.s4g.setAttribute('points', pts(SG, seg(t, 24.6, 27.6)));
      S.s4l.setAttribute('points', pts(SL, seg(t, 26.0, 28.6)));
      S.s4b.setAttribute('points', pts(SB, seg(t, 27.4, 30.0)));
      op(S.p4, seg(t, 25.2, 26.0));
    }

    if (a5 > 0.002) {
      S.s5b.forEach(function (bg, i) { op(bg, seg(t, 33.4 + i * 0.6, 34.0 + i * 0.6)); });
      op(S.s5card, seg(t, 35.4, 36.2));
    }
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30.5
  });
})();
