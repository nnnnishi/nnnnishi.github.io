// ---- shared helpers for the explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — Ashkan, Kveton, Berkovsky & Wen, Optimal Greedy Diversity for Recommendation (IJCAI 2015).
// Unofficial explainer. Scene 1 is a schematic; scenes 2 and 3 use the examples in Figure 1 of the paper;
// scene 4 shows values from Tables 1 and 2 of the paper.
// Colours: orange = lambda-weighted mix (MMR); blue = DUM.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">効用と多様性を重み λ で混ぜる</span>と、λ の調整が要る。', en: '' },
    { ja: '論文の利用者はリストを上から見て、見たいジャンルに合う最初の映画を選ぶ。', en: '' },
    { ja: 'DUM は効用の高い順に見て、<span class="B">多様性が増える映画だけを残す</span>。この並びが目的関数の最適解になる。', en: '' },
    { ja: '利用者調査では、DUM のリストが<span class="B">2人の両方に合う</span>と判定された割合が最も高かった。', en: '' },
    { ja: '目的関数に件数の上限はない。長さは多様性の関数の選び方で決まる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  function row(g, x, y, w, m) {   // m = [name, utility, t1, t2]
    var o = { g: el('g', {}, g) };
    o.r = el('rect', { x: x, y: y, width: w, height: 58, rx: 9, fill: '#fff', stroke: C.hair, 'stroke-width': 2 }, o.g);
    el('text', { x: x + 20, y: y + 37, 'font-size': 20, 'font-weight': 650, fill: C.ink }, o.g).textContent = m[0];
    el('text', { x: x + 96, y: y + 37, 'font-size': 19, fill: C.ink, 'text-anchor': 'middle' }, o.g).textContent = m[1].toFixed(1);
    [m[2], m[3]].forEach(function (on, k) {
      if (on) el('circle', { cx: x + 160 + k * 56, cy: y + 29, r: 9, fill: C.muted }, o.g);
    });
    return o;
  }
  function heads(g, x, y) {
    T(g, x + 96, y, '効用', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    ['t1', 't2'].forEach(function (s, k) { T(g, x + 160 + k * 56, y, s, { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }); });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: lambda slider, two bars trade off =====
    var g1 = S.g[0];
    T(g1, 90, 100, '重み λ', { 'font-size': 18, 'font-weight': 600, fill: C.a });
    el('line', { x1: 190, x2: 590, y1: 94, y2: 94, stroke: C.gray, 'stroke-width': 6, 'stroke-linecap': 'round' }, g1);
    T(g1, 190, 130, '0', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 590, 130, '1', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.k1 = el('circle', { cx: 190, cy: 94, r: 14, fill: C.a }, g1);
    T(g1, 174, 232, '効用', { 'font-size': 18, fill: C.ink, 'text-anchor': 'end' });
    T(g1, 174, 322, '多様性', { 'font-size': 18, fill: C.ink, 'text-anchor': 'end' });
    S.u1 = el('rect', { x: 190, y: 200, width: 0, height: 52, rx: 4, fill: C.a }, g1);
    S.v1 = el('rect', { x: 190, y: 290, width: 0, height: 52, rx: 4, fill: C.a, opacity: 0.55 }, g1);
    S.n1 = T(g1, 190, 420, '混ぜた目的関数の最適解は、計算も難しい（NP 困難）', { 'font-size': 18, 'font-weight': 600, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, '混ぜる方法', C.a, [['MMR や xQuAD', 16], null, ['効用を取るか、', 16], ['多様性を取るかを', 16], ['λ で決める', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: the user model =====
    var g2 = S.g[1];
    T(g2, 80, 64, '推薦リスト', { 'font-size': 17, 'font-weight': 600, fill: C.b });
    heads(g2, 80, 96);
    S.r2 = [['m1', 0.8, 1, 0], ['m3', 0.5, 0, 1]].map(function (m, i) { return row(g2, 80, 112 + i * 76, 270, m); });
    S.a2 = [['t1 を見たい利用者', 'm1 を選び、確率 0.8 で満足'], ['t2 を見たい利用者', 'm3 を選び、確率 0.5 で満足']].map(function (s, i) {
      var g = el('g', {}, g2), y = 330 + i * 86;
      el('rect', { x: 80, y: y, width: 560, height: 68, rx: 10, fill: C.bsoft }, g);
      T(g, 104, y + 41, s[0], { 'font-size': 18, 'font-weight': 600, fill: C.b });
      T(g, 320, y + 41, s[1], { 'font-size': 18, fill: C.ink });
      return g;
    });
    S.c2 = el('path', { d: 'M0 0 L-24 -12 L-24 12 Z', fill: C.ink }, g2);
    S.t2 = T(g2, 0, 0, '見る', { 'font-size': 16, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 140, '利用者のモデル', C.ink, [['見たいジャンルは', 16], ['推薦する側にわからない', 16], null, ['最初に合った1本を選ぶ', 16], ['ので、同じジャンルの', 16], ['2本目は役に立たない', 16]]);
    TZ.note(g2, '論文の Figure 1 の例から作図');

    // ===== scene 3: DUM scan =====
    var g3 = S.g[2];
    T(g3, 80, 64, '効用の高い順', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    heads(g3, 80, 96);
    T(g3, 430, 96, '多様性の増分', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.r3 = [['m1', 0.8, 1, 0, 1], ['m2', 0.7, 1, 0, 0], ['m3', 0.5, 0, 1, 1], ['m4', 0.2, 0, 1, 0]].map(function (m, i) {
      var o = row(g3, 80, 112 + i * 76, 270, m); o.keep = m[4];
      o.d = T(g3, 430, 112 + i * 76 + 38, m[4] ? '+1' : '0', { 'font-size': 24, 'font-weight': 700, fill: m[4] ? C.b : C.muted, 'text-anchor': 'middle' });
      o.w = T(g3, 510, 112 + i * 76 + 36, m[4] ? '残す' : '飛ばす', { 'font-size': 18, 'font-weight': 600, fill: m[4] ? C.b : C.muted });
      return o;
    });
    S.o3 = T(g3, 80, 456, 'リストは m1、m3。各ジャンルで最も良い映画が残る', { 'font-size': 19, 'font-weight': 600, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, 'DUM', C.b, [['λ は使わない', 16], null, ['f が単調な劣モジュラ', 16], ['関数なら最適', 16], null, ['ここでの f は、覆った', 16, C.muted], ['ジャンルの数', 16, C.muted]]);
    TZ.note(g3, '論文の Figure 1 の例から作図');

    // ===== scene 4: study 2, and study 1 at K = 8 =====
    var g4 = S.g[3], names = ['DUM', 'MMR λ=1/3', 'MMR λ=2/3', 'MMR λ=0.99'];
    function bars(x0, y0, w, title, vals, dec, t0) {
      T(g4, x0, y0 - 24, title, { 'font-size': 17, 'font-weight': 600, fill: C.ink });
      return vals.map(function (v, i) {
        var y = y0 + i * 42, col = i ? C.a : C.b;
        T(g4, x0 + 108, y + 22, names[i], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
        return { rect: el('rect', { x: x0 + 120, y: y, width: 0, height: 30, fill: col }, g4),
          lab: T(g4, x0 + 120 + w * v / 100 + 8, y + 22, v.toFixed(dec) + '%', { 'font-size': 17, 'font-weight': 650, fill: col }), w: w * v / 100, t0: t0 + i * 0.35 };
      });
    }
    S.b4 = bars(60, 90, 400, '調査2：リストが2人の両方に合うと判定された割合', [74.51, 64.92, 58.39, 28.98], 2, 24.8)
      .concat(bars(60, 320, 400, '調査1：見たいジャンルの映画が上位 8 本に見つかった割合', [84.4, 70.9, 67.3, 66.8], 1, 27));
    S.p4 = TZ.panel(g4, PX, 140, '調査の規模', C.ink, [['調査2：459 回の評価', 16], ['（57 人）', 16], null, ['調査1：200 件の課題', 16], ['（34 人）', 16]]);
    TZ.note(g4, '論文の Table 1、Table 2 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['件数の上限がない問題', '並べ替えで最適'], ['K 件までの制約つき', 'この論文では扱わない']],
      venue: 'IJCAI 2015', title: ['Optimal Greedy Diversity', 'for Recommendation'], tsize: 34,
      sub: '推薦のための、貪欲法で最適になる多様化', authors: ['Azin Ashkan, Branislav Kveton, Shlomo Berkovsky, Zheng Wen'], url: 'ijcai.org/Proceedings/15/Papers/248.pdf'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    var l = H.ease(H.clamp((t - 1.4) / 5));
    S.k1.setAttribute('cx', 190 + 400 * l);
    S.u1.setAttribute('width', 380 - 200 * l); S.v1.setAttribute('width', 160 + 220 * l);
    S.n1.setAttribute('opacity', seg(t, 4.4, 5.2)); S.p1.setAttribute('opacity', seg(t, 1, 1.8));
    // scene 2: cursor stops at m1 for t1, at m3 for t2
    var y = 141 + 76 * seg(t, 12.2, 12.9);
    S.c2.setAttribute('transform', 'translate(392,' + y + ') scale(-1,1)');
    S.t2.setAttribute('transform', 'translate(426,' + (y + 6) + ')');
    S.r2.forEach(function (o, i) {
      var on = i ? t > 12.9 : t > 9.6 && t < 12.2;
      o.r.setAttribute('stroke', on ? C.b : C.hair); o.r.setAttribute('fill', on ? C.bsoft : '#fff');
    });
    S.a2[0].setAttribute('opacity', seg(t, 9.8, 10.6)); S.a2[1].setAttribute('opacity', seg(t, 13, 13.7));
    S.p2.setAttribute('opacity', seg(t, 10.6, 11.4));
    // scene 3
    S.r3.forEach(function (o, i) {
      var a = 17.2 + i * 1, on = seg(t, a, a + 0.4);
      o.d.setAttribute('opacity', on); o.w.setAttribute('opacity', on);
      o.r.setAttribute('stroke', on > 0.5 && o.keep ? C.b : C.hair); o.r.setAttribute('fill', on > 0.5 && o.keep ? C.bsoft : '#fff');
      o.g.setAttribute('opacity', o.keep ? 1 : 1 - 0.6 * on);
    });
    S.o3.setAttribute('opacity', seg(t, 21, 21.6)); S.p3.setAttribute('opacity', seg(t, 17, 17.8));
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
