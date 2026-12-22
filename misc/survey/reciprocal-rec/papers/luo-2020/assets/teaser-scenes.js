// =====================================================================
// teaser-scenes.js — L. Luo, L. Yang, J. Xin, Y. Fang, X. Zhang, X. Yang, K. Chen, Z. Zhang, K. Liu,
// RRCN: A Reinforced Random Convolutional Network based Reciprocal Recommendation Approach for Online Dating
// (arXiv 2011.12586v1, 2020; Knowledge and Information Systems 2025). Unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: preferred / repulsive attributes, the salary-occupation and children-drinking/smoking examples of Section 1 (schematic).
// Scene 2: attribute-pair table; a conventional 3x3 window slides over adjacent cells (schematic). The count
//          C(28,3)^2 = 10,732,176 is the explainer's calculation with L = 28 (the attribute count of D2).
// Scene 3: random CNN — fix a start cell, pick k-1 further rows and columns anywhere (schematic; picks are illustrative).
// Scene 4: F1 from Table 2 (D1, D2: best baseline vs RRCN) and Table 3 (D2, k = 3: CCNN, RCN mean, RRCN).
// Scene 5: title card.
// Colours: orange = existing approaches (adjacent-only convolution, baselines); blue = RRCN.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  var ASOFT = '#FCEBDF';

  var CAPTIONS = [
    { ja: '返事が来るかどうかは、相手の少数の属性で決まるのではないか。好まれる属性だけでなく、嫌われる属性もある。', en: '' },
    { ja: '属性の組をすべて並べると数が指数的に増える。<span class="A">ふつうの畳み込み</span>は並び順で隣り合う属性しか組めない。', en: '' },
    { ja: '<span class="B">RRCN は起点の成分を固定し、残りの行と列を離れた場所から選んで畳み込む</span>。選び方は強化学習で学ぶ。', en: '' },
    { ja: 'F1 は 2 つのデータとも比較手法より高く、<span class="B">選び方を学ぶ</span>と、ランダムに選ぶだけより大きく上がった。', en: '' },
    { ja: '好みと嫌悪の属性の組を、選び方を学ぶ畳み込みで捉えて、送信と返信がそろう組を予測する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 44; }
    lines.forEach(function (l) {
      if (l === null) { yy += 20; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function person(g, x, y, lab, male) {
    if (male) el('rect', { x: x - 24, y: y - 24, width: 48, height: 48, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g);
    else el('circle', { cx: x, cy: y, r: 25, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g);
    T(g, x, y + 6, lab, { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle' });
  }
  function tag(g, x, y, s, color) {
    var w = 18 + s.length * 16;
    el('rect', { x: x, y: y - 20, width: w, height: 30, rx: 15, fill: '#fff', stroke: color, 'stroke-width': 1.6 }, g);
    T(g, x + w / 2, y + 1, s, { 'font-size': 15, fill: color, 'text-anchor': 'middle' });
    return w;
  }

  // attribute-pair table: N x N cells
  var N = 8, CS = 40, GX = 150, GY = 110;
  function grid(g) {
    var cells = [];
    for (var i = 0; i < N; i++) {
      cells.push([]);
      for (var j = 0; j < N; j++) cells[i].push(el('rect', { x: GX + j * CS, y: GY + i * CS, width: CS, height: CS, fill: '#fff', stroke: C.hair }, g));
    }
    T(g, GX - 16, GY + N * CS / 2, '自分の属性', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle', transform: 'rotate(-90 ' + (GX - 16) + ' ' + (GY + N * CS / 2) + ')' });
    T(g, GX + N * CS / 2, GY - 14, '相手の属性（送った相手の平均）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    return cells;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: preferred / repulsive attributes =====
    var g1 = S.g[0];
    S.s1a = el('g', {}, g1);
    person(S.s1a, 110, 150, 'A', true);
    person(S.s1a, 470, 150, 'B', false);
    tag(S.s1a, 70, 218, '給与が高い', C.ink);
    tag(S.s1a, 410, 218, '職業', C.ink);
    el('line', { x1: 140, y1: 150, x2: 436, y2: 150, stroke: C.ink, 'stroke-width': 2.4 }, S.s1a);
    el('path', { d: 'M 436 150 l -12 -7 v 14 z', fill: C.ink }, S.s1a);
    T(S.s1a, 290, 136, '送る（好む）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1a, 290, 182, '好みの組：給与 × 職業', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });

    S.s1b = el('g', {}, g1);
    person(S.s1b, 110, 340, 'P', false);
    person(S.s1b, 470, 340, 'Q', true);
    tag(S.s1b, 50, 408, '子どもがいる', C.ink);
    tag(S.s1b, 380, 408, '飲酒・喫煙', C.ink);
    el('line', { x1: 444, y1: 340, x2: 140, y2: 340, stroke: C.muted, 'stroke-width': 2.4, 'stroke-dasharray': '7 6' }, S.s1b);
    T(S.s1b, 290, 326, 'Q から届いたが返さない', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(S.s1b, 290, 372, '嫌悪の組：子ども × 飲酒・喫煙', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.p1 = panel(g1, PX, 130, '鍵属性', C.ink, [['好まれる属性（preferred）', 16], ['嫌われる属性（repulsive）', 16], null, ['どれが鍵になるかは', 15, C.muted], ['利用者によって違う', 15, C.muted]]);
    note(g1, '模式図（例は論文 1 節による）');

    // ===== scene 2: conventional CNN on the pair table =====
    var g2 = S.g[1];
    S.c2 = grid(g2);
    S.w2 = el('rect', { x: GX, y: GY, width: 3 * CS, height: 3 * CS, fill: C.a, 'fill-opacity': 0.25, stroke: C.a, 'stroke-width': 3 }, g2);
    S.p2 = panel(g2, PX, 120, 'ふつうの CNN', C.a, [['隣り合う 3 × 3 しか組めない', 16], ['組は属性の並び順で決まる', 16], null, ['組を列挙すると（k = 3）', 15, C.muted], ['C(28, 3)² ＝ 10,732,176 通り', 18, C.a, 650]]);
    note(g2, '模式図（数は D2 の属性数 28 で解説者が計算）');

    // ===== scene 3: random CNN =====
    var g3 = S.g[2];
    S.c3 = grid(g3);
    S.band3 = el('g', {}, g3);
    S.picks = [
      { x: 1, y: 2, rows: [4, 6], cols: [0, 5], t0: 17.0 },
      { x: 5, y: 3, rows: [0, 2], cols: [6, 7], t0: 19.6 }
    ];
    S.picks.forEach(function (p) {
      p.g = el('g', {}, S.band3);
      var R = [p.x].concat(p.rows), Cc = [p.y].concat(p.cols);
      p.bands = el('g', {}, p.g);
      R.forEach(function (r) { el('rect', { x: GX, y: GY + r * CS, width: N * CS, height: CS, fill: C.bsoft, 'fill-opacity': 0.7 }, p.bands); });
      Cc.forEach(function (c) { el('rect', { x: GX + c * CS, y: GY, width: CS, height: N * CS, fill: C.bsoft, 'fill-opacity': 0.7 }, p.bands); });
      p.hit = el('g', {}, p.g);
      R.forEach(function (r) { Cc.forEach(function (c) { el('rect', { x: GX + c * CS + 4, y: GY + r * CS + 4, width: CS - 8, height: CS - 8, rx: 4, fill: C.b }, p.hit); }); });
      p.start = el('rect', { x: GX + p.y * CS, y: GY + p.x * CS, width: CS, height: CS, fill: 'none', stroke: C.ink, 'stroke-width': 4 }, p.g);
    });
    S.p3 = panel(g3, PX, 120, 'random CNN（RRCN）', C.b, [['① 起点の成分を固定する', 16], ['② 残りの 2 行と 2 列を選ぶ', 16], ['③ 交点の 9 成分を畳み込む', 16], null, ['起点をすべての成分に動かす', 15, C.muted], ['→ 位置は L² か所', 15, C.muted], ['選び方は方策ネットワークが学ぶ', 15, C.b, 650]]);
    note(g3, '模式図（選ぶ行と列は例）');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    T(g4, 70, 64, 'F1（論文 Table 2）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    T(g4, 70, 290, 'F1（D2、k = 3、論文 Table 3）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var X0 = 240, W = 560;
    function sc(v) { return v * W; }
    S.bars = [];
    var rows = [
      { y: 86, lab: 'D1　PinSage', v: 0.6920, c: C.a, t0: 25.0 },
      { y: 122, lab: 'D1　RRCN', v: 0.7779, c: C.b, t0: 25.4 },
      { y: 172, lab: 'D2　xDeepFM', v: 0.9047, c: C.a, t0: 25.9 },
      { y: 208, lab: 'D2　RRCN', v: 0.9154, c: C.b, t0: 26.3 },
      { y: 312, lab: 'ふつうの CNN', v: 0.4931, c: C.a, t0: 27.6 },
      { y: 348, lab: 'ランダム（平均）', v: 0.6889, c: C.gray, t0: 28.0 },
      { y: 384, lab: 'RRCN', v: 0.9187, c: C.b, t0: 28.4 }
    ];
    [0, 0.25, 0.5, 0.75, 1].forEach(function (v) {
      el('line', { x1: X0 + sc(v), x2: X0 + sc(v), y1: 80, y2: 238, stroke: C.hair }, g4);
      el('line', { x1: X0 + sc(v), x2: X0 + sc(v), y1: 306, y2: 414, stroke: C.hair }, g4);
      el('text', { x: X0 + sc(v), y: 436, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v.toFixed(2);
    });
    rows.forEach(function (r) {
      T(g4, X0 - 12, r.y + 20, r.lab, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: r.y, width: 0, height: 28, fill: r.c }, g4);
      var lab = el('text', { x: X0 + sc(r.v) + 8, y: r.y + 20, 'font-size': 15, 'font-weight': 650, fill: r.c === C.gray ? C.muted : r.c }, g4);
      lab.textContent = r.v.toFixed(4).replace(/^0/, '');
      S.bars.push({ rect: rect, lab: lab, w: sc(r.v), t0: r.t0 });
    });
    T(g4, 70, 470, 'ランダム（RCN）は 5 回の平均。比較手法は各データで F1 が次点のもの。', { 'font-size': 14, fill: C.muted });
    note(g4, '数値は論文 Table 2・Table 3 による');

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    var cards = [['F1（D1・D2）', '0.7779・0.9154'], ['鍵属性の組', '3 つの組で最良']];
    cards.forEach(function (c, i) {
      var cx = 480 - 330 + i * 360;
      el('rect', { x: cx, y: 40, width: 300, height: 70, rx: 12, fill: C.bsoft }, g5);
      T(g5, cx + 150, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g5, cx + 150, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 160, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV 2020 · KAIS 2025';
    ['RRCN: A Reinforced Random Convolutional Network', 'based Reciprocal Recommendation Approach', 'for Online Dating'].forEach(function (l, i) {
      el('text', { x: 480, y: 204 + i * 36, 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = l;
    });
    T(g5, 480, 320, '強化学習で選ぶランダム畳み込みネットワークによるオンラインデートの相互推薦', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    ['Linhao Luo, Liqi Yang, Ju Xin, Yixiang Fang, Xiaofeng Zhang,', 'Xiaofei Yang, Kai Chen, Zhiyuan Zhang, Kai Liu'].forEach(function (a, i) {
      el('text', { x: 480, y: 368 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = a;
    });
    el('text', { x: 480, y: 448, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2011.12586';
    T(g5, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // scene 1
    S.s1a.setAttribute('opacity', seg(t, 0.8, 1.6));
    S.s1b.setAttribute('opacity', seg(t, 2.8, 3.6));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    // scene 2: window slides over adjacent cells, row by row
    var k = H.clamp((t - 9.0) / 5.0), pos = Math.floor(k * 11.999);
    var r = Math.floor(pos / 6) * 3, c = pos % 6;
    S.w2.setAttribute('x', GX + c * CS); S.w2.setAttribute('y', GY + Math.min(r, N - 3) * CS);
    S.w2.setAttribute('opacity', seg(t, 8.6, 9.0));
    S.p2.setAttribute('opacity', seg(t, 10.0, 10.8));
    // scene 3: two picks, each: start cell, bands, hits
    S.picks.forEach(function (p, i) {
      var end = i === 0 ? S.picks[1].t0 - 0.2 : 23.4;
      var on = seg(t, p.t0, p.t0 + 0.4) * (1 - seg(t, end - 0.4, end));
      p.g.setAttribute('opacity', on);
      p.bands.setAttribute('opacity', seg(t, p.t0 + 0.6, p.t0 + 1.1));
      p.hit.setAttribute('opacity', seg(t, p.t0 + 1.3, p.t0 + 1.8));
    });
    S.p3.setAttribute('opacity', seg(t, 17.4, 18.2));
    // scene 4
    S.bars.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
