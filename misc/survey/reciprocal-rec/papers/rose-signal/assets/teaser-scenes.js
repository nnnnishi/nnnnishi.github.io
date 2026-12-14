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
// teaser-scenes.js — Lee & Niederle, Propose with a Rose? Signaling in Internet Dating Markets
// (Experimental Economics 2015). Unofficial explainer.
// Scene 1 is a schematic. Scenes 2-4 use numbers stated in the December 2014 manuscript
// (613 participants, 2 or 8 roses, 1,921 proposals, 295 acceptances, +3.3 / +5.4 / +7.8 / ~0 points,
// 32% / 69% unused roses).
// Colours: orange = proposals without a rose and the most desirable recipients; blue = roses and their effect.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '人気の相手に申し込みが集まると、受け手はどれが本気の申し込みなのか見分けられない。', en: '' },
    { ja: '韓国のデートのイベントで、参加者に<span class="B">バラ</span>を 2 本か 8 本、無作為に配った。申し込み 1 件にバラを 1 本添えられる。', en: '' },
    { ja: '<span class="B">バラを添えると</span>承諾の確率は 3.3 ポイント上がった。<span class="A">最も人気のある受け手</span>には効かなかった。', en: '' },
    { ja: '8 本もらった参加者はデートが多かった。それでもバラを使い切らない参加者が多かった。', en: '' },
    { ja: '数の限られた好意の信号が、混雑した双方向市場のマッチングを増やしうることを示したフィールド実験。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function rose(g, x, y, s) {
    s = s || 1;
    var r = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, g);
    el('line', { x1: 0, y1: 4, x2: 0, y2: 22, stroke: '#2F7D32', 'stroke-width': 2.2 }, r);
    el('circle', { cx: 0, cy: 0, r: 7, fill: C.b }, r);
    el('circle', { cx: 0, cy: 0, r: 3, fill: '#fff', 'fill-opacity': 0.5 }, r);
    return r;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: congestion at the popular recipient =====
    var g1 = S.g[0];
    var ys = [110, 170, 230, 290, 350, 410];
    S.l1 = ys.map(function (y, k) {
      el('circle', { cx: 110, cy: y, r: 18, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g1);
      var l = el('line', { x1: 130, y1: y, x2: 418, y2: 260, stroke: C.a, 'stroke-width': 2.2 }, g1);
      return { el: l, t0: 1.0 + k * 0.4 };
    });
    el('circle', { cx: 450, cy: 260, r: 32, fill: C.a, 'fill-opacity': 0.14, stroke: C.a, 'stroke-width': 2 }, g1);
    T(g1, 450, 266, '人気', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 110, 70, '申し込む側', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.q1 = T(g1, 450, 330, 'どれが本気？', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '混雑した市場', C.a, [['申し込みは安いので', 16], ['人気の相手に集まる', 16], null, ['受け手は断られそうな', 15, C.muted], ['相手を見送りがちになる', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: design =====
    var g2 = S.g[1];
    T(g2, 70, 80, '参加者 613 人（2008 年の 2 回のイベント）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.d2 = [];
    var row1 = el('g', {}, g2);
    T(row1, 70, 150, '全員', { 'font-size': 16, fill: C.ink });
    for (var i = 0; i < 2; i++) rose(row1, 170 + i * 26, 138);
    T(row1, 230, 150, 'バラ 2 本', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    S.d2.push({ el: row1, t0: 8.8 });
    var row2 = el('g', {}, g2);
    T(row2, 70, 210, '無作為に 20%', { 'font-size': 16, fill: C.ink });
    for (var j = 0; j < 8; j++) rose(row2, 200 + j * 26, 198);
    T(row2, 420, 210, 'バラ 8 本', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    S.d2.push({ el: row2, t0: 9.8 });
    var row3 = el('g', {}, g2);
    T(row3, 70, 290, '申し込み 5 日間：最大 10 件、1 件にバラは 1 本まで', { 'font-size': 15, fill: C.ink });
    T(row3, 70, 326, '返事 4 日間：バラの有無が見える。最大 10 件を承諾', { 'font-size': 15, fill: C.ink });
    S.d2.push({ el: row3, t0: 11.0 });
    var row4 = el('g', {}, g2);
    T(row4, 70, 400, '申し込み 1,921 件、承諾 295 件', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.d2.push({ el: row4, t0: 12.4 });
    S.p2 = TZ.panel(g2, PX, 140, 'フィールド実験', C.b, [['バラの本数を', 16], ['無作為に割り当てる', 16], null, ['返事をしない申し込みは', 15, C.muted], ['断ったものとみなす', 15, C.muted]]);
    TZ.note(g2, '設計は 2014 年 12 月付の原稿による');

    // ===== scene 3: effect by recipient desirability =====
    var g3 = S.g[2];
    T(g3, 70, 70, 'バラによる承諾確率の変化（ポイント）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 250, X1 = 700, VMAX = 10;
    function sx(v) { return X0 + v / VMAX * (X1 - X0); }
    [0, 2, 4, 6, 8, 10].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 92, y2: 420, stroke: C.hair, 'stroke-width': 1 }, g3);
      el('text', { x: sx(v), y: 444, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g3).textContent = '+' + v;
    });
    el('line', { x1: X0, x2: X0, y1: 92, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    var rows = [['全体', 3.3, '+3.3（約 20%）', C.b], ['下位 30% の受け手', 5.4, '+5.4（有意でない）', C.b], ['中位 40% の受け手', 7.8, '+7.8（約 40%）', C.b], ['上位 30% の受け手', 0.15, 'ほぼ 0', C.a]];
    S.b3 = rows.map(function (r, k) {
      var y = 110 + k * 76;
      T(g3, X0 - 12, y + 30, r[0], { 'font-size': 15, fill: r[3] === C.a ? C.a : C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 10, width: 0, height: 32, fill: r[3], 'fill-opacity': k === 0 ? 1 : 0.8 }, g3);
      var lab = el('text', { x: sx(r[1]) + 8, y: y + 32, 'font-size': 14, 'font-weight': 600, fill: r[3] }, g3);
      lab.textContent = r[2];
      return { rect: rect, lab: lab, w: sx(r[1]) - X0, t0: 16.8 + k * 0.7 };
    });
    TZ.note(g3, '原稿の回帰の結果から作図');

    // ===== scene 4: dates and use of roses =====
    var g4 = S.g[3];
    S.p4a = TZ.panel(g4, 70, 100, '8 本の参加者はデートが多い', C.b, [['自分から申し込んで成立したデートが', 16], ['2 本の参加者より多かった', 16], null, ['バラを受け取った人は承諾の総数も多く、', 15, C.muted], ['他の申し込みを押しのけただけではない', 15, C.muted]]);
    T(g4, 70, 330, 'バラを使い切らなかった参加者', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.b4 = [['男性', 32], ['女性', 69]].map(function (r, k) {
      var y = 352 + k * 50;
      T(g4, 70, y + 24, r[0], { 'font-size': 15, fill: C.ink });
      el('rect', { x: 130, y: y + 6, width: 400, height: 26, rx: 4, fill: C.panel }, g4);
      var rect = el('rect', { x: 130, y: y + 6, width: 0, height: 26, rx: 4, fill: C.a }, g4);
      var lab = el('text', { x: 130 + 4 * r[1] + 8, y: y + 25, 'font-size': 14, 'font-weight': 600, fill: C.a }, g4);
      lab.textContent = '約 ' + r[1] + '%';
      return { rect: rect, lab: lab, w: 4 * r[1], t0: 27.0 + k * 0.6 };
    });
    S.p4b = TZ.panel(g4, PX, 340, '', C.ink, [['送られたバラの約 30% は', 15], ['反応しない上位の受け手へ', 15]]);
    TZ.note(g4, '原稿の本文の数値による');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['バラによる承諾確率', '+3.3 ポイント（約 20%）'], ['中位の受け手', '+7.8 ポイント（約 40%）']],
      venue: 'EXPERIMENTAL ECONOMICS 2015', title: ['Propose with a Rose?', 'Signaling in Internet Dating Markets'], tsize: 30,
      sub: 'バラを添えて申し込む？ インターネットのデート市場での信号', authors: ['Soohyung Lee, Muriel Niederle'], url: 'doi.org/10.1007/s10683-014-9425-9'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.forEach(function (l) { l.el.setAttribute('opacity', seg(t, l.t0, l.t0 + 0.4)); });
    S.q1.setAttribute('opacity', seg(t, 3.8, 4.4));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.d2.forEach(function (d) { d.el.setAttribute('opacity', seg(t, d.t0, d.t0 + 0.6)); });
    S.p2.setAttribute('opacity', seg(t, 13.0, 13.8));
    TZ.renderBars(S.b3, t);
    S.p4a.setAttribute('opacity', seg(t, 24.6, 25.4));
    TZ.renderBars(S.b4, t);
    S.p4b.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
