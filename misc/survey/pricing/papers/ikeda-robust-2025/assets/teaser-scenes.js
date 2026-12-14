// =====================================================================
// teaser-scenes.js — S. Ikeda, N. Nishimura, N. Sukegawa, Y. Takano,
// Robust personalized pricing under uncertainty of purchase probabilities
// (EURO Journal on Computational Optimization 2025; arXiv:2407.15332), explainer by one of the authors.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: bootstrap models give different purchase-probability curves (模式図, toy curves; Sec 3.2).
// Scene 2: budgeted uncertainty: at most Gamma customers drop by Delta (模式図, toy values; Sec 3.1).
// Scene 3: Lagrangian relaxation + golden section search split the MILO per customer (Sec 4).
// Scene 4: computation time at |I| = 10,000 (Table 5).
// Scene 5: takeaway badges + title card.
// Colours: orange = prediction error / nominal pricing / exact MILO hitting the time limit;
//          blue   = robust model and the decomposition heuristic (HA).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '顧客ごとに予測した購買確率は、ブートストラップで作り直すと<span class="A">モデルごとにばらつく</span>。', en: '' },
    { ja: '購買確率が Δ だけ下がる顧客を <span class="B">Γ 人まで</span>とした最悪の場合の期待収益を最大にする。双対をとると混合整数線形計画になる。', en: '' },
    { ja: '運用上の制約をラグランジュ緩和し、ν を黄金分割探索で決めると、<span class="B">顧客ごとの小さな問題に分かれる</span>。', en: '' },
    { ja: '顧客 1 万人では<span class="A">厳密解法が 300 秒で解き切れない</span>が、<span class="B">近似解法は 2〜22 秒</span>で終わる。', en: '' },
    { ja: '予測の誤差に頑健な個別価格を、大規模な問題でも解ける形にした。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scene 1: toy purchase-probability curves ----------
  var S1 = { x0: 90, x1: 590, yTop: 140, yBot: 430 };
  function prob(p, c, s) { return 1 / (1 + Math.exp((p - c) / s)); }
  function curve(c, s) {
    var d = '';
    for (var i = 0; i <= 50; i++) {
      var p = i / 50, x = S1.x0 + p * (S1.x1 - S1.x0), y = S1.yBot - prob(p, c, s) * (S1.yBot - S1.yTop);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  }
  var rnd = H.rng(5), BS = [];
  for (var k = 0; k < 8; k++) BS.push({ c: 0.5 + (rnd() - 0.5) * 0.22, s: 0.09 + rnd() * 0.05 });

  // ---------- Scene 2: toy customers ----------
  var QH = [0.62, 0.48, 0.71, 0.40, 0.55, 0.66, 0.35, 0.58];   // predicted prob. at chosen price
  var DL = [0.10, 0.18, 0.08, 0.15, 0.20, 0.06, 0.12, 0.16];   // Delta
  var HIT = [1, 4, 7];                                        // Gamma = 3 customers with largest P*Delta (toy)
  var S2 = { x0: 100, dx: 62, yBot: 420, yTop: 150 };
  function y2(v) { return S2.yBot - v * (S2.yBot - S2.yTop); }

  // ---------- Scene 4: Table 5, |I| = 10,000 ----------
  var HA = [13.25, 1.79, 9.88, 6.72, 15.70, 22.48];
  var S4 = { x0: 200, x1: 560, max: 300 };
  function w4(v) { return v / S4.max * (S4.x1 - S4.x0); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, 'ある顧客の購買確率の予測（ブートストラップの各モデル、架空の曲線）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S1.x0, y1: S1.yBot, x2: S1.x1 + 10, y2: S1.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    el('line', { x1: S1.x0, y1: S1.yBot, x2: S1.x0, y2: S1.yTop - 12, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    t2(g1, S1.x1, S1.yBot + 30, '価格', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g1, S1.x0 + 8, S1.yTop - 20, '購買確率 q(x_i, p)', '', { 'font-size': 14.5, fill: C.muted });
    S.s1bs = BS.map(function (b) { return el('path', { d: curve(b.c, b.s), fill: 'none', stroke: C.a, 'stroke-width': 1.8, opacity: 0 }, g1); });
    S.s1mean = el('path', { d: curve(0.5, 0.11), fill: 'none', stroke: C.ink, 'stroke-width': 3.2 }, g1);
    S.s1sd = el('g', {}, g1);
    var xs = S1.x0 + 0.62 * (S1.x1 - S1.x0);
    el('line', { x1: xs, y1: S1.yBot - 0.48 * (S1.yBot - S1.yTop), x2: xs, y2: S1.yBot - 0.18 * (S1.yBot - S1.yTop), stroke: C.a, 'stroke-width': 3 }, S.s1sd);
    t2(S.s1sd, xs + 10, S1.yBot - 0.36 * (S1.yBot - S1.yTop), 'κ σ̂_ij', '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '不確実性の見積もり', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 180, '訓練データを復元抽出して', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 206, 'N_bs 個の予測モデルを作る。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 250, '予測値の標準偏差 σ̂_ij から', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 276, 'Δ_ij = min(κσ̂_ij, q̂_ij)', '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 324, '予測モデルの種類を問わず', '', { 'font-size': 15.5, fill: C.muted });
    t2(p1, PX, 350, '使える（3.2 節）。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 3.2 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '顧客ごとの購買確率の予測値と、最悪の場合（Γ = 3 の例、架空の値）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S2.x0 - 20, y1: S2.yBot, x2: S2.x0 + 8 * S2.dx, y2: S2.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    S.s2 = QH.map(function (q, i) {
      var x = S2.x0 + i * S2.dx, g = el('g', {}, g2);
      var bar = el('rect', { x: x, y: y2(q), width: 40, height: S2.yBot - y2(q), rx: 4, fill: C.gray }, g);
      var dl = el('rect', { x: x, y: y2(q), width: 40, height: y2(q - DL[i]) - y2(q), fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g);
      t2(g, x + 20, S2.yBot + 24, 'i=' + (i + 1), '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
      return { g: g, bar: bar, dl: dl, q: q, d: DL[i], hit: HIT.indexOf(i) >= 0 };
    });
    t2(g2, S2.x0 - 20, S2.yTop - 14, '灰色：予測値 q̂、橙の破線の枠：誤差 Δ', '', { 'font-size': 14, fill: C.muted });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, '予算つき不確実性', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 180, 'q_ij = q̂_ij − γ_i Δ_ij', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 208, '0 ≤ γ_i ≤ 1,  Σ γ_i ≤ Γ', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 256, '全員が最悪にはならない。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 282, '収益が最も下がる Γ 人が', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 308, '下がると考えて価格を選ぶ。', '', { 'font-size': 16, fill: C.ink });
    S.s2milo = el('g', {}, p2);
    el('rect', { x: PX - 10, y: 340, width: 270, height: 64, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, S.s2milo);
    t2(S.s2milo, PX + 4, 366, '内側の最小化の双対をとると', '', { 'font-size': 15, fill: C.ink });
    t2(S.s2milo, PX + 4, 390, '混合整数線形計画（Theorem 1）', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(g2, 940, 518, '模式図（論文 3.1 節、Bertsimas & Sim, 2004 の形）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '大規模な問題の解法（4 節、Algorithm 2）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s3big = el('g', {}, g3);
    el('rect', { x: 60, y: 120, width: 520, height: 90, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, S.s3big);
    t2(S.s3big, 80, 152, 'MILO (12)〜(16)：顧客全員を一度に解く', '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    t2(S.s3big, 80, 182, '顧客をまたぐ制約 f_k(z) ≤ 0 と共通の変数 ν がある', '', { 'font-size': 14.5, fill: C.ink });
    S.s3steps = [
      { y: 236, t: '① f_k をラグランジュ緩和（乗数 λ_k を劣勾配法で更新）' },
      { y: 268, t: '② ν を固定し、黄金分割探索で ν を決める' }
    ].map(function (s) { return t2(g3, 80, s.y, s.t, '', { 'font-size': 15, fill: C.b, 'font-weight': 650 }); });
    S.s3small = [];
    for (var i = 0; i < 6; i++) {
      var g = el('g', {}, g3), x = 60 + i * 88;
      el('rect', { x: x, y: 300, width: 76, height: 70, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g);
      t2(g, x + 38, 330, i < 5 ? '顧客 ' + (i + 1) : '…', '', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      t2(g, x + 38, 354, i < 5 ? '候補を比較' : '', '', { 'font-size': 12, fill: C.ink, 'text-anchor': 'middle' });
      S.s3small.push(g);
    }
    S.s3note = t2(g3, 60, 410, '計算量は O(|I||J|)、顧客ごとに並列に計算できる', '', { 'font-size': 15, fill: C.ink });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 150, '繰り返し', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p3, PX, 190, '黄金分割探索で ν を求め、', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 216, '顧客ごとの問題を解いて', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 242, '劣勾配を計算し、λ を更新', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 268, 'する。終了条件まで続ける。', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 318, '最適性の保証はない', '', { 'font-size': 15.5, fill: C.muted });
    t2(p3, PX, 344, '近似解法である。', '', { 'font-size': 15.5, fill: C.muted });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '顧客 10,000 人での計算時間（秒、10 回の平均）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s4 = HA.map(function (v, i) {
      var y = 118 + i * 58, g = el('g', {}, g4);
      t2(g, S4.x0 - 14, y + 30, 'Dataset' + (i + 1), '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      var b1 = el('rect', { x: S4.x0, y: y + 4, width: 0, height: 20, rx: 4, fill: C.a }, g);
      var b2 = el('rect', { x: S4.x0, y: y + 28, width: 0, height: 20, rx: 4, fill: C.b }, g);
      var l1 = t2(g, S4.x1 + 8, y + 20, 'MILO > 300', '', { 'font-size': 14, 'font-weight': 700, fill: C.a });
      var l2 = t2(g, S4.x0 + Math.max(w4(v), 2) + 8, y + 44, 'HA ' + v.toFixed(2), '', { 'font-size': 14, 'font-weight': 700, fill: C.b });
      return { g: g, b1: b1, b2: b2, l1: l1, l2: l2, v: v };
    });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX + 30, 160, '目的関数値は拮抗', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 30, 200, '例：Dataset1 で', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX + 30, 226, 'MILO 23933.06', '', { 'font-size': 15.5, fill: C.a });
    t2(p4, PX + 30, 252, 'HA 23934.78', '', { 'font-size': 15.5, fill: C.b });
    t2(p4, PX + 30, 300, 'MILO は時間の上限で', '', { 'font-size': 15, fill: C.muted });
    t2(p4, PX + 30, 324, '打ち切った値（Table 4）。', '', { 'font-size': 15, fill: C.muted });
    t2(g4, 940, 518, '論文 Table 4・5（時間の上限 300 秒）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '頑健な個別価格を MILO で厳密に', desc: '購買確率が下がる顧客を Γ 人までとした最悪の場合を、双対で混合整数線形計画にする（Theorem 1）。' },
      { y: 144, title: '顧客ごとに分けて大規模に', desc: 'ラグランジュ緩和と黄金分割探索で分解し、1 万人でも 2〜22 秒（Table 5）。' },
      { y: 228, title: '予測がある程度当たれば収益が増える', desc: '合成データ6つのうち5つと実データで、不確実性を考えると期待収益が上がった（5.3 節）。' }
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
    t2(S.s5card, 88, 360, 'EURO Journal on Computational Optimization · 2025 · arXiv 2407.15332', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 396, 'Robust personalized pricing under uncertainty', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 422, 'of purchase probabilities', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Shunnosuke Ikeda, Naoki Nishimura, Noriyoshi Sukegawa, Yuichi Takano', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'doi.org/10.1016/j.ejco.2025.100114  ·  arxiv.org/abs/2407.15332', '', { 'font-size': 14, fill: '#94A3B8' });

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
      S.s1bs.forEach(function (p, i) { op(p, 0.75 * seg(t, 1.2 + i * 0.35, 1.6 + i * 0.35)); });
      op(S.s1sd, seg(t, 4.6, 5.2));
      op(S.p1, seg(t, 0.8, 1.6));
    }

    if (a2 > 0.002) {
      var k = seg(t, 11.0, 12.4);
      S.s2.forEach(function (c, i) {
        op(c.g, seg(t, 8.4 + i * 0.15, 8.9 + i * 0.15));
        op(c.dl, seg(t, 9.6, 10.2));
        if (c.hit) {
          var top = c.q - c.d * k;
          c.bar.setAttribute('y', y2(top).toFixed(1));
          c.bar.setAttribute('height', (S2.yBot - y2(top)).toFixed(1));
          c.bar.setAttribute('fill', k > 0.02 ? C.b : C.gray);
        } else {
          c.bar.setAttribute('y', y2(c.q).toFixed(1));
          c.bar.setAttribute('height', (S2.yBot - y2(c.q)).toFixed(1));
          c.bar.setAttribute('fill', C.gray);
        }
      });
      op(S.p2, seg(t, 8.8, 9.6));
      op(S.s2milo, seg(t, 13.0, 13.8));
    }

    if (a3 > 0.002) {
      op(S.s3big, seg(t, 16.4, 17.0));
      S.s3steps.forEach(function (s, i) { op(s, seg(t, 17.4 + i * 1.2, 18.0 + i * 1.2)); });
      S.s3small.forEach(function (g, i) { op(g, seg(t, 19.8 + i * 0.25, 20.3 + i * 0.25)); });
      op(S.s3note, seg(t, 21.4, 22.0));
      op(S.p3, seg(t, 18.4, 19.2));
    }

    if (a4 > 0.002) {
      S.s4.forEach(function (it, i) {
        var k1 = seg(t, 24.6 + i * 0.3, 26.0 + i * 0.3), k2 = seg(t, 26.2 + i * 0.3, 26.8 + i * 0.3);
        it.b1.setAttribute('width', (w4(300) * k1).toFixed(1));
        it.b2.setAttribute('width', (Math.max(w4(it.v), 2) * k2).toFixed(1));
        op(it.l1, seg(t, 25.8 + i * 0.3, 26.2 + i * 0.3));
        op(it.l2, seg(t, 26.6 + i * 0.3, 27.0 + i * 0.3));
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
