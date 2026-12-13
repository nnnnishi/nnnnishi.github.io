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
// teaser-scenes.js — Cai, Liu, et al., Reinforcing User Retention in a Billion Scale Short Video
// Recommender System (WWW 2023 Companion). Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen toy values (labelled 模式図). Scene 4 uses Table 1 of the
// paper (arXiv v3); scene 5 uses the converged live gaps quoted in Section 5.
// Colours: orange = CEM / TD3 and immediate feedback; blue = RLUR.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '利用者はアプリを開いて動画を何度も求め、閉じる。継続の報酬は<span class="B">次に開くまでの時間</span>で、セッションの最後にしか届かない。', en: '' },
    { ja: '行動は 8 つの予測スコアを混ぜる重み。混ぜたスコアの上位 6 本を見せる。', en: '' },
    { ja: '継続の報酬はぶれる・よく使う人に偏る・遅れて届く。RLUR はそれぞれに対策を入れる。', en: '' },
    { ja: 'KuaiRand のシミュレータでは、戻るまでの日数が <span class="A">CEM</span> の 2.036 から <span class="B">RLUR</span> の 1.892 に減った。', en: '' },
    { ja: 'Kuaishou のオンライン実験では、CEM と比べて DAU が 0.2%、翌日の継続率が 0.053% 上がった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: sessions on a timeline =====
    var g1 = S.g[0];
    T(g1, 60, 110, '時間 →', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 60, x2: 900, y1: 200, y2: 200, stroke: C.hair, 'stroke-width': 2 }, g1);
    var sess = [[80, 4], [470, 3]];
    S.req1 = [];
    sess.forEach(function (s, k) {
      var w = s[1] * 48 + 20;
      el('rect', { x: s[0], y: 160, width: w, height: 80, rx: 10, fill: C.panel }, g1);
      T(g1, s[0] + 10, 150, 'セッション ' + (k === 0 ? 'i' : 'i+1'), { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
      for (var r = 0; r < s[1]; r++) {
        var x = s[0] + 18 + r * 48;
        var rc = el('rect', { x: x, y: 180, width: 36, height: 40, rx: 6, fill: '#fff', stroke: C.a, 'stroke-width': 1.8 }, g1);
        S.req1.push({ el: rc, t0: 0.8 + (k * 5 + r) * 0.4 });
      }
    });
    T(g1, 98, 270, '要求ごとに 6 本の動画', { 'font-size': 14, fill: C.a });
    T(g1, 98, 292, '目先の反応（視聴時間・いいね…）', { 'font-size': 14, fill: C.a });
    S.gap1 = el('g', {}, g1);
    el('line', { x1: 290, x2: 466, y1: 330, y2: 330, stroke: C.b, 'stroke-width': 3, 'marker-end': '' }, S.gap1);
    el('line', { x1: 290, x2: 290, y1: 318, y2: 342, stroke: C.b, 'stroke-width': 3 }, S.gap1);
    el('line', { x1: 466, x2: 466, y1: 318, y2: 342, stroke: C.b, 'stroke-width': 3 }, S.gap1);
    T(S.gap1, 378, 368, '戻るまでの時間 T(s_i)', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.gap1, 378, 392, '最後の要求の報酬になる', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, 80, 440, '', C.ink, [['目的：戻るまでの時間の割引和 Σ γ^(i−1) T(s_i) を小さくする', 16, C.ink, 600]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: action = weights over 8 scores =====
    var g2 = S.g[1];
    var names = ['視聴時間', '短い視聴', '長い視聴', 'いいね', 'フォロー', '転送', 'コメント', 'プロフィール'];
    var wts = [3.2, 0.6, 2.4, 1.5, 2.8, 0.9, 1.2, 0.4];
    T(g2, 70, 80, '行動 a：8 つの予測モデルのスコアに掛ける重み（各 0〜4）', { 'font-size': 15, fill: C.muted });
    S.w2 = names.map(function (n, k) {
      var y = 104 + k * 40;
      T(g2, 180, y + 22, n, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      el('rect', { x: 195, y: y + 6, width: 240, height: 22, rx: 4, fill: C.panel }, g2);
      var b = el('rect', { x: 195, y: y + 6, width: 0, height: 22, rx: 4, fill: C.b }, g2);
      return { b: b, w: 240 * wts[k] / 4, t0: 8.6 + k * 0.25 };
    });
    S.p2 = TZ.panel(g2, PX - 40, 140, 'スコアを混ぜて並べる', C.b, [['f(a, x_j) = Σ_k a_k x_jk', 16], null, ['上位 6 本を見せる', 16], null, ['重みは利用者の状態ごとに', 15, C.muted], ['actor が出す', 15, C.muted]]);
    TZ.note(g2, '模式図（重みの値は解説者が置いた例）');

    // ===== scene 3: three challenges =====
    var g3 = S.g[2];
    var ch = [
      ['不確実性', '戻る時間は推薦の外の要因でもぶれる', '予測の戻る時間で割って正規化し、上限 3 で切る'],
      ['バイアス', 'よく使う人ほど戻る時間が短い', 'よく使う人とそうでない人で方策を分ける'],
      ['遅れ', '報酬が数時間から数日遅れて届く', '方策のずれが大きい標本の重みを下げる（柔らかい正則化）']
    ];
    S.c3 = ch.map(function (c, k) {
      var y = 70 + k * 140, gg = el('g', {}, g3);
      el('rect', { x: 60, y: y, width: 840, height: 116, rx: 12, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, gg);
      T(gg, 84, y + 40, c[0], { 'font-size': 18, 'font-weight': 650, fill: C.ink });
      T(gg, 240, y + 40, c[1], { 'font-size': 16, fill: C.a });
      T(gg, 240, y + 82, '→ ' + c[2], { 'font-size': 16, 'font-weight': 600, fill: C.b });
      return { g: gg, t0: 16.6 + k * 1.6 };
    });
    TZ.note(g3, '論文 3.3〜3.5 節の要約');

    // ===== scene 4: Table 1 =====
    var g4 = S.g[3];
    T(g4, 70, 64, '戻るまでの日数（小さいほど良い、論文 Table 1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 330, X1 = 820, V0 = 1.8, V1 = 2.1;
    function sx(v) { return X0 + (v - V0) / (V1 - V0) * (X1 - X0); }
    var rows = [['CEM', 2.036, C.a], ['TD3', 2.009, C.a], ['RLUR（naive, γ=0）', 2.001, C.muted], ['RLUR（naive, γ=0.9）', 1.961, C.muted], ['RLUR', 1.892, C.b]];
    [1.8, 1.9, 2.0, 2.1].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 92, y2: 400, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: sx(v), y: 422, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v.toFixed(1);
    });
    el('line', { x1: X0, x2: X0, y1: 92, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.bars4 = rows.map(function (r, k) {
      var y = 100 + k * 60;
      T(g4, X0 - 12, y + 28, r[0], { 'font-size': 15, fill: r[2], 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 8, width: 0, height: 30, fill: r[2] }, g4);
      var lab = el('text', { x: sx(r[1]) + 8, y: y + 29, 'font-size': 15, 'font-weight': 600, fill: r[2] }, g4);
      lab.textContent = r[1].toFixed(3);
      return { rect: rect, lab: lab, w: sx(r[1]) - X0, t0: 24.6 + k * 0.5 };
    });
    T(g4, 70, 470, '翌日の継続率は 0.587（CEM）→ 0.618（RLUR）', { 'font-size': 16, fill: C.ink });
    TZ.note(g4, '論文 Table 1 の数値から作図（横軸は 1.8 から）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['オンライン実験の DAU（対 CEM）', '+0.2%'], ['翌日の継続率（対 CEM）', '+0.053%']],
      venue: 'WWW 2023 COMPANION', title: ['Reinforcing User Retention in a Billion', 'Scale Short Video Recommender System'], tsize: 30,
      sub: '短尺動画の推薦で利用者の継続を強化学習で高める', authors: ['Qingpeng Cai, Shuchang Liu, Xueliang Wang, Tianyou Zuo, Wentao Xie,', 'Bin Yang, Dong Zheng, Peng Jiang, Kun Gai'], url: 'arxiv.org/abs/2302.01724'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.req1.forEach(function (r) { r.el.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.3)); });
    S.gap1.setAttribute('opacity', seg(t, 3.8, 4.4));
    S.p1.setAttribute('opacity', seg(t, 5.2, 5.8));
    S.w2.forEach(function (w) { w.b.setAttribute('width', w.w * H.ease(seg(t, w.t0, w.t0 + 0.6))); });
    S.p2.setAttribute('opacity', seg(t, 11.0, 11.8));
    S.c3.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.6)); });
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
