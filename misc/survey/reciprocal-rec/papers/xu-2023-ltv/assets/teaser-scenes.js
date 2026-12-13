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
// teaser-scenes.js — Xu, Bhandari, Korenkevych, Liu, He, Nikulkov, Zhu, Optimizing Long-term Value for
// Auction-Based Recommender Systems via On-Policy Reinforcement Learning (RecSys 2023). Unofficial explainer.
// Scenes 1-4 are schematics with explainer-chosen toy values (labelled 模式図). Scene 5 quotes Section 5
// of the paper (arXiv v3): alpha = 0.96, 2% (40M users) per arm, six weeks, 4-10% lift.
// Colours: orange = base auction policy (bid x eCVR); blue = modified policy with the SARSA Q estimate.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'オークションでは、<span class="A">入札額 × 予測コンバージョン率</span>が最も高い広告が表示される。その場の価値しか見ていない。', en: '' },
    { ja: 'いまの方策のもとで、表示した後に積み上がる<span class="B">長期のコンバージョン数 Q</span> を、ログから SARSA で見積もる。', en: '' },
    { ja: '2 つを混ぜたスコアで選ぶと勝者が変わることがある。Q が正確なら、もとの方策より悪くならない。', en: '' },
    { ja: '利用者ごとに直近 15 日のやりとりをつなぎ、次のやりとりまでの日数 τ で割り引いて学ぶ。', en: '' },
    { ja: '約 20 億人の推薦システムの 6 週間の A/B テストで、コンバージョンの数と率が 4〜10% 上がった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  // toy candidates: f (bid x eCVR, normalised) and Q (long-run conversions, normalised)
  var CANDS = [['広告 A', 0.92, 0.20], ['広告 B', 0.85, 0.95], ['広告 C', 0.60, 0.55], ['広告 D', 0.40, 0.30]];
  var BX = 200, BW = 300;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    function cands(g, title) {
      T(g, 70, 90, title, { 'font-size': 15, fill: C.muted });
      return CANDS.map(function (c, k) {
        var y = 120 + k * 80;
        T(g, BX - 20, y + 30, c[0], { 'font-size': 16, fill: C.ink, 'text-anchor': 'end' });
        el('rect', { x: BX, y: y + 10, width: BW, height: 32, rx: 4, fill: C.panel }, g);
        return y;
      });
    }

    // ===== scene 1: auction by f =====
    var g1 = S.g[0];
    var ys1 = cands(g1, '候補の広告と f(s,a) = 入札額 × 予測コンバージョン率');
    S.b1 = CANDS.map(function (c, k) {
      var b = el('rect', { x: BX, y: ys1[k] + 10, width: 0, height: 32, rx: 4, fill: C.a }, g1);
      return { b: b, w: BW * c[1], t0: 0.8 + k * 0.4 };
    });
    S.win1 = el('g', {}, g1);
    el('rect', { x: BX - 110, y: ys1[0] + 2, width: 430, height: 48, rx: 10, fill: 'none', stroke: C.a, 'stroke-width': 2.5 }, S.win1);
    T(S.win1, BX + BW + 30, ys1[0] + 32, '表示（落札）', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.p1 = TZ.panel(g1, PX, 300, '', C.ink, [['入札額も予測コンバージョン率も', 15], ['その枠に出したときの', 15], ['目先の価値しか表さない', 15]]);
    TZ.note(g1, '模式図（値は解説者が置いた例）');

    // ===== scene 2: Q per candidate =====
    var g2 = S.g[1];
    var ys2 = cands(g2, '候補の広告と Q(s,a) = 表示した後の長期のコンバージョン数');
    S.b2 = CANDS.map(function (c, k) {
      var b = el('rect', { x: BX, y: ys2[k] + 10, width: 0, height: 32, rx: 4, fill: C.b }, g2);
      return { b: b, w: BW * c[2], t0: 8.8 + k * 0.4 };
    });
    S.p2 = TZ.panel(g2, PX, 150, 'Q を SARSA で見積もる', C.b, [['ログはいまの方策で', 15], ['集めたもの。その方策の', 15], ['価値なら方策オンの', 15], ['SARSA で推定できる', 15], null, ['最適な方策は探さない', 15, C.muted]]);
    TZ.note(g2, '模式図（値は解説者が置いた例）');

    // ===== scene 3: mixed score changes the winner =====
    var g3 = S.g[2];
    var ys3 = cands(g3, '混ぜたスコア (1 − α) f + α Q');
    S.b3 = CANDS.map(function (c, k) {
      var wa = BW * 0.75 * c[1], wb = BW * 0.25 * c[2];
      var ba = el('rect', { x: BX, y: ys3[k] + 10, width: 0, height: 32, fill: C.a, 'fill-opacity': 0.85 }, g3);
      var bb = el('rect', { x: BX + wa, y: ys3[k] + 10, width: 0, height: 32, fill: C.b }, g3);
      return { ba: ba, bb: bb, wa: wa, wb: wb, t0: 16.6 + k * 0.3 };
    });
    S.win3 = el('g', {}, g3);
    el('rect', { x: BX - 110, y: ys3[1] + 2, width: 430, height: 48, rx: 10, fill: 'none', stroke: C.b, 'stroke-width': 2.5 }, S.win3);
    T(S.win3, BX + BW + 30, ys3[1] + 32, '表示', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 150, 'もとの方策より悪くならない', C.b, [['Q が正確なら、すべての', 15], ['状態で V_mod ≥ V_base', 15], ['（命題 1）', 15, C.muted], null, ['推薦が変わった状態では', 15], ['真に大きくなる', 15]]);
    TZ.note(g3, '模式図（見やすさのため α = 0.25 で描いた。論文は α = 0.96）');

    // ===== scene 4: data pipeline =====
    var g4 = S.g[3];
    var D0 = 110, DD = 40;
    T(g4, 70, 90, '利用者ごとのやりとり（1 マス = 1 日）', { 'font-size': 15, fill: C.muted });
    var users = [['利用者 1', [1, 4, 9, 12]], ['利用者 2', [2, 3]], ['利用者 3', [6, 14]]];
    S.c4 = [];
    users.forEach(function (u, k) {
      var y = 130 + k * 90;
      T(g4, D0 - 14, y + 24, u[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      for (var d = 0; d < 16; d++) el('rect', { x: D0 + d * DD, y: y, width: DD - 4, height: 36, rx: 4, fill: C.panel }, g4);
      u[1].forEach(function (d, j) {
        var r = el('rect', { x: D0 + d * DD, y: y, width: DD - 4, height: 36, rx: 4, fill: C.b }, g4);
        S.c4.push({ el: r, t0: 24.6 + (k * 4 + j) * 0.2 });
        if (j > 0) {
          var p = u[1][j - 1], a = el('path', { d: 'M' + (D0 + p * DD + 18) + ' ' + (y - 4) + ' Q ' + (D0 + (p + d) / 2 * DD + 18) + ' ' + (y - 30) + ' ' + (D0 + d * DD + 18) + ' ' + (y - 4), fill: 'none', stroke: C.b, 'stroke-width': 2 }, g4);
          S.c4.push({ el: a, t0: 26.4 + (k * 4 + j) * 0.2 });
        }
      });
    });
    S.t4 = TZ.panel(g4, 70, 420, '', C.ink, [['目標値 = r + γ^τ · Q(s′, a′)（τ = 次のやりとりまでの日数）', 16, C.ink, 600], ['15 日やりとりがなければ終端。0.8^15 ≈ 0.03 なので γ ≈ 0.8 に近い', 15, C.muted]]);
    TZ.note(g4, '模式図（やりとりの日は解説者が置いた例）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['6 週間の A/B テスト（各群 4,000 万人）', 'コンバージョン +4〜10%'], ['混ぜる重み', 'α = 0.96']],
      venue: 'RECSYS 2023', title: ['Optimizing Long-term Value for Auction-Based', 'Recommender Systems via On-Policy RL'], tsize: 28,
      sub: 'オークションで決まる推薦の長期の価値を、方策オンの強化学習で高める',
      authors: ['Ruiyang Xu, Jalaj Bhandari, Dmytro Korenkevych, Fan Liu, Yuchen He,', 'Alex Nikulkov, Zheqing Zhu'], url: 'arxiv.org/abs/2305.13747'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (b) { b.b.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.6))); });
    S.win1.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.2));
    S.b2.forEach(function (b) { b.b.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.6))); });
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.b3.forEach(function (b) {
      b.ba.setAttribute('width', b.wa * H.ease(seg(t, b.t0, b.t0 + 0.6)));
      b.bb.setAttribute('width', b.wb * H.ease(seg(t, b.t0 + 1.4, b.t0 + 2.0)));
    });
    S.win3.setAttribute('opacity', seg(t, 19.4, 20.0));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.c4.forEach(function (c) { c.el.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.3)); });
    S.t4.setAttribute('opacity', seg(t, 28.6, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
