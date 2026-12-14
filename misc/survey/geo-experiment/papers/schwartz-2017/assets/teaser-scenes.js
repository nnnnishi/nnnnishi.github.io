window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  // explanation column: title + lines [[text, size?, fill?, weight?], ...]
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 44; }
    lines.forEach(function (l) {
      if (l === null) { yy += 22; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 16, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 16) + 10;
    });
    return p;
  }
  // paired horizontal bars (orange vs blue) on a common linear axis
  // o: {x0, x1, v0, v1, y0, rowH, rows:[{label, a, b, la, lb}], t0, dt, ticks:[..], fmt}
  function pairs(g, o) {
    var sc = function (v) { return o.x0 + (v - o.v0) / (o.v1 - o.v0) * (o.x1 - o.x0); };
    var yEnd = o.y0 + o.rows.length * o.rowH;
    (o.ticks || []).forEach(function (v) {
      el('line', { x1: sc(v), x2: sc(v), y1: o.y0 - 8, y2: yEnd, stroke: C.hair, 'stroke-width': 1 }, g);
      el('text', { x: sc(v), y: yEnd + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.fmt ? o.fmt(v) : String(v);
    });
    el('line', { x1: o.x0, x2: o.x0, y1: o.y0 - 8, y2: yEnd, stroke: C.ink, 'stroke-width': 1.5 }, g);
    var items = [];
    o.rows.forEach(function (r, i) {
      var y = o.y0 + i * o.rowH, bh = (o.rowH - 14) / 2;
      T(g, o.x0 - 12, y + bh + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 2), width: 0, height: bh, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 6, y: y + k[2] * (bh + 2) + bh - 3, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.5) + k[2] * 0.25 });
      });
    });
    return items;
  }
  function renderBars(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }
  // title card: o = {cards:[[label, value]...], venue, title:[l1,l2], sub, authors:[..lines], url}
  function title(g, o) {
    var n = o.cards.length, w = 300, gap = 60, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 40, width: w, height: 70, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 68, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 220 + o.title.length * 40;
    T(g, 480, y + 2, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 20, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 512, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  // a small binary tree drawn from a nested spec: {l:'B', y:[..], n:[..]} or {leaf:'1'}
  // returns {g, nodes:[{el, depth}], edges:[...]} ; dx halves per level
  function tree(g, spec, x, y, dx, dy, color) {
    var out = { nodes: [], edges: [] };
    (function rec(s, x, y, dx, d) {
      if (s.leaf != null) {
        var r = el('rect', { x: x - 20, y: y - 16, width: 40, height: 32, rx: 6, fill: '#fff', stroke: color, 'stroke-width': 1.8 }, g);
        var tx = el('text', { x: x, y: y + 6, 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }, g); tx.textContent = s.leaf;
        out.nodes.push({ el: r, tx: tx, d: d, leaf: true });
        return;
      }
      [[s.yes, -1, '1'], [s.no, 1, '0']].forEach(function (c) {
        var e = el('line', { x1: x, y1: y + 18, x2: x + c[1] * dx, y2: y + dy - 18, stroke: color, 'stroke-width': 1.8 }, g);
        var lb = el('text', { x: x + c[1] * dx / 2 + c[1] * 10, y: y + dy / 2 + 4, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g); lb.textContent = c[2];
        out.edges.push({ el: e, lb: lb, d: d });
        rec(c[0], x + c[1] * dx, y + dy, dx / 2, d + 1);
      });
      var ci = el('circle', { cx: x, cy: y, r: 20, fill: color }, g);
      var tx = el('text', { x: x, y: y + 6, 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: '#fff' }, g); tx.textContent = s.l;
      out.nodes.push({ el: ci, tx: tx, d: d });
    })(spec, x, y, dx, 0);
    return out;
  }
  // a row of slot cells (one resource's timeline). returns array of rects; fill set in render or here
  // o: {x, y, n, w, h, label, states:[0 free | 1 booked | 2 highlight-a | 3 highlight-b], gap}
  function slots(g, o) {
    var cells = [], gap = o.gap == null ? 3 : o.gap;
    if (o.label) T(g, o.x - 12, o.y + o.h / 2 + 6, o.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    for (var k = 0; k < o.n; k++) {
      var s = o.states ? o.states[k] : 0;
      cells.push(el('rect', { x: o.x + k * o.w, y: o.y, width: o.w - gap, height: o.h, rx: 4,
        fill: s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : '#fff', stroke: s ? 'none' : C.hair, 'stroke-width': 1.4 }, g));
    }
    return cells;
  }
  function fillOf(s) { return s === 1 ? C.gray : s === 2 ? C.a : s === 3 ? C.b : s === 4 ? '#FCEBDF' : s === 5 ? C.bsoft : '#fff'; }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree, slots: slots, fillOf: fillOf };
})();
// =====================================================================
// teaser-scenes.js — Schwartz, Bradlow & Fader, Customer Acquisition via Display Advertising Using
// Multi-Armed Bandit Experiments (Marketing Science 2017; read as the author manuscript of 29 March 2016).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図): the allocation shares and site
// coefficients are made up. Scene 4 uses numbers stated in the text (+8% acquisition rate, about 240
// extra on top of about 3,000; simulation: TS-HGLM 8%, unpooled TS 10%, Gittins 13%, UCB-tuned 14%).
// Colours: orange = balanced (equal) allocation; blue = Thompson sampling with the hierarchical GLM.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '12 の広告を 59 のサイトに出す。<span class="A">均等に配信するテストは、劣る広告にも同じだけ表示を割く</span>。', en: '' },
    { ja: '階層ロジットモデルで、<span class="B">データの少ないサイトの係数を全体の平均に引き寄せる</span>。', en: '' },
    { ja: '毎週、各サイトで<span class="B">広告が最良である事後確率の割合</span>で表示を配り直す（Thompson sampling）。', en: '' },
    { ja: '実際のキャンペーンで、均等な配信より顧客獲得率が 8% 高かった。', en: '' },
    { ja: '広告の実験は、学びながら稼ぐこともできる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var NAD = 12, NS = 8, GX = 130, GY = 150, CW = 36, CH = 30;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: ad x site grid, balanced =====
    var g1 = S.g[0];
    T(g1, GX, GY - 40, '広告（4コンセプト × 3サイズ）', { 'font-size': 15, fill: C.muted });
    S.cells1 = [];
    for (var s = 0; s < NS; s++) {
      T(g1, GX - 10, GY + s * (CH + 4) + 21, 'サイト' + (s + 1), { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
      for (var a = 0; a < NAD; a++) S.cells1.push(el('rect', { x: GX + a * CW, y: GY + s * (CH + 4), width: CW - 4, height: CH, rx: 4, fill: '#fff', stroke: C.hair, 'stroke-width': 1.2 }, g1));
    }
    T(g1, GX, GY + NS * (CH + 4) + 26, '…（実験では 59 サイト）', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 170, '均等な配信', C.a, [['どの組合せにも同じだけ表示', 15], null, ['コンバージョンはまれで、', 15], ['組合せごとのデータは薄い', 15], null, ['学んでから稼ぐと、', 15, C.muted], ['学ぶ間の獲得を失う', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: partial pooling =====
    var g2 = S.g[1];
    var AX0 = 100, AX1 = 560, AY = 300;
    function ax(v) { return AX0 + (v + 1) / 2 * (AX1 - AX0); }
    el('line', { x1: AX0, x2: AX1, y1: AY, y2: AY, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ax(0.1), x2: ax(0.1), y1: AY - 120, y2: AY + 120, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g2);
    T(g2, ax(0.1), AY - 130, '全体の平均 β̄', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    T(g2, AX0, AY + 160, 'サイトごとの係数 βⱼ（ある広告の属性の効き方）', { 'font-size': 15, fill: C.muted });
    var RAW = [-0.85, -0.5, -0.2, 0.05, 0.3, 0.55, 0.9], NN = [3, 40, 8, 60, 5, 30, 2];
    S.dots2 = RAW.map(function (v, i) {
      var y = AY - 90 + i * 30, r = 5 + Math.sqrt(NN[i]) * 1.3;
      var c = el('circle', { cx: ax(v), cy: y, r: r, fill: C.ink, opacity: 0.85 }, g2);
      var shr = NN[i] / (NN[i] + 15);
      return { c: c, from: ax(v), to: ax(0.1 + (v - 0.1) * shr) };
    });
    S.p2 = TZ.panel(g2, PX, 170, '部分的なプーリング', C.b, [['μⱼₖ = logit⁻¹(xₖ′βⱼ)', 15, C.ink, 600], ['βⱼ ~ N(β̄, Σ)', 15, C.ink, 600], null, ['円の大きさ = データの量', 15], ['小さい円ほど平均に寄る', 15], null, ['サイトの違いは残しつつ', 15, C.muted], ['データの薄さを補う', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: Thompson sampling over weeks =====
    var g3 = S.g[2];
    var W0 = [0.25, 0.25, 0.25, 0.25], W1 = [0.1, 0.55, 0.25, 0.1], W2 = [0.03, 0.82, 0.12, 0.03];
    S.w3 = [W0, W1, W2]; S.rows3 = [];
    var cols = ['#9AA4B2', C.b, '#7C9CE8', '#CBD2DC'];
    ['1週目', '4週目', '10週目'].forEach(function (lab, r) {
      var y = 160 + r * 90;
      T(g3, 150, y + 34, lab, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var segs = [];
      for (var k = 0; k < 4; k++) segs.push(el('rect', { x: 170, y: y + 10, width: 0, height: 36, fill: cols[k] }, g3));
      S.rows3.push(segs);
    });
    T(g3, 170, 140, 'あるサイトでの4つの広告への表示の配分', { 'font-size': 15, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 170, 'Thompson sampling', C.b, [['配分 = 広告がそのサイトで', 15], ['最良である事後確率', 15, C.b, 600], null, ['約1週間ごとに更新', 15], ['（62 日間で 10 期間）', 15], null, ['最適化するのは口座の申込み', 15, C.muted]]);
    TZ.note(g3, '模式図（配分は例示）');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    T(g4, 80, 96, 'フィールド実験（表示の 80% を提案、20% を均等に無作為割当）', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var BX = 300, SC = 3.4;
    var rows = [['均等な配信', 100, C.a, '100'], ['TS-HGLM', 108, C.b, '108（+8%）']];
    S.bars4 = rows.map(function (r, i) {
      var y = 130 + i * 64;
      T(g4, BX - 14, y + 28, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: BX, y: y + 8, width: 0, height: 32, fill: r[2] }, g4);
      var lab = T(g4, BX + r[1] * SC + 8, y + 30, r[3], { 'font-size': 16, 'font-weight': 650, fill: r[2] });
      return { rect: rect, lab: lab, w: r[1] * SC, t0: 25 + i * 0.8 };
    });
    T(g4, BX, 272, '顧客獲得率（均等な配信 = 100）', { 'font-size': 14, fill: C.muted });
    el('line', { x1: BX, x2: BX, y1: 125, y2: 255, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.p4 = TZ.panel(g4, 80, 330, '', C.ink, [['対照の約 3,000 人に加えて約 240 人を獲得。媒体費は同じ。', 16, C.b, 650], null, ['シミュレーションでは、サイトごとにプールしない Gittins・UCB-tuned が 13%・14% 上回り、', 15], ['プールの仕方が割当の規則より性能を左右する。クリックを最適化すると獲得は最大 12% 悪化。', 15]]);
    TZ.note(g4, '論文本文の記述');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['実験', '12 広告 × 59 サイト、62 日'], ['顧客獲得率', '均等な配信より +8%']],
      venue: 'MARKETING SCIENCE 2017', title: ['Customer Acquisition via Display Advertising', 'Using Multi-Armed Bandit Experiments'], tsize: 28,
      sub: '多腕バンディット実験によるディスプレイ広告での顧客獲得',
      authors: ['Eric M. Schwartz, Eric T. Bradlow, Peter S. Fader'], url: 'doi.org/10.1287/mksc.2016.1023'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.cells1.forEach(function (c, i) {
      var u = seg(t, 1.0 + (i % NAD) * 0.12, 1.6 + (i % NAD) * 0.12);
      c.setAttribute('fill', H.mix('#FFFFFF', '#F2B48F', u));
      c.setAttribute('stroke', u > 0.5 ? 'none' : C.hair);
    });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    var us = seg(t, 10.0, 12.5);
    S.dots2.forEach(function (d) { d.c.setAttribute('cx', d.from + (d.to - d.from) * us); });
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    S.rows3.forEach(function (segs, r) {
      var u = seg(t, 17.0 + r * 1.4, 18.0 + r * 1.4), x = 170;
      segs.forEach(function (rc, k) { var w = S.w3[r][k] * 400 * u; rc.setAttribute('x', x); rc.setAttribute('width', w); x += w; });
    });
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
