// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 40; }
    lines.forEach(function (l) {
      if (l === null) { yy += 18; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 15, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 15) + 10;
    });
    return p;
  }
  function title(g, o) {
    var n = o.cards.length, w = 340, gap = 44, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 72, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 98, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 222 + i * 40, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 222 + o.title.length * 40;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 54 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 64 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Imamura & Kawase, Stable and Fair Random Allocations
// in a Two-Sided Discrete-Concave Market (EC 2026 / arXiv:2606.18574v2).
// Scene 1: Non-additive diversity school example (Sec 1) — same marginals, different expected utility.
// Scene 2: Example 2.4 — mixing two ex post stable matchings breaks ex ante stability.
// Scene 3: Lorenz-dominant tie-breaking (Sec 3.2 worked example) + Alkan-Gale + M^natural intersection.
// Scene 4: Ordinal identification vs cardinal lottery ambiguity (Thm 4.1, Ex 4.3, Cor 4.5).
// Scene 5: Takeaway and title card.
// Colours: orange = random tie-breaking / instability / ambiguity; blue = M^natural-concave theory.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '非加法的選好をもつ市場では、<span class="A">配分確率が同じでもくじの組み方で期待効用が変わる</span>。', en: '' },
    { ja: '事後安定なマッチングを混ぜるだけでは、<span class="A">事前安定性や両側の事前公平性</span>が破れうる。', en: '' },
    { ja: '凹閉包と<span class="B">ローレンツ優越による同順位解消</span>で、存在・分配束と事後安定くじへの実装を証明した。', en: '' },
    { ja: '<span class="B">序数選好だけ</span>で分数配分集合は一意に特定でき、マトロイド応答クラスでは実装くじも基数によらない。', en: '' },
    { ja: 'M♮凹評価関数の二面市場で、事前安定性と公平性を両立する確率的配分の理論を確立した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Diversity-valuing school (Section 1 example) =====
    var g1 = S.g[0];
    T(g1, 70, 74, '多様性を重視する学校（定員 2、生徒 a, b は同タイプ・c は別タイプ）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(g1, 70, 102, '選好：{a, c} ∼ {b, c} ≻ {a, b} ≻ {a} ∼ {b} ∼ {c} ≻ ∅', { 'font-size': 15, fill: C.muted });

    // Lottery 1 (better)
    S.lot1a = el('g', {}, g1);
    el('rect', { x: 70, y: 126, width: 510, height: 112, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, S.lot1a);
    T(S.lot1a, 92, 156, 'くじ 1（多様クラスを実現）', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    el('rect', { x: 92, y: 170, width: 175, height: 48, rx: 8, fill: '#fff', stroke: C.b, 'stroke-width': 1.3 }, S.lot1a);
    T(S.lot1a, 179, 199, '確率 1/2：{a, c}', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(S.lot1a, 286, 199, '＋', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 306, y: 170, width: 155, height: 48, rx: 8, fill: '#fff', stroke: C.b, 'stroke-width': 1.3 }, S.lot1a);
    T(S.lot1a, 383, 199, '確率 1/2：{b}', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(S.lot1a, 520, 199, '効用 高', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });

    // Lottery 2 (worse)
    S.lot1b = el('g', {}, g1);
    el('rect', { x: 70, y: 256, width: 510, height: 112, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, S.lot1b);
    T(S.lot1b, 92, 286, 'くじ 2（同タイプどうしを組合せ）', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    el('rect', { x: 92, y: 300, width: 175, height: 48, rx: 8, fill: '#fff', stroke: C.a, 'stroke-width': 1.3 }, S.lot1b);
    T(S.lot1b, 179, 329, '確率 1/2：{a, b}', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    T(S.lot1b, 286, 329, '＋', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 306, y: 300, width: 155, height: 48, rx: 8, fill: '#fff', stroke: C.a, 'stroke-width': 1.3 }, S.lot1b);
    T(S.lot1b, 383, 329, '確率 1/2：{c}', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(S.lot1b, 520, 329, '効用 低', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });

    // Common marginal bar
    S.marg1 = el('g', {}, g1);
    el('rect', { x: 70, y: 392, width: 510, height: 82, rx: 10, fill: C.panel, stroke: C.hair, 'stroke-width': 1.3 }, S.marg1);
    T(S.marg1, 325, 422, '両方のくじの周辺入学確率はまったく同じ', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.marg1, 325, 452, 'P(a) = 1/2 ,   P(b) = 1/2 ,   P(c) = 1/2   だが  くじ 1 ≻ くじ 2', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    S.p1 = TZ.panel(g1, PX, 124, '非加法的選好の 2 課題', C.a, [
      ['従来（応答的モデル）', 15, C.muted],
      ['周辺確率行列だけで', 14, C.muted],
      ['安定性と公平性を定義', 14, C.muted],
      null,
      ['課題 1（個人レベル）', 15, C.a, 650],
      ['分数束にどの期待効用を', 14],
      ['対応づけるか？', 14],
      null,
      ['課題 2（市場レベル）', 15, C.a, 650],
      ['全員の効用水準を 1 つの', 14],
      ['共通くじで同時実現できるか？', 14]
    ]);
    TZ.note(g1, '論文 第 1 節の具体例にもとづく模式図');

    // ===== Scene 2: Example 2.4 — Ex post stable mixture fails ex ante stability =====
    var g2 = S.g[1];
    T(g2, 70, 74, '事後安定な配分 x, y の半々混合でも事前安定性が破れる（例 2.4）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    function drawMat(parent, ox, oy, title, rows, hlCell) {
      var g = el('g', {}, parent);
      T(g, ox + 66, oy - 12, title, { 'font-size': 14, 'font-weight': 650, fill: hlCell ? C.a : C.ink, 'text-anchor': 'middle' });
      ['j₁', 'j₂', 'j₃'].forEach(function (c, j) {
        T(g, ox + 32 + j * 38, oy + 14, c, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      });
      ['i₁', 'i₂', 'i₃'].forEach(function (r, i) {
        T(g, ox + 6, oy + 46 + i * 38, r, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
        rows[i].forEach(function (val, j) {
          var isHl = hlCell && hlCell[0] === i && hlCell[1] === j;
          var rx = ox + 15 + j * 38, ry = oy + 24 + i * 38;
          el('rect', {
            x: rx, y: ry, width: 34, height: 32, rx: 6,
            fill: isHl ? '#FCEBDF' : (val !== '0' ? C.bsoft : '#fff'),
            stroke: isHl ? C.a : C.hair,
            'stroke-width': isHl ? 2.2 : 1.1
          }, g);
          T(g, rx + 17, ry + 21, val, {
            'font-size': 14, 'font-weight': (isHl || val !== '0') ? 650 : 400,
            fill: isHl ? C.a : (val !== '0' ? C.b : C.muted), 'text-anchor': 'middle'
          });
        });
      });
      return g;
    }

    S.m2x = drawMat(g2, 68, 134, 'x（労働者最適）', [['1','0','0'], ['0','1','0'], ['0','0','1']], null);
    S.m2plus = T(g2, 224, 204, '＋', { 'font-size': 18, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    S.m2y = drawMat(g2, 248, 134, 'y（企業最適）', [['0','0','1'], ['1','0','0'], ['0','1','0']], null);
    T(g2, 412, 204, '⇒', { 'font-size': 18, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });

    S.m2pi = el('g', {}, g2);
    drawMat(S.m2pi, 438, 134, 'π = (x + y)/2', [['1/2','0','1/2'], ['1/2','1/2','0'], ['0','1/2','1/2']], [0, 1]);

    S.blk2 = el('g', {}, g2);
    el('rect', { x: 70, y: 314, width: 515, height: 158, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, S.blk2);
    T(S.blk2, 94, 344, 'ブロック対 (i₁, j₂) が出現：事前安定性が破綻', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(S.blk2, 94, 376, '• i₁ は j₁(3) ≻ j₂(2) ≻ j₃(1) なので、j₃ の確率を j₂ へ移すと利得増', { 'font-size': 14, fill: C.ink });
    T(S.blk2, 94, 404, '• j₂ は i₃(3) ≻ i₁(2) ≻ i₂(1) なので、i₂ の確率を i₁ へ移すと利得増', { 'font-size': 14, fill: C.ink });
    T(S.blk2, 94, 440, '⇒ 事後安定な配分の混合は、事前の安定性も公平性も保証しない', { 'font-size': 15, 'font-weight': 650, fill: C.a });

    S.p2 = TZ.panel(g2, PX, 120, '二重強事前安定の 4 条件', C.b, [
      ['1. 事前安定性（定義 2.3）', 15, C.b, 650],
      ['双方とも厳密に改善する', 14],
      ['微小な確率移転がない', 14],
      null,
      ['2. 労働者間の事前無差別', 15, C.ink, 600],
      ['3. 企業間の事前無差別', 15, C.ink, 600],
      ['片側無差別での配分不足なし', 14, C.muted],
      null,
      ['4. 無差別中立性（定義 2.7）', 15, C.ink, 600],
      ['双方無差別での非対称なし', 14, C.muted]
    ]);
    TZ.note(g2, '行列の値は論文 例 2.4（3×3 単位需要市場）より');

    // ===== Scene 3: Lorenz-dominant tie-breaking + Alkan-Gale + M^natural intersection =====
    var g3 = S.g[2];
    T(g3, 70, 74, 'ローレンツ優越による一意な同順位解消：d(y) = Σ(q − y_a)² を最小化', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(g3, 70, 100, '第 3.2 節の例：3 相手を無差別とする単位需要で、利用可能量 x = (1/5, 1, 1)', { 'font-size': 14, fill: C.muted });

    // Water-filling bars animating from arbitrary (0.2, 0.8, 0.0) to Lorenz-dominant (0.2, 0.4, 0.4)
    var bx0 = 135, bw = 420;
    var items3 = [
      { lab: '相手 a', cap: 0.2, start: 0.2, end: 0.2 },
      { lab: '相手 b', cap: 1.0, start: 0.8, end: 0.4 },
      { lab: '相手 c', cap: 1.0, start: 0.0, end: 0.4 }
    ];
    S.bars3 = items3.map(function (it, i) {
      var y = 132 + i * 54;
      T(g3, bx0 - 14, y + 24, it.lab, { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: bx0, y: y + 4, width: bw, height: 28, rx: 6, fill: C.panel }, g3);
      // cap outline
      el('rect', { x: bx0, y: y + 4, width: bw * it.cap, height: 28, rx: 6, fill: 'none', stroke: C.muted, 'stroke-width': 1.4, 'stroke-dasharray': '5 3' }, g3);
      var fill = el('rect', { x: bx0, y: y + 4, width: bw * it.start, height: 28, rx: 6, fill: C.b }, g3);
      var val = el('text', { x: bx0 + bw + 12, y: y + 24, 'font-size': 15, 'font-weight': 650, fill: C.b }, g3);
      val.textContent = it.start.toFixed(2);
      return { fill: fill, val: val, start: it.start, end: it.end, bw: bw };
    });
    S.dlab3 = T(g3, bx0, 308, 'd(y) = 1.68 → 1.36（一意な最小値 C̃(x) = (1/5, 2/5, 2/5)）', { 'font-size': 15, 'font-weight': 650, fill: C.b });

    // Pipeline diagram below
    S.pipe3 = el('g', {}, g3);
    var pboxes = [
      { x: 70, w: 155, l1: '凹閉包 v̄_k', l2: '＋ C̃_k（命題 3.5）' },
      { x: 248, w: 165, l1: 'Alkan–Gale 帰着', l2: '存在・分配束（定理 3.9）' },
      { x: 436, w: 165, l1: 'M♮凸交差定理', l2: '事後安定くじ（定理 3.13）' }
    ];
    pboxes.forEach(function (b, idx) {
      el('rect', { x: b.x, y: 344, width: b.w, height: 74, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, S.pipe3);
      T(S.pipe3, b.x + b.w / 2, 372, b.l1, { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      T(S.pipe3, b.x + b.w / 2, 398, b.l2, { 'font-size': 13, fill: C.ink, 'text-anchor': 'middle' });
      if (idx < 2) {
        T(S.pipe3, b.x + b.w + 11, 387, '→', { 'font-size': 18, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      }
    });
    el('rect', { x: 70, y: 436, width: 531, height: 46, rx: 8, fill: C.panel }, S.pipe3);
    T(S.pipe3, 335, 464, 'conv(D_I) ∩ conv(D_J) = conv(D_I ∩ D_J) で全員の効用を同時達成', { 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });

    S.p3 = TZ.panel(g3, PX, 120, '証明の 3 つの柱', C.b, [
      ['1. 2-Lipschitz 連続（補題 3.6）', 15, C.b, 650],
      ['一貫性・持続性・サイズ単調', 14],
      ['すべて満たし AG 枠組みへ', 14],
      null,
      ['2. 厳密な同値（定理 3.8）', 15, C.b, 650],
      ['AG 安定 ⇔ 二重強事前安定', 14],
      null,
      ['3. 共通くじの存在（定理 3.13）', 15, C.b, 650],
      ['支持超平面 D_k は M♮凸', 14],
      ['効用保存くじは必ず事後安定', 14]
    ]);
    TZ.note(g3, '数値例は論文 第 3.2 節、定理は第 3 節より');

    // ===== Scene 4: Ordinal identification vs cardinal lottery dependence (Sec 4) =====
    var g4 = S.g[3];
    T(g4, 70, 74, '序数選好の申告だけでどこまで特定できるか（第 4 節）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // Top: 3x3 capability matrix
    var cols4 = ['評価関数クラス', '分数配分を特定', '効用保存くじ特定'];
    var cx4 = [70, 260, 425];
    cols4.forEach(function (c, i) {
      T(g4, cx4[i], 116, c, { 'font-size': 14, 'font-weight': 650, fill: C.muted });
    });
    el('line', { x1: 70, x2: 590, y1: 126, y2: 126, stroke: C.ink, 'stroke-width': 1.5 }, g4);

    var rows4 = [
      { cls: '非 M♮凹', r1: '不可（命題 C.1）', c1: C.a, r2: '不可（例 3.14）', c2: C.a },
      { cls: '一般の M♮凹', r1: '可能（定理 4.1）', c1: C.b, r2: '基数依存（例 4.3）', c2: C.a },
      { cls: 'マトロイド応答', r1: '可能（系 4.5）', c1: C.b, r2: '全くじで可（系 4.5）', c2: C.b }
    ];
    S.rows4 = rows4.map(function (r, idx) {
      var y = 160 + idx * 46;
      var grp = el('g', {}, g4);
      if (idx === 2) el('rect', { x: 66, y: y - 24, width: 528, height: 38, rx: 8, fill: C.bsoft }, grp);
      T(grp, cx4[0], y, r.cls, { 'font-size': 15, 'font-weight': 650, fill: idx === 0 ? C.a : C.ink });
      T(grp, cx4[1], y, r.r1, { 'font-size': 14, 'font-weight': 650, fill: r.c1 });
      T(grp, cx4[2], y, r.r2, { 'font-size': 14, 'font-weight': 650, fill: r.c2 });
      el('line', { x1: 70, x2: 590, y1: y + 14, y2: y + 14, stroke: C.hair, 'stroke-width': 1 }, grp);
      return grp;
    });

    // Bottom: Visual triangle of Example 4.3 (conv{l1,l2}, conv{l2,l3}, conv{l1,l3} empty intersection!)
    S.tri4 = el('g', {}, g4);
    el('rect', { x: 70, y: 294, width: 520, height: 194, rx: 12, fill: '#fff', stroke: C.hair, 'stroke-width': 1.4 }, S.tri4);
    T(S.tri4, 92, 322, '例 4.3：同じ束の弱順序をもつ 3 評価関数 v, v′, v″ の最適分解', { 'font-size': 14, 'font-weight': 650, fill: C.ink });

    // Triangle vertices: l1=(180,450), l2=(330,350), l3=(480,450)
    el('line', { x1: 180, y1: 452, x2: 330, y2: 356, stroke: C.b, 'stroke-width': 4 }, S.tri4);
    el('line', { x1: 330, y1: 356, x2: 480, y2: 452, stroke: C.a, 'stroke-width': 4 }, S.tri4);
    el('line', { x1: 180, y1: 452, x2: 480, y2: 452, stroke: '#5B6676', 'stroke-width': 4 }, S.tri4);

    [[180, 452, 'λ¹'], [330, 356, 'λ²'], [480, 452, 'λ³']].forEach(function (v) {
      el('circle', { cx: v[0], cy: v[1], r: 16, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, S.tri4);
      T(S.tri4, v[0], v[1] + 5, v[2], { 'font-size': 14, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    });
    T(S.tri4, 212, 392, 'v の最適集合', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'end' });
    T(S.tri4, 448, 392, 'v′ の最適集合', { 'font-size': 14, 'font-weight': 600, fill: C.a });
    T(S.tri4, 330, 476, 'v″ の最適集合（3 辺の共通部分は空 ∅）', { 'font-size': 14, 'font-weight': 600, fill: C.muted, 'text-anchor': 'middle' });

    S.p4 = TZ.panel(g4, PX, 120, '序数識別のポイント', C.b, [
      ['定理 4.1・系 4.2', 15, C.b, 650],
      ['決定論的選択が同じなら', 14],
      ['分数選択と安定集合も同一', 14],
      null,
      ['例 4.3（基数依存の限界）', 15, C.a, 650],
      ['最適分解の共通部分が空で', 14],
      ['共通の効用保存くじがない', 14],
      null,
      ['マトロイド応答（系 4.5）', 15, C.b, 650],
      ['定員・タイプ別上限枠を含み', 14],
      ['全実装くじが効用保存・安定', 14]
    ]);
    TZ.note(g4, '論文 第 4 節（定理 4.1・例 4.3・系 4.5）および付録 C より');

    // ===== Scene 5: Title card =====
    TZ.title(S.g[4], {
      cards: [['存在・分配束・実装', '定理 3.9・定理 3.13'], ['序数識別と応答クラス', '定理 4.1・系 4.5']],
      venue: 'EC 2026 · ARXIV 2026',
      title: ['Stable and Fair Random Allocations in a', 'Two-Sided Discrete-Concave Market'],
      tsize: 28,
      sub: '二面離散凹市場における安定かつ公平な確率的配分',
      authors: ['Kenzo Imamura (The University of Tokyo), Yasushi Kawase (Chuo University)'],
      url: 'arxiv.org/abs/2606.18574'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);

    // Scene 1
    S.lot1a.setAttribute('opacity', seg(t, 0.5, 1.2));
    S.lot1b.setAttribute('opacity', seg(t, 1.8, 2.5));
    S.marg1.setAttribute('opacity', seg(t, 3.3, 4.1));
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));

    // Scene 2
    S.m2x.setAttribute('opacity', seg(t, 8.3, 8.9));
    S.m2plus.setAttribute('opacity', seg(t, 9.0, 9.5));
    S.m2y.setAttribute('opacity', seg(t, 9.0, 9.6));
    S.m2pi.setAttribute('opacity', seg(t, 10.0, 10.7));
    S.blk2.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));

    // Scene 3: animate water-filling from arbitrary to Lorenz-dominant
    var p = seg(t, 17.4, 19.6);
    S.bars3.forEach(function (b) {
      var cur = b.start + (b.end - b.start) * p;
      b.fill.setAttribute('width', b.bw * cur);
      b.val.textContent = cur.toFixed(2);
    });
    S.dlab3.setAttribute('opacity', seg(t, 18.6, 19.6));
    S.pipe3.setAttribute('opacity', seg(t, 19.8, 20.6));
    S.p3.setAttribute('opacity', seg(t, 19.2, 20.0));

    // Scene 4
    S.rows4.forEach(function (g, i) {
      g.setAttribute('opacity', seg(t, 24.4 + i * 0.7, 25.0 + i * 0.7));
    });
    S.tri4.setAttribute('opacity', seg(t, 27.0, 27.9));
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 21 });
})();
