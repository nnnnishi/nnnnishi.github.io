/* aria: 約33秒のアニメーション。1000人中20件というデータを止めたまま成約率pを動かすと、このデータの出やすさが山形の尤度の曲線を描く。1000人で止める人と20件で止める人では高さが50倍違うが、そろえると曲線はぴったり重なる。一方p値は止め方で3.3%と2.1%に分かれる。 */
Teaser.start({day:60,bounds:[0,5.4,15.4,22.4,29,33.4],gate:5,
captions:[
'<span class="A">Aさん</span>は「1000人で止める」、<span class="B">Bさん</span>は「20件で止める」。ログは<b>同じ</b>。CVRの証拠も同じ？',
'<span class="D">20件</span>という事実は止めたまま、CVR p を動かす。その<span class="D">出やすさ</span>をなぞった曲線が<b>尤度</b>。',
'<span class="B">Bさん</span>の尤度は高さが50分の1。でも引き伸ばすと<span class="A">Aさん</span>の曲線に<b>ぴったり重なる</b>。',
'<b>p値</b>は「起きえた他のデータ」も足す。だから<span class="A">A</span>と<span class="B">B</span>で違い、2.5%の判定が割れる。',
'尤度は<b>データを止めて、母数を動かす</b>。<span class="A">A</span>も<span class="B">B</span>も同じ形なので、CVRどうしの比べ方も同じ。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,M=Math,lf=[0];for(i=1;i<=2000;i++)lf.push(lf[i-1]+M.log(i));
var bin=S.bin=function(n,k,p){return M.exp(lf[n]-lf[k]-lf[n-k]+k*M.log(p)+(n-k)*M.log(1-p))}; // 二項
var nb=S.nb=function(m,p){return p*bin(m-1,19,p)}; // 20件目が m 人目に出る
// 場面1：同じログ
var q=S.q=el('g',{},svg),r=H.rng(21),T=S.T=[];for(i=0;i<19;i++)T.push(r()*.97);T.push(1);
S.st=[['A','a','Aさん','1000人で止める',62],['B','b','Bさん','20件で止める',158]].map(function(d){var g=el('g',{},q),y=d[4],o={k:[]};
 tx(g,20,y-22,d[2],d[0]+' h','start');tx(g,88,y-23,d[3],d[0]+' b','start');
 el('line',{x1:20,x2:340,y1:y+12,y2:y+12,style:'stroke:var(--line)','stroke-width':14},g);
 o.l=el('line',{x1:20,x2:20,y1:y+12,y2:y+12,'class':'l'+d[1],'stroke-width':14,'stroke-opacity':.3},g);
 T.forEach(function(u){o.k.push(el('line',{x1:20+320*u-1,x2:20+320*u-1,y1:y+3,y2:y+21,'class':'ld','stroke-width':3},g))});
 o.t=tx(g,340,y-22,'','b','end');return o});
S.qq=el('g',{},q);tx(S.qq,180,232,'2人のログは1行も違わない','b');tx(S.qq,180,264,'CVRについて分かることは','');tx(S.qq,180,286,'同じ？　違う？','');
// 場面2：上は件数の分布、下は p の関数
var a=S.a=el('g',{},svg),K=S.K=function(k){return 40+6*k},P=S.P=function(p){return 40+5800*p};
tx(a,14,20,'1000人中の成約件数の確率','A b','start');
S.bar=el('path',{'class':'la','stroke-width':4.4,'stroke-opacity':.4,fill:'none'},a);
el('line',{x1:36,x2:352,y1:128,y2:128,'class':'li','stroke-width':1.2},a);[0,10,30,40,50].forEach(function(k){tx(a,K(k),144,''+k,'s')});tx(a,K(20),145,'20件','D b');
S.hit=el('line',{x1:K(20),x2:K(20),y1:128,'class':'ld','stroke-width':5},a);
S.cp=el('line',{'class':'ld','stroke-width':5},a);S.ln=el('path',{'class':'ld',fill:'none','stroke-width':1.5,'stroke-dasharray':'3 4'},a);
S.cu=el('path',{fill:'none','class':'la','stroke-width':3},a);
tx(a,14,176,'20件の尤度','A b','start');
el('line',{x1:36,x2:352,y1:262,y2:262,'class':'li','stroke-width':1.2},a);[0,1,2,3,4,5].forEach(function(k){tx(a,P(k/100),285,k+'%','s')});
S.kn=el('circle',{cy:262,r:8,style:'fill:var(--ink)'},a);S.pt=tx(a,350,184,'','h','end');
// 場面3・5：2人の尤度を重ねる
var b=S.b=el('g',{},svg),Y=S.Y=function(v,h){return 250-h*v};
var LA=S.LA=function(p){return bin(1000,20,p)},LB=S.LB=function(p){return nb(1000,p)};
S.ca=el('path',{'class':'la fa','fill-opacity':.15,'stroke-width':6,'stroke-opacity':.5},b);S.cb=el('path',{'class':'lb',fill:'none','stroke-width':2.5,'stroke-dasharray':'7 5'},b);
el('line',{x1:36,x2:352,y1:250,y2:250,'class':'li','stroke-width':1.2},b);[0,1,2,3,4,5].forEach(function(k){tx(b,P(k/100),268,k+'%','s')});tx(b,350,288,'CVR p','s','end');
S.ta=tx(b,350,0,'','A b','end');S.tb=tx(b,350,0,'','B b','end');S.mg=tx(b,350,0,'','B h','end');
S.rt=el('g',{},b);[2,3].forEach(function(k){el('line',{x1:P(k/100),x2:P(k/100),y1:250,y2:Y(LA(k/100),2200),'class':'ld','stroke-width':4},S.rt)});tx(S.rt,P(.03)+12,196,'2%は3%の 7.0倍','D b','start');tx(S.rt,P(.03)+12,215,'2人とも同じ比','D','start');
// 場面4：p=3% のもとでの「起きえたデータ」
var c=S.c=el('g',{},svg);tx(c,180,20,'もし本当のCVRが3%なら','b');
var XA=S.XA=function(k){return 30+6*k},XB=S.XB=function(m){return 30+.24*(m-200)},d='';
for(i=8;i<=52;i++)d+='M'+XA(i)+',130V'+(130-900*bin(1000,i,.03)).toFixed(1);S.dA=d;el('path',{d:d,'class':'la','stroke-width':4.4,'stroke-opacity':.3,fill:'none'},c);
S.fA=el('path',{'class':'ld','stroke-width':4.4,fill:'none'},c);el('line',{x1:20,x2:350,y1:130,y2:130,'class':'li','stroke-width':1.2},c);
tx(c,350,50,'A：1000人中の件数','A b','end');tx(c,XA(20),147,'20件','D b');tx(c,XA(30),147,'30件','s');
S.B=function(m){return 256-26000*nb(m,.03)};S.gB=function(m0,m1,n){var s='',i,m;for(i=0;i<=n;i++){m=M.round(m0+(m1-m0)*i/n);s+=(i?'L':'M')+XB(m).toFixed(1)+','+S.B(m).toFixed(1)}return s};
el('path',{d:S.gB(250,1500,90),'class':'lb fb','fill-opacity':.15,'stroke-width':2,'stroke-opacity':.6},c);
S.fB=el('path',{'class':'fd'},c);el('line',{x1:20,x2:350,y1:256,y2:256,'class':'li','stroke-width':1.2},c);
tx(c,14,176,'B：20件までの人数','B b','start');tx(c,XB(1000),273,'1000人','D b');tx(c,XB(500),273,'500人','s');
S.pA=tx(c,14,96,'','D h','start');S.pB=tx(c,350,226,'','D h','end');S.vA=tx(c,14,116,'棄却できない','s','start');S.vB=tx(c,350,244,'棄却','s','end');
S.z=tx(c,180,293,'端まで足した確率が p値（片側）','b');
S.e=el('g',{},b);S.mini=[0,1].map(function(j){var x=j?200:36,g=el('g',{},S.e),k=j?'b':'a';tx(g,x,20,j?'B 20件で止める':'A 1000人で止める',(j?'B':'A')+' b','start');
 el('line',{x1:x,x2:x+130,y1:36,y2:36,'class':'l'+k,'stroke-width':11,'stroke-opacity':.3},g);T.forEach(function(u){el('line',{x1:x+130*u-.7,x2:x+130*u-.7,y1:29,y2:43,'class':'ld','stroke-width':1.8},g)});
 var w=H.arrow(g,k);w.set(j?256:110,50,j?186:142,82);return g});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,M=Math,K=S.K,P=S.P,i,d='';
op(S.q,1-s(t,5.3,5.7));var u=M.max(0,M.min(1,(t-.6)/2.4));S.st.forEach(function(o){o.l.setAttribute('x2',20+320*u);var n=0;S.T.forEach(function(v,i){var on=v<=u+1e-6;n+=on;op(o.k[i],on?1:0)});o.t.textContent=M.round(1000*u)+'人・'+n+'件'});op(S.qq,s(t,3.3,3.9));
// p を動かす
op(S.a,H.io(t,5.7,6.2,15,15.4));var p=.008+(.045-.008)*s(t,6.8,12.4)-.025*s(t,12.7,14),far=M.min(p<.045&&t>12.4?.045:p,.045),h=700,L=h*S.LA(p);
if(t>5.6&&t<15.5){for(i=0;i<=52;i++){var y=h*S.bin(1000,i,p);if(y>.3&&i!=20)d+='M'+K(i)+',128v'+(-y).toFixed(1)}S.bar.setAttribute('d',d||'M0,0');
S.hit.setAttribute('y2',(128-L).toFixed(2));S.cp.setAttribute('x1',P(p));S.cp.setAttribute('x2',P(p));S.cp.setAttribute('y1',262);S.cp.setAttribute('y2',(262-L).toFixed(2));
S.kn.setAttribute('cx',P(p));S.pt.textContent='p ＝ '+(100*p).toFixed(1)+'%';
S.cu.setAttribute('d',H.curve(function(x){return 262-h*S.LA((x-40)/5800)},P(.008),P(far),90));op(S.ln,0)}
// 2人の尤度
var e=t>27,H1=e?1450:2200,g=e?1:s(t,17.4,20),f=function(L,k){return H.curve(function(x){return S.Y(k*L(M.max(1e-6,(x-40)/5800)),H1)},P(0),P(.052),130)};
op(S.b,e?s(t,29.2,29.8):H.io(t,15.6,16.1,22,22.4));if(t>15.5&&t<22.5||t>29.1){S.ca.setAttribute('d',f(S.LA,1)+'z');S.cb.setAttribute('d',f(S.LB,M.pow(50,g)))}
S.ta.setAttribute('y',e?150:76);S.ta.textContent='実線 A';S.tb.setAttribute('y',e?170:98);S.tb.textContent=e?'点線 B（×50）':'点線 B';op(S.tb,e?1:s(t,16.3,16.8));
S.mg.setAttribute('y',e?198:128);S.mg.textContent=e?'':'×'+M.round(M.pow(50,g));op(S.mg,s(t,16.9,17.3));op(S.rt,e?0:s(t,20.2,20.8));op(S.e,e?1:0);
// p値
op(S.c,H.io(t,22.5,23,28.6,29));if(t<22.4||t>29.1)return;var z=s(t,23.6,26),lo=20-12*z,sa=0,sb=0;d='';
for(i=20;i>=0;i--){var v=S.bin(1000,i,.03),w=M.max(0,M.min(1,i-lo+(i==20?1:0)));if(z>=1)w=1;sa+=v*w;if(i>=8&&w>0)d+='M'+S.XA(i)+',130v'+(-900*v*w).toFixed(1)}
S.fA.setAttribute('d',d||'M0,0');var m1=1000+500*z;for(i=1000;i<=(z>=1?2000:m1);i++)sb+=S.nb(i,.03);
S.fB.setAttribute('d',S.gB(1000,m1,30)+'V256H'+S.XB(1000)+'z');S.pA.textContent=(100*sa).toFixed(1)+'%';S.pB.textContent=(100*sb).toFixed(1)+'%';op(S.vA,s(t,26,26.5));op(S.vB,s(t,26,26.5));op(S.z,s(t,24,24.5))}});
/* aria: 約33秒のアニメーション。1000人の成約ログを消しても、合計20件という集計だけから、くじ引きで本物と区別のつかないログを作り直せる。4人の例では、成約率pを動かすと合計の分布は変わるが、合計が2人のときの6通りの並びはいつも6分の1ずつのまま。だから合計は十分統計量である。 */
Teaser.start({day:61,bounds:[0,5.4,14.2,22,28.8,33.2],gate:5,
captions:[
'1000人の成約<span class="D">ログ</span>を消してしまい、残ったのは<span class="A">「20件」</span>だけ。CVRの情報はどれだけ失われた？',
'<span class="A">20件</span>を1000席に<b>くじ引き</b>で置き直す。CVRを知らないまま、<span class="D">見分けのつかないログ</span>が作れる。',
'<span class="B">p</span> を動かすと、<span class="A">合計</span>の分布は変わる。でも合計が2人のときの<span class="D">並び</span>は、<b>いつも<span style="white-space:nowrap">6分の1</span>ずつ</b>。',
'並びの出番は<b>モデルの点検</b>。20件中15件以上が前半に偏る確率は、<span class="B">p</span> を知らなくても2.0%。',
'全員が同じ <span class="B">p</span> で独立に成約するなら、<span class="B">p</span> が効くのは<span class="A">合計</span>まで。並びは<b>ただのくじ引き</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,M=Math;
// 1000席：50×20、1席6px
function grid(p,x,y,s){var d='';for(var k=0;k<20;k++)d+='M'+(x+s/2)+','+(y+s*(k+.5))+'h'+(49*s+.1);el('path',{d:d,fill:'none',style:'stroke:var(--line)','stroke-width':s*.62,'stroke-linecap':'round','stroke-dasharray':'0 '+s},p)}
var pos=S.pos=function(k,x,y,s){return[x+s*(k%50+.5),y+s*(M.floor(k/50)+.5)]};
var r=H.rng(18);S.draw=function(q){var o=[],u={};while(o.length<20){var k=M.floor(1000*q());if(!u[k]){u[k]=1;o.push(k)}}return o};
S.L0=S.draw(r);S.L=[S.draw(r),S.draw(r),S.draw(r)];
function dots(p,n,c){var o=[];for(var k=0;k<n;k++)o.push(el('circle',{r:3.7,'class':c||'fd'},p));return o}
// 場面1・2：上＝本物、中央＝集計、下＝作り直し
var g=S.g=el('g',{},svg);S.g1=el('g',{},g);grid(S.g1,30,24,6);S.h1=tx(S.g1,30,16,'本物のログ','b','start');tx(S.g1,330,16,'1点＝成約した人','s','end');
S.gh=dots(S.g1,20);S.gh.forEach(function(e,k){var q=pos(S.L0[k],30,24,6);e.setAttribute('cx',q[0]);e.setAttribute('cy',q[1])});
S.g2=el('g',{},g);grid(S.g2,30,176,6);S.h2=tx(S.g2,330,168,'','D b','end');
S.box=el('g',{},g);el('rect',{x:24,y:148,width:100,height:25,rx:8,'class':'fa','fill-opacity':.15},S.box);S.bn=tx(S.box,74,166,'合計 20件','A b');
S.fl=dots(g,20);
S.ask=el('g',{},g);tx(S.ask,180,214,'CVRの推定に使える情報は？','b');tx(S.ask,180,244,'ほとんど失われた？','');tx(S.ask,180,268,'少しだけ？　まったく減っていない？','');
// 場面3：4人の例
var c=S.c=el('g',{},svg);tx(c,14,20,'4人だけの例','b','start');S.pt=tx(c,346,22,'','B h','end');
el('line',{x1:200,x2:340,y1:40,y2:40,style:'stroke:var(--line)','stroke-width':5,'stroke-linecap':'round'},c);S.kn=el('circle',{cy:40,r:8,'class':'fb'},c);
tx(c,14,52,'合計の分布','A b','start');S.tb=[];
el('line',{x1:20,x2:340,y1:128,y2:128,'class':'li','stroke-width':1.2},c);
for(i=0;i<5;i++){S.tb.push(el('rect',{x:34+62*i,width:44,'class':'fa','fill-opacity':i==2?.75:.3},c));tx(c,56+62*i,145,i+'人',i==2?'A b':'s')}
tx(c,14,176,'合計2人のときの並び','D b','start');tx(c,346,176,'動かない','D b','end');
S.pr=[];['1100','1010','1001','0110','0101','0011'].forEach(function(w,k){var x=36+56*k-4;
 w.split('').forEach(function(b,j){el('circle',{cx:x+4+9*j,cy:272,r:3.6,'class':b=='1'?'fd':'',style:b=='1'?'':'fill:var(--line)'},c)});
 S.pr.push(el('rect',{x:x,width:35,'class':'fd','fill-opacity':.55},c))});
el('line',{x1:20,x2:352,y1:260,y2:260,'class':'li','stroke-width':1.2},c);S.fr=tx(c,180,293,'','b');
// 場面4：前半の件数
var a=S.a=el('g',{},svg);grid(a,30,24,6);tx(a,30,16,'前半500人','b','start');S.ac=tx(a,330,16,'','D b','end');
el('rect',{x:27,y:23,width:306,height:61,rx:4,'class':'fd','fill-opacity':.1},a);S.ad=dots(a,20);
var X=S.X=function(k){return 40+14*k};S.hb=[];for(i=0;i<=20;i++)S.hb.push(el('rect',{x:X(i)-5.5,width:11,'class':i>14?'fd':'','fill-opacity':i>14?.9:1,style:i>14?'':'fill:var(--line)'},a));
el('line',{x1:26,x2:334,y1:254,y2:254,'class':'li','stroke-width':1.2},a);[0,5,10,15,20].forEach(function(k){tx(a,X(k),271,''+k,k==15?'D b':'s')});
S.at=tx(a,30,170,'','b','start');S.ap=el('g',{},a);tx(S.ap,340,212,'15件以上','D b','end');tx(S.ap,340,235,'2.0%','D h','end');tx(a,180,291,'前半500人に入った件数','s');
// くじ引き2000回で前半500人に入った件数（36進1文字ずつ）。H.rng(21) で計算した結果
S.H='dabcb6e9559db6bdcb9a8bacccb995adaa9cc9a86a9cb8a789db99da9b78c98a89d6abcbab99bda86ba9abad9bb8aadb6aa87acb9a8a8acccbbc857c89dc9aa8a8898adc6a98bca9b9ae97a98e7abcbfabaa78b97fad6b767bbb796bacb9eed8bcb79a8c9ce9abbb9baffcc9adbb99daa9cbb8c9b9ba9ab89cdbcd8aa9a898b77aaagdae8b7b9ac6699f888d6ecfab8d6acaae7dc9b9bc77b7b6888b8abd8a8b8cdda8ac8b99becacdaaaa7695bd799989b499d9ece699bab68cb49cb8b8aa78ab7f99ca9bed8aade7fa68e5cbba99b99c9999d79a9ca98a8gefe9a889aa9b9ab975c7e6ccda6999daa89aabe9a8adfd8e8aa79bec8a879cd6ceeec9a7cdeedca8bac94b98c99a6d9aabcfadcd5b999a99798cga6bdabc9cabea9bb89a989878ca9b7g8a9ad99cc7baf9b8b7adf9bd7abd96baac98bcdba8acbb9687a95aabcabcca9697d8d98a87d89a78dc8c78becaba8daa8b9999c6deb8bbada8b699da88cad8a8b9ba689b9cdbdc875d8c995b7b8bbbcb8ac8a8bdb68b58ca9bac98a7caca8a99bfb98aa59c99fdbdc98da969b9acecca997ca8c8abb7caa98a9accb8a978bffbb677dc84bbd7b9bbd8c996b9b7c9fdd9959b9d9af9ca9e9b47bcc987e9c698aa8a898d998999b999d6c69b697ce9a6a8aaebb77bb7fc8a98dbdbca8aad8a7679b5ae979a9aba99d9bbbaab96ac89ab9c8adb99baa878a9ea8ac6a7da9ccada9bd768ab8ecb98caa5cb79db8999b7774d7baca9ba86ac5baacgcbda98ba79cae67bacaaa7baa7d9abacab79e7a8e87babccb9bc89bcacc998ecaa9d8c9c9fa9acb6b8cebeadcc9b69cc76afaa789b4bcfa8dc796cdbbc99c98bacc8acabc9bdb9cbfcb7dbacbaadaadc87fb8a9ddcadcae69bc9cb9a87ebgb77ac5cadecebb9a8da8baac8ea9a8bd87bacd89acb87ddb9cbb9cb8b8caab9ad98a8abdd8bcd7eabc9a8a79a7dce78bcc98db99afecabbd9abf89bdcca4c8cbb68a8aabb6bb8a9bb95898accaa8caa99b8d88bd78acaca8c8779c95888ac7ae89b9989bebcadc88a9baccaacdd9acc96d797b888aag9a59b8998dba9c9aab88b9d9dd99a86ceacb9b9ccd75aa96996ae5848aa68c6acad97ba8bbcab9bb9ba8a6cc7ad67988aba8bc88abbc69b6abc888ba879abca897e89adaaccb7a49ad99a9ac6974ac8bbc8dabe9dd9cca88b7884dbca76a9d8abaacbdbcdbbdacd9b8aba8a6c7c89acbb5b9da96c99bb9dad79c678899ba7bcc999caba9bca56588abbcaafabb8c99aa98b5b8bbada9d8aa7b7adbb6c896abc866c8dabacc8d9b99c7f7a6de6gb7aa896ba9ac8d98d6a9c78fb7bdca4ca9bca7ddbc88eab9aa6aace9b82a98c88ca7bb98abfbca9cdebabb994bba88c7da9b9c7e9ada99aacb8d6dba9dc9abccca9abcbcab98b9c7cac89';
r=H.rng(5);S.R=[S.draw(r),S.draw(r),S.draw(r)];S.O=[];var f=0,b=0;while(f<15||b<5){j=M.floor(1000*r());if(S.O.indexOf(j)<0){if(j<500&&f<15){f++;S.O.push(j)}else if(j>=500&&b<5){b++;S.O.push(j)}}}
// 場面5
var e=S.e=el('g',{},svg);el('circle',{cx:50,cy:62,r:28,'class':'fb','fill-opacity':.18},e);tx(e,50,69,'p','B h');
S.a1=H.arrow(e,'b');el('rect',{x:166,y:40,width:128,height:44,rx:10,'class':'fa','fill-opacity':.18},e);tx(e,230,69,'合計 20件','A h');tx(e,122,48,'左右する','B b');
S.a2=H.arrow(e,'d');tx(e,246,122,'くじ引き','D b','start');tx(e,246,142,'p は出てこない','s','start');
S.a3=el('g',{},e);el('path',{d:'M50,94V128',fill:'none','class':'li','stroke-width':2.5,'stroke-dasharray':'5 5'},S.a3);el('path',{d:'M42,104l16,16M58,104l-16,16','class':'li','stroke-width':3},S.a3);tx(S.a3,68,118,'届かない','s','start');
grid(e,30,156,6);tx(e,30,148,'並び','D b','start');S.ed=dots(e,20);S.ed.forEach(function(d,k){var q=pos(S.L[2][k],30,156,6);d.setAttribute('cx',q[0]);d.setAttribute('cy',q[1])});
tx(e,180,294,'合計 ＝ 十分統計量','A b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,M=Math,i;
// 本物 → 合計だけ残る → くじ引きで3回作り直す
op(S.g,1-s(t,14,14.4));var bk=s(t,11.4,12.1);S.gh.forEach(function(e){op(e,bk)});S.h1.textContent=t<1.6||t>11.4?'本物のログ':'本物のログ（消えた）';op(S.h1,1-s(t,1.4,1.6)+s(t,1.6,2)-s(t,11.1,11.4)+s(t,11.4,11.8));op(S.ask,s(t,3.5,4.1)*(1-s(t,5.3,5.7)));op(S.g2,s(t,5.7,6.2));
op(S.box,s(t,2.2,2.8));var a=t<7.9?0:t<9.7?1:2,t0=[6.2,8,9.8][a],dn=0;
S.fl.forEach(function(e,k){var x,y,o=1,b=[74,160],q;
 if(t<5.5){q=S.pos(S.L0[k],30,24,6);var z=s(t,1.3+.03*k,2.2+.03*k);x=q[0]+(b[0]-q[0])*z;y=q[1]+(b[1]-q[1])*z;o=z>=1?0:t<.3?s(t,0,.3):1}
 else{q=S.pos(S.L[a][k],30,176,6);var z=s(t,t0+.02*k,t0+.7+.02*k);x=b[0]+(q[0]-b[0])*z;y=b[1]+(q[1]-b[1])*z;o=z<=0?0:a<2?1-s(t,t0+1.5,t0+1.75):1;dn+=z>=1}
 e.setAttribute('cx',x.toFixed(1));e.setAttribute('cy',y.toFixed(1));op(e,o)});
S.h2.textContent=t>11.6?'作り直したログ':'くじ引き '+(a+1)+'回目';op(S.h2,s(t,6,6.4));
// 4人の例：p を動かす
op(S.c,H.io(t,14.3,14.9,21.7,22.1));var p=.3+.3*s(t,15.6,17.6)-.4*s(t,18,20)+.1*s(t,20.2,20.8),C=[1,4,6,4,1],q=1-p;
S.pt.textContent='p ＝ '+p.toFixed(2);S.kn.setAttribute('cx',200+140*p);
S.tb.forEach(function(e,i){var h=150*C[i]*M.pow(p,i)*M.pow(q,4-i);h=h*.72;e.setAttribute('height',h.toFixed(1));e.setAttribute('y',(128-h).toFixed(1))});
var one=p*p*q*q,all=6*one;S.pr.forEach(function(e){var h=420*one/all;e.setAttribute('height',h);e.setAttribute('y',260-h)});
S.fr.textContent=one.toFixed(4)+' ÷ '+all.toFixed(4)+' ＝ 1/6';
// 前半の件数：くじ引きで作る → 実際のログ
op(S.a,H.io(t,22.1,22.6,28.5,28.9));var n=M.round(2000*M.pow(s(t,23,26),1.5)),cn=[],m=0;for(i=0;i<=20;i++)cn.push(0);for(i=0;i<n;i++)cn[parseInt(S.H[i],36)]++;
var u=n<40?4:M.min(4,74*5.6/n);S.hb.forEach(function(e,i){var h=u*cn[i];e.setAttribute('height',h.toFixed(1));e.setAttribute('y',(254-h).toFixed(1))});
var ob=t>=26.1,L=ob?S.O:S.R[M.min(2,M.floor(M.max(0,t-23)/.9))];S.ad.forEach(function(e,k){var q=S.pos(L[k],30,24,6);if(L[k]<500)m++;e.setAttribute('cx',q[0]);e.setAttribute('cy',q[1])});
S.ac.textContent=(ob?'点検するログ：':'くじ引き：')+m+'件';S.at.textContent='くじ引き ×'+n+'回';op(S.ap,s(t,26.3,26.9));
op(S.e,s(t,28.9,29.5));S.a1.set(84,62,84+76*s(t,29.3,29.9),62);S.a2.set(230,88,230,88+62*s(t,29.9,30.5));op(S.a2.g,s(t,29.8,30));op(S.a3,s(t,30.4,31))}});
/* aria: 約34秒のアニメーション。5人の購入額の内訳を、合計20万円のまま入れ替える。指数分布と思ったときの尤度の曲線は動かず平均4.0万円のまま、対数正規分布と思ったときの曲線は6.4万円から3.3万円へ動く。残すべき要約が、前は合計、後は対数の合計だからである。 */
Teaser.start({day:62,bounds:[0,5,15.5,23,29.5,34],gate:4.6,
captions:[
'<span class="A">組1</span>と<span class="B">組2</span>の購入額は、どちらも合計20万円。<b>平均購入額</b>の推定には、合計だけ残せば十分？',
'合計20のまま中身を入れ替える。<b>指数分布</b>の<span class="D">尤度</span>は動かず、<b>対数正規</b>の<span class="D">尤度</span>は動く。',
'<b>指数分布</b>が見るのは金額の和。<b>対数正規</b>が見るのは<span class="D">対数の和</span>で、15万円も2.7にしかならない。',
'尤度を「母数と絡む部分」と「母数なし」に切り離す。<span class="D">絡んだデータの形</span>が、残すべき要約。',
'同じデータでも、<span class="D">残すべき要約</span>はモデルで変わる。それは<b>尤度の式</b>から読める。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx;
var G1=S.G1=[1,1,1,2,15],G2=S.G2=[3,3,4,5,5],sum=function(a,f){return a.reduce(function(s,v){return s+f(v)},0)};
// 平均購入額 M の尤度（最大を1にそろえる）。指数分布と、対数の標準偏差が1の対数正規
S.hat=function(a){return Math.exp(sum(a,Math.log)/5+.5)};
var LE=function(M){return Math.pow(4/M,5)*Math.exp(5-20/M)},LN=function(h){return function(M){return Math.exp(-2.5*Math.pow(Math.log(M/h),2))}};
var X=S.X=function(M){return 30+25*M};
S.path=function(f,b,h){return H.curve(function(x){return b-h*f((x-30)/25)},36,342,100)};S.LE=LE;S.LN=LN;
// 5人ぶんの帯
function row(p,c){var r=[];for(var i=0;i<5;i++)r.push([el('rect',{'class':c?'f'+c+' l'+c:'li',style:c?'':'fill:var(--line)','fill-opacity':c?.22:.55,'stroke-width':1.5},p),tx(p,0,0,'','b')]);return r}
S.lay=function(r,w,lab,x,y,h,gap){for(var i=0;i<5;i++){var e=r[i][0],W=Math.max(.01,w[i]);e.setAttribute('x',x.toFixed(1));e.setAttribute('width',W.toFixed(1));e.setAttribute('y',y);e.setAttribute('height',h);
 r[i][1].setAttribute('x',(x+W/2).toFixed(1));r[i][1].setAttribute('y',y+h/2+5);r[i][1].textContent=lab[i];H.op(r[i][1],H.seg(W,9,13));H.op(e,H.seg(W,0,3));x+=W+gap}};
// 場面1・3
var q=S.q=el('g',{},svg);
S.t1=tx(q,30,62,'組1','A b','start');S.t2=tx(q,30,152,'組2','B b','start');
S.r1=row(q,'a');S.r2=row(q,'b');
S.s1=tx(q,0,0,'','A h','end');S.s2=tx(q,0,0,'','B h','end');
S.qq=tx(q,180,254,'はい？　いいえ？　場合による？','b');S.qs=tx(q,180,280,'数字は1人ぶんの購入額（万円）','s');
S.m0=tx(q,180,30,'金額の長さで並べる → 指数分布が見る和','b');S.m1=tx(q,180,30,'対数の長さで並べる → 対数正規が見る和','D b');
S.mn=tx(q,180,254,'金額なら引き分け、対数なら2倍の差','b');S.ms=tx(q,180,280,'対数は自然対数。1万円は 0 になって消える','s');
// 場面2・5
var g=S.g=el('g',{},svg);S.b=el('g',{},g);
S.who=[tx(S.b,30,25,'組2の中身','B b','start'),tx(S.b,30,25,'組1の中身','A b','start')];tx(S.b,330,25,'合計はずっと20万円','b','end');
S.rm=row(S.b);
[[150,'指数分布なら'],[256,'対数正規（σ＝1）なら']].forEach(function(r){el('path',{d:'M30,'+r[0]+'H342',fill:'none','class':'li','stroke-width':1.2},g);tx(g,30,r[0]-70,r[1],'b','start')});
[4,8,12].forEach(function(v){tx(g,X(v),272,v+'万','s')});tx(g,30,272,'0','s');tx(g,186,292,'横：平均購入額　縦：尤度　点線：組2のとき','s');
S.gh=[el('path',{d:S.path(LE,150,58),fill:'none','class':'lb','stroke-width':2,'stroke-dasharray':'5 5'},g),el('path',{d:S.path(LN(S.hat(G2)),256,58),fill:'none','class':'lb','stroke-width':2,'stroke-dasharray':'5 5'},g)];
S.pk=[150,256].map(function(b){return el('line',{y1:b,y2:b-58,'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 4'},g)});
S.cv=[0,1].map(function(){return el('path',{fill:'none','class':'ld','stroke-width':3.5},g)});
S.nn=[tx(g,342,82,'','D h','end'),tx(g,342,188,'','D h','end')];
var e=S.e=el('g',{},svg);
[[150,'指数分布','残すのは 合計',LE,LE],[256,'対数正規','残すのは 対数の合計',LN(S.hat(G1)),LN(S.hat(G2))]].forEach(function(r,k){var y=r[0]-(k?6:36);
 el('path',{d:'M30,'+y+'H342',fill:'none','class':'li','stroke-width':1.2},e);
 el('path',{d:S.path(r[3],y,66),fill:'none','class':'la','stroke-width':k?3:6,'stroke-opacity':k?1:.55},e);el('path',{d:S.path(r[4],y,66),fill:'none','class':'lb','stroke-width':3,'stroke-dasharray':k?'':'8 6'},e);
 tx(e,342,y-52,r[1],'b','end');tx(e,180,y+(k?40:28),r[2],'D h')});
tx(e,X(S.hat(G1))-4,266,'組1 3.3万','A b');tx(e,X(S.hat(G2))+10,266,'組2 6.4万','B b');tx(e,342,82,'組1と組2が重なる','s','end');
// 場面4：式を2つに切り離す
var f=S.f=el('g',{},svg);
function sup(p,a){a.forEach(function(s){el('tspan',s[1]?{'baseline-shift':'super','font-size':'72%','class':s[2]||''}:{'class':s[2]||''},p,s[0])})}
S.fl=[];S.fr=[];S.hl=[];
[[60,'指数分布',[['λⁿ e'],['−λ ',1],['Σx',1,'k']],'1'],[200,'対数正規（σは既知）',[['e'],['(m ',1],['Σlog x',1,'k'],[' − nm²/2)/σ²',1]],'m なし']].forEach(function(r,k){
 var L=el('g',{},f),R=el('g',{},f),y=r[0];S.fl.push(L);S.fr.push(R);
 tx(f,14,y-16,r[1],'b','start');
 el('rect',{x:14,y:y,width:210,height:56,rx:6,'class':'fd ld','fill-opacity':.14,'stroke-width':1.6},L);
 var t=tx(L,119,y+37,'','h');sup(t,r[2]);t.querySelectorAll('.k').forEach(function(z){z.style.fill='var(--warm)'});
 el('rect',{x:224,y:y,width:82,height:56,rx:6,'class':'li',style:'fill:var(--line)','fill-opacity':.45,'stroke-width':1.6},R);tx(R,265,y+36,r[3],k?'b':'h');
 S.hl.push(tx(f,14,y+79,k?'残すのは Σlog x（対数の合計）':'残すのは Σx（合計）','D b','start'))});
S.h1=tx(f,119,26,'母数と絡む','b');S.h2=tx(f,265,26,'母数なし','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,V=function(a){return a.map(function(v){return ''+v})};
var k3=s(t,15.4,16),m=s(t,17.4,19.4); // m：金額の長さ → 対数の長さ
op(S.q,Math.max(1-s(t,5,5.5),io(t,15.5,16.1,22.9,23.4)));
var gap=k3>0?0:9*(1-s(t,1.9,3)),y1=72,y2=162;
function put(r,g,y,T){var w=g.map(function(v){return 14*v*(1-m)+40*Math.log(v)*m}),lab=g.map(function(v){return m<.5?''+v:Math.log(v).toFixed(1)});S.lay(r,w,lab,30,y,34,gap);
 var tot=g.reduce(function(a,v){return a+Math.log(v)},0);T.textContent='合計 '+(m<.5?'20':tot.toFixed(1));T.setAttribute('x',326);T.setAttribute('y',y-9);op(T,k3>0?1-s(m,.2,.45)+s(m,.55,.9):s(t,2.8,3.4))}
put(S.r1,S.G1,y1,S.s1);put(S.r2,S.G2,y2,S.s2);
op(S.qq,s(t,3.3,3.9)*(1-k3));op(S.qs,s(t,.2,.8)*(1-k3));op(S.m0,k3*(1-s(t,17.2,17.6)));op(S.m1,s(t,17.7,18.2));op(S.mn,s(t,20,20.6));op(S.ms,s(t,18.6,19.2));
// 場面2：中身を入れ替える
op(S.g,io(t,5.4,6,15.4,15.9));var u=s(t,8,12.6),g=S.G2.map(function(v,j){return v+(S.G1[j]-v)*u}),h=S.hat(g);
S.lay(S.rm,g.map(function(v){return 15*v}),g.map(function(v){return ''+Math.round(v)}),30,33,23,0);var L=Math.max(1-s(u,0,.03),s(u,.97,1));S.rm.forEach(function(e){op(e[1],L)}); // 途中の丸めた数字は見せない

op(S.who[0],1-s(t,8,8.6));op(S.who[1],s(t,12,12.6));
S.cv[0].setAttribute('d',S.path(S.LE,150,58));S.cv[1].setAttribute('d',S.path(S.LN(h),256,58));
[4,h].forEach(function(v,j){S.pk[j].setAttribute('x1',S.X(v));S.pk[j].setAttribute('x2',S.X(v));S.nn[j].textContent='推定 '+v.toFixed(1)+'万円'});
S.gh.forEach(function(e){op(e,s(t,8,8.6))});
// 場面4
op(S.f,io(t,23.3,23.9,29.4,29.9));var d=s(t,24.8,26);S.fr.forEach(function(e){e.setAttribute('transform','translate('+(38*d).toFixed(1)+',0)');op(e,1-.35*d)});S.h2.setAttribute('x',265+38*d);
op(S.h1,s(t,24.8,25.6));op(S.h2,s(t,24.8,25.6));S.hl.forEach(function(e,j){op(e,s(t,26.4+.5*j,27+.5*j))});
op(S.e,s(t,29.8,30.6))}});
/* aria: 約33秒のアニメーション。平日と週末の注文額の山を離していくと、全体の標準偏差は2,000円から2,500円に伸びるのに、日別の標準偏差の平均は2,000円のまま。件数と和と二乗和なら縦に足すだけで2,500円に戻せる。 */
Teaser.start({day:63,bounds:[0,5.4,14.5,22.5,29,33.5],gate:5,
captions:[
'注文1,400万行を56行に集計し、明細は捨てた。あとで28日分のt検定をするなら、残す3列は①？ ②？',
'<span class="A">平日</span>と<span class="B">週末</span>の平均が離れると、<span class="D">全体の標準偏差</span>は伸びる。日別の標準偏差の平均は<b>伸びない</b>。',
'①なら<b>縦に足すだけ</b>。件数・和・二乗和の合計から、<span class="D">全体の標準偏差</span>がそのまま出る。',
'②を<b>平均して使う</b>と標準誤差が2割小さく出る。差のないA/Aテストの<span class="D">約12%</span>が「有意」になる。',
'残すのは、<span class="D">足し合わせても欠けない3列</span>。標準偏差を平均すると、日と日の差が消える。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 場面1
var q=S.q=el('g',{},svg);S.ln=[];for(i=0;i<22;i++)S.ln.push(el('rect',{x:90,width:180,height:2.6,'class':'fa','fill-opacity':.55},q));
S.l0=tx(q,180,150,'明細 1,400万行','A b');S.l1=tx(q,180,150,'28日 × 2群 ＝ 56行だけ','A b');
S.card=[[12,'残し方①',['件数','和','二乗和'],'28日分を足して使う'],[186,'残し方②',['件数','平均','標準偏差'],'28日分を平均して使う']].map(function(r){var g=el('g',{},q),x=r[0];
 el('rect',{x:x,y:172,width:162,height:116,rx:8,'class':'li',fill:'none','stroke-width':1.4},g);tx(g,x+81,194,r[1],'b');
 r[2].forEach(function(c,j){el('rect',{x:x+31,y:201+24*j,width:100,height:21,rx:4,style:'fill:var(--line)','fill-opacity':.6},g);tx(g,x+81,216.5+24*j,c)});tx(g,x+81,283,r[3],'s');return g});
// 場面2・5：2つの山（円）。平日と週末の注文は半々、どちらも標準偏差2,000円
var X=S.X=function(v){return 180+(v-6500)*.0235};S.B=158;
S.hump=function(c,k){return H.curve(function(x){var z=((x-180)/.0235+6500-c)/2000;return S.B-k*Math.exp(-z*z/2)},27,333,90)};
S.mix=function(d,k){return H.curve(function(x){var v=(x-180)/.0235;return S.B-k*(Math.exp(-Math.pow((v+d)/2000,2)/2)+Math.exp(-Math.pow((v-d)/2000,2)/2))},27,333,90)};
var g=S.g=el('g',{},svg);S.fill=el('path',{'class':'fd','fill-opacity':.16},g);S.ca=el('path',{fill:'none','class':'la','stroke-width':2.5},g);S.cb=el('path',{fill:'none','class':'lb','stroke-width':2.5},g);S.cm=el('path',{fill:'none','class':'ld','stroke-width':3.5},g);
el('path',{d:'M27,158H333',fill:'none','class':'li','stroke-width':1.2},g);
S.la=tx(g,0,176,'','A b');S.lb=tx(g,0,176,'','B b');S.lm=tx(g,180,28,'28日分の全体（注文は平日と週末で半々）','D b');
S.bars=el('g',{},g);
S.k0=tx(S.bars,27,204,'日別の標準偏差を平均','b','start');el('rect',{x:27,y:212,width:160,height:16,style:'fill:var(--sub)','fill-opacity':.6},S.bars);tx(S.bars,199,227,'2,000円','h','start');
S.k1=tx(S.bars,27,254,'全体の標準偏差','D b','start');S.bd=el('rect',{x:27,y:262,height:16,'class':'fd'},S.bars);S.nd=tx(S.bars,0,277,'','D h','start');
S.gap=el('line',{x1:187,x2:187,y1:206,y2:284,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},S.bars);
// 場面3：3列の表（千円、各100件）
var c=S.c=el('g',{},svg),C=[112,196,290];tx(c,14,32,'千円','s','start');['件数','和','二乗和'].forEach(function(n,j){tx(c,C[j],32,n,'b')});
S.D=[[100,500,2900],[100,800,6800]];S.fly=[];
S.D.forEach(function(r,k){var y=62+30*k;tx(c,14,y,k?'週末':'平日',k?'B b':'A b','start');r.forEach(function(v,j){var f=function(){return tx(c,C[j],y,v.toLocaleString('en-US'),k?'B':'A')};f();S.fly.push([f(),y,k])})});
el('path',{d:'M14,106H342',fill:'none','class':'li','stroke-width':1.5},c);tx(c,14,136,'合計','D b','start');
S.sum=C.map(function(x){return tx(c,x,137,'','D h')});
S.p=el('g',{},c);tx(S.p,14,176,'二乗の平均 9,700÷200 ＝ 48.5','b','start');
var K=6.75,q2=42.25*K;el('rect',{x:14,y:186,width:48.5*K,height:20,style:'fill:var(--line)'},S.p);
S.p2=el('g',{},c);el('rect',{x:14,y:186,width:q2,height:20,style:'fill:var(--sub)','fill-opacity':.6},S.p2);tx(S.p2,14,226,'平均の二乗 (1,300÷200)² ＝ 42.25','s','start');
S.p3=el('g',{},c);el('rect',{x:14+q2,y:186,width:6.25*K,height:20,'class':'fd'},S.p3);tx(S.p3,341,226,'残り 6.25','D b','end');
S.p4=tx(c,180,266,'√6.25 ＝ 2.5千円 ＝ 2,500円','D h');S.p5=tx(c,180,288,'平日100件・週末100件の例（分散は件数で割る）','s');
// 場面4：z の分布と、ずれた境目
var z=S.z=el('g',{},svg),Z=S.Z=function(v){return 180+48*v},f=S.f=function(x){return 200-120*Math.exp(-Math.pow((x-180)/48,2)/2)};
S.tl=el('path',{'class':'fd','fill-opacity':.75},z);S.tr=el('path',{'class':'fd','fill-opacity':.75},z);
el('path',{d:H.curve(f,24,336,100),fill:'none','class':'li','stroke-width':2.5},z);el('path',{d:'M24,200H336',fill:'none','class':'li','stroke-width':1.2},z);
S.gl=[-1,1].map(function(k){return el('line',{x1:Z(1.96*k),x2:Z(1.96*k),y1:142,y2:206,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},z)});
S.vl=[0,1].map(function(){return el('line',{y1:118,y2:206,'class':'ld','stroke-width':3},z)});
tx(z,180,34,'差のないA/Aテストの検定統計量','b');S.se=tx(z,180,222,'','b');S.zn=tx(z,180,258,'','D h');tx(z,180,284,'色の面積 ＝ 「有意」と出る割合','s');
S.Phi=function(c){var s=0,n=200,h=c/n;for(var i=0;i<=n;i++)s+=(i%n?i%2?4:2:1)*Math.exp(-Math.pow(i*h,2)/2);return .5+s*h/3/Math.sqrt(2*Math.PI)};
// まとめ
var e=S.e=el('g',{},svg);['件数','和','二乗和'].forEach(function(n,j){el('rect',{x:27+104*j,y:196,width:98,height:30,rx:5,'class':'fd ld','fill-opacity':.2,'stroke-width':1.6},e);tx(e,76+104*j,216,n,'D b')});
tx(e,180,256,'足すだけで 2,500円に戻せる','D h');tx(e,180,282,'日別の標準偏差の平均 → 2,000円で止まる','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.q,1-s(t,5.4,5.9));var k=s(t,1.2,2.6);S.ln.forEach(function(e,i){e.setAttribute('y',(24+5*i+(74+3.4*(i%5)-24-5*i)*k).toFixed(1));op(e,i<5?1:1-s(k,.7,1))});
op(S.l0,1-s(t,1.4,1.8));op(S.l1,s(t,2.1,2.6));op(S.card[0],s(t,2.8,3.3));op(S.card[1],s(t,3.4,3.9));
// 山を離す
var s5=s(t,29.4,30);op(S.g,Math.max(io(t,5.8,6.4,14.4,14.9),s5));var d=1500*s(t,7.6,11.6),K=54;
S.ca.setAttribute('d',S.hump(6500-d,K));S.cb.setAttribute('d',S.hump(6500+d,K));var m=S.mix(d,K);S.cm.setAttribute('d',m);S.fill.setAttribute('d',m+'V158H27z');
S.la.setAttribute('x',S.X(6500-d)-46*(1-d/1500)-7);S.lb.setAttribute('x',S.X(6500+d)+46*(1-d/1500)+7);var F=function(v){return (Math.round(v/100)/10).toFixed(1)};
S.la.textContent='平日 '+F(6500-d)+'千';S.lb.textContent='週末 '+F(6500+d)+'千';
var sd=Math.sqrt(4e6+d*d),w=sd*.08;S.bd.setAttribute('width',w.toFixed(1));S.nd.setAttribute('x',(27+w+12).toFixed(1));S.nd.textContent=(Math.round(sd/10)*10).toLocaleString('en-US')+'円';op(S.bars,1-s5);
// 表
op(S.c,io(t,14.8,15.4,22.4,22.9));var a=[s(t,15.9,16.8),s(t,16.9,17.8)];
S.fly.forEach(function(f){var u=a[f[2]];f[0].setAttribute('y',f[1]+(136-f[1])*u);op(f[0],u>0?1-s(u,.7,1):0)});
S.sum.forEach(function(e,j){var v=S.D[0][j]*s(a[0],.7,1)+S.D[1][j]*s(a[1],.7,1);e.textContent=Math.round(v).toLocaleString('en-US');op(e,s(a[0],.7,.9))});
op(S.p,s(t,18.1,18.7));op(S.p2,s(t,18.9,19.5));op(S.p3,s(t,19.7,20.3));op(S.p4,s(t,20.5,21.1));op(S.p5,s(t,15.4,15.9));
// 境目が内側へ
op(S.z,io(t,22.8,23.4,28.9,29.4));var r=1-.2*s(t,24.4,26.6),c=1.96*r,x=S.Z(-c),y=S.Z(c),B='V200H';
S.tl.setAttribute('d',H.curve(S.f,24,x,24)+B+'24z');S.tr.setAttribute('d',H.curve(S.f,y,336,24)+B+y.toFixed(1)+'z');
[x,y].forEach(function(v,i){S.vl[i].setAttribute('x1',v);S.vl[i].setAttribute('x2',v)});
S.se.textContent='標準誤差 '+r.toFixed(2)+'倍';S.zn.textContent='有意率 '+(200*(1-S.Phi(c))).toFixed(1)+'%';
op(S.e,s(t,30.2,30.9))}});
/* aria: 約34秒のアニメーション。10回の待ち時間の棒に、バスの間隔θの壁を右から近づける。尤度はθを縮めるほど上がり、いちばん長い9.2分の棒に当たった先で0に落ちる。残り9本を振り直しても尤度は動かない。応答時間の下限も、平均より最小値のほうがずっと正確に当たる。 */
Teaser.start({day:64,bounds:[0,5,15,21.5,29.5,34],gate:4.6,
captions:[
'<span class="A">10回の待ち時間</span>は平均4.4分。平均は<b>バスの間隔θ</b>の半分のはず。では θ は8.8分でよい？',
'θを縮めるほど<span class="D">尤度</span>は上がる。だが<span class="D">最大の9.2分</span>より短い間隔は、起こりえないので<b>0</b>。',
'<span class="A">残り9回</span>を0〜9.2分で振り直しても、<span class="D">尤度</span>は動かない。揺れるのは<span class="B">平均の2倍</span>だけ。',
'APIの<b>最短処理時間</b>も同じ。<span class="D">最小値</span>はすぐ上に張りつき、<span class="B">平均から出した値</span>は大きくぶれる。',
'範囲の<b>端</b>を知りたいなら、見るのは平均ではなく<span class="D">いちばん端の1件</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
S.W=[2.1,6.3,.7,4.4,8.3,1.3,9.2,3.6,5.2,2.9]; // 平均4.4、最大9.2（7回目）
var X=S.X=function(v){return 24+22.5*v};S.L=function(v){return Math.pow(9.2/v,10)};S.B=262;S.K=84;
var g=S.g=el('g',{},svg);
S.bad=el('rect',{y:92,height:12,style:'fill:var(--mk)'},g);
S.bar=S.W.map(function(v,i){return el('rect',{x:24,y:35+10*i,width:22.5*v,height:6,rx:2,'class':'fa'},g)});
el('path',{d:'M24,28V138',fill:'none','class':'li','stroke-width':1.2},g);
// 場面1
var q=S.q=el('g',{},g);
S.m1=el('g',{},q);el('line',{x1:X(4.4),x2:X(4.4),y1:28,y2:146,'class':'lb','stroke-width':2.5},S.m1);tx(S.m1,X(4.4),164,'平均 4.4分','B b');
S.m2=H.arrow(q,'b');S.m2t=tx(q,180,220,'平均の2倍 → θ ＝ 8.8分？','B h');
S.m2l=el('line',{x1:X(8.8),x2:X(8.8),y1:28,y2:182,'class':'lb','stroke-width':2.5,'stroke-dasharray':'6 5'},q);S.qs=tx(q,180,250,'棒1本が1回の待ち時間。棒をよく見ると……','s');
// 尤度
var p=S.p=el('g',{},g);el('path',{d:'M24,262H346',fill:'none','class':'li','stroke-width':1.2},p);
[0,5,10].forEach(function(v){tx(p,X(v),279,v+(v?'分':''),'s')});tx(p,346,294,'横：θ の候補　縦：尤度','s','end');
S.cu=el('path',{fill:'none','class':'ld','stroke-width':3.5},p);S.z=el('line',{x1:24,x2:X(9.2),y1:262,y2:262,'class':'ld','stroke-width':3.5},p);S.dr=el('line',{x1:X(9.2),x2:X(9.2),y1:262,y2:178,'class':'ld','stroke-width':2,'stroke-dasharray':'4 4'},p);S.dot=el('circle',{r:6,'class':'fd'},p);
S.w=el('g',{},g);S.wl=el('line',{y1:28,y2:262,style:'stroke:var(--ink)','stroke-width':3},S.w);S.wt=tx(S.w,0,20,'','b');
S.im=tx(g,30,186,'尤度 0','D h','start');S.im2=tx(g,30,208,'9.2分待った日がある','s','start');
S.ok=tx(g,30,196,'尤度が最大なのは','b','start');S.ok2=tx(g,30,222,'θ ＝ 9.2分','D h','start');
// 場面3：残り9回を U(0,9.2) から振り直す
var r=H.rng(874);S.sh=[S.W];for(j=0;j<5;j++)S.sh.push(S.W.map(function(v,i){return i==6?9.2:9.2*r()}));
S.rr=el('g',{},g);S.gm=el('line',{y1:28,y2:140,'class':'lb','stroke-width':3,'stroke-dasharray':'6 5'},S.rr);S.gt=tx(S.rr,30,190,'','B h','start');S.gx=tx(S.rr,30,220,'最大値 9.2分','D h','start');
// まとめ
var e=S.e=el('g',{},g);tx(e,30,190,'最大値 9.2分','D h','start');tx(e,30,212,'残り9本に θ の情報はない','s','start');
// 場面4：100件の測定を40回。本当の最短は80ミリ秒、待ちの平均50ミリ秒
var a=S.a=el('g',{},svg),Z=function(v){return 180+10*v};r=H.rng(28);S.dt=[];var pa={},pb={};
tx(a,180,22,'応答100件の測定を40回','b');
el('line',{x1:180,x2:180,y1:36,y2:262,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},a);
[[158],[262]].forEach(function(b){el('path',{d:'M50,'+b[0]+'H330',fill:'none','class':'li','stroke-width':1.2},a)});
for(i=0;i<40;i++){var m=1e9,s=0;for(j=0;j<100;j++){var E=-50*Math.log(1-r());m=Math.min(m,E);s+=E}s=s/100-50;
 [[m,158,pa,'fd',.5,4.2],[s,262,pb,'fb',1,5.2]].forEach(function(o){var w=o[4],b=Math.floor(o[0]/w),n=o[2][b]=(o[2][b]||0)+1;S.dt.push([i,o[1]-o[5]*(n-.5),el('circle',{cx:Z((b+.5)*w).toFixed(1),r:o[5]/2-.1,'class':o[3]},a)])})}
[-10,0,10].forEach(function(v){tx(a,Z(v),279,(80+v)+'','s')});tx(a,180,294,'本当の最短 80ミリ秒','s');
tx(a,30,62,'最小値','D b','start');S.a3=tx(a,346,96,'ミリ秒（平均）','s','end');S.a1=tx(a,346,76,'ずれ 約0.5','D h','end');tx(a,30,190,'平均 − 50','B b','start');tx(a,30,209,'待ちの平均50を引く','s','start');S.a4=tx(a,346,218,'ミリ秒（標準偏差）','s','end');S.a2=tx(a,346,198,'ぶれ 約5','B h','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X;
var s4=io(t,21.9,22.5,29.3,29.7);op(S.g,s(t,0,.4)*(1-s(t,21.4,21.9)+s(t,29.6,30.2)));op(S.a,s4);
op(S.q,1-s(t,5,5.5));var k=s(t,2.7,3.5);
// 棒（場面1で1本ずつ伸び、場面3で振り直す）
var T=(t-16)/.95,n=Math.max(0,Math.min(4,Math.floor(T))),u=s(T-n,0,.55),A=S.sh[n],C=S.sh[n+1];if(t>25){A=C=S.W;u=0}
var tot=0;S.bar.forEach(function(e,i){var v=(A[i]+(C[i]-A[i])*u);tot+=v;e.setAttribute('width',Math.max(.1,22.5*v*s(t,.2+.13*i,.6+.13*i)).toFixed(1));e.setAttribute('class',i==6&&t>5.5?'fd':'fa');op(e,i==6||t<5.5?1:1-.55*s(t,29.6,30.2))});
op(S.m1,s(t,1.9,2.4));S.m2.set(X(4.4),182,X(4.4)+(X(8.8)-X(4.4))*k,182);op(S.m2.g,k>0?1:0);op(S.m2l,s(t,3.4,3.8));op(S.m2t,s(t,3.4,3.9));op(S.qs,s(t,3.8,4.3));
// 壁 θ：14 → 9.2 → 8.8 → 9.2
var th=14-4.8*s(t,6.4,9.6)-.4*s(t,10.5,11)+.4*s(t,13,13.5),x=X(th),ok=th>=9.1999;
op(S.p,s(t,5.4,6));op(S.w,s(t,5.4,6)*(1-s(t,15,15.5)+s(t,29.8,30.3)));S.wl.setAttribute('x1',x);S.wl.setAttribute('x2',x);S.wt.setAttribute('x',Math.min(x,298));S.wt.textContent='間隔 θ ＝ '+th.toFixed(1)+'分';
var lo=Math.max(9.2,t<10.4?th:9.2);S.cu.setAttribute('d',H.curve(function(p){return S.B-S.K*S.L((p-24)/22.5)},X(lo),X(14.3),70));
S.dot.setAttribute('cx',x);S.dot.setAttribute('cy',ok?S.B-S.K*S.L(th):S.B);op(S.dot,1-s(t,15,15.5)+s(t,29.8,30.3));
var z=s(t,10.8,11.3);op(S.z,z);op(S.dr,z);
S.bad.setAttribute('x',X(8.8));S.bad.setAttribute('width',9);op(S.bad,s(t,10.8,11.2)*(1-s(t,13,13.4)));
op(S.im,io(t,10.9,11.3,12.8,13.2));op(S.im2,io(t,10.9,11.3,12.8,13.2));op(S.ok,io(t,13.3,13.8,15,15.4));op(S.ok2,io(t,13.3,13.8,15,15.4));
// 平均の2倍
var m=tot/5;op(S.rr,io(t,15.4,15.9,21.4,21.9));S.gm.setAttribute('x1',X(m));S.gm.setAttribute('x2',X(m));S.gt.textContent='平均の2倍 '+m.toFixed(1)+'分';
op(S.e,s(t,30.2,30.9));
// 40回の測定
S.dt.forEach(function(d){var a=23+d[0]*.09,v=s(t,a,a+.5);d[2].setAttribute('cy',(d[1]-26*(1-v)).toFixed(1));op(d[2],v)});
[S.a1,S.a2,S.a3,S.a4].forEach(function(e){op(e,s(t,27,27.5))})}});
/* aria: 約34秒のアニメーション。4人の成約の並び16通りを、尤度の形が同じものどうしでまとめると、成約数ごとの5マスになる。これ以上まとめると尤度の形が違うものが混ざる。100万人なら成約数は20ビットで書ける。 */
Teaser.start({day:65,bounds:[0,5,14,22,29.5,34],gate:4.6,
captions:[
'100万人の<span class="A">成約フラグ</span>は100万ビット。CVRの情報を1つも失わずに、<span class="D">何ビットまで</span>縮む？',
'4人なら並びは16通り。<span class="D">尤度の形</span>が同じ並びをまとめると、<b>成約数ごとの5マス</b>になる。',
'2件どうしの<span class="D">比</span>は、CVRを動かしても1のまま。<b>2件と3件</b>の比は動くので、混ぜると情報が欠ける。',
'100万人でも残すのは<span class="D">成約数</span>だけ。<span style="white-space:nowrap">0〜100万</span>の数を書き分けるのに、<b>20ビット</b>で足りる。',
'尤度の形が同じものは<b>まとめる</b>。違うものは<b>まとめない</b>。その境目が<span class="D">ぎりぎりの要約</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,r=H.rng(5);
// 場面1
var q=S.q=el('g',{},svg);S.fl=[];
for(i=0;i<96;i++){var on=r()<.12;S.fl.push(el('rect',{x:30+(i%16)*19,y:46+19*Math.floor(i/16),width:16,height:16,rx:3,'class':on?'fa':'',style:on?'':'fill:var(--line)'},q))}
tx(q,180,30,'色つき＝成約。CVRは全員共通で、独立とする','s');S.q1=tx(q,180,188,'100万ビット','A h');S.qa=H.arrow(q,'d');S.q2=tx(q,180,250,'？ビット','D h');S.q3=tx(q,180,282,'50万？　2万？　20？　1？','b');
// 場面2：16通りの札
var g=S.g=el('g',{},svg),C=S.C=function(s){return 44+68*s},f=S.f=function(s,p){return Math.pow(p,s)*Math.pow(1-p,4-s)};
S.cv=[0,1,2,3,4].map(function(s){var c=el('g',{},g),x=C(s)-26,mx=f(s,s/4);el('path',{d:'M'+x+',88h52',fill:'none','class':'li','stroke-width':1.2},c);
 el('path',{d:H.curve(function(z){return 88-42*f(s,(z-x)/52)/mx},x,x+52,40),fill:'none','class':'ld','stroke-width':3},c);tx(c,C(s),265,s+'件','b');return c});
S.cl=tx(g,180,30,'尤度の形（横軸：CVR 0〜100%）','D b');
S.tl=[];var n=[0,0,0,0,0];for(j=0;j<16;j++){i=j^12;var b=[i>>3&1,i>>2&1,i>>1&1,i&1],s=b[0]+b[1]+b[2]+b[3],e=el('g',{},g);
 b.forEach(function(v,k){el('rect',{x:-26+13*k,y:-6,width:12,height:12,rx:2,'class':v?'fa':'',style:v?'':'fill:var(--line)'},e)});
 S.tl.push([e,60+80*(i%4),112+33*Math.floor(i/4),C(s),236-20*(n[s]++),s])}
S.bx=[1,4,6,4,1].map(function(c,s){return el('rect',{x:C(s)-31,y:245-20*c,width:62,height:20*c+3,rx:5,'class':'ld','fill':'none','stroke-width':1.8},g)});
S.ct=tx(g,180,292,'','D h');
// 場面3：同じ形どうし、違う形どうし
var c=S.c=el('g',{},svg);S.cr=[];
[[14,[1,1,0,0],[1,0,1,0],2,2],[190,[1,1,0,0],[1,1,1,0],2,3]].forEach(function(o,k){var x=o[0],K=1000,F=function(s){return H.curve(function(z){return 178-K*f(s,(z-x)/156)},x,x+156,60)};
 [o[1],o[2]].forEach(function(b,m){var y=38+22*m;b.forEach(function(v,h){el('rect',{x:x+34+13*h,y:y-11,width:12,height:12,rx:2,'class':v?(m&&k?'fb':'fa'):'',style:v?'':'fill:var(--line)'},c)});tx(c,x+94,y,o[3+m]+'件',m&&k?'B b':'A b','start')});
 el('path',{d:'M'+x+',178h156',fill:'none','class':'li','stroke-width':1.2},c);
 el('path',{d:F(o[3]),fill:'none','class':'la','stroke-width':k?3:7,'stroke-opacity':k?1:.5},c);el('path',{d:F(o[4]),fill:'none','class':k?'lb':'la','stroke-width':2.5,'stroke-dasharray':k?'':'6 5'},c);
 S.cr.push([x,el('line',{y1:72,y2:178,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c),el('circle',{r:5,'class':'fa'},c),el('circle',{r:5,'class':k?'fb':'fa'},c),o[3],o[4],tx(c,x+78,232,'','D h')]);
 S['v'+k]=tx(c,x+78,262,k?'混ぜると欠ける':'まとめてよい','b')});
S.pv=tx(c,180,202,'','b');tx(c,180,288,'比 ＝ 下の並びの尤度 ÷ 上の並びの尤度','s');
// 場面4：倍々で100万に届く
var d=S.d=el('g',{},svg);S.bn=tx(d,180,40,'','D h');S.bc=[];
var B=(20000).toString(2);while(B.length<20)B='0'+B;
for(i=0;i<20;i++){var w=el('g',{},d);el('rect',{x:30+15*i,y:58,width:14,height:24,rx:3,'class':'fd','fill-opacity':.28},w);tx(w,37+15*i,75,B[i],'b');S.bc.push(w);el('rect',{x:30+15*i,y:58,width:14,height:24,rx:3,'class':'li',fill:'none','stroke-width':1},d)}
S.ex=tx(d,180,104,'2万件を2進数で書いた例','s');
S.U=296/1048576;tx(d,30,140,'書き分けたい数：0〜100万','b','start');el('rect',{x:30,y:150,width:1000001*S.U,height:22,style:'fill:var(--line)'},d);tx(d,40,166,'1,000,001通り','','start');
tx(d,30,204,'書き分けられる数','D b','start');S.dr=el('rect',{x:30,y:214,height:22,'class':'fd'},d);S.dn=tx(d,180,264,'','D h');S.lm=el('line',{x1:30+1000001*S.U,x2:30+1000001*S.U,y1:144,y2:242,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},d);tx(d,180,288,'1ビット足すごとに2倍','s');
// まとめ：区切り線
var e=S.e=el('g',{},svg);S.eb=[];
[[46,1,'並び全部','16マス　十分',[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],[122,2,'成約数','5マス　十分でいちばん粗い',[1,4,6,4,1]],[198,3,'2件以上か','2マス　足りない',[5,11]]].forEach(function(o){var h=el('g',{},e),x=20;S.eb.push(h);
 tx(h,20,o[0]-9,o[2],o[1]==2?'D b':'b','start');tx(h,340,o[0]-9,o[3],o[1]==2?'D b':'s','end');
 o[4].forEach(function(v,m){el('rect',{x:x,y:o[0],width:20*v,height:34,'class':o[1]==2?'fd ld':'li',style:o[1]==2?'':'fill:var(--line)','fill-opacity':o[1]==2?.25:.5,'stroke-width':o[1]==2?2.5:1.2},h);if(o[1]==2)tx(h,x+10*v,o[0]+22,''+m,'D b');x+=20*v})});
S.fin=tx(e,180,276,'100万ビット → 20ビット','D h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i;
op(S.q,1-s(t,5,5.5));S.fl.forEach(function(e,i){op(e,s(t,.1+.012*i,.4+.012*i))});op(S.q1,s(t,1.5,2));var a=s(t,2.4,3);S.qa.set(180,200,180,200+24*a);op(S.qa.g,a>0?1:0);op(S.q2,s(t,2.8,3.3));op(S.q3,s(t,3.4,3.9));
// 札が同じ形の列へ飛ぶ
op(S.g,io(t,5.4,6,13.9,14.4));var done=0;S.tl.forEach(function(o,i){var b=7.4+.22*i,u=s(t,b,b+.8);done+=u>.9?1:0;o[0].setAttribute('transform','translate('+(o[1]+(o[3]-o[1])*u).toFixed(1)+','+(o[2]+(o[4]-o[2])*u).toFixed(1)+')')});
S.cv.forEach(function(e,i){op(e,s(t,6.5+.1*i,7+.1*i))});op(S.cl,s(t,6.5,7));var bx=s(t,11.7,12.2);S.bx.forEach(function(e){op(e,bx)});
S.ct.textContent=t<11.7?'並びは 16通り':'16通り → 5マス';op(S.ct,t<11.7?1-s(t,11.3,11.7):bx);
// 比
op(S.c,io(t,14.3,14.9,21.9,22.4));var p=.2+.6*s(t,16,19.4);S.pv.textContent='CVR ＝ '+Math.round(100*p)+'%';
S.cr.forEach(function(o){var x=o[0]+156*p,y=S.f(o[4],p),z=S.f(o[5],p);o[1].setAttribute('x1',x);o[1].setAttribute('x2',x);o[2].setAttribute('cx',x);o[3].setAttribute('cx',x);o[2].setAttribute('cy',178-1000*y);o[3].setAttribute('cy',178-1000*z);o[6].textContent='比 '+(z/y).toFixed(2)});
op(S.v0,s(t,19.6,20.2));op(S.v1,s(t,20,20.6));
// ビットを足すごとに2倍
op(S.d,io(t,22.3,22.9,29.4,29.9));var k=Math.max(0,Math.min(20,(t-23.4)/.2)),n=Math.floor(k);S.bc.forEach(function(e,i){op(e,i>=20-n?1:0)});
S.bn.textContent=n+'ビット';S.dr.setAttribute('width',Math.max(.5,Math.pow(2,n)*S.U).toFixed(1));S.dn.textContent=Math.pow(2,n).toLocaleString('en-US')+'通り';op(S.ex,s(t,27.4,27.9));
op(S.e,s(t,29.8,30.3));S.eb.forEach(function(e,i){op(e,s(t,30+.4*i,30.5+.4*i))});op(S.fin,s(t,31.4,32))}});
/* aria: 約33秒のアニメーション。3つのデータ点を、回数と和と二乗和を変えずに動かすと、正規モデルの尤度の曲線はまったく動かないのに、ラプラスモデルの尤度は折れ目ごと動く。折れ目の位置がデータそのものなので、ラプラス分布の中心を知るには1万件のデータに1万列が要り、捨ててよいのは並び順だけになる。 */
Teaser.start({day:66,bounds:[0,5.2,15,22.3,28.5,33],gate:4.8,
captions:[
'1万人の生ログを消し、集計だけ残したい。<span class="A">正規分布</span>なら3列。<span class="D">裾の重い分布</span>に替えたら、何列いる？',
'<span class="B">データ</span>を、回数・和・二乗和を変えずに動かす。<span class="A">正規の尤度</span>は動かず、<span class="D">ラプラスの尤度</span>は動く。',
'<span class="D">ラプラスの対数尤度</span>は折れ線で、<b>折れ目が<span class="B">データ</span>の場所</b>。グラフから全部読み戻せる。',
'捨ててよいのは「何番目に来たか」だけ。<span class="B">順番</span>を入れ替えても、<span class="D">尤度</span>は動かない。',
'圧縮の限界は、データではなく<b>モデルが決める</b>。<span class="D">ラプラス分布の中心</span>なら、1万件に1万列。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,X=S.X=function(v){return 28+38*v};
// 和12・二乗和62を保ったままの回転。c=0 で {1,5,6}、c=1 で {2,3,7}
var R=Math.sqrt(28/3),a0=Math.acos(2/R),a1=Math.acos(3/R);
S.dat=function(c){var a=a0+(a1-a0)*c;return[2,1,0].map(function(k){return 4+R*Math.cos(a-[0,2,4][k]*Math.PI/3)}).sort(function(p,q){return p-q})};
S.sum=function(d,h){return d.reduce(function(s,x){return s+Math.abs(x-h)},0)};
S.lap=function(d,y,k){return'M'+[0].concat(d,[8]).map(function(h){return X(h).toFixed(1)+','+(y+k*(S.sum(d,h)-5)).toFixed(1)}).join('L')};
// 場面1・5：2つの分布と必要な列
var q=S.q=el('g',{},svg);
function pdf(f,y,c){el('path',{d:H.curve(function(x){return y-150*f((x-84)/15)},12,156,72)+'V'+y+'H12z','class':'f'+c+' l'+c,'fill-opacity':.2,'stroke-width':2.5},q)}
pdf(function(z){return Math.exp(-z*z/2)/2.5066},112,'a');pdf(function(z){return Math.exp(-Math.abs(z)*1.0)/2},232,'d');
tx(q,84,134,'正規分布','A b');tx(q,84,254,'ラプラス分布など','D b');
['回数','和','二乗和'].forEach(function(s,i){el('rect',{x:186+56*i,y:70,width:52,height:34,'class':'fa la','fill-opacity':.18,'stroke-width':1.5},q);tx(q,212+56*i,92,s,'b')});
tx(q,268,56,'残す列','s');tx(q,268,128,'3列','A h');
S.ask=el('g',{},q);tx(S.ask,268,214,'？列','D h');tx(S.ask,268,242,'4列？　5列？','b');
S.cell=[];for(i=0;i<42;i++)S.cell.push(el('rect',{x:186+4*i,y:182,width:3,height:34,'class':'fd','fill-opacity':.7},q));
S.cn=tx(q,268,246,'','D h');tx(q,180,286,'分布の中心 θ が未知のとき','s');
// 場面2：点を動かす
var g=S.g=el('g',{},svg);
S.fix=tx(g,180,28,'回数 3　　和 12　　二乗和 62','b');S.keep=tx(g,180,48,'この3つは動かしても変わらない','s');
el('path',{d:H.curve(function(x){var h=(x-28)/38;return 66+4.4*1.5*(h-4)*(h-4)},X(.6),X(7.4),70),'class':'la',fill:'none','stroke-width':3.5},g);
tx(g,8,82,'正規','A b','start');tx(g,352,82,'頂点 4.0','A b','end');
S.gh=el('path',{d:S.lap(S.dat(0),160,10.5),'class':'li',fill:'none','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
S.lp=el('path',{'class':'ld',fill:'none','stroke-width':3.5,'stroke-linejoin':'round'},g);
tx(g,8,176,'ラプラス','D b','start');S.top=tx(g,352,176,'','D b','end');
el('line',{x1:14,x2:346,y1:258,y2:258,'class':'li','stroke-width':1.5},g);
S.pt=[0,1,2].map(function(){return{l:el('line',{y2:252,'class':'lb','stroke-width':1.5,'stroke-dasharray':'3 4'},g),c:el('circle',{cy:258,r:7,'class':'fb'},g),t:tx(g,0,286,'','B b')}});
// 場面3：折れ線からデータを読み戻す
var r=S.r=el('g',{},svg);S.B=[2,3,7];S.ry=function(h){return 76+15*(S.sum(S.B,h)-5)};
tx(r,8,30,'対数尤度のグラフだけが残っている','b','start');
el('path',{d:S.lap(S.B,76,15),'class':'ld',fill:'none','stroke-width':3.5,'stroke-linejoin':'round'},r);
el('line',{x1:14,x2:346,y1:226,y2:226,'class':'li','stroke-width':1.5},r);
S.rd=S.B.map(function(v){return{v:v,l:el('line',{x1:X(v),x2:X(v),y1:S.ry(v),'class':'lb','stroke-width':2,'stroke-dasharray':'3 4'},r),c:el('circle',{cx:X(v),r:7.5,'class':'fb'},r),t:tx(r,X(v),256,''+v,'B h')}});
S.pr=el('circle',{r:7,'class':'fd'},r);S.sl=tx(r,350,68,'','D h','end');
S.rt=tx(r,180,286,'データを1つ越えるたび、傾きが2下がる','b');
// 場面4：順番だけを入れ替える
var o=S.o=el('g',{},svg),u=[4.7,8.9,2.1,6.0,7.2,.6,5.3],n=S.n=u.length;S.V=function(v){return 246-20*v};
var so=u.slice().sort(function(a,b){return a-b}),mix=[5,2,6,0,3,4,1];
S.ox=function(k){return 27+30*k};
S.od=u.map(function(v,i){return{k:[i,mix[i],so.indexOf(v)],l:el('line',{x2:240,y1:S.V(v),y2:S.V(v),'class':'li','stroke-width':1,'stroke-opacity':.35},o),c:el('circle',{cy:S.V(v),r:7.5,'class':'fb'},o)}});
el('path',{d:'M12,262H222','class':'li','stroke-width':1.5},o);el('line',{x1:240,x2:240,y1:44,y2:254,'class':'li','stroke-width':1.5},o);
var mn=S.sum(u,so[3]);el('path',{d:'M'+[-.2].concat(so,[10]).map(function(h){return(346-2.9*(S.sum(u,h)-mn)).toFixed(1)+','+S.V(h).toFixed(1)}).join('L'),'class':'ld',fill:'none','stroke-width':3.5,'stroke-linejoin':'round'},o);
tx(o,8,30,'データの値','B b','start');tx(o,352,30,'ラプラスの対数尤度','D b','end');
S.on=['来た順','でたらめな順','小さい順'].map(function(s){return tx(o,117,286,s,'b')});S.os=tx(o,296,286,'動かない','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,f=t>28,z5=s(t,28.7,29.2);
op(S.q,1-s(t,5.1,5.6)+z5);op(S.ask,f?0:s(t,1.6,2.3));op(S.cn,f?1:0);
var w=s(t,29.4,31.4);S.cell.forEach(function(c,i){op(c,f&&i<Math.max(1,42*w)?1:0)});
var nn=Math.round(3+9997*w*w);S.cn.textContent=(nn>9999?'10,000':nn)+'列';
// 場面2
op(S.g,io(t,5.5,6.1,14.7,15.1));
var c=s(t,7,9.6)-s(t,10.2,11.6)+s(t,12,13.6),d=S.dat(c);
S.lp.setAttribute('d',S.lap(d,160,10.5));S.top.textContent='頂点 '+d[1].toFixed(1);op(S.gh,s(c,.02,.2));op(S.keep,s(t,6.4,6.9));
S.pt.forEach(function(p,i){var x=X(d[i]).toFixed(1);p.l.setAttribute('x1',x);p.l.setAttribute('x2',x);p.l.setAttribute('y1',(163+10.5*(S.sum(d,d[i])-5)).toFixed(1));p.c.setAttribute('cx',x);p.t.setAttribute('x',x);p.t.textContent=d[i].toFixed(1)});
// 場面3
op(S.r,io(t,15.1,15.7,22,22.4));
var h=.3+7.4*Math.max(0,Math.min(1,(t-16.2)/4.2)),k=S.B.filter(function(v){return v<h}).length,sl=3-2*k;
S.pr.setAttribute('cx',X(h));S.pr.setAttribute('cy',S.ry(h));
S.sl.textContent='傾き '+(sl>0?'＋':'−')+Math.abs(sl);
S.rd.forEach(function(p){var a=16.2+4.2*(p.v-.3)/7.4,m=s(t,a,a+.6),y=S.ry(p.v)+(226-S.ry(p.v))*m;p.l.setAttribute('y2',y);p.c.setAttribute('cy',y);op(p.c,m>0?1:0);op(p.l,m>0?1:0);op(p.t,s(t,a+.5,a+.8))});
op(S.rt,s(t,20.2,20.7));
// 場面4
op(S.o,io(t,22.4,22.9,28.3,28.7));var a=s(t,23.6,24.8),b=s(t,25.4,26.8);
S.od.forEach(function(p){var x=S.ox(p.k[0]+(p.k[1]-p.k[0])*a+(p.k[2]-p.k[1])*b);p.c.setAttribute('cx',x);p.l.setAttribute('x1',x)});
op(S.on[0],1-s(t,23.5,23.8));op(S.on[1],s(t,23.9,24.2)*(1-s(t,25.3,25.6)));op(S.on[2],s(t,25.7,26));op(S.os,s(t,24,24.4))}});
/* aria: 約33秒のアニメーション。成約が1件増えるたびに確率の対数は毎回同じ幅で下がり、点が一直線に並ぶ。CVRを2%から50%、98%へ動かすと直線が傾き、その傾きがちょうどログオッズになる。ポアソン分布も直線のまま傾くだけだが、コーシー分布は動かすたびに形が変わる。 */
Teaser.start({day:67,bounds:[0,5.2,14,21.5,28.3,33],gate:4.8,
captions:[
'<span class="A">CVR p</span> で考えるのが自然なのに、ロジスティック回帰は<span class="D">ログオッズ</span>で考える。なぜわざわざ？',
'<span class="B">成約</span>が1件増えるたび、確率は p/(1−p) 倍。<b>対数なら毎回<span class="D">同じ幅</span></b>で動き、一直線に並ぶ。',
'<span class="A">CVR p</span> を動かすと直線が傾く。<b>その<span class="D">傾き</span>が、ちょうどログオッズ</b>。50%で水平になる。',
'ポアソン分布も、母数を動かすと<b>直線のまま傾く</b>。コーシー分布は、動かすたびに<b>曲がり方が変わる</b>。',
'データに掛かる係数、つまり<span class="D">直線の傾き</span>が自然母数。ログオッズは<b>はじめから二項分布の中</b>にいた。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;S.L=Math.log(.02/.98);
var lg=function(p){return Math.log(p/(1-p))};
// 場面1：2本のものさし
var q=S.q=el('g',{},svg),P=S.P=function(p){return 30+300*p},O=S.O=function(v){return 180+36*v};
[.02,.05,.1,.2,.35,.5,.65,.8,.9,.95,.98].forEach(function(p){el('line',{x1:P(p),y1:76,x2:O(lg(p)),y2:186,'class':'li','stroke-width':1,'stroke-opacity':.35},q)});
el('line',{x1:30,x2:330,y1:76,y2:76,'class':'la','stroke-width':5,'stroke-linecap':'round'},q);
el('line',{x1:20,x2:340,y1:186,y2:186,'class':'ld','stroke-width':5,'stroke-linecap':'round'},q);
S.con=el('line',{y1:76,y2:186,'class':'li','stroke-width':3},q);
S.c1=el('circle',{cy:76,r:8,'class':'fa'},q);S.c2=el('circle',{cy:186,r:8,'class':'fd'},q);
S.v1=tx(q,30,52,'','A h','start');S.v2=tx(q,30,220,'','D h','start');
S.ask=el('g',{},q);tx(S.ask,180,258,'計算の都合で選んだ変換？','b');tx(S.ask,180,284,'それとも、ほかに理由がある？','b');
// 場面2：1件ごとに同じ幅で下がる
var g=S.g=el('g',{},svg),X=S.X=function(v){return 40+51*v},st=S.st=34;
S.Y=function(v){return 82+st*v};
S.ppl=[];for(i=0;i<5;i++)S.ppl.push([0,1].map(function(k){var e=el('g',{'class':k?'fb':'',style:k?'':'fill:var(--line)'},g),x=X(i+.5);el('circle',{cx:x,cy:26,r:7},e);el('path',{d:'M'+(x-12)+',52a12,15 0 0 1 24,0z'},e);return e}));
el('path',{d:'M26,70V270H350','class':'li',fill:'none','stroke-width':1.5},g);
S.ln=el('line',{x1:X(0),y1:S.Y(0),'class':'ld','stroke-width':3.5},g);
S.step=[];for(i=0;i<5;i++){var e=el('g',{},g);el('line',{x1:X(i)+7,x2:X(i+1),y1:S.Y(i),y2:S.Y(i),'class':'li','stroke-width':1.5,'stroke-dasharray':'3 4'},e);S.step.push({g:e,a:H.arrow(e,'d'),t:tx(e,X(i+1)+8,S.Y(i+.5)+2,'−3.89','D b','start')})}
S.dot=[];for(i=0;i<6;i++){S.dot.push(el('circle',{cx:X(i),cy:S.Y(i),r:5.5,'class':'fb'},g));tx(g,X(i),288,i+(i?'':'件'),'s')}
tx(g,34,226,'CVR 2%：1件ごとに','','start');tx(g,34,252,'×0.0204','b h','start');tx(g,8,64,'log 確率','s','start');tx(g,352,76,'この並びが起きる確率','s','end');
// 場面3：p を動かすと傾く
var r=S.r=el('g',{},svg);S.F=function(v){return 142-5.2*v};var F=S.F;
el('line',{x1:40,x2:297,y1:142,y2:142,'class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},r);
el('line',{x1:40,x2:40,y1:70,y2:236,'class':'li','stroke-width':1.5},r);
S.gl=[S.L,0,-S.L].map(function(v,i){var e=el('g',{},r);el('line',{x1:40,y1:142,x2:X(5),y2:F(5*v),'class':'ld','stroke-width':2,'stroke-opacity':.45},e);tx(e,304,F(5*v)+5,['2%','50%','98%'][i],'A b','start');return e});
S.rl=el('line',{x1:40,y1:142,'class':'ld','stroke-width':4,'stroke-linecap':'round'},r);
S.rd=[];for(i=0;i<6;i++)S.rd.push(el('circle',{cx:X(i),r:5.5,'class':'fb'},r));
S.rs=tx(r,8,34,'','D h','start');tx(r,8,56,'＝ log{p/(1−p)}','D b','start');
tx(r,50,212,'縦：log 確率の増減','s','start');tx(r,50,230,'横：成約数 0〜5','s','start');
el('line',{x1:104,x2:334,y1:275,y2:275,'class':'la','stroke-width':5,'stroke-linecap':'round','stroke-opacity':.35},r);
S.kn=el('circle',{cy:275,r:10,'class':'fa'},r);S.kp=tx(r,8,281,'','A h','start');
// 場面4：ポアソンとコーシー
var c=S.c=el('g',{},svg);S.po=function(l){return H.curve(function(x){var v=(x-14)/18.5;return 160-19*(v*Math.log(l/4)-(l-4))},14,162,8)};
S.ca=function(m){return H.curve(function(x){var v=(x-272)/12.5;return 160-42*(Math.log(1+v*v)-Math.log(1+(v-m)*(v-m)))},196,348,90)};
[[14,162],[196,348]].forEach(function(a){el('line',{x1:a[0],x2:a[1],y1:160,y2:160,'class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},c)});
tx(c,88,30,'ポアソン','b');tx(c,272,30,'コーシー','b');S.cl=tx(c,88,52,'','A b');S.cm=tx(c,272,52,'','A b');
S.pg=[2,4,8].map(function(l){return el('path',{d:S.po(l),fill:'none','class':'li','stroke-width':1.6,'stroke-opacity':.55},c)});
S.cg=[-2.4,-.9,.9,2.4].map(function(l){return el('path',{d:S.ca(l),fill:'none','class':'li','stroke-width':1.6,'stroke-opacity':.55},c)});
S.pl=el('path',{fill:'none','class':'ld','stroke-width':4},c);S.cc=el('path',{fill:'none','class':'ld','stroke-width':4},c);
tx(c,180,290,'縦：基準の分布（λ=4、中心0）との比の対数','s');
S.c4=el('g',{},c);
// 場面5
var e5=S.e=el('g',{},svg);
el('path',{d:'M40,40V150H330','class':'li',fill:'none','stroke-width':1.5},e5);
S.e1=el('line',{x1:40,y1:138,'class':'ld','stroke-width':4.5,'stroke-linecap':'round'},e5);
el('path',{d:'M130,109H220','class':'lb',fill:'none','stroke-width':3},e5);S.e2=H.arrow(e5,'d');
tx(e5,175,130,'データが1増える','B b');tx(e5,232,100,'＋θ','D h','start');tx(e5,46,30,'log 確率（母数によらない項は除く）','s','start');
[['二項分布','log{p/(1−p)}'],['ポアソン分布','log λ'],['指数分布','−λ']].forEach(function(a,i){tx(e5,60,214+28*i,a[0],'b','start');tx(e5,200,214+28*i,a[1],'D b','start')});
tx(e5,200,186,'自然母数 θ','s','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,i;
op(S.q,1-s(t,5.1,5.6));
var v=S.L*s(t,.8,3),p=1/(1+Math.exp(-v)),x1=S.P(p),x2=S.O(v);
S.con.setAttribute('x1',x1);S.con.setAttribute('x2',x2);S.c1.setAttribute('cx',x1);S.c2.setAttribute('cx',x2);
S.v1.textContent='CVR '+Math.round(100*p)+'%';S.v2.textContent='ログオッズ '+(v>-.005?'0.00':'−'+Math.abs(v).toFixed(2));op(S.ask,s(t,3.2,3.8));
// 場面2
op(S.g,io(t,5.5,6,13.7,14.1));
for(i=0;i<5;i++){var a=6.6+1.05*i,k=s(t,a,a+.3),m=s(t,a+.25,a+.85);op(S.ppl[i][1],k);op(S.step[i].g,s(t,a+.1,a+.35));S.step[i].a.set(X(i+1),S.Y(i),X(i+1),S.Y(i)+(S.st-5)*m);op(S.step[i].t,m);op(S.dot[i+1],s(t,a+.75,a+.9))}
var l=s(t,12,12.9);S.ln.setAttribute('x2',X(5*l));S.ln.setAttribute('y2',S.Y(5*l));op(S.ln,l>0?1:0);
// 場面3
op(S.r,io(t,14.1,14.7,21.2,21.6));
var w=S.L*(1-s(t,15.4,17.2)-s(t,18,19.8)),pp=1/(1+Math.exp(-w));
S.rl.setAttribute('x2',X(5));S.rl.setAttribute('y2',S.F(5*w));S.rd.forEach(function(c,i){c.setAttribute('cy',S.F(i*w))});
S.rs.textContent='傾き '+(Math.abs(w)<.005?'0':(w<0?'−':'＋')+Math.abs(w).toFixed(2));S.kn.setAttribute('cx',104+230*pp);S.kp.textContent='p '+Math.round(100*pp)+'%';
op(S.gl[0],s(t,14.7,15.1));op(S.gl[1],s(t,17,17.4));op(S.gl[2],s(t,19.6,20));
// 場面4
op(S.c,io(t,21.6,22.2,28,28.4));
var u=Math.max(0,Math.min(1,(t-22.8)/3.8));u=u*u*(3-2*u);var la=2*Math.pow(4,u),ce=-2.4+4.8*u;
S.pl.setAttribute('d',S.po(la));S.cc.setAttribute('d',S.ca(ce));S.cl.textContent='λ＝'+la.toFixed(1);S.cm.textContent='中心 '+(ce<-.05?'−':'')+Math.abs(ce).toFixed(1);
S.pg.forEach(function(e,i){op(e,la>=[2,4,8][i]-.01?1:0)});S.cg.forEach(function(e,i){op(e,ce>=[-2.4,-.9,.9,2.4][i]-.01?1:0)});
// 場面5
op(S.e,s(t,28.4,29));var z=s(t,29,30.2);S.e1.setAttribute('x2',40+280*z);S.e1.setAttribute('y2',138-90*z);S.e2.set(220,109,220,109-29*s(t,30,30.6)+2)}});
/* aria: 約33秒のアニメーション。ログオッズを0.1だけ押したときの伸びは、CVR 2%では0.21ポイント、50%では2.50ポイントで約12倍違う。S字の曲線の上を点が進むと、伸びが釣鐘形に描かれる。値がばらついている分布ほど、同じ強さで押したとき平均が大きく動く。 */
Teaser.start({day:68,bounds:[0,5.2,15,22.3,28.8,33.5],gate:4.8,
captions:[
'<span class="A">CVR 2%</span>と<span class="B">50%</span>のページを、ログオッズで<b>同じ0.1だけ</b>押し上げる。<span class="D">伸び</span>は何倍違う？',
'同じ0.1でも、いまのCVRしだいで<span class="D">伸び</span>が違う。<b><span class="A">2%</span>なら0.21pt、<span class="B">50%</span>なら2.50pt</b>。',
'押すとは、大きい値ほど重みを増やすこと。<b>散らばっているほど</b>、<span class="D">平均</span>は大きく動く。',
'<span class="A">CVR 2%</span>で出た＋0.2ptは、CVR 10%のページなら<span class="D">約0.9pt</span>。伸びは <b>p(1−p) にほぼ比例</b>。',
'<b>A(θ) を微分すると平均、もう一度で分散</b>。<span class="D">平均の動きやすさ</span>は、もとの分散に等しい。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,L=S.L=Math.log(.02/.98),sg=S.sg=function(v){return 1/(1+Math.exp(-v))};
// 場面1：同じ強さで押される2本
var q=S.q=el('g',{},svg);
S.pu=[[100,.02,'a','A'],[260,.5,'b','B']].map(function(r){var x=r[0],h=150*r[1];
el('rect',{x:x-34,y:62,width:68,height:150,style:'fill:var(--line)','fill-opacity':.6},q);
el('rect',{x:x-34,y:212-h,width:68,height:h,'class':'f'+r[2]},q);
tx(q,x,48,'CVR '+100*r[1]+'%',r[3]+' h');return H.arrow(q,'d')});
S.pl=el('g',{},q);tx(S.pl,180,240,'ログオッズ ＋0.1','D b');
S.ask=tx(q,180,286,'同じ？　2倍？　もっと？','b');
// 場面2：S字と、そこから描かれる伸び
var g=S.g=el('g',{},svg),X=S.X=function(v){return 180+33*v};
S.G=function(v){return 100*(sg(v+.1)-sg(v))};S.y1=function(v){return 146-112*sg(v)};S.y2=function(v){return 268-32*S.G(v)};
el('path',{d:'M14,146H346M14,268H346','class':'li',fill:'none','stroke-width':1.5},g);
el('path',{d:H.curve(function(x){return S.y1((x-180)/33)},14,346,90),'class':'li',fill:'none','stroke-width':3},g);
S.tr=el('path',{'class':'ld',fill:'none','stroke-width':3.5},g);S.fi=el('path',{'class':'fd','fill-opacity':.16},g);
S.v=el('line',{'class':'li','stroke-width':1.2,'stroke-dasharray':'3 4',y2:268},g);
S.tg=el('line',{'class':'ld','stroke-width':4,'stroke-linecap':'round'},g);S.dt=el('circle',{r:7,style:'fill:var(--ink)'},g);S.d2=el('circle',{r:6,'class':'fd'},g);
S.p=tx(g,10,34,'','b','start');S.gn=tx(g,10,62,'','D h','start');
tx(g,346,132,'CVR（傾き＝伸びやすさ）','s','end');tx(g,180,290,'いまのログオッズ','s');tx(g,60,180,'0.1押した伸び','D b','start');
S.mk=[[L,'a','A'],[0,'b','B']].map(function(r){var e=el('g',{},g),h=32*S.G(r[0]);el('rect',{x:X(r[0])-9,y:268-h,width:18,height:h,'class':'f'+r[1]},e);tx(e,X(r[0]),r[0]?252:287-h+18,(r[0]?'0.21':'2.50'),r[2]+' b').setAttribute('y',260-h);return e});
S.tw=tx(g,346,216,'約12倍','D h','end');
// 場面3：重みを右へ移す
var c=S.c=el('g',{},svg);S.sp=[.6/Math.sqrt(.25/.0196),.6];S.U=function(x){return 180+46*x};
tx(c,8,28,'重みの倍率','b','start');S.ra=el('path',{'class':'fd','fill-opacity':.2},c);S.rl=el('path',{'class':'ld',fill:'none','stroke-width':3},c);
tx(c,352,96,'値が大きいほど重く →','s','end');
S.rw=[150,230].map(function(y,j){var o={y:y,x:[],c:[]};
tx(c,8,y+5-(j?34:0),j?'ばらつき大':'ばらつき小','b','start');
el('line',{x1:60,x2:300,y1:y+20,y2:y+20,'class':'li','stroke-width':1.5},c).setAttribute('x1',j?50:100);
for(var k=-4;k<=4;k++){o.x.push(k*S.sp[j]);o.c.push(el('circle',{cx:S.U(k*S.sp[j]),cy:y,'class':j?'fb':'fa','fill-opacity':.6},c))}
el('path',{d:'M180,'+(y+22)+'l-7,13h14z','class':'li',fill:'none','stroke-width':1.5},c);
o.m=el('path',{'class':'fd'},c);o.t=tx(c,0,y+(j?54:34),j?'平均が大きく動く':'平均はほぼ動かない','D b',j?'middle':'start');return o});
// 場面4：p(1-p) の坂
var e=S.e=el('g',{},svg),Q=S.Q=function(p){return 46+1420*p},K=.2/.0196;S.W=function(p){return 240-150*K*p*(1-p)/1.65};var W=S.W;
el('path',{d:'M46,40V240H350','class':'li',fill:'none','stroke-width':1.5},e);
el('path',{d:H.curve(function(x){return W((x-46)/1420)},46,344,60),'class':'li',fill:'none','stroke-width':3},e);
tx(e,330,64,'p(1−p) の曲線','b','end');
el('rect',{x:Q(.02)-13,y:W(.02),width:26,height:240-W(.02),'class':'fa'},e);tx(e,Q(.02)+2,W(.02)-14,'＋0.2','A b');
S.nv=el('g',{},e);S.br=el('rect',{width:26,'class':'fd'},e);S.bt=tx(e,0,0,'','D h');
S.nl=el('path',{d:'M'+(Q(.02)+16)+','+W(.02)+'H'+(Q(.1)+36),'class':'la',fill:'none','stroke-width':2,'stroke-dasharray':'4 4'},S.nv);tx(S.nv,Q(.1)+42,W(.02)+5,'そのままなら0.2','A b','start');
[.02,.1,.2].forEach(function(p){tx(e,Q(p),260,100*p+'%','b')});tx(e,46,30,'伸び（pt）','s','start');tx(e,180,286,'いまのCVR。ログオッズの効果は共通とする','s');
// 場面5：A を2回微分
var f=S.f=el('g',{},svg),Z=S.Z=function(v){return 232+23*v};
S.fn=[[function(v){return Math.log(1+Math.exp(v))},96,14],[sg,190,60],[function(v){return sg(v)*(1-sg(v))},276,232]];
S.fd=S.fn.map(function(r,j){el('line',{x1:115,x2:349,y1:r[1],y2:r[1],'class':'li','stroke-width':1.2},f);
el('path',{d:H.curve(function(x){return r[1]-r[2]*r[0]((x-232)/23)},115,349,80),'class':j==1?'ld':'li',fill:'none','stroke-width':3.5},f);
return el('circle',{r:6.5,'class':j==1?'fd':'',style:j==1?'':'fill:var(--ink)'},f)});
S.fv=el('line',{y1:24,y2:276,'class':'li','stroke-width':1.5,'stroke-dasharray':'3 4'},f);
S.ft=el('line',{'class':'ld','stroke-width':3},f);
tx(f,10,70,'A(θ)','b h','start');S.f1=tx(f,10,162,'','D b','start');S.f2=tx(f,10,254,'','b','start');
tx(f,10,292,'1人ぶんの成約','s','start');tx(f,232,294,'自然母数 θ＝ログオッズ','s');
S.fa=[[104,'↓ 傾き'],[196,'↓ 傾き']].map(function(a){return tx(f,10,a[0]+8,a[1],'s','start')});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X;
op(S.q,1-s(t,5.1,5.6));var a=s(t,1.4,2.4);S.pu[0].set(100,264,100,264-46*a);S.pu[1].set(260,264,260,264-46*a);S.pu.forEach(function(e){op(e.g,s(t,1.3,1.5))});op(S.pl,s(t,1.6,2.2));op(S.ask,s(t,3,3.6));
// 場面2：左から右まで通ってから 50% に戻る
op(S.g,io(t,5.5,6.1,14.7,15.1));
var v=S.L+(-S.L)*s(t,7,9.3)+4.6*s(t,9.8,11)-4.6*s(t,11.2,12.2),mx=t<11?v:4.6,gn=S.G(v),x=X(v),p=S.sg(v),y=S.y1(v),sl=112*p*(1-p)/33;
var n=H.curve(function(z){return S.y2((z-180)/33)},X(S.L),Math.max(X(S.L)+.1,X(mx)),70);S.tr.setAttribute('d',n);S.fi.setAttribute('d',n+'V268H'+X(S.L)+'z');
S.dt.setAttribute('cx',x);S.dt.setAttribute('cy',y);S.d2.setAttribute('cx',x);S.d2.setAttribute('cy',S.y2(v));S.v.setAttribute('x1',x);S.v.setAttribute('x2',x);S.v.setAttribute('y1',y);
var u=26/Math.sqrt(1+sl*sl);S.tg.setAttribute('x1',x-u);S.tg.setAttribute('x2',x+u);S.tg.setAttribute('y1',y+u*sl);S.tg.setAttribute('y2',y-u*sl);
S.p.textContent='CVR '+(100*p).toFixed(0)+'%';S.gn.textContent='＋'+gn.toFixed(2)+'pt';
op(S.mk[0],s(t,6.3,6.8));op(S.mk[1],s(t,12.1,12.5));op(S.tw,s(t,12.7,13.2));op(S.d2,1-s(t,12.1,12.5));op(S.v,1-s(t,12.1,12.5));
// 場面3
op(S.c,io(t,15.2,15.8,22,22.4));var th=.62*s(t,16.8,19.6);
var d=H.curve(function(z){return 84-13*Math.exp(th*(z-180)/46)},70,290,40);S.rl.setAttribute('d',d);S.ra.setAttribute('d',d+'V84H70z');
S.rw.forEach(function(o){var w=o.x.map(function(z){return Math.exp(th*z)}),T=w.reduce(function(a,b){return a+b},0),m=0;
o.c.forEach(function(c,i){m+=w[i]*o.x[i]/T;c.setAttribute('r',(6.6*Math.sqrt(9*w[i]/T)).toFixed(2))});
var x=S.U(m);o.m.setAttribute('d','M'+x.toFixed(1)+','+(o.y+22)+'l-7,13h14z');o.t.setAttribute('x',o.x[8]>1?x:x+14);op(o.t,s(t,19.6,20.2))});
// 場面4
op(S.e,io(t,22.5,23,28.5,28.9));var pp=.02+.08*s(t,24.2,26.4),bx=S.Q(pp),by=S.W(pp);
S.br.setAttribute('x',bx-13);S.br.setAttribute('y',by);S.br.setAttribute('height',240-by);S.bt.setAttribute('x',bx-22);S.bt.setAttribute('y',by-12);S.bt.textContent='＋'+(.2*pp*(1-pp)/.0196).toFixed(1);
var k=s(t,24.2,24.6);op(S.br,k);op(S.bt,s(t,24.9,25.4));op(S.nv,s(t,26.2,26.7));
// 場面5
op(S.f,s(t,28.9,29.5));var h=S.L*(1-s(t,29.8,32)),z=S.Z(h);S.fv.setAttribute('x1',z);S.fv.setAttribute('x2',z);
S.fd.forEach(function(c,j){var r=S.fn[j];c.setAttribute('cx',z);c.setAttribute('cy',r[1]-r[2]*r[0](h))});
var P=S.sg(h),y0=96-14*S.fn[0][0](h),sa=14*P/23;S.ft.setAttribute('x1',z-34);S.ft.setAttribute('x2',z+34);S.ft.setAttribute('y1',y0+34*sa);S.ft.setAttribute('y2',y0-34*sa);
S.f1.textContent='平均 p＝'+P.toFixed(2);S.f2.textContent='分散 '+(P*(1-P)).toFixed(2)}});
/* aria: 約34秒のアニメーション。平均も標準偏差も同じ μ の分布で、平均を10万円に固定したまま日々のばらつきだけを8万円から12万円に広げると、μ の見積もりが8.7万円から11.3万円へ動く。合計だけで同じ精度を出すには3倍の日数が要る。μ が動く道は曲がっているので、合計と二乗和の2つが要る。 */
Teaser.start({day:69,bounds:[0,5.4,14.5,21.5,29.5,34],gate:5,
captions:[
'1日の利益は、平均も標準偏差も<b>同じ<span style="white-space:nowrap"><span class="D"> μ </span>万円</span></b>。未知の数は1つだけ。残す列は<span class="A">合計</span>だけで足りる？',
'<span class="A">平均</span>が同じ10万円でも、<span class="B">ばらつき</span>が広がると<span class="D"> μ の見積もり</span>は動く。合計だけでは足りない。',
'<span class="A">合計だけ</span>で見積もると、ぶれが大きい。<span class="D">二乗和も使った</span>精度に並ぶには、<b>3倍の日数</b>がいる。',
'<span class="D">μ が動く道</span>がまっすぐなら、向きは<b>1つ</b>で済む。曲がっていると、<span class="A">合計</span>と<span class="B">二乗和</span>の混ざり方が変わる。',
'<b>未知の数は1つでも、残す列は2つ</b>。<span class="D">道が曲がっている</span>ので、<span class="A">合計</span>と<span class="B">二乗和</span>の両方がいる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,g1=S.g1=function(z){return Math.exp(-z*z/2)};
// 場面1：平均と標準偏差が一緒に動く
var q=S.q=el('g',{},svg);S.X1=function(v){return 110+6*v};
S.b1=el('path',{'class':'fd ld','fill-opacity':.2,'stroke-width':3},q);
el('line',{x1:8,x2:352,y1:188,y2:188,'class':'li','stroke-width':1.5},q);
S.m1=el('line',{y2:188,'class':'ld','stroke-width':2.5},q);
el('line',{x1:110,x2:110,y1:180,y2:216,'class':'li','stroke-width':1.5},q);tx(q,102,216,'0','s','end');
S.a1=H.arrow(q,'a');S.a2=H.arrow(q,'b');S.t1=tx(q,0,234,'平均','A b');S.t2=tx(q,0,234,'標準偏差','B b');
S.h1=tx(q,350,40,'','D h','end');S.ask=el('g',{},q);tx(S.ask,180,284,'合計だけ？　二乗和もいる？','b');
// 場面2：平均を固定して散らばりだけ広げる
var g=S.g=el('g',{},svg),r=H.rng(11),z=[],n=60,ii=[];S.X2=function(v){return 124+5.6*v};
var Qn=function(p){var a=-6,b=6;for(var k=0;k<50;k++){var m=(a+b)/2,s=0,h=(m+8)/200;for(var j=0;j<200;j++)s+=Math.exp(-Math.pow(-8+h*(j+.5),2)/2)*h/2.5066;s<p?a=m:b=m}return a};
for(i=0;i<n;i++)z.push(Qn((i+.5)/n));var sd=Math.sqrt(z.reduce(function(a,b){return a+b*b},0)/(n-1));
tx(g,8,28,'毎日の利益','b','start');
el('path',{d:'M8,118H352','class':'li','stroke-width':1.5},g);tx(g,124,134,'0','s');
S.mn=el('line',{x1:S.X2(10),x2:S.X2(10),y1:36,y2:124,'class':'la','stroke-width':3},g);tx(g,S.X2(10),150,'平均 10万円のまま','A b');
S.dt=z.map(function(v){return{z:v/sd,c:el('circle',{cy:(46+62*r()).toFixed(1),r:4,'class':'fb','fill-opacity':.6},g)}});
S.X3=function(v){return 180+52*(v-10)};var X3=S.X3;
el('path',{d:'M76,222H284','class':'li','stroke-width':1.5},g);
[8,9,10,11,12].forEach(function(v){el('line',{x1:X3(v),x2:X3(v),y1:217,y2:227,'class':'li','stroke-width':1.5},g);});
tx(g,64,227,'8','s','end');tx(g,298,227,'12','s','start');
el('circle',{cx:X3(10),cy:222,r:8,'class':'fa'},g);tx(g,X3(10),203,'平均','A b');
S.s2=el('circle',{cy:222,r:8,'class':'fb'},g);S.st=tx(g,0,182,'','B b');S.ss=el('line',{y1:188,y2:214,'class':'lb','stroke-width':1.5,'stroke-dasharray':'3 4'},g);
S.eg=el('g',{},g);S.g0=el('path',{d:'M'+X3(26/3)+',228l-8,15h16z','class':'li',fill:'none','stroke-width':1.5},S.eg);
S.es=el('path',{'class':'fd'},g);S.et=tx(g,0,268,'','D h');tx(g,180,291,'見積もり ＝（平均＋2×標準偏差）÷3','s');
// 場面3：見積もりのぶれ
var c=S.c=el('g',{},svg);S.X4=function(v){return 180+52*(v-10)};
S.bA=el('path',{'class':'fa la','fill-opacity':.2,'stroke-width':3},c);S.bD=el('path',{'class':'fd ld','fill-opacity':.2,'stroke-width':3},c);
el('line',{x1:8,x2:352,y1:234,y2:234,'class':'li','stroke-width':1.5},c);
el('line',{x1:180,x2:180,y1:234,y2:241,'class':'li','stroke-width':1.5},c);tx(c,180,256,'本当の μ ＝ 10万円','b');
tx(c,180,284,'何度も見積もったときのぶれ','s');
tx(c,8,36,'合計＋二乗和','D b','start');tx(c,8,62,'100日','D h','start');
tx(c,352,36,'合計だけ','A b','end');S.dn=tx(c,352,62,'','A h','end');
// 場面4・5：係数の平面と曲がった道
var p=S.p=el('g',{},svg),PX=S.PX=function(a){return 60+150*a},PY=S.PY=function(b){return 44-150*b};
el('path',{d:'M60,44H346M60,44V276','class':'li',fill:'none','stroke-width':1.5},p);
tx(p,346,30,'合計に掛かる係数 →','A b','end');tx(p,60,293,'↓ 二乗和に掛かる係数','B b','start');
S.st1=el('g',{},p);el('line',{x1:60,x2:340,y1:PY(-.5),y2:PY(-.5),'class':'li','stroke-width':3,'stroke-dasharray':'7 5'},S.st1);
S.cv=el('path',{d:H.curve(function(x){var a=(x-60)/150;return PY(-a*a/2)},60,PX(1.72),70),'class':'ld',fill:'none','stroke-width':4},p);
S.tl=el('g',{},p);tx(S.tl,344,102,'標準偏差が1と既知','b','end');tx(S.tl,203,196,'向きはずっと横','b');S.tw=tx(p,346,74,'向きが変わっていく','b','end');
S.tc=el('g',{},p);tx(S.tc,72,206,'標準偏差が','D b','start');tx(S.tc,72,226,'μ と同じ','D b','start');
S.cA=H.arrow(p,'a');S.cB=H.arrow(p,'b');S.cD=el('circle',{r:8,'class':'fd'},p);S.mu=tx(p,0,0,'','b','end');
S.pj=el('path',{fill:'none','class':'la','stroke-width':2.5,'stroke-dasharray':'5 4'},p);S.pk=el('path',{fill:'none','class':'lb','stroke-width':2.5,'stroke-dasharray':'5 4'},p);
S.en=el('g',{},p);tx(S.en,348,74,'未知の数 1つ','D b','end');tx(S.en,348,98,'残す列 2つ','h','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
function bell(X,m,sd,B,h,a,b){return H.curve(function(x){return B-h*S.g1((x-X(m))/((X(1)-X(0))*sd))},a,b,90)+'V'+B+'H'+a+'z'}
op(S.q,1-s(t,5.3,5.8));
var m=7+6*s(t,.8,2.2)-3*s(t,2.5,3.6),X=S.X1;S.b1.setAttribute('d',bell(X,m,m,188,980/m,8,352));
S.m1.setAttribute('x1',X(m));S.m1.setAttribute('x2',X(m));S.m1.setAttribute('y1',188-980/m);
S.a1.set(X(0),210,X(m)-1,210);S.a2.set(X(m)+2,210,X(2*m),210);S.t1.setAttribute('x',X(m/2));S.t2.setAttribute('x',X(1.5*m)+4);
S.h1.textContent='μ ＝ '+m.toFixed(0)+'万円';op(S.ask,s(t,3.6,4.2));
// 場面2
op(S.g,io(t,5.7,6.3,14.2,14.6));var d=8+4*s(t,7.6,11.6),e=(10+2*d)/3,x=S.X3(e),y=S.X3(d);
S.dt.forEach(function(o){o.c.setAttribute('cx',S.X2(10+d*o.z).toFixed(1))});
S.s2.setAttribute('cx',y);S.ss.setAttribute('x1',y);S.ss.setAttribute('x2',y);S.st.setAttribute('x',y);S.st.textContent='標準偏差 '+d.toFixed(1);
S.es.setAttribute('d','M'+x+',228l-8,15h16z');S.et.setAttribute('x',x);S.et.textContent='μ は '+e.toFixed(1)+'万円';op(S.eg,s(t,8,8.6));
// 場面3
op(S.c,io(t,14.7,15.3,21.2,21.6));var u=s(t,16.8,19.6),N=100+200*u,sA=10/Math.sqrt(N),sD=10/Math.sqrt(300);
S.bD.setAttribute('d',bell(S.X4,10,sD,234,150,8,352));S.bA.setAttribute('d',bell(S.X4,10,sA,234,150*sD/sA,8,352));S.dn.textContent=Math.round(N)+'日';
// 場面4・5
op(S.p,s(t,21.7,22.3));var f=t>29.6;
op(S.st1,(1-.65*s(t,24.5,24.9))*(1-s(t,29.4,29.9)));op(S.tl,1-s(t,24.4,24.8));op(S.tw,io(t,25.6,26.1,29.2,29.6));var on=s(t,24.7,25.2);op(S.cv,on);op(S.tc,on);
var k,a,b,dx,dy,vis;
if(t<24.9){a=.25+.95*s(t,22.5,24.3);b=-.5;dx=1;dy=0;vis=1-s(t,24.5,24.8)}
else{a=f?1:.3+1.1*s(t,25.4,28.2);b=-a*a/2;k=Math.sqrt(1+a*a);dx=1/k;dy=a/k;vis=f?s(t,29.6,30.1):s(t,24.9,25.3)}
var px=S.PX(a),py=S.PY(b),R=58,ar=f?0:vis;
S.cD.setAttribute('cx',px);S.cD.setAttribute('cy',py);op(S.cD,vis);
S.cA.set(px,py,px+R*dx,py);S.cB.set(px+R*dx,py,px+R*dx,py+R*dy);op(S.cA.g,ar);op(S.cB.g,dy?ar:0);
S.mu.setAttribute('x',px-10);S.mu.setAttribute('y',py+20);S.mu.textContent='μ＝'+(1/a).toFixed(1);op(S.mu,t<24.9?0:vis*s(a,.42,.5));
var z=s(t,30.3,31.2);S.pj.setAttribute('d','M'+px+','+(py-8)+'V'+(py-8+(52-py)*z));S.pk.setAttribute('d','M'+(px-8)+','+py+'H'+(px-8+(68-px)*z));
op(S.pj,f&&z>0?1:0);op(S.pk,f&&z>0?1:0);op(S.en,s(t,31,31.6))}});
/* aria: 約33秒のアニメーション。10店の値を合計0、二乗和90のまま動かすと、正規分布の尤度の山は動かず、ロジスティック分布の山は0から−0.78へずれる。離れた1店の引く力が頭打ちになるからで、正規分布なら100万人分の記録も和だけに縮められる。 */
Teaser.start({day:70,bounds:[0,5.6,15,22.2,28.6,33],gate:5.2,
captions:[
'10店の売上の前週差（万円）を2回。<b>件数・合計・二乗和</b>は同じ。この3つだけ残せば足りるモデルは？',
'3つの数字を変えずに<span class="B">10店の値</span>を動かす。尤度の山は<span class="A">正規分布</span>では不動、<span class="D">ロジスティック</span>ではずれる。',
'<span class="A">正規</span>では遠い店ほど強く引く。<span class="D">ロジスティック</span>では1店の力は最大1で、＋9の遠さはほぼ効かない。',
'<span class="A">和で足りるモデル</span>なら、100万人ぶんの0/1も<span class="A">成約数1つ</span>。A/Bテストの再現が軽くなる。',
'和に溶かしても失わないのが<span class="A">指数型分布族</span>。何件集めても、残す数字の<b>個数は増えない</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,X=S.X=function(v){return 52+24*(v+3)};
// 合計0・二乗和90 の球面の上を、1回目から2回目へ回す（内積30なので角 acos(1/3)）
var U=[-3,-3,-3,-3,-3,3,3,3,3,3],V=[-1,-1,-1,-1,-1,-1,-1,-1,-1,9],al=Math.acos(30/90);
S.at=function(f){return U.map(function(a,i){return(Math.sin(al*(1-f))*a+Math.sin(al*f)*V[i])/Math.sin(al)})};
S.row=function(f){return U.map(function(_,i){return i<5?i:i<9?i-5+5*f:4*(1-f)})};
S.score=function(x,m){return x.reduce(function(s,q){return s+Math.tanh((q-m)/2)},0)};
S.mle=function(x){var a=-9,b=9;for(var k=0;k<40;k++){var m=(a+b)/2;if(S.score(x,m)>0)a=m;else b=m}return(a+b)/2};
S.m1=S.mle(V);
function axis(p,y){el('line',{x1:30,x2:352,y1:y,y2:y,'class':'li','stroke-width':1.3},p);[-3,0,3,6,9].forEach(function(v){tx(p,X(v),y+15,(v<0?'−':v>0?'+':'')+Math.abs(v),'s')})}
// 場面1
var q=S.q=el('g',{},svg);S.q1=[0,1].map(function(k){var g=el('g',{},q),y=k?176:70,x=k?V:U;axis(g,y);
 x.forEach(function(v,i){el('circle',{cx:X(v),cy:y-6-9*(k?(i==9?0:i):i%5),r:4.1,'class':'fb'},g)});tx(g,k?186:124,y-32,(k+1)+'回目','B b');return g});
S.q2=el('g',{},q);el('rect',{x:60,y:200,width:240,height:26,rx:5,fill:'var(--mk)'},S.q2);tx(S.q2,180,218,'件数 10　合計 0　二乗和 90','b');
S.q3=el('g',{},q);var sg=Math.PI/Math.sqrt(3),B=function(x){return 288-150*x};
tx(S.q3,120,262,'正規分布？','A b','end');tx(S.q3,240,262,'ロジスティック？','D b','start');
el('path',{d:H.curve(function(x){var z=(x-180)/11;return B(Math.exp(-z*z/2/sg/sg)/sg/2.5066)},126,234,50),fill:'none','class':'la','stroke-width':2.5},S.q3);
el('path',{d:H.curve(function(x){var z=(x-180)/11,e=Math.exp(-z);return B(e/(1+e)/(1+e))},126,234,50),fill:'none','class':'ld','stroke-width':2.5},S.q3);
// 場面2・5：値を動かすと尤度の山はどう動くか（横1あたり32）
var g=S.g=el('g',{},svg);S.top=el('g',{},g);axis(S.top,100);
S.dot=U.map(function(){return el('circle',{r:4.1,'class':'fb'},S.top)});
S.sum=tx(S.top,352,24,'','b','end');S.sq=tx(S.top,352,43,'','b','end');
var v=Math.PI*Math.PI/3;S.pan=[['a','A','正規分布',92],['d','D','ロジスティック分布',268]].map(function(r,k){var o={c:r[3]},p=el('g',{},g);
 o.ti=tx(p,r[3],146,r[2],r[1]+' b');el('line',{x1:r[3]-80,x2:r[3]+80,y1:252,y2:252,'class':'li','stroke-width':1.3},p);
 o.f=function(x){var L=function(m){return k?x.reduce(function(s,q){var e=Math.abs(q-m);return s-e-2*Math.log(1+Math.exp(-e))},0):x.reduce(function(s,q){return s-(q-m)*(q-m)/2/v},0)},m=k?S.mle(x):0,M=L(m);o.m=m;
  return H.curve(function(X){return 252-84*Math.exp(L((X-r[3])/32)-M)},r[3]-80,r[3]+80,54)};
 el('path',{d:o.f(U),fill:'none','class':'li','stroke-width':2,'stroke-dasharray':'4 4'},p);
 o.p=el('path',{'class':'f'+r[0]+' l'+r[0],'fill-opacity':.2,'stroke-width':3},p);o.l=el('line',{y1:168,y2:252,'class':'l'+r[0],'stroke-width':1.6},p);
 o.n=tx(p,r[3],275,'',r[1]+' h');return o});
S.nt=tx(g,180,294,'点線は1回目の尤度。2つのモデルの分散は同じ','s');
S.end=el('g',{},g);[[92,'3つの数字で足りる','A b'],[268,'10件とも要る','D b']].forEach(function(r){tx(S.end,r[0],294,r[1],r[2])});
el('rect',{x:20,y:66,width:144,height:30,rx:5,'class':'fa la','fill-opacity':.2,'stroke-width':1.6},S.end);tx(S.end,92,86,'件数・合計・二乗和','b');
V.forEach(function(x,i){var a=198+15.5*i;el('rect',{x:a-6.5,y:66,width:13,height:30,rx:3,'class':'fd ld','fill-opacity':.2,'stroke-width':1.2},S.end)});
tx(S.end,92,50,'何件でも3つ','A b');tx(S.end,268,50,'件数とともに増える','D b');
// 場面3：＋9の1店と−1の9店の綱引き。長さは力（1あたり36）
var c=S.c=el('g',{},svg);S.tug=[['a','A','正規分布',86],['d','D','ロジスティック分布',206]].map(function(r){var o={y:r[3],b:[]};
 tx(c,8,r[3]-46,r[2],r[1]+' b','start');for(i=0;i<10;i++)o.b.push(el('rect',{y:r[3]-14,height:28,'class':'f'+r[0],'fill-opacity':i==9?.95:.55},c));
 el('line',{x1:200,x2:200,y1:r[3]-28,y2:r[3]+24,'class':'li','stroke-width':2.5},c);
 o.L=tx(c,190,r[3]-22,'','b','end');o.R=tx(c,210,r[3]-22,'','b','start');o.t=tx(c,200,r[3]+43,'',r[1]+' h');return o});
tx(c,8,280,'−1の9店が左へ引く','B b','start');tx(c,352,280,'+9の1店が右へ引く','B b','end');
// 場面4：100万人の0/1を成約数へ（1マス5000人、CVR 2%で1000人ずつ乱数）
var e=S.e=el('g',{},svg),kn='2o2r2g232b2x2y2y3235242n2k392n2i2o2y2n2n2j33352f352x2u322t3c2r2r2y362k312t2y392h2v2z2y2p2a2v2u2k2u2n2d33242x2e2s3a2o2z2e202n2s2m302u2z322l2m2p302f2j302s2e2v2931302v2o2g2w3239272f202l2q31332t3a2e2l332j2e2i2z2n2o2w352r3g2p2w2d2p2n2o2j2p2i2c2d312a2r1x3b2x2z2l2h342k2v272h2r2x2e2w2q2m2x362z2v32302s322p2u382y312s2n32302k2x322x3a2d2b2f2j2q2u36392m2m2p2q2r382u2x2q2j3b2j2u2e2v2v3a2w272w2o2y1y2y2t292k2u2n2m';S.k=[0];for(i=0;i<200;i++)S.k.push(S.k[i]+parseInt(kn.substr(2*i,2),36)); // 乱数 H.rng(5) で5000人ずつ数えた結果（36進2桁）
S.n=tx(e,8,24,'','b','start');tx(e,352,24,'1群のデータ','s','end');
S.cell=function(n){var d='';for(var i=0;i<n;i++)d+='M'+(8+(i%25)*13.8).toFixed(1)+','+(34+Math.floor(i/25)*11)+'h12v9h-12z';return d};
el('path',{d:S.cell(200),style:'fill:var(--line)','fill-opacity':.6},e);S.fill=el('path',{'class':'fb','fill-opacity':.55},e);
S.dn=H.arrow(e,'a');S.dn.set(180,128,180,160);
el('rect',{x:95,y:166,width:170,height:44,rx:7,'class':'fa la','fill-opacity':.18,'stroke-width':2},e);S.kt=tx(e,180,195,'','A h');tx(e,274,193,'残すのは1つ','A b','start');
S.r=el('g',{},e);tx(S.r,180,246,'1万回再現するのに要る乱数（1群）','');tx(S.r,180,278,'100億個 → 1万個','A h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,fm=function(x,d){return(x<-.004?'−':'')+Math.abs(x).toFixed(d)};
op(S.q,1-s(t,5.6,6.1));op(S.q1[0],s(t,.1,.6));op(S.q1[1],s(t,1.1,1.6));op(S.q2,s(t,2.4,2.9));op(S.q3,s(t,3.5,4.1));
var fin=t>28,on5=s(t,28.9,29.5);op(S.g,fin?on5:H.io(t,6,6.6,14.8,15.2));op(S.top,fin?0:1);op(S.end,fin?s(t,29.6,30.4):0);op(S.nt,fin?0:1);
var f=fin?1:s(t,7.6,10.6)-s(t,10.9,11.9)*.6+s(t,12.1,13.4)*.6,x=S.at(f),R=S.row(f);
S.dot.forEach(function(c,i){c.setAttribute('cx',S.X(x[i]).toFixed(1));c.setAttribute('cy',(94-9*R[i]).toFixed(1))});
S.sum.textContent='合計 '+fm(x.reduce(function(a,b){return a+b},0),0);S.sq.textContent='二乗和 '+x.reduce(function(a,b){return a+b*b},0).toFixed(0);
if(t<15.4||t>28.5)S.pan.forEach(function(o){o.p.setAttribute('d',o.f(x));var X=o.c+32*o.m;o.l.setAttribute('x1',X);o.l.setAttribute('x2',X);o.n.setAttribute('x',fin?o.c:X);o.n.textContent='θ = '+fm(o.m,2)});
op(S.c,H.io(t,15.1,15.7,22,22.4));
var y=S.at(1),v=Math.PI*Math.PI/3,g=s(t,15.8,17),th=S.m1*s(t,18.4,20.6);
S.tug.forEach(function(o,k){var F=k?function(q){return Math.tanh(Math.abs(q-th)/2)}:function(q){return Math.abs(q)/v},a=F(-1)*g,b=F(9)*g,W=36;
o.b.forEach(function(e,i){e.setAttribute('x',(i==9?201.5:198.5-W*a*(i+1)).toFixed(2));e.setAttribute('width',Math.max(0,(i==9?W*b:W*a)-1.2).toFixed(2))});
o.L.textContent=F(-1).toFixed(2)+'×9＝'+(9*F(-1)).toFixed(2);o.R.textContent=F(9).toFixed(2);o.t.textContent='θ = '+(k?fm(th,2):'0.00')+(!k||t>20.5?' で釣り合う':' では左が勝つ');op(o.t,s(t,17.2,17.7)*(k&&t>18.4&&t<20.5?.999:1))});
op(S.e,H.io(t,22.3,22.8,28.4,28.8));var n=Math.round(200*s(t,22.9,25.6));S.fill.setAttribute('d',S.cell(n)||'M0,0');
S.n.textContent=(n/2).toFixed(0)+'万人ぶんの 0/1';S.kt.textContent='成約 '+S.k[n].toLocaleString('en-US')+'人';op(S.r,s(t,25.9,26.6))}});
/* aria: 約34秒のアニメーション。成約数の分布を傾けて平均を200件から270件に移すと、88万回に1回だった270件以上が2回に1回になる。重みを掛けて戻すと560回で確率が分かり、傾けすぎると必要な回数はまた増える。 */
Teaser.start({day:71,bounds:[0,5.4,13,21.5,29,34],gate:5,
captions:[
'1日1万人、CVR 2%。誤報は「成約<b>270件以上</b>」の日。その確率を誤差10%で知るのに、乱数は何回要る？',
'<span class="A">本物の世界</span>に右上がりの<span class="B">坂</span>を掛けて<span class="D">傾ける</span>。めったにない270件が、普通の日になる。',
'<span class="D">傾けた世界</span>で数え、<span class="B">重み</span>（本物なら何分の1の起きやすさか）を掛けて戻す。560回で足りる。',
'約<b>9000万回</b>が<span class="D">約560回</span>に。ただし傾けすぎると、また増える。<b>平均を境目に</b>合わせるのがこつ。',
'稀な出来事は、<span class="D">起きやすい世界</span>で数えて、<span class="B">重み</span>で<span class="A">本物の世界</span>へ戻す。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,N=1e4;
function lg(z){z+=6;for(var c=0,i=1;i<=6;i++)c+=Math.log(z-i);return(z-.5)*Math.log(z)-z+.9189385332+1/(12*z)-1/(360*z*z*z)-c}
var C=[];for(k=0;k<=500;k++)C.push(lg(N+1)-lg(k+1)-lg(N-k+1));
var pm=S.pm=function(k,p){return Math.exp(C[k]+k*Math.log(p)+(N-k)*Math.log(1-p))};
S.tail=function(p){for(var s=0,k=270;k<=500;k++)s+=pm(k,p);return s};
var X=S.X=function(v){return 14+1.75*(v-140)};
S.bell=function(p,b,h,v0){for(var d='',v=v0||140;v<=332;v+=2)d+=(d?'L':'M')+X(v).toFixed(1)+','+(b-h*pm(v,p)/.0285).toFixed(1);return d};
S.close=function(d,b,v0){return d+'L'+X(332)+','+b+'L'+X(v0||140)+','+b+'z'};
// 重み e^{K(s)−sy}＝本物の確率÷傾けた確率（p=2.7%）
var sl=Math.log(.027/.973*.98/.02),w=function(y){return Math.exp(N*Math.log(.98/.973)-sl*y)};
// 560回ずつの実験
var r=H.rng(25);function cdf(p){for(var c=[],s=0,k=0;k<=500;k++)c.push(s+=pm(k,p));return function(){var u=r(),k=130;while(k<500&&c[k]<u)k++;return k}}
var d2=cdf(.02),d27=cdf(.027),e=0,h=0;S.a=[];S.y=[];S.est=[0];S.hit=[0];
for(i=0;i<560;i++){S.a.push(d2());k=d27();S.y.push(k);if(k>=270){h++;e+=w(k)}S.est.push(e/(i+1)*1e6);S.hit.push(h)}
S.hist=function(D,n,b,h){for(var c={},d='',i=0;i<n;i++){var j=Math.floor(D[i]/5);c[j]=(c[j]||0)+1}for(i in c)d+='M'+(X(i*5)+.6).toFixed(1)+','+b+'v'+(-c[i]*(h||.78)).toFixed(1)+'h7.6V'+b+'z';return d||'M0,0'};
function ax(p,y,t){el('line',{x1:8,x2:352,y1:y,y2:y,'class':'li','stroke-width':1.3},p);if(t)[200,270].forEach(function(v){tx(p,X(v),y+17,v+'件',v==270?'b':'s')})}
function wall(p,a,b){el('rect',{x:X(270),y:a,width:352-X(270),height:b-a,fill:'var(--mk)','fill-opacity':.35},p);el('line',{x1:X(270),x2:X(270),y1:a,y2:b,'class':'li','stroke-width':2,'stroke-dasharray':'5 4'},p)}
// 場面1
var q=S.q=el('g',{},svg);wall(q,36,190);tx(q,X(301),28,'アラート','b');S.qh=el('path',{'class':'fa','fill-opacity':.5},q);
S.qb=el('path',{d:S.bell(.02,190,118),fill:'none','class':'la','stroke-width':2.5},q);ax(q,190,1);S.qn=tx(q,8,28,'','A b','start');
S.qq=el('g',{},q);tx(S.qq,180,246,'270件以上は、まだ0回','b');tx(S.qq,180,276,'1万回？　100万回？　もっと？','');
// 場面2・5
var g=S.g=el('g',{},svg);S.wl=el('g',{},g);wall(S.wl,92,232);
S.b0=el('path',{d:S.close(S.bell(.02,232,128),232),'class':'fa la','fill-opacity':.15,'stroke-width':2},g);
S.b1=el('path',{'class':'fd ld','fill-opacity':.25,'stroke-width':3},g);ax(g,232,1);
S.sl=el('line',{x1:X(150),x2:X(325),'class':'lb','stroke-width':3.5,'stroke-linecap':'round'},g);
S.st=tx(g,14,20,'掛ける坂（対数目盛）','B b','start');S.cv=null;
S.od=el('g',{},g);S.cv=tx(S.od,180,268,'','s');S.on=tx(S.od,180,291,'','D h');
var z=S.z=el('g',{},g);S.z1=H.arrow(z,'b');S.z1.set(136,48,234,48);S.z2=H.arrow(z,'b');S.z2.set(234,78,136,78);
tx(z,185,36,'傾ける','B b');tx(z,185,98,'重みで戻す','B b');
tx(z,X(200)-28,98,'本物','A b');tx(z,X(270)+34,86,'傾けた','D b');tx(z,106,291,'約88万回に1回','A h');tx(z,268,291,'約2回に1回','D h');tx(z,180,268,'270件以上になるのは','s');
// 場面3
var c=S.c=el('g',{},svg);wall(c,24,82);wall(c,119,180);S.h=[['fa',82],['fd',180]].map(function(r){var p=el('path',{'class':r[0],'fill-opacity':.6},c);ax(c,r[1]);return p});
tx(c,8,20,'本物の世界','A b','start');tx(c,8,112,'傾けた世界','D b','start');tx(c,X(270)+4,98,'270件','s','start');
S.ha=tx(c,350,20,'','A b','end');S.hd=tx(c,350,112,'','D b','end');
var Yq=S.Yq=function(v){return 290-30*v};S.Xq=function(n){return 56+n*.36};var T=S.tail(.02)*1e6;S.T=T;
el('rect',{x:56,y:Yq(T*1.1),width:202,height:3*T*2,fill:'var(--mk)'},c);el('path',{d:'M56,208V290H258',fill:'none','class':'li','stroke-width':1.3},c);
tx(c,50,Yq(T)+5,'1.13','b','end');tx(c,50,294,'0','s','end');tx(c,8,201,'推定値（100万回あたり、帯は±10%）','s','start');
S.pa=el('path',{fill:'none','class':'la','stroke-width':3},c);S.pd=el('path',{fill:'none','class':'ld','stroke-width':3},c);
tx(c,350,236,'重みを掛けて','B b','end');S.ed=tx(c,350,259,'','D h','end');S.ea=tx(c,350,292,'','A b','end');S.en=tx(c,350,201,'','s','end');
// 場面4：必要な回数（相対誤差10%）を傾ける先のCVRごとに計算
var u=S.u=el('g',{},svg),th=S.tail(.02);S.need=function(p){for(var m=0,k=270;k<=500;k++)m+=Math.pow(pm(k,.02),2)/pm(k,p);return 100*(m/th/th-1)};
S.Xu=function(p){return 62+262*(p-.02)/.011};S.Yu=function(n){return 232-33*(Math.log(n)/Math.LN10-2)};
S.uc=[];for(i=0;i<=55;i++){var p=.02+.0002*i;S.uc.push([S.Xu(p),S.Yu(S.need(p))])}
[[2,'100'],[4,'1万'],[6,'100万'],[8,'1億']].forEach(function(r){var y=232-33*(r[0]-2);el('line',{x1:56,x2:340,y1:y,y2:y,style:'stroke:var(--line)','stroke-width':1.2},u);tx(u,50,y+5,r[1],'s','end')});
tx(u,8,14,'必要な回数（誤差10%）','b','start');[2,2.7,3].forEach(function(v){tx(u,S.Xu(v/100),252,v.toFixed(1)+'%',v==2.7?'D b':'s')});tx(u,350,274,'乱数を引く世界のCVR','s','end');
S.ul=el('line',{x1:S.Xu(.027),x2:S.Xu(.027),y1:S.Yu(560),y2:236,'class':'ld','stroke-width':1.5,'stroke-dasharray':'4 4'},u);
S.up=el('path',{fill:'none','class':'ld','stroke-width':3.5,'stroke-linejoin':'round'},u);S.ud=el('circle',{r:8,'class':'fd'},u);S.un=tx(u,345,66,'','D h','end');S.uh=tx(u,345,90,'','','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X;
function man(n){return n>=1e4?Math.round(n/1e4)+'万':n>=1000?Math.round(n/100)*100+'':n>=100?Math.round(n/10)*10+'':n>=9.5?n.toFixed(0):n>2.05?n.toFixed(1):'2'}
op(S.q,1-s(t,5.4,5.9));var n=Math.round(560*s(t,.3,3));S.qh.setAttribute('d',S.hist(S.a,n,190,1.48));S.qn.textContent='1日の成約数を'+n+'回';op(S.qq,s(t,3.2,3.8));
var fin=t>28.5;op(S.g,fin?s(t,29.2,29.8):H.io(t,5.8,6.4,12.8,13.2));op(S.z,fin?s(t,29.9,30.7):0);
var f=fin?1:s(t,7.2,11.2),sl=Math.log(.027/.973*.98/.02)*f,o=.02/.98*Math.exp(sl),p=o/(1+o);
S.b1.setAttribute('d',S.close(S.bell(p,232,128),232));op(S.b1,f>0?1:0);op(S.wl,1);
// 坂：200件を支点に、対数目盛で傾き s の直線
[['x1','y1',150],['x2','y2',325]].forEach(function(r){S.sl.setAttribute(r[1],58-sl*1.05*(r[2]-200))});
op(S.sl,fin?0:1);op(S.st,fin?0:1);op(S.od,fin?0:1);S.cv.textContent='CVR '+(100*p).toFixed(1)+'% の世界で270件以上になるのは';
var q=1/S.tail(p);S.on.textContent='約'+man(q)+'回に1回';
// 560回ずつ
op(S.c,H.io(t,13.1,13.7,21.3,21.7));n=Math.max(1,Math.round(560*Math.pow(s(t,13.8,19.2),1.3)));S.h[0].setAttribute('d',S.hist(S.a,n,82));S.h[1].setAttribute('d',S.hist(S.y,n,180));
S.ha.textContent='270件以上 0回';S.hd.textContent='270件以上 '+S.hit[n]+'回';S.en.textContent=n+'回';
for(var d='',i=1;i<=n;i+=i<30?1:4)d+=(d?'L':'M')+S.Xq(i).toFixed(1)+','+Math.max(208,S.Yq(S.est[i])).toFixed(1);S.pd.setAttribute('d',d+'L'+S.Xq(n)+','+Math.max(208,S.Yq(S.est[n])));S.pa.setAttribute('d','M56,290H'+S.Xq(n));
S.ed.textContent=''+S.est[n].toFixed(2);S.ea.textContent='推定 0';
// U字
op(S.u,H.io(t,21.6,22.2,28.8,29.2));var c=.02+.007*s(t,22.6,25.2)+.003*s(t,26.2,27.4),L=Math.min(55,(c-.02)/.0002),m=Math.floor(L+1e-6);
for(d='M'+S.uc[0].join(),i=1;i<=m;i++)d+='L'+S.uc[i][0].toFixed(1)+','+S.uc[i][1].toFixed(1);n=S.need(c);S.up.setAttribute('d',d+'L'+S.Xu(c)+','+S.Yu(n));
S.ud.setAttribute('cx',S.Xu(c));S.ud.setAttribute('cy',S.Yu(n));S.un.textContent='約'+man(n)+'回';S.uh.textContent='平均 '+(1e4*c).toFixed(0)+'件の世界で引く';op(S.ul,s(t,25,25.4))}});
/* aria: 約34秒のアニメーション。平均★4.0の釣り合いを保ったまま内訳を動かすと、エントロピーは★5が46%の形で最大になる。100人に配る並べ方の数でも、★4に山を置いた案の約4.8万倍ある。 */
Teaser.start({day:72,bounds:[0,5.4,14,22,29,34],gate:5,
captions:[
'古いレポートに残るのは<b>平均★4.0</b>だけ。内訳を決めつけずに推測するなら、一番多い星は？',
'釣り合いは★4.0のまま、内訳だけを動かす。<b>決めつけなさ</b>（エントロピー）の頂上は<span class="D">★5が最多</span>。',
'100人に★を配る<b>並べ方の数</b>で比べる。平均は同じ4.0でも、<span class="D">★5が最多の内訳</span>が圧倒的に多い。',
'平均3.0なら全部同じ。4.0へ動かすと、<span class="B">となりの星との比</span>が<b>どこでも同じ</b>まま傾いていく。',
'平均だけ知っているなら、<span class="D">同じ比で並ぶ形</span>が一番控えめ。ただし<b>現実の証拠ではない</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,X=S.X=function(v){return 180+66*(v-3)};
function lg(z){z+=6;for(var c=0,i=1;i<=6;i++)c+=Math.log(z-i);return(z-.5)*Math.log(z)-z+.9189385332+1/(12*z)-1/(360*z*z*z)-c}
// 比 r で並ぶ分布と、平均が m になる r
S.geo=function(r){var p=[1,r,r*r,r*r*r,r*r*r*r],z=p.reduce(function(a,b){return a+b});return p.map(function(x){return x/z})};
S.mean=function(p){return p.reduce(function(a,x,i){return a+x*(i+1)},0)};
S.solve=function(m){var a=.2,b=9;for(var i=0;i<40;i++){var c=(a+b)/2;if(S.mean(S.geo(c))<m)a=c;else b=c}return(a+b)/2};
S.H=function(p){return-p.reduce(function(a,x){return a+(x>0?x*Math.log(x):0)},0)};
S.pA=[.02,.05,.15,.47,.31];S.pB=S.geo(S.solve(4));S.mix=function(e){return S.pA.map(function(a,i){return a+e*(S.pB[i]-a)})};
function beam(p,y){el('line',{x1:14,x2:346,y1:y,y2:y,'class':'li','stroke-width':3,'stroke-linecap':'round'},p);[1,2,3,4,5].forEach(function(v){tx(p,X(v),y+18,'★'+v,'b')});return el('path',{d:'M0,'+(y+25)+'l-11,17h22z','class':'fb'},p)}
// 場面1：内訳は「？」。支点だけが4.0にある
var q=S.q=el('g',{},svg);tx(q,180,24,'古いレポート（レビュー）','s');
S.qb=[1,2,3,4,5].map(function(v){var g=el('g',{},q);el('rect',{x:X(v)-22,y:76,width:44,height:74,fill:'none','class':'li','stroke-width':1.6,'stroke-dasharray':'5 4'},g);tx(g,X(v),120,'？','h');return g});
S.qf=beam(q,152);S.qf.setAttribute('transform','translate('+X(4)+',0)');tx(q,X(4),214,'平均 4.0','B b');
S.qq=el('g',{},q);tx(S.qq,180,262,'平均が★4.0だから、★4？','b');tx(S.qq,180,287,'それとも★5？','');
// 場面2・4・5：棒と支点（1%＝2px）
var g=S.g=el('g',{},svg),B=S.B=142;S.gh=el('g',{},g);
S.pA.forEach(function(p,i){el('rect',{x:X(i+1)-22,y:B-200*p,width:44,height:200*p,'class':'li',fill:'none','stroke-width':1.5,'stroke-dasharray':'4 4'},S.gh)});
S.r=S.pA.map(function(_,i){return el('rect',{x:X(i+1)-19,width:38,'class':'fd','fill-opacity':.6},g)});
S.t=S.pA.map(function(_,i){return tx(g,X(i+1),0,'','D b')});S.f=beam(g,B+1.5);S.ft=tx(g,0,B+61,'','B b');
var h=S.h=el('g',{},g);S.Xh=function(e){return 118+112*e};S.Yh=function(v){return 284-350*(v-1.18)};
el('path',{d:'M'+S.Xh(-.15)+',288H'+S.Xh(2),'class':'li','stroke-width':1.3},h);
el('path',{d:H.curve(function(x){return S.Yh(S.H(S.mix((x-118)/112)))},S.Xh(-.12),S.Xh(2),50),fill:'none','class':'li','stroke-width':2.5},h);
S.ho=el('circle',{r:7.5,'class':'fd'},h);tx(h,S.Xh(1),280,'← ★4を多く　　★5を多く →','s');tx(h,8,232,'エントロピー','b','start');S.hn=tx(h,8,258,'','D h','start');
S.gt=tx(h,8,20,'点線：★4に山を置いた案','s','start');
// 場面4：となりとの比
S.rt=el('g',{},g);S.ar=[1,2,3,4].map(function(v){return tx(S.rt,X(v+.5),B+90,'','B b')});tx(S.rt,X(3),B+112,'右どなりは何倍か','s');S.rb=tx(S.rt,180,B+145,'','B h');
S.end=el('g',{},g);S.cv=el('path',{fill:'none','class':'ld','stroke-width':3},S.end);
var L=S.pB[0],R=S.solve(4);S.cv.setAttribute('d',H.curve(function(x){return B-200*L*Math.pow(R,(x-X(1))/66)},X(1),X(5),50));
var f=tx(S.end,180,240,'e','D h');el('tspan',{'baseline-shift':'super','font-size':'70%'},f,'θx');el('tspan',{},f,' の形（指数型分布族）');tx(S.end,180,264,'x は星の数、θ = log 1.76 ≈ 0.57','');tx(S.end,180,288,'平均しか知らないときの、推測の出発点','s');
// 場面3：100人を1人ずつ動かす。3回に分けて (+1,+1,0,−7,+5)、毎回平均は4.0に戻る
var c=S.c=el('g',{},svg),nA=S.nA=[2,5,15,47,31],D=S.D=[3,3,0,-21,15],pos=S.pos=function(k,j){return[X(k+1)-18+9*(j%5),148-9*Math.floor(j/5)]};
S.d=[];nA.forEach(function(n,k){for(var j=0;j<n;j++){var o={a:pos(k,j),w:-1};if(k==3&&j>=26){var m=46-j,w=Math.floor(m/7),s=m%7;o.w=w;o.s=s;o.b=s==0?pos(0,2+w):s==1?pos(1,5+w):pos(4,31+5*w+s-2)}
 o.e=el('circle',{cx:o.a[0],cy:o.a[1],r:3.6,'class':o.w<0?'li':'fd'},c);if(o.w<0)o.e.setAttribute('style','fill:var(--sub);stroke:none');S.d.push(o)}});
S.cf=beam(c,155);S.cf.setAttribute('transform','translate('+X(4)+',0)');S.cn=nA.map(function(n,i){return tx(c,X(i+1),0,'','b')});tx(c,X(4)+17,194,'平均 4.0','B b','start');
S.w=function(u){return Math.exp(nA.reduce(function(a,b,i){return a+lg(b+1)-lg(b+D[i]*u+1)},0))};
tx(c,180,238,'100人への配り方の数（最初の内訳の何倍か）','');S.wn=tx(c,180,270,'','D h');S.wn.setAttribute('style','font-size:28px');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,B=S.B;
op(S.q,1-s(t,5.4,5.9));S.qb.forEach(function(g,i){op(g,s(t,.2+.25*i,.7+.25*i))});op(S.qq,s(t,3,3.6));
var sc=t<18?2:t<28.95?4:5;op(S.g,sc==2?H.io(t,5.8,6.4,13.8,14.2):s(t,22,22.6));
op(S.h,sc==2?1:0);op(S.gh,sc==2?1:0);
// 平均4.0のまま、★4に山→最大→行きすぎ→戻る
var e=1.75*s(t,7,10.6)-.75*s(t,11,12.7),m=sc==2?4:3+s(t,23.6,27),r=S.solve(m),p=sc==2?S.mix(e):S.geo(r);
p.forEach(function(v,i){S.r[i].setAttribute('y',(B-200*v).toFixed(1));S.r[i].setAttribute('height',(200*v).toFixed(1));S.t[i].setAttribute('y',(B-7-200*v).toFixed(1));S.t[i].textContent=Math.round(100*v)+'%';op(S.t[i],1-(sc==5?s(t,29,29.5):0))});
S.f.setAttribute('transform','translate('+X(m).toFixed(1)+',0)');S.ft.setAttribute('x',X(m));S.ft.textContent='平均 '+m.toFixed(1);
var h=S.H(S.mix(e));S.ho.setAttribute('cx',S.Xh(e));S.ho.setAttribute('cy',S.Yh(h));S.hn.textContent=h.toFixed(2);
op(S.rt,sc>=4?1-s(t,29,29.5):0);S.ar.forEach(function(a){a.textContent='×'+r.toFixed(2)});S.rb.textContent='どこでも ×'+r.toFixed(2);op(S.end,s(t,29.6,30.4));
// 100人
op(S.c,H.io(t,14.1,14.7,21.8,22.2));var W=[0,1,2].map(function(w){return s(t,15.4+1.6*w,16.8+1.6*w)}),u=(W[0]+W[1]+W[2])/3;
S.d.forEach(function(o){if(o.w<0)return;var a=15.4+1.6*o.w+.06*o.s,k=s(t,a,a+1);o.e.setAttribute('cx',(o.a[0]+(o.b[0]-o.a[0])*k).toFixed(1));o.e.setAttribute('cy',(o.a[1]+(o.b[1]-o.a[1])*k-26*Math.sin(Math.PI*k)).toFixed(1))});
S.cn.forEach(function(c,i){var n=S.nA[i]+S.D[i]*u;c.textContent=Math.round(n)+'人';c.setAttribute('y',148-9*Math.max(Math.ceil(n/5-1e-6),1)-1);if(i==3)op(c,W.some(function(w){return w>.01&&w<.97})?.15:1)});
var w=S.w(u);S.wn.textContent=w<1.05?'1倍':w>=1e4?'約'+(w/1e4).toFixed(1)+'万倍':'約'+(w<100?w.toFixed(0):Math.round(w/10)*10)+'倍'}});
/* aria: 約34秒のアニメーション。2日続けて予約0件の確率を偏りなく推定すると、答えは毎回+1か−1になり、平均だけが真の値0.135に合う。偏りが0でも散らばりが大きいと、誤差は大きい。 */
Teaser.start({day:73,bounds:[0,5.4,14.5,22.5,29,34],gate:5,
captions:[
'予約はポアソン分布。今日の<b>3件</b>だけを見て「2日続けて0件」の確率を<span class="D">偏りなく</span>推定すると、いくつ？',
'答えは<span class="D">−1</span>。偶数件なら＋1、奇数件なら−1と答える。<b>平均だけ</b>が<span class="A">真の値</span>に合っていく。',
'＋1と−1を<b>打ち消し合わせる</b>と、どの λ でも<span class="A">真の値</span>だけが残る。偏り0の式は、これ1つしかない。',
'ばらつきの推定が負に出たときも同じ。<b>0に直す</b>と、偏りは出ても<span class="D">平均二乗誤差</span>は必ず減る。',
'<b>誤差²＝散らばり²＋偏り²</b>。<span class="D" style="white-space:nowrap">偏り0</span>でも、散らばりが大きければ、1回ごとの答えは遠い。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
function sup(p,x,y,a,b,c,an){var e=tx(p,x,y,a,c,an);el('tspan',{'baseline-shift':'super','font-size':'70%'},e,b);return e}
var pm=S.pm=function(k,l){for(var p=Math.exp(-l),i=1;i<=k;i++)p*=l/i;return p};
// 場面1
var q=S.q=el('g',{},svg);S.qc=[['今日','3件'],['明日','0件？'],['明後日','0件？']].map(function(r,i){var g=el('g',{},q),x=68+112*i;
 el('rect',{x:x-46,y:34,width:92,height:84,rx:8,'class':i?'li':'fb lb','fill-opacity':i?0:.18,'stroke-width':2,'stroke-dasharray':i?'5 4':'none'},g);tx(g,x,58,r[0],'s');tx(g,x,95,r[1],(i?'':'B ')+'h');return g});
S.qa=el('g',{},q);el('rect',{x:50,y:180,width:260,height:14,rx:4,style:'fill:var(--line)'},S.qa);tx(S.qa,50,212,'0%','s');tx(S.qa,310,212,'100%','s');tx(S.qa,180,164,'2日続けて0件の確率','b');
S.qm=el('path',{d:'M0,176l-8,-12h16z','class':'fd',opacity:0},S.qa);S.qq=tx(q,180,262,'ほぼ0%？　5%？　それとも？','b');
// 場面2・4：縦軸は推定値 −1〜1
var g=S.g=el('g',{},svg),Y=S.Y=function(v){return 154-104*v},tau=S.tau=Math.exp(-2);
S.zn=el('rect',{x:46,y:Y(1),width:304,height:104,fill:'var(--mk)','fill-opacity':.32},g);
[1,0,-1].forEach(function(v){el('line',{x1:46,x2:350,y1:Y(v),y2:Y(v),style:'stroke:var(--line)','stroke-width':1.3},g);tx(g,40,Y(v)+5,v<0?'−1':v>0?'+1':'0','b','end')});
S.tl=el('line',{x1:46,x2:350,y1:Y(tau),y2:Y(tau),'class':'la','stroke-width':2.5,'stroke-dasharray':'6 4'},g);
S.g2=el('g',{},g);tx(S.g2,350,Y(1)+20,'確率がとれる範囲','s','end');S.tt=tx(S.g2,350,Y(0)+20,'真の値 0.135','A b','end');
var r=H.rng(734),m=0;S.X=[];S.m=[0];for(i=0;i<200;i++){var U=r(),c=pm(0,1);k=0;while(U>c){k++;c+=pm(k,1)}S.X.push(k);m+=k%2?-1:1;S.m.push(m/(i+1))}
S.dt=el('path',{fill:'none','class':'ld','stroke-linecap':'round'},S.g2);S.ml=el('path',{fill:'none','class':'li','stroke-width':3,'stroke-linejoin':'round'},S.g2);
S.now=tx(S.g2,46,30,'','h','start');S.mt=tx(S.g2,46,293,'','h','start');S.nn=tx(S.g2,350,30,'','s','end');
// 場面4：λ=1 の100日ぶん（偶数57、奇数43）
var a=S.g4=el('g',{},g);S.pe=S.pm(0,1)+pm(2,1)+pm(4,1)+pm(6,1)+pm(8,1);S.blob=function(n,x,y){for(var d='',i=0;i<n;i++)d+='M'+(x+9*(i%20))+','+(y-10+10*Math.floor(i/20)).toFixed(1)+'h0';return d};
S.pe1=el('path',{fill:'none','class':'ld','stroke-width':7,'stroke-linecap':'round',d:S.blob(57,62,Y(1))},a);S.po=el('path',{fill:'none','class':'ld','stroke-width':7,'stroke-linecap':'round'},a);
tx(a,62,24,'100日ぶんの答え（λ＝1）','s','start');S.pt=tx(a,62,0,'','D b','start');S.ds=H.arrow(a,'d');S.dn=tx(a,302,0,'','D b','start');
tx(a,46,293,'平均二乗誤差','b','start');S.ms=tx(a,144,294,'','D h','start');S.bs=tx(a,350,293,'','b','end');
// 場面3：ポアソンの確率に＋−をつけて打ち消す
var c=S.c=el('g',{},svg);S.K=[0,1,2,3,4,5,6];S.pb=S.K.map(function(k){return el('rect',{x:16+25*k,width:20,'class':k%2?'fb':'fd','fill-opacity':.6},c)});
el('line',{x1:8,x2:352,y1:150,y2:150,'class':'li','stroke-width':1.5},c);S.kl=S.K.map(function(k){return tx(c,26+25*k,168,k+'','s')});tx(c,196,168,'件','s','start');
tx(c,8,22,'件数ごとの確率','b','start');tx(c,190,60,'偶数：＋','D b','end');tx(c,190,222,'奇数：−','B b','end');
S.te=el('rect',{x:222,width:44,'class':'fd','fill-opacity':.6},c);S.to=el('rect',{x:272,width:44,'class':'fb','fill-opacity':.6},c);S.gp=el('rect',{x:272,width:44,'class':'fa la','fill-opacity':.35,'stroke-width':2},c);
S.gt=tx(c,322,0,'残り','A b','start');S.l1=tx(c,8,262,'','b','start');S.l2=tx(c,8,290,'','A h','start');
// 場面5：直角三角形（1あたり175px）
var e=S.e=el('g',{},svg);S.tr=[[88,0,Math.sqrt(1-tau*tau),'d','D'],[228,0,0,'b','B']].map(function(r,i){
 if(i){var M=0,Q=0;for(k=0;k<20;k++){M+=pm(k,1)*Math.exp(-2*k);Q+=pm(k,1)*Math.exp(-4*k)}r[1]=M-tau;r[2]=Math.sqrt(Q-M*M)}
 return{x:r[0],b:r[1],s:r[2],v:el('line',{'class':'l'+r[3],'stroke-width':5,'stroke-linecap':'round'},e),h:el('line',{'class':'l'+r[3],'stroke-width':5,'stroke-linecap':'round'},e),z:el('line',{'class':'l'+r[3],'stroke-width':2.5,'stroke-dasharray':'6 5'},e)}});
el('line',{x1:20,x2:340,y1:216,y2:216,style:'stroke:var(--line)','stroke-width':1.3},e);
tx(e,76,130,'散らばり','D','end');sup(e,88,24,'(−1)','X','D b');tx(e,88,236,'偏り 0','D b');
tx(e,218,180,'散らばり','B','end');tx(e,276,168,'誤差','B b','start');tx(e,253,236,'偏り','B b');sup(e,250,24,'e','−2X','B b');tx(e,250,46,'λ に X を入れただけ','s');
tx(e,180,262,'平均二乗誤差（λ＝1）','s');tx(e,88,289,(1-tau*tau).toFixed(2),'D h');tx(e,250,289,(S.tr[1].b*S.tr[1].b+S.tr[1].s*S.tr[1].s).toFixed(2),'B h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,Y=S.Y,tau=S.tau,i,d,g=function(x,n){return(x<0?'−':'+')+Math.abs(x).toFixed(n)};
op(S.q,1-s(t,5.4,5.9));S.qc.forEach(function(e,i){op(e,s(t,.2+.6*i,.8+.6*i))});op(S.qa,s(t,2.2,2.8));op(S.qq,s(t,3.4,4));op(S.qm,s(t,2.8,3.2));S.qm.setAttribute('transform','translate('+(180+126*Math.sin(2.4*(Math.min(t,5.4)-2.8)))+',0)');
var L=t>18;op(S.g,L?H.io(t,22.6,23.2,28.8,29.2):H.io(t,5.8,6.4,14.3,14.7));op(S.g2,L?0:1);op(S.g4,L?1:0);
// 1日ずつ。最初の6日はゆっくり
var u=(t-6.6)/.75,n=Math.max(0,u<6?Math.floor(u)+1:Math.round(6+194*Math.pow(s(t,11.1,13.3),1.6)));if(t<6.6)n=0;n=Math.min(200,n);
var W=292/Math.max(12,n),dx=function(i){return 52+W*(i-.5)},b='';d='';
for(i=1;i<=n;i++){d+='M'+dx(i).toFixed(1)+','+Y(S.X[i-1]%2?-1:1)+'h0';b+=(i>1?'L':'M')+dx(i).toFixed(1)+','+Y(S.m[i]).toFixed(1)}
S.dt.setAttribute('d',d||'M0,0');S.dt.setAttribute('stroke-width',n>12?Math.max(4,10-n/20):12);op(S.dt,n?1:0);S.ml.setAttribute('d',b||'M0,0');op(S.ml,n>1?1:0);
i=Math.max(1,n);S.now.textContent=n>6?'':n?(n==1?'今日':'別の日')+S.X[i-1]+'件 → '+(S.X[i-1]%2?'−1':'+1'):'';
S.mt.textContent=n?'ここまでの平均 '+g(S.m[n],2):'';S.nn.textContent=n?n+'日ぶん（λ＝1）':'';
// 打ち消し
op(S.c,H.io(t,14.6,15.2,22.3,22.7));var l=1-.5*s(t,18.8,19.7)+.8*s(t,19.8,20.7)-.3*s(t,20.8,21.4),R=150,f=s(t,15.4,16.4),k=s(t,17.2,18.4),E=(1+Math.exp(-2*l))/2,O=1-E;
S.pb.forEach(function(e,j){var h=R*S.pm(j,l);e.setAttribute('height',h.toFixed(1));e.setAttribute('y',(j%2?150-h*(1-f):150-h).toFixed(1))});S.kl.forEach(function(e,j){op(e,j%2?1-f:1)});
var a=s(t,16.4,17);S.te.setAttribute('height',R*E);S.te.setAttribute('y',150-R*E);op(S.te,a);S.to.setAttribute('height',R*O);S.to.setAttribute('y',150-R*O*k);op(S.to,a);
S.gp.setAttribute('y',150-R*E);S.gp.setAttribute('height',R*(E-O));var z=s(t,18.3,18.7);op(S.gp,z);op(S.gt,z);S.gt.setAttribute('y',150-R*(E+O)/2+5);
S.l1.textContent='λ＝'+l.toFixed(2)+'：偶数 '+E.toFixed(3)+' − 奇数 '+O.toFixed(3);op(S.l1,a);S.l2.textContent='＝ '+(E-O).toFixed(3)+'（真の値）';op(S.l2,z);
// 0に直す
var v=-1+s(t,24.4,26.4),P=S.pe,ms=P*(1-tau)*(1-tau)+(1-P)*(v-tau)*(v-tau),bi=P+(1-P)*v-tau;
S.po.setAttribute('d',S.blob(43,62,Y(v)));S.pt.setAttribute('y',v>-.01?Y(v)+32:Y(v)-22);S.pt.textContent=v>-.01?'0に直した':'答え −1';op(S.pt,v>-.01||v<-.99?1:0);
S.ds.set(290,Y(tau),290,Y(v));S.dn.setAttribute('y',(Y(tau)+Y(v))/2+5+24*s(t,25.5,26.4));S.dn.textContent=(tau-v).toFixed(2);op(S.dn,1);S.ms.textContent=ms.toFixed(2);S.bs.textContent='偏り '+(Math.abs(bi)<.005?'0':g(bi,2));
// 三角形
op(S.e,s(t,29.1,29.7));S.tr.forEach(function(o,i){var c=s(t,29.7+.8*i,30.7+.8*i),K=175,x=o.x,y=216,h=K*o.s*c,w=K*o.b*c;
[[o.v,x,y,x,y-h],[o.h,x,y,x+w,y],[o.z,x+w,y,x,y-h]].forEach(function(r){['x1','y1','x2','y2'].forEach(function(n,j){r[0].setAttribute(n,r[j+1].toFixed(1))})})})}});
/* aria: 約33秒のアニメーション。合計70件を14日にばらまき直すたびに加重平均はぶれるが、全部を平均するとどの日も5件になり、値は5.00に落ち着く。いろいろな合計の点も縦に平均すると1本の直線 S÷14 につぶれ、推定の分散は0.61から0.36に減る。 */
Teaser.start({day:74,bounds:[0,5.4,15,22.5,29,33.5],gate:5,
captions:[
'1日の平均件数を、直近ほど重い<span class="A">加重平均</span>で推定。新しいデータなしで、精度を上げられる？',
'合計70件を14日にばらまき直すと、<span class="A">加重平均</span>だけがぶれる。全部を平均すると<span class="D">5.00</span>。',
'<b>合計が同じ点</b>を縦に平均すると、雲が<span class="D">1本の線</span>につぶれる。偏りは変えずに、分散は41%減。',
'<span class="A">0.8倍ずつ軽くする重み</span>だと、14日集めても精度は<span class="D">8.2日ぶん</span>。件数の平均が動いていないなら損。',
'合計が同じなのに答えが違うなら、その差は<span class="A">ただの偶然</span>。<span class="D">平均して消せる</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k,n=14,r=H.rng(3724);
// 重み（右端が最新日）
var W=S.W=function(q){var w=[],z=0,i;for(i=0;i<n;i++){w.push(Math.pow(q,n-1-i));z+=w[i]}return w.map(function(v){return v/z})},w=W(.8);
function est(c){return c.reduce(function(a,v,i){return a+v*w[i]},0)}
function scat(m){var c=[],i;for(i=0;i<n;i++)c.push(0);for(i=0;i<m;i++)c[Math.floor(r()*n)]++;return c}
// 合計70件のばらまき直し 400通りと、その累積平均
S.N=400;S.c=[];S.e=[];S.cum=[new Array(n).fill(0)];
for(i=0;i<S.N;i++){var c=scat(70);S.c.push(c);S.e.push(est(c));S.cum.push(S.cum[i].map(function(v,j){return v+c[j]}))}
S.avg=S.cum[S.N].map(function(v){return v/S.N});
// 場面1・2：14日の棒
var a=S.a=el('g',{},svg);S.bx=function(i){return 14+24*i};
S.bar=w.map(function(v,i){return el('rect',{x:S.bx(i),width:19,'class':'fa','fill-opacity':(.22+.78*v/w[13]).toFixed(2)},a)});
el('line',{x1:10,x2:350,y1:140,y2:140,'class':'li','stroke-width':1.5},a);
tx(a,14,158,'14日前','s','start');tx(a,346,158,'きのう','s','end');S.dw=tx(a,180,158,'右の日ほど重い','A');
S.tot=tx(a,14,28,'合計 70件','b','start');S.est=tx(a,346,29,'','A h','end');
S.ask=el('g',{},svg);tx(S.ask,180,206,'データは増やさない。精度は？','b');tx(S.ask,180,234,'上がらない？　上がるが偏る？　上がる？','');
// 場面2：加重平均の値がたまる
var h=S.h=el('g',{},svg);S.X=function(v){return 180+78*(v-5)};S.hb=[];
for(i=0;i<36;i++)S.hb.push(el('rect',{x:S.X(3.2+.1*i)+.6,width:6.6,'class':'fa','fill-opacity':.5},h));
el('line',{x1:34,x2:326,y1:264,y2:264,'class':'li','stroke-width':1.5},h);
[4,5,6].forEach(function(v){tx(h,S.X(v),281,v,'s')});tx(h,350,296,'加重平均の値（件）','s','end');
S.mk=el('path',{'class':'fa'},h);S.cn=tx(h,14,190,'','b','start');
S.ml=el('line',{x1:S.X(5),x2:S.X(5),y1:176,y2:264,'class':'ld','stroke-width':3},h);
// 場面3・5：雲。λ=5 の14日を90回
var g=S.g=el('g',{},svg);S.PX=function(s){return 46+6*(s-46)};S.PY=function(v){return 246-52*(v-3)};
S.strip=el('rect',{x:S.PX(70)-6,y:22,width:12,height:224,fill:'var(--mk)'},g);
el('path',{d:'M46,16V246H350','class':'li',fill:'none','stroke-width':1.5},g);
[3,4,5,6,7].forEach(function(v){tx(g,38,S.PY(v)+4,v,'s','end')});[56,70,84].forEach(function(v){tx(g,S.PX(v),263,v,'s')});
tx(g,350,240,'14日間の合計','s','end');tx(g,54,24,'推定値','s','start');
S.ln=el('line',{x1:S.PX(50),y1:S.PY(50/14),x2:S.PX(93),y2:S.PY(93/14),'class':'ld','stroke-width':3},g);
S.p=[];S.gh=el('path',{'class':'fa'},g);var d='';
for(k=0;S.p.length<90;k++){c=[];for(i=0;i<n;i++){var L=Math.exp(-5),u=r(),x=0;while(u>L){u*=r();x++}c.push(x)}
 var s=c.reduce(function(a,b){return a+b}),e=est(c);if(s<50||s>93||e<3.1||e>7.1)continue;
 var X=S.PX(s),Y=S.PY(e);S.p.push([X,Y,S.PY(s/14),el('circle',{r:3.4,cx:X},g)]);d+='M'+(X-3)+','+Y.toFixed(1)+'a3,3 0 1 0 6,0a3,3 0 1 0 -6,0'}
S.gh.setAttribute('d',d);
S.vt=tx(g,350,194,'','D h','end');S.vs=tx(g,350,212,'本当の平均が5件のとき','s','end');S.vk=tx(g,350,170,'推定の分散','b','end');
S.nt=tx(g,198,290,'線の式：推定値 ＝ 合計 ÷ 14','D b');
// 場面4：重みと実質の日数
var f=S.f=el('g',{},svg);tx(f,14,28,'1日ぶんの重み（合計は1）','b','start');S.ql=tx(f,14,52,'','A b','start');
S.wb=w.map(function(v,i){return el('rect',{x:S.bx(i),width:19,'class':'fa','fill-opacity':.6},f)});
el('line',{x1:10,x2:350,y1:168,y2:168,'class':'li','stroke-width':1.5},f);tx(f,14,185,'14日前','s','start');tx(f,346,185,'きのう','s','end');
w.forEach(function(v,i){el('rect',{x:S.bx(i),y:208,width:19,height:24,rx:3,style:'fill:var(--line)'},f)});
S.fl=w.map(function(v,i){return el('rect',{x:S.bx(i),y:208,height:24,'class':'fd'},f)});
S.mt2=tx(f,180,270,'','D h');tx(f,180,290,'同じ精度になる単純平均の日数','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,n;
var fin=t>28.5,on5=s(t,29.4,29.9);
op(S.a,1-s(t,14.6,15));op(S.ask,H.io(t,2.6,3.2,5.4,5.8));op(S.h,H.io(t,5.9,6.4,14.6,15));
op(S.g,H.io(t,15.1,15.6,22.1,22.5)+on5);op(S.f,H.io(t,22.6,23.1,28.7,29.1));
// ばらまき直し：最初の6回はゆっくり、そのあと一気に平均する
var T0=6.6,P=.7,u=Math.max(0,(t-T0)/P),k=Math.min(6,Math.floor(u)),f=s(Math.min(1,u-k),0,.6),q=s(t,T0+6*P+.4,13.4);
n=u<6?k+(f>=1?1:0):Math.max(6,Math.round(6+(S.N-6)*q*q));if(u<=0)n=0;
var grow=s(t,.3,1.5),K=Math.min(5,k),mean=s(t,T0+6*P+.2,T0+6*P+1.2),val=0,w=S.W(.8);
S.bar.forEach(function(b,i){var a=K?S.c[K][i]:S.c[0][i],z=S.c[Math.min(6,K+1)][i],v=u>=6?z:a+(z-a)*f;
 v+=(S.cum[Math.max(7,n)][i]/Math.max(7,n)-v)*mean;val+=v*w[i];v*=grow;b.setAttribute('y',(140-8*v).toFixed(1));b.setAttribute('height',(8*v).toFixed(1))});
S.est.textContent=(mean>.02?'平均すると ':'加重平均 ')+val.toFixed(2);S.est.setAttribute('class',mean>.02?'D h':'A h');op(S.est,s(t,1.5,2));op(S.dw,s(t,1,1.5)*(1-H.io(t,T0+6*P+.3,T0+6*P+.65,T0+6*P+.75,T0+6*P+1.2)));
S.tot.textContent=t<5.6?'合計 70件':'合計は 70件のまま';
var b=[],mx=1;for(i=0;i<36;i++)b.push(0);for(i=0;i<n;i++){var j=Math.floor((S.e[i]-3.2)*10);if(j>=0&&j<36)mx=Math.max(mx,++b[j])}
var U=Math.min(12,66/mx);S.hb.forEach(function(e,i){e.setAttribute('height',(U*b[i]).toFixed(1));e.setAttribute('y',(264-U*b[i]).toFixed(1))});
var x=S.X(val);S.mk.setAttribute('d','M'+x+',262l-7,-12h14z');op(S.mk,1-mean);
S.cn.textContent=n+'通り';op(S.cn,n?1:0);op(S.ml,mean);S.dw.textContent=mean>.5?'どの日も 5件に近づく':'右の日ほど重い';S.dw.setAttribute('class',mean>.5?'D b':'A');
// 雲をつぶす
var z=fin?s(t,30.4,31.8):s(t,17,19.6);op(S.strip,H.io(t,15.8,16.2,19.8,20.4));op(S.ln,fin?1:s(t,18.6,19.4));op(S.gh,fin?.35:.22*s(t,17,17.4));
S.p.forEach(function(p){p[3].setAttribute('cy',(p[1]+(p[2]-p[1])*z).toFixed(1));p[3].setAttribute('class',z>.5?'fd':'fa')});
var sw=0;w.forEach(function(v){sw+=v*v});var V=5/14+(1-z)*(1-z)*5*(sw-1/14);
S.vt.textContent=V.toFixed(2);[S.vt,S.vs,S.vk].forEach(function(e){op(e,fin?0:s(t,16,16.5))});op(S.nt,fin?s(t,31.4,32):s(t,20,20.6));
// 重みを傾ける
var r=1-.2*s(t,24.2,26.6),v=S.W(r),m=0;v.forEach(function(a){m+=a*a});m=1/m;
S.wb.forEach(function(e,i){e.setAttribute('height',(500*v[i]).toFixed(1));e.setAttribute('y',(168-500*v[i]).toFixed(1))});
S.fl.forEach(function(e,i){e.setAttribute('width',(19*Math.max(0,Math.min(1,m-i))).toFixed(1))});
S.ql.textContent=r>.999?'どの日も同じ重み':'1日さかのぼるごとに '+r.toFixed(2)+'倍';S.mt2.textContent=m.toFixed(1)+'日ぶん'}});
/* aria: 約33秒のアニメーション。20件を10日にばらまき直す世界を100通り考えると、1件入るたびに、1日目がまだゼロの世界が1割ずつ減り、20件で12.2%が残る。ゼロの日を数えるより推定のぶれが小さく、数えるだけなら29日かかる精度が10日で出る。 */
Teaser.start({day:75,bounds:[0,5.4,14.5,22,28.5,33],gate:5,
captions:[
'10日で合計20件、毎日1件以上あった。では「<span class="D">問い合わせゼロの日</span>」は全体の何%と見積もる？',
'同じ20件を10日にばらまき直す。1件ごとに、<span class="D">1日目がゼロ</span>の世界は1割ずつ減り、残るのは<b>12.2%</b>。',
'<span class="A">ゼロの日を数える</span>と、10%刻みで大きくぶれる。<span class="D">合計から計算する</span>と、本当の値の近くに集まる。',
'在庫切れなど、まれな日の割合に使える。<span class="A">数える</span>と29日かかる精度が、<span class="D">合計</span>なら10日で出る。',
'一度も見ていなくても0%とは限らない。<span class="D">20件がすべて1日目を避ける確率</span>で答える。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,r=H.rng(6878);
// 場面1・5：10日ぶんの箱と20件
var q=S.q=el('g',{},svg);S.x=function(i){return 24+34.6*i};
for(i=0;i<10;i++){el('path',{d:'M'+(S.x(i)-14)+',86V170h28V86','class':'li',fill:'none','stroke-width':1.6},q);tx(q,S.x(i),188,i+1,'s')}
S.b0=el('rect',{x:S.x(0)-14,y:86,width:28,height:84,'class':'fd','fill-opacity':.25},q);tx(q,346,206,'日目','s','end');
function place(c){var p=[],m=c.slice(),h=c.map(function(){return 0}),i=0;while(p.length<20){i=(i*7+3)%10;var j=i;for(var a=0;a<10&&!m[j];a++)j=(j+1)%10;m[j]--;p.push([S.x(j),162-15*h[j]++]);i=(i+1)%10}return p}
S.p1=place([2,1,3,1,2,4,1,2,3,1]);S.p5=place([0,3,1,2,4,1,2,3,1,3]);
S.ball=S.p1.map(function(){return el('circle',{r:6.3,'class':'fa'},q)});
S.t1=el('g',{},q);tx(S.t1,14,34,'問い合わせ 合計20件','A b','start');tx(S.t1,346,34,'ゼロの日 0日','D b','end');
S.ask=el('g',{},q);tx(S.ask,180,242,'ゼロの日は、全体の何%？','b');tx(S.ask,180,270,'0%？　5%くらい？　10%以上？','');
S.t5=el('g',{},q);S.n5=tx(S.t5,180,46,'','D h');S.n5.setAttribute('style','font-size:28px');tx(S.t5,180,242,'1件が1日目を避ける確率 9/10','b');
var e=tx(S.t5,180,272,'20件すべてなら 0.9','D b');el('tspan',{'baseline-shift':'super','font-size':'70%'},e,'20');el('tspan',{},e,' ≈ 12.2%');
// 場面2：100通りの1日目
var g=S.g=el('g',{},svg);tx(g,14,28,'20件を10日にばらまき直す、100通り','b','start');
var o=[];for(i=0;i<100;i++)o.push(i);for(i=99;i>0;i--){k=Math.floor(r()*(i+1));var a=o[i];o[i]=o[k];o[k]=a}
S.cell=[];o.forEach(function(v,k){S.cell[k]=el('rect',{x:14+20.5*(v%10),y:48+20.5*Math.floor(v/10),width:17.5,height:17.5,rx:3},g)});
tx(g,14,276,'1マス ＝ 1通りの「1日目」','s','start');
S.k=tx(g,290,100,'','A b');tx(g,290,140,'1日目がまだゼロ','D b');S.pc=tx(g,290,176,'','D h');S.pc.setAttribute('style','font-size:28px');
S.hit=tx(g,290,212,'残りが1割ずつ減る','s');
// 場面3：λ=2 の10日間を100回。数えた割合 → 合計からの推定
var c=S.c=el('g',{},svg),X=S.X=function(v){return 40+590*v};
S.d=[];var ha={},hb={},gh='';for(i=0;i<100;i++){var T=0,z=0;for(k=0;k<10;k++){var L=Math.exp(-2),u=r(),x=0;while(u>L){u*=r();x++}T+=x;if(!x)z++}
 var v=Math.pow(.9,T),b=T,m=ha[z]=(ha[z]||0)+1,m2=hb[b]=(hb[b]||0)+1;m--;m2--;
 S.d.push({z:z,T:T,x0:X(z/10)+(m%4-1.5)*6.4,y0:122-6.4*Math.floor(m/4),x1:X(v),y1:258-6.4*m2,e:el('circle',{r:2.9},c)})}
S.d.forEach(function(p){gh+='M'+(p.x0-2.9).toFixed(1)+','+p.y0.toFixed(1)+'a2.9,2.9 0 1 0 5.8,0a2.9,2.9 0 1 0 -5.8,0'});S.gh=el('path',{d:gh,'class':'fa','fill-opacity':.4},c);
[126,262].forEach(function(y){el('line',{x1:20,x2:350,y1:y,y2:y,'class':'li','stroke-width':1.5},c)});
[0,1,2,3,4,5].forEach(function(v){tx(c,X(v/10),279,v*10+'%','s')});
el('line',{x1:X(Math.exp(-2)),x2:X(Math.exp(-2)),y1:32,y2:262,'class':'li','stroke-width':1.6,'stroke-dasharray':'4 4'},c);tx(c,X(Math.exp(-2)),24,'本当の値 13.5%','b');
tx(c,350,58,'数えた割合','A b','end');tx(c,350,82,'±10.8pt','A h','end');
S.r=el('g',{},c);tx(S.r,350,180,'合計から計算','D b','end');tx(S.r,350,204,'±6.4pt','D h','end');
tx(c,180,296,'10日間を100回くり返した推定値。±は標準偏差','s');
// 場面4：同じ精度に要る日数
var f=S.f=el('g',{},svg);function tile(i,y,k){return el('rect',{x:14+22*(i%10),y:y+22*Math.floor(i/10),width:18,height:18,rx:3,'class':k,'fill-opacity':.7},f)}
tx(f,14,32,'合計から計算','D b','start');for(i=0;i<10;i++)tile(i,44,'fd');tx(f,350,40,'10日','D h','end');tx(f,350,62,'±6.4pt','D b','end');
el('line',{x1:14,x2:350,y1:92,y2:92,style:'stroke:var(--line)','stroke-width':1.5},f);
tx(f,14,124,'ゼロの日を数える','A b','start');S.ti=[];for(i=0;i<29;i++)S.ti.push(tile(i,136,'fa'));S.nd=tx(f,350,132,'','A h','end');S.sd=tx(f,350,154,'','A b','end');
S.wn=el('g',{},f);tx(S.wn,180,240,'ポアソン分布が前提','b');tx(S.wn,180,264,'2つの値が大きく食い違えば、前提を疑う','');tx(f,180,290,'本当の値13.5%（1日平均2件）のとき','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,fin=t>28,on5=s(t,28.9,29.4),i;
op(S.q,1-s(t,5.4,5.8)+on5);op(S.g,H.io(t,5.8,6.3,14.1,14.5));op(S.c,H.io(t,14.6,15.1,21.6,22));op(S.f,H.io(t,22.1,22.6,28.2,28.6));
// 件数を落とす
var P=fin?S.p5:S.p1,a=fin?29.4:.4,dt=fin?.09:.11,k5=0;
S.ball.forEach(function(b,i){var z=Math.max(0,Math.min(1,(t-a-dt*i)/.4));z*=z;if(z>=1)k5++;b.setAttribute('cx',P[i][0]);b.setAttribute('cy',(62+(P[i][1]-62)*z).toFixed(1));op(b,z>0?1:0)});
op(S.b0,fin?1:0);op(S.t1,fin?0:s(t,2.6,3.1));op(S.ask,fin?0:s(t,3.3,3.9));op(S.t5,fin?1:0);S.n5.textContent=(100*Math.pow(.9,k5)).toFixed(1)+'%';
// 100通り
var u=t<9.6?3*Math.max(0,(t-7)/2.6):Math.min(20,3+17*(t-9.6)/3.2),k=Math.floor(u),A=Math.round(100*Math.pow(.9,k)),B=k?Math.round(100*Math.pow(.9,k-1)):100;
S.cell.forEach(function(c,i){var on=i<A;c.setAttribute('class',on?'fd':'fa');c.setAttribute('fill-opacity',on?.8:i<B&&k<20?.75:.2)});
S.k.textContent=k?k+'件目まで':'まだ0件';S.pc.textContent=(100*Math.pow(.9,k)).toFixed(k?1:0)+'%';
// 数えた割合の点を、合計からの推定へ移す
op(S.gh,s(t,17,17.6));op(S.r,s(t,19.6,20.2));
S.d.forEach(function(p,i){var z=s(t,17+.02*i,18.2+.02*i);p.e.setAttribute('cx',(p.x0+(p.x1-p.x0)*z).toFixed(1));p.e.setAttribute('cy',(p.y0+(p.y1-p.y0)*z).toFixed(1));p.e.setAttribute('class',z>.5?'fd':'fa');op(p.e,s(t,15+.012*i,15.3+.012*i))});
// 日数を足す
var n=Math.floor(10+19*s(t,23.4,26)+.001),q=Math.exp(-2);S.ti.forEach(function(e,i){op(e,i<n?1:0)});S.nd.textContent=n+'日';S.sd.textContent='±'+(100*Math.sqrt(q*(1-q)/n)).toFixed(1)+'pt';op(S.wn,s(t,26.2,26.8))}});
/* aria: 約33秒のアニメーション。成約数 T の値ごとの割り当てを3つのつまみで動かすと、平均の曲線は曲がったりずれたりするが、0に触れるのは点だけ。全部を0にしたときだけ平らになる。1人目と2人目の差は最初から0の線の上にある。 */
Teaser.start({day:76,bounds:[0,5.8,15.5,22,29,33.5],gate:5.4,
captions:[
'<span class="A">1人目−2人目</span>の平均は、CVR が何%でも0。<span class="D">成約数 T の式</span>でも、同じことができる？',
'2人なら T は0、1、2。<span class="D">つまみ3つ</span>をどう動かしても、0になるのは<b>点だけ</b>。平らなのは全部0のとき。',
'<span class="D">T の式の平均</span>は p の多項式。人数を増やしても、0になる点は人数ぶんまで。<b>すき間は残る</b>。',
'平均0のノイズは検品に使える。<span class="A">前半と後半の差</span>は個票に残り、<span class="D">T だけ</span>にすると消える。',
'<span class="D">T</span> は、平均が常に0のノイズを隠せない。これが<b>完備</b>。<span class="A">個票</span>には隠れている。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var PX=S.PX=function(p){return 46+290*p};S.Z=108;S.U=36;
function axes(g){el('path',{d:'M46,26V190','class':'li',fill:'none','stroke-width':1.5},g);el('line',{x1:46,x2:340,y1:S.Z,y2:S.Z,'class':'li','stroke-width':1.5},g);
tx(g,36,S.Z+5,'0','b','end');[[0,'0%'],[.5,'50%'],[1,'100%']].forEach(function(v){tx(g,PX(v[0]),206,v[1],'s')});tx(g,54,24,'平均','s','start')}
var ax=S.ax=el('g',{},svg);axes(ax);S.pl=tx(ax,264,206,'CVR p','s');
S.flat=el('line',{x1:PX(0),y1:S.Z,y2:S.Z,'class':'la','stroke-width':5,'stroke-linecap':'round'},ax);S.fd=el('circle',{cy:S.Z,r:7,'class':'fa'},ax);
S.ft=tx(ax,PX(1),S.Z-16,'1人目−2人目','A b','end');
// 場面1：T の割り当て
var q=S.q=el('g',{},svg);tx(q,14,238,'T の値ごとに、好きな数を割り当てる','D b','start');
['0','1','2','…','99','100'].forEach(function(v,i){var x=40+56*i;if(v!=='…'){el('rect',{x:x-19,y:248,width:38,height:26,rx:5,'class':'fd ld','fill-opacity':.15,'stroke-width':1.5},q);tx(q,x,266,'？','D b')}tx(q,x,v==='…'?266:290,v==='…'?v:'T='+v,'s')});
// 場面2：3つのつまみと平均の曲線
var g=S.g=el('g',{},svg);S.cv=el('path',{'class':'ld',fill:'none','stroke-width':3.5},g);
S.rt=[0,1].map(function(){return el('circle',{r:7,cy:S.Z,'class':'fd',style:'stroke:var(--bg);stroke-width:2'},g)});
S.kn=el('g',{},svg);S.kb=[0,1,2].map(function(i){var x=[92,192,292][i],k=S.kn;el('line',{x1:x,x2:x,y1:224,y2:276,style:'stroke:var(--line)','stroke-width':6,'stroke-linecap':'round'},k);el('line',{x1:x-13,x2:x+13,y1:250,y2:250,'class':'li','stroke-width':1.5},k);
tx(k,x,296,'T='+i,'s');return[el('circle',{cx:x,r:9,'class':'fd'},k),tx(k,x+18,0,'','D b','start')]});
S.ct=tx(g,PX(1),26,'','D b','end');
// 場面3：n 次の多項式（0になる点が n 個。cos(n·arccos(2p−1)) は p の n 次式）
var m=S.m=el('g',{},svg);S.po=[2,5,10,20].map(function(n){var o={g:el('g',{},m)},d='',k;
el('path',{d:H.curve(function(x){var c=Math.max(-1,Math.min(1,2*(x-46)/290-1));return S.Z-62*Math.cos(n*Math.acos(c))},46,336,60+22*n),'class':'ld',fill:'none','stroke-width':n>10?2:3},o.g);
for(k=0;k<n;k++){var r=n>10?3:5,x=PX((1+Math.cos((k+.5)*Math.PI/n))/2);d+='M'+(x-r).toFixed(1)+','+S.Z+'a'+r+','+r+' 0 1 0 '+2*r+',0a'+r+','+r+' 0 1 0 '+-2*r+',0'}
el('path',{d:d,'class':'fd'},o.g);tx(o.g,192,246,n+'人 → 0になる点は最大'+n+'個','D h');return o});
S.hun=tx(m,192,276,'100人でも最大100個。p の値は無限にある','b');
// 場面4：個票と合計
var c=S.c=el('g',{},svg),r=H.rng(9);S.row=[['ふだんどおり',5,5,40],['途中で急落',9,1,172]].map(function(w){var y=w[3],o={m:[]},i,pos=[];
tx(c,14,y-12,w[0],'b','start');el('rect',{x:14,y:y,width:332,height:24,rx:4,style:'fill:var(--line)','fill-opacity':.6},c);el('line',{x1:180,x2:180,y1:y-4,y2:y+28,'class':'li','stroke-width':2},c);
[[w[1],14],[w[2],180]].forEach(function(h){for(i=0;i<h[0];i++)pos.push(h[1]+10+146*(i+.2+.6*r())/h[0])});
o.t=[tx(c,97,y+44,'前半 '+w[1]+'人','A'),tx(c,263,y+44,'後半 '+w[2]+'人','A')];o.d=tx(c,97,y+76,'差 '+(w[1]-w[2])+'人','A h');
o.T=tx(c,263,y+76,'T＝10','D h');o.y=y;
pos.forEach(function(x,i){el('circle',{cx:x,cy:y+12,r:4.6,'class':'fa'},c);o.m.push([x,el('circle',{r:4.6,'class':'fd'},c)])});return o});
S.cs=tx(c,346,28,'100人の並び。点＝成約','s','end');
// 場面5
S.e=el('g',{},svg);tx(S.e,192,246,'T の式：0に触れるのは点だけ','D b');tx(S.e,192,274,'個票：平らな0が作れる','A b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,fin=t>28.6,on5=s(t,29.4,29.9),i;
op(S.ax,1-s(t,21.6,22)+on5);op(S.q,H.io(t,2.8,3.4,5.8,6.2));op(S.kn,H.io(t,6.3,6.8,15.1,15.5));op(S.m,H.io(t,15.6,16,21.6,22));op(S.c,H.io(t,22.1,22.6,28.6,29));op(S.e,s(t,31,31.6));
// 1人目−2人目：p をどこに動かしても0
var f=fin?s(t,30.8,31.8):s(t,.5,2.6),x=S.PX(f),va=fin?(f>0?1:0):1-s(t,5.8,6.2);S.flat.setAttribute('x2',x);S.fd.setAttribute('cx',x);op(S.flat,va);op(S.fd,va*(f<1?1:0));op(S.ft,fin?0:va*s(t,2,2.5));
// つまみ
var K=[[-.6,1.5,.4],[-1,2,-1],[1,-1,1],[2,-1,-1],[0,0,0]],T=[[7.2,8.2],[8.9,10],[10.7,11.8],[12.7,13.9]],g=K[0].slice();
if(fin)g=[-1.5,3.5,-1.5];else T.forEach(function(w,k){var z=s(t,w[0],w[1]);g=g.map(function(v,i){return v+(K[k+1][i]-v)*z})});
var E=function(p){return g[0]*(1-p)*(1-p)+2*g[1]*p*(1-p)+g[2]*p*p},Z=S.Z,U=S.U;
op(S.g,H.io(t,6.1,6.6,15.1,15.5)+(fin?s(t,29.8,30.4):0));
S.cv.setAttribute('d',H.curve(function(x){return Z-U*E((x-46)/290)},46,336,60));
var a=g[0]-2*g[1]+g[2],b=2*(g[1]-g[0]),c=g[0],D=b*b-4*a*c,z=[],all=Math.abs(a)+Math.abs(b)+Math.abs(c)<.002;
if(!all){if(Math.abs(a)<1e-6)z=Math.abs(b)>1e-6?[-c/b]:[];else if(D>-1e-6){D=Math.sqrt(Math.max(0,D));z=D<.02?[-b/2/a]:[(-b-D)/2/a,(-b+D)/2/a]}}
z=z.filter(function(p){return p>=0&&p<=1});S.rt.forEach(function(e,i){e.setAttribute('cx',S.PX(z[i]==null?0:z[i]));op(e,z[i]==null?0:1)});
S.ct.textContent=all?'平均が0の p：すべて':z.length?'平均が0の p：'+z.length+'点だけ':'平均が0の p：なし';op(S.ct,fin?0:1);
S.kb.forEach(function(k,i){var y=250-12*g[i];k[0].setAttribute('cy',y);k[1].setAttribute('y',y+5);k[1].textContent=(g[i]<-.04?'−':'')+Math.abs(g[i]).toFixed(1)});
// 人数を増やす
var C=[16,17.3,18.5,19.7];S.po.forEach(function(o,k){op(o.g,s(t,C[k],C[k]+.3)*(k<3?1-s(t,C[k+1],C[k+1]+.25):1))});op(S.hun,s(t,20.2,20.7));
// 個票を合計に
S.row.forEach(function(o,k){op(o.t[0],s(t,23,23.5));op(o.t[1],s(t,23,23.5));op(o.d,s(t,23.8,24.3));op(o.T,s(t,26.6,27));
o.m.forEach(function(m,i){var z=s(t,25+.06*i,25.8+.06*i);m[1].setAttribute('cx',(m[0]+(263-m[0])*z).toFixed(1));m[1].setAttribute('cy',(o.y+12+58*z).toFixed(1));op(m[1],z>0?1-s(t,26.3,26.6):0)})})}});
/* aria: 約33秒のアニメーション。標準偏差が平均とちょうど同じ店では、100日ぶんの標本平均で測ると相対誤差10%、標準偏差で測ると7.1%。両者の差は平均0のノイズなので引いてよく、平均1、標準偏差2の割合で混ぜると5.8%まで下がる。 */
Teaser.start({day:77,bounds:[0,5.4,14,21.5,29,33.5],gate:5,
captions:[
'<span class="B">標準偏差</span>が<span class="A">平均 μ</span> といつも同じ店。100日ぶんの粗利から μ を当てるなら、どちらで測る？',
'100日ぶんを何度も取って比べる。<span class="A">平均</span>で測ると±10%、<span class="B">標準偏差</span>で測ると<b>±7.1%</b>。',
'この店では μ がいくつでも、<span class="A">平均</span>と<span class="B">標準偏差</span>は同じ。だから<b>測った値の差は平均0のノイズ</b>。ほかの店は違う。',
'平均0なら、引いても偏らない。<span class="A">平均</span>と<span class="B">標準偏差</span>を約1:2で<span class="D">混ぜる</span>と、ぶれは最小。',
'引けるノイズが残っている、つまり<b>完備でない</b>。だから<span class="D">もっと正確な推定</span>が作れた。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,r=H.rng(136);
S.phi=function(z){return Math.exp(-z*z/2)};
// 場面1：幅と平均が連動する分布
var q=S.q=el('g',{},svg);tx(q,14,28,'日ごとの粗利の分布','b','start');
S.b1=el('path',{'class':'li','stroke-width':2,style:'fill:var(--line)','fill-opacity':.6},q);el('line',{x1:10,x2:350,y1:160,y2:160,'class':'li','stroke-width':1.5},q);
el('line',{x1:112,x2:112,y1:152,y2:206,'class':'li','stroke-width':1.5,'stroke-dasharray':'3 3'},q);tx(q,104,177,'0','s','end');
S.a1=H.arrow(q,'a');S.a2=H.arrow(q,'b');S.l1=tx(q,0,181,'平均 μ','A b','start');S.l2=tx(q,0,205,'標準偏差','B b','start');
S.ask=el('g',{},q);tx(S.ask,180,246,'μ を正確に当てられるのは？','b');tx(S.ask,180,274,'平均で測る？　標準偏差で測る？','');
// 場面2：100日ぶんを500回。推定値÷μ
S.N=500;S.v=[[],[]];S.an=1.002528;
function nz(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185307*r())}
for(i=0;i<S.N;i++){var a=0,b=0;for(j=0;j<100;j++){var x=1+nz();a+=x;b+=x*x}a/=100;S.v[0].push(a);S.v[1].push(S.an*Math.sqrt((b-100*a*a)/99))}
S.X=function(v){return 180+500*(v-1)};var h=S.h=el('g',{},svg);
S.hs=[['a','平均で測る','A',128],['b','標準偏差で測る','B',252]].map(function(c,k){var o={b:[],y:c[3]},i;for(i=0;i<32;i++)o.b.push(el('rect',{x:S.X(.68+.02*i)+.7,width:8.6,'class':'f'+c[0],'fill-opacity':.55},h));
el('line',{x1:14,x2:346,y1:c[3],y2:c[3],'class':'li','stroke-width':1.5},h);tx(h,14,c[3]-80,c[1],c[2]+' b','start');o.t=tx(h,346,c[3]-78,'',c[2]+' h','end');o.p=el('circle',{r:5,'class':'f'+c[0]},h);return o});
S.mu=el('line',{x1:180,x2:180,y1:36,y2:252,'class':'li','stroke-width':1.6,'stroke-dasharray':'4 4'},h);
[[.8,'0.8μ'],[1,'μ'],[1.2,'1.2μ']].forEach(function(v){tx(h,S.X(v[0]),270,v[1],v[0]===1?'b':'s')});S.cn=tx(h,180,28,'','b');tx(h,180,292,'±は推定値のぶれ。標準偏差は1.0025倍で使用','s');
// 場面3：μ を動かす
var m=S.m=el('g',{},svg);S.sh=[['この店',108],['標準偏差が別に決まる店',248]].map(function(c){var y=c[1],o={y:y};tx(m,14,y-84,c[0],'b','start');
o.c=el('path',{'class':'li','stroke-width':2,style:'fill:var(--line)','fill-opacity':.6},m);el('line',{x1:10,x2:350,y1:y,y2:y,'class':'li','stroke-width':1.5},m);
el('line',{x1:120,x2:120,y1:y-6,y2:y+32,'class':'li','stroke-width':1.5,'stroke-dasharray':'3 3'},m);tx(m,112,y+17,'0','s','end');
o.a=H.arrow(m,'a');o.b=H.arrow(m,'b');tx(m,346,y-44,'','D h','end');o.d=tx(m,346,y-56,'','D h','end');tx(m,346,y-76,'平均−標準偏差','s','end');return o});
// 場面4：混ぜる割合
var g=S.g=el('g',{},svg);S.sd=function(w){return Math.sqrt((1-w)*(1-w)*.01+w*w*(S.an*S.an-1))};
S.bell=function(sd,H0,y){return H.curve(function(x){return y-H0*.058/sd*S.phi((x-180)/500/sd)},20,340,90)};
el('path',{d:S.bell(S.sd(0),84,128),'class':'la',fill:'none','stroke-width':1.8,'stroke-dasharray':'5 4'},g);el('path',{d:S.bell(S.sd(1),84,128),'class':'lb',fill:'none','stroke-width':1.8,'stroke-dasharray':'5 4'},g);
S.mb=el('path',{'class':'fd ld','fill-opacity':.25,'stroke-width':3},g);el('line',{x1:14,x2:346,y1:128,y2:128,'class':'li','stroke-width':1.5},g);tx(g,180,145,'μ','b');
S.mt=tx(g,346,50,'','D h','end');tx(g,346,70,'推定のぶれ','s','end');
S.GX=function(w){return 60+240*w};S.GY=function(s){return 252-1500*(s-.05)};
el('path',{d:H.curve(function(x){return S.GY(S.sd((x-60)/240))},60,300,60),'class':'ld',fill:'none','stroke-width':2.5},g);el('line',{x1:60,x2:300,y1:258,y2:258,'class':'li','stroke-width':1.5},g);
S.dp=el('line',{y2:258,'class':'li','stroke-width':1.4,'stroke-dasharray':'3 3'},g);S.gp=el('circle',{r:7,'class':'fd'},g);
tx(g,60,276,'平均だけ','A b');tx(g,300,276,'標準偏差だけ','B b');S.r12=tx(g,S.GX(.664),292,'約1:2','D b');
// 場面5：3つの推定の分布
var e=S.e=el('g',{},svg);S.k=[['a',0],['b',1],['d',.664]].map(function(c){return[el('path',{'class':'f'+c[0]+' l'+c[0],'fill-opacity':c[0]==='d'?.3:.08,'stroke-width':c[0]==='d'?3.5:2},e),c[1]]});
el('line',{x1:14,x2:346,y1:206,y2:206,'class':'li','stroke-width':1.5},e);tx(e,180,224,'μ','b');
tx(e,346,60,'混ぜる ±5.8%','D b','end');tx(e,346,96,'標準偏差 ±7.1%','B b','end');tx(e,346,132,'平均 ±10%','A b','end');
S.et=tx(e,180,258,'平均 − 2/3 ×（平均−標準偏差）','D b');tx(e,180,282,'（　）の中が、μ によらず平均0のノイズ','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,on5=s(t,29.1,29.6);
op(S.q,1-s(t,5.4,5.8));op(S.h,H.io(t,5.8,6.3,13.6,14));op(S.m,H.io(t,14.1,14.6,21.1,21.5));op(S.g,H.io(t,21.6,22.1,28.6,29));op(S.e,on5);
function bell(c,o,y,U,m,sd,A){c.setAttribute('d','M10,'+y+H.curve(function(x){return y-A/sd*S.phi(((x-o)/U-m)/sd)},10,350,110).replace('M','L')+'L350,'+y+'z')}
var m=.75+.55*s(t,.6,1.7)-.3*s(t,1.9,3);if(t<5.9)bell(S.b1,112,160,52,m,m,96);var w=52*m;
S.a1.set(112,176,112+w,176);S.a2.set(112,200,112+w,200);S.l1.setAttribute('x',120+w);S.l2.setAttribute('x',120+w);op(S.ask,s(t,3.2,3.8));
// 推定値をためる
var u=Math.max(0,(t-6.5)/.5),k=Math.min(5,Math.floor(u)),n=u<6?k+(u-k>.8?1:0):Math.round(6+(S.N-6)*Math.pow(s(t,9.5,12.6),1.8));if(t<6.5)n=0;
S.cn.textContent=n?'100日ぶん × '+n+'回':'';
if(t>5.7&&t<14.1)S.hs.forEach(function(o,q){var b=[],mx=1,a=0,z=0,v=S.v[q],i,j;for(i=0;i<32;i++)b.push(0);for(i=0;i<n;i++){j=Math.floor((v[i]-.68)/.02);if(j>=0&&j<32)mx=Math.max(mx,++b[j]);a+=v[i];z+=v[i]*v[i]}
var U=Math.min(9,30/mx+42/75);U=Math.min(U,70/mx);o.b.forEach(function(e,i){e.setAttribute('height',(U*b[i]).toFixed(1));e.setAttribute('y',(o.y-U*b[i]).toFixed(1))});
o.t.textContent=n>1?'±'+(100*Math.sqrt(Math.max(0,z/n-a*a/n/n))).toFixed(1)+'%':'';op(o.t,s(t,10.6,11));
var f=Math.min(1,(u-k)/.8);o.p.setAttribute('cx',S.X(v[k]));o.p.setAttribute('cy',(o.y-60+55*f*f).toFixed(1));op(o.p,u>0&&u<6&&u-k<.85?1:0)});
// μ を動かして差を見る
var M=1+.6*s(t,15.3,16.6)-1*s(t,16.9,18.3)+.8*s(t,18.6,19.8);
if(t>14&&t<21.6)S.sh.forEach(function(o,q){var sd=q?1:M;bell(o.c,120,o.y,44,M,sd,q?46:40);o.a.set(120,o.y+13,120+44*M,o.y+13);o.b.set(120,o.y+27,120+44*sd,o.y+27);var d=M-sd;o.d.textContent=(d>.04?'＋':d<-.04?'−':'')+Math.abs(d).toFixed(1)});
// 混ぜる
var W=s(t,22.8,24.8)-.336*s(t,25.4,26.6),sd=S.sd(W);if(t>21.5&&t<29.1)S.mb.setAttribute('d',S.bell(sd,84,128)+'z');S.mt.textContent='±'+(100*sd).toFixed(1)+'%';
S.gp.setAttribute('cx',S.GX(W));S.gp.setAttribute('cy',S.GY(sd));S.dp.setAttribute('x1',S.GX(W));S.dp.setAttribute('x2',S.GX(W));S.dp.setAttribute('y1',S.GY(sd));op(S.r12,s(t,26.5,27));
if(t>29)S.k.forEach(function(k,i){var z=s(t,29.5+.4*i,30.3+.4*i);k[0].setAttribute('d',S.bell(S.sd(k[1]),150*z,206)+'z')})}});
/* aria: 約33秒のアニメーション。標本平均に標本分散を混ぜる割合をつまみで動かすと、推定値の点の散らばりは、標本分散を0にしたとき一番小さい。どの不偏推定量も、合計で条件付けると同じ1点、標本平均に落ちる。 */
Teaser.start({day:78,bounds:[0,5.2,15,22.5,29,33.5],gate:4.8,
captions:[
'ポアソンなら、<span class="A">平均 X̄</span> も <span class="B">分散 S²</span> も λ の不偏推定量。うまく<span class="D">混ぜれば</span>、もっと精度は上がる？',
'つまみで<span class="D">混ぜる割合</span>を動かす。一番ぶれないのは、<span class="B">S²</span> をまったく混ぜないとき。',
'どの<span class="D">不偏推定量</span>も、合計Tで条件付けると真下に落ちる。行き先は同じ1点、<span class="A">X̄</span>。',
'ただし、モデルが正しいときの話。日によって λ が揺れると、<span class="B">S²</span> は平均からずれていく。',
'<b>完備十分統計量</b>の関数で不偏なものは1つだけ。それが<span class="A">最良の不偏推定量</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k,X=S.X=function(v){return 180+40*(v-4)};
S.sd=function(w){return Math.sqrt(4/30+w*w*32/29)}; // λ=4、30日
var qp=function(u,l){var p=Math.exp(-l),c=p,n=0;while(u>c&&n<60){n++;p*=l/n;c+=p}return n};
var st=function(a){var m=0,v=0;a.forEach(function(x){m+=x/30});a.forEach(function(x){v+=(x-m)*(x-m)/29});return[m,v]};
// 120組×30日。第4場面は λ=4±s（半々）で、s を4段階に変えたもの
var r=H.rng(54);S.D=[];
for(i=0;i<120;i++){var u=[],c=[];for(j=0;j<30;j++){u.push(r());c.push(r()<.5?-1:1)}
S.D.push([0,.5,1,1.5].map(function(s){return st(u.map(function(x,j){return qp(x,4+s*c[j])}))}));if(!i)S.first=u.map(function(x){return qp(x,4)})}
// 場面1：30日ぶんの件数とつまみ
var q=S.q=el('g',{},svg),f=S.D[0][0];
tx(q,20,28,'30日ぶんの問い合わせ件数','b','start');
S.bar=S.first.map(function(v,j){return el('rect',{x:21+10.7*j,y:150-11*v,width:7.5,height:11*v,style:'fill:var(--line)'},q)});
S.m1=el('line',{x1:18,x2:342,y1:150-11*f[0],y2:150-11*f[0],'class':'la','stroke-width':3},q);
S.l1=el('g',{},q);tx(S.l1,20,180,'平均 X̄ ＝ '+f[0].toFixed(1),'A b','start');tx(S.l1,340,180,'分散 S² ＝ '+f[1].toFixed(1),'B b','end');
var W0=function(w){return 60+240*w};S.sl=el('g',{},q);el('line',{x1:60,x2:300,y1:236,y2:236,'class':'li','stroke-width':3,'stroke-linecap':'round'},S.sl);
[[0,'X̄ だけ','A b'],[.5,'半々','b'],[1,'S² だけ','B b']].forEach(function(o){tx(S.sl,W0(o[0]),268,o[1],o[2])});
S.kq=el('g',{},S.sl);el('circle',{r:9,cy:236,'class':'fd'},S.kq);tx(S.kq,0,218,'？','D h');
// 場面2・4の点
S.g=el('g',{},svg);S.ax=el('g',{},S.g);
el('line',{x1:20,x2:346,y1:146,y2:146,'class':'li','stroke-width':1.5},S.ax);
el('line',{x1:X(4),x2:X(4),y1:46,y2:146,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},S.ax);
tx(S.ax,X(4),163,'本当の λ＝4件','s');
S.num=tx(S.ax,180,32,'','D h');
var W=S.W=function(w){return 122+190*w},Y=S.Y=function(s){return 262-66*s};
S.cv=el('path',{'class':'ld',fill:'none','stroke-width':3},S.ax);
el('line',{x1:W(-.5),x2:W(1),y1:262,y2:262,'class':'li','stroke-width':3,'stroke-linecap':'round'},S.ax);
[[-.5,'S² を引く','s','start'],[0,'X̄ だけ','A b'],[.5,'半々','b'],[1,'S² だけ','B b']].forEach(function(o){tx(S.ax,W(o[0])-(o[3]?10:0),286,o[1],o[2],o[3])});
S.st=el('line',{'class':'ld','stroke-width':2,'stroke-dasharray':'3 4',y2:262},S.ax);
S.kn=el('circle',{r:8.5,cy:262,'class':'fd'},S.ax);S.dt=el('circle',{r:5.5,'class':'fd'},S.ax);
S.lo=tx(S.ax,W(0),Y(.365)-14,'最小','D b');
// 場面4
var c4=S.c=el('g',{},svg),Z=S.Z=function(v){return 14+33*v};
S.lam=tx(c4,180,28,'','b');
el('line',{x1:Z(4),x2:Z(4),y1:44,y2:262,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c4);tx(c4,Z(4),282,'平均件数 4件','s');
tx(c4,346,66,'X̄','A h','end');tx(c4,346,250,'S²','B h','end');
S.mb=el('line',{y1:150,y2:236,'class':'lb','stroke-width':3},c4);S.mt=tx(c4,0,262,'','B b','start');
S.P=S.D.map(function(d,i){return el('circle',{r:3.6},svg)});
// 場面3・5：矢印の長さ＝標準偏差（縮尺 170px＝1件）
var g=S.t=el('g',{},svg),U=S.U=170;S.O=[70,244];S.F=70+U*S.sd(0);
el('line',{x1:20,x2:340,y1:244,y2:244,'class':'li','stroke-width':1.5},g);
el('line',{x1:S.F,x2:S.F,y1:50,y2:244,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
el('path',{d:'M'+(S.F-10)+',244v-10h10',fill:'none','class':'li','stroke-width':1.5},g);
S.key=el('g',{},g);tx(S.key,340,28,'矢印の長さ＝ぶれ（標準偏差）','s','end');tx(S.key,340,264,'T だけの関数の世界','s','end');
tx(g,62,264,'λ','b');tx(g,S.F,270,'X̄','A h');
S.U3=[['S² だけ',1.0504,1],['半々',.5252,1],['前半15日の平均',Math.sqrt(4/30),1]].map(function(o){
 var y=244-U*o[1],a=H.arrow(g,'d'),l=tx(g,S.F+16,y+5,o[0],'b','start'),n=tx(g,340,y+5,'','D b','end');return{h:o[1],a:a,l:l,n:n}});
S.xb=H.arrow(g,'a');S.xb.set(70,244,S.F,244);
S.e=el('g',{},g);tx(S.e,S.F+22,120,'条件付けると','','start');tx(S.e,S.F+22,142,'みんな真下へ','','start');
tx(S.e,S.F+22,212,'ぶれ 0.37件で最小','A b','start');tx(S.e,180,290,'S² だけなら 1.11件、半々でも 0.64件','');
S.dn=[H.arrow(S.e,'d')];S.dn[0].set(S.F,66,S.F,226);
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,i;
op(S.q,1-s(t,5.2,5.6));S.bar.forEach(function(b,j){op(b,s(t,.1+j*.03,.4+j*.03))});op(S.m1,s(t,1.3,1.7));op(S.l1,s(t,1.5,2));op(S.sl,s(t,2.4,2.9));
S.kq.setAttribute('transform','translate('+(60+240*(.5+.5*Math.sin((Math.min(t,4.6)-2.6)*Math.PI)*(t>2.6?1:0)*.9)).toFixed(1)+',0)');
// つまみ：1 → 半々 → 0 → −0.5 → 0
var w=1-.5*s(t,6.6,8.2)-.5*s(t,9.2,10.6)-.5*s(t,11,12)+.5*s(t,12.3,13.4),lo=t<12?w:-.5,sd=S.sd(w);
var g2=io(t,5.5,6,14.8,15.2),g4=io(t,22.6,23.1,28.8,29.2);
op(S.ax,g2);S.num.textContent='推定値のぶれ '+sd.toFixed(2)+'件';
S.cv.setAttribute('d',H.curve(function(x){return S.Y(S.sd((x-122)/190))},S.W(lo),S.W(1)+.01,60));
S.kn.setAttribute('cx',S.W(w));S.st.setAttribute('x1',S.W(w));S.st.setAttribute('x2',S.W(w));S.st.setAttribute('y1',S.Y(sd));S.dt.setAttribute('cx',S.W(w));S.dt.setAttribute('cy',S.Y(sd));op(S.lo,s(t,13.2,13.7));
// 点：場面2では混ぜた推定値、場面4では上が X̄、下が S²
var v=1.5*s(t,24,26.6),k=Math.min(2,Math.floor(v/.5)),z=v/.5-k,f4=t>19;
S.P.forEach(function(p,i){var d=S.D[i],a=d[0],x,y;
if(f4){var c=i%2,q=d[k][c]+(d[k+1][c]-d[k][c])*z;x=S.Z(Math.min(10,q));y=(c?156:62)+((i>>1)*37%60)*1.2;p.setAttribute('class',c?'fb':'fa')}
else{x=X(a[0]+w*(a[1]-a[0]));y=52+(i*37%120)*.72;p.setAttribute('class','fd')}
p.setAttribute('cx',x.toFixed(1));p.setAttribute('cy',y.toFixed(1));op(p,.6*(f4?g4:g2))});
op(S.c,g4);S.lam.textContent=v<.02?'λ は毎日 4件':'λ が '+(4-v).toFixed(1)+'件の日と '+(4+v).toFixed(1)+'件の日が半々';
var m=S.Z(4+v*v);S.mb.setAttribute('x1',m);S.mb.setAttribute('x2',m);S.mt.setAttribute('x',m-8);S.mt.textContent='S² の平均 '+(4+v*v).toFixed(1);op(S.mt,s(t,25.2,25.8));op(S.mb,s(t,23.6,24));
// 落ちる
var on5=s(t,29.2,29.8);op(S.t,io(t,15.2,15.8,22.3,22.7)+on5);op(S.key,t<25?1:0);
S.U3.forEach(function(o,i){var d=s(t,18+i*.7,19.1+i*.7)*(1-on5),h=o.h*(1-d);
o.a.set(70,244,S.F,244-S.U*h);op(o.a.g,s(t,15.9+i*.5,16.4+i*.5)*(on5?.4:1));
var c=s(t,15.9+i*.5,16.4+i*.5)*(t<25?1:0);op(o.l,c);op(o.n,c);o.n.textContent=Math.sqrt(4/30+h*h).toFixed(2)+'件'});
op(S.xb.g,Math.max(s(t,20.2,20.6),on5));op(S.e,s(t,30,30.7))}});
/* aria: 約33秒のアニメーション。成約が10件たまるまで配信する階段の経路を何度もくり返すと、10÷人数の平均は本当の2%より高い2.22%になる。必ず成約している最後の1人を分子と分母から除くと、推定値の山が左へ動いて平均は2.00%に戻る。 */
Teaser.start({day:79,bounds:[0,5,14.5,23,29.5,34],gate:4.6,
captions:[
'<b>成約が10件</b>たまるまで配信すると決めたら、500人目で終了。CVR は <span class="D">10/500＝2.0%</span> でよい？',
'本当は2%でも、<span class="D">10÷人数</span> の平均は<b>2.22%</b>。早く10件に届いた回が、大きく上振れする。',
'最後の1人は「成約したから止めた」相手。だから<span class="B">分子と分母から1を引く</span>と、偏りが消える。',
'最初から<b>500人</b>と決めていたなら、最後の1人は特別ではない。<span class="D">10/500</span> のままで偏りなし。',
'<b>止め方が変われば、推定量も変わる。</b>件数で止めたら、<span class="B">両方から1を引く</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,r=H.rng(323);
// 上の図の窓 [人数0,人数1,件数0,件数1] → 画面
S.V=function(w,n,k){return[40+300*(n-w[0])/(w[1]-w[0]),150-110*(k-w[2])/(w[3]-w[2])]};
S.step=function(w,a,N,K){var d='',k=0,f=S.V(w,0,0);d='M'+f[0].toFixed(1)+','+f[1].toFixed(1);
 for(;k<a.length&&a[k]<=N&&k<K;k++)d+='H'+S.V(w,a[k],0)[0].toFixed(1)+'V'+S.V(w,0,k+1)[1].toFixed(1);return d+'H'+S.V(w,N,0)[0].toFixed(1)};
// 2000回：10件目までの人数。CVR 2%、間隔は幾何分布
var ge=function(){return Math.ceil(Math.log(1-r())/Math.log(.98))};
S.A=[];S.T=[];for(i=0;i<2000;i++){var a=[],s=0;for(j=0;j<10;j++){s+=ge();a.push(s)}S.A.push(a);S.T.push(s)}
S.ex=[39,89,156,182,258,299,362,414,468,500];
// 500人で止める14回
S.W=[];for(i=0;i<14;i++){a=[];s=ge();while(s<=500){a.push(s);s+=ge()}S.W.push(a)}
var id='tz79c',cp=el('clipPath',{id:id},svg);el('rect',{x:40,y:18,width:312,height:134},cp);
S.top=el('g',{},svg);S.hd=[tx(S.top,40,28,'10件目の成約で終了','b','start'),tx(S.top,40,28,'500人目で終了','b','start')];
var c=el('g',{'clip-path':'url(#'+id+')'},S.top);
el('path',{d:'M40,36V150H352','class':'li',fill:'none','stroke-width':1.5},S.top);
S.wl=el('line',{'class':'li','stroke-width':3,'stroke-dasharray':'8 5'},c);
S.ps=S.A.slice(0,24).map(function(){return el('path',{'class':'la',fill:'none','stroke-width':1.8},c)});
S.ws=S.W.map(function(){return el('path',{'class':'la',fill:'none','stroke-width':1.8},c)});
S.pe=S.A.slice(0,24).map(function(){return el('circle',{r:3.6,'class':'fd'},c)});
S.we=S.W.map(function(){return el('circle',{r:3.6,'class':'fd'},c)});
S.p0=el('path',{'class':'la',fill:'none','stroke-width':3},c);S.ls=el('line',{'class':'ld','stroke-width':6},c);
S.pp=[];for(i=481;i<500;i++)S.pp.push(el('circle',{r:4,'class':'fa'},c));
S.end=el('circle',{r:7,'class':'fd'},c);
S.yl=tx(S.top,33,0,'10件','s','end');S.xl=tx(S.top,190,167,'500人','s');S.xr=tx(S.top,352,167,'訪問者','s','end');
S.must=tx(S.top,340,56,'500人目は必ず成約','D b','end');
S.fm=tx(S.top,180,140,'','D h');
// 場面1と5の文字
S.q=el('g',{},svg);tx(S.q,180,214,'10 ÷ 500 ＝ 2.0%','D h');tx(S.q,180,250,'これでよい？　高すぎ？　低すぎ？','b');
S.e=el('g',{},svg);tx(S.e,180,206,'9 ÷ 499 ＝ 1.80%','B h');tx(S.e,180,240,'引かずに 10÷500 とすると高めに出る','');
tx(S.e,180,268,'10件で止めたら平均 +11%、100件なら +1%','b');
// 下の図：推定値の山（階級幅0.2ポイント）
var g=S.h=el('g',{},svg),B=S.B=function(e){return 30+62*e};
S.br=[];for(i=0;i<24;i++)S.br.push(el('rect',{x:B(.1+.2*i)+.8,width:10.8},g));
el('line',{x1:30,x2:350,y1:262,y2:262,'class':'li','stroke-width':1.5},g);
el('line',{x1:B(2),x2:B(2),y1:184,y2:262,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
[1,3,4,5].forEach(function(v){tx(g,B(v),278,v+'%','s')});tx(g,B(2),280,'本当は2%','b');
S.ml=el('line',{y1:190,y2:262,'stroke-width':3.5},g);S.mt=tx(g,350,212,'','D h','end');S.cn=tx(g,350,234,'','s','end');
// 二項分布 Bin(500,2%)
S.bi=[];var p=Math.pow(.98,500);for(i=0;i<25;i++){if(i)S.bi.push(p);p*=(500-i)/(i+1)*.02/.98}
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,at=function(e,o){for(var k in o)e.setAttribute(k,o[k])};
// z：0＝全体、1＝最後の20人に寄る
var z=io(t,14.9,16.4,22.9,23.2),a=1000*Math.pow(.023,z),b=14.5*Math.pow(2.4/14.5,z),f=480*(1000-a)/977,k0=8.2*(14.5-b)/12.1,w=[f,f+a,k0,k0+b];
var V=function(n,k){return S.V(w,n,k)},on1=1-s(t,5,5.5),on3=io(t,14.6,15,22.5,22.9),on4=io(t,23,23.5,29.1,29.4),on5=s(t,29.5,30.1);
// 止める線：横（10件）から縦（500人）へ、(500,10) を軸に回る
var P=V(500,10),q=s(t,23.5,24.6)*(1-s(t,29.3,29.8))*Math.PI/2,C=Math.cos(q),D=Math.sin(q);
at(S.wl,{x1:P[0]-400*C,y1:P[1]+400*D,x2:P[0]+400*C,y2:P[1]-400*D});
op(S.hd[0],1-io(t,23.3,23.7,29.5,29.8));op(S.hd[1],io(t,23.9,24.4,29,29.4));
at(S.yl,{y:P[1]+5});at(S.xl,{x:P[0]});op(S.xr,1-s(z,0,.3));
// 見本の経路
var N=500*s(t,.3,3),a=Math.max(on1,on3,on5);
at(S.p0,{d:S.step(w,S.ex,Math.min(N,t>5?499:500),t>5?9:10)});op(S.p0,a);
var L=[V(500,9),P];at(S.ls,{x1:L[0][0],y1:L[0][1],x2:L[1][0],y2:L[1][1]});op(S.ls,(t>5?1:0)*Math.max(on3,on5)*(1-.8*Math.max(s(t,18.3,18.9),on5)));
op(S.end,Math.max(s(t,2.9,3.1)*on1,on3*(1-.8*s(t,18.3,18.9)),on5*.2));at(S.end,{cx:P[0],cy:P[1]});
S.pp.forEach(function(c,i){var u=V(481+i,9);at(c,{cx:u[0],cy:u[1]});op(c,s(z,.7,1)*on3)});
op(S.must,io(t,16.3,16.8,18.3,18.7));op(S.fm,io(t,16.6,17.1,22.5,22.9));var c1=t>18.6;S.fm.textContent=c1?'9 ÷ 499 ＝ 1.80%':'10 ÷ 500 ＝ 2.00%';at(S.fm,{'class':c1?'B h':'D h'});
op(S.q,s(t,3.2,3.8)*on1);op(S.e,s(t,30.1,30.7));
// 場面2：くり返し
var on2=io(t,5.4,5.8,14.3,14.7),n=0;
S.ps.forEach(function(p,i){var t0=5.8+.2*i,v=Math.max(0,Math.min(1,(t-t0)/1.1)),T=S.T[i];if(v>=1)n=i+1;
 at(p,{d:S.step(w,S.A[i],T*v,10)});op(p,(v>=1?.28:v>0?.9:0)*on2);at(S.pe[i],{cx:V(T,0)[0],cy:P[1]});op(S.pe[i],(v>=1?.85:0)*on2)});
if(t>11.5)n=Math.round(24+1976*Math.pow(s(t,11.3,13.6),2));
// 場面4：500人の壁まで
S.ws.forEach(function(p,i){var t0=24.5+.1*i,v=Math.max(0,Math.min(1,(t-t0)/1)),e=V(500,S.W[i].length);
 at(p,{d:S.step(w,S.W[i],500*v,99)});op(p,(v>=1?.35:v>0?.9:0)*on4);at(S.we[i],{cx:e[0],cy:e[1]});op(S.we[i],(v>=1?.9:0)*on4)});
// 推定値の山
var k=s(t,19.6,21.4),b=[],m=0;for(i=0;i<24;i++)b.push(0);
if(t<23){for(i=0;i<n;i++){var T=S.T[i],e=100*(10/T+k*(9/(T-1)-10/T));m+=e/n;var u=Math.floor((e-.1)/.2);if(u>=0&&u<24)b[u]++}b=b.map(function(x){return x/Math.max(40,n)})}
else{m=2;b=S.bi.map(function(x){return x*s(t,24.8,26.6)})}
var gr=t<23&&k>.5;
S.br.forEach(function(r,i){var h=Math.min(78,520*b[i]);at(r,{y:262-h,height:h,'class':gr?'fb':'fd','fill-opacity':.5})});
var h2=t<23?io(t,5.6,6,22.5,22.9):on4;op(S.h,h2);
at(S.ml,{x1:S.B(m),x2:S.B(m),'class':gr?'lb':'ld'});var ok=t<23?(n>0?1:0):s(t,26,26.5);op(S.ml,ok);op(S.mt,ok);
S.mt.textContent='平均 '+m.toFixed(2)+'%';at(S.mt,{'class':(gr?'B':'D')+' h'});
S.cn.textContent=t>23?'人数で止めたとき':gr?'9 ÷（人数−1）':n?n+'回くり返し':''}});
/* aria: 約34秒のアニメーション。平均の推定値が揺れるたびに標準偏差10時間の山を描いて平均すると、本当の分布より広がり、48時間超えを5.0%と大きく見積もる。描く幅を8.94時間に縮めると、本当の分布とぴったり重なり3.6%になる。 */
Teaser.start({day:80,bounds:[0,5.2,15.5,23,29.5,34],gate:4.8,
captions:[
'配送5件の平均は30時間。1件の標準偏差は10時間とわかっている。<span class="D">48時間超え</span>は何%と見る？',
'平均も毎回揺れる。<span class="D">描いた山の平均</span>は<span class="A">本当の分布</span>より広い。幅を<b>8.94</b>に縮めると重なる。',
'平均が30時間になる5件を何度も引き直す。<span class="D">1件目</span>の山の幅は<b>8.94時間</b>で、48時間超えは2.2%。',
'ただし、裾まで正規分布ならの話。<span class="A">本当の分布</span>の右裾が重いと、<span class="D">見積もり</span>は低すぎる。',
'<b>雑な不偏推定量</b>も、完備十分統計量で条件付ければ一度で<span class="D">最良</span>。山の幅は少し狭くなる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,X=S.X=function(h){return 164+5.2*(h-30)},B=S.B=240;
S.pdf=function(x,m,s){return Math.exp(-(x-m)*(x-m)/2/s/s)/s*1500}; // 縦の縮尺は全場面共通
S.up=function(z){var u=1/(1+.2316419*z);return Math.exp(-z*z/2)/2.5066283*u*(.31938153+u*(-.356563782+u*(1.781477937+u*(-1.821255978+u*1.330274429))))};
S.cur=function(f,a,b,n){return H.curve(function(x){return B-f(30+(x-164)/5.2)},X(a),X(b),n||70)};
S.tail=function(f){return S.cur(f,48,66,24)+'V'+B+'H'+X(48)+'z'};
var r=H.rng(480),N=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())};
// 塗り・曲線
S.g=el('g',{},svg);
S.bar=[];for(i=0;i<30;i++)S.bar.push(el('rect',{x:X(2*i)+.6,width:9.2,'class':i>=24?'fd':'','fill-opacity':i>=24?.9:1,style:i>=24?'':'fill:var(--line)'},S.g));
S.ft=el('path',{'class':'fd','fill-opacity':.4},S.g);S.fa=el('path',{'class':'fa','fill-opacity':.3},S.g);
S.th=[];for(i=0;i<15;i++)S.th.push(el('path',{'class':'ld',fill:'none','stroke-width':1.3},S.g));
S.ca=el('path',{'class':'la',fill:'none','stroke-width':3},S.g);
S.cg=el('path',{'class':'li',fill:'none','stroke-width':2,'stroke-dasharray':'6 5'},S.g);
S.cd=el('path',{'class':'ld',fill:'none','stroke-width':3.5},S.g);
el('line',{x1:10,x2:352,y1:B,y2:B,'class':'li','stroke-width':1.5},S.g);
el('line',{x1:X(48),x2:X(48),y1:112,y2:B,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},S.g);
tx(S.g,X(30),258,'30時間','s');tx(S.g,X(48),258,'48時間','s');
// 場面1：5件（平均30）
S.q=el('g',{},svg);S.d5=[17,25,29,36,43].map(function(h){return el('circle',{cx:X(h),r:5.5,'class':'fa'},S.q)});
S.q1=el('g',{},S.q);tx(S.q1,X(48)+6,172,'？%','D h','start');
S.q2=tx(S.q,180,286,'山の幅は10のまま？　広げる？　狭める？','b');S.sw=H.arrow(S.q1,'d');S.sx=H.arrow(S.q1,'d');
// 場面2
S.m=el('g',{},svg);tx(S.m,10,28,'本当は平均30・標準偏差10','A b','start');
S.r1=tx(S.m,350,64,'','D h','end');tx(S.m,350,86,'48時間超えの平均','s','end');S.r0=tx(S.m,350,106,'本当は 3.6%','A b','end');
S.w=tx(S.m,180,286,'','D b');S.xm=el('circle',{r:5,cy:B,'class':'fd'},S.m);
var z=[],v=0;for(i=0;i<15;i++){var p=(i+.5)/15,a=-4,b=4;for(j=0;j<40;j++){var c=(a+b)/2,P=c<0?S.up(-c):1-S.up(c);P<p?a=c:b=c}z.push(a);v+=a*a/15}
S.mu=[7,2,12,5,9,0,14,4,10,1,13,6,8,3,11].map(function(k){return 30+z[k]*Math.sqrt(20/v)}); // X̄ の代表15個、分散は 100/5
// 場面3：平均を30に固定した5件の引き直し
S.c=el('g',{},svg);tx(S.c,10,28,'平均30時間のまま引き直す','b','start');S.n=tx(S.c,350,28,'','s','end');
el('line',{x1:10,x2:352,y1:70,y2:70,'class':'li','stroke-width':1.2},S.c);el('path',{d:'M'+X(30)+',74l-6,11h12z',style:'fill:var(--sub)'},S.c);
S.dr=[];for(i=0;i<2000;i++){var e=[],s=0;for(j=0;j<5;j++){e.push(10*N());s+=e[j]/5}S.dr.push(e.map(function(x){return x-s+30}))}
S.dt=[];for(i=4;i>=0;i--)S.dt[i]=el('circle',{cy:70,r:i?5:7.5,'class':i?'':'fd',style:i?'fill:var(--sub)':''},S.c);S.l1=tx(S.c,0,57,'1件目','D b');
S.fr=tx(S.c,350,156,'','D h','end');tx(S.c,350,177,'48時間超え','s','end');S.w3=tx(S.c,180,286,'山の標準偏差 8.94時間','D b');
// 場面4
S.k=el('g',{},svg);tx(S.k,10,28,'平均30・標準偏差10はそのまま','b','start');
tx(S.k,350,64,'見積もり 3.6%','D h','end');S.k1=tx(S.k,350,94,'','A h','end');S.k2=tx(S.k,180,286,'件数をいくら増やしても、このずれは消えない','b');
// 場面5
S.e=el('g',{},svg);tx(S.e,350,64,'2.2%','D h','end');tx(S.e,350,86,'最良の不偏推定','D b','end');tx(S.e,350,105,'そのまま代入 3.6%','s','end');
tx(S.e,180,286,'標準偏差 10 → 8.94時間で描く','b');
// 平均30・標準偏差10 のまま、ゆがみ c だけ変えた分布（ずらしたガンマ分布）
S.gam=function(c){var a=4/c/c,th=10/Math.sqrt(a),x0=30-10*Math.sqrt(a),A=a+9,L=.5*Math.log(2*Math.PI)+(A-.5)*Math.log(A)-A+1/12/A;for(var i=0;i<9;i++)L-=Math.log(a+i);
return function(x){var u=(x-x0)/th;return u<=0?0:3759.94*Math.exp((a-1)*Math.log(u)-u-L)/th}};
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,i,B=S.B,d=function(e,v){e.setAttribute('d',v)};
var o1=1-s(t,5.2,5.6),o2=io(t,5.6,6.1,15.3,15.7),o3=io(t,15.8,16.3,22.8,23.2),o4=io(t,23.3,23.8,29.3,29.7),o5=s(t,29.8,30.3);
// 場面1
S.d5.forEach(function(c,i){var u=s(t,.1+i*.25,.7+i*.25);c.setAttribute('cy',60+(B-6-60)*u*u);op(c,s(t,.1+i*.25,.3+i*.25))});op(S.q,o1);op(S.q1,s(t,3,3.5));op(S.q2,s(t,3.2,3.8));
var b=t<4.7?10+1.6*Math.sin((t-2.6)*3)*s(t,2.6,3)*(1-s(t,4.1,4.7)):10,yw=B-S.pdf(30+b,30,b);
S.sw.set(X(30),yw,X(30+b),yw);S.sx.set(X(30),yw,X(30-b),yw);
// 場面2：X̄ が揺れるたびに山を描き、足して平均する
var w=10-(10-Math.sqrt(80))*s(t,11.3,13.3),n=Math.max(0,Math.min(15,(t-6.3)/.27)),W=S.mu.map(function(_,i){return Math.max(0,Math.min(1,n-i))}),sum=0,tl=0;
W.forEach(function(v,i){sum+=v;tl+=v*S.up((48-S.mu[i])/w)});sum=sum||1;
S.th.forEach(function(p,i){var on=t>5&&t<16&&W[i]>0;if(on)d(p,S.cur(function(x){return S.pdf(x,S.mu[i],w)},2,62,44));op(p,on?o2*W[i]*(i===Math.ceil(n)-1&&n<15?1:.3):0)});
var k=Math.max(0,Math.min(14,Math.ceil(n)-1));S.xm.setAttribute('cx',X(S.mu[k]));op(S.xm,n>0&&n<15?1:0);
op(S.m,o2);S.r1.textContent=n>0?(100*tl/sum).toFixed(1)+'%':'';S.w.textContent='描く山の標準偏差 '+(t<11.3?'10':w.toFixed(2))+'時間';
// 主役の曲線
var f,on=0,q=1;
if(t<5.65){f=function(x){return S.pdf(x,30,b)};on=o1*s(t,1.9,2.6)}
else if(t<15.75){f=function(x){for(var v=0,i=0;i<15;i++)if(W[i])v+=W[i]*S.pdf(x,S.mu[i],w);return v/sum};on=o2*s(t,6.3,6.6)}
else if(t<23.25){f=function(x){return .78*S.pdf(x,30,Math.sqrt(80))};on=o3*s(t,20.6,21.3);q=0}
else if(t<29.75){f=function(x){return S.pdf(x,30,10)};on=o4}
else{var we=10-(10-Math.sqrt(80))*s(t,30.6,31.8);f=function(x){return S.pdf(x,30,we)};on=o5}
d(S.cd,S.cur(f,1,65));op(S.cd,on);d(S.ft,S.tail(f));op(S.ft,on*q);
// 本当の分布
var c=.02+.98*s(t,24.6,27.2),G=t>23.2&&t<29.8?S.gam(c):function(x){return S.pdf(x,30,10)};
d(S.ca,S.cur(G,1,65,90));S.ca.setAttribute('stroke-width',t<16?7:3.5);S.ca.setAttribute('stroke-opacity',t<16?.55:1);op(S.ca,o2+o4);d(S.fa,S.tail(G));op(S.fa,o4);
if(t>23.2&&t<29.8){for(var a=0,x=48.05;x<130;x+=.1)a+=G(x)/37599.4;S.k1.textContent='本当 '+(100*a).toFixed(1)+'%'}op(S.k,o4);op(S.k2,s(t,26.9,27.5));
d(S.cg,S.cur(function(x){return S.pdf(x,30,10)},1,65));op(S.cg,o5*s(t,30.4,30.8));
// 場面3
var m=t<18.6?Math.max(0,(t-16.3)/.45):5+1995*Math.pow(s(t,18.4,20.8),2.2),j=Math.min(1999,Math.floor(m)),v=t<18.6?s(m-j,0,.5):1,A=S.dr[Math.max(0,j-1)],C=S.dr[j],cnt=[],hi=0;
S.dt.forEach(function(e,i){e.setAttribute('cx',X(Math.max(1,Math.min(64,A[i]+(C[i]-A[i])*v))).toFixed(1))});S.l1.setAttribute('x',X(A[0]+(C[0]-A[0])*v));
for(i=0;i<30;i++)cnt.push(0);var M=o3>0?(t<18.6?j+(v>=1?1:0):j+1):0;for(i=0;i<M;i++){var x1=S.dr[i][0];if(x1>48)hi++;if(x1>0&&x1<60)cnt[Math.floor(x1/2)]++}
S.bar.forEach(function(r,i){var h=cnt[i]/Math.max(M,40)/2*2932.75;r.setAttribute('height',h);r.setAttribute('y',B-h)});
S.bar.forEach(function(r){op(r,o3)});op(S.c,o3);S.n.textContent=M+'回';S.fr.textContent=(M?100*hi/M:0).toFixed(1)+'%';op(S.w3,s(t,20.8,21.4));
op(S.g,1);op(S.e,o5*s(t,31.5,32.1))}});
/* aria: 約33秒のアニメーション。注文番号5つのすき間を平均にならすと237、最大の1190番の先に同じすき間を1つ足すと1427件と推定できる。平均の2倍から作る1026件は、すでに見た1190番より小さく、くり返しても散らばりが大きい。 */
Teaser.start({day:81,bounds:[0,5.4,14.5,22.5,29.5,34],gate:5,
captions:[
'競合の注文番号は1番からの連番。偶然<b>5件</b>の番号が手に入った。今月の受注は<b>全部で何件</b>？',
'<span class="A">1026件</span>はありえない。<b>1190番</b>がもうある。<span class="D">すき間を平均にならし、最大値の先に1つ足す</span>。',
'5件の引き直しをくり返す。<span class="D">最大値</span>を使うほうが真の件数の近くに集まり、<span class="A">平均</span>を使うと散る。',
'ただし、番号が<b>無作為に手に入る</b>ことが前提。最近の注文ばかりだと、<span class="D">推定</span>は大きすぎる。',
'端を知っているのは<b>端の番号</b>だけ。だから <span class="D">最大値＋平均のすき間1つ</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,X=S.X=function(v){return 16+.22*v},V=S.v=[88,240,391,655,1190];
// 札の形をした番号
S.tag=function(p,c){var g=el('g',{},p);el('path',{d:'M0,0V-14',style:'stroke:var(--sub)','stroke-width':1.5},g);el('rect',{x:-16.2,y:-34,width:32.4,height:20,rx:4,'class':'f'+c+' l'+c,'fill-opacity':.2,'stroke-width':1.5},g);return g};
S.put=function(g,x,y){g.setAttribute('transform','translate('+x.toFixed(1)+','+y.toFixed(1)+')')};
// 場面1・2・5：数直線
var g=S.g=el('g',{},svg),Y=S.Y=150;
S.ln=el('line',{x1:X(0),y1:Y,y2:Y,'class':'li','stroke-width':3,'stroke-linecap':'round'},g);
S.dash=el('line',{x1:X(1190),x2:352,y1:Y,y2:Y,'class':'li','stroke-width':3,'stroke-dasharray':'2 7'},g);
S.one=tx(g,X(0),Y+20,'1番','s','start');
S.gap=V.map(function(){return el('rect',{y:Y-9,height:18,rx:3,'class':'fd ld','fill-opacity':.22,'stroke-width':1.5},g)});
S.new=el('rect',{y:Y-9,height:18,rx:3,'class':'fd ld','fill-opacity':.6,'stroke-width':1.5},g);
S.gt=V.concat([0]).map(function(){return tx(g,0,Y+27,'','D b')});
S.tg=V.map(function(v){var e=S.tag(g,'b');S.lastT=tx(e,0,-19,''+v,'');return e});
S.mean=el('g',{},g);S.am=H.arrow(S.mean,'a');S.am.set(X(513),Y+48,X(513),Y+5);tx(S.mean,X(513),Y+66,'平均 513','A b');
S.dbl=el('g',{},g);S.ad=H.arrow(S.dbl,'a');tx(S.dbl,X(1026),Y+66,'2倍で 1026？','A b');
S.x=el('path',{d:'M'+(X(1026)-9)+','+(Y+17)+'l18,18m0,-18l-18,18','class':'li','stroke-width':4,'stroke-linecap':'round'},g);
S.q=tx(g,332,Y-14,'？','D h');
S.ht=[tx(g,16,40,'手に入った5件','B b','start'),tx(g,16,40,'間にある、まだ見ていない番号','D b','start'),tx(g,16,40,'平均のすき間 ＝（1190−5）÷5 ＝ 237','D b','start')];
S.fin=el('g',{},g);S.af=H.arrow(S.fin,'d');S.af.set(X(1427),Y-44,X(1427),Y-12);S.ans=tx(S.fin,350,Y-52,'1427件','D h','end');
S.z=el('g',{},g);S.az=H.arrow(S.z,'a');S.az.set(X(0),Y+46,X(1026),Y+46);tx(S.z,X(1026),Y+70,'平均の2倍では 1026件','A b','end');
S.eq=tx(g,180,258,'1190 ＋ 237 ＝ 1427','D h');S.e2=tx(g,180,284,'（最大値×6/5−1 と同じ）','s');
// 場面3：1400件から5件を引く、を800回
var c=S.c=el('g',{},svg),r=H.rng(1816),K=S.K=function(v){return 14+.142*v};
S.R=[];for(i=0;i<800;i++){var a=[];while(a.length<5){var u=1+Math.floor(1400*r());if(a.indexOf(u)<0)a.push(u)}var m=Math.max.apply(0,a),s=0;a.forEach(function(x){s+=x});S.R.push([1.2*m-1,.4*s-1,m,a])}
S.bu=[];S.bd=[];for(i=0;i<24;i++){S.bu.push(el('rect',{x:K(100*i)+.7,width:12.8,'class':'fd','fill-opacity':.55},c));S.bd.push(el('rect',{x:K(100*i)+.7,width:12.8,'class':'fa','fill-opacity':.5,y:176},c))}
el('line',{x1:14,x2:350,y1:170,y2:170,'class':'li','stroke-width':1.5},c);
el('line',{x1:K(1400),x2:K(1400),y1:38,y2:262,'class':'li','stroke-width':2,'stroke-dasharray':'5 4'},c);
tx(c,K(1400),282,'真の件数 1400','b');S.n=tx(c,350,282,'','s','end');
S.u1=el('g',{},c);tx(S.u1,16,46,'最大値×1.2−1','D b','start');tx(S.u1,16,70,'標準偏差 236件','D h','start');
S.d1=el('g',{},c);tx(S.d1,16,236,'平均×2−1','A b','start');tx(S.d1,16,260,'標準偏差 361件','A h','start');
S.dr=[0,1,2,3,4].map(function(){return el('circle',{r:4,cy:170,'class':'fb'},c)});
// 場面4：手に入る範囲が右へ縮む
var w=S.w=el('g',{},svg),Q=S.Q=function(v){return 16+.2*v};
S.wt=[tx(w,180,40,'1〜1400番から無作為に5件','B b'),tx(w,180,40,'最近の半分からしか手に入らない','B b')];
S.wr=el('rect',{y:108,height:44,'class':'fb','fill-opacity':.18},w);
el('line',{x1:Q(0),x2:Q(1400),y1:130,y2:130,'class':'li','stroke-width':3,'stroke-linecap':'round'},w);tx(w,Q(0),172,'1番','s','start');tx(w,Q(1400),172,'1400番','s');
S.wd=[1,2,3,4,5].map(function(){return el('circle',{r:7,cy:130,'class':'fb'},w)});
S.wb=el('rect',{x:Q(0),y:196,height:22,'class':'fd','fill-opacity':.5},w);el('line',{x1:Q(1400),x2:Q(1400),y1:184,y2:228,'class':'li','stroke-width':2,'stroke-dasharray':'4 4'},w);
S.wn=tx(w,180,262,'','D h');tx(w,180,286,'5件の位置は平均的な並び','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y,i,at=function(e,o){for(var k in o)e.setAttribute(k,o[k])};
var o5=s(t,29.7,30.2);op(S.g,Math.max(1-s(t,14.4,14.8),o5));
S.ln.setAttribute('x2',X(1190));
// 札が降りる
S.tg.forEach(function(g,i){var u=s(t,.2+i*.35,.8+i*.35);g._u=u});
var e1=1-s(t,7,7.4);op(S.mean,io(t,2.5,3,5.4,5.8));S.ad.set(X(513),Y+36,X(513)+(X(1026)-X(513))*s(t,3.3,4),Y+36);op(S.dbl,s(t,3.2,3.5)*e1);op(S.x,s(t,5.7,6.1)*e1);
op(S.one,1-s(t,6.8,7.2));op(S.q,s(t,4,4.5)*(1-s(t,5.4,5.8)));op(S.dash,1-s(t,11.5,12));
// すき間をならす：未観測 87,151,150,263,534 → どれも237
var L=[0].concat(S.v),k=s(t,9,11),pos=0,on=s(t,7.4,7.9);
S.gap.forEach(function(r,i){var g0=L[i+1]-L[i]-1,g=g0+(237-g0)*k,x0=L[i]+(238*i-L[i])*k;
at(r,{x:X(x0)+1,width:Math.max(1,.22*g-1)});op(r,on);at(S.gt[i],{x:X(x0+g/2)});S.gt[i].textContent=Math.round(g);op(S.gt[i],on)});
S.tg.forEach(function(g,i){var v=S.v[i]+(238*(i+1)-S.v[i])*k,u=g._u;S.put(g,X(v),Y-8-30*(1-u));op(g,u*(i<4?(1-.75*s(t,8.8,9.3))*(1-o5):1))});
var z=s(t,11.4,12.2);at(S.new,{x:X(1190)+1,width:Math.max(0,.22*237*z)});op(S.new,z>0?1:0);at(S.gt[5],{x:X(1190+118)});S.gt[5].textContent='237';op(S.gt[5],s(z,.7,1));
op(S.ht[0],s(t,.2,.7)*(1-s(t,7,7.4)));op(S.ht[1],io(t,7.5,8,9.3,9.7));op(S.ht[2],s(t,10.4,10.9)*(1-o5));op(S.fin,s(t,12.2,12.7));op(S.eq,s(t,12.4,12.9));op(S.e2,s(t,12.8,13.3)*(1-o5));op(S.z,s(t,30.4,31));
// くり返し
var o3=io(t,14.8,15.3,22.3,22.7);op(S.c,o3);var n=t<17.6?Math.floor(Math.max(0,(t-15.4)/.44)):Math.round(5+795*Math.pow(s(t,17.4,20.4),2)),A=[],B=[];for(i=0;i<24;i++){A.push(0);B.push(0)}
for(i=0;i<n;i++){A[Math.floor(S.R[i][0]/100)]++;B[Math.max(0,Math.min(23,Math.floor(S.R[i][1]/100)))]++}
for(i=0;i<24;i++){var a=Math.min(124,A[i]/Math.max(n,40)*460),b=Math.min(80,B[i]/Math.max(n,40)*460);at(S.bu[i],{y:165-a,height:a});at(S.bd[i],{height:b})}
var R=S.R[Math.min(799,n)][3];S.dr.forEach(function(d,i){d.setAttribute('cx',14+.142*R[i]);op(d,t<17.7&&t>15.3?1:0)});S.n.textContent=n+'回';op(S.u1,s(t,20.2,20.8));op(S.d1,s(t,20.6,21.2));
// 範囲を縮める
var a0=700*s(t,24.6,27),m=1400-a0,M=a0+5*(m+1)/6,E=1.2*M-1;op(S.w,io(t,22.8,23.3,29.2,29.6));
at(S.wr,{x:S.Q(a0),width:.2*m});S.wd.forEach(function(d,i){d.setAttribute('cx',S.Q(a0+(i+1)*(m+1)/6))});at(S.wb,{width:.2*E});S.wn.textContent='推定の平均 '+Math.round(E)+'件';
op(S.wt[0],1-s(t,24.4,24.8));op(S.wt[1],s(t,24.8,25.3))}});
/* aria: 約34秒のアニメーション。正規分布の標本では、平均が低い組でも高い組でも、中央値−平均の分布は同じ形のまま動かない。母数 μ を動かすと平均は動くが、中央値−平均と最大−最小の長さは変わらない。指数分布では母数を変えると長さも伸び、独立にならない。 */
Teaser.start({day:82,bounds:[0,5.4,14.4,21.4,30,34.5],gate:5,
captions:[
'正規分布の11人の<span class="A">平均 X̄</span> が、たまたま高く出た。同じ標本の<span class="D">中央値−平均</span>は、その影響で偏る？',
'似た<span class="A">X̄</span>の組だけを抜き出す窓を動かす。どこで切っても、<span class="D">中央値−平均</span>の分布は<b>同じ</b>。',
'母数 μ を動かすと<span class="A">X̄</span>はついて行く。<span class="D">下の2本</span>は長さが変わらず、μ を<b>何も知らない</b>。',
'指数分布では、母数 θ を変えると<span class="D">下の2本</span>も伸びる。θ を<b>知っている</b>ので、<span class="A">X̄</span>と独立にならない。',
'母数を<span class="A">全部知る量</span>（完備十分）と、<span class="D">何も知らない量</span>は、計算しなくても<b>必ず独立</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
S.zn=[-.88,-.65,-.57,-.14,.02,.09,.44,.79,1.7,1.95,2.28];S.ze=[.02,.28,.38,.49,.55,.68,.92,1.06,1.5,2.39,2.6];
// 場面1・3・4前半：11人を並べた1本の軸
var g=S.g=el('g',{},svg);
S.ax=el('line',{x1:10,x2:350,y1:104,y2:104,'class':'li','stroke-width':1.2},g);
S.mu=el('line',{y1:62,y2:112,'class':'li','stroke-width':2,'stroke-dasharray':'4 4'},g);S.mut=tx(g,0,54,'μ','b');
S.dot=S.zn.map(function(){return el('circle',{r:5.5,cy:104,'fill-opacity':.55,style:'fill:var(--sub)'},g)});
S.med=el('circle',{r:9,cy:104,'class':'ld',fill:'none','stroke-width':2.5},g);
S.gl=el('path',{'class':'li',fill:'none','stroke-width':1,'stroke-dasharray':'2 4'},g);
S.xb=el('line',{y1:78,y2:104,'class':'la','stroke-width':4},g);S.xt=tx(g,0,70,'','A h','start');
S.b1=el('line',{y1:142,y2:142,'class':'ld','stroke-width':9},g);S.t1=tx(g,0,164,'','D b');
S.b2=el('line',{y1:190,y2:190,'class':'ld','stroke-width':9},g);S.t2=tx(g,0,212,'','D b');
S.q=el('g',{},g);tx(S.q,180,256,'X̄ が高いと、この2本はどうなりやすい？','b');tx(S.q,180,282,'短め？　長め？　変わらない？','');
S.k=el('g',{},g);el('line',{x1:60,x2:300,y1:250,y2:250,'stroke-width':6,'stroke-linecap':'round',style:'stroke:var(--line)'},S.k);
S.kn=el('circle',{r:10,cy:250,style:'fill:var(--ink)'},S.k);S.kt=tx(S.k,180,282,'','b');
S.ti=tx(g,10,28,'','b','start');
// 場面2・4後半・5：点は420組の (X̄, 中央値−平均)。窓の中の分布は、40万組で先に計算した表（平均×1000、0.1刻みの割合‰）
// 正規分布はどの窓でも同じ分布（独立）。指数分布は X̄−θ が −0.42 から 0.48 まで 0.1 刻みの10か所で、間は直線でつなぐ
S.T=[[[0,3,8,21,48,92,145,184,184,145,92,48,21,8,3]],[[-162,0,0,0,3,29,112,237,300,218,85,15,1,0,0],[-185,0,0,1,12,57,147,239,260,183,79,19,3,0,0],[-209,0,1,6,30,89,167,227,223,156,75,22,4,0,0],[-232,0,3,16,52,113,174,208,195,137,71,25,5,1,0],[-257,2,9,32,73,128,174,189,169,121,66,27,7,1,0],[-282,6,20,48,91,135,168,172,150,107,62,28,9,2,0],[-307,13,33,65,103,136,158,157,134,96,59,28,11,3,1],[-331,22,46,75,109,135,146,143,121,88,56,30,12,4,1],[-355,33,57,85,113,129,135,130,110,80,53,30,14,5,2],[-384,44,66,93,113,125,125,118,98,75,49,29,16,5,3]]];
S.D=[82,-1222723630].map(function(k,e){var r=H.rng(k),a=[],w,m,z,u;for(i=0;i<420;i++){w=[];m=0;for(j=0;j<11;j++){
 if(e)z=-Math.log(1-r());else if(j%2)z=u[1];else{var R=Math.sqrt(-2*Math.log(1-r())),T=6.283185307*r();u=[R*Math.cos(T),R*Math.sin(T)];z=u[0]}w.push(z);m+=z}
 m/=11;w.sort(function(p,q){return p-q});a.push([m-(e?1:0),w[5]-m])}
 return{lo:e?-.9:-.7,y0:e?120:150,raw:a}});
var X=S.X=function(v){return 142+115*v},Y=function(v){return 150-150*v};
var c=S.c=el('g',{},svg);
S.win=el('rect',{y:44,height:206,fill:'var(--mk)'},c);
S.pt=S.D.map(function(d){return el('path',{d:d.raw.filter(function(p){return Math.abs(p[0])<.86&&p[1]>d.lo+.03&&p[1]<d.lo+1.37}).map(function(p){return'M'+X(p[0]).toFixed(1)+' '+(d.y0-150*p[1]).toFixed(1)+'h0'}).join(''),'class':'li','stroke-width':3.6,'stroke-linecap':'round','stroke-opacity':.6,fill:'none'},c)});
el('path',{d:'M40,44V250H246M262,44V250',fill:'none','class':'li','stroke-width':1.2},c);
S.z0=el('line',{x1:40,x2:350,'class':'li','stroke-width':1,'stroke-dasharray':'3 4'},c);S.zt=tx(c,34,154,'0','s','end');
tx(c,8,32,'中央値−平均','D b','start');tx(c,142,272,'低い ← X̄ → 高い','A b');tx(c,306,272,'窓の中の分布','s');
S.h=[];for(i=0;i<14;i++)S.h.push(el('rect',{x:263,y:Y(-.7+.1*i+.1)+1,height:13,'class':'fd','fill-opacity':.45},c));
S.ml=el('line',{x2:350,'class':'ld','stroke-width':3},c);S.mt=tx(c,352,32,'','D h','end');
S.cr=tx(c,180,294,'','b');
S.hist=function(e,v){var T=S.T[e],g=Math.max(0,Math.min(T.length-1,(v+.42)/.1)),k=Math.min(T.length-1,Math.floor(g)),q=T[Math.min(T.length-1,k+1)],b=T[k].map(function(x,i){return(x+(q[i]-x)*(g-k))/1000});return{m:b[0],b:b.slice(1)}};
// 場面5：3つの窓に同じ形の分布
var f=S.f=el('g',{},svg),Z=function(v){return 178+175*v};
tx(f,180,24,'中央値−平均：μ を何も知らない','D b');
S.f3=[-.5,0,.5].map(function(v){var o=el('g',{},f),h=S.hist(0,v),x=Z(v)-36,d='';
 el('rect',{x:x,y:42,width:42,height:204,fill:'var(--mk)'},o);
 h.b.forEach(function(p,i){el('rect',{x:x,y:(144-145*(-.7+.1*i+.1)+1).toFixed(1),width:(p*330).toFixed(1),height:12.5,'class':'fd','fill-opacity':.6},o)});return o});
el('path',{d:'M12,40V250H350',fill:'none','class':'li','stroke-width':1.2},f);
S.f0=el('line',{x1:12,y1:144,y2:144,'class':'ld','stroke-width':3},f);
tx(f,12,268,'低い','s','start');tx(f,350,268,'高い','s','end');tx(f,180,284,'平均 X̄：μ を全部知っている','A b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i;
var g4=t>21,E=g4,on1=1-s(t,5.4,5.9),on3=H.io(t,14.4,14.9,20.9,21.35),on4=H.io(t,21.4,21.9,25,25.4);
op(S.g,Math.max(on1,on3,on4));op(S.c,H.io(t,5.8,6.4,14,14.4)+H.io(t,25.3,25.8,29.6,30));op(S.f,s(t,30,30.5));
// 軸の絵：正規は平行移動、指数は伸び縮み
var mu=t>14.3&&!E?1.3*(s(t,15.4,16.8)-2*s(t,16.8,18.6)+1.55*s(t,18.6,19.8)):0,th=1+.75*s(t,22.3,24.2);
var x=E?S.ze.map(function(z){return 14+72*th*z}):S.zn.map(function(z){return 142+54*(z+mu)});
var m=x.reduce(function(a,b){return a+b})/11,u=E?72:54,xm=E?14+72*th:142+54*mu;
S.dot.forEach(function(d,i){d.setAttribute('cx',x[i])});S.med.setAttribute('cx',x[5]);
S.xb.setAttribute('x1',m);S.xb.setAttribute('x2',m);S.xt.setAttribute('x',m-3);
S.xt.textContent='X̄'+(t<14?'':' '+((m-(E?14:142))/u).toFixed(2).replace('-','−'));
S.mu.setAttribute('x1',xm);S.mu.setAttribute('x2',xm);S.mut.setAttribute('x',xm-9);S.mut.setAttribute('y',72);op(S.mu,E?0:1);op(S.mut,E?0:1);
[[S.b1,S.t1,x[5],m,'中央値−平均','−'],[S.b2,S.t2,x[0],x[10],'最大−最小','']].forEach(function(r){r[0].setAttribute('x1',r[2]);r[0].setAttribute('x2',r[3]);r[1].setAttribute('x',Math.max(80,(r[2]+r[3])/2));r[1].textContent=r[4]+(t<14?'':' '+r[5]+((r[3]-r[2])/u).toFixed(2))});
S.gl.setAttribute('d','M'+x[5]+',114V136M'+m+',106V136M'+x[0]+',112V128M'+x[0]+',170V184M'+x[10]+',112V128M'+x[10]+',170V184');
op(S.xb,t<14?s(t,1,1.5):1);op(S.xt,t<14?s(t,1,1.5):1);i=t<14?s(t,2,2.6):1;[S.b1,S.b2,S.t1,S.t2,S.gl].forEach(function(e){op(e,i)});op(S.med,i);
op(S.q,t<14?s(t,3.3,3.9):0);op(S.k,t<14?0:1);
S.ti.textContent=t<14?'正規分布の11人':E?'指数分布の11人':'正規分布の11人：μ を動かす';
S.kn.setAttribute('cx',E?60+240*(th-1)/.75*.8+20:180+75*mu/1.3);S.kt.textContent=E?'母数 θ ＝ '+th.toFixed(2):'母数 μ ＝ '+(mu<-.005?'−':'')+Math.abs(mu).toFixed(2);
// 散布図と窓
var e=t>20?1:0,v=e?-.42+.9*s(t,26.1,28.7):-.45+.9*s(t,8,13),D=S.D[e],h=S.hist(e,v);
op(S.pt[0],1-e);op(S.pt[1],e);var w=e?1:s(t,7,7.5);
S.win.setAttribute('x',S.X(v-.13));S.win.setAttribute('width',115*.26);op(S.win,w);
S.h.forEach(function(r,i){r.setAttribute('width',(h.b[i]*330).toFixed(1));op(r,w)});
S.ml.setAttribute('x1',S.X(v));i=D.y0-150*h.m;S.ml.setAttribute('y1',i);S.ml.setAttribute('y2',i);S.z0.setAttribute('y1',D.y0);S.z0.setAttribute('y2',D.y0);S.zt.setAttribute('y',D.y0+4);op(S.ml,w);
S.mt.textContent='平均 '+(h.m<-.005?'−':'')+Math.abs(h.m).toFixed(2);op(S.mt,w);
S.cr.textContent=e?'相関 −0.35：独立ではない':'相関 0：X̄ は手がかりにならない';op(S.cr,e?s(t,28.2,28.7):s(t,12.6,13.1));
S.f3.forEach(function(o,i){op(o,s(t,30.5+.4*i,30.9+.4*i))});S.f0.setAttribute('x2',12+338*s(t,31.8,32.6))}});
/* aria: 約34秒のアニメーション。全く同じ指数分布から10人の購買額を何度も引き直し、上位2人のシェアを積み上げると平均は48.6パーセントになる。1人ずつ止まっていく競走の絵で、上位ほど広いすき間が積み重なる仕組みを示す。 */
Teaser.start({day:83,bounds:[0,5.4,14.6,23.2,30,34.5],gate:5,
captions:[
'顧客10人の年間購買額。10人とも<b>平均も分布も同じ</b>なら、<span class="D">上位2人</span>のシェアは平均で何%？',
'同じ指数分布から10人分を何度も引き直す。<span class="D">上位2人のシェア</span>は、平均 <b>48.6%</b>。',
'10人が一斉に伸び、1人ずつ止まる。残りが減るほど次が止まるまで長く、<span class="D">上位</span>が大きく離れる。',
'人数が多くても、<span class="D">上位2割で約52%</span>は偶然で出る。<span class="B">80%</span>なら、顧客の差か重い裾を疑う。',
'<span class="D">上位2割が売上の半分</span>は、差のない10人でも起きる。<b>まず「全員同じ」の基準と比べる。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 10人×2000回。すべて同じ指数分布（平均1）
var r=H.rng(3981);S.N=2000;S.w=[];S.cs=[0];S.sh=[];
for(i=0;i<S.N;i++){var w=[],T=0,o,v;for(j=0;j<10;j++){v=-Math.log(1-r());w.push(v);T+=v}o=w.slice().sort(function(a,b){return b-a});v=(o[0]+o[1])/T;if(i<400)S.w.push({w:w,c:o[1],T:T});S.sh.push(v);S.cs.push(S.cs[i]+v)}
// 棒：場面1〜3で同じ10本を使う
var g=S.g=el('g',{},svg);S.X=function(i){return 24+33.5*i};
S.bar=[];S.nm=[];for(i=0;i<10;i++){S.bar.push(el('rect',{x:S.X(i)-11,width:22},g))}
S.base=el('line',{x1:6,x2:354,'class':'li','stroke-width':1.5},g);
S.ti=tx(g,8,24,'','b','start');
var q=S.q=el('g',{},svg);tx(q,180,232,'上位2人の売上シェア（平均）は？','b');
['20%ちょっと？','30%？','50%？'].forEach(function(s,i){tx(q,[78,192,284][i],264,s,'')});
// 場面2：シェアの分布が積もる
var c=S.c=el('g',{},svg);S.P=function(p){return 20+320*(p-.2)/.7};
S.h=[];for(i=0;i<35;i++)S.h.push(el('rect',{x:S.P(.2+.02*i)+.6,width:8,'class':'fd','fill-opacity':.45},c));
el('line',{x1:20,x2:340,y1:262,y2:262,'class':'li','stroke-width':1.5},c);
[20,40,60,80].forEach(function(p){tx(c,S.P(p/100),279,p+'%','s')});
S.dr=el('circle',{r:5,'class':'fd'},c);
S.ml=el('line',{y1:180,y2:262,'class':'ld','stroke-width':3},c);S.mt=tx(c,350,170,'','D h','end');S.ct=tx(c,350,190,'','s','end');
S.rg=el('g',{},c);el('line',{x1:S.P(.357),x2:S.P(.643),y1:289,y2:289,style:'stroke:var(--ink)','stroke-width':3},S.rg);tx(S.rg,S.P(.643)+8,294,'9割は 36〜64%','b','start');
// 場面3：すき間 1/10, 1/9, …, 1/1
S.f=el('g',{},svg);S.gp=tx(S.f,8,48,'','s','start');
S.lv=[];S.cum=[0];for(i=0;i<10;i++){S.cum.push(S.cum[i]+1/(10-i));S.lv.push(el('line',{x1:S.X(i)-11,x2:S.X(9)+11,'class':'li','stroke-width':1,'stroke-dasharray':'3 4'},S.f))}
S.sum=el('g',{},S.f);tx(S.sum,8,92,'(1.93＋2.93) ÷ 合計10','b','start');tx(S.sum,8,122,'＝ 48.6%','D h','start');tx(S.sum,8,143,'平均購買額を1とする','s','start');
S.v=[tx(S.f,S.X(8)-14,0,'1.93','D b','end'),tx(S.f,S.X(9)-14,0,'2.93','D b','end')];
// 場面4：上位 a の割合のシェア a(1+log(1/a))
var k=S.k=el('g',{},svg);S.K=function(a){return 50+290*a};S.L=function(y){return 252-212*y};S.fa=function(a){return a<=0?0:a*(1-Math.log(a))};
el('path',{d:'M50,34V252H346',fill:'none','class':'li','stroke-width':1.3},k);
[[.5,'50%'],[1,'100%']].forEach(function(p){tx(k,45,S.L(p[0])+5,p[1],'s','end')});
tx(k,S.K(.2),270,'上位2割','b');tx(k,S.K(1),270,'全員','s','end');tx(k,8,20,'売上シェア','s','start');
S.kf=el('path',{'class':'fd','fill-opacity':.2},k);S.kc=el('path',{fill:'none','class':'ld','stroke-width':3.5},k);
S.kv=el('line',{x1:S.K(.2),x2:S.K(.2),y1:252,'class':'ld','stroke-width':2,'stroke-dasharray':'4 4'},k);S.kd=el('circle',{r:7,'class':'fd'},k);
S.kt=el('g',{},k);tx(S.kt,S.K(.2)+16,S.L(.52)+15,'52%','D h','start');tx(S.kt,S.K(.2)+16,S.L(.52)+34,'全員同じ指数分布','s','start');
S.k8=el('g',{},k);S.ka=H.arrow(S.k8,'b');el('circle',{cx:S.K(.2),cy:S.L(.8),r:7,'class':'fb'},S.k8);tx(S.k8,S.K(.2)-12,S.L(.8)-14,'80%なら','B b','start');
S.kn=tx(k,180,293,'上位から何割まで数えるか（人数は十分多い）','s');
// 場面5：1本の帯
var e=S.e=el('g',{},svg),x=20;S.sg=[];tx(e,180,40,'同じ指数分布の10人の売上（平均）','b');
for(i=0;i<10;i++){var f=S.cum[10-i]/10,W=320*f;S.sg.push(el('rect',{x:x+1,y:100,width:Math.max(1,W-2),height:70,'class':i<2?'fd':'fa','fill-opacity':i<2?.75:.35},e));if(i<4)tx(e,x+W/2,192,(i+1)+'位','s');x+=W}
tx(e,20+320*.243,142,'','b');S.e1=tx(e,20+160*.486,88,'上位2人 48.6%','D b');S.e2=tx(e,340,88,'残り8人 51.4%','A b','end');
tx(e,180,244,'指数分布なら、シェアと合計は独立','b');tx(e,180,270,'→ シェアの平均 ＝ 額の平均 ÷ 合計の平均','');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,sc=t>14.4,M,b,n;
op(S.g,t<14.4?1-s(t,13.9,14.35):H.io(t,14.6,15.1,22.7,23.2));op(S.q,s(t,2.4,3)*(1-s(t,5.4,5.8)));op(S.c,H.io(t,5.7,6.2,13.9,14.35));op(S.f,H.io(t,14.6,15.1,22.7,23.2));op(S.k,H.io(t,23.2,23.7,29.6,30));op(S.e,s(t,30,30.6));
// 場面1→2：引き直し。最初はゆっくり、だんだん速く
var u=t<6.4?0:t<9.4?Math.floor((t-6.4)/.6)+1:Math.floor(6+394*Math.pow(s(t,9.4,12.8),1.6)),D=S.w[Math.min(399,u)];
var y0=sc?282:t<5.4?196:196-58*s(t,5.4,6),U=sc?74:46+(150/D.T-46)*s(t,5.4,6);
S.base.setAttribute('y1',y0);S.base.setAttribute('y2',y0);
var gr=sc?0:t<3?s(t,.3,1.3):1,z=15.4;
// 場面3：時間は額に比例して進み、すき間ごとに1人ずつ止まる
var lv=2.929*Math.max(0,Math.min(1,(t-15.4)/4.6));
S.bar.forEach(function(r,i){var v=sc?Math.min(lv,S.cum[i+1]):D.w[i]*gr,h=Math.min(U*v,y0-34),top=sc?i>7&&lv>S.cum[8]:D.w[i]>=D.c&&t>1.5;
 r.setAttribute('y',(y0-h).toFixed(1));r.setAttribute('height',h.toFixed(1));r.setAttribute('class',top?'fd':'fa');r.setAttribute('fill-opacity',top?.8:.4)});
S.ti.textContent=sc?'10人の額が伸びていく（平均の進み方）':t<5.6?'同じ指数分布から出た10人の購買額':(u+1)+'回目の10人のシェア';
if(!sc&&u>=6)S.ti.textContent='何度も引き直す';if(!sc&&t>12.8)S.ti.textContent='ある1回の10人のシェア';
// ヒストグラム
n=u<6?u+1:Math.round(6+(S.N-6)*Math.pow(s(t,9.4,12.8),1.6));if(t<6.2)n=0;b=S.h.map(function(){return 0});M=1;
for(i=0;i<n;i++){var k=Math.floor((S.sh[i]-.2)/.02);if(k>=0&&k<35)M=Math.max(M,++b[k])}
var q=Math.min(10,74/M);S.h.forEach(function(r,i){r.setAttribute('height',(q*b[i]).toFixed(1));r.setAttribute('y',(262-q*b[i]).toFixed(1))});
var m=n?S.cs[n]/n:.486,l=n?S.sh[n-1]:.486;S.ml.setAttribute('x1',S.P(m));S.ml.setAttribute('x2',S.P(m));op(S.ml,s(t,8.8,9.3));
S.dr.setAttribute('cx',S.P(l));S.dr.setAttribute('cy',252-70*(1-s((t-6.4)%.6,.05,.4)));op(S.dr,H.io(t,6.4,6.6,9.2,9.4));
S.mt.textContent=(n<6?'今回 '+(100*l).toFixed(1):'平均 '+(100*m).toFixed(1))+'%';op(S.mt,n?1:0);S.ct.textContent=n>5?n+'回の平均':'上位2人のシェア';
op(S.rg,s(t,12.8,13.3));
// 競走
var a=0;while(a<9&&lv>=S.cum[a+1]-1e-9)a++;var nx=10-a;
S.gp.textContent=lv>=2.92?'すき間の平均：1/10, 1/9, …, 1/2, 1/1':'残り'+nx+'人 → 次に止まるまで平均 1/'+nx;
S.lv.forEach(function(r,i){var y=282-74*S.cum[i+1];r.setAttribute('y1',y);r.setAttribute('y2',y);op(r,lv>=S.cum[i+1]-1e-6?.9:0)});
S.v.forEach(function(e,i){e.setAttribute('y',282-74*S.cum[9+i]+(i?18:16));op(e,s(t,20.1,20.6))});op(S.sum,s(t,20.6,21.3));
// 極限の曲線
var A=s(t,24,25.8),d='',f='';for(i=0;i<=60;i++){var x=A*Math.pow(i/60,1.6),yy=S.L(S.fa(x));d+=(i?'L':'M')+S.K(x).toFixed(1)+','+yy.toFixed(1)}S.kc.setAttribute('d',d);
S.kf.setAttribute('d',d+'V252H50z');S.kv.setAttribute('y2',S.L(S.fa(.2)));S.kd.setAttribute('cx',S.K(.2));S.kd.setAttribute('cy',S.L(S.fa(.2)));
i=s(t,25.8,26.3);op(S.kv,i);op(S.kd,i);op(S.kt,i);S.ka.set(S.K(.2),S.L(.52)-9,S.K(.2),S.L(.52)-9-(S.L(.52)-S.L(.8)-18)*s(t,27.2,28));op(S.k8,s(t,27.1,27.5));
S.sg.forEach(function(r,i){op(r,s(t,30.4+.12*i,30.8+.12*i))});op(S.e1,s(t,30.9,31.3));op(S.e2,s(t,31.6,32))}});
/* aria: 約34秒のアニメーション。CVR 2パーセントの世界と、よく似た別の世界を並べ、相手を近づけるほど標準誤差の床が上がり、0.140ポイントに届く。標準誤差を0.10にすると、推定値の2つの山の重なりがデータの重なりより小さくなり、あり得ないことが分かる。 */
Teaser.start({day:84,bounds:[0,5.4,15,23.4,29.8,34.5],gate:5,
captions:[
'2%のLPに1万人。成約数÷人数の標準誤差は<span class="A">0.14pt</span>。もっと賢い不偏推定量なら<span class="D">0.10pt</span>にできる？',
'<span class="A">2.0%の世界</span>に<span class="B">別の世界</span>を近づける。見分けにくい相手ほど、標準誤差の<span class="D">床</span>が高い。',
'推定値はデータから作る。だから2つの世界の<b>重なり</b>を、データより減らせない。<span class="D">0.10pt</span>は減らしすぎ。',
'不偏のまま床より下へ行くには、<b>データを足す</b>。2万人なら、床そのものが<span class="D">0.099pt</span>に下がる。',
'<b>見分けられないものは、正確に推定できない。</b><span class="D">床</span>は、どんな不偏推定量にも破れない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,N=10000,lg=[0];for(i=1;i<=N;i++)lg[i]=lg[i-1]+Math.log(i);
S.p0=function(k,p){return Math.exp(lg[N]-lg[k]-lg[N-k]+k*Math.log(p)+(N-k)*Math.log(1-p))};S.pm=function(k,p){var a=Math.floor(k);return S.p0(a,p)*(a+1-k)+S.p0(a+1,p)*(k-a)};
// 下限（ポイント）。d は相手との CVR の差（ポイント）
S.fl=function(d){d=Math.max(Math.abs(d),.002)/100;return 100*d/Math.sqrt(Math.pow(1+d*d/(.02*.98),N)-1)};
S.nm=function(z){return Math.exp(-z*z/2)};
// 場面1・4：推定値の山
var X=S.X1=function(p){return 180+320*(p-2)},Bl=S.bell=function(m,s,h,y,x){return H.curve(function(u){return y-h*S.nm(((u-x(m))/(x(1)-x(0)))/s)},x(m)-Math.min(170,4*s*320),x(m)+Math.min(170,4*s*320),70)};
var g=S.g=el('g',{},svg);
S.b0=el('path',{'class':'fa la','fill-opacity':.2,'stroke-width':2.5},g);
S.b1=el('path',{d:Bl(2,.1,154,228,X),fill:'none','class':'ld','stroke-width':2.5,'stroke-dasharray':'6 5'},g);
el('line',{x1:10,x2:350,y1:228,y2:228,'class':'li','stroke-width':1.3},g);
[1.6,1.8,2,2.2,2.4].forEach(function(p){tx(g,X(p),245,p.toFixed(1)+'%','s')});
S.w0=el('line',{y1:206,y2:206,'class':'la','stroke-width':4},g);S.wn=tx(g,8,112,'成約数÷人数','A b','start');S.wt=tx(g,8,137,'','A h','start');
S.q=el('g',{},g);tx(S.q,X(2.1)+12,112,'賢い推定量？','D b','start');tx(S.q,X(2.1)+12,137,'±0.10pt','D h','start');
S.q2=tx(g,180,282,'いつか発明できる？　絶対に無理？','b');
S.q0=tx(g,8,24,'推定値の散らばり（1万人）','b','start');
S.pp=el('g',{},g);S.ps=[];for(i=0;i<40;i++)S.ps.push(el('circle',{cx:103+12.8*(i%20),cy:20+15*Math.floor(i/20),r:4.6,'class':'fa'},S.pp));S.pn=tx(S.pp,8,33,'','A b','start');
S.q4=tx(g,X(2.1)+12,137,'破線：0.10pt','D b','start');
S.w4=tx(g,180,282,'偏りを受け入れる道もある','s');
// 場面2：上は成約数の分布、下は床
var c=S.c=el('g',{},svg);S.K=function(k){return 8+(k-150)*2.3};
S.pa=el('path',{d:'M8,122'+H.curve(function(x){return 122-3050*S.pm((x-8)/2.3+150,.02)},8,238,100).replace('M','L')+'V122z','class':'fa la','fill-opacity':.2,'stroke-width':2.2},c);
S.pb=el('path',{'class':'fb lb','fill-opacity':.2,'stroke-width':2.2},c);
el('line',{x1:8,x2:352,y1:122,y2:122,'class':'li','stroke-width':1.3},c);
tx(c,8,24,'2.0%の世界','A b','start');S.bt=tx(c,352,24,'','B b','end');tx(c,352,139,'1万人の成約数','s','end');
S.D=function(d){return 52+640*d};S.F=function(v){return 268-710*v};
el('path',{d:'M52,156V268H330',fill:'none','class':'li','stroke-width':1.3},c);
el('line',{x1:52,x2:330,y1:S.F(.14),y2:S.F(.14),'class':'la','stroke-width':2,'stroke-dasharray':'5 4'},c);tx(c,330,S.F(.14)-7+34,'成約数÷人数の 0.140pt','A','end');
tx(c,8,150,'相手ごとに決まる標準誤差の床','D b','start');
[0,.1,.2,.3,.4].forEach(function(d){tx(c,S.D(d),284,(2+d).toFixed(1)+'%','s')});tx(c,45,268,'0','s','end');
S.fc=el('path',{fill:'none','class':'ld','stroke-width':3.5},c);S.fd=el('circle',{r:7,'class':'fd'},c);
S.fv=tx(c,336,227,'','D h','end');
// 場面3：データの重なりと、推定値の重なり
var e=S.e=el('g',{},svg),Z=S.Z=function(p){return 176+330*(p-2.05)};
function two(y){return{a:el('path',{'class':'fa la','fill-opacity':.15,'stroke-width':2.2},e),b:el('path',{'class':'fb lb','fill-opacity':.15,'stroke-width':2.2},e),o:el('path',{fill:'var(--mk)'},e),y:y}}
S.up=two(112);S.lo=two(250);[112,250].forEach(function(y){el('line',{x1:8,x2:352,y1:y,y2:y,'class':'li','stroke-width':1.3},e)});
S.set=function(w,fa,fb){var p=function(f){return'M8,'+w.y+H.curve(f,8,346,110).replace('M','L')+'V'+w.y+'z'};w.a.setAttribute('d',p(fa));w.b.setAttribute('d',p(fb));w.o.setAttribute('d',p(function(x){return Math.max(fa(x),fb(x))}))};
var f=function(p){return function(x){return 112-2000*S.pm(100*((x-176)/330+2.05),p)}};S.set(S.up,f(.02),f(.021));
tx(e,8,24,'データの重なり','b','start');tx(e,352,48,'72%','h','end');S.l1=tx(e,8,142,'推定値の重なり','b','start');S.l2=tx(e,352,182,'','h','end');
tx(e,Z(1.86)-4,70,'2.0%','A b','end');tx(e,Z(2.24)+4,70,'2.1%','B b','start');S.se=tx(e,8,162,'','D b','start');
S.no=el('g',{},e);tx(S.no,180,274,'データより見分けられる推定値は作れない','b');tx(S.no,180,293,'推定値の山は正規分布として描いた','s');
// 場面5
var h=S.h=el('g',{},svg),W=S.W=function(d){return 180+390*d},V=function(v){return 246-1150*v};
el('rect',{x:20,y:V(.14),width:320,height:246-V(.14),'class':'fd','fill-opacity':.13},h);S.dm=el('path',{fill:'none','class':'lb','stroke-width':2.5},h);
el('line',{x1:20,x2:340,y1:V(.14),y2:V(.14),'class':'ld','stroke-width':5},h);el('line',{x1:20,x2:340,y1:246,y2:246,'class':'li','stroke-width':1.3},h);
S.V=V;S.ok=el('g',{},h);el('circle',{cx:180,cy:V(.14)-9,r:8,'class':'fa'},S.ok);tx(S.ok,180,V(.14)-26,'成約数÷人数（床の上）','A b');
tx(h,20,28,'標準誤差の床 0.140pt','D h','start');S.tn=tx(h,180,206,'不偏なら、この下は不可能','b');
[1.6,1.8,2,2.2,2.4].forEach(function(p){tx(h,W(p-2),263,p.toFixed(1)+'%','s')});tx(h,180,287,'似た相手（2%の近く）ほど床が高い','B b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,f4=t>20,X=S.X1;
op(S.g,1-s(t,5.4,5.9)+H.io(t,23.4,23.9,29.4,29.8));op(S.c,H.io(t,5.8,6.4,14.6,15));op(S.e,H.io(t,15,15.5,23,23.4));op(S.h,s(t,29.8,30.4));
// 場面1と4（見えていない場面の計算は省く）
if(t<6||t>23.3&&t<29.9){var n=f4?1+s(t,25,27.4):1,m=Math.round(20*n),se=.14/Math.sqrt(n);S.b0.setAttribute('d',S.bell(2,se,154*.1/se,228,X)+'z');
S.w0.setAttribute('x1',X(2-se));S.w0.setAttribute('x2',X(2+se));S.wt.textContent='±'+se.toFixed(se<.1399?3:2)+'pt';
var a=f4?1:s(t,1,1.5);op(S.w0,a);op(S.wt,a);op(S.wn,a);
op(S.b1,f4?.8:s(t,2,2.6));op(S.q,f4?0:s(t,2,2.6));op(S.q4,f4?1:0);op(S.q2,f4?0:s(t,3.5,4.1));op(S.q0,f4?0:1);op(S.pp,f4?1:0);
S.ps.forEach(function(p,i){op(p,i<m?1:.15)});S.pn.textContent=(m/20).toFixed(m%20?2:0)+'万人';op(S.w4,s(t,27.4,28))}
// 場面2：相手が近づく
if(t>5.7&&t<15.1){var d=.4-.2*s(t,6.8,8.4)-.1*s(t,9.4,10.8)-.09*s(t,11.8,13.3),p=.02+d/100;
S.pb.setAttribute('d','M8,122'+H.curve(function(x){return 122-3050*S.pm((x-8)/2.3+150,p)},8,346,130).replace('M','L')+'V122z');S.bt.textContent=(2+d).toFixed(d<.095?2:1)+'%の世界';
S.fc.setAttribute('d',H.curve(function(x){return S.F(S.fl((x-52)/640))},S.D(d),S.D(.4),60));S.fd.setAttribute('cx',S.D(d));S.fd.setAttribute('cy',S.F(S.fl(d)));S.fv.textContent='床 '+S.fl(d).toFixed(3)+'pt'}
// 場面3：標準誤差を縮めると山が離れる
if(t>14.9&&t<23.5){var q=.14-.04*s(t,18.2,20.4),h=function(c){return function(x){return 250-76*.1/q*1.15*S.nm(((x-176)/330+2.05-c)/q)}};S.set(S.lo,h(2),h(2.1));
var o=0,z=.05/q,k;for(i=0;i<400;i++){k=z+(i+.5)*.015;o+=S.nm(k)*.015}o*=2/Math.sqrt(2*Math.PI);
S.l2.textContent=Math.round(100*o)+'%';S.se.textContent='標準誤差 '+q.toFixed(2)+'pt なら';
k=s(t,16.4,17);[S.lo.a,S.lo.b,S.lo.o,S.l1,S.l2,S.se].forEach(function(e){op(e,k)});op(S.no,s(t,20.6,21.2))}
// 場面5
var r=.41*s(t,30.4,31.8)+.001;S.dm.setAttribute('d',H.curve(function(x){return S.V(S.fl((x-180)/390))},S.W(-r),S.W(r),100));op(S.tn,s(t,31.6,32.1));op(S.ok,s(t,32,32.5))}});
/* aria: 約34秒のアニメーション。ユーザーごとに切片を推定するオッズ比は、人数を100万人に増やしても真の値2ではなく4に向かう。切片が2件の結果に合わせて真ん中へ動くためで、1通だけ開けた人に絞って数えると切片が消え、正しい2が残る。 */
Teaser.start({day:85,bounds:[0,5.4,14,23.2,30,34.5],gate:5,
captions:[
'新旧の件名を1通ずつ送り、<b>切片を1人に1つ</b>入れて新件名の効果を推定。オッズ比は真の値2に近づく？',
'人数を100万人に増やすと、<span class="D">切片ごと推定</span>した値は<b>4</b>へ向かう。<span class="B">条件付け</span>なら正しい2。',
'2件だけで決める切片は、結果に都合よく<b>真ん中</b>へ動く。すると2/3に合うのは<span class="D">オッズ比4</span>。',
'<span class="B">開けた合計で条件付け</span>、1通だけの人に「どちら？」と聞く。切片は消え、<span class="B">2</span>が残る。',
'1人あたり数件なのに、切片が何千個もあるロジスティック回帰は疑う。<b>推定せず、<span class="B">条件付けて消す</span>。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,sg=S.sg=function(z){return 1/(1+Math.exp(-z))};
// 封筒：o=1 なら開封
function env(p,x,y,o,c){var f=o&&c==='i'?'fill:var(--sub)':'';el('rect',{x:x-13,y:y-8,width:26,height:17,rx:2,'class':o?'f'+c+' l'+c:'li','fill-opacity':o?.75:0,'stroke-width':1.6,style:f},p);
 el('path',{d:'M'+(x-13)+','+(y-8)+'L'+x+','+(y+(o?-18:2))+'L'+(x+13)+','+(y-8),'class':o?'f'+c+' l'+c:'li','fill-opacity':o?.35:0,'stroke-width':1.6,style:f},p)}
// 場面1
var q=S.q=el('g',{},svg);tx(q,76,24,'旧件名','b');tx(q,136,24,'新件名','A b');tx(q,268,24,'開けやすさ（切片）','b');
S.row=[[0,1,-.4],[0,0,-1.7],[1,1,1.2],[1,0,.1],[0,1,-.9]].map(function(r,i){var g=el('g',{},q),y=56+32*i;tx(g,14,y+5,(i+1)+'人目','s','start');env(g,76,y,r[0],'i');env(g,136,y,r[1],'a');
 el('line',{x1:200,x2:336,y1:y,y2:y,'class':'li','stroke-width':1.5},g);el('circle',{cx:268+34*r[2],cy:y,r:11,style:'fill:var(--bg);stroke:var(--sub)','stroke-width':1.5},g);tx(g,268+34*r[2],y+5,'？','b');return g});
tx(q,14,214,'⋮　1万人ぶん、未知の切片も1万個','','start');
S.q2=el('g',{},q);tx(S.q2,180,252,'推定したオッズ比は、どこに近づく？','b');tx(S.q2,180,280,'1.5？　　2？　　4？','');
// 場面2：1人ずつ100万人まで増やしたときの「新だけ÷旧だけ」×1000（乱数で先に計算。人数は 100〜100万を対数で160等分）。
// 新だけ・旧だけになる確率は本文の設定（切片の平均−1、標準偏差1.5、真のオッズ比2）で 0.2334、0.1167
var c=S.c=el('g',{},svg),k;S.X=function(n){return 40+62*(Math.log(n)/Math.LN10-2)};S.Y=function(v){return 262-33*v};
S.tr=[2500,2167,2250,2000,2143,2286,2267,2250,2313,1950,1909,1720,1800,2000,2077,2074,2107,2207,2333,2313,2303,2333,2278,2316,2385,2366,2381,2465,2478,2420,2286,2210,2149,1961,2013,2049,2046,2085,2040,2106,1991,2000,1947,1978,2000,1956,1970,1913,1963,1990,1986,1934,1962,2020,1993,2062,2037,2107,2057,2054,2059,2051,2053,2069,2050,2058,2094,2147,2171,2175,2184,2177,2158,2103,2055,2031,2012,1990,1986,1984,1981,1964,1953,1948,1952,1945,1963,1957,1949,1945,1952,1953,1946,1940,1942,1945,1938,1933,1924,1935,1949,1950,1959,1955,1969,1976,1978,1969,1984,1982,1973,1983,1985,1988,1998,2003,1992,1995,1989,1983,1995,1995,1986,1985,1981,1983,1988,1994,1991,1995,1993,1992,1993,1989,1982,1985,1991,1991,1990,1988,1988,1989,1989,1987,1984,1986,1986,1985,1987,1990,1989,1987,1990,1989,1988,1991,1992,1997,1997,1999,1999].map(function(v,k){return[Math.pow(10,2+k/40),v/1000]});
el('path',{d:'M40,34V262H292',fill:'none','class':'li','stroke-width':1.3},c);
[1,2,3,4,5,6].forEach(function(v){tx(c,33,S.Y(v)+4,''+v,'s','end')});[[1e2,'100'],[1e3,'1000'],[1e4,'1万'],[1e5,'10万'],[1e6,'100万人']].forEach(function(p){tx(c,S.X(p[0]),280,p[1],'s')});
el('line',{x1:40,x2:292,y1:S.Y(2),y2:S.Y(2),'class':'li','stroke-width':2,'stroke-dasharray':'5 5'},c);tx(c,288,S.Y(2)+23,'真のオッズ比 2','b','end');
S.l4=el('path',{fill:'none','class':'ld','stroke-width':3},c);S.l2=el('path',{fill:'none','class':'lb','stroke-width':3},c);S.d4=el('circle',{r:6,'class':'fd'},c);S.d2=el('circle',{r:6,'class':'fb'},c);
S.v4=tx(c,356,0,'','D h','end');S.v2=tx(c,356,0,'','B h','end');tx(c,8,20,'推定したオッズ比','s','start');S.n4=tx(c,150,S.Y(4)-40,'切片を1人ずつ推定','D b','start');S.n2=tx(c,150,S.Y(2)-20,'合計で条件付け','B b','start');
// 場面3：新だけ開けた1人に切片を合わせる
var e=S.e=el('g',{},svg);S.Z=function(z){return 172+52*z};S.P=function(p){return 252-178*p};
el('line',{x1:16,x2:328,y1:252,y2:252,'class':'li','stroke-width':1.3},e);el('line',{x1:16,x2:328,y1:74,y2:74,'class':'li','stroke-width':1,'stroke-dasharray':'2 5'},e);
el('path',{d:H.curve(function(x){return S.P(sg((x-172)/52))},16,328,80),fill:'none','class':'li','stroke-width':2.5},e);
tx(e,16,68,'開封率100%','s','start');tx(e,16,270,'開けにくい','s','start');tx(e,328,270,'開けやすい','s','end');
S.th=el('g',{},e);el('line',{x1:16,x2:328,y1:S.P(2/3),y2:S.P(2/3),'class':'la','stroke-width':2,'stroke-dasharray':'6 5'},S.th);tx(S.th,16,S.P(2/3)-8,'新だけの割合 2/3','A b','start');tx(S.th,16,S.P(2/3)+18,'1通だけ開けた人のうち','s','start');
S.g=el('path',{'class':'li',fill:'none','stroke-width':1.2,'stroke-dasharray':'3 4'},e);
S.po=el('circle',{r:8,style:'fill:var(--sub)'},e);S.pn=el('circle',{r:8,'class':'fa'},e);S.to=tx(e,0,0,'旧','b');S.tn=tx(e,0,0,'新','A b');
S.gap=el('line',{y1:252,y2:252,'class':'ld','stroke-width':7},e);
S.fit=el('g',{},e);tx(S.fit,8,24,'新だけ開けた人への合いやすさ','b','start');el('rect',{x:8,y:34,width:250,height:11,style:'fill:var(--line)'},S.fit);S.fb=el('rect',{x:8,y:34,height:11,style:'fill:var(--ink)'},S.fit);S.mid=tx(S.fit,180,292,'真ん中で最大になる','b');
S.or=tx(e,8,34,'','D h','start');S.o2=tx(e,180,292,'','b');
// 場面4：40人（新だけ10、旧だけ5、両方8、なし17）
var m=S.m=el('g',{},svg),L=[];for(i=0;i<40;i++)L.push(i<10?1:i<15?2:i<23?3:0);var R=H.rng(3),o=L.map(function(v){return[R(),v]}).sort(function(p,q){return p[0]-q[0]}),na=0,nb=0;
S.us=o.map(function(p,i){var g=el('g',{},m),v=p[1];el('path',{d:'M-13,-7H-1V7H-13z',style:v>1?'fill:var(--sub)':'','fill-opacity':v>1?1:0,'class':'li','stroke-width':1.4},g);el('path',{d:'M1,-7H13V7H1z','class':v&1?'fa la':'li','fill-opacity':v&1?1:0,'stroke-width':1.4},g);
 return{g:g,v:v,a:[34+41.7*(i%8),62+34*Math.floor(i/8)],b:v==1?[92+27.5*na++,88]:v==2?[92+27.5*nb++,150]:null}});
S.m1=tx(m,8,28,'1人＝左が旧、右が新（塗り＝開封）','b','start');S.m2=el('g',{},m);tx(S.m2,8,93,'新だけ','A b','start');tx(S.m2,8,155,'旧だけ','b','start');
S.m3=el('g',{},m);tx(S.m3,180,214,'10人 ÷ 5人 ＝ 2','B h');tx(S.m3,180,240,'両方・なしの人は、効果の情報を持たない','s');tx(S.m3,180,280,'条件付きロジスティック回帰','b');
// 場面5：対数目盛の上の長さ
var f=S.f=el('g',{},svg);S.O=function(v){return 60+125*Math.log(v)/Math.LN2};el('path',{d:'M'+S.O(1)+',52V206',fill:'none','class':'li','stroke-width':1.5},f);el('line',{x1:40,x2:330,y1:206,y2:206,'class':'li','stroke-width':1.5},f);
[1,2,4].forEach(function(v){el('line',{x1:S.O(v),x2:S.O(v),y1:200,y2:212,'class':'li','stroke-width':1.5},f);tx(f,S.O(v),236,''+v,'h')});tx(f,S.O(1),256,'効果なし','s');tx(f,S.O(2),256,'真の値','b');
S.l5=[['d',98],['b',168]].map(function(r){return el('line',{x1:S.O(1),y1:r[1],y2:r[1],'class':'l'+r[0],'stroke-width':14},f)});
S.t5=[tx(f,S.O(1)+10,80,'切片ごと推定：2² ＝ 4','D h','start'),tx(f,S.O(1)+10,150,'条件付けて消す：2','B h','start')];tx(f,180,286,'オッズ比（対数の目盛）：長さがちょうど2倍','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,sg=S.sg;
op(S.q,1-s(t,5.4,5.9));op(S.c,H.io(t,5.8,6.3,13.6,14));op(S.e,H.io(t,14,14.5,22.8,23.2));op(S.m,H.io(t,23.2,23.7,29.6,30));op(S.f,s(t,30,30.5));
S.row.forEach(function(g,i){op(g,s(t,.3+.4*i,.7+.4*i))});op(S.q2,s(t,3.4,4));
// 場面2
var L=S.tr.length-1,w=L*Math.max(0,Math.min(1,(t-6.5)/5.6)),k=Math.floor(w),a='',b='',Y=function(v){return S.Y(v).toFixed(1)},p;
for(i=0;i<=k;i++){p=S.tr[i];a+=(i?'L':'M')+S.X(p[0]).toFixed(1)+','+Y(p[1]*p[1]);b+=(i?'L':'M')+S.X(p[0]).toFixed(1)+','+Y(p[1])}
p=S.tr[k];S.l4.setAttribute('d',a);S.l2.setAttribute('d',b);[[S.d4,S.v4,p[1]*p[1]],[S.d2,S.v2,p[1]]].forEach(function(r){r[0].setAttribute('cx',S.X(p[0]));r[0].setAttribute('cy',Y(r[2]));r[1].setAttribute('y',+Y(r[2])+7);r[1].textContent=r[2].toFixed(2)});
op(S.n4,s(t,9,9.6));op(S.n2,s(t,9,9.6));
// 場面3：はじめ β=log2 で切片だけを動かし、次に真ん中を保ったまま β を広げる
var B=Math.log(2),u=s(t,19,21.3),be=B*(1+u),al=t<18?-B/2-1.2*(1-s(t,14.9,16.1))+1.5*(s(t,16.1,16.7)-s(t,16.7,17.3)):-be/2,zo=S.Z(al),zn=S.Z(al+be),po=S.P(sg(al)),pn=S.P(sg(al+be));
S.po.setAttribute('cx',zo);S.po.setAttribute('cy',po);S.pn.setAttribute('cx',zn);S.pn.setAttribute('cy',pn);
S.to.setAttribute('x',zo+17);S.to.setAttribute('y',po+17);S.tn.setAttribute('x',zn+17);S.tn.setAttribute('y',pn+17);
S.g.setAttribute('d','M'+zo+','+po+'V252M'+zn+','+pn+'V252');S.gap.setAttribute('x1',zo);S.gap.setAttribute('x2',zn);
S.fb.setAttribute('width',250*sg(al+be)*(1-sg(al))/.3432);var h=s(t,18.5,19);op(S.fit,1-h);op(S.mid,s(t,17.1,17.4)*(1-h));op(S.th,h);op(S.or,h);
S.or.textContent='オッズ比 '+Math.exp(be).toFixed(1);S.o2.textContent='真ん中に置くと、4まで広げないと届かない';op(S.o2,s(t,21.2,21.7));
// 場面4
var f=1-s(t,25,25.7),g=s(t,25.6,26.8);S.us.forEach(function(e){var x=e.a[0],y=e.a[1];if(e.b){x+=(e.b[0]-x)*g;y+=(e.b[1]-y)*g}else op(e.g,f);e.g.setAttribute('transform','translate('+x.toFixed(1)+','+y.toFixed(1)+') scale('+(e.b?1-.18*g:1).toFixed(3)+')')});op(S.m2,s(t,26.6,27.1));op(S.m3,s(t,27.2,27.8));
// 場面5
S.l5[1].setAttribute('x2',S.O(1)+(S.O(2)-S.O(1))*s(t,30.6,31.4));S.l5[0].setAttribute('x2',S.O(1)+(S.O(4)-S.O(1))*s(t,31.4,32.8));op(S.t5[1],s(t,30.6,31.1));op(S.t5[0],s(t,31.4,31.9))}});
/* aria: 約32秒のアニメーション。クーポン額ごとの成約数の棒が、9月の右上がりから10月のV字へ動いても、ロジスティック回帰の曲線はまったく動かない。25件が左へ、25件が右へ同じだけ移り、合計180件も金額の合計も変わらないため。 */
Teaser.start({day:86,bounds:[0,5.2,14.8,21.8,28,32.5],gate:4.8,
captions:[
'クーポン額と成約。<span class="A">9月</span>は右上がり、<span class="B">10月</span>はV字。<span class="D">ロジスティック回帰</span>の係数はどう違う？',
'300円の成約だけ増やすと<span class="D">曲線</span>は動く。ところが<span class="A">9月</span>を<span class="B">10月</span>に変えても、<span class="D">曲線</span>は<b>まったく動かない</b>。',
'<span class="B">25件が左へ、25件が右へ</span>。成約の合計も金額の合計も元どおり。回帰が成約から読むのは<b>この2つだけ</b>。',
'だからV字は回帰に<b>見えていない</b>。<span class="D">曲線</span>が合っているかは、金額ごとの件数に戻って確かめる。',
'データは違っても、<b>2つの合計が同じ</b>なら<span class="D">曲線は同じ</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
S.Y9=[20,30,50,80];S.Y0=[45,5,25,105];
// ロジスティック回帰（各1000人）をニュートン法で当てはめる
S.fit=function(y){var a=-3.9,b=.5,k,j;for(k=0;k<12;k++){var g=0,h=0,A=0,B=0,C=0;for(j=0;j<4;j++){var p=1/(1+Math.exp(-a-b*j)),w=1000*p*(1-p);g+=y[j]-1000*p;h+=j*(y[j]-1000*p);A+=w;B+=j*w;C+=j*j*w}var D=A*C-B*B;a+=(C*g-B*h)/D;b+=(A*h-B*g)/D}return[a,b]};
S.f0=S.fit(S.Y9);S.yen=function(v){return (Math.round(v)*100).toString().replace(/\B(?=(\d{3})+$)/g,',')+'円'};
// 場面1：2つの月
var q=S.q=el('g',{},svg);S.qb=[];
[[S.Y9,'A','a','9月',16],[S.Y0,'B','b','10月',192]].forEach(function(r,m){tx(q,r[4],30,r[3]+'の成約','b '+r[1],'start');
 r[0].forEach(function(v,j){var x=r[4]+19+38*j,o={v:v,a:.4+1.2*m+.25*j};o.r=el('rect',{x:x-14,width:28,'class':'f'+r[2],'fill-opacity':.55},q);o.t=tx(q,x,0,''+v,'b');S.qb.push(o);tx(q,x,192,100*j+(j===3?'円':''),'s')});
 el('line',{x1:r[4],x2:r[4]+152,y1:174,y2:174,'class':'li','stroke-width':1.5},q)});
tx(q,180,216,'クーポン額ごとに1,000人ずつ配布','s');
S.ask=el('g',{},q);tx(S.ask,180,252,'回帰の係数は？','b');tx(S.ask,180,280,'10月は小さい？　マイナス？　同じ？','');
// 場面2・4・5：棒と曲線
var g=S.g=el('g',{},svg),X=S.X=function(v){return 62+80*v},Y=S.Y=function(c){return 232-1.62*c};
S.br=[0,1,2,3].map(function(j){return[el('rect',{x:X(j)-23,width:46,'class':'fa','fill-opacity':.45},g),el('rect',{x:X(j)-23,width:46,'class':'fb','fill-opacity':.45},g)]});
S.gap=[0,1,2,3].map(function(j){return el('rect',{x:X(j)-23,width:46,style:'fill:var(--mk)','fill-opacity':.85},g)});
el('line',{x1:14,x2:350,y1:232,y2:232,'class':'li','stroke-width':1.5},g);
S.cv=el('path',{'class':'ld',fill:'none','stroke-width':4,'stroke-linecap':'round'},g);
S.bt=[0,1,2,3].map(function(j){tx(g,X(j),250,100*j+'円','s');return tx(g,X(j),226,'','b')});
S.dt=el('g',{},g);[0,1,2,3].forEach(function(j){el('circle',{cx:X(j),cy:Y(S.Y9[j]),r:7,'class':'fa'},S.dt);el('rect',{x:X(j)-6.5,y:Y(S.Y0[j])-6.5,width:13,height:13,'class':'fb'},S.dt)});
S.k=tx(g,14,40,'','h D','start');S.ks=tx(g,14,60,'100円あたり（曲線の傾き方）','s','start');
S.m9=tx(g,14,90,'9月','b A','start');S.mx=tx(g,14,90,'300円の成約だけ増やすと','b','start');S.m0=tx(g,14,90,'10月','b B','start');
S.ol=[0,1,2,3].map(function(j){return el('rect',{x:X(j)-23,width:46,fill:'none','class':'li','stroke-width':1.5},g)});
S.sm=el('g',{},g);S.s1=tx(S.sm,100,282,'','b');S.s2=tx(S.sm,248,282,'','b');
S.z=el('g',{},g);S.zv=tx(S.z,14,40,'','h','start');tx(S.z,14,60,'Σ(観測−予測)²÷分散','s','start');S.zb=tx(S.z,180,282,'棒と曲線のすき間 ＝ 予測とのずれ','');
S.e=el('g',{},g);tx(S.e,40,84,'9月','b A','start');el('circle',{cx:24,cy:79,r:6,'class':'fa'},S.e);tx(S.e,40,106,'10月','b B','start');el('rect',{x:18.5,y:95.5,width:11,height:11,'class':'fb'},S.e);
tx(S.e,180,282,'成約180件、金額の合計37,000円が同じ','b');
// 場面3：てこ。1枚＝5件、支点は重心 370/180
var c=S.c=el('g',{},svg);S.pv=X(370/180);
S.w=el('g',{},c);S.bl=[];
S.Y9.forEach(function(v,j){for(k=0;k<v/5;k++){var o={x:X(j),k:k,j:j,m:0,x1:X(j),k1:k};
 if(j===1&&k>0){o.m=1;o.x1=X(0);o.k1=4+k-1}if(j===2&&k>4){o.m=2;o.x1=X(3);o.k1=16+k-5}
 o.a=el('rect',{width:48,height:6.6,rx:1.5,'class':'fa','fill-opacity':.6},S.w);if(o.m)o.b=el('rect',{width:48,height:6.6,rx:1.5,'class':'fb'},S.w);S.bl.push(o)}});
el('rect',{x:20,y:220,width:324,height:21,rx:4,style:'fill:var(--line)'},S.w);[0,1,2,3].forEach(function(j){tx(S.w,X(j),235.5,100*j+'円','s')});
el('path',{d:'M'+S.pv+',242l-13,19h26z','class':'li',style:'fill:var(--sub)'},c);
S.c1=tx(c,14,40,'','b','start');S.c2=tx(c,14,64,'','h','start');tx(c,14,86,'1枚＝5件','s','start');
S.cl=tx(c,14,112,'← 25件','b B','start');S.cr=tx(c,84,112,'25件 →','b B','start');
S.cb=tx(c,180,284,'合計が同じ ＝ 重さもつり合いも同じ','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,i;
op(S.q,1-s(t,5.1,5.5));if(t<5.6)S.qb.forEach(function(o){var u=s(t,o.a,o.a+.7),h=1.25*o.v*u;o.r.setAttribute('y',174-h);o.r.setAttribute('height',h);o.t.setAttribute('y',168-h);op(o.t,s(u,.7,1))});op(S.ask,s(t,3.4,4));
var s3=H.io(t,14.9,15.4,21.5,21.9),s4=t>21.8&&t<28.2?1:0,s5=s(t,28.2,28.7);
op(S.g,H.io(t,5.5,6,14.4,14.8)+H.io(t,21.9,22.4,27.8,28.1)+s5);op(S.c,s3);
// 9月 →（300円だけ＋25）→ 9月 → 10月
var e=s(t,7,8)*(1-s(t,8.9,9.7)),m=s4?s(t,23,25.2):s(t,10.6,12.9),y=S.Y9.map(function(v,j){return v+(S.Y0[j]-v)*m+(j===3?25*e:0)}),f=e>0&&t<10?S.fit(y):S.f0;
var P=function(v){return 1000/(1+Math.exp(-f[0]-f[1]*v))},last=t>=28.15;
S.cv.setAttribute('d',H.curve(function(x){return Y(P((x-62)/80))},32,336,60));
var N=0,T=0,Z=0;y.forEach(function(v,j){N+=v;T+=j*v;var p=P(j),a=Y(v),b=Y(p);Z+=(v-p)*(v-p)/(p*(1-p/1000));
 S.br[j].forEach(function(r,k){var tp=s4?Math.max(a,b):a;r.setAttribute('y',tp);r.setAttribute('height',232-tp);op(r,last?0:k?m:1-m)});
 S.gap[j].setAttribute('y',Math.min(a,b));S.gap[j].setAttribute('height',Math.abs(a-b));op(S.gap[j],s4);S.ol[j].setAttribute('y',a);S.ol[j].setAttribute('height',232-a);op(S.ol[j],s4);
 S.bt[j].textContent=Math.round(v);S.bt[j].setAttribute('y',(226-Math.max(0,18-1.62*v)).toFixed(1));op(S.bt[j],last?0:1)});
S.k.textContent='係数 '+f[1].toFixed(3);op(S.k,1-s4);op(S.ks,1-s4);
S.s1.textContent='成約 '+Math.round(N)+'件';S.s2.textContent='金額の合計 '+S.yen(T);op(S.sm,s4||last?0:1);
op(S.mx,s(t,6.7,7)*(1-s(t,9.3,9.6)));op(S.m9,last?0:s4?1-s(t,23.6,24):1-s(t,6.4,6.7)+H.io(t,9.6,9.9,11.4,11.7));op(S.m0,last?0:s4?s(t,24,24.4):s(t,11.7,12.1));
op(S.z,s4);S.zv.textContent='ずれ '+(Z<1?Z.toFixed(2):Math.round(Z));op(S.dt,last?1:0);op(S.e,last?1:0);
// てこ
var a=s(t,16.2,17.6),b=s(t,18,19.4);S.w.setAttribute('transform','rotate('+(-7*(a-b)).toFixed(2)+' '+S.pv+' 241)');
if(t>14.8&&t<22)S.bl.forEach(function(o){var u=o.m===1?a:o.m===2?b:0,x=o.x+(o.x1-o.x)*u-24,yy=212.5-7.6*(o.k+(o.k1-o.k)*u);[o.a,o.b].forEach(function(r){if(r){r.setAttribute('x',x.toFixed(1));r.setAttribute('y',yy.toFixed(1))}});if(o.b){op(o.b,u);op(o.a,1-u)}});
S.c1.textContent='成約 180件';S.c2.textContent='金額の合計 '+S.yen(370-25*a+25*b);op(S.cl,H.io(t,16,16.3,20.9,21.2));op(S.cr,H.io(t,17.8,18.1,20.9,21.2));op(S.cb,s(t,19.4,19.9))}});
/* aria: 約33秒のアニメーション。100件の配送日数から最短日数を推定する。500回とり直すと、平均引く標準偏差は広く散らばるのに、補正した最小値は針のように細く、誤差は約10分の1。100件が、いちばん速い1件を端まで押しやるため。 */
Teaser.start({day:87,bounds:[0,5.4,14.4,22,28.6,33.2],gate:5,
captions:[
'<span class="D">最速の1件</span>に頼る方法と、<span class="A">100件の平均と標準偏差</span>を使う方法。配送の最短日数μに近いのは？',
'本当の最短が3日のとき。100件を何度もとり直すと、<span class="D">補正した最小値</span>の標準誤差は<span style="white-space:nowrap"><b>約10分の1</b></span>。',
'件数が増えるほど、<span class="D">最速の1件</span>は端へ押しやられる。行き過ぎは平均で、わずか<b>2日÷件数</b>。',
'集計表に<span class="A">平均と標準偏差</span>しか残さないと、<span class="D">最小値</span>の精度は<b>二度と戻らない</b>。',
'<b>残す・確かめる・直す</b>。残したものが完備なら、偏りを直すだけで<b>不偏の中で最良</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,X=S.X=function(d){return 28*d-40},Z=S.Z=function(d){return 180+290*(d-3)};
// 記録100件：3日＋平均2日の指数分布
var r=H.rng(43541);S.x=[];for(i=0;i<100;i++)S.x.push(3-2*Math.log(1-r()));
var a=0,b=0;S.x.forEach(function(v){a+=v;b+=v*v});S.m=a/100;S.s=Math.sqrt(b/100-S.m*S.m);
var n={};S.pos=S.x.map(function(v){var k=Math.min(43,Math.floor((v-3)*4)),c=n[k]=(n[k]||0)+1;return[X(3.125+k/4),-3.6-6.4*(c-1)]});
// 場面1では、最小の1件をいちばん下の段に置く
S.run=[];var lo=99,im=0;S.x.forEach(function(v,i){if(v<lo){lo=v;im=i}S.run.push(im)});S.im=im;var bt=S.pos.findIndex(function(p){return p[0]===S.pos[im][0]&&p[1]===-3.6});S.q1=S.pos.slice();S.q1[bt]=S.pos[im];S.q1[im]=[X(S.x[im]),-3.6];
function axis(p,y,no3){el('line',{x1:14,x2:352,y1:y,y2:y,'class':'li','stroke-width':1.5},p);[3,5,7,9,11,13].forEach(function(d){if(d>3||!no3)tx(p,X(d),y+18,d+'日','s')})}
// 場面1
var q=S.q=el('g',{},svg);tx(q,352,30,'配送100件の日数','b','end');tx(q,352,50,'1つの点＝1件','s','end');tx(q,352,69,'最短日数μ＋指数分布の遅れ','s','end');axis(q,150,1);
S.d1=S.x.map(function(v,i){return el('circle',{r:i===im?5:3,'class':i===im?'fd':'fa','fill-opacity':i===im?1:.55},q)});
S.mu=el('g',{},q);tx(S.mu,30,172,'μ ？','b');
S.o1=el('g',{},q);tx(S.o1,92,214,'平均 − 標準偏差','b A');tx(S.o1,92,234,'理論上は μ に一致','s');
S.o2=el('g',{},q);tx(S.o2,268,214,'最小値 − 少し補正','b D');tx(S.o2,268,234,'最速の1件だけが頼り','s');
S.ask=tx(q,180,276,'どちらが μ に近い？','b');
// 場面2：500回とり直す
var g=S.g=el('g',{},svg);S.A=[];S.B=[];r=H.rng(206);
for(i=0;i<500;i++){a=0;b=0;lo=99;for(j=0;j<100;j++){var v=3-2*Math.log(1-r());a+=v;b+=v*v;if(v<lo)lo=v}a/=100;S.A.push(a-Math.sqrt(b/100-a*a));S.B.push(lo-(a-lo)/99)}
S.ha=[];for(i=0;i<30;i++)S.ha.push(el('rect',{x:Z(2.4+.04*i)+.6,width:10.4,'class':'fa','fill-opacity':.5},g));
S.hb=[];for(i=0;i<20;i++)S.hb.push(el('rect',{x:Z(2.97+.01*i)+.2,width:2.6,'class':'fd'},g));
el('line',{x1:180,x2:180,y1:52,y2:246,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
[132,246].forEach(function(y){el('line',{x1:6,x2:352,y1:y,y2:y,'class':'li','stroke-width':1.5},g)});
[2.6,2.8,3.2,3.4].forEach(function(d){tx(g,Z(d),264,d+'日','s')});tx(g,180,264,'μ＝3日','b');
tx(g,14,40,'平均 − 標準偏差','b A','start');tx(g,14,164,'補正した最小値','b D','start');
S.ea=tx(g,352,42,'','h A','end');S.eb=tx(g,352,166,'','h D','end');S.es=[41,165].map(function(y){return tx(g,266,y,'標準誤差','s','end')});S.cn=tx(g,180,287,'','');
S.pa=el('circle',{r:5,'class':'fa'},g);S.pb=el('circle',{r:5,'class':'fd'},g);
// 場面3：1件ずつ増やす
var c=S.c=el('g',{},svg);S.gp=el('rect',{x:X(3),y:92,height:128,style:'fill:var(--mk)'},c);axis(c,220);
el('line',{x1:X(3),x2:X(3),y1:92,y2:220,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
S.d3=S.x.map(function(v,i){return el('circle',{r:3.1,'class':'fa','fill-opacity':.55},c)});S.mn=el('circle',{r:5.5,'class':'fd'},c);
S.n=tx(c,352,40,'','b','end');S.ng=tx(c,352,70,'','h D','end');S.ng2=tx(c,352,92,'μ からの行き過ぎ（平均）','s','end');
S.cr=el('g',{},c);tx(S.cr,180,268,'引く量 ＝ 遅れの平均2日 ÷ 100件','b');tx(S.cr,180,289,'「遅れの平均」は残り99件の散らばりから分かる','s');
// 場面4：残す列
var d=S.d=el('g',{},svg);tx(d,14,30,'集計表に残す列','b','start');
S.cd=[['平均','a',64],['標準偏差','a',180],['最小値','d',296]].map(function(o){var h=el('g',{},d);el('rect',{x:o[2]-50,y:46,width:100,height:44,rx:8,'class':'f'+o[1]+' l'+o[1],'fill-opacity':.2,'stroke-width':2},h);tx(h,o[2],73,o[0],'b '+(o[1]==='a'?'A':'D'));return h});
S.bd=el('rect',{y:158,height:50,'class':'fd','fill-opacity':.75},d);S.bd2=el('rect',{y:158,height:50,'class':'fa','fill-opacity':.45},d);
el('line',{x1:180,x2:180,y1:148,y2:218,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},d);el('line',{x1:14,x2:352,y1:208,y2:208,'class':'li','stroke-width':1.5},d);
[2.6,2.8,3.2,3.4].forEach(function(v){tx(d,Z(v),228,v+'日','s')});tx(d,180,232,'μ＝3日','b');
tx(d,180,136,'推定のぶれ幅（± 標準誤差）','s');S.er=tx(d,180,276,'','h');
// 場面5
var e=S.e=el('g',{},svg),f=function(x){return 220-150*Math.exp(-((x+40)/28-3)/2)};
el('path',{d:'M44,220V70'+H.curve(f,44,352,80).replace('M','L')+'V220z','class':'fa','fill-opacity':.18},e);el('path',{d:'M44,220V70'+H.curve(f,44,352,80).replace('M','L'),fill:'none','class':'la','stroke-width':2.5},e);
el('line',{x1:14,x2:352,y1:220,y2:220,'class':'li','stroke-width':1.5},e);tx(e,44,268,'μ','h');
S.em=el('circle',{r:7,cx:84,cy:220,'class':'fd'},e);S.ea2=H.arrow(e,'d');tx(e,98,248,'行き過ぎを引く（図は拡大）','s','start');
S.st=[['① 残す','最小値と散らばり',58],['② 確かめる','完備か',92],['③ 直す','偏りを引く → 最良',126]].map(function(o){var h=el('g',{},e);tx(h,132,o[2],o[0],'b D','start');tx(h,222,o[2],o[1],'','start');return h});
S.fe=tx(e,210,287,'標準誤差 0.19日 → 0.020日','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Z=S.Z,i,n;
op(S.q,1-s(t,5.3,5.7));if(t<5.8)S.d1.forEach(function(e,i){var u=Math.max(0,Math.min(1,(t-.2-.015*i)/.6));e.setAttribute('cx',S.q1[i][0]);e.setAttribute('cy',(150+S.q1[i][1]-60*(1-u)*(1-u)).toFixed(1));op(e,u)});
op(S.mu,s(t,1.8,2.2));op(S.o1,s(t,2.2,2.7));op(S.o2,s(t,2.9,3.4));op(S.ask,s(t,3.8,4.3));
// 500回：最初の4回はゆっくり
op(S.g,H.io(t,5.7,6.2,14,14.4));var T0=6.3,P=.7,u=(t-T0)/P,k=Math.max(0,Math.min(3,Math.floor(u))),f=u<0?0:Math.min(1,u-k);
n=u<4?k+(f>=.85?1:0):Math.min(500,Math.round(4+496*Math.pow(s(t,T0+4*P,12.8),2)));
var a=[],b=[],m=1,w=1,x=0,y=0,xx=0,yy=0;for(i=0;i<30;i++)a.push(0);for(i=0;i<20;i++)b.push(0);
if(t>14.5)n=0;for(i=0;i<n;i++){var p=S.A[i],q=S.B[i],j=Math.floor((p-2.4)/.04);if(j>=0&&j<30)m=Math.max(m,++a[j]);j=Math.floor((q-2.97)/.01);if(j>=0&&j<20)w=Math.max(w,++b[j]);p-=3;q-=3;x+=p;y+=q;xx+=p*p;yy+=q*q}
var ha=Math.min(9,76/m),hb=Math.min(9,76/w);S.ha.forEach(function(e,i){e.setAttribute('height',(ha*a[i]).toFixed(1));e.setAttribute('y',(132-ha*a[i]).toFixed(1))});S.hb.forEach(function(e,i){e.setAttribute('height',(hb*b[i]).toFixed(1));e.setAttribute('y',(246-hb*b[i]).toFixed(1))});
var go=u>0&&u<4&&f<.85?1:0,z=f*f/.7225;S.pa.setAttribute('cx',Z(S.A[k]));S.pa.setAttribute('cy',60+66*Math.min(1,z));S.pb.setAttribute('cx',Z(S.B[k]));S.pb.setAttribute('cy',180+60*Math.min(1,z));op(S.pa,go);op(S.pb,go);
S.cn.textContent='100件の記録を '+Math.max(1,n)+'回 とり直す';var N=Math.max(1,n);
S.ea.textContent=Math.sqrt(Math.max(0,xx/N-x*x/N/N)).toFixed(2)+'日';S.eb.textContent=Math.sqrt(Math.max(0,yy/N-y*y/N/N)).toFixed(3)+'日';var so=s(t,9.6,10.2);op(S.ea,so);op(S.eb,so);S.es.forEach(function(e){op(e,so)});
// 件数を1から100へ
op(S.c,H.io(t,14.5,15,21.6,22));n=Math.max(1,Math.min(100,Math.floor(Math.pow(100,Math.max(0,Math.min(1,(t-15.4)/4)))+1e-6)));
if(t>14.4&&t<22.1)S.d3.forEach(function(e,i){var a=15.4+4*Math.log(i+1)/Math.log(100),v=Math.max(0,Math.min(1,(t-a+.5)/.5));e.setAttribute('cx',S.pos[i][0]);e.setAttribute('cy',(220+S.pos[i][1]-90*(1-v*v)).toFixed(1));op(e,i===0?1:v)});
var c=t<15.4?1:Math.pow(100,Math.min(1,(t-15.4)/4));S.mn.setAttribute('cx',X(S.x[S.run[n-1]]));S.mn.setAttribute('cy',220);S.gp.setAttribute('width',Math.max(1,56/c));
S.n.textContent=n+'件';S.ng.textContent=(2/n).toFixed(2)+'日';op(S.cr,s(t,19.5,20.1));
// 列を落とす
op(S.d,H.io(t,22.1,22.6,28.2,28.6));var g=s(t,24.4,25.2),h=s(t,24.9,26.4),se=.0201*Math.pow(.192/.0201,h);
S.cd[2].setAttribute('transform','translate(0,'+(26*g).toFixed(1)+')');op(S.cd[2],1-g);[S.bd,S.bd2].forEach(function(e){e.setAttribute('x',Z(3-se));e.setAttribute('width',580*se)});op(S.bd,1-s(h,.2,.7));op(S.bd2,s(h,.2,.7));
S.er.textContent='± '+(h<.5&&se<.0995?se.toFixed(3):se.toFixed(2))+'日';S.er.setAttribute('class','h '+(h>.5?'A':'D'));
op(S.e,s(t,28.7,29.2));S.st.forEach(function(e,i){op(e,s(t,29+.6*i,29.4+.6*i))});S.ea2.set(84,220,84-38*s(t,30.2,30.9),220);S.em.setAttribute('cx',84-38*s(t,30.2,30.9));op(S.fe,s(t,31,31.5))}});
