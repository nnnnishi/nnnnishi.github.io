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
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 1.5 }, g).textContent = o.venue;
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
// teaser-scenes.js — Wu, Küçükyavuz, two-stage stochastic programming for influence maximization.
// Unofficial explainer. Scenes 1-3 redraw the paper's 9-node example (scene 1: random live arcs, schematic;
// scene 2: values from Table 1, p = 0.9; scene 3: coefficients from eq. (10), orange ones from eq. (19)).
// Scene 4: average times (s) from Tables 4-7 of arXiv v3. Colours: orange = greedy / weak cut; blue = the paper.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '影響の広がり方は毎回違う。どの k 人から始めれば、<strong>平均で最も多くの人に届く</strong>か。', en: '' },
    { ja: '1人ずつ足す<span class="A">貪欲法</span>は最初の1人を変えられず、最適な組を逃すことがある。', en: '' },
    { ja: '<span class="B">新しく届く人数</span>を係数にした不等式で上から押さえ、最適解に届くまで足していく。', en: '' },
    { ja: '1万人を超える3つのネットワークでは、<span class="B">論文の方法</span>の平均時間が<span class="A">貪欲法</span>より短かった。', en: '' },
    { ja: '用意したシナリオの平均について、人数を守った1つの組を厳密に求める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var P = { 2: [170, 150], 1: [350, 150], 3: [530, 150], 4: [85, 330], 5: [190, 330], 6: [295, 330], 7: [405, 330], 8: [510, 330], 9: [615, 330] };
  var A = [[1, 5], [1, 6], [1, 7], [1, 8], [2, 4], [2, 5], [2, 6], [3, 7], [3, 8], [3, 9]];
  // live arcs of three made-up scenarios (indices into A), seeds 2 and 3
  var SC = [[0, 2, 4, 5, 8], [1, 5, 6, 7, 8, 9], [0, 3, 4, 7]];
  var RES = [
    ['独立カスケード', [['P2P02', 2707.9, 436.6], ['Phy-HEP', 3536.4, 814.6], ['Email-Enron', 21190.45, 4500.15]]],
    ['線形閾値', [['P2P02', 1000.3, 447.05], ['Phy-HEP', 2734, 673.85], ['Email-Enron', 10991.55, 442.35]]]
  ];
  function net(g) {
    var N = { a: [], n: {} };
    A.forEach(function (e) {
      N.a.push(el('line', { x1: P[e[0]][0], y1: P[e[0]][1], x2: P[e[1]][0], y2: P[e[1]][1], stroke: C.gray, 'stroke-width': 2 }, g));
    });
    Object.keys(P).forEach(function (k) {
      N.n[k] = el('circle', { cx: P[k][0], cy: P[k][1], r: 24, fill: '#fff', stroke: C.muted, 'stroke-width': 2 }, g);
      T(g, P[k][0], P[k][1] + 6, k, { 'font-size': 18, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    });
    return N;
  }
  function paint(c, k, fill, stroke) { c.setAttribute('fill', H.mix('#FFFFFF', fill, k)); c.setAttribute('stroke', H.mix('#5B6676', stroke, k)); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g = S.g[0];
    S.n1 = net(g);
    S.lab = [0, 1, 2].map(function (i) { return T(g, 350, 60, 'シナリオ ' + (i + 1), { 'font-size': 20, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }); });
    S.cnt = SC.map(function (a) {
      var r = { 2: 1, 3: 1 }; a.forEach(function (i) { if (r[A[i][0]]) r[A[i][1]] = 1; });
      return T(g, 350, 430, '2 と 3 から始めて ' + Object.keys(r).length + ' 人に届いた', { 'font-size': 19, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    });
    S.p1 = TZ.panel(g, PX, 150, '2段階の確率計画', C.ink, [['先に決める：起点の人', 16], ['あとで分かる：広がり方', 16], null, ['シナリオごとに届く人数を', 15, C.muted], ['数え、平均を最大にする', 15, C.muted]]);
    TZ.note(g, '模式図');

    // ===== scene 2 =====
    g = S.g[1];
    S.n2 = net(g);
    T(g, 350, 60, '2人を選ぶ（影響が伝わる確率 0.9）', { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.r2 = [T(g, 350, 430, '貪欲法：1 と、2 か 3', { 'font-size': 19, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' }), T(g, 350, 430, '最適な組：2 と 3', { 'font-size': 19, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' })];
    T(g, PX, 130, '届く人数の期待値', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.v2 = [['貪欲法', '6.68', C.a, 200], ['最適な組', '7.4', C.b, 310]].map(function (r) {
      var q = el('g', {}, g);
      T(q, PX, r[3], r[0], { 'font-size': 16, fill: r[2] });
      T(q, PX, r[3] + 46, r[1], { 'font-size': 42, 'font-weight': 650, fill: r[2] });
      return q;
    });
    TZ.note(g, '論文の例のネットワークと Table 1 の値');

    // ===== scene 3 =====
    g = S.g[2];
    S.n3 = net(g);
    T(g, 170, 104, 'S = {2}：4人に届く', { 'font-size': 17, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.co = [[1, 3, -46], [3, 4, -46], [7, 1, 54], [8, 1, 54], [9, 1, 54]].map(function (c) {
      return [T(g, P[c[0]][0], P[c[0]][1] + c[2], '5', { 'font-size': 26, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' }),
        T(g, P[c[0]][0], P[c[0]][1] + c[2], String(c[1]), { 'font-size': 26, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' })];
    });
    T(g, 190, 384, '係数 0', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    S.cap = [T(g, 350, 450, '標準的な不等式：届かない人の係数はどれも 9 − 4', { 'font-size': 18, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' }),
      T(g, 350, 450, '劣モジュラ性を使う：加えると新しく届く人数', { 'font-size': 18, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' })];
    S.p3 = TZ.panel(g, PX, 150, '遅延制約生成法', C.b, [['解いて組と上界を得る', 16], ['→ 本当の人数を数える', 16], ['→ 不等式を足して解き直す', 16], null, ['係数が小さいほど', 15, C.muted], ['上界が締まる', 15, C.muted]]);
    TZ.note(g, '模式図（すべての矢印で影響が伝わる場合）');

    // ===== scene 4 =====
    g = S.g[3];
    S.r4 = [];
    RES.forEach(function (m, i) {
      var y0 = 62 + i * 228;
      T(g, 70, y0, m[0] + 'の平均時間（秒）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      m[1].forEach(function (r, k) {
        var y = y0 + 20 + k * 60, f = 400 / 21190.45;
        T(g, 70, y + 30, r[0], { 'font-size': 16, fill: C.ink });
        [[r[1], C.a], [r[2], C.b]].forEach(function (b, j) {
          var w = Math.max(3, b[0] * f);
          S.r4.push({ i: i, k: k, j: j, w: w, e: el('rect', { x: 180, y: y + j * 22, width: 0, height: 19, rx: 2, fill: b[1] }, g),
            l: T(g, 188 + w, y + 15 + j * 22, Math.round(b[0]).toLocaleString('en-US'), { 'font-size': 15, 'font-weight': 600, fill: b[1] }) });
        });
      });
    });
    S.p4 = TZ.panel(g, PX, 150, '起点 1〜5 人の平均', C.ink, [['橙：貪欲法', 16, C.a, 600], ['青：論文の方法', 16, C.b, 600], ['（空集合の不等式を', 15, C.muted], ['先に入れた版）', 15, C.muted], null, ['約 1,900 人の UCI-message では、', 15, C.muted], ['貪欲法のほうが速かった', 15, C.muted]]);
    TZ.note(g, '論文の Table 4〜7 による');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['求めるもの', 'k 人を守った1つの組'], ['前提', 'シナリオの確率は既知']],
      venue: 'COMPUTATIONAL OPTIMIZATION AND APPLICATIONS 2018', title: ['A two-stage stochastic programming approach', 'for influence maximization in social networks'], tsize: 30,
      sub: '社会ネットワークの影響最大化に対する2段階確率計画の方法', authors: ['Hao-Hsiang Wu, Simge Küçükyavuz'], url: 'doi.org/10.1007/s10589-017-9958-x'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1: three scenarios, 2.4 s each
    var s = Math.min(2, Math.max(0, Math.floor((t - 0.6) / 2.4))), u = t - 0.6 - s * 2.4;
    var live = SC[s], hit = {};
    live.forEach(function (i) { if (A[i][0] !== 1) hit[A[i][1]] = 1; });
    S.lab.forEach(function (l, i) { l.setAttribute('opacity', i === s ? 1 : 0); });
    S.cnt.forEach(function (l, i) { l.setAttribute('opacity', i === s ? seg(u, 1.2, 1.5) : 0); });
    A.forEach(function (e, i) {
      var on = live.indexOf(i) >= 0, k = on ? seg(u, 0.2, 0.6) : 0;
      S.n1.a[i].setAttribute('stroke', H.mix('#CBD2DC', e[0] === 1 ? '#5B6676' : '#1D4ED8', k));
      S.n1.a[i].setAttribute('stroke-width', on ? 4 : 1.5); S.n1.a[i].setAttribute('stroke-dasharray', on ? '' : '4 6');
    });
    Object.keys(P).forEach(function (k) {
      if (k === '2' || k === '3') paint(S.n1.n[k], 1, '#BFD0FA', '#1D4ED8');
      else paint(S.n1.n[k], hit[k] ? seg(u, 0.8, 1.2) : 0, '#E7EEFC', '#1D4ED8');
    });
    S.p1.setAttribute('opacity', seg(t, 1.2, 2));
    // scene 2
    var gr = seg(t, 8.8, 9.3), gr2 = seg(t, 10, 10.5), sw = seg(t, 12.2, 12.8);
    paint(S.n2.n[1], gr * (1 - sw), '#F3C3A5', '#C2410C');
    S.n2.n[2].setAttribute('fill', sw ? H.mix('#F3C3A5', '#BFD0FA', sw) : H.mix('#FFFFFF', '#F3C3A5', gr2));
    S.n2.n[2].setAttribute('stroke', sw ? H.mix('#C2410C', '#1D4ED8', sw) : H.mix('#5B6676', '#C2410C', gr2));
    paint(S.n2.n[3], sw, '#BFD0FA', '#1D4ED8');
    S.r2[0].setAttribute('opacity', gr2 * (1 - sw)); S.r2[1].setAttribute('opacity', sw);
    S.v2[0].setAttribute('opacity', gr2); S.v2[1].setAttribute('opacity', sw);
    // scene 3
    paint(S.n3.n[2], 1, '#BFD0FA', '#1D4ED8');
    [4, 5, 6].forEach(function (k) { paint(S.n3.n[k], 1, '#E7EEFC', '#1D4ED8'); });
    [4, 5, 6].forEach(function (i) { S.n3.a[i].setAttribute('stroke', C.b); });
    var a = seg(t, 17, 17.5), b = seg(t, 19.6, 20.1);
    S.co.forEach(function (c) { c[0].setAttribute('opacity', a * (1 - b)); c[1].setAttribute('opacity', b); });
    S.cap[0].setAttribute('opacity', a * (1 - b)); S.cap[1].setAttribute('opacity', b);
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    // scene 4
    S.r4.forEach(function (r) {
      var q = 24.8 + r.i * 2 + r.k * 0.6 + r.j * 0.25;
      r.e.setAttribute('width', r.w * seg(t, q, q + 0.4)); r.l.setAttribute('opacity', seg(t, q + 0.3, q + 0.5));
    });
    S.p4.setAttribute('opacity', seg(t, 25, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
