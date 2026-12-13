// =====================================================================
// teaser-scenes.js — H. Hosseini, D. Zhang,
// Bandit Learning in Matching Markets: Utilitarian and Rawlsian Perspectives
// (arXiv:2412.00301, 2024), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Agent-proposing DA in the paper's Example 1 — agents get their 1st choice, arms their last.
// Scene 2: The four stable matchings of Example 1 — sum (utilitarian) and minimum (Rawlsian) welfare.
//          Values computed by the explainer from the utilities printed in Example 1.
// Scene 3: Epoch ETC — round-robin exploration, matching from estimates, commit for 2^l rounds (模式図).
// Scene 4: Example 2 — estimates with the correct ranking still pick the wrong utilitarian matching;
//          Lemma 2's tolerance min{δ/(4N), Δ/2}.
// Scene 5: Regret bounds (Theorems 1-2, Remarks 1, 3) + title card.
// Colours: orange = one-sided optimisation (DA), wrong choice;
//          blue   = welfarist objectives for both sides (utilitarian / maximin) and the epoch ETC.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: 'DA で片側が提案すると、<span class="A">提案した側は最良の相手を得るが、受ける側は最悪の相手</span>になる。', en: '' },
    { ja: '論文の4対4の例では、<span class="B">効用の総和が最大の安定マッチングと、最小の効用が最大の安定マッチング</span>が、片側最適とも互いとも異なる。', en: '' },
    { ja: '選好は分からないので、<span class="B">総当たりの探索、推定値でのマッチングの計算、2ˡ ラウンドの確定</span>をエポックごとに繰り返す。', en: '' },
    { ja: '順位を正しく推定しても功利主義の最適は取り違えうるので、<span class="B">誤差を δ/(4N) と Δ/2 の小さいほう未満</span>に抑える必要がある。', en: '' },
    { ja: '両側の厚生を目的にしても、後悔は功利主義で Õ(N² log T)、ロールズ主義で Õ(N log T) に抑えられる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;
  var GRAY = '#94A3B8';
  function sup(s) { return '<tspan baseline-shift="super" font-size="12">' + s + '</tspan>'; }
  function sub(s) { return '<tspan baseline-shift="sub" font-size="12">' + s + '</tspan>'; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: agent-proposing DA in Example 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 74, '論文の Example 1：エージェント 4 人とアーム 4 本', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 92, width: 540, height: 400, rx: 14, fill: '#F8F9FB', stroke: C.hair }, g1);
    t2(g1, 170, 128, 'エージェント', '', { 'font-size': 16, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    t2(g1, 490, 128, 'アーム', '', { 'font-size': 16, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    var ys = [180, 260, 340, 420];
    S.s1edges = el('g', {}, g1);
    ys.forEach(function (y) {
      el('line', { x1: 192, y1: y, x2: 468, y2: y, stroke: C.a, 'stroke-width': 3 }, S.s1edges);
    });
    ys.forEach(function (y, i) {
      el('circle', { cx: 170, cy: y, r: 22, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.8 }, g1);
      el('circle', { cx: 490, cy: y, r: 22, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.8 }, g1);
      t2(g1, 170, y + 6, 'a' + sub(i + 1), '', { 'font-size': 17, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      t2(g1, 490, y + 6, 'b' + sub(i + 1), '', { 'font-size': 17, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.s1lab = el('g', {}, g1);
    ys.forEach(function (y) {
      t2(S.s1lab, 110, y + 6, '1位', '', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
      t2(S.s1lab, 550, y + 6, '最下位', '', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    });
    t2(S.s1lab, 330, 470, 'エージェントが提案する DA の結果', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 150, 'エージェント最適', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 192, 'エージェント：全員が効用 3.5', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 220, 'アーム：全員が効用 0.5', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 270, '片側に最適な安定マッチングは、', '', { 'font-size': 16, fill: C.muted });
    t2(p1, PX, 298, 'もう片側には必ず最悪になる', '', { 'font-size': 16, fill: C.muted });
    t2(p1, PX, 326, '（McVitie & Wilson 1971）。', '', { 'font-size': 16, fill: C.muted });
    t2(g1, 940, 518, '論文 Example 1 の値', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: four stable matchings, sum and min =====
    var g2 = S.g[1];
    t2(g2, 60, 74, 'Example 1 の 4 つの安定マッチング', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows = [
      { name: 'エージェント最適', sum: 16.0, min: 0.5, hs: false, hm: false },
      { name: 'ロールズ主義の最適', sum: 17.0, min: 1.7, hs: false, hm: true },
      { name: '功利主義の最適', sum: 18.0, min: 1.5, hs: true, hm: false },
      { name: 'アーム最適', sum: 16.0, min: 0.5, hs: false, hm: false }
    ];
    t2(g2, 260, 118, '効用の総和', '', { 'font-size': 15, 'font-weight': 700, fill: C.muted });
    t2(g2, 470, 118, '最小の効用', '', { 'font-size': 15, 'font-weight': 700, fill: C.muted });
    S.s2bars = [];
    rows.forEach(function (r, i) {
      var y = 150 + i * 82;
      t2(g2, 248, y + 22, r.name, '', { 'font-size': 15, 'font-weight': 650, fill: (r.hs || r.hm) ? C.b : (i === 0 ? C.a : C.ink), 'text-anchor': 'end' });
      var ws = (r.sum - 14) / 4 * 140;   // axis from 14 to 18 (truncated)
      var wm = r.min / 2 * 130;
      var bs = el('rect', { x: 260, y: y + 6, width: 0, height: 24, rx: 3, fill: r.hs ? C.b : GRAY }, g2);
      var ls = t2(g2, 260 + ws + 8, y + 24, r.sum.toFixed(1), '', { 'font-size': 15, 'font-weight': 700, fill: r.hs ? C.b : C.ink });
      var bm = el('rect', { x: 470, y: y + 6, width: 0, height: 24, rx: 3, fill: r.hm ? C.b : GRAY }, g2);
      var lm = t2(g2, 470 + wm + 8, y + 24, r.min.toFixed(1), '', { 'font-size': 15, 'font-weight': 700, fill: r.hm ? C.b : C.ink });
      S.s2bars.push({ bs: bs, ws: ws, ls: ls, bm: bm, wm: wm, lm: lm, i: i });
    });
    t2(g2, 260, 488, '総和の軸は 14 から', '', { 'font-size': 13.5, fill: C.muted });
    t2(g2, 470, 488, '最小値の軸は 0 から', '', { 'font-size': 13.5, fill: C.muted });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 150, '両側の厚生で選ぶ', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 192, '功利主義：総和を最大化', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 220, '→ 18.0 のマッチング', '', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    t2(p2, PX, 262, 'ロールズ主義：最小値を最大化', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 290, '→ 1.7 のマッチング', '', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    t2(p2, PX, 340, 'どちらも安定マッチングの', '', { 'font-size': 16, fill: C.muted });
    t2(p2, PX, 368, '中から選ぶ。', '', { 'font-size': 16, fill: C.muted });
    t2(g2, 940, 518, '論文 Example 1 の効用から解説者が計算', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: epoch ETC timeline (schematic) =====
    var g3 = S.g[2];
    t2(g3, 60, 74, 'エポック ETC の時間配分（N = 4 の模式図）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var EX = [4, 8, 8, 12], U = 6.5, CU = 13;
    S.s3rows = [];
    for (var l = 1; l <= 4; l++) {
      var y3 = 110 + (l - 1) * 78;
      t2(g3, 60, y3 + 26, 'エポック ' + l, '', { 'font-size': 15, 'font-weight': 650, fill: C.muted });
      var ew = EX[l - 1] * U, cw = Math.pow(2, l) * CU;
      var ex = el('rect', { x: 160, y: y3 + 8, width: 0, height: 28, rx: 4, fill: '#CBD2DC' }, g3);
      var dm = el('path', { d: 'M' + (160 + ew + 6) + ',' + (y3 + 22) + ' l9,-9 l9,9 l-9,9 z', fill: C.ink, opacity: 0 }, g3);
      var cm = el('rect', { x: 160 + ew + 30, y: y3 + 8, width: 0, height: 28, rx: 4, fill: C.b }, g3);
      S.s3rows.push({ ex: ex, ew: ew, dm: dm, cm: cm, cw: cw, l: l });
    }
    var lg3 = S.s3lg = el('g', {}, g3);
    el('rect', { x: 160, y: 436, width: 22, height: 16, rx: 3, fill: '#CBD2DC' }, lg3);
    t2(lg3, 190, 450, '探索（総当たり）', '', { 'font-size': 14.5, fill: C.ink });
    el('path', { d: 'M318,444 l8,-8 l8,8 l-8,8 z', fill: C.ink }, lg3);
    t2(lg3, 342, 450, 'マッチングの計算', '', { 'font-size': 14.5, fill: C.ink });
    el('rect', { x: 470, y: 436, width: 22, height: 16, rx: 3, fill: C.b }, lg3);
    t2(lg3, 500, 450, '確定', '', { 'font-size': 14.5, fill: C.ink });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, '1 エポックの 3 段階', '', { 'font-size': 19, 'font-weight': 700, fill: C.ink });
    t2(p3, PX, 182, '① 衝突しない総当たりで', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX + 24, 208, 'N⌈log₂(l+1)⌉ ラウンド探索', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 246, '② 推定値で安定マッチングを', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX + 24, 272, '計算する', '', { 'font-size': 16, fill: C.ink });
    t2(p3, PX, 310, '③ そのマッチングを', '', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    t2(p3, PX + 24, 336, '2ˡ ラウンド続ける', '', { 'font-size': 16, fill: C.b, 'font-weight': 650 });
    t2(p3, PX, 384, '探索は log の程度、', '', { 'font-size': 16, fill: C.muted });
    t2(p3, PX, 412, '確定は倍々で長くなる。', '', { 'font-size': 16, fill: C.muted });
    t2(g3, 940, 518, '模式図（論文 Algorithm 2・4）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Example 2 =====
    var g4 = S.g[3];
    t2(g4, 60, 74, '論文の Example 2：2 人と 2 本の市場', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    t2(g4, 60, 112, '推定値の順位は真の順位と同じ', '', { 'font-size': 15, fill: C.muted });
    var groups4 = [
      { y: 150, name: 'a₁b₁, a₂b₂（真の最適）', col: C.b, tv: 4.0, ev: 3.8 },
      { y: 290, name: 'a₁b₂, a₂b₁', col: C.a, tv: 3.3, ev: 4.61 }
    ];
    S.s4b = [];
    groups4.forEach(function (gr, gi) {
      t2(g4, 60, gr.y + 4, gr.name, '', { 'font-size': 16, 'font-weight': 700, fill: gr.col });
      [['真の効用での総和', gr.tv, gi === 0], ['推定値での総和', gr.ev, gi === 1]].forEach(function (b, k) {
        var y = gr.y + 22 + k * 46;
        t2(g4, 60, y + 22, b[0], '', { 'font-size': 14.5, fill: C.ink });
        var w = b[1] / 5 * 300;
        var r = el('rect', { x: 210, y: y + 4, width: 0, height: 26, rx: 3, fill: b[2] ? gr.col : GRAY }, g4);
        var lb = t2(g4, 210 + w + 8, y + 23, b[1].toFixed(b[1] === 4.61 ? 2 : 1), '', { 'font-size': 15, 'font-weight': 700, fill: b[2] ? gr.col : C.ink });
        S.s4b.push({ r: r, w: w, lb: lb, n: gi * 2 + k });
      });
    });
    S.s4note = t2(g4, 60, 486, '推定値で総和が最大の組を選ぶと、真の総和の小さい側を取り違える', '', { 'font-size': 14.5, fill: C.a, 'font-weight': 650 });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 150, '許される誤差（Lemma 2）', '', { 'font-size': 19, 'font-weight': 700, fill: C.ink });
    t2(p4, PX, 192, 'δ：最適と次点の', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX + 24, 218, '総和の差', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX, 256, 'Δ：同じ側の中での', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX + 24, 282, '最小の選好の差', '', { 'font-size': 16, fill: C.ink });
    el('rect', { x: PX - 8, y: 310, width: 270, height: 92, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 10, 344, 'すべての誤差が', '', { 'font-size': 16, fill: C.ink });
    t2(p4, PX + 10, 376, 'min{δ/(4N), Δ/2} 未満', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p4, PX, 436, 'なら最適と一致する。', '', { 'font-size': 16, fill: C.ink });
    t2(g4, 940, 518, '総和は論文 Example 2 の値から解説者が計算', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: bounds + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 70, title: '功利主義：後悔 O(N' + sup('2') + ' log T loglog T)', desc: '効用の総和が最大の安定マッチングを学ぶ（Theorem 1・Remark 1、T が十分大きいとき）' },
      { y: 156, title: 'ロールズ主義：後悔 O(N log T loglog T)', desc: '最小の効用が最大の安定マッチングを学ぶ（Theorem 2・Remark 3、T が十分大きいとき）' },
      { y: 242, title: '実験：N = 5, 10, 15 の合成の市場', desc: '無作為に作った 200 の選好で、どちらの後悔も探索が進むと 0 に近づく（論文 Figure 1）' }
    ];
    S.s5b = badges.map(function (b, i) {
      var bg = el('g', {}, g5);
      var col = i < 2 ? C.b : C.ink;
      el('rect', { x: 60, y: b.y, width: 840, height: 72, rx: 12, fill: i < 2 ? '#E7EEFC' : '#F2F4F7', stroke: col, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 30, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: col });
      t2(bg, 82, b.y + 56, b.desc, '', { 'font-size': 15, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 334, width: 840, height: 164, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 368, 'arXiv:2412.00301 · 2024', '', { 'font-size': 14.5, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 404, 'Bandit Learning in Matching Markets:', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 432, 'Utilitarian and Rawlsian Perspectives', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 462, 'Hadi Hosseini, Duohan Zhang', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 486, 'https://arxiv.org/abs/2412.00301', '', { 'font-size': 14, fill: '#94A3B8' });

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
      S.s1edges.setAttribute('opacity', seg(t, 1.0, 2.0).toFixed(3));
      S.s1lab.setAttribute('opacity', seg(t, 2.2, 3.0).toFixed(3));
      S.p1.setAttribute('opacity', seg(t, 3.2, 4.0).toFixed(3));
    }

    if (a2 > 0.002) {
      S.s2bars.forEach(function (b) {
        var st = 8.8 + b.i * 0.7;
        var k = seg(t, st, st + 0.7);
        b.bs.setAttribute('width', (b.ws * k).toFixed(1));
        b.bm.setAttribute('width', (b.wm * k).toFixed(1));
        b.ls.setAttribute('opacity', seg(t, st + 0.5, st + 0.9).toFixed(3));
        b.lm.setAttribute('opacity', seg(t, st + 0.5, st + 0.9).toFixed(3));
      });
      S.p2.setAttribute('opacity', seg(t, 11.8, 12.6).toFixed(3));
    }

    if (a3 > 0.002) {
      S.s3rows.forEach(function (r) {
        var st = 16.6 + (r.l - 1) * 1.4;
        r.ex.setAttribute('width', (r.ew * seg(t, st, st + 0.5)).toFixed(1));
        r.dm.setAttribute('opacity', seg(t, st + 0.5, st + 0.7).toFixed(3));
        r.cm.setAttribute('width', (r.cw * seg(t, st + 0.7, st + 1.3)).toFixed(1));
      });
      S.s3lg.setAttribute('opacity', seg(t, 16.6, 17.2).toFixed(3));
      S.p3.setAttribute('opacity', seg(t, 17.4, 18.2).toFixed(3));
    }

    if (a4 > 0.002) {
      S.s4b.forEach(function (b) {
        var st = 24.6 + b.n * 0.6;
        b.r.setAttribute('width', (b.w * seg(t, st, st + 0.6)).toFixed(1));
        b.lb.setAttribute('opacity', seg(t, st + 0.4, st + 0.8).toFixed(3));
      });
      S.s4note.setAttribute('opacity', seg(t, 27.4, 28.2).toFixed(3));
      S.p4.setAttribute('opacity', seg(t, 28.4, 29.4).toFixed(3));
    }

    if (a5 > 0.002) {
      S.s5b.forEach(function (bg, i) { bg.setAttribute('opacity', seg(t, 33.4 + i * 0.6, 34.0 + i * 0.6).toFixed(3)); });
      S.s5card.setAttribute('opacity', seg(t, 35.4, 36.2).toFixed(3));
    }
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 36
  });
})();
