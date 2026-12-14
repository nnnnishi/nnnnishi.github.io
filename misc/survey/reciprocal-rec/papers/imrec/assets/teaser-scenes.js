// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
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
  // paired horizontal bars (orange vs blue) on a common linear axis
  // o: {x0, x1, v0, v1, y0, rowH, rows:[{label, a, b, la, lb}], t0, dt, ticks:[..], fmt}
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
  // a small binary tree drawn from a nested spec: {l:'B', y:[..], n:[..]} or {leaf:'1'}
  // returns {g, nodes:[{el, depth}], edges:[...]} ; dx halves per level
  function tree(g, spec, x, y, dx, dy, color) {
    var out = { nodes: [], edges: [] };
    (function rec(s, x, y, dx, d) {
      if (s.leaf != null) {
        var r = el('rect', { x: x - 20, y: y - 16, width: 40, height: 32, rx: 6, fill: '#fff', stroke: color, 'stroke-width': 1.8 }, g);
        var tx = el('text', { x: x, y: y + 6, 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }, g); tx.textContent = s.leaf;
        out.nodes.push({ el: r, tx: tx, d: d, leaf: true });
        return;
      }
      [[s.yes, -1, '1'], [s.no, 1, '0']].forEach(function (c) {
        var e = el('line', { x1: x, y1: y + 18, x2: x + c[1] * dx, y2: y + dy - 18, stroke: color, 'stroke-width': 1.8 }, g);
        var lb = el('text', { x: x + c[1] * dx / 2 + c[1] * 10, y: y + dy / 2 + 4, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g); lb.textContent = c[2];
        out.edges.push({ el: e, lb: lb, d: d });
        rec(c[0], x + c[1] * dx, y + dy, dx / 2, d + 1);
      });
      var ci = el('circle', { cx: x, cy: y, r: 20, fill: color }, g);
      var tx = el('text', { x: x, y: y + 6, 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: '#fff' }, g); tx.textContent = s.l;
      out.nodes.push({ el: ci, tx: tx, d: d });
    })(spec, x, y, dx, 0);
    return out;
  }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — Neve, McConville, ImRec: Learning Reciprocal Preferences Using Images (RecSys 2020).
// Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図; the faces are plain placeholders, not data). Scene 4 uses
// Table 3 of the paper (AUC by the number of Like/Nope indicators); the title cards use Tables 2 and 3.
// Colours: orange = existing methods (RECON, LFRR); blue = ImRec.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '登録したばかりの利用者は好意の履歴が少なく、<span class="A">協調フィルタリングの相互推薦</span>は手がかりを持たない。写真なら全員にある。', en: '' },
    { ja: '<span class="B">ImRec</span> はシャム型の CNN で、候補の写真が、利用者がこれまでに Like した写真とどれだけ近いかを測る。', en: '' },
    { ja: '比べた得点の分布から片方向の得点を出し、両方向の得点を調和平均でまとめてマッチの得点にする。', en: '' },
    { ja: '好意の記録が 5 件未満の利用者では、ImRec の AUC が<span class="A">潜在因子モデルの LFRR</span> を上回った。', en: '' },
    { ja: 'プロフィールの写真だけから両方向の選好を学び、コールドスタートの相互推薦に使った研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // a placeholder photo: rounded frame with a simple head-and-shoulders glyph
  function photo(g, x, y, s, col) {
    var p = el('g', {}, g);
    el('rect', { x: x, y: y, width: s, height: s, rx: 8, fill: C.panel, stroke: col || C.ink, 'stroke-width': 1.6 }, p);
    el('circle', { cx: x + s / 2, cy: y + s * 0.4, r: s * 0.17, fill: col || C.muted, 'fill-opacity': 0.55 }, p);
    el('path', { d: 'M' + (x + s * 0.2) + ' ' + (y + s * 0.92) + ' Q' + (x + s / 2) + ' ' + (y + s * 0.5) + ' ' + (x + s * 0.8) + ' ' + (y + s * 0.92) + ' Z', fill: col || C.muted, 'fill-opacity': 0.55 }, p);
    return p;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: cold start =====
    var g1 = S.g[0];
    T(g1, 70, 100, '好意の履歴（Like と Nope）', { 'font-size': 15, fill: C.muted });
    var hist = [['長く使っている利用者', 12], ['登録したばかりの利用者', 1]];
    S.h1 = hist.map(function (h, i) {
      var g = el('g', {}, g1), y = 140 + i * 110;
      T(g, 70, y, h[0], { 'font-size': 15, fill: C.ink });
      for (var k = 0; k < h[1]; k++) el('rect', { x: 70 + k * 30, y: y + 16, width: 22, height: 22, rx: 4, fill: k % 3 === 2 ? C.gray : C.a }, g);
      if (h[1] < 2) T(g, 110, y + 33, '記録がほとんどない', { 'font-size': 14, fill: C.a });
      return g;
    });
    S.ph1 = el('g', {}, g1);
    T(S.ph1, 70, 370, 'プロフィールの写真は登録の時点からある', { 'font-size': 15, fill: C.b });
    for (var q = 0; q < 5; q++) photo(S.ph1, 70 + q * 70, 390, 56, C.b);
    S.p1 = TZ.panel(g1, PX + 20, 150, 'コールドスタート', C.a, [['相手の好意の履歴から学ぶ', 15], ['協調フィルタリングは、', 15], ['履歴の少ない利用者に弱い', 15], null, ['写真なら履歴がなくても使える', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: siamese network =====
    var g2 = S.g[1];
    S.a2 = el('g', {}, g2);
    T(S.a2, 70, 100, 'x が Like した写真', { 'font-size': 15, fill: C.muted });
    photo(S.a2, 80, 120, 90, C.ink);
    T(S.a2, 70, 260, '候補 y の写真', { 'font-size': 15, fill: C.muted });
    photo(S.a2, 80, 280, 90, C.ink);
    S.n2 = el('g', {}, g2);
    [165, 325].forEach(function (y) {
      el('line', { x1: 176, y1: y, x2: 226, y2: y, stroke: C.ink, 'stroke-width': 1.6 }, S.n2);
    });
    [165, 325].forEach(function (y) {
      el('rect', { x: 230, y: y - 30, width: 130, height: 60, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.n2);
      T(S.n2, 295, y - 4, '同じ CNN', { 'font-size': 15, 'text-anchor': 'middle', fill: C.b });
      T(S.n2, 295, y + 18, '128 次元', { 'font-size': 13, 'text-anchor': 'middle', fill: C.muted });
    });
    S.d2 = el('g', {}, g2);
    el('line', { x1: 364, y1: 165, x2: 420, y2: 245, stroke: C.ink, 'stroke-width': 1.6 }, S.d2);
    el('line', { x1: 364, y1: 325, x2: 420, y2: 245, stroke: C.ink, 'stroke-width': 1.6 }, S.d2);
    el('rect', { x: 424, y: 215, width: 150, height: 60, rx: 10, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.d2);
    T(S.d2, 499, 241, '埋め込みの距離', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    T(S.d2, 499, 262, 'から Like の確率', { 'font-size': 14, 'text-anchor': 'middle', fill: C.b });
    S.p2 = TZ.panel(g2, PX + 40, 150, 'シャム型ネットワーク', C.b, [['入力は 100 × 100 の顔写真', 15], ['損失は 2 値の交差エントロピー', 15], null, ['推論では、最近 Like した', 15, C.muted], ['写真（最大 30 枚）と', 15, C.muted], ['それぞれ比べる', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: random forest + harmonic mean =====
    var g3 = S.g[2];
    T(g3, 70, 96, '30 枚との比較の得点を 5 つの区間に数える', { 'font-size': 15, fill: C.muted });
    var hx = [2, 4, 9, 10, 5];
    S.hb3 = hx.map(function (v, i) {
      var r = el('rect', { x: 80 + i * 44, y: 260, width: 34, height: 0, fill: C.b, 'fill-opacity': 0.75 }, g3);
      return { r: r, h: v * 12 };
    });
    el('line', { x1: 74, x2: 300, y1: 260, y2: 260, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 80, 282, '0', { 'font-size': 13, fill: C.muted });
    T(g3, 294, 282, '1', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    S.rf3 = el('g', {}, g3);
    el('line', { x1: 310, y1: 200, x2: 350, y2: 200, stroke: C.ink, 'stroke-width': 1.6 }, S.rf3);
    el('rect', { x: 354, y: 170, width: 170, height: 60, rx: 10, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.rf3);
    T(S.rf3, 439, 197, 'ランダムフォレスト', { 'font-size': 14, 'text-anchor': 'middle', fill: C.b });
    T(S.rf3, 439, 218, 'x → y の得点', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    S.hm3 = el('g', {}, g3);
    el('rect', { x: 354, y: 260, width: 170, height: 44, rx: 10, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.hm3);
    T(S.hm3, 439, 288, 'y → x の得点', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    el('rect', { x: 80, y: 350, width: 444, height: 70, rx: 12, fill: C.bsoft }, S.hm3);
    T(S.hm3, 302, 380, '両方向の調和平均 ＝ マッチの得点', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    T(S.hm3, 302, 406, '片方の得点が低ければ全体も低くなる', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    S.p3 = TZ.panel(g3, PX + 40, 150, '片方向から両方向へ', C.b, [['分布を入力にした', 15], ['回帰で片方向の得点', 15], null, ['両方向をそろえて', 15], ['相互の得点にする', 15]]);
    TZ.note(g3, '模式図（区間の高さは例）');

    // ===== scene 4: Table 3 =====
    var g4 = S.g[3];
    T(g4, 70, 70, '好意の記録の数ごとの AUC（論文 Table 3）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 120, X1 = 560, Y0 = 440, Y1 = 120, V0 = 0.5, V1 = 0.72;
    var xs = [1, 3, 5, 7];
    function px(v) { return X0 + (v - 1) / 6 * (X1 - X0); }
    function py(v) { return Y0 - (v - V0) / (V1 - V0) * (Y0 - Y1); }
    [0.5, 0.55, 0.6, 0.65, 0.7].forEach(function (v) {
      el('line', { x1: X0, x2: X1, y1: py(v), y2: py(v), stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, X0 - 10, py(v) + 5, v.toFixed(2), { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    });
    xs.forEach(function (x) { T(g4, px(x), Y0 + 24, String(x), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g4, X1, Y0 + 48, '好意の記録の数', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var series = [['ImRec', [0.613, 0.625, 0.633, 0.639], C.b], ['LFRR', [0.530, 0.604, 0.639, 0.696], C.a]];
    S.lines4 = series.map(function (s, k) {
      var g = el('g', {}, g4);
      var pts = s[1].map(function (v, i) { return px(xs[i]) + ',' + py(v); }).join(' ');
      el('polyline', { points: pts, fill: 'none', stroke: s[2], 'stroke-width': 3 }, g);
      s[1].forEach(function (v, i) {
        el('circle', { cx: px(xs[i]), cy: py(v), r: 5, fill: s[2] }, g);
        T(g, px(xs[i]) + (k === 0 ? -6 : 8), py(v) + (k === 0 ? -12 : 20), v.toFixed(3), { 'font-size': 13, fill: s[2], 'text-anchor': k === 0 ? 'end' : 'start' });
      });
      T(g, X1 + 12, py(s[1][3]) + 5, s[0], { 'font-size': 15, 'font-weight': 650, fill: s[2] });
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 40, 150, '記録が少ないうちは写真', C.b, [['1 件：0.613 対 0.530', 15], ['5 件以上で LFRR が上回る', 15], null, ['論文は、最初の 5 回は', 15, C.muted], ['ImRec、その後は LFRR に', 15, C.muted], ['切り替える組み合わせを提案', 15, C.muted]]);
    TZ.note(g4, '論文 Table 3 の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['F1（対 RECON）', '0.71 対 0.61'], ['記録 1 件の AUC（対 LFRR）', '0.613 対 0.530']],
      venue: 'ACM RECSYS 2020', title: ['ImRec: Learning Reciprocal', 'Preferences Using Images'], tsize: 30,
      sub: '画像から相互の選好を学ぶ', authors: ['James Neve, Ryan McConville'], url: 'doi.org/10.1145/3383313.3411476'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.h1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 1.2, 1.4 + i * 1.2)); });
    S.ph1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));
    S.a2.setAttribute('opacity', seg(t, 8.6, 9.2));
    S.n2.setAttribute('opacity', seg(t, 9.8, 10.4));
    S.d2.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    var u = seg(t, 16.6, 17.8);
    S.hb3.forEach(function (b) { b.r.setAttribute('height', b.h * u); b.r.setAttribute('y', 260 - b.h * u); });
    S.rf3.setAttribute('opacity', seg(t, 18.2, 18.8));
    S.hm3.setAttribute('opacity', seg(t, 19.6, 20.2));
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));
    S.lines4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.8 + i * 1.4, 25.4 + i * 1.4)); });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
