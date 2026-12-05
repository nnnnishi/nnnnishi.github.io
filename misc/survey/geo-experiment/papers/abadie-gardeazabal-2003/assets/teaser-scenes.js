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
    var n = o.cards.length, w = 320, gap = 50, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 168, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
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
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Abadie & Gardeazabal, The Economic Costs of Conflict: A Case Study of the Basque Country
// (AER 2003). Unofficial explainer.
// Scene 1 uses Table 3 values (1960s GDP & industry share). Scene 2 uses optimal weights (0.8508 / 0.1492).
// Scene 3 is a schematic (模式図) illustrating the ~10% post-1975 GDP gap quoted in the text.
// Scene 4 uses Table 6 & Section III.B compounded abnormal returns (+10.14% / -11.21%).
// Colours: orange = Spain as a whole (naive comparison); blue = synthetic Basque Country / estimated effect.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'テロ前のバスク地方は所得も工業比率も高く、<span class="A">スペイン全体</span>とは単純に比べられない。', en: '' },
    { ja: '他の16地域に非負で和が1の重みを最適化し、<span class="B">合成バスク</span>（カタルーニャ＋マドリード）を作る。', en: '' },
    { ja: '大規模テロが始まった1975年以降に差が開き、1人あたり GDP は約 10% 低くなった。', en: '' },
    { ja: '1998〜1999年の ETA 停戦でも、バスク関連株は好材料期に +10.14%、崩壊期に −11.21% 動いた。', en: '' },
    { ja: '対照地域の凸結合で反実仮想を作る合成コントロール法の原型を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: pre-terrorism Basque vs Spain (Table 3) =====
    var g1 = S.g[0];
    T(g1, 60, 86, '1960年代の経済指標（バスク地方 vs スペイン全体）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var metrics = [
      { label: '1人あたり GDP', bq: 5285.46, sp: 3633.25, max: 6000, lbq: '$5,285', lsp: '$3,633' },
      { label: '工業比率', bq: 45.08, sp: 26.60, max: 55, lbq: '45.1%', lsp: '26.6%' },
      { label: '人口密度', bq: 246.89, sp: 66.34, max: 280, lbq: '247人/km²', lsp: '66人/km²' }
    ];
    S.b1 = [];
    metrics.forEach(function (m, i) {
      var y = 138 + i * 105, x0 = 200, xw = 340;
      T(g1, x0 - 14, y + 32, m.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      el('line', { x1: x0, x2: x0, y1: y - 4, y2: y + 66, stroke: C.ink, 'stroke-width': 1.4 }, g1);
      var rBq = el('rect', { x: x0, y: y, width: 0, height: 26, rx: 4, fill: C.ink }, g1);
      var tBq = T(g1, x0 + (m.bq / m.max) * xw + 8, y + 19, m.lbq, { 'font-size': 14, 'font-weight': 600, fill: C.ink });
      var rSp = el('rect', { x: x0, y: y + 32, width: 0, height: 26, rx: 4, fill: C.a }, g1);
      var tSp = T(g1, x0 + (m.sp / m.max) * xw + 8, y + 51, m.lsp, { 'font-size': 14, 'font-weight': 600, fill: C.a });
      S.b1.push({ r: rBq, t: tBq, w: (m.bq / m.max) * xw, t0: 0.9 + i * 0.65 });
      S.b1.push({ r: rSp, t: tSp, w: (m.sp / m.max) * xw, t0: 1.2 + i * 0.65 });
    });
    el('rect', { x: 200, y: 458, width: 14, height: 14, rx: 3, fill: C.ink }, g1);
    T(g1, 222, 470, 'バスク地方', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 330, y: 458, width: 14, height: 14, rx: 3, fill: C.a }, g1);
    T(g1, 352, 470, 'スペイン全体', { 'font-size': 14, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 155, '単純比較は偏る', C.a, [
      ['テロ前から所得も', 15], ['工業比率も大きく違う', 15], null,
      ['スペイン全体と比べると', 15, C.muted], ['事前の成長力の差が', 15, C.muted], ['テロの影響に混ざる', 15, C.muted]
    ]);
    TZ.note(g1, '論文の表 3（1960年代）');

    // ===== scene 2: optimal weights =====
    var g2 = S.g[1];
    T(g2, 70, 92, '合成バスク = 対照16地域の重みつき平均', { 'font-size': 19, 'font-weight': 650, fill: C.b });
    var W = [['カタルーニャ', 0.8508], ['マドリード', 0.1492], ['その他 14 地域', 0]];
    S.w2 = W.map(function (w, i) {
      var y = 160 + i * 82, g = el('g', {}, g2);
      T(g, 215, y + 25, w[0], { 'font-size': 17, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: 230, y: y, width: 0, height: 36, rx: 5, fill: C.b }, g);
      var lb = T(g, 240 + w[1] * 360, y + 25, w[1] ? w[1].toFixed(4) : '0', { 'font-size': 16, 'font-weight': 650, fill: C.b });
      return { r: r, lb: lb, w: w[1] * 360, t0: 8.8 + i * 0.7 };
    });
    S.fit2 = el('g', {}, g2);
    el('rect', { x: 70, y: 405, width: 540, height: 64, rx: 10, fill: C.bsoft }, S.fit2);
    T(S.fit2, 92, 432, '1960年代の1人あたり GDP：バスク $5,285.46 vs 合成バスク $5,270.80', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });
    T(S.fit2, 92, 456, 'wⱼ ≥ 0 かつ Σwⱼ = 1 の制約で、データの範囲の外への外挿を防ぐ', { 'font-size': 14, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 165, '重みの選び方', C.b, [
      ['1960年代の成長予測変数', 15], ['を最もよく再現する重み', 15], null,
      ['予測変数の重要度 V は', 15, C.muted], ['1960〜69年 GDP 誤差', 15, C.muted], ['を最小にして決める', 15, C.muted]
    ]);
    TZ.note(g2, '論文 2.A 節・表 3');

    // ===== scene 3: schematic GDP divergence after 1975 =====
    var g3 = S.g[2];
    var X0 = 85, X1 = 580, Y0 = 430, Y1 = 110;
    function px(yr) { return X0 + (yr - 1960) / (1997 - 1960) * (X1 - X0); }
    function py(v) { return Y0 - (v - 40) / (125 - 40) * (Y0 - Y1); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [1960, 1970, 1975, 1985, 1995].forEach(function (yr) {
      T(g3, px(yr), Y0 + 24, String(yr), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: px(1975), x2: px(1975), y1: Y0, y2: Y1, stroke: C.muted, 'stroke-dasharray': '5 4', 'stroke-width': 1.4 }, g3);
    T(g3, px(1975) + 6, Y1 + 12, '大規模テロ拡大（1975年頃）', { 'font-size': 14, fill: C.muted });
    T(g3, X0 - 6, Y1 - 22, '実質1人あたり GDP（模式的な推移）', { 'font-size': 15, fill: C.muted });

    var syPts = [[1960, 48], [1965, 62], [1970, 74], [1975, 84], [1980, 86], [1985, 92], [1990, 108], [1995, 114], [1997, 118]];
    var bqPts = [[1960, 49], [1965, 63], [1970, 74], [1975, 83], [1980, 77], [1985, 81], [1990, 96], [1995, 104], [1997, 108]];
    function mkPath(pts) {
      return pts.map(function (p, i) { return (i ? 'L' : 'M') + px(p[0]).toFixed(1) + ' ' + py(p[1]).toFixed(1); }).join('');
    }
    S.sy3 = el('path', { d: mkPath(syPts), fill: 'none', stroke: C.b, 'stroke-width': 3.5, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g3);
    S.bq3 = el('path', { d: mkPath(bqPts), fill: 'none', stroke: C.ink, 'stroke-width': 3.5, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g3);
    S.lsy3 = T(g3, px(1997) + 6, py(118) + 5, '合成バスク', { 'font-size': 14, 'font-weight': 650, fill: C.b });
    S.lbq3 = T(g3, px(1997) + 6, py(108) + 5, 'バスク実績', { 'font-size': 14, 'font-weight': 650, fill: C.ink });
    S.gap3 = el('g', {}, g3);
    el('line', { x1: px(1985), x2: px(1985), y1: py(92), y2: py(81), stroke: C.b, 'stroke-width': 2.2 }, S.gap3);
    T(S.gap3, px(1985) + 8, py(86.5) + 5, '約 10% 低下', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 155, '1980〜90年代の損失', C.b, [
      ['最大で約 12% 下回り', 15], ['平均約 10% の GDP 減', 15, C.b, 650], null,
      ['差はテロ死者数と連動', 15], ['2〜3年後に応答が最大', 15, C.muted], null,
      ['カタルーニャのプラセボで', 15, C.muted], ['1980年代末まで一致', 15, C.muted]
    ]);
    TZ.note(g3, '模式図（割合は論文 2.A・2.B 節の本文）');

    // ===== scene 4: 1998-1999 truce event study (Table 6 & Section III.B) =====
    var g4 = S.g[3];
    T(g4, 65, 92, '1998〜1999年 ETA 停戦：バスク関連株 − 非バスク株の累積異常リターン', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var cx0 = 365, sc4 = 14; // +-12% -> +-168px (197..533)
    el('line', { x1: cx0, x2: cx0, y1: 140, y2: 405, stroke: C.ink, 'stroke-width': 1.6 }, g4);
    [-10, -5, 0, 5, 10].forEach(function (v) {
      var x = cx0 + v * sc4;
      el('line', { x1: x, x2: x, y1: 140, y2: 405, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, x, 430, (v > 0 ? '+' : '') + v + '%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g4, 70, 174, 'Good News 期（停戦が信認・22営業日）', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
    S.rGood = el('rect', { x: cx0, y: 186, width: 0, height: 42, rx: 5, fill: C.b }, g4);
    S.tGood = T(g4, cx0 + 10.14 * sc4 + 10, 214, '+10.14%', { 'font-size': 16, 'font-weight': 650, fill: C.b });

    T(g4, 70, 298, 'Bad News 期（和平が崩壊・66営業日）', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
    S.rBad = el('rect', { x: cx0, y: 310, width: 0, height: 42, rx: 5, fill: C.a }, g4);
    S.tBad = T(g4, cx0 - 11.21 * sc4 - 10, 338, '−11.21%', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });

    S.p4 = TZ.panel(g4, PX, 165, '自然実験の裏づけ', C.ink, [
      ['バスク関連 14 銘柄 vs', 15], ['非バスク 59 銘柄', 15], null,
      ['Fama-French 3要因調整', 15, C.muted], null,
      ['非バスク株の反応は', 15], ['0に近く有意でない', 15, C.b, 600]
    ]);
    TZ.note(g4, '論文の表 6・3.B 節の値');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['1人あたり GDP（1980〜90年代）', '約 10% 低下'], ['ETA 停戦の株価差', '+10.14% / −11.21%']],
      venue: 'AMERICAN ECONOMIC REVIEW 2003',
      title: ['The Economic Costs of Conflict:', 'A Case Study of the Basque Country'],
      tsize: 28,
      sub: '紛争の経済的コスト：バスク地方の事例研究',
      authors: ['Alberto Abadie, Javier Gardeazabal'],
      url: 'doi.org/10.1257/000282803321455188'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (b) {
      b.r.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.t.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));

    S.w2.forEach(function (b) {
      b.r.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.8))));
      b.lb.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.fit2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));

    S.sy3.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 16.8, 19.6)));
    S.bq3.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 17.2, 20.0)));
    S.lsy3.setAttribute('opacity', seg(t, 19.4, 20.0));
    S.lbq3.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.gap3.setAttribute('opacity', seg(t, 20.4, 21.1));
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));

    var wG = 10.14 * 14 * H.ease(seg(t, 25.0, 26.2));
    S.rGood.setAttribute('width', wG);
    S.tGood.setAttribute('opacity', seg(t, 26.0, 26.6));
    var wB = 11.21 * 14 * H.ease(seg(t, 26.8, 28.0));
    S.rBad.setAttribute('x', 365 - wB);
    S.rBad.setAttribute('width', wB);
    S.tBad.setAttribute('opacity', seg(t, 27.8, 28.4));
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
