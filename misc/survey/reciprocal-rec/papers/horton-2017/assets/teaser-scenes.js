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
// teaser-scenes.js — Horton, The Effects of Algorithmic Labor Market Recommendations: Evidence from a
// Field Experiment (Journal of Labor Economics 2017). Unofficial explainer.
// Scenes 1-2 are schematics (labelled 模式図). Scenes 3-4 use Table 1 and Table 2 of the author's
// 2016-03-04 version.
// Colours: orange = control (no recommendations); blue = treatment (recommended workers shown).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '求人を出した雇用者は、<span class="A">応募を待つ</span>こともできるし、自分で働き手を探して<span class="B">誘う</span>こともできる。', en: '' },
    { ja: '新しい雇用者の求人 6,209 件を無作為に分け、<span class="B">処置群</span>にだけ求人を出した直後に推薦の働き手を最大 6 人示した。', en: '' },
    { ja: '求人を出してから 1 時間以内に働き手を誘った割合は、約 15% から約 21% に増えた。', en: '' },
    { ja: '技術系の求人では採用に至った割合が 21.6% から 25.9% に上がり、非技術系では差が見えなかった。', en: '' },
    { ja: '推薦が採用を増やすかを、求人単位の無作為化実験で確かめた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two routes to applicants =====
    var g1 = S.g[0];
    el('rect', { x: 60, y: 220, width: 120, height: 70, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g1);
    T(g1, 120, 250, '雇用者', { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink, 'font-weight': 600 });
    T(g1, 120, 274, '求人を出す', { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
    S.w1 = [];
    for (var i = 0; i < 5; i++) {
      var y = 110 + i * 70;
      el('circle', { cx: 470, cy: y, r: 20, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g1);
      T(g1, 470, y + 5, '働' + (i + 1), { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
      var toOrg = i < 2;
      var ln = el('line', { x1: toOrg ? 448 : 184, y1: toOrg ? y : 255, x2: toOrg ? 184 : 448, y2: toOrg ? 255 : y,
        stroke: toOrg ? C.a : C.b, 'stroke-width': 2.4, 'stroke-dasharray': toOrg ? '' : '6 5' }, g1);
      S.w1.push({ el: ln, t0: 1.0 + i * 0.5 });
    }
    T(g1, 470, 70, '働き手', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '応募の 2 つの経路', C.ink, [['自分から応募してくる', 16, C.a, 600], ['（organic な応募）', 14, C.muted], null, ['雇用者が探して誘う', 16, C.b, 600], ['（recruiting）', 14, C.muted], null, ['探す手間がかかるので、', 15], ['新しい雇用者の多くは誘わない', 15]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: experiment design =====
    var g2 = S.g[1];
    el('rect', { x: 60, y: 210, width: 150, height: 80, rx: 10, fill: C.panel }, g2);
    T(g2, 135, 245, '新しい雇用者の', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    T(g2, 135, 268, '求人 6,209 件', { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink, 'font-weight': 650 });
    S.arm2 = [];
    [[C.a, 120, '対照群', '推薦は示さない'], [C.b, 330, '処置群', '推薦の働き手を最大 6 人']].forEach(function (a, k) {
      var gg = el('g', {}, g2);
      el('line', { x1: 214, y1: 250, x2: 290, y2: a[1] + 30, stroke: a[0], 'stroke-width': 2.2 }, gg);
      el('rect', { x: 294, y: a[1], width: 250, height: 60, rx: 10, fill: '#fff', stroke: a[0], 'stroke-width': 2 }, gg);
      T(gg, 310, a[1] + 26, a[2], { 'font-size': 16, 'font-weight': 650, fill: a[0] });
      T(gg, 310, a[1] + 48, a[3], { 'font-size': 14, fill: C.ink });
      S.arm2.push({ g: gg, t0: 9.0 + k * 0.9 });
    });
    S.pop2 = el('g', {}, g2);
    el('rect', { x: 300, y: 410, width: 240, height: 56, rx: 8, fill: C.bsoft }, S.pop2);
    for (var k = 0; k < 6; k++) el('circle', { cx: 326 + k * 38, cy: 438, r: 13, fill: C.b }, S.pop2);
    T(g2, 300, 494, '求人を出した直後のポップアップ', { 'font-size': 13, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 140, '求人の単位で無作為化', C.b, [['2011 年 6 月に始めた', 15], ['oDesk の実験的な機能', 15], null, ['推薦は、技能の重なり、', 15, C.muted], ['評価や過去の稼ぎ、', 15, C.muted], ['空き具合の推測で選ぶ', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: recruiting (Table 2) =====
    var g3 = S.g[2];
    T(g3, 70, 80, '求人を出して 1 時間以内に働き手を誘った割合（論文 Table 2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars3 = TZ.pairs(g3, { x0: 260, x1: 820, v0: 0, v1: 0.3, y0: 150, rowH: 110, t0: 16.8, dt: 0.6, ticks: [0, 0.1, 0.2, 0.3],
      fmt: function (v) { return Math.round(v * 100) + '%'; },
      rows: [{ label: '全体の求人', a: 0.148, b: 0.207, la: '対照群 14.8%', lb: '処置群 20.7%' }] });
    T(g3, 70, 330, '処置の効果 +5.9 ポイント（約 40% の増加）', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    T(g3, 70, 362, '求人を出してから 1 時間より後の誘いは増えなかった', { 'font-size': 15, fill: C.ink });
    T(g3, 70, 392, '誘われた働き手が返事をする割合は、両群で変わらなかった', { 'font-size': 15, fill: C.ink });
    TZ.note(g3, '処置群の値は対照群の定数に処置の効果を足した解説者の計算');

    // ===== scene 4: hiring (Table 1) =====
    var g4 = S.g[3];
    T(g4, 70, 70, '採用に至った求人の割合（論文 Table 1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars4 = TZ.pairs(g4, { x0: 250, x1: 800, v0: 0, v1: 0.4, y0: 120, rowH: 100, t0: 24.6, dt: 0.8, ticks: [0, 0.1, 0.2, 0.3, 0.4],
      fmt: function (v) { return Math.round(v * 100) + '%'; },
      rows: [
        { label: '技術系', a: 0.216, b: 0.259, la: '21.6%', lb: '25.9%（p = 0.005）' },
        { label: '非技術系', a: 0.339, b: 0.331, la: '33.9%', lb: '33.1%（p = 0.63）' },
        { label: '全体', a: 0.276, b: 0.295, la: '27.6%', lb: '29.5%（p = 0.10）' }
      ] });
    S.l4 = T(g4, 70, 470, '応募が少ない求人ほど効果が大きい。自分から応募した人の採用は減らなかった', { 'font-size': 15, fill: C.ink });
    TZ.note(g4, '橙：対照群　青：処置群');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['誘った割合', '14.8% → 20.7%'], ['技術系の採用', '21.6% → 25.9%']],
      venue: 'JOURNAL OF LABOR ECONOMICS 2017', title: ['The Effects of Algorithmic', 'Labor Market Recommendations'], tsize: 30,
      sub: 'アルゴリズムによる労働市場の推薦の効果：フィールド実験による証拠', authors: ['John J. Horton'], url: 'doi.org/10.1086/689213'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.w1.forEach(function (w) { w.el.setAttribute('opacity', seg(t, w.t0, w.t0 + 0.5)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    S.arm2.forEach(function (a) { a.g.setAttribute('opacity', seg(t, a.t0, a.t0 + 0.6)); });
    S.pop2.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    TZ.renderBars(S.bars3, t);
    TZ.renderBars(S.bars4, t);
    S.l4.setAttribute('opacity', seg(t, 28.5, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
