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
// teaser-scenes.js — Hohnhold, O'Brien, Tang, Focusing on the Long-term: It's Good for Users and Business
// (KDD 2015). Unofficial explainer.
// Scene 1 is a schematic after the description of Figure 5 (mobile ad-load increase); its curve shapes are
// the explainer's. Scene 2 is a schematic of the Post-Period design (Figure 1B). Scene 3 draws the
// exponential learning model with beta = 0.012/day from Section 3.2.1. Scene 4 uses equations (7) and (11)
// and the fit statistics printed in Figure 4.
// Colours: orange = short-term effect (what an ordinary A/B test sees); blue = long-term / learned effect.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '広告を増やすと<span class="A">短期の収益</span>は上がる。だが利用者が広告を見なくなると、<span class="B">長期の収益</span>の増加は消えうる。', en: '' },
    { ja: '処置の後に両群を同じ条件に戻す。そこで残る CTR の差が、処置の間に利用者が学習した効果である。', en: '' },
    { ja: '学習はゆっくり進む。半減期は約 60 日で、90 日の実験で見えるのは全体の約 65%。', en: '' },
    { ja: '学習を決めるのは広告の量ではなく質。短期の質の指標から学習を予測し、長期の収益の評価基準にした。', en: '' },
    { ja: '短期の A/B テストから長期の効果を見積もり、モバイル検索の広告を半分に減らす判断に使った研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: short-term gain vs long-term =====
    var g1 = S.g[0];
    var AX = 90, AY = 300, AW = 480;
    T(g1, AX, 90, '広告を増やす処置の RPM の変化（対照との差）', { 'font-size': 15, fill: C.muted });
    el('line', { x1: AX, x2: AX + AW, y1: AY, y2: AY, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: AX, x2: AX, y1: 120, y2: 420, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, AX - 10, AY + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, AX + AW, AY + 30, '処置の日数 →', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.short1 = el('line', { x1: AX, x2: AX + AW, y1: 170, y2: 170, stroke: C.a, 'stroke-width': 3 }, g1);
    S.shortL = T(g1, AX + 10, 158, '短期の効果（学習なし）', { 'font-size': 15, fill: C.a, 'font-weight': 600 });
    var pts = [];
    for (var d = 0; d <= 200; d += 4) pts.push((AX + d / 200 * AW) + ',' + (AY - 130 * Math.exp(-0.02 * d)));
    S.long1 = el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g1);
    S.longL = T(g1, AX + 250, AY - 30, '学習を含む長期の効果 → 0 付近', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    S.p1 = TZ.panel(g1, PX, 140, 'モバイル検索の実験（2013 年）', C.ink, [['短期の RPM は大きく増えた', 15, C.a], ['長期の RPM の見積もりは', 15, C.b], ['ほぼ 0 だった', 15, C.b]]);
    TZ.note(g1, '模式図（論文の図 5 の説明にもとづく。曲線の形は解説者による）');

    // ===== scene 2: Post-Period design =====
    var g2 = S.g[1];
    var cols = [['前の期間（A/A）', 'c', 'c'], ['処置の期間', 'e', 'c'], ['後の期間（A/A）', 'c', 'c']];
    var CX = 200, CW = 210;
    T(g2, 90, 210, '実験群 E', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(g2, 90, 300, '対照群 C', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    S.cols2 = cols.map(function (c, i) {
      var gg = el('g', {}, g2), x = CX + i * (CW + 10);
      T(gg, x + CW / 2, 150, c[0], { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      [c[1], c[2]].forEach(function (tr, j) {
        var on = tr === 'e';
        el('rect', { x: x, y: 180 + j * 90, width: CW, height: 50, rx: 8, fill: on ? C.a : C.panel }, gg);
        T(gg, x + CW / 2, 211 + j * 90, on ? '処置 e（広告を増やす）' : '対照 c', { 'font-size': 15, 'text-anchor': 'middle', fill: on ? '#fff' : C.ink, 'font-weight': on ? 600 : 400 });
      });
      return gg;
    });
    S.diff2 = el('g', {}, g2);
    var dx = CX + 2 * (CW + 10);
    el('rect', { x: dx - 6, y: 172, width: CW + 12, height: 156, rx: 10, fill: 'none', stroke: C.b, 'stroke-width': 3 }, S.diff2);
    T(S.diff2, dx + CW / 2, 370, '同じ処置なのに残る CTR の差', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.diff2, dx + CW / 2, 396, '＝ 学習の効果 Ũ_CTR', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.ccd2 = T(g2, 90, 460, '毎日処置を受ける群と、その日だけ受ける群を比べる CCD 法なら、学習を毎日追える', { 'font-size': 15, fill: C.ink });
    TZ.note(g2, '模式図（Post-Period 法。論文の図 1B にあたる）');

    // ===== scene 3: learning curve =====
    var g3 = S.g[2];
    var LX = 90, LY = 420, LW = 480, LH = 280, DMAX = 240;
    el('line', { x1: LX, x2: LX + LW, y1: LY, y2: LY, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: LX, x2: LX, y1: LY, y2: LY - LH - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, LX, LY - LH - 24, '学習した効果の割合 1 − e^(−0.012 t)', { 'font-size': 15, fill: C.muted });
    el('line', { x1: LX, x2: LX + LW, y1: LY - LH, y2: LY - LH, stroke: C.hair, 'stroke-dasharray': '4 4' }, g3);
    T(g3, LX - 10, LY - LH + 5, '100%', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    T(g3, LX - 10, LY + 5, '0', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    [0, 60, 120, 180, 240].forEach(function (d) { T(g3, LX + d / DMAX * LW, LY + 24, d + ' 日', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    var lp = [];
    for (var t = 0; t <= DMAX; t += 3) lp.push((LX + t / DMAX * LW) + ',' + (LY - LH * (1 - Math.exp(-0.012 * t))));
    S.curve3 = el('polyline', { points: lp.join(' '), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3);
    function mark(dd, txt, dy, left) {
      var g = el('g', {}, g3), x = LX + dd / DMAX * LW, y = LY - LH * (1 - Math.exp(-0.012 * dd));
      el('line', { x1: x, x2: x, y1: y, y2: LY, stroke: C.ink, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g);
      el('circle', { cx: x, cy: y, r: 5, fill: C.b }, g);
      T(g, left ? x - 12 : x + 10, y + dy, txt, { 'font-size': 15, fill: C.ink, 'font-weight': 600, 'text-anchor': left ? 'end' : 'start' });
      return g;
    }
    S.m60 = mark(58, '約 60 日で半分', -8, true);
    S.m90 = mark(90, '90 日で約 65%', 34);
    S.p3 = TZ.panel(g3, PX, 140, '学習の速さ', C.b, [['β ≈ 0.012／日', 16, C.ink, 600], ['半減期 ln2/β ≈ 60 日', 15], null, ['標準の実験は 90 日', 15], ['測定は過小になるので', 15, C.muted], ['補正の係数 Q をかける', 15, C.muted]]);
    TZ.note(g3, '論文 3.2.1 節の指数モデルを β = 0.012 で作図');

    // ===== scene 4: quality model and OEC =====
    var g4 = S.g[3];
    S.q4 = el('g', {}, g4);
    T(S.q4, 90, 110, '広告の量を同じにして質だけを変えると…', { 'font-size': 15, fill: C.muted });
    T(S.q4, 90, 145, '質の高い広告を見た群は CTR が上がり、低い広告を見た群は下がった', { 'font-size': 16, fill: C.ink });
    S.eq4 = el('g', {}, g4);
    el('rect', { x: 80, y: 180, width: 800, height: 96, rx: 12, fill: C.bsoft }, S.eq4);
    T(S.eq4, 110, 220, 'Ũ_CTR ≈ k1·Δ広告の関連性 ＋ k2·Δリンク先のページの質', { 'font-size': 20, 'font-weight': 650, fill: C.b });
    T(S.eq4, 110, 254, '170 の観測で決定係数 0.906（論文の図 4）。右辺は短期の A/B テストで測れる', { 'font-size': 15, fill: C.ink });
    S.oec4 = el('g', {}, g4);
    el('rect', { x: 80, y: 310, width: 800, height: 96, rx: 12, fill: C.panel }, S.oec4);
    T(S.oec4, 110, 350, '長期の収益 LT_RPM ＝ ΔRPM ＋ Q·Ũ_CTR', { 'font-size': 20, 'font-weight': 650, fill: C.ink });
    T(S.oec4, 110, 384, '短期の収益の変化 ＋ 利用者の学習による変化（式 11）', { 'font-size': 15, fill: C.ink });
    S.app4 = T(g4, 90, 452, '応用：2011 年にリンク先の質を重く見る順位づけへ。モバイル検索の広告を 50% 削減', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    TZ.note(g4, '論文の式 7・11 と図 4 の数値から作図');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['利用者の学習の半減期', '約 60 日'], ['モバイル検索の広告の量', '50% 削減']],
      venue: 'KDD 2015', title: ['Focusing on the Long-term:', "It's Good for Users and Business"], tsize: 30,
      sub: '長期に目を向けることは利用者にも事業にも良い', authors: ["Henning Hohnhold, Deirdre O'Brien, Diane Tang"], url: 'doi.org/10.1145/2783258.2788583'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.short1.setAttribute('opacity', seg(t, 0.8, 1.4)); S.shortL.setAttribute('opacity', seg(t, 1.0, 1.6));
    S.long1.setAttribute('stroke-dasharray', 1400 * seg(t, 2.4, 5.0) + ' 2000');
    S.longL.setAttribute('opacity', seg(t, 4.6, 5.2));
    S.p1.setAttribute('opacity', seg(t, 5.4, 6.0));
    S.cols2.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 8.6 + i * 1.0, 9.1 + i * 1.0)); });
    S.diff2.setAttribute('opacity', seg(t, 11.6, 12.2));
    S.ccd2.setAttribute('opacity', seg(t, 13.4, 14.0));
    S.curve3.setAttribute('stroke-dasharray', 1400 * seg(t, 16.6, 19.0) + ' 2000');
    S.m60.setAttribute('opacity', seg(t, 18.4, 19.0));
    S.m90.setAttribute('opacity', seg(t, 19.6, 20.2));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.0));
    S.q4.setAttribute('opacity', seg(t, 24.4, 25.0));
    S.eq4.setAttribute('opacity', seg(t, 26.0, 26.6));
    S.oec4.setAttribute('opacity', seg(t, 28.0, 28.6));
    S.app4.setAttribute('opacity', seg(t, 29.8, 30.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
