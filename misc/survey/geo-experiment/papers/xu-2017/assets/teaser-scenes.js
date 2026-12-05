// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  // explanation column: title + lines [[text, size?, fill?, weight?], ...]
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
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.2 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 218 + i * 40, 'font-size': o.tsize || 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 218 + o.title.length * 40;
    T(g, 480, y + 2, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 48 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 58 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js - Yiqing Xu, Generalized Synthetic Control Method
// (Political Analysis, 2017). Unofficial explainer.
// Scenes 1-2 are schematics (labelled 模式図).
// Scene 3 uses Table 1 (Monte Carlo RMSE and 95% coverage); Scene 4 uses Tables 2-3 (US EDR turnout).
// Colours: orange = conventional FE/DID & single-unit SCM; blue = GSC.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '時間とともに効き方が変わる交絡があると、<span class="A">差の差（FE）</span>の平行トレンドは崩れる。', en: '' },
    { ja: '<span class="B">GSC</span> は対照群から共通因子を推定し、処置前データへの射影で複数処置単位の反実仮想を補う。', en: '' },
    { ja: 'モンテカルロ実験で、GSC は標本が小さくても偏りが小さく、95% 区間の被覆率は約 95% だった。', en: '' },
    { ja: '米国の選挙当日登録制度では約 5% ポイントの投票率増を推定し、効果は初期導入3州に集中した。', en: '' },
    { ja: '交互作用固定効果と合成コントロールを統合し、複数処置単位と推論を1つの枠組みにまとめた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  var X0 = 85, X1 = 580, Y0 = 430, Y1 = 115, Tn = 28, Tc = 18;
  function px(t) { return X0 + t / Tn * (X1 - X0); }
  function pathOf(fn, a, b) {
    var d = '';
    for (var t = a; t <= b + 1e-9; t += 0.5) d += (t === a ? 'M' : 'L') + px(t).toFixed(1) + ' ' + fn(t).toFixed(1);
    return d;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: parallel trends fail =====
    var g1 = S.g[0];
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: px(Tc), x2: px(Tc), y1: Y0, y2: Y1, stroke: C.muted, 'stroke-dasharray': '4 4' }, g1);
    T(g1, px(Tc) + 6, Y1 + 8, '処置開始', { 'font-size': 14, fill: C.muted });
    T(g1, X0 - 6, Y1 - 22, '結果 Y', { 'font-size': 15, fill: C.muted });
    T(g1, X1, Y0 + 26, '時点 t', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });

    function fTr(t) { return 295 - 3.6 * t - 14 * Math.sin(t / 3.5) - (t > Tc ? 6.2 * (t - Tc) : 0); }
    function fCo(t) { return 350 - 0.8 * t - 10 * Math.sin(t / 3.5); }
    function fDid(t) { return fCo(t) - (fCo(Tc) - fTr(Tc)) - 14; }
    el('path', { d: pathOf(fCo, 0, Tn), fill: 'none', stroke: C.gray, 'stroke-width': 2.6 }, g1);
    T(g1, X0 + 10, fCo(0) + 22, '対照群の平均', { 'font-size': 14, fill: C.muted });
    S.tr1 = el('path', { d: pathOf(fTr, 0, Tn), fill: 'none', stroke: C.ink, 'stroke-width': 3.5, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g1);
    S.lt1 = T(g1, px(Tn) - 6, fTr(Tn) - 12, '処置群の平均', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
    S.fe1 = el('path', { d: pathOf(fDid, 0, Tn), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '7 5', opacity: 0 }, g1);
    S.lf1 = T(g1, X0 + 10, fDid(0) - 10, 'FE / DID の予測（処置前からずれ）', { 'font-size': 14, 'font-weight': 600, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 155, '従来手法の限界', C.a, [
      ['差の差（FE）', 15, C.ink, 600],
      ['時間変化する交絡で', 14, C.muted],
      ['平行トレンドが崩れる', 14, C.a, 600],
      null,
      ['従来の合成コントロール', 15, C.ink, 600],
      ['基本形は1処置単位のみ', 14, C.muted],
      ['推論も解釈しにくい', 14, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: 3-step GSC =====
    var g2 = S.g[1];
    T(g2, 75, 92, '一般化合成コントロール法（GSC）の3段階', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var steps = [
      { y: 120, tag: 'Step 1', head: '対照群だけで IFE モデルを推定', sub: '共通因子 F̂ と共変量係数 β̂ を1度で抽出', fill: C.panel, st: C.ink, fc: C.ink },
      { y: 232, tag: 'Step 2', head: '各処置単位の処置前データを F̂⁰ へ射影', sub: '最小二乗で負荷量 λ̂ᵢ を算出（複数単位・時期ずれ対応）', fill: C.bsoft, st: C.b, fc: C.b },
      { y: 344, tag: 'Step 3', head: '処置後の反実仮想 Ŷᵢₜ(0) = xᵢₜ\'β̂ + λ̂ᵢ\'f̂ₜ を補完', sub: '実績との差を平均して ATT̂ₜ を推定', fill: C.bsoft, st: C.b, fc: C.b }
    ];
    S.st2 = [];
    steps.forEach(function (s, i) {
      var g = el('g', {}, g2);
      el('rect', { x: 75, y: s.y, width: 530, height: 84, rx: 10, fill: s.fill, stroke: s.st, 'stroke-width': 1.8 }, g);
      el('rect', { x: 92, y: s.y + 18, width: 72, height: 28, rx: 14, fill: s.st }, g);
      T(g, 128, s.y + 37, s.tag, { 'font-size': 14, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
      T(g, 180, s.y + 38, s.head, { 'font-size': 16, 'font-weight': 650, fill: s.fc });
      T(g, 180, s.y + 66, s.sub, { 'font-size': 14, fill: C.muted });
      if (i < 2) {
        el('line', { x1: 340, y1: s.y + 84, x2: 340, y2: s.y + 110, stroke: C.b, 'stroke-width': 2.5 }, g);
        el('polygon', { points: '334,' + (s.y + 104) + ' 346,' + (s.y + 104) + ' 340,' + (s.y + 114), fill: C.b }, g);
      }
      S.st2.push({ g: g, t0: 8.8 + i * 1.4 });
    });
    S.p2 = TZ.panel(g2, PX, 155, '内蔵された仕組み', C.b, [
      ['因子数 r の選択', 15, C.ink, 600],
      ['処置前データの1時点抜き', 14, C.muted],
      ['交差検証で自動決定', 14, C.b, 600],
      null,
      ['不確実性の評価', 15, C.ink, 600],
      ['対照群の予測誤差を使う', 14, C.muted],
      ['パラメトリック・ブートストラップ', 14, C.b, 600]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: Table 1 Monte Carlo RMSE & 95% coverage =====
    var g3 = S.g[2];
    T(g3, 80, 92, 'モンテカルロ実験：RMSE と 95% 信頼区間の被覆率（N_tr = 5）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows3 = [
      { lab: 'T₀=15, N_co=40', rmse: 0.591, cov: 0.947 },
      { lab: 'T₀=15, N_co=200', rmse: 0.518, cov: 0.949 },
      { lab: 'T₀=30, N_co=40', rmse: 0.540, cov: 0.946 },
      { lab: 'T₀=30, N_co=200', rmse: 0.487, cov: 0.949 },
      { lab: 'T₀=50, N_co=40', rmse: 0.520, cov: 0.947 },
      { lab: 'T₀=50, N_co=200', rmse: 0.469, cov: 0.949 }
    ];
    var bx0 = 235, bx1 = 535, by0 = 134, rh3 = 52;
    T(g3, bx0, 120, 'RMSE（小さいほど良い）', { 'font-size': 14, fill: C.muted });
    T(g3, 610, 120, '95% 被覆率', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('line', { x1: bx0, x2: bx0, y1: by0 - 6, y2: by0 + rows3.length * rh3 - 8, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = [];
    rows3.forEach(function (r, i) {
      var y = by0 + i * rh3;
      T(g3, bx0 - 12, y + 24, r.lab, { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      var w = (r.rmse / 0.70) * (bx1 - bx0);
      var rect = el('rect', { x: bx0, y: y + 6, width: 0, height: 26, rx: 4, fill: C.b }, g3);
      var l1 = T(g3, bx0 + w + 8, y + 25, r.rmse.toFixed(3), { 'font-size': 14, 'font-weight': 650, fill: C.b });
      var l2 = T(g3, 610, y + 25, (r.cov * 100).toFixed(1) + '%', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      S.b3.push({ rect: rect, l1: l1, l2: l2, w: w, t0: 16.8 + i * 0.45 });
    });
    S.p3 = TZ.panel(g3, PX, 160, '有限標本の性質', C.b, [
      ['期待値 5 の ATT を', 15],
      ['各 5,000 回試行', 15],
      null,
      ['偏りは 0.003〜0.053 と', 15, C.b, 600],
      ['小さく、標本増で縮小', 15, C.b, 600],
      null,
      ['被覆率は全 12 設定で', 15, C.muted],
      ['94.6%〜94.9%', 15, C.muted]
    ]);
    TZ.note(g3, '論文の表 1 から抜粋');

    // ===== scene 4: US EDR empirical results (Tables 2 & 3) =====
    var g4 = S.g[3];
    T(g4, 75, 90, '米国の選挙当日登録（EDR）と投票率（47州, 1920–2012年）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var est4 = [
      { lab: 'FE（統制なし）', v: 0.87, se: 3.01, col: C.a },
      { lab: 'FE（統制あり）', v: 0.78, se: 3.31, col: C.a },
      { lab: 'GSC（全体・統制あり）', v: 4.90, se: 2.27, col: C.b },
      { lab: 'GSC 第1波（70年代3州）', v: 7.27, se: 3.33, col: C.b },
      { lab: 'GSC 第2波（90年代3州）', v: 2.17, se: 2.82, col: C.muted },
      { lab: 'GSC 第3波（2012年前3州）', v: -1.14, se: 3.00, col: C.muted }
    ];
    var zx = 395, sc4 = 14; // px per percentage point
    function ex4(v) { return zx + v * sc4; }
    el('line', { x1: zx, x2: zx, y1: 120, y2: 438, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [-5, 0, 5, 10, 15].forEach(function (v) {
      el('line', { x1: ex4(v), x2: ex4(v), y1: 120, y2: 438, stroke: C.hair }, g4);
      T(g4, ex4(v), 460, (v > 0 ? '+' : '') + v + '%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g4, 625, 114, '点推定（SE）', { 'font-size': 14, fill: C.muted });
    S.e4 = [];
    est4.forEach(function (e, i) {
      var y = 148 + i * 52, g = el('g', {}, g4);
      T(g, 250, y + 6, e.lab, { 'font-size': 14, 'font-weight': e.col === C.muted ? 500 : 650, fill: e.col === C.muted ? C.ink : e.col, 'text-anchor': 'end' });
      el('line', { x1: ex4(e.v - 1.96 * e.se), x2: ex4(e.v + 1.96 * e.se), y1: y, y2: y, stroke: e.col, 'stroke-width': 2.4 }, g);
      el('circle', { cx: ex4(e.v), cy: y, r: 7, fill: e.col }, g);
      var sign = e.v >= 0 ? '+' : '−';
      T(g, 625, y + 6, sign + Math.abs(e.v).toFixed(2) + '%（' + e.se.toFixed(2) + '）', { 'font-size': 15, 'font-weight': 650, fill: e.col });
      S.e4.push({ g: g, t0: 25.0 + i * 0.7 });
    });
    TZ.note(g4, '論文の表 2・表 3（横棒は ±1.96 × 標準誤差）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['枠組み', '合成コントロール ＋ IFE'], ['米国 EDR（統制あり）', '+4.90%（SE 2.27）']],
      venue: 'POLITICAL ANALYSIS 2017',
      title: ['Generalized Synthetic Control', 'Method'], tsize: 32,
      sub: '交互作用固定効果モデルによる因果推論',
      authors: ['Yiqing Xu（UC San Diego）'],
      url: 'doi.org/10.1017/pan.2016.2'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.tr1.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 0.8, 3.0)));
    S.lt1.setAttribute('opacity', seg(t, 2.8, 3.4));
    S.fe1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.lf1.setAttribute('opacity', seg(t, 3.8, 4.4));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    // scene 2
    S.st2.forEach(function (s) { s.g.setAttribute('opacity', seg(t, s.t0, s.t0 + 0.7)); });
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));
    // scene 3
    S.b3.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.l1.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
      b.l2.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    // scene 4
    S.e4.forEach(function (e) { e.g.setAttribute('opacity', seg(t, e.t0, e.t0 + 0.6)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
