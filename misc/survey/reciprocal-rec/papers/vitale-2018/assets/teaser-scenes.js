// =====================================================================
// teaser-scenes.js — F. Vitale, N. Parotsidis, C. Gentile,
// Online Reciprocal Recommendation with Theoretical Performance Guarantees
// (NeurIPS 2018, arXiv:1806.01182), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: The reciprocal protocol — a match needs both directions, revealed at different logins (模式図).
// Scene 2: Without structure, any algorithm finds O(TM/n^2) matches; OOMM attains it (Theorems 1-2, 模式図).
// Scene 3: SMILE — cluster users by the feedback they receive, recommend mutually liked cluster pairs (模式図).
// Scene 4: Area under the curve on the three real-world datasets (Table 2) + theory recap.
// Scene 5: Takeaway badges + title card.
// Colours: orange = structure-blind random reciprocation (OOMM / UROMM), the general limit;
//          blue   = cluster model, SMILE / I-SMILE.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg, mix = H.mix;

  var CAPTIONS = [
    { ja: '相互推薦では、薦めた相手も「好き」と返したときだけマッチが成立し、両方向の反応は別々のログインで届く。', en: '' },
    { ja: '好みに構造がなければ、どの方法でも見つかるマッチは<span class="A">反応を見ずに無作為に相互確認するのと同じ Θ(TM/n²) 程度</span>にとどまる。', en: '' },
    { ja: 'SMILE は<span class="B">受け取る反応で利用者をクラスタに分け、互いに好むクラスタの組だけを推薦する</span>。', en: '' },
    { ja: 'チェコのデートサイトの実データ3つすべてで、<span class="B">I-SMILE の曲線下面積が無作為の基準手法2つを上回った</span>。', en: '' },
    { ja: '受け取る反応のクラスタ構造を使えば、全員の好みを知る推薦者と定数倍の差で同じ数のマッチを見つけられる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 655;
  var GRAY = '#94A3B8';
  function sup(s) { return '<tspan baseline-shift="super" font-size="11">' + s + '</tspan>'; }
  function sub(s) { return '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  // arrow helper: line from (x1,y1) to (x2,y2) with a filled head at the end
  function arrow(parent, x1, y1, x2, y2, col, w, dash) {
    var g = el('g', {}, parent);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
    var bx = x2 - ux * 12, by = y2 - uy * 12;
    var a = { x1: x1, y1: y1, x2: bx, y2: by, stroke: col, 'stroke-width': w };
    if (dash) a['stroke-dasharray'] = dash;
    el('line', a, g);
    var px = -uy * 6, py = ux * 6;
    el('polygon', { points: x2 + ',' + y2 + ' ' + (bx + px) + ',' + (by + py) + ' ' + (bx - px) + ',' + (by - py), fill: col }, g);
    return g;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: protocol (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 74, '1 ラウンドに両側から 1 人ずつ無作為にログインする', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 92, width: 540, height: 300, rx: 14, fill: '#F8F9FB', stroke: C.hair }, g1);
    t2(g1, 170, 126, 'B 側', '', { 'font-size': 16, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    t2(g1, 490, 126, 'G 側', '', { 'font-size': 16, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    var ys = [165, 225, 285, 345];
    S.s1B = []; S.s1G = [];
    ys.forEach(function (y, i) {
      S.s1B.push(el('circle', { cx: 170, cy: y, r: 18, fill: '#FFFFFF', stroke: GRAY, 'stroke-width': 1.6 }, g1));
      S.s1G.push(el('circle', { cx: 490, cy: y, r: 18, fill: '#FFFFFF', stroke: GRAY, 'stroke-width': 1.6 }, g1));
    });
    t2(g1, 140, 230, 'Bob', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'end' });
    t2(g1, 520, 170, 'Geena', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    // Bob -> Geena (round t1), Geena -> Bob (round t2)
    S.s1e1 = el('g', {}, g1);
    arrow(S.s1e1, 190, 218, 470, 162, C.ink, 2.4);
    t2(S.s1e1, 330, 172, 't₁：Bob が「好き」', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.s1e2 = el('g', {}, g1);
    arrow(S.s1e2, 470, 176, 190, 232, C.ink, 2.4);
    t2(S.s1e2, 330, 238, 't₂：Geena も「好き」', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.s1match = el('g', {}, g1);
    el('rect', { x: 255, y: 300, width: 150, height: 40, rx: 20, fill: C.ink }, S.s1match);
    t2(S.s1match, 330, 326, 'マッチ成立', '', { 'font-size': 17, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    S.s1time = el('g', {}, g1);
    el('rect', { x: 60, y: 408, width: 540, height: 70, rx: 12, fill: '#16202E' }, S.s1time);
    t2(S.s1time, 330, 436, '各ラウンド：ログインした人に相手を 1 人薦め、反応を見る', '', { 'font-size': 15, 'font-weight': 650, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s1time, 330, 462, '目標：T ラウンドでできるだけ多くのマッチを見つける', '', { 'font-size': 14.5, fill: '#CBD5E1', 'text-anchor': 'middle' });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '相互推薦の難しさ', '', { 'font-size': 19, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 182, 'Bob が「好き」と答えても、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 210, 'Geena はそれを知らない。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 258, '逆向きの反応が届くのは', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 286, '相手がログインしたとき', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 314, '（平均で n ラウンド後）。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 362, '両方向が「好き」の組だけが', '', { 'font-size': 16, fill: C.muted });
    t2(p1, PX, 390, 'マッチになる。', '', { 'font-size': 16, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1・2 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: general limit (schematic) =====
    var g2 = S.g[1];
    t2(g2, 60, 74, 'マッチが無作為に散らばると、反応は次の手がかりにならない', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var N2 = 14, cs2 = 20, gx2 = 90, gy2 = 104;
    var r2 = H.rng(7);
    S.s2cells = [];
    for (var i = 0; i < N2; i++) {
      for (var j = 0; j < N2; j++) {
        var isM = r2() < 0.22, probed = r2() < 0.3;
        var x = gx2 + j * cs2, y = gy2 + i * cs2;
        el('rect', { x: x + 1, y: y + 1, width: cs2 - 2, height: cs2 - 2, rx: 3, fill: '#F2F4F7' }, g2);
        var dot = isM ? el('circle', { cx: x + cs2 / 2, cy: y + cs2 / 2, r: 4.5, fill: C.ink }, g2) : null;
        var pr = probed ? el('rect', { x: x + 1.5, y: y + 1.5, width: cs2 - 3, height: cs2 - 3, rx: 3, fill: isM ? C.a : 'none', stroke: C.a, 'stroke-width': 1.8, opacity: 0 }, g2) : null;
        S.s2cells.push({ pr: pr, order: r2() });
      }
    }
    t2(g2, gx2 + N2 * cs2 / 2, gy2 + N2 * cs2 + 22, 'G 側（n 人）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g2, gx2 - 10, gy2 + N2 * cs2 / 2 + 5, 'B 側', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    // legend
    var lg = el('g', {}, g2);
    el('circle', { cx: 404, cy: 140, r: 5, fill: C.ink }, lg);
    t2(lg, 418, 145, 'マッチ（位置は無作為）', '', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 396, y: 166, width: 16, height: 16, rx: 3, fill: 'none', stroke: C.a, 'stroke-width': 1.8 }, lg);
    t2(lg, 418, 179, '尋ねた組', '', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 396, y: 198, width: 16, height: 16, rx: 3, fill: C.a }, lg);
    t2(lg, 418, 211, '見つかったマッチ', '', { 'font-size': 14, fill: C.ink });
    t2(lg, 396, 256, '尋ねる組をどう選んでも、', '', { 'font-size': 14, fill: C.muted });
    t2(lg, 396, 280, '当たる割合は変わらない', '', { 'font-size': 14, fill: C.muted });
    t2(lg, 396, 312, '（14 × 14 の小さな例）', '', { 'font-size': 13.5, fill: C.muted });
    S.s2box = el('g', {}, g2);
    el('rect', { x: 60, y: 418, width: 540, height: 80, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2box);
    t2(S.s2box, 330, 454, 'E M' + sub('T') + '(A) = O(T M / n' + sup('2') + ')', '', { 'font-size': 24, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s2box, 330, 484, 'どのアルゴリズムでも（Theorem 1）', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, '構造がない場合の限界', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 182, '見つかるマッチは、全 n' + sup('2') + ' 組の', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 210, 'うち試せた組の割合 T/n' + sup('2'), '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 238, 'に比例するだけ。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 286, '反応を見ずに無作為に', '', { 'font-size': 16, fill: C.a });
    t2(p2, PX, 314, '相互確認する OOMM が', '', { 'font-size': 16, fill: C.a });
    t2(p2, PX, 342, 'この上限に届く（Theorem 2）。', '', { 'font-size': 16, fill: C.a });
    t2(g2, 940, 518, '模式図（論文 3 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: SMILE (schematic) =====
    var g3 = S.g[2];
    t2(g3, 60, 74, '受け取る反応が似た利用者をまとめると、マッチは塊になる', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var N3 = 12, cs3 = 24, gx3 = 90, gy3 = 112;
    var cB = [0, 1, 2, 0, 2, 1, 1, 0, 2, 0, 1, 2], cG = [2, 0, 1, 1, 0, 2, 0, 2, 1, 0, 1, 2];
    var LB = [[1, 0, 1], [0, 1, 1], [1, 1, 0]], LG = [[1, 0, 1], [0, 1, 0], [1, 1, 1]]; // LB[boyCl][girlCl], LG[girlCl][boyCl]
    function sortedPos(cl) {
      var idx = cl.map(function (c, k) { return k; });
      idx.sort(function (a, b) { return cl[a] - cl[b] || a - b; });
      var pos = []; idx.forEach(function (k, p) { pos[k] = p; }); return pos;
    }
    var pB = sortedPos(cB), pG = sortedPos(cG);
    S.s3cells = [];
    for (var a = 0; a < N3; a++) {
      for (var b = 0; b < N3; b++) {
        var m = LB[cB[a]][cG[b]] && LG[cG[b]][cB[a]];
        var r = el('rect', { width: cs3 - 3, height: cs3 - 3, rx: 3, fill: m ? C.ink : '#F2F4F7' }, g3);
        S.s3cells.push({ r: r, a: a, b: b, m: m });
      }
    }
    S.s3pB = pB; S.s3pG = pG; S.s3gx = gx3; S.s3gy = gy3; S.s3cs = cs3;
    S.s3lines = el('g', {}, g3);
    [4, 8].forEach(function (k) {
      el('line', { x1: gx3 + k * cs3 - 1.5, y1: gy3 - 6, x2: gx3 + k * cs3 - 1.5, y2: gy3 + N3 * cs3 + 3, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '5 3' }, S.s3lines);
      el('line', { x1: gx3 - 6, y1: gy3 + k * cs3 - 1.5, x2: gx3 + N3 * cs3 + 3, y2: gy3 + k * cs3 - 1.5, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '5 3' }, S.s3lines);
    });
    S.s3lblA = t2(g3, gx3, gy3 - 14, '並べ替え前', '', { 'font-size': 14, 'font-weight': 650, fill: C.muted });
    S.s3lblB = t2(g3, gx3, gy3 - 14, 'クラスタ順に並べ替え後', '', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    t2(g3, gx3 + N3 * cs3 / 2, gy3 + N3 * cs3 + 24, 'G 側', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g3, gx3 - 12, gy3 + N3 * cs3 / 2 + 5, 'B 側', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var lg3 = el('g', {}, g3);
    el('rect', { x: 412, y: 130, width: 16, height: 16, rx: 3, fill: C.ink }, lg3);
    t2(lg3, 436, 143, 'マッチ', '', { 'font-size': 14, fill: C.ink });
    S.s3lg2 = el('g', {}, g3);
    el('rect', { x: 412, y: 162, width: 16, height: 16, rx: 3, fill: C.b }, S.s3lg2);
    t2(S.s3lg2, 436, 175, '段階 II で薦める組', '', { 'font-size': 14, fill: C.ink });
    t2(S.s3lg2, 412, 220, '互いのクラスタの代表者を', '', { 'font-size': 14, fill: C.muted });
    t2(S.s3lg2, 412, 244, '好む組だけを選べば、', '', { 'font-size': 14, fill: C.muted });
    t2(S.s3lg2, 412, 268, '無駄な推薦が減る', '', { 'font-size': 14, fill: C.muted });
    S.s3box = el('g', {}, g3);
    el('rect', { x: 60, y: 432, width: 540, height: 64, rx: 12, fill: C.b }, S.s3box);
    t2(S.s3box, 330, 460, '代表者と符号が一致すれば同じクラスタに入れる', '', { 'font-size': 15.5, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s3box, 330, 484, '代表者には反応を n/2 件、ほかの利用者には S′ 件集める', '', { 'font-size': 14, fill: '#DBEAFE', 'text-anchor': 'middle' });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, 'SMILE の 3 段階', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 184, '段階 0', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 210, 'OOMM でマッチ数 M を推定', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 254, '段階 I', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 280, '受け取る反応で利用者を', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 306, 'クラスタに割り当てる', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 350, '段階 II', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 376, '互いに好むクラスタに', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 402, '属する組だけを推薦する', '', { 'font-size': 15.5, fill: C.ink });
    t2(g3, 940, 518, '模式図（論文 4 節・Algorithm 1）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: results (Table 2) =====
    var g4 = S.g[3];
    t2(g4, 60, 74, '実データ 3 つでのマッチ数の曲線下面積（論文 Table 2）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    [['UROMM', GRAY, 60], ['OOMM', C.a, 176], ['I-SMILE', C.b, 286]].forEach(function (L) {
      el('rect', { x: L[2], y: 92, width: 14, height: 14, rx: 2, fill: L[1] }, g4);
      t2(g4, L[2] + 20, 104, L[0], '', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink });
    });
    var rows4 = [
      { ds: 'RW-1007-1286', v: [4.69, 6.75, 9.79] },
      { ds: 'RW-1526-2564', v: [6.42, 9.55, 13.92] },
      { ds: 'RW-2265-3939', v: [8.35, 12.21, 17.36] }
    ];
    var sc4 = 300 / 18, x4 = 190;
    S.s4bars = [];
    rows4.forEach(function (r, gi) {
      var y0 = 130 + gi * 96;
      t2(g4, x4 - 10, y0 + 36, r.ds, '', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      r.v.forEach(function (v, k) {
        var col = [GRAY, C.a, C.b][k], w = v * sc4, y = y0 + k * 24;
        var bar = el('rect', { x: x4, y: y, width: 0, height: 19, rx: 3, fill: col }, g4);
        var lbl = t2(g4, x4 + w + 8, y + 15, v.toFixed(2) + 'K', '', { 'font-size': 14, 'font-weight': k === 2 ? 700 : 500, fill: k === 0 ? C.muted : col });
        S.s4bars.push({ bar: bar, lbl: lbl, w: w, gi: gi, k: k });
      });
    });
    S.s4note = t2(g4, 60, 452, '合成データ 4 つでも I-SMILE が最大（S-20-22 で 312K、OOMM は 183K）', '', { 'font-size': 14.5, fill: C.ink });
    t2(g4, 60, 478, '曲線下面積：各時点で見つかったマッチ数の和を時点数で割った値', '', { 'font-size': 14, fill: C.muted });

    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 106, width: 280, height: 112, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 134, 'Theorem 3・Corollary 1', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 166, 'M' + sub('T') + '(SMILE) = Θ(M)', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 198, 'T, M が小さすぎなければ高確率で', '', { 'font-size': 14, fill: C.ink });
    el('rect', { x: PX, y: 234, width: 280, height: 104, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 262, 'Theorem 4（下界）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 292, 'T = Ω(n(C' + sub('0') + sup('G') + '+C' + sub('0') + sup('B') + ') + M)', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    t2(p4, PX + 16, 320, 'SMILE の必要ラウンド数はほぼ一致', '', { 'font-size': 14, fill: C.muted });
    el('rect', { x: PX, y: 354, width: 280, height: 104, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 382, 'Theorem 5（計算量）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 410, '1 ラウンドの償却時間は', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX + 16, 436, 'n について劣線形', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    t2(g4, 940, 518, '論文 Table 2・3〜4 節から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 66, col: C.a, soft: '#FCEBDF', title: '構造がなければ無作為と同じ', desc: 'どの方法でも期待マッチ数は O(TM/n²)。反応を見ない OOMM がこれに届く（Theorem 1・2）。' },
      { y: 150, col: C.b, soft: '#E7EEFC', title: 'クラスタ構造があれば全知の推薦者と定数倍', desc: 'SMILE は高確率で Θ(M) 個のマッチを見つけ、必要なラウンド数も下界にほぼ一致する。' },
      { y: 234, col: C.b, soft: '#E7EEFC', title: '実データでも基準手法を上回る', desc: 'RW-2265-3939 の曲線下面積：I-SMILE 17.36K、OOMM 12.21K、UROMM 8.35K。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: b.soft, stroke: b.col, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: b.col });
      t2(bg, 82, b.y + 54, b.desc, '', { 'font-size': 15, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 330, width: 840, height: 164, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 364, 'NeurIPS 2018 · arXiv:1806.01182', '', { 'font-size': 14.5, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 400, 'Online Reciprocal Recommendation with', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 428, 'Theoretical Performance Guarantees', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 458, 'Fabio Vitale, Nikos Parotsidis, Claudio Gentile', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 482, 'https://arxiv.org/abs/1806.01182', '', { 'font-size': 14, fill: '#94A3B8' });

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
      var bob = seg(t, 0.8, 1.4) * (1 - seg(t, 3.6, 4.0));
      var gee = seg(t, 3.8, 4.4);
      S.s1B[1].setAttribute('fill', mix('#FFFFFF', '#16202E', bob));
      S.s1B[1].setAttribute('stroke', bob > 0.5 ? C.ink : GRAY);
      S.s1G[0].setAttribute('fill', mix('#FFFFFF', '#16202E', gee));
      S.s1G[0].setAttribute('stroke', gee > 0.5 ? C.ink : GRAY);
      S.s1e1.setAttribute('opacity', seg(t, 1.6, 2.4).toFixed(3));
      S.s1e2.setAttribute('opacity', seg(t, 4.4, 5.2).toFixed(3));
      S.s1match.setAttribute('opacity', seg(t, 5.4, 6.0).toFixed(3));
      S.s1time.setAttribute('opacity', seg(t, 0.6, 1.4).toFixed(3));
      S.p1.setAttribute('opacity', seg(t, 2.4, 3.2).toFixed(3));
    }

    // Scene 2
    if (a2 > 0.002) {
      S.s2cells.forEach(function (c) {
        if (!c.pr) return;
        var st = 8.8 + c.order * 3.4;
        c.pr.setAttribute('opacity', seg(t, st, st + 0.4).toFixed(3));
      });
      S.s2box.setAttribute('opacity', seg(t, 12.4, 13.2).toFixed(3));
      S.p2.setAttribute('opacity', seg(t, 10.2, 11.0).toFixed(3));
    }

    // Scene 3
    if (a3 > 0.002) {
      var k = seg(t, 17.6, 19.4);
      S.s3cells.forEach(function (c) {
        // shuffled position = original index; sorted position = cluster order
        var row = c.a + (S.s3pB[c.a] - c.a) * k;
        var col = c.b + (S.s3pG[c.b] - c.b) * k;
        c.r.setAttribute('x', (S.s3gx + col * S.s3cs).toFixed(1));
        c.r.setAttribute('y', (S.s3gy + row * S.s3cs).toFixed(1));
        if (c.m) c.r.setAttribute('fill', mix(C.ink, C.b, seg(t, 20.8, 21.8)));
      });
      S.s3lblA.setAttribute('opacity', (1 - seg(t, 17.6, 18.4)).toFixed(3));
      S.s3lblB.setAttribute('opacity', seg(t, 18.8, 19.6).toFixed(3));
      S.s3lines.setAttribute('opacity', seg(t, 19.6, 20.4).toFixed(3));
      S.s3lg2.setAttribute('opacity', seg(t, 20.8, 21.6).toFixed(3));
      S.s3box.setAttribute('opacity', seg(t, 19.8, 20.6).toFixed(3));
      S.p3.setAttribute('opacity', seg(t, 16.6, 17.4).toFixed(3));
    }

    // Scene 4
    if (a4 > 0.002) {
      S.s4bars.forEach(function (it) {
        var st = 24.6 + it.gi * 0.9 + it.k * 0.25;
        it.bar.setAttribute('width', (it.w * seg(t, st, st + 0.7)).toFixed(1));
        it.lbl.setAttribute('opacity', seg(t, st + 0.5, st + 0.9).toFixed(3));
      });
      S.s4note.setAttribute('opacity', seg(t, 28.0, 28.8).toFixed(3));
      S.p4.setAttribute('opacity', seg(t, 28.6, 29.6).toFixed(3));
    }

    // Scene 5
    if (a5 > 0.002) {
      S.s5b.forEach(function (bg, i) { bg.setAttribute('opacity', seg(t, 33.4 + i * 0.6, 34.0 + i * 0.6).toFixed(3)); });
      S.s5card.setAttribute('opacity', seg(t, 35.4, 36.2).toFixed(3));
    }
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 31
  });
})();
