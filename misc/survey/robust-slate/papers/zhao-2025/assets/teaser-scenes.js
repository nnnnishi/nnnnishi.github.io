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
// teaser-scenes.js — Zhao et al., DRGO (WWW 2025).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図); scenes 1 and 3 compute exp(loss / beta) weights
// for toy losses, without the distance constraint. Scene 4 plots out-of-distribution NDCG@20 from Table 1.
// Colours: orange = existing DRO, which can overweight noise; blue = DRGO.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '最悪の場合に備える学習では、<span class="A">損失の大きい雑音</span>に重みが集まることがある。', en: '' },
    { ja: '<span class="B">DRGO</span> はまず、拡散モデルで埋め込みの雑音を減らす。', en: '' },
    { ja: 'さらに<span class="B">エントロピーの項</span>を入れて、重みが極端に偏るのを防ぐ。', en: '' },
    { ja: '分布が変わったテストで、<span class="B">DRGO</span> の NDCG@20 は比べた方法の中で最も高かった。', en: '' },
    { ja: '最悪の場合に備えるときは、雑音まで重く見ない工夫が要る。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690, LS = [0.3, 0.6, 1.2], NM = ['多数派', '少数派', '雑音'];
  function soft(b) { var w = LS.map(function (l) { return Math.exp((l - 1.2) / b); }), z = w.reduce(function (p, v) { return p + v; }, 0); return w.map(function (v) { return v / z; }); }
  function bars(g, col) {
    el('line', { x1: 70, x2: 640, y1: 410, y2: 410, stroke: C.ink, 'stroke-width': 1.5 }, g);
    return LS.map(function (l, i) {
      var x = 110 + i * 180, b = el('rect', { x: x, width: 120, fill: i === 2 ? col : C.gray }, g);
      var n = el('text', { x: x + 60, 'font-size': 18, 'font-weight': 650, fill: i === 2 ? col : C.muted, 'text-anchor': 'middle' }, g);
      T(g, x + 60, 438, NM[i], { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      T(g, x + 60, 464, '損失 ' + l.toFixed(1), { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      return { b: b, n: n };
    });
  }
  function setBars(rs, w) {
    rs.forEach(function (r, i) {
      var h = w[i] * 310;
      r.b.setAttribute('height', h); r.b.setAttribute('y', 410 - h);
      r.n.setAttribute('y', 410 - h - 12); r.n.textContent = w[i].toFixed(2);
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 70, 60, '利用者の群につく重み', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b1 = bars(g1, C.a);
    S.p1 = TZ.panel(g1, PX, 150, '雑音に引きずられる', C.a, [['誤った反応の損失が', 16], ['大きい場合、最悪の', 16], ['分布を探すと、ここに', 16], ['重みが集まる', 16]]);
    TZ.note(g1, '模式図（損失は解説者が置いた値）');

    // ===== scene 2 =====
    var g2 = S.g[1], R = H.rng(11), cs = [[210, 190], [470, 180], [340, 380]];
    T(g2, 70, 60, '利用者の埋め込み（点は利用者、色は群）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.d2 = [];
    for (var i = 0; i < 66; i++) {
      var c = i % 3, a = R() * 6.283, r = 48 * Math.sqrt(R()), b = R() * 6.283, q = 70 + 60 * R();
      var x1 = cs[c][0] + r * Math.cos(a), y1 = cs[c][1] + r * Math.sin(a), noisy = i % 4 === 0;
      var x0 = noisy ? x1 + q * Math.cos(b) : x1 + 22 * Math.cos(b), y0 = noisy ? y1 + q * 0.8 * Math.sin(b) : y1 + 22 * Math.sin(b);
      S.d2.push({ x0: Math.max(80, x0), y0: Math.min(470, Math.max(95, y0)), x1: x1, y1: y1, e: el('circle', { r: 8, fill: [C.b, '#7A8798', '#0E9384'][c], 'fill-opacity': 0.75 }, g2) });
    }
    S.t2a = TZ.panel(g2, PX, 170, '雑音を除く前', C.a, [['群から離れた点が多い', 16]]);
    S.t2b = TZ.panel(g2, PX, 280, '雑音を除いた後', C.b, [['ノイズを加えて取り除く', 16], ['ことを学んだモデルで、', 16], ['埋め込みを作り直す', 16], null, ['この埋め込みで群を作る', 16]]);
    TZ.note(g2, '模式図');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 70, 60, '利用者の群につく重み', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.b3 = bars(g3, C.b);
    S.v3 = el('text', { x: PX, y: 160, 'font-size': 30, 'font-weight': 650, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 206, '', C.b, [['β：エントロピーの項の強さ', 15, C.muted], null, ['大きいほど重みは', 16], ['均等に近づく', 16], null, ['1つの群に集めると', 16], ['目的関数の値が下がる', 16]]);
    TZ.note(g3, '模式図（距離の制約がない場合の計算）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 56, '分布が変わったテストの NDCG@20', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g4, 70, 84, '縦軸の目盛りはデータごとに違う', { 'font-size': 14, fill: C.muted });
    var Y0 = 430;
    el('line', { x1: 70, x2: 650, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.s4 = [['Food（時間）', 0.0242, 0.0279, 0.0310, 4], ['KuaiRec（露出）', 0.4268, 0.4556, 0.6367, 4], ['Yelp2018（人気）', 0.0016, 0.0041, 0.0068, 4]].map(function (r, i) {
      var x = 84 + i * 194, col = [C.gray, C.a, C.b], tc = [C.muted, C.a, C.b], k = 280 / r[3];
      T(g4, x + 88, Y0 + 30, r[0], { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return r.slice(1, 4).map(function (v, j) {
        var h = v * k, b = el('rect', { x: x + j * 60, y: Y0, width: 55, height: 0, fill: col[j] }, g4), l = el('g', {}, g4);
        T(l, x + j * 60 + 27, Y0 - h - 10, v.toFixed(r[4]), { 'font-size': 14, 'font-weight': 650, fill: tc[j], 'text-anchor': 'middle' });
        return { b: b, l: l, h: h };
      });
    });
    S.p4 = TZ.panel(g4, PX + 10, 150, '', C.b, [['■ LightGCN', 16, C.muted, 600], ['■ DR-GNN（既存の DRO）', 16, C.a, 600], ['■ DRGO', 16, C.b, 600], null, ['Douban でも最も高い。', 15, C.muted], ['分布が同じ Douban では', 15, C.muted], ['AdvInfoNCE が上回る', 15, C.muted]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['雑音を減らす', '拡散モデル'], ['重みの偏りを抑える', 'エントロピー正則化']],
      venue: 'WWW 2025', title: ['Distributionally Robust Graph', 'Out-of-Distribution Recommendation', 'via Diffusion Model'], tsize: 28,
      sub: '拡散モデルを使った、分布の変化に強い分布ロバストなグラフ推薦', authors: ['Chu Zhao, Enneng Yang, Yuliang Liang,', 'Jianzhe Zhao, Guibing Guo, Xingwei Wang'], url: 'doi.org/10.1145/3696410.3714848'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    var k1 = seg(t, 1.6, 4.2), w1 = soft(0.2), eq = [1 / 3, 1 / 3, 1 / 3], e1 = seg(t, 0.5, 1.3);
    setBars(S.b1, w1.map(function (v, i) { return (eq[i] + (v - eq[i]) * k1) * e1; }));
    S.p1.setAttribute('opacity', seg(t, 3.0, 3.8));
    var k2 = seg(t, 10.2, 12.8);
    S.d2.forEach(function (d) { d.e.setAttribute('cx', d.x0 + (d.x1 - d.x0) * k2); d.e.setAttribute('cy', d.y0 + (d.y1 - d.y0) * k2); });
    S.t2a.setAttribute('opacity', seg(t, 8.8, 9.6));
    S.t2b.setAttribute('opacity', seg(t, 11.4, 12.2));
    var b = 0.2 * Math.pow(15, seg(t, 17.6, 21.0));
    setBars(S.b3, soft(b));
    S.v3.textContent = 'β = ' + b.toFixed(1);
    S.p3.setAttribute('opacity', seg(t, 17.2, 18.0));
    S.s4.forEach(function (g, i) {
      g.forEach(function (r, j) {
        var a = 24.6 + i * 1.3 + j * 0.35, k = seg(t, a, a + 0.8);
        r.b.setAttribute('height', r.h * k); r.b.setAttribute('y', 430 - r.h * k);
        r.l.setAttribute('opacity', seg(t, a + 0.6, a + 1.0));
      });
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
