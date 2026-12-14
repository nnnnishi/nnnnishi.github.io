// =====================================================================
// teaser-scenes.js — H. Halaburda, M. J. Piskorski, P. Yıldırım,
// Competing by Restricting Choice: The Case of Matching Platforms
// (Management Science 2018, doi:10.1287/mnsc.2017.2797), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Many candidates vs few candidates at a higher price (Section 1, schematic).
// Scene 2: The model — outside option a, N candidates, one offer, match only if mutual (Section 3, schematic).
// Scene 3: Choice effect vs competition effect; rejection probability N/(N+1) (Lemma 1; uniform example computed by the explainer).
// Scene 4: Two-platform equilibrium: low-a agents pay more for fewer candidates (Proposition 3, schematic).
// Scene 5: Takeaway badges + title card.
// Colours: orange = more choice / competition effect; blue = restricted choice.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg, mix = H.mix;

  var CAPTIONS = [
    { ja: 'オンラインデートでは、<span class="A">名簿全体を見せるサービス</span>と並んで、<span class="B">相手を絞るサービスが高い料金で</span>成り立っている。', en: '' },
    { ja: '各利用者は N 人の候補から最も好きな相手に申し込み、<span class="A">互いに申し込んだときだけ</span>マッチする。', en: '' },
    { ja: '候補を増やすとよい相手を選べるが、<span class="A">相手にも候補が増えて断られやすくなる</span>。', en: '' },
    { ja: '一人でいる価値の低い利用者は、<span class="B">断られにくい少ない候補に高い料金を払う</span>。2つのプラットフォームは共存する。', en: '' },
    { ja: '候補の数は多いほどよいとは限らず、絞ること自体が競争の手段になる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var GRAY = '#94A3B8';

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 74, '2 つのデートサービスの設計', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 96, width: 400, height: 330, rx: 14, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, g1);
    t2(g1, 84, 130, '名簿全体を見せる（Match.com 型）', '', { 'font-size': 16, 'font-weight': 700, fill: C.a });
    S.s1many = [];
    var r = H.rng(3);
    for (var i = 0; i < 48; i++) {
      var cx = 100 + (i % 8) * 44, cy = 168 + Math.floor(i / 8) * 40;
      S.s1many.push(el('circle', { cx: cx + (r() - 0.5) * 8, cy: cy + (r() - 0.5) * 8, r: 11, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 1.6 }, g1));
    }
    el('rect', { x: 500, y: 96, width: 400, height: 330, rx: 14, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.8 }, g1);
    t2(g1, 524, 130, '相手を絞る（eHarmony 型）', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    S.s1few = [];
    for (var k = 0; k < 4; k++) {
      S.s1few.push(el('circle', { cx: 580 + k * 80, cy: 250, r: 22, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 2.4 }, g1));
    }
    S.s1price = el('g', {}, g1);
    t2(S.s1price, 700, 340, '料金は約 25% 高い', '', { 'font-size': 20, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s1price, 700, 370, '（Piskorski ら 2009 の事例研究による）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s1q = el('g', {}, g1);
    t2(S.s1q, 480, 470, 'なぜ選択肢の少ないほうに、高い料金を払う人がいるのか', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(g1, 940, 518, '模式図（論文 1 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: model =====
    var g2 = S.g[1];
    t2(g2, 60, 74, 'モデル：申し込みは 1 回、互いに選んだときだけマッチ', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 96, width: 540, height: 330, rx: 14, fill: '#F8F9FB', stroke: C.hair }, g2);
    el('circle', { cx: 140, cy: 260, r: 26, fill: C.ink }, g2);
    t2(g2, 140, 312, '自分（一人でいる価値 a）', '', { 'font-size': 14, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    var lam = [0.35, 0.82, 0.55, 0.6];
    S.s2c = [];
    lam.forEach(function (L, j) {
      var y = 150 + j * 74;
      var line = el('line', { x1: 168, y1: 260, x2: 430, y2: y, stroke: GRAY, 'stroke-width': 1.4 }, g2);
      var c = el('circle', { cx: 450, cy: y, r: 20, fill: '#FFFFFF', stroke: GRAY, 'stroke-width': 1.6 }, g2);
      t2(g2, 482, y + 5, 'Λ = ' + L.toFixed(2), '', { 'font-size': 14.5, fill: C.ink });
      S.s2c.push({ line: line, c: c, best: j === 1 });
    });
    t2(g2, 300, 130, '候補 N 人（ここでは 4 人）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s2rule = el('g', {}, g2);
    el('rect', { x: 60, y: 440, width: 540, height: 56, rx: 12, fill: '#16202E' }, S.s2rule);
    t2(S.s2rule, 330, 466, '最も好きな相手の Λ が a を超えれば申し込む', '', { 'font-size': 15.5, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s2rule, 330, 488, '相手も自分に申し込めばマッチ。そうでなければ a を得る', '', { 'font-size': 14, fill: '#CBD5E1', 'text-anchor': 'middle' });
    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, '利用者の違い', '', { 'font-size': 19, 'font-weight': 700, fill: C.ink });
    t2(p2, PX, 182, 'a：一人でいるときの効用', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 210, '（外部の選択肢の価値）', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 258, 'Λ：候補への好み', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 286, '人ごとに独立に決まる', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 312, '（全員に共通の「よい相手」はない）', '', { 'font-size': 15, fill: C.muted });
    t2(g2, 940, 518, '模式図（論文 3 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: two effects =====
    var g3 = S.g[2];
    t2(g3, 60, 74, '候補の数 N を増やすと', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var ox = 110, oy = 420, w = 440, h = 300;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.ink, 'stroke-width': 1.4 }, g3);
    t2(g3, ox - 8, oy + 5, '0', '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    t2(g3, ox - 8, oy - h + 5, '1', '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'end' });
    t2(g3, ox + w / 2, oy + 44, '候補の数 N', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s3pts = [];
    for (var n = 1; n <= 8; n++) {
      var x = ox + 30 + (n - 1) * 56;
      t2(g3, x, oy + 22, String(n), '', { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
      var pb = el('circle', { cx: x, cy: oy - h * n / (n + 1), r: 6, fill: C.b }, g3);
      var pa = el('circle', { cx: x, cy: oy - h / (n + 1), r: 6, fill: C.a }, g3);
      S.s3pts.push({ pb: pb, pa: pa, n: n });
    }
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, '選択の効果', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 172, '最も好きな候補の好みが上がる', '', { 'font-size': 15, fill: C.ink });
    t2(p3, PX, 198, '（一様分布なら N/(N+1)）', '', { 'font-size': 14.5, fill: C.muted });
    S.s3b = el('g', {}, g3);
    t2(S.s3b, PX, 252, '競争の効果', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(S.s3b, PX, 284, '受け入れられる確率 1/(N+1)', '', { 'font-size': 15, fill: C.ink });
    t2(S.s3b, PX, 310, '断られる確率は N/(N+1)（Lemma 1）', '', { 'font-size': 14.5, fill: C.muted });
    S.s3c = el('g', {}, g3);
    el('rect', { x: PX - 10, y: 344, width: 290, height: 104, rx: 12, fill: '#16202E' }, S.s3c);
    t2(S.s3c, PX + 6, 374, 'しきい値 N̄(a) を超えると', '', { 'font-size': 15.5, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s3c, PX + 6, 400, '候補を増やすと損になる', '', { 'font-size': 15.5, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s3c, PX + 6, 428, 'a が低い人ほど N̄(a) は小さい', '', { 'font-size': 14.5, fill: '#CBD5E1' });
    t2(g3, 940, 518, '論文 Lemma 1・Proposition 1。点は一様分布で解説者が計算', '', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: equilibrium =====
    var g4 = S.g[3];
    t2(g4, 60, 74, '2 つのプラットフォームの均衡（Proposition 3）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var ax0 = 80, ax1 = 880, a1 = 0.32, a2 = 0.72;
    function ax(v) { return ax0 + (ax1 - ax0) * v; }
    el('line', { x1: ax0, y1: 330, x2: ax1, y2: 330, stroke: C.ink, 'stroke-width': 1.6 }, g4);
    t2(g4, ax0, 356, '0', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, ax1, 356, '1', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    t2(g4, (ax0 + ax1) / 2, 384, '一人でいる価値 a', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    S.s4dots = [];
    var rr = H.rng(11);
    for (var d = 0; d < 60; d++) {
      var v = (d + rr()) / 60;
      var c2 = el('circle', { cx: ax(v), cy: 300 - rr() * 40, r: 6, fill: GRAY }, g4);
      S.s4dots.push({ c: c2, v: v });
    }
    S.s4seg = el('g', {}, g4);
    el('rect', { x: ax(0), y: 110, width: ax(a1) - ax(0) - 4, height: 120, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.8 }, S.s4seg);
    t2(S.s4seg, (ax(0) + ax(a1)) / 2, 148, '候補の少ない M₁', '', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    t2(S.s4seg, (ax(0) + ax(a1)) / 2, 178, '料金 f₁（高い）', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s4seg, (ax(0) + ax(a1)) / 2, 206, '断られにくい', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('rect', { x: ax(a1) + 4, y: 110, width: ax(a2) - ax(a1) - 8, height: 120, rx: 12, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.8 }, S.s4seg);
    t2(S.s4seg, (ax(a1) + ax(a2)) / 2, 148, '候補の多い M₂', '', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    t2(S.s4seg, (ax(a1) + ax(a2)) / 2, 178, '料金 f₂（安い）', '', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s4seg, (ax(a1) + ax(a2)) / 2, 206, 'よい相手を選べる', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('rect', { x: ax(a2) + 4, y: 110, width: ax(1) - ax(a2) - 4, height: 120, rx: 12, fill: '#F2F4F7', stroke: GRAY, 'stroke-width': 1.4 }, S.s4seg);
    t2(S.s4seg, (ax(a2) + ax(1)) / 2, 148, '参加しない', '', { 'font-size': 16, 'font-weight': 700, fill: C.muted, 'text-anchor': 'middle' });
    t2(S.s4seg, (ax(a2) + ax(1)) / 2, 178, '一人でいる価値が高い', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    S.s4thr = el('g', {}, g4);
    [[a1, 'â₁'], [a2, 'â₂']].forEach(function (q) {
      el('line', { x1: ax(q[0]), y1: 240, x2: ax(q[0]), y2: 338, stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, S.s4thr);
      t2(S.s4thr, ax(q[0]), 356, q[1], '', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    });
    S.s4note = el('g', {}, g4);
    t2(S.s4note, 60, 440, 'f₁ > f₂ > 0、0 < â₁ < â₂ < 1 の均衡がある。市場は 1 つのプラットフォームに傾かない', '', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    t2(S.s4note, 60, 470, '候補を絞ったほうが、自己選択で集まった a の低い利用者から高い料金をとる', '', { 'font-size': 15, fill: C.muted });
    t2(g4, 940, 518, '模式図（しきい値の位置は架空）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 66, col: C.a, soft: '#FCEBDF', title: '候補を増やすと断られやすくなる', desc: '選択の効果と競争の効果がぶつかり、候補を増やす価値には限界がある。' },
      { y: 150, col: C.b, soft: '#E7EEFC', title: '一人でいる価値が低い人ほど少ない候補を好む', desc: 'しきい値 N̄(a) は a について減らない（Proposition 1）。' },
      { y: 234, col: C.b, soft: '#E7EEFC', title: '絞ったプラットフォームが高い料金で共存', desc: '候補数 M₁ < M₂ のとき、料金 f₁ > f₂ > 0 の均衡がある（Proposition 3）。' }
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
    t2(S.s5card, 88, 364, 'Management Science 64(8), 2018', '', { 'font-size': 14.5, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 400, 'Competing by Restricting Choice:', '', { 'font-size': 22, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 428, 'The Case of Matching Platforms', '', { 'font-size': 22, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 458, 'Hanna Halaburda, Mikołaj Jan Piskorski, Pınar Yıldırım', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 482, 'https://doi.org/10.1287/mnsc.2017.2797', '', { 'font-size': 14, fill: '#94A3B8' });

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
      S.s1many.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 0.6 + i * 0.03, 0.9 + i * 0.03).toFixed(3)); });
      S.s1few.forEach(function (c, i) { c.setAttribute('opacity', seg(t, 2.4 + i * 0.2, 2.8 + i * 0.2).toFixed(3)); });
      S.s1price.setAttribute('opacity', seg(t, 3.6, 4.4).toFixed(3));
      S.s1q.setAttribute('opacity', seg(t, 5.0, 5.8).toFixed(3));
    }

    if (a2 > 0.002) {
      var pick = seg(t, 10.0, 10.8);
      S.s2c.forEach(function (o) {
        if (o.best) {
          o.line.setAttribute('stroke', mix(GRAY, C.ink, pick));
          o.line.setAttribute('stroke-width', (1.4 + 1.4 * pick).toFixed(2));
          o.c.setAttribute('fill', mix('#FFFFFF', C.ink, seg(t, 11.4, 12.2)));
        }
      });
      S.s2rule.setAttribute('opacity', seg(t, 11.0, 11.8).toFixed(3));
      S.p2.setAttribute('opacity', seg(t, 8.8, 9.6).toFixed(3));
    }

    if (a3 > 0.002) {
      S.s3pts.forEach(function (o) {
        var st = 16.8 + (o.n - 1) * 0.35;
        o.pb.setAttribute('opacity', seg(t, st, st + 0.3).toFixed(3));
        o.pa.setAttribute('opacity', seg(t, st + 2.0, st + 2.3).toFixed(3));
      });
      S.p3.setAttribute('opacity', seg(t, 17.0, 17.6).toFixed(3));
      S.s3b.setAttribute('opacity', seg(t, 19.0, 19.6).toFixed(3));
      S.s3c.setAttribute('opacity', seg(t, 21.2, 22.0).toFixed(3));
    }

    if (a4 > 0.002) {
      var k = seg(t, 26.0, 27.2);
      S.s4dots.forEach(function (o) {
        var col = o.v < 0.32 ? C.b : o.v < 0.72 ? C.a : GRAY;
        o.c.setAttribute('fill', mix(GRAY, col, k));
      });
      S.s4thr.setAttribute('opacity', seg(t, 25.0, 25.8).toFixed(3));
      S.s4seg.setAttribute('opacity', seg(t, 26.8, 27.8).toFixed(3));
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
