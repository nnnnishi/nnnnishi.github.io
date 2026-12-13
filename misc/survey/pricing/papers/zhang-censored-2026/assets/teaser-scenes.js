// =====================================================================
// teaser-scenes.js — Zhang, Wang & Luo, Optimal Nonparametric Dynamic
// Pricing with Censored Demand and Adversarial Inventory (arXiv:2609.32949).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 displays exact
// environment counts reported in Sec. 4 & Appendices E–F (46/48 wins).
// Scene 5 summarises Theorems 3.1, 3.2, and C.1 with the title card.
// Colours: orange = restrictive C20CB assumptions, censoring loss,
//                   separate-bin Double-Grid-UCB O~(PDT^{3/4});
//          blue   = nonparametric monotone model, Threshold-UCB
//                   cross-inventory sharing, minimax optimal O~(PDT^{2/3}).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '在庫が外生的に変わり欠品で需要が打ち切られる市場では、<span class="A">既存の線形・加法雑音モデル</span>は当てはまらない。', en: '' },
    { ja: '価格と在庫を独立に格子分割する <span class="A">Double-Grid-UCB</span> は在庫間の情報を共有できず、<span class="A">Õ(PDT<sup>3/4</sup>)</span> にとどまる。', en: '' },
    { ja: '<span class="B">Threshold-UCB</span> は在庫未満の全閾値で需要分布の推定を同時に更新し、<span class="B">在庫水準間で観測を共有する</span>。', en: '' },
    { ja: '48 の合成環境（4 需要曲線 × 6 在庫過程 × 2 雑音モデル）のうち、<span class="B">46 環境で Threshold-UCB が最小の平均期末 regret</span> を得た。', en: '' },
    { ja: '上界 <span class="B">Õ(PDT<sup>2/3</sup>)</span> と下界 <span class="B">Ω(T<sup>2/3</sup>)</span> を証明し、ノンパラメトリック検閲需要・敵対的在庫下のミニマックス最適レートを確立した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 635;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 16) + '">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: Censored demand & adversarial inventory =====
    var g1 = S.g[0];
    var ox1 = 92, oy1 = 420;
    el('line', { x1: ox1, y1: oy1, x2: 575, y2: oy1, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox1, y1: oy1, x2: ox1, y2: 112, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox1 - 8, 102, '数量', { 'font-size': 15, fill: C.muted });
    T(g1, 575, oy1 + 28, '販売期 ' + m('t'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });

    // 5 periods with varying inventory gamma_t and demand Y_t(p_t)
    var periods = [
      { x: 130, dem: 225, inv: 150, lab: 't=1' },
      { x: 215, dem: 170, inv: 230, lab: 't=2' },
      { x: 300, dem: 255, inv: 115, lab: 't=3' },
      { x: 385, dem: 195, inv: 185, lab: 't=4' },
      { x: 470, dem: 245, inv: 145, lab: 't=5' }
    ];
    S.s1Bars = [];
    periods.forEach(function (d) {
      var saleH = Math.min(d.dem, d.inv);
      var lostH = Math.max(0, d.dem - d.inv);
      // Observed sales bar (blue-soft)
      var rSale = el('rect', { x: d.x, y: oy1, width: 54, height: 0, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g1);
      // Censored unmet demand (orange hatched/dashed outline)
      var rLost = el('rect', { x: d.x, y: oy1 - saleH, width: 54, height: 0, rx: 4, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8, 'stroke-dasharray': '5 3' }, g1);
      // Inventory cap line
      var lInv = el('line', { x1: d.x - 8, y1: oy1 - d.inv, x2: d.x + 62, y2: oy1 - d.inv, stroke: C.a, 'stroke-width': 3 }, g1);
      T(g1, d.x + 27, oy1 + 24, d.lab, { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      S.s1Bars.push({ rSale: rSale, rLost: rLost, lInv: lInv, saleH: saleH, lostH: lostH, inv: d.inv });
    });

    var leg1 = at(2.0, el('g', {}, g1));
    el('line', { x1: 120, y1: 126, x2: 148, y2: 126, stroke: C.a, 'stroke-width': 3 }, leg1);
    T(leg1, 156, 131, '在庫 ' + sub('γ', 't') + '（外生・適応的）', { 'font-size': 14, 'font-weight': 650, fill: C.a });
    el('rect', { x: 356, y: 116, width: 16, height: 16, rx: 3, fill: '#FCEBDF', stroke: C.a, 'stroke-dasharray': '4 2' }, leg1);
    T(leg1, 380, 130, '欠品で非観測の需要', { 'font-size': 14, fill: C.a });

    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 145, '検閲需要と敵対的在庫', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 184, '観測は ' + sub('X', 't') + ' = min{' + sub('Y', 't') + '(' + sub('p', 't') + '), ' + sub('γ', 't') + '}', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 232, '既存 C20CB（Xu+ 2026）の制約', { 'font-size': 15.5, 'font-weight': 700, fill: C.a });
    T(p1, PX, 266, '・線形需要 ' + m('a') + ' − ' + m('bp') + ' + ' + sub('N', 't'), { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 294, '・価格独立な有界加法雑音', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 322, '・最高価格で非検閲となる在庫条件', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX, 368, '非線形需要や価格依存雑音には', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 392, '直接適用できない', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Double-Grid-UCB bottleneck =====
    var g2 = S.g[1];
    var gx2 = 96, gy2 = 132, cw = 82, ch = 56;
    T(g2, gx2 + 230, 114, '在庫ビン ℓ = 1 … J（幅 Δ = D / J）', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, gx2 - 14, gy2 + 120, '価格格子', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, gx2 - 14, gy2 + 142, sub('p', 'm'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    S.s2Cells = [];
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 5; c++) {
        var rx = gx2 + c * (cw + 8);
        var ry = gy2 + r * (ch + 8);
        var rect = el('rect', { x: rx, y: ry, width: cw, height: ch, rx: 7, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.5 }, g2);
        var txt = T(g2, rx + cw / 2, ry + 34, '(m=' + (r + 1) + ', ℓ=' + (c + 1) + ')', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
        S.s2Cells.push({ rect: rect, txt: txt, r: r, c: c });
      }
    }
    var g2Note = at(10.5, el('g', {}, g2));
    T(g2Note, gx2 + 225, 424, '1 回の観測で更新されるのは 1 マス（オレンジ）のみ', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(g2Note, gx2 + 225, 452, '同じ価格の別在庫ビンの情報が再利用されない', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 145, 'Double-Grid-UCB（Theorem 3.1）', { 'font-size': 16.5, 'font-weight': 700, fill: C.a });
    T(p2, PX, 208, 'Õ(PDT' + sup('3/4', 24) + ')', { 'font-size': 44, 'font-weight': 700, fill: C.a });
    T(p2, PX, 258, '在庫ビン数 ' + m('J') + ' を細かくすると', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 284, '丸め誤差 ' + m('PDT/J') + ' は減るが', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 310, '推定誤差が √' + m('J') + ' 倍に増える', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p2, PX, 362, 'また Kaplan–Meier 推定量は', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 386, '適応的検閲で i.i.d. 前提が崩れ', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 410, '古典的な信頼保証が使えない', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, 'オーダーは Theorem 3.1、格子図は模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Threshold-UCB cross-inventory sharing =====
    var g3 = S.g[2];
    var ox3 = 86, oy3 = 415, gw3 = 480, gh3 = 260;
    el('line', { x1: ox3, y1: oy3, x2: ox3 + gw3 + 16, y2: oy3, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ox3, y1: oy3, x2: ox3, y2: oy3 - gh3 - 15, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ox3 - 8, oy3 - gh3 - 22, '生存確率 ' + sub('S', 'p') + '(' + m('u') + ')', { 'font-size': 15, fill: C.muted });
    T(g3, ox3 + gw3 + 16, oy3 + 50, '閾値 ' + sub('u', 'j') + ' = ' + m('j') + 'Δ', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });

    // 10 survival bars representing S_p(u_{j-1})
    var surv = [0.96, 0.92, 0.85, 0.76, 0.65, 0.52, 0.39, 0.27, 0.16, 0.08];
    var bw3 = gw3 / surv.length;
    S.s3Bars = [];
    surv.forEach(function (sv, idx) {
      var h = sv * gh3;
      var bx = ox3 + idx * bw3 + 3;
      var rect = el('rect', { x: bx, y: oy3 - h, width: bw3 - 6, height: h, rx: 4, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, g3);
      var tag = T(g3, bx + (bw3 - 6) / 2, oy3 + 22, 'u' + idx, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
      S.s3Bars.push({ rect: rect, tag: tag, idx: idx, uNorm: idx / surv.length });
    });

    // Sweeping inventory line gamma_t
    S.s3Line = el('line', { x1: ox3 + 100, y1: oy3 - gh3 - 10, x2: ox3 + 100, y2: oy3 + 6, stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '6 4' }, g3);
    S.s3GLabel = el('text', { x: ox3 + 100, y: oy3 - gh3 - 18, 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' }, g3);
    S.s3GLabel.textContent = '在庫 γₜ';

    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 145, 'Threshold-UCB（Algorithm 1）', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    T(p3, PX, 186, sub('u', 'j−1') + ' ＜ ' + sub('γ', 't') + ' となる全閾値で', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 214, '1{' + sub('X', 't') + ' ≤ ' + sub('u', 'j−1') + '} = 1{' + sub('Y', 't') + ' ≤ ' + sub('u', 'j−1') + '}', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    T(p3, PX, 256, '・異なる在庫の観測を共通カウントに集約', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 284, '・採用条件は需要実現前に確定し', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 308, '　Hoeffding 信頼帯が成立', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 344, '・和の ' + m('J') + ' と幅 Δ = ' + m('D/J') + ' が相殺', { 'font-size': 14.5, 'font-weight': 650, fill: C.b });
    S.s3Count = el('text', { x: PX, y: 404, 'font-size': 22, 'font-weight': 700, fill: C.b }, g3);
    T(g3, 940, 520, '模式図（論文 3.2 節の共有更新）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: 48 environments exact win grid (46 / 48) =====
    var g4 = S.g[3];
    T(g4, 88, 126, '48 合成環境の結果（T = 10,000、各 30 検証経路）', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });

    // 2 blocks: Additive (4 rows x 6 cols = 24), Multiplicative (4 rows x 6 cols = 24)
    var invLabels = ['1-U', '1-G', '2-U', '2-G', '3-U', '3-G'];
    var demLabels = ['需要 A', '需要 B', '需要 C', '需要 D'];
    S.s4Tiles = [];

    function buildSuite(title, topY, isMult) {
      T(g4, 88, topY - 12, title, { 'font-size': 14.5, 'font-weight': 700, fill: C.ink });
      invLabels.forEach(function (il, c) {
        T(g4, 180 + c * 66 + 26, topY + 8, il, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
      });
      demLabels.forEach(function (dl, r) {
        var ry = topY + 20 + r * 30;
        T(g4, 166, ry + 17, dl, { 'font-size': 13, fill: C.ink, 'text-anchor': 'end' });
        invLabels.forEach(function (il, c) {
          var isC20 = (!isMult && r === 0 && (c === 0 || c === 1));
          var rx = 180 + c * 66;
          var rect = el('rect', {
            x: rx, y: ry, width: 52, height: 23, rx: 5,
            fill: isC20 ? C.a : C.b, opacity: 0
          }, g4);
          var lbl = el('text', {
            x: rx + 26, y: ry + 16, 'font-size': 11.5, 'font-weight': 700,
            fill: '#FFFFFF', 'text-anchor': 'middle', opacity: 0
          }, g4);
          lbl.textContent = isC20 ? 'C20CB' : 'Th-UCB';
          S.s4Tiles.push({ rect: rect, lbl: lbl, idx: S.s4Tiles.length });
        });
      });
    }
    buildSuite('加法雑音（Add）：22 / 24 環境で最小', 166, false);
    buildSuite('乗法雑音（Mult）：24 / 24 環境で最小', 344, true);

    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 152, '最小平均期末 regret', { 'font-size': 16.5, 'font-weight': 700, fill: C.b });
    T(p4, PX, 224, '46 / 48', { 'font-size': 58, 'font-weight': 700, fill: C.b });
    T(p4, PX, 270, '環境で Threshold-UCB が最小', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    T(p4, PX, 316, '例外は C20CB の全仮定を満たす', { 'font-size': 14.5, fill: C.a });
    T(p4, PX, 342, 'A-1-U-Add と A-1-G-Add の 2 環境のみ', { 'font-size': 14.5, 'font-weight': 650, fill: C.a });
    T(p4, PX, 388, '仮定外の在庫・非線形・乗法雑音では', { 'font-size': 14.5, fill: C.ink });
    T(p4, PX, 414, '全 46 環境で他手法を上回る', { 'font-size': 14.5, fill: C.ink });
    T(g4, 940, 520, '出典：論文 4 節・付録 E・付録 F.3 の記載集計', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + Title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    // Three theoretical summary boxes on top
    var boxes = [
      { x: 76,  t: 'Double-Grid-UCB', v: 'Õ(PDT' + sup('3/4', 15) + ')', sub: 'Theorem 3.1（在庫ビン独立）', col: C.a, bg: '#FCEBDF' },
      { x: 356, t: 'Threshold-UCB',   v: 'Õ(PDT' + sup('2/3', 15) + ')', sub: 'Theorem 3.2（閾値共有）',     col: C.b, bg: C.bsoft },
      { x: 636, t: 'ミニマックス下界', v: 'Ω(T' + sup('2/3', 15) + ')',   sub: 'Theorem C.1（P = D = 1）',    col: C.ink, bg: C.panel }
    ];
    boxes.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 182, b.v, { 'font-size': 25, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 212, b.sub, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });

    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'arXiv 2026 · arXiv:2609.32949', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 344, 'Optimal Nonparametric Dynamic Pricing with Censored Demand', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 376, 'and Adversarial Inventory', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 420, 'Mengxiao Zhang (University of Iowa) · Yingfei Wang (University of Washington) · Haipeng Luo (USC)', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 456, 'https://arxiv.org/abs/2609.32949', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    return S;
  }

  function render(S, t) {
    // Scene cross-fades
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }

    // Staggered item reveals
    items.forEach(function (it) {
      it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3));
    });

    // Scene 1: grow sales & censored bars
    var oy1 = 420;
    S.s1Bars.forEach(function (b, idx) {
      var k = seg(t, 0.5 + idx * 0.35, 1.4 + idx * 0.35);
      var sh = b.saleH * k;
      b.rSale.setAttribute('y', (oy1 - sh).toFixed(1));
      b.rSale.setAttribute('height', sh.toFixed(1));
      var kl = seg(t, 2.2 + idx * 0.25, 3.0 + idx * 0.25);
      var lh = b.lostH * kl;
      b.rLost.setAttribute('y', (oy1 - b.saleH - lh).toFixed(1));
      b.rLost.setAttribute('height', lh.toFixed(1));
      b.lInv.setAttribute('opacity', seg(t, 1.2 + idx * 0.25, 1.8 + idx * 0.25).toFixed(3));
    });

    // Scene 2: highlight single active cell (r=1, c=3) cycling slightly then settling
    var k2 = seg(t, 9.0, 14.5);
    var activeIdx = k2 < 0.35 ? 6 : (k2 < 0.7 ? 13 : 8);
    S.s2Cells.forEach(function (cell, idx) {
      var isAct = (idx === activeIdx && t >= 8.5);
      cell.rect.setAttribute('fill', isAct ? C.a : '#F8FAFC');
      cell.rect.setAttribute('stroke', isAct ? C.a : C.hair);
      cell.txt.setAttribute('opacity', isAct ? '1' : '0.7');
      var tnodes = cell.txt.querySelectorAll('text');
      for (var n = 0; n < tnodes.length; n++) {
        tnodes[n].setAttribute('fill', isAct ? '#FFFFFF' : C.muted);
        tnodes[n].setAttribute('font-weight', isAct ? '700' : '400');
      }
    });

    // Scene 3: sweep gamma_t across survival bars
    var ox3 = 86, gw3 = 480;
    var sweep = 0.25 + 0.57 * seg(t, 16.8, 22.2);
    var gx = ox3 + sweep * gw3;
    S.s3Line.setAttribute('x1', gx.toFixed(1));
    S.s3Line.setAttribute('x2', gx.toFixed(1));
    S.s3GLabel.setAttribute('x', gx.toFixed(1));
    var cnt = 0;
    S.s3Bars.forEach(function (b) {
      var on = b.uNorm < sweep - 0.001;
      if (on) cnt++;
      b.rect.setAttribute('fill', on ? C.b : C.panel);
      b.rect.setAttribute('stroke', on ? C.b : C.hair);
    });
    S.s3Count.textContent = '同時更新：' + cnt + ' / 10 閾値';

    // Scene 4: reveal 48 tiles in order
    S.s4Tiles.forEach(function (tile) {
      var tStart = 24.4 + tile.idx * 0.095;
      var op4 = seg(t, tStart, tStart + 0.35);
      tile.rect.setAttribute('opacity', op4.toFixed(3));
      tile.lbl.setAttribute('opacity', op4.toFixed(3));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 30.5
  });
})();
