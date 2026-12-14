// =====================================================================
// teaser-scenes.js — C. Zhu, H. Zhu, H. Xiong, C. Ma, F. Xie, P. Ding, P. Li,
// Person-Job Fit: Adapting the Right Talent for the Right Job with Joint Representation Learning
// (ACM TMIS 2018, arXiv:1810.04040), unofficial explainer.
// Player: ../../../assets/teaser-engine.js.
// Scene 1: Person-job fit = matching requirement items to work-experience items (Figure 1 example, schematic).
// Scene 2: PJFNN — item-level CNN, max-pooling for jobs, mean-pooling for resumes, shared space (schematic).
// Scene 3: Training: pull hired pairs together, push negatives apart; two ways to build negatives (schematic).
// Scene 4: AUC on semi-synthetic and real-world data (Tables 1 and 5).
// Scene 5: Takeaway badges + title card.
// Colours: orange = baselines; blue = PJFNN.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg, mix = H.mix;

  var CAPTIONS = [
    { ja: '人と職務の適合は、求人票の<span class="B">要件の項目</span>と経歴書の<span class="B">経験の項目</span>を照らし合わせる問題である。', en: '' },
    { ja: 'PJFNN は<span class="B">各項目を CNN でベクトルにし、求人は最大値、経歴書は平均でまとめて</span>同じ空間に置く。', en: '' },
    { ja: '採用された組は近づけ、負例の組は遠ざける。負例は<span class="B">無作為な組</span>か<span class="A">不採用の実際の応募</span>から作る。', en: '' },
    { ja: '中国の大手 IT 企業の採用データで、<span class="B">PJFNN の AUC は比較手法をどちらの評価でも上回った</span>。', en: '' },
    { ja: '文章の項目の単位で求人と求職者を同じ空間に埋め込み、どの要件を満たすかまで示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 33, 40];
  var PX = 640;
  var GRAY = '#94A3B8';

  function box(parent, x, y, w, h, label, stroke, fill, fs) {
    var g = el('g', {}, parent);
    el('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: fill || '#FFFFFF', stroke: stroke || GRAY, 'stroke-width': 1.6 }, g);
    t2(g, x + 12, y + h / 2 + 5, label, '', { 'font-size': fs || 14.5, fill: C.ink });
    return g;
  }

  function build(svg) {
    var S = {};
    S.g = [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); });

    // ===== Scene 1 =====
    var g1 = S.g[0];
    t2(g1, 60, 74, '求人票と職務経歴書を項目の単位で照らし合わせる', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    t2(g1, 60, 112, '求人票の要件', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    t2(g1, 540, 112, '経歴書の経験', '', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    S.s1req = [
      box(g1, 60, 128, 300, 48, '1. Oracle の関連ツール'),
      box(g1, 60, 194, 300, 48, '2. 社内システムの開発'),
      box(g1, 60, 260, 300, 48, '3. データベースのアプリ開発')
    ];
    S.s1exp = [
      box(g1, 540, 150, 340, 48, 'Oracle を使った DB の開発'),
      box(g1, 540, 236, 340, 48, 'DB アプリケーションの保守')
    ];
    S.s1links = el('g', {}, g1);
    [[152, 174], [284, 174], [284, 260], [152, 260]].forEach(function (p) {
      el('line', { x1: 360, y1: p[0], x2: 540, y2: p[1], stroke: C.b, 'stroke-width': 2.4 }, S.s1links);
    });
    S.s1miss = el('g', {}, g1);
    t2(S.s1miss, 60, 334, '要件 2 にあたる経験はない', '', { 'font-size': 14, 'font-weight': 650, fill: C.a });
    S.s1box = el('g', {}, g1);
    el('rect', { x: 60, y: 356, width: 820, height: 112, rx: 14, fill: '#16202E' }, S.s1box);
    t2(S.s1box, 84, 390, '3 つの要件のうち 2 つを満たし、全体としては採用された（論文 図1 の例）', '', { 'font-size': 16, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s1box, 84, 420, '専門家ならすぐ判断できるが、経歴書を集める採用担当者の多くは関連の知識に詳しくない', '', { 'font-size': 14.5, fill: '#CBD5E1' });
    t2(S.s1box, 84, 446, '採用率は約 1%：200 万超の経歴書と 15,039 件の求人に、採用は 31,928 件', '', { 'font-size': 14.5, fill: '#CBD5E1' });
    t2(g1, 940, 518, '模式図（論文 1 節・図1、4.1 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2 =====
    var g2 = S.g[1];
    t2(g2, 60, 74, 'PJFNN：2 部構成のネットワーク', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    S.s2items = [];
    [0, 1, 2].forEach(function (k) {
      var y = 110 + k * 66;
      var it = el('g', {}, g2);
      el('rect', { x: 60, y: y, width: 120, height: 44, rx: 8, fill: '#FFFFFF', stroke: GRAY, 'stroke-width': 1.4 }, it);
      t2(it, 120, y + 28, '要件 ' + (k + 1), '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      el('rect', { x: 200, y: y + 6, width: 76, height: 32, rx: 6, fill: '#E7EEFC', stroke: C.b }, it);
      t2(it, 238, y + 27, 'CNN', '', { 'font-size': 13.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      el('line', { x1: 180, y1: y + 22, x2: 200, y2: y + 22, stroke: GRAY, 'stroke-width': 1.4 }, it);
      el('line', { x1: 276, y1: y + 22, x2: 310, y2: 198, stroke: GRAY, 'stroke-width': 1.4 }, it);
      S.s2items.push(it);
    });
    [0, 1].forEach(function (k) {
      var y = 143 + k * 66;
      var it = el('g', {}, g2);
      el('rect', { x: 780, y: y, width: 120, height: 44, rx: 8, fill: '#FFFFFF', stroke: GRAY, 'stroke-width': 1.4 }, it);
      t2(it, 840, y + 28, '経験 ' + (k + 1), '', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
      el('rect', { x: 684, y: y + 6, width: 76, height: 32, rx: 6, fill: '#E7EEFC', stroke: C.b }, it);
      t2(it, 722, y + 27, 'CNN', '', { 'font-size': 13.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      el('line', { x1: 760, y1: y + 22, x2: 780, y2: y + 22, stroke: GRAY, 'stroke-width': 1.4 }, it);
      el('line', { x1: 684, y1: y + 22, x2: 650, y2: 198, stroke: GRAY, 'stroke-width': 1.4 }, it);
      S.s2items.push(it);
    });
    S.s2pool = el('g', {}, g2);
    el('rect', { x: 310, y: 166, width: 110, height: 64, rx: 10, fill: C.b }, S.s2pool);
    t2(S.s2pool, 365, 194, '最大値', '', { 'font-size': 15, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s2pool, 365, 216, '求人のベクトル', '', { 'font-size': 12.5, fill: '#DBEAFE', 'text-anchor': 'middle' });
    el('rect', { x: 540, y: 166, width: 110, height: 64, rx: 10, fill: C.b }, S.s2pool);
    t2(S.s2pool, 595, 194, '平均', '', { 'font-size': 15, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    t2(S.s2pool, 595, 216, '経歴書のベクトル', '', { 'font-size': 12.5, fill: '#DBEAFE', 'text-anchor': 'middle' });
    S.s2cos = el('g', {}, g2);
    el('line', { x1: 420, y1: 198, x2: 540, y2: 198, stroke: C.ink, 'stroke-width': 2 }, S.s2cos);
    el('rect', { x: 410, y: 252, width: 140, height: 40, rx: 20, fill: C.ink }, S.s2cos);
    t2(S.s2cos, 480, 277, 'コサイン類似度', '', { 'font-size': 14.5, 'font-weight': 700, fill: '#FFFFFF', 'text-anchor': 'middle' });
    el('line', { x1: 480, y1: 198, x2: 480, y2: 252, stroke: C.ink, 'stroke-width': 1.6 }, S.s2cos);
    S.s2why = el('g', {}, g2);
    el('rect', { x: 60, y: 330, width: 400, height: 128, rx: 12, fill: '#F8F9FB', stroke: C.hair }, S.s2why);
    t2(S.s2why, 80, 362, '求人は最大値でまとめる', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(S.s2why, 80, 392, '整った書式で、各要件が別々の', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s2why, 80, 418, '専門性を表すから', '', { 'font-size': 14.5, fill: C.ink });
    el('rect', { x: 500, y: 330, width: 400, height: 128, rx: 12, fill: '#F8F9FB', stroke: C.hair }, S.s2why);
    t2(S.s2why, 520, 362, '経歴書は平均でまとめる', '', { 'font-size': 15.5, 'font-weight': 700, fill: C.b });
    t2(S.s2why, 520, 392, '1 つの経験に複数の専門性が', '', { 'font-size': 14.5, fill: C.ink });
    t2(S.s2why, 520, 418, '混ざっているから', '', { 'font-size': 14.5, fill: C.ink });
    t2(g2, 940, 518, '模式図（論文 3.2 節・図2）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: shared space training =====
    var g3 = S.g[2];
    t2(g3, 60, 74, '共通の潜在空間での学習', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    el('rect', { x: 60, y: 96, width: 520, height: 380, rx: 14, fill: '#F8F9FB', stroke: C.hair }, g3);
    // pairs: job square, resume circle; positives move together, negatives move apart
    S.s3pairs = [
      { jx: 150, jy: 170, rx: 300, ry: 230, pos: true }, { jx: 440, jy: 150, rx: 360, ry: 250, pos: false },
      { jx: 200, jy: 400, rx: 360, ry: 360, pos: true }, { jx: 500, jy: 420, rx: 230, ry: 300, pos: false }
    ];
    S.s3pairs.forEach(function (p) {
      p.g = el('g', {}, g3);
      p.ln = el('line', { stroke: p.pos ? C.b : C.a, 'stroke-width': 2, 'stroke-dasharray': p.pos ? '' : '5 4' }, p.g);
      p.j = el('rect', { width: 22, height: 22, rx: 3, fill: p.pos ? C.b : C.a }, p.g);
      p.r = el('circle', { r: 12, fill: '#FFFFFF', stroke: p.pos ? C.b : C.a, 'stroke-width': 2.4 }, p.g);
    });
    t2(g3, 80, 462, '■ 求人票　○ 経歴書　実線：採用された組　破線：負例の組', '', { 'font-size': 13.5, fill: C.muted });
    var p3 = S.p3 = el('g', {}, g3);
    t2(p3, PX, 130, '目的関数', '', { 'font-size': 19, 'font-weight': 700, fill: C.ink });
    t2(p3, PX, 166, '採用された組：類似度を上げる', '', { 'font-size': 15, fill: C.b });
    t2(p3, PX, 194, '負例の組：類似度を下げる', '', { 'font-size': 15, fill: C.a });
    t2(p3, PX, 222, '＋ L2 正則化、Adam で最適化', '', { 'font-size': 14.5, fill: C.muted });
    S.s3neg = el('g', {}, g3);
    t2(S.s3neg, PX, 284, '負例の作り方（2 通りで評価）', '', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    t2(S.s3neg, PX, 316, '半合成：求人票を無作為に', '', { 'font-size': 15, fill: C.ink });
    t2(S.s3neg, PX, 340, '置き換えた組', '', { 'font-size': 15, fill: C.ink });
    t2(S.s3neg, PX, 376, '実データ：不採用だった', '', { 'font-size': 15, fill: C.ink });
    t2(S.s3neg, PX, 400, '実際の応募', '', { 'font-size': 15, fill: C.ink });
    t2(S.s3neg, PX, 436, '不採用の理由は待遇などもあり、', '', { 'font-size': 13.5, fill: C.muted });
    t2(S.s3neg, PX, 458, '合わないとは限らない', '', { 'font-size': 13.5, fill: C.muted });
    t2(g3, 940, 518, '模式図（論文 3.2・4.1 節）', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: AUC =====
    var g4 = S.g[3];
    t2(g4, 60, 74, 'AUC（論文 Table 1・5 から抜粋）', '', { 'font-size': 17, 'font-weight': 650, fill: C.ink });
    var sets = [
      { title: '半合成のデータ（負例は無作為な組）', x: 60, rows: [['PJFNN', 0.85026], ['GBDT', 0.83140], ['PLTM', 0.81568], ['RF', 0.80104], ['LR', 0.74757]] },
      { title: '実データ（負例は不採用の応募）', x: 500, rows: [['PJFNN', 0.75852], ['GBDT', 0.71507], ['LR', 0.70009], ['SVM', 0.69541], ['PLTM', 0.57500]] }
    ];
    var lo = 0.5, hi = 0.9, W = 270;
    S.s4bars = [];
    sets.forEach(function (st, si) {
      t2(g4, st.x, 116, st.title, '', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
      st.rows.forEach(function (r, k) {
        var y = 136 + k * 56, me = r[0] === 'PJFNN', col = me ? C.b : C.a;
        t2(g4, st.x + 54, y + 22, r[0], '', { 'font-size': 14, 'font-weight': me ? 700 : 500, fill: me ? C.b : C.ink, 'text-anchor': 'end' });
        el('rect', { x: st.x + 64, y: y + 4, width: W, height: 26, rx: 4, fill: '#F2F4F7' }, g4);
        var bar = el('rect', { x: st.x + 64, y: y + 4, width: 0, height: 26, rx: 4, fill: col, opacity: me ? 1 : 0.75 }, g4);
        var lbl = t2(g4, st.x + 64 + W * (r[1] - lo) / (hi - lo) + 8, y + 22, r[1].toFixed(3), '', { 'font-size': 14, 'font-weight': 650, fill: col });
        S.s4bars.push({ bar: bar, lbl: lbl, w: W * (r[1] - lo) / (hi - lo), si: si, k: k });
      });
    });
    t2(g4, 60, 436, '横軸は AUC 0.5〜0.9 の範囲。比較手法は単語ベクトルの平均を入力にする分類器と話題モデル PLTM', '', { 'font-size': 13.5, fill: C.muted });
    S.s4note = t2(g4, 60, 470, '実データの 2015・2016 年は、採用の一部凍結の影響で、PJFNN も含めどの手法も伸び悩んだ', '', { 'font-size': 14.5, fill: C.ink });
    t2(g4, 940, 518, '論文 Table 1・5・6 から作図', '', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5 =====
    var g5 = S.g[4];
    var badges = [
      { y: 66, col: C.b, soft: '#E7EEFC', title: '要件と経験を項目ごとに埋め込む', desc: '求人は項目の最大値、経歴書は項目の平均。両者のコサイン類似度が適合度。' },
      { y: 150, col: C.b, soft: '#E7EEFC', title: '比較手法を AUC で上回る', desc: '半合成 0.850（GBDT 0.831）、実データ 0.759（GBDT 0.715）。' },
      { y: 234, col: C.b, soft: '#E7EEFC', title: 'どの要件を満たすかが見える', desc: 'C/C++ の要件と Unix のファイルシステム開発の経験は 0.998、絵画講師の経験とは 0.0006。' }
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
    t2(S.s5card, 88, 362, 'ACM TMIS 2018 · arXiv:1810.04040', '', { 'font-size': 14.5, 'font-weight': 650, fill: '#93C5FD' });
    t2(S.s5card, 88, 396, 'Person-Job Fit: Adapting the Right Talent for the Right Job', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 422, 'with Joint Representation Learning', '', { 'font-size': 20, 'font-weight': 700, fill: '#FFFFFF' });
    t2(S.s5card, 88, 452, 'Chen Zhu, Hengshu Zhu, Hui Xiong, Chao Ma, Fang Xie, Pengliang Ding, Pan Li', '', { 'font-size': 14.5, fill: '#E2E8F0' });
    t2(S.s5card, 88, 478, 'https://doi.org/10.1145/3234465', '', { 'font-size': 14, fill: '#94A3B8' });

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
      S.s1req.forEach(function (b, i) { b.setAttribute('opacity', seg(t, 0.5 + i * 0.3, 0.9 + i * 0.3).toFixed(3)); });
      S.s1exp.forEach(function (b, i) { b.setAttribute('opacity', seg(t, 1.6 + i * 0.3, 2.0 + i * 0.3).toFixed(3)); });
      S.s1links.setAttribute('opacity', seg(t, 2.8, 3.6).toFixed(3));
      S.s1miss.setAttribute('opacity', seg(t, 3.8, 4.4).toFixed(3));
      S.s1box.setAttribute('opacity', seg(t, 4.8, 5.6).toFixed(3));
    }

    if (a2 > 0.002) {
      S.s2items.forEach(function (it, i) { it.setAttribute('opacity', seg(t, 8.5 + i * 0.25, 8.9 + i * 0.25).toFixed(3)); });
      S.s2pool.setAttribute('opacity', seg(t, 10.2, 11.0).toFixed(3));
      S.s2cos.setAttribute('opacity', seg(t, 11.4, 12.2).toFixed(3));
      S.s2why.setAttribute('opacity', seg(t, 12.6, 13.4).toFixed(3));
    }

    if (a3 > 0.002) {
      var k = seg(t, 17.4, 20.0);
      S.s3pairs.forEach(function (p) {
        var mx = (p.jx + p.rx) / 2, my = (p.jy + p.ry) / 2;
        var f = p.pos ? 1 - 0.8 * k : 1 + 0.45 * k;
        var jx = mx + (p.jx - mx) * f, jy = my + (p.jy - my) * f, rx = mx + (p.rx - mx) * f, ry = my + (p.ry - my) * f;
        jx = Math.max(80, Math.min(556, jx)); rx = Math.max(80, Math.min(556, rx));
        jy = Math.max(116, Math.min(440, jy)); ry = Math.max(116, Math.min(440, ry));
        p.j.setAttribute('x', (jx - 11).toFixed(1)); p.j.setAttribute('y', (jy - 11).toFixed(1));
        p.r.setAttribute('cx', rx.toFixed(1)); p.r.setAttribute('cy', ry.toFixed(1));
        p.ln.setAttribute('x1', jx.toFixed(1)); p.ln.setAttribute('y1', jy.toFixed(1));
        p.ln.setAttribute('x2', rx.toFixed(1)); p.ln.setAttribute('y2', ry.toFixed(1));
      });
      S.p3.setAttribute('opacity', seg(t, 16.6, 17.4).toFixed(3));
      S.s3neg.setAttribute('opacity', seg(t, 20.4, 21.2).toFixed(3));
    }

    if (a4 > 0.002) {
      S.s4bars.forEach(function (it) {
        var st = 24.6 + it.si * 1.8 + it.k * 0.25;
        it.bar.setAttribute('width', (it.w * seg(t, st, st + 0.6)).toFixed(1));
        it.lbl.setAttribute('opacity', seg(t, st + 0.4, st + 0.8).toFixed(3));
      });
      S.s4note.setAttribute('opacity', seg(t, 28.6, 29.4).toFixed(3));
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
