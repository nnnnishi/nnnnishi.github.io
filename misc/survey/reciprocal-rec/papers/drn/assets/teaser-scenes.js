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
// teaser-scenes.js — Zheng et al., DRN: A Deep Reinforcement Learning Framework for News Recommendation
// (WWW 2018). Unofficial explainer.
// Scenes 1 and 3 are schematics (labelled 模式図). Scene 2 computes the activeness curve from the constants of
// the paper (S0 = 0.5, Sa = 0.32, lambda0 = 1.2e-5 /s, cap 1) with explainer-chosen return times.
// Scene 4 uses the online CTR of Table 5 of the paper.
// Colours: orange = baselines / epsilon-greedy; blue = DRN (DDQN+U+DBGD).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '利用者の要求ごとに記事のリストを返し、<span class="B">その時点と将来のクリック</span>をあわせた価値 Q を学ぶ。', en: '' },
    { ja: '利用者の活動度は戻ってくるたびに 0.32 上がり、時間とともに下がる。これを報酬に 0.05 の重みで足す。', en: '' },
    { ja: '探索は、重みを少しずらしたネットワークのリストと混ぜて見せ、よかったほうへ重みを動かす（DBGD）。', en: '' },
    { ja: '1 か月のオンライン実験で、<span class="B">DRN</span> のクリック率は 0.0113 と、比べた手法の中で最も高かった。', en: '' },
    { ja: '将来のクリックと利用者の再訪を報酬に入れた深層強化学習の推薦を、実サービスで評価した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function box(g, x, y, w, h, label, color, fill) {
    var b = el('g', {}, g);
    el('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: fill || '#fff', stroke: color, 'stroke-width': 2 }, b);
    T(b, x + w / 2, y + h / 2 + 6, label, { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: color === C.hair ? C.ink : color });
    return b;
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var a = el('g', {}, g);
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, 'stroke-width': 2 }, a);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 9;
    el('path', { d: 'M' + x2 + ' ' + y2 + 'L' + (x2 - s * Math.cos(ang - 0.45)) + ' ' + (y2 - s * Math.sin(ang - 0.45)) + 'L' + (x2 - s * Math.cos(ang + 0.45)) + ' ' + (y2 - s * Math.sin(ang + 0.45)) + 'Z', fill: color }, a);
    return a;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: the loop =====
    var g1 = S.g[0];
    S.s1 = [
      box(g1, 80, 110, 160, 60, '利用者', C.ink),
      box(g1, 380, 110, 200, 60, 'DQN（エージェント）', C.b, C.bsoft),
      box(g1, 380, 300, 200, 60, '記憶（経験再生）', C.muted)
    ];
    S.s1.push(arrow(g1, 240, 130, 378, 130, C.ink));
    S.s1.push(T(g1, 310, 120, '要求', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }));
    S.s1.push(arrow(g1, 380, 155, 242, 155, C.b));
    S.s1.push(T(g1, 310, 182, '上位 k 件', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' }));
    S.s1.push(arrow(g1, 160, 172, 380, 320, C.ink));
    S.s1.push(T(g1, 170, 270, 'クリック・再訪', { 'font-size': 14, fill: C.muted }));
    S.s1.push(arrow(g1, 480, 298, 480, 172, C.muted));
    S.s1.push(T(g1, 490, 240, '60 分ごとに学び直す', { 'font-size': 14, fill: C.muted }));
    S.eq1 = T(g1, 80, 440, 'Q(s, a) = その時点の報酬 ＋ γ × 将来の報酬（γ = 0.4）', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.p1 = TZ.panel(g1, PX, 120, 'Q ネットワーク', C.b, [['dueling の構造', 15], ['V(s)：利用者と文脈', 15], ['A(s, a)：記事も含めた', 15], ['特徴', 15], null, ['目標値は Double DQN', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: activeness curve with the paper's constants =====
    var g2 = S.g[1];
    var X0 = 90, X1 = 600, Y0 = 400, Y1 = 120, HMAX = 96;
    function sx(h) { return X0 + h / HMAX * (X1 - X0); }
    function sy(v) { return Y0 - v * (Y0 - Y1); }
    el('line', { x1: X0, x2: X1, y1: Y0, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, x2: X0, y1: Y0, y2: Y1 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    [0, 0.5, 1].forEach(function (v) { T(g2, X0 - 8, sy(v) + 5, String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); });
    el('line', { x1: X0, x2: X1, y1: sy(1), y2: sy(1), stroke: C.hair, 'stroke-width': 1, 'stroke-dasharray': '4 4' }, g2);
    [0, 24, 48, 72, 96].forEach(function (h) { T(g2, sx(h), Y0 + 22, h + ' 時間', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g2, X0, 96, '利用者の活動度', { 'font-size': 15, fill: C.muted });
    var lam = 1.2e-5 * 3600, returns = [20, 26, 30, 70], v = 0.5, d = 'M' + sx(0) + ' ' + sy(v), last = 0;
    S.ret2 = [];
    returns.forEach(function (r) {
      for (var h = last + 1; h <= r; h++) d += 'L' + sx(h) + ' ' + sy(v * Math.exp(-lam * (h - last)));
      v = Math.min(1, v * Math.exp(-lam * (r - last)) + 0.32);
      d += 'L' + sx(r) + ' ' + sy(v);
      S.ret2.push(el('circle', { cx: sx(r), cy: sy(v), r: 5, fill: C.b }, g2));
      last = r;
    });
    for (var h = last + 1; h <= HMAX; h++) d += 'L' + sx(h) + ' ' + sy(v * Math.exp(-lam * (h - last)));
    S.curve2 = el('path', { d: d, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g2);
    var len = 2000; S.curve2.setAttribute('stroke-dasharray', len); S.len2 = len;
    S.p2 = TZ.panel(g2, PX, 120, '生存時間モデル', C.b, [['初期値 S₀ = 0.5', 15], ['戻るたびに ＋0.32', 15], ['ハザード λ₀ = 1.2×10⁻⁵/秒', 15], ['で下がる。上限は 1', 15], null, ['報酬 = クリック', 15, C.ink], ['　＋ 0.05 × 活動度', 15, C.ink]]);
    TZ.note(g2, '論文の定数から解説者が計算（戻ってくる時刻は解説者が置いた例）');

    // ===== scene 3: DBGD =====
    var g3 = S.g[2];
    S.s3a = box(g3, 70, 100, 170, 56, 'いまの Q（W）', C.b, C.bsoft);
    S.s3b = box(g3, 70, 300, 170, 56, '探索用 Q̃（W̃）', C.muted);
    S.s3c = T(g3, 155, 230, 'W̃ = W + 0.1·rand(−1,1)·W', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s3c2 = arrow(g3, 155, 160, 155, 210, C.muted);
    S.s3c3 = arrow(g3, 155, 240, 155, 296, C.muted);
    // two lists and the interleaved list
    var LA = ['a1', 'a2', 'a3', 'a4'], LB = ['b1', 'b2', 'b3', 'b4'], MIX = ['a1', 'b1', 'b2', 'a2', 'a3'];
    S.l3 = [];
    LA.forEach(function (s, k) { S.l3.push({ g: box(g3, 290 + k * 48, 106, 42, 44, s, C.b), t: 17.0 + k * 0.15 }); });
    LB.forEach(function (s, k) { S.l3.push({ g: box(g3, 290 + k * 48, 306, 42, 44, s, C.muted), t: 17.4 + k * 0.15 }); });
    T(g3, 290, 228, '交互に混ぜて見せる →', { 'font-size': 14, fill: C.ink });
    S.m3 = [];
    MIX.forEach(function (s, k) { S.m3.push({ g: box(g3, 520, 96 + k * 54, 60, 44, s, s[0] === 'a' ? C.b : C.muted), t: 18.6 + k * 0.3 }); });
    S.p3 = TZ.panel(g3, 680, 120, 'DBGD の更新', C.b, [['Q̃ の記事がよいフィード', 15], ['バックを得たら', 15], ['W ← W + 0.05·W̃', 15, C.b], ['そうでなければそのまま', 15], null, ['ε-greedy のように無関係な', 15, C.a], ['記事を混ぜずに探索する', 15, C.a]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: online CTR (Table 5) =====
    var g4 = S.g[3];
    T(g4, 70, 60, 'オンラインのクリック率（論文 Table 5、上位 20 件の推薦）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [['LR', 0.0059], ['FM', 0.0072], ['W&D', 0.0052], ['LinUCB', 0.0075], ['HLinUCB', 0.0085], ['DN', 0.0100], ['DDQN', 0.0111], ['DDQN+U', 0.0089], ['DDQN+U+EG', 0.0083], ['DRN（DDQN+U+DBGD）', 0.0113]];
    var BX0 = 260, BX1 = 760, VM = 0.0125;
    el('line', { x1: BX0, x2: BX0, y1: 82, y2: 82 + rows.length * 38, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.bars4 = [];
    rows.forEach(function (r, i) {
      var y = 86 + i * 38, base = i < 5, last = i === rows.length - 1, col = last ? C.b : base ? C.a : C.muted;
      T(g4, BX0 - 10, y + 21, r[0], { 'font-size': 14, fill: col, 'text-anchor': 'end', 'font-weight': last ? 650 : 400 });
      var rect = el('rect', { x: BX0, y: y + 5, width: 0, height: 24, fill: col, 'fill-opacity': base || last ? 1 : 0.6 }, g4);
      var lab = el('text', { x: BX0 + r[1] / VM * (BX1 - BX0) + 6, y: y + 22, 'font-size': 14, 'font-weight': 600, fill: col }, g4);
      lab.textContent = r[1].toFixed(4);
      S.bars4.push({ rect: rect, lab: lab, w: r[1] / VM * (BX1 - BX0), t0: 24.6 + i * 0.3 });
    });
    TZ.note(g4, '論文 Table 5 の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['オンラインのクリック率', '0.0113（最も高い）'], ['リストの類似度 ILS', '0.1216（最も多様）']],
      venue: 'WWW 2018', title: ['DRN: A Deep Reinforcement Learning', 'Framework for News Recommendation'], tsize: 30,
      sub: 'ニュースの推薦のための深層強化学習の枠組み', authors: ['Guanjie Zheng, Fuzheng Zhang, Zihan Zheng, Yang Xiang,', 'Nicholas Jing Yuan, Xing Xie, Zhenhui Li'], url: 'doi.org/10.1145/3178876.3185994'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1.forEach(function (e, k) { e.setAttribute('opacity', seg(t, 0.8 + k * 0.35, 1.2 + k * 0.35)); });
    S.eq1.setAttribute('opacity', seg(t, 4.8, 5.4));
    S.p1.setAttribute('opacity', seg(t, 5.6, 6.2));
    S.curve2.setAttribute('stroke-dashoffset', S.len2 * (1 - seg(t, 8.6, 12.6)));
    S.ret2.forEach(function (c, k) { c.setAttribute('opacity', seg(t, 9.4 + k * 0.7, 9.8 + k * 0.7)); });
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.2));
    S.s3b.setAttribute('opacity', seg(t, 16.6, 17.0));
    [S.s3c, S.s3c2, S.s3c3].forEach(function (e) { e.setAttribute('opacity', seg(t, 16.4, 16.9)); });
    S.l3.forEach(function (l) { l.g.setAttribute('opacity', seg(t, l.t, l.t + 0.3)); });
    S.m3.forEach(function (m) { m.g.setAttribute('opacity', seg(t, m.t, m.t + 0.3)); });
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
