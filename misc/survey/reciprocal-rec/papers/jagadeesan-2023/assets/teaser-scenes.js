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
// teaser-scenes.js — M. Jagadeesan, A. Wei, Y. Wang, M. I. Jordan, J. Steinhardt,
// Learning Equilibria in Matching Markets from Bandit Feedback (NeurIPS 2021 / J. ACM 2023). Unofficial explainer.
// Scenes 1-2 redraw the paper's running example (one customer C, providers P and Q; utilities and intervals as in
// the text of Sections 2 and 4, arXiv v2) in the explainer's own drawing. Scene 3 is a schematic.
// Scene 4 lists the regret bounds of Theorems 5.1-5.3 and Lemma 5.5 (no numbers are read from figures).
// Colours: orange = unstable outcome / utility difference; blue = Subset Instability and MatchUCB.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '客 C と提供者 P、Q の市場。C と P が組み、C が P に 5〜7 を払えば、誰も組み直す得がない<span class="B">安定な結果</span>になる。', en: '' },
    { ja: '効用が区間でしか分からないと、上端を信じて C と Q を組ませてしまう。この<span class="A">不安定さ</span>を部分集合ごとの損で測る。', en: '' },
    { ja: '<span class="B">MatchUCB</span> は信頼区間の上端でマッチング（主問題）と移転（双対問題）を毎回解き直す。', en: '' },
    { ja: '累積の不安定さは、構造がなければ市場の大きさの 1.5 乗で増え、型や線形の構造があれば大きな市場でも抑えられる。', en: '' },
    { ja: '移転のあるマッチング市場で、選好を学びながら安定な結果に近づく方法を示した理論の研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // C on the left, P (top) and Q (bottom) on the right
  function market(g, labels) {
    var pos = { C: [140, 260], P: [460, 160], Q: [460, 360] };
    var lines = {};
    [['P', labels.P], ['Q', labels.Q]].forEach(function (k) {
      var p = pos[k[0]];
      lines[k[0]] = el('line', { x1: 168, y1: 260, x2: p[0] - 28, y2: p[1], stroke: C.gray, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      var mx = (168 + p[0] - 28) / 2, my = (260 + p[1]) / 2;
      T(g, mx - 30, my + (k[0] === 'P' ? -48 : 34), k[1][0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      T(g, mx - 10, my + (k[0] === 'P' ? -28 : 54), k[1][1], { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    Object.keys(pos).forEach(function (k) {
      var p = pos[k];
      el('circle', { cx: p[0], cy: p[1], r: 26, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g);
      T(g, p[0], p[1] + 7, k, { 'font-size': 20, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
    });
    T(g, 140, 316, '客', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 460, 110, '提供者', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    return lines;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: the stable outcome with true utilities =====
    var g1 = S.g[0];
    S.m1 = market(g1, { P: ['C にとって 9', 'P にとって −5'], Q: ['C にとって 12', 'Q にとって −10'] });
    S.pay1 = T(g1, 340, 250, 'C が P に 6 を払う', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '真の効用での安定な結果', C.b, [['C と Q の組は 12 − 10 = 2、', 15], ['C と P の組は 9 − 5 = 4。', 15], ['総効用の大きい C と P が組む', 15], null, ['払う額が 5〜7 なら', 15, C.muted], ['誰も組み直したくならない', 15, C.muted]]);
    TZ.note(g1, '論文の例（2.1 節）を解説者が描き直した図');

    // ===== scene 2: uncertainty and Subset Instability =====
    var g2 = S.g[1];
    S.m2 = market(g2, { P: ['9 ± 1', '−7 ± 3'], Q: ['12 ± 4', '−10 ± 1'] });
    S.p2 = TZ.panel(g2, PX, 110, '上端を信じると C と Q が組む', C.a, [['C は Q に 11 を払う（C の正味 1）', 15], null, ['部分集合 {C, P} だけで組めば 4、', 15], ['今の結果では 1 + 0 = 1', 15], null]);
    S.si2 = T(g2, PX, 330, 'Subset Instability = 4 − 1 = 3', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    S.ud2 = T(g2, PX, 366, '総効用の差は 4 − 2 = 2（移転を見ない）', { 'font-size': 15, fill: C.a });
    S.sub2 = T(g2, PX, 410, '3 は、安定にするのに要る補助金の最小額', { 'font-size': 15, fill: C.ink });
    TZ.note(g2, '論文の例（4 章）。区間は論文の値');

    // ===== scene 3: MatchUCB loop =====
    var g3 = S.g[2];
    var boxes = [['信頼区間の上端', 'を効用とみなす'], ['主問題：総効用', '最大のマッチング'], ['双対問題：価格 p', 'から移転を決める'], ['組んだ相手との', '効用を観測、更新']];
    S.box3 = boxes.map(function (b, i) {
      var x = 70 + (i % 2) * 280, y = 110 + Math.floor(i / 2) * 170;
      var gg = el('g', {}, g3);
      el('rect', { x: x, y: y, width: 230, height: 96, rx: 12, fill: i === 3 ? '#fff' : C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, gg);
      T(gg, x + 115, y + 42, b[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      T(gg, x + 115, y + 68, b[1], { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      return gg;
    });
    S.arr3 = [[300, 158, 350, 158], [465, 206, 465, 280], [350, 328, 300, 328], [185, 280, 185, 206]].map(function (a) {
      return el('line', { x1: a[0], y1: a[1], x2: a[2], y2: a[3], stroke: C.b, 'stroke-width': 2.4, 'marker-end': 'url(#jgArr)' }, g3);
    });
    var defs = el('defs', {}, g3), mk = el('marker', { id: 'jgArr', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
    el('path', { d: 'M0,0 L10,5 L0,10 z', fill: C.b }, mk);
    S.p3 = TZ.panel(g3, PX, 140, '鍵の補題（補題 5.4）', C.b, [['選んだ結果の不安定さは', 15], ['組まれた組の', 15], ['信頼区間の幅の和以下', 15], null, ['ふつうの UCB と同じ解析で', 15, C.muted], ['後悔を抑えられる', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: regret bounds =====
    var g4 = S.g[3];
    T(g4, 70, 70, '累積の不安定さ（後悔）の上界　N：参加者数、n：1 回に来る人数、T：回数', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [['構造のない選好', 'Õ(N √(nT))', '下界と一致（n = N のとき N の 1.5 乗）', C.a], ['型のある選好（型の数 |C|）', 'Õ(|C| √(nT))', '全体の人数 N にほぼよらない', C.b], ['分離可能な線形の選好（次元 d）', 'Õ(d √(NnT))', 'n = N なら N に比例', C.b]];
    S.rows4 = rows.map(function (r, i) {
      var y = 120 + i * 120, gg = el('g', {}, g4);
      el('rect', { x: 70, y: y, width: 820, height: 96, rx: 12, fill: '#fff', stroke: r[3], 'stroke-width': 1.8 }, gg);
      T(gg, 96, y + 40, r[0], { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      T(gg, 96, y + 72, r[2], { 'font-size': 15, fill: C.muted });
      T(gg, 860, y + 58, r[1], { 'font-size': 26, 'font-weight': 650, fill: r[3], 'text-anchor': 'end' });
      return gg;
    });
    TZ.note(g4, '論文の定理 5.1〜5.3 と補題 5.5（対数の因子を省略）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['構造なしの後悔', 'Õ(N √(nT))'], ['型ありの後悔', 'Õ(|C| √(nT))']],
      venue: 'NeurIPS 2021 / JOURNAL OF THE ACM 2023', title: ['Learning Equilibria in Matching', 'Markets from Bandit Feedback'], tsize: 30,
      sub: 'バンディットのフィードバックからマッチング市場の均衡を学ぶ', authors: ['Meena Jagadeesan, Alexander Wei, Yixin Wang,', 'Michael I. Jordan, Jacob Steinhardt'], url: 'arxiv.org/abs/2108.08843'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k1 = seg(t, 2.0, 3.0);
    S.m1.P.setAttribute('stroke', H.mix(C.gray, C.b, k1));
    S.m1.P.setAttribute('stroke-width', 3 + 2 * k1);
    S.pay1.setAttribute('opacity', seg(t, 3.0, 3.6));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    var k2 = seg(t, 9.6, 10.6);
    S.m2.Q.setAttribute('stroke', H.mix(C.gray, C.a, k2));
    S.m2.Q.setAttribute('stroke-width', 3 + 2 * k2);
    S.p2.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.si2.setAttribute('opacity', seg(t, 12.0, 12.6));
    S.ud2.setAttribute('opacity', seg(t, 12.8, 13.4));
    S.sub2.setAttribute('opacity', seg(t, 13.6, 14.2));
    S.box3.forEach(function (b, i) { b.setAttribute('opacity', seg(t, 16.6 + i * 0.9, 17.1 + i * 0.9)); });
    S.arr3.forEach(function (a, i) { a.setAttribute('opacity', seg(t, 17.1 + i * 0.9, 17.5 + i * 0.9)); });
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.rows4.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 24.8 + i * 1.6, 25.4 + i * 1.6)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
