// =====================================================================
// teaser-scenes.js — Lin, Duan & Huang, Personalized Pricing Through Strategic User
// Profiling in Social Networks (IEEE/ACM ToN 2024; arXiv 2508.17111).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図; scene 3 only shows the shape stated in Proposition 4).
// Scene 4 shows numbers stated in the paper: SPP vs PIP +100% and vs TPP +33.3% at δ = 1
// (Appendix O), mean revenue gain ≤ 2% and variance up to +14% (Sec. VII, Observation 1).
// Colours: orange = the seller's profiling and prices; blue = users' social activity and what they keep.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var ASOFT = '#FCEBDF';
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '売り手は SNS の投稿から利用者の評価額を推定し、推定できた人には<span class="A">評価額ちょうどの個別価格</span>、できなかった人には均一価格を出す。', en: '' },
    { ja: '個別価格で余剰を失わないように、評価額が閾値 v* を超える利用者は SNS で黙り、<span class="B">低い人だけが活動する</span>。', en: '' },
    { ja: '推定の精度 δ が上がると売り手は<span class="A">均一価格を上げ続け</span>、利用者の活動は減ってから<span class="B">増える</span>。', en: '' },
    { ja: 'δ = 1 では SNS を使う個別価格の収益が、個別価格なしの 2 倍、自己開示型の 1.33 倍になる。価格の約束を破っても平均収益は 2% 以下しか増えない。', en: '' },
    { ja: '推定を利用者に知らせると、精度が閾値を超える範囲では評価額の高い一部を除いて<span class="B">利用者の利得</span>が下がる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }
  // δ with a hat or tilde drawn as a separate glyph (combining marks render unevenly in SVG)
  function acc(p, x, y, mark, attrs) {
    T(p, x, y, m('δ'), attrs);
    var a = {}; for (var k in attrs) a[k] = attrs[k]; a['font-size'] = 13;
    T(p, x + 1, y - 15, mark, a);
  }

  // users for scenes 1–2: valuations spread over [0, 1]
  var VAL = [0.06, 0.18, 0.3, 0.42, 0.54, 0.66, 0.78, 0.9];
  var PROF = [false, true, false, true, true, false, true, false]; // who is profiled (toy)
  var VSTAR = 0.65;
  var AX0 = 80, AXW = 500;
  function ux(v) { return AX0 + v * AXW; }
  function uy(i) { return 300 + (i % 2 === 0 ? -14 : 14); }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== scenes 1–2 share the user picture (group 0 is shown over 0–16 s) =====
    var g = S.g[0];
    S.links = [];
    for (var i = 0; i < VAL.length - 1; i++) {
      for (var j = i + 1; j < Math.min(VAL.length, i + 3); j++) {
        var ln = el('line', { x1: ux(VAL[i]), y1: uy(i), x2: ux(VAL[j]), y2: uy(j), stroke: C.b, 'stroke-width': 2, opacity: 0 }, g);
        S.links.push({ e: ln, i: i, j: j });
      }
    }
    // seller box
    S.seller = el('g', { opacity: 0 }, g);
    el('rect', { x: 200, y: 92, width: 260, height: 62, rx: 12, fill: ASOFT, stroke: C.a, 'stroke-width': 2 }, S.seller);
    T(S.seller, 330, 118, '売り手：SNS の活動から推定', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(S.seller, 330, 142, '活動する人を確率 ' + m('δ') + ' で推定できる', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.dots = VAL.map(function (v, k) {
      var d = { };
      d.c = el('circle', { cx: ux(v), cy: uy(k), r: 15, fill: C.b, stroke: C.b, 'stroke-width': 2.5 }, g);
      d.tag = el('g', { opacity: 0 }, g);
      el('rect', { x: ux(v) - 21, y: uy(k) - 50, width: 42, height: 22, rx: 5, fill: PROF[k] ? C.a : '#FFFFFF', stroke: PROF[k] ? C.a : C.ink, 'stroke-width': 1.4 }, d.tag);
      T(d.tag, ux(v), uy(k) - 34, PROF[k] ? m('v') + '<tspan baseline-shift="sub" font-size="10">i</tspan>' : m('p') + '<tspan baseline-shift="sub" font-size="10">0</tspan>', { 'font-size': 14, 'font-weight': 700, fill: PROF[k] ? '#FFFFFF' : C.ink, 'text-anchor': 'middle' });
      return d;
    });
    // valuation axis
    el('line', { x1: AX0 - 10, y1: 382, x2: AX0 + AXW + 18, y2: 382, stroke: C.ink, 'stroke-width': 1.8 }, g);
    el('polygon', { points: (AX0 + AXW + 18) + ',376 ' + (AX0 + AXW + 30) + ',382 ' + (AX0 + AXW + 18) + ',388', fill: C.ink }, g);
    T(g, AX0, 408, '0', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g, AX0 + AXW, 408, m('v̄'), { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    T(g, AX0 + AXW / 2, 436, '利用者の評価額 ' + m('v') + '（本人だけが知っている）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // scene-2 threshold
    S.thr = el('g', { opacity: 0 }, g);
    el('line', { x1: ux(VSTAR), y1: 240, x2: ux(VSTAR), y2: 392, stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, S.thr);
    T(S.thr, ux(VSTAR), 232, m('v') + '<tspan dy="-7" font-size="12">*</tspan>', { 'font-size': 20, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(S.thr, (AX0 + ux(VSTAR)) / 2, 470, '活動する（' + sub('x', 'i') + ' = 1）', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(S.thr, (ux(VSTAR) + AX0 + AXW) / 2, 470, '黙る（' + sub('x', 'i') + ' = 0）', { 'font-size': 16, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });

    // right panels for scenes 1 and 2
    S.p1 = el('g', {}, g);
    T(S.p1, PX, 120, '3 段階のゲーム', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(S.p1, PX, 160, 'I　利用者が SNS で', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(S.p1, PX, 184, '　 どれだけ活動するか', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(S.p1, PX, 222, 'II　売り手が推定して', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    T(S.p1, PX, 246, '　 価格を出す', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    T(S.p1, PX, 284, 'III　利用者が買うか', { 'font-size': 15, fill: C.ink, 'font-weight': 650 });
    T(S.p1, PX, 308, '　 決める', { 'font-size': 15, fill: C.ink, 'font-weight': 650 });
    T(S.p1, PX, 356, '推定された人：' + sub('p', 'i') + ' = ' + sub('v', 'i'), { 'font-size': 15, fill: C.a });
    T(S.p1, PX, 382, '→ 余剰はゼロ', { 'font-size': 15, fill: C.a });
    T(S.p1, PX, 416, 'それ以外：均一価格 ' + sub('p', '0'), { 'font-size': 15, fill: C.ink });

    S.p2 = el('g', {}, g);
    T(S.p2, PX, 120, '利用者の均衡', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(S.p2, PX, 158, sub('x', 'i') + '* = 1(' + sub('v', 'i') + ' ≤ ' + m('v') + '<tspan dy="-7" font-size="11">*</tspan><tspan dy="7">)</tspan>', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(S.p2, PX, 200, '活動は全力か', { 'font-size': 15, fill: C.ink });
    T(S.p2, PX, 224, 'ゼロかの二択', { 'font-size': 15, fill: C.ink });
    T(S.p2, PX, 262, '評価額が高いほど', { 'font-size': 15, fill: C.ink });
    T(S.p2, PX, 286, '個別価格で失う余剰が', { 'font-size': 15, fill: C.ink });
    T(S.p2, PX, 310, '大きいので黙る', { 'font-size': 15, fill: C.ink });
    T(S.p2, PX, 354, '低い人は SNS の', { 'font-size': 15, fill: C.b });
    T(S.p2, PX, 378, '便益をとって活動する', { 'font-size': 15, fill: C.b });
    T(S.p2, PX, 420, '（Belief 1・Theorem 1）', { 'font-size': 14, fill: C.muted });

    // ===== scene 3: schematic of Proposition 4 =====
    var g3 = S.g[2];
    var CX0 = 100, CW = 470, CY0 = 430, CH = 300;   // y for value 0.4 at bottom, 1.0 near top
    function cx(d) { return CX0 + d * CW; }
    function cy(u) { return CY0 - (u - 0.4) / 0.62 * CH; }
    S.cx = cx; S.cy = cy;
    el('rect', { x: cx(0.25), y: cy(1.02), width: cx(0.538) - cx(0.25), height: CY0 - cy(1.02), fill: C.panel }, g3);
    el('line', { x1: CX0, y1: CY0, x2: CX0 + CW + 20, y2: CY0, stroke: C.ink, 'stroke-width': 1.8 }, g3);
    el('line', { x1: CX0, y1: CY0, x2: CX0, y2: cy(1.06), stroke: C.ink, 'stroke-width': 1.8 }, g3);
    T(g3, CX0 - 10, cy(1) + 5, m('v̄'), { 'font-size': 16, fill: C.muted, 'text-anchor': 'end' });
    T(g3, CX0 - 10, cy(0.5) + 5, m('v̄') + '/2', { 'font-size': 16, fill: C.muted, 'text-anchor': 'end' });
    T(g3, cx(0), CY0 + 24, '0', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, cx(1), CY0 + 24, '1', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    acc(g3, cx(0.25), CY0 + 28, '^', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    acc(g3, cx(0.538), CY0 + 28, '~', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, cx(0.5), CY0 + 52, '推定の精度 ' + m('δ'), { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, cx(0.125), cy(1.02) - 8, 'I', { 'font-size': 16, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, cx(0.394), cy(1.02) - 8, 'II', { 'font-size': 16, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, cx(0.77), cy(1.02) - 8, 'III', { 'font-size': 16, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    S.vpath = el('path', { fill: 'none', stroke: C.b, 'stroke-width': 4, 'stroke-linecap': 'round' }, g3);
    S.ppath = el('path', { fill: 'none', stroke: C.a, 'stroke-width': 4, 'stroke-linecap': 'round' }, g3);
    S.cur = el('line', { y1: cy(1.04), y2: CY0, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g3);
    S.vdot = el('circle', { r: 7, fill: C.b }, g3);
    S.pdot = el('circle', { r: 7, fill: C.a }, g3);
    S.vlab = T(g3, cx(0.66), cy(0.76), '利用者の閾値 ' + m('v') + '<tspan dy="-7" font-size="11">*</tspan>', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    S.plab = T(g3, cx(0.82), cy(0.6), '均一価格 ' + sub('p', '0') + '<tspan dy="-7" font-size="11">*</tspan>', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(g3, 940, 520, '模式図（Proposition 4 の形、目盛りなし）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.r3 = [
      T(g3, PX, 200, '範囲 I：全員が活動', { 'font-size': 18, 'font-weight': 700, fill: C.ink }),
      T(g3, PX, 200, '範囲 II：高評価の人が黙る', { 'font-size': 18, 'font-weight': 700, fill: C.muted }),
      T(g3, PX, 200, '範囲 III：活動に戻る', { 'font-size': 18, 'font-weight': 700, fill: C.b })
    ];
    S.r3d = [
      T(g3, PX, 240, '均一価格は ' + m('v̄') + '/2 のまま', { 'font-size': 15, fill: C.ink }),
      T(g3, PX, 240, '残った客は高評価なので', { 'font-size': 15, fill: C.ink }),
      T(g3, PX, 240, 'さらに値上げすると', { 'font-size': 15, fill: C.ink })
    ];
    S.r3e = [
      T(g3, PX, 266, '', { 'font-size': 15, fill: C.ink }),
      T(g3, PX, 266, '売り手は値上げする', { 'font-size': 15, fill: C.a }),
      T(g3, PX, 266, '推定されても損が小さい', { 'font-size': 15, fill: C.b })
    ];
    T(g3, PX, 130, '精度 ' + m('δ') + ' を上げていくと', { 'font-size': 16, fill: C.muted });

    // ===== scene 4: numbers stated in the paper =====
    var g4 = S.g[3];
    T(g4, 330, 80, m('δ') + ' = 1 での売り手の期待収益（PIP を 1 とする）', { 'font-size': 17, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    var BASE = 430, UNIT = 125;
    el('line', { x1: 90, y1: BASE, x2: 570, y2: BASE, stroke: C.ink, 'stroke-width': 1.8 }, g4);
    var bars = [
      { lab: 'PIP', sub: '個別価格なし', v: 1, txt: '1', col: C.gray, tc: C.ink },
      { lab: 'TPP', sub: '自己開示型', v: 1.5, txt: '1.5', col: C.gray, tc: C.ink },
      { lab: 'SPP', sub: 'SNS で推定（本論文）', v: 2, txt: '2', col: C.a, tc: C.a }
    ];
    S.bars = bars.map(function (b, k) {
      var x = 130 + k * 150;
      var r = el('rect', { x: x, width: 100, y: BASE, height: 0, rx: 4, fill: b.col }, g4);
      var lv = T(g4, x + 50, BASE - 10, b.txt, { 'font-size': 20, 'font-weight': 700, fill: b.tc, 'text-anchor': 'middle' });
      T(g4, x + 50, BASE + 26, b.lab, { 'font-size': 17, 'font-weight': 700, fill: b.tc, 'text-anchor': 'middle' });
      T(g4, x + 50, BASE + 50, b.sub, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return { r: r, lv: lv, h: b.v * UNIT, x: x };
    });
    T(g4, 330, 110, 'SPP は PIP より 100%、TPP より 33.3% 高い', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    T(g4, 40, 520, '比は論文の付録 O の改善率（' + m('n') + ' = 100、' + m('v̄') + '/2 = 20）から換算。右は 7 節と Observation 1', { 'font-size': 14, fill: C.muted });
    S.p4 = el('g', {}, g4);
    T(S.p4, PX, 130, '価格の約束を破る', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(S.p4, PX, 156, '（均一価格を先に告げる 4 段階版）', { 'font-size': 14, fill: C.muted });
    T(S.p4, PX, 206, '平均収益の改善', { 'font-size': 15, fill: C.ink });
    T(S.p4, PX, 246, '2% 以下', { 'font-size': 32, 'font-weight': 700, fill: C.a });
    T(S.p4, PX, 296, '収益の分散の増加', { 'font-size': 15, fill: C.ink });
    T(S.p4, PX, 336, '最大 14%', { 'font-size': 32, 'font-weight': 700, fill: C.a });
    T(S.p4, PX, 384, '改善率の上界は', { 'font-size': 15, fill: C.muted });
    T(S.p4, PX, 408, '(' + m('δ') + ' − ' + m('δ') + '<tspan dy="-7" font-size="11">2</tspan><tspan dy="7">)/2 ≤ 12.5%</tspan>', { 'font-size': 15, fill: C.muted });

    // ===== scene 5: takeaway + title card =====
    var g5 = S.g[4];
    T(g5, 480, 128, '利用者に知らせる規制が、かえって多くの利用者の利得を下げうる', { 'font-size': 21, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 166, '精度が閾値を超えると、得をするのは黙れる高評価の人だけで、ほかの人は SNS の便益か余剰が減る', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    el('line', { x1: 250, y1: 214, x2: 710, y2: 214, stroke: C.hair, 'stroke-width': 1.5 }, g5);
    T(g5, 480, 270, 'IEEE/ACM TRANSACTIONS ON NETWORKING · 2024', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2 });
    T(g5, 480, 318, 'Personalized Pricing Through Strategic', { 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 358, 'User Profiling in Social Networks', { 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 404, 'Qinqi Lin, Lingjie Duan, Jianwei Huang', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 440, 'arXiv 2508.17111 · doi:10.1109/TNET.2024.3410976', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  // schematic shapes (Proposition 4): v* flat → down → up; p0* flat → increasing
  function vS(d) { return d <= 0.25 ? 1 : 1 - 3.34 * (d - 0.25) * Math.pow(1 - d, 1.6); }
  function pS(d) { return d <= 0.25 ? 0.5 : 0.5 + 0.38 * Math.pow((d - 0.25) / 0.75, 1.5); }

  function render(S, t) {
    // scene groups: g[0] spans scenes 1–2
    var o0 = seg(t, 0, 0.6) * (1 - seg(t, 15.4, 16));
    S.g[0].setAttribute('opacity', o0);
    [2, 3, 4].forEach(function (i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      S.g[i].setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    S.g[1].setAttribute('opacity', 0);

    // ---- scenes 1–2 ----
    var s1 = t < 8;
    S.p1.setAttribute('opacity', 1 - seg(t, 7.6, 8.2));
    S.p2.setAttribute('opacity', seg(t, 8.4, 9.2));
    var showLinks = seg(t, 0.8, 1.8);
    var quiet = seg(t, 9.5, 11);              // high-valuation users go silent
    var tagOn = seg(t, 3.6, 4.4) * (1 - seg(t, 7.4, 8));
    S.seller.setAttribute('opacity', seg(t, 2.4, 3.2) * (1 - seg(t, 7.4, 8)));
    S.thr.setAttribute('opacity', seg(t, 8.8, 9.6));
    S.dots.forEach(function (d, k) {
      var high = VAL[k] > VSTAR;
      var q = high ? quiet : 0;
      d.c.setAttribute('fill', q > 0.5 ? '#FFFFFF' : (PROF[k] && tagOn > 0.5 && s1 ? C.a : C.b));
      d.c.setAttribute('stroke', q > 0.5 ? '#8A94A6' : (PROF[k] && tagOn > 0.5 && s1 ? C.a : C.b));
      d.c.setAttribute('stroke-dasharray', q > 0.5 ? '4 3' : '');
      d.tag.setAttribute('opacity', tagOn);
    });
    S.links.forEach(function (l) {
      var off = (VAL[l.i] > VSTAR || VAL[l.j] > VSTAR) ? quiet : 0;
      l.e.setAttribute('opacity', 0.55 * showLinks * (1 - off));
    });

    // ---- scene 3 ----
    var dc = H.clamp((t - 17) / 6);
    function path(f) {
      var s = '';
      for (var i = 0; i <= 100; i++) {
        var d = i / 100 * Math.max(dc, 0.0001);
        s += (i ? 'L' : 'M') + S.cx(d).toFixed(1) + ',' + S.cy(f(d)).toFixed(1);
      }
      return s;
    }
    S.vpath.setAttribute('d', path(vS));
    S.ppath.setAttribute('d', path(pS));
    S.cur.setAttribute('x1', S.cx(dc)); S.cur.setAttribute('x2', S.cx(dc));
    S.vdot.setAttribute('cx', S.cx(dc)); S.vdot.setAttribute('cy', S.cy(vS(dc)));
    S.pdot.setAttribute('cx', S.cx(dc)); S.pdot.setAttribute('cy', S.cy(pS(dc)));
    S.vlab.setAttribute('opacity', seg(t, 21, 21.6));
    S.plab.setAttribute('opacity', seg(t, 21.4, 22));
    var reg = dc <= 0.25 ? 0 : dc <= 0.538 ? 1 : 2;
    [S.r3, S.r3d, S.r3e].forEach(function (arr) { arr.forEach(function (e, k) { e.setAttribute('opacity', k === reg ? 1 : 0); }); });

    // ---- scene 4 ----
    S.bars.forEach(function (b, k) {
      var g = seg(t, 24.8 + k * 1.1, 25.8 + k * 1.1);
      b.r.setAttribute('y', 430 - b.h * g);
      b.r.setAttribute('height', b.h * g);
      b.lv.setAttribute('transform', 'translate(0,' + (-b.h * g) + ')');
      b.lv.setAttribute('opacity', seg(t, 25.6 + k * 1.1, 26 + k * 1.1));
    });
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
