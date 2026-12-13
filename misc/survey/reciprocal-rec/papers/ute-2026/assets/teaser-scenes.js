// =====================================================================
// teaser-scenes.js — Ute, Ichimura, Saito,
// Not All Matches Are Equally Valuable: An Online Experiment of
// Retention-Focused Recommendation in a Job-Matching Platform
// (RecSys in HR '26 / arXiv:2609.01652). Unofficial explainer.
// Shared engine: ../../../assets/teaser-engine.js (uses H.t2, captions { ja, en }).
// Scenes 1-2 are schematics (labelled 模式図; no values read off Fig. 2's plot).
// Scene 3 animates the exact 4-user example from Figure 3 of the paper.
// Scene 4 plots exact odds ratios from Table 1 of the paper.
// Colours: orange = match-maximization baseline, concentration & churn risk;
//          blue   = retention-focused post-processing & online experiment results.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, seg = H.seg;

  function T(parent, x, y, s, attrs) {
    return H.t2(parent, x, y, s, '', attrs || {});
  }

  var CAPTIONS = [
    { ja: '<span class="A">従来のマッチ数最大化</span>はマッチしやすい求職者に露出を集中させ、マッチの少ない求職者を残す。', en: '' },
    { ja: '直近のマッチが少ない求職者ほど離脱しやすく、すでに十分なマッチを得た層への追加マッチは継続率への寄与が小さい。', en: '' },
    { ja: '<span class="B">提案の後処理</span>は直近スカウト 3 件未満かつ一定スコア以上の組にだけ、露出回数で減衰する加点を上乗せする。', en: '' },
    { ja: 'Wantedly Visit のオンライン実験で、<span class="B">離脱オッズ比は 0.957</span>（非有意）と低下方向を示し、企業側離脱の悪化はなかった。', en: '' },
    { ja: 'すべてのマッチを同じ価値とみなさず、離脱リスク層を優先する軽量な後処理を実サービスで検証した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) {
      T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink });
      yy += 42;
    }
    lines.forEach(function (l) {
      if (l === null) { yy += 20; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 15, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 15) + 11;
    });
    return p;
  }

  function addArrowDefs(svg) {
    var defs = el('defs', {}, svg);
    [['arrA', C.a], ['arrB', C.b], ['arrMuted', C.muted]].forEach(function (pair) {
      var m = el('marker', {
        id: pair[0], viewBox: '0 0 10 10', refX: 8, refY: 5,
        markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse'
      }, defs);
      el('path', { d: 'M0,1 L9,5 L0,9 z', fill: pair[1] }, m);
    });
  }

  function build(svg) {
    addArrowDefs(svg);
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Match-probability maximization concentrates exposure =====
    var g1 = S.g[0];
    T(g1, 68, 66, '従来の推薦：予測マッチ確率 p_match の降順で並べる', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // 3 recruiter boxes on left
    var recs = ['採用担当者 1', '採用担当者 2', '採用担当者 3'];
    recs.forEach(function (lbl, i) {
      var ry = 128 + i * 102;
      el('rect', { x: 68, y: ry, width: 136, height: 54, rx: 10, fill: C.panel, stroke: C.ink, 'stroke-width': 1.5 }, g1);
      T(g1, 136, ry + 33, lbl, { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    });

    // 4 candidate boxes on right
    var cands = [
      { name: '人気候補 A', sub: '高マッチ確率', hot: true },
      { name: '人気候補 B', sub: '高マッチ確率', hot: true },
      { name: '候補 C', sub: 'スカウト少ない', hot: false },
      { name: '候補 D', sub: 'スカウト少ない', hot: false }
    ];
    cands.forEach(function (c, i) {
      var cy = 104 + i * 86;
      el('rect', {
        x: 416, y: cy, width: 184, height: 60, rx: 10,
        fill: c.hot ? '#FCEBDF' : '#fff',
        stroke: c.hot ? C.a : C.hair, 'stroke-width': c.hot ? 2 : 1.5
      }, g1);
      T(g1, 508, cy + 26, c.name, { 'font-size': 15, 'font-weight': 650, fill: c.hot ? C.a : C.ink, 'text-anchor': 'middle' });
      T(g1, 508, cy + 48, c.sub, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });

    // Arrows concentrating on top 2 candidates
    S.s1Arrows = [];
    var links = [
      [155, 134], [155, 220],
      [257, 134], [257, 220],
      [359, 134], [359, 220]
    ];
    links.forEach(function (lk, i) {
      var line = el('line', {
        x1: 204, y1: lk[0], x2: 410, y2: lk[1],
        stroke: C.a, 'stroke-width': 2.2, 'marker-end': 'url(#arrA)', opacity: 0
      }, g1);
      S.s1Arrows.push({ el: line, t0: 0.9 + i * 0.35 });
    });

    S.s1Warn = el('g', {}, g1);
    el('rect', { x: 416, y: 454, width: 184, height: 38, rx: 8, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.4 }, S.s1Warn);
    T(S.s1Warn, 508, 478, '下位の候補は未露出', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    S.p1 = panel(g1, PX, 132, '既存方策の課題', C.a, [
      ['max Σ p_match(u, c)', 15, C.ink, 600],
      ['総マッチ数は増える', 15],
      null,
      ['一方で露出が一部に偏り', 15, C.muted],
      ['スカウトを得られない層が', 15, C.muted],
      ['置き去りになる', 15, C.muted]
    ]);
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Qualitative churn vs match count + risk threshold =====
    var g2 = S.g[1];
    T(g2, 68, 66, '直近マッチ数と離脱しやすさの傾向（論文の Figure 2 の概念図）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // Axes (qualitative only — no y-values read off the plot!)
    var gx0 = 128, gx1 = 600, gy0 = 112, gy1 = 418;
    el('line', { x1: gx0, x2: gx0, y1: gy0, y2: gy1, stroke: C.ink, 'stroke-width': 1.6 }, g2);
    el('line', { x1: gx0, x2: gx1, y1: gy1, y2: gy1, stroke: C.ink, 'stroke-width': 1.6 }, g2);
    T(g2, 114, 130, '高', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, 114, 418, '低', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, 92, 270, '離脱しやすさ', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle', transform: 'rotate(-90 92 270)' });
    T(g2, 364, 456, '直近のマッチ数 m_u', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });

    // Risk region shading (m_u < tau)
    S.s2Risk = el('g', {}, g2);
    el('rect', { x: gx0 + 2, y: gy0, width: 132, height: gy1 - gy0 - 2, fill: '#FCEBDF', opacity: 0.75 }, S.s2Risk);
    el('line', { x1: gx0 + 134, x2: gx0 + 134, y1: gy0, y2: gy1, stroke: C.a, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, S.s2Risk);
    T(S.s2Risk, gx0 + 68, gy0 + 26, '離脱リスク層', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.s2Risk, gx0 + 134, gy1 + 22, '閾値 τ', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    // Qualitative steep-drop curve (schematic, no numeric ticks)
    S.s2Curve = el('path', {
      d: 'M 142 142 C 165 320, 200 375, 270 392 C 360 404, 470 410, 585 412',
      fill: 'none', stroke: C.a, 'stroke-width': 4, 'stroke-linecap': 'round',
      'stroke-dasharray': '650', 'stroke-dashoffset': '650'
    }, g2);

    S.s2Flat = el('g', {}, g2);
    T(S.s2Flat, 445, 344, '追加マッチによる継続率の改善は限定的', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.p2 = panel(g2, PX, 128, '目的の置き換え', C.a, [
      ['min Σ I[m_u(π) < τ]', 16, C.ink, 650],
      ['離脱リスク人数を減らす', 15],
      null,
      ['本番でのリスク信号', 15, C.b, 650],
      ['直近スカウト数 s_u < 3', 15, C.ink, 600],
      ['（運用上の設計選択）', 14, C.muted]
    ]);
    T(g2, 940, 520, '模式図（定性的な傾向の表現）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Post-processing score boost (exact Fig. 3 example) =====
    var g3 = S.g[2];
    T(g3, 68, 64, '後処理：離脱リスク層だけ加点して順位を入れ替える（論文の Figure 3 の例）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // Formula bar
    el('rect', { x: 68, y: 86, width: 560, height: 42, rx: 9, fill: C.bsoft }, g3);
    T(g3, 348, 113, "s'(u, c) = clip( s(u, c) + β · γ^n(u), −1, 1 )", { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    // 4 rows that smoothly animate from original order to boosted order
    var rows3 = [
      { name: '候補者 A', orig: '0.50', next: '0.50', risk: false, y0: 158, y1: 234 },
      { name: '候補者 B', orig: '0.45', next: '0.55 (+0.10)', risk: true,  y0: 234, y1: 158 },
      { name: '候補者 C', orig: '0.40', next: '0.40', risk: false, y0: 310, y1: 386 },
      { name: '候補者 D', orig: '0.35', next: '0.45 (+0.10)', risk: true,  y0: 386, y1: 310 }
    ];
    S.rows3 = rows3.map(function (r) {
      var rg = el('g', { transform: 'translate(0,' + r.y0 + ')' }, g3);
      var box = el('rect', {
        x: 68, y: 0, width: 560, height: 60, rx: 10,
        fill: r.risk ? '#FCEBDF' : '#fff',
        stroke: r.risk ? C.a : C.hair, 'stroke-width': r.risk ? 2 : 1.5
      }, rg);
      T(rg, 92, 36, r.name, { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      var badge = T(rg, 232, 36, r.risk ? '離脱リスク：あり' : '離脱リスク：なし', {
        'font-size': 14, 'font-weight': r.risk ? 650 : 400, fill: r.risk ? C.a : C.muted
      });
      var scOrig = T(rg, 606, 36, 'スコア ' + r.orig, { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      var scNext = T(rg, 606, 36, 'スコア ' + r.next, { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
      scNext.setAttribute('opacity', 0);
      return { g: rg, box: box, badge: badge, scOrig: scOrig, scNext: scNext, r: r };
    });

    S.p3 = panel(g3, PX, 128, '後処理の 3 つの性質', C.b, [
      ['1. 離脱リスク層のみ', 15, C.b, 650],
      ['s_u < 3 以外は変更なし', 14, C.muted],
      null,
      ['2. 足切りスコア以上', 15, C.b, 650],
      ['s(u, c) > score_cutoff', 14, C.muted],
      null,
      ['3. 露出回数で減衰', 15, C.b, 650],
      ['n(u) が増えると加点縮小', 14, C.muted]
    ]);
    T(g3, 940, 520, '論文の Figure 3 の数値例にもとづく', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Real online experiment results from Table 1 =====
    var g4 = S.g[3];
    T(g4, 68, 56, 'Wantedly Visit オンライン実験：利用者離脱のオッズ比（論文 Table 1）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });

    // x scale around 1.0: 0.80 -> 260, 1.00 -> 580, 1.05 -> 660 (1600 px per 1.0)
    function sx4(v) { return 260 + (v - 0.80) * 1600; }
    var x100 = sx4(1.0);
    el('line', { x1: sx4(0.85), x2: sx4(0.85), y1: 86, y2: 454, stroke: C.hair }, g4);
    el('line', { x1: sx4(0.90), x2: sx4(0.90), y1: 86, y2: 454, stroke: C.hair }, g4);
    el('line', { x1: sx4(0.95), x2: sx4(0.95), y1: 86, y2: 454, stroke: C.hair }, g4);
    el('line', { x1: x100, x2: x100, y1: 86, y2: 454, stroke: C.ink, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, g4);
    [[0.85, '0.85'], [0.90, '0.90'], [0.95, '0.95'], [1.0, '1.00（差なし）']].forEach(function (tk) {
      T(g4, sx4(tk[0]), 476, tk[1], { 'font-size': 14, fill: tk[0] === 1 ? C.ink : C.muted, 'font-weight': tk[0] === 1 ? 650 : 400, 'text-anchor': 'middle' });
    });

    var rows4 = [
      { label: '主分析（重複許容）', or: 0.957, p: '0.128', hi: true },
      { label: '片群のみ露出',       or: 0.948, p: '0.223', hi: true },
      { label: '事前スカウト 0 件',  or: 0.956, p: '0.200', hi: true },
      { label: '事前スカウト 1〜2 件', or: 0.948, p: '0.359', hi: true },
      { label: '事前スカウト 3 件以上', or: 1.015, p: '0.893', hi: false },
      { label: '事前表示 0 回',      or: 0.845, p: '0.139', hi: true },
      { label: '事前表示 1〜5 回',   or: 0.903, p: '0.095', hi: true },
      { label: '事前表示 6〜20 回',  or: 0.973, p: '0.564', hi: false },
      { label: '事前表示 21 回以上', or: 1.013, p: '0.817', hi: false }
    ];
    S.bars4 = rows4.map(function (r, i) {
      var y = 94 + i * 39;
      var col = r.or < 1 ? (r.hi ? C.b : C.muted) : C.a;
      T(g4, 246, y + 19, r.label, { 'font-size': 14, fill: r.hi ? C.ink : C.muted, 'font-weight': i < 2 ? 650 : 400, 'text-anchor': 'end' });
      var xTarget = sx4(r.or);
      var rect = el('rect', { x: x100, y: y + 4, width: 0, height: 20, rx: 3, fill: col, 'fill-opacity': i < 2 ? 1 : 0.78 }, g4);
      var labX = r.or < 1 ? xTarget - 8 : xTarget + 8;
      var labAnchor = r.or < 1 ? 'end' : 'start';
      var lab = T(g4, labX, y + 19, r.or.toFixed(3), { 'font-size': 14, 'font-weight': 650, fill: col, 'text-anchor': labAnchor });
      lab.setAttribute('opacity', 0);
      return { rect: rect, lab: lab, xTarget: xTarget, x100: x100, t0: 24.5 + i * 0.42 };
    });

    S.p4 = panel(g4, 686, 126, '実験の要点', C.b, [
      ['すべて非有意', 15, C.a, 650],
      ['p < 0.05 には未達', 14, C.muted],
      ['低下方向の点推定値', 14, C.muted],
      null,
      ['企業側ガードレール', 15, C.b, 650],
      ['実離脱 +0.006 (p=0.77)', 14, C.ink],
      ['離脱予測 −0.007 (p=0.34)', 14, C.ink],
      ['悪化の証拠なし', 14, C.muted]
    ]);
    T(g4, 940, 520, '論文 Table 1 および 5.2 節の数値から作図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Title card =====
    var g5 = S.g[4];
    var cards = [
      ['利用者離脱オッズ比（主分析）', '0.957（p = 0.128、非有意）'],
      ['企業側実離脱の差', '+0.006（p = 0.77、悪化なし）']
    ];
    cards.forEach(function (c, i) {
      var cx = 120 + i * 380;
      el('rect', { x: cx, y: 40, width: 340, height: 74, rx: 12, fill: C.bsoft }, g5);
      T(g5, cx + 170, 68, c[0], { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
      T(g5, cx + 170, 97, c[1], { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    T(g5, 480, 172, 'RECSYS IN HR 2026  ·  ARXIV:2609.01652', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2 });
    T(g5, 480, 218, 'Not All Matches Are Equally Valuable:', { 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 254, 'An Online Experiment of Retention-Focused', { 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 290, 'Recommendation in a Job-Matching Platform', { 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 336, '求人マッチングにおける継続率重視の推薦のオンライン実験', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    T(g5, 480, 386, 'Tatsuya Ute, Chiaki Ichimura, Yuta Saito', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 480, 424, 'arxiv.org/abs/2609.01652', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g5, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // Scene 1
    S.s1Arrows.forEach(function (a) { a.el.setAttribute('opacity', seg(t, a.t0, a.t0 + 0.45)); });
    S.s1Warn.setAttribute('opacity', seg(t, 3.6, 4.3));
    S.p1.setAttribute('opacity', seg(t, 2.2, 3.0));

    // Scene 2
    S.s2Curve.setAttribute('stroke-dashoffset', String(650 * (1 - seg(t, 8.6, 10.6))));
    S.s2Risk.setAttribute('opacity', seg(t, 10.4, 11.2));
    S.s2Flat.setAttribute('opacity', seg(t, 11.4, 12.1));
    S.p2.setAttribute('opacity', seg(t, 9.8, 10.6));

    // Scene 3
    var boostK = seg(t, 18.2, 19.2);
    var swapK = seg(t, 19.4, 20.8);
    S.rows3.forEach(function (item) {
      var y = item.r.y0 + (item.r.y1 - item.r.y0) * swapK;
      item.g.setAttribute('transform', 'translate(0,' + y.toFixed(1) + ')');
      if (item.r.risk) {
        item.box.setAttribute('fill', boostK > 0.5 ? C.bsoft : '#FCEBDF');
        item.box.setAttribute('stroke', boostK > 0.5 ? C.b : C.a);
        item.scOrig.setAttribute('opacity', 1 - boostK);
        item.scNext.setAttribute('opacity', boostK);
      }
    });
    S.p3.setAttribute('opacity', seg(t, 17.2, 18.0));

    // Scene 4
    S.bars4.forEach(function (b) {
      var k = seg(t, b.t0, b.t0 + 0.6);
      var dx = (b.xTarget - b.x100) * k;
      if (dx < 0) {
        b.rect.setAttribute('x', (b.x100 + dx).toFixed(1));
        b.rect.setAttribute('width', (-dx).toFixed(1));
      } else {
        b.rect.setAttribute('x', b.x100.toFixed(1));
        b.rect.setAttribute('width', dx.toFixed(1));
      }
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
    S.p4.setAttribute('opacity', seg(t, 26.0, 26.8));
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30
  });
})();
