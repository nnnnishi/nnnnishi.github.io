// =====================================================================
// teaser-scenes.js — Miao, Qi, Shi & Lin, Personalized Pricing with Invalid
// Instrumental Variables: Identification, Estimation, and Policy Learning
// (arXiv:2302.12670v2).
// Player: shared ../../../assets/teaser-engine.js.
// Scene 1: Example 1 (values 4.5 vs 5.125, Sec. 2.2). Scene 2: causal graph
// schematic. Scene 3: heteroskedasticity schematic (Remark 1). Scene 4:
// two-stage PRINT schematic (Algorithm 1). Scene 5: Table 1 revenues.
// Colours: orange = confounding, exclusion violation, naive methods;
//          blue = PRINT and its identifying variation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '需要が強いときに高い価格を付けていた記録では、<span class="A">高い価格ほど収益が高く見え、素朴に選んだ価格は最適より劣る</span>。', en: '' },
    { ja: '価格の分野の操作変数（APR など）は価格を動かすが、<span class="A">収益にも直接効くので除外制約を満たさない</span>。', en: '' },
    { ja: '<span class="B">操作変数が価格の分散を動かす</span>ことと、見えない価格反応と価格ルールの直交性から、最適な個別価格を識別する。', en: '' },
    { ja: '<span class="B">PRINT</span> は、第 1 段の回帰をクロスフィッティングし、第 2 段でモーメント制約を敵対的に検定する min-max 問題を解く。', en: '' },
    { ja: '自動車ローンのデータで、<span class="B">PRINT の収益は過去の方策を 7.2% 上回り</span>、<span class="A">交絡を補正しない方法は過去の方策に届かなかった</span>。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function node(g, x, y, lab, col, fill) {
    el('circle', { cx: x, cy: y, r: 34, fill: fill || '#FFFFFF', stroke: col, 'stroke-width': 2.4 }, g);
    T(g, x, y + 7, lab, { 'font-size': 20, 'font-weight': 700, fill: col, 'text-anchor': 'middle' });
  }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
    var sx = x1 + ux * 38, sy = y1 + uy * 38, ex = x2 - ux * 40, ey = y2 - uy * 40;
    var gg = el('g', {}, g);
    el('line', { x1: sx, y1: sy, x2: ex, y2: ey, stroke: col, 'stroke-width': 2.6, 'stroke-dasharray': dash || '' }, gg);
    var px = -uy, py = ux;
    el('polygon', { points: (ex + ux * 10) + ',' + (ey + uy * 10) + ' ' + (ex + px * 6) + ',' + (ey + py * 6) + ' ' + (ex - px * 6) + ',' + (ey - py * 6), fill: col }, gg);
    return gg;
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: Example 1 =====
    var g1 = S.g[0];
    var base = 420;
    el('line', { x1: 80, y1: base, x2: 540, y2: base, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, 80, 120, '方策の本当の価値（例 1）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s1 = [];
    [['素朴：常に 3', 4.5, C.a], ['最適な個別価格', 5.125, C.b]].forEach(function (b, i) {
      var x = 150 + i * 200;
      var r = el('rect', { x: x, y: base, width: 110, height: 0, rx: 4, fill: b[2] }, g1);
      var v = el('text', { x: x + 55, y: base - 8, 'font-size': 20, 'font-weight': 700, fill: b[2], 'text-anchor': 'middle' }, g1);
      v.textContent = String(b[1]);
      T(g1, x + 55, base + 28, b[0], { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
      S.s1.push({ r: r, v: v, h: b[1] * 50, i: i });
    });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '見えない交絡 ' + m('U'), { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p1, PX, 192, m('Y') + ' = (4 + ' + m('X') + ' + ' + m('U') + ')' + m('P') + ' − ' + m('P') + '²', { 'font-size': 16, fill: C.ink });
    T(p1, PX, 236, m('U') + ' = 1 なら ' + m('P') + ' = 3', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 262, m('U') + ' = −1 なら ' + m('P') + ' = 1', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 310, '記録では高い価格ほど', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p1, PX, 336, '収益が高く見える', { 'font-size': 15, 'font-weight': 650, fill: C.a });

    // ===== Scene 2: invalid IV graph =====
    var g2 = S.g[1];
    node(g2, 120, 300, 'G', C.ink);
    node(g2, 300, 300, 'P', C.ink);
    node(g2, 480, 300, 'Y', C.ink);
    node(g2, 390, 160, 'U', C.muted, '#F2F4F7');
    arrow(g2, 120, 300, 300, 300, C.ink);
    arrow(g2, 300, 300, 480, 300, C.ink);
    arrow(g2, 390, 160, 300, 300, C.muted);
    arrow(g2, 390, 160, 480, 300, C.muted);
    T(g2, 120, 360, 'APR など', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, 300, 360, '価格', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, 480, 360, '収益', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, 390, 112, '見えない要因', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s2Direct = at(10.5, el('g', {}, g2));
    el('path', { d: 'M150,330 C220,440 380,440 450,330', fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, S.s2Direct);
    el('polygon', { points: '450,330 452,346 440,340', fill: C.a }, S.s2Direct);
    T(S.s2Direct, 300, 452, '直接の効果（除外制約の破れ）', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '標準的な IV の条件', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p2, PX, 192, '・関連性：' + m('G') + ' が ' + m('P') + ' を動かす', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 220, '・独立性：' + m('G') + ' と ' + m('U') + ' が独立', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 248, '・除外制約：' + m('P') + ' 経由でのみ ' + m('Y'), { 'font-size': 15, fill: C.ink });
    T(p2, PX, 300, '価格を決める変数は', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p2, PX, 326, '契約や収益にも直接効く', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: heteroskedastic price =====
    var g3 = S.g[2];
    var ox = 80, oy = 420;
    el('line', { x1: ox, y1: oy, x2: 540, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ox, y1: oy, x2: ox, y2: 110, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 540, oy + 30, '操作変数 ' + m('G'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, ox + 8, 118, '価格 ' + m('P'), { 'font-size': 15, fill: C.muted });
    var rng = H.rng(11);
    S.s3Dots = [];
    for (var k = 0; k < 90; k++) {
      var gx = rng();
      var z = (rng() + rng() + rng() - 1.5) * 1.6;
      var mean = 330 - gx * 120;
      var sd = 12 + gx * 70;
      var d = el('circle', { cx: ox + 20 + gx * 430, cy: mean + z * sd, r: 4, fill: C.b, opacity: 0 }, g3);
      S.s3Dots.push({ d: d, k: k });
    }
    S.s3Band = el('path', { d: 'M100,' + (330 - 12 * 1.6) + ' L530,' + (210 - 82 * 1.6) + ' L530,' + (210 + 82 * 1.6) + ' L100,' + (330 + 12 * 1.6) + ' Z', fill: C.bsoft, stroke: C.b, 'stroke-width': 1.2, 'stroke-dasharray': '5 4', opacity: 0 }, g3);
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '識別に使う変化', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 192, '平均のずれは残差で消える', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 220, m('G') + ' が価格の分散を動かす：', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 252, 'Cov{' + m('G') + ', Var(' + m('P') + ' | ' + m('G') + ', ' + m('X') + ')} ≠ 0', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 304, '部分情報の直交性：', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 330, '見えない価格反応は', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 356, '価格ルールに使われない', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(g3, 940, 520, '模式図（Remark 1 の条件を図にしたもの）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: PRINT two stages =====
    var g4 = S.g[3];
    S.s4a = at(24.6, el('g', {}, g4));
    el('rect', { x: 70, y: 130, width: 460, height: 110, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.6 }, S.s4a);
    T(S.s4a, 90, 162, '第 1 段：教師あり学習＋クロスフィッティング', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
    T(S.s4a, 90, 196, 'E[' + m('G') + ' | ' + m('X') + ']、E[' + m('G') + '² | ' + m('X') + ']、E[' + m('P') + ' | ' + m('X') + ', ' + m('G') + ']', { 'font-size': 15, fill: C.ink });
    T(S.s4a, 90, 224, '任意の回帰で推定し、残差を作る', { 'font-size': 14, fill: C.muted });
    S.s4b = at(26.2, el('g', {}, g4));
    el('rect', { x: 70, y: 270, width: 460, height: 150, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, S.s4b);
    T(S.s4b, 90, 302, '第 2 段：零和ゲーム', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(S.s4b, 90, 340, 'min' + '<tspan baseline-shift="sub" font-size="11">α</tspan> max' + '<tspan baseline-shift="sub" font-size="11">f</tspan>  （8 本のモーメントの違反）− 罰則', { 'font-size': 15, fill: C.ink });
    T(S.s4b, 90, 372, 'α = (β' + '<tspan baseline-shift="sub" font-size="11">p,1</tspan>, β' + '<tspan baseline-shift="sub" font-size="11">p,2</tspan>, …)：RKHS・ニューラルネット', { 'font-size': 14.5, fill: C.ink });
    T(S.s4b, 90, 402, 'f：違反を見つける敵対的な関数', { 'font-size': 14.5, fill: C.ink });
    var p4 = at(28.0, el('g', {}, g4));
    T(p4, PX, 170, '個別価格', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p4, PX, 214, 'π(' + m('X') + ') = clip(−β' + '<tspan baseline-shift="sub" font-size="11">p,1</tspan> / 2β' + '<tspan baseline-shift="sub" font-size="11">p,2</tspan>)', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p4, PX, 268, 'regret ≤ 係数誤差の 2 乗', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 294, '（Theorem 3）', { 'font-size': 14, fill: C.muted });
    T(g4, 940, 520, '模式図（Algorithm 1 を簡略化）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Table 1 =====
    var g5 = S.g[4];
    var bars = [['ベンチマーク', 1.1062, C.ink], ['過去の方策', 0.8318, C.gray], ['PRINT', 0.8921, C.b], ['Kallus & Zhou', 0.1452, C.a], ['直接回帰', 0.0456, C.a]];
    el('line', { x1: 200, y1: 130, x2: 200, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g5);
    T(g5, 200, 112, '収益（千ドル、テスト 148,085 件）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s5 = [];
    bars.forEach(function (b, i) {
      var y = 145 + i * 58;
      T(g5, 190, y + 27, b[0].replace('&', '&amp;'), { 'font-size': 14.5, 'font-weight': 650, fill: b[2] === C.gray ? C.ink : b[2], 'text-anchor': 'end' });
      var r = el('rect', { x: 200, y: y, width: 0, height: 38, rx: 4, fill: b[2] }, g5);
      var v = el('text', { x: 210, y: y + 26, 'font-size': 15, 'font-weight': 700, fill: C.ink }, g5);
      v.textContent = b[1].toFixed(4);
      S.s5.push({ r: r, v: v, w: b[1] * 300, i: i });
    });
    var p5 = at(35.0, el('g', {}, g5));
    T(p5, PX + 30, 170, '過去の方策比', { 'font-size': 15, fill: C.ink });
    T(p5, PX + 30, 210, '+7.2%', { 'font-size': 32, 'font-weight': 700, fill: C.b });
    T(p5, PX + 30, 256, 'ベンチマークの 80.6%', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p5, PX + 30, 306, '当てはめたロジスティック', { 'font-size': 14, fill: C.muted });
    T(p5, PX + 30, 330, '需要の上での評価', { 'font-size': 14, fill: C.muted });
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

    S.s1.forEach(function (b) {
      var h = b.h * seg(t, 2.0 + b.i * 1.5, 3.2 + b.i * 1.5);
      b.r.setAttribute('y', (420 - h).toFixed(1));
      b.r.setAttribute('height', h.toFixed(1));
      b.v.setAttribute('y', (412 - h).toFixed(1));
      b.v.setAttribute('opacity', seg(t, 3.0 + b.i * 1.5, 3.5 + b.i * 1.5).toFixed(3));
    });

    S.s3Dots.forEach(function (d) { d.d.setAttribute('opacity', seg(t, 16.6 + d.k * 0.025, 17.0 + d.k * 0.025).toFixed(3)); });
    S.s3Band.setAttribute('opacity', (0.8 * seg(t, 19.5, 20.3)).toFixed(3));

    S.s5.forEach(function (b) {
      var w = b.w * seg(t, 32.6 + b.i * 0.5, 33.8 + b.i * 0.5);
      b.r.setAttribute('width', w.toFixed(1));
      b.v.setAttribute('x', (210 + w).toFixed(1));
      b.v.setAttribute('opacity', seg(t, 33.4 + b.i * 0.5, 33.9 + b.i * 0.5).toFixed(3));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 38.5
  });
})();
