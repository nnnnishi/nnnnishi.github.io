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
// teaser-scenes.js — 西村直樹, 小林健, 中田和秀,
// 双方向推薦システムにおける長期的マッチング最大化に向けた代理目的関数の設計と実証 (JSAI 2026).
// Explainer by one of the authors, written from the published J-STAGE abstract only.
// Every scene is a 模式図 drawn by the explainer; no number here comes from the paper.
// Scene 1: recommending by the current matching probability only leaves unknown good jobs unexplored.
// Scene 2: the goal is the matching probability over the whole period of use.
// Scene 3: surrogate = current matching probability + weight x increment of future matching probability (toy numbers).
// Scene 4: estimation by a shape-constrained convex QP; validation by simulation and an A/B test (as the abstract states).
// Scene 5: title card.
// Colours: orange = maximising the current matching probability only; blue = the surrogate objective.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">各時点のマッチング確率だけ</span>で推薦すると、まだ知らない好条件の求人が探されない。', en: '' },
    { ja: '目標は、サービスの利用期間全体でのマッチング確率である。', en: '' },
    { ja: '<span class="B">代理目的関数</span>：各時点のマッチング確率と、将来のマッチング確率の増分の重み和。', en: '' },
    { ja: '形状制約つきの凸二次計画で推定し、シミュレーションと A/B テストで検証した。', en: '' },
    { ja: '双方向推薦の目的を、各時点のマッチングから利用期間全体のマッチングに広げる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;

  function box(g, x, y, w, h, fill, stroke, label, sub, col) {
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: fill, stroke: stroke, 'stroke-width': 1.6 }, g);
    T(g, x + w / 2, y + (sub ? h / 2 - 2 : h / 2 + 6), label, { 'font-size': 16, 'font-weight': 650, fill: col || C.ink, 'text-anchor': 'middle' });
    if (sub) T(g, x + w / 2, y + h / 2 + 22, sub, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: myopic recommendation =====
    var g1 = S.g[0];
    T(g1, 60, 70, '求職者に毎回見せる求人（各時点のマッチング確率の高い順）', { 'font-size': 15, fill: C.muted });
    el('circle', { cx: 110, cy: 270, r: 34, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, g1);
    T(g1, 110, 276, '求職者', { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
    S.seen = [0, 1, 2].map(function (k) {
      var g = el('g', {}, g1), y = 120 + k * 70;
      box(g, 220, y, 220, 50, C.panel, C.a, '似た求人 ' + (k + 1), '', C.a);
      el('line', { x1: 146, y1: 270, x2: 218, y2: y + 25, stroke: C.a, 'stroke-width': 2 }, g);
      return g;
    });
    S.unseen = el('g', {}, g1);
    box(S.unseen, 220, 350, 220, 70, '#fff', C.gray, 'まだ知らない', '好条件の求人', C.muted);
    el('line', { x1: 146, y1: 280, x2: 218, y2: 385, stroke: C.gray, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, S.unseen);
    S.p1 = TZ.panel(g1, PX, 130, '各時点の確率だけを最大化', C.a, [['いつも同じような求人が並び、', 16], ['知らない求人の探索が妨げられる', 16], null, ['活動の意欲の低下や', 15, C.muted], ['早期の離脱につながる', 15, C.muted]]);
    TZ.note(g1, '模式図（解説者による）');

    // ===== scene 2: whole period =====
    var g2 = S.g[1];
    T(g2, 60, 70, 'サービスの利用期間', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 80, y1: 240, x2: 560, y2: 240, stroke: C.ink, 'stroke-width': 2 }, g2);
    S.ticks2 = [0, 1, 2, 3, 4, 5].map(function (k) {
      var x = 100 + k * 88, g = el('g', {}, g2);
      el('circle', { cx: x, cy: 240, r: 9, fill: C.b }, g);
      T(g, x, 280, '時点 ' + (k + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });
    S.brace2 = el('g', {}, g2);
    el('path', { d: 'M100 200 L100 180 L540 180 L540 200', fill: 'none', stroke: C.b, 'stroke-width': 2.5 }, S.brace2);
    T(S.brace2, 320, 165, '期間全体でのマッチング確率を高めたい', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.one2 = el('g', {}, g2);
    el('rect', { x: 80, y: 310, width: 40, height: 40, rx: 6, fill: 'none', stroke: C.a, 'stroke-width': 2.5 }, S.one2);
    T(S.one2, 132, 336, '各時点の確率だけを見ると、この 1 点しか評価しない', { 'font-size': 15, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 140, '長期の目標', C.b, [['今すぐマッチしなくても、', 16], ['後のマッチングにつながる', 16], ['推薦を評価したい', 16]]);
    TZ.note(g2, '模式図（解説者による）');

    // ===== scene 3: surrogate scores =====
    var g3 = S.g[2];
    T(g3, 60, 70, '候補の求人の評価（重み λ = 1 とした例）', { 'font-size': 15, fill: C.muted });
    var cand = [['求人 P', 40, 5], ['求人 Q', 25, 30], ['求人 R', 30, 10]];
    var BX = 160, SC = 5.4;
    S.bars3 = cand.map(function (c, k) {
      var y = 110 + k * 92;
      T(g3, 60, y + 30, c[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      var r1 = el('rect', { x: BX, y: y + 8, width: 0, height: 34, fill: C.a, 'fill-opacity': 0.75 }, g3);
      var r2 = el('rect', { x: BX + c[1] * SC, y: y + 8, width: 0, height: 34, fill: C.b }, g3);
      var tot = el('text', { x: BX + (c[1] + c[2]) * SC + 10, y: y + 32, 'font-size': 16, 'font-weight': 650, fill: k === 1 ? C.b : C.ink }, g3);
      tot.textContent = '計 ' + (c[1] + c[2]) + (k === 1 ? '（最上位）' : '');
      return { r1: r1, r2: r2, w1: c[1] * SC, w2: c[2] * SC, tot: tot, t0: 16.8 + k * 0.6 };
    });
    S.leg3 = el('g', {}, g3);
    el('rect', { x: 160, y: 392, width: 18, height: 18, fill: C.a, 'fill-opacity': 0.75 }, S.leg3);
    T(S.leg3, 186, 406, '各時点のマッチング確率', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 160, y: 420, width: 18, height: 18, fill: C.b }, S.leg3);
    T(S.leg3, 186, 434, '将来のマッチング確率の増分 × 重み', { 'font-size': 14, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 130, '代理目的関数', C.b, [['各時点の確率だけなら P が上', 15], ['将来の増分を足すと Q が上', 15], null, ['すぐマッチしなくても、', 15, C.muted], ['後のマッチングにつながる', 15, C.muted], ['推薦が評価される', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は解説者が置いた例で、予稿の値ではない）');

    // ===== scene 4: estimation and validation =====
    var g4 = S.g[3];
    S.e4 = el('g', {}, g4);
    box(S.e4, 60, 110, 230, 80, C.panel, C.hair, 'まばらなデータ', '', C.ink);
    el('line', { x1: 292, y1: 150, x2: 336, y2: 150, stroke: C.ink, 'stroke-width': 2 }, S.e4);
    el('path', { d: 'M336 150 L326 144 L326 156 Z', fill: C.ink }, S.e4);
    box(S.e4, 340, 100, 250, 100, C.bsoft, C.b, '形状制約つきの', '凸二次計画で推定', C.b);
    S.v4 = el('g', {}, g4);
    T(S.v4, 60, 270, '検証', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    box(S.v4, 60, 290, 250, 80, '#fff', C.b, '人工データ', 'シミュレーション', C.b);
    box(S.v4, 340, 290, 250, 80, '#fff', C.b, '実サービス', 'A/B テスト', C.b);
    S.p4 = TZ.panel(g4, PX + 20, 130, '抄録に書かれていること', C.ink, [['安定に推定するため、', 15], ['形状制約を課した', 15], ['凸二次計画問題を解く', 15], null, ['制約の形と結果の数値は', 15, C.muted], ['抄録に書かれていない', 15, C.muted]]);
    TZ.note(g4, '模式図（解説者による）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['発表', 'JSAI 2026（第 40 回）'], ['検証', 'シミュレーションと A/B テスト']],
      venue: 'JSAI 2026  5H2-OS-18a-03', title: ['双方向推薦システムにおける長期的マッチング', '最大化に向けた代理目的関数の設計と実証'], tsize: 28,
      sub: '各時点のマッチング確率と将来の増分の重み和を代理目的にする',
      authors: ['西村 直樹, 小林 健, 中田 和秀'], url: 'doi.org/10.11517/pjsai.JSAI2026.0_5H2OS18a03'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.seen.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 0.8 + k * 0.5, 1.4 + k * 0.5)); });
    S.unseen.setAttribute('opacity', 0.25 + 0.75 * seg(t, 3.0, 3.6));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.ticks2.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 8.6 + k * 0.25, 9.0 + k * 0.25)); });
    S.one2.setAttribute('opacity', seg(t, 10.6, 11.2));
    S.brace2.setAttribute('opacity', seg(t, 11.8, 12.4));
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));
    S.bars3.forEach(function (b) {
      b.r1.setAttribute('width', b.w1 * seg(t, b.t0, b.t0 + 0.6));
      b.r2.setAttribute('width', b.w2 * seg(t, b.t0 + 2.4, b.t0 + 3.0));
      b.tot.setAttribute('opacity', seg(t, b.t0 + 3.0, b.t0 + 3.4));
    });
    S.leg3.setAttribute('opacity', seg(t, 16.4, 17.0));
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));
    S.e4.setAttribute('opacity', seg(t, 24.6, 25.4));
    S.v4.setAttribute('opacity', seg(t, 26.6, 27.4));
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
