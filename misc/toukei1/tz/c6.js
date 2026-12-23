/* aria: 約34秒のアニメーション。20面サイコロで1が出たら改善と報告しても、差がないときの誤報は5%に収まる。本当の差を0から1ポイントへ動かすと、検定が改善と言う確率は5%から95%へ上がるのに、サイコロは5%のまま動かない。検定の良し悪しは検出力関数の形で決まる。 */
Teaser.start({day:116,bounds:[0,5,14.5,22,29.5,34],gate:4.6,
captions:[
'データを見ず、<span class="D">20面サイコロ</span>で1が出たら「改善した」と報告。<b>有意水準5%の検定</b>として失格？',
'差がゼロなら誤報は<b>どちらも5%</b>で合格。違うのは、本当に差があるとき。<span class="A">検定</span>だけが気づく。',
'点は実験100回。誤報はどちらも5回だが、<span class="A">検定</span>はその5回を、差があれば<b>点が集まる右端</b>に置く。',
'差が0.5ptあっても<b>49%は見逃す</b>。有意でなくても「差なし」とは言えない。人数4倍で5%に減る。',
'有意水準が縛るのは<b>差0での高さ</b>だけ。検定の良し悪しは、<span class="A">曲線の立ち上がり</span>で決まる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 標準正規の分布関数と、その逆関数
var P=S.P=function(z){var h=.02,n=Math.round(Math.abs(z)/h),a=0;if(!n)return .5;h=Math.abs(z)/n;for(var k=0;k<n;k++)a+=Math.exp(-Math.pow((k+.5)*h,2)/2);a*=h/Math.sqrt(2*Math.PI);return .5+(z<0?-a:a)};
function Q(p){var a=-5,b=5;for(var k=0;k<40;k++){var m=(a+b)/2;P(m)<p?a=m:b=m}return a}
var Z=S.Z=Q(.95),SE=.3,C=S.C=Z*SE; // 限界 0.49pt
// 場面1：20面サイコロ
var q=S.q=el('g',{},svg);S.die=el('g',{},q);var hx=[],tr=[];
for(i=0;i<6;i++){var a=Math.PI/3*i-Math.PI/2;hx.push([78*Math.cos(a),78*Math.sin(a)])}for(i=0;i<3;i++){a=2*Math.PI/3*i-Math.PI/2;tr.push([46*Math.cos(a),46*Math.sin(a)])}
function pg(p){return 'M'+p.map(function(v){return v[0].toFixed(1)+','+v[1].toFixed(1)}).join('L')+'z'}
el('path',{d:pg(hx),'class':'fd ld','fill-opacity':.16,'stroke-width':3,'stroke-linejoin':'round'},S.die);el('path',{d:pg(tr),'class':'fd ld','fill-opacity':.2,'stroke-width':2.5,'stroke-linejoin':'round'},S.die);
var ln='';[[0,0],[1,0],[5,0],[1,1],[2,1],[3,1],[3,2],[4,2],[5,2]].forEach(function(e){ln+='M'+hx[e[0]].join(',')+'L'+tr[e[1]].join(',')});el('path',{d:ln,'class':'ld','stroke-width':1.8,'stroke-opacity':.7},S.die);
S.no=tx(q,98,128,'','D h');
S.say=el('g',{},q);el('path',{d:'M212,86h132a8,8 0 0 1 8,8v34a8,8 0 0 1 -8,8h-132a8,8 0 0 1 -8,-8v-9l-12,-8l12,-8v-9a8,8 0 0 1 8,-8z',style:'fill:var(--line)'},S.say);tx(S.say,278,118,'「改善した」','h');
S.a1=tx(q,180,228,'1が出る確率 ＝ 1/20 ＝ 5%','b');S.a2=tx(q,180,262,'合格？　失格？','h');
// 場面2：上＝差の推定値の分布、下＝「改善」と言う確率。横軸は共通
var g=S.g=el('g',{},svg),X=S.X=function(v){return 104+126*v};
function bell(d,se,B,h,x0,x1,F){F=F||X;var o='';for(var k=0;k<=70;k++){var v=x0+(x1-x0)*k/70;o+=(k?'L':'M')+F(v).toFixed(1)+','+(B-h*Math.exp(-Math.pow((v-d)/se,2)/2)).toFixed(1)}return o}S.bell=bell;
S.fl=el('path',{'class':'fa','fill-opacity':.45},g);el('path',{d:bell(0,SE,132,84,-.75,1.05),'class':'li',fill:'none','stroke-width':1.8,'stroke-dasharray':'5 4'},g);S.bl=el('path',{'class':'la',fill:'none','stroke-width':3},g);
el('line',{x1:8,x2:352,y1:132,y2:132,'class':'li','stroke-width':1.5},g);el('line',{x1:X(C),x2:X(C),y1:36,y2:138,'class':'li','stroke-width':2.5},g);
tx(g,X(C)+4,27,'0.49ptを超えたら「改善」','b','start');tx(g,8,27,'差の推定値','s','start');
[[0,'0'],[.5,'0.5pt'],[1,'1pt'],[1.5,'1.5pt']].forEach(function(v){tx(g,X(v[0]),153,v[1],'s')});
S.gd=el('line',{y1:158,y2:264,'class':'li','stroke-width':1.2,'stroke-dasharray':'3 4'},g);
el('line',{x1:8,x2:352,y1:264,y2:264,'class':'li','stroke-width':1.5},g);tx(g,8,287,'「改善」と言う確率','s','start');tx(g,352,287,'本当の差 →','s','end');
var Y=S.Y=function(p){return 264-82*p};S.pw=function(d,se){return P(d/(se||SE)-Z)};
S.dl=el('path',{'class':'ld',fill:'none','stroke-width':3.5},g);S.cv=el('path',{'class':'la',fill:'none','stroke-width':3.5},g);S.dd=el('circle',{r:5.5,cy:Y(.05),'class':'fd'},g);S.dt=el('circle',{r:6.5,'class':'fa'},g);
S.nt=tx(g,0,0,'','A h','end');S.nd=tx(g,352,248,'サイコロ 5%','D b','end');
// 場面3：確率を100等分した点。横は0.0625pt 幅で積む
var c=S.c=el('g',{},svg),W=S.W=function(v){return 132+150*v},bn={};S.pt=[];
for(i=0;i<100;i++){var v=SE*Q((i+.5)/100),b=Math.floor((v-C)/.0625),n=bn[b]=(bn[b]||0)+1;S.pt.push([v,C+.0625*(b+.5),n])}
S.pick=[7,29,48,66,88];S.pn=[['D','サイコロ','d',134],['A','検定','a',264]].map(function(r){var o={B:r[3]};
o.g=el('path',{'class':'li',fill:'none','stroke-width':7.6,'stroke-linecap':'round','stroke-opacity':.32},c);o.h=el('path',{'class':'l'+r[2],fill:'none','stroke-width':8.4,'stroke-linecap':'round'},c);
el('line',{x1:8,x2:352,y1:r[3],y2:r[3],'class':'li','stroke-width':1.5},c);tx(c,8,r[3]-88,r[1],r[0]+' h','start');o.t=tx(c,352,r[3]-88,'',r[0]+' h','end');return o});
el('line',{x1:W(C),x2:W(C),y1:184,y2:270,'class':'li','stroke-width':2.5},c);S.wd=tx(c,180,289,'','b');tx(c,352,22,'色つき ＝「改善」と報告した回','s','end');
// 場面4：人数と見逃し
var m=S.m=el('g',{},svg),K=S.K=function(v){return 118+148*v};S.b0=el('path',{'class':'li',fill:'none','stroke-width':1.8,'stroke-dasharray':'5 4'},m);
S.ms=el('path',{style:'fill:var(--sub)','fill-opacity':.6},m);S.ht=el('path',{'class':'fa','fill-opacity':.25},m);S.b1=el('path',{'class':'la',fill:'none','stroke-width':3},m);S.th=el('line',{y1:52,y2:232,'class':'li','stroke-width':2.5},m);
el('line',{x1:8,x2:352,y1:226,y2:226,'class':'li','stroke-width':1.5},m);tx(m,K(0),247,'差 0','s');tx(m,K(.5),247,'差 0.5pt','s');
S.mt=tx(m,352,86,'','h','end');S.mn=tx(m,180,283,'','b');S.ml=tx(m,0,40,'棄却限界','s');
// 場面5
var e=S.e=el('g',{},svg),U=function(v){return 70+185*v},T=function(p){return 246-200*p},sh=H.curve(function(x){return T(S.pw((x-70)/185))},U(-.33),U(1.5),80);
el('path',{d:H.curve(function(x){return T(S.pw((x-70)/185))},U(0),U(1.5),70)+'V'+T(.05)+'H'+U(0)+'z','class':'fa','fill-opacity':.14},e);
el('path',{d:'M8,'+T(0)+'H352M'+U(0)+','+T(0)+'V30','class':'li',fill:'none','stroke-width':1.5},e);el('line',{x1:8,x2:352,y1:T(.05),y2:T(.05),'class':'ld','stroke-width':3.5},e);el('path',{d:sh,'class':'la',fill:'none','stroke-width':4},e);
el('circle',{cx:U(0),cy:T(.05),r:6.5,style:'fill:var(--ink)'},e);tx(e,U(0)-8,T(.05)-14,'5%','h','end');tx(e,U(.93),T(.62),'検定','A h','start');tx(e,U(1.5),T(.05)-10,'サイコロ','D b','end');
[[0,'差 0'],[.5,'0.5pt'],[1,'1pt']].forEach(function(v){tx(e,U(v[0]),266,v[1],'s')});tx(e,352,289,'本当の差 →','s','end');tx(e,U(0)+8,34,'「改善」と言う確率','s','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,i,C=S.C;
// サイコロ：3回振って、最後に1
op(S.q,1-s(t,4.9,5.3));var sp=[[.2,1.0,14],[1.2,2.0,7],[2.2,3.0,1]],an=0,no=20;sp.forEach(function(r){var z=s(t,r[0],r[1]);an+=360*z;if(t>=r[0])no=z>.93?r[2]:2+Math.floor(t*13)*7%19});
S.die.setAttribute('transform','translate(98,120) rotate('+(an%360).toFixed(1)+')');S.no.textContent=no;op(S.say,s(t,3,3.4));op(S.a1,s(t,.8,1.3));op(S.a2,s(t,3.6,4.1));
// 本当の差 0→0.5→1
op(S.g,H.io(t,5.3,5.8,14.2,14.6));var d=.5*s(t,7.6,9.4)+.5*s(t,10.6,12.6),p=S.pw(d);
S.bl.setAttribute('d',S.bell(d,.3,132,84,Math.max(-.75,d-1),Math.min(1.95,d+1)));S.fl.setAttribute('d',S.bell(d,.3,132,84,C,1.95)+'V132H'+X(C)+'z');
S.gd.setAttribute('x1',X(d));S.gd.setAttribute('x2',X(d));S.cv.setAttribute('d',H.curve(function(x){return Y(S.pw((x-104)/126))},X(0),X(d)+.01,40));S.dl.setAttribute('d','M'+X(0)+','+Y(.05)+'H'+(X(d)+.01));
S.dd.setAttribute('cx',X(d));S.dt.setAttribute('cx',X(d));S.dt.setAttribute('cy',Y(p));S.nt.setAttribute('x',X(d)-11);S.nt.setAttribute('y',Y(p)-(t<7.6?10:4)-6*(1-s(d,0,.2)));S.nt.textContent='検定 '+Math.round(100*p)+'%';op(S.nd,s(t,6.6,7.1));
// 点が右へずれる
op(S.c,H.io(t,14.6,15.1,21.7,22.1));var sh=.5*s(t,17.6,20),n=0,A=['',''],B=['',''];
S.pt.forEach(function(q,i){var x=S.W(q[1]+sh).toFixed(1),y=9*q[2]-3.5,m='M'+x+',',hit=q[0]+sh>C;if(hit)n++;
if(S.pick.indexOf(i)<0)A[0]+=m+(134-y)+'h.01';else B[0]+=m+(134-y)+'h.01';if(hit)B[1]+=m+(264-y)+'h.01';else A[1]+=m+(264-y)+'h.01'});
S.pn.forEach(function(o,k){o.g.setAttribute('d',A[k]);o.h.setAttribute('d',B[k]);op(o.h,s(t,15.6,16.2));o.t.textContent=(k?n:5)+'回';op(o.t,s(t,16,16.5))});
S.wd.textContent=sh<.001?'本当の差 0pt':'本当の差 '+sh.toFixed(1)+'pt';
// 人数 1→4倍：標準誤差 0.3→0.15
op(S.m,H.io(t,22.1,22.6,29.2,29.6));var f=1+3*s(t,25.2,27.4),se=.3/Math.sqrt(f),c=S.Z*se,h=80*Math.sqrt(f),K=S.K,x0=Math.max(-.72,.5-3.6*se),x1=Math.min(1.55,.5+3.6*se);
S.b0.setAttribute('d',S.bell(0,se,226,h,Math.max(-.72,-3.6*se),3.6*se,K));S.b1.setAttribute('d',S.bell(.5,se,226,h,x0,x1,K));
S.ms.setAttribute('d',S.bell(.5,se,226,h,Math.min(x0,c),c,K)+'V226H'+K(x0)+'z');S.ht.setAttribute('d',S.bell(.5,se,226,h,c,x1,K)+'V226H'+K(c)+'z');
S.th.setAttribute('x1',K(c));S.th.setAttribute('x2',K(c));S.ml.setAttribute('x',K(c));S.mt.textContent='見逃し '+Math.round(100*(1-S.pw(.5,se)))+'%';S.mn.textContent='各群 '+(2*f).toFixed(f>1.001&&f<3.999?1:0)+'万人';
op(S.e,s(t,29.6,30.2))}});
/* aria: 約33秒のアニメーション。施策1000本のp値を積み上げると、差のない900本は平らに、効く100本は0の近くに集まる。p値を0.001から0.049へ動かすと、同じp値の施策のうち本当は差がないものの割合が8%から76%へ増える。p値0.049は、差がない確率が4.9%という意味ではない。 */
Teaser.start({day:117,bounds:[0,5,13,21.5,28.5,33],gate:4.6,
captions:[
'A/Bテストの結果は p=0.049。「<span class="A">本当は差がない</span>確率は4.9%」と報告してよい？',
'施策1000本を検定する。<span class="A">差がない900本</span>の p値は<b>平ら</b>に、<span class="D">効く100本</span>は<b>0の近く</b>に積もる。',
'同じ p値の施策を100本集めると、p が0.05に近いほど<span class="A">差がない</span>ものが増え、0.049では<b>76本</b>。',
'p=0.049 の出やすさは、<span class="D">効く施策</span>でも2.8倍だけ。もともと9倍ある<span class="A">差がない施策</span>のほうが多く残る。',
'p値は<span class="A">差がない世界</span>での順位。<b>条件の向きを逆に読むと</b>、4.9%と約76%を取り違える。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 標準正規の分布関数の表と逆関数。効く施策は δ=z0.05+z0.20
var h=.01,T=[[-6,0]],F=0,f=function(z){return Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)};for(i=1;i<=1200;i++){var z=-6+h*i;F+=h*(f(z)+f(z-h))/2;T.push([z,F])}
function P(z){var k=Math.max(0,Math.min(1199,Math.floor((z+6)/h)));return T[k][1]+(T[k+1][1]-T[k][1])*Math.min(1,(z-T[k][0])/h)}
function Q(p){var a=0,b=1200;while(b-a>1){var m=(a+b)>>1;T[m][1]<p?a=m:b=m}return T[a][0]+h*(p-T[a][1])/(T[b][1]-T[a][1])}
var D=S.D=Q(.95)+Q(.8);S.lr=function(p){return Math.exp(D*Q(1-p)-D*D/2)};S.no=function(p){return .9/(.9+.1*S.lr(p))};
// 場面1
var q=S.q=el('g',{},svg);el('rect',{x:70,y:22,width:220,height:84,rx:12,style:'fill:var(--line)','fill-opacity':.6},q);tx(q,180,48,'A/Bテストの結果','s');S.big=tx(q,180,86,'p = 0.049','h');
tx(q,14,146,'本当は差がない確率は？','b','start');S.op=[['4.9%？',.049],['半分くらい？',.5],['もっと高い？',null]].map(function(r,k){var g=el('g',{},q),y=172+42*k;tx(g,14,y+14,r[0],'','start');
el('rect',{x:120,y:y,width:226,height:18,rx:4,style:'fill:var(--line)'},g);if(r[1])el('rect',{x:120,y:y,width:226*r[1],height:18,rx:4,'class':'fa'},g);else tx(g,233,y+15,'？','b');return g});
// 場面2：1000本が降って積もる。p値は各分布を等分した代表値（0.05刻みで20本の棒）
var g=S.g=el('g',{},svg),X=S.X=function(p){return 20+320*p},all=[],r=H.rng(4),i;
for(i=0;i<900;i++)all.push([(i+.5)/900,0,r()]);for(i=0;i<100;i++)all.push([1-P(D+Q((i+.5)/100)),1,r()]);all.sort(function(a,b){return a[2]-b[2]});S.all=all;S.fb=[];for(i=0;i<20;i++)S.fb.push(0);all.forEach(function(o){if(o[1])S.fb[Math.min(19,Math.floor(o[0]*20))]++});
S.u=1.75;S.ba=el('path',{'class':'fa','fill-opacity':.7},g);S.bd=el('path',{'class':'fd','fill-opacity':.7},g);
S.fa=el('path',{'class':'la',fill:'none','stroke-width':4.4,'stroke-linecap':'round'},g);S.fd=el('path',{'class':'ld',fill:'none','stroke-width':5.6,'stroke-linecap':'round'},g);
el('line',{x1:14,x2:346,y1:264,y2:264,'class':'li','stroke-width':1.5},g);[0,.5,1].forEach(function(v){tx(g,X(v),283,''+v,'s')});tx(g,X(.75),283,'p値','s');
S.ct=tx(g,346,28,'','b','end');S.l1=tx(g,56,80,'効く 100本','D b','start');S.l2=tx(g,56,101,'うち80本がこの棒','s','start');S.l3=tx(g,X(.55),166,'差がない 900本','A b');S.l4=tx(g,346,48,'効く施策の検出力は80%','s','end');
// 場面3：その p値の施策100本の内訳
var c=S.c=el('g',{},svg);S.ga=el('path',{'class':'la',fill:'none','stroke-width':11,'stroke-linecap':'round'},c);S.gd=el('path',{'class':'ld',fill:'none','stroke-width':11,'stroke-linecap':'round'},c);
S.pt=tx(c,202,50,'','h','start');tx(c,202,88,'差がない','A b','start');S.pa=el('text',{x:202,y:124,'class':'A h','text-anchor':'start',style:'font-size:32px'},c);tx(c,202,156,'効く','D b','start');S.pd=tx(c,248,157,'','D h','start');
var U=S.U=function(p){return 40+5800*p},V=S.V=function(s){return 268-70*s};
el('path',{d:'M'+U(0)+',268H346','class':'li',fill:'none','stroke-width':1.5},c);S.cv=el('path',{'class':'la',fill:'none','stroke-width':3.5},c);S.cf=el('path',{'class':'fa','fill-opacity':.18},c);S.dt=el('circle',{r:6.5,'class':'fa'},c);
[0,.01,.02,.03,.04,.05].forEach(function(v){tx(c,U(v),286,''+v,'s')});tx(c,14,194,'差がない割合（横は p値）','s','start');
// 場面4：9対1 × 1対2.8
var m=S.m=el('g',{},svg);S.k=25;tx(m,14,28,'施策の数','b','start');tx(m,14,162,'× p=0.049 の出やすさ','b','start');
[['fa','A','差がない','900本',9,1],['fd','D','効く','100本',1,S.lr(.049)]].forEach(function(a,k){var y=42+44*k;
el('rect',{x:14,y:y,width:S.k*a[4],height:24,rx:3,'class':a[0],'fill-opacity':.7},m);tx(m,20+S.k*a[4],y+18,a[2]+' '+a[3],a[1]+' b','start');
var o={r:el('rect',{x:14,y:y+134,height:24,rx:3,'class':a[0],'fill-opacity':.7},m),t:tx(m,0,y+152,'',a[1]+' b','start'),n:a[4],l:a[5]};S['w'+k]=o});
S.eq=tx(m,180,284,'9 ÷ (9 ＋ 2.8) ＝ 約76%','A h');
// 場面5
var e=S.e=el('g',{},svg);[[14,'fa la','差がない','世界','A'],[236,'fd ld','p = 0.049','の結果','b']].forEach(function(a,k){el('rect',{x:a[0],y:104,width:110,height:76,rx:12,'class':k?'li':a[1],style:k?'fill:var(--line)':'','fill-opacity':k?.5:.18,'stroke-width':2},e);
tx(e,a[0]+55,138,a[2],k?'b':'A b');tx(e,a[0]+55,160,a[3],k?'b':'A b')});
S.a1=H.arrow(e,'i');S.a2=H.arrow(e,'a');S.a1.g.lastChild.setAttribute('style','fill:var(--sub)');
S.t1=el('g',{},e);tx(S.t1,180,42,'0.049以下になる確率','s');tx(S.t1,180,70,'4.9%','h');S.t2=el('g',{},e);tx(S.t2,180,232,'約76%','A h');tx(S.t2,180,254,'本当は差がない確率','s');tx(e,180,286,'施策の10%が効き、検出力80%のとき','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,i,j;
op(S.q,1-s(t,4.9,5.3));S.op.forEach(function(g,k){op(g,s(t,1.3+.7*k,1.8+.7*k))});
// 降る：1本ごとに到着時刻が決まっている
op(S.g,H.io(t,5.3,5.8,12.7,13.1));var A=[],B=[],fa='',fd='',n=0;for(i=0;i<20;i++){A.push(0);B.push(0)}
if(t>4.9&&t<13.3)S.all.forEach(function(o,k){var a=5.7+4.2*k/1000,z=(t-a)/.7,b=Math.min(19,Math.floor(o[0]*20));if(z>=1){n++;(o[1]?B:A)[b]++}
else if(z>0){var m='M'+(X(.05*b)+3+10*((k*7%10)/9)).toFixed(1)+','+(56+(204-S.u*k/1000*(45+(o[1]?S.fb[b]:0)))*z*z).toFixed(1)+'h.01';if(o[1])fd+=m;else fa+=m}});
var da='',dd='';for(i=0;i<20;i++){var x=(X(.05*i)+1).toFixed(1),u=S.u,y=264-u*A[i];if(A[i])da+='M'+x+',264V'+y+'h14V264z';if(B[i])dd+='M'+x+','+y+'v'+(-u*B[i])+'h14V'+y+'z'}
S.ba.setAttribute('d',da||'M0,0');S.bd.setAttribute('d',dd||'M0,0');S.fa.setAttribute('d',fa||'M-9,-9');S.fd.setAttribute('d',fd||'M-9,-9');S.ct.textContent='施策 '+n+'本';
j=s(t,10.6,11.1);[S.l1,S.l2,S.l3,S.l4].forEach(function(e){op(e,j)});
// p値のつまみ 0.001→0.049
op(S.c,H.io(t,13.1,13.6,21.2,21.6));var p=.001+.048*s(t,14.8,19.4),w=S.no(p),N=Math.round(100*w),a='',d='';
for(i=0;i<100;i++){var m='M'+(26+16.2*(i%10)).toFixed(1)+','+(23+16.2*Math.floor(i/10)).toFixed(1)+'h.01';if(i<100-N)d+=m;else a+=m}
S.ga.setAttribute('d',a||'M-9,-9');S.gd.setAttribute('d',d||'M-9,-9');S.pt.textContent='p = '+p.toFixed(3);S.pa.textContent=N+'%';S.pd.textContent=(100-N)+'%';
var L=H.curve(function(x){return S.V(S.no((x-40)/5800))},S.U(.0004),S.U(p),60);S.cv.setAttribute('d',L);S.cf.setAttribute('d',L+'V268H'+S.U(.0004)+'z');S.dt.setAttribute('cx',S.U(p));S.dt.setAttribute('cy',S.V(w));
// 9対1 に 1対2.8 を掛ける
op(S.m,H.io(t,21.6,22.1,28.2,28.6));var z=s(t,23.6,25.2);[S.w0,S.w1].forEach(function(o,k){var l=1+(o.l-1)*z,v=o.n*l*s(t,22.6,23.3);o.r.setAttribute('width',(S.k*v).toFixed(1));o.t.setAttribute('x',(20+S.k*v).toFixed(1));o.t.textContent=k?'1 × '+l.toFixed(1)+' ＝ '+l.toFixed(1):'9 × 1 ＝ 9';op(o.t,s(t,23,23.5))});op(S.eq,s(t,25.4,25.9));
// 向きの違う2つの矢印
op(S.e,s(t,28.6,29.1));S.a1.set(72,92,72+214*s(t,29.1,29.8),92);S.a2.set(290,194,290-214*s(t,30,30.7),194);op(S.a1.g,s(t,29,29.2));op(S.a2.g,s(t,29.9,30.1));op(S.t1,s(t,29.5,30));op(S.t2,s(t,30.4,30.9))}});
/* aria: 約33秒のアニメーション。人100人とボット100体が行動パターンAからEに分かれて並ぶ。AとBを弾いてもCを弾いても人は5人だが、つかまるボットは7体と40体。弾いた人1人につきボットが何体つくかという比が、Cだけ8と大きい。 */
Teaser.start({day:118,bounds:[0,5.6,14.6,21.8,29,33.5],gate:5.2,
captions:[
'ボットを弾きたい。まちがえてよい<span class="A">人</span>は100人中5人。珍しいAとBを弾く？ それともC？',
'巻きぞえの<span class="A">人</span>はどちらも5人。でも、つかまる<span class="D">ボット</span>は<b>7体と40体</b>。',
'<span class="A">人</span>を1人まちがえるごとに、<span class="D">ボット</span>が何体つかまるか。<b>この比</b>は、Cの8が一番大きい。',
'遠い外れ値ほど怪しい、とは限らない。裾の重いこの例では、遠くへ行くほど<b>比は1に近づく</b>。',
'いちばん強い検定は、<span class="A">人</span>での珍しさではなく、<b>比の大きい所</b>を選ぶ。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,W=7.6,cx=[92,150,208,266,324],nm='ABCDE';
var N=[[2,3,5,30,60],[1,6,40,23,30]];
var g=S.g=el('g',{},svg);
S.hl=el('rect',{y:12,height:222,rx:6,fill:'var(--mk)'},g);
S.p=el('g',{},g);tx(S.p,6,104,'人','A b','start');tx(S.p,6,120,'100人','s','start');
S.pb=el('g',{},S.p);tx(S.pb,6,200,'ボット','D b','start');tx(S.pb,6,216,'100体','s','start');
cx.forEach(function(x,j){tx(S.p,x,228,nm[j],'b')});
[116,212].forEach(function(y){el('line',{x1:64,x2:352,y1:y,y2:y,'class':'li','stroke-width':1},S.p)});
S.qq=el('g',{},g);tx(S.qq,208,176,'ボットの行動は？','b');
// 弾いた結果の2行
S.tr=[[252,'AとB'],[282,'C']].map(function(r){var q=el('g',{},g);tx(q,6,r[0]+5,r[1],'b','start');return{g:q,n:tx(q,350,r[0]+8,'','D h','end')}});
S.nq=el('g',{},g);tx(S.nq,112,257,'人5人','A b','middle');tx(S.nq,112,287,'人5人','A b','middle');
// 点。p：パターン別の並び、q：弾いた行、z：1人ごとに積んだ並び
S.d=[];var big=[[44,68],[112,136,160],[214,238,262,286,310]],off=[0,2,0],offb=[0,1,0];
N.forEach(function(c,h){c.forEach(function(n,j){for(var i=0;i<n;i++){var m=Math.min(5,n),o={h:h,j:j,i:i,n:n};
 o.p=[cx[j]+(i%5-(m-1)/2)*W,(h?206:110)-W*Math.floor(i/5)];
 if(j<3){var y=j<2?252:282,k=i+(h?offb[j]:off[j]);
  o.q=h?[122+W*(k%20),y+(j<2?0:(k<20?-3.8:3.8))]:[62+W*k,y];
  var b=big[j],w=b.length;o.z=h?[n<w?(b[0]+b[w-1])/2:b[i%w],234-24*(1+Math.floor(i/w))]:[b[i],234];}
 o.e=el('circle',{'class':h?'fd':'fa',r:3},g);S.d.push(o)}})});
// 比の表示
S.r=el('g',{},svg);[[56,192,'0.5体','D b'],[136,166,'2体','D b'],[262,26,'1人につき8体','D h']].forEach(function(r){tx(S.r,r[0],r[1],r[2],r[3])});
S.r2=el('g',{},svg);tx(S.r2,56,264,'A','b');tx(S.r2,136,264,'B','b');tx(S.r2,262,264,'C','b');tx(S.r2,180,288,'数字は、弾いた人1人につきボット何体か','s');
S.z=el('g',{},svg);tx(S.z,108,264,'珍しさで選ぶ','b');tx(S.z,108,289,'7体','D h');tx(S.z,262,264,'比で選ぶ','b');tx(S.z,262,289,'40体','D h');
// 場面4：コーシー分布
var c=S.c=el('g',{},svg),X=S.X=function(x){return 34+(x+3)*24},f=function(x){return 1/Math.PI/(1+x*x)},R=S.R=function(x){return(1+x*x)/(1+(x-1)*(x-1))};
var U=S.U=function(r){return 266-36*r},ix=function(p){return(p-34)/24-3};
[['a',0],['d',1]].forEach(function(k){el('path',{d:H.curve(function(p){return 122-290*f(ix(p)-k[1])},34,346,150),fill:'none','class':'l'+k[0],'stroke-width':2.5},c)});
el('line',{x1:34,x2:350,y1:122,y2:122,'class':'li','stroke-width':1},c);
tx(c,90,34,'人','A b','end');tx(c,146,34,'ボット','D b','start');
tx(c,6,152,'比（ボット÷人）','b','start');
el('line',{x1:34,x2:350,y1:U(1),y2:U(1),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);tx(c,28,U(1)+4,'1倍','s','end');
el('line',{x1:34,x2:350,y1:266,y2:266,'class':'li','stroke-width':1},c);
S.rc=el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':3},c);
S.f=f;S.v=el('line',{y2:266,'class':'li','stroke-width':1.5,'stroke-dasharray':'3 4'},c);S.o=el('circle',{r:6,style:'fill:var(--ink)'},c);
S.xn=tx(c,350,60,'','s','end');S.rn=tx(c,350,84,'','h','end');
[0,2,4,6,8,10].forEach(function(v){tx(c,X(v),280,''+v,'s')});
S.far=tx(c,338,U(1)+24,'スコア1000でも 1.002倍','b','end');tx(c,194,297,'裾の重いコーシー分布の例（中心は 人0、ボット1）','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
var big=s(t,15.2,16.4),pan=1-s(t,14.6,15.1),s4=io(t,22.1,22.7,28.6,29.1),s5=s(t,29.2,29.9);
op(S.p,pan);op(S.pb,s(t,5.7,6.2));op(S.qq,s(t,2.6,3.1)*(1-s(t,5.6,5.9)));op(S.nq,s(t,3.4,3.9)*(1-s(t,5.6,6)));
// 弾く列の目印
var m=t<5.6?s(t,2.6,3.1):s(t,9.2,9.8);S.hl.setAttribute('x',66+118*m);S.hl.setAttribute('width',110-62*m);
op(S.hl,.6*(t<5.6?io(t,1.3,1.7,5.6,5.9):io(t,6.5,6.9,12.4,12.9)));
var cnt=[0,0];
S.d.forEach(function(o){var a=o.j<2?7.1+.1*(o.i+o.j*2):9.9+.045*o.i,b=o.q?s(t,a,a+.8):0,x=o.p[0],y=o.p[1],r=3,v=o.h?s(t,5.9+.12*o.j,6.3+.12*o.j):s(t,.1+.15*o.j,.5+.15*o.j);
 if(o.q){if(o.h&&b>.95)cnt[o.j<2?0:1]++;x+=(o.q[0]-x)*b;y+=(o.q[1]-y)*b;
  var c=o.h?s(t,16.2+.05*o.i,17+.05*o.i):big;x+=(o.z[0]-x)*c;y+=(o.z[1]-y)*c;r+=6.4*c;v*=1-s(t,21.8,22.2)+s5}
 else v*=pan*(t>6.5?1-.55*s(t,7,8):1);
 o.e.setAttribute('cx',x.toFixed(1));o.e.setAttribute('cy',y.toFixed(1));o.e.setAttribute('r',r.toFixed(2));op(o.e,v)});
S.tr.forEach(function(r,i){r.n.textContent=(cnt[i]||'？')+'体';op(r.g,s(t,3.2+.0*i,3.8)*pan)});
op(S.r,s(t,19,19.7)*(1-s(t,21.8,22.2))+s5);op(S.r2,s(t,18.8,19.4)*(1-s(t,21.8,22.2)));op(S.z,s(t,30,30.7));
// 場面4
op(S.c,s4);var x=.5+1.118*s(t,23,24.4)+8.382*s(t,25,27),y=S.R(x),p=S.X(x);
S.rc.setAttribute('d',H.curve(function(q){return S.U(S.R((q-34)/24-3))},34,p,Math.max(2,Math.round((p-34)/2.5))));
S.v.setAttribute('y1',116-290*Math.max(S.f(x),S.f(x-1)));S.v.setAttribute('x1',p);S.v.setAttribute('x2',p);S.o.setAttribute('cx',p);S.o.setAttribute('cy',S.U(y));
S.xn.textContent='スコア '+x.toFixed(1);S.rn.textContent=y.toFixed(2)+'倍';op(S.far,s(t,27,27.6))}});
/* aria: 約33秒のアニメーション。平均2件のポアソン分布の棒を、件数の多い方から5%の予算の枠へ移していく。6件以上では1.7%しか埋まらず、5件を全部入れると5.3%であふれる。5件の93%だけを入れるとちょうど5%になる。 */
Teaser.start({day:119,bounds:[0,5.8,14.4,21.6,28.8,33.4],gate:5.4,
captions:[
'<span class="A">ふだん</span>は1日平均2件の障害が、今日は<span class="D">5件</span>。誤報をちょうど5%にする線はどこに引く？',
'多い方から予算に詰める。<span class="D">5件</span>を全部入れるとあふれるので、<b>くじで93%だけ</b>入れる。',
'<span class="D">5件</span>のくじは、<span class="A">ふだん</span>の誤報を少し使い、<span class="B">悪化</span>の検出力を大きく増やす。',
'実務でくじは引かない。日数を増やせば<b>1段が薄くなり</b>、くじなしでも予算をほぼ使い切れる。',
'6件以上は必ず棄却、<span class="D">5件はくじ</span>。誤報が<b>ちょうど5%</b>で、いちばん強い検定になる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,P=S.P=function(k,m){var v=Math.exp(-m);for(var i=1;i<=k;i++)v*=m/i;return v},T=S.T=function(c,m){var v=1;for(var i=0;i<c;i++)v-=P(i,m);return v};
var G=S.G=(.05-T(6,2))/P(5,2),k;
function box(p,x,y,w,h,c,o){return el('rect',{x:x,y:y,width:w,height:Math.max(0,h),'class':c||'','fill-opacity':o||1,style:c?'':'fill:var(--line)'},p)}
function base(p,y,a,b){el('line',{x1:a,x2:b,y1:y,y2:y,'class':'li','stroke-width':1.2},p)}
// 場面1
var q=S.q=el('g',{},svg);S.qb=[];
for(k=0;k<9;k++){var x=30+37*k;box(q,x-14,214-470*P(k,2),28,470*P(k,2));S.qb.push(box(q,x-14,214-470*P(k,2),28,470*P(k,2),'fa'));tx(q,x,231,''+k,k==5?'D b':'s')}
base(q,214,10,346);tx(q,180,252,'1日の障害件数（ふだんは平均2件）','s');
S.ar=H.arrow(q,'d');S.ar.set(215,150,215,190);tx(q,215,142,'今日','D b');
S.th=el('line',{y1:112,y2:214,style:'stroke:var(--ink)','stroke-width':2,'stroke-dasharray':'5 4'},q);
S.qn=tx(q,350,44,'','A h','end');S.qs=tx(q,350,68,'','b','end');
S.qq=tx(q,180,282,'5.3% か 1.7%。その間は作れない？','b');
// 場面2：同じ幅の棒を、そのままの大きさで枠へ移す（1% = 36px）
var g=S.g=el('g',{},svg),U=S.U=3600,B=250,xs={5:148,6:200,7:252,8:304};
S.pr={5:P(5,2),6:P(6,2),7:P(7,2),8:T(8,2)};S.bl={};S.y1={};
[5,6,7,8].forEach(function(k){var h=U*S.pr[k];el('rect',{x:xs[k],y:B-h,width:42,height:h,fill:'none','class':'li','stroke-width':1,'stroke-dasharray':'3 3'},g);tx(g,xs[k]+21,268,k==8?'8件〜':k+'件',k==5?'D b':'')});
base(g,B,140,352);var y=B;
[8,7,6].forEach(function(k){var h=U*S.pr[k];y-=h;S.y1[k]=y;S.bl[k]=box(g,0,0,42,h,'fa')});
var h5=U*S.pr[5];S.m5=box(g,0,0,42,h5*G,'fd');S.s5=box(g,0,0,42,h5*(1-G),'fd');S.y5=[y-h5*G,y-h5];S.o5=[B-h5*G,B-h5];S.xs=xs;S.B=B;
el('path',{d:'M50,70V250H96V70',fill:'none',style:'stroke:var(--ink)','stroke-width':2.5},g);
el('line',{x1:42,x2:104,y1:70,y2:70,style:'stroke:var(--ink)','stroke-width':2,'stroke-dasharray':'5 3'},g);
tx(g,38,75,'5%','b','end');tx(g,73,272,'誤報の予算','b');
S.gn=tx(g,350,46,'','h','end');S.g1=tx(g,350,70,'まだ余っている','b','end');S.g2=tx(g,350,70,'予算をはみ出した','b','end');S.g3=tx(g,350,70,'5件は93%だけ棄却','D b','end');
// 場面3：2つの分布で同じ「5件」を棄却に加える
var c=S.c=el('g',{},svg);S.f=[];
[[2,116,'a','A','ふだん（平均2件）'],[5,248,'b','B','悪化後（平均5件）']].forEach(function(r){
 for(var k=0;k<12;k++){var h=350*P(k,r[0]),x=24+28*k-11;box(c,x,r[1]-h,22,h,k>5?'f'+r[2]:'');if(k==5)S.f.push([box(c,x,r[1]-h,22,h,'fd'),r[1],h]);tx(c,x+11,r[1]+15,''+k,k==5?'D b':'s')}
 base(c,r[1],8,350);tx(c,350,r[1]-88,r[4],r[3]+' b','end')});
S.cn=[tx(c,350,56,'','A h','end'),tx(c,350,186,'','B h','end')];S.cg=tx(c,180,288,'','D b');
// 場面4
var w=S.w=el('g',{},svg);S.ly=[];
[[2,6,44,'1日だけ','6件以上'],[14,21,214,'7日の合計','21件以上']].forEach(function(r){var y=B,L=[],k;for(k=r[1]+9;k>=r[1];k--){var h=U*(k==r[1]+9?T(k,r[0]):P(k,r[0]));y-=h;L.push({y:y,e:el('rect',{x:r[2],y:y,width:64,height:h,'class':'fa',style:'stroke:var(--bg)','stroke-width':h>3?1.2:0},w)})}
 S.ly.push(L);el('path',{d:'M'+r[2]+',70V250h64V70',fill:'none',style:'stroke:var(--ink)','stroke-width':2.5},w);tx(w,r[2]+32,270,r[3],'b');tx(w,r[2]+32,288,r[4]+'で棄却','s');
 S['w'+r[0]]=tx(w,r[2]+72,170,(100*T(r[1],r[0])).toFixed(1)+'%','A h','start');S['v'+r[0]]=tx(w,r[2]+72,r[0]==2?120:92,'余り'+(5-100*T(r[1],r[0])).toFixed(1)+'%','b','start')});
el('line',{x1:30,x2:350,y1:70,y2:70,style:'stroke:var(--ink)','stroke-width':2,'stroke-dasharray':'5 3'},w);tx(w,30,60,'予算 5%','b','start');tx(w,350,34,'ふだんは1日平均2件、1段＝1件ぶんの確率','s','end');
// まとめ
var e=S.e=el('g',{},svg);S.eb=[];tx(e,6,24,'棄却する確率','b','start');
for(k=2;k<9;k++){x=6+50*(k-2);el('rect',{x:x+3,y:62,width:42,height:130,fill:'none','class':'li','stroke-width':1.2,'stroke-dasharray':'3 3'},e);var v=k>5?1:k==5?G:0;S.eb.push([box(e,x+3,192-130*v,42,130*v,k==5?'fd':'fa'),130*v]);tx(e,x+24,210,k==2?'〜2件':k==8?'8件〜':k+'件',k==5?'D b':'')}
S.e9=tx(e,177,54,'93%','D h');tx(e,277,50,'必ず棄却','A b');tx(e,77,50,'棄却しない','b');
S.et=el('g',{},e);tx(S.et,180,248,'誤報 ちょうど5.0%','h');tx(S.et,180,278,'検出力 38% → 55%（平均5件に悪化のとき）','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,k;
op(S.q,1-s(t,5.8,6.3));var m=s(t,2.7,3.1);S.qb.forEach(function(e,k){op(e,k<5?0:k==5?s(t,1.1,1.5)*(1-m):s(t,1.1,1.5))});
S.th.setAttribute('x1',196.5+37*m);S.th.setAttribute('x2',196.5+37*m);op(S.th,s(t,1.1,1.5));op(S.ar.g,s(t,.3,.8));
S.qn.textContent=m<.5?'5件以上 5.3%':'6件以上 1.7%';S.qs.textContent=m<.5?'5%を超える':'5%を使い残す';var qv=s(t,1.2,1.6)*Math.min(1,Math.abs(2*m-1)+.0);op(S.qn,qv);op(S.qs,qv);op(S.qq,s(t,4,4.5));
// 場面2
op(S.g,io(t,6.2,6.8,14,14.5));var sum=0;
[[8,7],[7,7.4],[6,7.8]].forEach(function(r){var k=r[0],v=s(t,r[1],r[1]+.9),h=S.U*S.pr[k];S.bl[k].setAttribute('x',S.xs[k]+(52-S.xs[k])*v);S.bl[k].setAttribute('y',S.B-h+(S.y1[k]-S.B+h)*v);sum+=S.pr[k]*v});
var a=s(t,9.5,10.6),b=s(t,11.7,12.6);S.m5.setAttribute('x',148-96*a);S.m5.setAttribute('y',S.o5[0]+(S.y5[0]-S.o5[0])*a);
S.s5.setAttribute('x',148-96*(a-b));S.s5.setAttribute('y',S.o5[1]+(S.y5[1]-S.o5[1])*(a-b));S.s5.setAttribute('fill-opacity',1-.45*b);
sum+=S.pr[5]*(S.G*a+(1-S.G)*(a-b));S.gn.textContent='誤報 '+(100*sum).toFixed(1)+'%';
op(S.g1,io(t,8.6,9,9.5,9.8));op(S.g2,io(t,10.6,10.9,11.6,11.9));op(S.g3,s(t,12.5,12.9));
// 場面3
op(S.c,io(t,14.5,15.1,21.2,21.7));var g=S.G*s(t,16.2,18.8);S.f.forEach(function(r){r[0].setAttribute('height',r[2]*g);r[0].setAttribute('y',r[1]-r[2]*g)});
S.cn[0].textContent='誤報 '+(100*(S.T(6,2)+g*S.P(5,2))).toFixed(1)+'%';S.cn[1].textContent='検出力 '+(100*(S.T(6,5)+g*S.P(5,5))).toFixed(0)+'%';S.cg.textContent='5件のとき棄却する確率 '+(100*g).toFixed(0)+'%';
// 場面4
op(S.w,io(t,21.7,22.3,28.4,28.9));S.ly.forEach(function(L,i){L.forEach(function(o,k){var a=22.4+1.9*i+.2*k,v=s(t,a,a+.6);o.e.setAttribute('y',o.y-(o.y-40)*(1-v)*.6);op(o.e,v)})});
[[2,24.4],[14,26.4]].forEach(function(r){op(S['w'+r[0]],s(t,r[1],r[1]+.4));op(S['v'+r[0]],s(t,r[1]+.3,r[1]+.7))});
// まとめ
op(S.e,s(t,28.9,29.5));S.eb.forEach(function(r,k){var v=k==3?s(t,30.2,31.2):s(t,29.4,30.1);r[0].setAttribute('height',r[1]*v);r[0].setAttribute('y',192-r[1]*v)});op(S.e9,s(t,30.8,31.3));op(S.et,s(t,31.2,31.8))}});
/* aria: 約33秒のアニメーション。注文タイプごとの線は、横が誤って止める正常な注文、縦がつかまる不正。線をつなぐ順番を不正の多い順から傾きの急な順に並べ替えると、予算10%の所の検出率が20%から55%に上がる。 */
Teaser.start({day:120,bounds:[0,5.8,14.8,21.6,29,33.4],gate:5.4,
captions:[
'<span class="A">正常な注文</span>を誤って止めてよいのは10%まで。<span class="D">不正</span>がいちばん多いCから止める？',
'線を<b>傾きが急な順</b>につなぎ直すと、同じ<span class="A">予算10%</span>でつかまる<span class="D">不正</span>は20%から55%へ。',
'<span class="A">予算</span>を広げるほど、残るのは傾きの緩い線だけ。<b>傾き</b>が、予算1%で買える<span class="D">検出率</span>になる。',
'線が斜めの点線より下にもぐるのは、<b>並べる順番のまちがい</b>。比の順に直せば検出率が上がる。',
'誤検知の<span class="A">予算</span>は、<span class="D">不正</span>の多い順ではなく、<b>傾きが急な順</b>に使う。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,a=S.a=[4,6,16,24,50],b=S.b=[25,30,32,8,5],nm='ABCDE';
// 場面1：タイプごとの「横＝予算、縦＝不正」
var q=S.q=el('g',{},svg),x0=[12,46,84,146,228];S.tri=[];
tx(q,350,24,'横：誤って止める正常な注文','A b','end');tx(q,350,46,'縦：つかまる不正','D b','end');
a.forEach(function(v,j){var g=el('g',{},q),x=x0[j],w=2.4*v,h=4*b[j],y=200;S.tri.push(g);
 el('path',{d:'M'+x+','+y+'h'+w+'v'+-h+'z','class':'fd','fill-opacity':.18},g);
 el('line',{x1:x+w,x2:x+w,y1:y,y2:y-h,'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 3'},g);el('line',{x1:x,x2:x+w,y1:y,y2:y-h,'class':'ld','stroke-width':4.5,'stroke-linecap':'round'},g);el('line',{x1:x,x2:x+w,y1:y,y2:y,'class':'la','stroke-width':4},g);
 tx(g,j==4?350:x+w,y-h-7,b[j]+'%','D b',j==4?'end':'middle');tx(g,x+w/2,y+18,v+'%','A');tx(g,x+w/2,y+38,nm[j],'b')});
S.cm=tx(q,122,42,'最多','b');
S.bg=el('g',{},q);el('rect',{x:98,y:262,width:24,height:12,'class':'fa'},S.bg);tx(S.bg,90,273,'予算 10%','A b','end');tx(S.bg,134,273,'横の合計がここまで','','start');
// 場面2・3・5：つないだ矢印
var X=S.X=function(v){return 40+9.1*v},Y=S.Y=function(v){return 248-2.35*v};
var g=S.g=el('g',{},svg);
S.bz=el('rect',{x:X(0),y:26,width:91,height:222,'class':'fa','fill-opacity':.13},g);
el('path',{d:'M40,26V248H350',fill:'none','class':'li','stroke-width':1.2},g);
[0,10,20,30].forEach(function(v){tx(g,X(v),265,v+'%','s')});tx(g,350,287,'誤って止める正常な注文','A b','end');tx(g,6,18,'検出率','D b','start');
S.gh=el('path',{d:'M40,248L'+X(16)+','+Y(32)+'L'+X(22)+','+Y(62)+'L'+X(26)+','+Y(87),fill:'none','class':'li','stroke-width':2,'stroke-dasharray':'5 4'},g);
var d=el('defs',{},g),cp=el('clipPath',{id:'tz120c'},d);S.cr=el('rect',{x:0,y:0,width:131,height:300},cp);
S.far=el('g',{opacity:.35},g);S.near=el('g',{'clip-path':'url(#tz120c)'},g);
S.sg=[0,1,2,3].map(function(j){return[S.far,S.near].map(function(p){return el('line',{'class':'ld','stroke-width':5,'stroke-linecap':'round'},p)})});
S.lb=[0,1,2,3].map(function(j){return tx(g,0,0,nm[j],'b')});
S.vl=el('line',{y1:26,y2:248,'class':'la','stroke-width':2,'stroke-dasharray':'5 4'},g);
S.hl=el('line',{x1:40,'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 4'},g);S.dt=el('circle',{r:7,style:'fill:var(--ink)'},g);
S.n=tx(g,350,184,'','D h','end');S.ns=tx(g,350,208,'','b','end');
S.k=el('g',{},g);S.kn=tx(S.k,350,184,'','D h','end');S.ks=tx(S.k,350,160,'この先、予算1%あたり','b','end');S.kb=tx(S.k,350,208,'','','end');
S.e=el('g',{},g);tx(S.e,84,56,'急な順','b');tx(S.e,84,82,'55%','D h');el('circle',{cx:X(10),cy:Y(20),r:5,style:'fill:var(--sub)'},S.e);tx(S.e,262,214,'不正の多い順 20%','s');
// 並び順ごとの矢印の始点
S.st=[[2,1,0],[1,2,0],[1,0,2],[0,1,2]].map(function(o){var p=[0,0],r=[];o.forEach(function(j){r[j]=p.slice();p=[p[0]+a[j],p[1]+b[j]]});r[3]=p;return r});
S.on=['C → B → A','B → C → A','B → A → C','A → B → C'];
S.at=function(o,v){for(var j=0;j<4;j++){var p=S.st[o][j];if(v>=p[0]-1e-9&&v<p[0]+a[j])return[p[1]+b[j]*(v-p[0])/a[j],j]}return[0,0]};
// 場面4：正常 N(0,1)、不正 N(1,4)。|S+m| の大きい順（m が大きいと S の順と同じ）
var c=S.c=el('g',{},svg);S.R=function(x){return 34+226*x};S.V=function(y){return 256-226*y};
el('rect',{x:S.R(.8413),y:30,width:226*.1587,height:226,fill:'var(--mk)','fill-opacity':.6},S.dip=el('g',{},c));
el('path',{d:'M34,30V256H262',fill:'none','class':'li','stroke-width':1.2},c);el('path',{d:'M34,256L260,30','class':'li',fill:'none','stroke-width':1.5,'stroke-dasharray':'5 4'},c);
tx(c,155,240,'でたらめに止める線','s','start');S.rg=el('path',{fill:'none','class':'li','stroke-width':1.5},c);S.rc=el('path',{fill:'none','class':'ld','stroke-width':4},c);
el('line',{x1:147,x2:147,y1:30,y2:256,'class':'la','stroke-width':1.5,'stroke-dasharray':'4 4'},c);S.rd=el('circle',{cx:147,r:6.5,style:'fill:var(--ink)'},c);
tx(c,147,273,'50%','A');tx(c,34,273,'0','s');tx(c,260,273,'100%','s');tx(c,147,292,'誤って止める正常な注文','A b');tx(c,6,20,'検出率','D b','start');
S.rn=tx(c,312,150,'','D h');tx(c,312,126,'検出率','b');S.r1=tx(c,312,176,'スコア順','b');S.r2=tx(c,312,176,'比の順','b');tx(c,350,20,'スコア：正常 N(0,1)、不正 N(1,4)','s','end');
var er=function(z){var t=1/(1+.3275911*z),v=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-z*z);return v},F=S.F=function(z){return z<0?.5*(1-er(-z/Math.SQRT2)):.5*(1+er(z/Math.SQRT2))};
S.ro=function(c,m){return[1-F(c-m)+F(-c-m),1-F((c-m-1)/2)+F((-c-m-1)/2)]};
S.path=function(m){var d='M34,256',top=m+7;for(var i=0;i<=110;i++){var r=S.ro(top*(1-i/110),m);d+='L'+S.R(r[0]).toFixed(1)+','+S.V(r[1]).toFixed(1)}return d};
S.half=function(m){var l=0,h=m+7;for(var i=0;i<34;i++){var c=(l+h)/2;if(S.ro(c,m)[0]>.5)l=c;else h=c}return S.ro(l,m)[1]};
S.rg.setAttribute('d',S.path(7));
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y;
op(S.q,1-s(t,5.8,6.3));S.tri.forEach(function(g,j){op(g,s(t,.2+.35*j,.7+.35*j))});op(S.cm,s(t,2.4,2.9));op(S.bg,s(t,3.2,3.8));
var s4=io(t,21.9,22.5,28.6,29.1),s5=s(t,29.2,29.8);
op(S.g,s(t,6.2,6.8)*(1-s(t,21.6,22))+s5);
// 並べ替え（C,B,A → A,B,C）
var w=t>=14.8?3:s(t,9.2,10)+s(t,10.5,11.3)+s(t,11.8,12.6),i=Math.min(2,Math.floor(w)),f=w-i;
var B=t<14.8?10:t<21.8?10-10*s(t,14.9,15.5)+13*s(t,16,19.6):10,gr=t<14.8?s(t,6.6,7.4):1;
for(var j=0;j<4;j++){var p=S.st[i][j],n=S.st[i+1][j],x=p[0]+(n[0]-p[0])*f,y=p[1]+(n[1]-p[1])*f,l=j==3?8:S.a[j],h=S.b[j]*l/S.a[j];
 S.sg[j].forEach(function(e){e.setAttribute('x1',X(x));e.setAttribute('y1',Y(y));e.setAttribute('x2',X(x+l*gr));e.setAttribute('y2',Y(y+h*gr))});
 S.lb[j].setAttribute('x',X(x+l/2)+[17,-14,-14,0][j]);S.lb[j].setAttribute('y',Y(y+h/2)-[1,6,18,10][j])}
op(S.near,gr>.02?1:0);op(S.far,gr>.02?.35:0);
S.cr.setAttribute('width',X(B));S.bz.setAttribute('width',X(B)-40);S.vl.setAttribute('x1',X(B));S.vl.setAttribute('x2',X(B));
var u=S.at(i,B),v=S.at(i+1,B),yy=(f>.5?v:u)[0];S.dt.setAttribute('cx',X(B));S.dt.setAttribute('cy',Y(yy));S.hl.setAttribute('x2',X(B));S.hl.setAttribute('y1',Y(yy));S.hl.setAttribute('y2',Y(yy));
var a=t<14.8?s(t,7.3,7.7)*(1-s(Math.min(f,1-f),0,.06)):1;op(S.dt,a);op(S.hl,a);
var s3=io(t,14.8,15.3,21.6,22);S.n.textContent='検出率 '+yy.toFixed(0)+'%';S.ns.textContent=S.on[Math.round(w)]+' の順';op(S.n,a*(1-s(t,14.5,14.9)));op(S.ns,a*(1-s(t,14.5,14.9)));
op(S.k,s3);var k=v[1],r=S.b[k]/S.a[k];S.kn.textContent='検出率 +'+(+r.toFixed(2))+'pt';S.kb.textContent='予算 '+B.toFixed(1)+'% で 検出率 '+yy.toFixed(0)+'%';
op(S.gh,s5);op(S.e,s(t,30,30.7));
// 場面4
op(S.c,s4);if(s4>0){var z=s(t,24.8,26.8),m=Math.exp(Math.log(7)*(1-z)+Math.log(1/3)*z),hv=S.half(m);S.rc.setAttribute('d',S.path(m));S.rd.setAttribute('cy',S.V(hv));S.rn.textContent=(100*hv).toFixed(0)+'%'}
op(S.rg,s(t,24.6,25.2));op(S.dip,io(t,23.1,23.6,24.6,25.4));op(S.r1,1-s(t,24.6,25));op(S.r2,s(t,26,26.6))}});
/* aria: 約32秒のアニメーション。真の効果の山を標準誤差の1倍から3倍まで動かしても、最強の検定の境界は1.645から動かない。検出力だけが26%、64%、91%と変わる。 */
Teaser.start({day:121,bounds:[0,5.4,13.8,21,28,32.4],gate:5,
captions:[
'<span class="D">本当の効果</span>の大きさは誰も知らない。最強の検定の<span class="B">境界</span>は、効果しだいで変わる？',
'プラスの側なら、<span class="D">効果の山</span>をどこへ動かしても最強の<span class="B">境界</span>は同じ。変わるのは<span class="D">検出力</span>。',
'<span class="D">効果</span>が変わると尤度比の線の傾きは変わるが、<b>右上がり</b>のまま。だから上位5%の顔ぶれも同じ。',
'ただし最強なのはプラスの効果だけ。<b>悪化</b>も見つけたいなら、両側検定にする。',
'<span class="D">効果</span>の大きさを知らなくてよい。<span class="B">1本の境界</span>が、プラスのどの効果にも最強。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,U=S.U=37,N=function(z){return Math.exp(-z*z/2)};
var hill=S.hill=function(m,c,y,h,o){return H.curve(function(x){return y-h*N((x-o)/U-m)},o+U*(m-2.95),o+U*(m+2.95),70)};
// 山の a〜b の部分の面積
S.part=function(m,a,b,y,h,o){a=Math.max(a,m-2.95);b=Math.min(b,m+2.95);if(b<=a)return'M0,0';var p=o+U*a,q=o+U*b;return H.curve(function(x){return y-h*N((x-o)/U-m)},p,q,50)+'V'+y+'H'+p.toFixed(1)+'z'};
var er=function(z){var t=1/(1+.3275911*z);return 1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-z*z)};S.F=function(z){return z<0?.5*(1-er(-z/Math.SQRT2)):.5*(1+er(z/Math.SQRT2))};
function axis(p,y){el('line',{x1:8,x2:352,y1:y,y2:y,'class':'li','stroke-width':1.2},p)}
// 場面1・2・5（効果なしの山は x=117、1標準誤差=37px）
var g=S.g=el('g',{},svg),O=117,Y=196,A=118;
S.fd=el('path',{'class':'fd','fill-opacity':.35},g);S.fa=el('path',{d:S.part(0,1.6449,9,Y,A,O),'class':'fa','fill-opacity':.85},g);
S.three=el('g',{},g);S.th=[1,2,3].map(function(m){var u=el('g',{},S.three);el('path',{d:S.part(m,1.6449,9,Y,A,O),'class':'fd','fill-opacity':.14},u);el('path',{d:hill(m,0,Y,A,O),fill:'none','class':'ld','stroke-width':2.5},u);return u});
el('path',{d:hill(0,0,Y,A,O),fill:'none','class':'la','stroke-width':3},g);S.h1=el('path',{fill:'none','class':'ld','stroke-width':3},g);
axis(g,Y);tx(g,8,20,'平均の検定（正規分布）','s','start');tx(g,8,37,'片側5%','s','start');tx(g,O-32,72,'効果なし','A b','end').setAttribute('y',92);
S.bl=el('g',{},g);var bx=O+U*1.6449;el('line',{x1:bx,x2:bx,y1:48,y2:Y+6,'class':'lb','stroke-width':4},S.bl);S.bt=tx(S.bl,bx-6,42,'最強の境界','B b');
S.qb=el('g',{},g);[1.2,1.6449,2.4].forEach(function(z){el('line',{x1:O+U*z,x2:O+U*z,y1:60,y2:Y,'class':'lb','stroke-width':2.5,'stroke-dasharray':'5 5'},S.qb)});tx(S.qb,O+U*1.75,48,'境界は？','B b');
S.q1=tx(g,0,0,'効果はここ？','D b');S.qq=tx(g,180,278,'効果ごとに、別の検定が要る？','b');
S.sl=el('g',{},g);tx(S.sl,8,262,'真の効果','D b','start');tx(S.sl,8,280,'標準誤差の','s','start');
[1,2,3].forEach(function(v){tx(S.sl,O+U*v,279,v+'倍','s')});
el('line',{x1:O+U,x2:O+3*U,y1:256,y2:256,'class':'li','stroke-width':3,'stroke-linecap':'round'},S.sl);S.kn=el('circle',{cy:256,r:8,'class':'fd'},S.sl);
S.st=[[1,'26%'],[2,'64%'],[3,'91%']].map(function(r){return tx(g,O+U*r[0],236,r[1],'D b')});
S.pw=tx(g,350,48,'','D h','end');S.pl=tx(g,350,24,'検出力','D b','end');S.sp=tx(g,8,236,'検出力','D b','start');
S.e=el('g',{},g);tx(S.e,8,250,'検出力','D b','start');tx(S.e,8,276,'真の効果','b','start');S.ee=[['26%','標準誤差の1倍'],['64%','2倍'],['91%','3倍']].map(function(r,i){var q=el('g',{},S.e),x=[136,238,316][i];tx(q,x,253,r[0],'D h');tx(q,x,276,r[1],'');return q});
// 場面3：同じ20個のデータ（効果なしの分布の分位点）と比の直線
var c=S.c=el('g',{},svg);S.Z=function(z){return 180+62*z};S.V=function(l){return 96-12.6*l};
el('rect',{x:S.Z(1.6449),y:22,width:354-S.Z(1.6449),height:252,'class':'fb','fill-opacity':.2},c);el('line',{x1:S.Z(1.6449),x2:S.Z(1.6449),y1:22,y2:274,'class':'lb','stroke-width':4},c);
tx(c,319,16,'上位5%','B b');axis(c,266);tx(c,180,291,'点＝効果なしで起こる20通り（横：平均、縦：比の対数）','s');
S.ln=el('line',{style:'stroke:var(--ink)','stroke-width':2.5},c);S.ds=[];
for(var i=0;i<20;i++){var p=(i+.5)/20,l=-5,u=5;for(var k=0;k<40;k++){var m=(l+u)/2;if(S.F(m)<p)l=m;else u=m}S.ds.push({z:l,e:el('circle',{r:i==19?7:4.2,'class':i==19?'fb':'fa'},c)});el('circle',{cx:S.Z(l),cy:266,r:i==19?6:3.6,'class':i==19?'fb':'fa'},c)}
S.cn=tx(c,8,40,'','D h','start');tx(c,8,62,'比が大きいほど効果ありらしい','','start');
// 場面4：山が左へ
var w=S.w=el('g',{},svg),P=238,Q=226,R=112;S.O4=P;
S.wl=el('path',{'class':'fd','fill-opacity':.45},w);S.wr=el('path',{'class':'fd','fill-opacity':.45},w);
el('path',{d:hill(0,0,Q,R,P),fill:'none','class':'la','stroke-width':3},w);S.wh=el('path',{fill:'none','class':'ld','stroke-width':3},w);axis(w,Q);
tx(w,P,246,'効果なし','A b');S.wd=tx(w,0,246,'悪化','D b');
S.w1=el('g',{},w);el('line',{x1:P+U*1.6449,x2:P+U*1.6449,y1:96,y2:Q+4,'class':'lb','stroke-width':4},S.w1);tx(S.w1,P+U*1.6449,88,'片側','B b');
S.w2=el('g',{},w);[-1.96,1.96].forEach(function(z){el('line',{x1:P+U*z,x2:P+U*z,y1:96,y2:Q+4,style:'stroke:var(--ink)','stroke-width':3,'stroke-dasharray':'7 4'},S.w2);tx(S.w2,P+U*z,88,'両側','b')});
S.n1=tx(w,8,32,'','h','start');S.n2=tx(w,8,60,'','h','start');tx(w,350,24,'悪化を見つける確率','b','end').setAttribute('y',30);
tx(w,180,280,'効果が標準誤差の−3倍まで悪化したとき','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,U=S.U,O=117,Y=196,A=118;
var q=1-s(t,5.4,5.9),s2=io(t,5.8,6.3,13.3,13.8),s5=s(t,28.2,28.8);
op(S.g,s(t,-.1,0)*(1-s(t,13.6,14))+s5);
var d=t<5.8?1+2*s(t,.6,2.2)-1.2*s(t,2.4,3.6):1.8-.8*s(t,5.8,6.6)+1*s(t,8,9)+1*s(t,9.8,10.8);
S.h1.setAttribute('d',S.hill(d,0,Y,A,O));S.fd.setAttribute('d',S.part(d,1.6449,9,Y,A,O));op(S.h1,1-s5);op(S.fd,s2);op(S.fa,Math.max(s2,s5));
S.q1.setAttribute('x',O+U*d+73);S.q1.setAttribute('y',92);op(S.q1,q*s(t,.2,.6));op(S.qb,q*s(t,3.4,3.9));op(S.qq,q*s(t,4,4.5));
op(S.bl,Math.max(s(t,6.3,6.9)*s2,s5));op(S.sl,s2);op(S.pw,s(t,6.8,7.2)*s2);op(S.pl,s(t,6.8,7.2)*s2);op(S.sp,s(t,7.2,7.5)*s2);op(S.e,s5);
S.kn.setAttribute('cx',O+U*d);S.pw.textContent=(100*S.F(d-1.6449)).toFixed(0)+'%';
[7.2,9,10.8].forEach(function(a,i){op(S.st[i],s(t,a,a+.4)*s2);op(S.ee[i],s(t,29+.4*i,29.4+.4*i))});
op(S.three,s5);S.th.forEach(function(e,i){op(e,s(t,29+.4*i,29.4+.4*i))});
// 場面3
op(S.c,io(t,13.9,14.5,20.6,21.1));var e=1+2*s(t,15.4,18.6),L=function(z){return S.V(e*z-e*e/2)};
S.ln.setAttribute('x1',S.Z(-2.6));S.ln.setAttribute('y1',L(-2.6));S.ln.setAttribute('x2',S.Z(2.6));S.ln.setAttribute('y2',L(2.6));
S.ds.forEach(function(o){o.e.setAttribute('cx',S.Z(o.z));o.e.setAttribute('cy',L(o.z))});S.cn.textContent='標準誤差の'+e.toFixed(1)+'倍の効果';
// 場面4
op(S.w,io(t,21.1,21.7,27.6,28.1));var m=-3*s(t,22.2,24),v=s(t,25,25.7);S.wh.setAttribute('d',S.hill(m,0,226,112,S.O4));S.wd.setAttribute('x',S.O4+U*m);op(S.wd,s(t,23.4,23.9));
S.wr.setAttribute('d',S.part(m,v>.5?1.96:1.6449,9,226,112,S.O4));S.wl.setAttribute('d',S.part(m,-9,-1.96,226,112,S.O4));op(S.wl,v);
op(S.w1,1-v);op(S.w2,v);S.n1.textContent='片側 '+(m<-2.95?'ほぼ0%':(100*S.F(m-1.6449)).toFixed(1)+'%');S.n2.textContent='両側 '+(100*(S.F(m-1.96)+S.F(-m-1.96))).toFixed(0)+'%';op(S.n2,v)}});
/* aria: 約32秒のアニメーション。クラッシュ間隔20回分の棒を、合計、100時間を超えた回数、最長の間隔の3つの見方で検定すると、有意にできる割合は48%、29%、25%で合計が一番高い。合計が同じなら中身が変わっても尤度比は動かず、最後に20本の棒が1本につながって棄却の境目をわずかに超える。 */
Teaser.start({day:122,bounds:[0,5.2,15,22,27.5,32.5],gate:4.8,
captions:[
'クラッシュの間隔は平均100時間だった。新版の20回は平均140時間。<b>どこを見る</b>検定が一番鋭い？',
'本当の平均が140時間なら、有意になる割合は<span class="D">合計</span>が一番高い。足すだけの検定が<b>最強</b>。',
'<span class="D">合計</span>が同じなら、中身が変わっても尤度比は同じ。<span class="D">合計</span>が増えたときだけ、証拠は強まる。',
'その最強の検定でも、4割延びた<span class="D">平均140時間</span>は<b>ぎりぎり</b>の有意。20回ではそれほどばらつく。',
'<b>指数分布</b>なら、20回をつないだ<span class="D">合計</span>が境目を超えるかだけを見る。これより鋭い5%検定はない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
// 例のデータ：指数分布の分位点20個を、合計2800時間にそろえて並べ替え
var z=[],s=0,r=H.rng(5),o=[];for(i=0;i<20;i++){z.push(-Math.log(1-(i+.5)/20));s+=z[i];o.push([r(),i])}
o.sort(function(a,b){return a[0]-b[0]});S.d=o.map(function(p){return z[p[1]]*2800/s});
// 合計だけを400増やす：100超で最長でない棒を、最長を超えない範囲で伸ばす
var M=S.M=Math.max.apply(0,S.d),room=0;S.d.forEach(function(v){if(v>100)room+=M-v});S.up=S.d.map(function(v){return v>100?v+400*(M-v)/room:v});
// 1000回の実験（本当の平均140）。3つの検定はどれもサイズ5%
var q=H.rng(376),W=[[0],[0],[0]];S.T=[];S.W=W;
for(k=0;k<1000;k++){var v=[],sum=0,c=0,m=0;for(i=0;i<20;i++){var e=-140*Math.log(1-q());v.push(e);sum+=e;if(e>100)c++;m=Math.max(m,e)}
 var hit=[sum>2787.924,c>11||(c===11&&q()<.45503),m>596.72];S.T.push({v:v,h:hit});hit.forEach(function(b,j){W[j].push(W[j][k]+(b?1:0))})}
// 棒
var g=S.g=el('g',{},svg);S.base=el('line',{x1:14,x2:346,'class':'li','stroke-width':1.5},g);
S.bar=[];S.dot=[];for(i=0;i<20;i++){S.bar.push(el('rect',{'class':'fd','fill-opacity':.5},g));S.dot.push(el('circle',{r:3.2,cx:28.5+16*i,'class':'fa'},g))}
S.box=el('rect',{'class':'lb',fill:'none','stroke-width':2.5},g);
S.h1=el('line',{x1:14,x2:346,'class':'la','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
S.top=tx(g,346,26,'','b','end');S.tl=tx(g,14,26,'','b','start');
// 場面1：3つの候補
var a=S.a=el('g',{},svg);S.cand=[['20回の合計（平均）','D b'],['100時間を超えた回数','A b'],['最長の間隔','B b']].map(function(p,j){var u=el('g',{},a);tx(u,180,222+26*j,p[0],p[1]);return u});
// 場面2：割合の競走
var b=S.b=el('g',{},svg);S.row=[['合計','d','D'],['100時間を超えた回数','a','A'],['最長の間隔','b','B']].map(function(p,j){var y=180+37*j,o={};
 tx(b,14,y,p[0],p[2]+' b','start');o.w=tx(b,276,y,'','b','end');el('rect',{x:14,y:y+6,width:262,height:9,style:'fill:var(--line)','fill-opacity':.6},b);
 o.r=el('rect',{x:14,y:y+6,height:9,'class':'f'+p[1]},b);o.n=tx(b,346,y+15,'',p[2]+' h','end');return o});
tx(b,180,292,'有意になった割合（誤報はどれも5%にそろえる）','s');
// 場面3：4つの読み
var c=S.c=el('g',{},svg);S.rd=[[62,'合計（時間）','D'],[180,'100時間超','A'],[298,'最長','B']].map(function(p){tx(c,p[0],186,p[1],p[2]);return tx(c,p[0],211,'',p[2]+' h')});
el('line',{x1:14,x2:346,y1:228,y2:228,'class':'li','stroke-width':1},c);
tx(c,14,262,'尤度比','b','start');tx(c,14,281,'平均140 対 100','s','start');
S.lr=el('rect',{x:112,y:248,height:22,'class':'fd'},c);S.lt=tx(c,0,266,'','D h','start');
// 場面4：平均100のもとでの20回の平均の分布
var e=S.e=el('g',{},svg),X=S.X=function(v){return 20+1.8*(v-30)};
S.f=function(v){var y=v/5;return 205-150*Math.exp(19*Math.log(y/19)-(y-19))};
S.tail=el('path',{'class':'fd','fill-opacity':.65},e);
el('path',{d:H.curve(function(x){return S.f(30+(x-20)/1.8)},20,344,90),'class':'li',fill:'none','stroke-width':2.5},e);
el('line',{x1:14,x2:346,y1:205,y2:205,'class':'li','stroke-width':1.5},e);
tx(e,14,40,'平均100時間のままなら、20回の平均は','b','start');tx(e,X(100),223,'100','s');
S.cut=el('g',{},e);el('line',{x1:X(139.396),x2:X(139.396),y1:112,y2:205,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},S.cut);tx(S.cut,346,86,'有意の境目','','end');tx(S.cut,346,104,'139.4時間','b','end');
S.mk=el('path',{'class':'fd'},e);S.mt=tx(e,0,238,'','D b');S.p=tx(e,180,274,'','D h');
// 場面5
var h=S.h=el('g',{},svg);S.X5=function(v){return 20+300*v/2800};
el('line',{x1:S.X5(2787.924),x2:S.X5(2787.924),y1:62,y2:112,'class':'li','stroke-width':2,'stroke-dasharray':'4 3'},h);
tx(h,346,52,'境目 2,788時間','b','end');tx(h,20,138,'合計 2,800時間','D h','start');
[['合計','d','D',.48],['回数','a','A',.29],['最長','b','B',.25]].forEach(function(p,j){var y=196+32*j;tx(h,20,y+5,p[0],p[2]+' b','start');el('rect',{x:62,y:y-7,width:420*p[3],height:14,'class':'f'+p[1]},h);tx(h,70+420*p[3],y+6,Math.round(100*p[3])+'%',p[2]+(j?' b':' h'),'start')});
tx(h,20,172,'本当に140時間のとき有意になる確率','s','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,k;
var s2=io(t,5.3,5.8,14.7,15.1),s3=io(t,15.2,15.7,21.6,22),s5=s(t,27.7,28.2),fin=t>27.4;
op(S.a,1-s(t,4.95,5.3));S.cand.forEach(function(u,j){op(u,s(t,1.6+.8*j,2.1+.8*j))});
op(S.b,s2);op(S.c,s3);op(S.e,io(t,22,22.5,27.1,27.5));op(S.g,fin?s5:1-s(t,21.6,22));
// 実験の回：最初の4回はゆっくり
var u=(t-5.7)/1.05,n=u<4?Math.max(0,Math.min(4,Math.floor(u)+1)):Math.min(1000,4+Math.round(996*Math.pow(s(t,9.9,13.6),2)));
var ex2=t>5.25&&t<14.9,v,z0=1-s(t,5,5.6),base=150+30*z0,sc=.21+.06*z0
if(ex2){var T=S.T[Math.max(0,n-1)],pr=n>1?S.T[n-2].v:S.d,f=u<4?s(u-Math.max(0,n-1),0,.35):1;v=T.v.map(function(x,i){return pr[i]+(x-pr[i])*f})}
else if(t<5.25)v=S.d;
else if(!fin){var m=s(t,16.4,18.4),w=s(t,19.2,20.6);v=S.d.map(function(x,i){return 140+(x-140)*m+(S.up[i]-x)*w});var y0=s(t,14.9,15.25);if(y0<1)v=v.map(function(x,i){return S.T[999].v[i]+(x-S.T[999].v[i])*y0})}
else v=S.d;
var g0=t<5.25?s(t,.2,1.4):1,mx=Math.max.apply(0,v),cn=0,sum=0,q=fin?s(t,28.3,30.1):0,cum=0;
S.bar.forEach(function(b,i){var x=v[i],h=Math.min(z0>0?160:122,sc*x)*g0;sum+=x;if(x>100.001)cn++;
 // 場面5：縦の棒が横に倒れて1本につながる
 var X0=22.5+16*i,Y0=base-h,x1=S.X5(cum),w1=Math.max(.6,300*x/2800-1);cum+=x;
 b.setAttribute('x',(X0+(x1-X0)*q).toFixed(1));b.setAttribute('y',(Y0+(78-Y0)*q).toFixed(1));b.setAttribute('width',(12+(w1-12)*q).toFixed(1));b.setAttribute('height',(h+(20-h)*q).toFixed(1));b.setAttribute('fill-opacity',(.5+.35*q).toFixed(2));
 S.dot[i].setAttribute('cy',base+8);op(S.dot[i],x>100.001&&!fin?s(t,2.4,2.9):0)});
var j=v.indexOf(mx),hh=z0>0?sc*mx:Math.min(122,sc*mx);S.box.setAttribute('x',22.5+16*j);S.box.setAttribute('width',12);S.box.setAttribute('y',base-hh);S.box.setAttribute('height',hh);
op(S.box,fin||(t>14.9&&t<16.5)?0:s(t,3.2,3.7));
S.base.setAttribute('y1',base);S.base.setAttribute('y2',base);op(S.base,1-q);
S.h1.setAttribute('y1',base-sc*100);S.h1.setAttribute('y2',base-sc*100);op(S.h1,fin?0:s(t,2.4,2.9));
S.tl.textContent=t<5.25?'20回分の間隔（棒1本＝1回）':ex2?'指数分布、本当の平均140時間':'中身だけを入れ替える';if(t>19&&!fin)S.tl.textContent='合計を400時間増やす';op(S.tl,fin?0:ex2?s2:t<5.25?1:s3*(t<19?1-s(t,18.7,19):s(t,19,19.3)));
S.top.textContent=t<5.25?'平均 140時間':n+'回の実験';op(S.top,t<5.25?s(t,1.2,1.6):ex2&&n?1:0);
S.row.forEach(function(o,j){var p=n?S.W[j][n]/n:0,sl=1-s(t,9.7,10);o.r.setAttribute('width',(262*p).toFixed(1));o.n.textContent=Math.round(100*p)+'%';op(o.n,s(t,9.9,10.3));
 var hit=n&&S.T[n-1].h[j];o.w.textContent=n?(hit?'有意':'見逃し'):'';op(o.w,sl*(hit?1:.5));if(t<9.9)o.r.setAttribute('width',(262*p*s(t,9.7,9.9)).toFixed(1))});
S.rd[0].textContent=Math.round(sum).toLocaleString('en-US');S.rd[1].textContent=cn+'回';S.rd[2].textContent=Math.round(mx)+'時間';
var L=Math.pow(100/140,20)*Math.exp(sum*(1/100-1/140));if(!(L<20))L=0;S.lr.setAttribute('width',(14*L).toFixed(1));S.lt.setAttribute('x',(120+14*L).toFixed(1));S.lt.textContent=L.toFixed(1)+'倍';
// 平均のつまみ 100→140
var a=100+40*s(t,23,25.4),x=S.X(a),y=.2*a,tm=1,Q=0;for(k=0;k<20;k++){Q+=tm;tm*=y/(k+1)}Q*=Math.exp(-y);
S.tail.setAttribute('d','M'+x.toFixed(1)+',205'+H.curve(function(z){return S.f(30+(z-20)/1.8)},x,344,50).replace('M','L')+'V205z');
S.mk.setAttribute('d','M'+x+',207l-6,10h12z');S.mt.setAttribute('x',x);S.mt.textContent='平均'+Math.round(a)+'時間';op(S.mt,1);
S.p.textContent='p値 '+(100*Q).toFixed(1)+'%';op(S.cut,s(t,24.6,25.2));op(S.h,s(t,29.7,30.3))}});
/* aria: 約32秒のアニメーション。5%の棄却の予算を左右の裾に分けるつまみを右に寄せると、真の差が標準誤差の2倍のとき、右の検出力は52%から64%に上がるが、左は0.01%まで落ちる。配分が偏ると検出力の谷底が0からずれて5%を下回り、左右同じに戻すと谷底が差0の真上に来る。 */
Teaser.start({day:123,bounds:[0,5.4,15,22,27.5,32],gate:5,
captions:[
'上がるときは<span class="B">右片側検定</span>、下がるときは<span class="A">左片側検定</span>が鋭い。<b>両方のよいとこ取り</b>はできる？',
'5%の予算を<span class="B">右</span>へ寄せると、右は64%に届くが、<span class="A">左</span>はほぼ0%。<b>両方は取れない</b>。',
'予算が偏ると<span class="D">谷底</span>が0からずれ、差があるのに<b>くじに負ける</b>場所ができる。同じに分ければ消える。',
'結果を見てから、符号に合う<b>片側検定を選ぶ</b>と？　両側に5%ずつ使ったことになり、<span class="D">偽陽性は10%</span>。',
'全員に勝つ検定はない。<span class="D">谷底</span>を差0の真上に置く検定の中では、<b>左右対称</b>が最強。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx;
// 正規分布の上側確率と、その逆
var Q=S.Q=function(z){if(z<0)return 1-Q(-z);var k=1/(1+.2316419*z);return Math.exp(-z*z/2)*.3989422804*k*(.31938153+k*(-.356563782+k*(1.781477937+k*(-1.821255978+k*1.330274429))))};
S.z=function(p){if(p<1e-7)return 9;var a=0,b=9,i,m;for(i=0;i<36;i++){m=(a+b)/2;if(Q(m)>p)a=m;else b=m}return a};
var X=S.X=function(d){return 180+38*d},Y=S.Y=function(p){return 262-140*p};
S.pow=function(a,b,d){return Q(a-d)+Q(b+d)}; // Z>a または Z<−b で棄却
S.cv=function(a,b){return H.curve(function(x){return Y(S.pow(a,b,(x-180)/38))},28,332,90)};
// 上の段：差がないときの分布と、予算の配分
var u=S.u=el('g',{},svg);S.tA=el('path',{'class':'fa'},u);S.tB=el('path',{'class':'fb'},u);
S.nz=function(b,h){return function(x){var z=(x-180)/38;return b-h*Math.exp(-z*z/2)}};
el('path',{d:H.curve(S.nz(84,46),28,332,70),'class':'li',fill:'none','stroke-width':2},u);el('line',{x1:28,x2:332,y1:84,y2:84,'class':'li','stroke-width':1.2},u);
tx(u,180,26,'5%の予算の分け方','b');S.lA=tx(u,14,52,'','A b','start');S.lB=tx(u,346,52,'','B b','end');tx(u,180,76,'差がないとき','s');
// 下の段：検出力の図
var g=S.g=el('g',{},svg);
el('line',{x1:20,x2:340,y1:262,y2:262,'class':'li','stroke-width':1.5},g);
[[-2,'−2'],[0,'0'],[2,'2']].forEach(function(p){tx(g,X(p[0]),277,p[1],'s')});tx(g,180,293,'横：真の差（標準誤差の何倍か）　縦：検出力','s');
S.a5=el('line',{x1:28,x2:332,y1:Y(.05),y2:Y(.05),'class':'li','stroke-width':1.3,'stroke-dasharray':'4 4'},g);S.a5t=tx(g,180,Y(.05)-7,'5%','s');
S.cA=el('path',{d:S.cv(9,1.644854),'class':'la',fill:'none','stroke-width':3},g);S.cB=el('path',{d:S.cv(1.644854,9),'class':'lb',fill:'none','stroke-width':3},g);
S.q=el('g',{},g);tx(S.q,14,106,'左片側検定','A b','start');tx(S.q,346,106,'右片側検定','B b','end');S.q2=el('g',{},S.q);
tx(S.q,X(-2)+12,Y(.64)+3,'64%','A h','start');tx(S.q,X(2)-12,Y(.64)+3,'64%','B h','end');
tx(S.q2,180,40,'1つの検定で「どちらでも64%」は？','b');tx(S.q2,180,68,'できる？　できない？','h');
S.ring=[-2,2].map(function(d){return el('circle',{cx:X(d),cy:Y(.6387),r:8,'class':'li',fill:'none','stroke-width':2.5},g)});
S.rt=tx(g,180,150,'○は「どちらでも64%」','s');
S.c=el('path',{'class':'ld',fill:'none','stroke-width':3.5},g);
S.pt=[-2,2].map(function(d){return el('circle',{cx:X(d),r:5.5,'class':'fd'},g)});
S.n=[tx(g,X(-2)-9,0,'','D h','end'),tx(g,X(2)+9,0,'','D h','start')];
// 谷底の拡大図：横は ±1、縦は1ポイント＝22
var k=S.k=el('g',{},svg);S.X3=function(d){return 180+150*d};S.Y3=function(p){return 212-2200*(p-.05)};
S.bad=el('path',{'class':'fd','fill-opacity':.35},k);
el('line',{x1:20,x2:340,y1:212,y2:212,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},k);tx(k,346,230,'データを見ない','s','end');tx(k,346,246,'5%のくじと同じ','s','end');
el('line',{x1:180,x2:180,y1:112,y2:206,'class':'li','stroke-width':1.2},k);el('line',{x1:20,x2:340,y1:264,y2:264,'class':'li','stroke-width':1.5},k);
tx(k,180,279,'差 0','b');tx(k,180,294,'真の差（標準誤差の何倍か）','s');tx(k,30,280,'−1','s');tx(k,330,280,'1','s');tx(k,14,106,'検出力（底を拡大）','s','start');
S.c3=el('path',{'class':'ld',fill:'none','stroke-width':3.5},k);S.ball=el('circle',{r:7,'class':'fd'},k);S.bt=tx(k,0,0,'','D b');
// 場面4：符号を見てから片側
var e=S.e=el('g',{},svg);S.eA=el('path',{'class':'fd','fill-opacity':.7},e);S.eB=el('path',{'class':'fd','fill-opacity':.7},e);S.f=S.nz(190,120);
el('path',{d:H.curve(S.f,28,332,80),'class':'li',fill:'none','stroke-width':2.5},e);el('line',{x1:20,x2:340,y1:190,y2:190,'class':'li','stroke-width':1.5},e);
tx(e,180,208,'差 0','s');tx(e,180,40,'本当は差がないとき','b');S.eu=[tx(e,60,150,'','D b'),tx(e,300,150,'','D b')];S.ez=[tx(e,0,208,'','s'),tx(e,0,208,'','s')];
S.es=tx(e,180,240,'','b');S.en=tx(e,180,274,'','D h');
// まとめ
var h=S.h=el('g',{},svg);tx(h,180,40,'左右に 2.5%ずつ。差が標準誤差の2倍なら','b');tx(h,180,66,'上がっても下がっても 52%','D h');S.hb=el('circle',{cx:180,cy:Y(.05),r:7,'class':'fd'},h);tx(h,180,166,'谷底が 0 の真上','b');tx(h,180,185,'くじを下回らない','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y,z95=1.644854;
var s2=io(t,5.75,6.2,14.6,15),s3=io(t,15.1,15.6,21.6,22),s5=s(t,27.7,28.3),s1=1-s(t,5.35,5.75);
op(S.q,s1);op(S.q2,s(t,3,3.6));op(S.g,t<21?1-s(t,14.6,15):s5);
op(S.cA,s(t,1.4,2)*(t<21?s1:.3));op(S.cB,s(t,.4,1)*(t<21?s1:.3));
S.ring.forEach(function(r){op(r,t<21?s(t,2.4,2.9):0)});op(S.rt,s2);op(S.a5t,t<21?s2*(1-s(t,8,8.4)):0);
// 配分のつまみ：右の取り分 w（合計は5%）
var w=.025+.025*s(t,8.2,12.4);if(t>14.9)w=.04;if(t>17.6)w=.04-.015*s(t,18,20.4);if(t>27)w=.025;
var a=S.z(w),b=S.z(.05-w),P=function(d){return S.pow(a,b,d)};
op(S.u,Math.max(s2,s3));var N=S.nz(84,46),za=X(a),zb=X(-Math.min(b,4));
S.tB.setAttribute('d','M'+za.toFixed(1)+',84'+H.curve(N,za,332,30).replace('M','L')+'V84z');S.tA.setAttribute('d','M28,84'+H.curve(N,28,zb,30).replace('M','L')+'V84z');
S.lA.textContent='左 '+(100*(.05-w)).toFixed(1)+'%';S.lB.textContent='右 '+(100*w).toFixed(1)+'%';
S.c.setAttribute('d',S.cv(a,b));op(S.c,t<21?s2:1);
[-2,2].forEach(function(d,i){var p=P(d),v=100*p;S.pt[i].setAttribute('cy',Y(p));op(S.pt[i],t<21?s2:1);S.n[i].setAttribute('y',Math.min(248,Y(p)+18));S.n[i].textContent=(v<1?v.toFixed(2):v.toFixed(0))+'%';op(S.n[i],t<21?s(t,6.2,6.8):1)});
// 拡大した谷
op(S.k,s3);var m=(a-Math.min(b,9))/2;if(!(m>-1))m=-.99;if(t<14.9)m=0;
var d='',bad='',j,x,p;for(j=0;j<=100;j++){x=-1+j/50;p=P(x);if(p<.09)d+=(d?'L':'M')+S.X3(x).toFixed(1)+','+S.Y3(p).toFixed(1);if(p<.05)bad+=(bad?'L':'M')+S.X3(x).toFixed(1)+','+S.Y3(p).toFixed(1)}
S.c3.setAttribute('d',d||'M0,0');S.bad.setAttribute('d',bad?bad+'z':'M0,0');
p=P(m);S.ball.setAttribute('cx',S.X3(m));S.ball.setAttribute('cy',S.Y3(p));S.bt.setAttribute('x',S.X3(m));S.bt.setAttribute('y',S.Y3(p)+24);S.bt.textContent='谷底 '+(100*p).toFixed(2)+'%';op(S.bt,s3);
// 符号を見てから片側：境目が 1.96 → 1.645
op(S.e,io(t,22,22.5,27.1,27.5));var q=s(t,24,25.2),c=1.959964+(z95-1.959964)*q,l=X(-c),r=X(c),T=S.Q(c);
S.eA.setAttribute('d','M28,190'+H.curve(S.f,28,l,30).replace('M','L')+'V190z');S.eB.setAttribute('d','M'+r+',190'+H.curve(S.f,r,332,30).replace('M','L')+'V190z');
S.eu.forEach(function(e){e.textContent=(100*T).toFixed(1)+'%'});S.ez[0].setAttribute('x',l);S.ez[1].setAttribute('x',r);S.ez[1].textContent=c.toFixed(q>.99?3:2);S.ez[0].textContent='−'+S.ez[1].textContent;
S.es.textContent=t<24.3?'先に両側と決めておく':'符号を見てから片側を選ぶ';op(S.es,t<24.3?1-s(t,24,24.3):s(t,24.3,24.6));S.en.textContent='偽陽性 '+(200*T).toFixed(1)+'%';
op(S.h,s(t,28.2,28.8))}});
/* aria: 約33秒のアニメーション。真の差100円のテストを100回くり返すと、境目が100円なら半分の50回しか有意にならない。人数を1群25117人に増やすと、粒が真の差に集まり境目も70円に下がって80回になる。境目までの1.96個ぶんと、逃さないための0.84個ぶんの標準誤差が、100円の中に収まるまで人数を増やす。 */
Teaser.start({day:124,bounds:[0,5.2,15.5,22.5,28.5,33],gate:4.8,
captions:[
'<span class="D">100円の効果</span>を見込み、100円の差でちょうど有意になる人数を集めた。有意になる確率は？',
'観測される差は<span class="D">100円</span>の上下に半々。当たりは<b>半分</b>だけ。人数を約2倍にして、やっと80%。',
'<span class="A">偶然で騒がない距離</span>と<span class="D">本物を逃さない距離</span>。2本が100円の中に収まるまで人数を増やす。',
'本当は<span class="D">50円</span>しか効かないと、有意になる確率は29%に落ちる。取り戻すには<b>4倍の人数</b>。',
'両側5%・検出力80%なら、標準誤差<span class="A">1.96</span>＋<span class="D">0.84</span>＝<b>2.80個ぶん</b>が見込みの差に収まる人数にする。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var P=S.P=function(z){if(z<0)return 1-P(-z);var k=1/(1+.2316419*z);return 1-Math.exp(-z*z/2)*.3989422804*k*(.31938153+k*(-.356563782+k*(1.781477937+k*(-1.821255978+k*1.330274429))))};
var X=S.X=function(v){return 113+v};
S.nf=function(n){return Math.round(n).toLocaleString('en-US')};
// 場面1
var q=S.q=el('g',{},svg),X1=function(v){return 75+2*v};
el('line',{x1:20,x2:340,y1:140,y2:140,'class':'li','stroke-width':1.5},q);
el('line',{x1:X1(100),x2:X1(100),y1:54,y2:140,'class':'li','stroke-width':2.5,'stroke-dasharray':'5 4'},q);
tx(q,X1(100),44,'有意の境目 100円','b');tx(q,X1(0),158,'差 0円','s');tx(q,X1(100),158,'100円','s');
S.qa=H.arrow(q,'d');S.qt=tx(q,X1(48),98,'本当の効果 100円','D b');
S.q2=el('g',{},q);tx(S.q2,180,206,'有意になる確率は？','b');tx(S.q2,180,242,'95%？　80%？　50%？','h');tx(S.q2,180,276,'1群 12,293人（標準偏差4,000円、両側5%）','s');
// 場面2：100回のテスト。z を分位点に置き、0.2806 刻みの列に積む（列の境が 0 と −0.8416 に来る）
var g=S.g=el('g',{},svg),W=.841621/3,cnt={},r=H.rng(11),lo,hi,m,o=[];S.dt=[];
for(i=0;i<100;i++){lo=-4;hi=4;for(var j=0;j<40;j++){m=(lo+hi)/2;if(P(m)<(i+.5)/100)lo=m;else hi=m}
 var c=Math.floor(lo/W+1e-6);cnt[c]=(cnt[c]||0)+1;S.dt.push({z:lo,zc:(c+.5)*W,k:cnt[c],el:el('circle',{r:4.3},g)});o.push([r(),i])}
o.sort(function(a,b){return a[0]-b[0]}).forEach(function(p,k){S.dt[p[1]].o=k});
el('line',{x1:8,x2:352,y1:240,y2:240,'class':'li','stroke-width':1.5},g);tx(g,X(0),258,'差 0円','s');tx(g,X(100),258,'100円','D b');tx(g,180,290,'1粒＝1回のテスト（効果は100円。理論どおりに並べた）','s');
S.gc=el('line',{y1:104,y2:240,'class':'li','stroke-width':2.5,'stroke-dasharray':'5 4'},g);S.gt=tx(g,0,96,'','b','end');
S.gn=tx(g,14,30,'','b','start');S.gp=tx(g,180,64,'','D h');
// 場面3〜5：2つの山と、標準誤差の棒
var h=S.h=el('g',{},svg);S.d2=el('path',{'class':'fd','fill-opacity':.3},h);S.a2=el('path',{'class':'fa'},h);S.ac=el('path',{'class':'la',fill:'none','stroke-width':2.5},h);S.dc=el('path',{'class':'ld',fill:'none','stroke-width':2.5},h);
el('line',{x1:8,x2:352,y1:166,y2:166,'class':'li','stroke-width':1.5},h);
S.hc=el('line',{y1:56,y2:166,'class':'li','stroke-width':2.5,'stroke-dasharray':'5 4'},h);S.ht=tx(h,0,48,'','b');
tx(h,20,90,'差なし','A b','start');S.dl=tx(h,0,90,'','D b','end');
var k=S.k=el('g',{},h);S.lim=el('line',{x1:X(100),x2:X(100),y1:166,y2:196,'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 3'},k);
el('line',{x1:X(0),x2:X(0),y1:166,y2:196,'class':'la','stroke-width':1.5,'stroke-dasharray':'3 3'},k);
S.ra=el('rect',{x:X(0),y:178,height:14,'class':'fa'},k);S.rd=el('rect',{y:178,height:14,'class':'fd'},k);
S.ta=tx(k,0,210,'1.96','A b');S.td=tx(k,0,210,'0.84','D b');S.k3=el('g',{},k);
tx(S.k3,180,236,'棒の長さ：標準誤差の 1.96個ぶんと 0.84個ぶん','s');S.kn=tx(S.k3,180,268,'','h');S.ks=tx(S.k3,180,290,'','D b');
S.p4=el('g',{},h);S.p4a=tx(S.p4,180,212,'','D h');tx(S.p4,180,238,'1群 25,117人のまま','s');S.p4b=tx(h,180,274,'80%に戻すには 100,466人','b');
S.p5=el('g',{},h);tx(S.p5,180,236,'1群の人数 ＝ 2σ²(1.96＋0.84)² ÷ 差²','b');tx(S.p5,180,257,'標準偏差 σ＝4,000円、見込みの差 100円なら','s');tx(S.p5,180,287,'1群 25,117人で 80%','D h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,P=S.P,n0=12293,n1=25117;
op(S.q,1-s(t,5.1,5.5));S.qa.set(75,118,75+192*s(t,.6,1.8)+.5,118);op(S.qt,s(t,1.3,1.8));op(S.q2,s(t,2.6,3.2));
// 場面2
op(S.g,io(t,5.4,5.9,15.1,15.5));
var q=s(t,10.8,13.6),n=n0+(n1-n0)*q,se=4000*Math.sqrt(2/n),c=1.96*se,k=0,L=0;
S.dt.forEach(function(d){var a=6+d.o*.03,v=Math.max(0,Math.min(1,(t-a)/.7)),y=235-9.3*(d.k-1),hit=100+d.z*se>c+1e-6;v*=v;if(v>=1&&hit)k++;
 d.el.setAttribute('cx',(X(100+d.zc*se)).toFixed(1));d.el.setAttribute('cy',(y-(y-112)*(1-v)).toFixed(1));d.el.setAttribute('class',hit?'fd':'');d.el.setAttribute('style',hit?'':'fill:var(--sub)');if(v>=1)L++;op(d.el,(v>0?Math.min(1,v*6):0)*(hit?1:.4))});
S.gc.setAttribute('x1',X(c));S.gc.setAttribute('x2',X(c));S.gt.setAttribute('x',X(c)-6);S.gt.textContent='境目 '+c.toFixed(0)+'円';
S.gn.textContent='1群 '+S.nf(n)+'人';S.gp.textContent=L+'回のうち 有意 '+k+'回';
// 場面3〜5
op(S.h,s(t,15.6,16.1)*(1-s(t,22.4,22.7)+s(t,22.8,23.2)-s(t,28.3,28.6)+s(t,28.7,29.2)));
var m=t<22.7?s(t,17.2,20.4):1;n=n0+(n1-n0)*m;se=4000*Math.sqrt(2/n);c=1.96*se;
var f4=t>22.7&&t<28.6,mu=f4?100-50*s(t,23.8,25.6):100,hh=95*35.7/se;
var F=function(u){return function(x){var z=(x-X(u))/se;return 166-hh*Math.exp(-z*z/2)}},xc=X(c);
S.ac.setAttribute('d',H.curve(F(0),8,352,90));S.dc.setAttribute('d',H.curve(F(mu),8,352,90));
S.a2.setAttribute('d','M'+xc+',166'+H.curve(F(0),xc,352,40).replace('M','L')+'V166z');S.d2.setAttribute('d','M'+xc+',166'+H.curve(F(mu),xc,352,40).replace('M','L')+'V166z');
op(S.a2,.75);S.hc.setAttribute('x1',xc);S.hc.setAttribute('x2',xc);S.ht.setAttribute('x',xc);S.ht.textContent='有意の境目 '+c.toFixed(0)+'円';
S.dl.setAttribute('x',Math.min(354,X(mu)+.95*se+94));S.dl.textContent=(f4?'本当は ':'本当の差 ')+mu.toFixed(0)+'円';
op(S.k,f4?0:1);op(S.k3,t<28?1:0);op(S.p4,f4?1:0);op(S.p4b,f4?s(t,26.2,26.7):0);op(S.p5,t>28.6?s(t,29.4,30):0);
S.ra.setAttribute('width',1.96*se-1);S.rd.setAttribute('x',X(1.96*se)+1);S.rd.setAttribute('width',.8416*se-1);S.ta.setAttribute('x',X(.98*se));S.td.setAttribute('x',X(2.381*se));
S.kn.textContent='1群 '+S.nf(n)+'人';S.ks.textContent='有意になる確率 '+(100*P(100/se-1.96)).toFixed(0)+'%';
S.p4a.textContent='有意になる確率 '+(100*P((mu-c)/se)).toFixed(0)+'%'}});
/* aria: 約33秒のアニメーション。CVR2.0%と2.2%を比べる2群の成約の粒を積むと、1群1万人では有意になる確率は17%、約8.1万人でやっと80%になる。CVRを0.5%に下げると人数は4倍に広がるが、必要な成約の粒の数はほぼ変わらない。必要な件数は面積16÷r²の正方形で、改善幅が半分になると4倍になる。 */
Teaser.start({day:125,bounds:[0,5.2,14.5,21.5,28.5,33],gate:4.8,
captions:[
'CVRを<span class="A">2.0%</span>から<span class="B">2.2%</span>へ、相対10%の改善。<b>1群1万人</b>のA/Bテストで見つけられる？',
'1万人では成約が<span class="A">約200件</span>しかなく、有意になる確率は<span class="D">17%</span>。80%には<b style="white-space:nowrap">1群約8万人</b>いる。',
'CVRが0.5%の商品なら人数は<b>約4倍</b>。でも、必要な<span class="D">成約の粒</span>の数はほぼ同じ。',
'CVRが低ければ、必要な<span class="D">成約件数</span>はほぼ改善幅で決まる。幅を半分にするたびに<b>約4倍</b>。',
'人数ではなく<span class="D">成約件数</span>で考える。10%の改善なら1群約1,600件、<span class="A">200件</span>ではまるで足りない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var P=function(z){if(z<0)return 1-P(-z);var k=1/(1+.2316419*z);return 1-Math.exp(-z*z/2)*.3989422804*k*(.31938153+k*(-.356563782+k*(1.781477937+k*(-1.821255978+k*1.330274429))))};
var v=function(p){return p*(1-p)};
S.nf=function(n){return Math.round(n).toLocaleString('en-US')};
S.need=function(p,r){var q=p*(1+r),b=(p+q)/2;return Math.pow(1.959964*Math.sqrt(2*v(b))+.841621*Math.sqrt(v(p)+v(q)),2)/Math.pow(q-p,2)};
S.pw=function(n){var a=1.959964*Math.sqrt(2*v(.021)),s=Math.sqrt(v(.02)+v(.022)),d=.002*Math.sqrt(n);return P((d-a)/s)+P((-d-a)/s)};
// 場面1：0.2ポイントの差
var q=S.q=el('g',{},svg);S.b1=[[106,2,'a','A','従来 2.0%'],[214,2.2,'b','B','改善 2.2%']].map(function(p){tx(q,p[0]+20,186,p[4],p[3]+' b');return{h:62*p[1],r:el('rect',{x:p[0]-14,width:68,'class':'f'+p[2],'fill-opacity':.6},q)}});
el('line',{x1:70,x2:290,y1:168,y2:168,'class':'li','stroke-width':1.5},q);
S.gap=el('g',{},q);el('line',{x1:70,x2:290,y1:168-124,y2:168-124,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},S.gap);tx(S.gap,126,36,'この差を見つけたい','b');
S.q2=el('g',{},q);tx(S.q2,180,226,'1群 1万人（合計2万人）','h');tx(S.q2,180,258,'十分？　2倍いる？　8倍いる？','b');
// 場面2：1粒＝成約20件。A は n×2.0%、B は n×2.2%
var g=S.g=el('g',{},svg);S.dot=[];
[[30,81,'a'],[204,89,'b']].forEach(function(p,j){for(i=0;i<p[1];i++)S.dot.push({j:j,i:i,el:el('circle',{cx:p[0]+13.5*(i%10),cy:252-13*Math.floor(i/10),r:5,'class':'f'+p[2]},g)})});
el('line',{x1:14,x2:346,y1:261,y2:261,'class':'li','stroke-width':1.5},g);
S.la=tx(g,91,280,'','A b');S.lb=tx(g,265,280,'','B b');tx(g,346,30,'両側5%。1粒＝成約20件','s','end');
S.gn=tx(g,14,30,'','h','start');
el('rect',{x:14,y:92,width:332,height:12,style:'fill:var(--line)'},g);S.gb=el('rect',{x:14,y:92,height:12,'class':'fd'},g);
el('line',{x1:14+332*.8,x2:14+332*.8,y1:86,y2:110,'class':'li','stroke-width':2.5},g);tx(g,14+332*.8,80,'80%','b');S.gp=tx(g,14,80,'','D h','start');
// 場面3：1粒＝成約50件。人の帯だけが伸びる
var k=S.k=el('g',{},svg);tx(k,14,30,'相対10%の改善を80%の確率で見つける','b','start');
el('line',{x1:90,x2:300,y1:62,y2:62,'class':'li','stroke-width':3,'stroke-linecap':'round'},k);S.kc=el('circle',{cy:62,r:9,'class':'fa'},k);tx(k,78,67,'2%','','end');tx(k,316,67,'0.5%','','start');S.kt=tx(k,0,92,'','A b');
S.kb=el('rect',{x:14,y:112,height:80,rx:4,style:'fill:var(--line)'},k);S.kd=[];for(i=0;i<32;i++)S.kd.push(el('circle',{r:4,cy:124+18.7*(i%4),'class':'fd'},k));
S.kn=tx(k,14,216,'','h','start');tx(k,346,216,'帯の長さ＝人数','s','end');S.kc2=tx(k,14,252,'','D h','start');tx(k,14,276,'1粒＝成約50件。粒は32個のまま','s','start');
// 場面4・5：面積＝必要な成約件数（2.25px が 1辺1ぶん、6400件＝1辺180）
var e=S.e=el('g',{},svg);S.sq=el('rect',{x:16,'class':'fd','fill-opacity':.3},e);
S.gh=[[45,'20%'],[90,'10%','1,600件'],[180,'5%','6,400件']].map(function(p,j){var u=el('g',{},e);el('rect',{x:16,y:276-p[0],width:p[0],height:p[0],'class':'ld',fill:'none','stroke-width':2.5},u);
 if(j){tx(u,23,276-p[0]+19,p[1],'D b','start');tx(u,23,276-p[0]+36,p[2],'D','start')}else tx(u,66,271,p[1],'D b','start');return u});
S.e4=el('g',{},e);tx(S.e4,212,92,'見つけたい改善','','start');S.er=tx(S.e4,212,120,'','h','start');tx(S.e4,212,166,'成約の目安（1群）','','start');S.ec=tx(S.e4,212,194,'','D h','start');
tx(e,16,60,'面積＝必要な件数（両側5%、検出力80%）','s','start');
S.e5=el('g',{},e);el('rect',{x:16,y:276-180*Math.sqrt(200/6400),width:180*Math.sqrt(200/6400),height:180*Math.sqrt(200/6400),'class':'fa'},S.e5);
tx(S.e5,212,116,'件数の目安','','start');tx(S.e5,212,146,'16 ÷ 改善幅²','D h','start');tx(S.e5,212,246,'1万人の成約','','start');tx(S.e5,212,274,'200件','A h','start');
S.ea=el('line',{x1:206,x2:52,y1:262,y2:262,'class':'la','stroke-width':1.5,'stroke-dasharray':'3 3'},S.e5);
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.q,1-s(t,5.1,5.5));S.b1.forEach(function(b,i){var h=b.h*s(t,.2+.4*i,1.3+.4*i);b.r.setAttribute('height',h);b.r.setAttribute('y',168-h)});op(S.gap,s(t,1.8,2.3));op(S.q2,s(t,2.8,3.4));
// 人数を増やす
op(S.g,io(t,5.4,5.9,14.1,14.5));var n=10000*s(t,5.9,7.3)+70682*Math.pow(s(t,8.9,13),1.3),a=n*.02,b=n*.022,p=n>0?S.pw(n):0;
S.dot.forEach(function(d){op(d.el,Math.max(0,Math.min(1,Math.round((d.j?b:a)/20)-d.i)))});
S.la.textContent='2.0%：'+S.nf(a)+'件';S.lb.textContent='2.2%：'+S.nf(b)+'件';S.gn.textContent='1群 '+(n/10000).toFixed(1)+'万人';
S.gb.setAttribute('width',(332*p*s(t,6.6,7.3)).toFixed(1));S.gp.textContent='有意になる確率 '+(100*p).toFixed(0)+'%';op(S.gp,s(t,7,7.4));
// CVR 2% → 0.5%
op(S.k,io(t,14.6,15.1,21.1,21.5));var q=s(t,16.4,19.6),c=.02*Math.pow(.25,q),N=S.need(c,.1),w=N/1000,x=90+210*q;
S.kc.setAttribute('cx',x);S.kt.setAttribute('x',x);S.kt.textContent='CVR '+(100*c).toFixed(1)+'%';S.kb.setAttribute('width',w.toFixed(1));
S.kd.forEach(function(d,i){d.setAttribute('cx',(14+w*(Math.floor(i/4)+.5)/8).toFixed(1))});
S.kn.textContent='1群 約'+(N/10000).toFixed(1)+'万人';S.kc2.textContent='成約 約'+S.nf(Math.round(N*c/100)*100)+'件';
// 改善幅 20% → 10% → 5%：辺が2倍、面積が4倍
var f=t>28.3,r=.2*Math.pow(.5,s(t,23,24.3)+s(t,25.4,26.9)),L=180*.05/r;
op(S.e,io(t,21.6,22.1,28.2,28.5)+s(t,28.6,29.1));if(f)L=90;
S.sq.setAttribute('width',L);S.sq.setAttribute('height',L);S.sq.setAttribute('y',276-L);
S.er.textContent=(100*r).toFixed(r>.1999||Math.abs(r-.1)<1e-6||r<.05001?0:1)+'%';S.ec.textContent=S.nf(16/r/r)+'件';op(S.e4,f?0:1);op(S.e5,f?s(t,29.2,29.8):0);
op(S.gh[0],f?0:s(t,22.2,22.6));op(S.gh[1],f?1:s(t,24.2,24.6));op(S.gh[2],f?1:s(t,26.8,27.2))}});
/* aria: 約33秒のアニメーション。8店舗の旧と新の売上は38万円から203万円まで散らばり、5万円の差は見えない。店ごとに旧を0にそろえると店の大きさが消え、平均5万円、標準偏差2.8万円の差だけが残る。差を測るものさしの目盛りが29万円から1万円に縮み、t値は0.17から5.0になる。 */
Teaser.start({day:126,bounds:[0,5.4,14.6,21.6,28.8,33.5],gate:5,
captions:[
'8店舗で<span class="A">旧接客</span>と<span class="B">新接客</span>を1週間ずつ。同じ16個の数字なのに、比べ方で<span class="D">p値</span>が違う。どちらを信じる？',
'各店の<span class="A">旧</span>を0にそろえると、<b>店の大きさが消える</b>。残るのは、店ごとの<span class="D">差</span>だけ。',
'<span class="D">5万円の差</span>は同じ。測る<b>目盛り</b>から店の大きさが抜けて、29万円から1万円に縮んだ。',
'全店で新が後だと、<span class="D">差</span>に季節が混ざる。<b>順番を店ごとに抽選</b>すれば、平均的には打ち消し合う。',
'同じ店の2つの数字は独立でない。<b>先に引き算</b>して、残った<span class="D">差</span>を検定する。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
S.o=[52,118,75,203,91,164,38,139];S.d=[4,7,2,9,5,8,1,4]; // 本文の8店舗（旧の平均110・標準偏差56.8、差の平均5・標準偏差2.83）
var sd=S.sd=function(a){var m=0,v=0;a.forEach(function(x){m+=x/a.length});a.forEach(function(x){v+=(x-m)*(x-m)});return Math.sqrt(v/(a.length-1))};
S.s0=sd(S.o);S.se2=Math.sqrt((S.s0*S.s0+Math.pow(sd(S.o.map(function(x,i){return x+S.d[i]})),2))/8);S.se1=sd(S.d)/Math.sqrt(8);
// 場面1・2・5 共通の点
var g=S.g=el('g',{},svg);
S.zero=el('line',{x1:44,x2:44,y1:32,y2:218,'class':'la','stroke-width':2},g);
S.mean=el('line',{x1:44+26*5,x2:44+26*5,y1:32,y2:218,'class':'ld','stroke-width':2,'stroke-dasharray':'5 4'},g);
S.ax=el('path',{d:'M44,218H352','class':'li',fill:'none','stroke-width':1.5},g);
S.k1=[0,100,200].map(function(v){return tx(g,44+1.42*v,235,v==200?'200万円':v+'','s')});S.k2=[0,5,10].map(function(v){return tx(g,44+26*v,235,v?'+'+v:'0','s')});
S.un=tx(g,352,235,'万円','s','end');
S.row=S.o.map(function(v,i){var o={};o.t=tx(g,8,49+23*i,'店'+(i+1),'s','start');o.l=el('line',{'class':'ld','stroke-width':4,'stroke-linecap':'round'},g);
o.a=el('circle',{r:5.5,'class':'fa'},g);o.b=el('circle',{r:5.5,'class':'fb'},g);return o});
S.q=el('g',{},g);
tx(S.q,44,42,'旧接客　平均110万円','A b','start');tx(S.q,44,102,'新接客　平均115万円','B b','start');
tx(S.q,180,170,'1点＝1店の1週間の売上（右ほど多い）','s');S.q1=el('g',{},g);tx(S.q1,8,226,'2つの群として比べる','','start');tx(S.q1,352,229,'p = 0.87','D h','end');
S.q2=el('g',{},g);tx(S.q2,8,266,'店ごとに差を取る','','start');tx(S.q2,352,269,'p = 0.0016','D h','end');
S.big=tx(g,180,262,'','h');S.bs=tx(g,180,287,'','b');
S.end=el('g',{},g);tx(S.end,180,264,'差を取る　p = 0.0016','D h');tx(S.end,180,288,'2つの群のまま　p = 0.87','s');
// 場面3：ものさし
var r=S.r=el('g',{},svg);
S.rh=[tx(r,180,34,'店の大きさまで入った目盛り','b'),tx(r,180,34,'店ごとの差だけの目盛り','b')];
el('rect',{x:36,y:60,width:50,height:18,'class':'fd'},r);tx(r,96,75,'差 5万円','D b','start');
S.ru=el('path',{'class':'li',fill:'none','stroke-width':2},r);S.rt=tx(r,36,130,'','b','start');
S.eq=tx(r,180,178,'','D h');
S.T=function(t){return 34+54*t};
el('line',{x1:20,x2:346,y1:236,y2:236,'class':'li','stroke-width':1.5},r);
el('rect',{x:S.T(2.365),y:214,width:346-S.T(2.365),height:22,'class':'fd','fill-opacity':.2},r);
[0,1,2,3,4,5].forEach(function(v){tx(r,S.T(v),253,v+'','s')});tx(r,346,281,'差の検定の5%の線 2.365（自由度7）','b','end');tx(r,346,206,'有意','D b','end');tx(r,20,281,'t値','D b','start');
el('line',{x1:S.T(2.365),x2:S.T(2.365),y1:210,y2:262,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 3'},r);
S.pt=el('circle',{cy:225,r:8,'class':'fd'},r);
// 場面4：順番の抽選
var c=S.c=el('g',{},svg);tx(c,62,26,'1週目','b');tx(c,122,26,'2週目','b');tx(c,122,43,'季節で＋3','s');tx(c,178,43,'新−旧','D b','start');
S.f=[0,1,1,0,1,0,0,1];S.w=S.f.map(function(f,i){var y=66+22*i,o={y:y};tx(c,8,y+4,'店'+(i+1),'s','start');
o.b=el('rect',{x:178,y:y-7,height:14,'class':'fd','fill-opacity':.6},c);o.n=tx(c,0,y+5,'','D b','start');
o.c=['a','b'].map(function(k){var g=el('g',{},c);el('circle',{r:9.5,'class':'f'+k},g);el('text',{y:4.5,'text-anchor':'middle',style:'font-size:12.5px;fill:var(--bg)'},g,k=='a'?'旧':'新');return g});return o});
el('line',{x1:178+16*5,x2:178+16*5,y1:50,y2:232,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 3'},c);tx(c,178+16*5,43,'本当の効果 5','s','start');
S.cm=tx(c,180,262,'','D h');tx(c,180,287,'例：2週目は全店＋3万円、抽選で4店ずつに分かれた場合','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
var e5=s(t,29.2,29.8),p=s(t,5.8,6.8),m=s(t,7.8,10.2),z=s(t,11,12.4),L=44,k=Math.exp(Math.log(1.42)+(Math.log(26)-Math.log(1.42))*z);
op(S.g,1-s(t,14.5,15)+e5);
op(S.q,1-s(t,5.4,5.8));op(S.q1,s(t,1.8,2.4)*(1-s(t,5.4,5.8)));op(S.q2,s(t,3,3.6)*(1-s(t,5.4,5.8)));
S.row.forEach(function(o,i){var y=44+23*i,ya=66+(y-66)*p,yb=126+(y-126)*p,q=s(t,.2+.1*i,.7+.1*i),a=L+k*(S.o[i]*(1-m)),b=a+k*S.d[i];
o.a.setAttribute('cx',a);o.a.setAttribute('cy',ya);o.b.setAttribute('cx',b);o.b.setAttribute('cy',yb);op(o.a,q*(p<.5?.8:1));op(o.b,q*(p<.5?.8:1));
o.l.setAttribute('x1',a);o.l.setAttribute('x2',b);o.l.setAttribute('y1',y);o.l.setAttribute('y2',y);op(o.l,s(p,.9,1));op(o.t,p)});
var ax=s(t,6.2,6.8);op(S.ax,ax);op(S.un,s(t,12.1,12.6));S.k1.forEach(function(e){op(e,ax*(1-s(t,10.8,11.1)))});S.k2.forEach(function(e){op(e,s(t,12.1,12.6))});
op(S.zero,s(t,9.6,10.2));op(S.mean,s(t,12.4,12.9));
var v=S.s0*(1-m),fin=t>11;S.big.textContent=fin?'差の標準偏差 2.8万円':(m>0?'旧の点のばらつき ':'店どうしの標準偏差 ')+v.toFixed(0)+'万円';S.big.setAttribute('class',fin?'D h':'h');
op(S.big,fin?(t>20?0:s(t,12.4,12.9)):s(t,6.6,7.1)*(1-s(t,10.7,11)));
S.bs.textContent=fin?'差の平均は 5万円、8店ともプラス':'5万円の差は、この中に埋もれる';op(S.bs,fin?(t>20?0:s(t,12.7,13.2)):s(t,6.6,7.1)*(1-s(t,7.6,8)));op(S.end,e5);
// ものさし
op(S.r,io(t,15,15.5,21.4,21.8));var w=s(t,16.8,19),se=Math.exp(Math.log(S.se2)*(1-w)+Math.log(S.se1)*w),d='M36,96H336',x;
for(x=0;x<=300;x+=10*se)d+='M'+(36+x).toFixed(1)+',86V96';S.ru.setAttribute('d',d);
S.rt.textContent='1目盛り ＝ 平均の差の誤差 '+(se>9.95?se.toFixed(0):se.toFixed(1))+'万円';S.eq.textContent='5 ÷ '+se.toFixed(1)+' ＝ '+(5/se).toFixed(2);S.pt.setAttribute('cx',S.T(5/se));
op(S.rh[0],1-s(t,16.8,17.3));op(S.rh[1],s(t,18.4,19));
// 順番
op(S.c,io(t,21.8,22.3,28.6,29));var sum=0;S.w.forEach(function(o,i){var a=24+.35*[0,0,1,0,2,0,0,3][i],u=S.f[i]*s(t,a,a+.9),D=5+3*(1-2*u);sum+=D/8;
var h=8*Math.sin(Math.PI*u);o.c[0].setAttribute('transform','translate('+(62+60*u)+','+(o.y-h)+')');o.c[1].setAttribute('transform','translate('+(122-60*u)+','+(o.y+h)+')');
o.b.setAttribute('width',16*D);o.n.setAttribute('x',184+16*D);o.n.textContent='＋'+D.toFixed(0)});
S.cm.textContent='差の平均 '+sum.toFixed(1)+'万円'}});
/* aria: 約34秒のアニメーション。旧プラン80人と新プラン20人の平均は同じだが、新のばらつきを1倍から3倍に広げると、5%のはずの等分散のt検定の誤報が100回中25回に増える。検定の分散は人数の割合で混ぜるのに、平均の差のぶれは人数の少ない群で決まるため。ウェルチの検定なら人数の配分によらずほぼ5%のまま。 */
Teaser.start({day:127,bounds:[0,5.4,13.8,21.4,29.4,34],gate:5,
captions:[
'<span class="B">新プラン20人</span>と<span class="A">旧プラン80人</span>。平均は同じ、標準偏差は新が3倍。t検定（5%）の<span class="D">誤報</span>は何%？',
'<span class="B">新</span>のばらつきを広げていくと、本当は差がないのに、<span class="D">誤報</span>が5回から<b>25回</b>へ増える。',
'検定は分散を<b>人数の割合</b>で混ぜる。でも平均の差のぶれをほぼ決めるのは、<b>人数の少ない</b><span class="B">新</span>のほう。',
'等分散の<span class="D">t検定</span>は、人数の配分で誤報が大きく変わる。<b>ウェルチ</b>なら、どの配分でもほぼ5%。',
'少ない群のばらつきが大きいと、等分散のt検定は<span class="D">誤報</span>を量産する。平均の差は<b>最初からウェルチ</b>で。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 正規分布の分位点（80人・20人を等確率の代表点で並べる）
function q(p){var a=-6,b=6,k,m,z,s,x;for(k=0;k<40;k++){m=(a+b)/2;s=0;z=m/60;for(x=0;x<60;x++)s+=Math.exp(-Math.pow((x+.5)*z,2)/2)*z;if(.5+s*.39894228<p)a=m;else b=m}return a}
S.dots=function(P,r){return P.map(function(p){return 'M'+(p[0]-r).toFixed(1)+','+p[1].toFixed(1)+'a'+r+','+r+' 0 1 0 '+2*r+',0a'+r+','+r+' 0 1 0 '+(-2*r)+',0'}).join('')};
// 等分散の t 検定の本当の誤り率（%）。20人対80人で新の標準偏差が1〜3倍（0.2刻み）／3倍のとき新が10〜90人（5人刻み）。数値積分の値
S.R=[5,7.9,10.8,13.5,15.9,18.1,19.9,21.5,22.9,24.1,25.1];S.M=[36.7,30.5,25.1,20.4,16.3,12.8,9.8,7.3,5.2,3.5,2.2,1.3,.7,.3,.1,0,0];
S.ip=function(T,u){var k=Math.max(0,Math.min(T.length-2,Math.floor(u)));return T[k]+(T[k+1]-T[k])*(u-k)};
// 場面1・2：人の点
var g=S.g=el('g',{},svg),pile={},P=[];S.z=[];
for(i=0;i<80;i++){var x=180+17*q((i+.5)/80),b=Math.round((x-180)/6.2),n=pile[b]=(pile[b]||0)+1;P.push([180+6.2*b,97-6*n])}
for(i=0;i<20;i++)S.z.push(q((i+.5)/20)*1.03);
el('path',{d:S.dots(P,2.7),'class':'fa'},g);el('path',{d:'M20,97H340M20,152H340','class':'li','stroke-width':1.2},g);
S.nw=el('path',{'class':'fb'},g);el('line',{x1:180,x2:180,y1:22,y2:158,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
tx(g,20,60,'旧 80人','A b','start');S.nl=tx(g,20,116,'新 20人','B b','start');tx(g,346,38,'平均は同じ','s','end');S.sd=tx(g,346,116,'','B b','end');
S.q=el('g',{},g);tx(S.q,180,196,'「差がある」と誤って言う確率は？','b');
[[66,'1%？'],[180,'5%？'],[294,'25%？']].forEach(function(r){tx(S.q,r[0],236,r[1],'D h')});tx(S.q,180,270,'等分散を仮定するふつうの t検定、有意水準5%','s');
// 100回のテスト
var r=H.rng(11),o=[];for(i=0;i<100;i++)o.push([r(),i]);o.sort(function(a,b){return a[0]-b[0]});
S.v=el('g',{},g);S.lot=[];o.forEach(function(p,k){j=p[1];S.lot[k]=el('circle',{cx:18+13.5*(j%25),cy:188+14*Math.floor(j/25),r:5},S.v)});
S.cn=tx(S.v,180,268,'','D h');tx(S.v,180,290,'1粒 ＝ 1回のテスト（本当は差がない。平均的な回数）','s');
// 場面3：面積＝割合×分散
var c=S.c=el('g',{},svg);S.X0=40;S.W=280;S.u=20;
S.ch=[tx(c,180,28,'検定の分散：重みは人数の割合','b'),tx(c,180,28,'平均の差のぶれ：重みは人数の逆数','b')];
S.r1=el('rect',{y:236-9*S.u,height:9*S.u,x:S.X0,'class':'fb lb','fill-opacity':.3,'stroke-width':1.5},c);S.r2=el('rect',{y:236-S.u,height:S.u,'class':'fa la','fill-opacity':.3,'stroke-width':1.5},c);
S.t1=tx(c,0,0,'新','B b');S.t2=tx(c,0,231,'旧','A b');S.w1=tx(c,0,254,'','B b');S.w2=tx(c,0,254,'','A b');
S.gl=el('line',{x1:S.X0,x2:S.X0+S.W,y1:236-2.6*S.u,y2:236-2.6*S.u,'class':'li','stroke-width':2,'stroke-dasharray':'5 4'},c);
S.ml=el('line',{x1:S.X0,x2:S.X0+S.W,'class':'ld','stroke-width':4},c);S.mt=tx(c,0,0,'','D h');S.gt=tx(c,S.X0+8,236-2.6*S.u+18,'検定の想定 2.6','','start');
tx(c,34,236-9*S.u+12,'9','s','end');tx(c,34,236-S.u+5,'1','s','end');tx(c,180,284,'高さ＝分散（旧は1、新は3²＝9）、幅＝重み','s');
// 場面4：配分
var a=S.a=el('g',{},svg);S.AX=function(m){return 50+2.9*m};S.AY=function(v){return 196-4*v};
el('path',{d:'M50,40V196H346',fill:'none','class':'li','stroke-width':1.5},a);tx(a,8,28,'誤報の割合（合計100人、標準偏差は新が3倍）','b','start');
[0,5,20,30].forEach(function(v){tx(a,44,S.AY(v)+4,v+'%','s','end')});
var d='';for(i=0;i<17;i++)d+=(i?'L':'M')+S.AX(10+5*i).toFixed(1)+','+S.AY(S.M[i]).toFixed(1);
el('path',{d:d,fill:'none','class':'ld','stroke-width':3},a);el('line',{x1:50,x2:340,y1:S.AY(5),y2:S.AY(5),'class':'li','stroke-width':3},a);
tx(a,94,54,'← 新機能を10%の人に出すA/Bテスト','s','start');tx(a,340,S.AY(5)-9,'ウェルチ 5.0%','b','end');S.av=el('line',{y2:224,'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 3'},a);S.ap=el('circle',{r:7.5,'class':'fd'},a);S.at=tx(a,0,0,'','D h','start');
S.b1=el('rect',{x:50,y:224,height:22,'class':'fb','fill-opacity':.75},a);S.b2=el('rect',{y:224,height:22,'class':'fa','fill-opacity':.75},a);
S.bt=tx(a,50,270,'','B b','start');S.bu=tx(a,340,270,'','A b','end');
// 場面5
var e=S.e=el('g',{},svg);[['等分散の t検定','誤報 25回',25,'D h'],['ウェルチ','誤報 5回',5,'D h']].forEach(function(v,k){var A=[],B=[],x0=24+172*k;tx(e,x0+70,52,v[0],'b');
o.forEach(function(p,n){j=p[1];(n<v[2]?A:B).push([x0+7+14*(j%10),76+14*Math.floor(j/10)])});
el('path',{d:S.dots(B,5),style:'fill:var(--line)'},e);el('path',{d:S.dots(A,5),'class':'fd'},e);tx(e,x0+70,242,v[1],v[3])});
tx(e,180,276,'差がないテスト100回（新20人・旧80人、標準偏差3倍）','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i;
op(S.g,s(t,.1,.6)*(1-s(t,13.7,14.2)));
var sd=t<5.4?3:3-2*s(t,5.5,6.2)+2*s(t,7,11.6);
S.nw.setAttribute('d',S.dots(S.z.map(function(z,i){return[180+17*sd*z,147-7*((i*3)%4)]}),3.5));
S.sd.textContent='標準偏差 '+sd.toFixed(1)+'倍';op(S.nl,1);op(S.sd,s(t,1,1.6));
op(S.q,s(t,2,2.6)*(1-s(t,5.4,5.8)));op(S.v,s(t,6,6.5));
var r=S.ip(S.R,(sd-1)/.2),n=Math.round(r);S.lot.forEach(function(e,k){if(k<n){e.setAttribute('class','fd');e.removeAttribute('style')}else{e.removeAttribute('class');e.setAttribute('style','fill:var(--line)')}});
S.cn.textContent='誤報 100回中 '+n+'回';
// 面積：重みが 20:80 から 80:20 へ
op(S.c,io(t,14.2,14.7,21.3,21.7));var w=.2+.6*s(t,16.6,18.8),x=S.X0+S.W*w,m=9*w+1-w,y=236-S.u*m;
S.r1.setAttribute('width',S.W*w);S.r2.setAttribute('x',x);S.r2.setAttribute('width',S.W*(1-w));
S.t1.setAttribute('x',S.X0+S.W*w/2);S.t1.setAttribute('y',78);S.t2.setAttribute('x',x+S.W*(1-w)/2);
S.w1.setAttribute('x',S.X0+S.W*w/2);S.w2.setAttribute('x',x+S.W*(1-w)/2);S.w1.textContent=(100*w).toFixed(0)+'%';S.w2.textContent=(100-100*w).toFixed(0)+'%';
S.ml.setAttribute('y1',y);S.ml.setAttribute('y2',y);op(S.ml,s(t,15.2,15.8));op(S.mt,s(t,15.2,15.8));S.mt.textContent='混ぜると '+m.toFixed(1);
S.mt.setAttribute('x',240-90*s(w,.4,.7));S.mt.setAttribute('y',y-10+34*s(w,.4,.7));
op(S.ch[0],1-s(t,16.6,17));op(S.ch[1],s(t,17.6,18.1));op(S.gl,s(t,17,17.6));op(S.gt,s(t,18.8,19.3));
// 配分
op(S.a,io(t,21.8,22.3,29.3,29.7));var M=20+30*s(t,23.6,25)+30*s(t,25.8,27.2),v=S.ip(S.M,(M-10)/5),X=S.AX(M),Y=S.AY(v);
S.ap.setAttribute('cx',X);S.ap.setAttribute('cy',Y);S.av.setAttribute('x1',X);S.av.setAttribute('x2',X);S.av.setAttribute('y1',Y);S.at.setAttribute('x',X+12-70*s(M,60,78));S.at.setAttribute('y',Y-10-42*s(M,30,45));S.at.textContent=(v>9.95?v.toFixed(0):v.toFixed(1))+'%';
S.b1.setAttribute('width',2.9*M);S.b2.setAttribute('x',50+2.9*M);S.b2.setAttribute('width',290-2.9*M);S.bt.textContent='新 '+M.toFixed(0)+'人';S.bu.textContent='旧 '+(100-M).toFixed(0)+'人';
op(S.e,s(t,29.8,30.5))}});
/* aria: 約34秒のアニメーション。指数分布のデータで、人数を10人から1000人に増やすと平均のt検定の誤報は5%のままなのに、分散のF検定は23%から32%へ上がる。指数分布では1人の大口の2乗が分散の値を左右し、想定の2倍ぶれるため。裾が重いほど誤報は増え、売上データでは67%になる。最後は大波の中で大型船が安定し、手こぎボートが大きく傾く。 */
Teaser.start({day:128,bounds:[0,5.4,13,21,29.2,34],gate:5,
captions:[
'ばらつきを比べる<span class="D">F検定</span>。指数分布のデータだと、1群10人で誤報23%。1000人なら直る？',
'指数分布では、<span class="A">平均のt検定</span>はほぼ5%のまま。<span class="D">F検定</span>は人数とともに悪くなり、<b>33%</b>へ。',
'分散は「外れの2乗」の平均。<span class="D">裾の重いデータ</span>では、<b>1人の大口</b>で値が大きく動く。',
'F検定の線は、<span class="A">正規分布のぶれ</span>で決め打ち。<span class="D">裾が重い</span>と、線の外にはみ出す分が増えていく。',
'<span class="A">大型船</span>の出港を<span class="D">手こぎボート</span>で確かめない。等分散の確認はやめて、<b>最初からウェルチ</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k;
// 場面1・2：人数と誤報率。指数分布の2群（真の差なし）、4万〜40万回のシミュレーションの値。右端の極限は 2{1−Φ(0.98)}=32.7%
var g=S.g=el('g',{},svg);S.N=[10,20,30,50,100,200,1000];S.F=[23.2,26.6,28.3,29.6,31.2,31.8,32.3];S.Tt=[4.4,4.7,4.8,4.9,4.9,5,5];
var X=S.X=function(n){return 62+128*Math.log10(n/10)},Y=S.Y=function(v){return 240-5.4*v};
el('path',{d:'M50,44V240H350',fill:'none','class':'li','stroke-width':1.5},g);tx(g,8,28,'誤報の割合（本当はばらつきも平均も同じ）','b','start');
el('line',{x1:50,x2:350,y1:Y(5),y2:Y(5),'class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},g);tx(g,44,Y(5)+4,'5%','s','end');tx(g,44,244,'0%','s','end');
[[10,'10人'],[100,'100人'],[1000,'1000人']].forEach(function(v){tx(g,X(v[0]),258,v[1],'s')});tx(g,180,283,'1群の人数（データは指数分布）','s');
S.q=el('g',{},g);S.qa=[[14],[23.2],[32]].map(function(v){el('path',{d:'M112,'+(Y(23.2)+.4*(Y(v[0])-Y(23.2)))+'L'+(v[0]===23.2?190:184)+','+Y(v[0]),fill:'none','class':'ld','stroke-width':2.5,'stroke-dasharray':'5 5'},S.q);return 0});
tx(S.q,200,Y(32)+5,'もっと悪くなる？','','start');tx(S.q,200,Y(23.2)+5,'変わらない？','','start');tx(S.q,200,Y(14)+5,'5%へ向かう？','','start');
S.p0=el('circle',{cx:X(10),cy:Y(23.2),r:7,'class':'fd'},g);S.n0=tx(g,58,Y(23.2)-14,'23%','D h','start');
S.li=el('line',{x1:50,x2:350,y1:Y(32.7),y2:Y(32.7),'class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},g);S.lt=tx(g,44,Y(32.7)+4,'33%','s','end');
S.fl=el('path',{fill:'none','class':'ld','stroke-width':3.5},g);S.tl=el('path',{fill:'none','class':'la','stroke-width':3.5},g);
S.fp=el('circle',{r:7,'class':'fd'},g);S.tp=el('circle',{r:7,'class':'fa'},g);
S.fn=tx(g,0,0,'','D h');S.fw=tx(g,350,Y(23),'F検定（分散）','D b','end');S.tw=tx(g,350,Y(5)-16,'t検定（平均）','A b','end');
// 場面3：2乗の面積。20人ずつの標本を8回とり直す
var c=S.c=el('g',{},svg);S.K=8;
S.set=[['a','正規分布の20人',321,24,86],['d','指数分布の20人（裾が重い）',7221,114,190]].map(function(v,m){var r=H.rng(v[2]),o={D:[],V:[],y:v[4],e:[]};
for(k=0;k<S.K;k++){var w=[],s=0,q=0;for(j=0;j<20;j++){var a=r(),b=r(),x=m?-Math.log(1-a):Math.sqrt(-2*Math.log(1-a))*Math.cos(2*Math.PI*b);w.push(x);s+=x/20}w=w.map(function(x){return Math.abs(x-s)});w.forEach(function(x){q+=x*x/19});o.D.push(w);o.V.push(q)}
tx(c,14,v[3],v[1],v[0].toUpperCase()+' b','start');for(j=0;j<20;j++)o.e.push(el('rect',{'class':'f'+v[0]+' l'+v[0],'fill-opacity':.35,'stroke-width':1},c));
o.t=tx(c,346,v[3],'',v[0].toUpperCase()+' h','end');return o});
tx(c,14,218,'分散の値（本当はどちらも 1）','s','start');S.U=function(v){return 30+100*v};
el('path',{d:'M30,274H350',fill:'none','class':'li','stroke-width':1.5},c);[0,1,2,3].forEach(function(v){tx(c,S.U(v),291,v+'','s')});
el('line',{x1:S.U(1),x2:S.U(1),y1:226,y2:274,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 3'},c);
S.set.forEach(function(o,m){o.p=o.V.map(function(v){return el('circle',{cx:S.U(v),cy:m?260:240,r:6,'fill-opacity':.7,'class':m?'fd':'fa'},c)})});
// 場面4：想定のつりがねと実際のつりがね
var b=S.b=el('g',{},svg),Z=S.Z=function(z){return 180+28*z};
el('path',{d:'M12,196H348',fill:'none','class':'li','stroke-width':1.5},b);
S.G=function(s,a,e){var n=60;return H.curve(function(x){var z=(x-180)/28/s;return 196-128/s*Math.exp(-z*z/2)},a,e,n)};
S.bl=el('path',{d:S.G(1,40,320),fill:'none','class':'la','stroke-width':2,'stroke-dasharray':'5 4'},b);
S.tL=el('path',{'class':'fd','fill-opacity':.5},b);S.tR=el('path',{'class':'fd','fill-opacity':.5},b);S.br=el('path',{fill:'none','class':'ld','stroke-width':3},b);
[-1.96,1.96].forEach(function(z){el('line',{x1:Z(z),x2:Z(z),y1:86,y2:206,'class':'li','stroke-width':2},b);tx(b,Z(z),221,z<0?'−1.96':'＋1.96','s')});
tx(b,346,66,'F検定が引く線','b','end');el('path',{d:'M296,72L'+(Z(1.96)+5)+',92',fill:'none','class':'li','stroke-width':1.2},b);
tx(b,14,66,'正規分布なら','A b','start');el('path',{d:'M106,64L160,82',fill:'none','class':'la','stroke-width':1.2},b);
S.bn=['正規分布','指数分布','売上データ（0円が90%）'].map(function(v){return tx(b,180,28,v,'D b')});tx(b,180,240,'横：2つの分散の開き（正規分布のぶれ＝1）','s');S.be=tx(b,180,268,'','D h');tx(b,180,290,'線からはみ出す割合、人数が多いときの行き先','s');
// 場面5：船とボート
var e=S.e=el('g',{},svg);S.wv=function(x){return 196+11*Math.sin(x/17)};
S.sp=el('g',{},e);el('path',{d:'M-78,0H78L62,40H-64z','class':'fa'},S.sp);el('path',{d:'M-46,-24H34V-3H-46zM-30,-46H14V-27H-30zM-8,-70H8V-49H-8z','class':'fa','fill-opacity':.7},S.sp);
S.bt=el('g',{},e);el('path',{d:'M-26,-7H26L17,8H-17z','class':'fd'},S.bt);el('path',{d:'M0,-9V-20M0,-16L22,2',fill:'none','class':'ld','stroke-width':4,'stroke-linecap':'round'},S.bt);el('circle',{cx:0,cy:-27,r:6.5,'class':'fd'},S.bt);
S.w=el('path',{style:'fill:var(--line)'},e);S.wl=el('path',{fill:'none','class':'li','stroke-width':2},e);
tx(e,112,82,'t検定（平均）','A b');tx(e,112,60,'ほぼ5%','A h');tx(e,282,112,'F検定（分散）','D b');tx(e,282,90,'33%へ','D h');
tx(e,180,250,'波 ＝ 正規分布からのずれ（数値は指数分布）','b');tx(e,180,276,'人数を増やしても、F検定の誤報は直らない','');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y;
op(S.g,s(t,.1,.6)*(1-s(t,12.9,13.4)));op(S.p0,s(t,.8,1.3)*(1-s(t,6,6.2)));op(S.n0,s(t,.8,1.3)*(1-s(t,5.6,6)));op(S.q,s(t,2,2.8)*(1-s(t,5.4,5.9)));
var u=2*s(t,6.4,11),n=10*Math.pow(10,u),f=function(T,m){for(var i=0;i<S.N.length-2&&m>S.N[i+1];i++);var a=Math.log(m/S.N[i])/Math.log(S.N[i+1]/S.N[i]);return T[i]+(T[i+1]-T[i])*a},dF='',dT='',i,m;
for(i=0;i<=40;i++){m=Math.pow(10,1+u*i/40);dF+=(i?'L':'M')+X(m).toFixed(1)+','+Y(f(S.F,m)).toFixed(1);dT+=(i?'L':'M')+X(m).toFixed(1)+','+Y(f(S.Tt,m)).toFixed(1)}
var on=s(t,5.9,6.3),v=f(S.F,n);S.fl.setAttribute('d',dF);S.tl.setAttribute('d',dT);[S.fl,S.tl,S.fp,S.tp,S.fn].forEach(function(e){op(e,on)});
S.fp.setAttribute('cx',X(n));S.fp.setAttribute('cy',Y(v));S.tp.setAttribute('cx',X(n));S.tp.setAttribute('cy',Y(f(S.Tt,n)));
S.fn.textContent=v.toFixed(0)+'%';S.fn.setAttribute('x',X(n));S.fn.setAttribute('y',Y(v)+30);op(S.fw,s(t,7.4,8));op(S.tw,s(t,7.4,8));op(S.li,s(t,10.8,11.4));op(S.lt,s(t,10.8,11.4));
// 標本をとり直す
op(S.c,io(t,13.4,13.9,20.9,21.3));var P=.78,w=Math.max(0,Math.min(S.K-1,(t-14)/P)),a=Math.floor(w),q=s(w-a,.55,1),b=Math.min(S.K-1,a+1);
S.set.forEach(function(o){var x=14,V=o.V[a]+(o.V[b]-o.V[a])*q;o.e.forEach(function(e,j){var z=13*(o.D[a][j]+(o.D[b][j]-o.D[a][j])*q);e.setAttribute('x',x.toFixed(1));e.setAttribute('y',(o.y-z).toFixed(1));e.setAttribute('width',z.toFixed(1));e.setAttribute('height',z.toFixed(1));x+=z+3});
o.t.textContent='分散 '+V.toFixed(2);o.p.forEach(function(e,k){op(e,s(w,k-.45,k+.02)*(t>13.9?1:0))})});
// つりがね
op(S.b,io(t,21.3,21.8,29.1,29.5));var k1=s(t,22.8,24.2),k2=s(t,26,27.4),K=6*k1+35.6*k2,sd=Math.sqrt(1+K/2);
S.br.setAttribute('d',S.G(sd,12,348));S.tR.setAttribute('d',S.G(sd,S.Z(1.96),348)+'V196H'+S.Z(1.96)+'z');S.tL.setAttribute('d',S.G(sd,S.Z(-1.96),12)+'V196H'+S.Z(-1.96)+'z');
var z=1.96/sd,A=0,N=60;for(i=0;i<N;i++)A+=Math.exp(-Math.pow((i+.5)*z/N,2)/2)*z/N;S.be.textContent='誤報 '+(100*(1-2*A*.39894228)).toFixed(0)+'%';
op(S.bn[0],1-s(t,22.8,23.2));op(S.bn[1],s(t,23.6,24.1)*(1-s(t,26,26.4)));op(S.bn[2],s(t,26.8,27.3));
// 船とボート：最後の1秒で静止
op(S.e,s(t,29.5,30.1));var ph=2.2*Math.min(1,Math.max(0,(t-29.4)/3.6)),h=s(t,29.8,32.4);ph=ph*ph*(3-2*ph/2.2)/2.2;
var W=function(x){return 200+(2+11*h)*Math.sin((x-282)/15-ph*3+2.2*3)},d='M8,224',x;for(x=8;x<=352;x+=4)d+='L'+x+','+W(x).toFixed(1);S.w.setAttribute('d',d+'V224z');S.wl.setAttribute('d',d.replace('M8,224L','M'));
var sl=Math.atan2(W(290)-W(274),16)*180/Math.PI;S.bt.setAttribute('transform','translate(282,'+(W(282)-5).toFixed(1)+') rotate('+sl.toFixed(1)+')');S.sp.setAttribute('transform','translate(112,168)')}});
/* aria: 約34秒のアニメーション。5つのデータに自由に合わせた山と、平均を9に固定した山を比べる。固定した側が幅を広げて言い訳しても、尤度は最高の11分の1まで。5%の境目は5人で約15分の1、100人で約7分の1と動くので、同じ10分の1でも5人では有意でなく、100人では有意になる。 */
Teaser.start({day:129,bounds:[0,5.4,14.4,21.6,29,34],gate:5,
captions:[
'<span class="D">帰無仮説</span>をどう弁護しても、尤度は<span class="A">いちばん合うモデル</span>の10分の1。有意なのは5人、100人？',
'<span class="D">平均を9に固定した山</span>にできる言い訳は、幅を広げること。それでも尤度は<b>11分の1まで</b>。',
'有意になる<b>境目</b>は人数で動く。同じ<span class="D">10分の1</span>でも、5人では届かず、100人なら有意。',
'<span class="D">帰無仮説</span>が正しくても、5人だと<span class="A">自由なモデル</span>が偶然の点にぴったり合い、大差で勝つことがある。',
'<b>尤度比検定</b>：両方の仮説に最高の代表を立て、尤度の比を見る。正規分布の平均なら、t検定と同じ。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
function dots(P,r){return P.map(function(p){return 'M'+(p[0]-r).toFixed(1)+','+p[1].toFixed(1)+'a'+r+','+r+' 0 1 0 '+2*r+',0a'+r+','+r+' 0 1 0 '+(-2*r)+',0'}).join('')}
// 場面1：同じ「10分の1」
var q=S.q=el('g',{},svg);S.qb=[[95,5],[265,100]].map(function(v,m){var g=el('g',{},q),o={};
o.a=el('rect',{x:v[0]-58,width:44,'class':'fa','fill-opacity':.75},g);o.d=el('rect',{x:v[0]+14,width:44,'class':'fd'},g);
el('line',{x1:v[0]-72,x2:v[0]+72,y1:182,y2:182,'class':'li','stroke-width':1.5},g);tx(g,v[0]-36,62,'1','A b');o.t=tx(g,v[0]+36,162,'1/10','D h');
tx(g,v[0],34,v[1]+'人のデータ','b');var P=[];for(i=0;i<v[1];i++)P.push(m?[v[0]-57+6*(i%20),200+7*Math.floor(i/20)]:[v[0]-24+12*i,214]);el('path',{d:dots(P,m?2.3:4),style:'fill:var(--ink)'},g);return o});
S.qt=el('g',{},q);tx(S.qt,180,247,'正規分布の平均の検定。ばらつきも未知','s');tx(S.qt,180,268,'有意（5%）なのは？','b');tx(S.qt,180,290,'5人だけ　・　100人だけ　・　両方','');
// 場面2・5：データ 12, 9, 15, 11, 18（本文の検算の例）と μ₀=9
var g=S.g=el('g',{},svg),D=S.D=[12,9,15,11,18],X=S.X=function(v){return 14+15*(v-1)};S.by=206;
S.f=function(m,v){return function(x){var u=(x-14)/15+1-m;return 206-1000*Math.exp(-u*u/2/v)/Math.sqrt(2*Math.PI*v)}};
S.r=function(v){return Math.pow(10/v,2.5)*Math.exp(2.5-65/v)}; // 平均9・分散v の尤度 ÷ 最大の尤度（SS₁=50, SS₀=130）
S.l1=tx(g,14,28,'制約なし：平均も幅も自由','A b','start');S.l2=tx(g,14,50,'帰無仮説：平均は9のまま、幅だけ自由','D b','start');
S.st=D.map(function(v){return[el('line',{x1:X(v)-1.6,x2:X(v)-1.6,y1:206,'class':'la','stroke-width':2.5},g),el('line',{x1:X(v)+1.6,x2:X(v)+1.6,y1:206,'class':'ld','stroke-width':2.5},g)]});
S.c1=el('path',{d:H.curve(S.f(13,10),14,344,90),fill:'none','class':'la','stroke-width':3},g);S.c2=el('path',{fill:'none','class':'ld','stroke-width':3},g);
el('line',{x1:8,x2:352,y1:206,y2:206,'class':'li','stroke-width':1.5},g);S.dt=D.map(function(v){return el('circle',{cx:X(v),cy:206,r:5.5,style:'fill:var(--ink)'},g)});
S.m1=tx(g,X(13),228,'平均13','A b');S.m2=tx(g,X(9),228,'9に固定','D b');
S.n=tx(g,180,262,'','D h');S.ns=tx(g,180,287,'棒の長さ5本の掛け算 ＝ 尤度','s');S.ne=tx(g,180,288,'5人の境目は約15分の1 → まだ有意ではない','b');
// 場面3：5%の境目（t分布から計算）と、10分の1のときのp値
S.N=[5,6,7,8,9,10,12,15,20,30,50,100];S.B=[14.66,12.51,11.27,10.47,9.91,9.5,8.93,8.42,7.96,7.55,7.24,7.03];S.P=[6.98,6.14,5.6,5.23,4.95,4.74,4.44,4.16,3.89,3.64,3.45,3.32];
var c=S.c=el('g',{},svg);S.CX=function(n){return 66+270*Math.log(n/5)/Math.log(20)};S.CY=function(r){return 46+154*Math.log(r/5)/Math.log(4)};
tx(c,8,28,'尤度比（下ほど帰無仮説に不利）','b','start');
S.ar=el('path',{'class':'fd','fill-opacity':.2},c);S.bo=el('path',{fill:'none','class':'li','stroke-width':3},c);
el('path',{d:'M66,40V200H346',fill:'none','class':'li','stroke-width':1.5},c);
[5,7,10,15,20].forEach(function(r){tx(c,54,S.CY(r)+4,'1/'+r,r==10?'D b':'s','end')});[5,10,20,50,100].forEach(function(n){tx(c,S.CX(n),218,n+'人','s')});
el('line',{x1:66,x2:346,y1:S.CY(10),y2:S.CY(10),'class':'ld','stroke-width':2,'stroke-dasharray':'5 4'},c);
S.sg=tx(c,266,182,'この下なら有意','D b');S.bt=tx(c,S.CX(17),S.CY(8.1)-18,'5%の境目','b','start');S.cp=el('circle',{cy:S.CY(10),r:8,'class':'fd'},c);
S.cn=tx(c,180,256,'','h');S.cs=tx(c,180,284,'','b');
// 場面4：帰無仮説が正しいデータを8回とり、自由なモデルを当てはめる
var w=S.w=el('g',{},svg);S.K=8;S.pn=[[95,5,246],[265,100,3]].map(function(v){var r=H.rng(v[2]),o={c:[],d:[],L:[],t:tx(w,v[0]+26,56,'','A h')};
tx(w,v[0]-(v[1]>5?38:34),55,v[1]+'人','b');
for(k=0;k<S.K;k++){var a=[],m=0,s=0,P=[];for(i=0;i<v[1];i++){var z=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());a.push(z);m+=z/v[1]}a.forEach(function(z){s+=(z-m)*(z-m)/v[1]});s=Math.sqrt(s);o.L.push(Math.pow(1+m*m/s/s,v[1]/2));
a.forEach(function(z,i){P.push([v[0]+25*z,v[1]>5?198+5*(i%4):200])});
o.c.push(el('path',{d:H.curve((function(m,s){return function(x){var u=((x-v[0])/25-m)/s;return 186-50/s*Math.exp(-u*u/2)}})(m,s),v[0]-78,v[0]+78,60),fill:'none','class':'la','stroke-width':2},w));o.d.push(el('path',{d:dots(P,v[1]>5?1.7:4),style:'fill:var(--ink)'},w))}
el('line',{x1:v[0]-80,x2:v[0]+80,y1:186,y2:186,'class':'li','stroke-width':1.5},w);
el('path',{d:H.curve(function(x){var u=(x-v[0])/25;return 186-50*Math.exp(-u*u/2)},v[0]-78,v[0]+78,60),fill:'none','class':'ld','stroke-width':3.5},w);return o});
tx(w,180,26,'自由なモデルの尤度は、帰無仮説の何倍か','A b');tx(w,180,232,'太い山＝本当の分布。帰無仮説も幅は合わせて比べる','s');S.wt=el('g',{},w);tx(S.wt,180,256,'正しい帰無仮説が、10分の1以下まで負ける確率','b');tx(S.wt,95,285,'7.0%','D h');tx(S.wt,265,285,'3.3%','D h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X;
op(S.q,1-s(t,5.3,5.8));S.qb.forEach(function(o,m){var a=s(t,.3+.2*m,1.3+.2*m),d=s(t,1.6+.2*m,2.3+.2*m);o.a.setAttribute('height',110*a);o.a.setAttribute('y',182-110*a);o.d.setAttribute('height',11*d);o.d.setAttribute('y',182-11*d);op(o.t,d)});op(S.qt,s(t,2.8,3.4));
// 山と尤度
var e=s(t,29.3,29.9),c1=t>28?1:s(t,6.6,7.2),c2=t>28?1:s(t,8.2,8.8),v=t>28?26:10+35*s(t,9.2,11.2)-19*s(t,11.4,12.6);
op(S.g,s(t,5.7,6.2)*(1-s(t,14.4,14.9))+e);op(S.c1,c1);op(S.l1,c1);op(S.m1,c1);op(S.c2,c2);op(S.l2,c2);op(S.m2,c2);
S.c2.setAttribute('d',H.curve(S.f(9,v),14,344,90));S.st.forEach(function(p,i){var x=X(S.D[i]);p[0].setAttribute('y2',206+(S.f(13,10)(x)-206)*c1);p[1].setAttribute('y2',206+(S.f(9,v)(x)-206)*c2);op(p[0],c1>0?.8:0);op(p[1],c2>0?.9:0)});
S.n.textContent=c2>0?'尤度は最高の '+(1/S.r(v)).toFixed(0)+'分の1':'尤度は最高（これを1とする）';S.n.setAttribute('class',c2>0?'D h':'A h');op(S.n,c2>0?c2:c1);op(S.ns,c1*(1-e));op(S.ne,e);
// 境目
op(S.c,io(t,14.8,15.3,21.5,21.9));var n=5*Math.pow(20,s(t,16.4,19.6)),f=function(T,m){for(var i=0;i<S.N.length-2&&m>S.N[i+1];i++);var a=Math.log(m/S.N[i])/Math.log(S.N[i+1]/S.N[i]);return T[i]+(T[i+1]-T[i])*a},d='',m,i;
for(i=0;i<=50;i++){m=5*Math.pow(n/5,i/50);d+=(i?'L':'M')+S.CX(m).toFixed(1)+','+S.CY(f(S.B,m)).toFixed(1)}
S.bo.setAttribute('d',d);S.ar.setAttribute('d',d+'V200H66z');var x=S.CX(n);S.cp.setAttribute('cx',x);op(S.sg,s(t,18.8,19.4));op(S.bt,s(t,18.4,19));
var M=Math.round(n),p=f(S.P,M),y=p<5;S.cn.textContent=M+'人：p ＝ '+p.toFixed(p>4.9&&p<5?2:1)+'% → '+(y?'有意':'有意でない');S.cn.setAttribute('class',y?'D h':'h');S.cs.textContent='5%の境目は約'+f(S.B,M).toFixed(0)+'分の1';
// とり直し
op(S.w,io(t,21.9,22.4,28.9,29.3));var u=(t-22.3)/.62;S.pn.forEach(function(o){var j=Math.max(0,Math.min(S.K-1,Math.floor(u-.1)));o.t.textContent=o.L[j].toFixed(1)+'倍';op(o.t,s(u,0,.3));o.c.forEach(function(c,k){var a=s(u,k,k+.35);op(c,a*(k<S.K-1?1-.65*s(u,k+1,k+1.35):1));op(o.d[k],a*(k<S.K-1?1-s(u,k+1,k+1.35):1))})});op(S.wt,s(t,25.6,26.4))}});
/* aria: 約34秒のアニメーション。解約までの日数の平均が45日と30日で1.5倍違う。日数が指数分布に従うとして、差がない20人ずつの組を1000回作って平均の比を積むと、分散比の検定と同じF分布の山になり、1.5倍以上の開きは20%の確率で出る。指数分布では平均が伸びるとばらつきも同じだけ伸びるので、平均の比はばらつきの比でもある。 */
Teaser.start({day:130,bounds:[0,5.4,15.6,22.6,29.4,34],gate:5,
captions:[
'解約までの日数は、<span class="A">プランX</span>が平均45日、<span class="B">プランY</span>が30日。<span class="D">1.5倍</span>は有意？',
'<b>差がなくても</b>、20人ずつの<span class="D">平均の比</span>はこれだけ動く。1.5倍以上の開きは<b>5回に1回</b>。',
'指数分布は、平均もばらつきも<b>同じ倍率</b>で伸びる。<span class="D">平均の比</span>は、分散比と同じF分布の表で読める。',
'本当に<span class="D">1.5倍</span>違うとき、それを80%の確率で見つけるには、1群<b>96人</b>いる。',
'尤度比は<span class="D">平均の比</span>だけで決まる山。<b>低い両側</b>をF分布で5%に切ると、1.5倍は境目の内側。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,r=H.rng(1903),ex=function(){return -Math.log(1-r())},K=S.K=70/Math.log(1.5),X=S.X=function(l){return 180+K*l};
function ax(g,y){el('line',{x1:8,x2:352,y1:y,y2:y,'class':'li','stroke-width':1.5},g);[.5,1,1.5,2].forEach(function(v){tx(g,X(Math.log(v)),y+18,v===1?'1倍':v+'倍',v===1.5?'D b':'s')})}
S.ax=ax;
// 場面1：20人ずつの日数（平均をちょうど45日と30日にそろえた例）
var q=S.q=el('g',{},svg);S.g1=[[45,58,'a','A','プランX'],[30,150,'b','B','プランY']].map(function(p){
var g=el('g',{},q),v=[],s=0;for(i=0;i<20;i++){v.push(ex());s+=v[i]}
tx(g,14,p[1]-28,p[4]+'（20人）',p[3]+' b','start');el('line',{x1:14,x2:350,y1:p[1],y2:p[1],'class':'li','stroke-width':1.2},g);
v=v.map(function(e){return el('circle',{cx:14+1.7*e/s*20*p[0],cy:p[1],r:4.5,'class':'f'+p[2],'fill-opacity':.45},g)});
var m=14+1.7*p[0];el('path',{d:'M'+m+','+(p[1]-15)+'v30','class':'l'+p[2],'stroke-width':4},g);tx(g,m,p[1]+32,'平均 '+p[0]+'日',p[3]+' b');return g});
S.ask=el('g',{},q);tx(S.ask,180,232,'45 ÷ 30 ＝ 1.5倍','D h');tx(S.ask,180,259,'本物の差？　たまたま？','b');tx(S.ask,180,286,'日数が指数分布なら、使う表は分散比のF分布。なぜ？','s');
// 場面2：差のない20人ずつ
var g=S.g=el('g',{},svg);S.sm=[];S.l=[];
for(i=0;i<1000;i++){var a=[],b=[],sa=0,sb=0;for(j=0;j<20;j++){a.push(ex());b.push(ex());sa+=a[j];sb+=b[j]}S.sm.push([a,b,sa/20,sb/20]);S.l.push(Math.log(sa/sb))}
tx(g,8,20,'真の平均が同じ指数分布','b','start');S.cnt=tx(g,352,20,'','b','end');
S.row=[['a',44],['b',74]].map(function(p){var o={d:[]};el('line',{x1:14,x2:350,y1:p[1],y2:p[1],'class':'li','stroke-width':1},g);
for(j=0;j<20;j++)o.d.push(el('circle',{cy:p[1],r:3.6,'class':'f'+p[0],'fill-opacity':.4},g));o.m=el('path',{'class':'l'+p[0],'stroke-width':4},g);o.y=p[1];return o});
S.hb=[];for(i=0;i<34;i++)S.hb.push(el('rect',{x:10+10*i+.7,width:8.6,'class':i<10||i>=24?'fd':'','fill-opacity':i<10||i>=24?.7:1,style:i<10||i>=24?'':'fill:var(--line)'},g));
S.fc=el('path',{'class':'li',fill:'none','stroke-width':2.5},g);S.fl=tx(g,246,150,'F分布の曲線','b','start');
S.ball=el('circle',{r:6.5,'class':'fd'},g);S.rt=tx(g,180,108,'','D h');ax(g,252);S.pc=tx(g,180,292,'','D b');
// log F(2n,2n) の密度。頂上を1にそろえた形
S.f=function(l,n){return Math.exp(n*(l-2*Math.log((1+Math.exp(l))/2)))};
var s0=0;for(i=-300;i<300;i++)s0+=S.f(i/100,20)*.01;S.pk=1000*(10/K)/s0; // 1000回のときの山の高さ（回）
S.fc.setAttribute('d',H.curve(function(x){return 252-S.f((x-180)/K,20)*S.pk*1.4},10,350,90));
// 場面3：正規と指数
var c=S.c=el('g',{},svg);S.D=function(d){return 20+2.1*d};
S.pn=[[24,118,'正規分布'],[162,250,'指数分布']].map(function(p,k){var o={y:p[1]};tx(c,8,p[0],p[2],'b','start');
el('line',{x1:8,x2:352,y1:p[1],y2:p[1],'class':'li','stroke-width':1.5},c);o.b=el('path',{'class':'fb lb','fill-opacity':.18,'stroke-width':2},c);o.a=el('path',{'class':'fa la','fill-opacity':.18,'stroke-width':2.5},c);
o.r=['b','a'].map(function(q,h){return[el('line',{'class':'l'+q,'stroke-width':4},c),el('circle',{r:5,'class':'f'+q},c),p[1]+9+10*h]});o.m=tx(c,352,p[0],'','A','end');o.s=tx(c,352,p[0]+26,'','D h','end');return o});
tx(c,352,144,'横棒＝平均±標準偏差','s','end');S.eq=tx(c,180,291,'平均の比 ＝ ばらつきの比','D b');
// 場面4：人数と検出力
var w=S.w=el('g',{},svg);S.n=tx(w,8,28,'','h','start');S.pw=tx(w,352,28,'','D h','end');
S.h0=el('path',{style:'fill:var(--line)','class':'li','stroke-width':1.5},w);S.h1=el('path',{'class':'ld',fill:'none','stroke-width':2.5},w);S.h2=el('path',{'class':'fd','fill-opacity':.45},w);
S.cl=el('path',{'class':'li','stroke-width':2,'stroke-dasharray':'5 4',fill:'none'},w);S.t0=tx(w,150,76,'差がないとき','','end');S.t1=tx(w,X(Math.log(1.5))+22,76,'1.5倍のとき','D b','start');ax(w,250);tx(w,180,292,'点線＝有意になる境目（両側5%）','s');
// 場面5：尤度比の山
var e=S.e=el('g',{},svg),C=Math.log(1.8752),Y=S.Y=function(l){return 226-175*S.f(l,20)};
el('path',{d:H.curve(function(x){return Y((x-180)/K)},8,X(-C),30)+'V226H8z','class':'fa','fill-opacity':.5},e);el('path',{d:H.curve(function(x){return Y((x-180)/K)},X(C),352,30)+'V226H'+X(C)+'z','class':'fa','fill-opacity':.5},e);
el('path',{d:H.curve(function(x){return Y((x-180)/K)},8,352,100),'class':'li',fill:'none','stroke-width':3},e);
el('path',{d:'M8,'+Y(C)+'H352M'+X(-C)+','+Y(C)+'V226M'+X(C)+','+Y(C)+'V226','class':'la','stroke-width':1.8,'stroke-dasharray':'5 4',fill:'none'},e);
tx(e,8,30,'尤度比 Λ','b','start');tx(e,34,Y(C)-24,'棄却','A','middle');tx(e,34,Y(C)-7,'2.5%','A b');tx(e,326,Y(C)-24,'棄却','A');tx(e,326,Y(C)-7,'2.5%','A b');
tx(e,X(-C),244,'0.533','A b');tx(e,X(C),244,'1.875','A b');tx(e,180,244,'1','s');el('line',{x1:8,x2:352,y1:226,y2:226,'class':'li','stroke-width':1.5},e);
S.dl=el('path',{'class':'ld','stroke-width':2,'stroke-dasharray':'3 4'},e);S.dt=el('circle',{r:7.5,'class':'fd'},e);S.d5=tx(e,264,Y(Math.log(1.5))-12,'1.5倍','D h','start');S.p5=tx(e,180,284,'差がなければ、平均の比は F(40,40)：p値 20%','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,i,k;
op(S.q,1-s(t,5.3,5.8));op(S.g1[0],s(t,.2,.8));op(S.g1[1],s(t,1.1,1.7));op(S.ask,s(t,2.8,3.4));
op(S.g,H.io(t,5.8,6.3,15.4,15.8));op(S.c,H.io(t,15.9,16.4,22.4,22.8));op(S.w,H.io(t,22.9,23.4,29.2,29.6));op(S.e,s(t,29.7,30.3));
// 1組ずつ落とす。最初の4組はゆっくり
var P=1,T0=6.5,u=(t-T0)/P,idx=Math.max(0,Math.min(3,Math.floor(u))),f=u<0?0:Math.min(1,u-idx),n;
n=u<4?idx+(f>=.85?1:0):Math.min(1000,Math.round(4+996*Math.pow(s(t,T0+4*P,14.2),2)));
var cur=u<4?idx:Math.max(3,n-1),q=S.sm[cur],h=[],mx=1,out=0;for(i=0;i<34;i++)h.push(0);
for(i=0;i<n;i++){k=Math.floor((X(S.l[i])-10)/10);if(Math.abs(S.l[i])>=Math.log(1.5))out++;h[Math.max(0,Math.min(33,k))]++}
h.forEach(function(v){mx=Math.max(mx,v)});var U=Math.min(8,1400/Math.max(1,n),130/mx);
S.hb.forEach(function(e,i){e.setAttribute('height',(U*h[i]).toFixed(1));e.setAttribute('y',(252-U*h[i]).toFixed(1))});
S.row.forEach(function(o,r){o.d.forEach(function(e,j){e.setAttribute('cx',Math.min(350,14+62*q[r][j]).toFixed(1))});o.m.setAttribute('d','M'+(14+62*q[r+2]).toFixed(1)+','+(o.y-11)+'v22')});
S.cnt.textContent=Math.max(1,n)+'回目';S.rt.textContent=Math.exp(S.l[cur]).toFixed(2)+'倍';S.rt.setAttribute('x',X(S.l[cur]));op(S.rt,u<4&&u>0?s(f,.05,.25)*(1-s(f,.9,1)):0);
S.ball.setAttribute('cx',X(S.l[cur]));S.ball.setAttribute('cy',118+130*s(f,.4,.85)-0);op(S.ball,u<4&&u>0?s(f,.05,.25)*(f<.86?1:0):0);
S.pc.textContent='どちらかが1.5倍以上：'+Math.round(100*out/Math.max(1,n))+'%';op(S.pc,s(t,T0+4*P,T0+4*P+.5));op(S.fc,s(t,14,14.5));op(S.fl,s(t,14,14.5));
// 平均だけが動く正規と、丸ごと伸びる指数
var m=30+15*s(t,17,19.8),D=S.D,R=(m/30).toFixed(2);
S.pn.forEach(function(o,k){var g=k?function(mu){return function(x){var d=(x-20)/2.1;return o.y-72*30/mu*Math.exp(-d/mu)}}:function(mu){return function(x){var d=((x-20)/2.1-mu)/9;return o.y-66*Math.exp(-d*d/2)}},x0=k?20:8;
o.b.setAttribute('d',H.curve(g(30),x0,350,90)+'V'+o.y+'H'+x0+'z');o.a.setAttribute('d',H.curve(g(m),x0,350,90)+'V'+o.y+'H'+x0+'z');
o.r.forEach(function(e,h){var u=h?m:30,v=k?u:9;e[0].setAttribute('x1',D(u-v));e[0].setAttribute('x2',D(u+v));e[1].setAttribute('cx',D(u));[['y1',0],['y2',0],['cy',1]].forEach(function(a){e[a[1]].setAttribute(a[0],e[2])})});o.m.textContent='平均 '+R+'倍';o.s.textContent='ばらつき '+(k?R:'1.00')+'倍'});op(S.eq,s(t,20,20.6));
// 人数を増やす
var N=Math.round(20+76*s(t,24.2,27.4)),L=Math.log(1.5),dx=.005,tot=0,c=0,up=0,x,A=[];
for(x=dx/2;x<2;x+=dx)tot+=S.f(x,N)*dx;for(x=2;x>0;x-=dx){k=S.f(x,N)*dx;if(c+k>.05*tot)break;c+=k}c=x+dx/2-dx*(.05*tot-c)/k;tot*=2;for(x=-2.5;x<2.5;x+=dx)up+=S.f(x,N)*dx*Math.min(1,Math.max(0,(x-c+L)/dx+.5)+Math.max(0,(-c-L-x)/dx+.5));
var W=function(sh){return function(x){return 250-155*S.f((x-180)/S.K-sh,N)}};
S.h0.setAttribute('d',H.curve(W(0),8,352,110)+'V250H8z');S.h1.setAttribute('d',H.curve(W(L),8,352,110));S.h2.setAttribute('d',H.curve(W(L),X(c),352,60)+'V250H'+X(c).toFixed(1)+'z');
S.cl.setAttribute('d','M'+X(c).toFixed(1)+',86V250M'+X(-c).toFixed(1)+',86V250');S.n.textContent='1群 '+N+'人';S.pw.textContent='見つかる確率 '+Math.round(100*up/tot)+'%';
// 尤度比の山を 1 から 1.5 へ
k=L*s(t,30.6,31.8);S.dt.setAttribute('cx',X(k));S.dt.setAttribute('cy',S.Y(k));S.dl.setAttribute('d','M'+X(k)+','+S.Y(k)+'V226');op(S.d5,s(t,31.7,32.2));op(S.p5,s(t,32,32.5))}});
/* aria: 約34秒のアニメーション。CVRに曜日差がないデータでも、曜日を1つずつ自由に動かすたびに対数尤度の2倍は伸び、平均で1個につき1ずつたまる。母数を6個増やしたときの5%の境目は3.84ではなく12.59なので、8.70の伸びでは曜日差があるとは言えない。 */
Teaser.start({day:131,bounds:[0,5.4,14.4,22.6,29.6,34],gate:5,
captions:[
'CVRを「毎日同じ」から<b>「曜日ごと」</b>に替えると、<span class="D">対数尤度の2倍</span>が8.70伸びた。曜日差はある？',
'<b>曜日差のないデータ</b>でも、1日ずつ自由にすると<span class="D">尤度は上がる</span>。偶然の上下にも合わせられるから。',
'差がなくても、母数1個につき<span class="D" style="white-space:nowrap">平均1</span>ずつ伸びる。だから<span class="A">5%の境目</span>も、個数とともに上がる。',
'先に<span class="B">「平日と土日」</span>の1つに絞っていれば、増やす母数は<b>1個</b>。<span class="D">6.92</span>は<span class="A">3.84</span>を超える。',
'問うのは「上がったか」ではなく、<b>「<span class="A">増やした個数</span>に見合うだけ<span class="D">上がったか</span>」</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,W=['月','火','水','木','金','土','日'],N=1e4,real=[288,296,309,280,301,332,334];
var r=H.rng(5966),no=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())},P=.0306;
var sim=real.map(function(){return Math.round(N*P+Math.sqrt(N*P*(1-P))*no())});
function ll(a){var n=a.length*N,s=0;a.forEach(function(v){s+=v});return s*Math.log(s/n)+(n-s)*Math.log(1-s/n)}
function mean(a){var s=0;a.forEach(function(v){s+=v});return s/a.length/N*100}
// k 日を自由にしたときの伸び（残りの日は共通のCVR）
function gain(a){var z=ll(a),o=[],k,q;for(k=0;k<7;k++){q=0;for(j=0;j<k;j++)q+=ll([a[j]]);o.push(2*(q+ll(a.slice(k))-z))}return o}
S.sg=gain(sim);
// 曜日の図。c：点のCVR、線は曜日ごとに動く
S.V=function(v){return 100-150*(v-3.06)};
function week(g,d){var o={d:d,l:[]};el('line',{x1:8,x2:352,y1:172,y2:172,'class':'li','stroke-width':1.2},g);
d.forEach(function(v,i){var x=38+47*i;tx(g,x,190,W[i],i>4?'B b':'');o.l.push(el('line',{x1:x-20,x2:x+20,'class':'ld','stroke-width':5,'stroke-linecap':'round'},g));el('circle',{cx:x,cy:S.V(v/100),r:6,'class':i>4?'fb':'','style':i>4?'':'fill:var(--sub)'},g)});return o}
// 伸びをためる棒
var U=S.U=23,X0=S.X0=20;function bar(g,m){var o=[];for(i=0;i<m;i++)o.push(el('rect',{y:232,height:22,'class':'fd','fill-opacity':i%2?.5:.85},g));el('line',{x1:X0,x2:350,y1:255,y2:255,'class':'li','stroke-width':1.5},g);return o}
function th(g,v,s,a){var x=X0+U*v;el('line',{x1:x,x2:x,y1:224,y2:262,'class':'la','stroke-width':2.5},g);return tx(g,x,279,s,'A b',a)}
var q=S.q=el('g',{},svg);tx(q,8,24,'各曜日1万人のCVR','s','start');S.w0=week(q,real);S.b0=bar(q,1);th(q,3.84,'χ²の5%点 3.84');S.t0=tx(q,X0+U*8.7+10,250,'＋8.70','D h','start');S.a0=tx(q,352,24,'2.80〜3.34%','s','end');
var g=S.g=el('g',{},svg);tx(g,8,24,'曜日差なしで作ったデータ','b','start');S.w1=week(g,sim);S.b1=bar(g,6);th(g,3.84,'3.84');S.t1=tx(g,350,248,'','D h','end');S.k1=tx(g,352,24,'','D b','end');S.o1=tx(g,X0+U*3.84+26,279,'差がないのに、超えた','b','start');
// 階段：差のない実験を40回
var c=S.c=el('g',{},svg);S.CX=function(k){return 34+44*k};S.CY=function(v){return 252-15.2*v};
el('path',{d:'M34,27V252H352','class':'li',fill:'none','stroke-width':1.5},c);
r=H.rng(872);S.p=[];for(i=0;i<40;i++){var a=[0];for(j=0;j<6;j++){var z=no();a.push(a[j]+z*z)}S.p.push({a:a,e:el('path',{'class':'li',fill:'none','stroke-width':1.3,'stroke-opacity':.38},c)})}
S.Q=[0,3.841,5.991,7.815,9.488,11.070,12.592];S.o=[0,5,15,28,43,57,70]; // χ²(k) の5%点と P(χ²(k)>3.84) %
S.bl=el('path',{'class':'la',fill:'none','stroke-width':3},c);S.ml=el('path',{'class':'ld',fill:'none','stroke-width':3.5},c);S.md=el('circle',{r:6,'class':'fd'},c);S.bd=el('circle',{r:5.5,'class':'fa'},c);
S.mt=tx(c,0,0,'','D b','start');S.bt=tx(c,0,0,'','A b','start');for(i=0;i<7;i++)tx(c,S.CX(i),270,''+i,i===6?'b':'s');S.xl=tx(c,193,291,'増やした母数の数（差のない実験40回）','s');
tx(c,8,18,'対数尤度の2倍の伸び','s','start');S.yl=tx(c,42,42,'','b','start');S.y2=tx(c,42,67,'','D h','start');
// 場面4：実データを2段に
var w=S.w=el('g',{},svg);S.w4=week(w,real);S.b4=bar(w,2);S.th4=el('g',{},w);th(S.th4,3.84,'3.84');S.t4=tx(w,X0,220,'','D h','start');S.k4=tx(w,8,24,'','b','start');S.n4=[tx(w,64,136,'2.95%','b','start'),tx(w,302,40,'3.33%','B b')];
S.r4=el('g',{},w);tx(S.r4,X0+U*8.7+8,249,'残り5個で 1.78','b','start');
// 場面5
var e=S.e=el('g',{},svg);el('path',{d:'M34,27V252H352','class':'li',fill:'none','stroke-width':1.5},e);
var d='';for(i=1;i<7;i++)d+=(i>1?'L':'M')+S.CX(i)+','+S.CY(S.Q[i]);el('path',{d:d,'class':'la',fill:'none','stroke-width':3.5},e);el('path',{d:d+'V27H'+S.CX(1)+'z','class':'fa','fill-opacity':.13},e);
for(i=1;i<7;i++)tx(e,S.CX(i),270,''+i,i===6||i===1?'b':'s');tx(e,193,291,'増やした母数の数（平日と土日は、先に決めた問い）','s');tx(e,S.CX(6)-6,S.CY(12.59)-9,'12.59','A b','end');tx(e,S.CX(1)+12,S.CY(3.84)+16,'3.84','A b','start');tx(e,8,18,'対数尤度の2倍の伸び','s','start');tx(e,150,48,'差があると言える','A b');
S.p5=[[1,6.92,'平日と土日 6.92'],[6,8.7,'8.70']].map(function(p,i){var h=el('g',{},e);el('line',{x1:S.CX(p[0]),x2:S.CX(p[0]),y1:252,y2:S.CY(p[1]),'class':'ld','stroke-width':3,'stroke-dasharray':'3 4'},h);el('circle',{cx:S.CX(p[0]),cy:S.CY(p[1]),r:8,'class':'fd'},h);if(i){tx(h,S.CX(6)-14,S.CY(8.7)+14,'曜日ごと','D b','end');tx(h,S.CX(6)-14,S.CY(8.7)+38,'8.70','D h','end')}else{tx(h,S.CX(1)+13,S.CY(6.92)-28,'平日と土日','D b','start');tx(h,S.CX(1)+13,S.CY(6.92)-5,'6.92','D h','start')}return h});
S.mean=mean;return S},
render:function(S,t,H){var s=H.seg,op=H.op,X0=S.X0,U=S.U,i;
op(S.q,1-s(t,5.3,5.8));op(S.g,H.io(t,5.8,6.3,14.3,14.7));op(S.c,H.io(t,14.8,15.3,22.4,22.8));op(S.w,H.io(t,22.9,23.4,29.4,29.8));op(S.e,s(t,29.9,30.4));
function Q(z){return z*(2-z)} // 線が z だけ動いたときの、伸びの割合（対数尤度は頂上の近くで2次関数）
function put(w,f){w.l.forEach(function(e,i){var y=S.V(f(i));e.setAttribute('y1',y.toFixed(1));e.setAttribute('y2',y.toFixed(1))})}
function rect(e,a,b){e.setAttribute('x',(X0+U*a).toFixed(1));e.setAttribute('width',Math.max(0,U*(b-a)).toFixed(1))}
// 問い：共通の線から曜日ごとの線へ
var m=S.mean(S.w0.d),z=s(t,1.6,3);put(S.w0,function(i){return m+(S.w0.d[i]/100-m)*z});rect(S.b0[0],0,8.7*Q(z));op(S.t0,s(t,2.8,3.3));
// 1日ずつ自由にする
var d=S.w1.d,k=0,f=[];for(i=0;i<6;i++){f.push(s(t,6.9+1*i,7.6+1*i));k+=f[i]}
var K=Math.min(5,Math.floor(k)),h=f[K],c=S.mean(d.slice(K)),c2=S.mean(d.slice(K+1));
put(S.w1,function(i){return i<K?d[i]/100:i===K?c+(d[i]/100-c)*h:c+(c2-c)*h});
var G=0;S.b1.forEach(function(e,i){var a=S.sg[i],b=a+(S.sg[i+1]-a)*Q(f[i]);rect(e,a,b);G+=b-a});
S.t1.textContent='＋'+G.toFixed(1);op(S.t1,s(t,6.8,7.2));S.k1.textContent='増やした母数 '+(h>.5?K+1:K)+'個';op(S.o1,s(t,13,13.5));
// 階段
var q=6*s(t,15.6,20.2),n=Math.min(5,Math.floor(q)),u=q-n,CX=S.CX,CY=S.CY,L=function(a){return a[n]+(a[n+1]-a[n])*u};
function poly(a){var p='M'+CX(0)+','+CY(a[0]).toFixed(1);for(var j=1;j<=n;j++)p+='L'+CX(j)+','+CY(a[j]).toFixed(1);return p+'L'+CX(q).toFixed(1)+','+CY(L(a)).toFixed(1)}
S.p.forEach(function(p){p.e.setAttribute('d',poly(p.a))});S.ml.setAttribute('d',poly([0,1,2,3,4,5,6]));
S.md.setAttribute('cx',CX(q));S.md.setAttribute('cy',CY(q));S.mt.setAttribute('x',CX(q)+10);S.mt.setAttribute('y',CY(q)+5);S.mt.textContent='平均'+q.toFixed(0);
var b='M'+CX(1)+','+CY(3.841);for(i=2;i<=n;i++)b+='L'+CX(i)+','+CY(S.Q[i]);if(q>1)b+='L'+CX(q).toFixed(1)+','+CY(L(S.Q)).toFixed(1);S.bl.setAttribute('d',b);
var v=q>1?L(S.Q):3.841,on=s(q,.8,1);S.bd.setAttribute('cx',CX(Math.max(1,q)));S.bd.setAttribute('cy',CY(v));S.bt.setAttribute('x',CX(Math.max(1,q))+9);S.bt.setAttribute('y',CY(v)+5);S.bt.textContent=S.Q[Math.max(1,Math.round(q))].toFixed(2);op(S.bl,on);op(S.bd,on);op(S.bt,on);
S.yl.textContent='3.84 を超える確率';S.y2.textContent=S.o[Math.round(q)]+'%';op(S.yl,on);op(S.y2,on);
// 2段に分ける
var a=s(t,24.2,25.4),a2=s(t,27,28),pa=2.948,pb=3.33;put(S.w4,function(i){var p=i>4?pb:pa;return m+(p-m)*a+(S.w4.d[i]/100-p)*a2});
rect(S.b4[0],0,6.92*Q(a));rect(S.b4[1],6.92,6.92+1.78*Q(a2));S.t4.textContent='＋'+(6.92*Q(a)).toFixed(2);op(S.t4,a>0?1:0);op(S.r4,s(t,27.8,28.2));
S.k4.textContent='増やした母数 '+(a2>.5?'1＋5':a>.5?1:0)+'個';op(S.n4[0],a);op(S.n4[1],a);
op(S.p5[1],s(t,30.6,31.2));op(S.p5[0],s(t,31.6,32.2))}});
/* aria: 約33秒のアニメーション。新旧のLPの同じ差0.3ポイントを、2つのツールが少し長さの違う物差しで測る。差がないと仮定した標準誤差0.149なら2.02本ぶん、群ごとの推定値を使った標準誤差0.157なら1.91本ぶんで、1.96本の境目をはさむ。配分が50対50なら物差しの長さはほぼ同じになる。 */
Teaser.start({day:132,bounds:[0,5.4,14,21.6,28.6,33],gate:5,
captions:[
'同じデータなのに、<span class="A">ツール甲</span>は有意、<span class="D">ツール乙</span>は有意でない。計算を間違えたのは？',
'<b>同じ差</b>を、長さの違う<b>物差し（標準誤差）</b>で測った。<span class="A">甲</span>は2.02本、<span class="D">乙</span>は1.91本ぶん。',
'<span class="A">甲</span>は「差がない」側に立ち、<span class="D">乙</span>は推定値の側に立つ。立つ場所で、標準誤差に入れるCVRが変わる。',
'配分が50:50なら、物差しはほぼ同じ長さ。<b>1:9に偏らせる</b>と、この例では<span class="D">乙</span>が<span style="white-space:nowrap">約6%</span>長くなる。',
'どちらも正しい。<span class="A">スコア検定</span>は<b>仮説の側</b>から、<span class="D">ワルド検定</span>は<b>推定値の側</b>から測る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,pA=2,pB=2.3,K=S.K=930,X0=S.X0=34;
// 標準誤差（ポイント）。u=0：まとめた2.03%、u=1：群ごとの2.0%と2.3%。b＝新LPの割合、全体10万人
S.se=function(u,b){b=b||.1;var m=pA*(1-b)+pB*b,a=(m+(pA-m)*u)/100,c=(m+(pB-m)*u)/100;return 100*Math.sqrt(a*(1-a)/(1e5*(1-b))+c*(1-c)/(1e5*b))};
var sa=S.sa=S.se(0),sb=S.sb=S.se(1);
// 場面1：配分の帯と2つの判定
var q=S.q=el('g',{},svg);S.r0=el('rect',{x:20,y:36,width:288,height:30,style:'fill:var(--line)'},q);S.r1=el('rect',{x:308,y:36,width:32,height:30,'class':'fb','fill-opacity':.55},q);
tx(q,20,26,'旧LP 9万人','b','start');tx(q,340,26,'新LP 1万人','B b','end');tx(q,20,86,'CVR 2.0%','','start');tx(q,340,86,'CVR 2.3%','B','end');
S.cd=[['甲','A','a','2.02','有意',28],['乙','D','d','1.91','有意でない',188]].map(function(c){var g=el('g',{},q);el('rect',{x:c[5],y:116,width:144,height:112,rx:10,'class':'f'+c[2]+' l'+c[2],'fill-opacity':.1,'stroke-width':1.5},g);
tx(g,c[5]+72,142,'ツール'+c[0],c[1]+' b');tx(g,c[5]+72,178,'z ＝ '+c[3],c[1]+' h');tx(g,c[5]+72,210,c[4],'b');return g});
S.ask=el('g',{},q);tx(S.ask,180,262,'バグ？　どちらかが間違い？','b');tx(S.ask,180,287,'どちらも両側5%：|z| ＞ 1.96 なら有意','s');
// 物差し：標準誤差 e の長さの目盛りを z 本ぶん並べる
function ruler(g,y,c){return[0,1,2].map(function(){return el('rect',{y:y,height:30,'class':'f'+c+' l'+c,'fill-opacity':.25,'stroke-width':1.5},g)})}
S.lay=function(r,e,z){r.forEach(function(b,i){var w=Math.max(0,Math.min(1,z-i));b.setAttribute('x',(X0+K*e*i).toFixed(1));b.setAttribute('width',(K*e*w).toFixed(1));b.setAttribute('display',w>0?'inline':'none')})};
// 場面2
var g=S.g=el('g',{},svg),d=.3,x1=X0+K*d;el('rect',{x:X0,y:34,width:K*d,height:24,'class':'fb','fill-opacity':.55},g);tx(g,X0+K*d/2,24,'CVRの差 0.30ポイント','B b');
el('path',{d:'M'+X0+',34V246M'+x1+',34V246','class':'lb','stroke-width':1.6,'stroke-dasharray':'4 4'},g);
S.ru=[[122,'a','A','甲',sa],[212,'d','D','乙',sb]].map(function(c){var o={e:c[4],r:ruler(g,c[0],c[1])};o.t=tx(g,X0+4,c[0]-10,'','','start');o.t.setAttribute('class',c[2]+' b');o.n=c[3];o.z=tx(g,x1-6,c[0]-10,'',c[2]+' h','end');
var x=X0+K*c[4]*1.96;o.m=el('g',{},g);el('line',{x1:x,x2:x,y1:c[0]-5,y2:c[0]+37,style:'stroke:var(--ink)','stroke-width':3},o.m);tx(o.m,x-6,c[0]+50,'1.96本','b','end');o.v=tx(g,X0+4,c[0]+50,c[3]==='甲'?'1.96本を超えた ＝ 有意':'1.96本に足りない ＝ 有意でない',c[2]+' b','start');return o});
// 場面3・5：立つ場所 m から向き g（1＝右、−1＝左）を見る。山の半分と、1.96本ぶんの腕
var X=S.X=function(v){return X0+K*v};
function half(q){var p=el('g',{},q),o={g:p,f:el('path',{'fill-opacity':.2},p),c:el('path',{fill:'none','stroke-width':2.5},p)};o.a=[H.arrow(p,'a'),H.arrow(p,'d')];o.p=el('circle',{r:8},q);return o}
S.half=function(o,m,e,g,y,h,k){function pts(n){var a=[];for(var i=0;i<=40;i++){var z=n*i/40;a.push(X(m+g*z*e).toFixed(1)+','+(y-h*(sa/e)*Math.exp(-z*z/2)).toFixed(1))}return a.join('L')}
o.f.setAttribute('d','M'+X(m)+','+y+'L'+pts(1.96)+'V'+y+'z');o.c.setAttribute('d','M'+pts(2.08));o.f.setAttribute('class','f'+k);o.c.setAttribute('class','l'+k);o.p.setAttribute('class','f'+k);o.p.setAttribute('cx',X(m));o.p.setAttribute('cy',y+14);
o.a.forEach(function(q,i){q.g.setAttribute('display',(i?'d':'a')===k?'inline':'none');q.set(X(m),y+14,X(m+g*1.96*e),y+14)})};
function base(p,y,y0){el('line',{x1:8,x2:352,y1:y,y2:y,'class':'li','stroke-width':1.5},p);el('path',{d:'M'+X(0)+','+y0+'V'+(y+22)+'M'+X(.3)+','+y0+'V'+(y+22),'class':'li','stroke-width':1.6,'stroke-dasharray':'4 4'},p);tx(p,X(0)-24,y+39,'差 0','b','start');tx(p,X(.3)+34,y+39,'推定値 0.30','B b','end')}
var c=S.c=el('g',{},svg);base(c,196,66);S.hf=half(c);
S.who=tx(c,8,26,'','','start');S.sv=tx(c,352,26,'','','end');S.pv=tx(c,352,48,'','s','end');S.rt=tx(c,180,264,'','b');tx(c,180,288,'矢印の長さ＝1.96本ぶん（1.96×標準誤差）','s');
// 場面4：配分
var w=S.w=el('g',{},svg);S.a0=el('rect',{x:20,y:36,height:30,style:'fill:var(--line)'},w);S.a1=el('rect',{y:36,height:30,'class':'fb','fill-opacity':.55},w);S.at=tx(w,20,26,'','b','start');S.au=tx(w,340,26,'','B b','end');
S.ws=[[122,'a','甲の標準誤差','A'],[188,'d','乙の標準誤差','D']].map(function(c){return{b:el('rect',{x:20,y:c[0],height:28,'class':'f'+c[1],'fill-opacity':.6},w),t:tx(w,20,c[0]-9,c[2],c[3]+' b','start')}});
S.gp=el('line',{y1:112,y2:226,'class':'la','stroke-width':2,'stroke-dasharray':'4 4'},w);S.dv=tx(w,180,256,'','D h');tx(w,180,284,'CVR 2.0%と2.3%、合計10万人','s');
// 場面5
var e=S.e=el('g',{},svg);S.eb=[[0,sa,1,98,'a','A','スコア z＝2.02'],[.3,sb,-1,244,'d','D','ワルド z＝1.91']].map(function(p,i){var h=el('g',{},e),x=i?8:352,n=i?'start':'end';base(h,p[3],p[3]-44);S.half(half(h),p[0],p[1],p[2],p[3],66,p[4]);
tx(h,x,p[3]-72,p[6],p[5]+' h',n);tx(h,x,p[3]-52,i?'0 は幅の内 ＝ 有意でない':'0.30 は幅の外 ＝ 有意','b',n);return h});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,K=S.K,X0=S.X0,X=S.X;
op(S.q,1-s(t,5.3,5.8));op(S.cd[0],s(t,1.2,1.8));op(S.cd[1],s(t,2.2,2.8));op(S.ask,s(t,3.4,4));
op(S.g,H.io(t,5.8,6.3,13.9,14.3));op(S.c,H.io(t,14.4,14.9,21.4,21.8));op(S.w,H.io(t,21.9,22.4,28.4,28.8));op(S.e,s(t,28.9,29.4));
// 物差しを1本ずつ当てる
S.ru.forEach(function(o,i){var z=.3/o.e*s(t,6.8+2.8*i,9+2.8*i);S.lay(o.r,o.e,z);o.t.textContent=o.n+'：1本 '+o.e.toFixed(3);o.z.textContent=z.toFixed(2)+'本';op(o.z,z>0?1:0);op(o.t,s(t,6.2+2.8*i,6.7+2.8*i));op(o.m,s(t,9+2.8*i,9.4+2.8*i));op(o.v,s(t,9.2+2.8*i,9.6+2.8*i))});
// 0 の側から推定値の側へ歩く
var u=s(t,17,18.8),e=S.se(u),m=.3*u,k=u<.5?'a':'d',C=u<.5?'A':'D';S.half(S.hf,u<.5?0:.3,u<.5?S.sa:S.sb,u<.5?1:-1,196,122,k);S.hf.p.setAttribute('cx',X(m));op(S.hf.g,u<.5?1-s(t,16.9,17.3):s(t,18.6,19));
S.who.textContent=u<.5?'甲：差がない側':'乙：推定値の側';S.who.setAttribute('class',C+' b');S.sv.textContent='標準誤差 '+e.toFixed(3);S.sv.setAttribute('class',C+' h');S.pv.textContent='新LPのCVRを '+(2.03+.27*u).toFixed(2)+'% とみなす';
S.rt.textContent=u<.5?'0.30 は幅の外 ＝ 有意':'0 は幅の内 ＝ 有意でない';op(S.rt,u<.5?s(t,15.4,15.9)*(1-s(t,17,17.4)):s(t,19,19.5));
// 配分を偏らせる
var b=.5-.4*s(t,23.6,26.4),p=Math.round(100*b),W=320*(1-b),x=S.se(0,b),y=S.se(1,b),J=1900;S.a0.setAttribute('width',W);S.a1.setAttribute('x',20+W);S.a1.setAttribute('width',320-W);S.at.textContent='旧LP '+(100-p)+'%';S.au.textContent='新LP '+p+'%';
S.ws[0].b.setAttribute('width',J*x);S.ws[1].b.setAttribute('width',J*y);S.gp.setAttribute('x1',20+J*x);S.gp.setAttribute('x2',20+J*x);S.dv.textContent='乙は甲より ＋'+Math.abs(100*(y/x-1)).toFixed(1)+'%';
op(S.eb[0],s(t,29,29.6));op(S.eb[1],s(t,30.2,30.8))}});
/* aria: 約34秒のアニメーション。新デザインを選んだ人が100人中50人から100人へ増えるにつれ、尤度比検定のzは上がり続けるのに、対数オッズで測るワルド検定のzは92人あたりの6.63で頂上に達し、99人で4.6、100人で0へ落ちる。対数オッズの目盛りは100%の近くで引き伸ばされ、標準誤差が距離より速く大きくなるためである。 */
Teaser.start({day:133,bounds:[0,5.2,15,22.4,29.6,34],gate:4.8,
captions:[
'新デザインを選んだのは、<b>案P</b>で90人、<b>案Q</b>で99人。なのに<span class="D">z値</span>は案Qのほうが低い。なぜ？',
'選ぶ人が増えると、<span class="A">尤度比検定のz</span>は上がり続ける。<span class="D">ロジスティック回帰のz（ワルド）</span>は<b>途中から落ちる</b>。',
'対数オッズは100%に近いほど<b>目盛りが伸びる</b>。90人→99人で<span class="B">距離</span>は2倍、<span class="D">標準誤差</span>は3倍。割ると下がる。',
'成約が10/20人から20/20人になっても、<span class="D">ワルドのz</span>はほぼ0。判断の前に<span class="A">尤度比検定</span>で確かめる。',
'対数オッズの<span class="D">ワルドのz</span>は、<b>効きすぎると落ちる</b>。zが小さくても、効果が小さいとは限らない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,xl=function(v){return v>0?v*Math.log(v):0};
// 100人中 100p 人。wa：対数オッズのワルド、lr：尤度比（どちらも z の大きさ）
var wa=S.wa=function(p){return p>=1?0:10*Math.sqrt(p*(1-p))*Math.log(p/(1-p))},lr=S.lr=function(p){return Math.sqrt(200*(xl(p)+xl(1-p)+Math.log(2)))};
S.lg=function(p){return Math.log(p/(1-p))};
// 場面1：100人のマス
var q=S.q=el('g',{},svg);S.pp=[[16,90,'案P','6.6'],[196,99,'案Q','4.6']].map(function(c){var g=el('g',{},q),a='',b='',m;for(i=0;i<100;i++){m='M'+(c[0]+15*(i%10))+','+(48+15*(i/10|0))+'h11v11h-11z';if(i<c[1])a+=m;else b+=m}
el('path',{d:a,'class':'fb','fill-opacity':.75},g);el('path',{d:b,style:'fill:var(--line)'},g);tx(g,c[0]+73,34,c[2]+'：'+c[1]+' / 100人','B b');var h=el('g',{},q);tx(h,c[0]+73,240,'z ＝ '+c[3],'D h');return{g:g,h:h}});
S.ask=el('g',{},q);tx(S.ask,180,268,'「五分五分ではない」証拠は、案Qのほうが強いはず','b');tx(S.ask,180,290,'z値はロジスティック回帰の出力','s');
// 場面2・5：人数と z
var g=S.g=el('g',{},svg),X=S.X=function(p){return 40+5.6*(100*p-50)},Y=S.Y=function(z){return 250-17.6*z};
el('path',{d:'M40,30V250H326','class':'li',fill:'none','stroke-width':1.5},g);[0,5,10].forEach(function(v){tx(g,32,Y(v)+4,''+v,'s','end')});
[50,60,70,80,90,100].forEach(function(v){tx(g,X(v/100),268,''+v,'s')});tx(g,183,289,'新デザインを選んだ人数（100人中）','s');tx(g,8,18,'z','b','start');
S.la=el('path',{'class':'la',fill:'none','stroke-width':3},g);S.lw=el('path',{'class':'ld',fill:'none','stroke-width':4},g);S.da=el('circle',{r:6,'class':'fa'},g);S.dw=el('circle',{r:7.5,'class':'fd'},g);
S.ta=tx(g,60,48,'','A b','start');S.tw=tx(g,60,78,'','D h','start');S.tn=tx(g,352,18,'','B b','end');
S.pk=el('g',{},g);[[.9,'案P 6.6',0,31,'middle'],[.99,'案Q 4.6',-16,18,'end']].forEach(function(c){var x=X(c[0]),y=Y(wa(c[0]));el('circle',{cx:x,cy:y,r:7,'class':'fd'},S.pk);tx(S.pk,x+c[2],y+c[3],c[1],'D b',c[4])});
S.fin=el('g',{},g);tx(S.fin,X(1)-14,Y(0)-8,'全員なら 0','D b','end');
// 場面3：等間隔の割合 → 対数オッズの目盛り
var c=S.c=el('g',{},svg),U=S.U=function(p){return 24+4.05*(100*p-50)*1.5},L=S.L=function(p){return 24+62*S.lg(p)};
tx(c,8,18,'選んだ割合（%）','s','start');tx(c,8,150,'対数オッズの目盛り','s','start');
S.bd=el('path',{style:'fill:var(--mk)'},c);S.fan=[50,60,70,80,90,95,99].map(function(v){var p=v/100;tx(c,U(p),40,v===95?'':''+v,v===90||v===99?'b':'');return{l:el('path',{'class':'li',fill:'none','stroke-width':v===90||v===99?2.4:1.3},c),p:p}});
el('line',{x1:14,x2:346,y1:50,y2:50,'class':'li','stroke-width':1.5},c);el('line',{x1:14,x2:346,y1:128,y2:128,'class':'li','stroke-width':1.5},c);
S.pt=el('circle',{r:7,'class':'fb'},c);S.pu=el('circle',{r:7,'class':'fb'},c);
S.ba=el('rect',{x:24,y:171,height:20,'class':'fb'},c);S.bt=tx(c,30,186,'','b','start');S.bt.setAttribute('style','fill:var(--bg)');S.bs=el('rect',{x:24,y:200,height:18,'class':'fd','fill-opacity':.7},c);S.st=tx(c,0,215,'','D b','start');
S.zq=tx(c,180,254,'','D h');S.zs=tx(c,180,282,'距離 ÷ 標準誤差 ＝ ワルドのz','s');
// 場面4：20人対20人
var w=S.w=el('g',{},svg);S.gr=[['旧',36,10],['新',98,20]].map(function(r){tx(w,8,r[1]+15,r[0],'b','start');S.gt=tx(w,352,r[1]+15,'10/20人','b','end');var a=[];for(i=0;i<20;i++)a.push(el('rect',{x:34+22*(i%10),y:r[1]-12+22*(i/10|0),width:17,height:17,style:'fill:var(--line)'},w));a.forEach(function(e,i){if(i<10&&r[0]==='旧'){e.setAttribute('style','');e.setAttribute('class','fb');e.setAttribute('fill-opacity',.75)}});return a});
S.wb=[[172,'d','D','ワルド'],[230,'a','A','尤度比']].map(function(r){tx(w,8,r[0]+17,r[3],r[2]+' b','start');return{b:el('rect',{x:66,y:r[0],height:24,'class':'f'+r[1],'fill-opacity':.75},w),t:tx(w,352,r[0]+19,'',r[2]+' h','end')}});
el('path',{d:'M66,164V262','class':'li','stroke-width':1.5},w);var x=66+44*1.96;S.cr=el('path',{d:'M'+x+',164V262','class':'li','stroke-width':2,'stroke-dasharray':'4 4'},w);tx(w,x,280,'1.96','b');S.pv=tx(w,352,286,'','A b','end');
S.z4=function(k){return k>=20?0:Math.log(k/(20-k))/Math.sqrt(.2+1/k+1/(20-k))};S.l4=function(k){return Math.sqrt(Math.max(0,2*(xl(k)+xl(20-k)+2*xl(10)-xl(k+10)-xl(30-k)-2*xl(20)+xl(40))))};
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,on5=s(t,29.9,30.4),p,z;
op(S.q,1-s(t,5.1,5.6));S.pp.forEach(function(o,i){op(o.g,s(t,.1+.6*i,.6+.6*i));op(o.h,s(t,1.8+.6*i,2.3+.6*i))});op(S.ask,s(t,3.1,3.6));
op(S.g,H.io(t,5.6,6.1,14.8,15.2)+on5);op(S.c,H.io(t,15.3,15.8,22.2,22.6));op(S.w,H.io(t,22.7,23.2,29.4,29.8));
// 人数を 50 → 100 へ
p=t>26?1:.5+.4*s(t,6.4,9.4)+.09*s(t,9.6,11.8)+.01*s(t,12.2,12.8);p=Math.round(100*p)/100;
S.la.setAttribute('d',H.curve(function(x){return Y(S.lr((x-40)/560+.5))},40,X(p)+.01,70));
var n=70,d='',i,v;for(i=0;i<=n;i++){v=.5+(p-.5)*(1-Math.pow(1-i/n,3));d+=(i?'L':'M')+X(v).toFixed(2)+','+Y(S.wa(v)).toFixed(1)}S.lw.setAttribute('d',d);
var pa=t>26?.99:p;S.da.setAttribute('cx',X(pa));S.da.setAttribute('cy',Y(S.lr(pa)));S.dw.setAttribute('cx',X(p));S.dw.setAttribute('cy',Y(S.wa(p)));
S.ta.textContent=t>26?'尤度比のz　8.6 → 11.3':'尤度比のz '+S.lr(p).toFixed(1);S.tw.textContent=t>26?'ワルドのz　6.6 → 4.6':'ワルドのz '+S.wa(p).toFixed(1);S.tn.textContent=t>26?'90人 → 99人':(100*p).toFixed(0)+'人';
op(S.pk,t>26?s(t,30.6,31.2):s(t,13.4,13.9));op(S.fin,t>26?s(t,31.4,32):s(t,13.4,13.9));
// 目盛りの引き伸ばし
z=s(t,15.9,17.2);var u1=S.U(.9),u2=S.U(.99),l1=u1+(S.L(.9)-u1)*z,l2=u2+(S.L(.99)-u2)*z;S.bd.setAttribute('d','M'+u1+',50V56L'+l1+','+(56+66*z)+'V'+(56+72*z)+'H'+l2+'V'+(56+66*z)+'L'+u2+',56V50z');S.fan.forEach(function(f){var a=S.U(f.p),b=S.L(f.p);f.l.setAttribute('d','M'+a+',50V56L'+(a+(b-a)*z).toFixed(1)+','+(56+66*z).toFixed(1)+'V'+(56+72*z).toFixed(1))});
p=.9+.09*s(t,18,20);var g=S.lg(p),e=1/(10*Math.sqrt(p*(1-p)));S.pt.setAttribute('cx',S.U(p));S.pt.setAttribute('cy',50);S.pu.setAttribute('cx',S.L(p));S.pu.setAttribute('cy',128);op(S.pu,s(t,17,17.4));
S.ba.setAttribute('width',62*g*s(t,17,17.6));S.bs.setAttribute('width',62*e*s(t,17,17.6));S.st.setAttribute('x',30+62*e);S.bt.textContent='距離 '+g.toFixed(1);S.st.textContent='標準誤差 '+e.toFixed(2);op(S.bt,s(t,17.4,17.8));op(S.st,s(t,17.4,17.8));
S.zq.textContent=g.toFixed(1)+' ÷ '+e.toFixed(2)+' ＝ '+(g/e).toFixed(1);op(S.zq,s(t,17.5,17.9));op(S.zs,s(t,17.5,17.9));
// 成約を1人ずつ増やす
var k=10+10*Math.max(0,Math.min(1,(t-23.8)/3.6)),K=Math.floor(k+1e-6),A=S.z4(K),B=S.l4(K);S.gr[1].forEach(function(r,i){r.setAttribute('class',i<K?'fb':'');r.setAttribute('style',i<K?'':'fill:var(--line)');r.setAttribute('fill-opacity',i<K?.75:1)});
S.gt.textContent=K+'/20人';S.wb[0].b.setAttribute('width',44*A);S.wb[1].b.setAttribute('width',44*B);S.wb[0].t.textContent='z '+A.toFixed(1);S.wb[1].t.textContent='z '+B.toFixed(1);S.pv.textContent='統計量17.3、p値0.003%';op(S.pv,s(t,27.6,28.1))}});
/* aria: 約33秒のアニメーション。割り付け比のチェックを100回分の点の山で表す。B群の1%が漏れると山は右へ動くが、64回は合格の範囲に残り、気づくのは36回ほど。人数を10万人から31万人に増やすと80回ほど気づける。 */
Teaser.start({day:134,bounds:[0,5.2,14,21.6,28.6,33],gate:4.8,
captions:[
'10万人の割り付けは、チェックに<b>合格</b>。では「<span class="B">B群</span>の1%が記録から漏れている」不具合は、ない？',
'同じテストを100回したとする。<span style="white-space:nowrap">1%漏れると</span>山は右へ動くが、<span class="D">気づく</span>のは<b>36回ほど</b>。',
'害は小さいとは限らない。漏れが購入直前の人に偏ると、<span class="B">B群</span>の<b><span style="white-space:nowrap">人数は1%減、</span><span style="white-space:nowrap">購入は10%減</span></b>。',
'人数を増やすほど、同じ1%の漏れでも山は右へ離れる。8割の確率で<span class="D">気づく</span>には約31万人。',
'<b>合格は「漏れなし」の証明ではない。</b>この人数で見える大きさの漏れが、見つからなかっただけ。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,X=S.X=function(z){return 120+41*z},B=S.B=232;
// 場面1：10万人が2つの箱へ分かれる。B の箱の下から漏れているかもしれない
var q=S.q=el('g',{},svg);tx(q,180,30,'10万人を 50：50 に','b');
S.a1=H.arrow(q,'i');S.a2=H.arrow(q,'i');[S.a1,S.a2].forEach(function(a){a.g.lastChild.setAttribute('style','fill:var(--sub)')});
[['a',95,'A群','50,164人','A'],['b',265,'B群','49,836人','B']].forEach(function(r){
el('rect',{x:r[1]-62,y:84,width:124,height:72,rx:6,'class':'f'+r[0]+' l'+r[0],'fill-opacity':.2,'stroke-width':2},q);
tx(q,r[1],112,r[2],r[4]+' b');tx(q,r[1],140,r[3],r[4]+' h')});
S.chk=el('g',{},q);tx(S.chk,95,196,'割り付け比のチェック','');tx(S.chk,95,222,'p値 0.30','b');tx(S.chk,95,252,'合格','h');
S.lk=el('g',{},q);S.dr=[];for(i=0;i<5;i++)S.dr.push(el('circle',{r:4.5,'class':'li',fill:'none','stroke-width':1.8},S.lk));
tx(S.lk,265,252,'1%漏れている？','b');
// 場面2・4・5：100回分の Z の山（正規分布の 0.5%, 1.5%, … 99.5% 点）
var g=S.g=el('g',{},svg);
S.zone=el('rect',{x:X(-1.96),y:92,width:X(1.96)-X(-1.96),height:B-92,style:'fill:var(--line)','fill-opacity':.55},g);
S.zl=tx(g,X(0),B+20,'合格の範囲','b');tx(g,X(0),B+37,'p値 5%以上','s');tx(g,352,B+20,'A群のほうが多い →','s','end');
el('line',{x1:8,x2:352,y1:B,y2:B,'class':'li','stroke-width':1.5},g);
[-1.96,1.96].forEach(function(z){el('line',{x1:X(z),x2:X(z),y1:92,y2:B,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g)});
// 標準正規の分位点（二分法）
var F=function(z){for(var s=0,k=0,n=200,h=z/n;k<n;k++){var u=(k+.5)*h;s+=Math.exp(-u*u/2)*h}return .5+s/Math.sqrt(2*Math.PI)};
var Q=function(p){for(var a=-4,b=4,k=0;k<40;k++){var m=(a+b)/2;F(m)<p?a=m:b=m}return a};
var r=H.rng(5),pile={};S.d=[];S.W=.2426;
for(i=0;i<100;i++){var z=Q((i+.5)/100),j=Math.floor((z-.371)/S.W),n=pile[j]=(pile[j]||0)+1;
S.d.push({z:z,x:.371+(j+.5)*S.W,y:B-9.4*(n-.5)-.6,o:r(),e:el('circle',{r:4.4},g)})}
S.h1=tx(g,8,26,'','b','start');S.h2=tx(g,8,48,'','s','start');
S.cl=el('g',{},g);S.ct=tx(S.cl,284,28,'','D b','end');S.n=tx(S.cl,352,30,'','D h','end');
S.miss=el('g',{},g);S.mt=tx(S.miss,X(0),82,'','b');
S.fin=el('g',{},g);tx(S.fin,X(0),40,'合格 64回','h');tx(S.fin,X(0),64,'漏れているのに','');
tx(S.fin,290,96,'気づく','D b');tx(S.fin,290,122,'36回','D h');tx(S.fin,8,290,'10万人、B群の1%が漏れている場合（5%水準）','s','start');
// 場面3：1マスの重さが違う2つの格子
var c=S.c=el('g',{},svg);S.out=[];
[[36,'B群の人数','1マス＝500人',1,'−1%'],[204,'B群の購入','1マス＝10人',10,'−10%']].forEach(function(p){
tx(c,p[0]+60,24,p[1],'B b');tx(c,p[0]+60,42,p[2],'s');var d='',k,o=[];
for(k=0;k<100;k++){var x=p[0]+12*(k%10),y=52+12*Math.floor(k/10);if(k<100-p[3])d+='M'+(x+.8)+','+(y+.8)+'h10.4v10.4h-10.4z';else{
el('rect',{x:x+.8,y:y+.8,width:10.4,height:10.4,style:'fill:var(--mk)'},c);o.push([y+.8,el('rect',{x:x+.8,width:10.4,height:10.4,'class':'fb'},c)])}}
el('path',{d:d,'class':'fb','fill-opacity':.6},c);S.out.push(o);p.t=tx(c,p[0]+60,204,p[4],'h');(S.pc=S.pc||[]).push(p.t)});
S.who=tx(c,180,228,'漏れた500人の CVR が 20% なら','s');
S.cv=tx(c,180,256,'','B b');S.fp=tx(c,180,284,'効果ゼロなのに 約55% で「有意差あり」','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X;
op(S.q,1-s(t,5.2,5.7));var k=s(t,.3,1);S.a1.set(160,42,160-50*k,42+36*k);S.a2.set(200,42,200+50*k,42+36*k);
op(S.chk,s(t,1.4,2));op(S.lk,s(t,2.8,3.4));
S.dr.forEach(function(e,i){var u=((t*.45+i/5)%1);e.setAttribute('cx',265);e.setAttribute('cy',(166+62*u).toFixed(1));op(e,Math.min(1,u*6,(1-u)*4))});
var last=t>28.4;op(S.g,io(t,5.6,6.1,13.8,14.2)+io(t,21.8,22.3,28.4,28.8)+s(t,29,29.5));
// 漏れの割合 ε と人数 N から Z の平均 √N ε/(2−ε)
var eps=t<14?.01*s(t,9,12):.01,N=t<21?1e5:last&&t>28.8?1e5:1e5+2.1e5*s(t,23.2,26.6),sh=Math.sqrt(N)*eps/(2-eps),hit=0;
S.d.forEach(function(p){var a=6+1.7*p.o,v=Math.max(0,Math.min(1,(t-a)/.7)),c=p.z+sh>1.9599||p.z+sh<-1.9601;
if(c&&v>=1)hit++;p.e.setAttribute('cx',X(p.x+sh).toFixed(1));p.e.setAttribute('cy',(p.y-(1-v*v)*(p.y-70)).toFixed(1));op(p.e,v>0?1:0);
p.e.setAttribute('class',c?'fd':'');p.e.setAttribute('style',c?'':'fill:var(--sub)')});
S.n.textContent=hit+'回';S.ct.textContent=eps>0?'気づいた':'不合格';S.mt.textContent=(eps>0?'見逃し ':'合格 ')+(100-hit)+'回';
S.h1.textContent=t<14.5?'B群の漏れ '+(100*eps).toFixed(1)+'%':'人数 '+Math.round(N/1e4)+'万人';
S.h2.textContent=t<14.5?'10万人のテストを100回':'B群の漏れは 1% のまま';
var f=t>28.8?0:1;op(S.h1,f);op(S.h2,f);op(S.cl,f*(t<14?s(t,8,8.5):1));op(S.miss,f*(t<14?s(t,8,8.5):1));op(S.fin,s(t,29.6,30.2));
// 格子
op(S.c,io(t,14.2,14.7,21.3,21.7));
S.out.forEach(function(o,j){o.forEach(function(p,i){var v=s(t,15.6+j*.9+.05*i,16.6+j*.9+.05*i);p[1].setAttribute('y',p[0]+26*v);op(p[1],.6*(1-v))})});
op(S.pc[0],s(t,16.3,16.8));op(S.pc[1],s(t,17.6,18.1));op(S.who,s(t,16.8,17.3));
var w=s(t,18.1,19);S.cv.textContent='B群の CVR 2.0%'+(w>0?' → '+(100*(1000-100*w)/(50000-500*w)).toFixed(2)+'%':'');op(S.cv,s(t,17.8,18.2));op(S.fp,s(t,19.2,19.8))}});
/* aria: 約33秒のアニメーション。ポアソン分布の平均λを動かすと、200日分のデータとのずれX²は谷を描き、データに合わせると一番小さくなる。その分だけ偶然の分布も左へ縮むので、合格ラインは11.07から9.49に下がり、10.05は不合格になる。 */
Teaser.start({day:135,bounds:[0,5.4,14,21.6,28.2,33],gate:5,
captions:[
'成約件数はポアソン分布に合うか。<span class="A">データの平均</span>を使うと、ずれ X² は<b>下がった</b>。これも合格？',
'λを動かして<span class="A">データ</span>に合わせると、<span class="D">ずれ X²</span> は谷底近くまで下がる。<b>近づけたのは自分</b>。',
'合わせれば、本当にポアソンでも X² は小さめに出る。<span class="B">合格ライン</span>も下げないと、5%の検定にならない。',
'残った<span class="D">ずれ</span>の正体は、0件の日と多い日の多さ。ポアソンとみなした標準誤差は<b>約12%小さすぎる</b>。',
'<b>データに合わせた分だけ、<span class="B">合格ライン</span>も下げる。</b>推定した母数1個につき、自由度を1つ引く。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,O=[35,47,48,29,26,15],nm=['0件','1件','2件','3件','4件','5件〜'];
S.E=function(l){for(var e=[],p=200*Math.exp(-l),r=200,j=0;j<5;j++){e.push(p);r-=p;p*=l/(j+1)}e.push(r);return e};
S.X2=function(l){return S.E(l).reduce(function(a,e,j){return a+(O[j]-e)*(O[j]-e)/e},0)};
// 場面1・5：X² の縦のものさし（8〜12）に2つの結果と合格ライン
var V=S.V=function(x){return 236-46*(x-8)},q=S.q=el('g',{},svg);
el('line',{x1:44,x2:44,y1:V(12),y2:V(8),'class':'li','stroke-width':1.5},q);
[8,9,10,11,12].forEach(function(v){tx(q,36,V(v)+4,''+v,'s','end')});tx(q,8,28,'ずれ X²','D b','start');
S.pt=[[130,10.76,'λ＝2.0','前年の平均に決めた','10.76'],[275,10.05,'λ＝2.1','データに合わせた','10.05']].map(function(p,k){var g=el('g',{},q);
el('circle',{cx:p[0],cy:V(p[1]),r:8,'class':'fd'},g);tx(g,p[0]+16,V(p[1])+(k?8:21),p[4],'D h','start');
tx(g,p[0],262,p[2],'b');tx(g,p[0],282,p[3],k?'A':'');return g});
S.l1=el('line',{x1:56,'class':'lb','stroke-width':3},q);S.l2=el('line',{x2:350,'class':'lb','stroke-width':3},q);
S.t1=tx(q,130,V(11.07)-10,'合格ライン 11.07','B b');S.t2=tx(q,275,0,'','B b');
S.v=[tx(q,130,V(10.76)+50,'合格','b'),tx(q,275,V(10.05)+42,'合格？','h'),tx(q,275,V(10.05)-20,'不合格','h')];
// 場面2：上に200日の棒とポアソンの期待日数、下に X² の谷
var g=S.g=el('g',{},svg),Y=S.Y=function(n){return 104-1.25*n},cx=S.cx=function(j){return 62+48*j};
O.forEach(function(o,j){el('rect',{x:cx(j)-17,y:Y(o),width:34,height:104-Y(o),'class':'fa','fill-opacity':.45},g);tx(g,cx(j),120,nm[j],'s')});
el('line',{x1:38,x2:326,y1:104,y2:104,'class':'li','stroke-width':1.5},g);
S.e=O.map(function(){return el('line',{'class':'li','stroke-width':3.5,style:'stroke:var(--ink)'},g)});
tx(g,8,16,'青：観測した日数','A b','start');tx(g,352,16,'横線：平均λのポアソン','','end');
var L=S.L=function(l){return 40+330*(l-1.65)},W=S.W=function(x){return 264-3.6*(x-8)};
S.val=el('path',{fill:'none','class':'ld','stroke-width':3.5},g);S.ball=el('circle',{r:7,'class':'fd'},g);
el('line',{x1:40,x2:336,y1:270,y2:270,'class':'li','stroke-width':1.5},g);
[1.8,2,2.2,2.4].forEach(function(l){tx(g,L(l),286,l.toFixed(1),'s')});tx(g,30,286,'λ','b','end');
S.num=tx(g,188,172,'','D h');S.ln=tx(g,188,196,'','b');
// 場面3：自由度 k の χ² 密度（k は 5→4 へ連続に動かす）
var c=S.c=el('g',{},svg);S.CX=function(x){return 24+22*x};
var lg=function(z){var a=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.001208650973866179,-.000005395239384953],y=z,u=z+5.5,s=1.000000000190015;u-=(z+.5)*Math.log(u);a.forEach(function(v){s+=v/++y});return -u+Math.log(2.5066282746310005*s/z)};
S.pdf=function(x,k){return x<=0?0:Math.exp((k/2-1)*Math.log(x)-x/2-k/2*Math.log(2)-lg(k/2))};
S.tail=function(a,k){for(var s=0,h=.05,x=a+h/2;x<60;x+=h)s+=S.pdf(x,k)*h;return s};
S.D=function(x,k){return 226-960*S.pdf(x,k)};
S.ar=el('path',{'class':'fd','fill-opacity':.55},c);S.fl=el('path',{'class':'fd','fill-opacity':.12},c);
S.old=el('path',{d:H.curve(function(x){return S.D((x-24)/22,5)},24,354,90),fill:'none','class':'li','stroke-width':1.8,'stroke-dasharray':'5 4'},c);
S.cv=el('path',{fill:'none','class':'ld','stroke-width':3},c);el('line',{x1:20,x2:354,y1:226,y2:226,'class':'li','stroke-width':1.5},c);
S.cl=el('line',{y1:160,y2:226,'class':'lb','stroke-width':3},c);S.ct=tx(c,0,150,'','B b');
S.tp=tx(c,352,84,'','D h','end');tx(c,352,104,'ラインを超える確率','s','end');
S.dl=el('g',{},c);el('path',{d:'M'+S.CX(10.05)+',230l-7,12h14z','class':'fa'},S.dl);tx(S.dl,S.CX(10.05),258,'今日のデータ 10.05','A b');
S.kt=tx(c,8,22,'','b','start');tx(c,8,42,'ポアソンが正しいときに出る X²','s','start');S.ok=tx(c,S.CX(10.05),282,'','b');
// 場面4：観測−期待（λ=2.1）
var w=S.w=el('g',{},svg);tx(w,8,26,'観測 − ポアソン（日数）','b','start');var e=S.E(2.1);
S.df=O.map(function(o,j){var d=o-e[j];return{d:d,r:el('rect',{x:cx(j)-17,width:34,'class':d>0?'fd':'','fill-opacity':.75,style:d>0?'':'fill:var(--sub)'},w),t:tx(w,cx(j),0,(d>0?'+':'−')+Math.abs(d).toFixed(1),(d>0?'D ':'')+'b'),n:tx(w,cx(j),d>0?166:140,nm[j],'')}});
el('line',{x1:38,x2:326,y1:148,y2:148,'class':'li','stroke-width':1.5},w);
S.dv=tx(w,180,260,'分散は平均の 1.28倍','h');tx(w,180,284,'ポアソンなら、分散＝平均','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,V=S.V,f=function(x){return x.toFixed(1)};
var fin=t>27.8;op(S.q,1-s(t,5.4,5.9)+s(t,28.4,28.9));
op(S.pt[0],fin?1:s(t,.3,.9));op(S.pt[1],fin?1:s(t,2.2,2.8));op(S.v[0],fin?1:s(t,1.2,1.7));op(S.v[1],fin?0:s(t,3.2,3.8));
var d=fin?s(t,29.6,31):0,lim=11.07-1.58*d;
S.l1.setAttribute('x2',fin?204:350);S.l1.setAttribute('y1',V(11.07));S.l1.setAttribute('y2',V(11.07));op(S.l1,fin?1:s(t,.7,1.2));op(S.t1,fin?1:s(t,.7,1.2));
S.l2.setAttribute('x1',204);S.l2.setAttribute('y1',V(lim));S.l2.setAttribute('y2',V(lim));op(S.l2,fin?1:0);S.t2.textContent='合格ライン '+lim.toFixed(2);S.t2.setAttribute('y',V(lim)+(d>.02?20:-10));
op(S.t2,fin?(d<.02?1:d>.5?s(d,.75,.95):0):0);op(S.v[2],s(t,31,31.5));
// 谷：λ を 1.7→2.5→2.1 と動かし、通ったところに線を残す
op(S.g,io(t,5.7,6.2,13.6,14));var a=s(t,6.8,10),b=s(t,10.4,12.2),l=1.7+.8*a-.4*b,E=S.E(l),x=S.X2(l),m=1.7+.8*a;
S.e.forEach(function(e,j){e.setAttribute('x1',S.cx(j)-21);e.setAttribute('x2',S.cx(j)+21);e.setAttribute('y1',f(S.Y(E[j])));e.setAttribute('y2',f(S.Y(E[j])))});
S.val.setAttribute('d',H.curve(function(p){return S.W(S.X2(1.65+(p-40)/330))},S.L(1.7),S.L(m)+.01,60));
S.ball.setAttribute('cx',f(S.L(l)));S.ball.setAttribute('cy',f(S.W(x)));S.num.textContent='X² '+x.toFixed(2);S.ln.textContent='λ＝'+l.toFixed(2);
// 自由度 5→4、次に合格ライン 11.07→9.49
op(S.c,io(t,14.1,14.6,21.2,21.6));var u=s(t,15.4,17),z=s(t,18.4,20),k=5-u,cr=11.07-1.58*z,C=S.CX;
var P=function(x0){var p='',n=70;for(var i=0;i<=n;i++){var X=x0+(15-x0)*i/n;p+=(i?'L':'M')+f(C(X))+','+f(S.D(X,k))}return p};
S.cv.setAttribute('d',P(0));S.fl.setAttribute('d',P(0)+'V226H24z');S.ar.setAttribute('d',P(cr)+'V226H'+f(C(cr))+'z');op(S.old,.9*s(u,0,.3));
S.cl.setAttribute('x1',C(cr));S.cl.setAttribute('x2',C(cr));S.ct.setAttribute('x',C(cr)+30);S.ct.textContent='合格ライン '+cr.toFixed(2);
S.tp.textContent=(100*S.tail(cr,k)).toFixed(1)+'%';S.kt.textContent=u<.5?'λ を決めておいた場合（自由度5）':'λ をデータに合わせた場合（自由度4）';
op(S.dl,s(u,.5,1));op(S.ok,s(u,.5,1));S.ok.textContent=cr>10.05?'まだ合格':'不合格';
// 観測−期待
op(S.w,io(t,21.7,22.2,27.9,28.3));S.df.forEach(function(o,j){var v=o.d*s(t,22.6+.25*j,23.4+.25*j),h=Math.abs(7.6*v);o.r.setAttribute('y',f(v>0?148-h:148));o.r.setAttribute('height',f(h));
o.t.setAttribute('y',f(v>0?142-h:163+h));op(o.t,s(t,23+.25*j,23.5+.25*j));op(o.n,1)});op(S.dv,s(t,25.4,26))}});
/* aria: 約33秒のアニメーション。行と列の合計が決まった3行3列の表では、4マスの数を動かすと残り5マスが引き算で連動する。差がない表を100枚作るとX²は4のまわりに積もり、今日の表の15.32はその外にあるので、3案には差があると判断できる。 */
Teaser.start({day:136,bounds:[0,5.4,14.4,21.8,28.6,33],gate:5,
captions:[
'3案の満足度を比べた9マスの表。<b>9−1で自由度8</b>なら、<span class="A">X²</span> は5%点に届かない。「差はない」？',
'合計を守るなら、<span class="D">自由に書けるのは4マス</span>だけ。残り5マスは、引き算で勝手に決まる。',
'差がない表を100枚作ると、X² は平均約4に積もる。<span class="A">今日の表</span>は、その外れにある。',
'どこが違う？ 偶然のぶれを1としてずれを測ると、<span class="A">案Bの「満足」の少なさ</span>が一番目立つ。',
'自由度は、マスの数ではなく、<b>合計を守ったまま<span class="D">自由に動けるマス</span>の数</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;S.O=[[600,1000,400],[540,1020,440],[630,1010,360]];S.R=[1770,3030,1200];
var cx=S.cx=[92,164,236],cy=S.cy=[58,102,146],F=S.F=function(v){return Math.round(v).toLocaleString('en-US')};
// 表（場面1・2・4・5で共通）
var g=S.g=el('g',{},svg);['満足','普通','不満'].forEach(function(n,j){tx(g,cx[j],28,n,'')});['案A','案B','案C'].forEach(function(n,i){tx(g,10,cy[i]+5,n,'b','start')});
S.c=[];for(i=0;i<3;i++)for(j=0;j<3;j++){var fr=i<2&&j<2,a={x:cx[j]-33,y:cy[i]-19,width:66,height:38,rx:5};
S.c.push({i:i,j:j,fr:fr,bg:el('rect',Object.assign({'class':'li',fill:'none','stroke-width':1.2,'stroke-opacity':.55},a),g),au:el('rect',Object.assign({style:'fill:var(--line)'},a),g),
f:el('rect',Object.assign({'class':'fd ld','fill-opacity':.24,'stroke-width':2.2},a),g),hl:el('rect',Object.assign({style:'fill:var(--mk)'},a),g),z:el('rect',Object.assign({'class':'fa'},a),g),t:tx(g,cx[j],cy[i]+5,'','b')})}
S.tot=el('g',{},g);tx(S.tot,318,28,'合計','s');cy.forEach(function(y){tx(S.tot,318,y+5,'2,000','')});tx(S.tot,10,195,'合計','s','start');S.R.forEach(function(v,j){tx(S.tot,cx[j],195,F(v),'')});
el('path',{d:'M282,38V200M8,174H348',fill:'none','class':'li','stroke-width':1.2},S.tot);
// 場面1の文
var q=S.q=el('g',{},svg);tx(q,92,240,'X² 15.32','A h');S.q2=el('g',{},q);tx(S.q2,180,240,'＜','h');tx(S.q2,264,240,'15.51','h');tx(S.q2,264,262,'自由度8の5%点','s');S.q3=tx(q,180,290,'この自由度8は正しい？','b');
// 場面2の文
var w=S.w=el('g',{},svg);S.w1=tx(w,100,244,'','D h');tx(w,100,268,'自由に書いた','D');S.w2=tx(w,260,244,'','h');tx(w,260,268,'合計から決まった','');
// 場面3：差がない表100枚（3案とも 29.5%, 50.5%, 20% で 2,000人ずつ）
var d=S.d=el('g',{},svg),X=S.X=function(v){return 18+18*v},B=222,r=H.rng(1),pile={};S.p=[];var sum=0;S.over=0;
for(var k=0;k<100;k++){var T=[],C=[0,0,0],x=0;for(i=0;i<3;i++){var n=[0,0,0];for(j=0;j<2000;j++){var u=r(),m=u<.295?0:u<.8?1:2;n[m]++;C[m]++}T.push(n)}
for(i=0;i<3;i++)for(j=0;j<3;j++){var E=C[j]/3;x+=(T[i][j]-E)*(T[i][j]-E)/E}
sum+=x;if(x>9.488)S.over++;var b=Math.floor((x-9.488)/.6),h=pile[b]=(pile[b]||0)+1;S.p.push({x:X(9.488+(b+.5)*.6),y:B-5-9.4*(h-1),v:x,e:el('circle',{r:4.4},d)})}
S.mean=sum/100;
el('line',{x1:8,x2:352,y1:B,y2:B,'class':'li','stroke-width':1.5},d);[0,4,8,12,16].forEach(function(v){tx(d,X(v),B+17,''+v,'s')});
tx(d,352,B+17,'X²','b','end');S.n=tx(d,8,24,'','b','start');S.m=tx(d,8,46,'','','start');
S.l4=el('g',{},d);el('line',{x1:X(9.488),x2:X(9.488),y1:96,y2:B,'class':'ld','stroke-width':3},S.l4);tx(S.l4,X(9.488),66,'自由度4','D b');tx(S.l4,X(9.488),86,'5%点 9.49','D b');
S.l8=el('g',{},d);el('line',{x1:X(15.51),x2:X(15.51),y1:96,y2:B,'class':'li','stroke-width':2,'stroke-dasharray':'5 4'},S.l8);tx(S.l8,X(15.51),66,'自由度8','s');tx(S.l8,X(15.51),86,'5%点 15.51','s');
S.td=el('g',{},d);el('circle',{cx:X(15.32),cy:B-9,r:8,'class':'fa'},S.td);tx(S.td,350,268,'今日の表 15.32','A h','end');tx(S.td,350,289,'p値 0.4%','A b','end');
// 場面4の文、場面5の文
S.z1=tx(svg,180,216,'数字：ずれ ÷ 差がないときの標準偏差','s');S.z2=el('g',{},svg);tx(S.z2,180,250,'案Bの「満足」 −3.00','A h');tx(S.z2,180,276,'540人。差がなければ 590人','');
S.e=el('g',{},svg);tx(S.e,180,240,'(3−1) × (3−1) ＝ 4','D h');tx(S.e,180,270,'行 r、列 c なら自由度は (r−1)(c−1)','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.q,1-s(t,5.4,5.9));op(S.q2,s(t,1.8,2.4));op(S.q3,s(t,3,3.6));
var s2=io(t,5.4,5.9,14,14.4),s4=io(t,21.9,22.4,28.1,28.5),s5=s(t,28.7,29.2),big=t>14.45&&t<21.85?0:1;
op(S.g,big*(t<14.5?1-s(t,14,14.4):t<28.6?s4:s5));op(S.w,io(t,5.9,6.4,14,14.4));op(S.tot,t>21.8&&t<28.6?0:1);S.g.setAttribute('transform',t>21.8&&t<28.6?'translate(28,0)':'');
// 自由な4マスの値（11〜13.2秒に揺らし、最後は今日の表）
var w=s(t,11,11.3)*(1-s(t,12.9,13.2)),u=t-11,V=[[600+90*w*Math.sin(3.1*u),1000+80*w*Math.sin(2.3*u+1)],[540+70*w*Math.sin(2.7*u+2),1020+90*w*Math.sin(3.7*u)]];
V=V.map(function(r){r=r.map(Math.round);return r.concat(2000-r[0]-r[1])});V.push(S.R.map(function(c,j){return c-V[0][j]-V[1][j]}));
var at=[[6.6,7.1,7.8],[8.3,8.8,9.4],[9.9,10.1,10.3]],nf=0,na=0;
S.c.forEach(function(c){var i=c.i,j=c.j,a=at[i][j],on=s(t,a,a+.3),mid=t>=5.4&&t<14.45,z4=t>21.85&&t<28.6;
if(mid&&t>a+.15)c.fr?nf++:na++;
op(c.f,c.fr?(mid?on:t>28.6?s(t,29.6,30.2):0):0);op(c.au,c.fr?0:mid?.8*on:t>28.6?.8*s(t,29.6,30.2):0);op(c.hl,c.fr||!mid?0:on*(1-s(t,a+.5,a+1)));
var E=S.R[j]/3,dv=S.O[i][j]-E,sd=Math.sqrt(E*4000*(6000-S.R[j])/6000/5999),v=dv/sd,k=s(t,22.9+.16*(3*i+j),23.5+.16*(3*i+j));
op(c.z,z4?.62*k*Math.pow(Math.abs(v)/3,1.5):0);
if(z4){c.t.textContent=k<.5?S.F(S.O[i][j]):Math.abs(v)<.005?'0':(v>0?'+':'−')+Math.abs(v).toFixed(2);op(c.t,Math.abs(2*k-1))}
else{c.t.textContent=S.F(mid?V[i][j]:S.O[i][j]);op(c.t,t<5.4?1:mid?(t<5.9?1-s(t,5.4,5.8):on):1)}});
S.w1.textContent=nf+'マス';S.w2.textContent=na+'マス';
// 100枚の X² が積もる
op(S.d,io(t,14.5,15,21.4,21.8));var n=0,m=0;S.p.forEach(function(p,k){var a=k<4?15+.4*k:16.6+.018*(k-4),v=Math.max(0,Math.min(1,(t-a)/.5));if(v>=1){n++;m+=p.v}
p.e.setAttribute('cx',p.x.toFixed(1));p.e.setAttribute('cy',(p.y-(1-v*v)*(p.y-60)).toFixed(1));op(p.e,v>0?1:0);p.e.setAttribute('class',p.v>9.488?'fd':'');p.e.setAttribute('style',p.v>9.488?'':'fill:var(--sub)')});
S.n.textContent='差がない表 '+n+'枚';S.m.textContent=n?'X² の平均 '+(m/n).toFixed(1):'';
op(S.l4,s(t,18.6,19.1));op(S.l8,s(t,15,15.5));op(S.td,s(t,19.4,20));
op(S.z1,s4*s(t,23,23.5));op(S.z2,s4*s(t,25,25.6));op(S.e,s(t,30,30.6))}});
/* aria: 約34秒のアニメーション。200人それぞれを、旧版の結果から新版の結果へ1本の線で結ぶ。170人の線は平らで、傾いたのは新版だけ完了の22本と旧版だけ完了の8本。公平なコイン30回ではめったに起きない偏りなので、差があると判断できる。 */
Teaser.start({day:137,bounds:[0,5.4,14.2,21.6,29.4,34],gate:5,
captions:[
'同じ200人が<span class="A">旧版</span>と<span class="B">新版</span>を両方操作。完了率は60%と67%、2標本の検定で p＝0.146。差はない？',
'<b>1人を1本の線</b>で結ぶ。平らな170人は、どちらが良いかを語らない。証拠は<span class="D">傾いた30人</span>だけ。',
'差がなければ、30人は<b>公平なコイン30回</b>。<span class="D">22対8</span>以上に偏る確率は、1.6%しかない。',
'完了率2つの報告では足りない。同じ60%と67%でも、<span class="D">食い違い</span>が少ないほど証拠は強くなる。',
'同じ人で2つの比率を比べるなら、<span class="D">結果が食い違った人</span>を数える。これが<b>マクネマー検定</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
// 左＝旧版、右＝新版。上の帯が完了、下の帯が未完了。1人 0.8px
var L=S.L=92,R=S.R=268,U=.8,T=36,G=38; // T 上端、G 帯の間のすき間
S.y=function(n,done){return T+U*(n+.5)+(n>=done?G:0)};
var g=S.g=el('g',{},svg);S.sd=[el('g',{},g),el('g',{},g)];
[[L-9,120,'a'],[R+3,134,'b']].forEach(function(c,j){var g=S.sd[j];el('rect',{x:c[0],y:T,width:6,height:U*c[1],'class':'f'+c[2]},g);
el('rect',{x:c[0]+.7,y:T+U*c[1]+G+.7,width:4.6,height:U*(200-c[1])-1.4,fill:'none','class':'l'+c[2],'stroke-width':1.4},g)});
tx(S.sd[0],L,24,'旧版','A b');tx(S.sd[1],R,24,'新版','B b');S.wh=tx(g,180,24,'','s');
[[L-16,120,'60%','A','end'],[R+16,134,'67%','B','start']].forEach(function(c,j){var g=S.sd[j];tx(g,c[0],T+U*c[1]/2-4,c[2],c[3]+' h',c[4]);tx(g,c[0],T+U*c[1]/2+16,'完了',c[3],c[4]);tx(g,c[0],T+G+U*(200+c[1])/2+5,'未完了','s',c[4])});
S.fl=el('path',{fill:'none','class':'li','stroke-width':.8},g);S.up=el('path',{fill:'none','class':'ld','stroke-width':1.5},g);S.dn=el('path',{fill:'none','class':'ld','stroke-width':1.5,'stroke-dasharray':'5 3'},g);
// 食い違いが b 人（新版だけ）と c＝b−14 人（旧版だけ）のときの線の本数。合計はいつも 120人と134人
S.lines=function(b,show){var c=b-14,a=134-b,d=66-c,f='',u='',v='',i,n=0,y=S.y,z=function(x){return x.toFixed(1)};
for(i=0;i<200;i++){if(!show(i))continue;n++;
if(i<a)f+='M'+L+','+z(y(i,120))+'H'+R;
else if(i<a+d){var l=200-d+(i-a);f+='M'+L+','+z(y(l,120))+'H'+R}
else if(i<a+d+b){k=i-a-d;u+='M'+L+','+z(y(120+k,120))+'L'+R+','+z(y(a+k,134))}
else{k=i-a-d-b;v+='M'+L+','+z(y(a+k,120))+'L'+R+','+z(y(134+k,134))}}
S.fl.setAttribute('d',f||'M0,0');S.up.setAttribute('d',u||'M0,0');S.dn.setAttribute('d',v||'M0,0');return n};
var r=H.rng(3);S.o=[];for(i=0;i<200;i++)S.o.push([r(),i]);S.o.sort(function(a,b){return a[0]-b[0]});S.rk=[];S.o.forEach(function(p,q){S.rk[p[1]]=q});
S.q=el('g',{},svg);tx(S.q,180,130,'？','h');tx(S.q,180,278,'p＝0.146 だから「差があるとは言えない」？','b');
S.n=tx(svg,180,264,'','b');
S.t2=el('g',{},svg);tx(S.t2,100,264,'傾いた 30人','D h');tx(S.t2,100,288,'平らな170人は同じ結果','s');tx(S.t2,344,264,'↗ 新版だけ完了 22人','D b','end');tx(S.t2,344,288,'↘ 旧版だけ完了 8人','D b','end');
// 場面3：食い違った人を1人ずつ数える歩み。上へ＝新版だけ、下へ＝旧版だけ
var c=S.c=el('g',{},svg),X=S.X=function(n){return 34+8.2*n},Y=S.Y=function(v){return 160-6.1*v};
el('rect',{x:X(0),y:Y(14),width:X(30)-X(0),height:Y(-14)-Y(14),style:'fill:var(--line)','fill-opacity':.45},c);
el('line',{x1:X(0),x2:X(30),y1:Y(0),y2:Y(0),'class':'li','stroke-width':1.2},c);
[14,-14].forEach(function(v){el('line',{x1:X(0),x2:X(30),y1:Y(v),y2:Y(v),'class':'li','stroke-width':1.6,'stroke-dasharray':'5 4'},c)});
tx(c,8,24,'縦：新版だけ − 旧版だけ（人）','','start');tx(c,26,Y(14)+5,'14','s','end');tx(c,26,Y(0)+5,'0','s','end');tx(c,26,Y(-14)+5,'−14','s','end');
S.wk=[];r=H.rng(S.seed=11);S.far=0;for(k=0;k<60;k++){var w=[0],p=0;for(i=0;i<30;i++){p+=r()<.5?1:-1;w.push(p)}if(Math.abs(p)>=14)S.far++;S.wk.push({w:w,e:el('path',{fill:'none','class':'li','stroke-width':1.1,'stroke-opacity':.32,'stroke-linejoin':'round'},c)})}
var od=[];for(i=0;i<30;i++)od.push([r(),i<22?1:-1]);od.sort(function(a,b){return a[0]-b[0]});var v=0;S.me=[0].concat(od.map(function(p){return v+=p[1]}));
S.mp=el('path',{fill:'none','class':'ld','stroke-width':3.5,'stroke-linejoin':'round'},c);S.mb=el('circle',{r:6,'class':'fd'},c);
S.ml=tx(c,8,45,'橙：今日の30人（並ぶ順番は一例）','D','start');S.mt=el('g',{},c);tx(S.mt,X(30)+12,Y(14)+7,'22対8','D h','start');
S.ct=tx(c,X(30)+12,Y(0)-4,'公平な','','start');S.ct2=tx(c,X(30)+12,Y(0)+15,'コイン','','start');
S.pv=tx(c,180,286,'30人の差が ±14 以上になる確率 1.6%','b');
// 場面4：重なりを変える
S.w=el('g',{},svg);S.w1=tx(S.w,100,264,'','D b');S.w2=tx(S.w,100,288,'','D b');S.w3=tx(S.w,268,264,'','h');S.w4=tx(S.w,268,288,'','b');
S.e=el('g',{},svg);tx(S.e,180,264,'22人 対 8人','D h');tx(S.e,180,288,'(22−8) ÷ √(22+8) ＝ 2.56、正確な p＝0.016','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.g,1-s(t,14.1,14.5)+s(t,21.7,22.2));op(S.sd[0],s(t,.1,.6));op(S.sd[1],s(t,1.1,1.6));op(S.q,io(t,2.6,3.2,5.4,5.8));
// 1人ずつ線を引く
var m=t<14.3?Math.round(200*(t<7?.02*Math.max(0,t-6)+0:.02+.98*s(t,7,10)))||0:200,b=22;if(t<6)m=0;
if(t>21.5&&t<29.35)b=Math.round(54-32*s(t,24,27));
S.lines(b,function(i){return S.rk[i]<m});var dim=t<14.3?s(t,10.6,11.4):t<29.35?.75:1;
op(S.fl,.75-.6*dim);
S.n.textContent=m+'人';op(S.n,io(t,6,6.4,10.4,10.8));op(S.t2,io(t,11.3,11.9,13.9,14.3));
// コイン30回の歩み
op(S.c,io(t,14.5,15,21.2,21.6));var pa=function(w,n){var d='',k=Math.floor(n),f=n-k;for(var i=0;i<=k;i++)d+=(i?'L':'M')+S.X(i).toFixed(1)+','+S.Y(w[i]).toFixed(1);if(k<30&&f>0)d+='L'+S.X(n).toFixed(1)+','+S.Y(w[k]+(w[k+1]-w[k])*f).toFixed(1);return d};
S.wk.forEach(function(o,i){var n=30*Math.max(0,Math.min(1,(t-15-.025*i)/1.3));o.e.setAttribute('d',pa(o.w,n))});
var n=30*Math.max(0,Math.min(1,(t-17.7)/1.9)),k=Math.min(29,Math.floor(n));S.mp.setAttribute('d',pa(S.me,n));S.mb.setAttribute('cx',S.X(n).toFixed(1));S.mb.setAttribute('cy',S.Y(S.me[k]+(S.me[k+1]-S.me[k])*(n-k)).toFixed(1));
op(S.mb,t>17.5?1:0);op(S.mt,s(t,19.5,19.9));op(S.pv,s(t,19.8,20.3));op(S.ml,s(t,17.2,17.7));op(S.ct,s(t,16.6,17.1));op(S.ct2,s(t,16.6,17.1));
// 同じ完了率で、食い違いの人数だけを変える
op(S.w,io(t,22,22.5,29,29.4));var c=b-14,z=14/Math.sqrt(b+c);S.w1.textContent='↗ 新版だけ '+b+'人';S.w2.textContent='↘ 旧版だけ '+c+'人';S.w3.textContent='z '+z.toFixed(2);S.w4.textContent=z>1.96?'有意':'有意でない';
S.wh.textContent=b>22?'仮の200人':'今日の200人';op(S.wh,io(t,22,22.5,29,29.4));op(S.e,s(t,29.9,30.5))}});
/* aria: 約34秒のアニメーション。PCでもスマホでもBのCVRが上なのに、合算するとAが上に見えるのは客層の割合が違うため。層の中だけで、Bの成約が期待より何人多いかを矢印で出し、PCの16人とスマホの5.6人をつなぐと、偶然の幅を超えて有意になる。 */
Teaser.start({day:138,bounds:[0,5.6,13.4,22.6,29,34],gate:5.2,
captions:[
'新案<span class="B">B</span>は、PCでもスマホでも上だが有意でない。合算すると<span class="A">A</span>の圧勝。<span class="B">B</span>は見送り？',
'<span class="B">Bの線</span>はどこでも<span class="A">A</span>より上。合算で負けたのは、<b>Aの客の8割はPC、Bの8割はスマホ</b>だったから。',
'層の中だけで比べ、<span class="D">Bの成約が「差がない場合」より何人多いか</span>を足すと、偶然の幅を超える。',
'もしスマホだけ逆向きなら、<span class="D">ずれ</span>は<b>打ち消し合う</b>。足す前に、層ごとの向きも見る。',
'2群で客層が違うなら、表は足さない。<b>層ごとの<span class="D">「期待からのずれ」</span>を足す。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,X=S.X=function(v){return 40+24*v};
function dot(p,x,y,n,c){return el('circle',{cx:x,cy:y,r:(.17*Math.sqrt(n)).toFixed(1),'class':'f'+c,'fill-opacity':.8},p)}
// 場面1：CVR の軸に、人数を面積にした丸
var q=S.q=el('g',{},svg);
S.rw=[['PC　p=0.064（有意でない）',66,10,4000,'10.0%',12,1000,'12.0%'],['スマホ　p=0.21（有意でない）',152,2,1000,'2.0%',2.7,4000,'2.7%'],['合算　p<0.0001',242,8.4,5000,'8.4%',4.56,5000,'4.56%']].map(function(r,i){
 var g=el('g',{},q),y=r[1];tx(g,8,y-37,r[0],'b','start');el('line',{x1:8,x2:352,y1:y,y2:y,'class':'li','stroke-width':1,'stroke-dasharray':i<2?'none':'5 4'},g);
 var d=el('g',{},g);dot(d,X(r[2]),y,r[3],'a');dot(d,X(r[5]),y,r[6],'b');
 tx(d,X(r[2]),y-17,'A '+r[4],'A b');if(i<2)tx(d,Math.min(326,X(r[5])),y+27,'B '+r[7],'B b');else tx(d,X(r[5]),y-17,'B '+r[7],'B b');return{g:g,d:d}});
S.mv=[[10,66,4000,8.4,'a'],[2,152,1000,8.4,'a'],[12,66,1000,4.56,'b'],[2.7,152,4000,4.56,'b']].map(function(r){return{r:r,e:dot(q,0,0,r[2],r[4])}});
S.ask=tx(q,180,286,'丸の面積＝人数、横の位置＝CVR','s');
// 場面2：PCの割合と合算CVR
var m=S.m=el('g',{},svg),P=S.P=function(s){return 48+272*s},Y=S.Y=function(v){return 246-16.5*v};
el('path',{d:'M48,30V246H336',fill:'none','class':'li','stroke-width':1.2},m);
[0,5,10].forEach(function(v){tx(m,42,Y(v)+4,v+'%','s','end')});
tx(m,48,264,'全員スマホ','s','start');tx(m,336,264,'全員PC','s','end');tx(m,190,284,'客のうちPCの割合','');
S.f8=el('line',{x1:P(.8),x2:P(.8),y1:Y(10.14),y2:246,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},m);
S.t8=tx(m,P(.8)-6,236,'もしBの客も8割がPCなら','b','end');
el('line',{x1:P(0),y1:Y(2),x2:P(1),y2:Y(10),'class':'la','stroke-width':2.5},m);el('line',{x1:P(0),y1:Y(2.7),x2:P(1),y2:Y(12),'class':'lb','stroke-width':2.5},m);
el('circle',{cx:P(.8),cy:Y(8.4),r:9,'class':'fa'},m);S.la=tx(m,P(.8)+12,Y(8.4)+20,'A 8.4%','A b','start');
S.gb=el('circle',{cx:P(.2),cy:Y(4.56),r:9,'class':'lb','stroke-width':2,'fill-opacity':0},m);S.pb=el('circle',{r:9,'class':'fb'},m);S.tb=tx(m,0,0,'','B h');
S.eq=tx(m,60,48,'合算のCVR','b','start');
// 場面3〜5：期待からのずれ（人）
var U=S.U=function(d){return 160+7.7*d},g=S.g=el('g',{},svg);
S.leg=tx(g,352,22,'灰色＝差がなくても出る幅（95%）','s','end');
function row(p,y,h){return{y:y,b:el('rect',{y:y-h/2,height:h,rx:3,style:'fill:var(--line)'},p),z:el('line',{x1:160,x2:160,y1:y-h/2-5,y2:y+h/2+5,'class':'li','stroke-width':1.5},p)}}
var a=el('g',{},g);S.r1=row(a,72,26);tx(a,8,46,'PC　Bの成約 120人、差がなければ104人','','start');S.a1=H.arrow(a,'d');S.n1=tx(a,300,77,'+16人','D b','start');
var b=S.g2=el('g',{},g);S.r2=row(b,144,26);S.s2=[tx(b,8,118,'スマホ　108人、差がなければ102.4人','','start'),tx(b,8,118,'スマホ　仮に52人（差がなければ57.6人）','','start')];S.a2=H.arrow(b,'d');S.n2=tx(b,0,149,'','D b','start');
var c=S.g3=el('g',{},svg);S.r3=row(c,220,34);S.t3=tx(c,8,190,'束ねる','b','start');S.c1=H.arrow(c,'d');S.c2=H.arrow(c,'d');S.n3=tx(c,352,266,'','D h','end');S.p3=tx(c,8,266,'','b','start');S.w3=tx(c,8,288,'','s','start');
// まとめ：上は表を足した場合
var e=S.e=el('g',{},svg);tx(e,8,42,'表を足す','b','start');el('line',{x1:8,x2:352,y1:92,y2:92,'class':'li','stroke-width':1,'stroke-dasharray':'5 4'},e);
dot(e,X(8.4),92,5000,'a');dot(e,X(4.56),92,5000,'b');tx(e,X(8.4),74,'A 8.4%','A b');tx(e,X(4.56),74,'B 4.56%','B b');tx(e,180,130,'客層の違いが混ざり、Aが勝って見える','s');
S.V=function(x,o){return 1.96*Math.sqrt(x)};
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X;
op(S.q,1-s(t,5.6,6.1));op(S.rw[0].g,s(t,.1,.6));op(S.rw[1].g,s(t,.9,1.4));op(S.rw[2].g,s(t,2.1,2.5));op(S.rw[2].d,s(t,3.7,4.1));op(S.ask,s(t,.3,.8));
var k=s(t,2.4,3.8);S.mv.forEach(function(m){var r=m.r;m.e.setAttribute('cx',X(r[0]+(r[3]-r[0])*k));m.e.setAttribute('cy',r[1]+(242-r[1])*k);op(m.e,k>0?1-s(t,3.8,4.1):0)});
// 割合のつまみ
op(S.m,io(t,6,6.6,12.9,13.3));var w=.2+.6*s(t,8.2,11),v=2.7+9.3*w,x=S.P(w),y=S.Y(v);
S.pb.setAttribute('cx',x);S.pb.setAttribute('cy',y);S.tb.setAttribute('x',Math.max(102,x-34));S.tb.setAttribute('y',y-18-14*(1-s(w,.2,.45)));S.tb.textContent='B '+(w>.2?v.toFixed(1):'4.56')+'%';
op(S.gb,s(t,8.3,8.8));op(S.f8,s(t,10.8,11.3));op(S.t8,s(t,10.8,11.3));
// ずれの矢印
op(S.g,io(t,13.4,14,28.6,29));op(S.g3,s(t,16.8,17.4));op(S.e,s(t,29.3,29.9));
var U=S.U,f=s(t,24,25.6)*(1-s(t,28.7,29.2)),d2=5.6-11.2*f,V2=19.96+(11.356-19.96)*f,V1=74.562,g=s(t,14,15),h=s(t,15.4,16.4);
function band(r,w){r.b.setAttribute('x',U(-w).toFixed(1));r.b.setAttribute('width',(15.4*w).toFixed(1))}
band(S.r1,S.V(V1));band(S.r2,S.V(V2));
S.a1.set(U(0),72,U(16*g),72);S.a2.set(U(0),144,U(d2*h),144);op(S.n1,s(t,14.8,15.3));op(S.g2,s(t,15,15.5));
S.n2.setAttribute('x',U(S.V(V2))+8);S.n2.textContent=(d2>=0?'+':'−')+Math.abs(d2).toFixed(1)+'人';op(S.n2,s(t,16.2,16.7));
op(S.s2[0],1-s(f,0,.4));op(S.s2[1],s(f,.6,1));
// 矢印が下りてきてつながる
var m1=s(t,17.4,18.4),m2=s(t,18.8,20),y1=72+148*m1,y2=144+76*m2;
S.c1.set(U(0),y1,U(16),y1);op(S.c1.g,s(t,17.3,17.5));
S.c2.set(U(16*m2),y2+7*f,U(16*m2+d2),y2+7*f);op(S.c2.g,s(t,18.7,18.9));
band(S.r3,S.V(V1*m1+V2*m2));
var T=16*m1+d2*m2,e=s(t,20.2,20.8);S.n3.textContent='+'+T.toFixed(1)+'人';op(S.n3,m1>.9?s(t,18.3,18.7):0);
S.p3.textContent=f<.5?'幅を超えた　p=0.026':'幅の中　p=0.26';var q=f<.5?1-s(f,0,.12):s(f,.88,1);op(S.p3,e*q);
S.w3.textContent=f<.5?'偶然の幅 √(16.9²＋8.8²) ≈ 19.1人':'偶然の幅 √(16.9²＋6.6²) ≈ 18.2人';op(S.w3,e*q);
S.t3.textContent=t>29.2?'ずれを足す（16＋5.6）':f>.5?'束ねる（16−5.6）':'束ねる（16＋5.6）'}});
/* aria: 約34秒のアニメーション。クーポン4群のCVRの点を並べ替えても、カイ二乗は6.74のまま動かず限界に届かない。傾向の検定の値は順番で0.09や1.30に変わり、額の順に戻すと6.62となって限界を超える。探す方向を3つから1つに絞ると、p値は0.081から0.010に下がる。 */
Teaser.start({day:139,bounds:[0,5.4,15.4,22.4,29.6,34],gate:5,
captions:[
'<span class="A">クーポン額が上がるほどCVRも上がる</span>。なのに<span class="B">χ²検定</span>では有意にならない。なぜ？',
'額の<b>順番を入れ替えても</b>、<span class="B">χ²</span>は同じ。<span class="D">傾向の検定</span>は順番を見るので、値が大きく変わる。',
'差がなくても、<span class="B">3方向</span>に探せば大きな値が出やすい。<span class="D">1方向</span>に絞ると、同じくらいの値でもまれ。',
'ただし、<span class="A">本当の形</span>が直線から外れるほど、<span class="D">傾向の検定</span>は差を見つけにくくなる。',
'群に順番があるなら、<span class="D">1方向</span>に絞る。直線に近い変化は、<span class="B">3方向</span>に分けるより見つけやすい。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,X=S.X=function(k){return 78+72*k},Y=S.Y=function(x){return 158-58*(x/25-3.6)};
S.x=[100,113,121,138];
// 点の図。縦線は全体の平均からのずれ
var g=S.g=el('g',{},svg);el('line',{x1:34,x2:338,y1:Y(118),y2:Y(118),'class':'li','stroke-width':1.5,'stroke-dasharray':'5 4'},g);S.av=tx(g,34,Y(118)-7,'平均','s');
S.st=S.x.map(function(){return el('line',{'class':'la','stroke-width':3,'stroke-opacity':.45},g)});
S.ln=el('line',{'class':'ld','stroke-width':3.5,'stroke-linecap':'round'},g);
S.pt=S.x.map(function(v){return el('circle',{r:8,'class':'fa'},g)});S.lb=S.x.map(function(v){return tx(g,0,0,(v/25).toFixed(1)+'%','A b')});
S.ax=el('g',{},g);[0,1,2,3].forEach(function(k){tx(S.ax,X(k),180,k*100+'円')});
S.sh=['直線的に増える','300円だけ効く','真ん中だけ効く'].map(function(s){return tx(g,180,24,'本当の形：'+s,'b')});
// 2本のメーター
function meter(y,c,C,name,lim){var o={g:el('g',{},svg)};tx(o.g,80,y+13,name,C+' b','end');el('line',{x1:88,x2:302,y1:y+18,y2:y+18,'class':'li','stroke-width':1},o.g);
o.b=el('rect',{x:88,y:y,height:16,'class':'f'+c,'fill-opacity':.6},o.g);o.v=tx(o.g,354,y+15,'',C+' h','end');
o.l=el('g',{},o.g);el('line',{x1:88+26*lim,x2:88+26*lim,y1:y-5,y2:y+20,'class':'li','stroke-width':2.5},o.l);tx(o.l,88+26*lim,y-9,'5%の限界 '+lim.toFixed(2),'s');return o}
S.m1=meter(216,'b','B','χ²',7.81);S.m2=meter(268,'d','D','傾向',3.84);
S.pf=[tx(S.m1.g,94,229,'p=0.081','b','start'),tx(S.m2.g,94,281,'p=0.010','b','start')];
S.pw=tx(svg,8,206,'検出力＝見つけられる確率。ずれの大きさはそろえた','s','start');
S.bf=tx(svg,8,22,'順番の軸は、結果を見る前に決める','s','start');
// 場面3：カイ二乗分布の形を自由度3→1へ
var c=S.c=el('g',{},svg),Q=S.Q=function(v){return 30+35*v};
S.ar=el('path',{'class':'fd','fill-opacity':.6},c);S.cv=el('path',{fill:'none','class':'li','stroke-width':3},c);
el('line',{x1:30,x2:346,y1:240,y2:240,'class':'li','stroke-width':1.2},c);
[0,2,4,6,8].forEach(function(v){tx(c,Q(v),257,''+v,'s')});
S.ob=el('line',{y1:172,y2:240,'class':'ld','stroke-width':3},c);S.ot=tx(c,0,164,'','D b');
tx(c,188,273,'差がないときの、検定の値の出やすさ','s');
S.d3=tx(c,346,40,'3方向に探す','B b','end');S.d1=tx(c,346,40,'1方向だけ','D b','end');S.pp=tx(c,346,72,'','D h','end');
tx(c,346,92,'差がなくても、これ以上が出る確率','s','end');S.sp=tx(c,188,292,'6.74のうち6.62（98%）が、直線の向きだけで出た','');
// 自由度 k のカイ二乗分布の密度と上側確率（k は1〜3の途中の値も使う）
function lg(z){var a=0;while(z<8){a-=Math.log(z);z++}return a+(z-.5)*Math.log(z)-z+.9189385332+1/(12*z)-1/(360*z*z*z)}
S.den=function(k,x){return Math.exp((k/2-1)*Math.log(x)-x/2-k/2*Math.log(2)-lg(k/2))};
S.up=function(k,x){var a=k/2,z=x/2,q=1,r=1,n;for(n=1;n<60;n++){q*=z/(a+n);r+=q}return 1-r*Math.exp(a*Math.log(z)-z-lg(a+1))};
S.Phi=function(x){var h=x/200,r=0,j;for(j=0;j<200;j++)r+=Math.exp(-Math.pow((j+.5)*h,2)/2);return .5+r*h/Math.sqrt(2*Math.PI)};
// 場面4：平均0・長さ1にそろえた3つの形
S.f=[[-1.5,-.5,.5,1.5],[-.25,-.25,-.25,.75],[-.5,.5,.5,-.5]].map(S.un=function(a){var n=Math.sqrt(a.reduce(function(p,v){return p+v*v},0));return a.map(function(v){return v/n})});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y,i,p,y=[],on4=t>=22.4&&t<29.6;
op(S.g,1-s(t,15,15.4)+io(t,22.5,23.1,29.2,29.6)+s(t,29.7,30.3));
// 並び：p[i]=点 i の置き場所
var K=[[5.4,[0,1,2,3]],[7.4,[2,0,3,1]],[9.6,[2,0,1,3]],[12.8,[0,1,2,3]]];p=K[0][1];
for(i=1;i<4;i++){var z=s(t,K[i][0]-1.1,K[i][0]);if(z>0)p=K[i-1][1].map(function(a,j){return a+(K[i][1][j]-a)*z})}
if(on4)p=[0,1,2,3];
// 途中の位置も、そのまま「額」として式に入れる（いつ止めても正しい値）
var U=0,W=0;S.x.forEach(function(x,i){var q=p[i]-1.5;U+=q*(x-118);W+=q*q;y.push(Y(x))});var T=U*U/(.0472*.9528*2500*W),sl=U/W;
var r=1;if(on4){var a=s(t,24.2,25.3),d=s(t,26.4,27.5),f=S.un(S.f[0].map(function(v,i){return (v+(S.f[1][i]-v)*a)*(1-d)+S.f[2][i]*d}));
 r=0;f.forEach(function(v,i){r+=v*S.f[0][i];y[i]=Y(118)-66*v});sl=0}
S.pt.forEach(function(e,i){var x=X(p[i]),q=on4||t>=5.4?1:s(t,.4+.6*i,.8+.6*i),dx=[8,16,14,-6][i],up=[24,24,31,-15][i];e.setAttribute('cx',x);e.setAttribute('cy',y[i]);op(e,q);op(S.st[i],q);
 S.st[i].setAttribute('x1',x);S.st[i].setAttribute('x2',x);S.st[i].setAttribute('y1',Y(118));S.st[i].setAttribute('y2',y[i]);S.lb[i].setAttribute('x',x+dx);S.lb[i].setAttribute('y',y[i]+up);op(S.lb[i],on4?0:q)});
var k=on4?66*r/Math.sqrt(5):sl/25*58;S.ln.setAttribute('x1',X(-.35));S.ln.setAttribute('x2',X(3.35));S.ln.setAttribute('y1',Y(118)+1.85*k);S.ln.setAttribute('y2',Y(118)-1.85*k);op(S.ln,s(t,7.6,8.1));
S.sh.forEach(function(e,i){op(e,on4?[1-s(t,24.2,24.6),s(t,24.9,25.3)*(1-s(t,26.4,26.8)),s(t,27.1,27.5)][i]:0)});
op(S.bf,s(t,30.4,31));
// メーター
var M=1-s(t,15,15.4)+io(t,22.5,23.1,29.2,29.6)+s(t,29.7,30.3),g=on4?1:s(t,2.6,4);
var c2=6.742,v1=on4?.645*8:c2*g,pw=S.Phi(2.8016*r-1.96)+S.Phi(-2.8016*r-1.96),v2=on4?pw*8:T;
S.m1.b.setAttribute('width',26*v1);S.m2.b.setAttribute('width',(26*v2).toFixed(1));
S.m1.v.textContent=on4?'64%':c2.toFixed(2);S.m2.v.textContent=on4?Math.round(100*pw)+'%':T.toFixed(2);
S.pf.forEach(function(e){op(e,s(t,30.4,31))});
op(S.m1.v,on4?1:s(t,3.7,4.2));op(S.m1.g,M);op(S.m2.g,M*s(t,7.6,8.1));op(S.m1.l,on4?0:1);op(S.m2.l,on4?0:1);op(S.pw,on4?M:0);
// 分布の形
op(S.c,io(t,15.5,16.1,22,22.4));var w=s(t,17.8,20),n=3-2*w,o=6.742-.123*w,Q=S.Q,A=function(x){return 240-760*S.den(n,(x-30)/35)},x0=30.05;
while(A(x0)<48&&x0<60)x0+=.5;S.cv.setAttribute('d',H.curve(A,x0,346,110));S.ar.setAttribute('d','M'+Q(o)+',240'+H.curve(A,Q(o),346,30).replace('M','L')+'V240z');
S.ob.setAttribute('x1',Q(o));S.ob.setAttribute('x2',Q(o));S.ot.setAttribute('x',Q(o));S.ot.textContent='今日の値 '+o.toFixed(2);S.pp.textContent='p = '+S.up(n,o).toFixed(3);
op(S.d3,1-s(t,17.8,18.3));op(S.d1,s(t,19.4,20));op(S.sp,s(t,20.2,20.8))}});
/* aria: 約34秒のアニメーション。4案に差がなくても、いちばん高い案と低い案を後から選んでt検定すると、400回中80回、20%が有意になる。F検定は、群平均の散らばりと群の中の散らばりを同じ分散の面積で比べる。4つの平均が同じでも、群の中の散らばりを4分から1.5分に縮めると、Fは1.60から11.4に上がる。 */
Teaser.start({day:140,bounds:[0,5.4,14.6,22,29,33.5],gate:5,
captions:[
'4案の利用時間。いちばん高い<span class="D">D</span>と低い<span class="D">A</span>を選んでt検定するとp=0.039。Dの勝ちと言える？',
'4案に<b>差がなくても</b>、<span class="D">最高と最低</span>を後から選んで比べると、5%のはずの誤りが<b>約20%</b>になる。',
'F検定は4案を一度に見る。<span class="D">群平均の散らばり</span>は<span class="A">群の中の散らばり</span>から予想される大きさの何倍か。',
'<span class="D">4つの平均</span>は動かさず、<span class="A">群の中の散らばり</span>だけ縮める。同じ平均の差でも、Fは大きくなる。',
'平均に違いがあるかは、<span class="D">群平均の散らばり</span>と<span class="A">群の中の散らばり</span>の比で調べる。どれが違うかは別の検定で。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k,M=S.M=[10,10.8,11.4,12.4];
S.Y=function(v){return 118-9*(v-11.15)};
// 各群25人。標準正規の分位点に並べ、標本標準偏差がちょうど1になるようにそろえる
var r=H.rng(4);S.z=M.map(function(){var a=[],q=0;for(i=0;i<25;i++){var u=(i+.5)/25,lo=-5,hi=5;for(k=0;k<40;k++){var m=(lo+hi)/2,h=m/60,c=.5;for(j=0;j<60;j++)c+=h*Math.exp(-Math.pow((j+.5)*h,2)/2)/2.5066283;if(c<u)lo=m;else hi=m}a.push([lo,0]);q+=lo*lo}
 a.forEach(function(v,i){v[0]/=Math.sqrt(q/24);v[1]=2*((i*.618+r()*.25)%1)-1});return a});
function cloud(p,wid){return{c:M.map(function(){return el('path',{'class':'la',fill:'none','stroke-width':4.6,'stroke-linecap':'round','stroke-opacity':.5},p)}),m:M.map(function(){return el('line',{'class':'ld','stroke-width':5,'stroke-linecap':'round'},p)}),
 l:M.map(function(_,i){return tx(p,0,0,'ABCD'[i],'b')})}}
S.put=function(o,x0,dx,w,k,sd,yl){o.c.forEach(function(e,i){var m=11.15+k*(M[i]-11.15),x=x0+dx*i;e.setAttribute('d',S.z[i].map(function(v){return'M'+(x+w*v[1]).toFixed(1)+','+S.Y(m+sd*v[0]).toFixed(1)+'h0'}).join(''));
 o.m[i].setAttribute('x1',x-w-4);o.m[i].setAttribute('x2',x+w+4);o.m[i].setAttribute('y1',S.Y(m));o.m[i].setAttribute('y2',S.Y(m));o.l[i].setAttribute('x',x);o.l[i].setAttribute('y',yl)})};
// 主役の図（場面1・3・4・5の左）
var g=S.g=el('g',{},svg);S.A=cloud(g);S.mv=M.map(function(v,i){return tx(g,54+84*i,244,v.toFixed(1)+'分',i%3?'':'D b')});S.q=tx(g,180,280,'差は2.4分。Dが良い？　偶然？','b');
// 場面2：差がない400回
var c=S.c=el('g',{},svg),X=S.X=function(v){return 28+68*v};S.B0=262;S.P=4.7;
r=H.rng(72);function nm(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())}
S.sim=[];var cnt={};for(i=0;i<400;i++){var G=[];for(j=0;j<4;j++){var a=0,b=0;for(k=0;k<25;k++){var z=nm();a+=z;b+=z*z}G.push([a/25,(b-a*a/25)/24])}G.sort(function(p,q){return p[0]-q[0]});
 var se=Math.sqrt((G[3][1]+G[0][1])/25),v=G.map(function(q){return(q[0]-G[0][0])/se}),n=Math.floor(v[3]/.1);cnt[n]=(cnt[n]||0)+1;S.sim.push({v:v,x:X(.1*n+.05),y:S.B0-S.P*(cnt[n]-.4),s:v[3]>2.0106})}
el('rect',{x:X(2.0106),y:112,width:352-X(2.0106),height:150,'class':'fd','fill-opacity':.1},c);
S.rf=el('path',{d:H.curve(function(x){return S.B0-400*.1*S.P*2*.3969*Math.pow(1+Math.pow((x-28)/68,2)/48,-24.5)},28,352,80),fill:'none','class':'li','stroke-width':2,'stroke-dasharray':'5 4'},c);
S.rt=tx(c,28,56,'点線：差がない2案を普通に比べた場合（誤り5%）','s','start');
S.p0=el('path',{'class':'li',fill:'none','stroke-width':4.4,'stroke-linecap':'round'},c);S.p1=el('path',{'class':'ld',fill:'none','stroke-width':4.4,'stroke-linecap':'round'},c);
el('line',{x1:20,x2:352,y1:S.B0+1,y2:S.B0+1,'class':'li','stroke-width':1.2},c);el('line',{x1:X(2.0106),x2:X(2.0106),y1:112,y2:268,'class':'ld','stroke-width':2},c);
tx(c,X(2.0106),284,'有意の限界 2.01','D b');tx(c,28,284,'t の値','s','start');
S.h1=tx(c,350,136,'','D h','end');S.h2=tx(c,350,158,'','D b','end');
S.top=el('g',{},c);S.sp=el('line',{x1:28,y1:46,y2:46,'class':'ld','stroke-width':3},S.top);S.d=[0,1,2,3].map(function(i){return el('circle',{cy:46,r:6,'class':i%3?'':'fd',style:i%3?'fill:var(--sub)':''},S.top)});
S.t1=tx(S.top,28,28,'最低','D b');S.t2=tx(S.top,0,28,'最高','D b');S.fl=el('circle',{r:5},c);
// 場面3・4：面積＝分散（1辺12で1分）
var q=S.sq=el('g',{},svg);S.qo=el('rect',{x:236,'class':'fd ld','fill-opacity':.3,'stroke-width':2},q);S.qd=el('rect',{x:236,'class':'la',fill:'none','stroke-width':2,'stroke-dasharray':'4 3'},q);S.qi=el('rect',{x:236,'class':'fa la','fill-opacity':.35,'stroke-width':2},q);
S.no=tx(q,0,0,'','D b','start');S.ni=tx(q,0,0,'','A b','start');
tx(q,236,136,'平均の分散×25人','D','start');tx(q,236,222,'群の中の分散','A','start');
S.sd=tx(q,8,22,'','A b','start');S.F=tx(q,180,268,'','h');S.lim=tx(q,180,290,'','s');
// まとめ
var e=S.e=el('g',{},svg);S.E=cloud(e);S.et=[tx(e,92,262,'F=1.60','h'),tx(e,268,262,'F=11.4','D h'),tx(e,92,284,'標準偏差 4分、p=0.19','s'),tx(e,268,284,'1.5分、p<0.0001','s'),tx(e,180,22,'平均は左右で同じ','b')];
S.put(S.E,214,36,11,1,1.5,232);
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,i;
// 群の図
var L=t>14.4,E=t>28.9;op(S.g,1-s(t,5.4,5.9)+io(t,14.8,15.4,28.5,28.9)+s(t,29.2,29.8));
var kk=L&&!E?(1.3-.51*(1-s(t,16.4,18.4)))-.3*s(t,18.9,20.1):1,sd=L&&!E?4-2.5*s(t,23,26.4):4;
if(E)S.put(S.A,38,36,11,1,4,232);else if(L)S.put(S.A,30,50,15,kk,sd,230);else S.put(S.A,54,84,22,1,4,226);
S.A.m.forEach(function(e,i){op(e,!L&&i%3?1-.65*s(t,2.4,2.9):1)});S.A.c.forEach(function(e,i){op(e,!L&&i%3?1-.65*s(t,2.4,2.9):1)});
S.mv.forEach(function(e){op(e,L?0:s(t,.8,1.4))});op(S.q,L?0:s(t,3,3.6));
// 差がない実験をくり返す
op(S.c,io(t,5.8,6.4,14,14.4));var T0=6.5,P=1.1,u=(t-T0)/P,id=Math.max(0,Math.min(2,Math.floor(u))),f=u<0?0:Math.min(1,u-id),n=u<3?id+(f>.95?1:0):Math.min(400,Math.round(3+397*Math.pow(s(t,T0+3*P,12.8),1.6)));
if(u<0)n=0;var a='',b='',c=0;for(i=0;i<n;i++){var q=S.sim[i],m='M'+q.x.toFixed(1)+','+q.y.toFixed(1)+'h0';if(q.s){b+=m;c++}else a+=m}
S.p0.setAttribute('d',a||'M0,0');S.p1.setAttribute('d',b||'M0,0');
var o=S.sim[u<3?id:Math.max(0,n-1)],w=u<3?s(f,0,.4):1;S.d.forEach(function(e,i){e.setAttribute('cx',X(o.v[i]*w))});S.sp.setAttribute('x2',X(o.v[3]*w));S.t2.setAttribute('x',X(o.v[3]*w));
op(S.t1,o.v[3]*w>.55?1:0);op(S.top,1-s(t,12.8,13.2));
S.fl.setAttribute('cx',X(o.v[3])+(o.x-X(o.v[3]))*s(f,.5,.95));S.fl.setAttribute('cy',46+(o.y-46)*s(f,.5,.95));S.fl.setAttribute('class','fd');op(S.fl,u>=0&&u<3&&f>.5&&f<=.95?1:0);
S.h1.textContent=n?'有意 '+Math.round(100*c/n)+'%':'';op(S.h1,s(t,9.9,10.4));S.h2.textContent=n+'回中 '+c+'回';op(S.h2,s(t,9.9,10.4));op(S.rf,s(t,12.6,13.1));op(S.rt,s(t,12.6,13.1));
// 2つの正方形
op(S.sq,io(t,14.9,15.5,28.5,28.9));var z=12,B=25.583*kk*kk,W=sd*sd,x=z*Math.sqrt(B),y=z*sd;
function R(e,h,yb){e.setAttribute('width',h.toFixed(1));e.setAttribute('height',h.toFixed(1));e.setAttribute('y',(yb-h).toFixed(1))}
R(S.qo,x,118);R(S.qd,y,118);R(S.qi,y,204);
S.no.setAttribute('x',236+x+6);S.no.setAttribute('y',84);S.no.textContent=B.toFixed(1);S.ni.setAttribute('x',236+y+6);S.ni.setAttribute('y',200);S.ni.textContent=W>9.95?W.toFixed(1):W.toFixed(2);
S.sd.textContent='群の中の標準偏差 '+sd.toFixed(1)+'分';var F=B/W;S.F.textContent='F ＝ '+B.toFixed(1)+' ÷ '+(W>9.95?W.toFixed(1):W.toFixed(2))+' ＝ '+(F>=9.95?F.toFixed(1):F.toFixed(2));S.F.setAttribute('class',F>2.6995?'D h':'h');
S.lim.textContent=t<20?'仮に平均の差を変えると（5%の限界は 2.70）':F>2.6995?'5%の限界 2.70 を超えた':'今日のデータ。差がなければおよそ1、限界は 2.70';
op(S.e,s(t,29.2,29.8))}});
/* aria: 約34秒のアニメーション。5つのp値を、予算0.05を5等分した限界と比べると有意は1つだけ。1つ有意になるたびに予算を残りの個数で分け直すと、限界が0.01、0.0125、0.0167とゆるみ、3つが有意になって4つ目で止まる。最初に誤る時点で差のない仮説は全部残っているので、保証は変わらない。 */
Teaser.start({day:141,bounds:[0,5.4,16,23.4,29.6,34],gate:5,
captions:[
'5指標のp値を、<span class="A">0.05÷5＝0.01</span>と比べると、<span class="D">有意</span>は1つ。同じ保証のまま、増やせる？',
'小さい順に見て、1つ<span class="D">有意</span>になるたび<span class="A">予算0.05</span>を<b>残りの個数で分け直す</b>。超えたら止まる。',
'<b>最初に誤る時点</b>では、差のない仮説は<b>まだ全部残っている</b>。だから割る数は、必ずその個数以上。',
'5指標のうち4つに効果がある実験を100回。4つとも見つけた回は、<span class="A">ボンフェローニ</span>より<span class="D">ホルム</span>が多い。',
'小さい順に見て、1つ通るたび割る数を1つ減らす。保証は同じで、<span class="D">有意</span>は減らず、増えることもある。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,X=S.X=function(p){return 10+6800*p};S.p=[.004,.011,.015,.030,.041];
// 予算の棒と、小さい順のp値の棒
var g=S.g=el('g',{},svg);S.ti=tx(g,180,24,'','b');
S.sg=[0,1,2,3,4].map(function(i){return el('rect',{y:36,height:26,'class':'fa la','fill-opacity':.25,'stroke-width':1.5},g)});S.sl=tx(g,0,54,'','A b');
S.Y=function(i){return 88+36*i};
S.rb=S.p.map(function(p,i){return el('rect',{x:10,y:S.Y(i),width:6800*p,height:20,rx:2,style:'fill:var(--line)'},g)});S.ro=S.p.map(function(p,i){return el('rect',{x:10,y:S.Y(i),width:6800*p,height:20,rx:2,'class':'fd','fill-opacity':.7},g)});
S.rt=S.p.map(function(p,i){return tx(g,352,S.Y(i)+15,p.toFixed(3),'b','end')});
S.tk=[5,4,3,2].map(function(k,i){return el('line',{x1:X(.05/k),x2:X(.05/k),y1:S.Y(i)-7,y2:S.Y(i)+27,'class':'la','stroke-width':3},g)});
S.lm=el('line',{y1:62,'class':'la','stroke-width':3},g);
S.n=tx(g,180,290,'','D h');S.st=tx(g,X(.030)+10,S.Y(3)+15,'超えて停止','','start');
// 場面3：5つの仮説を小さい順に調べる
var w=S.w=el('g',{},svg);tx(w,180,24,'例：5つのうち3つは、本当は差がない','b');
S.dv=[5,4,3,2,1].map(function(k,i){return tx(w,48+66*i,56,'÷'+k,'A b')});
S.cd=[0,1,2,3,4].map(function(i){var c=el('g',{},w),e=i<2;el('rect',{x:-28,y:68,width:56,height:44,rx:6,'class':e?'fb lb':'li',style:e?'':'fill:var(--line)','fill-opacity':e?.2:1,'stroke-width':1.5},c);tx(c,0,95,e?'効果':'差なし',e?'B b':'b');return c});
S.rg=el('rect',{y:62,width:64,height:56,rx:9,fill:'none','class':'ld','stroke-width':3.5},w);S.rl=tx(w,0,138,'最初の誤り','D b');
S.mx=tx(w,180,166,'','A b');
S.bx=el('rect',{x:10,y:196,width:340,height:34,'class':'li',fill:'none','stroke-width':1.5,'stroke-dasharray':'5 4'},w);
S.bk=[0,1,2].map(function(i){var c=el('g',{},w);el('rect',{x:-56.6,y:-17,width:113.3,height:34,'class':'fd ld','fill-opacity':.3,'stroke-width':1.5},c);tx(c,0,5,'0.05÷3','D b');return c});
S.bt=tx(w,180,256,'1つでも誤る確率は、3つ足した 0.05 以下','b');S.bs=tx(w,180,280,'最初の誤りの後に限界がゆるんでも、この確率は同じ','s');
// 場面4：100回の実験（本当に効果のある4つは、1つずつなら検出力80%）
var r=H.rng(41),Z=[2.5758,2.4977,2.394,2.2414,1.96];function nm(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())}
S.sim=[];for(i=0;i<100;i++){var z=[],j,k=0;for(j=0;j<5;j++)z.push([Math.abs(nm()+(j<4?2.8016:0)),j]);var b=z.filter(function(v){return v[1]<4&&v[0]>Z[0]}).length;z.sort(function(p,q){return q[0]-p[0]});while(k<5&&z[k][0]>Z[k])k++;S.sim.push([b===4,z.slice(0,k).filter(function(v){return v[1]<4}).length===4])}
var c=S.c=el('g',{},svg);S.pg=[['li','stroke-opacity',.28],['la','stroke-opacity',.85],['ld','stroke-opacity',.85]].map(function(q){var a={fill:'none','stroke-width':17,'class':q[0]};a[q[1]]=q[2];return el('path',a,c)});
S.ct=tx(c,10,26,'','b','start');
tx(c,234,82,'ボンフェローニ','A b','start');S.c1=tx(c,234,110,'','A h','start');tx(c,234,162,'ホルム','D b','start');S.c2=tx(c,234,190,'','D h','start');tx(c,234,210,'（青もふくむ）','s','start');
tx(c,10,272,'各指標は、単独なら検出力80%。指標どうしは独立。','s','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,i;
var h=t>=5.4,E=t>29.5;op(S.g,1-s(t,15.6,16)+s(t,29.7,30.3));
// k＝残りの個数（分け直す途中は連続に変わる）
var k=5-s(t,7.5,8.5)-s(t,9.9,10.9)-s(t,12.3,13.3);if(E)k=2;
var sm=0,n=Math.ceil(k-1e-9),fr=k-(n-1);// 最後の1区画だけが縮んで消える
var W=340/(n-1+fr);S.sg.forEach(function(e,i){var a=i<n-1?W:i===n-1?W*fr:0;e.setAttribute('x',10+sm);e.setAttribute('width',a.toFixed(1));op(e,a>1?s(t,.2,.7):0);sm+=a});
var m=Math.round(k),L=.05/m,nm=['','','0.025','0.0167','0.0125','0.01'][m],stl=Math.abs(k-m)<.02;
S.ti.textContent=E?'割る数　5 → 4 → 3 → 2':'予算 0.05 ÷ '+m+(m===3?' ≈ ':' ＝ ')+nm;S.sl.textContent=nm;S.sl.setAttribute('x',10+W/2);op(S.sl,E?0:s(t,.4,.9)*(stl?1:0));op(S.ti,s(t,.4,.9)*(stl||E?1:.25));
var x=10+W,row=h?5-m:4;if(E)row=3;S.lm.setAttribute('x1',x);S.lm.setAttribute('x2',x);
var y0=h?S.Y(0)+27+36*(5-k):S.Y(4)+27;if(t>=5.4&&t<6.2)y0=S.Y(4)+27-(144)*s(t,5.4,6.2);S.lm.setAttribute('y2',62+(y0-62)*s(t,2,3));op(S.lm,E?0:s(t,1.9,2.1));
S.tk.forEach(function(e,i){op(e,E?1:i<3?s(t,[7.4,9.8,12.2][i],[7.6,10,12.4][i]):0)});
S.rt.forEach(function(e,i){op(e,s(t,.8+.2*i,1.2+.2*i))});S.rb.forEach(function(e,i){op(e,s(t,.8+.2*i,1.2+.2*i))});
var ps=[3.1,8.9,11.3],c=0;S.ro.forEach(function(e,i){var v=i<3?s(t,ps[i],ps[i]+.5):0;if(v>.5)c++;op(e,v)});
S.n.textContent='有意は '+c+'つ'+(t>14.1&&!E||E?'（1つ → 3つ）':'');if(c===3)S.n.textContent=t>14.1?'有意は 1つ → 3つ':'有意は 3つ';op(S.n,s(t,3.4,3.9));op(S.st,E?1:s(t,13.6,14.1));
// なぜ保証が保たれるか：並び順を変えても、最初の「差なし」の割る数は3以上
op(S.w,io(t,16.1,16.7,23,23.4));var a=s(t,17.4,18.3),b=s(t,18.9,19.8),f=a+b,pos=[3-3*a,4-3*b,f,1+f,2+f];// 効果の2枚が前へ出て、差なしの3枚が1つずつ下がる
S.cd.forEach(function(e,i){e.setAttribute('transform','translate('+(48+66*pos[i]).toFixed(1)+',0)')});
S.rg.setAttribute('x',48+66*f-32);S.rl.setAttribute('x',48+66*f);
var d=5-Math.round(f);S.mx.textContent='このときの限界は 0.05÷'+d+(d===3?'（いちばんゆるい場合）':'');op(S.mx,Math.abs(f-Math.round(f))<.03?1:0);
S.dv.forEach(function(e,i){op(e,Math.max(.35,1-Math.abs(i-f)))});
op(S.bx,s(t,19.9,20.4));S.bk.forEach(function(e,i){var z=s(t,20.2+.4*i,20.8+.4*i);e.setAttribute('transform','translate('+(66.7+113.3*i).toFixed(1)+','+(203+10*z).toFixed(1)+')');op(e,z)});
op(S.bt,s(t,21.5,22));op(S.bs,s(t,21.8,22.3));
// 100回
op(S.c,io(t,23.5,24.1,29.2,29.6));var N=Math.round(100*Math.max(0,Math.min(1,(t-24.2)/3.4))),D=['','',''],q=[0,0];for(i=0;i<100;i++){var v=i<N?S.sim[i]:[0,0];if(v[0])q[0]++;if(v[1])q[1]++;D[v[0]?1:v[1]?2:0]+=i<N?'M'+(10+21*(i%10))+','+(50+21*Math.floor(i/10))+'h17':''}
S.pg.forEach(function(e,i){e.setAttribute('d',D[i]||'M0,0')});S.ct.textContent='4つとも見つけた回（'+N+'回中）';S.c1.textContent=q[0]+'回';S.c2.textContent=q[1]+'回'}});
/* aria: 約32秒のアニメーション。効かない施策180件と効く施策20件を p＜0.05 の門に通すと、180件から9件、20件から16件が落ちてくる。成功25件のうち9件、36%が偽物。成功をp値の小さい順に並べ、水平な線を右上がりのBHの線に変えると、この例では残る8件に偽物はない。 */
Teaser.start({day:142,bounds:[0,5.4,14.6,21,28.4,33],gate:5,
captions:[
'200件のA/Bテストで、p&lt;0.05 の<b>成功が25件</b>。有意水準は5%。このうち<span class="D">偽物</span>は何件？',
'もし<span class="B">効くのが20件</span>（検出力80%）なら、<span class="D">効かない180件</span>の5%も門を通り、成功の<b>36%が偽物</b>。',
'<span class="D">同じ9件</span>でも、分母が違う。5%は<b>効かない施策</b>の中の割合、36%は<b>成功</b>の中の割合。',
'小さい順に並べ、線を<span class="A">右上がり</span>に。上位ほど厳しくなり、この例では<span class="D">偽物</span>が0件、本物も半分に。',
'有意水準5%は「成功の5%が偽物」ではない。<b>成功に混じる偽物の割合</b>を平均5%以下に抑えるのが<span class="A">BHの線</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,r=H.rng(142);
// 25件のp値（常用対数、小さい順）と、そのうち偽物の順位。本文の図と同じシミュレーション
S.lp=[-4.93,-4.92,-3.85,-3.79,-3.48,-3.2,-3.17,-2.88,-2.28,-2.24,-1.96,-1.94,-1.8,-1.74,-1.7,-1.66,-1.54,-1.46,-1.45,-1.4,-1.39,-1.36,-1.33,-1.32,-1.31];
var fk=[10,13,14,17,19,22,23,24,25];
S.Y=function(p){return 48-44*(p+1.1)};S.X=function(k){return 20+13*k};
// 畑：左18列が効かない180件、右2列が効く20件
var pos=[],good=[];for(i=0;i<180;i++)pos.push([20+15*(i%18),46+11.5*Math.floor(i/18)]);
for(i=0;i<20;i++)good.push([318+15*(i%2),46+11.5*Math.floor(i/2)]);
function pick(a,n){var b=a.map(function(p){return[r(),p]}).sort(function(x,y){return x[0]-y[0]});return b.slice(0,n).map(function(x){return x[1]})}
var P=pick(pos,9),G=pick(good,16);P.sort(function(a,b){return a[0]-b[0]});G.sort(function(a,b){return a[0]-b[0]});
// 場面2の畑
var f=S.f=el('g',{},svg);
pos.forEach(function(p){el('circle',{cx:p[0],cy:p[1],r:3.6,style:'fill:var(--sub)','fill-opacity':P.indexOf(p)<0?.38:.12},f)});
good.forEach(function(p){el('circle',{cx:p[0],cy:p[1],r:3.6,'class':'fb','fill-opacity':G.indexOf(p)<0?.6:.18},f)});
S.fl=el('g',{},f);tx(S.fl,14,30,'効かない施策 180件','D b','start');tx(S.fl,346,30,'効く 20件','B b','end');
S.gate=el('g',{},svg);el('line',{x1:10,x2:350,y1:172,y2:172,'class':'li','stroke-width':2,'stroke-dasharray':'9 6'},S.gate);
tx(S.gate,180,191,'p＜0.05 の門','s');
S.c1=tx(svg,75,244,'偽物 9件','D b');S.c2=tx(svg,238,244,'本物 16件','B b');
S.big=tx(svg,180,284,'9 ÷ 25 ＝ 36% が偽物','D h');
// 場面3：同じ9件を2つの分母で割る
var w=S.w=el('g',{},svg);S.U=325/180;
S.zoom=el('path',{'class':'fd','fill-opacity':.16},w);
S.b1=el('rect',{x:17.5,y:62,width:325,height:22,style:'fill:var(--line)'},w);el('rect',{x:17.5,y:62,width:325*9/180,height:22,'class':'fd'},w);
tx(w,14,48,'効かない施策 180件','b','start');S.p1=tx(w,346,50,'9 ÷ 180 ＝ 5%','D h','end');S.b2=tx(w,346,192,'成功 25件','b','end');
// 25個の丸
S.m=[];var nf=0,ng=0;
for(k=1;k<=25;k++){var bad=fk.indexOf(k)>=0,o={k:k,bad:bad,p:S.lp[k-1]};o.row=bad?nf:9+ng;o.f=bad?P[nf++]:G[ng++];o.e=el('circle',{},svg);o.q=[96+42*((k*7)%25%5),62+34*Math.floor((k*7)%25/5)];S.m.push(o)}
// 場面1の文字
var q=S.q=el('g',{},svg);tx(q,180,30,'成功 25件','b');S.gs=['1件？','5件？','9件？'].map(function(s,i){return tx(q,80+100*i,262,s,'D h')});
// 場面4：順位と線
var b=S.b=el('g',{},svg);el('path',{d:'M22,40V240H352','class':'li',fill:'none','stroke-width':1.5},b);
S.ln=el('path',{'class':'la',fill:'none','stroke-width':3},b);
tx(b,28,30,'p値（縦は対数目盛）','s','start');tx(b,350,257,'p値の小さい順','s','end');
S.l1=tx(b,350,32,'p＝0.05','A b','end');S.l2=tx(b,350,124,'BHの線 0.05×順位÷200','A b','end');
S.ct=tx(b,180,286,'','D h');
// 場面5
var z=S.z=el('g',{},svg);tx(z,17,44,'p＜0.05 で25件','b','start');tx(z,343,46,'偽物 9件','D h','end');
tx(z,17,92,'9 ÷ 25 ＝ 36%','D b','start');
el('line',{x1:17,x2:343,y1:122,y2:122,'class':'li','stroke-width':1,'stroke-dasharray':'3 5'},z);
tx(z,17,162,'BHの線で8件','A b','start');tx(z,343,164,'偽物 0件','B h','end');
S.z8=[];for(i=0;i<8;i++)S.z8.push(el('circle',{cx:24+13*i,cy:186,r:5.3,'class':'fb'},z));
tx(z,17,212,'この例では0%。期待値でも5%以下（検定が独立なら）','s','start');
tx(z,180,256,'偽発見率（FDR）','b');tx(z,180,282,'＝ 成功に混じる偽物の割合の期待値','');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)};
op(S.q,1-s(t,5.4,5.8));S.gs.forEach(function(e,i){op(e,s(t,.9+1.1*i,1.4+1.1*i))});
op(S.f,H.io(t,6.6,7.2,14.5,15));op(S.fl,s(t,7.2,7.7));op(S.gate,H.io(t,7.4,7.9,14.5,15));
op(S.c1,H.io(t,11.7,12.2,20.8,21.2));op(S.c2,H.io(t,11.7,12.2,14.5,15));op(S.big,H.io(t,12.4,13,20.8,21.2));
op(S.w,H.io(t,15.1,15.7,20.8,21.2));op(S.p1,s(t,15.6,16.1));op(S.b2,s(t,17.6,18.1));
// 上の5%の部分から、下の36%の部分へ広げる
var z=s(t,16.4,17.9),y=84+(201-84)*z;S.zoom.setAttribute('d','M17.5,84H'+V(17.5+16.25)+'L'+V(33.75+(134.5-33.75)*z)+','+V(y)+'H17.5z');
var m=s(t,23.6,26),L=function(k){var a=Math.log(.05)/Math.LN10;return a+m*(Math.log(.05*k/200)/Math.LN10-a)},R=0,bad=0;
S.m.forEach(function(o){if(o.p<=L(o.k)+.005)R=o.k});S.m.forEach(function(o){if(o.k<=R&&o.bad)bad++});
var col=t<.9||t>5.4?0:1,ng=t<2?1:t<3.1?5:t<4.2?9:0;
S.m.forEach(function(o,i){
 var a=s(t,5.5,6.6),t0=8.4+.1*i,g=Math.max(0,Math.min(1,(t-t0)/.85)),rx=24+13*o.row,b=s(t,21.1,22.3),e=s(t,28.3,29.2);
 var x=o.q[0]+(o.f[0]-o.q[0])*a,y=o.q[1]+(o.f[1]-o.q[1])*a;
 x+=(rx-x)*g*g*(3-2*g);y+=(212-y)*g*g;x+=(S.X(o.k)-x)*b;y+=(S.Y(o.p)-y)*b;x+=(rx-x)*e;y+=(66-y)*e;
 o.e.setAttribute('cx',V(x));o.e.setAttribute('cy',V(y));o.e.setAttribute('r',V(12-8.4*a+1.7*Math.max(g,0)));
 var c=t<7.2?(col&&t<5&&(i*11)%25<ng?'fd':''):o.bad?'fd':'fb';
 o.e.setAttribute('class',c);o.e.setAttribute('style',c?'':'fill:var(--sub)');
 op(o.e,(c||t>5?1:.55)*(t>21.5&&t<29?1-(o.k>R?.75:0)*(1-s(t,28.3,28.8)):1))});
op(S.b,H.io(t,21.4,22,28.1,28.5));
S.ln.setAttribute('d',H.curve(function(x){return S.Y(L(Math.max(1,(x-20)/13)))},33,350,60));
op(S.l1,1-s(t,23.6,24));op(S.l2,s(t,25.6,26.1));
S.ct.textContent='成功 '+R+'件、偽物 '+bad+'件';S.ct.setAttribute('class',bad?'D h':'B h');op(S.ct,s(t,22.3,22.8));
op(S.z,s(t,28.8,29.5))}});
/* aria: 約32秒のアニメーション。差のない4案を20回試し、一番離れた2案の開きを物差しで測る。物差しが1.96だと20回中4回はみ出し、2.57まで伸ばすと1回になる。1案が外れると3組がまとめて外れるので、6組ぶんの補正2.64ほど長くしなくてよい。現行案との3組だけを比べると先に決めれば、物差しは2.35まで縮む。 */
Teaser.start({day:143,bounds:[0,5.4,14.8,22,28.8,33.2],gate:5,
captions:[
'差のない4案から、<span class="D">一番離れた2案</span>を後から選んで比べる。偽陽性率5%を守る<span class="B">限界値</span>はいくつ？',
'<span class="B">物差し</span>（限界値）から<span class="D">はみ出したら有意</span>。両端の2案が収まれば、6組とも収まる。<b>2.57で5%</b>。',
'1案が外れると、<span class="D">3組がまとめて</span>外れる。誤りが重なるぶん、<span class="B">限界値</span>は2.64より低くて済む。',
'比べるのは<b>現行案との3組だけ</b>と先に決めれば、<span class="B">限界値</span>は2.35。同じ検出力に必要な人数も減る。',
'全部の組なら<b>テューキー</b>、現行案とだけなら<b>ダネット</b>。比べる組を<b>先に</b>絞るほど、<span class="B">物差し</span>は短い。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,r=H.rng(143),N=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())};
S.pr=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
S.arc=function(a,b,y,h){return 'M'+a.toFixed(1)+','+y+'Q'+((a+b)/2).toFixed(1)+','+(y-Math.abs(b-a)*h).toFixed(1)+' '+b.toFixed(1)+','+y};
// 場面1・3・4で使う弧の図
function net(p,y,nm){var g=el('g',{},p),o={g:g,y:y};
 el('line',{x1:14,x2:346,y1:y,y2:y,'class':'li','stroke-width':1.5},g);
 o.a=S.pr.map(function(){return el('path',{fill:'none','stroke-width':2.5,'class':'li'},g)});
 o.d=nm.map(function(){return el('circle',{cy:y,r:7,'class':'fa'},g)});
 o.t=nm.map(function(s){return tx(g,0,y+24,s,'A b')});return o}
S.q=el('g',{},svg);S.n1=net(S.q,168,['案1','案2','案3','案4']);S.x1=[46,112,222,314];
S.qt=tx(S.q,180,38,'一番離れた組','D b');
S.qa=tx(S.q,180,226,'差÷標準誤差の限界値は？','b');
S.gs=['1.96のまま？','2.64まで？','その間？'].map(function(s,i){return tx(S.q,[66,186,298][i],262,s,'B b')});
S.g6=tx(S.q,186,282,'（6組ぶん補正）','s');
// 場面2：差のない4案を何度も作り、一番離れた2案の開きが理論の20等分点に当たる回を20個取り出す
var g=S.g=el('g',{},svg),all=[];for(i=0;i<4000;i++){var z=[N(),N(),N(),N()],m=Math.min.apply(0,z);z=z.map(function(v){return(v-m)/Math.SQRT2});all.push([Math.max.apply(0,z),z])}
all.sort(function(a,b){return a[0]-b[0]});var od=[];for(i=0;i<20;i++)od.push([r(),i]);od.sort(function(a,b){return a[0]-b[0]});
var X=S.X=function(v){return 28+100*v};
S.ru=el('rect',{x:X(0),y:38,height:204,'class':'fb','fill-opacity':.14},g);S.re=el('line',{y1:38,y2:242,'class':'lb','stroke-width':3.5},g);
S.rt=tx(g,0,28,'','B h');
S.row=od.map(function(o,i){var a=all[Math.floor((o[1]+.5)/20*4000)],y=48+9.8*i,e=el('g',{},g);
 return{v:a[0],g:e,l:el('line',{x1:X(0),x2:X(a[0]),y1:y,y2:y},e),d:a[1].map(function(v){return el('circle',{cx:X(v),cy:y,r:3.3},e)})}});
S.gn=tx(g,180,260,'1行＝差のない4案を1回試した結果','s');S.gc=tx(g,180,288,'','D h');
// 場面3：1案が動く
S.c=el('g',{},svg);S.n3=net(S.c,150,['1','2','3','']);S.mv=tx(S.c,0,174,'案4','D b');
S.X3=function(v){return 34+88*v};
S.r3=el('line',{x1:S.X3(0),x2:S.X3(1.96),y1:194,y2:194,'class':'lb','stroke-width':8},S.c);tx(S.c,S.X3(1.96)+10,199,'1.96','B b','start');
S.c3=[tx(S.c,14,234,'どれかが誤って有意になる確率','b','start'),tx(S.c,14,262,'6組が別々なら','','start'),tx(S.c,170,262,'26%','b','end'),tx(S.c,200,262,'実際は','','start'),tx(S.c,300,264,'20%','D h','end')];
S.c4=tx(S.c,180,291,'2.64 まで上げなくても、2.57 で5%','B b');
// 場面4：現行案との3組だけ
S.k=el('g',{},svg);S.n4=net(S.k,122,['現行','案1','案2','案3']);S.x4=[46,136,226,316];
tx(S.k,14,178,'限界値','B b','start');S.r4=el('line',{x1:70,y1:173,y2:173,'class':'lb','stroke-width':8},S.k);S.v4=tx(S.k,0,180,'','B h','start');
tx(S.k,14,218,'必要な人数の比（検出力80%）','b','start');
S.h4=[0,1].map(function(i){var y=230+30*i;return[el('rect',{x:92,y:y,height:18,width:i?200:228.5,'class':i?'fb':'',style:i?'':'fill:var(--line)'},S.k),tx(S.k,14,y+14,i?'3組だけ':'6組すべて',i?'B b':'','start'),tx(S.k,i?300:327,y+14,i?'100':'114','b','start')]});
// 場面5：4つの物差し
S.z=el('g',{},svg);
S.bar=[[1.96,'決めておいた1組だけ',[0]],[2.35,'現行案との3組：ダネット',[0,1,2]],[2.57,'6組すべて：テューキー',[0,1,2,3,4,5]],[2.64,'0.05を6で割る：ボンフェローニ',[0,1,2,3,4,5]]].map(function(b,i){
 var y=58+68*i,e=el('g',{},S.z),x=[14,34,54,74],last=i===3;
 b[2].forEach(function(j){el('path',{d:S.arc(x[S.pr[j][0]],x[S.pr[j][1]],y,.75),fill:'none','stroke-width':1.6,'class':'li'},e)});
 x.forEach(function(u){el('circle',{cx:u,cy:y,r:4,'class':'fa'},e)});
 tx(e,96,y-20,b[1],last?'':'b','start');
 return{g:e,v:b[0],l:el('line',{x1:98,y1:y,y2:y,'class':last?'li':'lb','stroke-width':10,'stroke-opacity':last?.45:1},e),t:tx(e,0,y+7,b[0].toFixed(2),last?'b':'B h','start')}});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)};
function net(o,x,h,f){o.d.forEach(function(d,i){d.setAttribute('cx',V(x[i]));o.t[i].setAttribute('x',V(x[i]))});S.pr.forEach(function(p,i){var a=f(i,p);o.a[i].setAttribute('d',S.arc(x[p[0]],x[p[1]],o.y,h));o.a[i].setAttribute('class','l'+a[0]);op(o.a[i],a[1])})}
// 場面1
op(S.q,1-s(t,5.2,5.6));var far=t>2.5;
net(S.n1,S.x1,.86,function(i){return[i===2&&far?'d':'i',s(t,.4+.3*i,.7+.3*i)*(far&&i!==2?1-.5*s(t,2.5,2.9):1)]});
op(S.qt,s(t,2.5,3));op(S.qa,s(t,3,3.5));S.gs.forEach(function(e,i){op(e,s(t,3.4+.35*i,3.8+.35*i))});op(S.g6,s(t,3.75,4.15));
// 場面2
op(S.g,H.io(t,5.6,6.1,14.6,15));var c=1.96+(2.57-1.96)*s(t,10.4,12.8),x=S.X(c),n=0,tot=0;
S.ru.setAttribute('width',V(x-S.X(0)));S.re.setAttribute('x1',V(x));S.re.setAttribute('x2',V(x));S.rt.setAttribute('x',V(x));S.rt.textContent=c.toFixed(2);
S.row.forEach(function(o,i){var a=s(t,6.3+.14*i,6.6+.14*i),b=o.v>c;op(o.g,a);if(a>.5){tot++;if(b)n++}
 o.l.setAttribute('class',b?'ld':'li');o.l.setAttribute('stroke-width',b?3:1.2);o.d.forEach(function(d){d.setAttribute('class',b?'fd':'fa')})});
S.gc.textContent='はみ出し '+tot+'回中 '+n+'回'+(tot===20?'（'+n*5+'%）':'');op(S.gc,s(t,6.4,6.8));
// 場面3
op(S.c,H.io(t,15,15.5,21.8,22.2));var v=1.1+.5*s(t,15.8,16.6)-.9*s(t,16.6,17.4)+2.75*s(t,17.4,19),p=[0,.42,.95,v],q=p.map(S.X3);
net(S.n3,q,.8,function(i,a){var w=Math.abs(p[a[1]]-p[a[0]])>1.96;return[w?'d':a[1]===3?'a':'i',a[1]===3?1:.45]});
S.mv.setAttribute('x',V(q[3]));S.n3.t.forEach(function(e,i){if(i<3)e.setAttribute('class','A')});S.n3.d[3].setAttribute('class',v>1.96?'fd':'fa');S.mv.setAttribute('class',v>1.96?'D b':'A b');
op(S.c4,s(t,20.3,20.8));S.c3.forEach(function(e,i){op(e,s(t,[19,19.2,19.2,19.7,19.7][i],[19.5,19.7,19.7,20.2,20.2][i]))});
// 場面4
op(S.k,H.io(t,22.2,22.7,28.6,29));var u=s(t,23.6,24.4),w=2.57-.22*s(t,24.4,25.6);
net(S.n4,S.x4,.6,function(i){return[i<3?'a':'i',i<3?1:.6*(1-u)]});
S.r4.setAttribute('x2',V(70+88*w));S.v4.setAttribute('x',V(80+88*w));S.v4.textContent=w.toFixed(2);
S.h4.forEach(function(h,i){h.forEach(function(e){op(e,s(t,22.7+3*i,23.2+3*i))})});S.h4[1][0].setAttribute('width',V(228.5-28.5*s(t,25.7,26.6)));op(S.h4[1][2],s(t,26.4,26.8));
// 場面5
op(S.z,s(t,29,29.5));S.bar.forEach(function(b,i){var k=s(t,29.1+.4*i,29.9+.4*i);op(b.g,s(t,29+.4*i,29.4+.4*i));b.l.setAttribute('x2',V(98+72*b.v*k));b.t.setAttribute('x',V(108+72*b.v*k))})}});
/* aria: 約33秒のアニメーション。効果ゼロのテスト100本の z 値を14日間動かし、±1.96を超えた日に止めると、1日目の5本が14日目には22本になる。止めずに続けると多くは中へ戻り、14日目に外にいるのは5本だけ。境界をはじめ高く、だんだん低くすると、毎日見て止めても5本に収まる。 */
Teaser.start({day:144,bounds:[0,5.4,15.4,22.4,29,33.4],gate:5,
captions:[
'効果ゼロのテストを毎朝見て、<b>有意になった日に終了</b>。14日間で<span class="D">「有意」で終わる</span>確率は？',
'毎日の計算は正しい。それでも、<b>超えた時点で止める</b>と<span class="D">偽陽性</span>がたまり、5%が<b>22%</b>になる。',
'止めずに続ければ、<b>多くは中へ戻る</b>。途中で止めると、<span class="D">たまたまの山</span>だけを拾ってしまう。',
'見て止めたいなら、<span class="B">境界</span>を先に決めて上げる。はじめ高く、最後は2.1。これで毎日見ても<b>5%</b>。',
'悪いのは見ることではなく、<b>見て止めること</b>。止めるなら、<span class="B">上げた境界</span>を開始前に決めておく。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,r=H.rng(337832),N=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())};
var X=S.X=function(d){return 18+21.8*(d-1)},Y=S.Y=function(z){return 142-25*z};
// 100本の累積 z 値（真の効果0）
S.P=[];for(i=0;i<100;i++){var a=[],c=0;for(k=1;k<=14;k++){c+=N();a.push(c/Math.sqrt(k))}S.P.push(a)}
// 境界：平ら（1.96）から、2.10×√(14/日) へ
S.B=function(d,m){return 1.96+m*(2.1*Math.sqrt(14/d)-1.96)};
S.hit=function(a,m){for(var k=1;k<=14;k++)if(Math.abs(a[k-1])>S.B(k,m))return k;return 0};
S.P.sort(function(a,b){return(S.hit(a,0)?1:0)-(S.hit(b,0)?1:0)});
S.d=function(a,n){var s='M'+X(1).toFixed(1)+','+Y(a[0]).toFixed(1)+'h.01',f=Math.floor(n);for(var k=2;k<=f;k++)s+='L'+X(k).toFixed(1)+','+Y(a[k-1]).toFixed(1);
 if(n>f&&f<14)s+='L'+X(n).toFixed(1)+','+Y(a[f-1]+(a[f]-a[f-1])*(n-f)).toFixed(1);return s};
var ax=S.ax=el('g',{},svg);el('line',{x1:10,x2:306,y1:Y(0),y2:Y(0),'class':'li','stroke-width':1,'stroke-opacity':.6},ax);
tx(ax,312,Y(0)+5,'z＝0','s','start');
[1,5,10,14].forEach(function(d){tx(ax,X(d),258,d+(d===1||d===14?'日目':''),'s',d===1?'start':'middle')});
S.pg=el('g',{},svg);S.p=S.P.map(function(){return el('path',{fill:'none','stroke-linecap':'round','stroke-linejoin':'round'},S.pg)});
S.st=el('path',{fill:'none','class':'ld','stroke-width':7.5,'stroke-linecap':'round'},svg);
S.bd=[1,-1].map(function(){return el('path',{fill:'none','stroke-width':3},svg)});
S.bl=[tx(svg,312,Y(1.96)+5,'','b','start'),tx(svg,312,Y(-1.96)+5,'','b','start')];
S.now=el('line',{y1:44,y2:242,'class':'li','stroke-width':1.5,'stroke-dasharray':'3 5'},svg);
// 1本の例（本文の図と同じ）
S.o=[.29,.99,.8,1.3,2.08,2.1,1.73,.87,1.3,1.1,1.17,1.05,.63,.43];
S.one=el('path',{fill:'none','class':'la','stroke-width':3.5,'stroke-linejoin':'round','stroke-linecap':'round'},svg);S.od=el('circle',{r:6,'class':'fa'},svg);
S.qm=tx(svg,X(5)+6,Y(1.96)-14,'？','D h');
S.h=['効果ゼロのテストを毎朝チェック','効果ゼロのテスト100本','止めずに14日目まで続けると','境界をはじめ高く、だんだん低く'].map(function(s){return tx(svg,180,28,s,'b')});
S.qs=tx(svg,180,288,'5%のまま？　少し増える？　14倍で70%？','b');
S.n=tx(svg,180,288,'','D h');
S.e=[tx(svg,346,30,'上げた境界で止める：5%','B b','end'),el('g',{},svg),tx(svg,180,288,'偽陽性率 22% → 5%','h')];
el('path',{d:'M10,'+Y(1.96)+'H306','class':'li',fill:'none','stroke-width':2,'stroke-dasharray':'6 5'},S.e[1]);tx(S.e[1],312,Y(1.96)+5,'1.96','','start');
el('path',{d:'M'+X(5)+','+(Y(2.08)+9)+'V176','class':'ld',fill:'none','stroke-width':1.5,'stroke-dasharray':'3 4'},S.e[1]);tx(S.e[1],X(5)-12,194,'1.96で止める：22%','D b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,V=function(x){return x.toFixed(1)};
var m=s(t,23.6,26),end=t>29,i,k;if(end)m=1;
// 場面1の1本
var d1=t<5.6?1+3*s(t,.8,3.6):14*s(t,29.4,31)+1-s(t,29.4,31);if(t<5.6)d1=Math.min(4,d1);
S.one.setAttribute('d',S.d(S.o,d1));var on1=1-s(t,5.3,5.7)+s(t,29.3,29.6);op(S.one,on1);
var f=Math.floor(d1),z=d1>=14?S.o[13]:S.o[f-1]+(S.o[f]-S.o[f-1])*(d1-f),hot=end&&d1>5;
S.od.setAttribute('cx',V(hot?X(5):X(d1)));S.od.setAttribute('cy',V(Y(hot?S.o[4]:z)));S.od.setAttribute('class',hot?'fd':'fa');op(S.od,on1);
op(S.qm,H.io(t,3.6,4.1,5.3,5.6));op(S.qs,H.io(t,3.8,4.3,5.3,5.7));
// 100本
var day=1+13*s(t,7,13.4)*.5+13*.5*Math.max(0,Math.min(1,(t-7)/6.4)),go=1+13*s(t,16.2,19),on=H.io(t,5.8,6.3,28.6,29.1),n=0,out=0,st='';
var ph3=t>=15.4&&t<22.4;op(S.pg,on);
S.P.forEach(function(a,i){var h=S.hit(a,m),e=S.p[i],stop=h&&h<=day,far=Math.abs(a[13])>1.96,L=stop?h:day,c=stop;
 if(ph3&&h){L=Math.max(h,go);if(go>=13.99)c=far}
 if(stop){n++;if(!ph3||go<13.99)st+='M'+V(X(h))+','+V(Y(a[h-1]))+'h.01'}if(ph3&&far){out++;if(go>=13.99)st+='M'+V(X(14))+','+V(Y(a[13]))+'h.01'}
 e.setAttribute('d',S.d(a,L));e.setAttribute('class',c?'ld':'li');e.setAttribute('stroke-width',c?1.8:1);e.setAttribute('stroke-opacity',c?.85:.28)});
S.st.setAttribute('d',st||'M-9,-9');op(S.st,on);
S.n.textContent=ph3?'14日目に外にいるのは '+out+'本':'「有意」で終了 '+n+'本';S.n.setAttribute('class',ph3||(t>26&&t<29)?'B h':'D h');
op(S.n,on*(ph3?s(t,19,19.5)*(1-s(t,22,22.4)):t>=22.4?s(t,22.4,22.8):s(t,6.2,6.6)*(1-s(t,15,15.4))));
var nd=t<5.6?d1:ph3?go:day;S.now.setAttribute('x1',V(X(nd)));S.now.setAttribute('x2',V(X(nd)));op(S.now,t<5.6?on1:H.io(t,6.2,6.6,13.6,14)+H.io(t,15.8,16.2,19.2,19.6));
[[0,5.3,5.6],[5.8,15,15.4],[15.5,22,22.4],[22.6,28.6,29]].forEach(function(a,i){op(S.h[i],H.io(t,a[0]-.01,a[0]+.4,a[1],a[2]))});
// 境界
[1,-1].forEach(function(q,j){var c='';for(k=0;k<=60;k++){var d=.65+13.65*k/60,b=S.B(d,m);if(b<=4.05)c+=(c?'L':'M')+V(X(d))+','+V(Y(q*b))}
 S.bd[j].setAttribute('d',c);S.bd[j].setAttribute('class',m>.02?'lb':'li');S.bl[j].textContent=(q>0?'＋':'−')+S.B(14,m).toFixed(2);S.bl[j].setAttribute('class',m>.02?'B b':'b')});
if(end)S.bl[0].textContent=S.bl[1].textContent='';
op(S.e[0],s(t,30.8,31.3));op(S.e[1],s(t,30.2,30.7));op(S.e[2],s(t,31.2,31.7))}});
/* aria: 約33秒のアニメーション。1人来るたびに2.4%説と2%説の尤度比を動かし、16倍か0.21倍の壁に当たったら止める。何度もくり返すと、止まるまでの平均は約5,090人と約3,740人で、人数を先に決める検定の8,060人より少ない。壁の位置は2つの誤りの確率だけで決まる。 */
Teaser.start({day:145,bounds:[0,5.4,16,23,28.8,33.2],gate:5,
captions:[
'CVRが<span class="A">2%</span>か<span class="B">2.4%</span>か。人数固定なら8,060人。<b>1人ごとに見て止める</b>と、平均人数は増える？',
'<span class="D">尤度比</span>が壁に当たったら決着。くり返すと、平均は<span class="A">3,740人</span>と<span class="B">5,090人</span>。固定より<b>少ない</b>。',
'壁の位置は、許す誤り5%と20%だけで決まる。80%÷5%で<span class="B">16倍</span>、20%÷95%で<span class="A">0.21倍</span>。',
'成約0件が続けば、<b>381人目</b>で「<span class="A">2%</span>」に決着。固定なら、分かった後も8,060人まで集め続ける。',
'<b>証拠がたまったら止める。</b>だから平均人数が減る。ただし上限はなく、固定より長引く回もある。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,u=Math.log(1.2),v=Math.log(.976/.98),a=S.a=Math.log(16),b=S.b=Math.log(.2/.95);S.v=v;
S.G=function(l){return 40+280*(l-b)/(a-b)};S.Q=function(n){return 16+n*330/11500};
// 1人ずつ対数尤度比を足し、壁に当たるまで続ける。各40回
function run(sd,p,keep){var r=H.rng(sd),o=[];for(var i=0;i<40;i++){var l=0,n=0,w=[0];while(l<a&&l>b){n++;l+=r()<p?u:v;if(i===keep&&n%25===0)w.push(l)}w.push(l);o.push({n:n,w:w,l:l})}return o}
S.k1=2;S.R=[run(4002,.024,2),run(949,.02,1)];
// ゲージ
var g=S.g=el('g',{},svg);S.tk=el('line',{x1:40,x2:320,y1:0,y2:0,'class':'li','stroke-width':3},g);S.o1=el('line',{x1:S.G(0),x2:S.G(0),y1:-7,y2:7,'class':'li','stroke-width':2},g);
S.w=[['la','A'],['lb','B']].map(function(c){return[el('line',{y1:-17,y2:17,'class':c[0],'stroke-width':6,'stroke-linecap':'round'},g),tx(g,0,37,'',c[1]+' b')]});
tx(g,S.G(0),37,'1倍','s');S.wn=[tx(g,14,-28,'「2%」に決定','A b','start'),tx(g,346,-28,'「2.4%」に決定','B b','end')];
S.mk=el('circle',{r:8.5,cy:0,'class':'fd'},g);S.mt=tx(g,0,-13,'','D b');
// 場面1
var q=S.q=el('g',{},svg);tx(q,16,64,'人数を先に決める検定','b','start');el('rect',{x:16,y:76,width:S.Q(8060)-16,height:26,style:'fill:var(--line)'},q);tx(q,S.Q(8060)+8,96,'8,060人','b','start');
S.q2=el('g',{},q);tx(S.q2,16,152,'1人ごとに見て止める検定','b','start');S.qb=el('rect',{x:16,y:164,height:26,'class':'fd ld','fill-opacity':.22,'stroke-width':2,'stroke-dasharray':'6 5'},S.q2);S.qq=tx(S.q2,0,184,'？','D h','start');
el('line',{x1:S.Q(8060),x2:S.Q(8060),y1:106,y2:200,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},q);
S.qa=tx(q,180,248,'平均は、増える？　同じ？　減る？','b');S.qs=tx(q,180,276,'誤りの確率 α＝5%（片側）、β＝20% は同じ','s');
// 場面2：止まった人数を積む
var c=S.c=el('g',{},svg);
S.rw=[['B','fb','本当に2.4%',182],['A','fa','本当に2%',266]].map(function(w,j){var y=w[3],o={y:y,h:{}};
 el('line',{x1:12,x2:350,y1:y,y2:y,'class':'li','stroke-width':1.5},c);
 el('line',{x1:S.Q(8060),x2:S.Q(8060),y1:y-34,y2:y,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
 tx(c,14,y-56,w[2],w[0]+' b','start');
 o.p=S.R[j].map(function(r){var k=Math.floor(r.n/400),m=o.h[k]=(o.h[k]||0)+1;return{x:S.Q(400*k+200),y:y-6-8.8*(m-1),e:el('circle',{r:4.2,'class':w[1]},c)}});
 o.m=el('path',{'class':'fd'},c);o.t=tx(c,352,y-48,'',w[0]+' h','end');return o});
tx(c,S.Q(8060),289,'固定 8,060人','s');tx(c,14,289,'0人','s','start');tx(c,104,126,'1点＝1回の検定','s','start');
// 場面3：誤りの確率から壁の位置
var e=S.e=el('g',{},svg);S.br=[['本当に2.4%のとき',40],['本当に2%のとき',104]].map(function(w){var y=w[1];tx(e,20,y-9,w[0],'b','start');
 return[el('rect',{x:20,y:y,height:28,'class':'fa','fill-opacity':.3},e),el('rect',{y:y,height:28,'class':'fb','fill-opacity':.32},e),tx(e,28,y+20,'','A b','start'),tx(e,w[1]>99?316:302,y+20,'','B b',w[1]>99?'start':'end')]});
tx(e,180,287,'倍率＝2.4%説の尤度 ÷ 2%説の尤度','s');S.eq=[tx(e,14,176,'','A b','start'),tx(e,346,176,'','B b','end')];
// 場面4・5の棒
var k=S.k=el('g',{},svg);S.kt=tx(k,180,30,'1件も成約がないまま来た人数','b');S.kn=tx(k,180,176,'','D h');
tx(k,16,218,'人数固定なら','','start');el('rect',{x:16,y:228,width:S.Q(8060)-16,height:20,style:'fill:var(--line)'},k);tx(k,S.Q(8060)+8,244,'8,060人','','start');
S.kb=el('rect',{x:16,y:258,height:20,'class':'fd'},k);S.kl=tx(k,0,274,'381人','D b','start');
var z=S.z=el('g',{},svg);S.zb=[['人数固定',8060,'','8,060人'],['本当に2.4%',5090,'B','平均 5,090人'],['本当に2%',3740,'A','平均 3,740人']].map(function(w,i){var y=134+56*i;
 tx(z,16,y,w[0],w[2]+' b','start');tx(z,346,y+26,w[3],w[2]+(i?' b':''),'end');
 return[S.Q(w[1])-16,el('rect',{x:16,y:y+9,height:22,'class':i?(i===1?'fb':'fa'):'','fill-opacity':i?.75:1,style:i?'':'fill:var(--line)'},z)]});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},G=S.G,Q=S.Q,num=function(n){return n.toString().replace(/(\d)(\d{3})$/,'$1,$2')};
op(S.q,1-s(t,5.2,5.6));op(S.q2,s(t,.8,1.3));var L=8060+2600*Math.sin(2*Math.PI*s(t,1.2,3.8));S.qb.setAttribute('width',V(Q(L)-16));S.qq.setAttribute('x',V(Q(L)+6));op(S.qa,s(t,3.4,3.9));op(S.qs,s(t,3.4,3.9));
// ゲージの位置と壁
var on3=t>=16&&t<23,k3=on3?s(t,17.2,19.8):1,al=.5-.45*k3,be=.5-.3*k3,rA=on3?be/(1-al):Math.exp(S.b),rB=on3?(1-be)/al:16;
op(S.g,on3?H.io(t,16.2,16.7,22.6,23):t<16?H.io(t,5.6,6.1,15.6,16):s(t,23.1,23.5)*(1-s(t,28.4,28.7)+s(t,28.9,29.4)));
S.g.setAttribute('transform','translate(0,'+(on3?232:t<16?66:t<28.8?92:62)+')');
[rA,rB].forEach(function(r,i){var x=G(Math.log(r)),w=S.w[i];w[0].setAttribute('x1',V(x));w[0].setAttribute('x2',V(x));w[1].setAttribute('x',V(x));w[1].textContent=(i?r.toFixed(r>9.95?0:1):r.toFixed(2))+'倍';op(w[1],on3?s(t,18.6,19):1)});
S.wn.forEach(function(e){op(e,on3||t>=23&&t<28.8?0:1)});
// 場面2：1回目はゆっくり、その後は次々に
var l=0,R=S.R,t1=s(t,6.2,8.9),r1=R[0][S.k1],i;
function at(r,f){var x=f*(r.w.length-1),k=Math.min(r.w.length-2,Math.floor(x));return r.w[k]+(r.w[k+1]-r.w[k])*(x-k)}
op(S.c,H.io(t,5.8,6.3,15.6,16));
var t2=(t-9.3)/2.2;l=t<9.3?at(r1,t1):at(R[1][1],Math.max(0,Math.min(1,t2)));
if(t>=23&&t<28.8)l=S.v*381*s(t,24,26.2);if(t>=28.8)l=S.a*s(t,29.4,30.6);
var lx=Math.max(S.b,Math.min(S.a,l));S.mk.setAttribute('cx',V(G(lx)));S.mt.setAttribute('x',V(G(lx)));S.mt.textContent=(Math.exp(lx)<9.95?Math.exp(lx).toFixed(Math.exp(lx)<1?2:1):Math.exp(lx).toFixed(0))+'倍';
op(S.mk,on3?0:1);var gx=G(lx),nr=s(gx,58,70)*(1-s(gx,290,302));op(S.mt,on3||t>28.8?0:t<16?nr*(1-s(t,11.6,12)):nr);if(t>11.6&&t<16)op(S.mk,1-s(t,11.6,12));
S.rw.forEach(function(o,j){var first=j?1:S.k1,T0=j?9.3:6.2,D=j?2.2:2.7,sum=0,n=0;
 o.p.forEach(function(p,i){var r=R[j][i],a,x,y;
  if(i===first){x=t<T0+D?Q(r.n*(j?Math.max(0,Math.min(1,t2)):t1)):Q(r.n)+(p.x-Q(r.n))*s(t,T0+D,T0+D+.3);y=o.y-6+(p.y-o.y+6)*s(t,T0+D,T0+D+.3);a=t>=T0?1:0;if(t>=T0+D){n++;sum+=r.n}}
  else{var q=11.8+.055*i+j*.03;a=s(t,q,q+.2);x=p.x;y=p.y-24*(1-s(t,q,q+.4));if(a>.5){n++;sum+=r.n}}
  p.e.setAttribute('cx',V(x));p.e.setAttribute('cy',V(y));op(p.e,a)});
 var m=n?sum/n:0,x=Q(m);o.m.setAttribute('d','M'+V(x)+','+(o.y+1)+'l-7,12h14z');op(o.m,n>1?1:0);o.t.textContent=n<2?(n?num(sum)+'人':''):'平均 '+num(Math.round(m/10)*10)+'人'});
// 場面3
op(S.e,H.io(t,16.2,16.7,22.6,23));[[be,1-be],[1-al,al]].forEach(function(p,i){var b=S.br[i],x=20+290*p[0];b[0].setAttribute('width',V(x-20));b[1].setAttribute('x',V(x));b[1].setAttribute('width',V(310-x));b[2].textContent=Math.round(100*p[0])+'%'+(k3===1&&i?' が「2%」に決定':'');b[3].textContent=(k3===1&&!i?'「2.4%」に決定 ':'')+Math.round(100*p[1])+'%';});
S.eq[0].textContent=Math.round(100*be)+'% ÷ '+Math.round(100*(1-al))+'% ＝ '+rA.toFixed(2);S.eq[1].textContent=Math.round(100*(1-be))+'% ÷ '+Math.round(100*al)+'% ＝ '+(rB>9.95?rB.toFixed(0):rB.toFixed(1));
// 場面4・5
op(S.k,H.io(t,23.1,23.6,28.4,28.8));var n4=Math.round(381*s(t,24,26.2));S.kn.textContent=n4+'人'+(n4>=381?'目で「2%」に決着':'');S.kb.setAttribute('width',V(Q(n4)-16+.01));S.kl.setAttribute('x',V(Q(n4)+8));op(S.kl,s(t,26.2,26.6));
op(S.z,s(t,29,29.5));S.zb.forEach(function(b,i){b[1].setAttribute('width',V(b[0]*s(t,29.2+.35*i,30.2+.35*i)))})}});
/* aria: 約34秒のアニメーション。8店舗の伸びの数字は動かさず、新と旧の割り付けだけを引き直すと、平均の差が1つずつ点になって積もる。70通りを全部並べると、観測した差16以上は1通りだけで、片側p値は70分の1。1店の値を14%から52%へ伸ばすと、t検定のp値は9%まで悪化するが、並べ替えのp値は変わらない。 */
Teaser.start({day:146,bounds:[0,5.8,17,24,30,34],gate:5.4,
captions:[
'くじで4店ずつに分けて試した。<span class="B">新</span>は4店とも<span class="A">旧</span>より伸びたのに、t検定では有意でない。',
'効果がないなら、伸びはくじによらず同じ数字。<b>くじだけを引き直し</b>、<span class="D">差</span>を70通り全部並べる。',
'1店が14%から52%へ伸びると、ばらつきも膨らみt検定のpは9%に。<span class="D">並べ替えのp</span>は変わらない。',
'ただし店が少ないと、くじの通り数も少ない。3店対3店は20通りで、どれほど大差でも<b>片側5%が下限</b>。',
'効果がないなら、偶然なのは<b>くじだけ</b>。全部のくじを数えれば、p値は<b>正規分布なし</b>で求まる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k;
var V=S.V=[2,3,5,6,8,9,11,52],X=S.X=function(d){return 180+9.8*d};
// 70通りの割り付けを全部作る（c は新群の店の番号）
var all=[],m;for(m=0;m<256;m++){var c=[],w=0;for(i=0;i<8;i++)if(m>>i&1){c.push(i);w+=V[i]}if(c.length===4)all.push({m:m,D:w/4-(96-w)/4})}
var o=all.filter(function(a){return a.D===16})[0],r=H.rng(5),rest=all.filter(function(a){return a!==o});
for(i=rest.length-1;i>0;i--){j=Math.floor(r()*(i+1));k=rest[i];rest[i]=rest[j];rest[j]=k}
S.P=[o].concat(rest);
// 点は本当の差の位置に置き、重なるときだけ上に積む
S.P.forEach(function(p,n){for(var l=0;;l++){var hit=false;for(j=0;j<n;j++)if(S.P[j].l===l&&Math.abs(X(S.P[j].D)-X(p.D))<9)hit=true;if(!hit)break}p.l=l;p.x=X(p.D);p.y=250-9*l});
// 8店の棒：高さ＝売上の伸び
var b=S.b=el('g',{},svg);S.B=V.map(function(v,i){var x=14+33*i;return{x:x,
r:el('rect',{x:x,width:24,rx:2},b),n:tx(b,x+12,0,'','b'),g:tx(b,x+12,137,'','b')}});
el('line',{x1:8,x2:276,y1:119,y2:119,'class':'li','stroke-width':1.5},b);
S.dg=el('g',{},b);tx(S.dg,318,72,'平均の差','D b');S.dv=tx(S.dg,318,100,'','D h');tx(S.dg,318,118,'ポイント','s');
S.lab=tx(b,14,30,'8店の売上の伸び（%）','s','start');
// 場面1
var q=S.q=el('g',{},svg);
S.q1=el('g',{},q);tx(S.q1,180,186,'t検定：片側 p ≈ 9%','h');tx(S.q1,180,208,'5%を下回らない','s');
S.q2=el('g',{},q);tx(S.q2,180,254,'この8個の数字だけから、','b');tx(S.q2,180,276,'正規分布を仮定せずに p値は作れる？','b');
// 場面2・5：点の分布
var d=S.d=el('g',{},svg);
el('line',{x1:10,x2:350,y1:256,y2:256,'class':'li','stroke-width':1.5},d);
[-10,0,10].forEach(function(v){el('line',{x1:X(v),x2:X(v),y1:256,y2:260,'class':'li','stroke-width':1.5},d);tx(d,X(v),274,v<0?'−10':''+v,'s')});
tx(d,180,291,'平均の差（新−旧、ポイント）','s');
S.dots=S.P.map(function(p,i){return el('circle',{cx:p.x.toFixed(1),cy:p.y,r:4.2,'class':i?'fa':'fd',style:i?'fill:var(--sub)':''},d)});
S.fly=el('circle',{r:5.5,'class':'fd'},d);
S.ring=el('circle',{cx:X(16),cy:250,r:8.5,fill:'none','class':'ld','stroke-width':2},d);
S.obs=el('g',{},d);el('line',{x1:X(16),x2:X(16),y1:200,y2:239,'class':'ld','stroke-width':1.5},S.obs);tx(S.obs,354,194,'観測 16','D b','end');
S.cnt=tx(d,180,174,'','b');
S.p=el('g',{},d);tx(S.p,180,197,'片側','D b');tx(S.p,180,220,'p ＝ 1/70','D h');tx(S.p,180,244,'≈ 1.4%','D h');
// 場面3：2つの p値
var e=S.e=el('g',{},svg);S.Z=function(p){return 14+p*32};
tx(e,14,174,'t検定の片側 p','b','start');S.t1=el('rect',{x:14,y:182,height:20,style:'fill:var(--sub)','fill-opacity':.6},e);S.tv=tx(e,132,175,'','h','start');
tx(e,14,232,'並べ替えの片側 p','D b','start');el('rect',{x:14,y:240,height:20,width:32*100/70,'class':'fd'},e);tx(e,132,233,'1.4%','D h','start');
el('path',{d:'M'+S.Z(5)+',180V212M'+S.Z(5)+',239V266','class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},e);tx(e,S.Z(5),282,'5%','s');
// 場面4：くじの通り数
var f=S.f=el('g',{},svg);S.G=[[2,6,3,8,'17%'],[3,20,4,60,'5%'],[4,70,7,128,'1.4%'],[5,252,14,226,'0.4%']].map(function(a){
var g=el('g',{},f),rows=Math.ceil(a[1]/a[2]),w=a[2]*9,x=a[3]+(a[0]===2?6:0),o={n:a[1],c:a[2],x:x,g:g};
o.p=el('path',{style:'fill:var(--sub)','fill-opacity':.45},g);el('rect',{x:x,y:212,width:7.5,height:7.5,'class':'fd'},g);
var mx=x+w/2-.7;tx(g,mx,240,a[0]+'対'+a[0],'b');tx(g,mx,258,a[1]+'通り','s');o.v=tx(g,mx,282,a[4],a[0]===3?'D h':'D b');return o});
S.hi=el('rect',{x:55,y:166,width:46,height:126,rx:6,fill:'none','class':'ld','stroke-width':2},f);
tx(f,8,30,'1マス＝くじ1通り','b','start');tx(f,8,49,'橙1マスの割合','D b','start');tx(f,8,67,'＝片側 p値の下限','','start');
return S},
render:function(S,t,H){var s=H.seg,i,X=S.X;
// 値が変わったときだけ書きかえる（描画を軽くするため）
var set=function(e,k,v){var c=e._c||(e._c={});if(c[k]===v)return;c[k]=v;if(k==='T')e.textContent=v;else e.setAttribute(k,v)},op=function(e,v){set(e,'opacity',v.toFixed(3))};
op(S.b,1-s(t,23.6,24)+s(t,30.4,31));op(S.q,1-s(t,5.7,6.1));op(S.q1,s(t,2.2,2.8));op(S.q2,s(t,3.6,4.2));
op(S.d,H.io(t,6,6.5,16.7,17.1)+s(t,30.4,31));op(S.e,H.io(t,17.2,17.8,23.6,24));op(S.f,H.io(t,24.1,24.6,29.8,30.2));
// 何回目のくじか：最初の5回はゆっくり、あとは一気に
var T0=6.4,P=1.05,u=(t-T0)/P,sl=u<5,k=sl?Math.max(0,Math.floor(u)):Math.min(69,5+Math.floor(65*s(t,T0+5*P,14.2))),f=sl?Math.max(0,u-k):1;
var end=t>=14.2,n=end?70:sl?k+(f>=.9?1:0):k;if(end)k=0;
var ob=S.P[k],x7=t>17&&t<24?52-38*s(t,17,17.5)+38*s(t,18.6,21.8):52,up=s(t,.3,1.6);
S.B.forEach(function(b,i){var v=i===7?x7:S.V[i],h=1.5*v*up,w=ob.m>>i&1;set(b.r,'y',(118-h).toFixed(1));set(b.r,'height',h.toFixed(1));set(b.r,'class',w?'fb':'fa');
set(b.n,'y',(112-h).toFixed(1));set(b.n,'T',''+Math.round(v));set(b.g,'T',w?'新':'旧');set(b.g,'class',w?'B b':'A b')});
op(S.dg,s(t,1.5,2.1));var D=(28+x7)/4-4;if(k)D=ob.D;set(S.dv,'T',(D<0?'−':'+')+Math.abs(D).toFixed(1));
if(t<17.2||t>30)S.dots.forEach(function(c,i){op(c,i<n?1:0)});
var y=s(f,.3,.9);set(S.fly,'cx',(318+(ob.x-318)*y).toFixed(1));set(S.fly,'cy',(124+(ob.y-124)*y).toFixed(1));op(S.fly,sl&&u>0&&f>.3&&f<.9?1:0);
set(S.cnt,'T',t>14.6?'70通りのうち、16以上は1通り':n+'通り');op(S.cnt,n?1:0);
op(S.obs,s(t,7.4,7.8));op(S.ring,s(t,14.5,15));op(S.p,s(t,14.8,15.4));
// 外れ値を動かしたときの t検定（自由度6の片側 p値）
var a=[8,9,11,x7],m=(28+x7)/4,q=10;a.forEach(function(v){q+=(v-m)*(v-m)});var T=(m-4)/Math.sqrt(q/12),c=6/(6+T*T),p=100*(.5-Math.sqrt(1-c)/2*(1+c/2+3*c*c/8));
set(S.t1,'width',(32*p).toFixed(1));set(S.tv,'T',p.toFixed(1)+'%');
// くじの通り数
if(t>24&&t<30.3)S.G.forEach(function(g,j){var z=s(t,24.6+.8*j,25.4+.8*j+(j>2?.6:0)),n=Math.round(g.n*z),d='',i;for(i=1;i<n;i++)d+='M'+(g.x+9*(i%g.c))+','+(212-9*Math.floor(i/g.c))+'h7.5v7.5h-7.5z';set(g.p,'d',d||'M0,0');op(g.g,s(t,24.4+.8*j,24.8+.8*j));op(g.v,s(t,25.2+.8*j,25.6+.8*j))});
op(S.hi,s(t,28,28.5))}});
/* aria: 約34秒のアニメーション。有意差なしの実験Aと有意差ありの実験Bの信頼区間を伸ばすと、Bは許容範囲の±0.5ポイントに収まり、Aは1.8ポイントの低下まではみ出す。本当は1ポイント低下していても、人数を2万人から500人に減らすと有意差なしになる確率は0.2%から88%に上がる。許容幅より悪いという帰無仮説を棄却できるのはBだけ。 */
Teaser.start({day:147,bounds:[0,6,14.6,22.6,30,34],gate:5.6,
captions:[
'新しい画面に切り替えたい。CVRの低下は<span class="D">0.5ポイントまで許せる</span>。切り替えてよいのは、どっちの実験？',
'差の信頼区間を描くと、<span class="B">B</span>は<span class="D">許容範囲</span>に収まる。<span class="A">A</span>は1.8ポイントの低下も否定できない。',
'本当はCVRが5%から4%に落ちていても、<b>人数が少ないほど</b><span class="A">「有意差なし」</span>になりやすい。',
'言いたいことは、<b>逆を棄却</b>して示す。「<span class="D">許容幅</span>より悪い」を帰無仮説にすると、<span class="B">B</span>なら棄却できる。',
'「有意差なし」は<b>「同じ」ではない</b>。<b>ほぼ同じ</b>と言えるのは、信頼区間が<span class="D">許容範囲</span>に丸ごと収まるとき。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,X=S.X=function(v){return 242+118*v};
// 標準正規の分布関数（近似の誤差は1.5e-7以下）
S.F=function(z){var x=Math.abs(z)/Math.SQRT2,k=1/(1+.3275911*x),e=(((((1.061405429*k-1.453152027)*k)+1.421413741)*k-.284496736)*k+.254829592)*k*Math.exp(-x*x);return z<0?e/2:1-e/2};
var M=function(v,d){return (v<0?'−':v>0?'+':'')+Math.abs(v).toFixed(d)};S.M=M;var com=S.com=function(n){return (''+n).replace(/(\d)(?=\d{3}$)/,'$1,')};
// 実験の数値（％）：旧、新、人数
S.E=[{n:2000,o:5,w:4.3,c:'a',C:'A',y:100},{n:100000,o:5,w:4.78,c:'b',C:'B',y:192}];
S.E.forEach(function(e){e.d=e.w-e.o;e.t=Math.sqrt((e.o*(100-e.o)+e.w*(100-e.w))/e.n)});
// 場面1：2つの実験
var q=S.q=el('g',{},svg);
S.K=S.E.map(function(e,i){var g=el('g',{},q),y=34+116*i,o={g:g};
tx(g,14,y,'実験'+e.C,e.C+' h','start');tx(g,96,y-1,i?'各10万人':'各2,000人','','start');
o.r=[['旧',e.o,'style'],['新',e.w,'class']].map(function(r,j){var Y=y+14+26*j,z=el('rect',{x:40,y:Y,height:18,rx:2},g);
if(j)z.setAttribute('class','f'+e.c);else z.setAttribute('style','fill:var(--sub);fill-opacity:.5');tx(g,14,Y+14,r[0],'','start');
return{e:z,w:30*r[1],t:tx(g,46+30*r[1],Y+14,r[1].toFixed(i?2:1)+'%','b','start')}});
o.s=el('g',{},g);tx(o.s,304,y+32,i?'有意差あり':'有意差なし','b');tx(o.s,304,y+52,i?'p ＝ 0.02':'p ＝ 0.29','s');return o});
S.ask=tx(q,180,272,'A？　B？　両方？　どちらもだめ？','b');
// 場面2・5：信頼区間と許容範囲
var g=S.g=el('g',{},svg);
S.band=el('rect',{x:X(-.5),y:36,width:X(.5)-X(-.5),height:214,'class':'fd','fill-opacity':.2},g);S.bt=tx(g,X(0),28,'許容範囲 ±0.5','D b');
var ax=function(p){el('line',{x1:10,x2:350,y1:250,y2:250,'class':'li','stroke-width':1.5},p);
[-1.5,-1,-.5,0,.5].forEach(function(v){el('line',{x1:X(v),x2:X(v),y1:250,y2:255,'class':'li','stroke-width':1.5},p);tx(p,X(v),269,v?M(v,1):'0','s')});tx(p,180,288,'CVRの差（新−旧、ポイント）','s')};
ax(g);el('line',{x1:X(0),x2:X(0),y1:36,y2:250,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
var ci=function(p,e){var o={};o.l=el('line',{x1:X(e.d-1.645*e.t),x2:X(e.d+1.645*e.t),y1:e.y,y2:e.y,'class':'l'+e.c,'stroke-width':7,'stroke-linecap':'butt'},p);
el('circle',{cx:X(e.d),cy:e.y,r:7,'class':'f'+e.c},p);return o};
S.L=S.E.map(function(e,i){var o=ci(g,e);tx(g,14,e.y-22,e.C+'「有意差'+(i?'あり':'なし')+'」',e.C+' b','start');
o.lo=tx(g,0,e.y+24,'','b');o.v=tx(g,i?X(0)+6:X(.4)+8,e.y+5,i?'収まる':'はみ出す',e.C+' b','start');
o.z=tx(g,14,e.y+27,i?'許容範囲内と言える':'ほぼ同じとは言えない',e.C+' b','start');return o});
S.cl=tx(g,14,28,'','b','start');
// 場面3：本当の差が−1ポイントのとき
var h=S.h=el('g',{},svg);S.x3=function(v){return 212+40*v};S.B3=196;
S.ar=el('path',{'class':'fa','fill-opacity':.45},h);S.cv=el('path',{style:'stroke:var(--ink)',fill:'none','stroke-width':2.5},h);
el('line',{x1:10,x2:350,y1:S.B3,y2:S.B3,'class':'li','stroke-width':1.5},h);
S.bd=[0,1].map(function(){return el('line',{y1:92,y2:S.B3,'class':'la','stroke-width':2,'stroke-dasharray':'5 4'},h)});
S.n3=tx(h,14,34,'','h','start');S.p3=tx(h,346,34,'','A h','end');tx(h,14,54,'1群の人数','s','start');tx(h,346,54,'両側5%で「有意差なし」の確率','s','end');
tx(h,S.x3(-1),84,'本当の差 −1ポイント','b');tx(h,S.x3(-1),214,'−1','b');tx(h,S.x3(0),214,'0','s');tx(h,14,214,'点線の間＝有意差なし','A','start');tx(h,346,214,'測った差 →','s','end');
S.T=[[20000,'0.2%'],[2000,'67%'],[500,'88%']].map(function(a,i){var k=el('g',{},h),x=66+114*i;tx(k,x,252,com(a[0])+'人','');tx(k,x,280,a[1],'A h');return k});
// 場面4：帰無仮説の線を0から−0.5へ下げる
var f=S.f=el('g',{},svg);S.nul=el('rect',{x:10,y:36,height:214,style:'fill:var(--line)'},f);
ax(f);S.E.forEach(function(e){ci(f,e)});
S.wall=el('line',{y1:36,y2:250,'class':'ld','stroke-width':3.5},f);S.wt=tx(f,0,28,'','D b');tx(f,14,28,'帰無仮説','b','start');
S.pv=S.E.map(function(e){tx(f,14,e.y-20,e.C+' 片側 p','','start');return tx(f,82,e.y-18,'',e.C+' h','start')});
S.ok=tx(f,X(-.06)+10,S.E[1].y+5,'棄却できる','B b','start');S.ng=tx(f,34,S.E[0].y+27,'棄却できない','A b','start');
S.pre=el('g',{},f);tx(S.pre,X(-.5)+12,136,'許容幅は、データを','s','start');tx(S.pre,X(-.5)+12,153,'見る前に決めておく','s','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,F=S.F,i,z,end=t>29.8;
op(S.q,1-s(t,5.9,6.3));S.K.forEach(function(k,i){op(k.g,s(t,.1+.9*i,.6+.9*i));k.r.forEach(function(r,j){z=s(t,.4+.9*i+.2*j,1.3+.9*i+.2*j);r.e.setAttribute('width',(r.w*z).toFixed(1));op(r.t,s(z,.8,1))});op(k.s,s(t,2.6+.6*i,3.1+.6*i))});op(S.ask,s(t,4.2,4.8));
// 場面2：信頼度を0%から90%へ上げながら区間を伸ばす
op(S.g,H.io(t,6.2,6.8,14.3,14.7)+s(t,30.1,30.7));
if(t<15||end){z=end?1.6449:1.6449*s(t,7.4,10.4);S.L.forEach(function(o,i){var e=S.E[i],a=e.d-z*e.t,b=e.d+z*e.t;
o.l.setAttribute('x1',X(a).toFixed(1));o.l.setAttribute('x2',X(b).toFixed(1));o.lo.textContent=S.M(a,2);o.lo.setAttribute('x',Math.max(34,X(a)).toFixed(1));
op(o.lo,end?0:s(t,7.2,7.6));op(o.v,end?0:s(t,11.6+.7*(1-i),12.1+.7*(1-i)));op(o.z,end?s(t,31+.5*i,31.5+.5*i):0)});
S.cl.textContent='信頼度 '+Math.round(100*(2*F(z)-1))+'%'}
z=end?1:s(t,10.6,11.3);op(S.band,z);op(S.bt,z);
// 場面3：人数を20,000人から500人へ減らす
op(S.h,H.io(t,14.8,15.4,22.3,22.7));
if(t>14.6&&t<22.8){var v=s(t,16.4,18.2)*Math.log(10)+s(t,18.9,20.6)*Math.log(4),n=20000*Math.exp(-v),T=Math.sqrt((4.75+3.84)*100/n),w=1.96*T,x3=S.x3,B=S.B3,
c=function(x){var u=((x-x3(0))/40+1)/T;return B-100*Math.exp(-u*u/2)},l=Math.max(10,x3(-w)),r=x3(w);
S.cv.setAttribute('d',H.curve(c,Math.max(10,x3(-1-4*T)),Math.min(350,x3(-1+4*T)),70));
S.ar.setAttribute('d',H.curve(c,l,r,60)+'L'+r.toFixed(1)+','+B+'L'+l.toFixed(1)+','+B+'z');
S.bd.forEach(function(b,i){var x=x3(i?w:-w).toFixed(1);b.setAttribute('x1',x);b.setAttribute('x2',x)});
var m=n>5000?100:n>1000?50:10,p=100*(F(1.96-1/T)-F(-1.96-1/T));S.n3.textContent=S.com(Math.round(n/m)*m)+'人';S.p3.textContent=(p<1?p.toFixed(1):Math.round(p))+'%';
[15.4,18.1,20.5].forEach(function(a,i){op(S.T[i],s(t,a,a+.5))})}
// 場面4
op(S.f,H.io(t,22.8,23.4,29.6,30));
if(t>22.5&&t<30.2){z=.5*s(t,24.4,27.2);x=X(-z).toFixed(1);S.nul.setAttribute('width',(x-10).toFixed(1));S.wall.setAttribute('x1',x);S.wall.setAttribute('x2',x);
S.wt.setAttribute('x',x);S.wt.textContent='許容幅 '+z.toFixed(2);S.pv.forEach(function(o,i){var e=S.E[i],p=100*F(-(e.d+z)/e.t);o.textContent=(p<10?p.toFixed(1):Math.round(p))+'%'});
op(S.ok,s(t,27.3,27.8));op(S.ng,s(t,27.7,28.2));op(S.pre,s(t,28.2,28.7))}
var x}});
/* aria: 約33秒のアニメーション。2つの検定統計量の散らばりを点の雲で表し、両方の線を超えた右上の角を採用とする。線を22.4%まで緩めると、2つが独立で、雲が原点にある間は採用が5%だが、客単価の本当の効果で雲が上へ動くと22.4%まで増える。各検定を5%に戻すと、雲がどこまで上がっても5%を超えない。 */
Teaser.start({day:148,bounds:[0,6.4,14.6,22,29,33.5],gate:6,
captions:[
'<span class="A">CVR</span>と<span class="B">客単価</span>が両方有意なら採用。厳しすぎるので、各検定を22.4%に緩めれば、全体でちょうど5%？',
'<span class="B">客単価</span>だけ本当に良くなると、結果の点は上へ動く。<span class="D">誤って採用する確率</span>は<b>22.4%</b>へ。',
'<span class="B">客単価</span>はほぼ必ず合格。残る関門は<span class="A">CVR</span>の検定だけ。だから、それ1つで<b>5%</b>を守る。',
'「両方」なら各5%のまま。「<b>どちらか</b>」は偽陽性の機会が2回あるので、補正が要る。',
'「すべて改善したら採用」なら、<b>各検定は5%のまま。</b>緩めず、厳しくもしない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,r=H.rng(190),g,X=S.X=function(z){return 108+25*z},Y=S.Y=function(z){return 214-26*z};
S.P=[];for(i=0;i<300;i++){var R=Math.sqrt(-2*Math.log(1-r())),a=2*Math.PI*r();S.P.push([R*Math.cos(a),R*Math.sin(a),r()])}
// 大きい平面：横 CVR、縦 客単価 の検定統計量。原点は効果ゼロ
g=S.g=el('g',{},svg);
S.reg=el('path',{'class':'fd','fill-opacity':.16},g);
S.c0=el('path',{style:'stroke:var(--sub)','stroke-opacity':0.5,'stroke-width':3.4,'stroke-linecap':'round',fill:'none'},g);S.c1=el('path',{'class':'ld','stroke-width':4.2,'stroke-linecap':'round',fill:'none'},g);
S.lx=el('line',{'class':'la','stroke-width':3.5},g);S.ly=el('line',{'class':'lb','stroke-width':3.5},g);
tx(g,213,50,'採','D b');tx(g,213,67,'用','D b');
tx(g,198,293,'CVRの検定統計量 →','A','end');tx(g,14,28,'↑ 客単価の検定統計量','B','start');
S.up=H.arrow(g,'b');S.ct=el('circle',{r:5,style:'fill:var(--ink);stroke:var(--bg)','stroke-width':1.5},g);
S.m2=el('g',{},g);tx(S.m2,14,240,'客単価だけ本当に改善','B b','start');tx(S.m2,14,262,'CVRは効果ゼロのまま','A b','start');
// 右：場面1の掛け算
var q=S.q=el('g',{},svg);tx(q,282,98,'2つとも効果ゼロ・独立','s');S.q1=tx(q,284,128,'','b');S.q2=tx(q,284,160,'','h');
S.ask=el('g',{},q);tx(S.ask,284,200,'全体でちょうど','b');tx(S.ask,284,221,'5%になった？','b');tx(q,284,262,'点1つ＝実験1回','s');
// 右：雲の高さごとの、誤って採用する確率
var k=S.k=el('g',{},svg);S.R=function(p){return 226+500*p};
el('path',{d:'M226,72V214H346','class':'li',fill:'none','stroke-width':1.5},k);
el('line',{x1:S.R(.05),x2:S.R(.05),y1:72,y2:214,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},k);tx(k,S.R(.05),232,'5%','s');
tx(k,286,28,'誤って採用','D b');S.kn=tx(k,286,53,'','D h');S.kx=tx(k,288,252,'右ほど確率が高い','s');
S.kc=el('path',{'class':'ld',fill:'none','stroke-width':3},k);S.kh=el('line',{'class':'li','stroke-width':1.2,'stroke-dasharray':'2 4'},k);S.kd=el('circle',{r:6,'class':'fd'},k);
// 場面3：下へ落として横の分布だけを見る
var b=S.b=el('g',{},svg);
S.bt=el('path',{'class':'fd','fill-opacity':.3},b);S.f0=el('path',{style:'stroke:var(--sub)','stroke-opacity':0.55,'stroke-width':3.2,'stroke-linecap':'round',fill:'none'},b);S.f1=el('path',{'class':'ld','stroke-width':3.8,'stroke-linecap':'round',fill:'none'},b);
el('path',{d:H.curve(function(x){var z=(x-108)/25;return 274-52*Math.exp(-z*z/2)},24,198,60),'class':'la',fill:'none','stroke-width':2},b);
el('line',{x1:20,x2:202,y1:274,y2:274,'class':'li','stroke-width':1.5},b);S.bl=el('line',{y1:214,y2:274,'class':'la','stroke-width':3.5},b);
S.bv=tx(b,210,270,'','D b','start');
// 場面4：両方 と どちらか
var w=S.w=el('g',{},svg);S.p=[[92,'両方なら採用'],[268,'どちらかで採用']].map(function(d,j){
var o={x:d[0]},h=el('g',{},w);tx(h,o.x,30,d[1],'b');
o.r=el('path',{'class':'fd','fill-opacity':.16},h);o.c0=el('path',{style:'stroke:var(--sub)','stroke-opacity':0.5,'stroke-width':2.4,'stroke-linecap':'round',fill:'none'},h);o.c1=el('path',{'class':'ld','stroke-width':3.2,'stroke-linecap':'round',fill:'none'},h);
o.lx=el('line',{'class':'la','stroke-width':3},h);o.ly=el('line',{'class':'lb','stroke-width':3},h);
o.ct=el('circle',{cx:o.x,r:4.5,style:'fill:var(--ink);stroke:var(--bg)','stroke-width':1.5},h);
o.n=tx(h,o.x,246,'','D h');o.t=[tx(h,o.x,268,j?'2つとも効果ゼロ・独立':'客単価だけ大きく改善','s'),tx(h,o.x,289,'各検定 5%','b'),tx(h,o.x,289,'各検定 5% → 約2.5%','b')];return o});
S.wt=tx(w,180,222,'誤って採用する確率（最大）','s');
S.e=el('g',{},svg);tx(S.e,108,262,'各検定 5%','b');tx(S.e,288,252,'どこまで上がっても','b');tx(S.e,288,274,'5%を超えない','D b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,i;
function N(z){var a=Math.abs(z),u=1/(1+.2316419*a),p=Math.exp(-a*a/2)/2.5066283*u*(.31938153+u*(-.356563782+u*(1.781477937+u*(-1.821255978+u*1.330274429))));return z>0?1-p:p}
function dots(e,l){var d='';for(var i=0;i<l.length;i++)d+='M'+(Math.round(l[i][0]*10)/10)+','+(Math.round(l[i][1]*10)/10)+'h0';if(e._d!==d)e.setAttribute('d',e._d=d)}
function line(e,x1,y1,x2,y2){e.setAttribute('x1',x1);e.setAttribute('y1',y1);e.setAttribute('x2',x2);e.setAttribute('y2',y2)}
var L=1.64485,M=.7601,fin=t>=28.9,sc3=s(t,14.6,15.1);
var c=fin?L:L-(L-M)*s(t,2.6,4.6)+(L-M)*s(t,17.8,19.8);
var th=fin?4.2*s(t,29.7,32):4.2*s(t,7.2,12.4);
op(S.g,H.io(t,.1,.6,21.6,22)+s(t,29,29.5));
// 雲
var a=[],b=[];if(t<22.1||t>28.9)S.P.forEach(function(p){if(p[1]+th<6.8)(p[0]>c&&p[1]+th>c?b:a).push([X(p[0]),Y(p[1]+th)])});
dots(S.c0,a);dots(S.c1,b);
var x=X(c),y=Y(c);S.reg.setAttribute('d','M'+x+','+y+'V36H200V'+y+'z');line(S.lx,x,36,x,y);line(S.ly,x,y,200,y);
S.ct.setAttribute('cx',X(0));S.ct.setAttribute('cy',Y(th));S.up.set(X(0),Y(0),X(0),Y(th)+6);op(S.up.g,s(th,.3,.8));
op(S.m2,fin?0:s(t,11.4,12.2)*(1-sc3));
// 場面1の計算
op(S.q,s(t,.9,1.4)*(1-s(t,6.4,6.8)));var al=1-N(c),z=(100*al);
S.q1.textContent=z.toFixed(z<5.05?0:1)+'% × '+z.toFixed(z<5.05?0:1)+'%';S.q2.textContent='＝ '+(100*al*al).toFixed(z<5.05?2:1)+'%';op(S.ask,s(t,4.8,5.4));
// 右の曲線
op(S.k,H.io(t,6.8,7.2,21.6,22)+s(t,29.2,29.7));op(S.kx,fin?0:1-sc3);
function rate(h){return al*N(h-c)}
var pr=rate(th),d='';for(i=0;i<=40;i++){var h=th*i/40;d+=(i?'L':'M')+S.R(rate(h)).toFixed(1)+','+Y(h).toFixed(1)}
S.kc.setAttribute('d',d);S.kd.setAttribute('cx',S.R(pr));S.kd.setAttribute('cy',Y(th));line(S.kh,X(0)+8,Y(th),S.R(pr)-8,Y(th));op(S.kh,.9);
S.kn.textContent=(100*pr).toFixed(fin&&th<.4?2:1)+'%';
// 場面3
op(S.b,fin?0:H.io(t,14.9,15.4,21.6,22));
a=[];b=[];if(t>14.5&&t<22.1)S.P.forEach(function(p){if(Math.abs(p[0])>3.5)return;var q=s(t,15.3+.9*p[2],16.3+.9*p[2]),y0=Y(p[1]+th),y1=272-48*Math.exp(-p[0]*p[0]/2)*((p[2]*7.31)%1);(p[0]>c?b:a).push([X(p[0]),y0+(y1-y0)*q])});
dots(S.f0,a);dots(S.f1,b);
d='M'+x+',274';for(i=0;i<=24;i++){h=c+(3.6-c)*i/24;d+='L'+X(h).toFixed(1)+','+(274-52*Math.exp(-h*h/2)).toFixed(1)}S.bt.setAttribute('d',d+'V274z');
S.bl.setAttribute('x1',x);S.bl.setAttribute('x2',x);S.bv.textContent='CVRが有意 '+(100*al).toFixed(1)+'%';op(S.bv,s(t,16.8,17.3));op(S.bt,s(t,16.5,17));
// 場面4
op(S.w,H.io(t,22,22.5,28.5,28.9));S.wt.textContent='誤って採用する確率'+(t<24.6?'':'（最大）');
var t4=4.2*s(t,22.9,24.6),c2=L+(1.9545-L)*s(t,25.9,27.2),U=15;
S.p.forEach(function(o,j){var k=j?c2:L,v=j?0:t4,x=o.x+U*k,y0=j?130:166,y=y0-U*k,l=o.x-76,r=o.x+76,a=[],b=[];
if(t>21.9&&t<29)S.P.forEach(function(p){var h=p[1]+v,q=j?p[0]>k||h>k:p[0]>k&&h>k;(q?b:a).push([o.x+U*p[0],y0-U*h])});
if(t>21.9&&t<29){dots(o.c0,a);dots(o.c1,b)}
o.r.setAttribute('d',j?'M'+l+',42H'+r+'V204H'+x+'V'+y+'H'+l+'z':'M'+x+','+y+'V42H'+r+'V'+y+'z');
if(j){line(o.lx,x,y,x,204);line(o.ly,l,y,x,y)}else{line(o.lx,x,42,x,y);line(o.ly,x,y,r,y)}
o.ct.setAttribute('cy',y0-U*v);var P=j?1-N(k)*N(k):(1-N(k))*N(v-k);o.n.textContent=(100*P).toFixed(!j&&v<.3?2:1)+'%';
op(o.t[1],j?1-s(t,25.6,25.9):1);op(o.t[2],j?s(t,25.9,26.3):0)});
op(S.e,s(t,31.7,32.4))}});
/* aria: 約33秒のアニメーション。本当の改善が0.1ポイント、各群1万人のテストを400回くり返し、見積もりの点を網に落とす。0.39ポイント以上ずれた点だけが網の外を通って報告され、その大きさの平均は0.48ポイント、本当の4.8倍になる。人数を31.5万人まで増やすと網が狭まり、誇張は1.1倍に縮む。 */
Teaser.start({day:149,bounds:[0,6,15.6,22,29,33.5],gate:5.6,
captions:[
'本当は<span class="B">CVR 2.0→2.1%</span>、<span style="white-space:nowrap">各群1万人</span>のA/Bテスト。有意な回だけ<span class="D">報告</span>すると、改善幅の平均はどれくらい？',
'0から0.39pt以上離れた見積もりだけが通る。<span class="D">報告された大きさの平均</span>は、本当の<b>4.8倍</b>。',
'<span class="B">本当の値</span>に近い見積もりは、網に止まる。改善として通れる最小の値が、もう本当の<b>3.9倍</b>。',
'人数を増やすと網が狭くなり、本当の値に近い見積もりも通る。<span style="white-space:nowrap">各群31.5万人</span>なら<span class="D">誇張</span>は<b>1.1倍</b>。',
'<b>有意なものだけを集めると、効果は平均で大きめに見える。</b>勝った施策の改善幅は、割り引いて読む。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,r=H.rng(353),X=S.X=function(v){return 14+237*(v+.6)},W=.3928,g;
// 400回のテスト。見積もり〜N(0.1, 0.2004)（CVR 2.0%対2.1%、各群1万人）
S.D=[];var up={},dn={};
for(i=0;i<400;i++){var v=.1+.2004*Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()),ok=Math.abs(v)>W,k=ok?(v>0?1:-1)*(W+.01+.02*Math.floor((Math.abs(v)-W)/.02)):.02*Math.floor(v/.02)+.01,m=ok?dn:up,z;m[k]=m[k]||0;
z=(ok?259:149)-4.7*m[k]++;S.D.push({v:v,x:'M'+X(k).toFixed(1)+',',ok:ok,y:z,p:'M'+X(k).toFixed(1)+','+z.toFixed(1)+'h0',t:i<6?6.5+.42*i:9+4.6*Math.pow((i-6)/394,.6)})}
g=S.g=el('g',{},svg);
// 本当の値と軸
S.tl=el('line',{x1:X(.1),x2:X(.1),y1:42,y2:262,'class':'lb','stroke-width':2,'stroke-dasharray':'5 4'},g);
tx(g,X(.1),32,'本当の改善 ＋0.1pt','B b');
el('line',{x1:10,x2:350,y1:262,y2:262,'class':'li','stroke-width':1.5},g);
[-.4,0,.4,.8].forEach(function(v){el('line',{x1:X(v),x2:X(v),y1:262,y2:267,'class':'li','stroke-width':1.5},g);tx(g,Math.min(X(v),336),280,v<0?'−0.4':v>0?'＋'+v:'0','s')});
tx(g,352,294,'見積もった改善幅（pt＝ポイント）','s','end');
// 網
S.net=el('rect',{y:154,height:20,rx:3,style:'fill:var(--line)'},g);S.nt=tx(g,X(0),169,'','');
S.f0=el('path',{style:'fill:var(--sub)','fill-opacity':.22},g);S.f1=el('path',{'class':'fd','fill-opacity':.4},g);
S.d0=el('path',{style:'stroke:var(--sub)','stroke-opacity':.6,'stroke-width':4.4,'stroke-linecap':'round',fill:'none'},g);
S.d1=el('path',{'class':'ld','stroke-width':4.6,'stroke-linecap':'round',fill:'none'},g);
// 場面1
var q=S.q=el('g',{},svg);S.q0=el('g',{},q);tx(S.q0,96,132,'テストを何度も','s');S.dr=el('circle',{r:5.5,style:'fill:var(--sub)'},q);
S.ask=el('g',{},q);S.gs=[[.1,'0.1？'],[.3,'0.3？'],[.5,'0.5？']].map(function(a){var h=el('g',{},S.ask);el('path',{d:'M'+X(a[0])+',259l-6,-11h12z','class':'fd'},h);return tx(h,X(a[0])+(a[0]<.2?-22:0),240,a[1],'D b')});
S.rp=tx(q,14,212,'報告の平均は','D b','start');
// 場面2・5
var a=S.a=el('g',{},svg);tx(a,10,114,'各群1万人','s','start');S.cn=tx(a,10,132,'','s','start');S.rn=tx(a,350,132,'','D b','end');
S.ml=el('line',{y1:204,y2:262,'class':'ld','stroke-width':3},a);S.mn=tx(a,350,196,'','D h','end');
S.nv=el('g',{},a);tx(S.nv,X(-.47),212,'逆向き','b');tx(S.nv,X(-.47),231,'約9%','b');
S.br=H.arrow(a,'d');S.bt=tx(a,X(.29),219,'4.8倍','D b');
// 場面3
var c=S.c=el('g',{},svg);tx(c,14,62,'見積もりの散らばり','s','start');tx(c,14,80,'（各群1万人）','s','start');S.c1=tx(c,0,0,'','h');S.c2=tx(c,0,0,'','b');S.dt=el('circle',{r:7},c);S.c3=tx(c,350,206,'ここで初めて報告','D b','end');
// 場面4
var e=S.e=el('g',{},svg);S.e1=tx(e,14,62,'','b','start');S.e2=tx(e,14,84,'','','start');S.e3=tx(e,350,72,'','D h','end');S.e4=el('line',{y1:192,y2:262,'class':'ld','stroke-width':3},e);S.e5=tx(e,0,200,'','D b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,i,fin=t>=28.95;
function N(z){var a=Math.abs(z),u=1/(1+.2316419*a),p=f(a)*u*(.31938153+u*(-.356563782+u*(1.781477937+u*(-1.821255978+u*1.330274429))));return z>0?1-p:p}
function f(z){return Math.exp(-z*z/2)/2.5066283}
function set(e,k,v){if(e['_'+k]!==v)e.setAttribute(k,e['_'+k]=v)}
// 人数 → 標準誤差、網の半幅、検出力、誇張率
var n=fin?1:Math.pow(31.5,s(t,23,26.8)),se=.2004/Math.sqrt(n),w=1.96*se,T=.1/se,a=N(T-1.96),b=N(-T-1.96),pw=a+b,M=(T*(a-b)+f(1.96-T)+f(1.96+T))/T/pw;
op(S.g,s(t,.1,.6));
// 場面1では網の幅を見せない
var o=s(t,6,6.5),L=X(-w)*o+10*(1-o),R=X(w)*o+350*(1-o);
S.net.setAttribute('x',L.toFixed(1));S.net.setAttribute('width',(R-L).toFixed(1));S.nt.setAttribute('x',(180*(1-o)+X(0)*o).toFixed(1));
S.nt.textContent=o<.5?'有意になった回だけ通す網':n<1.5?'有意でない（±0.39の内側）':n<6?'有意でない':'';op(S.nt,o<.5?1-2*o:2*o-1);
// 場面1
op(S.q,s(t,.5,1)*(1-s(t,5.95,6.3)));var u=Math.max(0,(t-1)/.75),j=Math.min(4,Math.floor(u)),p=Math.min(1,(u-j)*1.4),q=[.06,.21,-.08,.12,.27];
S.dr.setAttribute('cx',X(q[j]));S.dr.setAttribute('cy',46+100*p*p);op(S.dr,u>0&&u<5?(p<1?.8:.8*Math.max(0,1-((u-j)*1.4-1)*2.5)):0);
op(S.rp,s(t,3.2,3.7));op(S.ask,s(t,3.6,4.2));
// 場面2：網に落とす
var on=H.io(t,6.1,6.4,15.5,15.9)+s(t,28.9,29.4),A='',B='',c=0,m=0,sm=0;
if(on>0)for(i=0;i<400;i++){var d=S.D[i],z=(t-d.t)/(d.ok?.95:.6);if(z<0)break;var y=d.y,P=d.p;if(z<1){y=46+(d.y-46)*z*z;P=d.x+(Math.round(y*10)/10)+'h0'}c++;if(d.ok&&y>160){B+=P;if(z>=1){m++;sm+=Math.abs(d.v)}}else A+=P}
set(S.d0,'d',A||'M0,0');set(S.d1,'d',B||'M0,0');op(S.d0,on);op(S.d1,on);
op(S.a,on);S.cn.textContent='テスト '+c+'回';S.rn.textContent=m?'報告 '+m+'件':'';var mu=m?sm/m:0;
S.ml.setAttribute('x1',X(mu));S.ml.setAttribute('x2',X(mu));op(S.ml,m?s(t,8.6,9.2):0);S.mn.textContent=m?'平均 '+mu.toFixed(2)+'pt':'';op(S.mn,s(t,8.6,9.2));
op(S.nv,s(t,13.9,14.4));var k=fin?s(t,29.8,31.2):s(t,13.8,14.6);S.br.set(X(.1)+2,229,X(.1)+2+(X(.478)-X(.1)-5)*k,229);op(S.br.g,k>0?1:0);op(S.bt,s(k,.7,1));
// 場面3・4：分布の形にする（山の高さはそろえる）
var sh=fin?0:H.io(t,15.7,16.2,28.5,28.9);op(S.f0,sh);op(S.f1,sh);op(S.net,1);
if(sh>0){var h=function(v){return 78*Math.exp(-Math.pow((v-.1)/se,2)/2)},g=function(x0,x1,y0){var q='M'+X(x0).toFixed(1)+','+y0;for(var i=0;i<=30;i++){var v=x0+(x1-x0)*i/30;q+='L'+X(v).toFixed(1)+','+(y0-h(v)).toFixed(1)}return q+'L'+X(x1).toFixed(1)+','+y0+'z'};
set(S.f0,'d',g(Math.max(-w,.1-4*se),Math.min(w,.1+4*se),152));var x1=Math.min(.8,Math.max(w,.1+4*se));set(S.f1,'d',g(-.6,-w,262)+g(w,x1,262))}
// 場面3：見積もりを右へ動かす
op(S.c,H.io(t,16,16.4,21.5,21.9));var e=.1+.2932*s(t,17.2,19.6),fall=s(t,19.7,20.5),yy=144+110*fall*fall;
S.dt.setAttribute('cx',X(e+.012*fall));S.dt.setAttribute('cy',yy);S.dt.setAttribute('class',fall>.25?'fd':'fb');
S.c1.textContent='＋'+e.toFixed(2)+'pt';S.c1.setAttribute('x',298);S.c1.setAttribute('y',84);S.c2.textContent='本当の '+(e/.1).toFixed(1)+'倍';S.c2.setAttribute('x',298);S.c2.setAttribute('y',107);op(S.c3,s(t,20.3,20.8));
// 場面4：人数を増やす
op(S.e,H.io(t,22,22.4,28.5,28.9));S.e1.textContent='各群 '+n.toFixed(1)+'万人';S.e2.textContent='検出力 '+Math.round(100*pw)+'%';S.e3.textContent='誇張 '+M.toFixed(1)+'倍';
var me=.1*M;S.e4.setAttribute('x1',X(me));S.e4.setAttribute('x2',X(me));S.e5.setAttribute('x',X(me)+7);S.e5.textContent='平均 '+me.toFixed(2)+'pt'}});
/* aria: 約34秒のアニメーション。3か国の独立な片側p値0.08、0.09、0.10を、小さいほど高いブロックに替えて積む。1つでは5%の線に届かないが、2つで線を超え、3つを合わせたp値は0.025になる。効果がない世界で同じことを400回しても、ここまで高く積むのは約10回。 */
Teaser.start({day:150,bounds:[0,5,14,22.5,29.5,34],gate:4.6,
captions:[
'同じ施策を3か国でテスト。どれも5%水準で<b>有意でない</b>。「3回とも効果なし」と報告してよい？',
'p値を、小さいほど高い<span class="D">ブロック</span>に替えて積む。1つでは線に届かず、2つで超え、3つで<span class="D">p=0.025</span>。',
'<span class="A">効果がない世界</span>で3か国のテストをくり返す。<span class="D">ここまで</span>高く積むのは400回に<b>約10回</b>、2.5%。',
'同じ「有意でない」でも、3か国とも0.50なら合わせて0.66、3か国とも0.10なら<span class="D">0.032</span>で<b>有意</b>。',
'「有意でない」3つは「効果なし」3回ではない。<span class="D">弱い証拠</span>も、<b>積めば線を超える</b>ことがある。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// n 件を合わせた p値：自由度 2n のカイ二乗の上側確率 e^(-x/2)Σ(x/2)^j/j!
var G=S.G=function(T,n){var a=1,s=0;for(var j=0;j<n;j++){s+=a;a*=T/2/(j+1)}return s*Math.exp(-T/2)};
var Q=function(p,n){var a=0,b=60;for(var j=0;j<40;j++){var m=(a+b)/2;G(m,n)>p?a=m:b=m}return(a+b)/2};
var p0=S.p0=[.08,.09,.10],E=S.E=p0.map(function(p){return -2*Math.log(p)}),T=S.T=E[0]+E[1]+E[2];S.c=[Q(.05,1),Q(.05,2),Q(.05,3)];
var K=S.K=11.6,Y=S.Y=function(v){return 276-K*v};
// 場面1
var q=S.q=el('g',{},svg);S.card=p0.map(function(p,k){var g=el('g',{},q),x=14+114*k;
el('rect',{x:x,y:30,width:104,height:92,rx:12,style:'fill:var(--line)','fill-opacity':.6},g);tx(g,x+52,54,'国'+(k+1),'s');tx(g,x+52,84,'p='+p.toFixed(2),'h');tx(g,x+52,109,'有意でない','');return g});
S.sd=tx(q,180,143,'「改善した」を調べる片側p値','s');S.gu=['3回とも効果なし？','まだ何も言えない？','合わせると有意？'].map(function(w,k){return tx(q,180,186+36*k,w,'b')});
// 土台
var g=S.g=el('g',{},svg);S.base=el('line',{x1:12,x2:346,y1:276.8,y2:276.8,'class':'li','stroke-width':1.5},g);
function block(p,x,w){var o={g:el('g',{},p)};o.r=el('rect',{x:x,width:w,rx:3,'class':'fd ld','fill-opacity':.28,'stroke-width':2},o.g);o.t=tx(o.g,x+w/2,0,'','b');o.put=function(y0,h,s){o.r.setAttribute('y',(y0-h+1).toFixed(1));o.r.setAttribute('height',Math.max(0,h-2).toFixed(1));o.t.setAttribute('y',(y0-Math.min(h/2-5,16)).toFixed(1));o.t.textContent=s;H.op(o.t,H.seg(h,22,30))};return o}
S.b=[0,1,2].map(function(){return block(g,20,80)});
S.ln=el('line',{x1:12,x2:176,'class':'li','stroke-width':2.5,'stroke-dasharray':'6 4'},g);S.lt=tx(g,182,0,'5%の線','','start');
// 場面2：合わせた p値
var m=S.m=el('g',{},g);S.mn=tx(m,268,38,'','s');S.mp=el('text',{x:268,y:76,'class':'D h','text-anchor':'middle',style:'font-size:34px'},m);S.ms=tx(m,268,104,'','b');
tx(m,346,242,'高さ ＝ −2 log p','s','end');tx(m,346,262,'3つのテストは独立','s','end');
// 場面3：効果がない世界の400回（確率を400等分した代表値）。3つへの分け方は一様
var w=S.w=el('g',{},g),r=H.rng(5),D=[],N=S.N=400;for(i=0;i<N;i++){var u=r(),v=r();D.push({T:Q((i+.5)/N,3),k:r(),s:[Math.min(u,v),Math.max(u,v)]})}
D.sort(function(a,b){return a.k-b.k});var bin={};D.forEach(function(o){var b=Math.floor(o.T*2),n=bin[b]=(bin[b]||0)+1;o.x=166+6.4*(n-1);o.y=Y(b/2+.25);o.d='M'+o.x.toFixed(1)+','+o.y.toFixed(1)+'h.01'});S.D=D;
S.hl=el('rect',{x:160,y:22,width:186,height:Y(T)-22,fill:'var(--mk)','fill-opacity':.6},w);
S.sim=[0,1,2].map(function(){return el('rect',{x:112,width:34,rx:2,'class':'fa la','fill-opacity':.28,'stroke-width':1.6},w)});
S.dots=el('path',{'class':'la',fill:'none','stroke-width':5.2,'stroke-linecap':'round'},w);
S.tl=el('line',{x1:100,x2:346,y1:Y(T),y2:Y(T),'class':'ld','stroke-width':2,'stroke-dasharray':'5 4'},w);
tx(w,112,292,'効果がない世界の400回','A b','start');S.wc=tx(w,264,62,'','h');S.w2=tx(w,264,88,'＝ 2.5%','h');
// 場面4：共通の p値のつまみ
var c=S.f=el('g',{},g);tx(c,262,38,'3か国とも','s');S.fp=tx(c,262,64,'','h');tx(c,262,176,'合わせると','s');S.fc=el('text',{x:262,y:214,'class':'D h','text-anchor':'middle',style:'font-size:34px'},c);S.fs=tx(c,262,242,'','b');
S.sx=function(p){return 190+(0.5-p)/.45*144};el('line',{x1:190,x2:334,y1:88,y2:88,style:'stroke:var(--line)','stroke-width':6,'stroke-linecap':'round'},c);S.kn=el('circle',{cy:88,r:8,'class':'fd'},c);
tx(c,190,112,'0.50','s');tx(c,334,112,'0.05','s');
// 場面5
var e=S.e=el('g',{},svg);
el('line',{x1:12,x2:346,y1:276.8,y2:276.8,'class':'li','stroke-width':1.5},e);
S.l=E.map(function(h,k){var o=block(e,16+52*k,44);o.put(276,K*h,p0[k].toFixed(2));return o});
S.e2=el('g',{},e);var y=276;E.forEach(function(h,k){block(S.e2,226,84).put(y,K*h,p0[k].toFixed(2));y-=K*h});
[[10,166,0],[214,322,2]].forEach(function(a){el('line',{x1:a[0],x2:a[1],y1:Y(S.c[a[2]]),y2:Y(S.c[a[2]]),'class':'li','stroke-width':2.5,'stroke-dasharray':'6 4'},a[2]?S.e2:e)});
tx(e,88,194,'1つずつは有意でない','');tx(S.e2,268,90,'合わせて 0.025','D h');S.ar=H.arrow(e,'d');
tx(e,180,293,'言えるのは「どこかの国に効果がある」まで','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,K=S.K,Y=S.Y,i;
op(S.q,1-s(t,4.9,5.3));S.card.forEach(function(g,k){op(g,s(t,.1+.4*k,.6+.4*k))});S.gu.forEach(function(g,k){op(g,s(t,1.8+.7*k,2.3+.7*k))});
op(S.g,H.io(t,5.2,5.7,29.1,29.5));
// 積む（場面2・3）と、共通の p値で伸びる（場面4）
var a=[6,8.4,10.8],z=s(t,22.5,23.3),p=.5-.4*s(t,24.6,27.4),y=276,L=[0,0,0];
S.b.forEach(function(o,k){var v=Math.max(0,Math.min(1,(t-a[k])/.9));L[k]=v;var h=S.E[k]*(1-z)+z*-2*Math.log(p),q=S.p0[k]*(1-z)+z*p;
o.put(y-(1-v*v)*(y-K*h-18),K*h,k||z?z>.5?p.toFixed(2):S.p0[k].toFixed(2):'0.08');op(o.g,s(v,0,.2));y-=K*h});
var u1=s(t,8.3,9),u2=s(t,10.7,11.4),c=S.c[0]+(S.c[1]-S.c[0])*u1+(S.c[2]-S.c[1])*u2,l=s(t,7,7.5)*(1-s(t,14,14.4)+s(t,23.2,23.7));
S.ln.setAttribute('y1',Y(c));S.ln.setAttribute('y2',Y(c));S.lt.setAttribute('y',Y(c)+5);S.lt.textContent='5%の線（'+(t<8.6?1:t<11?2:3)+'か国）';op(S.ln,l);op(S.lt,l);
var n=L[2]>=1?3:L[1]>=1?2:1,T=0;for(i=0;i<n;i++)T+=S.E[i];
op(S.m,H.io(t,7,7.5,13.7,14.1));S.mn.textContent=n>1?n+'か国を合わせた p値':'1か国だけの p値';S.mp.textContent=S.G(T,n).toFixed(3);S.ms.textContent=T>S.c[n-1]?'線を超えた ＝ 有意':'線に届かない';
// 効果がない世界
op(S.w,H.io(t,14.2,14.7,22.1,22.5));op(S.tl,1);var N=S.N,d='',m=0,x=0,cur=S.D[Math.max(0,Math.min(N-1,Math.floor(Math.floor((t-15.2)/.24)*.24/4.4*N)))];
if(t>14&&t<22.7)S.D.forEach(function(o,k){var v=(t-15.2-4.4*k/N)/.45;if(v<=0)return;v=Math.min(1,v);if(v==1){m++;if(o.T>=S.T)x++}
d+=v==1?o.d:'M'+(148+(o.x-148)*v).toFixed(1)+','+o.y.toFixed(1)+'h.01'});
S.dots.setAttribute('d',d||'M-9,-9');var e=[0,cur.s[0],cur.s[1],1];S.sim.forEach(function(r,k){r.setAttribute('y',Y(cur.T*e[k+1]).toFixed(1));r.setAttribute('height',(K*cur.T*(e[k+1]-e[k])).toFixed(1))});
S.wc.textContent=m+'回中 '+x+'回';op(S.wc,s(t,15.6,16));op(S.w2,s(t,20.3,20.7));
// つまみ
op(S.f,s(t,22.9,23.4));var J=S.G(-6*Math.log(p),3);S.fp.textContent='p = '+p.toFixed(2);S.kn.setAttribute('cx',S.sx(p));S.fc.textContent=J<.05?J.toFixed(3):J.toFixed(2);S.fs.textContent=J<.05?'有意':'有意でない';
op(S.e,s(t,29.5,30));S.ar.set(172,240,172+38*s(t,30.4,31),240);op(S.ar.g,s(t,30.4,30.6));op(S.e2,s(t,30.8,31.4))}});
