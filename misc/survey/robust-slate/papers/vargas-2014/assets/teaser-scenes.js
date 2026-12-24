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
// teaser-scenes.js — Vargas, Baltrunas, Karatzoglou & Castells, Genre Diversity (RecSys 2014).
// Unofficial explainer. Scene 1 uses Table 2 of the paper; scene 2 uses postulate 3 in Table 3; scene 3 is a toy
// computed from Eq. 10 (N = 5, p = 0.4 and 0.05 chosen by the explainer); scene 4 plots Table 6.
// Colours: orange = earlier metrics and re-rankers; blue = binomial framework.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '西部劇ばかりの3本でも、<span class="A">覆うジャンルの数</span>は6つになる。', en: '' },
    { ja: '<span class="A">従来の指標 ERR-IA</span> は重複を減点しないので、b を重ねたリストのほうを高く評価する。', en: '' },
    { ja: '論文は<span class="B">無作為に選んでも同じ件数以上が入る確率</span>で、重ねすぎを測る。', en: '' },
    { ja: 'Netflix では、<span class="B">BinomDiv の並べ替え</span>が BinomDiv を最も高くし、nDCG は下がった。', en: '' },
    { ja: '関心に応じて覆い、重ねすぎず、リストの件数に合わせる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function chip(g, x, y, w, s, fill, stroke, ink) {
    el('rect', { x: x, y: y, width: w, height: 38, rx: 19, fill: fill, stroke: stroke, 'stroke-width': 1.8 }, g);
    T(g, x + w / 2, y + 25, s, { 'font-size': 16, 'font-weight': 600, fill: ink, 'text-anchor': 'middle' });
  }
  function comb(n, k) { var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }
  function tol(N, p, k) {
    var s = 0; for (var j = k; j <= N; j++) s += comb(N, j) * Math.pow(p, j) * Math.pow(1 - p, N - j);
    return s / (1 - Math.pow(1 - p, N));
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: Table 2 =====
    var g1 = S.g[0];
    S.r1 = [
      ['Wild Wild West', ['アクション', 'コメディ', 'SF']],
      ['Cowboys and Aliens', ['アクション', 'SF', 'スリラー']],
      ['The Good, the Bad and the Ugly', ['冒険']]
    ].map(function (m, i) {
      var g = el('g', {}, g1), y = 56 + i * 134;
      el('rect', { x: 70, y: y, width: 570, height: 112, rx: 12, fill: '#fff', stroke: C.hair, 'stroke-width': 2 }, g);
      el('text', { x: 94, y: y + 36, 'font-size': 18, 'font-weight': 600, fill: C.ink }, g).textContent = m[0];
      chip(g, 94, y + 56, 104, '西部劇', C.a, C.a, '#fff');
      m[1].forEach(function (s, k) { chip(g, 212 + k * 132, y + 56, 120, s, '#fff', C.gray, C.ink); });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 150, '6つのジャンル', C.a, [['数の上では多様だが、', 16], ['どれも西部劇なので、', 16], ['多様さを感じにくい', 16, C.ink, 600]]);
    TZ.note(g1, '論文の Table 2 の例から作図');

    // ===== scene 2: postulate 3 =====
    var g2 = S.g[1];
    S.r2 = [
      ['重複のないリスト', [['a'], ['b']], 0.5, C.gray, C.ink],
      ['b を重ねたリスト', [['a', 'b'], ['b']], 0.65, C.a, C.a]
    ].map(function (r, i) {
      var g = el('g', {}, g2), y = 70 + i * 206;
      T(g, 70, y, r[0], { 'font-size': 18, 'font-weight': 600, fill: r[4] });
      r[1].forEach(function (gs, k) {
        var x = 70 + k * 160;
        el('rect', { x: x, y: y + 18, width: 140, height: 66, rx: 10, fill: '#fff', stroke: C.muted, 'stroke-width': 1.8 }, g);
        gs.forEach(function (s, q) {
          var cx = x + 70 + (q - (gs.length - 1) / 2) * 52;
          el('circle', { cx: cx, cy: y + 51, r: 20, fill: s === 'b' ? C.ink : '#fff', stroke: C.ink, 'stroke-width': 2 }, g);
          T(g, cx, y + 57, s, { 'font-size': 18, 'font-weight': 650, fill: s === 'b' ? '#fff' : C.ink, 'text-anchor': 'middle' });
        });
      });
      var b = el('rect', { x: 70, y: y + 104, width: 0, height: 38, rx: 4, fill: r[3] }, g);
      var n = T(g, 70 + r[2] * 720 + 12, y + 131, 'ERR-IA ' + r[2].toFixed(2), { 'font-size': 18, 'font-weight': 650, fill: r[4] });
      return { g: g, b: b, n: n, w: r[2] * 720 };
    });
    S.p2 = TZ.panel(g2, PX, 150, '点が足されるだけ', C.a, [['重複したジャンルの寄与は', 16], ['小さくなるが、', 16], ['マイナスにはならない', 16, C.ink, 600], null, ['a と b の確率は', 15, C.muted], ['0.5 と 0.25', 15, C.muted]]);
    TZ.note(g2, '論文の Table 3 の公準 3 から作図');

    // ===== scene 3: remaining tolerance =====
    var g3 = S.g[2];
    S.b3 = [[70, 0.4, '広いジャンル（確率 0.4）', C.muted], [380, 0.05, '狭いジャンル（確率 0.05）', C.b]].map(function (c) {
      T(g3, c[0], 70, c[2], { 'font-size': 17, 'font-weight': 600, fill: c[3] });
      el('line', { x1: c[0], x2: c[0] + 270, y1: 390, y2: 390, stroke: C.ink, 'stroke-width': 1.5 }, g3);
      return [1, 2, 3, 4, 5].map(function (k) {
        var g = el('g', {}, g3), v = tol(5, c[1], k), h = Math.max(2, v * 270), x = c[0] + 5 + (k - 1) * 53;
        el('rect', { x: x, y: 390 - h, width: 44, height: h, fill: c[3] }, g);
        T(g, x + 22, 380 - h, v.toFixed(2), { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
        T(g, x + 22, 414, String(k), { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
        return g;
      });
    });
    T(g3, 70, 452, '5 件のリストに入っている、そのジャンルの件数', { 'font-size': 16, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 130, '残りの許容度', C.b, [['狭いジャンルは', 16], ['2件目で急に下がる', 16, C.ink, 600], null, ['リストが長くなれば', 16], ['下がり方はゆるむ', 16], null, ['覆えないジャンルは', 16], ['別の点数で減点する', 16]]);
    TZ.note(g3, '模式図（論文の式 (10) から計算）');

    // ===== scene 4: Table 6 =====
    var g4 = S.g[3], names = ['なし（iMF）', 'BinomDiv', 'PM', 'MMR', 'xQuAD'], cols = [C.muted, C.b, C.a, C.a, C.a];
    function bars(y0, title, vals, max, t0) {
      T(g4, 60, y0 - 20, title, { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      return vals.map(function (v, i) {
        var y = y0 + i * 37, w = v / max * 380;
        T(g4, 158, y + 21, names[i], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
        return { rect: el('rect', { x: 170, y: y, width: 0, height: 28, fill: cols[i] }, g4),
          lab: T(g4, 170 + w + 8, y + 21, v.toFixed(3), { 'font-size': 17, 'font-weight': 650, fill: cols[i] }), w: w, t0: t0 + i * 0.3 };
      });
    }
    S.b4 = bars(72, 'BinomDiv（好みに合う推薦だけで計算）', [0.2501, 0.3191, 0.2593, 0.3044, 0.2421], 0.3191, 24.8)
      .concat(bars(312, 'nDCG（精度）', [0.5221, 0.3740, 0.4671, 0.3468, 0.5050], 0.5221, 26.8));
    S.p4 = TZ.panel(g4, PX, 150, '精度との引き換え', C.b, [['BinomDiv', 16], ['0.250 → 0.319', 18, C.b, 650], null, ['nDCG', 16], ['0.522 → 0.374', 18, C.ink, 650], null, ['上位 20 件、α = 0.5', 15, C.muted]]);
    TZ.note(g4, '論文の Table 6 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['覆えなかった損失', 'Coverage'], ['重ねすぎの減点', 'NonRed']],
      venue: 'RECSYS 2014', title: ['Coverage, Redundancy and Size-Awareness', 'in Genre Diversity for Recommender Systems'], tsize: 30,
      sub: 'ジャンルの多様性における被覆、重複、リストの件数', authors: ['Saúl Vargas, Linas Baltrunas, Alexandros Karatzoglou, Pablo Castells'], url: 'doi.org/10.1145/2645710.2645743'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 1 + i * 0.8, 1.6 + i * 0.8)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.r2.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 8.8 + i * 1.6, 9.4 + i * 1.6));
      r.b.setAttribute('width', r.w * seg(t, 9.4 + i * 1.6, 10.3 + i * 1.6));
      r.n.setAttribute('opacity', seg(t, 10.1 + i * 1.6, 10.5 + i * 1.6));
    });
    S.p2.setAttribute('opacity', seg(t, 12.2, 13));
    S.b3.forEach(function (a) { a.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17 + i * 0.7, 17.5 + i * 0.7)); }); });
    S.p3.setAttribute('opacity', seg(t, 18.4, 19.2));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
