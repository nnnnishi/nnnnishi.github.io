// ---- shared helpers for the optimal-tree explainer teasers (Japanese-only pages) ----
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
// teaser-scenes.js — McTavish, Donnelly, Seltzer & Rudin, Compressing Collections of Trees with
// Decision Equivalence (NeurIPS 2026, arXiv:2611.36758). Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen toy trees and values (labelled 模式図).
// Scene 4 uses Table 1 of the paper (COMPAS and Wine Quality rows, means over 5 folds).
// Colours: orange = redundant representations / existing ways to remove them;
//          blue   = the reduced form (one sparsest tree per decision-equivalence class).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '構造が違っても、どんな入力にも同じ予測を返す木がある。これを<span class="B">決定等価</span>という。', en: '' },
    { ja: 'ラショモン集合には決定等価な木が多く含まれるが、<span class="A">木の組をすべて比べる</span>と判定の回数は集合の大きさの 2 乗に比例する。', en: '' },
    { ja: '提案法は木を区別できる点の集合を育て、<span class="B">予測が一致した木とだけ</span>等価性を 1 回判定する。', en: '' },
    { ja: 'COMPAS のラショモン集合は平均 12,785 本から <span class="B">641 本</span>に減った（最大深さ 3、5 分割の平均）。', en: '' },
    { ja: '決定等価な木を 1 本にまとめ、最も疎な形に直しても、アンサンブルの<span class="B">予測確率は変わらない</span>。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 690;

  // small tree: spec = {q:'x₁ ≤ 5', yes:{...}, no:{...}} or {leaf:'1'}
  function tree(g, spec, x, y, dx, dy, color) {
    var parts = [];
    (function rec(s, x, y, dx) {
      if (s.leaf != null) {
        var r = el('rect', { x: x - 18, y: y - 16, width: 36, height: 32, rx: 6, fill: '#fff', stroke: color, 'stroke-width': 2 }, g);
        var tx = el('text', { x: x, y: y + 6, 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink }, g);
        tx.textContent = s.leaf;
        parts.push(r, tx);
        return;
      }
      [[s.yes, -1, 'はい'], [s.no, 1, 'いいえ']].forEach(function (c) {
        parts.push(el('line', { x1: x, y1: y + 16, x2: x + c[1] * dx, y2: y + dy - 16, stroke: color, 'stroke-width': 2 }, g));
        rec(c[0], x + c[1] * dx, y + dy, dx / 2);
      });
      var w = 78;
      parts.push(el('rect', { x: x - w / 2, y: y - 17, width: w, height: 34, rx: 17, fill: color }, g));
      var tx = el('text', { x: x, y: y + 6, 'font-size': 16, 'font-weight': 650, 'text-anchor': 'middle', fill: '#fff' }, g);
      tx.textContent = s.q;
      parts.push(tx);
    })(spec, x, y, dx);
    return parts;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two decision-equivalent trees =====
    var g1 = S.g[0];
    S.t1a = el('g', {}, g1);
    tree(S.t1a, { q: 'x₁ ≤ 5', yes: { q: 'x₂ ≤ 3', yes: { leaf: '1' }, no: { leaf: '0' } }, no: { q: 'x₂ ≤ 3', yes: { leaf: '1' }, no: { leaf: '0' } } }, 220, 140, 100, 100, C.a);
    T(S.t1a, 220, 410, '貪欲に学習した木（葉 4 枚）', { 'font-size': 16, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    S.eq1 = T(g1, 440, 250, '≡', { 'font-size': 40, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.t1b = el('g', {}, g1);
    tree(S.t1b, { q: 'x₂ ≤ 3', yes: { leaf: '1' }, no: { leaf: '0' } }, 560, 190, 55, 100, C.b);
    T(S.t1b, 560, 410, '最も疎な形（葉 2 枚）', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '決定等価', C.b, ['どんな入力 x にも', '同じ予測を返す', null, ['左の木の x₁ ≤ 5 は', 15, C.muted], ['予測を変えない', 15, C.muted], ['余分な分岐である', 15, C.muted]]);
    TZ.note(g1, '模式図（解説者が置いた例）');

    // ===== scene 2: all-pairs checks =====
    var g2 = S.g[1];
    var N = 8, cx = 330, cy = 260, R = 150, pts = [];
    var cls = [0, 1, 0, 2, 1, 0, 3, 2];
    for (var i = 0; i < N; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / N;
      pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
    }
    S.lines2 = [];
    for (var i = 0; i < N; i++) for (var j = i + 1; j < N; j++) {
      S.lines2.push(el('line', { x1: pts[i][0], y1: pts[i][1], x2: pts[j][0], y2: pts[j][1], stroke: C.a, 'stroke-width': 1.6, opacity: 0 }, g2));
    }
    S.nodes2 = pts.map(function (p, i) {
      var c = el('circle', { cx: p[0], cy: p[1], r: 20, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, g2);
      var tx = el('text', { x: p[0], y: p[1] + 6, 'font-size': 15, 'font-weight': 650, 'text-anchor': 'middle', fill: C.ink }, g2);
      tx.textContent = 'T' + String.fromCharCode(0x2081 + i);
      return c;
    });
    S.cnt2 = T(g2, cx, 470, '', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 140, '素朴な方法', C.a, ['木の組をすべて比べる', '→ 判定は |C|² に比例', null, ['ラショモン集合は、木の', 15, C.muted], ['複雑さに対して指数的に', 15, C.muted], ['大きくなりうる', 15, C.muted]]);
    TZ.note(g2, '模式図（木 8 本、組は 28 通り）');

    // ===== scene 3: X(diff) and the prediction map =====
    var g3 = S.g[2];
    T(g3, 330, 92, '区別用の点 X(diff)', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 130, 128, '残した木', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 300, 128, '点 1', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 360, 128, '点 2', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 500, 128, '予測を鍵にする', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.rows3 = [['T₁', '0', '1'], ['T₂', '1', '0'], ['T₃', '1', '1']].map(function (r, i) {
      var g = el('g', {}, g3), y = 160 + i * 44;
      el('rect', { x: 80, y: y - 20, width: 500, height: 36, rx: 8, fill: C.bsoft }, g);
      T(g, 130, y + 5, r[0], { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      T(g, 300, y + 5, r[1], { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
      T(g, 360, y + 5, r[2], { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
      T(g, 500, y + 5, '「' + r[1] + r[2] + '」', { 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.new3 = el('g', {}, g3);
    el('rect', { x: 80, y: 316, width: 500, height: 36, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, S.new3);
    T(S.new3, 130, 340, '新しい T₄', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.new3, 300, 340, '1', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
    T(S.new3, 360, 340, '1', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
    T(S.new3, 500, 340, '「11」は T₃ と一致', { 'font-size': 16, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.chk3 = T(g3, 330, 390, '一致した T₃ とだけ、等価性を 1 回判定する', { 'font-size': 16, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.res3 = T(g3, 330, 424, '等価なら T₄ を捨てる。違えば、予測が違う点を X(diff) に足す', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 140, 'Algorithm 1', C.b, [['残した木どうしの予測が', 15], ['すべて違うように', 15], ['点の集合を保つ', 15], null, ['どの鍵とも一致しない木は', 15, C.muted], ['判定せずに加える', 15, C.muted]]);
    TZ.note(g3, '模式図（予測の値は解説者が置いた例）');

    // ===== scene 4: Table 1 (COMPAS, Wine Quality) =====
    var g4 = S.g[3];
    T(g4, 70, 64, 'ラショモン集合の木の数（最大深さ 3、5 分割の平均）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 250, X1 = 600, VMAX = 13000;
    function sx(v) { return X0 + v / VMAX * (X1 - X0); }
    var groups = [['COMPAS', [12785, 3913, 2135, 641]], ['Wine Quality', [6936, 2341, 1409, 436]]];
    var labels = ['全体', '自明な冗長を除く', 'ブール値で判定', '提案法'];
    var cols = [C.gray, C.gray, C.a, C.b];
    S.bars4 = [];
    groups.forEach(function (gr, gi) {
      var y0 = 100 + gi * 200;
      T(g4, 70, y0 + 6, gr[0], { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      gr[1].forEach(function (v, k) {
        var y = y0 + 18 + k * 40;
        T(g4, X0 - 12, y + 21, labels[k], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
        var rect = el('rect', { x: X0, y: y + 4, width: 0, height: 26, fill: cols[k] }, g4);
        var lab = el('text', { x: sx(v) + 6, y: y + 23, 'font-size': 15, 'font-weight': 650, fill: k === 3 ? C.b : (k === 2 ? C.a : C.muted) }, g4);
        lab.textContent = v.toLocaleString('en-US');
        S.bars4.push({ rect: rect, lab: lab, w: sx(v) - X0, t0: 24.6 + gi * 2.6 + k * 0.5 });
      });
    });
    el('line', { x1: X0, x2: X0, y1: 110, y2: 480, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.p4 = TZ.panel(g4, PX, 120, '提案法', C.b, [['同じ連続の特徴量の', 15], ['しきい値の関係も使う', 15], null, ['Wisconsin では', 15, C.muted], ['4,657 → 4,267 本と', 15, C.muted], ['差が小さい', 15, C.muted]]);
    TZ.note(g4, '論文 Table 1 の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['COMPAS のラショモン集合', '12,785 本 → 641 本'], ['AdaBoost・12 データ中 10 データ', '葉の数を 15% 以上削減']],
      venue: 'NEURIPS 2026', title: ['Compressing Collections of Trees', 'with Decision Equivalence'], tsize: 32,
      sub: '決定等価性で木の集合を圧縮する', authors: ['Hayden McTavish, Jon Donnelly, Margo Seltzer, Cynthia Rudin'], url: 'arxiv.org/abs/2611.36758'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.t1a.setAttribute('opacity', seg(t, 0.6, 1.4));
    S.eq1.setAttribute('opacity', seg(t, 2.6, 3.2));
    S.t1b.setAttribute('opacity', seg(t, 3.2, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    // scene 2
    var n = S.lines2.length, shown = 0;
    S.lines2.forEach(function (l, i) {
      var v = seg(t, 9.2 + i * 0.12, 9.5 + i * 0.12);
      l.setAttribute('opacity', 0.75 * v);
      if (v > 0.5) shown++;
    });
    S.cnt2.querySelector('text').textContent = shown ? '判定 ' + shown + ' / ' + n + ' 回' : '';
    S.p2.setAttribute('opacity', seg(t, 9.0, 9.8));
    // scene 3
    S.rows3.forEach(function (r, i) { r.setAttribute('opacity', seg(t, 16.6 + i * 0.4, 17.0 + i * 0.4)); });
    S.new3.setAttribute('opacity', seg(t, 18.4, 19.0));
    S.chk3.setAttribute('opacity', seg(t, 19.6, 20.2));
    S.res3.setAttribute('opacity', seg(t, 20.8, 21.4));
    S.p3.setAttribute('opacity', seg(t, 17.0, 17.8));
    // scene 4
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 30.0, 30.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
