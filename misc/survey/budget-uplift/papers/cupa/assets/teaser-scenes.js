// =====================================================================
// teaser-scenes.js - Chen, Wang, Xu et al. (arXiv 2026, CUPA), unofficial explainer.
// Player: ../../../assets/teaser-engine.js (shared, not copied).
// Scenes 1-3 are schematics with numbers chosen by the explainer (labelled as such on screen).
// The only paper number in scenes 1-3 is the adoption rate 4.56% (Table 1).
// Scene 3 applies the paper's formulas with kappa = 0.1: q = sigmoid(0.04/0.1) = 0.599,
// omega = q(1-q)/kappa = 2.40, q~ = q + omega * 0.05 = 0.719 (Delta = 0.05 is a toy value).
// Scene 4 uses only Table 2 of arXiv v1 (AUUC, Qini, Uplift@10%).
// Colours: orange = compared methods (two heads whose difference is the uplift); blue = CUPA.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '従来のモデルは<span class="A">処置あり・なしの採用確率を別々に推定し、その差</span>をアップリフトとする。', en: '' },
    { ja: 'CUPA は<span class="B">処置後の採用確率とアップリフトを別々のヘッドで直接</span>出し、処置なしの確率は差から求める。', en: '' },
    { ja: 'アップリフトの教師は、LLM が見積もった介入あり・なしの差から作り、実際のログの残差で補正する。', en: '' },
    { ja: 'JD.com の 107 万件のログで、AUUC は比べた手法で最も高い 0.0627 から 0.1485 に上がった。', en: '' },
    { ja: 'LLM は学習のときだけ使い、本番では Transformer だけでアップリフトを出す。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;   // right-hand explanation column

  function txt(g, x, y, s, a) { var e = el('text', Object.assign({ x: x, y: y }, a || {}), g); e.innerHTML = s; return e; }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(s) { return '<tspan font-size="0.72em" dy="5">' + s + '</tspan><tspan dy="-5">\u200b</tspan>'; }

  var BASE = 440, K = 3750;   // bar baseline and px per unit of probability (scenes 1-2)
  var MU1 = 0.060, MU0 = 0.048, ERR = 0.015;   // toy values

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two heads, uplift as a difference (orange) =====
    var g1 = S.g[0];
    el('line', { x1: 110, x2: 600, y1: BASE, y2: BASE, stroke: C.muted, 'stroke-width': 1.5 }, g1);
    S.b1 = [[150, MU1, '処置あり'], [330, MU0, '処置なし']].map(function (r, i) {
      var h = r[1] * K;
      var rect = el('rect', { x: r[0], y: BASE, width: 110, height: 0, rx: 4, fill: C.a, opacity: 0.85 }, g1);
      txt(g1, r[0] + 55, BASE + 32, m('μ') + sub(i === 0 ? '1' : '0'), { 'font-size': 24, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
      t2(g1, r[0] + 55, BASE + 58, r[2], '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      var wk = el('g', {}, g1);
      var cx = r[0] + 55, top = BASE - h;
      el('line', { x1: cx, x2: cx, y1: top - ERR * K, y2: top + ERR * K, stroke: C.ink, 'stroke-width': 2.5 }, wk);
      el('line', { x1: cx - 16, x2: cx + 16, y1: top - ERR * K, y2: top - ERR * K, stroke: C.ink, 'stroke-width': 2.5 }, wk);
      el('line', { x1: cx - 16, x2: cx + 16, y1: top + ERR * K, y2: top + ERR * K, stroke: C.ink, 'stroke-width': 2.5 }, wk);
      return { rect: rect, h: h, wk: wk };
    });
    S.br1 = el('g', {}, g1);
    var t1 = BASE - MU1 * K, t0 = BASE - MU0 * K;
    el('path', { d: 'M480,' + t1 + ' L496,' + t1 + ' L496,' + t0 + ' L480,' + t0, stroke: C.a, 'stroke-width': 2.5, fill: 'none' }, S.br1);
    el('line', { x1: 265, x2: 480, y1: t1, y2: t1, stroke: C.a, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }, S.br1);
    el('line', { x1: 445, x2: 480, y1: t0, y2: t0, stroke: C.a, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }, S.br1);
    t2(S.br1, 508, (t1 + t0) / 2 + 8, '差', '', { 'font-size': 22, fill: C.a, 'font-weight': 600 });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 120, '採用率', '', { 'font-size': 17, fill: C.ink });
    t2(p1, PX, 164, '4.56%', '', { 'font-size': 36, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 236, '・差そのものには', '', { 'font-size': 17, fill: C.ink });
    t2(p1, PX + 16, 262, '直接の教師がない', '', { 'font-size': 17, fill: C.ink });
    t2(p1, PX, 310, '・二つの誤差が', '', { 'font-size': 17, fill: C.ink });
    t2(p1, PX + 16, 336, '小さな差を覆う', '', { 'font-size': 17, fill: C.ink });
    t2(g1, 940, 520, '模式図（採用率は論文の表 1、ほかは解説者が置いた例）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: CUPA's direct heads (blue) =====
    var g2 = S.g[1];
    el('line', { x1: 110, x2: 600, y1: BASE, y2: BASE, stroke: C.muted, 'stroke-width': 1.5 }, g2);
    S.b2 = [[130, MU1, m('μ') + sub('1'), '処置後の採用確率', 'solid'], [290, MU1 - MU0, m('τ'), 'アップリフト', 'solid'], [450, MU0, m('μ') + sub('0') + ' = ' + m('μ') + sub('1') + ' − ' + m('τ'), '差から求める', 'dash']].map(function (r) {
      var h = r[1] * K, dash = r[4] === 'dash';
      var rect = el('rect', { x: r[0], y: BASE, width: 110, height: 0, rx: 4, fill: dash ? '#fff' : C.b, stroke: C.b, 'stroke-width': dash ? 2 : 0, 'stroke-dasharray': dash ? '6 4' : '' }, g2);
      txt(g2, r[0] + 55, BASE + 32, r[2], { 'font-size': dash ? 19 : 24, fill: C.b, 'text-anchor': 'middle', 'font-weight': 600 });
      t2(g2, r[0] + 55, BASE + 58, r[3], '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      return { rect: rect, h: h };
    });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 130, m('τ') + ' を専用のヘッドで', '', { 'font-size': 18, fill: C.b, 'font-weight': 600 });
    t2(p2, PX, 158, '直接学習する', '', { 'font-size': 18, fill: C.b, 'font-weight': 600 });
    t2(p2, PX, 220, m('μ') + sub('1') + ' はリベートの', '', { 'font-size': 17, fill: C.ink });
    t2(p2, PX, 246, '費用を決める', '', { 'font-size': 17, fill: C.ink });
    t2(p2, PX, 310, 'では ' + m('τ') + ' の教師は？', '', { 'font-size': 17, fill: C.ink });
    t2(g2, 940, 520, '模式図（数値は解説者が置いた例）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: LLM pairs and the factual correction =====
    var g3 = S.g[2];
    t2(g3, 70, 92, 'LLM の見積もり', '', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    t2(g3, 230, 92, '介入なし', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    t2(g3, 360, 92, '介入あり', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    t2(g3, 500, 92, '差（あり − なし）', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.rows3 = [['広告主 ' + m('i'), '0.03', '0.09', '0.06', 140], ['広告主 ' + m('j'), '0.05', '0.07', '0.02', 196]].map(function (r) {
      var g = el('g', {}, g3);
      el('rect', { x: 60, y: r[4] - 32, width: 530, height: 48, rx: 10, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g);
      txt(g, 76, r[4], r[0], { 'font-size': 19, fill: C.ink });
      txt(g, 230, r[4], r[1], { 'font-size': 20, fill: C.ink, 'text-anchor': 'middle' });
      txt(g, 360, r[4], r[2], { 'font-size': 20, fill: C.ink, 'text-anchor': 'middle' });
      txt(g, 500, r[4], r[3], { 'font-size': 20, fill: C.ink, 'text-anchor': 'middle', 'font-weight': 600 });
      return g;
    });
    S.q3 = el('g', {}, g3);
    txt(S.q3, 70, 282, m('q') + sub('ij') + ' = sigmoid((0.06 − 0.02) / 0.1) = 0.599', { 'font-size': 21, fill: C.ink });
    S.c3 = el('g', {}, g3);
    txt(S.c3, 70, 340, '＋ ' + m('ω') + sub('ij') + m('Δ') + sub('ij') + ' = 2.40 × 0.05', { 'font-size': 21, fill: C.ink });
    t2(S.c3, 380, 340, '（実際のログの残差）', '', { 'font-size': 16, fill: C.muted });
    S.r3 = el('g', {}, g3);
    el('rect', { x: 60, y: 372, width: 330, height: 62, rx: 10, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.r3);
    t2(S.r3, 80, 412, '補正したラベル 0.719', '', { 'font-size': 26, fill: C.b, 'font-weight': 700 });
    t2(S.r3, 406, 412, '→ ' + m('τ') + ' のペアの損失', '', { 'font-size': 18, fill: C.b, 'font-weight': 600 });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 130, m('ω') + ' = ' + m('q') + '(1 − ' + m('q') + ') / κ は', '', { 'font-size': 17, fill: C.ink });
    t2(p3, PX, 156, m('q') + ' = 0.5 で最大', '', { 'font-size': 17, fill: C.ink });
    t2(p3, PX, 210, 'LLM が迷うペアほど', '', { 'font-size': 17, fill: C.ink });
    t2(p3, PX, 236, '事実で強く直す', '', { 'font-size': 17, fill: C.ink });
    t2(p3, PX, 300, '推論では', '', { 'font-size': 17, fill: C.b, 'font-weight': 600 });
    t2(p3, PX, 326, 'LLM を使わない', '', { 'font-size': 17, fill: C.b, 'font-weight': 600 });
    t2(g3, 940, 520, '模式図（κ = 0.1 は論文の設定、ほかは解説者が置いた例）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: AUUC from Table 2 =====
    var g4 = S.g[3];
    var X0 = 250, SC = 2000;
    t2(g4, 70, 84, '産業データのテストでの AUUC', '', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('line', { x1: X0, x2: X0, y1: 104, y2: 436, stroke: C.muted, 'stroke-width': 1.5 }, g4);
    S.bars4 = [['DML (RF)', 0.0488], ['Causal Forest', 0.0627], ['DragonNet', 0.0576], ['Rank-Learner', 0.0427], ['CUPA', 0.1485]].map(function (r, i) {
      var y = 140 + i * 64, ours = r[0] === 'CUPA', w = r[1] * SC;
      t2(g4, X0 - 14, y + 7, r[0], '', { 'font-size': 18, fill: ours ? C.b : C.ink, 'text-anchor': 'end', 'font-weight': ours ? 650 : 400 });
      var rect = el('rect', { x: X0, y: y - 16, width: 0, height: 32, rx: 4, fill: ours ? C.b : C.a, opacity: ours ? 1 : 0.85 }, g4);
      var lab = el('text', { x: X0 + w + 10, y: y + 8, 'font-size': ours ? 24 : 18, 'font-weight': ours ? 700 : 500, fill: ours ? C.b : C.muted }, g4);
      lab.textContent = r[1].toFixed(4);
      return { rect: rect, lab: lab, w: w };
    });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 140, '+136.8%', '', { 'font-size': 36, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 172, 'Causal Forest に比べて', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX, 236, 'Qini', '', { 'font-size': 16, fill: C.muted });
    t2(p4, PX, 262, '0.2804 → 0.4375', '', { 'font-size': 18, fill: C.ink, 'font-weight': 600 });
    t2(p4, PX, 310, '上位 10% のアップリフト', '', { 'font-size': 16, fill: C.muted });
    t2(p4, PX, 336, '0.1345 → 0.2572', '', { 'font-size': 18, fill: C.ink, 'font-weight': 600 });
    t2(g4, 940, 520, '論文の表 2 の値（arXiv v1）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    el('text', { x: 480, y: 120, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV · 2026';
    el('text', { x: 480, y: 178, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'CUPA: Direct Uplift Learning with LLM Counterfactual';
    el('text', { x: 480, y: 220, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Profiles for Advertiser Rebate Allocation';
    t2(g5, 480, 266, 'LLM の反実仮想プロファイルでアップリフトを直接学習する、広告主へのリベート配分', '', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 318, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Ke Chen · Kai Wang · Boning Xu · Yi Mao · Xin Zhu';
    el('text', { x: 480, y: 344, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Jie He · Zhangang Lin · Ching Law · Xiaosong Han';
    el('text', { x: 480, y: 396, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2612.16098';
    t2(g5, 480, 456, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    // scene 1
    S.b1.forEach(function (b, i) {
      var h = b.h * seg(t, 0.6 + i * 0.5, 1.8 + i * 0.5);
      b.rect.setAttribute('y', BASE - h); b.rect.setAttribute('height', h);
      b.wk.setAttribute('opacity', seg(t, 3.6, 4.4));
    });
    S.br1.setAttribute('opacity', seg(t, 2.4, 3.2));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5));
    // scene 2
    S.b2.forEach(function (b, i) {
      var h = b.h * seg(t, 8.6 + i * 0.8, 9.8 + i * 0.8);
      b.rect.setAttribute('y', BASE - h); b.rect.setAttribute('height', h);
    });
    S.p2.setAttribute('opacity', seg(t, 11.4, 12.2));
    // scene 3
    S.rows3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.6 + i * 0.9, 17.3 + i * 0.9)); });
    S.q3.setAttribute('opacity', seg(t, 18.8, 19.5));
    S.c3.setAttribute('opacity', seg(t, 20.2, 20.9));
    S.r3.setAttribute('opacity', seg(t, 21.4, 22.1));
    S.p3.setAttribute('opacity', seg(t, 19.4, 20.2));
    // scene 4
    S.bars4.forEach(function (b, i) {
      var f = seg(t, 24.6 + i * 0.6, 25.6 + i * 0.6);
      b.rect.setAttribute('width', b.w * f);
      b.lab.setAttribute('opacity', seg(t, 25.4 + i * 0.6, 25.9 + i * 0.6));
    });
    S.p4.setAttribute('opacity', seg(t, 28.2, 29));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
