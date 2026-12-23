/* aria: 約33秒のアニメーション。7週の点に当てた直線を重心のまわりで回すと、残差の2乗和が最小の336になる傾き11で、残差と広告費の相関もちょうど0になる。点を谷の形や外れ値つきに動かしても、直線を当て直すかぎり相関は0のまま。傾きを引いて残差を並べると弓なりが現れ、頭打ちの見落としが分かる。 */
Teaser.start({day:172,bounds:[0,5.6,14,22,28.6,33],gate:5.2,
captions:[
'7週の<span class="A">回帰直線</span>は決定係数0.91、<span class="D">残差</span>と広告費の相関はぴったり0。<b>直線で正しい</b>と言える？',
'直線を重心で留めて回す。<span class="D">残差</span>の<b>2乗和が最小</b>になる傾きで、広告費との相関も<b>ちょうど0</b>になる。',
'相関が残るなら、回せばまだ縮む。<b>縮めきった</b><span class="A">直線</span>なら、点をどう動かしても<span class="D">相関は0</span>。',
'見るのは相関ではなく<b>並び方</b>。傾きを引いて並べると<span class="D">残差</span>は<b>弓なり</b>。頭打ちを見落としている。',
'<span class="D">相関0</span>は、最小二乗で計算した印。<span class="A">直線</span>が正しい証拠ではない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,X=S.X=function(x){return 14+40*x},Y=S.Y=function(v){return 250-1.5*v};
// 点の並び：本文のデータ、直線に近い形、谷、外れ値つき
S.D=[[31,52,69,82,91,96,97],[30,48,50,74,72,98,104],[86,60,42,34,41,62,88],[44,52,46,50,45,51,108]];
S.fit=function(y){var m=0,p=0,q=0,i;for(i=0;i<7;i++)m+=y[i]/7;for(i=0;i<7;i++){p+=(i-3)*(y[i]-m);q+=(y[i]-m)*(y[i]-m)}return{m:m,b:p/28,p:p,q:q}};
S.mk=el('rect',{x:X(6),y:72,width:40,height:178,fill:'var(--mk)'},svg);
var a=S.ax=el('g',{},svg);
el('path',{d:'M34,250H350','class':'li',fill:'none','stroke-width':1.5},a);
tx(a,X(1),268,'10万円','s');tx(a,X(4),268,'40万円','s');tx(a,X(7),268,'70万円','s');tx(a,180,288,'その週の広告費','s');
S.yl=tx(svg,8,100,'↑注文','s','start');
// 場面1
var q=S.q=el('g',{},svg);
tx(q,8,30,'決定係数 0.91','b','start');tx(q,8,54,'残差と広告費の相関 0.00','D b','start');
S.g2=el('g',{},q);el('line',{x1:X(7),y1:Y(107),x2:X(8),y2:Y(118),'class':'la','stroke-width':4,'stroke-dasharray':'2 7','stroke-linecap':'round'},S.g2);
el('path',{d:'M'+X(7)+','+Y(107)+'H'+X(8)+'V'+(Y(118)+4),'class':'li',fill:'none','stroke-width':1.5,'stroke-dasharray':'3 4'},S.g2);
tx(S.g2,354,54,'＋11件？','A h','end');tx(S.g2,354,118,'もう10万円','','end');
S.g3=el('g',{},q);tx(S.g3,354,206,'（点はまだ伏せてある）','s','end');
// 直線・残差・点
var g=S.g=el('g',{},svg);
S.arc=el('path',{'class':'ld',fill:'none','stroke-width':2,'stroke-dasharray':'3 5'},g);
S.l=el('line',{'class':'la','stroke-width':4,'stroke-linecap':'round'},svg);
S.r=[];S.p=[];for(i=0;i<7;i++)S.r.push(el('line',{'class':'ld','stroke-width':5,'stroke-opacity':.75},g));
for(i=0;i<7;i++)S.p.push(el('circle',{r:5.5,style:'fill:var(--ink)'},g));
S.pin=el('g',{},svg);S.pc=el('circle',{r:7,cx:X(4),cy:Y(74),'class':'la',style:'fill:var(--bg)','stroke-width':3},S.pin);
S.pt=tx(S.pin,X(4)+10,Y(74)+36,'重心（平均の点）で留める','A','start');
// 相関の目盛り
var c=S.c=el('g',{},svg);S.cn=tx(c,180,30,'','D h');
S.tr=el('g',{},c);el('path',{d:'M90,48H270M180,41V55','class':'li',fill:'none','stroke-width':1.5},S.tr);tx(S.tr,82,52,'−1','s','end');tx(S.tr,278,52,'＋1','s','start');
S.dot=el('circle',{cy:48,r:6,'class':'fd'},S.tr);
S.ss=tx(svg,8,80,'','b','start');S.r2=tx(svg,8,80,'','A b','start');
S.nm=['直線に近い点でも','谷の形でも','外れ値があっても'].map(function(s){return tx(svg,354,236,s,'b','end')});
// 場面4・5
S.w=el('g',{},svg);tx(S.w,354,154,'残差 0','A','end');tx(S.w,X(4),238,'残差の縦は約3.7倍に拡大','s');tx(S.w,X(4),92,'弓なり ＝ 曲がりの見落とし','b');
S.e=el('g',{},svg);tx(S.e,246,180,'最後の10万円で','','end');tx(S.e,246,204,'直線は ＋11件','A b','end');
S.e2=tx(S.e,246,228,'実際は ＋1件','b','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y,i,j;
// 点：場面3で 0→1→2→3→0 と形を変える
var w=[s(t,14.4,15.6),s(t,16.2,17.4),s(t,18,19.2),s(t,20,21)],y=S.D[0].slice();
for(j=0;j<4;j++)for(i=0;i<7;i++)y[i]+=w[j]*(S.D[(j+1)%4][i]-y[i]);
var f=S.fit(y),b=f.b;
if(t<14)b=11-10*s(t,5.8,6.8)+15*s(t,7.4,9.8)-5*s(t,10.3,12.2);
var rss=f.q-2*b*f.p+28*b*b,cr=(f.p-28*b)/Math.sqrt(28*rss),k=s(t,22.4,24)*(1-s(t,28.6,29.6));
if(Math.abs(cr)<.005)cr=0;
var on=s(t,5.6,6.2),L=function(x){return(1-k)*Y(f.m+b*(x-4))+k*160};
S.l.setAttribute('x1',X(.8));S.l.setAttribute('y1',L(.8));S.l.setAttribute('x2',X(7.2));S.l.setAttribute('y2',L(7.2));
for(i=0;i<7;i++){var e=y[i]-f.m-b*(i-3),u=L(i+1),v=u-e*(1.5+4*k),r=S.r[i];
r.setAttribute('x1',X(i+1));r.setAttribute('x2',X(i+1));r.setAttribute('y1',u);r.setAttribute('y2',v);S.p[i].setAttribute('cx',X(i+1));S.p[i].setAttribute('cy',v)}
op(S.g,on);op(S.q,1-s(t,5.5,5.9));op(S.g2,s(t,1.6,2.2));op(S.g3,s(t,3,3.6));
op(S.pin,io(t,5.8,6.4,13.7,14.1));
op(S.c,s(t,6,6.6));S.cn.textContent='残差と広告費の相関 '+(cr<0?'−':'')+Math.abs(cr).toFixed(2);S.dot.setAttribute('cx',180+90*cr);op(S.tr,1-s(t,22,22.5));
S.ss.textContent='残差の2乗和 '+Math.round(rss);op(S.ss,io(t,6,6.6,13.7,14.1));
S.r2.textContent='決定係数 '+(1-rss/f.q).toFixed(2);op(S.r2,io(t,14.2,14.6,21.7,22.1));
[[15.2,16.3],[17,18.1],[18.8,20.2]].forEach(function(a,i){op(S.nm[i],io(t,a[0],a[0]+.4,a[1]-.3,a[1]))});
op(S.yl,1-s(t,22,22.4)+s(t,29.2,29.6));
// 残差は 8−2(x−4)² にちょうど乗る（本文の7点）
S.arc.setAttribute('d',H.curve(function(p){var d=(p-174)/40;return 160-5.5*(8-2*d*d)},X(.9),X(7.1),40));op(S.arc,io(t,24.2,25,28.2,28.6));
op(S.w,io(t,24.4,25.2,28.2,28.6));
op(S.mk,s(t,29.6,30.2));op(S.e,s(t,29.6,30.2));op(S.e2,s(t,30.4,31))}});
/* aria: 約34秒のアニメーション。地図の同じ地点へ、東へ5・北へ2と進む道と、北東へ5・南へ3と進む道がある。1本目の矢印を新規から合計へ少しずつ傾けると、地点は動かないまま再訪の係数だけが+2から−3へ変わる。4つの店の予測も2つの式で一致し、最後は売上から床に下ろした垂線の足に2つの道が重なる。 */
Teaser.start({day:173,bounds:[0,5.6,14.6,22.2,29.4,34],gate:5.2,
captions:[
'同じ売上を2つの式で予測。<span class="D">再訪客</span>1人あたりの係数は、<b>+2</b> と <b>−3</b>。当たるのはどっち？',
'<span class="A">新規</span>の矢印を<span class="B">合計</span>へ傾けていくと、着く地点は同じまま、<span class="D">再訪</span>の係数だけが <b>+2 から −3</b> へ。',
'係数の意味が違う。Aは<span class="A">新規</span>を固定して1人増やす、Bは<span class="B">合計</span>を固定して<b>1人入れ替える</b>。',
'だから予測は<b>どの店でも一致</b>。Bは多めに足してから引くだけで、残差も決定係数も同じ。',
'<b>予測は、売上から床へ下ろした垂線の足。</b>係数は、その足までの<b>道案内</b>にすぎない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 場面1
var q=S.q=el('g',{},svg);
S.f=[[88,'チームA','＋2',2,'新規客数 と 再訪客数'],[204,'チームB','−3',-3,'合計客数 と 再訪客数']].map(function(r){var g=el('g',{},q),y=r[0];
tx(g,14,y-46,r[1]+'：'+r[4]+'で回帰','b','start');
el('line',{x1:180,x2:180,y1:y-26,y2:y+22,'class':'li','stroke-width':1.5},g);var a=H.arrow(g,'d');a.v=r[3];a.y=y;
a.n=tx(g,r[3]>0?290:50,y+7,r[2],'D h');return{g:g,a:a}});
S.qm=el('g',{},q);tx(S.qm,180,264,'再訪客1人あたりの係数（千円）','s');tx(S.qm,180,288,'Aが正しい？　Bが正しい？','b');
// 場面2・5：床の座標。(新規, 再訪) の順。P は床→画面
var g=S.g=el('g',{},svg);S.fl=el('path',{style:'fill:var(--line)','fill-opacity':.45},g);
S.gr=[];for(i=0;i<=6;i++)for(j=0;j<2;j++)S.gr.push([i,j,el('line',{style:'stroke:var(--line)','stroke-width':1.3},g)]);
S.ga=H.arrow(g,'a');S.gb=H.arrow(g,'d');
S.a1=H.arrow(g,'b');S.a1a=H.arrow(g,'a');S.a2=H.arrow(g,'d');
S.or=el('circle',{r:4.5,style:'fill:var(--ink)'},g);
S.pt=el('circle',{r:8,style:'fill:var(--mk);stroke:var(--ink)','stroke-width':2.5},g);S.pl=tx(g,0,0,'予測','b','start');
S.h=el('g',{},svg);S.c1=tx(S.h,14,26,'','b','start');S.c2=tx(S.h,14,52,'','D h','start');
S.dir=el('g',{},svg);tx(S.dir,180,290,'右へ1マス＝新規、上へ1マス＝再訪','s');
// 場面5
S.v=el('g',{},svg);S.vl=el('line',{style:'stroke:var(--ink)','stroke-width':2.5,'stroke-dasharray':'6 5'},S.v);S.ra=el('path',{'class':'li',fill:'none','stroke-width':1.6},S.v);
S.vy=el('circle',{r:7,style:'fill:var(--ink)'},S.v);S.vt=tx(S.v,0,0,'売上','b','start');S.vr=tx(S.v,0,0,'残差','','end');
S.et=el('g',{},svg);tx(S.et,14,34,'A：新規へ5、再訪へ ＋2','A b','start');tx(S.et,14,58,'B：合計へ5、再訪へ −3','B b','start');tx(S.et,180,290,'床＝切片と2つの変数で作れる予測の全体（模式図）','s');
// 場面3：客の入れ替え
var m=S.m=el('g',{},svg);S.M=[0,1].map(function(k){var g=el('g',{},m),y=k?196:58,o={g:g,y:y};
tx(g,14,y-24,k?'B：合計を固定':'A：新規を固定',(k?'B':'A')+' b','start');
for(i=0;i<3;i++)el('circle',{cx:26+32*i,cy:y+8,r:11,'class':'fa'},g);
if(k)el('circle',{cx:122,cy:y+8,r:11,'class':'la',fill:'none','stroke-width':1.5,'stroke-dasharray':'3 4'},g),o.out=el('circle',{r:11,'class':'fa'},g);
for(i=0;i<2;i++)el('circle',{cx:170+32*i,cy:y+8,r:11,'class':'fd'},g);
o.in=el('circle',{cy:y+8,r:11,'class':'fd'},g);
tx(g,58,y+40,'新規','A');tx(g,186,y+40,'再訪','D');
o.t=tx(g,14,y+68,k?'−5千円 ＋2千円 で':'再訪が1人増えて','','start');o.n=tx(g,346,y+68,(k?'−3':'＋2')+' 千円','D h','end');return o});
// 場面4：式の積み上げ
var b=S.b=el('g',{},svg),X=S.X=function(v){return 14+0.4*v};S.st=tx(b,14,30,'','b','start');
S.hit=el('line',{y1:82,y2:262,style:'stroke:var(--ink)','stroke-width':2,'stroke-dasharray':'5 5'},b);S.ht=tx(b,0,284,'','h');
S.R=[0,1].map(function(k){var y=k?186:86,o={y:y};tx(b,14,y-10,k?'B：90 ＋ 5×合計 − 3×再訪':'A：90 ＋ 5×新規 ＋ 2×再訪',(k?'B':'A')+' b','start');
o.r0=el('rect',{x:X(0),y:y,height:26,width:0.4*90,style:'fill:var(--sub)','fill-opacity':.5},b);
o.r1=el('rect',{x:X(90),y:y,height:26,'class':k?'fb':'fa','fill-opacity':.75},b);
o.a=H.arrow(b,'d');o.t=tx(b,0,y+47,'','D b');return o});
S.N=[40,40,60,60,40];S.V=[70,90,70,90,70];
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i;
op(S.q,1-s(t,5.4,5.9));S.f.forEach(function(f,k){var a=f.a,p=s(t,.6+1.5*k,1.6+1.5*k);op(f.g,s(t,.1+1.5*k,.6+1.5*k));a.set(180,a.y,180+(a.v*30)*p,a.y);op(a.n,s(t,1.4+1.5*k,1.8+1.5*k))});op(S.qm,s(t,3.4,4));
// 床：z=0 真上から、z=1 斜めから
var z=t<20?0:1,sh=s(t,8.6,12.4),U=34,P=function(u,v){return z?[40+U*u+14*v,254-20*v]:[80+U*u,256-U*v]};
op(S.g,io(t,5.8,6.4,14.4,14.8)+s(t,29.6,30.2));op(S.h,io(t,6,6.6,14.4,14.8));op(S.dir,io(t,6,6.6,14.4,14.8));
var c=[P(-.6,-.4),P(6.4,-.4),P(6.4,5.6),P(-.6,5.6)];S.fl.setAttribute('d','M'+c.join('L')+'z');
S.gr.forEach(function(r){var a=r[1]?P(-.6,Math.min(r[0],5)):P(r[0],-.4),b=r[1]?P(6.4,Math.min(r[0],5)):P(r[0],5.6);r[2].setAttribute('x1',a[0]);r[2].setAttribute('y1',a[1]);r[2].setAttribute('x2',b[0]);r[2].setAttribute('y2',b[1])});
var O=P(0,0),E=P(5,0),F=P(5,2),k=z?1:sh,Q=P(5,5*k),e1=z?s(t,30.2,30.9):s(t,6.4,7.1),e2=z?s(t,30.9,31.4):s(t,7.1,7.8),mix=function(a,b,p){return[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p]},A=function(o,a,b,c){if(c){var d=Math.hypot(b[0]-a[0],b[1]-a[1]);b=mix(a,b,Math.max(0,1-9*c/(d||1)))}o.set(a[0],a[1],b[0],b[1])};
A(S.ga,O,mix(O,E,z?e1:1));A(S.gb,E,mix(E,F,z?e2:1),1);op(S.ga.g,z?1:.28*s(t,8.6,9.2));op(S.gb.g,z?1:.28*s(t,8.6,9.2));
A(S.a1,O,mix(O,Q,e1));A(S.a1a,O,mix(O,Q,e1));op(S.a1.g,z?1:s(sh,.02,1));op(S.a1a.g,z?0:1-s(sh,.02,1));A(S.a2,Q,mix(Q,F,e2),1);op(S.a2.g,e2>0?1:0);if(z&&!e2)op(S.gb.g,0);
S.or.setAttribute('cx',O[0]);S.or.setAttribute('cy',O[1]);S.pt.setAttribute('cx',F[0]);S.pt.setAttribute('cy',F[1]);S.pl.setAttribute('x',F[0]+14);S.pl.setAttribute('y',F[1]+(z?18:6));
var sq=Math.round(sh*50)/50,w=2-5*sq;if(Math.abs(w)<.05)w=0;
S.c1.textContent='1本目：'+(sq<=0?'新規':sq>=1?'新規＋再訪 ＝ 合計':'新規＋'+sq.toFixed(2)+'×再訪')+'へ 5';
S.c2.textContent='再訪の係数 '+(w>0?'＋':w<0?'−':'')+Math.abs(w).toFixed(1);
// 場面5：垂線
var yy=[F[0],F[1]-104],d=s(t,31.6,32.6);op(S.v,s(t,30,30.5));
S.vy.setAttribute('cx',yy[0]);S.vy.setAttribute('cy',yy[1]);S.vt.setAttribute('x',yy[0]+13);S.vt.setAttribute('y',yy[1]+5);
S.vl.setAttribute('x1',yy[0]);S.vl.setAttribute('x2',yy[0]);S.vl.setAttribute('y1',yy[1]);S.vl.setAttribute('y2',yy[1]+95*d);
S.ra.setAttribute('d','M'+(F[0]-15)+','+F[1]+'v-15h15');op(S.ra,s(t,32.5,32.8));S.vr.setAttribute('x',yy[0]-11);S.vr.setAttribute('y',yy[1]+42);op(S.vr,s(t,32,32.5));op(S.et,s(t,29.8,30.4));
// 場面3
op(S.m,io(t,14.8,15.3,22,22.4));
S.M.forEach(function(o,k){var a=15.6+2.8*k,p=s(t,a,a+1.2);op(o.g,s(t,14.8+2.6*k,15.3+2.6*k));o.in.setAttribute('cx',330-96*p);op(o.in,s(t,a,a+.3));
if(o.out){o.out.setAttribute('cx',122);o.out.setAttribute('cy',o.y+8-34*p);op(o.out,1-s(t,a+.5,a+1.2))}
op(o.t,s(t,a+1,a+1.5));op(o.n,s(t,a+1.2,a+1.7))});
// 場面4：4店を順に通る
op(S.b,io(t,22.4,22.9,29.2,29.6));var n=S.N[0],v=S.V[0],X=S.X,m=0,q=1;
[24.2,25.7,27.2].forEach(function(a,i){var p=s(t,a,a+.7);n+=p*(S.N[i+1]-S.N[i]);v+=p*(S.V[i+1]-S.V[i]);if(t>=a+.35)m=i+1;q=Math.min(q,Math.max(0,(Math.abs(2*p-1)-.5)*2))});
// 数字は店に着いたときの値だけを見せ、移る途中は消す
var n0=S.N[m],v0=S.V[m];op(S.st,q);
S.st.textContent=(m+1)+'店目：新規 '+n0+'人、再訪 '+v0+'人';
var y=90+5*n+2*v;S.hit.setAttribute('x1',X(y));S.hit.setAttribute('x2',X(y));S.ht.setAttribute('x',Math.min(X(y),270));S.ht.textContent='予測 '+(90+5*n0+2*v0)+' 千円';
S.R.forEach(function(o,k){var r=k?90+5*(n+v):90+5*n,g=s(t,22.8,23.5),l=s(t,23.4,24);o.r1.setAttribute('width',0.4*(r-90)*g);o.a.set(X(r),o.y+13,X(r)+(X(y)-X(r))*l,o.y+13);op(o.a.g,g<1?0:1);
o.t.setAttribute('x',X((r+y)/2));o.t.textContent=(k?'−'+3*v0:'＋'+2*v0);op(o.t,l*q)});
op(S.hit,s(t,23.8,24.2));op(S.ht,s(t,23.8,24.2)*q)}});
/* aria: 約34秒のアニメーション。テレビとWebの係数は、1つずつでは95%の幅が0をまたぐのに、横軸を2つの合計に変えると推定値の散らばりが細くなり、0から離れて4.0±1.0になる。広告費が一緒に動くほど推定値の雲は斜めに細長く伸び、テレビだけを動かす日を足すと縮む。 */
Teaser.start({day:174,bounds:[0,5.5,15.5,23,30,34],gate:5.1,
captions:[
'<span class="A">テレビ</span>も<span class="B">Web</span>も、係数の95%信頼区間が0をまたぐ。では、広告は両方やめてよい？',
'100日の調査を何度もやり直した推定値の雲。横軸を<span class="D">2つの係数の合計</span>に変えると、幅は3分の1、0から遠い。',
'広告費が<b>一緒に動く</b>ほど、推定値の雲は斜めに細長く伸びる。どちらの手柄か、見分けにくくなる。',
'内訳を知りたければ、<span class="A">テレビだけ</span>を動かす日をつくる。同じ20日でも、標準誤差がずっと縮む。',
'一緒に動かしてきたデータは、<span class="D">合計の効果</span>なら教えてくれる。わからないのは<b>内訳</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 平均0・分散1・相関0にぴったりそろえた正規乱数の組
function white(n,r){var a=[],b=[],i,f=function(v){var m=0,s=0;v.forEach(function(x){m+=x/n});v.forEach(function(x){s+=(x-m)*(x-m)/n});return v.map(function(x){return(x-m)/Math.sqrt(s)})};
 for(i=0;i<n;i++){var R=Math.sqrt(-2*Math.log(1-r())),q=2*Math.PI*r();a.push(R*Math.cos(q));b.push(R*Math.sin(q))}
 a=f(a);b=f(b);var c=0;a.forEach(function(x,i){c+=x*b[i]/n});b=f(b.map(function(y,i){return y-c*a[i]}));return a.map(function(x,i){return[x,b[i]]})}
// 2×2の対称行列の平方根を掛ける
S.mul=function(z,p,q,r){var d=Math.sqrt(p*r-q*q),t=Math.sqrt(p+r+2*d);return z.map(function(v){return[((p+d)*v[0]+q*v[1])/t,(q*v[0]+(r+d)*v[1])/t]})};
S.dots=function(P){return P.map(function(p){return'M'+p[0].toFixed(1)+','+p[1].toFixed(1)+'h0'}).join('')};
function cloud(p,w,o){return el('path',{'class':'li',fill:'none','stroke-width':w,'stroke-linecap':'round','stroke-opacity':o},p)}
S.z=white(150,H.rng(263));S.w=white(100,H.rng(237));S.n=white(20,H.rng(8));
// 場面1：2つの区間と、2つの広告費の動き（相関0.95）
var q=S.q=el('g',{},svg),X=function(v){return 140+32*v};
el('line',{x1:X(0),x2:X(0),y1:40,y2:146,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},q);tx(q,X(0),32,'0','s');
S.ci=[['テレビ','a','A',2.3,72],['Web','b','B',1.7,122]].map(function(r){var g=el('g',{},q);tx(g,10,r[4]+5,r[0],r[2]+' b','start');
 var l=el('line',{y1:r[4],y2:r[4],'class':'l'+r[1],'stroke-width':5,'stroke-linecap':'round'},g);el('circle',{cx:X(r[3]),cy:r[4],r:7,'class':'f'+r[1]},g);
 tx(g,X(r[3]),r[4]-14,r[3]+' ± 3.1',r[2]+' b');return{g:g,l:l,c:r[3]}});S.X1=X;
var g=S.sp=el('g',{},q);tx(g,10,184,'これまでの広告費（相関0.95）','b','start');
var P=S.mul(white(40,H.rng(21)),1,.95,1);
S.ln=[0,1].map(function(k){return el('path',{d:P.map(function(p,i){return(i?'L':'M')+(16+i*7.05).toFixed(1)+','+(226-11*p[k]).toFixed(1)}).join(''),'class':k?'lb':'la',fill:'none','stroke-width':2.2,'stroke-linejoin':'round'},g)});
tx(g,302,218,'テレビ','A b','start');tx(g,302,238,'Web','B b','start');
S.ask=tx(q,180,284,'両方とも効果なし？','h');
// 場面2：雲を横軸に落とす
var c=S.c=el('g',{},svg);
S.zl=el('line',{x1:100,x2:100,y1:44,y2:262,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);tx(c,100,282,'0','b');
S.h0=tx(c,10,28,'横軸：テレビの係数','A b','start');S.h1=tx(c,10,28,'','D b','start');
S.dc=cloud(c,4.6,.6);S.df=cloud(c,4.6,.5);
el('line',{x1:10,x2:350,y1:262,y2:262,'class':'li','stroke-width':1.5},c);
S.pl=el('path',{'fill-opacity':.3,'stroke-width':2},c);S.br=el('line',{y1:262,y2:262,'stroke-width':6,'stroke-linecap':'round'},c);
S.rd=tx(c,350,64,'','','end');S.ro=[tx(c,350,86,'0をまたぐ','b','end'),tx(c,350,86,'0をまたがない','b','end')];
S.no=tx(c,350,291,'2.3 と 1.7 を真の値とした計算例','s','end');
// 場面3・4：左は動かし方、右は推定値の雲
var g=S.g=el('g',{},svg);
tx(g,86,28,'1日ごとの広告費','b');tx(g,268,28,'係数の推定値','b');
el('path',{d:'M12,42V194H162M196,42V194H346',fill:'none','class':'li','stroke-width':1.3},g);
[[162,'end'],[346,'end']].forEach(function(r){tx(g,r[0],211,'テレビ →','A',r[1])});
[[12],[196]].forEach(function(r){tx(g,r[0],211,'↑ Web','B','start')});
S.in=cloud(g,4.4,.6);S.ad=el('path',{'class':'la',fill:'none','stroke-width':6,'stroke-linecap':'round'},g);
S.el=el('ellipse',{'class':'ld','stroke-width':1.6,fill:'none','stroke-dasharray':'4 3'},g);
S.out=cloud(g,4.4,.6);tx(g,346,52,'点線：95%の範囲','s','end');
S.sr=el('g',{},g);tx(S.sr,12,244,'相関','b','start');el('line',{x1:20,x2:150,y1:270,y2:270,'class':'li','stroke-width':4,'stroke-linecap':'round','stroke-opacity':.4},S.sr);
S.kb=el('circle',{cy:270,r:9,'class':'fd'},S.sr);S.rv=tx(S.sr,48,245,'','h','start');
S.a0=tx(g,86,250,'いつもどおり20日','b');S.a1=tx(g,86,250,'テレビだけ動かす20日','A b');S.a2=tx(g,86,272,'を足すと','');S.a3=tx(g,86,291,'（Webは平均のまま）','s');
tx(g,268,244,'テレビの係数の標準誤差','b');S.se=tx(g,268,271,'','D h');S.cmp=tx(g,268,291,'いつもどおりなら 1.46','s');
// 場面5
var e=S.e=el('g',{},svg),K=21,ox=128,oy=186,E=S.mul(S.z,2.5641,-2.4359,2.5641);
el('path',{d:'M14,'+oy+'H350M'+ox+',20V290',fill:'none','class':'li','stroke-width':1.3},e);tx(e,ox-8,oy+18,'0','s','end');
tx(e,350,oy-8,'テレビの係数','A','end');tx(e,ox+8,30,'Webの係数','B','start');
var cx=ox+2.3*K,cy=oy-1.7*K;cloud(e,4.6,.38).setAttribute('d',S.dots(E.map(function(p){return[cx+K*p[0],cy-K*p[1]]})));
S.l=H.arrow(e,'i');S.l2=H.arrow(e,'i');S.s=el('line',{'class':'ld','stroke-width':7,'stroke-linecap':'round'},e);S.cc=[cx,cy,K];[S.l,S.l2].forEach(function(a){a.g.lastChild.setAttribute('style','fill:var(--sub)')});
S.t5=el('g',{},e);tx(S.t5,206,72,'合計 4.0 ± 1.0','D h','start');tx(S.t5,206,94,'はっきりわかる','D b','start');
S.t6=el('g',{},e);tx(S.t6,14,246,'内訳は','h','start');tx(S.t6,14,268,'あいまい','b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,k;
op(S.q,1-s(t,5.3,5.8));op(S.c,io(t,5.8,6.3,15.3,15.8));op(S.g,io(t,15.8,16.3,29.8,30.2));op(S.e,s(t,30.2,30.7));
// 場面1
S.ci.forEach(function(o,i){k=s(t,.4+.8*i,1.4+.8*i);op(o.g,s(t,.2+.8*i,.6+.8*i));o.l.setAttribute('x1',S.X1(o.c-3.14*k));o.l.setAttribute('x2',S.X1(o.c+3.14*k))});
op(S.sp,s(t,2.2,2.8));op(S.ask,s(t,3.6,4.2));
// 場面2
if(t>5.2&&t<16){
var L=s(t,11,13.4),V=2.5641,CV=-2.4359,n=Math.round(150*s(t,6,8)),D=Math.cos(Math.atan(L)),N=Math.sin(Math.atan(L));
var P=S.mul(S.z.slice(0),V,CV,V).slice(0,n).map(function(p){return[100+30*(2.3+p[0]+L*(1.7+p[1])),124-12*(p[1]*D-p[0]*N)]});
S.dc.setAttribute('d',S.dots(P)||'M0,0');
var f=s(t,8.3,9.5);S.df.setAttribute('d',S.dots(P.map(function(p){return[p[0],p[1]+(260-p[1])*f*f]}))||'M0,0');op(S.df,io(t,8.2,8.3,9.3,9.9));
var m=2.3+1.7*L,sd=Math.sqrt(V*(1+L*L)+2*L*CV),u=s(t,8.9,9.8),A=30*u/sd;
S.pl.setAttribute('d',H.curve(function(x){var z=((x-100)/30-m)/sd;return 262-A*Math.exp(-z*z/2)},Math.max(10,100+30*(m-3.6*sd)),Math.min(350,100+30*(m+3.6*sd)),60)+'V262z');
k=L>.03?'d':'a';S.pl.setAttribute('class','f'+k+' l'+k);S.br.setAttribute('class','l'+k);op(S.pl,u>0?1:0);
S.br.setAttribute('x1',100+30*(m-1.96*sd*u));S.br.setAttribute('x2',100+30*(m+1.96*sd*u));op(S.br,u>0?1:0);
S.rd.textContent=m.toFixed(1)+' ± '+(1.96*sd).toFixed(1);S.rd.setAttribute('class',(L>.03?'D':'A')+' h');op(S.rd,s(t,9.4,9.9));
op(S.ro[0],io(t,9.7,10.2,11,11.4));op(S.ro[1],s(t,13.3,13.8));S.h1.textContent='横軸：'+(L>.995?'テレビ＋Web の係数の合計':'テレビの係数 ＋ '+L.toFixed(2)+'×Webの係数');op(S.h0,1-s(t,10.9,11.2));op(S.h1,s(t,11.2,11.6))}
// 場面3・4
if(t>15.4&&t<30.6){
var r=.95*s(t,17.2,20.8);
S.in.setAttribute('d',S.dots(S.mul(S.w,1,r,1).map(function(p){return[88+27*p[0],120-27*p[1]]})));
// 足す20日：いつもどおり → テレビだけ（ほかは平均のまま）
var a=s(t,23.6,24.4),b=s(t,25.8,27.4),U=S.mul(S.n,1,.95,1),o=U.map(function(p,i){return[p[0],i]}).sort(function(x,y){return x[0]-y[0]}),Q=[];
o.forEach(function(v,j){var p=U[v[1]],h=(j-9.5)/Math.sqrt(33.25);Q.push([p[0]+(h-p[0])*b,p[1]*(1-b)])});
S.ad.setAttribute('d',S.dots(Q.map(function(p){return[88+27*p[0],120-27*p[1]]})));op(S.ad,a);
// 1日あたり S=10万円、σ=50万円
var s1=100,s2=100,s3=100*r;Q.forEach(function(p){s1+=a*p[0]*p[0];s2+=a*p[1]*p[1];s3+=a*p[0]*p[1]});
var d=s1*s2-s3*s3,v1=25*s2/d,v2=25*s1/d,c=-25*s3/d,K=15;
S.out.setAttribute('d',S.dots(S.mul(S.z,v1,c,v2).map(function(p){return[270+K*p[0],120-K*p[1]]})));
k=Math.sqrt((v1-v2)*(v1-v2)/4+c*c);var th=.5*Math.atan2(2*c,v1-v2)*180/Math.PI;
S.el.setAttribute('rx',2.45*K*Math.sqrt((v1+v2)/2+k));S.el.setAttribute('ry',2.45*K*Math.sqrt((v1+v2)/2-k));S.el.setAttribute('transform','translate(270 120) rotate('+(-th).toFixed(2)+')');
S.se.textContent=Math.sqrt(v1).toFixed(2);S.rv.textContent=r.toFixed(2);S.kb.setAttribute('cx',20+130*r);
op(S.sr,1-s(t,22.8,23.2));op(S.a0,io(t,23.2,23.7,25.6,25.9));op(S.a1,s(t,25.9,26.3));op(S.a3,s(t,25.9,26.3));op(S.a2,s(t,23.2,23.7));op(S.cmp,s(t,27.3,27.8))}
// 場面5
k=s(t,30.8,31.8);var h=s(t,31.8,32.6),c=S.cc,w=1.96*2.2361*c[2]*Math.SQRT1_2*k,z=1.96*.3581*c[2]*Math.SQRT1_2*h;
S.l.set(c[0],c[1],c[0]+w,c[1]+w);S.l2.set(c[0],c[1],c[0]-w,c[1]-w);S.s.setAttribute('x1',c[0]-z);S.s.setAttribute('y1',c[1]+z);S.s.setAttribute('x2',c[0]+z);S.s.setAttribute('y2',c[1]-z);
[S.l,S.l2].forEach(function(a){op(a.g,k>.05?1:0)});op(S.s,h>0?1:0);
op(S.t6,s(t,31.4,31.9));op(S.t5,s(t,32.3,32.9))}});
/* aria: 約34秒のアニメーション。前日差を足していくと途中の日の重みが打ち消し合い、1日目と30日目だけが残る。データを何度も取り直すと、傾きの標準誤差は前日差の平均が0.49件、最小二乗が0.21件。不偏な重みを変えて動かすと標準誤差は谷の形になり、谷底が最小二乗になる。 */
Teaser.start({day:175,bounds:[0,5.3,13.6,21.6,29.6,34],gate:4.9,
captions:[
'1日に何件ずつ増えている？ <span class="A">前日差29個の平均</span>と、<span class="D">最小二乗の傾き</span>。精度は同じくらい？',
'<span class="A">前日差</span>を足していくと、途中の日は<span style="white-space:nowrap">＋1と−1</span>で打ち消し合う。残るのは<b>最初と最後の2日だけ</b>。',
'30日ぶんを何度も取り直すと、<span class="A">2日だけ</span>の傾きは大きくぶれる。<span class="D">最小二乗</span>は全部の日を使う。',
'不偏になる重みの付け方は無数にある。でも標準誤差は谷の形になり、<span class="D">最小二乗</span>が谷底。',
'誤差が<b>平均0・等分散・無相関</b>なら、データに重みを掛けて足す不偏推定で<span class="D">最小二乗</span>に勝てるものはない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,N=30;
var X=S.X=function(d){return 20+11*(d-1)},Y=S.Y=function(v){return 152-1.2*v}; // 日、件数
S.c0=[];for(i=0;i<N;i++)S.c0.push((i-14.5)/2247.5);
// 取り直し：真の傾き2件/日、日々のぶれの標準偏差10件
var r=H.rng(367);S.R=[];for(k=0;k<300;k++){var y=[],b=0;for(i=0;i<N;i++){var e=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());y.push(12+2*i+10*e);b+=S.c0[i]*y[i]}
 S.R.push({y:y,m:y.reduce(function(a,c){return a+c})/N,b:b,a:(y[N-1]-y[0])/(N-1)})}
k=S.R[299];S.R[299]=S.R[190];S.R[190]=k; // 最後に見せる組は2本の傾きの差が見えるもの
// データの図（場面1〜3）
var g=S.g=el('g',{},svg);el('line',{x1:10,x2:350,y1:160,y2:160,'class':'li','stroke-width':1.3},g);
S.yl=tx(g,10,28,'1日の問い合わせ件数','b','start');
S.df=el('path',{'class':'la',fill:'none','stroke-width':1.8,'stroke-linejoin':'round'},g);
S.la=el('line',{'class':'la','stroke-width':3.5,'stroke-linecap':'round'},g);S.lb=el('line',{'class':'ld','stroke-width':3.5,'stroke-linecap':'round'},g);
S.p=[];for(i=0;i<N;i++)S.p.push(el('circle',{cx:X(i+1),r:3.6,style:'fill:var(--sub)'},g));
S.hi=[0,1].map(function(){return el('circle',{r:6.5,'class':'fa'},g)});
S.d1=tx(g,20,178,'1日目','s');S.d1.setAttribute('x',26);S.d30=tx(g,333,178,'30日目','s');
var q=S.q=el('g',{},svg);
S.qa=tx(q,180,214,'前日差29個の平均','A b');S.qb=tx(q,180,240,'最小二乗の傾き','D b');S.qc=tx(q,180,276,'精度は同じくらい？','h');
// 場面2：足した前日差の重み
var w=S.w=el('g',{},svg);el('line',{x1:10,x2:350,y1:236,y2:236,'class':'li','stroke-width':1.3},w);
S.wb=[];for(i=0;i<N;i++)S.wb.push(el('rect',{x:X(i+1)-4,width:8,'class':'fa'},w));
S.wn=tx(w,180,264,'','b');S.wm=tx(w,34,262,'−1','A b','start');S.wp=tx(w,0,204,'＋1','A b');S.wz=tx(w,180,264,'途中の28日は、重み 0','b');
S.wt=tx(w,180,290,'各日の件数に掛かる重み','s');
// 場面3：傾きの山
var s=S.s=el('g',{},svg);S.B=function(v){return 180+84*(v-2)};S.hs=[['A','a',232,'前日差の平均','0.49件'],['D','d',290,'最小二乗','0.21件']].map(function(z){
 el('line',{x1:10,x2:350,y1:z[2],y2:z[2],'class':'li','stroke-width':1.3},s);var o={y:z[2],b:[]};
 for(var j=0;j<34;j++)o.b.push(el('rect',{x:S.B(.3+.1*j)+.4,width:7.6,'class':'f'+z[1],'fill-opacity':.6},s));
 tx(s,10,z[2]-10,z[3],z[0]+' b','start');o.t=el('g',{},s);tx(o.t,350,z[2]-27,'標準誤差','s','end');tx(o.t,350,z[2]-6,z[4],z[0]+' h','end');return o});
S.cn=tx(s,350,28,'','b','end');
el('line',{x1:S.B(2),x2:S.B(2),y1:187,y2:290,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},s);tx(s,180,180,'傾きの推定値（点線：真の値 2件）','s');
// 場面4・5：重みと谷
var v=S.v=el('g',{},svg);S.vt=tx(v,10,28,'30日ぶんの重み','b','start');el('line',{x1:10,x2:350,y1:92,y2:92,'class':'li','stroke-width':1.3},v);
S.vb=[];for(i=0;i<N;i++)S.vb.push(el('rect',{x:X(i+1)-4,width:8},v));
var U=S.U=function(x){return 180+330*x},V=S.V=function(se){return 262-330*(se-.21094)};
el('path',{d:H.curve(function(x){return V(Math.sqrt(.0444938+Math.pow((x-180)/330,2)))},24,336,80),'class':'li',fill:'none','stroke-width':3},v);
S.fl=el('line',{x1:10,x2:350,y1:270,y2:270,'class':'ld','stroke-width':1.5,'stroke-dasharray':'4 4'},v);
S.vl=tx(v,180,290,'これより下はない','D b');
S.mk=el('circle',{r:9},v);S.nm=tx(v,180,160,'','b');S.se=tx(v,180,184,'','h');S.sl=tx(v,180,204,'傾きの標準誤差（件）','s');
// 重みの候補：両端だけ、最小二乗、上旬と下旬、でたらめ
var c=S.c0,ends=c.map(function(_,i){return i==0?-1/29:i==29?1/29:0}),third=c.map(function(_,i){return i<10?-.005:i>19?.005:0});
function wild(seed,size){var r=H.rng(seed),d=c.map(function(){return r()-.5}),m=0,b=0,n=0;d.forEach(function(x){m+=x/N});d=d.map(function(x){return x-m});d.forEach(function(x,i){b+=x*(i-14.5)/2247.5});d=d.map(function(x,i){return x-b*(i-14.5)});d.forEach(function(x){n+=x*x});return d.map(function(x,i){return c[i]+x*size/Math.sqrt(n)})}
S.K=[[ends,'前日差の平均','A',-1],[c,'最小二乗','D',1],[third,'上旬と下旬の差','B',1],[wild(3,.032),'でたらめな重み','',1],[c,'最小二乗','D',1]];
// まとめ
S.ax=el('g',{},v);tx(S.ax,10,244,'横＝最小二乗の','s','start');tx(S.ax,10,260,'重みとの差','s','start');
S.pin=el('g',{},v);[[-.4398,.4877,'前日差','0.49','A','start',14],[.0743,.2236,'上旬と下旬','0.22','B','start',18]].forEach(function(z,i){
 el('circle',{cx:U(z[0]),cy:V(z[1]),r:7,'class':i?'fb':'fa'},S.pin);tx(S.pin,U(z[0])+z[6],V(z[1])+(i?7:-2),z[2]+' '+z[3],z[4]+' b',z[5])});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y,i,k,N=30;
op(S.g,1-s(t,21.4,21.8));S.yl.textContent=t<13.7?'1日の問い合わせ件数':'1日の件数（ぶれの標準偏差10件）';op(S.q,1-s(t,5,5.5));op(S.w,io(t,5.4,5.9,13.3,13.7));op(S.s,io(t,13.7,14.2,21.4,21.8));op(S.v,s(t,21.8,22.3));
if(t<22){
// 何組目のデータか。最初の4組はゆっくり
var n=t<14.3?0:t<17.1?1+Math.floor((t-14.3)/.7):Math.min(300,Math.round(5+295*Math.pow(s(t,17.1,20.2),1.8))),c=S.R[Math.max(0,n-1)],y=c.y;
var two=s(t,11.6,12.4)*(1-s(t,13.6,14)),f3=s(t,13.7,14.2);
S.p.forEach(function(p,i){p.setAttribute('cy',Y(y[i]).toFixed(1));op(p,s(t,.2+.03*i,.5+.03*i)*(1-.7*two*(i>0&&i<29?1:0)))});
// 前日差の折れ線
var m=t<5.3?29*s(t,1.6,2.8):0,d='M'+X(1)+','+Y(y[0]);
// 場面2：足した個数。最初の3個はゆっくり
var j=t<6.3?0:t<9?Math.floor((t-6.3)/.9)+s((t-6.3)%.9,0,.6):3+26*s(t,9,11.5);if(t>=5.5)m=j;
for(i=1;i<=Math.floor(m);i++)d+='L'+X(i+1)+','+Y(y[i]).toFixed(1);
k=Math.floor(m);if(k<29){i=m-k;d+='L'+X(k+1+i).toFixed(1)+','+(Y(y[k])+(Y(y[k+1])-Y(y[k]))*i).toFixed(1)}
S.df.setAttribute('d',d);op(S.df,(t<5.5?1-s(t,5,5.5):1-.75*two)*(1-f3));
// 2日だけを結ぶ線と最小二乗の直線
var z=t<13.7?s(t,11.8,12.7):1;S.la.setAttribute('x1',X(1));S.la.setAttribute('y1',Y(y[0]));S.la.setAttribute('x2',X(1)+(X(30)-X(1))*z);S.la.setAttribute('y2',Y(y[0])+(Y(y[29])-Y(y[0]))*z);op(S.la,z>0?1:0);
z=t<5.5?s(t,2.8,3.6):1;var b0=c.m-14.5*c.b;S.lb.setAttribute('x1',X(1));S.lb.setAttribute('y1',Y(b0));S.lb.setAttribute('x2',X(1)+(X(30)-X(1))*z);S.lb.setAttribute('y2',Y(b0+29*c.b*z));op(S.lb,(z>0?1:0)*(1-s(t,5,5.5)+f3));
S.hi.forEach(function(h,i){h.setAttribute('cx',X(i?30:1));h.setAttribute('cy',Y(y[i?29:0]).toFixed(1));op(h,Math.max(two,f3))});
op(S.qa,s(t,1.6,2.1));op(S.qb,s(t,2.8,3.3));op(S.qc,s(t,3.9,4.4));
if(t<13.9){
// 重み：k 個目の前日差は、k 日目に −1、k+1 日目に ＋1
k=Math.floor(j);i=j-k;S.wb.forEach(function(b,q){var v=(q==0?-Math.min(1,j):0)+(q>0?(q==k?1-i:q==k+1?i:0):0),h=26*Math.abs(v);b.setAttribute('height',h.toFixed(1));b.setAttribute('y',(v>0?236-h:236).toFixed(1))});
S.wn.textContent='前日差を '+Math.round(j)+'個 足した';op(S.wn,io(t,5.9,6.4,11.6,11.9));op(S.wm,s(t,6.6,7));S.wp.setAttribute('x',X(1+j));op(S.wp,s(t,6.6,7));op(S.wz,s(t,11.9,12.4));
}
if(t>13.5){
// 場面3
var B=[[],[]];S.hs.forEach(function(o,q){for(i=0;i<34;i++)B[q].push(0)});for(i=0;i<n;i++){B[0][Math.floor((S.R[i].a-.3)*10)]++;B[1][Math.floor((S.R[i].b-.3)*10)]++}
var u=Math.min(6,36/Math.max.apply(null,B[1].concat(1)));
S.hs.forEach(function(o,q){o.b.forEach(function(e,i){var h=(B[q][i]||0)*u;e.setAttribute('height',h.toFixed(1));e.setAttribute('y',(o.y-h).toFixed(1))});op(o.t,s(t,19.8+.3*q,20.3+.3*q))});
S.cn.textContent=n+'回目';op(S.cn,n>0?1:0);
}}
if(t>21.7){
// 場面4：重みを連続的に変える
var T=[[22.9,24.6],[25.2,25.8],[26.4,27.2],[27.8,28.6]],a=0;T.forEach(function(p){a+=s(t,p[0],p[1])});k=Math.min(3,Math.floor(a));i=a-k;
var P=S.K[k],Q=S.K[k+1],w=P[0].map(function(v,q){return v+(Q[0][q]-v)*i}),dd=0,vv=0;w.forEach(function(v,q){vv+=v*v;dd+=Math.pow(v-S.c0[q],2)});
var se=10*Math.sqrt(vv),x=(k==0?-1:1)*10*Math.sqrt(dd),M=i<.5?P:Q,mid=i>.02&&i<.98;
S.vb.forEach(function(b,q){var h=1600*Math.abs(w[q]);b.setAttribute('height',h.toFixed(1));b.setAttribute('y',(w[q]>0?92-h:92).toFixed(1));b.setAttribute('class',M[2]?'f'+M[2].toLowerCase():'');b.setAttribute('style',M[2]?'':'fill:var(--sub)')});
S.mk.setAttribute('cx',S.U(x));S.mk.setAttribute('cy',S.V(se));S.mk.setAttribute('class',M[2]?'f'+M[2].toLowerCase():'');S.mk.setAttribute('style',M[2]?'':'fill:var(--sub)');
S.nm.textContent=M[1];S.nm.setAttribute('class',M[2]+' b');op(S.nm,mid?.25:1);S.se.textContent=se.toFixed(2);S.se.setAttribute('class',M[2]+' h');
op(S.ax,s(t,22.2,22.7));op(S.fl,s(t,24.5,25));op(S.vl,s(t,24.5,25));op(S.pin,s(t,29.8,30.6))}}});
/* aria: 約34秒のアニメーション。30日ぶんの売上に、無関係な乱数の変数を1つずつ足して回帰すると、当てはめの線が点に近づいて残差が縮み、決定係数は0.69まで上がる。30個の方向のうち21個を当てはめが使うので、残差平方和は30ではなく9で割ると誤差の分散に合う。 */
Teaser.start({day:176,bounds:[0,5.4,14.6,22.6,29.6,34],gate:5,
captions:[
'30日の<span class="A">売上</span>を20個の変数で回帰。<span class="D">決定係数</span>は0.69。売上の動きの7割を説明できた、良いモデル？',
'変数を、売上と<b>無関係な乱数</b>に替えて1つずつ足す。それでも<span class="B">残差</span>は縮み、<span class="D">決定係数</span>は0.69へ。',
'<span class="D">係数</span>1つが、方向を1つ使い切る。<span class="B">残差</span>に残るのは9方向ぶん。だから30でなく<b>9で割る</b>。',
'9でなく30で割ると、標準誤差が縮む。無関係な変数が「効果あり」となる誤りは、5%のつもりで<b>31%</b>。',
'誤差の分散を偏りなく推定するには、<span class="B">残差</span>の2乗の和を<b>「日数−<span class="D">係数の数</span>」</b>で割る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,n=30,X=S.X=function(i){return 20+11.03*i},Y=S.Y=function(v){return 132-32*v};
// 売上（平均0・標準偏差1の正規乱数30個）と、20個の変数を1つずつ足した当てはめ値
function gen(r){return function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())}}
var N=gen(H.rng(25)),y=S.y=[],m=0;for(i=0;i<n;i++){y.push(N());m+=y[i]/n}
var sst=0;y.forEach(function(v){sst+=(v-m)*(v-m)});
function fits(seed){var N=gen(H.rng(seed)),Q=[y.map(function(){return 1/Math.sqrt(n)})],f=y.map(function(){return m}),F=[f],R=[0];
for(k=0;k<20;k++){var x=y.map(function(){return N()}),l=0,c=0,r=0;
Q.forEach(function(q){var c=0;q.forEach(function(v,i){c+=v*x[i]});x=x.map(function(v,i){return v-c*q[i]})});
x.forEach(function(v){l+=v*v});l=Math.sqrt(l);x=x.map(function(v){return v/l});x.forEach(function(v,i){c+=v*y[i]});
f=f.map(function(v,i){return v+c*x[i]});f.forEach(function(v,i){r+=(y[i]-v)*(y[i]-v)});Q.push(x);F.push(f);R.push(1-r/sst)}
return{F:F,R:R}}
S.f1=fits(1018);S.f2=fits(1061);
// 場面1・2・5：売上の点と当てはめの線
var g=S.g=el('g',{},svg);S.st=[];S.sg=el('g',{},g);
for(i=0;i<n;i++)S.st.push(el('line',{x1:X(i),x2:X(i),y1:Y(y[i]),'class':'lb','stroke-width':3,'stroke-opacity':.6},S.sg));
S.ln=el('path',{'class':'ld',fill:'none','stroke-width':2.5,'stroke-linejoin':'round'},g);
y.forEach(function(v,i){el('circle',{cx:X(i),cy:Y(v),r:4.2,'class':'fa'},g)});
var q=S.q=el('g',{},svg);tx(q,14,28,'変数20個：曜日・天気・広告 など','b','start');
S.q1=tx(q,14,240,'売上','A b','start');S.q2=el('g',{},q);tx(S.q2,54,240,'当てはめ','D b','start');tx(S.q2,268,241,'決定係数','','end');tx(S.q2,346,243,'0.69','D h','end');
S.q3=tx(q,180,280,'7割を説明できた？　まだ言えない？','b');
var c=S.c=el('g',{},svg);S.sl=[];S.nt=tx(c,14,28,'','b','start');
for(i=0;i<20;i++)S.sl.push(el('rect',{x:146+10.1*i,y:17,width:8,height:13,rx:2,'class':'fd'},c));
tx(c,14,240,'決定係数','D b','start');S.r2=tx(c,346,243,'','D h','end');tx(c,84,240,'（1組の例）','s','start');
el('rect',{x:14,y:252,width:332,height:9,rx:3,style:'fill:var(--line)'},c);S.rb=el('rect',{x:14,y:252,height:9,rx:3,'class':'fd'},c);
S.av=el('g',{},c);el('line',{x1:14+332*20/29,x2:14+332*20/29,y1:249,y2:270,'class':'li','stroke-width':2},S.av);
tx(S.av,14+332*20/29,286,'乱数でも平均 20/29 ＝ 0.69','b');
// 場面3：30個の方向
var w=S.w=el('g',{},svg);S.bk=[];tx(w,14,26,'30日 ＝ 30個の方向（ノイズの2乗はどれも平均 σ²）','s','start');
S.w1=el('g',{},w);tx(S.w1,14,58,'当てはめに使う（係数の数）','D b','start');S.n1=tx(S.w1,346,60,'','D h','end');
tx(w,14,167,'残差に残る','B b','start');S.n2=tx(w,346,170,'','B h','end');
S.rd=el('g',{},w);tx(S.rd,14,208,'÷ 30','b','start');S.d2=tx(S.rd,14,240,'','B b','start');
S.b1=el('rect',{x:84,y:196,height:15,style:'fill:var(--sub)','fill-opacity':.6},S.rd);S.b2=el('rect',{x:84,y:228,height:15,'class':'fb'},S.rd);
S.v1=tx(S.rd,346,210,'','b','end');S.v2=tx(S.rd,346,242,'','B h','end');
el('line',{x1:264,x2:264,y1:188,y2:256,'class':'li','stroke-width':1.8,'stroke-dasharray':'4 3'},S.rd);tx(S.rd,264,272,'真の σ²','b');
tx(S.rd,14,290,'残差の2乗の和の期待値を、割り算した値','s','start');
var b=S.b=el('g',{},svg);for(i=0;i<n;i++)S.bk.push(el('rect',{x:15.5+11*i,width:9,rx:2},b));
// 場面4：推定値÷標準誤差（n で割ったとき）の分布
var e=S.e=el('g',{},svg);S.U=function(v){return 180+31*v};
tx(e,14,26,'無関係な変数の「推定値 ÷ 標準誤差」','b','start');S.et=tx(e,14,48,'','s','start');
S.ar=el('path',{style:'fill:var(--ink)','fill-opacity':.45},e);S.cv=el('path',{'class':'li',fill:'none','stroke-width':3},e);
el('line',{x1:10,x2:350,y1:206,y2:206,'class':'li','stroke-width':1.5},e);
[-1.96,1.96].forEach(function(v){el('line',{x1:S.U(v),x2:S.U(v),y1:92,y2:206,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},e);tx(e,S.U(v),224,(v<0?'−':'')+'1.96','b')});tx(e,180,224,'0','s');
tx(e,60,150,'「効果あり」','b');tx(e,300,150,'「効果あり」','b');
tx(e,14,266,'誤って「効果あり」','b','start');S.pc=tx(e,176,268,'','h','start');tx(e,346,266,'つもりは 5%','s','end');S.p9=tx(e,14,290,'9 で割れば 8%。残りのずれは t 分布で直す（Day 178）','s','start');
// 場面5
var z=S.z=el('g',{},svg);
tx(z,15+11*21/2,242,'係数 21（切片＋変数20）','D b');tx(z,15+11*25.5,242,'残り 9','B b');
tx(z,180,278,'σ² の推定 ＝ 残差の2乗の和 ÷ 9','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,V=function(x){return x.toFixed(1)};
// 当てはめ（見えない場面の計算は省く）
var gv=t<14.9||t>29.7,ev=t>22.7&&t<29.9,one=t<5.7,last=t>25,k=one||last?20:20*s(t,7.2,12.8),D=one?S.f1:S.f2,a=Math.min(19,Math.floor(k)),u=k-a;u=u*u*(3-2*u);
var fl=one?s(t,2.2,3):1,d='',r=0;
if(gv)S.st.forEach(function(e,i){var v=D.F[a][i]*(1-u)+D.F[a+1][i]*u,y=S.Y(v);e.setAttribute('y2',V(y));d+=(i?'L':'M')+V(S.X(i))+','+V(y)});
if(gv)S.ln.setAttribute('d',d);r=D.R[a]*(1-u)+D.R[a+1]*u;
var sw=one?1-s(t,5.3,5.7):s(t,5.7,6.3);op(S.ln,fl*sw);op(S.sg,one?0:sw);
op(S.g,1-s(t,14.4,14.8)+s(t,29.9,30.5));S.g.setAttribute('transform',last?'translate(0,-26)':'');
op(S.q,1-s(t,5.3,5.7));op(S.q2,s(t,2.4,3.1));op(S.q3,s(t,3.6,4.2));
op(S.c,H.io(t,5.8,6.3,14.4,14.8));S.nt.textContent='乱数の変数 '+Math.round(k)+'個';
if(t<15)S.sl.forEach(function(e,i){op(e,.15+.85*Math.max(0,Math.min(1,k-i)))});
S.r2.textContent=D.R[Math.round(k)].toFixed(2);S.rb.setAttribute('width',V(332*r));op(S.av,s(t,12.8,13.4));
// 30個の方向
op(S.w,H.io(t,14.9,15.4,22.4,22.8));op(S.b,H.io(t,14.9,15.4,22.4,22.8)+s(t,29.9,30.5));
var p=last?21:21*s(t,16.2,20),up=0;
if(t>14.8)S.bk.forEach(function(e,i){var f=Math.max(0,Math.min(1,p-i));f=f*f*(3-2*f);if(f>.5)up++;e.setAttribute('y',V(last?194:118-50*f));e.setAttribute('height',28);e.setAttribute('class',f>.5?'fd':'fb')});
S.n1.textContent=up;S.n2.textContent=30-up;op(S.w1,s(t,16,16.4));
S.b1.setAttribute('width',V(180*(30-p)/30));S.b2.setAttribute('width',180);S.d2.textContent='÷ 残り'+(30-up);
S.v1.textContent=((30-up)/30).toFixed(2)+'σ²';S.v2.textContent='1.00σ²';op(S.rd,s(t,15.4,16));
// 分布：√(n/(n−p))×(自由度 n−p の t 分布)
op(S.e,H.io(t,22.8,23.3,29.4,29.8));op(S.z,s(t,30.4,31));if(!ev)return;
var j=1+19*s(t,24.4,27.4),nu,c,C;
function set(j){nu=29-j;c=Math.sqrt(30/nu);C=(1-1/(4*nu)+1/(32*nu*nu)+5/(128*nu*nu*nu))/Math.sqrt(2*Math.PI)/c}
function f(x){x/=c;return C*Math.pow(1+x*x/nu,-(nu+1)/2)}
function Yy(x){return 206-330*f(x)}
var A=0;set(Math.round(j));for(i=0;i<50;i++)A+=f(1.96*(i+.5)/50)*1.96/50; // 数字は、書いてある変数の個数での値
set(j);op(S.p9,s(t,27.6,28.1));
S.cv.setAttribute('d',H.curve(function(x){return Yy((x-180)/31)},12,348,64));
var l=H.curve(function(x){return Yy((x-180)/31)},12,S.U(-1.96),16),R=H.curve(function(x){return Yy((x-180)/31)},S.U(1.96),348,16);
S.ar.setAttribute('d',l+'V206H12z'+R+'V206H'+S.U(1.96).toFixed(1)+'z');
S.pc.textContent=Math.round(100*(1-2*A))+'%';S.et.textContent='30日、変数'+Math.round(j)+'個、誤差は正規分布。30 で割った場合'}});
/* aria: 約34秒のアニメーション。広告費と気温の2本の矢印の角度だけを変えると、単独の決定係数は40%と30%のままなのに、両方を入れた決定係数は70%から44%や99.8%へ変わる。直角のときだけ足し算が合い、自由度の合計もデータの数とちょうど一致する。 */
Teaser.start({day:177,bounds:[0,5.4,15.6,23,29.8,34],gate:5,
captions:[
'売上の変動を、<span class="A">広告費</span>だけの回帰で40%、<span class="B">気温</span>だけで30%説明できた。<span class="D">両方</span>入れると何%？',
'<span class="A">広告費</span>と<span class="B">気温</span>の相関で、2本の角度が変わる。<span class="D">両方</span>の決定係数は、44%にも99.8%にもなる。',
'直角なら、自由度の合計は日数とぴったり同じ。<b>直角でないと余る</b>。同じ方向を二重に数えたしるし。',
'相関があると、<b>入れる順番</b>で内訳が変わる。「40%は<span class="A">広告</span>、30%は<span class="B">気温</span>」とは言えない。',
'<b>平方和も自由度も、足し算が合えば</b>各部分は直交。データが独立で等分散の正規分布なら、互いに独立。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 場面1
var q=S.q=el('g',{},svg);S.qb=[['広告費だけ',40,'a','A',54],['気温だけ',30,'b','B',112],['両方',0,'d','D',170]].map(function(r){var g=el('g',{},q),y=r[4];
tx(g,14,y+17,r[0],r[3]+' b','start');el('rect',{x:98,y:y,width:184,height:24,rx:3,style:'fill:var(--line)'},g);
var b=el('rect',{x:98,y:y,width:0,height:24,rx:3,'class':'f'+r[2]},g);tx(g,346,y+19,r[1]?r[1]+'%':'？',r[3]+' h','end');return{g:g,b:b,w:1.84*r[1]}});
tx(q,98,36,'決定係数（売上の変動を説明した割合）','s','start');
tx(q,14,222,'どちらも売上と正の相関','s','start');S.qm=tx(q,180,262,'70%？　もっと小さい？　もっと大きい？','b');
// 場面2・5：平面の中の矢印。円の半径＝売上の変動全体（長さ1）
var g=S.g=el('g',{},svg);S.L=150;
S.ci=el('path',{'class':'li',fill:'none','stroke-width':1.4,'stroke-dasharray':'3 4'},g);
S.ct=tx(g,354,66,'円：変動の100%','s','end');
S.pa=el('path',{'class':'ld',fill:'none','stroke-width':1.8,'stroke-dasharray':'5 4'},g);
S.ax=el('path',{'class':'li',fill:'none','stroke-width':1.2,'stroke-opacity':.6},g);
S.ra=el('path',{'class':'li',fill:'none','stroke-width':1.6},g);
S.d=H.arrow(g,'d');S.a=H.arrow(g,'a');S.b=H.arrow(g,'b');
S.la=tx(g,0,0,'広告費 40%','A b');S.lb=tx(g,0,0,'気温 30%','B b');
var m=S.m=el('g',{},g);S.rt=tx(m,14,26,'','b','start');
tx(m,14,254,'両方','D b','start');S.r2=tx(m,346,257,'','D h','end');
el('rect',{x:52,y:242,width:220,height:14,rx:3,style:'fill:var(--line)'},m);S.rb=el('rect',{x:52,y:242,height:14,rx:3,'class':'fd'},m);
S.mk=el('g',{},m);el('line',{x1:206,x2:206,y1:238,y2:262,'class':'li','stroke-width':2},m);tx(m,206,278,'40＋30','s');
tx(m,14,294,'矢印の長さの2乗 ＝ 決定係数','s','start');
// 場面3：自由度を数える（30日）
var w=S.w=el('g',{},svg);S.wt=tx(w,180,28,'','b');
S.wa=H.arrow(w,'a');S.wb=H.arrow(w,'b');
S.bk=[];for(i=0;i<32;i++)S.bk.push(el('rect',{x:14+10.2*i,y:166,width:8.4,height:26,rx:2},w));S.bk.forEach(function(b,i){if(i==1||i==2)b.setAttribute('class',i==1?'fa':'fb');else b.setAttribute('style',i>29?'fill:var(--ink)':'fill:var(--sub);fill-opacity:'+(i?.35:.8))});
S.lg=el('g',{},w);tx(S.lg,14,152,'全体平均 1','s','start');tx(S.lg,98,152,'広告費 1','A b','start');tx(S.lg,178,152,'気温 1','B b','start');S.nr=tx(S.lg,244,152,'','b','start');
S.sg=el('g',{},w);
S.fr=el('path',{d:'M12.5,160V200H319.5V160','class':'li',fill:'none','stroke-width':2},w);tx(w,166,218,'データは30日ぶん','s');
S.sm=tx(S.sg,14,254,'','h','start');S.sh=tx(S.sg,346,254,'','h','end');tx(S.sg,14,284,'残り ＝ 全体 − 平均 − 広告費の分 − 気温の分','s','start');
// 場面4：入れる順番
var o=S.o=el('g',{},svg);tx(o,14,28,'相関 0.6 のとき、増えた決定係数','b','start');
S.od=[[84,'広告費 → 気温'],[180,'気温 → 広告費']].map(function(r,k){var g=el('g',{},o),y=r[0];tx(g,14,y-10,r[1]+' の順','b','start');
var u={g:g,b:[0,1].map(function(j){return el('rect',{y:y,height:32,'class':'f'+(j===k?'a':'b')},g)}),t:[tx(g,0,y+51,'',(k?'B':'A')+' b','start'),tx(g,0,y+51,'',(k?'A':'B')+' b','start')]};return u});
S.ol=el('path',{d:'M223,78V122M223,174V218','class':'ld',fill:'none','stroke-width':3},o);S.ot=tx(o,180,272,'合計はどちらも 44%','D b');
// 場面5
var z=S.z=el('g',{},svg);tx(z,14,28,'広告費と気温の相関 0（直角）のとき','b','start');tx(z,180,262,'40% ＋ 30% ＝ 70%','D h');tx(z,180,288,'自由度も 1 ＋ 1 ＋ 1 ＋ 27 ＝ 30','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},P=Math.PI,r1=Math.sqrt(.4),r2=Math.sqrt(.3);
op(S.q,1-s(t,5.3,5.7));S.qb.forEach(function(r,i){op(r.g,s(t,.2+i,.8+i));r.b.setAttribute('width',V(r.w*s(t,.4+i,1.4+i)))});op(S.qm,s(t,3.2,3.8));
// 角度：相関 0 → 0.6 → −0.3
var end=t>25,rho=end?0:.6*s(t,8,9.8)-.9*s(t,11.4,13.6),th=Math.acos(rho),L=S.L,ox=170,oy=end?204:205;
var ux=[1,0],vx=[Math.cos(th),Math.sin(th)],yy=(r2-rho*r1)/Math.sin(th),R=r1*r1+yy*yy;
var X=function(x){return ox+L*x},Y=function(y){return oy-L*y};
op(S.g,H.io(t,5.8,6.3,15.4,15.8)+s(t,30,30.6));op(S.m,end?0:1);
var d='',i;for(i=0;i<=60;i++){var a=-.06*P+1.12*P*i/60;d+=(i?'L':'M')+V(X(Math.cos(a)))+','+V(Y(Math.sin(a)))}S.ci.setAttribute('d',d);
S.ax.setAttribute('d','M'+V(X(0))+','+V(Y(0))+'H'+V(X(1))+'M'+V(X(0))+','+V(Y(0))+'L'+V(X(vx[0]))+','+V(Y(vx[1])));
S.a.set(X(0),Y(0),X(r1),Y(0));S.b.set(X(0),Y(0),X(r2*vx[0]),Y(r2*vx[1]));S.d.set(X(0),Y(0),X(r1),Y(yy));
S.pa.setAttribute('d','M'+V(X(r1))+','+V(Y(0))+'L'+V(X(r1))+','+V(Y(yy))+'L'+V(X(r2*vx[0]))+','+V(Y(r2*vx[1])));
S.la.setAttribute('x',V(X(r1/2)));S.la.setAttribute('y',V(oy+20));
S.lb.setAttribute('x',V(X(r2*vx[0]/2-.27*vx[1])));S.lb.setAttribute('y',V(Y(r2*vx[1]/2+.27*vx[0])+5));
S.ra.setAttribute('d','M'+(ox+13)+','+oy+'v-13h-13');op(S.ra,Math.abs(rho)<.005?1:0);
S.rt.textContent='広告費と気温の相関 '+(rho<-.005?'−':'')+Math.abs(rho).toFixed(1)+'　角度 '+Math.round(th*180/P)+'°';
S.r2.textContent=(R>.99?(100*R).toFixed(1):Math.round(100*R))+'%';S.rb.setAttribute('width',V(220*R));
// 自由度：相関が0でなくなると「残り」が27から29に増える
var h=s(t,18.8,20.2),q=.6*h,e=Math.acos(q),n=q>=.05?32:30;
op(S.w,H.io(t,15.9,16.4,22.8,23.2));S.wt.textContent='広告費と気温の相関 '+q.toFixed(1)+(q<.05?'（直角）':'');
S.wa.set(140,126,230,126);S.wb.set(140,126,140+78*Math.cos(e),126-78*Math.sin(e));
S.bk.forEach(function(b,i){var a=i<n?s(t,16.4+.05*i,16.7+.05*i):0;op(b,i>29&&i<n?1:a)});op(S.lg,s(t,17.4,18));
S.nr.textContent='残り '+(n-3);S.sm.textContent='1＋1＋1＋'+(n-3)+' ＝ '+n;S.sh.textContent=n>30?(n-30)+'つ余る':'ぴったり';op(S.sg,s(t,17.6,18.2));
// 入れる順番：2本目は単独のときの幅から、重なりを除いた幅へ縮む
op(S.o,H.io(t,23.3,23.8,29.6,30));var R0=100*(.7-1.2*r1*r2)/.64,U=4.7,z0=14;
S.od.forEach(function(o,k){var b=t<20?0:23.8+k*2.1,w1=k?30:40,w2=k?40:30,c=w2+(R0-w1-w2)*s(t,b+1,b+1.8),g1=s(t,b,b+.4),g2=s(t,b+.4,b+.8);
op(o.g,s(t,b-.3,b+.1));o.b[0].setAttribute('x',z0);o.b[0].setAttribute('width',V(U*w1*g1));o.b[1].setAttribute('x',V(z0+U*w1+1));o.b[1].setAttribute('width',V(Math.max(0,U*c*g2-1)));
o.t[0].setAttribute('x',z0);o.t[0].textContent=(k?'気温 ':'広告費 ')+w1+'%';o.t[1].setAttribute('x',z0+U*w1);var z1=t>b+1.4;o.t[1].textContent=(k?'広告費':'気温')+(z1?' ＋'+Math.round(R0-w1)+'%':'だけなら '+w2+'%');op(o.t[1],z1?s(t,b+1.7,b+2):g2*(1-s(t,b+.9,b+1.2)))});
op(S.ol,s(t,27.8,28.3));op(S.ot,s(t,27.8,28.3));
op(S.z,s(t,30.6,31.2))}});
/* aria: 約32秒のアニメーション。旧プラン40人と新プラン10人の売上の点に直線を当て、縦のずれの2乗の合計が最小になるまで動かすと、直線は2つの平均を通って止まる。傾きは平均の差8と同じで、t 値も p値も2標本 t 検定と一致する。2群のばらつきを共通とみなす弱点も同じ。 */
Teaser.start({day:178,bounds:[0,5.5,14,20.5,27.5,32],gate:5.1,
captions:[
'同じ売上データで、同僚は<b>2標本 t 検定</b>、あなたは「新なら1、旧なら0」の列で<b>回帰</b>。p値はどれくらいずれる？',
'縦のずれの2乗の合計が最小になるように<span class="D">直線</span>を動かすと、<b>2つの平均</b>を通るところで止まる。',
'横に1進むと上がる高さ、つまり<span class="D">傾き</span>が<span class="D">平均の差8</span>。標準誤差も同じ式で、p値は<b>まったくずれない</b>。',
'弱点も同じで、両群に<b>共通の幅</b>を当てている。この例は、群ごとの幅で測ると5%で有意でなくなる。',
'等分散の2標本 t 検定は、<b>0と1の列を1本入れた回帰</b>の、<span class="D">係数</span>の t 検定。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,X0=S.X0=112,X1=S.X1=250,Y=S.Y=function(v){return 158-4*(v-50)};
var o=S.o=[36.5,39.3,40.8,41.8,42.7,43.4,44.1,44.7,45.2,45.7,46.2,46.6,47.1,47.5,47.9,48.3,48.7,49.1,49.4,49.8,50.2,50.6,50.9,51.3,51.7,52.1,52.5,52.9,53.4,53.8,54.3,54.8,55.3,55.9,56.6,57.3,58.2,59.2,60.7,63.5],
oj=[-18,-12,13,4,-18,-3,-1,-15,10,-17,-5,1,-3,4,10,20,-10,6,9,-9,-22,21,-9,-8,17,4,-1,12,-21,9,-6,-18,7,19,-13,6,-9,11,10,-12],
w=S.w=[33.1,42.3,47.8,52.2,56.1,59.9,63.8,68.2,73.7,82.9],wj=[14,2,8,-12,-5,7,15,-14,10,-5];S.oj=oj;S.wj=wj;
// ばらつきの幅（平均±標準偏差）
S.b0=el('rect',{x:X0-30,width:60,'class':'fa','fill-opacity':.2},svg);S.b1=el('rect',{x:X1-30,width:60,'class':'fb','fill-opacity':.2},svg);
el('line',{x1:60,x2:300,y1:236,y2:236,'class':'li','stroke-width':1.2},svg);
tx(svg,X0,254,'旧プラン 40人','A b');tx(svg,X1,254,'新プラン 10人','B b');
S.r0=el('path',{'class':'la','stroke-width':1,'stroke-opacity':.55,fill:'none'},svg);S.r1=el('path',{'class':'lb','stroke-width':1.4,'stroke-opacity':.7,fill:'none'},svg);
S.d=el('g',{},svg);
o.forEach(function(v,i){el('circle',{cx:X0+oj[i],cy:Y(v),r:3,'class':'fa'},S.d)});w.forEach(function(v,i){el('circle',{cx:X1+wj[i],cy:Y(v),r:3.6,'class':'fb'},S.d)});
// 直線と、各群に当てている高さ
var L=S.L=el('g',{},svg);S.ln=el('line',{'class':'ld','stroke-width':3.5,'stroke-linecap':'round'},L);
S.p0=el('line',{x1:X0-27,x2:X0+27,'class':'ld','stroke-width':3.5,'stroke-linecap':'round'},L);S.p1=el('line',{x1:X1-22,x2:X1+22,'class':'ld','stroke-width':3.5,'stroke-linecap':'round'},L);
S.m=el('g',{},svg);tx(S.m,80,Y(50)+5,'平均50','A b','end');S.m1=tx(S.m,284,Y(58)+3,'平均58','B b','start');
// 傾き
S.k=el('g',{},svg);S.h=el('line',{x1:X0,x2:X0,y1:Y(50),y2:Y(50),'class':'li','stroke-width':1.8,'stroke-dasharray':'5 4'},S.k);
S.v=el('line',{x1:X1,x2:X1,'class':'ld','stroke-width':6},S.k);S.kt=[tx(S.k,(X0+X1)/2+8,Y(50)+18,'横に 1',''),tx(S.k,284,Y(50)+5,'縦に 8','D b','start')];
// 場面1
var q=S.q=el('g',{},svg);S.q1=tx(q,12,34,'同僚：2標本 t 検定　p＝？','b','start');S.q2=tx(q,12,62,'あなた：0と1の列で回帰　p＝？','b','start');
S.q3=el('g',{},q);tx(S.q3,X0,272,'列の値 0','s');tx(S.q3,X1,272,'列の値 1','s');
// 場面2：ずれの合計
S.g=el('g',{},svg);tx(S.g,12,30,'縦のずれの2乗の合計','','start');S.n=tx(S.g,12,58,'','h','start');
S.bar=el('rect',{x:12,y:68,height:9,rx:2,style:'fill:var(--sub)'},S.g);S.min=tx(S.g,82,58,'← 最小','b','start');
tx(S.g,180,282,'縦は1人あたり売上（千円）。群の中の横の位置は無意味','s');
// 場面3
var a=S.a=el('g',{},svg);S.a1=tx(a,12,30,'同僚：平均の差 8 ÷ 2.99','','start');S.a2=tx(a,12,54,'あなた：傾き 8 ÷ 2.99','','start');
S.a3=tx(a,12,84,'t＝2.68','D h','start');S.a4=tx(a,180,284,'p値はどちらも 0.010','b h');
// 場面4
var c=S.c=el('g',{},svg);S.c0=tx(c,12,30,'両群に共通の幅（標準偏差）','b','start');S.c1=tx(c,12,30,'群ごとの幅（標準偏差）','b','start');
S.se=tx(c,12,54,'','','start');S.t=tx(c,12,82,'','D h','start');
S.s0=tx(c,76,Y(50)+5,'','A b','end');S.s1=tx(c,288,Y(58)+5,'','B b','start');
S.pa=tx(c,180,284,'p＝0.010','h');S.pb=tx(c,180,284,'p＝0.13（ウェルチ）','h');
// 場面5
S.e=el('g',{},svg);tx(S.e,12,40,'傾き ＝ 平均の差','D h','start');tx(S.e,12,66,'t＝2.68 も p＝0.010 も同じ','b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,Y=S.Y,A=function(e,o){for(var k in o)e.setAttribute(k,typeof o[k]==='number'?o[k].toFixed(1):o[k])};
op(S.q,1-s(t,5.4,5.9));op(S.q1,s(t,.6,1.2));op(S.q2,s(t,1.9,2.5));op(S.q3,s(t,1.9,2.5));
// 左右の高さ l, r を動かす → 2乗の合計は 3429＋40(l−50)²＋10(r−58)²
var l=61-15*s(t,7,8.4)+4*s(t,8.4,9.3),r=44+22*s(t,9.6,11)-8*s(t,11,11.9);
A(S.ln,{x1:S.X0,x2:S.X1,y1:Y(l),y2:Y(r)});A(S.p0,{y1:Y(l),y2:Y(l)});A(S.p1,{y1:Y(r),y2:Y(r)});op(S.L,s(t,5.7,6.3)*(1-.65*H.io(t,20.6,21.2,27.4,28)));
var v=3429+40*(l-50)*(l-50)+10*(r-58)*(r-58),d='',i;
for(i=0;i<40;i++)d+='M'+(S.X0+S.oj[i])+','+Y(S.o[i]).toFixed(1)+'V'+Y(l).toFixed(1);S.r0.setAttribute('d',d);
for(d='',i=0;i<10;i++)d+='M'+(S.X1+S.wj[i])+','+Y(S.w[i]).toFixed(1)+'V'+Y(r).toFixed(1);S.r1.setAttribute('d',d);
var rr=H.io(t,6.1,6.7,13.8,14.3);op(S.r0,rr);op(S.r1,rr);
op(S.g,H.io(t,5.9,6.4,13.8,14.3));S.n.textContent=Math.round(v);S.bar.setAttribute('width',(v/3429*46).toFixed(1));op(S.min,s(t,12,12.5));
op(S.m,H.io(t,12,12.6,20.4,20.9)+s(t,27.9,28.5));
op(S.d,1-.6*H.io(t,14.2,14.8,20.4,21)-.6*s(t,27.6,28.2));
// 傾きの三角形
var k=s(t,14.6,15.5),u=s(t,15.5,16.4);op(S.k,H.io(t,14.3,14.7,20.3,20.8)+s(t,28,28.6));
S.h.setAttribute('x2',S.X0+(S.X1-S.X0)*k);A(S.v,{y1:Y(50),y2:Y(50+8*u)});op(S.kt[0],k);op(S.kt[1],u);
op(S.a,H.io(t,14.2,14.6,20.3,20.8));op(S.a1,s(t,16.5,17));op(S.a2,s(t,17,17.5));op(S.a3,s(t,17.7,18.2));op(S.a4,s(t,18.4,18.9));
// ばらつきの幅：共通 √(3429/48) → 旧6・新15
var m=s(t,22.8,24.6),sp=Math.sqrt(3429/48),s0=sp+(6-sp)*m,s1=sp+(15-sp)*m,se=Math.sqrt(s1*s1/10+s0*s0/40),c=H.io(t,20.8,21.4,27.3,27.8);
A(S.b0,{y:Y(50+s0),height:8*s0});A(S.b1,{y:Y(58+s1),height:8*s1});op(S.b0,c);op(S.b1,c);op(S.c,c);
S.s0.textContent='±'+s0.toFixed(1);S.s1.textContent='±'+s1.toFixed(1);S.se.textContent='標準誤差 '+se.toFixed(2);S.t.textContent='t＝'+(8/se).toFixed(2);
op(S.c0,1-s(t,22.6,23));op(S.c1,s(t,23,23.4));op(S.pa,1-s(t,22.6,23));op(S.pb,s(t,24.6,25.1));
op(S.e,s(t,28.2,28.9))}});
/* aria: 約33秒のアニメーション。改装の前後の2本の直線を、切片だけ、傾きだけそろえても残差平方和はほとんど増えないが、両方そろえて1本にすると約1470増える。切片の差はデータのない広告費0円での差なので幅が広く、比べる場所を30万円へ動かすと差がはっきりする。まとめて調べる F は7.35で棄却される。 */
Teaser.start({day:179,bounds:[0,5.5,15,22.5,29,33.5],gate:5.1,
captions:[
'広告費と来客数の直線は、改装の<span class="A">前</span>と<span class="B">後</span>で切片の差も傾きの差も有意でない。変わっていない？',
'<b>片方だけ</b>そろえても残差平方和はほとんど増えない。<b>両方</b>そろえて1本にすると急に増える。',
'切片の<span class="D">差</span>は、データのない「0円の日」での差だから幅が広い。30万円の日なら差が見える。',
'そろえた条件1つあたりの増えを、誤差の大きさで割ったのが <span class="D">F</span>。<b>両方まとめて</b>なら棄却。',
'<b>1つずつなら0でもよい</b>ことと、<b>2つ同時に0</b>は、別の仮説。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,X=S.X=function(x){return 30+7.6*x},Y=S.Y=function(v){return 246-1.24*(v-98)};
// 場面1：2つの t 値の棒（2.028 で有意）
var q=S.q=el('g',{},svg),T=function(v){return 24+130*v};
tx(q,24,36,'前：100 ＋ 3.0 × 広告費','A b','start');tx(q,24,62,'後：103 ＋ 3.3 × 広告費','B b','start');
S.tb=[[128,'切片の差 3',3/Math.sqrt(200*(1/20+900/665))],[190,'傾きの差 0.3',.3/Math.sqrt(200/665)]].map(function(r){
 var g=el('g',{},q);tx(g,24,r[0]-10,r[1],'','start');el('rect',{x:24,y:r[0],width:T(2.028)-24,height:16,rx:3,style:'fill:var(--line)'},g);
 return{g:g,v:r[2],b:el('rect',{x:24,y:r[0],height:16,rx:3,'class':'fd'},g),t:tx(g,150,r[0]-10,'','D b','start')}});
S.th=el('g',{},q);el('line',{x1:T(2.028),x2:T(2.028),y1:112,y2:216,'class':'li','stroke-width':1.8,'stroke-dasharray':'5 4'},S.th);tx(S.th,348,234,'2.03 を超えたら5%で有意','s','end');
S.qq=tx(q,180,274,'2本は同じ直線？','h');
// 直線の図
var g=S.g=el('g',{},svg);
S.z=el('rect',{x:X(20),y:32,width:X(40)-X(20),height:220,style:'fill:var(--line)','fill-opacity':.45},g);tx(g,X(30),26,'データのある範囲','s');
el('line',{x1:X(0),x2:340,y1:252,y2:252,'class':'li','stroke-width':1.2},g);
[0,20,30,40].forEach(function(v){tx(g,X(v),268,''+v,'s')});tx(g,X(0)-8,288,'1日の広告費（万円）　縦は来客数','s','start');
S.pt=el('g',{'opacity':.55},g);
[[-1.5,8.8,5.7,5.6,14.2,-13.6,-7.8,-14.8,-2.9,8,-2.1,2.9,-20.8,-.7,-11.1,15.3,6.6,7.2,-2.8,3.8],[13.9,.7,-1.5,3.1,-3.6,-3.7,0,-6,12.6,-17.8,12.9,-6.1,-5.3,-15.8,-.8,-2.4,2.9,-6.7,1,22.7]].forEach(function(e,k){
 e.forEach(function(r,i){var x=20.5+i;el('circle',{cx:X(x).toFixed(1),cy:Y((k?103+3.3*x:100+3*x)+r).toFixed(1),r:2.6,'class':k?'fb':'fa'},S.pt)})});
S.l2=el('line',{'class':'lb','stroke-linecap':'round'},g);S.l1=el('line',{'class':'la','stroke-width':3,'stroke-linecap':'round'},g);
S.n1=tx(g,X(40)+5,0,'前','A b','start');S.n2=tx(g,X(40)+5,0,'後','B b','start');
// 場面2
var a=S.a=el('g',{},svg);S.how=['直線2本（制約なし）','切片だけそろえる','傾きだけそろえる','両方そろえて1本に'].map(function(s){return tx(a,14,40,s,'b','start')});
tx(a,14,68,'残差平方和の増え','','start');S.inc=tx(a,14,96,'','D h','start');S.bar=el('rect',{x:14,y:106,height:10,rx:2,'class':'fd'},a);
// 場面3：比べる場所
var c=S.c=el('g',{},svg);S.cl=el('line',{y1:140,y2:252,'class':'ld','stroke-width':1.6,'stroke-dasharray':'4 4'},c);S.cd=el('line',{'class':'ld','stroke-width':6},c);
S.cx=tx(c,14,36,'','b','start');S.cn=tx(c,14,60,'','D b','start');S.D=function(v){return 74+1.6*v};
el('line',{x1:S.D(0),x2:S.D(0),y1:72,y2:104,'class':'li','stroke-width':1.5},c);tx(c,S.D(0),120,'差 0','s');tx(c,104,120,'棒は95%区間','s','start');
S.ci=el('line',{y1:86,y2:86,'class':'ld','stroke-width':4,'stroke-linecap':'round'},c);S.cp=el('circle',{cy:86,r:6,'class':'fd'},c);
// 場面4：F の棒
var f=S.f=el('g',{},svg);S.F=function(v){return 20+41*v};
tx(f,20,34,'F ＝ 1条件あたりの増え ÷ 誤差の大きさ','b','start');
S.fr=[[84,'切片だけ',9/(2*(1/20+900/665))/100,4.113],[146,'傾きだけ',.09*665/2/100,4.113],[208,'両方まとめて',1469.925/2/100,3.259]].map(function(r){
 var g=el('g',{},f);tx(g,20,r[0]-9,r[1],'b','start');var o={v:r[2],y:r[0],b:el('rect',{x:20,y:r[0],height:20,'class':'fd'},g),t:tx(g,130,r[0]-9,'','D b','start')};
 el('line',{x1:S.F(r[3]),x2:S.F(r[3]),y1:r[0]-3,y2:r[0]+26,'class':'li','stroke-width':2.2},g);if(r[0]==84)tx(g,S.F(4.113)+7,r[0]+15,'超えたら5%で棄却','s','start');o.g=g;return o});
S.gr=el('path',{style:'stroke:var(--bg)','stroke-width':1.6,d:[1,2,3,4,5,6,7].map(function(i){return'M'+S.F(i)+',208v20'}).join('')},S.fr[2].g);
S.f1=tx(f,20,250,'1目盛り＝誤差の大きさ 1つぶん','s','start');S.f2=tx(f,180,284,'7.35 ＞ 3.26（p＝0.002）','h');
// 場面5
var e=S.e=el('g',{},svg);tx(e,14,40,'切片の差は0でもよい','','start');tx(e,14,64,'傾きの差は0でもよい','','start');S.e2=el('g',{},e);tx(S.e2,14,98,'両方0はだめ','D h','start');tx(S.e2,14,122,'F＝7.35','D b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,A=function(e,o){for(var k in o)e.setAttribute(k,typeof o[k]==='number'?o[k].toFixed(1):o[k])},i;
op(S.q,1-s(t,5.4,5.9));
S.tb.forEach(function(r,i){var k=s(t,1+i*1.2,2+i*1.2);op(r.g,s(t,.7+i*1.2,1.2+i*1.2));r.b.setAttribute('width',(130*r.v*k).toFixed(1));r.t.textContent='t＝'+(r.v*k).toFixed(2)});
op(S.th,s(t,.7,1.2));op(S.qq,s(t,3.6,4.2));
// 直線の状態：制約つきの最小二乗解をつなぐ。w1=切片をそろえる, w2=傾きをそろえる, w3=両方
var w1=H.io(t,7.2,8.2,9.5,10),w2=H.io(t,10,10.9,12,12.4),w3=H.io(t,12.4,13.6,14.9,15.6),h=1.5*(30/665)/(1/20+900/665);
var a1=100+1.5*w1-4.5*w2+1.5*w3,b1=3-h*w1+.15*w2+.15*w3,a2=103-1.5*w1+4.5*w2-1.5*w3,b2=3.3+h*w1-.15*w2-.15*w3;
var q=function(a,b,A0,B0){var m=a+30*b-A0-30*B0;return 20*m*m+665*(b-B0)*(b-B0)},inc=q(a1,b1,100,3)+q(a2,b2,103,3.3);
A(S.l1,{x1:X(0),x2:X(40),y1:Y(a1),y2:Y(a1+40*b1)});A(S.l2,{x1:X(0),x2:X(40),y1:Y(a2),y2:Y(a2+40*b2),'stroke-width':3+6*w3});
S.n1.setAttribute('y',(Y(a1+40*b1)+9).toFixed(1));S.n2.setAttribute('y',(Y(a2+40*b2)-1-7*w3).toFixed(1));
op(S.g,H.io(t,5.8,6.4,22.3,22.8)+s(t,29.3,29.9));
op(S.a,H.io(t,6.2,6.8,14.8,15.2));
op(S.how[0],1-s(t,7,7.3));op(S.how[1],H.io(t,7.3,7.6,9.5,9.8));op(S.how[2],H.io(t,9.9,10.2,12,12.2));op(S.how[3],s(t,12.3,12.6));
S.inc.textContent='＋'+inc.toFixed(0);S.bar.setAttribute('width',(.1*inc).toFixed(1));
// 比べる場所 x0：差 3＋0.3x0、標準誤差 √{200(1/20＋(x0−30)²/665)}
var x0=30*s(t,17.6,20),d=3+.3*x0,se=Math.sqrt(200*(1/20+(x0-30)*(x0-30)/665)),c=H.io(t,15.6,16.2,22.3,22.8);op(S.c,c);
A(S.cl,{x1:X(x0),x2:X(x0)});A(S.cd,{x1:X(x0),x2:X(x0),y1:Y(100+3*x0),y2:Y(103+3.3*x0)});
S.cx.textContent='広告費 '+x0.toFixed(0)+'万円の日の差';S.cn.textContent=d.toFixed(0)+'人（t＝'+(d/se).toFixed(2)+'）';
A(S.ci,{x1:S.D(d-2.028*se),x2:S.D(d+2.028*se)});A(S.cp,{cx:S.D(d)});
// F
op(S.f,H.io(t,22.8,23.3,28.8,29.3));
S.fr.forEach(function(r,i){var k=s(t,[23.3,24,24.8][i],[23.8,24.5,26.4][i]);op(r.g,s(t,[22.9,23.6,24.4][i],[23.3,24,24.8][i]));r.b.setAttribute('width',(41*r.v*k).toFixed(1));r.t.textContent='F＝'+(r.v*k).toFixed(2)});
op(S.gr,s(t,26.2,26.6));op(S.f1,s(t,26.2,26.6));op(S.f2,s(t,26.8,27.3));
op(S.e,s(t,29.6,30.2));op(S.e2,s(t,30.6,31.2))}});
/* aria: 約34秒のアニメーション。28日分の広告費と売上に、曜日ごとに高さの違う7本の平行線を当てると傾きは1.50。各曜日の点と線を平均が0の位置へずらすと7本は1本に重なり、傾きは1.50のまま変わらない。ただし自由に動ける数は26個ではなく20個で、正しい信頼区間は広がって0をまたぐ。 */
Teaser.start({day:180,bounds:[0,5.4,16,23,29.6,34],gate:5,
captions:[
'<span class="A">Aさん</span>は曜日ごとの平均を引いて単回帰。<span class="B">Bさん</span>は曜日の列も入れて重回帰。係数とp値は同じ？',
'<span class="B">Bさん</span>は、曜日ごとに高さの違う平行線。平均を引いて<span class="A">1点に重ねても</span>、<span class="D">傾き</span>は変わらない。',
'でも、引いたずれは曜日ごとに<b>合計0</b>。4つのうち1つは計算で決まるので、自由な数は28個もない。',
'残差の2乗和を、<span class="A">Aさんのソフト</span>は26で割る。正しい<span class="B">20</span>で割ると、信頼区間は0をまたぐ。',
'曜日平均を引いてから回帰しても、<span class="D">係数は同じ</span>。ただし<b>引いた平均の数だけ、自由度も減らす</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
var x=[12,9,11,7,14,22,18,8,5,10,14,13,24,18,6,7,15,11,16,23,17,9,11,10,7,13,21,17],y=[12,15,18,13,35,94,92,26,2,21,27,41,93,73,18,0,21,25,29,102,73,34,15,15,12,31,73,66],sxx=0,sxy=0,syy=0;
// 曜日ごとの平均とずれ
S.w=[0,1,2,3,4,5,6].map(function(k){var a=0,b=0,g={};for(j=0;j<4;j++){a+=x[k+7*j]/4;b+=y[k+7*j]/4}g.x=a;g.y=b;g.p=[0,1,2,3].map(function(j){var u=x[k+7*j]-a,v=y[k+7*j]-b;sxx+=u*u;sxy+=u*v;syy+=v*v;return[u,v]});
 var q=g.p.map(function(p){return p[0]});g.lo=Math.min.apply(0,q)-.6;g.hi=Math.max.apply(0,q)+.6;return g});
S.b=sxy/sxx;S.rss=function(b){return syy-2*b*sxy+b*b*sxx};
S.X=function(v){return 26+13.5*(v-4)};S.Y=function(v){return 264-2.05*v};
function cloud(p){return S.w.map(function(g,k){var c=el('g',{},p);return{l:el('line',{'class':'ld','stroke-width':3,'stroke-linecap':'round'},c),d:el('path',{fill:'none','stroke-width':7.5,'stroke-linecap':'round','stroke-opacity':k>4?.95:.5,style:'stroke:var(--ink)'},c)}})}
// k番目の曜日を、中心(cx,cy)・倍率(ax,ay)で描く
S.put=function(o,g,cx,cy,ax,ay,b,L){o.d.setAttribute('d',g.p.map(function(p){return'M'+(cx+ax*p[0]).toFixed(1)+','+(cy-ay*p[1]).toFixed(1)+'h0'}).join(''));
 var h=[g.lo*L,g.hi*L];o.l.setAttribute('x1',(cx+ax*h[0]).toFixed(1));o.l.setAttribute('y1',(cy-ay*b*h[0]).toFixed(1));o.l.setAttribute('x2',(cx+ax*h[1]).toFixed(1));o.l.setAttribute('y2',(cy-ay*b*h[1]).toFixed(1))};
var g=S.g=el('g',{},svg);
S.ax=el('g',{},g);el('path',{d:'M26,44V270H340','class':'li',fill:'none','stroke-width':1.5},S.ax);S.xl=tx(S.ax,340,288,'広告費（万円）','s','end');S.yl=tx(S.ax,20,34,'売上（万円）','s','start');
S.zr=el('path',{'class':'li',fill:'none','stroke-width':1.3,'stroke-dasharray':'4 4'},g);S.zl=tx(g,16,163,'ずれ 0','s','start');
S.C=cloud(g);
S.lw=tx(g,214,62,'土日','b','end');S.ld=tx(g,196,238,'平日','b','start');
S.r1=tx(g,36,28,'','b','start');S.r2=tx(g,36,54,'','D h','start');S.r3=tx(g,36,74,'','s','start');S.z2=tx(g,180,284,'曜日ごとの平均を引いたずれ（拡大）','s');
// 場面1の表
var q=S.q=el('g',{},svg);tx(q,268,234,'係数','s');tx(q,326,234,'p値','s');
tx(q,16,258,'A　平均を引いて単回帰','A b','start');tx(q,16,284,'B　曜日も入れて重回帰','B b','start');
S.qm=[[268,258,'A'],[326,258,'A'],[268,284,'B'],[326,284,'B']].map(function(r){return tx(q,r[0],r[1]+2,'？',r[2]+' h')});
// 場面3：28個のずれ
var c=S.c=el('g',{},svg),D=S.D=[];tx(c,180,30,'売上のずれ（曜日平均との差）28個','b');
S.w.forEach(function(g,k){var x0=11+49*k;g.p.forEach(function(p,j){var h=2.3*p[1],X=x0+11*j,o={k:k,j:j,h:h,x:X};o.r=el('rect',{x:X,width:8.5,'class':'fd'},c);if(j==3){o.r.setAttribute('class','');o.r.setAttribute('style','fill:var(--line);stroke:var(--sub)');o.r.setAttribute('stroke-dasharray','3 2')}D.push(o)});tx(c,x0+20.8,170,'月火水木金土日'[k],k>4?'b':'')});
el('line',{x1:6,x2:354,y1:100,y2:100,'class':'li','stroke-width':1.3},c);
S.m1=tx(c,11,196,'月：−10.5 ＋3.5 −4.5','','start');S.m2=tx(c,168,196,'＋11.5 ＝ 0','b','start');
S.f0=tx(c,14,234,'自由に動ける数','b','start');S.fn=tx(c,146,236,'','D h','start');S.fw=tx(c,190,234,'','s','start');
S.fa=tx(c,14,262,'Aさんのソフト','A','start');S.fA=tx(c,146,262,'28 − 2 ＝ 26','A b','start');S.fb=tx(c,14,288,'正しい自由度','B','start');S.fB=tx(c,146,288,'28 − 7 − 1 ＝ 20','B b','start');
// 場面4：自由度を 26 → 20 に変えたときの95%区間の半幅と p値（t 分布）
S.hw=[1.4729,1.505,1.5393,1.576,1.6155,1.6581,1.7042];S.p=[.0469,.0514,.0564,.0619,.068,.0747,.0822];
var e=S.e=el('g',{},svg),Z=S.Z=function(v){return 66+82*v};
el('path',{d:'M6,248H354','class':'li','stroke-width':1.3},e);el('path',{d:'M66,40V248','class':'li','stroke-width':2,'stroke-dasharray':'5 4'},e);
[0,1,2,3].forEach(function(v){tx(e,Z(v),266,''+v,v?'s':'b')});tx(e,354,288,'広告費1万円あたりの売上（万円）','s','end');tx(e,8,288,'横棒は95%信頼区間','s','start');
el('line',{x1:Z(S.b),x2:Z(S.b),y1:56,y2:248,'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 4'},e);tx(e,Z(S.b),46,'係数 1.50','D b');
function row(yy,c){var o={};o.l=el('line',{y1:yy,y2:yy,'class':'l'+c,'stroke-width':5,'stroke-linecap':'butt'},e);o.c=el('path',{'class':'l'+c,'stroke-width':3,fill:'none'},e);o.y=yy;el('circle',{cx:Z(S.b),cy:yy,r:7,'class':'fd'},e);return o}
S.ra=row(110,'a');S.rb=row(204,'b');S.ta=tx(e,78,86,'A：2乗和÷26','A b','start');S.tp=tx(e,348,86,'p＝0.047','A b','end');S.tb=tx(e,78,180,'','B b','start');S.tq=tx(e,348,180,'','B b','end');
// まとめ
var f=S.f=el('g',{},svg);S.F=[cloud(f),cloud(f)];
tx(f,92,28,'B 平行な7本','B b');tx(f,272,28,'A 重ねて1本','A b');tx(f,92,208,'傾き 1.50','D h');tx(f,182,208,'＝','h');tx(f,272,208,'傾き 1.50','D h');
S.fe=el('g',{},f);tx(S.fe,180,250,'自由度は、どちらも','');tx(S.fe,180,280,'28 − 7 − 1 ＝ 20','h');
S.w.forEach(function(g,k){S.put(S.F[0][k],g,18+7.6*(g.x-4),186-1.35*g.y,7.6,1.35,S.b,1);S.put(S.F[1][k],g,272,112,17,17*1.35/7.6,S.b,1)});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y,i;
op(S.g,1-s(t,15.6,16));op(S.q,1-s(t,5.3,5.7));op(S.c,io(t,16.1,16.6,22.6,23));op(S.e,io(t,23.1,23.6,29.2,29.6));op(S.f,s(t,29.7,30.3));
S.qm.forEach(function(e,i){op(e,s(t,2.2+.5*i,2.7+.5*i))});
// 場面1は縮めて上に、場面2で全面に
var m=s(t,5.4,6.1),k=.72+.28*m;
if(t<16.1){
if(S.k!==k){S.k=k;[S.xl,S.yl,S.lw,S.ld].forEach(function(e,i){e.setAttribute('style','font-size:'+((i<2?12.5:14)/k).toFixed(2)+'px')})}
S.g.setAttribute('transform','translate('+(46*(1-m)).toFixed(2)+','+(6*(1-m)).toFixed(2)+') scale('+k.toFixed(4)+')');
// 傾きを 5.23 → 0 → 1.50 と動かす
var b=5.2335-5.2335*s(t,7.4,9)+S.b*s(t,9.2,10.1),z=s(t,13.6,14.6);if(t>=10.1)b=S.b;
S.w.forEach(function(g,k){var u=s(t,10.9+.3*k,11.6+.3*k),cx=X(g.x)+(262-X(g.x))*u,cy=Y(g.y)+(208-Y(g.y))*u;
 S.put(S.C[k],g,cx+(180-262)*z*u,cy+(170-208)*z*u,13.5*(1+1.15*z),2.05*(1+1.15*z),b,1);op(S.C[k].l,s(t,6.4+.08*k,6.9+.08*k))});
var a=1-s(t,10.9,11.4),d=1-s(t,13.3,13.7);op(S.lw,1-s(t,12.2,12.6));op(S.ld,a);op(S.ax,d);op(S.zr,z);op(S.zl,z);op(S.z2,z);
S.zr.setAttribute('d','M16,170H344M180,92V262');op(S.yl,1-m);
var A=t>12.9;S.r1.textContent=A?'A：重ねた1本の傾き':'B：平行な7本に共通の傾き';S.r1.setAttribute('class',A?'A b':'B b');op(S.r1,s(t,6.4,6.9)*(1-s(t,12.5,12.8)+s(t,13,13.4)));
S.r2.textContent=(Math.abs(b)<.005?0:b).toFixed(2);op(S.r2,s(t,6.4,6.9));S.r3.textContent='残差の2乗和 '+Math.round(S.rss(b))+(t>=10.1?'（最小）':'');op(S.r3,io(t,7,7.4,12.5,12.9));
}
if(t>16&&t<23.1){
S.D.forEach(function(o){var T=o.k?(o.j<3?18.3+.06*o.k:18.9+.13*o.k):16.6+(o.j<3?.25*o.j:1),v=s(t,T,T+.4),h=o.h*v;o.r.setAttribute('height',Math.abs(h).toFixed(1));o.r.setAttribute('y',(h>0?100-h:100).toFixed(1));op(o.r,v>0?1:0)});
op(S.m1,s(t,17,17.4));op(S.m2,s(t,17.7,18.1));
var n=28;for(i=0;i<7;i++)if(t>(i?19+.13*i:17.9))n--;if(t>20.7)n--;S.fn.textContent=n;op(S.f0,s(t,16.5,17));op(S.fn,s(t,16.5,17));S.fw.textContent=n>21?'':n>20?'平均を7つ引いた':'さらに傾きで1つ';op(S.fw,n>20?s(t,19.9,20.2)*(1-s(t,20.4,20.65)):s(t,20.7,21));
op(S.fa,s(t,21.2,21.6));op(S.fA,s(t,21.2,21.6));op(S.fb,s(t,21.2,21.6));op(S.fB,s(t,21.2,21.6));
}
if(t>23&&t<29.7){// 区間
function R(o,w){var l=S.Z(S.b-w),r=S.Z(S.b+w);o.l.setAttribute('x1',l);o.l.setAttribute('x2',r);o.c.setAttribute('d','M'+l+','+(o.y-9)+'v18M'+r+','+(o.y-9)+'v18')}
var j=Math.max(0,Math.min(6,Math.floor((t-25)/.32))),q=Math.max(0,Math.min(6,(t-25)/.32)),j0=Math.floor(q),w=S.hw[j0]+(S.hw[Math.min(6,j0+1)]-S.hw[j0])*(q-j0);
R(S.ra,S.hw[0]*s(t,23.5,24.3));R(S.rb,w*s(t,24.2,24.9));op(S.tp,s(t,24,24.4));
S.tb.textContent=(j<6?'':'B：')+'2乗和÷'+(26-j);S.tq.textContent='p＝'+S.p[j].toFixed(3);op(S.tb,s(t,24.6,25));op(S.tq,s(t,24.6,25))}
op(S.fe,s(t,30.6,31.2))}});
/* aria: 約34秒のアニメーション。人数を100人から1万人に増やすと95%信頼区間は狭くなるが、本当の効果の100円ではなく600円へ狭まり、100円を含む割合は87%から27%、ほぼ0%へ下がる。500円のずれは来訪日数の差2.5日の分で、くじで配って差をなくすと区間は100円へ移る。 */
Teaser.start({day:181,bounds:[0,5.4,14.6,22.4,29.4,34],gate:5,
captions:[
'<span class="D">600円の差</span>が出た。でも、クーポンは来訪の多い人に届きやすい。人数を増やせば、<span class="B">本当の効果</span>に近づく？',
'人数を増やすと区間は狭くなる。でも狭まる先は、<span class="B">本当の100円</span>ではなく<span class="D">600円</span>。',
'届いた人は来訪が2.5日多い。1日200円なら、<span class="A">500円はクーポンと無関係</span>の差。',
'くじで配れば、<span class="A">来訪の差</span>は平均0。1万人の狭い区間が、<span class="B">本当の効果</span>へ移る。',
'人数を増やして消えるのは、ばらつきだけ。<span class="A">欠落変数の偏り</span>は、調整しなければ<b style="white-space:nowrap">何人でも残る</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,X=S.X=function(v){return 194+.13*(v-600)};
S.SD=2*Math.sqrt(200*200*9+3000*3000); // 差の標準誤差 ＝ SD/√n
function P(z){var k=1/(1+.2316419*Math.abs(z)),q=Math.exp(-z*z/2)/2.5066283*k*(.31938153+k*(-.356563782+k*(1.781477937+k*(-1.821255978+k*1.330274429))));return z>0?1-q:q}
S.cov=function(b,s){return P(1.96-b/s)-P(-1.96-b/s)};
// 場面1
var q=S.q=el('g',{},svg);
el('line',{x1:20,x2:236,y1:168,y2:168,'class':'li','stroke-width':1.5},q);
S.b0=el('rect',{x:44,width:58,style:'fill:var(--line)'},q);S.b1=el('rect',{x:152,width:58,style:'fill:var(--line)'},q);S.bd=el('rect',{x:152,width:58,'class':'fd','fill-opacity':.75},q);
tx(q,73,188,'届かなかった人','');tx(q,181,188,'届いた人','');S.gt=el('g',{},q);tx(S.gt,222,76,'＋600円','D h','start');tx(S.gt,222,98,'月の購入額の差','s','start');
S.n1=tx(q,20,34,'クーポンの効果は600円？','b','start');
S.ask=el('g',{},q);tx(S.ask,180,226,'95%信頼区間が、本当の効果を含む確率','b');
S.as=[['100人',72],['1000人',180],['1万人',288]].map(function(r){var g=el('g',{},q);tx(g,r[1],254,r[0],'');tx(g,r[1],282,'？','h');return g});
// 場面2・4：40回分の区間（推定値は正規分布の分位点に置く）
var c=S.c=el('g',{},svg);S.z=[];for(i=0;i<40;i++){var u=(i+.5)/40,lo=-4,hi=4,m;for(var k=0;k<30;k++){m=(lo+hi)/2;if(P(m)<u)lo=m;else hi=m}S.z.push(lo)}
S.bad=el('path',{'class':'ld',fill:'none','stroke-width':2.4},c);S.ok=el('path',{'class':'lb',fill:'none','stroke-width':2.4,'stroke-opacity':.8},c);
el('line',{x1:X(100),x2:X(100),y1:86,y2:262,'class':'lb','stroke-width':2.5},c);S.v6=el('line',{x1:X(600),x2:X(600),y1:86,y2:262,'class':'ld','stroke-width':1.6,'stroke-dasharray':'4 4'},c);
tx(c,X(100),280,'本当 100円','B b');S.t6=tx(c,X(600)+8,280,'見かけ 600円','D b','start');
S.n=tx(c,14,34,'','h','start');tx(c,346,28,'本当の100円を含む確率','B','end');S.pc=tx(c,346,54,'','h','end');tx(c,14,76,'40回くり返した場合の区間（低い順）','s','start');
S.dv=tx(c,14,56,'','A b','start');
// 場面3：来訪日数と購入額の平均
var g=S.g=el('g',{},svg),V=S.V=function(v){return 24+40*v},Y=S.Y=function(e){return 196-.155*e};
el('path',{d:'M50,30V258H352','class':'li',fill:'none','stroke-width':1.5},g);tx(g,352,276,'来訪日数 →','s','end');tx(g,56,28,'購入額の平均','s','start');
el('line',{x1:V(3.6),y1:Y(-80),x2:V(7.4),y2:Y(680),'class':'li','stroke-width':2.5},g);el('line',{x1:V(3.6),y1:Y(20),x2:V(7.4),y2:Y(780),'class':'lb','stroke-width':2.5},g);
tx(g,354,58,'クーポン','s','end');tx(g,326,79,'あり','B','start');tx(g,326,100,'なし','','start');
S.bs=el('line',{x1:V(4),y1:Y(0),y2:Y(0),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
S.sa=el('line',{'class':'la','stroke-width':7},g);S.sb=el('line',{'class':'lb','stroke-width':7},g);
el('circle',{cx:V(4),cy:Y(0),r:7,style:'fill:var(--sub)'},g);S.p1=el('circle',{r:7,'class':'fd'},g);
tx(g,V(4),Y(0)+31,'届かなかった人の平均','s');S.ta=tx(g,0,0,'','A b','start');S.tb=tx(g,0,0,'100円','B b','start');
S.dx=el('path',{'class':'la',fill:'none','stroke-width':2},g);S.dt=tx(g,0,0,'','A b');
S.eq=tx(g,180,294,'','b');S.h=tx(g,62,60,'見かけの差','D b','start');S.hv=tx(g,62,86,'','D h','start');
// まとめ：人数（対数）に対する区間の形
var f=S.e=el('g',{},svg),yy=function(p){return 60+92*(p-2)},L='',R='';for(i=0;i<=40;i++){var p=2+i/20,w=1.96*S.SD/Math.pow(10,p/2);L+=(i?'L':'M')+X(600-w).toFixed(1)+','+yy(p).toFixed(1);R='L'+X(600+w).toFixed(1)+','+yy(p).toFixed(1)+R}
el('path',{d:L+R+'z','class':'fd ld','fill-opacity':.2,'stroke-width':2},f);
el('line',{x1:X(600),x2:X(600),y1:60,y2:244,'class':'ld','stroke-width':1.6,'stroke-dasharray':'4 4'},f);el('line',{x1:X(100),x2:X(100),y1:44,y2:252,'class':'lb','stroke-width':3},f);
S.ar=H.arrow(f,'a');S.ae=tx(f,X(350)-1,214,'','A b');
[['100人',2],['1000人',3],['1万人',4]].forEach(function(r){tx(f,6,yy(r[1])+(r[1]>2?5:-7),r[0],'s','start')});
tx(f,X(100),272,'本当 100円','B b');tx(f,X(600)+8,272,'区間の行き先 600円','D b','start');tx(f,X(600),36,'95%信頼区間の幅','');S.e2=tx(f,222,226,'偏り 500円','A h','start');S.e3=tx(f,222,246,'200円 × 2.5日','A','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,V=S.V,Y=S.Y;
var L=t>18;op(S.q,1-s(t,5.3,5.7));op(S.c,io(t,5.8,6.3,14.2,14.6)+io(t,22.6,23.1,29,29.4));op(S.g,io(t,14.8,15.3,22.1,22.5));op(S.e,s(t,29.6,30.2));
if(t<5.8){var a=s(t,.2,1),b=s(t,1.1,1.9);S.b0.setAttribute('height',70*a);S.b0.setAttribute('y',168-70*a);S.b1.setAttribute('height',70*a);S.b1.setAttribute('y',168-70*a);S.bd.setAttribute('height',42*b);S.bd.setAttribute('y',98-42*b);op(S.gt,s(t,1.7,2.1));op(S.ask,s(t,2.4,2.9));S.as.forEach(function(e,i){op(e,s(t,2.9+.4*i,3.3+.4*i))})}
// 40本の区間
if(t<14.7||t>22.5&&t<29.5){
var lg=L?4:2+s(t,7.4,9.3)+s(t,10.4,12.4),n=Math.pow(10,lg),dl=L?2.5*(1-s(t,24.6,26.9)):2.5,se=S.SD/Math.sqrt(n),c=100+200*dl,ok='',bad='';
S.z.forEach(function(z,i){var m=c+se*z,l=m-1.96*se,r=m+1.96*se,d='M'+Math.max(6,X(l)).toFixed(1)+','+(92+4.2*i).toFixed(1)+'H'+Math.min(354,X(r)).toFixed(1);if(l<=100&&r>=100)ok+=d;else bad+=d});
S.ok.setAttribute('d',ok||'M0,0');S.bad.setAttribute('d',bad||'M0,0');
var p=100*S.cov(200*dl,se);S.pc.textContent=p<.5?'ほぼ0%':Math.round(p)+'%';S.pc.setAttribute('class',p<50?'D h':'B h');
var r=lg<=2?100:lg>=4?10000:lg===3?1000:Math.round(n/10)*10;S.n.textContent=r>=1e4?'1万人':r+'人';
S.dv.textContent='来訪の差 '+dl.toFixed(1)+'日';op(S.dv,L?1:0);}
// 来訪の差を 0 → 2.5日
if(t>14.6&&t<22.6){
var d=2.5*s(t,16.9,19.6),x=V(4+d),y0=Y(0),y1=Y(200*d),y2=Y(200*d+100);
S.bs.setAttribute('x2',x+8);S.sa.setAttribute('x1',x);S.sa.setAttribute('x2',x);S.sa.setAttribute('y1',y0);S.sa.setAttribute('y2',y1);S.sb.setAttribute('x1',x);S.sb.setAttribute('x2',x);S.sb.setAttribute('y1',y1);S.sb.setAttribute('y2',y2);
S.p1.setAttribute('cx',x);S.p1.setAttribute('cy',y2);S.ta.setAttribute('x',x+10);S.ta.setAttribute('y',(y0+y1)/2+12);S.ta.textContent=Math.round(200*d)+'円';op(S.ta,s(d,.6,1));
S.tb.setAttribute('x',x-12);S.tb.setAttribute('text-anchor','end');S.tb.setAttribute('y',y2-4);op(S.tb,s(t,15.6,16));
S.dx.setAttribute('d','M'+V(4)+',240v8M'+V(4)+',244H'+x+'M'+x+',240v8');S.dt.setAttribute('x',Math.max(x+8,V(4)+20));S.dt.setAttribute('y',249);S.dt.setAttribute('text-anchor','start');S.dt.textContent='差 '+d.toFixed(1)+'日';op(S.dx,s(d,.2,.5));op(S.dt,s(t,16.3,16.7));
S.hv.textContent=Math.round(100+200*d)+'円';S.eq.textContent='100 ＋ 200円 × 2.5日 ＝ 600円';op(S.eq,s(t,19.9,20.5))}
S.ar.set(X(100)+3,192,X(100)+3+62*s(t,30.8,31.6),192);op(S.ar.g,s(t,30.7,30.9));op(S.e2,s(t,31.2,31.7));op(S.e3,s(t,31.2,31.7))}});
/* aria: 約34秒のアニメーション。割付をやり直すたびに2群の平均点が横にも縦にも動く。平均点どうしの単純な差は標準誤差57円で揺れ、横ずれの分を引いた調整後の差は45円の揺れで済む。変数を足す代償は施策との相関が大きいと膨らむが、ランダム割付なら相関がほぼ0なので、縮む分だけが残る。 */
Teaser.start({day:182,bounds:[0,5.4,15.4,22.6,29.4,34],gate:5,
captions:[
'A/Bテストの回帰に、<b>実験前の売上</b>を足す。<span class="D">施策の係数</span>の標準誤差57円は、どう変わる？',
'割付をやり直すたび、<span class="A">A</span>と<span class="B">B</span>の平均点は横にもずれる。その分を引いた<span class="D">調整後の差</span>は、揺れが小さい。',
'代償は、施策と変数の相関で膨らむ。<b>ランダム割付で人数が多ければ相関はほぼ0</b>で、縮む分が残る。',
'人数が少ないと代償が効く。1群50人に変数を20個足すと、R² が2割を超えない限り<b>損</b>。',
'ランダム割付なら、<b>得は R²、代償は<span style="white-space:nowrap">1/人数</span>の大きさ</b>。だから売上をよく説明する変数で<span class="D">標準誤差</span>が縮む。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,SE=4000*Math.sqrt(2/1e4),ln=function(p,x1,y1,x2,y2,c,w,d){var a={x1:x1,y1:y1,x2:x2,y2:y2,'class':c,'stroke-width':w};if(d)a['stroke-dasharray']=d;return el('line',a,p)};
S.SE=SE;
// 場面1
var q=S.q=el('g',{},svg);tx(q,180,34,'売上 ＝ 施策の効果 ＋ 誤差','b');
S.add=el('g',{},q);el('rect',{x:84,y:50,width:192,height:30,rx:8,fill:'var(--mk)'},S.add);tx(S.add,180,70,'＋ 実験前の売上','b');
S.w0=el('g',{},q);tx(S.w0,20,124,'足す前','b','start');ln(S.w0,180-SE,119,180+SE,119,'ld',5);el('circle',{cx:180,cy:119,r:6,'class':'fd'},S.w0);tx(S.w0,340,125,'57円','D h','end');
S.c=[['膨らむ？',1.35],['同じ？',1],['縮む？',.7]].map(function(r,i){var g=el('g',{},q),y=178+i*36;
tx(g,20,y+5,r[0],'b','start');ln(g,180-SE*r[1],y,180+SE*r[1],y,'ld',4,'6 5');el('circle',{cx:180,cy:y,r:5,'class':'fd'},g);tx(g,340,y+5,'？','D b','end');return g});
S.qs=tx(q,180,288,'VIF（Day 174）は1以上の倍率だった','s');
// 場面2：割付のやり直し
var u=H.rng(964),z=function(){return Math.sqrt(-2*Math.log(1-u()))*Math.cos(2*Math.PI*u())},P=S.P=[],i,j;
for(i=0;i<1000;i++)P.push([24*z(),32*z(),24*z(),32*z()]); // 群平均の、実験前から読めるずれと残りのずれ（円）
var g=S.g=el('g',{},svg);S.X=function(a){return 170+a*26/24};S.Y=function(v){return 84-(v-50)*.4};
S.lA=ln(g,0,0,0,0,'la',2.5);S.lB=ln(g,0,0,0,0,'lb',2.5);
S.hA=ln(g,0,0,0,0,'li',1.2,'3 4');S.hB=ln(g,0,0,0,0,'li',1.2,'3 4');
S.vs=ln(g,78,0,78,0,'li',5);S.vd=ln(g,268,0,268,0,'ld',6);
S.pA=el('circle',{r:7,'class':'fa'},g);S.pB=el('circle',{r:7,'class':'fb'},g);
S.tA=tx(g,0,0,'A','A b');S.tB=tx(g,0,0,'B','B b');
tx(g,38,78,'単純な差','b');S.n1=tx(g,38,102,'','h');tx(g,316,78,'調整後の差','D b');S.n2=tx(g,316,102,'','D h');
S.ax=tx(g,170,172,'横：実験前の売上　縦：実験中の売上','s');
S.hg=el('g',{},g);var B=S.B=28,cum=S.cum=[[],[]],W=250/B,V=function(d){return 100+(d+100)*250/400};S.V=V;
for(j=0;j<2;j++){var c=[],s=0,s2=0;for(i=0;i<B;i++)c.push(0);cum[j].push({c:c.slice(),sd:0});
for(i=0;i<1000;i++){var p=P[i],d=100+p[3]-p[1]+(j?0:p[2]-p[0]);c[Math.max(0,Math.min(B-1,Math.floor((V(d)-100)/W)))]++;s+=d;s2+=d*d;cum[j].push({c:c.slice(),sd:i?Math.sqrt((s2-s*s/(i+1))/i):0})}}
tx(S.hg,V(100),189,'本当の効果 100円','s');ln(S.hg,V(100),194,V(100),290,'li',1.2,'4 4');S.bar=[];S.W=W;S.sd=[];S.sb=[];
[[228,'単純な差','','li'],[280,'調整後の差','D','ld']].forEach(function(r,k){
S.bar.push(el('path',{'class':k?'fd':'',style:k?'':'fill:var(--sub)','fill-opacity':.55},S.hg));
S.sb.push(ln(S.hg,V(100),r[0]+5,V(100),r[0]+5,r[3],5));tx(S.hg,8,r[0]-20,r[1],r[2]+' b','start');S.sd.push(tx(S.hg,8,r[0]+2,'','h '+r[2],'start'))});
S.nn=tx(S.hg,352,196,'','s','end');
// 場面3：相関と標準誤差
var e=S.e=el('g',{},svg),EX=S.EX=function(r){return 52+r*300},EY=S.EY=function(v){return 246-v*1.9},f=S.f=function(r){return .8*SE/Math.sqrt(1-r*r)};
function reg(a,b){var d='',i,r;for(i=0;i<=40;i++){r=a+(b-a)*i/40;d+=(i?'L':'M')+EX(r).toFixed(1)+','+EY(f(r)).toFixed(1)}return d+'L'+EX(b)+','+EY(SE)+'L'+EX(a)+','+EY(SE)+'z'}
el('path',{d:reg(.6,.92),style:'fill:var(--line)'},e);el('path',{d:reg(0,.6),'class':'fd','fill-opacity':.22},e);
ln(e,EX(0),246,EX(.96),246,'li',1.5);ln(e,EX(0),40,EX(0),246,'li',1.5);
ln(e,EX(0),EY(SE),EX(.96),EY(SE),'li',1.5,'5 4');tx(e,350,EY(SE)+18,'足す前 57円','b','end');
el('path',{d:H.curve(function(x){return EY(f((x-52)/300))},EX(0),EX(.92),80),fill:'none','class':'ld','stroke-width':3.5},e);
[0,.3,.6,.9].forEach(function(r){tx(e,EX(r),263,String(r),'s')});tx(e,202,284,'施策と、足した変数の相関','b');
S.drop=ln(e,0,0,0,246,'ld',1.5,'3 4');S.dot=el('circle',{r:8,'class':'fd'},e);
tx(e,66,52,'標準誤差','D b','start');S.se=tx(e,134,54,'','D h','start');S.vif=tx(e,66,80,'','b','start');
S.rnd=tx(e,66,226,'← ランダム割付','b','start');S.r2=tx(e,66,206,'√(1−0.6²) ＝ 0.8倍','D b','start');
S.nt=tx(e,66,102,'前後の売上の相関は0.6','s','start');
// 場面4：小さな実験
var m=S.m=el('g',{},svg),T=S.T=function(r){return 40+r/.3*280};
tx(m,180,28,'20個の変数で説明できる割合 R²','b');ln(m,40,68,320,68,'li',3);[0,.1,.2,.3].forEach(function(r){ln(m,T(r),63,T(r),73,'li',2);tx(m,T(r),90,Math.round(r*100)+'%','s')});
S.k=el('circle',{cy:68,r:9,'class':'fd'},m);S.kt=tx(m,0,52,'','D b');
S.R=[[158,'1群50人の店舗実験',97/77],[232,'1群1万人',19997/19977]].map(function(r){tx(m,16,r[0]-10,r[1],'b','start');
return{f:r[2],b:el('rect',{x:16,y:r[0],height:30,'class':'fd','fill-opacity':.5},m),e:el('rect',{x:226,y:r[0],height:30,'class':'fd'},m),t:tx(m,346,r[0]+22,'','D h','end')}});
ln(m,226,140,226,270,'li',2,'5 4');tx(m,226,132,'足す前＝1','b');tx(m,180,288,'差の分散は、足す前の何倍か','s');
// 場面5
var h=S.h=el('g',{},svg),N=S.N=function(s){return H.curve(function(x){var v=(x-180)/(56.57*s);return 206-118/s*Math.exp(-v*v/2)},24,336,90)};
S.c0=el('path',{d:N(1),fill:'none','class':'li','stroke-width':2,'stroke-dasharray':'5 4'},h);S.c1=el('path',{'class':'fd ld','fill-opacity':.22,'stroke-width':3.5},h);
ln(h,24,206,336,206,'li',1.5);S.s1=ln(h,0,214,0,214,'ld',6);tx(h,308,136,'足す前','b');tx(h,308,159,'57円','h');
S.z=tx(h,180,250,'','D h');tx(h,180,280,'57円 × √(1−0.36) ＝ 45円','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,A=function(e,o){for(var k in o)e.setAttribute(k,typeof o[k]=='number'?o[k].toFixed(1):o[k])};
op(S.q,1-s(t,5.4,5.9));op(S.w0,s(t,.1,.6));op(S.add,s(t,1,1.7));S.c.forEach(function(g,i){op(g,s(t,2+i*.5,2.6+i*.5))});op(S.qs,s(t,3.7,4.3));
op(S.g,H.io(t,5.8,6.3,15,15.4));
if(t>5.8&&t<15.4){
// 最初の1回をゆっくり、あとは続けて動かす
var w=t<7.6?0:Math.min(16,(t-7.6)*1.3+Math.pow(Math.max(0,t-9),1.7)*.75),i=Math.floor(w),v=s(w-i,0,.7),a=S.P[i],b=S.P[i+1];
var p=a.map(function(x,k){return x+(b[k]-x)*v}),X=S.X,Y=S.Y,k=24/26; // 横1px＝実験前から読める 24/26 円
var ya=p[0]+p[1],yb=100+p[2]+p[3],xa=X(p[0]),xb=X(p[2]),L=function(y,x,q){return Y(y+(q-x)*k)};
A(S.lA,{x1:92,x2:252,y1:L(ya,xa,92),y2:L(ya,xa,252)});A(S.lB,{x1:92,x2:252,y1:L(yb,xb,92),y2:L(yb,xb,252)});
A(S.hA,{x1:78,x2:xa,y1:Y(ya),y2:Y(ya)});A(S.hB,{x1:78,x2:xb,y1:Y(yb),y2:Y(yb)});
A(S.vs,{y1:Y(ya),y2:Y(yb)});A(S.vd,{y1:L(ya,xa,252),y2:L(yb,xb,252)});
A(S.pA,{cx:xa,cy:Y(ya)});A(S.pB,{cx:xb,cy:Y(yb)});A(S.tA,{x:xa,y:Y(ya)+22});A(S.tB,{x:xb,y:Math.max(16,Y(yb)-12)});
S.n1.textContent=Math.round(yb-ya)+'円';S.n2.textContent=Math.round(100+p[3]-p[1])+'円';
var n=t<7.9?1:t<9?1+Math.floor((t-7.6)*1.3):Math.min(1000,Math.round(2+998*Math.pow(s(t,9,14.2),2.2)));
op(S.hg,s(t,7,7.5));S.nn.textContent=n+'回';
for(var j=0;j<2;j++){var c=S.cum[j][n],y=j?280:228,m=Math.max(4,1000/9*Math.min(1,.02+n/1000));
var d='';c.c.forEach(function(q,i){if(q)d+='M'+(100.4+i*S.W).toFixed(1)+','+y+'v-'+Math.min(38,q/m*30).toFixed(1)+'h'+(S.W-.8).toFixed(1)+'V'+y+'z'});S.bar[j].setAttribute('d',d);
S.sd[j].textContent=n>=20?'±'+Math.round(c.sd)+'円':'';var u=n>=20?c.sd*250/400:0;A(S.sb[j],{x1:S.V(100)-u,x2:S.V(100)+u});op(S.sb[j],n>=20?1:0)}}
// 場面3
op(S.e,H.io(t,15.6,16.1,22.2,22.6));
var r=.9*(1-s(t,16.8,20)),F=S.f(r);A(S.dot,{cx:S.EX(r),cy:S.EY(F)});A(S.drop,{x1:S.EX(r),x2:S.EX(r),y1:S.EY(F)});
S.se.textContent=Math.round(F)+'円';S.vif.textContent='VIF '+(1/(1-r*r)).toFixed(2);op(S.rnd,s(t,19.9,20.4));op(S.r2,s(t,20.3,20.8));
// 場面4
op(S.m,H.io(t,22.8,23.3,29,29.4));
var R=.28*s(t,23.7,25.9)-.18*s(t,26.3,27.8);A(S.k,{cx:S.T(R)});A(S.kt,{x:S.T(R)});S.kt.textContent=Math.round(R*100)+'%';
S.R.forEach(function(o){var v=(1-R)*o.f;A(o.b,{width:210*Math.min(1,v)});A(o.e,{width:210*Math.max(0,v-1)});o.t.textContent=v.toFixed(2)+'倍'});
// 場面5
op(S.h,s(t,29.6,30.1));var q=1-.2*s(t,30.4,32.2);S.c1.setAttribute('d',S.N(q));A(S.s1,{x1:180-S.SE*q,x2:180+S.SE*q});S.z.textContent='標準誤差 '+Math.round(S.SE*q)+'円'}});
/* aria: 約33秒のアニメーション。4つの区分の平均は動かないまま、0と数える基準をPCからスマホへ動かすと、B案の係数が20円から70円、120円へ変わり、p値も0.62から0.003になる。0と1の列を入れ替えると、比べる2行が替わるだけ。端末による効果の差100円の区間は0をまたぐ。 */
Teaser.start({day:183,bounds:[0,5.2,14.6,21.8,28.8,33],gate:4.8,
captions:[
'同じデータの回帰なのに、<span class="D">B案の係数</span>が +20円と +120円。どちらかの集計が間違っている？',
'0と数える区分が<b>基準</b>。基準を動かすと、<span class="D">B案の係数</span>は別の人での効果になる。4つの平均は動かない。',
'<span class="D">B案の係数</span>は、<b>B案の列だけが違う2行</b>の差。0と1を入れ替えると、比べる2行が替わる。',
'<b>スマホだけ有意でも、「スマホにだけ効く」とは言えない</b>。効果の差の区間は0をまたぐ。',
'どちらも正しい。掛け算の列を入れると、<span class="D">B案の係数</span>は全体ではなく<b>基準の区分での効果</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,ln=function(p,x1,y1,x2,y2,c,w,d){var a={x1:x1,y1:y1,x2:x2,y2:y2,'class':c,'stroke-width':w};if(d)a['stroke-dasharray']=d;return el('line',a,p)};
S.M=[1200,1220,600,720]; // PC-A, PC-B, スマホ-A, スマホ-B（各5000人、標準偏差2000円）
var M=S.M;
// 場面1
var q=S.q=el('g',{},svg);tx(q,180,34,'同じ2万人の購入額','b');
S.cd=[[94,'あなた','スマホ','＋20円','p＝0.62'],[266,'同僚','PC','＋120円','p＝0.003']].map(function(r){var g=el('g',{},q),x=r[0];
ln(g,180+(x-180)*.3,44,x,64,'li',1.5);el('rect',{x:x-76,y:66,width:152,height:180,rx:10,fill:'none','class':'li','stroke-width':1.5},g);
tx(g,x,90,r[1],'b');el('rect',{x:x-50,y:121,width:100,height:22,rx:5,fill:'var(--mk)'},g);
tx(g,x,114,'B案');tx(g,x,137,r[2],'b');tx(g,x,160,'B案×'+r[2]);
var n=el('g',{},g);tx(n,x,206,r[3],'D h');tx(n,x,232,r[4],'b');return[g,n]});
S.qm=tx(q,180,280,'どちらかの集計ミス？','b');
// 場面2：基準を動かす
var g=S.g=el('g',{},svg),X=S.X=function(c){return 156+c*150},Y1=function(v){return 122-(v-550)*.13},Y2=S.Y2=function(v){return 246-v*.44};
tx(g,8,32,'平均購入額','b','start');
S.fl=el('rect',{y:14,width:28,height:252,rx:6,fill:'var(--mk)','fill-opacity':.75},g);
ln(g,X(0),Y1(M[0]),X(1),Y1(M[2]),'la',2.5);ln(g,X(0),Y1(M[1]),X(1),Y1(M[3]),'lb',2.5);
M.forEach(function(v,i){el('circle',{cx:X(i>>1),cy:Y1(v),r:5,'class':i%2?'fb':'fa'},g)});
tx(g,X(1)+20,Y1(M[3])+2,'B案','B b','start');tx(g,X(1)+20,Y1(M[2])+8,'A案','A b','start');
S.se=function(c){return 2000*Math.sqrt(2*((1-c)*(1-c)+c*c)/5000)};S.ef=function(c){return 20+100*c};
var up='',dn='',i,c;for(i=0;i<=30;i++){c=i/30;up+=(i?'L':'M')+X(c).toFixed(1)+','+Y2(S.ef(c)+1.96*S.se(c)).toFixed(1);dn='L'+X(c).toFixed(1)+','+Y2(S.ef(c)-1.96*S.se(c)).toFixed(1)+dn}
el('path',{d:up+dn+'z','class':'fd','fill-opacity':.16},g);ln(g,X(0),Y2(20),X(1),Y2(120),'ld',2);
ln(g,128,Y2(0),322,Y2(0),'li',1.5,'4 4');tx(g,327,Y2(0)+5,'0円','s','start');tx(g,8,262,'帯＝95%信頼区間','s','start');
S.wh=ln(g,0,0,0,0,'ld',5);S.dt=el('circle',{r:7,'class':'fd'},g);
tx(g,8,166,'B案の係数','D b','start');S.v=tx(g,8,192,'','D h','start');S.p=tx(g,8,216,'','b','start');S.pz=[tx(g,8,236,'0をまたぐ','s','start'),tx(g,8,236,'0をまたがない','s','start')];
[0,1].forEach(function(k){tx(g,X(k),288,k?'スマホ':'PC','b')});S.hf=tx(g,X(.5),288,'半々（平均）','b');
S.fn=tx(g,8,60,'縦長の枠＝基準','s','start');
// 場面3：0と1の表
var h=S.h=el('g',{},svg),R=S.R=function(i){return 88+i*42};
S.hl=el('rect',{x:8,width:344,height:80,rx:8,fill:'var(--mk)','fill-opacity':.8},h);
tx(h,112,50,'B案','b');S.hd=[0,1].map(function(k){return[tx(h,168,50,k?'PC':'スマホ','b'),tx(h,246,50,k?'B案×PC':'B案×スマホ','b')]});tx(h,320,50,'平均','b');
ln(h,8,62,352,62,'li',1.5);S.dg=[];
['PC・A','PC・B','スマホ・A','スマホ・B'].forEach(function(s,i){var b=i%2,m=i>>1,y=R(i)+5;tx(h,14,y,s,b?'B b':'A b','start');tx(h,112,y,String(b),'b');
S.dg.push([[tx(h,168,y,String(m)),tx(h,246,y,String(b*m))],[tx(h,168,y,String(1-m)),tx(h,246,y,String(b*(1-m)))]]);tx(h,344,y,M[i]+'円','b','end')});
S.eq=[tx(h,180,284,'1220 − 1200 ＝ 20円','D h'),tx(h,180,284,'720 − 600 ＝ 120円','D h')];S.eb=[tx(h,180,257,'スマホの列が0の2行','b'),tx(h,180,257,'PCの列が0の2行','b')];
// 場面4：効果と、その差
var e=S.e=el('g',{},svg),V=S.V=function(v){return 116+v};
ln(e,V(0),40,V(0),256,'li',1.5,'4 4');tx(e,V(0),274,'0円','s');tx(e,V(100),274,'100円','s');tx(e,V(200),274,'200円','s');tx(e,180,294,'棒は95%信頼区間','s');
S.ro=[[72,20,'PCでの効果 20円','p＝0.62',S.se(0)],[136,120,'スマホでの効果 120円','p＝0.003',S.se(1)],[222,100,'2つの差 100円','p＝0.077',2000*Math.sqrt(4/5000)]].map(function(r,k){var o=el('g',{},e),d=k<2;
tx(o,V(0)+8,r[0]-18,r[2],d?'D b':'b','start');tx(o,352,r[0]-18,r[3],'b','end');
return{y:r[0],v:r[1],m:1.96*r[4],g:o,l:ln(o,0,r[0],0,r[0],d?'ld':'',5),c:el('circle',{cx:V(r[1]),cy:r[0],r:7,'class':d?'fd':''},o)}});
S.ro[2].l.setAttribute('stroke','var(--ink)');S.ro[2].c.setAttribute('style','fill:var(--ink)');
S.gd=[[20,80,102],[20,142,164],[120,144,164]].map(function(r){return ln(e,V(r[0]),r[1],V(r[0]),r[2],'li',1.5,'3 3')});S.ar=H.arrow(e,'i');S.ar.g.lastChild.setAttribute('style','fill:var(--sub)');
// 場面5
var z=S.z=el('g',{},svg),Z=function(v){return 200-(v-550)*.24},x0=104,x1=256;
ln(z,x0,Z(M[0]),x1,Z(M[2]),'la',3);ln(z,x0,Z(M[1]),x1,Z(M[3]),'lb',3);M.forEach(function(v,i){el('circle',{cx:i>>1?x1:x0,cy:Z(v),r:5,'class':i%2?'fb':'fa'},z)});
tx(z,190,Z(960)-12,'B案','B b','start');tx(z,164,Z(910)+22,'A案','A b','end');
S.br=[[x0-16,M[0],M[1],x0-20],[x1+16,M[2],M[3],x1+20]].map(function(r,k){var o=el('g',{},z);ln(o,r[0],Z(r[1]),r[0],Z(r[2]),'ld',7);
tx(o,k?r[0]+10:r[0]-10,Z((r[1]+r[2])/2)+7,k?'120円':'20円','D h',k?'start':'end');return o});
tx(z,x0,232,'PCが基準','b');tx(z,x1,232,'スマホが基準','b');S.z2=tx(z,180,270,'効果の差 100円は、どちらが基準でも同じ','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,A=function(e,o){for(var k in o)e.setAttribute(k,typeof o[k]=='number'?o[k].toFixed(1):o[k])};
op(S.q,1-s(t,5.2,5.7));S.cd.forEach(function(c,i){op(c[0],s(t,.3+i*.5,.9+i*.5));op(c[1],s(t,1.8+i*.8,2.4+i*.8))});op(S.qm,s(t,3.6,4.2));
// 場面2
op(S.g,H.io(t,5.6,6.1,14.2,14.6));
var c=.5*s(t,7.4,9.3)+.5*s(t,10.6,12.6),x=S.X(c),v=S.ef(c),e=S.se(c),w=v/e;
A(S.fl,{x:x-14});A(S.wh,{x1:x,x2:x,y1:S.Y2(v-1.96*e),y2:S.Y2(v+1.96*e)});A(S.dt,{cx:x,cy:S.Y2(v)});
S.v.textContent=Math.round(v)+'円';
// 両側 p 値（正規分布）
var a=w/Math.SQRT2,k=1/(1+.3275911*a),p=k*(.254829592+k*(-.284496736+k*(1.421413741+k*(-1.453152027+k*1.061405429))))*Math.exp(-a*a);
S.p.textContent='p＝'+(p<.1?p.toFixed(3):p.toFixed(2));op(S.pz[0],w<1.96?1:0);op(S.pz[1],w<1.96?0:1);op(S.hf,1-s(Math.abs(c-.5),.05,.2));
// 場面3
op(S.h,H.io(t,14.9,15.4,21.4,21.8));var f=s(t,17.5,18.2),m=s(t,18.2,19.2);
A(S.hl,{y:S.R(0)-19+84*m});op(S.hl,s(t,15.9,16.4));
S.dg.concat([S.hd]).forEach(function(r){r.forEach(function(g,k){g.forEach(function(o){op(o,k?s(f,.5,1):1-s(f,0,.5))})})});
[S.eq,S.eb].forEach(function(r){op(r[0],s(t,16.4,16.9)*(1-s(t,17.2,17.6)));op(r[1],s(t,19.2,19.8))});
// 場面4
op(S.e,H.io(t,22.1,22.6,28.4,28.8));
S.ro.forEach(function(o,k){var b=k<2?22.4+k*.7:25.7,u=o.m*s(t,b+.3,b+1.1);op(o.g,s(t,b,b+.4));A(o.l,{x1:S.V(o.v)-u,x2:S.V(o.v)+u})});
var d=s(t,24.9,25.7),y=164+58*d;S.ar.set(S.V(20-20*d),y,S.V(20+100*s(t,24.1,24.7)-20*d),y);op(S.ar.g,H.io(t,24,24.1,25.8,26.3));S.gd.forEach(function(l){op(l,H.io(t,23.9,24.2,24.9,25.2))});
// 場面5
op(S.z,s(t,29,29.5));op(S.br[0],s(t,29.7,30.2));op(S.br[1],s(t,30.3,30.8));op(S.z2,s(t,31,31.6))}});
/* aria: 約34秒のアニメーション。広告費45万円の1週は回帰直線からの残差が3.5万円しかない。しかしこの週を除くと傾きは1.18から−0.18に変わり、外れは44.7万円になる。端の点を40万円動かすと直線が36.8万円ついてくるためで、中央の点では4.2万円しかついてこない。 */
Teaser.start({day:184,bounds:[0,5,13,22.5,29,34],gate:4.6,
captions:[
'広告費と売上の10週分。<span class="D">45万円の週</span>は<span class="B">直線</span>のすぐそば。この点は信頼できる？',
'<span class="D">この週</span>の重みを0に下げると、<span class="B">直線</span>は水平近くへ。<b>残り9週の直線からは45万円も外れている。</b>',
'<span class="D">端の点</span>を動かすと、<span class="B">直線</span>がついてくる。真ん中の<span class="A">点</span>を同じだけ動かしても、少ししか動かない。',
'端の点を40動かすと、直線は36.8動く。比0.92が<b>てこ比</b>で、平均からの距離の2乗で増える。',
'<span class="D">残差</span>は、<span class="B">直線が歩み寄った</span>あとの残り。<b>小さい残差は、無害の証拠にならない。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var x=S.x=[10,12,13,14,15,16,17,18,20,45],y=S.y=[103.5,95.5,107.5,92.5,104.5,96.5,106.5,93.5,101.5,139.5];
var X=S.X=function(v){return 54+6.8*(v-10)},Y=S.Y=function(v){return 256-3.1*(v-88)};
// 重み w（最後の週）・動かした y での最小二乗
S.fit=function(w,dl,dm){var a=0,b=0,c=0,d=0,e=0;for(var i=0;i<10;i++){var q=i==9?w:1,v=y[i]+(i==9?dl:i==5?dm:0);a+=q;b+=q*x[i];c+=q*v;d+=q*x[i]*x[i];e+=q*x[i]*v}
 var s=(a*e-b*c)/(a*d-b*b);return[(c-s*b)/a,s]};
S.at=function(f,v){return f[0]+f[1]*v};
S.setL=function(l,f){l.setAttribute('x1',X(8.5));l.setAttribute('y1',Y(S.at(f,8.5)));l.setAttribute('x2',X(47.5));l.setAttribute('y2',Y(S.at(f,47.5)))};
var f1=S.f1=S.fit(1,0,0),f0=S.f0=S.fit(0,0,0);
// 軸
var ax=S.ax=el('g',{},svg);el('path',{d:'M38,262H348','class':'li','stroke-width':1.2},ax);
[10,20,30,45].forEach(function(v){tx(ax,X(v),277,''+v,'s')});tx(ax,348,293,'週の広告費（万円）','s','end');
var ay=S.ay=el('g',{},svg);[100,120,140].forEach(function(v){tx(ay,30,Y(v)+4,''+v,'s','end');el('line',{x1:34,x2:38,y1:Y(v),y2:Y(v),'class':'li','stroke-width':1.2},ay)});el('path',{d:'M38,262V82','class':'li','stroke-width':1.2},ay);tx(ay,6,72,'売上（万円）','s','start');
// 散布図
var g=S.g=el('g',{},svg);
S.rs=el('g',{},g);for(i=0;i<9;i++)el('line',{x1:X(x[i]),x2:X(x[i]),y1:Y(y[i]),y2:Y(S.at(f1,x[i])),'class':'la','stroke-width':1.6},S.rs);
S.gh=el('line',{'class':'li','stroke-width':1.8,'stroke-dasharray':'5 5'},g);
S.L=el('line',{'class':'lb','stroke-width':3.5,'stroke-linecap':'round'},g);
S.r=el('line',{x1:X(45),x2:X(45),'class':'ld','stroke-width':3},g);
S.p=x.map(function(v,i){return el('circle',{cx:X(v),cy:Y(y[i]),r:i==9?6.5:4.3,'class':i==9?'fd':'fa'},g)});
S.ring=el('circle',{cx:X(45),cy:Y(139.5),r:6.5,fill:'none','class':'ld','stroke-width':2},g);
// 場面1
var a=S.a=el('g',{},g);tx(a,354,32,'この週の残差 3.5万円','D h','end');tx(a,354,53,'10週の中で2番目に小さい','s','end');
// 場面2
var b=S.b=el('g',{},g);S.bs=tx(b,54,30,'','B h','start');S.bw=tx(b,54,50,'','s','start');S.bg=tx(b,X(45)-9,0,'','D h','end');
// 場面3
var c=S.c=el('g',{},g);S.c1=tx(c,54,27,'','h','start');S.c2=tx(c,54,51,'','B h','start');
S.ap=H.arrow(c,'d');S.aq=H.arrow(c,'a');S.al=H.arrow(c,'b');
// 場面4：てこ比 h = 1/10 + (x−18)²/888
var h=S.h=el('g',{},svg),Z=S.Z=function(v){return 262-190*v};
S.hl=el('g',{},h);el('rect',{x:38,y:Z(.6),width:310,height:Z(.4)-Z(.6),fill:'var(--mk)'},S.hl);tx(S.hl,46,Z(.5)+5,'目安：平均0.2の2〜3倍','','start');
S.lev=x.map(function(v){return .1+(v-18)*(v-18)/888});
S.bar=x.map(function(v,i){return el('rect',{x:X(v)-(i==9?9:2.9),width:i==9?18:5.8,'class':i==9?'fd':'fa','fill-opacity':.75},h)});
S.cv=el('path',{fill:'none','class':'li','stroke-width':1.8,'stroke-dasharray':'5 5'},h);
S.hn=tx(h,X(45)-14,Z(.92)+8,'','D h','end');S.ho=tx(h,X(15),Z(.172)-10,'0.10〜0.17','A b');
S.hf=tx(h,54,32,'てこ比 ＝ 1/10 ＋（広告費 − 18）²/888','b','start');S.hg=tx(h,54,52,'平均の広告費は18万円','s','start');
// 場面5：44.7 の内訳
S.res=y[9]-S.at(f1,45);S.G=y[9]-S.at(f0,45);
var e=S.end=el('g',{});svg.insertBefore(e,g);S.eb=el('rect',{x:X(45)-6,width:12,'class':'fb','fill-opacity':.6},e);S.ed=el('rect',{x:X(45)-6,width:12,'class':'fd','fill-opacity':.75},e);
S.et=el('g',{},e);tx(S.et,54,32,'残差 3.5 ＝ 外れ 44.7 の約8%','D h','start');
tx(S.et,X(45)-13,Y(108),'直線が歩み寄った','B b','end');tx(S.et,X(45)-13,Y(108)+20,'約92%（てこ比）','B b','end');
tx(S.et,X(31),Y(97.3)+24,'この週を除いた直線','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y,i;
var i4=io(t,22.5,23,28.6,29.1); // てこ比の図を出している度合い
op(S.g,1-i4);op(S.ay,1-i4);op(S.h,i4);
// 重みと点の移動。この週の外れ S.res/(1−(1−w)h) が一定の速さで 3.5→44.7 になるよう重み w を決める
var W=function(k){return 1-(1-S.res/(S.res+(S.G-S.res)*k))/S.lev[9]};
var w=W(s(t,6.3,10)*(1-s(t,12.7,13.3))+s(t,24,25)*(1-s(t,29.8,32)));
var dl=-40*s(t,14,16)*(1-s(t,17.2,18)),dm=40*s(t,18.4,20.4)*(1-s(t,22.5,23.2));
var f=S.fit(w,dl,dm),e9=S.y[9]+dl,m=S.y[5]+dm;
S.setL(S.L,f);op(S.L,s(t,1,1.6));
S.setL(S.gh,t<24?S.f1:S.f0);op(S.gh,Math.max(io(t,6,6.6,12.6,13),io(t,13.4,14),s(t,29.2,29.8)));
S.p[9].setAttribute('cy',Y(e9));S.p[9].setAttribute('fill-opacity',Math.max(.08,t<24?w:1).toFixed(3));S.ring.setAttribute('cy',Y(e9));S.p[5].setAttribute('cy',Y(m));S.p[5].setAttribute('r',4.3+2.2*io(t,18,18.4,22.4,22.8));
for(i=0;i<10;i++)op(S.p[i],s(t,.1+.06*i,.5+.06*i));op(S.ring,s(t,.64,1.04));
op(S.rs,io(t,1.8,2.4,5,5.5));
S.r.setAttribute('y1',Y(e9));S.r.setAttribute('y2',Y(S.at(f,45)));op(S.r,s(t,1.8,2.4)*(1-s(t,28.6,29)));
op(S.a,io(t,2.5,3.1,5,5.5));
// 場面2
op(S.b,io(t,5.5,6,12.6,13));S.bs.textContent='傾き '+f[1].toFixed(2).replace('-','−');S.bw.textContent='この週の重み '+Math.round(Math.abs(100*w))+'%';
var gap=e9-S.at(f,45);S.bg.textContent=gap.toFixed(1)+'万円';S.bg.setAttribute('y',Y(S.at(f,45)+.27*gap)+7);op(S.bg,s(gap,24,30));
// 場面3
op(S.c,io(t,13.3,13.8,22.3,22.8));var l=t<18.2,dv=l?dl:dm,q=l?45:16,mv=S.at(f,q)-S.at(S.f1,q),sg=l?'−':'＋';
S.c1.textContent='点 '+sg+Math.abs(dv).toFixed(0);S.c1.setAttribute('class',(l?'D':'A')+' h');
S.c2.textContent='直線 '+sg+Math.abs(mv).toFixed(1)+'（万円）';
var fd=1-io(t,17.8,18.1,18.3,18.6);op(S.c1,fd);op(S.c2,fd);
// 矢印：点の移動と、その場所での直線の移動
var xa=X(q)+(l?17:-17),xb=X(q)+(l?33:17);
S.ap.set(X(45)+17,Y(S.y[9]),X(45)+17,Y(e9));S.aq.set(X(16),Y(S.y[5]),X(16),Y(m)+8);
op(S.ap.g,s(-dl,2,8));op(S.aq.g,s(dm,2,8));
S.al.set(xb,Y(S.at(S.f1,q)),xb,Y(S.at(S.f1,q)+mv));op(S.al.g,l?s(-mv,1,4):0);
// 場面4：平均18の位置から両側へ広がる
var k=s(t,23.6,27.2),R=27*k;
S.cv.setAttribute('d',H.curve(function(px){var v=10+(px-54)/6.8;return S.Z(.1+(v-18)*(v-18)/888)},X(Math.max(8.5,18-R)),X(18+R)+.1,60));op(S.cv,s(t,23.4,23.8));
for(i=0;i<10;i++){var b=.1*s(t,22.8,23.5)+(S.lev[i]-.1)*s(R,Math.abs(S.x[i]-18)-3,Math.abs(S.x[i]-18));S.bar[i].setAttribute('y',S.Z(b));S.bar[i].setAttribute('height',190*b)}
S.hn.textContent=S.lev[9].toFixed(2);op(S.hn,s(t,26.9,27.5));op(S.ho,s(t,25,25.6));op(S.hl,s(t,25.6,26.2));
// 場面5
op(S.end,s(t,29.1,29.6));var r9=6.5-3*s(t,28.7,29.2);S.p[9].setAttribute('r',r9);S.ring.setAttribute('r',r9);var p0=S.at(S.f0,45),p1=S.at(f,45);
S.eb.setAttribute('y',Y(p1));S.eb.setAttribute('height',Math.max(0,Y(p0)-Y(p1)));S.ed.setAttribute('y',Y(139.5));S.ed.setAttribute('height',Y(p1)-Y(139.5));op(S.et,s(t,32,32.7))}});
/* aria: 約34秒のアニメーション。大きい店ほど売上のぶれが大きい200店舗のデータを100回取り直すと、傾きは真の値のまわりに散るが、ふつうの標準誤差で作った95%の幅に収まるのは74回だけ。傾きを決める票の8割は、いちばんぶれる大型20店が持つためである。頑健標準誤差なら94回になる。 */
Teaser.start({day:185,bounds:[0,5,14,21.5,27.5,34],gate:4.6,
captions:[
'大きい店ほど売上がぶれる200店。傾きの95%信頼区間が真の値を含む確率は、ほぼ95%？',
'データを取り直すと傾きも揺れる。<span class="A">ふつうの式の95%の幅</span>に収まったのは、100回中<b>74回</b>。',
'<span class="A">ふつうの式</span>は、分散を1店1票で平均する。でも<span class="B">傾きを決める票</span>の8割は、一番ぶれる大型店。',
'<span class="B">頑健標準誤差</span>は、<span class="B">傾きを決める票</span>で残差の2乗を平均する。幅が広がり、94回が収まる。',
'傾きは偏らない。直すのは<span class="B">標準誤差</span>。同じ構成で店を増やしても、<b>√3倍のずれは消えない。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 200店：来訪1千人が80店、3千人が100店、1万1千人が20店。分散＝100×来訪。100回ぶんの正規乱数で回帰する
var x=S.x=[],r=H.rng(17455),D=[];for(i=0;i<200;i++)x.push(i<80?1:i<180?3:11);
S.runs=[];for(j=0;j<100;j++){var e=[],m=0,b=0,q=0,p=0;
 for(i=0;i<200;i+=2){var R=Math.sqrt(-2*Math.log(1-r())),a=6.283185307179586*r();e[i]=10*Math.sqrt(x[i])*R*Math.cos(a);e[i+1]=10*Math.sqrt(x[i+1])*R*Math.sin(a)}
 for(i=0;i<200;i++){m+=e[i]/200;b+=(x[i]-3)*e[i]/1600}
 for(i=0;i<200;i++){var z=x[i]-3,u=e[i]-m-b*z;q+=u*u;p+=z*z*u*u/(1-1/200-z*z/1600)}
 S.runs.push({b:b,m:m,s1:Math.sqrt(q/198/1600),s2:Math.sqrt(p)/1600});if(j<5)D.push(e)}
S.D=D;var jr=H.rng(3);S.jx=x.map(function(){return 14*(jr()-.5)});
// 散布図（真の直線は 20+10×来訪 とした例）
var X=S.X=function(v){return 52+25*(v-1)},Y=S.Y=function(v){return 246-.86*v};
var g=S.g=el('g',{},svg);el('path',{d:'M30,250H350M30,250V62','class':'li',fill:'none','stroke-width':1.2},g);
tx(g,6,54,'1日の売上','s','start');[[1,'80店'],[3,'100店'],[11,'20店']].forEach(function(v){tx(g,X(v[0]),267,''+v[0],'s');tx(g,X(v[0]),286,v[1],'b')});
tx(g,(X(3)+X(11))/2,267,'来訪数（千人）','s');
S.pt=el('path',{fill:'none','class':'li','stroke-width':4.6,'stroke-linecap':'round','stroke-opacity':.55},g);
S.fl=el('line',{x1:X(.3),x2:X(12),'stroke-width':3.5,style:'stroke:var(--ink)'},g);
S.q=tx(g,40,30,'含む確率 ？%','h','start');
S.dn=tx(g,40,30,'','h','start');
// 扇：平均の店（来訪3千人）を支点に、傾きのずれを拡大。右端は来訪11千人
var f=S.f=el('g',{},svg),K=S.K=49.6; // 傾き1あたりの右端の高さ px
S.wb=el('path',{'class':'fb lb','fill-opacity':.2,'stroke-width':2},f);S.wa=el('path',{'class':'fa la','fill-opacity':.22,'stroke-width':2},f);
S.in=el('path',{fill:'none','stroke-width':1.1,'stroke-opacity':.4,style:'stroke:var(--ink)'},f);S.out=el('path',{fill:'none','class':'ld','stroke-width':1.6},f);
el('line',{x1:40,x2:290,y1:160,y2:160,'stroke-width':2.5,'stroke-dasharray':'6 5',style:'stroke:var(--ink)'},f);
el('circle',{cx:40,cy:160,r:4.5,style:'fill:var(--ink)'},f);tx(f,296,165,'真の傾き','','start');
S.z=tx(f,16,218,'傾きのずれを拡大','s','start');
var c=S.c=el('g',{},f);S.n=tx(c,16,34,'','h','start');S.no=tx(c,16,58,'','D b','start');
S.la=tx(f,16,268,'ふつうの式の95%の幅','A b','start');S.lb=tx(f,16,290,'','B b','start');
var h=S.h=el('g',{},f);S.h1=tx(h,16,34,'','h','start');S.h2=tx(h,16,58,'2つの幅の比は 1.73倍のまま','b','start');
tx(h,16,218,'単位は万円/千人','s','start');S.pa=tx(h,296,0,'','A b','start');S.pb=tx(h,296,0,'','B b','start');
// 票の図：行の高さ＝その店の分散、棒の長さ＝票の割合、右の針＝票で平均した分散
var w=S.w=el('g',{},svg),V=S.V=function(v){return 238-.158*v};
S.t1=tx(w,16,34,'1店1票なら','A h','start');S.t2=tx(w,16,34,'傾きを決める票なら','B h','start');
S.R=[['大型20店',1100,.1,.8],['中型100店',300,.5,0],['小型80店',100,.4,.2]].map(function(o){var y=V(o[1]);tx(w,84,y+5,o[0],'b','end');
 el('rect',{x:92,y:y-10,width:170*o[2],height:20,'class':'la',fill:'none','stroke-width':1.5,'stroke-dasharray':'4 3'},w);
 return{o:o,a:el('rect',{x:92,y:y-10,height:20,'class':'fa'},w),b:el('rect',{x:92,y:y-10,height:20,'class':'fb'},w),t:tx(w,0,y+5,'','','start')}});
el('path',{d:'M284,'+V(0)+'V'+V(1180),'class':'li','stroke-width':1.5},w);[1100,300,100].forEach(function(v){el('line',{x1:280,x2:288,y1:V(v),y2:V(v),'class':'li','stroke-width':1.5},w)});
tx(w,92,128,'行の高さ＝1店の分散（万円²）','s','start');S.nd=el('path',{'class':'fd',d:'M286,0l12,-7v14z'},w);S.nt=tx(w,301,0,'','D h','start');
tx(w,354,V(1180)-6,'平均した分散','s','end');
S.se=tx(w,16,280,'','h','start');tx(w,232,280,'万円/千人','s','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,j;
// 散布図：取り直すたびに点と直線が動く
op(S.g,1-s(t,8.4,8.9));op(S.q,io(t,2.6,3.2,4.9,5.3));op(S.dn,s(t,5.4,5.8));
var k=s(t,5.5,6)+s(t,6.3,6.8)+s(t,7.1,7.6),j0=Math.min(3,Math.floor(k)),a=k-j0,A=S.D[j0],B=S.D[Math.min(j0+1,4)],n=Math.round(200*s(t,.1,1.6));
S.dn.textContent='取り直し '+Math.max(1,Math.round(k))+'回目';
if(t<9){var d='';for(i=0;i<n;i++){var q=(i*77)%200;d+='M'+(S.X(S.x[q])+S.jx[q]).toFixed(1)+','+S.Y(20+10*S.x[q]+A[q]*(1-a)+B[q]*a).toFixed(1)+'h0'}S.pt.setAttribute('d',d||'M0,0');
 var u=S.runs[j0],v=S.runs[Math.min(j0+1,4)],b=u.b*(1-a)+v.b*a,m=50+u.m*(1-a)+v.m*a;
 S.fl.setAttribute('y1',S.Y(m+(10+b)*(.3-3)));S.fl.setAttribute('y2',S.Y(m+(10+b)*9))}
op(S.fl,s(t,1.6,2.2));
// 扇
var i3=io(t,14,14.4,21,21.4);op(S.f,s(t,8.8,9.3)*(1-i3));
var g=s(t,22.3,24.5),nn=200+200*s(t,29.6,32),r=Math.sqrt(200/nn),K=S.K;
var W=function(w){w*=K;return'M40,160L290,'+(160-w).toFixed(1)+'V'+(160+w).toFixed(1)+'z'};
var wa=1.96*Math.sqrt(3/16)*r,wb=1.96*.75*r;
S.wa.setAttribute('d',W(wa));S.wb.setAttribute('d',W(t<27.5?wa+(wb-wa)*g:wb));op(S.wb,s(t,22,22.4));
var N=t<12.8?Math.round(100*Math.pow(Math.max(0,Math.min(1,(t-9.3)/3.4)),1.5)):100,di='',dn='',c=0;
if(t<28.2)for(j=0;j<N;j++){var o=S.runs[j],l='M40,160L290,'+(160-K*o.b).toFixed(1);if(Math.abs(o.b)<=1.96*(o.s1+(o.s2-o.s1)*g)){di+=l;c++}else dn+=l}
S.in.setAttribute('d',di||'M0,0');S.out.setAttribute('d',dn||'M0,0');var ln=1-s(t,27.5,28);op(S.in,ln);op(S.out,ln);
op(S.c,ln);S.n.textContent='収まった '+c+'回 / '+N+'回';S.no.textContent='はみ出した '+(N-c)+'回は、信頼区間が真の値を外す';
op(S.z,ln);op(S.lb,s(t,22.8,23.4));S.lb.textContent=t<27.75?'頑健標準誤差の95%の幅（約1.7倍）':'本当の標準誤差で作った95%の幅';
op(S.h,s(t,28.1,28.6));S.h1.textContent=Math.round(nn)+'店';op(S.h2,s(t,28.6,29.1));
S.pa.setAttribute('y',160+K*wa+5);S.pa.textContent='±'+wa.toFixed(2);S.pb.setAttribute('y',160-K*wb+5);S.pb.textContent='±'+wb.toFixed(2);
// 票
op(S.w,i3);var y=s(t,16.4,19),mv=0;
S.R.forEach(function(R){var p=R.o[2]+(R.o[3]-R.o[2])*y,L=170*p*s(t,14.3,15);mv+=p*R.o[1];R.a.setAttribute('width',L);R.b.setAttribute('width',L);op(R.a,.8*(1-y));op(R.b,.8*y);R.t.setAttribute('x',98+Math.max(L,170*R.o[2]*s(t,14.3,15)));R.t.textContent=Math.round(100*p)+'%'});
op(S.t1,1-s(t,16.2,16.6));op(S.t2,s(t,16.6,17));
S.nd.setAttribute('transform','translate(0,'+S.V(mv).toFixed(1)+')');S.nt.setAttribute('y',S.V(mv)+7);S.nt.textContent=Math.round(mv);
S.se.textContent='傾きの標準誤差 '+Math.sqrt(mv/1600).toFixed(2)}});
/* aria: 約34秒のアニメーション。人×日の表を1行ごと、ユーザーごと、日ごとに塗り分けて割付をやり直すと、差の散らばりは24円、53円、109円と広がる。相関0.01でも、同じ日の2,000行が一緒に動くと分散の倍率は同じ人の14行を追い越す。日ごとの割付なら標本の大きさは14。 */
Teaser.start({day:186,bounds:[0,6,15.2,23,29.8,34],gate:5.6,
captions:[
'売上の相関は、同じ人の行どうしで0.3、同じ日の行どうしで0.01。<span class="D">差の標準誤差</span>が最大の割り方は？',
'効果ゼロのまま、<span class="A">A</span>と<span class="B">B</span>の割付を何度もやり直す。<span class="D">差</span>の散らばり（標準誤差）は、<b>日ごと</b>が最大。',
'同じ人は14行で頭打ち。同じ日は2,000行。<b>相関が弱くても、一緒に動く行が多い</b>と効いてくる。',
'日ごとに割り付けたなら、日でまとめてから比べる。標本の大きさは28,000ではなく、<b>14</b>。',
'<span class="D">標準誤差</span>のふくらみを決めるのは、相関の強さと、<b>割付が何行をまとめて動かすか</b>の掛け算。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,R=H.rng(186),i,j,k;
function half(n){var a=[],i,j,v;for(i=0;i<n;i++)a.push(i<n/2?1:0);for(i=n-1;i>0;i--){j=Math.floor(R()*(i+1));v=a[i];a[i]=a[j];a[j]=v}return a}
// 塗り分け：横14日×縦10人（2,000人の一部）。15通りを先に作る
S.pat=[0,1,2].map(function(m){var r=[];for(k=0;k<15;k++){var h=half([140,10,14][m]),d=['',''];
 for(i=0;i<10;i++)for(j=0;j<14;j++)d[h[[i*14+j,i,j][m]]]+='M'+j+','+i+'h.84v.84h-.84z';r.push(d)}return r});
// 場面1の相関
var q=S.q=el('g',{},svg);
tx(q,180,30,'2,000人 × 14日 ＝ 28,000行','b');
tx(q,12,188,'売上の相関','b','start');
[['同じ人の行どうし',.3,214],['同じ日の行どうし',.01,244]].forEach(function(r,i){tx(q,12,r[2],r[0],'','start');
 (S.co=S.co||[]).push(el('rect',{x:134,y:r[2]-12,height:14,width:0,style:'fill:var(--sub)'},q));tx(q,140+500*r[1],r[2],String(r[1]),'b','start')});
S.qm=tx(q,180,284,'いちばん不利なのは、どの割り方？','b');
// 場面2・5：割付と差の散らばり
var g=S.g=el('g',{},svg);S.se=[23.9,52.9,108.7];S.top=[16,102,188];var c=S.c=205,u=S.u=.36;
el('line',{x1:c,x2:c,y1:30,y2:258,'class':'li','stroke-dasharray':'3 4'},g);
S.top.forEach(function(y){el('line',{x1:95,x2:315,y1:y+68.5,y2:y+68.5,'class':'li','stroke-width':1.2},g)});
[-200,0,200].forEach(function(v){tx(g,c+u*v,274,(v>0?'+':v<0?'−':'')+Math.abs(v)+'円','s')});
S.ax=tx(g,180,292,'割付をやり直すたびの、差 B−A（効果はゼロ）','s');
// 正規分布の40等分点を、理論の標準誤差に合わせて並べ、出る順だけ乱数で決める
function ph(z){var t=1/(1+.2316419*Math.abs(z)),p=Math.exp(-z*z/2)*.3989423*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-p:p}
var z=[],lo,hi,s2=0;for(i=0;i<40;i++){lo=-4;hi=4;for(k=0;k<30;k++){j=(lo+hi)/2;if(ph(j)<(i+.5)/40)lo=j;else hi=j}z.push(lo);s2+=lo*lo/40}
z=z.map(function(v){return v/Math.sqrt(s2)});
S.dots=S.se.map(function(se,m){var o=z.map(function(v){return[v,R()]}).sort(function(a,b){return a[1]-b[1]}),h={};
 return o.map(function(p){var b=Math.round(u*se*p[0]/5.2);h[b]=(h[b]||0)+1;return{x:c+5.2*b,y:S.top[m]+65.5-5.2*(h[b]-1),e:el('circle',{cx:c+5.2*b,r:2.5,'class':'fd'},g)}})});
S.w=S.se.map(function(se,m){return el('line',{y1:S.top[m]+73,y2:S.top[m]+73,'class':'ld','stroke-width':4},g)});
S.n=['±24円','±53円','±109円'].map(function(s,m){return tx(g,354,S.top[m]+20,s,'D h','end')});
S.l=['1行ずつ','14行ずつ','2,000行ずつ'].map(function(s,m){return tx(g,354,S.top[m]+40,s,'b','end')});
// 割付の表（場面1・2・5で場所だけ変わる）
S.t=['1行ごと','ユーザーごと','日ごと'].map(function(s,m){var o=el('g',{},svg),k=el('g',{},o);return{o:o,k:k,a:el('path',{'class':'fa'},k),b:el('path',{'class':'fb'},k),n:tx(o,0,0,s,'b','start')}});
S.dir=el('g',{},svg);tx(S.dir,12,158,'横：日　縦：人（一部）','s','start');tx(S.dir,300,158,'A','A b','end');tx(S.dir,348,158,'B','B b','end');
el('rect',{x:277,y:147,width:11,height:11,'class':'fa'},S.dir);el('rect',{x:325,y:147,width:11,height:11,'class':'fb'},S.dir);
// 場面3：一緒に動く行数 m と分散の倍率 1+(m−1)ρ
var p=S.p=el('g',{},svg);
el('path',{d:'M44,40V240H346',fill:'none','class':'li','stroke-width':1.2},p);
tx(p,8,24,'分散の倍率','b','start');tx(p,346,288,'まとめて動く行数','b','end');
S.y1=el('line',{x1:44,x2:346,'class':'li','stroke-dasharray':'3 4'},p);S.y1t=tx(p,38,0,'1倍','s','end');
S.xt=[14,500,1000,2000].map(function(v){var o=el('g',{},p);el('line',{y1:240,y2:246,x1:0,x2:0,'class':'li'},o);tx(o,0,262,v<1000?v+'行':v/1000+',000行',v==14||v==2000?'b':'s');return[v,o]});
S.lp=el('line',{'class':'li','stroke-width':4,'stroke-linecap':'round'},p);S.ld=el('line',{'class':'ld','stroke-width':4,'stroke-linecap':'round'},p);
S.cp=el('circle',{r:6.5,style:'fill:var(--sub)'},p);S.cd=el('circle',{r:6.5,'class':'fd'},p);
S.p1=el('g',{},p);tx(S.p1,226,56,'同じ人（相関0.3）','b','end');S.p1n=tx(S.p1,226,82,'','h','end');
S.d1=tx(p,332,228,'同じ日（相関0.01）','D b','end');
S.p2=el('g',{},p);tx(S.p2,60,164,'同じ人','b','start');tx(S.p2,60,184,'4.9倍','b','start');
S.d2=el('g',{},p);tx(S.d2,132,56,'同じ日','D b');S.d2n=tx(S.d2,132,84,'','D h');
S.d3=tx(p,132,108,'標準誤差では 約4.5倍','D b');
// 場面4：28,000行 → 14件
var f=S.f=el('g',{},svg),as=[0,1,1,0,1,0,0,1,0,1,1,0,0,1],dv=[-.9,.35,-1.35,.6,1.1,.1,1.5,-.3,-.5,.8,-.1,.25,-1.7,.5];
S.f1=tx(f,180,36,'','h');S.col=as.map(function(a,j){var d='',i;for(i=0;i<10;i++)d+='M-9,'+(i*13-65)+'h18v11h-18z';
 return{a:a,x:37+22*j,y:126-24*dv[j],p:el('path',{d:d,'class':a?'fb':'fa'},f),c:el('circle',{r:7,'class':a?'fb':'fa'},f)}});
var na=0,nb=0;S.col.forEach(function(o){o.X=o.a?204+20*nb++:36+20*na++});
S.m=[0,1].map(function(a){var y=0;S.col.forEach(function(o){if(o.a==a)y+=o.y/7});return el('line',{x1:a?194:26,x2:a?334:166,y1:y,y2:y,'class':a?'lb':'la','stroke-width':2.5},f)});
S.fd=tx(f,180,222,'横に14日、縦に2,000人（一部）','s');
S.fl=el('g',{},f);tx(S.fl,96,206,'A 7日','A b');tx(S.fl,264,206,'B 7日','B b');tx(S.fl,180,228,'点は1日の平均売上（模式図）','s');
S.fe=el('g',{},f);tx(S.fe,180,264,'28,000行のまま5%の検定をすると、差がなくても','');tx(S.fe,180,288,'67%が「有意」','D h');
return S},
render:function(S,t,H){var s=H.seg,m,op=function(e,v){v=v.toFixed(3);if(e._o!==v){e._o=v;e.setAttribute('opacity',v)}};
var s5=s(t,30,30.6),g2=s(t,6.4,7)*(1-s(t,15.2,15.7))+s5;
op(S.q,1-s(t,6,6.4));op(S.dir,1-s(t,6,6.4));S.co.forEach(function(r,i){r.setAttribute('width',500*[.3,.01][i]*s(t,2.3+.7*i,3.1+.7*i))});op(S.qm,s(t,4.2,4.8));
var mv=t<6.45?0:1,run=t>7.2&&t<13.6?Math.floor((t-7.2)/.46)+1:t>=13.6?14:0;
S.t.forEach(function(o,m){var x=12+119*(1-mv)*m,y=62*(1-mv)+(S.top[m]+18)*mv,k=7-2*mv;x-=4*mv;
 o.k.setAttribute('transform','translate('+x.toFixed(2)+','+y.toFixed(2)+') scale('+k.toFixed(3)+')');
 if(o.r!==run){o.r=run;o.a.setAttribute('d',S.pat[m][run][0]);o.b.setAttribute('d',S.pat[m][run][1])}
 o.n.setAttribute('x',x);o.n.setAttribute('y',y-7+mv);op(o.o,t<6.45?s(t,.2+.5*m,.8+.5*m)*(1-s(t,6,6.4)):s(t,6.5,7)*(1-s(t,15.2,15.7))+s5)});
// 差がたまる
op(S.g,g2);if(g2>0)S.dots.forEach(function(D){D.forEach(function(d,i){var a=7.4+6*Math.pow(i/39,.75),f=s(t,a,a+.4);if(d.f!==f){d.f=f;d.e.setAttribute('cy',(d.y-26*(1-f)).toFixed(1));op(d.e,f)}})});
S.w.forEach(function(e,m){var w=S.u*S.se[m]*s(t,13,13.7);e.setAttribute('x1',S.c-w);e.setAttribute('x2',S.c+w);op(e,s(t,13,13.3));op(S.n[m],s(t,13.2+.15*m,13.7+.15*m));op(S.l[m],s(t,30.8+.3*m,31.4+.3*m))});
// 場面3
op(S.p,H.io(t,15.6,16.2,23,23.4));
var z=s(t,18.2,21),M=Math.exp(Math.log(17)*(1-z)+Math.log(2150)*z),Y=6+17*s(t,18.2,21),X=function(v){return 44+302*(v-1)/(M-1)},V=function(v){return 240-200*v/Y};
var h=1+13*s(t,16.2,17.8),dm=t<18.2?h:Math.min(2000,14+1986*(M-17)/1983),kp=1+.3*(h-1),kd=1+.01*(dm-1);
function ln(e,c,a,b){e.setAttribute('x1',X(1));e.setAttribute('y1',V(1));e.setAttribute('x2',X(a));e.setAttribute('y2',V(b));c.setAttribute('cx',X(a));c.setAttribute('cy',V(b))}
ln(S.lp,S.cp,h,kp);ln(S.ld,S.cd,dm,kd);
S.y1.setAttribute('y1',V(1));S.y1.setAttribute('y2',V(1));S.y1t.setAttribute('y',V(1)+4);
S.xt.forEach(function(r){var x=X(r[0]);r[1].setAttribute('transform','translate('+Math.min(400,x).toFixed(1)+',0)');op(r[1],r[0]==14?1:r[0]==2000?s(-x,-347,-332):s(-x,-346,-300)*s(z,.9,1))});
op(S.p1,1-s(t,18.1,18.5));S.p1n.textContent=kp.toFixed(1)+'倍';op(S.d1,s(t,16.4,17)*(1-s(t,18.1,18.5)));op(S.p2,s(t,20.6,21.1));
op(S.d2,s(t,18.8,19.3));S.d2n.textContent=(kd<9.95?kd.toFixed(1):'約'+kd.toFixed(0))+'倍';op(S.d3,s(t,21.2,21.7));
// 場面4
op(S.f,H.io(t,23.3,23.9,29.8,30.2));var k=s(t,24.6,25.9),r=s(t,26.1,27.1);
S.f1.textContent=k<.5?'28,000行':'14件';op(S.f1,Math.min(1,Math.abs(k-.5)*5));
S.col.forEach(function(o){var x=o.x+(o.X-o.x)*r,y=122+(o.y-122)*k;o.p.setAttribute('transform','translate('+x.toFixed(1)+','+y.toFixed(1)+') scale(1,'+Math.max(.02,1-k).toFixed(3)+')');op(o.p,1-s(k,.8,1));o.c.setAttribute('cx',x);o.c.setAttribute('cy',y);op(o.c,s(k,.7,.95))});
op(S.fd,1-s(k,0,.4));S.m.forEach(function(e){op(e,s(t,27,27.5))});op(S.fl,s(t,27,27.5));op(S.fe,s(t,27.6,28.2))}});
/* aria: 約34秒のアニメーション。無意味な列を足すと、予測の線が手元の売上の偶然のぶれに寄っていき、手元の誤差は9.5万円から7.1万円に下がる。同じ予測を新しい日の売上に当てると、誤差は10.5万円から12.2万円に増える。二乗誤差の期待値で見ると、無意味な列が手元から減らした分と同じだけ、新しいデータの誤差に積まれる。 */
Teaser.start({day:187,bounds:[0,5.8,14.4,21.8,29.2,34],gate:5.4,
captions:[
'50日分の売上の予測に、乱数で作った<b>無意味な列</b>を20本足した。<span class="B">明日からの誤差</span>は？',
'列を足すほど、<span class="D">予測</span>は<span class="A">手元の売上</span>に寄っていく。寄せた先は、ただの<b>偶然のぶれ</b>。',
'<span class="B">新しい売上</span>は、ぶれ方が別物。寄せた分だけ、<span class="D">予測</span>は余計に外れる。',
'無意味な列1本ごとに、二乗誤差は<span class="A">手元のデータ</span>で σ²/n 減り、<span class="B">新しいデータ</span>で同じだけ増える。',
'<span class="A">手元の二乗誤差</span>は、平均で <span class="D">2pσ²/n</span> だけ甘い。<b>最小二乗なら、係数の数 p から補正できる。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,R=H.rng(12),n=50,i,j,k;
// 場面1：説明変数の表に、乱数の列が足されていく
var q=S.q=el('g',{},svg);
function col(j,f){var d='',i;for(i=0;i<13;i++)if(f||R()<.5)d+='M'+(30+12*j)+','+(56+9*i)+'h10v7.4h-10z';return el('path',{d:d,style:'fill:var(--sub)','fill-opacity':f?.45:.9},q)}
for(j=0;j<5;j++)col(j,1);S.nc=[];for(j=5;j<25;j++)S.nc.push(col(j,0));
tx(q,30,24,'切片と','','start');tx(q,30,44,'効く変数4つ','','start');S.nt=tx(q,328,44,'乱数の列 ＋20本','b','end');tx(q,180,192,'↓ 50日分','s');
tx(q,26,228,'手元の誤差','A b','start');S.q1=tx(q,26,258,'','A h','start');
S.q2=el('g',{},q);tx(S.q2,190,228,'明日からの誤差','B b','start');tx(S.q2,190,258,'？','B h','start');tx(S.q2,190,284,'下がる・同じ・上がる','','start');
// 場面2・3：偶然のぶれの「平均どおりに作った一例」。σ=10万円、直交させた列1本ごとに y の成分をちょうど±σ にする
function N(){return Math.sqrt(-2*Math.log(R()+1e-12))*Math.cos(2*Math.PI*R())}
function dot(a,b){for(var s=0,i=0;i<n;i++)s+=a[i]*b[i];return s}
function perp(len){var v=[],i,r;for(i=0;i<n;i++)v.push(N());for(r=0;r<2;r++)Q.forEach(function(u){var c=dot(u,v);for(i=0;i<n;i++)v[i]-=c*u[i]});var l=len/Math.sqrt(dot(v,v));return v.map(function(x){return x*l})}
var Q=[];for(i=0,k=[];i<n;i++)k.push(1/Math.sqrt(n));Q.push(k);while(Q.length<25)Q.push(perp(1));
S.F=Q.map(function(u){var s=R()<.5?-10:10;return u.map(function(x){return s*x})});
var y=perp(50),w=perp(Math.sqrt(5000));S.F.forEach(function(u){for(i=0;i<n;i++)y[i]+=u[i]});S.y=y;S.w=w;
var g=S.g=el('g',{},svg);S.X=function(i){return 20+6.53*i};S.Y=function(v){return 166-3*v};
el('line',{x1:14,x2:346,y1:166,y2:166,'class':'li','stroke-dasharray':'4 4'},g);
S.sa=el('path',{fill:'none','class':'la','stroke-width':1.6,'stroke-opacity':.55},g);S.sb=el('path',{fill:'none','class':'lb','stroke-width':1.6,'stroke-opacity':.55},g);
S.f=el('path',{fill:'none','class':'ld','stroke-width':2.6,'stroke-linejoin':'round'},g);
S.da=el('g',{},g);S.db=el('g',{},g);for(i=0;i<n;i++){el('circle',{cx:S.X(i),cy:S.Y(y[i]),r:3,'class':'fa'},S.da);el('circle',{cx:S.X(i),cy:S.Y(w[i]),r:3,'class':'fb'},S.db)}
S.np=tx(g,14,26,'','b','start');S.la=tx(g,346,26,'手元の誤差','A b','end');S.lb=tx(g,346,26,'新しいデータの誤差','B b','end');
S.ea=tx(g,346,52,'','A h','end');S.eb=tx(g,346,52,'','B h','end');
tx(g,14,48,'点：売上','','start');tx(g,82,48,'線：予測','D b','start');
tx(g,180,272,'横：50日　縦：本当の平均からのずれ','s');tx(g,180,290,'偶然のぶれ σ＝10万円、平均どおりに作った一例','s');
// 場面4・5：1日あたりの二乗誤差。σ² を 130px とする
var b=S.b=el('g',{},svg);S.U=130;S.y0=262;
el('line',{x1:44,x2:340,y1:S.y0,y2:S.y0,'class':'li','stroke-width':1.2},b);
S.ba=el('rect',{x:70,width:90,'class':'fa','fill-opacity':.35},b);S.bb=el('rect',{x:226,width:90,'class':'fb','fill-opacity':.35},b);
S.bo=el('rect',{x:226,width:90,'class':'fd','fill-opacity':.5},b);
S.gh=el('rect',{x:70,y:S.y0-S.U,width:90,fill:'none','class':'ld','stroke-dasharray':'4 3','stroke-width':1.5},b);
S.pc=[];for(i=0;i<20;i++)S.pc.push(el('rect',{x:70,width:90,height:S.U/50-.7,'class':'fd'},b));
el('line',{x1:44,x2:340,y1:S.y0-S.U,y2:S.y0-S.U,'class':'li','stroke-dasharray':'4 4'},b);tx(b,38,S.y0-S.U+5,'σ²','b','end');
tx(b,115,282,'手元のデータ','A b');tx(b,271,282,'新しいデータ','B b');
S.va=tx(b,115,0,'','A h');S.vb=tx(b,271,0,'','B h');S.bp=tx(b,14,26,'','b','start');S.bs=tx(b,14,48,'1日あたりの二乗誤差（期待値、n＝50）','s','start');
S.up=el('rect',{x:70,width:90,'class':'fd','fill-opacity':.5},b);S.eq=el('line',{x1:70,x2:316,y1:S.y0-1.5*S.U,y2:S.y0-1.5*S.U,'class':'ld','stroke-width':2.5},b);
S.ut=tx(b,115,S.y0-.75*S.U+7,'2pσ²/n','h');
return S},
render:function(S,t,H){var s=H.seg,op=function(e,v){v=v.toFixed(3);if(e._o!==v){e._o=v;e.setAttribute('opacity',v)}},i,j;
op(S.q,1-s(t,5.8,6.2));var c1=0;if(t<6.3)S.nc.forEach(function(e,j){var a=1.2+.1*j,f=s(t,a,a+.3);op(e,f);e.setAttribute('transform','translate('+(14*(1-f)).toFixed(1)+',0)');c1+=f});
op(S.nt,s(t,1,1.5));S.q1.textContent=(10*Math.sqrt(1-(5+c1)/50)).toFixed(1)+'万円';op(S.q2,s(t,3.8,4.4));
// 列を足す → 予測が動く
op(S.g,H.io(t,6.2,6.8,21.8,22.2));
var p=t<14.4?5+20*s(t,8,12.6):t<16.6?5+20*(1-s(t,14.6,15.4)):5+20*s(t,16.7,20);
var nw=s(t,15.4,16),X=S.X,Y=S.Y,f=[],d='',A='',B='',ea=0,eb=0;
if(t>6&&t<22.4){for(i=0;i<50;i++){var v=0;for(j=0;j<25;j++)v+=S.F[j][i]*Math.max(0,Math.min(1,p-j));f.push(v);var x=X(i).toFixed(1),yy=Y(v).toFixed(1);
d+=(i?'L':'M')+x+','+yy;A+='M'+x+','+yy+'V'+Y(S.y[i]).toFixed(1);B+='M'+x+','+yy+'V'+Y(S.w[i]).toFixed(1);ea+=Math.pow(S.y[i]-v,2)/50;eb+=Math.pow(S.w[i]-v,2)/50}
S.f.setAttribute('d',d);S.sa.setAttribute('d',A);S.sb.setAttribute('d',B);
S.np.textContent='係数 '+Math.round(p)+'個（無意味 '+Math.round(p-5)+'）';S.ea.textContent=Math.sqrt(ea).toFixed(1)+'万円';S.eb.textContent=Math.sqrt(eb).toFixed(1)+'万円'}
var od=1-s(t,14.5,15);[S.da,S.sa,S.la,S.ea].forEach(function(e){op(e,od)});[S.db,S.sb,S.lb,S.eb].forEach(function(e){op(e,nw)});
// 減った分が、そのまま向こうに積まれる
op(S.b,s(t,22.1,22.7));if(t<22)return;var U=S.U,y0=S.y0,out=0,inn=0;
S.pc.forEach(function(e,i){var c=Math.floor(i/5),a=23.5+1.05*c,k=s(t,a,a+.85),on=t>=a&&t<a+.85;if(t>=a)out++;if(t>=a+.85)inn++;
 var ya=y0-U*(45-i)/50,yb=y0-U*(60+10*c-i)/50;e.setAttribute('x',70+156*k);e.setAttribute('y',ya+(yb-ya)*k-26*Math.sin(Math.PI*k));op(e,on?1:0)});
var ha=U*(45-out)/50,hb=U*(5+inn)/50;function R(e,y,h){e.setAttribute('y',y);e.setAttribute('height',Math.max(0,h))}
R(S.ba,y0-ha,ha);R(S.bb,y0-U,U);R(S.bo,y0-U-hb,hb);S.gh.setAttribute('height',U-ha);
S.va.textContent=((45-inn)/50).toFixed(2).replace(/0$/,'')+'σ²';S.vb.textContent=((55+inn)/50).toFixed(2).replace(/0$/,'')+'σ²';S.va.setAttribute('y',y0-ha/2+7);S.vb.setAttribute('y',y0-U/2+7);
S.bp.textContent='推定した係数 p ＝ '+(5+inn)+'個';
var u=s(t,29.8,31.6);R(S.up,y0-U/2-U*u,U*u);op(S.up,u>0?1:0);op(S.gh,1-s(t,29.4,29.8));op(S.ut,s(t,31,31.6));op(S.eq,s(t,31.7,32.2))}});
/* aria: 約33秒のアニメーション。手元のデータの対数尤度の山は、データを取り直すたびに横へずれ、ずれた分だけ頂上が持ち上がる。頂上の位置で新しいデータの山を見ると、同じ分だけ低い。平均は上下に2分の1ずつで、母数1個につき1点甘い。曜日別の7個から7点、毎日同じの1個から1点を引くと、4.35点の差が逆転する。 */
Teaser.start({day:188,bounds:[0,5.6,15.8,21.6,29.4,33.6],gate:5.2,
captions:[
'<span class="A">7日分の成約</span>への当てはまりは、曜日別が圧勝。では<b>来週の予測</b>に使うなら、どっち？',
'<span class="A">手元のデータの山</span>は、頂上が<b>高すぎる所</b>に来る。同じ場所を<span class="D">新しいデータ</span>で測ると、低い。',
'推定値が真の値から<b>ずれた分</b>だけ、<span class="A">手元では得</span>、<span class="D">本番では損</span>。合わせて平均<b>1点</b>、甘く見える。',
'甘さは母数<b>1個につき1点</b>。曜日別から7点、毎日同じから1点を引くと、順位が<b>逆転</b>する。',
'<span class="A">手元の対数尤度</span>から<b>母数の数</b>を引くと、<span class="D">予測の実力</span>の見積もりになる。−2倍したものがAIC。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 場面1：Day 131 の曜日データ（各曜日1万人）
var q=S.q=el('g',{},svg),c=[288,296,309,280,301,332,334],m=305.714,X=function(i){return 26+30*i};
S.rows=[[34,'毎日同じCVR','母数1個','0'],[152,'曜日ごとに別のCVR','母数7個','＋4.35']].map(function(r,k){
var g=el('g',{},q),Y=function(v){return r[0]+62-.95*(v-m)},o={g:g,l:[]};
tx(g,12,r[0]-4,r[1],'b','start');tx(g,346,r[0]-4,'最大対数尤度','s','end');tx(g,346,r[0]+48,r[3],'h','end');tx(g,346,r[0]+72,k?'尤度の比で77倍':'（基準）','s','end');tx(g,12,r[0]+13,r[2],'s','start');
if(k)c.forEach(function(v,i){o.l.push(el('line',{x1:X(i)-11,x2:X(i)-11,y1:Y(v),y2:Y(v),style:'stroke:var(--ink)','stroke-width':3},g))});
else o.l.push(el('line',{x1:X(0)-11,x2:X(0)-11,y1:Y(m),y2:Y(m),style:'stroke:var(--ink)','stroke-width':3},g));
c.forEach(function(v,i){el('circle',{cx:X(i),cy:Y(v),r:5,'class':'fa'},g);if(k)tx(g,X(i),r[0]+107,'月火水木金土日'[i],'s')});
return o});
S.ask=tx(q,180,287,'来週をよく当てるのは？','b');
// 場面2・3・5：2つの山
var r=H.rng(1716);S.z=[];while(S.z.length<300){var u=Math.sqrt(-2*Math.log(1-r())),v=2*Math.PI*r();S.z.push(u*Math.cos(v),u*Math.sin(v))}
S.cs=[0];S.z.forEach(function(z,i){S.cs.push(S.cs[i]+z*z/2)});
var C='a2.5,2.5 0 1 0 5,0a2.5,2.5 0 1 0 -5,0',M=function(z,k){return 'M'+(141.5+48*z).toFixed(1)+','+(144+k*z*z).toFixed(1)+C};S.pu=S.z.map(function(z){return M(z,-16)});S.pl=S.z.map(function(z){return M(z,16)});
var g=S.g=el('g',{},svg);
S.lv=el('line',{x1:10,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
S.v0=el('line',{y2:262,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
el('line',{x1:10,x2:276,y1:262,y2:262,'class':'li','stroke-width':1.5},g);
S.da=el('path',{'class':'fa','fill-opacity':.5},g);
S.dd=el('path',{'class':'fd','fill-opacity':.5},g);
S.hd=el('path',{'class':'ld',fill:'none','stroke-width':3},g);S.ha=el('path',{'class':'la',fill:'none','stroke-width':3},g);
S.ga=el('line',{'class':'la','stroke-width':6},g);S.gd=el('line',{'class':'ld','stroke-width':6},g);
S.pa=el('circle',{r:6,'class':'fa'},g);S.pd=el('circle',{r:6,'class':'fd'},g);
S.ve=el('line',{y2:262,'class':'li','stroke-width':1.2,'stroke-opacity':.6},g);
S.t0=tx(g,0,278,'真の値','s');S.te=tx(g,0,294,'推定値','b');
S.na=tx(g,144,30,'手元の対数尤度','A b');S.nd=tx(g,144,49,'新しいデータでの平均','D b');
// 右の平均
var k=S.k=el('g',{},g);S.kt=tx(k,318,68,'','s');tx(k,318,50,'平均すると','s');
S.ka=el('rect',{x:300,width:36,'class':'fa'},k);S.kd=el('rect',{x:300,width:36,y:144,'class':'fd'},k);
S.ca=tx(k,318,0,'','A h');S.cd=tx(k,318,0,'','D h');
// 場面3：半分ずつ
S.h=el('g',{},g);S.h1=tx(S.h,0,0,'1/2','A h','start');S.h2=tx(S.h,0,0,'1/2','D h','start');
S.br=el('path',{style:'stroke:var(--ink)',fill:'none','stroke-width':2},S.h);S.h3=tx(S.h,0,0,'1点','h','start');
// 場面4：甘さを引く
var f=S.f=el('g',{},svg),V=S.V=function(v){return 66+26*(4.35-v)};
S.col=[[96,0,1,'毎日同じ','0','−1'],[254,4.35,7,'曜日別','4.35','−2.65']].map(function(r){var o={v:r[1],n:r[2],x:r[0],b:[]};
for(var i=0;i<r[2];i++)o.b.push([el('rect',{x:r[0]-30,y:V(r[1]-i)+1.5,width:60,height:23,rx:3,style:'fill:var(--mk);stroke:var(--sub)','stroke-width':1},f),tx(f,r[0],V(r[1]-i)+18,'−1','')]);
el('line',{x1:r[0]-42,x2:r[0]+42,y1:V(r[1]),y2:V(r[1]),'class':'la','stroke-width':4},f);
o.l=el('line',{x1:r[0]-42,x2:r[0]+42,'class':'ld','stroke-width':4},f);
o.a=tx(f,r[0],V(r[1])-9,r[4],'A h');o.d=tx(f,r[0],0,'','D h');tx(f,r[0],r[2]>1?20:132,r[3]+'（'+r[2]+'個）','b');return o});
S.win=el('g',{},f);el('line',{x1:138,x2:212,y1:V(-1),y2:V(-1),'class':'ld','stroke-width':1.5,'stroke-dasharray':'4 4'},S.win);
S.ar=H.arrow(S.win,'d');S.ar.set(186,V(-1),186,V(-2.65));tx(S.win,176,V(-2.65)-2,'1.65点差','D b','end');tx(f,180,295,'1点＝モデルが正しく、データが十分多いときの平均','s');tx(f,12,24,'最大対数尤度','s','start');tx(f,12,41,'（毎日同じ＝0）','s','start');
// 場面5
S.e=el('g',{},svg);tx(S.e,180,268,'AIC ＝ −2×（最大対数尤度 − 母数の数）','b');tx(S.e,180,290,'AICが小さいモデルほど、次のデータをよく当てる見込み','s');
S.axis=g.childNodes[2];
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,set=function(e,a){for(var k in a)e.setAttribute(k,typeof a[k]==='number'?a[k].toFixed(2):a[k])};
var on5=s(t,29.9,30.5),fin=t>29.6;
op(S.q,1-s(t,5.4,5.9));S.rows.forEach(function(o,k){op(o.g,s(t,.1+1.6*k,.6+1.6*k));o.l.forEach(function(l,i){var a=k?2+.12*i:.7,w=k?22:202;l.setAttribute('x2',(+l.getAttribute('x1')+w*s(t,a,a+(k?.4:.9))).toFixed(1))})});op(S.ask,s(t,3.7,4.3));
op(S.g,H.io(t,5.9,6.5,21.4,21.8)+on5);op(S.f,H.io(t,21.9,22.4,29.2,29.6));op(S.e,on5);
// 推定値の動き。z は標準誤差で測ったずれ
var T0=6.8,P=1.15,u=(t-T0)/P,n=0,z;
if(u<4){i=Math.max(0,Math.floor(u));var a=i?S.z[i-1]:0;z=u<0?0:a+(S.z[i]-a)*s(u-i,0,.5);n=u<0?0:i+(u-i>=.5?1:0)}
else{n=Math.min(300,Math.round(4+296*Math.pow(s(t,T0+4*P,14.4),2)));z=S.z[n-1]}
var q=s(t,15.7,16.7),zoom=fin?1:q,h2=1-s(t,15.5,15.9);
if(fin){z=1;n=300}else z=z+(1-z)*q;
var U=32+58*zoom,W=48+34*zoom,x0=144-24*zoom,L=144+(fin?-18:6)*zoom,B=fin?236:262,Xz=x0+W*z,g=z*z/2*U;
function hill(xc,top){var d=Math.sqrt(2*Math.max(0,B-top)/U)*W;return H.curve(function(x){var h=(x-xc)/W;return top+h*h/2*U},Math.max(10,xc-d),Math.min(276-18*zoom,xc+d),50)}
S.hd.setAttribute('d',hill(x0,L));S.ha.setAttribute('d',hill(Xz,L-g));
set(S.lv,{y1:L,y2:L,x2:h2>0&&!fin?340:Xz});set(S.v0,{x1:x0,x2:x0,y1:L,y2:B});set(S.axis,{y1:B,y2:B});
set(S.ga,{x1:Xz,x2:Xz,y1:L,y2:L-g});set(S.gd,{x1:Xz,x2:Xz,y1:L,y2:L+g});set(S.pa,{cx:Xz,cy:L-g});set(S.pd,{cx:Xz,cy:L+g});
set(S.ve,{x1:Xz,x2:Xz,y1:Math.min(B,L+g+6),y2:B});S.t0.setAttribute('x',x0);S.te.setAttribute('x',Xz);
S.t0.setAttribute('y',B+16);S.te.setAttribute('y',zoom?B+16:294);op(S.te,s(t,6.6,7)*(q>0&&q<1&&!fin?0:1));op(S.t0,1);
if(fin){op(S.t0,0);op(S.te,0)}
var on=h2>0&&!fin,da=on?S.pu.slice(0,n).join(''):'',dd=on?S.pl.slice(0,n).join(''):'';
S.da.setAttribute('d',da||'M0,0');S.dd.setAttribute('d',dd||'M0,0');op(S.da,da?h2:0);op(S.dd,dd?h2:0);
var m=n?S.cs[n]/n:0,mh=32*m;set(S.ka,{y:144-mh,height:mh});set(S.kd,{height:mh});S.ca.textContent='＋'+m.toFixed(2);S.cd.textContent='−'+m.toFixed(2);
S.ca.setAttribute('y',(136-mh).toFixed(1));S.cd.setAttribute('y',(144+mh+23).toFixed(1));S.kt.textContent=n+'回';op(S.k,n?h2:0);if(fin)op(S.k,0);
// 半分ずつ
set(S.h1,{x:Xz+12,y:L-g/2+7});set(S.h2,{x:Xz+12,y:L+g/2+7});
S.br.setAttribute('d','M'+(Xz+62)+','+(L-g)+'h9v'+(2*g)+'h-9');set(S.h3,{x:Xz+80,y:L+8});
op(S.h,s(t,17.1,17.7));op(S.br,s(t,18.6,19.1));op(S.h3,s(t,18.6,19.1));
// 甘さを引く
S.col.forEach(function(o,k){var p=k?(t-23.4)/.55:(t-23.4)/.55,c=Math.max(0,Math.min(o.n,p)),j=Math.floor(c),w=Math.min(o.n,j+s(c-j,0,.8)),v=o.v-w;
o.b.forEach(function(b,i){var a=Math.max(0,Math.min(1,(w-i-.6)/.4));op(b[0],a);op(b[1],a)});
set(o.l,{y1:S.V(v),y2:S.V(v)});o.d.setAttribute('y',(S.V(v)+24).toFixed(1));o.d.textContent=(v<0?'−':'')+Math.abs(v).toFixed(k?2:0);op(o.l,w>0?1:0);op(o.d,s(w,.6,1))});
op(S.win,s(t,27.4,27.9))}});
/* aria: 約33秒のアニメーション。データを増やすと推定のぶれの山は細くなるが、AICの境目も同じだけ狭くなり、無関係な変数を採用する確率は15.7%のまま動かない。BICは件数とともに境目を遠ざけるので0に向かうが、1万件で弱い本物の効果を拾う確率は、AICの72%に対し15%にとどまる。 */
Teaser.start({day:189,bounds:[0,5.6,14.2,22.4,29.2,33.6],gate:5.2,
captions:[
'売上に<b>無関係な変数</b>を<span class="A">AIC</span>がうっかり採用する確率は、100件で約16%。では<b>100万件</b>なら？',
'データを増やすと山は細くなる。でも<span class="A">AICの境目</span>も同じだけ狭まり、はみ出す割合は<b>変わらない</b>。',
'<span class="B">BIC</span>は、件数が増えるほど境目を<b>遠ざける</b>。だから間違って採用する確率は0に向かう。',
'そのかわり<span class="B">BIC</span>は、<span class="D">弱い本物の効果</span>を見落としやすい。1万件あっても、拾える確率は15%。',
'<span class="A">AIC</span>の境目は止まったまま、<span class="B">BIC</span>の境目は遠ざかる。<b>予測</b>ならAIC、<b>正しいモデルの特定</b>ならBIC。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
S.fm=function(n){if(n>=9950){var a=n/1e4;return (a<10?Math.round(a*2)/2:Math.round(a))+'万件'}var k=n<1000?10:100;return Math.round(n/k)*k+'件'};
S.Phi=function(x){if(x<0)return 1-S.Phi(-x);var k=1/(1+.2316419*x);return 1-Math.exp(-x*x/2)*.3989422804*k*(.31938153+k*(-.356563782+k*(1.781477937+k*(-1.821255978+k*1.330274429))))};
S.out=function(w,m){return S.Phi(m-w)+S.Phi(-m-w)};
// 場面1：確率のグラフ
var q=S.q=el('g',{},svg),gx=function(l){return 52+62*(l-2)},gy=function(p){return 234-9.4*p};
tx(q,12,30,'無関係な変数を採用する確率','b','start');
el('path',{d:'M36,60V234H342','class':'li',fill:'none','stroke-width':1.5},q);
[[2,'100件'],[4,'1万件'],[6,'100万件']].forEach(function(r){tx(q,gx(r[0]),254,r[1],'s')});
S.gs=[15.73,7,.3].map(function(p,k){return{p:p,y0:gy(15.73),y1:gy(p),l:el('path',{'class':'li',fill:'none','stroke-width':2.5,'stroke-dasharray':'5 5'},q),t:tx(q,gx(6)+18,gy(p)+7+(k===2?-6:0),'？','h')}});
S.gx=gx;S.p0=el('circle',{cx:gx(2),cy:gy(15.73),r:7,'class':'fa'},q);S.pt=tx(q,gx(2),gy(15.73)-16,'約16%','A h','start');
S.ask=tx(q,180,286,'0に近づく？　半分？　そのまま？','b');
// 場面2〜5：山と境目
var g=S.g=el('g',{},svg);
S.gh=el('path',{'class':'li',fill:'none','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
S.m=el('path',{style:'fill:var(--line)','fill-opacity':.55},g);
S.ta=el('path',{'class':'fa','fill-opacity':.75},g);S.tb=el('path',{'class':'fb','fill-opacity':.9},g);
S.ml=el('path',{fill:'none','stroke-width':2.5},g);
S.ax=el('line',{x1:8,x2:352,'class':'li','stroke-width':1.5},g);
S.wa=[0,1].map(function(){return el('line',{'class':'la','stroke-width':3},g)});S.wb=[0,1].map(function(){return el('line',{'class':'lb','stroke-width':3},g)});
S.la=tx(g,0,0,'AIC','A b');S.lb=tx(g,0,0,'BIC','B b');S.n=tx(g,12,30,'','h','start');
S.a2=el('g',{},g);tx(S.a2,180,266,'0','s');tx(S.a2,180,286,'推定した係数（本当は0）','s');
tx(S.a2,348,118,'はみ出す割合','s','end');S.p2=tx(S.a2,348,144,'','A h','end');tx(S.a2,348,30,'境目：標準誤差の1.41倍','s','end');
// 場面3：下のグラフ
var f=S.f=el('g',{},g),X=S.X=function(l){return 56+59*(l-2)},Y=S.Y=function(p){return 270-3.7*p};
tx(f,348,30,'本当は効果0の変数','s','end');tx(f,180,164,'t値（推定した係数 ÷ 標準誤差）','s');tx(f,12,196,'間違って採用する確率','b','start');
el('path',{d:'M40,206V270H300','class':'li',fill:'none','stroke-width':1.5},f);[[2,'100件'],[4,'1万件'],[6,'100万件']].forEach(function(r){tx(f,X(r[0]),288,r[1],'s')});
S.ca=el('path',{'class':'la',fill:'none','stroke-width':3},f);S.cb=el('path',{'class':'lb',fill:'none','stroke-width':3},f);
S.da=el('circle',{r:5.5,'class':'fa'},f);S.db=el('circle',{r:5.5,'class':'fb'},f);S.na=tx(f,0,0,'','A b','start');S.nb=tx(f,0,0,'','B b','start');
// 場面4：弱い効果
var c=S.c=el('g',{},g);S.ct=tx(c,12,30,'','D b','start');tx(c,147,188,'0','s');tx(c,223,188,'2','s');tx(c,348,188,'t値','s','end');
tx(c,12,212,'採用する確率','b','start');
S.bar=[['AIC','A','a',242],['BIC','B','b',278]].map(function(r){tx(c,12,r[3]+5,r[0],r[1]+' b','start');el('rect',{x:52,y:r[3]-10,width:226,height:20,style:'fill:var(--line)','fill-opacity':.6},c);
return{r:el('rect',{x:52,y:r[3]-10,height:20,'class':'f'+r[2]},c),t:tx(c,348,r[3]+7,'',r[1]+' h','end')}});
// 場面5
var e=S.e=el('g',{},g);S.ar=[H.arrow(e,'b'),H.arrow(e,'b')];
tx(e,352,175,'t値','s','end');tx(e,180,196,'AIC：境目は √2 のまま','A b');tx(e,180,217,'無関係な変数も、いつまでも15.7%は採用','');
tx(e,180,251,'BIC：境目は √log n','B b');tx(e,180,272,'間違いは0へ。弱い効果は見落としやすい','');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,set=function(e,a){for(var k in a)e.setAttribute(k,typeof a[k]==='number'?a[k].toFixed(2):a[k])};
op(S.q,1-s(t,5.4,5.9));op(S.p0,s(t,.3,.7));op(S.pt,s(t,.5,.9));
S.gs.forEach(function(o,k){var z=s(t,1.5+.6*k,2.7+.6*k),x0=S.gx(2)+10,x1=S.gx(6),d='M'+x0+','+o.y0;for(i=1;i<=24;i++){var v=i/24*z;d+='L'+(x0+(x1-x0)*v).toFixed(1)+','+(o.y0+(o.y1-o.y0)*(1-Math.pow(1-v,2))).toFixed(1)}o.l.setAttribute('d',d);op(o.t,s(z,.85,1))});op(S.ask,s(t,3.9,4.4));
var k=t<14.2?2:t<22.4?3:t<29.2?4:5,B=[14.2,22.4,29.2],a=t<14.2?H.io(t,5.9,6.4,13.8,14.2):t<22.4?H.io(t,14.3,14.8,22,22.4):t<29.2?H.io(t,22.5,23,28.8,29.2):s(t,29.3,29.8);
op(S.g,a);op(S.a2,k===2?1:0);op(S.f,k===3?1:0);op(S.c,k===4?1:0);op(S.e,k===5?1:0);op(S.n,k!==4?1:0);
// 山の形：u=標準誤差1つ分の幅、h=高さ、m=山の中心（t値）
var n=k===2?100*Math.pow(9,s(t,7.8,12)):k===3?Math.pow(10,2+4*s(t,15.8,20.6)):k===4?1e4:Math.exp(Math.pow(2.146+1.571*s(t,30.2,31.6),2)),u=k===2?52*Math.sqrt(100/n):k===4?38:40,h=k===2?60*Math.sqrt(n/100):k===3?92:100,b=k===2?250:k===3?148:k===4?170:158,x0=k===4?147:180,m=k===4?2*s(t,24.2,26.6):0;
var wA=Math.SQRT2,wB=Math.sqrt(Math.log(n));
function y(x){var v=(x-x0)/u-m;return b-h*Math.exp(-v*v/2)}
function area(p,q){p=Math.max(8,p);q=Math.min(352,q);if(q<=p)return '';return 'M'+p.toFixed(1)+','+b+H.curve(y,p,q,40).replace('M','L')+'L'+q.toFixed(1)+','+b+'z'}
var c0=x0+m*u,lo=Math.max(8,c0-4.2*u),hi=Math.min(352,c0+4.2*u);
S.m.setAttribute('d',area(lo,hi));S.ml.setAttribute('d',H.curve(y,lo,hi,90));S.ml.setAttribute('class',m>.05?'ld':'li');
S.ta.setAttribute('d',(area(lo,x0-wA*u)+area(x0+wA*u,hi))||'M0,0');S.tb.setAttribute('d',(area(lo,x0-wB*u)+area(x0+wB*u,hi))||'M0,0');
S.gh.setAttribute('d',H.curve(function(x){var v=(x-180)/52;return 250-60*Math.exp(-v*v/2)},8,352,60));op(S.gh,k===2?s(n,120,250):0);
var top=k===2?62:k===3?54:k===4?56:50,g2=k===2?0:k===3?s(t,14.9,15.4):1;
S.wa.forEach(function(e,i){var x=x0+(i?1:-1)*wA*u;set(e,{x1:x,x2:x,y1:top,y2:b})});S.wb.forEach(function(e,i){var x=x0+(i?1:-1)*wB*u;set(e,{x1:x,x2:x,y1:top,y2:b});op(e,g2)});op(S.tb,g2);
S.la.textContent=k===2?'AICの境目':'AIC';S.la.setAttribute('text-anchor',k===2?'start':'middle');set(S.la,{x:x0+wA*u+(k===2?7:0),y:k===2?74:top-7});set(S.lb,{x:x0+wB*u,y:top-7});op(S.lb,g2);
set(S.ax,{y1:b,y2:b});S.n.textContent=S.fm(n);
S.ct.textContent=(m<.05?'効果のない':'弱い効果のある')+'変数（1万件、t値の平均は'+(m<.05?'0':m>1.995?'2':m.toFixed(1))+'）';
S.p2.textContent=(100*S.out(wA,0)).toFixed(1)+'%';
// 確率の軌跡
var L=Math.log(n)/Math.LN10,xe=S.X(L),fb=function(l){return 100*S.out(Math.sqrt(l*Math.LN10),0)},pb=fb(L);
if(k===3){var x2=S.X(2);S.ca.setAttribute('d','M'+x2+','+S.Y(15.73).toFixed(1)+'H'+(xe+.01).toFixed(2));S.cb.setAttribute('d',H.curve(function(x){return S.Y(fb(2+(x-x2)/59))},x2,xe+.01,30));
set(S.da,{cx:xe,cy:S.Y(15.73)});set(S.db,{cx:xe,cy:S.Y(pb)});set(S.na,{x:xe+10,y:S.Y(15.73)+5});set(S.nb,{x:xe+10,y:S.Y(pb)-8});
S.na.textContent='15.7%';S.nb.textContent=(pb<.995?pb.toFixed(2):pb.toFixed(1))+'%';op(S.cb,g2);op(S.db,g2);op(S.nb,g2)}
S.bar.forEach(function(o,i){var p=S.out(i?wB:wA,m);if(k!==4)p=.5;set(o.r,{width:226*p});o.t.textContent=p<.0095?(100*p).toFixed(1)+'%':Math.round(100*p)+'%'});
var z=s(t,30.2,31.6);S.ar.forEach(function(r,i){var d=i?1:-1,x=180+d*2.146*40;r.set(x,108,x+d*(3.717-2.146)*40*z-d*2,108)});
if(k===5)S.wb.forEach(function(e,i){var x=180+(i?1:-1)*(2.146+1.571*z)*40;set(e,{x1:x,x2:x});if(i)S.lb.setAttribute('x',x)})
}});
/* aria: 約33秒のアニメーション。2つの係数の平面で、最小二乗の推定値はデータを取り直すたびに斜めに長く散る。罰λを0から4に強めると点の群れが縮み、中心は真の値から少しずれるが、平均二乗誤差は1.64から0.47に下がる。λの最初の一歩では、分散の減りが大きく、偏りの2乗の増えはごくわずか。 */
Teaser.start({day:190,bounds:[0,5.4,15,22.6,29,33.5],gate:5,
captions:[
'一緒に動く2つの広告費で売上を回帰。<span class="A">最小二乗</span>ではSNSがマイナス。推定を<b>わざと偏らせて</b>、真の値に近づける？',
'<span class="A">最小二乗</span>は、データを取り直すたび大きく散る。罰λで<span class="D">縮める</span>と中心はずれるが、この例では<b>誤差が7割減る</b>。',
'λを少し入れると、分散は0.49減り、偏りの害は0.01増えるだけ。<b>害は2乗で効く</b>から、最初の一歩は必ず得。',
'今回の係数も、λ=4でSNSは<span class="D">プラス</span>に。ただし偏った値なので、<b>効果の推定値としては報告しない</b>。',
'<b>少し偏らせて、散らばりを大きく減らす。</b>それが<span class="D">リッジ回帰</span>。ただしλを大きくしすぎると、逆に損もする。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,R=Math.SQRT2;
// 固有値 97.5（和の方向）と 2.5（差の方向）、σ²=4、真の値 (1.5, 0.5)
S.V=function(l){return 390/Math.pow(97.5+l,2)+10/Math.pow(2.5+l,2)};
S.B=function(l){return 2*l*l/Math.pow(97.5+l,2)+.5*l*l/Math.pow(2.5+l,2)};
S.fit=function(a,b,l){a*=97.5/(97.5+l);b*=2.5/(2.5+l);return[(a+b)/R,(a-b)/R]};
// 100回分の最小二乗推定値：正規分布の分位点（分散1にそろえる）を2方向に組み合わせる
var z=[],q=0,P=[],r=H.rng(38),F=.5,x=0,w;
for(i=50;i<100;i++){while(F<(i+.5)/100){F+=.002*Math.exp(-Math.pow(x+.001,2)/2)/2.5066283;x+=.002}z[i]=x;z[99-i]=-x;q+=2*x*x}
for(i=0;i<100;i++)P.push(i);
for(i=99;i>0;i--){k=Math.floor(r()*(i+1));w=P[i];P[i]=P[k];P[k]=w}
q=Math.sqrt(q/100);S.pt=z.map(function(v,i){return[(1.5+.5)/R+2/Math.sqrt(97.5)*z[P[i]]/q,(1.5-.5)/R+2/Math.sqrt(2.5)*v/q]});
S.ord=S.pt.map(function(_,i){return(i*37+11)%100});
S.cloud=function(n,l,X,Y){for(var d='',i=0;i<n;i++){var p=S.pt[S.ord[i]],f=S.fit(p[0],p[1],l);d+='M'+X(f[0]).toFixed(1)+','+Y(f[1]).toFixed(1)+'h0'}return d||'M-9,-9'};
S.neg=function(n,l){for(var c=0,i=0;i<n;i++){var p=S.pt[S.ord[i]];if(S.fit(p[0],p[1],l)[1]<0)c++}return c};
var dots=function(p,c,w,o){return el('path',{'class':'l'+c,fill:'none','stroke-width':w,'stroke-linecap':'round','stroke-opacity':o},p)};
// 係数の平面（場面1・2・4）
var X=S.X=function(v){return 53+45*v},Y=S.Y=function(v){return 162-45*v};
var g=S.g=el('g',{},svg);
el('rect',{x:12,y:Y(0),width:224,height:84,'fill-opacity':.45,style:'fill:var(--line)'},g);
el('line',{x1:12,x2:236,y1:Y(0),y2:Y(0),'class':'li','stroke-width':1.5},g);el('line',{x1:X(0),x2:X(0),y1:18,y2:244,'class':'li','stroke-width':1.5},g);
tx(g,X(0)+7,29,'SNSの係数','s','start');tx(g,236,Y(0)+17,'検索','s','end');tx(g,X(0)+7,238,'SNSがマイナス','s','start');
S.c0=dots(g,'a',6.5,.4);S.c1=dots(g,'d',6.5,.6);
S.tr=el('g',{},g);el('circle',{cx:X(1.5),cy:Y(.5),r:7,'class':'lb','stroke-width':3.5,style:'fill:var(--bg)'},S.tr);tx(S.tr,X(1.5)+14,Y(.5)-20,'真の値 (1.5, 0.5)','B b','start');
S.mc=el('circle',{r:6,'class':'fd',stroke:'var(--bg)','stroke-width':1.5},g);
// 場面1・4：今回の推定値
S.path=el('path',{'class':'ld',fill:'none','stroke-width':3},g);
S.now=el('g',{},g);el('circle',{cx:X(2.8),cy:Y(-.8),r:8,'class':'fa'},S.now);S.nt=tx(S.now,X(2.8),Y(-.8)+26,'最小二乗','A b');
S.mv=el('circle',{r:8,'class':'fd'},g);
S.q=el('g',{},svg);tx(S.q,298,62,'検索','');tx(S.q,298,88,'+2.8','A h');tx(S.q,298,130,'SNS','');tx(S.q,298,156,'−0.8','A h');
S.qm=tx(S.q,180,278,'近づく？　離れる？　変わらない？','b');
// つまみと数値
var u=S.u=el('g',{},svg);el('line',{x1:62,x2:236,y1:270,y2:270,'stroke-width':5,'stroke-linecap':'round',style:'stroke:var(--line)'},u);
S.kn=el('circle',{cy:270,r:9,'class':'fd'},u);tx(u,14,275,'罰 λ','b','start');tx(u,62,293,'0','s');tx(u,236,293,'4','s');S.lv=tx(u,298,277,'','D h');
S.r2=el('g',{},svg);S.cnt=tx(S.r2,298,34,'','s');tx(S.r2,298,78,'平均二乗誤差','');S.ms=tx(S.r2,298,106,'','D h');tx(S.r2,298,160,'SNSがマイナス','');S.ng=tx(S.r2,298,187,'','D h');
S.r4=el('g',{},svg);tx(S.r4,298,62,'検索','');S.b1=tx(S.r4,298,88,'','D h');tx(S.r4,298,130,'SNS','');S.b2=tx(S.r4,298,156,'','D h');
// 場面3：分散と偏り²を積む
var c3=S.c=el('g',{},svg),U=S.U=function(l){return 34+38*l},W=S.W=function(v){return 250-118*v};
S.ab=el('path',{'class':'fd','fill-opacity':.55},c3);S.av=el('path',{'class':'fd','fill-opacity':.2},c3);S.at=el('path',{'class':'ld',fill:'none','stroke-width':3.5},c3);
el('line',{x1:U(0),x2:U(8.2),y1:W(S.V(0)),y2:W(S.V(0)),'class':'la','stroke-width':2.5,'stroke-dasharray':'6 5'},c3);
el('line',{x1:U(0),x2:U(8.2),y1:250,y2:250,'class':'li','stroke-width':1.5},c3);
tx(c3,U(8.2),44,'最小二乗の誤差 1.64','A b','end');
[0,4,8].forEach(function(l){tx(c3,U(l),268,(l?'':'λ=')+l,'s')});
S.vl=el('line',{y2:250,'class':'li','stroke-width':1.5},c3);S.dn=H.arrow(c3,'d');
S.dd=el('circle',{r:6.5,'class':'fd'},c3);
S.st=el('g',{},c3);S.s0=tx(S.st,200,96,'','b');S.s1=tx(S.st,200,126,'','D h');S.s2=tx(S.st,200,152,'','D b');
S.lb=el('g',{},c3);tx(S.lb,U(1.2)-6,W(.32),'分散','b');tx(S.lb,U(7.2),245,'偏り²','b');
S.mn=tx(c3,U(4)+12,W(.467)-14,'0.47','D h','start');S.mn0=tx(c3,180,291,'塗った高さの合計 ＝ 平均二乗誤差','s');
// 場面5：左右に並べる
var e=S.e=el('g',{},svg);
[[82,'a',0,'最小二乗','1.64','A'],[270,'d',4,'リッジ λ=4','0.47','D']].forEach(function(o){
 var x=function(v){return o[0]+34*(v-1.5)},y=function(v){return 128-34*(v-.5)},f=S.fit(R,1/R,o[2]);
 tx(e,o[0],30,o[3],o[5]+' b');dots(e,o[1],5.5,.45).setAttribute('d',S.cloud(100,o[2],x,y));
 el('circle',{cx:x(1.5),cy:y(.5),r:7,'class':'lb','stroke-width':3.5,style:'fill:var(--bg)'},e);
 el('circle',{cx:x(f[0]),cy:y(f[1]),r:5,'class':'f'+o[1],stroke:'var(--bg)','stroke-width':1.5},e);
 tx(e,o[0],256,o[4],o[5]+' h')});
tx(e,176,256,'→','b');tx(e,176,234,'平均二乗誤差','s');el('circle',{cx:150,cy:73,r:7,'class':'lb','stroke-width':3.5,fill:'none'},e);tx(e,164,78,'真の値','B b','start');tx(e,180,286,'偏り²の増えより、分散の減りが大きい','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,i;
var in2=H.io(t,5.7,6.2,14.7,15.1),in4=H.io(t,22.8,23.3,28.7,29.1),in1=1-s(t,5.3,5.7);
op(S.g,Math.max(in1,in2,in4));op(S.q,in1*s(t,1.2,1.8));op(S.qm,s(t,3.2,3.8));op(S.r2,in2);op(S.r4,in4);
op(S.u,Math.max(in2*s(t,8.6,9.1),in4));
op(S.now,Math.max(in1*s(t,.5,1),in4));op(S.nt,1);
// 場面2：100回分がたまり、λ が 0→4
var on2=t>5.7&&t<15.1,n=on2?Math.min(100,Math.max(0,Math.round(100*Math.pow(Math.max(0,Math.min(1,(t-6)/2.4)),1.6)))):0,l2=4*s(t,9.4,13);
S.c0.setAttribute('d',S.cloud(n,0,X,Y));S.c1.setAttribute('d',S.cloud(l2>0?n:0,l2,X,Y));
op(S.c0,1-.6*s(t,9.4,10.2));op(S.tr,in2);
var f=S.fit(Math.SQRT2,Math.SQRT1_2,l2);S.mc.setAttribute('cx',X(f[0]));S.mc.setAttribute('cy',Y(f[1]));op(S.mc,on2?s(t,9.4,10.4):0);
S.cnt.textContent='データ'+n+'回分';S.ms.textContent=(S.V(l2)+S.B(l2)).toFixed(2);op(S.ms,s(t,8.2,8.6));
S.ng.textContent=S.neg(n,l2)+'回';
S.ms.setAttribute('class',(l2>0?'D':'A')+' h');S.ng.setAttribute('class',(l2>0?'D':'A')+' h');
// 場面4：今回の係数の通り道
var l4=4*s(t,24,27),a=2/Math.SQRT2,b=3.6/Math.SQRT2,l=t<20?l2:l4,d='';
for(i=0;i<=40;i++){f=S.fit(a,b,l4*i/40);d+=(i?'L':'M')+X(f[0]).toFixed(1)+','+Y(f[1]).toFixed(1)}
S.path.setAttribute('d',d);op(S.path,in4);S.mv.setAttribute('cx',X(f[0]));S.mv.setAttribute('cy',Y(f[1]));op(S.mv,in4*s(t,23.9,24.2));
S.b1.textContent='+'+f[0].toFixed(2);S.b2.textContent=(f[1]<0?'−':'+')+Math.abs(f[1]).toFixed(2);
S.kn.setAttribute('cx',62+174*l/4);S.lv.textContent='λ='+l.toFixed(1);
// 場面3：λ=0.5 でいったん止まり、8まで描いてから4を示す
op(S.c,H.io(t,15.2,15.7,22.3,22.7));
var U=S.U,W=S.W,m=.5*s(t,16,17.2)+7.5*s(t,18.8,20.4),hi=Math.max(m,.001),A='',T='',C='';
for(i=0;i<=60;i++){var x=hi*Math.pow(i/60,1.5),bb=S.B(x),vv=S.V(x)+bb;T+=(i?'L':'M')+U(x).toFixed(1)+','+W(vv).toFixed(1);A+=(i?'L':'M')+U(x).toFixed(1)+','+W(bb).toFixed(1)}
for(i=60;i>=0;i--){x=hi*Math.pow(i/60,1.5);C+='L'+U(x).toFixed(1)+','+W(S.B(x)).toFixed(1)}
S.at.setAttribute('d',T);S.ab.setAttribute('d',A+'L'+U(hi).toFixed(1)+',250L'+U(0)+',250z');S.av.setAttribute('d',T+C+'z');
var k=s(t,20.4,21.2),p=m-4*k,y=W(S.V(p)+S.B(p));
S.vl.setAttribute('x1',U(p));S.vl.setAttribute('x2',U(p));S.vl.setAttribute('y1',y);S.dd.setAttribute('cx',U(p));S.dd.setAttribute('cy',y);
S.dn.set(U(p),W(S.V(0)),U(p),y-8);op(S.dn.g,s(t,16.2,16.6));
S.s0.textContent='λ を 0 から '+Math.min(m,.5).toFixed(1)+' へ';S.s1.textContent='分散 −'+(S.V(0)-S.V(Math.min(m,.5))).toFixed(2);S.s2.textContent='偏り² ＋'+S.B(Math.min(m,.5)).toFixed(2);
op(S.st,s(t,16,16.4)*(1-s(t,18.7,19.1)));op(S.lb,s(t,19.8,20.4));op(S.mn,s(t,21,21.4));
op(S.e,s(t,29.1,29.7))}});
/* aria: 約34秒のアニメーション。12種類の画像に差がまったくない乱数データを500回作り直しても、画像の違いで説明できる割合は平均9.2%になる。ノイズは119の方向に同じだけ散らばり、うち11方向が画像のぶんだから。面積を横幅の方向の数で割った高さで比べるとF=0.99で、有意になるのは16.1%から。 */
Teaser.start({day:191,bounds:[0,5.4,14.4,21.4,29,34],gate:5,
captions:[
'12種類の画像を10人ずつに見せた。滞在時間のばらつきの9.2%が<span class="D">画像の違い</span>。画像選びに投資する？',
'<b>画像に差がまったくない</b>データを作り直しても、<span class="D">画像の違い</span>は平均9.2%。',
'ノイズは平均すると、<b>どの方向にも同じだけ</b>散らばる。119方向のうち<span style="white-space:nowrap">11方向</span>が、最初から<span class="D">画像</span>の割り当て。',
'だから平方和（面積）は、方向の数（横幅）で割り、<b>高さで比べる</b>。<span class="D">画像</span>は<span class="A">個人差</span>の0.99倍しかない。',
'区分が細かいほど、中身がなくても説明率は上がる。<b>（区分の数−1）÷（人数−1）</b>を引いて読む。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,n;
function nm(r){return function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())}}
// 12群×10人の平方和の分解。o から120個を読む
function dec(a,o){var T=0,Q=0,B=0;for(var i=0;i<12;i++){for(var g=0,j=0;j<10;j++){var v=a[o+10*i+j];g+=v;Q+=v*v}T+=g;B+=g*g/10}return[B-T*T/120,Q-T*T/120]}
// 今日の観測：乱数の群平均の散らばりだけを直し、説明率をちょうど 9.2% にする
var N=nm(H.rng(5)),a=[];for(i=0;i<120;i++)a.push(N());
var d=dec(a,0),k=Math.sqrt(.092/.908*(d[1]-d[0])/d[0]),all=a.reduce(function(p,v){return p+v},0)/120;
S.obs=a.map(function(v,i){var o=10*Math.floor(i/10),g=0;for(var j=0;j<10;j++)g+=a[o+j]/10;return v-g+k*(g-all)});
// 差のないデータ500回分と、その説明率
N=H.rng(30);S.M=500;S.Z=new Float32Array(120*S.M);for(i=0;i<S.Z.length;i+=2){var R=Math.sqrt(-2*Math.log(1-N())),A=2*Math.PI*N();S.Z[i]=R*Math.cos(A);S.Z[i+1]=R*Math.sin(A)}
S.e=[];S.cum=[0];S.bin=[];S.over=0;for(n=0;n<S.M;n++){d=dec(S.Z,120*n);var e=d[0]/d[1];S.e.push(e);S.cum.push(S.cum[n]+e);S.bin.push(Math.min(29,Math.floor(e*100)));if(e>.1607)S.over++}
// 119方向それぞれの2乗の、n回分の平均（標準正規の2乗を2回分ずつ −2 log U で作る）
N=H.rng(9);S.K=[4,6,8,10,12,16,20,26,34,44,58,76,100,140,200,280,340,400,450,500];S.dir=[];
var c=new Float32Array(119);for(n=2,j=0;n<=500;n+=2){for(i=0;i<119;i++)c[i]-=2*Math.log(1-N());if(n===S.K[j]){S.dir.push(Array.from(c,function(x){return x/n}));j++}}
// 場面1・2：12列の点
var g=S.g=el('g',{},svg);S.cx=function(i){return 26+28*i};
S.ax=el('line',{x1:10,x2:350,'class':'li','stroke-width':1.3,'stroke-dasharray':'4 4'},g);
S.pt=el('path',{'class':'la',fill:'none','stroke-width':5,'stroke-linecap':'round','stroke-opacity':.45},g);
S.gm=el('path',{'class':'ld',fill:'none','stroke-width':4,'stroke-linecap':'round'},g);
S.t1=tx(g,10,26,'点＝1人の滞在時間、横線＝画像ごとの平均','s','start');S.t2=tx(g,10,26,'どの画像も効果は同じ（乱数で作成）','b','start');
var q=S.q=el('g',{},svg);for(i=0;i<12;i++)tx(q,S.cx(i),192,i+1,'s');
S.b1=el('rect',{x:10,y:228,width:340,height:22,'class':'fa','fill-opacity':.3},q);S.b2=el('rect',{x:10,y:228,height:22,'class':'fd'},q);
S.l1=el('g',{},q);tx(S.l1,10,219,'画像の違い 9.2%','D b','start');tx(S.l1,350,219,'同じ画像の中の個人差','A','end');
S.qm=tx(q,180,280,'約1割。大きい？　小さい？','b');
// 場面2：説明率を積む（1% が 11px）
var h=S.h=el('g',{},svg),X=S.X=function(p){return 14+11*p};
S.bars=[];for(i=0;i<30;i++)S.bars.push(el('rect',{x:X(i)+.6,width:9.8,'class':'fd','fill-opacity':.45},h));
S.tail=el('g',{},h);el('rect',{x:X(16.07),y:236,width:X(30)-X(16.07),height:34,'class':'fd','fill-opacity':.12},S.tail);S.tt=tx(S.tail,X(17.2),228,'16.1%を超える：約5%','b','start');
el('line',{x1:10,x2:350,y1:270,y2:270,'class':'li','stroke-width':1.5},h);[0,10,20,30].forEach(function(p){tx(h,X(p),288,p+'%','s')});
S.now=el('rect',{x:14,y:122,height:13,'class':'fd'},h);S.nt=tx(h,0,134,'','D b','start');
S.ml=el('line',{y1:152,y2:270,'class':'ld','stroke-width':3},h);S.mt=tx(h,0,176,'','D h','start');S.cn=tx(h,0,196,'','s','start');
S.tok=el('circle',{r:5.5,'class':'fd'},h);
// 場面3：119本の棒
var b=S.b=el('g',{},svg);S.wx=function(i){return 10+340/119*i};
S.p1=el('path',{'class':'fd'},b);S.p2=el('path',{'class':'fa','fill-opacity':.55},b);
el('line',{x1:10,x2:350,y1:226,y2:226,'class':'li','stroke-width':1.5},b);
S.nn=tx(b,350,28,'','b','end');tx(b,10,28,'方向ごとの散らばり','b','start');
tx(b,10,246,'画像','D b','start');tx(b,10,264,'11方向','D b','start');tx(b,350,246,'同じ画像の中の個人差','A b','end');tx(b,350,264,'108方向','A b','end');
S.eq=tx(b,180,290,'11 ÷ 119 ＝ 9.2%','D h');
// 場面4：面積＝平方和、横幅＝方向の数
var f=S.f=el('g',{},svg);S.r1=el('rect',{x:10,width:340*11/119,'class':'fd','fill-opacity':.85},f);S.r2=el('rect',{x:10+340*11/119,width:340*108/119,'class':'fa','fill-opacity':.35},f);
el('line',{x1:10,x2:350,y1:226,y2:226,'class':'li','stroke-width':1.5},f);
S.hl=el('line',{x1:10,x2:350,'class':'la','stroke-width':2,'stroke-dasharray':'5 4'},f);
tx(f,10,246,'画像','D b','start');tx(f,10,264,'11方向','D','start');tx(f,350,246,'同じ画像の中の個人差','A b','end');tx(f,350,264,'108方向','A','end');
S.F=tx(f,206,64,'','D h');S.Fs=tx(f,206,40,'高さの比','');S.pc=tx(f,206,92,'','D b');S.ok=tx(f,206,118,'','b');
S.bt=tx(f,206,200,'高さ＝平方和÷方向の数','s');
// 場面5：区分の数と、中身がなくても入る割合
var z=S.z=el('g',{},svg);tx(z,14,34,'差がなくても出る説明率（平均、120人）','b','start');
S.rw=[[2,'男女　2区分'],[12,'画像　12種類'],[47,'都道府県　47区分']].map(function(o,i){var y=66+66*i;tx(z,14,y,o[1],'b','start');
el('rect',{x:14,y:y+9,width:332,height:20,style:'fill:var(--line)','fill-opacity':.6},z);return{k:o[0],r:el('rect',{x:14,y:y+9,height:20,'class':'fd'},z),t:tx(z,346,y,'','D h','end')}});
tx(z,180,276,'11÷119 ＝ 9.2%、46÷119 ＝ 38.7%','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,i,j;
var in2=H.io(t,5.8,6.3,14.1,14.5),m=s(t,5.4,6.1),two=t>6.1;
op(S.g,1-s(t,14.1,14.5));op(S.q,1-s(t,5.3,5.7));op(S.h,in2);
op(S.b,H.io(t,14.6,15.1,21.1,21.5));op(S.f,H.io(t,21.6,22.1,28.7,29.1));op(S.z,s(t,29.2,29.7));
op(S.t1,1-s(t,5.3,5.6));op(S.t2,s(t,5.8,6.2));op(S.l1,s(t,2.2,2.7));op(S.b1,s(t,1.8,2.2));op(S.qm,s(t,3.3,3.9));
S.b2.setAttribute('width',340*.092*s(t,2.1,2.9));
if(t<14.6){
// 何回目のデータか：最初の4回はゆっくり、あとは一気に
var T0=6.3,P=.8,u=(t-T0)/P,id=Math.max(0,Math.min(3,Math.floor(u))),f=u<0?0:Math.min(1,u-id),n,cur;
if(u<4){n=id+(f>=.95?1:0);cur=id}else{n=Math.min(500,Math.round(4+496*Math.pow(s(t,T0+4*P,13),2)));cur=t>=13?3:4+Math.floor((t-T0)*7)*7%480}
var A=two?S.Z:S.obs,o=two?120*cur:0,yc=108-38*m,k=21-9*m,d='',e='';
for(i=0;i<12;i++){var g=0;for(j=0;j<10;j++){var v=A[o+10*i+j];g+=v/10;d+='M'+(S.cx(i)+17*(((j*.618+i*.31)%1)-.5)).toFixed(1)+','+(yc-k*v).toFixed(1)+'h0'}
e+='M'+(S.cx(i)-9)+','+(yc-k*g).toFixed(1)+'h18'}
S.pt.setAttribute('d',d);S.gm.setAttribute('d',e);S.ax.setAttribute('y1',yc);S.ax.setAttribute('y2',yc);op(S.gm,s(t,.9,1.6));
var c=[];for(i=0;i<30;i++)c.push(0);for(i=0;i<n;i++)c[S.bin[i]]++;
S.bars.forEach(function(b,i){var h=c[i]*Math.min(5,490/Math.max(n,1)*2);b.setAttribute('y',270-h);b.setAttribute('height',h)});
var E=100*S.e[cur],w=11*E*(u<4?s(f,0,.35):1);S.now.setAttribute('width',Math.max(0,w));S.nt.setAttribute('x',14+w+8);S.nt.textContent='画像の違い '+E.toFixed(1)+'%';op(S.nt,u<4?s(f,.25,.4):1);
var M=n?100*S.cum[n]/n:0;S.ml.setAttribute('x1',X(M));S.ml.setAttribute('x2',X(M));S.mt.setAttribute('x',X(17.2));S.cn.setAttribute('x',X(17.2));
S.mt.textContent='平均 '+M.toFixed(1)+'%';S.cn.textContent=n+'回';op(S.ml,n?1:0);op(S.mt,n?1:0);op(S.cn,n?1:0);op(S.tail,s(t,13,13.4));
S.tok.setAttribute('cx',X(E));S.tok.setAttribute('cy',128+138*s(f,.45,.95));op(S.tok,u>=0&&u<4&&f>.4&&f<.95?1:0);
}
// 場面3：平均する回数を増やすと、どの方向も同じ高さになる
var L=S.K.length-1,q=L*s(t,15.6,19.2),a=Math.min(L-1,Math.floor(q)),r=q-a,p=['',''];
if(t>14.5&&t<21.6)for(i=0;i<119;i++){var y=46*(S.dir[a][i]*(1-r)+S.dir[a+1][i]*r);p[i<11?0:1]+='M'+S.wx(i).toFixed(2)+',226v'+(-y).toFixed(1)+'h2.35v'+y.toFixed(1)+'z'}
S.p1.setAttribute('d',p[0]||'M0,0');S.p2.setAttribute('d',p[1]||'M0,0');S.nn.textContent=S.K[Math.round(q)]+'回の平均';op(S.eq,s(t,19.3,19.9));
// 場面4：9.2% → 16.1%
var x=.092+(.1607-.092)*s(t,24.6,26.8),h1=80*x*119/11,h2=80*(1-x)*119/108;
S.r1.setAttribute('y',226-h1);S.r1.setAttribute('height',h1);S.r2.setAttribute('y',226-h2);S.r2.setAttribute('height',h2);S.hl.setAttribute('y1',226-h2);S.hl.setAttribute('y2',226-h2);
S.F.textContent='F ＝ '+(h1/h2).toFixed(2);S.pc.textContent=(t<24.6?'今回の画像の違い ':'もし画像の違いが ')+(100*x).toFixed(1)+'%';S.ok.textContent=t<25.7?'差があるとは言えない':'ここまで来て、やっと5%有意';
op(S.ok,t<25.7?H.io(t,22.8,23.3,24.4,24.8):s(t,26.8,27.3));
S.rw.forEach(function(o,i){var v=(o.k-1)/119,w=s(t,29.8+.7*i,30.8+.7*i);o.r.setAttribute('width',332*v*w);o.t.textContent=(100*v).toFixed(1)+'%';op(o.t,s(w,.7,1))})}});
/* aria: 約33秒のアニメーション。平均では差のない2つの文言を、クーポンなしとありに分けると、なしでは60円上がり、ありでは60円下がっている。10人ぶんの上向きと下向きの矢印を平均すると、半々なら0円、配る割合が1割ならプラス48円、9割ならマイナス48円と動く。 */
Teaser.start({day:192,bounds:[0,5,12.5,19.5,28,33],gate:4.6,
captions:[
'文言×クーポンの4通りに各500人。平均売上は通常も緊急も570円。<b>文言はどちらでもよい？</b>',
'分けて見ると、緊急の文言は<span class="A">クーポンなし</span>なら60円上げ、<span class="B">あり</span>なら60円下げている。',
'<span class="D">文言の効果の平均</span>は、上向きと下向きの人数で決まる。実験で<b>半々</b>に配ったから、0円。',
'本番で配るのが<b>1割</b>なら<span class="D">+48円</span>、<b>9割</b>なら<span class="D">−48円</span>。配る割合だけで、符号まで変わる。',
'交互作用があるとき、主効果は<b>実験の配分</b>しだい。報告するのは1点でなく、この<span class="D">直線</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 場面1・2：売上（円）。画面の縦 y=147 が570円、1円＝1.25
var g=S.g=el('g',{},svg),Y=S.Y=function(v){return 147-1.25*(v-570)},L=104,R=256;
tx(g,8,24,'1人あたり売上','s','start');
[[L,'通常の文言'],[R,'緊急の文言']].forEach(function(r){el('line',{x1:r[0],x2:r[0],y1:44,y2:248,'class':'li','stroke-width':1,'stroke-opacity':.35},g);tx(g,r[0],272,r[1],'b')});
S.ml=el('line',{x1:L,x2:R,y1:147,y2:147,style:'stroke:var(--ink)','stroke-width':3,'stroke-dasharray':'7 5'},g);
S.mp=[L,R].map(function(x){return el('circle',{cx:x,cy:147,r:8,style:'fill:var(--ink)'},g)});
S.mt=el('g',{},g);tx(S.mt,L-15,152,'570円','b','end');tx(S.mt,R+15,152,'570円','b','start');
S.d0=el('g',{},g);tx(S.d0,180,130,'平均の差 0円','D h');tx(S.d0,180,172,'どちらも1000人の平均','s');
S.ln=[[500,560,'a','A'],[640,580,'b','B']].map(function(r){
 var o={v:r},c='f'+r[2];o.l=el('line',{x1:L,x2:R,'class':'l'+r[2],'stroke-width':4},g);
 o.p=[L,R].map(function(x){return el('circle',{cx:x,r:7,'class':c},g)});
 o.t=el('g',{},g);tx(o.t,L-15,Y(r[0])+5,r[0]+'円',r[3]+' b','end');tx(o.t,R+15,Y(r[1])+(r[3]=='A'?9:1),r[1]+'円',r[3]+' b','start');
 o.n=el('g',{},g);if(r[3]=='A'){tx(o.n,206,227,'+60円','A h');tx(o.n,206,245,'クーポンなし','A')}else{tx(o.n,208,57,'クーポンあり','B');tx(o.n,208,79,'−60円','B h')}
 return o});
// 場面3・4：10人ぶんの矢印。効果0円が y=150、1円＝1.25
var q=S.q=el('g',{},svg),E=S.E=function(v){return 150-1.25*v};
[60,0,-60].forEach(function(v){tx(q,42,E(v)+5,v>0?'+60円':v<0?'−60円':'0円','s','end');
 el('line',{x1:50,x2:334,y1:E(v),y2:E(v),'class':'li','stroke-width':v?1:1.5,'stroke-opacity':v?.35:1},q)});
S.ar=[];for(i=0;i<10;i++)S.ar.push([H.arrow(q,'a'),H.arrow(q,'b')]);
S.m=el('line',{x1:50,x2:334,'class':'ld','stroke-width':5,'stroke-linecap':'round'},q);
S.num=tx(q,192,36,'','D h');tx(q,192,59,'矢印1本＝1人ぶん（緊急の文言の平均的な効果）','s');
S.cnt=el('text',{x:192,y:258,'text-anchor':'middle'},q);S.c1=el('tspan',{'class':'b',style:'fill:var(--accent)','font-weight':700},S.cnt);S.c2=el('tspan',{style:'fill:var(--ok)','font-weight':700},S.cnt);
S.lab=[0,1,2].map(function(k){return tx(q,192,284,['実験：クーポンは半々','本番：クーポンは1割','本番：クーポンは9割'][k],'b')});
// 場面5：配る割合 w と効果 60−120w の直線
var e=S.e=el('g',{},svg),X=S.X=function(w){return 56+276*w};
el('path',{d:'M56,'+E(66)+'V'+E(-66)+'M56,150H338','class':'li',fill:'none','stroke-width':1.4},e);
[60,0,-60].forEach(function(v){tx(e,48,E(v)+5,v>0?'+60円':v<0?'−60円':'0円','s','end')});
tx(e,8,38,'緊急の文言の効果','D b','start');
tx(e,194,258,'本番でクーポンを配る割合','b');tx(e,X(0),258,'0%','s');tx(e,X(1),258,'100%','s');
S.sl=el('line',{x1:X(0),y1:E(60),'class':'ld','stroke-width':5,'stroke-linecap':'round'},e);
S.pt=[[.5,'実験（半々） 0円',10,-12,'start'],[.1,'本番1割なら +48円',14,-3,'start'],[.9,'9割なら −48円',-14,14,'end']].map(function(r){
 var k=el('g',{},e),x=X(r[0]),y=E(60-120*r[0]);el('circle',{cx:x,cy:y,r:8,'class':'fd',style:'stroke:var(--bg)','stroke-width':2},k);tx(k,x+r[2],y+r[3],r[1],'b',r[4]);return k});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.g,1-s(t,12.4,12.9));op(S.mt,s(t,.6,1.1)*(1-s(t,5.2,5.8)));op(S.d0,s(t,2,2.7)*(1-s(t,5.2,5.8)));
op(S.ml,s(t,1.2,1.9)*(1-.65*s(t,6,7.5)));S.mp.forEach(function(c){op(c,s(t,.2,.8)*(1-.7*s(t,6,7.5)))});
// 平均の点が、クーポンの有無で2つに割れる
var k=s(t,6,7.8);
S.ln.forEach(function(o,j){var a=S.Y(570+(o.v[0]-570)*k),b=S.Y(570+(o.v[1]-570)*k);
 o.l.setAttribute('y1',a);o.l.setAttribute('y2',b);o.p[0].setAttribute('cy',a);o.p[1].setAttribute('cy',b);
 op(o.l,s(t,5.9,6.6));o.p.forEach(function(c){op(c,s(t,5.9,6.3))});op(o.t,s(t,7.6,8.1));op(o.n,s(t,8.4+j*1.1,9+j*1.1))});
// 10人の矢印：i 番目の人の効果 v。向きが変わると平均が動く
op(S.q,io(t,12.8,13.3,27.9,28.4));if(t>12.7&&t<28.5){var sum=0,wt=0,na=0,nb=0;
S.ar.forEach(function(p,i){var f=i<5?0:1,ap=s(t,13.5+i*.38,13.9+i*.38);
 if(i>=5&&i<9){var a=20+(i-5)*.5;f=1-s(t,a,a+.5)} // 半々 → 1割
 if(i>=1&&i<9){var b=24.2+(8-i)*.24;f=Math.max(f,s(t,b,b+.3))} // 1割 → 9割
 var v=60-120*f,x=70+27*i;sum+=ap*v;wt+=ap;if(ap>.5){f<.5?na++:nb++}
 p[f<.5?0:1].set(x,S.E(0),x,S.E(v*ap));op(p[0].g,f<.5?ap:0);op(p[1].g,f<.5?0:ap)});
var m=wt>0?sum/wt:60,r=na+nb?Math.round(60*(na-nb)/(na+nb)):60;S.m.setAttribute('y1',S.E(m));S.m.setAttribute('y2',S.E(m));op(S.m,s(t,13.8,14.2));
S.num.textContent='平均の効果 '+(r>0?'+'+r:r<0?'−'+(-r):'0')+'円';op(S.num,s(t,13.8,14.2));
S.c1.textContent='クーポンなし '+na+'人';S.c2.textContent='　あり '+nb+'人';op(S.cnt,s(t,13.6,14));
op(S.lab[0],io(t,17.4,17.9,19.8,20.1));op(S.lab[1],io(t,21.5,21.9,24.1,24.4));op(S.lab[2],s(t,25.9,26.3))}
// まとめの直線
op(S.e,s(t,28.4,28.9));var w=s(t,28.7,30.2);S.sl.setAttribute('x2',S.X(w));S.sl.setAttribute('y2',S.E(60-120*w));
[.5,.1,.9].forEach(function(z,j){var a=[29.6,30.3,30.8][j];op(S.pt[j],s(t,a,a+.4))})}});
/* aria: 約34秒のアニメーション。30店の実力がまったく同じでも、10人の採点を平均すると店の点は標準偏差3.16点で散らばる。見かけの分散12.25の正方形から偶然の10を取り除くと2.25だけが残り、実力の標準偏差は1.5点になる。1位の店の見かけプラス7.1点も、実力ではプラス1.3点まで縮む。 */
Teaser.start({day:193,bounds:[0,5,13.5,21.5,29,34],gate:4.6,
captions:[
'30店で10人ずつ採点。<span class="D">店舗平均の標準偏差</span>は3.5点。では、<span class="A">店の実力</span>の標準偏差も3.5点？',
'全店の実力が<b>まったく同じ</b>でも、10人の平均には<span class="B">偶然</span>が乗り、これだけ散らばる。',
'実力と偶然は独立なので、<b>分散</b>が足し算になる。<span class="D">見かけ</span>から<span class="B">偶然</span>を引いて長さに戻すと、<span class="A">実力</span>は約1.5点。',
'だから<span class="D">+7.1点の1位の店</span>も、<span class="B">偶然</span>を抜けば<span class="A">+1.3点</span>。平均して、これくらい縮む。',
'<span class="D">見かけの差</span>＝<span class="A">実力の差</span>＋<span class="B">偶然</span>。順位表を読む前に、<b>実力ぶんの大きさ</b>を見積もる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,u=H.rng(15090),N=function(){return Math.sqrt(-2*Math.log(1-u()))*Math.cos(2*Math.PI*u())};
// 30店×10人の例。実力の標準偏差1.5、偶然√10、同じ店の中10 にちょうど合わせた乱数（実力と偶然は無相関）
function sum(x){return x.reduce(function(p,v){return p+v},0)}
function st(x,s){var m=sum(x)/x.length;x=x.map(function(v){return v-m});var d=Math.sqrt(sum(x.map(function(v){return v*v}))/(x.length-1));return x.map(function(v){return v*s/d})}
function raw(n){var a=[];while(n--)a.push(N());return a}
var a=st(raw(30),1.5),m=st(raw(30),1),c=sum(a.map(function(v,i){return v*m[i]}))/sum(a.map(function(v){return v*v})),ss=0;
m=st(m.map(function(v,i){return v-c*a[i]}),Math.sqrt(10));
var r=a.map(function(){var z=raw(10),q=sum(z)/10;z=z.map(function(v){return v-q});ss+=sum(z.map(function(v){return v*v}));return z}),k=10/Math.sqrt(ss/270);
S.m=m;S.r=r.map(function(z){return z.map(function(v){return v*k})});
S.rk=a.map(function(v,i){return{a:v,o:v+m[i]}}).sort(function(p,q){return q.o-p.o});
var X=S.X=function(i){return 62+9.6*i};
// 軸（1点＝z px）
var g=S.ax=el('g',{},svg);tx(g,8,24,'全体平均との差（点）','s','start');
S.tk=[5,0,-5].map(function(v){return{v:v,l:el('line',{x1:50,x2:350,'class':'li','stroke-width':v?1:1.5,'stroke-opacity':v?.35:1},g),t:tx(g,42,0,v>0?'+5':v<0?'−5':'0','s','end')}});
S.bd=el('g',{},svg);[[3.5,'fd',.16],[1.5,'fa',.3]].forEach(function(b){el('rect',{x:50,width:300,y:150-12*b[0],height:24*b[0],'class':b[1],'fill-opacity':b[2]},S.bd)});
// 順位順の30店（場面1・4・5）
var q=S.q=el('g',{},svg);
S.tr=el('path',{'class':'lb','stroke-width':3,fill:'none','stroke-opacity':.55},q);
S.gh=S.rk.map(function(p,i){return el('circle',{cx:X(i),cy:150-12*p.o,r:i?3.6:5.5,'class':'ld',fill:'none','stroke-width':1.6},q)});
S.pt=S.rk.map(function(p,i){return el('circle',{cx:X(i),r:i?4.2:6.5},q)});
S.rl=el('g',{},q);tx(S.rl,56,282,'1位','D b','start');tx(S.rl,200,282,'見かけの順位','s');tx(S.rl,350,282,'30位','s','end');
S.t1=el('g',{},q);tx(S.t1,350,58,'見かけ 3.5点','D h','end');tx(S.t1,350,78,'店舗平均の標準偏差','s','end');
S.t2=el('g',{},q);S.t2v=tx(S.t2,56,240,'','A h','start');tx(S.t2,56,259,'実力の標準偏差','s','start');
S.t4=el('g',{},q);tx(S.t4,76,64,'1位の見かけ +7.1点','D b','start');
S.t5=el('g',{},q);tx(S.t5,56,240,'1位の実力 +1.3点','A h','start');tx(S.t5,56,259,'同じ条件で作った30店の一例','s','start');
S.ld=el('path',{d:'M62,'+(150-12*S.rk[0].a+9)+'V217','class':'la',fill:'none','stroke-width':1.6,'stroke-dasharray':'4 4'},S.t5);
// 場面2：実力が同じ30店。1人の点 → 10人の平均
var p=S.p=el('g',{},svg);S.dots=el('path',{fill:'none',style:'stroke:var(--sub)','stroke-width':3.6,'stroke-linecap':'round'},p);
S.d0=S.r.map(function(z,i){return z.map(function(v){return'M'+X(i).toFixed(1)+','+(150-3.4*(m[i]+v)).toFixed(1)+'h0'}).join('')});
S.tl=el('line',{x1:50,x2:350,y1:150,y2:150,'class':'la','stroke-width':3},p);
S.av=el('path',{fill:'none','class':'lb','stroke-width':9,'stroke-linecap':'round'},p);
S.l0=tx(p,350,24,'実力は30店とも同じ','A b','end');
S.l1=tx(p,200,282,'小さい点＝1人の採点（標準偏差10点）','s');
S.l2=el('g',{},p);tx(S.l2,200,266,'偶然だけで 3.16点','B h');tx(S.l2,200,287,'10人の平均の標準偏差 ＝ 10/√10','s');
// 場面3：一辺3.5の正方形（1点＝44px）
var e=S.e=el('g',{},svg),U=44;S.L=30;S.bot=222;
S.f1=el('rect',{x:30,width:U*3.5,'class':'fb','fill-opacity':.4},e);
S.st=el('rect',{'class':'fa la','fill-opacity':.45,'stroke-width':1.5},e);
el('rect',{x:30,y:222-U*3.5,width:U*3.5,height:U*3.5,fill:'none','class':'ld','stroke-width':3.5},e);
tx(e,30,28,'面積＝分散','s','start');S.s1=tx(e,30+U*1.75,56,'見かけ 3.5² ＝ 12.25','D b');tx(e,30+U*1.75,244,'一辺 3.5点','D b');
S.s2=el('g',{},e);tx(S.s2,30+U*1.75,164,'偶然 10','B h');tx(S.s2,30+U*1.75,186,'10² ÷ 10人','');
S.s3=el('g',{},e);tx(S.s3,283,122,'実力 2.25','A b');tx(S.s3,283,146-4,'＝12.25−10','s');
S.s4=el('g',{},e);tx(S.s4,283,248,'一辺 1.5点','A h');
S.s5=tx(e,180,280,'見かけの分散の8割以上は偶然','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i;
var sq=io(t,13.4,13.9,21.3,21.7),s2=io(t,5.4,5.9,13,13.4);
op(S.ax,1-s(t,13,13.4)+s(t,21.6,22.1));
// 縦軸：場面2だけ全員の点が入る縮尺から、平均に寄っていく
var z=t<5.3||t>13.4?12:3.4+8.6*s(t,9.6,10.9),y=function(v){return(150-z*v).toFixed(1)};
S.tk.forEach(function(k){k.l.setAttribute('y1',y(k.v));k.l.setAttribute('y2',y(k.v));k.t.setAttribute('y',+y(k.v)+4.5)});
// 場面2
op(S.p,s2);op(S.l0,s(t,5.8,6.3));op(S.l1,io(t,6.3,6.8,9.2,9.6));op(S.l2,s(t,10.9,11.5));
if(s2>0){var k=s(t,8.2,9.4),d='',e='';for(i=0;i<30;i++){
 if(t<=6+i*.04||t>9.6)continue;if(!k)d+=S.d0[i];else S.r[i].forEach(function(v){d+='M'+S.X(i).toFixed(1)+','+y(S.m[i]+v*(1-k))+'h0'})}
 if(t>8.7)for(i=0;i<30;i++)e+='M'+S.X(i).toFixed(1)+','+y(S.m[i])+'h0';
 d=d||'M0,0';if(d!==S.last)S.dots.setAttribute('d',S.last=d);S.av.setAttribute('d',e||'M0,0');op(S.dots,.6*(1-s(t,9.2,9.5)));op(S.av,s(t,8.8,9.4))}
// 場面3：面積を保ったまま、残りの帯を正方形に直す
op(S.e,sq);var U=44,h=U*3.5*10/12.25,f=s(t,14.9,16.2);S.f1.setAttribute('y',S.bot-h*f);S.f1.setAttribute('height',h*f);
op(S.s2,s(t,15.9,16.4));var mv=s(t,17.4,18.9),w=U*(3.5-2*mv),A=2.25*U*U,b=(S.bot-h)*(1-mv)+S.bot*mv;
S.st.setAttribute('width',w);S.st.setAttribute('height',A/w);S.st.setAttribute('x',30+(283-U*.75-30)*mv);S.st.setAttribute('y',b-A/w);
op(S.st,s(t,16.4,16.9));op(S.s3,s(t,18.7,19.2));op(S.s4,s(t,19,19.5));op(S.s5,s(t,19.4,20));
// 場面1・4・5：順位表
op(S.q,1-s(t,5,5.4)+s(t,21.6,22.1));var L=t>10,m=L?s(t,23.4,25.8):0,tr='';
if(t<5.4||t>21.5)S.rk.forEach(function(p,i){var v=p.o+(p.a-p.o)*m,c=S.pt[i];c.setAttribute('cy',(150-12*v).toFixed(1));c.setAttribute('class',m>.5?'fa':'fd');
 op(c,L?1:s(t,.2+i*.05,.5+i*.05));op(S.gh[i],L&&m>.03?.7:0);tr+='M'+S.X(i).toFixed(1)+','+(150-12*p.o).toFixed(1)+'V'+(150-12*v).toFixed(1)});
S.tr.setAttribute('d',tr||'M0,0');op(S.tr,L?1-.6*s(t,28.9,29.4):0);
op(S.t1,L?s(t,29.4,29.9):s(t,2,2.5));S.t2v.textContent=L?'実力 1.5点':'実力 ？点';op(S.t2,L?s(t,30.2,30.7):s(t,3,3.5));
op(S.t4,L?io(t,22.3,22.8,28.8,29.2):0);op(S.t5,L?io(t,25.8,26.3,28.8,29.2):0);
op(S.bd,s(t,29.4,30.2))}});
/* aria: 約34秒のアニメーション。効果のない実験200回の差が山になる。ヘビーの人数をそろえると山が細くなり、普通のt検定の境界±561円を超えるのは10回から1回に減る。分析でも層の違いを消すと境界が±397円に縮み、10回に戻る。6店舗の販促の比較でも、店の違いを引くと差が見え、効果567円を見つける確率は51%から80%に上がる。 */
Teaser.start({day:194,bounds:[0,5.4,14,21.4,28.4,34],gate:5,
captions:[
'<b>ヘビー（大）</b>とライト（小）を、それぞれ半々にA・Bへ。効果がないとき、t検定が<span class="D">有意</span>と出る確率は？',
'くじだけの割付なら<span class="D">有意</span>は5%。<b>ヘビーの人数をそろえる</b>と、差のぶれが縮み、境界にほぼ届かない。',
't検定は、もうない<b>層の違い</b>も数えて境界を引く。<b>分析でも消す</b>と、<span class="D">有意</span>は5%に戻る。',
'6店舗とも3つの販促を試す。<b>店の違い</b>を引くと、平均はそのままで、<span class="D">販促の差</span>が見えてくる。',
'割付で消した違いは、分析でも消す。すると、本当の<span class="D">効果</span>を見つける確率も上がる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 場面1：50人を大小べつべつに半々へ
var q=S.q=el('g',{},svg);
S.bx=el('g',{},q);[[14,'a','A'],[190,'b','B']].forEach(function(b){el('rect',{x:b[0],y:122,width:156,height:84,rx:10,'class':'f'+b[1]+' l'+b[1],'fill-opacity':.1,'stroke-width':1.5},S.bx);tx(S.bx,b[0]+78,226,b[2]+'群',b[2]+' b')});
var r=H.rng(5);function half(n){var a=[],k;for(k=0;k<n;k++)a.push(k);for(k=n-1;k>0;k--){var m=Math.floor(r()*(k+1)),v=a[k];a[k]=a[m];a[m]=v}var o=[];a.forEach(function(p,k){o[p]=k});return o}
S.pp=[];var h=half(10),l=half(40);
for(i=0;i<10;i++)S.pp.push({x:81+22*i,y:38,X:(h[i]%2?220:44)+24*(h[i]>>1),Y:145,g:h[i]%2,r:8.5});
for(i=0;i<40;i++){j=l[i]>>1;S.pp.push({x:66+12*(i%20),y:66+13*Math.floor(i/20),X:(l[i]%2?206:30)+13.7*(j%10),Y:172+15*Math.floor(j/10),g:l[i]%2,r:4.4})}
S.pp.forEach(function(p){p.e=el('circle',{r:p.r},q)});
S.q1=tx(q,180,258,'有意になる確率は ？%','D h');S.q2=tx(q,180,284,'5%より低い、5%ちょうど、5%より高い','');
// 場面2・3：差の山と、ぶれの内わけ
var g=S.g=el('g',{},svg);
S.row=[['実際のぶれ',12],['t検定が数える',42]].map(function(a){var w=el('g',{},g),y=a[1];tx(w,8,y+18,a[0],'b','start');
 el('rect',{x:112,y:y,width:118,height:26,style:'fill:var(--line)','class':'li','stroke-width':1},w);tx(w,171,y+18,'同じ層の中','');
 var m=el('rect',{x:230,y:y,height:26,style:'fill:var(--mk)','class':'li','stroke-width':1},w),n=tx(w,289,y+18,'層の違い','b');return{g:w,m:m,n:n}});
tx(g,230,85,'帯の長さ＝分散（層の違いが半分の例）','s');S.n=tx(g,180,112,'','D h');S.ns=tx(g,180,132,'効果のない実験200回のうち（1群500人）','s');
S.zr=[0,1].map(function(){return el('rect',{y:146,height:116,'class':'fd','fill-opacity':.13},g)});
el('line',{x1:8,x2:352,y1:262,y2:262,'class':'li','stroke-width':1.5},g);
S.dg=el('path',{'class':'li',fill:'none','stroke-width':6,'stroke-linecap':'round','stroke-opacity':.65},g);S.dd=el('path',{'class':'ld',fill:'none','stroke-width':6,'stroke-linecap':'round'},g);
S.bl=[0,1].map(function(){return el('line',{y1:146,y2:266,'class':'ld','stroke-width':2.5},g)});S.bt=[0,1].map(function(){return tx(g,0,281,'','D b')});tx(g,180,281,'差 B−A','s');
var sd=S.sd=3200*Math.sqrt(2/500);r=H.rng(16105);function nm(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())}
var c0={},c1={};S.pt=[];function stack(c,v){var b=Math.floor(v/33);c[b]=(c[b]||0)+1;return[180+.21*33*(b+.5),262-3.4-6.1*(c[b]-1)]}
for(i=0;i<200;i++){var a=sd*nm(),b=sd*nm();S.pt.push({a:a,b:b,p:stack(c0,a+b),q:stack(c1,a)})}
// 場面4：6店舗×3販促
var c=S.c=el('g',{},svg);S.D=[[35,42,43],[44,45,46],[49,50,51],[52,51,56],[54,60,60],[66,64,68]];S.M=S.D.map(function(d){return(d[0]+d[1]+d[2])/3});
var X=S.X=function(v){return 66+8.1*(v-34)};S.ry=[112,164,216];
S.ry.forEach(function(y,i){tx(c,8,y+5,'販促'+(i+1),'b','start');el('line',{x1:62,x2:352,y1:y,y2:y,style:'stroke:var(--line)','stroke-width':1.5},c)});
S.pl=S.D.map(function(){return el('path',{fill:'none','class':'li','stroke-width':1.3,'stroke-opacity':.55},c)});
S.ds=el('path',{style:'fill:var(--sub)'},c);
S.mm=S.ry.map(function(y,i){return el('line',{x1:X(50+2*i),x2:X(50+2*i),y1:y-15,y2:y+15,'class':'ld','stroke-width':4.5,'stroke-linecap':'round'},c)});
S.ml=tx(c,X(54)+12,254,'太い印＝販促ごとの平均','D b');S.ml.setAttribute('x',207);
tx(c,8,281,'横の位置＝売上、細い線1本＝1店舗','s','start');
S.r1=tx(c,180,34,'','h');S.r2=tx(c,180,64,'','D b');
// 場面5：効果567円の山と境界
var e=S.e=el('g',{},svg),Z=S.Z=function(v){return 74+.215*v};S.f=function(x){var z=((x-74)/.215-567)/sd;return 240-112*Math.exp(-z*z/2)};
S.pi=[['割付で消す',14],['分析でも消す',186]].map(function(p,i){var w=el('g',{},e);el('rect',{x:p[1],y:18,width:160,height:32,rx:16,'class':'li',fill:'none','stroke-width':1.3,'stroke-dasharray':'5 4'},w);var m=el('rect',{x:p[1],y:18,width:160,height:32,rx:16,style:'fill:var(--mk)','class':'li','stroke-width':1.5},w);tx(w,p[1]+80,39,p[0],'b');return m});
S.ar=el('path',{'class':'fd','fill-opacity':.4},e);el('path',{d:H.curve(S.f,40,346,90),fill:'none',style:'stroke:var(--ink)','stroke-width':2},e);
el('line',{x1:8,x2:352,y1:240,y2:240,'class':'li','stroke-width':1.5},e);
el('line',{x1:Z(0),x2:Z(0),y1:236,y2:244,'class':'li','stroke-width':1.5},e);tx(e,Z(0),259,'0円','s');
S.cl=el('line',{y1:118,y2:244,'class':'ld','stroke-width':3},e);S.ct=tx(e,0,261,'','D b');
S.pw=tx(e,180,92,'','D h');tx(e,180,287,'本当の効果が567円のときの、差 B−A の分布','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,f=function(v){return v.toFixed(1)};
function dot(x,y,r){return'M'+f(x-r)+','+f(y)+'a'+r+','+r+' 0 1,0 '+2*r+',0a'+r+','+r+' 0 1,0 '+-2*r+',0z'}
op(S.q,1-s(t,5.4,5.8));op(S.bx,s(t,.5,1));
S.pp.forEach(function(p,i){var a=i<10?1.2+.08*i:2.2+.03*(i-10),k=s(t,a,a+.8);p.e.setAttribute('cx',f(p.x+(p.X-p.x)*k));p.e.setAttribute('cy',f(p.y+(p.Y-p.y)*k));p.e.setAttribute('class',k>.5?(p.g?'fb':'fa'):'');p.e.setAttribute('style',k>.5?'':'fill:var(--sub)')});
op(S.q1,s(t,3.6,4.1));op(S.q2,s(t,4.1,4.6));
// 差の山：w＝割付に残る層の違い、v＝t検定が数える層の違い（分散の割合）
op(S.g,io(t,5.8,6.3,21,21.4));
if(t>5.4&&t<21.5){
var w=1-s(t,10,11.8),v=1-s(t,17,18.8),B=1.96*S.sd*Math.sqrt(1+v),k=1-Math.sqrt(w),n=0,G='',O='',N=212*s(t,6.3,8.9),K=[w,v,N].join();
if(K!==S.K){S.K=K;S.pt.forEach(function(p,i){if(i>=N)return;var d=p.a+p.b*Math.sqrt(w),o=Math.abs(d)>B,u=Math.min(1,(N-i)/12),x=p.p[0]+(p.q[0]-p.p[0])*k,y=p.p[1]+(p.q[1]-p.p[1])*k;y-=(1-u*u)*(y-150);if(o)n++;var c='M'+Math.round(x*10)/10+' '+Math.round(y*10)/10+'h0';if(o)O+=c;else G+=c});
S.dg.setAttribute('d',G);S.dd.setAttribute('d',O);S.c0=n}n=S.c0;
S.n.textContent=(t<9.2?'有意 '+n+'回':t<10.2?'有意 '+n+'回（5%）':'有意 '+n+'回')+(t>12&&t<17?'（計算では約0.6%）':t>18.9?'（5%）':'');
[-1,1].forEach(function(g,i){var x=180+g*.21*B;S.bl[i].setAttribute('x1',f(x));S.bl[i].setAttribute('x2',f(x));S.bt[i].setAttribute('x',f(x));S.bt[i].textContent=(g<0?'−':'+')+Math.round(B)+'円';S.zr[i].setAttribute('x',g<0?8:f(x));S.zr[i].setAttribute('width',f(g<0?x-8:352-x))});
[w,v].forEach(function(a,i){var r=S.row[i];r.m.setAttribute('width',f(118*a));op(r.m,a>.005?1:0);op(r.n,s(a,.75,1))});op(S.row[0].g,1);op(S.row[1].g,s(t,14.1,14.7))}
// 店の違いを引く
op(S.c,io(t,21.5,22,28,28.4));
if(t>21.3&&t<28.5){var z=s(t,23.6,25.6),P='';S.D.forEach(function(d,i){var L='';d.forEach(function(y,j){var x=S.X(y-(S.M[i]-52)*z);L+=(j?'L':'M')+f(x)+','+S.ry[j];P+=dot(x,S.ry[j],4.5)});S.pl[i].setAttribute('d',L)});S.ds.setAttribute('d',P);
S.r1.textContent='残差平方和 '+(z>.98?'1330 → ':'')+Math.round(40+1290*(1-z)*(1-z));
S.r2.textContent=z<.02?'p値 0.77（差が見えない）':z>.98?'p値 0.019（有意）':'店の違いを引いていく…'}
// 検出力
op(S.e,s(t,28.5,29));
if(t>28.3){var y=1-s(t,30.4,32.2),C=1.96*S.sd*Math.sqrt(1+y),x=S.Z(C),q=0,m;S.cl.setAttribute('x1',f(x));S.cl.setAttribute('x2',f(x));S.ct.setAttribute('x',f(x));S.ct.textContent='境界 '+Math.round(C)+'円';
S.ar.setAttribute('d',H.curve(S.f,x,346,60)+'V240H'+f(x)+'z');
var a=(C-567)/S.sd,h=(6-a)/200;for(m=0;m<=200;m++){var u=a+h*m;q+=(m===0||m===200?1:m%2?4:2)*Math.exp(-u*u/2)}
S.pw.textContent='見つける確率 '+Math.round(100*q*h/3/Math.sqrt(2*Math.PI))+'%';op(S.pi[0],1);op(S.pi[1],1-y)}
}});
/* aria: 約33秒のアニメーション。購入単価のコインを棒に載せ、つり合う点を平均とする。目盛りを対数に変えていくと、Bの大きな値が内側に寄り、BとAの比は1.375倍から0.76倍に逆転する。先に対数を取って平均するか、先に平均して対数を取るかの順番の違いで、一般化線形モデルは後のほうである。 */
Teaser.start({day:195,bounds:[0,5.4,14.4,21.8,28.2,33],gate:5,
captions:[
'同じデータの分析で、<span class="B">B</span>は「24%減」とも「37.5%増」とも出た。<span class="D">計算ミスはどちら？</span>',
'棒がつり合う点が平均。目盛りを<b>対数</b>に変えていくと、8,000円の飛び抜け方が縮み、<span class="D">比</span>が逆転する。',
'<b>対数の曲線</b>に、1人ずつ通してから平均するか、平均を通すか。<span class="B">B</span>はばらつきが大きく、大きく食い違う。',
'金額をつなげれば総売上。知りたいのが合計なら、比べるのは<b>平均</b>。総売上は<span class="B">B</span>が<span class="D">1.375倍</span>。',
'どちらも正しい。<b>一般化線形モデル</b>は、データではなく<span class="D">平均を変換する</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx;
S.Y=[[1000,2000,2000,3000],[500,500,2000,8000]];var CL=['a','b'],TC=['A','B'];
function coin(p,g,r,s){return el('circle',{r:r,'class':'f'+CL[g]+' l'+CL[g],'fill-opacity':.45,'stroke-width':1.6},p)}
S.coin=coin;
// 場面1・2：棒にコインを載せる
var g=S.g=el('g',{},svg);
S.rt=tx(g,180,34,'','D h');S.rs=tx(g,180,56,'','b');
S.by=[128,222];
S.bm=S.by.map(function(y,i){return el('line',{x1:16,x2:344,y1:y,y2:y,'class':'l'+CL[i],'stroke-width':4,'stroke-linecap':'round'},g)});
S.gl=S.by.map(function(y,i){return tx(g,14,y+21,TC[i]+'群',TC[i]+' b','start')});
S.fu=S.by.map(function(y,i){return el('path',{'class':'fd',d:'M0,'+(y+3)+'l-9,15h18z'},g)});
S.fv=S.by.map(function(y,i){return tx(g,0,y+34,'','D b')});
S.co=S.Y.map(function(a,i){return a.map(function(){return coin(g,i,9.5)})});
S.tk=[500,1000,2000,4000,8000].map(function(v){return{v:v,l:el('line',{y1:268,y2:275,'class':'li','stroke-width':1.5},g),t:v===1000?null:tx(g,0,290,v===500?'500':v/1000+',000円','s')}});
el('line',{x1:14,x2:346,y1:268,y2:268,'class':'li','stroke-width':1.5},g);
var q=S.q=el('g',{},g);[['対数を取って回帰',98,'B は 24%減'],['平均の対数をモデルに',262,'B は 37.5%増']].forEach(function(a){el('rect',{x:a[1]-78,y:16,width:156,height:54,rx:9,'class':'ld fd','fill-opacity':.1,'stroke-width':1.5},q);tx(q,a[1],37,a[0],'');tx(q,a[1],59,a[2],'D b')});
tx(g,352,86,'コイン1枚＝250人','s','end');
// 場面3：対数の曲線に通す
var c=S.c=el('g',{},svg);S.CX=function(v){return 74+.0335*v};S.CY=function(l){return 262-77*(l-Math.log(500))};
el('line',{x1:74,x2:352,y1:262,y2:262,'class':'li','stroke-width':1.5},c);el('line',{x1:74,x2:74,y1:34,y2:262,'class':'li','stroke-width':1.5},c);
el('path',{d:H.curve(function(x){return S.CY(Math.log((x-74)/.0335))},74+.0335*500,352,90),fill:'none',style:'stroke:var(--ink)','stroke-width':2.5},c);
tx(c,8,24,'対数','b','start');tx(c,42,24,'（数字は円に戻した値）','s','start');tx(c,352,282,'金額','b','end');
S.cp=el('path',{fill:'none','class':'lb','stroke-width':1.3,'stroke-dasharray':'3 4'},c);
S.cc=S.Y[1].map(function(){return coin(c,1,8)});
S.cm=el('path',{fill:'none','class':'ld','stroke-width':2.5},c);S.cd=el('circle',{r:7,'class':'fd'},c);
S.k1=el('circle',{r:7.5,'class':'fb',cx:74,cy:S.CY(7.2542)},c);
S.t1=tx(c,180,196,'1人ずつ通してから平均','B b','start');S.t2=tx(c,180,220,'平均してから通す','D b','start');S.t3=tx(c,180,246,'A群なら 1,861円 と 2,000円','s','start');
S.ta=tx(c,64,S.CY(7.2542)+5,'1,414円','B b','end');S.tb=tx(c,64,S.CY(Math.log(2750))+5,'2,750円','D b','end');S.tm=tx(c,S.CX(2750),282,'平均 2,750円','D b');
// 場面4：コインを金額の長さの帯に
var w=S.w=el('g',{},svg);S.wx=function(v){return 14+.0296*v};S.wy=[100,190];
S.wb=S.Y.map(function(a,i){var u=0;return a.map(function(v){var o={u:u,v:v,r:el('rect',{y:S.wy[i],height:34,'class':'f'+CL[i]+' l'+CL[i],'fill-opacity':.3,'stroke-width':1.5},w)};u+=v;return o})});
S.wt=S.Y.map(function(a,i){tx(w,14,S.wy[i]-12,TC[i]+'群',TC[i]+' b','start');return tx(w,0,S.wy[i]-12,(i?'1人平均 2,750円 × 1,000人 ＝ 275万円':'1人平均 2,000円 × 1,000人 ＝ 200万円'),'b','start')});S.wt.forEach(function(e){e.setAttribute('x',52)});
S.wl=el('path',{d:'M'+S.wx(8000)+',94V162M'+S.wx(8000)+',186V234',style:'stroke:var(--ink)','stroke-width':1.5,'stroke-dasharray':'4 4'},w);
S.wr=tx(w,180,46,'','D h');tx(w,180,262,'帯の長さ＝総売上、区切り1つ＝コイン1枚（250人）','s');
// 場面5：順番
var e=S.e=el('g',{},svg);S.ey=[84,218];
[['データ → 対数 → 平均',0,'対数を取った回帰'],['データ → 平均 → 対数',1,'一般化線形モデル（対数リンク）']].forEach(function(a){var y=S.ey[a[1]],i;tx(e,14,y-42,a[2],'b','start');
 el('line',{x1:14,x2:256,y1:y,y2:y,style:'stroke:var(--line)','stroke-width':2},e);
 var L=a[1]?206:100,M=a[1]?100:206;el('rect',{x:L-28,y:y-28,width:56,height:56,rx:9,'class':'li',style:'fill:var(--mk)','stroke-width':1.5},e);tx(e,L,y+48,'対数','b');
 el('path',{d:'M'+(M-13)+','+(y+30)+'l13,-14l13,14z','class':'li',fill:'none','stroke-width':1.5},e);tx(e,M,y+48,'平均','b')});
S.er=[0,1].map(function(i){var a=tx(e,310,S.ey[i]-2,i?'1.375倍':'0.76倍','D h'),b=tx(e,310,S.ey[i]+20,i?'Bは37.5%増':'Bは24%減','b');return[a,b]});
tx(e,180,290,'A群も同じ順番で計算して、B÷A を取る','s');S.ec=[0,1].map(function(){return[-18,-6,6,18].map(function(d){return{d:d,e:coin(e,1,5.5)}})});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,f=function(v){return v.toFixed(1)};
// m=1 で円の目盛り、m→0 で対数の目盛り。つり合う点はコインの位置の平均
op(S.g,1-s(t,14,14.4));op(S.q,1-s(t,5.4,5.9));
if(t<14.5){var m=1-s(t,8.8,11.8),T=function(v){return m<1e-3?Math.log(v):(Math.pow(v,m)-1)/m},a=T(500),b=T(8000),X=function(v){return 26+308*(T(v)-a)/(b-a)},R=[];
S.Y.forEach(function(d,i){var q=0,k=0;d.forEach(function(v,j){q+=T(v)/4;k=j&&d[j-1]===v?k+1:0;var o=s(t,.3+.25*(j+4*i),.8+.25*(j+4*i)),c=S.co[i][j];c.setAttribute('cx',f(X(v)));c.setAttribute('cy',f(S.by[i]-12-20*k-24*(1-o)));op(c,o)});
var M=m<1e-3?Math.exp(q):Math.pow(m*q+1,1/m),x=X(M),u=s(t,6.1+i*.5,6.7+i*.5);R.push(M);S.fu[i].setAttribute('transform','translate('+f(x)+',0)');op(S.fu[i],u);op(S.fv[i],u);
S.fv[i].setAttribute('x',f(x));S.fv[i].textContent=Math.round(M).toLocaleString('en-US')+'円'});
S.rt.textContent='B÷A ＝ '+(R[1]/R[0]).toFixed(m>.999?3:2)+'倍';op(S.rt,s(t,7.3,7.9));op(S.rs,s(t,7.3,7.9));
S.rs.textContent=m>.999?'円の目盛りでつり合う点（平均）':m<1e-3?'対数の目盛りでつり合う点（幾何平均）':'目盛りを対数へ変えていく…';
S.tk.forEach(function(k){var x=f(X(k.v));k.l.setAttribute('x1',x);k.l.setAttribute('x2',x);if(k.t)k.t.setAttribute('x',f(Math.min(X(k.v),332)))})}
// 曲線に通す
op(S.c,io(t,14.5,15,21.3,21.8));
if(t>14.3&&t<22){var D='',up=s(t,15.4,16.4),lf=s(t,16.4,17.2),mg=s(t,17.2,17.9),k=0,cy=S.CY(7.2542);
S.Y[1].forEach(function(v,j){k=j&&S.Y[1][j-1]===v?k+1:0;var x=S.CX(v),y=S.CY(Math.log(v)),y0=253-17*k,px=x+(74-x)*lf,py=y0+(y-y0)*up;if(up>0)D+='M'+f(x)+','+f(y0)+'V'+f(py);if(lf>0)D+='H'+f(px);S.cc[j].setAttribute('cx',f(px));S.cc[j].setAttribute('cy',f(py+(cy-py)*mg));op(S.cc[j],1-.999*s(t,17.7,18))});
S.cp.setAttribute('d',D||'M0,0');op(S.cp,1-.6*mg);op(S.k1,s(t,17.7,18));op(S.ta,s(t,17.8,18.2));op(S.t1,s(t,17.8,18.2));
var x=S.CX(2750),y=S.CY(Math.log(2750)),u=s(t,18.6,19.3),l=s(t,19.3,19.9);op(S.tm,s(t,18.3,18.7));op(S.cd,s(t,18.3,18.6));op(S.cm,s(t,18.5,18.7));op(S.tb,s(t,19.8,20.2));op(S.t2,s(t,19.8,20.2));op(S.t3,s(t,20.1,20.6));
S.cd.setAttribute('cx',f(x+(74-x)*l));S.cd.setAttribute('cy',f(262+(y-262)*u));S.cm.setAttribute('d','M'+f(x)+',262V'+f(262+(y-262)*u)+(l>0?'H'+f(x+(74-x)*l):''))}
// 総売上
op(S.w,io(t,21.9,22.4,27.8,28.2));
if(t>21.7&&t<28.4){S.wb.forEach(function(a,i){a.forEach(function(o,j){var k=s(t,22.4+.55*j+.2*i,23+.55*j+.2*i);o.r.setAttribute('x',f(S.wx(o.u)));o.r.setAttribute('width',f(.0296*o.v*k));op(o.r,k>0?1:0)})});
op(S.wt[0],s(t,24.9,25.4));op(S.wt[1],s(t,25.1,25.6));op(S.wl,s(t,25.4,25.8));S.wr.textContent='275万 ÷ 200万 ＝ 1.375倍';op(S.wr,s(t,25.8,26.4))}
// 順番：1段目は対数→平均、2段目は平均→対数
op(S.e,s(t,28.3,28.8));
if(t>28.1)S.ec.forEach(function(r,i){var z=t-28.8-i*1.1,x=30+222*s(z,0,2.1),y=S.ey[i],n=i?s(x,74,100):s(x,180,206);r.forEach(function(o){o.e.setAttribute('cx',f(x));o.e.setAttribute('cy',f(y+o.d*(1-n)))});S.er[i].forEach(function(e){op(e,s(z,1.9,2.3))})})
}});
/* aria: 約33秒のアニメーション。初めての人も経験者も電話のオッズ比は4倍なのに、2つの層の人を混ぜると3.45倍に下がり、確率の差は30ポイントのまま変わらない。オッズ比4倍は曲線、混ぜた点は2点を結ぶ直線の上に来るため、必ず曲線の下に落ちる。 */
Teaser.start({day:196,bounds:[0,5,13.5,21.5,29,33.5],gate:4.6,
captions:[
'電話の効果は、<span class="A">初めての人</span>も<span class="B">経験者</span>もオッズ比4倍。2つの層を合わせたら<span class="D">何倍</span>？',
'人数の偏りはなし。混ぜただけで<span class="D">オッズ比は3.45倍</span>。確率の<b>差は30ポイントのまま</b>。',
'オッズ比4倍は<b>曲線</b>。混ぜた<span class="D">合算の点</span>は2点を結ぶ<b>直線</b>の上なので、曲線の下に落ちる。',
'ランダム割付でも、利用経験をモデルに足すと<span class="D">オッズ比</span>は動く。効果の強まりではなく、<b>差は同じ</b>。',
'ランダム割付なら、混ぜても<b>確率の差</b>は層の平均。<span class="D">オッズ比</span>は、成約率の違う層を混ぜると4倍を下回る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var or=S.or=function(a,b){return b/(1-b)/(a/(1-a))};
// 場面1・2：1つの丸＝100人。塗りは成約
var g=S.g=el('g',{},svg),CX=[86,190],RY=[56,122,212];
tx(g,116,20,'電話なし','b');tx(g,220,20,'電話あり','b');tx(g,314,20,'オッズ比','D b');
[['初めて','A',68],['経験者','B',134],['合算','D',246]].forEach(function(r){tx(g,8,r[2]+1,r[0],r[1]+' b','start')});
el('path',{d:'M8,170H352','class':'li','stroke-width':1,'stroke-opacity':.5},g);
var no=[2,5],yes=[5,8];S.mv=[];
function dot(x,y,c,on){return el('circle',{cx:x,cy:y,r:5.2,'class':'f'+c+' l'+c,'stroke-width':1.6,'fill-opacity':on?1:0},g)}
[no,yes].forEach(function(col,j){var tot=col[0]+col[1],f=0,u=tot;
 [0,1].forEach(function(s){for(i=0;i<10;i++){var on=i<col[s],c='ab'[s],x=CX[j]+15*(i%5),y=RY[s]+16*Math.floor(i/5),n=on?f++:u++;
  dot(x,y,c,on);S.mv.push({e:dot(x,y,c,on),a:[x,y],b:[CX[j]+15*(n%5),RY[2]+16*Math.floor(n/5)],d:.05*i+.6*s})}})});
[[0,0,'20%'],[1,0,'50%'],[0,1,'50%'],[1,1,'80%']].forEach(function(r){tx(g,CX[r[0]]+30,RY[r[1]]+36,r[2],'s')});
S.pm=el('g',{},g);tx(S.pm,116,282,'35%','b');tx(S.pm,220,282,'65%','b');
tx(g,314,70,'4倍','h');tx(g,314,136,'4倍','h');S.q=tx(g,314,244,'？倍','D h');S.r=tx(g,314,240,'3.45倍','D h');
S.df=[[314,90],[314,156],[314,262]].map(function(p){return tx(g,p[0],p[1],'差 30pt',p[1]>200?'b':'s')});
S.key=tx(g,190,196,'●＝100人（塗り＝成約）','s');
// 場面3：横＝電話なし、縦＝電話あり の成約率（範囲を拡大）
var c=S.c=el('g',{},svg),X=S.X=function(p){return 52+560*(p-.13)},Y=S.Y=function(p){return 256-500*(p-.43)},h=S.h=function(p,k){return k*p/(1-p+k*p)};
S.cv=function(k,a,b,n){return H.curve(function(x){return Y(h(.13+(x-52)/560,k))},X(a),X(b),n||50)};
el('path',{d:'M52,18V256H350',fill:'none','class':'li','stroke-width':1.2},c);
S.gap=el('path',{d:S.cv(4,.2,.5)+'z',style:'fill:var(--mk)'},c);
el('path',{d:S.cv(4,.165,.62),fill:'none',style:'stroke:var(--ink)','stroke-width':3},c);
S.ch=el('line',{x1:X(.2),y1:Y(.5),x2:X(.5),y2:Y(.8),'class':'ld','stroke-width':2.5},c);
S.iso=el('path',{fill:'none','class':'ld','stroke-width':1.8,'stroke-dasharray':'5 4'},c);
tx(c,60,Y(.75)+2,'オッズ比4倍の曲線','b','start');
[.2,.5].forEach(function(p){tx(c,X(p),272,100*p+'%','s');tx(c,46,Y(p+.3)+5,100*p+30+'%','s','end')});
S.tk=el('g',{},c);tx(S.tk,X(.35),272,'35%','s');tx(S.tk,46,Y(.65)+5,'65%','s','end');
tx(c,350,290,'横：電話なしの成約率','s','end');tx(c,58,22,'縦：電話あり','s','start');
S.pa=el('circle',{cx:X(.2),cy:Y(.5),r:8,'class':'fa'},c);S.pb=el('circle',{cx:X(.5),cy:Y(.8),r:8,'class':'fb'},c);
tx(c,X(.2)+13,Y(.5)+16,'初めて','A b','start');tx(c,X(.5)+13,Y(.8)+16,'経験者','B b','start');
S.pm3=el('circle',{r:8,'class':'fd'},c);
S.or3=tx(c,350,206,'','D h','end');S.mix=tx(c,350,228,'','s','end');S.isl=tx(c,350,246,'破線：オッズ比3.45倍の曲線','s','end');S.or3l=tx(c,350,182,'合算の点のオッズ比','D b','end');
// 場面4：モデルに層を入れる・抜く
var m=S.m=el('g',{},svg);
tx(m,20,40,'成約 ＝ 電話','b','start');el('rect',{x:112,y:20,width:120,height:30,rx:8,fill:'none','class':'li','stroke-width':1.4,'stroke-dasharray':'4 4'},m);
S.chip=el('g',{},m);el('rect',{x:112,y:20,width:120,height:30,rx:8,'class':'fa la','fill-opacity':.2,'stroke-width':1.6},S.chip);tx(S.chip,172,40,'＋ 利用経験','b');
S.G=function(v){return 40+75*(v-1)};S.Gd=function(v){return 40+5*v};
tx(m,20,104,'電話のオッズ比','D b','start');tx(m,20,206,'確率の差（全員に電話 − 全員になし）','b','start');
el('path',{d:'M40,142H340M40,244H340','class':'li','stroke-width':1.4},m);
[1,2,3,4,5].forEach(function(v){tx(m,S.G(v),164,v+'倍','s')});[0,20,40,60].forEach(function(v){tx(m,S.Gd(v),266,v+'pt','s')});
S.gh=el('circle',{cx:S.G(or(.35,.65)),cy:142,r:8,'class':'ld',fill:'none','stroke-width':1.6,'stroke-dasharray':'3 3'},m);
S.k1=el('circle',{cy:142,r:9,'class':'fd'},m);S.n1=tx(m,340,108,'','D h','end');
S.k2=el('circle',{cx:S.Gd(30),cy:244,r:9,style:'fill:var(--ink)'},m);S.n2=tx(m,340,232,'30pt','h','end');
// 場面5：2本の矢印が平均に寄る
var e=S.e=el('g',{},svg),P=S.P=function(v){return 24+2.3*v};
[[.2,.5,62,'a','初めて','A','20→50%'],[.5,.8,122,'b','経験者','B','50→80%']].forEach(function(r){
 el('path',{d:'M24,'+r[2]+'H254','class':'li','stroke-width':1,'stroke-opacity':.5},e);H.arrow(e,r[3]).set(P(100*r[0]),r[2],P(100*r[1]),r[2]);
 tx(e,24,r[2]-14,r[4],r[5]+' b','start');S.pc=tx(e,76,r[2]-14,r[6],r[5]+' b','start');tx(e,314,r[2]+7,'4倍','h')});
tx(e,314,26,'オッズ比','D b');
S.f=[H.arrow(e,'a'),H.arrow(e,'b')];
S.em=el('g',{},e);S.ea=H.arrow(S.em,'d');S.ea.set(P(35),222,P(65),222);
tx(S.em,24,204,'合算　35→65%','D b','start');tx(S.em,314,229,'3.45倍','D h');
el('path',{d:'M24,222H'+P(35)+'M'+P(65)+',222H254','class':'li','stroke-width':1,'stroke-opacity':.5},e);
S.el=tx(e,24,274,'矢印の長さ（差）は、どれも30pt','b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y;
op(S.g,1-s(t,13.4,13.9));
// 混ぜる
S.mv.forEach(function(p){var k=s(t,6+p.d*1.6,7.6+p.d*1.6);p.e.setAttribute('cx',(p.a[0]+(p.b[0]-p.a[0])*k).toFixed(1));p.e.setAttribute('cy',(p.a[1]+(p.b[1]-p.a[1])*k).toFixed(1))});
op(S.q,s(t,2.2,2.9)*(1-s(t,9.2,9.6)));op(S.pm,s(t,9.2,9.7));op(S.r,s(t,9.7,10.2));
S.df.forEach(function(e,i){op(e,s(t,10.9+.25*i,11.3+.25*i))});op(S.key,1-s(t,5.2,5.6));
// 曲線と弦
op(S.c,io(t,13.9,14.4,21.3,21.8));
var w=t<17.6?s(t,15,17):1-.5*s(t,17.6,18.8),a=.2+.3*w,b=a+.3,o=S.or(a,b);
op(S.ch,s(t,14.5,15));op(S.pm3,s(t,14.6,15));S.pm3.setAttribute('cx',X(a));S.pm3.setAttribute('cy',Y(b));
S.or3.textContent=o.toFixed(2)+'倍';S.mix.textContent='経験者の割合 '+Math.round(100*w)+'%';
op(S.or3,s(t,14.8,15.2));op(S.or3l,s(t,14.8,15.2));op(S.mix,s(t,14.8,15.2));
S.iso.setAttribute('d',S.cv(o,.186,.62));op(S.iso,s(t,18.6,19.2));op(S.isl,s(t,18.6,19.2));op(S.gap,s(t,14.8,15.3));op(S.tk,s(t,18.8,19.2));
// モデル
op(S.m,io(t,21.8,22.3,28.8,29.2));
var k=s(t,23.4,24.2)-s(t,25,25.8)+s(t,26.4,27.2),z=S.or(.35,.65);
S.chip.setAttribute('transform','translate('+(121*(1-k)).toFixed(1)+',0)');op(S.chip,.35+.65*k);
S.k1.setAttribute('cx',S.G(z+(4-z)*k).toFixed(1));S.n1.textContent=k>.5?'4.00倍':'3.45倍';op(S.gh,s(t,23.4,24));
// まとめ
op(S.e,s(t,29.2,29.7));var j=s(t,30.2,31.3),P=S.P;
S.f[0].set(P(20+15*j),62+160*j,P(50+15*j),62+160*j);S.f[1].set(P(50-15*j),122+100*j,P(80-15*j),122+100*j);
op(S.pc,1-.9*io(t,30.2,30.4,31,31.3));S.f.forEach(function(f){op(f.g,1-s(t,31.2,31.5))});op(S.em,s(t,31.1,31.5));op(S.el,s(t,31.7,32.2))}});
/* aria: 約34秒のアニメーション。合計780件の問い合わせを12店舗に開くと、4店がポアソン分布の予想する帯の外に出る。店のばらつきを大きくしてもソフトの区間は動かないが、ばらつきを数えた区間は広がって1倍をまたぎ、p値は0.12になる。日数を延ばしても誤差は床で止まり、店舗数を増やすと下がる。 */
Teaser.start({day:197,bounds:[0,5,13.5,22,29.5,34],gate:4.6,
captions:[
'1日あたりの問い合わせは、<span class="B">新台本</span>が<span class="A">従来</span>の1.27倍。ポアソン回帰では p=0.001。<b>信じてよい？</b>',
'店ごとに開く。揺れが<b>偶然だけ</b>なら、ほとんどの店が帯に入るはず。なのに<span class="D">4店が外</span>。',
'合計は同じで、店のばらつきだけ増やす。<b>ソフトの区間</b>は不動、<span class="D">数え直した区間</span>は1倍をまたぐ。',
'同じ店を10倍長く見ても、<span class="D">誤差</span>は床より下がらない。下げるには<b>店舗数</b>を増やす。',
'同じ店の問い合わせは、店の事情を共有する。店単位で比べるなら、<span class="D">証拠の量</span>は件数より<b>店舗数</b>で決まる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx;
// 日数と件数（本文の12店舗）。新・従来の順
var D=[[[8,40],[12,96],[10,53],[6,54],[14,84],[10,53]],[[15,60],[10,70],[12,42],[18,99],[11,66],[14,63]]];
var X=S.X=function(r){return 80+37*(r-3)},R=S.R=[52,104];
function sum(d,j){return d.reduce(function(a,b){return a+b[j]},0)}
var m=S.m=D.map(function(d){return sum(d,1)/sum(d,0)});
S.phi=0;D.forEach(function(d,g){d.forEach(function(v){var e=m[g]*v[0];S.phi+=(v[1]-e)*(v[1]-e)/e/10})});
S.b=Math.log(m[0]/m[1]);S.se=Math.sqrt(1/sum(D[0],1)+1/sum(D[1],1));
// t分布（自由度10）の両側p値
S.p=function(t){var h=Math.atan(t/Math.sqrt(10)),c=Math.cos(h)*Math.cos(h);return 1-Math.sin(h)*(1+c*(1/2+c*(3/8+c*(5/16+c*35/128))))};
// 場面1〜3で共通：1日あたり件数の軸と2つの群
var g=S.g=el('g',{},svg);
S.band=el('g',{},g);D.forEach(function(d,k){var h=1.96*Math.sqrt(m[k]/(sum(d,0)/6));
 el('rect',{x:X(m[k]-h),y:R[k]-19,width:X(m[k]+h)-X(m[k]-h),height:38,rx:4,style:'fill:var(--mk)','fill-opacity':.7},S.band)});
el('path',{d:'M72,132H348','class':'li','stroke-width':1.2},g);
[3,4,5,6,7,8,9,10].forEach(function(v){tx(g,X(v),148,''+v,'s')});tx(g,348,20,'1日あたりの問い合わせ件数','s','end');
tx(g,8,R[0]+5,'新台本','B b','start');tx(g,8,R[1]+5,'従来','A b','start');
S.dots=[];D.forEach(function(d,k){var up=[[0,0,-6,0,0,6],[0,0,0,0,0,0]][k];d.forEach(function(v,i){var r=v[1]/v[0],e=m[k]*v[0];
 S.dots.push({r:r,k:k,i:i,dy:up[i],e:el('circle',{r:6,'class':'f'+'ba'[k]},g),o:Math.abs(r-m[k])>1.96*Math.sqrt(m[k]/v[0])?el('circle',{r:10.5,fill:'none','class':'ld','stroke-width':2.5},g):null})})});
S.one=el('g',{},g);[0,1].forEach(function(k){el('circle',{cx:X(m[k]),cy:R[k],r:12,'class':'f'+'ba'[k]},S.one);
 tx(S.one,X(m[k])+22,R[k]+5,m[k].toFixed(1)+'件','b','start')});
S.q=el('g',{},g);tx(S.q,180,196,'合計 780件','h');S.q2=tx(S.q,180,228,'1.27倍　p ＝ 0.001','D h');S.q3=tx(S.q,180,264,'店ごとの内訳は、まだ見ていない','s');
S.n=el('g',{},g);tx(S.n,180,178,'帯：偶然だけなら約95%の店が入る幅（平均的な日数）','s');S.n1=tx(S.n,180,224,'','D h');S.n2=tx(S.n,180,252,'偶然だけなら、平均0.6店ほど','');
// 区間（倍率は対数目盛）
var c=S.c=el('g',{},g),Z=S.Z=function(l){return 92+260*(l-Math.log(.85))/Math.log(1.95/.85)};
el('path',{d:'M'+Z(0)+',178V272','class':'li','stroke-width':1.6,'stroke-dasharray':'4 4'},c);
[1,1.2,1.5,1.8].forEach(function(v){tx(c,Z(Math.log(v)),290,v+'倍','s')});
tx(c,8,204,'ソフト','b','start');tx(c,8,250,'数え直し','D b','start');tx(c,8,267,'（t分布）','s','start');
el('path',{d:'M'+Z(S.b-1.96*S.se)+',208H'+Z(S.b+1.96*S.se),'class':'li','stroke-width':5,'stroke-linecap':'round'},c);el('circle',{cx:Z(S.b),cy:208,r:6,style:'fill:var(--sub)'},c);
S.ci=el('line',{y1:254,y2:254,'class':'ld','stroke-width':5,'stroke-linecap':'round'},c);el('circle',{cx:Z(S.b),cy:254,r:6.5,'class':'fd'},c);
tx(c,Z(S.b),195,'p ＝ 0.001','b');S.pp=tx(c,Z(S.b),239,'','D b');
S.ph=tx(c,8,174,'','b','start');
// 場面4：対数の率の比の標準誤差。λ=5と6、τ²=0.043
var f=S.f=el('g',{},svg),U=S.U=function(d){return 50+2.7*d},V=S.V=function(e){return 250-1300*e},er=S.er=function(d,k){return Math.sqrt((1/(6*d)+1/(5*d)+.086)/k)};
S.goal=el('g',{},f);el('path',{d:'M50,'+V(.1823/2.802)+'H346',style:'stroke:var(--ink)','stroke-width':2,'stroke-dasharray':'6 4'},S.goal);tx(S.goal,346,V(.0651)-8,'2割の差を80%で見つける線','b','end');
S.fl=el('path',{'class':'li','stroke-width':2,'stroke-dasharray':'2 4'},f);S.flt=tx(f,346,0,'日数を無限にしたときの床','s','end');
el('path',{d:'M50,30V250H346',fill:'none','class':'li','stroke-width':1.2},f);
tx(f,8,20,'倍率の誤差（対数の標準誤差）','s','start');tx(f,44,V(0)+4,'0','s','end');tx(f,44,V(.1)+4,'0.1','s','end');
[10,50,100].forEach(function(d){tx(f,U(d),267,d+'日','s')});
S.cv=el('path',{fill:'none','class':'ld','stroke-width':3},f);S.pt=el('circle',{r:8,'class':'fd'},f);
S.ft=tx(f,346,52,'','D h','end');S.fk=tx(f,346,30,'','b','end');
tx(f,180,291,'1日5件対6件、店の個性は標準偏差21%のとき','s');
// 場面5：面積＝件数
var e=S.e=el('g',{},svg);
tx(e,180,28,'問い合わせ 780件','b');el('rect',{x:50,y:42,width:260,height:130,'class':'li',style:'fill:var(--line)','fill-opacity':.5,'stroke-width':1.2},e);
S.sq=el('rect',{'class':'fd ld','fill-opacity':.3,'stroke-width':2.5},e);S.et=el('g',{},e);tx(S.et,180,104,'約205件','D h');tx(S.et,180,126,'の情報量','D b');
S.sh=[];for(var i=0;i<12;i++){var a=el('g',{},e),x=35+25*i,k=i<6?'b':'a';el('path',{d:'M'+x+',236v-14l8,-8l8,8v14z','class':'f'+k},a);S.sh.push(a)}
S.es=tx(e,180,264,'12店舗ぶんの証拠','b');tx(e,180,192,'面積＝件数','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X;
op(S.g,1-s(t,21.6,22));
op(S.q,1-s(t,5,5.4));op(S.q2,s(t,1.2,1.8));op(S.q3,s(t,2.6,3.2));op(S.one,1-s(t,5.6,6));
// 店ごとに開く。場面3ではばらつき z だけを動かす（z² φ̂ が分散÷平均）
var lo=1/Math.sqrt(S.phi),z=1-(1-lo)*(s(t,14.6,16)-s(t,17,19.8)),out=0;
S.dots.forEach(function(d){var a=6+.32*(d.i+6*d.k),k=s(t,a,a+.9),m=S.m[d.k],x=X(m+(d.r-m)*k*z),y=S.R[d.k]+d.dy*k;
 d.e.setAttribute('cx',x.toFixed(1));d.e.setAttribute('cy',y);op(d.e,s(t,5.5,5.9));
 if(d.o){var v=s(t,10.2+.3*(d.i%4),10.5+.3*(d.i%4));out+=v>.5;d.o.setAttribute('cx',x.toFixed(1));d.o.setAttribute('cy',y);op(d.o,v*(1-s(t,13.4,13.8)))}});
op(S.band,s(t,5.4,6));op(S.n,io(t,5.6,6.2,13.4,13.8));S.n1.textContent='帯の外 '+out+'店 ／ 12店';op(S.n1,s(t,9.9,10.3));op(S.n2,s(t,11.5,12));
op(S.c,s(t,13.8,14.4));var f=S.phi*z*z,h=2.228*S.se*Math.sqrt(f),p=S.p(S.b/S.se/Math.sqrt(f));
S.ci.setAttribute('x1',S.Z(S.b-h).toFixed(1));S.ci.setAttribute('x2',S.Z(S.b+h).toFixed(1));
S.pp.textContent='p ＝ '+p.toFixed(p<.0995?3:2);S.ph.textContent='分散は平均の '+f.toFixed(1)+'倍';
// 日数と店舗数
op(S.f,io(t,22,22.5,29.2,29.6));
var d=10+90*(s(t,23,24.8)-s(t,25.4,26.2)),k=Math.round(6+23*s(t,26.4,27.8)),V=S.V,U=S.U,F=V(S.er(1e9,k)),E=S.er(d,k);
S.cv.setAttribute('d',H.curve(function(x){return V(S.er((x-50)/2.7,k))},U(7),U(109),50));
S.pt.setAttribute('cx',U(d).toFixed(1));S.pt.setAttribute('cy',V(E).toFixed(1));
S.fl.setAttribute('d','M50,'+F+'H346');S.flt.setAttribute('y',F+17);op(S.flt,1-s(t,26.3,26.7));op(S.fl,1);op(S.goal,s(t,22.6,23.1));
S.fk.textContent='各群 '+k+'店 × '+Math.round(d)+'日';S.ft.textContent='誤差 '+E.toFixed(3);
// まとめ
op(S.e,s(t,29.6,30.1));var q=Math.sqrt(1+(1/S.phi-1)*s(t,30.3,31.6));
S.sq.setAttribute('x',180-130*q);S.sq.setAttribute('y',107-65*q);S.sq.setAttribute('width',260*q);S.sq.setAttribute('height',130*q);op(S.et,s(t,31.3,31.8));
S.sh.forEach(function(a,i){op(a,s(t,31.6+.06*i,31.9+.06*i))});op(S.es,s(t,32.4,32.8))}});
/* aria: 約34秒のアニメーション。非実施店の60件から75件への線を、実施店の20件の位置へ平行にずらすと、アプリがなかった場合は35件で、実際の30件は5件の負け。同じ線を1.25倍のまま縮めると25件で、5件の勝ち。同じ4つの数字でも、もしもの置き方で結論が逆になる。 */
Teaser.start({day:198,bounds:[0,5.8,13.6,21,28.4,34],gate:5.4,
captions:[
'一部の店だけにアプリを導入。<span class="D">実施店</span>の伸びは、<span class="A">非実施店</span>の伸びより5件少ない。アプリは逆効果？',
'アプリなしでも<span class="A">同じ15件</span>増えた、と考える。<span class="B">もしも</span>は35件で、実際は<b>負け</b>。',
'今度は、<span class="A">同じ1.25倍</span>になったはずと考える。<span class="B">もしも</span>は25件で、実際は<b>勝ち</b>。1.2倍に増えた。',
'アプリのない月を並べ、<span class="B">差</span>と<span class="B">倍率</span>のどちらが一定に近いかを見る。仮定は、<b>結果を見る前に決める</b>。',
'答えは、見えない<span class="B">もしも</span>の置き方で変わる。<span class="A">非実施店</span>と同じ動きと置く仮定が<b>平行トレンド</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,Y=S.Y=function(v){return 268-3*v},x0=S.x0=62,x1=S.x1=214;
function ln(p,c,w,a,b,dash){var o={'class':'l'+c,'stroke-width':w,'stroke-linecap':'round',x1:x0,x2:x1,y1:Y(a),y2:Y(b)};if(dash)o['stroke-dasharray']=dash;return el('line',o,p)}
function dot(p,c,x,v){return el('circle',{cx:x,cy:Y(v),r:5.5,'class':'f'+c},p)}
var g=S.g=el('g',{},svg);
el('line',{x1:40,x2:352,y1:268,y2:268,'class':'li','stroke-width':1.5},g);
tx(g,34,273,'0','s','end');tx(g,x0,288,'導入前','s');tx(g,x1,288,'導入後','s');tx(g,352,288,'1日の注文（件）','s','end');
S.w=el('path',{'class':'fd','fill-opacity':.28},g);
S.bars=[x0,x1].map(function(x){return el('line',{x1:x,x2:x,y1:268,'class':'lb','stroke-width':9,'stroke-opacity':.3},g)});
S.la=ln(g,'a',4,60,75);S.ld=ln(g,'d',4,20,30);
S.gh=[0,1].map(function(){return ln(g,'b',3.5,60,75,'8 6')});
dot(g,'a',x0,60);dot(g,'d',x0,20);tx(g,50,Y(60)+5,'60','A b','end');tx(g,50,Y(20)+5,'20','D b','end');
S.end=el('g',{},g);dot(S.end,'a',x1,75);dot(S.end,'d',x1,30);tx(S.end,226,Y(75)+5,'非実施店 75','A b','start');tx(S.end,226,Y(30)+5,'実施店 30','D b','start');
S.gd=[dot(g,'b',x0,60),dot(g,'b',x1,75)];
// 場面1
S.q=el('g',{},svg);tx(S.q,130,Y(67.5)-14,'＋15件','A b');tx(S.q,130,Y(25)-14,'＋10件','D b');
S.q2=el('g',{},S.q);tx(S.q2,196,136,'10 − 15 ＝ −5件','h');
// もしもの読み取り
S.rd=tx(svg,62,20,'','B b','start');
S.gl=tx(svg,226,0,'','B b','start');
S.r1=el('g',{},svg);tx(S.r1,352,132,'−5件','D h','end');tx(S.r1,300,131,'30 − 35 ＝','s','end');
S.r2=el('g',{},svg);tx(S.r2,352,224,'＋5件','D h','end');tx(S.r2,352,244,'30 ÷ 25 ＝ 1.2倍','D b','end');
// 場面4：アプリのない5か月
var m=S.m=el('g',{},svg),a=[60,74,50,66,57],d=[20,25,17,22,18],XM=function(i){return 100+54*i},YM=function(v){return 116-1.05*v};
var df=a.map(function(v,i){return v-d[i]}),ra=a.map(function(v,i){return v/d[i]}),mean=function(z){return z.reduce(function(p,q){return p+q})/5};
el('line',{x1:78,x2:352,y1:116,y2:116,'class':'li','stroke-width':1.2},m);tx(m,6,YM(62)+5,'非実施店','A b','start');tx(m,6,YM(20)+5,'実施店','D b','start');
S.mp=[];S.ml=[];
[[a,'a'],[d,'d']].forEach(function(r){S.ml.push([el('polyline',{'class':'l'+r[1],fill:'none','stroke-width':3},m),r[0].map(function(v,i){return [XM(i),YM(v)]})])});
S.tr=[[df,168,'差',0],[ra,236,'倍率',1]].map(function(r){var M=mean(r[0]),y=r[1],R=130;
el('rect',{x:84,y:y-3,width:268,height:6,rx:3,style:'fill:var(--line)'},m);tx(m,6,y+5,r[2],'B b','start');
return r[0].map(function(v,i){var g=el('g',{},m),yy=y-R*(v/M-1);el('line',{x1:XM(i),x2:XM(i),y1:y,y2:yy,'class':'lb','stroke-width':3},g);el('circle',{cx:XM(i),cy:yy,r:5,'class':'fb'},g);
tx(g,XM(i)+9,yy<=y+.01?yy-5:yy+13,r[3]?v.toFixed(1):''+v,'b','start');return g})});
S.mn=el('g',{},m);tx(S.mn,352,20,'架空の例：アプリのない5か月','s','end');tx(S.mn,218,268,'横線＝平均、縦＝平均から何%ずれたか','s');S.mk=tx(m,180,291,'過去に一定でも、今回もそうとは限らない','s');
// 場面5
S.f=el('g',{},svg);dot(S.f,'b',x1,35);tx(S.f,226,Y(35)+3,'もしも 35 → 負け','B b','start');tx(S.f,226,Y(25)+7,'もしも 25 → 勝ち','B b','start');
S.ft=tx(svg,180,132,'同じ4つの数字から、逆の結論','b');
S.XM=XM;return S},
render:function(S,t,H){var s=H.seg,op=H.op,Y=S.Y,x0=S.x0,x1=S.x1,k,i;
op(S.g,s(t,0,.4)*(1-s(t,21,21.4)+s(t,28.5,29)));
[[S.la,60,75],[S.ld,20,30]].forEach(function(r,i){k=s(t,.5+1.1*i,1.5+1.1*i);r[0].setAttribute('x2',x0+(x1-x0)*k);r[0].setAttribute('y2',Y(r[1]+(r[2]-r[1])*k))});
op(S.end,s(t,2.4,2.8));op(S.q,s(t,2.6,3)*(1-s(t,5.7,6)));op(S.q2,s(t,3.6,4.1));
// もしもの線：場面2は平行移動、場面3は縮小、場面5は35と25の間を動く
var fin=t>=25,sc2=t<13.7,u=0,v=0,vis=0;
if(fin){k=s(t,29.6,31.6);u=20;v=35-10*k;vis=s(t,28.6,29.1)}
else if(sc2){k=s(t,7.2,9.8);u=60-40*k;v=u+15;vis=H.io(t,6.3,6.8,13.3,13.65)}
else{k=s(t,14.8,17.4);u=60-40*k;v=1.25*u;vis=H.io(t,13.8,14.3,20.9,21.3)}
S.gh[0].setAttribute('y1',Y(u));S.gh[0].setAttribute('y2',Y(v));op(S.gh[0],vis);
var two=fin?s(t,31.7,32.2):0;S.gh[1].setAttribute('y1',Y(20));S.gh[1].setAttribute('y2',Y(35));op(S.gh[1],two);
S.gd[0].setAttribute('cy',Y(u));S.gd[1].setAttribute('cy',Y(v));op(S.gd[0],vis*(u>20.5?1:0));op(S.gd[1],vis);
S.bars.forEach(function(b,i){b.setAttribute('y2',Y(i?v:u));op(b,!sc2&&!fin?vis:0)});
var land=fin?vis:sc2?s(t,9.9,10.5)*vis:s(t,17.5,18.1)*vis;
S.w.setAttribute('d','M'+x0+','+Y(20)+'L'+x1+','+Y(30)+'V'+Y(v)+'z'+(two>0?'M'+x0+','+Y(20)+'L'+x1+','+Y(30)+'V'+Y(35)+'z':''));op(S.w,land);
S.rd.textContent='もしも '+Math.round(u)+' → '+Math.round(v)+'　'+(sc2?'＋15件のまま':'1.25倍のまま');op(S.rd,fin?0:vis);
S.gl.textContent='もしも '+Math.round(v);S.gl.setAttribute('y',Y(v)+(v>=30?3:7));op(S.gl,fin?vis*(1-s(t,31.5,31.8))*(Math.abs(v-30)<4?0:1):land);
op(S.r1,sc2?s(t,10.6,11.2)*vis:0);op(S.r2,!sc2&&!fin?s(t,18.2,18.8)*vis:0);
op(S.f,s(t,31.8,32.3));op(S.ft,s(t,32.2,32.7));
// 場面4
op(S.m,H.io(t,21.4,21.9,28.1,28.5));op(S.mn,1);var n=Math.max(0,Math.min(4.4,(t-22)/.75));
S.ml.forEach(function(r){var p=r[1],o=[],j=Math.min(4,Math.floor(n)),f=n-j;for(i=0;i<=j;i++)o.push(p[i]);if(j<4)o.push([p[j][0]+(p[j+1][0]-p[j][0])*f,p[j][1]+(p[j+1][1]-p[j][1])*f]);r[0].setAttribute('points',o.map(function(q){return q[0].toFixed(1)+','+q[1].toFixed(1)}).join(' '))});
S.tr.forEach(function(T,j){T.forEach(function(g,i){op(g,s(n,i-.01,i+.35))})});op(S.mk,s(t,25.8,26.3))}});
/* aria: 約34秒のアニメーション。投稿量の係数を使う割合を0%から100%へ動かすと、広告の係数の平均二乗誤差は両端で0.111、真ん中で0.076と谷になる。一方、データを見て入れるか外すかを選ぶと、真の値の近くの推定値が抜けて0.126に悪化する。 */
Teaser.start({day:199,bounds:[0,5.8,13.8,20.6,29,34],gate:5.4,
captions:[
'広告の効果の回帰で、投稿量を外すと<span class="B">偏り</span>、入れると<span class="A">ばらつく</span>。どちらを選んでも同じ？',
'投稿量の係数を使う<b>割合</b>を動かす。<span class="D">平均二乗誤差</span>は両端で同じ、<b>間で谷になる</b>。',
'<span class="A">ばらつき</span>は使う割合の2乗、<span class="B">偏り²</span>は残りの割合の2乗で乗る。半分なら <span style="white-space:nowrap">¼＋¼</span> で、<b>乗る分は半減</b>。',
'データを見て<span class="A">入れる</span>か<span class="B">外す</span>か選ぶと、真の値の近くがごっそり抜ける。この例では、誤差は<b>かえって増える</b>。',
'入れるか外すかの<b>間の割合</b>で使うのが、<b>リッジ回帰</b>。割合をうまく選べば、誤差は減る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,X=S.X=function(k){return 76+208*k},Y=S.Y=function(m){return 250-1500*m},C=S.C=.04,V=S.V=.64/9;
S.M=function(k){return C+V*(k*k+(1-k)*(1-k))};
function bar(p,x,w){return [['','fill:var(--line)'],['fa'],['fb']].map(function(c){var a={x:x-w/2,width:w};if(c[0]){a['class']=c[0];a['fill-opacity']=.55}else a.style=c[1];return el('rect',a,p)})}
S.set=function(b,k,z){var h=[C,V*k*k,V*(1-k)*(1-k)],y=0;b.forEach(function(r,i){r.setAttribute('y',Y((y+h[i])*z).toFixed(2));r.setAttribute('height',(1500*h[i]*z).toFixed(2));y+=h[i]})};
// 場面1
var q=S.q=el('g',{},svg);S.q0=bar(q,100,84);S.q1=bar(q,260,84);
el('line',{x1:20,x2:340,y1:250,y2:250,'class':'li','stroke-width':1.5},q);
tx(q,100,272,'SNS投稿量を外す','b');tx(q,260,272,'SNS投稿量を入れる','b');
S.qt=el('g',{},q);tx(S.qt,100,Y(C+V/2)+5,'偏り²','b');tx(S.qt,260,Y(C+V/2)+5,'ばらつき','b');tx(S.qt,100,Y(C/2)+5,'共通の分','s');tx(S.qt,260,Y(C/2)+5,'共通の分','s');
S.qn=el('g',{},q);el('line',{x1:20,x2:340,y1:Y(C+V),y2:Y(C+V),'class':'ld','stroke-width':2.5,'stroke-dasharray':'6 5'},S.qn);
tx(S.qn,100,Y(C+V)-10,'0.111','D h');tx(S.qn,260,Y(C+V)-10,'0.111','D h');tx(S.qn,180,34,'広告の係数の平均二乗誤差','s');
// 場面2・5：割合を動かす
var g=S.g=el('g',{},svg);S.b=bar(g,0,36);S.e0=bar(g,X(0),36);S.e1=bar(g,X(1),36);
el('line',{x1:44,x2:330,y1:250,y2:250,'class':'li','stroke-width':1.5},g);
S.cv=el('path',{'class':'ld',fill:'none','stroke-width':4,'stroke-linecap':'round'},g);S.pt=el('circle',{r:7,'class':'fd'},g);
S.num=tx(g,0,0,'','D h');S.pc=tx(g,0,268,'','b');S.ax=tx(g,180,291,'投稿量の係数を使う割合','s');
S.en=[tx(g,X(0),268,'0% 外す','b'),tx(g,X(1),268,'100% 入れる','b')];
S.fx=el('g',{},g);el('circle',{cx:X(0),cy:Y(C+V),r:6,'class':'fd'},S.fx);el('circle',{cx:X(1),cy:Y(C+V),r:6,'class':'fd'},S.fx);
S.cut=tx(g,180,Y(C+V/2)-40,'32%減','D b');
S.f=el('g',{},g);tx(S.f,X(0)-23,Y(C+V)+5,'0.111','D b','end');tx(S.f,X(1)+23,Y(C+V)+5,'0.111','D b','start');
el('line',{x1:44,x2:330,y1:Y(.126),y2:Y(.126),'class':'li','stroke-width':2,'stroke-dasharray':'5 5'},S.f);tx(S.f,187,Y(.126)-9,'データを見て選ぶ 0.126','b');
// 場面3：正方形
var r=S.r=el('g',{},svg),L=S.L=176;S.ox=92;S.oy=212;
el('rect',{x:92,y:36,width:L,height:L,fill:'none','class':'li','stroke-width':1.8,'stroke-dasharray':'5 5'},r);
S.s1=el('rect',{x:92,'class':'fa la','fill-opacity':.35,'stroke-width':2},r);S.s2=el('rect',{y:36,'class':'fb lb','fill-opacity':.35,'stroke-width':2},r);
S.t1=tx(r,0,0,'ばらつき','A b');S.t2=tx(r,0,0,'偏り²','B b');S.p1=tx(r,0,232,'','A b');S.p2=tx(r,276,0,'','B b','start');
S.gap=[tx(r,136,84,'減った分','b'),tx(r,224,172,'減った分','b')];S.eq=tx(r,180,272,'','h');tx(r,180,292,'外すだけ・入れるだけのときの面積を1とする','s');
// 場面4：推定値120回分（真の値＝1、標準誤差＝1 の正規分布の分位点）
var h=S.h=el('g',{},svg),W=S.W=function(w){return 24+56*(w+1.7)},R2=Math.SQRT2,bw=R2/5,cnt={},n=0,u=H.rng(5),ord=[];
S.band=el('rect',{x:W(-R2),y:62,width:W(R2)-W(-R2),height:180,'class':'fb','fill-opacity':.13},h);
el('line',{x1:10,x2:350,y1:242,y2:242,'class':'li','stroke-width':1.5},h);
S.tr=el('line',{x1:W(1),x2:W(1),y1:62,y2:242,'class':'li','stroke-width':2,'stroke-dasharray':'5 4'},h);
tx(h,W(1),260,'真の値','b');tx(h,W(0),260,'0','b');tx(h,180,290,'投稿量の係数の推定値（120回分、Cp で選ぶ）','s');
for(i=0;i<120;i++)ord.push(i);for(i=119;i>0;i--){var j=Math.floor(u()*(i+1)),z=ord[i];ord[i]=ord[j];ord[j]=z}
function Q(p){var a=-6,b=6;for(var i=0;i<45;i++){var m=(a+b)/2,x=Math.abs(m),k=1/(1+.2316419*x),c=Math.exp(-x*x/2)/2.5066282746*k*(.31938153+k*(-.356563782+k*(1.781477937+k*(-1.821255978+k*1.330274429))));if((m<0?c:1-c)<p)a=m;else b=m}return a}
S.d=ord.map(function(v,i){var w=1+Q((v+.5)/120),k=Math.floor(w/bw),y=cnt[k]=(cnt[k]||0)+1,o={x:W((k+.5)*bw),y:247-10*y,out:Math.abs(w)<R2,i:i};
if(o.out){o.x2=W(0)+10*(n%5-2);o.y2=237-10*Math.floor(n/5);n++}return o});
// 点は「長さ0の丸い線」としてまとめて描く（軽くするため）
S.dp=['li','la','lb'].map(function(c){return el('path',{'class':c,fill:'none','stroke-width':9.2,'stroke-linecap':'round'},h)});
S.ho=tx(h,W(0),80,'外す → 0にする','B b');S.hi=tx(h,350,150,'入れる → そのまま','A b','end');
S.hn=el('g',{},h);tx(S.hn,180,22,'広告の係数の平均二乗誤差','s');tx(S.hn,346,48,'0.126','D h','end');tx(S.hn,284,47,'選ぶと','D b','end');tx(S.hn,14,47,'どちらかに決めておくと 0.111','b','start');tx(S.hn,225,47,'→','b');
S.ht=tx(h,180,39,'何度も推定すると、真の値のまわりに散らばる','');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,k,i;
op(S.q,1-s(t,5.7,6.1));k=s(t,.3,1.6);S.set(S.q0,0,k);S.set(S.q1,1,s(t,1.1,2.4));op(S.qt,s(t,2.2,2.7));op(S.qn,s(t,2.9,3.4));
// 場面2・5
var fin=t>=25;op(S.g,H.io(t,6.1,6.6,13.4,13.8)+s(t,29.1,29.6));
k=fin?.5:s(t,7,10.4)-.5*s(t,11,12.3);var hi=fin?1:s(t,7,10.4);
S.set(S.b,k,1);S.b.forEach(function(r){r.setAttribute('x',X(k)-18)});S.set(S.e0,0,1);S.set(S.e1,1,1);
S.e0.forEach(function(r){op(r,fin||k>.17?1:0)});S.e1.forEach(function(r){op(r,fin||(hi>=1&&k<.83)?1:0)});
S.cv.setAttribute('d',H.curve(function(x){return Y(S.M((x-76)/208))},X(0),X(Math.max(hi,.001)),60));
S.pt.setAttribute('cx',X(k));S.pt.setAttribute('cy',Y(S.M(k)));
S.num.setAttribute('x',X(k));S.num.setAttribute('y',Y(S.M(k))-16);S.num.textContent=S.M(k).toFixed(3);
S.pc.setAttribute('x',X(k));S.pc.textContent=Math.round(100*k)+'%';op(S.pc,Math.min(s(k,.24,.3),1-s(k,.62,.7)));
op(S.fx,fin?1:0);op(S.cut,fin?s(t,29.6,30.1):s(t,12.3,12.7));op(S.f,fin?s(t,30.3,30.9):0);S.ax.textContent='投稿量の係数を使う割合'+(fin?'（この例では50%が最良）':'');
// 場面3
op(S.r,H.io(t,13.9,14.4,20.2,20.6));k=1-.999*s(t,14.8,16.8)+.499*s(t,17,18.3);var L=S.L,a=L*k,b=L-a;
S.s1.setAttribute('width',a);S.s1.setAttribute('height',a);S.s1.setAttribute('y',212-a);
S.s2.setAttribute('width',b);S.s2.setAttribute('height',b);S.s2.setAttribute('x',268-b);
S.t1.setAttribute('x',92+a/2);S.t1.setAttribute('y',217-a/2);op(S.t1,s(a,66,80));S.t2.setAttribute('x',268-b/2);S.t2.setAttribute('y',41+b/2);op(S.t2,s(b,50,64));
S.p1.setAttribute('x',92+a/2);S.p1.textContent='使う '+Math.round(100*k)+'%';op(S.p1,s(a,50,60));S.p2.setAttribute('y',41+b/2);S.p2.textContent='残り '+Math.round(100-100*k)+'%';op(S.p2,s(b,20,30));
S.gap.forEach(function(e){op(e,s(t,18.3,18.8))});
var kk=Math.round(100*k);S.eq.textContent=kk/100+'² ＋ '+(100-kk)/100+'² ＝ '+((kk*kk+(100-kk)*(100-kk))/1e4).toFixed(2);
// 場面4
op(S.h,H.io(t,20.7,21.2,28.6,29));var on=t>20.6&&t<29.1,pa=['',''],sp=s(t,23.5,24),mv=s(t,24.8,26.3);
if(on)S.d.forEach(function(o){var f=Math.max(0,Math.min(1,(t-21.2-o.i*.014)/.35)),x=o.x,y=62+(o.y-62)*f*f;if(o.out){x+=(o.x2-o.x)*mv;y+=(o.y2-o.y)*mv}
if(f>0)pa[o.out?1:0]+='M'+x.toFixed(1)+','+y.toFixed(1)+'h.01'});
if(on){S.dp[0].setAttribute('d',sp<1?pa[0]+pa[1]:'');S.dp[1].setAttribute('d',sp>0?pa[0]:'');S.dp[2].setAttribute('d',sp>0?pa[1]:'')}op(S.dp[0],1-sp);op(S.dp[1],sp);op(S.dp[2],sp);
op(S.band,sp);op(S.ho,sp);op(S.hi,sp);op(S.ht,1-s(t,24.4,24.8));op(S.hn,s(t,26.5,27.1))}});
