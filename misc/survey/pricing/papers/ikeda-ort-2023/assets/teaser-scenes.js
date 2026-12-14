// =====================================================================
// teaser-scenes.js — S. Ikeda, N. Nishimura, N. Sukegawa, Y. Takano,
// Prescriptive price optimization using optimal regression trees
// (Operations Research Perspectives 2023), explainer by one of the authors.
// Source: published abstract + January 2023 preprint (Optimization Online) only.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: demand model trade-off: linear regression vs boosted trees (preprint Sec 1; 模式図).
// Scene 2: optimal regression tree with hyperplane splits on prices, linear leaves (Sec 2.1.1; 模式図).
// Scene 3: MILO: price choice x, leaf choice z, big-M constraints (Sec 2.1.2; 模式図).
// Scene 4: what the preprint's experiments report in its text (Sec 3; no figure values).
// Scene 5: takeaway badges + title card.
// Colours: orange = existing demand models (limited expressiveness / hard to optimise);
//          blue   = optimal regression trees and the exact MILO.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '処方的価格最適化の需要モデルは、<span class="A">線形回帰では表現力が足りず、勾配ブースティングでは最適化しにくい</span>。', en: '' },
    { ja: '<span class="B">最適回帰木</span>は全商品の価格の線形結合で分岐し、葉ごとに線形回帰を持つ。木が1本なので解釈しやすい。', en: '' },
    { ja: '価格の選択と葉の選択を 0-1 変数で表すと、価格の最適化が<span class="B">混合整数線形計画</span>になり、厳密に解ける。', en: '' },
    { ja: 'プレプリントの実験では、木の形の需要で線形回帰の方法が約 0.95 にとどまり、<span class="B">提案法は 1 に近づいた</span>。', en: '' },
    { ja: '解釈しやすく表現力の高い需要モデルのまま、価格を最適化できるようにした。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scene 1 toy demand curves ----------
  var P1 = { x0: 90, x1: 330, yTop: 170, yBot: 400 };
  function px(p, o) { return o + P1.x0 + p * (P1.x1 - P1.x0); }
  function py(v) { return P1.yBot - v * (P1.yBot - P1.yTop); }
  var rnd = H.rng(3), DATA = [];
  for (var i = 0; i < 26; i++) {
    var p = rnd(), base = p < 0.45 ? 0.85 - 0.3 * p : 0.45 - 0.35 * (p - 0.45);
    DATA.push({ p: p, v: Math.max(0.05, Math.min(0.97, base + (rnd() - 0.5) * 0.12)) });
  }

  function box(g, x, y, w, h, fill, stroke) { return el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: fill, stroke: stroke, 'stroke-width': 1.5 }, g); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '需要モデルの選び方（点は架空の需要データ）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    [0, 300].forEach(function (o, k) {
      el('line', { x1: px(0, o), y1: P1.yBot, x2: px(1, o) + 8, y2: P1.yBot, stroke: C.ink, 'stroke-width': 1.3 }, g1);
      el('line', { x1: px(0, o), y1: P1.yBot, x2: px(0, o), y2: P1.yTop - 10, stroke: C.ink, 'stroke-width': 1.3 }, g1);
      var dg = el('g', {}, g1);
      DATA.forEach(function (d) { el('circle', { cx: px(d.p, o).toFixed(1), cy: py(d.v).toFixed(1), r: 3.6, fill: C.ink, opacity: 0.7 }, dg); });
      t2(g1, px(1, o), P1.yBot + 26, '価格', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    S.s1lin = el('g', {}, g1);
    el('line', { x1: px(0, 0), y1: py(0.86), x2: px(1, 0), y2: py(0.2), stroke: C.a, 'stroke-width': 3 }, S.s1lin);
    t2(S.s1lin, px(0, 0), 140, '線形回帰：表現力が限られる', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    S.s1gb = el('g', {}, g1);
    var d = '', r2 = H.rng(9);
    for (var j = 0; j <= 24; j++) {
      var pp = j / 24, b = pp < 0.45 ? 0.85 - 0.3 * pp : 0.45 - 0.35 * (pp - 0.45);
      var yy = py(b + (r2() - 0.5) * 0.06);
      d += (j ? 'H' + px(pp, 300).toFixed(1) + 'V' : 'M' + px(pp, 300).toFixed(1) + ' ') + yy.toFixed(1);
    }
    el('path', { d: d, fill: 'none', stroke: C.a, 'stroke-width': 3 }, S.s1gb);
    t2(S.s1gb, px(0, 300), 140, '勾配ブースティング：最適化しにくい', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 150, '処方的価格最適化', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 190, '全商品の価格から需要を', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 216, '予測し、総収益 Σ p_m q_m', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 242, 'が最大の価格を選ぶ。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 292, '多数の木のモデルでは', '', { 'font-size': 15.5, fill: C.a });
    t2(p1, PX, 318, '価格の組み合わせの全探索', '', { 'font-size': 15.5, fill: C.a });
    t2(p1, PX, 344, 'が必要になりうる。', '', { 'font-size': 15.5, fill: C.a });
    t2(g1, 940, 518, '模式図（プレプリント 1 節の議論）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: tree =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '商品 m の需要を予測する最適回帰木（深さ 2 の例）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var N = [{ x: 330, y: 150 }, { x: 190, y: 260 }, { x: 470, y: 260 }];
    var L = [{ x: 100 }, { x: 250 }, { x: 410 }, { x: 560 }];
    S.s2e = [];
    [[0, 1], [0, 2]].forEach(function (e) { S.s2e.push(el('line', { x1: N[e[0]].x, y1: N[e[0]].y + 20, x2: N[e[1]].x, y2: N[e[1]].y - 18, stroke: C.muted, 'stroke-width': 1.8 }, g2)); });
    [[1, 0], [1, 1], [2, 2], [2, 3]].forEach(function (e) { S.s2e.push(el('line', { x1: N[e[0]].x, y1: N[e[0]].y + 18, x2: L[e[1]].x, y2: 362, stroke: C.muted, 'stroke-width': 1.8 }, g2)); });
    S.s2n = N.map(function (n, k) {
      var g = el('g', {}, g2);
      box(g, n.x - 110, n.y - 20, 220, 40, C.bsoft, C.b);
      t2(g, n.x, n.y + 6, k === 0 ? 'Σ a·p_m′ < b ?' : '分岐（価格の線形結合）', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      return g;
    });
    S.s2l = L.map(function (l, k) {
      var g = el('g', {}, g2);
      box(g, l.x - 66, 362, 132, 60, '#FFFFFF', C.b);
      t2(g, l.x, 386, '葉 ' + (k + 1), '', { 'font-size': 14, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      t2(g, l.x, 408, 'q = βᵀp + β₀', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 150, '最適回帰木', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 190, '木全体を混合整数最適化で', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 216, '作る（Dunn, 2018）。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 262, '精度は勾配ブースティングに', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 288, '匹敵し、木は1本で読める。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 338, '深さ 0 なら既存の', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 364, '線形回帰に一致する。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g2, 940, 518, '模式図（プレプリント 2.1.1 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: MILO =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '価格の最適化を混合整数線形計画（MILO）に', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [
      { t: 'x_mk ∈ {0, 1}', d: '商品 m の価格を候補 P_mk から1つ選ぶ' },
      { t: 'z_mt ∈ {0, 1}', d: '商品 m の木で入る葉 t を1つ選ぶ' },
      { t: 'big-M 制約', d: '分岐の条件と葉の回帰式を z とつなぐ' },
      { t: '目的', d: '総収益 Σ p_m q_m を最大化（厳密な線形化）' }
    ];
    S.s3r = rows.map(function (r, k) {
      var g = el('g', {}, g3), y = 120 + k * 76;
      box(g, 60, y, 540, 62, k === 3 ? C.bsoft : '#FFFFFF', C.b);
      t2(g, 82, y + 38, r.t, '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
      t2(g, 240, y + 38, r.d, '', { 'font-size': 15, fill: C.ink });
      return g;
    });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 150, '解き方', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p3, PX, 190, '汎用のソルバーで', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 216, '厳密解が得られる。', '', { 'font-size': 16, fill: C.b });
    t2(p3, PX, 266, '掲載版では、大規模な', '', { 'font-size': 15.5, fill: C.muted });
    t2(p3, PX, 292, '問題のためにランダム座標', '', { 'font-size': 15.5, fill: C.muted });
    t2(p3, PX, 318, '上昇法の近似解法も示す', '', { 'font-size': 15.5, fill: C.muted });
    t2(p3, PX, 344, '（抄録による）。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g3, 940, 518, '模式図（プレプリント 2.1.2 節・抄録）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: preprint findings (text only) =====
    var g4 = S.g[3];
    t2(g4, 60, 82, 'プレプリントの実験の要点（本文に書かれた値だけ）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var cards = [
      { c: C.a, f: '#FCEBDF', t: '木の形の需要', d1: '線形回帰の方法：PI・EI は約 0.95 にとどまる', d2: '提案法：データが増えると 1 に近づく' },
      { c: C.ink, f: '#F2F4F7', t: '線形の需要', d1: '両方とも 1 に近づく。データが少ないと', d2: '提案法は収益を過大に見積もり、わずかに劣る' },
      { c: C.b, f: C.bsoft, t: '計算時間', d1: '深さ 3 までなら 20 商品でも数秒', d2: '深さ 4〜5 では 20 商品で数分' }
    ];
    S.s4c = cards.map(function (c, k) {
      var g = el('g', {}, g4), y = 116 + k * 122;
      box(g, 60, y, 840, 104, c.f, c.c);
      t2(g, 84, y + 34, c.t, '', { 'font-size': 18, 'font-weight': 700, fill: c.c });
      t2(g, 84, y + 64, c.d1, '', { 'font-size': 15.5, fill: C.ink });
      t2(g, 84, y + 88, c.d2, '', { 'font-size': 15.5, fill: C.ink });
      return g;
    });
    t2(g4, 940, 518, 'プレプリント 3 節（5 商品・価格の候補 5 個・10 回の平均）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '需要の予測に最適回帰木', desc: '価格の線形結合で分岐し、葉に線形回帰を持つ。解釈しやすく精度も高い。' },
      { y: 144, title: '混合整数線形計画で厳密に解く', desc: '価格と葉の選択を 0-1 変数にし、big-M 制約で木を埋め込む。' },
      { y: 228, title: '処方的価格最適化の拡張', desc: 'Ito & Fujimaki (2017) の線形回帰の方法を、深さ 0 の特別な場合として含む。' }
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
    t2(S.s5card, 88, 360, 'Operations Research Perspectives · 2023 · Vol. 11, 100290', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 396, 'Prescriptive price optimization', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 422, 'using optimal regression trees', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Shunnosuke Ikeda, Naoki Nishimura, Noriyoshi Sukegawa, Yuichi Takano', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'doi.org/10.1016/j.orp.2023.100290', '', { 'font-size': 14, fill: '#94A3B8' });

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
      op(S.s1lin, seg(t, 1.0, 1.8));
      op(S.s1gb, seg(t, 2.6, 3.4));
      op(S.p1, seg(t, 4.0, 4.8));
    }
    if (a2 > 0.002) {
      S.s2n.forEach(function (n, k) { op(n, seg(t, 8.5 + k * 0.6, 9.0 + k * 0.6)); });
      S.s2e.forEach(function (e, k) { op(e, seg(t, 9.0 + k * 0.25, 9.4 + k * 0.25)); });
      S.s2l.forEach(function (l, k) { op(l, seg(t, 10.4 + k * 0.4, 10.9 + k * 0.4)); });
      op(S.p2, seg(t, 12.0, 12.8));
    }
    if (a3 > 0.002) {
      S.s3r.forEach(function (r, k) { op(r, seg(t, 16.5 + k * 0.9, 17.1 + k * 0.9)); });
      op(S.p3, seg(t, 20.2, 21.0));
    }
    if (a4 > 0.002) {
      S.s4c.forEach(function (c, k) { op(c, seg(t, 24.5 + k * 1.4, 25.1 + k * 1.4)); });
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
