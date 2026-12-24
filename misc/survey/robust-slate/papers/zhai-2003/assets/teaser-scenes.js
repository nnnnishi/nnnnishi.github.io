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
// teaser-scenes.js — Zhai, Cohen & Lafferty, Beyond Independent Relevance (SIGIR 2003). Unofficial explainer.
// Scenes 1-2: toy documents and subtopics; scene 3 evaluates the cost-based score p(Rel)(1 - rho - p(New)) for a toy
// pair; scene 4 plots Table 2 (average S-precision and WS-precision, mixed pool of documents).
// Colours: orange = ranking by independent relevance; blue = subtopic coverage / novelty.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">関連度を1件ずつ独立に測って並べる</span>と、同じサブトピックの文書が続くことがある。', en: '' },
    { ja: '覆うサブトピックを増やすのに何件かかるかを、<span class="B">最適な並び</span>と比べて評価する。', en: '' },
    { ja: '関連しない文書を見る費用の比 ρ が小さいほど、<span class="B">新しい内容の文書</span>が先に選ばれる。', en: '' },
    { ja: '関連しない文書も混ざると、<span class="B">提案手法</span>の改善はわずかで、ρ が小さいと悪化した。', en: '' },
    { ja: '文書の価値は先に見た文書で変わる。評価も並べ方も、それを前提に作る。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;
  var A = [0, 1, 2], B = [3, 4], D = [5];
  var REL = [A, A, A, B, D], OPT = [A, B, D], RR = [3, 3, 3, 5, 6], RO = [3, 5, 6];
  // scene 3 toy: X: p(Rel) 0.8, p(New) 0.1; Y: 0.6, 0.7. Plotted value = -(cost score)
  function val(rel, nw, rho) { return -rel * (1 - rho - nw); }
  // scene 4: Table 2
  var ROWS = [['関連度だけ', 0.332, 0.468, 'a'], ['提案 ρ = 1.5', 0.305, 0.456, 'b'], ['提案 ρ = 5', 0.339, 0.474, 'b'], ['フィードバック', 0.344, 0.470, 'g'], ['参考値', 0.416, 0.516, 'g']];

  function matrix(g, x0, y0, rows, color, cell, gap) {
    var seen = {};
    return rows.map(function (s, r) {
      var q = el('g', {}, g), y = y0 + r * gap;
      T(q, x0, y + cell * 0.68, (r + 1) + ' 位', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      for (var c = 0; c < 6; c++) {
        var on = s.indexOf(c) >= 0;
        el('rect', { x: x0 + 56 + c * (cell + 8), y: y, width: cell, height: cell, rx: 5, fill: on ? (seen[c] ? C.gray : color) : '#fff', stroke: on ? 'none' : C.hair, 'stroke-width': 1.5 }, q);
      }
      s.forEach(function (c) { seen[c] = 1; });
      return q;
    });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 126, 62, '6つのサブトピックのうち、文書が覆うもの', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.m1 = matrix(g1, 70, 86, REL, C.a, 54, 74);
    S.r1 = RR.map(function (v, i) { return T(g1, 530, 86 + i * 74 + 36, v + '/6', { 'font-size': 20, 'font-weight': 650, fill: C.a }); });
    T(g1, 530, 62, '覆った割合', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 180, '関連度だけの並び', C.a, [['上位の3件は', 16], ['どれも関連するが、', 16], ['覆うサブトピックが同じ', 16], null, ['灰色は、すでに上の', 16], ['文書が覆ったもの', 16]]);
    TZ.note(g1, '模式図（文書とサブトピックは解説者が置いた）');

    // ===== scene 2 =====
    var g2 = S.g[1];
    T(g2, 70, 62, 'すべてのサブトピックを覆うまでの件数', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g2, 70, 104, '関連度だけの並び', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(g2, 390, 104, '最適な並び', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.m2a = matrix(g2, 70, 122, REL, C.a, 26, 46);
    S.m2b = matrix(g2, 390, 122, OPT, C.b, 26, 46);
    S.e2a = T(g2, 70, 392, '5 件', { 'font-size': 26, 'font-weight': 650, fill: C.a });
    S.e2b = T(g2, 390, 392, '3 件', { 'font-size': 26, 'font-weight': 650, fill: C.b });
    S.e2c = T(g2, 70, 452, 'S-precision = 3 ÷ 5 = 0.6', { 'font-size': 24, 'font-weight': 650, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 150, '最適な並びとの比', C.b, [['少ない件数で覆いにくい', 16], ['話題では、最適な並びでも', 16], ['件数が多くかかる', 16], null, ['比をとれば、話題ごとの', 16], ['難しさの違いを織り込める', 16]]);
    TZ.note(g2, '模式図（文書とサブトピックは解説者が置いた）');

    // ===== scene 3 =====
    var g3 = S.g[2];
    var X = function (r) { return 120 + (r - 1) / 3 * 470; }, Y = function (v) { return 410 - v / 2.6 * 310; };
    S.X3 = X; S.Y3 = Y;
    T(g3, 70, 62, '選ばれやすさ（論文の費用の式の符号を反転した値）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('path', { d: 'M120 90 V410 H600', fill: 'none', stroke: C.ink, 'stroke-width': 1.5 }, g3);
    [1, 2, 3, 4].forEach(function (r) { T(g3, X(r), 434, String(r), { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g3, 360, 464, '費用の比 ρ（関連しない文書 ÷ 重複した文書）', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    S.lx = el('line', { x1: X(1), y1: Y(val(0.8, 0.1, 1)), stroke: C.a, 'stroke-width': 4 }, g3);
    S.ly = el('line', { x1: X(1), y1: Y(val(0.6, 0.7, 1)), stroke: C.b, 'stroke-width': 4 }, g3);
    S.cx = el('circle', { r: 9, fill: C.a }, g3); S.cy = el('circle', { r: 9, fill: C.b }, g3);
    T(g3, 150, 116, '● X：関連する確率 0.8、新しさ 0.1', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    T(g3, 150, 144, '● Y：関連する確率 0.6、新しさ 0.7', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    S.t3y = T(g3, 330, 382, '選ぶのは Y（新しい内容）', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    S.t3x = T(g3, 330, 382, '選ぶのは X（関連度が高い）', { 'font-size': 20, 'font-weight': 650, fill: C.a });
    S.p3 = TZ.panel(g3, PX, 150, '2つの費用の釣り合い', C.b, [['関連しない文書を見る', 16], ['費用と、重複した文書を', 16], ['見る費用の比で決まる', 16], null, ['ρ が大きいほど', 16], ['関連度だけの順位に', 16], ['近づく', 16]]);
    TZ.note(g3, '模式図（値は解説者が置き、論文の式で計算）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    S.r4 = [];
    [[1, 'S-precision の平均', 190], [2, 'WS-precision の平均', 440]].forEach(function (p) {
      T(g4, p[2], 62, p[1], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      ROWS.forEach(function (r, i) {
        var y = 90 + i * 74, col = r[3] === 'a' ? C.a : r[3] === 'b' ? C.b : C.muted;
        if (p[0] === 1) T(g4, 70, y + 28, r[0], { 'font-size': 15, 'font-weight': 600, fill: col });
        var b = el('rect', { x: p[2], y: y, width: 0, height: 42, rx: 4, fill: r[3] === 'g' ? C.gray : col }, g4);
        var n = T(g4, p[2] + r[p[0]] * 330 + 8, y + 28, r[p[0]].toFixed(3), { 'font-size': 17, 'font-weight': 650, fill: col });
        S.r4.push({ b: b, n: n, w: r[p[0]] * 330, i: i });
      });
    });
    S.p4 = TZ.panel(g4, PX, 160, '20 の話題での平均', C.b, [['関連度の順位の上位', 16], ['100 件を並べ替えた', 16], null, ['フィードバックは', 15, C.muted], ['検索語を広げる方法', 15, C.muted], null, ['参考値はサブトピックの', 15, C.muted], ['説明文を使った場合', 15, C.muted]]);
    TZ.note(g4, '論文の Table 2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['評価', '最適な並びとの比'], ['並べ方', '関連度と新しさ']],
      venue: 'SIGIR 2003', title: ['Beyond Independent Relevance: Methods and', 'Evaluation Metrics for Subtopic Retrieval'], tsize: 30,
      sub: '独立な関連度を超えて：サブトピック検索の方法と評価指標', authors: ['ChengXiang Zhai, William W. Cohen, John Lafferty'], url: 'doi.org/10.1145/860435.860440'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.m1.forEach(function (g, i) { var k = seg(t, 0.8 + i * 0.7, 1.3 + i * 0.7); g.setAttribute('opacity', k); S.r1[i].setAttribute('opacity', k); });
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    S.m2a.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 0.35, 9.2 + i * 0.35)); });
    S.m2b.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.8 + i * 0.35, 9.2 + i * 0.35)); });
    S.e2b.setAttribute('opacity', seg(t, 10.0, 10.4)); S.e2a.setAttribute('opacity', seg(t, 10.7, 11.1));
    S.e2c.setAttribute('opacity', seg(t, 11.6, 12.2)); S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    var r = 1 + 3 * seg(t, 17.6, 22.4), vx = val(0.8, 0.1, r), vy = val(0.6, 0.7, r);
    S.lx.setAttribute('x2', S.X3(r)); S.lx.setAttribute('y2', S.Y3(vx)); S.cx.setAttribute('cx', S.X3(r)); S.cx.setAttribute('cy', S.Y3(vx));
    S.ly.setAttribute('x2', S.X3(r)); S.ly.setAttribute('y2', S.Y3(vy)); S.cy.setAttribute('cx', S.X3(r)); S.cy.setAttribute('cy', S.Y3(vy));
    S.t3x.setAttribute('opacity', vx > vy ? 1 : 0); S.t3y.setAttribute('opacity', vx > vy ? 0 : 1);
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.r4.forEach(function (q) {
      var a = 24.8 + q.i * 0.7;
      q.b.setAttribute('width', q.w * seg(t, a, a + 0.8)); q.n.setAttribute('opacity', seg(t, a + 0.6, a + 0.9));
    });
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
