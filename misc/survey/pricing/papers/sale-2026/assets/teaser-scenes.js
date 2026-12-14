// =====================================================================
// teaser-scenes.js — J. Zou, Y. Li, Z. Zheng, SALE: Source-Aware Dynamic Pricing with Strategic Buyers
// (arXiv:2610.22516), unofficial explainer. Player: ../../../assets/teaser-engine.js.
// Scene 1: verified vs reportable features; reports can be manipulated at a quadratic cost (Sec 1, 2.2).
// Scene 2: equilibrium: exploration ignores reports -> truthful; exploitation announces a calibrated rule
//          p = g(psi^{-1}(theta' x)) that yields g(theta' x0) (Prop 1, 2).
// Scene 3: personalised exploration intervals from verified features vs the full range [0, B] (Sec 3.1; 模式図).
// Scene 4: terminal mean regret reductions reported in the text (Sec 5.2.1, 5.2.2, 5.3).
// Scene 5: takeaway badges + title card.
// Colours: orange = reportable features / manipulation / blind full-range exploration;
//          blue = verified features / SALE.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '特徴量には<span class="B">検証済みのもの</span>と、<span class="A">安い価格を得るために操作されうる自己申告のもの</span>がある。', en: '' },
    { ja: '探索では申告を使わないので正直に申告され、活用では<span class="B">操作を見越して補正した価格ルール</span>を公表する。', en: '' },
    { ja: 'SALE は<span class="B">検証済みの特徴量で買い手ごとに探索の区間を絞る</span>。全範囲から探索するより損失が小さい。', en: '' },
    { ja: '最終的な平均 regret は、<span class="B">全範囲から探索する方法より約 69〜72% 小さかった</span>（合成データ）。', en: '' },
    { ja: '情報源を区別すると、操作を防ぎながら信頼できる情報で探索を絞れる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 650;
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  var S3 = { x0: 160, x1: 600 };
  function x3(v) { return S3.x0 + v / 140 * (S3.x1 - S3.x0); }
  var BUY = [{ c: 58, h: 14, v: 63 }, { c: 82, h: 14, v: 77 }, { c: 70, h: 22, v: 81 }, { c: 46, h: 12, v: 43 }];

  var RES = [
    { name: '合成 d = 20〜1000', sub: '対 Blind ETC-K', lo: 69, hi: 72, lab: '約 69〜72%' },
    { name: '合成・非対称な雑音', sub: '対 雑音を正規とした版', lo: 36.8, hi: 36.8, lab: '約 36.8%' },
    { name: 'AutoLoan（208,084 件）', sub: '対 Blind ETC-K', lo: 32.9, hi: 32.9, lab: '32.9%' }
  ];
  var S4 = { x0: 300, unit: 3.8 };

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '買い手のプロフィール（ローンと保険の例）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s1v = el('g', {}, g1);
    el('rect', { x: 60, y: 120, width: 260, height: 220, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, S.s1v);
    t2(S.s1v, 80, 152, '検証済みの特徴量', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    ['返済の履歴', '口座の動き', '第三者の信用情報'].forEach(function (s, i) { t2(S.s1v, 80, 196 + i * 34, '・' + s, '', { 'font-size': 15.5, fill: C.ink }); });
    t2(S.s1v, 80, 318, '変えられない', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    S.s1r = el('g', {}, g1);
    el('rect', { x: 350, y: 120, width: 260, height: 220, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.s1r);
    t2(S.s1r, 370, 152, '自己申告の特徴量', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    ['申込書への回答', '走行距離（保険）', 'その他の申告'].forEach(function (s, i) { t2(S.s1r, 370, 196 + i * 34, '・' + s, '', { 'font-size': 15.5, fill: C.ink }); });
    t2(S.s1r, 370, 318, '費用をかけて操作しうる', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    S.s1c = el('g', {}, g1);
    el('rect', { x: 60, y: 372, width: 550, height: 96, rx: 12, fill: '#FFFFFF', stroke: '#CBD2DC' }, S.s1c);
    t2(S.s1c, 335, 408, '評価額 v_t = θ₀ᵀx⁰_t + z_t（θ₀ はスパース、z_t の分布は未知）', '', { 'font-size': 15.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s1c, 335, 440, '操作の費用 ½ (x_R − x⁰_R)ᵀ A (x_R − x⁰_R)', '', { 'font-size': 15.5, fill: C.a, 'text-anchor': 'middle' });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 150, '高次元', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 180, '候補は数百から数千', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 230, '見えるのは購買の有無', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 260, 'y_t = 1{p_t ≤ v_t}', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 310, '既存研究は情報源を', '', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 338, '区別せず、検証済みの', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 362, '特徴量まで操作されうる', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 386, 'ものとして扱う', '', { 'font-size': 15.5, fill: C.ink });
    t2(g1, 940, 518, '論文 1 節・2 節', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '公表する価格ルールと買い手の均衡（Proposition 1・2）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s2e = el('g', {}, g2);
    el('rect', { x: 60, y: 120, width: 270, height: 200, rx: 12, fill: '#F8FAFC', stroke: '#CBD2DC', 'stroke-width': 1.4 }, S.s2e);
    t2(S.s2e, 80, 154, '探索', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(S.s2e, 80, 192, '価格は申告に依存しない', '', { 'font-size': 15.5, fill: C.ink });
    t2(S.s2e, 80, 222, '（検証済みの特徴量だけ）', '', { 'font-size': 15.5, fill: C.ink });
    t2(S.s2e, 80, 270, '正直な申告が唯一の最適', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s2e, 80, 298, '学習用のデータが歪まない', '', { 'font-size': 14.5, fill: C.muted });
    S.s2x = el('g', {}, g2);
    el('rect', { x: 350, y: 120, width: 270, height: 200, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, S.s2x);
    t2(S.s2x, 370, 154, '活用', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(S.s2x, 370, 192, '買い手は操作を選ぶ', '', { 'font-size': 15.5, fill: C.a });
    t2(S.s2x, 370, 222, '公表：p = g(ψ⁻¹(θ₀ᵀx_t))', '', { 'font-size': 15.5, fill: C.ink });
    t2(S.s2x, 370, 270, '結果の価格 = g(θ₀ᵀx⁰_t)', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(S.s2x, 370, 298, '真の特徴量を見たのと同じ', '', { 'font-size': 14.5, fill: C.muted });
    S.s2n = el('g', {}, g2);
    el('rect', { x: 60, y: 350, width: 560, height: 120, rx: 12, fill: '#FFFFFF', stroke: '#CBD2DC' }, S.s2n);
    t2(S.s2n, 80, 386, 'ψ は較正の方程式の解', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(S.s2n, 80, 418, '(u − ψ(u)) ψ′(u) = β_Rᵀ A⁻¹ β_R [1 − F(g(u) − u)] g′(u)', '', { 'font-size': 15, fill: C.ink });
    t2(S.s2n, 80, 450, '操作の量を見越して、申告から真の指標を逆算する', '', { 'font-size': 14.5, fill: C.muted });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 150, '前提', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p2, PX, 182, '売り手は方策を約束し、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 208, '各回に段階と価格ルール', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 234, 'を公表する。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 280, '買い手は近視眼的で、申告', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 306, 'の時点では評価額の分布', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 332, 'だけを知る。', '', { 'font-size': 15.5, fill: C.ink });
    t2(g2, 940, 518, '論文 2.2 節', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '探索の価格をどこから引くか', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s3rows = BUY.map(function (b, i) {
      var y = 130 + i * 76, g = el('g', {}, g3);
      t2(g, 60, y + 22, '買い手 ' + 'ABCD'[i], '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink });
      el('rect', { x: x3(0), y: y, width: x3(140) - x3(0), height: 32, rx: 4, fill: '#FCEBDF', stroke: C.a, 'stroke-opacity': 0.5 }, g);
      var iv = el('rect', { x: x3(b.c - b.h), y: y - 5, width: x3(b.c + b.h) - x3(b.c - b.h), height: 42, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.2 }, g);
      el('line', { x1: x3(b.v), y1: y - 9, x2: x3(b.v), y2: y + 41, stroke: C.ink, 'stroke-width': 2.4 }, g);
      return { g: g, iv: iv };
    });
    t2(g3, x3(0), 440, '0', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g3, x3(140), 440, 'B', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s3leg = el('g', {}, g3);
    el('rect', { x: 160, y: 462, width: 16, height: 16, rx: 3, fill: '#FCEBDF', stroke: C.a }, S.s3leg);
    t2(S.s3leg, 182, 476, 'Blind ETC-K：全範囲 [0, B]', '', { 'font-size': 14.5, fill: C.a });
    el('rect', { x: 400, y: 462, width: 16, height: 16, rx: 3, fill: C.bsoft, stroke: C.b }, S.s3leg);
    t2(S.s3leg, 422, 476, 'SALE：[L_k, U_k]', '', { 'font-size': 14.5, fill: C.b });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, '区間の作り方', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 170, '検証済みの特徴量と推定値', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 194, 'で当てはめの範囲を求め、', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 218, '推定誤差と雑音の幅だけ広げる', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 266, '補正した応答', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 296, 'Y_t = L_k + W_k y_t の期待値', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 320, 'は θ₀ᵀx⁰_t。Lasso で推定し、', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 344, '雑音の分布はカーネルで推定', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 392, '外れても自己回復する', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 420, '（Theorem 3）', '', { 'font-size': 15, fill: C.ink });
    t2(g3, 940, 518, '模式図（区間と評価額は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4 =====
    var g4 = S.g[3];
    t2(g4, 60, 82, '最終的な平均 regret の減少（T = 819,000、100 回の平均）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: S4.x0, y1: 120, x2: S4.x0, y2: 450, stroke: C.ink, 'stroke-width': 1.4 }, g4);
    [0, 20, 40, 60, 80].forEach(function (v) {
      var x = S4.x0 + v * S4.unit;
      if (v) el('line', { x1: x, y1: 120, x2: x, y2: 450, stroke: '#E5E9F0' }, g4);
      t2(g4, x, 474, v + '%', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    S.s4 = RES.map(function (r, i) {
      var y = 140 + i * 104;
      t2(g4, S4.x0 - 14, y + 22, r.name, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'end' });
      t2(g4, S4.x0 - 14, y + 46, r.sub, '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
      var bar = el('rect', { x: S4.x0, y: y + 6, width: 0, height: 40, rx: 4, fill: C.b }, g4);
      var rng = r.hi > r.lo ? el('rect', { x: S4.x0 + r.lo * S4.unit, y: y + 6, width: (r.hi - r.lo) * S4.unit, height: 40, fill: '#93B4F5' }, g4) : null;
      var lab = t2(g4, S4.x0 + r.hi * S4.unit + 10, y + 32, r.lab, '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
      return { bar: bar, rng: rng, lab: lab, r: r };
    });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: 700, y: 130, width: 230, height: 170, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, 716, 162, 'RMLP-2 は', '', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    t2(p4, 716, 190, '操作を補正せず、', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, 716, 214, 'どの実験でも regret', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, 716, 238, 'が最も大きかった', '', { 'font-size': 14.5, fill: C.ink });
    t2(p4, 716, 278, 'AutoLoan はばらつき大', '', { 'font-size': 13.5, fill: C.muted });
    t2(g4, 940, 518, '論文 5.2〜5.3 節の本文の値から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: '情報源を区別した均衡の特徴づけ', desc: '探索は申告に依存させず正直な申告を引き出し、活用は較正した価格ルールで操作を打ち消す（Proposition 1・2）。' },
      { y: 144, title: '幅の係数つきの regret の上界', desc: 'C ρ_A' + sup('4') + ' ω' + sup('κ_m') + ' (TΛ_T)' + sup('α_m') + '。探索の区間を狭めた効果が明示される（Theorem 4）。' },
      { y: 228, title: '高次元・雑音の分布が未知・従属する買い手', desc: '補正した応答の Lasso と、局所化した経験過程によるカーネル推定の保証（Theorem 1・2）。' }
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
    t2(S.s5card, 88, 362, 'arXiv · 2026 · 2610.22516', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 404, 'SALE: Source-Aware Dynamic Pricing', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 432, 'with Strategic Buyers', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 460, 'Jinjiang Zou, Yang Li, Zemin Zheng（University of Science and Technology of China）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 484, 'https://arxiv.org/abs/2610.22516', '', { 'font-size': 14, fill: '#94A3B8' });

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
      op(S.s1v, seg(t, 0.4, 1.0));
      op(S.s1r, seg(t, 1.4, 2.0));
      op(S.s1c, seg(t, 3.0, 3.6));
      op(S.p1, seg(t, 4.2, 5.0));
    }

    if (a2 > 0.002) {
      op(S.s2e, seg(t, 8.4, 9.0));
      op(S.s2x, seg(t, 9.8, 10.4));
      op(S.s2n, seg(t, 11.4, 12.0));
      op(S.p2, seg(t, 12.4, 13.2));
    }

    if (a3 > 0.002) {
      S.s3rows.forEach(function (r, i) {
        op(r.g, seg(t, 16.4 + i * 0.4, 16.9 + i * 0.4));
        op(r.iv, seg(t, 18.4 + i * 0.3, 18.9 + i * 0.3));
      });
      op(S.s3leg, seg(t, 19.6, 20.2));
      op(S.p3, seg(t, 20.0, 20.8));
    }

    if (a4 > 0.002) {
      S.s4.forEach(function (b, i) {
        var f = seg(t, 24.6 + i * 0.8, 25.6 + i * 0.8);
        b.bar.setAttribute('width', (b.r.lo * S4.unit * f).toFixed(1));
        if (b.rng) op(b.rng, seg(t, 25.6 + i * 0.8, 26.0 + i * 0.8));
        op(b.lab, seg(t, 25.4 + i * 0.8, 26.0 + i * 0.8));
      });
      op(S.p4, seg(t, 28.8, 29.6));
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
