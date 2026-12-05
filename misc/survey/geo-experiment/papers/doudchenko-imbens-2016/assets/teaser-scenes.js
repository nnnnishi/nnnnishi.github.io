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
  function title(g, o) {
    var n = o.cards.length, w = 330, gap = 46, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 168, 'font-size': 14.5, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.0 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 216 + i * 38, 'font-size': o.tsize || 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 216 + o.title.length * 38;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 52 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 62 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Doudchenko & Imbens, Balancing, Regression, Difference-In-Differences
// and Synthetic Control Methods: A Synthesis (NBER WP 22791 / arXiv:1610.07748v2, 2017).
// Unofficial explainer.
// Scene 1: schematic (模式図) of missing counterfactual Y_{0,T}(0) and panel shapes (N vs T_0).
// Scene 2: the 4 restrictions matrix (Section 4.2 & 5).
// Scene 3: schematic (模式図) of elastic net objective + leave-one-control-out CV.
// Scene 4: West Germany 1995 estimates & SEs from Table 2 + California sum of weights from Table 1.
// Colours: orange = fixed structural restrictions (DID / SC); blue = regularized unconstrained elastic net.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '対照数 N と介入前期間数 T₀ が同程度だと、単純な回帰も単一マッチングも難しくなる。', en: '' },
    { ja: '差の差と合成コントロールは、反実仮想の線形結合に課す<span class="A">4つの制約</span>の組み合わせで区別できる。', en: '' },
    { ja: '<span class="B">4制約をすべて外し</span>、elastic net 罰則と対照単位の交差検証で切片と重みを推定する。', en: '' },
    { ja: '西ドイツ統一（1995年）では、<span class="B">Elastic net</span> の標準誤差 1,147 が元 SCM や差の差を下回った。', en: '' },
    { ja: '既存手法の制約を分解し、正則化と切片つき拡張の共通の枠組みを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: panel completion matrix & N vs T0 =====
    var g1 = S.g[0];
    T(g1, 60, 86, '未観測の反実仮想 Y₀,ₜ(0) をパネルの残り3ブロックから補完する', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var mx = 100, my = 128, cw = 82, ch = 54;
    var cols = ['処置 0', '対照 1', '対照 2', '…', '対照 N'];
    var rows = ['時点 T', '時点 T₀', '…', '時点 1'];
    cols.forEach(function (c, j) {
      T(g1, mx + 80 + j * cw + cw / 2, my - 10, c, { 'font-size': 14, fill: j === 0 ? C.b : C.muted, 'font-weight': j === 0 ? 650 : 400, 'text-anchor': 'middle' });
    });
    rows.forEach(function (r, i) {
      T(g1, mx + 68, my + i * ch + 33, r, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });
    S.cells1 = [];
    for (var i = 0; i < 4; i++) {
      for (var j = 0; j < 5; j++) {
        var isMiss = (i === 0 && j === 0);
        var isCtrlPost = (i === 0 && j > 0);
        var fill = isMiss ? '#FCEBDF' : isCtrlPost ? C.bsoft : '#F2F4F7';
        var stroke = isMiss ? C.a : isCtrlPost ? C.b : C.hair;
        var rect = el('rect', { x: mx + 80 + j * cw + 3, y: my + i * ch + 3, width: cw - 6, height: ch - 6, rx: 6, fill: fill, stroke: stroke, 'stroke-width': isMiss ? 2 : 1.2 }, g1);
        var lbl = isMiss ? '？' : (i === 2 || j === 3 ? '·' : '観測');
        var tx = T(g1, mx + 80 + j * cw + cw / 2, my + i * ch + 34, lbl, { 'font-size': isMiss ? 20 : 13.5, 'font-weight': isMiss ? 700 : 400, fill: isMiss ? C.a : isCtrlPost ? C.b : C.muted, 'text-anchor': 'middle' });
        S.cells1.push({ r: rect, t: tx, isMiss: isMiss, t0: 0.7 + (i + j) * 0.14 });
      }
    }
    S.eq1 = el('g', {}, g1);
    el('rect', { x: 100, y: 374, width: 492, height: 64, rx: 10, fill: C.bsoft }, S.eq1);
    T(S.eq1, 346, 402, '共通の補完式： Ŷ₀,ₜ(0) = μ + Σ ωᵢ Yᵢ,ₜ', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.eq1, 346, 426, 'T₀ ≈ N では単純な最小二乗法が不安定になり正則化が要る', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });

    S.p1 = TZ.panel(g1, PX, 145, 'パネルの3類型', C.ink, [
      ['N ≫ T₀：マッチング向き', 15], null,
      ['T₀ ≫ N：時系列回帰向き', 15], null,
      ['T₀ ≈ N：多くの実データ', 15, C.a, 650], ['制約か正則化が不可欠', 15, C.muted]
    ]);
    TZ.note(g1, '模式図（論文 2・4.1 節）');

    // ===== scene 2: 4 restrictions matrix =====
    var g2 = S.g[1];
    T(g2, 60, 86, '既存手法と提案手法が置く4つの制約（μ, ω）', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    var hdrs = ['切片 0\n(μ=0)', '和 1\n(Σω=1)', '非負\n(ω≥0)', '等重み\n(ωᵢ=ω)'];
    var colX = [255, 345, 435, 525];
    hdrs.forEach(function (h, k) {
      var parts = h.split('\n');
      T(g2, colX[k], 130, parts[0], { 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      T(g2, colX[k], 150, parts[1], { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 60, x2: 585, y1: 164, y2: 164, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    var mRows = [
      { name: '差の差（DID）', flags: [0, 1, 1, 1], col: C.a },
      { name: '元の合成コントロール', flags: [1, 1, 1, 0], col: C.a },
      { name: '制約つき回帰', flags: [1, 1, 1, 0], col: C.a },
      { name: '提案（Elastic net）', flags: [0, 0, 0, 0], col: C.b }
    ];
    S.r2 = mRows.map(function (mr, ri) {
      var y = 182 + ri * 66, rg = el('g', { opacity: 0 }, g2);
      if (ri === 3) el('rect', { x: 56, y: y - 10, width: 534, height: 54, rx: 8, fill: C.bsoft }, rg);
      T(rg, 66, y + 22, mr.name, { 'font-size': 15, 'font-weight': ri === 3 ? 650 : 500, fill: ri === 3 ? C.b : C.ink });
      mr.flags.forEach(function (f, ci) {
        var cx = colX[ci];
        if (f) {
          el('rect', { x: cx - 28, y: y + 2, width: 56, height: 30, rx: 15, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.4 }, rg);
          T(rg, cx, y + 22, '制約', { 'font-size': 13.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
        } else {
          el('rect', { x: cx - 28, y: y + 2, width: 56, height: 30, rx: 15, fill: ri === 3 ? C.b : '#F2F4F7' }, rg);
          T(rg, cx, y + 22, '自由', { 'font-size': 13.5, 'font-weight': 600, fill: ri === 3 ? '#FFFFFF' : C.muted, 'text-anchor': 'middle' });
        }
      });
      return { g: rg, t0: 8.7 + ri * 0.7 };
    });
    S.p2 = TZ.panel(g2, PX, 155, '制約が崩れる場面', C.a, [
      ['切片 0・和 1：', 15, C.ink, 600], ['極端な規模の単位では', 15], ['当てはめにくい', 15], null,
      ['非負制約：', 15, C.ink, 600], ['偏相関は負にもなりうる', 15, C.muted], ['負の重みで偏りを減らせる', 15, C.muted]
    ]);
    TZ.note(g2, '論文 4.2・5 節の整理');

    // ===== scene 3: elastic net + leave-one-control-out CV =====
    var g3 = S.g[2];
    T(g3, 60, 86, '4制約を外す代わりに elastic net 罰則と交差検証で正則化する', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.box3a = el('g', { opacity: 0 }, g3);
    el('rect', { x: 60, y: 120, width: 550, height: 112, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.box3a);
    T(S.box3a, 82, 150, '目的関数（説明変数は標準化しない）', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(S.box3a, 82, 184, 'min  ‖ Yₜ,pre − μ − ωᵀ Yc,pre ‖₂²  +  λ [ (1−α)/2 ‖ω‖₂² + α ‖ω‖₁ ]', { 'font-size': 15.5, 'font-weight': 600, fill: C.ink });
    T(S.box3a, 82, 214, 'μ は罰則なし。L₂ が重みの分散を抑え、L₁ が不要な対照を 0 に寄せる', { 'font-size': 14, fill: C.muted });

    S.box3b = el('g', { opacity: 0 }, g3);
    el('rect', { x: 60, y: 262, width: 550, height: 185, rx: 12, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.5 }, S.box3b);
    T(S.box3b, 82, 294, '対照単位を順に入れ替える交差検証（α ∈ {0.1,…,0.9}, λ > 0）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    var steps3 = [
      ['1', '対照単位 j（1〜N）を順に「偽の処置単位」に置く（単位 0 は除外）'],
      ['2', '残りの対照 N−1 単位で介入前期間から μ̂(j), ω̂(j) を推定'],
      ['3', '時点 T の予測誤差の二乗平均を最小にする (α, λ) を選ぶ']
    ];
    steps3.forEach(function (st, i) {
      var y = 322 + i * 40;
      el('circle', { cx: 96, cy: y + 2, r: 13, fill: C.b }, S.box3b);
      T(S.box3b, 96, y + 7, st[0], { 'font-size': 14, 'font-weight': 650, fill: '#FFFFFF', 'text-anchor': 'middle' });
      T(S.box3b, 120, y + 7, st[1], { 'font-size': 14.5, fill: C.ink });
    });
    S.p3 = TZ.panel(g3, PX, 155, '同じ誤差で分散も推定', C.b, [
      ['対照単位 j の時点 T での', 15], ['予測誤差の二乗平均 V̂_c', 15, C.b, 650], null,
      ['処置単位が1つでも', 15], ['標準誤差 √V̂_c を出せる', 15, C.ink, 600], null,
      ['共変量がある場合は', 14.5, C.muted], ['先に残差化してから適用', 14.5, C.muted]
    ]);
    TZ.note(g3, '模式図（論文 4.4・5.5・6.1 節）');

    // ===== scene 4: West Germany Table 2 SE & estimates =====
    var g4 = S.g[3];
    T(g4, 60, 86, '西ドイツ統一（1995年）：5手法の標準誤差と推定値', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows4 = [
      { label: 'Elastic net（提案）', se: 1147.2, est: 'τ̂ = −882', col: C.b },
      { label: '制約つき回帰', se: 1157.6, est: 'τ̂ = −790', col: C.ink },
      { label: '最良部分集合 (k=5)', se: 1364.1, est: 'τ̂ = −1,019', col: C.ink },
      { label: '元の合成コントロール', se: 1882.3, est: 'τ̂ = −1,217', col: C.a },
      { label: '差の差（DID）', se: 2874.8, est: 'τ̂ = +990', col: C.a }
    ];
    var x0 = 235, xw = 270, maxSE = 3000;
    el('line', { x1: x0, x2: x0, y1: 118, y2: 432, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [0, 1000, 2000, 3000].forEach(function (v) {
      var x = x0 + (v / maxSE) * xw;
      el('line', { x1: x, x2: x, y1: 118, y2: 432, stroke: C.hair, 'stroke-width': 1 }, g4);
      T(g4, x, 456, String(v), { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g4, x0 + xw, 480, 'プラセボ標準誤差 √V̂_c（米ドル）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.b4 = [];
    rows4.forEach(function (r, i) {
      var y = 132 + i * 60, w = (r.se / maxSE) * xw;
      T(g4, x0 - 10, y + 22, r.label, { 'font-size': 14.5, 'font-weight': i === 0 ? 650 : 400, fill: i === 0 ? C.b : C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: x0, y: y + 4, width: 0, height: 28, rx: 4, fill: r.col }, g4);
      var lab = T(g4, x0 + w + 8, y + 23, Math.round(r.se).toLocaleString() + '（' + r.est + '）', { 'font-size': 13.5, 'font-weight': 600, fill: r.col });
      S.b4.push({ r: rect, l: lab, w: w, t0: 24.8 + i * 0.55 });
    });
    S.p4 = TZ.panel(g4, PX, 145, '3事例での傾向', C.ink, [
      ['西ドイツ（表 2）：', 15, C.b, 650], ['Elastic net は 13 か国', 14.5], ['（うち負 2）で SE 最小', 14.5], null,
      ['カリフォルニア（表 1）：', 15, C.ink, 600], ['Σw = 0.55, μ = 18.5', 14.5], ['SE 16.8（元 SCM 16.1）', 14.5, C.muted], null,
      ['マリエル難民（表 3）：', 15, C.ink, 600], ['Σw = 0.37、SE は拡大', 14.5, C.muted]
    ]);
    TZ.note(g4, '論文の表 1〜3（arXiv:1610.07748v2）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['4制約の統合', 'DID・SC・回帰を1つの式に'], ['提案手法', 'elastic net ＋ プラセボ分散']],
      venue: 'NBER WORKING PAPER 22791 · ARXIV:1610.07748 · 2016',
      title: ['Balancing, Regression, Difference-In-Differences', 'and Synthetic Control Methods: A Synthesis'],
      tsize: 24,
      sub: 'バランシング・回帰・差の差・合成コントロール法の統合',
      authors: ['Nikolay Doudchenko, Guido W. Imbens'],
      url: 'arxiv.org/abs/1610.07748'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.cells1.forEach(function (c) {
      var o = seg(t, c.t0, c.t0 + 0.45);
      c.r.setAttribute('opacity', o);
      c.t.setAttribute('opacity', o);
    });
    S.eq1.setAttribute('opacity', seg(t, 2.8, 3.6));
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));

    S.r2.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.6)); });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));

    S.box3a.setAttribute('opacity', seg(t, 16.8, 17.7));
    S.box3b.setAttribute('opacity', seg(t, 18.4, 19.4));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));

    S.b4.forEach(function (b) {
      b.r.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.65))));
      b.l.setAttribute('opacity', seg(t, b.t0 + 0.45, b.t0 + 0.85));
    });
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
