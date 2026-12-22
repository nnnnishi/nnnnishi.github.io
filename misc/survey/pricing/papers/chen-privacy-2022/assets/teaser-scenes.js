// =====================================================================
// teaser-scenes.js — X. Chen, D. Simchi-Levi, Y. Wang,
// Privacy-Preserving Dynamic Personalized Pricing with Demand Learning
// (Management Science 2022; arXiv:2009.12920), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: how a price leaks y_t: an agent orders just before and after customer t and sees a small
//          price rise (Sec 1 example; toy prices, 模式図).
// Scene 2: classical DP protects every price incl. p_t -> Omega(T) regret (Prop 1);
//          anticipating DP protects only p_{t+1..T} (Def 2) (模式図).
// Scene 3: private releasers + price optimizer; PrivateMLE is called only when det doubles, so at most
//          ceil(d log_1.5 T) times. Numbers for T = 1e5, d = 2, eps_2 = 1, delta_2 = 1/T^2 are computed
//          by the explainer from Algorithm 1 step 3 and Algorithm 3 (D_inf = 57, noise std ratio 53).
// Scene 4: average regret (x1e-4), T = 1e6, d = 2: Table 1 (eps = 0.1 .. 5.0, non-private) and
//          Table 3 (input perturbation, eps = 1.0).
// Scene 5: takeaway badges + title card.
// Colours: orange = what leaks / what privacy costs; blue = what the paper keeps.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '個別の動的価格では、<span class="A">後の価格の動きから前の顧客の購買や特徴量が漏れうる</span>。', en: '' },
    { ja: '顧客 t の価格まで守ると regret が T に比例するので、<span class="B">t より後の価格だけを守る</span>。', en: '' },
    { ja: '雑音を入れた共分散と最尤推定だけで価格を決め、<span class="B">推定し直すのは行列式が2倍を超えたときだけ</span>にする。', en: '' },
    { ja: '合成データでは ε が大きいほど平均 regret が下がり、<span class="A">特徴量に直接雑音を入れる方法</span>より小さかった。', en: '' },
    { ja: 'プライバシーの保証と regret の保証を同時に示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;
  var SOFT_A = '#FCEBDF';
  function sub(s) { return '<tspan baseline-shift="sub" font-size="70%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- Scene 4: Table 1 (T = 1e6, d = 2) and Table 3 (input perturbation), x1e-4 ----------
  var BARS = [
    { n: 'ε = 0.1', v: 46.0, c: C.b },
    { n: 'ε = 0.2', v: 19.8, c: C.b },
    { n: 'ε = 0.5', v: 11.5, c: C.b },
    { n: 'ε = 1.0', v: 5.6, c: C.b },
    { n: 'ε = 5.0', v: 5.5, c: C.b },
    { n: '非公開', v: 0.6, c: C.gray },
    { n: '入力摂動 ε = 1.0', v: 95.3, c: C.a }
  ];

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: leakage through prices (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '漏れの例：前後に注文して価格の変化を見る（論文 1 節）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: 70, y1: 330, x2: 590, y2: 330, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    t2(g1, 590, 356, '時間', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var people = [
      { x: 160, lab: '第三者', sub: '回 t − 1', col: C.a },
      { x: 330, lab: '顧客 t', sub: '薬を買った？', col: C.muted },
      { x: 500, lab: '第三者', sub: '回 t + 1', col: C.a }
    ];
    S.s1p = people.map(function (p, i) {
      var g = el('g', {}, g1);
      el('circle', { cx: p.x, cy: 300, r: 20, fill: i === 1 ? '#F2F4F7' : SOFT_A, stroke: p.col, 'stroke-width': 2 }, g);
      t2(g, p.x, 386, p.lab, '', { 'font-size': 15.5, 'font-weight': 700, fill: p.col, 'text-anchor': 'middle' });
      t2(g, p.x, 410, p.sub, '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return g;
    });
    S.s1lock = el('g', {}, g1);
    el('rect', { x: 270, y: 150, width: 120, height: 60, rx: 10, fill: '#F2F4F7', stroke: C.muted, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, S.s1lock);
    t2(S.s1lock, 330, 176, '(xₜ, pₜ, yₜ)', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s1lock, 330, 198, '通信は暗号化', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    S.s1b1 = el('rect', { x: 140, y: 270, width: 40, height: 0, rx: 4, fill: C.a }, g1);
    S.s1b2 = el('rect', { x: 480, y: 270, width: 40, height: 0, rx: 4, fill: C.a }, g1);
    S.s1l1 = t2(g1, 160, 172, '価格 0.50', '', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.s1l2 = t2(g1, 500, 160, '価格 0.53', '', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.s1inf = el('g', {}, g1);
    el('rect', { x: 70, y: 436, width: 520, height: 56, rx: 12, fill: SOFT_A, stroke: C.a, 'stroke-width': 2 }, S.s1inf);
    t2(S.s1inf, 330, 471, '価格が上がった → 顧客 t は買った（yₜ = 1）らしい', '', { 'font-size': 18, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 150, '価格から漏れるもの', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 190, '購買 yₜ：販売が増えると', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 216, '価格を上げる方策では、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 242, '前後の価格差で分かる', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 290, '特徴量 xₜ：似た顧客に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 316, '似た価格を出す方策では、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 342, '推測した特徴量で前後に', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 368, '来ると推し量れる', '', { 'font-size': 15.5, fill: C.ink });
    t2(g1, 940, 518, '模式図（論文 1 節の例。価格の値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: classical DP vs anticipating DP =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '攻撃者が見られるとみなす価格の範囲', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    function row(g, y, title) {
      t2(g, 70, y - 16, title, '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      var r = {};
      r.pre = el('rect', { x: 70, y: y, width: 130, height: 50, rx: 8, 'stroke-width': 1.6 }, g);
      r.cur = el('rect', { x: 212, y: y, width: 100, height: 50, rx: 8, 'stroke-width': 2.4 }, g);
      r.post = el('rect', { x: 324, y: y, width: 266, height: 50, rx: 8, 'stroke-width': 2 }, g);
      r.tpre = t2(g, 135, y + 31, 'p₁ … pₜ₋₁', '', { 'font-size': 16, 'text-anchor': 'middle' });
      r.tcur = t2(g, 262, y + 31, 'pₜ', '', { 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle' });
      r.tpost = t2(g, 457, y + 31, 'pₜ₊₁ … p' + sub('T'), '', { 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle' });
      return r;
    }
    function paint(r, pre, cur, post) {
      [[r.pre, r.tpre, pre], [r.cur, r.tcur, cur], [r.post, r.tpost, post]].forEach(function (x) {
        x[0].setAttribute('fill', x[2][0]); x[0].setAttribute('stroke', x[2][1]);
        x[1].querySelector('text').setAttribute('fill', x[2][2]);
      });
    }
    var OR = [SOFT_A, C.a, C.a], GR = ['#F2F4F7', '#9AA4B2', C.muted], BL = [C.bsoft, C.b, C.b];
    S.s2r1 = el('g', {}, g2);
    var r1 = row(S.s2r1, 150, '通常の差分プライバシー（Definition 1）');
    paint(r1, OR, OR, OR);
    S.s2r1note = t2(S.s2r1, 70, 236, 'pₜ も守る対象 → pₜ を xₜ に合わせて変えられない', '', { 'font-size': 15, fill: C.a, 'font-weight': 650 });
    S.s2r2 = el('g', {}, g2);
    var r2 = row(S.s2r2, 320, '予見的差分プライバシー（Definition 2）');
    paint(r2, GR, GR, BL);
    r2.cur.setAttribute('stroke-dasharray', '5 4');
    t2(S.s2r2, 135, 398, 'xₜ を知る前', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(S.s2r2, 262, 398, '暗号化', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(S.s2r2, 457, 398, '偽の顧客なら見られる', '', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    S.s2r2note = t2(S.s2r2, 70, 450, '(xₜ, yₜ) を変えても、t より後の価格の分布はほぼ変わらない', '', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    var p2a = S.p2a = el('g', {}, g2);
    t2(p2a, PX, 150, 'Proposition 1', '', { 'font-size': 16, fill: C.muted });
    t2(p2a, PX, 186, 'ε &lt; ln 2、δ &lt; 1/4 なら', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2a, PX, 222, 'どの方策も Ω(T)', '', { 'font-size': 23, 'font-weight': 700, fill: C.a });
    var p2b = S.p2b = el('g', {}, g2);
    t2(p2b, PX, 320, 'Shariff &amp; Sheffet (2018)', '', { 'font-size': 15, fill: C.muted });
    t2(p2b, PX, 346, 'の joint DP と同じ考え方', '', { 'font-size': 15, fill: C.muted });
    t2(p2b, PX, 386, '需要のモデルによらない', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p2b, PX, 412, '保証になる', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(g2, 940, 518, '模式図（論文 4.1〜4.2 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: private releasers and the number of MLE calls =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '公開器だけが機密のデータに触れ、推定し直す回数を抑える', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 112, width: 150, height: 150, rx: 12, fill: '#F2F4F7', stroke: '#9AA4B2', 'stroke-width': 1.4 }, g3);
    t2(g3, 135, 144, '機密のデータ', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(g3, 135, 186, '(xₜ, pₜ, yₜ)', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    t2(g3, 135, 212, 't = 1, 2, …', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s3rel = el('g', {}, g3);
    el('rect', { x: 250, y: 112, width: 190, height: 66, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.s3rel);
    t2(S.s3rel, 345, 140, 'PrivateCov', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s3rel, 345, 164, '共分散 ＋ 雑音の行列', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 250, y: 196, width: 190, height: 66, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.s3rel);
    t2(S.s3rel, 345, 224, 'PrivateMLE', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s3rel, 345, 248, '目的関数 ＋ 雑音 wᵀθ', '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    el('path', { d: 'M210 145 L246 145 M210 229 L246 229', stroke: C.muted, 'stroke-width': 2, fill: 'none' }, S.s3rel);
    S.s3opt = el('g', {}, g3);
    el('rect', { x: 480, y: 112, width: 120, height: 150, rx: 12, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, S.s3opt);
    t2(S.s3opt, 540, 144, '価格を', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3opt, 540, 166, '決める部分', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3opt, 540, 206, '＋ 今の xₜ', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s3opt, 540, 236, '→ pₜ', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    el('path', { d: 'M440 145 L476 145 M440 229 L476 229', stroke: C.b, 'stroke-width': 2, fill: 'none' }, S.s3opt);
    // bars: number of MLE calls
    t2(g3, 60, 318, '推定の回数（T = 100,000、d = 2 の例）', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    S.s3barA = el('rect', { x: 60, y: 336, width: 0, height: 34, rx: 4, fill: C.a }, g3);
    S.s3labA = t2(g3, 66, 393, '毎回推定し直す：100,000 回', '', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.s3barB = el('rect', { x: 60, y: 412, width: 0, height: 34, rx: 4, fill: C.b }, g3);
    S.s3labB = t2(g3, 66, 470, '行列式が2倍を超えたときだけ：高々 57 回', '', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 150, '予算を回数で分ける', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p3, PX, 186, '推定し直すたびに合成で', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 212, '1回あたりの ε が減り、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 238, '雑音が大きくなる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 290, '回数の上限', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 322, 'D∞ = ⌈d log₁.₅ T⌉', '', { 'font-size': 21, 'font-weight': 700, fill: C.b });
    S.p3b = el('g', {}, g3);
    t2(S.p3b, PX, 380, '雑音の標準偏差は', '', { 'font-size': 15.5, fill: C.ink });
    t2(S.p3b, PX, 406, '毎回推定するときの', '', { 'font-size': 15.5, fill: C.ink });
    t2(S.p3b, PX, 438, '約 1/53', '', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    t2(g3, 940, 518, 'ε₂ = 1、δ₂ = 1/T² として Algorithm 1・3 の式から解説者が計算', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Table 1 and Table 3 bars =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '平均 regret（×10⁻⁴、T = 10⁶、d = 2、20 回の平均）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var bx0 = 230, bx1 = 600, vmax = 100;
    S.s4 = BARS.map(function (r, i) {
      var y = 108 + i * 52, g = el('g', {}, g4);
      t2(g, bx0 - 12, y + 24, r.n, '', { 'font-size': 15, fill: r.c === C.a ? C.a : C.ink, 'text-anchor': 'end', 'font-weight': r.c === C.a ? 700 : 400 });
      var bar = el('rect', { x: bx0, y: y + 5, width: 0, height: 30, rx: 4, fill: r.c }, g);
      var lab = t2(g, 0, y + 26, String(r.v.toFixed(1)), '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
      return { g: g, bar: bar, lab: lab, w: r.v / vmax * (bx1 - bx0), t: 24.6 + i * 0.5 };
    });
    el('line', { x1: bx0, y1: 104, x2: bx0, y2: 108 + BARS.length * 52 - 8, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX + 10, y: 120, width: 260, height: 130, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 26, 152, 'ε を 0.1 → 1.0 にすると', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 26, 188, '46.0 → 5.6', '', { 'font-size': 23, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 26, 222, '（論文の Table 1）', '', { 'font-size': 14, fill: C.muted });
    el('rect', { x: PX + 10, y: 274, width: 260, height: 150, rx: 12, fill: SOFT_A, stroke: C.a, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 26, 306, '特徴量に雑音を入れると', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    t2(p4, PX + 26, 342, 'ε = 1.0 で 95.3', '', { 'font-size': 21, 'font-weight': 700, fill: C.a });
    t2(p4, PX + 26, 374, '提案方策は 5.6', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX + 26, 402, '（論文の Table 3）', '', { 'font-size': 14, fill: C.muted });
    t2(g4, 940, 518, '論文の Table 1・3 の数値から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, col: C.b, soft: C.bsoft, title: '予見的差分プライバシー：t より後の価格だけを守る', desc: '顧客 t の価格まで守る通常の差分プライバシーでは、どの方策も regret が Ω(T)（Proposition 1）。' },
      { y: 144, col: C.a, soft: SOFT_A, title: '一般の場合：Õ(ε⁻¹√(d³T))', desc: '特徴量の列が事前に任意に決められる場合。最尤推定は高々 ⌈d log₁.₅ T⌉ 回（Theorem 1）。' },
      { y: 228, col: C.b, soft: C.bsoft, title: 'i.i.d. の特徴量：Õ(d√T + ε⁻²d²)', desc: '最初に無作為な価格で探索すると、プライバシーの項が T によらない足し算の項になる（Theorem 2）。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: b.soft, stroke: b.col, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: b.col });
      t2(bg, 82, b.y + 55, b.desc, '', { 'font-size': 14.5, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 326, width: 840, height: 166, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 360, 'Management Science · 2022 · arXiv 2009.12920', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 396, 'Privacy-Preserving Dynamic Personalized Pricing', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 422, 'with Demand Learning', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Xi Chen, David Simchi-Levi, Yining Wang（NYU, MIT, University of Florida）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'https://arxiv.org/abs/2009.12920  ·  doi.org/10.1287/mnsc.2021.4129', '', { 'font-size': 14, fill: '#94A3B8' });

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

    // Scene 1
    if (a1 > 0.002) {
      S.s1p.forEach(function (g, i) { op(g, seg(t, 0.3 + i * 0.5, 0.8 + i * 0.5)); });
      op(S.s1lock, seg(t, 1.6, 2.2));
      var k1 = seg(t, 2.4, 3.2), k2 = seg(t, 3.6, 4.4);
      S.s1b1.setAttribute('y', (280 - 100 * k1).toFixed(1)); S.s1b1.setAttribute('height', (100 * k1).toFixed(1));
      S.s1b2.setAttribute('y', (280 - 106 * k2).toFixed(1)); S.s1b2.setAttribute('height', (106 * k2).toFixed(1));
      op(S.s1l1, k1); op(S.s1l2, k2);
      op(S.s1inf, seg(t, 4.8, 5.5));
      op(S.p1, seg(t, 5.6, 6.4));
    }

    // Scene 2
    if (a2 > 0.002) {
      op(S.s2r1, seg(t, 8.4, 9.0));
      op(S.p2a, seg(t, 9.6, 10.4));
      op(S.s2r2, seg(t, 11.4, 12.2));
      op(S.p2b, seg(t, 12.8, 13.6));
    }

    // Scene 3
    if (a3 > 0.002) {
      op(S.s3rel, seg(t, 16.4, 17.0));
      op(S.s3opt, seg(t, 17.2, 17.8));
      var kA = seg(t, 18.2, 19.4), kB = seg(t, 19.6, 20.2);
      S.s3barA.setAttribute('width', (530 * kA).toFixed(1));
      S.s3barB.setAttribute('width', Math.max(2, 530 * 57 / 100000 * kB).toFixed(2));
      op(S.s3barB, kB);
      op(S.s3labA, seg(t, 18.8, 19.4)); op(S.s3labB, seg(t, 20.0, 20.6));
      op(S.p3, seg(t, 18.0, 18.8));
      op(S.p3b, seg(t, 21.0, 21.8));
    }

    // Scene 4
    if (a4 > 0.002) {
      S.s4.forEach(function (it) {
        var k = seg(t, it.t, it.t + 0.8);
        it.bar.setAttribute('width', (it.w * k).toFixed(1));
        it.lab.querySelector('text').setAttribute('x', (230 + it.w * k + 8).toFixed(1));
        op(it.lab, seg(t, it.t + 0.6, it.t + 0.9));
      });
      op(S.p4, seg(t, 28.6, 29.4));
    }

    // Scene 5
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
