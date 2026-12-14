// =====================================================================
// teaser-scenes.js — A. Singh, T. Joachims, Fairness of Exposure in Rankings
// (KDD 2018, arXiv:1802.07281), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Job-seeker example — a 0.03 gap in relevance becomes a 0.32 gap in exposure (Figure 1 labels).
// Scene 2: A probabilistic ranking is a doubly stochastic matrix P; utility u^T P v and fairness f^T P g = h are linear (schematic).
// Scene 3: Birkhoff-von Neumann decomposition: P = mixture of deterministic rankings, sample one per query (schematic).
// Scene 4: DCG and unfairness ratios for the three constraints on the job-seeker example (Figures 3, 5, 7).
// Scene 5: Takeaway badges + title card.
// Colours: orange = PRP (one deterministic ranking by relevance);
//          blue   = fair probabilistic ranking (LP + BvN).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg, mix = H.mix;

  var CAPTIONS = [
    { ja: '関連度の順に並べると、関連度の差はわずか 0.03 でも、<span class="A">平均の露出は 0.71 と 0.39 に分かれる</span>。', en: '' },
    { ja: '確率的なランキングを二重確率行列 P で表すと、<span class="B">期待効用も公平性の制約も P について線形</span>になり、線形計画で解ける。', en: '' },
    { ja: '解 P は Birkhoff-von Neumann 分解で<span class="B">決定的なランキングの混合</span>に直し、確率に従って1つを表示する。', en: '' },
    { ja: '応募者の例では、<span class="B">DCG を 0.4% ほど下げるだけで、不公平の比 DTR・DIR が 1 になった</span>。', en: '' },
    { ja: '公平性を1つに決めず、露出の配分に関する線形の制約として書ける枠組みを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var GRAY = '#94A3B8';
  var GSOFT = '#F2F4F7';
  function sup(s) { return '<tspan baseline-shift="super" font-size="11">' + s + '</tspan>'; }

  // permutation matrix drawing helper: perm[i] = position of document i
  function matrix(parent, x, y, cs, vals, col) {
    var cells = [];
    for (var i = 0; i < 6; i++) {
      for (var j = 0; j < 6; j++) {
        cells.push(el('rect', { x: x + j * cs + 1, y: y + i * cs + 1, width: cs - 2, height: cs - 2, rx: 2, fill: mix('#F2F4F7', col, vals[i][j]) }, parent));
      }
    }
    return cells;
  }
  function permMat(perm) {
    var m = [];
    for (var i = 0; i < 6; i++) { m.push([0, 0, 0, 0, 0, 0]); m[i][perm[i]] = 1; }
    return m;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: job seekers =====
    var g1 = S.g[0];
    t2(g1, 60, 74, '6 人の応募者を関連度の順に並べる', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rel = ['0.81', '0.80', '0.79', '0.78', '0.77', '0.76'];
    var vpos = [1, 0.631, 0.5, 0.431, 0.387, 0.356];
    S.s1bars = [];
    t2(g1, 80, 112, '順位', '', { 'font-size': 14, fill: C.muted });
    t2(g1, 150, 112, '応募者（関連度）', '', { 'font-size': 14, fill: C.muted });
    t2(g1, 330, 112, '露出（位置の重み）', '', { 'font-size': 14, fill: C.muted });
    for (var i = 0; i < 6; i++) {
      var y = 130 + i * 48, male = i < 3, col = male ? C.a : GRAY;
      t2(g1, 90, y + 26, String(i + 1), '', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      el('circle', { cx: 160, cy: y + 20, r: 14, fill: male ? C.a : '#FFFFFF', stroke: col, 'stroke-width': 2 }, g1);
      t2(g1, 186, y + 26, (male ? '男性 ' : '女性 ') + rel[i], '', { 'font-size': 15, fill: C.ink });
      el('rect', { x: 330, y: y + 6, width: 240, height: 28, rx: 4, fill: GSOFT }, g1);
      var b = el('rect', { x: 330, y: y + 6, width: 0, height: 28, rx: 4, fill: col }, g1);
      S.s1bars.push({ b: b, w: 240 * vpos[i] });
    }
    t2(g1, 330, 440, '位置の重み 1/log(1+j)（DCG と同じ）', '', { 'font-size': 13.5, fill: C.muted });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '組ごとの平均', '', { 'font-size': 19, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 180, '関連度', '', { 'font-size': 15, 'font-weight': 650, fill: C.muted });
    t2(p1, PX, 208, '男性 0.81　女性 0.78', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 236, '差 0.03', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 290, '露出', '', { 'font-size': 15, 'font-weight': 650, fill: C.muted });
    t2(p1, PX, 318, '男性 0.71　女性 0.39', '', { 'font-size': 16, fill: C.a });
    t2(p1, PX, 346, '差 0.32', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 398, '小さな優位が、勝者がほぼ', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 424, 'すべてをとる配分に変わる', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 518, '論文 図1 の注記の値から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: doubly stochastic matrix + LP =====
    var g2 = S.g[1];
    t2(g2, 60, 74, '文書 i が順位 j に置かれる確率 P[i, j] の行列', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var cs = 40, mx = 110, my = 110;
    S.s2cells = [];
    // the same mixture as scene 3: 0.5 x ranking 1 + 0.5 x ranking 2 (schematic, doubly stochastic)
    var F1 = permMat([0, 2, 4, 1, 3, 5]), F2 = permMat([1, 0, 3, 2, 5, 4]);
    var fair = F1.map(function (row, i2) { return row.map(function (v, j2) { return 0.5 * v + 0.5 * F2[i2][j2]; }); });
    for (var a = 0; a < 6; a++) {
      for (var b2 = 0; b2 < 6; b2++) {
        var r = el('rect', { x: mx + b2 * cs + 1, y: my + a * cs + 1, width: cs - 2, height: cs - 2, rx: 3, fill: GSOFT }, g2);
        S.s2cells.push({ r: r, p0: a === b2 ? 1 : 0, p1: fair[a][b2] });
      }
    }
    t2(g2, mx + 3 * cs, my - 10, '順位 j →', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g2, mx - 14, my + 3 * cs + 5, '文書 i', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.s2lblA = t2(g2, mx, my + 6 * cs + 26, 'PRP：関連度順の 1 つのランキング', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.a });
    S.s2lblB = t2(g2, mx, my + 6 * cs + 26, '公平な確率的ランキング（模式）', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    t2(g2, mx, my + 6 * cs + 50, '各行・各列の和は 1（二重確率行列）', '', { 'font-size': 14, fill: C.muted });
    var p2 = S.p2 = el('g', {}, g2);
    el('rect', { x: 420, y: 112, width: 480, height: 230, rx: 14, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.8 }, p2);
    t2(p2, 444, 148, '線形計画', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p2, 444, 192, '最大化　u' + sup('T') + ' P v（期待 DCG）', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    t2(p2, 444, 232, '制約　P は二重確率行列', '', { 'font-size': 17, fill: C.ink });
    t2(p2, 444, 272, '　　　f' + sup('T') + ' P g = h（公平性）', '', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    t2(p2, 444, 316, 'f に組の所属や関連度、g に位置の重みを入れる', '', { 'font-size': 14.5, fill: C.muted });
    S.s2note = el('g', {}, g2);
    t2(S.s2note, 420, 392, '露出 = Σ' + '<tspan baseline-shift="sub" font-size="11">j</tspan>' + ' P[i, j] v' + '<tspan baseline-shift="sub" font-size="11">j</tspan>' + '　も P について線形', '', { 'font-size': 16, fill: C.ink });
    t2(S.s2note, 420, 422, '制約がなければ解は PRP のランキングに戻る', '', { 'font-size': 15, fill: C.muted });
    t2(g2, 940, 518, '模式図（論文 3.2〜3.3 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: BvN decomposition =====
    var g3 = S.g[2];
    t2(g3, 60, 74, 'P を決定的なランキングの混合に分解する（Birkhoff-von Neumann）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var cs3 = 26;
    var A1 = permMat([0, 2, 4, 1, 3, 5]), A2 = permMat([1, 0, 3, 2, 5, 4]);
    var Pm = []; for (var q = 0; q < 6; q++) { Pm.push([]); for (var w = 0; w < 6; w++) Pm[q].push(0.5 * A1[q][w] + 0.5 * A2[q][w]); }
    matrix(g3, 70, 120, cs3, Pm, C.b);
    t2(g3, 70 + 3 * cs3, 300, 'P', '', { 'font-size': 18, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(g3, 250, 206, '=', '', { 'font-size': 30, fill: C.ink, 'text-anchor': 'middle' });
    S.s3a = el('g', {}, g3);
    t2(S.s3a, 282, 206, '0.5 ×', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    matrix(S.s3a, 340, 120, cs3, A1, C.ink);
    t2(S.s3a, 340 + 3 * cs3, 300, 'ランキング 1', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    S.s3b = el('g', {}, g3);
    t2(S.s3b, 522, 206, '+ 0.5 ×', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    matrix(S.s3b, 596, 120, cs3, A2, C.ink);
    t2(S.s3b, 596 + 3 * cs3, 300, 'ランキング 2', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    S.s3pick = el('rect', { x: 334, y: 114, width: 6 * cs3 + 12, height: 6 * cs3 + 12, rx: 8, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    S.s3box = el('g', {}, g3);
    el('rect', { x: 60, y: 340, width: 840, height: 120, rx: 14, fill: '#16202E' }, S.s3box);
    t2(S.s3box, 88, 376, '毎回、重み θ の確率で 1 つのランキングを選んで表示する', '', { 'font-size': 17, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s3box, 88, 408, '分解は高々 (N−1)' + sup('2') + '+1 個の置換行列で済み、多項式時間で計算できる', '', { 'font-size': 15, fill: '#CBD5E1' });
    t2(S.s3box, 88, 438, '表示されるランキングは、公平性の制約を期待値の意味で満たす', '', { 'font-size': 15, fill: '#CBD5E1' });
    t2(g3, 940, 518, '模式図（論文 3.4 節。0.5 ずつの重みは 図3 の人口統計的パリティの例）', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: results =====
    var g4 = S.g[3];
    t2(g4, 60, 74, '応募者の例：制約ごとの DCG と不公平の比（論文 図3・5・7）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [
      { n: '制約なし（PRP）', v: 3.8193, r: 'DTR 1.75 / DIR 1.82', col: C.a },
      { n: '人口統計的パリティ', v: 3.8031, r: '平均の露出が等しい', col: C.b },
      { n: '異なる扱い', v: 3.8044, r: 'DTR 1.00', col: C.b },
      { n: '異なる影響', v: 3.8025, r: 'DIR 1.00', col: C.b }
    ];
    var x0 = 260, lo = 3.78, hi = 3.83, W = 360;
    S.s4bars = [];
    rows.forEach(function (rw, k) {
      var y = 118 + k * 74;
      t2(g4, x0 - 14, y + 26, rw.n, '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: x0, y: y + 6, width: W, height: 30, rx: 4, fill: GSOFT }, g4);
      var bar = el('rect', { x: x0, y: y + 6, width: 0, height: 30, rx: 4, fill: rw.col }, g4);
      var lbl = t2(g4, x0 + W + 12, y + 27, rw.v.toFixed(4) + '　' + rw.r, '', { 'font-size': 14.5, 'font-weight': 650, fill: rw.col });
      S.s4bars.push({ bar: bar, lbl: lbl, w: W * (rw.v - lo) / (hi - lo), k: k });
    });
    t2(g4, x0, 428, '横軸は DCG 3.78〜3.83 の範囲を拡大している', '', { 'font-size': 13.5, fill: C.muted });
    S.s4note = el('g', {}, g4);
    t2(S.s4note, 60, 472, 'ニュースのデータ（25 件）でも、DCG 5.2027 が 5.1360〜5.1983 に下がるだけで比は 1 になった', '', { 'font-size': 15, fill: C.ink });
    t2(g4, 940, 518, '論文 図3〜8 の見出しの値から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 66, col: C.a, soft: '#FCEBDF', title: '露出は順位でほぼ決まる', desc: '関連度順だと、関連度の差 0.03 が平均の露出の差 0.32 になる。' },
      { y: 150, col: C.b, soft: '#E7EEFC', title: '公平なランキングは線形計画で解ける', desc: '二重確率行列 P の上で u^T P v を最大化し、f^T P g = h の制約を加える。' },
      { y: 234, col: C.b, soft: '#E7EEFC', title: '3 つの公平性を同じ形で書ける', desc: '人口統計的パリティ、異なる扱い、異なる影響。BvN 分解で標本化する。' }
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
    t2(S.s5card, 88, 364, 'KDD 2018 · arXiv:1802.07281', '', { 'font-size': 14.5, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 406, 'Fairness of Exposure in Rankings', '', { 'font-size': 24, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 446, 'Ashudeep Singh, Thorsten Joachims', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 474, 'https://doi.org/10.1145/3219819.3220088', '', { 'font-size': 14, fill: '#94A3B8' });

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
      S.s1bars.forEach(function (it, i) {
        var st = 0.8 + i * 0.4;
        it.b.setAttribute('width', (it.w * seg(t, st, st + 0.6)).toFixed(1));
      });
      S.p1.setAttribute('opacity', seg(t, 3.6, 4.4).toFixed(3));
    }

    if (a2 > 0.002) {
      var k = seg(t, 11.0, 12.6);
      S.s2cells.forEach(function (c) {
        var p = c.p0 + (c.p1 - c.p0) * k;
        c.r.setAttribute('fill', mix('#F2F4F7', k < 0.5 ? C.a : C.b, p));
      });
      S.s2lblA.setAttribute('opacity', (1 - seg(t, 10.8, 11.4)).toFixed(3));
      S.s2lblB.setAttribute('opacity', seg(t, 12.2, 12.8).toFixed(3));
      S.p2.setAttribute('opacity', seg(t, 8.8, 9.6).toFixed(3));
      S.s2note.setAttribute('opacity', seg(t, 13.0, 13.8).toFixed(3));
    }

    if (a3 > 0.002) {
      S.s3a.setAttribute('opacity', seg(t, 17.0, 17.8).toFixed(3));
      S.s3b.setAttribute('opacity', seg(t, 17.8, 18.6).toFixed(3));
      var flip = Math.floor(Math.max(0, t - 19.6) / 1.1) % 2;
      S.s3pick.setAttribute('x', flip ? 590 : 334);
      S.s3pick.setAttribute('opacity', seg(t, 19.4, 19.8).toFixed(3));
      S.s3box.setAttribute('opacity', seg(t, 20.0, 20.8).toFixed(3));
    }

    if (a4 > 0.002) {
      S.s4bars.forEach(function (it) {
        var st = 24.6 + it.k * 0.6;
        it.bar.setAttribute('width', (it.w * seg(t, st, st + 0.7)).toFixed(1));
        it.lbl.setAttribute('opacity', seg(t, st + 0.5, st + 0.9).toFixed(3));
      });
      S.s4note.setAttribute('opacity', seg(t, 28.4, 29.2).toFixed(3));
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
