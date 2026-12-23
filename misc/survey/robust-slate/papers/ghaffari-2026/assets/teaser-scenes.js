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
// teaser-scenes.js — Ghaffari, Sitaraman, Liu, Wang & Hajiesmaili, Online Learning to Rank under Corruption (KDD 2026).
// Unofficial explainer. Scenes 1 and 3 are schematics (labelled 模式図; same toy records as figure 1 of the page).
// Scene 2 restates Table 1 in words. Scene 4 plots the four reductions printed in the introduction.
// Colours: orange = corrupted clicks and what they shift; blue = calibrated mean of medians / M2UCB-V.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'クリックの割合をそのまま平均すると、<span class="A">書き換えられた記録</span>の分だけ推定がずれる。', en: '' },
    { ja: '汚れに強い既存の方法は、<span class="A">汚れがないときのリグレットが最適でなかった</span>。', en: '' },
    { ja: '論文の方法は記録を小分けにし、<span class="B">中央値の平均から魅力度を逆算する</span>。', en: '' },
    { ja: '代表的な実験で、<span class="B">M²UCB-V</span> のリグレットは比べた4つの方法より 9 割以上小さかった。', en: '' },
    { ja: '汚れの量を知らなくても、量の仮定を変えた学習を並走させ、合うものを選んでいく。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // toy records (chosen by the explainer); FLIP = indices rewritten from 1 to 0
  var REC = [1,0,0,1,0, 1,1,0,1,0, 0,0,1,0,0, 0,1,0,1,1, 0,0,1,0,0], FLIP = [3, 12, 22], MED = [0, 1, 0, 1, 0];
  var ROWS = [['CascadeUCB-V', '最適', 1, '備えがない', 0], ['FORC', '最適でない', 0, 'C が掛け算で入る', 2], ['CascadeRAC', '最適でない', 0, 'C が掛け算で入る', 2], ['CascadeCBARBAR', '最適でない', 0, 'C が足し算で入る', 2]];
  var RED = [['FTRL', 99.60], ['CascadeCBARBAR', 98.41], ['CascadeUCB-V', 97.35], ['CascadeRAC', 91.60]];

  function chip(g, x, y, v, w) {
    el('rect', { x: x, y: y, width: w, height: w, rx: 7, fill: v ? '#CFD6E0' : C.panel }, g);
    return T(g, x + w / 2, y + w / 2 + 7, String(v), { 'font-size': 19, fill: C.ink, 'text-anchor': 'middle' });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: the plain mean moves =====
    var g1 = S.g[0];
    T(g1, 70, 56, 'あるアイテムの記録（1 はクリック、0 は見られただけ）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.f1 = [];
    REC.forEach(function (v, i) {
      var x = 70 + (i % 9) * 62, y = 78 + Math.floor(i / 9) * 62;
      var c = chip(g1, x, y, v, 48);
      if (FLIP.indexOf(i) >= 0) {
        var g = el('g', {}, g1);
        el('rect', { x: x, y: y, width: 48, height: 48, rx: 7, fill: C.a }, g);
        T(g, x + 24, y + 31, '0', { 'font-size': 19, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
        S.f1.push({ g: g, c: c });
      }
    });
    T(g1, 70, 330, '平均', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 70, y: 350, width: 540, height: 40, rx: 6, fill: C.panel }, g1);
    S.b1 = el('rect', { x: 70, y: 350, width: 0, height: 40, rx: 6, fill: C.a, opacity: 0.85 }, g1);
    el('line', { x1: 70 + 216, x2: 70 + 216, y1: 340, y2: 402, stroke: C.ink, 'stroke-width': 3 }, g1);
    T(g1, 286, 428, '書き換え前 0.40', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    S.n1 = T(g1, 86, 462, '書き換え後 0.28', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 160, '3 件が書き換えられた', C.a, [['クリックが消されて', 17], ['1 が 0 になった', 17], null, ['平均はその分だけ', 17], ['下にずれる', 17]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: Table 1 in words =====
    var g2 = S.g[1];
    T(g2, 390, 72, '汚れがないときのリグレット', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 690, 72, '汚れへの備え', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    el('line', { x1: 70, x2: 890, y1: 92, y2: 92, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.s2 = ROWS.map(function (r, i) {
      var y = 112 + i * 88, g = el('g', {}, g2);
      T(g, 70, y + 38, r[0], { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      [[290, r[1], r[2]], [565, r[3], r[4]]].forEach(function (c) {
        var w = c[0] === 290 ? 200 : 250, ok = c[2];
        el('rect', { x: c[0], y: y, width: w, height: 60, rx: 10, fill: ok ? C.panel : '#FCEBDF', stroke: ok ? C.gray : C.a, 'stroke-width': 1.6 }, g);
        T(g, c[0] + w / 2, y + 37, c[1], { 'font-size': 17, 'font-weight': ok ? 400 : 650, fill: ok ? C.ink : C.a, 'text-anchor': 'middle' });
      });
      return g;
    });
    TZ.note(g2, '論文の Table 1 の整理による。C は汚れの総量');

    // ===== scene 3: blocks -> medians -> mean -> calibrate =====
    var g3 = S.g[2];
    T(g3, 70, 56, '① 5 件ずつのかたまりに分ける（オレンジは書き換えられた記録）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s3 = [0, 1, 2, 3, 4].map(function (i) {
      var y = 76 + i * 60, g = el('g', {}, g3);
      el('rect', { x: 66, y: y - 5, width: 258, height: 50, rx: 10, fill: '#fff', stroke: C.gray, 'stroke-width': 1.5 }, g);
      for (var j = 0; j < 5; j++) {
        var k = i * 5 + j, f = FLIP.indexOf(k) >= 0, x = 74 + j * 50, v = f ? 0 : REC[k];
        if (f) {
          el('rect', { x: x, y: y, width: 40, height: 40, rx: 7, fill: C.a }, g);
          T(g, x + 20, y + 27, '0', { 'font-size': 18, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
        } else chip(g, x, y, v, 40);
      }
      var m = el('g', {}, g3);
      el('path', { d: 'M334 ' + (y + 20) + ' H372', stroke: C.b, 'stroke-width': 2.5 }, m);
      el('path', { d: 'M370 ' + (y + 13) + ' L382 ' + (y + 20) + ' L370 ' + (y + 27) + ' Z', fill: C.b }, m);
      el('circle', { cx: 412, cy: y + 20, r: 21, fill: MED[i] ? C.b : '#fff', stroke: C.b, 'stroke-width': 2.5 }, m);
      T(m, 412, y + 27, String(MED[i]), { 'font-size': 20, 'font-weight': 650, fill: MED[i] ? '#fff' : C.b, 'text-anchor': 'middle' });
      return { g: g, m: m };
    });
    S.m3 = T(g3, 452, 232, '② 中央値を取る', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.r3 = el('g', {}, g3);
    T(S.r3, 70, 420, '③ 中央値の平均', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    T(S.r3, 70, 456, '0.40', { 'font-size': 26, 'font-weight': 650, fill: C.b });
    S.q3 = el('g', {}, g3);
    el('path', { d: 'M230 446 H330', stroke: C.b, 'stroke-width': 3 }, S.q3);
    el('path', { d: 'M328 437 L343 446 L328 455 Z', fill: C.b }, S.q3);
    T(S.q3, 366, 420, '④ 逆算した魅力度', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    T(S.q3, 366, 456, '0.45', { 'font-size': 26, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 150, '汚れても変わらない例', C.b, [['どのかたまりでも', 17], ['中央値は前と同じ', 17], null, ['そのままの平均なら', 17, C.a], ['0.40 が 0.28 になる', 17, C.a]]);
    TZ.note(g3, '模式図（中央値が変わらない位置に汚れを置いた）');

    // ===== scene 4: reductions printed in the introduction =====
    var g4 = S.g[3], W = 3.5;
    T(g4, 70, 56, '4 万回後の累積リグレットの減少率', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.s4 = RED.map(function (b, i) {
      var y = 88 + i * 96;
      T(g4, 226, y + 36, b[0] + ' より', { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: 240, y: y, width: 100 * W, height: 56, rx: 5, fill: C.panel }, g4);
      var r = el('rect', { x: 240, y: y, width: 0, height: 56, rx: 5, fill: C.b }, g4);
      var n = T(g4, 256, y + 36, b[1].toFixed(2) + '%', { 'font-size': 20, 'font-weight': 650, fill: '#fff' });
      return { r: r, n: n, w: b[1] * W };
    });
    S.p4 = TZ.panel(g4, PX, 150, '論文が挙げる代表的な実験', C.b, [['どのデータの、どの割合の', 16], ['汚れでの値かは', 16], ['書かれていない', 16], null, ['LastFM で汚れが 20%', 16, C.muted], ['以上のときは', 16, C.muted], ['CascadeRAC のほうが', 16, C.muted], ['わずかに小さい', 16, C.muted]]);
    TZ.note(g4, '論文の本文（1 章と 5 章）の値と記述による');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推定', '中央値の平均から逆算'], ['汚れの総量の仮定', '0、1、2、4、… を並走']],
      venue: 'KDD 2026', title: ['Online Learning to Rank under Corruption:', 'A Robust Cascading Bandits Approach'], tsize: 30,
      sub: '汚染のもとでのオンラインランキング学習', authors: ['Fatemeh Ghaffari, Siddarth Sitaraman, Xutong Liu,', 'Xuchuang Wang, Mohammad Hajiesmaili'], url: 'doi.org/10.1145/3770855.3818086'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.f1.forEach(function (f, i) {
      var k = seg(t, 2.4 + i * 0.5, 2.9 + i * 0.5);
      f.g.setAttribute('opacity', k); f.c.setAttribute('opacity', k > 0.5 ? 0 : 1);
    });
    var k1 = seg(t, 0.8, 1.8), m1 = seg(t, 3.9, 4.9);
    S.b1.setAttribute('width', (0.40 - 0.12 * m1) * 540 * k1);
    S.n1.setAttribute('opacity', m1);
    S.p1.setAttribute('opacity', seg(t, 2.8, 3.6));
    S.s2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.7 + i * 0.9, 9.4 + i * 0.9)); });
    S.s3.forEach(function (r, i) {
      r.g.setAttribute('opacity', seg(t, 16.4 + i * 0.2, 16.9 + i * 0.2));
      r.m.setAttribute('opacity', seg(t, 18.0 + i * 0.25, 18.5 + i * 0.25));
    });
    S.m3.setAttribute('opacity', seg(t, 17.8, 18.4));
    S.r3.setAttribute('opacity', seg(t, 19.6, 20.2));
    S.q3.setAttribute('opacity', seg(t, 20.4, 21.1));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.s4.forEach(function (r, i) {
      var k = seg(t, 24.8 + i * 0.7, 25.8 + i * 0.7);
      r.r.setAttribute('width', r.w * k); r.n.setAttribute('opacity', k);
    });
    S.p4.setAttribute('opacity', seg(t, 26.0, 26.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
