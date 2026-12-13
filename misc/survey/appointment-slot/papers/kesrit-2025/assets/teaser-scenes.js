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
      var y = o.y0 + i * o.rowH, bh = (o.rowH - 18) / 2;
      T(g, o.x0 - 14, y + bh + 6, r.label, { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
      [['a', C.a, 0], ['b', C.b, 1]].forEach(function (k) {
        if (r[k[0]] == null) return;
        var rect = el('rect', { x: o.x0, y: y + k[2] * (bh + 3), width: 0, height: bh, rx: 3, fill: k[1] }, g);
        var lab = el('text', { x: sc(r[k[0]]) + 8, y: y + k[2] * (bh + 3) + bh - 4, 'font-size': 14, 'font-weight': 600, fill: k[1] }, g);
        lab.textContent = r['l' + k[0]] || String(r[k[0]]);
        items.push({ rect: rect, lab: lab, w: sc(r[k[0]]) - o.x0, t0: o.t0 + i * (o.dt || 0.6) + k[2] * 0.25 });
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
    var n = o.cards.length, w = 340, gap = 44, x = 480 - (n * w + (n - 1) * gap) / 2;
    o.cards.forEach(function (c, i) {
      var cx = x + i * (w + gap);
      el('rect', { x: cx, y: 36, width: w, height: 74, rx: 12, fill: C.bsoft }, g);
      T(g, cx + w / 2, 65, c[0], { 'font-size': 15, fill: C.b, 'text-anchor': 'middle' });
      T(g, cx + w / 2, 95, c[1], { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 162, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g).textContent = o.venue;
    o.title.forEach(function (l, i) {
      el('text', { x: 480, y: 210 + i * 38, 'font-size': o.tsize || 27, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = l;
    });
    var y = 210 + o.title.length * 38;
    T(g, 480, y + 8, o.sub, { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    o.authors.forEach(function (a, i) {
      el('text', { x: 480, y: y + 54 + i * 26, 'font-size': 16, fill: C.ink, 'text-anchor': 'middle' }, g).textContent = a;
    });
    el('text', { x: 480, y: y + 66 + o.authors.length * 26 + 18, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g).textContent = o.url;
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
// teaser-scenes.js — Keşrit, Sriskandarajah & Stauffer, Block Scheduling in
// Two-stage Outpatient Clinics: Appointment Template Design (arXiv 2511.06557).
// Scenes 1 and 3 are schematics (labelled 模式図). Scene 2 uses complexity and
// computation time from Theorem 1 and Table 8. Scene 4 plots provider idle time
// and overtime from Table 10 (with SAA reference from Table 9).
// Colours: orange = heavy SAA / FCFA idle & overtime / naive waiting;
//          blue   = proposed two-stage block scheduling (Algorithm 2 & 4).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '二段階外来では医師補助（PA）だけで終わる患者と<span class="A">医師（P）まで進む患者</span>が混在する。', en: '' },
    { ja: '空き時間ゼロで待ち時間を最小にする問題は<span class="A">強 NP 困難</span>で、確率計画（SAA）は 1 シナリオに 50 時間超かかる。', en: '' },
    { ja: '<span class="B">Algorithm 2・4</span> は PA の空き区間へ PA のみの患者を差し込み、医師の空きゼロと待ち短縮を両立する。', en: '' },
    { ja: '確率的診察時間の実験で、Algorithm 4 は 1.16 秒で医師の空き時間と残業を先着順より大きく減らす。', en: '' },
    { ja: '二段階外来の負荷を平準化する、実装しやすいブロック予約テンプレートの設計。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 645;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: two-stage clinic patient flow (schematic) =====
    var g1 = S.g[0];
    T(g1, 60, 68, '医師補助（PA）と医師（P）の二段階外来（模式図）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    S.s1a = el('g', {}, g1);
    el('rect', { x: 60, y: 165, width: 150, height: 100, rx: 12, fill: '#fff', stroke: C.ink, 'stroke-width': 2 }, S.s1a);
    T(S.s1a, 135, 207, '第 1 段階：PA', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1a, 135, 237, '全患者を診察 (λᵢ)', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.s1b = el('g', {}, g1);
    el('line', { x1: 210, y1: 195, x2: 320, y2: 145, stroke: C.b, 'stroke-width': 2.5 }, S.s1b);
    el('rect', { x: 325, y: 100, width: 255, height: 92, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.s1b);
    T(S.s1b, 452, 138, 'Q 群（μᵢ = 0）', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.s1b, 452, 168, 'PA の診察だけで退院', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });

    S.s1c = el('g', {}, g1);
    el('line', { x1: 210, y1: 235, x2: 320, y2: 295, stroke: C.a, 'stroke-width': 2.5 }, S.s1c);
    el('rect', { x: 325, y: 245, width: 255, height: 104, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s1c);
    T(S.s1c, 452, 283, 'Q⁺ 群（0 < λᵢ ≤ μᵢ）', { 'font-size': 17, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    T(S.s1c, 452, 313, '第 2 段階：医師 P へ進む', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1c, 452, 337, 'PA の遅れや順番が P に波及', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.s1d = el('g', {}, g1);
    el('rect', { x: 60, y: 390, width: 520, height: 76, rx: 12, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.5 }, S.s1d);
    T(S.s1d, 320, 422, '目的：患者待ち時間・PA/P の空き時間・残業の重み付き和を最小化', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1d, 320, 449, '需要比 rᵢ をそろえたブロックを 1 日に k 回繰り返す', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    S.p1 = TZ.panel(g1, PX, 125, 'なぜ難しいか', C.a, [
      ['先着順（FCFA）だと', 15],
      ['医師 P の空き時間と', 15],
      ['残業が増えやすい', 15],
      null,
      ['複雑な最適表は', 15, C.muted],
      ['現場で運用しにくい', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: NP-Hardness & SAA computation cost =====
    var g2 = S.g[1];
    T(g2, 65, 76, '厳密最適化の壁と計算時間の比較（Theorem 1・Table 8）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    S.big2 = el('g', {}, g2);
    el('rect', { x: 65, y: 112, width: 530, height: 150, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.big2);
    T(S.big2, 330, 168, '強 NP 困難 ／ SAA：50 時間超', { 'font-size': 28, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(S.big2, 330, 208, '空き時間ゼロでの待ち時間最小化（P1）は強 NP 困難', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(S.big2, 330, 236, '確率的モデルを SAA で解くと 1 シナリオに 50 時間超', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });

    S.comp2 = el('g', {}, g2);
    el('rect', { x: 65, y: 295, width: 530, height: 155, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, S.comp2);
    T(S.comp2, 90, 334, '提案ヒューリスティックの計算時間（Table 8）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.comp2, 90, 372, 'Algorithm 3（Q⁺ 集中型）：0.70 秒', { 'font-size': 16, fill: C.ink });
    T(S.comp2, 90, 404, 'Algorithm 4（交互配置型）：1.16 秒', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(S.comp2, 90, 434, '確定的 100 事例で待ち時間を 200.08 分 → 62.16 分へ削減', { 'font-size': 14, fill: C.muted });

    S.p2 = TZ.panel(g2, PX, 130, '単純案の落とし穴', C.a, [
      ['Q⁺ 群を先に並べると', 15],
      ['医師の空きはゼロだが', 15],
      ['第 2 段階の待ちが膨らむ', 15],
      null,
      ['PA の隙間を活かす', 15, C.b, 650],
      ['交互配置で待ちを抑える', 15, C.b]
    ]);
    TZ.note(g2, '数値は論文 Tables 8・EC.4・EC.5 より');

    // ===== scene 3: Algorithm 2 alternating insertion on Example 1 =====
    var g3 = S.g[2];
    T(g3, 60, 66, 'Algorithm 2 の仕組み：例 1（Table 4）での交互配置（模式図）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    // Scale for Example 1: t=0..150 mapped to x=100..600 (500/150 = 3.3333 px/min)
    var x0 = 100, sc3 = 500 / 150;
    function bar(parent, tStart, dur, y, fill, stroke, label, tcol) {
      var x = x0 + tStart * sc3, w = dur * sc3;
      el('rect', { x: x, y: y, width: w, height: 34, rx: 4, fill: fill, stroke: stroke, 'stroke-width': 1.5 }, parent);
      T(parent, x + w / 2, y + 22, label, { 'font-size': 14, 'font-weight': 600, fill: tcol || C.ink, 'text-anchor': 'middle' });
    }

    // Step A: Q+ placed no-wait (shows PA gaps)
    S.s3a = el('g', {}, g3);
    T(S.s3a, 60, 108, '1. Q⁺ 群を P 待ちゼロで配置（PA に空き区間ができる）', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    T(S.s3a, 90, 146, 'PA', { 'font-size': 15, 'font-weight': 600, fill: C.muted, 'text-anchor': 'end' });
    T(S.s3a, 90, 190, 'P', { 'font-size': 15, 'font-weight': 600, fill: C.muted, 'text-anchor': 'end' });
    // PA Q+ no-wait: T3[0,20], gap[20,30], T4[30,45], gap[45,65], T4[65,80], gap[80,100], T4[100,115]
    bar(S.s3a, 0, 20, 124, C.bsoft, C.b, 'T3', C.b);
    bar(S.s3a, 30, 15, 124, C.bsoft, C.b, 'T4', C.b);
    bar(S.s3a, 65, 15, 124, C.bsoft, C.b, 'T4', C.b);
    bar(S.s3a, 100, 15, 124, C.bsoft, C.b, 'T4', C.b);
    // Dashed gap markers
    [[20, 10], [45, 20], [80, 20]].forEach(function (gp) {
      el('rect', { x: x0 + gp[0] * sc3, y: 124, width: gp[1] * sc3, height: 34, rx: 4, fill: 'none', stroke: C.a, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, S.s3a);
    });
    // P timeline
    bar(S.s3a, 20, 25, 168, C.bsoft, C.b, 'T3 (25)', C.b);
    bar(S.s3a, 45, 35, 168, C.bsoft, C.b, 'T4 (35)', C.b);
    bar(S.s3a, 80, 35, 168, C.bsoft, C.b, 'T4 (35)', C.b);
    bar(S.s3a, 115, 35, 168, C.bsoft, C.b, 'T4 (35)', C.b);

    // Step B: Insert Q patients into PA gaps & close gap
    S.s3b = el('g', {}, g3);
    T(S.s3b, 60, 260, '2. PA の空き区間へ Q 群（T1・T2）を昇順に差し込み隙間を詰める', { 'font-size': 15, 'font-weight': 600, fill: C.b });
    T(S.s3b, 90, 298, 'PA', { 'font-size': 15, 'font-weight': 600, fill: C.muted, 'text-anchor': 'end' });
    T(S.s3b, 90, 342, 'P', { 'font-size': 15, 'font-weight': 600, fill: C.muted, 'text-anchor': 'end' });
    // PA final: T3[0,20], T1[20,30], T4[30,45], T1[45,55], T1[55,65], T4[65,80], T2[80,95], T4[95,110], T2[110,125]
    bar(S.s3b, 0, 20, 276, C.bsoft, C.b, 'T3', C.b);
    bar(S.s3b, 20, 10, 276, '#FCEBDF', C.a, 'T1', C.a);
    bar(S.s3b, 30, 15, 276, C.bsoft, C.b, 'T4', C.b);
    bar(S.s3b, 45, 10, 276, '#FCEBDF', C.a, 'T1', C.a);
    bar(S.s3b, 55, 10, 276, '#FCEBDF', C.a, 'T1', C.a);
    bar(S.s3b, 65, 15, 276, C.bsoft, C.b, 'T4', C.b);
    bar(S.s3b, 80, 15, 276, '#FCEBDF', C.a, 'T2', C.a);
    bar(S.s3b, 95, 15, 276, C.bsoft, C.b, 'T4', C.b);
    bar(S.s3b, 110, 15, 276, '#FCEBDF', C.a, 'T2', C.a);
    // P final
    bar(S.s3b, 20, 25, 320, C.bsoft, C.b, 'T3 (25)', C.b);
    bar(S.s3b, 45, 35, 320, C.bsoft, C.b, 'T4 (35)', C.b);
    bar(S.s3b, 80, 35, 320, C.bsoft, C.b, 'T4 (35)', C.b);
    bar(S.s3b, 115, 35, 320, C.bsoft, C.b, 'T4 (35)', C.b);

    // Axis & summary bar
    S.s3c = el('g', {}, g3);
    el('line', { x1: x0, y1: 374, x2: x0 + 500, y2: 374, stroke: C.muted, 'stroke-width': 1.2 }, S.s3c);
    [0, 45, 80, 125, 150].forEach(function (m) {
      T(S.s3c, x0 + m * sc3, 396, m === 150 ? '150 分' : String(m), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('rect', { x: 60, y: 418, width: 540, height: 54, rx: 10, fill: C.bsoft }, S.s3c);
    T(S.s3c, 330, 451, '同じブロックを P の終了時刻につないで k 回繰り返す（Algorithm 4）', { 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });

    S.p3 = TZ.panel(g3, PX, 125, '交互配置の狙い', C.b, [
      ['PA と P の空きゼロを', 15],
      ['維持したまま', 15],
      ['第 2 段階の待ちを削減', 15],
      null,
      ['計算量は O(m²)', 15, C.b, 650],
      ['全ブロック同一順序で', 15, C.muted],
      ['現場に導入しやすい', 15, C.muted]
    ]);
    TZ.note(g3, '模式図（論文 Table 4・Figures 5–7 にもとづく）');

    // ===== scene 4: computational results (Table 10: FCFA vs Algorithm 4) =====
    var g4 = S.g[3];
    T(g4, 65, 60, '確率的診察時間での医療者空き時間・残業時間の比較（R = 300 分、32 人）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 65, y: 78, width: 16, height: 12, rx: 2, fill: C.a }, g4);
    T(g4, 89, 89, 'FCFA（先着順ルール）', { 'font-size': 14, fill: C.a });
    el('rect', { x: 270, y: 78, width: 16, height: 12, rx: 2, fill: C.b }, g4);
    T(g4, 294, 89, 'Algorithm 4（提案ブロック・スケジュール、1.16 秒）', { 'font-size': 14, fill: C.b });

    S.bars4 = TZ.pairs(g4, {
      x0: 255, x1: 790, v0: 0, v1: 150, y0: 108, rowH: 76, t0: 24.6, dt: 0.85,
      ticks: [0, 30, 60, 90, 120, 150], fmt: function (v) { return v + ' 分'; },
      rows: [
        { label: '医師（P）空き時間', a: 43.19, b: 8.33, la: '43.19 分', lb: '8.33 分（SAA: 13.89〜52.73）' },
        { label: '医師補助（PA）空き時間', a: 34.63, b: 18.30, la: '34.63 分', lb: '18.30 分' },
        { label: '医師（P）残業時間', a: 136.77, b: 110.74, la: '136.77 分', lb: '110.74 分' },
        { label: '医師補助（PA）残業時間', a: 58.52, b: 42.18, la: '58.52 分', lb: '42.18 分' }
      ]
    });
    S.s4note = el('g', {}, g4);
    el('rect', { x: 65, y: 454, width: 825, height: 40, rx: 8, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1 }, S.s4note);
    T(S.s4note, 477, 479, '総待ち時間は Alg 4: 1333.69 分（FCFA: 1025.94 分、SAA o=1.5・α=0.2: 825.88 分、1 人あたり約 16 分増）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    TZ.note(g4, '論文 Tables 8–10 より作図');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['計算時間（1 シナリオ）', '50 時間超 → 1.16 秒'], ['医師（P）の空き時間', '8.33 分（FCFA は 43.19 分）']],
      venue: 'arXiv 2025',
      title: ['Block Scheduling in Two-stage Outpatient Clinics:', 'Appointment Template Design'],
      tsize: 26,
      sub: '二段階外来におけるブロック・スケジューリングによる予約テンプレート設計',
      authors: ['Pelin Keşrit, Chelliah Sriskandarajah, Jon M. Stauffer'],
      url: 'arxiv.org/abs/2511.06557'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.s1a.setAttribute('opacity', 1);
    S.s1b.setAttribute('opacity', seg(t, 0.8, 1.5));
    S.s1c.setAttribute('opacity', seg(t, 1.8, 2.5));
    S.s1d.setAttribute('opacity', seg(t, 3.0, 3.7));
    S.p1.setAttribute('opacity', seg(t, 4.0, 4.7));
    S.big2.setAttribute('opacity', seg(t, 8.6, 9.4));
    S.comp2.setAttribute('opacity', seg(t, 10.6, 11.4));
    S.p2.setAttribute('opacity', seg(t, 12.0, 12.8));
    S.s3a.setAttribute('opacity', seg(t, 16.5, 17.3));
    S.s3b.setAttribute('opacity', seg(t, 18.4, 19.2));
    S.s3c.setAttribute('opacity', seg(t, 20.0, 20.7));
    S.p3.setAttribute('opacity', seg(t, 20.4, 21.2));
    TZ.renderBars(S.bars4, t);
    S.s4note.setAttribute('opacity', seg(t, 28.5, 29.2));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
