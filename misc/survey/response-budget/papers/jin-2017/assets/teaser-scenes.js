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
// teaser-scenes.js — Jin, Wang, Sun, Chan, Koehler, Bayesian Methods for Media Mix Modeling with Carryover and
// Shape Effects (Google 2017). Unofficial explainer.
// Scenes 1-2 are schematics of the paper's formulas (Eqs. 2-4). Scene 3 draws the two Hill curves the paper
// gives as near-identical: (K,S,beta) = (0.5,1,0.3) and (0.95,0.748,0.393), computed from Eq. 4-5.
// Scene 4 uses Table 4 (relative bias of beta*Hill at x = 0.5, two vs sixty years of data).
// Colours: orange = what the data cannot pin down; blue = the model.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="B">アドストック</span>で、支出の効果を後の週に持ち越す。', en: '' },
    { ja: '<span class="B">Hill 関数</span>で効果を頭打ちにする。形のパラメータ S が1より大きいと S 字になる。', en: '' },
    { ja: 'パラメータが大きく違っても曲線はほとんど重なり、<span class="A">個々のパラメータは識別しにくい</span>。', en: '' },
    { ja: '2年分の週次データでは、反応の推定が事前分布に引きずられて大きく偏った。', en: '' },
    { ja: '最適なメディアミックスも大きくばらつく。推定したカーブを真値とみなす配分の危うさを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 680;
  var ox = 110, oy = 420, w = 460, h = 280;

  function axes(g, xl, yl) {
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, ox + w, oy + 28, xl, { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g, ox - 10, oy - h - 14, yl, { 'font-size': 15, fill: C.muted });
  }
  function hill(x, K, S) { return x <= 0 ? 0 : 1 / (1 + Math.pow(x / K, -S)); }
  function curve(fn, x1, ymax) { var p = []; for (var i = 0; i <= 60; i++) { var u = i / 60; p.push((ox + u * w) + ' ' + (oy - fn(u * x1) / ymax * h)); } return 'M' + p.join(' L'); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: adstock weights =====
    var g1 = S.g[0];
    T(g1, 80, 90, '週ごとの支出', { 'font-size': 15, fill: C.muted });
    var spend = [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    spend.forEach(function (v, i) { if (v) el('rect', { x: 90 + i * 42, y: 110, width: 30, height: 70, rx: 3, fill: C.ink }, g1); el('line', { x1: 86, x2: 590, y1: 180, y2: 180, stroke: C.hair }, g1); });
    T(g1, 80, 240, '効果（幾何型：出稿した週が最大）', { 'font-size': 15, fill: C.b });
    T(g1, 80, 390, '効果（遅れ型：θ 週後が最大）', { 'font-size': 15, fill: C.b });
    S.w1 = []; S.w2 = [];
    for (var i = 1; i < 12; i++) {
      var a = Math.pow(0.6, i - 1), d = Math.pow(0.6, Math.pow(i - 3, 2) / 2);
      S.w1.push({ r: el('rect', { x: 90 + i * 42, y: 330, width: 30, height: 0, rx: 3, fill: C.b }, g1), h: a * 70, base: 330, t0: 1.5 + i * 0.25 });
      S.w2.push({ r: el('rect', { x: 90 + i * 42, y: 480, width: 30, height: 0, rx: 3, fill: C.b, 'fill-opacity': 0.7 }, g1), h: d * 70, base: 480, t0: 3.0 + i * 0.25 });
    }
    el('line', { x1: 86, x2: 590, y1: 330, y2: 330, stroke: C.hair }, g1);
    el('line', { x1: 86, x2: 590, y1: 480, y2: 480, stroke: C.hair }, g1);
    S.p1 = TZ.panel(g1, PX, 150, 'アドストック', C.b, [['直近 L 週の支出の', 15], ['重み付き平均', 15], ['（論文は L = 13 週）', 15], null, ['α は残存率', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: Hill shapes =====
    var g2 = S.g[1];
    axes(g2, '支出', '効果');
    S.h2 = [[3, C.b, 'S = 3（S 字）'], [1, C.ink, 'S = 1'], [0.5, C.muted, 'S = 0.5（凹）']].map(function (c, i) {
      var g = el('g', {}, g2);
      el('path', { d: curve(function (x) { return hill(x, 0.4, c[0]); }, 1, 1), fill: 'none', stroke: c[1], 'stroke-width': 2.6 }, g);
      T(g, ox + w + 8 - 10, oy - hill(1, 0.4, c[0]) * h - 8 + i * 22 - 14, c[2], { 'font-size': 14, fill: c[1], 'text-anchor': 'end' });
      return g;
    });
    S.k2 = el('g', {}, g2);
    el('line', { x1: ox + 0.4 * w, x2: ox + 0.4 * w, y1: oy, y2: oy - 0.5 * h, stroke: C.muted, 'stroke-dasharray': '4 4' }, S.k2);
    el('line', { x1: ox, x2: ox + 0.4 * w, y1: oy - 0.5 * h, y2: oy - 0.5 * h, stroke: C.muted, 'stroke-dasharray': '4 4' }, S.k2);
    T(S.k2, ox + 0.4 * w, oy + 28, 'K（半分になる支出）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 150, 'Hill 関数', C.b, [['1 / (1 + (x/K)^(−S))', 16], null, ['S > 1：原点の近くで凸', 15, C.muted], ['→ S 字', 15, C.muted]]);
    TZ.note(g2, '模式図（論文の式4）');

    // ===== scene 3: two parameter sets, same curve =====
    var g3 = S.g[2];
    axes(g3, '支出 x（0〜1）', 'β·Hill(x)');
    var ym = 0.25;
    S.c3a = el('path', { d: curve(function (x) { return 0.3 * hill(x, 0.5, 1); }, 1, ym), fill: 'none', stroke: C.b, 'stroke-width': 5, 'stroke-opacity': 0.5 }, g3);
    S.c3b = el('path', { d: curve(function (x) { return 0.393 * hill(x, 0.95, 0.748); }, 1, ym), fill: 'none', stroke: C.a, 'stroke-width': 2.2, 'stroke-dasharray': '7 5' }, g3);
    S.l3a = T(g3, ox + 0.45 * w, oy - 60, 'K = 0.5、S = 1、β = 0.3', { 'font-size': 15, fill: C.b });
    S.l3b = T(g3, ox + 0.45 * w, oy - 34, 'K = 0.95、S = 0.748、β = 0.393', { 'font-size': 15, fill: C.a });
    S.p3 = TZ.panel(g3, PX, 150, '識別しにくい', C.a, [['曲線はよく推定できても', 15], ['K・S・β は決まらない', 15], null, ['K が支出の範囲の外だと', 15, C.muted], ['K はほぼ識別できない', 15, C.muted]]);
    TZ.note(g3, '論文の2組の値から式で計算');

    // ===== scene 4: bias, two vs sixty years (Table 4) =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'x = 0.5 での β·Hill の相対的な偏り（%。論文の Table 4）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var zx = 420, sc = 6.2;
    el('line', { x1: zx, x2: zx, y1: 110, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [-40, -20, 0, 20].forEach(function (v) {
      el('line', { x1: zx + v * sc, x2: zx + v * sc, y1: 110, y2: 420, stroke: C.hair }, g4);
      el('text', { x: zx + v * sc, y: 444, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v;
    });
    var rows = [['メディア1', -39.7, -0.2], ['メディア2', -25.6, 3.4], ['メディア3', -39.0, 10.4]];
    S.b4 = [];
    rows.forEach(function (r, i) {
      var y = 125 + i * 100;
      T(g4, 70, y + 36, r[0], { 'font-size': 15, fill: C.ink });
      [[r[1], C.a, '2年分', 0], [r[2], C.b, '60年分', 1]].forEach(function (k) {
        var yy = y + k[3] * 38, rect = el('rect', { x: zx, y: yy, width: 0, height: 30, fill: k[1] }, g4);
        var lab = el('text', { x: k[0] < 0 ? zx + 8 : zx + k[0] * sc + 8, y: yy + 21, 'font-size': 14, 'font-weight': 600, fill: k[1], 'text-anchor': 'start' }, g4);
        lab.textContent = k[2] + ' ' + (k[0] > 0 ? '+' : k[0] < 0 ? '−' : '') + Math.abs(k[0]).toFixed(1) + '%';
        S.b4.push({ rect: rect, lab: lab, v: k[0], t0: 24.6 + i * 0.7 + k[3] * 0.3 });
      });
    });
    S.p4 = TZ.panel(g4, PX + 30, 150, '事前分布の影響', C.a, [['2年分のデータでは', 15], ['事前分布が推定を偏らせる', 15], null, ['より情報のある事前分布と', 15, C.muted], ['より多くのデータを勧める', 15, C.muted]]);
    TZ.note(g4, '論文の表の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['最適なテレビの支出の事後分布', '範囲の両端に2つの山'], ['偏り（2年分 → 60年分）', '−39.7% → −0.2%']],
      venue: 'GOOGLE TECHNICAL REPORT 2017', title: ['Bayesian Methods for Media Mix Modeling', 'with Carryover and Shape Effects'], tsize: 28,
      sub: '持ち越しと形状の効果を入れたメディア・ミックス・モデリングのベイズ法', authors: ['Y. Jin, Y. Wang, Y. Sun, D. Chan, J. Koehler'], url: 'research.google/pubs/pub46001'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.w1.concat(S.w2).forEach(function (b) { var k = seg(t, b.t0, b.t0 + 0.5); b.r.setAttribute('height', b.h * k); b.r.setAttribute('y', b.base - b.h * k); });
    S.p1.setAttribute('opacity', seg(t, 6.0, 6.8));
    S.h2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 0.9, 9.4 + i * 0.9)); });
    S.k2.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.c3a.setAttribute('opacity', seg(t, 16.6, 17.4)); S.l3a.setAttribute('opacity', seg(t, 16.8, 17.4));
    S.c3b.setAttribute('opacity', seg(t, 18.4, 19.2)); S.l3b.setAttribute('opacity', seg(t, 18.6, 19.2));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.b4.forEach(function (b) {
      var k = seg(t, b.t0, b.t0 + 0.7), wv = Math.abs(b.v) * 6.2 * k;
      b.rect.setAttribute('width', wv); b.rect.setAttribute('x', b.v < 0 ? 420 - wv : 420);
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
