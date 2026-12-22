// =====================================================================
// teaser-scenes.js — ML-AUTOC (Gilster & Tang, arXiv 2026), unofficial explainer. Player: teaser-engine.js.
// Scene 1 is a schematic with explainer-chosen toy values (labelled 模式図).
// Scenes 2 and 3 use the paper's toy example (Table 1: person 1 = 1, 5; person 2 = 2, 3);
//   the per-budget totals of PAG and PAO were computed by the explainer from that table.
// Scene 4 uses the random-marginal ML-AUTOC table and the win-% table (Tables 3 and 6; arXiv v1).
// Colours: orange = nested allocation that never revokes a level (top-down ranking, IFP, LFP, PAG);
//          blue = PAO, which re-solves the allocation at every budget; grey = PGP (breaks precedence).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '二値の処置では<span class="A">スコアの上位から順に処置</span>し、AUTOC で予算の全範囲の並べ方の良さを測る。', en: '' },
    { ja: '上の段階が下の段階を前提とすると、人ごとの合計のスコアでは最初の1単位の配り先を誤る。', en: '' },
    { ja: '<span class="B">予算ごとに配り直す PAO</span> は、<span class="A">一度配った段階を取り消さない PAG</span> より大きな便益を得る。', en: '' },
    { ja: '限界効果がランダムな合成データでは、<span class="B">PAO</span> の ML-AUTOC が <span class="A">PAG・IFP</span> を大きく上回った。', en: '' },
    { ja: '多段階の処置では最適な配分を1本の順位で表せないことがある。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 680;   // right-hand explanation column

  function txt(g, x, y, s, a) { var e = el('text', Object.assign({ x: x, y: y }, a || {}), g); e.innerHTML = s; return e; }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function setJa(g, s) { g.querySelectorAll('text').forEach(function (e) { if (e.getAttribute('data-l') === 'ja') e.innerHTML = s; }); }

  // two people x two levels, drawn as stacked blocks; returns the block rects
  function stack(g, x0, y0, w, h, gap, labels, vals) {
    var R = [];
    [0, 1].forEach(function (p) {
      var x = x0 + p * (w + gap), col = [];
      [0, 1].forEach(function (l) {
        var y = y0 - (l + 1) * (h + 4);
        var r = el('rect', { x: x, y: y, width: w, height: h, rx: 5, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, g);
        var t = null;
        if (vals) t = txt(g, x + w / 2, y + h / 2 + 7, String(vals[p][l]), { 'font-size': 20, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
        col.push({ r: r, t: t });
      });
      t2(g, x + w / 2, y0 + 24, labels[p], '', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      R.push(col);
    });
    return R;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: binary treatment, treat the top-u by score; TOC curve =====
    var g1 = S.g[0];
    S.tau = [2.8, 2.2, 2.5, 1.6, 1.2, 1.4, 0.7, 0.9, 0.3, 0.4];
    var mean = S.tau.reduce(function (a, b) { return a + b; }, 0) / S.tau.length;
    t2(g1, 70, 62, '人をスコアの高い順に並べる（棒の高さは効果 ' + m('τ') + '）', '', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    el('line', { x1: 70, x2: 590, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    S.bars1 = S.tau.map(function (v, i) {
      var x = 82 + i * 50, h = v * 100;
      return el('rect', { x: x, y: 400 - h, width: 36, height: h, rx: 3, fill: C.gray }, g1);
    });
    S.cut1 = el('line', { x1: 0, x2: 0, y1: 100, y2: 418, stroke: C.a, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, g1);
    t2(g1, 70, 432, '← スコアが高い', '', { 'font-size': 15, fill: C.muted });
    S.u1 = t2(g1, 330, 460, '上位 0 人に処置', '', { 'font-size': 17, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 110, 'TOC：選んだ人の平均効果', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 134, '− 全員の平均効果', '', { 'font-size': 16, fill: C.ink });
    el('line', { x1: PX + 10, x2: PX + 250, y1: 380, y2: 380, stroke: C.ink, 'stroke-width': 1.2 }, p1);
    el('line', { x1: PX + 10, x2: PX + 10, y1: 200, y2: 380, stroke: C.ink, 'stroke-width': 1.2 }, p1);
    t2(p1, PX + 250, 402, '予算 ' + m('u'), '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.toc = S.tau.map(function (_, k) {
      var top = S.tau.slice(0, k + 1), a = top.reduce(function (x, y) { return x + y; }, 0) / top.length;
      return a - mean;
    });
    S.area1 = el('path', { d: '', fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2.5 }, p1);
    t2(p1, PX, 446, 'AUTOC：曲線の下の面積', '', { 'font-size': 16, 'font-weight': 600, fill: C.a });
    t2(p1, PX, 470, '（全予算での平均）', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 520, '模式図（値は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: the paper's toy example, a global score mis-assigns the first unit =====
    var g2 = S.g[1];
    t2(g2, 70, 62, '段階ごとの限界効果（論文の Table 1）', '', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    t2(g2, 112, 196, '段階 2', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    t2(g2, 112, 284, '段階 1', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    S.st2 = stack(g2, 140, 322, 120, 84, 100, ['人 1', '人 2'], [[1, 5], [2, 3]]);
    S.sum2 = el('g', {}, g2);
    t2(S.sum2, 200, 384, '合計 6', '', { 'font-size': 18, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    t2(S.sum2, 420, 384, '合計 5', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.note2 = t2(g2, 70, 440, '段階 1 は人 2 のほうが大きいが、段階 2 は人 1 のほうが大きい', '', { 'font-size': 16, fill: C.ink });
    var p2a = S.p2a = el('g', {}, g2);
    t2(p2a, PX, 120, '予算が 1 単位だけのとき', '', { 'font-size': 16, fill: C.muted });
    t2(p2a, PX, 160, '合計の順なら人 1 へ', '', { 'font-size': 17, fill: C.a });
    txt(p2a, PX, 204, '+1', { 'font-size': 36, 'font-weight': 650, fill: C.a });
    var p2b = S.p2b = el('g', {}, g2);
    t2(p2b, PX, 262, '人 2 の段階 1 なら', '', { 'font-size': 17, fill: C.b });
    txt(p2b, PX, 306, '+2', { 'font-size': 36, 'font-weight': 650, fill: C.b });
    var p2c = S.p2c = el('g', {}, g2);
    t2(p2c, PX, 368, '人ごとに1つのスコアでは、', '', { 'font-size': 16, fill: C.ink });
    t2(p2c, PX, 394, '段階をまたいだ順位を', '', { 'font-size': 16, fill: C.ink });
    t2(p2c, PX, 420, '表せない', '', { 'font-size': 16, fill: C.ink });

    // ===== scene 3: budget 1..4, PAG (nested) vs PAO (re-solved) on the toy example =====
    var g3 = S.g[2];
    S.beta3 = t2(g3, 70, 62, '予算 ' + m('β') + ' = 1', '', { 'font-size': 20, 'font-weight': 650, fill: C.ink });
    t2(g3, 190, 112, 'PAG（取り消さない）', '', { 'font-size': 17, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    t2(g3, 450, 112, 'PAO（予算ごとに解き直す）', '', { 'font-size': 17, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.pag3 = stack(g3, 110, 330, 70, 70, 20, ['人 1', '人 2'], [[1, 5], [2, 3]]);
    S.pao3 = stack(g3, 370, 330, 70, 70, 20, ['人 1', '人 2'], [[1, 5], [2, 3]]);
    S.v3a = t2(g3, 190, 408, '合計 2', '', { 'font-size': 20, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.v3b = t2(g3, 450, 408, '合計 2', '', { 'font-size': 20, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.re3 = t2(g3, 450, 446, '↺ 人 2 の段階 1 を取り消して人 1 へ', '', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    // allocation sets per budget: [p1l1, p1l2, p2l1, p2l2]
    S.PAG = [[0, 0, 1, 0], [0, 0, 1, 1], [1, 0, 1, 1], [1, 1, 1, 1]];
    S.PAO = [[0, 0, 1, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 1, 1, 1]];
    S.TOT = [[2, 2], [5, 6], [6, 8], [11, 11]];
    S.T3 = [16.8, 18.6, 20.4, 22.2];
    var p3 = el('g', {}, g3);
    t2(p3, PX, 120, '便益の合計', '', { 'font-size': 16, fill: C.muted });
    t2(p3, PX + 20, 156, m('β'), '', { 'font-size': 16, fill: C.muted, 'text-anchor': 'middle' });
    t2(p3, PX + 110, 156, 'PAG', '', { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    t2(p3, PX + 200, 156, 'PAO', '', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.rows3 = S.TOT.map(function (r, i) {
      var g = el('g', {}, p3), y = 196 + i * 40;
      txt(g, PX + 20, y, String(i + 1), { 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' });
      txt(g, PX + 110, y, String(r[0]), { 'font-size': 20, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
      txt(g, PX + 200, y, String(r[1]), { 'font-size': 20, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      return g;
    });
    t2(p3, PX, 376, 'PAO の配分は予算 1 から 2 で', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 400, '入れ子にならない', '', { 'font-size': 15, fill: C.ink });
    t2(g3, 940, 520, '論文の Table 1 の値から解説者が計算', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: ML-AUTOC on random marginals (Table 3) and win % (Table 6) =====
    var g4 = S.g[3];
    var X0 = 220, X1 = 590, HI = 0.3;
    function cx(v) { return X0 + v / HI * (X1 - X0); }
    t2(g4, 70, 58, 'ML-AUTOC（限界効果がランダムな合成データ）', '', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    [0, 0.1, 0.2, 0.3].forEach(function (v) {
      el('line', { x1: cx(v), x2: cx(v), y1: 86, y2: 440, stroke: v === 0 ? C.ink : C.hair, 'stroke-width': v === 0 ? 1.5 : 1 }, g4);
      el('text', { x: cx(v), y: 464, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v === 0 ? '0' : v.toFixed(1);
    });
    var rows4 = [
      ['PAO', 0.209599, C.b, '0.2096'],
      ['PAG', 0.141024, C.a, '0.1410'],
      ['IFP', 0.141575, C.a, '0.1416'],
      ['LFP', 0.096445, C.a, '0.0964'],
      ['PGP', 0.285943, '#9AA5B4', '0.2859']
    ];
    S.rows4 = rows4.map(function (rw, i) {
      var y = 118 + i * 64, o = {};
      t2(g4, X0 - 14, y + 7, rw[0], '', { 'font-size': 17, 'font-weight': 600, fill: rw[2], 'text-anchor': 'end' });
      o.bar = el('rect', { x: cx(0), y: y - 15, width: 0, height: 30, rx: 3, fill: rw[2] }, g4);
      o.w = cx(rw[1]) - cx(0);
      o.val = txt(g4, cx(rw[1]) + 10, y + 7, rw[3], { 'font-size': 16, 'font-weight': 650, fill: rw[2] });
      if (rw[0] === 'PGP') { o.val.setAttribute('x', cx(rw[1]) - 10); o.val.setAttribute('text-anchor', 'end'); o.val.setAttribute('fill', '#fff'); }
      o.t0 = 25 + i * 0.6;
      return o;
    });
    S.pgp4 = t2(g4, X0 - 14, 118 + 4 * 64 + 30, '前提を破る（参考）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 120, 'PAO が上回った予算の割合', '', { 'font-size': 16, fill: C.muted });
    t2(p4, PX, 160, '対 PAG', '', { 'font-size': 17, fill: C.a });
    txt(p4, PX + 80, 162, '99.55%', { 'font-size': 30, 'font-weight': 650, fill: C.b });
    t2(p4, PX, 208, '対 IFP', '', { 'font-size': 17, fill: C.a });
    txt(p4, PX + 80, 210, '96.70%', { 'font-size': 30, 'font-weight': 650, fill: C.b });
    t2(p4, PX, 280, '単調増加・単調減少のデータでは、', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 304, 'PAO と最も良い入れ子の方策の', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 328, 'ML-AUTOC はほぼ同じだった', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 384, '計算時間（8,000 人）', '', { 'font-size': 15, fill: C.muted });
    t2(p4, PX, 412, 'PAO 177 秒、PAG 0.15 秒', '', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    t2(g4, 940, 520, '論文の Table 3・6・8（arXiv v1）の数値から作図。100 データの平均', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: takeaway + title card =====
    var g5 = S.g[4];
    el('text', { x: 480, y: 120, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV · 2026';
    el('text', { x: 480, y: 176, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Precedence-Aware Resource Allocation:';
    el('text', { x: 480, y: 216, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Extending the AUTOC Framework';
    el('text', { x: 480, y: 256, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'to Multi-Level Treatments';
    t2(g5, 480, 302, '前提を考慮した資源配分：AUTOC の枠組みを多段階の処置へ広げる', '', { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 350, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Olin E. Gilster · Shengpu Tang';
    el('text', { x: 480, y: 404, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'github.com/gilstero/ML-TOC';
    t2(g5, 480, 460, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function fill(blocks, set, colour) {
    blocks.forEach(function (col, p) {
      col.forEach(function (b, l) {
        var on = set[p * 2 + l] === 1;
        b.r.setAttribute('fill', on ? colour : '#fff');
        b.r.setAttribute('stroke', on ? colour : C.hair);
        if (b.t) b.t.setAttribute('fill', on ? '#fff' : C.ink);
      });
    });
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // scene 1: the cut sweeps right, bars left of it turn orange, the TOC curve grows
    var k = Math.round(10 * seg(t, 1.4, 6.6));
    S.bars1.forEach(function (r, i) { r.setAttribute('fill', i < k ? C.a : C.gray); });
    var xc = 82 + k * 50 - 7;
    S.cut1.setAttribute('x1', xc); S.cut1.setAttribute('x2', xc);
    S.cut1.setAttribute('opacity', seg(t, 1.0, 1.4));
    setJa(S.u1, '上位 ' + k + ' 人に処置（' + m('u') + ' = ' + (k / 10).toFixed(1) + '）');
    S.p1.setAttribute('opacity', seg(t, 1.0, 1.6));
    var d = 'M ' + (PX + 10) + ' 380';
    for (var i = 0; i < k; i++) d += ' L ' + (PX + 10 + (i + 1) * 24) + ' ' + (380 - S.toc[i] * 120).toFixed(1);
    if (k > 0) d += ' L ' + (PX + 10 + k * 24) + ' 380 Z';
    S.area1.setAttribute('d', k > 0 ? d : '');

    // scene 2: sums, then the orange choice, then the blue alternative
    S.sum2.setAttribute('opacity', seg(t, 9.4, 10.0));
    S.note2.setAttribute('opacity', seg(t, 13.4, 14.0));
    var oa = seg(t, 10.4, 11.0), ob = seg(t, 11.8, 12.4);
    S.p2a.setAttribute('opacity', oa); S.p2b.setAttribute('opacity', ob); S.p2c.setAttribute('opacity', seg(t, 13.4, 14.0));
    S.st2[0][0].r.setAttribute('stroke', oa > 0.5 ? C.a : C.hair); S.st2[0][0].r.setAttribute('stroke-width', oa > 0.5 ? 4 : 1.5);
    S.st2[1][0].r.setAttribute('stroke', ob > 0.5 ? C.b : C.hair); S.st2[1][0].r.setAttribute('stroke-width', ob > 0.5 ? 4 : 1.5);

    // scene 3: budget steps 1..4
    var j = 0; for (var q = 0; q < S.T3.length; q++) if (t >= S.T3[q]) j = q;
    fill(S.pag3, S.PAG[j], C.a); fill(S.pao3, S.PAO[j], C.b);
    setJa(S.beta3, '予算 ' + m('β') + ' = ' + (j + 1));
    setJa(S.v3a, '合計 ' + S.TOT[j][0]); setJa(S.v3b, '合計 ' + S.TOT[j][1]);
    S.re3.setAttribute('opacity', j === 1 ? seg(t, S.T3[1], S.T3[1] + 0.4) : 0);
    S.rows3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, S.T3[i], S.T3[i] + 0.4)); });

    // scene 4: bars grow in order, then the win % panel
    S.rows4.forEach(function (o) {
      o.bar.setAttribute('width', Math.max(0, o.w * seg(t, o.t0, o.t0 + 0.8)));
      o.val.setAttribute('opacity', seg(t, o.t0 + 0.6, o.t0 + 1.0));
    });
    S.pgp4.setAttribute('opacity', seg(t, 28.0, 28.5));
    S.p4.setAttribute('opacity', seg(t, 28.8, 29.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
