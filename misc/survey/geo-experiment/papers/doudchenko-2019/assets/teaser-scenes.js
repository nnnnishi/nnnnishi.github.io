// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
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
      var y = o.y0 + i * o.rowH, bh = (o.rowH - 18) / 2;
      T(g, o.x0 - 12, y + bh + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 3), width: 0, height: bh, rx: 3, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 8, y: y + k[2] * (bh + 3) + bh - 4, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.65) + k[2] * 0.25 });
      });
    });
    return items;
  }
  function renderBars(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.65))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.45, b.t0 + 0.85));
    });
  }
  function title(g, o) {
    var n = o.cards.length, w = 310, gap = 50, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 218 + i * 38, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 218 + o.title.length * 38;
    T(g, 480, y + 4, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 48 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 58 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Doudchenko, Gilinson, Taylor & Wernerfelt,
// Designing Experiments with Synthetic Controls (Working Paper, 2019).
// Unofficial explainer. Scenes 1-3 are schematics (模式図).
// Scene 4 uses exact values from Table 1 (101 countries, 14-day horizon).
// Colours: orange = random unit selection / high-FPR risk; blue = power-curve / MSE selection.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '処置する国を<span class="A">無作為に選ぶと</span>、約2割（19/101か国）で偽陽性率が 5% を超え最大 50% に達した。', en: '' },
    { ja: '候補国の過去データに偽の介入を加え、Lasso と過去日付の並べ替えで 95% 信頼区間を作る。', en: '' },
    { ja: '多数の開始日と効果量で<span class="B">検出力曲線</span>を描き、1国なら最小 MSE 等、複数国なら焼きなまし法で選ぶ。', en: '' },
    { ja: 'Facebook の 101 か国・14 日間の評価で、最小 MSE の国を選ぶと MDE を 41%・偏りを 75% 減らせた。', en: '' },
    { ja: '合成コントロール法を事後分析から「処置単位を選ぶ実験設計」へと広げた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: 101 candidate countries grid, 19 with FPR > 5% =====
    var g1 = S.g[0];
    T(g1, 60, 86, '候補となる 101 か国のうち、19 か国（約 2 割）は偽陽性率が 5% 超', { 'font-size': 16, fill: C.ink, 'font-weight': 650 });
    S.cells1 = [];
    // deterministic spread of 19 high-FPR countries out of 101
    var badSet = { 3: 1, 7: 1, 14: 1, 19: 1, 24: 1, 31: 1, 36: 1, 42: 1, 48: 1, 53: 1, 59: 1, 64: 1, 71: 1, 76: 1, 82: 1, 87: 1, 92: 1, 96: 1, 100: 1 };
    for (var i = 0; i < 101; i++) {
      var col = i % 13, row = Math.floor(i / 13);
      var x = 64 + col * 41, y = 114 + row * 38;
      var rect = el('rect', { x: x, y: y, width: 33, height: 30, rx: 5, fill: C.panel, stroke: C.hair, 'stroke-width': 1.2 }, g1);
      S.cells1.push({ r: rect, bad: !!badSet[i], i: i });
    }
    el('rect', { x: 64, y: 432, width: 16, height: 16, rx: 3, fill: C.a }, g1);
    T(g1, 88, 445, '偽陽性率 > 5% の国（19 / 101 か国）', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 356, y: 432, width: 16, height: 16, rx: 3, fill: C.panel, stroke: C.hair, 'stroke-width': 1.2 }, g1);
    T(g1, 380, 445, 'FPR ≤ 5% の国', { 'font-size': 14, fill: C.muted });

    S.p1 = TZ.panel(g1, PX, 155, '無作為・所与のリスク', C.a, [
      ['国ごとの予測の難しさに', 15],
      ['大きな差がある', 15],
      null,
      ['最大で偽陽性率 50%・', 15, C.a, 600],
      ['偏り 10% に達する国も', 15, C.a, 600],
      null,
      ['実験前に処置国を選ぶ', 15, C.muted],
      ['設計が必要になる', 15, C.muted]
    ]);
    TZ.note(g1, '模式図（19/101 か国・最大 50% は論文 5 節の値）');

    // ===== scene 2: simulated fake intervention + Lasso SC + permutation CI =====
    var g2 = S.g[1];
    var X0 = 80, X1 = 605, YB = 405, N2 = 54, SP2 = 34;
    function x2(k) { return X0 + k / (N2 - 1) * (X1 - X0); }
    el('line', { x1: X0, x2: X1, y1: YB, y2: YB, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: x2(SP2), x2: x2(SP2), y1: 110, y2: YB, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, g2);
    T(g2, (X0 + x2(SP2)) / 2, 98, '学習期間（Lasso 最大12変数）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, (x2(SP2) + X1) / 2, 98, '偽の介入期間', { 'font-size': 14, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle' });

    var R2 = H.rng(31);
    var dRaw = '', dShift = '', dSc = '', ciUp = [], ciDn = [];
    for (var j = 0; j < N2; j++) {
      var base = 295 - 1.1 * j + 16 * Math.sin(j / 4) + 7 * (R2() - 0.5);
      dRaw += (j ? 'L' : 'M') + x2(j).toFixed(1) + ' ' + base.toFixed(1);
      if (j >= SP2) {
        var sh = base - 58;
        dShift += (j === SP2 ? 'M' : 'L') + x2(j).toFixed(1) + ' ' + sh.toFixed(1);
        var scy = base + 3 * (R2() - 0.5);
        dSc += (j === SP2 ? 'M' : 'L') + x2(j).toFixed(1) + ' ' + scy.toFixed(1);
        ciUp.push(x2(j).toFixed(1) + ',' + (scy - 22).toFixed(1));
        ciDn.unshift(x2(j).toFixed(1) + ',' + (scy + 22).toFixed(1));
      }
    }
    S.raw2 = el('path', { d: dRaw, fill: 'none', stroke: C.ink, 'stroke-width': 2.8, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g2);
    S.shift2 = el('path', { d: dShift, fill: 'none', stroke: C.b, 'stroke-width': 3.2, opacity: 0 }, g2);
    S.shLab2 = T(g2, X1, 152, '偽の介入（例：+e%）', { 'font-size': 14, fill: C.b, 'font-weight': 600, 'text-anchor': 'end', opacity: 0 });
    S.ci2 = el('polygon', { points: ciUp.concat(ciDn).join(' '), fill: C.bsoft, opacity: 0 }, g2);
    S.sc2 = el('path', { d: dSc, fill: 'none', stroke: C.a, 'stroke-width': 2.4, 'stroke-dasharray': '6 5', opacity: 0 }, g2);
    S.scLab2 = T(g2, X1, 310, '合成コントロール + 95% 並べ替え区間', { 'font-size': 14, fill: C.a, 'font-weight': 600, 'text-anchor': 'end', opacity: 0 });

    S.p2 = TZ.panel(g2, PX, 155, '過去データでの検証', C.b, [
      ['過去の開始日を選び', 15],
      ['人工的な効果を上乗せ', 15],
      null,
      ['95% 区間（過去日付の', 15],
      ['残差分布）から出れば検出', 15, C.b, 600],
      null,
      ['開始日と効果量を変えて', 15, C.muted],
      ['何度も繰り返す', 15, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: U-shaped power curve =====
    var g3 = S.g[2];
    var CX0 = 110, CX1 = 590, CY0 = 400, CY1 = 120;
    function qx(e) { return CX0 + (e + 10) / 20 * (CX1 - CX0); }
    function qy(p) { return CY0 - p * (CY0 - CY1); }
    el('line', { x1: CX0, x2: CX1, y1: CY0, y2: CY0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: qx(0), x2: qx(0), y1: CY0, y2: CY1, stroke: C.hair, 'stroke-width': 1.4 }, g3);
    el('line', { x1: CX0, x2: CX1, y1: qy(0.8), y2: qy(0.8), stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, g3);
    T(g3, CX0 + 6, qy(0.8) - 8, '検出力 80%（MDE の基準）', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    el('line', { x1: CX0, x2: CX1, y1: qy(0.05), y2: qy(0.05), stroke: C.a, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }, g3);
    T(g3, CX1, qy(0.05) - 8, '許容偽陽性率 5%', { 'font-size': 13, fill: C.a, 'text-anchor': 'end' });
    [-10, -5, 0, 5, 10].forEach(function (v) {
      T(g3, qx(v), CY0 + 24, (v > 0 ? '+' : '') + v + '%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g3, CX1, CY0 + 48, '効果量（%）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, CX0 - 6, CY1 - 16, '棄却率（検出力）', { 'font-size': 14, fill: C.muted });

    // Good country (tight U-curve) vs poor country (wide/biased)
    var dGood = '', dBad = '';
    for (var e = -10; e <= 10; e += 0.5) {
      var pg = 1 / (1 + Math.exp(-(Math.abs(e) - 3.6) * 1.45));
      if (Math.abs(e) < 0.6) pg = 0.01;
      var pb = 1 / (1 + Math.exp(-(Math.abs(e - 1.5) - 6.8) * 0.7));
      if (pb < 0.18) pb = 0.18;
      dGood += (e === -10 ? 'M' : 'L') + qx(e).toFixed(1) + ' ' + qy(pg).toFixed(1);
      dBad += (e === -10 ? 'M' : 'L') + qx(e).toFixed(1) + ' ' + qy(pb).toFixed(1);
    }
    S.bad3 = el('path', { d: dBad, fill: 'none', stroke: C.a, 'stroke-width': 2.8, 'stroke-dasharray': '7 5', opacity: 0 }, g3);
    S.good3 = el('path', { d: dGood, fill: 'none', stroke: C.b, 'stroke-width': 3.6, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g3);
    S.mde3 = el('line', { x1: qx(-4.5), x2: qx(4.5), y1: qy(0.8), y2: qy(0.8), stroke: C.b, 'stroke-width': 5, opacity: 0 }, g3);
    S.mdeLab3 = T(g3, qx(0), qy(0.8) + 24, '80% 検出力の幅が狭い候補を選ぶ', { 'font-size': 14, fill: C.b, 'font-weight': 650, 'text-anchor': 'middle', opacity: 0 });
    S.badLab3 = T(g3, qx(6.2), qy(0.45), '偏り・偽陽性率が高い国', { 'font-size': 14, fill: C.a, 'font-weight': 600, opacity: 0 });

    S.p3 = TZ.panel(g3, PX, 155, '検出力曲線と探索', C.b, [
      ['e = 0 の高さ：偽陽性率', 15],
      ['80% との交点：MDE', 15, C.b, 600],
      null,
      ['複数国を選ぶときは', 15],
      ['国間の共分散も考慮し', 15],
      ['焼きなまし法で最適探索', 15, C.b, 600]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Table 1 exact results (101 countries, 14 days) =====
    var g4 = S.g[3];
    T(g4, 60, 88, 'Facebook 101 か国・14 日間での比較（無作為選定 vs MSE 最小の国）', { 'font-size': 16, fill: C.ink, 'font-weight': 650 });
    el('rect', { x: 210, y: 108, width: 14, height: 14, rx: 3, fill: C.a }, g4);
    T(g4, 230, 120, '全 101 か国平均（無作為選定）', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 455, y: 108, width: 14, height: 14, rx: 3, fill: C.b }, g4);
    T(g4, 475, 120, 'MSE 最小の国', { 'font-size': 14, fill: C.b, 'font-weight': 600 });

    S.b4 = TZ.pairs(g4, {
      x0: 215, x1: 565, v0: 0, v1: 7.0, y0: 145, rowH: 92, t0: 24.8, dt: 0.75,
      ticks: [0, 2, 4, 6],
      fmt: function (v) { return v + '%'; },
      rows: [
        { label: '最小検出効果 MDE', a: 6.13, la: '6.13%', b: 3.63, lb: '3.63%（−41%）' },
        { label: '偽陽性率 FPR', a: 4.22, la: '4.22%', b: 0, lb: '0%' },
        { label: '偏りの絶対値', a: 1.35, la: '1.35%', b: 0.34, lb: '0.34%（−75%）' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 160, '選定の利得（表 1）', C.b, [
      ['MDE を 41% 削減', 15, C.b, 600],
      ['偏りを 75% 削減', 15, C.b, 600],
      ['偽陽性率 4.22% → 0%', 15, C.b, 600],
      null,
      ['MDE > 10% の国を 10% で', 15, C.muted],
      ['打ち切った控えめな評価', 15, C.muted]
    ]);
    TZ.note(g4, '論文 表 1 の値（101 か国・14 日間）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['最小検出効果（MDE）', '6.13% → 3.63%（−41%）'], ['偏りの絶対値', '1.35% → 0.34%（−75%）']],
      venue: 'WORKING PAPER 2019',
      title: ['Designing Experiments', 'with Synthetic Controls'],
      tsize: 32,
      sub: '合成コントロール法を用いる実験の設計',
      authors: ['Nick Doudchenko, David Gilinson, Sean Taylor, Nils Wernerfelt'],
      url: 'Wharton Mack Institute PDF (R package: countrytestr)'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.cells1.forEach(function (c) {
      if (c.bad) {
        var k = seg(t, 1.4 + (c.i % 19) * 0.14, 2.0 + (c.i % 19) * 0.14);
        c.r.setAttribute('fill', H.mix(C.panel, C.a, k));
        c.r.setAttribute('stroke', H.mix(C.hair, C.a, k));
      }
    });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));

    // Scene 2
    S.raw2.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 8.6, 10.6)));
    S.shift2.setAttribute('opacity', seg(t, 10.7, 11.4));
    S.shLab2.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.ci2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.sc2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.scLab2.setAttribute('opacity', seg(t, 12.2, 12.8));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));

    // Scene 3
    S.bad3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.badLab3.setAttribute('opacity', seg(t, 17.3, 18.0));
    S.good3.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 18.0, 20.2)));
    S.mde3.setAttribute('opacity', seg(t, 20.2, 20.8));
    S.mdeLab3.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));

    // Scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
