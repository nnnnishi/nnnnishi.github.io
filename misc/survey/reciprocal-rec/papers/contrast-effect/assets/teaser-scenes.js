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
// teaser-scenes.js — 西村直樹, 安藤智弥, 小林健, 中田和秀,
// 双方向推薦システムにおけるコントラスト効果の応用 (JSAI 2025).
// Explainer by one of the authors, written from the published J-STAGE abstract only.
// Every scene is a 模式図 drawn by the explainer; no number here comes from the paper.
// Scene 1: the contrast effect: the same thing looks different next to different comparisons (generic example).
// Scene 2: conventional recommendation sorts candidates by fit, one candidate at a time.
// Scene 3: the proposal evaluates the presented list, including its order and combination (form not in the abstract).
// Scene 4: validation by an A/B test on a real service (as the abstract states).
// Scene 5: title card.
// Colours: orange = ranking by fit alone; blue = the evaluation function with the contrast effect.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'コントラスト効果：同じものでも、何と比べるかで相対的な価値が変わる。', en: '' },
    { ja: '<span class="A">従来の推薦</span>は、候補ごとの適合度の大きい順に並べる。', en: '' },
    { ja: '<span class="B">提案</span>は、提示の順序や比べる対象の組み合わせを含めて評価する関数を使う。', en: '' },
    { ja: '有効性は、実サービスでの A/B テストの結果をもとに検証した。', en: '' },
    { ja: 'マーケティングで使われてきたコントラスト効果を、双方向推薦に応用する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;

  function card(g, x, y, w, h, fill, stroke, label, sub, col) {
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: fill, stroke: stroke, 'stroke-width': 1.6 }, g);
    T(g, x + w / 2, y + (sub ? h / 2 - 4 : h / 2 + 6), label, { 'font-size': 16, 'font-weight': 650, fill: col || C.ink, 'text-anchor': 'middle' });
    if (sub) T(g, x + w / 2, y + h / 2 + 20, sub, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: contrast effect, generic example =====
    var g1 = S.g[0];
    T(g1, 60, 70, '同じ 5,000 円の商品を、違う比較対象と並べる', { 'font-size': 15, fill: C.muted });
    S.left1 = el('g', {}, g1);
    T(S.left1, 60, 120, '並べ方 1', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
    card(S.left1, 60, 140, 150, 90, C.panel, C.hair, '20,000 円', '比較対象', C.ink);
    card(S.left1, 230, 140, 150, 90, C.bsoft, C.b, '5,000 円', '同じ商品', C.b);
    S.l1 = T(S.left1, 400, 192, '安く見える', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.right1 = el('g', {}, g1);
    T(S.right1, 60, 290, '並べ方 2', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
    card(S.right1, 60, 310, 150, 90, C.panel, C.hair, '2,000 円', '比較対象', C.ink);
    card(S.right1, 230, 310, 150, 90, C.bsoft, C.b, '5,000 円', '同じ商品', C.b);
    S.l2 = T(S.right1, 400, 362, '高く見える', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 140, 'コントラスト効果', C.ink, [['提示された情報を比べると', 16], ['相対的な価値が変わる', 16], null, ['マーケティングや価格戦略で', 15, C.muted], ['広く使われている', 15, C.muted]]);
    TZ.note(g1, '模式図（価格の例は解説者による）');

    // ===== scene 2: conventional ranking by fit =====
    var g2 = S.g[1];
    T(g2, 60, 70, '候補ごとの適合度（従来の推薦）', { 'font-size': 15, fill: C.muted });
    var fit = [['候補 1', 0.9], ['候補 2', 0.8], ['候補 3', 0.7], ['候補 4', 0.6]];
    S.bars2 = fit.map(function (f, k) {
      var y = 110 + k * 70;
      T(g2, 60, y + 28, f[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 160, y: y + 8, width: 340, height: 30, rx: 4, fill: C.panel }, g2);
      var r = el('rect', { x: 160, y: y + 8, width: 0, height: 30, rx: 4, fill: C.a }, g2);
      return { r: r, w: f[1] * 340, t0: 8.8 + k * 0.4 };
    });
    S.p2 = TZ.panel(g2, PX, 140, '適合度の順', C.a, [['候補を 1 つずつ評価して', 16], ['大きい順に並べる', 16], null, ['何と一緒に、どの順で', 15, C.muted], ['見せるかは評価に入らない', 15, C.muted]]);
    TZ.note(g2, '模式図（適合度は解説者が置いた例）');

    // ===== scene 3: evaluate the presented list =====
    var g3 = S.g[2];
    T(g3, 60, 70, '提示する一覧そのものを評価する', { 'font-size': 15, fill: C.muted });
    S.list3 = [0, 1, 2, 3].map(function (k) {
      var g = el('g', {}, g3);
      card(g, 80 + k * 125, 150, 110, 80, '#fff', C.b, '候補 ' + (k + 1), '', C.ink);
      return g;
    });
    S.frame3 = el('g', {}, g3);
    el('rect', { x: 64, y: 130, width: 512, height: 120, rx: 14, fill: 'none', stroke: C.b, 'stroke-width': 3 }, S.frame3);
    T(S.frame3, 320, 290, '順序と組み合わせを含めた評価関数', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.frame3, 320, 320, '（具体的な形は抄録に書かれていない）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX + 10, 140, '提案', C.b, [['双方向推薦で、コントラスト', 16], ['効果を取り入れた推薦を', 16], ['実現する評価関数', 16], null, ['候補どうしの比べられ方を', 15, C.muted], ['評価に入れる', 15, C.muted]]);
    TZ.note(g3, '模式図（解説者による）');

    // ===== scene 4: A/B test =====
    var g4 = S.g[3];
    S.ab = el('g', {}, g4);
    card(S.ab, 80, 150, 220, 110, '#fff', C.a, 'A 群', '従来の推薦', C.a);
    card(S.ab, 340, 150, 220, 110, '#fff', C.b, 'B 群', '提案の評価関数', C.b);
    T(S.ab, 320, 120, '実サービスの利用者を分けて比べる', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX + 10, 140, '検証', C.ink, [['実サービスでの A/B テストの', 16], ['結果をもとに有効性を検証', 16], null, ['指標と数値は', 15, C.muted], ['抄録に書かれていない', 15, C.muted]]);
    TZ.note(g4, '模式図（群の分け方は解説者による一般的な描き方）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['発表', 'JSAI 2025（第 39 回）'], ['検証', '実サービスの A/B テスト']],
      venue: 'JSAI 2025  4D2-OS-33b-05', title: ['双方向推薦システムにおける', 'コントラスト効果の応用'], tsize: 32,
      sub: '提示の順序や組み合わせによる相対的な魅力を推薦に取り入れる',
      authors: ['西村 直樹, 安藤 智弥, 小林 健, 中田 和秀'], url: 'doi.org/10.11517/pjsai.JSAI2025.0_4D2OS33b05'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.left1.setAttribute('opacity', seg(t, 0.6, 1.2));
    S.l1.setAttribute('opacity', seg(t, 1.8, 2.3));
    S.right1.setAttribute('opacity', seg(t, 2.6, 3.2));
    S.l2.setAttribute('opacity', seg(t, 3.8, 4.3));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.bars2.forEach(function (b) { b.r.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.7)); });
    S.p2.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.list3.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 16.6 + k * 0.3, 17.0 + k * 0.3)); });
    S.frame3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.ab.setAttribute('opacity', seg(t, 24.6, 25.4));
    S.p4.setAttribute('opacity', seg(t, 26.4, 27.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
