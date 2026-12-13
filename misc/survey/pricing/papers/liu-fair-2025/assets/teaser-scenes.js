// =====================================================================
// teaser-scenes.js — Liu & Sun, Fairness-Aware Contextual Dynamic Pricing
// with Strategic Buyers (JASA 2026; arXiv 2501.15338).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 displays exact reported numbers
// from Sec. 6 & Appendix S.3 (HMDA 2022 real-data analysis). Scene 5 shows Theorem 2 / Corollary 1 / Theorem 3 bounds.
// Colours: orange = price disparity, strategic misreporting, linear regret without buyers' learning;
//          blue   = proposed fairness-aware pricing policy and regret reduction.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '同じ特徴量でもグループ間に大きな価格差があると、不利な買い手は<span class="A">コストを払って属性を偽装する</span>。', en: '' },
    { ja: '公平性制約を課しても、<span class="A">買い手の公平性学習を無視した方策</span>では偽装が止まらず線形 regret になる。', en: '' },
    { ja: '提案方策は<span class="B">探索期の一律価格</span>で真の属性を集め、活用期は <span class="B">δ &lt; C<sub>0</sub> の制約つき価格</span>で偽装を抑える。', en: '' },
    { ja: '2022 年 HMDA 住宅ローンデータ（480,776 件）では、基準方策より期末累積 regret を<span class="B">平均 30.71% 減らした</span>。', en: '' },
    { ja: '上界 O(√T + H(T)) と下界 Ω(√T) を示し、買い手が公平性を学べる場合のレート最適性を証明した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 635;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== scene 1: price disparity -> strategic misreporting =====
    var g1 = S.g[0];
    var ox1 = 110, oy1 = 415;
    el('line', { x1: ox1, y1: oy1, x2: 560, y2: oy1, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox1, y1: oy1, x2: ox1, y2: 110, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox1 - 10, 102, '提示価格', { 'font-size': 15, fill: C.muted });

    // Group 0 bar (high price) and Group 1 bar (low price)
    S.b1_0 = el('rect', { x: 175, y: oy1, width: 100, height: 0, rx: 6, fill: C.a }, g1);
    S.b1_1 = el('rect', { x: 375, y: oy1, width: 100, height: 0, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g1);
    T(g1, 225, oy1 + 28, '不利グループ 0', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 425, oy1 + 28, '有利グループ 1', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.t1_0 = T(g1, 225, oy1 - 246, sub('p', '0') + '(' + sub('x', 't') + ')', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.t1_1 = T(g1, 425, oy1 - 122, sub('p', '1') + '(' + sub('x', 't') + ')', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    // Price gap bracket & misreporting arrow
    var g1Gap = at(2.3, el('g', {}, g1));
    el('line', { x1: 282, y1: oy1 - 235, x2: 368, y2: oy1 - 235, stroke: C.a, 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }, g1Gap);
    el('line', { x1: 325, y1: oy1 - 235, x2: 325, y2: oy1 - 110, stroke: C.a, 'stroke-width': 2.5 }, g1Gap);
    el('line', { x1: 282, y1: oy1 - 110, x2: 368, y2: oy1 - 110, stroke: C.a, 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }, g1Gap);
    el('rect', { x: 277, y: oy1 - 186, width: 96, height: 28, rx: 6, fill: '#FFFFFF' }, g1Gap);
    T(g1Gap, 325, oy1 - 166, '価格差 ＞ ' + sub('C', '0'), { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    var g1Jump = at(3.5, el('g', {}, g1));
    el('path', { d: 'M245,148 Q325,95 405,270', fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '7 4' }, g1Jump);
    el('polygon', { points: '398,266 408,278 411,262', fill: C.a }, g1Jump);
    T(g1Jump, 345, 118, '偽装 G′ = 1', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 145, '非観測のグループ属性', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(p1, PX, 186, '真の属性 ' + sub('G', 't') + ' は売り手に見えない', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 232, '買い手の判断（式 6）', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(p1, PX, 268, m('p̂') + '<tspan dy="4" font-size="11">0</tspan><tspan dy="-4"> − </tspan>' + m('p̂') + '<tspan dy="4" font-size="11">1</tspan><tspan dy="-4"> ＞ </tspan>' + sub('C', '0') + ' なら偽装', { 'font-size': 17, fill: C.a, 'font-weight': 650 });
    T(p1, PX, 324, '例：住宅ローン査定での', { 'font-size': 15, fill: C.muted });
    T(p1, PX, 350, '代理立ち会い、端末偽装など', { 'font-size': 15, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: ignoring buyers' learning -> Omega(T) linear regret =====
    var g2 = S.g[1];
    var ox2 = 105, oy2 = 420;
    el('line', { x1: ox2, y1: oy2, x2: 560, y2: oy2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox2, y1: oy2, x2: ox2, y2: 115, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 560, oy2 + 28, '販売期間 ' + m('T'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox2 - 10, 105, '累積 regret', { 'font-size': 15, fill: C.muted });

    var dLin = '', dSqrt = '';
    for (var i2 = 0; i2 <= 60; i2++) {
      var u = i2 / 60;
      dLin += (i2 ? 'L' : 'M') + (ox2 + u * 440).toFixed(1) + ',' + (oy2 - u * 275).toFixed(1);
      dSqrt += (i2 ? 'L' : 'M') + (ox2 + u * 440).toFixed(1) + ',' + (oy2 - Math.sqrt(u) * 95).toFixed(1);
    }
    S.c2Lin = el('path', { d: dLin, fill: 'none', stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': 700, 'stroke-dashoffset': 700 }, g2);
    S.c2Sqrt = el('path', { d: dSqrt, fill: 'none', stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g2);
    var g2Lab = at(10.8, el('g', {}, g2));
    T(g2Lab, 455, 162, '学習を無視（偽装が続く）', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    T(g2Lab, 535, 312, '提案方策 O(√T)', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });

    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 145, 'Theorem 1（下界）', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(p2, PX, 212, 'Ω(T)', { 'font-size': 52, 'font-weight': 700, fill: C.a });
    T(p2, PX, 260, '買い手が公平性を学べないと', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 286, '毎回偽装され、定数以上の', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 312, '損失が毎期積み上がる', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 362, '付録 S.9 の d = 1 反例では', { 'font-size': 14, fill: C.muted });
    T(p2, PX, 386, 'Regret<tspan dy="4" font-size="11">T</tspan><tspan dy="-4"> ≥ </tspan>' + m('T') + ' / 16', { 'font-size': 15, 'font-weight': 650, fill: C.muted });
    T(g2, 940, 520, 'オーダーは Theorem 1・2、曲線は模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: two-phase algorithm =====
    var g3 = S.g[2];
    // Timeline bar: Phase 1 (Explore) + Phase 2 (Exploit)
    var ph1 = at(16.6, el('g', {}, g3));
    el('rect', { x: 75, y: 120, width: 175, height: 112, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, ph1);
    T(ph1, 162, 152, '1. 探索期', { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(ph1, 162, 178, sub('T', '0') + ' = ⌈' + m('τ') + '√' + m('T') + '⌉', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(ph1, 162, 206, '一律価格 Unif(0, B)', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });

    var ph2 = at(18.0, el('g', {}, g3));
    el('path', { d: 'M254,176 L284,176', stroke: C.b, 'stroke-width': 2.5 }, ph2);
    el('polygon', { points: '284,170 295,176 284,182', fill: C.b }, ph2);
    el('rect', { x: 298, y: 120, width: 280, height: 112, rx: 10, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 2 }, ph2);
    T(ph2, 438, 152, '2. 活用期（T − T₀）', { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(ph2, 438, 180, '公平性制約つき価格（余裕項つき）', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    T(ph2, 438, 208, '取引データ (' + sub('x', 't') + ', ' + sub('G', 't') + '′, ' + sub('p', 't') + ') を公開', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Deterrence gauge showing delta_hat dropping below C_0
    var gg3 = at(19.0, el('g', {}, g3));
    T(gg3, 75, 294, '買い手が公開履歴から学ぶ価格差 ' + m('δ̂') + ' の収束', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 75, y: 314, width: 500, height: 28, rx: 14, fill: C.panel, stroke: C.hair }, gg3);
    S.g3Fill = el('rect', { x: 75, y: 314, width: 420, height: 28, rx: 14, fill: C.a }, gg3);
    el('line', { x1: 425, y1: 304, x2: 425, y2: 352, stroke: C.ink, 'stroke-width': 3 }, gg3);
    T(gg3, 425, 376, '偽装コスト ' + sub('C', '0'), { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('line', { x1: 365, y1: 306, x2: 365, y2: 350, stroke: C.b, 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }, gg3);
    T(gg3, 355, 376, '設定値 ' + m('δ'), { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    S.g3State = T(gg3, 75, 418, 'データ蓄積 → δ̂ ≤ C₀ で偽装を抑止（Lemma 2）', { 'font-size': 15, 'font-weight': 650, fill: C.b });

    var p3 = at(17.5, el('g', {}, g3));
    T(p3, PX, 150, '設計の 2 つの要点', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(p3, PX, 194, '① 探索期は両群に同価格', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    T(p3, PX, 220, '偽装の利点がなく真の属性を収集', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 268, '② δ ＜ C₀ と余裕項', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    T(p3, PX, 296, sub('c', 'δ') + ' √(log ' + sub('T', '0') + ' / ' + sub('T', '0') + ') を引き、', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 324, '推定誤差でも制約違反を防ぐ', { 'font-size': 14.5, fill: C.muted });
    T(g3, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: HMDA 2022 real-data result (exact reported numbers only) =====
    var g4 = S.g[3];
    T(g4, 90, 118, '2022 年 HMDA 住宅ローンデータ（期末累積 regret、基準比）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var ox4 = 120, oy4 = 410, h100 = 240; // 100% -> 240px
    el('line', { x1: ox4, y1: oy4, x2: 560, y2: oy4, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: ox4, y1: oy4, x2: ox4, y2: 145, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [0, 50, 100].forEach(function (pct) {
      var y = oy4 - (pct / 100) * h100;
      if (pct > 0) el('line', { x1: ox4, y1: y, x2: 560, y2: y, stroke: C.hair, 'stroke-dasharray': '4 4' }, g4);
      T(g4, ox4 - 10, y + 5, pct + '%', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    });

    // Benchmark = 100%, Proposed = 69.29% (average 30.71% reduction)
    S.b4Base = el('rect', { x: 185, y: oy4, width: 110, height: 0, rx: 6, fill: C.a }, g4);
    S.b4Prop = el('rect', { x: 375, y: oy4, width: 110, height: 0, rx: 6, fill: C.b }, g4);
    S.t4Base = T(g4, 240, oy4 - h100 - 12, '100%（基準）', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.t4Prop = T(g4, 430, oy4 - h100 * 0.6929 - 12, '−30.71%', { 'font-size': 18, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(g4, 240, oy4 + 28, '学習なしの基準方策', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(g4, 430, oy4 + 28, '提案方策', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    var p4 = at(26.0, el('g', {}, g4));
    T(p4, PX, 148, 'HMDA 2022 実験結果', { 'font-size': 16, fill: C.muted });
    T(p4, PX, 202, '平均 30.71% 減', { 'font-size': 32, 'font-weight': 700, fill: C.b });
    T(p4, PX, 248, '標本数：480,776 件', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(p4, PX, 278, '白人 78.13% ／ 非白人 21.87%', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 316, 'マッチング金利差：+0.013', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    T(p4, PX, 348, 'T = 10,000（20 回試行）', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 374, 'δ ∈ {0.05, 0.1, 0.2}, C₀ = δ + 0.01', { 'font-size': 14, fill: C.muted });
    T(g4, 940, 520, '出典：論文 6 節（記載の削減率を基準比で表示）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: upper & lower bounds + title card =====
    var g5 = S.g[4];
    el('rect', { x: 80, y: 38, width: 385, height: 76, rx: 12, fill: C.bsoft }, g5);
    T(g5, 272, 66, '提案方策の上界（Theorem 2 / Corollary 1）', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(g5, 272, 98, m('O') + '(√' + m('T') + ' + ' + m('H') + '(' + m('T') + ')) → ' + m('O') + '(√' + m('T') + ')', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    el('rect', { x: 495, y: 38, width: 385, height: 76, rx: 12, fill: C.panel }, g5);
    T(g5, 687, 66, '任意の方策の下界（Theorem 3）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 687, 98, 'Ω(√' + m('T') + ')（1/15360 · √' + m('T') + '）', { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });

    el('text', { x: 480, y: 174, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'JASA 2026 · ARXIV 2501.15338';
    el('text', { x: 480, y: 226, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Fairness-Aware Contextual Dynamic Pricing';
    el('text', { x: 480, y: 266, 'font-size': 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'with Strategic Buyers';
    T(g5, 480, 314, '戦略的な買い手のもとでの公平性を考慮した文脈つき動的価格', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 362, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Pangpang Liu · Will Wei Sun';
    el('text', { x: 480, y: 408, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'doi.org/10.1080/01621459.2026.2648862 · arxiv.org/abs/2501.15338';
    T(g5, 480, 466, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.6)); });

    // Scene 1 bars grow
    var k1 = seg(t, 0.8, 2.0), oy1 = 415;
    var h0 = 235 * k1, h1 = 110 * k1;
    S.b1_0.setAttribute('y', oy1 - h0); S.b1_0.setAttribute('height', h0);
    S.b1_1.setAttribute('y', oy1 - h1); S.b1_1.setAttribute('height', h1);
    S.t1_0.setAttribute('opacity', seg(t, 1.5, 2.1));
    S.t1_1.setAttribute('opacity', seg(t, 1.5, 2.1));

    // Scene 2 curves draw
    S.c2Lin.setAttribute('stroke-dashoffset', 700 * (1 - seg(t, 8.6, 11.2)));
    S.c2Sqrt.setAttribute('opacity', seg(t, 10.4, 11.4));

    // Scene 3 gauge shrinks from above C0 (420px) down to delta (290px)
    var k3 = seg(t, 19.6, 22.0);
    var gw = 420 - (420 - 290) * k3;
    S.g3Fill.setAttribute('width', gw.toFixed(1));
    S.g3Fill.setAttribute('fill', gw <= 350 ? C.b : C.a);
    S.g3State.setAttribute('opacity', seg(t, 21.2, 22.0));

    // Scene 4 bars grow
    var oy4 = 410, h100 = 240;
    var k4a = seg(t, 24.6, 25.8);
    var k4b = seg(t, 25.3, 26.6);
    var hb = h100 * k4a, hp = h100 * 0.6929 * k4b;
    S.b4Base.setAttribute('y', oy4 - hb); S.b4Base.setAttribute('height', hb);
    S.b4Prop.setAttribute('y', oy4 - hp); S.b4Prop.setAttribute('height', hp);
    S.t4Base.setAttribute('opacity', seg(t, 25.4, 26.0));
    S.t4Prop.setAttribute('opacity', seg(t, 26.2, 26.9));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29.5 });
})();
