// ---- shared helpers for the appointment-slot explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  function panel(g, x, y, title, color, lines) {
    var p = el('g', {}, g), yy = y;
    if (title) { T(p, x, yy, title, { 'font-size': 18, 'font-weight': 650, fill: color || C.ink }); yy += 40; }
    lines.forEach(function (l) {
      if (l === null) { yy += 18; return; }
      if (typeof l === 'string') l = [l];
      T(p, x, yy, l[0], { 'font-size': l[1] || 15, fill: l[2] || C.ink, 'font-weight': l[3] || 400 });
      yy += (l[1] || 15) + 11;
    });
    return p;
  }
  function title(g, o) {
    var n = o.cards.length, w = 320, gap = 46, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 34, width: w, height: 74, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 63, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 93, c[1], { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 156, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 202 + i * 38, 'font-size': o.tsize || 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 202 + o.title.length * 38;
    T(g, 480, y + 6, o.sub, { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 50 + i * 25, 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 60 + o.authors.length * 25 + 16, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
    T(g, 480, 514, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
  }
  function note(g, s) { return T(g, 940, 520, s, { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' }); }
  function fades(gs, B, t) {
    gs.forEach(function (g, i) {
      var a = B[i], b = B[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
  }
  return { T: T, panel: panel, title: title, note: note, fades: fades };
})();
// =====================================================================
// teaser-scenes.js — Bruchhold, Eberle, Moneftsis, Rau & Vesterlund,
// Online Demand Strip Packing: Absolute and Asymptotic Guarantees (arXiv 2612.02216).
// Scenes 1 and 3 are schematics (labelled 模式図). Scene 2 and Scene 4 display exact
// competitive ratios from Section 1 and Theorems 1, 12, 23 of the paper.
// Colours: orange = geometric Strip/Bin Packing constraints & prior bounds;
//          blue   = proposed online algorithms (aFF_{1/2}, CompleteSets, StacksAndShelves).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: 'Online DSP では所要時間と需要量をもつタスクに開始時刻を順に割り当て、<span class="B">ピーク負荷</span>を最小にする。', en: '' },
    { ja: '<span class="A">高さを固定する Strip Packing（上界 6.479）やビン固定の Bin Packing（下界 1.542）</span>では、競争比の改善に制約がある。', en: '' },
    { ja: '<span class="B">左右交互の棚</span>と<span class="B">中央を空けた完全集合・スタック</span>により、負荷の偏りを抑えつつ長いタスクと組ませる。', en: '' },
    { ja: 'Online DSP で絶対競争比 <span class="B">3.667</span>、Online MPAS・DSP の双方で決定的な漸近競争比 <span class="B">1.5 + ε</span> を達成した。', en: '' },
    { ja: '幾何的な高さ固定を外した柔軟さにより、Online DSP の厳密な絶対保証と Online MPAS・DSP の決定的な漸近保証を示す。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Online DSP problem setup (schematic) =====
    var g1 = S.g[0];
    T(g1, 60, 72, '時間枠 [0, T] へのオンライン配置（模式図）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    // Time frame box
    el('line', { x1: 70, x2: 560, y1: 370, y2: 370, stroke: C.ink, 'stroke-width': 2 }, g1);
    el('line', { x1: 70, x2: 70, y1: 110, y2: 378, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: 560, x2: 560, y1: 110, y2: 378, stroke: C.hair, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g1);
    T(g1, 70, 402, '0', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 560, 402, 'T', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 315, 402, '時刻 t（開始時刻 sⱼ を到着時に決定）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 58, 128, '負荷', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // 4 arriving tasks stacked in load profile
    var jobs1 = [
      { x: 70, y: 295, w: 230, h: 75, fill: C.bsoft, stroke: C.b, label: 'タスク 1（p₁, e₁）', t0: 0.9 },
      { x: 300, y: 315, w: 260, h: 55, fill: C.bsoft, stroke: C.b, label: 'タスク 2（p₂, e₂）', t0: 2.1 },
      { x: 70, y: 215, w: 175, h: 80, fill: '#DBEAFE', stroke: C.b, label: 'タスク 3', t0: 3.3 },
      { x: 245, y: 250, w: 210, h: 65, fill: '#DBEAFE', stroke: C.b, label: 'タスク 4', t0: 4.5 }
    ];
    S.j1 = jobs1.map(function (j) {
      var gg = el('g', {}, g1);
      el('rect', { x: j.x, y: j.y, width: j.w, height: j.h, rx: 6, fill: j.fill, stroke: j.stroke, 'stroke-width': 2 }, gg);
      T(gg, j.x + j.w / 2, j.y + j.h / 2 + 5, j.label, { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
      return { g: gg, t0: j.t0 };
    });

    // Peak load line
    S.peak1 = el('g', {}, g1);
    el('line', { x1: 66, x2: 565, y1: 215, y2: 215, stroke: C.a, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, S.peak1);
    T(S.peak1, 470, 203, 'ピーク負荷 max load(t) を最小化', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    // Special case callout box at bottom left
    el('rect', { x: 70, y: 428, width: 490, height: 64, rx: 10, fill: C.panel, stroke: C.hair }, g1);
    T(g1, 90, 455, '特殊ケース：全タスク eⱼ = 1 のとき Online MPAS', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(g1, 90, 479, '（開始時刻をオンラインで決め、部屋・設備の割当は後回し）', { 'font-size': 14, fill: C.muted });

    S.p1 = TZ.panel(g1, PX, 125, 'DSP の特徴', C.b, [
      ['タスクが 1 つずつ到着', 15],
      ['開始時刻だけを取り消し', 15],
      ['なしで決定する', 15],
      null,
      ['幾何的な配置高さは', 15, C.b, 600],
      ['固定しなくてよい', 15, C.b, 600],
      null,
      ['各時刻の合計需要の', 15, C.muted],
      ['最大値だけを評価する', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== Scene 2: Prior walls in Strip Packing & Bin Packing =====
    var g2 = S.g[1];
    T(g2, 60, 76, '関連する従来オンライン問題の理論的な制約（論文 Section 1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    S.box2a = el('g', {}, g2);
    el('rect', { x: 60, y: 112, width: 530, height: 158, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.box2a);
    T(S.box2a, 86, 150, 'Online Strip Packing（開始時刻＋配置高さも固定）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(S.box2a, 86, 212, '6.479', { 'font-size': 44, 'font-weight': 700, fill: C.a });
    T(S.box2a, 240, 194, '現在最良の絶対競争比（Yu ら 2017）', { 'font-size': 15, fill: C.ink });
    T(S.box2a, 240, 220, '棚を開くだけで幾何的な高さが増える制約', { 'font-size': 14, fill: C.muted });
    T(S.box2a, 86, 250, '（参考：ESA 2026 予稿版の Online DSP は 4.263）', { 'font-size': 14, fill: C.muted });

    S.box2b = el('g', {}, g2);
    el('rect', { x: 60, y: 296, width: 530, height: 158, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.box2b);
    T(S.box2b, 86, 334, 'Online Bin Packing（各タスクのビンを到着時に固定）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(S.box2b, 86, 396, '1.542', { 'font-size': 44, 'font-weight': 700, fill: C.a });
    T(S.box2b, 240, 378, '漸近競争比の下界（Balogh ら 2021）', { 'font-size': 15, fill: C.ink });
    T(S.box2b, 240, 404, 'どの決定的・オンライン法もこれ未満にできない', { 'font-size': 14, fill: C.muted });
    T(S.box2b, 86, 434, '（従来の最良漸近上界は 1.579）', { 'font-size': 14, fill: C.muted });

    S.p2 = TZ.panel(g2, PX, 140, '本論文の問い', C.a, [
      ['高さ固定やビン固定を外す', 15],
      ['DSP・MPAS の柔軟さで、', 15],
      ['これらの競争比をどこまで', 15],
      ['改善できるか？', 15],
      null,
      ['絶対保証と漸近保証の', 15, C.b, 600],
      ['両面で新しい上界と', 15, C.b, 600],
      ['下界を示す', 15, C.b, 600]
    ]);
    TZ.note(g2, '数値は論文 Section 1 より');

    // ===== Scene 3: Two proposed mechanisms (schematic) =====
    var g3 = S.g[2];
    T(g3, 60, 70, '提案手法の 2 つの仕掛け（模式図）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    // Top block: aFF_{1/2} alternating shelves
    el('rect', { x: 60, y: 94, width: 535, height: 176, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 1.5 }, g3);
    T(g3, 80, 124, '1. alternating First Fit（aFF₁/₂）：階級ごとに左右交互の棚', { 'font-size': 15, 'font-weight': 650, fill: C.b });

    // Odd k shelf (left-justified)
    el('rect', { x: 85, y: 142, width: 480, height: 42, fill: C.panel, stroke: C.hair }, g3);
    T(g3, 553, 168, '奇数 k（左寄せ）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    S.s3_odd = [
      el('rect', { x: 85, y: 142, width: 0, height: 42, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g3),
      el('rect', { x: 255, y: 142, width: 0, height: 42, fill: '#DBEAFE', stroke: C.b, 'stroke-width': 1.5 }, g3)
    ];
    S.s3_odd_lbl = T(g3, 170, 168, '左から詰める →', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });

    // Even k shelf (right-justified)
    el('rect', { x: 85, y: 200, width: 480, height: 42, fill: C.panel, stroke: C.hair }, g3);
    T(g3, 97, 226, '偶数 k（右寄せ）', { 'font-size': 14, fill: C.muted });
    S.s3_even = [
      el('rect', { x: 565, y: 200, width: 0, height: 42, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g3),
      el('rect', { x: 395, y: 200, width: 0, height: 42, fill: '#DBEAFE', stroke: C.b, 'stroke-width': 1.5 }, g3)
    ];
    S.s3_even_lbl = T(g3, 480, 226, '← 右から詰める', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });

    // Bottom block: CompleteSets & StacksAndShelves (middle third empty)
    el('rect', { x: 60, y: 292, width: 535, height: 196, rx: 12, fill: '#fff', stroke: C.b, 'stroke-width': 1.5 }, g3);
    T(g3, 80, 322, '2. CompleteSets / StacksAndShelves：中央 1/3 を空けて組む', { 'font-size': 15, 'font-weight': 650, fill: C.b });

    // Row showing small jobs on both sides + middle third open
    el('rect', { x: 85, y: 344, width: 480, height: 48, fill: '#fff', stroke: C.ink, 'stroke-width': 1.2 }, g3);
    el('line', { x1: 245, x2: 245, y1: 340, y2: 468, stroke: C.muted, 'stroke-width': 1, 'stroke-dasharray': '4 3' }, g3);
    el('line', { x1: 405, x2: 405, y1: 340, y2: 468, stroke: C.muted, 'stroke-width': 1, 'stroke-dasharray': '4 3' }, g3);
    T(g3, 245, 482, 'T/3', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, 405, 482, '2T/3', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.s3_smL = el('rect', { x: 85, y: 344, width: 145, height: 48, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g3);
    S.s3_smR = el('rect', { x: 420, y: 344, width: 145, height: 48, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g3);
    T(g3, 157, 373, 'small（左）', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    T(g3, 492, 373, 'small（右）', { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
    S.s3_mid = T(g3, 325, 373, '中央 1/3 を空ける', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Combined row with large job sliding into the middle+right gap
    el('rect', { x: 85, y: 406, width: 480, height: 48, fill: '#fff', stroke: C.ink, 'stroke-width': 1.2 }, g3);
    el('rect', { x: 85, y: 406, width: 145, height: 48, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g3);
    S.s3_lg = el('g', {}, g3);
    el('rect', { x: 255, y: 406, width: 310, height: 48, fill: '#BFDBFE', stroke: C.b, 'stroke-width': 2 }, S.s3_lg);
    T(S.s3_lg, 410, 435, 'large タスク（≤ 2T/3）と重ならず組合せ', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    S.p3 = TZ.panel(g3, PX, 125, '仕組みの要点', C.b, [
      ['左右交互に詰めることで', 15],
      ['どの時刻 t でも未利用幅が', 15],
      ['重ならず、誤差和が 5/3 倍に', 15],
      null,
      ['中央 1/3 を空ける配置で', 15],
      ['長いタスクと無駄なく', 15],
      ['組み合わせられる', 15],
      null,
      ['DSP ではスロットごとに', 15, C.muted],
      ['スタック高さを揃える', 15, C.muted]
    ]);
    TZ.note(g3, '模式図');

    // ===== Scene 4: Competitive ratio bar charts (exact paper numbers) =====
    var g4 = S.g[3];
    T(g4, 60, 68, '主要結果：従来保証と本論文の競争比（値が小さいほど良い）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    // Upper chart: Absolute competitive ratio
    T(g4, 60, 108, '絶対競争比（Online DSP と関連問題）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    var absRows = [
      { label: 'Online Strip Packing 最良上界', v: 6.479, c: C.a, txt: '6.479' },
      { label: 'Online DSP（ESA 2026 予稿）', v: 4.263, c: C.muted, txt: '4.263' },
      { label: '本論文 aFF₁/₂（上界・下界一致）', v: 3.667, c: C.b, txt: '11/3 ≈ 3.667' },
      { label: 'Online DSP 下界（Makespan より）', v: 1.88, c: '#64748B', txt: '1.88' }
    ];
    var x0 = 290, x1 = 565, scAbs = function (v) { return x0 + (v / 7.0) * (x1 - x0); };
    el('line', { x1: x0, x2: x0, y1: 118, y2: 274, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.b4_abs = absRows.map(function (r, i) {
      var y = 124 + i * 38;
      T(g4, x0 - 12, y + 19, r.label, { 'font-size': 14, fill: r.c === C.b ? C.b : C.ink, 'font-weight': r.c === C.b ? 650 : 400, 'text-anchor': 'end' });
      var rect = el('rect', { x: x0, y: y + 2, width: 0, height: 24, rx: 4, fill: r.c }, g4);
      var lab = el('text', { x: scAbs(r.v) + 8, y: y + 19, 'font-size': 14, 'font-weight': 650, fill: r.c }, g4);
      lab.textContent = r.txt;
      return { rect: rect, lab: lab, w: scAbs(r.v) - x0, t0: 24.7 + i * 0.55 };
    });

    // Lower chart: Asymptotic competitive ratio
    T(g4, 60, 316, '漸近競争比（Online Bin Packing との分離）', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    var asymRows = [
      { label: 'Online Bin Packing 最良上界', v: 1.579, c: C.muted, txt: '1.579' },
      { label: 'Online Bin Packing 下界', v: 1.542, c: C.a, txt: '1.542' },
      { label: '本論文 CompleteSets（MPAS）', v: 1.5, c: C.b, txt: '1.5 + ε（決定的）' },
      { label: '本論文 StacksAndShelves（DSP）', v: 1.5, c: C.b, txt: '1.5 + ε（決定的）' }
    ];
    var scAsym = function (v) { return x0 + ((v - 1.0) / 0.7) * (x1 - x0); };
    el('line', { x1: x0, x2: x0, y1: 326, y2: 482, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, x0, 498, '1.0', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    // dashed reference line at 1.542
    var x1542 = scAsym(1.542);
    el('line', { x1: x1542, x2: x1542, y1: 326, y2: 482, stroke: C.a, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g4);
    S.b4_asym = asymRows.map(function (r, i) {
      var y = 332 + i * 38;
      T(g4, x0 - 12, y + 19, r.label, { 'font-size': 14, fill: r.c === C.b ? C.b : C.ink, 'font-weight': r.c === C.b ? 650 : 400, 'text-anchor': 'end' });
      var rect = el('rect', { x: x0, y: y + 2, width: 0, height: 24, rx: 4, fill: r.c }, g4);
      var inside = (r.c === C.b);
      var lab = el('text', {
        x: inside ? scAsym(r.v) - 10 : scAsym(r.v) + 8,
        y: y + 19,
        'font-size': 14,
        'font-weight': 650,
        fill: inside ? '#FFFFFF' : r.c,
        'text-anchor': inside ? 'end' : 'start'
      }, g4);
      lab.textContent = r.txt;
      return { rect: rect, lab: lab, w: scAsym(r.v) - x0, t0: 27.3 + i * 0.55 };
    });

    S.p4 = TZ.panel(g4, 710, 145, '理論的な意義', C.b, [
      ['1. Online DSP と', 15, C.ink, 600],
      ['Strip Packing の差を', 15],
      ['3.667 対 6.479 で示す', 15],
      null,
      ['2. 決定的な設定でも', 15, C.ink, 600],
      ['MPAS・DSP が Bin Packing', 15],
      ['の下界 1.542 を下回る', 15],
      null,
      ['3. 平衡型決定的手法の', 15, C.ink, 600],
      ['限界は 1.5 でタイト', 15]
    ]);
    TZ.note(g4, '数値は論文 Section 1 および Theorems 1, 12, 23 より');

    // ===== Scene 5: Title card =====
    TZ.title(S.g[4], {
      cards: [
        ['Online DSP の絶対競争比', '11/3 ≈ 3.667（タイト）'],
        ['MPAS・DSP の漸近競争比', '決定的 1.5 + ε']
      ],
      venue: 'arXiv · 2026（cs.DS）',
      title: ['Online Demand Strip Packing:', 'Absolute and Asymptotic Guarantees'],
      tsize: 26,
      sub: 'オンライン需要ストリップパッキングの絶対・漸近競争比保証',
      authors: [
        'Sebastian Bruchhold · Franziska Eberle · Georgios Moneftsis',
        'Malin Rau · Albert Vesterlund'
      ],
      url: 'https://arxiv.org/abs/2612.02216'
    });

    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);

    // Scene 1 animations
    S.j1.forEach(function (j) {
      var p = seg(t, j.t0, j.t0 + 0.7);
      j.g.setAttribute('opacity', p);
      j.g.setAttribute('transform', 'translate(0,' + ((1 - p) * -18) + ')');
    });
    S.peak1.setAttribute('opacity', seg(t, 5.4, 6.1));

    // Scene 2 animations
    S.box2a.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.box2b.setAttribute('opacity', seg(t, 10.6, 11.4));

    // Scene 3 animations
    var o1 = seg(t, 16.7, 17.5), o2 = seg(t, 17.6, 18.4);
    S.s3_odd[0].setAttribute('width', 170 * o1);
    S.s3_odd[1].setAttribute('width', 120 * o2);
    S.s3_odd_lbl.setAttribute('opacity', o1);

    var e1 = seg(t, 18.4, 19.2), e2 = seg(t, 19.3, 20.1);
    var w1 = 170 * e1, w2 = 115 * e2;
    S.s3_even[0].setAttribute('x', 565 - w1);
    S.s3_even[0].setAttribute('width', w1);
    S.s3_even[1].setAttribute('x', 395 - w2);
    S.s3_even[1].setAttribute('width', w2);
    S.s3_even_lbl.setAttribute('opacity', e1);

    var lg = seg(t, 20.6, 21.8);
    S.s3_lg.setAttribute('opacity', lg);
    S.s3_lg.setAttribute('transform', 'translate(' + ((1 - lg) * 40) + ',0)');

    // Scene 4 bars
    S.b4_abs.concat(S.b4_asym).forEach(function (b) {
      b.rect.setAttribute('width', Math.max(0, b.w * H.ease(seg(t, b.t0, b.t0 + 0.7))));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 31.5
  });
})();
