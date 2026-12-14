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
// teaser-scenes.js — Belot, Kircher, Muller, Providing Advice to Jobseekers at Low Cost: An Experimental Study on
// Online Advice (Review of Economic Studies 2019). Unofficial explainer.
// Scenes 1-2 are schematics with explainer-chosen example occupations (labelled 模式図). Scene 3 shows the design and
// scene 4 the estimates reported in the IZA Discussion Paper 10068 (July 2016) version.
// Colours: orange = standard search interface; blue = alternative interface with suggested occupations.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">ふつうの検索</span>では、求職者は自分の希望する職種の求人だけを見がちである。', en: '' },
    { ja: '<span class="B">提案つきの画面</span>は、その職種から人が実際に移った先や、技能の近い職種を示す。', en: '' },
    { ja: 'エディンバラの求職者約 300 人が 12 週探し、4 週目から無作為に半数の画面を替えた。', en: '' },
    { ja: '面接の数は 44% 増え、もともと狭く探していた人で効果が大きかった（IZA 版の推定）。', en: '' },
    { ja: '労働市場のデータから作った職種の提案の効果を、無作為化で測った研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function searchBox(g, x, y, text) {
    el('rect', { x: x, y: y, width: 300, height: 44, rx: 22, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
    T(g, x + 22, y + 28, '希望の職種：' + text, { 'font-size': 15, fill: C.ink });
  }
  function job(g, x, y, label, color) {
    var c = el('g', {}, g);
    el('rect', { x: x, y: y, width: 250, height: 40, rx: 8, fill: '#fff', stroke: color, 'stroke-width': 1.8 }, c);
    T(c, x + 14, y + 26, label, { 'font-size': 15, fill: C.ink });
    return c;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: standard search =====
    var g1 = S.g[0];
    searchBox(g1, 70, 100, '販売員');
    S.j1 = ['販売員（スーパー）', '販売員（衣料品）', '販売員（家電）', '販売員（書店）'].map(function (s, i) { return job(g1, 90, 170 + i * 56, s, C.a); });
    S.p1 = TZ.panel(g1, PX, 150, 'ふつうの検索', C.a, [['入力した職種の求人だけが', 15], ['一覧に出る', 15], null, ['同じ職種に応募を重ね、', 15, C.muted], ['不採用が続きやすい', 15, C.muted]]);
    TZ.note(g1, '模式図（職種は解説者が置いた例）');

    // ===== scene 2: alternative interface =====
    var g2 = S.g[1];
    searchBox(g2, 70, 90, '販売員');
    T(g2, 70, 175, '人が実際に移った先の職種', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(g2, 70, 197, '（英国とデンマークの職歴のデータ）', { 'font-size': 13, fill: C.muted });
    T(g2, 360, 175, '技能の近い職種', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(g2, 360, 197, '（O*NET）', { 'font-size': 13, fill: C.muted });
    S.j2 = [];
    ['レジ係', '接客（飲食）', '倉庫の作業員'].forEach(function (s, i) { S.j2.push({ el: job(g2, 70, 214 + i * 54, s, C.b), t0: 9.0 + i * 0.4 }); });
    ['顧客窓口', '受付', 'コールセンター'].forEach(function (s, i) { S.j2.push({ el: job(g2, 360, 214 + i * 54, s, C.b), t0: 10.4 + i * 0.4 }); });
    S.p2 = TZ.panel(g2, 680, 150, '提案つきの画面', C.b, [['職種ごとの求人の多さの', 15], ['地図もあわせて示す', 15], null, ['どの職種も、そのまま', 15, C.muted], ['求人の一覧につながる', 15, C.muted]]);
    TZ.note(g2, '模式図（提案の中身は解説者が置いた例）');

    // ===== scene 3: design timeline =====
    var g3 = S.g[2];
    T(g3, 60, 90, '大学の計算機室で、毎週 30 分以上、実際の求人を探す（12 週）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var X0 = 160, WW = 56;
    S.w3 = [];
    for (var w = 0; w < 12; w++) {
      T(g3, X0 + w * WW + WW / 2, 140, String(w + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      ['ctrl', 'trt'].forEach(function (grp, k) {
        var col = (grp === 'trt' && w >= 3) ? C.b : C.a;
        var r = el('rect', { x: X0 + w * WW + 3, y: 160 + k * 70, width: WW - 6, height: 50, rx: 6, fill: col, 'fill-opacity': 0.85 }, g3);
        S.w3.push({ el: r, t0: 16.6 + w * 0.25 });
      });
    }
    T(g3, X0 - 12, 192, '対照群', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    T(g3, X0 - 12, 262, '処置群', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    T(g3, X0 - 12, 140, '週', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.t3 = el('g', {}, g3);
    T(S.t3, 60, 340, '・2013 年秋と 2014 年春の 2 回、参加者は約 300 人（多くは職業安定所の紹介）', { 'font-size': 15, fill: C.ink });
    T(S.t3, 60, 372, '・4 週目から処置群の既定の画面を提案つきに替える（元の画面にも戻せる）', { 'font-size': 15, fill: C.ink });
    T(S.t3, 60, 404, '・求人は英国の公的な求人サイトの求人をそのまま使う', { 'font-size': 15, fill: C.ink });
    el('rect', { x: 600, y: 450, width: 16, height: 16, fill: C.a }, g3); T(g3, 624, 464, 'ふつうの画面', { 'font-size': 14, fill: C.ink });
    el('rect', { x: 740, y: 450, width: 16, height: 16, fill: C.b }, g3); T(g3, 764, 464, '提案つきの画面', { 'font-size': 14, fill: C.ink });
    TZ.note(g3, '模式図（IZA 版の設計の説明から作図）');

    // ===== scene 4: results =====
    var g4 = S.g[3];
    T(g4, 60, 70, '処置の効果（IZA 版の推定、面接の数はポアソン回帰による変化の割合）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [['面接の数（全員）', 44, '+44%（10% 水準）'], ['狭く探していた人の追加の効果', 75, '+75%（5% 水準）'], ['失業が長く狭く探していた人', 156, '+156%（1% 水準）']];
    S.b4 = [];
    rows.forEach(function (r, i) {
      var y = 100 + i * 72, w = r[1] * 2.6;
      T(g4, 60, y + 20, r[0], { 'font-size': 15, fill: C.ink });
      var rect = el('rect', { x: 60, y: y + 30, width: 0, height: 26, fill: C.b }, g4);
      var lab = el('text', { x: 60 + w + 8, y: y + 50, 'font-size': 15, 'font-weight': 600, fill: C.b }, g4);
      lab.textContent = r[2];
      S.b4.push({ rect: rect, lab: lab, w: w, t0: 24.6 + i * 0.8 });
    });
    S.t4 = el('g', {}, g4);
    T(S.t4, 60, 350, '探す職種の幅：+0.13（標準偏差の約 5 分の 1）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.t4, 60, 384, '就職の速さ：有意な効果なし（検出力が足りない）', { 'font-size': 16, fill: C.ink });
    T(S.t4, 60, 418, '失業が長い狭く探す人は、もともとの面接の数がとても少ない点に注意', { 'font-size': 14, fill: C.muted });
    S.p4 = TZ.panel(g4, 660, 150, '作る費用', C.ink, [['設計に約 2 万ポンド、', 15], ['1 人増えるごとの費用は', 15], ['ほぼ 0', 15]]);
    TZ.note(g4, 'IZA Discussion Paper 10068（2016）の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['面接の数', '+44%'], ['探す職種の幅', '+0.13']],
      venue: 'REVIEW OF ECONOMIC STUDIES 2019', title: ['Providing Advice to Jobseekers at Low Cost:', 'An Experimental Study on Online Advice'], tsize: 28,
      sub: '低コストで求職者に助言する：オンラインの助言の実験', authors: ['Michèle Belot, Philipp Kircher, Paul Muller'], url: 'doi.org/10.1093/restud/rdy059'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.j1.forEach(function (j, i) { j.setAttribute('opacity', seg(t, 1.0 + i * 0.4, 1.4 + i * 0.4)); });
    S.p1.setAttribute('opacity', seg(t, 3.6, 4.4));
    S.j2.forEach(function (j) { j.el.setAttribute('opacity', seg(t, j.t0, j.t0 + 0.4)); });
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.w3.forEach(function (w) { w.el.setAttribute('opacity', seg(t, w.t0, w.t0 + 0.3)); });
    S.t3.setAttribute('opacity', seg(t, 19.8, 20.6));
    S.b4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.t4.setAttribute('opacity', seg(t, 27.6, 28.4));
    S.p4.setAttribute('opacity', seg(t, 29.0, 29.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
