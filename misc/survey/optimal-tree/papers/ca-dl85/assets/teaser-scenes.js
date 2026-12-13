// =====================================================================
// teaser-scenes.js — H. S. Kiossou, S. Nijssen, P. Schaus,
// A Generic Complete Anytime Beam Search for Optimal Decision Tree
// (arXiv:2508.06064, 2025), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: DL8.5's depth-first search stays in the leftmost branches (模式図, Fig. 1 text).
// Scene 2: CA-DL8.5 restarts with a strict rule and relaxes it each iteration (模式図, Algorithm 2).
// Scene 3: Four rules: Purity, Gain, Discrepancy, Top-k (Table 1).
// Scene 4: Average primal integral at 300 s, depths 6 and 7 (Tables 2-3).
// Scene 5: Takeaways (solved instances at depth 5, Fig. 3 text) + title card.
// Colours: orange = DL8.5's unbalanced depth-first search; blue = CA-DL8.5.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: 'DL8.5 は深さ優先で探索するので、<span class="A">途中で止めると左端の枝ばかり調べた偏った木</span>になる。', en: '' },
    { ja: 'CA-DL8.5 は<span class="B">厳しい規則で探索を始め、やり直すたびに規則を緩める</span>。キャッシュは回をまたいで使う。', en: '' },
    { ja: '規則は差し替えられる。Purity・Gain・Discrepancy・Top-k を同じ枠組みで比べる。', en: '' },
    { ja: '300 秒の平均 primal integral は <span class="B">CA-Discrepancy が深さ 6 で 7.4、深さ 7 で 14.0</span> と最も小さい。', en: '' },
    { ja: '任意時間性を高めても完全性は保たれ、深さ 5 では DL8.5 より多くのデータで最適性を証明した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1: depth-first search stuck on the left (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 70, 'DL8.5 の深さ優先の探索（特徴量 a, b, c）', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    var nodes = [
      { x: 300, y: 130, l: '根' },
      { x: 170, y: 230, l: 'a' }, { x: 430, y: 230, l: 'ā' },
      { x: 100, y: 330, l: 'ab' }, { x: 240, y: 330, l: 'ab̄' }, { x: 370, y: 330, l: '' }, { x: 490, y: 330, l: '' },
      { x: 60, y: 430, l: 'abc' }, { x: 140, y: 430, l: 'abc̄' }
    ];
    var edges = [[0, 1, 1], [0, 2, 0], [1, 3, 1], [1, 4, 0], [2, 5, 0], [2, 6, 0], [3, 7, 1], [3, 8, 0]];
    S.s1e = edges.map(function (e) {
      var a = nodes[e[0]], b = nodes[e[1]];
      return { hot: e[2], line: el('line', { x1: a.x, y1: a.y + 18, x2: b.x, y2: b.y - 18, stroke: e[2] ? C.a : C.gray, 'stroke-width': e[2] ? 3.5 : 2, 'stroke-dasharray': e[2] ? 'none' : '7 6' }, g1) };
    });
    S.s1n = nodes.map(function (n, i) {
      var hot = [0, 1, 3, 7].indexOf(i) >= 0;
      var g = el('g', {}, g1);
      el('circle', { cx: n.x, cy: n.y, r: 20, fill: hot ? C.a : '#FFFFFF', stroke: hot ? C.a : C.gray, 'stroke-width': 2, 'stroke-dasharray': hot ? 'none' : '5 4' }, g);
      t2(g, n.x, n.y + 5, n.l, '', { 'font-size': 13.5, 'font-weight': 700, fill: hot ? '#FFFFFF' : C.muted, 'text-anchor': 'middle' });
      return { g: g, hot: hot };
    });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 150, '左端から調べ尽くす', '', { 'font-size': 20, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 192, 'abc とその変形を調べ終える', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 220, 'まで、ほかの組み合わせに', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 248, '移らない。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 300, 'ab c̄、a b̄、ā は終盤まで', '', { 'font-size': 16, fill: C.a });
    t2(p1, PX, 328, '手つかずのまま残る。', '', { 'font-size': 16, fill: C.a });
    t2(p1, PX, 380, '途中で止めると、貪欲法より', '', { 'font-size': 15.5, fill: C.muted });
    t2(p1, PX, 406, '悪い木が返ることもある。', '', { 'font-size': 15.5, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 Figure 1 の説明にもとづく）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: restart with relaxed rules (schematic) =====
    var g2 = S.g[1];
    t2(g2, 60, 70, '規則を緩めながら探索をやり直す（CABS の考え方）', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    S.s2it = [];
    var widths = [110, 260, 430];
    var labels = ['1 回目：厳しい規則', '2 回目：規則を緩める', '3 回目：さらに緩める'];
    var notes = ['すぐに最初の木（上界）', '上界で枝刈りしつつ広げる', '最後は全体を調べて最適'];
    for (var i = 0; i < 3; i++) {
      var y = 110 + i * 125;
      var g = el('g', {}, g2);
      t2(g, 60, y + 22, labels[i], '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
      el('rect', { x: 60, y: y + 36, width: 500, height: 38, rx: 8, fill: '#F2F4F7' }, g);
      var bar = el('rect', { x: 60, y: y + 36, width: 0, height: 38, rx: 8, fill: i === 2 ? C.b : C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g);
      t2(g, 60, y + 98, notes[i], '', { 'font-size': 14, fill: C.muted });
      S.s2it.push({ g: g, bar: bar, w: widths[i] });
    }
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 150, 'DL8.5 の部品はそのまま', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 192, '分枝限定の上界と', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 220, 'トライのキャッシュを使い、', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 248, '外側のループを足すだけ。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 300, '調べ尽くした部分木には', '', { 'font-size': 16, fill: C.b });
    t2(p2, PX, 328, '印を付けて次の回で再利用。', '', { 'font-size': 16, fill: C.b });
    t2(g2, 940, 518, '模式図（論文 Algorithm 2 にもとづく）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: four rules =====
    var g3 = S.g[2];
    t2(g3, 60, 70, '差し替えられる 4 つの規則（論文 Table 1）', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    var cards = [
      { h: 'Purity', a: '枝の純度が下限以上なら', b: '展開しない', c: '下限を上げて緩める' },
      { h: 'Gain', a: '最大の情報利得との差を', b: '根から積み上げて制限', c: '差の上限を広げる' },
      { h: 'Discrepancy', a: '先頭から外れた選択の', b: '番号の合計を制限（LDS）', c: '逸脱の上限を増やす' },
      { h: 'Top-k / Top-k*', a: '各ノードで上位 k 個', b: 'だけ試す（k* は深さで半減）', c: 'k を増やす' }
    ];
    S.s3c = cards.map(function (c, i) {
      var x = 60 + (i % 2) * 430, y = 100 + Math.floor(i / 2) * 190;
      var g = el('g', {}, g3);
      var hl = c.h === 'Discrepancy';
      el('rect', { x: x, y: y, width: 400, height: 166, rx: 14, fill: hl ? C.bsoft : '#FFFFFF', stroke: hl ? C.b : C.gray, 'stroke-width': hl ? 2.2 : 1.6 }, g);
      t2(g, x + 24, y + 40, c.h, '', { 'font-size': 20, 'font-weight': 700, fill: C.b });
      t2(g, x + 24, y + 80, c.a, '', { 'font-size': 15.5, fill: C.ink });
      t2(g, x + 24, y + 106, c.b, '', { 'font-size': 15.5, fill: C.ink });
      t2(g, x + 24, y + 144, '緩め方：' + c.c, '', { 'font-size': 14, fill: C.muted });
      return g;
    });
    t2(g3, 940, 518, 'Discrepancy は LDS-DL8.5、Top-k は Top-k-DL8.5 に当たる', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: primal integral at 300 s =====
    var g4 = S.g[3];
    t2(g4, 60, 70, '平均 primal integral（300 秒、小さいほど良い）', '', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    var rows = [
      { l: 'DL8.5', d6: 28.8, d7: 39.5, c: C.a },
      { l: 'Blossom', d6: 8.5, d7: 17.2, c: '#94A3B8' },
      { l: 'CA-Top-k*（luby）', d6: 7.7, d7: 22.3, c: C.bsoft },
      { l: 'CA-Discrepancy（mono）', d6: 7.4, d7: 14.0, c: C.b }
    ];
    var SC = 7; // px per unit
    t2(g4, 250, 112, '深さ 6', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    t2(g4, 600, 112, '深さ 7', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    S.s4 = rows.map(function (r, i) {
      var y = 140 + i * 80;
      t2(g4, 236, y + 28, r.l, '', { 'font-size': 14.5, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      var b6 = el('rect', { x: 250, y: y + 8, width: 0, height: 30, rx: 5, fill: r.c, stroke: r.c === C.bsoft ? C.b : 'none' }, g4);
      var t6 = t2(g4, 258 + r.d6 * SC, y + 29, r.d6.toFixed(1), '', { 'font-size': 15, 'font-weight': 700, fill: r.c === C.a ? C.a : C.b });
      var b7 = el('rect', { x: 600, y: y + 8, width: 0, height: 30, rx: 5, fill: r.c, stroke: r.c === C.bsoft ? C.b : 'none' }, g4);
      var t7 = t2(g4, 608 + r.d7 * SC * 0.75, y + 29, r.d7.toFixed(1), '', { 'font-size': 15, 'font-weight': 700, fill: r.c === C.a ? C.a : C.b });
      return { b6: b6, b7: b7, t6: t6, t7: t7, w6: r.d6 * SC, w7: r.d7 * SC * 0.75 };
    });
    S.s4note = t2(g4, 60, 480, '15 秒の短い予算では Blossom（深さ 6 で 27.1）が最も小さく、時間が延びると CA-DL8.5 が追い抜く。', '', { 'font-size': 14.5, fill: C.muted });
    t2(g4, 940, 518, '論文 Table 2・3 から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaways + title card =====
    var g5 = S.g[4];
    var badges = [
      { k: '完全', d: '時間があれば最適な木に到達する' },
      { k: '任意時間', d: '早く良い木を返し、時間とともに改善' },
      { k: '汎用', d: '規則を差し替えて既存手法を再現' }
    ];
    S.s5b = badges.map(function (b, i) {
      var g = el('g', {}, g5);
      var x = 60 + i * 290;
      el('rect', { x: x, y: 70, width: 270, height: 110, rx: 14, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.6 }, g);
      t2(g, x + 135, 112, b.k, '', { 'font-size': 22, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
      t2(g, x + 135, 148, b.d, '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      return g;
    });
    S.s5mid = el('g', {}, g5);
    t2(S.s5mid, 480, 236, '深さ 5・300 秒で最適性を証明したデータ（25 本中）：CA-Top-k* 15、CA-Discrepancy 14、Blossom 13、DL8.5 11', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 280, width: 840, height: 190, rx: 16, fill: C.ink }, S.s5card);
    t2(S.s5card, 480, 336, 'A Generic Complete Anytime Beam Search', '', { 'font-size': 26, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s5card, 480, 372, 'for Optimal Decision Tree', '', { 'font-size': 26, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s5card, 480, 414, 'H. S. Kiossou, S. Nijssen, P. Schaus', '', { 'font-size': 16, fill: '#CBD5E1', 'text-anchor': 'middle' });
    t2(S.s5card, 480, 444, 'arXiv:2508.06064 · 2025', '', { 'font-size': 15, fill: '#94A3B8', 'text-anchor': 'middle' });
    return S;
  }

  function render(S, t) {
    var a = [0, 1, 2, 3, 4].map(function (i) {
      var s = BOUNDS[i], e = BOUNDS[i + 1];
      return seg(t, s, s + 0.5) * (1 - seg(t, e - 0.4, e));
    });
    a.forEach(function (v, i) {
      S.g[i].setAttribute('opacity', v.toFixed(3));
      S.g[i].style.display = v > 0.002 ? '' : 'none';
    });
    if (a[0] > 0.002) {
      var order = [0, 1, 3, 7];
      S.s1n.forEach(function (n, i) {
        var k = n.hot ? seg(t, 0.4 + order.indexOf(i) * 0.6, 0.9 + order.indexOf(i) * 0.6) : seg(t, 3.2, 3.9);
        n.g.setAttribute('opacity', k.toFixed(3));
      });
      S.s1e.forEach(function (e) { e.line.setAttribute('opacity', (e.hot ? seg(t, 0.6, 2.8) : seg(t, 3.2, 3.9)).toFixed(3)); });
      S.p1.setAttribute('opacity', seg(t, 2.0, 2.8).toFixed(3));
    }
    if (a[1] > 0.002) {
      S.s2it.forEach(function (it, i) {
        it.g.setAttribute('opacity', seg(t, 8.4 + i * 1.6, 8.9 + i * 1.6).toFixed(3));
        it.bar.setAttribute('width', (it.w * seg(t, 8.6 + i * 1.6, 9.8 + i * 1.6)).toFixed(1));
      });
      S.p2.setAttribute('opacity', seg(t, 10.0, 10.8).toFixed(3));
    }
    if (a[2] > 0.002) {
      S.s3c.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 16.4 + i * 0.8, 17.0 + i * 0.8).toFixed(3)); });
    }
    if (a[3] > 0.002) {
      S.s4.forEach(function (r, i) {
        var k = seg(t, 24.4 + i * 0.7, 25.4 + i * 0.7);
        r.b6.setAttribute('width', (r.w6 * k).toFixed(1));
        r.b7.setAttribute('width', (r.w7 * k).toFixed(1));
        var o = seg(t, 25.0 + i * 0.7, 25.6 + i * 0.7).toFixed(3);
        r.t6.setAttribute('opacity', o); r.t7.setAttribute('opacity', o);
      });
      S.s4note.setAttribute('opacity', seg(t, 28.0, 28.8).toFixed(3));
    }
    if (a[4] > 0.002) {
      S.s5b.forEach(function (g, i) { g.setAttribute('opacity', seg(t, 33.4 + i * 0.5, 34.0 + i * 0.5).toFixed(3)); });
      S.s5mid.setAttribute('opacity', seg(t, 35.0, 35.6).toFixed(3));
      S.s5card.setAttribute('opacity', seg(t, 35.8, 36.6).toFixed(3));
    }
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
