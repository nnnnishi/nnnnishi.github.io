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
// teaser-scenes.js — Patro, Biswas, Ganguly, Gummadi, Chakraborty, FairRec: Two-Sided Fairness for
// Personalized Recommendations in Two-Sided Platforms (WWW 2020). Unofficial explainer.
// Scenes 1, 3, 4 are schematics with an explainer-chosen toy market (6 customers, 6 producers, k = 2;
// labelled 模式図). Scene 2 uses the exposure shares stated in Section 4.2 of the paper (arXiv v2).
// Colours: orange = customer-centric top-k and the exposure concentration it causes; blue = FairRec.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '顧客ごとに<span class="A">関連度の上位 k 件</span>を推薦すると、露出が一部の提供者に集まる。', en: '' },
    { ja: '実データでは、露出の少ない半分の提供者が得る露出は全体の 32%・5%・11% だった。', en: '' },
    { ja: '<span class="B">FairRec</span> は推薦を公平な分配とみなし、各提供者の枠を用意して、顧客が順番に好きなものを取る。', en: '' },
    { ja: '顧客には羨望が 1 件分までに収まること（EF1）を、提供者の多くには最大最小の取り分（MMS）を保証する。', en: '' },
    { ja: '推薦を不可分な財の公平な分配の問題に置き換え、両側の公平性を同時に保証した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 640;
  var PROD = ['A', 'B', 'C', 'D', 'E', 'F'];

  // exposure bars for 6 producers
  function expo(g, x0, y0, vals, col, label) {
    T(g, x0, y0 - 20, label, { 'font-size': 15, fill: col, 'font-weight': 600 });
    el('line', { x1: x0, x2: x0 + 6 * 46, y1: y0 + 150, y2: y0 + 150, stroke: C.ink, 'stroke-width': 1.5 }, g);
    var bars = [];
    vals.forEach(function (v, i) {
      var x = x0 + 8 + i * 46;
      var r = el('rect', { x: x, y: y0 + 150, width: 30, height: 0, fill: col }, g);
      T(g, x + 15, y0 + 172, PROD[i], { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
      var lb = el('text', { x: x + 15, y: y0 + 150 - v * 20 - 6, 'font-size': 13, 'text-anchor': 'middle', fill: col }, g);
      lb.textContent = String(v);
      bars.push({ r: r, lb: lb, h: v * 20, base: y0 + 150 });
    });
    return bars;
  }
  function growBars(bars, u) {
    bars.forEach(function (b) {
      b.r.setAttribute('height', b.h * u); b.r.setAttribute('y', b.base - b.h * u);
      b.lb.setAttribute('opacity', u > 0.95 ? 1 : 0);
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: top-k concentrates exposure =====
    var g1 = S.g[0];
    T(g1, 70, 92, '6 人の顧客の推薦（k = 2、関連度の上位）', { 'font-size': 15, fill: C.muted });
    S.rows1 = [];
    for (var u = 0; u < 6; u++) {
      var y = 120 + u * 34, row = el('g', {}, g1);
      T(row, 70, y + 20, '顧客 ' + (u + 1), { 'font-size': 15, fill: C.ink });
      ['A', 'B'].forEach(function (p, j) {
        el('rect', { x: 160 + j * 44, y: y + 2, width: 36, height: 26, rx: 5, fill: C.a, 'fill-opacity': 0.85 }, row);
        T(row, 178 + j * 44, y + 21, p, { 'font-size': 14, 'text-anchor': 'middle', fill: '#fff' });
      });
      S.rows1.push({ el: row, t0: 0.8 + u * 0.3 });
    }
    S.b1 = expo(g1, 300, 170, [6, 6, 0, 0, 0, 0], C.a, '提供者ごとの露出');
    S.p1 = TZ.panel(g1, PX + 40, 140, '顧客の側だけを見る', C.a, [['A と B だけが露出を得て、', 15], ['C〜F は推薦されない', 15], null, ['露出は提供者の収入に', 15, C.muted], ['つながる', 15, C.muted]]);
    TZ.note(g1, '模式図（全員の関連度が A ＞ B ＞ … の例）');

    // ===== scene 2: exposure share of the bottom half (paper, Section 4.2) =====
    var g2 = S.g[1];
    T(g2, 70, 70, '露出の少ない 50% の提供者が得る露出の割合（上位 k 件、k = 20）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 280, X1 = 820;
    function sx(v) { return X0 + v / 60 * (X1 - X0); }
    el('line', { x1: sx(50), x2: sx(50), y1: 100, y2: 400, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g2);
    T(g2, sx(50), 425, '全員が同じなら 50%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('line', { x1: X0, x2: X0, y1: 100, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.bars2 = [];
    [['Google Local（独自の関連度）', 32], ['Google Local（行列分解）', 5], ['Last.fm（行列分解）', 11]].forEach(function (d, i) {
      var y = 130 + i * 90;
      T(g2, X0 - 12, y + 26, d[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: X0, y: y + 6, width: 0, height: 32, fill: C.a }, g2);
      var lb = el('text', { x: sx(d[1]) + 8, y: y + 29, 'font-size': 15, 'font-weight': 600, fill: C.a }, g2);
      lb.textContent = d[1] + '%';
      S.bars2.push({ rect: r, lab: lb, w: sx(d[1]) - X0, t0: 8.8 + i * 0.6 });
    });
    TZ.note(g2, '論文 4.2 節の数値から作図');

    // ===== scene 3: greedy round robin =====
    var g3 = S.g[2];
    T(g3, 70, 92, '各提供者に ℓ = ⌊mk/n⌋ = 2 枠。顧客 1 から順に 1 件ずつ取る', { 'font-size': 15, fill: C.muted });
    T(g3, 190, 128, '1 巡目', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 250, 128, '2 巡目', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var picks = [['A', 'D'], ['A', 'D'], ['B', 'E'], ['B', 'E'], ['C', 'F'], ['C', 'F']];
    S.cells3 = [];
    for (var u3 = 0; u3 < 6; u3++) {
      var y3 = 140 + u3 * 40;
      T(g3, 70, y3 + 22, '顧客 ' + (u3 + 1), { 'font-size': 15, fill: C.ink });
      picks[u3].forEach(function (p, r) {
        var c = el('g', {}, g3);
        el('rect', { x: 172 + r * 60, y: y3 + 4, width: 36, height: 28, rx: 5, fill: C.b }, c);
        T(c, 190 + r * 60, y3 + 24, p, { 'font-size': 14, 'text-anchor': 'middle', fill: '#fff' });
        S.cells3.push({ el: c, t0: 17.0 + r * 2.6 + u3 * 0.35 });
      });
    }
    S.b3 = expo(g3, 340, 220, [2, 2, 2, 2, 2, 2], C.b, '提供者ごとの露出');
    S.p3 = TZ.panel(g3, PX + 40, 140, 'FairRec の 2 段階', C.b, [['1：各提供者の枠を ℓ 個に', 15], ['限って総当たりで配る', 15], ['2：k 件に満たない顧客に', 15], ['枠の制限なしで配り足す', 15], null, ['同じ提供者は 1 人に 1 回まで', 14, C.muted]]);
    TZ.note(g3, '模式図（m = 6、n = 6、k = 2）');

    // ===== scene 4: guarantees =====
    var g4 = S.g[3];
    var cards = [
      ['顧客の側', ['全員がちょうど k 件を受け取る', '他人の推薦から 1 件除けば', '羨ましくない（EF1）'], C.b],
      ['提供者の側', ['全員の露出が 0 より大きい', '少なくとも n − k の提供者が', '最大最小の取り分 ⌊mk/n⌋ を得る'], C.b],
      ['計算量', ['O(mnk)', '関連度の推定方法は問わない'], C.ink]
    ];
    S.c4 = cards.map(function (c, i) {
      var g = el('g', {}, g4), x = 60 + i * 290;
      el('rect', { x: x, y: 110, width: 260, height: 220, rx: 14, fill: i < 2 ? C.bsoft : C.panel }, g);
      T(g, x + 20, 150, c[0], { 'font-size': 18, 'font-weight': 650, fill: c[2] });
      c[1].forEach(function (l, j) { T(g, x + 20, 194 + j * 32, l, { 'font-size': 15, fill: C.ink }); });
      return g;
    });
    S.t4 = T(g4, 60, 390, 'k が n の β 倍以下なら、少なくとも (1 − β)n の提供者が MMS を得る（系 7.3）', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文 7 節の定理 7.2 と系 7.3 から');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['顧客の側の保証', 'EF1（羨望は 1 件まで）'], ['提供者の側の保証', 'n − k 以上が MMS']],
      venue: 'THE WEB CONFERENCE 2020', title: ['FairRec: Two-Sided Fairness for', 'Personalized Recommendations', 'in Two-Sided Platforms'], tsize: 28,
      sub: '両側の公平性を保証する個人化推薦', authors: ['Gourab K Patro, Arpita Biswas, Niloy Ganguly,', 'Krishna P. Gummadi, Abhijnan Chakraborty'], url: 'arxiv.org/abs/2002.10764'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.rows1.forEach(function (r) { r.el.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.4)); });
    growBars(S.b1, seg(t, 3.0, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    TZ.renderBars(S.bars2, t);
    S.cells3.forEach(function (c) { c.el.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.3)); });
    growBars(S.b3, seg(t, 22.2, 23.2));
    S.p3.setAttribute('opacity', seg(t, 17.6, 18.4));
    S.c4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 25.6 + i * 1.2, 26.2 + i * 1.2)); });
    S.t4.setAttribute('opacity', seg(t, 29.4, 30.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
