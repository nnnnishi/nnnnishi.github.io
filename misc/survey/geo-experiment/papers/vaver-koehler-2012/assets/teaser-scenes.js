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
      var y = o.y0 + i * o.rowH, bh = o.single ? o.rowH - 18 : (o.rowH - 14) / 2;
      T(g, o.x0 - 12, y + (o.single ? bh / 2 + 5 : bh + 6), r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, o.single ? 0 : 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 2), width: 0, height: bh, rx: 3, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 8, y: y + k[2] * (bh + 2) + bh / 2 + 5, 'font-size': 15, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.45) + (o.single ? 0 : k[2] * 0.25) });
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
      el('text', { x: 480, y: 218 + i * 38, 'font-size': o.tsize || 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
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
// teaser-scenes.js — Vaver & Koehler, Periodic Measurement of Advertising
// Effectiveness Using Multiple-Test-Period Geo Experiments (Google, 2012).
// Unofficial explainer. Scenes 1-3 are schematics (模式図).
// Scene 4 uses exact values from Table 3 (isolated 18-day measurement, budget 2B).
// Colours: orange = single-test-period experiment; blue = multiple-test-period rotation.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">単発の地域実験</span>を繰り返すと毎回テスト前期間が挟まり、測定の頻度と効率が落ちる。', en: '' },
    { ja: '地域を M 群に分けて処置を順に回し、<span class="B">前の試験期間を次のテスト前期間に兼ねる</span>。', en: '' },
    { ja: '期間の境目で減額と復帰が同時に起き、回帰に効く広告費の差が<span class="B">実質2倍</span>になって区間が縮む。', en: '' },
    { ja: '18日間の単発測定でも、切替を増やすと 95% 信頼区間の半幅が 1.10 から 0.64 へ縮んだ。', en: '' },
    { ja: '割当を順に回す複数試験期間の設計が、継続測定でも単発測定でも精度を高める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: isolated single-test-period series =====
    var g1 = S.g[0];
    T(g1, 60, 88, '単発の地域実験を繰り返す場合（2回の測定）', { 'font-size': 16, fill: C.a, 'font-weight': 650 });
    var xs1 = [60, 195, 330, 465];
    var labs1 = ['テスト前 1', '試験期間 1', 'テスト前 2', '試験期間 2'];
    var isTest1 = [false, true, false, true];
    S.blk1 = [];
    for (var i = 0; i < 4; i++) {
      var r = el('rect', {
        x: xs1[i], y: 155, width: 128, height: 110, rx: 8,
        fill: isTest1[i] ? '#FCEBDF' : C.panel,
        stroke: isTest1[i] ? C.a : C.hair, 'stroke-width': isTest1[i] ? 2 : 1.5,
        opacity: 0
      }, g1);
      var lb = T(g1, xs1[i] + 64, 204, labs1[i], { 'font-size': 15, 'font-weight': 600, fill: isTest1[i] ? C.a : C.muted, 'text-anchor': 'middle', opacity: 0 });
      var sub = T(g1, xs1[i] + 64, 234, isTest1[i] ? '測定（予算 B）' : '待機のみ', { 'font-size': 14, fill: isTest1[i] ? C.a : C.muted, 'text-anchor': 'middle', opacity: 0 });
      S.blk1.push({ r: r, lb: lb, sub: sub, i: i });
    }
    S.br1a = el('path', { d: 'M60 285 v10 h263 v-10', fill: 'none', stroke: C.a, 'stroke-width': 2, opacity: 0 }, g1);
    S.br1b = el('path', { d: 'M330 285 v10 h263 v-10', fill: 'none', stroke: C.a, 'stroke-width': 2, opacity: 0 }, g1);
    S.lb1a = T(g1, 191, 322, '測定 1', { 'font-size': 15, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle', opacity: 0 });
    S.lb1b = T(g1, 461, 322, '測定 2', { 'font-size': 15, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle', opacity: 0 });
    S.p1 = TZ.panel(g1, PX, 160, '単発実験の無駄', C.a, [
      ['測定のたびに独立した', 15],
      ['テスト前期間が要る', 15],
      null,
      ['広告費を元に戻す', 15, C.muted],
      ['復帰の情報が使われない', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: rotation across 3 geo-groups =====
    var g2 = S.g[1];
    T(g2, 60, 88, '複数試験期間の地域実験（3つの地域群で順に回す）', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    var colX = [148, 240, 332, 424, 516];
    var colW = 86;
    var colNames = ['テスト前 0', '期間 1', '期間 2', '期間 3', '期間 4'];
    for (var c = 0; c < 5; c++) {
      T(g2, colX[c] + colW / 2, 134, colNames[c], { 'font-size': 14, fill: c === 0 ? C.muted : C.b, 'font-weight': c === 0 ? 400 : 600, 'text-anchor': 'middle' });
      el('line', { x1: colX[c], x2: colX[c], y1: 146, y2: 396, stroke: C.hair, 'stroke-width': 1 }, g2);
    }
    var rowY = [190, 275, 360];
    for (var rr = 0; rr < 3; rr++) {
      T(g2, 136, rowY[rr] + 5, '地域群 ' + (rr + 1), { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      el('line', { x1: 148, x2: 602, y1: rowY[rr], y2: rowY[rr], stroke: C.gray, 'stroke-width': 2 }, g2);
    }
    S.rot2 = [0, 1, 2].map(function (k) {
      var x = colX[k + 1] + 4, y = rowY[k];
      var rect = el('rect', { x: x, y: y, width: colW - 8, height: 34, rx: 5, fill: C.b, opacity: 0 }, g2);
      var lbl = T(g2, x + (colW - 8) / 2, y + 22, '減額', { 'font-size': 14, fill: '#fff', 'font-weight': 600, 'text-anchor': 'middle', opacity: 0 });
      var up = T(g2, colX[k + 2] + colW / 2, y - 10, '復帰 (+)', { 'font-size': 14, fill: C.b, 'font-weight': 600, 'text-anchor': 'middle', opacity: 0 });
      return { rect: rect, lbl: lbl, up: up, k: k };
    });
    S.hi2 = el('rect', { x: colX[2] - 2, y: 146, width: colW + 4, height: 250, rx: 8, fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '6 4', opacity: 0 }, g2);
    S.p2 = TZ.panel(g2, PX, 160, 'ローテーション設計', C.b, [
      ['各期間で 1/M 群だけ', 15],
      ['広告費を変える', 15],
      null,
      ['期間 2 では 群1が復帰・', 15, C.b, 600],
      ['群2が減額を同時に観測', 15, C.b, 600],
      null,
      ['全地域に同じ条件が回る', 15, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: doubled leverage in regression =====
    var g3 = S.g[2];
    var A0 = 110, A1 = 590, B0 = 420, B1 = 110;
    var MIDX = (A0 + A1) / 2, MIDY = (B0 + B1) / 2;
    function qx(d) { return MIDX + d / 10 * ((A1 - A0) / 2); }
    function qy(v) { return MIDY - v / 8 * ((B0 - B1) / 2); }
    el('line', { x1: A0, x2: A1, y1: MIDY, y2: MIDY, stroke: C.hair, 'stroke-width': 1.5 }, g3);
    el('line', { x1: MIDX, x2: MIDX, y1: B0, y2: B1, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: A0, x2: A1, y1: B0, y2: B0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, A1, B0 + 28, '広告費の差 δᵢ,ⱼ（左：減額 / 右：復帰）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, MIDX + 8, B1 + 14, '反応の変化（季節補正後）', { 'font-size': 14, fill: C.muted });

    var R3 = H.rng(19);
    S.ptsC3 = [];
    for (var c3 = 0; c3 < 8; c3++) {
      S.ptsC3.push(el('circle', { cx: qx((R3() - 0.5) * 0.5), cy: qy((R3() - 0.5) * 1.4), r: 6.5, fill: C.gray, opacity: 0 }, g3));
    }
    S.ptsNeg3 = [];
    for (var n3 = 0; n3 < 8; n3++) {
      var dn = -(3 + R3() * 5.8);
      S.ptsNeg3.push(el('circle', { cx: qx(dn), cy: qy(0.68 * dn + (R3() - 0.5) * 1.4), r: 7, fill: C.a, opacity: 0 }, g3));
    }
    S.ptsPos3 = [];
    for (var p3 = 0; p3 < 8; p3++) {
      var dp = 3 + R3() * 5.8;
      S.ptsPos3.push(el('circle', { cx: qx(dp), cy: qy(0.68 * dp + (R3() - 0.5) * 1.4), r: 7, fill: C.b, opacity: 0 }, g3));
    }
    S.ln3a = el('line', { x1: qx(-9), y1: qy(-9 * 0.68), x2: qx(0), y2: qy(0), stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '7 5', opacity: 0 }, g3);
    S.ln3b = el('line', { x1: qx(-9), y1: qy(-9 * 0.68), x2: qx(9), y2: qy(9 * 0.68), stroke: C.b, 'stroke-width': 4, opacity: 0 }, g3);
    S.lb3 = T(g3, qx(8.8), qy(8.8 * 0.68) - 14, '傾き β₂ = ROAS（区間縮小）', { 'font-size': 15, fill: C.b, 'font-weight': 650, 'text-anchor': 'end', opacity: 0 });
    S.p3 = TZ.panel(g3, PX, 160, 'レバレッジが2倍', C.b, [
      ['単発実験：片側のみ', 15, C.a, 600],
      ['（減額群と対照群）', 15, C.muted],
      null,
      ['複数期間：両側で推定', 15, C.b, 600],
      ['（減額群と復帰群）', 15, C.b],
      null,
      ['q = 1/3 で区間は 1/√3', 15, C.ink, 600]
    ]);
    TZ.note(g3, '模式図（傾き β₂ が ROAS）');

    // ===== scene 4: Table 3 isolated 18-day measurement results =====
    var g4 = S.g[3];
    T(g4, 60, 88, '単発測定（18日間・総予算 2B・遅れ ν = 0）の 95% 信頼区間半幅', { 'font-size': 16, fill: C.ink, 'font-weight': 650 });
    S.b4 = TZ.pairs(g4, {
      x0: 215, x1: 580, v0: 0, v1: 1.25, y0: 130, rowH: 62, t0: 24.8, dt: 0.45,
      ticks: [0, 0.4, 0.8, 1.2], single: true,
      rows: [
        { label: '1期間 × 18日（単発）', a: 1.10, la: '1.10（2.00B）' },
        { label: '2期間 × 9日', b: 0.84, lb: '0.84（3.00B）' },
        { label: '3期間 × 6日', b: 0.75, lb: '0.75（3.33B）' },
        { label: '6期間 × 3日', b: 0.70, lb: '0.70（3.67B）' },
        { label: '18期間 × 1日', b: 0.64, lb: '0.64（3.89B）' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 160, '切替の効果（表 3）', C.b, [
      ['同じ総予算 2B でも', 15],
      ['切替を増やすとレバレッジ', 15],
      ['が 2B → 4B に近づく', 15, C.b, 600],
      null,
      ['ただし遅れ ν > 0 があると', 15, C.a, 600],
      ['切替過多で区間は広がる', 15, C.a]
    ]);
    TZ.note(g4, '論文 表 3 の値（括弧内は広告費のレバレッジ）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['広告費のレバレッジ', '切替で最大 2 倍'], ['同じ処置割合 q = 1/3', '信頼区間 1/√3 に縮小']],
      venue: 'GOOGLE TECHNICAL REPORT 2012',
      title: ['Periodic Measurement of Advertising Effectiveness', 'Using Multiple-Test-Period Geo Experiments'],
      tsize: 26,
      sub: '複数試験期間の地域実験による広告効果の定期的な測定',
      authors: ['Jon Vaver, Jim Koehler'],
      url: 'research.google/pubs/pub38356'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.blk1.forEach(function (b) {
      var k = seg(t, 0.8 + b.i * 0.75, 1.3 + b.i * 0.75);
      b.r.setAttribute('opacity', k);
      b.lb.setAttribute('opacity', k);
      b.sub.setAttribute('opacity', k);
    });
    S.br1a.setAttribute('opacity', seg(t, 3.8, 4.4));
    S.lb1a.setAttribute('opacity', seg(t, 3.8, 4.4));
    S.br1b.setAttribute('opacity', seg(t, 4.3, 4.9));
    S.lb1b.setAttribute('opacity', seg(t, 4.3, 4.9));
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));

    // Scene 2
    S.rot2.forEach(function (r) {
      var k1 = seg(t, 8.8 + r.k * 1.1, 9.4 + r.k * 1.1);
      r.rect.setAttribute('opacity', k1);
      r.lbl.setAttribute('opacity', k1);
      r.up.setAttribute('opacity', seg(t, 9.6 + r.k * 1.1, 10.2 + r.k * 1.1));
    });
    S.hi2.setAttribute('opacity', seg(t, 12.6, 13.3));
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));

    // Scene 3
    S.ptsC3.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 16.6 + i * 0.08, 17.0 + i * 0.08)); });
    S.ptsNeg3.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 17.3 + i * 0.08, 17.7 + i * 0.08)); });
    S.ln3a.setAttribute('opacity', seg(t, 18.2, 18.8));
    S.ptsPos3.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 19.3 + i * 0.08, 19.7 + i * 0.08)); });
    S.ln3b.setAttribute('opacity', seg(t, 20.3, 21.0));
    S.lb3.setAttribute('opacity', seg(t, 20.8, 21.4));
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));

    // Scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
