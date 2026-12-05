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
    var n = o.cards.length, w = 330, gap = 46, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 168, 'font-size': 14.5, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.2 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 218 + i * 40, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 218 + o.title.length * 40;
    T(g, 480, y + 4, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 52 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 62 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Abadie, Diamond & Hainmueller, Comparative Politics and the Synthetic Control Method
// (AJPS 2015). Unofficial explainer.
// Scene 1 uses Table 2 & Table 4 values (West Germany vs OECD average vs Austria alone).
// Scene 2 uses Table 1 values (Synthetic Control weights vs Regression weights including negative weights).
// Scene 3 is a schematic (模式図) showing cross-validation (1971-80 / 1981-90) and post-1990 gap (~$1,600/yr, ~8%).
// Scene 4 summarises the 3 validation checks (1975 in-time placebo, ~16x RMSPE ratio p=1/17, leave-one-out).
// Colours: orange = regression extrapolation / naive comparison; blue = synthetic West Germany.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '統一前の西ドイツは、<span class="A">OECD 平均</span>とも最も近い単一国のオーストリアとも特徴がずれる。', en: '' },
    { ja: '<span class="A">線形回帰</span>は4か国に負の重みをつけて外挿するが、<span class="B">合成西ドイツ</span>は5か国の非負重みで表す。', en: '' },
    { ja: '交差検証で予測変数の重みを選び、統一後の1人あたり GDP は年平均約 1,600 ドル減（約 8%）と推定した。', en: '' },
    { ja: '1975年時点プラセボ、空間プラセボ（RMSPE 比 約16倍）、1か国除外の3つで頑健さを確かめる。', en: '' },
    { ja: '交差検証と多様なプラセボ検証を含む合成コントロール法の実務手順を体系化した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: West Germany vs OECD average vs Austria alone (Tables 2 & 4) =====
    var g1 = S.g[0];
    T(g1, 60, 86, '統一前（1981〜90年平均）の比較：単一国や OECD 平均では合わない', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var groups = [
      { title: '1人あたり GDP（PPP, 2002年米ドル）', y: 126, max: 18000, rows: [
        ['西ドイツ', 15808.9, '$15,809', C.ink],
        ['合成西ドイツ（5か国）', 15802.2, '$15,802', C.b],
        ['オーストリア単独', 14817.0, '$14,817', C.muted],
        ['OECD 16か国平均', 8021.1, '$8,021', C.a]
      ]},
      { title: '貿易開放度（GDP比 %）', y: 312, max: 85, rows: [
        ['西ドイツ', 56.8, '56.8%', C.ink],
        ['合成西ドイツ（5か国）', 56.9, '56.9%', C.b],
        ['オーストリア単独', 74.6, '74.6%', C.muted],
        ['OECD 16か国平均', 31.9, '31.9%', C.a]
      ]}
    ];
    S.b1 = [];
    groups.forEach(function (gr, gi) {
      T(g1, 60, gr.y, gr.title, { 'font-size': 15, 'font-weight': 600, fill: C.muted });
      var x0 = 230, xw = 320;
      el('line', { x1: x0, x2: x0, y1: gr.y + 12, y2: gr.y + 136, stroke: C.ink, 'stroke-width': 1.4 }, g1);
      gr.rows.forEach(function (r, ri) {
        var yy = gr.y + 18 + ri * 30;
        T(g1, x0 - 10, yy + 17, r[0], { 'font-size': 14, fill: r[3], 'text-anchor': 'end', 'font-weight': ri < 2 ? 600 : 400 });
        var w = (r[1] / gr.max) * xw;
        var rect = el('rect', { x: x0, y: yy, width: 0, height: 22, rx: 4, fill: r[3] }, g1);
        var lab = T(g1, x0 + w + 8, yy + 16, r[2], { 'font-size': 14, 'font-weight': 600, fill: r[3] });
        S.b1.push({ r: rect, l: lab, w: w, t0: 0.7 + gi * 1.4 + ri * 0.3 });
      });
    });
    S.p1 = TZ.panel(g1, PX, 165, '単一国では不足', C.a, [
      ['OECD 平均は GDP も', 15], ['貿易開放度も大きく外れる', 15], null,
      ['最も近いオーストリア単独', 15, C.muted], ['でも貿易開放度 74.6% と', 15, C.muted], ['西ドイツ 56.8% に差がある', 15, C.muted]
    ]);
    TZ.note(g1, '論文の表 2・表 4');

    // ===== scene 2: SCM weights vs Regression weights (Table 1) =====
    var g2 = S.g[1];
    T(g2, 60, 86, '対照国の重み：合成コントロール vs 線形回帰（どちらも和 = 1）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows2 = [
      ['オーストリア', 0.42, 0.26],
      ['米国', 0.22, 0.13],
      ['日本', 0.16, 0.19],
      ['スイス', 0.11, 0.05],
      ['オランダ', 0.09, 0.14],
      ['イタリア', 0, -0.05],
      ['ポルトガル', 0, -0.08],
      ['ギリシャ', 0, -0.09]
    ];
    var z2 = 305, sc2 = 580; // 0.42 -> 244px (549), -0.09 -> -52px (253)
    el('line', { x1: z2, x2: z2, y1: 112, y2: 454, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, z2, 476, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, z2 + 0.4 * sc2, 476, '+0.4', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, z2 - 0.1 * sc2, 476, '−0.1', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    S.w2 = [];
    rows2.forEach(function (r, i) {
      var y = 122 + i * 41;
      T(g2, 180, y + 20, r[0], { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'end' });
      var rSc = el('rect', { x: z2, y: y, width: 0, height: 14, rx: 3, fill: C.b }, g2);
      var lSc = T(g2, z2 + r[1] * sc2 + 6, y + 12, r[1] > 0 ? r[1].toFixed(2) : '', { 'font-size': 13.5, 'font-weight': 600, fill: C.b });
      var rRg = el('rect', { x: z2, y: y + 16, width: 0, height: 14, rx: 3, fill: C.a }, g2);
      var lRg = T(g2, r[2] >= 0 ? z2 + r[2] * sc2 + 6 : z2 + r[2] * sc2 - 6, y + 28, r[2] >= 0 ? r[2].toFixed(2) : '−' + Math.abs(r[2]).toFixed(2), { 'font-size': 13.5, 'font-weight': 600, fill: C.a, 'text-anchor': r[2] >= 0 ? 'start' : 'end' });
      S.w2.push({ rSc: rSc, lSc: lSc, wSc: r[1] * sc2, rRg: rRg, lRg: lRg, vRg: r[2], wRg: Math.abs(r[2]) * sc2, t0: 8.7 + i * 0.35 });
    });
    S.p2 = TZ.panel(g2, PX, 155, '回帰は負の重みで外挿', C.b, [
      ['合成コントロール（青）', 15, C.b, 650], ['5か国のみ正、外挿なし', 15], null,
      ['線形回帰（橙）', 15, C.a, 650], ['4か国が負（他にスペイン −0.01）', 14.5], ['データの外へ外挿する', 15, C.muted]
    ]);
    TZ.note(g2, '論文の表 1（主な8か国を抜粋）');

    // ===== scene 3: CV timeline + schematic post-1990 gap =====
    var g3 = S.g[2];
    var X0 = 85, X1 = 585, Y0 = 425, Y1 = 120;
    function px(yr) { return X0 + (yr - 1960) / (2003 - 1960) * (X1 - X0); }
    function py(v) { return Y0 - (v - 5000) / (33000 - 5000) * (Y0 - Y1); }
    el('rect', { x: px(1971), y: Y1, width: px(1980) - px(1971), height: Y0 - Y1, fill: C.bsoft, opacity: 0.7 }, g3);
    el('rect', { x: px(1981), y: Y1, width: px(1990) - px(1981), height: Y0 - Y1, fill: '#FCEBDF', opacity: 0.7 }, g3);
    T(g3, (px(1971) + px(1980)) / 2, Y1 + 18, '学習', { 'font-size': 13.5, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g3, (px(1981) + px(1990)) / 2, Y1 + 18, '検証', { 'font-size': 13.5, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [1960, 1970, 1980, 1990, 2000].forEach(function (yr) {
      T(g3, px(yr), Y0 + 24, String(yr), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: px(1990), x2: px(1990), y1: Y0, y2: Y1, stroke: C.ink, 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }, g3);
    T(g3, px(1990) + 6, Y1 + 18, '1990年統一', { 'font-size': 14, 'font-weight': 600, fill: C.ink });
    T(g3, X0 - 6, Y1 - 18, '1人あたり GDP（PPP, 2002年米ドル・模式的推移）', { 'font-size': 14.5, fill: C.muted });

    var sy3Pts = [[1960, 6800], [1970, 10800], [1980, 14600], [1990, 20000], [1992, 21200], [1997, 25400], [2003, 30800]];
    var wg3Pts = [[1960, 6900], [1970, 10900], [1980, 14500], [1990, 20000], [1992, 21600], [1997, 23600], [2003, 27500]];
    function mkPath(pts) {
      return pts.map(function (p, i) { return (i ? 'L' : 'M') + px(p[0]).toFixed(1) + ' ' + py(p[1]).toFixed(1); }).join('');
    }
    S.sy3 = el('path', { d: mkPath(sy3Pts), fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g3);
    S.wg3 = el('path', { d: mkPath(wg3Pts), fill: 'none', stroke: C.ink, 'stroke-width': 3.5, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g3);
    S.lsy3 = T(g3, px(2003) + 6, py(30800) + 5, '合成', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    S.lwg3 = T(g3, px(2003) + 6, py(27500) + 5, '西ドイツ', { 'font-size': 14, 'font-weight': 650, fill: C.ink });
    S.gap3 = el('g', {}, g3);
    el('line', { x1: px(2003) - 4, x2: px(2003) - 4, y1: py(30800), y2: py(27500), stroke: C.b, 'stroke-width': 2.2 }, S.gap3);
    T(S.gap3, px(2003) - 12, py(29150) + 5, '約 12% 差', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });

    S.p3 = TZ.panel(g3, PX, 150, '交差検証と統一のコスト', C.b, [
      ['1971〜80年学習・81〜90年検証', 14.5], ['で予測変数重み vₘ を選択', 14.5], null,
      ['1990〜2003年の平均で', 15], ['年約 1,600 ドル減', 16, C.b, 650], ['（1990年水準の約 8%）', 14.5, C.b, 600], null,
      ['最初の2年は需要ブームで', 14.5, C.muted], ['差が小さく92年以降に拡大', 14.5, C.muted]
    ]);
    TZ.note(g3, '模式図（数値は論文本文 p.502–504）');

    // ===== scene 4: 3 validation checks =====
    var g4 = S.g[3];
    T(g4, 60, 86, '推定結果の信頼性を確かめる3つの検証', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    var cards4 = [
      { y: 120, tag: '1. 時点プラセボ（1975年）', val: '1975〜90年に差なし', desc: '約15年前に偽の統一を置いても両系列は乖離しない（1970・1980年も同様）', col: C.b },
      { y: 238, tag: '2. 空間プラセボ（全17か国）', val: 'RMSPE 比 約 16 倍（最大）', desc: '統一前後 RMSPE 比は西ドイツが最大。無作為に選ばれる確率は 1/17 ≃ 0.059', col: C.b },
      { y: 356, tag: '3. leave-one-out 感度分析', val: '米国除外でも 約 630 ドル減', desc: '正の重みを持つ5か国を1つずつ除いても負の効果が残る（2003年で約 7% 差）', col: C.ink }
    ];
    S.c4 = cards4.map(function (c, i) {
      var cg = el('g', { opacity: 0 }, g4);
      el('rect', { x: 60, y: c.y, width: 560, height: 96, rx: 12, fill: i < 2 ? C.bsoft : '#F2F4F7', stroke: i < 2 ? C.b : C.hair, 'stroke-width': 1.5 }, cg);
      T(cg, 82, c.y + 30, c.tag, { 'font-size': 15, 'font-weight': 650, fill: c.col });
      T(cg, 600, c.y + 30, c.val, { 'font-size': 16, 'font-weight': 650, fill: c.col, 'text-anchor': 'end' });
      T(cg, 82, c.y + 66, c.desc, { 'font-size': 14, fill: C.ink });
      return { g: cg, t0: 24.8 + i * 1.3 };
    });
    S.p4 = TZ.panel(g4, PX, 155, '疎な合成コントロール', C.ink, [
      ['対照国数を 4・3・2 国に', 15], ['減らしても当てはまりは', 15], ['緩やかな低下にとどまる', 15], null,
      ['1か国（オーストリア単独）', 15, C.a, 600], ['にすると統一前の', 15, C.muted], ['当てはまりが大きく悪化', 15, C.muted]
    ]);
    TZ.note(g4, '論文 p.504–507 の値');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['1990〜2003 年の平均', '約 1,600 ドル減（約 8%）'], ['空間プラセボ（17か国）', 'RMSPE 比 約 16 倍（p ≃ 0.059）']],
      venue: 'AMERICAN JOURNAL OF POLITICAL SCIENCE 2015',
      title: ['Comparative Politics and', 'the Synthetic Control Method'],
      tsize: 30,
      sub: '比較政治学と合成コントロール法',
      authors: ['Alberto Abadie, Alexis Diamond, Jens Hainmueller'],
      url: 'doi.org/10.1111/ajps.12116'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (b) {
      b.r.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.6))));
      b.l.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));

    S.w2.forEach(function (b) {
      var kSc = H.ease(seg(t, b.t0, b.t0 + 0.6));
      b.rSc.setAttribute('width', Math.max(0, b.wSc * kSc));
      b.lSc.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
      var kRg = H.ease(seg(t, b.t0 + 0.2, b.t0 + 0.8));
      var wRg = b.wRg * kRg;
      if (b.vRg < 0) { b.rRg.setAttribute('x', 305 - wRg); b.rRg.setAttribute('width', wRg); }
      else { b.rRg.setAttribute('x', 305); b.rRg.setAttribute('width', wRg); }
      b.lRg.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));

    S.sy3.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 16.8, 19.6)));
    S.wg3.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 17.2, 20.0)));
    S.lsy3.setAttribute('opacity', seg(t, 19.4, 20.0));
    S.lwg3.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.gap3.setAttribute('opacity', seg(t, 20.4, 21.1));
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));

    S.c4.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.7)); });
    S.p4.setAttribute('opacity', seg(t, 28.8, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
