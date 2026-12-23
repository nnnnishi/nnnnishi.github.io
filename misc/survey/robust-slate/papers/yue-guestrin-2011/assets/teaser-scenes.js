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
// teaser-scenes.js — Yue & Guestrin, Linear Submodular Bandits (NeurIPS 2011).
// Unofficial explainer. Scenes 1-3 are schematics with toy numbers made for this page.
// Scene 3 runs LSBGreedy with one article per day (L = 1), four one-topic articles, alpha = lambda = 1,
// and rewards set to their expected values. Scene 4 plots Table 1 of the paper.
// Colours: orange = learning without exploration / the compared methods; blue = LSBGreedy.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">今よさそうな話題だけ</span>を出していると、ほかの好みに気づけない。', en: '' },
    { ja: '反応の確率は、<span class="B">新しく覆った話題</span>の量に関心の重みを掛けた値とみなす。', en: '' },
    { ja: '見込みに<span class="B">不確かさの幅</span>を足し、上限が最も大きい話題を選んで学ぶ。', en: '' },
    { ja: '利用者実験で、<span class="B">LSBGreedy の記事</span>は比べた3つの方法より多く好まれた。', en: '' },
    { ja: '多様なリストを出しながら、わからない関心も試して学べる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 710;

  // scene 1: what is shown on each day (0 world, 1 economy, 2 science)
  var DAYS = [[0, 1, 0, 2], [0, 0, 1, 0], [0, 0, 0, 1], [0, 0, 0, 0], [0, 0, 0, 0]], N1 = ['世界', '経済', '科学'];
  // scene 2: articles, their topic, coverage and the user's interest
  var ART = [['中東の記事', 0, 0.7], ['中東の記事 2', 0, 0.7], ['天気の記事', 1, 0.8]], WS = [0.8, 0.5];
  // scene 3
  var W3 = [0.3, 0.7, 0.5, 0.2], N3 = ['政治', 'スポーツ', '音楽', '料理'], TT = 24;
  function mean(n, w) { return n * w / (1 + n); }
  function width(n) { return 1 / Math.sqrt(1 + n); }
  function run() {
    var n = [0, 0, 0, 0], out = [];
    for (var t = 0; t < TT; t++) {
      var b = -1, bv = -1;
      W3.forEach(function (w, i) { var u = mean(n[i], w) + width(n[i]); if (u > bv + 1e-9) { bv = u; b = i; } });
      out.push({ n: n.slice(), pick: b }); n[b]++;
    }
    out.push({ n: n.slice(), pick: -1 });
    return out;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1 =====
    var g1 = S.g[0];
    T(g1, 140, 62, '毎日見せる4件の話題', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.d1 = DAYS.map(function (d, i) {
      var g = el('g', {}, g1), y = 82 + i * 66;
      T(g, 124, y + 33, (i + 1) + '日目', { 'font-size': 16, 'text-anchor': 'end', fill: C.muted });
      d.forEach(function (k, j) {
        el('rect', { x: 140 + j * 128, y: y, width: 114, height: 52, rx: 8, fill: k ? C.panel : '#FCEBDF', stroke: k ? C.gray : C.a, 'stroke-width': 1.6 }, g);
        T(g, 197 + j * 128, y + 32, N1[k], { 'font-size': 17, 'font-weight': k ? 400 : 600, 'text-anchor': 'middle', fill: k ? C.muted : C.a });
      });
      return g;
    });
    S.n1 = T(g1, 140, 440, '好きなはずの「音楽」は、一度も出ていない', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, '試さない学習', C.a, [['反応は、見せた記事に', 16], ['ついてしか得られない', 16], null, ['わからない話題も、', 16], ['ときどき試す必要がある', 16]]);
    TZ.note(g1, '模式図');

    // ===== scene 2 =====
    var g2 = S.g[1], miss = [1, 1];
    T(g2, 330, 66, '新しい被覆', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: C.b });
    T(g2, 450, 66, '関心の重み', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
    T(g2, 590, 66, '反応の確率', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
    S.r2 = ART.map(function (a, i) {
      var g = el('g', {}, g2), y = 86 + i * 108, inc = miss[a[1]] * a[2]; miss[a[1]] *= 1 - a[2];
      el('rect', { x: 70, y: y, width: 600, height: 88, rx: 10, fill: '#fff', stroke: C.hair, 'stroke-width': 1.8 }, g);
      T(g, 92, y + 52, (i + 1) + '. ' + a[0], { 'font-size': 18, 'font-weight': 600, fill: C.ink });
      T(g, 330, y + 54, inc.toFixed(2), { 'font-size': 24, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
      T(g, 390, y + 53, '×', { 'font-size': 20, 'text-anchor': 'middle', fill: C.muted });
      T(g, 450, y + 54, WS[a[1]].toFixed(1), { 'font-size': 24, 'text-anchor': 'middle', fill: C.ink });
      T(g, 516, y + 53, '＝', { 'font-size': 18, 'text-anchor': 'middle', fill: C.muted });
      T(g, 590, y + 56, (inc * WS[a[1]]).toFixed(2), { 'font-size': 28, 'font-weight': 700, 'text-anchor': 'middle', fill: C.ink });
      return g;
    });
    S.t2 = T(g2, 70, 448, '同じ話題の2件目は、新しく覆う分が少ないので反応されにくい', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 140, '反応のモデル', C.b, [['関心の重みは、', 16], ['システムにはわからない', 16], null, ['増分について線形なので', 16], ['線形回帰で推定できる', 16]]);
    TZ.note(g2, '小さな数値例による模式図');

    // ===== scene 3 =====
    var g3 = S.g[2]; S.k3 = run();
    T(g3, 70, 58, '棒：見込み　縦線：不確かさの幅', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    [0, 0.5, 1].forEach(function (v) {
      var y = 360 - v * 260;
      el('line', { x1: 110, x2: 650, y1: y, y2: y, stroke: v ? C.hair : C.ink, 'stroke-width': v ? 1 : 1.5 }, g3);
      T(g3, 100, y + 5, v.toFixed(1), { 'font-size': 15, 'text-anchor': 'end', fill: C.muted });
    });
    S.b3 = W3.map(function (w, i) {
      var x = 134 + i * 132, o = {};
      o.r = el('rect', { x: x, y: 360, width: 84, height: 0, rx: 5, fill: C.gray }, g3);
      o.l = el('path', { d: '', fill: 'none', stroke: C.ink, 'stroke-width': 2.5 }, g3);
      T(g3, x + 42, 386, N3[i], { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
      o.n = el('text', { x: x + 42, y: 412, 'font-size': 15, 'text-anchor': 'middle', fill: C.muted }, g3);
      return o;
    });
    S.c3 = el('text', { x: 110, y: 456, 'font-size': 17, 'font-weight': 600, fill: C.b }, g3);
    S.p3 = TZ.panel(g3, PX, 130, 'LSBGreedy', C.b, [['まだ見せていない話題は', 16], ['幅が広く、上限が高い', 16], null, ['見せるほど幅が縮み、', 16], ['好まれる話題に落ち着く', 16], null, ['論文では、これを L 件', 16, C.muted], ['分、1件ずつ繰り返す', 16, C.muted]]);
    TZ.note(g3, '模式図（1日1件、反応は期待値で置いた例）');

    // ===== scene 4 =====
    var g4 = S.g[3];
    T(g4, 70, 62, '好きと答えた記事のうち、LSBGreedy が選んだ割合', { 'font-size': 17, 'font-weight': 600, fill: C.ink });
    S.r4 = [['個人化なし', 0.63, '63%', '24 人中 24 人で勝ち', '+1.07 件'], ['乗法的重み更新', 0.57, '57%', '26 人中 24 人で勝ち', '+0.54 件'], ['RankLinUCB', 0.57, '57%', '27 人中 21 人で勝ち', '+0.58 件']].map(function (r, i) {
      var g = el('g', {}, g4), y = 88 + i * 112;
      T(g, 210, y + 36, r[0], { 'font-size': 16, 'text-anchor': 'end', fill: C.ink });
      el('rect', { x: 226, y: y + 8, width: 440, height: 44, rx: 4, fill: '#FCEBDF' }, g);
      var b = el('rect', { x: 226, y: y + 8, width: 0, height: 44, rx: 4, fill: C.b }, g);
      var l = T(g, 240, y + 37, r[2], { 'font-size': 20, 'font-weight': 700, fill: '#fff' });
      T(g, 226, y + 78, r[3] + '、1日あたり ' + r[4], { 'font-size': 15, fill: C.muted });
      return { g: g, b: b, l: l, w: r[1] * 440 };
    });
    el('path', { d: 'M446 90 V146 M446 202 V258 M446 314 V370', stroke: C.ink, 'stroke-width': 1.5, fill: 'none' }, g4);
    T(g4, 446, 86, '50%', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    S.p4 = TZ.panel(g4, PX, 130, '10 日間の利用者実験', C.ink, [['2つの方法が選んだ記事を', 16], ['混ぜて、同じ人に見せる', 16], null, ['両方が選んだ記事は', 16], ['半分ずつ数える', 16], null, ['3つの比較はどれも有意', 16], ['（信頼水準 95%）', 16]]);
    TZ.note(g4, '論文の Table 1 から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['選び方', '見込み ＋ 不確かさの幅'], ['損失の合計の上限（対数の項を除く）', '日数と件数の平方根に比例']],
      venue: 'NeurIPS 2011', title: ['Linear Submodular Bandits and their', 'Application to Diversified Retrieval'], tsize: 32,
      sub: '線形劣モジュラバンディットと、多様な検索への応用', authors: ['Yisong Yue, Carlos Guestrin'], url: 'proceedings.neurips.cc'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.7, 1.3 + i * 0.7)); });
    S.n1.setAttribute('opacity', seg(t, 4.6, 5.2));
    S.p1.setAttribute('opacity', seg(t, 2.4, 3.1));
    S.r2.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 8.7 + i * 1.1, 9.3 + i * 1.1)); });
    S.t2.setAttribute('opacity', seg(t, 12.2, 12.8));
    S.p2.setAttribute('opacity', seg(t, 9.4, 10.1));
    // scene 3: one day every 0.2 s from 17
    var u = H.clamp((t - 17) / 4.6) * TT, r = Math.min(TT, Math.floor(u)), st = S.k3[r];
    S.b3.forEach(function (o, i) {
      var m = mean(st.n[i], W3[i]), h = width(st.n[i]), y = function (v) { return 360 - H.clamp(v) * 260; }, x = 176 + i * 132, on = t > 16.8 && st.pick === i;
      o.r.setAttribute('height', m * 260); o.r.setAttribute('y', y(m)); o.r.setAttribute('fill', on || (st.pick < 0 && i === 1) ? C.b : C.gray);
      o.l.setAttribute('d', 'M' + x + ' ' + y(m + h) + ' V' + y(m - h) + ' M' + (x - 12) + ' ' + y(m + h) + ' h24');
      o.l.setAttribute('stroke', on ? C.b : C.ink);
      o.n.textContent = st.n[i] + ' 回';
    });
    S.c3.textContent = r + ' 日見せたあと';
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.5));
    S.r4.forEach(function (o, i) {
      var a = 24.8 + i * 0.9;
      o.g.setAttribute('opacity', seg(t, a, a + 0.4)); o.b.setAttribute('width', o.w * seg(t, a + 0.2, a + 1)); o.l.setAttribute('opacity', seg(t, a + 0.6, a + 1));
    });
    S.p4.setAttribute('opacity', seg(t, 27.4, 28.1));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
