// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages; copied from the appointment-slot pages) ----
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
  // a row of slot cells (one resource's timeline). returns array of rects; fill set in render or here
  // o: {x, y, n, w, h, label, states:[0 free | 1 booked | 2 highlight-a | 3 highlight-b], gap}
  function slots(g, o) {
    var cells = [], gap = o.gap == null ? 3 : o.gap;
    if (o.label) T(g, o.x - 12, o.y + o.h / 2 + 6, o.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    for (var k = 0; k < o.n; k++) {
      var s = o.states ? o.states[k] : 0;
      cells.push(el('rect', { x: o.x + k * o.w, y: o.y, width: o.w - gap, height: o.h, rx: 4,
        fill: s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : '#fff', stroke: s ? 'none' : C.hair, 'stroke-width': 1.4 }, g));
    }
    return cells;
  }
  function fillOf(s) { return s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : s === 4 ? '#FCEBDF' : s === 5 ? C.bsoft : '#fff'; }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree, slots: slots, fillOf: fillOf };
})();
// =====================================================================
// teaser-scenes.js — T. Mulc et al., NNN: Next-Generation Neural Networks for Marketing Measurement
// (arXiv 2504.06212v3, 2025). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses the test-period R² of Tables 1-2
// (MMM 0.44 / NNN 0.95 low variance; MMM 0.21 / NNN 0.96 high variance) and the test MAPE of Table 4
// (MMM 189.0%, NNN 10.0%).
// Colours: orange = current MMM (scalar inputs, fixed functional forms); blue = NNN (embeddings, attention).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'MMM はチャネルを表示回数などのスカラーで表すので、<span class="A">表示回数が同じなら広告の出来の違いが見えない</span>。', en: '' },
    { ja: 'NNN はチャネルを埋め込みベクトルで表し、<span class="B">長さで量を、向きで質を表す</span>。', en: '' },
    { ja: '時間の注意で過去52週のどこを見るかを学び、検索を経由する間接の効果も予測する。', en: '' },
    { ja: '合成データのテスト期間の R² は <span class="A">MMM の 0.21〜0.44</span> に対し、<span class="B">NNN は 0.95 以上</span>だった。', en: '' },
    { ja: 'NNN は量に対する飽和、費用、不確実性をまだ持たず、予算配分に使うにはこれからの研究が要る。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function arrow(g, x1, y1, x2, y2, col, w) {
    var a = el('g', {}, g), ang = Math.atan2(y2 - y1, x2 - x1), L = 12;
    el('line', { x1: x1, y1: y1, x2: x2 - Math.cos(ang) * L * 0.8, y2: y2 - Math.sin(ang) * L * 0.8, stroke: col, 'stroke-width': w || 2.5 }, a);
    var p1 = [x2 - Math.cos(ang) * L - Math.sin(ang) * L * 0.5, y2 - Math.sin(ang) * L + Math.cos(ang) * L * 0.5];
    var p2 = [x2 - Math.cos(ang) * L + Math.sin(ang) * L * 0.5, y2 - Math.sin(ang) * L - Math.cos(ang) * L * 0.5];
    el('path', { d: 'M' + x2 + ',' + y2 + ' L' + p1.join(',') + ' L' + p2.join(',') + ' z', fill: col }, a);
    return a;
  }
  function box(g, x, y, w, h, label, col) {
    var b = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: '#fff', stroke: col, 'stroke-width': 2 }, b);
    T(b, x + w / 2, y + h / 2 + 6, label, { 'font-size': 16, 'font-weight': 650, fill: col, 'text-anchor': 'middle' });
    return b;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: MMM sees only the count =====
    var g1 = S.g[0];
    T(g1, 70, 80, 'MMM の入力：週ごとの表示回数（スカラー）', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    el('line', { x1: 90, x2: 560, y1: 380, y2: 380, stroke: C.ink, 'stroke-width': 1.2 }, g1);
    S.bars1 = [[150, 'よい広告'], [380, '出来の悪い広告']].map(function (b) {
      var r = el('rect', { x: b[0], y: 380, width: 90, height: 0, fill: C.a, 'fill-opacity': 0.85 }, g1);
      T(g1, b[0] + 45, 410, b[1], { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      var lab = T(g1, b[0] + 45, 180, '100万回', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      return { r: r, lab: lab };
    });
    S.eq1 = T(g1, 325, 300, '＝', { 'font-size': 44, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '決まった形', C.a, [['持ち越し：アドストック', 15], ['飽和：Hill 関数', 15], null, ['入力が同じなら', 15, C.muted], ['推定される効果も同じ', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: embedding vectors =====
    var g2 = S.g[1];
    T(g2, 70, 80, 'NNN の入力：埋め込みベクトル', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    var ox = 140, oy = 440;
    el('line', { x1: ox, y1: oy, x2: 600, y2: oy, stroke: C.hair, 'stroke-width': 1.4 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: 110, stroke: C.hair, 'stroke-width': 1.4 }, g2);
    S.v2 = [0, 1].map(function () { return el('g', {}, g2); });
    S.lab2 = [T(g2, 0, 0, 'よい広告', { 'font-size': 16, 'font-weight': 600, fill: C.b }),
              T(g2, 0, 0, '出来の悪い広告', { 'font-size': 16, 'font-weight': 600, fill: C.b })];
    S.ox = ox; S.oy = oy;
    S.p2 = TZ.panel(g2, PX, 140, '長さと向き', C.b, [['長さ ＝ 量（表示回数）', 15], ['向き ＝ 中身（質）', 15], null, ['検索：クエリを文エンコーダで', 14, C.muted], ['YouTube：広告動画を動画モデルで', 14, C.muted], ['埋め込んで足し合わせる', 14, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: temporal attention + search pathway =====
    var g3 = S.g[2];
    T(g3, 70, 80, '時間の注意の重み（今週から何週前か）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    el('line', { x1: 70, x2: 600, y1: 260, y2: 260, stroke: C.ink, 'stroke-width': 1.2 }, g3);
    S.att3 = [];
    for (var k = 0; k < 16; k++) {
      var w = Math.exp(-k / 4.5);
      S.att3.push({ r: el('rect', { x: 560 - k * 32, y: 260, width: 22, height: 0, fill: C.b, 'fill-opacity': 0.8 }, g3), h: w * 140 });
    }
    T(g3, 571, 284, '今週', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 90, 284, '← 過去（最大52週）', { 'font-size': 14, fill: C.muted });
    S.flow3 = el('g', {}, g3);
    box(S.flow3, 70, 360, 140, 52, 'YouTube', C.b);
    box(S.flow3, 270, 360, 120, 52, '検索', C.b);
    box(S.flow3, 450, 360, 120, 52, '売上', C.ink);
    arrow(S.flow3, 210, 386, 268, 386, C.b);
    arrow(S.flow3, 390, 386, 448, 386, C.b);
    var cur = el('path', { d: 'M140,412 C200,480 440,480 505,414', fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, S.flow3);
    el('path', { d: 'M505,414 l-12,6 l4,-13 z', fill: C.b }, S.flow3);
    T(S.flow3, 330, 494, '直接の効果', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(S.flow3, 330, 350, '次の週の検索を予測', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 140, '注意を2つに分ける', C.b, [['時間：時間差とチャネルだけで', 15], ['重みを決める', 15], ['チャネル：固定の行列', 15], null, ['学習した重みは', 15, C.muted], ['アドストックに似た形', 15, C.muted]]);
    TZ.note(g3, '模式図（重みの形は説明用）');

    // ===== scene 4: test R² (Tables 1-2) =====
    var g4 = S.g[3];
    T(g4, 70, 90, 'テスト期間の R²（合成データ、論文の Table 1・2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars4 = TZ.pairs(g4, {
      x0: 200, x1: 600, v0: 0, v1: 1, y0: 150, rowH: 110, t0: 24.8, dt: 0.9,
      ticks: [0, 0.25, 0.5, 0.75, 1], fmt: function (v) { return String(v); },
      rows: [{ label: 'ばらつき小', a: 0.44, b: 0.95, la: 'MMM 0.44', lb: 'NNN 0.95' },
             { label: 'ばらつき大', a: 0.21, b: 0.96, la: 'MMM 0.21', lb: 'NNN 0.96' }]
    });
    S.p4 = TZ.panel(g4, PX, 140, '実データ（米国4地域）', C.ink, [['テスト期間の MAPE', 15], ['MMM　189.0%', 17, C.a, 650], ['NNN　10.0%', 17, C.b, 650], null, ['論文の Table 4', 14, C.muted]]);
    TZ.note(g4, '論文の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['入力', '埋め込み ＋ 注意機構'], ['予算配分', '費用と不確実性は今後']],
      venue: 'ARXIV 2025', title: ['NNN: Next-Generation Neural Networks', 'for Marketing Measurement'], tsize: 30,
      sub: 'マーケティング計測のための次世代ニューラルネットワーク',
      authors: ['T. Mulc, M. Anderson, P. Cubre, H. Zhang, I. Liu, S. Kumar（Google）'], url: 'arxiv.org/abs/2504.06212'
    });
    return S;
  }

  function vec(g, ox, oy, len, ang, col, dashed) {
    while (g.firstChild) g.removeChild(g.firstChild);
    var x2 = ox + len * Math.cos(ang), y2 = oy - len * Math.sin(ang);
    var a = arrow(g, ox, oy, x2, y2, col, 4);
    if (dashed) a.firstChild.setAttribute('stroke-dasharray', '9 6');
    return [x2, y2];
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.bars1.forEach(function (b, i) {
      var k = seg(t, 0.8 + i * 0.6, 2.0 + i * 0.6);
      b.r.setAttribute('y', 380 - 180 * k); b.r.setAttribute('height', 180 * k);
      b.lab.setAttribute('opacity', seg(t, 1.8 + i * 0.6, 2.4 + i * 0.6));
    });
    S.eq1.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.0));
    // scene 2: both vectors start together, then split in direction (same length)
    var sp = seg(t, 10.0, 12.0), len = 300 * seg(t, 8.6, 9.6);
    var a1 = (38 + 14 * sp) * Math.PI / 180, a2 = (38 - 26 * sp) * Math.PI / 180;
    var e1 = vec(S.v2[0], S.ox, S.oy, len, a1, C.b, false);
    var e2 = vec(S.v2[1], S.ox, S.oy, len, a2, C.b, true);
    S.lab2[0].setAttribute('transform', 'translate(' + (e1[0] - 30) + ',' + (e1[1] - 16) + ')');
    S.lab2[1].setAttribute('transform', 'translate(' + (e2[0] - 60) + ',' + (e2[1] + 34) + ')');
    S.v2.forEach(function (g) { g.setAttribute('opacity', seg(t, 8.7, 9.1)); });
    S.lab2[0].setAttribute('opacity', seg(t, 11.6, 12.2));
    S.lab2[1].setAttribute('opacity', seg(t, 11.6, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.0));
    // scene 3
    S.att3.forEach(function (b, k) {
      var q = seg(t, 16.6 + k * 0.08, 17.4 + k * 0.08);
      b.r.setAttribute('y', 260 - b.h * q); b.r.setAttribute('height', b.h * q);
    });
    S.flow3.setAttribute('opacity', seg(t, 18.8, 19.6));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.6));
    // scene 4
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
