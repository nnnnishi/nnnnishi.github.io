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
// teaser-scenes.js — Talluri & van Ryzin, Revenue Management Under a General Discrete Choice Model
// (Management Science 2004; read as the working paper of October 21, 2001). Unofficial explainer.
// Scenes 1-3 use Example 1 (Tables 3 and 4); scene 4 uses Table 7.
// Colours: orange = the traditional method and dominated sets; blue = choice-based policy, nondominated sets.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '<span class="A">安い運賃を売り出す</span>と、高い運賃を買うはずだった客がそちらを選ぶことがある。', en: '' },
    { ja: '購入確率を増やさずにもっと稼げるなら、<span class="A">その組</span>は候補から外せる。', en: '' },
    { ja: '<span class="B">残った組</span>を購入確率の小さい順に並べると、残席が多いほど先の組が最適になる。', en: '' },
    { ja: '価格に敏感でない客が相手の数値例では、<span class="B">論文の方法</span>の収益が 12% 高かった。', en: '' },
    { ja: '購入確率が売り出す組だけで決まるなら、最適な方策は組の列を順に切り替える形になる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // scene 1: {Y} vs {Y, M}
    var g1 = S.g[0];
    T(g1, 70, 74, '客が1人来たときに買う運賃の割合', { 'font-size': 17, 'font-weight': 600 });
    S.r1 = [['Y だけを売る', [['Y', .3, C.b, '#fff'], ['買わない', .7, C.panel, C.muted]]],
            ['Y と M を売る', [['Y', .1, C.b, '#fff'], ['M', .4, C.a, '#fff'], ['買わない', .5, C.panel, C.muted]]]].map(function (r, k) {
      var g = el('g', {}, g1), y = 120 + k * 165, x = 70;
      T(g, 70, y + 10, r[0], { 'font-size': 18, 'font-weight': 600 });
      r[1].forEach(function (p) {
        var w = p[1] * 560;
        el('rect', { x: x, y: y + 26, width: w - 3, height: 70, rx: 5, fill: p[2] }, g);
        T(g, x + w / 2 - 1, y + 57, p[0], { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: p[3] });
        T(g, x + w / 2 - 1, y + 81, Math.round(p[1] * 100) + '%', { 'font-size': 16, 'text-anchor': 'middle', fill: p[3] });
        x += w;
      });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 150, '割引運賃 M を足すと', C.a, [['Y を買う客は', 16], ['30% から 10% に減る', 16], null, ['Y は 800 ドル', 16, C.muted], ['M は 500 ドル', 16, C.muted], null, ['売れる確率は', 16], ['30% から 50% に上がる', 16]]);
    TZ.note(g1, '論文の例1（Table 3）の値から作図');

    // scene 2: scatter
    var g2 = S.g[1], X = function (q) { return 110 + q * 480; }, Y = function (r) { return 440 - r * 0.68; };
    T(g2, 70, 66, '期待収益（ドル）', { 'font-size': 16, fill: C.muted });
    [0, 100, 200, 300, 400, 500].forEach(function (r) {
      el('line', { x1: 110, x2: 600, y1: Y(r), y2: Y(r), stroke: C.hair, 'stroke-width': 1 }, g2);
      T(g2, 98, Y(r) + 5, String(r), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    });
    [0, .2, .4, .6, .8, 1].forEach(function (q) { T(g2, X(q), 464, String(q), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g2, 350, 492, '購入確率', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    S.l2 = el('polyline', { points: [[0, 0], [.3, 240], [.8, 465], [1, 505]].map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g2);
    S.d2 = [['Y', .3, 240, 1], ['M', .4, 200, 0], ['Q', .5, 225, 0], ['Y・M', .5, 280, 0], ['Y・Q', .8, 465, 1], ['M・Q', .9, 425, 0], ['Y・M・Q', 1, 505, 1]].map(function (d, i) {
      var g = el('g', {}, g2), c = d[3] ? C.b : C.a;
      el('circle', { cx: X(d[1]), cy: Y(d[2]), r: 9, fill: d[3] ? c : '#fff', stroke: c, 'stroke-width': 3 }, g);
      T(g, X(d[1]) + (d[3] ? -10 : 16), Y(d[2]) + (d[3] ? -14 : 6), d[0], { 'font-size': 17, 'font-weight': 650, fill: c, 'text-anchor': d[3] ? 'end' : 'start' });
      return { g: g, k: d[3], i: i };
    });
    S.p2 = TZ.panel(g2, PX, 150, '7通りから3つに', C.b, [['線の下の4つの組は、', 16, C.a], ['ほかの組を混ぜれば', 16], ['同じかより低い購入確率で', 16], ['もっと稼げる', 16], null, ['残るのは', 16, C.muted], ['Y、Y・Q、Y・M・Q', 17, C.b, 650]]);
    TZ.note(g2, '論文の例1（Table 3）の値から作図');

    // scene 3: seats
    var g3 = S.g[2];
    T(g3, 70, 74, '残席ごとの最適な組（ある時点）', { 'font-size': 17, 'font-weight': 600 });
    S.c3 = [];
    for (var x = 20; x >= 1; x--) {
      var k = x <= 3 ? 0 : x <= 12 ? 1 : 2, px = 70 + (20 - x) * 28;
      var h = [70, 150, 230][k], g = el('g', {}, g3);
      el('rect', { x: px, y: 380 - h, width: 24, height: h, rx: 3, fill: C.b, 'fill-opacity': [1, .7, .42][k] }, g);
      T(g, px + 12, 402, String(x), { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
      S.c3.push(g);
    }
    T(g3, 350, 430, '残席（左から右へ減っていく）', { 'font-size': 16, 'text-anchor': 'middle', fill: C.muted });
    S.t3 = [[182, 138, 'Y・M・Q'], [420, 218, 'Y・Q'], [588, 298, 'Y']].map(function (q) {
      return T(g3, q[0], q[1], q[2], { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle', fill: C.b });
    });
    S.p3 = TZ.panel(g3, PX, 150, '残席に応じて切り替える', C.b, [['13 席以上：3つとも売る', 16], ['12 席以下：M を閉じる', 16], ['3 席以下：Q も閉じる', 16], null, ['残席が少ないほど、', 16, C.muted], ['1席を残しておく価値が', 16, C.muted], ['高くなるため', 16, C.muted]]);
    TZ.note(g3, '論文の Table 4 から作図。棒の高さは組の順番を表す');

    // scene 4: revenue bars
    var g4 = S.g[3];
    T(g4, 70, 74, '1便あたりの平均収益', { 'font-size': 17, 'font-weight': 600 });
    S.b4 = TZ.pairs(g4, { x0: 200, x1: 560, v0: 0, v1: 70000, y0: 120, rowH: 150, t0: 25, dt: 1.6,
      rows: [{ label: '敏感でない客', a: 61049, b: 68373, la: '61,049', lb: '68,373' }, { label: '敏感な客', a: 36414, b: 36507, la: '36,414', lb: '36,507' }],
      ticks: [0, 20000, 40000, 60000], fmt: function (v) { return v.toLocaleString('en-US'); } });
    S.p4 = TZ.panel(g4, PX, 150, '従来の方法との比較', C.ink, [['従来の方法（EMSR-b）', 16, C.a, 600], ['論文の方法', 16, C.b, 600], null, ['敏感な客が相手のときは', 16], ['誤差の範囲で同じ', 16], null, ['15 便のシミュレーション', 16, C.muted], ['客は MNL に従う', 16, C.muted]]);
    TZ.note(g4, '論文の Table 7 の値から作図');

    TZ.title(S.g[4], {
      cards: [['最適な方策', '組の列を残席で切り替える'], ['多項ロジットモデルなら', '運賃の高い順に売り出す']],
      venue: 'MANAGEMENT SCIENCE 2004', title: ['Revenue Management Under a General', 'Discrete Choice Model of Consumer Behavior'], tsize: 30,
      sub: '一般の離散選択モデルで客の行動を表したレベニューマネジメント', authors: ['Kalyan Talluri, Garrett van Ryzin'], url: 'doi.org/10.1287/mnsc.1030.0147'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.r1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.7 + i * 1.8, 1.4 + i * 1.8)); });
    S.p1.setAttribute('opacity', seg(t, 4, 4.8));
    S.d2.forEach(function (d) { d.g.setAttribute('opacity', seg(t, 8.6 + d.i * 0.25, 9 + d.i * 0.25) * (d.k ? 1 : 1 - 0.55 * seg(t, 12, 13))); });
    S.l2.setAttribute('opacity', seg(t, 11, 11.8)); S.p2.setAttribute('opacity', seg(t, 12, 12.8));
    S.c3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.7 + i * 0.15, 17 + i * 0.15)); });
    S.t3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 17.6 + i * 1, 18 + i * 1)); });
    S.p3.setAttribute('opacity', seg(t, 20, 20.8));
    TZ.renderBars(S.b4, t); S.p4.setAttribute('opacity', seg(t, 28, 28.8));
  }
  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 22 });
})();
