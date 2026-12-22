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
// teaser-scenes.js — Y. Li, G. Cheng, X. Dai, Two-sided Competing Matching Recommendation Markets With
// Quota and Complementary Preferences Constraints (ICML 2024; arXiv 2301.10230v3). Unofficial explainer.
// Scene 1: the market of the paper's Example 1 (2 firms, 5 DS + 5 SDE, type quota 2, total quota 5).
// Scene 2: the UCB trap of Appendix C (Liu et al. 2020, Example 6); match rates 0.031 / 0.741 from Appendix C.
// Scene 3: double matching on Example 1 with the true preferences (computed by the explainer from Table 1
//          and the workers' preferences in Sec. 6.1; it matches the optimal stable matching in Sec. 6.1).
// Scene 4: why firm 1's regret turns negative (Appendix I.1): true scores from Table 1, posterior means
//          from Table 2; the gap 0.040 - 0.695 = -0.655 is stated in Appendix I.1.
// Scene 5: title card. The bound is Theorem 5.2.
// Colours: orange = unknown preferences, the UCB trap, mis-ranked matches; blue = MMTS and double matching.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '企業は種類ごとの最低人数と総定員を持つ。働き手の選好は分かっているが、<span class="A">企業の選好は分からない</span>。', en: '' },
    { ja: '誤った順位から抜け出せない <span class="A">UCB</span> に対し、事後分布から引く <span class="B">MMTS</span> は別の順位も試せる。', en: '' },
    { ja: '<span class="B">double matching</span>：種類ごとに最低人数までを DA で決め、残りの定員を種類を区別せずに埋める。', en: '' },
    { ja: '企業 2 が D5 と S3 の順位を誤ると、企業 1 は最良の安定マッチングより良い相手と組み、<span class="A">後悔が負</span>になる。', en: '' },
    { ja: '各回のマッチングは安定で、全企業のベイズ後悔は Õ(Q√(K<sub>max</sub>T)) で抑えられる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 25, 33, 40];
  var PX = 660;

  function chip(g, x, y, label, color, fill) {
    var r = el('rect', { x: x, y: y, width: 54, height: 34, rx: 8, fill: fill || '#fff', stroke: color || C.ink, 'stroke-width': 1.6 }, g);
    var t = T(g, x + 27, y + 23, label, { 'font-size': 16, 'text-anchor': 'middle', fill: color || C.ink });
    return { r: r, t: t };
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: the market =====
    var g1 = S.g[0];
    T(g1, 60, 60, '論文の例 1 の市場：企業 2 社、働き手 10 人', { 'font-size': 15, fill: C.muted });
    S.firms = [140, 320].map(function (y, i) {
      var g = el('g', {}, g1);
      el('rect', { x: 60, y: y, width: 270, height: 130, rx: 12, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g);
      T(g, 80, y + 32, '企業 p' + (i + 1), { 'font-size': 17, 'font-weight': 650, fill: C.ink });
      ['D', 'D', 'S', 'S', 'D/S'].forEach(function (s, k) {
        var x = 80 + k * 48;
        el('rect', { x: x, y: y + 50, width: 40, height: 36, rx: 6, fill: k < 4 ? C.bsoft : C.panel, stroke: k < 4 ? C.b : C.muted, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, g);
        T(g, x + 20, y + 74, s, { 'font-size': s.length > 1 ? 12 : 15, 'text-anchor': 'middle', fill: k < 4 ? C.b : C.muted });
      });
      T(g, 80, y + 114, 'D 2 人以上、S 2 人以上、合計 5 人', { 'font-size': 14, fill: C.ink });
      return g;
    });
    S.workers = [];
    ['D', 'S'].forEach(function (s, c) {
      for (var j = 0; j < 5; j++) {
        var cx = 430 + c * 100, cy = 150 + j * 70;
        var g = el('g', {}, g1);
        el('circle', { cx: cx, cy: cy, r: 24, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
        T(g, cx, cy + 6, s + (j + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
        S.workers.push({ g: g, t0: 1.0 + (c * 5 + j) * 0.12 });
      }
    });
    S.q1 = T(g1, 372, 215, '?', { 'font-size': 30, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.q2 = T(g1, 372, 395, '?', { 'font-size': 30, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '定員と未知の選好', C.ink, [['種類ごとの最低人数と', 16], ['総定員を持つ', 16], null, ['働き手 → 企業の選好：既知', 15], ['企業 → 働き手の選好：未知', 15, C.a, 600], ['マッチしたときの報酬から学ぶ', 15, C.muted]]);
    TZ.note(g1, 'D：データサイエンティスト、S：ソフトウェア開発者（論文の例 1 の設定）');

    // ===== scene 2: the UCB trap =====
    var g2 = S.g[1];
    T(g2, 60, 60, 'Liu ら（2020）の Example 6：企業 3 社・働き手 3 人・定員 1', { 'font-size': 15, fill: C.muted });
    T(g2, 60, 106, 'p3 から見た真のスコア', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var X0 = 200, SC = 400;
    S.sc2 = [['a3', 0.65], ['a1', 0.60]].map(function (r, k) {
      var y = 126 + k * 44;
      T(g2, X0 - 12, y + 22, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y, width: 0, height: 30, fill: C.gray }, g2);
      var lab = T(g2, X0 + r[1] * SC + 8, y + 22, r[1].toFixed(2), { 'font-size': 15, 'font-weight': 600, fill: C.ink });
      return { rect: rect, lab: lab, w: r[1] * SC, t0: 8.6 + k * 0.4 };
    });
    S.chain = el('g', {}, g2);
    T(S.chain, 60, 256, '差が小さいので p3 が a1 ≻ a3 と誤る → p3 は a1 と組まない', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    T(S.chain, 60, 284, '→ UCB では a1 の上側信頼限界が縮まらず、誤った順位が続く', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    T(g2, 60, 346, '最適なマッチングと一致した回の割合', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    S.mr = [['UCB', 0.031, C.a], ['MMTS', 0.741, C.b]].map(function (r, k) {
      var y = 366 + k * 52;
      T(g2, X0 - 12, y + 25, r[0], { 'font-size': 16, fill: r[2], 'text-anchor': 'end', 'font-weight': 650 });
      var rect = el('rect', { x: X0, y: y, width: 0, height: 36, fill: r[2] }, g2);
      var lab = T(g2, X0 + r[1] * SC + 8, y + 25, r[1].toFixed(3), { 'font-size': 17, 'font-weight': 650, fill: r[2] });
      return { rect: rect, lab: lab, w: r[1] * SC, t0: 12.0 + k * 0.9 };
    });
    S.p2 = TZ.panel(g2, PX, 150, '', C.ink, [['UCB：p1 と p2 の', 15, C.a, 600], ['後悔が線形に増える', 15, C.a, 600], null, ['MMTS：事後分布から', 15, C.b, 600], ['引くので、推定の順位が', 15, C.b, 600], ['回ごとに変わる', 15, C.b, 600]]);
    TZ.note(g2, '付録 C の数値（100 回の試行の平均）');

    // ===== scene 3: double matching =====
    var g3 = S.g[2];
    S.h31 = T(g3, 60, 70, '① 1 回目：種類ごとの DA（最低人数 2）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [['p1', ['D4', 'D2'], ['S1', 'S5']], ['p2', ['D3', 'D1'], ['S4', 'S2']]];
    S.first = rows.map(function (r, i) {
      var g = el('g', {}, g3), y = 96 + i * 54;
      T(g, 80, y + 24, r[0], { 'font-size': 17, 'font-weight': 650, fill: C.ink });
      r[1].concat(r[2]).forEach(function (w, k) { chip(g, 130 + k * 64 + (k > 1 ? 30 : 0), y, w, C.b, C.bsoft); });
      return g;
    });
    S.h32 = T(g3, 60, 242, '② 残りの定員は各 1。③ 2 回目は種類を区別しない DA', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var F2 = [[150, 300], [150, 420]], W2 = [[420, 300], [420, 420]];
    S.f2 = F2.map(function (p, i) {
      var g = el('g', {}, g3);
      el('circle', { cx: p[0], cy: p[1], r: 26, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g);
      T(g, p[0], p[1] + 6, 'p' + (i + 1), { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink });
      return g;
    });
    S.w2 = W2.map(function (p, i) {
      var g = el('g', {}, g3);
      chip(g, p[0] - 27, p[1] - 17, ['D5', 'S3'][i]);
      return g;
    });
    S.e11 = el('line', { x1: 178, y1: 300, x2: 390, y2: 300, stroke: C.a, 'stroke-width': 3 }, g3);
    S.x11 = T(g3, 284, 290, '断られる', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.e21 = el('line', { x1: 176, y1: 410, x2: 392, y2: 312, stroke: C.b, 'stroke-width': 3 }, g3);
    S.e12 = el('line', { x1: 176, y1: 310, x2: 392, y2: 410, stroke: C.b, 'stroke-width': 3 }, g3);
    S.why = T(g3, 462, 296, 'D5 は p2 を好む', { 'font-size': 15, fill: C.a });
    S.why2 = T(g3, 462, 318, '（両社とも D5 ≻ S3）', { 'font-size': 14, fill: C.muted });
    S.res3 = T(g3, 60, 492, '結果は企業にとって最良の安定マッチングと一致する', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 130, 'double matching', C.b, [['① 種類ごとに DA', 15], ['（最低人数まで）', 15, C.muted], null, ['② 残りの定員を求める', 15], null, ['③ 種類を区別せず DA', 15], ['（1 回目に申し込んだ', 15, C.muted], ['働き手は除く）', 15, C.muted]]);
    TZ.note(g3, '真の選好で解説者が計算した例 1 の模式図');

    // ===== scene 4: negative regret =====
    var g4 = S.g[3];
    T(g4, 60, 60, '例 1 の 2 回目：両社とも D5 と S3 を比べる', { 'font-size': 15, fill: C.muted });
    var B4 = 230, SC4 = 420;
    var data = [['企業 1 から見た D5', 0.695, 0.682], ['企業 1 から見た S3', 0.040, 0.041], ['企業 2 から見た D5', 0.218, 0.210], ['企業 2 から見た S3', 0.131, 0.124]];
    S.bars4 = [];
    data.forEach(function (r, k) {
      var y = 90 + k * 64 + (k > 1 ? 14 : 0);
      T(g4, B4 - 12, y + 30, r[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [[r[1], C.gray, C.ink, 0], [r[2], C.b, C.b, 1]].forEach(function (b) {
        var rect = el('rect', { x: B4, y: y + b[3] * 24, width: 0, height: 20, fill: b[1] }, g4);
        var lab = T(g4, B4 + b[0] * SC4 + 8, y + b[3] * 24 + 16, b[0].toFixed(3), { 'font-size': 14, 'font-weight': 600, fill: b[2] });
        S.bars4.push({ rect: rect, lab: lab, w: b[0] * SC4, t0: 25.6 + k * 0.5 + b[3] * 0.2 });
      });
    });
    S.box4 = el('rect', { x: 50, y: 230, width: 560, height: 124, rx: 10, fill: 'none', stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g4);
    S.box4t = T(g4, 600, 376, '値が近く、事後分布が重なる → 企業 2 は S3 を上に置くことがある', { 'font-size': 15, fill: C.a, 'font-weight': 600, 'text-anchor': 'end' });
    S.res4 = el('g', {}, g4);
    T(S.res4, 60, 430, '企業 2 が S3、企業 1 が D5 と組むと、企業 1 の瞬間の後悔は', { 'font-size': 16, fill: C.ink });
    T(S.res4, 60, 466, '0.040 − 0.695 = −0.655（負の後悔）', { 'font-size': 20, 'font-weight': 700, fill: C.a });
    S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 130, width: 22, height: 14, fill: C.gray }, S.p4);
    T(S.p4, PX + 32, 143, '真のスコア（表1）', { 'font-size': 15, fill: C.ink });
    el('rect', { x: PX, y: 164, width: 22, height: 14, fill: C.b }, S.p4);
    T(S.p4, PX + 32, 177, '推定（事後平均）', { 'font-size': 15, fill: C.ink });
    TZ.panel(S.p4, PX, 224, '', C.ink, [['最良の安定マッチングでは', 15], ['企業 1 が S3、企業 2 が D5', 15], null, ['企業 2 の誤りで', 15, C.a, 600], ['企業 1 が得をする', 15, C.a, 600]]);
    TZ.note(g4, '論文の Table 1・Table 2 と付録 I.1 の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['全企業のベイズ後悔', 'Õ(Q√(K<tspan baseline-shift="sub" font-size="12">max</tspan>T))'], ['各回のマッチング', '安定（定理 5.1）']],
      venue: 'ICML 2024', title: ['Two-sided Competing Matching Recommendation', 'Markets With Quota and Complementary', 'Preferences Constraints'], tsize: 27,
      sub: '定員と補完的な選好の制約がある、双方向の競合するマッチング推薦市場',
      authors: ['Yuantong Li, Guang Cheng, Xiaowu Dai（UCLA）'], url: 'proceedings.mlr.press/v235/li24n.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.firms.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.4 + i * 0.4, 1.0 + i * 0.4)); });
    S.workers.forEach(function (w) { w.g.setAttribute('opacity', seg(t, w.t0, w.t0 + 0.4)); });
    S.q1.setAttribute('opacity', seg(t, 3.2, 3.7));
    S.q2.setAttribute('opacity', seg(t, 3.5, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    // scene 2
    S.sc2.concat(S.mr).forEach(function (b) {
      b.rect.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.8));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.6, b.t0 + 1.0));
    });
    S.chain.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.p2.setAttribute('opacity', seg(t, 13.6, 14.4));
    // scene 3
    S.first.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.8 + i * 0.6, 17.4 + i * 0.6)); });
    S.h32.setAttribute('opacity', seg(t, 18.8, 19.4));
    S.f2.concat(S.w2).forEach(function (g) { g.setAttribute('opacity', seg(t, 19.2, 19.8)); });
    S.e11.setAttribute('opacity', seg(t, 20.2, 20.6) * (1 - 0.6 * seg(t, 21.4, 21.8)));
    S.e11.setAttribute('stroke-dasharray', t > 21.4 ? '6 5' : 'none');
    S.e21.setAttribute('opacity', seg(t, 20.6, 21.0));
    S.x11.setAttribute('opacity', seg(t, 21.2, 21.6));
    S.why.setAttribute('opacity', seg(t, 21.2, 21.6));
    S.why2.setAttribute('opacity', seg(t, 21.4, 21.8));
    S.e12.setAttribute('opacity', seg(t, 22.2, 22.6));
    S.res3.setAttribute('opacity', seg(t, 23.0, 23.5));
    S.p3.setAttribute('opacity', seg(t, 17.2, 18.0));
    // scene 4
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.7));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.box4.setAttribute('opacity', seg(t, 28.0, 28.5));
    S.box4t.setAttribute('opacity', seg(t, 28.3, 28.8));
    S.res4.setAttribute('opacity', seg(t, 29.6, 30.2));
    S.p4.setAttribute('opacity', seg(t, 26.0, 26.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30.5 });
})();
