// =====================================================================
// teaser-scenes.js — Badanidiyuru, Kleinberg & Slivkins, Bandits with
// Knapsacks (Journal of the ACM 65(3), 2018; arXiv:1305.2545v8).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1-3 are schematics (labelled 模式図); scene 2 draws the d-arm
// example of Sec. 1.1. Scene 4 lists the bounds of Sec. 1.2 / Thm 5.3.
// Scene 5 is the summary card.
// Colours: orange = best-fixed-arm policies and plain bandit thinking,
//          blue   = LP-mixture benchmark and PrimalDualBwK.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '腕を引くたびに報酬と資源の消費が出て、<span class="B">どれかの資源の予算が尽きたら終わる</span>。在庫の限られた動的価格はその例である。', en: '' },
    { ja: '<span class="A">最も良い腕を引き続けると報酬は B で止まる</span>が、<span class="B">腕を混ぜれば dB になる</span>例がある。基準は最適な動的方策である。', en: '' },
    { ja: '<span class="B">資源の費用を乗法的に更新し、推定費用あたりの報酬が最大の腕を引く</span>（PrimalDualBwK）。', en: '' },
    { ja: 'regret は <span class="B">Õ(√(m OPT) + OPT √(m/B))</span> で、下界と対数因子を除いて一致する。動的価格では Õ(B<sup>2/3</sup>)。', en: '' },
    { ja: '資源の制約つきのバンディットの一般の枠組みを作り、価格、調達、広告、収益管理に系として使える結果を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: pulls consume resources =====
    var g1 = S.g[0];
    var arms = ['価格 0.2', '価格 0.4', '価格 0.6', '価格 0.8'];
    arms.forEach(function (a, k) {
      var x = 70 + k * 120;
      el('rect', { x: x, y: 110, width: 100, height: 56, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g1);
      T(g1, x + 50, 144, a, { 'font-size': 14, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    });
    T(g1, 70, 96, '腕 = 買い手に示す価格', { 'font-size': 13.5, fill: C.muted });
    S.pick = el('rect', { x: 70, y: 110, width: 100, height: 56, rx: 10, fill: 'none', stroke: C.b, 'stroke-width': 3.2 }, g1);
    // resource gauges
    T(g1, 70, 236, '資源の残り', { 'font-size': 13.5, fill: C.muted });
    S.gauge = [];
    [['在庫 B', 260], ['買い手 T', 330]].forEach(function (r, k) {
      T(g1, 70, r[1] + 20, r[0], { 'font-size': 14, 'font-weight': 650, fill: C.ink });
      el('rect', { x: 170, y: r[1], width: 380, height: 28, rx: 6, fill: C.panel }, g1);
      S.gauge.push(el('rect', { x: 170, y: r[1], width: 380, height: 28, rx: 6, fill: k === 0 ? C.b : C.gray }, g1));
    });
    S.stop = T(g1, 170, 410, '在庫が尽きたら終わり', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '1 期の結果', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 190, '売れた：報酬 ' + m('p') + '、消費 (1, 1)', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 220, '売れない：報酬 0、消費 (0, 1)', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 272, '一般には ' + m('d') + ' 種類の資源と予算 ' + m('B') + '<tspan baseline-shift="sub" font-size="11">i</tspan>', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 302, '報酬と消費の分布は腕ごとに未知', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 350, '在庫つきの動的価格、調達、', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 374, '予算つきの広告配分などを含む', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図（価格の値は説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: fixed arm vs mixture =====
    var g2 = S.g[1];
    var lx = 110, ly = 410, top = 150;
    el('line', { x1: lx, y1: ly, x2: 540, y2: ly, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, lx - 8, top - 18, '報酬の合計（' + m('d') + ' = 3）', { 'font-size': 14, fill: C.muted });
    S.s2 = [
      { r: el('rect', { x: lx + 50, y: ly, width: 120, height: 0, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g2), v: 1, t0: 9.0 },
      { r: el('rect', { x: lx + 250, y: ly, width: 120, height: 0, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g2), v: 3, t0: 10.4 }
    ];
    S.l2 = [
      T(g2, lx + 110, ly - 260 / 3 - 12, m('B'), { 'font-size': 22, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' }),
      T(g2, lx + 310, ly - 260 - 12, m('dB') + ' = 3' + m('B'), { 'font-size': 22, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' })
    ];
    T(g2, lx + 110, ly + 26, '1 本の腕を引き続ける', { 'font-size': 13.5, fill: C.a, 'text-anchor': 'middle', 'font-weight': 650 });
    T(g2, lx + 310, ly + 26, '腕を順番に引く（混合）', { 'font-size': 13.5, fill: C.b, 'text-anchor': 'middle', 'font-weight': 650 });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '論文 1.1 節の例', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p2, PX, 190, '腕 ' + m('i') + ' は報酬 1 で資源 ' + m('i') + ' だけを使う', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 218, '各資源の予算は ' + m('B'), { 'font-size': 15, fill: C.ink });
    T(p2, PX, 268, '通常のバンディットの基準', { 'font-size': 15, fill: C.a });
    T(p2, PX, 292, '（最良の固定の腕）では足りない', { 'font-size': 15, fill: C.a });
    T(p2, PX, 340, '基準：最適な動的方策 OPT', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p2, PX, 366, '≤ 線形計画の緩和 OPT' + '<tspan baseline-shift="sub" font-size="11">LP</tspan>', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(g2, 940, 520, '模式図（論文 1.1 節の例を描いた）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.ly2 = ly; S.h2 = 260 / 3;

    // ===== Scene 3: resource costs and bang-per-buck =====
    var g3 = S.g[2];
    T(g3, 80, 120, '資源の費用（Hedge で更新）', { 'font-size': 14, fill: C.muted });
    S.cost = [];
    ['資源 1', '資源 2', '資源 3'].forEach(function (r, k) {
      var x = 100 + k * 90;
      el('line', { x1: x - 10, y1: 330, x2: x + 60, y2: 330, stroke: C.ink, 'stroke-width': 1.2 }, g3);
      S.cost.push(el('rect', { x: x, y: 300, width: 50, height: 30, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g3));
      T(g3, x + 25, 352, r, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g3, 80, 400, '腕ごとの 報酬の上限 / 推定費用', { 'font-size': 14, fill: C.muted });
    S.ratio = [];
    for (var k = 0; k < 3; k++) {
      var x = 100 + k * 90;
      var r = el('rect', { x: x, y: 420, width: 50, height: 30, rx: 6, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g3);
      T(g3, x + 25, 441, '腕 ' + (k + 1), { 'font-size': 13, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      S.ratio.push({ r: r, k: k });
    }
    var p3 = at(16.8, el('g', {}, g3));
    T(p3, PX, 140, 'PrimalDualBwK', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 180, '1. 報酬は上側、消費は下側の信頼限界', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 210, '2. 推定費用 = Σ 費用 × 消費', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 240, '3. 報酬 / 推定費用 が最大の腕を引く', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 270, '4. 消費した資源の費用を上げる', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 322, '費用は線形計画の双対変数にあたる', { 'font-size': 14.5, fill: C.b, 'font-weight': 650 });
    T(p3, PX, 352, '1 期の計算量 ' + m('O') + '(' + m('md') + ')', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '模式図（費用の動きは説明用）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: bounds =====
    var g4 = S.g[3];
    function card(g, x, y, w, h, t, v, s, col, bg) {
      el('rect', { x: x, y: y, width: w, height: h, rx: 12, fill: bg, stroke: col, 'stroke-width': 1.8 }, g);
      T(g, x + 20, y + 32, t, { 'font-size': 14.5, 'font-weight': 700, fill: col });
      T(g, x + 20, y + 74, v, { 'font-size': 24, 'font-weight': 700, fill: col });
      T(g, x + 20, y + 104, s, { 'font-size': 13, fill: C.muted });
    }
    var c1 = at(24.6, el('g', {}, g4));
    card(c1, 70, 110, 820, 120, '上界（PrimalDualBwK、Theorem 5.3）', 'Õ( √(' + m('m') + ' OPT) + OPT √(' + m('m') + ' / ' + m('B') + ') )', m('m') + '：腕の数、' + m('B') + '：最小の予算。' + m('B') + ' = ' + m('T') + ' なら通常のバンディットの最適な regret', C.b, C.bsoft);
    var c2 = at(26.0, el('g', {}, g4));
    card(c2, 70, 250, 400, 120, '下界（6 節）', '多重対数を除いて一致', '任意の (' + m('m') + ', ' + m('B') + ', OPT) で避けられない', C.ink, '#fff');
    var c3 = at(27.4, el('g', {}, g4));
    card(c3, 490, 250, 400, 120, '動的価格（在庫 ' + m('B') + '）', 'Õ(' + m('B') + sup('2/3') + ')', '最適な動的方策に対する regret（8.1 節）', C.b, C.bsoft);
    var c4 = at(28.8, el('g', {}, g4));
    T(c4, 70, 420, 'ネットワーク収益管理：予算を γ 倍すると regret は √γ 倍（Besbes &amp; Zeevi 2012 の γ' + sup('2/3') + ' を改善）', { 'font-size': 14.5, fill: C.ink });
    T(g4, 940, 520, '出典：論文 1.2 節、Theorem 5.3、8.1 節', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var cd = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: 'モデル', v: 'BwK', s: '資源の予算つきのバンディット', col: C.b, bg: C.bsoft },
      { x: 356, t: 'アルゴリズム', v: 'PrimalDualBwK', s: 'BalancedExploration も', col: C.b, bg: C.bsoft },
      { x: 636, t: '動的価格', v: 'Õ(B' + sup('2/3') + ')', s: '下界と一致', col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, cd);
      T(cd, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(cd, b.x + 126, 182, b.v, { 'font-size': 22, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(cd, b.x + 126, 212, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, cd);
    T(cd, 76, 304, 'Journal of the ACM 65(3) · 2018 · arXiv:1305.2545（FOCS 2013）', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(cd, 76, 352, 'Bandits with Knapsacks', { 'font-size': 32, 'font-weight': 700, fill: C.ink });
    T(cd, 76, 400, 'Ashwinkumar Badanidiyuru · Robert Kleinberg · Aleksandrs Slivkins', { 'font-size': 14.5, fill: C.muted });
    T(cd, 76, 436, 'https://doi.org/10.1145/3164539', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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

    // Scene 1: the chosen arm moves, inventory drains faster than buyers
    var u = seg(t, 1.5, 6.5);
    var arm = Math.min(3, Math.floor(Math.max(0, t - 1.5) / 1.2) % 4);
    S.pick.setAttribute('x', 70 + arm * 120);
    S.gauge[0].setAttribute('width', (380 * (1 - u)).toFixed(1));
    S.gauge[1].setAttribute('width', (380 * (1 - 0.4 * u)).toFixed(1));
    S.stop.setAttribute('opacity', seg(t, 6.4, 6.9).toFixed(3));

    // Scene 2: bars
    S.s2.forEach(function (b, k) {
      var kk = seg(t, b.t0, b.t0 + 1.2);
      var h = b.v * S.h2 * kk;
      b.r.setAttribute('y', (S.ly2 - h).toFixed(1));
      b.r.setAttribute('height', h.toFixed(1));
      S.l2[k].setAttribute('opacity', seg(t, b.t0 + 1.0, b.t0 + 1.4).toFixed(3));
    });

    // Scene 3: costs oscillate; highlighted arm follows the cheapest resource mix
    var ph = Math.max(0, t - 17.5);
    var cs = [0, 1, 2].map(function (k) { return 0.5 + 0.45 * Math.sin(ph * 1.3 + k * 2.1); });
    S.cost.forEach(function (r, k) {
      var h = 20 + 110 * cs[k];
      r.setAttribute('y', (330 - h).toFixed(1));
      r.setAttribute('height', h.toFixed(1));
    });
    var best = 0;
    for (var k = 1; k < 3; k++) if (cs[k] < cs[best]) best = k;
    S.ratio.forEach(function (o) {
      var on = o.k === best && t > 17.5;
      o.r.setAttribute('fill', on ? C.bsoft : '#fff');
      o.r.setAttribute('stroke', on ? C.b : C.ink);
      o.r.setAttribute('stroke-width', on ? 3 : 1.6);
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
