// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Blake, Nosko, Tadelis, Consumer Heterogeneity and Paid Search Effectiveness:
// A Large-Scale Field Experiment (Econometrica 2015). Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図) built around values stated in the text (99.5 % of brand
// clicks recaptured; 68 of 210 DMAs off; ad clicks -41 %, total clicks -2 %). Scene 4 uses Table 1:
// OLS ROI 4,173 % and 1,632 %, IV ROI -63 % (95 % CI -124 % to -3 %).
// Colours: orange = observational estimates; blue = experimental estimates.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'ブランド語の広告を止めると、失った広告のクリックの 99.5% は自然検索から戻った。', en: '' },
    { ja: '非ブランド語の広告を 68 の地域で止めても、クリック全体は 2% しか減らず、売上は有意に変わらなかった。', en: '' },
    { ja: '広告の効果は前年に買っていない利用者で最も大きく、よく買う利用者ではほぼ 0 だった。', en: '' },
    { ja: '<span class="A">観測データの回帰</span>では ROI が 4,173%、<span class="B">実験</span>を使うと −63% だった。', en: '' },
    { ja: '需要に連動する広告の効果は、観測データでは桁違いに過大に見えうる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: brand clicks substitute =====
    var g1 = S.g[0];
    T(g1, 80, 110, '「ebay」を含む検索からの訪問', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    function stack(g, x, label, paid, org) {
      var y0 = 420, sc = 2.6;
      T(g, x + 60, y0 + 30, label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      var o = el('rect', { x: x, y: y0 - org * sc, width: 120, height: org * sc, fill: C.gray }, g);
      var p = el('rect', { x: x, y: y0 - (org + paid) * sc, width: 120, height: paid * sc, fill: C.a }, g);
      return { o: o, p: p, y0: y0, sc: sc };
    }
    S.s1a = stack(g1, 110, '広告あり', 40, 60);
    S.s1b = stack(g1, 330, '広告を止めた後', 0, 99.5);
    S.lg1 = el('g', {}, g1);
    el('rect', { x: 110, y: 470, width: 16, height: 16, fill: C.a }, S.lg1);
    T(S.lg1, 132, 484, '広告のクリック', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 260, y: 470, width: 16, height: 16, fill: C.gray }, S.lg1);
    T(S.lg1, 282, 484, '自然検索', { 'font-size': 14, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, '実験1（2012年3月）', C.b, [['Yahoo! と MSN で停止', 15], ['Google を対照にする', 15], null, ['失ったクリックの約 99.5%', 15, C.b, 600], ['が自然検索で戻った', 15, C.b, 600]]);
    TZ.note(g1, '模式図（割合は 99.5% 以外は架空）');

    // ===== scene 2: geo experiment =====
    var g2 = S.g[1];
    T(g2, 80, 100, '米国の 210 地域（DMA）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var r = H.rng(21), off = [];
    for (var i = 0; i < 210; i++) off.push(i);
    for (i = off.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), tmp = off[i]; off[i] = off[j]; off[j] = tmp; }
    var isOff = {}; off.slice(0, 68).forEach(function (k) { isOff[k] = 1; });
    S.d2 = [];
    for (i = 0; i < 210; i++) {
      var c = el('rect', { x: 80 + (i % 21) * 24, y: 120 + Math.floor(i / 21) * 24, width: 20, height: 20, rx: 3, fill: C.b }, g2);
      S.d2.push({ c: c, off: isOff[i] });
    }
    S.lg2 = el('g', {}, g2);
    el('rect', { x: 80, y: 380, width: 16, height: 16, rx: 3, fill: C.b }, S.lg2);
    T(S.lg2, 102, 394, '広告を続けた 142 地域', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 290, y: 380, width: 16, height: 16, rx: 3, fill: C.gray }, S.lg2);
    T(S.lg2, 312, 394, '広告を止めた 68 地域', { 'font-size': 14, fill: C.ink });
    S.n2 = T(g2, 80, 450, '広告のクリック −41%、クリック全体 −2%', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 140, '実験2（約60日）', C.b, [['非ブランド語の広告', 15], ['売上の差 +0.66%', 15, C.b, 600], ['（−0.42%〜+1.74%）', 15], null, ['地域の配置は模式図', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: heterogeneity (qualitative) =====
    var g3 = S.g[2];
    var ax = 110, ay = 420;
    el('line', { x1: ax, x2: ax + 460, y1: ay, y2: ay, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ax, x2: ax, y1: ay, y2: ay - 290, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ax + 460, ay + 28, '前年の購入回数（0〜10）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g3, ax, ay - 300, '広告の効果', { 'font-size': 15, fill: C.muted });
    var d = '';
    for (var k = 0; k <= 10; k++) {
      var v = k === 0 ? 230 : Math.max(8, 120 - k * 14);
      d += (k ? 'L' : 'M') + (ax + 20 + k * 42) + ',' + (ay - v);
    }
    S.c3 = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 4 }, g3);
    S.l3 = T(g3, ax + 36, ay - 240, '前年に買っていない利用者で最大', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '利用者による違い', C.b, [['よく買う利用者ではほぼ 0', 15], ['1 年以上買っていない', 15], ['利用者で有意', 15], null, ['広告の価値は、eBay を', 15, C.muted], ['よく知らない人に知らせる', 15, C.muted], ['こと（論文の解釈）', 15, C.muted]]);
    TZ.note(g3, '模式図（形は論文の記述にもとづく。値は架空）');

    // ===== scene 4: ROI =====
    var g4 = S.g[3];
    T(g4, 70, 70, '検索広告の短期の ROI（論文 Table 1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var x0 = 300, zero = 330, scale = 0.06;  // px per %
    el('line', { x1: zero, x2: zero, y1: 110, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, zero, 465, '0%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var rows = [['回帰（制御なし）', 4173, C.a, '4,173%'], ['回帰（地域・日付の固定効果）', 1632, C.a, '1,632%'], ['実験を操作変数に', -63, C.b, '−63%']];
    S.b4 = rows.map(function (rw, i) {
      var y = 140 + i * 100, w = rw[1] * scale;
      T(g4, zero - 12 - (rw[1] < 0 ? 20 : 0), y + 26, rw[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: zero, y: y, width: 0, height: 40, fill: rw[2] }, g4);
      var lab = el('text', { x: rw[1] < 0 ? zero + 10 : zero + w + 8, y: y + 27, 'font-size': 17, 'font-weight': 700, fill: rw[2] }, g4);
      lab.textContent = rw[3];
      return { rect: rect, lab: lab, w: w, t0: 24.8 + i * 1.0 };
    });
    S.ci4 = T(g4, zero + 10, 402, '95% 信頼区間 −124%〜−3%', { 'font-size': 14, fill: C.b });
    S.p4 = TZ.panel(g4, PX + 20, 140, '桁が違う', C.a, [['観測データの回帰は', 15], ['ROI を桁違いに', 15], ['過大評価した', 15], null, ['実験による推定では', 15, C.b], ['短期の ROI は負', 15, C.b]]);
    TZ.note(g4, '論文の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['短期の ROI（回帰 → 実験）', '4,173% → −63%'], ['ブランド語のクリック', '99.5% が自然検索へ']],
      venue: 'ECONOMETRICA 2015', title: ['Consumer Heterogeneity and Paid Search', 'Effectiveness: A Large-Scale Field Experiment'], tsize: 26,
      sub: '消費者の異質性と検索広告の効果：大規模なフィールド実験', authors: ['Thomas Blake, Chris Nosko, Steven Tadelis'], url: 'doi.org/10.3982/ECTA12423'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k = seg(t, 2.6, 4.2);
    S.s1b.p.setAttribute('opacity', 0);
    S.s1b.o.setAttribute('height', S.s1b.sc * 99.5 * k);
    S.s1b.o.setAttribute('y', S.s1b.y0 - S.s1b.sc * 99.5 * k);
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    var k2 = seg(t, 9.4, 10.6);
    S.d2.forEach(function (d) { if (d.off) d.c.setAttribute('fill', H.mix(C.b, C.gray, k2)); });
    S.lg2.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.n2.setAttribute('opacity', seg(t, 11.4, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    var k3 = seg(t, 17.0, 18.6);
    S.c3.setAttribute('stroke-dasharray', '1200'); S.c3.setAttribute('stroke-dashoffset', 1200 * (1 - k3));
    S.l3.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.p3.setAttribute('opacity', seg(t, 19.6, 20.4));
    S.b4.forEach(function (b) {
      var e = H.ease(seg(t, b.t0, b.t0 + 0.8));
      if (b.w >= 0) { b.rect.setAttribute('x', 330); b.rect.setAttribute('width', Math.max(0, b.w * e)); }
      else { b.rect.setAttribute('x', 330 + b.w * e); b.rect.setAttribute('width', -b.w * e); }
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
    S.ci4.setAttribute('opacity', seg(t, 27.4, 28.0));
    S.p4.setAttribute('opacity', seg(t, 28.4, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
