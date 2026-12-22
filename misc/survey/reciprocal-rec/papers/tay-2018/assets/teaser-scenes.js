// =====================================================================
// teaser-scenes.js — Y. Tay, L. A. Tuan, S. C. Hui,
// CoupleNet: Paying Attention to Couples with Coupled Attention for Relationship Recommendation
// (ICWSM 2018, arXiv:1805.11535), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Reciprocal recommendation on dating sites treats a like/reply exchange as success (模式図).
// Scene 2: Distant supervision on Twitter — 10M heart tweets -> 12K -> 4,645 couples (numbers from the Dataset section).
// Scene 3: Coupled attention — compare every tweet pair, row max -> softmax -> weights (模式図, toy topics).
// Scene 4: Ablation, HR@10 at eta = 200 (Table 1) + text-stated comparisons.
// Scene 5: Takeaway badges + title card.
// Colours: orange = dating-site like/reply signals, baselines and ablated variants;
//          blue   = CoupleNet and its coupled attention.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg, mix = H.mix;

  var CAPTIONS = [
    { ja: '出会い系サービスの相互推薦は<span class="A">「いいね」や返信の往復</span>を成功とみなすが、それは長く続く関係の証拠ではない。', en: '' },
    { ja: '愛情を伝えるツイートを手がかりに、Twitter から実在のカップル 4,645 組を集めて正解にした。', en: '' },
    { ja: 'CoupleNet は<span class="B">相手のツイートと照らし合わせて、注目する自分のツイートを決める</span>。', en: '' },
    { ja: '<span class="B">上位 10 人に正解の相手が入る割合は 64.1%</span>。注意の層を両方外すと 50.2% に下がる。', en: '' },
    { ja: 'テキストだけでも二人の相性をある程度推定でき、注意の重みから理由の手がかりも読み取れる。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 655;
  var GRAY = '#94A3B8';
  function sub(s) { return '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }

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

    // ===== Scene 1: dating-site reciprocal signals (schematic) =====
    var g1 = S.g[0];
    t2(g1, 60, 74, '出会い系サービスの相互推薦が予測してきたもの', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 92, width: 540, height: 250, rx: 14, fill: '#F8F9FB', stroke: C.hair }, g1);
    S.s1A = el('circle', { cx: 170, cy: 200, r: 30, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 2 }, g1);
    S.s1B = el('circle', { cx: 490, cy: 200, r: 30, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 2 }, g1);
    t2(g1, 170, 206, 'A', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(g1, 490, 206, 'B', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    S.s1e1 = el('g', {}, g1);
    arrow(S.s1e1, 205, 182, 455, 182, C.a, 2.6);
    t2(S.s1e1, 330, 170, '「いいね」', '', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.s1e2 = el('g', {}, g1);
    arrow(S.s1e2, 455, 218, 205, 218, C.a, 2.6);
    t2(S.s1e2, 330, 244, '「いいね」・返信', '', { 'font-size': 15, 'font-weight': 650, fill: C.a, 'text-anchor': 'middle' });
    S.s1match = el('g', {}, g1);
    el('rect', { x: 245, y: 270, width: 170, height: 42, rx: 21, fill: C.a }, S.s1match);
    t2(S.s1match, 330, 297, 'マッチ ＝ 成功', '', { 'font-size': 17, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    S.s1q = el('g', {}, g1);
    el('rect', { x: 60, y: 360, width: 540, height: 116, rx: 14, fill: '#FFFFFF', stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }, S.s1q);
    t2(S.s1q, 330, 400, 'その後、長く続く関係になるのか？', '', { 'font-size': 18, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
    t2(S.s1q, 330, 432, 'Tinder で多くの相手とマッチしても、', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    t2(S.s1q, 330, 456, '意味のある関係に進むのはその一部だけ', '', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });

    var p1 = S.p1 = el('g', {}, g1);
    t2(p1, PX, 140, '従来の相互推薦', '', { 'font-size': 19, 'font-weight': 700, fill: C.a });
    t2(p1, PX, 182, '出会い系サービスで、', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 210, '二人の「いいね」や返信が', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 238, '往復するかを予測する。', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 290, '論文の指摘', '', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    t2(p1, PX, 324, '往復は相性の確かな表明', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 352, 'でも、長く続く関係の', '', { 'font-size': 16, fill: C.ink });
    t2(p1, PX, 380, '証拠でもない。', '', { 'font-size': 16, fill: C.ink });
    t2(g1, 940, 518, '模式図（論文の Introduction）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: distant supervision funnel =====
    var g2 = S.g[1];
    t2(g2, 60, 74, '愛情を伝えるツイートからカップルを集める（遠隔教師）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var steps = [
      { w: 540, t: 'ハートや愛情の絵文字を含むツイート', n: '約 1,000 万件', c: '#E2E8F0', tc: C.ink },
      { w: 430, t: '家族・音楽・フォロー依頼の語と、人気の利用者を除く', n: '約 1.2 万件', c: '#CBD5E1', tc: C.ink },
      { w: 320, t: '名前順にそろえて重複を除く', n: '4,645 組', c: C.b, tc: '#FFFFFF' },
      { w: 320, t: '各人の最新 200 件（愛情の語は削除）', n: '185.8 万件', c: '#E7EEFC', tc: C.ink }
    ];
    S.s2steps = steps.map(function (s, k) {
      var g = el('g', {}, g2), y = 100 + k * 92, x = 60 + (540 - s.w) / 2;
      el('rect', { x: x, y: y, width: s.w, height: 72, rx: 12, fill: s.c, stroke: k === 3 ? C.b : 'none', 'stroke-width': 1.5 }, g);
      t2(g, 330, y + 30, s.t, '', { 'font-size': 15, fill: s.tc, 'text-anchor': 'middle' });
      t2(g, 330, y + 57, s.n, '', { 'font-size': 20, 'font-weight': 700, fill: s.tc === '#FFFFFF' ? '#FFFFFF' : (k === 3 ? C.b : C.ink), 'text-anchor': 'middle' });
      return g;
    });

    var p2 = S.p2 = el('g', {}, g2);
    t2(p2, PX, 140, 'LoveBirds2M', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p2, PX, 182, '愛情のツイートの送り手と', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 210, 'メンションされた相手を', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 238, 'カップルとみなす。', '', { 'font-size': 16, fill: C.ink });
    t2(p2, PX, 290, '利用者 9,290 人', '', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    t2(p2, PX, 318, '学習 80%・テスト 10%・検証 10%', '', { 'font-size': 15, fill: C.ink });
    t2(p2, PX, 370, '正解が漏れないよう、', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 396, '愛情の語を含む投稿を消し、', '', { 'font-size': 15, fill: C.muted });
    t2(p2, PX, 422, 'メンションを @USER にする。', '', { 'font-size': 15, fill: C.muted });
    t2(g2, 940, 518, '数値は論文の Dataset の節（幅は目安）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: coupled attention (schematic, toy topics) =====
    var g3 = S.g[2];
    t2(g3, 60, 74, '二人のツイートの全組を比べ、強く一致したツイートに注目する', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var U1 = ['K-POP', '学校', '食べ物', '気分', '勉強'], U2 = ['気分', 'K-POP', 'ゲーム', '天気', 'K-POP'];
    var gx = 250, gy = 150, cs = 56;
    t2(g3, gx + 2.5 * cs, 108, '相手 U' + sub('2') + ' のツイート', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.muted, 'text-anchor': 'middle' });
    t2(g3, 72, 108, 'U' + sub('1') + ' のツイート', '', { 'font-size': 14.5, 'font-weight': 650, fill: C.muted });
    U2.forEach(function (s, j) { t2(g3, gx + j * cs + cs / 2 - 3, gy - 10, s, '', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' }); });
    S.s3cells = [];
    U1.forEach(function (s, i) {
      t2(g3, 150, gy + i * cs + cs / 2 + 5, s, '', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      U2.forEach(function (u, j) {
        var m = s === u;
        var r = el('rect', { x: gx + j * cs, y: gy + i * cs, width: cs - 6, height: cs - 6, rx: 5, fill: '#F2F4F7' }, g3);
        S.s3cells.push({ r: r, m: m, k: i * 5 + j });
      });
    });
    // weights (row max -> softmax), toy: matched rows get most weight
    var wts = [0.42, 0.08, 0.08, 0.34, 0.08];
    S.s3w = wts.map(function (w, i) {
      var y = gy + i * cs + 12;
      var bar = el('rect', { x: 160, y: y, width: 0, height: cs - 30, rx: 3, fill: C.b }, g3);
      return { bar: bar, w: 80 * w / 0.42 };
    });
    S.s3lbl = t2(g3, 200, gy + 5 * cs + 22, '← 重み（行の最大値から）', '', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    S.s3lg = el('g', {}, g3);
    el('rect', { x: gx, y: gy + 5 * cs + 34, width: 16, height: 16, rx: 3, fill: C.b }, S.s3lg);
    t2(S.s3lg, gx + 24, gy + 5 * cs + 47, '類似度が高い組', '', { 'font-size': 14, fill: C.ink });

    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 140, '結合注意の 3 段階', '', { 'font-size': 19, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 184, '① ツイートをベクトルに', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 210, 'GRU と注意プーリング', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 254, '② 全組の類似度の表', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 280, 'K × K の表 S を作る', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 324, '③ 最大値 → 重み', '', { 'font-size': 16, 'font-weight': 700, fill: C.b });
    t2(p3, PX, 350, '重みつきの和が利用者の', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 376, '表現になり、コサイン', '', { 'font-size': 15.5, fill: C.ink });
    t2(p3, PX, 402, '類似度で相性を出す', '', { 'font-size': 15.5, fill: C.ink });
    t2(g3, 940, 518, '模式図（話題と重みは仮の例）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: ablation (Table 1) =====
    var g4 = S.g[3];
    t2(g4, 60, 74, '部品を外したときの HR@10（%、η = 200、論文 Table 1）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var rows4 = [
      ['CoupleNet', 64.1], ['結合注意を外す', 61.6], ['ツイート内の注意を外す', 60.2],
      ['両方の注意を外す', 50.2], ['コサイン類似度を外す', 33.8], ['ペアワイズをやめる', 36.1]
    ];
    var x4 = 250, sc4 = 4.6;
    S.s4bars = rows4.map(function (r, k) {
      var y = 102 + k * 62, col = k === 0 ? C.b : C.a;
      t2(g4, x4 - 12, y + 24, r[0], '', { 'font-size': 15, 'font-weight': 600, fill: C.ink, 'text-anchor': 'end' });
      var bar = el('rect', { x: x4, y: y + 4, width: 0, height: 28, rx: 3, fill: col }, g4);
      var lbl = t2(g4, x4 + r[1] * sc4 + 8, y + 25, r[1].toFixed(1), '', { 'font-size': 16, 'font-weight': k === 0 ? 700 : 600, fill: col });
      return { bar: bar, lbl: lbl, w: r[1] * sc4, k: k };
    });
    el('line', { x1: x4, y1: 96, x2: x4, y2: 474, stroke: C.ink, 'stroke-width': 1 }, g4);

    var p4 = S.p4 = el('g', {}, g4);
    el('rect', { x: PX, y: 106, width: 280, height: 112, rx: 12, fill: '#E7EEFC', stroke: C.b, 'stroke-width': 1.6 }, p4);
    t2(p4, PX + 16, 136, 'DeepCoNN と比べて', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 170, '相対改善率 約 180〜200%', '', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 200, 'ほとんどの指標で（本文）', '', { 'font-size': 14, fill: C.ink });
    el('rect', { x: PX, y: 234, width: 280, height: 112, rx: 12, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 264, '1 位に置けた割合', '', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 298, '25%', '', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    t2(p4, PX + 16, 328, '100 人の負例の中で（本文）', '', { 'font-size': 14, fill: C.ink });
    el('rect', { x: PX, y: 362, width: 280, height: 96, rx: 12, fill: '#F2F4F7', stroke: '#CBD2DC', 'stroke-width': 1.4 }, p4);
    t2(p4, PX + 16, 392, '注意の層を両方外すと', '', { 'font-size': 15, fill: C.ink });
    t2(p4, PX + 16, 420, '13.9 ポイント低下し、', '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    t2(p4, PX + 16, 446, '片方ずつの低下の和より大きい', '', { 'font-size': 14, fill: C.muted });
    t2(g4, 940, 518, '論文 Table 1・本文から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: takeaway + title card =====
    var g5 = S.g[4];
    var badges = [
      { y: 66, col: C.a, soft: '#FCEBDF', title: '「いいね」の往復ではなく実在のカップルを正解に', desc: '愛情を伝えるツイートから 4,645 組を集めた LoveBirds2M を作った。' },
      { y: 150, col: C.b, soft: '#E7EEFC', title: '相手と照らし合わせる結合注意', desc: '二人のツイートの全組を比べ、強く一致したツイートに重みを置いて利用者を表す。' },
      { y: 234, col: C.b, soft: '#E7EEFC', title: 'テキストだけで HR@10 は 64.1%', desc: '共通の趣味や年代を示すツイートに注意が向く例があり、理由の手がかりになる。' }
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
    t2(S.s5card, 88, 364, 'ICWSM 2018 · arXiv:1805.11535', '', { 'font-size': 14.5, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 400, 'CoupleNet: Paying Attention to Couples with', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 428, 'Coupled Attention for Relationship Recommendation', '', { 'font-size': 21, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 458, 'Yi Tay, Luu Anh Tuan, Siu Cheung Hui', '', { 'font-size': 15, fill: '#E2E8F0' });
    t2(S.s5card, 88, 482, 'https://arxiv.org/abs/1805.11535', '', { 'font-size': 14, fill: '#94A3B8' });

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
      S.s1e1.setAttribute('opacity', seg(t, 0.8, 1.6).toFixed(3));
      S.s1e2.setAttribute('opacity', seg(t, 2.0, 2.8).toFixed(3));
      var mk = seg(t, 3.0, 3.6);
      S.s1match.setAttribute('opacity', mk.toFixed(3));
      S.s1A.setAttribute('fill', mix('#FFFFFF', '#FCEBDF', mk));
      S.s1B.setAttribute('fill', mix('#FFFFFF', '#FCEBDF', mk));
      S.p1.setAttribute('opacity', seg(t, 1.2, 2.0).toFixed(3));
      S.s1q.setAttribute('opacity', seg(t, 4.4, 5.2).toFixed(3));
    }

    if (a2 > 0.002) {
      S.s2steps.forEach(function (g, k) { g.setAttribute('opacity', seg(t, 8.6 + k * 1.3, 9.2 + k * 1.3).toFixed(3)); });
      S.p2.setAttribute('opacity', seg(t, 9.4, 10.2).toFixed(3));
    }

    if (a3 > 0.002) {
      var hi = seg(t, 17.6, 18.8);
      S.s3cells.forEach(function (c) {
        var st = 16.8 + c.k * 0.03;
        var base = seg(t, st, st + 0.4);
        c.r.setAttribute('fill', c.m ? mix('#F2F4F7', C.b, hi) : mix('#FFFFFF', '#F2F4F7', base));
      });
      S.s3w.forEach(function (w, i) {
        w.bar.setAttribute('x', (160 + 80 - w.w * seg(t, 19.4 + i * 0.15, 20.4 + i * 0.15)).toFixed(1));
        w.bar.setAttribute('width', (w.w * seg(t, 19.4 + i * 0.15, 20.4 + i * 0.15)).toFixed(1));
      });
      S.s3lbl.setAttribute('opacity', seg(t, 20.2, 20.8).toFixed(3));
      S.s3lg.setAttribute('opacity', seg(t, 18.4, 19.0).toFixed(3));
      S.p3.setAttribute('opacity', seg(t, 16.6, 17.4).toFixed(3));
    }

    if (a4 > 0.002) {
      S.s4bars.forEach(function (it) {
        var st = 24.6 + it.k * 0.5;
        it.bar.setAttribute('width', (it.w * seg(t, st, st + 0.7)).toFixed(1));
        it.lbl.setAttribute('opacity', seg(t, st + 0.5, st + 0.9).toFixed(3));
      });
      S.p4.setAttribute('opacity', seg(t, 28.4, 29.4).toFixed(3));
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
