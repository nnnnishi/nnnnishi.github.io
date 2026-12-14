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
// teaser-scenes.js — Geyik, Ambler, Kenthapadi, Fairness-Aware Ranking in Search & Recommendation Systems with
// Application to LinkedIn Talent Search (KDD 2019). Unofficial explainer.
// Scenes 1 and 3 are schematics with explainer-chosen toy candidates (labelled 模式図). Scene 2 uses the worked example
// in Section 2.2.1 of the paper (arXiv v3); scene 4 uses Table 3 (online A/B test).
// Colours: orange = vanilla ranking by model score; blue = fairness-aware re-ranking.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'モデルのスコアの<span class="A">高い順にそのまま並べる</span>と、上位の属性の割合が目標の割合からずれることがある。', en: '' },
    { ja: 'ずれは、上位 k 人の割合と目標の割合の比の対数（Skew）で測る。', en: '' },
    { ja: '<span class="B">DetGreedy</span> は、下限を下回りそうな属性から、スコアの高い候補者を 1 人ずつ取り出して並べる。', en: '' },
    { ja: 'LinkedIn Recruiter の A/B テストでは、目標を満たす検索が 33% から 95% に増え、事業の指標は変わらなかった。', en: '' },
    { ja: '求職者の側の集団の公平性を、学習済みのランキングの後処理で本番に入れた研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // a candidate chip: attribute 0 (dark) or 1 (light), with a score
  function chip(g, x, y, att, score) {
    var c = el('g', {}, g);
    el('rect', { x: x, y: y, width: 48, height: 40, rx: 6, fill: att ? '#fff' : C.ink, stroke: C.ink, 'stroke-width': 1.5 }, c);
    T(c, x + 24, y + 26, score, { 'font-size': 14, 'font-weight': 600, fill: att ? C.ink : '#fff', 'text-anchor': 'middle' });
    return c;
  }

  // candidates by score: [att, score]
  var CANDS = [[0, '.98'], [0, '.95'], [0, '.93'], [1, '.91'], [0, '.90'], [0, '.88'], [1, '.85'], [0, '.84'], [1, '.80'], [1, '.78']];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: vanilla ranking =====
    var g1 = S.g[0];
    T(g1, 60, 110, 'スコア順の上位 10 人（数字はモデルのスコア）', { 'font-size': 15, fill: C.muted });
    S.c1 = CANDS.map(function (c, i) { return chip(g1, 60 + i * 54, 130, c[0], c[1]); });
    T(g1, 60, 210, '1', { 'font-size': 13, fill: C.muted }); T(g1, 546, 210, '10 位', { 'font-size': 13, fill: C.muted });
    S.r1 = el('g', {}, g1);
    T(S.r1, 60, 270, '上位 5 人の属性 B：1 人（20%）', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(S.r1, 60, 302, '条件に合う候補者全体の属性 B：40%（目標）', { 'font-size': 16, fill: C.ink });
    el('rect', { x: 60, y: 330, width: 14, height: 14, fill: C.ink }, g1); T(g1, 82, 343, '属性 A', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 160, y: 330, width: 14, height: 14, fill: '#fff', stroke: C.ink }, g1); T(g1, 182, 343, '属性 B', { 'font-size': 14, fill: C.ink });
    S.p1 = TZ.panel(g1, 680, 150, 'スコア順', C.a, [['学習データの偏りが', 16], ['上位の顔ぶれに出る', 16], null, ['人を並べる検索では', 15, C.muted], ['機会の偏りになる', 15, C.muted]]);
    TZ.note(g1, '模式図（候補者とスコアは解説者が置いた例）');

    // ===== scene 2: skew example =====
    var g2 = S.g[1];
    T(g2, 70, 90, '論文の例：条件に合う候補者は男性 3.2 万人、女性 4.8 万人', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    function bar(y, label, p, color, t0) {
      T(g2, 230, y + 26, label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: 245, y: y + 6, width: 500, height: 28, fill: C.panel }, g2);
      var r = el('rect', { x: 245, y: y + 6, width: 0, height: 28, fill: color }, g2);
      var lab = el('text', { x: 245 + 500 * p + 8, y: y + 26, 'font-size': 15, 'font-weight': 600, fill: color }, g2);
      lab.textContent = '男性 ' + Math.round(p * 100) + '%';
      return { rect: r, lab: lab, w: 500 * p, t0: t0 };
    }
    S.b2 = [bar(120, '目標（全体の割合）', 0.4, C.ink, 8.6), bar(180, '上位 100 人', 0.2, C.a, 9.4)];
    S.f2 = T(g2, 70, 300, 'Skew_male@100 = ln(0.2 / 0.4) = ln 0.5 ≈ −0.69', { 'font-size': 20, 'font-weight': 650, fill: C.a });
    S.f2b = T(g2, 70, 340, '負なら目標より少なく、正なら多く表示されている。0 が目標どおり', { 'font-size': 15, fill: C.ink });
    S.f2c = T(g2, 70, 372, 'MinSkew@k：属性の中で最も小さい Skew（最も不利な属性）', { 'font-size': 15, fill: C.ink });
    S.f2d = T(g2, 70, 420, '論文の本文はこの値を約 −0.3 と書くが、自然対数なら −0.69（解説者の計算）', { 'font-size': 14, fill: C.muted });
    TZ.note(g2, '論文 2.2.1 節の例から作図');

    // ===== scene 3: DetGreedy =====
    var g3 = S.g[2];
    T(g3, 60, 80, '属性ごとのスコア順の列から、上から 1 人ずつ決める（目標は A 60%、B 40%）', { 'font-size': 15, fill: C.muted });
    var A = CANDS.filter(function (c) { return !c[0]; }), B = CANDS.filter(function (c) { return c[0]; });
    T(g3, 60, 130, '属性 A', { 'font-size': 14, fill: C.ink }); T(g3, 60, 190, '属性 B', { 'font-size': 14, fill: C.ink });
    // greedy order with p_B = 0.4: compute
    var pB = 0.4, pA = 0.6, ia = 0, ib = 0, order = [];
    for (var k = 1; k <= 10; k++) {
      var minA = Math.floor(pA * k), minB = Math.floor(pB * k), maxA = Math.ceil(pA * k), maxB = Math.ceil(pB * k);
      var below = [];
      if (ia < minA && ia < A.length) below.push('A'); if (ib < minB && ib < B.length) below.push('B');
      if (!below.length) { if (ia < maxA && ia < A.length) below.push('A'); if (ib < maxB && ib < B.length) below.push('B'); }
      var pick = below.length === 2 ? (parseFloat(A[ia][1]) >= parseFloat(B[ib][1]) ? 'A' : 'B') : below[0];
      if (pick === 'A') { order.push(['A', ia, A[ia]]); ia++; } else { order.push(['B', ib, B[ib]]); ib++; }
    }
    S.q3 = { A: A.map(function (c, i) { return chip(g3, 130 + i * 54, 104, 0, c[1]); }), B: B.map(function (c, i) { return chip(g3, 130 + i * 54, 164, 1, c[1]); }) };
    T(g3, 60, 262, '並べ替えた上位 10 人', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    S.o3 = order.map(function (o, i) {
      var c = chip(g3, 60 + i * 54, 280, o[0] === 'B' ? 1 : 0, o[2][1]);
      return { el: c, src: S.q3[o[0]][o[1]], t0: 17.0 + i * 0.45 };
    });
    T(g3, 60, 360, '1', { 'font-size': 13, fill: C.muted }); T(g3, 546, 360, '10 位', { 'font-size': 13, fill: C.muted });
    S.f3 = T(g3, 60, 410, 'どの k でも、各属性の人数 ≥ ⌊目標の割合 × k⌋ を守る', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.f3b = T(g3, 60, 442, 'なければ、上限 ⌈目標の割合 × k⌉ に達していない属性の中でスコアが最も高い人を取る', { 'font-size': 15, fill: C.ink });
    S.p3 = TZ.panel(g3, 680, 130, 'DetGreedy', C.b, [['属性値が 3 つ以下なら', 15], ['下限を必ず守れる', 15], null, ['4 つ以上なら', 15, C.muted], ['DetConstSort を使う', 15, C.muted]]);
    TZ.note(g3, '模式図（候補者は場面 1 と同じ）');

    // ===== scene 4: Table 3 =====
    var g4 = S.g[3];
    T(g4, 60, 70, 'LinkedIn Recruiter の A/B テスト（2018 年の 3 週間、論文 Table 3）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g4, 60, 120, '目標の割合を満たす検索', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b4 = [];
    [['スコア順', 33, C.a], ['並べ替え', 95, C.b]].forEach(function (d, k) {
      var y = 140 + k * 44;
      T(g4, 200, y + 22, d[0], { 'font-size': 15, fill: d[2], 'text-anchor': 'end' });
      var r = el('rect', { x: 215, y: y + 4, width: 0, height: 28, fill: d[2] }, g4);
      var lab = el('text', { x: 215 + 5.2 * d[1] + 8, y: y + 24, 'font-size': 15, 'font-weight': 600, fill: d[2] }, g4);
      lab.textContent = d[1] + '%';
      S.b4.push({ rect: r, lab: lab, w: 5.2 * d[1], t0: 24.6 + k * 0.5 });
    });
    T(g4, 60, 270, 'MinSkew@100 の平均（0 が目標どおり）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var Z = 740;
    el('line', { x1: Z, x2: Z, y1: 284, y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [['スコア順', -0.259, C.a], ['並べ替え', -0.011, C.b]].forEach(function (d, k) {
      var y = 290 + k * 44, w = -d[1] * 1600;
      T(g4, 200, y + 22, d[0], { 'font-size': 15, fill: d[2], 'text-anchor': 'end' });
      var r = el('rect', { x: Z, y: y + 4, width: 0, height: 28, fill: d[2] }, g4);
      var lab = el('text', { x: Z - w - 8, y: y + 24, 'font-size': 15, 'font-weight': 600, fill: d[2], 'text-anchor': 'end' }, g4);
      lab.textContent = d[1].toFixed(3).replace('-', '−');
      S.b4.push({ rect: r, lab: lab, w: w, neg: true, t0: 26.4 + k * 0.5 });
    });
    S.t4 = T(g4, 60, 440, 'InMail の送信数・承諾数：どちらも ±1%（p > 0.5）。全世界の利用者に展開', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    TZ.note(g4, '論文 Table 3 の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['目標を満たす検索', '33% → 95%'], ['事業の指標', '有意な変化なし']],
      venue: 'KDD 2019', title: ['Fairness-Aware Ranking in Search & Recommendation', 'Systems with Application to LinkedIn Talent Search'], tsize: 24,
      sub: '検索・推薦での公平性を考えた順位づけと、LinkedIn の人材検索への適用', authors: ['Sahin Cem Geyik, Stuart Ambler, Krishnaram Kenthapadi'], url: 'arxiv.org/abs/1905.01989'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.c1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.6 + i * 0.2, 1.0 + i * 0.2)); });
    S.r1.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.b2.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.f2.setAttribute('opacity', seg(t, 10.8, 11.4));
    S.f2b.setAttribute('opacity', seg(t, 11.8, 12.4));
    S.f2c.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.f2d.setAttribute('opacity', seg(t, 13.4, 14.0));
    S.o3.forEach(function (o) {
      var v = seg(t, o.t0, o.t0 + 0.35);
      o.el.setAttribute('opacity', v);
      o.src.setAttribute('opacity', 1 - 0.75 * v);
    });
    S.f3.setAttribute('opacity', seg(t, 21.6, 22.2));
    S.f3b.setAttribute('opacity', seg(t, 22.4, 23.0));
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.b4.forEach(function (b) {
      var w = b.w * H.ease(seg(t, b.t0, b.t0 + 0.7));
      b.rect.setAttribute('width', w);
      if (b.neg) b.rect.setAttribute('x', 740 - w);
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.t4.setAttribute('opacity', seg(t, 28.4, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
