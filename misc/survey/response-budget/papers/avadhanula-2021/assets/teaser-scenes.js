// ---- shared helpers for the response-budget explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 42; }
    lines.forEach(function (l) {
      if (l === null) { yy += 20; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  function title(g, o) {
    var n = o.cards.length, w = 400, gap = 32, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 38, width: w, height: 74, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 65, c[0], { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 15.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 218 + i * 40, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 218 + o.title.length * 40;
    T(g, 480, y + 6, o.sub, { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 25, 'font-size': 15.5, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 56 + o.authors.length * 25 + 22, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Avadhanula, Colini-Baldeschi, Leonardi,
// Sankararaman, Schrijvers, Stochastic Bandits for Multi-platform
// Budget Optimization in Online Advertising (WWW 2021 / arXiv:2103.10246).
// Unofficial explainer.
// Scenes 1-3 are schematics (labelled 模式図).
// Scene 4 displays theoretical bounds from Theorems 3.2, 4.2, 5.1, 5.2
// and the experimental setting / qualitative pacing behaviour (T = 10^5, m = 10)
// without reading any values off plots.
// Colours: orange = baselines & limits; blue = proposed primal-dual BwK.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '複数の広告プラットフォームに単一予算を配るとき、<span class="A">価値も競争価格も未知のまま毎ラウンド同時に入札額を決める</span>必要がある。', en: '' },
    { ja: '単純な組合せ化は <span class="A">n^m 通りの指数爆発</span>を招き、従来の一般マトロイド手法は毎回の O((mn)²) の丸め計算と小予算で緩い O(√T) 上界が課題になる。', en: '' },
    { ja: '<span class="B">提案の主双対 BwK</span> は価値 UCB と費用 LCB の比を線形計画で解き、乗法重みで予算と期間の均衡をとる。', en: '' },
    { ja: '離散・連続の双方で下界にほぼ一致する後悔上界を示し、10媒体の実データ実験で小予算の報酬と均一な予算消化を両立した。', en: '' },
    { ja: 'パーティション・マトロイドを活かした主双対バンディットで、複数プラットフォームの予算配分を多項式時間で解き、理論最適に近い後悔を達成する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 675;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Multi-platform budget with unknown P(i), V(i) (orange) =====
    var g1 = S.g[0];
    T(g1, 70, 68, '単一の予算 B を m 個の広告プラットフォームに同時配分', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    // Top budget box
    el('rect', { x: 215, y: 96, width: 250, height: 54, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g1);
    T(g1, 340, 129, '単一予算 B ・ 期間 T', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    // 3 platforms
    S.p1cards = [0, 1, 2].map(function (i) {
      var cg = el('g', {}, g1);
      var x = 72 + i * 184;
      el('line', { x1: 340, y1: 150, x2: x + 82, y2: 204, stroke: C.a, 'stroke-width': 1.8 }, cg);
      el('rect', { x: x, y: 206, width: 164, height: 112, rx: 12, fill: '#FFF8F5', stroke: C.a, 'stroke-width': 1.5 }, cg);
      T(cg, x + 82, 236, 'プラットフォーム ' + (i === 2 ? 'm' : (i + 1)), { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      T(cg, x + 82, 266, '価格 P(' + (i === 2 ? 'm' : (i + 1)) + ') = ?', { 'font-size': 14.5, fill: C.a, 'text-anchor': 'middle' });
      T(cg, x + 82, 294, '価値 V(' + (i === 2 ? 'm' : (i + 1)) + ') = ?', { 'font-size': 14.5, fill: C.a, 'text-anchor': 'middle' });
      return cg;
    });

    // Bottom auction rule strip
    S.p1foot = el('g', {}, g1);
    el('rect', { x: 72, y: 348, width: 532, height: 82, rx: 10, fill: '#F2F4F7', stroke: C.hair, 'stroke-width': 1.2 }, S.p1foot);
    T(S.p1foot, 94, 378, '各ラウンドで入札ベクトル (b_t(1), …, b_t(m)) を同時提出', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
    T(S.p1foot, 94, 408, 'セカンドプライス落札（b ≥ p）のときのみ p と v を観測（落選は打ち切り）', { 'font-size': 14, fill: C.muted });

    S.p1 = TZ.panel(g1, PX, 136, '単純手法の壁', C.a, [
      ['ナイーブ MAB：', 15, C.ink, 650],
      ['遅延フィードバックと', 14.5, C.muted],
      ['静的基準の限界', 14.5, C.muted],
      null,
      ['文脈付き BwK：', 15, C.ink, 650],
      ['大予算の仮定が', 14.5, C.muted],
      ['B ≪ T で破綻', 14.5, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== Scene 2: Combinatorial explosion & SemiBwK-RRS limits (orange) =====
    var g2 = S.g[1];
    T(g2, 70, 68, '既存 BwK をそのまま当てはめたときの2つのボトルネック', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    S.s2a = el('g', {}, g2);
    el('rect', { x: 70, y: 106, width: 540, height: 144, rx: 12, fill: '#FFF8F5', stroke: C.a, 'stroke-width': 1.6 }, S.s2a);
    T(S.s2a, 94, 140, '① 入札組をそのまま腕にする BwK', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    T(S.s2a, 94, 186, '腕の数 = n^m', { 'font-size': 28, 'font-weight': 700, fill: C.a });
    T(S.s2a, 305, 176, '媒体数 m に対して指数爆発', { 'font-size': 15, fill: C.ink });
    T(S.s2a, 305, 202, '（例：m = 10 でも組合せが膨大）', { 'font-size': 14, fill: C.muted });
    T(S.s2a, 94, 232, 'ミリ秒単位のリアルタイム入札エンジンでは解けない', { 'font-size': 14, fill: C.muted });

    S.s2b = el('g', {}, g2);
    el('rect', { x: 70, y: 274, width: 540, height: 162, rx: 12, fill: '#FFF8F5', stroke: C.a, 'stroke-width': 1.6 }, S.s2b);
    T(S.s2b, 94, 308, '② 一般マトロイド半バンディット（SemiBwK-RRS）', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    T(S.s2b, 94, 352, '丸め計算 O((mn)²)', { 'font-size': 22, 'font-weight': 700, fill: C.a });
    T(S.s2b, 330, 352, '＋ 後悔 O(√T)', { 'font-size': 22, 'font-weight': 700, fill: C.a });
    T(S.s2b, 94, 388, '・丸め処理は毎ラウンドかかり期間全体で償却できない', { 'font-size': 14.5, fill: C.ink });
    T(S.s2b, 94, 414, '・広告では OPT ≪ T, B ≪ √T が一般的で O(√T) は緩い', { 'font-size': 14.5, fill: C.muted });

    S.p2 = TZ.panel(g2, PX, 146, '求める性質', C.a, [
      ['1. 指数爆発を避ける', 15],
      ['2. 丸めなしで高速', 15],
      ['3. OPT ≪ T で最適', 15],
      null,
      ['パーティション・マトロイドの', 14.5, C.muted],
      ['構造を直接活かす', 14.5, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== Scene 3: Proposed Primal-Dual BwK on Partition Matroid (blue) =====
    var g3 = S.g[2];
    T(g3, 70, 68, '提案手法：パーティション・マトロイド上の主双対 BwK（Algorithm 1）', { 'font-size': 17, 'font-weight': 650, fill: C.b });

    S.s3a = el('g', {}, g3);
    el('rect', { x: 70, y: 102, width: 540, height: 94, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, S.s3a);
    T(S.s3a, 92, 134, '① 費用対効果比（Bang-per-Buck）を LP で最大化', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.s3a, 92, 162, 'max  Σ r^UCB_ij α_ij  /  ( λ_t(1) Σ c^LCB_ij α_ij + λ_t(2) B/T )', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink });
    T(S.s3a, 92, 184, '完全ユニモジュラ制約（各媒体1つ）→ 丸め不要・多項式時間で厳密解', { 'font-size': 13.5, fill: C.muted });

    S.s3b = el('g', {}, g3);
    el('line', { x1: 340, y1: 196, x2: 340, y2: 228, stroke: C.b, 'stroke-width': 2.2 }, S.s3b);
    el('polygon', { points: '333,224 347,224 340,236', fill: C.b }, S.s3b);
    el('rect', { x: 70, y: 238, width: 540, height: 86, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.8 }, S.s3b);
    T(S.s3b, 92, 270, '② 同時入札の実行と UCB / LCB の更新', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.s3b, 92, 300, '各媒体で得た報酬と消費費用から信頼区間を更新（個別勝敗は不要）', { 'font-size': 14, fill: C.ink });

    S.s3c = el('g', {}, g3);
    el('line', { x1: 340, y1: 324, x2: 340, y2: 356, stroke: C.b, 'stroke-width': 2.2 }, S.s3c);
    el('polygon', { points: '333,352 347,352 340,364', fill: C.b }, S.s3c);
    el('rect', { x: 70, y: 366, width: 540, height: 88, rx: 12, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.6 }, S.s3c);
    T(S.s3c, 92, 398, '③ 双対変数 λ_t(1), λ_t(2) の乗法重み更新（Hedge）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(S.s3c, 92, 428, '予算資源（c^LCB）と期間資源（B/T）の消費に応じて自動ペーシング', { 'font-size': 14, fill: C.muted });

    S.p3 = TZ.panel(g3, PX, 136, '連続入札にも対応', C.b, [
      ['幅 ε の格子で離散化', 15, C.ink, 650],
      ['（n = 1/ε 個の候補）', 14.5, C.muted],
      null,
      ['離散化誤差の上界：', 14.5, C.ink],
      ['B·ε·v₀ / p₀²', 15.5, C.b, 650],
      null,
      ['前解の再利用で高速化', 14, C.muted]
    ]);
    TZ.note(g3, '模式図');

    // ===== Scene 4: Matching bounds + uniform pacing on 10-platform data =====
    var g4 = S.g[3];
    T(g4, 70, 66, '理論上界・下界のほぼ一致と、10媒体実データでの均一な予算消化', { 'font-size': 17, 'font-weight': 650, fill: C.ink });

    // Top two cards: Discrete & Continuous bounds
    S.s4top = el('g', {}, g4);
    el('rect', { x: 60, y: 98, width: 280, height: 126, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.s4top);
    T(S.s4top, 76, 128, '離散入札空間', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(S.s4top, 76, 158, '上界：O(OPT√(mn/B) + √(mn OPT))', { 'font-size': 12.8, 'font-weight': 650, fill: C.ink });
    T(S.s4top, 76, 188, '下界：Ω(√(m OPT))', { 'font-size': 14, 'font-weight': 650, fill: C.muted });
    T(S.s4top, 76, 212, 'OPT ≪ T で O(√T) を改善', { 'font-size': 13, fill: C.b });

    el('rect', { x: 354, y: 98, width: 278, height: 126, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, S.s4top);
    T(S.s4top, 370, 128, '連続入札空間', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(S.s4top, 370, 158, '上界：Õ(m¹/³ min{B²/³, (mT)²/³})', { 'font-size': 12.8, 'font-weight': 650, fill: C.ink });
    T(S.s4top, 370, 188, '下界：Ω(m¹/³ B²/³)', { 'font-size': 14, 'font-weight': 650, fill: C.muted });
    T(S.s4top, 370, 212, 'B = o(T) で単一媒体も改善', { 'font-size': 13, fill: C.b });

    // Bottom schematic of stopping time / pacing (qualitative from Section 6, T = 10^5)
    S.s4bot = el('g', {}, g4);
    el('rect', { x: 70, y: 248, width: 540, height: 204, rx: 12, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.4 }, S.s4bot);
    T(S.s4bot, 92, 278, '実ログ実験（m = 10 媒体・3広告主・T = 10⁵）：予算消化の比較（模式図）', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink });

    var bx0 = 236, bx1 = 568;
    T(S.s4bot, bx0 - 12, 326, '提案手法', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    S.barProp = el('rect', { x: bx0, y: 306, width: 0, height: 28, rx: 5, fill: C.b }, S.s4bot);
    S.labProp = T(S.s4bot, bx1 - 10, 326, '期間終了 T = 10⁵ まで均一消化', { 'font-size': 13.5, 'font-weight': 600, fill: '#FFFFFF', 'text-anchor': 'end' });
    S.labProp.setAttribute('opacity', 0);

    T(S.s4bot, bx0 - 12, 376, 'ナイーブ UCB /', { 'font-size': 13.5, 'font-weight': 600, fill: C.a, 'text-anchor': 'end' });
    T(S.s4bot, bx0 - 12, 394, 'Mod. LuekerLearn', { 'font-size': 13.5, 'font-weight': 600, fill: C.a, 'text-anchor': 'end' });
    S.barBase = el('rect', { x: bx0, y: 362, width: 0, height: 28, rx: 5, fill: C.a }, S.s4bot);
    S.labBase = T(S.s4bot, bx0 + 78, 382, 'ごく序盤で予算を使い切り停止', { 'font-size': 13.5, 'font-weight': 600, fill: C.a });
    S.labBase.setAttribute('opacity', 0);

    el('line', { x1: bx0, y1: 416, x2: bx1, y2: 416, stroke: C.ink, 'stroke-width': 1.2 }, S.s4bot);
    T(S.s4bot, bx0, 436, 't = 0', { 'font-size': 13, fill: C.muted });
    T(S.s4bot, bx1, 436, 't = T (= 10⁵)', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });

    S.p4 = TZ.panel(g4, PX, 136, '実験の要点', C.b, [
      ['小予算（B ≪ T）：', 15, C.ink, 650],
      ['SemiBwK-RRS・UCB・', 14.5, C.muted],
      ['LuekerLearn を上回る', 14.5, C.muted],
      null,
      ['多媒体（m が大）：', 15, C.ink, 650],
      ['SemiBwK-RRS をわずかに', 14.5, C.muted],
      ['上回る実証傾向', 14.5, C.muted]
    ]);
    TZ.note(g4, '定理のオーダーと第6節の定性結果（模式図）');

    // ===== Scene 5: Title card =====
    TZ.title(S.g[4], {
      cards: [['離散後悔上界（下界 Ω(√(m OPT))）', 'O(OPT√(mn/B) + √(mn OPT))'], ['連続後悔上界（下界 Ω(m¹/³ B²/³)）', 'Õ(m¹/³ min{B²/³, (mT)²/³})']],
      venue: 'WWW 2021 · ARXIV:2103.10246',
      title: ['Stochastic Bandits for Multi-platform', 'Budget Optimization in Online Advertising'],
      tsize: 28,
      sub: 'オンライン広告における複数プラットフォーム予算最適化のための確率的バンディット',
      authors: ['V. Avadhanula, R. Colini-Baldeschi, S. Leonardi,', 'K. A. Sankararaman, O. Schrijvers'],
      url: 'arxiv.org/abs/2103.10246 · doi.org/10.1145/3442381.3450074'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.p1cards.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.7 + i * 0.7, 1.3 + i * 0.7)); });
    S.p1foot.setAttribute('opacity', seg(t, 3.0, 3.7));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.8));
    // Scene 2
    S.s2a.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.s2b.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    // Scene 3
    S.s3a.setAttribute('opacity', seg(t, 16.6, 17.4));
    S.s3b.setAttribute('opacity', seg(t, 18.0, 18.8));
    S.s3c.setAttribute('opacity', seg(t, 19.4, 20.2));
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));
    // Scene 4
    S.s4top.setAttribute('opacity', seg(t, 24.6, 25.4));
    S.s4bot.setAttribute('opacity', seg(t, 25.6, 26.4));
    var pProp = H.ease(seg(t, 26.2, 27.6));
    S.barProp.setAttribute('width', (332 * pProp).toFixed(1));
    S.labProp.setAttribute('opacity', seg(t, 27.1, 27.7));
    var pBase = H.ease(seg(t, 27.2, 28.0));
    S.barBase.setAttribute('width', (68 * pBase).toFixed(1));
    S.labBase.setAttribute('opacity', seg(t, 27.8, 28.4));
    S.p4.setAttribute('opacity', seg(t, 28.2, 29.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
