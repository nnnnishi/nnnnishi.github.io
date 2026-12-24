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
// teaser-scenes.js — Santos, Macdonald & Ounis, Intent-Aware Search Result Diversification (SIGIR 2011).
// Unofficial explainer. Scenes 1-3 are schematics with the explainer's own query, aspects and values.
// Scene 4 plots ERR-IA@20 of Tables 3 and 4 (TREC sub-topics as aspects).
// Colours: orange = one model applied uniformly; blue = models selected or merged for each aspect.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T, AS = '#FCEBDF', LB = '#C9D6F7', MID = '#A9B1BD';

  var CAPTIONS = [
    { ja: '<span class="A">同じ検索モデルをすべての側面に使う</span>と、側面ごとの目的の違いを関連度に反映できない。', en: '' },
    { ja: '論文は情報収集型と案内型の検索語を分けて使い、<span class="B">2つの検索モデル</span>を学習した。', en: '' },
    { ja: '側面ごとに意図の種類の確率を予測し、<span class="B">モデルを1つ選ぶか、確率の重みで混ぜる</span>。', en: '' },
    { ja: '<span class="B">側面ごとにモデルを選ぶ</span>と、案内型だけを使うより ERR-IA@20 が高くなった。', en: '' },
    { ja: '多様化の手順は変えず、側面ごとの関連度の見積もりを良くする論文である。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  var ASP = [['公式サイト', '開館時間を見に行く', 0.80, 0.90, 0.40], ['作品の解説', '情報を集める', 0.30, 0.20, 0.60], ['設立の経緯', '情報を集める', 0.45, 0.50, 0.30]];
  // scene 4: ERR-IA@20, uniform navigational / selection (logistic regression, perf) / oracle (perf)
  var R4 = [['WT09', 'IA-Select', [0.2155, 0.2394, 0.2782]], ['WT09', 'xQuAD', [0.2219, 0.2395, 0.2650]],
    ['WT10', 'IA-Select', [0.2866, 0.3117, 0.3791]], ['WT10', 'xQuAD', [0.2905, 0.3090, 0.3616]]];

  function box(g, x, y, w, h, l1, l2, col, soft) {
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: soft, stroke: col, 'stroke-width': 1.8 }, g);
    T(g, x + w / 2, y + h / 2 + (l2 ? -5 : 6), l1, { 'font-size': 18, 'font-weight': 650, fill: col === MID ? C.ink : col, 'text-anchor': 'middle' });
    if (l2) T(g, x + w / 2, y + h / 2 + 20, l2, { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 60, '「○○美術館」を検索した人の目的', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.l1 = el('g', {}, g1);
    ASP.forEach(function (a, i) {
      var y = 84 + i * 130;
      box(g1, 70, y, 220, 90, a[0], a[1], MID, C.panel);
      el('line', { x1: 294, y1: y + 45, x2: 436, y2: 259, stroke: C.a, 'stroke-width': 2.6 }, S.l1);
    });
    S.m1 = el('g', {}, g1);
    box(S.m1, 440, 204, 180, 110, '1つのモデル', '関連度を計算', C.a, AS);
    S.p1 = TZ.panel(g1, PX, 150, '一律の見積もり', C.a, [['公式サイトに行きたい', 16], ['側面にも、情報を', 16], ['集めたい側面にも、', 16], ['同じ測り方をする', 16], null, ['側面によって、合う', 16], ['検索モデルは違う', 16], ['かもしれない', 16]]);
    TZ.note(g1, '模式図（検索語と側面は解説者が作った例）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    S.s2 = [['情報収集型', '学習用の検索語 70 語', 'BM25F、語の近さ など', 90], ['案内型', '学習用の検索語 70 語', 'URL の長さ、リンク など', 290]].map(function (r) {
      var o = { q: el('g', {}, g2), m: el('g', {}, g2) }, y = r[3];
      box(o.q, 70, y, 220, 110, r[0], r[1], MID, C.panel);
      el('line', { x1: 294, y1: y + 55, x2: 362, y2: y + 55, stroke: C.b, 'stroke-width': 2.6 }, o.m);
      el('path', { d: 'M360,' + (y + 47) + ' L374,' + (y + 55) + ' L360,' + (y + 63) + ' Z', fill: C.b }, o.m);
      box(o.m, 380, y, 250, 110, r[0] + 'のモデル', '', C.b, C.bsoft);
      T(o.m, 505, y + 142, '選ばれた特徴の例', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      T(o.m, 505, y + 164, r[2], { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return o;
    });
    S.p2 = TZ.panel(g2, PX, 150, '違うのは学習用の検索語', C.b, [['文書の 61 個の特徴は', 16], ['2つのモデルで共通', 16], null, ['どの特徴を重く見るかは', 16], ['学習で決まる', 16]]);
    TZ.note(g2, '論文の設定と Table 2 をもとにした模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 52, '案内型か情報収集型かの確率', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.mode = [T(g3, 560, 52, '選択', { 'font-size': 20, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }), T(g3, 560, 52, '統合', { 'font-size': 20, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' })];
    S.r3 = ASP.map(function (a, i) {
      var y = 84 + i * 138, o = {};
      T(g3, 70, y + 14, a[0], { 'font-size': 17, 'font-weight': 650, fill: C.ink });
      T(g3, 420, y + 14, 'モデルの関連度：案内 ' + a[3].toFixed(2) + '、情報 ' + a[4].toFixed(2), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      el('rect', { x: 70, y: y + 26, width: 350, height: 46, rx: 4, fill: LB }, g3);
      o.b = el('rect', { x: 70, y: y + 26, width: 350 * a[2], height: 46, rx: 4, fill: C.b }, g3);
      o.n = el('text', { x: 82, y: y + 55, 'font-size': 17, 'font-weight': 650, fill: '#fff' }, g3);
      o.k = el('text', { x: 408, y: y + 55, 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' }, g3);
      el('rect', { x: 500, y: y + 16, width: 120, height: 66, rx: 10, fill: C.bsoft }, g3);
      o.v = el('text', { x: 560, y: y + 60, 'font-size': 28, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }, g3);
      return o;
    });
    T(g3, 70, 500, '濃い青 = 案内型、薄い青 = 情報収集型。右の数字が側面への関連度', { 'font-size': 14, fill: C.muted });
    S.p3a = TZ.panel(g3, PX, 130, '選択', C.b, [['ありそうな種類の確率を', 16], ['1 にして、その種類の', 16], ['モデルだけを使う', 16]]);
    S.p3b = TZ.panel(g3, PX, 290, '統合', C.b, [['確率を重みにして、', 16], ['2つのモデルの関連度を', 16], ['足し合わせる', 16]]);
    TZ.note(g3, '模式図（値は解説者が置いた例）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 40, 'ERR-IA@20（側面は評価用の小話題）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.r4 = [];
    R4.forEach(function (r, j) {
      var y0 = 62 + j * 112;
      T(g4, 70, y0 + 36, r[0], { 'font-size': 17, 'font-weight': 650, fill: C.ink });
      T(g4, 70, y0 + 60, r[1], { 'font-size': 16, fill: C.ink });
      r[2].forEach(function (v, i) {
        var y = y0 + i * 31, col = [C.a, C.b, LB][i];
        var b = el('rect', { x: 170, y: y, width: 0, height: 26, rx: 4, fill: col }, g4);
        var n = el('text', { x: 170 + v * 1080 + 8, y: y + 19, 'font-size': 15, 'font-weight': i < 2 ? 650 : 400, fill: i < 2 ? col : C.ink }, g4);
        n.textContent = v.toFixed(4);
        S.r4.push({ b: b, n: n, w: v * 1080, i: i, j: j });
      });
    });
    S.p4 = el('g', {}, g4);
    [['すべて案内型', C.a], ['側面ごとに選択', C.b], ['正解を必ず当てた場合', LB]].forEach(function (l, i) {
      el('rect', { x: PX, y: 120 + i * 34, width: 20, height: 20, rx: 4, fill: l[1] }, S.p4);
      T(S.p4, PX + 30, 136 + i * 34, l[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    });
    TZ.panel(S.p4, PX, 262, '', C.b, [['WT10 の xQuAD を除き、', 16], ['橙と青の差は有意', 16], null, ['分類器はロジスティック', 16], ['回帰。薄い青は、予測が', 16], ['良くなった場合に', 16], ['伸びる余地の目安', 16]]);
    TZ.note(g4, '論文の Table 3 と Table 4 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['変えるもの', '側面ごとの関連度の測り方'], ['IA-Select の ERR-IA@20（WT09）', '0.2155 → 0.2394']],
      venue: 'SIGIR 2011', title: ['Intent-Aware', 'Search Result Diversification'], tsize: 32,
      sub: '意図の種類を考えた検索結果の多様化', authors: ['Rodrygo L. T. Santos, Craig Macdonald, Iadh Ounis'], url: 'doi.org/10.1145/2009916.2009997'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.setAttribute('opacity', seg(t, 1.6, 2.4));
    S.m1.setAttribute('opacity', seg(t, 1.6, 2.4));
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.1));
    S.s2.forEach(function (o, i) {
      o.q.setAttribute('opacity', seg(t, 8.6 + i * 0.5, 9.2 + i * 0.5));
      o.m.setAttribute('opacity', seg(t, 10.0 + i * 0.7, 10.7 + i * 0.7));
    });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.5));
    // scene 3: hard selection first, then merging with the full probabilities
    var k = seg(t, 20.0, 20.8);
    S.r3.forEach(function (o, i) {
      var a = ASP[i], hard = a[2] >= 0.5 ? 1 : 0, p = hard + (a[2] - hard) * k;
      o.b.setAttribute('width', 350 * p);
      o.n.textContent = p.toFixed(2); o.n.setAttribute('opacity', p > 0.15 ? 1 : 0);
      o.k.textContent = (1 - p).toFixed(2); o.k.setAttribute('opacity', p < 0.85 ? 1 : 0);
      o.v.textContent = (p * a[3] + (1 - p) * a[4]).toFixed(2);
    });
    S.mode[0].setAttribute('opacity', k < 0.5 ? 1 : 0); S.mode[1].setAttribute('opacity', k < 0.5 ? 0 : 1);
    S.p3a.setAttribute('opacity', seg(t, 17.0, 17.7)); S.p3b.setAttribute('opacity', k);
    S.r4.forEach(function (o) {
      var a = 24.7 + o.j * 0.7 + o.i * 0.2;
      o.b.setAttribute('width', o.w * seg(t, a, a + 0.8)); o.n.setAttribute('opacity', seg(t, a + 0.6, a + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
