// =====================================================================
// teaser-scenes.js — Chen, Simchi-Levi & Wang, Utility Fairness in
// Contextual Dynamic Pricing with Demand Learning (Management Science,
// arXiv:2311.16528).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1-4 are schematics (labelled 模式図). Scene 5 summarises
// Theorems 1, 3 and 4 and the fitted slope -0.28 (Sec. 5.4) with the title.
// Colours: orange = unconstrained prices / co-linearity / T^{2/3} barrier;
//          blue   = utility fairness, linear fair policy, explore-then-UCB.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '<span class="B">効用の公平性</span>：特徴量が違っても、価格の影響を除いた基準効用が近い顧客には近い価格を出す。', en: '' },
    { ja: '需要が分かっていれば、最適な公平な方策は<span class="B">傾き δ<sub>0</sub> の直線</span>になり、切片だけを選べばよい。', en: '' },
    { ja: 'その直線上で価格を出すと<span class="A">特徴量と価格が共線</span>になり、需要を推定できない。regret の下界は <span class="A">Ω(T<sup>2/3</sup>)</span>。', en: '' },
    { ja: '最初の T<sup>2/3</sup> 回は2つの価格で実験して推定し、残りは<span class="B">切片の候補を腕とする UCB</span> で選ぶ。', en: '' },
    { ja: '全期間で公平性を守りながら regret は <span class="B">O(T<sup>2/3</sup>)</span>。下界と次数が一致する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 16) + '">' + s + '</tspan>'; }

  var PL = { x0: 90, x1: 540, y0: 420, y1: 140 };
  function px(u) { return PL.x0 + u * (PL.x1 - PL.x0); }
  function py(v) { return PL.y0 - v * (PL.y0 - PL.y1); }
  function axes(g, xl, yl) {
    el('line', { x1: PL.x0, y1: PL.y0, x2: PL.x1 + 14, y2: PL.y0, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: PL.x0, y1: PL.y0, x2: PL.x0, y2: PL.y1 - 26, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, PL.x0 - 6, PL.y1 - 36, yl, { 'font-size': 15, fill: C.muted });
    T(g, PL.x1 + 14, PL.y0 + 34, xl, { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
  }
  function pstar(u) { return 0.08 + 0.85 * (1 - Math.exp(-2.6 * u)) / (1 - Math.exp(-2.6)); }
  var D0 = 0.42, PI0 = 0.30;
  function fair(u) { return PI0 + D0 * u; }

  function build(svg) {
    var St = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: definition =====
    var g1 = St.g[0];
    var custs = [
      { x: 100, y: 170, f: ['20 代', '都市'], u: 0.62 },
      { x: 100, y: 330, f: ['60 代', '郊外'], u: 0.60 },
      { x: 400, y: 250, f: ['40 代', '都市'], u: 0.15 }
    ];
    St.s1Cards = custs.map(function (c, i) {
      var g = at(0.6 + i * 0.5, el('g', {}, g1));
      el('rect', { x: c.x, y: c.y, width: 190, height: 96, rx: 10, fill: i < 2 ? C.bsoft : C.panel, stroke: i < 2 ? C.b : C.hair, 'stroke-width': 1.6 }, g);
      T(g, c.x + 14, c.y + 26, '特徴量 ' + m('x') + '：' + c.f.join('・'), { 'font-size': 13.5, fill: C.ink });
      T(g, c.x + 14, c.y + 56, '基準効用 ' + m('u') + ' = ' + c.u.toFixed(2), { 'font-size': 15, 'font-weight': 700, fill: i < 2 ? C.b : C.ink });
      T(g, c.x + 14, c.y + 80, '価格 ' + (i < 2 ? (i === 0 ? '¥560' : '¥552') : '¥360'), { 'font-size': 13.5, fill: C.muted });
      return g;
    });
    var br = at(3.0, el('g', {}, g1));
    el('path', { d: 'M298,218 C336,230 336,370 298,378', fill: 'none', stroke: C.b, 'stroke-width': 2.2 }, br);
    T(br, 324, 304, '近い価格', { 'font-size': 14, 'font-weight': 700, fill: C.b });
    var p1 = at(1.2, el('g', {}, g1));
    T(p1, PX, 150, 'δ' + sub('', '0') + '-効用公平（Definition 1）', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p1, PX, 190, '|π(' + m('x') + ') − π(' + m('x′') + ')| ≤ δ' + sub('', '0') + ' |(' + m('x') + ' − ' + m('x′') + ')' + sup('⊤', 12) + 'θ' + sub('', '0') + '|', { 'font-size': 15.5, fill: C.ink });
    var p1b = at(4.0, el('g', {}, g1));
    T(p1b, PX, 246, '特定の属性ではなく、特徴量の', { 'font-size': 14.5, fill: C.ink });
    T(p1b, PX, 272, 'ベクトル全体を効用を通じて比べる', { 'font-size': 14.5, fill: C.ink });
    T(p1b, PX, 318, 'δ' + sub('', '0') + ' が小さいほど厳しい制約', { 'font-size': 14.5, fill: C.muted });
    T(p1b, PX, 344, '需要は ' + m('f') + '(' + m('x') + sup('⊤', 12) + 'θ' + sub('', '0') + ' − α' + sub('', '0') + m('p') + ')', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図（数値は架空）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: optimal fair policy is linear =====
    var g2 = St.g[1];
    axes(g2, '基準効用 ' + m('u'), '価格');
    var pp = [];
    for (var i = 0; i <= 40; i++) { var u = i / 40; pp.push(px(u).toFixed(1) + ',' + py(pstar(u)).toFixed(1)); }
    el('path', { d: 'M' + pp.join(' L'), fill: 'none', stroke: C.a, 'stroke-width': 2.6, 'stroke-dasharray': '7 5' }, g2);
    T(g2, px(0.55), py(pstar(0.55)) - 14, '制約なしの最適な価格 ' + m('p') + '*(' + m('u') + ')', { 'font-size': 14, fill: C.a, 'text-anchor': 'end' });
    St.s2Line = el('line', { x1: px(0), y1: py(fair(0)), x2: px(0), y2: py(fair(0)), stroke: C.b, 'stroke-width': 3.6 }, g2);
    St.s2Int = el('circle', { cx: px(0), cy: py(fair(0)), r: 7, fill: C.b, opacity: 0 }, g2);
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 160, '需要が既知のとき（Theorem 1）', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p2, PX, 198, '・最適な方策は単調に増える', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 226, '・δ' + sub('', '0') + ' ≤ σ' + sub('', 'u') + '/M' + sub('', 'r') + ' なら', { 'font-size': 14.5, fill: C.ink });
    var p2b = at(11.6, el('g', {}, g2));
    T(p2b, PX, 272, 'ϖ*(' + m('u') + ') = π' + sub('', '0') + ' + δ' + sub('', '0') + m('u'), { 'font-size': 24, 'font-weight': 700, fill: C.b });
    T(p2b, PX, 312, '傾きは上限 δ' + sub('', '0') + ' に張りつき、', { 'font-size': 14.5, fill: C.ink });
    T(p2b, PX, 338, '選ぶのは切片 π' + sub('', '0') + ' だけ', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: co-linearity =====
    var g3 = St.g[2];
    axes(g3, '基準効用 ' + m('x') + sup('⊤', 12) + 'θ（特徴量）', '出した価格 ' + m('p'));
    var rng = H.rng(7);
    St.s3Dots = [];
    for (var k = 0; k < 34; k++) {
      var uu = 0.05 + 0.9 * rng();
      var on = fair(uu);
      var off = Math.min(0.95, Math.max(0.05, on + (rng() - 0.5) * 0.6));
      var d = el('circle', { cx: px(uu), cy: py(on), r: 5.5, fill: C.a, opacity: 0 }, g3);
      St.s3Dots.push({ d: d, on: py(on), off: py(off) });
    }
    el('line', { x1: px(0), y1: py(fair(0)), x2: px(1), y2: py(fair(1)), stroke: C.b, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g3);
    var p3 = at(16.8, el('g', {}, g3));
    T(p3, PX, 150, 'ジレンマ（Theorem 3）', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p3, PX, 188, '・直線上で価格を出すと ' + m('p') + ' が ' + m('x') + ' の', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 212, '　線形関数になり θ と α を分けられない', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 246, '・ばらつかせると最適な構造から外れる', { 'font-size': 14.5, fill: C.ink });
    var p3b = at(20.4, el('g', {}, g3));
    T(p3b, PX, 306, 'Ω(T' + sup('2/3', 18) + ')', { 'font-size': 40, 'font-weight': 700, fill: C.a });
    T(p3b, PX, 346, '線形需要でも成り立つ下界', { 'font-size': 14.5, fill: C.ink });
    T(p3b, PX, 372, '（多くの価格の問題は √T や log T）', { 'font-size': 14, fill: C.muted });
    T(g3, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: algorithm =====
    var g4 = St.g[3];
    var tl = { x0: 80, x1: 880, y: 150 };
    var split = tl.x0 + (tl.x1 - tl.x0) * 0.3;
    el('rect', { x: tl.x0, y: tl.y - 22, width: split - tl.x0, height: 44, rx: 8, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.4 }, g4);
    el('rect', { x: split, y: tl.y - 22, width: tl.x1 - split, height: 44, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, g4);
    T(g4, (tl.x0 + split) / 2, tl.y + 6, '価格実験 ⌈T' + sup('2/3', 12) + '⌉ 回', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(g4, (split + tl.x1) / 2, tl.y + 6, 'UCB（残りの期間）', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    St.s4Cursor = el('line', { x1: tl.x0, y1: tl.y - 34, x2: tl.x0, y2: tl.y + 34, stroke: C.ink, 'stroke-width': 2.4 }, g4);
    var l1 = at(24.6, el('g', {}, g4));
    T(l1, tl.x0, 212, '全員に p̲ か p̄ を', { 'font-size': 14.5, fill: C.ink });
    T(l1, tl.x0, 236, '確率 1/2 ずつ出す', { 'font-size': 14.5, fill: C.ink });
    T(l1, tl.x0, 268, '→ 最尤推定で θ̂, α̂', { 'font-size': 14.5, 'font-weight': 700, fill: C.a });
    // UCB arms: K intercepts
    var ax0 = split + 20, aw = 46, ag = 12, nk = 8;
    St.s4Arms = [];
    var mu = [0.35, 0.5, 0.66, 0.8, 0.88, 0.74, 0.55, 0.4];
    for (var j = 0; j < nk; j++) {
      var bx = ax0 + j * (aw + ag);
      var r = el('rect', { x: bx, y: 420, width: aw, height: 0, rx: 5, fill: j === 4 ? C.b : C.panel, stroke: j === 4 ? C.b : C.hair, 'stroke-width': 1.4 }, g4);
      T(g4, bx + aw / 2, 444, 'π' + sub('', String(j + 1)), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      St.s4Arms.push({ r: r, mu: mu[j] });
    }
    el('line', { x1: ax0 - 8, y1: 420, x2: ax0 + nk * (aw + ag), y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var l2 = at(27.0, el('g', {}, g4));
    T(l2, split + 20, 212, '方策 π' + sub('t', '') + '(' + m('x') + ') = π' + sub('', 'k') + ' + δ̃' + sub('', '0') + m('x') + sup('⊤', 11) + 'θ̂', { 'font-size': 15, fill: C.ink });
    T(l2, split + 20, 240, '切片の候補 K = ⌈T' + sup('1/3', 11) + '⌉ 個を腕とする UCB', { 'font-size': 14.5, fill: C.ink });
    T(l2, split + 20, 268, 'δ̃' + sub('', '0') + ' は推定誤差の分だけ小さくして公平性を守る', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(g4, 940, 520, '模式図（論文 Algorithm 1）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: summary + title =====
    var g5 = St.g[4];
    var card = at(32.3, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '公平な最適方策', v: 'π₀ + δ₀u', s: 'Theorem 1（δ₀ ≤ σᵤ/Mᵣ）', col: C.b, bg: C.bsoft },
      { x: 356, t: '下界', v: 'Ω(T²ᐟ³)', s: 'Theorem 3（線形需要）', col: C.a, bg: '#FCEBDF' },
      { x: 636, t: 'Algorithm 1', v: 'O(T²ᐟ³)', s: 'Theorem 4・実験の傾き T^0.72', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 100, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 132, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 174, b.v, { 'font-size': 26, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 204, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 256, x2: 888, y2: 256, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 294, 'Management Science · 2026 · arXiv:2311.16528', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 338, 'Utility Fairness in Contextual Dynamic Pricing', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card, 76, 372, 'with Demand Learning', { 'font-size': 26, 'font-weight': 700, fill: C.ink });
    T(card, 76, 414, 'Xi Chen (NYU Stern) · David Simchi-Levi (MIT) · Yining Wang (UT Dallas)', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 450, 'https://doi.org/10.1287/mnsc.2023.03956', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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

    // Scene 2: draw fair line
    var k2 = seg(t, 9.4, 11.4);
    St.s2Line.setAttribute('x2', px(k2).toFixed(1));
    St.s2Line.setAttribute('y2', py(fair(k2)).toFixed(1));
    St.s2Int.setAttribute('opacity', seg(t, 11.6, 12.2).toFixed(3));

    // Scene 3: dots first on the line (co-linear), then scattered (exploration)
    var k3a = seg(t, 16.6, 17.6), k3b = seg(t, 19.0, 20.4) * (1 - seg(t, 21.8, 23.0));
    St.s3Dots.forEach(function (d) {
      d.d.setAttribute('opacity', (0.85 * k3a).toFixed(3));
      d.d.setAttribute('cy', (d.on + (d.off - d.on) * k3b).toFixed(1));
      d.d.setAttribute('fill', k3b > 0.5 ? C.muted : C.a);
    });

    // Scene 4: timeline cursor and UCB bars
    var k4 = seg(t, 24.4, 30.8);
    var x = 80 + 800 * k4;
    St.s4Cursor.setAttribute('x1', x.toFixed(1));
    St.s4Cursor.setAttribute('x2', x.toFixed(1));
    var kb = seg(t, 27.2, 30.8);
    St.s4Arms.forEach(function (a) {
      var h = 150 * (a.mu * kb + 0.15 * (1 - kb) * (a.mu > 0 ? 1 : 0));
      a.r.setAttribute('y', (420 - h).toFixed(1));
      a.r.setAttribute('height', h.toFixed(1));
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
