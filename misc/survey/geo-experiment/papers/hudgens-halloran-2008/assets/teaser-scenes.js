// ---- shared helpers for the geo-experiment explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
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
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Hudgens & Halloran, Toward Causal Inference With Interference (JASA, 2008).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図). Scene 4 uses Table 3 values
// from the hypothetical two-stage cholera vaccine trial (1.30, 2.81, 4.11, 3.64, 2.37 per 1,000/yr).
// Colours: orange = lower-coverage baseline phi / within-group direct comparison alone;
//          blue   = higher-coverage strategy psi / two-stage randomization & indirect/total/overall effects.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '集団内で干渉があると、<span class="A">同じ集団の処置群と非処置群の比較</span>だけでは間接的な保護を見落とす。', en: '' },
    { ja: '離れた集団に<span class="A">低割合 φ</span>と<span class="B">高割合 ψ</span>を割り当て、次に集団内の個体を割り当てる二段階ランダム化を行う。', en: '' },
    { ja: '2つの割当戦略と個人の処置から4つの因果効果を定義すると、<span class="B">総合効果</span>は直接効果と間接効果の和になる。', en: '' },
    { ja: '仮想的なコレラワクチン試験では 50% 接種群の直接効果 1.30 に対し、<span class="B">総合効果は 4.11</span>（間接 2.81）と3倍を超えた。', en: '' },
    { ja: '部分的干渉のもとでの4つの効果と二段階ランダム化による推定・分散推定の枠組みを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    var defs = el('defs', {}, svg);
    var mkB = el('marker', { id: 'hh-arB', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs);
    el('path', { d: 'M0 0 L10 5 L0 10 z', fill: C.b }, mkB);
    var mkA = el('marker', { id: 'hh-arA', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs);
    el('path', { d: 'M0 0 L10 5 L0 10 z', fill: C.a }, mkA);

    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: interference inside a single group =====
    var g1 = S.g[0];
    T(g1, 60, 78, '同じ集団（高い接種率）の内部', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    el('rect', { x: 60, y: 100, width: 550, height: 340, rx: 18, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 2 }, g1);
    var nodes1 = [
      { x: 150, y: 185, z: 1 }, { x: 260, y: 165, z: 1 }, { x: 375, y: 180, z: 0 }, { x: 495, y: 175, z: 1 },
      { x: 185, y: 315, z: 0 }, { x: 315, y: 295, z: 1 }, { x: 455, y: 325, z: 0 }, { x: 540, y: 270, z: 1 }
    ];
    var edges1 = [[0, 4], [1, 2], [1, 4], [3, 2], [3, 6], [5, 2], [5, 4], [5, 6], [7, 6]];
    S.e1 = edges1.map(function (e) {
      var a = nodes1[e[0]], b = nodes1[e[1]];
      return el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: C.a, 'stroke-width': 2.2, 'stroke-dasharray': '5 4', opacity: 0 }, g1);
    });
    S.n1 = nodes1.map(function (n) {
      var c = el('circle', { cx: n.x, cy: n.y, r: 22, fill: n.z ? C.b : '#fff', stroke: n.z ? C.b : C.a, 'stroke-width': 3 }, g1);
      var tx = el('text', { x: n.x, y: n.y + 5, 'font-size': 14, 'font-weight': 650, fill: n.z ? '#fff' : C.a, 'text-anchor': 'middle' }, g1);
      tx.textContent = n.z ? '処置' : '対照';
      return { c: c, tx: tx, z: n.z };
    });
    S.ring1 = nodes1.filter(function (n) { return !n.z; }).map(function (n) {
      return el('circle', { cx: n.x, cy: n.y, r: 30, fill: 'none', stroke: C.a, 'stroke-width': 2.2, opacity: 0 }, g1);
    });
    T(g1, 335, 415, '処置を受けた他者から、非処置の個体へ保護が波及する', { 'font-size': 15, fill: C.a, 'font-weight': 600, 'text-anchor': 'middle' });
    S.p1 = TZ.panel(g1, PX, 155, '単一集団の比較の罠', C.a, [
      ['非処置の個体も', 15], ['周囲の処置で守られる', 15], null,
      ['群内の差（直接効果）が', 15, C.a, 600], ['小さく見える', 15, C.a, 600], null,
      ['Ali ら (2005) 接種率>50%群', 14, C.muted], ['直接効果は 0.20 / 1,000', 14, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: two-stage randomization under partial interference =====
    var g2 = S.g[1];
    T(g2, 60, 74, '部分的干渉：集団どうしは十分に離れ、干渉は集団内だけ', { 'font-size': 15, fill: C.muted, 'font-weight': 600 });
    var grpSpec = [
      { x: 70, y: 110, strat: 1, name: '集団 1', tr: [1, 0, 1, 0, 1, 0] },
      { x: 255, y: 110, strat: 1, name: '集団 2', tr: [0, 1, 0, 1, 1, 0] },
      { x: 70, y: 280, strat: 0, name: '集団 3', tr: [1, 0, 0, 0, 1, 0] },
      { x: 255, y: 280, strat: 0, name: '集団 4', tr: [0, 0, 1, 0, 0, 1] },
      { x: 440, y: 280, strat: 0, name: '集団 5', tr: [0, 1, 0, 0, 1, 0] }
    ];
    S.grps2 = grpSpec.map(function (gs) {
      var box = el('rect', { x: gs.x, y: gs.y, width: 165, height: 145, rx: 14, fill: '#F8FAFC', stroke: C.gray, 'stroke-width': 2.2 }, g2);
      var lbl = T(g2, gs.x + 14, gs.y + 26, gs.name, { 'font-size': 15, 'font-weight': 650, fill: C.ink });
      var stag = T(g2, gs.x + 150, gs.y + 26, gs.strat ? 'ψ (50%)' : 'φ (30%)', { 'font-size': 14, 'font-weight': 650, fill: gs.strat ? C.b : C.a, 'text-anchor': 'end', opacity: 0 });
      var dots = gs.tr.map(function (z, j) {
        var cx = gs.x + 36 + (j % 3) * 46, cy = gs.y + 66 + Math.floor(j / 3) * 46;
        return { el: el('circle', { cx: cx, cy: cy, r: 14, fill: C.gray }, g2), z: z, strat: gs.strat };
      });
      return { box: box, lbl: lbl, stag: stag, dots: dots, strat: gs.strat };
    });
    T(g2, 445, 165, '第1段階：集団に', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    T(g2, 445, 189, '戦略 φ か ψ を割当', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
    T(g2, 445, 224, '第2段階：集団内で', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    T(g2, 445, 248, '個体を無作為割当', { 'font-size': 15, fill: C.b, 'font-weight': 600 });
    S.p2 = TZ.panel(g2, PX, 145, '二段階ランダム化', C.b, [
      ['集団間の干渉なし', 15, C.ink, 600], ['（部分的干渉）', 15, C.muted], null,
      ['第1段階：C 個を ψ、', 15], ['残りを φ に等確率割当', 15], null,
      ['第2段階：各集団で Kᵢ 人を', 15], ['等確率で処置に割当', 15]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: 4 causal effects & decomposition =====
    var g3 = S.g[2];
    T(g3, 60, 74, '2つの戦略 φ・ψ と個人の処置 z から定まる4つの効果', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    var bx = [
      { x: 75, y: 120, fill: '#FCEBDF', st: C.a, t1: '戦略 φ・非処置', t2: 'Ȳ(0; φ)' },
      { x: 375, y: 120, fill: C.bsoft, st: C.b, t1: '戦略 ψ・非処置', t2: 'Ȳ(0; ψ)' },
      { x: 75, y: 310, fill: '#F2F4F7', st: C.hair, t1: '戦略 φ・処置', t2: 'Ȳ(1; φ)' },
      { x: 375, y: 310, fill: C.bsoft, st: C.b, t1: '戦略 ψ・処置', t2: 'Ȳ(1; ψ)' }
    ];
    bx.forEach(function (b) {
      el('rect', { x: b.x, y: b.y, width: 215, height: 86, rx: 12, fill: b.fill, stroke: b.st, 'stroke-width': 2 }, g3);
      T(g3, b.x + 107, b.y + 34, b.t1, { 'font-size': 15, 'font-weight': 650, fill: b.st === C.hair ? C.muted : b.st, 'text-anchor': 'middle' });
      T(g3, b.x + 107, b.y + 64, b.t2, { 'font-size': 18, 'font-weight': 650, fill: b.st === C.hair ? C.muted : C.ink, 'text-anchor': 'middle' });
    });
    S.arI = el('line', { x1: 294, y1: 163, x2: 368, y2: 163, stroke: C.b, 'stroke-width': 3, 'marker-end': 'url(#hh-arB)', opacity: 0 }, g3);
    S.lbI = T(g3, 331, 148, '間接効果', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle', opacity: 0 });
    S.arD = el('line', { x1: 482, y1: 212, x2: 482, y2: 302, stroke: C.a, 'stroke-width': 3, 'marker-end': 'url(#hh-arA)', opacity: 0 }, g3);
    S.lbD = T(g3, 550, 263, '直接効果 (ψ)', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle', opacity: 0 });
    S.arT = el('line', { x1: 270, y1: 210, x2: 392, y2: 306, stroke: C.b, 'stroke-width': 3.2, 'stroke-dasharray': '7 5', 'marker-end': 'url(#hh-arB)', opacity: 0 }, g3);
    S.lbT = T(g3, 305, 276, '総合効果', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle', opacity: 0 });
    S.ov3 = T(g3, 332, 444, '全体効果：周辺平均の差 Ȳ(φ) − Ȳ(ψ)', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle', opacity: 0 });

    S.p3 = TZ.panel(g3, PX, 145, '厳密な分解', C.b, [
      ['総合効果 ＝', 16, C.b, 650], ['直接効果(ψ) ＋ 間接効果', 16, C.b, 650], null,
      ['二段階ランダム化で', 15], ['4効果すべて不偏推定', 15, C.ink, 600], null,
      ['層別干渉を置くと', 15, C.muted], ['保守的な分散推定が可能', 15, C.muted]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: Table 3 results (hypothetical cholera vaccine trial) =====
    var g4 = S.g[3];
    T(g4, 60, 74, '仮想コレラワクチン二段階試験の推定結果（1,000人・年あたりの発症減少）', { 'font-size': 15, fill: C.muted, 'font-weight': 600 });
    var x0 = 260, x1 = 605, y0 = 118, rowH = 68, vMax = 4.6;
    function sc4(v) { return x0 + (v / vMax) * (x1 - x0); }
    [0, 1, 2, 3, 4].forEach(function (v) {
      el('line', { x1: sc4(v), x2: sc4(v), y1: y0 - 8, y2: y0 + 5 * rowH - 8, stroke: C.hair, 'stroke-width': 1 }, g4);
      el('text', { x: sc4(v), y: y0 + 5 * rowH + 16, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g4).textContent = String(v);
    });
    el('line', { x1: x0, x2: x0, y1: y0 - 8, y2: y0 + 5 * rowH - 8, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var rows4 = [
      { label: '直接効果（50% 群）', v: 1.30, col: C.a, txt: '1.30' },
      { label: '間接効果（30% 対 50%）', v: 2.81, col: C.b, txt: '2.81' },
      { label: '総合効果（1.30 + 2.81）', v: 4.11, col: C.b, txt: '4.11' },
      { label: '直接効果（30% 群）', v: 3.64, col: '#5B6676', txt: '3.64' },
      { label: '全体効果（30% 対 50%）', v: 2.37, col: C.b, txt: '2.37' }
    ];
    S.b4 = rows4.map(function (r, i) {
      var y = y0 + i * rowH + 10;
      T(g4, x0 - 12, y + 22, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      var rect = el('rect', { x: x0, y: y, width: 0, height: 32, rx: 4, fill: r.col }, g4);
      var lab = el('text', { x: sc4(r.v) + 8, y: y + 22, 'font-size': 15, 'font-weight': 650, fill: r.col, opacity: 0 }, g4);
      lab.textContent = r.txt;
      return { rect: rect, lab: lab, w: sc4(r.v) - x0, t0: 25.0 + i * 0.55 };
    });
    S.p4 = TZ.panel(g4, PX, 145, '表 3 のポイント', C.b, [
      ['50% 群の直接効果 1.30 に対し', 15], ['総合効果は 4.11（3倍超）', 15, C.b, 650], null,
      ['30% 群の直接効果は 3.64', 15], ['接種率で推定対象が変わる', 15, C.a, 600], null,
      ['全体効果 2.37', 15, C.muted], ['50% 戦略の集団平均の改善', 15, C.muted]
    ]);
    TZ.note(g4, '論文 表 3（Ali ら 2005 にもとづく仮想試験）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['4つの因果効果', '総合 ＝ 直接 ＋ 間接'], ['二段階ランダム化', '不偏推定と層別干渉分散']],
      venue: 'JOURNAL OF THE AMERICAN STATISTICAL ASSOCIATION · 2008',
      title: ['Toward Causal Inference', 'With Interference'], tsize: 32,
      sub: '干渉のある状況での因果推論に向けて',
      authors: ['Michael G. Hudgens, M. Elizabeth Halloran'],
      url: 'doi.org/10.1198/016214508000000292'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.e1.forEach(function (l, i) { l.setAttribute('opacity', seg(t, 1.0 + i * 0.14, 1.6 + i * 0.14)); });
    S.ring1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 2.8 + i * 0.2, 3.5 + i * 0.2)); });
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));
    // scene 2
    S.grps2.forEach(function (g, i) {
      var k1 = seg(t, 9.0 + i * 0.25, 9.8 + i * 0.25);
      var col = g.strat ? C.b : C.a;
      g.box.setAttribute('stroke', H.mix(C.gray, col, k1));
      g.box.setAttribute('fill', H.mix('#F8FAFC', g.strat ? C.bsoft : '#FCEBDF', k1 * 0.65));
      g.stag.setAttribute('opacity', k1);
      g.dots.forEach(function (d, j) {
        var k2 = d.z ? seg(t, 11.4 + i * 0.18 + j * 0.08, 12.0 + i * 0.18 + j * 0.08) : 0;
        d.el.setAttribute('fill', H.mix(C.gray, g.strat ? C.b : C.a, k2));
      });
    });
    S.p2.setAttribute('opacity', seg(t, 12.6, 13.4));
    // scene 3
    var kI = seg(t, 17.0, 17.8), kD = seg(t, 18.2, 19.0), kT = seg(t, 19.6, 20.5);
    S.arI.setAttribute('opacity', kI); S.lbI.setAttribute('opacity', kI);
    S.arD.setAttribute('opacity', kD); S.lbD.setAttribute('opacity', kD);
    S.arT.setAttribute('opacity', kT); S.lbT.setAttribute('opacity', kT);
    S.ov3.setAttribute('opacity', seg(t, 20.8, 21.5));
    S.p3.setAttribute('opacity', seg(t, 21.0, 21.8));
    // scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
