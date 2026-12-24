// ---- shared helpers for the survey explainer teasers (Japanese-only pages) ----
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
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Zhuang et al., Globally Optimized Mutual Influence Aware Ranking in E-Commerce Search (IJCAI 2018).
// Unofficial explainer. Scenes 1-3 are schematics with toy prices, probabilities and values (labelled 模式図).
// Scene 4 plots Table 2. Colours: orange = baseline DNN that scores each item from its own features;
//          blue = mutual influence aware models and the search over orderings.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '同じ商品でも周りの商品の価格で売れやすさが変わるが、<span class="A">1件ずつの採点</span>では点数が同じになる。', en: '' },
    { ja: '論文は並びによって変わる購買確率を使い、<span class="B">流通総額の期待値が最大の並び</span>を求める。', en: '' },
    { ja: '<span class="B">ビームサーチ</span>は良い並びを複数残しながら、上から1件ずつ商品を足していく。', en: '' },
    { ja: 'オンライン実験では、影響を細かく入れるほど流通総額が増え、応答時間も延びた。', en: '' },
    { ja: '購買確率の推定と並びの探索に分ければ、並び全体の期待値を直接大きくできる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 700;

  // scene 3 toy tree (k = 2): [label, value, x, y, kept, parent]
  var ND = [
    ['A', 30, 70, 110, 1, -1], ['B', 26, 70, 250, 1, -1], ['C', 20, 70, 390, 0, -1],
    ['A B', 48, 270, 80, 1, 0], ['A C', 45, 270, 180, 0, 0], ['B A', 47, 270, 280, 1, 1], ['B C', 43, 270, 380, 0, 1],
    ['A B C', 61, 480, 130, 1, 3], ['B A C', 68, 480, 280, 2, 5]
  ];
  var W3 = [100, 120, 140], ST = [0, 0, 0, 1, 1, 1, 1, 2, 2];
  var ROWS = [['miDNN', 2.91, 9], ['miRNN', 5.03, 58], ['miRNN＋注意', 5.82, 401]];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: same item, two neighbourhoods =====
    var g1 = S.g[0];
    S.s1 = [['高い商品に囲まれる', ['8,000 円', '3,000 円', '9,000 円'], '売れやすい', 0.78], ['安い商品に囲まれる', ['1,000 円', '3,000 円', '1,500 円'], '売れにくい', 0.24]].map(function (r, k) {
      var g = el('g', {}, g1), y = 64 + k * 212;
      T(g, 70, y, r[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      r[1].forEach(function (p, i) {
        var m = i === 1;
        el('rect', { x: 70 + i * 128, y: y + 18, width: 114, height: 66, rx: 9, fill: m ? C.bsoft : '#F2F4F7', stroke: m ? C.b : C.gray, 'stroke-width': m ? 2.2 : 1.6 }, g);
        T(g, 127 + i * 128, y + 58, p, { 'font-size': 18, 'font-weight': m ? 650 : 400, fill: m ? C.b : C.muted, 'text-anchor': 'middle' });
      });
      T(g, 70, y + 118, '実際', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
      var b = el('rect', { x: 210, y: y + 103, width: 0, height: 20, rx: 4, fill: C.b }, g);
      T(g, 210 + r[3] * 400 + 10, y + 119, r[2], { 'font-size': 16, fill: C.b, 'font-weight': 600 });
      T(g, 70, y + 148, '1件ずつの採点', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
      var a = el('rect', { x: 210, y: y + 133, width: 0, height: 20, rx: 4, fill: C.a }, g);
      return { g: g, b: b, w: r[3] * 400, a: a };
    });
    S.p1 = TZ.panel(g1, PX, 170, '3,000 円の商品', C.b, [['質が同じくらいなら、', 17], ['周りが高いと買われ', 17], ['やすく、安いと', 17], ['買われにくい', 17]]);
    TZ.note(g1, '模式図（価格と棒の長さは例）');

    // ===== scene 2: objective =====
    var g2 = S.g[1];
    T(g2, 70, 70, '並び o', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    T(g2, 250, 70, '価格', { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 405, 70, '購買確率', { 'font-size': 17, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g2, 570, 70, '期待値', { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.s2 = [['1位', 'B', '2,000', '0.06', '120'], ['2位', 'A', '3,000', '0.05', '150'], ['3位', 'C', '1,500', '0.04', '60']].map(function (r, i) {
      var g = el('g', {}, g2), y = 92 + i * 88;
      el('rect', { x: 70, y: y, width: 90, height: 64, rx: 9, fill: '#F2F4F7', stroke: C.gray, 'stroke-width': 1.6 }, g);
      T(g, 115, y + 39, r[1], { 'font-size': 22, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      T(g, 250, y + 39, r[2] + ' 円', { 'font-size': 19, fill: C.ink, 'text-anchor': 'middle' });
      T(g, 325, y + 39, '×', { 'font-size': 19, fill: C.muted, 'text-anchor': 'middle' });
      el('rect', { x: 355, y: y + 10, width: 100, height: 44, rx: 8, fill: C.bsoft }, g);
      T(g, 405, y + 39, r[3], { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      T(g, 487, y + 39, '=', { 'font-size': 19, fill: C.muted, 'text-anchor': 'middle' });
      T(g, 570, y + 39, r[4] + ' 円', { 'font-size': 19, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.sum = el('g', {}, g2);
    el('line', { x1: 480, x2: 640, y1: 366, y2: 366, stroke: C.ink, 'stroke-width': 1.5 }, S.sum);
    T(S.sum, 640, 402, '合計 330 円', { 'font-size': 23, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    T(S.sum, 70, 402, '流通総額の期待値', { 'font-size': 19, 'font-weight': 650, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 150, '2つの問題に分ける', C.b, [['1. 並びで変わる', 17], ['購買確率を推定する', 17], null, ['2. 合計が大きい', 17], ['並びを探す', 17], null, ['並びは N! 通りある', 17, C.muted]]);
    TZ.note(g2, '模式図（価格と確率は例）');

    // ===== scene 3: beam search =====
    var g3 = S.g[2];
    ['1件目', '2件目', '3件目'].forEach(function (s, i) { T(g3, [120, 330, 550][i], 56, s, { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' }); });
    S.ed = [];
    ND.forEach(function (n, i) {
      if (n[5] < 0) return;
      var p = ND[n[5]], x1 = p[2] + W3[ST[n[5]]];
      S.ed.push({ e: el('line', { x1: x1 + 4, y1: p[3] + 30, x2: n[2] - 4, y2: n[3] + 30, stroke: C.gray, 'stroke-width': 2 }, g3), s: ST[i] });
    });
    S.nd = ND.map(function (n, i) {
      var g = el('g', {}, g3), w = W3[ST[i]];
      var r = el('rect', { x: n[2], y: n[3], width: w, height: 60, rx: 9, fill: '#fff', stroke: C.gray, 'stroke-width': 2 }, g);
      T(g, n[2] + w / 2, n[3] + 26, n[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      T(g, n[2] + w / 2, n[3] + 49, String(n[1]), { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
      return { g: g, r: r, k: n[4], s: ST[i] };
    });
    S.p3 = TZ.panel(g3, PX, 140, 'ビームサーチ', C.b, [['数字は流通総額の', 16], ['期待値の途中までの和', 16], null, ['各段階で上位2本を', 16, C.b, 600], ['残して先へ進む', 16, C.b, 600], null, ['1本だけ残すと A B C', 16], ['になり、B A C を', 16], ['見つけられない', 16]]);
    TZ.note(g3, '模式図（3件の例。値は解説者が置いた）');

    // ===== scene 4: Table 2 =====
    var g4 = S.g[3];
    S.s4 = [];
    [['流通総額の増加', 200, 200 / 6, 1], ['応答時間の増加', 560, 230 / 401, 2]].forEach(function (c, k) {
      T(g4, c[1], 90, c[0], { 'font-size': 19, 'font-weight': 650, fill: k ? C.ink : C.b });
      el('line', { x1: c[1], x2: c[1], y1: 112, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
      ROWS.forEach(function (r, i) {
        var y = 126 + i * 92, v = r[c[3]];
        if (!k) T(g4, 186, y + 38, r[0], { 'font-size': 18, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
        S.s4.push({ r: el('rect', { x: c[1], y: y, width: 0, height: 58, fill: k ? '#8793A5' : C.b }, g4), w: v * c[2], i: i, k: k,
          n: T(g4, c[1] + v * c[2] + 10, y + 37, '+' + (k ? v : v.toFixed(2)) + '%', { 'font-size': 20, 'font-weight': 650, fill: k ? C.ink : C.b }) });
      });
    });
    S.n4 = T(g4, 200, 446, '運用中のモデルと比べた増加率。上位 50 件を並べ直した場合。', { 'font-size': 17, fill: C.muted });
    TZ.note(g4, '論文の Table 2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['最大にするもの', '流通総額の期待値'], ['オンライン実験', '流通総額 +5.03%（miRNN）']],
      venue: 'IJCAI 2018', title: ['Globally Optimized Mutual Influence', 'Aware Ranking in E-Commerce Search'], tsize: 32,
      sub: 'EC 検索で並び全体を最適化するランキング',
      authors: ['Tao Zhuang, Wenwu Ou, Zhirong Wang'], url: 'arxiv.org/abs/1805.08524'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 0.5 + i * 1.5, 1.1 + i * 1.5));
      r.b.setAttribute('width', r.w * seg(t, 1.1 + i * 1.5, 2.0 + i * 1.5));
      r.a.setAttribute('width', 200 * seg(t, 4.0, 4.8));
    });
    S.p1.setAttribute('opacity', seg(t, 3.4, 4.2));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.6 + i * 0.7, 9.2 + i * 0.7)); });
    S.sum.setAttribute('opacity', seg(t, 10.9, 11.6));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.nd.forEach(function (n) {
      var a = seg(t, 16.6 + n.s * 1.7, 17.2 + n.s * 1.7), k = seg(t, 17.5 + n.s * 1.7, 18.0 + n.s * 1.7);
      var win = n.k === 2 || (n.s < 2 && n.k);
      n.g.setAttribute('opacity', a * (win ? 1 : 1 - 0.55 * k));
      n.r.setAttribute('stroke', win ? H.mix(C.gray, C.b, k) : C.gray);
      n.r.setAttribute('fill', win ? H.mix('#FFFFFF', n.k === 2 ? '#C9D8FA' : C.bsoft, k) : '#FFFFFF');
    });
    S.ed.forEach(function (e) { e.e.setAttribute('opacity', seg(t, 16.4 + e.s * 1.7, 17.0 + e.s * 1.7)); });
    S.p3.setAttribute('opacity', seg(t, 17.4, 18.2));
    S.s4.forEach(function (b) {
      var q = seg(t, 24.8 + b.i * 0.8 + b.k * 0.4, 25.7 + b.i * 0.8 + b.k * 0.4);
      b.r.setAttribute('width', b.w * q); b.n.setAttribute('opacity', q);
    });
    S.n4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
