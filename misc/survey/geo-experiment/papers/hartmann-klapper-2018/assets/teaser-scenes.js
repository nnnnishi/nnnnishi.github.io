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
    var n = o.cards.length, w = 310, gap = 50, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 38, width: w, height: 72, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 66, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 96, c[1], { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 162, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 210 + i * 36, 'font-size': o.tsize || 28, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 210 + o.title.length * 36;
    T(g, 480, y + 6, o.sub, { 'font-size': 18, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 52 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Hartmann & Klapper, Super Bowl Ads (Marketing Science, 2018).
// Unofficial explainer. The full text was not available: every scene is a schematic (模式図)
// of the abstract's claims, and no number in the drawings is an estimate from the paper.
// Colours: orange = game-day complementarity story (not supported);
//          blue   = viewership variation across markets / brand-sports association.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'スーパーボウルは多くの世帯が見て広告にも注目が集まり、市場ごとの視聴者数を広告主は選べない。', en: '' },
    { ja: '出場チームなどで<span class="B">市場ごと・年ごとの視聴率</span>が変わり、それが広告への接触の外生的な変動になる。', en: '' },
    { ja: '試合の日に売れるブランドは広告を出したブランドと一致せず、<span class="A">観戦のお供としての補完</span>では説明できない。', en: '' },
    { ja: '効果は<span class="B">のちの他のスポーツ中継の週</span>に現れ、NCAA バスケットボール大会の週の売上との結びつきも強まる。', en: '' },
    { ja: '視聴率の地域差を使って、広告がブランドとスポーツ観戦の結びつきを作ることを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: why the Super Bowl =====
    var g1 = S.g[0];
    T(g1, 60, 86, 'スーパーボウルが測定に向く3つの理由（抄録による）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    var rs = [['広告に注目が集まる', '視聴者が CM そのものを見る'], ['多くの世帯が見る', '全国で同時に大きな接触'], ['接触量を選べない', '市場ごとの視聴者数は広告主の外']];
    S.c1 = rs.map(function (r, i) {
      var cg = el('g', { opacity: 0 }, g1), y = 130 + i * 100;
      el('rect', { x: 60, y: y, width: 540, height: 76, rx: 12, fill: i === 2 ? C.bsoft : C.panel, stroke: i === 2 ? C.b : C.hair, 'stroke-width': 2 }, cg);
      T(cg, 84, y + 32, r[0], { 'font-size': 18, 'font-weight': 650, fill: i === 2 ? C.b : C.ink });
      T(cg, 84, y + 58, r[1], { 'font-size': 15, fill: C.muted });
      return cg;
    });
    S.p1 = TZ.panel(g1, PX, 165, '通常の TV 広告', C.a, [
      ['企業は売れそうな市場や', 15], ['時期に広告を厚くする', 15], null,
      ['そのため広告量と売上の', 15], ['相関は効果を過大に見せる', 15, C.a, 650]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: ratings variation =====
    var g2 = S.g[1];
    T(g2, 60, 86, '市場ごとの視聴率（模式図、値は架空）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    var mk = ['市場 A', '市場 B', '市場 C', '市場 D'];
    var y1 = [0.62, 0.45, 0.48, 0.44], y2 = [0.46, 0.47, 0.64, 0.45];
    S.r2 = [];
    mk.forEach(function (m, i) {
      var y = 140 + i * 70;
      T(g2, 140, y + 30, m, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [y1, y2].forEach(function (yy, j) {
        var hi = yy[i] > 0.6;
        var r = el('rect', { x: 160, y: y + j * 24, width: 0, height: 20, fill: hi ? C.b : C.gray }, g2);
        S.r2.push({ r: r, w: yy[i] * 600, t0: 8.8 + j * 1.6 + i * 0.15 });
      });
    });
    el('rect', { x: 160, y: 432, width: 14, height: 14, fill: C.b }, g2);
    T(g2, 180, 444, '地元チームが出場した年（上段：ある年、下段：別の年）', { 'font-size': 14, fill: C.muted });
    S.p2 = TZ.panel(g2, PX, 165, '外生的な変動', C.b, [
      ['視聴率は地元チームへの', 15], ['関心で年ごとに変わる', 15], null,
      ['この変動を広告への', 15, C.b, 650], ['接触量の違いとして使う', 15, C.b, 650], null,
      ['ビール・炭酸飲料の', 15], ['週次売上と結びつける', 15]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: complement story =====
    var g3 = S.g[2];
    T(g3, 60, 86, '仮説：広告は観戦のお供として売れる（補完）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    el('rect', { x: 60, y: 150, width: 200, height: 70, rx: 12, fill: C.ink }, g3);
    T(g3, 160, 192, '試合中の CM', { 'font-size': 17, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    el('rect', { x: 380, y: 150, width: 220, height: 70, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, g3);
    T(g3, 490, 192, '試合の日の購入', { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.l3 = el('line', { x1: 260, y1: 185, x2: 260, y2: 185, stroke: C.a, 'stroke-width': 4, 'stroke-dasharray': '8 6' }, g3);
    S.x3 = el('g', { opacity: 0 }, g3);
    el('line', { x1: 300, y1: 160, x2: 340, y2: 210, stroke: C.a, 'stroke-width': 6 }, S.x3);
    el('line', { x1: 340, y1: 160, x2: 300, y2: 210, stroke: C.a, 'stroke-width': 6 }, S.x3);
    S.t3 = el('g', { opacity: 0 }, g3);
    T(S.t3, 330, 290, '試合の期間に売れるブランドは', { 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' });
    T(S.t3, 330, 320, '広告を出したかどうかと結びつかない', { 'font-size': 17, fill: C.a, 'font-weight': 650, 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 165, '補完は支持されない', C.a, [
      ['広告の効果を', 15], ['観戦中の消費の補完だけでは', 15], ['説明できない', 15, C.a, 650], null,
      ['では効果はいつ出るのか', 15, C.ink, 600]
    ]);
    TZ.note(g3, '模式図（抄録の結論を図にしたもの）');

    // ===== scene 4: later sports weeks =====
    var g4 = S.g[3];
    T(g4, 60, 96, '試合後の週ごとの売上効果（模式図）', { 'font-size': 16, fill: C.ink, 'font-weight': 650 });
    el('line', { x1: 70, x2: 600, y1: 400, y2: 400, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    var sport = [0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0];
    S.w4 = sport.map(function (s, i) {
      var x = 80 + i * 43;
      if (s) el('rect', { x: x - 4, y: 140, width: 38, height: 260, fill: C.bsoft }, g4);
      var r = el('rect', { x: x, y: 400, width: 30, height: 0, fill: s ? C.b : C.gray }, g4);
      return { r: r, h: s ? 150 + (i % 3) * 25 : 22 + (i % 2) * 10 };
    });
    T(g4, 70, 428, '試合後の週', { 'font-size': 14, fill: C.muted });
    el('rect', { x: 330, y: 416, width: 14, height: 14, fill: C.bsoft }, g4);
    T(g4, 350, 428, '他のスポーツ中継がある週', { 'font-size': 14, fill: C.b });
    S.p4 = TZ.panel(g4, PX, 160, 'ブランドと観戦の結びつき', C.b, [
      ['効果はスポーツ中継の', 15], ['ある週に集中する', 15, C.b, 650], null,
      ['スーパーボウル広告の視聴は', 15], ['NCAA 大会の週の売上との', 15], ['結びつきも強める', 15, C.b, 650], null,
      ['棒の高さは模式', 14, C.muted]
    ]);
    TZ.note(g4, '模式図（論文の推定値ではない）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['識別', '市場ごと・年ごとの視聴率の差'], ['仕組み', 'ブランドとスポーツ観戦の結びつき']],
      venue: 'MARKETING SCIENCE · 2018',
      title: ['Super Bowl Ads'],
      tsize: 36,
      sub: 'スーパーボウルの広告',
      authors: ['Wesley R. Hartmann（Stanford University）', 'Daniel Klapper（Humboldt University Berlin）'],
      url: 'doi.org/10.1287/mksc.2017.1055'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.c1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.8 + i * 0.8, 1.4 + i * 0.8)); });
    S.p1.setAttribute('opacity', seg(t, 3.8, 4.6));
    // scene 2
    S.r2.forEach(function (b) { b.r.setAttribute('width', b.w * seg(t, b.t0, b.t0 + 0.8)); });
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    // scene 3
    S.l3.setAttribute('x2', 260 + 120 * seg(t, 16.6, 17.8));
    S.x3.setAttribute('opacity', seg(t, 18.2, 18.8));
    S.t3.setAttribute('opacity', seg(t, 18.8, 19.6));
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    // scene 4
    S.w4.forEach(function (w, i) {
      var k = seg(t, 24.6 + i * 0.2, 25.2 + i * 0.2);
      w.r.setAttribute('y', 400 - w.h * k);
      w.r.setAttribute('height', w.h * k);
    });
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
