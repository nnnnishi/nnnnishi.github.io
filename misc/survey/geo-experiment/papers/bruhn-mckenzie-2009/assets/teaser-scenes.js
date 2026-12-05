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
// teaser-scenes.js — Bruhn & McKenzie, In Pursuit of Balance (AEJ:AE 2009 / World Bank WPS 4752, 2008).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses exact values from
// WPS 4752 Table 4 (Panel B) and Table 6 (Panels A & B) for Pakistan LEAPS math test score (n = 30).
// Colours: orange = single pure random draw / unadjusted analysis; blue = ex-ante balancing / adjusted analysis.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '小規模な実験では<span class="A">単純ランダム化</span>で偏りが残りやすく、現場では多様な工夫が使われている。', en: '' },
    { ja: '追跡時の釣り合いは標本規模と持続性で決まり、小標本・高持続性ほど<span class="B">ペアマッチング</span>が効く。', en: '' },
    { ja: '事前バランスをとったら<span class="B">層やペアのダミーを分析に含める</span>。無視すると検定サイズも検出力も崩れる。', en: '' },
    { ja: '標本30の算数スコアではペアダミーを入れることで検出力が 0.018 から 0.304 に上がった。', en: '' },
    { ja: '小標本での割当手法の選び方と「ランダム化した通りに分析する」原則を実証した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: small-sample imbalance + practitioner survey =====
    var g1 = S.g[0];
    T(g1, 60, 88, '小標本（n = 30）の1回抽選による群間差のばらつき', { 'font-size': 15, fill: C.muted });
    var X0 = 80, X1 = 590, XM = 335, Y0 = 260;
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: XM, x2: XM, y1: 115, y2: Y0 + 10, stroke: C.muted, 'stroke-width': 1.4, 'stroke-dasharray': '5 5' }, g1);
    T(g1, XM, Y0 + 30, '差 0（平均的には釣り合う）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, X0, Y0 + 30, '−極端な偏り', { 'font-size': 14, fill: C.a });
    T(g1, X1, Y0 + 30, '+極端な偏り', { 'font-size': 14, fill: C.a, 'text-anchor': 'end' });
    var R1 = H.rng(23);
    S.dots1 = [];
    for (var i = 0; i < 28; i++) {
      var u = (R1() + R1() + R1() - 1.5) * 1.15;
      var cx = XM + u * 165;
      var cy = Y0 - 18 - (i % 4) * 28 - R1() * 14;
      var extreme = Math.abs(u) > 0.78;
      S.dots1.push(el('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: 7, fill: extreme ? C.a : C.gray, opacity: 0 }, g1));
    }
    // survey bars at bottom left
    T(g1, 80, 336, '研究者25人の経験割合（表2・複数回答）', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    var sdata = [
      { l: 'ペアマッチング', v: 56, c: C.b },
      { l: '主観で引き直し', v: 32, c: C.a },
      { l: '多数から最良を選択', v: 24, c: C.muted }
    ];
    S.sbars1 = sdata.map(function (d, i) {
      var y = 356 + i * 38;
      T(g1, 240, y + 18, d.l, { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: 252, y: y + 2, width: 0, height: 22, rx: 4, fill: d.c }, g1);
      var lb = el('text', { x: 252 + d.v * 4.5 + 8, y: y + 18, 'font-size': 14, 'font-weight': 600, fill: d.c, opacity: 0 }, g1);
      lb.textContent = d.v + '%';
      return { r: r, lb: lb, w: d.v * 4.5, i: i };
    });
    S.p1 = TZ.panel(g1, PX, 140, '現場の実態', C.a, [
      ['1回の抽選では', 15], ['偶然の不釣り合いが残る', 15], null,
      ['論文では詳細が', 15, C.muted], ['省かれがちだが', 15, C.muted], null,
      ['現場では事前バランスが', 15, C.ink, 600], ['広く使われている', 15, C.ink, 600]
    ]);
    TZ.note(g1, '上段は模式図、下段は WP 4752 表2の値');

    // ===== scene 2: persistence & sample size determine follow-up balance =====
    var g2 = S.g[1];
    T(g2, 60, 88, '追跡時の群間差 95%点（標本30、標準偏差単位）', { 'font-size': 15, fill: C.muted });
    // two groups: low R^2 (Sri Lanka profits 12.2%) vs high R^2 (Pakistan math 43.6%)
    S.b2 = TZ.pairs(g2, {
      x0: 250, x1: 585, v0: 0, v1: 0.85, y0: 140, rowH: 110, t0: 9.0, dt: 1.1,
      ticks: [0, 0.2, 0.4, 0.6, 0.8],
      fmt: function (v) { return v.toFixed(1); },
      rows: [
        { label: '企業利益（R² 12.2%）', a: 0.713, b: 0.592, la: '単純 0.713', lb: 'ペア 0.592' },
        { label: '算数スコア（R² 43.6%）', a: 0.717, b: 0.361, la: '単純 0.717', lb: 'ペア 0.361' }
      ]
    });
    S.note2 = el('rect', { x: 80, y: 400, width: 520, height: 68, rx: 10, fill: C.panel, opacity: 0 }, g2);
    S.nt2a = T(g2, 102, 428, '標本 300 では手法間の差が縮まる（算数：単純 0.227 vs ペア 0.167）', { 'font-size': 14, fill: C.ink, opacity: 0 });
    S.nt2b = T(g2, 102, 452, '未観測変数の釣り合いは単純ランダム化とほぼ同じ', { 'font-size': 14, fill: C.muted, opacity: 0 });
    S.p2 = TZ.panel(g2, PX, 140, '効く条件', C.b, [
      ['標本が小さいほど', 15, C.b, 600], ['差が大きい', 15, C.b, 600], null,
      ['ベースラインの予測力', 15], ['（持続性）が高いほど', 15], ['追跡時まで効果が続く', 15], null,
      ['n ≥ 300 では', 15, C.muted], ['どの手法も似てくる', 15, C.muted]
    ]);
    TZ.note(g2, 'WP 4752 本文（3.3節）と表4 Panel B の値');

    // ===== scene 3: as ye randomize, so shall ye analyze =====
    var g3 = S.g[2];
    T(g3, 60, 88, '「ランダム化した通りに分析する」（標本30・算数スコア・帰無仮説真）', { 'font-size': 15, fill: C.muted });
    // Left schematic: 4 matched pairs -> regression box -> size bar (0.000 vs 0.106)
    S.pairs3 = [];
    for (var p = 0; p < 4; p++) {
      var yy = 140 + p * 54;
      var ln = el('line', { x1: 110, y1: yy, x2: 180, y2: yy, stroke: C.b, 'stroke-width': 2.5 }, g3);
      var c1 = el('circle', { cx: 110, cy: yy, r: 10, fill: C.b }, g3);
      var c2 = el('circle', { cx: 180, cy: yy, r: 10, fill: C.gray }, g3);
      var lb = T(g3, 84, yy + 5, '組' + (p + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      S.pairs3.push({ ln: ln, c1: c1, c2: c2, lb: lb });
    }
    // arrow to analysis boxes
    el('path', { d: 'M210 220 H258', stroke: C.muted, 'stroke-width': 2, fill: 'none' }, g3);
    el('polygon', { points: '258,214 270,220 258,226', fill: C.muted }, g3);

    // Top box: Unadjusted (orange)
    S.box3a = el('g', { opacity: 0 }, g3);
    el('rect', { x: 280, y: 120, width: 340, height: 92, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, S.box3a);
    T(S.box3a, 298, 150, 'ペアダミーを入れない回帰', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(S.box3a, 298, 176, '10%水準の棄却率：0.000（名目 0.10）', { 'font-size': 14, fill: C.ink });
    T(S.box3a, 298, 198, '平均的に過度に保守的・一部では反保守的', { 'font-size': 14, fill: C.muted });

    // Bottom box: Adjusted (blue)
    S.box3b = el('g', { opacity: 0 }, g3);
    el('rect', { x: 280, y: 242, width: 340, height: 92, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.box3b);
    T(S.box3b, 298, 272, 'ペアダミーを入れた回帰', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(S.box3b, 298, 298, '10%水準の棄却率：0.106（名目 0.10 に一致）', { 'font-size': 14, fill: C.ink });
    T(S.box3b, 298, 320, '検定サイズが整い事前バランスの利得が活きる', { 'font-size': 14, fill: C.muted });

    S.eq3 = T(g3, 80, 410, '層ダミーで p 値が下がるのは連続変数で 58〜88%（100%ではない）', { 'font-size': 14, fill: C.ink, opacity: 0 });
    S.p3 = TZ.panel(g3, PX, 140, '分析の原則', C.b, [
      ['層別化 → 層ダミー', 15], ['ペア化 → ペアダミー', 15], ['再ランダム化 → 確認変数', 15], null,
      ['無視すると平均的に保守的', 15, C.a, 600], ['しかし一部の割当では', 15, C.a], ['偽の有意も起きる', 15, C.a]
    ]);
    TZ.note(g3, '模式図（数値は WP 4752 表4 Panel C・D および表5）');

    // ===== scene 4: power comparison (n = 30, Pakistan math test score) =====
    var g4 = S.g[3];
    T(g4, 60, 88, '標本30・算数スコアの検出力（10%水準、処置効果 0.25 s.d.）', { 'font-size': 15, fill: C.muted });
    el('rect', { x: 220, y: 112, width: 14, height: 14, fill: C.a }, g4);
    T(g4, 240, 124, '割当の調整なし', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 380, y: 112, width: 14, height: 14, fill: C.b }, g4);
    T(g4, 400, 124, '割当方法を調整（ダミー・統制変数）', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    S.b4 = TZ.pairs(g4, {
      x0: 220, x1: 585, v0: 0, v1: 0.36, y0: 150, rowH: 76, t0: 25.0, dt: 0.65,
      ticks: [0, 0.1, 0.2, 0.3],
      fmt: function (v) { return v.toFixed(1); },
      rows: [
        { label: '単純1回抽選', a: 0.167, b: 0.183, la: '0.167', lb: '0.183' },
        { label: '層別（2変数）', a: 0.051, b: 0.313, la: '0.051', lb: '0.313' },
        { label: 'ペアマッチング', a: 0.018, b: 0.304, la: '0.018', lb: '0.304' },
        { label: 'Min-max t 値', a: 0.087, b: 0.217, la: '0.087', lb: '0.217' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 150, '検出力の逆転', C.ink, [
      ['調整なしでは', 15, C.a, 600], ['単純抽選（0.167）より', 15, C.a], ['検出力が低くなる', 15, C.a], null,
      ['ダミー追加で大幅回復', 15, C.b, 600], ['ペア：0.018 → 0.304', 15, C.b], ['層別：0.051 → 0.313', 15, C.b], null,
      ['単純＋事後統制（0.183）', 15, C.muted], ['をも大きく上回る', 15, C.muted]
    ]);
    TZ.note(g4, 'WP 4752 表6 Panel A・B の値（単純1回抽選の青は事後7変数統制）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['小標本・算数スコア', '95%点 0.717 → 0.361'], ['ペアダミーの追加', '検出力 0.018 → 0.304']],
      venue: 'AEJ: APPLIED ECONOMICS 2009 / WORLD BANK WPS 4752',
      title: ['In Pursuit of Balance:', 'Randomization in Practice'],
      tsize: 30,
      sub: '開発経済学のフィールド実験におけるランダム化の実務',
      authors: ['Miriam Bruhn, David McKenzie'],
      url: 'doi.org/10.1257/app.1.4.200'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.dots1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.5 + i * 0.06, 0.9 + i * 0.06)); });
    S.sbars1.forEach(function (b) {
      var k = H.ease(seg(t, 2.8 + b.i * 0.45, 3.6 + b.i * 0.45));
      b.r.setAttribute('width', Math.max(0, b.w * k));
      b.lb.setAttribute('opacity', seg(t, 3.4 + b.i * 0.45, 3.9 + b.i * 0.45));
    });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));

    // scene 2
    TZ.renderBars(S.b2, t);
    S.note2.setAttribute('opacity', seg(t, 12.2, 13.0));
    S.nt2a.setAttribute('opacity', seg(t, 12.4, 13.1));
    S.nt2b.setAttribute('opacity', seg(t, 12.7, 13.4));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));

    // scene 3
    S.pairs3.forEach(function (p, i) {
      var op = seg(t, 16.5 + i * 0.25, 17.0 + i * 0.25);
      p.ln.setAttribute('opacity', op);
      p.c1.setAttribute('opacity', op);
      p.c2.setAttribute('opacity', op);
      p.lb.setAttribute('opacity', op);
    });
    S.box3a.setAttribute('opacity', seg(t, 18.0, 18.8));
    S.box3b.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.eq3.setAttribute('opacity', seg(t, 21.0, 21.8));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));

    // scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
