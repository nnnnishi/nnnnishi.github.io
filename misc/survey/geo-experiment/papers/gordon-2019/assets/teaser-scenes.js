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
  function title(g, o) {
    var n = o.cards.length, w = 310, gap = 50, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 38, width: w, height: 72, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 66, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 162, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 210 + i * 36, 'font-size': o.tsize || 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 210 + o.title.length * 36;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 52 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Gordon, Zettelmeyer, Bhargava & Chapsky,
// A Comparison of Approaches to Advertising Measurement: Evidence from
// Big Field Experiments at Facebook (Marketing Science, 2019; 2018-04-12 WP).
// Unofficial explainer. Scenes 1-3 are schematics (模式図). Scene 4 uses exact
// numbers from Table 6 (STRAT Lift vs RCT Lift for representative checkout studies).
// Colours: orange = observational methods & selection bias;
//          blue   = RCT benchmark.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'オンライン広告は行動量・配信最適化・競合入札で<span class="A">強い選択バイアス</span>が生じる。', en: '' },
    { ja: 'Facebook の15本の大規模 <span class="B">RCT</span> を正解とし、対照群を隠して6種類の<span class="A">観察手法</span>を試した。', en: '' },
    { ja: '豊富な共変量で傾向スコアを釣り合わせても、<span class="A">未観測の交絡</span>は消せない。', en: '' },
    { ja: '購買14件中7件で全観察手法が <span class="B">RCT</span> と3倍以上ずれ、過大推定だけでなく過小推定も起きた。', en: '' },
    { ja: '豊富な個人データでも観察手法は広告実験の代わりになりにくいことを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: 3 sources of selection bias =====
    var g1 = S.g[0];
    T(g1, 60, 86, '広告に接触する人としない人は最初から違う（3つの内生性）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    var causes = [
      { y: 128, t: '1. 利用者の活動量（activity bias）', d: 'よくログインする人ほど広告を見て買いやすい' },
      { y: 232, t: '2. 配信最適化のターゲティング', d: '買いそうな人へ入札を強めて優先配信する' },
      { y: 336, t: '3. 競合他社とのオークション入札', d: '他社が高く狙う層ほど露出の偏りが変わる' }
    ];
    S.c1 = causes.map(function (c) {
      var g = el('g', { opacity: 0 }, g1);
      el('rect', { x: 60, y: c.y, width: 530, height: 82, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g);
      T(g, 82, c.y + 34, c.t, { 'font-size': 16, 'font-weight': 650, fill: C.a });
      T(g, 82, c.y + 62, c.d, { 'font-size': 15, fill: C.ink });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 165, '観察比較の罠', C.a, [
      ['接触者と非接触者の差には', 15], ['広告効果と選択バイアスが', 15], ['混ざり合う', 15, C.a, 650], null,
      ['最新の因果推論と豊富な', 15], ['個人データで除けるか？', 15, C.ink, 650]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: RCT benchmark vs observational reconstruction =====
    var g2 = S.g[1];
    T(g2, 60, 86, '同じ大規模実験データで RCT と観察手法を直接比べる', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    el('rect', { x: 60, y: 120, width: 530, height: 118, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g2);
    T(g2, 82, 152, '基準：Facebook の無作為化実験（15本・延べ5億人）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(g2, 82, 184, '試験群 (Z = 1) vs 対照群 (Z = 0：勝った枠に次点広告を配信)', { 'font-size': 15, fill: C.ink });
    T(g2, 82, 214, '無作為割当 Z を操作変数にして真の ATT リフトを算出', { 'font-size': 15, fill: C.muted });

    S.arr2 = el('line', { x1: 325, y1: 238, x2: 325, y2: 238, stroke: C.ink, 'stroke-width': 3, 'stroke-dasharray': '6 5' }, g2);
    S.obs2 = el('g', { opacity: 0 }, g2);
    el('rect', { x: 60, y: 294, width: 530, height: 124, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.obs2);
    T(S.obs2, 82, 326, '検証：対照群 (Z = 0) を捨てて観察手法を適用', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(S.obs2, 82, 358, '試験群内の接触者 (W = 1) vs 非接触者 (W = 0) を比較', { 'font-size': 15, fill: C.ink });
    T(S.obs2, 82, 388, 'EM · PSM · STRAT · RA · IPWRA · STRATREG の6手法', { 'font-size': 15, fill: C.muted });

    S.p2 = TZ.panel(g2, PX, 165, '4段階の共変量', C.b, [
      ['1. FB 基本属性・端末', 15], ['2. 国勢調査 約40変数', 15], ['3. 事前1週間の活動量', 15], ['4. 機械学習 Match Score', 15, C.ink, 650], null,
      ['LASSO で変数選択し', 15, C.muted], ['傾向スコアを推定', 15, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: balance succeeds, unconfoundedness still fails =====
    var g3 = S.g[2];
    T(g3, 60, 86, '共変量の標準化平均差（調整前 → 傾向スコア調整後）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    var X0 = 150, X1 = 560, Y0 = 148, Y1 = 385;
    el('line', { x1: X0, x2: X1, y1: Y1, y2: Y1, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    // threshold 0.1 line
    var xThr = X0 + 0.1 / 1.0 * (X1 - X0);
    el('line', { x1: xThr, x2: xThr, y1: Y0, y2: Y1, stroke: C.b, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g3);
    T(g3, xThr + 8, Y0 + 18, '0.1 SD 以下に縮小', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    T(g3, X1, Y1 + 28, '共変量の標準化差（SD）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var vars3 = [
      { l: 'FB 変数', y: 190, b: 0.42, a: 0.04 },
      { l: '国勢調査', y: 240, b: 0.30, a: 0.03 },
      { l: '活動量', y: 290, b: 0.78, a: 0.05 },
      { l: 'Match Score', y: 340, b: 0.92, a: 0.06 }
    ];
    S.dots3 = vars3.map(function (v) {
      T(g3, X0 - 12, v.y + 5, v.l, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var xb = X0 + v.b * (X1 - X0), xa = X0 + v.a * (X1 - X0);
      el('circle', { cx: xb, cy: v.y, r: 7, fill: C.gray }, g3);
      var dot = el('circle', { cx: xb, cy: v.y, r: 8, fill: C.b }, g3);
      return { dot: dot, xb: xb, xa: xa };
    });
    S.warn3 = el('g', { opacity: 0 }, g3);
    el('rect', { x: 240, y: 225, width: 320, height: 112, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.warn3);
    T(S.warn3, 400, 260, '診断は合格しても未観測 U が残る', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.warn3, 400, 288, '過半数で変数群 1〜2 組分、', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.warn3, 400, 314, '最大 5〜10 倍の追加説明力が必要', { 'font-size': 14, fill: C.ink, 'font-weight': 600, 'text-anchor': 'middle' });

    S.p3 = TZ.panel(g3, PX, 165, '診断の落とし穴', C.a, [
      ['観測変数の釣り合いは', 15], ['全15実験で達成', 15, C.b, 650], null,
      ['しかし無交絡の仮定は', 15], ['観測データだけでは', 15, C.a, 650], ['検証できない', 15, C.a, 650]
    ]);
    TZ.note(g3, '模式図（感度分析の倍率は論文 8 節）');

    // ===== scene 4: real Table 6 results (STRAT vs RCT, signed horizontal bars) =====
    var g4 = S.g[3];
    T(g4, 60, 92, '購買キャンペーンの ATT リフト比較（表6）', { 'font-size': 16, fill: C.ink, 'font-weight': 650 });
    el('rect', { x: 185, y: 112, width: 14, height: 14, fill: C.a }, g4);
    T(g4, 205, 124, '観察手法（STRAT4）', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 395, y: 112, width: 14, height: 14, fill: C.b }, g4);
    T(g4, 415, 124, '基準（RCT）', { 'font-size': 14, fill: C.b, 'font-weight': 600 });

    var Xmin = 175, Xmax = 585, Vmin = -25, Vmax = 115;
    function sx(v) { return Xmin + (v - Vmin) / (Vmax - Vmin) * (Xmax - Xmin); }
    var xZero = sx(0), yTop = 148, rowH = 66;
    var rows4 = [
      { label: 'Study 11', a: 7.1, b: 8.6, la: '7.1%', lb: '8.6%' },
      { label: 'Study 4', a: 99, b: 73, la: '99%', lb: '73%' },
      { label: 'Study 1', a: 94, b: 30, la: '94%', lb: '30%' },
      { label: 'Study 12', a: 81, b: 1.2, la: '81%', lb: '1.2%' },
      { label: 'Study 15', a: -13, b: 2.4, la: '-13%', lb: '2.4%' }
    ];
    var yEnd = yTop + rows4.length * rowH;
    [-20, 0, 25, 50, 75, 100].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: yTop - 6, y2: yEnd, stroke: v === 0 ? C.ink : C.hair, 'stroke-width': v === 0 ? 1.6 : 1 }, g4);
      el('text', { x: sx(v), y: yEnd + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v + '%';
    });
    S.bars4 = [];
    rows4.forEach(function (r, i) {
      var y = yTop + i * rowH, bh = 22;
      T(g4, Xmin - 12, y + 28, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        var val = r[k[0]], xTarget = sx(val);
        var xStart = val >= 0 ? xZero : xTarget;
        var wFull = Math.abs(xTarget - xZero);
        var rect = el('rect', { x: xZero, y: y + k[2] * (bh + 3), width: 0, height: bh, fill: k[1] }, g4);
        var lx = val >= 0 ? xTarget + 6 : xTarget - 6;
        var anchor = val >= 0 ? 'start' : 'end';
        var lab = el('text', { x: lx, y: y + k[2] * (bh + 3) + 16, 'font-size': 14, 'font-weight': 600, fill: k[1], 'text-anchor': anchor, opacity: 0 }, g4);
        lab.textContent = r['l' + k[0]];
        S.bars4.push({ rect: rect, lab: lab, neg: val < 0, xZero: xZero, wFull: wFull, t0: 25.0 + i * 0.55 + k[2] * 0.22 });
      });
    });

    S.p4 = TZ.panel(g4, PX, 155, '全14件の購買結果', C.a, [
      ['購買 14 件のうち 7 件で', 15, C.ink, 600], ['全手法が 3 倍以上ずれ', 15, C.a, 650], null,
      ['Study 9（接触率 6.6%）', 15, C.ink, 600], ['STRAT4：1724%', 15, C.a, 650], ['RCT：2.4%', 15, C.b, 650], null,
      ['登録・閲覧は購買より', 15, C.muted], ['RCT に近づく傾向', 15, C.muted]
    ]);
    TZ.note(g4, '論文 表6・7.3 節の値（2018年4月 WP 版）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['購買14件のうち7件', '全観察手法が 3 倍以上ずれ'], ['感度分析', '追加説明力 1〜10 倍が必要']],
      venue: 'MARKETING SCIENCE · 2019',
      title: ['A Comparison of Approaches to', 'Advertising Measurement'],
      tsize: 30,
      sub: '広告効果測定手法の比較：Facebook の大規模フィールド実験からの証拠',
      authors: ['Brett R. Gordon, Florian Zettelmeyer, Neha Bhargava, Dan Chapsky'],
      url: 'doi.org/10.1287/mksc.2018.1135'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.c1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 1.1, 1.5 + i * 1.1)); });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));

    // scene 2
    var k2 = seg(t, 9.2, 10.4);
    S.arr2.setAttribute('y2', 238 + (294 - 238) * k2);
    S.obs2.setAttribute('opacity', seg(t, 10.3, 11.2));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));

    // scene 3
    var k3 = H.ease(seg(t, 17.0, 19.0));
    S.dots3.forEach(function (d) { d.dot.setAttribute('cx', d.xb + (d.xa - d.xb) * k3); });
    S.warn3.setAttribute('opacity', seg(t, 19.6, 20.5));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));

    // scene 4
    S.bars4.forEach(function (b) {
      var w = Math.max(0, b.wFull * H.ease(seg(t, b.t0, b.t0 + 0.65)));
      if (b.neg) {
        b.rect.setAttribute('x', b.xZero - w);
        b.rect.setAttribute('width', w);
      } else {
        b.rect.setAttribute('x', b.xZero);
        b.rect.setAttribute('width', w);
      }
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.45, b.t0 + 0.85));
    });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.9));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
