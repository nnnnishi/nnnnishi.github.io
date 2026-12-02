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
// teaser-scenes.js — Chan, Perry, Challenges and Opportunities in Media Mix Modeling (Google 2017).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図); the numbers in them (156 weekly points,
// 20+ channels, 3-4 parameters per channel, 7-10 points per parameter, R^2 0.98-0.99, up to 50% difference)
// are from the text. Colours: orange = challenges; blue = opportunities.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '典型的な MMM のデータは週次の3年分で156点。チャネルは20以上あり、<span class="A">パラメータに対してデータが足りない</span>。', en: '' },
    { ja: '出稿が需要に合わせて動くと、広告の効果と需要が見分けられない（選択バイアス）。', en: '' },
    { ja: '同じくらい当てはまる5つのモデルでも、予測した売上は最大50%違い、予算の配分でも食い違った。', en: '' },
    { ja: '当てはまりがよいことは、配分の助言が信頼できることを示さない。', en: '' },
    { ja: '<span class="B">ベイズのモデル、カテゴリや地域のデータ、シミュレーション</span>などで改善を目指す。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 680;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: 156 dots vs parameters =====
    var g1 = S.g[0];
    T(g1, 80, 90, '週次の3年分 = 156 点', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.d1 = [];
    for (var i = 0; i < 156; i++) S.d1.push(el('circle', { cx: 90 + (i % 26) * 19, cy: 115 + Math.floor(i / 26) * 19, r: 6, fill: C.ink }, g1));
    T(g1, 80, 270, '20 チャネル × 持ち越しと逓減で 3〜4 個', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    S.q1 = [];
    for (var j = 0; j < 80; j++) S.q1.push(el('rect', { x: 84 + (j % 26) * 19, y: 290 + Math.floor(j / 26) * 19, width: 12, height: 12, rx: 2, fill: C.a }, g1));
    S.r1 = T(g1, 80, 400, '目安はパラメータ1つに 7〜10 点', { 'font-size': 16, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 150, 'データの少なさ', C.a, [['係数の分散が大きい', 15], ['少しのデータの違いで', 15], ['推定が大きく動く', 15], null, ['入力どうしの相関も強い', 15, C.muted]]);
    TZ.note(g1, '模式図（数は論文の本文から）');

    // ===== scene 2: selection bias =====
    var g2 = S.g[1], ox = 100, oy = 400, w = 480, h = 240;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox + w, oy + 28, '週', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    function wave(a, ph, off) { var p = []; for (var k = 0; k <= 60; k++) { var u = k / 60; p.push((ox + u * w) + ' ' + (oy - (off + a * (0.5 + 0.5 * Math.sin(u * 12 + ph))) * h)); } return 'M' + p.join(' L'); }
    S.dm2 = el('path', { d: wave(0.45, 0, 0.45), fill: 'none', stroke: C.muted, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, g2);
    S.sp2 = el('path', { d: wave(0.3, 0.15, 0.05), fill: 'none', stroke: C.a, 'stroke-width': 3 }, g2);
    S.l2a = T(g2, ox + 4, oy - 0.97 * h, '観測されない需要（季節、関心）', { 'font-size': 15, fill: C.muted });
    S.l2b = T(g2, ox + 4, oy - 0.4 * h - 4, '広告の支出（需要に合わせて出す）', { 'font-size': 15, fill: C.a });
    S.p2 = TZ.panel(g2, PX, 150, '選択バイアス', C.a, [['検索広告・リマーケティング', 15], ['季節に合わせた出稿', 15], ['テレビ → 検索の経路', 15], null, ['論文は「おそらく最大の', 15, C.muted], ['障害」と呼ぶ', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: five models =====
    var g3 = S.g[2];
    T(g3, 80, 90, '5つのもっともらしいモデル', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.m3 = ['モデル1', 'モデル2', 'モデル3（直近2年）', 'モデル4', 'モデル5（トレンド）'].map(function (m, i) {
      var g = el('g', {}, g3), y = 115 + i * 62;
      el('rect', { x: 80, y: y, width: 500, height: 48, rx: 10, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g);
      T(g, 100, y + 30, m, { 'font-size': 15, fill: C.ink });
      T(g, 330, y + 30, 'もっともらしく、よく当てはまる', { 'font-size': 15, fill: C.muted });
      return g;
    });
    S.x3 = T(g3, 80, 460, '予測した売上は最大 50% 違い、配分も一致しない', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    S.p3 = TZ.panel(g3, PX, 150, 'モデルの不確かさ', C.a, [['交差検証の MAPE', 15], ['モデル1〜4：6〜8%', 15], ['モデル5：15%', 15], null, ['R² はどれも', 15, C.muted], ['0.98 か 0.99', 15, C.muted]]);
    TZ.note(g3, '模式図（数は論文の本文から）');

    // ===== scene 4: key numbers =====
    var g4 = S.g[3];
    var cards = [['R²', '0.98〜0.99', '5つのモデルすべて'], ['予測した売上の違い', '最大 50%', 'モデルの間で'], ['予算の配分', '一致しない', 'モデル2は最大のチャネルを優先']];
    S.c4 = cards.map(function (c, i) {
      var g = el('g', {}, g4), y = 100 + i * 120;
      el('rect', { x: 80, y: y, width: 520, height: 100, rx: 12, fill: i === 2 ? '#FCEBDF' : C.panel }, g);
      T(g, 100, y + 34, c[0], { 'font-size': 15, fill: C.muted });
      T(g, 100, y + 74, c[1], { 'font-size': 28, 'font-weight': 650, fill: i === 2 ? C.a : C.ink });
      T(g, 330, y + 74, c[2], { 'font-size': 15, fill: C.ink });
      return g;
    });
    S.p4 = TZ.panel(g4, PX + 20, 150, '論文の結論', C.ink, [['当てはまりのよさは', 15], ['配分の信頼性を', 15], ['示さない', 15]]);
    TZ.note(g4, '論文の本文の値');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['課題', 'データ・相関・選択バイアス'], ['機会', 'ベイズ・地域・シミュレーション']],
      venue: 'GOOGLE TECHNICAL REPORT 2017', title: ['Challenges and Opportunities', 'in Media Mix Modeling'], tsize: 32,
      sub: 'メディア・ミックス・モデリングの課題と機会', authors: ['D. Chan, M. Perry'], url: 'research.google/pubs/pub45998'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 0.5 + i * 0.01, 0.8 + i * 0.01)); });
    S.q1.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 2.6 + i * 0.015, 2.9 + i * 0.015)); });
    S.r1.setAttribute('opacity', seg(t, 4.4, 5.0));
    S.p1.setAttribute('opacity', seg(t, 5.2, 6.0));
    S.dm2.setAttribute('opacity', seg(t, 8.8, 9.6)); S.l2a.setAttribute('opacity', seg(t, 8.8, 9.6));
    S.sp2.setAttribute('opacity', seg(t, 10.2, 11.0)); S.l2b.setAttribute('opacity', seg(t, 10.2, 11.0));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.m3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 0.5, 17.1 + i * 0.5)); });
    S.x3.setAttribute('opacity', seg(t, 19.6, 20.2));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    S.c4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.6 + i * 0.8, 25.2 + i * 0.8)); });
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
