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
// teaser-scenes.js — Bauerhenne, Kolisch & Schulz, Robust Appointment
// Scheduling with Waiting Time Guarantees (MSOM 2026 / arXiv:2402.12561v2).
// Scene 1: schematic of weighted-sum waiting-time buildup.
// Scene 2: NP-hardness (Theorem 1) & WSRAS trade-off numbers (Table 6).
// Scene 3: RASWTG + SVF-WTG / ASAP mechanism on Appendix C example (n=10, [15,25], W=30).
// Scene 4: CT radiology case study comparison WSRAS (c_w=0.1) vs RASWTG (Table 6).
// Scene 5: Title card & key numbers.
// Colours: orange = WSRAS / excessive waiting / cost trade-off;
//          blue   = proposed RASWTG and SVF-WTG / ASAP rules.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '従来の重み付き和モデルでは、サービス時間のばらつきで<span class="A">後半の予約に過剰な待ち時間</span>が偏りやすい。', en: '' },
    { ja: '重み付き和（WSRAS）は<span class="A">重み調整が難しく</span>、待ちを抑えようとすると遊休時間と残業が大きく増える。', en: '' },
    { ja: '<span class="B">RASWTG</span> は各顧客の最大待ち時間保証を制約に置き、特殊ケースでは SVF-WTG と ASAP で多項式時間に解く。', en: '' },
    { ja: '大学病院の CT 検査データで、RASWTG は 96.88% の保証達成と総遊休・残業の低減を同時に実現した。', en: '' },
    { ja: '待ち時間を最小化するのではなく上限で保証する、頑健な日内予約スケジューリング。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 645;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: weighted sum leaves late customers with excessive waits (schematic) =====
    var g1 = S.g[0];
    T(g1, 60, 68, '重み付き和モデルでの待ち時間の偏り（模式図）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    // Axes for schematic bar chart (appointments 1..6)
    var x0 = 95, yBase = 365, yTop = 125;
    el('line', { x1: x0, x2: 590, y1: yBase, y2: yBase, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: x0, x2: x0, y1: yTop, y2: yBase, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, 84, 134, '待ち時間', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, 342, 412, '予約の順番（前半 → 後半）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    // Tolerance line (W = 30 min schematic threshold)
    var yTol = 235;
    el('line', { x1: x0, x2: 590, y1: yTol, y2: yTol, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g1);
    T(g1, x0 + 10, yTol - 10, '顧客の許容上限 W', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'start' });

    var barHeights = [8, 34, 72, 118, 165, 205];
    S.s1bars = barHeights.map(function (h, idx) {
      var bx = x0 + 28 + idx * 78;
      var over = (yBase - h) < yTol;
      var r = el('rect', { x: bx, y: yBase, width: 48, height: 0, rx: 4, fill: over ? C.a : '#94A3B8' }, g1);
      T(g1, bx + 24, yBase + 22, (idx + 1) + '番', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
      return { rect: r, h: h, over: over, t0: 0.6 + idx * 0.45 };
    });

    S.s1warn = el('g', {}, g1);
    el('rect', { x: 95, y: 432, width: 495, height: 48, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.5 }, S.s1warn);
    T(S.s1warn, 342, 461, '総和だけを抑えると、一部の顧客に許容上限を超える待ちが集中する', { 'font-size': 15, 'font-weight': 600, fill: C.a, 'text-anchor': 'middle' });

    S.p1 = TZ.panel(g1, PX, 125, '何が問題か', C.a, [
      ['サービス時間のばらつきと', 15],
      ['無断キャンセルのもとで', 15],
      ['待ちと遊休が相反する', 15],
      null,
      ['重み付き和は全体の和を見る', 15, C.muted],
      ['個別の待ち上限を', 15, C.muted],
      ['直接は制御できない', 15, C.muted]
    ]);
    TZ.note(g1, '模式図');

    // ===== scene 2: WSRAS dilemma & NP-hardness =====
    var g2 = S.g[1];
    T(g2, 65, 74, '重み付き和（WSRAS）のジレンマと計算量（Table 6・Theorem 1）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    S.s2a = el('g', {}, g2);
    el('rect', { x: 65, y: 108, width: 530, height: 148, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2a);
    T(S.s2a, 90, 146, '重み c_w が小さい（c_w = 0.00001）', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(S.s2a, 90, 192, '30 分以内は 79.91% のみ', { 'font-size': 27, 'font-weight': 700, fill: C.a });
    T(S.s2a, 90, 228, '後半の予約で過剰な待ち時間が発生（総遊休 37:55・残業 2:01）', { 'font-size': 14.5, fill: C.ink });

    S.s2b = el('g', {}, g2);
    el('rect', { x: 65, y: 276, width: 530, height: 148, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s2b);
    T(S.s2b, 90, 314, '重み c_w を上げる（c_w = 1）', { 'font-size': 16, 'font-weight': 650, fill: C.a });
    T(S.s2b, 90, 360, '総遊休 42:16 ／ 残業 6:22 へ増加', { 'font-size': 25, 'font-weight': 700, fill: C.a });
    T(S.s2b, 90, 396, '30 分以内は 99.91% になるが、最終予約までの遊休が 37:30 に膨らむ', { 'font-size': 14.5, fill: C.ink });

    S.s2c = el('g', {}, g2);
    el('rect', { x: 65, y: 444, width: 530, height: 48, rx: 10, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.5 }, S.s2c);
    T(S.s2c, 330, 473, 'さらに最大待ち時間保証つきの一般問題（RASWTG）は NP 困難（Theorem 1）', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink, 'text-anchor': 'middle' });

    S.p2 = TZ.panel(g2, PX, 128, '課題の整理', C.a, [
      ['WSRAS では適切な', 15],
      ['待ち重み c_w を', 15],
      ['事前に決めにくい', 15],
      null,
      ['待ち上限を制約に置けば', 15, C.b, 650],
      ['個別の保証を直接守りつつ', 15, C.b],
      ['遊休・残業を最小化できる', 15, C.b]
    ]);
    TZ.note(g2, '数値は論文 Table 6（10 人・0% 無断キャンセル）より');

    // ===== scene 3: RASWTG + SVF-WTG / ASAP mechanism (Appendix C exact example) =====
    var g3 = S.g[2];
    T(g3, 60, 66, '提案手法：SVF-WTG ＋ ASAP による予約設計（付録 C の例）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });

    // Step 1 box: SVF-WTG
    S.s3a = el('g', {}, g3);
    el('rect', { x: 60, y: 98, width: 540, height: 82, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.8 }, S.s3a);
    T(S.s3a, 82, 130, '1. SVF-WTG 順序（遊休費用一定・無断キャンセルなし）', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    T(S.s3a, 82, 160, '不確実性 (p̄ⱼ − p̲ⱼ) + (1 + cₒ) Wⱼ の小さい顧客から先に並べる', { 'font-size': 14.5, fill: C.ink });

    // Step 2: ASAP timeline for n=10, [15, 25], W=30 => A = [0, 0, 20, 45, 70, 95, 120, 145, 170, 195], L=220
    S.s3b = el('g', {}, g3);
    T(S.s3b, 60, 214, '2. ASAP 時刻決定：最悪でも待ち ≤ W（30 分）の範囲で前詰め配置', { 'font-size': 15.5, 'font-weight': 650, fill: C.b });
    var tx0 = 75, tx1 = 585, tMax = 250;
    var sx = function (v) { return tx0 + (v / tMax) * (tx1 - tx0); };
    el('line', { x1: tx0, x2: tx1, y1: 274, y2: 274, stroke: C.ink, 'stroke-width': 1.5 }, S.s3b);
    [0, 50, 100, 150, 200, 250].forEach(function (v) {
      el('line', { x1: sx(v), x2: sx(v), y1: 268, y2: 280, stroke: C.muted, 'stroke-width': 1 }, S.s3b);
      T(S.s3b, sx(v), 300, v === 250 ? '250 分' : String(v), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });
    // Horizon L = 220
    el('line', { x1: sx(220), x2: sx(220), y1: 252, y2: 282, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '5 3' }, S.s3b);
    T(S.s3b, sx(220), 244, 'L = 220', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });

    var Aex = [0, 0, 20, 45, 70, 95, 120, 145, 170, 195];
    S.s3pts = Aex.map(function (a, i) {
      var g = el('g', {}, g3);
      var cy = i === 0 ? 256 : (i === 1 ? 274 : 274);
      el('circle', { cx: sx(a), cy: cy, r: 7, fill: C.b, stroke: '#fff', 'stroke-width': 2 }, g);
      if (i === 0) T(g, sx(0) + 14, 246, '1・2 番を時刻 0 に同時予約', { 'font-size': 14, 'font-weight': 600, fill: C.b });
      return { g: g, t0: 17.6 + i * 0.28 };
    });

    // Step 3: Interval bar chart (0, 20, 25, 25, ..., 25)
    S.s3c = el('g', {}, g3);
    T(S.s3c, 60, 344, '予約間隔 Aᵢ₊₁ − Aᵢ：0 → 20 → 25 …（プラトー・ドーム型の変形）', { 'font-size': 15, 'font-weight': 600, fill: C.ink });
    var diffs = [0, 20, 25, 25, 25, 25, 25, 25, 25];
    var by = 452, bhMax = 82;
    el('line', { x1: 75, x2: 585, y1: by, y2: by, stroke: C.ink, 'stroke-width': 1.2 }, S.s3c);
    diffs.forEach(function (d, i) {
      var bx = 85 + i * 54, h = (d / 25) * bhMax;
      el('rect', { x: bx, y: by - h, width: 36, height: Math.max(3, h), rx: 3, fill: C.b }, S.s3c);
      T(S.s3c, bx + 18, by - h - 6, String(d), { 'font-size': 14, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle' });
      T(S.s3c, bx + 18, by + 20, String(i + 1), { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    });

    S.p3 = TZ.panel(g3, PX, 125, '提案ルールの強み', C.b, [
      ['確率分布の仮定が不要', 15],
      ['最短・最長サービス時間と', 15],
      ['無断キャンセル数のみ使用', 15],
      null,
      ['Bailey-Welch ルールを', 15, C.b, 650],
      ['保証時間 W で一般化', 15, C.b],
      ['20 人でも 0.00 秒で計算', 15, C.muted]
    ]);
    TZ.note(g3, '論文 Lemma 2・Theorem 3・付録 C（10 人、[15,25] 分、W = 30 分）');

    // ===== scene 4: CT data comparison (Table 6: WSRAS c_w=0.1 vs RASWTG) =====
    var g4 = S.g[3];
    T(g4, 65, 58, 'ミュンヘンの大規模大学病院 CT 検査データでの比較（10 人・無断キャンセル 0%）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    el('rect', { x: 65, y: 78, width: 16, height: 12, rx: 2, fill: C.a }, g4);
    T(g4, 89, 89, 'WSRAS（重み付き和、c_w = 0.1）', { 'font-size': 14, fill: C.a });
    el('rect', { x: 345, y: 78, width: 16, height: 12, rx: 2, fill: C.b }, g4);
    T(g4, 369, 89, 'RASWTG（提案法・30 分保証）', { 'font-size': 14, fill: C.b });

    // Convert mm:ss to minutes for proportional bar widths:
    // Idle up to last appt: 24:45 = 24.75 vs 17:11 = 17.183
    // Total idle time:      39:02 = 39.033 vs 37:40 = 37.667
    // Overtime:              3:08 = 3.133  vs  1:46 = 1.767
    // Share > 30 min (%):   7.57% (100-92.43) vs 3.12% (100-96.88)
    S.bars4 = TZ.pairs(g4, {
      x0: 270, x1: 775, v0: 0, v1: 45, y0: 112, rowH: 78, t0: 24.6, dt: 0.85,
      ticks: [0, 10, 20, 30, 40], fmt: function (v) { return v + ' 分'; },
      rows: [
        { label: '総遊休時間', a: 39.033, b: 37.667, la: '39:02（c_w=1 は 42:16）', lb: '37:40（全設定で最小）' },
        { label: '最終予約までの遊休', a: 24.75, b: 17.183, la: '24:45（c_w=1 は 37:30）', lb: '17:11' },
        { label: '残業時間', a: 3.133, b: 1.767, la: '3:08（c_w=1 は 6:22）', lb: '1:46（全設定で最小）' }
      ]
    });

    S.s4note = el('g', {}, g4);
    el('rect', { x: 65, y: 392, width: 830, height: 86, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, S.s4note);
    T(S.s4note, 480, 426, '30 分以内に収まった患者の割合：RASWTG は 96.88%（平均待ち 10 分 55 秒）', { 'font-size': 16.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(S.s4note, 480, 458, 'WSRAS は c_w = 0.00001 で 79.91%、c_w = 0.1 で 92.43%（c_w = 1 は 99.91% だが遊休・残業が大幅増）', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    TZ.note(g4, '論文 Tables 5–6 より作図（表記は 分:秒）');

    // ===== scene 5: title card =====
    TZ.title(S.g[4], {
      cards: [['30 分待ち時間保証の達成率', '96.88%（平均待ち 10:55）'], ['総遊休時間 ／ 残業時間', '37:40 ／ 1:46（比較で最小）']],
      venue: 'MSOM 2026 · arXiv 2024',
      title: ['Robust Appointment Scheduling', 'with Waiting Time Guarantees'],
      tsize: 27,
      sub: '待ち時間保証つきの頑健な予約スケジューリング',
      authors: ['Carolin Bauerhenne, Rainer Kolisch, Andreas S. Schulz'],
      url: 'doi.org/10.1287/msom.2024.0852 · arxiv.org/abs/2402.12561'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    // Scene 1
    S.s1bars.forEach(function (b) {
      var p = H.ease(seg(t, b.t0, b.t0 + 0.7));
      var h = b.h * p;
      b.rect.setAttribute('y', 365 - h);
      b.rect.setAttribute('height', h);
    });
    S.s1warn.setAttribute('opacity', seg(t, 3.6, 4.3));
    S.p1.setAttribute('opacity', seg(t, 4.2, 4.9));
    // Scene 2
    S.s2a.setAttribute('opacity', seg(t, 8.5, 9.2));
    S.s2b.setAttribute('opacity', seg(t, 10.3, 11.0));
    S.s2c.setAttribute('opacity', seg(t, 12.0, 12.7));
    S.p2.setAttribute('opacity', seg(t, 11.8, 12.5));
    // Scene 3
    S.s3a.setAttribute('opacity', seg(t, 16.4, 17.1));
    S.s3b.setAttribute('opacity', seg(t, 17.4, 18.1));
    S.s3pts.forEach(function (p) { p.g.setAttribute('opacity', seg(t, p.t0, p.t0 + 0.4)); });
    S.s3c.setAttribute('opacity', seg(t, 20.3, 21.0));
    S.p3.setAttribute('opacity', seg(t, 19.8, 20.6));
    // Scene 4
    TZ.renderBars(S.bars4, t);
    S.s4note.setAttribute('opacity', seg(t, 28.0, 28.8));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 31 });
})();
