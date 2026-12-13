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
// teaser-scenes.js — Kapoor, Sun, Srivastava, Ye, A Hazard Based Approach to User Return Time Prediction
// (KDD 2014). Unofficial explainer.
// Scenes 1-3 are schematics with explainer-chosen toy users and curves (labelled 模式図). Scene 4 uses the
// WRMSE values of Table 3 (Last.fm, test period) in UMN technical report TR 14-015.
// Colours: orange = baselines that regress / classify the return time directly; blue = Cox hazard model.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '利用者は「訪問中」と「不在」を行き来する。予測したいのは、不在が何日続くか（再訪までの時間）。', en: '' },
    { ja: 'まだ戻っていない利用者の不在は長さが未確定。<span class="A">日数を直接当てる回帰</span>はこれをうまく使えない。', en: '' },
    { ja: '<span class="B">Cox モデル</span>で日ごとの再訪の確率を推定し、まだ戻らない確率 S(t) を 60 日まで足して期待日数にする。', en: '' },
    { ja: 'Last.fm のテスト期間で、再訪までの日数の誤差（WRMSE）がどの回帰より小さかった。', en: '' },
    { ja: '解約のないサービスで、離脱を「戻ってくるまでの時間」として予測した研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scenes 1-2 share a timeline =====
    var g1 = S.g[0];
    var X0 = 80, DX = 16;
    // days with visits (index of day 0..33); last gap is censored at observation end (day 33)
    var visits = [0, 1, 2, 6, 7, 16, 17, 18, 21];
    var gaps = [[2, 6, '4 日'], [7, 16, '9 日'], [18, 21, '3 日']];
    function timeline(g, y, withCens) {
      el('line', { x1: X0, x2: X0 + 34 * DX, y1: y + 12, y2: y + 12, stroke: C.hair, 'stroke-width': 2 }, g);
      var marks = visits.map(function (d) {
        return el('rect', { x: X0 + d * DX, y: y, width: DX - 3, height: 24, rx: 3, fill: C.b }, g);
      });
      var gl = gaps.map(function (gp) {
        var gg = el('g', {}, g), xa = X0 + gp[0] * DX + DX, xb = X0 + gp[1] * DX - 3;
        el('path', { d: 'M' + xa + ' ' + (y + 40) + ' v6 H' + xb + ' v-6', fill: 'none', stroke: C.ink, 'stroke-width': 1.5 }, gg);
        T(gg, (xa + xb) / 2, y + 68, gp[2], { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
        return gg;
      });
      var cg = el('g', {}, g);
      var xa = X0 + 22 * DX, xb = X0 + 33 * DX;
      el('path', { d: 'M' + xa + ' ' + (y + 40) + ' v6 H' + xb, fill: 'none', stroke: withCens ? C.a : C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, cg);
      T(cg, (xa + xb) / 2, y + 68, '? 日（まだ戻らない）', { 'font-size': 15, 'text-anchor': 'middle', fill: withCens ? C.a : C.ink, 'font-weight': withCens ? 650 : 400 });
      el('line', { x1: xb + 6, x2: xb + 6, y1: y - 18, y2: y + 50, stroke: C.muted, 'stroke-width': 1.5 }, g);
      T(g, xb + 6, y - 26, '観測の終わり', { 'font-size': 13, 'text-anchor': 'middle', fill: C.muted });
      return { marks: marks, gl: gl, cg: cg };
    }
    T(g1, X0, 110, 'ある利用者の日ごとの利用（青＝訪問のあった日）', { 'font-size': 15, fill: C.muted });
    S.tl1 = timeline(g1, 160, false);
    S.p1 = el('g', {}, g1);
    T(S.p1, X0, 330, '不在の長さ ＝ 再訪までの時間 T', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    T(S.p1, X0, 362, '60 日を超える不在は 60 日で打ち切る（論文の設定）', { 'font-size': 15, fill: C.muted });
    TZ.note(g1, '模式図（訪問の日は解説者の例）');

    var g2 = S.g[1];
    T(g2, X0, 110, '同じ利用者の不在の観測', { 'font-size': 15, fill: C.muted });
    S.tl2 = timeline(g2, 160, true);
    S.pa2 = TZ.panel(g2, X0, 320, '日数を直接当てる回帰', C.a, [['「? 日」の正解がないので', 15], ['除くと早い再訪の側に偏る', 15]]);
    S.pb2 = TZ.panel(g2, 520, 320, '生存時間分析', C.b, [['「少なくとも 11 日は戻らない」', 15], ['という打ち切りの観測として使う', 15]]);
    TZ.note(g2, '模式図');

    // ===== scene 3: hazard -> survival curve -> expected return time =====
    var g3 = S.g[2];
    var AX = 90, AY = 420, AW = 460, AH = 280;
    el('line', { x1: AX, x2: AX + AW, y1: AY, y2: AY, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: AX, x2: AX, y1: AY, y2: AY - AH - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, AX - 10, AY - AH + 5, '1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, AX - 10, AY + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, AX, AY - AH - 24, 'S(t)：t 日たってもまだ戻らない確率', { 'font-size': 15, fill: C.muted });
    [0, 15, 30, 45, 60].forEach(function (d) {
      T(g3, AX + d / 60 * AW, AY + 24, d + ' 日', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    function curve(h) {
      var pts = [], area = 'M' + AX + ' ' + AY;
      for (var d = 0; d <= 60; d++) {
        var s = Math.exp(-h * d), x = AX + d / 60 * AW, y = AY - s * AH;
        pts.push(x + ',' + y); area += ' L' + x + ' ' + y;
      }
      return { line: pts.join(' '), area: area + ' L' + (AX + AW) + ' ' + AY + ' Z' };
    }
    var cA = curve(0.04), cB = curve(0.15);
    S.area3 = el('path', { d: cA.area, fill: C.b, 'fill-opacity': 0.15 }, g3);
    S.lineA = el('polyline', { points: cA.line, fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    S.lineB = el('polyline', { points: cB.line, fill: 'none', stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g3);
    S.labA = el('g', {}, g3);
    el('line', { x1: AX, x2: AX + 36, y1: AY + 56, y2: AY + 56, stroke: C.b, 'stroke-width': 3 }, S.labA);
    T(S.labA, AX + 46, AY + 61, '訪問がまばらな利用者', { 'font-size': 14, fill: C.b });
    S.labB = el('g', {}, g3);
    el('line', { x1: AX + 230, x2: AX + 266, y1: AY + 56, y2: AY + 56, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, S.labB);
    T(S.labB, AX + 276, AY + 61, '訪問の密な利用者（早く戻る）', { 'font-size': 14, fill: C.b });
    S.areaLab = T(g3, AX + 215, AY - 22, '面積 ＝ 期待日数', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    S.p3 = TZ.panel(g3, PX, 130, 'Cox 比例ハザードモデル', C.b, [['λ(t) = λ0(t)·exp(βX)', 16, C.ink, 600], null, ['λ0(t)：共通の基準のハザード', 14], ['X：訪問の密度、直前の不在、', 14], ['　 聴いた長さなど', 14], null, ['E[T] ≈ S(0) + … + S(60)', 16, C.ink, 600]]);
    TZ.note(g3, '模式図（曲線は解説者が置いた例）');

    // ===== scene 4: Table 3 test WRMSE =====
    var g4 = S.g[3];
    T(g4, 70, 64, 'Last.fm のテスト期間の WRMSE（日、低いほど良い。論文 Table 3）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var rows = [['平均', 10.40], ['線形回帰', 9.37], ['決定木の回帰', 9.15], ['SVM', 10.33], ['ニューラルネット', 9.36], ['ハザードモデル', 8.45]];
    var BX0 = 260, BX1 = 820, VM = 12;
    el('line', { x1: BX0, x2: BX0, y1: 92, y2: 470, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.bars4 = rows.map(function (r, i) {
      var y = 100 + i * 60, col = i === 5 ? C.b : C.a, w = (BX1 - BX0) * r[1] / VM;
      T(g4, BX0 - 12, y + 30, r[0], { 'font-size': 15, fill: col, 'text-anchor': 'end', 'font-weight': i === 5 ? 650 : 400 });
      var rect = el('rect', { x: BX0, y: y + 10, width: 0, height: 30, fill: col }, g4);
      var lab = el('text', { x: BX0 + w + 8, y: y + 31, 'font-size': 15, 'font-weight': 600, fill: col }, g4);
      lab.textContent = r[1].toFixed(2);
      return { rect: rect, lab: lab, w: w, t0: 24.6 + i * 0.45 };
    });
    TZ.note(g4, 'UMN 技術報告 TR 14-015 の Table 3 の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['Last.fm（テスト、WRMSE）', '10.40 → 8.45 日'], ['自社データ（10 分割 CV）', '19.41 → 16.58 日']],
      venue: 'KDD 2014', title: ['A Hazard Based Approach to', 'User Return Time Prediction'], tsize: 30,
      sub: 'ハザードモデルによる利用者の再訪までの時間の予測', authors: ['Komal Kapoor, Mingxuan Sun, Jaideep Srivastava, Tao Ye'], url: 'doi.org/10.1145/2623330.2623348'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.tl1.marks.forEach(function (m, i) { m.setAttribute('opacity', seg(t, 0.6 + i * 0.25, 0.9 + i * 0.25)); });
    S.tl1.gl.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 3.2 + i * 0.5, 3.7 + i * 0.5)); });
    S.tl1.cg.setAttribute('opacity', seg(t, 4.8, 5.3));
    S.p1.setAttribute('opacity', seg(t, 5.4, 6.0));
    S.pa2.setAttribute('opacity', seg(t, 10.0, 10.6));
    S.pb2.setAttribute('opacity', seg(t, 12.0, 12.6));
    var k = seg(t, 17.0, 18.6);
    S.lineA.setAttribute('stroke-dasharray', 1200 * k + ' 2000');
    S.lineB.setAttribute('opacity', seg(t, 19.4, 20.0));
    S.labA.setAttribute('opacity', seg(t, 18.4, 19.0));
    S.labB.setAttribute('opacity', seg(t, 19.8, 20.4));
    S.area3.setAttribute('opacity', seg(t, 20.8, 21.6));
    S.areaLab.setAttribute('opacity', seg(t, 21.2, 21.8));
    S.p3.setAttribute('opacity', seg(t, 16.8, 17.6));
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
