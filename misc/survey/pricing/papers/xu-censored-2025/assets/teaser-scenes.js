// =====================================================================
// teaser-scenes.js — J. Xu, Y. Wang, X. Chen, Y.-X. Wang, Dynamic Pricing with Adversarially-Censored Demands
// (arXiv:2502.06168), unofficial explainer. Player: ../../../assets/teaser-engine.js.
// Scene 1: D_t = min{γ_t, d_t}; the demand above the inventory is unseen; γ_t is given from outside (Sec 1.1, 3).
// Scene 2: r_t(p) from Lemma 1 for three inventory levels (a = 10, b = 1, c = 1, N ~ U[-1, 1]); p_t^* moves.
// Scene 3: STAGE 1: uniform random prices, share of sales above three quarter levels -> b̂, â (Sec 4.2;
//          simulated points with a constant inventory, 模式図).
// Scene 4: STAGE 2: derivative estimates with error bars at the discrete prices p_{k,t}; pick the one that
//          contains 0 (largest price) or is closest to 0 (Algorithm 4; error bars are made up, 模式図).
// Scene 5: takeaway badges + title card.
// Colours: orange = what censoring hides or breaks (unseen demand, inventory from outside, a/(2b));
//          blue = what the paper builds (estimates, confidence bounds, the C20CB price, p_t^*).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '在庫を超えた需要は<span class="A">観測できず</span>、在庫は期ごとに外から任意に与えられる。', en: '' },
    { ja: '最適価格は在庫と雑音の分布で毎期変わり、regret はその<span class="B">毎期の最適価格</span>と比べる。', en: '' },
    { ja: '<span class="B">一様な無作為価格で、販売数が3つの水準を超える割合を数え</span>、打ち切りを避けて a と b を推定する。', en: '' },
    { ja: '<span class="B">導関数の推定値に誤差棒をつけ、0 を含むか 0 に最も近い価格を出す</span>。', en: '' },
    { ja: 'どの在庫列でも regret は Õ(√T) で、打ち切りのない場合の下界と対数因子を除いて一致する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 650;
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // toy model shared by scenes 2-4 (same numbers as 図1 on the page)
  var A = 10, B = 1, CN = 1, PM = 8, G0 = 3;
  function Gu(x) { return x <= -1 ? 0 : x <= 1 ? (x + 1) * (x + 1) / 4 : x; }
  function Fu(x) { return x <= -1 ? 0 : x <= 1 ? (x + 1) / 2 : 1; }
  function rev(g, p) { return p * (g - CN + Gu(CN) - Gu(g - A + B * p)); }
  function drev(g, p) { var x = g - A + B * p; return g - CN + Gu(CN) - Gu(x) - B * p * Fu(x); }
  function argmax(g) { var bp = 0, bv = -1; for (var i = 0; i <= 800; i++) { var p = i / 100, v = rev(g, p); if (v > bv) { bv = v; bp = p; } } return bp; }

  // scene 1: periods with potential demand and inventory (made-up numbers)
  var S1 = { x0: 80, x1: 590, y0: 440, y1: 130 };
  var DEM = [6.2, 7.4, 5.1, 8.3, 6.8, 7.9, 5.6, 8.8, 6.4, 7.2];
  var INV = [7.0, 5.5, 6.5, 6.0, 8.5, 5.0, 7.5, 6.2, 4.6, 8.0];
  function y1(v) { return S1.y0 - v / 10 * (S1.y0 - S1.y1); }

  // scene 2: revenue curves
  var S2 = { x0: 90, x1: 590, y0: 440, y1: 150 };
  function x2(p) { return S2.x0 + p / PM * (S2.x1 - S2.x0); }
  function y2(r) { return S2.y0 - r / 28 * (S2.y0 - S2.y1); }
  var GAMS = [7.0, 4.6, 3.6];

  // scene 3: simulated STAGE 1 (constant inventory γ = 8, so γ_{i} = 4.25, 5.5, 6.75)
  var S3 = { x0: 90, x1: 590, y0: 440, y1: 150 };
  function x3(p) { return S3.x0 + p / PM * (S3.x1 - S3.x0); }
  function y3(d) { return S3.y0 - d / 11 * (S3.y0 - S3.y1); }
  var GAM3 = 8, LV = [1, 2, 3].map(function (i) { return (i * GAM3 + (4 - i) * G0) / 4; });
  var PTS = (function () {
    var r = H.rng(11), out = [];
    for (var i = 0; i < 160; i++) { var p = r() * PM, n = r() * 2 - 1; out.push([p, Math.min(GAM3, A - B * p + n)]); }
    return out;
  })();
  function stats(n) {
    var c = [0, 0, 0], e12 = 0, e3 = 0;
    for (var i = 0; i < n; i++) {
      var d = PTS[i][1], e = LV.map(function (l) { return d >= l ? 1 : 0; });
      c[0] += e[0]; c[1] += e[1]; c[2] += e[2]; e12 += (e[0] - e[1]) / (GAM3 - G0); e3 += e[2];
    }
    var bh = e12 > 0 ? 1 / (4 * PM * e12 / n) : NaN;
    var ah = bh * PM * e3 / n + (3 * GAM3 + G0) / 4;
    return { s: c.map(function (v) { return v / n; }), b: bh, a: ah };
  }

  // scene 4: discrete prices for γ = 4.6 (â = a, b̂ = b assumed), Δ = 0.1, M = 5
  var GAM4 = 4.6, KS = [];
  for (var k = -5; k <= 5; k++) KS.push(k);
  var JIT = (function () { var r = H.rng(5); return KS.map(function () { return r() * 1.4 - 0.7; }); })();
  var PK = KS.map(function (k) { return (2 * k * 0.1 - (GAM4 - A)) / B; });
  var PSTAR4 = argmax(GAM4);
  var S4 = { x0: 90, x1: 590, yz: 300, sc: 22 };
  function x4(i) { return S4.x0 + 20 + i * (S4.x1 - S4.x0 - 40) / (KS.length - 1); }
  function y4(v) { return S4.yz - v * S4.sc; }
  function bars(u) {
    // u in [0,1]: progress of STAGE 2. counts grow faster near p_t^* (made-up schedule)
    return KS.map(function (k, i) {
      var near = Math.exp(-Math.pow((PK[i] - PSTAR4) / 0.35, 2));
      var n = 1 + u * (5 + 60 * near);
      var w = 3.4 / Math.sqrt(n) + 0.3;
      return { c: drev(GAM4, PK[i]) + JIT[i] * w, w: w };
    });
  }
  function choose(bs) {
    for (var i = bs.length - 1; i >= 0; i--) if (bs[i].c - bs[i].w <= 0 && 0 <= bs[i].c + bs[i].w) return i;
    var best = -1, rho = Infinity;
    for (var j = bs.length - 1; j >= 0; j--) { var r = Math.min(Math.abs(bs[j].c - bs[j].w), Math.abs(bs[j].c + bs[j].w)); if (r < rho) { rho = r; best = j; } }
    return best;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '各期の潜在需要と在庫（模式図）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S1.x0, y1: S1.y0, x2: S1.x1, y2: S1.y0, stroke: C.ink, 'stroke-width': 1.3 }, g1);
    t2(g1, S1.x1, S1.y0 + 26, '期 t', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var bw = (S1.x1 - S1.x0) / DEM.length;
    S.s1 = DEM.map(function (d, i) {
      var g = el('g', {}, g1), x = S1.x0 + i * bw + 8, w = bw - 16, sold = Math.min(d, INV[i]);
      el('rect', { x: x, y: y1(sold), width: w, height: S1.y0 - y1(sold), fill: C.b, opacity: 0.85 }, g);
      if (d > INV[i]) {
        el('rect', { x: x, y: y1(d), width: w, height: y1(INV[i]) - y1(d), fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, g);
        t2(g, x + w / 2, (y1(d) + y1(INV[i])) / 2 + 6, '?', '', { 'font-size': 17, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      }
      el('line', { x1: x - 5, y1: y1(INV[i]), x2: x + w + 5, y2: y1(INV[i]), stroke: C.a, 'stroke-width': 3.2 }, g);
      return g;
    });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '潜在需要', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 168, 'd_t = a − bp_t + N_t', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 214, '観測は販売数だけ', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p1, PX, 242, 'D_t = min{γ_t, d_t}', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 288, '在庫 γ_t は外から', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 316, '列は前もって任意に決められ、', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 340, '期のはじめに見える', '', { 'font-size': 15, fill: C.ink });
    t2(p1, PX, 386, '売れ残りは期末に消える', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(g1, 940, 518, '模式図（論文 1.1 節。数値は架空）　青：販売数　オレンジの線：在庫　?：見えない需要', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '期待収益 r_t(p) と最適価格（a = 10, b = 1, N ~ U[−1, 1]）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S2.x0, y1: S2.y0, x2: S2.x1, y2: S2.y0, stroke: C.ink, 'stroke-width': 1.3 }, g2);
    el('line', { x1: S2.x0, y1: S2.y0, x2: S2.x0, y2: S2.y1 - 10, stroke: C.ink, 'stroke-width': 1.3 }, g2);
    [0, 2, 4, 6, 8].forEach(function (v) { t2(g2, x2(v), S2.y0 + 22, String(v), '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    t2(g2, S2.x1, S2.y0 + 44, '価格 p', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var pts0 = [];
    for (var i = 0; i <= 160; i++) { var p = i / 160 * PM; pts0.push(x2(p).toFixed(1) + ',' + y2(p * (A - B * p)).toFixed(1)); }
    el('polyline', { points: pts0.join(' '), fill: 'none', stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, g2);
    t2(g2, x2(5), y2(25) - 12, 'a/(2b) = 5', '', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    var SH = [C.b, '#4F78E6', '#8DA8F0'];
    S.s2 = GAMS.map(function (g, k) {
      var gg = el('g', {}, g2), pts = [];
      for (var i = 0; i <= 160; i++) { var p = i / 160 * PM; pts.push(x2(p).toFixed(1) + ',' + y2(rev(g, p)).toFixed(1)); }
      el('polyline', { points: pts.join(' '), fill: 'none', stroke: SH[k], 'stroke-width': 3 }, gg);
      var ps = argmax(g);
      el('circle', { cx: x2(ps), cy: y2(rev(g, ps)), r: 6, fill: SH[k], stroke: '#fff', 'stroke-width': 1.5 }, gg);
      el('rect', { x: 112, y: 160 + k * 26, width: 22, height: 5, fill: SH[k] }, gg);
      t2(gg, 142, 167 + k * 26, 'γ = ' + g.toFixed(1) + '：p* = ' + ps.toFixed(2), '', { 'font-size': 14.5, 'font-weight': 700, fill: SH[k] === C.b ? C.b : '#3B63D9' });
      return gg;
    });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, '在庫が少ないと', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p2, PX, 168, '最適価格 p*_t は a/(2b) より上', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 212, 'p*_t は雑音の分布 F にも', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p2, PX, 240, '依存する（F は未知）', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 290, '比べる基準：毎期の p*_t', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 318, 'Regret = Σ (r_t(p*_t) − r_t(p_t))', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 362, '最良の固定価格より強い基準', '', { 'font-size': 15, fill: C.ink });
    t2(g2, 940, 518, 'Lemma 1 の式から解説者が計算（ページの図1と同じ設定）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, 'STAGE 1：最初の τ = √T 期は p_t ~ U[0, p_max]', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S3.x0, y1: S3.y0, x2: S3.x1, y2: S3.y0, stroke: C.ink, 'stroke-width': 1.3 }, g3);
    el('line', { x1: S3.x0, y1: S3.y0, x2: S3.x0, y2: S3.y1 - 10, stroke: C.ink, 'stroke-width': 1.3 }, g3);
    t2(g3, S3.x1, S3.y0 + 26, '価格 p', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g3, S3.x0 + 8, S3.y1 - 16, '販売数 D_t', '', { 'font-size': 14, fill: C.muted });
    el('line', { x1: x3(0), y1: y3(GAM3), x2: x3(PM), y2: y3(GAM3), stroke: C.a, 'stroke-width': 2.4 }, g3);
    t2(g3, x3(0) + 6, y3(GAM3) - 8, '在庫 γ = 8', '', { 'font-size': 14, 'font-weight': 700, fill: C.a });
    LV.forEach(function (l, i) {
      el('line', { x1: x3(0), y1: y3(l), x2: x3(PM), y2: y3(l), stroke: C.b, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }, g3);
      t2(g3, x3(PM) - 4, y3(l) - 6, 'γ' + '₁₂₃'[i], '', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    });
    S.s3pts = PTS.map(function (q) { return el('circle', { cx: x3(q[0]).toFixed(1), cy: y3(q[1]).toFixed(1), r: 3.4, fill: C.ink, opacity: 0 }, g3); });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 132, '水準以上の割合（かっこ内は理論値）', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    S.s3txt = [0, 1, 2].map(function (i) {
      var th = (A - LV[i]) / (B * PM);
      return t2(p3, PX, 166 + i * 30, '', '', { 'font-size': 15.5, fill: C.ink }).firstChild;
    });
    t2(p3, PX, 270, 'E[e_i] = (a − γ_i)/(b p_max)', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 296, '雑音の分布によらない', '', { 'font-size': 15, fill: C.ink });
    S.s3est = t2(p3, PX, 344, '', '', { 'font-size': 17, 'font-weight': 700, fill: C.b }).firstChild;
    S.s3n = t2(p3, PX, 372, '', '', { 'font-size': 14.5, fill: C.muted }).firstChild;
    t2(p3, PX, 410, '誤差は O(1/√τ) = O(T<tspan baseline-shift="super" font-size="70%">−1/4</tspan>)', '', { 'font-size': 15, fill: C.ink });
    t2(g3, 940, 518, '模式図（論文 4.2 節。在庫を一定にした無作為な模擬データ、真の値 a = 10, b = 1）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, 'STAGE 2：離散の価格 p_{k,t} ごとの導関数の推定 r̂_{k,t} ± Δ_k', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S4.x0, y1: S4.yz, x2: S4.x1, y2: S4.yz, stroke: C.ink, 'stroke-width': 1.3 }, g4);
    t2(g4, S4.x0 - 8, S4.yz + 5, '0', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    t2(g4, S4.x1, 492, '価格 p_{k,t} →（在庫 γ_t = 4.6 の期）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var tl = [];
    for (var j = 0; j <= 60; j++) { var f = j / 60, ii = f * (KS.length - 1), pp = PK[0] + f * (PK[PK.length - 1] - PK[0]); tl.push((S4.x0 + 20 + ii * (S4.x1 - S4.x0 - 40) / (KS.length - 1)).toFixed(1) + ',' + y4(drev(GAM4, pp)).toFixed(1)); }
    el('polyline', { points: tl.join(' '), fill: 'none', stroke: '#8A94A6', 'stroke-width': 1.6, 'stroke-dasharray': '3 4' }, g4);
    t2(g4, 62, 124, '点線：真の導関数 r′_t（未知）　灰の棒：推定値 ± Δ_k', '', { 'font-size': 14, fill: C.muted });
    S.s4 = KS.map(function (k, i) {
      var g = el('g', {}, g4);
      return { g: g, l: el('line', { x1: x4(i), x2: x4(i), stroke: '#8A94A6', 'stroke-width': 3 }, g), c: el('circle', { cx: x4(i), r: 4, fill: '#8A94A6' }, g) };
    });
    S.s4mark = el('g', {}, g4);
    el('path', { d: 'M-9,0 L9,0 L0,-14 Z', fill: C.b }, S.s4mark);
    t2(S.s4mark, 0, 24, '出す価格', '', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 132, '雑音の軸の区間 w_k = 2kΔ', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p4, PX, 160, 'ごとに F_k, G_k を推定し、', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 184, '在庫が変わっても使い回す', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 228, 'p_{k,t} = (w_k − (γ_t − â))/b̂', '', { 'font-size': 15.5, fill: C.ink });
    t2(p4, PX, 274, '0 を含む棒のうち最も高い価格', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 302, 'なければ端が 0 に最も近い価格', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 348, '観測が増えると棒が縮む', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 376, 'Δ_k = C_N/√N_k + C_τ/√τ', '', { 'font-size': 15, fill: C.ink });
    S.s4lab = t2(p4, PX, 420, '', '', { 'font-size': 15, fill: C.muted }).firstChild;
    t2(g4, 940, 518, '模式図（Algorithm 4。â = a, b̂ = b とし、誤差棒の位置と縮み方は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: 'どの在庫列でも Õ(√T)', desc: '在庫列を前もって任意に決めても、確率 1 − δ 以上で Õ(√T log(T/δ))（Theorem 1）。' },
      { y: 144, title: '打ち切りのない場合の下界 Ω(√T) に一致', desc: '線形で雑音つきの需要の下界（Broder & Rusmevichientong, 2012）と対数因子を除いて一致する。' },
      { y: 228, title: '導関数に楽観性を入れる', desc: '一様な探索で a, b を推定し、導関数の信頼区間が 0 に最も近い価格を選ぶ。数値実験はない。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
      t2(bg, 82, b.y + 55, b.desc.replace('&', '&amp;'), '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 326, width: 840, height: 166, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 362, 'arXiv · 2025 · 2502.06168', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 404, 'Dynamic Pricing with', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 432, 'Adversarially-Censored Demands', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 460, 'Jianyu Xu, Yining Wang, Xi Chen, Yu-Xiang Wang（CMU, UT Dallas, NYU, UCSD）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 484, 'https://arxiv.org/abs/2502.06168', '', { 'font-size': 14, fill: '#94A3B8' });

    return S;
  }

  function render(S, t) {
    var a1 = seg(t, 0.0, 0.5) * (1 - seg(t, 7.6, 8.0));
    var a2 = seg(t, 8.0, 8.5) * (1 - seg(t, 15.6, 16.0));
    var a3 = seg(t, 16.0, 16.5) * (1 - seg(t, 23.6, 24.0));
    var a4 = seg(t, 24.0, 24.5) * (1 - seg(t, 32.6, 33.0));
    var a5 = seg(t, 33.0, 33.5) * (1 - seg(t, 39.6, 40.0));
    [a1, a2, a3, a4, a5].forEach(function (v, i) {
      S.g[i].setAttribute('opacity', v.toFixed(3));
      S.g[i].style.display = v > 0.002 ? '' : 'none';
    });

    if (a1 > 0.002) {
      S.s1.forEach(function (g, i) { op(g, seg(t, 0.4 + i * 0.45, 0.8 + i * 0.45)); });
      op(S.p1, seg(t, 1.4, 2.2));
    }

    if (a2 > 0.002) {
      S.s2.forEach(function (g, i) { op(g, seg(t, 8.6 + i * 1.6, 9.4 + i * 1.6)); });
      op(S.p2, seg(t, 10.2, 11.0));
    }

    if (a3 > 0.002) {
      var n = Math.max(1, Math.round(seg(t, 16.6, 21.6) * PTS.length));
      S.s3pts.forEach(function (c, i) { c.setAttribute('opacity', i < n ? 0.7 : 0); });
      var st = stats(n);
      S.s3txt.forEach(function (node, i) {
        node.textContent = 'γ' + '₁₂₃'[i] + ' 以上：' + st.s[i].toFixed(2) + '（' + ((A - LV[i]) / (B * PM)).toFixed(2) + '）';
      });
      S.s3est.textContent = isFinite(st.b) ? 'b̂ = ' + st.b.toFixed(2) + '、â = ' + st.a.toFixed(2) : 'b̂, â：観測を集めている';
      S.s3n.textContent = '観測した期の数：' + n;
      op(S.p3, seg(t, 17.0, 17.8));
    }

    if (a4 > 0.002) {
      var u = seg(t, 25.0, 31.0), bs = bars(u), pick = choose(bs);
      S.s4.forEach(function (s, i) {
        var b = bs[i], on = i === pick, col = on ? C.b : '#8A94A6';
        s.l.setAttribute('y1', y4(b.c - b.w).toFixed(1)); s.l.setAttribute('y2', y4(b.c + b.w).toFixed(1));
        s.l.setAttribute('stroke', col); s.l.setAttribute('stroke-width', on ? 5 : 3);
        s.c.setAttribute('cy', y4(b.c).toFixed(1)); s.c.setAttribute('fill', col);
        op(s.g, seg(t, 24.4 + i * 0.08, 24.8 + i * 0.08));
      });
      S.s4mark.setAttribute('transform', 'translate(' + x4(pick).toFixed(1) + ',' + (S4.yz + 130) + ')');
      op(S.s4mark, seg(t, 25.4, 26.0));
      op(S.p4, seg(t, 25.0, 25.8));
      S.s4lab.textContent = '出す価格 ' + PK[pick].toFixed(1) + '（最適価格は ' + PSTAR4.toFixed(2) + '）';
    }

    if (a5 > 0.002) {
      S.s5b.forEach(function (bg, i) { op(bg, seg(t, 33.4 + i * 0.6, 34.0 + i * 0.6)); });
      op(S.s5card, seg(t, 35.4, 36.2));
    }
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 31.5
  });
})();
