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
// teaser-scenes.js — G. Bied, S. Nathan, E. Perennes, M. Hoffmann, P. Caillou, B. Crépon, C. Gaillac, M. Sebag,
// Toward Job Recommendation for All (IJCAI 2023, Special Track on AI for Good). Unofficial explainer.
// Scene 1: the data: very sparse hires, many cold-start users, one job goes to one seeker (counts from Section on data).
// Scene 2: MUSE.0: three embedding modules (skills, geography, general), score = sum of dot products → top 1,000.
// Scene 3: MUSE.1 / MUSE.2: rerank the top 1,000 with an MLP; MUSE.2 adds a head for applications.
// Scene 4: recall@10 on the Pôle emploi data and recommendation time per job seeker (Table 2).
// Scene 5: title card.
// Colours: orange = the XGBoost baseline; blue = MUSE.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '公的職業紹介の採用の記録はきわめて疎で、新しい求職者と新しい求人が多い。', en: '' },
    { ja: '<span class="B">MUSE.0</span> は技能・地理・一般の 3 つの埋め込みの内積の和で、全求人から上位 1,000 件を素早く選ぶ。', en: '' },
    { ja: '<span class="B">MUSE.1・2</span> は上位 1,000 件を、組の特徴を使うニューラルネットで並べ替える。', en: '' },
    { ja: '<span class="A">XGBoost の基準</span>より recall が高く、推薦にかかる時間はずっと短い。', en: '' },
    { ja: '資格の低い求職者を多く含む、すべての求職者に向けた求人推薦を作った研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: sparse data =====
    var g1 = S.g[0];
    T(g1, 60, 60, '求職者 × 求人の採用の行列（ほとんどが空）', { 'font-size': 15, fill: C.muted });
    var rnd = H.rng(7), X0 = 80, Y0 = 90, N = 18, CS = 22;
    el('rect', { x: X0, y: Y0, width: N * CS, height: N * CS, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.dots = [];
    for (var i = 0; i < N; i++) {
      var j = Math.floor(rnd() * N);
      if (rnd() < 0.45) continue;
      var c = el('rect', { x: X0 + j * CS + 3, y: Y0 + i * CS + 3, width: CS - 6, height: CS - 6, rx: 3, fill: C.b }, g1);
      S.dots.push({ c: c, t0: 1.0 + i * 0.12 });
    }
    T(g1, X0 + N * CS / 2, Y0 + N * CS + 30, '求人', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, X0 - 12, Y0 + N * CS / 2, '求職者', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.p1 = TZ.panel(g1, 540, 130, 'ある地域、2019 年 1 月〜2022 年 9 月', C.ink, [['求職者 約 120 万人', 16], ['求人 約 220 万件', 16], ['採用 24.2 万件、応募 129 万件', 16], null, ['1 つの求人には 1 人しか', 15, C.a], ['採用されない（競合する財）', 15, C.a]]);
    TZ.note(g1, '模式図（行列のマスの配置は解説者が置いた例）');

    // ===== scene 2: MUSE.0 =====
    var g2 = S.g[1];
    T(g2, 60, 60, 'MUSE.0：求職者 x と求人 y の得点', { 'font-size': 15, fill: C.muted });
    var mods = [['技能', '約 12,300 の標準化された技能'], ['地理', '格子点からの距離の重み'], ['一般', '年齢・賃金・契約・テキストなど 500 次元']];
    S.mods = mods.map(function (m, k) {
      var y = 110 + k * 100, g = el('g', {}, g2);
      el('rect', { x: 70, y: y, width: 120, height: 60, rx: 10, fill: C.bsoft }, g);
      T(g, 130, y + 37, m[0], { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
      T(g, 210, y + 26, '⟨φ(x), ψ(y)⟩', { 'font-size': 16, fill: C.ink });
      T(g, 210, y + 50, m[1], { 'font-size': 13, fill: C.muted });
      return { g: g, t0: 8.8 + k * 0.8 };
    });
    S.sum = el('g', {}, g2);
    T(S.sum, 70, 430, '得点は 3 つの内積の和。全求人から上位 1,000 件を選ぶ', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.p2 = TZ.panel(g2, 660, 130, '', C.ink, [['三つ組の損失で学習', 15], ['（採用した求人と、同じ週の', 15], ['無作為な求人を比べる）', 15], null, ['モジュールを別々に学習し', 15, C.muted], ['最後にまとめて微調整', 15, C.muted]]);
    TZ.note(g2, '模式図（論文 MUSE.0 の節を解説者が描いたもの）');

    // ===== scene 3: MUSE.1 / 2 =====
    var g3 = S.g[2];
    T(g3, 60, 60, '上位 1,000 件の並べ替え', { 'font-size': 15, fill: C.muted });
    var blocks = [[70, 'MUSE.0 の上位 1,000 件', C.panel, C.ink], [300, 'MLP（MUSE.1）', C.bsoft, C.b]];
    S.b3 = blocks.map(function (b, k) {
      var g = el('g', {}, g3);
      el('rect', { x: b[0], y: 130, width: 190, height: 80, rx: 12, fill: b[2] }, g);
      T(g, b[0] + 95, 177, b[1], { 'font-size': 16, 'font-weight': 650, 'text-anchor': 'middle', fill: b[3] });
      if (k) el('polygon', { points: '272,162 290,170 272,178', fill: C.ink }, g);
      return { g: g, t0: 16.6 + k * 1.0 };
    });
    S.feat = TZ.panel(g3, 70, 270, '使う特徴', C.ink, [['両者の記述とその要素ごとの積', 15], ['組の特徴：距離・技能・職種・学歴・経験・契約・言語・免許・賃金', 15], ['MUSE.0 の埋め込み・得点・順位', 15]]);
    S.m2 = el('g', {}, g3);
    el('rect', { x: 530, y: 100, width: 380, height: 140, rx: 12, fill: C.bsoft }, S.m2);
    T(S.m2, 550, 130, 'MUSE.2：頭を 2 つに分ける', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.m2, 550, 160, '採用を予測する頭 ＋ 応募を予測する頭', { 'font-size': 15, fill: C.ink });
    T(S.m2, 550, 188, 'その上に、両方を使って採用を予測する頭', { 'font-size': 15, fill: C.ink });
    T(S.m2, 550, 220, '採用 24.2 万件と応募 129 万件で学習する', { 'font-size': 14, fill: C.muted });
    TZ.note(g3, '模式図（論文の MUSE.1・MUSE.2 の節を解説者が描いたもの）');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    T(g4, 60, 60, 'Pôle emploi のデータでの recall@10（%、論文 Table 2）', { 'font-size': 15, fill: C.muted });
    var res = [['XGBoost', 26.83, C.a, '1.4 秒'], ['MUSE.0', 22.88, C.gray, '0.0004 秒'], ['MUSE.1', 28.3, C.b, '0.018 秒'], ['MUSE.2', 30.1, C.b, '0.02 秒']];
    var BX = 200, U = 12;
    T(g4, 780, 100, '推薦の時間（1 人）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.bars4 = res.map(function (r, k) {
      var y = 120 + k * 80;
      T(g4, BX - 14, y + 30, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: BX, y: y + 8, width: 0, height: 34, fill: r[2] }, g4);
      var lab = el('text', { x: BX + r[1] * U + 10, y: y + 32, 'font-size': 16, 'font-weight': 650, fill: r[2] === C.gray ? C.ink : r[2] }, g4);
      lab.textContent = String(r[1]);
      var tm = T(g4, 780, y + 32, r[3], { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: r[2] === C.gray ? C.ink : r[2] });
      return { rect: rect, lab: lab, tm: tm, w: r[1] * U, t0: 24.6 + k * 0.8 };
    });
    TZ.note(g4, '数値は論文の Table 2（recall@10 と、求職者 1 人あたりの推薦の時間）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['recall@10（Pôle emploi）', 'MUSE.2 30.1、XGBoost 26.83'], ['推薦の時間（1 人）', '0.02 秒、XGBoost 1.4 秒']],
      venue: 'IJCAI 2023 · AI FOR GOOD', title: ['Toward Job Recommendation for All'], tsize: 34,
      sub: 'すべての求職者のための求人推薦に向けて',
      authors: ['G. Bied, S. Nathan, E. Perennes, M. Hoffmann,', 'P. Caillou, B. Crépon, C. Gaillac, M. Sebag'], url: 'doi.org/10.24963/ijcai.2023/655'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.dots.forEach(function (d) { d.c.setAttribute('opacity', seg(t, d.t0, d.t0 + 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.mods.forEach(function (m) { m.g.setAttribute('opacity', seg(t, m.t0, m.t0 + 0.6)); });
    S.sum.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    S.b3.forEach(function (b) { b.g.setAttribute('opacity', seg(t, b.t0, b.t0 + 0.6)); });
    S.feat.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.m2.setAttribute('opacity', seg(t, 20.2, 21.0));
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.8));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
      b.tm.setAttribute('opacity', seg(t, b.t0 + 0.8, b.t0 + 1.2));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
