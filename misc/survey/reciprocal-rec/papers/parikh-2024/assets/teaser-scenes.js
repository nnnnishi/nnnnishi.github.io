// =====================================================================
// teaser-scenes.js — S. Parikh, S. Basu, A. Ghosh, A. Sankararaman,
// Competing Bandits in Decentralized Contextual Matching Markets
// (arXiv:2411.11794, v2), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Decentralized market — agents propose, an arm accepts only its favourite (模式図).
// Scene 2: Why environments need distinct top-N rankings — the paper's Table 1 example (模式図).
// Scene 3: ETP-GS — round-robin exploration shrinks the confidence intervals until the top-N ranking
//          separates; the ranking is stored per environment (模式図).
// Scene 4: Theorem 3 bound (independent of K) and the paper's δ example (δ = 0.1, computed from the formulas).
// Scene 5: Takeaway badges + title card.
// Colours: orange = collisions, restarting Gale-Shapley, the small uniform gap Δmin;
//          blue   = linear contextual structure, stored rankings, ETP-GS / IETP-GS, larger gaps.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg, mix = H.mix;

  var CAPTIONS = [
    { ja: '分散型の市場では、同じ腕に申し込んだエージェントのうち<span class="A">腕が最も好む1人だけが受け入れられ、残りは報酬 0</span> になる。', en: '' },
    { ja: '環境が交互に現れても順位が変わらないエージェントは、<span class="A">いつまでもマッチしない</span>ことがある。そこで環境ごとに上位 N 個の順位が異なると仮定する。', en: '' },
    { ja: 'ETP-GS は<span class="B">巡回探索で信頼区間を縮め、上位 N 個の順位が定まったら環境ごとに覚えて</span>ゲール・シャプレーの手順を進める。', en: '' },
    { ja: '後悔は <span class="B">log T に比例し腕の数 K によらない</span>。IETP-GS は一様な最小ギャップより大きなギャップで抑える。', en: '' },
    { ja: '線形の文脈と環境の照合で、分散型のマッチング市場の学習を大きな市場に広げた理論の論文である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 655;
  var GRAY = '#94A3B8';
  function sup(s) { return '<tspan baseline-shift="super" font-size="11">' + s + '</tspan>'; }
  function sub(s) { return '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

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
  function node(parent, x, y, label, col, square) {
    var g = el('g', {}, parent);
    if (square) el('rect', { x: x - 20, y: y - 20, width: 40, height: 40, rx: 8, fill: '#FFFFFF', stroke: col, 'stroke-width': 1.8 }, g);
    else el('circle', { cx: x, cy: y, r: 20, fill: '#FFFFFF', stroke: col, 'stroke-width': 1.8 }, g);
    t2(g, x, y + 6, label, '', { 'font-size': 16, 'font-weight': 700, fill: col, 'text-anchor': 'middle' });
    return g;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: decentralized market (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 74, '各エージェントが自分で腕を選んで申し込む', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 92, width: 540, height: 318, rx: 14, fill: '#F8F9FB', stroke: C.hair }, g1);
    t2(g1, 160, 124, 'エージェント', '', { 'font-size': 15, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    t2(g1, 480, 124, '腕', '', { 'font-size': 15, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    var py = [180, 270, 360], ay = [160, 230, 300, 370];
    py.forEach(function (y, i) { node(g1, 160, y, 'p' + (i + 1), C.ink, false); });
    ay.forEach(function (y, i) { node(g1, 480, y, 'a' + (i + 1), C.ink, true); });
    S.s1p1 = arrow(g1, 182, 178, 458, 232, C.ink, 2.4);
    S.s1p2 = arrow(g1, 182, 268, 458, 236, C.a, 2.4, '7 5');
    S.s1p3 = arrow(g1, 182, 362, 458, 370, C.ink, 2.4);
    S.s1ok = el('g', {}, g1);
    el('rect', { x: 512, y: 214, width: 80, height: 32, rx: 16, fill: C.ink }, S.s1ok);
    t2(S.s1ok, 552, 236, 'p1 を採用', '', { 'font-size': 14, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    S.s1ng = el('g', {}, g1);
    el('rect', { x: 236, y: 280, width: 160, height: 34, rx: 17, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, S.s1ng);
    t2(S.s1ng, 316, 303, 'p2 は拒否・報酬 0', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s1rw = el('g', {}, g1);
    el('rect', { x: 60, y: 424, width: 540, height: 70, rx: 12, fill: '#16202E' }, S.s1rw);
    t2(S.s1rw, 330, 452, '報酬 = 〈 特徴ベクトル x' + sub('ij') + '(t), 未知の θ' + sub('i') + ' 〉 + 雑音', '', { 'font-size': 16, 'font-weight': 650, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s1rw, 330, 478, 'θ' + sub('i') + ' は腕に共通。学べばすべての腕を順位づけられる', '', { 'font-size': 14.5, fill: '#CBD5E1', 'text-anchor': 'middle' });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '分散型のマッチング市場', '', { 'font-size': 19, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 182, 'N 人のエージェントと', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 210, 'K ≥ N 本の腕。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 252, '腕は申し込んだ中で', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 280, '最も好む 1 人を受け入れる。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 322, '選好はラウンドごとの', '', { 'font-size': 16, fill: C.muted });
    t2(p1, PX, 350, '潜在的な環境で変わる。', '', { 'font-size': 16, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1・2 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Table 1 example (schematic) =====
    var g2 = S.g[1];
    t2(g2, 60, 74, '2 つの環境が交互に現れる例（論文 Table 1）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    // preference table
    el('rect', { x: 60, y: 92, width: 540, height: 112, rx: 12, fill: '#F8F9FB', stroke: C.hair }, g2);
    t2(g2, 280, 120, 'e₁', '', { 'font-size': 15, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    t2(g2, 470, 120, 'e₂', '', { 'font-size': 15, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    t2(g2, 90, 156, 'p₁ の順位', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    t2(g2, 280, 156, 'a₁ ≻ a₂', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    t2(g2, 470, 156, 'a₂ ≻ a₁', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    t2(g2, 90, 188, 'p₂ の順位', '', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    t2(g2, 280, 188, 'a₁ ≻ a₂', '', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    t2(g2, 470, 188, 'a₁ ≻ a₂（同じ）', '', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    // timeline
    t2(g2, 60, 238, 'ラウンドごとの結果（どちらの腕も p₁ を好む）', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s2cells = [];
    for (var k = 0; k < 6; k++) {
      var cg = el('g', {}, g2), x = 60 + k * 92;
      el('rect', { x: x, y: 252, width: 84, height: 128, rx: 10, fill: '#FFFFFF', stroke: C.hair }, cg);
      t2(cg, x + 42, 276, k % 2 ? 'e₂' : 'e₁', '', { 'font-size': 15, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
      t2(cg, x + 42, 312, 'p₁ ✓ ' + (k % 2 ? 'a₂' : 'a₁'), '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      t2(cg, x + 42, 352, 'p₂ ✕', '', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      S.s2cells.push(cg);
    }
    S.s2box = el('g', {}, g2);
    el('rect', { x: 60, y: 404, width: 540, height: 90, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2box);
    t2(S.s2box, 330, 440, 'p₂ はいつまでもマッチしない', '', { 'font-size': 22, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s2box, 330, 472, '環境が潜在的だと劣線形の後悔は得られない', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, 'Assumption 1', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 182, '異なる環境では、', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 210, 'どのエージェントも', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 238, '上位 N 個の順位が違う。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 286, '順位を見れば、', '', { 'font-size': 16, fill: C.muted });
    t2(p2, PX, 314, '今の環境を見分けられる。', '', { 'font-size': 16, fill: C.muted });
    t2(g2, 940, 518, '模式図（論文 2.2 節・Table 1）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: ETP-GS (schematic) =====
    var g3 = S.g[2];
    t2(g3, 60, 74, '巡回探索で θ̂ を推定し、信頼区間を縮める（N = 2 の例）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 92, width: 540, height: 262, rx: 14, fill: '#F8F9FB', stroke: C.hair }, g3);
    var means = [0.86, 0.64, 0.42, 0.30, 0.16];
    S.s3arms = [];
    var gy0 = 120, gh = 200;
    means.forEach(function (m, i) {
      var x = 130 + i * 98;
      var g = el('g', {}, g3);
      var iv = el('rect', { x: x - 9, y: 0, width: 18, height: 0, rx: 4, fill: C.gray, opacity: 0.85 }, g);
      el('line', { x1: x - 16, y1: gy0 + gh * (1 - m), x2: x + 16, y2: gy0 + gh * (1 - m), stroke: C.ink, 'stroke-width': 2.4 }, g);
      t2(g, x, 344, 'a' + (i + 1), '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      S.s3arms.push({ iv: iv, m: m, top: i < 2 });
    });
    S.s3gy0 = gy0; S.s3gh = gh;
    S.s3lbl = el('g', {}, g3);
    t2(S.s3lbl, 590, 112, '横線＝真の平均、帯＝UCB〜LCB', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.s3phase = t2(g3, 330, 382, '', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.s3phaseT = S.s3phase.querySelector('text');
    S.s3mem = el('g', {}, g3);
    el('rect', { x: 60, y: 400, width: 540, height: 94, rx: 14, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 2 }, S.s3mem);
    t2(S.s3mem, 84, 430, '上位 2 本の順位が確定 → 記憶 D に環境ごとに保存', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s3mem, 84, 462, 'D[e₁] = (s, σ = a₁ ≻ a₂)　D[e₂] = (s, σ = …)', '', { 'font-size': 15, fill: C.ink });
    t2(S.s3mem, 84, 484, 's：その環境のゲール・シャプレーで次に申し込む番号', '', { 'font-size': 14, fill: C.muted });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, 'ETP-GS', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 182, '腕 ((i+t) mod K)+1 を選ぶ', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 210, '巡回探索なので衝突しない。', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 252, '1 人でも順位が未確定なら', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 280, '全員で長さ 2' + sup('l') + ' の探索を追加。', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 322, '順位が記憶と一致すれば', '', { 'font-size': 16, fill: C.muted });
    t2(p3, PX, 350, 'その環境の GS を続きから。', '', { 'font-size': 16, fill: C.muted });
    t2(g3, 940, 518, '模式図（論文 3 節・Algorithm 1）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Theorem 3 + δ example =====
    var g4 = S.g[3];
    t2(g4, 60, 74, 'ETP-GS の後悔の上界（Theorem 3）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s4eq = el('g', {}, g4);
    el('rect', { x: 60, y: 92, width: 540, height: 120, rx: 14, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 2 }, S.s4eq);
    t2(S.s4eq, 330, 140, 'E[R' + sub('T') + '] ≤ 64d' + sup('2') + 'L' + sup('2') + ' log T / (κΔ' + sub('min') + sup('2') + ') + EN' + sup('2') + ' + (Ndπ' + sup('2') + '/3) μ' + sub('i,max'), '', { 'font-size': 19, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s4eq, 330, 176, '第 1 項：探索　第 2 項：GS の収束　第 3 項：悪い事象', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(S.s4eq, 330, 200, '腕の数 K は入らない。主要項は E にもよらない', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    t2(g4, 60, 250, '論文の例で δ = 0.1 とした場合の 1/Δ²（式から計算）', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    var bx0 = 220, bw = 330;
    var lg = function (v) { return Math.log10(v) / 2; }; // 1 .. 100 on 0..1
    S.s4bars = [];
    [{ lab: '1/Δmin²', v: 100, txt: '100', col: C.a, y: 270, note: 'Δmin = δ = 0.1' },
     { lab: '1/Δminrank²', v: 1.5625, txt: '約 1.56', col: C.b, y: 340, note: 'Δminrank = 1 − 2δ = 0.8' }].forEach(function (b) {
      t2(g4, 60, b.y + 22, b.lab, '', { 'font-size': 15, 'font-weight': 700, fill: b.col });
      t2(g4, 60, b.y + 44, b.note, '', { 'font-size': 13.5, fill: C.muted });
      el('rect', { x: bx0, y: b.y, width: bw, height: 34, rx: 5, fill: '#F2F4F7' }, g4);
      var bar = el('rect', { x: bx0, y: b.y, width: 0, height: 34, rx: 5, fill: b.col }, g4);
      var lbl = t2(g4, bx0 + Math.max(4, bw * lg(b.v)) + 8, b.y + 23, b.txt, '', { 'font-size': 15, 'font-weight': 700, fill: b.col });
      S.s4bars.push({ bar: bar, w: Math.max(4, bw * lg(b.v)), lbl: lbl });
    });
    t2(g4, bx0, 412, '1', '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, bx0 + bw / 2, 412, '10', '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, bx0 + bw, 412, '100（対数目盛）', '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    S.s4note = el('g', {}, g4);
    t2(S.s4note, 60, 452, '一様なギャップの解析は O(log T / δ' + sup('2') + ')、', '', { 'font-size': 15, fill: C.ink });
    t2(S.s4note, 60, 478, 'IETP-GS の解析は O(log T / (1 − 2δ)' + sup('2') + ')（論文 4.1.3 節）', '', { 'font-size': 15, fill: C.ink });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 140, '理論の結果', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 182, 'log T と 1/Δ' + sup('2') + ' の次数は', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX, 210, '既存の下界と一致する。', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX, 252, 'IETP-GS は Δmin の代わりに', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX, 280, 'Δminrank と報酬ギャップ', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX, 308, '周期 P' + sub('e') + '(Δ) で抑える', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX, 336, '（Theorem 5）。', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX, 384, '数値実験は載っていない。', '', { 'font-size': 16, fill: C.muted });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 66, col: C.a, soft: '#FCEBDF', title: '衝突と環境の変化が学習を難しくする', desc: '腕は 1 人だけ受け入れる。環境が変わると、選好も安定マッチングも変わる。' },
      { y: 150, col: C.b, soft: '#E7EEFC', title: '上位 N 個の順位を環境ごとに覚えて照合', desc: 'ETP-GS は巡回探索で順位を確定し、同じ環境ではゲール・シャプレーを続きから進める。' },
      { y: 234, col: C.b, soft: '#E7EEFC', title: '腕の数によらない対数オーダーの後悔', desc: 'Theorem 3・5。IETP-GS は一様な最小ギャップより大きなギャップで済む。' }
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
    t2(S.s5card, 88, 364, 'arXiv:2411.11794 · 2024', '', { 'font-size': 14.5, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 400, 'Competing Bandits in Decentralized', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 428, 'Contextual Matching Markets', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 458, 'Satush Parikh, Soumya Basu, Avishek Ghosh, Abishek Sankararaman', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 482, 'https://arxiv.org/abs/2411.11794', '', { 'font-size': 14, fill: '#94A3B8' });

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
      S.s1p1.setAttribute('opacity', seg(t, 0.8, 1.6).toFixed(3));
      S.s1p3.setAttribute('opacity', seg(t, 0.8, 1.6).toFixed(3));
      S.s1p2.setAttribute('opacity', seg(t, 1.4, 2.2).toFixed(3));
      S.s1ok.setAttribute('opacity', seg(t, 2.8, 3.4).toFixed(3));
      S.s1ng.setAttribute('opacity', seg(t, 3.4, 4.0).toFixed(3));
      S.s1rw.setAttribute('opacity', seg(t, 4.6, 5.4).toFixed(3));
      S.p1.setAttribute('opacity', seg(t, 1.8, 2.6).toFixed(3));
    }

    if (a2 > 0.002) {
      S.s2cells.forEach(function (c, k) { var st = 8.8 + k * 0.6; c.setAttribute('opacity', seg(t, st, st + 0.4).toFixed(3)); });
      S.s2box.setAttribute('opacity', seg(t, 12.6, 13.4).toFixed(3));
      S.p2.setAttribute('opacity', seg(t, 13.2, 14.0).toFixed(3));
    }

    if (a3 > 0.002) {
      var k = seg(t, 16.8, 20.6);
      var w = 0.42 * (1 - k) + 0.07 * k;   // half-width of the band (schematic)
      var sep = k > 0.9;
      S.s3arms.forEach(function (a) {
        var hi = Math.min(1, a.m + w), lo = Math.max(0, a.m - w);
        a.iv.setAttribute('y', (S.s3gy0 + S.s3gh * (1 - hi)).toFixed(1));
        a.iv.setAttribute('height', (S.s3gh * (hi - lo)).toFixed(1));
        a.iv.setAttribute('fill', a.top ? mix(C.gray, C.b, seg(t, 20.6, 21.2)) : C.gray);
      });
      var ph = ['探索フェーズ：長さ 1', '探索フェーズ：長さ 2', '探索フェーズ：長さ 4', '探索フェーズ：長さ 8'];
      var idx = Math.min(3, Math.floor(k * 4));
      S.s3phaseT.textContent = sep ? '信頼区間が重ならなくなった' : ph[idx];
      S.s3phaseT.setAttribute('fill', sep ? C.b : C.ink);
      S.s3mem.setAttribute('opacity', seg(t, 21.0, 21.8).toFixed(3));
      S.p3.setAttribute('opacity', seg(t, 16.6, 17.4).toFixed(3));
    }

    if (a4 > 0.002) {
      S.s4eq.setAttribute('opacity', seg(t, 24.4, 25.2).toFixed(3));
      S.s4bars.forEach(function (it, i) {
        var st = 26.4 + i * 1.0;
        it.bar.setAttribute('width', (it.w * seg(t, st, st + 0.8)).toFixed(1));
        it.lbl.setAttribute('opacity', seg(t, st + 0.6, st + 1.0).toFixed(3));
      });
      S.s4note.setAttribute('opacity', seg(t, 28.8, 29.6).toFixed(3));
      S.p4.setAttribute('opacity', seg(t, 25.2, 26.0).toFixed(3));
    }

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
