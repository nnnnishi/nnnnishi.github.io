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
      var y = o.y0 + i * o.rowH, bh = (o.rowH - 14) / 2;
      T(g, o.x0 - 12, y + bh + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 2), width: 0, height: bh, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 6, y: y + k[2] * (bh + 2) + bh - 3, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.5) + k[2] * 0.25 });
      });
    });
    return items;
  }
  function renderBars(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }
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
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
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
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Morgan & Rubin, Rerandomization to Improve Covariate Balance in Experiments
// (The Annals of Statistics, 2012; IMS electronic reprint arXiv:1207.5625).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses exact values computed
// directly from Theorem 3.1 eq. (9) (v_a = P(chi^2_{k+2} <= a) / P(chi^2_k <= a)).
// Colours: orange = pure randomization / rejected draws (M > a) / conservative traditional SE;
//          blue   = accepted rerandomization (M <= a) / randomization-based inference.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '独立な共変量が10個あると、単純なランダム化でも<span class="A">40%の確率</span>で少なくとも1つに有意差が出る。', en: '' },
    { ja: '再ランダム化後に<span class="A">従来の標準誤差</span>を使うと過度に保守的になる。<span class="B">採択集合上のランダム化検定</span>が必要である。', en: '' },
    { ja: '<span class="B">マハラノビス距離 M ≤ a</span> で割当を採択すれば、不偏性と相関構造を保ったまま全共変量を均等に絞れる。', en: '' },
    { ja: '採択確率 1% の再ランダム化では共変量10個でも群間差の分散が 20.6% まで（79.4% 減）縮む。', en: '' },
    { ja: '事前の基準とランダム化検定によりランダム化の妥当性と高いバランスを両立した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: 10 covariates -> 40% chance of significant imbalance =====
    var g1 = S.g[0];
    T(g1, 60, 88, '独立な10個の共変量に対する1回のランダム化（有意水準 α = 5%）', { 'font-size': 15, fill: C.muted });
    S.cov1 = [];
    var IMB = [false, false, true, false, false, false, true, false, false, false];
    for (var i = 0; i < 10; i++) {
      var col = i % 5, row = Math.floor(i / 5);
      var x = 70 + col * 112, y = 135 + row * 120;
      var box = el('rect', { x: x, y: y, width: 96, height: 88, rx: 10, fill: '#fff', stroke: C.hair, 'stroke-width': 1.8 }, g1);
      var lb = T(g1, x + 48, y + 36, '共変量 ' + (i + 1), { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle', 'font-weight': 600 });
      var st = T(g1, x + 48, y + 64, IMB[i] ? '有意差あり' : '差なし', { 'font-size': 14, fill: IMB[i] ? C.a : C.muted, 'text-anchor': 'middle', opacity: 0 });
      S.cov1.push({ box: box, lb: lb, st: st, imb: IMB[i], i: i });
    }
    S.f1 = el('g', { opacity: 0 }, g1);
    el('rect', { x: 70, y: 392, width: 544, height: 68, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, S.f1);
    T(S.f1, 342, 422, '少なくとも1つで有意差が出る確率：1 − (1 − 0.05)¹⁰ ≈ 40%', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.f1, 342, 446, '大標本でも検定が鋭敏になるため偶然の差は無視できない', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 145, '1回抽選の限界', C.a, [
      ['平均的には釣り合うが', 15], ['1回の割当では', 15], ['偶然の偏りが起きやすい', 15, C.a, 600], null,
      ['実験前に共変量があるなら', 15], ['偏った割当のまま', 15], ['実施する理由はない', 15]
    ]);
    TZ.note(g1, '模式図（確率の式は論文1節）');

    // ===== scene 2: traditional SE vs randomization test =====
    var g2 = S.g[1];
    T(g2, 60, 88, '処置効果推定量 τ̂ の分布と推論の違い', { 'font-size': 15, fill: C.muted });
    var CX = 340, BY = 365;
    el('line', { x1: 70, x2: 610, y1: BY, y2: BY, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: CX, x2: CX, y1: 115, y2: BY, stroke: C.hair, 'stroke-width': 1.4, 'stroke-dasharray': '5 5' }, g2);
    T(g2, CX, BY + 26, '真の効果 τ', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    function bell(sig, amp) {
      var d = '';
      for (var k = 0; k <= 80; k++) {
        var x = 80 + k / 80 * 520;
        var z = (x - CX) / sig;
        var y = BY - amp * Math.exp(-0.5 * z * z);
        d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      return d;
    }
    S.c2pure = el('path', { d: bell(95, 130), fill: 'none', stroke: C.gray, 'stroke-width': 3, opacity: 0 }, g2);
    S.c2trad = el('path', { d: bell(115, 108), fill: 'none', stroke: C.a, 'stroke-width': 2.8, 'stroke-dasharray': '7 6', opacity: 0 }, g2);
    S.c2re = el('path', { d: bell(52, 220), fill: 'none', stroke: C.b, 'stroke-width': 3.5, opacity: 0 }, g2);
    S.lb2a = T(g2, 540, 275, '従来の標準誤差（過大）', { 'font-size': 14, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle', opacity: 0 });
    S.lb2b = T(g2, 470, 156, '再ランダム化の真の分布', { 'font-size': 14, fill: C.b, 'font-weight': 650, opacity: 0 });
    S.lb2c = T(g2, 130, 290, '単純ランダム化', { 'font-size': 14, fill: C.muted, opacity: 0 });
    S.box2 = el('g', { opacity: 0 }, g2);
    el('rect', { x: 80, y: 410, width: 520, height: 60, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, S.box2);
    T(S.box2, 340, 436, '同じ基準 φ(x, W) = 1 を満たす割当だけでランダム化検定', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.box2, 340, 458, '正規性の仮定なしに有意水準を保ち、精度向上を検出力へ反映', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 145, 'なぜ従来法は保守的か', C.a, [
      ['1. 真の群間分散が縮む', 15], ['2. 全体の分散が一定なので', 15], ['   群内分散がかえって増える', 15, C.a, 600], null,
      ['二重に過大な標準誤差となり', 15, C.muted], ['検出力が損なわれる', 15, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: Mahalanobis ellipse rejection sampling =====
    var g3 = S.g[2];
    T(g3, 60, 88, 'マハラノビス距離 M ≤ a による採択と引き直し', { 'font-size': 15, fill: C.muted });
    var OX = 335, OY = 295;
    el('line', { x1: 80, x2: 590, y1: OY, y2: OY, stroke: C.hair, 'stroke-width': 1.4 }, g3);
    el('line', { x1: OX, x2: OX, y1: 115, y2: 465, stroke: C.hair, 'stroke-width': 1.4 }, g3);
    T(g3, 592, OY + 22, 'X̄₁,T − X̄₁,C', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, OX + 10, 130, 'X̄₂,T − X̄₂,C', { 'font-size': 14, fill: C.muted });
    S.ell3out = el('ellipse', { cx: 0, cy: 0, rx: 195, ry: 105, fill: 'none', stroke: C.hair, 'stroke-width': 1.5, 'stroke-dasharray': '5 5', transform: 'translate(335 295) rotate(-25)' }, g3);
    S.ell3in = el('ellipse', { cx: 0, cy: 0, rx: 92, ry: 50, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.4, opacity: 0, transform: 'translate(335 295) rotate(-25)' }, g3);
    var R3 = H.rng(41), ang = -25 * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang);
    S.pts3 = [];
    for (var j = 0; j < 44; j++) {
      // sample in canonical rotated coordinates
      var u1 = (R3() + R3() + R3() - 1.5) * 1.1;
      var u2 = (R3() + R3() + R3() - 1.5) * 1.1;
      var lx = u1 * 135, ly = u2 * 74;
      var m2 = (lx / 92) * (lx / 92) + (ly / 50) * (ly / 50);
      var px = OX + lx * ca - ly * sa;
      var py = OY + lx * sa + ly * ca;
      S.pts3.push({
        el: el('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 6, fill: C.gray, opacity: 0 }, g3),
        acc: m2 <= 1.0,
        i: j
      });
    }
    S.lb3in = T(g3, OX + 102, OY - 76, 'M ≤ a を採択', { 'font-size': 15, 'font-weight': 650, fill: C.b, opacity: 0 });
    S.lb3out = T(g3, OX - 140, OY + 112, 'M > a は棄却し引き直し', { 'font-size': 14, 'font-weight': 600, fill: C.a, opacity: 0 });
    S.p3 = TZ.panel(g3, PX, 145, 'マハラノビス距離の性質', C.b, [
      ['1. 対称な基準（等サイズ）', 15], ['   → 推定量は不偏（定理2.1）', 15, C.b, 600], null,
      ['2. アフィン不変', 15], ['   → 共変量の相関を保持', 15], ['   → 全線形結合を均等削減', 15, C.b, 600], null,
      ['個別の上限設定では', 15, C.muted], ['相関構造が崩れうる', 15, C.muted]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: exact Theorem 3.1 variance reduction (p_a = 0.01) =====
    var g4 = S.g[3];
    T(g4, 60, 88, '共変量の群間差の分散（単純ランダム化 = 100% に対する比、pₐ = 0.01）', { 'font-size': 15, fill: C.muted });
    el('rect', { x: 200, y: 112, width: 14, height: 14, fill: C.a }, g4);
    T(g4, 220, 124, '単純ランダム化（100%）', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 420, y: 112, width: 14, height: 14, fill: C.b }, g4);
    T(g4, 440, 124, '再ランダム化（残り分散 vₐ）', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    S.b4 = TZ.pairs(g4, {
      x0: 200, x1: 560, v0: 0, v1: 115, y0: 155, rowH: 95, t0: 25.0, dt: 0.8,
      ticks: [0, 25, 50, 75, 100],
      fmt: function (v) { return v + '%'; },
      rows: [
        { label: '共変量 k = 5', a: 100, b: 7.8, la: '100%', lb: '7.8%（−92.2%）' },
        { label: '共変量 k = 10', a: 100, b: 20.6, la: '100%', lb: '20.6%（−79.4%）' },
        { label: '共変量 k = 20', a: 100, b: 36.0, la: '100%', lb: '36.0%（−64.0%）' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 155, '処置効果の精度', C.b, [
      ['共変量の分散削減', 15], ['100(1 − vₐ) %', 16, C.b, 650], null,
      ['推定量 τ̂ の分散削減', 15], ['100(1 − vₐ) R² %', 16, C.b, 650], null,
      ['pₐ を小さくし k を絞るほど', 15, C.muted], ['削減率は大きくなる', 15, C.muted]
    ]);
    TZ.note(g4, '定理 3.1（式 (9)）の理論式から算出');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['共変量差の分散削減', '100(1 − vₐ) %'], ['推定量の分散削減', '100(1 − vₐ) R² %']],
      venue: 'THE ANNALS OF STATISTICS 2012',
      title: ['Rerandomization to Improve', 'Covariate Balance in Experiments'],
      tsize: 30,
      sub: '実験における共変量バランスを改善するための再ランダム化',
      authors: ['Kari Lock Morgan, Donald B. Rubin'],
      url: 'doi.org/10.1214/12-AOS1008'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.cov1.forEach(function (c) {
      var k = seg(t, 0.5 + c.i * 0.16, 0.9 + c.i * 0.16);
      c.box.setAttribute('opacity', k);
      c.lb.setAttribute('opacity', k);
      var k2 = seg(t, 2.4 + c.i * 0.12, 2.8 + c.i * 0.12);
      c.st.setAttribute('opacity', k2);
      if (c.imb) {
        c.box.setAttribute('stroke', H.mix(C.hair, C.a, k2));
        c.box.setAttribute('fill', H.mix('#FFFFFF', '#FCEBDF', k2));
      }
    });
    S.f1.setAttribute('opacity', seg(t, 4.2, 5.0));
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));

    // scene 2
    S.c2pure.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.lb2c.setAttribute('opacity', seg(t, 8.8, 9.5));
    S.c2re.setAttribute('opacity', seg(t, 9.8, 10.6));
    S.lb2b.setAttribute('opacity', seg(t, 10.0, 10.7));
    S.c2trad.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.lb2a.setAttribute('opacity', seg(t, 11.2, 11.9));
    S.box2.setAttribute('opacity', seg(t, 12.4, 13.2));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));

    // scene 3
    S.pts3.forEach(function (p) {
      var k0 = seg(t, 16.5 + p.i * 0.04, 16.9 + p.i * 0.04);
      p.el.setAttribute('opacity', k0);
      var k1 = seg(t, 18.8, 19.8);
      p.el.setAttribute('fill', p.acc ? H.mix(C.gray, C.b, k1) : H.mix(C.gray, C.a, k1));
      if (!p.acc) p.el.setAttribute('opacity', k0 * (1 - 0.55 * seg(t, 20.2, 21.0)));
    });
    S.ell3in.setAttribute('opacity', seg(t, 18.2, 19.0));
    S.lb3in.setAttribute('opacity', seg(t, 19.2, 19.9));
    S.lb3out.setAttribute('opacity', seg(t, 19.5, 20.2));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));

    // scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
