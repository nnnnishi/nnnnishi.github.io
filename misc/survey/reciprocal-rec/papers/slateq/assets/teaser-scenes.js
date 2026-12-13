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
// teaser-scenes.js — Ie, Jain, Wang, Narvekar, Agarwal, Wu, Cheng, Chandra, Boutilier,
// SlateQ: A Tractable Decomposition for Reinforcement Learning with Recommendation Sets (IJCAI 2019).
// Unofficial explainer. Scenes 1-3 are schematics; the numbers in scene 3 are explainer-chosen (模式図).
// Scene 4 uses the first simulation table of the IJCAI paper (average return per session).
// Colours: orange = myopic / whole-slate view; blue = SlateQ.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '推薦は複数のアイテムを並べたスレートで見せる。<span class="A">スレート全体を 1 つの行動</span>にすると、行動の数は組合せの数だけ増える。', en: '' },
    { ja: '利用者はスレートから 1 つだけ選び（選ばないこともある）、報酬と次の状態は選んだアイテムだけで決まる、と仮定する。', en: '' },
    { ja: '<span class="B">SlateQ</span>：スレートの Q 値は、選ばれる確率で重みづけた、アイテムごとの Q 値の和になる。', en: '' },
    { ja: 'シミュレーションでは、長期の価値を学ぶ方法ほど 1 セッションの平均の報酬が高かった。', en: '' },
    { ja: 'スレートの強化学習をアイテム単位の学習に落とし、YouTube の規模で動かした研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 620;

  function item(g, x, y, label, col, w) {
    el('rect', { x: x, y: y, width: w || 70, height: 50, rx: 8, fill: '#fff', stroke: col, 'stroke-width': 1.8 }, g);
    T(g, x + (w || 70) / 2, y + 31, label, { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: combinatorics =====
    var g1 = S.g[0];
    T(g1, 70, 92, '候補のアイテム', { 'font-size': 15, fill: C.muted });
    S.c1 = [];
    for (var i = 0; i < 10; i++) {
      var gi = el('g', {}, g1);
      item(gi, 70 + (i % 5) * 84, 110 + Math.floor(i / 5) * 64, String.fromCharCode(65 + i), C.ink);
      S.c1.push({ g: gi, t0: 0.6 + i * 0.12 });
    }
    T(g1, 70, 280, 'スレートの例（3 件）', { 'font-size': 15, fill: C.muted });
    var sl = [['A', 'C', 'F'], ['B', 'C', 'J'], ['D', 'E', 'H']];
    S.s1 = sl.map(function (s, k) {
      var gs = el('g', {}, g1);
      s.forEach(function (l, j) { item(gs, 70 + j * 50 + k * 170, 300, l, C.a, 44); });
      return { g: gs, t0: 2.6 + k * 0.5 };
    });
    S.dots1 = T(g1, 590, 330, '…', { 'font-size': 22, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 120, 'スレート全体を行動にすると', C.a, [['すべてを試せない（探索）', 16], ['似たスレートに価値が', 16], ['伝わりにくい（汎化）', 16], ['最大のスレート探しが重い', 16]]);
    S.n1 = T(g1, 70, 420, 'FSQ はシミュレーションでも 1,140 通りのスレートに Q 値を持つ必要があった', { 'font-size': 15, fill: C.a });
    TZ.note(g1, '模式図');

    // ===== scene 2: SC and RTDS =====
    var g2 = S.g[1];
    T(g2, 70, 92, '状態 s の利用者に見せたスレート', { 'font-size': 15, fill: C.muted });
    ['A', 'C', 'F', '⊥'].forEach(function (l, j) { item(g2, 70 + j * 84, 110, l, j === 3 ? C.muted : C.ink); });
    T(g2, 70 + 3 * 84 + 35, 186, '選ばない', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    S.pick2 = el('g', {}, g2);
    el('rect', { x: 150, y: 106, width: 78, height: 58, rx: 10, fill: 'none', stroke: C.b, 'stroke-width': 3 }, S.pick2);
    el('line', { x1: 189, y1: 166, x2: 189, y2: 236, stroke: C.b, 'stroke-width': 2.4 }, S.pick2);
    T(S.pick2, 70, 262, '選ばれた C だけで決まる：', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    T(S.pick2, 70, 292, '報酬 R(s, C)、次の状態の確率 P(s′ | s, C)', { 'font-size': 16, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 120, '2 つの仮定', C.b, [['SC：1 つだけ選ぶ', 16, C.ink, 600], ['（⊥ を選ぶこともある）', 15, C.muted], null, ['RTDS：報酬と遷移は', 16, C.ink, 600], ['選んだアイテムだけで決まる', 16, C.ink, 600]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: decomposition =====
    var g3 = S.g[2];
    T(g3, 70, 96, 'Q(s, {A, C, F}) ＝ Σ 選ばれる確率 × アイテムが選ばれたときの長期の価値', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    var rows = [['A', 0.2, 4.0], ['C', 0.4, 6.0], ['F', 0.1, 9.0], ['⊥', 0.3, 2.0]];
    S.rows3 = rows.map(function (r, k) {
      var y = 130 + k * 62, g = el('g', {}, g3);
      item(g, 70, y, r[0], r[0] === '⊥' ? C.muted : C.ink, 60);
      T(g, 150, y + 32, 'P = ' + r[1].toFixed(1), { 'font-size': 16, fill: C.ink });
      T(g, 250, y + 32, '×', { 'font-size': 16, fill: C.muted });
      el('rect', { x: 280, y: y + 14, width: r[2] * 22, height: 22, rx: 4, fill: C.b, 'fill-opacity': 0.85 }, g);
      T(g, 290 + r[2] * 22, y + 32, 'Q̄ = ' + r[2].toFixed(1), { 'font-size': 15, fill: C.b });
      return { g: g, t0: 16.6 + k * 0.6 };
    });
    S.sum3 = T(g3, 70, 400, '= 0.8 + 2.4 + 0.9 + 0.6 = 4.7', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '学ぶのはアイテム単位', C.b, [['Q̄(s, i) を TD 学習する', 15], ['最適なスレートは', 15], ['LP で多項式時間', 15], ['近似：top-k、貪欲法', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は解説者が置いた例）');

    // ===== scene 4: simulation table =====
    var g4 = S.g[3];
    T(g4, 70, 64, '1 セッションの平均の報酬（論文の最初の表）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var data = [['Random', 159.2, C.gray], ['MYOP-TS', 166.3, C.a], ['SARSA-TS', 168.4, C.b], ['QL-OT-GS', 173.8, C.b], ['QL-OT-OS', 174.6, C.b]];
    var X0 = 260, X1 = 820, V0 = 150, V1 = 180;
    function sx(v) { return X0 + (v - V0) / (V1 - V0) * (X1 - X0); }
    [150, 160, 170, 180].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 92, y2: 440, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: sx(v), y: 462, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v;
    });
    el('line', { x1: X0, x2: X0, y1: 92, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.bars4 = data.map(function (d, k) {
      var y = 104 + k * 66;
      T(g4, X0 - 12, y + 30, d[0], { 'font-size': 15, fill: d[2] === C.gray ? C.muted : d[2], 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 10, width: 0, height: 30, fill: d[2] }, g4);
      var lab = el('text', { x: sx(d[1]) + 8, y: y + 31, 'font-size': 15, 'font-weight': 600, fill: d[2] === C.gray ? C.muted : d[2] }, g4);
      lab.textContent = d[1].toFixed(1);
      return { rect: rect, lab: lab, w: sx(d[1]) - X0, t0: 24.6 + k * 0.5 };
    });
    TZ.note(g4, '論文の数値から作図（横軸は 150 から）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['シミュレーションの平均の報酬', '166.3 → 174.6'], ['YouTube で 3 週間', 'エンゲージメント増']],
      venue: 'IJCAI 2019', title: ['SlateQ: A Tractable Decomposition for', 'Reinforcement Learning with Recommendation Sets'], tsize: 28,
      sub: '推薦の組（スレート）を扱う強化学習の扱いやすい分解',
      authors: ['Eugene Ie, Vihan Jain, Jing Wang, Sanmit Narvekar, Ritesh Agarwal,', 'Rui Wu, Heng-Tze Cheng, Tushar Chandra, Craig Boutilier'], url: 'ijcai.org/proceedings/2019/360'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.3)); });
    S.s1.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.4)); });
    S.dots1.setAttribute('opacity', seg(t, 4.1, 4.5));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.n1.setAttribute('opacity', seg(t, 5.6, 6.2));
    S.pick2.setAttribute('opacity', seg(t, 9.4, 10.0));
    S.p2.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.rows3.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.4)); });
    S.sum3.setAttribute('opacity', seg(t, 19.6, 20.2));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
