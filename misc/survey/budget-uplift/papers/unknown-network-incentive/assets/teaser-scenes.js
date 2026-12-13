// =====================================================================
// teaser-scenes.js — Wu et al. (arXiv 2021, IUD+DGIA), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Schematic showing traditional uniform allocation failing under tight budget.
// Scene 2: Schematic showing unknown network edges and Theorem 1 (social influence saves budget).
// Scene 3: Schematic showing IUD time-decay estimation + DGIA adaptive incentive formula.
// Scene 4: Exact numbers from Table 2 (arXiv v2) across 4 static networks (GAUP & GIAC).
// Scene 5: Title card.
// Colours: orange = traditional influence-unaware allocation & preference gap / budget cost;
//          blue   = influence-aware allocation (IUD + DGIA) & indirect activation (GIAC).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '<span class="A">従来のインセンティブ配分</span>は社会的影響を見ずに配るため、予算が限られると多くのユーザーが目標行動をとらない。', en: '' },
    { ja: '影響力のあるユーザーに厚く配れば周囲への波及で予算を節約できるが、現実にはネットワーク構造そのものが未知である。', en: '' },
    { ja: '<span class="B">IUD</span> は行動履歴の時間減衰一致から影響度を推定し、<span class="B">DGIA</span> は感度・影響度・達成率で提示額を逐次調整する。', en: '' },
    { ja: '4 つの実ネットワークすべてで、<span class="B">IUD+DGIA</span> は平均活性化率（GAUP）と影響経由の活性化率（GIAC）で比較 5 手法を上回った。', en: '' },
    { ja: '未知のソーシャルネットワークでも行動履歴と適応的調整で社会的影響を活かし、予算制約下の活性化率を高める。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 674;

  function txt(g, x, y, s, a) { var e = el('text', Object.assign({ x: x, y: y }, a || {}), g); e.innerHTML = s; return e; }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function SUB(c) { return '<tspan font-size="70%" baseline-shift="sub">' + c + '</tspan>'; }
  function SUP(c) { return '<tspan font-size="70%" baseline-shift="super">' + c + '</tspan>'; }
  function T(g, x, y, s, a) { return t2(g, x, y, s, '', a); }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // Shared 7-node schematic positions for Scene 1 & Scene 2
    var nodes = [
      { x: 240, y: 175, hub: true },
      { x: 135, y: 295, hub: false },
      { x: 255, y: 315, hub: false },
      { x: 375, y: 195, hub: true },
      { x: 475, y: 155, hub: false },
      { x: 465, y: 305, hub: false },
      { x: 565, y: 245, hub: false }
    ];
    var edges = [[0, 1], [0, 2], [0, 3], [4, 3], [5, 3], [5, 6]];

    // ===== scene 1: Traditional influence-unaware allocation (schematic) =====
    var g1 = S.g[0];
    T(g1, 66, 58, '従来の配分：全員に薄く配る（模式図）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 80, y: 92, width: 540, height: 320, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.4 }, g1);
    edges.forEach(function (e) {
      var a = nodes[e[0]], b = nodes[e[1]];
      el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: C.gray, 'stroke-width': 2 }, g1);
    });
    S.s1Nodes = nodes.map(function (n, i) {
      var act = i === 3 || i === 4;
      var c = el('circle', { cx: n.x, cy: n.y, r: n.hub ? 24 : 18, fill: '#fff', stroke: C.muted, 'stroke-width': 2.2 }, g1);
      var tag = T(g1, n.x, n.y + 5, 'I', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      return { c: c, tag: tag, act: act, t0: 1.0 + i * 0.35 };
    });
    el('circle', { cx: 112, cy: 446, r: 9, fill: C.b }, g1);
    T(g1, 130, 451, '目標行動 a* を選択', { 'font-size': 14.5, fill: C.ink });
    el('circle', { cx: 318, cy: 446, r: 9, fill: C.a, opacity: 0.85 }, g1);
    T(g1, 336, 451, '額が足りず未活性化', { 'font-size': 14.5, fill: C.ink });
    var p1 = S.p1 = el('g', {}, g1);
    T(p1, PX, 128, '従来手法はユーザー同士の', { 'font-size': 16, fill: C.ink });
    T(p1, PX, 154, '影響を無視して配分する。', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    T(p1, PX, 206, '予算が限られると 1 人あたりの', { 'font-size': 16, fill: C.ink });
    T(p1, PX, 232, 'インセンティブが不足し、', { 'font-size': 16, fill: C.ink });
    T(p1, PX, 258, '大半が目標行動をとらない。', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    T(p1, PX, 314, '未活性化の影響力ユーザーが', { 'font-size': 15, fill: C.muted });
    T(p1, PX, 338, '逆向きの影響を広げるおそれも。', { 'font-size': 15, fill: C.muted });
    T(g1, 940, 520, '模式図（論文 Figure 1 の構図をもとに解説者が作成）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: Unknown topology + Theorem 1 =====
    var g2 = S.g[1];
    T(g2, 66, 58, '課題：影響波及を使いたいが辺が見えない（模式図）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 80, y: 92, width: 540, height: 240, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.4 }, g2);
    S.s2Edges = edges.map(function (e) {
      var a = nodes[e[0]], b = nodes[e[1]];
      var ln = el('line', { x1: a.x, y1: a.y - 18, x2: b.x, y2: b.y - 18, stroke: C.b, 'stroke-width': 2.2, 'stroke-dasharray': '6 5' }, g2);
      var qx = (a.x + b.x) / 2 + (Math.abs(a.x - b.x) < 30 ? 14 : 0);
      var qy = (a.y + b.y) / 2 - 24;
      var q = el('text', { x: qx, y: qy, 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' }, g2);
      q.textContent = '?';
      return { ln: ln, q: q };
    });
    nodes.forEach(function (n) {
      el('circle', { cx: n.x, cy: n.y - 18, r: n.hub ? 22 : 16, fill: n.hub ? C.bsoft : '#fff', stroke: n.hub ? C.b : C.muted, 'stroke-width': 2 }, g2);
      if (n.hub) el('text', { x: n.x, y: n.y - 13, 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' }, g2).textContent = 'M';
    });
    // Theorem 1 summary box below
    S.s2Box = el('g', {}, g2);
    el('rect', { x: 80, y: 356, width: 540, height: 112, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, S.s2Box);
    T(S.s2Box, 350, 386, '定理 1（ADM の性質）：周囲からの影響が予算を節約する', { 'font-size': 15.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    txt(S.s2Box, 350, 418, m('r') + SUB('vi,t') + ' &lt; ' + m('p') + SUB("vi,a'") + ' − ' + m('p') + SUB('vi,a*') + ' でも、' + m('k') + SUB('vi,a*,t') + ' &gt; ' + m('k') + SUB("vi,a',t") + ' なら活性化できる', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s2Box, 350, 448, '影響力ユーザーを優先すれば、周囲の必要額を下げられる', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var p2 = S.p2 = el('g', {}, g2);
    txt(p2, PX, 128, m('G') + ' = (' + m('V') + ', ' + m('E') + '?)', { 'font-size': 22, 'font-weight': 650, fill: C.a });
    T(p2, PX, 174, '現実のソーシャルネットワークでは', { 'font-size': 16, fill: C.ink });
    T(p2, PX, 200, '辺や重み w は事前に分からない。', { 'font-size': 16, fill: C.a, 'font-weight': 600 });
    T(p2, PX, 252, '偽フォロワーや話題の違いもあり、', { 'font-size': 15.5, fill: C.ink });
    T(p2, PX, 278, '外部グラフの流用や調査にも限界。', { 'font-size': 15.5, fill: C.ink });
    T(p2, PX, 332, '構造を使わずに行動履歴から', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    T(p2, PX, 358, '影響力ユーザーを探す必要がある。', { 'font-size': 16, fill: C.b, 'font-weight': 600 });
    T(g2, 940, 520, '模式図（論文 Section 1・Section 3.3 をもとに作成）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: IUD + DGIA mechanism =====
    var g3 = S.g[2];
    T(g3, 66, 56, '提案手法：IUD（影響度推定）＋ DGIA（適応的配分）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    // Top box: IUD
    el('rect', { x: 86, y: 88, width: 520, height: 108, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g3);
    T(g3, 110, 118, '1. IUD：行動履歴から影響度 θ を推定', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    txt(g3, 110, 148, '一致時の重み ' + m('e') + SUP('−λ(t−t\')') + ' を全履歴・全ユーザーへ平均 → ' + m('θ') + SUB('vi') + ' ∈ [0, 1]', { 'font-size': 14.5, fill: C.ink });
    T(g3, 110, 176, '直近だけでなく過去の履歴も含め、間接的な影響もとらえる', { 'font-size': 14, fill: C.muted });

    // Bottom box: DGIA with animated mu sweep
    el('rect', { x: 86, y: 222, width: 520, height: 256, rx: 10, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, 110, 252, '2. DGIA：動的ゲームとして感度 ρ と提示額 r を更新', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    txt(g3, 110, 286, m('r') + SUB('vi,t') + ' = (1 − ' + m('ρ') + SUB('vi,t−1') + ') · (( ' + m('p') + SUB("a'") + ' − ' + m('p') + SUB('a*') + ' )' + SUP('μ') + ' + ' + m('θ') + SUB('vi') + SUP('μ') + ')', { 'font-size': 16, 'font-weight': 600, fill: C.b });

    // Animated mu slider
    var SX0 = 152, SX1 = 540, SY = 342;
    el('line', { x1: SX0, x2: SX1, y1: SY, y2: SY, stroke: C.hair, 'stroke-width': 6, 'stroke-linecap': 'round' }, g3);
    T(g3, SX0 - 12, SY + 26, 'μ = 0.1（序盤）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'start' });
    T(g3, SX1 + 12, SY + 26, 'μ = 0.8（普及後）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    S.knob3 = el('circle', { cx: SX0, cy: SY, r: 10, fill: C.b }, g3);
    S.muTxt3 = txt(g3, SX0, SY - 16, m('μ') + SUB('t−1') + ' = 0.10', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    // Live resulting bar for r (gap=0.40, theta=0.60, rho=0.50)
    T(g3, 110, 412, '提示額 r の変化（例：嗜好差 0.40, θ=0.60, ρ=0.50）', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 110, y: 426, width: 380, height: 24, rx: 5, fill: C.panel, stroke: C.hair }, g3);
    S.rBar3 = el('rect', { x: 110, y: 426, width: 200, height: 24, rx: 5, fill: C.b }, g3);
    S.rVal3 = el('text', { x: 504, y: 444, 'font-size': 16, 'font-weight': 700, fill: C.b }, g3);

    var p3 = S.p3 = el('g', {}, g3);
    T(p3, PX, 126, '提示額を決める 4 つの指針：', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(p3, PX, 166, '・嗜好差が大きいほど増やす', { 'font-size': 15, fill: C.a });
    T(p3, PX, 198, '・影響度 θ が高いほど増やす', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    T(p3, PX, 230, '・感度 ρ が高いほど減らす', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 262, '・全体活性化率 μ が高いほど減らす', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    T(p3, PX, 322, '各時点の終わりに θ + ρ の', { 'font-size': 15.5, fill: C.ink });
    T(p3, PX, 348, '降順で並べ替え、影響力があり', { 'font-size': 15.5, fill: C.ink });
    T(p3, PX, 374, '反応しやすい順に予算を配る。', { 'font-size': 15.5, fill: C.b, 'font-weight': 600 });
    T(g3, 940, 520, '模式図（論文の式 (5)〜(11)・Algorithm 1, 2 より作成）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: Table 2 exact numbers (average GAUP & GIAC) =====
    var g4 = S.g[3];
    T(g4, 54, 54, '静的ネットワーク 4 種での平均活性化率（GAUP）比較', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    var dsets = [
      { name: 'Facebook', ours: 0.665, ipe: 0.583, ucb: 0.544, giac: 0.419 },
      { name: 'Twitter',  ours: 0.691, ipe: 0.596, ucb: 0.312, giac: 0.398 },
      { name: 'Wiki',     ours: 0.646, ipe: 0.511, ucb: 0.438, giac: 0.370 },
      { name: 'Email',    ours: 0.662, ipe: 0.573, ucb: 0.394, giac: 0.419 }
    ];
    var X0 = 152, SC = 600, Y0 = 136, DY = 88;
    [0, 0.2, 0.4, 0.6, 0.8].forEach(function (v) {
      el('line', { x1: X0 + v * SC, x2: X0 + v * SC, y1: Y0 - 22, y2: Y0 + DY * 3 + 52, stroke: C.hair }, g4);
      el('text', { x: X0 + v * SC, y: Y0 + DY * 3 + 74, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = (v * 100).toFixed(0) + '%';
    });
    // legend
    el('rect', { x: 152, y: 78, width: 15, height: 13, rx: 3, fill: C.b }, g4);
    T(g4, 174, 90, 'IUD+DGIA（提案）', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 326, y: 78, width: 15, height: 13, rx: 3, fill: '#8894A4' }, g4);
    T(g4, 348, 90, 'IPE+DGIA', { 'font-size': 14.5, fill: C.ink });
    el('rect', { x: 444, y: 78, width: 15, height: 13, rx: 3, fill: C.a, opacity: 0.85 }, g4);
    T(g4, 466, 90, 'DBP-UCB', { 'font-size': 14.5, fill: C.ink });

    S.rows4 = dsets.map(function (d, i) {
      var y = Y0 + DY * i;
      T(g4, X0 - 14, y + 22, d.name, { 'font-size': 15.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var b1 = el('rect', { x: X0, y: y - 12, width: 0, height: 18, rx: 3, fill: C.b }, g4);
      var v1 = el('text', { x: X0 + d.ours * SC + 8, y: y + 2, 'font-size': 14.5, 'font-weight': 650, fill: C.b }, g4);
      v1.textContent = (d.ours * 100).toFixed(1) + '%';
      var b2 = el('rect', { x: X0, y: y + 10, width: 0, height: 16, rx: 3, fill: '#8894A4' }, g4);
      var v2 = el('text', { x: X0 + d.ipe * SC + 8, y: y + 23, 'font-size': 13.5, fill: C.muted }, g4);
      v2.textContent = (d.ipe * 100).toFixed(1) + '%';
      var b3 = el('rect', { x: X0, y: y + 30, width: 0, height: 16, rx: 3, fill: C.a, opacity: 0.85 }, g4);
      var v3 = el('text', { x: X0 + d.ucb * SC + 8, y: y + 43, 'font-size': 13.5, fill: C.a }, g4);
      v3.textContent = (d.ucb * 100).toFixed(1) + '%';
      return { b1: b1, v1: v1, w1: d.ours * SC, b2: b2, v2: v2, w2: d.ipe * SC, b3: b3, v3: v3, w3: d.ucb * SC, t0: 24.8 + i * 0.7 };
    });

    var p4 = S.p4 = el('g', {}, g4);
    T(p4, PX, 118, '4 ネットワークすべてで首位', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    txt(p4, PX, 162, '64.6〜69.1%', { 'font-size': 28, 'font-weight': 650, fill: C.b });
    T(p4, PX, 190, '平均活性化率 GAUP', { 'font-size': 15, fill: C.ink });
    txt(p4, PX, 244, '37.0〜41.9%', { 'font-size': 26, 'font-weight': 650, fill: C.b });
    T(p4, PX, 272, '影響経由の活性化 GIAC', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 326, '予算収益率（無施策差 ÷ 消化率）：', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink });
    T(p4, PX, 352, 'Facebook / Wiki / Email で 1 位', { 'font-size': 14.5, fill: C.b, 'font-weight': 600 });
    T(p4, PX, 378, 'Twitter は 1.313（DGIA 1.421 に次ぐ）', { 'font-size': 14, fill: C.muted });
    T(g4, 940, 520, '論文 Table 2（arXiv v2）の数値から作図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: Title card =====
    var g5 = S.g[4];
    el('text', { x: 480, y: 126, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'arXiv · 2021';
    el('text', { x: 480, y: 188, 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Identifying Influential Users in Unknown Social Networks';
    el('text', { x: 480, y: 228, 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'for Adaptive Incentive Allocation Under Budget Restriction';
    T(g5, 480, 282, '未知のソーシャルネットワークにおける影響力ユーザーの特定と適応的インセンティブ配分', { 'font-size': 16.5, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 342, 'font-size': 16.5, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Shiqing Wu · Weihua Li · Hao Shen · Quan Bai';
    el('text', { x: 480, y: 394, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2107.05992';
    T(g5, 480, 454, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // scene 1: nodes receive uniform I and turn mostly orange (failed) or blue (activated)
    S.s1Nodes.forEach(function (o) {
      var k = seg(t, o.t0, o.t0 + 0.6);
      if (k > 0.05) {
        o.c.setAttribute('fill', o.act ? C.b : C.a);
        o.c.setAttribute('fill-opacity', (o.act ? 0.9 : 0.82) * k);
        o.c.setAttribute('stroke', o.act ? C.b : C.a);
        o.tag.querySelectorAll('text').forEach(function (te) { te.setAttribute('fill', k > 0.4 ? '#FFFFFF' : C.a); });
        o.tag.setAttribute('opacity', 1);
      } else {
        o.c.setAttribute('fill', '#fff');
        o.c.setAttribute('fill-opacity', 1);
        o.c.setAttribute('stroke', C.muted);
        o.tag.querySelectorAll('text').forEach(function (te) { te.setAttribute('fill', C.a); });
        o.tag.setAttribute('opacity', 1);
      }
    });
    S.p1.setAttribute('opacity', seg(t, 2.6, 3.4));

    // scene 2: edges pulse dashed with ? and Theorem 1 box appears
    var k2 = seg(t, 8.6, 9.8);
    S.s2Edges.forEach(function (o) {
      o.ln.setAttribute('opacity', 0.35 + 0.45 * k2);
      o.q.setAttribute('opacity', k2);
    });
    S.s2Box.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.p2.setAttribute('opacity', seg(t, 9.2, 10.0));

    // scene 3: mu sweeps 0.10 -> 0.80, r decreases smoothly per Eq. (11)
    var k3 = seg(t, 16.8, 22.0);
    var mu = 0.10 + 0.70 * k3;
    var kx = 152 + k3 * (540 - 152);
    S.knob3.setAttribute('cx', kx);
    S.muTxt3.setAttribute('x', kx);
    S.muTxt3.innerHTML = m('μ') + SUB('t−1') + ' = ' + mu.toFixed(2);
    var r = 0.5 * (Math.pow(0.40, mu) + Math.pow(0.60, mu));
    S.rBar3.setAttribute('width', (r / 1.0) * 380);
    S.rVal3.textContent = 'r = ' + r.toFixed(3);
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.4));

    // scene 4: grouped bars grow
    S.rows4.forEach(function (o) {
      var k = seg(t, o.t0, o.t0 + 0.7);
      o.b1.setAttribute('width', o.w1 * k);
      o.b2.setAttribute('width', o.w2 * k);
      o.b3.setAttribute('width', o.w3 * k);
      var tv = seg(t, o.t0 + 0.4, o.t0 + 0.9);
      o.v1.setAttribute('opacity', tv);
      o.v2.setAttribute('opacity', tv);
      o.v3.setAttribute('opacity', tv);
    });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
