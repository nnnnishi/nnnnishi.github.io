// =====================================================================
// teaser-scenes.js — X. Chen, Z. Liu, L. Yu, S. Li, L. Gu, X. Zeng, Y. Tan, J. Gu,
// Adversarial Learning for Incentive Optimization in Mobile Payment Marketing
// (CIKM 2021; arXiv:2112.15434), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: the two-stage procedure (response model -> LP), trained on 95% biased + 5% random logs
//          (dataset A ratio, Sec 4.1.1; 模式図).
// Scene 2: why the biased log misleads: active users got small amounts, low-active users large ones,
//          so the pooled MPP-incentive trend slopes down (Sec 1; 模式図, toy values).
// Scene 3: PCAN: BiasedNet's representation h_b is pulled towards UnbiasedNet's h_u by a bias
//          discriminator (Sec 3.2; 模式図, toy points).
// Scene 4: relative AUC improvement over SBBM-U on datasets A and B (Table 1) + online A/B (Sec 4.3).
// Scene 5: takeaway badges + title card.
// Colours: orange = biased allocation logs / models trained on them / baselines;
//          blue   = randomised (unbiased) data, UnbiasedNet and the proposed PCAN.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;
  var ASOFT = '#FCEBDF', AMID = '#F0A27A', BMID = '#93B0F0';

  var CAPTIONS = [
    { ja: '二段階の配分では反応モデルを<span class="A">過去の偏った配分で集めたデータ</span>で学び、その推定を線形計画に渡す。', en: '' },
    { ja: '過去の方策は活発な利用者に少額を配っていたので、<span class="A">額を増やすほど支払確率が下がって見える</span>。', en: '' },
    { ja: '少量のランダム配分データで学ぶ<span class="B">UnbiasedNet の表現に、BiasedNet の表現を敵対的学習で近づける</span>。', en: '' },
    { ja: 'AUC は SBBM-U 比で<span class="B">データ A で +61.92%</span>改善し、本番の A/B テストでは支払いの件数が 3% を超えて増えた。', en: '' },
    { ja: '少量のランダム配分データを手本にして、二段階の配分の反応モデルの偏りを補正する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }
  function box(g, x, y, w, h, fill, stroke) {
    return el('rect', { x: x, y: y, width: w, height: h, rx: 12, fill: fill, stroke: stroke, 'stroke-width': 1.8 }, g);
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var a = el('g', {}, g);
    el('line', { x1: x1, y1: y1, x2: x2 - 8, y2: y2, stroke: col, 'stroke-width': 2.4 }, a);
    el('path', { d: 'M' + x2 + ' ' + y2 + ' l-11 -6 v12 z', fill: col }, a);
    return a;
  }

  // ---------- Scene 2 toy values (schematic) ----------
  var S2 = { x0: 90, x1: 580, yTop: 130, yBot: 420 };
  function px2(a) { return S2.x0 + a * (S2.x1 - S2.x0); }        // a in [0, 1] = amount
  function py2(p) { return S2.yBot - p * (S2.yBot - S2.yTop); }   // p in [0, 1] = payment probability
  var GROUPS = [
    { name: '活発な利用者', a0: 0.08, a1: 0.42, p0: 0.70, slope: 0.25, seed: 3 },
    { name: '活発でない利用者', a0: 0.58, a1: 0.92, p0: 0.12, slope: 0.25, seed: 11 }
  ];

  // ---------- Scene 3 toy representation clouds ----------
  var CU = { x: 430, y: 300 }, CB0 = { x: 190, y: 220 };

  // ---------- Scene 4 data (Table 1: relative improvement of AUC over SBBM-U) ----------
  var ROWS = [
    { name: 'SBBM-B', A: -83.16, B: -1.54 },
    { name: 'SBBM-Sp', A: 5.67, B: 7.74 },
    { name: 'IPW', A: 3.87, B: 6.16 },
    { name: 'CausE', A: 18.32, B: 8.76 },
    { name: 'PCAN', A: 61.92, B: 9.78, ours: true }
  ];
  var S4 = { zero: 425, k: 2.75, y0: 132, dy: 62 };
  function px4(v) { return S4.zero + v * S4.k; }
  function fmt(v) { return (v > 0 ? '+' : '−') + Math.abs(v).toFixed(2) + '%'; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: two-stage procedure (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '二段階の配分の手順', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s1log = el('g', {}, g1);
    t2(S.s1log, 60, 140, '配分のログ（データ A の比率）', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    el('rect', { x: 60, y: 156, width: 520, height: 46, rx: 8, fill: C.a }, S.s1log);
    el('rect', { x: 554, y: 156, width: 26, height: 46, rx: 0, fill: C.b }, S.s1log);
    t2(S.s1log, 80, 186, '偏った配分方策のデータ 95%', '', { 'font-size': 16, 'font-weight': 700, fill: '#fff' });
    t2(S.s1log, 580, 228, 'ランダムな配分のデータ 5%', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    S.s1st1 = el('g', {}, g1);
    box(S.s1st1, 60, 268, 240, 96, ASOFT, C.a);
    t2(S.s1st1, 180, 302, '第1段：反応モデル', '', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s1st1, 180, 332, '額ごとの支払確率', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s1st1, 180, 354, 'f(x, t) を推定', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.s1ar0 = arrow(g1, 180, 210, 180, 266, C.a);
    S.s1ar0.querySelector('line').setAttribute('x2', 180);
    S.s1ar0.querySelector('line').setAttribute('y2', 256);
    S.s1ar0.querySelector('path').setAttribute('d', 'M180 266 l-6 -11 h12 z');
    S.s1st2 = el('g', {}, g1);
    box(S.s1st2, 340, 268, 240, 96, '#F2F4F7', '#9AA4B2');
    t2(S.s1st2, 460, 302, '第2段：線形計画', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s1st2, 460, 332, '平均の額が予算 B 以下で', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s1st2, 460, 354, '支払確率の和を最大化', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.s1ar1 = arrow(g1, 302, 316, 338, 316, C.ink);
    S.s1out = el('g', {}, g1);
    var amounts = ['少額', '少額', '中額', '少額', '多額', '少額', '中額', '少額'];
    amounts.forEach(function (a, i) {
      var x = 76 + i * 64;
      el('circle', { cx: x + 12, cy: 420, r: 13, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, S.s1out);
      t2(S.s1out, x + 12, 462, a, '', { 'font-size': 14.5, fill: a === '少額' ? C.a : C.ink, 'text-anchor': 'middle', 'font-weight': a === '少額' ? 700 : 400 });
    });
    t2(S.s1out, 60, 400, '利用者ごとの額', '', { 'font-size': 14.5, fill: C.muted });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 144, '本論文が扱う段', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 184, '第2段の線形計画は', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 212, 'そのまま使い、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 240, '第1段の反応モデルを', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 268, '改善する。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 324, '学習データの大半は', '', { 'font-size': 16, fill: C.a, 'font-weight': 650 });
    t2(p1, PX, 352, '過去の方策が配った', '', { 'font-size': 16, fill: C.a, 'font-weight': 650 });
    t2(p1, PX, 380, '偏ったデータ。', '', { 'font-size': 16, fill: C.a, 'font-weight': 650 });
    t2(g1, 940, 518, '模式図（論文 1・3 節、比率は 4.1.1 節のデータ A）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: biased logs (schematic, toy values) =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '偏った配分履歴での、額と支払確率の見え方', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S2.x0, y1: S2.yBot, x2: S2.x1 + 10, y2: S2.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    el('line', { x1: S2.x0, y1: S2.yBot, x2: S2.x0, y2: S2.yTop - 10, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    t2(g2, S2.x0, S2.yBot + 28, 'インセンティブの額 t →', '', { 'font-size': 15, fill: C.muted });
    t2(g2, S2.x0 + 8, S2.yTop - 16, '支払確率', '', { 'font-size': 15, fill: C.muted });
    S.s2grp = GROUPS.map(function (G, gi) {
      var g = el('g', {}, g2), rnd = H.rng(G.seed), dots = [];
      for (var i = 0; i < 14; i++) {
        var a = G.a0 + (G.a1 - G.a0) * rnd(), p = G.p0 + G.slope * (a - G.a0) + (rnd() - 0.5) * 0.12;
        dots.push(el('circle', { cx: px2(a).toFixed(1), cy: py2(p).toFixed(1), r: 5.5, fill: gi ? '#fff' : C.ink, stroke: C.ink, 'stroke-width': 1.6 }, g));
      }
      var tr = el('line', { x1: px2(G.a0), y1: py2(G.p0), x2: px2(G.a1), y2: py2(G.p0 + G.slope * (G.a1 - G.a0)), stroke: C.b, 'stroke-width': 3 }, g);
      var lx = gi ? S2.x1 : px2(G.a0);
      var ly = gi ? S2.yBot + 28 : py2(0.94);
      var lab = t2(g, lx, ly, G.name + (gi ? '：多額を配られがち' : '：少額を配られがち'), '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': gi ? 'end' : 'start' });
      return { g: g, tr: tr, lab: lab };
    });
    S.s2pool = el('g', {}, g2);
    el('line', { x1: px2(0.06), y1: py2(0.80), x2: px2(0.94), y2: py2(0.26), stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': '10 6' }, S.s2pool);
    t2(S.s2pool, px2(0.50), py2(0.66), 'まとめて学ぶと右下がり', '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    S.s2true = t2(g2, px2(0.06), S2.yBot - 12, '青：同じ集団の中では額とともに上がる', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, '偏ったデータで学ぶと', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 186, '少額での反応を過大に、', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 214, '多額での反応を過小に', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 242, '見積もる。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 296, 'その推定を信じた線形計画は', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 324, '少額を配りがちになる。', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 378, 'ランダムな配分のデータを', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 406, '大量に集めるのは予算的に', '', { 'font-size': 15.5, fill: C.muted });
    t2(p2, PX, 434, '現実的でない。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g2, 940, 518, '模式図（論文 1 節の説明、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: PCAN (schematic, toy points) =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '表現の空間で、h_b(x) の分布を h_u(x) に合わせる', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 110, width: 540, height: 370, rx: 12, fill: '#FAFBFC', stroke: C.hair, 'stroke-width': 1.2 }, g3);
    var rnd3 = H.rng(21);
    S.s3u = []; S.s3b = [];
    for (var i = 0; i < 26; i++) {
      var ang = rnd3() * 6.283, rad = 18 + 52 * Math.sqrt(rnd3());
      S.s3u.push(el('circle', { cx: (CU.x + rad * Math.cos(ang)).toFixed(1), cy: (CU.y + 0.8 * rad * Math.sin(ang)).toFixed(1), r: 6, fill: C.b, opacity: 0.85 }, g3));
    }
    for (var j = 0; j < 26; j++) {
      var ang2 = rnd3() * 6.283, rad2 = 18 + 52 * Math.sqrt(rnd3());
      var c = el('circle', { cx: 0, cy: 0, r: 6, fill: '#fff', stroke: C.a, 'stroke-width': 2.2 }, g3);
      S.s3b.push({ c: c, dx: rad2 * Math.cos(ang2), dy: 0.8 * rad2 * Math.sin(ang2) });
    }
    S.s3labU = t2(g3, 362, CU.y + 104, 'h_u(x)：UnbiasedNet', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    S.s3labB = t2(g3, 0, 0, 'h_b(x)：BiasedNet', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s3disc = el('g', {}, g3);
    S.s3line = el('line', { x1: 0, y1: 158, x2: 0, y2: 444, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, S.s3disc);
    S.s3dlab = t2(S.s3disc, 0, 436, '識別器 d の境界', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });
    S.s3qa = t2(g3, 330, 470, 'd：どちらのデータから来たか見分けられる', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    S.s3qb = t2(g3, 330, 470, 'd：見分けにくくなる → 偏りが小さくなる', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 144, '学習の手順', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 184, '① ウォームアップ 100 ステップ', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 210, '　2つのネットをそれぞれの', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 236, '　データの損失で学ぶ。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 276, '② 敵対的学習', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 302, '　識別器 d を5回、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 328, '　BiasedNet を1回と', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 354, '　交互に更新する。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 402, '最後は BiasedNet を', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 428, '反応モデルとして使う。', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    t2(g3, 940, 518, '模式図（論文 3.2 節・Algorithm 1、点は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Table 1 (AUC) + online A/B =====
    var g4 = S.g[3];
    t2(g4, 60, 82, 'AUC の相対改善（SBBM-U 比、論文の Table 1）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S4.zero, y1: 112, x2: S4.zero, y2: 452, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    t2(g4, S4.zero, 474, '0%（SBBM-U）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, 196, 110, '上の濃い棒：データ A　下の淡い棒：データ B', '', { 'font-size': 14, fill: C.muted });
    S.s4 = ROWS.map(function (r, i) {
      var y = S4.y0 + i * S4.dy, g = el('g', {}, g4);
      var col = r.ours ? C.b : C.a, soft = r.ours ? BMID : AMID;
      t2(g, 70, y + 26, r.name, '', { 'font-size': 16, 'font-weight': 700, fill: col });
      var bA = el('rect', { x: S4.zero, y: y + 4, width: 0, height: 20, rx: 3, fill: col }, g);
      var bB = el('rect', { x: S4.zero, y: y + 27, width: 0, height: 16, rx: 3, fill: soft }, g);
      var inA = Math.abs(r.A) > 40;
      var lA = t2(g, inA ? (r.A > 0 ? px4(r.A) - 8 : px4(r.A) + 8) : (r.A > 0 ? px4(r.A) + 6 : px4(r.A) - 6), y + 20, fmt(r.A), '',
        { 'font-size': 14.5, 'font-weight': 700, fill: inA ? '#fff' : col, 'text-anchor': (inA ? r.A < 0 : r.A > 0) ? 'start' : 'end' });
      var lB = t2(g, r.B > 0 ? px4(r.B) + 6 : px4(r.B) - 6, y + 41, fmt(r.B), '',
        { 'font-size': 13.5, fill: C.muted, 'text-anchor': r.B > 0 ? 'start' : 'end' });
      return { r: r, bA: bA, bB: bB, lA: lA, lB: lB };
    });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 120, width: 270, height: 150, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 150, '本番の A/B テスト', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 186, '支払件数 +3% 超', '', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 216, '同じ予算で SBBM-Softplus と', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, PX + 16, 240, '比較、2つのキャンペーン', '', { 'font-size': 14.5, fill: C.ink });
    el('rect', { x: PX, y: 288, width: 270, height: 130, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 318, 'PCE の相対改善（PCAN）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 350, 'データ A  +44.35%', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 378, 'データ B  +19.04%', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 404, '額ごとの較正誤差（Table 1）', '', { 'font-size': 13.5, fill: C.muted });
    t2(g4, 940, 518, '論文 Table 1・4.3 節（機密のため相対値のみ公開）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '偏った配分履歴が反応曲線をゆがめる', desc: '活発な利用者に少額が配られ、額を増やすほど支払確率が下がって見える（1 節）。' },
      { y: 144, title: '5% のランダム配分データを手本に', desc: 'UnbiasedNet の表現に BiasedNet の表現を敵対的学習で近づける（3.2 節）。' },
      { y: 228, title: 'オフラインと本番の両方で改善', desc: 'AUC は SBBM-U 比で +61.92%（データ A）、本番では支払件数が 3% 超増えた。' }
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
    t2(S.s5card, 88, 360, 'CIKM · 2021 · arXiv 2112.15434', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 396, 'Adversarial Learning for Incentive Optimization', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 422, 'in Mobile Payment Marketing', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Xuanying Chen, Zhining Liu, Li Yu, et al.（Ant Financial Services Group, Alibaba Group）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'https://arxiv.org/abs/2112.15434  ·  doi.org/10.1145/3459637.3482052', '', { 'font-size': 14, fill: '#94A3B8' });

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
      op(S.s1log, seg(t, 0.3, 1.0));
      op(S.s1ar0, seg(t, 1.4, 1.9));
      op(S.s1st1, seg(t, 1.8, 2.5));
      op(S.s1ar1, seg(t, 2.9, 3.4));
      op(S.s1st2, seg(t, 3.3, 4.0));
      op(S.s1out, seg(t, 4.4, 5.2));
      op(S.p1, seg(t, 2.2, 3.0));
    }

    // Scene 2
    if (a2 > 0.002) {
      S.s2grp.forEach(function (G, i) {
        op(G.g, seg(t, 8.5 + i * 1.0, 9.2 + i * 1.0));
        op(G.tr, seg(t, 12.4, 13.0));
      });
      op(S.s2pool, seg(t, 10.8, 11.6));
      op(S.s2true, seg(t, 12.6, 13.2));
      op(S.p2, seg(t, 11.2, 12.0));
    }

    // Scene 3
    if (a3 > 0.002) {
      var k = seg(t, 18.4, 22.4);
      var cx = CB0.x + (CU.x - 22 - CB0.x) * k, cy = CB0.y + (CU.y - 8 - CB0.y) * k;
      S.s3b.forEach(function (b, i) {
        b.c.setAttribute('cx', (cx + b.dx).toFixed(1));
        b.c.setAttribute('cy', (cy + b.dy).toFixed(1));
        op(b.c, seg(t, 16.4 + i * 0.03, 16.9 + i * 0.03));
      });
      S.s3u.forEach(function (u, i) { op(u, 0.85 * seg(t, 16.6 + i * 0.03, 17.1 + i * 0.03)); });
      var lb = S.s3labB.querySelector('text');
      lb.setAttribute('x', (cx + 10).toFixed(1)); lb.setAttribute('y', (cy - 78).toFixed(1));
      var lx = 310 + 40 * k;
      S.s3line.setAttribute('x1', lx.toFixed(1)); S.s3line.setAttribute('x2', lx.toFixed(1));
      S.s3dlab.querySelector('text').setAttribute('x', (lx + 8).toFixed(1));
      op(S.s3disc, seg(t, 17.2, 17.8) * (1 - 0.85 * seg(t, 21.0, 22.4)));
      op(S.s3labU, seg(t, 17.0, 17.6));
      op(S.s3labB, seg(t, 16.8, 17.4));
      op(S.s3qa, seg(t, 17.4, 18.0) * (1 - seg(t, 20.6, 21.0)));
      op(S.s3qb, seg(t, 21.0, 21.6));
      op(S.p3, seg(t, 17.6, 18.4));
    }

    // Scene 4
    if (a4 > 0.002) {
      S.s4.forEach(function (it, i) {
        var kA = seg(t, 24.6 + i * 0.5, 25.6 + i * 0.5), kB = seg(t, 27.4 + i * 0.3, 28.2 + i * 0.3);
        var wA = Math.abs(it.r.A) * S4.k * kA, wB = Math.abs(it.r.B) * S4.k * kB;
        it.bA.setAttribute('width', wA.toFixed(1));
        it.bA.setAttribute('x', (it.r.A < 0 ? S4.zero - wA : S4.zero).toFixed(1));
        it.bB.setAttribute('width', wB.toFixed(1));
        it.bB.setAttribute('x', (it.r.B < 0 ? S4.zero - wB : S4.zero).toFixed(1));
        op(it.lA, seg(t, 25.4 + i * 0.5, 25.9 + i * 0.5));
        op(it.lB, seg(t, 28.0 + i * 0.3, 28.5 + i * 0.3));
      });
      op(S.p4, seg(t, 29.6, 30.4));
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
