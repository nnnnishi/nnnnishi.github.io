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
// teaser-scenes.js — Huang, Wu, Küçükyavuz, MIP for a Class of Robust Submodular Maximization Problems.
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 shows the number of instances
// not solved within 1,800 s, summed by the explainer from the counts in parentheses in Table 1 (arXiv v1).
// Colours: orange = what makes it hard / baseline with cuts for all scenarios; blue = cuts for the worst one.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg, T = TZ.T;
  var CAPTIONS = [
    { ja: '評価に使う関数の候補がいくつもある。<span class="A">最悪の候補での値</span>を最大にする組を選びたい。', en: '' },
    { ja: '候補がどれも劣モジュラ関数でも、<span class="A">最小値は劣モジュラではなくなる</span>。', en: '' },
    { ja: '<span class="B">最悪の候補の不等式だけ</span>を順に足し、上界と下界が一致するまで解き直す。', en: '' },
    { ja: '水道網の 72 問のうち時間内に解けなかったのは、基準では 33 問、論文の方法では 4 問だった。', en: '' },
    { ja: '件数を増やさない1つの組のまま、最悪値を最大にする問題を厳密に解く。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40], PX = 690;
  var VAL = [0.82, 0.38, 0.66, 0.55];
  // schematic bounds per iteration (not data)
  var UB = [1.0, 0.86, 0.76, 0.69, 0.64, 0.61], LB = [0.24, 0.40, 0.40, 0.55, 0.55, 0.61];
  var RES = [['全候補の不等式', C.a, [4, 16, 13], 33], ['集合 F（最悪の候補だけ）', C.b, [0, 6, 7], 13], ['集合 F′（組も入れ替える）', C.b, [0, 1, 3], 4]];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g = S.g[0];
    T(g, 70, 90, '選ぶ組 S', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.items = [0, 1, 2, 3, 4, 5].map(function (i) {
      var y = 112 + i * 58, on = i === 0 || i === 2 || i === 5;
      var r = el('rect', { x: 70, y: y, width: 110, height: 42, rx: 9, fill: '#fff', stroke: C.gray, 'stroke-width': 1.6 }, g);
      T(g, 125, y + 27, '要素 ' + (i + 1), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
      return { r: r, on: on };
    });
    T(g, 280, 90, '候補ごとの値', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.v = VAL.map(function (v, i) {
      var y = 128 + i * 84;
      T(g, 280, y + 26, 'f' + '₁₂₃₄'.charAt(i) + '(S)', { 'font-size': 17, fill: C.ink });
      return el('rect', { x: 350, y: y, width: 0, height: 38, rx: 4, fill: C.gray }, g);
    });
    S.minl = el('line', { x1: 350 + 0.38 * 270, x2: 350 + 0.38 * 270, y1: 112, y2: 440, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g);
    S.p1 = TZ.panel(g, PX, 150, '最悪値の最大化', C.a, [['どの関数で評価されるかが', 15], ['分からないので、', 15], ['最も小さい値を大きくする', 15], null, ['制約（件数や費用）は守る', 15, C.muted]]);
    TZ.note(g, '模式図');

    // ===== scene 2 =====
    g = S.g[1];
    T(g, 70, 84, 'A は候補1の値だけを、B は候補2の値だけを 1 にする', { 'font-size': 16, fill: C.muted });
    var st = [['なし', 0, 0], ['B だけ', 0, 1], ['A だけ', 1, 0], ['A と B', 1, 1]];
    S.st = st.map(function (s, i) {
      var x = 80 + i * 140 + (i > 1 ? 40 : 0), q = el('g', {}, g);
      el('line', { x1: x, x2: x + 112, y1: 350, y2: 350, stroke: C.ink, 'stroke-width': 1.5 }, q);
      [[s[1], C.gray], [s[2], C.gray], [Math.min(s[1], s[2]), C.a]].forEach(function (b, k) {
        var h = b[0] ? 170 : 4;
        el('rect', { x: x + 4 + k * 36, y: 350 - h, width: 30, height: h, rx: 2, fill: b[1] }, q);
        T(q, x + 19 + k * 36, 374, ['f₁', 'f₂', '最小'][k], { 'font-size': 14, fill: k === 2 ? C.a : C.muted, 'text-anchor': 'middle' });
      });
      T(q, x + 56, 408, s[0], { 'font-size': 17, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      return q;
    });
    S.d1 = T(g, 206, 460, 'B を足しても 0 のまま', { 'font-size': 17, fill: C.a, 'text-anchor': 'middle' });
    S.d2 = T(g, 526, 460, 'B を足すと 1 増える', { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g, PX, 170, '劣モジュラなら逆になる', C.a, [['多く選んだあとほど、', 15], ['増分は小さくなるはず', 15], null, ['1つの関数を最大にする', 15, C.muted], ['方法はそのまま使えない', 15, C.muted]]);
    TZ.note(g, '模式図');

    // ===== scene 3 =====
    g = S.g[2];
    var X = function (k) { return 120 + k * 96; }, Y = function (v) { return 430 - v * 330; };
    el('line', { x1: 100, x2: 630, y1: 430, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g);
    el('line', { x1: 100, x2: 100, y1: 90, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g);
    T(g, 365, 466, '解き直した回数', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g, 100, 74, '最悪値', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.seg = [];
    [[UB, C.muted], [LB, C.b]].forEach(function (q) {
      for (var k = 0; k < 5; k++) S.seg.push({ k: k, e: el('line', { x1: X(k), y1: Y(q[0][k]), x2: X(k + 1), y2: Y(q[0][k + 1]), stroke: q[1], 'stroke-width': 3 }, g) });
    });
    S.dot = UB.map(function (u, k) {
      var q = el('g', {}, g);
      el('circle', { cx: X(k), cy: Y(u), r: 7, fill: C.muted }, q);
      el('circle', { cx: X(k), cy: Y(LB[k]), r: 7, fill: C.b }, q);
      return q;
    });
    T(g, 150, 98, '上界：一部の不等式だけで解いた値', { 'font-size': 15, fill: C.muted });
    T(g, 230, 350, '下界：得た組の、本当の最悪値', { 'font-size': 15, fill: C.b });
    S.p3 = TZ.panel(g, PX, 150, '不等式を順に足す', C.b, [['解いて組を得る', 15], ['→ 全候補の値を計算する', 15], ['→ 最悪の候補の不等式を', 15], ['　 足して解き直す', 15], null, ['これで最適解に届く', 15, C.ink, 600], ['（命題 2.1）', 15, C.muted]]);
    TZ.note(g, '模式図（点の位置はデータではない）');

    // ===== scene 4 =====
    g = S.g[3];
    T(g, 70, 74, '1,800 秒で解けなかった数（72 問中、α = 1 の場合）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.r = [];
    RES.forEach(function (r, i) {
      var y = 118 + i * 118, x = 70;
      T(g, 70, y, r[0], { 'font-size': 16, fill: r[1], 'font-weight': 600 });
      r[2].forEach(function (n, k) {
        if (!n) return;
        var w = n * 15;
        S.r.push({ i: i, k: k, w: w - 2, e: el('rect', { x: x, y: y + 14, width: 0, height: 44, fill: r[1], 'fill-opacity': [0.4, 1, 0.7][k] }, g),
          l: w > 40 ? T(g, x + w / 2 - 1, y + 42, String(n), { 'font-size': 16, 'font-weight': 600, fill: k ? '#fff' : C.ink, 'text-anchor': 'middle' }) : null });
        x += w;
      });
      S.r.push({ i: i, k: 3, tot: T(g, x + 14, y + 44, r[3] + ' 問', { 'font-size': 22, 'font-weight': 650, fill: r[1] }) });
    });
    S.p4 = TZ.panel(g, PX, 150, '水道網のセンサー配置', C.ink, [['左から EN2、EN3、', 15], ['BWSN1 の問題の数', 15], null, ['EN2 の一部では、', 15, C.muted], ['集合 F のほうが基準より', 15, C.muted], ['遅かった', 15, C.muted]]);
    TZ.note(g, '論文の表 1 の数を解説者が集計');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['保証の対象', '制約を守った1つの組'], ['時間内に解けない問題', '33 問 → 4 問']],
      venue: 'INFORMS JOURNAL ON OPTIMIZATION 2026', title: ['Mixed-Integer Programming for a Class of', 'Robust Submodular Maximization Problems'], tsize: 30,
      sub: '頑健な劣モジュラ最大化問題に対する混合整数計画', authors: ['Hsin-Yi Huang, Hao-Hsiang Wu, Simge Küçükyavuz'], url: 'doi.org/10.1287/ijoo.2023.0016'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.items.forEach(function (o, i) {
      if (!o.on) return;
      var k = seg(t, 0.8 + i * 0.25, 1.3 + i * 0.25);
      o.r.setAttribute('fill', H.mix('#FFFFFF', '#E7EEFC', k)); o.r.setAttribute('stroke', H.mix('#CBD2DC', '#1D4ED8', k));
    });
    S.v.forEach(function (r, i) {
      r.setAttribute('width', VAL[i] * 270 * seg(t, 2.4 + i * 0.3, 3.2 + i * 0.3));
      if (i === 1) r.setAttribute('fill', H.mix('#CBD2DC', '#C2410C', seg(t, 4.2, 4.8)));
    });
    S.minl.setAttribute('opacity', seg(t, 4.2, 4.8));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.st.forEach(function (q, i) { q.setAttribute('opacity', seg(t, 8.8 + i * 0.8 + (i > 1 ? 0.6 : 0), 9.4 + i * 0.8 + (i > 1 ? 0.6 : 0))); });
    S.d1.setAttribute('opacity', seg(t, 10.2, 10.7)); S.d2.setAttribute('opacity', seg(t, 12.4, 12.9));
    S.p2.setAttribute('opacity', seg(t, 13.0, 13.6));
    S.dot.forEach(function (d, k) { d.setAttribute('opacity', seg(t, 17 + k * 0.9, 17.4 + k * 0.9)); });
    S.seg.forEach(function (s) { s.e.setAttribute('opacity', seg(t, 17.6 + s.k * 0.9, 18 + s.k * 0.9)); });
    S.p3.setAttribute('opacity', seg(t, 17.2, 18));
    S.r.forEach(function (b) {
      var a = 24.8 + b.i * 1.3 + b.k * 0.3;
      if (b.tot) { b.tot.setAttribute('opacity', seg(t, a, a + 0.4)); return; }
      b.e.setAttribute('width', b.w * seg(t, a, a + 0.3));
      if (b.l) b.l.setAttribute('opacity', seg(t, a + 0.2, a + 0.4));
    });
    S.p4.setAttribute('opacity', seg(t, 28.6, 29.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
