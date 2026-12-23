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
// teaser-scenes.js — Ziegler, McNee, Konstan & Lausen, Improving Recommendation Lists Through
// Topic Diversification (WWW 2005). Unofficial explainer.
// Scenes 1-3 use ten toy books made for this page (similarity 1 for the same topic, 0 otherwise);
// scene 3 runs the re-ranking of the paper on them. Scene 4 summarises Section 5 of the paper in words.
// Colours: orange = original order by predicted liking; blue = topic diversification.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">予測した好みの順に並べる</span>と、同じ作者の本ばかりになることがある。', en: '' },
    { ja: 'リストの中の本の組ごとに類似度を足すと、<span class="B">多様さの低さ</span>を測れる。', en: '' },
    { ja: '<span class="B">元の順位と、似ていない順の順位</span>を混ぜ、値が最小の本を1冊ずつ選ぶ。', en: '' },
    { ja: '精度は下がったが、アイテムベースの推薦では<span class="B">リスト全体の評価が上がった</span>。', en: '' },
    { ja: 'リストの価値は1冊ごとの精度の平均だけでは決まらない。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 690;
  var TOP = ['ヘッセ', 'ヘッセ', 'ヘッセ', 'ヘッセ', '歴史', 'ヘッセ', '旅行', '歴史', '旅行', 'SF'];
  function rerank(th, N) {
    var P = [0], out = [];
    while (P.length < N) {
      var B = TOP.map(function (_, i) { return i; }).filter(function (i) { return P.indexOf(i) < 0; });
      var sim = {}; B.forEach(function (b) { sim[b] = P.filter(function (k) { return TOP[k] === TOP[b]; }).length / P.length; });
      var ord = B.slice().sort(function (a, b) { return sim[b] - sim[a] || b - a; }), rev = {}, w = {};
      ord.forEach(function (b, i) { rev[b] = B.length - (i + 1); });
      B.forEach(function (b) { w[b] = (b + 1) * (1 - th) + rev[b] * th; });
      var c = B.reduce(function (m, b) { return w[b] < w[m] - 1e-9 ? b : m; }, B[0]);
      out.push({ B: B, rev: rev, w: w, pick: c }); P.push(c);
    }
    return { P: P, steps: out };
  }
  function card(g, x, y, w, h, i, col, soft) {
    var c = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 9, fill: soft, stroke: col, 'stroke-width': 1.8 }, c);
    T(c, x + 18, y + h / 2 + 7, TOP[i], { 'font-size': 19, 'font-weight': 650, fill: col });
    T(c, x + w - 16, y + h / 2 + 6, '元の ' + (i + 1) + ' 位', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    return c;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 90, 62, '推薦リスト（5冊）', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.c1 = [0, 1, 2, 3, 4].map(function (i) { return card(g1, 90, 84 + i * 78, 440, 62, i, i < 4 ? C.a : C.muted, i < 4 ? '#FCEBDF' : '#fff'); });
    S.p1 = TZ.panel(g1, PX, 150, 'ヘッセの本が好きな人', C.a, [['1冊ずつ見れば、どれも', 16], ['好みに合っている', 16], null, ['ほかの関心は', 16], ['ほとんど出てこない', 16]]);
    TZ.note(g1, '模式図（本は解説者が置いた）');

    // ===== scene 2 =====
    var g2 = S.g[1], P5 = [0, 1, 2, 3, 4].map(function (i) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [330 + 170 * Math.cos(a), 275 + 170 * Math.sin(a)]; });
    S.e2 = [];
    for (var i = 0; i < 5; i++) for (var j = i + 1; j < 5; j++) {
      var on = j < 4;
      S.e2.push({ on: on, l: el('line', { x1: P5[i][0], y1: P5[i][1], x2: P5[j][0], y2: P5[j][1], stroke: on ? C.a : C.gray, 'stroke-width': on ? 4 : 1.5, 'stroke-dasharray': on ? '' : '5 6' }, g2) });
    }
    P5.forEach(function (p, i) {
      el('circle', { cx: p[0], cy: p[1], r: 38, fill: i < 4 ? '#FCEBDF' : '#fff', stroke: i < 4 ? C.a : C.muted, 'stroke-width': 2 }, g2);
      T(g2, p[0], p[1] + 6, TOP[i], { 'font-size': 16, 'font-weight': 650, 'text-anchor': 'middle', fill: i < 4 ? C.a : C.ink });
    });
    S.p2 = TZ.panel(g2, PX, 140, 'リスト内類似度', C.b, [['本の組すべての類似度の和', 17, C.ink, 600], null, ['同じ話題なら 1、', 16], ['違えば 0 とした例', 16], null, ['ヘッセどうしの組が 6 つ', 16]]);
    S.q2 = T(g2, PX, 400, '和 ＝ 6', { 'font-size': 34, 'font-weight': 700, fill: C.a });
    TZ.note(g2, '模式図（類似度は解説者が置いた）');

    // ===== scene 3 =====
    var g3 = S.g[2]; S.r = rerank(0.7, 5); var st = S.r.steps;
    [['元の順位', 230], ['似ていない順', 350], ['混ぜた値', 480]].forEach(function (h) { T(g3, h[1], 52, h[0], { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }); });
    S.rows = TOP.map(function (t, i) {
      var y = 86 + i * 42, o = {};
      o.bg = el('rect', { x: 60, y: y - 25, width: 480, height: 37, rx: 8, fill: C.bsoft, opacity: 0 }, g3);
      T(g3, 76, y, t, { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      T(g3, 230, y, String(i + 1), { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
      o.v = st.map(function (s, k) {
        var g = el('g', { opacity: 0 }, g3);
        if (s.rev[i] == null) { T(g, 415, y, (S.r.P.indexOf(i) + 1) + ' 冊目に選択', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' }); return g; }
        T(g, 350, y, String(s.rev[i]), { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
        T(g, 480, y, s.w[i].toFixed(1), { 'font-size': 17, 'font-weight': s.pick === i ? 700 : 400, fill: s.pick === i ? C.b : C.ink, 'text-anchor': 'middle' });
        return g;
      });
      return o;
    });
    S.p3 = TZ.panel(g3, PX, 120, '多様化の強さ ΘF = 0.7', C.b, [['元の順位 × 0.3', 16], ['＋ 似ていない順 × 0.7', 16]]);
    T(g3, PX, 236, '選んだ順', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.o3 = S.r.P.map(function (b, k) { return T(g3, PX, 268 + k * 30, (k + 1) + '. ' + TOP[b] + '（元の ' + (b + 1) + ' 位）', { 'font-size': 16, fill: C.b }); });
    S.q3 = T(g3, PX, 448, '類似度の和は 6 → 3', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    TZ.note(g3, '模式図（本と類似度は解説者が置いた）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 340, 92, 'アイテムベース', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(g4, 650, 92, '利用者ベース', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.r4 = [['適合率と再現率', '下がった', '下がった', C.a, C.a],
            ['1冊ごとの評価', '下がる傾向', '下がった', C.a, C.a],
            ['関心を覆う範囲', '広がった', '広がった', C.b, C.b],
            ['リスト全体の評価', '0.4 前後で上がった', '測れる効果なし', C.b, C.muted]].map(function (r, i) {
      var g = el('g', {}, g4), y = 158 + i * 82;
      if (i === 3) el('rect', { x: 50, y: y - 42, width: 860, height: 66, rx: 10, fill: C.bsoft }, g);
      T(g, 70, y, r[0], { 'font-size': 19, 'font-weight': 600, fill: C.ink });
      T(g, 340, y, r[1], { 'font-size': 23, 'font-weight': 700, fill: r[3] });
      T(g, 650, y, r[2], { 'font-size': 23, 'font-weight': 700, fill: r[4] });
      if (i < 2) el('line', { x1: 70, x2: 890, y1: y + 30, y2: y + 30, stroke: C.hair, 'stroke-width': 1.5 }, g);
      return g;
    });
    S.n4 = T(g4, 70, 474, '下の3行は 2,125 人の回答。アイテムベースの全体の評価は p < 0.1 で有意'.replace('<', '&lt;'), { 'font-size': 16, fill: C.muted });
    TZ.note(g4, '論文の 5 節の文章から作成');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['測る', 'リスト内類似度'], ['選び直す', '2つの順位を混ぜる']],
      venue: 'WWW 2005', title: ['Improving Recommendation Lists', 'Through Topic Diversification'],
      sub: '話題の多様化による推薦リストの改善', authors: ['Cai-Nicolas Ziegler, Sean M. McNee,', 'Joseph A. Konstan, Georg Lausen'], url: 'doi.org/10.1145/1060745.1060754'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.8 + i * 0.6, 1.3 + i * 0.6)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.5));
    var n = 0; S.e2.forEach(function (e) { if (e.on) { e.l.setAttribute('opacity', seg(t, 9.6 + n * 0.4, 10 + n * 0.4)); n++; } else e.l.setAttribute('opacity', seg(t, 9, 9.5)); });
    S.p2.setAttribute('opacity', seg(t, 9, 9.7)); S.q2.setAttribute('opacity', seg(t, 12.2, 12.8));
    // scene 3: four rounds of 1.7 s from t = 17.2; the pick is highlighted 0.8 s after a round starts
    var k = t < 18.9 ? 0 : t < 20.6 ? 1 : t < 22.3 ? 2 : 3, t0 = 17.2 + k * 1.7, pick = S.r.steps[k].pick;
    S.rows.forEach(function (o, i) {
      o.v.forEach(function (g, j) { g.setAttribute('opacity', j === k ? (k === 0 ? seg(t, 16.8, 17.2) : 1) : 0); });
      o.bg.setAttribute('opacity', i === pick ? seg(t, t0 + 0.7, t0 + 0.9) : 0);
    });
    S.o3.forEach(function (g, j) { g.setAttribute('opacity', j === 0 ? seg(t, 16.8, 17.2) : seg(t, 17.2 + (j - 1) * 1.7 + 0.8, 17.2 + (j - 1) * 1.7 + 1.1)); });
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.1)); S.q3.setAttribute('opacity', seg(t, 23.3, 23.7));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 25.8 + i * 0.8, 26.4 + i * 0.8)); });
    S.n4.setAttribute('opacity', seg(t, 29, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
