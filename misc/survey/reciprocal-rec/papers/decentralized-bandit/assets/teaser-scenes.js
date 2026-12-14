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
// teaser-scenes.js — Liu, Ruan, Mania, Jordan, Bandit Learning in Decentralized Matching Markets (JMLR 2021).
// Unofficial explainer. Scenes 1-3 are schematics with explainer-chosen toy markets (labelled 模式図).
// Scene 4 restates the orders of the bounds in Theorem 2, Theorem 6 / Corollary 7 (arXiv v4); no plotted numbers.
// Colours: orange = lost conflicts and cycles; blue = CA-UCB choices and guarantees.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '2 人のプレイヤーが同じ腕を選ぶと、腕が優先する方だけが報酬を得る。<span class="A">負けた側は報酬も情報も得られない</span>。', en: '' },
    { ja: '<span class="B">CA-UCB</span>は、前の回に自分より優先されるプレイヤーが取った腕を候補から外し、残りから UCB の最も高い腕を選ぶ。', en: '' },
    { ja: '決定的に選ぶと、2 人が同じ腕を交互に追いかける<span class="A">循環</span>が起こりうる。確率 λ で前の腕にとどまる乱数が循環を断つ。', en: '' },
    { ja: '腕の選好が共通なら安定後悔は O(log T)、選好に仮定を置かなくても O(log² T) で増える。', en: '' },
    { ja: '中央の調整役がいない市場で、通信なしに選好を学びながら安定マッチングへ近づく方法を示した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 640;

  function player(g, x, y, lab) {
    el('circle', { cx: x, cy: y, r: 24, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
    T(g, x, y + 6, lab, { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
  }
  function arm(g, x, y, lab) {
    el('rect', { x: x - 34, y: y - 24, width: 68, height: 48, rx: 8, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 }, g);
    T(g, x, y + 6, lab, { 'font-size': 16, 'text-anchor': 'middle', fill: C.ink });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: a lost conflict =====
    var g1 = S.g[0];
    T(g1, 110, 80, 'プレイヤー', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 440, 80, '腕（相手の側）', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    var py = [150, 270, 390], ay = [150, 270, 390];
    ['p1', 'p2', 'p3'].forEach(function (s, i) { player(g1, 110, py[i], s); });
    ['a1', 'a2', 'a3'].forEach(function (s, i) { arm(g1, 440, ay[i], s); });
    S.l1a = el('line', { x1: 136, y1: 150, x2: 404, y2: 150, stroke: C.b, 'stroke-width': 3, 'stroke-linecap': 'round' }, g1);
    S.l1b = el('line', { x1: 134, y1: 262, x2: 404, y2: 160, stroke: C.a, 'stroke-width': 3, 'stroke-linecap': 'round' }, g1);
    S.l1c = el('line', { x1: 136, y1: 390, x2: 404, y2: 390, stroke: C.b, 'stroke-width': 3, 'stroke-linecap': 'round' }, g1);
    S.pref1 = T(g1, 440, 196, 'a1 の選好：p1 ＞ p2', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.x1 = el('g', {}, g1);
    el('line', { x1: 255, y1: 196, x2: 285, y2: 226, stroke: C.a, 'stroke-width': 4 }, S.x1);
    el('line', { x1: 285, y1: 196, x2: 255, y2: 226, stroke: C.a, 'stroke-width': 4 }, S.x1);
    T(S.x1, 270, 252, 'p2：報酬 0', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 140, '取り合い（衝突）', C.a, [['腕は最も好むプレイヤーを', 16], ['1 人だけ受け入れる', 16], null, ['負けた p2 は、a1 の報酬を', 16], ['観測できず学べない', 16], null, ['中央の調整役はいない', 15, C.muted]]);
    TZ.note(g1, '模式図（解説者が置いた例）');

    // ===== scene 2: plausible set + UCB =====
    var g2 = S.g[1];
    T(g2, 80, 80, 'p2 の各腕の UCB（前の回：a1 を p1 が取った）', { 'font-size': 15, fill: C.muted });
    var ucb = [0.92, 0.70, 0.55, 0.40];
    S.rows2 = ucb.map(function (v, k) {
      var y = 120 + k * 64, row = el('g', {}, g2);
      T(row, 80, y + 24, 'a' + (k + 1), { 'font-size': 16, fill: C.ink });
      el('rect', { x: 130, y: y + 6, width: 340, height: 26, rx: 4, fill: C.panel }, row);
      var bar = el('rect', { x: 130, y: y + 6, width: 0, height: 26, rx: 4, fill: k === 0 ? C.gray : (k === 1 ? C.b : C.b), 'fill-opacity': k === 1 ? 1 : 0.35 }, row);
      return { row: row, bar: bar, w: 340 * v, t0: 8.6 + k * 0.4 };
    });
    S.cross2 = el('g', {}, g2);
    el('line', { x1: 70, y1: 139, x2: 490, y2: 139, stroke: C.a, 'stroke-width': 3 }, S.cross2);
    T(S.cross2, 130, 108, 'a1 は p1（a1 が p2 より優先）が取ったので候補から外す', { 'font-size': 14, fill: C.a });
    S.pick2 = T(g2, 480, 207, '候補の中で最大', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.p2 = TZ.panel(g2, PX, 140, 'CA-UCB の 1 回', C.b, [['1. 候補の集合を作る：', 15], ['  前の回に優先される人が', 15], ['  取った腕を除く', 15], ['2. 候補から UCB 最大を選ぶ', 15], ['3. 勝てば UCB を更新', 15], null, ['確率 λ で前の腕にとどまる', 15, C.muted]]);
    TZ.note(g2, '模式図（UCB の値は解説者が置いた例）');

    // ===== scene 3: cycle and random delay =====
    var g3 = S.g[2];
    T(g3, 70, 78, '例 1：p1・p2 とも a1 ＞ a2。a1 は p1 を、a2 は p2 を優先する', { 'font-size': 15, fill: C.muted });
    var cyc = [['a1', 'a1'], ['a2', 'a2'], ['a1', 'a1'], ['a2', 'a2']];
    var fix = [['a1', 'a1'], ['a2', 'a2'], ['a1', 'a2'], ['a1', 'a2']];
    S.cells3 = [];
    function rowOf(data, y0, label, t0, good) {
      T(g3, 70, y0 - 12, label, { 'font-size': 15, 'font-weight': 600, fill: good ? C.b : C.a });
      ['p1', 'p2'].forEach(function (p, i) { T(g3, 70, y0 + 28 + i * 44, p, { 'font-size': 15, fill: C.ink }); });
      data.forEach(function (col, t) {
        col.forEach(function (a, i) {
          var x = 120 + t * 90, y = y0 + 6 + i * 44;
          var conflict = col[0] === col[1];
          var r = el('rect', { x: x, y: y, width: 78, height: 34, rx: 6, fill: conflict ? C.a : C.b, 'fill-opacity': conflict ? 0.18 : 0.16, stroke: conflict ? C.a : C.b, 'stroke-width': 1.4 }, g3);
          var tx = el('text', { x: x + 39, y: y + 23, 'font-size': 15, 'text-anchor': 'middle', fill: C.ink }, g3);
          tx.textContent = a;
          S.cells3.push({ r: r, tx: tx, t0: t0 + t * 0.6 });
        });
      });
    }
    rowOf(cyc, 120, 'λ = 0：同じ腕を交互に取り合い、ずっと衝突', 16.6, false);
    rowOf(fix, 300, 'λ ＞ 0：p2 が前の腕にとどまった回に循環が切れる', 19.6, true);
    S.p3 = TZ.panel(g3, PX, 140, '乱数の待ち', C.b, [['決定的な選び方では', 15], ['循環から抜けられない', 15], null, ['確率 λ で前の回の腕に', 15], ['とどまると、循環が切れ', 15], ['安定な組に落ち着く', 15]]);
    TZ.note(g3, '模式図（論文の例 1 をもとに解説者が作図）');

    // ===== scene 4: guarantees =====
    var g4 = S.g[3];
    T(g4, 70, 70, '安定後悔の上界（T は回数、Δ は報酬の差の最小値）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var cards = [
      ['腕の選好が共通（定理 2）', 'O(log T / Δ²)', '順位 k について 3 乗、腕の数 L について 1 次', C.b],
      ['選好に仮定なし（定理 6・系 7）', 'O(log² T)', '定数はプレイヤー数 N について指数的', C.b],
      ['参考：中央で調整（Liu ら 2020）', 'O(log T)', '順位 k について 1 次', C.muted]
    ];
    S.cards4 = cards.map(function (c, i) {
      var g = el('g', {}, g4), y = 100 + i * 120;
      el('rect', { x: 70, y: y, width: 820, height: 100, rx: 12, fill: i < 2 ? C.bsoft : C.panel }, g);
      T(g, 96, y + 36, c[0], { 'font-size': 16, 'font-weight': 600, fill: c[3] });
      T(g, 96, y + 74, c[2], { 'font-size': 15, fill: C.ink });
      T(g, 860, y + 60, c[1], { 'font-size': 26, 'font-weight': 650, fill: c[3], 'text-anchor': 'end' });
      return { g: g, t0: 24.6 + i * 1.4 };
    });
    TZ.note(g4, '論文の定理の次数をまとめた図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['腕の選好が共通', '安定後悔 O(log T)'], ['選好に仮定なし', '安定後悔 O(log² T)']],
      venue: 'JMLR 2021', title: ['Bandit Learning in', 'Decentralized Matching Markets'], tsize: 32,
      sub: '分権型のマッチング市場でのバンディット学習', authors: ['Lydia T. Liu, Feng Ruan, Horia Mania, Michael I. Jordan'], url: 'arxiv.org/abs/2012.07348'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.l1a.setAttribute('opacity', seg(t, 0.8, 1.4));
    S.l1b.setAttribute('opacity', seg(t, 1.2, 1.8));
    S.l1c.setAttribute('opacity', seg(t, 1.6, 2.2));
    S.pref1.setAttribute('opacity', seg(t, 2.4, 3.0));
    S.x1.setAttribute('opacity', seg(t, 3.4, 4.0));
    S.l1b.setAttribute('stroke-opacity', 1 - 0.6 * seg(t, 3.4, 4.0));
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    S.rows2.forEach(function (r) {
      r.row.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.3));
      r.bar.setAttribute('width', r.w * seg(t, r.t0, r.t0 + 0.8));
    });
    S.cross2.setAttribute('opacity', seg(t, 11.0, 11.6));
    S.pick2.setAttribute('opacity', seg(t, 12.2, 12.8));
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));
    S.cells3.forEach(function (c) { var v = seg(t, c.t0, c.t0 + 0.4); c.r.setAttribute('opacity', v); c.tx.setAttribute('opacity', v); });
    S.p3.setAttribute('opacity', seg(t, 21.6, 22.4));
    S.cards4.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.7)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
