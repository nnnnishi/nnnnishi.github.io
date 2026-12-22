// =====================================================================
// teaser-scenes.js — Nguyen, McTavish, Hoffman, McCormick & Rudin, REALITrees: Rashomon Ensemble
// Active Learning for Interpretable Trees (UAI 2026, PMLR 337). Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen toy values (labelled 模式図). In scene 3 the weights
// are exp(-100 L) normalised for L = 0.100, 0.102, 0.104, 0.108, 0.110 and rounded to two decimals;
// the entropies use the natural log. Scene 4 uses the "MEDIAN (Real)" row of Table 3 of the paper
// (median runtime in seconds over 25 seeds, then the median over the 20 real datasets).
// Colours: orange = randomised committees (QBC-RF); blue = REAL (the Rashomon set as the committee).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 44; }
    lines.forEach(function (l) {
      if (l === null) { yy += 22; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }

  var CAPTIONS = [
    { ja: '従来の QBC は<span class="A">ブートストラップと特徴量の無作為な選択</span>で委員会の木を作る。', en: '' },
    { ja: '<span class="B">REAL</span> は、目的関数の値が最適値の 1 + ε 倍以内に入る木をすべて列挙して委員会にする。', en: '' },
    { ja: '目的関数の値が小さい木ほど重みを大きくし、<span class="B">重みつき投票エントロピーが最大の点</span>にラベルを付ける。', en: '' },
    { ja: '要るラベル数の比の中央値は 0.5 を下回ったが、計算時間は QBC-RF の約 10 倍になる。', en: '' },
    { ja: 'ほぼ同じくらい良い木の食い違いを、次にラベルを付ける点を選ぶ手がかりにする。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 700;

  // a small tree: root feature + two child features
  function miniTree(g, x, y, f0, f1, f2, col) {
    var t = el('g', {}, g);
    el('line', { x1: x, y1: y, x2: x - 38, y2: y + 52, stroke: col, 'stroke-width': 2 }, t);
    el('line', { x1: x, y1: y, x2: x + 38, y2: y + 52, stroke: col, 'stroke-width': 2 }, t);
    [[x, y, f0], [x - 38, y + 52, f1], [x + 38, y + 52, f2]].forEach(function (n) {
      el('circle', { cx: n[0], cy: n[1], r: 19, fill: '#fff', stroke: col, 'stroke-width': 2 }, t);
      T(t, n[0], n[1] + 5, n[2], { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    });
    return t;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: QBC-RF committee from random perturbation =====
    var g1 = S.g[0];
    var tab = el('g', {}, g1);
    for (var r = 0; r < 7; r++) for (var c = 0; c < 4; c++)
      el('rect', { x: 70 + c * 24, y: 150 + r * 24, width: 22, height: 22, fill: r === 0 ? C.panel : '#fff', stroke: C.hair }, tab);
    T(tab, 118, 340, 'ラベル付きの', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(tab, 118, 362, 'データ', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    var feats = [['x3', 'x7', 'x12'], ['x0', 'x1', 'x9'], ['x15', 'x4', 'x0'], ['x8', 'x2', 'x17'], ['x1', 'x0', 'x6'], ['x11', 'x5', 'x14']];
    S.trees1 = feats.map(function (f, i) {
      var x = 290 + (i % 3) * 130, y = 110 + Math.floor(i / 3) * 150;
      var hasSignal = f.indexOf('x0') >= 0 && f.indexOf('x1') >= 0;
      var t = miniTree(g1, x, y, f[0], f[1], f[2], C.a);
      var mark = T(g1, x, y + 104, hasSignal ? '信号を含む' : '信号を外す', { 'font-size': 14, 'font-weight': 600, fill: hasSignal ? C.ink : C.a, 'text-anchor': 'middle' });
      return { t: t, mark: mark, t0: 1.0 + i * 0.45 };
    });
    S.arrow1 = el('path', { d: 'M175,232 L225,232', stroke: C.a, 'stroke-width': 2.5, fill: 'none' }, g1);
    S.lab1 = T(g1, 420, 440, '委員は 100 本（この模式図では 6 本）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p1 = panel(g1, PX, 140, 'QBC-RF', C.a, ['摂動による多様性', null, ['信号の特徴量は x0, x1 の', 15, C.muted], ['2 個だけで、残り 18 個は', 15, C.muted], ['無関係。たまたま信号を', 15, C.muted], ['外す木が委員に入る', 15, C.muted]]);
    note(g1, '模式図（特徴量の組は解説者が置いた例）');

    // ===== scene 2: Rashomon set below threshold =====
    var g2 = S.g[1];
    T(g2, 70, 100, '良い ↑', { 'font-size': 14, fill: C.muted });
    T(g2, 70, 452, '目的関数 L の値（小さいほど良い）', { 'font-size': 14, fill: C.muted });
    var rr = H.rng(7); S.pts2 = [];
    for (var i = 0; i < 70; i++) {
      var x = 90 + rr() * 500, obj = 0.30 + Math.pow(rr(), 0.7) * 0.22;
      S.pts2.push({ c: el('circle', { cx: x, cy: 120 + (obj - 0.30) / 0.22 * 300, r: 6, fill: C.gray }, g2), obj: obj });
    }
    var minObj = Math.min.apply(null, S.pts2.map(function (p) { return p.obj; }));
    S.thrObj = minObj * 1.15;
    var ty = 120 + (S.thrObj - 0.30) / 0.22 * 300;
    S.thr2 = el('g', {}, g2);
    el('line', { x1: 80, x2: 610, y1: ty, y2: ty, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, S.thr2);
    T(S.thr2, 610, ty + 24, '(1 + ε) × L(h*)', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'end' });
    S.cnt2 = T(g2, 90, 486, '', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.p2 = panel(g2, PX, 140, 'REAL の委員会', C.b, ['しきい値より良い木を', 'すべて委員にする', null, ['ラベルを 1 つ加えるたびに', 15, C.muted], ['SORTD で列挙し直す', 15, C.muted]]);
    note(g2, '模式図（点は木 1 本ずつ、ε = 0.15 の例）');

    // ===== scene 3: Gibbs weights and weighted vote entropy =====
    var g3 = S.g[2];
    var TX = [200, 260, 320, 380, 440], PXc = 525, HX = 615;
    var Ls = ['0.100', '0.102', '0.104', '0.108', '0.110'], Ws = [0.30, 0.25, 0.20, 0.14, 0.11];
    S.head3 = el('g', {}, g3);
    T(S.head3, 80, 100, '木', { 'font-size': 15, fill: C.muted });
    TX.forEach(function (x, i) { T(S.head3, x, 100, 'h' + (i + 1), { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }); });
    T(S.head3, 80, 136, '目的関数 L', { 'font-size': 15, fill: C.muted });
    TX.forEach(function (x, i) { T(S.head3, x, 136, Ls[i], { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' }); });
    S.w3 = el('g', {}, g3);
    T(S.w3, 80, 186, '重み w', { 'font-size': 15, fill: C.muted });
    TX.forEach(function (x, i) {
      var h = Ws[i] * 110;
      el('rect', { x: x - 14, y: 196 - h + 0, width: 28, height: 0.1, fill: C.b }, S.w3);
      T(S.w3, x, 214, Ws[i].toFixed(2), { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    S.wbars = Array.prototype.slice.call(S.w3.querySelectorAll('rect'));
    S.wbars.forEach(function (b, i) { b._h = Ws[i] * 110; });
    S.rows3 = el('g', {}, g3);
    T(S.rows3, PXc, 262, 'P(y=1)', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(S.rows3, HX, 262, '投票エントロピー', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var rows = [['点 A', [1, 1, 1, 1, 1], '1.00', '0.00'], ['点 B', [1, 1, 0, 0, 0], '0.55', '0.69'], ['点 C', [1, 1, 1, 1, 0], '0.89', '0.35']];
    rows.forEach(function (rw, k) {
      var y = 300 + k * 50;
      T(S.rows3, 80, y + 5, rw[0] + 'の予測', { 'font-size': 15, fill: C.ink });
      rw[1].forEach(function (v, i) {
        el('rect', { x: TX[i] - 20, y: y - 16, width: 40, height: 30, rx: 5, fill: v ? C.bsoft : '#fff', stroke: C.b, 'stroke-width': 1.5 }, S.rows3);
        T(S.rows3, TX[i], y + 5, String(v), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      });
      T(S.rows3, PXc, y + 5, rw[2], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      T(S.rows3, HX, y + 5, rw[3], { 'font-size': 15, 'font-weight': 650, fill: k === 1 ? C.b : C.ink, 'text-anchor': 'middle' });
    });
    S.pick3 = el('g', {}, g3);
    el('rect', { x: 70, y: 326, width: 600, height: 48, rx: 8, fill: 'none', stroke: C.b, 'stroke-width': 3 }, S.pick3);
    T(S.pick3, 370, 458, '点 B はエントロピーが最大 → この点のラベルを問い合わせる', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = panel(g3, PX, 120, 'ギブス重み', C.b, [['w ∝ exp(−β L)', 16], null, ['L が小さい木ほど', 15, C.muted], ['重みが大きい', 15, C.muted], null, ['P(y=1) は 1 と予測した', 15, C.muted], ['木の重みの和', 15, C.muted]]);
    note(g3, '模式図（数値は解説者が置いた例、β = 100）');

    // ===== scene 4: median runtime on 20 real datasets (Table 3) =====
    var g4 = S.g[3];
    T(g4, 70, 64, '実データ 20 個での実行時間の中央値（秒）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 250, X1 = 600, V1 = 5000;
    function sx(v) { return X0 + v / V1 * (X1 - X0); }
    [0, 1000, 2000, 3000, 4000, 5000].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 88, y2: 444, stroke: C.hair }, g4);
      el('text', { x: sx(v), y: 466, 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v.toLocaleString('en-US');
    });
    el('line', { x1: X0, x2: X0, y1: 88, y2: 444, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var data = [['Coreset', 246.4, C.muted], ['Uncertainty', 251.5, C.muted], ['Random', 394.2, C.muted], ['B-QBC-RF（√d）', 438.9, C.a], ['QBC-RF（√d）', 495.2, C.a], ['UNREAL', 4862.3, C.b], ['BREAL', 4902.0, C.b]];
    S.bars4 = data.map(function (d, i) {
      var y = 96 + i * 50;
      T(g4, X0 - 10, y + 24, d[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 8, width: 0, height: 26, fill: d[2] }, g4);
      var lab = el('text', { x: sx(d[1]) + 6, y: y + 27, 'font-size': 14, 'font-weight': 650, fill: d[2] }, g4);
      lab.textContent = d[1].toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      if (d[1] > 3000) { lab.setAttribute('x', sx(d[1]) - 6); lab.setAttribute('text-anchor', 'end'); lab.setAttribute('fill', '#fff'); }
      return { rect: rect, lab: lab, w: sx(d[1]) - X0, t0: 24.6 + i * 0.55 };
    });
    S.p4 = panel(g4, PX, 120, 'ラベルは節約、計算は増える', C.ink, [['要るラベル数の比', 15], ['（無作為抽出 = 1）の', 15], ['中央値は 0.5 未満', 15, C.b, 650], null, ['計算時間は QBC-RF の', 15], ['約 10 倍', 15, C.muted, 650]]);
    note(g4, '論文の Table 3 の数値から作図');

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    [['ラベル数の比（無作為抽出 = 1）', '中央値 0.5 未満'], ['精度（通常の QBC-RF との差）', '最大 +0.045']].forEach(function (c, i) {
      var cx = 480 - 330 + i * 360;
      el('rect', { x: cx, y: 40, width: 300, height: 70, rx: 12, fill: C.bsoft }, g5);
      T(g5, cx + 150, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g5, cx + 150, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'UAI 2026 · PMLR 337';
    ['REALITrees: Rashomon Ensemble Active', 'Learning for Interpretable Trees'].forEach(function (l, i) {
      el('text', { x: 480, y: 220 + i * 40, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = l;
    });
    T(g5, 480, 302, 'ラショモン集合を委員会にする決定木の能動学習', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 352, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Simon D. Nguyen, Hayden McTavish, Kentaro Hoffman, Tyler H. McCormick, Cynthia Rudin';
    el('text', { x: 480, y: 400, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'proceedings.mlr.press/v337/nguyen26a.html';
    T(g5, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // scene 1
    S.arrow1.setAttribute('opacity', seg(t, 0.6, 1.0));
    S.trees1.forEach(function (o) {
      o.t.setAttribute('opacity', seg(t, o.t0, o.t0 + 0.5));
      o.mark.setAttribute('opacity', seg(t, 4.4, 5.0));
    });
    S.lab1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 1.6, 2.4));
    // scene 2
    S.thr2.setAttribute('opacity', seg(t, 9.0, 9.6));
    var k = 0;
    S.pts2.forEach(function (p, i) {
      var inside = p.obj <= S.thrObj, v = inside ? seg(t, 10.0 + i * 0.03, 10.4 + i * 0.03) : 0;
      p.c.setAttribute('fill', H.mix(C.gray, C.b, v));
      p.c.setAttribute('opacity', inside ? 1 : 1 - 0.6 * seg(t, 10.0, 10.8));
      if (inside && v > 0.5) k++;
    });
    S.cnt2.querySelector('text').textContent = k ? '委員会に入る木 ' + k + ' 本（この模式図では）' : '';
    S.p2.setAttribute('opacity', seg(t, 9.4, 10.2));
    // scene 3
    S.head3.setAttribute('opacity', seg(t, 16.6, 17.2));
    S.w3.setAttribute('opacity', seg(t, 17.4, 17.9));
    S.wbars.forEach(function (b) {
      var h = b._h * seg(t, 17.6, 18.6);
      b.setAttribute('y', 196 - h); b.setAttribute('height', Math.max(0.1, h));
    });
    S.rows3.setAttribute('opacity', seg(t, 19.0, 19.6));
    S.pick3.setAttribute('opacity', seg(t, 20.8, 21.4));
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    // scene 4
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
