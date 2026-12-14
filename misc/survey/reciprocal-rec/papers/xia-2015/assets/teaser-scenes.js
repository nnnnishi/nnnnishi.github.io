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
// teaser-scenes.js — Xia, Liu, Sun, Chen, Reciprocal Recommendation System for Online Dating
// (ASONAM 2015). Unofficial explainer.
// Scene 1 uses the reply rates of Table 1 (arXiv v2). Scenes 2-3 are schematics; the Jaccard examples
// (1/3 and 2/3) follow the worked example in Section 3.2. Scene 4 summarises the text of Section 5.3
// (no numbers are read from the figures).
// Colours: orange = RECON / HCF baselines and one-sided interest; blue = the proposed CF1-CF4.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'デートサイトでは、送ったメッセージの多くに返事が来ない。推薦する相手は、返事をくれそうでなければならない。', en: '' },
    { ja: '利用者から候補への相性と、候補から利用者への相性を別々に求め、<span class="B">調和平均</span>で 1 つのスコアにする。', en: '' },
    { ja: '同じ相手に送った人どうしは<span class="B">関心</span>が、同じ相手から受け取った人どうしは<span class="B">魅力</span>が似ているとみなす。', en: '' },
    { ja: '4 通りの協調フィルタリングはどれも <span class="A">RECON</span> と <span class="A">HCF</span> を上回った。よく当たる組み合わせは男女で違った。', en: '' },
    { ja: '送受信のグラフから両方向の関心を推定する、オンラインデートの相互推薦の初期の研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function person(g, x, y, lab, male, color) {
    if (male) el('rect', { x: x - 22, y: y - 22, width: 44, height: 44, rx: 8, fill: '#fff', stroke: color || C.ink, 'stroke-width': 1.8 }, g);
    else el('circle', { cx: x, cy: y, r: 23, fill: '#fff', stroke: color || C.ink, 'stroke-width': 1.8 }, g);
    T(g, x, y + 6, lab, { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: bipartite network and reply rates =====
    var g1 = S.g[0];
    T(g1, 70, 80, '男性', { 'font-size': 15, fill: C.muted });
    T(g1, 70, 330, '女性', { 'font-size': 15, fill: C.muted });
    var mx = [150, 260, 370, 480], fx = [150, 260, 370, 480];
    var sends = [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [3, 3], [1, 2], [3, 2]];
    var replies = [[2, 2], [3, 3]];
    S.e1 = [];
    sends.forEach(function (s, k) {
      var l = el('line', { x1: mx[s[0]], y1: 122, x2: fx[s[1]], y2: 278, stroke: C.gray, 'stroke-width': 2.2 }, g1);
      S.e1.push({ el: l, t0: 1.0 + k * 0.25 });
    });
    S.r1 = replies.map(function (r, k) {
      var l = el('line', { x1: fx[r[1]] + 6, y1: 278, x2: mx[r[0]] + 6, y2: 122, stroke: C.b, 'stroke-width': 3.2 }, g1);
      return { el: l, t0: 3.6 + k * 0.4 };
    });
    for (var i = 0; i < 4; i++) { person(g1, mx[i], 100, 'M' + (i + 1), true); person(g1, fx[i], 300, 'F' + (i + 1), false); }
    el('line', { x1: 150, x2: 190, y1: 380, y2: 380, stroke: C.gray, 'stroke-width': 3 }, g1);
    T(g1, 198, 386, '最初のメッセージ', { 'font-size': 14, fill: C.muted });
    el('line', { x1: 340, x2: 380, y1: 380, y2: 380, stroke: C.b, 'stroke-width': 3 }, g1);
    T(g1, 388, 386, '返信', { 'font-size': 14, fill: C.muted });
    S.p1 = TZ.panel(g1, PX, 120, '返信率（論文 Table 1）', C.a, [['男性 → 女性　9.5%', 17, C.ink, 600], ['（158 万通のうち）', 14, C.muted], null, ['女性 → 男性　17.9%', 17, C.ink, 600], ['（33 万通のうち）', 14, C.muted]]);
    TZ.note(g1, '模式図（返信率は論文 Table 1）');

    // ===== scene 2: reciprocal score =====
    var g2 = S.g[1];
    person(g2, 150, 230, 'x', true);
    person(g2, 450, 230, 'y', false);
    S.a2 = el('path', { d: 'M 175 205 Q 300 130 425 205', fill: 'none', stroke: C.b, 'stroke-width': 3 }, g2);
    S.b2 = el('path', { d: 'M 425 255 Q 300 330 175 255', fill: 'none', stroke: C.b, 'stroke-width': 3 }, g2);
    S.ta2 = T(g2, 300, 140, 's(x, y)：x から見た y の相性', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    S.tb2 = T(g2, 300, 340, 's(y, x)：y から見た x の相性', { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
    S.h2 = T(g2, 300, 420, '相互スコア ＝ 2 / ( 1/s(x,y) + 1/s(y,x) )', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 140, '調和平均でまとめる', C.b, [['片方が小さいと', 16], ['スコアも小さくなる', 16], null, ['s は近傍との類似度の平均', 15, C.muted], ['（論文 Algorithm 1）', 15, C.muted]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: interest / attractiveness similarity =====
    var g3 = S.g[2];
    T(g3, 70, 76, '関心の類似度（送った相手の重なり）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    person(g3, 130, 130, 'M1', true); person(g3, 250, 130, 'M2', true);
    var fs3 = [100, 190, 280];
    S.l3a = [];
    [[130, 100], [130, 190], [250, 190], [250, 280]].forEach(function (p, k) {
      S.l3a.push({ el: el('line', { x1: p[0], y1: 152, x2: p[1], y2: 208, stroke: C.gray, 'stroke-width': 2.2 }, g3), t0: 17.0 + k * 0.25 });
    });
    fs3.forEach(function (x, k) { person(g3, x, 230, ['F1', 'F2', 'F3'][k], false, k === 1 ? C.b : null); });
    S.j3a = T(g3, 340, 196, '共通 1 ÷ 合計 3 ＝ 1/3', { 'font-size': 16, 'font-weight': 650, fill: C.b });

    T(g3, 70, 316, '魅力の類似度（受け取った相手の重なり）', { 'font-size': 16, 'font-weight': 600, fill: C.b });
    var ms3 = [100, 190, 280];
    ms3.forEach(function (x, k) { person(g3, x, 364, ['M1', 'M2', 'M3'][k], true, k !== 1 ? C.b : null); });
    S.l3b = [];
    [[100, 130], [100, 250], [190, 130], [280, 130], [280, 250]].forEach(function (p, k) {
      S.l3b.push({ el: el('line', { x1: p[0], y1: 386, x2: p[1], y2: 442, stroke: C.gray, 'stroke-width': 2.2 }, g3), t0: 19.2 + k * 0.25 });
    });
    person(g3, 130, 464, 'F1', false); person(g3, 250, 464, 'F2', false);
    S.j3b = T(g3, 340, 430, '共通 2 ÷ 合計 3 ＝ 2/3', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 140, '同性どうしの類似度', C.b, [['二部グラフでは異性と', 15], ['共通の友人がいない', 15], null, ['送受信の集合の重なりを', 15], ['ジャカード係数で測る', 15], null, ['例は論文 3.2 節による', 14, C.muted]]);
    TZ.note(g3, '模式図（例の数値は論文の本文による）');

    // ===== scene 4: CF1-CF4 and results =====
    var g4 = S.g[3];
    T(g4, 70, 70, '4 通りの組み合わせ（論文 3.3 節）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [
      ['CF1', '双方の魅力', ''],
      ['CF2', '双方の関心', ''],
      ['CF3', '候補 → 利用者の関心 ＋ 利用者の魅力', '女性：K が大きいと最良'],
      ['CF4', '利用者 → 候補の関心 ＋ 候補の魅力', '男性：最良']
    ];
    S.rows4 = rows.map(function (r, k) {
      var y = 100 + k * 62, row = el('g', {}, g4);
      el('rect', { x: 70, y: y, width: 820, height: 50, rx: 8, fill: r[2] ? C.bsoft : C.panel }, row);
      T(row, 92, y + 32, r[0], { 'font-size': 17, 'font-weight': 650, fill: C.b });
      T(row, 160, y + 32, r[1], { 'font-size': 15, fill: C.ink });
      if (r[2]) T(row, 870, y + 32, r[2], { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
      return { row: row, t0: 24.6 + k * 0.5 };
    });
    S.cmp4 = el('g', {}, g4);
    T(S.cmp4, 70, 395, 'RECON（CB1） ＜ 属性の近さ（CB2）　　HCF ＜ CF1〜CF4', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(S.cmp4, 70, 427, '連絡の予測でも、返事まで含めた予測でも同じ向き（男女とも）', { 'font-size': 15, fill: C.muted });
    TZ.note(g4, '論文 5.3 節の記述の要約（図の数値は使っていない）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['返信率', '9.5%（男→女）・17.9%（女→男）'], ['データ', '中国のデートサイトの 20 万人']],
      venue: 'ASONAM 2015', title: ['Reciprocal Recommendation System', 'for Online Dating'], tsize: 30,
      sub: 'オンラインデートのための相互推薦システム', authors: ['Peng Xia, Benyuan Liu, Yizhou Sun, Cindy Chen'], url: 'arxiv.org/abs/1501.06247'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.e1.forEach(function (e) { e.el.setAttribute('opacity', seg(t, e.t0, e.t0 + 0.4)); });
    S.r1.forEach(function (e) { e.el.setAttribute('opacity', seg(t, e.t0, e.t0 + 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.a2.setAttribute('opacity', seg(t, 8.8, 9.4)); S.ta2.setAttribute('opacity', seg(t, 9.0, 9.6));
    S.b2.setAttribute('opacity', seg(t, 10.2, 10.8)); S.tb2.setAttribute('opacity', seg(t, 10.4, 11.0));
    S.h2.setAttribute('opacity', seg(t, 11.8, 12.4));
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));
    S.l3a.forEach(function (e) { e.el.setAttribute('opacity', seg(t, e.t0, e.t0 + 0.4)); });
    S.j3a.setAttribute('opacity', seg(t, 18.4, 19.0));
    S.l3b.forEach(function (e) { e.el.setAttribute('opacity', seg(t, e.t0, e.t0 + 0.4)); });
    S.j3b.setAttribute('opacity', seg(t, 20.8, 21.4));
    S.p3.setAttribute('opacity', seg(t, 21.6, 22.4));
    S.rows4.forEach(function (r) { r.row.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.5)); });
    S.cmp4.setAttribute('opacity', seg(t, 27.4, 28.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
