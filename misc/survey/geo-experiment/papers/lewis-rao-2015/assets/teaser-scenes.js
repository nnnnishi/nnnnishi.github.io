// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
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
  function pairs(g, o) {
    var sc = function (v) { return o.x0 + (v - o.v0) / (o.v1 - o.v0) * (o.x1 - o.x0); };
    var yEnd = o.y0 + o.rows.length * o.rowH;
    (o.ticks || []).forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: o.y0 - 8, y2: yEnd, stroke: C.hair, 'stroke-width': 1 }, g);
      el('text', { x: sc(v), y: yEnd + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.fmt ? o.fmt(v) : String(v);
    });
    el('line', { x1: o.x0, x2: o.x0, y1: o.y0 - 8, y2: yEnd, stroke: C.ink, 'stroke-width': 1.5 }, g);
    var items = [];
    o.rows.forEach(function (r, i) {
      var y = o.y0 + i * o.rowH, bh = (o.rowH - 14) / 2;
      T(g, o.x0 - 12, y + bh + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 2), width: 0, height: bh, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 6, y: y + k[2] * (bh + 2) + bh - 3, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.5) + k[2] * 0.25 });
      });
    });
    return items;
  }
  function renderBars(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }
  function title(g, o) {
    var n = o.cards.length, w = 300, gap = 60, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 220 + o.title.length * 40;
    T(g, 480, y + 2, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Lewis & Rao, The Unfavorable Economics of Measuring the Returns to Advertising (QJE 2015).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図).
// Scene 4 uses exact values from Tables I-III (Retailer median multipliers: 0.6x, 2.5x, 62x, 247x; ROI SE medians 26.1% & 115%).
// Colours: orange = sales volatility / noise / selection bias; blue = true advertising effect / required RCT scale.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '個人売上の<span class="A">標準偏差 75 ドル</span>に比べ、ROI +25% に必要な<span class="B">売上増分は 0.35 ドル</span>に過ぎない。', en: '' },
    { ja: '真の広告効果の R² は 0.0000054。観察手法では<span class="A">わずかな選択バイアス</span>が真の効果を圧倒する。', en: '' },
    { ja: '20 万人規模の実験でも検出力は不足し、過去売上の調整や<span class="B">大規模化</span>でも精度の壁は厚い。', en: '' },
    { ja: '25 本の実験では小売の ROI 標準誤差の中央値が <span class="A">26.1%</span>。+10% 判定には中央値で <span class="B">62 倍</span>の規模が要る。', en: '' },
    { ja: '売上の大きなばらつきが広告効果の測定を困難にし、実験設計を議論する出発点となった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: $75 SD noise vs $0.35 needed lift =====
    var g1 = S.g[0];
    T(g1, 60, 86, '代表的な小売実験の信号とノイズ（較正値に基づく模式図）', { 'font-size': 15, fill: C.muted });
    var X0 = 90, X1 = 590, YB = 400, YT = 135;
    // Scatter of individual sales noise around mean $7 with SD $75
    el('line', { x1: X0, x2: X1, y1: YB, y2: YB, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, X1, YB + 26, '利用者（2週間の個人売上）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var R1 = H.rng(19);
    S.noise1 = [];
    for (var i = 0; i < 42; i++) {
      var x = X0 + 8 + i * 11.8;
      var buy = R1() < 0.22;
      var h = buy ? (28 + Math.pow(R1(), 1.5) * 210) : 4;
      var r = el('rect', { x: x, y: YB, width: 8, height: 0, rx: 2, fill: buy ? C.a : C.gray }, g1);
      S.noise1.push({ r: r, h: h, t0: 0.7 + i * 0.05 });
    }
    // Horizontal SD band & tiny $0.35 lift
    S.sdLine = el('g', { opacity: 0 }, g1);
    el('line', { x1: X0, x2: X1, y1: YB - 165, y2: YB - 165, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, S.sdLine);
    T(S.sdLine, X1, YB - 175, '標準偏差 σ = $75（平均 $7 の約 10 倍）', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    S.sigLine = el('g', { opacity: 0 }, g1);
    el('rect', { x: X0, y: YB - 18, width: X1 - X0, height: 6, fill: C.b }, S.sigLine);
    T(S.sigLine, X0 + 6, YB - 28, 'ROI +25% に必要な効果：$0.35（σ の 0.47%）', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.p1 = TZ.panel(g1, PX, 155, '信号対雑音比', C.a, [
      ['1人あたり広告費 $0.14', 15], ['粗利率 50%', 15], null,
      ['必要な売上増分 $0.35', 15, C.b, 600], ['売上の標準偏差 $75', 15, C.a, 600], null,
      ['効果量 Δy / σ = 0.0047', 15, C.ink, 600], ['説明力 R² = 0.0000054', 15, C.ink, 600]
    ]);
    TZ.note(g1, '模式図（2.B 節の較正値）');

    // ===== scene 2: observational selection bias swamps tiny true signal =====
    var g2 = S.g[1];
    T(g2, 60, 86, '観察データで選択バイアスが真の広告効果を圧倒する構造（模式図）', { 'font-size': 15, fill: C.muted });
    var OX0 = 210, OX1 = 565;
    function bx2(v) { return OX0 + v / 35 * (OX1 - OX0); }
    el('line', { x1: OX0, x2: OX0, y1: 120, y2: 390, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    [0, 10, 20, 30].forEach(function (v) {
      el('line', { x1: bx2(v), x2: bx2(v), y1: 120, y2: 390, stroke: C.hair, 'stroke-width': 1 }, g2);
      T(g2, bx2(v), 414, v + '倍', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g2, OX0 - 12, 186, '真の因果効果', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'end' });
    T(g2, OX0 - 12, 208, '（損益分岐 1/300）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, OX0 - 12, 316, 'ターゲティングの', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'end' });
    T(g2, OX0 - 12, 338, '選択効果（+10%pt）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.trueBar2 = el('rect', { x: OX0, y: 170, width: 0, height: 34, rx: 4, fill: C.b }, g2);
    S.trueLab2 = T(g2, bx2(1) + 10, 193, '1倍（R² = 0.0000054）', { 'font-size': 14, 'font-weight': 650, fill: C.b, opacity: 0 });
    S.biasBar2 = el('rect', { x: OX0, y: 300, width: 0, height: 34, rx: 4, fill: C.a }, g2);
    S.biasLab2 = T(g2, bx2(30) + 8, 323, '30倍', { 'font-size': 15, 'font-weight': 650, fill: C.a, opacity: 0 });
    S.p2 = TZ.panel(g2, PX, 155, '観察手法の限界', C.a, [
      ['広告は買いそうな層に', 15], ['狙って配信される', 15], null,
      ['わずかな R² = 0.0001 の', 15, C.a, 600], ['内生性でも真値を圧倒', 15, C.a, 600], null,
      ['完全に調整するのは', 15, C.muted], ['事実上不可能に近い', 15, C.muted]
    ]);
    TZ.note(g2, '模式図（2.B 節・脚注 5 の数値例）');

    // ===== scene 3: RCT scale & covariate reduction limits =====
    var g3 = S.g[2];
    T(g3, 60, 86, '標本サイズと ROI 信頼区間・検出力の関係（較正値・模式図）', { 'font-size': 15, fill: C.muted });
    // Two rows showing 95% CI width around +25% ROI for N=200k vs N=2M
    var CX0 = 140, CX1 = 590;
    function cx(v) { return CX0 + (v + 150) / 350 * (CX1 - CX0); } // -150% to +200%
    [-100, 0, 25, 100, 200].forEach(function (v) {
      var isZero = v === 0, isTrue = v === 25;
      el('line', { x1: cx(v), x2: cx(v), y1: 120, y2: 385, stroke: isTrue ? C.b : isZero ? C.ink : C.hair, 'stroke-width': isTrue ? 2 : isZero ? 1.6 : 1, 'stroke-dasharray': isTrue ? '5 4' : 'none' }, g3);
      if (v !== 25) T(g3, cx(v), 410, (v > 0 ? '+' : '') + v + '%', { 'font-size': 14, fill: isZero ? C.ink : C.muted, 'text-anchor': 'middle' });
    });
    T(g3, cx(25), 112, '真の ROI (+25%)', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 60, 178, '20 万人実験', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(g3, 60, 200, 'E[t] = 1.04', { 'font-size': 14, fill: C.muted });
    T(g3, 60, 298, '200 万人実験', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(g3, 60, 320, 'E[t] = 3.30', { 'font-size': 14, fill: C.muted });
    // CI bars: for N=200k, SE of ROI on (-100% -> +25% = 125pp, t=1.04 => SE ~ 120pp => +-235pp clipped cleanly)
    // Wait: draw schematic CI bars centered at +25%: wide orange for 200k crossing -100%, narrow blue for 2M clearing -100%
    S.ciSmall = el('line', { x1: cx(25), x2: cx(25), y1: 185, y2: 185, stroke: C.a, 'stroke-width': 12, 'stroke-linecap': 'round' }, g3);
    S.dotSmall = el('circle', { cx: cx(25), cy: 185, r: 7, fill: '#fff', stroke: C.a, 'stroke-width': 3, opacity: 0 }, g3);
    S.labSmall = T(g3, cx(25), 224, '74% の確率で「効果なし（−100%）」を棄却できない', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle', opacity: 0 });
    S.ciBig = el('line', { x1: cx(25), x2: cx(25), y1: 305, y2: 305, stroke: C.b, 'stroke-width': 12, 'stroke-linecap': 'round' }, g3);
    S.dotBig = el('circle', { cx: cx(25), cy: 305, r: 7, fill: '#fff', stroke: C.b, 'stroke-width': 3, opacity: 0 }, g3);
    S.labBig = T(g3, cx(25), 344, '片側 5% で検出力約 95%（それでも区間は広い）', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle', opacity: 0 });
    S.p3 = TZ.panel(g3, PX, 155, '精度改善の壁', C.b, [
      ['過去売上で分散を 40%', 15], ['減らしても SE は 23% 減', 15, C.ink, 600], null,
      ['ジオ実験は未接触者の', 15, C.a, 600], ['ノイズも混ざるため', 15, C.a, 600], ['さらに規模が要る', 15, C.a, 600]
    ]);
    TZ.note(g3, '模式図（2.B 節・3.B 節の較正値）');

    // ===== scene 4: real Table III multipliers (Retailers median, log-spaced or clean linear?) =====
    // Linear scale 0..260 for Retailer medians: 0.6x, 2.5x, 62x, 247x — completely faithful linear scale!
    var g4 = S.g[3];
    T(g4, 60, 82, '小売 19 実験で E[t]=3 に必要な標本倍率の中央値（表 3）', { 'font-size': 15, fill: C.muted });
    S.b4 = TZ.pairs(g4, {
      x0: 245, x1: 565, v0: 0, v1: 260, y0: 115, rowH: 76, t0: 24.8, dt: 0.6, ticks: [0, 50, 100, 150, 200, 250],
      fmt: function (v) { return v + '倍'; },
      rows: [
        { label: '−100% 対 0%', b: 0.6, lb: '0.6倍' },
        { label: '0% 対 +50%', b: 2.5, lb: '2.5倍（全25本 9倍）' },
        { label: '0% 対 +10%', a: 62, la: '62倍' },
        { label: '0% 対 +5%', a: 247, la: '247倍' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 140, '25 本の実測結果', C.ink, [
      ['ROI 標準誤差の中央値', 15, C.a, 600], ['小売 26.1% / 金融 115%', 15, C.a, 650], null,
      ['金融 6 実験の必要倍率', 15, C.ink, 600], ['+50% 判定：49.6 倍', 14, C.muted], ['+10% 判定：1,241 倍', 14, C.muted], ['+5% 判定：4,964 倍', 14, C.muted]
    ]);
    TZ.note(g4, '論文の表 2・表 3 の中央値（QJE 2015）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['ROI 標準誤差の中央値', '小売 26.1%・金融 115%'], ['ROI +10% 判定の必要規模', '小売 62 倍・金融 1,241 倍']],
      venue: 'QUARTERLY JOURNAL OF ECONOMICS 2015', title: ['The Unfavorable Economics of', 'Measuring the Returns to Advertising'], tsize: 27,
      sub: '広告の投資収益率を測ることの不利な経済性',
      authors: ['Randall A. Lewis, Justin M. Rao'],
      url: 'doi.org/10.1093/qje/qjv023'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.noise1.forEach(function (b) {
      var h = b.h * H.ease(seg(t, b.t0, b.t0 + 0.5));
      b.r.setAttribute('height', h);
      b.r.setAttribute('y', 400 - h);
    });
    S.sdLine.setAttribute('opacity', seg(t, 3.0, 3.7));
    S.sigLine.setAttribute('opacity', seg(t, 4.0, 4.7));
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));
    // Scene 2
    var OX0 = 210, OX1 = 565;
    function bx2(v) { return OX0 + v / 35 * (OX1 - OX0); }
    S.trueBar2.setAttribute('width', (bx2(1) - OX0) * H.ease(seg(t, 8.8, 9.6)));
    S.trueLab2.setAttribute('opacity', seg(t, 9.4, 10.0));
    S.biasBar2.setAttribute('width', (bx2(30) - OX0) * H.ease(seg(t, 10.2, 11.4)));
    S.biasLab2.setAttribute('opacity', seg(t, 11.2, 11.8));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    // Scene 3
    var CX0 = 140, CX1 = 590;
    function cx(v) { return CX0 + (v + 150) / 350 * (CX1 - CX0); }
    var k3a = H.ease(seg(t, 16.8, 17.8));
    S.ciSmall.setAttribute('x1', cx(25) - (cx(25) - cx(-135)) * k3a);
    S.ciSmall.setAttribute('x2', cx(25) + (cx(185) - cx(25)) * k3a);
    S.dotSmall.setAttribute('opacity', seg(t, 16.6, 17.2));
    S.labSmall.setAttribute('opacity', seg(t, 17.6, 18.2));
    var k3b = H.ease(seg(t, 18.6, 19.6));
    S.ciBig.setAttribute('x1', cx(25) - (cx(25) - cx(-50)) * k3b);
    S.ciBig.setAttribute('x2', cx(25) + (cx(100) - cx(25)) * k3b);
    S.dotBig.setAttribute('opacity', seg(t, 18.4, 19.0));
    S.labBig.setAttribute('opacity', seg(t, 19.4, 20.0));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    // Scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29.5 });
})();
