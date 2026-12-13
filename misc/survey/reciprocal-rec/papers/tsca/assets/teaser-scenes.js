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
// teaser-scenes.js — Cai, Xue, Zhang, et al., Two-Stage Constrained Actor-Critic for Short Video
// Recommendation (WWW 2023). Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen toy values (labelled 模式図). Scene 4 uses Table 3 of the
// paper (arXiv v3). Colours: orange = RCPO (one summed reward); blue = TSCAC.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '視聴時間は動画ごとに毎回観測されるが、いいね・フォロー・共有はまれにしか起きない。', en: '' },
    { ja: '<span class="A">足して 1 つの価値で学ぶ</span>と、まれな反応の信号が埋もれる。<span class="B">TSCAC</span> は反応ごとに価値を学ぶ。', en: '' },
    { ja: '第 1 段階で反応ごとの方策を学び、第 2 段階で<span class="B">それらから離れすぎない範囲で視聴時間を最大にする</span>。', en: '' },
    { ja: 'オンライン実験では、<span class="A">RCPO</span> より視聴時間が高く、共有も増えた（既定の順位づけとの差）。', en: '' },
    { ja: '主な目的と、まれな補助の反応を、乗数の探索なしで両立させる制約つき強化学習。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: dense vs sparse responses =====
    var g1 = S.g[0];
    var N = 14, X0 = 190, DX = 50;
    T(g1, X0, 92, '見た動画 →', { 'font-size': 15, fill: C.muted });
    var rows = [['視聴時間', null], ['いいね', [3, 11]], ['フォロー', [8]], ['共有', [12]]];
    var wt = [0.6, 0.9, 0.3, 0.7, 0.5, 1.0, 0.4, 0.8, 0.6, 0.3, 0.9, 0.7, 0.5, 0.8];
    S.d1 = [];
    rows.forEach(function (r, k) {
      var y = 140 + k * 80;
      T(g1, X0 - 20, y + 6, r[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
      el('line', { x1: X0, x2: X0 + (N - 1) * DX, y1: y, y2: y, stroke: C.hair, 'stroke-width': 1.5 }, g1);
      for (var i = 0; i < N; i++) {
        var m;
        if (k === 0) m = el('rect', { x: X0 + i * DX - 8, y: y - 30 * wt[i], width: 16, height: 30 * wt[i], fill: C.a }, g1);
        else if (r[1].indexOf(i) >= 0) m = el('circle', { cx: X0 + i * DX, cy: y, r: 9, fill: C.b }, g1);
        else continue;
        S.d1.push({ el: m, t0: 0.8 + i * 0.3 });
      }
    });
    T(g1, X0, 470, '視聴時間：密な信号　　反応：何十本に 1 回のまれな信号', { 'font-size': 16, fill: C.ink, 'font-weight': 600 });
    TZ.note(g1, '模式図');

    // ===== scene 2: one critic vs per-response critics =====
    var g2 = S.g[1];
    function box(g, x, y, w, h, txt, col) {
      el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: '#fff', stroke: col, 'stroke-width': 2 }, g);
      T(g, x + w / 2, y + h / 2 + 6, txt, { 'font-size': 16, fill: col, 'text-anchor': 'middle', 'font-weight': 600 });
    }
    S.l2 = el('g', {}, g2);
    T(S.l2, 60, 90, 'RCPO：報酬を足して 1 つの価値で学ぶ', { 'font-size': 17, 'font-weight': 650, fill: C.a });
    box(S.l2, 60, 120, 380, 60, '視聴時間 + λ₁ いいね + λ₂ フォロー + …', C.a);
    el('line', { x1: 250, x2: 250, y1: 180, y2: 230, stroke: C.a, 'stroke-width': 2 }, S.l2);
    box(S.l2, 150, 230, 200, 60, '価値関数 1 つ', C.a);
    T(S.l2, 60, 340, 'まれな反応の信号が視聴時間に埋もれる', { 'font-size': 15, fill: C.ink });
    T(S.l2, 60, 366, '制約の数だけ乗数を探す必要がある', { 'font-size': 15, fill: C.ink });
    S.r2 = el('g', {}, g2);
    T(S.r2, 520, 90, 'TSCAC：反応ごとに価値を学ぶ', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    ['視聴時間', 'いいね', 'フォロー', '共有'].forEach(function (n, k) {
      box(S.r2, 520, 120 + k * 64, 150, 48, n, C.b);
      el('line', { x1: 670, x2: 720, y1: 144 + k * 64, y2: 144 + k * 64, stroke: C.b, 'stroke-width': 2 }, S.r2);
      box(S.r2, 720, 120 + k * 64, 170, 48, 'V' + (k + 1) + '（割引率 γ' + (k + 1) + '）', C.b);
    });
    T(S.r2, 520, 410, '割引率も反応ごとに変えられる', { 'font-size': 15, fill: C.ink });
    TZ.note(g2, '模式図');

    // ===== scene 3: two stages, policies as distributions over actions =====
    var g3 = S.g[2];
    var AX0 = 80, AX1 = 560, BASE = 400;
    function curve(mu, sd, hgt) {
      var d = '';
      for (var i = 0; i <= 60; i++) {
        var x = AX0 + (AX1 - AX0) * i / 60, u = (i / 60 - mu) / sd;
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (BASE - hgt * Math.exp(-u * u / 2)).toFixed(1);
      }
      return d;
    }
    el('line', { x1: AX0, x2: AX1, y1: BASE, y2: BASE, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, AX1, BASE + 26, '行動 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.s1 = el('g', {}, g3);
    T(S.s1, AX0, 92, '第 1 段階：補助の反応ごとの方策', { 'font-size': 16, 'font-weight': 650, fill: C.muted });
    el('path', { d: curve(0.30, 0.09, 200), fill: 'none', stroke: C.gray, 'stroke-width': 3 }, S.s1);
    el('path', { d: curve(0.45, 0.10, 180), fill: 'none', stroke: C.gray, 'stroke-width': 3, 'stroke-dasharray': '6 5' }, S.s1);
    el('line', { x1: AX0, x2: AX0 + 30, y1: 120, y2: 120, stroke: C.gray, 'stroke-width': 3 }, S.s1);
    T(S.s1, AX0 + 38, 125, 'π_いいね', { 'font-size': 14, fill: C.muted });
    el('line', { x1: AX0 + 130, x2: AX0 + 160, y1: 120, y2: 120, stroke: C.gray, 'stroke-width': 3, 'stroke-dasharray': '6 5' }, S.s1);
    T(S.s1, AX0 + 168, 125, 'π_共有', { 'font-size': 14, fill: C.muted });
    S.free3 = el('path', { d: curve(0.82, 0.07, 220), fill: 'none', stroke: C.a, 'stroke-width': 3 }, g3);
    S.freeL = T(g3, 430, 160, '視聴時間だけを最大化', { 'font-size': 14, fill: C.a });
    S.main3 = el('path', { d: curve(0.52, 0.08, 230), fill: C.b, 'fill-opacity': 0.12, stroke: C.b, 'stroke-width': 3.5 }, g3);
    S.mainL = T(g3, 362, 190, '主方策 π₁', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX - 20, 120, '第 2 段階', C.b, [['視聴時間のアドバンテージを', 15], ['最大にしつつ、', 15], ['各補助の方策との', 15], ['KL ダイバージェンスを抑える', 15], null, ['π* ∝ Π π_i^(λ_i/Σλ) · exp(A₁/Σλ)', 14, C.muted], ['（定理 1）', 14, C.muted]]);
    TZ.note(g3, '模式図（分布の形は解説者が置いた例）');

    // ===== scene 4: Table 3 (online, vs LTR) =====
    var g4 = S.g[3];
    T(g4, 60, 64, 'オンライン実験での LTR との差（論文 Table 3）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var metrics = [['視聴時間', [0.309, 0.117, 0.379], 0.5], ['共有', [-0.707, 5.008, 3.376], 6]];
    var names = ['RCPO', 'Interaction-AC', 'TSCAC'], cols = [C.a, C.muted, C.b];
    S.bars4 = [];
    metrics.forEach(function (m, i) {
      var x0 = 60 + i * 450, zero = x0 + 170, span = 230;
      T(g4, x0, 110, m[0] + '（%）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      el('line', { x1: zero, x2: zero, y1: 130, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
      m[1].forEach(function (v, k) {
        var y = 150 + k * 80, w = v / m[2] * span;
        T(g4, zero - 10 + (v < 0 ? w : 0), y + 30, names[k], { 'font-size': 14, fill: cols[k], 'text-anchor': 'end' });
        var rect = el('rect', { x: zero, y: y + 10, width: 0, height: 32, fill: cols[k] }, g4);
        var lab = el('text', { x: zero + (v > 0 ? w + 6 : 6), y: y + 32, 'font-size': 15, 'font-weight': 600, fill: cols[k] }, g4);
        lab.textContent = (v > 0 ? '+' : '−') + Math.abs(v).toFixed(3);
        S.bars4.push({ rect: rect, lab: lab, w: w, zero: zero, t0: 24.6 + i * 1.4 + k * 0.4 });
      });
    });
    T(g4, 60, 460, 'Interaction-AC は TSCAC の第 1 段階で学ぶ「反応だけの方策」', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文 Table 3 の数値から作図（2 つの指標で横軸の縮尺は異なる）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['視聴時間（対 LTR）', '+0.379%'], ['共有（対 LTR）', '+3.376%']],
      venue: 'WWW 2023', title: ['Two-Stage Constrained Actor-Critic', 'for Short Video Recommendation'], tsize: 32,
      sub: '短尺動画の推薦のための二段階の制約つき actor-critic',
      authors: ['Qingpeng Cai, Zhenghai Xue, Chi Zhang, Wanqi Xue, Shuchang Liu, Ruohan Zhan,', 'Xueliang Wang, Tianyou Zuo, Wentao Xie, Dong Zheng, Peng Jiang, Kun Gai'], url: 'arxiv.org/abs/2302.01680'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.forEach(function (d) { d.el.setAttribute('opacity', seg(t, d.t0, d.t0 + 0.3)); });
    S.l2.setAttribute('opacity', seg(t, 8.4, 9.0));
    S.r2.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.s1.setAttribute('opacity', seg(t, 16.4, 17.0));
    var f = seg(t, 17.6, 18.2) * (1 - 0.7 * seg(t, 19.6, 20.2));
    S.free3.setAttribute('opacity', f); S.freeL.setAttribute('opacity', f);
    S.main3.setAttribute('opacity', seg(t, 19.6, 20.2)); S.mainL.setAttribute('opacity', seg(t, 19.6, 20.2));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.2));
    S.bars4.forEach(function (b) {
      var w = b.w * H.ease(seg(t, b.t0, b.t0 + 0.7));
      b.rect.setAttribute('x', w < 0 ? b.zero + w : b.zero);
      b.rect.setAttribute('width', Math.abs(w));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
