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
// teaser-scenes.js — Dang & Croft, Diversity by Proportionality (SIGIR 2012). Unofficial explainer.
// Scenes 1-3 are schematics (scene 2 uses the paper's "java" 90/10 example; the votes in scene 3 are made up).
// Scene 4 plots alpha-NDCG values printed in Table 2.
// Colours: orange = penalising redundancy (xQuAD); blue = proportionality (PM-2).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'これまでの多様化は、<span class="A">同じ話題の文書が重なること</span>を減点してきた。', en: '' },
    { ja: '論文は、<span class="B">話題ごとの件数が人気に比例するリスト</span>を最も多様とみなす。', en: '' },
    { ja: '順位を議席に見立て、<span class="B">商が最大の話題に1席ずつ割り当ててから</span>文書を選ぶ。', en: '' },
    { ja: '重複を減点する指標でも、<span class="B">PM-2</span> の平均は <span class="A">xQuAD</span> より高かった。', en: '' },
    { ja: '話題の人気に比例した件数を、順位ごとに保ちながらリストを作る。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 700;

  // scene 3: Sainte-Lague with made-up votes
  var V = [55, 31, 14], NM = ['A', 'B', 'C'], ST = [[0, 0, 0]], ORD = [];
  for (var k = 0; k < 10; k++) {
    var s = ST[k], q = V.map(function (v, i) { return v / (2 * s[i] + 1); });
    var b = q.indexOf(Math.max.apply(null, q)), n = s.slice(); n[b]++;
    ORD.push(b); ST.push(n);
  }
  function qt(i, r) { return V[i] / (2 * ST[r][i] + 1); }

  function tile(g, x, y, w, h, isl) {
    var o = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 6, fill: isl ? '#fff' : C.muted, stroke: C.muted, 'stroke-width': 1.8 }, o);
    T(o, x + w / 2, y + h / 2 + 6, isl ? '島' : '言', { 'font-size': 17, fill: isl ? C.muted : '#fff', 'text-anchor': 'middle' });
    return o;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: redundancy is penalised rank by rank =====
    var g1 = S.g[0];
    T(g1, 70, 56, '検索語「java」の結果を上から順に見る', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.s1 = [['言語', 0], ['言語', 1], ['島', 0], ['言語', 1], ['島', 1]].map(function (r, i) {
      var o = {}, y = 84 + i * 78;
      o.g = el('g', {}, g1);
      T(o.g, 84, y + 37, (i + 1) + '位', { 'font-size': 17, fill: C.muted });
      el('rect', { x: 140, y: y, width: 250, height: 58, rx: 10, fill: r[1] ? '#FCEBDF' : '#fff', stroke: r[1] ? C.a : C.ink, 'stroke-width': 1.8 }, o.g);
      T(o.g, 265, y + 36, r[0] + 'の文書', { 'font-size': 19, 'font-weight': 600, fill: r[1] ? C.a : C.ink, 'text-anchor': 'middle' });
      o.m = T(g1, 412, y + 36, r[1] ? '重複 → 減点' : '新しい話題', { 'font-size': 17, 'font-weight': r[1] ? 650 : 400, fill: r[1] ? C.a : C.muted });
      return o;
    });
    S.p1 = TZ.panel(g1, PX, 150, '重複と新しさ', C.a, [['上の順位と同じ話題は', 16], ['価値が低いとみなす', 16], null, ['話題の人気に件数が', 16], ['合っているかどうかは', 16], ['問わない', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: a proportional representation =====
    var g2 = S.g[1];
    T(g2, 70, 56, '「java」に関係する文書の全体', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    for (var i = 0; i < 100; i++) {
      var isl = i >= 90;
      el('rect', { x: 70 + (i % 25) * 22, y: 76 + Math.floor(i / 25) * 22, width: 15, height: 15, rx: 3, fill: isl ? '#fff' : C.muted, stroke: C.muted, 'stroke-width': 1.6 }, g2);
    }
    T(g2, 70, 192, '言語が 90%、島が 10%', { 'font-size': 17, fill: C.muted });
    S.r2 = [[5, '5件ずつ並べたリスト', C.ink], [9, '割合に合わせたリスト', C.b]].map(function (r, j) {
      var o = {}, y = 270 + j * 128;
      o.h = T(g2, 70, y - 22, r[1], { 'font-size': 18, 'font-weight': 650, fill: r[2] });
      o.t = []; for (var i = 0; i < 10; i++) o.t.push(tile(g2, 70 + i * 54, y, 46, 42, i >= r[0]));
      return o;
    });
    S.box = el('rect', { x: 60, y: 388, width: 550, height: 62, rx: 12, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g2);
    S.p2 = TZ.panel(g2, PX, 150, '比例的な代表', C.b, [['小さいリストが、文書', 16], ['全体をどれだけよく', 16], ['代表しているかを見る', 16], null, ['島の文書は', 16], ['10 件のうち1件が', 16], ['ちょうどよい', 16]]);
    TZ.note(g2, '論文の例にもとづく模式図');

    // ===== scene 3: seats =====
    var g3 = S.g[2];
    T(g3, 70, 56, '話題ごとの商 = 人気 ÷（2 × 席の数 + 1）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.q3 = NM.map(function (nm, i) {
      var y = 82 + i * 72, o = {};
      T(g3, 70, y + 33, '話題 ' + nm, { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      el('rect', { x: 150, y: y, width: 400, height: 50, rx: 6, fill: C.panel }, g3);
      o.b = el('rect', { x: 150, y: y, width: 0, height: 50, rx: 6, fill: '#9DB5F2' }, g3);
      o.n = el('text', { x: 564, y: y + 32, 'font-size': 18, 'font-weight': 650, fill: C.b }, g3);
      return o;
    });
    T(g3, 70, 342, '10 件のリスト', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.t3 = ORD.map(function (b, k) {
      var x = 70 + k * 56;
      el('rect', { x: x, y: 360, width: 48, height: 54, rx: 7, fill: '#fff', stroke: C.gray, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g3);
      T(g3, x + 24, 438, String(k + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      var o = el('g', {}, g3);
      el('rect', { x: x, y: 360, width: 48, height: 54, rx: 7, fill: C.b }, o);
      T(o, x + 24, 394, NM[b], { 'font-size': 20, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
      return o;
    });
    S.e3 = T(g3, 70, 480, 'A が 6 席、B が 3 席、C が 1 席', { 'font-size': 19, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 130, 'サンラグ方式', C.b, [['席を得ると商が下がり、', 16], ['ほかの話題に', 16], ['回りやすくなる', 16], null, ['PM-2 は、席を得た話題に', 16], ['合い、ほかの話題にも', 16], ['合う文書を選ぶ', 16]]);
    TZ.note(g3, '模式図（人気 55、31、14 は解説者が置いた値）');

    // ===== scene 4: Table 2 =====
    var g4 = S.g[3];
    T(g4, 230, 50, 'xQuAD', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(g4, 310, 50, 'PM-2', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.b4 = TZ.pairs(g4, { x0: 230, x1: 620, v0: 0, v1: 0.5, y0: 80, rowH: 94, t0: 25, dt: 0.8, ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], fmt: function (v) { return v.toFixed(1); },
      rows: [{ label: '2009 年・小話題', a: 0.3300, b: 0.3473, la: '0.3300', lb: '0.3473' }, { label: '2009 年・候補', a: 0.2995, b: 0.3200, la: '0.2995', lb: '0.3200' },
        { label: '2010 年・小話題', a: 0.4074, b: 0.4546, la: '0.4074', lb: '0.4546' }, { label: '2010 年・候補', a: 0.3582, b: 0.4374, la: '0.3582', lb: '0.4374' }] });
    S.p4 = TZ.panel(g4, PX, 130, 'α-NDCG（上位 20 件）', C.ink, [['重複を減点する指標', 16], ['（大きいほどよい）', 16], null, ['2010 年の検索語では', 16], ['差が統計的に有意、', 16], ['2009 年では有意と', 16], ['示されていない', 16]]);
    TZ.note(g4, '論文の Table 2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['多様さの考え方', '話題の人気に比例した件数'], ['選び方', '席の割り当て → 文書の選択']],
      venue: 'SIGIR 2012', title: ['Diversity by Proportionality: An Election-based', 'Approach to Search Result Diversification'], tsize: 30,
      sub: '比例性による多様化：選挙の方式にもとづく検索結果の多様化', authors: ['Van Dang, W. Bruce Croft'], url: 'doi.org/10.1145/2348283.2348296'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (o, i) {
      o.g.setAttribute('opacity', seg(t, 0.6 + i * 0.75, 1.1 + i * 0.75));
      o.m.setAttribute('opacity', seg(t, 1.0 + i * 0.75, 1.4 + i * 0.75));
    });
    S.p1.setAttribute('opacity', seg(t, 2.8, 3.5));
    S.r2.forEach(function (o, j) {
      o.h.setAttribute('opacity', seg(t, 9.4 + j * 1.8, 9.9 + j * 1.8));
      o.t.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 9.6 + j * 1.8 + i * 0.1, 9.9 + j * 1.8 + i * 0.1)); });
    });
    S.box.setAttribute('opacity', seg(t, 12.8, 13.4));
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.7));
    // scene 3: ten seats, one every 0.55 s
    var a = ORD.map(function (b, k) { return seg(t, 17.2 + k * 0.5, 17.6 + k * 0.5); });
    S.q3.forEach(function (o, i) {
      var v = qt(i, 0); for (var k = 0; k < 10; k++) v += (qt(i, k + 1) - qt(i, k)) * a[k];
      o.b.setAttribute('width', v / 55 * 400 * seg(t, 16.3, 17.0));
      o.n.textContent = v.toFixed(1);
    });
    S.t3.forEach(function (g, k) { g.setAttribute('opacity', a[k]); });
    S.e3.setAttribute('opacity', seg(t, 22.2, 22.7));
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.5));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 26.0, 26.7));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
