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
// teaser-scenes.js — Chen et al., MA4DIV: Multi-Agent Reinforcement Learning for Search Result Diversification
// (WWW 2025). Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図; the scores are the explainer's).
// Scene 4 plots alpha-NDCG@10 of Tables 2 (TREC) and 3 (DU-DIV).
// Colours: orange = picking one document at a time / approximating the metric; blue = MA4DIV.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">1件ずつ選ぶ方法</span>では決めた順位を後から直しにくく、候補の数だけ段階が要る。', en: '' },
    { ja: '<span class="B">MA4DIV</span> では、候補の文書がそれぞれ同時に点数を選び、点数の順に並べる。', en: '' },
    { ja: '並び全体の α-NDCG を<span class="B">全員の共通の報酬</span>にして、文書ごとの価値を学習する。', en: '' },
    { ja: 'α-NDCG@10 は、DU-DIV では <span class="B">MA4DIV</span> が最も高く、TREC では3番目だった。', en: '' },
    { ja: '多様性の指標を近似せずに報酬にして、並び全体を1段階で決める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // scenes 1-3: six candidates; ORD[r] = document placed at rank r; SCORE = the integer score chosen (explainer's)
  var N = 6, SCORE = [4, 2, 6, 1, 5, 3], ORD = [2, 4, 0, 5, 1, 3];
  var SUB = '₁₂₃₄₅₆';
  // scene 4: alpha-NDCG@10
  var M = ['MMR', 'xQuAD', 'MDP-DIV', 'M²Div', 'DALETOR', 'MO4SRD', 'MA4DIV'];
  var P4 = [
    { t: 'DU-DIV', x0: 170, lo: 0.80, hi: 0.89, tk: [0.80, 0.84, 0.88], v: [0.8171, 0.8277, 0.8623, 0.8610, 0.8543, 0.8553, 0.8702] },
    { t: 'TREC', x0: 440, lo: 0.50, hi: 0.60, tk: [0.50, 0.55, 0.60], v: [0.5059, 0.5296, 0.5663, 0.5798, 0.5703, 0.5815, 0.5724] }
  ], W4 = 190;

  function doc(g, x, y, i, col, soft) {
    el('rect', { x: x, y: y, width: 96, height: 48, rx: 8, fill: soft, stroke: col, 'stroke-width': 1.7 }, g);
    T(g, x + 48, y + 31, 'd' + SUB[i], { 'font-size': 19, 'font-weight': 650, fill: col, 'text-anchor': 'middle' });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 118, 50, '候補の文書', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 498, 50, '並び', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.a1 = []; S.b1 = [];
    for (var i = 0; i < N; i++) {
      var y = 68 + i * 70, g = el('g', {}, g1);
      doc(g, 70, y, i, C.muted, C.panel); S.a1.push(g);
      el('rect', { x: 450, y: y, width: 96, height: 48, rx: 8, fill: '#F7F8FA', stroke: C.hair, 'stroke-width': 1.4 }, g1);
      T(g1, 436, y + 31, (i + 1) + '位', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    }
    ORD.forEach(function (d, r) {
      var g = el('g', {}, g1);
      el('line', { x1: 172, y1: 92 + d * 70, x2: 396, y2: 92 + r * 70, stroke: C.a, 'stroke-width': 2.4 }, g);
      doc(g, 450, 68 + r * 70, d, C.a, '#FCEBDF');
      T(g, 560, 99 + r * 70, (r + 1) + ' 段階目', { 'font-size': 15, 'font-weight': 600, fill: C.a });
      S.b1.push(g);
    });
    S.p1 = TZ.panel(g1, PX, 170, '貪欲に1件ずつ', C.a, [['その時点で最も良い', 16], ['文書を選ぶ', 16], null, ['先の選択が悪いと', 16], ['誤りが後の選択にも', 16], ['積み重なる', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 118, 50, '候補の文書', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 290, 50, '選んだ点数', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g2, 538, 50, '点数順の並び', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.s2 = []; S.o2 = [];
    for (var j = 0; j < N; j++) {
      var y2 = 68 + j * 70;
      doc(g2, 70, y2, j, C.b, C.bsoft);
      var s = el('g', {}, g2);
      el('line', { x1: 172, y1: y2 + 24, x2: 258, y2: y2 + 24, stroke: C.b, 'stroke-width': 2 }, s);
      el('circle', { cx: 290, cy: y2 + 24, r: 24, fill: C.b }, s);
      T(s, 290, y2 + 31, String(SCORE[j]), { 'font-size': 20, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
      S.s2.push(s);
      var r = ORD.indexOf(j), o = el('g', {}, g2);
      el('line', { x1: 320, y1: y2 + 24, x2: 484, y2: 92 + r * 70, stroke: '#9DB5F2', 'stroke-width': 2 }, o);
      doc(o, 490, 68 + r * 70, j, C.b, '#fff');
      S.o2.push(o);
    }
    S.p2 = TZ.panel(g2, PX, 160, '1段階で決まる', C.b, [['各文書が、検索語と', 16], ['ほかの全文書を見て', 16], ['整数の点数を選ぶ', 16], null, ['後は点数の順に', 16], ['並べ替えるだけ', 16]]);
    TZ.note(g2, '模式図（点数は解説者が置いた値）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    T(g3, 340, 44, '文書ごとの価値 Q', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.q3 = [];
    for (var k = 0; k < N; k++) {
      var x = 65 + k * 95, q = el('g', {}, g3);
      el('rect', { x: x, y: 60, width: 78, height: 50, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.7 }, q);
      T(q, x + 39, 92, 'Q' + SUB[k], { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      el('line', { x1: x + 39, y1: 114, x2: 250 + k * 36, y2: 184, stroke: C.b, 'stroke-width': 1.8 }, q);
      S.q3.push(q);
    }
    S.m3 = el('g', {}, g3);
    el('rect', { x: 200, y: 188, width: 280, height: 70, rx: 12, fill: C.b }, S.m3);
    T(S.m3, 340, 230, '混合ネットワーク', { 'font-size': 19, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    el('line', { x1: 340, y1: 262, x2: 340, y2: 306, stroke: C.b, 'stroke-width': 2.4 }, S.m3);
    el('rect', { x: 240, y: 310, width: 200, height: 56, rx: 10, fill: '#fff', stroke: C.b, 'stroke-width': 2 }, S.m3);
    T(S.m3, 340, 345, '1つの値 Q tot', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.r3 = el('g', {}, g3);
    el('line', { x1: 340, y1: 370, x2: 340, y2: 424, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, S.r3);
    T(S.r3, 356, 403, '近づける', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 170, y: 428, width: 340, height: 60, rx: 10, fill: C.panel, stroke: C.ink, 'stroke-width': 1.6 }, S.r3);
    T(S.r3, 340, 465, '報酬 R = 並び全体の α-NDCG', { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 150, '共通の報酬で学ぶ', C.b, [['報酬は並び全体に', 16], ['1つしかない', 16], null, ['混合ネットワークは', 16], ['どの Q が増えても', 16], ['減らない形にする', 16], null, ['各文書が自分の Q を', 16], ['最大にすればよい', 16]]);
    TZ.note(g3, '模式図');

    // ===== scene 4 =====
    var g4 = S.g[3];
    S.r4 = [];
    M.forEach(function (m, i) {
      var y = 108 + i * 52, last = i === 6;
      T(g4, 150, y + 5, m, { 'font-size': 16, 'font-weight': last ? 650 : 400, fill: last ? C.b : C.ink, 'text-anchor': 'end' });
    });
    P4.forEach(function (p, j) {
      function px(v) { return p.x0 + (v - p.lo) / (p.hi - p.lo) * W4; }
      T(g4, p.x0 + W4 / 2, 46, p.t, { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      p.tk.forEach(function (v) {
        el('line', { x1: px(v), y1: 84, x2: px(v), y2: 442, stroke: C.hair, 'stroke-width': 1 }, g4);
        T(g4, px(v), 464, v.toFixed(2), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      });
      p.v.forEach(function (v, i) {
        var y = 108 + i * 52, last = i === 6, g = el('g', {}, g4);
        el('circle', { cx: px(v), cy: y, r: last ? 8 : 6, fill: last ? C.b : '#8A95A5' }, g);
        T(g, px(v), y - 14, v.toFixed(4), { 'font-size': 14, 'font-weight': last ? 650 : 400, fill: last ? C.b : C.ink, 'text-anchor': 'middle' });
        S.r4.push({ g: g, i: i, j: j });
      });
    });
    T(g4, 400, 494, 'α-NDCG@10（軸は途中から）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.p4 = TZ.panel(g4, PX, 150, '2つのデータ', C.b, [['DU-DIV は', 16], ['4,473 の検索語', 16, C.ink, 600], null, ['TREC は', 16], ['198 の検索語', 16, C.ink, 600], ['過学習しやすい', 16]]);
    TZ.note(g4, '論文の Table 2、3 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['並びを決める段階', '1 段階'], ['TREC での学習時間', '20〜25 分']],
      venue: 'WWW 2025', title: ['MA4DIV: Multi-Agent Reinforcement Learning', 'for Search Result Diversification'], tsize: 28,
      sub: '検索結果の多様化のためのマルチエージェント強化学習', authors: ['Yiqun Chen, Jiaxin Mao, Yi Zhang, Dehong Ma, Long Xia,', 'Jun Fan, Daiting Shi, Zhicong Cheng, Simiu Gu, Dawei Yin'], url: 'doi.org/10.1145/3696410.3714862'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (g, r) { g.setAttribute('opacity', seg(t, 0.9 + r * 0.8, 1.4 + r * 0.8)); });
    S.a1.forEach(function (g, i) { var r = ORD.indexOf(i); g.setAttribute('opacity', 1 - 0.65 * seg(t, 0.9 + r * 0.8, 1.4 + r * 0.8)); });
    S.p1.setAttribute('opacity', seg(t, 3.0, 3.7));
    S.s2.forEach(function (g) { g.setAttribute('opacity', seg(t, 9.4, 10.2)); });
    S.o2.forEach(function (g) { g.setAttribute('opacity', seg(t, 11.4, 12.2)); });
    S.p2.setAttribute('opacity', seg(t, 10.0, 10.8));
    S.q3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.7 + i * 0.12, 17.2 + i * 0.12)); });
    S.m3.setAttribute('opacity', seg(t, 18.0, 18.7));
    S.r3.setAttribute('opacity', seg(t, 19.3, 20.0));
    S.p3.setAttribute('opacity', seg(t, 18.6, 19.4));
    S.r4.forEach(function (o) { var a = 24.7 + o.j * 1.4 + o.i * 0.2; o.g.setAttribute('opacity', seg(t, a, a + 0.4)); });
    S.p4.setAttribute('opacity', seg(t, 25.4, 26.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
