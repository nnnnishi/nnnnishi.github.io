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
// teaser-scenes.js — Shapiro, Positive Spillovers and Free Riding in Advertising
// of Prescription Pharmaceuticals: The Case of Antidepressants (JPE, 2018).
// Unofficial explainer. Scenes 1-3 are schematics (模式図). Scene 4 uses exact
// numbers from Table 7 and Section VI (persistence lambda, impulse response, counterfactuals).
// Colours: orange = naive estimation / business stealing / free-riding benchmark;
//          blue   = DMA border strategy / category expansion / positive spillovers.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '企業は売れそうな地域にテレビ広告を厚く配るため、<span class="A">地域全体の単純比較</span>では効果が歪む。', en: '' },
    { ja: '<span class="B">テレビ市場（DMA）の境界をはさむ隣接郡</span>を比べれば、地域の条件をそろえて広告の差だけを測れる。', en: '' },
    { ja: '抗うつ薬の広告は<span class="B">カテゴリ拡大</span>が<span class="A">事業奪取</span>より大きく長く続き、競合にも正の波及を生む。', en: '' },
    { ja: '境界戦略で推定すると製品段階の持続性は <span class="B">0.324</span> に下がり、共同広告なら広告量は約4倍と試算された。', en: '' },
    { ja: 'DMA 境界による自然実験で処方薬広告の正の波及とフリーライドを実証した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: endogeneity in naive DMA comparison =====
    var g1 = S.g[0];
    T(g1, 60, 86, '企業は需要の大きい市場へ広告を配る（内生性）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    var A0 = 110, A1 = 580, B0 = 415, B1 = 135;
    el('line', { x1: A0, x2: A1, y1: B0, y2: B0, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: A0, x2: A0, y1: B0, y2: B1, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, A1, B0 + 28, 'DMA のテレビ広告量', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g1, A0 - 8, B1 - 16, '処方数量（対数）', { 'font-size': 15, fill: C.muted });
    var R1 = H.rng(23), pts1 = [];
    for (var i = 0; i < 18; i++) {
      var u = R1();
      var x = A0 + 40 + u * 380 + (R1() - 0.5) * 45;
      var y = B0 - 40 - u * 210 + (R1() - 0.5) * 38;
      pts1.push(el('circle', { cx: x, cy: y, r: 7, fill: C.a, opacity: 0 }, g1));
    }
    S.pts1 = pts1;
    S.ln1 = el('line', { x1: A0 + 25, y1: B0 - 25, x2: A0 + 25, y2: B0 - 25, stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': '7 5' }, g1);
    S.lb1 = T(g1, A1 - 15, B1 + 36, '見かけの強い相関', { 'font-size': 15, fill: C.a, 'font-weight': 650, 'text-anchor': 'end' });
    S.p1 = TZ.panel(g1, PX, 165, '単純比較の問題', C.a, [
      ['需要ショックや前期売上に', 15], ['応じて出稿が決まる', 15], null,
      ['境界を使わない推定では', 15, C.ink, 600], ['事業奪取と持続性を', 15, C.ink, 600], ['過大に見積もる', 15, C.a, 650]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: DMA border strategy =====
    var g2 = S.g[1];
    T(g2, 60, 86, '隣接する2つの DMA と境界沿いの郡（全153本の境界）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    el('rect', { x: 60, y: 120, width: 255, height: 280, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, g2);
    el('rect', { x: 335, y: 120, width: 255, height: 280, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, g2);
    T(g2, 135, 158, 'DMA A', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g2, 515, 158, 'DMA B', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('circle', { cx: 135, cy: 255, r: 12, fill: C.muted }, g2);
    T(g2, 135, 290, '中心都市 A', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('circle', { cx: 515, cy: 255, r: 12, fill: C.muted }, g2);
    T(g2, 515, 290, '中心都市 B', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.bL = el('rect', { x: 235, y: 138, width: 72, height: 244, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 2.5, opacity: 0 }, g2);
    S.bR = el('rect', { x: 343, y: 138, width: 72, height: 244, rx: 8, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2.5, opacity: 0 }, g2);
    S.bLine = el('line', { x1: 325, y1: 112, x2: 325, y2: 112, stroke: C.ink, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g2);
    S.bLab = el('g', { opacity: 0 }, g2);
    T(S.bLab, 271, 248, '境界郡', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.bLab, 271, 272, '広告：多', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(S.bLab, 379, 248, '境界郡', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.bLab, 379, 272, '広告：少', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    T(S.bLab, 325, 434, 'DMA 境界（放送配信が切り替わる線）', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    S.p2 = TZ.panel(g2, PX, 165, '境界戦略', C.b, [
      ['天候・地域経済・人口は', 15], ['境界の両側で連続', 15], null,
      ['ローカル TV 広告だけ', 15, C.b, 650], ['境界で不連続に変わる', 15, C.b, 650], null,
      ['境界×四半期と境界×DMA', 15, C.muted], ['固定効果で内生性を除く', 15, C.muted]
    ]);
    TZ.note(g2, '模式図');

    // ===== scene 3: 3-stage choice & spillover =====
    var g3 = S.g[2];
    T(g3, 60, 86, '自社広告が需要に効く2つの経路（3段階選択モデル）', { 'font-size': 16, fill: C.muted, 'font-weight': 600 });
    el('rect', { x: 65, y: 215, width: 145, height: 84, rx: 10, fill: C.ink }, g3);
    T(g3, 137, 250, '自社ブランドの', { 'font-size': 15, fill: '#fff', 'text-anchor': 'middle' });
    T(g3, 137, 276, 'テレビ広告', { 'font-size': 17, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });

    S.e3a = el('line', { x1: 210, y1: 238, x2: 210, y2: 238, stroke: C.b, 'stroke-width': 5 }, g3);
    S.e3b = el('line', { x1: 210, y1: 276, x2: 210, y2: 276, stroke: C.a, 'stroke-width': 3 }, g3);

    S.box3a = el('g', { opacity: 0 }, g3);
    el('rect', { x: 315, y: 120, width: 280, height: 112, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.box3a);
    T(S.box3a, 455, 152, 'カテゴリ拡大（市場全体）', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.box3a, 455, 182, '係数 0.0496 · 持続性 λ = 0.680', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(S.box3a, 455, 208, '受診を促し、競合・後発薬にも波及', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.box3b = el('g', { opacity: 0 }, g3);
    el('rect', { x: 315, y: 275, width: 280, height: 112, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.box3b);
    T(S.box3b, 455, 307, '事業奪取（自社シェア）', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.box3b, 455, 337, '係数 0.0254 · 持続性 λ = 0.324', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(S.box3b, 455, 363, '効果の 90% は 2 か月以内に消失', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.p3 = TZ.panel(g3, PX, 165, '正の波及が生じる', C.b, [
      ['交差広告弾力性は', 15], ['全製品ペアで正', 15, C.b, 650], null,
      ['Zoloft の $1/100人 増額で', 15], ['市場計 約 7 万件増', 15, C.ink, 600], ['うち自社は約 2 万件', 15, C.muted]
    ]);
    TZ.note(g3, '模式図（係数・持続性は論文 表5、処方増は 6.A 節）');

    // ===== scene 4: empirical comparison (Table 7 persistence & Section VI) =====
    var g4 = S.g[3];
    T(g4, 60, 96, '推定法ごとの広告効果の持続性 λ（表7）', { 'font-size': 16, fill: C.ink, 'font-weight': 650 });
    el('rect', { x: 220, y: 116, width: 14, height: 14, fill: C.a }, g4);
    T(g4, 240, 128, '境界なし・固定効果なし', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 430, y: 116, width: 14, height: 14, fill: C.b }, g4);
    T(g4, 450, 128, 'DMA 境界＋固定効果', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    S.b4 = TZ.pairs(g4, {
      x0: 220, x1: 580, v0: 0, v1: 1.05, y0: 158, rowH: 88, t0: 25.0, dt: 0.7, ticks: [0, 0.25, 0.5, 0.75, 1.0],
      fmt: function (v) { return v.toFixed(2); },
      rows: [
        { label: 'カテゴリ持続性', a: 0.968, b: 0.680, la: '0.968', lb: '0.680' },
        { label: 'サブカテゴリ', a: 0.973, b: 0.279, la: '0.973', lb: '0.279' },
        { label: '製品（事業奪取）', a: 0.961, b: 0.324, la: '0.961', lb: '0.324' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 160, '共同広告の試算（上界）', C.b, [
      ['競争均衡では各社が', 15], ['競合広告にフリーライド', 15, C.a, 600], null,
      ['業界全体の共同広告なら', 15],
      ['広告量：約 4 倍', 16, C.b, 650],
      ['カテゴリ規模：+18%', 15, C.ink, 600],
      ['業界利益：+14%', 15, C.ink, 600]
    ]);
    TZ.note(g4, '論文 表7・6.C〜6.D 節の値');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['DMA 境界による識別', '153本の境界・97 DMA'], ['業界共同広告（上界）', '広告 約4倍 · 市場 +18%']],
      venue: 'JOURNAL OF POLITICAL ECONOMY · 2018',
      title: ['Positive Spillovers and Free Riding', 'in Advertising of Prescription Pharmaceuticals'],
      tsize: 28,
      sub: '処方薬広告の正の波及効果とフリーライド：抗うつ薬の事例',
      authors: ['Bradley T. Shapiro（University of Chicago）'],
      url: 'doi.org/10.1086/695475'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.pts1.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.8 + i * 0.08, 1.2 + i * 0.08)); });
    var k1 = seg(t, 2.5, 3.8);
    S.ln1.setAttribute('x2', 135 + (565 - 135) * k1);
    S.ln1.setAttribute('y2', 390 + (155 - 390) * k1);
    S.lb1.setAttribute('opacity', seg(t, 3.6, 4.2));
    S.p1.setAttribute('opacity', seg(t, 4.2, 5.0));

    // scene 2
    var k2 = seg(t, 8.8, 10.2);
    S.bLine.setAttribute('y2', 112 + (408 - 112) * k2);
    S.bL.setAttribute('opacity', seg(t, 10.2, 11.0));
    S.bR.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.bLab.setAttribute('opacity', seg(t, 11.2, 12.0));
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));

    // scene 3
    var k3a = seg(t, 16.8, 18.0), k3b = seg(t, 18.2, 19.4);
    S.e3a.setAttribute('x2', 210 + (315 - 210) * k3a);
    S.e3a.setAttribute('y2', 238 + (176 - 238) * k3a);
    S.box3a.setAttribute('opacity', seg(t, 17.8, 18.6));
    S.e3b.setAttribute('x2', 210 + (315 - 210) * k3b);
    S.e3b.setAttribute('y2', 276 + (331 - 276) * k3b);
    S.box3b.setAttribute('opacity', seg(t, 19.2, 20.0));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));

    // scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.5));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
