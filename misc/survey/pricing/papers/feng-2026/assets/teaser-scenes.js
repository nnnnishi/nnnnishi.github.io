// =====================================================================
// teaser-scenes.js — Y. Feng, A. Rezaeimoghadam, Optimal Contextual Pricing in Non-Stationary Environments
// (arXiv:2610.39803), unofficial explainer. Player: ../../../assets/teaser-engine.js.
// Scene 1: v_t = <θ_t, u_t>, θ_t drifts with total variation <= V, only 1{v_t >= p_t} is seen (Sec 2).
// Scene 2: identical contexts: binary search, lower-envelope price, periodic + inconsistency restarts
//          (Algorithm 1, Sec 3; 模式図 with a made-up value path).
// Scene 3: Example 4.1: the δ-relaxed set is narrow in direction (1,0) but excludes θ_t (Sec 4).
// Scene 4: multiscale shallow pricing: nested sets at δ, 2δ, 4δ, ...; a large scale certifies, the smallest
//          active scale prices (Algorithm 2; 模式図).
// Scene 5: takeaway badges + title card.
// Colours: orange = failure modes (stale/rejected prices, misplaced single-scale set);
//          blue = remedies (restarts, LEP with margin, multiscale).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '評価額は文脈と隠れた特徴量の内積。特徴量は時間とともに動き、<span class="A">見えるのは買ったかどうかだけ</span>。', en: '' },
    { ja: '文脈が同じなら、<span class="B">二分探索と下側の価格に、期限と拒否による再起動を組み合わせる</span>。', en: '' },
    { ja: '文脈が違うと、<span class="A">緩和した実行可能集合が狭いのに、現在の特徴量を外す</span>ことがある。', en: '' },
    { ja: '<span class="B">余裕の違う集合を同時に保ち、大きい尺度で局所化を確かめ、最も小さい尺度で価格を出す</span>。', en: '' },
    { ja: '動的 regret は O((d² + d^{3/2}√(TV)) log² T) で、下界 Ω(√(TV) + log log T) に対数因子を除いて一致する。', en: '' }
  ];
  CAPTIONS[4].ja = '動的 regret は O((d<sup>2</sup> + d<sup>3/2</sup>√(TV)) log<sup>2</sup> T) で、下界 Ω(√(TV) + log log T) に対数因子を除いて一致する。';
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 650;
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // scene 1: quarter disk
  var Q = { cx: 110, cy: 450, r: 320 };
  function qx(x) { return Q.cx + x * Q.r; }
  function qy(y) { return Q.cy - y * Q.r; }
  var TH = [];
  (function () { var x = 0.35, y = 0.62, r = H.rng(3); for (var i = 0; i < 40; i++) { x += (r() - 0.35) * 0.06; y += (r() - 0.62) * 0.05; TH.push([x, y]); } })();

  // scene 2: value path
  var N2 = 120, S2 = { x0: 70, x1: 600, y0: 430, y1: 130 };
  function x2(t) { return S2.x0 + t / N2 * (S2.x1 - S2.x0); }
  function y2(v) { return S2.y0 - v * (S2.y0 - S2.y1); }
  function val2(t) { return t < 45 ? 0.64 : t < 48 ? 0.64 - (t - 45) * 0.05 : 0.49 + (t - 48) * 0.0018; }
  var EV = (function () {
    var out = [], t = 0, a = 48, dl = 0.05;
    while (t < N2) {
      var st = t, lo = 0, hi = 1;
      while (hi - lo > dl && t < N2 && t - st < a) { var p = (lo + hi) / 2; if (val2(t) >= p) lo = p; else hi = p; out.push({ t: t, p: p, ex: 1 }); t++; }
      var lep = Math.max(0, lo - dl), rej = 0;
      while (t < N2 && t - st < a) { var r = val2(t) < lep; out.push({ t: t, p: lep, ex: 0, rej: r }); t++; if (r) { rej = 1; break; } }
      if (t < N2) out.push({ cut: t, rej: rej });
    }
    return out;
  })();

  // scene 3/4 geometry (Example 4.1 with δ = 1/20), axes x1 in [0,1], x2 in [0,0.5]
  var D = 1 / 20, QQ = Math.sqrt(1 + D * D);
  var G = { x0: 90, x1: 590, y0: 430, y1: 180 };
  function gx(x) { return G.x0 + x * (G.x1 - G.x0); }
  function gy(y) { return G.y0 - y / 0.5 * (G.y0 - G.y1); }
  function band(lam) {
    // relaxed constraints of Example 4.1 at margin lam: x2 >= 1/4 + D - lam ; D x1 + x2 <= 1/4 + D^2 - D QQ + lam QQ
    var lo = 0.25 + D - lam, up = 0.25 + D * D + (lam - D) * QQ, pts = [], top = [], n = 120;
    for (var i = 0; i <= n; i++) {
      var x = i / n, yu = Math.min(up - D * x, Math.sqrt(Math.max(0, 1 - x * x)), 0.5), yl = Math.max(lo, 0);
      if (yu >= yl) { pts.push(gx(x).toFixed(1) + ',' + gy(yl).toFixed(1)); top.unshift(gx(x).toFixed(1) + ',' + gy(yu).toFixed(1)); }
    }
    return pts.concat(top).join(' ');
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '隠れた特徴量 θ_t が動く（d = 2 の模式図）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('path', { d: 'M' + qx(0) + ' ' + qy(0) + ' L' + qx(1) + ' ' + qy(0) + ' A' + Q.r + ' ' + Q.r + ' 0 0 0 ' + qx(0) + ' ' + qy(1) + ' Z', fill: '#F8FAFC', stroke: '#CBD2DC', 'stroke-width': 1.4 }, g1);
    t2(g1, qx(1), qy(0) + 24, '1', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    t2(g1, qx(0) - 12, qy(1) + 5, '1', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    S.s1path = el('polyline', { points: '', fill: 'none', stroke: C.ink, 'stroke-width': 2.4 }, g1);
    S.s1dot = el('circle', { cx: qx(TH[0][0]), cy: qy(TH[0][1]), r: 7, fill: C.ink }, g1);
    S.s1u = el('g', {}, g1);
    el('line', { x1: qx(0), y1: qy(0), x2: qx(0.97), y2: qy(0.22), stroke: C.b, 'stroke-width': 3 }, S.s1u);
    t2(S.s1u, qx(0.97) + 8, qy(0.22) + 6, '文脈 u_t', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '評価額 v_t = ⟨θ_t, u_t⟩', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 170, '雑音はない', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 220, '変動の総量', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 250, 'Σ‖θ_{t+1} − θ_t‖ ≤ V（既知）', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 300, '見えるのは 1{v_t ≥ p_t}', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 350, '基準：毎回 v_t を取る', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 380, '（first-best、動的 regret）', '', { 'font-size': 15.5, fill: C.ink });
    t2(g1, 940, 518, '模式図（論文 2 節。軌跡は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '同一の文脈：Algorithm 1', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S2.x0, y1: S2.y0, x2: S2.x1, y2: S2.y0, stroke: C.ink, 'stroke-width': 1.3 }, g2);
    t2(g2, S2.x1, S2.y0 + 24, '時刻 t', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var vp = [];
    for (var s = 0; s < N2; s++) vp.push(x2(s).toFixed(1) + ',' + y2(val2(s)).toFixed(1));
    S.s2v = el('polyline', { points: vp.join(' '), fill: 'none', stroke: C.ink, 'stroke-width': 2.4 }, g2);
    S.s2ev = EV.map(function (e) {
      var g = el('g', {}, g2);
      if (e.cut != null) {
        el('line', { x1: x2(e.cut), y1: S2.y1 - 10, x2: x2(e.cut), y2: S2.y0, stroke: e.rej ? C.a : C.muted, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, g);
        t2(g, x2(e.cut), S2.y1 - 18, e.rej ? '拒否で再起動' : '期限で再起動', '', { 'font-size': 14, 'font-weight': 700, fill: e.rej ? C.a : C.muted, 'text-anchor': 'middle' });
        g.tt = e.cut;
      } else if (e.ex) {
        el('circle', { cx: x2(e.t), cy: y2(e.p), r: 3.2, fill: '#8A94A6' }, g); g.tt = e.t;
      } else {
        el('line', { x1: x2(e.t), y1: y2(e.p), x2: x2(e.t + 1), y2: y2(e.p), stroke: C.b, 'stroke-width': 4 }, g);
        if (e.rej) t2(g, x2(e.t), y2(e.p) - 10, '×', '', { 'font-size': 20, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
        g.tt = e.t;
      }
      return g;
    });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, '二分探索で挟む', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p2, PX, 168, '幅が δ 以下になるまで', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 212, '下側の価格（LEP）', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 240, '下端から δ を引いて出す', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 284, '拒否されたらすぐ再起動', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 312, '回数は V/δ 以下に抑えられる', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 356, '期限 a でも再起動', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 384, '値が上がって安すぎる価格', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 410, 'が続くのを防ぐ', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 456, 'O((√(TV) + 1) log T)', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(g2, 940, 518, '模式図（論文 3 節。評価額の動きは架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, 'Example 4.1：狭いのに外れた実行可能集合（δ = 1/20）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    function axes(g) {
      el('line', { x1: G.x0, y1: G.y0, x2: G.x1, y2: G.y0, stroke: C.ink, 'stroke-width': 1.3 }, g);
      el('line', { x1: G.x0, y1: G.y0, x2: G.x0, y2: G.y1 - 20, stroke: C.ink, 'stroke-width': 1.3 }, g);
      t2(g, G.x1, G.y0 + 24, 'x₁（文脈 u_t = (1, 0) の向き）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
      t2(g, G.x0 + 8, G.y1 - 24, 'x₂', '', { 'font-size': 14, fill: C.muted });
      [0, 0.5, 1].forEach(function (v) { t2(g, gx(v), G.y0 + 44, String(v), '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
      el('circle', { cx: gx(0.5), cy: gy(0.25 + D), r: 7, fill: C.ink }, g);
      t2(g, gx(0.5) + 12, gy(0.25 + D) - 12, 'θ_t', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    }
    axes(g3);
    S.s3set = el('g', {}, g3);
    el('rect', { x: gx(0) - 1, y: gy(0.25) - 4, width: gx(D) - gx(0) + 2, height: 6, fill: C.a }, S.s3set);
    t2(S.s3set, gx(D) + 12, gy(0.25) + 26, '尺度 δ の集合：0 ≤ x₁ ≤ δ', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    S.s3lep = el('g', {}, g3);
    el('line', { x1: gx(0), y1: G.y0 + 2, x2: gx(0.5), y2: G.y0 + 2, stroke: C.a, 'stroke-width': 6 }, S.s3lep);
    t2(S.s3lep, gx(0.25), G.y0 - 12, 'LEP = 0、評価額 1/2', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, 'ほぼ平行な2つの文脈', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p3, PX, 170, 'u₁ = (0, 1) で購買、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 196, 'u₂ ∝ (δ, 1) で拒否', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 244, 'δ で割る組み合わせで', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p3, PX, 272, 'O(δ) の変化が定数の誤差に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 298, '増幅される', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 346, '直径 3δ、変動 6δ なのに', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 374, '毎回 1/2 の regret', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(g3, 940, 518, 'Example 4.1 の式から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '多重スケール：余裕 δ, 2δ, 4δ, … の集合を同時に保つ', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s4bands = [8, 4, 2].map(function (m, i) {
      var g = el('g', {}, g4);
      el('polygon', { points: band(m * D), fill: ['#F2F4F7', C.bsoft, '#FFFFFF'][i], stroke: [C.muted, C.b, '#8A94A6'][i], 'stroke-width': m === 4 ? 2.4 : 1.4, 'stroke-dasharray': m === 2 ? '5 4' : '' }, g);
      return g;
    });
    axes(g4);
    el('rect', { x: gx(0) - 1, y: gy(0.25) - 4, width: gx(D) - gx(0) + 2, height: 6, fill: C.a }, g4);
    S.s4lab = el('g', {}, g4);
    t2(S.s4lab, gx(0.74), gy(0.15), '尺度 4δ：θ_t を含む', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 140, '探索', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 168, '有効な尺度のどれかで楕円体', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 192, 'の幅が 4dλ を超えたら探索', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 236, '活用', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 264, '最小の有効な尺度の LEP', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 308, 'なぜ効くか', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 336, '直径以上の尺度は θ_t を含み', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 360, '続けるので局所化を保証する。', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 384, '集合は入れ子なので、価格は', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 408, 'その LEP 以上になる。', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 446, 'regret ≤ 8d max{Δ_i, δ}', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(g4, 940, 518, '模式図（Example 4.1 の制約を余裕ごとに緩めて作図）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '同一文脈で O((√(TV) + 1) log T)', desc: '二分探索、下側の価格、期限と拒否による2種類の再起動（Theorem 3.1）。' },
      { y: 144, title: '文脈つきで O((d' + sup('2') + ' + d' + sup('3/2') + '√(TV)) log' + sup('2') + ' T)', desc: '多重スケールの shallow pricing。V = 0 の定常な場合も含む（Theorem 4.2）。' },
      { y: 228, title: '下界 Ω(√(TV) + log log T) に一致', desc: '決定的な方法の中で、d を固定すれば対数因子を除いて最適。d への依存の最適性は主張しない。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
      t2(bg, 82, b.y + 55, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 326, width: 840, height: 166, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 362, 'arXiv · 2026 · 2610.39803', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 404, 'Optimal Contextual Pricing in', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 432, 'Non-Stationary Environments', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 460, 'Yiding Feng, Alireza Rezaeimoghadam（HKUST, EPFL）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 484, 'https://arxiv.org/abs/2610.39803', '', { 'font-size': 14, fill: '#94A3B8' });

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
      var n = Math.max(1, Math.round(seg(t, 0.6, 5.0) * (TH.length - 1)));
      S.s1path.setAttribute('points', TH.slice(0, n + 1).map(function (p) { return qx(p[0]).toFixed(1) + ',' + qy(p[1]).toFixed(1); }).join(' '));
      S.s1dot.setAttribute('cx', qx(TH[n][0]).toFixed(1)); S.s1dot.setAttribute('cy', qy(TH[n][1]).toFixed(1));
      op(S.s1u, seg(t, 1.0, 1.6));
      op(S.p1, seg(t, 1.6, 2.4));
    }

    if (a2 > 0.002) {
      var tt = seg(t, 8.6, 13.6) * N2;
      S.s2ev.forEach(function (g) { op(g, g.tt <= tt ? 1 : 0); });
      op(S.s2v, seg(t, 8.4, 9.0));
      op(S.p2, seg(t, 9.2, 10.0));
    }

    if (a3 > 0.002) {
      op(S.s3set, seg(t, 16.8, 17.6));
      op(S.s3lep, seg(t, 19.0, 19.8));
      op(S.p3, seg(t, 17.6, 18.4));
    }

    if (a4 > 0.002) {
      S.s4bands.forEach(function (g, i) { op(g, seg(t, 24.6 + i * 0.8, 25.2 + i * 0.8)); });
      op(S.s4lab, seg(t, 27.0, 27.6));
      op(S.p4, seg(t, 27.6, 28.4));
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
