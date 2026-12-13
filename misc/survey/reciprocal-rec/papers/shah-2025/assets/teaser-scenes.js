// =====================================================================
// teaser-scenes.js — V. Shah, B. L. Ferguson, J. R. Marden,
// Trial-and-Error Learning in Decentralized Matching Markets
// (IEEE CDC 2025, arXiv:2411.02377), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Centralized assignment vs a decentralized market with unknown preferences (模式図, paper Fig. 1).
// Scene 2: PTL — a content proposer experiments, becomes hopeful, and switches (模式図, toy utilities).
// Scene 3: Resistance — unstable matchings leave with 1 experiment, stable ones need 2 (Claims 1.2-1.3).
// Scene 4: ATL* — acceptors accept with prob. eps^G / eps^F and select the acceptor-optimal matching
//          (Theorem 2; 2x2 example market by the explainer).
// Scene 5: Takeaway badges + title card.
// Colours: orange = instability (blocking pairs, experiments that leave unstable matchings);
//          blue   = stable matchings and the acceptor-optimal stable matching.
// No numerical results exist in the paper; every scene is a schematic.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg, mix = H.mix;

  var CAPTIONS = [
    { ja: '中央の調整役も選好の知識もない市場で、参加者は自分の観測だけを頼りに申し込みと受け入れを繰り返す。', en: '' },
    { ja: '提案者はときどき<span class="A">別の相手を試し</span>、同じ高い効用が再び出たら、その相手に乗り換える。', en: '' },
    { ja: '<span class="A">不安定なマッチングは試行1回で抜け出せる</span>が、<span class="B">安定マッチングを抜けるには2回分の試行が要る</span>。', en: '' },
    { ja: '受け手が受け入れの確率を変えると、<span class="B">受け手に最適な安定マッチング</span>だけが残る。', en: '' },
    { ja: '選好を知らず調整役もいなくても、単純な試行錯誤の方策で安定マッチングに収束する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 655;
  var GRAY = '#94A3B8';
  function sup(s) { return '<tspan baseline-shift="super" font-size="12">' + s + '</tspan>'; }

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
  function panel(parent, title, col, lines) {
    var g = el('g', {}, parent);
    t2(g, PX, 140, title, '', { 'font-size': 19, 'font-weight': 700, fill: col });
    lines.forEach(function (l) {
      t2(g, PX, l[0], l[1], '', { 'font-size': 16, fill: l[2] || C.ink });
    });
    return g;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: centralized vs decentralized (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 74, '中央の調整役がいない二面マッチング市場', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 92, width: 540, height: 330, rx: 14, fill: '#F8F9FB', stroke: C.hair }, g1);
    t2(g1, 140, 126, '提案者', '', { 'font-size': 16, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    t2(g1, 520, 126, '受け手', '', { 'font-size': 16, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    var ys1 = [180, 260, 340];
    ys1.forEach(function (y, i) {
      el('circle', { cx: 140, cy: y, r: 20, fill: C.ink }, g1);
      t2(g1, 140, y + 5, 'P' + (i + 1), '', { 'font-size': 14, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
      el('circle', { cx: 520, cy: y, r: 20, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 2 }, g1);
      t2(g1, 520, y + 5, 'A' + (i + 1), '', { 'font-size': 14, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.s1hub = el('g', {}, g1);
    el('rect', { x: 265, y: 230, width: 130, height: 60, rx: 12, fill: C.ink }, S.s1hub);
    t2(S.s1hub, 330, 266, '調整役', '', { 'font-size': 17, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    S.s1x = el('g', {}, g1);
    el('line', { x1: 255, y1: 222, x2: 405, y2: 298, stroke: C.a, 'stroke-width': 4 }, S.s1x);
    el('line', { x1: 405, y1: 222, x2: 255, y2: 298, stroke: C.a, 'stroke-width': 4 }, S.s1x);
    S.s1p = el('g', {}, g1);
    arrow(S.s1p, 162, 178, 498, 258, C.ink, 2.2);
    arrow(S.s1p, 162, 260, 498, 184, C.ink, 2.2);
    arrow(S.s1p, 162, 340, 498, 266, GRAY, 2, '6 5');
    S.s1q = el('g', {}, g1);
    t2(S.s1q, 520, 216, '?', '', { 'font-size': 18, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s1q, 140, 216, '?', '', { 'font-size': 18, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s1q, 330, 400, '申し込み → 受け入れ → 組んでから効用が分かる', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.s1note = el('g', {}, g1);
    el('rect', { x: 60, y: 436, width: 540, height: 58, rx: 12, fill: '#16202E' }, S.s1note);
    t2(S.s1note, 330, 472, '目標：ブロッキングペアのない安定マッチング', '', { 'font-size': 16, 'font-weight': 650, fill: '#FFFFFF', 'text-anchor': 'middle' });
    S.p1 = panel(g1, '分散型で選好が未知', C.ink, [
      [182, '誰も自分の選好を知らない。'],
      [210, '他人の行動も効用も見えない。'],
      [258, '使えるのは自分の過去の'],
      [286, '行動と効用だけ'],
      [314, '（完全に非結合な方策）。'],
      [362, '例：MTurk の働き手と雇い主', C.muted]
    ]);
    t2(g1, 940, 518, '模式図（論文 1・2 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: PTL trial and error (schematic, toy utilities) =====
    var g2 = S.g[1];
    t2(g2, 60, 74, '提案者 P1 の試行錯誤（数値は解説者の例）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 92, width: 540, height: 330, rx: 14, fill: '#F8F9FB', stroke: C.hair }, g2);
    el('circle', { cx: 150, cy: 250, r: 24, fill: C.ink }, g2);
    t2(g2, 150, 256, 'P1', '', { 'font-size': 16, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    var ys2 = [160, 250, 340], us = ['0.7', '0.4', '0.2'];
    ys2.forEach(function (y, i) {
      el('circle', { cx: 500, cy: y, r: 22, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 2 }, g2);
      t2(g2, 500, y + 5, 'A' + (i + 1), '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      t2(g2, 534, y + 5, 'u = ' + us[i], '', { 'font-size': 14, fill: C.muted });
    });
    S.s2base = el('g', {}, g2);
    arrow(S.s2base, 176, 250, 476, 250, C.ink, 2.6);
    t2(S.s2base, 320, 240, '基準の相手', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.s2try = el('g', {}, g2);
    arrow(S.s2try, 172, 236, 478, 166, C.a, 2.6, '7 5');
    t2(S.s2try, 300, 186, '確率 ε で試す', '', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.s2new = el('g', {}, g2);
    arrow(S.s2new, 172, 236, 478, 166, C.b, 3);
    t2(S.s2new, 300, 186, '新しい基準', '', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    // mood badges
    var moods = [['満足 C', C.ink], ['期待 H', C.a], ['満足 C', C.b]];
    S.s2m = moods.map(function (m) {
      var g = el('g', {}, g2);
      el('rect', { x: 92, y: 290, width: 116, height: 36, rx: 18, fill: '#FFFFFF', stroke: m[1], 'stroke-width': 2 }, g);
      t2(g, 150, 314, m[0], '', { 'font-size': 15, 'font-weight': 700, fill: m[1], 'text-anchor': 'middle' });
      return g;
    });
    var steps = [
      '1. 満足：ふだんは基準の A2 に申し込む（u = 0.4）',
      '2. 確率 ε で A1 を試し、u = 0.7 > 0.4 → 期待',
      '3. もう一度 A1 で 0.7 → A1 を基準にして満足'
    ];
    S.s2s = steps.map(function (s, i) {
      return t2(g2, 84, 380 + i * 0, s, '', { 'font-size': 15, fill: C.ink });
    });
    S.p2 = panel(g2, '気分で動く単純な規則', C.ink, [
      [182, '満足と不満のときだけ'],
      [210, '低い確率 ε で試行する。'],
      [258, '良い効用が再現すれば', C.b],
      [286, 'その相手に乗り換える。', C.b],
      [334, '基準の相手で効用が下がれば'],
      [362, '警戒、下がったままなら不満。'],
      [410, '受け手（ATL）は確率を使わない', C.muted]
    ]);
    t2(g2, 940, 518, '模式図（論文 Algorithm 1a・1b）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: resistance (schematic) =====
    var g3 = S.g[2];
    t2(g3, 60, 74, '状態の間を移る「抵抗」：起きる確率が ε の何乗か', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var bx = [60, 186, 312];
    S.s3u = bx.map(function (x, i) {
      var g = el('g', {}, g3);
      el('rect', { x: x, y: 220, width: 96, height: 70, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g);
      t2(g, x + 48, 250, '不安定', '', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      t2(g, x + 48, 274, 'ブロッキング', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.s3st = el('g', {}, g3);
    el('rect', { x: 450, y: 210, width: 150, height: 90, rx: 14, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 2.6 }, S.s3st);
    t2(S.s3st, 525, 250, '安定', '', { 'font-size': 18, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s3st, 525, 276, 'マッチング', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.s3e = [[158, 184], [284, 310], [410, 448]].map(function (p) {
      var g = el('g', {}, g3);
      arrow(g, p[0], 255, p[1], 255, C.a, 2.6);
      t2(g, (p[0] + p[1]) / 2, 242, '1', '', { 'font-size': 17, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      return g;
    });
    S.s3out = el('g', {}, g3);
    el('path', { d: 'M525,208 C525,120 365,120 360,214', fill: 'none', stroke: C.b, 'stroke-width': 2.6, 'stroke-dasharray': '7 5' }, S.s3out);
    el('polygon', { points: '360,218 354,204 366,204', fill: C.b }, S.s3out);
    t2(S.s3out, 444, 124, '2 以上', '', { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    S.s3box = el('g', {}, g3);
    el('rect', { x: 60, y: 340, width: 540, height: 120, rx: 14, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.5 }, S.s3box);
    t2(S.s3box, 190, 392, 'ε', '', { 'font-size': 40, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle', 'font-style': 'italic' });
    t2(S.s3box, 190, 434, '不安定から出る', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3box, 330, 400, '対', '', { 'font-size': 20, fill: C.muted, 'text-anchor': 'middle' });
    t2(S.s3box, 470, 392, '<tspan font-style="italic">ε</tspan>' + sup('2'), '', { 'font-size': 40, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s3box, 470, 434, '安定から出る', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.p3 = panel(g3, 'ε → 0 で安定に留まる', C.b, [
      [182, '不安定なら、ブロッキング', C.a],
      [210, 'ペアの1人の試行で抜ける。', C.a],
      [258, '安定なら、1人の試行は', C.b],
      [286, '抵抗 0 で元に戻される。', C.b],
      [334, '最小の重みの木の根は'],
      [362, '安定マッチングだけ'],
      [390, '（Theorem 1）。']
    ]);
    t2(g3, 940, 518, '模式図（論文の付録 B、Claim 1.2〜1.4）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: ATL* selects the acceptor-optimal matching (2x2 example) =====
    var g4 = S.g[3];
    t2(g4, 60, 74, '安定マッチングが2つある市場の例（解説者の例）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    t2(g4, 60, 110, 'P1：A1 ≻ A2　P2：A2 ≻ A1', '', { 'font-size': 15, fill: C.ink });
    t2(g4, 330, 110, 'A1：P2 ≻ P1　A2：P1 ≻ P2', '', { 'font-size': 15, fill: C.ink });
    function mini(x, title, pairs) {
      var g = el('g', {}, g4);
      var box = el('rect', { x: x, y: 136, width: 250, height: 236, rx: 14, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 2 }, g);
      t2(g, x + 125, 166, title, '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      [0, 1].forEach(function (i) {
        var y = 220 + i * 90;
        el('circle', { cx: x + 50, cy: y, r: 20, fill: C.ink }, g);
        t2(g, x + 50, y + 5, 'P' + (i + 1), '', { 'font-size': 14, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
        el('circle', { cx: x + 200, cy: y, r: 20, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 2 }, g);
        t2(g, x + 200, y + 5, 'A' + (i + 1), '', { 'font-size': 14, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      });
      var lines = el('g', {}, g);
      pairs.forEach(function (p) {
        el('line', { x1: x + 72, y1: 220 + p[0] * 90, x2: x + 178, y2: 220 + p[1] * 90, stroke: C.ink, 'stroke-width': 3 }, lines);
      });
      return { g: g, box: box, lines: lines };
    }
    S.s4l = mini(60, '提案者に最適', [[0, 0], [1, 1]]);
    S.s4r = mini(350, '受け手に最適 μ*', [[0, 1], [1, 0]]);
    S.s4tag = el('g', {}, g4);
    el('rect', { x: 60, y: 392, width: 540, height: 100, rx: 14, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 2 }, S.s4tag);
    t2(S.s4tag, 330, 428, '受け入れの確率：相手あり ε' + sup('G') + '、相手なし ε' + sup('F'), '', { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s4tag, 330, 464, '0 < G < 0.5 < F < 1、どちらも効用について減少', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.p4 = panel(g4, '受け手の側からの誘導', C.b, [
      [182, '提案者は PTL のまま。'],
      [230, '受け手は ATL* で'],
      [258, '良い申し込みを少し'],
      [286, '受け入れやすくする。'],
      [334, '抵抗が最小の動きは', C.b],
      [362, '受け手の最善応答になり、', C.b],
      [390, 'μ* だけが残る（Theorem 2）。', C.b]
    ]);
    t2(g4, 940, 518, '模式図（論文 4 節・付録 C）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 66, col: C.b, soft: '#E7EEFC', title: '選好を知らず調整役もいなくても安定へ', desc: '自分の行動と効用だけを使う PTL・ATL で、確率 1 − δ より高く安定マッチングにいる（Theorem 1）。' },
      { y: 150, col: C.a, soft: '#FCEBDF', title: '抜け出すコストは 1 対 2', desc: '不安定は試行1回（ε）で抜け、安定を抜けるには ε² の出来事が要る（付録の Claim 1.2・1.3）。' },
      { y: 234, col: C.b, soft: '#E7EEFC', title: '受け手が方策を変えれば受け手最適へ', desc: '提案者が PTL なら、受け手は ATL* で受け手に最適な安定マッチング μ* に導ける（Theorem 2）。' }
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
    t2(S.s5card, 88, 364, 'IEEE CDC 2025 · arXiv:2411.02377', '', { 'font-size': 14.5, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 404, 'Trial-and-Error Learning in Decentralized Matching Markets', '', { 'font-size': 22, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 442, 'Vade Shah, Bryce L. Ferguson, Jason R. Marden', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 470, 'https://arxiv.org/abs/2411.02377', '', { 'font-size': 14, fill: '#94A3B8' });

    return S;
  }

  function render(S, t) {
    var a1 = seg(t, 0.0, 0.5) * (1 - seg(t, 7.6, 8.0));
    var a2 = seg(t, 8.0, 8.5) * (1 - seg(t, 15.6, 16.0));
    var a3 = seg(t, 16.0, 16.5) * (1 - seg(t, 23.6, 24.0));
    var a4 = seg(t, 24.0, 24.5) * (1 - seg(t, 31.6, 32.0));
    var a5 = seg(t, 32.0, 32.5) * (1 - seg(t, 39.6, 40.0));
    [a1, a2, a3, a4, a5].forEach(function (v, i) {
      S.g[i].setAttribute('opacity', v.toFixed(3));
      S.g[i].style.display = v > 0.002 ? '' : 'none';
    });

    // Scene 1
    if (a1 > 0.002) {
      var gone = 1 - seg(t, 2.8, 3.4);
      S.s1hub.setAttribute('opacity', gone.toFixed(3));
      S.s1x.setAttribute('opacity', (seg(t, 1.6, 2.4) * gone).toFixed(3));
      S.s1p.setAttribute('opacity', seg(t, 3.4, 4.2).toFixed(3));
      S.s1q.setAttribute('opacity', seg(t, 4.2, 5.0).toFixed(3));
      S.s1note.setAttribute('opacity', seg(t, 5.2, 6.0).toFixed(3));
      S.p1.setAttribute('opacity', seg(t, 2.2, 3.0).toFixed(3));
    }

    // Scene 2
    if (a2 > 0.002) {
      var k1 = seg(t, 10.2, 10.6), k2 = seg(t, 12.6, 13.0);
      S.s2base.setAttribute('opacity', (1 - 0.7 * k2).toFixed(3));
      S.s2try.setAttribute('opacity', (k1 * (1 - k2)).toFixed(3));
      S.s2new.setAttribute('opacity', k2.toFixed(3));
      S.s2m[0].setAttribute('opacity', (1 - k1).toFixed(3));
      S.s2m[1].setAttribute('opacity', (k1 * (1 - k2)).toFixed(3));
      S.s2m[2].setAttribute('opacity', k2.toFixed(3));
      S.s2s[0].setAttribute('opacity', (seg(t, 8.4, 8.9) * (1 - k1)).toFixed(3));
      S.s2s[1].setAttribute('opacity', (k1 * (1 - k2)).toFixed(3));
      S.s2s[2].setAttribute('opacity', k2.toFixed(3));
      S.p2.setAttribute('opacity', seg(t, 9.0, 9.8).toFixed(3));
    }

    // Scene 3
    if (a3 > 0.002) {
      S.s3u.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.4 + i * 0.5, 16.9 + i * 0.5).toFixed(3)); });
      S.s3e.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17.8 + i * 0.7, 18.3 + i * 0.7).toFixed(3)); });
      S.s3st.setAttribute('opacity', seg(t, 18.4, 18.9).toFixed(3));
      S.s3out.setAttribute('opacity', seg(t, 20.2, 20.8).toFixed(3));
      S.s3box.setAttribute('opacity', seg(t, 20.8, 21.5).toFixed(3));
      S.p3.setAttribute('opacity', seg(t, 19.0, 19.8).toFixed(3));
    }

    // Scene 4
    if (a4 > 0.002) {
      var k = seg(t, 27.4, 28.4);
      S.s4l.g.setAttribute('opacity', (1 - 0.6 * k).toFixed(3));
      S.s4r.box.setAttribute('stroke', mix('#D9DEE6', C.b, k));
      S.s4r.box.setAttribute('stroke-width', (2 + 1.5 * k).toFixed(2));
      S.s4r.box.setAttribute('fill', mix('#FFFFFF', '#E7EEFC', k));
      [].forEach.call(S.s4r.lines.childNodes, function (ln) { ln.setAttribute('stroke', mix(C.ink, C.b, k)); });
      S.s4tag.setAttribute('opacity', seg(t, 25.8, 26.6).toFixed(3));
      S.p4.setAttribute('opacity', seg(t, 24.6, 25.4).toFixed(3));
    }

    // Scene 5
    if (a5 > 0.002) {
      S.s5b.forEach(function (bg, i) { bg.setAttribute('opacity', seg(t, 32.4 + i * 0.6, 33.0 + i * 0.6).toFixed(3)); });
      S.s5card.setAttribute('opacity', seg(t, 34.4, 35.2).toFixed(3));
    }
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 37
  });
})();
