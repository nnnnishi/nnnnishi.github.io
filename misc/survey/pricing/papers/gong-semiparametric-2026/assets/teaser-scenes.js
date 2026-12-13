// =====================================================================
// teaser-scenes.js — X. Gong, Z. Zhang, Z. Miao, J. Zhang,
// Minimax-Optimal Semiparametric Contextual Dynamic Pricing with Multimodal Revenue
// (arXiv:2608.03142v1, 2026), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: multimodal revenue; localising around one provisional optimum misses a mode (模式図, toy curve).
// Scene 2: assumptions of the smooth semiparametric pricing results (Table 1 of the paper).
// Scene 3: layered global elimination keeps both modes until they are separated (模式図, toy values).
// Scene 4: regret exponent (b+1)/(2b+1) vs smoothness b, matching lower bound; Fan et al. (2026)
//          exponent under strong unimodality (formulas of Theorem 5.4 / 5.6 and Table 1).
// Scene 5: takeaway badges + title card.
// Colours: orange = existing smooth methods / strong unimodality / i.i.d. contexts / local search;
//          blue   = the proposed pilot-corrected LDP policy.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '収益が多峰だと、<span class="A">暫定の最適点のまわりだけを探す方法</span>は離れた高い山を見落とす。', en: '' },
    { ja: '滑らかさを生かす既存の結果は<span class="A">強単峰性や i.i.d. の特徴量</span>を仮定していた。', en: '' },
    { ja: '<span class="B">価格の範囲全体の候補を層ごとに比べ</span>、統計的に劣ると分かった候補だけを削る。', en: '' },
    { ja: 'regret の指数 (β+1)/(2β+1) は特徴量が一定で購買が二値の場合の下界と一致する。', en: '' },
    { ja: '強単峰性も i.i.d. の特徴量も仮定せずに、滑らかさに応じたミニマックス最適な regret を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 670;
  function sup(s) { return '<tspan baseline-shift="super" font-size="70%">' + s + '</tspan>'; }
  function op(node, v) { node.setAttribute('opacity', v.toFixed(3)); }

  // ---------- toy revenue curve (scenes 1 and 3) ----------
  function lg(z) { return 1 / (1 + Math.exp(-z)); }
  function rev(p) {
    return 0.6 * Math.exp(-Math.pow((p - 0.24) / 0.1, 2)) + 0.75 * lg((p - 0.56) / 0.018) * lg((0.8 - p) / 0.018) + 0.04;
  }
  var R = { x0: 90, x1: 590, yBot: 430, yTop: 150, rMax: 0.9 };
  function rx(p) { return R.x0 + p * (R.x1 - R.x0); }
  function ry(r) { return R.yBot - r / R.rMax * (R.yBot - R.yTop); }
  function revPath(a, b) {
    var d = '';
    for (var i = 0; i <= 120; i++) {
      var p = a + (b - a) * i / 120;
      d += (i ? 'L' : 'M') + rx(p).toFixed(1) + ' ' + ry(rev(p)).toFixed(1);
    }
    return d;
  }

  // ---------- scene 3: layered elimination (toy) ----------
  var CAND = [];
  for (var c = 0; c < 12; c++) CAND.push(0.06 + c * 0.08);
  var RAD = [0.2, 0.1, 0.05, 0.025];
  var LT = [16.4, 18.2, 20.0, 21.8];            // start of layer 1..4
  var RMAXC = Math.max.apply(null, CAND.map(rev));
  var GONE = CAND.map(function (p) {           // first layer change at which the candidate is separated
    for (var k = 1; k < 4; k++) if (rev(p) < RMAXC - 2 * RAD[k - 1]) return LT[k];
    return null;
  });
  var PICK = 0;
  CAND.forEach(function (p, j) { if (rev(p) > rev(CAND[PICK])) PICK = j; });
  function radAt(t) {
    var r = RAD[0];
    for (var k = 1; k < 4; k++) r -= (RAD[k - 1] - RAD[k]) * seg(t, LT[k] - 0.5, LT[k]);
    return r;
  }

  // ---------- scene 4: exponent vs beta ----------
  var E = { x0: 100, x1: 560, yBot: 420, yTop: 140 };
  function ex(b) { return E.x0 + (b - 1) / 5 * (E.x1 - E.x0); }
  function ey(e) { return E.yBot - (e - 0.5) / 0.2 * (E.yBot - E.yTop); }
  function ours(b) { return (b + 1) / (2 * b + 1); }
  function fan(b) { return Math.max((2 * b - 1) / (4 * b - 3), 0.5); }
  function fnPath(f, a, b) {
    var d = '';
    for (var i = 0; i <= 100; i++) { var x = a + (b - a) * i / 100; d += (i ? 'L' : 'M') + ex(x).toFixed(1) + ' ' + ey(f(x)).toFixed(1); }
    return d;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: multimodal revenue, local search misses a mode (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '多峰な収益と、暫定の最適点のまわりだけを探す方法', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: R.x0, y1: R.yBot, x2: R.x1 + 10, y2: R.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    el('line', { x1: R.x0, y1: R.yBot, x2: R.x0, y2: R.yTop - 12, stroke: C.ink, 'stroke-width': 1.4 }, g1);
    t2(g1, R.x1, R.yBot + 30, '価格 p', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g1, R.x0 + 8, R.yTop - 18, '収益 Rev(x, p)', '', { 'font-size': 14.5, fill: C.muted });
    S.s1win = el('rect', { x: rx(0.1), y: ry(0.75), width: rx(0.38) - rx(0.1), height: ry(0) - ry(0.75), rx: 10, fill: '#FCEBDF', 'fill-opacity': 0.6, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g1);
    S.s1left = el('path', { d: revPath(0, 0.4), fill: 'none', stroke: C.a, 'stroke-width': 3.2 }, g1);
    S.s1right = el('path', { d: revPath(0.4, 1), fill: 'none', stroke: C.gray, 'stroke-width': 3, 'stroke-dasharray': '6 5' }, g1);
    S.s1opt = el('g', {}, g1);
    el('circle', { cx: rx(0.24), cy: ry(rev(0.24)), r: 7, fill: C.a }, S.s1opt);
    t2(S.s1opt, rx(0.24), ry(rev(0.24)) - 18, '暫定の最適点', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    S.s1miss = el('g', {}, g1);
    t2(S.s1miss, rx(0.675), ry(0.75) - 22, '見落とした山（平らな最適領域）', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(g1, rx(0.24), R.yBot + 30, '探す範囲', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 144, '強単峰性があれば', '', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 180, '最大点は1つで、そこから', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 206, '離れると距離の2乗で収益が', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 232, '減る。推定した最適点の', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 258, 'まわりを探せば足りる。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 310, 'なければ', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 346, '離れた山や平らな最適領域', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 372, 'が残るので、価格の範囲', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 398, '全体で候補を比べ続ける', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 424, '必要がある。', '', { 'font-size': 15.5, fill: C.ink });
    t2(g1, 940, 518, '模式図（論文 1 節・Remark 3.6、曲線は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: assumptions of existing results (Table 1) =====
    var g2 = S.g[1];
    t2(g2, 60, 82, '滑らかな半パラメトリック価格の結果と仮定（論文 Table 1）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var cols = [{ x: 290, h: '特徴量' }, { x: 400, h: '滑らかさ' }, { x: 510, h: '収益の形' }];
    cols.forEach(function (c2) { t2(g2, c2.x, 122, c2.h, '', { 'font-size': 14.5, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' }); });
    el('line', { x1: 60, x2: 570, y1: 134, y2: 134, stroke: C.ink, 'stroke-width': 1.4 }, g2);
    var rows = [
      { n: 'Tullii et al. (2024)', v: [['任意', 0], ['β = 1', 1], ['一般', 0]] },
      { n: 'Gong et al. (2025)', v: [['i.i.d.', 1], ['β = 1', 1], ['一般', 0]] },
      { n: 'Wang & Chen (2025)', v: [['i.i.d.', 1], ['β = 2', 0], ['強単峰', 1]] },
      { n: 'Han et al. (2026)', v: [['i.i.d.', 1], ['β ≥ 2', 0], ['強単峰', 1]] },
      { n: 'Fan et al. (2026)', v: [['任意', 0], ['β ≥ 2', 0], ['強単峰', 1]] },
      { n: '本論文', v: [['任意', 2], ['β ≥ 1', 2], ['一般', 2]], me: true }
    ];
    S.s2rows = rows.map(function (r, i) {
      var y = 168 + i * 50, g = el('g', {}, g2);
      if (r.me) el('rect', { x: 56, y: y - 24, width: 518, height: 42, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g);
      t2(g, 70, y + 2, r.n, '', { 'font-size': 15, 'font-weight': 700, fill: r.me ? C.b : C.ink });
      r.v.forEach(function (v, k) {
        var col = v[1] === 1 ? C.a : v[1] === 2 ? C.b : C.ink;
        if (v[1] === 1) el('rect', { x: cols[k].x - 42, y: y - 17, width: 84, height: 26, rx: 13, fill: '#FCEBDF' }, g);
        t2(g, cols[k].x, y + 2, v[0], '', { 'font-size': 15, 'font-weight': v[1] ? 700 : 400, fill: col, 'text-anchor': 'middle' });
      });
      return g;
    });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 144, '橙は本論文が外した制約', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.a });
    t2(p2, PX, 184, 'β ≥ 2 の結果はどれも', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 210, '強単峰性を仮定する。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 246, '観測はどれも購買の', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 272, '有無（二値）だけ。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p2, PX, 324, '本論文は有界な購買量で', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p2, PX, 350, '任意の特徴量・一般の β・', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p2, PX, 376, '形の制約のない収益を扱う。', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(g2, 940, 518, '論文 Table 1（regret の列は場面 4）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: layered global elimination (schematic, toy values) =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '価格の範囲全体の候補を、層ごとに比べて削る', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('line', { x1: R.x0, y1: R.yBot, x2: R.x1 + 10, y2: R.yBot, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    t2(g3, R.x0 + 8, R.yTop - 18, '収益の信頼区間', '', { 'font-size': 14.5, fill: C.muted });
    t2(g3, R.x1, R.yBot + 30, '候補価格 p̂_t(w)', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    el('path', { d: revPath(0, 1), fill: 'none', stroke: C.gray, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, g3);
    S.s3c = CAND.map(function (p, j) {
      var x = rx(p), g = el('g', {}, g3);
      var iv = el('rect', { x: x - 10, y: 0, width: 20, height: 0, rx: 4, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g);
      el('circle', { cx: x, cy: ry(rev(p)), r: 4.5, fill: C.b }, g);
      return { g: g, iv: iv, p: p, j: j };
    });
    S.s3thr = el('g', {}, g3);
    S.s3thrLine = el('line', { x1: R.x0, x2: R.x1, y1: 0, y2: 0, stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, S.s3thr);
    S.s3thrLab = t2(S.s3thr, R.x0 + 4, 0, '最大の UCB − BD·2' + sup('1−s'), '', { 'font-size': 13.5, fill: C.ink });
    S.s3layers = [1, 2, 3, 4].map(function (s) {
      return t2(g3, R.x1, 118, s < 4 ? '層 s = ' + s : '最後の層：UCB 最大の価格を出す', '', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    });
    S.s3pick = t2(g3, rx(CAND[PICK]), 0, '▼', '', { 'font-size': 18, fill: C.b, 'text-anchor': 'middle' });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 144, '層 s での判定', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 182, '幅が BD·2' + sup('−s') + ' を超える候補', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 208, 'があれば、それを出す。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 244, 'なければ UCB が最大値より', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 270, 'BD·2' + sup('1−s') + ' 以上低い候補を', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 296, '削り、次の層へ進む。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 344, '左の山も、劣ると分かる', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p3, PX, 370, 'まで残る。需要の推定は', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p3, PX, 396, 'パイロット補正つきの局所', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(p3, PX, 422, '多項式のリッジ回帰。', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    t2(g3, 940, 518, '模式図（論文 4.3 節・アルゴリズム 2、値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: exponent vs beta =====
    var g4 = S.g[3];
    t2(g4, 60, 82, 'regret の T の指数と滑らかさ β（定数と対数因子は省略）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    [0.5, 0.55, 0.6, 0.65, 0.7].forEach(function (e) {
      el('line', { x1: E.x0, x2: E.x1, y1: ey(e), y2: ey(e), stroke: e === 0.5 ? C.ink : '#E5E9F0', 'stroke-width': e === 0.5 ? 1.4 : 1 }, g4);
      t2(g4, E.x0 - 10, ey(e) + 5, e.toFixed(2), '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    });
    [1, 2, 3, 4, 5, 6].forEach(function (b) {
      t2(g4, ex(b), E.yBot + 24, String(b), '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    t2(g4, E.x1, E.yBot + 50, '滑らかさ β', '', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    S.s4ours = el('path', { d: fnPath(ours, 1, 6), fill: 'none', stroke: C.b, 'stroke-width': 3.4 }, g4);
    var len = 1400;
    S.s4ours.setAttribute('stroke-dasharray', len + ' ' + len);
    S.s4len = len;
    S.s4oursLab = t2(g4, ex(3.6), ey(ours(3.6)) - 14, '本論文の上界 (β+1)/(2β+1)', '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    S.s4lb = el('g', {}, g4);
    [1, 2, 3, 4, 5, 6].forEach(function (b) {
      var x = ex(b), y = ey(ours(b));
      el('path', { d: 'M' + x + ' ' + (y - 8) + 'L' + (x + 8) + ' ' + y + 'L' + x + ' ' + (y + 8) + 'L' + (x - 8) + ' ' + y + 'Z', fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, S.s4lb);
    });
    t2(S.s4lb, ex(1) + 14, ey(ours(1)) + 5, '下界（Theorem 5.6）', '', { 'font-size': 14, 'font-weight': 700, fill: C.ink });
    S.s4fan = el('g', {}, g4);
    el('path', { d: fnPath(fan, 2, 6), fill: 'none', stroke: C.a, 'stroke-width': 2.6, 'stroke-dasharray': '7 5' }, S.s4fan);
    t2(S.s4fan, ex(3.3), ey(0.512), 'Fan et al. (2026)（強単峰を仮定）', '', { 'font-size': 14, 'font-weight': 700, fill: C.a });
    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 120, width: 270, height: 178, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 150, '本論文の指数', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 182, 'β = 1 で 2/3', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 212, 'β = 2 で 3/5', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 242, 'β = 3 で 4/7', '', { 'font-size': 17, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 276, 'β が大きいと 1/2 に近づく', '', { 'font-size': 14.5, fill: C.ink });
    el('rect', { x: PX, y: 314, width: 270, height: 112, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 344, '上界と下界の指数が一致', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    t2(p4, PX + 16, 372, '強単峰性があれば β > 2 で', '', { 'font-size': 14.5, fill: C.a });
    t2(p4, PX + 16, 396, 'より速い指数が得られる', '', { 'font-size': 14.5, fill: C.a });
    t2(p4, PX + 16, 418, '（Remark 5.9）', '', { 'font-size': 14, fill: C.muted });
    t2(g4, 940, 518, '論文の Theorem 5.4・5.6 と Table 1 の式から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 60, title: 'Õ(T' + sup('(β+1)/(2β+1)') + ') が下界と一致', desc: '特徴量が一定で購買が二値の部分クラスでも同じ指数の下界が成り立つ（Theorem 5.4・5.6）。' },
      { y: 144, title: '強単峰性も i.i.d. の特徴量も仮定しない', desc: '収益は多峰で、最適な価格の範囲が平らでもよい。購買量は有界な値でよい（3 節）。' },
      { y: 228, title: 'パイロットの誤差を2次に下げる', desc: '1次の項を係数に吸収して凸なリッジ回帰にし、非凸な同時推定を避ける（4.2 節）。' }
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
    t2(S.s5card, 88, 360, 'Preprint · 2026 · arXiv 2608.03142', '', { 'font-size': 14, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 396, 'Minimax-Optimal Semiparametric Contextual Dynamic', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 422, 'Pricing with Multimodal Revenue', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Xueping Gong, Zhuoluo Zhang, Zhaowei Miao, Jiheng Zhang（Xiamen University, HKUST）', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'https://arxiv.org/abs/2608.03142', '', { 'font-size': 14, fill: '#94A3B8' });

    return S;
  }

  function render(S, t) {
    var a = [
      seg(t, 0.0, 0.5) * (1 - seg(t, 7.6, 8.0)),
      seg(t, 8.0, 8.5) * (1 - seg(t, 15.6, 16.0)),
      seg(t, 16.0, 16.5) * (1 - seg(t, 23.6, 24.0)),
      seg(t, 24.0, 24.5) * (1 - seg(t, 31.6, 32.0)),
      seg(t, 32.0, 32.5) * (1 - seg(t, 39.6, 40.0))
    ];
    a.forEach(function (v, i) {
      S.g[i].setAttribute('opacity', v.toFixed(3));
      S.g[i].style.display = v > 0.002 ? '' : 'none';
    });

    // Scene 1
    if (a[0] > 0.002) {
      op(S.s1win, seg(t, 0.6, 1.2));
      op(S.s1opt, seg(t, 1.2, 1.8));
      var k = seg(t, 3.6, 4.6);
      S.s1right.setAttribute('stroke', H.mix('#CBD2DC', '#16202E', k));
      S.s1right.setAttribute('stroke-dasharray', k > 0.5 ? '' : '6 5');
      op(S.s1miss, seg(t, 4.4, 5.0));
      op(S.p1, seg(t, 1.6, 2.4));
    }

    // Scene 2
    if (a[1] > 0.002) {
      S.s2rows.forEach(function (g, i) { op(g, seg(t, 8.5 + i * 0.6, 9.0 + i * 0.6)); });
      op(S.p2, seg(t, 12.0, 12.8));
    }

    // Scene 3
    if (a[2] > 0.002) {
      var rad = radAt(t);
      var maxU = 0;
      S.s3c.forEach(function (c3) { var g = GONE[c3.j]; if (g === null || t < g) maxU = Math.max(maxU, rev(c3.p) + rad); });
      S.s3c.forEach(function (c3) {
        var r0 = rev(c3.p), yT = ry(Math.min(r0 + rad, 0.9)), yB = ry(Math.max(r0 - rad, 0));
        c3.iv.setAttribute('y', yT.toFixed(1));
        c3.iv.setAttribute('height', (yB - yT).toFixed(1));
        var g = GONE[c3.j], dead = g === null ? 0 : seg(t, g - 0.3, g + 0.3);
        op(c3.g, seg(t, 16.3 + c3.j * 0.06, 16.8 + c3.j * 0.06) * (1 - 0.8 * dead));
      });
      var yThr = ry(maxU - 2 * rad);
      S.s3thrLine.setAttribute('y1', yThr.toFixed(1)); S.s3thrLine.setAttribute('y2', yThr.toFixed(1));
      S.s3thrLab.querySelectorAll('text').forEach(function (n) { n.setAttribute('y', (yThr + 20).toFixed(1)); });
      op(S.s3thr, seg(t, 17.0, 17.6) * (1 - seg(t, 21.6, 22.0)));
      S.s3layers.forEach(function (n, i) {
        var on = seg(t, LT[i] - 0.3, LT[i]) * (i < 3 ? 1 - seg(t, LT[i + 1] - 0.3, LT[i + 1]) : 1);
        op(n, on);
      });
      op(S.s3pick, seg(t, 22.2, 22.7));
      S.s3pick.querySelectorAll('text').forEach(function (n) { n.setAttribute('y', (ry(rev(CAND[PICK]) + rad) - 10).toFixed(1)); });
      op(S.p3, seg(t, 17.2, 18.0));
    }

    // Scene 4
    if (a[3] > 0.002) {
      var pr = seg(t, 24.5, 27.0);
      S.s4ours.setAttribute('stroke-dashoffset', (S.s4len * (1 - pr)).toFixed(1));
      op(S.s4oursLab, seg(t, 26.6, 27.2));
      op(S.s4lb, seg(t, 27.4, 28.2));
      op(S.s4fan, seg(t, 28.6, 29.4));
      op(S.p4, seg(t, 25.4, 26.2));
    }

    // Scene 5
    if (a[4] > 0.002) {
      S.s5b.forEach(function (bg, i) { op(bg, seg(t, 32.4 + i * 0.6, 33.0 + i * 0.6)); });
      op(S.s5card, seg(t, 34.4, 35.2));
    }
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
