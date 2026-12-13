// ---- shared helpers for the reciprocal-rec explainer teasers (Japanese-only pages) ----
window.TZ = (function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  function T(g, x, y, s, attrs) { return H.t2(g, x, y, s, '', attrs || {}); }
  // explanation column: title + lines [[text, size?, fill?, weight?], ...]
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
  // paired horizontal bars (orange vs blue) on a common linear axis
  // o: {x0, x1, v0, v1, y0, rowH, rows:[{label, a, b, la, lb}], t0, dt, ticks:[..], fmt}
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
  // title card: o = {cards:[[label, value]...], venue, title:[l1,l2], sub, authors:[..lines], url}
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
  // a small binary tree drawn from a nested spec: {l:'B', y:[..], n:[..]} or {leaf:'1'}
  // returns {g, nodes:[{el, depth}], edges:[...]} ; dx halves per level
  function tree(g, spec, x, y, dx, dy, color) {
    var out = { nodes: [], edges: [] };
    (function rec(s, x, y, dx, d) {
      if (s.leaf != null) {
        var r = el('rect', { x: x - 20, y: y - 16, width: 40, height: 32, rx: 6, fill: '#fff', stroke: color, 'stroke-width': 1.8 }, g);
        var tx = el('text', { x: x, y: y + 6, 'font-size': 16, 'text-anchor': 'middle', fill: C.ink }, g); tx.textContent = s.leaf;
        out.nodes.push({ el: r, tx: tx, d: d, leaf: true });
        return;
      }
      [[s.yes, -1, '1'], [s.no, 1, '0']].forEach(function (c) {
        var e = el('line', { x1: x, y1: y + 18, x2: x + c[1] * dx, y2: y + dy - 18, stroke: color, 'stroke-width': 1.8 }, g);
        var lb = el('text', { x: x + c[1] * dx / 2 + c[1] * 10, y: y + dy / 2 + 4, 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' }, g); lb.textContent = c[2];
        out.edges.push({ el: e, lb: lb, d: d });
        rec(c[0], x + c[1] * dx, y + dy, dx / 2, d + 1);
      });
      var ci = el('circle', { cx: x, cy: y, r: 20, fill: color }, g);
      var tx = el('text', { x: x, y: y + 6, 'font-size': 17, 'font-weight': 650, 'text-anchor': 'middle', fill: '#fff' }, g); tx.textContent = s.l;
      out.nodes.push({ el: ci, tx: tx, d: d });
    })(spec, x, y, dx, 0);
    return out;
  }
  return { T: T, panel: panel, pairs: pairs, renderBars: renderBars, title: title, note: note, fades: fades, tree: tree };
})();
// =====================================================================
// teaser-scenes.js — Shani, Brafman, Heckerman, An MDP-Based Recommender System (UAI 2002).
// Unofficial explainer.
// Scene 1 follows the camera / VCR / game-console example in the introduction of the paper.
// Scenes 2-3 are schematics with explainer-chosen numbers (labelled 模式図). Scene 4 shows values the explainer
// read off the bar charts in Figures 1-2 of the paper (arXiv 1301.0600), labelled as approximate.
// Colours: orange = static prediction (recommend what is most likely next); blue = MDP (long-term expected value).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, el = H.el, seg = H.seg;
  var T = TZ.T;

  var CAPTIONS = [
    { ja: '<span class="A">買われる確率だけ</span>で選ぶとビデオデッキ。<span class="B">その後の購入まで</span>見るとビデオカメラやゲーム機が良いかもしれない。', en: '' },
    { ja: '直近 k 品の並びを状態とするマルコフ連鎖で、次に選ぶ品を予測する。スキップ・似た状態のまとめ・混合で改良する。', en: '' },
    { ja: '推薦された品は選ばれる確率が α 倍に上がり、ほかの品は β 倍に下がる。こうして予測モデルから <span class="B">MDP</span> を初期化する。', en: '' },
    { ja: '書店の購入と閲覧のデータで、順序を考えるマルコフ連鎖が Microsoft の Predictor より正確に次の品を当てた。', en: '' },
    { ja: '推薦を逐次の意思決定とみなし、長期の効果を MDP で考えた早い研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function box(g, x, y, w, h, label, stroke, fill) {
    el('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: fill || '#fff', stroke: stroke || C.ink, 'stroke-width': 1.6 }, g);
    T(g, x + w / 2, y + h / 2 + 6, label, { 'font-size': 15, 'text-anchor': 'middle', fill: C.ink });
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== scene 1: camera vs VCR vs console =====
    var g1 = S.g[0];
    T(g1, 70, 70, '推薦の候補と、推薦が受け入れられる確率', { 'font-size': 15, fill: C.muted });
    var items = [['ビデオカメラ', '0.5', 0.5, '付属品'], ['ビデオデッキ', '0.6', 0.6, null], ['ゲーム機', 'より低い', 0.3, 'ソフト']];
    S.it1 = items.map(function (it, i) {
      var y = 100 + i * 120, gg = el('g', {}, g1);
      box(gg, 70, y, 150, 50, it[0]);
      el('rect', { x: 240, y: y + 14, width: 160, height: 22, rx: 4, fill: C.panel }, gg);
      var bar = el('rect', { x: 240, y: y + 14, width: 0, height: 22, rx: 4, fill: C.a }, gg);
      T(gg, 410, y + 31, it[1], { 'font-size': 15, fill: C.a, 'font-weight': 600 });
      var fol = el('g', {}, g1);
      if (it[3]) {
        el('line', { x1: 145, y1: y + 52, x2: 145, y2: y + 92, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, fol);
        T(fol, 160, y + 84, 'その後に' + it[3] + 'も売れそう', { 'font-size': 14, fill: C.b, 'font-weight': 600 });
      }
      return { g: gg, bar: bar, w: 160 * it[2], fol: fol, t0: 0.8 + i * 0.6 };
    });
    S.p1 = TZ.panel(g1, PX, 130, '確率だけで選ぶ', C.a, [['→ ビデオデッキ', 16], null]);
    S.p1b = TZ.panel(g1, PX, 250, '長期の期待値で選ぶ', C.b, [['→ ビデオカメラや', 16], ['　 ゲーム機もありうる', 16]]);
    TZ.note(g1, '論文の序論の例（ゲーム機の確率は示されていない）');

    // ===== scene 2: Markov chain over the last k items =====
    var g2 = S.g[1];
    T(g2, 70, 80, 'ある利用者の購入の並び（k = 3）', { 'font-size': 15, fill: C.muted });
    var seq = ['本A', '本B', '本C', '本D', '本E'];
    seq.forEach(function (s, i) { box(g2, 70 + i * 92, 110, 76, 50, s); });
    S.win2 = el('rect', { x: 62, y: 102, width: 268, height: 66, rx: 10, fill: 'none', stroke: C.ink, 'stroke-width': 3 }, g2);
    S.lab2 = T(g2, 70, 205, '状態 ⟨直近の 3 品⟩ → 次の品の確率 tr_MC', { 'font-size': 16, fill: C.ink, 'font-weight': 600 });
    S.imp2 = [
      ['スキップ', '本A → 本C のような、間を飛ばした遷移にも小さな回数を足す'],
      ['似た状態のまとめ', '⟨w, y, z⟩ と ⟨x, y, z⟩ のように重なる状態の遷移を借りる'],
      ['混合', '直近 1 品・2 品・3 品を見るモデルを等しい重みで混ぜる']
    ].map(function (r, i) {
      var gg = el('g', {}, g2), y = 270 + i * 70;
      el('rect', { x: 70, y: y - 26, width: 820, height: 54, rx: 8, fill: C.panel }, gg);
      T(gg, 90, y + 6, r[0], { 'font-size': 16, 'font-weight': 650, fill: C.ink });
      T(gg, 260, y + 6, r[1], { 'font-size': 15, fill: C.ink });
      return { g: gg, t0: 11.4 + i * 0.9 };
    });
    TZ.note(g2, '模式図（品の名前は解説者の例）');

    // ===== scene 3: MDP transitions =====
    var g3 = S.g[2];
    T(g3, 70, 80, '状態 ⟨x1, x2, x3⟩ で品 x′ を推薦したときの、次に選ぶ品の確率', { 'font-size': 15, fill: C.muted });
    var mc = [0.3, 0.4, 0.3], alpha = 1.5, beta = (1 - alpha * mc[0]) / (1 - mc[0]);
    var names = ['x′（推薦）', 'x″', 'x‴'];
    S.bars3 = mc.map(function (p, i) {
      var y = 130 + i * 90;
      T(g3, 70, y + 30, names[i], { 'font-size': 16, fill: i === 0 ? C.b : C.ink, 'font-weight': i === 0 ? 650 : 400 });
      el('rect', { x: 190, y: y + 8, width: 320 * p, height: 16, fill: C.gray }, g3);
      var nb = el('rect', { x: 190, y: y + 28, width: 320 * p, height: 16, fill: i === 0 ? C.b : C.a }, g3);
      var q = i === 0 ? alpha * p : beta * p;
      var l0 = el('text', { x: 190 + 320 * p + 8, y: y + 21, 'font-size': 13, fill: C.muted }, g3); l0.textContent = '推薦なし ' + p.toFixed(2);
      var l1 = el('text', { x: 190 + 320 * q + 8, y: y + 42, 'font-size': 14, 'font-weight': 600, fill: i === 0 ? C.b : C.a }, g3);
      l1.textContent = (i === 0 ? '×α → ' : '×β → ') + q.toFixed(2);
      return { nb: nb, l1: l1, w0: 320 * p, w1: 320 * q };
    });
    S.p3 = TZ.panel(g3, PX, 130, 'MDP の遷移の初期値', C.b, [['推薦した品は α 倍（α > 1）', 15], ['ほかの品は β 倍（β < 1）', 15], ['β は和が 1 になるように', 15], ['状態と推薦ごとに決める', 15], null, ['方策反復で解き、', 15, C.muted], ['運用しながら更新する', 15, C.muted]]);
    TZ.note(g3, '模式図（α = 1.5 と確率は解説者が置いた例）');

    // ===== scene 4: approximate readings of Figures 1-2 =====
    var g4 = S.g[3];
    T(g4, 70, 64, '次の品の予測の Exponential Decay Score（高いほど良い）', { 'font-size': 16, 'font-weight': 600, fill: C.ink });
    var data = [['購入のデータ（図 1）', [['MC 12 SK SM', 41], ['Predictor 2', 39], ['Predictor NS', 34]]], ['閲覧のデータ（図 2）', [['MC 1234 SK SM', 49], ['Predictor 5', 47.5], ['Predictor NS', 38]]]];
    var X0 = 330, X1 = 800, VM = 60;
    el('line', { x1: X0, x2: X0, y1: 90, y2: 450, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    S.bars4 = [];
    data.forEach(function (d, i) {
      var y0 = 96 + i * 180;
      T(g4, 70, y0 + 20, d[0], { 'font-size': 16, 'font-weight': 600, fill: C.ink });
      d[1].forEach(function (r, k) {
        var y = y0 + 34 + k * 40, col = k === 0 ? C.b : C.a;
        T(g4, X0 - 10, y + 20, r[0], { 'font-size': 14, fill: col, 'text-anchor': 'end' });
        var w = (X1 - X0) * r[1] / VM;
        var rect = el('rect', { x: X0, y: y + 4, width: 0, height: 24, fill: col, 'fill-opacity': k === 2 ? 0.55 : 1 }, g4);
        var lab = el('text', { x: X0 + w + 6, y: y + 22, 'font-size': 14, 'font-weight': 600, fill: col }, g4);
        lab.textContent = '約 ' + r[1];
        S.bars4.push({ rect: rect, lab: lab, w: w, t0: 24.6 + i * 1.2 + k * 0.3 });
      });
    });
    TZ.note(g4, '論文の図 1・2 の棒を解説者が目盛りから読んだ概数');

    // ===== scene 5 =====
    TZ.title(S.g[4], {
      cards: [['推薦の見方', '予測 → 逐次の意思決定'], ['MDP の初期化', 'n-gram 型のマルコフ連鎖']],
      venue: 'UAI 2002', title: ['An MDP-Based Recommender System'], tsize: 32,
      sub: 'マルコフ決定過程にもとづく推薦システム', authors: ['Guy Shani, Ronen I. Brafman, David Heckerman'], url: 'arxiv.org/abs/1301.0600'
    });
    return S;
  }

  function render(S, t) {
    TZ.fades(S.g, BOUNDS, t);
    S.it1.forEach(function (r) {
      r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.4));
      r.bar.setAttribute('width', r.w * seg(t, r.t0 + 0.2, r.t0 + 1.0));
      r.fol.setAttribute('opacity', seg(t, 4.6, 5.4));
    });
    S.p1.setAttribute('opacity', seg(t, 3.0, 3.6));
    S.p1b.setAttribute('opacity', seg(t, 5.0, 5.8));
    var k = Math.min(2, Math.floor(H.clamp((t - 9) / 5) * 3));
    S.win2.setAttribute('x', 62 + k * 92);
    S.lab2.setAttribute('opacity', seg(t, 9.0, 9.6));
    S.imp2.forEach(function (r) { r.g.setAttribute('opacity', seg(t, r.t0, r.t0 + 0.5)); });
    S.bars3.forEach(function (b) {
      var v = seg(t, 18.0, 19.4);
      b.nb.setAttribute('width', b.w0 + (b.w1 - b.w0) * v);
      b.l1.setAttribute('opacity', seg(t, 19.2, 19.8));
    });
    S.p3.setAttribute('opacity', seg(t, 20.0, 20.8));
    S.bars4.forEach(function (b) {
      b.rect.setAttribute('width', b.w * H.ease(seg(t, b.t0, b.t0 + 0.7)));
      b.lab.setAttribute('opacity', seg(t, b.t0 + 0.5, b.t0 + 0.9));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 30 });
})();
