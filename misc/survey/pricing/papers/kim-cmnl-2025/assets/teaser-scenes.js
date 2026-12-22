// =====================================================================
// teaser-scenes.js — Kim & Oh, Dynamic Assortment Selection and Pricing
// with Censored Preference Feedback (ICLR 2025, arXiv:2504.02324).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 summarises exact
// regret bounds from Theorems 1–3 and the qualitative synthetic benchmark
// outcomes from Section 5 (no numerical values read from plots).
// Scene 5 summarises the contribution with the title card.
// Colours: orange = price censorship (p > v filtered out unobserved),
//                   naive MNL pricing failure (ONM, DASP-MNL, ETC);
//          blue   = C-MNL model, LCB pricing avoiding censorship,
//                   UCBA-LCBP / TSA-LCBP / UCBA-ELCBP bounds & O(1) OMD.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '複数商品を選んで価格付けする市場では、買い手は<span class="A">評価額を超える価格の商品を候補から除外</span>し、残りから高々 1 つを購入する。', en: '' },
    { ja: '売り手は購入された 1 商品しか見えず<span class="A">価格打ち切りを観測できない</span>ため、従来の収益最大化価格（ONM・DASP-MNL）では正しく学べない。', en: '' },
    { ja: '<span class="B">LCB 価格設定</span>で価格を評価額の下限に抑えて打ち切りを防ぎ、<span class="B">UCB・TS で品揃えを選ぶ</span>ことで標準 MNL として学習する。', en: '' },
    { ja: 'UCB 版で <span class="B">Õ(d<sup>3/2</sup>√(T/κ))</span>、TS 版で <span class="B">Õ(d<sup>2</sup>√(T/κ))</span> の上界を証明し、合成実験（N = 10, 15, 20）で劣線形 regret を確認した。', en: '' },
    { ja: '非観測な価格打ち切りを含む <span class="B">C-MNL モデル</span>と <span class="B">LCB 価格・UCB/TS 品揃え選択</span>により、品揃えと価格の同時学習を実現した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 635;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 15) + '">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: C-MNL 3-step purchase process =====
    var g1 = S.g[0];
    T(g1, 84, 114, 'C-MNL モデルの 1 期の購買プロセス（Definition 1）', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });

    var cards1 = [
      { y: 146, name: '商品 2', p: 'p₂,ₜ ≤ v₂,ₜ', ok: true,  chosen: true },
      { y: 242, name: '商品 4', p: 'p₄,ₜ ≤ v₄,ₜ', ok: true,  chosen: false },
      { y: 338, name: '商品 5', p: 'p₅,ₜ ＞ v₅,ₜ', ok: false, chosen: false }
    ];
    S.s1Items = [];
    cards1.forEach(function (c) {
      var box = el('rect', { x: 86, y: c.y, width: 170, height: 70, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g1);
      T(g1, 171, c.y + 30, c.name, { 'font-size': 16, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      T(g1, 171, c.y + 54, c.p, { 'font-size': 14, fill: c.ok ? C.b : C.a, 'font-weight': 650, 'text-anchor': 'middle' });

      var badge = el('g', { opacity: 0 }, g1);
      if (!c.ok) {
        el('rect', { x: 288, y: c.y + 12, width: 256, height: 46, rx: 8, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, badge);
        T(badge, 416, c.y + 41, '価格高すぎ → 買い手が除外', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      } else if (c.chosen) {
        el('rect', { x: 288, y: c.y + 12, width: 256, height: 46, rx: 8, fill: C.b }, badge);
        T(badge, 416, c.y + 41, '残余集合から選好で購入（y = 1）', { 'font-size': 15, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
      } else {
        el('rect', { x: 288, y: c.y + 12, width: 256, height: 46, rx: 8, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.5 }, badge);
        T(badge, 416, c.y + 41, '検討されたが非選択（y = 0）', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'middle' });
      }
      S.s1Items.push({ box: box, badge: badge, ok: c.ok });
    });

    var p1 = at(1.2, el('g', {}, g1));
    T(p1, PX, 148, '打ち切り多項ロジット（C-MNL）', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 188, '提示：品揃え ' + sub('S', 't') + '（|' + sub('S', 't') + '| ≤ ' + m('K') + '）と価格 ' + sub('p', 't'), { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 224, '評価額：' + sub('v', 'i,t') + ' = ' + sub('x', 'i,t') + sup('⊤', 12) + sub('θ', 'v'), { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 254, '価格感度：' + sub('α', 'i,t') + ' = ' + sub('w', 'i,t') + sup('⊤', 12) + sub('θ', 'α'), { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 304, '活性化関数 1(' + sub('p', 'i,t') + ' ≤ ' + sub('v', 'i,t') + ')', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p1, PX, 336, '評価額を超える商品は候補から消え、', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 362, '残った商品と非購買 ' + sub('i', '0') + ' から', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 388, 'MNL 確率で高々 1 つ購入される', { 'font-size': 14.5, fill: C.ink });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Unobserved censorship blind spot =====
    var g2 = S.g[1];
    T(g2, 84, 114, '売り手に届く観測：非選択の理由が区別できない', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });

    // Two scenarios producing identical observation y_i = 0
    el('rect', { x: 84, y: 146, width: 472, height: 112, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.6 }, g2);
    T(g2, 106, 178, 'ケース A：価格は評価額以下（p ≤ v）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(g2, 106, 206, '買い手は検討したが、他商品や非購買を確率的に選択', { 'font-size': 14, fill: C.muted });
    T(g2, 106, 236, '→ 観測されるフィードバック：' + sub('y', 'i,t') + ' = 0', { 'font-size': 15, 'font-weight': 700, fill: C.ink });

    var g2b = at(9.2, el('g', {}, g2));
    el('rect', { x: 84, y: 280, width: 472, height: 112, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g2b);
    T(g2b, 106, 312, 'ケース B：価格が評価額を超過（p ＞ v）', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    T(g2b, 106, 340, '活性化関数 1(p ≤ v) = 0 により検討対象から除外', { 'font-size': 14, fill: C.a });
    T(g2b, 106, 370, '→ 観測されるフィードバック：' + sub('y', 'i,t') + ' = 0（同じ！）', { 'font-size': 15, 'font-weight': 700, fill: C.a });

    var g2c = at(11.0, el('g', {}, g2));
    T(g2c, 320, 444, '標準 MNL へ変換できず、収益最大化価格では θ* を誤推定', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 148, '既存 MNL 動的価格の限界', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p2, PX, 212, '1(p ≤ v) = ?', { 'font-size': 42, 'font-weight': 700, fill: C.a });
    T(p2, PX, 260, '・ONM / DASP-MNL は閾値なしを仮定', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 290, '・収益最大化価格が v を超えると', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 316, '　除外が起きて勾配更新が歪む', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 356, '・さらに先行研究は主要項に 1/κ や', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 382, '　価格感度下界 1/L' + sup('n', 11) + ' への依存を含む', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // Scene 3: LCB pricing animation + UCB/TS assortment
    var g3 = S.g[2];
    T(g3, 84, 72, 'LCB 価格設定で打ち切りを防ぎながら学習する（Algorithm 1・2）', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });

    var ox3 = 90, oy3 = 415, gw3 = 465, gh3 = 250;
    // Censored region p > v (v at 70% of axis)
    var vx3 = ox3 + gw3 * 0.70;
    el('rect', { x: vx3, y: oy3 - gh3, width: ox3 + gw3 - vx3, height: gh3, fill: '#FCEBDF', 'fill-opacity': '0.6' }, g3);
    T(g3, (vx3 + ox3 + gw3) / 2, oy3 - gh3 + 26, '打ち切り (p ＞ v)', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    // Axes
    el('line', { x1: ox3, y1: oy3, x2: ox3 + gw3 + 10, y2: oy3, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ox3, y1: oy3, x2: ox3, y2: oy3 - gh3 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ox3 - 8, oy3 - gh3 - 18, '期待収益', { 'font-size': 14, fill: C.muted });
    T(g3, ox3 + gw3 + 10, oy3 + 28, '提示価格 ' + m('p'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // Revenue curve up to v
    var curvePts = [];
    for (var k = 0; k <= 50; k++) {
      var u = k / 50; // fraction of v=0.75
      var pv = 0.75 * u;
      var rv = pv * (Math.exp(0.75 - 0.4 * pv) / (1 + Math.exp(0.75 - 0.4 * pv)));
      var cx = ox3 + (pv / 1.07) * gw3;
      var cy = oy3 - (rv / 0.55) * gh3;
      curvePts.push(cx.toFixed(1) + ',' + cy.toFixed(1));
    }
    el('polyline', { points: curvePts.join(' '), fill: 'none', stroke: C.ink, 'stroke-width': 2.5 }, g3);
    el('line', { x1: vx3, y1: oy3 - gh3, x2: vx3, y2: oy3 + 8, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g3);
    T(g3, vx3, oy3 + 28, '真の評価額 ' + sub('v', 'i,t'), { 'font-size': 14, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });

    // Animated confidence interval bar & LCB price marker
    S.s3Band = el('rect', { x: ox3 + 60, y: oy3 - 14, width: 180, height: 14, rx: 4, fill: '#93B4F5', 'fill-opacity': '0.75' }, g3);
    S.s3Line = el('line', { x1: ox3 + 60, y1: oy3 - 80, x2: ox3 + 60, y2: oy3, stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }, g3);
    S.s3Dot = el('circle', { cx: ox3 + 60, cy: oy3 - 80, r: 8, fill: C.b, stroke: '#FFFFFF', 'stroke-width': 2 }, g3);
    S.s3Lab = el('text', { x: ox3 + 60, y: oy3 - 96, 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' }, g3);
    S.s3Lab.textContent = 'LCB 価格 pᵢ,ₜ';
    S.s3Stage = el('text', { x: ox3, y: 112, 'font-size': 15, 'font-weight': 700, fill: C.b }, g3);

    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 148, '非対称な探索設計', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3, PX, 188, '① 価格：LCB（悲観的）', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 216, sub('p', 'i,t') + ' = ' + sub('v̲', 'i,t') + sup('+', 12) + ' ≤ ' + sub('v', 'i,t') + ' で打ち切りを回避', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 244, '行列式条件で周期更新（価格最適化不要）', { 'font-size': 14, fill: C.muted });
    T(p3, PX, 290, '② 品揃え：UCB / TS（楽観的）', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 318, '推定誤差と価格誤差を合わせた', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 344, '探索強化型の効用で ' + sub('S', 't') + ' を選択', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 390, '③ OMD 推定：各期 O(1) コスト', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    T(g3, 940, 520, '模式図（学習に伴う信頼幅の縮小）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Theorems 1–3 & Synthetic benchmark summary =====
    var g4 = S.g[3];
    T(g4, 84, 114, '理論保証（Theorem 1〜3）と合成実験の検証（5 節）', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });

    var rows4 = [
      { y: 144, name: 'UCBA-LCBP（Algorithm 1）', rate: 'Õ(d' + sup('3/2', 14) + '√(T/κ) + d' + sup('3', 14) + '/κ)', note: 'Theorem 1 · 最悪時 Õ(K√T)、L 非依存', col: C.b, bg: C.bsoft },
      { y: 244, name: 'TSA-LCBP（Algorithm 2）',  rate: 'Õ(d' + sup('2', 14) + '√(T/κ) + d' + sup('4', 14) + '/κ)',   note: 'Theorem 2 · MNL 動的価格へ TS を初適用', col: C.b, bg: C.bsoft },
      { y: 344, name: 'UCBA-ELCBP（Algorithm 3）', rate: 'Õ(d' + sup('3/2', 14) + '√(T/κ) + cT)',                     note: 'Theorem 3 · 閾値雑音 [−c, c] に対応', col: C.ink, bg: C.panel }
    ];
    S.s4Cards = [];
    rows4.forEach(function (rw) {
      var cg = el('g', { opacity: 0 }, g4);
      el('rect', { x: 84, y: rw.y, width: 516, height: 84, rx: 11, fill: rw.bg, stroke: rw.col, 'stroke-width': 1.8 }, cg);
      T(cg, 106, rw.y + 30, rw.name, { 'font-size': 15, 'font-weight': 700, fill: rw.col });
      T(cg, 580, rw.y + 34, rw.rate, { 'font-size': 19, 'font-weight': 700, fill: rw.col, 'text-anchor': 'end' });
      T(cg, 106, rw.y + 62, rw.note, { 'font-size': 14, fill: C.muted });
      S.s4Cards.push(cg);
    });

    var p4 = at(25.2, el('g', {}, g4));
    T(p4, PX, 148, '合成データ実験（5 節・Fig. 2）', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 188, '設定：d = 4, K = 5, t ≤ 50,000', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 218, '商品数 N = 10, 15, 20 の 3 環境', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 268, '既存 3 手法（ONM / DASP-MNL / ETC）', { 'font-size': 14.5, 'font-weight': 700, fill: C.a });
    T(p4, PX, 296, '→ 打ち切り環境で機能せず急増', { 'font-size': 14.5, fill: C.a });
    T(p4, PX, 344, '提案 2 手法（UCBA / TSA-LCBP）', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 372, '→ 全設定で比較手法を上回り', { 'font-size': 14.5, fill: C.b });
    T(p4, PX, 398, '　劣線形の regret を達成', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(g4, 940, 520, '出典：論文 Theorem 1〜3・5 節の記載内容', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + Title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var boxes = [
      { x: 76,  t: 'C-MNL モデル',   v: '価格打ち切り明示',       sub: 'Definition 1（非観測除外）', col: C.ink, bg: C.panel },
      { x: 356, t: 'UCBA-LCBP',      v: 'Õ(d' + sup('3/2', 14) + '√(T/κ))', sub: 'Theorem 1（LCB＋UCB）', col: C.b, bg: C.bsoft },
      { x: 636, t: 'TSA-LCBP',       v: 'Õ(d' + sup('2', 14) + '√(T/κ))',   sub: 'Theorem 2（LCB＋TS）',  col: C.b, bg: C.bsoft }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 182, b.v, { 'font-size': 22, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 212, b.sub, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });

    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'ICLR 2025 · arXiv:2504.02324', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 344, 'Dynamic Assortment Selection and Pricing', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 378, 'with Censored Preference Feedback', { 'font-size': 25, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 422, 'Jung-hun Kim · Min-hwan Oh（Seoul National University）', { 'font-size': 15, fill: C.muted });
    T(card5, 76, 456, 'https://openreview.net/forum?id=DOXnqYLCcd · https://arxiv.org/abs/2504.02324', { 'font-size': 14, 'font-weight': 600, fill: C.b });

    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }

    items.forEach(function (it) {
      it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3));
    });

    // Scene 1: highlight censorship then choice
    S.s1Items.forEach(function (it, idx) {
      var k = seg(t, 1.5 + idx * 0.85, 2.2 + idx * 0.85);
      it.badge.setAttribute('opacity', k.toFixed(3));
      if (!it.ok && k > 0.4) {
        it.box.setAttribute('fill', '#FCEBDF');
        it.box.setAttribute('stroke', C.a);
      } else {
        it.box.setAttribute('fill', C.bsoft);
        it.box.setAttribute('stroke', C.b);
      }
    });

    // Scene 3: shrink confidence radius r from 0.46 to 0.05 so LCB price climbs safely toward v=0.75
    var ox3 = 90, oy3 = 415, gw3 = 465, gh3 = 250;
    var prog = seg(t, 17.2, 22.8);
    var r = 0.46 - 0.41 * prog;
    var vHat = 0.75 + 0.14 * (1 - prog); // slightly overestimated, yet within r
    var pLcb = Math.max(0.05, vHat - r);
    var rv = pLcb * (Math.exp(0.75 - 0.4 * pLcb) / (1 + Math.exp(0.75 - 0.4 * pLcb)));
    var cx = ox3 + (pLcb / 1.07) * gw3;
    var cy = oy3 - (rv / 0.55) * gh3;
    var ciL = ox3 + (Math.max(0, vHat - r) / 1.07) * gw3;
    var ciR = ox3 + (Math.min(1.07, vHat + r) / 1.07) * gw3;

    S.s3Band.setAttribute('x', ciL.toFixed(1));
    S.s3Band.setAttribute('width', Math.max(8, ciR - ciL).toFixed(1));
    S.s3Line.setAttribute('x1', cx.toFixed(1));
    S.s3Line.setAttribute('x2', cx.toFixed(1));
    S.s3Line.setAttribute('y1', cy.toFixed(1));
    S.s3Dot.setAttribute('cx', cx.toFixed(1));
    S.s3Dot.setAttribute('cy', cy.toFixed(1));
    if (cx < ox3 + 140) {
      S.s3Lab.setAttribute('text-anchor', 'start');
      S.s3Lab.setAttribute('x', (cx + 14).toFixed(1));
      S.s3Lab.setAttribute('y', (cy - 12).toFixed(1));
    } else {
      S.s3Lab.setAttribute('text-anchor', 'end');
      S.s3Lab.setAttribute('x', (cx - 14).toFixed(1));
      S.s3Lab.setAttribute('y', (cy - 12).toFixed(1));
    }
    S.s3Stage.textContent = prog < 0.35
      ? '初期：低い LCB 価格で安全に探索'
      : (prog < 0.8 ? '学習中：信頼幅が縮み価格が上昇' : '収束：打ち切らず真の評価額付近へ');

    // Scene 4: reveal theorem cards in order
    S.s4Cards.forEach(function (cg, idx) {
      cg.setAttribute('opacity', seg(t, 24.6 + idx * 0.75, 25.3 + idx * 0.75).toFixed(3));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 29.5
  });
})();
