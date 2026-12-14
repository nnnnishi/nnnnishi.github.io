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
// teaser-scenes.js — Qin, Zhu, Xu, Zhu, Jiang, Chen, Xiong, Enhancing Person-Job Fit for Talent Recruitment:
// An Ability-aware Neural Network Approach (SIGIR 2018). Unofficial explainer.
// Scenes 1-3 are schematics with explainer-made toy texts (labelled 模式図). Scene 4 uses the AUC values in
// Table 2 of the paper (arXiv v1, extended version).
// Colours: orange = baselines / keyword matching; blue = APJFNN.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '求人票の要件と職務経歴書の経験を読み比べ、この応募が採用に至るかを予測する。', en: '' },
    { ja: '<span class="B">APJFNN</span> は要件ごとに、経験のどの語がその要件を満たすかを注意の重みで求める。', en: '' },
    { ja: '単語、要件と経験、文書全体の 3 段で表し、要件の重要度と経験の並びも重みづけてまとめる。', en: '' },
    { ja: '中国の大手 IT 企業の応募記録で、AUC は<span class="A">勾配ブースティングの 0.811</span> から <span class="B">0.832</span> になった。', en: '' },
    { ja: '求人の文章から採用する側の判断を学ぶ person-job fit の深層学習の代表になった研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  var REQS = ['Python に精通', '機械学習の経験', '大規模データの処理', '意思疎通とチームワーク'];

  function docs(g) {
    var out = { reqs: [], exps: [] };
    T(g, 70, 84, '求人票（要件）', { 'font-size': 15, fill: C.muted });
    REQS.forEach(function (r, i) {
      var y = 100 + i * 62, gg = el('g', {}, g);
      el('rect', { x: 70, y: y, width: 250, height: 46, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.4 }, gg);
      T(gg, 86, y + 29, (i + 1) + '. ' + r, { 'font-size': 15, fill: C.ink });
      out.reqs.push(gg);
    });
    T(g, 370, 84, '職務経歴書（経験）', { 'font-size': 15, fill: C.muted });
    ['チームのリーダーで株価を予測', 'SNS の文章で信頼度の判定法を作る', 'ログ集計の基盤を運用'].forEach(function (r, i) {
      var y = 100 + i * 84, gg = el('g', {}, g);
      el('rect', { x: 370, y: y, width: 250, height: 66, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.4 }, gg);
      T(gg, 386, y + 28, '経験 ' + (i + 1), { 'font-size': 14, fill: C.muted });
      T(gg, 386, y + 52, r, { 'font-size': 14, fill: C.ink });
      out.exps.push(gg);
    });
    return out;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: the problem =====
    var g1 = S.g[0];
    S.d1 = docs(g1);
    S.q1 = el('g', {}, g1);
    el('rect', { x: 200, y: 380, width: 300, height: 56, rx: 28, fill: C.bsoft }, S.q1);
    T(S.q1, 350, 415, '採用に至る？ y ∈ {0, 1}', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 120, 'person-job fit', C.ink, [['学習に使うのは', 16], ['過去の応募と採用の結果', 16], null, ['キーワードの一致だけでは', 15, C.a], ['能力を見落としやすい', 15, C.a]]);
    TZ.note(g1, '模式図（文章は解説者が置いた例）');

    // ===== scene 2: gamma attention =====
    var g2 = S.g[1];
    T(g2, 70, 84, '要件 2「機械学習の経験」に照らした経験の単語の重み（γ）', { 'font-size': 15, fill: C.muted });
    el('rect', { x: 70, y: 100, width: 250, height: 46, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g2);
    T(g2, 86, 129, '2. 機械学習の経験', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    var words = [['SNS の', 0.1], ['文章で', 0.25], ['信頼度の', 0.35], ['判定法を', 0.9], ['作る', 0.15]];
    var x = 70;
    S.w2 = words.map(function (w, k) {
      var wd = 22 + w[0].length * 17, gg = el('g', {}, g2);
      el('rect', { x: x, y: 200, width: wd, height: 44, rx: 6, fill: C.b, 'fill-opacity': 0.08 + 0.8 * w[1] }, gg);
      T(gg, x + wd / 2, 228, w[0], { 'font-size': 16, 'text-anchor': 'middle', fill: w[1] > 0.5 ? '#fff' : C.ink });
      var bar = el('rect', { x: x + 4, y: 260, width: 0, height: 10, fill: C.b }, g2);
      var o = { g: gg, bar: bar, w: (wd - 8) * w[1], t0: 9.0 + k * 0.4 };
      x += wd + 8;
      return o;
    });
    T(g2, 70, 300, '棒の長さ：その語が要件 2 を満たす度合い（注意の重み）', { 'font-size': 14, fill: C.muted });
    S.f2 = T(g2, 70, 360, '要件 4「意思疎通」に照らすと、「リーダーとして」の語が重くなる', { 'font-size': 16, fill: C.ink });
    S.f2b = T(g2, 70, 392, '同じ経験でも、要件ごとに効く箇所が変わる', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 120, '能力を考える注意', C.b, [['要件の表現と', 15], ['経験の単語の表現から', 15], ['重みを計算する', 15], null, ['要件の数だけ', 15, C.muted], ['経験の表現ができる', 15, C.muted]]);
    TZ.note(g2, '模式図（重みは解説者が置いた例）');

    // ===== scene 3: hierarchy =====
    var g3 = S.g[2];
    var cols = [[70, '単語', 'BiLSTM'], [250, '要件・経験', '注意 α・γ'], [430, '文書全体', 'BiLSTM＋注意 β・δ']];
    S.box3 = [];
    [['求人票', 110], ['職務経歴書', 260]].forEach(function (row, r) {
      cols.forEach(function (c, k) {
        var gg = el('g', {}, g3);
        el('rect', { x: c[0], y: row[1], width: 150, height: 70, rx: 10, fill: '#fff', stroke: C.b, 'stroke-width': 1.6 }, gg);
        T(gg, c[0] + 75, row[1] + 30, c[1], { 'font-size': 15, 'font-weight': 600, 'text-anchor': 'middle', fill: C.ink });
        T(gg, c[0] + 75, row[1] + 54, c[2], { 'font-size': 13, 'text-anchor': 'middle', fill: C.muted });
        S.box3.push({ g: gg, t0: 16.6 + k * 0.8 + r * 0.3 });
      });
      T(g3, 62, row[1] - 10, row[0], { 'font-size': 14, fill: C.muted });
    });
    S.out3 = el('g', {}, g3);
    el('path', { d: 'M580 145 H610 V428 H592 M580 295 H610', fill: 'none', stroke: C.b, 'stroke-width': 2 }, S.out3);
    el('rect', { x: 120, y: 400, width: 470, height: 56, rx: 10, fill: C.bsoft }, S.out3);
    T(S.out3, 355, 435, 'D = tanh(W[gᴶ; gᴿ; gᴶ − gᴿ])　→　採用の確率', { 'font-size': 16, 'font-weight': 600, 'text-anchor': 'middle', fill: C.b });
    S.p3 = TZ.panel(g3, PX, 120, '3 段の表現', C.b, [['要件の重要度（β）', 15], ['経験の時間の並び（δ）', 15], ['もまとめて重みづける', 15], null, ['注意のない簡単な版が', 15, C.muted], ['BPJFNN', 15, C.muted]]);
    TZ.note(g3, '模式図');

    // ===== scene 4: AUC (Table 2) =====
    var g4 = S.g[3];
    T(g4, 70, 64, 'テストデータの AUC（論文 Table 2）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [['ロジスティック回帰', 0.679], ['ランダムフォレスト', 0.777], ['BPJFNN（注意なし）', 0.782], ['GBDT', 0.811], ['APJFNN', 0.832]];
    var X0 = 300, X1 = 820, V0 = 0.6, V1 = 0.85;
    function sx(v) { return X0 + (v - V0) / (V1 - V0) * (X1 - X0); }
    [0.6, 0.7, 0.8].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 90, y2: 440, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: sx(v), y: 462, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = v.toFixed(1);
    });
    el('line', { x1: X0, x2: X0, y1: 90, y2: 440, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.bars4 = rows.map(function (r, i) {
      var y = 104 + i * 66, col = i === 4 ? C.b : C.a;
      T(g4, X0 - 12, y + 28, r[0], { 'font-size': 15, fill: col, 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 8, width: 0, height: 30, fill: col }, g4);
      var lab = el('text', { x: sx(r[1]) + 8, y: y + 29, 'font-size': 15, 'font-weight': 600, fill: col }, g4);
      lab.textContent = r[1].toFixed(3);
      return { rect: rect, lab: lab, w: sx(r[1]) - X0, t0: 24.6 + i * 0.6 };
    });
    TZ.note(g4, '論文 Table 2 の数値から作図（横軸は 0.6 から）');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['AUC（中国の IT 企業の応募記録）', '0.811 → 0.832'], ['注意機構', '単語・要件・経験に 4 つ']],
      venue: 'SIGIR 2018', title: ['Enhancing Person-Job Fit for Talent Recruitment:', 'An Ability-aware Neural Network Approach'], tsize: 27,
      sub: '人材採用のための求職者と求人の適合の推定', authors: ['Chuan Qin, Hengshu Zhu, Tong Xu, Chen Zhu,', 'Liang Jiang, Enhong Chen, Hui Xiong'], url: 'doi.org/10.1145/3209978.3210025'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.d1.reqs.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 0.8 + i * 0.4, 1.3 + i * 0.4)); });
    S.d1.exps.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 2.6 + i * 0.4, 3.1 + i * 0.4)); });
    S.q1.setAttribute('opacity', seg(t, 4.4, 5.0));
    S.p1.setAttribute('opacity', seg(t, 5.2, 6.0));
    S.w2.forEach(function (w) {
      w.g.setAttribute('opacity', seg(t, w.t0, w.t0 + 0.4));
      w.bar.setAttribute('width', w.w * H.ease(seg(t, w.t0 + 0.2, w.t0 + 0.9)));
    });
    S.f2.setAttribute('opacity', seg(t, 11.8, 12.4));
    S.f2b.setAttribute('opacity', seg(t, 12.8, 13.4));
    S.p2.setAttribute('opacity', seg(t, 10.8, 11.6));
    S.box3.forEach(function (b) { b.g.setAttribute('opacity', seg(t, b.t0, b.t0 + 0.5)); });
    S.out3.setAttribute('opacity', seg(t, 19.6, 20.3));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
