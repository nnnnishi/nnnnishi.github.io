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
// teaser-scenes.js — Y. Jin, A. Alampally, D. Toshniwal, Z. Xu, A. Girdhar,
// Model Threshold Optimization for Segmented Job-Jobseeker Recommendation System (RecSys in HR 2022). Unofficial explainer.
// Scene 1: three logistic-regression models in tandem, each with a threshold (模式図 after Section 3.1).
// Scene 2: blue-collar vs white-collar gaps against organic channels (模式図 after Section 3.2; no values).
// Scene 3: three attempts (Section 4; numbers -9.8% to -15.6%, 6.0% to 13.8%, 10x to 15x from the text).
// Scene 4: Table 1 of the paper (online A/B test, relative change vs default thresholds).
// Colours: orange = one shared set of thresholds and the gaps it leaves; blue = per-segment thresholds and their results.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'Indeed のマッチの推薦は、3 つのロジスティック回帰を直列につなぎ、それぞれのしきい値で組を足切りする。', en: '' },
    { ja: '<span class="A">全職種で同じしきい値</span>だと、職種によって応募が少なすぎたり、雇用者の好反応が少なすぎたりする。', en: '' },
    { ja: '職種別のモデルとバンディットを試したあと、<span class="B">職種ごとにしきい値だけをオフラインで探す</span>方法に落ち着いた。', en: '' },
    { ja: '成果の低い 3 職種の 2 週間の A/B テストで、送信あたりの応募の開始はどれも増えた。', en: '' },
    { ja: '1 つのモデルを職種ごとのしきい値で調整し、市場の両側の成果を上げた実務の報告。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: tandem models =====
    var g1 = S.g[0];
    T(g1, 60, 80, '求人と求職者の組ごとに、3 つの確率を順に予測する', { 'font-size': 15, fill: C.muted });
    var ms = [['JR', '求職者が反応する'], ['JA', '求職者が応募する'], ['PO', '雇用者がよい反応を返す']];
    S.m1 = ms.map(function (m, k) {
      var x = 60 + k * 300, g = el('g', {}, g1);
      el('rect', { x: x, y: 130, width: 240, height: 90, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
      T(g, x + 120, 166, m[0] + ' モデル', { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      T(g, x + 120, 196, m[1], { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      el('rect', { x: x + 70, y: 250, width: 100, height: 40, rx: 20, fill: C.a, 'fill-opacity': 0.15, stroke: C.a, 'stroke-width': 1.5 }, g);
      T(g, x + 120, 276, 'しきい値 θ', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
      el('line', { x1: x + 120, y1: 220, x2: x + 120, y2: 250, stroke: C.a, 'stroke-width': 1.5 }, g);
      if (k < 2) el('path', { d: 'M' + (x + 246) + ' 175 L' + (x + 292) + ' 175 M' + (x + 282) + ' 167 L' + (x + 292) + ' 175 L' + (x + 282) + ' 183', stroke: C.ink, 'stroke-width': 2, fill: 'none' }, g);
      return { g: g, t0: 0.6 + k * 0.7 };
    });
    S.p1 = el('g', {}, g1);
    T(S.p1, 60, 350, '確率がしきい値より低い組は推薦しない。', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    T(S.p1, 60, 384, 'しきい値を上げると適合率は上がるが再現率は下がる（届く推薦が減る）。', { 'font-size': 16, fill: C.ink });
    T(S.p1, 60, 418, '3 つの積が「送った推薦が雇用者の好反応まで進む確率」になる。', { 'font-size': 16, fill: C.muted });
    TZ.note(g1, '模式図（論文 3.1 節の説明から作図）');

    // ===== scene 2: segment gaps =====
    var g2 = S.g[1];
    T(g2, 60, 80, '自分で検索して応募する経路と比べた、推薦の成果の差（職種別）', { 'font-size': 15, fill: C.muted });
    function card(x, title, lines, verdict) {
      var g = el('g', {}, g2);
      el('rect', { x: x, y: 110, width: 400, height: 300, rx: 12, fill: C.panel }, g);
      T(g, x + 24, 150, title, { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      lines.forEach(function (l, i) { T(g, x + 24, 200 + i * 40, l[0], { 'font-size': 16, fill: l[1] ? C.a : C.ink, 'font-weight': l[1] ? 650 : 400 }); });
      T(g, x + 24, 370, verdict, { 'font-size': 16, 'font-weight': 650, fill: C.a });
      return g;
    }
    S.c1 = card(60, 'おもにブルーカラーの職種', [['応募の開始率（AR）が低い', 1], ['応募あたりの好反応（PoA）はまずまず', 0]], '適合率に寄りすぎ（届く推薦が少ない）');
    S.c2 = card(500, 'おもにホワイトカラーの職種', [['応募あたりの好反応（PoA）が低い', 1], ['応募の開始率（AR）はまずまず', 0]], '再現率に寄りすぎ（合わない推薦が多い）');
    TZ.note(g2, '模式図（論文 3.2 節の記述から作図。値は示さない）');

    // ===== scene 3: three attempts =====
    var g3 = S.g[2];
    var at = [
      ['1. 職種別のモデル', 'AR か PoA が −9.8〜−15.6%', '応募と好反応の量は +6.0〜+13.8%', C.a],
      ['2. バンディットでオンライン調整', '基準が動く・小さい職種で収束が遅い', '雇用者の反応が遅れて届く → 断念', C.a],
      ['3. しきい値をオフラインで探す', '過去のデータで貪欲に探索（採用）', 'グリッドサーチの 10〜15 倍速い', C.b]
    ];
    S.a3 = at.map(function (a, k) {
      var y = 70 + k * 140, g = el('g', {}, g3);
      el('rect', { x: 60, y: y, width: 840, height: 116, rx: 12, fill: k === 2 ? C.bsoft : '#fff', stroke: a[3], 'stroke-width': 1.6 }, g);
      T(g, 88, y + 42, a[0], { 'font-size': 18, 'font-weight': 650, fill: a[3] });
      T(g, 88, y + 76, a[1], { 'font-size': 16, fill: C.ink });
      T(g, 88, y + 102, a[2], { 'font-size': 15, fill: C.muted });
      return { g: g, t0: 16.5 + k * 1.8 };
    });
    TZ.note(g3, '論文 4 章の本文から作図');

    // ===== scene 4: Table 1 =====
    var g4 = S.g[3];
    T(g4, 60, 46, '既定のしきい値と比べた変化（論文 Table 1。↑ は有意な増加）', { 'font-size': 15, fill: C.muted });
    var ZX = 400, SC = 4;
    var rows = [
      ['警備員', [17.29, 20.61, 2.46, 14.87], [0, 0, 0, 1]],
      ['小売店の店長', [86.49, 8.16, 95.51, 38.05], [1, 0, 1, 1]],
      ['ファストフードの店員', [1.02, 4.30, -11.54, 30.72], [0, 0, 0, 1]]
    ];
    var names = ['好反応の数', '応募あたりの好反応', '応募の開始の数', '送信あたりの応募の開始'];
    el('line', { x1: ZX, y1: 64, x2: ZX, y2: 500, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    S.bars4 = [];
    rows.forEach(function (r, i) {
      var y0 = 66 + i * 146;
      T(g4, 60, y0 + 18, r[0], { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      r[1].forEach(function (v, k) {
        var y = y0 + 28 + k * 28, neg = v < 0, col = neg ? C.a : C.b;
        T(g4, 340, y + 17, names[k], { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
        var rect = el('rect', { x: neg ? ZX + v * SC : ZX, y: y + 4, width: 0, height: 18, fill: col, 'fill-opacity': r[2][k] ? 1 : 0.5 }, g4);
        var lab = el('text', { x: neg ? ZX + 8 : ZX + v * SC + 8, y: y + 18, 'font-size': 14, 'font-weight': 600, fill: col }, g4);
        lab.textContent = (v > 0 ? '+' : '−') + Math.abs(v).toFixed(2) + '%' + (r[2][k] ? ' ↑' : '');
        S.bars4.push({ rect: rect, lab: lab, w: Math.abs(v) * SC, neg: neg, t0: 24.6 + i * 1.3 + k * 0.2 });
      });
    });
    TZ.note(g4, '論文 Table 1 の数値から作図（薄い棒は有意の印なし）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['送信あたりの応募の開始（3 職種）', '+14.87〜+38.05%'], ['しきい値の探索', 'グリッドサーチの 10〜15 倍速']],
      venue: 'RECSYS IN HR 2022', title: ['Model Threshold Optimization for Segmented', 'Job-Jobseeker Recommendation System'], tsize: 28,
      sub: '職種で分けた求人と求職者の推薦のためのモデルのしきい値の最適化',
      authors: ['Yichao Jin, Anirudh Alampally, Dheeraj Toshniwal, Zhiming Xu, Ankush Girdhar'], url: 'ceur-ws.org/Vol-3218/RecSysHR2022-paper_9.pdf'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.m1.forEach(function (m) { m.g.setAttribute('opacity', seg(t, m.t0, m.t0 + 0.5)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.c1.setAttribute('opacity', seg(t, 8.8, 9.4));
    S.c2.setAttribute('opacity', seg(t, 10.6, 11.2));
    S.a3.forEach(function (a) { a.g.setAttribute('opacity', seg(t, a.t0, a.t0 + 0.5)); });
    S.bars4.forEach(function (b) {
      var w = b.w * seg(t, b.t0, b.t0 + 0.7);
      b.rect.setAttribute('width', w);
      if (b.neg) b.rect.setAttribute('x', 400 - w);
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
