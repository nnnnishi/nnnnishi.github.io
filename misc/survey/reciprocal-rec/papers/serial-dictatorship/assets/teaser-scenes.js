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
// teaser-scenes.js — Z. Wang, S. Li, Optimal Analysis for Bandit Learning in Matching Markets with
// Serial Dictatorship (Theoretical Computer Science, 2024; arXiv 2512.06758). Unofficial explainer.
// Scene 1: the market: arms share one ranking p1 > p2 > p3, so the higher player wins a collision (模式図).
// Scene 2: the gap between the lower bound and the best previous upper bound (coefficient of log T / Δ²,
//          drawn for N = 3, K = 10 chosen by the explainer).
// Scene 3: multi-level successive selection: p1 eliminates, p2 works around p1's arm, then p3 (模式図).
// Scene 4: sending an arm index by collisions, one bit per round (Algorithms 5 and 6; toy message).
// Scene 5: title card. The bound O(N log T/Δ² + K log T/Δ) is from the abstract (arXiv v1).
// Colours: orange = previous bounds and collisions; blue = this paper's algorithm and bound.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '腕の側の選好が全員共通（serial dictatorship）の市場では、衝突すると必ず上位のプレイヤーが勝つ。', en: '' },
    { ja: '後悔の下界と<span class="A">既存の最良の上界</span>の間には、N と K の差が残っていた。', en: '' },
    { ja: '<span class="B">多段階の逐次選択</span>：上位のプレイヤーから順に、上位が選んだ腕を除いて最良の腕を探す。', en: '' },
    { ja: '中央の割当はない。わざと<span class="A">衝突</span>させて、選んだ腕の番号を 1 ビットずつ下位に伝える。', en: '' },
    { ja: '下界に一致する後悔の上界を初めて示した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: the market =====
    var g1 = S.g[0];
    T(g1, 60, 60, 'プレイヤー（選好を学ぶ側）と腕（選好が既知の側）', { 'font-size': 15, fill: C.muted });
    var PY = [150, 270, 390], AY = [110, 190, 270, 350, 430];
    PY.forEach(function (y, i) {
      el('circle', { cx: 130, cy: y, r: 26, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g1);
      T(g1, 130, y + 6, 'p' + (i + 1), { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
    });
    AY.forEach(function (y, k) {
      el('rect', { x: 430, y: y - 22, width: 64, height: 44, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g1);
      T(g1, 462, y + 6, 'a' + (k + 1), { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
      T(g1, 506, y + 5, 'p1 ≻ p2 ≻ p3', { 'font-size': 13, fill: C.muted });
    });
    S.l1 = el('line', { x1: 156, y1: 150, x2: 430, y2: 270, stroke: C.b, 'stroke-width': 3 }, g1);
    S.l2 = el('line', { x1: 156, y1: 270, x2: 430, y2: 270, stroke: C.a, 'stroke-width': 3 }, g1);
    S.win = T(g1, 300, 196, 'マッチ', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.lose = T(g1, 300, 298, '拒否されて報酬 0', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX + 20, 130, 'serial dictatorship', C.ink, [['どの腕もプレイヤーを', 16], ['同じ順位で好む', 16], ['安定マッチングは 1 つに決まる', 16], null, ['プレイヤーは自分の報酬の', 15, C.muted], ['平均を知らず、マッチして', 15, C.muted], ['得た報酬から学ぶ', 15, C.muted]]);
    TZ.note(g1, '模式図（人数と腕の数は解説者が置いた例）');

    // ===== scene 2: the gap =====
    var g2 = S.g[1];
    T(g2, 60, 60, 'log T / Δ² の項の係数（N = 3、K = 10 の例）', { 'font-size': 15, fill: C.muted });
    var rows = [['下界（Sankararaman ら 2021）', 3, C.gray, 'N'], ['既存の最良（Kong と Li 2023）', 10, C.a, 'K'], ['本論文', 3, C.b, 'N']];
    var BX = 300, U = 30;
    S.bars2 = rows.map(function (r, k) {
      var y = 120 + k * 100;
      T(g2, BX - 14, y + 30, r[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: BX, y: y + 6, width: 0, height: 36, fill: r[2] }, g2);
      var lab = el('text', { x: BX + r[1] * U + 10, y: y + 31, 'font-size': 17, 'font-weight': 650, fill: r[2] === C.gray ? C.ink : r[2] }, g2);
      lab.textContent = r[3];
      return { rect: rect, lab: lab, w: r[1] * U, t0: 9.0 + k * 1.2 };
    });
    S.p2 = TZ.panel(g2, 120, 440, '', C.ink, [['N はプレイヤーの数、K（≥ N）は腕の数。K log T / Δ の項はどれにも共通（Kong と Li の上界では K log T / Δ² に含まれる）', 14, C.muted]]);
    TZ.note(g2, '模式図（棒の長さは係数 N と K だけを表す）');

    // ===== scene 3: multi-level successive selection =====
    var g3 = S.g[2];
    T(g3, 60, 60, '各プレイヤーの候補の腕（灰色は除去、斜線は上位が使用中）', { 'font-size': 15, fill: C.muted });
    // per player: elimination order [arm, time], final arm, blocked arms [arm, time]
    var plan = [
      { elim: [[3, 17.2], [4, 17.8], [0, 18.6], [2, 19.4]], keep: 1, block: [] },
      { elim: [[4, 20.6], [2, 21.2], [0, 21.8]], keep: 3, block: [[1, 19.8]] },
      { elim: [[4, 22.8], [0, 23.4]], keep: 2, block: [[1, 19.8], [3, 22.2]] }
    ];
    S.cells = [];
    plan.forEach(function (p, i) {
      var y = 110 + i * 110;
      T(g3, 70, y + 34, 'p' + (i + 1), { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      for (var k = 0; k < 5; k++) {
        var x = 120 + k * 86;
        var r = el('rect', { x: x, y: y, width: 70, height: 50, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g3);
        var tx = T(g3, x + 35, y + 32, 'a' + (k + 1), { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
        var x1 = el('line', { x1: x + 6, y1: y + 44, x2: x + 64, y2: y + 6, stroke: C.a, 'stroke-width': 3, opacity: 0 }, g3);
        var c = { r: r, tx: tx, x1: x1, el: null, bl: null, keep: null };
        p.elim.forEach(function (e) { if (e[0] === k) c.el = e[1]; });
        p.block.forEach(function (e) { if (e[0] === k) c.bl = e[1]; });
        if (p.keep === k) c.keep = p.elim[p.elim.length - 1][1] + 0.3;
        S.cells.push(c);
      }
    });
    S.p3 = TZ.panel(g3, PX + 20, 130, '多段階の逐次選択', C.b, [['p1 は全部の腕で', 15], ['逐次除去（または UCB）', 15], null, ['p2 は p1 の選んだ腕を', 15], ['除いて同じことをする', 15], null, ['p3 は p1 と p2 の腕を', 15], ['除いて探す', 15]]);
    TZ.note(g3, '模式図（腕の除去の順は解説者が置いた例）');

    // ===== scene 4: communication by collisions =====
    var g4 = S.g[3];
    T(g4, 60, 60, '送り手 p1 が受け手 p2 に腕の番号 5（2 進数で 101）を送る', { 'font-size': 15, fill: C.muted });
    var bits = [1, 0, 1];
    T(g4, 90, 175, '送り手 p1', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(g4, 90, 295, '受け手 p2', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    S.rounds = bits.map(function (b, j) {
      var x = 230 + j * 130, g = el('g', {}, g4);
      T(g, x + 50, 120, 'ラウンド ' + (j + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      el('rect', { x: x, y: 145, width: 100, height: 44, rx: 8, fill: b ? C.panel : '#fff', stroke: b ? C.hair : C.a, 'stroke-width': 1.6 }, g);
      T(g, x + 50, 173, b ? '引かない' : '腕 k を引く', { 'font-size': 14, 'text-anchor': 'middle', fill: b ? C.muted : C.a });
      el('rect', { x: x, y: 265, width: 100, height: 44, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, x + 50, 293, '腕 k を引く', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
      var res = T(g, x + 50, 350, b ? '衝突なし' : '衝突', { 'font-size': 15, 'font-weight': 650, 'text-anchor': 'middle', fill: b ? C.b : C.a });
      var bit = T(g, x + 50, 392, 'ビット ' + b, { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
      return { g: g, res: res, bit: bit, t0: 26.0 + j * 1.3 };
    });
    S.dec = T(g4, 360, 450, '受け手は 101 = 腕 5 を候補から外す', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, 660, 150, '', C.ink, [['腕 k は受け手ごとに', 15], ['決めておく腕', 15], null, ['1 回の送信は', 15], ['log K ラウンド', 15], null, ['選ぶ腕が変わらない', 15, C.b, 600], ['ときは通信しない', 15, C.b, 600]]);
    TZ.note(g4, '模式図（論文の Algorithm 5・6 を解説者が描いたもの）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['後悔の上界', 'O(N log T/Δ² + K log T/Δ)'], ['下界（Sankararaman ら）', 'に一致する初めての上界']],
      venue: 'THEORETICAL COMPUTER SCIENCE 2024', title: ['Optimal Analysis for Bandit Learning in', 'Matching Markets with Serial Dictatorship'], tsize: 29,
      sub: '全員が同じ順位で選ぶ市場での、マッチング市場のバンディット学習の最適な解析',
      authors: ['Zilong Wang, Shuai Li'], url: 'doi.org/10.1016/j.tcs.2024.114703'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.setAttribute('opacity', seg(t, 1.2, 1.8));
    S.l2.setAttribute('opacity', seg(t, 1.6, 2.2) * (1 - 0.6 * seg(t, 4.0, 4.6)));
    S.l2.setAttribute('stroke-dasharray', t > 4.0 ? '6 5' : 'none');
    S.win.setAttribute('opacity', seg(t, 3.0, 3.5));
    S.lose.setAttribute('opacity', seg(t, 3.6, 4.1));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.bars2.forEach(function (b) {
      b.rect.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.8));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));
    S.cells.forEach(function (c) {
      var e = c.el != null ? seg(t, c.el, c.el + 0.4) : 0;
      var b = c.bl != null ? seg(t, c.bl, c.bl + 0.4) : 0;
      var k = c.keep != null ? seg(t, c.keep, c.keep + 0.4) : 0;
      c.r.setAttribute('fill', k > 0 ? H.mix('#FFFFFF', '#1D4ED8', 0.85 * k) : H.mix('#FFFFFF', '#CBD2DC', Math.max(e, b * 0.6)));
      c.r.setAttribute('stroke', k > 0.5 ? C.b : C.ink);
      c.tx.setAttribute('opacity', 1 - 0.6 * Math.max(e, b));
      c.tx.querySelector('text').setAttribute('fill', k > 0.5 ? '#fff' : C.ink);
      c.x1.setAttribute('opacity', b);
    });
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    S.rounds.forEach(function (r) {
      r.g.setAttribute('opacity', seg(t, r.t0 - 0.6, r.t0));
      r.res.setAttribute('opacity', seg(t, r.t0 + 0.4, r.t0 + 0.8));
      r.bit.setAttribute('opacity', seg(t, r.t0 + 0.8, r.t0 + 1.2));
    });
    S.dec.setAttribute('opacity', seg(t, 30.4, 31.0));
    S.p4.setAttribute('opacity', seg(t, 30.8, 31.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 24.5 });
})();
