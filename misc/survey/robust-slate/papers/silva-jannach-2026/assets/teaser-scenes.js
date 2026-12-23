// ---- shared helpers for the explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Corrêa da Silva & Jannach, Calibrated Recommendations: Survey and Future Directions (ACM TORS 2026).
// Unofficial explainer. Scenes 1-2 draw the 70/30 romance/action example quoted in the paper with made-up lists.
// Scene 3 is a schematic. Scene 4 uses the shares stated in Section 4.2 (88%, 8%, 2%).
// Colours: orange = ranking by relevance only / offline-only evaluation; blue = calibration / evaluation with people.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">関連度だけで並べた推薦</span>では、少ないほうの関心が抜け落ちることがある。', en: '' },
    { ja: '<span class="B">較正</span>は候補を選び直し、過去の好みの割合をリストにも表す。', en: '' },
    { ja: '手法の違いは<span class="B">何の割合をどう測り、どれだけ強く合わせるか</span>などに出る。', en: '' },
    { ja: '評価の 88% は<span class="A">オフライン実験</span>で、<span class="B">人を対象にした研究</span>は5本しかない。', en: '' },
    { ja: 'いつ、誰に較正すべきかはまだ分かっていない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var LIST = [1, 1, 0, 1, 1, 0, 1, 1, 0, 1];   // 1 = romance, 0 = action; 7 and 3

  function tile(g, x, y, rom) {
    var k = el('g', {}, g);
    el('rect', { x: x, y: y, width: 46, height: 46, rx: 7, fill: rom ? C.muted : '#fff', stroke: C.muted, 'stroke-width': 1.8 }, k);
    T(k, x + 23, y + 31, rom ? '恋' : 'ア', { 'font-size': 19, 'font-weight': 600, 'text-anchor': 'middle', fill: rom ? '#fff' : C.ink });
    return k;
  }
  // a 0-100% share bar; returns the filled rect (romance part)
  function share(g, x, y, w, v, color) {
    el('rect', { x: x, y: y, width: w, height: 34, rx: 4, fill: '#fff', stroke: color, 'stroke-width': 1.8 }, g);
    return el('rect', { x: x, y: y, width: w * v, height: 34, rx: 4, fill: color }, g);
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) }, W = 550;

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 76, '過去に見た映画', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    share(g1, 70, 92, W, 0.7, C.muted);
    T(g1, 70, 152, '恋愛 70 本', { 'font-size': 17, fill: C.ink });
    T(g1, 70 + W, 152, 'アクション 30 本', { 'font-size': 17, 'text-anchor': 'end', fill: C.ink });
    S.l1 = el('g', {}, g1);
    T(S.l1, 70, 236, '関連度だけで並べたリスト', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.t1 = LIST.map(function (_, i) { return tile(S.l1, 70 + i * 56, 254, 1); });
    S.q1 = el('g', {}, g1);
    share(S.q1, 70, 340, W, 1, C.a);
    T(S.q1, 70, 400, '恋愛 100%', { 'font-size': 17, 'font-weight': 600, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 130, '偏りが起きる例', C.a, [['「恋」は恋愛、', 16], ['「ア」はアクション', 16], null, ['過去の3割を占める', 16], ['アクションが1本もない', 16]]);
    TZ.note(g1, '論文が引用する例をもとにした模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 76, '目標：過去の割合', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    share(g2, 70, 92, W, 0.7, C.muted);
    T(g2, 70, 152, '恋愛 70%', { 'font-size': 17, fill: C.ink });
    T(g2, 70 + W, 152, 'アクション 30%', { 'font-size': 17, 'text-anchor': 'end', fill: C.ink });
    T(g2, 70, 236, '較正したリスト', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.t2 = LIST.map(function (r, i) { return tile(g2, 70 + i * 56, 254, r); });
    S.b2 = share(g2, 70, 340, W, 0, C.b);
    S.n2 = T(g2, 70, 400, '', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 130, '1本ずつ選ぶ', C.b, [['関連度の高さと、', 16], ['目標の割合とのずれを', 16], ['合わせて見る', 16], null, ['目標は利用者ごとに違う', 16]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.r3 = [['何の割合を合わせるか', ['ジャンル', '人気の度合い', '関心のまとまり']], ['目標をどう作るか', ['過去の全体', '最近を重く', '将来を予測']],
      ['ずれをどう測るか', ['KL', 'JS', 'そのほかの距離']], ['どれだけ強く合わせるか', ['全員同じ λ', '利用者ごとの λ']]].map(function (r, i) {
      var g = el('g', {}, g3), y = 50 + i * 110;
      T(g, 70, y + 18, r[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      r[1].forEach(function (s, k) {
        el('rect', { x: 70 + k * 190, y: y + 32, width: 176, height: 44, rx: 9, fill: k ? '#fff' : C.b, stroke: C.b, 'stroke-width': 1.8 }, g);
        T(g, 158 + k * 190, y + 60, s, { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: k ? C.b : '#fff' });
      });
      return g;
    });
    S.p3 = TZ.panel(g3, PX, 130, '部品に分けて比べる', C.b, [['塗ったものが', 16], ['よくある選び方', 16], null, ['大部分の方法は、元の', 16], ['推薦器の出力を並べ替える', 16]]);
    TZ.note(g3, '論文の第3・4節をもとにした模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    S.b4 = [['オフライン実験', 88, C.a], ['利用者を集めた研究', 8, C.b], ['実際のサービスでの実験', 2, C.b]].map(function (b, i) {
      var y = 90 + i * 126, w = b[1] / 100 * 500;
      T(g4, 70, y + 18, b[0], { 'font-size': 19, fill: C.ink });
      return { w: w, r: el('rect', { x: 70, y: y + 34, width: 0, height: 46, rx: 4, fill: b[2] }, g4),
        t: T(g4, 84 + w, y + 67, b[1] + '%', { 'font-size': 26, 'font-weight': 700, fill: b[2] }) };
    });
    S.p4 = TZ.panel(g4, PX, 130, '人を対象にした研究', C.b, [['較正の感じ方の結果は', 16], ['研究によって違う', 16], null, ['A/B テストは1本だけ', 16], ['クリック率を落とさずに', 16], ['人気の低い品を届けた', 16]]);
    TZ.note(g4, '53 本に占める割合（論文の第4.2節）。1本は実験なし');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['調べた論文', '53 本'], ['並べ替えの手順', '7つの部品']],
      venue: 'ACM TRANSACTIONS ON RECOMMENDER SYSTEMS 2026', title: ['Calibrated Recommendations:', 'Survey and Future Directions'], tsize: 34,
      sub: '較正された推薦：サーベイと今後の方向', authors: ['Diego Corrêa da Silva, Dietmar Jannach'], url: 'doi.org/10.1145/3789266'
    });
    return S;
  }

  function op(e, v) { e.setAttribute('opacity', v); }
  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    op(S.l1, seg(t, 1.4, 1.9));
    S.t1.forEach(function (e, i) { op(e, seg(t, 1.6 + i * 0.2, 1.9 + i * 0.2)); });
    op(S.q1, seg(t, 3.9, 4.5));
    op(S.p1, seg(t, 4.4, 5.2));
    var n = 0, rom = 0;
    S.t2.forEach(function (e, i) { var v = seg(t, 9 + i * 0.45, 9.3 + i * 0.45); op(e, v); if (v >= 0.5) { n++; rom += LIST[i]; } });
    S.b2.setAttribute('width', n ? 550 * rom / n : 0);
    S.n2.firstChild.textContent = n ? n + ' 本のうち恋愛 ' + Math.round(100 * rom / n) + '%' : '';
    op(S.p2, seg(t, 9.6, 10.4));
    S.r3.forEach(function (g, i) { op(g, seg(t, 16.6 + i * 1.1, 17.3 + i * 1.1)); });
    op(S.p3, seg(t, 20.6, 21.4));
    S.b4.forEach(function (b, i) { b.r.setAttribute('width', b.w * seg(t, 24.8 + i, 25.8 + i)); op(b.t, seg(t, 25.6 + i, 26 + i)); });
    op(S.p4, seg(t, 28, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
