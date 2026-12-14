// =====================================================================
// teaser-scenes.js — Xu & Wang, Optimal Contextual Pricing under Agnostic
// Non-Lipschitz Demand (arXiv:2605.05609).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1, 3, 4 are schematics (labelled 模式図). Scene 2 lists the regret
// rates of the paper's Table 1. Scene 5 shows the fitted log-log slopes
// reported in Sec. 6 (0.67 / 0.78 and 0.56 / 0.77) with the title card.
// Colours: orange = jumps in the demand curve, smoothness-based methods,
//                   previous agnostic bound O~(T^{3/4}) (D2-EXP4);
//          blue   = CMRUP (markdown probes, redirect-UCB), O~(T^{2/3}).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '雑音の分布を仮定しないと、需要曲線に<span class="A">ジャンプ</span>があってもよい。近い価格の需要を使い回す議論は成り立たない。', en: '' },
    { ja: 'この設定の上界は <span class="A">Õ(T<sup>3/4</sup>)</span> で、下界 Ω(T<sup>2/3</sup>) との差が残っていた。', en: '' },
    { ja: '<span class="B">控えめに値下げした価格</span>で調べると、購買確率が隣り合う2つの格子点の生存確率で挟まれる。', en: '' },
    { ja: '信頼半径が格子幅 Δ まで縮んだら<span class="B">1つ左の格子点へ振り替える</span>。ジャンプの損を払うのは探索の間だけになる。', en: '' },
    { ja: '<span class="B">Õ(T<sup>2/3</sup>)</span> を多項式時間で達成し、ジャンプのある合成データで regret の傾きは 0.56（従来法 0.77）だった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 16) + '">' + s + '</tspan>'; }

  // survival curve used in scenes 1, 3, 4 (x in px of the plot, returns y)
  var PL = { x0: 80, x1: 540, y0: 420, y1: 140 };
  var JUMP = 0.52;          // jump location (fraction of width)
  function S(u) {           // u in [0,1]
    var base = 0.95 - 0.55 * u;
    return u < JUMP ? base : base - 0.3;
  }
  function px(u) { return PL.x0 + u * (PL.x1 - PL.x0); }
  function py(s) { return PL.y0 - s * (PL.y0 - PL.y1); }
  function curve(g, color) {
    var d1 = 'M' + px(0) + ',' + py(S(0)) + ' L' + px(JUMP - 0.0001) + ',' + py(S(JUMP - 0.0001));
    var d2 = 'M' + px(JUMP) + ',' + py(S(JUMP)) + ' L' + px(1) + ',' + py(S(1));
    el('path', { d: d1, fill: 'none', stroke: color, 'stroke-width': 3 }, g);
    el('path', { d: d2, fill: 'none', stroke: color, 'stroke-width': 3 }, g);
    el('line', { x1: px(JUMP), y1: py(S(JUMP - 0.0001)), x2: px(JUMP), y2: py(S(JUMP)), stroke: C.a, 'stroke-width': 2.4, 'stroke-dasharray': '5 4' }, g);
  }
  function axes(g, ylab) {
    el('line', { x1: PL.x0, y1: PL.y0, x2: PL.x1 + 14, y2: PL.y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: PL.x0, y1: PL.y0, x2: PL.x0, y2: PL.y1 - 30, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, PL.x0 - 6, PL.y1 - 40, ylab, { 'font-size': 15, fill: C.muted });
    T(g, PL.x1 + 14, PL.y0 + 58, '残差 ' + m('w') + ' = 価格 − 評価額の線形部分', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
  }

  function build(svg) {
    var St = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: jumps break interpolation =====
    var g1 = St.g[0];
    axes(g1, '購買確率 ' + m('S') + '(' + m('w') + ')');
    var c1 = at(0.6, el('g', {}, g1));
    curve(c1, C.ink);
    var j1 = at(2.4, el('g', {}, g1));
    T(j1, px(JUMP) + 10, py(0.55), 'ジャンプ（原子）', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    // two nearby probes across the jump
    St.s1a = el('circle', { cx: px(JUMP - 0.04), cy: py(S(JUMP - 0.04)), r: 7, fill: C.b }, g1);
    St.s1b = el('circle', { cx: px(JUMP + 0.04), cy: py(S(JUMP + 0.04)), r: 7, fill: C.a }, g1);
    var p1 = at(1.2, el('g', {}, g1));
    T(p1, PX, 150, '特徴量つき動的価格', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 188, '評価額 ' + sub('y', 't') + ' = ⟨' + sub('x', 't') + ', θ*⟩ + ' + sub('ξ', 't'), { 'font-size': 15.5, fill: C.ink });
    T(p1, PX, 216, '観測は買ったかどうか 1{' + sub('p', 't') + ' ≤ ' + sub('y', 't') + '} だけ', { 'font-size': 14.5, fill: C.ink });
    var p1b = at(4.0, el('g', {}, g1));
    T(p1b, PX, 270, '雑音の分布に仮定なし', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p1b, PX, 300, '・心理的な価格の閾値に買い手が集まる', { 'font-size': 14, fill: C.ink });
    T(p1b, PX, 326, '・留保価格に質点がある', { 'font-size': 14, fill: C.ink });
    T(p1b, PX, 366, '残差が少し動くだけで購買確率が', { 'font-size': 14.5, fill: C.muted });
    T(p1b, PX, 390, '定数だけ変わり、補間が使えない', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: rate landscape =====
    var g2 = St.g[1];
    T(g2, 80, 120, '線形評価額の特徴量つき動的価格の regret（論文の Table 1 から抜粋）', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    var rows = [
      { a: '既知・対数凹', r: 'O(log T)', who: 'Javanmard & Nazerzadeh 2019', col: C.ink },
      { a: '未知・2 次のなめらかさ', r: 'Õ(T' + sup('2/3', 13) + ')', who: 'Luo+ 2022', col: C.ink },
      { a: '未知・Lipschitz', r: 'Õ(T' + sup('2/3', 13) + ')', who: 'Tullii+ 2024', col: C.ink },
      { a: '仮定なし・有界', r: 'Õ(T' + sup('3/4', 13) + ')', who: 'Xu & Wang 2022（D2-EXP4）', col: C.a },
      { a: '下界', r: 'Ω(T' + sup('2/3', 13) + ')', who: 'Kleinberg & Leighton 2003 ほか', col: C.ink },
      { a: '仮定なし・有界', r: 'Õ(T' + sup('2/3', 13) + ')', who: '本論文 Theorem 1', col: C.b }
    ];
    St.s2Rows = [];
    rows.forEach(function (r, i) {
      var y = 168 + i * 52;
      var g = at(8.6 + i * 0.7, el('g', {}, g2));
      el('rect', { x: 80, y: y - 30, width: 800, height: 44, rx: 8, fill: i === 5 ? C.bsoft : (i === 3 ? '#FCEBDF' : '#F8FAFC'), stroke: i === 5 ? C.b : (i === 3 ? C.a : C.hair), 'stroke-width': 1.4 }, g);
      T(g, 100, y, r.a, { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
      T(g, 420, y, r.r, { 'font-size': 18, 'font-weight': 700, fill: r.col });
      T(g, 580, y, r.who, { 'font-size': 14, fill: C.muted });
    });
    T(g2, 940, 520, '出典：論文の Table 1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: markdown sandwich =====
    var g3 = St.g[2];
    axes(g3, '購買確率 ' + m('S') + '(' + m('w') + ')');
    curve(g3, C.ink);
    // grid: w_{j-1}, w_j, w_{j+1}
    var gw = [0.40, 0.60, 0.80];
    var gl = ['wⱼ₋₁', 'wⱼ', 'wⱼ₊₁'];
    gw.forEach(function (u, i) {
      el('line', { x1: px(u), y1: PL.y1 - 10, x2: px(u), y2: PL.y0, stroke: C.hair, 'stroke-width': 1.4 }, g3);
      T(g3, px(u), PL.y0 + 24, gl[i], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    });
    St.s3Band = el('rect', { x: px(gw[0]), y: PL.y1 - 10, width: px(gw[1]) - px(gw[0]), height: PL.y0 - PL.y1 + 10, fill: C.bsoft, opacity: 0 }, g3);
    g3.insertBefore(St.s3Band, g3.firstChild);
    St.s3Probe = el('line', { x1: px(gw[2]), y1: PL.y0 - 40, x2: px(gw[2]), y2: PL.y0, stroke: C.b, 'stroke-width': 4 }, g3);
    St.s3Lo = el('line', { x1: PL.x0, y1: py(S(gw[1])), x2: px(gw[1]), y2: py(S(gw[1])), stroke: C.b, 'stroke-width': 1.6, 'stroke-dasharray': '4 3', opacity: 0 }, g3);
    St.s3Hi = el('line', { x1: PL.x0, y1: py(S(gw[0])), x2: px(gw[0]), y2: py(S(gw[0])), stroke: C.b, 'stroke-width': 1.6, 'stroke-dasharray': '4 3', opacity: 0 }, g3);
    var p3 = at(16.8, el('g', {}, g3));
    T(p3, PX, 150, '控えめな値下げ（式 (3)）', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3, PX, 188, sub('p', 't,j') + ' = ' + sub('û', 't') + ' + ' + sub('w', 'j+1') + ' − 3Δ', { 'font-size': 16, fill: C.ink });
    T(p3, PX, 222, '3Δ = 格子 1 目盛り 2Δ ＋ 予測誤差 Δ', { 'font-size': 14.5, fill: C.ink });
    var p3b = at(19.6, el('g', {}, g3));
    T(p3b, PX, 276, '実際の残差は [' + sub('w', 'j−1') + ', ' + sub('w', 'j') + '] に入るので', { 'font-size': 14.5, fill: C.ink });
    T(p3b, PX, 312, 'S(' + sub('w', 'j') + ') ≤ 購買確率 ≤ S(' + sub('w', 'j−1') + ')', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3b, PX, 350, 'S の単調性だけで成り立ち、', { 'font-size': 14.5, fill: C.muted });
    T(p3b, PX, 374, 'ジャンプがあっても崩れない', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '模式図（論文 4 節の Lemma 3）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: redirect-UCB =====
    var g4 = St.g[3];
    T(g4, 80, 120, '格子点ごとの信頼半径 ' + sub('b', 'j') + ' と振り替え（Algorithm 1 の段階 3）', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    var bx0 = 110, by0 = 400, bw = 62, n4 = 6;
    el('line', { x1: bx0 - 20, y1: by0, x2: bx0 + n4 * (bw + 14), y2: by0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var deltaY = by0 - 70;
    el('line', { x1: bx0 - 20, y1: deltaY, x2: bx0 + n4 * (bw + 14), y2: deltaY, stroke: C.a, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }, g4);
    T(g4, bx0 + n4 * (bw + 14) + 6, deltaY + 5, '格子幅 Δ', { 'font-size': 14, 'font-weight': 700, fill: C.a });
    St.s4Bars = [];
    for (var i = 0; i < n4; i++) {
      var bx = bx0 + i * (bw + 14);
      var r = el('rect', { x: bx, y: by0 - 220, width: bw, height: 220, rx: 6, fill: C.panel, stroke: C.hair, 'stroke-width': 1.4 }, g4);
      T(g4, bx + bw / 2, by0 + 24, 'j=' + i, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      St.s4Bars.push(r);
    }
    St.s4Sel = el('text', { x: 0, y: by0 - 236, 'font-size': 14, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' }, g4);
    St.s4Arrow = el('path', { d: '', fill: 'none', stroke: C.b, 'stroke-width': 2.6 }, g4);
    St.s4Mode = el('text', { x: 80, y: 494, 'font-size': 16, 'font-weight': 700, fill: C.ink }, g4);
    var p4 = at(24.8, el('g', {}, g4));
    T(p4, PX + 20, 190, '・' + sub('b', 'j') + ' > Δ：選んだ点をそのまま調べる', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX + 34, 214, 'ジャンプの損 ' + sub('α', 'j') + ' を払いうるが', { 'font-size': 14, fill: C.muted });
    T(p4, PX + 34, 236, '回数は O(log T / Δ' + sup('2', 11) + ') まで', { 'font-size': 14, fill: C.muted });
    T(p4, PX + 20, 280, '・' + sub('b', 'j') + ' ≤ Δ：1 つ左の点を調べる', { 'font-size': 14.5, fill: C.b, 'font-weight': 700 });
    T(p4, PX + 34, 304, '損は価格差 O(Δ) だけ', { 'font-size': 14, fill: C.muted });
    T(p4, PX + 20, 350, 'Σ' + sub('α', 'j') + ' ≤ 1 なので合計も', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX + 20, 376, 'Õ(T' + sup('2/3', 12) + ') に収まる（Lemma 7）', { 'font-size': 14.5, fill: C.b, 'font-weight': 700 });
    T(g4, 940, 520, '模式図（論文 4.1 節・5 節）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: slopes + title card =====
    var g5 = St.g[4];
    var card = at(32.3, el('g', {}, g5));
    T(card, 76, 108, '最終 regret の両対数での傾き（6 節）', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    var sl = [
      { lab: '一様雑音', c: 0.67, d: 0.78 },
      { lab: '崖雑音（ジャンプ 0.3）', c: 0.56, d: 0.77 }
    ];
    St.s5Bars = [];
    sl.forEach(function (s, i) {
      var y = 140 + i * 64;
      T(card, 76, y + 22, s.lab, { 'font-size': 14.5, fill: C.ink });
      [['CMRUP', s.c, C.b], ['D2-EXP4', s.d, C.a]].forEach(function (b, k) {
        var yy = y + k * 26;
        var r = el('rect', { x: 290, y: yy + 4, width: 0, height: 20, rx: 4, fill: b[2] }, card);
        T(card, 284, yy + 19, b[0], { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'end' });
        var tv = el('text', { x: 296, y: yy + 19, 'font-size': 13.5, 'font-weight': 700, fill: b[2] }, card);
        tv.textContent = b[1].toFixed(2);
        St.s5Bars.push({ r: r, tv: tv, w: b[1] * 560 });
      });
    });
    el('line', { x1: 76, y1: 290, x2: 888, y2: 290, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 326, 'arXiv 2026 · arXiv:2605.05609', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 368, 'Optimal Contextual Pricing under', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card, 76, 402, 'Agnostic Non-Lipschitz Demand', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card, 76, 444, 'Jianyu Xu (Carnegie Mellon University) · Yu-Xiang Wang (UC San Diego)', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 478, 'https://arxiv.org/abs/2605.05609', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    return St;
  }

  function render(St, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      St.g[i].setAttribute('opacity', op.toFixed(3));
      St.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3)); });

    // Scene 1: two probes close in residual, very different demand
    var k1 = seg(t, 2.8, 4.0);
    St.s1a.setAttribute('opacity', k1.toFixed(3));
    St.s1b.setAttribute('opacity', k1.toFixed(3));

    // Scene 3: probe slides left by 3Δ, band and sandwich lines appear
    var k3 = seg(t, 17.2, 19.0);
    var u = 0.80 - k3 * 0.30;
    St.s3Probe.setAttribute('x1', px(u).toFixed(1));
    St.s3Probe.setAttribute('x2', px(u).toFixed(1));
    var kb = seg(t, 19.0, 19.8);
    St.s3Band.setAttribute('opacity', (0.9 * kb).toFixed(3));
    St.s3Lo.setAttribute('opacity', seg(t, 19.6, 20.3).toFixed(3));
    St.s3Hi.setAttribute('opacity', seg(t, 19.6, 20.3).toFixed(3));

    // Scene 4: confidence radii shrink; selected index 3 switches to redirect
    var by0 = 400, full = 220, dlt = 70;
    var k4 = seg(t, 24.6, 29.5);
    var shrink = [0.55, 0.6, 0.7, 1.0, 0.65, 0.5];
    St.s4Bars.forEach(function (r, j) {
      var h = full - (full - dlt * 0.7) * Math.min(1, k4 * shrink[j] * 1.15);
      r.setAttribute('y', (by0 - h).toFixed(1));
      r.setAttribute('height', h.toFixed(1));
      var sel = j === 3;
      r.setAttribute('fill', sel ? C.bsoft : C.panel);
      r.setAttribute('stroke', sel ? C.b : C.hair);
      r.dataset.h = h;
    });
    var hSel = parseFloat(St.s4Bars[3].dataset.h);
    var redirect = hSel <= dlt + 0.5;
    var bw = 62, bx0 = 110;
    var xSel = bx0 + 3 * (bw + 14) + bw / 2, xL = bx0 + 2 * (bw + 14) + bw / 2;
    St.s4Sel.setAttribute('x', xSel);
    St.s4Sel.setAttribute('y', by0 + 46);
    St.s4Sel.textContent = '↑ スコア最大';
    if (redirect) {
      var yA = by0 - hSel - 10;
      St.s4Arrow.setAttribute('d', 'M' + xSel + ',' + yA + ' Q' + ((xSel + xL) / 2) + ',' + (yA - 40) + ' ' + xL + ',' + (yA + 4) + ' M' + (xL - 6) + ',' + (yA - 6) + ' L' + xL + ',' + (yA + 4) + ' L' + (xL + 8) + ',' + (yA - 2));
      St.s4Bars[2].setAttribute('fill', C.b);
      St.s4Mode.textContent = '振り替え：j = 2 を調べる（損は O(Δ)）';
      St.s4Mode.setAttribute('fill', C.b);
    } else {
      St.s4Arrow.setAttribute('d', '');
      St.s4Mode.textContent = '直接調べる：j = 3';
      St.s4Mode.setAttribute('fill', C.ink);
    }

    // Scene 5: slope bars grow
    St.s5Bars.forEach(function (b, i) {
      var k = seg(t, 32.6 + i * 0.3, 33.6 + i * 0.3);
      var w = b.w * k;
      b.r.setAttribute('width', w.toFixed(1));
      b.tv.setAttribute('x', (296 + w).toFixed(1));
      b.tv.setAttribute('opacity', k.toFixed(3));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 38
  });
})();
