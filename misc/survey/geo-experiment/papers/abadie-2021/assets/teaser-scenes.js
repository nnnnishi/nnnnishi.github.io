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
    var n = o.cards.length, w = 300, gap = 60, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 220 + i * 38, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 220 + o.title.length * 38;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 52 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 62 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Abadie, Using Synthetic Controls: Feasibility, Data Requirements,
// and Methodological Aspects (JEL 2021, 59(2), 391-425). Unofficial explainer.
// Scenes 1, 2, 3 are schematics (labelled 模式図; Scene 1 includes Table 3 regression weights).
// Scene 4 uses exact values from Tables 1-3 (German reunification running example).
// Colours: orange = linear regression / violated assumptions; blue = synthetic control / diagnostics.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">線形回帰</span>は負の重みで外挿するため、対照群が似ていなくても形式上は一致する。', en: '' },
    { ja: '<span class="B">合成コントロール</span>は凸包への射影で非負かつ疎な重みを作り、事前登録もできる。', en: '' },
    { ja: '信頼できる推定には凸包条件や波及のなさなど文脈とデータの要件確認が欠かせない。', en: '' },
    { ja: 'ドイツ統一の例では5か国の非負の重みだけで西ドイツの特徴をほぼ再現できた。', en: '' },
    { ja: '合成コントロール法が使える条件と失敗する条件を体系化した実務指針である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: linear regression negative weights (Table 3) =====
    var g1 = S.g[0];
    T(g1, 70, 82, 'ドイツ統一の例：線形回帰の重み（上位・負の重み）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var Z1 = 340, SC1 = 700;
    el('line', { x1: Z1, x2: Z1, y1: 108, y2: 452, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, Z1, 474, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, Z1 - 90, 474, '負の重み（外挿）', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
    T(g1, Z1 + 110, 474, '正の重み', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var R1 = [
      ['オーストリア', 0.26], ['日本', 0.19], ['オランダ', 0.14], ['アメリカ', 0.13],
      ['スペイン', -0.01], ['イタリア', -0.05], ['ポルトガル', -0.08], ['ギリシャ', -0.09]
    ];
    S.b1 = R1.map(function (r, i) {
      var y = 122 + i * 40, neg = r[1] < 0, w = Math.abs(r[1]) * SC1;
      T(g1, 185, y + 20, r[0], { 'font-size': 15, fill: neg ? C.a : C.ink, 'text-anchor': 'end', 'font-weight': neg ? 600 : 400 });
      var rect = el('rect', { x: Z1, y: y, width: 0, height: 24, rx: 4, fill: neg ? C.a : C.gray }, g1);
      var lx = neg ? Z1 - w - 8 : Z1 + w + 8;
      var lb = T(g1, lx, y + 18, (r[1] < 0 ? '−' + Math.abs(r[1]).toFixed(2) : r[1].toFixed(2)), {
        'font-size': 14, 'font-weight': 600, fill: neg ? C.a : C.muted, 'text-anchor': neg ? 'end' : 'start'
      });
      return { r: rect, lb: lb, w: w, neg: neg, t0: 1.0 + i * 0.35 };
    });
    S.p1 = TZ.panel(g1, PX, 145, '線形回帰の落とし穴', C.a, [
      ['重みの和は 1 だが', 15], ['負の値を許す', 15, C.a, 600], null,
      ['16か国中 15か国が非ゼロ', 15], ['4か国が負の重み', 15, C.a, 600], null,
      ['非類似でも外挿で一致し', 15, C.muted], ['当てはまりの悪さが隠れる', 15, C.muted]
    ]);
    TZ.note(g1, '論文の表3の値（抜粋）');

    // ===== scene 2: convex hull projection & 5 advantages =====
    var g2 = S.g[1];
    T(g2, 70, 82, '予測変数の空間における凸包への射影', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('polygon', { points: '120,390 175,180 355,145 470,290 320,425', fill: C.bsoft, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g2);
    var donors = [[120, 390], [175, 180], [355, 145], [470, 290], [320, 425], [240, 270], [310, 260], [210, 340], [360, 350]];
    donors.forEach(function (d, idx) {
      var act = idx === 2 || idx === 3;
      el('circle', { cx: d[0], cy: d[1], r: act ? 8 : 6, fill: act ? C.b : C.gray }, g2);
    });
    T(g2, 355, 128, '正の重み', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g2, 484, 295, '正の重み', { 'font-size': 14, 'font-weight': 600, fill: C.b });
    el('circle', { cx: 540, cy: 175, r: 10, fill: C.ink }, g2);
    T(g2, 540, 152, '処置単位 X₁', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.proj2 = el('line', { x1: 540, y1: 175, x2: 540, y2: 175, stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '6 4' }, g2);
    S.dot2 = el('circle', { cx: 416, cy: 222, r: 9, fill: C.b, opacity: 0 }, g2);
    S.lb2 = T(g2, 405, 252, '合成コントロール X₀W*', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    T(g2, 230, 455, '対照群の凸包（w ≥ 0, 合計 = 1）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 125, '5つの実務上の利点', C.b, [
      ['1. 外挿をしない', 15, C.ink, 600],
      ['2. ずれが透明に見える', 15, C.ink, 600],
      ['3. 介入前に事前登録できる', 15, C.b, 600],
      ['4. 寄与する単位が明確', 15, C.ink, 600],
      ['5. 重みが疎（高々 k 個）', 15, C.ink, 600], null,
      ['専門知識で偏りの向きを', 14, C.muted], ['吟味しやすい', 14, C.muted]
    ]);
    TZ.note(g2, '模式図（論文4節・図2）');

    // ===== scene 3: contextual & data requirements checklist =====
    var g3 = S.g[2];
    T(g3, 70, 82, '実務で点検すべき主な要件（論文5・6節）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var REQS = [
      ['効果とノイズ', '個別変動が大きすぎないこと', true],
      ['比較群の確保', '類似介入や固有ショックの単位を除外', true],
      ['予期効果なし', '先行反応があれば介入日を過去へずらす', true],
      ['波及効果なし', '影響を受ける近隣を除外または偏りを評価', true],
      ['凸包条件', '極端な水準なら階差や平均偏差を検討', false],
      ['十分な期間', '介入前が短いと過適合の危険が高い', false]
    ];
    S.rows3 = REQS.map(function (r, i) {
      var y = 112 + i * 62, rg = el('g', { opacity: 0 }, g3);
      el('rect', { x: 70, y: y, width: 550, height: 50, rx: 10, fill: r[2] ? C.bsoft : '#FCEBDF' }, rg);
      el('circle', { cx: 98, cy: y + 25, r: 12, fill: r[2] ? C.b : C.a }, rg);
      T(rg, 98, y + 30, String(i + 1), { 'font-size': 14, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' });
      T(rg, 124, y + 31, r[0], { 'font-size': 15, 'font-weight': 650, fill: C.ink });
      T(rg, 258, y + 31, r[1], { 'font-size': 14, fill: C.ink });
      return { g: rg, t0: 16.6 + i * 0.55 };
    });
    S.p3 = TZ.panel(g3, PX, 145, '診断テストも重要', C.b, [
      ['バックデーティング', 15, C.b, 600], ['1980年にずらしても', 14], ['1990年後に差が現れる', 14], null,
      ['1単位抜きチェック', 15, C.b, 600], ['5か国を1つずつ除いても', 14], ['負の効果の結論は保たれる', 14]
    ]);
    TZ.note(g3, '模式図（論文5〜7節の要約）');

    // ===== scene 4: German reunification Table 1 & Table 2 =====
    var g4 = S.g[3];
    T(g4, 70, 82, '合成西ドイツの構成（表2）と1人あたりGDPの再現（表1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var W4 = [['オーストリア', 0.42], ['アメリカ', 0.22], ['日本', 0.16], ['スイス', 0.11], ['オランダ', 0.09], ['その他11か国', 0]];
    S.w4 = W4.map(function (w, i) {
      var y = 114 + i * 44;
      T(g4, 210, y + 20, w[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: 224, y: y, width: 0, height: 26, rx: 4, fill: C.b }, g4);
      var ww = w[1] * 760;
      var lb = T(g4, 232 + ww, y + 19, w[1] ? w[1].toFixed(2) : '0', { 'font-size': 15, 'font-weight': 650, fill: w[1] ? C.b : C.muted });
      return { r: r, lb: lb, w: ww, t0: 24.8 + i * 0.35 };
    });
    el('line', { x1: 70, x2: 615, y1: 386, y2: 386, stroke: C.hair, 'stroke-width': 1.5 }, g4);
    T(g4, 70, 412, '1981〜90年 1人あたりGDP（PPP 2002 USD）', { 'font-size': 14, fill: C.muted });
    var G4 = [
      ['西ドイツ（実測）', '15,808.9', C.ink, 70],
      ['合成西ドイツ', '15,802.2', C.b, 260],
      ['OECD 単純平均', '13,669.4', C.a, 450]
    ];
    S.gdp4 = G4.map(function (c, i) {
      var cg = el('g', { opacity: 0 }, g4);
      el('rect', { x: c[3], y: 424, width: 170, height: 64, rx: 10, fill: i === 1 ? C.bsoft : i === 2 ? '#FCEBDF' : C.panel }, cg);
      T(cg, c[3] + 85, 448, c[0], { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      T(cg, c[3] + 85, 476, c[1], { 'font-size': 18, 'font-weight': 700, fill: c[2], 'text-anchor': 'middle' });
      return cg;
    });
    S.p4 = TZ.panel(g4, PX, 145, '疎で正確な再現', C.b, [
      ['16か国から5か国のみ選択', 15, C.b, 600], null,
      ['貿易開放度・投資率・就学率', 14], ['も合成がほぼ一致', 14], null,
      ['ただしインフレ率（2.6対3.5）', 14, C.muted], ['のように極端な値は', 14, C.muted], ['完全一致しない点も見える', 14, C.muted]
    ]);
    TZ.note(g4, '論文の表1・表2の値');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['5つの利点', '外挿なし・疎・事前登録'], ['実務チェック', '文脈6要件＋診断検査']],
      venue: 'JOURNAL OF ECONOMIC LITERATURE 2021',
      title: ['Using Synthetic Controls:', 'Feasibility, Data Requirements,', 'and Methodological Aspects'],
      tsize: 26,
      sub: '合成コントロール法の使い方：実現可能性、データ要件、方法論的論点',
      authors: ['Alberto Abadie'],
      url: 'doi.org/10.1257/jel.20191450'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.b1.forEach(function (b) {
      var k = H.ease(seg(t, b.t0, b.t0 + 0.6));
      var w = b.w * k;
      b.r.setAttribute('width', Math.max(0, w));
      if (b.neg) b.r.setAttribute('x', 340 - w);
      b.lb.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));

    // scene 2
    var k2 = H.ease(seg(t, 9.0, 10.6));
    S.proj2.setAttribute('x2', 540 + (416 - 540) * k2);
    S.proj2.setAttribute('y2', 175 + (222 - 175) * k2);
    S.dot2.setAttribute('opacity', seg(t, 10.4, 11.0));
    S.lb2.setAttribute('opacity', seg(t, 10.8, 11.4));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));

    // scene 3
    S.rows3.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.5)); });
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));

    // scene 4
    S.w4.forEach(function (b) {
      b.r.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.6))));
      b.lb.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
    S.gdp4.forEach(function (cg, i) { cg.setAttribute('opacity', seg(t, 27.6 + i * 0.4, 28.2 + i * 0.4)); });
    S.p4.setAttribute('opacity', seg(t, 28.8, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
