// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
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
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — Ma, Xu, Xu, Fairness Maximization among Offline Agents in Online-Matching Markets
// (WINE 2021; arXiv 2109.08934v2). Unofficial explainer.
// Scenes 1 and 3 are schematics with explainer-chosen toy numbers (labelled 模式図).
// Scenes 2 and 4 use only competitive ratios stated in the paper's theorems and text
// (Theorems 1-3, Section 2.3, the upper bound 0.865 and 1 - 1/e). No values are read from plots.
// Colours: orange = GREEDY / RANKING / non-adaptive LP sampling; blue = SAMP-B / SAMP-AB.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '到着した乗客をその場で運転手と組ませる市場では、<span class="A">一部の運転手がほとんどマッチしない</span>ことがある。', en: '' },
    { ja: '<span class="A">貪欲法と RANKING</span> の競合比は 0 で、LP の解で素直に選んでも 1 − 1/e を超えない。', en: '' },
    { ja: '<span class="B">ブースティング</span>は埋まった相手に割いていた確率を、空いている相手に配り直す。', en: '' },
    { ja: '最小の期待マッチ率の競合比は、個人の公平性で 0.725 以上、グループの公平性で 0.719 以上になる。', en: '' },
    { ja: '待っている側で最もマッチしにくい人のマッチ率を、競合比の保証つきで高める割り当て方。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: riders arrive one by one and are matched immediately =====
    var g1 = S.g[0];
    T(g1, 60, 70, '待機中の運転手（オフライン）', { 'font-size': 15, fill: C.muted });
    T(g1, 400, 70, '到着する乗客（オンライン）', { 'font-size': 15, fill: C.muted });
    var names = ['A', 'B', 'C', 'D', 'E', 'F'];
    S.drv = names.map(function (n, i) {
      var y = 110 + i * 62;
      var c = el('circle', { cx: 150, cy: y, r: 20, fill: '#fff', stroke: C.a, 'stroke-width': 2 }, g1);
      T(g1, 150, y + 6, n, { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
      T(g1, 70, y + 6, '運転手', { 'font-size': 14, fill: C.muted });
      return { c: c, y: y };
    });
    // riders go to A, B, C, E in turn; D and F stay unmatched
    var targets = [0, 1, 2, 4];
    S.rid = targets.map(function (k, i) {
      var line = el('line', { x1: 175, y1: S.drv[k].y, x2: 175, y2: S.drv[k].y, stroke: C.ink, 'stroke-width': 1.6 }, g1);
      var c = el('circle', { cx: 520, cy: 280, r: 12, fill: C.ink }, g1);
      return { c: c, line: line, ty: S.drv[k].y, k: k, t0: 1.0 + i * 1.2 };
    });
    S.left = [3, 5].map(function (k) {
      return T(g1, 190, S.drv[k].y + 6, 'マッチしないまま', { 'font-size': 15, 'font-weight': 600, fill: C.a });
    });
    S.p1 = TZ.panel(g1, PX, 140, '到着したらすぐに組む', C.a, [['乗客は 1 人ずつ到着し、', 16], ['その場で空いている運転手と組む', 16], null, ['組ませ方しだいで、一部の運転手', 15, C.muted], ['がほとんどマッチしない', 15, C.muted]]);
    TZ.note(g1, '模式図（解説者による）');

    // ===== scene 2: guarantees of existing methods =====
    var g2 = S.g[1];
    T(g2, 60, 70, '待機側の最小の期待マッチ率の競合比（最適解の何倍を保証できるか）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 360, X1 = 880;
    function sx(v) { return X0 + v * (X1 - X0); }
    function axis(g, y0, y1) {
      [0, 0.25, 0.5, 0.75, 1].forEach(function (v) {
        el('line', { x1: sx(v), x2: sx(v), y1: y0, y2: y1, stroke: C.hair, 'stroke-width': 1 }, g);
        el('text', { x: sx(v), y: y1 + 22, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = String(v);
      });
      el('line', { x1: X0, x2: X0, y1: y0, y2: y1, stroke: C.ink, 'stroke-width': 1.5 }, g);
    }
    function rows(g, list, y0, rowH, t0) {
      return list.map(function (r, i) {
        var y = y0 + i * rowH;
        T(g, X0 - 14, y + 24, r[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
        var rect = el('rect', { x: X0, y: y + 6, width: 0, height: 28, fill: r[2] }, g);
        var lab = T(g, sx(r[1]) + 10, y + 26, r[3], { 'font-size': 15, 'font-weight': 650, fill: r[2] });
        return { rect: rect, lab: lab, w: sx(r[1]) - X0, t0: t0 + i * 0.9 };
      });
    }
    axis(g2, 110, 330);
    S.b2 = rows(g2, [['GREEDY', 0, C.a, '0'], ['RANKING', 0, C.a, '0'], ['LP の解で非適応に選ぶ', 1 - 1 / Math.E, C.a, '1 − 1/e ≈ 0.632 を超えない']], 120, 70, 9.0);
    S.t2 = T(g2, 60, 420, '貪欲法と RANKING は乱択を含んでも、最も不利な 1 人のマッチ率を 0 に近づける例がある。', { 'font-size': 16, fill: C.ink });
    S.t2b = T(g2, 60, 452, '非適応のサンプリングは、選んだ相手が埋まっていたらそのまま断ってしまう。', { 'font-size': 16, fill: C.ink });
    TZ.note(g2, '論文の定理 1 と本文の値から作図');

    // ===== scene 3: boosting (toy numbers) =====
    var g3 = S.g[2];
    T(g3, 60, 80, '到着した乗客の隣 3 人を選ぶ確率（LP の値 0.5、0.3、0.2）', { 'font-size': 15, fill: C.muted });
    var BX = 60, BW = 500;
    function bar(g, y, parts) {
      var x = BX, out = [];
      parts.forEach(function (p) {
        var w = BW * p[0];
        var r = el('rect', { x: x, y: y, width: w, height: 40, fill: p[1], 'fill-opacity': p[2], stroke: '#fff', 'stroke-width': 2 }, g);
        var tx = T(g, x + w / 2, y + 26, p[3], { 'font-size': 15, 'font-weight': 600, fill: p[4] || '#fff', 'text-anchor': 'middle' });
        out.push({ r: r, tx: tx });
        x += w;
      });
      return out;
    }
    S.r30 = bar(g3, 110, [[0.5, C.gray, 1, '相手 1：0.5', C.ink], [0.3, C.gray, 1, '相手 2：0.3', C.ink], [0.2, C.gray, 1, '相手 3：0.2', C.ink]]);
    S.full3 = T(g3, BX + BW * 0.25, 176, '相手 1 はもう埋まっている', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.lab3a = T(g3, 60, 226, '非適応のサンプリング', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.r3a = bar(g3, 240, [[0.5, C.gray, 1, '0.5 の確率で断る', C.ink], [0.3, C.a, 1, '0.3'], [0.2, C.a, 0.6, '0.2']]);
    S.lab3b = T(g3, 60, 326, 'ブースティング（SAMP-B）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.r3b = bar(g3, 340, [[0.6, C.b, 1, '相手 2：0.3 / 0.5 = 0.6'], [0.4, C.b, 0.6, '相手 3：0.4']]);
    S.p3 = TZ.panel(g3, PX, 140, '空いている相手に配り直す', C.b, [['空いている隣がいる限り', 15], ['到着した人を断らない', 15], null, ['グループの公平性では、質量の', 15, C.muted], ['小さい相手を確率的に候補から', 15, C.muted], ['外す減衰（SAMP-AB）を加える', 15, C.muted]]);
    TZ.note(g3, '模式図（数値は解説者が置いた例）');

    // ===== scene 4: competitive ratios from the theorems =====
    var g4 = S.g[3];
    T(g4, 60, 70, '最小の期待マッチ率の競合比（論文の定理と本文の値）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    axis(g4, 110, 410);
    S.b4 = rows(g4, [['GREEDY・RANKING', 0, C.a, '0'], ['非適応のサンプリング', 1 - 1 / Math.E, C.a, '≤ 0.632'], ['SAMP-AB（GFM）', 0.719, C.b, '≥ 0.719'], ['SAMP-B（IFM）', 0.725, C.b, '≥ 0.725']], 120, 70, 25.0);
    S.ub = el('line', { x1: sx(0.865), x2: sx(0.865), y1: 110, y2: 410, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, g4);
    S.ubl = T(g4, sx(0.865), 100, '上界 0.865', { 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.t4 = T(g4, 60, 470, '上界は Manshadi らの結果を IFM と GFM に合うよう改変したもの（論文の本文）。', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文の定理 1〜3 と本文の値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['個人の公平性（SAMP-B）', '競合比 ≥ 0.725'], ['グループの公平性（SAMP-AB）', '競合比 ≥ 0.719']],
      venue: 'WINE 2021', title: ['Fairness Maximization among Offline Agents', 'in Online-Matching Markets'], tsize: 30,
      sub: 'オンラインマッチング市場で待機側のエージェントの公平性を最大化する',
      authors: ['Will Ma, Pan Xu, Yifan Xu'], url: 'arxiv.org/abs/2109.08934'
    });
    return S;
  }

  function grow(items, t) {
    items.forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.4, b.t0 + 0.8));
    });
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.rid.forEach(function (r) {
      var m = seg(t, r.t0, r.t0 + 0.8);
      r.c.setAttribute('cx', 520 + (250 - 520) * m);
      r.c.setAttribute('cy', 280 + (r.ty - 280) * m);
      r.c.setAttribute('opacity', seg(t, r.t0 - 0.3, r.t0));
      r.line.setAttribute('x2', 175 + 61 * seg(t, r.t0 + 0.6, r.t0 + 0.9));
      S.drv[r.k].c.setAttribute('fill', t >= r.t0 + 0.8 ? C.a : '#fff');
    });
    S.drv.forEach(function (d, k) { if (S.rid.every(function (r) { return r.k !== k; })) d.c.setAttribute('fill', '#fff'); });
    S.left.forEach(function (l) { l.setAttribute('opacity', seg(t, 5.6, 6.2)); });
    S.p1.setAttribute('opacity', seg(t, 1.5, 2.3));
    // scene 2
    grow(S.b2, t);
    S.t2.setAttribute('opacity', seg(t, 12.2, 12.8));
    S.t2b.setAttribute('opacity', seg(t, 13.4, 14.0));
    // scene 3
    var turn = seg(t, 17.6, 18.2);
    S.r30[0].r.setAttribute('fill-opacity', 1 - 0.55 * turn);
    S.full3.setAttribute('opacity', turn);
    [S.lab3a].concat(S.r3a.map(function (p) { return p.r; }), S.r3a.map(function (p) { return p.tx; })).forEach(function (e) { e.setAttribute('opacity', seg(t, 18.8, 19.4)); });
    var gb = seg(t, 20.4, 21.2);
    S.lab3b.setAttribute('opacity', seg(t, 20.2, 20.6));
    S.r3b.forEach(function (p) { p.r.setAttribute('opacity', gb); p.tx.setAttribute('opacity', gb); });
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    // scene 4
    grow(S.b4, t);
    S.ub.setAttribute('opacity', seg(t, 28.8, 29.4));
    S.ubl.setAttribute('opacity', seg(t, 28.8, 29.4));
    S.t4.setAttribute('opacity', seg(t, 29.6, 30.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
