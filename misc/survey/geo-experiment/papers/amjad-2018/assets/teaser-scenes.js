// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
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
  // paired horizontal bars (orange vs blue) on a common linear axis
  // o: {x0, x1, v0, v1, y0, rowH, rows:[{label, a, b, la, lb}], t0, dt, ticks:[..], fmt}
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
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades };
})();

// =====================================================================
// teaser-scenes.js — Amjad, Shah & Shen, Robust Synthetic Control (JMLR, 2018).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図).
// Scene 4 uses exact numbers from Table 2 (p. 27, synthetic simulations, N=100, T=2000).
// Colours: orange = missing/noisy observations & un-denoised error; blue = SVT denoising & RSC.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '対照地域のデータに<span class="A">欠測やノイズ</span>があると、そのまま回帰しても反実仮想が大きくぶれる。', en: '' },
    { ja: '対照行列の特異値を並べると、真の信号は<span class="B">少数の大きな特異値</span>に集まり、残りは<span class="A">ノイズ</span>になる。', en: '' },
    { ja: 'Step 1 で<span class="B">低ランク行列 M̂</span>を復元し、Step 2 の回帰で重み β̂ を学んで介入後を予測する。', en: '' },
    { ja: '合成データの実験では特異値閾値処理で<span class="B">汎化誤差</span>が<span class="A">ノイズ除去なし</span>の約3分の1に下がった。', en: '' },
    { ja: '特異値閾値処理でノイズと欠測に強い合成コントロールを構成し、有限標本の誤差上界も示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: noisy & missing donor matrix =====
    var g1 = S.g[0];
    T(g1, 80, 92, '対照群の観測行列 X（単位 × 時点）', { 'font-size': 15, fill: C.muted });
    var rows = 7, cols = 10, cw = 48, ch = 38, gx0 = 80, gy0 = 120;
    var R1 = H.rng(19);
    S.cells1 = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var miss = (r * 7 + c * 3) % 5 === 0 || (r === 2 && c === 6) || (r === 5 && c === 2);
        var noisy = !miss && R1() > 0.45;
        var x = gx0 + c * (cw + 4), y = gy0 + r * (ch + 4);
        var rect = el('rect', { x: x, y: y, width: cw, height: ch, rx: 5, fill: '#F2F4F7', stroke: C.hair, 'stroke-width': 1.2 }, g1);
        var mark = null;
        if (miss) {
          mark = T(g1, x + cw / 2, y + 25, '欠測', { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle', opacity: 0 });
        } else if (noisy) {
          mark = T(g1, x + cw / 2, y + 25, '+ε', { 'font-size': 14, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle', opacity: 0 });
        }
        S.cells1.push({ rect: rect, mark: mark, miss: miss, noisy: noisy, idx: r * cols + c });
      }
    }
    var splitX = gx0 + 7 * (cw + 4) - 2;
    el('line', { x1: splitX, x2: splitX, y1: gy0 - 12, y2: gy0 + rows * (ch + 4) + 6, stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g1);
    T(g1, gx0 + 3.5 * (cw + 4), gy0 + rows * (ch + 4) + 28, '介入前（T₀ 期）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, gx0 + 8.5 * (cw + 4), gy0 + rows * (ch + 4) + 28, '介入後', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 155, '従来の課題', C.a, [
      ['欠測データへの', 15], ['体系的な対処がない', 15], null,
      ['観測ノイズが大きいと', 15], ['介入前に過学習する', 15, C.a, 600], null,
      ['補助共変量や専門家の', 15, C.muted], ['ドナー選定に頼りがち', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: singular value spectrum & threshold =====
    var g2 = S.g[1];
    var svs = [95, 68, 22, 16, 13, 11, 9, 8, 7, 6];
    var bx0 = 90, byB = 415, bw = 40, bgap = 12, maxH = 270;
    T(g2, bx0, 96, '対照行列 Y の特異値 sᵢ（大きい順）', { 'font-size': 15, fill: C.muted });
    el('line', { x1: bx0 - 10, x2: bx0 + svs.length * (bw + bgap), y1: byB, y2: byB, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.svBars = svs.map(function (v, i) {
      var h = v / 100 * maxH, x = bx0 + i * (bw + bgap);
      var rect = el('rect', { x: x, y: byB - h, width: bw, height: h, rx: 4, fill: C.gray }, g2);
      T(g2, x + bw / 2, byB + 22, 's' + (i + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return { rect: rect, keep: i < 2, i: i };
    });
    var thY = byB - 0.34 * maxH;
    S.thLine = el('line', { x1: bx0 - 10, x2: bx0 + svs.length * (bw + bgap), y1: 120, y2: 120, stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '8 5', opacity: 0 }, g2);
    S.thLab = T(g2, bx0 + svs.length * (bw + bgap) - 4, thY - 12, '閾値 μ（sᵢ ≥ μ だけ残す）', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'end', opacity: 0 });
    S.thTargetY = thY;
    S.sigTag = T(g2, bx0 + 46, 136, '信号（残す）', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle', opacity: 0 });
    S.noiTag = T(g2, bx0 + 360, thY + 34, 'ノイズ成分（切り捨てる）', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle', opacity: 0 });
    S.p2 = TZ.panel(g2, PX, 155, '特異値閾値処理', C.b, [
      ['大きい μ：信号の取りこぼし', 15], ['（バイアス増）', 15, C.muted], null,
      ['小さい μ：ノイズを拾う', 15], ['（分散増）', 15, C.muted], null,
      ['普遍閾値や交差検証で', 15, C.b, 600], ['釣り合いを調整する', 15, C.b, 600]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: 2-step RSC counterfactual + Bayesian band =====
    var g3 = S.g[2];
    var X0 = 80, X1 = 600, YB = 415, YT = 115, N = 52, TS = 32;
    function px(k) { return X0 + k / (N - 1) * (X1 - X0); }
    el('rect', { x: px(TS), y: YT, width: X1 - px(TS), height: YB - YT, fill: C.bsoft }, g3);
    el('line', { x1: px(TS), x2: px(TS), y1: YT, y2: YB, stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g3);
    T(g3, (X0 + px(TS)) / 2, YT - 12, '介入前（学習）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, (px(TS) + X1) / 2, YT - 12, '介入後（予測）', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    el('line', { x1: X0, x2: X1, y1: YB, y2: YB, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, X1, YB + 26, '時点 t', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    var R3 = H.rng(42);
    var dCF = '', dObs = '', dNoisy = '', upper = [], lower = [];
    for (var k = 0; k < N; k++) {
      var x = px(k);
      var cf = 265 - 55 * Math.sin(k / 7.5) - 0.9 * k;
      var drop = k > TS ? 82 * (1 - Math.exp(-(k - TS) / 6)) : 0;
      var obs = cf + drop + (R3() - 0.5) * 14;
      var un = cf + (R3() - 0.5) * (k > TS ? 66 : 24);
      var band = k <= TS ? 16 : 16 + (k - TS) * 1.6;
      dCF += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + cf.toFixed(1);
      dObs += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + obs.toFixed(1);
      dNoisy += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + un.toFixed(1);
      upper.push(x.toFixed(1) + ',' + (cf - band).toFixed(1));
      lower.unshift(x.toFixed(1) + ',' + (cf + band).toFixed(1));
    }
    S.band3 = el('polygon', { points: upper.concat(lower).join(' '), fill: C.b, opacity: 0 }, g3);
    S.un3 = el('path', { d: dNoisy, fill: 'none', stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: 0 }, g3);
    S.obs3 = el('path', { d: dObs, fill: 'none', stroke: C.ink, 'stroke-width': 3, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g3);
    S.cf3 = el('path', { d: dCF, fill: 'none', stroke: C.b, 'stroke-width': 3.8, 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, g3);
    S.lb3cf = T(g3, X1 - 6, 152, 'RSC 反実仮想 M̂₁（±1 SD）', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'end', opacity: 0 });
    S.lb3obs = T(g3, X1 - 6, 368, '処置単位の観測値', { 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end', opacity: 0 });
    S.lb3un = T(g3, X0 + 6, 386, 'ノイズ除去なし（ぶれが大きい）', { 'font-size': 14, fill: C.a, opacity: 0 });
    S.p3 = TZ.panel(g3, PX, 150, '2段階の推定', C.b, [
      ['1. 低ランク行列 M̂ を復元', 15], ['   （欠測も同時に補完）', 14, C.muted], null,
      ['2. M̂⁻ で重み β̂ を回帰', 15], ['   （非負・和1の制約なし）', 14, C.muted], null,
      ['ベイズ版では予測分散', 15, C.b, 600], ['σ²_D で不確かさを示す', 15, C.b, 600]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: real results from Table 2 =====
    var g4 = S.g[3];
    T(g4, 170, 96, '合成データの汎化 MSE（ノイズ水準ごと）', { 'font-size': 15, fill: C.muted });
    el('rect', { x: 170, y: 112, width: 14, height: 14, fill: C.a }, g4);
    T(g4, 190, 124, 'ノイズ除去なし', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 330, y: 112, width: 14, height: 14, fill: C.b }, g4);
    T(g4, 350, 124, '特異値閾値処理あり（RSC）', { 'font-size': 14, fill: C.b, 'font-weight': 600 });

    S.b4 = TZ.pairs(g4, {
      x0: 170, x1: 585, v0: 0, v1: 0.42, y0: 155, rowH: 72, t0: 24.8, dt: 0.55,
      ticks: [0, 0.1, 0.2, 0.3, 0.4],
      fmt: function (v) { return v.toFixed(1); },
      rows: [
        { label: 'ノイズ 3.1', a: 0.365, b: 0.122, la: '0.365', lb: '0.122' },
        { label: 'ノイズ 2.5', a: 0.238, b: 0.079, la: '0.238', lb: '0.079' },
        { label: 'ノイズ 1.9', a: 0.138, b: 0.046, la: '0.138', lb: '0.046' },
        { label: 'ノイズ 1.0', a: 0.038, b: 0.013, la: '0.038', lb: '0.013' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 155, '合成データ（表 2）', C.ink, [
      ['N = 100 単位、T = 2000 期', 15], ['t = 1600 で介入', 15, C.muted], null,
      ['すべてのノイズ水準で', 15], ['汎化誤差が約 1/3 に低下', 15, C.b, 600], null,
      ['40% ランダム欠測でも', 15, C.muted], ['ノイズ除去ありは安定', 15, C.muted]
    ]);
    TZ.note(g4, '論文 5.3 節 表 2 の値（汎化誤差）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['汎化誤差（表 2）', 'ノイズ除去で約 1/3'], ['補助共変量なし', 'ノイズ・欠測に頑健']],
      venue: 'JOURNAL OF MACHINE LEARNING RESEARCH 2018',
      title: ['Robust Synthetic Control'],
      tsize: 36,
      sub: '頑健な合成コントロール法',
      authors: ['Muhammad Amjad, Devavrat Shah, Dennis Shen'],
      url: 'jmlr.org/papers/v19/17-777.html'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);

    // scene 1
    S.cells1.forEach(function (c) {
      var k = seg(t, 1.0 + (c.idx % 12) * 0.14, 1.5 + (c.idx % 12) * 0.14);
      if (c.miss) {
        c.rect.setAttribute('fill', H.mix('#F2F4F7', '#FCEBDF', k));
        c.rect.setAttribute('stroke', H.mix(C.hair, C.a, k));
        if (c.mark) c.mark.setAttribute('opacity', k);
      } else if (c.noisy) {
        var k2 = seg(t, 2.8 + (c.idx % 10) * 0.12, 3.4 + (c.idx % 10) * 0.12);
        c.rect.setAttribute('fill', H.mix('#F2F4F7', '#FFF5EE', k2));
        if (c.mark) c.mark.setAttribute('opacity', k2);
      }
    });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));

    // scene 2
    var kth = H.ease(seg(t, 9.2, 10.6));
    var curY = 120 + (S.thTargetY - 120) * kth;
    S.thLine.setAttribute('y1', curY);
    S.thLine.setAttribute('y2', curY);
    S.thLine.setAttribute('opacity', seg(t, 8.8, 9.4));
    S.thLab.setAttribute('opacity', seg(t, 10.5, 11.2));
    S.svBars.forEach(function (b) {
      var k = seg(t, 10.8 + b.i * 0.08, 11.4 + b.i * 0.08);
      if (b.keep) {
        b.rect.setAttribute('fill', H.mix(C.gray, C.b, k));
        b.rect.setAttribute('opacity', 1);
      } else {
        b.rect.setAttribute('fill', H.mix(C.gray, C.a, k));
        b.rect.setAttribute('opacity', 1 - 0.65 * k);
      }
    });
    S.sigTag.setAttribute('opacity', seg(t, 11.4, 12.0));
    S.noiTag.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));

    // scene 3
    S.un3.setAttribute('opacity', 0.65 * seg(t, 16.5, 17.3));
    S.lb3un.setAttribute('opacity', seg(t, 16.9, 17.6));
    S.obs3.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 17.2, 19.6)));
    S.cf3.setAttribute('stroke-dashoffset', 1400 * (1 - seg(t, 18.2, 20.8)));
    S.band3.setAttribute('opacity', 0.14 * seg(t, 20.4, 21.4));
    S.lb3cf.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.lb3obs.setAttribute('opacity', seg(t, 19.5, 20.3));
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));

    // scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
