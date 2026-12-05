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
// teaser-scenes.js — Lewis, Rao & Reiley, Here, There, and Everywhere (WWW 2011).
// Unofficial explainer. Scenes 1-3 are schematics (labelled 模式図).
// Scene 4 uses exact values from text & Tables 1-3 (5.4% vs 871%-1198% & ~100%; Exp 2 350%; Exp 3 +369-441 vs 2000).
// Colours: orange = observational estimates / activity bias; blue = randomized controlled experiments / causal effect.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '利用者のオンライン活動には日ごとの波があり、活発な日は<span class="A">広告接触も検索も同時に増える</span>。', en: '' },
    { ja: '接触前後を比べると配信日に検索が急増して見えるが、公共広告を見た<span class="B">対照群</span>も同様に急増する。', en: '' },
    { ja: '別サイトでも活動量は連動する。<span class="B">無作為化対照実験</span>だけが共通の波から真の因果効果を切り分けられる。', en: '' },
    { ja: '実験 1 の真の検索増分は <span class="B">5.4%</span> だったが、過去行動で調整した観察回帰でも <span class="A">871%〜1198%</span> と過大に出た。', en: '' },
    { ja: '観察手法だけでは activity bias を除けないことを3つの大規模実験で示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 665;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: lumpy daily activity across multiple behaviors =====
    var g1 = S.g[0];
    T(g1, 60, 86, '同じ利用者の日ごとの行動量（模式図）', { 'font-size': 15, fill: C.muted });
    var days = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
    var rows1 = [
      { name: '広告の表示', y: 120, vals: [18, 26, 12, 34, 86, 30, 14, 22, 16] },
      { name: 'ブランド検索', y: 235, vals: [15, 22, 10, 30, 82, 26, 14, 18, 15] },
      { name: '別サイト閲覧', y: 350, vals: [20, 24, 14, 32, 84, 28, 16, 20, 18] }
    ];
    S.bars1 = [];
    rows1.forEach(function (row, ri) {
      T(g1, 168, row.y + 42, row.name, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end', 'font-weight': 600 });
      el('line', { x1: 185, x2: 615, y1: row.y + 62, y2: row.y + 62, stroke: C.hair, 'stroke-width': 1.2 }, g1);
      row.vals.forEach(function (v, di) {
        var isPeak = days[di] === 0;
        var h = v * 0.68;
        var x = 195 + di * 46;
        var r = el('rect', { x: x, y: row.y + 62, width: 32, height: 0, rx: 4, fill: isPeak ? C.a : C.gray }, g1);
        S.bars1.push({ r: r, h: h, yBase: row.y + 62, t0: 0.7 + ri * 0.8 + di * 0.12, isPeak: isPeak });
      });
    });
    days.forEach(function (d, di) {
      var x = 195 + di * 46 + 16;
      T(g1, x, 444, d === 0 ? '当日' : (d > 0 ? '+' + d : String(d)), {
        'font-size': 14, fill: d === 0 ? C.a : C.muted, 'text-anchor': 'middle', 'font-weight': d === 0 ? 650 : 400
      });
    });
    S.hi1 = el('rect', { x: 195 + 4 * 46 - 6, y: 102, width: 44, height: 326, rx: 8, fill: 'none', stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '6 4', opacity: 0 }, g1);
    S.p1 = TZ.panel(g1, PX, 160, 'activity bias', C.a, [
      ['ウェブ利用には', 15], ['日ごとの波がある', 15], null,
      ['活発な日は複数サイトで', 15, C.a, 600], ['行動が同時に増える', 15, C.a, 600], null,
      ['過去の行動で調整しても', 15, C.muted], ['当日の波は揃わない', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: before-after spike in both treatment and PSA control =====
    var g2 = S.g[1];
    var X0 = 90, X1 = 600, YB = 410, YT = 120;
    function gx(d) { return X0 + (d + 10) / 20 * (X1 - X0); }
    function gy(v) { return YB - v * (YB - YT); }
    el('rect', { x: gx(-0.6), y: YT, width: gx(0.6) - gx(-0.6), height: YB - YT, fill: '#FCEBDF' }, g2);
    T(g2, gx(0), YT - 10, '配信日（Day 0）', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle', 'font-weight': 600 });
    el('line', { x1: X0, x2: X1, y1: YB, y2: YB, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: X0, x2: X0, y1: YB, y2: YT - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    [-10, -5, 0, 5, 10].forEach(function (d) {
      T(g2, gx(d), YB + 24, d === 0 ? '0' : String(d), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    T(g2, X1, YB + 46, '配信日からの日数', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, X0 - 6, YT - 14, '検索率（模式図）', { 'font-size': 14, fill: C.muted });

    var dT = '', dC = '';
    for (var d = -10; d <= 10; d++) {
      var base = 0.34 + 0.04 * Math.sin(d * 0.9);
      var bump = d === 0 ? 0.42 : d === -1 ? 0.08 : d === 1 ? 0.04 : 0;
      var vc = base + bump;
      var vt = vc + (d === 0 ? 0.045 : 0);
      dT += (d === -10 ? 'M' : 'L') + gx(d).toFixed(1) + ' ' + gy(vt).toFixed(1);
      dC += (d === -10 ? 'M' : 'L') + gx(d).toFixed(1) + ' ' + gy(vc).toFixed(1);
    }
    S.lt2 = el('path', { d: dT, fill: 'none', stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, g2);
    S.lc2 = el('path', { d: dC, fill: 'none', stroke: C.b, 'stroke-width': 3.2, 'stroke-dasharray': '7 5', opacity: 0 }, g2);
    S.lbT2 = T(g2, gx(0.8), gy(0.84), '処置群（広告主の広告）', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    S.lbC2 = T(g2, gx(0.8), gy(0.73), '対照群（公共広告 PSA）', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    S.gap2 = el('line', { x1: gx(0), x2: gx(0), y1: gy(0.76), y2: gy(0.805), stroke: C.b, 'stroke-width': 6, opacity: 0 }, g2);
    S.p2 = TZ.panel(g2, PX, 160, '前後比較の落とし穴', C.ink, [
      ['配信日だけ検索が約2倍', 15, C.a, 600], ['（見かけ +100%）', 15, C.a], null,
      ['PSA を見た対照群も', 15, C.b, 600], ['同じ日に急増する', 15, C.b, 600], null,
      ['真の差は両者の小さな開き', 15, C.muted], ['（+5.4%）だけ', 15, C.muted]
    ]);
    TZ.note(g2, '模式図（実験 1 の前後推移のイメージ）');

    // ===== scene 3: randomized holdout isolates causal effect =====
    var g3 = S.g[2];
    T(g3, 60, 86, '無作為化による因果効果の切り分け（模式図）', { 'font-size': 15, fill: C.muted });
    // Pool box
    el('rect', { x: 60, y: 120, width: 170, height: 110, rx: 12, fill: C.panel, stroke: C.hair, 'stroke-width': 1.5 }, g3);
    T(g3, 145, 162, '媒体を訪れた利用者', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(g3, 145, 190, '当日の活動量は高い', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });
    // Arrows to Treatment and Control
    S.arT = el('line', { x1: 230, y1: 155, x2: 315, y2: 155, stroke: C.b, 'stroke-width': 2.5, opacity: 0 }, g3);
    S.arC = el('line', { x1: 230, y1: 195, x2: 315, y2: 315, stroke: C.muted, 'stroke-width': 2.5, opacity: 0 }, g3);
    // Treatment box
    S.boxT = el('g', { opacity: 0 }, g3);
    el('rect', { x: 320, y: 108, width: 280, height: 96, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.boxT);
    T(S.boxT, 460, 142, '処置群（広告を表示）', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.boxT, 460, 174, '当日の活動の波 ＋ 真の広告効果', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    // Control box
    S.boxC = el('g', { opacity: 0 }, g3);
    el('rect', { x: 320, y: 270, width: 280, height: 96, rx: 12, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 }, S.boxC);
    T(S.boxC, 460, 304, '対照群（PSA / 別広告）', { 'font-size': 16, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.boxC, 460, 336, '当日の活動の波のみ（同じ分布）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    // Subtract result
    S.res3 = el('g', { opacity: 0 }, g3);
    el('rect', { x: 200, y: 405, width: 340, height: 64, rx: 12, fill: C.b }, S.res3);
    T(S.res3, 370, 444, '差をとると活動の波が相殺 → 真の因果効果', { 'font-size': 15, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle' });
    S.p3 = TZ.panel(g3, PX, 160, '3つの実験の設計', C.b, [
      ['実験 1：Yahoo! → 検索', 15], ['5% に PSA を表示', 14, C.muted], null,
      ['実験 2：AMT → Yahoo!', 15], ['政治広告を対照に設定', 14, C.muted], null,
      ['実験 3：Yahoo! → 競合', 15], ['10% 除外（2つの対照群）', 14, C.muted]
    ]);
    TZ.note(g3, '模式図');

    // ===== scene 4: real paper numbers (Exp 1 log/linear bar comparison + Exp 2 & 3 summary) =====
    var g4 = S.g[3];
    T(g4, 60, 82, '実験 1：ブランド関連キーワード検索の増分推定（表 1・表 2）', { 'font-size': 15, fill: C.muted });
    S.b4 = TZ.pairs(g4, {
      x0: 230, x1: 575, v0: 0, v1: 1250, y0: 112, rowH: 76, t0: 24.8, dt: 0.6, ticks: [0, 300, 600, 900, 1200],
      fmt: function (v) { return v + '%'; },
      rows: [
        { label: '観察・単純比較', a: 1198, la: '1198%' },
        { label: '観察・過去行動調整', a: 872, la: '872%' },
        { label: '接触者の前後比較', a: 100, la: '約 100%' },
        { label: '無作為化実験（真値）', b: 5.4, lb: '5.4%' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 140, '3つの実験の数値', C.ink, [
      ['実験 1（検索）', 15, C.b, 600], ['実験 5.4% 対 観察 871%〜', 14], null,
      ['実験 2（AMT→Yahoo!）', 15, C.b, 600], ['前後比較 350% 過大', 14, C.a], ['実験は有意な差なし', 14], null,
      ['実験 3（競合登録）', 15, C.b, 600], ['見かけ +2,000 件', 14, C.a], ['実験 +369〜441 件（非有意）', 14]
    ]);
    TZ.note(g4, '論文の本文および表 1〜3 の値');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['実験 1 の検索増分', '実験 5.4% 対 観察 871%〜'], ['実験 2・3 の結論', '別サイト間でも活動が相関']],
      venue: 'WWW 2011', title: ['Here, There, and Everywhere:', 'Correlated Online Behaviors ...'], tsize: 30,
      sub: 'オンライン行動の相関が引き起こす広告効果の過大推定',
      authors: ['Randall A. Lewis, Justin M. Rao, David H. Reiley'],
      url: 'doi.org/10.1145/1963405.1963431'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.bars1.forEach(function (b) {
      var k = H.ease(seg(t, b.t0, b.t0 + 0.6));
      var curH = b.h * k;
      b.r.setAttribute('height', curH);
      b.r.setAttribute('y', b.yBase - curH);
    });
    S.hi1.setAttribute('opacity', seg(t, 4.2, 4.9));
    S.p1.setAttribute('opacity', seg(t, 4.8, 5.6));
    // Scene 2
    S.lt2.setAttribute('stroke-dashoffset', 1200 * (1 - seg(t, 8.6, 11.4)));
    S.lbT2.setAttribute('opacity', seg(t, 10.6, 11.2));
    S.lc2.setAttribute('opacity', seg(t, 11.8, 12.6));
    S.lbC2.setAttribute('opacity', seg(t, 12.0, 12.6));
    S.gap2.setAttribute('opacity', seg(t, 13.0, 13.6));
    S.p2.setAttribute('opacity', seg(t, 12.8, 13.6));
    // Scene 3
    S.arT.setAttribute('opacity', seg(t, 16.8, 17.5));
    S.boxT.setAttribute('opacity', seg(t, 17.2, 18.0));
    S.arC.setAttribute('opacity', seg(t, 18.0, 18.7));
    S.boxC.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.res3.setAttribute('opacity', seg(t, 19.8, 20.6));
    S.p3.setAttribute('opacity', seg(t, 20.2, 21.0));
    // Scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29 });
})();
