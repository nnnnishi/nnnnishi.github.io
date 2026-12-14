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
// teaser-scenes.js — B. Zheng, Y. Hou, W. X. Zhao, Y. Song, H. Zhu, Reciprocal Sequential Recommendation
// (RecSys 2023). Unofficial explainer.
// Scenes 1-3 are schematics drawn by the explainer (labelled 模式図; the matrix values in scene 3 are made up).
// Scene 4 uses NDCG@5 on the candidate side from Table 2 of the paper (arXiv v1); the best baseline per dataset
// was picked by the explainer.
// Colours: orange = static or one-sided baselines and the slow micro-level matching; blue = ReSeq.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '求職者の関心は経験とともに変わる。従来の相互推薦は利用者を<span class="A">時間で変わらない 1 本のベクトル</span>で表していた。', en: '' },
    { ja: '<span class="B">ReSeq</span> は利用者ごとに「選ぶ側」と「選ばれる側」の表現を行動系列から作り、両方向の内積を足す。', en: '' },
    { ja: '時刻ごとの<span class="A">細かい照合</span>は重いので、学習時の教師にとどめ、運用では軽い照合だけを使う。', en: '' },
    { ja: '求人のデータ 3 つで、求職者の側の NDCG@5 が最良の比較手法を大きく上回った。', en: '' },
    { ja: '相互推薦に系列推薦を持ち込み、双方の関心の時間変化を照合に入れた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: a candidate's history drifts over time =====
    var g1 = S.g[0];
    T(g1, 70, 96, '求職者 u の面接の履歴（左が古い）', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 80, y1: 250, x2: 560, y2: 250, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, 560, 280, '時間', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var jobs = [['補助', 0], ['補助', 0], ['担当', 1], ['担当', 1], ['主任', 2], ['主任', 2]];
    S.jobs1 = jobs.map(function (j, i) {
      var x = 110 + i * 80, y = 200 - j[1] * 46, gg = el('g', {}, g1);
      el('rect', { x: x - 30, y: y - 22, width: 60, height: 40, rx: 8, fill: '#fff', stroke: C.b, 'stroke-width': 1.6 }, gg);
      T(gg, x, y + 4, j[0], { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      el('line', { x1: x, y1: 250, x2: x, y2: y + 18, stroke: C.hair, 'stroke-width': 1 }, gg);
      return gg;
    });
    S.static1 = el('g', {}, g1);
    el('rect', { x: 80, y: 330, width: 480, height: 54, rx: 10, fill: '#fff', stroke: C.a, 'stroke-width': 1.8 }, S.static1);
    T(S.static1, 320, 364, '全履歴をまとめた 1 本のベクトル（静的）', { 'font-size': 16, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '関心は時間で動く', C.ink, [['経験を積むと、', 15], ['求める条件が上がる', 15], null, ['系列推薦は動きを扱えるが', 15, C.muted], ['選ぶ側の視点しか持たない', 15, C.muted]]);
    TZ.note(g1, '模式図（職位は解説者の例）');

    // ===== scene 2: dual roles =====
    var g2 = S.g[1];
    function user(x, name) {
      var gg = el('g', {}, g2);
      el('circle', { cx: x, cy: 120, r: 26, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, gg);
      T(gg, x, 127, name, { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
      [['好み p（能動）', '一方向マスク：直近を重く', 180], ['特徴 f（受動）', '双方向マスク：系列全体', 290]].forEach(function (r) {
        el('rect', { x: x - 110, y: r[2], width: 220, height: 76, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, gg);
        T(gg, x, r[2] + 32, r[0], { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
        T(gg, x, r[2] + 58, r[1], { 'font-size': 13, fill: C.ink, 'text-anchor': 'middle' });
      });
      return gg;
    }
    S.u2 = user(170, 'u');
    S.v2 = user(470, 'v');
    S.x2 = el('g', {}, g2);
    el('line', { x1: 280, y1: 218, x2: 360, y2: 328, stroke: C.b, 'stroke-width': 2.4 }, S.x2);
    el('line', { x1: 280, y1: 328, x2: 360, y2: 218, stroke: C.b, 'stroke-width': 2.4 }, S.x2);
    S.eq2 = T(g2, 320, 420, 'ŷ = p_u · f_v + p_v · f_u', { 'font-size': 20, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX + 40, 140, '2 つの役', C.b, [['求職者も求人も、', 15], ['選ぶ側でもあり', 15], ['選ばれる側でもある', 15], null, ['各役の表現を', 15, C.muted], ['Transformer で系列から作る', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: micro-level matching distilled into macro-level =====
    var g3 = S.g[2];
    T(g3, 70, 96, '細かい照合：時刻ごとの表現どうしの照合行列 G（n × n）', { 'font-size': 15, fill: C.muted });
    var rng = H.rng(7);
    S.cells3 = [];
    for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) {
      var v = 0.15 + 0.7 * rng() * (0.4 + 0.15 * (i + j)) / 1.6;
      var r = el('rect', { x: 90 + j * 44, y: 120 + i * 44, width: 40, height: 40, rx: 4, fill: C.a, 'fill-opacity': Math.min(0.9, v) }, g3);
      S.cells3.push({ r: r, t0: 16.4 + (i * 5 + j) * 0.05 });
    }
    T(g3, 200, 362, 'O(n²d)：遅いが細かい（教師）', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle' });
    S.arr3 = el('g', {}, g3);
    el('line', { x1: 330, y1: 230, x2: 410, y2: 230, stroke: C.ink, 'stroke-width': 2.2 }, S.arr3);
    el('path', { d: 'M410,222 L424,230 L410,238 z', fill: C.ink }, S.arr3);
    T(S.arr3, 376, 212, '自己蒸留', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(S.arr3, 376, 262, 'Margin-MSE', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    S.macro3 = el('g', {}, g3);
    el('rect', { x: 440, y: 190, width: 150, height: 80, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.macro3);
    T(S.macro3, 515, 226, '内積 2 回', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.macro3, 515, 252, 'O(d)', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    T(S.macro3, 515, 300, '運用ではこれだけ', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX + 20, 140, '予測の時間（図 3）', C.ink, [['Design、バッチあたり', 15, C.muted], ['SASRec　0.10 ms', 15], ['ReSeq　0.28 ms', 15, C.b, 650], ['蒸留なし　8.71 ms', 15, C.a]]);
    TZ.note(g3, '模式図（行列の濃さは解説者の例）。時間は図 3 に書き込まれた値');

    // ===== scene 4: Table 2, NDCG@5 on the candidate side =====
    var g4 = S.g[3];
    T(g4, 70, 64, 'NDCG@5（求職者の側、論文 Table 2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g4, 300, 96, '■ 最良の比較手法', { 'font-size': 14, fill: C.a });
    T(g4, 470, 96, '■ ReSeq', { 'font-size': 14, fill: C.b });
    S.bars4 = TZ.pairs(g4, {
      x0: 300, x1: 840, v0: 0, v1: 0.6, y0: 130, rowH: 100, t0: 24.6, dt: 1.0, ticks: [0, 0.2, 0.4, 0.6],
      fmt: function (v) { return v.toFixed(1); },
      rows: [
        { label: 'Design（DPGNN）', a: 0.1649, b: 0.3020, la: '0.1649', lb: '0.3020' },
        { label: 'Sale（DPGNN）', a: 0.1234, b: 0.1798, la: '0.1234', lb: '0.1798' },
        { label: 'Technology（FMLP-Rec）', a: 0.3215, b: 0.5606, la: '0.3215', lb: '0.5606' }
      ]
    });
    TZ.note(g4, '論文 Table 2 の数値から作図（最良の比較手法は解説者が選んだ）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['Design の NDCG@5（求職者）', '0.165 → 0.302'], ['予測の時間（蒸留なしと比べて）', '約 1/30']],
      venue: 'ACM RECSYS 2023', title: ['Reciprocal Sequential', 'Recommendation'], tsize: 32,
      sub: '相互推薦を双方の行動系列の照合として解く', authors: ['Bowen Zheng, Yupeng Hou, Wayne Xin Zhao, Yang Song, Hengshu Zhu'], url: 'arxiv.org/abs/2306.14712'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.jobs1.forEach(function (j, i) { j.setAttribute('opacity', seg(t, 0.8 + i * 0.4, 1.2 + i * 0.4)); });
    S.static1.setAttribute('opacity', seg(t, 4.0, 4.6));
    S.p1.setAttribute('opacity', seg(t, 5.0, 5.8));
    S.u2.setAttribute('opacity', seg(t, 8.6, 9.2));
    S.v2.setAttribute('opacity', seg(t, 9.4, 10.0));
    S.x2.setAttribute('opacity', seg(t, 10.6, 11.2));
    S.eq2.setAttribute('opacity', seg(t, 11.4, 12.0));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.cells3.forEach(function (c) { c.r.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.3)); });
    S.arr3.setAttribute('opacity', seg(t, 18.4, 19.0));
    S.macro3.setAttribute('opacity', seg(t, 19.2, 19.8));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    TZ.renderBars(S.bars4, t);
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
