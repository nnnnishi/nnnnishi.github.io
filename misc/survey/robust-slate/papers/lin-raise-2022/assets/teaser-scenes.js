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
// teaser-scenes.js — Lin et al., Attention over Self-attention: Intention-aware Re-ranking with
// Dynamic Transformer Encoders for Recommendation (IEEE TKDE, 2022).
// Unofficial explainer. Scenes 1-3 are schematics (item positions, reviews, weights are toy examples;
// the four items and the two users follow the paper's own example). Scene 4 plots Precision@5 of Table 4.
// Colours: orange = re-ranking models shared by all users (PRM); blue = RAISE.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '商品どうしの関係は意図によって変わるが、<span class="A">全員で共有するモデル</span>はその違いを表せない。', en: '' },
    { ja: '<span class="B">RAISE</span> は利用者のレビューと商品のレビューを照合し、購入の意図を表すベクトルを作る。', en: '' },
    { ja: '意図から決めた重みで変換行列を混ぜ、<span class="B">利用者ごとに違う自己注意</span>で採点し直す。', en: '' },
    { ja: 'Amazon の4つの公開データで、<span class="B">RAISE</span> は2番目によい <span class="A">PRM</span> を上回った。', en: '' },
    { ja: '意図に合わせて並べ直せるが、意図の確率は出さず、学習にも時間がかかる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 700;
  var IT = ['チョコレート', '帽子', '携帯電話', '花束'];
  var MAPS = [['価格を気にする利用者', [[92, 70], [150, 116], [208, 236], [70, 262]], [0, 1], '安い商品どうしが近い'],
    ['贈り物をよく買う利用者', [[72, 76], [206, 108], [106, 216], [168, 262]], [2, 3], '包装のよい商品どうしが近い']];
  var UR = ['値段が手ごろで満足', '贈り物にして喜ばれた', '軽くて持ち運びやすい'], IR = ['色が写真と少し違う', '包装がきれいで贈りやすい', '電池が長持ちする'];
  var M = [[0.1, 0.15, 0.1], [0.1, 1, 0.12], [0.08, 0.12, 0.3]];
  var AW = [[0.65, 0.25, 0.10], [0.10, 0.30, 0.60]];
  var ROWS = [['スポーツ用品', 54.83, 60.63], ['健康・日用品', 52.17, 59.48], ['衣料・靴・宝飾品', 65.94, 70.39], ['ビデオゲーム', 55.76, 59.43]];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    S.s1 = MAPS.map(function (m, k) {
      var g = el('g', {}, g1), x = 60 + k * 310, y = 76;
      T(g, x + 140, 56, m[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      el('rect', { x: x, y: y, width: 280, height: 320, rx: 12, fill: '#F7F8FA', stroke: C.hair, 'stroke-width': 1.5 }, g);
      var a = m[1][m[2][0]], b = m[1][m[2][1]], cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
      var hl = el('ellipse', { cx: x + cx, cy: y + cy + 10, rx: 98, ry: 58, fill: C.bsoft, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g);
      m[1].forEach(function (p, i) {
        el('circle', { cx: x + p[0], cy: y + p[1], r: 9, fill: C.b }, g);
        T(g, x + p[0], y + p[1] + 28, IT[i], { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      });
      T(g, x + 140, 430, m[3], { 'font-size': 17, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
      return { g: g, hl: hl };
    });
    S.p1 = TZ.panel(g1, PX, 170, '共有モデルでは', C.a, [['商品のベクトルに', 17], ['掛ける変換行列が', 17], ['全員で同じになる', 17]]);
    TZ.note(g1, '模式図（論文の例をもとに作図）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 66, '利用者が書いたレビュー', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    T(g2, 420, 66, '商品に寄せられたレビュー', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.ln = [];
    M.forEach(function (r, i) { r.forEach(function (v, j) {
      S.ln.push({ e: el('line', { x1: 292, x2: 418, y1: 122 + i * 96, y2: 122 + j * 96, stroke: v === 1 ? C.b : C.gray, 'stroke-width': 1.5 + v * 7 }, g2), v: v });
    }); });
    S.ln.forEach(function (l) { if (l.v === 1) g2.appendChild(l.e); });
    S.rv = [];
    [[UR, 70, 220], [IR, 420, 240]].forEach(function (c) { c[0].forEach(function (s, i) {
      var r = el('rect', { x: c[1], y: 88 + i * 96, width: c[2], height: 68, rx: 9, fill: '#F2F4F7', stroke: C.gray, 'stroke-width': 1.6 }, g2);
      T(g2, c[1] + c[2] / 2, 128 + i * 96, s, { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      if (i === 1) S.rv.push(r);
    }); });
    S.v2 = el('g', {}, g2);
    el('path', { d: 'M355 366V394M346 386L355 396L364 386', stroke: C.b, 'stroke-width': 2.4, fill: 'none' }, S.v2);
    el('rect', { x: 235, y: 404, width: 240, height: 52, rx: 10, fill: C.b }, S.v2);
    T(S.v2, 355, 437, '意図の表現（ベクトル）', { 'font-size': 18, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 150, 'レビューの照合', C.b, [['よく合うレビューの', 17], ['組ほど重くして足す', 17], null, ['利用者と商品の組ごとに', 17], ['違うベクトルになる', 17]]);
    TZ.note(g2, '模式図（レビューは解説者が作った例）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    S.u3 = ['利用者 1', '利用者 2'].map(function (s) { return T(g3, 70, 66, s + ' の重み', { 'font-size': 18, 'font-weight': 650, fill: C.b }); });
    el('line', { x1: 62, x2: 402, y1: 241, y2: 241, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    S.w3 = [0, 1, 2].map(function (i) {
      var x = 70 + i * 112;
      var o = { r: el('rect', { x: x, width: 90, fill: C.b, rx: 5 }, g3), n: el('text', { x: x + 45, 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' }, g3) };
      el('rect', { x: x, y: 300, width: 90, height: 90, rx: 8, fill: '#EEF0F3', stroke: C.gray, 'stroke-width': 1.8 }, g3);
      T(g3, x + 45, 353, 'W<tspan font-size="15" dy="6">' + (i + 1) + '</tspan>', { 'font-size': 24, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      T(g3, x + 45, 280, '×', { 'font-size': 20, fill: C.muted, 'text-anchor': 'middle' });
      if (i) T(g3, x - 11, 353, '+', { 'font-size': 20, fill: C.muted, 'text-anchor': 'middle' });
      return o;
    });
    T(g3, 70, 422, '全員で共通の変換行列', { 'font-size': 16, fill: C.muted });
    el('path', { d: 'M414 345H470M461 336L471 345L461 354', stroke: C.muted, 'stroke-width': 2.4, fill: 'none' }, g3);
    S.wu = el('rect', { x: 486, y: 290, width: 110, height: 110, rx: 10, stroke: C.b, 'stroke-width': 2.4 }, g3);
    S.wt = [1, 2].map(function (k) { return T(g3, 541, 354, 'W<tspan font-size="15" dy="6">利用者' + k + '</tspan>', { 'font-size': 24, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' }); });
    T(g3, 541, 422, 'その利用者だけの', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 541, 446, '自己注意に使う', { 'font-size': 16, fill: C.b, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 150, '動的な自己注意', C.b, [['重みは、意図の表現と', 16], ['行動の記録から計算する', 16], null, ['混ぜてから掛けるので、', 16], ['商品どうしの関係の', 16], ['計算は1回で済む', 16]]);
    TZ.note(g3, '模式図（重みは例）');

    // ===== scene 4 =====
    var g4 = S.g[3], X0 = 220, W = 370 / 75;
    T(g4, 70, 54, 'Precision@5（%）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    [0, 25, 50, 75].forEach(function (v) {
      el('line', { x1: X0 + v * W, x2: X0 + v * W, y1: 76, y2: 456, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g4);
      T(g4, X0 + v * W, 480, String(v), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.s4 = [];
    ROWS.forEach(function (r, i) {
      var y = 86 + i * 94;
      T(g4, X0 - 14, y + 42, r[0], { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      [C.a, C.b].forEach(function (c, k) {
        S.s4.push({ r: el('rect', { x: X0, y: y + k * 36, width: 0, height: 32, fill: c }, g4), w: r[k + 1] * W, i: i, k: k,
          n: T(g4, X0 + r[k + 1] * W + 10, y + k * 36 + 22, r[k + 1].toFixed(2), { 'font-size': 18, 'font-weight': 650, fill: c }) });
      });
    });
    S.p4 = TZ.panel(g4, PX + 10, 170, '', C.b, [['■ PRM（全員で共有）', 16, C.a, 600], ['■ RAISE', 16, C.b, 600], null, ['5回の平均。差は', 16], ['どのデータでも', 16], ['統計的に有意', 16]]);
    TZ.note(g4, '論文の Table 4 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['意図の読み取り', 'レビューの照合'], ['利用者ごとに変えるもの', '自己注意の変換行列']],
      venue: 'IEEE TKDE 2022', title: ['Attention over Self-attention:', 'Intention-aware Re-ranking with Dynamic', 'Transformer Encoders for Recommendation'], tsize: 28,
      sub: '動的な Transformer による、意図を踏まえたリランキング',
      authors: ['Zhuoyi Lin, Sheng Zang, Rundong Wang, Zhu Sun,', 'J. Senthilnath, Chi Xu, Chee Keong Kwoh'], url: 'arxiv.org/abs/2201.05333'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 0.5 + i * 1.6, 1.1 + i * 1.6));
      r.hl.setAttribute('opacity', seg(t, 1.3 + i * 1.6, 1.9 + i * 1.6));
    });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.ln.forEach(function (l, i) { l.e.setAttribute('opacity', seg(t, 9.0 + i * 0.15, 9.5 + i * 0.15)); });
    S.rv.forEach(function (r) {
      var k = seg(t, 10.6, 11.2);
      r.setAttribute('stroke', H.mix(C.gray, C.b, k)); r.setAttribute('fill', H.mix('#F2F4F7', C.bsoft, k));
    });
    S.v2.setAttribute('opacity', seg(t, 11.4, 12.1));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    var in0 = seg(t, 16.6, 17.4), m = seg(t, 19.4, 20.4), two = t >= 19.9 ? 1 : 0;
    S.w3.forEach(function (o, i) {
      var v = (AW[0][i] + (AW[1][i] - AW[0][i]) * m) * in0, h = v * 190;
      o.r.setAttribute('height', h); o.r.setAttribute('y', 240 - h);
      o.n.setAttribute('y', 232 - h); o.n.textContent = v.toFixed(2);
    });
    S.u3.forEach(function (g, k) { g.setAttribute('visibility', k === two ? 'visible' : 'hidden'); });
    S.wt.forEach(function (g, k) { g.setAttribute('visibility', k === two ? 'visible' : 'hidden'); });
    S.wu.setAttribute('fill', H.mix(C.b, '#1B3A8F', m));
    S.p3.setAttribute('opacity', seg(t, 17.2, 18.0));
    S.s4.forEach(function (b) {
      var q = seg(t, 24.8 + b.i * 0.7 + b.k * 0.3, 25.7 + b.i * 0.7 + b.k * 0.3);
      b.r.setAttribute('width', b.w * q); b.n.setAttribute('opacity', q);
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
