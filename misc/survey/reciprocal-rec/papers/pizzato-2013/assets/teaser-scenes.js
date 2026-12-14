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
// teaser-scenes.js — Pizzato, Rej, Akehurst, Koprinska, Yacef, Kay, Recommending people to people:
// the nature of reciprocal recommenders with a case study in online dating (UMUAI, 2013).
// Unofficial explainer. Only the abstract was available: every scene is a schematic (模式図) and no
// numbers from the paper are drawn.
// Colours: orange = item-to-people recommendation / explicit profiles; blue = reciprocal / implicit.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">商品の推薦</span>は利用者が満足すればよい。<span class="B">人を人に推薦する相互推薦</span>は、両方の側を満足させなければならない。', en: '' },
    { ja: '相互推薦に固有の課題の一つは、断られて<span class="A">拒絶されたと感じる</span>ような悪い推薦を避けることである。', en: '' },
    { ja: '自己申告の<span class="A">明示的なプロフィール</span>と、連絡の行動から作る<span class="B">暗黙のプロフィール</span>を比べる。', en: '' },
    { ja: 'オンラインデートの事例研究では、相互性を考えると成功する連絡が増え、暗黙のプロフィールのほうが有効だった（抄録）。', en: '' },
    { ja: '相互推薦を一つの種類として定義し、その性質を整理した論文。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function row(g, y, items, color) {
    return items.map(function (s, k) {
      var gg = el('g', {}, g);
      el('rect', { x: 70, y: y + k * 46, width: 470, height: 36, rx: 8, fill: '#fff', stroke: color, 'stroke-width': 1.6 }, gg);
      T(gg, 86, y + k * 46 + 24, s, { 'font-size': 15, fill: C.ink });
      return gg;
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: item vs reciprocal =====
    var g1 = S.g[0];
    T(g1, 70, 92, '商品の推薦', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.r1a = row(g1, 108, ['推薦されるのは商品。商品は選ばない', '利用者が気に入れば成功'], C.a);
    T(g1, 70, 236, '相互推薦（オンラインデート、求人）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.r1b = row(g1, 252, ['推薦されるのも利用者。相手も選ぶ', '双方が関心を持ってはじめて成功', '同じ人を大勢に推薦すると、その人は応じきれない'], C.b);
    S.p1 = TZ.panel(g1, PX, 140, '両方の側を満足させる', C.b, [['人が推薦を受ける側であり', 15], ['推薦される側でもある', 15], null, ['この種の推薦を広く', 15, C.muted], ['概観した最初の論文', 15, C.muted], ['（抄録による）', 15, C.muted]]);
    TZ.note(g1, '模式図（下の 3 行目は解説者による補足）');

    // ===== scene 2: rejection =====
    var g2 = S.g[1];
    function face(x, y, lab) {
      el('circle', { cx: x, cy: y, r: 26, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g2);
      T(g2, x, y + 5, lab, { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    }
    face(130, 200, 'x'); face(470, 200, 'y');
    S.m2 = el('line', { x1: 160, y1: 192, x2: 438, y2: 192, stroke: C.a, 'stroke-width': 2.6 }, g2);
    S.m2l = T(g2, 300, 178, '推薦されてメッセージを送る', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    S.n2 = T(g2, 300, 236, '返事が来ない', { 'font-size': 16, fill: C.a, 'text-anchor': 'middle', 'font-weight': 650 });
    S.s2 = T(g2, 70, 320, '推薦を信じて連絡したのに断られると、', { 'font-size': 16, fill: C.ink });
    S.s2b = T(g2, 70, 350, '利用者は拒絶されたと感じる', { 'font-size': 16, fill: C.ink, 'font-weight': 650 });
    S.p2 = TZ.panel(g2, PX, 140, '相互推薦に固有の課題', C.a, [['利用者が拒絶されたと', 15], ['感じる推薦は避けたい', 15], null, ['相手も応じそうな人を', 15, C.muted], ['推薦する必要がある', 15, C.muted], ['（解説者の補足）', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: explicit vs implicit =====
    var g3 = S.g[2];
    T(g3, 70, 92, '明示的なプロフィール（自己申告の希望）', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.r3a = row(g3, 108, ['希望：年齢 25〜35、非喫煙、身長 170 以上'], C.a);
    T(g3, 70, 210, '暗黙のプロフィール（実際の連絡から）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.r3b = row(g3, 226, ['連絡した相手：年齢 28〜40 が多い', '喫煙の有無はあまり気にしていない'], C.b);
    S.n3 = T(g3, 70, 366, '書いた希望と実際の行動は、食い違うことがある', { 'font-size': 15, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 140, '2 つのプロフィール', C.ink, [['明示：利用者が書いた', 15, C.a], ['　自分と希望の相手', 15, C.a], null, ['暗黙：誰に連絡し', 15, C.b], ['　誰に返したかから推定', 15, C.b]]);
    TZ.note(g3, '模式図（例の値は解説者による）');

    // ===== scene 4: conclusions (qualitative) =====
    var g4 = S.g[3];
    T(g4, 70, 80, '事例研究の結論（抄録。数値は本文で未確認）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    function cmp(y, la, lb, title) {
      var gg = el('g', {}, g4);
      T(gg, 70, y, title, { 'font-size': 15, fill: C.muted });
      el('rect', { x: 70, y: y + 14, width: 200, height: 70, rx: 10, fill: '#fff', stroke: C.a, 'stroke-width': 1.6 }, gg);
      T(gg, 170, y + 56, la, { 'font-size': 15, 'text-anchor': 'middle', fill: C.a });
      T(gg, 290, y + 56, '＜', { 'font-size': 22, 'text-anchor': 'middle', fill: C.ink, 'font-weight': 650 });
      el('rect', { x: 310, y: y + 14, width: 230, height: 70, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, gg);
      T(gg, 425, y + 56, lb, { 'font-size': 15, 'text-anchor': 'middle', fill: C.b, 'font-weight': 650 });
      return gg;
    }
    S.c4a = cmp(130, '相互性を考えない', '相互性を考える', '成功する連絡の割合');
    S.c4b = cmp(270, '明示的なプロフィール', '暗黙のプロフィール', '推薦の有効さ');
    S.p4 = TZ.panel(g4, PX, 140, '大手のデートサイトの', C.ink, [['大きなデータでの', 15], ['内容ベースの相互推薦の', 15], ['一連の評価', 15]]);
    TZ.note(g4, '模式図（大小の関係だけを示す）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['相互推薦の性質', '商品の推薦と対比して整理'], ['オンラインデートの事例', '相互性と暗黙のプロフィール']],
      venue: 'USER MODELING AND USER-ADAPTED INTERACTION 2013', title: ['Recommending people to people: the nature', 'of reciprocal recommenders with', 'a case study in online dating'], tsize: 27,
      sub: '人を人に推薦する：相互推薦の性質とオンラインデートの事例研究', authors: ['Luiz Pizzato, Tomasz Rej, Joshua Akehurst,', 'Irena Koprinska, Kalina Yacef, Judy Kay'], url: 'doi.org/10.1007/s11257-012-9125-0'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1a.forEach(function (r, k) { r.setAttribute('opacity', seg(t, 0.8 + k * 0.4, 1.2 + k * 0.4)); });
    S.r1b.forEach(function (r, k) { r.setAttribute('opacity', seg(t, 2.2 + k * 0.6, 2.6 + k * 0.6)); });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.m2.setAttribute('opacity', seg(t, 8.8, 9.3));
    S.m2l.setAttribute('opacity', seg(t, 8.8, 9.3));
    S.n2.setAttribute('opacity', seg(t, 10.0, 10.5));
    S.s2.setAttribute('opacity', seg(t, 10.8, 11.3));
    S.s2b.setAttribute('opacity', seg(t, 11.3, 11.8));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    S.r3a.forEach(function (r) { r.setAttribute('opacity', seg(t, 16.8, 17.3)); });
    S.r3b.forEach(function (r, k) { r.setAttribute('opacity', seg(t, 18.0 + k * 0.5, 18.5 + k * 0.5)); });
    S.n3.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.c4a.setAttribute('opacity', seg(t, 24.8, 25.4));
    S.c4b.setAttribute('opacity', seg(t, 26.4, 27.0));
    S.p4.setAttribute('opacity', seg(t, 25.6, 26.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
