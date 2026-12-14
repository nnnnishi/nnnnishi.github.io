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
// teaser-scenes.js — Abel, Benczúr, Kohlsdorf, Larson, Pálovics, RecSys Challenge 2016: Job Recommendations
// (RecSys 2016). Unofficial explainer.
// Scene 1 is a schematic. Scene 2 uses the dataset sizes in Table 1 of Pacuk et al. (arXiv:1612.00959v1).
// Scene 3 follows the scoring function published by the organisers (recsyschallenge/2016, EvaluationMeasure.md).
// Scene 4 uses the participation numbers in the abstract of the overview paper.
// Colours: orange = what the data and the score do not cover; blue = the task, the score and its parts.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'XING の利用者が<span class="B">次の 1 週間に反応する求人</span>を当てる。クリック、ブックマーク、応募ボタンのクリックが正解になる。', en: '' },
    { ja: '3 か月分の表示 10 億件と行動 883 万件、利用者 150 万人、求人 136 万件。人工の利用者と行動を混ぜて匿名化してある。', en: '' },
    { ja: '対象の 15 万人に 30 件まで並べ、<span class="B">上位の適合率・再現率・当たりの有無</span>を重みづけて足す。1 人あたり最大 100 点。', en: '' },
    { ja: '4 か月で 366 チームが登録し、119 チームが 4,232 回の解を提出した。順位は最後の数日まで決まらなかった。', en: '' },
    { ja: '求人の推薦を大規模な実データで比べる場を作ったコンテスト。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: the task =====
    var g1 = S.g[0];
    el('circle', { cx: 120, cy: 250, r: 30, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, g1);
    T(g1, 120, 256, '利用者', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    S.j1 = [];
    var kinds = [['クリック', C.b], ['ブックマーク', C.b], ['応募ボタン', C.b], ['削除', C.a], ['', C.gray]];
    for (var i = 0; i < 5; i++) {
      var y = 110 + i * 70, gg = el('g', {}, g1);
      el('rect', { x: 300, y: y - 24, width: 110, height: 48, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }, gg);
      T(gg, 355, y + 6, '求人 ' + (i + 1), { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
      el('line', { x1: 152, y1: 250, x2: 298, y2: y, stroke: kinds[i][1], 'stroke-width': kinds[i][0] ? 2.6 : 1.5, 'stroke-dasharray': kinds[i][0] ? '' : '5 5' }, gg);
      if (kinds[i][0]) T(gg, 425, y + 6, kinds[i][0], { 'font-size': 14, fill: kinds[i][1], 'font-weight': 600 });
      S.j1.push({ el: gg, t0: 1.0 + i * 0.5 });
    }
    S.p1 = TZ.panel(g1, PX, 140, '翌週の反応を当てる', C.b, [['青の 3 種類が正解（良い反応）', 15], ['削除は負の反応', 15, C.a], null, ['採用側の反応は', 15, C.muted], ['正解に入らない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: data size (log scale) =====
    var g2 = S.g[1];
    T(g2, 70, 70, '学習データの規模（対数目盛り）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 260, X1 = 780, L0 = 5, L1 = 9.2;
    function sx(v) { return X0 + (Math.log10(v) - L0) / (L1 - L0) * (X1 - X0); }
    [1e5, 1e6, 1e7, 1e8, 1e9].forEach(function (v, k) {
      el('line', { x1: sx(v), x2: sx(v), y1: 92, y2: 430, stroke: C.hair, 'stroke-width': 1 }, g2);
      el('text', { x: sx(v), y: 454, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g2).textContent = ['10 万', '100 万', '1,000 万', '1 億', '10 億'][k];
    });
    el('line', { x1: X0, x2: X0, y1: 92, y2: 430, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    var rows = [['表示', 1078627301, '10.8 億'], ['行動', 8826678, '883 万'], ['利用者', 1500000, '150 万'], ['予測の対象', 150000, '15 万'], ['求人', 1358098, '136 万'], ['掲載中の求人', 327003, '33 万']];
    S.b2 = rows.map(function (r, k) {
      var y = 100 + k * 54;
      T(g2, X0 - 12, y + 28, r[0], { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 10, width: 0, height: 28, fill: C.b, 'fill-opacity': (k === 3 || k === 5) ? 0.55 : 1 }, g2);
      var lab = el('text', { x: sx(r[1]) + 8, y: y + 30, 'font-size': 14, 'font-weight': 600, fill: C.b }, g2);
      lab.textContent = r[2];
      return { rect: rect, lab: lab, w: sx(r[1]) - X0, t0: 8.8 + k * 0.5 };
    });
    TZ.note(g2, 'Pacuk ら（arXiv:1612.00959）の Table 1 から作図');

    // ===== scene 3: score =====
    var g3 = S.g[2];
    T(g3, 70, 70, '利用者 1 人の点数（最大 100 点）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var parts = [['P@2', 20], ['P@4', 20], ['再現率', 20], ['当たりの有無', 20], ['P@6', 10], ['P@20', 10]];
    var x = 70;
    S.s3 = parts.map(function (p, k) {
      var w = p[1] * 8.2, gg = el('g', {}, g3);
      el('rect', { x: x, y: 110, width: w - 4, height: 70, rx: 6, fill: C.b, 'fill-opacity': p[1] === 20 ? 0.9 : 0.5 }, gg);
      T(gg, x + (w - 4) / 2, 140, p[0], { 'font-size': 15, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
      T(gg, x + (w - 4) / 2, 166, p[1] + ' 点', { 'font-size': 14, fill: '#fff', 'text-anchor': 'middle' });
      x += w;
      return { el: gg, t0: 16.8 + k * 0.45 };
    });
    S.d3 = el('g', {}, g3);
    T(S.d3, 70, 240, 'P@k：上位 k 件のうち正解の割合', { 'font-size': 15, fill: C.ink });
    T(S.d3, 70, 272, '再現率：正解のうち上位 30 件に入った割合', { 'font-size': 15, fill: C.ink });
    T(S.d3, 70, 304, '当たりの有無：上位 30 件に正解が 1 件でもあれば 1', { 'font-size': 15, fill: C.ink });
    S.e3 = T(g3, 70, 370, '利用者に上位 k 件を見せ、どれかに反応すれば成功という XING の使われ方に合わせた', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    S.f3 = T(g3, 70, 410, '15 万人の点数の合計で順位を決める', { 'font-size': 15, fill: C.muted });
    TZ.note(g3, '主催者が公開した評価の説明（GitHub）による');

    // ===== scene 4: participation =====
    var g4 = S.g[3];
    T(g4, 70, 70, '参加の規模（概要論文の抄録）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var cards = [['登録したチーム', '366'], ['参加したチーム', '119'], ['提出された解', '4,232']];
    S.c4 = cards.map(function (c, k) {
      var gg = el('g', {}, g4), cx = 70 + k * 280;
      el('rect', { x: cx, y: 100, width: 250, height: 110, rx: 12, fill: C.bsoft }, gg);
      T(gg, cx + 125, 140, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(gg, cx + 125, 186, c[1], { 'font-size': 32, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      return { el: gg, t0: 24.6 + k * 0.6 };
    });
    S.m4 = TZ.panel(g4, 70, 270, '上位の方法の例（2 位、Pacuk ら）', C.ink, [['過去の反応や表示から候補の求人を絞り、', 15], ['勾配ブースティング決定木で反応の確率を予測して並べる', 15], null, ['1 位との差は非公開のリーダーボードで約 5,700 点', 15, C.muted]]);
    TZ.note(g4, '方法の例は Pacuk ら（arXiv:1612.00959）による');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['予測の対象', '15 万人 × 最大 30 件'], ['参加', '119 チーム・4,232 回の提出']],
      venue: 'ACM RECSYS 2016', title: ['RecSys Challenge 2016:', 'Job Recommendations'], tsize: 30,
      sub: 'RecSys Challenge 2016：求人の推薦', authors: ['Fabian Abel, András Benczúr, Daniel Kohlsdorf,', 'Martha Larson, Róbert Pálovics'], url: 'doi.org/10.1145/2959100.2959207'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.j1.forEach(function (j) { j.el.setAttribute('opacity', seg(t, j.t0, j.t0 + 0.5)); });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    TZ.renderBars(S.b2, t);
    S.s3.forEach(function (s) { s.el.setAttribute('opacity', seg(t, s.t0, s.t0 + 0.4)); });
    S.d3.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.e3.setAttribute('opacity', seg(t, 21.0, 21.6));
    S.f3.setAttribute('opacity', seg(t, 21.8, 22.4));
    S.c4.forEach(function (c) { c.el.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.5)); });
    S.m4.setAttribute('opacity', seg(t, 27.0, 27.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
