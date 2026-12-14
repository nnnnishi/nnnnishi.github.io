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
// teaser-scenes.js — Hitsch, Hortaçsu, Ariely, Matching and Sorting in Online Dating
// (American Economic Review, 2010). Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen toy values (labelled 模式図). Scene 4 uses the
// within-couple correlations in Table 5 of the paper (all matches vs. men-proposing Gale-Shapley).
// Colours: orange = matches observed on the site; blue = stable matches predicted by Gale-Shapley.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '利用者は見たプロフィールのうち、<span class="B">効用が自分の閾値を超える相手</span>にだけ最初のメッセージを送る、と考えて選好を推定する。', en: '' },
    { ja: '断られそうな相手を避ける戦略的な行動は小さい。外見の評価が高い相手ほど、連絡する確率は単調に上がる。', en: '' },
    { ja: '推定した選好で <span class="B">Gale-Shapley のアルゴリズム</span>を動かし、安定マッチングを予測する。', en: '' },
    { ja: '予測したカップルの属性の相関は、<span class="A">実際のマッチ</span>とよく似ていた。年齢はどちらも 0.70。', en: '' },
    { ja: 'オンラインデートの行動から両側の選好を推定し、安定マッチングを基準に市場を評価した古典。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: browse, then contact if utility exceeds the reservation value =====
    var g1 = S.g[0];
    T(g1, 70, 92, '男性 m が見たプロフィールの効用', { 'font-size': 15, fill: C.muted });
    var U = [0.82, 0.35, 0.64, 0.18, 0.71], TH = 0.55, X0 = 150, W = 360;
    S.b1 = U.map(function (u, k) {
      var y = 116 + k * 52;
      T(g1, X0 - 14, y + 24, '女性 ' + (k + 1), { 'font-size': 15, 'text-anchor': 'end', fill: C.ink });
      var r = el('rect', { x: X0, y: y + 6, width: 0, height: 26, rx: 4, fill: u > TH ? C.b : C.gray }, g1);
      var lab = T(g1, X0 + W + 14, y + 24, u > TH ? '連絡する' : '連絡しない', { 'font-size': 15, fill: u > TH ? C.b : C.muted, 'font-weight': u > TH ? 600 : 400 });
      return { r: r, lab: lab, w: W * u, t0: 1.0 + k * 0.35 };
    });
    S.th1 = el('g', {}, g1);
    el('line', { x1: X0 + W * TH, x2: X0 + W * TH, y1: 110, y2: 380, stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.th1);
    T(S.th1, X0 + W * TH, 404, '閾値（留保値）', { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    S.p1 = TZ.panel(g1, PX, 140, '最初の連絡は選好を表す', C.b, [['連絡した・しなかったの', 16], ['二値の選択から', 16], ['効用の重みを推定', 16], null, ['閾値は利用者ごとの', 15, C.muted], ['固定効果', 15, C.muted]]);
    TZ.note(g1, '模式図（数値は解説者が置いた例）');

    // ===== scene 2: no strong strategic behaviour (schematic monotone curve) =====
    var g2 = S.g[1];
    var ax0 = 110, ay0 = 400, aw = 400, ah = 260;
    el('line', { x1: ax0, y1: ay0, x2: ax0 + aw, y2: ay0, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ax0, y1: ay0, x2: ax0, y2: ay0 - ah, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ax0 + aw / 2, ay0 + 34, '相手の外見の評価（低 → 高）', { 'font-size': 14, 'text-anchor': 'middle', fill: C.muted });
    T(g2, ax0 - 8, ay0 - ah - 14, '連絡する確率', { 'font-size': 14, fill: C.muted });
    var pts = [], pts2 = [];
    for (var i = 0; i <= 20; i++) {
      var x = i / 20;
      pts.push((ax0 + aw * x) + ',' + (ay0 - ah * (0.08 + 0.8 * x * x)));
      pts2.push((ax0 + aw * x) + ',' + (ay0 - ah * (0.08 + 0.55 * Math.sin(Math.PI * x * 0.9))));
    }
    S.c2 = el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g2);
    S.c2b = el('polyline', { points: pts2.join(' '), fill: 'none', stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g2);
    S.c2bl = T(g2, ax0 + 20, ay0 - ah * 0.92, '点線：戦略的なら高すぎる相手は避ける', { 'font-size': 14, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 140, '戦略的な行動の確認', C.b, [['返事の見込みを効用に', 15], ['入れても係数は有意でない', 15], null, ['連絡する確率は外見の', 15], ['評価とともに単調に上がる', 15]]);
    TZ.note(g2, '模式図（曲線の形は解説者による概形）');

    // ===== scene 3: deferred acceptance with estimated preferences =====
    var g3 = S.g[2];
    T(g3, 120, 92, '男性', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 440, 92, '女性', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    var my = [140, 230, 320], wy = [140, 230, 320];
    my.forEach(function (y, k) {
      el('circle', { cx: 120, cy: y, r: 22, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g3);
      T(g3, 120, y + 5, 'M' + (k + 1), { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
      el('circle', { cx: 440, cy: wy[k], r: 22, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g3);
      T(g3, 440, wy[k] + 5, 'W' + (k + 1), { 'font-size': 14, 'text-anchor': 'middle', fill: C.ink });
    });
    // round 1: M1, M2 propose to W1; M3 to W2. W1 holds M2, rejects M1. round 2: M1 -> W3.
    function arrow(a, b, col, dash) {
      return el('line', { x1: 144, y1: my[a], x2: 416, y2: wy[b], stroke: col, 'stroke-width': 2.6, 'stroke-dasharray': dash || 'none' }, g3);
    }
    S.r1 = [arrow(0, 0, C.gray), arrow(1, 0, C.b), arrow(2, 1, C.b)];
    S.rej = T(g3, 280, 128, '× 保留されず', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.r2 = arrow(0, 2, C.b);
    S.lab3 = T(g3, 120, 400, '1 回目：申し込み、女性は最もよい相手を保留', { 'font-size': 15, fill: C.ink });
    S.lab3b = T(g3, 120, 430, '2 回目：断られた男性は次の候補へ', { 'font-size': 15, fill: C.ink });
    S.p3 = TZ.panel(g3, PX, 140, '安定マッチングを予測', C.b, [['推定した選好と', 15], ['効用の誤差を引いて', 15], ['受け入れ保留を実行', 15], null, ['男性が申し込む場合と', 15, C.muted], ['女性が申し込む場合', 15, C.muted], ['100 回くり返す', 15, C.muted]]);
    TZ.note(g3, '模式図（3 対 3 の例）');

    // ===== scene 4: Table 5 =====
    var g4 = S.g[3];
    T(g4, 70, 62, 'カップルの中での属性の相関（論文 Table 5）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    S.bars4 = TZ.pairs(g4, { x0: 200, x1: 560, v0: 0, v1: 0.8, y0: 88, rowH: 58, t0: 24.6, dt: 0.45, ticks: [0, 0.2, 0.4, 0.6, 0.8], fmt: function (v) { return v.toFixed(1); },
      rows: [
        { label: '年齢', a: 0.70, b: 0.70, la: '0.70', lb: '0.70' },
        { label: '身長', a: 0.15, b: 0.25, la: '0.15', lb: '0.25' },
        { label: 'BMI', a: 0.13, b: 0.18, la: '0.13', lb: '0.18' },
        { label: '外見の評価', a: 0.31, b: 0.16, la: '0.31', lb: '0.16' },
        { label: '年収', a: 0.15, b: 0.10, la: '0.15', lb: '0.10' },
        { label: '学歴', a: 0.12, b: 0.15, la: '0.12', lb: '0.15' }
      ] });
    S.p4 = TZ.panel(g4, PX + 20, 140, '実際と予測', C.ink, [['橙：実際のマッチ', 15, C.a, 600], ['青：安定マッチングの予測', 15, C.b, 600], null, ['ボストンとサンディエゴの', 15, C.muted], ['男性 3,004 人・女性 2,783 人', 15, C.muted], ['（2003 年）', 15, C.muted]]);
    TZ.note(g4, '論文 Table 5 の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['年齢の相関（実際と予測）', '0.70 と 0.70'], ['順位の改善（最大の順位との比）', '4.6% と 3.8%']],
      venue: 'AMERICAN ECONOMIC REVIEW 2010', title: ['Matching and Sorting', 'in Online Dating'],
      sub: 'オンラインデートにおけるマッチングと選別', authors: ['Günter J. Hitsch, Ali Hortaçsu, Dan Ariely'], url: 'doi.org/10.1257/aer.100.1.130'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.b1.forEach(function (b) {
      b.r.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, 3.6, 4.2));
    });
    S.th1.setAttribute('opacity', seg(t, 3.0, 3.5));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.c2.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 9.0, 11.0)));
    S.c2b.setAttribute('opacity', 0.7 * seg(t, 11.4, 12.0));
    S.c2bl.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    S.r1.forEach(function (a, k) { a.setAttribute('opacity', seg(t, 16.8 + k * 0.4, 17.2 + k * 0.4)); });
    S.lab3.setAttribute('opacity', seg(t, 17.0, 17.5));
    S.rej.setAttribute('opacity', seg(t, 18.8, 19.3));
    S.r1[0].setAttribute('stroke-opacity', 1 - 0.6 * seg(t, 18.8, 19.3));
    S.r2.setAttribute('opacity', seg(t, 20.0, 20.5));
    S.lab3b.setAttribute('opacity', seg(t, 20.0, 20.5));
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    TZ.renderBars(S.bars4, t);
    S.p4.setAttribute('opacity', seg(t, 25.2, 26.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
