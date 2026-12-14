// =====================================================================
// teaser-scenes.js — Zou, Li & Zheng, Pricing Today, Shaping Tomorrow:
// Contextual Dynamic Pricing in Purchase-Driven Evolving Systems (arXiv:2611.00719).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 shows the terminal regrets of
// Table 1 (T = 48,000, 200 replications). Scene 5 is the summary and title card.
// Colours: orange = myopic / state-blind pricing, the ignored future cost of a purchase;
//          blue   = SHAPE, the purchase shadow and the common price map.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '今日の購買が業務の負荷を増やし、<span class="A">明日の顧客の評価額を下げる</span>。状態の遷移も評価額も未知である。', en: '' },
    { ja: '購買の将来への影響（<span class="B">購買のシャドー</span>）を足すと、最適な価格は<span class="A">近視眼的な価格</span>より高くなる。', en: '' },
    { ja: 'シャドーを足して尺度で割ると、どの状態でも<span class="B">同じ1本の価格の写像</span>になり、価値を更新しても学習の履歴を使い続けられる。', en: '' },
    { ja: '4段階の負荷の系で、SHAPE の regret は<span class="A">状態を見る近視眼的な価格</span>より <span class="B">41.25%</span> 小さかった。', en: '' },
    { ja: 'アフィンの評価額では regret の時間の指数 <span class="B">(2β−1)/(4β−3)</span> が下界と一致する。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

  // a deterministic state path: purchases push the band up, non-purchases let it recover
  var PATH = [1, 2, 2, 3, 4, 3, 3, 4, 3, 2, 3, 2];
  var BUY  = [1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0];

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: workload bands and purchase-driven path =====
    var g1 = S.g[0];
    var ox = 90, oy = 420, bandH = 64, stepW = 38;
    var bandFill = ['#F2F4F7', '#EEF0F3', '#FBE3D4', '#F7CFB8'];
    for (var b = 0; b < 4; b++) {
      el('rect', { x: ox, y: oy - (b + 1) * bandH, width: 12 * stepW + 20, height: bandH, fill: bandFill[b], stroke: '#FFFFFF' }, g1);
      T(g1, ox - 10, oy - b * bandH - 26, '負荷 ' + (b + 1), { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    }
    T(g1, ox, oy - 4 * bandH - 14, '系の状態（業務の負荷の段階）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.s1Pts = PATH.map(function (s, i) {
      var cx = ox + 20 + i * stepW, cy = oy - (s - 0.5) * bandH;
      var c = el('circle', { cx: cx, cy: cy, r: 9, fill: BUY[i] ? C.a : '#FFFFFF', stroke: BUY[i] ? C.a : C.muted, 'stroke-width': 2, opacity: 0 }, g1);
      return { c: c, x: cx, y: cy };
    });
    S.s1Line = el('polyline', { points: '', fill: 'none', stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, g1);
    var leg = at(1.0, el('g', {}, g1));
    el('circle', { cx: ox + 10, cy: oy + 30, r: 8, fill: C.a }, leg);
    T(leg, ox + 26, oy + 35, '購買（負荷が増えやすい）', { 'font-size': 14, fill: C.a });
    el('circle', { cx: ox + 250, cy: oy + 30, r: 8, fill: '#FFFFFF', stroke: C.muted, 'stroke-width': 2 }, leg);
    T(leg, ox + 266, oy + 35, '購買なし（回復しやすい）', { 'font-size': 14, fill: C.muted });
    var p1 = at(4.0, el('g', {}, g1));
    T(p1, PX, 150, '負荷が高いと', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 186, '納期が延び、評価額の平均が下がる', { 'font-size': 15, fill: C.a });
    T(p1, PX, 236, sub('V', 't') + ' = ' + m('m') + '*(' + sub('X', 't') + ', ' + sub('S', 't') + ') + ' + sub('σ', sub('S', 't')) + sub('ξ', 't'), { 'font-size': 17, fill: C.ink });
    T(p1, PX, 286, '未知：平均 ' + m('m') + '*、尺度 ' + sub('σ', 's') + '、', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 310, '雑音の分布、遷移 ' + sub('P', '0') + ', ' + sub('P', '1'), { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: shadow-adjusted revenue curve =====
    var g2 = S.g[1];
    var ox2 = 80, oy2 = 430, w2 = 460, h2 = 260;
    el('line', { x1: ox2, y1: oy2, x2: ox2 + w2, y2: oy2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox2, y1: oy2, x2: ox2, y2: oy2 - h2 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox2 + w2, oy2 + 28, '価格 ' + m('p'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    function D(p) { return 1 / (1 + Math.exp((p - 4) / 0.8)); }
    function curve(shift) {
      var pts = [], best = -1e9, bp = 0;
      for (var p = 0; p <= 8.0001; p += 0.1) {
        var v = (p + shift) * D(p);
        if (v > best) { best = v; bp = p; }
        pts.push([p, v]);
      }
      return { pts: pts, bp: bp, best: best };
    }
    var myo = curve(0), sh = curve(-1.4);
    function X(p) { return ox2 + p / 8 * w2; }
    function Y(v) { return oy2 - (v + 1.5) / 5.0 * h2; }
    function path(c) { return c.pts.map(function (q, i) { return (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); }).join(' '); }
    el('line', { x1: ox2, y1: Y(0), x2: ox2 + w2, y2: Y(0), stroke: C.hair, 'stroke-width': 1 }, g2);
    S.s2Myo = el('path', { d: path(myo), fill: 'none', stroke: C.a, 'stroke-width': 2.6, 'stroke-dasharray': '1000', 'stroke-dashoffset': 1000 }, g2);
    S.s2Sh = el('path', { d: path(sh), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '1000', 'stroke-dashoffset': 1000 }, g2);
    var mk1 = at(10.4, el('g', {}, g2));
    el('line', { x1: X(myo.bp), y1: Y(myo.best) - 8, x2: X(myo.bp), y2: oy2, stroke: C.a, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, mk1);
    T(mk1, X(myo.bp) - 6, Y(myo.best) - 14, '近視眼的', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });
    T(mk1, X(myo.bp) + 50, Y(myo.best) - 40, m('p') + '·' + sub('D', 's') + '(' + m('p') + ')', { 'font-size': 14, fill: C.a });
    var mk2 = at(12.4, el('g', {}, g2));
    el('line', { x1: X(sh.bp), y1: Y(sh.best) - 8, x2: X(sh.bp), y2: oy2, stroke: C.b, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, mk2);
    T(mk2, X(sh.bp) + 6, Y(sh.best) - 14, 'シャドーつき', { 'font-size': 14, 'font-weight': 700, fill: C.b });
    T(mk2, X(sh.bp) + 40, Y(sh.best) + 70, '(' + m('p') + ' + ' + sub('b', 's') + ')·' + sub('D', 's') + '(' + m('p') + ')', { 'font-size': 14, fill: C.b });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '購買のシャドー ' + sub('b', 's'), { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p2, PX, 186, '購買のあとと購買しなかったあとの', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 210, '将来の価値の差', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 258, '負荷が増えるなら ' + sub('b', 's') + ' < 0 で、', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 282, '最適な価格は上がる', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(p2, PX, 330, '遷移の行列は推定せず、', { 'font-size': 14.5, fill: C.muted });
    T(p2, PX, 354, '観測した次の状態の価値を比べる', { 'font-size': 14.5, fill: C.muted });
    T(g2, 940, 520, '模式図（曲線は解説者による例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: common price map =====
    var g3 = S.g[2];
    var stCol = ['#F2F4F7', '#EEF0F3', '#FBE3D4', '#F7CFB8'];
    S.s3Cards = [0, 1, 2, 3].map(function (k) {
      var g = el('g', {}, g3);
      el('rect', { x: 0, y: 0, width: 120, height: 46, rx: 8, fill: stCol[k], stroke: C.muted, 'stroke-width': 1.2 }, g);
      T(g, 60, 29, '状態 ' + (k + 1) + ' の問題', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    var mapG = at(19.2, el('g', {}, g3));
    el('rect', { x: 250, y: 300, width: 300, height: 120, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, mapG);
    T(mapG, 400, 336, '1本の価格の写像 ψ(' + m('z') + ')', { 'font-size': 17, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(mapG, 400, 366, m('z') + ' = (' + m('m') + '* + ' + sub('b', 's') + ') / ' + sub('σ', 's'), { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(mapG, 400, 396, 'どの状態の観測も同じビンに貯まる', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });
    // block timeline
    S.s3Blocks = [];
    var bw = [40, 60, 90, 130];
    var bx0 = 80;
    bw.forEach(function (w, k) {
      var r = el('rect', { x: bx0, y: 456, width: w, height: 22, rx: 4, fill: C.panel, stroke: C.b, 'stroke-width': 1.2, opacity: 0 }, g3);
      S.s3Blocks.push(r);
      bx0 += w + 6;
    });
    S.s3Hist = el('rect', { x: 80, y: 486, width: 0, height: 8, rx: 3, fill: C.b }, g3);
    var bl = at(21.0, el('g', {}, g3));
    T(bl, 470, 472, 'ブロックごとに価値とシャドーを更新', { 'font-size': 13, fill: C.ink });
    T(bl, 470, 496, '学習の履歴（青）は捨てない', { 'font-size': 13, 'font-weight': 700, fill: C.b });
    var p3 = at(18.0, el('g', {}, g3));
    T(p3, PX + 20, 150, 'SHAPE の構造', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX + 20, 190, '・較正：平均と尺度を推定して固定', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX + 20, 218, '・写像：格子探索＋凸バンディット', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX + 20, 246, '・価値：同じ記録から更新', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX + 20, 300, '価値を更新するたびに', { 'font-size': 14.5, fill: C.a });
    T(p3, PX + 20, 324, '探索をやり直す必要がない', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(g3, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Table 1 regrets =====
    var g4 = S.g[3];
    T(g4, 80, 126, '終端の平均 regret（T = 48,000、200 回）', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });
    var rows = [
      { lab: 'SHAPE', v: 4480.74, c: C.b },
      { lab: '動的なプラグイン', v: 5259.21, c: C.gray },
      { lab: '状態を見る近視眼的', v: 7627.40, c: C.a },
      { lab: '状態を見ない ORBIT', v: 13450.05, c: C.gray }
    ];
    S.s4Bars = rows.map(function (r, i) {
      var y = 160 + i * 66;
      T(g4, 80, y + 27, r.lab, { 'font-size': 14.5, fill: C.ink });
      var rect = el('rect', { x: 250, y: y + 6, width: 0, height: 32, rx: 6, fill: r.c }, g4);
      var val = el('text', { x: 260, y: y + 28, 'font-size': 14, 'font-weight': 700, fill: C.ink }, g4);
      val.textContent = r.v.toLocaleString('en-US', { minimumFractionDigits: 2 });
      return { rect: rect, val: val, w: r.v / 13450.05 * 420 };
    });
    var p4 = at(28.0, el('g', {}, g4));
    T(p4, 80, 452, '最も負荷の高い段階にいた割合：SHAPE 16.22%、近視眼的 27.44%', { 'font-size': 14.5, fill: C.ink });
    var p4b = at(26.5, el('g', {}, g4));
    T(p4b, PX + 110, 186, '−41.25%', { 'font-size': 44, 'font-weight': 700, fill: C.b });
    T(p4b, PX + 110, 214, '近視眼的な価格に対して', { 'font-size': 14, fill: C.muted });
    T(p4b, PX + 110, 274, '−14.80%', { 'font-size': 30, 'font-weight': 700, fill: C.b });
    T(p4b, PX + 110, 300, 'プラグインに対して', { 'font-size': 14, fill: C.muted });
    T(g4, 940, 520, '出典：論文 Table 1・6.2 節', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: summary + title =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var bx = [
      { x: 76, t: '鍵', v: '購買のシャドー', s: '将来の価値を価格に足す', col: C.b, bg: C.bsoft },
      { x: 356, t: 'アフィンの評価額', v: 'Θ̃(T^α)', s: 'α = (2β−1)/(4β−3)（Cor. 2・Thm 2）', col: C.b, bg: C.bsoft },
      { x: 636, t: '数値実験', v: '−41.25%', s: '近視眼的な価格に対する regret', col: C.b, bg: C.bsoft }
    ];
    bx.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 182, b.v, { 'font-size': 23, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 212, b.s, { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'arXiv 2026 · arXiv:2611.00719', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 342, 'Pricing Today, Shaping Tomorrow: Contextual Dynamic Pricing', { 'font-size': 23, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 374, 'in Purchase-Driven Evolving Systems', { 'font-size': 23, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 416, 'Jinjiang Zou · Yang Li · Zemin Zheng (University of Science and Technology of China)', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 452, 'https://arxiv.org/abs/2611.00719', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    return S;
  }

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3)); });

    // Scene 1: walk the state path
    var shown = Math.floor(seg(t, 0.6, 6.4) * PATH.length + 0.0001);
    var pts = [];
    S.s1Pts.forEach(function (p, k) {
      var on = k < shown;
      p.c.setAttribute('opacity', on ? '1' : '0');
      if (on) pts.push(p.x + ',' + p.y);
    });
    S.s1Line.setAttribute('points', pts.join(' '));

    // Scene 2: draw curves
    S.s2Myo.setAttribute('stroke-dashoffset', (1000 * (1 - seg(t, 8.6, 10.4))).toFixed(1));
    S.s2Sh.setAttribute('stroke-dashoffset', (1000 * (1 - seg(t, 11.0, 12.8))).toFixed(1));

    // Scene 3: four state cards collapse into one map
    var k3 = seg(t, 17.4, 19.2);
    S.s3Cards.forEach(function (g, k) {
      var x0 = 80 + k * 135, y0 = 150;
      var x1 = 340, y1 = 337 - 23;
      var x = x0 + (x1 - x0) * k3, y = y0 + (y1 - y0) * k3;
      g.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')');
      g.setAttribute('opacity', (1 - seg(t, 18.8, 19.4)).toFixed(3));
    });
    S.s3Blocks.forEach(function (r, k) { r.setAttribute('opacity', seg(t, 20.4 + k * 0.6, 20.9 + k * 0.6).toFixed(3)); });
    S.s3Hist.setAttribute('width', (338 * seg(t, 20.4, 23.0)).toFixed(1));

    // Scene 4: bars
    S.s4Bars.forEach(function (b, k) {
      var w = b.w * seg(t, 24.6 + k * 0.4, 25.6 + k * 0.4);
      b.rect.setAttribute('width', w.toFixed(1));
      b.val.setAttribute('x', (258 + w).toFixed(1));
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
