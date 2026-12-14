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
// teaser-scenes.js — I. Rios, D. Saban, F. Zheng, Improving Match Rates in Dating Markets Through Assortment
// Optimization (Manufacturing & Service Operations Management, 2023). Unofficial explainer.
// Scenes 1-3 are schematics drawn by the explainer (labelled 模式図). The decline in scene 2 is drawn with an
// illustrative slope; only the range 3.2-6.3% per match is from the paper. Scene 4 uses numbers stated in the text
// of the paper (Houston simulation and field experiment).
// Colours: orange = the partner's algorithm / myopic choices and the history effect; blue = DH and its results.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '利用者は毎日数人のプロフィールを見ていいねをする。相手がすでにいいねをしていれば（バックログ）、いいねを返した時点でマッチになる。', en: '' },
    { ja: '最近マッチした数が多いほど、新しい相手にいいねをしにくくなる。マッチ 1 件あたり 3.2〜6.3% 下がる（<span class="A">履歴の効果</span>）。', en: '' },
    { ja: '<span class="B">DH</span> は今日のマッチが明日のいいねを減らす分を罰則項にし、1 期先の線形計画を解いて品揃えに丸める。', en: '' },
    { ja: 'ヒューストンのフィールド実験で、マッチ数は 704 から 890 に増え、差の差で少なくとも 27% の増加だった。', en: '' },
    { ja: '品揃えを、ログインの確率と過去のマッチの影響まで入れて選び、実地でマッチ数を増やした研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function person(g, x, y, label, col) {
    el('circle', { cx: x, cy: y, r: 22, fill: '#fff', stroke: col || C.ink, 'stroke-width': 1.8 }, g);
    T(g, x, y + 6, label, { 'font-size': 16, 'font-weight': 650, 'text-anchor': 'middle', fill: col || C.ink });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: daily assortment and the backlog =====
    var g1 = S.g[0];
    person(g1, 110, 260, 'i');
    T(g1, 110, 310, '今日ログイン', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('rect', { x: 200, y: 120, width: 360, height: 280, rx: 14, fill: C.panel }, g1);
    T(g1, 380, 150, 'i に見せる今日の品揃え（3 人）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.cards1 = [['j', 'バックログ：j は i にいいね済み'], ['k', '新しい相手'], ['l', '新しい相手']].map(function (c, i) {
      var y = 200 + i * 70, gg = el('g', {}, g1);
      el('rect', { x: 220, y: y - 26, width: 320, height: 52, rx: 10, fill: '#fff', stroke: i === 0 ? C.b : C.hair, 'stroke-width': 1.6 }, gg);
      person(gg, 252, y, c[0], i === 0 ? C.b : C.ink);
      T(gg, 290, y + 6, c[1], { 'font-size': 14, fill: i === 0 ? C.b : C.ink });
      return gg;
    });
    S.match1 = el('g', {}, g1);
    el('rect', { x: 210, y: 420, width: 340, height: 44, rx: 22, fill: C.b }, S.match1);
    T(S.match1, 380, 448, 'i が j にいいねを返せばマッチ', { 'font-size': 16, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 150, '違う日のいいねでもマッチ', C.ink, [['j が先に i にいいねをすると、', 15], ['j は i のバックログに入る', 15], null, ['ログインは日ごとの確率で', 15, C.muted], ['決まる', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: history effect =====
    var g2 = S.g[1];
    var X0 = 120, X1 = 540, Y0 = 400, Y1 = 140;
    el('line', { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, (X0 + X1) / 2, Y0 + 44, '前回のセッション以降のマッチの数', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g2, X0, Y1 - 18, 'いいねの確率', { 'font-size': 15, fill: C.muted });
    S.bars2 = [0, 1, 2, 3, 4].map(function (m) {
      var x = X0 + 30 + m * 80, h = 220 * Math.pow(0.95, m);
      T(g2, x + 25, Y0 + 22, String(m), { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      return { r: el('rect', { x: x, y: Y0 - h, width: 50, height: h, fill: m === 0 ? C.gray : C.a }, g2), h: h, t0: 8.6 + m * 0.5 };
    });
    S.p2 = TZ.panel(g2, PX, 150, '履歴の効果', C.a, [['マッチ 1 件ごとに', 15], ['いいねの確率が 3.2〜6.3% 下がる', 15], null, ['2019 年のアルゴリズム変更を', 15, C.muted], ['準実験として推定', 15, C.muted]]);
    TZ.note(g2, '模式図（棒の下がり方は解説者の例。幅は論文の推定）');

    // ===== scene 3: DH =====
    var g3 = S.g[2];
    var steps = [['業務上の制約を満たす表示を先に決める', C.ink], ['1 期先の線形計画：今日の期待マッチ数', C.b], ['＋ 罰則項：今日のマッチが明日のいいねを減らす分（強さ ξ̄）', C.b], ['分数の解を、制約を満たす品揃えに丸める', C.b]];
    S.steps3 = steps.map(function (s, i) {
      var y = 130 + i * 78, gg = el('g', {}, g3);
      el('rect', { x: 70, y: y, width: 520, height: 58, rx: 10, fill: i === 0 ? '#fff' : C.bsoft, stroke: s[1], 'stroke-width': 1.4 }, gg);
      T(gg, 92, y + 36, (i + 1) + '．' + s[0], { 'font-size': 15, fill: C.ink });
      return gg;
    });
    S.p3 = TZ.panel(g3, PX + 10, 150, 'DH（dating heuristics）', C.b, [['Greedy は今日のマッチだけを', 15], ['最大にし、履歴の効果を見ない', 15], null, ['実験では表示の 38.30% を', 15, C.muted], ['DH が自由に選べた', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    T(g4, 70, 70, 'フィールド実験：ヒューストンのマッチ数（1 週間）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var BX = 300, BW = 520, VM = 1000;
    S.bars4 = [['実験前の週', 704, C.a], ['DH の週', 890, C.b]].map(function (r, i) {
      var y = 110 + i * 64;
      T(g4, BX - 14, y + 30, r[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: BX, y: y + 8, width: 0, height: 34, fill: r[2] }, g4);
      var lab = el('text', { x: BX + BW * r[1] / VM + 8, y: y + 32, 'font-size': 15, 'font-weight': 650, fill: r[2] }, g4);
      lab.textContent = String(r[1]);
      return { rect: rect, lab: lab, w: BW * r[1] / VM, t0: 24.6 + i * 0.6 };
    });
    S.did4 = T(g4, BX, 268, '対照 2 都市との差の差：少なくとも +27.13%', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.sim4 = el('g', {}, g4);
    T(S.sim4, 70, 340, 'シミュレーション（ヒューストン、7 日、100 回）での DH の増加', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(S.sim4, 90, 384, '提携企業のアルゴリズムと比べて', { 'font-size': 15, fill: C.ink });
    T(S.sim4, 560, 384, '+42.30%', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    T(S.sim4, 90, 424, 'Greedy と比べて', { 'font-size': 15, fill: C.ink });
    T(S.sim4, 560, 424, '+13.52%', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    TZ.note(g4, '論文本文の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['フィールド実験のマッチ数', '+27% 以上'], ['シミュレーション（既存比）', '+42.30%']],
      venue: 'MANUFACTURING & SERVICE OPERATIONS MANAGEMENT 2023', title: ['Improving Match Rates in Dating Markets', 'Through Assortment Optimization'], tsize: 28,
      sub: '品揃えの最適化でデートアプリのマッチ率を上げる', authors: ['Ignacio Rios, Daniela Saban, Fanyin Zheng'], url: 'doi.org/10.1287/msom.2022.1107'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.cards1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 1.0 + i * 0.6, 1.5 + i * 0.6)); });
    S.match1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.bars2.forEach(function (b) {
      var k = seg(t, b.t0, b.t0 + 0.6);
      b.r.setAttribute('height', b.h * k);
      b.r.setAttribute('y', 400 - b.h * k);
    });
    S.p2.setAttribute('opacity', seg(t, 11.6, 12.4));
    S.steps3.forEach(function (s, i) { s.setAttribute('opacity', seg(t, 16.6 + i * 1.0, 17.2 + i * 1.0)); });
    S.p3.setAttribute('opacity', seg(t, 20.8, 21.6));
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.did4.setAttribute('opacity', seg(t, 26.4, 27.0));
    S.sim4.setAttribute('opacity', seg(t, 27.8, 28.6));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
