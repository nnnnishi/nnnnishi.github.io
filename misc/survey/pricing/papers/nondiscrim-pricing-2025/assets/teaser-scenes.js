// =====================================================================
// teaser-scenes.js — P. Strack, K. H. Yang, Non-Discriminatory Personalized Pricing
// (arXiv:2506.20925, 2025), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: value densities of the l and h groups; pricing at value gives different price
//          distributions (模式図, toy densities).
// Scene 2: a uniform price is non-discriminatory but excludes low values; in the paper's
//          example it earns < 40% of total surplus (Sec 4.2, Figure 6 text).
// Scene 3: the optimal matching rho*_c (Sec 3.2, Figure 4 description; 模式図, cutoff positions are toy).
// Scene 4: the lower bound (r+1)/(2r+1) of Proposition 3, drawn from the formula, plus the
//          ≥ 95% / < 40% statements of Sec 4.2.
// Scene 5: takeaway badges + title card.
// Colours: orange = l group (lower values, more elastic); blue = h group (higher values).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '同じ費用でも<span class="A">l 群</span>と<span class="B">h 群</span>では評価額の分布が違うので、評価額どおりの価格は差別になる。', en: '' },
    { ja: '一律の価格なら差別にならないが、論文の例では売り手が得るのは総余剰の 40% 未満にとどまる。', en: '' },
    { ja: '最適な規則は二つの群の消費者を組にし、組ごとに低い方か高い方の評価額を価格にする。', en: '' },
    { ja: '売り手は総余剰の (r+1)/(2r+1) 倍以上を確保でき、論文の例では 95% 以上になる。', en: '' },
    { ja: '余剰は中間の評価額の消費者に残る。結果まで平等にする規制は l 群に不利になる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scenes 1-2: toy densities on [0, 1] (h/l = x^2/(1-x)^2, increasing) ----------
  var D = { x0: 90, x1: 590, yBot: 400, hgt: 210 };
  function fl(x) { return x * Math.pow(1 - x, 3) / 0.10547; }
  function fh(x) { return Math.pow(x, 3) * (1 - x) / 0.10547; }
  function dx(x) { return D.x0 + x * (D.x1 - D.x0); }
  function dy(v) { return D.yBot - v * D.hgt; }
  function curve(f, a, b, closed) {
    var d = '', n = 80;
    for (var i = 0; i <= n; i++) {
      var x = a + (b - a) * i / n;
      d += (i ? 'L' : 'M') + dx(x).toFixed(1) + ' ' + dy(f(x)).toFixed(1);
    }
    if (closed) d += 'L' + dx(b).toFixed(1) + ' ' + D.yBot + 'L' + dx(a).toFixed(1) + ' ' + D.yBot + 'Z';
    return d;
  }
  function densAxes(g) {
    el('line', { x1: D.x0, y1: D.yBot, x2: D.x1 + 10, y2: D.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g);
    t2(g, D.x1, D.yBot + 30, '評価額 v（＝評価額どおりの価格）', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g, dx(0.18), dy(1) - 14, 'l 群', '', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(g, dx(0.82), dy(1) - 14, 'h 群', '', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
  }

  // ---------- Scene 3: matching (positions follow the paper's Figure 4 sketch) ----------
  var M = { x0: 90, w: 500, yh: 180, yl: 370 };
  function mx(f) { return M.x0 + f * M.w; }
  var K = { k1: 0.10, k2: 0.15, k3: 0.20, k4: 0.35, k5: 0.66 };
  var ARROWS = [
    { n: '①', from: [mx(0.05), M.yh + 10], to: [mx(0.28), M.yl - 12], at: 17.2 },
    { n: '②', from: [mx(0.075), M.yl - 10], to: [mx(0.83), M.yh + 12], at: 18.4 },
    { n: '③', from: [mx(0.175), M.yl - 10], to: [mx(0.15), M.yh + 12], at: 19.6 },
    { n: '④', from: [mx(0.52), M.yh + 10], to: [mx(0.46), M.yl - 12], at: 20.8 }
  ];

  // ---------- Scene 4: Proposition 3 lower bound ----------
  var P4 = { x0: 110, x1: 530, yBot: 430, yTop: 130, rMax: 3 };
  function px4(r) { return P4.x0 + r / P4.rMax * (P4.x1 - P4.x0); }
  function py4(b) { return P4.yBot - (b - 0.5) / 0.5 * (P4.yBot - P4.yTop); }
  function bound(r) { return (r + 1) / (2 * r + 1); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '同じ費用 c の消費者の評価額の分布', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    densAxes(g1);
    S.s1l = el('path', { d: curve(fl, 0, 1, true), fill: '#FCEBDF', stroke: C.a, 'stroke-width': 3 }, g1);
    S.s1h = el('path', { d: curve(fh, 0, 1, true), fill: C.bsoft, stroke: C.b, 'stroke-width': 3, 'fill-opacity': 0.75 }, g1);
    S.s1neq = el('g', {}, g1);
    el('rect', { x: 190, y: 438, width: 300, height: 44, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, S.s1neq);
    t2(S.s1neq, 340, 467, 'p = v なら価格の分布が群で違う', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '消費者の型', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 176, '評価額 v、費用 c、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 204, '保護属性 θ ∈ {l, h}', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 256, 'l 群：評価額が低く、', '', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    t2(p1, PX, 282, '価格に敏感', '', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    t2(p1, PX, 322, 'h 群：評価額が高い', '', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    t2(p1, PX, 374, '売り手は型をすべて見て、', '', { 'font-size': 15.5, fill: C.muted });
    t2(p1, PX, 400, '1人ずつ価格をつけられる。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 2 節の設定、分布の形は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '一律の価格：差別にはならないが、低い評価額の人は買わない', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    densAxes(g2);
    el('path', { d: curve(fl, 0, 1, false), fill: 'none', stroke: C.a, 'stroke-width': 3 }, g2);
    el('path', { d: curve(fh, 0, 1, false), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g2);
    S.s2shL = el('path', { d: '', fill: '#CBD2DC', 'fill-opacity': 0.75 }, g2);
    S.s2shH = el('path', { d: '', fill: '#CBD2DC', 'fill-opacity': 0.75 }, g2);
    S.s2line = el('line', { x1: 0, x2: 0, y1: D.yBot, y2: 120, stroke: C.ink, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }, g2);
    S.s2lab = t2(g2, 0, 112, '一律の価格', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    S.s2no = t2(g2, 0, 380, '買わない', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, '差別のない規則の条件', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p2, PX, 176, '費用 c が同じなら、示す', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 202, '価格の分布が l 群と h 群で', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 228, '同じ（Definition 1）', '', { 'font-size': 15.5, fill: C.ink });
    S.s2box = el('g', {}, g2);
    el('rect', { x: PX, y: 262, width: 270, height: 132, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, S.s2box);
    t2(S.s2box, PX + 16, 292, '論文の例（4.2 節）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    t2(S.s2box, PX + 16, 328, '一律の価格の利潤は', '', { 'font-size': 16, fill: C.ink });
    t2(S.s2box, PX + 16, 358, '総余剰の 40% 未満', '', { 'font-size': 21, 'font-weight': 700, fill: C.ink });
    t2(S.s2box, PX + 16, 383, 'c = 0, α = 1/2, 指数分布', '', { 'font-size': 13.5, fill: C.muted });
    t2(g2, 940, 518, '模式図（分布の形は架空）。40% は論文 4.2 節の記述', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '最適な組み方 ρ*（矢印の先の評価額がその組の価格）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    t2(g3, 60, M.yh + 6, 'h 群', '', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    t2(g3, 60, M.yl + 6, 'l 群', '', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });
    el('line', { x1: mx(0), y1: M.yh, x2: mx(1), y2: M.yh, stroke: C.b, 'stroke-width': 8 }, g3);
    el('line', { x1: mx(0), y1: M.yl, x2: mx(1), y2: M.yl, stroke: C.a, 'stroke-width': 8 }, g3);
    S.s3ex = el('g', {}, g3);
    el('line', { x1: mx(0), y1: M.yh, x2: mx(K.k1), y2: M.yh, stroke: C.gray, 'stroke-width': 8 }, S.s3ex);
    el('line', { x1: mx(0), y1: M.yl, x2: mx(K.k2), y2: M.yl, stroke: C.gray, 'stroke-width': 8 }, S.s3ex);
    t2(S.s3ex, mx(0.05), M.yh - 18, '買わない', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    t2(S.s3ex, mx(0.04), M.yl + 34, '買わない', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    S.s3sur = el('g', {}, g3);
    el('line', { x1: mx(K.k2), y1: M.yl, x2: mx(K.k3), y2: M.yl, stroke: C.a, 'stroke-width': 18 }, S.s3sur);
    el('line', { x1: mx(K.k4), y1: M.yh, x2: mx(K.k5), y2: M.yh, stroke: C.b, 'stroke-width': 18 }, S.s3sur);
    t2(S.s3sur, mx((K.k4 + K.k5) / 2), M.yh - 22, '余剰が残る', '', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s3sur, mx(0.26), M.yl + 34, '余剰が残る', '', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'start' });
    [['κ¹', K.k1, M.yh], ['κ³', K.k3, M.yh], ['κ⁴', K.k4, M.yh], ['κ⁵', K.k5, M.yh],
     ['κ²', K.k2, M.yl], ['κ³', K.k3, M.yl], ['κ⁴', K.k4, M.yl], ['κ⁵', K.k5, M.yl]].forEach(function (k) {
      el('line', { x1: mx(k[1]), x2: mx(k[1]), y1: k[2] - 12, y2: k[2] + 12, stroke: C.ink, 'stroke-width': 1.6 }, g3);
      var up = k[2] === M.yh;
      var below = up || k[0] === 'κ²' || k[0] === 'κ³';   // l-side κ², κ³ go below the bar, clear of arrow ②
      t2(g3, mx(k[1]), below ? k[2] + 32 : k[2] - 20, k[0], '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    });
    el('defs', {}, g3).innerHTML = '<marker id="tah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#16202E"/></marker>';
    S.s3ar = ARROWS.map(function (a) {
      var g = el('g', {}, g3);
      el('line', { x1: a.from[0], y1: a.from[1], x2: a.to[0], y2: a.to[1], stroke: C.ink, 'stroke-width': 2.2, 'marker-end': 'url(#tah)' }, g);
      var cx = a.from[0] + 0.42 * (a.to[0] - a.from[0]), cy = a.from[1] + 0.42 * (a.to[1] - a.from[1]);
      el('circle', { cx: cx, cy: cy, r: 13, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g);
      t2(g, cx, cy + 5, a.n, '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      return { g: g, at: a.at };
    });
    t2(g3, mx(1), M.yl + 60, '評価額 →', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var items = [
      ['① h の低い層と l の中位', '価格は l の評価額'],
      ['② l の低い層と h の高い層', '価格は h の評価額'],
      ['③ 下の中位どうし（同順位）', '価格は h の評価額。l に余剰'],
      ['④ 上の中位どうし（同順位）', '価格は l の評価額。h に余剰']
    ];
    S.s3it = items.map(function (it, i) {
      var g = el('g', {}, g3), y = 136 + i * 74;
      t2(g, PX, y, it[0], '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
      t2(g, PX + 22, y + 26, it[1], '', { 'font-size': 15, fill: i === 2 ? C.a : i === 3 ? C.b : C.muted, 'font-weight': i >= 2 ? 650 : 400 });
      return g;
    });
    t2(g3, 940, 518, '模式図（論文 3.2 節・Figure 4 の説明。閾値の位置は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '売り手が確保できる総余剰の割合の下界（Proposition 3）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    [0.5, 0.6, 0.7, 0.8, 0.9, 1.0].forEach(function (b) {
      el('line', { x1: P4.x0, x2: P4.x1, y1: py4(b), y2: py4(b), stroke: b === 0.5 ? C.ink : '#E5E9F0', 'stroke-width': b === 0.5 ? 1.4 : 1 }, g4);
      t2(g4, P4.x0 - 10, py4(b) + 5, Math.round(b * 100) + '%', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    });
    [0, 1, 2, 3].forEach(function (r) {
      t2(g4, px4(r), P4.yBot + 24, String(r), '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    t2(g4, P4.x1, P4.yBot + 50, 'r（h 群と l 群の取引の利得の比 − 1）', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    S.s4curve = el('path', { d: '', fill: 'none', stroke: C.ink, 'stroke-width': 3.4 }, g4);
    S.s4lab = t2(g4, px4(1.9), py4(bound(1.9)) - 14, '(r+1)/(2r+1)', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    S.s4half = t2(g4, px4(3), py4(0.5) - 10, '常に 1/2 より大きい', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    S.s4mk = el('g', {}, g4);
    el('line', { x1: px4(0.4), x2: px4(0.4), y1: P4.yBot, y2: py4(bound(0.4)), stroke: C.gray, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, S.s4mk);
    el('circle', { cx: px4(0.4), cy: py4(bound(0.4)), r: 7, fill: C.ink }, S.s4mk);
    t2(S.s4mk, px4(0.4) + 14, py4(bound(0.4)) - 12, 'r = 0.4 で 77% 以上', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 120, width: 270, height: 250, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 150, '論文の例（4.2 節）', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 174, 'c = 0, α = 1/2, 指数分布', '', { 'font-size': 13.5, fill: C.muted });
    t2(p4, PX + 16, 212, '差別のない最適な個別価格', '', { 'font-size': 15, fill: C.ink });
    S.s4b1 = el('rect', { x: PX + 16, y: 222, width: 0, height: 26, rx: 5, fill: C.ink }, p4);
    t2(p4, PX + 16, 276, '95% 以上', '', { 'font-size': 20, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 312, '一律の価格', '', { 'font-size': 15, fill: C.ink });
    S.s4b2 = el('rect', { x: PX + 16, y: 322, width: 0, height: 26, rx: 5, fill: '#9AA4B2' }, p4);
    t2(p4, PX + 130, 342, '40% 未満', '', { 'font-size': 18, 'font-weight': 700, fill: C.muted });
    t2(g4, 940, 518, '曲線は Proposition 3 の式から描画。95%・40% は 4.2 節の記述', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '組ごとに価格を決める最適輸送', desc: '費用ごとに l 群と h 群の消費者を組にし、組ごとに価格を決める（Proposition 1・Theorem 1）。' },
      { y: 144, title: '余剰は中間の評価額の消費者に残る', desc: '高い評価額の消費者は余剰を取り切られ、低い評価額の消費者は締め出される（4.1 節）。' },
      { y: 228, title: '結果の平等は <tspan fill="' + C.a + '">l 群</tspan>に不利', desc: '同順位の組み方が最適になり、h 群の余剰が増えて l 群の余剰が減る（Proposition 5）。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
      t2(bg, 82, b.y + 55, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 326, width: 840, height: 166, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 362, 'Preprint · 2025 · arXiv 2506.20925 (econ.TH)', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 404, 'Non-Discriminatory Personalized Pricing', '', { 'font-size': 26, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 440, 'Philipp Strack, Kai Hao Yang（Yale University）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 470, 'https://arxiv.org/abs/2506.20925', '', { 'font-size': 14, fill: '#94A3B8' });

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

    // Scene 1
    if (a1 > 0.002) {
      op(S.s1l, seg(t, 0.4, 1.4));
      op(S.s1h, seg(t, 1.6, 2.6));
      op(S.p1, seg(t, 2.4, 3.2));
      op(S.s1neq, seg(t, 4.2, 5.0));
    }

    // Scene 2
    if (a2 > 0.002) {
      var pu = 0.15 + 0.27 * seg(t, 9.0, 11.5);
      var x = dx(pu);
      S.s2line.setAttribute('x1', x.toFixed(1)); S.s2line.setAttribute('x2', x.toFixed(1));
      S.s2lab.querySelector('text').setAttribute('x', x.toFixed(1));
      S.s2no.querySelector('text').setAttribute('x', ((D.x0 + x) / 2).toFixed(1));
      S.s2shL.setAttribute('d', curve(fl, 0, pu, true));
      S.s2shH.setAttribute('d', curve(fh, 0, pu, true));
      var k = seg(t, 8.6, 9.2);
      op(S.s2line, k); op(S.s2lab, k); op(S.s2shL, k); op(S.s2shH, k);
      op(S.s2no, seg(t, 10.0, 10.6));
      op(S.p2, seg(t, 9.6, 10.4));
      op(S.s2box, seg(t, 12.2, 13.0));
    }

    // Scene 3
    if (a3 > 0.002) {
      S.s3ar.forEach(function (a) { op(a.g, seg(t, a.at, a.at + 0.5)); });
      S.s3it.forEach(function (g, i) { op(g, seg(t, ARROWS[i].at + 0.2, ARROWS[i].at + 0.7)); });
      op(S.s3ex, seg(t, 16.5, 17.0));
      op(S.s3sur, seg(t, 21.8, 22.4));
    }

    // Scene 4
    if (a4 > 0.002) {
      var rEnd = 3 * seg(t, 24.6, 27.2), d = '';
      for (var i = 0; i <= 90; i++) {
        var r = rEnd * i / 90;
        d += (i ? 'L' : 'M') + px4(r).toFixed(1) + ' ' + py4(bound(r)).toFixed(1);
      }
      S.s4curve.setAttribute('d', d);
      op(S.s4lab, seg(t, 26.6, 27.2));
      op(S.s4half, seg(t, 27.2, 27.8));
      op(S.s4mk, seg(t, 27.8, 28.4));
      op(S.p4, seg(t, 28.6, 29.2));
      S.s4b1.setAttribute('width', (0.95 * 238 * seg(t, 29.2, 30.2)).toFixed(1));
      S.s4b2.setAttribute('width', (0.40 * 238 * seg(t, 29.6, 30.6)).toFixed(1));
    }

    // Scene 5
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
    still: 31.5
  });
})();
