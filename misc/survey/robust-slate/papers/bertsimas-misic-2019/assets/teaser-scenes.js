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
// teaser-scenes.js — Bertsimas & Mišić, Exact First-Choice Product Line Optimization
// (Operations Research 2019; read as the author's final manuscript in MIT DSpace). Unofficial explainer.
// Scene 1 is a toy example. Scene 2 uses Table 5 (n = 100, K = 1000, b = 5). Scene 3 is a schematic; its left state is the
// fractional point in the proof of Proposition 3. Scene 4 adds up the three times in Table 7 (heuristic + LO phase + MIO phase).
// Colours: orange = earlier formulations; blue = this paper.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '利益の低い商品を足すと、客がそちらに移って全体の利益が減ることがある。', en: '' },
    { ja: '<span class="A">従来の式</span>は最適値の上界が緩く、最適だと証明するのに時間がかかった。', en: '' },
    { ja: '好みの低い商品を<span class="B">合計で</span>制限すると、ありえない選び方が除かれる。', en: '' },
    { ja: '<span class="A">1週間</span>かかった 3,584 商品の問題が、<span class="B">約 10 分</span>で解けた。', en: '' },
    { ja: '好みが正しくわかっていれば、大きな品揃えの問題も厳密に解ける。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: toy cannibalisation
    var g1 = S.g[0];
    T(g1, 70, 74, '売る商品と、客1人あたりの利益', { 'font-size': 17, 'font-weight': 600 });
    S.s1 = [[false, '100', C.b], [true, '60', C.a]].map(function (q, k) {
      var g = el('g', {}, g1), y = 110 + k * 200;
      [['商品A', '利益 100', true], ['商品B', '利益 20', q[0]]].forEach(function (p, i) {
        var x = 80 + i * 190;
        el('rect', { x: x, y: y, width: 160, height: 66, rx: 9, fill: p[2] ? '#fff' : C.panel, stroke: p[2] ? C.ink : C.gray, 'stroke-width': 2, 'stroke-dasharray': p[2] ? 'none' : '6 5' }, g);
        T(g, x + 80, y + 28, p[2] ? p[0] : p[0] + '（売らない）', { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: p[2] ? C.ink : C.muted });
        T(g, x + 80, y + 52, p[1], { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
      });
      [0, 1].forEach(function (c) {
        var cx = 130 + c * 60 + (q[0] && c ? 130 : 0);
        el('circle', { cx: cx, cy: y + 98, r: 10, fill: c ? C.a : C.gray }, g);
        el('path', { d: 'M' + (cx - 15) + ' ' + (y + 132) + ' a15 18 0 0 1 30 0 z', fill: c ? C.a : C.gray }, g);
      });
      T(g, 500, y + 50, '利益', { 'font-size': 16, fill: C.muted });
      T(g, 500, y + 100, q[1], { 'font-size': 44, 'font-weight': 700, fill: q[2] });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 150, '商品Bを足すと', C.a, [['半分の客は A より', 16], ['B のほうが好き', 16], null, ['B を売り始めると', 16], ['その客は B に移る', 16, C.a, 600], null, ['商品を1つずつ別々に', 16, C.muted], ['評価することはできない', 16, C.muted]]);
    TZ.note(g1, '解説者が作った模式図');

    // scene 2: Table 5 gaps
    var g2 = S.g[1], x0 = 250, sc = 17;
    T(g2, 70, 74, '上界が最適値よりどれだけ高いか', { 'font-size': 17, 'font-weight': 600 });
    [0, 5, 10, 15, 20].forEach(function (v) {
      el('line', { x1: x0 + v * sc, x2: x0 + v * sc, y1: 104, y2: 430, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g2);
      T(g2, x0 + v * sc, 454, v + '%', { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
    });
    S.b2 = [['McBride・Zufryden', 20.03, C.a], ['効用を使う式', 11.06, C.a], ['Belloni ら', 4.16, C.a], ['論文の式', 2.67, C.b]].map(function (q, i) {
      var y = 118 + i * 80;
      T(g2, x0 - 14, y + 31, q[0], { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'end', fill: q[2] });
      var r = el('rect', { x: x0, y: y, height: 50, width: 0, rx: 3, fill: q[2] }, g2), big = q[1] > 15;
      var t = T(g2, x0 + q[1] * sc + (big ? -12 : 10), y + 33, q[1].toFixed(2) + '%', { 'font-size': 20, 'font-weight': 700, fill: big ? '#fff' : q[2], 'text-anchor': big ? 'end' : 'start' });
      return { r: r, t: t, w: q[1] * sc, t0: 8.8 + i * 0.8 };
    });
    S.p2 = TZ.panel(g2, PX, 150, '上界が近いほど速い', C.ink, [['変数を実数に緩めて解くと', 16], ['最適値の上界が得られる', 16], null, ['上界が最適値に近いほど', 16], ['調べる範囲が減る', 16, C.b, 600], null, ['商品 100 個、客 1,000 種類', 16, C.muted], ['5個まで選ぶ 20 問の平均', 16, C.muted]]);
    TZ.note(g2, '論文の Table 5 の値から作図');

    // scene 3: aggregated preference constraint
    var g3 = S.g[2], base = 400, HH = 420;
    T(g3, 70, 74, '客の選び方の割合', { 'font-size': 17, 'font-weight': 600 });
    S.base = base; S.HH = HH;
    el('line', { x1: 80, x2: 620, y1: base, y2: base, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.b3 = [0, 1, 2, 3, 4].map(function (i) {
      var x = 95 + i * 106;
      el('rect', { x: x, y: base - HH * 0.5, width: 80, height: HH * 0.5, rx: 4, fill: '#fff', stroke: '#9AA5B5', 'stroke-width': 1.6, 'stroke-dasharray': '5 5' }, g3);
      var r = el('rect', { x: x, width: 80, rx: 4 }, g3);
      var t = el('text', { x: x + 40, 'font-size': 22, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' }, g3);
      T(g3, x + 40, base + 27, '商品' + (i + 1), { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle' });
      return { r: r, t: t };
    });
    T(g3, 95, base + 58, '← 好みが上', { 'font-size': 15, fill: C.muted });
    T(g3, 599, base + 58, '好みが下 →', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.br = el('path', { d: 'M201 172 v-14 H599 v14', fill: 'none', 'stroke-width': 2.2 }, g3);
    S.old3 = el('g', {}, g3); S.new3 = el('g', {}, g3);
    T(S.old3, 400, 142, '1つずつ 0.5 以下：合計は 1.0 でもよい', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.a });
    T(S.new3, 400, 142, '合計で 0.5 以下', { 'font-size': 18, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    S.p3a = TZ.panel(S.old3, PX, 170, '従来の式', C.a, [['どの商品も半分ずつ売る', 16], ['とき、最も好きな商品1を', 16], ['選ばず、下位の2つを', 16], ['選ぶことが許される', 16, C.a, 600]]);
    S.p3b = TZ.panel(S.new3, PX, 170, '論文の式', C.b, [['商品1より下位の合計は', 16], ['1 − 0.5 = 0.5 まで', 16], null, ['残りの 0.5 は', 16], ['商品1に割り当てられる', 16, C.b, 600]]);
    TZ.note(g3, '模式図。従来の式の例は論文の命題3の証明による');

    // scene 4: total time, log scale
    var g4 = S.g[3], L0 = 200, L1 = 640, lx = function (s) { return L0 + (Math.log(s) - Math.log(60)) / (Math.log(604800) - Math.log(60)) * (L1 - L0 - 10); };
    T(g4, 70, 74, '最適だと証明できるまでの時間（対数目盛り）', { 'font-size': 17, 'font-weight': 600 });
    [[60, '1分'], [600, '10分'], [3600, '1時間'], [86400, '1日'], [604800, '1週間']].forEach(function (v) {
      el('line', { x1: lx(v[0]), x2: lx(v[0]), y1: 100, y2: 440, stroke: v[0] === 60 ? C.ink : C.hair, 'stroke-width': v[0] === 60 ? 1.5 : 1 }, g4);
      T(g4, lx(v[0]), 463, v[1], { 'font-size': 15, 'text-anchor': 'middle', fill: C.muted });
    });
    S.b4 = [['5個（2008年）', 604800, C.a, '1週間'], ['3個', 329.76, C.b, '約 5 分'], ['5個', 606.23, C.b, '約 10 分'], ['10個', 14351.78, C.b, '約 4 時間']].map(function (q, i) {
      var y = 112 + i * 82, w = lx(q[1]) - L0, big = i === 0;
      T(g4, L0 - 12, y + 33, q[0], { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'end', fill: q[2] });
      var r = el('rect', { x: L0, y: y, height: 52, width: 0, rx: 3, fill: q[2] }, g4);
      var t = T(g4, L0 + w + (big ? -12 : 10), y + 34, q[3], { 'font-size': 20, 'font-weight': 700, fill: big ? '#fff' : q[2], 'text-anchor': big ? 'end' : 'start' });
      return { r: r, t: t, w: w, t0: 24.8 + i * 0.9 };
    });
    S.p4 = TZ.panel(g4, PX, 150, 'バッグの好みの調査', C.ink, [['3,584 商品、330 人', 16], ['選ぶ数を変えて解いた', 16], null, ['2008 年の研究と同じ問題を', 16], ['606 秒で解いた', 16, C.b, 600], null, ['計算機とソルバーの進歩の', 16, C.muted], ['分も含む。20 個以上では', 16, C.muted], ['6時間で解き切れない', 16, C.muted]]);
    TZ.note(g4, '論文の Table 7 と本文の値から作図');

    TZ.title(S.g[4], {
      cards: [['求めるもの', '利益が最大の商品の組'], ['解き方', '締まった式と Benders 分解']],
      venue: 'OPERATIONS RESEARCH 2019', title: ['Exact First-Choice', 'Product Line Optimization'], tsize: 34,
      sub: '第一候補を買う客に向けた、商品ラインの厳密な最適化', authors: ['Dimitris Bertsimas, Velibor V. Mišić'], url: 'doi.org/10.1287/opre.2018.1825'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.6 + i * 2, 1.3 + i * 2)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.b2.forEach(function (b) { b.r.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.8)); b.t.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9)); });
    S.p2.setAttribute('opacity', seg(t, 12.2, 13));
    var k = seg(t, 19.4, 20.8), Y = [0.5 * k, 0, 0, 0.5 * (1 - k), 0.5], col = H.mix(C.a, C.b, k), grow = seg(t, 16.8, 17.8);
    S.b3.forEach(function (b, i) {
      var h = S.HH * Y[i] * (i === 0 ? 1 : grow);
      b.r.setAttribute('height', h); b.r.setAttribute('y', S.base - h); b.r.setAttribute('fill', col);
      b.t.setAttribute('y', S.base - h / 2 + 8); b.t.textContent = Y[i] > 0.12 ? Y[i].toFixed(1) : ''; b.t.setAttribute('opacity', seg(t, 17.4, 17.9));
    });
    S.br.setAttribute('stroke', col);
    S.old3.setAttribute('opacity', seg(t, 17.6, 18.2) * (1 - seg(t, 19.2, 19.7)));
    S.new3.setAttribute('opacity', seg(t, 19.9, 20.6));
    S.b4.forEach(function (b) { b.r.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.8)); b.t.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9)); });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 22 });
})();
