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
      el('text', { x: 480, y: 220 + i * 40, 'font-size': o.tsize || 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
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
// teaser-scenes.js — Johnson, Lewis & Nubbemeyer (JMR, 2017; NBER 2016 WP).
// Ghost Ads: Improving the Economics of Measuring Online Ad Effectiveness.
// Unofficial explainer. Scenes 1-3 are schematics (模式図); Scene 4 uses Table 3 real results.
// Colours: orange = ITT noise / PSA cost & delivery bias;
//          blue   = Ghost Ads / Predicted Ghost Ads / PGA LATE precision gain.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '従来の <span class="A">ITT</span> は未接触者の雑音が大きく、<span class="A">PSA</span> は広告費と最適化配信の偏りで破綻する。', en: '' },
    { ja: '<span class="B">ゴースト広告</span>は対照群に通常広告を出しつつ、「出したはずの枠」だけ裏側で記録する。', en: '' },
    { ja: '<span class="B">予測ゴースト広告</span>は処置群と対照群の両方で模擬オークションを先に行い、対称に LATE を推定する。', en: '' },
    { ja: '小売リターゲティング実験では売上 <span class="B">+10.8%</span> を検出し、ITT より分散を 5.9〜17.1 分の 1 に減らした。', en: '' },
    { ja: '個人単位の広告実験の費用を約1桁下げ、日常的な効果測定を可能にする手法を示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 660;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: ITT noise vs PSA delivery bias =====
    var g1 = S.g[0];
    T(g1, 65, 86, '既存手法の2つの壁', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    // Top block: ITT
    el('rect', { x: 65, y: 108, width: 545, height: 145, rx: 10, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.5 }, g1);
    T(g1, 85, 138, '① ITT（全対象者の比較）', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.ittCells = [];
    for (var i = 0; i < 16; i++) {
      var cx = 92 + (i % 8) * 60, cy = 162 + Math.floor(i / 8) * 38;
      var isExp = i < 2;
      S.ittCells.push({
        el: el('rect', { x: cx, y: cy, width: 48, height: 26, rx: 5, fill: isExp ? C.b : C.gray }, g1),
        exp: isExp
      });
    }
    T(g1, 588, 242, '接触者（青）が少なく未接触者（灰）の雑音が支配', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // Bottom block: PSA under optimization
    el('rect', { x: 65, y: 278, width: 545, height: 175, rx: 10, fill: '#FFF7ED', stroke: C.a, 'stroke-width': 1.5 }, g1);
    T(g1, 85, 308, '② PSA（公益広告の配信）× 最適化配信', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    S.psaL = el('rect', { x: 92, y: 332, width: 210, height: 64, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5, opacity: 0 }, g1);
    S.psaLt = T(g1, 197, 360, '処置広告（靴）', { 'font-size': 15, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.psaLt2 = T(g1, 197, 382, '→ 購買意欲の高い層へ配信', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.psaR = el('rect', { x: 345, y: 332, width: 235, height: 64, rx: 8, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5, opacity: 0 }, g1);
    S.psaRt = T(g1, 462, 360, 'PSA（慈善広告）', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.psaRt2 = T(g1, 462, 382, '→ 別の利用者層へ配信', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    S.psaNeq = T(g1, 323, 372, '≠', { 'font-size': 28, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(g1, 588, 434, '枠の費用が高いうえ、比較対象の対称性が崩れる', { 'font-size': 14, fill: C.a, 'text-anchor': 'end', 'font-weight': 600 });

    S.p1 = TZ.panel(g1, PX, 145, 'なぜ測定が難しいか', C.a, [
      ['広告費の 2/3 が', 15],
      ['成果最適化配信を利用', 15, C.ink, 600],
      null,
      ['最適化は処置広告と PSA を', 15],
      ['別々の層に割り当てる', 15],
      null,
      ['ITT は未接触者が多く', 15, C.muted],
      ['標本規模が膨らむ', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: Ghost Ads in action =====
    var g2 = S.g[1];
    T(g2, 65, 86, '同一利用者への 6 回の広告機会の比較', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows2 = [
      { y: 120, lab: '処置群', slots: [1, 0, 1, 0, 1, 0], mode: 'treat' },
      { y: 235, lab: 'PSA 対照群', slots: [2, 0, 2, 0, 2, 0], mode: 'psa' },
      { y: 350, lab: 'ゴースト広告群', slots: [3, 0, 3, 0, 3, 0], mode: 'ghost' }
    ];
    S.r2 = [];
    rows2.forEach(function (rw, ri) {
      var rg = el('g', { opacity: 0 }, g2);
      T(rg, 65, rw.y + 44, rw.lab, { 'font-size': 16, 'font-weight': 650, fill: rw.mode === 'psa' ? C.a : rw.mode === 'ghost' ? C.b : C.ink });
      rw.slots.forEach(function (st, si) {
        var sx = 215 + si * 65;
        var fill = st === 1 ? C.b : st === 2 ? C.a : '#EEF0F3';
        var stroke = st === 3 ? C.b : 'none';
        el('rect', { x: sx, y: rw.y + 8, width: 54, height: 64, rx: 7, fill: fill, stroke: stroke, 'stroke-width': st === 3 ? 2.5 : 0, 'stroke-dasharray': st === 3 ? '5 3' : '' }, rg);
        var txt = st === 1 ? '処置' : st === 2 ? 'PSA' : st === 3 ? '競合' : '他社';
        var tc = (st === 1 || st === 2) ? '#FFFFFF' : C.ink;
        T(rg, sx + 27, rw.y + 46, txt, { 'font-size': 14, 'font-weight': 600, fill: tc, 'text-anchor': 'middle' });
        if (st === 3) {
          el('rect', { x: sx + 3, y: rw.y - 14, width: 48, height: 22, rx: 11, fill: C.b }, rg);
          T(rg, sx + 27, rw.y + 2, '記録', { 'font-size': 14, 'font-weight': 650, fill: '#FFFFFF', 'text-anchor': 'middle' });
        }
      });
      S.r2.push(rg);
    });
    S.p2 = TZ.panel(g2, PX, 145, 'ゴースト広告の仕組み', C.b, [
      ['利用者には通常の競合広告を', 15],
      ['そのまま表示する', 15],
      null,
      ['裏側で「出したはずの枠」に', 15, C.b, 600],
      ['不可視のタグを記録', 15, C.b, 600],
      null,
      ['PSA の広告費が不要になり', 15, C.muted],
      ['現実の競争基準を保てる', 15, C.muted]
    ]);
    TZ.note(g2, '模式図（論文 図4 の考え方）');

    // ===== scene 3: Predicted Ghost Ads 2-stage auction =====
    var g3 = S.g[2];
    T(g3, 70, 82, '予測ゴースト広告（PGA）の2段階オークション', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    el('rect', { x: 95, y: 108, width: 185, height: 42, rx: 9, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, g3);
    T(g3, 187, 134, '処置群（T = 1）', { 'font-size': 16, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 375, y: 108, width: 185, height: 42, rx: 9, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g3);
    T(g3, 467, 134, '対照群（T = 0）', { 'font-size': 16, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    S.st1 = el('g', { opacity: 0 }, g3);
    el('line', { x1: 187, y1: 150, x2: 187, y2: 192, stroke: C.ink, 'stroke-width': 2 }, S.st1);
    el('line', { x1: 467, y1: 150, x2: 467, y2: 192, stroke: C.ink, 'stroke-width': 2 }, S.st1);
    el('rect', { x: 95, y: 194, width: 465, height: 64, rx: 10, fill: C.b }, S.st1);
    T(S.st1, 327, 222, '第1段階：模擬オークション（両群とも処置広告込み）', { 'font-size': 16, 'font-weight': 650, fill: '#FFFFFF', 'text-anchor': 'middle' });
    T(S.st1, 327, 246, '勝者を両群対称に PGA = 1 として記録', { 'font-size': 14, fill: '#E7EEFC', 'text-anchor': 'middle' });

    S.st2 = el('g', { opacity: 0 }, g3);
    el('line', { x1: 187, y1: 258, x2: 187, y2: 304, stroke: C.b, 'stroke-width': 2 }, S.st2);
    el('line', { x1: 467, y1: 258, x2: 467, y2: 304, stroke: C.a, 'stroke-width': 2 }, S.st2);
    T(S.st2, 198, 286, '処置広告あり', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
    T(S.st2, 478, 286, '処置広告を除外', { 'font-size': 14, fill: C.a, 'font-weight': 600 });
    el('rect', { x: 95, y: 306, width: 205, height: 60, rx: 10, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 2 }, S.st2);
    T(S.st2, 197, 332, '第2段階：実オークション', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.st2, 197, 354, '処置広告などを配信', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 355, y: 306, width: 205, height: 60, rx: 10, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 2 }, S.st2);
    T(S.st2, 457, 332, '第2段階：実オークション', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.st2, 457, 354, '通常の競合広告を配信', { 'font-size': 14, fill: C.a, 'text-anchor': 'middle' });

    S.eq3 = el('g', { opacity: 0 }, g3);
    el('rect', { x: 95, y: 394, width: 465, height: 56, rx: 10, fill: '#F2F4F7' }, S.eq3);
    T(S.eq3, 327, 428, 'PGA LATE = (E[y|PGA=1, T=1] − E[y|PGA=1, T=0]) / Pr[X=1|PGA=1, T=1]', { 'font-size': 14, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });

    S.p3 = TZ.panel(g3, PX, 145, '実環境への対応', C.b, [
      ['媒体社による配信拒否でも', 15],
      ['両群の対称性が崩れない', 15, C.b, 600],
      null,
      ['実証では分母（遵守率）', 15],
      ['Pr[X=1|PGA=1, T=1] = 99.9%', 15, C.ink, 600],
      null,
      ['Google ディスプレイ網で', 15, C.muted],
      ['1日 1億件超を記録', 15, C.muted]
    ]);
    TZ.note(g3, '模式図（論文 図6・式 (1)）');

    // ===== scene 4: Table 3 real results (lift & relative variance) =====
    var g4 = S.g[3];
    T(g4, 215, 108, '小売リターゲティング実験のリフト（PGA LATE）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    S.b4 = TZ.pairs(g4, {
      x0: 215, x1: 505, v0: 0, v1: 30, y0: 145, rowH: 76, t0: 25.0, dt: 0.65, ticks: [0, 10, 20, 30],
      fmt: function (v) { return '+' + v + '%'; },
      rows: [
        { label: 'サイト訪問者数', b: 26.6, lb: '+26.6%（t=40.38）' },
        { label: 'サイト訪問回数', b: 17.2, lb: '+17.2%（t=13.29）' },
        { label: '購入件数', b: 12.0, lb: '+12.0%（t=5.42）' },
        { label: '売上高', b: 10.8, lb: '+10.8%（t=3.45）' }
      ]
    });
    S.p4 = TZ.panel(g4, PX, 145, '精度と費用の改善', C.ink, [
      ['予測接触者 566,377 人', 15],
      ['広告予算 $30,500（2週間）', 15, C.muted],
      null,
      ['ITT に比べ推定量の分散が', 15],
      ['5.9〜17.1 分の 1 に縮小', 15, C.b, 600],
      null,
      ['6/94 の集中テストなら', 15],
      ['同検出力で $5,000（-83%）', 15, C.b, 600]
    ]);
    TZ.note(g4, '論文 表3・5.3節の値');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['ITT 比の分散縮小', '5.9〜17.1 分の 1'], ['集中テストの費用', '$5,000（83% 削減）']],
      venue: 'JOURNAL OF MARKETING RESEARCH · 2017',
      title: ['Ghost Ads: Improving the Economics', 'of Measuring Online Ad Effectiveness'],
      tsize: 28,
      sub: 'ゴースト広告によるオンライン広告効果測定の経済性の改善',
      authors: ['Garrett A. Johnson, Randall A. Lewis, Elmar I. Nubbemeyer'],
      url: 'doi.org/10.1509/jmr.15.0297'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // scene 1
    S.ittCells.forEach(function (c, i) {
      c.el.setAttribute('opacity', seg(t, 0.8 + i * 0.06, 1.2 + i * 0.06));
    });
    var kPsa = seg(t, 2.6, 3.6);
    [S.psaL, S.psaLt, S.psaLt2, S.psaR, S.psaRt, S.psaRt2, S.psaNeq].forEach(function (el) {
      el.setAttribute('opacity', kPsa);
    });
    S.p1.setAttribute('opacity', seg(t, 4.4, 5.2));
    // scene 2
    S.r2.forEach(function (rg, i) {
      rg.setAttribute('opacity', seg(t, 8.6 + i * 1.1, 9.4 + i * 1.1));
    });
    S.p2.setAttribute('opacity', seg(t, 12.2, 13.0));
    // scene 3
    S.st1.setAttribute('opacity', seg(t, 16.8, 17.8));
    S.st2.setAttribute('opacity', seg(t, 18.4, 19.4));
    S.eq3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.p3.setAttribute('opacity', seg(t, 20.6, 21.4));
    // scene 4
    TZ.renderBars(S.b4, t);
    S.p4.setAttribute('opacity', seg(t, 27.6, 28.4));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
