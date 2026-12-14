// =====================================================================
// teaser-scenes.js — Xu, Yin, Zhang, Han, Shen & Chen, Doubly Robust
// Distributionally Robust Offline Contextual Pricing (ICML 2026, arXiv:2610.30957).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 shows the regret orders of
// Table 1 / Theorem 4.4 and the Expedia values of Table 2. Scene 5 is the title card.
// Colours: orange = IPW-only estimation, O_p(T^{-1/4}), continuum of regressions;
//          blue   = doubly robust correction, localisation, O~_p(T^{-s/(2s+1)}).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '学習に使った記録と運用する市場では分布がずれる。<span class="B">KL 距離の球の中の最悪の分布</span>で収益を評価する。', en: '' },
    { ja: '連続の価格では目標の価格の近くの記録だけに重みがつき、<span class="A">IPW は傾向スコアの推定の誤差</span>をそのまま受ける。', en: '' },
    { ja: '<span class="B">結果の回帰で補正する二重頑健な推定</span>を、双対変数の1点だけで当てはめる。学習するモデルは3つで済む。', en: '' },
    { ja: 'regret は <span class="A">T<sup>−1/4</sup></span> から <span class="B">T<sup>−s/(2s+1)</sup></span> に改善し、Expedia の分布のずれの実験でも最悪の収益が最も高かった。', en: '' },
    { ja: '分布のずれに頑健なオフラインの個別価格を、<span class="B">二重頑健な推定</span>で効率よく評価・学習する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 16) + '">' + s + '</tspan>'; }
  function gauss(x, mu, sd) { return Math.exp(-0.5 * Math.pow((x - mu) / sd, 2)); }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: distribution shift and KL ball =====
    var g1 = S.g[0];
    var ox = 70, oy = 400, w = 470;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox + w, oy + 28, '顧客の特徴量 ' + m('X'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.s1Train = []; S.s1Test = [];
    for (var i = 0; i < 14; i++) {
      var x = ox + 10 + i * 33;
      var hTr = 210 * gauss(i, 4.5, 2.4);
      var hTe = 210 * gauss(i, 8.5, 2.4);
      S.s1Train.push({ r: el('rect', { x: x, y: oy, width: 14, height: 0, fill: C.panel, stroke: C.muted, 'stroke-width': 1.2 }, g1), h: hTr });
      S.s1Test.push({ r: el('rect', { x: x + 15, y: oy, width: 14, height: 0, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.2 }, g1), h: hTe });
    }
    var leg1 = at(1.0, el('g', {}, g1));
    el('rect', { x: 90, y: 112, width: 16, height: 16, fill: C.panel, stroke: C.muted }, leg1);
    T(leg1, 114, 126, '学習に使った記録 ' + m('P') + '<tspan baseline-shift="sub" font-size="11">0</tspan>', { 'font-size': 14.5, fill: C.ink });
    var leg1b = at(2.6, el('g', {}, g1));
    el('rect', { x: 300, y: 112, width: 16, height: 16, fill: '#FCEBDF', stroke: C.a }, leg1b);
    T(leg1b, 324, 126, '運用する市場（ずれる）', { 'font-size': 14.5, fill: C.a });

    var p1 = at(3.6, el('g', {}, g1));
    T(p1, PX, 140, '分布頑健な方策の価値', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    el('circle', { cx: PX + 120, cy: 248, r: 78, fill: C.bsoft, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, p1);
    el('circle', { cx: PX + 120, cy: 248, r: 6, fill: C.ink }, p1);
    T(p1, PX + 120, 238, m('P') + '<tspan baseline-shift="sub" font-size="11">0</tspan>', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.s1Worst = el('circle', { cx: PX + 175, cy: 205, r: 7, fill: C.a, opacity: 0 }, p1);
    T(p1, PX + 210, 182, '最悪の分布', { 'font-size': 14, 'font-weight': 700, fill: C.a });
    T(p1, PX + 120, 352, 'KL(' + m('P') + '‖' + m('P') + '<tspan baseline-shift="sub" font-size="11">0</tspan>) ≤ ' + m('δ'), { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    T(p1, PX, 398, '収益の低い顧客に重みを寄せた', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 422, '分布で評価し、それを最大にする', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: kernel window and IPW =====
    var g2 = S.g[1];
    var ox2 = 70, oy2 = 330, w2 = 480;
    el('line', { x1: ox2, y1: oy2, x2: ox2 + w2, y2: oy2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox2 + w2, oy2 + 28, '過去の価格 ' + m('p') + '<tspan baseline-shift="sub" font-size="11">t</tspan>', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    var rng = H.rng(7);
    S.s2Dots = [];
    for (var k = 0; k < 26; k++) {
      var px = ox2 + 15 + rng() * (w2 - 30);
      S.s2Dots.push({ c: el('circle', { cx: px, cy: oy2 - 12 - rng() * 30, r: 5.5, fill: C.gray }, g2), x: px });
    }
    S.s2Kernel = el('path', { d: '', fill: C.bsoft, stroke: C.b, 'stroke-width': 2, opacity: 0.85 }, g2);
    S.s2Line = el('line', { x1: 0, y1: 150, x2: 0, y2: oy2 + 6, stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, g2);
    S.s2Lab = el('text', { x: 0, y: 140, 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' }, g2);
    S.s2Lab.textContent = '目標の価格 π(x)';
    var n2 = at(11.0, el('g', {}, g2));
    T(n2, ox2, 400, 'ちょうど同じ価格の記録は確率 0。', { 'font-size': 15, fill: C.ink });
    T(n2, ox2, 428, '幅 ' + m('h') + ' の窓に入った記録だけを使う', { 'font-size': 15, fill: C.ink });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 140, 'IPW（Leung et al., 2025）', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p2, PX, 196, 'K((' + m('p') + '<tspan baseline-shift="sub" font-size="11">t</tspan> − π(x))/' + m('h') + ')', { 'font-size': 17, fill: C.ink });
    el('line', { x1: PX, y1: 210, x2: PX + 210, y2: 210, stroke: C.ink, 'stroke-width': 1.5 }, p2);
    T(p2, PX + 30, 236, m('h') + ' π̂<tspan baseline-shift="sub" font-size="11">0</tspan>(' + m('p') + '<tspan baseline-shift="sub" font-size="11">t</tspan> | ' + m('x') + '<tspan baseline-shift="sub" font-size="11">t</tspan>)', { 'font-size': 17, fill: C.a });
    T(p2, PX, 290, '記録方策 π₀ は未知で推定が要る', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 316, 'ノンパラメトリックな推定は遅く、', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 342, 'その誤差が評価と regret に効く', { 'font-size': 14.5, 'font-weight': 650, fill: C.a });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: DR + localisation =====
    var g3 = S.g[2];
    T(g3, 70, 130, '二重頑健な推定（LDR²O²PE-CP）', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    var boxes3 = [
      { x: 70, t: '回帰の予測', s: 'm̂(x, π(x); α)', c: C.b, bg: C.bsoft },
      { x: 250, t: '＋ 窓の中の残差', s: '÷ 傾向スコア', c: C.ink, bg: C.panel }
    ];
    S.s3Boxes = boxes3.map(function (b, i) {
      var g = at(16.6 + i * 1.0, el('g', {}, g3));
      el('rect', { x: b.x, y: 152, width: 168, height: 78, rx: 10, fill: b.bg, stroke: b.c, 'stroke-width': 1.6 }, g);
      T(g, b.x + 84, 184, b.t, { 'font-size': 15, 'font-weight': 700, fill: b.c, 'text-anchor': 'middle' });
      T(g, b.x + 84, 210, b.s, { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    var n3 = at(18.4, el('g', {}, g3));
    T(n3, 70, 262, '回帰か傾向スコアの一方が粗くても、誤差は積で効く', { 'font-size': 14.5, fill: C.ink });

    // alpha axis: continuum vs one point
    var ax0 = 90, ax1 = 520, ay = 380;
    el('line', { x1: ax0, y1: ay, x2: ax1, y2: ay, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ax1, ay + 28, '双対変数 ' + m('α') + ' ∈ (0, 1/' + m('δ') + ']', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    S.s3Ticks = [];
    for (var j = 0; j < 18; j++) {
      var tx = ax0 + 12 + j * 23.5;
      S.s3Ticks.push(el('line', { x1: tx, y1: ay - 38, x2: tx, y2: ay, stroke: C.a, 'stroke-width': 3, opacity: 0 }, g3));
    }
    S.s3One = el('line', { x1: 300, y1: ay - 60, x2: 300, y2: ay, stroke: C.b, 'stroke-width': 5, opacity: 0 }, g3);
    S.s3OneLab = el('text', { x: 300, y: ay - 70, 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle', opacity: 0 }, g3);
    S.s3OneLab.textContent = 'α の初期推定値の1点だけ';
    S.s3ManyLab = el('text', { x: 90, y: ay - 52, 'font-size': 14, 'font-weight': 650, fill: C.a, opacity: 0 }, g3);
    S.s3ManyLab.textContent = 'すべての α で回帰し直すのは重い';

    var p3 = at(19.5, el('g', {}, g3));
    T(p3, PX, 150, '学習するモデルは3つ', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3, PX, 186, '・傾向スコア π̂₀', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 214, '・回帰 m̂₀, m̂₁（α の初期推定値で）', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 262, '√(' + m('Th') + ') で漸近正規、', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 288, '半パラメトリック効率を達成', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(p3, PX, 316, '（Theorem 3.3）', { 'font-size': 14, fill: C.muted });
    T(g3, 940, 520, '模式図（Algorithm 1 を整理）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: rates + Expedia =====
    var g4 = S.g[3];
    T(g4, 70, 126, 'regret の上界のオーダー（Table 1、Theorem 4.4）', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    var rates = [
      { lab: 'Leung et al. (2025)', e: '1/4', v: 0.25, c: C.a },
      { lab: '本論文 s = 1', e: '1/3', v: 1 / 3, c: C.b },
      { lab: '本論文 s = 2', e: '2/5', v: 0.4, c: C.b }
    ];
    S.s4Bars = rates.map(function (r, i) {
      var y = 160 + i * 74;
      T(g4, 70, y + 26, r.lab, { 'font-size': 14.5, fill: C.ink });
      var rect = el('rect', { x: 240, y: y + 6, width: 0, height: 32, rx: 6, fill: r.c }, g4);
      var lab = T(g4, 250, y + 29, 'T' + sup('−' + r.e, 13), { 'font-size': 18, 'font-weight': 700, fill: '#FFFFFF' });
      return { rect: rect, w: r.v * 700, lab: lab };
    });
    T(g4, 70, 400, '棒の長さ＝ regret が減る速さの指数', { 'font-size': 13.5, fill: C.muted });
    var p4 = at(27.0, el('g', {}, g4));
    T(p4, PX + 20, 156, 'Expedia（星 1〜3 で学習、4〜5 で評価）', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
    var ex = [
      { lab: '非頑健な DR', v: 6.201, c: C.gray },
      { lab: 'DRO-IPW', v: 6.254, c: C.a },
      { lab: '本論文', v: 6.350, c: C.b }
    ];
    S.s4Ex = ex.map(function (e, i) {
      var y = 300 + i * 54;
      T(p4, PX + 20, y + 22, e.lab, { 'font-size': 14, fill: C.ink });
      var rect = el('rect', { x: PX + 130, y: y + 4, width: 0, height: 26, rx: 5, fill: e.c }, p4);
      var val = el('text', { x: PX + 140, y: y + 23, 'font-size': 14, 'font-weight': 700, fill: C.ink }, p4);
      val.textContent = e.v.toFixed(3);
      return { rect: rect, val: val, w: (e.v - 6.0) * 350 };
    });
    T(p4, PX + 20, 196, '敵対的な評価値 R̂adv（20 回の平均）', { 'font-size': 14, fill: C.muted });
    T(p4, PX + 20, 222, '横軸は 6.0 から（差は標準誤差より小さい）', { 'font-size': 13, fill: C.muted });
    T(g4, 940, 520, '出典：論文 Table 1・Table 2、Theorem 4.4', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: summary + title =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var bx = [
      { x: 76, t: '評価', v: 'モデル 3 つ', s: '半パラメトリック効率（Thm 3.3）', col: C.b, bg: C.bsoft },
      { x: 356, t: '学習', v: 'Õ(T' + sup('−s/(2s+1)', 14) + ')', s: 'regret の上界（Thm 4.4）', col: C.b, bg: C.bsoft },
      { x: 636, t: '比較', v: 'O(T' + sup('−1/4', 14) + ')', s: 'IPW の先行研究', col: C.a, bg: '#FCEBDF' }
    ];
    bx.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 182, b.v, { 'font-size': 24, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'ICML 2026 · arXiv:2610.30957', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 344, 'Doubly Robust Distributionally Robust', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 378, 'Offline Contextual Pricing', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 420, 'Min Xu · Xinyi Yin · Yunfan Zhang · Yuxuan Han · Houcai Shen · Caihua Chen', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 456, 'https://arxiv.org/abs/2610.30957', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3)); });

    // Scene 1
    var oy = 400;
    S.s1Train.forEach(function (b, k) {
      var h = b.h * seg(t, 0.4 + k * 0.05, 1.4 + k * 0.05);
      b.r.setAttribute('y', (oy - h).toFixed(1)); b.r.setAttribute('height', h.toFixed(1));
    });
    S.s1Test.forEach(function (b, k) {
      var h = b.h * seg(t, 2.2 + k * 0.05, 3.2 + k * 0.05);
      b.r.setAttribute('y', (oy - h).toFixed(1)); b.r.setAttribute('height', h.toFixed(1));
    });
    S.s1Worst.setAttribute('opacity', seg(t, 5.0, 5.6).toFixed(3));

    // Scene 2: kernel window sweeps to a target price
    var cx = 160 + 150 * seg(t, 8.6, 11.0);
    var hw = 55;
    S.s2Line.setAttribute('x1', cx.toFixed(1)); S.s2Line.setAttribute('x2', cx.toFixed(1));
    S.s2Lab.setAttribute('x', cx.toFixed(1));
    var d = 'M' + (cx - hw * 1.6) + ',330';
    for (var q = -1.6; q <= 1.6001; q += 0.1) d += ' L' + (cx + q * hw).toFixed(1) + ',' + (330 - 140 * gauss(q, 0, 0.6)).toFixed(1);
    d += ' Z';
    S.s2Kernel.setAttribute('d', d);
    S.s2Dots.forEach(function (o) {
      var inW = Math.abs(o.x - cx) < hw;
      o.c.setAttribute('fill', inW ? C.b : C.gray);
      o.c.setAttribute('r', inW ? 7 : 5);
    });

    // Scene 3: continuum ticks appear, then collapse to one point
    var kMany = seg(t, 20.0, 20.8) * (1 - seg(t, 21.8, 22.6));
    S.s3Ticks.forEach(function (l) { l.setAttribute('opacity', kMany.toFixed(3)); });
    S.s3ManyLab.setAttribute('opacity', kMany.toFixed(3));
    var kOne = seg(t, 22.2, 22.9);
    S.s3One.setAttribute('opacity', kOne.toFixed(3));
    S.s3OneLab.setAttribute('opacity', kOne.toFixed(3));

    // Scene 4: bars grow
    S.s4Bars.forEach(function (b, k) {
      var w = b.w * seg(t, 24.6 + k * 0.6, 25.6 + k * 0.6);
      b.rect.setAttribute('width', w.toFixed(1));
      b.lab.setAttribute('opacity', seg(t, 25.4 + k * 0.6, 25.9 + k * 0.6).toFixed(3));
    });
    S.s4Ex.forEach(function (e, k) {
      var w = e.w * seg(t, 27.4 + k * 0.5, 28.4 + k * 0.5);
      e.rect.setAttribute('width', w.toFixed(1));
      e.val.setAttribute('x', (620 + 140 + w).toFixed(1));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30.5
  });
})();
