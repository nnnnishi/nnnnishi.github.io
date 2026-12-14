// =====================================================================
// teaser-scenes.js — Ye et al., Customized Regression Model for Airbnb
// Dynamic Pricing (KDD 2018), unofficial explainer.
// Player: shared ../../../assets/teaser-engine.js.
// The full text was not available: every scene is a schematic (模式図) based on
// the abstract; scene 3 (loss bounds) follows secondary sources and says so.
// No numerical results are shown.
// Colours: orange = standard demand-curve approach, unbooked nights;
//          blue   = classifier + customised regression, booked nights.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '宿泊施設は 1 つずつ違うので、<span class="A">需要曲線を推定してから最適化する</span>標準的な方法が使いにくい。', en: '' },
    { ja: '<span class="B">予約確率の分類器</span>、<span class="B">価格を直接予測する回帰</span>、個別化の 3 段で提案価格を出す。', en: '' },
    { ja: '<span class="B">予約された夜</span>は「もっと高くてもよい」、<span class="A">予約されなかった夜</span>は「もっと安く」という範囲で損失を作る。', en: '' },
    { ja: 'オフラインの新しい指標と、オンラインの A/B テストで仕組みを評価した。', en: '' },
    { ja: '後の研究は、この損失を収益の保証の無い ε 不感型の損失として比較手法に使っている。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function house(g, x, y, s, col) {
    el('path', { d: 'M' + x + ',' + (y + 0.45 * s) + ' L' + (x + s / 2) + ',' + y + ' L' + (x + s) + ',' + (y + 0.45 * s) + ' L' + (x + s) + ',' + (y + s) + ' L' + x + ',' + (y + s) + ' Z', fill: col, stroke: C.ink, 'stroke-width': 1.4 }, g);
    el('rect', { x: x + s * 0.4, y: y + s * 0.65, width: s * 0.2, height: s * 0.35, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1 }, g);
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: every listing is unique =====
    var g1 = S.g[0];
    var cols = ['#E7EEFC', '#FCEBDF', '#EEF0F3', '#E7EEFC', '#FCEBDF', '#EEF0F3', '#EEF0F3', '#E7EEFC'];
    var sizes = [70, 56, 80, 62, 74, 52, 66, 60];
    S.s1 = [];
    sizes.forEach(function (s, i) {
      var hg = el('g', { opacity: 0 }, g1);
      house(hg, 80 + (i % 4) * 120 + (70 - s) / 2, 150 + Math.floor(i / 4) * 150 + (80 - s), s, cols[i]);
      S.s1.push({ g: hg, t0: 0.7 + i * 0.25 });
    });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '同じ宿泊施設は 2 つと無い', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 188, '・場所・広さ・設備がすべて違う', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 214, '・同じ施設でも日によって条件が違う', { 'font-size': 15, fill: C.ink });
    var p1b = at(3.8, el('g', {}, g1));
    T(p1b, PX, 280, '需要曲線を推定して', { 'font-size': 15.5, fill: C.a });
    T(p1b, PX, 306, '収益を最大にする標準的な方法を', { 'font-size': 15.5, fill: C.a });
    T(p1b, PX, 332, 'そのまま使いにくい', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p1b, PX, 380, '（抄録より）', { 'font-size': 13.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: three-stage pipeline =====
    var g2 = S.g[1];
    var boxes = [
      { x: 70, t: '1. 予約確率の分類器', s: '宿泊施設・日ごとに', s2: '予約される確率', col: C.b, bg: C.bsoft },
      { x: 365, t: '2. 価格の回帰', s: '独自の損失関数で', s2: '最適な価格を直接予測', col: C.b, bg: C.bsoft },
      { x: 660, t: '3. 個別化', s: 'ホストの目的などに', s2: '合わせて調整', col: C.ink, bg: C.panel }
    ];
    S.s2 = boxes.map(function (b, i) {
      var g = el('g', { opacity: 0 }, g2);
      el('rect', { x: b.x, y: 170, width: 230, height: 130, rx: 14, fill: b.bg, stroke: b.col, 'stroke-width': 2 }, g);
      T(g, b.x + 115, 210, b.t, { 'font-size': 17, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(g, b.x + 115, 248, b.s, { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
      T(g, b.x + 115, 272, b.s2, { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
      if (i < 2) {
        el('line', { x1: b.x + 236, y1: 235, x2: b.x + 286, y2: 235, stroke: C.muted, 'stroke-width': 2.4 }, g);
        el('polygon', { points: (b.x + 286) + ',229 ' + (b.x + 294) + ',235 ' + (b.x + 286) + ',241', fill: C.muted }, g);
      }
      return { g: g, t0: 8.8 + i * 1.3 };
    });
    var p2 = at(12.8, el('g', {}, g2));
    T(p2, 70, 360, '論文の中心は 2 の回帰の段', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p2, 70, 392, '出力はホスト向けの価格の提案（Price Tips）と自動の価格設定（Smart Pricing）に使われる', { 'font-size': 15, fill: C.ink });
    T(g2, 940, 520, '模式図（抄録の記述にもとづく）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: loss bounds (secondary sources) =====
    var g3 = S.g[2];
    var ax0 = 230, ax1 = 860;
    function X(v) { return ax0 + (v - 0.5) / (1.0) * (ax1 - ax0); }
    // booked row
    T(g3, 70, 176, '予約された夜', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    el('line', { x1: ax0, y1: 170, x2: ax1, y2: 170, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    S.s3B = el('rect', { x: X(1.0), y: 152, width: 0, height: 36, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g3);
    S.s3BW = X(1.25) - X(1.0);
    T(g3, X(1.0), 214, m('P') + '（予約価格）', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(g3, X(1.25), 214, m('c') + '<tspan baseline-shift="sub" font-size="11">2</tspan>' + m('P'), { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    // unbooked row
    T(g3, 70, 306, '予約されなかった夜', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    el('line', { x1: ax0, y1: 300, x2: ax1, y2: 300, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    S.s3U = el('rect', { x: X(1.0), y: 282, width: 0, height: 36, rx: 6, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g3);
    S.s3UW = X(1.0) - X(0.75);
    T(g3, X(0.75), 344, m('c') + '<tspan baseline-shift="sub" font-size="11">1</tspan>' + m('P'), { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    T(g3, X(1.0), 344, m('P') + '（設定価格）', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    var p3 = at(19.8, el('g', {}, g3));
    T(p3, 70, 410, '範囲に入れば損失 0、外れれば近い端までの距離が損失', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(p3, 70, 440, '0 < ' + m('c') + '<tspan baseline-shift="sub" font-size="11">1</tspan> < 1 < ' + m('c') + '<tspan baseline-shift="sub" font-size="11">2</tspan>（値は未確認）', { 'font-size': 14.5, fill: C.muted });
    T(g3, 70, 126, '損失が 0 になる提案価格の範囲', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(g3, 940, 520, '模式図（全文未読。二次資料の説明による）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: evaluation =====
    var g4 = S.g[3];
    var e1 = at(24.6, el('g', {}, g4));
    el('rect', { x: 70, y: 150, width: 380, height: 210, rx: 14, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.6 }, e1);
    T(e1, 92, 188, 'オフラインの指標（新たに提案）', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    T(e1, 92, 228, '・price decrease recall', { 'font-size': 15, fill: C.a });
    T(e1, 92, 252, '　下げるべき夜で下げられたか', { 'font-size': 14, fill: C.muted });
    T(e1, 92, 290, '・booking regret', { 'font-size': 15, fill: C.b });
    T(e1, 92, 314, '　予約された夜で取り逃した収益', { 'font-size': 14, fill: C.muted });
    var e2 = at(26.4, el('g', {}, g4));
    el('rect', { x: 500, y: 150, width: 380, height: 210, rx: 14, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.6 }, e2);
    T(e2, 522, 188, 'オンラインの A/B テスト', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    S.s4AB = [];
    for (var k = 0; k < 2; k++) {
      var r = el('rect', { x: 540 + k * 130, y: 330, width: 90, height: 0, rx: 6, fill: k ? C.b : C.gray }, e2);
      T(e2, 585 + k * 130, 352, k ? '提案あり' : '対照', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
      S.s4AB.push({ r: r, h: k ? 110 : 82 });
    }
    T(e2, 860, 214, '棒の高さは模式（数値なし）', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'end' });
    var p4 = at(28.4, el('g', {}, g4));
    T(p4, 70, 410, '指標の定義の細部と改善の大きさは全文で確認できていない', { 'font-size': 15, fill: C.muted });
    T(p4, 70, 436, '（定義の説明は二次資料による要約）', { 'font-size': 14, fill: C.muted });
    T(g4, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: later comparison + title card =====
    var g5 = S.g[4];
    var r5 = at(32.3, el('g', {}, g5));
    T(r5, 76, 110, '後の研究での扱い（文献リストの Biggs et al., 2026）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(r5, 76, 146, '・上げすぎ・下げすぎの両方に罰をつける ε 不感型の損失として比較', { 'font-size': 15, fill: C.ink });
    T(r5, 76, 174, '・収益の理論的な保証は無く、過去の価格の偏りを補正しない', { 'font-size': 15, fill: C.a });
    T(r5, 76, 202, '・食料品の実データでは最もよい結果だった', { 'font-size': 15, fill: C.b });

    var card5 = at(34.2, el('g', {}, g5));
    el('line', { x1: 76, y1: 250, x2: 888, y2: 250, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 290, 'KDD 2018 · pp. 932–940', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 334, 'Customized Regression Model for Airbnb Dynamic Pricing', { 'font-size': 27, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 376, 'Peng Ye · Julian Qian · Jieying Chen · Chen-Hung Wu · Yitong Zhou', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 400, 'Spencer De Mars · Frank Yang · Li Zhang', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 436, 'https://doi.org/10.1145/3219819.3219830', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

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

    S.s1.forEach(function (d) { d.g.setAttribute('opacity', seg(t, d.t0, d.t0 + 0.4).toFixed(3)); });
    S.s2.forEach(function (d) { d.g.setAttribute('opacity', seg(t, d.t0, d.t0 + 0.5).toFixed(3)); });

    // Scene 3: zero-loss bands grow out of P
    var kb = seg(t, 17.0, 18.2), ku = seg(t, 18.4, 19.6);
    S.s3B.setAttribute('width', (S.s3BW * kb).toFixed(1));
    var wu = S.s3UW * ku;
    S.s3U.setAttribute('width', wu.toFixed(1));
    S.s3U.setAttribute('x', (parseFloat(S.s3B.getAttribute('x')) - wu).toFixed(1));

    // Scene 4: schematic A/B bars
    S.s4AB.forEach(function (d, i) {
      var h = d.h * seg(t, 26.8 + i * 0.4, 27.8 + i * 0.4);
      d.r.setAttribute('y', (330 - h).toFixed(1));
      d.r.setAttribute('height', h.toFixed(1));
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
