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
// teaser-scenes.js — El-Arini, Veda, Shahaf & Guestrin, Turning Down the Noise in the Blogosphere (KDD 2009).
// Unofficial explainer. Scene 1 is a schematic (only "about 200,000 posts a day" is from the paper).
// Scenes 2 and 3 run the paper's coverage objective / weight update on toy numbers made for this page.
// Scene 4 shows results stated in the text of Section 4.1. Bar lengths there use only those statements.
// Colours: orange = overlap / redundancy; blue = coverage chosen by TDN and the learned weights.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '毎日の記事は多すぎ、<span class="A">同じ話題</span>の記事が重なる。', en: '' },
    { ja: '<span class="B">まだ覆えていない分</span>が最も大きい記事を、1件ずつ選ぶ。', en: '' },
    { ja: '好きと答えた記事の話題は重みが上がり、嫌いなら下がる。', en: '' },
    { ja: '<span class="B">本文だけを使う方法</span>が話題性で Google や Yahoo! と並び、<span class="A">重複</span>は Google より少なかった。', en: '' },
    { ja: '少ない件数で重要な話題を覆い、反応から個人の重みを学ぶ。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 710;

  // scene 2 toy: topic weights and posts [name, coverage per topic]
  var W = [0.4, 0.3, 0.2, 0.1], TOP = ['就任式', '紛争', '経済', '料理'];
  var POSTS = [['a', [0.8, 0, 0, 0]], ['b', [0.7, 0, 0.2, 0]], ['c', [0, 0.7, 0, 0]], ['d', [0, 0.5, 0, 0]], ['e', [0, 0, 0.6, 0]], ['f', [0, 0, 0, 0.9]]];
  function greedy(k) {
    var miss = [1, 1, 1, 1], out = [{ cov: [0, 0, 0, 0], F: 0, pick: -1 }], used = {};
    for (var r = 0; r < k; r++) {
      var b = -1, bv = -1;
      POSTS.forEach(function (p, j) {
        if (used[j]) return;
        var v = p[1].reduce(function (s, c, i) { return s + W[i] * miss[i] * c; }, 0);
        if (v > bv + 1e-12) { bv = v; b = j; }
      });
      used[b] = 1; POSTS[b][1].forEach(function (c, i) { miss[i] *= 1 - c; });
      out.push({ cov: miss.map(function (m) { return 1 - m; }), F: out[r].F + bv, gain: bv, pick: b });
    }
    return out;
  }
  // scene 3 toy: five topics, one post each (coverage 0.8), equal w, beta = 0.5
  var T3 = ['政治', 'スポーツ', '料理', '科学', '経済'], FB = [-1, 1, 0, 0, 0];
  function learn(n) {
    var p = [0.2, 0.2, 0.2, 0.2, 0.2], out = [p];
    for (var r = 0; r < n; r++) {
      p = p.map(function (v, i) { return v * Math.pow(0.5, -FB[i] * 0.8 / 2); });
      var z = p.reduce(function (a, b) { return a + b; }); p = p.map(function (v) { return v / z; }); out.push(p);
    }
    return out;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0], rnd = H.rng(7);
    T(g1, 70, 62, '1日に約20万件の記事', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.d1 = [];
    for (var n = 0; n < 200; n++) {
      var hot = rnd() < 0.45;
      S.d1.push({ e: el('circle', { cx: 82 + (n % 20) * 29, cy: 92 + Math.floor(n / 20) * 25, r: 8, fill: C.gray }, g1), hot: hot, t: 1 + rnd() * 1.6 });
    }
    S.r1 = el('g', {}, g1);
    T(S.r1, 70, 386, '読める件数', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    for (n = 0; n < 5; n++) el('rect', { x: 70 + n * 112, y: 404, width: 98, height: 54, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, S.r1);
    S.f1 = [0, 1, 2, 3, 4].map(function (i) {
      var g = el('g', {}, g1);
      el('rect', { x: 76 + i * 112, y: 410, width: 86, height: 42, rx: 5, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, g);
      T(g, 119 + i * 112, 437, '同じ話題', { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: C.a });
      return g;
    });
    S.p1 = TZ.panel(g1, PX, 140, '重なり', C.a, [['多くの記事が', 16], ['同じ出来事を扱う', 16], null, ['広まった話題が', 16], ['重要とは限らない', 16]]);
    TZ.note(g1, '模式図（話題の割合は例）');

    // ===== scene 2 =====
    var g2 = S.g[1]; S.k2 = greedy(4);
    T(g2, 70, 62, '話題を覆う確率', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b2 = W.map(function (w, i) {
      var x = 76 + i * 88, h = 280;
      el('rect', { x: x, y: 84, width: 62, height: h, rx: 6, fill: C.panel }, g2);
      T(g2, x + 31, 392, TOP[i], { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
      T(g2, x + 31, 416, '重み ' + w.toFixed(1), { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
      return el('rect', { x: x, y: 84 + h, width: 62, height: 0, rx: 6, fill: C.b }, g2);
    });
    T(g2, 460, 62, '選んだ記事と増分', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.l2 = S.k2.slice(1).map(function (s, i) {
      var g = el('g', {}, g2), y = 84 + i * 66, tp = POSTS[s.pick][1].indexOf(Math.max.apply(null, POSTS[s.pick][1]));
      el('rect', { x: 460, y: y, width: 206, height: 54, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g);
      T(g, 476, y + 33, (i + 1) + '. ' + TOP[tp], { 'font-size': 17, 'font-weight': 600, fill: C.b });
      T(g, 652, y + 33, '+' + s.gain.toFixed(2), { 'font-size': 17, 'text-anchor': 'end', fill: C.ink });
      return g;
    });
    T(g2, 460, 384, '被覆の合計', { 'font-size': 16, fill: C.muted });
    S.v2 = el('text', { x: 460, y: 424, 'font-size': 36, 'font-weight': 700, fill: C.b }, g2);
    S.p2 = TZ.panel(g2, PX, 130, '貪欲法', C.b, [['就任式の2件目は、もう', 16], ['覆えているので選ばない', 16], null, ['k 件の1つの集合が、', 16], ['最適値の 1 − 1/e 倍', 16], ['以上を覆う', 16]]);
    TZ.note(g2, '小さな数値例による模式図');

    // ===== scene 3 =====
    var g3 = S.g[2]; S.k3 = learn(5);
    T(g3, 70, 62, '見せた記事と反応', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.l3 = T3.map(function (n, i) {
      var y = 84 + i * 66, f = FB[i], col = f > 0 ? C.b : f < 0 ? C.a : C.muted;
      el('rect', { x: 70, y: y, width: 240, height: 54, rx: 8, fill: '#fff', stroke: C.hair, 'stroke-width': 1.8 }, g3);
      T(g3, 86, y + 33, n, { 'font-size': 17, fill: C.ink });
      return T(g3, 296, y + 33, f > 0 ? '好き' : f < 0 ? '嫌い' : 'どちらでもない', { 'font-size': f ? 17 : 15, 'font-weight': f ? 650 : 400, 'text-anchor': 'end', fill: col });
    });
    T(g3, 360, 62, '話題の重み', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.b3 = T3.map(function (n, i) {
      var y = 84 + i * 66;
      return { r: el('rect', { x: 360, y: y + 8, width: 0, height: 38, rx: 5, fill: C.b }, g3), n: el('text', { x: 0, y: y + 33, 'font-size': 16, 'font-weight': 600, fill: C.ink }, g3) };
    });
    S.c3 = el('text', { x: 360, y: 446, 'font-size': 16, fill: C.muted }, g3);
    S.p3 = TZ.panel(g3, PX, 130, '重みの更新', C.b, [['上の記事で覆えて', 16], ['いなかった分だけ、', 16], ['反応を重みに反映する', 16], null, ['一度も見せない話題は', 16, C.a], ['好みを学べない', 16, C.a]]);
    TZ.note(g3, '小さな数値例による模式図（β = 0.5）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 62, '主要なニュースに関係する記事（10 件中の平均）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.r4 = [['TDN+LDA', C.b], ['Google Blog Search', C.muted], ['Yahoo! Buzz', C.muted]].map(function (r, i) {
      var g = el('g', {}, g4), y = 84 + i * 50;
      T(g, 236, y + 23, r[0], { 'font-size': 16, 'font-weight': i ? 400 : 650, 'text-anchor': 'end', fill: i ? C.ink : C.b });
      for (var k = 0; k < 10; k++) el('rect', { x: 256 + k * 34, y: y + 2, width: 28, height: 28, rx: 5, fill: k < 5 ? r[1] : '#fff', stroke: k < 5 ? r[1] : C.hair, 'stroke-width': 1.5 }, g);
      T(g, 612, y + 24, '5件', { 'font-size': 18, 'font-weight': 650, fill: r[1] === C.b ? C.b : C.ink });
      return g;
    });
    S.h4 = T(g4, 70, 290, '重複した記事（TDN+LDA を 1 とした比）', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.q4 = [['TDN+LDA', C.b, 56, '1'], ['Google Blog Search', C.a, 336, '6倍近い']].map(function (r, i) {
      var g = el('g', {}, g4), y = 312 + i * 58;
      T(g, 236, y + 27, r[0], { 'font-size': 16, 'text-anchor': 'end', 'font-weight': i ? 400 : 650, fill: i ? C.ink : C.b });
      var b = el('rect', { x: 256, y: y, width: 0, height: 40, rx: 4, fill: r[1] }, g);
      T(g, 256 + r[2] + 10, y + 27, r[3], { 'font-size': 17, 'font-weight': 650, fill: r[1] });
      return { g: g, b: b, w: r[2] };
    });
    S.p4 = TZ.panel(g4, PX + 20, 130, '利用者 27 人の調査', C.ink, [['Yahoo! Buzz も2つの', 16], ['指標の両方で良い', 16], null, ['そちらは検索の傾向や', 16], ['投票も使う', 16], null, ['TDN+LDA は記事の', 16, C.b], ['本文だけを使う', 16, C.b]]);
    TZ.note(g4, '論文の第4.1節の記述から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['記事を選ぶ', '最適値の 1 − 1/e 倍以上'], ['好みを学ぶ', '平均リグレットが 0 に近づく']],
      venue: 'KDD 2009', title: ['Turning Down the Noise', 'in the Blogosphere'], tsize: 34,
      sub: 'ブログ圏の雑音を減らす', authors: ['Khalid El-Arini, Gaurav Veda, Dafna Shahaf, Carlos Guestrin'], url: 'doi.org/10.1145/1557019.1557056'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (d) { if (d.hot) d.e.setAttribute('fill', H.mix(C.gray, C.a, seg(t, d.t, d.t + 0.5))); });
    S.r1.setAttribute('opacity', seg(t, 2.6, 3.2));
    S.f1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 3.4 + i * 0.3, 3.8 + i * 0.3)); });
    S.p1.setAttribute('opacity', seg(t, 2.2, 2.9));
    var u = (t - 9) / 1.15, F = 0;
    S.b2.forEach(function (b, i) {
      var v = 0;
      for (var r = 0; r < 4; r++) v += (S.k2[r + 1].cov[i] - S.k2[r].cov[i]) * seg(u, r + 0.2, r + 0.8);
      b.setAttribute('height', v * 280); b.setAttribute('y', 364 - v * 280);
    });
    S.l2.forEach(function (g, r) { g.setAttribute('opacity', seg(u, r, r + 0.4)); F += S.k2[r + 1].gain * seg(u, r + 0.2, r + 0.8); });
    S.v2.textContent = F.toFixed(2);
    S.p2.setAttribute('opacity', seg(t, 10.8, 11.5));
    var q = (t - 18) / 0.75, done = 0;
    S.l3.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.7 + i * 0.15, 17.1 + i * 0.15)); });
    S.b3.forEach(function (b, i) {
      var v = S.k3[0][i];
      for (var r = 0; r < 5; r++) v += (S.k3[r + 1][i] - S.k3[r][i]) * seg(q, r + 0.1, r + 0.7);
      b.r.setAttribute('width', v * 420); b.n.setAttribute('x', 360 + v * 420 + 8); b.n.textContent = v.toFixed(2);
    });
    for (var r = 0; r < 5; r++) if (q >= r + 0.4) done = r + 1;
    S.c3.textContent = '更新の回数：' + done;
    S.p3.setAttribute('opacity', seg(t, 17.4, 18.1));
    S.r4.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 24.7 + i * 0.5, 25.2 + i * 0.5)); });
    S.h4.setAttribute('opacity', seg(t, 26.6, 27.1));
    S.q4.forEach(function (o, i) { o.g.setAttribute('opacity', seg(t, 27 + i * 0.6, 27.5 + i * 0.6)); o.b.setAttribute('width', o.w * seg(t, 27 + i * 0.6, 27.8 + i * 0.6)); });
    S.p4.setAttribute('opacity', seg(t, 28.2, 28.9));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
