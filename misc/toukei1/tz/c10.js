/* aria: 約34秒のアニメーション。来た750人のうち両日来た人数を、仮の来訪率10%で見積もって埋め、埋めた人数から来訪率を計算し直す。くり返すと10%、39.5%、46.7%と進んで50%に着く。対数尤度に下から接する曲線の頂上へ移るので、対数尤度は下がらない。 */
Teaser.start({day:221,bounds:[0,5,14.5,23,30,34.5],gate:4.6,
captions:[
'土日に<span class="A">1日以上来た750人</span>。<span class="D">内訳</span>は消えた。仮の来訪率で埋め、そこから来訪率を直す。これで正しく着く？',
'<span class="B">p=10%</span>で<span class="D">両日来た人数</span>を見積もり、<span class="B">p</span>を計算し直す。くり返すと<b>50%</b>に着く。',
'<span class="D">埋めたデータの曲線</span>は、<span class="A">本物の対数尤度</span>に下から接する。その頂上へ移れば、<span class="A">尤度</span>は下がらない。',
'更新が小さくなっても着いたとは限らない。誤差が毎回0.95倍なら、<span class="A">残り</span>は<span class="D">最後の1歩</span>の19倍。',
'<span class="D">期待値で埋め</span>、<span class="B">最尤推定し直す</span>。<span class="A">観測した750人</span>が毎回効くから、堂々巡りにならない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
S.p=[.1];for(i=0;i<8;i++)S.p.push(.75/(2-S.p[i]));
S.z=S.p.map(function(p){return 750*p/(2-p)}); // 両日来た人数の期待値
S.l=function(p){return 750*Math.log(p*(2-p))+500*Math.log(1-p)};
S.Q=function(p,q){var s=1500/(2-q);return s*Math.log(p)+(2000-s)*Math.log(1-p)};
function box(p,x,y,w,h,c,o){return el('rect',{x:x,y:y,width:w,height:h,'class':c,'fill-opacity':o==null?1:o},p)}
function bar(p,y){box(p,30,y,225,30,'fa',.45);box(p,255,y,75,30,'').setAttribute('style','fill:var(--line)')}
// 場面1
var a=S.a=el('g',{},svg);bar(a,58);tx(a,142,48,'1日以上来た 750人','A b');tx(a,293,48,'来ない 250','s');
tx(a,142,79,'片方だけ？　両日とも？','b');tx(a,180,106,'来訪率 p は土日で同じ、土日の来訪は独立とする','s');
S.a1=el('g',{},a);tx(S.a1,180,132,'仮に来訪率 p = 10% と置く','B b');
S.a2=el('g',{},a);var r=H.arrow(S.a2,'i'),q=H.arrow(S.a2,'i');[r,q].forEach(function(o){o.g.lastChild.setAttribute('style','fill:var(--sub)')});
tx(S.a2,80,180,'内訳を埋める','D b');tx(S.a2,280,180,'p を計算し直す','B b');r.set(134,170,218,170);q.set(218,186,134,186);
S.a3=el('g',{},a);tx(S.a3,180,238,'思い込みの堂々巡り？','h');tx(S.a3,180,270,'それとも正しい値に着く？','h');
// 場面2
var b=S.b=el('g',{},svg);S.b1=tx(b,30,20,'① 内訳を埋める','D b','start');bar(b,46);S.bz=box(b,30,46,0,30,'fd');
S.bt=tx(b,30,39,'','D','start');tx(b,250,66,'片方だけ','A','end');tx(b,293,66,'来ない','s');tx(b,30,92,'1,000人','s','start');
S.b2=tx(b,30,130,'② p を計算し直す','B b','start');
box(b,30,146,300,30,'').setAttribute('style','fill:var(--line)');S.f1=box(b,30,146,112.5,30,'fa',.45);S.f2=box(b,142.5,146,0,30,'fd');
tx(b,86,166,'750人の1日目','A');tx(b,330,130,'全体は延べ2,000人日','s','end');S.f3=tx(b,0,166,'2日目','D b','start');
S.X=function(p){return 30+300*p};el('line',{x1:30,x2:330,y1:206,y2:206,'class':'li','stroke-width':1.4},b);
[0,50,100].forEach(function(v){el('line',{x1:S.X(v/100),x2:S.X(v/100),y1:206,y2:212,'class':'li','stroke-width':1.4},b);tx(b,S.X(v/100),226,v+'%','s')});
S.dp=S.p.slice(0,6).map(function(p){return el('circle',{cx:S.X(p),cy:206,r:4.5,'class':'fb','fill-opacity':.4},b)});
S.pl=el('line',{y1:176,y2:206,'class':'lb','stroke-width':3},b);S.pd=el('circle',{cy:206,r:7,'class':'fb'},b);
S.pn=tx(b,180,268,'','B h');S.pk=tx(b,180,290,'','s');
// 場面3
var c=S.c=el('g',{},svg);S.lp=el('path',{'class':'la',fill:'none','stroke-width':3.5},c);S.qp=el('path',{'class':'ld',fill:'none','stroke-width':3},c);
el('line',{x1:20,x2:340,y1:236,y2:236,'class':'li','stroke-width':1.2},c);
S.up=H.arrow(c,'b');S.cd=el('circle',{r:7,'class':'fb'},c);S.cx=el('line',{'class':'lb','stroke-width':1.8,'stroke-dasharray':'3 4',y2:236},c);S.ct=tx(c,0,256,'','B b');
S.cl=tx(c,24,24,'本物の対数尤度','A b','start');S.cq=tx(c,24,44,'埋めたデータの曲線（下から接する）','D b','start');
S.cv=tx(c,180,288,'','A h');S.cz=tx(c,336,66,'山の近くを拡大','s','end');
// 場面4
var d=S.d=el('g',{},svg);S.T=function(e){return 330-300*e};
S.tr=[[84,'今日の例：誤差は毎回 約1/3'],[178,'遅い例：誤差は毎回 0.95倍']].map(function(r,j){tx(d,30,r[0]-28,r[1],'b','start');
el('line',{x1:30,x2:330,y1:r[0],y2:r[0],'class':'li','stroke-width':1.4},d);el('path',{d:'M330,'+(r[0]-16)+'V'+(r[0]+10),'class':'la','stroke-width':3},d);tx(d,330,r[0]-22,'答え','A b');
var o={m:[],y:r[0]},n=j?21:6;for(var k=0;k<n;k++)o.m.push(el('circle',{r:3.6,'class':'fb','fill-opacity':.45,cy:r[0]},d));o.c=el('circle',{r:7,'class':'fb',cy:r[0]},d);o.t=tx(d,30,r[0]+24,'','s','start');return o});
var e0=Math.pow(.95,20),e1=Math.pow(.95,19);S.gap=el('g',{},d);
el('path',{d:'M'+S.T(e0)+',190v12H330v-12','class':'la',fill:'none','stroke-width':3},S.gap);tx(S.gap,(S.T(e0)+330)/2,226,'残り 19','A h');
el('path',{d:'M'+S.T(e1)+',210H'+S.T(e0),'class':'ld','stroke-width':6},S.gap);tx(S.gap,S.T(e0)-6,238,'最後の1歩 1','D b','end');
tx(S.gap,180,276,'残り ＝ 最後の1歩 × 0.95/(1−0.95) ＝ 19倍','');
// 場面5
var e=S.e=el('g',{},svg);[[20,'E','期待値で埋める','d','D'],[200,'M','最尤推定し直す','b','B']].forEach(function(r){
el('rect',{x:r[0],y:66,width:140,height:66,rx:10,'class':'f'+r[3]+' l'+r[3],'fill-opacity':.15,'stroke-width':1.8},e);tx(e,r[0]+70,94,r[1],r[4]+' h');tx(e,r[0]+70,119,r[2],r[4]+' b')});
[['M100,62C120,34 230,34 258,54','M264,62l-14,-4l9,-9z'],['M260,136C240,164 130,164 102,144','M96,136l14,4l-9,9z']].forEach(function(r){el('path',{d:r[0],'class':'li',fill:'none','stroke-width':2.5},e);el('path',{d:r[1],style:'fill:var(--sub)'},e)});
S.e1=el('g',{},e);tx(S.e1,180,206,'10% → 39.5% → 46.7% → … → 50%','B b');
tx(S.e1,180,244,'回しても、尤度は下がらない','h');tx(S.e1,180,274,'1−(1−p)² = 0.75 の解と同じ 50%','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,A=function(e,o){for(var k in o)e.setAttribute(k,o[k])},V=function(x){return x.toFixed(1)};
op(S.a,1-s(t,5,5.4));op(S.a1,s(t,.8,1.4));op(S.a2,s(t,1.7,2.3));op(S.a3,s(t,3,3.6));
op(S.b,H.io(t,5.4,5.9,14.4,14.8));op(S.c,H.io(t,14.8,15.3,22.9,23.3));op(S.d,H.io(t,23.3,23.8,29.9,30.3));op(S.e,s(t,30.3,30.8));op(S.e1,s(t,31.4,32));
if(t>5.2&&t<15){
// 各回の E（内訳）と M（p）の開始秒
var E=[6.3,8.7,10.2,11.2,12],M=[7.5,9.4,10.7,11.6,12.4],z=0,p=.1,f=0,k=0,kn=0,on=0;
for(i=0;i<5;i++){var L=i?.45:.9,u=s(t,E[i],E[i]+L),v=s(t,M[i],M[i]+L);z+=(S.z[i]-(i?S.z[i-1]:0))*u;p+=(S.p[i+1]-S.p[i])*v;f+=(S.z[i]-(i?S.z[i-1]:0))*v;if(v>=1)k=i+1;if(v>0)kn=i+1;if(t>=E[i])on=1;if(t>=M[i])on=2}
A(S.bz,{width:.3*z});S.bt.textContent='両日 '+z.toFixed(1)+'人（見積もり）';op(S.bt,s(t,6.3,6.7));
A(S.f2,{width:.15*f});S.f1.setAttribute('fill-opacity',.45*s(t,7,7.5));S.f3.setAttribute('x',148+.15*f);op(S.f3,s(t,8,8.4));
op(S.b1,on==1?1:.45);op(S.b2,on==2?1:.45);
S.dp.forEach(function(e,i){op(e,i<=k?1:0)});A(S.pl,{x1:S.X(p),x2:S.X(p)});S.pd.setAttribute('cx',S.X(p));
S.pn.textContent='p = '+(100*p).toFixed(1)+'%';S.pk.textContent=kn?kn+'回目の計算し直し':'はじめの仮の値'}
if(t>14.6&&t<23.5){
var w=s(t,18.6,19.6),x0=.03+.31*w,x1=.8-.19*w,y0=-1420+812*w,y1=-440-116*w; // 途中で山の近くへ拡大
var h=[s(t,16.8,17.8),s(t,20,20.7),s(t,21.3,21.8)],n=h[2]>0?2:h[1]>0?1:t>=18.6?1:0,g=S.p[n],G=S.p[n]+(S.p[n+1]-S.p[n])*h[n];
if(n==0)G=S.p[0]+(S.p[1]-S.p[0])*h[0];
var PX=function(p){return 20+320*(p-x0)/(x1-x0)},PY=function(l){return 236-164*(l-y0)/(y1-y0)},cv=function(fn){var d='',up=0;for(var j=0;j<=110;j++){var q=x0+(x1-x0)*j/110,y=PY(fn(q));if(y>236||y<60){up=0;continue}d+=(up?'L':'M')+V(PX(q))+','+V(y);up=1}return d||'M0,-9'};
var B=function(q){return S.l(g)+S.Q(q,g)-S.Q(g,g)};
S.lp.setAttribute('d',cv(S.l));S.qp.setAttribute('d',cv(B));op(S.qp,n?1:s(t,15.7,16.3));op(S.cq,s(t,15.7,16.3));
// 点は下界の曲線に沿って頂上へ → 本物の曲線へ上がる
var hh=h[n],by=PY(B(G)),ly=PY(S.l(G)),x=PX(G),r=n?s(t,n==1?20.7:21.8,n==1?21.1:22.1):s(t,17.8,18.4);
if(t<16.8)by=ly;var y=hh>0?by+(ly-by)*r:ly;A(S.cd,{cx:x,cy:y});A(S.cx,{x1:x,x2:x,y1:y});S.up.g.setAttribute('opacity',0);
S.ct.setAttribute('x',x);S.ct.textContent='p = '+(100*G).toFixed(1)+'%';
var zz=hh>0?B(G)+(S.l(G)-B(G))*r:S.l(G);S.cv.textContent='点の高さ '+zz.toFixed(1).replace('-','−');op(S.cz,s(t,19.4,19.8))}
if(t>23.1&&t<30.5)S.tr.forEach(function(o,j){var u=j?24.4+0:24,T=j?.17:.6,n=j?20:5,kk=Math.max(0,Math.min(n,(t-u)/T)),lo=Math.min(n-1,Math.floor(kk)),fr=s(kk,lo,lo+1),
er=function(k){return j?Math.pow(.95,k):(.5-S.p[k])/.4},x=S.T(er(lo)+(er(lo+1)-er(lo))*fr);
o.m.forEach(function(e,k){e.setAttribute('cx',S.T(er(k)));op(e,k<=kk?1:0)});o.c.setAttribute('cx',x);o.t.textContent=Math.floor(kk+1e-6)+'回目'});
op(S.gap,s(t,28,28.5))}
});
/* aria: 約30秒のアニメーション。1,000人の購入回数の棒グラフに線を引いて2つの層に分けると平均は1.08回と5.84回になる。EMで棒を割合で塗り分け直していくと、平均は1.00回と4.97回に落ち着く。線を引くと、たまたま3回以下だったヘビー層約81人が抜けるので、ヘビーの平均が高く出る。 */
Teaser.start({day:222,bounds:[0,6,17,25,30],gate:5.6,
captions:[
'1,000人の購入回数。3回以下は<span class="A">ライト</span>、4回以上は<span class="B">ヘビー</span>と線を引いた。層の平均は、これで正しい？',
'EM は線を引かない。1人ずつを<b>割合で分けて</b>数え、平均を出し直し、また分ける。くり返すと止まる。',
'線を引くと、<span class="D">たまたま3回以下だったヘビー</span>が抜け、よく買った人に偏る。だから<span class="B">ヘビー</span>の平均が高く出る。',
'<b>人を選ぶときは線を引き、層を測るときは割合で数える。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,n=S.n=[260,268,154,85,63,55,44,31,20,11,6,2,1],X=S.X=function(i){return 24+25.5*i};S.B=248;S.k=.68;
// EM：出発点 w=0.5, a=1.5, b=3。R[k][x] は k 回更新した母数での、x 回の人がヘビーである確率
var w=.5,a=1.5,b=3,k,i;S.R=[];
for(k=0;k<=60;k++){var r=[],q=0,p=0,m=0;for(i=0;i<13;i++){r[i]=1/(1+(1-w)/w*Math.exp(b-a)*Math.pow(a/b,i));q+=n[i]*r[i];p+=n[i]*r[i]*i;m+=n[i]*i}S.R.push(r);w=q/1000;b=p/q;a=(m-p)/(1000-q)}
S.a=[];S.b=[];S.o=[];
n.forEach(function(v,i){var o={x:X(i).toFixed(1),width:19.5};
S.a.push(el('rect',Object.assign({'class':'fa'},o),svg));S.b.push(el('rect',Object.assign({'class':'fb'},o),svg));if(i<4)S.o.push(el('rect',Object.assign({'class':'fd ld','stroke-width':1.6,y:248-.68*v,height:(.68*v*S.R[60][i]).toFixed(1)},o),svg));tx(svg,X(i)+9.7,276,''+i,'s')});
S.g=el('g',{},svg);n.forEach(function(v,i){el('rect',{x:X(i).toFixed(1),width:19.5,y:248-.68*v,height:.68*v,style:'fill:var(--sub)'},S.g)});
el('line',{x1:18,x2:352,y1:248,y2:248,'class':'li','stroke-width':1.2},svg);tx(svg,352,293,'30日間の購入回数（棒の高さは人数）','s','end');
S.ma=el('path',{'class':'fa'},svg);S.mb=el('path',{'class':'fb'},svg);
S.cut=el('line',{y1:160,y2:248,'class':'li','stroke-width':2.2,'stroke-dasharray':'5 4'},svg);
var c=S.c=el('g',{},svg);S.h=[tx(c,130,30,'線で分けた平均','b','start'),tx(c,130,30,'','b','start')];
tx(c,130,62,'ライト','A b','start');S.va=tx(c,190,62,'','A h','start');tx(c,130,92,'ヘビー','B b','start');S.vb=tx(c,190,92,'','B h','start');S.vw=tx(c,278,92,'','B','start');
S.q=el('g',{},svg);tx(S.q,240,140,'本当に、この平均？','h');tx(S.q,240,163,'1人ずつを当てるには、ほぼ最善の線','s');
S.po=tx(c,130,113,'ポアソン分布2つの混合とみなす','s','start');
S.ld=el('path',{d:'M'+(X(3)+10)+',184V148H128','class':'li','stroke-width':1.4,fill:'none'},svg);
S.t3=tx(svg,133,153,'3回の人 → 0.50人ずつに分ける','','start');S.t4=tx(svg,133,153,'3回以下のヘビー 約81人','D b','start');
var e=S.e=el('g',{},svg);tx(e,130,34,'ヘビーの平均','B b','start');tx(e,130,66,'割合で数える','','start');tx(e,232,68,'4.97回','B h','start');S.e2=el('g',{},e);tx(S.e2,130,98,'線を引く','','start');tx(S.e2,232,100,'5.84回','h','start');tx(S.e2,130,124,'0.9回ぶん高く出る','s','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,n=S.n,i,r=[],A=function(e,o){for(var k in o)e.setAttribute(k,typeof o[k]==='number'?o[k].toFixed(1):o[k])};
var L=12.5-9*s(t,1.3,3.3),m=s(t,6.7,7.7),u=Math.max(0,Math.min(1,(t-8)/6)),K=59*u*u*u,k=Math.min(58,Math.floor(K)),f=K-k,z=s(t,20.2,21.8)*(1-s(t,25,25.8)),W=0,P=0,M=0;
for(i=0;i<13;i++){var th=Math.max(0,Math.min(1,i-L+.5)),e=S.R[k][i]*(1-f)+S.R[k+1][i]*f,q=th+(e-th)*m;q+=((i>3?1:0)-q)*z;r[i]=q;W+=n[i]*q;P+=n[i]*q*i;M+=n[i]*i;
var h=S.k*n[i],hb=h*q;A(S.a[i],{y:S.B-h+hb,height:h-hb});A(S.b[i],{y:S.B-h,height:hb});}
var a=(M-P)/(1000-W),b=W>.5?P/W:12,tri=function(v){var x=S.X(v)+9.7;return'M'+x.toFixed(1)+',250l7,12h-14z'};
S.ma.setAttribute('d',tri(a));S.mb.setAttribute('d',tri(b));var on=s(t,3,3.5);op(S.ma,on);op(S.mb,on);
op(S.g,1-s(t,.8,1.3));A(S.cut,{x1:S.X(L)+9.7,x2:S.X(L)+9.7});op(S.cut,s(t,1,1.4)*(1-m)+s(t,19.6,20.2));
S.va.textContent=a.toFixed(2)+'回';S.vb.textContent=b.toFixed(2)+'回';S.vw.textContent='（'+(W/10).toFixed(0)+'%）';
op(S.c,on*(1-s(t,24.9,25.3)));op(S.h[0],1-s(t,6.6,7)+H.io(t,20.2,20.7));op(S.h[1],H.io(t,7,7.5,19.8,20.2));S.h[1].textContent='割合で分けた平均（'+(Math.round(K)+1)+'回目）';
op(S.q,H.io(t,3.9,4.5,6,6.4));op(S.po,H.io(t,7,7.5,19.8,20.2));
op(S.ld,H.io(t,14.3,14.9,24.8,25.2));op(S.t3,H.io(t,14.3,14.9,16.9,17.3));op(S.t4,H.io(t,17.7,18.3,24.8,25.2));
var d=H.io(t,17.5,18.2,24.8,25.2);S.o.forEach(function(e){op(e,d);e.setAttribute('fill-opacity',(1-.4*z).toFixed(2))});
op(S.e,s(t,25.5,26.1));op(S.e2,s(t,26.3,26.9))}});
/* aria: 約33秒のアニメーション。続いている800人の欄に正しい平均403日を入れて1,000人でならすと331日に下がる。もう90日続いた人の期待値は90＋403＝493日で、これを入れてならすと403日になる。代入をくり返すと、90日を足す方は81日から403日へ上がり、足さない方は403日から43日へ落ちる。 */
Teaser.start({day:223,bounds:[0,5.5,11,18.5,28,33],gate:5.1,
captions:[
'<span class="B">まだ続いている800人</span>の欄に、正しい平均<span class="D">403日</span>を入れる。1,000人でならすと、403日になる？',
'ならない。<b>331日</b>に下がる。「もう90日続いた」という事実を使っていないから。',
'もう90日続いた人の<b>残り</b>が、<span style="white-space:nowrap">無記憶性</span>から平均403日。<span style="white-space:nowrap"><span class="B">90</span>＋<span class="D">403</span>＝493日</span>で埋める。',
'代入してならす、をくり返す。90を足せば403日へ、足さないと<b>正しい値から出発しても</b>43日へ。',
'埋めるのは全体の平均ではなく、<b>その人について見えていることを使った、条件付き期待値</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,Y=S.Y=function(d){return 246-.405*d};
function R(p,c,o){return el('rect',{'class':c,'fill-opacity':o},p)}
function ref(p,x1,x2,d,c){return el('line',{x1:x1,x2:x2,y1:Y(d),y2:Y(d),'class':c,'stroke-width':1.6,'stroke-dasharray':'5 4'},p)}
// 1枚の大きな絵：横は人数、縦は日数。面積が日数の合計
var g=S.g=el('g',{},svg);S.x=30;S.w1=58;S.w2=232;
S.r1=R(g,'fa',.75);S.r1.setAttribute('x',30);S.r1.setAttribute('width',58);
S.f1=R(g,'fd',.35);S.f1.setAttribute('x',30);S.f1.setAttribute('width',58);
S.r2=R(g,'fb',.75);S.r2.setAttribute('x',88);S.r2.setAttribute('width',232);
S.f2=R(g,'fd',.35);S.f2.setAttribute('x',88);S.f2.setAttribute('width',232);
el('line',{x1:24,x2:326,y1:246,y2:246,'class':'li','stroke-width':1.2},g);
tx(g,59,264,'200人','A b');tx(g,59,281,'解約','A');tx(g,204,264,'800人','B b');tx(g,204,281,'90日たって、まだ継続中','B');
S.ref=el('g',{},g);ref(S.ref,24,326,403,'li');S.rt=tx(S.ref,30,Y(403)-7,'本当の平均 403日','s','start');
S.a=tx(g,59,Y(43)-6,'43日','A b');S.b=tx(g,204,Y(45)+5,'90日','b');S.q=tx(g,204,Y(90)-26,'この先は？','B b');
S.d=tx(g,204,0,'','D h');
S.lv=el('line',{x1:24,x2:326,'stroke-width':3.5,style:'stroke:var(--ink)'},g);S.lt=tx(g,204,0,'','h');
S.ex=tx(g,204,28,'継続日数は指数分布に従うとする','s');
S.ask=tx(g,59,Y(210),'？','h');
// くり返し：2つの水槽
var k=S.k=el('g',{},svg);S.t=[[18,'90＋今の平均を代入','90＋',81],[192,'今の平均を代入','',403]].map(function(c){var x=c[0],o={x:x};
o.t=tx(k,x+75,24,c[1],'b');o.a=el('rect',{x:x,width:30,'class':'fa','fill-opacity':.75,y:Y(43),height:.405*43},k);
o.b=el('rect',{x:x+30,width:120,'class':'fb','fill-opacity':.75,y:Y(90),height:.405*90},k);o.f=el('rect',{x:x+30,width:120,'class':'fd','fill-opacity':.35},k);
el('line',{x1:x-4,x2:x+154,y1:246,y2:246,'class':'li','stroke-width':1.2},k);ref(k,x-4,x+154,403,'li');
o.l=el('line',{x1:x-4,x2:x+154,'stroke-width':3.5,style:'stroke:var(--ink)'},k);o.n=tx(k,x+90,0,'','h');return o});
S.t[1].b.setAttribute('fill-opacity',0);S.w=el('line',{x1:222,x2:342,y1:Y(90),y2:Y(90),'class':'lb','stroke-width':1.6,'stroke-dasharray':'3 3'},k);
S.wt=tx(k,282,Y(90)-5,'見えている90日','B');S.it=tx(k,180,272,'','b');tx(k,180,291,'太い線＝1,000人の平均、破線＝本当の403日','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,Y=S.Y,V=function(e,o){for(var k in o)e.setAttribute(k,typeof o[k]==='number'?o[k].toFixed(1):o[k])},
bar=function(e,lo,hi){V(e,{y:Y(Math.max(lo,hi)),height:Math.max(0,hi-lo)*.405})};
op(S.g,1-s(t,18.3,18.8)+s(t,28.3,28.9));
// 800人の高さ top、ならし m（面積は一定）
var late=t>=12.3,m,top,L,end=t>=28.2;
if(!late){top=90+313*s(t,2,3.2)*(1-s(t,11.6,12.3));m=s(t,6.4,8.2)*(1-s(t,11,11.6));L=331}else{top=90+403*s(t,12.4,13.6);m=s(t,15.3,16.9);L=403}
if(t>=28){top=493;m=0;L=403}
var h1=43+(L-43)*m,h2=top-(top-L)*m;
bar(S.r1,0,43);bar(S.f1,43,h1);bar(S.r2,0,90);bar(S.f2,90,h2);
op(S.q,s(t,.8,1.3)*(1-s(t,1.7,2.1)));op(S.ref,s(t,.2,.8));op(S.rt,1-s(t,12.2,12.6));
op(S.a,1-s(t,6.2,6.6)+H.io(t,11.6,12.1,15,15.4)+s(t,28.4,28.9));S.b.textContent=end?'見えている 90日':'90日';
S.d.textContent=end?'＋残り 403日':late?'＋403日':'403日';S.d.setAttribute('y',Y(end?200:late?290:230).toFixed(1));op(S.d,H.io(t,2.8,3.4,6.1,6.6)+H.io(t,13.1,13.6,15,15.4)+s(t,28.4,28.9));
op(S.ex,H.io(t,12.6,13.2,18.2,18.6));op(S.ask,H.io(t,3.6,4.2,6,6.4));
var on=H.io(t,8,8.4,10.8,11)+s(t,16.8,17.2);V(S.lv,{y1:Y(L),y2:Y(L)});op(S.lv,on*(end?s(t,29.6,30.2):1));S.lt.textContent=L==331?'平均 331日':end?'ならすと 403日':'平均 403日 ＝ 本当の平均';V(S.lt,{y:Y(L)+26,x:L==331||end?204:182});op(S.lt,on*(end?s(t,29.6,30.2):1));
// くり返し
op(S.k,H.io(t,18.8,19.3,27.8,28.2));var p=Math.max(0,Math.min(1,(t-19.8)/6)),n=30*p*p,q=Math.pow(.8,n);
S.t.forEach(function(o,i){var mu=i?43+360*q:403-322.4*q,v=i?43+450*q:493-403*q;bar(o.f,i?0:90,v);V(o.l,{y1:Y(mu),y2:Y(mu)});o.n.textContent=mu.toFixed(0)+'日';o.n.setAttribute('y',(Y(mu)+(i&&mu<150?-(150-mu)*.36-8:22)).toFixed(1))});
var lo=s(t,24.6,25.4);op(S.w,lo);op(S.wt,lo);S.it.textContent=n<.5?'出発点は、81日と403日':'代入してならす：'+Math.round(n)+'回目'}});
/* aria: 約33秒のアニメーション。ログの1万件を100粒で表し、新しい客層に合わせて重みをつける。2つの客層のずれが大きくなるほど、右端の数粒だけが大きくふくらみ、1万件の実質は、ずれが標準偏差1個で3,679件、2個で183件、3個で1.2件ぶんに減る。重みで偏りは消せるが、代金はぶれで払う。 */
Teaser.start({day:224,bounds:[0,5.8,15.4,23,29.4,34],gate:5.4,
captions:[
'<span class="A">ログ1万件</span>に重みを掛けて、右へずれた<span class="B">新しい客層</span>のCVRを推定する。1万件は、何件ぶんになる？',
'<span class="B">客層</span>が離れるほど、右端の<span class="D">少数の行</span>に重みが集まる。標準偏差2個のずれで、実質<b>約183件ぶん</b>。',
'<b>重み</b>は、2つの山の高さの比。右へ行くほど大きく、<span class="D">上位1%の行</span>が重み全体の約37%を握る。',
'重みつき1万件のCVRは、<b>ふつうの183件</b>と同じくらいぶれる。行数でなく<span class="D">有効標本数</span>で読む。',
'重みで<b>偏り</b>は消せる。ただし代金は<span class="D">ぶれ</span>で払う。<span class="B">離れた客層</span>ほど高くつく。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,X=S.X=function(v){return 150+36*v},f=S.f=function(x,m){return Math.exp(-(x-m)*(x-m)/2)/2.5066283};
S.cv=function(m,y,h){return H.curve(function(x){return y-h*f((x-150)/36,m)},X(-3.6),X(5.4),70)};
// 標準正規の分位点（二分法）
function qn(p){var a=-5,b=5;for(var j=0;j<40;j++){var c=(a+b)/2,s=0,n=60;for(var q=0;q<=n;q++)s+=(q===0||q===n?1:q%2?4:2)*f(c*q/n,0);if(.5+s*c/n/3<p)a=c;else b=c}return a}
// 場面1・2・5：100粒の分位点（1粒＝100件）を積む
var g=S.g=el('g',{},svg),B=S.B=196,st={};
S.ca=el('path',{d:S.cv(0,B,210),'class':'la fa','fill-opacity':.12,'stroke-width':2},g);S.cb=el('path',{'class':'lb fb','fill-opacity':.1,'stroke-width':2},g);
el('line',{x1:20,x2:346,y1:B,y2:B,'class':'li','stroke-width':1.5},g);
S.d=[];for(i=0;i<50;i++)S.d.push(qn((i+.5)/100));for(i=49;i>=0;i--)S.d.push(-S.d[i]);
S.d=S.d.map(function(x){var b=Math.round(x/.25);st[b]=(st[b]||0)+1;var o={x:x,k:st[b]-1,p:0};o.e=el('circle',{cx:Math.abs(x)>1.7?X(x):X(.25*b),'class':'fa la','fill-opacity':.6,'stroke-width':1},g);return o});
S.la=tx(g,X(-2),B-72,'ログ','A b');S.lb=tx(g,0,0,'新しい客層','B b');
S.xs=tx(g,346,B+18,'客層スコア x','s','end');S.gr=tx(g,14,B+18,'1粒＝ログ100件','s','start');
S.n0=tx(g,14,34,'1万件の実質は','b','start');S.n1=tx(g,346,38,'','D h','end');S.n1.setAttribute('style','font-size:30px');
S.q=el('g',{},g);tx(S.q,180,242,'1万件ぶん？　半分の5,000件ぶん？','b');tx(S.q,180,265,'もっと少ない？','b');tx(S.q,180,291,'x が同じ人の成約しやすさは、どちらも同じとする','s');
var c=S.s=el('g',{},g);S.K=function(d){return 36+92*d};el('line',{x1:36,x2:312,y1:264,y2:264,'class':'li','stroke-width':3,'stroke-linecap':'round'},c);S.kn=el('circle',{cy:264,r:8,'class':'fb'},c);
S.tr=[['3,679件',1],['183件',2],['1.2件',3]].map(function(r){return tx(c,S.K(r[1]),248,r[0],'D b')});[0,1,2,3].forEach(function(d){tx(c,S.K(d),285,d?d+'個':'0','s')});
tx(c,14,297,'ずれ（標準偏差の何個ぶんか）','s','start').setAttribute('y',231);tx(c,346,298,'CVRがxに左右されない場合','s','end');
S.en=el('g',{},g);tx(S.en,180,252,'行は1万でも、効くのは右端の少数','b');tx(S.en,180,280,'客層のずれが標準偏差2個ぶんのとき','s');
// 場面3：高さの比を読む
var h=S.h=el('g',{},svg);el('path',{d:S.cv(0,190,330),'class':'la fa','fill-opacity':.12,'stroke-width':2.5},h);el('path',{d:S.cv(2,190,330),'class':'lb fb','fill-opacity':.1,'stroke-width':2.5},h);
el('line',{x1:20,x2:346,y1:190,y2:190,'class':'li','stroke-width':1.5},h);[-2,0,2,4].forEach(function(v){tx(h,X(v),207,String(v).replace('-','−'),'s')});
tx(h,X(-1.5),60,'ログ','A b');tx(h,X(3.4),60,'新しい客層','B b').setAttribute('x',300);
S.pl=el('line',{y1:190,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},h);S.pa=el('circle',{r:6,'class':'fa'},h);S.pb=el('circle',{r:6,'class':'fb'},h);
S.w0=tx(h,14,30,'重み ＝ 新しい客層 ÷ ログ','b','start');S.w1=tx(h,346,32,'','D h','end');
S.br=el('g',{},h);tx(S.br,14,231,'右端の上位1%の行が占める割合','b','start');[['行の数',.01,250],['重みの合計',S.t1=.37208,281]].forEach(function(r){tx(S.br,14,r[2]+5,r[0],'','start');el('rect',{x:96,y:r[2]-9,width:200,height:18,style:'fill:var(--line)'},S.br);
var z=el('rect',{x:96,y:r[2]-9,width:200*r[1],height:18,'class':'fd'},S.br);if(r[1]>.1)S.bz=z;S.bt=tx(S.br,346,r[2]+5,'1%','D b','end')});
// 場面4：60回のやり直し（CVRがxによらず10%の設定で計算した結果）
var u=S.u=el('g',{},svg),Z=function(v){return 180+22*(v-10)};S.sm=[[12.4,8.5,6.9,8.8,9.7,9.3,11.4,6.9,12.9,8.8,11.2,9.7,7.5,8.9,11.4,8.2,10.5,8.7,11.8,15,12.7,8.9,9.1,9.6,14,10,8.7,15,8.9,10.6,8.9,9.5,13,13.4,10.1,10.3,11.4,12.3,10.8,7.9,8.2,10.1,11.6,9.2,10.9,8.9,10.7,9.5,7.8,8.3,9.7,8.2,6.4,10.2,11.8,8.6,9.4,8.9,9.1,9.5],
[14,18,23,14,19,12,12,22,16,11,20,13,19,21,16,19,15,8,15,19,22,27,15,21,18,19,19,19,19,17,21,25,18,15,24,17,23,19,16,18,23,15,14,24,19,21,21,22,18,18,22,22,23,9,20,22,16,13,21,16].map(function(k){return k/1.83})];
el('rect',{x:Z(9.4),y:48,width:Z(10.6)-Z(9.4),height:212,style:'fill:var(--mk)'},u);tx(u,180,16,'ふつうの1万件なら、ほぼこの幅に入る','s');el('path',{d:'M180,22V44',fill:'none','class':'li','stroke-width':1.5},u);
S.dp=S.sm.map(function(a,i){var y=i?256:144,q={};el('line',{x1:20,x2:340,y1:y+5,y2:y+5,'class':'li','stroke-width':1.5},u);
tx(u,14,y-68,i?'ふつうの183件':'重みつきの1万件',i?'b':'D b','start');
return{e:el('path',{'class':i?'':'ld',style:i?'stroke:var(--ink)':'',fill:'none','stroke-width':7.5,'stroke-linecap':'round'},u),p:a.map(function(v){var b=Math.round((v-10)/.4);q[b]=(q[b]||0)+1;return[180+8.8*b,y-1-8*(q[b]-1)]})}});
[4,6,8,10,12,14,16].forEach(function(v){tx(u,Z(v),279,v+'%','s')});S.un=tx(u,346,76,'','s','end');tx(u,180,297,'推定したCVR（本当は、x によらず10%）','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X;
var e5=t>28?1:0,d=e5?2*s(t,30,31.6):t<5.75?2*s(t,1.6,3):s(t,7,8.4)+s(t,9.2,10.6)+s(t,12.2,13.6),B=S.B;
if(!e5&&t>=5.75&&t<6.6)d=2-2*s(t,5.8,6.5);
op(S.g,1-s(t,15.1,15.5)+s(t,29.4,29.9));
// 粒：面積が重みに比例（合計は一定）
var wt=t<6.6&&!e5?0:d,sum=0,W=S.d.map(function(o){var w=Math.exp(wt*o.x-wt*wt/2);sum+=w;return w});
if(S.wt!==wt){S.d.forEach(function(o,i){var r=4*Math.sqrt(100*W[i]/sum),hv=W[i]*100/sum>2.5;o.e.setAttribute('r',r.toFixed(2));o.e.setAttribute('cy',(B-8.4*o.k-Math.max(4.2,r)).toFixed(1));o.e.setAttribute('class',hv?'fd ld':'fa la')});S.wt=wt}
S.cb.setAttribute('d',S.cv(d,B,210));var c=t<5.75?s(t,1.2,1.7):1;op(S.cb,c);op(S.lb,c*s(d,.9,1.4));S.lb.setAttribute('x',Math.min(304,X(d)+30));S.lb.setAttribute('y',B-90);
var n=1e4*Math.exp(-wt*wt);S.n1.textContent=t<5.75?'？件ぶん':(n<100?n.toFixed(1):Math.round(n).toLocaleString('en-US'))+'件ぶん';op(S.n0,s(t,3,3.4));op(S.n1,s(t,3,3.4));
op(S.q,s(t,3.6,4.2)*(1-s(t,5.6,6)));op(S.s,H.io(t,6,6.5,15,15.4));op(S.en,s(t,31.6,32.2));S.gr.textContent=t<5.75?'1粒＝ログ100件':'粒の面積＝重み';
S.kn.setAttribute('cx',S.K(e5?2:d));S.tr.forEach(function(e,i){op(e,s(t,[8.3,10.5,13.5][i],[8.6,10.8,13.8][i]))});
// 場面3
op(S.h,H.io(t,15.5,16,22.7,23));var x=3*s(t,16.4,19.2),a=S.f(x,0),b=S.f(x,2),w=b/a;
S.pl.setAttribute('x1',X(x));S.pl.setAttribute('x2',X(x));S.pl.setAttribute('y2',190-330*Math.max(a,b));S.pa.setAttribute('cx',X(x));S.pa.setAttribute('cy',190-330*a);S.pb.setAttribute('cx',X(x));S.pb.setAttribute('cy',190-330*b);
S.w1.textContent=(w<1?w.toFixed(2):w<10?w.toFixed(1):Math.round(w))+'倍';op(S.br,s(t,19.5,20));x=.01+(S.t1-.01)*s(t,20.1,21.3);S.bz.setAttribute('width',200*x);S.bt.textContent='約'+Math.round(100*x)+'%';
// 場面4
op(S.u,H.io(t,23.1,23.6,29,29.4));var m=Math.round(60*s(t,23.7,27.6));S.dp.forEach(function(o){for(var z='',i=0;i<m;i++)z+='M'+o.p[i][0].toFixed(1)+','+o.p[i][1]+'h.01';o.e.setAttribute('d',z||'M0,0')});S.un.textContent=m+'回やり直し'}});
/* aria: 約34秒のアニメーション。手元の2,000件から重複を許して2,000件を引き直し、上位10%の客の売上シェアを計算する。くり返すと値が積もって山になり、幅は1.20ポイント。調査を本当にやり直した山の幅1.15とほぼ同じになる。ただし山の中心のずれは直らない。ユーザーで割り付けたなら、引き直す単位も、表示の行ではなくユーザーにそろえる。 */
Teaser.start({day:225,bounds:[0,5.6,15.8,23.6,30,34],gate:5.2,
captions:[
'<span class="D">39.4%</span>の標準誤差を知りたい。でも公式は見当たらない。<b>手元の2,000件だけ</b>で出せる？',
'手元の2,000件から、<b>重複を許して</b>2,000件を引く。くり返すと<span class="D">値が積もり</span>、幅が標準誤差の見積もり。',
'<span class="A">調査のやり直し</span>を、<span class="D">くじ引きのやり直し</span>でまねる。写し取れるのは<b>幅</b>。中心のずれは直せない。',
'割り付けた<span class="B">ユーザー</span>ごと引き直す。同じ人の結果が似るとき、表示ごとに引くと誤差が<b>小さく出すぎる</b>。',
'<b>手元のデータを母集団の代役にして、引き直す。</b>公式がなくても、<span class="D">推定値のぶれ</span>が見える。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,X=S.X=function(v){return 172+34*(v-39)};
// 上位10%の売上シェアの再標本（対数正規 σ=1 の2,000件、計算ずみ）。区間は 34.75 から0.5刻み
S.v=[40.8,39.4,40,39.2,39,39.2,38.7,36.7];
S.h=[[8,1.11,[0,0,0,1,0,0,0,1,3,1,1,0,1]],[20,1.2,[0,0,0,2,0,0,2,4,4,2,4,0,1,1]],[50,1.24,[0,0,0,3,0,3,3,9,6,9,10,0,4,2,1]],[100,1.22,[0,0,0,4,1,3,10,19,14,17,13,4,9,3,2,1]],[300,1.14,[0,0,0,7,5,14,25,40,49,50,46,26,23,10,4,1]],[1000,1.17,[0,0,1,9,20,65,92,138,155,166,146,87,62,33,21,4,1]],[3000,1.2,[0,3,3,26,65,172,273,402,507,476,434,265,183,100,57,25,7,1,1]],[10000,1.2,[0,9,10,83,243,504,897,1355,1666,1599,1403,989,629,340,159,74,29,8,2]]];
S.bars=function(c,x0,y,u){for(var d='',i=0;i<c.length;i++)if(c[i])d+='M'+(X(x0+.5*i)+1).toFixed(1)+','+y+'v'+(-u*c[i]).toFixed(1)+'h15v'+(u*c[i]).toFixed(1)+'z';return d||'M0,0'};
// 場面1
var q=S.q=el('g',{},svg);[['客の数',.1,40,'上位10%'],['売上',.394,110,'39.4%']].forEach(function(r,i){tx(q,14,r[2],r[0],'b','start');el('rect',{x:14,y:r[2]+10,width:332,height:26,style:'fill:var(--line)'},q);
var b=el('rect',{x:14,y:r[2]+10,height:26,'class':'fd'},q);if(i)S.b2=b;else S.b1=b;var l=tx(q,20+332*r[1],r[2]+29,r[3],'D b','start');if(i)S.l2=l;else S.l1=l});
S.qa=el('g',{},q);tx(S.qa,180,206,'39.4% ± ？','D h').setAttribute('style','font-size:30px');S.qb=tx(q,180,246,'新しいデータは1件も取らない','b');S.qc=tx(q,180,274,'引き直しても、情報は増えないのでは？','');
// 場面2・5：客の一部と、引かれた回数
var g=S.g=el('g',{},svg);S.c=[];for(i=0;i<24;i++){var x=26+28*(i%12),y=26+30*Math.floor(i/12);S.c.push({e:el('circle',{cx:x,cy:y},g),t:tx(g,x,y+5,'','b')});S.c[i].t.setAttribute('style','fill:var(--bg)')}
S.gl=tx(g,14,90,'丸＝客（一部）、数字＝引かれた回数','s','start');
var r=H.rng(225);S.m=[];for(j=0;j<21;j++){var a=[];for(i=0;i<24;i++){var u=r();a.push(j?u<.3679?0:u<.7358?1:u<.9197?2:u<.981?3:4:1)}S.m.push(a)}
S.n=tx(g,14,118,'','b','start');S.val=tx(g,346,120,'','D h','end');
var ax=S.ax=el('g',{},g);el('line',{x1:20,x2:350,y1:256,y2:256,'class':'li','stroke-width':1.5},ax);[36,38,40,42].forEach(function(v){tx(ax,X(v),273,v+'%','s')});S.axn=tx(ax,180,293,'上位10%の客の売上シェア','s');
S.tb=el('g',{},g);el('path',{d:S.bars([1,14,60,218,480,924,1355,1660,1668,1452,1010,594,314,162,59,23,7],34.75,256,.0492),'class':'la',fill:'none','stroke-width':1.8},S.tb);tx(S.tb,14,152,'本物の幅','A b','start');tx(S.tb,14,174,'1.15','A h','start');
S.hs=el('path',{'class':'fd','fill-opacity':.6},g);S.dot=el('circle',{r:6,'class':'fd'},g);
S.br=el('g',{},g);S.bl=el('path',{'class':'ld',fill:'none','stroke-width':3},S.br);S.bt=tx(S.br,346,152,'','D h','end');S.bs=tx(S.br,346,172,'山の標準偏差','s','end');
// 場面3：本文の図の「本当の分布」と重ねる
var k=S.k=el('g',{},svg),A=[1,14,60,218,480,924,1355,1660,1668,1452,1010,594,314,162,59,23,7],U=.048,Y1=118;
S.ka=tx(k,14,22,'調査ごと1万回やり直す（神様の視点）','A b','start');el('path',{d:S.bars(A,34.75,Y1,U),'class':'fa la','fill-opacity':.35,'stroke-width':1},k);el('line',{x1:20,x2:350,y1:Y1,y2:Y1,'class':'li','stroke-width':1.5},k);
S.kd=el('g',{},k);el('path',{d:S.bars(S.h[7][2],34.75,Y1,U),'class':'fd ld','fill-opacity':.35,'stroke-width':1},S.kd);
S.kl=el('g',{},k);el('line',{x1:20,x2:350,y1:266,y2:266,'class':'li','stroke-width':1.5},S.kl);tx(S.kl,14,170,'手元の2,000件を1万回引き直す','D b','start');
S.kt=el('g',{},k);[36,38,40,42].forEach(function(v){tx(S.kt,X(v),Y1+17,v+'%','s')});
S.kc=el('g',{},k);el('path',{d:'M'+X(38.9)+','+Y1+'V16',fill:'none','class':'la','stroke-width':2.5},S.kc);el('path',{d:'M'+X(39.4)+','+Y1+'V16',fill:'none','class':'ld','stroke-width':2.5},S.kc);tx(S.kc,X(38.9)-6,28,'38.9%','A b','end');tx(S.kc,X(39.4)+6,28,'39.4%','D b','start');
S.kw=el('g',{},k);tx(S.kw,14,176,'山の幅（標準偏差）','b','start');S.w=[['A','la',1.15,206],['D','ld',1.2,242]].map(function(r){var o={l:el('line',{x1:60,y1:r[3],y2:r[3],'class':r[1],'stroke-width':10},S.kw),v:r[2]};tx(S.kw,346,r[3]+7,r[2].toFixed(2)+'ポイント',r[0]+' h','end');return o});tx(S.kw,14,211,'本物','A b','start');tx(S.kw,14,247,'まね','D b','start');
tx(S.kw,180,284,'2,000件に初めからあった「ばらつき」を取り出した','s');
// 場面4：200人×10回、1人の10回は同じ結果、クリック率20%
var f=S.f=el('g',{},svg),P=function(c,r){return[26+22*c,24+11*r]};S.P=P;
var d0='',d1='';for(i=0;i<10;i++)for(j=0;j<10;j++){var p='M'+P(i,j)[0]+','+P(i,j)[1]+'h.01';if(i===2||i===7)d1+=p;else d0+=p}
el('path',{d:d0,'class':'li','stroke-width':6,'stroke-opacity':.4,'stroke-linecap':'round',fill:'none'},f);el('path',{d:d1,'class':'lb','stroke-width':7,'stroke-linecap':'round',fill:'none'},f);
S.pk=el('path',{'class':'ld',fill:'none','stroke-width':2},f);
[['1列＝1人','b',34],['200人の一部','s',52],['緑＝クリック','B b',80],['1人の10回の表示が','s',106],['同じ結果になる例','s',123]].forEach(function(r){tx(f,346,r[2],r[0],r[1],'end')});
var Z=S.Z=function(v){return 180+15*(v-20)},gs=function(sd,h){return H.curve(function(x){var z=(x-180)/15/sd;return 268-h*Math.exp(-z*z/2)},20,340,120)};
el('line',{x1:20,x2:340,y1:268,y2:268,'class':'li','stroke-width':1.5},f);[10,15,20,25,30].forEach(function(v){tx(f,Z(v),285,v+'%','s')});
S.c1=el('path',{d:gs(.894,95),'class':'li',fill:'var(--sub)','fill-opacity':.15,'stroke-width':2},f);S.c2=el('path',{d:gs(2.828,95*.894/2.828),'class':'lb fb','fill-opacity':.2,'stroke-width':3},f);
S.t1=el('g',{},f);tx(S.t1,14,162,'表示ごとに引く','b','start');tx(S.t1,14,186,'0.9ポイント','h','start');tx(S.t1,14,204,'小さく出すぎ','s','start');
S.t2=el('g',{},f);tx(S.t2,346,162,'ユーザーごと引く','B b','end');tx(S.t2,346,186,'2.8ポイント','B h','end');tx(S.t2,346,204,'200人ぶんの誤差','s','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,i,e5=t>28;
// 場面1
op(S.q,1-s(t,5.4,5.9));var a=s(t,.3,1.1),b=s(t,1.3,2.3);S.b1.setAttribute('width',33.2*a);S.b2.setAttribute('width',332*.394*b);op(S.l1,s(t,.9,1.3));op(S.l2,s(t,2.1,2.5));op(S.qa,s(t,2.6,3.1));op(S.qb,s(t,3.3,3.8));op(S.qc,s(t,4.1,4.6));
// 場面2・5
op(S.g,H.io(t,5.9,6.4,15.5,15.9)+s(t,30.1,30.6));
op(S.tb,e5?s(t,31.2,32):0);
var T=6.9,D=.72,u=(t-T)/D,f8=T+8*D,k=u<0?0:u<8?1+Math.floor(u):9+Math.min(11,Math.floor((t-f8)/.24));if(e5)k=20;
if(S.lk!==k){S.lk=k;S.c.forEach(function(o,i){var m=S.m[k][i];o.e.setAttribute('r',[4,8.5,11,12.5,13.5][m]);o.e.setAttribute('class',m?'fd':'li');o.e.setAttribute('style',m?'':'fill:none');o.t.textContent=m||''})}
S.gl.textContent=k?'丸＝客（一部）、数字＝引かれた回数':'丸＝手元の客（一部）';
var lg=.903+(4-.903)*(e5?1:s(t,f8+.1,14.4)),n=u<8&&!e5?Math.max(0,Math.min(8,Math.floor(u+.25))):Math.round(Math.pow(10,lg)),c,sd=0;
if(n<=8){c=[];for(i=0;i<19;i++)c.push(0);for(i=0;i<n;i++)c[Math.floor((S.v[i]-34.75)/.5)]++;sd=1.11}
else{for(i=0;i<6&&S.h[i+1][0]<n;)i++;var p=S.h[i],q=S.h[i+1],w=Math.min(1,(n-p[0])/(q[0]-p[0]));c=q[2].map(function(v,j){return(p[2][j]||0)*(1-w)+v*w});sd=p[1]+(q[1]-p[1])*w}
S.hs.setAttribute('d',S.bars(c,34.75,256,Math.min(14,82/Math.max.apply(null,c.concat(1)))));
S.n.textContent=u<0&&!e5?'2,000件のくじ引きへ':(u<8&&!e5?k:n.toLocaleString('en-US'))+'回目';if(u>=8||e5)S.n.textContent='引き直し '+n.toLocaleString('en-US')+'回';
var v=S.v[Math.max(0,Math.min(7,k-1))],fr=u-Math.floor(u),go=u>=0&&u<8&&!e5;S.val.textContent=go?'シェア '+v.toFixed(1)+'%':'';
S.dot.setAttribute('cx',X(35+.5*Math.floor((v-34.75)/.5)));for(i=0,w=0;i<k-1&&i<8;i++)if(Math.floor((S.v[i]-34.75)/.5)===Math.floor((v-34.75)/.5))w++;S.dot.setAttribute('cy',132+(117-14*w)*Math.pow(Math.min(1,Math.max(0,fr)/.75),2));op(S.dot,go&&fr<.75?1:0);
op(S.br,e5?1:s(t,f8+.1,f8+.6));S.bl.setAttribute('d','M'+X(39.4)+',160v12m0,-6H'+X(39.4+sd)+'m0,-6v12');S.bt.textContent=sd.toFixed(2)+'ポイント';
// 場面3
op(S.k,H.io(t,15.9,16.4,23.3,23.7));var m=s(t,18.6,19.8);S.kd.setAttribute('transform','translate(0,'+(148*(1-m)).toFixed(1)+')');op(S.kd,s(t,16.8,17.3));op(S.kl,s(t,16.8,17.3)*(1-s(t,18.5,18.9)));op(S.kt,s(t,19.5,20));op(S.kc,s(t,19.8,20.3));op(S.ka,1-s(t,19.5,19.8));
op(S.kw,s(t,20.3,20.8));S.w.forEach(function(o){o.l.setAttribute('x2',60+100*o.v*s(t,20.6,21.6))});
// 場面4
op(S.f,H.io(t,23.8,24.3,29.7,30.1));var d='',r,h,ph=t>26.8?1:0;r=H.rng(90+Math.min(12,Math.floor((ph?t-26.8:t-24.3)/.45)));
if(ph)for(i=0;i<5;i++){h=S.P(Math.floor(r()*10),0);d+='M'+(h[0]-8)+','+(h[1]-7)+'h16v113h-16z'}else for(i=0;i<34;i++){h=S.P(Math.floor(r()*10),Math.floor(r()*10));d+='M'+(h[0]-5)+','+h[1]+'a5,5 0 1 0 10,0a5,5 0 1 0 -10,0'}
S.pk.setAttribute('d',d);op(S.pk,s(t,24.4,24.8));op(S.c1,s(t,25.2,25.9));op(S.t1,s(t,25.4,25.9));op(S.c2,s(t,27.3,28));op(S.t2,s(t,27.5,28))}});
/* aria: 約33秒のアニメーション。100件のデータから再標本を200回引くと、最大値は63%の回で元の最大値Mと同じになり、残りも2番目、3番目の値に固まる。区間の上端はいつもM以下なので、22組のデータで試しても真のθを含む区間は0本。1件ずつ抜くと、平均は全員ぶん少しずつ動き、最大値はたった1件でしか動かない。 */
Teaser.start({day:226,bounds:[0,5,14.2,20.8,28.8,33.2],gate:4.6,
captions:[
'0〜<span class="D">θ</span>の一様乱数100件。<span class="A">最大値M</span>のブートストラップ<span class="A">95%区間</span>が、<span class="D">θ</span>を含む確率は？',
'再標本の最大値は、手元の値からしか出ない。63%の回は<span class="A">M</span>そのもので、<span class="D">θ</span>には届かない。',
'データを取り直しても、<span class="A">区間</span>の上端はいつも<span class="A">M</span>以下。<span class="D">θ</span>を含む確率は<b>0%</b>。',
'1件ずつ抜いてみる。<span class="B">平均</span>は誰を抜いても少し動き、<span class="A">最大値</span>が動くのは<b>1件だけ</b>。',
'ブートストラップは、<span class="B">全員で決まる量</span>に使う。最大値のように<span class="A">端の1件で決まる量</span>には使えない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,r;function srt(a){return a.sort(function(p,q){return p-q})}
// 場面1・2：一様乱数100件（θ=1）と再標本200回の最大値
r=H.rng(7625);S.d=[];for(i=0;i<100;i++)S.d.push({v:r(),j:(i*37%100)/100});S.o=srt(S.d.map(function(p){return p.v}));
r=H.rng(449);S.b=[];for(i=0;i<200;i++)S.b.push(S.o[Math.ceil(100*Math.pow(r(),.01))-1]);
var g=S.g=el('g',{},svg);
S.th=el('line',{'class':'ld','stroke-width':3.5},g);S.tl=tx(g,0,0,'θ','D h');
S.br=[0,1,2,3,4,5].map(function(){return el('rect',{width:18,'class':'fa la','fill-opacity':.4,'stroke-width':1.3},g)});
S.fl=el('path',{'class':'fa'},g);S.ax=el('line',{x1:8,x2:352,'class':'li','stroke-width':1.5},g);S.dt=el('path',{style:'fill:var(--sub)','fill-opacity':.75},g);
S.mk=el('circle',{r:5,'class':'fa'},g);S.ml=tx(g,0,0,'M','A b');
S.q1=tx(g,180,232,'θ を含む確率は ？%','D h');S.zm=tx(g,14,270,'右端を拡大','s','start');S.q2=tx(g,180,262,'約95%、少し低い、ずっと低い','');
S.n=tx(g,14,40,'','A h','start');S.ns=tx(g,14,62,'','s','start');
S.iv=el('path',{'class':'la',fill:'none','stroke-width':4},g);S.il=tx(g,0,291,'再標本の最大値の 95%区間','A b');
// 場面3：22組のデータ。区間は 97番目の値〜最大値（(k/100)^100 が 2.5%・97.5% を超える最初の k）
var c=S.c=el('g',{},svg);r=H.rng(458);S.sets=[];for(i=0;i<22;i++){var a=[],k;for(k=0;k<100;k++)a.push(r());srt(a);S.sets.push([a[96],a[99]])}
var Z=S.Z=function(v){return 14+332*(v-.9)/.112};
S.cn=tx(c,14,34,'','D h','start');el('line',{x1:Z(1),x2:Z(1),y1:50,y2:270,'class':'ld','stroke-width':3.5},c);tx(c,Z(1),290,'θ','D h');
S.ln=S.sets.map(function(q,i){var y=58+9.6*i,w=el('g',{},c);el('line',{x1:Z(q[0]),x2:Z(q[1]),y1:y,y2:y,'class':'la','stroke-width':3.5},w);el('circle',{cx:Z(q[1]),cy:y,r:3.6,'class':'fa'},w);return w});
tx(c,14,288,'点＝それぞれの最大値M','A b','start');
// 場面4・5：1件抜き
var e=S.e=el('g',{},svg);S.x=[.06,.15,.2,.33,.4,.47,.56,.63,.7,.79,.85,.97];S.PX=function(v){return 16+332*v};S.sm=S.x.reduce(function(p,q){return p+q});
S.et=tx(e,180,28,'1件ずつ抜いて計算し直す','b');el('line',{x1:8,x2:352,y1:56,y2:56,'class':'li','stroke-width':1.5},e);
S.ep=S.x.map(function(v){return el('circle',{cx:S.PX(v),cy:56,r:6.5,style:'stroke:var(--sub)','stroke-width':2},e)});
S.e1=el('path',{'class':'fb',d:'M0,66l-8,14h16z'},e);S.e2=el('path',{'class':'fa',d:'M0,66l-8,14h16z'},e);S.l1=tx(e,0,96,'平均','B b');S.l2=tx(e,0,96,'最大値','A b');
S.row=[['平均の動き',148,'b','B','○ 全員で少しずつ'],['最大値の動き',198,'a','A','× 端の1件で決まる']].map(function(q,k){
 el('line',{x1:8,x2:352,y1:q[1],y2:q[1],'class':'li','stroke-width':1.3},e);
 var y=k?224:122,R=S.x.map(function(v,i){var m=k?(i===11?S.x[10]-v:0):(S.sm/12-v)/11;return{m:m,e:el('rect',{x:S.PX(v)-5,width:10,'class':'f'+q[2]},e)}});
 tx(e,k?8:352,k?222:122,q[0],q[3]+' b',k?'start':'end');return{y:q[1],R:R,s:tx(e,k?8:352,k?254:0,q[4],q[3]+' h',k?'start':'end')}});
S.row[0].s.setAttribute('y',174);S.row[0].s.setAttribute('x',8);S.row[0].s.setAttribute('text-anchor','start');
S.sc=tx(e,8,286,'上の点＝12件のデータ。棒は同じ縮尺','s','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,f=function(v){return v.toFixed(1)};
function dot(x,y,r){return'M'+f(x-r)+','+f(y)+'a'+r+','+r+' 0 1,0 '+2*r+',0a'+r+','+r+' 0 1,0 '+-2*r+',0z'}
op(S.g,1-s(t,13.8,14.2));
if(t<14.3){var z=s(t,5.3,6.8),a=.9*z,b=1.06-.048*z,X=function(v){return 14+332*(v-a)/(b-a)},Y=130+102*z,D='',M=S.o[99];
S.d.forEach(function(p,i){var o=i<100*s(t,.2,2.2)?1:0,x=X(p.v);if(o&&x>8)D+=dot(x,Y-(8+46*p.j)*(1-z),3)});S.dt.setAttribute('d',D||'M0,0');
S.ax.setAttribute('y1',Y);S.ax.setAttribute('y2',Y);var xt=X(1),xm=X(M);
S.th.setAttribute('x1',f(xt));S.th.setAttribute('x2',f(xt));S.th.setAttribute('y1',f(66+4*z));S.th.setAttribute('y2',f(Y));S.tl.setAttribute('x',f(xt));S.tl.setAttribute('y',f(58));op(S.th,s(t,2.6,3.1));op(S.tl,s(t,2.6,3.1));
var mj=S.d.filter(function(p){return p.v===M})[0].j;S.mk.setAttribute('cx',f(xm));S.mk.setAttribute('cy',f(Y-(8+46*mj)*(1-z)));S.ml.setAttribute('x',f(xm));S.ml.setAttribute('y',f(Y+19));op(S.mk,s(t,2,2.4));op(S.ml,s(t,2,2.4));
op(S.zm,io(t,5.6,6.2,12,12.3));op(S.q1,io(t,3.2,3.7,5,5.3));op(S.q2,io(t,3.8,4.3,5,5.3));
var c=[0,0,0,0,0,0],F='',n=0;S.b.forEach(function(v,i){var u=(t-7-i*.024)/.45;if(u<=0)return;var k=99-S.o.indexOf(v);if(u>=1){n++;if(k<6)c[k]++}else F+=dot(X(v),70+u*u*150,3.2)});
S.fl.setAttribute('d',F||'M0,0');S.br.forEach(function(e,k){var h=1.08*c[k];e.setAttribute('x',f(X(S.o[99-k])-9));e.setAttribute('y',f(Y-4-h));e.setAttribute('height',f(h));op(e,h>0?1:0)});
S.n.textContent='Mと同じ '+(n?Math.round(100*c[0]/n):0)+'%';S.ns.textContent='再標本 '+n+'回の最大値';op(S.n,s(t,7.6,8));op(S.ns,s(t,6.9,7.3));
var L=X(S.o[96]),q=s(t,12.3,13);S.iv.setAttribute('d','M'+f(L)+',260v12M'+f(L)+',266H'+f(L+(xm-L)*q)+(q>.99?'M'+f(xm)+',260v12':''));op(S.iv,q>0?1:0);S.il.setAttribute('x',f((L+xm)/2));op(S.il,s(t,12.6,13.1))}
// 22組
op(S.c,io(t,14.3,14.8,20.4,20.8));
if(t>14&&t<21){var N=0;S.ln.forEach(function(e,i){var o=s(t,14.9+.17*i,15.1+.17*i);if(o>.5)N++;op(e,o)});S.cn.textContent='θを含んだ区間 0 ／ '+N+'本'}
// 1件抜き
op(S.e,s(t,20.9,21.4));
if(t>20.6){var u=(t-21.8)/.45,i=Math.floor(u),on=u>=0&&i<12,w=on?s(u-i,0,.3)*(1-s(u-i,.8,1)):0,m=S.sm/12+(on?(S.sm/12-S.x[i])/11*w:0),mx=.97-(on&&i===11?.12*w:0);
S.ep.forEach(function(e,k){e.setAttribute('fill-opacity',on&&k===i?f(1-w):1);e.setAttribute('class','');e.style.fill='var(--sub)';e.setAttribute('stroke-dasharray',on&&k===i&&w>.4?'3 3':'none')});
[[S.e1,m],[S.e2,mx]].forEach(function(q){q[0].setAttribute('transform','translate('+S.PX(q[1]).toFixed(2)+',0)')});S.l1.setAttribute('x',f(S.PX(m)));S.l2.setAttribute('x',f(Math.min(332,S.PX(mx))));
S.row.forEach(function(R,k){R.R.forEach(function(b,j){var h=700*Math.abs(b.m)*s(u-j,0,.35);b.e.setAttribute('height',f(h));b.e.setAttribute('y',f(b.m>0?R.y-h:R.y))});op(R.s,s(t,29.2+.6*k,29.8+.6*k))});op(S.et,1-s(t,28.7,29.1))}
}});
/* aria: 約34秒のアニメーション。10分に1件のペースの注文144件を1日の帯に並べる。等間隔から、互いに無関係な位置へ散らすと、1分以内に続く組が0組から13組に増え、約50分の空白もできる。間隔を短い順に積むと、短い間隔ほど多い指数分布になる。一定のペースで無関係に入るなら、1日の組数は平均13.7組で、14組は平常、40組なら異常を疑う。件数はポアソン分布、間隔は指数分布で、同じ点の列の2つの見方である。 */
Teaser.start({day:227,bounds:[0,5.4,13.6,21,28.4,34],gate:5,
captions:[
'10分に1件のペースで注文が入る。昨日は<span class="D">1分以内に続いた組</span>が14組。二重送信のバグ？',
'等間隔の144件を、<b>互いに無関係な時刻</b>へ散らす。それだけで<span class="D">固まり</span>と空白ができる。',
'<span class="B">注文の間隔</span>を長さごとに積む。平均10分でも、いちばん多いのは<span class="D">短い間隔</span>。',
'一定ペースで無関係に入るなら、<span class="D">組</span>は1日平均13.7。14組は<b>ふつうの日</b>。40組なら疑う。',
'一定ペースで無関係に起きる点の列。窓で数えれば<span class="A">ポアソン分布</span>、間を測れば<span class="B">指数分布</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,r;
function day(k){var r=H.rng(k),a=[];for(i=0;i<144;i++)a.push(1440*r());return a.sort(function(p,q){return p-q})}
S.a=day(329);S.b=day(80575);
S.P=function(m){var k=Math.min(5,Math.floor(m/240));return[44+1.27*(m-240*k),84+34*k]};
// 場面1〜3：6段に折った1日の帯
var g=S.g=el('g',{},svg);S.n=tx(g,180,34,'','D h');S.s=tx(g,180,56,'','s');
S.bg=el('g',{},g);for(i=0;i<6;i++){el('line',{x1:44,x2:349,y1:84+34*i,y2:84+34*i,style:'stroke:var(--line)','stroke-width':2},S.bg);tx(S.bg,6,89+34*i,4*i+'時','s','start')}
S.gp=el('path',{fill:'none','class':'lb','stroke-width':4,'stroke-linecap':'round','stroke-opacity':.6},g);S.gt=tx(g,180,288,'','B b');
S.d0=el('path',{style:'fill:var(--ink)','fill-opacity':.6},g);S.d1=el('path',{'class':'fd'},g);
var h=S.h=el('g',{},g);S.HX=function(v){return 24+6.2*v};el('line',{x1:20,x2:352,y1:250,y2:250,'class':'li','stroke-width':1.5},h);
[0,10,20,30,40,50].forEach(function(v){tx(h,S.HX(v),267,v,'s')});tx(h,180,289,'次の注文までの間隔（分）','B b');
S.cv=el('path',{fill:'none','class':'lb','stroke-width':2.5,d:H.curve(function(x){return 250-8.6*144*(1-Math.exp(-.1))*Math.exp(.05-(x-24)/62)},24+3.1,350,80)},h);S.ct=tx(h,226,170,'指数分布の形','B b','start');
var c={};S.ga=S.b.map(function(m,i){var v=i?m-S.b[i-1]:m,k=Math.floor(v);c[k]=(c[k]||0)+1;return{v:v,x:S.HX(k+.5),y:250-4.3-8.6*(c[k]-1)}});
// 場面4：200日ぶんの組数（間隔を平均10分の指数乱数で作る）
var w=S.w=el('g',{},svg);r=H.rng(4);S.dy=[];var z={};S.DX=function(v){return 14+7.7*v};
for(i=0;i<200;i++){var t=0,n=0,k=0,q;for(;;){q=-10*Math.log(1-r());t+=q;if(t>1440)break;if(k++&&q<=1)n++}z[n]=(z[n]||0)+1;S.dy.push([S.DX(n),238-3.6-6.6*(z[n]-1)])}
el('rect',{x:S.DX(5.5),y:86,width:7.7*17,height:152,style:'fill:var(--mk)'},w);tx(w,S.DX(14),76,'95%の日は 6〜22組','b');
el('line',{x1:8,x2:352,y1:238,y2:238,'class':'li','stroke-width':1.5},w);[0,10,20,30,40].forEach(function(v){tx(w,S.DX(v),256,v,'s')});tx(w,180,286,'点1つ＝シミュレーションの1日、横＝1分以内の組数','s');
S.wd=el('path',{style:'fill:var(--ink)','fill-opacity':.5},w);S.nd=el('g',{},w);el('path',{'class':'fd ld','stroke-width':3,d:'M0,238V104'},S.nd);S.nt=tx(w,180,38,'','D h');
// 場面5：同じ点の列を、窓で数える・間を測る（場面2の3〜9時）
var e=S.e=el('g',{},svg),X=S.X=function(m){return 12+336*(m-T0)/360};var T0=180;S.ev=S.b.filter(function(m){return m>=T0&&m<=T0+360});
el('line',{x1:12,x2:348,y1:150,y2:150,'class':'li','stroke-width':1.5},e);
S.wn=[0,1,2,3,4,5].map(function(j){var u=el('g',{},e),n=S.ev.filter(function(m){return m>=T0+60*j&&m<T0+60*j+60}).length;el('rect',{x:12+56*j,y:78,width:56,height:86,'class':'fa la','fill-opacity':.12,'stroke-width':1.5},u);tx(u,40+56*j,70,n+'件','A b');return u});
S.e1=tx(e,12,36,'1時間の窓で数える：ポアソン分布','A b','start');S.e2=tx(e,12,252,'間隔を測る：指数分布','B b','start');
S.ev.forEach(function(m){el('circle',{cx:X(m),cy:150,r:4,style:'fill:var(--ink)','fill-opacity':.75},e)});
S.er=S.ev.slice(1).map(function(m,i){var a=X(S.ev[i]),b=X(m);return el('path',{d:'M'+a.toFixed(1)+',174V'+(180+1.1*(m-S.ev[i])).toFixed(1)+'H'+b.toFixed(1)+'V174',fill:'none','class':'lb','stroke-width':1.8},e)});
tx(e,180,284,'同じ6時間の注文。深いほど間隔が長い','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,f=function(v){return v.toFixed(1)};
function dot(x,y,r){return'M'+f(x-r)+','+f(y)+'a'+r+','+r+' 0 1,0 '+2*r+',0a'+r+','+r+' 0 1,0 '+-2*r+',0z'}
op(S.g,1-s(t,20.6,21));
if(t<21.2){var G='',O='',n=0,m=[],i,mx=0,at=0,one=t<5.4,k=s(t,7.4,10.6),h=s(t,14.6,14.8);
for(i=0;i<144;i++)m.push(one?S.a[i]:(10*i+5)+(S.b[i]-10*i-5)*k);
var N=one?1440*s(t,.3,3.4):1440,p=[],v=0;for(i=0;i<144;i++){p.push(m[i]<=N);if(m[i]<=N)v++}
var hot=m.map(function(x,i){return p[i]&&((i&&x-m[i-1]<=1)||(i<143&&m[i+1]-x<=1&&p[i+1]))});
for(i=1;i<144;i++)if(p[i]){if(m[i]-m[i-1]<=1)n++;if(m[i]-m[i-1]>mx){mx=m[i]-m[i-1];at=i}}
var fly=t>13.8;
for(i=0;i<144;i++){if(!p[i])continue;var q=S.P(m[i]),u=0;if(fly){u=s(t,14.6+.018*i,15.6+.018*i);var ga=S.ga[i];q=[q[0]+(ga.x-q[0])*u,q[1]+(ga.y-q[1])*u]}
var o=fly&&u>.5?S.ga[i].v<=1:fly?i>0&&S.ga[i].v<=1:hot[i];if(o)O+=dot(q[0],q[1],fly?3.1:4);else G+=dot(q[0],q[1],fly?3.4-.4*u:3.4)}
S.d0.setAttribute('d',G||'M0,0');S.d1.setAttribute('d',O||'M0,0');
S.n.textContent=t<13.8?'1分以内の組 '+n+'組':'1分以内が 13組';S.s.textContent=one?'昨日の注文 '+v+'件（段1つ＝4時間）':t<7.4?'等間隔なら、組はできない':t<13.8?'同じ144件を、無関係な時刻へ':'144件の間隔。平均は10分';
op(S.n,one?s(t,.3,.7):fly?s(t,17.8,18.4):1);
op(S.bg,1-s(t,13.9,14.4));op(S.h,s(t,14.4,15));op(S.cv,s(t,18.6,19.2));op(S.ct,s(t,18.6,19.2));
// いちばん長い空白
op(S.gp,io(t,11.2,11.7,13.6,14));op(S.gt,io(t,11.2,11.7,13.6,14));
if(k>.99){var a=m[at-1],b=m[at],d='',ra=Math.floor(a/240),rb=Math.floor(b/240),y;for(i=ra;i<=rb;i++){y=84+34*i;d+='M'+f(44+1.27*(Math.max(a,240*i)-240*i)+7)+','+y+'H'+f(44+1.27*(Math.min(b,240*i+240)-240*i)-7)}S.gp.setAttribute('d',d);S.gt.textContent='いちばん長い空白は '+Math.round(mx)+'分'}}
// 200日
op(S.w,io(t,21.1,21.6,28,28.4));
if(t>20.9&&t<28.6){var D='';S.dy.forEach(function(q,i){var u=Math.min(1,(t-21.6-.011*i)/.4);if(u>0)D+=dot(q[0],100+(q[1]-100)*u*u,3)});S.wd.setAttribute('d',D||'M0,0');
var c=14+26*s(t,25.8,27),x=S.DX(c);S.nd.setAttribute('transform','translate('+f(x)+',0)');op(S.nd,s(t,24.4,24.8));op(S.nt,s(t,24.4,24.8));
S.nt.textContent=Math.round(c)+'組：'+(c<22.5?'ふつうの日':c>39.4?'バグを疑う':'？')}
// 2つの見方
op(S.e,s(t,28.5,29));
if(t>28.3){S.wn.forEach(function(e,j){op(e,s(t,29.2+.25*j,29.5+.25*j))});op(S.e1,s(t,29,29.5));S.er.forEach(function(e,j){var a=31+j*1.4/S.er.length;op(e,s(t,a,a+.2))});op(S.e2,s(t,31,31.5))}
}});
/* aria: 約34秒のアニメーション。注文がそれぞれ一定のペースで入る、1時間に平均1件の店と平均8件の店で、ちょうど3件入った時間だけを集めると、1件目の到着時刻はどちらも同じ形に積もり、平均は15分になる。3件の点が60分を4つに分け、4つの区間は対等なので、1件目までの平均は60÷4＝15分だと分かる。 */
Teaser.start({day:228,bounds:[0,5,14.5,22.5,29.5,34],gate:4.6,
captions:[
'ペース一定の店で、12時台の注文が<b>ちょうど3件</b>。ペースの値は不明。<span class="D">1件目</span>は平均で何分？',
'<span class="A">暇な店</span>と<span class="B">忙しい店</span>で、3件だった時間だけを残す。<span class="D">1件目</span>の時刻は、どちらも平均15分。',
'3件の点は60分を4区間に分け、どの並び順も対等。<span class="D">1件目まで</span>を4つつなぐと60分、平均は15分。',
'普段のエラー率は不要。一定ペースなら20件の平均時刻は12時間目あたり。<span class="D">15.2</span>は遅すぎる。',
'ペースが一定なら、件数を知った時点で、時刻は<b>一様にばらまいた点</b>を並べただけ。<b>ペースの値は関係ない。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
var X=S.X=function(m){return 40+4.3*m};
function dec(s){return s.split('').map(function(c){c=c.charCodeAt(0);return(c<58?c-48:c<91?c-55:c-61)+.5})}
S.dot=function(a,y){return a.map(function(m){return'M'+X(m).toFixed(1)+','+y+'h0'}).join('')};
function pth(p,c,w){return el('path',{fill:'none','class':c,'stroke-width':w,'stroke-linecap':'round'},p)}
// 場面1
var q=S.q=el('g',{},svg);
el('path',{d:'M40,130H320M40,122V138M320,122V138',fill:'none','class':'li','stroke-width':2},q);
tx(q,40,158,'12時','s');tx(q,320,158,'13時','s');tx(q,180,70,'3件','h');
S.q1=[0,1,2].map(function(k){var g=el('g',{},q);el('circle',{r:8,cy:130,'class':k?'':'fd',style:k?'fill:var(--sub)':''},g);if(!k)tx(g,0,112,'1件目','D b');return g});
S.q2=el('g',{},q);tx(S.q2,180,214,'1件目の平均は？','D h');tx(S.q2,180,246,'20分？　15分？　ペースしだい？','');
// 場面2：2つの店。3件だった時間200回ぶんは、ポアソン過程の乱数を分に丸めて書いておいたもの
var g=S.g=el('g',{},svg);
S.sh=[['  iju  0','ijuFHTAJsWmnGgqFZbTWn8ai78S3HcCMr6SZQhk6ooWexLTnIjlIKtAKVMssQZdGLx5LU47tRrv5pv2hk0Xn8LZETZ1htSdqJswPjj5KfNQm6Ko35I7Agklw6TaXcs8Gw26Y2Ht2Sd2XqOew0MjGOo6WWHYoIXi3SwQRYPQpJNeESuFkl6MR1adGftBCN8Vo9BdCSaEPWBSTdixADX3ejFPj38Ufgq79INUdTYZZoq4ZuVwx6SS19b6OQbctBNvcuxGPS14n9AUHOZRSdchj9pr55sGTYKev1HQUXnBDQ6dgKQqemoSgh0Ee13aBPd1LV1Rtqqr19s0JL27QFFI1JLADL5BLBFYDYf6ZkAYx3FJKNSDKjABkOZhDPgXit28PHap4Bp2Gxafr3DPBKuGkv8VWmqvchrPVjRWcOjx4fs2RmXZhVac8deLPwVbt8YhCGX6LmOQrCFF0or9LW2IxCInMRcKMiDFxFKs1ho0btNWr12VIfk06xSlm7itcdiDTgXlp6ii0otNmw28ZNnwFdo8KsBMh2gxHaiISv6HjBhpPQbYfnORv0mo39f6ik3PgGWkYlpHSj18F9mu4CxKUVFWp','a','A','1時間に平均1件の店',22],['59MMPRmqrv 5KMQQXabfgjkx MWp AEPSTceou 38ADNfnu','MWpIlm7XeCGX7Kh6Eo789BXmavw8RW6SmKNWZoq00e1XYVZeCGh9akPZt1ho9Ub37iIKfPYYKkpTVsVnuLRgFqqBNiNixGTV0Pc3JrLcfRhrLlmErx2KZ2Ke23WMWfHdm6VjQSi3Wn2EaACJ0BXAjr7Ftmtx0KncpqTZn9ej08U5OQSgmOvxjlsQfoJTmAIjEjudttBPV8Dr5Qo7JjDfnCNjVqrZfjadtLOQGINLdvDHO4CYMhuAos7Va0mp1CcFdeTXlObfGSc19q15M7GRDKqJux14Slpt36E5HS89I6FmMYZRZsYgu8cpDehgqw4BH6Cl5GoWhuANjOgr16G9OgBrv4Yi2msHHS2hsFTf0bw9JMUYlSXj5EVFIi6Ob2DVHZaKRiDeh0gv19XHnv6RwDTqEjqBKh4QbEgl6Yp45OOSW2gk5NgWmt0ci6efKNrakuFkx67Y06jCUeXcd15FBIq0FL5mxCZcBGISUm09n5OwYdm27J6FQ0KY16WEZrEImCIiLYxNcwfpuFHohipgjsHeiAPWATU33VOaoWfwACo9UX8Md5PeCOaamuGuxCGUgkqUjl6dtBKLIJKOlu7ITFWw','b','B','1時間に平均8件の店',154]].map(function(r){
 var o={y:r[5],raw:r[0].split(' ').map(dec),k:[]},a=dec(r[1]),p=el('g',{},g),b=o.y+112;for(i=0;i<a.length;i+=3)o.k.push(a.slice(i,i+3));
 tx(p,8,o.y,r[4],r[3]+' b','start');o.id=o.raw.map(function(z){return z.length==3}).indexOf(true);
 o.oth=el('g',{},p);o.cn=o.raw.map(function(z,i){var y=o.y+22+18*i,k=i==o.id;
  el('line',{x1:40,x2:298,y1:y,y2:y,'class':'li','stroke-width':.8,'stroke-opacity':.3},o.oth);
  return tx(k?p:o.oth,350,y+4.5,z.length+'件',k?'b':'s','end')});
 pth(o.oth,'l'+r[2],6).setAttribute('d',o.raw.map(function(z,i){return i==o.id?'':S.dot(z,o.y+22+18*i)}).join(''));
 o.st=el('g',{},p);el('line',{x1:40,x2:298,y1:0,y2:0,'class':'li','stroke-width':1.2},o.st);o.sp=pth(o.st,'l'+r[2],8);o.s1=pth(o.st,'ld',9);
 o.h=el('g',{},p);o.ax=el('line',{x1:40,x2:298,y1:b,y2:b,'class':'li','stroke-width':1.4},o.h);
 o.bar=el('path',{'class':'fd','fill-opacity':.55},o.h);o.b=b;
 o.m=el('line',{y1:b-70,y2:b,'class':'ld','stroke-width':3},o.h);o.mt=tx(o.h,0,b-52,'','D h','start');
 return o});
S.t2=el('g',{},g);[0,15,30,45,60].forEach(function(v){tx(S.t2,X(v),283,v?''+v:'0分','s')});S.n=tx(g,350,22,'','s','end');
// 場面3：区間 10,22,12,16 分（和60）を1つずつ回した4通り
var e=S.e=el('g',{},svg),G=S.G=[10,22,12,16];S.U=4.4;S.rw=[0,1,2,3].map(function(k){var o={g:el('g',{},e)};
 o.r=G.map(function(w,j){return el('rect',{height:22,width:w*4.4-1.5,'class':j==k?'fd':'','fill-opacity':j==k?.5:.75,style:j==k?'':'fill:var(--line)',rx:2},o.g)});
 o.t=G.map(function(w,j){return tx(o.g,0,0,w+'分',j==k?'b':'s')});
 o.c=[0,1,2].map(function(){return el('circle',{r:4.5,style:'fill:var(--ink)'},o.g)});return o});
S.e0=tx(e,48,24,'0','s');S.e1=tx(e,312,24,'60分','s');
S.k=el('path',{fill:'none','class':'ld','stroke-width':2,d:'M48,252v8H312v-8'},e);
S.r3=tx(e,180,286,'60分 ÷ 4 ＝ 平均15分','D h');
// 場面4：平均時刻の分布 N(12, 24/√240)
var f=S.f=el('g',{},svg),Z=S.Z=function(h){return 36+12*h},sd=24/Math.sqrt(240),B=232,D=function(x){return B-88*Math.exp(-Math.pow(((x-36)/12-12)/sd,2)/2)};
tx(f,8,22,'リリース後24時間のエラー20件','b','start');
S.hr=[2.6,5.1,7.2,8.8,10.3,11.9,13.1,14.2,14.9,15.8,16.6,17.3,18.2,18.9,19.7,20.5,21.4,22.1,22.6,22.8];
el('path',{d:'M36,60H324M36,54V66M324,54V66',fill:'none','class':'li','stroke-width':1.5},f);
S.fd=S.hr.map(function(h){return el('circle',{cx:Z(h),r:5,style:'fill:var(--ink)','fill-opacity':.6},f)});
S.mk=el('g',{},f);el('line',{x1:0,x2:0,y1:54,y2:B,'class':'ld','stroke-width':3.5},S.mk);S.mv=tx(S.mk,8,98,'','D h','start');
S.nl=el('g',{},f);el('path',{d:H.curve(D,36,324,120),fill:'none','class':'li','stroke-width':2.5},S.nl);
el('path',{d:'M36,'+B+'H324',fill:'none','class':'li','stroke-width':1.4},S.nl);
[0,6,12,18,24].forEach(function(h){tx(S.nl,Z(h),B+17,h?''+h:'0時間','s')});tx(S.nl,Z(12)-48,140,'一定ペースなら','b','end');tx(S.nl,Z(12)-48,158,'20件の平均時刻は','s','end');tx(S.nl,Z(12)-48,175,'この範囲に多い','s','end');
S.tl=el('path',{'class':'fd','fill-opacity':.6,d:[[Z(15.2),Z(20)],[Z(4),Z(8.8)]].map(function(r){return'M'+r[0]+','+B+H.curve(D,r[0],r[1],30).replace('M','L')+'V'+B+'z'}).join('')},f);
S.pv=tx(f,180,280,'両側 p値 3.9%：増えている疑い','D b');
// 場面5：k件目の時刻の密度
var c=S.c=el('g',{},svg),V=function(u){return 210-46*u},W=function(m){return 40+4.7*m};
[function(u){return 6*u*(1-u)},function(u){return 3*u*u},function(u){return 3*(1-u)*(1-u)}].forEach(function(F,k){
 el('path',{d:H.curve(function(x){return V(F((x-40)/282))},40,322,60),fill:'none','class':k==2?'ld':'li','stroke-width':k==2?4:2,'stroke-opacity':k==2?1:.6},c)});
el('path',{d:'M40,210H322',fill:'none','class':'li','stroke-width':1.5},c);
S.cd=[15,30,45].map(function(m,k){var a=el('g',{},c);el('circle',{cx:W(m),cy:210,r:8,'class':k?'':'fd',style:k?'fill:var(--sub)':''},a);tx(a,W(m),236,m+'分',k?'b':'D b');tx(a,W(m),256,(k+1)+'件目','s');return a});
tx(c,180,284,'3件と分かったあとの平均時刻','b');tx(c,62,48,'1件目の時刻の分布','D b','start');tx(c,40,236,'0','s');tx(c,322,236,'60分','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i;
// 場面1：3点はどこにでもありうる
op(S.q,1-s(t,5,5.4));var u=Math.min(t,3.2),P=[[30,96,70],[110,150,120],[190,236,262]];
S.q1.forEach(function(g,k){var x=P[k][0]+(P[k][1]-P[k][0])*s(t,1,1.9)+(P[k][2]-P[k][1])*s(t,2.2,3.1);g.setAttribute('transform','translate('+(40+x).toFixed(1)+',0)');op(g,s(t,.2+k*.2,.6+k*.2))});
op(S.q2,s(t,3.1,3.7));
// 場面2
op(S.g,io(t,5.3,5.8,14,14.5));if(t>5.2&&t<14.6){
var N=t<9?1:Math.min(200,Math.round(1+199*Math.pow(Math.min(1,(t-9)/4),1.8)));op(S.t2,s(t,8.6,9.1));op(S.n,s(t,8.6,9.1));S.n.textContent='3件だった時間 '+N+'回分';
S.sh.forEach(function(o){op(o.oth,1-s(t,7.6,8.3));op(o.cn[o.id],1-s(t,8.2,8.6));
 var y=o.y+22+18*o.id*(1-s(t,8.2,8.9))-4*s(t,8.2,8.9),a=N>1?o.k[N-1]:o.raw[o.id];o.st.setAttribute('transform','translate(0,'+y.toFixed(1)+')');
 o.sp.setAttribute('d',S.dot(t<7.6?a:a.slice(1),0));o.s1.setAttribute('d',S.dot(a.slice(0,1),0));op(o.s1,s(t,7.6,8));
 op(o.h,s(t,8.7,9.2));if(o.N===N)return;o.N=N;var c=[0,0,0,0,0,0,0,0,0,0,0,0],m=0,d='';for(i=0;i<N;i++){c[Math.floor(o.k[i][0]/5)]++;m+=o.k[i][0]/N}
 c.forEach(function(v,i){if(v){var h=1.42*v*(N<200?Math.min(200/N,4):1);h=Math.min(h,70);d+='M'+(S.X(5*i)+.7).toFixed(1)+','+o.b+'v'+(-h).toFixed(1)+'h20.1V'+o.b+'z'}});
 o.bar.setAttribute('d',d);var x=S.X(m).toFixed(1);o.m.setAttribute('x1',x);o.m.setAttribute('x2',x);o.mt.setAttribute('x',+x+8);o.mt.textContent='平均 '+m.toFixed(1)+'分'})}
// 場面3
op(S.e,io(t,14.5,15,22,22.5));if(t>14.4&&t<22.6){var G=S.G,U=S.U;
S.rw.forEach(function(o,k){var ap=k?s(t,15.6+k*.7,16+k*.7):1,ro=s(t,15.8+k*.7,16.5+k*.7),y=40+38*k,dn=s(t,19,20.3),ed=[];op(o.g,ap);
 var off=G.slice(0,k).reduce(function(p,v){return p+v},0),x0=0;
 G.forEach(function(w,j){var x1=j>=k?x0-off:x0-off+60,x=x0+(x1-x0)*ro,yy=y,m=x;if(j==k){m=x+(off-x)*dn;yy=y+(222-y)*dn}
  o.r[j].setAttribute('x',(48+U*m).toFixed(1));o.r[j].setAttribute('y',yy.toFixed(1));o.t[j].setAttribute('x',(48+U*(m+w/2)).toFixed(1));o.t[j].setAttribute('y',(yy+16).toFixed(1));
  if(x+w<59.5)ed.push(x+w);op(o.r[j],j==k?1:1-.5*dn);x0+=w});
 o.c.forEach(function(c,i){var v=ed[i];c.setAttribute('cx',(48+U*(v==null?ed[0]:v)-.7).toFixed(1));c.setAttribute('cy',y+11);op(c,(ro>0&&ro<1&&k?0:1)*(1-.75*dn))})});
op(S.k,s(t,20.3,20.7));op(S.r3,s(t,20.5,21))}
// 場面4
op(S.f,io(t,22.5,23,29,29.5));var n=0,m=0;S.fd.forEach(function(c,i){var j=(i*7)%20,a=23.1+j*.08,v=s(t,a,a+.3);c.setAttribute('cy',60-20*(1-v));op(c,v);if(v>.5){n++;m+=S.hr[i]}});
m=n?m/n:12;S.mk.setAttribute('transform','translate('+S.Z(m).toFixed(1)+',0)');S.mv.textContent='平均 '+m.toFixed(1);op(S.mk,s(t,24.8,25.3));
op(S.nl,s(t,25.4,26));op(S.tl,s(t,26.8,27.3));op(S.pv,s(t,27.2,27.8));
// まとめ
op(S.c,s(t,29.5,30));S.cd.forEach(function(g,k){op(g,s(t,30.2+k*.4,30.6+k*.4))})}});
/* aria: 約33秒のアニメーション。アクティブな会員100人が週ごとに休眠や退会の部屋へ移り、一部は休眠から戻ってくる。10週後のアクティブは、一度も途切れなかった11人だけでなく、戻ってきた19人を合わせた30人になる。途切れない道と戻る道の確率の和は、毎週同じ割合で移るなら、推移の表を10回掛けると一度に求まる。 */
Teaser.start({day:229,bounds:[0,5,14.5,21.5,28.5,33],gate:4.6,
captions:[
'アクティブな会員の80%は、翌週もアクティブ。では10週後は、<span class="A">0.8を10回掛けて</span>約11%？',
'<span class="A">途切れなかった人</span>は11人に減る。でも<span class="B">休眠</span>から<span class="D">戻った人</span>がいて、アクティブは30人。',
'2週後もアクティブな道は2本。<span class="A">続けた道</span>と、<span class="D">休んで戻った道</span>。確率は道ごとに掛けて、足す。',
'その計算をまとめるのが、表どうしの掛け算。毎週同じ割合で移るなら、10回掛けた表の1行目が10週後。',
'継続率の掛け算が数えるのは<span class="A">皆勤の人</span>だけ。<span class="D">戻る人</span>まで数えるのが<b>推移行列</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,n;
// 推移行列 P と、その n 乗
var P=[[.8,.19,.01],[.1,.85,.05],[0,0,1]];S.M=[[[1,0,0],[0,1,0],[0,0,1]]];
for(n=1;n<=10;n++)S.M.push(S.M[n-1].map(function(r){return[0,1,2].map(function(j){return r[0]*P[0][j]+r[1]*P[1][j]+r[2]*P[2][j]})}));
// 100人を P どおりに動かした一例。0=アクティブ 1=休眠 2=退会、lv=初めて離れた週
var u=H.rng(342924);S.pp=[];for(i=0;i<100;i++){var x=0,w=[0],lv=99;for(n=1;n<=10;n++){var r=u();if(x==0)x=r<.8?0:r<.99?1:2;else if(x==1)x=r<.1?0:r<.95?1:2;if(x&&lv>90)lv=n;w.push(x)}S.pp.push({w:w,lv:lv})}
S.pp.sort(function(a,b){return b.lv-a.lv});
// 場面1：0.8 を掛けていく
var q=S.q=el('g',{},svg);S.g1=[];for(i=0;i<100;i++)S.g1.push(el('circle',{cx:110+15.5*(i%10),cy:58+15.5*Math.floor(i/10),r:5.6,'class':'fa'},q));
S.q1=tx(q,180,34,'','b');S.q2=tx(q,180,240,'','A h');S.q3=tx(q,180,274,'10週後のアクティブは、この人たちだけ？','b');
// 場面2：3つの部屋
var g=S.g=el('g',{},svg);S.wk=tx(g,180,24,'','h');tx(g,352,24,'100人の一例','s','end');
S.rm=[['アクティブ',''],['休眠','B'],['退会','s']].map(function(r,k){var x=14+116*k;
 el('rect',{x:x,y:68,width:100,height:100,rx:8,fill:'none','class':'li','stroke-width':1.3},g);return tx(g,x+50,58,'',r[1]+' b')});
S.nm=['アクティブ','休眠','退会'];
S.pp.forEach(function(p,i){p.sx=20.4+9.9*(i%10);p.el=el('circle',{r:4,cy:73.4+9.9*Math.floor(i/10)},g)});
var X=S.X=function(n){return 44+25*n},Y=S.Y=function(v){return 270-80*v};
el('path',{d:'M44,186V270H298',fill:'none','class':'li','stroke-width':1.3},g);
tx(g,38,195,'100%','s','end');tx(g,38,274,'0%','s','end');tx(g,44,288,'今週','s');tx(g,X(5),288,'5週後','s');tx(g,X(10),288,'10週後','s');
S.a1=el('path',{'class':'fa','fill-opacity':.45},g);S.a2=el('path',{'class':'fd','fill-opacity':.55},g);
S.l1=el('path',{fill:'none','class':'la','stroke-width':2.5},g);S.l2=el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':2.5},g);
S.lb=el('g',{},g);tx(S.lb,X(10)+8,247,'30%','h','start');tx(S.lb,X(10)+8,270,'11%','A b','start');
S.gt=tx(g,X(10),204,'アクティブな割合','b','end');
// 場面3：2週ぶんの道
var e=S.e=el('g',{},svg),cx=[116,216,316],cy=[62,128,194];
['今週','1週後','2週後'].forEach(function(s,k){tx(e,cx[k],30,s,'b')});S.nm.forEach(function(s,k){tx(e,88,cy[k]+5,s,k?'':'b','end')});
function ln(a,b,c,d,o){return el('line',{x1:a,y1:b,x2:c,y2:d,'class':'li','stroke-width':1.5,'stroke-opacity':.45},e)}
[0,1].forEach(function(k){[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,2]].forEach(function(r){if(k||r[0]==0)ln(cx[k],cy[r[0]],cx[k+1],cy[r[1]])})});
S.p1=el('path',{fill:'none','class':'la','stroke-width':6,'stroke-linecap':'round'},e);
S.p2=el('path',{fill:'none','class':'ld','stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round'},e);
[0,1,2].forEach(function(k){[0,1,2].forEach(function(r){if(k||!r)el('circle',{cx:cx[k],cy:cy[r],r:9,style:'fill:var(--bg);stroke:var(--sub)','stroke-width':2},e)})});
S.t1=el('g',{},e);tx(S.t1,166,52,'0.80','A b');tx(S.t1,266,52,'0.80','A b');
S.t2=el('g',{},e);[tx(S.t2,148,112,'0.19','D b','end'),tx(S.t2,284,112,'0.10','D b','start')].forEach(function(o){o.setAttribute('style','paint-order:stroke;stroke:var(--bg);stroke-width:6px')});
S.r1=tx(e,180,232,'0.80×0.80 ＝ 0.640','A b');S.r2=tx(e,180,254,'0.19×0.10 ＝ 0.019','D b');S.r3=tx(e,180,284,'2週後もアクティブ 0.659','h');S.cx=cx;S.cy=cy;
// 場面4：表の掛け算
var f=S.f=el('g',{},svg);S.fh=tx(f,180,34,'','h');tx(f,8,92,'今週','s','start');S.fw=tx(f,350,66,'','s','end');
S.nm.forEach(function(s,k){tx(f,140+84*k,92,s,'b');tx(f,90,131+50*k,s,k?'':'b','end')});
S.ce=[0,1,2].map(function(a){return[0,1,2].map(function(b){return{r:el('rect',{x:100+84*b,y:102+50*a,width:80,height:46,rx:5,style:'fill:var(--sub)'},f),t:tx(f,140+84*b,131+50*a,'',a?'':'h')}})});
S.fo=el('rect',{x:97,y:99,width:254,height:52,rx:8,fill:'none',style:'stroke:var(--ink)','stroke-width':3},f);
S.ft=tx(f,180,280,'1行目＝今週アクティブな人の10週後','b');
// まとめ
var c=S.c=el('g',{},svg);tx(c,180,40,'10週後のアクティブ 30人','h');tx(c,180,62,'今週アクティブな100人のうち','s');
S.cd=[];for(i=0;i<30;i++)S.cd.push(el('circle',{cx:54+28*(i%10),cy:96+30*Math.floor(i/10),r:10,'class':i<11?'fa':'fd'},c));
S.c1=el('g',{},c);tx(S.c1,96,206,'途切れない人','A');tx(S.c1,96,234,'11人','A h');tx(S.c1,96,258,'0.8を10回掛ける','s');
S.c2=el('g',{},c);tx(S.c2,180,234,'＋','h');tx(S.c2,264,206,'戻ってきた人','D');tx(S.c2,264,234,'19人','D h');tx(S.c2,264,258,'行列なら合計30人が出る','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i;
// 場面1
op(S.q,1-s(t,5,5.4));if(t<5.5){var k=Math.max(0,Math.min(10,Math.floor((t-.7)/.24))),v=Math.round(100*Math.pow(.8,k));
S.g1.forEach(function(c,i){op(c,i<v?1:.15)});S.q1.textContent=k?k+'週後まで続けた人':'今週アクティブな100人';S.q2.textContent=k?'100人 × 0.8'+(k>1?' を '+k+'回 ':' ')+'≈ '+v+'人':'100人';op(S.q3,s(t,3.4,4))}
// 場面2：1週＝0.7秒。部屋の移動は横にだけ動く
op(S.g,io(t,5.3,5.8,14,14.5));if(t>5.2&&t<14.6){
var w=Math.max(0,Math.min(10,(t-6.2)/.7)),n=Math.min(9,Math.floor(w)),z=s(w-n,.1,.9),m=z>.5?n+1:n,ct=[0,0,0];
S.pp.forEach(function(p){var a=p.w[n],b=p.w[n+1],x=p.w[m];ct[x]++;var X=(p.sx+116*(a+(b-a)*z)).toFixed(1),c=x==0?(p.lv>m?'fa':'fd'):x==1?'fb':'',o=x==2?'fill:var(--sub)':'';
 if(p.X!==X)p.el.setAttribute('cx',p.X=X);if(p.c!==c){p.el.setAttribute('class',p.c=c);p.el.setAttribute('style',o)}});
S.wk.textContent=m?m+'週後':'今週';S.rm.forEach(function(r,k){r.textContent=S.nm[k]+' '+ct[k]+'人'});
var U=[],A=[],j;for(j=0;j<=Math.ceil(w);j++){var h=Math.min(j,w),f=h-Math.floor(h),a=Math.floor(h),b=Math.min(10,a+1),L=function(g){return g(a)+(g(b)-g(a))*f};
 U.push([S.X(h),S.Y(L(function(n){return Math.pow(.8,n)}))]);A.push([S.X(h),S.Y(L(function(n){return S.M[n][0][0]}))])}
var J=function(a){return a.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join('L')},e=U[U.length-1][0].toFixed(1);
S.l1.setAttribute('d','M'+J(U));S.l2.setAttribute('d','M'+J(A));S.a1.setAttribute('d','M44,270L'+J(U)+'L'+e+',270z');S.a2.setAttribute('d','M'+J(A)+'L'+J(U.slice().reverse())+'z');
op(S.lb,s(t,13,13.4))}
// 場面3
op(S.e,io(t,14.5,15,21,21.5));var x=S.cx,y=S.cy,a=s(t,15.4,16.6),b=s(t,17.2,18.6);
S.p1.setAttribute('d','M'+x[0]+','+y[0]+'H'+(x[0]+200*a).toFixed(1));op(S.p1,a>0?1:0);
S.p2.setAttribute('d','M'+x[0]+','+y[0]+'L'+(x[0]+100*Math.min(1,2*b)).toFixed(1)+','+(y[0]+66*Math.min(1,2*b)).toFixed(1)+(b>.5?'L'+(x[1]+200*(b-.5)).toFixed(1)+','+(y[1]-132*(b-.5)).toFixed(1):''));op(S.p2,b>0?1:0);
op(S.t1,s(t,15.8,16.4));op(S.r1,s(t,16.6,17));op(S.t2,s(t,17.8,18.4));op(S.r2,s(t,18.6,19));op(S.r3,s(t,19.4,20));
// 場面4
op(S.f,io(t,21.5,22,28,28.5));if(t>21.4&&t<28.6){var N=1+Math.max(0,Math.min(9,Math.floor((t-22.6)/.36)));
S.fh.textContent=N==1?'1週ぶんの推移の表':N+'回掛けた表';S.fw.textContent=N+'週後の状態 ↓';
S.ce.forEach(function(r,i){r.forEach(function(c,j){var v=S.M[N][i][j];c.t.textContent=Math.round(100*v)+'%';c.r.setAttribute('fill-opacity',(.06+.4*v).toFixed(3))})});
op(S.fo,s(t,26,26.5));op(S.ft,s(t,26.2,26.8))}
// まとめ
op(S.c,s(t,28.5,29));S.cd.forEach(function(c,i){op(c,s(t,i<11?28.9+i*.04:29.9+i*.03,i<11?29.2+i*.04:30.2+i*.03))});op(S.c1,s(t,29.3,29.8));op(S.c2,s(t,30.8,31.4))}});
/* aria: 約34秒のアニメーション。100人のうちアクティブ80人から毎週20%が休眠へ落ち、休眠からは5%が戻る。落ちる人数は減り、戻る人数は増え、どちらも週4人になったところでアクティブは20人で止まる。10人から始めても同じ20人へ向かう。 */
Teaser.start({day:230,bounds:[0,5.4,15.8,23.2,29.8,34],gate:5,
captions:[
'毎週、<span class="A">アクティブ</span>の20%が休眠に<span class="D">落ち</span>、休眠の5%だけが<span class="B">戻る</span>。今は100人中80人。この先は？',
'<span class="D">落ちる</span>人数は減り、<span class="B">戻る</span>人数は増える。どちらも週4人になると、<span class="A">アクティブ</span>は<b>20人</b>で止まる。',
'<span class="D">落ちる</span>人数と<span class="B">戻る</span>人数が等しい点は1つだけ。80人からでも10人からでも、<b>行き先は同じ</b>。',
'この例では、同じ1ポイントの改善でも<span class="B">戻る</span>率のほうが効く。人数の多い休眠側にかかるから。',
'率が一定なら、行き先は<b>率だけ</b>で決まり、今の人数は関係ない。この20%と80%が<b>定常分布</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,n;
S.x=function(n){return 20+60*Math.pow(.75,n)}; // n週後のアクティブ人数（平均）
// 100人の居場所。pos[週][人]＝[部屋, 席]。席はいつも詰めておく
var r=H.rng(7),W=S.W=20,cur=[],pos=S.pos=[];
for(i=0;i<100;i++)cur.push(i<80?[0,i]:[1,i-80]);pos.push(cur);
for(n=0;n<W;n++){var a=Math.round(S.x(n)),b=Math.round(S.x(n+1)),f=Math.round(.2*a),e=b-a+f,nx=cur.map(function(c){return c.slice()});
[[0,f],[1,e]].forEach(function(m){var L=[];cur.forEach(function(c,i){if(c[0]===m[0])L.push([r(),i])});L.sort(function(u,v){return u[0]-v[0]}).slice(0,m[1]).forEach(function(q){nx[q[1]]=[1-m[0],-1]})});
[0,1].forEach(function(k){var N=k?100-b:b,used={},w=[],s=0;nx.forEach(function(c){if(c[0]===k){if(c[1]>=0&&c[1]<N)used[c[1]]=1;else w.push(c)}});w.forEach(function(c){while(used[s])s++;c[1]=s;used[s]=1})});
pos.push(nx);cur=nx}
// 場面1・2・5：2つの部屋
var g=S.g=el('g',{},svg);
[[14,'アクティブ','A b'],[198,'休眠','b']].forEach(function(b,k){el('rect',{x:b[0],y:44,width:148,height:122,rx:8,fill:'none','class':k?'li':'la','stroke-width':1.5},g);tx(g,b[0],34,b[1],b[2],'start')});
S.na=tx(g,162,35,'','A h','end');S.nd=tx(g,346,35,'','h','end');
S.p=[];for(i=0;i<100;i++)S.p.push(el('circle',{r:5},g));
S.row=[['落ちる','20%','d','D',204],['戻る','5%','b','B',236]].map(function(q){var y=q[4];tx(g,14,y,q[0]+' '+q[1],q[3]+' b','start');
return{b:el('rect',{x:98,y:y-13,height:16,rx:3,'class':'f'+q[2]},g),t:tx(g,346,y+2,'',q[3]+' h','end')}});
S.wk=tx(g,180,278,'','b');S.ask=tx(g,180,278,'ほぼ0人になる？　止まるなら何人？','b');
S.fin=tx(g,180,282,'5 ÷（20＋5）＝ 20%','h');
// 場面3：出入りの人数とアクティブ人数
var c=S.c=el('g',{},svg),X=S.X=function(x){return 30+3.1*x},Y=S.Y=function(y){return 232-9*y};
tx(c,14,26,'1週間に動く人数','b','start');
el('path',{d:'M30,40V232H346','class':'li',fill:'none','stroke-width':1.5},c);
el('line',{x1:X(0),y1:Y(0),x2:X(100),y2:Y(20),'class':'ld','stroke-width':3},c);el('line',{x1:X(0),y1:Y(5),x2:X(100),y2:Y(0),'class':'lb','stroke-width':3},c);
tx(c,X(63),Y(15.2),'落ちる（人数の20%）','D b','end');tx(c,X(77),Y(4.1),'戻る（休眠の5%）','B b','end');
S.gap=el('line',{'class':'li','stroke-width':2,'stroke-dasharray':'3 3'},c);
S.m1=el('circle',{r:6.5,'class':'fd'},c);S.m2=el('circle',{r:6.5,'class':'fb'},c);S.mx=el('path',{'class':'fa'},c);S.mt=tx(c,0,260,'','A h');
tx(c,346,284,'アクティブの人数','s','end');S.st=tx(c,30,284,'','b','start');
// 場面4：交点の近くを拡大し、率を1ポイント動かす
var z=S.z=el('g',{},svg);S.U=function(x){return 36+21.5*(x-14)};S.V=function(y){return 196-45*(y-2.6)};
tx(z,14,26,'交点の近くを拡大（横軸：アクティブの人数）','s','start');
var ln=function(a,b,c,w,d){var e=el('line',{x1:S.U(14),x2:S.U(28),y1:S.V(a+b*14),y2:S.V(a+b*28),'class':c,'stroke-width':w},z);if(d)e.setAttribute('stroke-dasharray',d);return e};
ln(0,.2,'ld',1.5,'4 4');ln(5,-.05,'lb',1.5,'4 4');S.l1=ln(0,.2,'ld',3.5);S.l2=ln(5,-.05,'lb',3.5);
el('line',{x1:30,x2:346,y1:200,y2:200,'class':'li','stroke-width':1.5},z);
el('line',{x1:S.U(20),x2:S.U(20),y1:S.V(4),y2:200,'class':'li','stroke-width':1.5,'stroke-dasharray':'3 4'},z);tx(z,S.U(20)-6,218,'20人','b','end');
S.zv=el('line',{y2:200,'class':'la','stroke-width':2.5},z);S.zp=el('circle',{r:7,'class':'fa'},z);S.zt=tx(z,0,219,'','A h','start');
S.zr=[['落ちる率 20% → 19%','D b',250,'20.8人'],['戻る率 5% → 6%','B b',280,'23.1人']].map(function(q){var g=el('g',{},z);tx(g,40,q[2],q[0],q[1],'start');tx(g,320,q[2]+2,q[3],'A h','end');return g});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,V=function(x){return x.toFixed(1)};
var end=t>29.9;
op(S.g,1-s(t,15.6,16)+s(t,30,30.6));op(S.c,H.io(t,16.1,16.6,23,23.4));op(S.z,H.io(t,23.5,24,29.6,30));
if(t<16.1||end){
// 週：最初の3週はゆっくり、あとは速く
var u=end?20:Math.max(0,t<9.3?(t-6)/1.1:3+(t-9.3)/.31);u=Math.min(20,u);var n=Math.min(19,Math.floor(u)),f=Math.min(1,(u-n)*1.25);f=f*f*(3-2*f);
var P=S.pos[n],Q=S.pos[n+1],x=function(c){return 22.8+184*c[0]+14.5*(c[1]%10)},y=function(c){return 156-14.2*Math.floor(c[1]/10)};
S.p.forEach(function(e,i){var a=P[i],b=Q[i],mv=a[0]!==b[0]&&f>0&&f<1;e.setAttribute('cx',V(x(a)+(x(b)-x(a))*f));e.setAttribute('cy',V(y(a)+(y(b)-y(a))*f));
var k=mv?(a[0]?'fb':'fd'):((f<1?a:b)[0]?'k':'fa');e.setAttribute('class',k);e.setAttribute('style',k==='k'?'fill:var(--sub);fill-opacity:.5':'')});
var w=Math.round(f<1?n:n+1),A=Math.round(S.x(w)),F=.2*S.x(w),R=.05*(100-S.x(w)),b=end?1:s(t,5.5,6);
S.na.textContent=A+'人';S.nd.textContent=100-A+'人';
S.row.forEach(function(q,i){var v=i?R:F;q.b.setAttribute('width',V(11*v));q.t.textContent=v.toFixed(1)+'人';op(q.b,b);op(q.t,b)});
S.wk.textContent=w?w+'週後（人数は平均）':'今週';op(S.wk,t<5.4||end?0:s(t,5.6,6));op(S.ask,s(t,2.4,3)*(1-s(t,5.3,5.6)));op(S.fin,s(t,30.8,31.4))}
else if(t<23.5){
var X=S.X,Y=S.Y,a=t<19.9?80:10,m=20+(a-20)*Math.pow(.75,14*(a>20?s(t,17.2,19.4):s(t,20.6,21.8)));if(Math.abs(m-20)<1.2&&(t>21.8||t>19.4&&t<19.9))m=20;
S.gap.setAttribute('x1',X(m));S.gap.setAttribute('x2',X(m));S.gap.setAttribute('y1',V(Y(Math.max(.2*m,5-.05*m))));S.gap.setAttribute('y2',232);
S.m1.setAttribute('cx',X(m));S.m1.setAttribute('cy',Y(.2*m));S.m2.setAttribute('cx',X(m));S.m2.setAttribute('cy',Y(5-.05*m));
S.mx.setAttribute('d','M'+V(X(m))+',233l-7,11h14z');S.mt.setAttribute('x',V(X(m)));S.mt.setAttribute('y',264);S.mt.textContent=Math.round(m)+'人';
S.st.textContent=a+'人から始めると'}
else{
var U=S.U,Z=S.V,d=s(t,24.4,25.2)*(1-s(t,26,26.5)),h=s(t,26.8,27.6),p=.2-.01*d,q=.05+.01*h,c=100*q/(p+q);
S.l1.setAttribute('y1',V(Z(p*14)));S.l1.setAttribute('y2',V(Z(p*28)));S.l2.setAttribute('y1',V(Z(q*86)));S.l2.setAttribute('y2',V(Z(q*72)));
S.zp.setAttribute('cx',V(U(c)));S.zp.setAttribute('cy',V(Z(p*c)));S.zv.setAttribute('x1',V(U(c)));S.zv.setAttribute('x2',V(U(c)));S.zv.setAttribute('y1',V(Z(p*c)));
S.zt.setAttribute('x',V(U(c)+4));S.zt.textContent=c>20.05?c.toFixed(1)+'人':'';op(S.zr[0],s(t,24.2,24.7));op(S.zr[1],s(t,26.6,27.1))}
}});
/* aria: 約34秒のアニメーション。アクティブ会員の残存率を1か月ずつ積み上げると、毎月5%の解約が続く場合の20か月ぶんではなく、アクティブ8か月と休眠3か月の合計11か月で終わる。残った会員に休眠が混じるにつれて解約率は5%から10%へ上がる。休眠会員が復帰すると、将来の購入は4か月ぶんから8か月ぶんに増える。 */
Teaser.start({day:231,bounds:[0,5.4,15.4,22.8,29.8,34],gate:5,
captions:[
'<span class="A">アクティブ会員</span>のうち、来月までに<span class="D">解約</span>するのは5%。平均の継続は 1÷0.05 で20か月？',
'毎月の<b>残っている割合</b>を足すと、平均の継続月数になる。<span class="A">アクティブ</span>8＋<span class="B">休眠</span>3で、<b>11か月</b>。',
'<span class="B">休眠</span>会員は、<span class="D">解約</span>率が4倍。残った会員に休眠が混じるにつれ、全体の解約率は5%から10%へ上がる。',
'<span class="B">休眠</span>会員が復帰すると、将来の購入は平均4か月ぶん増える。売上で見れば、<b>12,000円</b>が復帰1人に払える上限。',
'<b>「1÷今の<span class="D">解約</span>率」</b>は、解約率がこの先も変わらない場合の平均継続。上がっていくなら、もっと短い。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// n か月後にアクティブ a、休眠 d（最初の1人あたり）
var a=1,d=0;S.a=[];S.d=[];S.ca=[0];S.cd=[0];
for(i=0;i<130;i++){S.a.push(a);S.d.push(d);S.ca.push(S.ca[i]+a);S.cd.push(S.cd[i]+d);var b=.8*a+.2*d;d=.15*a+.6*d;a=b}
// 場面1
var q=S.q=el('g',{},svg);
S.big=tx(q,180,40,'5%','D h');tx(q,180,62,'来月までに解約する割合','s');
S.q1=el('g',{},q);S.mo=[];for(i=0;i<20;i++)S.mo.push(el('rect',{x:60+24.4*(i%10),y:88+30*Math.floor(i/10),width:20,height:24,rx:3,'class':'fa','fill-opacity':.75},q));
tx(S.q1,180,172,'1 ÷ 0.05 ＝ 20か月','b');
S.q2=el('g',{},q);tx(S.q2,180,204,'月3,000円 × 20か月 ＝ 6万円','');
S.q3=tx(q,180,254,'この金額で広告費の上限を決めてよい？','b');
// 場面2・5：残存率の積み上げ。横は月、縦は残っている割合
var c=S.c=el('g',{},svg),X=S.X=function(m){return 30+6.6*m},Y=S.Y=function(v){return 190-150*v},p='',o='';
S.bA=[];for(i=0;i<48;i++){var g=el('g',{},c);el('rect',{x:X(i)+.4,width:5.8,y:Y(S.a[i]),height:150*S.a[i],'class':'fa'},g);
el('rect',{x:X(i)+.4,width:5.8,y:Y(S.a[i]+S.d[i]),height:150*S.d[i],'class':'fb'},g);S.bA.push(g)}
for(i=0;i<48;i++){var y=Y(Math.pow(.95,i)).toFixed(1);p+=(i?'V':'M'+X(0)+',')+y+'H'+X(i+1).toFixed(1)}
S.ds=el('path',{d:p,'class':'li',fill:'none','stroke-width':1.6},c);
el('path',{d:'M30,36V190H350','class':'li',fill:'none','stroke-width':1.5},c);
[12,24,36].forEach(function(m){tx(c,X(m)+3.3,207,m+'か月後','s')});tx(c,X(0)+3,207,'今','s');tx(c,30,26,'残っている会員の割合','s','start');
S.dt=el('g',{},c);tx(S.dt,350,58,'毎月5%の解約が続くなら','s','end');tx(S.dt,350,80,'20か月ぶん','b','end');
S.sum=el('g',{},c);S.sa=tx(S.sum,14,240,'','A b','start');S.sd=tx(S.sum,186,240,'','B b','start');S.st=tx(S.sum,14,276,'','h','start');S.sn=tx(S.sum,350,275,'','s','end');
S.end=el('g',{},c);tx(S.end,180,246,'平均継続 20か月ではなく 11か月','h');tx(S.end,180,276,'1人の売上は 6万円ではなく 24,000円','b');
// 場面3：状態の図と、残った会員の構成
var w=S.w=el('g',{},svg),box=function(p,x,y,s,k,n){el('rect',{x:x,y:y,width:92,height:38,rx:8,'class':'f'+k,'fill-opacity':.16},p);el('rect',{x:x,y:y,width:92,height:38,rx:8,fill:'none','class':'l'+k,'stroke-width':1.8},p);tx(p,x+46,y+24,s,n+' b')};
box(w,14,22,'アクティブ','a','A');box(w,14,122,'休眠','b','B');box(w,250,72,'解約','d','D');
S.w1=H.arrow(w,'i');S.w1.g.firstChild.setAttribute('stroke-width',2.5);S.w2=H.arrow(w,'i');S.w2.g.firstChild.setAttribute('stroke-width',2.5);
S.w1.set(44,62,44,120);S.w2.set(76,120,76,62);[S.w1,S.w2].forEach(function(a){a.g.lastChild.setAttribute('class','');a.g.lastChild.setAttribute('style','fill:var(--sub)')});
tx(w,38,96,'15%','s','end');tx(w,82,96,'20%','s','start');
S.w3=H.arrow(w,'d');S.w3.set(110,45,246,82);S.w3.g.firstChild.setAttribute('stroke-width',2.5);S.w4=H.arrow(w,'d');S.w4.set(110,139,246,102);S.w4.g.firstChild.setAttribute('stroke-width',7);
tx(w,190,50,'5%','D b');tx(w,190,146,'20%','D h');
tx(w,14,196,'残っている会員の内訳','b','start');S.wm=tx(w,346,196,'','b','end');
S.ra=el('rect',{x:14,y:206,height:26,'class':'fa'},w);S.rd=el('rect',{y:206,height:26,'class':'fb'},w);
tx(w,14,276,'その月の解約率','D b','start');S.wr=tx(w,346,278,'','D h','end');
// 場面4：将来の購入月数（1マス＝1か月の購入 3,000円）
var v=S.v=el('g',{},svg);
tx(v,14,28,'これから購入する月数の平均（1マス ＝ 売上3,000円）','s','start');
S.sq=function(p,y,n){var L=[];for(var i=0;i<n;i++)L.push(el('rect',{x:14+30*i,y:y,width:26,height:30,rx:4,'class':'fa'},p));return L};
tx(v,14,62,'アクティブ会員','A b','start');S.sq(v,72,8);tx(v,350,93,'24,000円','A b','end');
S.vb=tx(v,14,138,'休眠会員','B b','start');S.vc=tx(v,14,138,'休眠会員が復帰','B b','start');S.s2=S.sq(v,148,8);S.vv=tx(v,350,169,'','A b','end');
S.br=el('g',{},v);el('path',{d:'M134,186v8h116v-8','class':'li',fill:'none','stroke-width':2},S.br);tx(S.br,192,219,'＋12,000円','h');
S.cp=tx(v,180,262,'復帰率を10ポイント上げるクーポン','');S.cq=tx(v,180,284,'1人あたり 12,000円 × 10% ＝ 1,200円まで','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,V=function(x){return x.toFixed(1)},end=t>29.9;
op(S.q,1-s(t,5.3,5.7));S.mo.forEach(function(e,i){op(e,s(t,1+.07*i,1.2+.07*i))});op(S.q1,s(t,2.3,2.8));op(S.q2,s(t,2.9,3.4));op(S.q3,s(t,3.6,4.1));
// 積み上げ
op(S.c,H.io(t,5.8,6.3,15.2,15.6)+s(t,30,30.6));op(S.sum,end?0:1);op(S.end,s(t,30.6,31.2));
if(t<15.7||end){var u=end?130:t<9.4?6*Math.max(0,t-6.6)/2.8:6+42*(1-Math.pow(1-Math.min(1,(t-9.4)/3),1.5));
if(!end&&t>12.4)u=48+82*s(t,12.4,13.4);var n=Math.floor(u);
S.bA.forEach(function(e,i){op(e,Math.max(0,Math.min(1,u-i)))});op(S.dt,s(t,6.2,6.7));
var A=S.ca[n],D=S.cd[n];S.sa.textContent='アクティブ '+A.toFixed(1)+'か月';S.sd.textContent='＋ 休眠 '+D.toFixed(1)+'か月';S.st.textContent='合計 '+(A+D).toFixed(1)+'か月';
S.sn.textContent=n>=130?'ずっと先まで足した値':n?(n>1?n-1+'か月後':'今月')+'まで足した値':''}
// 構成比と解約率
op(S.w,H.io(t,15.7,16.2,22.6,23));
if(t>15.6&&t<23.1){var m=12*s(t,17.4,20.8),k=Math.floor(m),f=m-k,a=S.a[k]*(1-f)+S.a[k+1]*f,d=S.d[k]*(1-f)+S.d[k+1]*f,h=a/(a+d);if(k>=12)h=S.a[12]/(S.a[12]+S.d[12]);
S.ra.setAttribute('width',V(332*h));S.rd.setAttribute('x',V(14+332*h));S.rd.setAttribute('width',V(332*(1-h)));
k=Math.min(12,Math.round(m));h=S.a[k]/(S.a[k]+S.d[k]);S.wm.textContent=k?k+'か月後':'今月';S.wr.textContent=(5*h+20*(1-h)).toFixed(1)+'%'}
// 復帰の価値
op(S.v,H.io(t,23.1,23.6,29.6,30));var z=s(t,24.8,26.2)*4;S.s2.forEach(function(e,i){op(e,i<4?1:Math.max(.12,Math.min(1,z-(i-4))))});
S.vv.textContent=t<25.4?'12,000円':'24,000円';op(S.vv,1-s(t,24.4,24.7)+s(t,26.1,26.5));op(S.vb,1-s(t,24.4,24.6));op(S.vc,s(t,24.6,24.8));op(S.br,s(t,26.2,26.7));op(S.cp,s(t,27.2,27.7));op(S.cq,s(t,27.5,28))}});
/* aria: 約34秒のアニメーション。互角の2つのLPの勝ち越し数を1年分たどり、最後に同点だった日を100年分積み上げると、年の真ん中が低く、年初と年末が高いU字の山になる。10勝の差がつくと、その先は+10勝を中心に上下へ同じように広がり、同点へ戻す力は働かない。後半ずっと同点に戻らない年は約半分ある。 */
Teaser.start({day:232,bounds:[0,5.4,14.6,21.8,29.2,33.8],gate:5,
captions:[
'性能がまったく同じ<span class="A">A</span>と<span class="B">B</span>が、毎日1勝を争う。<span class="D">年の後半、一度も同点に戻らない</span>確率は？',
'100年分くり返し、<b>最後に同点だった日</b>を積む。年の真ん中は少なく、<b>年初と年末に集まる</b>。',
'10勝の差がついた後も、毎日は五分五分。<b>差を戻す力がない</b>ので、リードは長引きやすい。',
'「8か月もAがリード」だけでは証拠にならない。見るのは<b>差の大きさ</b>。偶然でも<b>±2√n</b>くらいまでは開く。',
'<span class="D">後半ずっと同じ側がリードする年は約半分</span>。互角の累計勝負では、長いリードのほうが普通。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,d;S.X=function(d){return 20+320*d/364};
// ±1を1日1回。偶数日だけ残す（同点は偶数日にしか起きない）
function walk(r,n,s){var a=[s];for(var d=1;d<=n;d++){s+=r()<.5?1:-1;if(d%2===0)a.push(s)}return a}
function last(a){for(var i=a.length-1;i>0;i--)if(!a[i])return 2*i;return 0}
var r=H.rng(189);S.Y=[];for(i=0;i<100;i++){var w=walk(r,364,0);S.Y.push({w:w,L:last(w)})}
S.path=function(o){if(!o.p){o.p='M20,0';o.w.forEach(function(v,i){o.p+='L'+S.X(2*i).toFixed(1)+','+(-2*v)});o.p+='V0'}return o.p};
var df=el('defs',{},svg);function clip(id,y,h){return el('rect',{x:20,y:y,width:0,height:h},el('clipPath',{id:id},df))}
S.cl=[clip('tzu232',-72,72),clip('tzd232',0,72)];S.c4=clip('tzf232',0,300);S.c3=clip('tzt232',0,300);
function duo(p){return[['a','tzu232'],['b','tzd232']].map(function(c){return el('path',{'class':'f'+c[0]+' l'+c[0],'fill-opacity':.28,'stroke-width':2,'vector-effect':'non-scaling-stroke','clip-path':'url(#'+c[1]+')'},p)})}
// 場面1・2：1年の道筋
var g=S.g=el('g',{},svg);S.w=el('g',{},g);S.p=duo(S.w);S.z=el('line',{x1:20,x2:340,'class':'li','stroke-width':1.5},g);
S.h=el('line',{x1:180,x2:180,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
var q=S.q=el('g',{},g);tx(q,24,64,'Aがリード','A b','start');tx(q,24,196,'Bがリード','B b','start');S.zt=tx(q,344,64,'縦軸：勝ち越し数','s','end');
el('rect',{x:181,y:76,width:159,height:98,'class':'fd','fill-opacity':.16},q);tx(q,260,108,'？','D h');
tx(q,20,222,'年初','s','start');tx(q,180,222,'年の真ん中','s');tx(q,340,222,'年末','s','end');S.op=['1%？','10%？','50%？'].map(function(s,i){return tx(q,80+100*i,268,s,'h')});
var c=S.c=el('g',{},svg);tx(c,20,166,'最後の同点が前半だった年','D b','start');S.n=tx(c,340,167,'','D h','end');
S.b=[];for(i=0;i<10;i++)for(j=0;j<3;j++)S.b.push(el('line',{x1:26.5+32*i+9.5*j,x2:26.5+32*i+9.5*j,y1:254,'class':i<5?'ld':'li','stroke-width':8,'stroke-linecap':'round','stroke-dasharray':'0 9.2'},c));
el('line',{x1:20,x2:340,y1:261,y2:261,'class':'li','stroke-width':1.5},c);tx(c,20,279,'年初','s','start');tx(c,180,279,'最後に同点だった日（1粒＝1年）','s');tx(c,340,279,'年末','s','end');
S.dot=el('circle',{r:6,'class':'fd'},c);
// 場面3：10勝差の先
var m=S.m=el('g',{},svg);S.M=function(d){return 20+1.5*d};var r3=H.rng(5452),a=walk(r3,70,0),p='M20,216';a.forEach(function(v,i){p+='L'+S.M(2*i)+','+(216-4*v)});
el('line',{x1:20,x2:340,y1:216,y2:216,'class':'li','stroke-width':1.5},m);tx(m,20,234,'同点','s','start');
S.fan=el('path',{'class':'fd','fill-opacity':.14},m);S.f=[];for(i=0;i<10;i++){var e='M125,176';walk(r3,140,10).forEach(function(v,k){e+='L'+S.M(70+2*k)+','+(216-4*v)});S.f.push(el('path',{d:e,'class':'li',fill:'none','stroke-width':1.5,'stroke-opacity':.75,'clip-path':'url(#tzt232)'},m))}
S.pa=el('path',{d:p,'class':'la',fill:'none','stroke-width':3,'clip-path':'url(#tzt232)'},m);
S.gu=el('path',{d:H.curve(function(x){return 216-40*Math.exp(-(x-125)/45)},125,336),'class':'li',fill:'none','stroke-width':3,'stroke-dasharray':'7 5'},m);S.gt=tx(m,336,204,'直感：同点へ戻る','b','end');
S.ce=el('line',{x1:125,y1:176,x2:340,y2:176,'class':'ld','stroke-width':3},m);S.ct=tx(m,20,60,'この先の平均は ＋10勝のまま','D b','start');S.ud=tx(m,20,82,'上も下も五分五分。帯は、各日の約95%が入る幅','s','start');
S.pt=el('circle',{cx:125,cy:176,r:6,'class':'fa'},m);S.pl=tx(m,122,204,'＋10勝','A b','end');
// 場面4：±2√n と比べる
var f=S.f4=el('g',{},svg),u=function(s){return H.curve(function(x){return 150-s*4*Math.sqrt((x-20)/320*364)},20,340,60)};
el('path',{d:u(1)+'L'+u(-1).slice(1).split('L').reverse().join('L')+'z',style:'fill:var(--mk)','fill-opacity':.55,'clip-path':'url(#tzf232)'},f);
el('line',{x1:20,x2:340,y1:150,y2:150,'class':'li','stroke-width':1.5},f);S.w4=walk(H.rng(123),364,0);S.p4=duo(el('g',{transform:'translate(0,150)'},f));p='M20,0';S.w4.forEach(function(v,i){p+='L'+S.X(2*i).toFixed(1)+','+(-2*v)});S.p4.forEach(function(e){e.setAttribute('d',p+'V0')});
S.l4=tx(f,20,28,'','A h','start');S.t4=[tx(f,340,64,'＋38勝','b','end'),tx(f,340,246,'−38勝','b','end')];tx(f,20,64,'偶然で開く幅 ±2√n（n＝日数）','b','start');
S.e4=tx(f,180,284,'364日で ＋18勝。±2√364≈±38勝 の内側','b');
// 場面5：最後の同点の分布（正確な値）
var k=S.k=el('g',{},svg),U=[1],B=[0,0,0,0,0,0,0,0,0,0];for(i=1;i<=182;i++)U.push(U[i-1]*(2*i-1)/(2*i));for(i=0;i<=182;i++)B[Math.max(0,Math.ceil(2*i/36.4-1e-9)-1)]+=100*U[i]*U[182-i];
S.B=B.map(function(v,i){return{h:7*v,e:el('rect',{x:22+32*i,width:28,'class':i<5?'fd':'',style:i<5?'':'fill:var(--line)'},k)}});
el('line',{x1:20,x2:340,y1:254,y2:254,'class':'li','stroke-width':1.5},k);tx(k,20,273,'年初','s','start');tx(k,180,273,'最後に同点になる日（年を10等分）','s');tx(k,340,273,'年末','s','end');
S.kt=[tx(k,36,99,'21%','D b'),tx(k,324,99,'21%','b'),tx(k,180,198,'中央は6〜7%','b')];
S.kh=[tx(k,20,34,'約50%','D h','start'),tx(k,20,56,'最後の同点が前半 ＝ 後半はずっとリード','D b','start')];
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)};
op(S.g,H.io(t,.1,.6,14.2,14.6));op(S.q,1-s(t,5.2,5.6));S.op.forEach(function(e,i){op(e,s(t,2.8+.4*i,3.2+.4*i))});
op(S.c,H.io(t,5.7,6.2,14.2,14.6));op(S.m,H.io(t,14.7,15.2,21.4,21.8));op(S.f4,H.io(t,21.9,22.4,28.8,29.2));op(S.k,s(t,29.3,29.8));
// 場面1・2
var m=s(t,5.4,6),z=125-45*m;S.w.setAttribute('transform','translate(0,'+V(z)+') scale(1,'+(1.6-.75*m).toFixed(3)+')');
S.z.setAttribute('y1',V(z));S.z.setAttribute('y2',V(z));S.h.setAttribute('y1',V(76-56*m));S.h.setAttribute('y2',V(208+(141-208)*m));
var y,day,fall=1,q=(t-9.9)/3.4;if(t<8.3){y=0;day=t<5.4?182*s(t,.6,3):182+182*s(t,6,7.4);fall=(t-7.5)/.7}else if(t<9.9){y=1;day=364*s(t,8.3,9.2);fall=(t-9.25)/.55}else{y=Math.min(99,2+Math.floor(98*Math.pow(Math.max(0,Math.min(1,q)),1.7)));day=364}
var o=S.Y[y],n=y+(fall>=1?1:0),a=[0,0,0,0,0,0,0,0,0,0],h=0,i,bin=function(L){return Math.max(0,Math.ceil(L/36.4-1e-9)-1)};if(t<14.7){if(S.on!==y){S.on=y;S.p.forEach(function(e){e.setAttribute('d',S.path(o))})}}
S.cl.forEach(function(e){e.setAttribute('width',V(320*day/364))});
for(i=0;i<n;i++){a[bin(S.Y[i].L)]++;if(S.Y[i].L<=182)h++}
S.b.forEach(function(e,i){var k=Math.floor((a[Math.floor(i/3)]-i%3+2)/3);op(e,k>0?1:0);e.setAttribute('y2',V(253.9-9.2*Math.max(0,k-1)))});
var f=Math.max(0,Math.min(1,fall)),sx=S.X(o.L),bx=26.5+32*bin(o.L);f=f*f;S.dot.setAttribute('cx',V(sx+(bx-sx)*f));S.dot.setAttribute('cy',V(z+(254-z)*f));S.dot.setAttribute('r',V(6-2*f));op(S.dot,fall>=1?0:day>=364?1:0);
S.n.textContent=n?h+' / '+n+'年':'';
// 場面3
S.c3.setAttribute('width',V(105*s(t,15,16.2)+215*s(t,18,20)+.01));op(S.pt,s(t,16,16.3));op(S.pl,s(t,16,16.3));
op(S.gu,s(t,16.4,16.8)*(1-s(t,17.6,18)));op(S.gt,s(t,16.4,16.8)*(1-s(t,17.6,18)));
var e=210*s(t,18,20)+.01,up=H.curve(function(x){return 176-8*Math.sqrt((x-125)/1.5)},125,125+e,30),dn=H.curve(function(x){return 176+8*Math.sqrt((x-125)/1.5)},125,125+e,30);S.fan.setAttribute('d',up+'L'+dn.slice(1).split('L').reverse().join('L')+'z');
S.ce.setAttribute('x2',V(125+e));op(S.ce,s(t,17.9,18.1));op(S.ct,s(t,18.4,18.9));op(S.ud,s(t,18.4,18.9));
// 場面4
if(t>=21.8&&t<29.2){var d=364*s(t,22.6,26.4),j=Math.floor(d/2),c=0;S.c4.setAttribute('width',320);S.cl.forEach(function(e){e.setAttribute('width',V(320*d/364))});for(i=j;i>0&&S.w4[i]>0;i--)c+=2;
S.l4.textContent=c>2?'Aが'+c+'日連続リード中':''}op(S.e4,s(t,26.8,27.3));S.t4.forEach(function(e){op(e,s(t,22.4,22.9))});
// 場面5
S.B.forEach(function(b,i){var k=b.h*s(t,29.7+.06*i,30.5+.06*i);b.e.setAttribute('y',V(254-k));b.e.setAttribute('height',V(k))});S.kt.forEach(function(e){op(e,s(t,31,31.4))});S.kh.forEach(function(e){op(e,s(t,31.3,31.8))});
}});
/* aria: 約34秒のアニメーション。効果のない施策を、累計が+10万円になったら成功として終える。撤退ラインを-10万円から-1000万円へ遠ざけると成功率は50%から99%へ上がるが、つり合いの支点である平均は0円のまま動かない。まだ続いている分が毎日左右へ半分ずつ分かれるだけだから。 */
Teaser.start({day:233,bounds:[0,5.4,14.4,22.2,29.4,34],gate:5,
captions:[
'効果ゼロの施策。毎日 ±10万円が半々。<span class="A">＋10万円で終了</span>、<span class="D">−1000万円で撤退</span>と決めたら、平均では得？',
'<span class="D">撤退ライン</span>を遠ざけると<span class="A">成功率</span>は上がる。でも、まれな負けが大きくなり、<span class="B">平均は0円</span>のまま。',
'続いている分は、毎日<span style="white-space:nowrap">半分ずつ</span>左右へ分かれる。<b>止めた分は動かない</b>。だから<span class="B">平均</span>も動かない。',
'<span class="D">−1000万円で撤退</span>の規則で100本。平均して<span class="A">99本が小さな成功</span>、<span class="D">1本で大きく失う</span>。「勝率99%」の中身。',
'公平な勝負では、止め方で<b>勝ち負けの配分</b>は変わるが、<span class="B">平均は0円のまま</span>。勝率と一緒に負けの大きさも聞く。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,r=H.rng(4813);
// 場面1：+10万円に着くたびに終了
var q=S.q=el('g',{},svg);S.dy=24;
[[78,'la'],[102,'li'],[232,'ld']].forEach(function(v){el('line',{x1:20,x2:340,y1:v[0],y2:v[0],'class':v[1],'stroke-width':v[1]==='li'?1.5:2.5,'stroke-dasharray':v[1]==='li'?'none':'7 5'},q)});
tx(q,20,64,'＋10万円で終了：成功と報告','A b','start');tx(q,20,253,'−1000万円で撤退（実際はずっと下）','D b','start');tx(q,344,118,'0円','s','end');
S.at=[];var x=20,D=0;for(i=0;i<5;i++){var s=0,d='M'+x+',102',n=0;while(s<1){s+=r()<.5?1:-1;n++;x+=6.1;d+='L'+x.toFixed(1)+','+(102-24*s)}var e=el('path',{d:d,'class':'li',fill:'none','stroke-width':2.5,'stroke-linejoin':'round',pathLength:1,'stroke-dasharray':'1 1'},q);S.at.push({a:D,b:D+n,e:e,c:el('circle',{cx:x.toFixed(1),cy:78,r:6,'class':'fa'},q)});D+=n;x+=10}S.D=D;
S.qt=tx(q,180,286,'得？　損？　それとも0円？','h');
// 場面2・5：つり合い
var g=S.g=el('g',{},svg);S.L=el('g',{},g);S.bm=el('line',{x2:346,y1:196,y2:196,style:'stroke:var(--ink)','stroke-width':4,'stroke-linecap':'round'},S.L);
S.bx=[el('rect',{width:28,'class':'fd'},S.L),el('rect',{width:28,'class':'fa'},S.L)];S.bt=[tx(S.L,0,0,'','D b'),tx(S.L,0,0,'','A b')];
el('path',{d:'M300,199l-12,20h24z','class':'fb'},g);S.o0=tx(g,280,216,'0円 ＝ 平均','B b','end');
S.t2=el('g',{},g);tx(S.t2,20,30,'成功率','A b','start');S.pr=tx(S.t2,76,32,'','A h','start');S.al=tx(S.t2,20,58,'','D b','start');S.sc=tx(S.t2,20,238,'横軸を縮めて表示','s','start');
S.eq=[tx(S.t2,20,264,'','A b','start'),tx(S.t2,20,286,'','D b','start')];tx(S.t2,342,276,'差し引き 0円','B b','end');
S.t5=el('g',{},g);tx(S.t5,20,34,'成功率は90%。でも平均は0円','h','start');tx(S.t5,180,254,'90万円 × 10% ＝ 10万円 × 90%','b');tx(S.t5,180,280,'累計の動く範囲に、上限と下限がある場合','s');
// 場面3：1日ごとの確率（−90万円と+10万円で止める）
var c=S.c=el('g',{},svg);S.P=[[0,0,0,0,0,0,0,0,0,1,0]];for(i=1;i<=121;i++){var a=S.P[i-1],b=a.map(function(){return 0});b[0]=a[0];b[10]=a[10];for(var j=1;j<10;j++){b[j-1]+=a[j]/2;b[j+1]+=a[j]/2}S.P.push(b)}
S.pw=el('path',{style:'fill:var(--sub)','fill-opacity':.6},c);S.ps=[el('path',{'class':'fd'},c),el('path',{'class':'fa'},c)];
el('line',{x1:14,x2:346,y1:206,y2:206,'class':'li','stroke-width':1.5},c);el('path',{d:'M300,209l-12,20h24z','class':'fb'},c);tx(c,280,227,'平均 0円','B h','end');
S.dn=tx(c,20,34,'','h','start');tx(c,346,34,'＋10万円で終了','A b','end');S.pa=tx(c,346,60,'','A h','end');tx(c,20,150,'−90万円で撤退','D b','start');S.pd=tx(c,20,176,'','D h','start');
tx(c,180,266,'灰色：まだ続いている分。高さ＝確率','s');
// 場面4：100本の累計
var f=S.f=el('g',{},svg);S.X=function(k){return 24+3.1*k};S.Y=function(v){return 158-.13*v};
el('line',{x1:20,x2:340,y1:158,y2:158,'class':'li','stroke-width':1.5},f);tx(f,20,176,'0円','s','start');
S.up=[el('path',{'class':'la',fill:'none','stroke-width':3.5},f),el('path',{'class':'la',fill:'none','stroke-width':3.5},f)];S.dw=el('line',{x1:S.X(68),x2:S.X(68),y1:S.Y(670),'class':'ld','stroke-width':4},f);
S.k=tx(f,20,32,'','h','start');S.ka=tx(f,214,64,'1本ごとに ＋10万円','A b','end');S.kd=tx(f,244,122,'−1000万円','D b','start');
S.d1=el('line',{x1:26,y1:240,y2:240,'class':'la','stroke-width':12},f);S.d2=el('line',{x1:S.X(68)-.4,y1:240,y2:240,'class':'la','stroke-width':12},f);S.d3=el('line',{x1:S.X(68)-1.6,x2:S.X(68)+1.6,y1:228,y2:252,'class':'ld','stroke-width':4},f);S.d3.setAttribute('x1',S.X(68));S.d3.setAttribute('x2',S.X(68));
S.ks=tx(f,20,274,'','A b','start');S.kf=tx(f,340,274,'','D b','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},i;
op(S.q,H.io(t,.1,.5,5.2,5.6));var n1=S.D*Math.max(0,Math.min(1,(t-.6)/3));S.at.forEach(function(o){var k=Math.max(0,Math.min(1,(n1-o.a)/(o.b-o.a)));o.e.setAttribute('stroke-dashoffset',(1-k).toFixed(4));op(o.e,k>0?1:0);op(o.c,k>=1?1:0)});op(S.qt,s(t,3.8,4.3));
// つり合い
var end=t>=29.4;op(S.g,end?s(t,29.5,30):H.io(t,5.7,6.2,14,14.4));op(S.t2,end?0:1);op(S.t5,end?s(t,31.4,32):0);
var u=Math.max(0,Math.min(8,(t-7)/2.7*8)),fl=Math.min(7,Math.floor(u)),a=end?90:10*(1+fl+s(u-fl,.15,.85));if(!end&&t>10.7)a=90*Math.pow(1000/90,s(t,10.7,12.4));
var k=270/Math.max(90,a),p=a/(a+10),x=[300-k*a,300+10*k],h=[112*(1-p),112*p];
S.bm.setAttribute('x1',V(x[0]-14));S.bx.forEach(function(e,i){e.setAttribute('x',V(x[i]-14));e.setAttribute('y',V(194-h[i]));e.setAttribute('height',V(h[i]))});
S.bt.forEach(function(e,i){e.setAttribute('x',V(i?Math.min(316,x[1]):Math.max(48,x[0])));e.setAttribute('y',V(186-h[i]));var A=Math.round(a/10)*10;e.textContent=i?'＋10万円':'−'+A+'万円'});
var A=Math.round(a/10)*10,P=A/(A+10),F=function(v){v*=100;return v<1?v.toFixed(2):v.toFixed(Math.abs(v-Math.round(v))<.001?0:1)};
S.pr.textContent=F(P)+'%';S.al.textContent='撤退ライン −'+A+'万円';S.eq[0].textContent='得：10万円 × '+F(P)+'% ＝ '+V(10*P)+'万円';S.eq[1].textContent='損：'+A+'万円 × '+F(1-P)+'% ＝ '+V(10*P)+'万円';op(S.sc,s(a,92,200));
var w=end?t-30:9,th=end?(w<0?3:3*Math.cos(5*w)*Math.pow(Math.max(0,1-w/2),2)):0;S.L.setAttribute('transform','rotate('+(w>=2?0:th).toFixed(3)+' 300 197)');
// 場面3
op(S.c,H.io(t,14.5,15,21.8,22.2));if(t>14.3&&t<22.3){var n=t<18.6?Math.max(0,(t-15.5)/3.1*4):4+116*Math.pow(Math.min(1,(t-18.6)/2.4),1.6),N=Math.floor(n),f=s(n-N,.1,.9),q=S.P[N],d='';
function bx(x,y,h){return h<.15?'':'M'+V(x-12)+','+V(206-y)+'v'+V(-h)+'h24v'+V(h)+'z'}
for(i=1;i<10;i++){var m=112*q[i]/2,X=300+30*(i-9),o2=i+2<10?112*q[i+2]/2:0,bs=i+1===10?112*q[10]:0,bl=i-1===0?112*q[0]:(i-2>0?0:0);d+=bx(X-30*f,bl*f,m)+bx(X+30*f,m+((bs||o2)-m)*f,m)}
S.pw.setAttribute('d',d||'M0,0');S.ps[0].setAttribute('d',bx(30,0,112*q[0])||'M0,0');S.ps[1].setAttribute('d',bx(330,0,112*q[10])||'M0,0');
S.dn.textContent=(n<4?Math.round(n):2*Math.round(n/2))+'日目';S.pa.textContent=Math.round(100*q[10])+'%';S.pd.textContent=Math.round(100*q[0])+'%'}
// 場面4
op(S.f,H.io(t,22.3,22.8,29,29.4));var c=100*Math.max(0,Math.min(1,(t-23)/4)),c1=Math.min(67,c),c2=Math.max(0,c-68),X=S.X,Y=S.Y;if(t>25.6)c=Math.max(68,68+32*s(t,26.2,27.4)),c1=67,c2=c-68;else{c=68*s(t,22.9,25.4);c1=Math.min(67,c);c2=0}
var z=s(t,25.5,26);S.up[0].setAttribute('d','M'+X(0)+','+Y(0)+'L'+V(X(c1))+','+V(Y(10*c1))+(c1>=67?'H'+X(68):''));S.up[1].setAttribute('d','M'+X(68)+','+V(Y(-330))+'L'+V(X(68+c2))+','+V(Y(-330+10*c2)));op(S.up[1],c2>0?1:0);
S.dw.setAttribute('y2',V(Y(670-1000*z)));op(S.dw,z>0?1:0);op(S.kd,s(t,25.8,26.2));op(S.ka,s(t,23.6,24)*(1-s(t,25.2,25.5)));
S.d1.setAttribute('x2',V(X(c1)-1+.1));S.d2.setAttribute('x2',V(X(68+c2)));op(S.d2,c2>0?1:0);op(S.d3,z>0?1:0);
var suc=Math.floor(c1+.001)+Math.floor(c2+.001),tot=10*suc-1000*(z>.5?1:0);S.k.textContent='累計 '+(tot<0?'−'+-tot:'＋'+tot)+'万円'+(t>27.4?'（ほぼ0円）':'');S.ks.textContent='成功 '+suc+'本';S.kf.textContent='失敗 '+(z>.5?1:0)+'本';
}});
/* aria: 約33秒のアニメーション。効果ゼロの累積の差が線に触れたあと、その先を上下逆にした道も同じ確率で起きる。100本の道では、触れた10本のうち5本が線の上、5本が下で終わる。見る回数を1回から毎秒まで増やしても、触れる確率は5%から10%へ近づいて頭打ちになる。 */
Teaser.start({day:234,bounds:[0,5.4,13.6,21,28.6,33],gate:5,
captions:[
'効果ゼロのA/Bテスト。累積の差が<span class="B">この線</span>より上で<b>終わる</b>確率は5%。では途中で1度でも<b>触れる</b>確率は？',
'線に触れたら、その先は上も下も五分五分。触れた後を<span class="A">上下逆にした道</span>も、<span class="D">元の道</span>と同じ確率で起きる。',
'線に触れた道は、<span class="D">上で終わる道</span>と<span class="A">下で終わる道</span>に半々で分かれる。上が5%なら、下も5%。',
'14日間のテストで、見る回数だけを増やす。触れる確率は上がるが、毎秒見ても<span class="D">10%</span>で<b>頭打ち</b>。',
'休まず見れば、触れる確率は最後に超えている確率の<b>ちょうど2倍</b>。折り返した道と対になるから。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,c=S.c=1.644854;
var ln=function(p,a,b,d,e,k,w,da){var l=el('line',{x1:a,y1:b,x2:d,y2:e,'class':k,'stroke-width':w||1.5},p);if(da)l.setAttribute('stroke-dasharray',da);return l};
var nr=function(r){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())};
// 正規乱数を足した道。線をまたぐところに、ちょうど線の上の点を入れる
var walk=function(r,n){var P=[[0,0]],w=0,h=0;for(var k=1;k<=n;k++){var v=w+nr(r)/Math.sqrt(n);if(!h&&v>=c){P.push([(k-1+(c-w)/(v-w))/n,c]);h=P.length-1}w=v;P.push([k/n,w])}return{P:P,h:h,w:w}};
// 場面1・2・5：1本の道と、その折り返し
var g=S.g=el('g',{},svg),X=S.X=function(t){return 26+t*250},Y=S.Y=function(v){return 198-62*v};S.w=walk(H.rng(1978),90);
ln(g,26,Y(0),276,Y(0),'li',1.2);ln(g,276,34,276,232,'li',1.2);tx(g,26,250,'開始','s','start');tx(g,276,250,'最終日','s');tx(g,20,Y(0)+4,'0','s','end');
S.ln=ln(g,26,Y(c),346,Y(c),'lb',2.5);S.lt=tx(g,28,Y(c)-8,'1.645','B b','start');
S.yl=tx(g,14,22,'累積の差 ÷ 最終日の標準偏差','s','start');
S.p0=el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':2.5,'stroke-linejoin':'round'},g);
S.p1=el('path',{fill:'none','class':'ld','stroke-width':3,'stroke-linejoin':'round'},g);
S.p2=el('path',{fill:'none','class':'la','stroke-width':3,'stroke-linejoin':'round'},g);
S.hit=el('circle',{cx:X(S.w.P[S.w.h][0]),cy:Y(c),r:7,'class':'fb'},g);
S.dot=el('circle',{r:5.5,style:'fill:var(--ink)'},g);
S.q=el('g',{},g);tx(S.q,314,56,'上で終わる','s');tx(S.q,314,80,'5%','h');tx(S.q,180,284,'触れる確率も5%？　ずっと大きい？','b');
S.e1=el('g',{},g);tx(S.e1,316,Y(S.w.w)-4,'元の道','D b');
S.e2=el('g',{},g);tx(S.e2,316,Y(2*c-S.w.w)+5,'上下逆','A b');
S.same=tx(g,180,284,'どちらの道も、起きる確率は同じ','b');
S.f=el('g',{},g);tx(S.f,316,64,'5%','D h');tx(S.f,316,150,'5%','A h');
S.f2=el('g',{},g);var o=el('text',{x:180,y:284,'class':'h','text-anchor':'middle'},S.f2);el('tspan',{},o,'触れる10% ＝ ');el('tspan',{style:'fill:var(--warm)'},o,'5%');el('tspan',{},o,' ＋ ');el('tspan',{style:'fill:var(--accent)'},o,'5%');
// 場面3：100本の道
g=S.m=el('g',{},svg);var U=S.U=function(v){return 152-44*v},id='tz234c';S.clip=el('rect',{x:0,y:0,width:26,height:300},el('clipPath',{id:id},el('defs',{},svg)));
var r=H.rng(3327),D=['','',''],dots=[];S.n=[0,0];S.hits=[];
var dd=function(P,a){var d='';for(var i=a;i<P.length;i++)d+=(i>a?'L':'M')+X(P[i][0]).toFixed(1)+','+U(P[i][1]).toFixed(1);return d};
for(var i=0;i<100;i++){var w=walk(r,60),k=w.w>=c?1:2;D[0]+=dd(w.P,0);if(w.h){D[k]+=dd(w.P,w.h);S.n[k-1]++;S.hits.push([w.P[w.h][0],k])}}
var b=el('g',{'clip-path':'url(#'+id+')'},g);
el('path',{d:D[0],fill:'none','class':'li','stroke-width':1,'stroke-opacity':.2},b);
el('path',{d:D[1],fill:'none','class':'ld','stroke-width':2.4,'stroke-linejoin':'round'},b);el('path',{d:D[2],fill:'none','class':'la','stroke-width':2.4,'stroke-linejoin':'round'},b);
ln(g,26,U(c),346,U(c),'lb',2.5);
S.hc=S.hits.map(function(q){return el('circle',{cx:X(q[0]),cy:U(c),r:4.5,'class':'fb'},g)});
tx(g,14,22,'効果ゼロの道、100本の例','s','start');
S.m1=el('g',{},g);tx(S.m1,316,U(c)-22,S.n[0]+'本','D h');tx(S.m1,316,U(c)+36,S.n[1]+'本','A h');
S.mt=tx(g,180,284,'','h');
// 場面4：見る回数と確率（小さい回数は数値積分、1000回以上は極限からの補正式）
g=S.z=el('g',{},svg);
S.T=[[1,.05],[2,.05375],[3,.05769],[5,.06334],[7,.0671],[10,.07097],[14,.0744],[20,.07774],[30,.08117],[50,.08487],[100,.08891],[200,.09196],[500,.0948],[1000,.09628]];
var Phi=function(x){var s=x,q=x;for(var i=1;i<60;i++){q*=x*x/(2*i+1);s+=q}return .5+s*Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)};
[2e3,5e3,1e4,3e4,1e5,1209600].forEach(function(n){S.T.push([n,2*(1-Phi(c+.5826/Math.sqrt(n)))])});
S.T=S.T.map(function(a){return[Math.log(a[0])/Math.LN10,a[1]]});S.L=S.T[S.T.length-1][0];
S.pr=function(l){for(var i=1;i<S.T.length-1&&S.T[i][0]<l;i++);var a=S.T[i-1],b=S.T[i];return a[1]+(b[1]-a[1])*(l-a[0])/(b[0]-a[0])};
var x4=S.x4=function(l){return 52+l*46},y4=S.y4=function(p){return 250-1750*p};
ln(g,52,250,346,250,'li');[0,.05,.1].forEach(function(p){tx(g,44,y4(p)+4,p*100+'%','s','end');if(p)ln(g,52,y4(p),346,y4(p),p>.06?'ld':'li',p>.06?2.5:1,p>.06?'7 5':'3 4')});
[[1,'1回'],[14,'毎日'],[336,'毎時'],[1209600,'毎秒']].forEach(function(a){var l=Math.log(a[0])/Math.LN10;ln(g,x4(l),246,x4(l),254,'li');tx(g,x4(l),271,a[1],'b')});
tx(g,199,290,'見る回数（14日間、対数目盛）','s');
S.cap=tx(g,199,y4(.1)-12,'2 × 5% ＝ 10%','D b');
S.c4=el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':3.5,'stroke-linejoin':'round'},g);S.d4=el('circle',{r:8,style:'fill:var(--ink)'},g);
S.t4=tx(g,199,38,'','h');
return S},
render:function(S,t,H){var s=H.seg;
var A=function(e,o){var c=e._c||(e._c={});for(var k in o){var v=typeof o[k]=='number'?o[k].toFixed(k=='opacity'?3:1):o[k];if(c[k]!==v){c[k]=v;if(k=='txt')e.textContent=v;else e.setAttribute(k,v)}}},op=function(e,v){A(e,{opacity:v})};
var P=S.w.P,h=S.w.h,X=S.X,Y=S.Y,c=S.c,f=s(t,28.7,29.2);
op(S.g,1-s(t,13.6,14)+f);op(S.m,s(t,14,14.5)*(1-s(t,21,21.4)));op(S.z,s(t,21.4,21.9)*(1-s(t,28.4,28.8)));
// 1本の道：場面1は線に触れる手前で止まる
if(t<14.2||t>28.6){
var at=function(T){for(var i=1;i<P.length-1&&P[i][0]<T;i++);var a=P[i-1],b=P[i],u=Math.max(0,Math.min(1,(T-a[0])/(b[0]-a[0])));return[i,T,a[1]+(b[1]-a[1])*u]};
var dd=function(a,T,m){var e=at(T),d='';for(var i=a;i<=e[0];i++){var q=i<e[0]?P[i]:[T,e[2]],v=m==null?q[1]:c+m*(q[1]-c);d+=(i>a?'L':'M')+X(q[0]).toFixed(1)+','+Y(v).toFixed(1)}return d};
var th=P[h][0],T=t>28?1:(th-.075)*Math.min(1,Math.max(0,(t-.4)/3))+.075*s(t,5.8,6.5)+(1-th)*Math.max(0,Math.min(1,(t-6.9)/1.5)),e=at(T);
A(S.p0,{d:dd(0,Math.min(T,th))});A(S.p1,{d:T>th?dd(h,T):'M0,-9'});
var m=1-2*s(t,9,10.8);A(S.p2,{d:dd(h,1,m)});op(S.p2,s(t,8.8,9));
A(S.dot,{cx:X(T),cy:Y(e[2])});op(S.dot,1-s(t,8.4,8.8));op(S.hit,s(t,6.4,6.7));
op(S.yl,1);op(S.q,s(t,2.2,2.9)*(1-s(t,5.4,5.8)));op(S.e1,s(t,8.3,8.8)*(1-s(t,14,14.2)));op(S.e2,s(t,10.7,11.2)*(1-s(t,14,14.2)));op(S.same,s(t,11.4,12)*(1-s(t,14,14.2)));
op(S.f,s(t,29.8,30.4));op(S.f2,s(t,30.4,31.1))}
// 100本
if(t>13.6&&t<21.5){var u=Math.max(0,Math.min(1,(t-14.6)/3.8)),n=0;A(S.clip,{width:26+250*u+(u==1?6:0)});
S.hits.forEach(function(q,i){var on=q[0]<=u;if(on)n++;op(S.hc[i],on?1:0)});
var fin=s(t,18.6,19.2);A(S.mt,{txt:'線に触れた道 '+n+'本'+(t>18.6?' ＝ '+S.n[0]+' ＋ '+S.n[1]:'')});op(S.m1,fin)}
// 見る回数
if(t>21&&t<29){var l=S.L*s(t,22.2,26.6),d='';S.T.forEach(function(a){if(a[0]<l)d+=(d?'L':'M')+S.x4(a[0]).toFixed(1)+','+S.y4(a[1]).toFixed(1)});
var p=S.pr(l);d+=(d?'L':'M')+S.x4(l).toFixed(1)+','+S.y4(p).toFixed(1);A(S.c4,{d:d});A(S.d4,{cx:S.x4(l),cy:S.y4(p)});
A(S.t4,{txt:'1度でも触れる確率 '+(p*100).toFixed(1)+'%'});op(S.cap,s(t,26.6,27.2))}}});
/* aria: 約33秒のアニメーション。10組の売上の差の棒が、値そのまま、勝ち負けだけ、小さい順の順位へと形を変え、両側p値は14%、34%、2.7%になる。コイン10枚の順位の合計の分布では、負け側が6以下になるのは1024通りのうち14通り。最大の差を18万円から900万円へ伸ばすと t検定のp値だけが1.6%から32%へ動く。 */
Teaser.start({day:235,bounds:[0,5.4,14.4,21.8,29,33.4],gate:5,
captions:[
'くじで片方に新しい接客を試した10組。<span class="A">7勝</span><span class="B">3敗</span>の同じデータで、3つの検定のp値がばらばら。なぜ？',
'値のままなら90万円の1組が支配する。勝ち負けだけなら7対3。<span class="D">順位</span>なら「負けはどれも小さい」も残る。',
'効果がなければ、勝ち負けは公平なコイン。負けの順位の合計が<span class="D">6以下</span>になるのは、1024通り中14通りだけ。',
'いちばん大きな差だけを18万円から900万円へ伸ばす。t検定は「有意」が消え、<span class="D">順位の検定</span>は動かない。',
'違いは、データから何を捨てたか。<span class="D">順位</span>は大小の順を残し、外れ値の影響を抑える。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,D=S.D=[-1,-2,-3,5,6,8,9,12,15,90],i;
var ln=function(p,a,b,c,d,k,w,da){var l=el('line',{x1:a,y1:b,x2:c,y2:d,'class':k,'stroke-width':w||1.5},p);if(da)l.setAttribute('stroke-dasharray',da);return l};
// t検定の両側p値（自由度9の閉じた式）
S.tp=function(x){var a=D.slice(0,9).concat(x),m=0,v=0;a.forEach(function(d){m+=d/10});a.forEach(function(d){v+=(d-m)*(d-m)/9});
 var th=Math.atan(m/Math.sqrt(v/10)/3),c=Math.cos(th),c2=c*c;return 1-2/Math.PI*(th+Math.sin(th)*c*(1+c2*2/3+c2*c2*8/15+c2*c2*c2*16/35))};
S.P=function(p){var v=p*100;return v<9.95?v.toFixed(1)+'%':v.toFixed(0)+'%'};
S.p=[S.tp(90),352/1024,28/1024];
// 場面1・2・4：10本の棒
var g=S.g=el('g',{},svg),X=S.x=function(i){return 34+i*32.4};S.b=[];S.n=[];
D.forEach(function(d,i){var w=d>0;S.b.push(el('rect',{x:X(i)-11,width:22,rx:2,'class':w?'fa':'fb'},g));
 S.n.push([(w?'+':'−')+Math.abs(d),w?'勝':'負',''+(i+1)].map(function(s){return tx(g,X(i),0,s,(w?'A':'B')+' b')}))});
S.base=ln(g,14,0,346,0,'li');
S.unit=tx(g,14,24,'売上の差（万円）','s','start');
S.q=el('g',{},g);[['14%',66],['34%',180],['2.7%',294]].forEach(function(r){el('rect',{x:r[1]-48,y:216,width:96,height:38,rx:19,style:'fill:var(--line)','fill-opacity':.5},S.q);tx(S.q,r[1],242,r[0],'h')});
tx(S.q,180,280,'3つの検定の両側p値','s');
S.st=[['t検定','値をそのまま使う'],['符号検定','勝ち負けだけを使う'],['符号順位検定','±を外し、小さい順につけた順位']].map(function(r,i){var o=el('g',{},g),k=i>1?'D ':'';
 tx(o,14,28,r[0],k+'h','start');tx(o,14,49,r[1],'s','start');tx(o,180,286,'両側p値 '+S.P(S.p[i]),k+'h');return o});
S.sum=el('g',{},g);tx(S.sum,X(1),252,'負け 1+2+3 ＝ 6','B b');tx(S.sum,X(6.3),216,'勝ち 4+5+…+10 ＝ 49','A b');
// 場面4の数値
S.t4=el('g',{},g);el('rect',{x:20,y:206,width:152,height:82,rx:12,style:'fill:var(--line)','fill-opacity':.4},S.t4);el('rect',{x:188,y:206,width:152,height:82,rx:12,style:'fill:var(--line)','fill-opacity':.4},S.t4);
tx(S.t4,96,228,'t検定のp値','b');tx(S.t4,264,228,'符号順位検定のp値','D b');
S.v4=tx(S.t4,96,255,'','h');tx(S.t4,264,255,S.P(S.p[2]),'D h');S.s4=[tx(S.t4,96,277,'5%未満：有意','b'),tx(S.t4,96,277,'5%を超えた','s')];tx(S.t4,264,277,'5%未満：有意','D b');
S.big=tx(g,346,0,'','A h','end');
// 場面3：コインを1枚ずつ足して、順位の合計の分布を作る
g=S.w=el('g',{},svg);S.pk=[[1]];for(i=1;i<=10;i++){var a=S.pk[i-1],b=[];for(var k=0;k<=55;k++)b[k]=((a[k]||0)+(a[k-i]||0))/2;S.pk.push(b)}
var x3=S.x3=function(k){return 26+k*5.6};S.y3=222;S.h=[];for(k=0;k<=55;k++)S.h.push(el('rect',{x:x3(k)-2.3,width:4.6,style:'fill:var(--sub)','fill-opacity':.45},g));
ln(g,20,S.y3,340,S.y3,'li');[0,6,27.5,49,55].forEach(function(v){ln(g,x3(v),S.y3,x3(v),S.y3+5,'li');tx(g,x3(v),S.y3+20,v,v==6||v==49?'D b':'s')});
S.c3=[];for(i=1;i<=10;i++){var o=el('g',{},g),cx=34+(i-1)*32.4;el('circle',{cx:cx,cy:52,r:13,style:'fill:var(--line)'},o);tx(o,cx,57,i,'b');S.c3.push(o)}
tx(g,14,26,'負けたら、その組の順位が点になる','b','start');
tx(g,180,S.y3+36,'負けの順位の合計','s');
S.k3=[tx(g,x3(3),196,'14通り','D b'),tx(g,x3(52),196,'14通り','D b')];
S.r3=tx(g,180,288,'両側p値 28/1024 ＝ '+S.P(S.p[2]),'D h');
// 場面5：3つ並べる
g=S.z=el('g',{},svg);S.z3=[];
[['値のまま',function(d){return d*1.35}],['勝ち負け',function(d){return d>0?50:-50}],['順位',function(d,i){return (i+1)*12.2*(d>0?1:-1)}]].forEach(function(r,j){var o=el('g',{},g),x0=20+j*114,y0=172;S.z3.push(o);
 D.forEach(function(d,i){var h=r[1](d,i);el('rect',{x:x0+i*9.4,width:7.4,y:h>0?y0-h:y0,height:Math.abs(h),'class':d>0?'fa':'fb'},o)});ln(o,x0-3,y0,x0+95,y0,'li');
 tx(o,x0+46,30,r[0],(j>1?'D ':'')+'b');tx(o,x0+46,250,['t検定','符号検定','符号順位検定'][j],j>1?'D b':'s');tx(o,x0+46,280,S.P(S.p[j]),(j>1?'D ':'')+'h')});
return S},
render:function(S,t,H){var s=H.seg;
var A=function(e,o){var c=e._c||(e._c={});for(var k in o){var v=typeof o[k]=='number'?o[k].toFixed(k=='opacity'?3:1):o[k];if(c[k]!==v){c[k]=v;if(k=='txt')e.textContent=v;else e.setAttribute(k,v)}}},op=function(e,v){A(e,{opacity:v})};
var f=s(t,21.9,22.4);op(S.g,1-s(t,14.4,14.8)+f-s(t,28.9,29.3));op(S.w,s(t,14.9,15.4)*(1-s(t,21.6,22)));
// 棒：値 → 勝ち負け → 順位。場面4では値に戻し、最大の差 x を伸ばす
if(t<15||(t>21.5&&t<29.5)){
var four=t>18,a=four?0:s(t,8.1,9),b=four?0:s(t,10.8,11.8),lx=s(t,23.3,27),x=four?18*Math.pow(50,lx):90,mx=Math.max(x,18),y0=four?164:172,gr=four?1:s(t,.3,1.6);
A(S.base,{y1:y0,y2:y0});
S.D.forEach(function(d,i){var w=d>0,v=Math.abs(i==9?x:d),h=(four?v/mx*116:v*1.35)*gr;h+=(52-h)*a;h+=((i+1)*12-h)*b;
 A(S.b[i],{y:w?y0-h:y0,height:Math.max(h,.8)});var y=w?y0-h-6:y0+h+17;
 S.n[i].forEach(function(e,j){A(e,{y:y});op(e,s(t,1.2,1.8)*(j==0?(1-s(a,0,.4))*(four?(i==9?0:1-s(mx,60,110)):1):j==1?s(a,.6,1)*(1-s(b,0,.4)):s(b,.6,1)))})});
A(S.big,{y:y0-132,txt:'最大の差 '+Math.round(x)+'万円'});op(S.big,four?1:0);
op(S.unit,s(t,.3,.8)*(1-s(t,5.4,5.8)));op(S.q,s(t,2.6,3.3)*(1-s(t,5.4,5.8)));
op(S.st[0],four?0:s(t,5.9,6.4)*(1-s(t,7.9,8.3)));op(S.st[1],four?0:s(t,8.6,9.1)*(1-s(t,10.6,11)));op(S.st[2],four?0:s(t,11.4,11.9));op(S.sum,four?0:s(t,12.2,12.8));
op(S.t4,s(t,22.2,22.8));if(four){var p=S.tp(x);A(S.v4,{txt:S.P(p)});op(S.s4[0],p<.05?1:0);op(S.s4[1],p<.05?0:1)}}
// 分布
if(t>14.4&&t<22.1){var n=Math.max(0,Math.min(10,(t-15.5)/.34)),k=Math.min(9,Math.floor(n)),u=(n-k)/2,P=S.pk[k],M=0,q=[];
for(var i=0;i<=55;i++){q[i]=(1-u)*(P[i]||0)+u*(P[i-k-1]||0);M=Math.max(M,q[i])}
S.h.forEach(function(e,i){var h=q[i]/M*128;var o=t>18.95&&(i<=6||i>=49);A(e,{y:S.y3-h,height:h,'class':o?'fd':'',style:o?'':'fill:var(--sub)','fill-opacity':o?'1':'.45'})});
S.c3.forEach(function(o,i){op(o,.25+.75*s(n,i,i+1))});S.k3.forEach(function(e){op(e,s(t,19.2,19.7))});op(S.r3,s(t,19.7,20.3))}
S.z3.forEach(function(o,j){op(o,s(t,29.3+j*.5,29.9+j*.5))})}});
/* aria: 約33秒のアニメーション。Aは100人中10人が3000円、Bは8人が5000円買う。全10000通りで1人ずつ対戦させると、Aの勝ちが9.2%、Bの勝ちが8.0%で、売上の平均とは勝敗が逆になる。Bの金額を2万円に上げても、対戦の結果は変わらない。 */
Teaser.start({day:236,bounds:[0,6,14.8,21.6,28,33],gate:5.6,
captions:[
'1群1万人のテストで、平均売上は<span class="B">B</span>の勝ち<span style="white-space:nowrap">（z＝6.1）</span>。同じデータを<b>順位</b>で比べる検定にかけると？',
'<span class="A">A</span>と<span class="B">B</span>から1人ずつ選んで、買った額を比べる。全部の組で数えると、勝ちが多いのは<span class="A">A</span>。',
'<span class="B">B</span>の金額を4倍にしても、順位は動かない。順位にすると、<b>金額の差はほとんど消える</b>。',
'割合と金額が同じなら、人数が増えるほど<b>逆の結論</b>がはっきり出る。どちらも正しく、問いが違う。',
'平均が比べるのは<b>面積（合計）</b>。この例の順位は、ほぼ<b>買った人数</b>の比較。売上で決めるなら平均で比べる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,r=H.rng(7),g;
// 100人ずつ。買った人の番号
S.buy=[[3,17,24,38,41,56,62,79,85,90],[8,15,33,46,54,67,71,92]];
S.pos=function(j,k){return[(j?232:28)+11.2*(k%10),62+11.2*Math.floor(k/10)]};
g=S.g=el('g',{},svg);
[['A','a',78],['B','b',282]].forEach(function(c,j){tx(g,c[2],30,c[0]+'（100人あたり）',c[0]+' b');var d='',D='';
for(i=0;i<100;i++){var p=S.pos(j,i),m='M'+p[0].toFixed(1)+','+p[1].toFixed(1)+'h0';if(S.buy[j].indexOf(i)<0)d+=m;else D+=m}
el('path',{d:d,style:'stroke:var(--line)','stroke-width':7,'stroke-linecap':'round'},g);el('path',{d:D,'class':'l'+c[1],'stroke-width':10,'stroke-linecap':'round'},g)});
// 場面1
var q=S.q=el('g',{},svg);
tx(q,78,190,'10人が3,000円','A');tx(q,282,190,'8人が5,000円','B');S.av=[tx(q,78,218,'','A h'),tx(q,282,218,'','B h')];tx(q,180,217,'平均','s');
S.ask=el('g',{},q);tx(S.ask,180,257,'順位で比べる検定なら？','b');tx(S.ask,180,282,'Bが快勝？　Bが辛勝？　Aの勝ち？','');
// 場面2：対戦
var d=S.d=el('g',{},svg);S.ln=el('path',{'class':'li',fill:'none','stroke-width':1.6},d);
S.rg=[0,1].map(function(){return el('circle',{r:7.5,fill:'none',style:'stroke:var(--ink)','stroke-width':2},d)});
S.vt=tx(d,180,42,'','h');S.vs=tx(d,180,188,'','s');
S.br=['a','b'].map(function(c,j){var y=208+38*j;tx(d,14,y+5,(j?'B':'A')+'の勝ち',(j?'B':'A')+' b','start');return[el('rect',{x:78,y:y-12,height:24,'class':'f'+c,'fill-opacity':.55},d),tx(d,0,y+7,'',(j?'B':'A')+' h','start')]});
S.dw=tx(d,180,288,'','s');
// 全10,000組を無作為な順に。勝ちの累計
var P=[],k;for(i=0;i<10000;i++)P.push(i);for(i=9999;i>0;i--){k=Math.floor(r()*(i+1));var z=P[i];P[i]=P[k];P[k]=z}
S.P=P;S.w=[[0],[0]];for(i=0;i<10000;i++){var a=S.buy[0].indexOf(P[i]%100)>=0,b=S.buy[1].indexOf(Math.floor(P[i]/100))>=0;S.w[0].push(S.w[0][i]+(a&&!b?1:0));S.w[1].push(S.w[1][i]+(b?1:0))}
// 場面3：金額と順位。右の軸は200人を小さい順に並べた平均順位（買わない182人 91.5、A 187.5、B 196.5）
var c=S.c=el('g',{},svg);S.Y=function(v){return 226-8.4*v};
tx(c,92,28,'金額','b');tx(c,250,28,'順位（200人中、小さい順）','b');
el('path',{d:'M92,40V232M232,40V232','class':'li','stroke-width':1.5},c);
S.lk=[['a',3,72.4],['b',5,58]].map(function(o,j){var h={};h.l=el('line',{'class':'l'+o[0],'stroke-width':2,'stroke-dasharray':'4 4',x1:92,x2:232,y1:S.Y(o[1]),y2:o[2]},c);h.a=el('circle',{cx:92,cy:S.Y(o[1]),r:8,'class':'f'+o[0]},c);h.b=el('circle',{cx:232,cy:o[2],r:7,'class':'f'+o[0]},c);h.t=tx(c,80,S.Y(o[1])+5,j?'':'A 3,000円',(j?'B':'A')+' b','end');tx(c,246,o[2]+(j?1:9),j?'Bの8人 196.5':'Aの10人 187.5',(j?'B':'A')+' b','start');return h});
el('path',{d:'M92,226H232',style:'stroke:var(--sub)','stroke-width':1.5,'stroke-dasharray':'2 4'},c);
[92,232].forEach(function(x){el('circle',{cx:x,cy:226,r:8,style:'fill:var(--line)'},c)});tx(c,80,231,'0円','s','end');tx(c,246,231,'買わない人 91.5','s','start');
S.c1=tx(c,92,266,'','B b');S.c2=tx(c,262,266,'対戦でBが勝つ 8.0%','B b');tx(c,262,287,'変わらない','b');S.c3=tx(c,92,287,'','b');
// 場面4：z 値の伸び
var e=S.e=el('g',{},svg),Z=S.Z=function(z){return 158+27*z};
el('rect',{x:Z(-1.96),y:62,width:Z(1.96)-Z(-1.96),height:176,style:'fill:var(--line)','fill-opacity':.6},e);
tx(e,Z(0),257,'有意でない（±1.96）','s');el('line',{x1:Z(0),x2:Z(0),y1:62,y2:238,'class':'li','stroke-width':1.5},e);
S.en=tx(e,180,30,'','b');tx(e,Z(0)+8,84,'平均の検定','b','start');tx(e,Z(0)-6,184,'順位の検定','b','end');
S.ea=H.arrow(e,'b');S.eb=H.arrow(e,'a');S.et=tx(e,0,140,'','B h','end');S.eu=tx(e,Z(0)-10,234,'','A h','end');tx(e,Z(0)-8,110,'どちらの合計が大きい？','s','end');tx(e,Z(0)+8,208,'どちらの人が上に来やすい？','s','start');
tx(e,350,290,'Bの勝ち →','B b','end');tx(e,10,290,'← Aの勝ち','A b','start');
// 場面5：面積をつぶす
var f=S.f=el('g',{},svg);S.bl=[];
[[10,24,36,'a'],[8,212,60,'b']].forEach(function(o){el('path',{d:'M'+(o[1]-6)+',124h'+(14*o[0]+12)+'M'+(o[1]-6)+',236h'+(14*o[0]+12),'class':'li','stroke-width':1.5},f);
for(i=0;i<o[0];i++){el('rect',{x:o[1]+14*i,y:124-o[2],width:12.5,height:o[2],'class':'f'+o[3],'fill-opacity':.6},f);S.bl.push([el('rect',{x:o[1]+14*i,width:12.5,'class':'f'+o[3],'fill-opacity':.6},f),o[2]])}});
tx(f,94,78,'3,000円 × 10人','A');tx(f,268,54,'5,000円 × 8人','B');
tx(f,94,148,'合計 3万円','A b');tx(f,268,148,'合計 4万円','B h');
S.fl=el('g',{},f);tx(S.fl,94,264,'10人','A h');tx(S.fl,268,264,'8人','B b');tx(S.fl,180,290,'順位にすると、高さの差がほぼ消える','s');
tx(f,180,30,'100人あたり','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i;
op(S.g,s(t,.1,.6)*(1-s(t,14.7,15.1)));op(S.q,1-s(t,6,6.4));
var k=s(t,1.2,2.8);S.av[0].textContent=Math.round(300*k)+'円';S.av[1].textContent=Math.round(400*k)+'円';op(S.ask,s(t,3.4,4));
// 場面2：4つの例 → 全部の組
op(S.d,H.io(t,6.4,6.8,14.7,15.1));
var ex=[[52,29],[24,60],[70,33],[56,67]],n=Math.round(10000*s(t,10.8,13.4)),j=Math.max(0,Math.min(3,Math.floor((t-6.8)/1))),a,b,fast=t>=10.8;
if(fast){i=S.P[Math.min(9999,Math.floor((t-10.8)*14)*37)];a=i%100;b=Math.floor(i/100)}else{a=ex[j][0];b=ex[j][1]}
var A=S.buy[0].indexOf(a)>=0,B=S.buy[1].indexOf(b)>=0,p=S.pos(0,a),q=S.pos(1,b),done=t>13.4,vis=done?1-s(t,13.4,13.7):fast?1:s((t-6.8)-j,0,.25);
S.ln.setAttribute('d','M'+(p[0]+8)+','+p[1]+'L'+(q[0]-8)+','+q[1]);op(S.ln,.7*vis);S.rg.forEach(function(e,k){var o=k?q:p;e.setAttribute('cx',o[0]);e.setAttribute('cy',o[1]);op(e,vis)});
S.vt.textContent=fast?'':B?'Bの勝ち':A?'Aの勝ち':'引き分け';S.vt.setAttribute('class',(fast?'':B?'B ':A?'A ':'')+'h');op(S.vt,s((t-6.8)-j,.3,.5));
S.vs.textContent=fast?'':(A?'3,000':'0')+'円 対 '+(B?'5,000':'0')+'円';op(S.vs,s((t-6.8)-j,.15,.35));
[0,1].forEach(function(j){var w=S.w[j][n]/100;S.br[j][0].setAttribute('width',(19*w).toFixed(1));S.br[j][1].setAttribute('x',(86+19*w).toFixed(1));S.br[j][1].textContent=w.toFixed(1)+'%';op(S.br[j][1],s(t,10.6,10.9))});
S.dw.textContent='全10,000通りの対戦。残り82.8%は両方0円で引き分け';op(S.dw,s(t,13.3,13.8));
// 場面3
op(S.c,H.io(t,15.1,15.6,21.4,21.8));var v=5+15*s(t,16.6,19.4),y=S.Y(v),L=S.lk[1];L.l.setAttribute('y1',y);L.a.setAttribute('cy',y);L.t.setAttribute('y',y+5);
L.t.textContent='B '+(Math.round(v*10)*100).toLocaleString('en-US')+'円';S.c1.textContent='Bの平均 '+(Math.round(v*8)*10).toLocaleString('en-US')+'円';S.c3.textContent=v>5.01?'どんどん増える':'';op(S.c3,s(t,16.8,17.3));
// 場面4：z は √人数 に比例
op(S.e,H.io(t,21.8,22.2,27.8,28.2));var m=Math.max(1,Math.round(100*s(t,22.4,25.6))*100),z1=100/Math.sqrt((.1*.9*9e6+.08*.92*25e6)/m),z2=(.08+.828/2-.5)/Math.sqrt((1-Math.pow(.91,3)-Math.pow(.05,3)-Math.pow(.04,3))/12*2/m);
if(m<2){z1=z2=0}S.en.textContent='1群 '+(m<2?0:m).toLocaleString('en-US')+'人';
S.ea.set(S.Z(0),106,S.Z(z1),106);S.eb.set(S.Z(0),204,S.Z(z2),204);S.et.setAttribute('x',Math.max(S.Z(0)+70,S.Z(z1)));S.et.textContent='z＝'+z1.toFixed(1);S.eu.textContent='z＝'+z2.toFixed(1).replace('-','−');
// 場面5
op(S.f,s(t,28.2,28.7));S.bl.forEach(function(o){var u=s(t,29.2,30),w=s(t,30,31),h=o[1]+((o[1]>50?17.5:16)-o[1])*w;o[0].setAttribute('height',h.toFixed(1));o[0].setAttribute('y',(124+112*u-h).toFixed(1))});op(S.fl,s(t,30.8,31.4))}});
/* aria: 約33秒のアニメーション。前日との相関を0から0.6へ上げると、30日の平均を表す300個の点が左右に広がり、効果がないのに有意になる割合が5%から31%に増える。30日の多くは前の日のくり返しで、新しい情報を集めると8日分しかない。標準誤差を1.94倍に直すと5%に戻る。 */
Teaser.start({day:237,bounds:[0,6.4,15,22.4,28.6,33.4],gate:6,
captions:[
'店の日商は<span class="A">前日との相関が0.6</span>。30日の<span class="D">平均</span>を長年の平均と5%水準で比べる。効果ゼロで有意になる確率は？',
'<span class="A">前日との相関</span>を0から0.6へ上げると、30日の平均は大きくぶれる。<span class="D">有意</span>は5%から<b>31%</b>へ。',
'好調な日の翌日も好調。多くは前の日のくり返しで、平均を知るための<span class="D">新しい情報</span>は<b>8日分</b>。',
'標準誤差を<b>1.94倍</b>に直せば、5%に戻る。1時間ごとに集計し直しても、情報は増えない。',
'前日と似るデータは、<b>平均についての情報が行数より少ない</b>。<span class="A">相関0.6</span>なら、30日で<span class="D">8日分</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,r=H.rng(1967),X=S.X=function(z){return 180+27*z},g;
// 正規乱数 300組×30日。相関を変えても同じ乱数を使う
S.E=[];S.u=[];for(i=0;i<300;i++){var a=[];for(j=0;j<30;j++)a.push(Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()));S.E.push(a)}
for(i=0;i<300;i++)S.u.push(162+72*((i*.6180339887)%1));
// 日商の折れ線
g=S.g=el('g',{},svg);S.bd=el('rect',{x:14,width:332,style:'fill:var(--line)'},g);
S.ln=el('path',{'class':'li',fill:'none','stroke-width':1.6},g);S.dt=el('path',{style:'stroke:var(--sub)','stroke-width':6,'stroke-linecap':'round',fill:'none'},g);
S.mu=el('line',{x1:14,x2:346,'class':'li','stroke-width':1.5,'stroke-dasharray':'5 4'},g);S.m=el('line',{x1:14,x2:346,'class':'ld','stroke-width':3.5},g);
S.gt=tx(g,14,28,'ある店の日商、30日（施策の効果はゼロ）','b','start');
var q=S.q=el('g',{},svg);S.q1=tx(q,14,226,'30日の平均','D b','start');S.q2=tx(q,14,248,'灰色の帯（±1.96×標準偏差÷√30）を出たら「有意」','s','start');
tx(q,14,200,'相関は離れるほど弱まる：2日前と0.36、3日前と0.22…','s','start');S.ask=tx(q,180,283,'出る確率は5%？　10%？　30%？','b');
// 300組の平均
var c=S.c=el('g',{},svg);S.o1=el('rect',{x:10,y:154,height:88,'class':'fd','fill-opacity':.13},c);S.o2=el('rect',{y:154,height:88,'class':'fd','fill-opacity':.13},c);
el('line',{x1:10,x2:350,y1:242,y2:242,'class':'li','stroke-width':1.5},c);
S.p0=el('path',{style:'stroke:var(--sub)','stroke-opacity':.6,'stroke-width':4.4,'stroke-linecap':'round',fill:'none'},c);S.p1=el('path',{'class':'ld','stroke-width':5,'stroke-linecap':'round',fill:'none'},c);
S.v1=el('line',{y1:150,y2:246,'class':'li','stroke-width':1.8},c);S.v2=el('line',{y1:150,y2:246,'class':'li','stroke-width':1.8},c);
S.t1=tx(c,0,262,'','s');S.t2=tx(c,0,262,'','s');tx(c,180,262,'0','s');tx(c,180,290,'点1つ＝30日の平均（計算上の z）','s');
S.ph=tx(c,14,142,'','A b','start');S.pc=tx(c,346,142,'','D h','end');
// 場面3：くり返しと新しい情報
var b=S.b=el('g',{},svg),W=28;tx(b,180,36,'30日分のデータ','b');
S.gy=el('rect',{x:40,y:50,width:280,height:84,style:'fill:var(--line)'},b);
S.sl=[];for(i=0;i<30;i++)S.sl.push(el('rect',{height:W,'class':'fd','fill-opacity':.75},b));
var d='';for(i=0;i<=10;i++)d+='M'+(40+W*i)+',50v84';for(i=0;i<4;i++)d+='M40,'+(50+W*i)+'h280';el('path',{d:d,style:'stroke:var(--bg)','stroke-width':2.5,fill:'none'},b);
S.k1=tx(b,180,156,'灰色＝前の日までのくり返し','s');
S.k2=el('g',{},b);d='';for(i=0;i<=8;i++)d+='M'+(68+W*i)+',196v28';el('path',{d:d+'M68,196h224M68,224h224','class':'li','stroke-width':1.4,fill:'none'},S.k2);
S.k3=el('g',{},b);tx(S.k3,180,186,'新しい情報だけを集めると','b');tx(S.k3,180,256,'8日分','D h');tx(S.k3,180,282,'ならすと1日あたり 0.27日分（8.0÷30）','s');
// 場面4：標準誤差
var e=S.e=el('g',{},svg);tx(e,14,40,'計算した標準誤差','b','start');tx(e,14,84,'正しい標準誤差','D b','start');
el('rect',{x:14,y:48,width:120,height:15,style:'fill:var(--sub)','fill-opacity':.5},e);S.sb=el('rect',{x:14,y:92,height:15,'class':'fd','fill-opacity':.75},e);S.st=tx(e,0,107,'','D h','start');
// 場面5
var f=S.f=el('g',{},svg);S.f1=tx(f,180,34,'','A b');el('line',{x1:70,x2:290,y1:54,y2:54,'class':'li','stroke-width':3,'stroke-linecap':'round'},f);S.fk=el('circle',{cy:54,r:9,'class':'fa'},f);tx(f,58,59,'0','s','end');tx(f,307,59,'0.6','s','start');
S.fc=[];for(i=0;i<30;i++){var x=40+W*(i%10),y=96+W*Math.floor(i/10);el('rect',{x:x+1.5,y:y+1.5,width:W-3,height:W-3,style:'fill:var(--line)'},f);S.fc.push(el('rect',{x:x+1.5,y:y+1.5,height:W-3,'class':'fd','fill-opacity':.8},f))}
tx(f,180,212,'30日のデータ','b');S.f2=tx(f,180,250,'','D h');tx(f,180,280,'独立な日に直した日数','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,i,j,n=30;
function N(z){var a=Math.abs(z),u=1/(1+.2316419*a),p=Math.exp(-a*a/2)/2.5066283*u*(.31938153+u*(-.356563782+u*(1.781477937+u*(-1.821255978+u*1.330274429))));return z>0?1-p:p}
function V(f){var v=1,h,p=1;for(h=1;h<n;h++){p*=f;v+=2*(1-h/n)*p}return v} // Var(平均)が独立の場合の何倍か
function set(e,k,v){if(e['_'+k]!==v)e.setAttribute(k,e['_'+k]=v)}
var f=t<6.4?.6:t<15.2?.6*(1-s(t,6.6,7.4))+.6*s(t,8.8,12.8):.6,w=Math.sqrt(1-f*f),R=Math.sqrt(n);
// 折れ線（1組分）
var gv=H.io(t,.1,.6,14.8,15.2);op(S.g,gv);
if(gv>0){var k=s(t,6.4,7.1),cy=122-46*k,sc=30-13*k,x=0,m=0,L='',D='',E=S.E[238],vis=t<6.4?30*s(t,.6,3):30;
for(j=0;j<n;j++){x=j?f*x+w*E[j]:E[j];m+=x;if(j<vis){var q=(20+11*j)+','+(cy-sc*x).toFixed(1);L+=(j?'L':'M')+q;D+='M'+q+'h0'}}
m/=n;set(S.ln,'d',L);set(S.dt,'d',D);S.dt.setAttribute('stroke-width',6-1.5*k);S.mu.setAttribute('y1',cy);S.mu.setAttribute('y2',cy);S.m.setAttribute('y1',cy-sc*m);S.m.setAttribute('y2',cy-sc*m);op(S.m,s(t,3,3.5));
S.bd.setAttribute('y',cy-sc*1.96/R);S.bd.setAttribute('height',2*sc*1.96/R);op(S.bd,s(t,3.6,4.1))}
op(S.q,1-s(t,6.3,6.7));op(S.q1,s(t,3,3.5));op(S.q2,s(t,3.6,4.1));op(S.ask,s(t,4.4,5));
// 300組の平均：z＝平均÷(標準偏差÷√30)
var cv=H.io(t,7,7.5,14.7,15.1)+H.io(t,22.7,23.2,28.3,28.7),r=Math.sqrt(V(.6)),wd=t>20?s(t,24.4,26.4):0,c=1.96*(1+(r-1)*wd);op(S.c,cv);
if(cv>0){if(S._f!==f){S._f=f;S.z=S.E.map(function(E){var x=0,m=0;for(var j=0;j<n;j++){x=j?f*x+w*E[j]:E[j];m+=x}return m/R})}
var A='',B='';for(i=0;i<300;i++){var z=S.z[i],q='M'+(Math.round(10*X(Math.max(-6.2,Math.min(6.2,z))))/10)+','+S.u[i].toFixed(1)+'h0';if(Math.abs(z)>c)B+=q;else A+=q}set(S.p0,'d',A);set(S.p1,'d',B||'M0,0')}
var a=X(-c),b=X(c);S.o1.setAttribute('width',a-10);S.o2.setAttribute('x',b);S.o2.setAttribute('width',350-b);
[S.v1,S.v2].forEach(function(e,k){e.setAttribute('x1',k?b:a);e.setAttribute('x2',k?b:a)});S.t1.setAttribute('x',a);S.t2.setAttribute('x',b);S.t1.textContent='−'+c.toFixed(2);S.t2.textContent=c.toFixed(2);
S.ph.textContent='前日との相関 '+f.toFixed(2);S.pc.textContent='有意 '+(200*(1-N(c/Math.sqrt(V(f))))).toFixed(0)+'%';
// 場面3：1日ごとの新しい情報（平均して 8/30 日分）を集める
op(S.b,H.io(t,15.2,15.7,22.2,22.6));var h=1/V(.6);
S.sl.forEach(function(e,i){var u=s(t,16.4+.03*i,17.2+.03*i),v=s(t,18.7+.04*i,19.5+.04*i),x0=40+28*(i%10),y0=50+28*Math.floor(i/10),W=28*(1+(h-1)*u);e.setAttribute('width',W.toFixed(2));e.setAttribute('x',(x0+(68+28*h*i-x0)*v).toFixed(1));e.setAttribute('y',(y0+(196-y0)*v).toFixed(1))});
op(S.k1,s(t,17,17.5)*(1-s(t,18.3,18.6)+s(t,20.4,21)));op(S.k2,s(t,18.3,18.7));op(S.k3,s(t,20.4,21));
// 場面4
op(S.e,H.io(t,22.7,23.2,28.3,28.7));var l=1+(r-1)*wd;S.sb.setAttribute('width',120*l);S.st.setAttribute('x',22+120*l);S.st.textContent='×'+l.toFixed(2);
// 場面5
op(S.f,s(t,28.7,29.2));var g=.6*s(t,29.5,31.8),F=n/V(g);S.f1.textContent='前日との相関 '+g.toFixed(2);S.fk.setAttribute('cx',70+220*g/.6);S.fc.forEach(function(e,i){e.setAttribute('width',(25*Math.max(0,Math.min(1,F-i))).toFixed(1))});S.f2.textContent=(F>29.99?'30':F.toFixed(1))+'日分の情報'}});
/* aria: 約34秒のアニメーション。サイトにいる人数の記録を5分おきから1分おきに細かくすると、記録は144回から720回に増えるが、同じ人を数え直すだけで、独立な記録に換算すると35.7回分から36.5回分にしか増えない。約20分で1回分なので、長く観測すれば情報は増える。 */
Teaser.start({day:238,bounds:[0,5.4,13.4,21.6,29,34],gate:5,
captions:[
'サイトにいる人数の記録を、5分おきから<span class="A">1分おき</span>に。回数は5倍。平均の標準誤差は1/√5に縮む？',
'<span class="A">記録の回数</span>は5倍でも、同じ人を数え直すだけ。<span class="D">独立な記録に換算</span>すると、ほとんど増えない。',
'1分後も、9割は<span class="A">同じ人</span>。どんなに細かく記録しても、平均滞在の2倍、<b>約20分で独立な1回分</b>が上限。',
'同じ5倍でも、<span class="A">細かく</span>記録すると頭打ち。<span class="B">長く</span>観測すれば、標準誤差は本当に約1/√5になる。',
'√n の n に行数を入れる前に、<b>独立な単位がいくつあるか</b>を数える。720行でも、中身は<span class="D">約36回分</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 平均滞在10分、間隔 D 分で n 回記録したときの有効標本数（(1−h/n) の項まで入れた式）
S.ess=function(n,D){var a=Math.exp(-D/10);return n/((1+a)/(1-a)-2*a*(1-Math.pow(a,n))/(n*(1-a)*(1-a)))};
// 来訪は1分に0.6人のポアソン過程、滞在は平均10分の指数分布。空いている段に並べる
var r=H.rng(43),t=-60,end=[],P=S.P=[];S.x=function(m){return 14+5.5*m};S.y=function(k){return 56+11*k};
while(true){t-=Math.log(1-r())/.6;if(t>60)break;var b=t-10*Math.log(1-r());if(b<0)continue;for(j=0;j<end.length&&end[j]>t-1.2;j++);end[j]=b;P.push([Math.max(0,t),Math.min(60,b),j])}
S.lanes=end.length;
var g=S.g=el('g',{},svg);
tx(g,14,24,'横棒＝1人の滞在','s','start');tx(g,344,24,'縦線＝人数を記録','A','end');
el('path',{d:P.map(function(p){return'M'+S.x(p[0]).toFixed(1)+','+S.y(p[2])+'H'+S.x(p[1]).toFixed(1)}).join(''),'class':'li',fill:'none','stroke-width':6.5,'stroke-opacity':.38},g);
S.ln=el('path',{'class':'la',fill:'none','stroke-width':1.2,'stroke-opacity':.6},g);S.dt=el('path',{'class':'la',fill:'none','stroke-width':4.6,'stroke-linecap':'round'},g);
S.iv=tx(g,14,196,'','b','start');tx(g,344,196,'（12時間のうち60分だけ表示）','s','end');
S.q=el('g',{},svg);tx(S.q,180,238,'標準誤差は何倍になる？','b');tx(S.q,180,268,'0.45倍？　0.7倍？　ほとんど同じ？','');
var h=S.h=el('g',{},svg);
tx(h,14,224,'記録した回数','A b','start');S.n1=tx(h,344,226,'','A h','end');S.b1=el('rect',{x:14,y:232,height:12,'class':'fa'},h);
tx(h,14,268,'独立な記録に換算','D b','start');S.n2=tx(h,344,270,'','D h','end');S.b2=el('rect',{x:14,y:276,height:12,'class':'fd'},h);
S.se=tx(h,344,289,'標準誤差は1%減っただけ','b','end');
// 場面3：100人の入れ替わり
var c=S.c=el('g',{},svg);r=H.rng(3);S.ord=[];for(i=0;i<100;i++)S.ord.push(i);for(i=99;i>0;i--){j=Math.floor(r()*(i+1));var w=S.ord[i];S.ord[i]=S.ord[j];S.ord[j]=w}
tx(c,14,26,'いまサイトにいる100人は…','b','start');
S.m1=el('path',{'class':'la',fill:'none','stroke-width':13,'stroke-linecap':'round','stroke-opacity':.75},c);S.m2=el('path',{'class':'ld',fill:'none','stroke-width':13,'stroke-linecap':'round'},c);
S.tm=tx(c,278,70,'','h');tx(c,278,112,'同じ人','A b');S.k1=tx(c,278,138,'','A h');tx(c,278,178,'新しい人','D b');S.k2=tx(c,278,204,'','D h');
el('line',{x1:24,x2:336,y1:246,y2:246,'stroke-width':5,'stroke-linecap':'round',style:'stroke:var(--line)'},c);S.kn=el('circle',{cy:246,r:8.5,'class':'fd'},c);
tx(c,180,270,'滞在時間は平均10分の指数分布とする','s');S.ca=tx(c,180,291,'12時間 ÷ 20分 ＝ 36回分','b');
// 場面4：細かく と 長く
var f=S.f=el('g',{},svg),X=S.X=function(n){return 44+.39*n},Y=S.Y=function(v){return 236-1.05*v};
el('path',{d:'M44,34V236H338','class':'li',fill:'none','stroke-width':1.5},f);
tx(f,52,28,'独立な記録に換算した回数','s','start');tx(f,X(144),Y(36)+24,'35.7','D b');tx(f,X(144),254,'144','s');tx(f,X(720),254,'720','s');tx(f,X(432),254,'記録の回数','s');
S.fa=el('path',{'class':'la',fill:'none','stroke-width':3.5},f);S.fb=el('path',{'class':'lb',fill:'none','stroke-width':3.5},f);
S.da=el('circle',{r:7,'class':'fa'},f);S.db=el('circle',{r:7,'class':'fb'},f);el('circle',{cx:X(144),cy:Y(S.ess(144,5)),r:7,'class':'fd'},f);
S.ta=el('g',{},f);tx(S.ta,X(720),Y(36)-14,'12時間のまま1分おき　36.5','A b','end');S.tb=el('g',{},f);tx(S.tb,X(610),64,'5分おきのまま60時間　177','B b','end');
S.fe=tx(f,180,284,'標準誤差：細かく 0.99倍、長く 0.45倍','b');
// 場面5：720行 → 36回分
var z=S.z=el('g',{},svg);S.z1=tx(z,14,28,'720行（1分おき、12時間）','A b','start');
S.zp=el('path',{'class':'la',fill:'none','stroke-width':5.6,'stroke-linecap':'round'},z);S.zd=el('path',{'class':'ld',fill:'none','stroke-width':8,'stroke-linecap':'round'},z);
S.z2=el('g',{},z);tx(S.z2,180,92,'独立な記録なら 約36回分','D h');tx(S.z2,180,172,'20行で1回分','b');S.z3=tx(z,180,270,'標準誤差 ≈ 標準偏差 ÷ √36','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,j,d,e;
op(S.g,H.io(t,.1,.7,13,13.4));op(S.q,s(t,3,3.6)*(1-s(t,5.3,5.7)));op(S.h,H.io(t,5.8,6.3,13,13.4));
op(S.c,H.io(t,13.6,14.1,21.2,21.6));op(S.f,H.io(t,21.8,22.3,28.6,29));op(S.z,s(t,29.2,29.7));
// 記録の間隔：場面1の途中で 5→1 を一瞬見せず、場面2で連続に縮める
if(t<13.5){var n=Math.round(144*Math.pow(5,s(t,7,11.4))),D=720/n,u=s(t,1.2,2.6);d='';e='';
for(i=0;i*D<=60*u;i++){var m=i*D,x=S.x(m).toFixed(1);if(u>0)d+='M'+x+',40V'+(S.y(S.lanes-1)+9);
for(j=0;j<S.P.length;j++)if(u>0&&S.P[j][0]<=m&&S.P[j][1]>m)e+='M'+x+','+S.y(S.P[j][2])+'h0'}
S.ln.setAttribute('d',d||'M0,0');S.dt.setAttribute('d',e||'M-9,-9');S.iv.textContent=(t<5.4?'いま：':'')+(D>4.95?'5':D<1.005?'1':D.toFixed(1))+'分おき';
var E=S.ess(n,D),k=330/720;S.n1.textContent=n+'回';S.n2.textContent=E.toFixed(1)+'回分';S.b1.setAttribute('width',n*k);S.b2.setAttribute('width',E*k)}
op(S.se,s(t,11.4,11.9));
// 場面3
if(t>13.4&&t<21.7){var tau=s(t,14.6,15.4)+19*s(t,17,19.6),K=Math.round(100*Math.exp(-tau/10));d='';e='';
for(i=0;i<100;i++){var p='M'+(24+17.5*(S.ord[i]%10))+','+(50+18*Math.floor(S.ord[i]/10))+'h0';if(i<K)d+=p;else e+=p}
S.m1.setAttribute('d',d||'M-9,-9');S.m2.setAttribute('d',e||'M-9,-9');S.tm.textContent=(tau<.05?'いま':Math.round(tau)+'分後');S.k1.textContent=K+'人';S.k2.textContent=(100-K)+'人';S.kn.setAttribute('cx',24+312*tau/20)}
op(S.ca,s(t,19.8,20.3));
// 場面4
var a=s(t,22.6,24.4),b=s(t,24.8,26.6),X=S.X,Y=S.Y;if(t>21.6&&t<29.1){d='';e='';
for(i=0;i<=40;i++){var na=144+576*a*i/40,nb=144+576*b*i/40;d+=(i?'L':'M')+X(na).toFixed(1)+','+Y(S.ess(na,720/na)).toFixed(1);e+=(i?'L':'M')+X(nb).toFixed(1)+','+Y(S.ess(nb,5)).toFixed(1)}
S.fa.setAttribute('d',d);S.fb.setAttribute('d',e);S.da.setAttribute('cx',X(na));S.da.setAttribute('cy',Y(S.ess(na,720/na)));S.db.setAttribute('cx',X(nb));S.db.setAttribute('cy',Y(S.ess(nb,5)))}
op(S.da,s(t,22.5,22.7));op(S.db,s(t,24.7,24.9));op(S.ta,s(t,24,24.5));op(S.tb,s(t,26.2,26.7));op(S.fe,s(t,26.8,27.3));
// 場面5：1列＝20分ぶんの20行が、1つにまとまる
if(t>29){var q=s(t,30.6,32);d='';e='';for(i=0;i<36;i++){x=22+9*i;for(j=0;j<20;j++)if(q<1)d+='M'+x+','+(46+9.6*j+(130-46-9.6*j)*q).toFixed(1)+'h0';e+='M'+x+',130h0'}
S.zp.setAttribute('d',d||'M-9,-9');S.zd.setAttribute('d',e);op(S.zp,.75*(1-s(q,.8,1)));op(S.zd,s(q,.8,1))}
op(S.z2,s(t,32,32.5));op(S.z3,s(t,32.4,32.9))}});
