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
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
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
// teaser-scenes.js — Aronow & Samii, Estimating Average Causal Effects Under General Interference (AOAS, 2017).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses Table 1 (Add Health
// 95% CI coverage: OLS 84.2/70.6/66.0% vs Hajek 96.8/99.2/98.6%; DSM 0.0% on d01, d11) and Table 2
// (56-school field experiment: indirect +15.4 pt, direct +29.2-30.7 pt).
// Colours: orange = naive comparison (DSM, OLS) ignoring unequal exposure probabilities & clustering;
//          blue   = exposure mapping + IPW estimators (HT, Hajek, WLS) with conservative variance.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'ネットワーク上では友人が多い単位ほど間接曝露を受けやすく、<span class="A">単純比較や OLS</span>は偏りやすい。', en: '' },
    { ja: '処置割当ベクトル Z と隣接関係 θᵢ を<span class="B">曝露写像</span>で曝露条件に写し、設計から曝露確率 πᵢ を求める。', en: '' },
    { ja: '<span class="B">逆確率重みづけ（1/πᵢ）</span>で平均因果効果を推定し、同時曝露確率から保守的な分散を算出する。', en: '' },
    { ja: 'Add Health 模擬実験で <span class="A">OLS の 95% 被覆率が 66〜84%</span>に落ちたのに対し、<span class="B">Hájek は 97〜99%</span>を保った。', en: '' },
    { ja: '曝露写像と逆確率重みづけにより、一般の干渉のもとでのデザインベース推論を確立した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    var defs = el('defs', {}, svg);
    var mkB = el('marker', { id: 'as-arB', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs);
    el('path', { d: 'M0 0 L10 5 L0 10 z', fill: C.b }, mkB);

    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: unequal exposure probabilities & clustering on a network =====
    var g1 = S.g[0];
    T(g1, 60, 74, 'ネットワーク上の干渉：次数で曝露確率が変わり、隣接単位で相関する', { 'font-size': 15, fill: C.muted, 'font-weight': 600 });
    var nd1 = [
      { x: 250, y: 245, r: 27, hub: true, tr: false, lbl: '次数 6' },
      { x: 140, y: 155, r: 16, tr: true }, { x: 265, y: 125, r: 16, tr: false },
      { x: 375, y: 170, r: 16, tr: false }, { x: 385, y: 300, r: 16, tr: false },
      { x: 245, y: 375, r: 16, tr: false }, { x: 120, y: 310, r: 16, tr: false },
      { x: 515, y: 175, r: 16, tr: false }, { x: 530, y: 325, r: 18, tr: false, iso: true, lbl: '次数 1' }
    ];
    var ed1 = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 6], [3, 7], [4, 7], [7, 8]];
    ed1.forEach(function (e) {
      el('line', { x1: nd1[e[0]].x, y1: nd1[e[0]].y, x2: nd1[e[1]].x, y2: nd1[e[1]].y, stroke: C.hair, 'stroke-width': 2.2 }, g1);
    });
    S.sp1 = [[1, 0], [1, 6]].map(function (e) {
      return el('line', { x1: nd1[e[0]].x, y1: nd1[e[0]].y, x2: nd1[e[1]].x, y2: nd1[e[1]].y, stroke: C.a, 'stroke-width': 3.2, 'stroke-dasharray': '6 4', opacity: 0 }, g1);
    });
    S.n1 = nd1.map(function (n) {
      var c = el('circle', { cx: n.x, cy: n.y, r: n.r, fill: n.tr ? C.b : '#fff', stroke: n.tr ? C.b : '#8C96A6', 'stroke-width': 2.5 }, g1);
      if (n.lbl) T(g1, n.x, n.y + n.r + 22, n.lbl, { 'font-size': 14, 'font-weight': 650, fill: n.hub ? C.a : C.muted, 'text-anchor': 'middle' });
      return { c: c, n: n };
    });
    S.tag1 = T(g1, 250, 250, '高確率', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle', opacity: 0 });
    T(g1, 140, 128, '処置', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 145, '単純比較の問題', C.a, [
      ['1. 曝露確率が不均等', 15, C.a, 650], ['次数が高い単位ほど', 15], ['間接曝露になりやすい', 15], null,
      ['2. 曝露がクラスタ化', 15, C.a, 650], ['近隣単位どうしが相関し', 15], ['通常の標準誤差が崩れる', 15]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: exposure mapping -> probabilities =====
    var g2 = S.g[1];
    T(g2, 60, 74, '曝露写像 f(Z, θᵢ) で曝露条件と一般化曝露確率 πᵢ(dₖ) を定義する', { 'font-size': 15, fill: C.muted, 'font-weight': 600 });
    el('rect', { x: 60, y: 115, width: 155, height: 115, rx: 12, fill: '#F8FAFC', stroke: C.ink, 'stroke-width': 1.8 }, g2);
    T(g2, 137, 150, '実験設計', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 137, 180, '既知の確率 p_z', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, 137, 206, '割当ベクトル Z', { 'font-size': 14, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle' });

    el('rect', { x: 60, y: 270, width: 155, height: 115, rx: 12, fill: '#F8FAFC', stroke: C.ink, 'stroke-width': 1.8 }, g2);
    T(g2, 137, 305, '単位の特徴 θᵢ', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 137, 335, '隣接行列の行', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, 137, 361, '空間的な近隣など', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.a2a = el('line', { x1: 220, y1: 185, x2: 274, y2: 230, stroke: C.b, 'stroke-width': 2.5, 'marker-end': 'url(#as-arB)', opacity: 0 }, g2);
    S.a2b = el('line', { x1: 220, y1: 315, x2: 274, y2: 270, stroke: C.b, 'stroke-width': 2.5, 'marker-end': 'url(#as-arB)', opacity: 0 }, g2);

    S.map2 = el('g', { opacity: 0 }, g2);
    el('rect', { x: 280, y: 195, width: 145, height: 110, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.2 }, S.map2);
    T(S.map2, 352, 236, '曝露写像', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.map2, 352, 266, 'Dᵢ = f(Z, θᵢ)', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });

    S.a2c = el('line', { x1: 430, y1: 250, x2: 466, y2: 250, stroke: C.b, 'stroke-width': 2.5, 'marker-end': 'url(#as-arB)', opacity: 0 }, g2);

    S.out2 = el('g', { opacity: 0 }, g2);
    var exps = [
      { y: 115, code: 'd₁₁', desc: '直接＋間接', fill: C.b, txt: '#fff' },
      { y: 190, code: 'd₁₀', desc: '孤立直接', fill: C.bsoft, txt: C.b },
      { y: 265, code: 'd₀₁', desc: '間接のみ', fill: C.bsoft, txt: C.b },
      { y: 340, code: 'd₀₀', desc: '無曝露', fill: '#F2F4F7', txt: C.ink }
    ];
    exps.forEach(function (ex) {
      el('rect', { x: 472, y: ex.y, width: 162, height: 58, rx: 10, fill: ex.fill, stroke: C.b, 'stroke-width': ex.code === 'd₀₀' ? 1.2 : 1.8 }, S.out2);
      T(S.out2, 553, ex.y + 24, ex.code + '：' + ex.desc, { 'font-size': 14, 'font-weight': 650, fill: ex.txt, 'text-anchor': 'middle' });
      T(S.out2, 553, ex.y + 46, '確率 πᵢ(' + ex.code + ')', { 'font-size': 14, fill: ex.txt === '#fff' ? '#E7EEFC' : C.muted, 'text-anchor': 'middle' });
    });

    S.p2 = TZ.panel(g2, PX, 145, '既知の曝露確率', C.b, [
      ['設計と写像から', 15], ['単独確率 πᵢ(dₖ) と', 15, C.b, 600], ['同時確率 πᵢⱼ が決まる', 15, C.b, 600], null,
      ['全列挙が重いときは', 15, C.muted], ['R 回の無作為抽出で', 15, C.muted], ['任意精度で近似できる', 15, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: IPW weighting and conservative variance =====
    var g3 = S.g[2];
    T(g3, 60, 74, '逆確率 1/πᵢ(dₖ) で重みづけし、同時曝露確率で保守的分散を推定する', { 'font-size': 15, fill: C.muted, 'font-weight': 600 });
    var units3 = [
      { x: 110, pi: 0.60, w: 1.67, h: 46, lbl: 'πᵢ = 0.60', wl: '重み 1.7' },
      { x: 245, pi: 0.25, w: 4.00, h: 110, lbl: 'πᵢ = 0.25', wl: '重み 4.0' },
      { x: 380, pi: 0.12, w: 8.33, h: 205, lbl: 'πᵢ = 0.12', wl: '重み 8.3' },
      { x: 515, pi: 0.40, w: 2.50, h: 70, lbl: 'πᵢ = 0.40', wl: '重み 2.5' }
    ];
    el('line', { x1: 65, x2: 595, y1: 350, y2: 350, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.w3 = units3.map(function (u, i) {
      var r = el('rect', { x: u.x - 32, y: 350, width: 64, height: 0, rx: 6, fill: C.b }, g3);
      var l1 = T(g3, u.x, 376, u.lbl, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      var l2 = T(g3, u.x, 340 - u.h, u.wl, { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle', opacity: 0 });
      return { r: r, l1: l1, l2: l2, h: u.h, t0: 16.8 + i * 0.4 };
    });
    S.eq3 = el('g', { opacity: 0 }, g3);
    el('rect', { x: 48, y: 405, width: 580, height: 70, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.eq3);
    T(S.eq3, 338, 434, 'τ̂_HT(dₖ,dₗ) = (1/N) Σ [ I(Dᵢ=dₖ)Yᵢ/πᵢ(dₖ) − I(Dᵢ=dₗ)Yᵢ/πᵢ(dₗ) ]', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.eq3, 338, 460, '同時確率 πᵢⱼ を組み込み、πᵢⱼ = 0 の組は Young の不等式で保守的に補正', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });

    S.p3 = TZ.panel(g3, PX, 145, '推定と漸近保証', C.b, [
      ['HT：不偏推定量', 15, C.b, 650], ['Hájek / WLS', 15, C.b, 650], ['重み変動を抑えて効率化', 15], null,
      ['局所依存のもとで', 15], ['漸近正規性と保守的な', 15], ['Wald 信頼区間を証明', 15, C.ink, 600]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: real simulation coverage (Table 1) + 56-school summary (Table 2) =====
    var g4 = S.g[3];
    T(g4, 60, 74, 'Add Health 模擬実験：95% 信頼区間の被覆率（OLS 対 Hájek）', { 'font-size': 15, fill: C.muted, 'font-weight': 600 });
    S.b4 = TZ.pairs(g4, {
      x0: 235, x1: 585, v0: 0, v1: 105, y0: 125, rowH: 96, t0: 24.8, dt: 0.7, ticks: [0, 25, 50, 75, 100],
      fmt: function (v) { return v + '%'; },
      rows: [
        { label: '間接 τ(d₀₁, d₀₀)', a: 84.2, la: '84.2%', b: 96.8, lb: '96.8%' },
        { label: '孤立直接 τ(d₁₀, d₀₀)', a: 70.6, la: '70.6%', b: 99.2, lb: '99.2%' },
        { label: '直接＋間接 τ(d₁₁, d₀₀)', a: 66.0, la: '66.0%', b: 98.6, lb: '98.6%' }
      ]
    });
    // Nominal 95% line
    var x95 = 235 + (95 / 105) * (585 - 235);
    el('line', { x1: x95, x2: x95, y1: 112, y2: 413, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g4);
    T(g4, x95, 104, '名目 95%', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    // Legend
    el('rect', { x: 235, y: 455, width: 14, height: 14, fill: C.a }, g4);
    T(g4, 256, 467, 'OLS（次数調整・HC2）', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 430, y: 455, width: 14, height: 14, fill: C.b }, g4);
    T(g4, 451, 467, 'Hájek（線形化分散）', { 'font-size': 14, fill: C.b, 'font-weight': 600 });

    S.p4 = TZ.panel(g4, PX, 125, '実証と模擬の結果', C.b, [
      ['単純平均差（DSM）', 15, C.a, 650], ['d₀₁・d₁₁ で被覆率 0.0%', 15, C.a, 650], null,
      ['HT・Hájek・WLS', 15, C.b, 650], ['偏り 0.00、被覆率 96〜99%', 15, C.b, 650], null,
      ['56校の現場実験（表 2）', 15, C.ink, 650], ['間接曝露で +15.4〜15.6 pt', 15], ['直接曝露で +29.2〜30.7 pt', 15]
    ]);
    TZ.note(g4, '論文 表 1（500回反復）・表 2（N = 2,050）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['曝露写像', '任意の既知の干渉構造へ'], ['IPW と保守的分散', 'Add Health・56校実験で検証']],
      venue: 'THE ANNALS OF APPLIED STATISTICS · 2017',
      title: ['Estimating Average Causal Effects', 'Under General Interference'], tsize: 31,
      sub: '一般の干渉のもとでの平均因果効果の推定と社会ネットワーク実験への適用',
      authors: ['Peter M. Aronow, Cyrus Samii'],
      url: 'doi.org/10.1214/16-AOAS1005'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.sp1.forEach(function (l, i) { l.setAttribute('opacity', seg(t, 1.2 + i * 0.3, 1.9 + i * 0.3)); });
    var kHub = seg(t, 2.0, 2.8);
    S.n1[0].c.setAttribute('fill', H.mix('#FFFFFF', '#FCEBDF', kHub));
    S.n1[0].c.setAttribute('stroke', H.mix('#8C96A6', C.a, kHub));
    S.n1[6].c.setAttribute('fill', H.mix('#FFFFFF', '#FCEBDF', kHub));
    S.n1[6].c.setAttribute('stroke', H.mix('#8C96A6', C.a, kHub));
    S.tag1.setAttribute('opacity', kHub);
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    // scene 2
    var k2a = seg(t, 9.0, 9.7), k2m = seg(t, 9.6, 10.4), k2c = seg(t, 10.6, 11.3), k2o = seg(t, 11.1, 12.0);
    S.a2a.setAttribute('opacity', k2a); S.a2b.setAttribute('opacity', k2a);
    S.map2.setAttribute('opacity', k2m);
    S.a2c.setAttribute('opacity', k2c);
    S.out2.setAttribute('opacity', k2o);
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    // scene 3
    S.w3.forEach(function (b) {
      var k = H.ease(seg(t, b.t0, b.t0 + 0.8));
      var curH = b.h * k;
      b.r.setAttribute('y', 350 - curH);
      b.r.setAttribute('height', curH);
      b.l2.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.eq3.setAttribute('opacity', seg(t, 19.6, 20.5));
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));
    // scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
