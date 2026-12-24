// ---- shared helpers for the survey explainer teasers (Japanese-only pages) ----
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
  // title card: o = {cards:[[label, value]...], venue, title:[l1,l2], sub, authors:[..lines], url}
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
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Zhu, Wang, Cox & Taylor, Risky Business (SIGIR 2009). Unofficial explainer.
// Scenes 1 and 3: two toy normal posteriors, scored with mu - b sigma^2 / 2 (Eq. 8 for a normal distribution);
// scene 2 draws the LINEX loss (Eq. 4) with b = 1; scene 4 plots MRR of Table 2.
// Colours: orange = point estimate only; blue = risk-aware score.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">関連度の推定値だけで並べる</span>と、その推定がどれだけ不確かかは順位に入らない。', en: '' },
    { ja: '<span class="B">過大評価の損失を重くする</span>と、期待損失を最小にする点数は平均より低くなる。', en: '' },
    { ja: 'パラメータ b を大きくすると、不確かな文書の点数が下がり、<span class="B">確かな文書</span>が上に来る。', en: '' },
    { ja: '最初の関連文書の順位を見る MRR は、<span class="B">提案手法</span>が5つのデータのすべてで上回った。', en: '' },
    { ja: '関連度の平均から分散に応じた分を引き、どれだけリスクをとるかを b で決める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  // toy posteriors
  var DA = { m: 0.60, s: 0.15 }, DB = { m: 0.55, s: 0.05 };
  function score(d, b) { return d.m - b * d.s * d.s / 2; }
  function curve(d, y0, amp) {
    var p = '';
    for (var k = 0; k <= 200; k++) { var v = 0.15 + k * 0.0045, z = (v - d.m) / d.s; p += (k ? 'L' : 'M') + XN(v).toFixed(1) + ' ' + (y0 - amp * Math.exp(-z * z / 2)).toFixed(1); }
    return p;
  }
  function XN(v) { return 70 + (v - 0.15) / 0.9 * 550; }
  // scene 4: Table 2, MRR
  var COL = ['CSIRO', 'WT10g', 'Robust', 'Robust hard', 'TREC8'];
  var JM = [0.849, 0.436, 0.544, 0.373, 0.474], OUR = [0.89, 0.634, 0.618, 0.455, 0.621];
  var LJ = ['0.849', '0.436', '0.544', '0.373', '0.474'], LO = ['0.89', '0.634*', '0.618*', '0.455*', '0.621*'];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 62, '関連度の事後分布（高いところほど起こりやすい）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.d1 = [[DA, 250, 110, '文書 A：平均 0.60、標準偏差 0.15', '1 位'], [DB, 450, 140, '文書 B：平均 0.55、標準偏差 0.05', '2 位']].map(function (r) {
      var g = el('g', {}, g1), y = r[1];
      el('line', { x1: 70, x2: 620, y1: y, y2: y, stroke: C.gray, 'stroke-width': 1.5 }, g);
      el('path', { d: curve(r[0], y, r[2]) + 'L620 ' + y + 'L70 ' + y + 'Z', fill: C.gray, opacity: 0.45 }, g);
      el('line', { x1: XN(r[0].m), x2: XN(r[0].m), y1: y, y2: y - r[2], stroke: C.a, 'stroke-width': 4 }, g);
      T(g, 70, y + 26, r[3], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      var n = T(g, 600, y - 40, r[4], { 'font-size': 24, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
      return { g: g, n: n };
    });
    S.p1 = TZ.panel(g1, PX, 170, '推定値だけの並び', C.a, [['使うのは平均（縦線）', 16], ['だけ', 16], null, ['A は推定値が高いが、', 16], ['大きく外れることもある', 16], null, ['B は少し低いが、', 16], ['外れる幅は小さい', 16]]);
    TZ.note(g1, '模式図（値は解説者が置いた）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    var X = function (v) { return 345 + v * 130; }, Y = function (l) { return 420 - l * 72; };
    T(g2, 70, 62, '損失の大きさ', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('path', { d: 'M70 420 H620 M345 84 V420', stroke: C.ink, 'stroke-width': 1.5, fill: 'none' }, g2);
    var pts = '';
    for (var k = -80; k <= 80; k++) { var v = k / 40; pts += (k > -80 ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(Math.exp(v) - v - 1).toFixed(1); }
    S.c2 = el('path', { d: pts, fill: 'none', stroke: C.b, 'stroke-width': 5, pathLength: 100, 'stroke-dasharray': '100 100' }, g2);
    T(g2, 70, 452, '← 過小評価', { 'font-size': 17, 'font-weight': 600, fill: C.muted });
    T(g2, 620, 452, '過大評価 →', { 'font-size': 17, 'font-weight': 600, fill: C.b, 'text-anchor': 'end' });
    T(g2, 345, 482, '点数から真の値を引いた差', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    S.t2a = T(g2, 90, 280, 'ほぼ1次関数で増える', { 'font-size': 17, 'font-weight': 600, fill: C.muted });
    S.t2b = T(g2, 380, 130, '指数関数で増える', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 170, 'LINEX 損失（b > 0）', C.b, [['高く見積もりすぎた', 16], ['ときの損失が大きい', 16], null, ['推定が不確かなほど', 16], ['点数を低めにして', 16], ['おくほうがよい', 16]]);
    TZ.note(g2, '論文の損失関数に b = 1 を入れて作図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.d3 = [[DA, 170, 90, '文書 A（不確か）'], [DB, 310, 100, '文書 B（確か）']].map(function (r) {
      var y = r[1];
      el('line', { x1: 70, x2: 620, y1: y, y2: y, stroke: C.gray, 'stroke-width': 1.5 }, g3);
      el('path', { d: curve(r[0], y, r[2]) + 'L620 ' + y + 'L70 ' + y + 'Z', fill: C.gray, opacity: 0.4 }, g3);
      el('line', { x1: XN(r[0].m), x2: XN(r[0].m), y1: y, y2: y - r[2], stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g3);
      T(g3, 70, y - 66, r[3], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      var ln = el('line', { y1: y, y2: y - r[2], stroke: C.b, 'stroke-width': 5 }, g3);
      var n = el('text', { x: 620, y: y - 40, 'font-size': 20, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' }, g3);
      return { d: r[0], ln: ln, n: n };
    });
    T(g3, 70, 366, 'パラメータ b', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 80, x2: 600, y1: 396, y2: 396, stroke: C.gray, 'stroke-width': 6, 'stroke-linecap': 'round' }, g3);
    [0, 5, 10].forEach(function (v) { T(g3, 80 + v * 52, 430, String(v), { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' }); });
    S.k3 = el('circle', { cx: 80, cy: 396, r: 13, fill: C.b }, g3);
    S.t3a = T(g3, 70, 476, '上に来るのは A（平均が高いほう）', { 'font-size': 20, 'font-weight': 650, fill: C.a });
    S.t3b = T(g3, 70, 476, '上に来るのは B（確かなほう）', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 150, '平均 − b × 分散 ÷ 2', C.b, [['点線は平均、', 16], ['青い線は点数', 16], null, ['分散の大きい A は', 16], ['b とともに大きく下がる', 16], null, ['b = 5 で順位が', 16], ['入れ替わる', 16]]);
    TZ.note(g3, '模式図（値は解説者が置き、正規分布の場合の式で計算）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 56, 'MRR（最初の関連文書の順位の逆数の平均）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var XM = function (v) { return 190 + (v - 0.3) / 0.7 * 440; };
    [0.4, 0.6, 0.8, 1.0].forEach(function (v) {
      el('line', { x1: XM(v), x2: XM(v), y1: 84, y2: 446, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, XM(v), 470, v.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.r4 = COL.map(function (c, i) {
      var y = 118 + i * 72, g = el('g', {}, g4), p = JM[i], q = OUR[i];
      T(g4, 70, y + 6, c, { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      var ln = el('line', { x1: XM(p), x2: XM(p), y1: y, y2: y, stroke: C.gray, 'stroke-width': 4 }, g);
      el('circle', { cx: XM(p), cy: y, r: 9, fill: C.a }, g);
      T(g, XM(p) + (i === 3 ? 0 : -16), i === 3 ? y - 16 : y + 6, LJ[i], { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': i === 3 ? 'middle' : 'end' });
      var o = el('g', {}, g);
      el('circle', { cx: XM(q), cy: y, r: 9, fill: C.b }, o);
      T(o, XM(q) + 16, y + 6, LO[i], { 'font-size': 15, 'font-weight': 600, fill: C.b });
      return { g: g, ln: ln, q: o, xa: XM(p), xb: XM(q) };
    });
    S.p4 = TZ.panel(g4, PX + 10, 150, '', C.b, [['● Jelinek-Mercer', 16, C.a, 600], ['   平滑化だけ', 16, C.a, 600], ['● リスク回避を追加', 16, C.b, 600], null, ['* は統計的に有意', 15, C.muted], ['横軸は 0 から', 15, C.muted], ['始まらない', 15, C.muted]]);
    TZ.note(g4, '論文の Table 2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['点数', '平均 − b × 分散 ÷ 2'], ['b > 0 のとき', 'リスク回避']],
      venue: 'SIGIR 2009', title: ['Risky Business: Modeling and Exploiting', 'Uncertainty in Information Retrieval'], tsize: 30,
      sub: 'リスクのある仕事：情報検索での不確かさのモデル化と利用', authors: ['Jianhan Zhu, Jun Wang, Ingemar Cox, Michael Taylor'], url: 'doi.org/10.1145/1571941.1571961'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (r, i) { r.g.setAttribute('opacity', seg(t, 0.8 + i * 1.0, 1.4 + i * 1.0)); r.n.setAttribute('opacity', seg(t, 3.2, 3.8)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.c2.setAttribute('stroke-dashoffset', 100 * (1 - seg(t, 9.0, 11.6)));
    S.t2a.setAttribute('opacity', seg(t, 9.8, 10.4)); S.t2b.setAttribute('opacity', seg(t, 11.4, 12.0));
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    var b = 10 * seg(t, 18.0, 21.8), v = S.d3.map(function (r) { return score(r.d, b); }), bw = v[1] > v[0];
    S.d3.forEach(function (r, i) {
      r.ln.setAttribute('x1', XN(v[i])); r.ln.setAttribute('x2', XN(v[i]));
      r.n.textContent = (v[i] + 1e-9).toFixed(3); r.n.setAttribute('fill', (i === 1) === bw ? (bw ? C.b : C.a) : C.muted);
    });
    S.k3.setAttribute('cx', 80 + b * 52);
    S.t3a.setAttribute('opacity', bw ? 0 : 1); S.t3b.setAttribute('opacity', bw ? 1 : 0);
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.r4.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 24.8 + i * 0.5, 25.2 + i * 0.5));
      r.ln.setAttribute('x2', r.xa + (r.xb - r.xa) * seg(t, 25.2 + i * 0.5, 25.9 + i * 0.5));
      r.q.setAttribute('opacity', seg(t, 25.7 + i * 0.5, 26.1 + i * 0.5));
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
