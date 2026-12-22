// =====================================================================
// teaser-scenes.js — Dickerson, Sankararaman, Srinivasan, Xu,
// Allocation Problems in Ride-Sharing Platforms: Online Matching with
// Offline Reusable Resources (AAAI 2018 / arXiv:1711.08345v2).
// Unofficial explainer (Japanese only).
// Scenes 1 and 3 are schematics (labelled 模式図).
// Scene 2 shows the exact non-adaptive upper bound 1/(2 - 1/K) + o(1) -> 1/2
// (Theorem 2, Lemma 4).
// Scene 4 displays only bounds and ranges explicitly stated in the paper text:
// ADAP(1/2) 1/2 - epsilon (Theorem 1), NADAP upper bound 1/2 + o(1) (Theorem 2),
// NYC taxi LP-based ratio 0.5-0.7 (Section 5.3 text), unconditional hardness
// 0.823 (Section 4, Manshadi et al. 2012).
// Colours: orange = disposable baseline / unavailability / non-adaptive bound;
//          blue   = OM-RR-KAD / ADAP(1/2) / LP-based online methods.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }

  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 40; }
    lines.forEach(function (l) {
      if (l === null) { yy += 20; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }

  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }

  var CAPTIONS = [
    { ja: '配車の運転手のように割当のあと<span class="B">確率的な占有時間 C_e</span> を経て復帰し、到着分布も時刻ごとに変わるモデル OM-RR-KAD を提案する。', en: '' },
    { ja: '同じベンチマーク LP を基準とする限り、<span class="A">非適応型手法は競争比 1/2+o(1)</span> を超えられない。', en: '' },
    { ja: '<span class="B">ADAP(1/2)</span> は LP 解とモンテカルロ推定の利用可能確率 β_{e,t} を組み合わせ、無条件割当確率を半分にそろえる。', en: '' },
    { ja: '理論では <span class="B">1/2−ε</span> を保証し、NYC タクシー実データでも LP ベース手法が LP 最適値比 <span class="B">0.5〜0.7</span> を示した。', en: '' },
    { ja: '再利用資源のオンライン二部マッチングを定式化し、後続研究の出発点となった AAAI 2018 論文。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 670;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: OM-RR-KAD timeline & time-varying arrival rates =====
    var g1 = S.g[0];
    T(g1, 60, 68, 'OM-RR-KAD：再利用資源と時刻変動する到着分布', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 150, X1 = 610;
    for (var r = 0; r < 3; r++) {
      var yy = 104 + r * 74;
      T(g1, X0 - 16, yy + 24, '運転手 ' + (r + 1), { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: X0, y: yy, width: X1 - X0, height: 36, rx: 6, fill: C.panel }, g1);
    }
    var blocks = [
      [0, X0 + 8, 170, C.a, '乗車 1（C_e 占有）', 0.8],
      [1, X0 + 68, 195, C.a, '乗車 2（C_e 占有）', 1.6],
      [2, X0 + 135, 145, C.a, '乗車 3（C_e）', 2.4],
      [0, X0 + 210, 175, C.b, '復帰 → 再配車', 3.4],
      [2, X0 + 305, 140, C.b, '復帰 → 再配車', 4.2]
    ];
    S.b1 = blocks.map(function (b) {
      var by = 104 + b[0] * 74;
      var rect = el('rect', { x: b[1], y: by, width: 0, height: 36, rx: 6, fill: b[3] }, g1);
      var lab = el('text', { x: b[1] + 10, y: by + 23, 'font-size': 13.5, 'font-weight': 600, fill: '#fff', opacity: 0 }, g1);
      lab.textContent = b[4];
      return { rect: rect, lab: lab, w: b[2], t0: b[5] };
    });

    // Bottom mini bar chart: time-varying arrival rate p_{v,t} (KAD)
    T(g1, X0, 354, '到着確率 p_{v,t} は時刻ごとに変動（KAD）', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });
    el('line', { x1: X0, x2: X1, y1: 446, y2: 446, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    var rates = [0.22, 0.32, 0.55, 0.85, 0.96, 0.78, 0.45, 0.28];
    S.r1 = rates.map(function (v, i) {
      var bx = X0 + 14 + i * 55;
      var h = Math.round(v * 70);
      var rect = el('rect', { x: bx, y: 446, width: 34, height: 0, rx: 4, fill: i >= 3 && i <= 5 ? C.b : '#93B4F5' }, g1);
      return { rect: rect, h: h, t0: 2.2 + i * 0.2 };
    });
    T(g1, X0 + 20, 468, '朝（閑散）', { 'font-size': 13.5, fill: C.muted });
    T(g1, X0 + 225, 468, '日中（ピーク）', { 'font-size': 13.5, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g1, X1 - 10, 468, '夜（閑散）', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });

    S.p1 = panel(g1, PX, 128, '従来との 2 つの違い', C.ink, [
      ['1. 資源が再利用できる', 16, C.b, 600],
      ['占有時間 C_e は確率変数', 15, C.muted],
      ['（時刻依存 C_{e,t} も可）', 15, C.muted],
      null,
      ['2. 到着分布が非定常', 16, C.b, 600],
      ['既知の分布 {p_{v,t}} を', 15, C.muted],
      ['ラウンドごとに許す', 15, C.muted]
    ]);
    note(g1, '模式図（占有時間・到着率の形状は解説者による概念図）');

    // ===== Scene 2: Non-adaptive upper bound 1/2 + o(1) =====
    var g2 = S.g[1];
    T(g2, 60, 74, 'ベンチマーク LP (1) に対する非適応型アルゴリズムの上界', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.big2 = el('text', { x: 330, y: 266, 'font-size': 124, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' }, g2);
    S.big2.textContent = '1/2';
    T(g2, 330, 316, '非適応型の上界 1/(2 − 1/K) + o(1) → 1/2（Theorem 2）', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });

    var box2 = el('g', {}, g2);
    el('rect', { x: 60, y: 356, width: 256, height: 102, rx: 10, fill: '#FCEBDF' }, box2);
    T(box2, 78, 386, '困難例（4 節）', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(box2, 78, 412, '資源数 K・占有時間 C_e = K', { 'font-size': 14, fill: C.ink });
    T(box2, 78, 436, 'LP 最適値 = n（全ラウンド割当）', { 'font-size': 14, fill: C.ink });

    el('rect', { x: 338, y: 356, width: 262, height: 102, rx: 10, fill: '#FCEBDF' }, box2);
    T(box2, 356, 386, '漸化式（Lemma 3・4）', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(box2, 356, 412, 'γ_{u,t} + β_u Σ γ_{u,t\'} = 1', { 'font-size': 14, fill: C.ink });
    T(box2, 356, 436, '凹性より β_u = 1/K が最大', { 'font-size': 14, fill: C.ink });
    S.box2 = box2;

    S.p2 = panel(g2, PX, 128, '非適応型が越えられない壁', C.a, [
      ['占有時間が定数 K でも', 16],
      ['現在の空き状況を使わない', 16],
      ['手法は衝突を避けられない', 16],
      null,
      ['LP (1) に対しては', 16, C.a, 600],
      ['1/2 + o(1) が上限', 16, C.a, 600]
    ]);
    note(g2, '論文 4 節 Lemma 3・4 および Theorem 2');

    // ===== Scene 3: ADAP(1/2) simulation-based attenuation =====
    var g3 = S.g[2];
    T(g3, 60, 68, '提案手法：シミュレーション減衰つき適応型アルゴリズム ADAP(1/2)', { 'font-size': 16, 'font-weight': 600, fill: C.b });

    // Step cards on left
    var steps3 = [
      [50, 108, 575, 86, C.bsoft, C.b, '1. ベンチマーク LP (1) を解く', '占有継続確率 Pr[C_e > t − t\'] を含む制約 (3) で最適解 x*_{e,t} を求める', 16.5],
      [50, 214, 575, 86, '#FCEBDF', C.a, '2. シミュレーションで β_{e,t} = Pr[SF_{e,t}] を推定', '現在の方策を時刻 t まで模擬し、各辺が利用可能な確率 β_{e,t} を得る', 17.8],
      [50, 320, 575, 114, '#1D4ED8', '#fff', '3. 空き辺を (x*_{e,t} / p_{v,t}) × (1 / 2β_{e,t}) で選択', '帰納法で常に β_{e,t} ≥ 1/2 が成立（Lemma 2）→ 割当確率 (1/2) x*_{e,t}', 19.2]
    ];
    S.s3 = steps3.map(function (st, idx) {
      var grp = el('g', { opacity: 0 }, g3);
      el('rect', { x: st[0], y: st[1], width: st[2], height: st[3], rx: 12, fill: st[4], stroke: idx === 2 ? 'none' : st[5], 'stroke-width': 1.6 }, grp);
      T(grp, st[0] + 20, st[1] + 32, st[6], { 'font-size': 15.5, 'font-weight': 650, fill: idx === 2 ? '#fff' : st[5] });
      T(grp, st[0] + 20, st[1] + 62, st[7], { 'font-size': 14, fill: idx === 2 ? '#E7EEFC' : C.ink });
      if (idx === 2) {
        T(grp, st[0] + 20, st[1] + 90, '標本誤差はチェルノフ界で (1 − ε) に吸収 → 競争比 1/2 − ε', { 'font-size': 14, 'font-weight': 600, fill: '#fff' });
      }
      return { grp: grp, t0: st[8] };
    });

    S.p3 = panel(g3, PX, 128, 'ADAP(1/2) の特長', C.b, [
      ['確率的な占有時間 C_e に', 16],
      ['そのまま対応できる', 16],
      null,
      ['時刻依存の占有時間', 15, C.muted],
      ['C_{e,t} にも制約 (5) の', 15, C.muted],
      ['差し替えだけで拡張可能', 15, C.muted]
    ]);
    note(g3, '模式図（論文 3 節 Algorithm 1・Lemma 2 より）');

    // ===== Scene 4: Paper's stated theoretical bounds & empirical range =====
    var g4 = S.g[3];
    T(g4, 60, 68, '論文が示した理論保証・上界と NYC タクシー実験での比', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var BX0 = 335, BX1 = 875;
    function sx4(v) { return BX0 + (v - 0.3) / (0.95 - 0.3) * (BX1 - BX0); }
    [0.4, 0.5, 0.6, 0.7, 0.8, 0.9].forEach(function (v) {
      var xx = sx4(v);
      el('line', { x1: xx, x2: xx, y1: 102, y2: 430, stroke: C.hair }, g4);
      el('text', { x: xx, y: 454, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v.toFixed(1);
    });
    el('line', { x1: BX0, x2: BX0, y1: 102, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g4);

    // 0.5 reference line
    var xHalf = sx4(0.5);
    el('line', { x1: xHalf, x2: xHalf, y1: 98, y2: 430, stroke: C.a, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g4);
    T(g4, xHalf, 90, '1/2 = 0.50', { 'font-size': 13.5, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });

    // Row definitions: [label, startVal, endVal, text, color, isRange]
    var rows = [
      ['ADAP(1/2) 下界（Theorem 1）', 0.3, 0.50, '1/2 − ε', C.b, false],
      ['非適応型の上界（Theorem 2）', 0.3, 0.50, '1/2 + o(1)', C.a, false],
      ['NYC 実験の LP ベース手法（5.3 節）', 0.50, 0.70, '0.5 〜 0.7（対 LP OPT）', C.b, true],
      ['無条件の上界（Manshadi ら 2012）', 0.3, 0.823, '0.823（4 節）', C.muted, false]
    ];
    S.bars4 = rows.map(function (r, i) {
      var y = 122 + i * 76;
      T(g4, BX0 - 14, y + 26, r[0], { 'font-size': 15, 'font-weight': i === 0 || i === 2 ? 650 : 500, fill: r[4], 'text-anchor': 'end' });
      var xStart = sx4(r[1]);
      var targetW = sx4(r[2]) - xStart;
      if (r[5]) {
        // Range highlight from 0.3 to 0.5 faint + 0.5 to 0.7 solid
        el('rect', { x: BX0, y: y + 15, width: sx4(0.5) - BX0, height: 12, rx: 3, fill: C.bsoft }, g4);
      }
      var rect = el('rect', { x: xStart, y: y + 4, width: 0, height: 34, rx: 4, fill: r[4], opacity: i === 3 ? 0.65 : 0.92 }, g4);
      var lab = el('text', { x: sx4(r[2]) + 10, y: y + 27, 'font-size': 15, 'font-weight': 650, fill: r[4], opacity: 0 }, g4);
      lab.textContent = r[3];
      return { rect: rect, lab: lab, w: targetW, t0: 24.5 + i * 0.9 };
    });
    note(g4, '論文本文（Theorem 1・2、4 節、5.3 節）に明記された数値・範囲のみを表示（横軸 0.3 開始）');

    // ===== Scene 5: Title card =====
    var g5 = S.g[4];
    var cards = [['適応型手法 ADAP(1/2)', '競争比 1/2 − ε'], ['非適応型の上界（対 LP）', '1/2 + o(1)']];
    var cw = 320, gap = 50, cx0 = 480 - (2 * cw + gap) / 2;
    cards.forEach(function (c, i) {
      var cx = cx0 + i * (cw + gap);
      el('rect', { x: cx, y: 46, width: cw, height: 74, rx: 12, fill: i === 0 ? C.bsoft : '#FCEBDF' }, g5);
      T(g5, cx + cw / 2, 74, c[0], { 'font-size': 15, fill: i === 0 ? C.b : C.a, 'text-anchor': 'middle' });
      T(g5, cx + cw / 2, 104, c[1], { 'font-size': 18, 'font-weight': 650, fill: i === 0 ? C.b : C.a, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 176, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.2 }, g5).textContent = 'AAAI 2018 · ARXIV:1711.08345';
    el('text', { x: 480, y: 224, 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Allocation Problems in Ride-Sharing Platforms:';
    el('text', { x: 480, y: 262, 'font-size': 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Online Matching with Offline Reusable Resources';
    T(g5, 480, 306, '配車プラットフォームにおける割当問題：オフライン側の再利用資源を扱うオンラインマッチング', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 364, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'John P. Dickerson, Karthik A. Sankararaman,';
    el('text', { x: 480, y: 390, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Aravind Srinivasan, Pan Xu';
    el('text', { x: 480, y: 440, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'doi.org/10.1609/aaai.v32i1.11477 · arxiv.org/abs/1711.08345';
    T(g5, 480, 506, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.55) * (1 - seg(t, b - 0.55, b)));
    });
    // Scene 1
    S.b1.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.65)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
    S.r1.forEach(function (r) {
      var k = H.ease(seg(t, r.t0, r.t0 + 0.5));
      var h = r.h * k;
      r.rect.setAttribute('y', 446 - h);
      r.rect.setAttribute('height', h);
    });
    S.p1.setAttribute('opacity', seg(t, 4.5, 5.3));
    // Scene 2
    S.big2.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.box2.setAttribute('opacity', seg(t, 10.2, 11.2));
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    // Scene 3
    S.s3.forEach(function (s) {
      s.grp.setAttribute('opacity', seg(t, s.t0, s.t0 + 0.7));
    });
    S.p3.setAttribute('opacity', seg(t, 18.2, 19.0));
    // Scene 4
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
