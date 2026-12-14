// =====================================================================
// teaser-scenes.js — A. Kleinerman, A. Rosenfeld, F. Ricci, S. Kraus,
// Optimally Balancing Receiver and Recommended Users' Importance in Reciprocal Recommender Systems
// (RecSys 2018), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: A reciprocal success = a message plus a positive reply; RCF weights both sides equally (schematic).
// Scene 2: Bob vs Alice — the side that matters differs by user (Section 1 example, schematic).
// Scene 3: RWS = alpha CF + (1 - alpha) PR, alpha chosen per user from past successes (schematic).
// Scene 4: Online study with 398 users (Section 4.3): VPrecision, MRecall, RPrecision, popularity.
// Scene 5: Takeaway badges + title card.
// Colours: orange = RCF (equal weights, baseline); blue = RWS (per-user weight).
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg, mix = H.mix;

  var CAPTIONS = [
    { ja: '相互推薦は、薦めた相手にメッセージを送り、<span class="A">相手から好意的な返信が来て初めて成功</span>する。', en: '' },
    { ja: '誰にでも送る人には返信の見込みを、慎重な人には本人の関心を重く見たい。<span class="A">同じ重さで扱う方法</span>ではこの違いを出せない。', en: '' },
    { ja: 'RWS は<span class="B">本人の関心と返信の確率を、利用者ごとに学んだ重み α で足す</span>。', en: '' },
    { ja: '398 人のオンライン実験で、<span class="B">成功の割合は 0.01 から 0.06 に上がった</span>が、推薦を開く割合は下がった。', en: '' },
    { ja: '両側の関心をどれだけ重く見るかを、利用者ごとに過去の成功から決めた。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var GRAY = '#94A3B8';

  function arrow(parent, x1, y1, x2, y2, col, w) {
    var g = el('g', {}, parent);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
    var bx = x2 - ux * 12, by = y2 - uy * 12;
    el('line', { x1: x1, y1: y1, x2: bx, y2: by, stroke: col, 'stroke-width': w }, g);
    var px = -uy * 6, py = ux * 6;
    el('polygon', { points: x2 + ',' + y2 + ' ' + (bx + px) + ',' + (by + py) + ' ' + (bx - px) + ',' + (by - py), fill: col }, g);
    return g;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 74, 'オンラインデートでの成功したやりとり', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 96, width: 540, height: 250, rx: 14, fill: '#F8F9FB', stroke: C.hair }, g1);
    el('circle', { cx: 160, cy: 220, r: 30, fill: C.ink }, g1);
    t2(g1, 160, 278, '推薦を受けた x', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.s1y = el('circle', { cx: 500, cy: 220, r: 30, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 2.4 }, g1);
    t2(g1, 500, 278, '推薦された y', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.s1m = el('g', {}, g1);
    arrow(S.s1m, 196, 200, 462, 200, C.ink, 2.6);
    t2(S.s1m, 330, 186, '① メッセージを送る', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    S.s1r = el('g', {}, g1);
    arrow(S.s1r, 462, 240, 196, 240, C.a, 2.6);
    t2(S.s1r, 330, 266, '② 好意的な返信', '', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.s1ok = el('g', {}, g1);
    el('rect', { x: 255, y: 296, width: 150, height: 36, rx: 18, fill: C.ink }, S.s1ok);
    t2(S.s1ok, 330, 320, '成功', '', { 'font-size': 16, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    S.s1box = el('g', {}, g1);
    el('rect', { x: 60, y: 372, width: 540, height: 104, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 2 }, S.s1box);
    t2(S.s1box, 84, 406, '従来の RCF（Xia ら 2015）', '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    t2(S.s1box, 84, 436, 'x → y と y → x の関心を推定し、', '', { 'font-size': 15, fill: C.ink });
    t2(S.s1box, 84, 462, '調和平均でまとめる（両側を同じ重さで扱う）', '', { 'font-size': 15, fill: C.ink });
    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '成功に要るもの', '', { 'font-size': 19, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 182, 'x が y に関心をもち、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 210, 'メッセージを送ること', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 258, 'y がそれに好意的に', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 286, '返信すること', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 340, 'どちらが欠けても', '', { 'font-size': 16, fill: C.muted });
    t2(p1, PX, 368, '推薦は失敗する', '', { 'font-size': 16, fill: C.muted });
    t2(g1, 940, 518, '模式図（論文 1・2 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 74, '重視すべき側は利用者によって違う', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    function person(parent, x, name, n, nrep, note1, note2) {
      el('rect', { x: x, y: 96, width: 400, height: 300, rx: 14, fill: '#F8F9FB', stroke: C.hair }, parent);
      t2(parent, x + 24, 128, name, '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
      el('circle', { cx: x + 70, cy: 250, r: 24, fill: C.ink }, parent);
      var lines = [];
      for (var k = 0; k < n; k++) {
        var yy = 250 + (k - (n - 1) / 2) * 34;
        var ln = el('line', { x1: x + 96, y1: 250, x2: x + 250, y2: yy, stroke: k < nrep ? C.ink : GRAY, 'stroke-width': k < nrep ? 2.2 : 1.4 }, parent);
        el('circle', { cx: x + 264, cy: yy, r: 12, fill: k < nrep ? C.ink : '#FFFFFF', stroke: k < nrep ? C.ink : GRAY, 'stroke-width': 1.6 }, parent);
        lines.push(ln);
      }
      var nt = el('g', {}, parent);
      t2(nt, x + 24, 362, note1, '', { 'font-size': 15, 'font-weight': 650, fill: C.b });
      t2(nt, x + 24, 386, note2, '', { 'font-size': 14, fill: C.muted });
      return nt;
    }
    S.s2bob = person(g2, 60, 'Bob：誰にでも送る、返信は少ない', 6, 1, '返信の確率 PR を重く見る', '返信してくれそうな相手を薦めたい');
    S.s2ali = person(g2, 500, 'Alice：慎重に選ぶ、返信は多い', 2, 2, '本人の関心 CF を重く見る', '本人が本当に好む相手を薦めたい');
    t2(g2, 80, 440, '黒：好意的な返信が来た相手　白：返信のない相手', '', { 'font-size': 14, fill: C.muted });
    S.s2box = el('g', {}, g2);
    el('rect', { x: 60, y: 456, width: 840, height: 42, rx: 10, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.6 }, S.s2box);
    t2(S.s2box, 480, 483, '両側を同じ重さで扱うと、2 人に同じ基準で相手を選んでしまう', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    t2(g2, 940, 518, '模式図（論文 1 節の例）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3 =====
    var g3 = S.g[2];
    t2(g3, 60, 74, 'RWS：2 つの得点を利用者ごとの重みで足す', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 96, width: 840, height: 78, rx: 14, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.8 }, g3);
    t2(g3, 480, 146, 'RWS(x, y) = α·CF(x → y) + (1 − α)·PR(y が返信)', '', { 'font-size': 22, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    // slider
    el('line', { x1: 120, y1: 232, x2: 520, y2: 232, stroke: C.hair, 'stroke-width': 6, 'stroke-linecap': 'round' }, g3);
    t2(g3, 120, 262, '0：返信の確率だけ', '', { 'font-size': 13.5, fill: C.muted });
    t2(g3, 520, 262, '1：本人の関心だけ', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    S.s3knob = el('circle', { cx: 480, cy: 232, r: 12, fill: C.b }, g3);
    S.s3val = t2(g3, 120, 212, '', '', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    // candidates: name, cf, pr, success
    S.s3c = [
      { n: 'A', cf: 0.9, pr: 0.15, s: false }, { n: 'B', cf: 0.8, pr: 0.1, s: false },
      { n: 'C', cf: 0.6, pr: 0.8, s: true }, { n: 'D', cf: 0.5, pr: 0.35, s: false }, { n: 'E', cf: 0.4, pr: 0.9, s: true }
    ];
    S.s3c.forEach(function (c) {
      c.g = el('g', {}, g3);
      el('rect', { x: 0, y: 0, width: 72, height: 44, rx: 8, fill: c.s ? C.ink : '#FFFFFF', stroke: c.s ? C.ink : GRAY, 'stroke-width': 1.6 }, c.g);
      t2(c.g, 36, 29, c.n, '', { 'font-size': 17, 'font-weight': 700, fill: c.s ? '#FFFFFF' : C.ink, 'text-anchor': 'middle' });
    });
    t2(g3, 120, 302, '過去に見た相手を RWS の順に並べる（黒は成功した相手）', '', { 'font-size': 14.5, fill: C.ink });
    S.s3sum = t2(g3, 120, 410, '', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 222, '重みの選び方', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 260, '成功した相手の順位の和が', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 286, '最小になる α を選ぶ', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 312, '（Brent 法、[0, 1] の上）', '', { 'font-size': 15, fill: C.muted });
    t2(p3, PX, 360, '履歴のない人には', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 386, '共通の α = 0.3978', '', { 'font-size': 15.5, fill: C.ink });
    t2(g3, 940, 518, '模式図（論文 3 節。相手と得点は架空の例）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: results =====
    var g4 = S.g[3];
    t2(g4, 60, 74, 'オンライン実験（398 人、上位 3 人を 3 日間）の結果', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    [['RCF', C.a, 60], ['RWS', C.b, 150]].forEach(function (L) {
      el('rect', { x: L[2], y: 92, width: 14, height: 14, rx: 2, fill: L[1] }, g4);
      t2(g4, L[2] + 20, 104, L[0], '', { 'font-size': 14.5, 'font-weight': 600, fill: C.ink });
    });
    var rows = [
      { m: '推薦を開いた割合', s: 'VPrecision', v: [0.57, 0.43], note: 'RCF が有意に高い' },
      { m: 'メッセージのうち推薦経由', s: 'MRecall', v: [0.42, 0.29], note: 'RCF が有意に高い' },
      { m: '送ったうち成功した割合', s: 'RPrecision', v: [0.01, 0.06], note: 'RWS が有意に高い' }
    ];
    var x0 = 300, W = 380;
    S.s4bars = [];
    rows.forEach(function (r, gi) {
      var y0 = 132 + gi * 92;
      t2(g4, x0 - 14, y0 + 22, r.m, '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'end' });
      t2(g4, x0 - 14, y0 + 44, r.s + '　' + r.note, '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
      r.v.forEach(function (v, k) {
        var col = k ? C.b : C.a, y = y0 + k * 28, w = v * W;
        var bar = el('rect', { x: x0, y: y, width: 0, height: 22, rx: 3, fill: col }, g4);
        var lbl = t2(g4, x0 + Math.max(w, 2) + 8, y + 17, v.toFixed(2), '', { 'font-size': 14.5, 'font-weight': 650, fill: col });
        S.s4bars.push({ bar: bar, lbl: lbl, w: w, gi: gi, k: k });
      });
    });
    S.s4note = el('g', {}, g4);
    t2(S.s4note, 60, 438, '推薦された相手が直近 30 日に受けたメッセージ：RCF 59.49 通、RWS 32.72 通（p < 0.01）', '', { 'font-size': 15, fill: C.ink });
    t2(S.s4note, 60, 466, '成功したやりとりの件数は RCF 1、RWS 8 と少ない', '', { 'font-size': 14.5, fill: C.muted });
    t2(g4, 940, 518, '論文 4.3 節・Table 2 から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 66, col: C.a, soft: '#FCEBDF', title: '両側を同じ重さで扱う必要はない', desc: '誰にでも送る人と慎重な人では、重視すべき側が違う。' },
      { y: 150, col: C.b, soft: '#E7EEFC', title: 'RWS：利用者ごとの重み α', desc: '本人の関心 CF と返信の確率 PR を足し、過去の成功が上位に来る α を選ぶ。' },
      { y: 234, col: C.b, soft: '#E7EEFC', title: '成功は増え、人気の集中は減った', desc: '成功の割合 0.01 から 0.06。代わりに推薦を開く割合は 0.57 から 0.43。' }
    ];
    S.s5b = badges.map(function (b) {
      var bg = el('g', {}, g5);
      el('rect', { x: 60, y: b.y, width: 840, height: 70, rx: 12, fill: b.soft, stroke: b.col, 'stroke-width': 1.5 }, bg);
      t2(bg, 82, b.y + 29, b.title, '', { 'font-size': 17, 'font-weight': 700, fill: b.col });
      t2(bg, 82, b.y + 54, b.desc, '', { 'font-size': 15, fill: C.ink });
      return bg;
    });
    S.s5card = el('g', {}, g5);
    el('rect', { x: 60, y: 330, width: 840, height: 164, rx: 14, fill: '#16202E' }, S.s5card);
    t2(S.s5card, 88, 364, 'RecSys 2018', '', { 'font-size': 14.5, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 398, 'Optimally Balancing Receiver and Recommended Users\'', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 424, 'Importance in Reciprocal Recommender Systems', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 454, 'Akiva Kleinerman, Ariel Rosenfeld, Francesco Ricci, Sarit Kraus', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 480, 'https://doi.org/10.1145/3240323.3240349', '', { 'font-size': 14, fill: '#94A3B8' });

    return S;
  }

  function render(S, t) {
    var a1 = seg(t, 0.0, 0.5) * (1 - seg(t, 7.6, 8.0));
    var a2 = seg(t, 8.0, 8.5) * (1 - seg(t, 15.6, 16.0));
    var a3 = seg(t, 16.0, 16.5) * (1 - seg(t, 23.6, 24.0));
    var a4 = seg(t, 24.0, 24.5) * (1 - seg(t, 32.6, 33.0));
    var a5 = seg(t, 33.0, 33.5) * (1 - seg(t, 39.6, 40.0));
    [a1, a2, a3, a4, a5].forEach(function (v, i) {
      S.g[i].setAttribute('opacity', v.toFixed(3));
      S.g[i].style.display = v > 0.002 ? '' : 'none';
    });

    if (a1 > 0.002) {
      S.s1m.setAttribute('opacity', seg(t, 0.8, 1.6).toFixed(3));
      S.s1r.setAttribute('opacity', seg(t, 2.4, 3.2).toFixed(3));
      S.s1y.setAttribute('fill', mix('#FFFFFF', C.a, seg(t, 2.4, 3.2) * 0.25));
      S.s1ok.setAttribute('opacity', seg(t, 3.4, 4.0).toFixed(3));
      S.p1.setAttribute('opacity', seg(t, 1.2, 2.0).toFixed(3));
      S.s1box.setAttribute('opacity', seg(t, 4.6, 5.4).toFixed(3));
    }

    if (a2 > 0.002) {
      S.s2bob.setAttribute('opacity', seg(t, 9.6, 10.4).toFixed(3));
      S.s2ali.setAttribute('opacity', seg(t, 10.6, 11.4).toFixed(3));
      S.s2box.setAttribute('opacity', seg(t, 12.2, 13.0).toFixed(3));
    }

    if (a3 > 0.002) {
      // alpha sweeps from 0.9 down to 0.2
      var al = 0.9 - 0.7 * seg(t, 17.8, 20.6);
      S.s3knob.setAttribute('cx', (120 + 400 * al).toFixed(1));
      S.s3val.querySelector('text').textContent = 'α = ' + al.toFixed(2);
      var sc = S.s3c.map(function (c, i) { return { c: c, v: al * c.cf + (1 - al) * c.pr, i: i }; });
      var order = sc.slice().sort(function (p, q) { return q.v - p.v || p.i - q.i; });
      var sum = 0;
      order.forEach(function (o, rank) {
        o.c.target = rank;
        if (o.c.s) sum += rank + 1;
      });
      S.s3c.forEach(function (c) {
        c.g.setAttribute('transform', 'translate(' + (120 + c.target * 82) + ',316)');
      });
      S.s3sum.querySelector('text').textContent = '成功した相手の順位の和 = ' + sum;
      S.p3.setAttribute('opacity', seg(t, 18.0, 18.8).toFixed(3));
    }

    if (a4 > 0.002) {
      S.s4bars.forEach(function (it) {
        var st = 24.6 + it.gi * 0.9 + it.k * 0.3;
        it.bar.setAttribute('width', (it.w * seg(t, st, st + 0.7)).toFixed(1));
        it.lbl.setAttribute('opacity', seg(t, st + 0.5, st + 0.9).toFixed(3));
      });
      S.s4note.setAttribute('opacity', seg(t, 28.4, 29.2).toFixed(3));
    }

    if (a5 > 0.002) {
      S.s5b.forEach(function (bg, i) { bg.setAttribute('opacity', seg(t, 33.4 + i * 0.6, 34.0 + i * 0.6).toFixed(3)); });
      S.s5card.setAttribute('opacity', seg(t, 35.4, 36.2).toFixed(3));
    }
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 31
  });
})();
