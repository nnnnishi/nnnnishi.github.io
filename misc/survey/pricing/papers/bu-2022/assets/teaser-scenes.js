// =====================================================================
// teaser-scenes.js — Bu, Simchi-Levi & Xu, Online Pricing with Offline
// Data: Phase Transition and Inverse Square Law (Management Science 2022,
// arXiv:1910.08693).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–4 are schematics (labelled 模式図); the curves in scenes 2–3
// are drawn from the rates in Corollary 1 ignoring constants and logs.
// Scene 5 summarises Theorems 1–4 with the title card.
// Colours: orange = location delta of offline data, the inverse-square
//                   penalty when historical prices sit near p*;
//          blue   = offline sample size / dispersion, O3FU, phase transition.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '販売の前に過去の価格と需要の記録がある。その価値は<span class="B">件数 n</span>、<span class="B">ばらつき σ</span>、<span class="A">最適価格との距離 δ</span> で決まる。', en: '' },
    { ja: '過去のデータを増やすと、regret の減り方が段階的に切り替わる（<span class="B">相転移</span>）。', en: '' },
    { ja: '過去の価格が最適価格に<span class="A">近いほど</span> regret は大きい。regret は δ² に反比例する（<span class="A">逆二乗則</span>）。', en: '' },
    { ja: '<span class="B">O3FU</span> は過去のデータを含む信頼楕円体の中で、最も楽観的な収益曲線の最大点を価格にする。δ を知らなくてよい。', en: '' },
    { ja: '最適な regret は <span class="B">√T ∧ T / (nσ² + (n∧T)δ²)</span>。上界と下界が対数因子を除いて一致する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 16) + '">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };
    var rnd = H.rng(7);

    // ===== Scene 1: offline data cloud on a price-demand plane =====
    var g1 = S.g[0];
    var ox = 90, oy = 430, W = 450, Hh = 290;
    el('line', { x1: ox, y1: oy, x2: ox + W, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - Hh, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox + W, oy + 30, '価格 ' + m('p'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g1, ox + 8, oy - Hh - 8, '需要 ' + m('D'), { 'font-size': 15, fill: C.muted });
    // demand line D = a + b p
    function dy(px) { return oy - (Hh - 30) + (px - ox) * 0.5; }
    S.s1Line = el('line', { x1: ox + 10, y1: dy(ox + 10), x2: ox + W - 20, y2: dy(ox + W - 20), stroke: C.gray, 'stroke-width': 2, 'stroke-dasharray': '6 4', opacity: 0 }, g1);
    var phat = ox + 120, pstar = ox + 300;
    S.s1Pts = [];
    for (var i = 0; i < 26; i++) {
      var x = phat + (rnd() - 0.5) * 56;
      var y = dy(x) + (rnd() - 0.5) * 70;
      S.s1Pts.push(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 4.5, fill: C.b, opacity: 0 }, g1));
    }
    var mk = at(3.2, el('g', {}, g1));
    el('line', { x1: phat, y1: oy, x2: phat, y2: oy + 10, stroke: C.a, 'stroke-width': 2 }, mk);
    T(mk, phat, oy + 30, m('p̂') + '（過去の平均）', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    el('line', { x1: pstar, y1: oy, x2: pstar, y2: oy + 10, stroke: C.ink, 'stroke-width': 2 }, mk);
    T(mk, pstar, oy + 30, m('p') + '*', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    el('line', { x1: phat, y1: oy - 18, x2: pstar, y2: oy - 18, stroke: C.a, 'stroke-width': 2.5 }, mk);
    T(mk, (phat + pstar) / 2, oy - 26, 'δ', { 'font-size': 17, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '過去のデータの 3 つの量', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 196, '件数 ' + m('n'), { 'font-size': 16, 'font-weight': 700, fill: C.b });
    T(p1, PX, 220, '　多いほど推定が良い', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 260, 'ばらつき ' + m('σ'), { 'font-size': 16, 'font-weight': 700, fill: C.b });
    T(p1, PX, 284, '　過去の価格の標準偏差', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 324, '位置 ' + m('δ') + ' = |' + m('p̂') + ' − ' + m('p') + '*|', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    T(p1, PX, 348, '　売り手は知らない', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 396, '需要 ' + sub('D', 't') + ' = α* + β*' + sub('p', 't') + ' + ' + sub('ε', 't'), { 'font-size': 15, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: phase transition (log-log) =====
    var g2 = S.g[1];
    var ax = 110, ay = 430, aw = 440, ah = 280;
    el('line', { x1: ax, y1: ay, x2: ax + aw, y2: ay, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ax, y1: ay, x2: ax, y2: ay - ah, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ax + aw, ay + 50, '過去のデータの件数 ' + m('n') + '（対数）', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ax + 8, ay - ah - 8, '最適な regret（対数）', { 'font-size': 14.5, fill: C.muted });
    var x1 = ax + 150, x2 = ax + 330, yTop = ay - 230, yBot = ay - 40;
    S.s2Bands = [
      el('rect', { x: ax, y: ay - ah, width: 150, height: ah, fill: C.panel, opacity: 0 }, g2),
      el('rect', { x: x1, y: ay - ah, width: 180, height: ah, fill: C.bsoft, opacity: 0 }, g2),
      el('rect', { x: x2, y: ay - ah, width: aw - 330, height: ah, fill: C.panel, opacity: 0 }, g2)
    ];
    S.s2Path = el('path', { d: 'M' + ax + ',' + yTop + ' L' + x1 + ',' + yTop + ' L' + x2 + ',' + yBot + ' L' + (ax + aw) + ',' + yBot, fill: 'none', stroke: C.b, 'stroke-width': 3.5 }, g2);
    S.s2Len = 150 + Math.sqrt(180 * 180 + 190 * 190) + 110;
    S.s2Path.setAttribute('stroke-dasharray', S.s2Len.toFixed(0));
    T(g2, x1, ay + 24, '√' + m('T'), { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, x2, ay + 24, m('T'), { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, ax - 8, yTop + 5, '√' + m('T'), { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
    T(g2, ax - 8, yBot + 5, 'log ' + m('T'), { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
    var lab2 = at(11.5, el('g', {}, g2));
    T(lab2, ax + 75, ay - 250, '第 1 相', { 'font-size': 14, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    T(lab2, x1 + 90, ay - 250, '第 2 相：' + m('T') + '/' + m('n'), { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(lab2, x2 + 55, ay - 250, '第 3 相', { 'font-size': 14, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '相転移（σ = 0、δ は定数）', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p2, PX, 194, m('n') + ' ≲ √' + m('T') + '：√' + m('T') + ' のまま', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 226, '√' + m('T') + ' ≲ ' + m('n') + ' ≲ ' + m('T') + '：' + m('T') + '/' + m('n') + ' で減る', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 258, m('n') + ' ≳ ' + m('T') + '：log ' + m('T') + ' で止まる', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 310, '少しのデータでは regret の', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 334, 'オーダーは変わらない', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, 'Corollary 1 の式から描いた模式図（定数・対数因子は無視）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: inverse-square law, p-hat slides toward p* =====
    var g3 = S.g[2];
    var lx0 = 100, lx1 = 540, ly = 250;
    el('line', { x1: lx0, y1: ly, x2: lx1, y2: ly, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, lx1, ly + 32, '価格', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    S.s3Star = 430;
    el('line', { x1: S.s3Star, y1: ly - 14, x2: S.s3Star, y2: ly + 14, stroke: C.ink, 'stroke-width': 2.5 }, g3);
    T(g3, S.s3Star, ly - 22, m('p') + '*', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    S.s3Hat = el('rect', { x: 0, y: ly - 8, width: 16, height: 16, fill: C.a }, g3);
    S.s3HatLab = el('text', { x: 0, y: ly + 36, 'font-size': 15, fill: C.a, 'text-anchor': 'middle' }, g3);
    S.s3HatLab.textContent = 'p̂';
    S.s3Gap = el('line', { x1: 0, y1: ly - 30, x2: S.s3Star, y2: ly - 30, stroke: C.a, 'stroke-width': 2.5 }, g3);
    // regret bar
    T(g3, lx0, 330, 'regret ∝ 1/δ²（第 2・3 相）', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    el('rect', { x: lx0, y: 350, width: 440, height: 36, rx: 6, fill: '#F8FAFC', stroke: C.hair }, g3);
    S.s3Bar = el('rect', { x: lx0, y: 350, width: 0, height: 36, rx: 6, fill: C.a }, g3);
    S.s3Cap = el('line', { x1: lx0 + 400, y1: 342, x2: lx0 + 400, y2: 394, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, g3);
    T(g3, lx0 + 400, 414, '上限 √' + m('T'), { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 150, '逆二乗則', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p3, PX, 194, '学ぶには ' + m('p̂') + ' から離れた価格を', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 220, '試す必要がある', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 260, m('δ') + ' が小さいと、その価格は', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 286, m('p') + '* からも遠く、損が大きい', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p3, PX, 336, m('δ') + ' = 0 なら ' + m('n') + ' = ∞ でも', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 362, '√' + m('T') + ' が避けられない', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(g3, 940, 520, '模式図（3.3 節）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: O3FU optimistic envelope =====
    var g4 = S.g[3];
    var bx = 90, by = 430;
    el('line', { x1: bx, y1: by, x2: bx + 470, y2: by, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: bx, y1: by, x2: bx, y2: by - 300, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, bx + 470, by + 30, '価格 ' + m('p'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g4, bx + 8, by - 306, '期待収益', { 'font-size': 15, fill: C.muted });
    var curves = [['M100,424 Q300,150 500,424', 0], ['M100,424 Q270,190 440,424', 1], ['M100,424 Q330,210 560,424', 2], ['M100,424 Q290,170 480,424', 3]];
    S.s4C = curves.map(function (c) { return el('path', { d: c[0], fill: 'none', stroke: '#93B4F5', 'stroke-width': 1.8, opacity: 0 }, g4); });
    S.s4Env = el('path', { d: 'M100,420 Q310,100 556,420', fill: 'none', stroke: C.b, 'stroke-width': 3.5, opacity: 0 }, g4);
    S.s4Pt = el('circle', { cx: 318, cy: 260, r: 7, fill: C.b, opacity: 0 }, g4);
    var p4lab = at(28.0, el('g', {}, g4));
    el('line', { x1: 318, y1: 260, x2: 318, y2: by, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, p4lab);
    T(p4lab, 318, by + 30, sub('p', 't'), { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, 'O3FU（Algorithm 1）', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p4, PX, 192, '・過去のデータで最初から', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 216, '　信頼楕円体を作る', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 250, '・第 1 期は ' + m('p̂') + ' から遠い端の価格', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 284, '・以降は楕円体の中で最も', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 308, '　楽観的な収益の最大点', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    T(p4, PX, 356, m('δ') + ' を使わずに、探索の量が', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 382, '自動で ' + m('δ') + ' に合う', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(g4, 940, 520, '模式図（細線は楕円体内の係数の収益、太線はその包絡線）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title =====
    var g5 = S.g[4];
    var card = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76, t: '過去の価格が 1 つ', v: '√' + m('T') + ' ∧ ' + m('T') + '/((' + m('n') + '∧' + m('T') + ')' + m('δ') + '²)', s: 'Theorem 1・2', col: C.b, bg: C.bsoft },
      { x: 356, t: '過去の価格が複数', v: '√' + m('T') + ' ∧ ' + m('T') + '/(' + m('nσ') + '² + …)', s: 'Theorem 3・4', col: C.b, bg: C.bsoft },
      { x: 636, t: '過去の価格 = 最適価格', v: '√' + m('T'), s: 'δ = 0 では n = ∞ でも', col: C.a, bg: '#FCEBDF' }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card);
      T(card, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 184, b.v, { 'font-size': 19, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card);
    T(card, 76, 304, 'Management Science 2022 · arXiv:1910.08693', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card, 76, 344, 'Online Pricing with Offline Data:', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card, 76, 376, 'Phase Transition and Inverse Square Law', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card, 76, 418, 'Jinzhi Bu (PolyU) · David Simchi-Levi (MIT) · Yunzong Xu (MIT)', { 'font-size': 14.5, fill: C.muted });
    T(card, 76, 452, 'https://doi.org/10.1287/mnsc.2022.4322', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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
    S.s1Line.setAttribute('opacity', seg(t, 0.6, 1.2).toFixed(3));
    S.s1Pts.forEach(function (p, k) { p.setAttribute('opacity', (0.8 * seg(t, 1.2 + k * 0.06, 1.5 + k * 0.06)).toFixed(3)); });

    // Scene 2
    S.s2Bands.forEach(function (r, k) { r.setAttribute('opacity', seg(t, 11.0 + k * 0.3, 11.5 + k * 0.3).toFixed(3)); });
    S.s2Path.setAttribute('stroke-dashoffset', (S.s2Len * (1 - seg(t, 8.6, 12.0))).toFixed(1));

    // Scene 3: p-hat slides from far (x=140) to p* (x=430)
    var k3 = seg(t, 17.2, 22.5);
    var hx = 140 + k3 * (S.s3Star - 140 - 4);
    S.s3Hat.setAttribute('x', (hx - 8).toFixed(1));
    S.s3HatLab.setAttribute('x', hx.toFixed(1));
    S.s3Gap.setAttribute('x1', hx.toFixed(1));
    var d = Math.max(4, S.s3Star - hx) / (S.s3Star - 140); // relative delta in (0,1]
    var bar = Math.min(400, 40 / (d * d));
    S.s3Bar.setAttribute('width', (bar * seg(t, 16.6, 17.2)).toFixed(1));

    // Scene 4
    S.s4C.forEach(function (c, k) { c.setAttribute('opacity', seg(t, 24.6 + k * 0.4, 25.0 + k * 0.4).toFixed(3)); });
    S.s4Env.setAttribute('opacity', seg(t, 26.6, 27.2).toFixed(3));
    S.s4Pt.setAttribute('opacity', seg(t, 27.4, 27.8).toFixed(3));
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
