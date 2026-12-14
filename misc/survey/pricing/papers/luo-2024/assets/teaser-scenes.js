// =====================================================================
// teaser-scenes.js — Luo, Sun & Liu, Distribution-Free Contextual Dynamic Pricing
// (Mathematics of Operations Research 2024; arXiv 2109.07340).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–4 are schematics (labelled 模式図); scene 4 states Lemma 3 / Proposition 2 / Theorem 1.
// Scene 5 is the title card with the 80% figure stated in Sec. 1 of the paper.
// Colours: orange = known / log-concave noise assumptions (RMLP, RMLP-2) and the perturbation term;
//          blue   = DIP (logistic-regression estimate, midpoint grid, M-LinUCB) and its regret.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '観測できない特徴量があると雑音は多峰の混合分布になり、<span class="A">対数凹の族を仮定する方法では regret が線形に増える</span>。', en: '' },
    { ja: '買う確率が 1/2 を超える境界は特徴量と価格の線形式なので、<span class="B">ロジスティック回帰で θ を推定</span>できる。F の知識はいらない。', en: '' },
    { ja: '価格を<span class="B">区間の中点 m<sub>j</sub> ＋ x<sup>⊤</sup>θ̂ に合わせ</span>、各中点の購買確率を UCB で学んで、価格 × UCB が最大の候補を選ぶ。', en: '' },
    { ja: 'これは摂動のある線形バンディットで、regret は Õ(√T) と<span class="A">摂動に比例する線形の項</span>の和。下界から線形の項は除けない。', en: '' },
    { ja: '全体の regret は Õ(T<sup>2/3</sup>) と推定誤差の項。自動車ローンのデータでは RMLP-2 より累積 regret を 80% 改善した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 640;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  var TH = '<tspan ' + MI + '>θ</tspan><tspan dx="-8" dy="-10" font-size="11">^</tspan><tspan dy="10" dx="1">\u200b</tspan>';
  function npdf(x, mu, s) { return Math.exp(-0.5 * (x - mu) * (x - mu) / (s * s)) / s; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== scene 1: multimodal noise vs log-concave assumption =====
    var g1 = S.g[0];
    var ox = 90, oy = 400, w = 470, hh = 240;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox + w, oy + 26, '雑音 ' + m('z'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, ox, 130, '雑音の密度', { 'font-size': 14, fill: C.muted });
    var dMix = '', dLog = '';
    for (var i = 0; i <= 80; i++) {
      var u = -10 + 20 * i / 80;
      var f1 = 0.5 * npdf(u, -4, 1.6) + 0.5 * npdf(u, 4, 1.6);
      var f2 = npdf(u, 0, 4.4);
      var x = ox + (u + 10) / 20 * w;
      dMix += (i ? 'L' : 'M') + x.toFixed(1) + ',' + (oy - f1 * 0.62 * hh).toFixed(1);
      dLog += (i ? 'L' : 'M') + x.toFixed(1) + ',' + (oy - f2 * 0.62 * hh * 1.2).toFixed(1);
    }
    S.c1Mix = el('path', { d: dMix, fill: 'none', stroke: C.ink, 'stroke-width': 3, 'stroke-dasharray': 900, 'stroke-dashoffset': 900 }, g1);
    S.c1Log = el('path', { d: dLog, fill: 'none', stroke: C.a, 'stroke-width': 2.6, 'stroke-dasharray': '8 5' }, g1);
    var lab1 = at(3.2, el('g', {}, g1));
    T(lab1, 210, 165, '実際の雑音（多峰）', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(lab1, 330, 300, '仮定した族', { 'font-size': 14.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    var p1 = at(1.2, el('g', {}, g1));
    T(p1, PX, 150, '評価額 ' + m('v') + ' = ' + m('x') + '<tspan dy="-6" font-size="11">⊤</tspan><tspan dy="6">' + m('θ') + ' + ' + m('z') + '</tspan>', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(p1, PX, 184, '見えるのは買ったかどうかだけ', { 'font-size': 15, fill: C.muted });
    T(p1, PX, 236, 'RMLP：' + m('F') + ' は既知', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    T(p1, PX, 266, 'RMLP-2：対数凹の族', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    T(p1, PX, 316, '分布を誤指定すると', { 'font-size': 15, fill: C.ink });
    T(p1, PX, 342, 'regret が線形に増える（4 節）', { 'font-size': 15, fill: C.ink });
    T(g1, 940, 520, '模式図（自動車ローンの州別の推定でも多峰、論文の図 1）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: logistic regression boundary =====
    var g2 = S.g[1];
    var ox2 = 90, oy2 = 430, w2 = 470, h2 = 300;
    el('line', { x1: ox2, y1: oy2, x2: ox2 + w2, y2: oy2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox2, y1: oy2, x2: ox2, y2: oy2 - h2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox2 + w2, oy2 + 26, m('x') + '<tspan dy="-6" font-size="11">⊤</tspan><tspan dy="6">' + m('θ') + '</tspan>', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox2 + 8, oy2 - h2 + 4, '価格 ' + m('p'), { 'font-size': 15, fill: C.muted });
    var rng = H.rng(11);
    S.pts2 = [];
    for (var k = 0; k < 60; k++) {
      var a = rng(), b = rng();
      var px = ox2 + 15 + a * (w2 - 30), py = oy2 - 15 - b * (h2 - 30);
      var margin = (a * 0.9 + 0.05) - b;  // boundary p = x'theta + c
      var buy = rng() < 1 / (1 + Math.exp(-8 * margin));
      S.pts2.push(el('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 5, fill: buy ? C.b : '#FFFFFF', stroke: C.b, 'stroke-width': 1.5 }, g2));
    }
    S.bnd = el('line', { x1: ox2 + 15, y1: oy2 - 15 - 0.05 * (h2 - 30), x2: ox2 + w2 - 15, y2: oy2 - 15 - 0.95 * (h2 - 30), stroke: C.b, 'stroke-width': 3.4, 'stroke-dasharray': 600, 'stroke-dashoffset': 600 }, g2);
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '算法 A：分類として推定', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    T(p2, PX, 190, 'P(買う) ＞ 1/2 ⇔', { 'font-size': 15.5, fill: C.ink });
    T(p2, PX, 218, m('F') + '<tspan dy="-6" font-size="11">−1</tspan><tspan dy="6">(1/2) + </tspan>' + m('x') + '<tspan dy="-6" font-size="11">⊤</tspan><tspan dy="6">' + m('θ') + ' − ' + m('p') + ' ＞ 0</tspan>', { 'font-size': 16, fill: C.ink });
    T(p2, PX, 268, '境界は線形なので', { 'font-size': 15.5, fill: C.ink });
    T(p2, PX, 294, 'ロジスティック回帰の係数から', { 'font-size': 15.5, fill: C.ink });
    T(p2, PX, 326, m('θ') + ' ≈ −β / ' + m('b') + '（ℓ1 球に射影）', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(g2, 940, 520, '模式図（点は説明のための例。● 買った ○ 買わなかった）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: midpoint grid + UCB =====
    var g3 = S.g[2];
    var ox3 = 80, oy3 = 420, w3 = 490, h3 = 290;
    el('line', { x1: ox3, y1: oy3, x2: ox3 + w3, y2: oy3, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: ox3, y1: oy3, x2: ox3, y2: oy3 - h3, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ox3 + w3, oy3 + 26, m('p') + ' − ' + m('x') + '<tspan dy="-6" font-size="11">⊤</tspan><tspan dy="6">' + TH + '（中点 ' + m('m') + '<tspan dy="4" font-size="11">j</tspan><tspan dy="-4">）</tspan></tspan>', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, ox3 + 8, oy3 - h3 + 4, '購買確率 1 − ' + m('F'), { 'font-size': 14, fill: C.muted });
    var dTrue = '';
    for (var q = 0; q <= 60; q++) {
      var uu = q / 60;
      var v = 1 / (1 + Math.exp(9 * (uu - 0.5)));
      dTrue += (q ? 'L' : 'M') + (ox3 + uu * w3).toFixed(1) + ',' + (oy3 - v * (h3 - 20)).toFixed(1);
    }
    el('path', { d: dTrue, fill: 'none', stroke: C.gray, 'stroke-width': 2.4, 'stroke-dasharray': '6 5' }, g3);
    var J = 8; S.bars = [];
    for (var j = 0; j < J; j++) {
      var uj = (j + 0.5) / J;
      var vj = 1 / (1 + Math.exp(9 * (uj - 0.5)));
      var xj = ox3 + uj * w3;
      var est = oy3 - vj * (h3 - 20);
      var cr = 60 / Math.sqrt(1 + 2 * ((j * 5) % 7));
      var gB = at(16.6 + 0.3 * j, el('g', {}, g3));
      el('line', { x1: xj, y1: est, x2: xj, y2: Math.max(oy3 - h3 + 6, est - cr), stroke: C.b, 'stroke-width': 2.4 }, gB);
      el('circle', { cx: xj, cy: est, r: 5.5, fill: C.a }, gB);
      el('polygon', { points: (xj - 6) + ',' + (Math.max(oy3 - h3 + 6, est - cr) - 2) + ' ' + (xj + 6) + ',' + (Math.max(oy3 - h3 + 6, est - cr) - 2) + ' ' + xj + ',' + (Math.max(oy3 - h3 + 6, est - cr) + 7), fill: C.b }, gB);
      S.bars.push({ x: xj });
    }
    S.pick = at(20.2, el('g', {}, g3));
    el('rect', { x: ox3 + 3.5 / J * w3 - 22, y: oy3 - h3 - 10, width: 44, height: h3 + 18, rx: 8, fill: 'none', stroke: C.b, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }, S.pick);
    T(S.pick, ox3 + 3.5 / J * w3, oy3 - h3 - 18, '選ぶ', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var p3 = at(17.2, el('g', {}, g3));
    T(p3, PX, 150, '算法 B：中点に合わせた価格', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    T(p3, PX, 190, '候補 ' + m('p') + ' = ' + m('m') + '<tspan dy="4" font-size="11">j</tspan><tspan dy="-4"> + </tspan>' + m('x') + '<tspan dy="-6" font-size="11">⊤</tspan><tspan dy="6">' + TH + '</tspan>', { 'font-size': 16.5, fill: C.ink });
    T(p3, PX, 222, 'どの顧客の観測も同じ中点の', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 248, '購買確率の推定に使える', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 300, '● 推定値　▼ UCB ＝ 推定値＋信頼半径', { 'font-size': 14.5, fill: C.muted });
    T(p3, PX, 340, '価格 × UCB が最大の候補', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(g3, 940, 520, '模式図（値は説明のための例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: PLB regret =====
    var g4 = S.g[3];
    el('rect', { x: 70, y: 110, width: 500, height: 96, rx: 12, fill: C.panel }, g4);
    T(g4, 320, 146, m('Z') + '<tspan dy="4" font-size="11">t</tspan><tspan dy="-4"> = ⟨</tspan>' + m('ξ') + '<tspan dy="4" font-size="11">t</tspan><tspan dy="-4">, </tspan>' + m('A') + '<tspan dy="4" font-size="11">t</tspan><tspan dy="-4">⟩ + </tspan>' + m('η') + '<tspan dy="4" font-size="11">t</tspan>', { 'font-size': 20, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g4, 320, 184, '‖' + m('ξ') + '<tspan dy="4" font-size="11">t</tspan><tspan dy="-4"> − </tspan>' + m('ξ') + '*‖<tspan dy="4" font-size="11">∞</tspan><tspan dy="-4"> ≤ </tspan>' + m('L') + '‖' + TH + ' − ' + m('θ') + '‖<tspan dy="4" font-size="11">1</tspan><tspan dy="-4">（Lemma 1）</tspan>', { 'font-size': 15.5, fill: C.a, 'text-anchor': 'middle' });
    var bx = 90, by = 450, bw = 450, bh = 200;
    el('line', { x1: bx, y1: by, x2: bx + bw, y2: by, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: bx, y1: by, x2: bx, y2: by - bh - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, bx + bw, by + 24, 'エピソードの長さ ' + m('T') + '<tspan dy="4" font-size="11">0</tspan>', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, bx + 8, by - bh - 2, 'regret', { 'font-size': 14, fill: C.muted });
    var dS = '', dL = '';
    for (var r = 0; r <= 50; r++) {
      var z = r / 50;
      dS += (r ? 'L' : 'M') + (bx + z * bw).toFixed(1) + ',' + (by - Math.sqrt(z) * 80).toFixed(1);
      dL += (r ? 'L' : 'M') + (bx + z * bw).toFixed(1) + ',' + (by - Math.sqrt(z) * 80 - z * 110).toFixed(1);
    }
    S.c4S = el('path', { d: dS, fill: 'none', stroke: C.b, 'stroke-width': 2.6, 'stroke-dasharray': '7 5' }, g4);
    S.c4L = el('path', { d: dL, fill: 'none', stroke: C.a, 'stroke-width': 3.2, 'stroke-dasharray': 600, 'stroke-dashoffset': 600 }, g4);
    var lab4 = at(27.0, el('g', {}, g4));
    T(lab4, bx + bw - 4, by - 200, '摂動あり：＋ ' + m('C') + '<tspan dy="4" font-size="11">p</tspan><tspan dy="-4">' + m('T') + '</tspan><tspan dy="4" font-size="11">0</tspan>', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    T(lab4, bx + bw - 4, by - 92, '摂動なし：√' + m('T') + '<tspan dy="4" font-size="11">0</tspan>', { 'font-size': 14, fill: C.b, 'text-anchor': 'end' });
    var p4 = at(24.8, el('g', {}, g4));
    T(p4, PX, 150, '摂動のある線形バンディット', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    T(p4, PX, 192, 'M-LinUCB（Lemma 3）', { 'font-size': 15.5, fill: C.b, 'font-weight': 650 });
    T(p4, PX, 222, 'Õ(√' + m('T') + '<tspan dy="4" font-size="11">0</tspan><tspan dy="-4"> + </tspan>' + m('C') + '<tspan dy="4" font-size="11">p</tspan><tspan dy="-4">' + m('T') + '</tspan><tspan dy="4" font-size="11">0</tspan><tspan dy="-4">)</tspan>', { 'font-size': 18, fill: C.ink });
    T(p4, PX, 272, '下界（Proposition 2）', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    T(p4, PX, 302, 'Ω(' + m('C') + '<tspan dy="4" font-size="11">p</tspan><tspan dy="-4">' + m('T') + '</tspan><tspan dy="4" font-size="11">0</tspan><tspan dy="-4">)：線形の項は除けない</tspan>', { 'font-size': 15.5, fill: C.ink });
    T(p4, PX, 352, '摂動は θ の推定誤差に比例', { 'font-size': 15, fill: C.muted });
    T(g4, 940, 520, '模式図（曲線は式の形を示す例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    el('rect', { x: 80, y: 38, width: 385, height: 76, rx: 12, fill: C.bsoft }, g5);
    T(g5, 272, 66, 'DIP の期待 regret（Theorem 1）', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(g5, 272, 98, 'Õ(' + m('T') + '<tspan dy="-7" font-size="12">2/3</tspan><tspan dy="7">) ＋ 推定誤差の項</tspan>', { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('rect', { x: 495, y: 38, width: 385, height: 76, rx: 12, fill: C.panel }, g5);
    T(g5, 687, 66, '自動車ローンのデータ（1 節・5 節）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 687, 98, 'RMLP-2 より累積 regret 80% 改善', { 'font-size': 18, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 174, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'MATH. OPER. RES. 2024 · ARXIV 2109.07340';
    el('text', { x: 480, y: 232, 'font-size': 34, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Distribution-Free Contextual Dynamic Pricing';
    T(g5, 480, 280, '評価額の雑音の分布を仮定しない、特徴量つきの動的価格', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 330, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Yiyun Luo · Will Wei Sun · Yufeng Liu';
    el('text', { x: 480, y: 376, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'doi.org/10.1287/moor.2023.1369 · arxiv.org/abs/2109.07340';
    T(g5, 480, 440, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.6)); });

    S.c1Mix.setAttribute('stroke-dashoffset', 900 * (1 - seg(t, 1.0, 3.0)));
    S.c1Log.setAttribute('opacity', seg(t, 2.6, 3.4));

    var n = Math.floor(S.pts2.length * seg(t, 8.4, 10.4));
    S.pts2.forEach(function (c, i) { c.setAttribute('opacity', i < n ? 1 : 0); });
    S.bnd.setAttribute('stroke-dashoffset', 600 * (1 - seg(t, 10.6, 12.2)));

    S.c4S.setAttribute('opacity', seg(t, 25.0, 25.8));
    S.c4L.setAttribute('stroke-dashoffset', 600 * (1 - seg(t, 25.6, 27.4)));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29.5 });
})();
