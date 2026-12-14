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
// teaser-scenes.js — Tu, Ribeiro, Jensen, Towsley, Liu, Jiang, Wang, Online Dating Recommendations:
// Matching Markets and Learning Preferences (WWW 2014 Companion). Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen toy markets (labelled 模式図). Scene 4 uses the success
// rates and median relative gains stated in Section 4.2 of the paper (arXiv 1401.8042v1).
// Colours: orange = suitor-only ranking and its crowding; blue = two-sided ranking / learned preferences.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">送り手の好みだけ</span>で推薦すると、人気の受け手にメッセージが集まり、多くは返事をもらえない。', en: '' },
    { ja: '推薦を、受け手ごとの受信数に上限を置いて、<span class="B">送る確率と返事の確率の積の和</span>を最大にする線形計画として書く。', en: '' },
    { ja: '送る確率と返事の確率は、<span class="B">誰に連絡したか</span>から LDA で学ぶ。利用者は潜在的なタイプの混合で表す。', en: '' },
    { ja: '中国のデートサイトのデータで、両側の選好の積で並べると、返信率の相対の改善が中央値で男性 46.84%、女性 16.5% になった。', en: '' },
    { ja: '相互推薦に、受け手の混雑を上限として入れる市場の見方を持ち込んだ研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function person(g, x, y, label, stroke) {
    el('circle', { cx: x, cy: y, r: 20, fill: '#fff', stroke: stroke || C.ink, 'stroke-width': 1.6 }, g);
    T(g, x, y + 5, label, { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: everyone writes to the celebrity =====
    var g1 = S.g[0];
    T(g1, 110, 84, '送り手', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 470, 84, '受け手', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    var sy = [], ry = [130, 250, 370];
    for (var i = 0; i < 6; i++) { sy.push(120 + i * 56); person(g1, 110, 120 + i * 56, '送' + (i + 1)); }
    el('circle', { cx: 470, cy: ry[0], r: 30, fill: C.a, 'fill-opacity': 0.15, stroke: C.a, 'stroke-width': 2 }, g1);
    T(g1, 470, ry[0] + 5, '人気', { 'font-size': 15, 'text-anchor': 'middle', fill: C.a, 'font-weight': 650 });
    person(g1, 470, ry[1], '中');
    person(g1, 470, ry[2], '下');
    S.l1 = sy.map(function (y, k) {
      return el('line', { x1: 132, y1: y, x2: 438, y2: ry[0] + (k - 2.5) * 4, stroke: C.a, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g1);
    });
    S.x1 = T(g1, 470, 200, '返事は一部だけ', { 'font-size': 15, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
    S.p1 = TZ.panel(g1, PX, 140, '送り手の好みだけで並べる', C.a, [['人気の受け手は', 16], ['望まないメッセージに埋もれ、', 16], ['送り手は返事をもらえない', 16], null, ['ほかの受け手には', 15, C.muted], ['メッセージが届かない', 15, C.muted]]);
    TZ.note(g1, '模式図（線は送られたメッセージ）');

    // ===== scene 2: the linear programme with receiver capacity =====
    var g2 = S.g[1];
    T(g2, 70, 92, '受け手ごとの受信数の期待値と上限 C_R', { 'font-size': 15, fill: C.muted });
    var recv = [['人気', 6.0, 2.6], ['中', 1.0, 2.2], ['下', 0.5, 1.8], ['下', 0.3, 1.5]];
    var CAP = 3.0, X0 = 160, W = 300;
    S.bars2 = [];
    recv.forEach(function (r, k) {
      var y = 120 + k * 62;
      T(g2, X0 - 14, y + 26, r[0], { 'font-size': 15, 'text-anchor': 'end', fill: C.ink });
      el('rect', { x: X0, y: y + 8, width: W, height: 26, rx: 4, fill: C.panel }, g2);
      var a = el('rect', { x: X0, y: y + 8, width: 0, height: 12, fill: C.a }, g2);
      var b = el('rect', { x: X0, y: y + 22, width: 0, height: 12, fill: C.b }, g2);
      S.bars2.push({ a: a, b: b, wa: W * Math.min(r[1], 6.6) / 6.6, wb: W * r[2] / 6.6, t0: 8.6 + k * 0.4 });
    });
    var cx = X0 + W * CAP / 6.6;
    S.cap2 = el('g', {}, g2);
    el('line', { x1: cx, x2: cx, y1: 116, y2: 376, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.cap2);
    T(S.cap2, cx + 6, 392, '上限', { 'font-size': 14, fill: C.ink });
    T(g2, 70, 430, '橙：送り手の好みだけ　青：上限つきで両側の確率の積を最大化', { 'font-size': 14, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 140, '線形計画（式 1）', C.b, [['目的：f(s, r) g(r, s) x_sr の和', 15], ['制約：受け手ごとの受信数', 15], ['　　　≤ C_R(r)', 15], ['送り手ごとの送信数', 15], ['　　　≤ C_S(s)', 15], null, ['x_sr は推薦する確率', 15, C.muted]]);
    TZ.note(g2, '模式図（数値は解説者が置いた例）');

    // ===== scene 3: LDA over contacted profiles =====
    var g3 = S.g[2];
    T(g3, 70, 92, '利用者 d が連絡した相手の特徴の組（単語に相当）', { 'font-size': 15, fill: C.muted });
    var words = ['30代・高め', '30代・高め', '20代・中', '30代・高め'];
    S.w3 = words.map(function (w, k) {
      var gg = el('g', {}, g3), y = 116 + k * 44;
      el('rect', { x: 70, y: y, width: 150, height: 34, rx: 6, fill: '#fff', stroke: C.hair, 'stroke-width': 1.5 }, gg);
      T(gg, 145, y + 23, w, { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
      return { g: gg, t0: 16.5 + k * 0.3 };
    });
    var types = [['タイプ 1', 0.7], ['タイプ 2', 0.2], ['タイプ 3', 0.1]];
    S.t3 = types.map(function (t, k) {
      var gg = el('g', {}, g3), y = 130 + k * 56;
      el('line', { x1: 222, y1: 200, x2: 296, y2: y + 14, stroke: C.b, 'stroke-width': 1.5, 'stroke-opacity': 0.6 }, gg);
      T(gg, 300, y + 20, t[0], { 'font-size': 15, fill: C.ink });
      el('rect', { x: 380, y: y + 4, width: 160 * t[1], height: 20, fill: C.b, 'fill-opacity': 0.3 + 0.7 * t[1] }, gg);
      T(gg, 384 + 160 * t[1], y + 20, String(t[1]), { 'font-size': 14, fill: C.b });
      return { g: gg, t0: 18.2 + k * 0.4 };
    });
    S.f3 = T(g3, 70, 340, 'f(s, r) = Σ_t μ_t(s) φ(v_r | t)', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    S.f3b = T(g3, 70, 372, '特徴は 5 つ：年齢、体重、年収の差、子ども、身長の差', { 'font-size': 15, fill: C.ink });
    S.f3c = T(g3, 70, 402, '履歴のない新しい利用者はプロフィールからタイプを推定', { 'font-size': 15, fill: C.muted });
    S.p3 = TZ.panel(g3, PX, 140, 'メッセージから選好を学ぶ', C.b, [['利用者 = タイプの混合', 15], ['タイプ = 好む相手の', 15], ['　特徴の分布', 15], null, ['データ不足のため', 15, C.muted], ['送る確率と返事の確率は', 15, C.muted], ['同じ関数と仮定（f ≡ g）', 15, C.muted]]);
    TZ.note(g3, '模式図（タイプの重みは解説者が置いた例）');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    T(g4, 70, 70, '返信率（送ったメッセージの半分を並べ替えで残す実験）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    T(g4, 70, 110, '送り手の選好だけで残したときの返信率', { 'font-size': 15, fill: C.muted });
    S.bars4 = TZ.pairs(g4, { x0: 220, x1: 560, v0: 0, v1: 25, y0: 130, rowH: 44, t0: 24.6, dt: 0.4, ticks: [0, 10, 20], fmt: function (v) { return v + '%'; },
      rows: [{ label: '男性の送り手', a: 12.2, la: '12.2%' }, { label: '女性の送り手', a: 21.7, la: '21.7%' }] });
    T(g4, 70, 290, '両側の選好の積で残したときの相対の改善（中央値）', { 'font-size': 15, fill: C.muted });
    S.bars4b = TZ.pairs(g4, { x0: 220, x1: 560, v0: 0, v1: 60, y0: 310, rowH: 44, t0: 26.4, dt: 0.4, ticks: [0, 20, 40, 60], fmt: function (v) { return '+' + v + '%'; },
      rows: [{ label: '男性の送り手', b: 46.84, lb: '+46.84%' }, { label: '女性の送り手', b: 16.5, lb: '+16.5%' }] });
    S.p4 = TZ.panel(g4, PX + 20, 140, 'Baihe のデータ', C.ink, [['新規登録の 20 万人', 15], ['（男性 139,482、', 15], ['　女性 60,518）', 15], null, ['10 分割の交差検証', 15, C.muted]]);
    TZ.note(g4, '論文の本文の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['男性の送り手の返信率', '中央値 +46.84%'], ['女性の送り手の返信率', '中央値 +16.5%']],
      venue: 'WWW 2014 COMPANION', title: ['Online Dating Recommendations:', 'Matching Markets and Learning Preferences'], tsize: 30,
      sub: 'オンラインデートの推薦：マッチング市場と選好の学習', authors: ['Kun Tu, Bruno Ribeiro, David Jensen, Don Towsley,', 'Benyuan Liu, H. Jiang, X. Wang'], url: 'arxiv.org/abs/1401.8042'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1.forEach(function (l, k) { l.setAttribute('opacity', seg(t, 1.0 + k * 0.4, 1.4 + k * 0.4)); });
    S.x1.setAttribute('opacity', seg(t, 3.8, 4.3));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.bars2.forEach(function (b) {
      b.a.setAttribute('width', b.wa * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.b.setAttribute('width', b.wb * H.ease(seg(t, b.t0 + 2.2, b.t0 + 2.9)));
    });
    S.cap2.setAttribute('opacity', seg(t, 10.6, 11.0));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.w3.forEach(function (w) { w.g.setAttribute('opacity', seg(t, w.t0, w.t0 + 0.3)); });
    S.t3.forEach(function (w) { w.g.setAttribute('opacity', seg(t, w.t0, w.t0 + 0.4)); });
    S.f3.setAttribute('opacity', seg(t, 19.8, 20.3));
    S.f3b.setAttribute('opacity', seg(t, 20.4, 20.9));
    S.f3c.setAttribute('opacity', seg(t, 21.0, 21.5));
    S.p3.setAttribute('opacity', seg(t, 17.6, 18.4));
    TZ.renderBars(S.bars4, t);
    TZ.renderBars(S.bars4b, t);
    S.p4.setAttribute('opacity', seg(t, 25.0, 25.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
