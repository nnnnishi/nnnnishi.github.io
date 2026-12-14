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
// teaser-scenes.js — Abel, Deldjoo, Elahi, Kohlsdorf, RecSys Challenge 2017: Offline and Online Evaluation
// (RecSys 2017). Unofficial explainer.
// Scene 1 is a schematic. Scene 2 uses the scoring rules on the official challenge site. Scene 3 uses the
// phase description on the official site. Scene 4 uses the participation numbers in the abstract.
// Colours: orange = offline phase / negative signals; blue = online phase / two-sided score.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '新しい求人が出たら、<span class="B">関心を持ちそうで、採用側にも合う利用者</span>を選んで届ける。', en: '' },
    { ja: '得点は利用者の反応と、採用担当者の関心の両方から決まる。採用担当者の関心が最も重い。', en: '' },
    { ja: '<span class="A">オフライン評価</span>の上位チームが、<span class="B">XING の実サービスでのオンライン評価</span>に進んだ。', en: '' },
    { ja: '262 チームが登録し、18 チームが 90 万人を超える利用者に推薦を届けた。', en: '' },
    { ja: '求人の推薦で、両側の反応を得点にして実サービスで評価した公開のコンテスト。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: task =====
    var g1 = S.g[0];
    S.job1 = el('g', {}, g1);
    el('rect', { x: 70, y: 220, width: 150, height: 80, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.job1);
    T(S.job1, 145, 254, '新しい求人 p', { 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: C.b });
    T(S.job1, 145, 280, '反応の履歴なし', { 'font-size': 13, 'text-anchor': 'middle', fill: C.muted });
    var users = [[0.9, 0.2], [0.8, 0.9], [0.3, 0.8], [0.7, 0.7], [0.2, 0.3]];
    S.u1 = users.map(function (u, i) {
      var y = 110 + i * 72, gg = el('g', {}, g1), pick = u[0] > 0.6 && u[1] > 0.6;
      el('circle', { cx: 330, cy: y, r: 20, fill: '#fff', stroke: pick ? C.b : C.gray, 'stroke-width': 2 }, gg);
      T(gg, 330, y + 5, '利' + (i + 1), { 'font-size': 13, 'text-anchor': 'middle', fill: C.ink });
      T(gg, 364, y - 2, '関心 ' + (u[0] > 0.6 ? '高' : '低'), { 'font-size': 13, fill: u[0] > 0.6 ? C.ink : C.muted });
      T(gg, 364, y + 16, '採用側に合う ' + (u[1] > 0.6 ? '高' : '低'), { 'font-size': 13, fill: u[1] > 0.6 ? C.ink : C.muted });
      var ln = el('line', { x1: 222, y1: 260, x2: 308, y2: y, stroke: C.b, 'stroke-width': 2.4 }, g1);
      return { g: gg, ln: ln, pick: pick, t0: 1.0 + i * 0.4 };
    });
    S.p1 = TZ.panel(g1, PX, 120, '課題', C.ink, [['(a) 通知を受けたいと', 15], ['思いそうで', 15], ['(b) 候補者として適した', 15], ['利用者を選ぶ', 15], null, ['1 人は 1 回しか', 15, C.muted], ['提出できない', 15, C.muted]]);
    TZ.note(g1, '模式図');

    // ===== scene 2: scoring =====
    var g2 = S.g[1];
    T(g2, 70, 84, '推薦した利用者と求人の組 1 つの点（公式サイトの説明）', { 'font-size': 15, fill: C.muted });
    var rows = [['クリック', 1, C.gray], ['ブックマーク・返信', 5, C.gray], ['採用担当者の関心', 20, C.b], ['削除のみ', -10, C.a]];
    var X0 = 330, U = 11;
    el('line', { x1: X0, x2: X0, y1: 100, y2: 380, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    S.r2 = rows.map(function (r, i) {
      var y = 112 + i * 66;
      T(g2, 200, y + 30, r[0], { 'font-size': 15, fill: r[2] === C.gray ? C.ink : r[2], 'text-anchor': 'end' });
      var rect = el('rect', { x: X0, y: y + 8, width: 0, height: 32, fill: r[2] }, g2);
      var lab = el('text', { x: r[1] > 0 ? X0 + r[1] * U + 8 : X0 + 8, y: y + 30, 'font-size': 15, 'font-weight': 600, fill: r[2] === C.gray ? C.ink : r[2] }, g2);
      lab.textContent = (r[1] > 0 ? '+' : '−') + Math.abs(r[1]);
      return { rect: rect, lab: lab, v: r[1], t0: 8.8 + i * 0.6 };
    });
    T(g2, 70, 420, '有料会員の利用者は 2 倍。正の点の利用者が 1 人でもいた求人にはさらに加点', { 'font-size': 15, fill: C.ink });
    S.p2 = TZ.panel(g2, PX, 120, '両側の反応', C.b, [['利用者の反応だけでなく', 15], ['採用担当者の関心に', 15], ['最も大きな点', 15], null, ['1 組の最大は 52 点', 15, C.muted]]);
    TZ.note(g2, '公式サイトの得点の説明から作図');

    // ===== scene 3: two phases =====
    var g3 = S.g[2];
    S.ph3 = [];
    [[70, 'オフライン評価', ['固定した過去のデータ', '固定した対象の求人', '解答を提出して採点'], C.a], [360, 'オンライン評価', ['毎日新しい求人を API で配布', 'XING の実サービスで配信', '5 月 1 日〜6 月 4 日']]].forEach(function (p, i) {
      var gg = el('g', {}, g3), col = p[3] || C.b;
      el('rect', { x: p[0], y: 120, width: 250, height: 230, rx: 14, fill: '#fff', stroke: col, 'stroke-width': 2 }, gg);
      T(gg, p[0] + 125, 160, p[1], { 'font-size': 19, 'font-weight': 650, 'text-anchor': 'middle', fill: col });
      p[2].forEach(function (l, k) { T(gg, p[0] + 22, 210 + k * 40, l, { 'font-size': 15, fill: C.ink }); });
      S.ph3.push({ g: gg, t0: 16.6 + i * 1.8 });
    });
    S.ar3 = el('g', {}, g3);
    el('path', { d: 'M326 235 L352 235 M344 227 L352 235 L344 243', fill: 'none', stroke: C.ink, 'stroke-width': 2 }, S.ar3);
    T(S.ar3, 340, 390, '上位チームが進む（抄録では上位 25 チーム）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 120, '実際の利用者に届く', C.b, [['活動のフィード、', 15], ['求人の一覧、メール、', 15], ['採用担当者の道具', 15], null, ['勝者はオンライン評価の', 15, C.muted], ['勝者とする', 15, C.muted]]);
    TZ.note(g3, '公式サイトの説明から作図');

    // ===== scene 4: participation =====
    var g4 = S.g[3];
    T(g4, 70, 64, '参加の規模（抄録）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var bars = [['登録したチーム', 262, C.a], ['参加したチーム', 103, C.a], ['オンラインで配信したチーム', 18, C.b]];
    var BX = 320, BW = 420;
    S.b4 = bars.map(function (b, i) {
      var y = 100 + i * 70;
      T(g4, BX - 12, y + 30, b[0], { 'font-size': 15, fill: b[2], 'text-anchor': 'end' });
      var rect = el('rect', { x: BX, y: y + 10, width: 0, height: 32, fill: b[2] }, g4);
      var lab = el('text', { x: BX + b[1] / 262 * BW + 8, y: y + 32, 'font-size': 15, 'font-weight': 600, fill: b[2] }, g4);
      lab.textContent = b[1];
      return { rect: rect, lab: lab, w: b[1] / 262 * BW, t0: 24.6 + i * 0.6 };
    });
    el('line', { x1: BX, x2: BX, y1: 96, y2: 316, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.c4 = [['オフラインの解答', '6,100 件超'], ['推薦を受けた XING の利用者', '90 万人超']].map(function (c, i) {
      var gg = el('g', {}, g4), x = 120 + i * 360;
      el('rect', { x: x, y: 360, width: 320, height: 80, rx: 12, fill: C.bsoft }, gg);
      T(gg, x + 160, 392, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(gg, x + 160, 424, c[1], { 'font-size': 20, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      return { g: gg, t0: 27.0 + i * 0.6 };
    });
    TZ.note(g4, '抄録の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['登録から実配信まで', '262 → 18 チーム'], ['推薦を受けた利用者', '90 万人超']],
      venue: 'ACM RECSYS 2017', title: ['RecSys Challenge 2017:', 'Offline and Online Evaluation'], tsize: 32,
      sub: '新しい求人に、関心を持ち採用側にも合う利用者を選ぶ', authors: ['Fabian Abel, Yashar Deldjoo, Mehdi Elahi, Daniel Kohlsdorf'], url: 'doi.org/10.1145/3109859.3109954'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.job1.setAttribute('opacity', seg(t, 0.4, 1.0));
    S.u1.forEach(function (u) {
      u.g.setAttribute('opacity', seg(t, u.t0, u.t0 + 0.4));
      u.ln.setAttribute('opacity', u.pick ? seg(t, 3.6, 4.2) : 0);
    });
    S.p1.setAttribute('opacity', seg(t, 4.6, 5.4));
    S.r2.forEach(function (r) {
      var w = Math.abs(r.v) * 11 * H.ease(seg(t, r.t0, r.t0 + 0.6));
      r.rect.setAttribute('width', w);
      r.rect.setAttribute('x', r.v > 0 ? 330 : 330 - w);
      r.lab.setAttribute('opacity', seg(t, r.t0 + 0.4, r.t0 + 0.8));
    });
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.ph3.forEach(function (p) { p.g.setAttribute('opacity', seg(t, p.t0, p.t0 + 0.6)); });
    S.ar3.setAttribute('opacity', seg(t, 17.6, 18.2));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.b4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
    S.c4.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.5)); });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
