// =====================================================================
// teaser-scenes.js — Ito, Yabe & Fujimaki, Unbiased Objective Estimation
// in Predictive Optimization (ICML 2018, PMLR 80).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 shows the gross
// profit figures reported in Sec. 5.2. Scene 5 is the summary card.
// Colours: orange = naive evaluation f(z^, theta^) and its optimistic bias,
//          blue   = bias-corrected (perturbation) estimate.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '推定した需要で価格を最適化し、<span class="A">同じ推定で収益を評価すると</span>、真の収益より高い値が出る。', en: '' },
    { ja: '推定が不偏でも、<span class="A">推定値が最大の候補を選ぶと、誤差が上に出た候補が選ばれやすい</span>。これが楽観的な偏りである。', en: '' },
    { ja: '交差検証は偏りを悲観側に移す。<span class="B">誤差を広げたときの変化から接線で外挿する摂動法</span>は漸近的に不偏である。', en: '' },
    { ja: 'ビール 50 品目の実データで、<span class="A">単純な評価は粗利 361% 増</span>、<span class="B">摂動法の補正では約 17% 増</span>だった。', en: '' },
    { ja: '予測にもとづく最適化の見積もりの偏りを示し、それを取り除く 2 つの方法を与えた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };
    var rnd = H.rng(7);

    // ===== Scene 1: pipeline and two bars =====
    var g1 = S.g[0];
    function box(g, x, y, w, h, t1, t2s, col, bg) {
      el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: bg, stroke: col, 'stroke-width': 1.8 }, g);
      T(g, x + w / 2, y + 30, t1, { 'font-size': 15, 'font-weight': 700, fill: col, 'text-anchor': 'middle' });
      if (t2s) T(g, x + w / 2, y + 53, t2s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    }
    var b1 = at(0.6, el('g', {}, g1)); box(b1, 60, 110, 200, 70, '販売データ ' + m('x'), '過去の価格と販売数', C.ink, '#fff');
    var b2 = at(1.4, el('g', {}, g1)); box(b2, 60, 220, 200, 70, '需要の推定 ' + m('θ̂'), '回帰（不偏な推定）', C.ink, '#fff');
    var b3 = at(2.2, el('g', {}, g1)); box(b3, 60, 330, 200, 70, '価格の最適化 ' + m('ẑ'), 'max ' + m('f') + '(' + m('z') + ', ' + m('θ̂') + ')', C.ink, '#fff');
    el('line', { x1: 160, y1: 180, x2: 160, y2: 220, stroke: C.muted, 'stroke-width': 1.8 }, b2);
    el('line', { x1: 160, y1: 290, x2: 160, y2: 330, stroke: C.muted, 'stroke-width': 1.8 }, b3);
    var by = 420, bh = 270;
    el('line', { x1: 330, y1: by, x2: 560, y2: by, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.b1 = [
      { r: el('rect', { x: 350, y: by, width: 80, height: 0, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g1), v: 0.92, t0: 3.2 },
      { r: el('rect', { x: 460, y: by, width: 80, height: 0, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g1), v: 0.42, t0: 4.2 }
    ];
    T(g1, 390, by + 24, '見積もり', { 'font-size': 13, fill: C.a, 'text-anchor': 'middle', 'font-weight': 700 });
    T(g1, 500, by + 24, '真の値', { 'font-size': 13, fill: C.ink, 'text-anchor': 'middle', 'font-weight': 700 });
    var p1 = at(4.8, el('g', {}, g1));
    T(p1, PX + 10, 170, '見積もり', { 'font-size': 16, fill: C.muted });
    T(p1, PX + 10, 210, m('f') + '(' + m('ẑ') + ', ' + m('θ̂') + ')', { 'font-size': 26, 'font-weight': 700, fill: C.a });
    T(p1, PX + 10, 270, '知りたい値', { 'font-size': 16, fill: C.muted });
    T(p1, PX + 10, 310, m('f') + '(' + m('ẑ') + ', ' + m('θ') + '*)', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(p1, PX + 10, 370, '平均しても見積もりのほうが大きい', { 'font-size': 15, fill: C.ink });
    T(p1, PX + 10, 396, '（Proposition 1）', { 'font-size': 14, fill: C.muted });
    T(g1, 940, 520, '模式図（棒の高さは説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.by = by; S.bh = bh;

    // ===== Scene 2: max over noisy estimates =====
    var g2 = S.g[1];
    var ox = 80, oy = 420, W = 480;
    el('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox + W, oy + 28, '価格の候補 ' + m('z'), { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox, 112, '真の収益（灰）と推定した収益（橙）', { 'font-size': 14, fill: C.muted });
    S.cand = [];
    var best = -1, bestv = -1;
    for (var i = 0; i < 12; i++) {
      var x = ox + 24 + i * 38;
      var tv = 0.55 + 0.12 * Math.sin(i * 0.55) - 0.004 * (i - 6) * (i - 6);
      var ev = tv + (rnd() - 0.5) * 0.26;
      if (i === 8) ev = tv + 0.3;
      if (ev > bestv) { bestv = ev; best = i; }
      el('rect', { x: x - 9, y: oy - tv * 300, width: 18, height: tv * 300, fill: C.gray, 'fill-opacity': 0.55 }, g2);
      var c = el('circle', { cx: x, cy: oy - ev * 300, r: 5.5, fill: C.a }, g2);
      S.cand.push({ c: c, x: x, ev: ev, tv: tv, k: i });
    }
    S.best = S.cand[best];
    S.hl = el('circle', { cx: S.best.x, cy: oy - S.best.ev * 300, r: 14, fill: 'none', stroke: C.a, 'stroke-width': 2.6 }, g2);
    S.gap = el('line', { x1: S.best.x + 20, y1: oy - S.best.ev * 300, x2: S.best.x + 20, y2: oy - S.best.tv * 300, stroke: C.a, 'stroke-width': 2.4 }, g2);
    S.gapt = T(g2, S.best.x + 28, oy - (S.best.ev + S.best.tv) * 150 + 5, '偏り', { 'font-size': 14, 'font-weight': 700, fill: C.a });
    var p2 = at(9.2, el('g', {}, g2));
    T(p2, PX, 160, 'なぜ高く出るか', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p2, PX, 204, '・各候補の推定は平均では正しい', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 236, '・推定値が最大の候補を選ぶと', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 260, '　誤差が上に出た候補が残りやすい', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    T(p2, PX, 308, '最適化の呪い（optimizer\'s curse）、', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 332, '機械学習の過学習と同じ構造', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図（値は乱数で描いた）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: two corrections =====
    var g3 = S.g[2];
    var cx0 = 90, cy0 = 400, cW = 420, cH = 250;
    el('line', { x1: cx0, y1: cy0, x2: cx0 + cW, y2: cy0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: cx0, y1: cy0, x2: cx0, y2: cy0 - cH, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, cx0 + cW, cy0 + 26, '誤差の倍率 ' + m('γ'), { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    T(g3, cx0 + 6, cy0 - cH - 10, '推定した最大値の期待値 ' + m('φ') + '(' + m('γ') + ')', { 'font-size': 13.5, fill: C.muted });
    function gx(g) { return cx0 + g * 240; }
    function phi(g) { return 0.35 + 0.05 * g + 0.15 * g * g; }
    function gy(v) { return cy0 - v * cH / 1.0; }
    var d = '';
    for (var k = 0; k <= 40; k++) { var gg = k / 40 * 1.6; d += (k ? ' L' : 'M') + gx(gg).toFixed(1) + ',' + gy(phi(gg)).toFixed(1); }
    S.phi = el('path', { d: d, fill: 'none', stroke: C.a, 'stroke-width': 2.8 }, g3);
    T(g3, gx(1), cy0 + 22, '1', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, gx(1.25), cy0 + 22, '1+' + m('h'), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, gx(0), cy0 + 22, '0', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    var slope = (phi(1.25) - phi(1)) / 0.25;
    S.tan = el('line', { x1: gx(1.25), y1: gy(phi(1.25)), x2: gx(1.25), y2: gy(phi(1.25)), stroke: C.b, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }, g3);
    S.tanEnd = { x: gx(0), y: gy(phi(1) - slope) };
    S.tanStart = { x: gx(1.25), y: gy(phi(1.25)) };
    el('circle', { cx: gx(1), cy: gy(phi(1)), r: 6, fill: C.a }, g3);
    el('circle', { cx: gx(1.25), cy: gy(phi(1.25)), r: 6, fill: C.a }, g3);
    S.est = el('circle', { cx: gx(0), cy: gy(phi(1) - slope), r: 7, fill: C.b, opacity: 0 }, g3);
    S.estt = T(g3, gx(0) + 14, gy(phi(1) - slope) + 22, '補正した推定', { 'font-size': 14, 'font-weight': 700, fill: C.b, opacity: 0 });
    T(g3, gx(1) - 10, gy(phi(1)) - 12, '単純な評価', { 'font-size': 13.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });
    var p3 = at(16.8, el('g', {}, g3));
    T(p3, PX, 140, '交差検証（Algorithm 1）', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    T(p3, PX, 172, '戦略を決めるデータと評価のデータを分ける', { 'font-size': 14, fill: C.ink });
    T(p3, PX, 198, '少ないデータの戦略を評価するので悲観的', { 'font-size': 14, fill: C.a });
    var p3b = at(18.6, el('g', {}, g3));
    T(p3b, PX, 256, '摂動法（Algorithm 2）', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p3b, PX, 288, m('η') + '(' + m('γ') + ') = ' + m('φ') + '(' + m('γ') + ') − ' + m('γ') + m('φ') + '′(' + m('γ') + ')', { 'font-size': 15.5, fill: C.ink });
    T(p3b, PX, 318, '誤差を 1+' + m('h') + ' 倍にした再推定で傾きを測り', { 'font-size': 14, fill: C.ink });
    T(p3b, PX, 342, '接線を 0 まで延ばす', { 'font-size': 14, fill: C.ink });
    T(p3b, PX, 380, m('h') + ' → 0 で漸近的に不偏（Proposition 4）', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(g3, 940, 520, '模式図（曲線の形は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: real data =====
    var g4 = S.g[3];
    var lx = 110, ly = 420, top = 130, vmax = 520000;
    function Y(v) { return ly - v / vmax * (ly - top); }
    el('line', { x1: lx, y1: ly, x2: 560, y2: ly, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [100000, 200000, 300000, 400000, 500000].forEach(function (v) {
      el('line', { x1: lx, y1: Y(v), x2: 560, y2: Y(v), stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, lx - 8, Y(v) + 5, (v / 10000) + ' 万', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'end' });
    });
    T(g4, lx - 8, top - 22, '粗利（円）', { 'font-size': 14, fill: C.muted });
    var BARS = [['過去の実績', 106348, '#fff', C.ink], ['単純な評価', 490502, '#FCEBDF', C.a], ['摂動法の補正', 124477, C.bsoft, C.b]];
    S.s4 = [];
    BARS.forEach(function (r, k) {
      var x0 = lx + 40 + k * 140;
      var rect = el('rect', { x: x0, y: ly, width: 90, height: 0, fill: r[2], stroke: r[3], 'stroke-width': 1.8 }, g4);
      var lab = T(g4, x0 + 45, Y(r[1]) - 10, r[1].toLocaleString('en-US'), { 'font-size': 14, 'font-weight': 700, fill: r[3], 'text-anchor': 'middle' });
      T(g4, x0 + 45, ly + 26, r[0], { 'font-size': 13.5, fill: r[3], 'text-anchor': 'middle', 'font-weight': 650 });
      S.s4.push({ rect: rect, lab: lab, v: r[1], k: k });
    });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, 'ビール 50 品目の価格最適化', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 176, '東京の中規模スーパー（5.2 節）', { 'font-size': 14, fill: C.muted });
    T(p4, PX, 236, '+361%', { 'font-size': 44, 'font-weight': 700, fill: C.a });
    T(p4, PX + 180, 236, '単純な評価', { 'font-size': 15, fill: C.a });
    T(p4, PX, 310, '+17%', { 'font-size': 44, 'font-weight': 700, fill: C.b });
    T(p4, PX + 180, 310, '摂動法の補正', { 'font-size': 15, fill: C.b });
    T(p4, PX, 360, m('h') + ' = 0.1、' + m('s') + ' = 100', { 'font-size': 14, fill: C.muted });
    T(p4, PX, 386, '実際に価格を変えた検証はない', { 'font-size': 14, fill: C.muted });
    T(g4, 940, 520, '出典：論文 5.2 節の本文の値', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '偏り', v: '楽観的', s: 'Proposition 1（線形・不偏でも）', col: C.a, bg: '#FCEBDF' },
      { x: 356, t: '補正', v: '摂動法', s: 'h → 0 で不偏（Proposition 4）', col: C.b, bg: C.bsoft },
      { x: 636, t: '実データ', v: '361% → 17%', s: 'ビール 50 品目の粗利の見込み', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 182, b.v, { 'font-size': 22, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'ICML 2018 · PMLR 80', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 352, 'Unbiased Objective Estimation in Predictive Optimization', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card, 76, 400, 'Shinji Ito · Akihiro Yabe · Ryohei Fujimaki (NEC Corporation)', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 436, 'https://proceedings.mlr.press/v80/ito18a.html', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    S.ly = ly; S.Y = Y;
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

    // Scene 1: bars grow
    S.b1.forEach(function (b) {
      var k = seg(t, b.t0, b.t0 + 1.0);
      var h = b.v * S.bh * k;
      b.r.setAttribute('y', (S.by - h).toFixed(1));
      b.r.setAttribute('height', h.toFixed(1));
    });

    // Scene 2: candidates appear, then the max is highlighted
    S.cand.forEach(function (c) { c.c.setAttribute('opacity', seg(t, 8.6 + c.k * 0.12, 9.0 + c.k * 0.12).toFixed(3)); });
    var hk = seg(t, 11.0, 11.6);
    S.hl.setAttribute('opacity', hk.toFixed(3));
    var gk = seg(t, 12.2, 12.8);
    S.gap.setAttribute('opacity', gk.toFixed(3));
    S.gapt.setAttribute('opacity', gk.toFixed(3));

    // Scene 3: tangent extends to gamma = 0
    var tk = seg(t, 19.6, 21.6);
    var x2 = S.tanStart.x + (S.tanEnd.x - S.tanStart.x) * tk;
    var y2 = S.tanStart.y + (S.tanEnd.y - S.tanStart.y) * tk;
    S.tan.setAttribute('x2', x2.toFixed(1));
    S.tan.setAttribute('y2', y2.toFixed(1));
    var ek = seg(t, 21.4, 21.9);
    S.est.setAttribute('opacity', ek.toFixed(3));
    S.estt.setAttribute('opacity', ek.toFixed(3));

    // Scene 4: bars
    S.s4.forEach(function (r) {
      var k = seg(t, 24.4 + r.k * 0.6, 25.4 + r.k * 0.6);
      var y = S.ly - (S.ly - S.Y(r.v)) * k;
      r.rect.setAttribute('y', y.toFixed(1));
      r.rect.setAttribute('height', (S.ly - y).toFixed(1));
      r.lab.setAttribute('opacity', seg(t, 25.4 + r.k * 0.6, 25.8 + r.k * 0.6).toFixed(3));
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
