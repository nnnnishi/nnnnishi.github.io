// =====================================================================
// teaser-scenes.js — Tung-Chun Chang, Yishuo Shi, De-Nian Yang, Wen-Tsuen Chen,
// Seed Selection and Social Coupon Allocation for Redemption Maximization in Online Social Networks
// (ICDE 2019, arXiv:1902.07432), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Social Coupon constraints & why seed-only IM/PM miss internal allocation (Sec 1, 3; 模式図).
// Scene 2: Worked example (IM 2.45 vs PM 3.00 vs S3CRM 3.10) + NP-hardness & non-submodularity (Sec 3, 5).
// Scene 3: S3CA 3-phase algorithm — ID (MR), GPI (Guaranteed Paths), SCM (AI/DI Maneuver) (Sec 4, 5; 模式図).
// Scene 4: Real benchmark numbers from Table III (Average farthest hops) & Table IV (runtime) + 30x claim.
// Scene 5: Takeaway badges + title card.
// Colours: orange = conventional seed-only IM/PM, uniform/unlimited coupon strategies, dependent edges;
//          blue   = proposed S3CRM formulation & S3CA algorithm.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;
  var ASOFT = '#FCEBDF', AMID = '#F0A27A', BMID = '#93B0F0';

  var CAPTIONS = [
    { ja: '紹介型ソーシャルクーポンでは内部ノードの配布枚数上限が拡散を左右するため、<span class="A">シード選択だけでは不十分</span>である。', en: '' },
    { ja: '<span class="A">従来の IM・PM や一律戦略</span>はシード費用が高い遠方の高利益ユーザーへ届かず、期待利益も非劣モジュラである。', en: '' },
    { ja: '<span class="B">提案手法 S³CA</span> は限界利用効率による投入、保証経路の探索、クーポン移設の 3 段階で拡散を最適化する。', en: '' },
    { ja: '4 つの実ネットワークで既存手法より遠くまで拡散を届け、<span class="B">利用効率を最大 30 倍</span>に高めた。', en: '' },
    { ja: 'シード選択とノード単位のクーポン枚数配分を同時に解き、理論保証つきで期待利益と総費用の比を最大化する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 668;

  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }
  function box(g, x, y, w, h, fill, stroke) {
    return el('rect', { x: x, y: y, width: w, height: h, rx: 12, fill: fill, stroke: stroke, 'stroke-width': 1.8 }, g);
  }
  function arrow(g, x1, y1, x2, y2, col, sw, dash) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    var ux = dx / len, uy = dy / len;
    var ax = x2 - ux * 8, ay = y2 - uy * 8;
    var px = -uy * 5, py = ux * 5;
    var attrs = { x1: x1, y1: y1, x2: ax.toFixed(1), y2: ay.toFixed(1), stroke: col, 'stroke-width': sw || 1.8 };
    if (dash) attrs['stroke-dasharray'] = dash;
    el('line', attrs, g);
    el('polygon', {
      points: x2.toFixed(1) + ',' + y2.toFixed(1) + ' ' + (ax + px).toFixed(1) + ',' + (ay + py).toFixed(1) + ' ' + (ax - px).toFixed(1) + ',' + (ay - py).toFixed(1),
      fill: col
    }, g);
  }

  // ---------- Scene 4 data (Table III: Average farthest hops from seeds) ----------
  var S4_GROUPS = [
    {
      label: 'Facebook (4K)',
      bars: [
        { name: 'IM-U (既存最大)', val: 1.958, col: C.a },
        { name: 'S³CA (提案)', val: 3.579, col: C.b, bold: true }
      ]
    },
    {
      label: 'Epinions (76K)',
      bars: [
        { name: 'IM-U (既存最大)', val: 1.381, col: C.a },
        { name: 'S³CA (提案)', val: 3.363, col: C.b, bold: true }
      ]
    },
    {
      label: 'Google+ (108K)',
      bars: [
        { name: 'IM-U (既存最大)', val: 1.724, col: C.a },
        { name: 'S³CA (提案)', val: 2.690, col: C.b, bold: true }
      ]
    },
    {
      label: 'Douban (5.5M)',
      bars: [
        { name: 'IM-U (既存最大)', val: 1.014, col: C.a },
        { name: 'S³CA (提案)', val: 3.134, col: C.b, bold: true }
      ]
    }
  ];
  var S4X0 = 204, S4W = 374, VMAX = 4.0;
  function vx(v) { return S4X0 + (v / VMAX) * S4W; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Social Coupon constraint & seed-only gap =====
    var g1 = S.g[0];
    t2(g1, 60, 80, '紹介型ソーシャルクーポン（SC）と配布枚数制約', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    S.s1top = el('g', {}, g1);
    box(S.s1top, 60, 104, 558, 152, '#FFFDFB', AMID);
    t2(S.s1top, 82, 134, '従来の影響最大化（IM）・利益最大化（PM）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    // Mini graph: seed -> 3 friends unlimited
    el('circle', { cx: 126, cy: 196, r: 22, fill: ASOFT, stroke: C.a, 'stroke-width': 2 }, S.s1top);
    t2(S.s1top, 126, 201, 'シード', '', { 'font-size': 13.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    [158, 196, 234].forEach(function (yy) {
      arrow(S.s1top, 148, 196, 232, yy, C.a, 1.8);
      el('circle', { cx: 248, cy: yy, r: 12, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 1.5 }, S.s1top);
    });
    t2(S.s1top, 286, 174, '・シード集合 S のみを最適化', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s1top, 286, 202, '・内部ノードの配布枚数 k_i を決めない', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s1top, 286, 230, '・一律上限（例：32枚）や無制限を仮定', '', { 'font-size': 14.5, fill: C.a, 'font-weight': 600 });

    S.s1bot = el('g', {}, g1);
    box(S.s1bot, 60, 278, 558, 194, '#FAFCFF', BMID);
    t2(S.s1bot, 82, 308, 'ソーシャルクーポン配分（S³CRM の設定）', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    el('circle', { cx: 118, cy: 382, r: 22, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.s1bot);
    t2(S.s1bot, 118, 387, 'シード', '', { 'font-size': 13.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    arrow(S.s1bot, 140, 382, 198, 362, C.b, 2.2);
    arrow(S.s1bot, 140, 382, 198, 412, C.a, 1.6, '5 4');
    el('circle', { cx: 218, cy: 356, r: 18, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.s1bot);
    t2(S.s1bot, 218, 361, 'k_i', '', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    el('circle', { cx: 218, cy: 416, r: 14, fill: '#FFFFFF', stroke: C.muted, 'stroke-width': 1.4 }, S.s1bot);
    t2(S.s1bot, 218, 446, '従属辺', '', { 'font-size': 12.5, fill: C.a, 'text-anchor': 'middle' });
    arrow(S.s1bot, 236, 356, 286, 356, C.b, 2.2);
    el('circle', { cx: 306, cy: 356, r: 18, fill: C.b }, S.s1bot);
    t2(S.s1bot, 306, 361, '高利益', '', { 'font-size': 12.5, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });

    t2(S.s1bot, 344, 348, '各ノードの上限 k_i で', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s1bot, 344, 374, '拡散の広さと深さを制御', '', { 'font-size': 14.5, fill: C.b, 'font-weight': 700 });
    t2(S.s1bot, 344, 410, '目的：期待利益 ÷ 総費用', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s1bot, 344, 436, '制約：シード＋SC 費用 ≤ B_inv', '', { 'font-size': 14, fill: C.muted });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '実サービスの現状', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 180, 'Dropbox（上限 32 人）や', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 208, 'Airbnb・Booking.com で', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 236, '紹介型クーポンが普及。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 290, '現状の利用効率は', '', { 'font-size': 15.5, fill: C.muted });
    t2(p1, PX, 326, 'オフライン 0.8%', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 360, 'オンライン 15.9%', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 394, 'にとどまる（文献 [26]）。', '', { 'font-size': 14.5, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1・3 節の設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Why existing methods fail & hardness =====
    var g2 = S.g[1];
    t2(g2, 60, 80, 'シード選択のみの限界と問題の難しさ（3 節の例・5 節の解析）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    var cards2 = [
      { y: 108, title: 'IM（無制限戦略）：期待利益最大の v3 に 2 枚集中', big: '利用効率 2.45', sub: '期待利益 6.6 ／ 総費用 2.7（シード費用を無視）', col: C.a, bg: '#FFFDFB', brd: AMID },
      { y: 198, title: 'PM（無制限戦略）：純利益最大の v1 に 2 枚集中', big: '利用効率 3.00', sub: '期待利益 6.15 ／ 総費用 2.05（遠方の高利益 v5 に未到達）', col: C.a, bg: '#FFFDFB', brd: AMID },
      { y: 288, title: 'S³CRM：v1 と内部ノード v4 へ 1 枚ずつ配分', big: '利用効率 3.10', sub: '期待利益 8.295 ／ 総費用 2.675（シード不可の v5 を活性化）', col: C.b, bg: '#FAFCFF', brd: C.b },
      { y: 382, title: '理論上の壁：NP 困難 かつ 非劣モジュラ', big: '1 − 1/e + ε 困難', sub: 'Theorem 1 で近似困難、Lemma 1 で期待利益の非劣モジュラ性を証明', col: C.a, bg: '#FFFDFB', brd: AMID }
    ];
    S.s2cards = cards2.map(function (c) {
      var cg = el('g', {}, g2);
      box(cg, 60, c.y, 558, 78, c.bg, c.brd);
      t2(cg, 80, c.y + 29, c.title, '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
      t2(cg, 80, c.y + 58, c.sub, '', { 'font-size': 13.5, fill: C.muted });
      t2(cg, 600, c.y + 34, c.big, '', { 'font-size': 16.5, 'font-weight': 700, fill: c.col, 'text-anchor': 'end' });
      return cg;
    });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, '3 つのトレードオフ', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 184, '1. 利益と総費用の比', '', { 'font-size': 15.5, fill: C.ink, 'font-weight': 600 });
    t2(p2, PX, 212, '　費用対効果を最大化。', '', { 'font-size': 14.5, fill: C.muted });
    t2(p2, PX, 254, '2. シード対 SC 投資', '', { 'font-size': 15.5, fill: C.ink, 'font-weight': 600 });
    t2(p2, PX, 282, '　高価な起点と持続の配分。', '', { 'font-size': 14.5, fill: C.muted });
    t2(p2, PX, 324, '3. 近傍対遠方の高利益', '', { 'font-size': 15.5, fill: C.ink, 'font-weight': 600 });
    t2(p2, PX, 352, '　根元の強化と遠方回収の', '', { 'font-size': 14.5, fill: C.muted });
    t2(p2, PX, 378, '　両立が鍵になる。', '', { 'font-size': 14.5, fill: C.muted });
    t2(g2, 940, 518, '論文 1・3・5 節の比較例と理論結果', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: S3CA 3-phase mechanism =====
    var g3 = S.g[2];
    t2(g3, 60, 80, '提案手法 S³CA：限界利用効率・保証経路・クーポン移設の 3 段階', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    S.s3p1 = el('g', {}, g3);
    box(S.s3p1, 60, 108, 558, 102, '#FAFCFF', C.b);
    t2(S.s3p1, 82, 138, '段階 1：投資配備（ID）— 限界利用効率 MR が最大の戦略を選択', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.s3p1, 82, 168, '① 新シード投入（基準シード v_p）　② 既存内部ノードへ追加（従属辺を解消）', '', { 'font-size': 14, fill: C.ink });
    t2(S.s3p1, 82, 194, '③ 拡散末端への新規配分（拡散を深化）を予算 B_inv まで反復', '', { 'font-size': 14, fill: C.ink });

    S.s3p2 = el('g', {}, g3);
    box(S.s3p2, 60, 228, 558, 96, '#FAFCFF', C.b);
    t2(S.s3p2, 82, 258, '段階 2：保証経路の特定（GPI）— 従属辺のない到達経路を探索', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.s3p2, 82, 288, '各シードから影響確率降順の DFS で未活性の高利益ノードを洗い出し、', '', { 'font-size': 14, fill: C.ink });
    t2(S.s3p2, 82, 312, '独立辺のみで構成する費用が B_inv − c_seed(s) を超えたら枝刈り', '', { 'font-size': 14, fill: C.ink });

    S.s3p3 = el('g', {}, g3);
    box(S.s3p3, 60, 342, 558, 128, C.bsoft, C.b);
    t2(S.s3p3, 82, 372, '段階 3：クーポン移設（SCM）— 改善指数 AI と劣化指数 DI で再配置', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(S.s3p3, 82, 404, '劣化指数 DI ＜ 移設ギャップ β かつ利用効率が上がる場合のみ、', '', { 'font-size': 14, fill: C.ink });
    t2(S.s3p3, 82, 430, '既存ノードの余剰 SC を改善指数 AI の高い保証経路へ移設する。', '', { 'font-size': 14, fill: C.ink });
    t2(S.s3p3, 82, 456, 'Example 3 では 3 回の移設で利用効率が 1.03 → 3.91（3.8 倍）へ改善', '', { 'font-size': 13.8, 'font-weight': 700, fill: C.b });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, '理論保証（Theorem 2）', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 184, '非劣モジュラな期待利益でも', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 212, '最適解の活性化順分解により', '', { 'font-size': 15.5, fill: C.ink });
    box(p3, PX, 232, 266, 74, C.bsoft, C.b);
    t2(p3, PX + 133, 266, '近似比', '', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(p3, PX + 133, 294, '1 − exp(−1 / (b₀ c₀)) − ε', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(p3, PX, 344, 'b₀：ユーザー間の利益比', '', { 'font-size': 14.5, fill: C.muted });
    t2(p3, PX, 370, 'c₀：ユーザー間の費用比', '', { 'font-size': 14.5, fill: C.muted });
    t2(p3, PX, 410, '計算量：O(M |V| |E|)', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(g3, 940, 518, '模式図（論文 4・5 節、Algorithm 1–3・Theorem 2）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real numbers from Table III & Table IV + 30x claim =====
    var g4 = S.g[3];
    t2(g4, 60, 80, 'シードからの平均最遠ホップ数（4 実ネットワーク、Table III）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    el('line', { x1: S4X0, y1: 108, x2: S4X0, y2: 454, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    [0.0, 1.0, 2.0, 3.0, 4.0].forEach(function (tick) {
      var x = vx(tick);
      el('line', { x1: x, y1: 108, x2: x, y2: 454, stroke: C.hair, 'stroke-width': 1 }, g4);
      t2(g4, x, 476, tick.toFixed(1), '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    });

    S.s4bars = [];
    S4_GROUPS.forEach(function (grp, gi) {
      var gy = 116 + gi * 84;
      t2(g4, 60, gy + 16, grp.label, '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
      grp.bars.forEach(function (b, bi) {
        var y = gy + 26 + bi * 26;
        t2(g4, S4X0 - 10, y + 16, b.name, '', { 'font-size': 13.5, 'font-weight': b.bold ? 700 : 600, fill: b.bold ? C.b : C.a, 'text-anchor': 'end' });
        var rect = el('rect', { x: S4X0, y: y, width: 0, height: 19, rx: 4, fill: b.col }, g4);
        var valTxt = t2(g4, vx(b.val) + 8, y + 15, b.val.toFixed(3), '', { 'font-size': 13.5, 'font-weight': 700, fill: b.bold ? C.b : C.a });
        S.s4bars.push({ gi: gi, bi: bi, val: b.val, rect: rect, txt: valTxt });
      });
    });

    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 110, width: 272, height: 158, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 140, '投資効率の改善（1・6・7 節）', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 178, '利用効率 最大 30 倍', '', { 'font-size': 21, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 210, 'IM-U/L・PM-U/L・IM-S を上回り', '', { 'font-size': 14, fill: C.ink });
    t2(p4, PX + 16, 236, 'κ 増加時は SC 投資へ自動転換', '', { 'font-size': 14, 'font-weight': 650, fill: C.ink });

    el('rect', { x: PX, y: 286, width: 272, height: 168, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 316, '平均実行時間（Table IV）', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 348, 'Facebook (6K–14K)：1.02–7.70 秒', '', { 'font-size': 13.8, fill: C.ink });
    t2(p4, PX + 16, 374, 'Epinions (30K–70K)：6.51–26.52 秒', '', { 'font-size': 13.8, fill: C.ink });
    t2(p4, PX + 16, 400, 'Douban (0.6M–1.4M)：122–378 秒', '', { 'font-size': 13.8, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 428, '150 ノード全探索でも全試行が', '', { 'font-size': 13.5, fill: C.muted });
    t2(p4, PX + 16, 446, '最悪近似保証を上回った', '', { 'font-size': 13.5, fill: C.muted });
    t2(g4, 940, 518, '論文 Table III・Table IV の掲載値（制限付き戦略 IM-L / PM-L は全データで 1.000〜1.004）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 58, title: '紹介型クーポンの配布枚数制約をノード単位の決定変数として定式化', desc: '総予算 B_inv の下でシード集合 S と内部ノードの枚数 K(I) を同時に決める S³CRM を提案。' },
      { y: 142, title: '限界利用効率・保証経路・クーポン移設の 3 段階アルゴリズム S³CA', desc: 'シード投入と拡散拡張・深化を切り替え、従属辺のない保証経路へ余剰クーポンを移設する。' },
      { y: 226, title: '非劣モジュラ下での近似保証と、4 実ネットワークでの高い投資効率', desc: '近似比 1 − exp(−1/(b₀c₀)) − ε を証明し、平均最遠ホップ 2.690〜3.579・利用効率最大 30 倍を示した。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
      t2(bg, 82, b.y + 55, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 322, width: 840, height: 174, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 356, 'ICDE 2019 · arXiv:1902.07432', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 392, 'Seed Selection and Social Coupon Allocation for', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 419, 'Redemption Maximization in Online Social Networks', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 450, 'Tung-Chun Chang, Yishuo Shi, De-Nian Yang, Wen-Tsuen Chen', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'Academia Sinica · National Tsing Hua University  |  https://arxiv.org/abs/1902.07432', '', { 'font-size': 14, fill: '#94A3B8' });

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
      op(S.s1top, seg(t, 0.3, 1.1));
      op(S.s1bot, seg(t, 1.8, 2.6));
      op(S.p1, seg(t, 1.4, 2.2));
    }

    if (a2 > 0.002) {
      S.s2cards.forEach(function (cg, i) {
        op(cg, seg(t, 8.4 + i * 0.65, 9.0 + i * 0.65));
      });
      op(S.p2, seg(t, 10.6, 11.4));
    }

    if (a3 > 0.002) {
      op(S.s3p1, seg(t, 16.4, 17.2));
      op(S.s3p2, seg(t, 17.8, 18.6));
      op(S.s3p3, seg(t, 19.2, 20.0));
      op(S.p3, seg(t, 17.4, 18.2));
    }

    if (a4 > 0.002) {
      S.s4bars.forEach(function (b) {
        var t0 = 24.4 + b.gi * 0.9 + b.bi * 0.25;
        var k = seg(t, t0, t0 + 0.7);
        var w = (vx(b.val) - S4X0) * k;
        b.rect.setAttribute('width', Math.max(0, w).toFixed(1));
        op(b.txt, seg(t, t0 + 0.45, t0 + 0.8));
      });
      op(S.p4, seg(t, 27.6, 28.4));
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
