// =====================================================================
// teaser-scenes.js — F. Wang, F. Jiang, Z. Zhao, Y. Yu,
// Transfer Learning for Nonparametric Contextual Dynamic Pricing (arXiv:2501.18836), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: few target data, many source records with a shifted covariate distribution (模式図).
// Scene 2: target-only regret exponent (d+2)/(d+3) for d = 1..6 (Corollary 3 / Sec 4, computed from the formula).
// Scene 3: source records pre-split the covariate-price space into small balls (模式図, toy positions).
// Scene 4: cumulative regret on the auto loan data, Pacific as source (Table 1).
// Scene 5: takeaway badges + title card.
// Colours: orange = target-only learning (TLDP with n_P = 0, ABE, ExUCB);
//          blue   = TLDP using the source records.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '新しい市場のデータは少ないが、<span class="B">関連する市場の記録</span>は多い。違うのは顧客の特徴量の分布だけである。', en: '' },
    { ja: '<span class="A">新しい市場のデータだけ</span>では、regret の指数は (d+2)/(d+3) で、特徴量が増えるほど 1 に近づく。', en: '' },
    { ja: 'TLDP は関連市場の記録を各球の件数に入れ、<span class="B">記録の多い領域を先に細かく分けておく</span>。', en: '' },
    { ja: '自動車ローンのデータで、他地域の記録を使うと<span class="B">累積 regret が 71.95 から 48.72 に下がった</span>。', en: '' },
    { ja: 'ソースの記録は実質 (κn<sub>P</sub>)<sup>(d+3)/(d+3+γ)</sup> 件分として効き、regret の上界は下界と一致する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }
  function sub(s) { return '<tspan baseline-shift="sub" font-size="70%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scene 1: toy covariate densities ----------
  var S1 = { x0: 80, x1: 590, yBase: 300, h: 150 };
  function dens(u, m, s) { return Math.exp(-0.5 * Math.pow((u - m) / s, 2)); }
  function densPath(m, s) {
    var d = '';
    for (var i = 0; i <= 80; i++) {
      var u = i / 80, x = S1.x0 + u * (S1.x1 - S1.x0), y = S1.yBase - dens(u, m, s) * S1.h;
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  }

  // ---------- Scene 3: toy covariate-price square and balls ----------
  var SQ = { x: 110, y: 110, w: 330 };
  // balls listed as [x, y, size] in unit coordinates (y up), with the time they appear
  var BALLS = [
    [0, 0, 0.5, 18.4],
    [0, 0, 0.25, 19.6], [0.25, 0, 0.25, 19.8], [0, 0.25, 0.25, 20.0], [0.25, 0.25, 0.25, 20.2],
    [0, 0, 0.125, 21.0], [0.125, 0, 0.125, 21.1], [0, 0.125, 0.125, 21.2], [0.125, 0.125, 0.125, 21.3],
    [0.25, 0.125, 0.125, 21.4], [0.125, 0.25, 0.125, 21.5]
  ];
  function qx(u) { return SQ.x + u * SQ.w; }
  function qy(v) { return SQ.y + SQ.w - v * SQ.w; }

  // ---------- Scene 4: Table 1, Pacific as the source division ----------
  var ROWS = [
    { name: 'ABE', v: 70.81, col: C.a },
    { name: 'ExUCB', v: 64.91, col: C.a },
    { name: 'TLDP（n' + sub('P') + ' = 0）', v: 71.95, col: C.a },
    { name: 'TLDP（n' + sub('P') + ' = 0.25n）', v: 51.61, col: C.b },
    { name: 'TLDP（n' + sub('P') + ' = 0.5n）', v: 51.44, col: C.b },
    { name: 'TLDP（n' + sub('P') + ' = 0.75n）', v: 49.40, col: C.b },
    { name: 'TLDP（n' + sub('P') + ' = n）', v: 48.72, col: C.b }
  ];
  var S4 = { x0: 270, x1: 600, vMax: 80 };
  function bx(v) { return S4.x0 + v / S4.vMax * (S4.x1 - S4.x0); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '特徴量の分布がずれた2つの市場（1次元の例）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S1.x0, y1: S1.yBase, x2: S1.x1, y2: S1.yBase, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    t2(g1, S1.x1, S1.yBase + 28, '顧客の特徴量 x', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.s1q = el('g', {}, g1);
    el('path', { d: densPath(0.35, 0.12), fill: 'none', stroke: C.a, 'stroke-width': 3 }, S.s1q);
    t2(S.s1q, S1.x0 + 0.35 * (S1.x1 - S1.x0), S1.yBase - S1.h - 14, 'ターゲット Q' + sub('X'), '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s1p = el('g', {}, g1);
    el('path', { d: densPath(0.6, 0.16), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, S.s1p);
    t2(S.s1p, S1.x0 + 0.72 * (S1.x1 - S1.x0), S1.yBase - S1.h + 6, 'ソース P' + sub('X'), '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    var rnd = H.rng(11);
    S.s1tq = []; S.s1tp = [];
    for (var i = 0; i < 6; i++) {
      var u = 0.35 + 0.12 * (rnd() + rnd() + rnd() - 1.5) * 1.4;
      S.s1tq.push(el('circle', { cx: S1.x0 + u * (S1.x1 - S1.x0), cy: 352 + 10 * rnd(), r: 6, fill: C.a }, g1));
    }
    for (var j = 0; j < 60; j++) {
      var w = 0.6 + 0.16 * (rnd() + rnd() + rnd() - 1.5) * 1.4;
      if (w < 0.02 || w > 0.98) continue;
      S.s1tp.push(el('circle', { cx: S1.x0 + w * (S1.x1 - S1.x0), cy: 410 + 40 * rnd(), r: 4, fill: C.b, opacity: 0 }, g1));
    }
    t2(g1, S1.x0, 336, 'ターゲットのデータ（少ない）', '', { 'font-size': 14, fill: C.a });
    t2(g1, S1.x0, 396, 'ソースの記録（多い）', '', { 'font-size': 14, fill: C.b });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, 'ターゲット（新しい市場）', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 170, 'n' + sub('Q') + ' 人の顧客が順に来る', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 196, '価格を決めながら学ぶ', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 244, 'ソース（関連する市場）', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p1, PX, 274, 'n' + sub('P') + ' 件の記録が手元にある', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 322, '共通：期待収益 f(x, p)', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 350, '違う：特徴量の分布', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 376, '（共変量シフト）', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 2 節の設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, 'ターゲットのデータだけのときの regret の指数 (d+2)/(d+3)', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var ex = function (e) { return 160 + e * 430; };
    S.s2rows = [1, 2, 3, 4, 5, 6].map(function (d, i) {
      var y = 108 + i * 50, g = el('g', {}, g2), e = (d + 2) / (d + 3);
      t2(g, 148, y + 24, 'd = ' + d, '', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: 160, y: y + 6, width: 430, height: 28, rx: 6, fill: '#F2F4F7' }, g);
      var bar = el('rect', { x: 160, y: y + 6, width: 0, height: 28, rx: 6, fill: d === 5 ? C.a : H.mix(C.a, '#FFFFFF', 0.45) }, g);
      var lab = t2(g, ex(e) - 10, y + 26, (d + 2) + '/' + (d + 3), '', { 'font-size': 15, 'font-weight': 700, fill: '#fff', 'text-anchor': 'end' });
      return { g: g, bar: bar, lab: lab, w: ex(e) - 160 };
    });
    el('line', { x1: ex(1), y1: 104, x2: ex(1), y2: 412, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g2);
    t2(g2, ex(1), 434, '1（線形）', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    t2(g2, 160, 434, '0', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s2note = t2(g2, 160, 470, 'd = 5 は実データの実験の特徴量の数', '', { 'font-size': 14.5, fill: C.a, 'font-weight': 600 });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, 'ターゲットだけの限界', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 180, 'regret は n' + sub('Q') + sup('(d+2)/(d+3)'), '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 208, 'のオーダーになる。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 256, 'これは下界でもあり', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 282, '（Corollary 3）、どの方法', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 308, 'でもこれより下げられない。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 356, '下げるには、ほかの', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p2, PX, 382, 'データが要る。', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(g2, 940, 518, '論文 4 節の式から計算（定数と対数因子は省略）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '特徴量と価格の空間を球で分ける（TLDP）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: SQ.x, y: SQ.y, width: SQ.w, height: SQ.w, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g3);
    t2(g3, SQ.x + SQ.w / 2, SQ.y + SQ.w + 30, '特徴量 x', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    t2(g3, SQ.x - 14, SQ.y + SQ.w / 2, '価格 p', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var r3 = H.rng(5);
    S.s3dots = [];
    for (var k = 0; k < 70; k++) {
      var a = Math.pow(r3(), 1.8) * 0.48, b = Math.pow(r3(), 1.8) * 0.48;
      S.s3dots.push({ n: el('circle', { cx: qx(a + 0.01), cy: qy(b + 0.01), r: 3.2, fill: C.ink }, g3), t: 16.6 + 1.2 * (k / 70) });
    }
    S.s3balls = BALLS.map(function (bl) {
      var r = el('rect', { x: qx(bl[0]), y: qy(bl[1] + bl[2]), width: bl[2] * SQ.w, height: bl[2] * SQ.w, fill: 'rgba(29,78,216,0.08)', stroke: C.b, 'stroke-width': 1.8 }, g3);
      return { n: r, t: bl[3] };
    });
    S.s3note = t2(g3, SQ.x + SQ.w * 0.72, SQ.y + SQ.w * 0.3 + 6, '記録が少ない', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, 500, 140, '球を分ける条件', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p3, 500, 178, '半径 r の球の中に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, 500, 204, 'ω(B) ≈ log(…)/r' + sup('2') + ' 件の記録が', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, 500, 230, 'たまったら、半径を半分にする。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, 500, 278, 'ソースの記録が十分な球は', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, 500, 304, 'ターゲットのデータを待たず', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, 500, 330, 'に分ける（T' + sub('B') + sup('Q') + ' = 0）。', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, 500, 378, '価格は、UCB 型の指標が最大の', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, 500, 404, '球の中から選ぶ。', '', { 'font-size': 15.5, fill: C.ink });
    t2(g3, 940, 518, '模式図（論文 3 節、点の位置は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '自動車ローンのデータの累積 regret（ソース：Pacific、100 回の平均）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s4 = ROWS.map(function (r, i) {
      var y = 112 + i * 50, g = el('g', {}, g4);
      t2(g, S4.x0 - 12, y + 24, r.name, '', { 'font-size': 15, 'font-weight': 600, fill: r.col, 'text-anchor': 'end' });
      var bar = el('rect', { x: S4.x0, y: y + 6, width: 0, height: 28, rx: 5, fill: r.col }, g);
      var lab = t2(g, bx(r.v) + 8, y + 26, r.v.toFixed(2), '', { 'font-size': 15, 'font-weight': 700, fill: r.col });
      return { g: g, bar: bar, lab: lab, w: bx(r.v) - S4.x0, t: 24.8 + i * 0.45 };
    });
    el('line', { x1: S4.x0, y1: 108, x2: S4.x0, y2: 462, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 120, width: 270, height: 170, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 152, 'Pacific の記録をすべて使うと', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 188, 'TLDP 48.72', '', { 'font-size': 21, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 218, 'ソースなし 71.95', '', { 'font-size': 15.5, fill: C.a });
    t2(p4, PX + 16, 244, 'ExUCB 64.91、ABE 70.81', '', { 'font-size': 15.5, fill: C.a });
    t2(p4, PX + 16, 272, 'ソースなしより約 32% 減', '', { 'font-size': 14.5, fill: C.ink });
    el('rect', { x: PX, y: 306, width: 270, height: 112, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 336, 'ターゲット：East South', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX + 16, 360, 'Central（8,062 件）', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX + 16, 392, 'TLDP の標準偏差は 7〜9', '', { 'font-size': 14.5, fill: C.ink });
    t2(g4, 940, 518, '論文 Table 1 から作図（32% は解説者の計算）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: 'ソースは実質 (κn' + sub('P') + ')' + sup('(d+3)/(d+3+γ)') + ' 件分', desc: 'γ は特徴量の分布の重なり、κ はソースの価格の散らばりを表す（Theorem 1）。' },
      { y: 144, title: '上界と下界が一致する', desc: '対数因子を除いてミニマックス最適。ソースなしの下界も初めて示した（Theorem 2・Corollary 3）。' },
      { y: 228, title: '関連市場の記録で regret が下がる', desc: 'シミュレーションと自動車ローンのデータで、比較手法より小さい regret（5 節）。' }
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
    t2(S.s5card, 88, 360, 'arXiv · 2025 · 2501.18836', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 396, 'Transfer Learning for Nonparametric', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 422, 'Contextual Dynamic Pricing', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Fan Wang, Feiyu Jiang, Zifeng Zhao, Yi Yu（Warwick, Fudan, Notre Dame）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'https://arxiv.org/abs/2501.18836', '', { 'font-size': 14, fill: '#94A3B8' });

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
      op(S.s1q, seg(t, 0.4, 1.2));
      S.s1tq.forEach(function (c, i) { op(c, seg(t, 1.0 + i * 0.25, 1.4 + i * 0.25)); });
      op(S.s1p, seg(t, 3.0, 3.8));
      S.s1tp.forEach(function (c, i) { op(c, seg(t, 3.4 + i * 0.04, 3.8 + i * 0.04)); });
      op(S.p1, seg(t, 1.2, 2.0));
    }

    if (a2 > 0.002) {
      S.s2rows.forEach(function (r, i) {
        var kk = seg(t, 8.6 + i * 0.5, 9.4 + i * 0.5);
        r.bar.setAttribute('width', (r.w * kk).toFixed(1));
        op(r.lab, seg(t, 9.2 + i * 0.5, 9.6 + i * 0.5));
      });
      op(S.s2note, seg(t, 12.0, 12.6));
      op(S.p2, seg(t, 10.0, 10.8));
    }

    if (a3 > 0.002) {
      S.s3dots.forEach(function (d) { op(d.n, 0.55 * seg(t, d.t, d.t + 0.3)); });
      S.s3balls.forEach(function (b) { op(b.n, seg(t, b.t, b.t + 0.35)); });
      op(S.s3note, seg(t, 21.8, 22.4));
      op(S.p3, seg(t, 17.0, 17.8));
    }

    if (a4 > 0.002) {
      S.s4.forEach(function (r) {
        var kk = seg(t, r.t, r.t + 0.7);
        r.bar.setAttribute('width', (r.w * kk).toFixed(1));
        op(r.lab, seg(t, r.t + 0.5, r.t + 0.9));
      });
      op(S.p4, seg(t, 28.6, 29.4));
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
    still: 31.5
  });
})();
