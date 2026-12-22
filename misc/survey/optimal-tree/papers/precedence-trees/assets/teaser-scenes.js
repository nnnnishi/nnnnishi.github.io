// =====================================================================
// teaser-scenes.js — Michał Szyfelbein & Dariusz Dereniowski,
// Precedence-Constrained Decision Trees and Coverings (arXiv:2602.21312, 2026),
// unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Precedence constraints break standard greedy selection (模式図).
// Scene 2: Black-box reduction chain via Sepcover & f=1/4 covering (Fig. 1, 3).
// Scene 3: Three precedence structures — inforest, outforest, general DAG (模式図).
// Scene 4: Computability map from Table 1 (upper bounds) & Table 2 (lower bounds).
// Scene 5: Takeaway badges + title card.
// Colours: orange = precedence barrier & inapproximability lower bounds;
//          blue   = black-box reduction framework & approximation upper bounds.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '検査に<span class="A">順序制約</span>があると、情報利得最大の検査が前提未達で選べず従来の貪欲法がそのまま使えない。', en: '' },
    { ja: 'Sepcover を介し、決定木を <span class="B">f = 1/4 の集合被覆・予算つき被覆・最大密度部分族</span>へ順に帰着する。', en: '' },
    { ja: '制約グラフの構造に応じて、<span class="B">inforest は Maximum Coverage、outforest は木上の GSO</span> で解く。', en: '' },
    { ja: '木構造では<span class="B">多対数近似</span>が成り立つ一方、一般順序では <span class="B">Õ(√m) の上界</span>と <span class="A">PDS 予想下の多項式下界</span>が得られる。', en: '' },
    { ja: '順序制約つき最適決定木と集合被覆について、近似アルゴリズムと近似困難性の全体像を初めて体系化した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 655;
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: Precedence barrier in medical testing (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 82, '検査間の半順序制約（例：医療診断の前提検査）', '', { 'font-size': 17.5, 'font-weight': 700, fill: C.ink });

    // Precedence chain box on left
    var s1n1 = el('g', {}, g1);
    el('rect', { x: 60, y: 124, width: 252, height: 68, rx: 10, fill: '#F8FAFF', stroke: C.b, 'stroke-width': 1.8 }, s1n1);
    t2(s1n1, 186, 154, '先行検査 t₁（血液検査など）', '', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(s1n1, 186, 178, '低侵襲だが情報利得は小さい', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'middle' });

    var s1arr = el('g', {}, g1);
    el('line', { x1: 186, y1: 192, x2: 186, y2: 248, stroke: C.a, 'stroke-width': 2.5 }, s1arr);
    el('polygon', { points: '178,242 186,256 194,242', fill: C.a }, s1arr);
    t2(s1arr, 204, 228, 't₁ ⪯ t₂（先に必須）', '', { 'font-size': 14, 'font-weight': 700, fill: C.a });

    var s1n2 = S.s1n2 = el('g', {}, g1);
    el('rect', { x: 60, y: 260, width: 252, height: 74, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, s1n2);
    t2(s1n2, 186, 290, '後続検査 t₂（生検など）', '', { 'font-size': 15, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(s1n2, 186, 316, '情報利得最大だが単独では選べない', '', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });

    // Right side of diagram: blocked greedy vs valid tree
    var s1blk = S.s1blk = el('g', {}, g1);
    el('rect', { x: 336, y: 124, width: 274, height: 210, rx: 12, fill: '#FFF8F4', stroke: C.a, 'stroke-width': 1.6 }, s1blk);
    t2(s1blk, 473, 158, '従来の貪欲法の壁', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(s1blk, 473, 194, '・制約なし：情報利得最大の', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(s1blk, 473, 218, '検査を順に選べば O(log n) 近似', '', { 'font-size': 14.5, fill: C.ink, 'text-anchor': 'middle' });
    t2(s1blk, 473, 258, '・制約あり：前提未達の検査は', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    t2(s1blk, 473, 282, '実行できず、前提列全体の', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    t2(s1blk, 473, 306, 'コストと情報量を同時に見る必要', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });

    var s1bot = S.s1bot = el('g', {}, g1);
    el('rect', { x: 60, y: 368, width: 550, height: 96, rx: 12, fill: '#16202E' }, s1bot);
    t2(s1bot, 92, 400, '2 つの最適決定木問題（仮説数 n・検査数 m・半順序 (T, ⪯)）', '', { 'font-size': 14.5, 'font-weight': 700, fill: '#93C5FD' });
    t2(s1bot, 92, 430, 'PCWCDT：最悪検査回数（木の高さ）を最小化', '', { 'font-size': 15, fill: '#FFFFFF' });
    t2(s1bot, 92, 454, 'PCACDT：平均検査回数（全仮説の経路長和）を最小化', '', { 'font-size': 15, fill: '#CBD5E1' });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 136, '先行閉な決定木', '', { 'font-size': 18.5, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 178, '根から各葉までの経路で、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 206, 'すべての検査はその先行検査を', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 234, '終えたあとで実行する。', '', { 'font-size': 15.5, fill: C.ink });
    t2(p1, PX, 290, '検査のスケジュール制約を', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 316, '最適決定木の基礎理論に', '', { 'font-size': 15, fill: C.muted });
    t2(p1, PX, 342, '組み込んだ問題設定。', '', { 'font-size': 15, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1 節・2 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: Black-box reduction hierarchy =====
    var g2 = S.g[1];
    t2(g2, 60, 80, 'ブラックボックス帰着の階層（論文 Figure 1 の骨格）', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });

    var boxes2 = [
      { id: 'bmd', x: 215, y: 108, w: 230, h: 56, t: 'b-MDPCS / MDPCS', sub: '最大密度の先行閉部分族', bg: '#F8FAFF', st: C.b, fc: C.b },
      { id: 'bpc', x: 215, y: 204, w: 230, h: 56, t: 'b-PCSC', sub: '予算 b 以内で最大被覆', bg: '#E7EEFC', st: C.b, fc: C.b },
      { id: 'fpc', x: 70, y: 304, w: 236, h: 58, t: 'f-PCSC（f = 1/4）', sub: '集合数を最小化', bg: '#E7EEFC', st: C.b, fc: C.b },
      { id: 'fpm', x: 354, y: 304, w: 244, h: 58, t: 'f-PCMSSC（f = 1/4）', sub: '被覆時刻の和を最小化', bg: '#E7EEFC', st: C.b, fc: C.b },
      { id: 'wc', x: 70, y: 408, w: 236, h: 58, t: 'PCWCDT（最悪コスト）', sub: '再帰で O(log n) 損失', bg: '#16202E', st: '#16202E', fc: '#FFFFFF' },
      { id: 'ac', x: 354, y: 408, w: 244, h: 58, t: 'PCACDT（平均コスト）', sub: '再帰で O(log n) 損失', bg: '#16202E', st: '#16202E', fc: '#FFFFFF' }
    ];
    S.b2 = boxes2.map(function (b, idx) {
      var bg = el('g', {}, g2);
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 10, fill: b.bg, stroke: b.st, 'stroke-width': 1.8 }, bg);
      t2(bg, b.x + b.w / 2, b.y + 26, b.t, '', { 'font-size': 15.5, 'font-weight': 700, fill: b.fc, 'text-anchor': 'middle' });
      t2(bg, b.x + b.w / 2, b.y + 46, b.sub, '', { 'font-size': 13, fill: b.bg === '#16202E' ? '#93C5FD' : C.muted, 'text-anchor': 'middle' });
      return { g: bg, t0: 8.4 + Math.floor(idx / 2) * 0.9 };
    });

    // Arrows between layers
    var a2 = S.a2 = el('g', {}, g2);
    [
      [330, 164, 330, 200],
      [280, 260, 210, 300],
      [380, 260, 456, 300],
      [188, 362, 188, 404],
      [476, 362, 476, 404]
    ].forEach(function (l) {
      el('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: C.b, 'stroke-width': 2.2 }, a2);
    });
    t2(a2, 344, 188, 'Thm. 5.4（価格付け）', '', { 'font-size': 13, fill: C.b });
    t2(a2, 444, 280, 'Thm. 5.10（指数予算）', '', { 'font-size': 13, fill: C.b });
    t2(a2, 202, 388, 'Thm. 3.8', '', { 'font-size': 13, fill: C.b });
    t2(a2, 490, 388, 'Thm. 3.15', '', { 'font-size': 13, fill: C.b });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 128, 'Sepcover がつなぐ', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 168, '最適木の経路（Sepcover）は', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 194, '仮説の 1/4 以上を小さい応答へ', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 220, '分離する集合被覆になる。', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 274, 'そのため f = 1 ではなく', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 300, 'f = 1/4 の部分被覆が不可欠。', '', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    t2(p2, PX, 352, '平均コストでは予算を aⁱ 倍する', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 378, '非貪欲手順で時刻和を抑える。', '', { 'font-size': 15, fill: C.muted });
    t2(g2, 940, 518, '論文 Figure 1・3 節〜5 節の要旨', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: Three precedence structures =====
    var g3 = S.g[2];
    t2(g3, 60, 82, '順序制約のグラフ構造ごとに最適な帰着先を切り替える', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });

    var cards3 = [
      { y: 108, col: C.b, bg: '#F8FAFF', title: '1. inforest（各検査の後続が高々 1 つ）',
        d1: '閉包同士が交われば一方が他方の祖先 → 重みつき Maximum Coverage へ帰着',
        d2: 'b-PCSC が (1, e/(e−1)) 近似 → 決定木は最悪・平均とも O(log n) 近似' },
      { y: 230, col: C.b, bg: '#E7EEFC', title: '2. outforest（各検査の先行が高々 1 つ）',
        d1: '先行閉部分族の選択が木距離ツアーに対応 → 木上の GSO へ帰着',
        d2: 'b-PCSC が (O(log n), 4) 近似 → 決定木は最悪・平均とも O(log² n) 近似' },
      { y: 352, col: C.a, bg: '#FCEBDF', title: '3. 一般の半順序（DAG）',
        d1: 'b-MDPCS の b-貪欲法＋価格付けで b-PCSC を (√(m H_n)+1, 1) 近似',
        d2: 'PCWCDT は O(√m log n) 近似、PCACDT は O(√m log^(3/2) n) 近似' }
    ];
    S.c3 = cards3.map(function (c, i) {
      var cg = el('g', {}, g3);
      el('rect', { x: 60, y: c.y, width: 550, height: 104, rx: 12, fill: c.bg, stroke: c.col, 'stroke-width': 1.7 }, cg);
      t2(cg, 82, c.y + 32, c.title, '', { 'font-size': 15.5, 'font-weight': 700, fill: c.col });
      t2(cg, 82, c.y + 60, c.d1, '', { 'font-size': 14, fill: C.ink });
      t2(cg, 82, c.y + 86, c.d2, '', { 'font-size': 14, 'font-weight': 600, fill: c.col });
      return { g: cg, t0: 16.4 + i * 1.1 };
    });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 134, '構造による大きな差', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 176, 'inforest と outforest は', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 204, '実務で頻出する木構造であり、', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 232, '多対数因子で近似できる。', '', { 'font-size': 15.5, fill: C.b });
    t2(p3, PX, 286, '一方、合流と分岐が混ざる', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 312, '一般 DAG では多項式因子', '', { 'font-size': 15, fill: C.a });
    t2(p3, PX, 338, '√m が現れ、下界側も', '', { 'font-size': 15, fill: C.a });
    t2(p3, PX, 364, '多項式因子へ跳ね上がる。', '', { 'font-size': 15, fill: C.a });
    t2(g3, 940, 518, '論文 5 節（Thm. 5.4・5.11・5.13）の要旨', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: Computability map (Table 1 & Table 2) =====
    var g4 = S.g[3];
    t2(g4, 60, 78, '順序制約つき最適決定木の近似可能性マップ（論文 Table 1・Table 2）', '', { 'font-size': 16.5, 'font-weight': 700, fill: C.ink });

    // Table header
    el('rect', { x: 60, y: 100, width: 560, height: 38, rx: 8, fill: '#16202E' }, g4);
    t2(g4, 118, 125, '制約構造', '', { 'font-size': 14, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(g4, 266, 125, '上界（近似アルゴリズム）', '', { 'font-size': 14, 'font-weight': 700, fill: '#93C5FD', 'text-anchor': 'middle' });
    t2(g4, 490, 125, '下界（近似困難性）', '', { 'font-size': 14, 'font-weight': 700, fill: '#FDBA74', 'text-anchor': 'middle' });

    var rows4 = [
      { y: 148, name: '制約なし', up1: '最悪 O(log n)', up2: '平均 O(log n / log log n)*', lo1: '最悪 o(log n)', lo2: '平均 4 − ε', bg: '#F8FAFF' },
      { y: 228, name: 'inforest', up1: '最悪 O(log n)', up2: '平均 O(log n)', lo1: '最悪 o(log n)（継承）', lo2: '平均 4 − ε（継承）', bg: '#E7EEFC' },
      { y: 308, name: 'outforest', up1: '最悪 O(log² n)', up2: '平均 O(log² n)', lo1: '最悪 o(log² n)（GST）', lo2: '平均 4 − ε（非一様 o(log² n)）', bg: '#E7EEFC' },
      { y: 388, name: '一般 DAG', up1: '最悪 O(√m log n)', up2: '平均 O(√m log^(3/2) n)', lo1: '最悪 o(n^(1/6)), o(m^(1/12))', lo2: '平均 o(n^(1/6)), o(m^(1/12))', bg: '#FCEBDF' }
    ];
    S.r4 = rows4.map(function (r, idx) {
      var rg = el('g', {}, g4);
      el('rect', { x: 60, y: r.y, width: 560, height: 70, rx: 8, fill: r.bg, stroke: idx === 3 ? C.a : C.hair, 'stroke-width': idx === 3 ? 1.6 : 1.2 }, rg);
      t2(rg, 118, r.y + 40, r.name, '', { 'font-size': 15, 'font-weight': 700, fill: idx === 3 ? C.a : C.ink, 'text-anchor': 'middle' });
      t2(rg, 266, r.y + 28, r.up1, '', { 'font-size': 14.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      t2(rg, 266, r.y + 52, r.up2, '', { 'font-size': 13.5, fill: C.b, 'text-anchor': 'middle' });
      t2(rg, 490, r.y + 28, r.lo1, '', { 'font-size': 14, 'font-weight': 700, fill: idx >= 2 ? C.a : C.muted, 'text-anchor': 'middle' });
      t2(rg, 490, r.y + 52, r.lo2, '', { 'font-size': 13, fill: idx === 3 ? C.a : C.muted, 'text-anchor': 'middle' });
      return { g: rg, t0: 24.6 + idx * 0.85 };
    });

    var p4 = S.p4 = el('g', {}, g4);
    t2(p4, PX, 134, 'ほぼタイトな境界', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    t2(p4, PX, 174, '・inforest：最悪は', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 198, '  O(log n) でタイト。', '', { 'font-size': 15, fill: C.b });
    t2(p4, PX, 244, '・outforest：最悪は', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 268, '  O(log² n) でほぼタイト。', '', { 'font-size': 15, fill: C.b });
    t2(p4, PX, 314, '・一般順序：PDS 予想下で', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX, 338, '  多項式因子の壁がある。', '', { 'font-size': 15, fill: C.a });
    t2(p4, PX, 392, '*定数分岐・一様分布での既知結果', '', { 'font-size': 13, fill: C.muted });
    t2(g4, 940, 518, '論文 Table 1・Table 2 より作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: Takeaway + Title card =====
    var g5 = S.g[4];
    var badges = [
      { x: 60, w: 266, t1: '一般の順序制約', t2: 'Õ(√m) 近似と PDS 下界' },
      { x: 347, w: 266, t1: 'inforest / outforest', t2: 'O(log n) / O(log² n) 近似' },
      { x: 634, w: 266, t1: '統一的な帰着枠組み', t2: '決定木 → 被覆 → 最大密度' }
    ];
    badges.forEach(function (b) {
      el('rect', { x: b.x, y: 44, width: b.w, height: 68, rx: 12, fill: C.bsoft }, g5);
      t2(g5, b.x + b.w / 2, 72, b.t1, '', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
      t2(g5, b.x + b.w / 2, 98, b.t2, '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    });
    el('text', { x: 480, y: 170, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'ARXIV:2602.21312 · 2026';
    el('text', { x: 480, y: 226, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Precedence-Constrained Decision';
    el('text', { x: 480, y: 266, 'font-size': 30, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Trees and Coverings';
    t2(g5, 480, 312, '順序制約つき最適決定木と集合被覆の近似可能性', '', { 'font-size': 19, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 364, 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Michał Szyfelbein, Dariusz Dereniowski（Gdańsk University of Technology）';
    el('text', { x: 480, y: 410, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2602.21312';
    t2(g5, 480, 470, '非公式の解説（著者によるものではありません）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });

    // Scene 1
    S.s1n2.setAttribute('opacity', seg(t, 0.8, 1.5));
    S.s1blk.setAttribute('opacity', seg(t, 1.8, 2.6));
    S.s1bot.setAttribute('opacity', seg(t, 3.0, 3.8));
    S.p1.setAttribute('opacity', seg(t, 1.4, 2.2));

    // Scene 2
    S.b2.forEach(function (b) { b.g.setAttribute('opacity', seg(t, b.t0, b.t0 + 0.7)); });
    S.a2.setAttribute('opacity', seg(t, 9.6, 10.6));
    S.p2.setAttribute('opacity', seg(t, 10.2, 11.2));

    // Scene 3
    S.c3.forEach(function (c) { c.g.setAttribute('opacity', seg(t, c.t0, c.t0 + 0.8)); });
    S.p3.setAttribute('opacity', seg(t, 17.8, 18.8));

    // Scene 4
    S.r4.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.7)); });
    S.p4.setAttribute('opacity', seg(t, 27.0, 28.0));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29 });
})();
