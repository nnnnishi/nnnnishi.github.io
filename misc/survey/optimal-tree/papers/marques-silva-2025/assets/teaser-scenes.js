// =====================================================================
// teaser-scenes.js — J. Marques-Silva, A. Ignatiev,
// Efficient & Correct Predictive Equivalence for Decision Trees
// (arXiv:2509.17774, 2025), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Predictive equivalence on the paper's running example (Figure 1 trees, 模式図).
// Scene 2: QM pipeline of McTavish et al. and the growth of |BCF_1(T)| (Table 1).
// Scene 3: Algorithm 5 — path-pair consistency grid for T1 vs T2 (running example).
// Scene 4: Running times on Theorem 1 trees, log scale (Tables 1 and 2).
// Scene 5: Takeaway badges + title card.
// Colours: orange = QM method / minimum DNF of McTavish et al. and its cost;
//          blue   = the paper's polynomial-time path-consistency algorithms.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg, ease = H.ease;

  var CAPTIONS = [
    { ja: '形が違ってもすべての入力に同じ予測を返す「予測等価」な木が、ラショモン集合には多く含まれる。', en: '' },
    { ja: 'McTavish らの QM 法は素項をすべて列挙するので、<span class="A">最悪の木では 45 ノードでも 15 万秒で終わらない</span>。', en: '' },
    { ja: '提案法は<span class="B">予測の違う経路の組を同時に満たせるか</span>だけを調べ、どの組も満たせなければ等価と判定する。', en: '' },
    { ja: '同じ構成の大きな木で、<span class="B">提案法は 1,203 ノードの木の等価判定を 3.7 秒</span>で終えた。', en: '' },
    { ja: '最小 DNF を作らずに、予測等価の判定、欠測のある入力の予測、説明を木の大きさの多項式時間で求められる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;
  function sub(s) { return '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }
  function sup(s) { return '<tspan baseline-shift="super" font-size="11">' + s + '</tspan>'; }

  // a small depth-2 tree: root feature, left internal feature, leaves [ll, lr, r]
  function miniTree(g, cx, top, rootF, leftF, ll, lr, rr) {
    var rx = cx + 28, ry = top + 22, ix = cx - 28, iy = top + 92, ly = top + 160;
    [[rx, ry, ix, iy], [rx, ry, cx + 80, iy], [ix, iy, cx - 62, ly], [ix, iy, cx + 6, ly]].forEach(function (l) {
      el('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: C.muted, 'stroke-width': 1.6 }, g);
    });
    el('circle', { cx: rx, cy: ry, r: 21, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.6 }, g);
    t2(g, rx, ry + 6, '<tspan ' + MI + '>x</tspan>' + sub(rootF), '', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    el('circle', { cx: ix, cy: iy, r: 21, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.6 }, g);
    t2(g, ix, iy + 6, '<tspan ' + MI + '>x</tspan>' + sub(leftF), '', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    [[cx + 80, iy, rr], [cx - 62, ly, ll], [cx + 6, ly, lr]].forEach(function (l) {
      el('rect', { x: l[0] - 17, y: l[1] - 15, width: 34, height: 30, rx: 5, fill: C.panel, stroke: C.ink }, g);
      t2(g, l[0], l[1] + 6, String(l[2]), '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    });
    t2(g, (rx + ix) / 2 - 10, (ry + iy) / 2, '0', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g, (rx + cx + 80) / 2 + 10, (ry + iy) / 2, '1', '', { 'font-size': 14, fill: C.muted });
    t2(g, (ix + cx - 62) / 2 - 10, (iy + ly) / 2, '0', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g, (ix + cx + 6) / 2 + 10, (iy + ly) / 2, '1', '', { 'font-size': 14, fill: C.muted });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: predictive equivalence on the running example =====
    var g1 = S.g[0];
    t2(g1, 60, 84, '論文の例題の 3 本の決定木（二値の特徴量 x₁, x₂）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var specs = [
      { cx: 140, name: 'T₁', rootF: '1', leftF: '2', ll: 0, lr: 1, rr: 1, f: 'クラス 1 ⇔ x₁ ∨ x₂' },
      { cx: 330, name: 'T₂', rootF: '2', leftF: '1', ll: 0, lr: 1, rr: 1, f: 'クラス 1 ⇔ x₁ ∨ x₂' },
      { cx: 520, name: 'T₃', rootF: '2', leftF: '1', ll: 1, lr: 0, rr: 1, f: 'クラス 1 ⇔ x₂ ∨ ¬x₁' }
    ];
    S.s1trees = specs.map(function (s) {
      var g = el('g', {}, g1);
      t2(g, s.cx, 130, s.name, '', { 'font-size': 18, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      miniTree(g, s.cx, 150, s.rootF, s.leftF, s.ll, s.lr, s.rr);
      t2(g, s.cx, 356, s.f, '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.s1eq = el('g', {}, g1);
    el('rect', { x: 60, y: 392, width: 360, height: 56, rx: 10, fill: '#F2F4F7', stroke: C.ink, 'stroke-width': 1.4 }, S.s1eq);
    t2(S.s1eq, 240, 427, 'T₁ と T₂ は予測等価（形は違う）', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 436, y: 392, width: 168, height: 56, rx: 10, fill: '#FFFFFF', stroke: C.gray, 'stroke-width': 1.4 }, S.s1eq);
    t2(S.s1eq, 520, 427, 'T₃ は等価でない', '', { 'font-size': 16, 'font-weight': 650, fill: C.muted, 'text-anchor': 'middle' });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '予測等価な木', '', { 'font-size': 19, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 182, 'すべての入力で予測が', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 210, '一致する 2 本の木。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 262, 'ラショモン集合にはこうした', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 288, '木が多く含まれ、特徴量の', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 314, '重要度の推定を歪める。', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 518, '論文の Figure 1 の木を解説者が描き直した模式図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: QM pipeline and |BCF_1(T)| growth (Table 1) =====
    var g2 = S.g[1];
    var steps = ['木の経路の項', '素項をすべて列挙', '集合被覆', '最小 DNF を比較'];
    S.s2steps = steps.map(function (s, i) {
      var g = el('g', {}, g2);
      var x = 60 + i * 140;
      el('rect', { x: x, y: 64, width: 124, height: 40, rx: 8, fill: i === 1 ? C.a : '#FCEBDF', stroke: C.a, 'stroke-width': 1.4 }, g);
      t2(g, x + 62, 90, s, '', { 'font-size': 14, 'font-weight': 650, fill: i === 1 ? '#FFFFFF' : C.a, 'text-anchor': 'middle' });
      if (i < 3) el('polygon', { points: (x + 127) + ',80 ' + (x + 137) + ',84 ' + (x + 127) + ',88', fill: C.a }, g);
      return g;
    });
    t2(g2, 60, 146, 'Theorem 1 の木のクラス 1 の素項の数 |BCF' + sub('1') + '(T)|（論文の Table 1）', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var data = [
      { r: 3, n: 21, b: 22, q: '0.13 秒' }, { r: 4, n: 27, b: 46, q: '0.57 秒' }, { r: 5, n: 33, b: 94, q: '39.6 秒' },
      { r: 6, n: 39, b: 190, q: '2,789 秒' }, { r: 7, n: 45, b: 382, q: '打ち切り' }, { r: 8, n: 51, b: 766, q: '' }, { r: 9, n: 57, b: 1534, q: '' }
    ];
    var base = 436, hmax = 230;
    S.s2bars = data.map(function (d, i) {
      var x = 76 + i * 74, h = hmax * d.b / 1534;
      el('rect', { x: x, y: base - hmax, width: 54, height: hmax, fill: '#FBF3EE' }, g2);
      var bar = el('rect', { x: x, y: base, width: 54, height: 0, fill: C.a }, g2);
      var lbl = t2(g2, x + 27, base - h - 8, d.b.toLocaleString('en-US'), '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      t2(g2, x + 27, base + 22, 'r = ' + d.r, '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      t2(g2, x + 27, base + 42, d.n + ' ノード', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return { bar: bar, lbl: lbl, h: h, t0: 9.6 + i * 0.4 };
    });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 150, 'SymPy の QM 法の時間', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    data.slice(0, 5).forEach(function (d, i) {
      t2(p2, PX, 184 + i * 26, 'r = ' + d.r + '：' + d.q, '', { 'font-size': 15, fill: i === 4 ? C.a : C.ink, 'font-weight': i === 4 ? 700 : 400 });
    });
    el('rect', { x: PX, y: 330, width: 270, height: 100, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, p2);
    t2(p2, PX + 18, 376, '> 150,000 秒', '', { 'font-size': 30, 'font-weight': 700, fill: C.a });
    t2(p2, PX + 18, 410, '45 ノードの木で打ち切り', '', { 'font-size': 15, fill: C.ink });
    t2(g2, 940, 518, '論文の Table 1 の値から作図（r = 8, 9 は SymPy の値なし）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Algorithm 5 — path-pair grid, T1 vs T2 =====
    var g3 = S.g[2];
    t2(g3, 60, 84, 'Algorithm 5：予測の違う経路の組が両立するかを調べる（T₁ と T₂）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var colH = ['x₂=0, x₁=0 → 0', 'x₂=0, x₁=1 → 1', 'x₂=1 → 1'];
    var rowH = ['x₁=0, x₂=0 → 0', 'x₁=0, x₂=1 → 1', 'x₁=1 → 1'];
    // cells: s = same class, d = different class and disjoint (here every differing pair is disjoint)
    var cells = [['s', 'd', 'd'], ['d', 's', 's'], ['d', 's', 's']];
    var X0 = 60, W0 = 170, CW = 124, Y0 = 108, HH = 56, RH = 66;
    el('rect', { x: X0, y: Y0, width: W0, height: HH, fill: '#FFFFFF' }, g3);
    t2(g3, X0 + 12, Y0 + 24, '行 T₁ ／ 列 T₂', '', { 'font-size': 14, fill: C.muted });
    colH.forEach(function (h, k) {
      var x = X0 + W0 + k * CW;
      el('rect', { x: x, y: Y0, width: CW, height: HH, fill: C.panel, stroke: C.hair }, g3);
      t2(g3, x + CW / 2, Y0 + 24, 'P' + sub(String(k + 1)), '', { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      t2(g3, x + CW / 2, Y0 + 45, h, '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.s3cells = [];
    rowH.forEach(function (h, i) {
      var y = Y0 + HH + i * RH;
      el('rect', { x: X0, y: y, width: W0, height: RH, fill: C.panel, stroke: C.hair }, g3);
      t2(g3, X0 + 12, y + 28, 'P' + sub(String(i + 1)), '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
      t2(g3, X0 + 12, y + 52, h, '', { 'font-size': 14, fill: C.ink });
      cells[i].forEach(function (c, k) {
        var x = X0 + W0 + k * CW;
        el('rect', { x: x, y: y, width: CW, height: RH, fill: '#FFFFFF', stroke: C.hair }, g3);
        var g = el('g', {}, g3);
        if (c === 's') t2(g, x + CW / 2, y + 40, '— 予測が同じ', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
        else {
          el('rect', { x: x + 6, y: y + 8, width: CW - 12, height: RH - 16, rx: 6, fill: C.bsoft }, g);
          t2(g, x + CW / 2, y + 40, '両立しない', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
        }
        S.s3cells.push({ g: g, t0: 17.0 + (i * 3 + k) * 0.32 });
      });
    });
    S.s3verdict = el('g', {}, g3);
    el('rect', { x: 60, y: 392, width: 542, height: 60, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, S.s3verdict);
    t2(S.s3verdict, 331, 429, 'どの組も両立しない → T₁ と T₂ は予測等価', '', { 'font-size': 18, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 134, '経路の組を見るだけ', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 174, '予測の違う 2 本の経路が', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 200, '同じ点を通れば、その点で', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 226, '予測が食い違う（反例）。', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 276, 'T₃ と比べると x₁=1, x₂=0 などで', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 300, '両立する組が見つかる。', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 350, '計算量', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    t2(p3, PX, 378, 'O(|T₁|·|T₂|·min(|T₁|, |T₂|))', '', { 'font-size': 15, fill: C.b });
    t2(g3, 940, 518, '模式図（論文 4.2 節の Algorithm 5 を例題に当てたもの）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: running times, log scale (Tables 1 and 2) =====
    var g4 = S.g[3];
    t2(g4, 60, 84, 'Theorem 1 の木での計算時間（秒、対数目盛）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var AX = 250, DEC = 58; // 1 s at AX, 58 px per decade (1 s ... 10^6 s)
    var rows = [
      { name: 'SymPy の QM 法', sub: '45 ノード（r = 7）', v: 150000, txt: '> 150,000', col: C.a },
      { name: '素項の列挙', sub: '57 ノード（r = 9）', v: 64458.55, txt: '64,458.55', col: C.a },
      { name: '提案法の等価判定', sub: '1,203 ノード（r = 200）', v: 3.7, txt: '3.7', col: C.b },
      { name: '提案法の等価判定', sub: '3,003 ノード（r = 500）', v: 57.1, txt: '57.1', col: C.b },
      { name: '提案法の等価判定', sub: '6,003 ノード（r = 1000）', v: 469.0, txt: '469.0', col: C.b }
    ];
    S.s4bars = rows.map(function (r, i) {
      var y = 112 + i * 62;
      t2(g4, AX - 12, y + 18, r.name, '', { 'font-size': 15, 'font-weight': 650, fill: r.col, 'text-anchor': 'end' });
      t2(g4, AX - 12, y + 38, r.sub, '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      var w = DEC * Math.log(r.v) / Math.LN10;
      var bar = el('rect', { x: AX, y: y + 6, width: 0, height: 32, rx: 5, fill: r.col }, g4);
      var lbl = t2(g4, AX + w + 8, y + 28, r.txt, '', { 'font-size': 15, 'font-weight': 700, fill: r.col });
      return { bar: bar, lbl: lbl, w: w, t0: 24.6 + i * 0.5 };
    });
    el('line', { x1: AX, y1: 422, x2: AX + DEC * 6, y2: 422, stroke: C.ink, 'stroke-width': 1.2 }, g4);
    ['1', '10', '100', '10³', '10⁴', '10⁵', '10⁶'].forEach(function (s, k) {
      el('line', { x1: AX + k * DEC, y1: 422, x2: AX + k * DEC, y2: 428, stroke: C.ink, 'stroke-width': 1.2 }, g4);
      t2(g4, AX + k * DEC, 446, s, '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 112, width: 270, height: 132, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 18, 142, '1,203 ノード・401 特徴量', '', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    t2(p4, PX + 18, 184, '等価判定 3.7 秒', '', { 'font-size': 28, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 18, 222, '素項は 2' + sup('200') + ' 個以上ある木', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 290, 'WAXp かどうかの判定は 0.005 秒、', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 316, 'AXp を 1 つ求めるのに 1.71 秒', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 342, '（r = 200、Python での実装）。', '', { 'font-size': 15, fill: C.muted });
    t2(g4, 940, 518, '論文の Table 1・Table 2 の値から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { x: 60, w: 266, t1: 'QM 法の弱点', t2: '素項が指数個になりうる' },
      { x: 347, w: 266, t1: '経路の組の整合性検査', t2: '予測等価を多項式時間で' },
      { x: 634, w: 266, t1: '欠測のある入力と説明', t2: '同じ考え方で多項式時間' }
    ];
    badges.forEach(function (b, i) {
      var col = i === 0 ? C.a : C.b;
      el('rect', { x: b.x, y: 44, width: b.w, height: 68, rx: 12, fill: i === 0 ? '#FCEBDF' : C.bsoft }, g5);
      t2(g5, b.x + b.w / 2, 72, b.t1, '', { 'font-size': 14, fill: col, 'text-anchor': 'middle' });
      t2(g5, b.x + b.w / 2, 98, b.t2, '', { 'font-size': 16, 'font-weight': 700, fill: col, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV:2509.17774 · 2025';
    el('text', { x: 480, y: 218, 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Efficient & Correct Predictive Equivalence';
    el('text', { x: 480, y: 256, 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'for Decision Trees';
    t2(g5, 480, 302, '決定木の予測等価を効率よく正しく判定する', '', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 356, 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Joao Marques-Silva（ICREA & University of Lleida）, Alexey Ignatiev（Monash University）';
    el('text', { x: 480, y: 404, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2509.17774';
    t2(g5, 480, 466, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // Scene 1
    S.s1trees.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.6 + i * 0.8, 1.3 + i * 0.8)); });
    S.s1eq.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.p1.setAttribute('opacity', seg(t, 2.6, 3.4));
    // Scene 2
    S.s2steps.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.4 + i * 0.3, 8.9 + i * 0.3)); });
    S.s2bars.forEach(function (b) {
      var p = ease(seg(t, b.t0, b.t0 + 0.6));
      b.bar.setAttribute('height', b.h * p);
      b.bar.setAttribute('y', 436 - b.h * p);
      b.lbl.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    // Scene 3
    S.s3cells.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.4)); });
    S.s3verdict.setAttribute('opacity', seg(t, 20.2, 20.9));
    S.p3.setAttribute('opacity', seg(t, 17.4, 18.2));
    // Scene 4
    S.s4bars.forEach(function (b) {
      var p = ease(seg(t, b.t0, b.t0 + 0.7));
      b.bar.setAttribute('width', b.w * p);
      b.lbl.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29.5 });
})();
