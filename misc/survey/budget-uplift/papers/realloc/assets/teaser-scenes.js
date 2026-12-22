// =====================================================================
// teaser-scenes.js — Liu et al. (arXiv 2026, ReAlloc), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1 is a schematic: global PTO search on the 3-channel simplex jumps outside the logged support.
// Scene 2 uses the exact support-violation rates printed in Table 4 (routine traffic, arXiv v1).
// Scene 3 is a schematic of ReAlloc's support-aware local steps (gains are illustrative, not data).
// Scene 4 uses the exact deployable-uplift values in Table 1 and the A/B effects in Table 5 (arXiv v1).
// Colours: orange = PTO / global search / recommendations outside the support;
//          blue   = ReAlloc and its local reallocation inside the support.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '反応曲面を当ててから最適化する <span class="A">PTO</span> は単体全体から最大点を探すので、ログのない領域での外挿の誤差に引き寄せられる。', en: '' },
    { ja: 'タオバオの通常のトラフィックでは、比較手法の推薦の <span class="A">57.5〜69.6%</span> が過去のデータの支持の外に出ていた。', en: '' },
    { ja: '<span class="B">ReAlloc</span> は 2 チャネル間で予算を移す一歩を候補にし、支持の薄い方向に罰則をかけ、利得がしきい値を超えるあいだだけ進む。', en: '' },
    { ja: '合成実験の Hard の設定で展開可能な利得は <span class="B">ReAlloc 0.71</span>、支持制約つきの S-NN 0.62、<span class="A">大域の PTO 0.01</span> だった。', en: '' },
    { ja: '固定予算の配分を単体上の局所の再配分として学び、データのある範囲の中だけで動かす。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 660;   // right-hand explanation column
  var ASOFT = '#FCEBDF';

  function txt(g, x, y, s, a) { var e = el('text', Object.assign({ x: x, y: y }, a || {}), g); e.innerHTML = s; return e; }
  function T(g, x, y, s, a) { return t2(g, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function SUB(c) { return '<tspan font-size="70%" baseline-shift="sub">' + c + '</tspan>'; }

  // simplex geometry (3 channels): vertices ad (top), coupon (bottom-left), rebate (bottom-right)
  var V = { a: [330, 100], c: [90, 480], r: [570, 480] };
  var SUP = { cx: 306, cy: 330, rx: 84, ry: 54 };
  function inSup(x, y) { var dx = (x - SUP.cx) / SUP.rx, dy = (y - SUP.cy) / SUP.ry; return dx * dx + dy * dy <= 1; }
  var P0 = [290, 322];
  var DIRS = [['c', 'r'], ['r', 'c'], ['c', 'a'], ['a', 'c'], ['r', 'a'], ['a', 'r']];
  var DELTA = 0.1;
  function step(p, d) { var k = V[d[0]], l = V[d[1]]; return [p[0] + DELTA * (l[0] - k[0]), p[1] + DELTA * (l[1] - k[1])]; }

  function simplex(g, withLabels) {
    el('polygon', { points: [V.a, V.c, V.r].map(function (v) { return v.join(','); }).join(' '), fill: C.panel, stroke: C.ink, 'stroke-width': 1.6 }, g);
    if (withLabels) {
      T(g, V.a[0], V.a[1] - 14, '広告', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      T(g, V.c[0], V.c[1] + 26, 'クーポン', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      T(g, V.r[0], V.r[1] + 26, 'リベート', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    }
    el('ellipse', { cx: SUP.cx, cy: SUP.cy, rx: SUP.rx, ry: SUP.ry, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }, g);
  }
  function dots(g, seed) {
    var R = H.rng(seed), out = [];
    while (out.length < 26) {
      var x = SUP.cx + (R() * 2 - 1) * SUP.rx * 0.95, y = SUP.cy + (R() * 2 - 1) * SUP.ry * 0.95;
      if (inSup(x, y)) out.push(el('circle', { cx: x, cy: y, r: 3.6, fill: C.muted }, g));
    }
    return out;
  }
  function markers(svg) {
    var defs = el('defs', {}, svg);
    [['tA', C.a], ['tB', C.b], ['tG', '#8A94A6'], ['tK', C.ink]].forEach(function (p) {
      var mk = el('marker', { id: p[0], viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs);
      el('path', { d: 'M0,0 L10,5 L0,10 z', fill: p[1] }, mk);
    });
  }

  function build(svg) {
    var S = {};
    markers(svg);
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: global PTO jumps outside the support (schematic) =====
    var g1 = S.g[0];
    T(g1, 48, 50, '3 チャネルの配分の単体（模式図）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    simplex(g1, true);
    S.dots1 = dots(g1, 7);
    T(g1, 306, 408, 'ログの配分が集まる範囲', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    el('circle', { cx: P0[0], cy: P0[1], r: 6.5, fill: C.ink }, g1);
    var TGT = [540, 462];
    S.pto1 = el('line', { x1: P0[0], y1: P0[1], x2: P0[0], y2: P0[1], stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '9 6', 'marker-end': 'url(#tA)' }, g1);
    S.tgt1 = el('g', {}, g1);
    el('line', { x1: TGT[0] - 10, y1: TGT[1] - 10, x2: TGT[0] + 10, y2: TGT[1] + 10, stroke: C.a, 'stroke-width': 3.2 }, S.tgt1);
    el('line', { x1: TGT[0] + 10, y1: TGT[1] - 10, x2: TGT[0] - 10, y2: TGT[1] + 10, stroke: C.a, 'stroke-width': 3.2 }, S.tgt1);
    T(S.tgt1, 556, 446, 'データのない角', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    S.TGT = TGT;
    var p1 = S.p1 = el('g', {}, g1);
    T(p1, PX, 120, '予測してから最適化する（PTO）', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    T(p1, PX, 160, '1. ログで反応曲面の予測モデルを作る', { 'font-size': 15.5, fill: C.ink });
    T(p1, PX, 188, '2. 単体全体で予測の最大点を探す', { 'font-size': 15.5, fill: C.ink });
    T(p1, PX, 240, 'ログのない領域の予測は', { 'font-size': 15.5, fill: C.ink });
    T(p1, PX, 266, '外挿なので、その誤差が', { 'font-size': 15.5, fill: C.ink });
    T(p1, PX, 292, '大きな利得に見えてしまう。', { 'font-size': 15.5, fill: C.a, 'font-weight': 600 });
    T(p1, PX, 346, '過去の方策による交絡で、', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 370, '傾きの推定にも偏りが入る。', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 524, '模式図（チャネル名は論文の例。点は解説者が置いたもの）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: Table 4, support violation at update (routine traffic) =====
    var g2 = S.g[1];
    T(g2, 48, 50, '支持の外に出た推薦の割合（タオバオの通常のトラフィック）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    var rows = [
      ['AdditiveROI', 0.575], ['GIKS', 0.657], ['VCNet', 0.660], ['Teacher-Only', 0.663],
      ['PTO-Local', 0.675], ['ReAlloc 支持の確認なし', 0.678], ['Context-Only', 0.696], ['ReAlloc', 0.000]
    ];
    var BX = 230, BS = 520, BY = 96, BD = 50;
    [0, 0.2, 0.4, 0.6].forEach(function (v) {
      el('line', { x1: BX + v * BS, x2: BX + v * BS, y1: BY - 12, y2: BY + BD * 8 - 6, stroke: C.hair }, g2);
      el('text', { x: BX + v * BS, y: BY + BD * 8 + 14, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g2).textContent = v.toFixed(1);
    });
    S.rows2 = rows.map(function (r, i) {
      var y = BY + BD * i, ours = i === 7;
      T(g2, BX - 14, y + 20, r[0], { 'font-size': 15, 'font-weight': ours ? 650 : 500, fill: ours ? C.b : C.ink, 'text-anchor': 'end' });
      var bar = el('rect', { x: BX, y: y + 4, width: 0, height: 24, rx: 3, fill: ours ? C.b : C.a, opacity: ours ? 1 : 0.85 }, g2);
      var v = el('text', { x: BX + r[1] * BS + 10, y: y + 22, 'font-size': 15, 'font-weight': 650, fill: ours ? C.b : C.a }, g2);
      v.textContent = r[1].toFixed(3);
      return { bar: bar, v: v, w: r[1] * BS, t0: 8.8 + i * 0.45 };
    });
    T(g2, 940, 524, '論文 Table 4（arXiv v1）の数値から作図。更新率は 0.27〜0.34', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: ReAlloc local steps inside the support (schematic) =====
    var g3 = S.g[2];
    T(g3, 48, 50, '支持の中で 2 チャネル間の一歩を重ねる（模式図）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    simplex(g3, true);
    dots(g3, 7);
    var path = [P0];
    var best = [5, 0, -1];   // a->r, then c->r, then stop
    for (var i = 0; i < 2; i++) path.push(step(path[i], DIRS[best[i]]));
    S.path3 = path;
    S.cands3 = path.map(function (p, pi) {
      var g = el('g', {}, g3);
      DIRS.forEach(function (d, di) {
        var q = step(p, d), out = !inSup(q[0], q[1]);
        var isBest = di === best[pi];
        el('line', { x1: p[0], y1: p[1], x2: p[0] + (q[0] - p[0]) * 0.92, y2: p[1] + (q[1] - p[1]) * 0.92,
          stroke: isBest ? C.b : out ? C.a : '#8A94A6', 'stroke-width': isBest ? 3.4 : 2,
          'stroke-dasharray': out ? '4 3' : '', 'marker-end': 'url(#' + (isBest ? 'tB' : out ? 'tA' : 'tG') + ')' }, g);
      });
      return g;
    });
    S.trail3 = [0, 1].map(function (i) {
      return el('line', { x1: path[i][0], y1: path[i][1], x2: path[i][0], y2: path[i][1], stroke: C.b, 'stroke-width': 4.2, 'stroke-linecap': 'round' }, g3);
    });
    S.pt3 = el('circle', { cx: P0[0], cy: P0[1], r: 7, fill: C.ink }, g3);
    S.stop3 = T(g3, path[2][0] + 18, path[2][1] + 52, 'しきい値以下：動かさない', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    var p3 = S.p3 = el('g', {}, g3);
    T(p3, PX, 112, '候補の一歩を保守的な利得で比べる', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    txt(p3, PX, 150, m('Ĝ') + SUB('c') + ' = ' + '<tspan fill="' + C.b + '">' + m('s') + SUB('θ') + '(' + m('p') + SUB('c') + ') − ' + m('s') + SUB('θ') + '(' + m('p') + ')</tspan>', { 'font-size': 17, fill: C.ink });
    txt(p3, PX + 34, 180, '− ' + m('β') + m('σ') + SUB('c') + ' <tspan fill="' + C.a + '">− ' + m('λ') + SUB('s') + m('φ') + '(' + m('ω') + SUB('c') + ')</tspan>', { 'font-size': 17, fill: C.ink });
    T(p3, PX, 230, '青：生徒のポテンシャルの差', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    T(p3, PX, 256, '橙：支持の薄い方向への罰則', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    txt(p3, PX, 282, m('σ') + SUB('c') + '：予測の不確実性', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 326, '最良の候補が τmin を超えたら', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 350, '一歩進み、超えなければ止まる。', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 396, '矢印の色分けと進む向きは', { 'font-size': 14, fill: C.muted });
    T(p3, PX, 418, '解説者が置いた例', { 'font-size': 14, fill: C.muted });
    T(g3, 940, 524, '模式図（論文の Section 4.3 と Algorithm 1 から作成）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: Table 1 deployable uplift + Table 5 A/B =====
    var g4 = S.g[3];
    T(g4, 48, 50, '合成実験の展開可能な利得（論文 Table 1）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    var regs = ['Benign', 'Medium', 'Hard', 'Extreme'];
    var ser = [
      { name: 'ReAlloc', v: [0.97, 0.79, 0.71, 0.57], col: C.b },
      { name: 'S-NN（支持制約）', v: [0.93, 0.72, 0.62, 0.50], col: '#8A94A6' },
      { name: 'S-NN（大域）', v: [0.02, 0.01, 0.01, 0.00], col: C.a }
    ];
    var X0 = 96, Y0 = 440, HH = 290, GW = 132, BW = 30;
    function py(v) { return Y0 - v / 1.0 * HH; }
    [0, 0.25, 0.5, 0.75, 1.0].forEach(function (v) {
      el('line', { x1: X0, x2: X0 + GW * 4, y1: py(v), y2: py(v), stroke: C.hair }, g4);
      el('text', { x: X0 - 10, y: py(v) + 5, 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }, g4).textContent = v.toFixed(2);
    });
    S.bars4 = [];
    regs.forEach(function (r, i) {
      var gx = X0 + GW * i + 16;
      T(g4, gx + 1.5 * (BW + 6) - 3, Y0 + 26, r, { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
      ser.forEach(function (s, j) {
        var x = gx + j * (BW + 6);
        var b = el('rect', { x: x, y: Y0, width: BW, height: 0, rx: 3, fill: s.col }, g4);
        var lab = el('text', { x: x + BW / 2, y: py(s.v[i]) - 7, 'font-size': 13.5, 'font-weight': j === 0 ? 650 : 400, fill: j === 0 ? C.b : j === 2 ? C.a : C.muted, 'text-anchor': 'middle' }, g4);
        lab.textContent = s.v[i].toFixed(2).replace(/^0/, '');
        S.bars4.push({ b: b, lab: lab, h: s.v[i] * HH, t0: 24.8 + i * 0.6 + j * 0.15 });
      });
    });
    ser.forEach(function (s, j) {
      el('rect', { x: 120 + j * 150, y: 80, width: 16, height: 14, rx: 3, fill: s.col }, g4);
      T(g4, 142 + j * 150, 92, s.name, { 'font-size': 14.5, fill: C.ink });
    });
    T(g4, X0 + GW * 2, Y0 + 52, '過去の配分の重なりが狭くなる →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var p4 = S.p4 = el('g', {}, g4);
    T(p4, PX, 116, 'タオバオの A/B テスト（14 日間）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(p4, PX, 140, '対照は AdditiveROI（論文 Table 5）', { 'font-size': 14, fill: C.muted });
    T(p4, PX, 190, '+3.5%', { 'font-size': 34, 'font-weight': 650, fill: C.b });
    T(p4, PX, 218, '支払い注文', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 268, '総費用 −2.5%', { 'font-size': 19, 'font-weight': 650, fill: C.ink });
    T(p4, PX, 300, 'ROI −0.1%（p = .82）', { 'font-size': 16, fill: C.ink });
    T(p4, PX, 350, 'GMV −2.6%', { 'font-size': 19, 'font-weight': 650, fill: C.a });
    T(p4, PX, 376, '平均注文額と GMV との', { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 398, 'トレードオフがあると論文は述べる', { 'font-size': 14.5, fill: C.muted });
    T(g4, 940, 524, '論文 Table 1・Table 5（arXiv v1）の数値から作図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    el('text', { x: 480, y: 140, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'arXiv · 2026';
    el('text', { x: 480, y: 210, 'font-size': 40, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Multi-channel Uplift Policy Learning';
    T(g5, 480, 262, '複数チャネルへの予算配分を単体上のアップリフト方策として学習する', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 322, 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Changjian Liu · Tianyu Wang · Xiaoxuan Deng · Wentao Zhu · Yuwei Xu';
    el('text', { x: 480, y: 348, 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Junqi Jin · Yong Gao · Chuan Yu · Jian Xu · Bo Zheng';
    el('text', { x: 480, y: 402, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2607.28182';
    T(g5, 480, 460, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // scene 1: logged dots appear, then the PTO arrow shoots to the corner
    S.dots1.forEach(function (d, i) { d.setAttribute('opacity', seg(t, 0.6 + i * 0.05, 1.2 + i * 0.05)); });
    var k1 = seg(t, 2.6, 4.2);
    S.pto1.setAttribute('x2', 290 + (S.TGT[0] - 290) * k1);
    S.pto1.setAttribute('y2', 322 + (S.TGT[1] - 322) * k1);
    S.pto1.setAttribute('opacity', seg(t, 2.4, 2.7));
    S.tgt1.setAttribute('opacity', seg(t, 4.0, 4.6));
    S.p1.setAttribute('opacity', seg(t, 1.4, 2.2));

    // scene 2: bars grow one by one
    S.rows2.forEach(function (o) {
      var k = seg(t, o.t0, o.t0 + 0.6);
      o.bar.setAttribute('width', Math.max(o.w * k, o.w === 0 ? 3 * k : 0));
      o.v.setAttribute('opacity', seg(t, o.t0 + 0.3, o.t0 + 0.8));
    });

    // scene 3: candidates at each point, the chosen step, then stop
    var phases = [[16.6, 18.0], [18.8, 20.2], [21.0, 23.4]];
    S.cands3.forEach(function (g, i) {
      var a = phases[i][0], b = phases[i][1];
      var vis = seg(t, a, a + 0.5) * (i < 2 ? 1 - seg(t, b, b + 0.4) : 1);
      g.setAttribute('opacity', vis);
    });
    var pos = S.path3[0].slice();
    S.trail3.forEach(function (ln, i) {
      var k = seg(t, phases[i][1] - 0.4, phases[i][1] + 0.4);
      var p = S.path3[i], q = S.path3[i + 1];
      var x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
      ln.setAttribute('x2', x); ln.setAttribute('y2', y);
      if (k > 0) pos = [x, y];
    });
    S.pt3.setAttribute('cx', pos[0]); S.pt3.setAttribute('cy', pos[1]);
    S.stop3.setAttribute('opacity', seg(t, 21.6, 22.2));
    S.p3.setAttribute('opacity', seg(t, 16.6, 17.4));

    // scene 4: grouped bars grow
    S.bars4.forEach(function (o) {
      var k = seg(t, o.t0, o.t0 + 0.6);
      var h = o.h * k;
      o.b.setAttribute('height', Math.max(h, o.h > 0 ? 0 : 0));
      o.b.setAttribute('y', 440 - h);
      o.lab.setAttribute('opacity', seg(t, o.t0 + 0.4, o.t0 + 0.8));
    });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
