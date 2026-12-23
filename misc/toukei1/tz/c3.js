/* aria: 約33秒のアニメーション。1人が平均1.5人を呼ぶ招待を100回試すと、丸が大きく育つ回もあるのに、10世代までに42回が途絶える。途絶える確率は、曲線と対角線の間の階段を世代ごとに上り、0.417で止まる。10人から始めれば全部が途絶える確率は0.016%まで下がる。 */
Teaser.start({day:39,bounds:[0,5.2,15,22.6,29,33.5],gate:4.8,
captions:[
'1人が<span class="A">平均1.5人</span>を呼び、その人たちもまた平均1.5人を呼ぶ。<span class="D">連鎖が途絶える確率</span>は？',
'同じ招待を100回試す。<span class="A">丸の大きさ</span>が今の世代の人数。育つ回もあるのに、<span class="D">約4割は途絶える</span>。',
'<span class="D">途絶える</span>のは、呼んだ<b>全員</b>の連鎖が途絶えるとき。世代ごとに計算し直すと、0.417で止まる。',
'<span class="A">最初の人数</span>を増やすと、<span class="D">全部が途絶える確率</span>は0.417倍ずつ減る。試すなら10人以上から。',
'平均が1を超えても、<b>広がる保証はない</b>。1人から始めれば、<span class="D">4割は途絶える</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,g,j,Q;
var G=S.G=function(s){return Math.exp(1.5*(s-1))};S.q=[0];for(i=0;i<200;i++)S.q.push(G(S.q[i]));Q=S.Q=S.q[200];
// 場面1：平均の人数 1.5^g
var a=S.a=el('g',{},svg);tx(a,14,30,'世代ごとの平均人数','A b','start');
S.b=[0,1,2,3,4,5,6].map(function(g){var v=Math.pow(1.5,g),x=36+48*g,o={v:v};o.r=el('rect',{x:x-17,width:34,'class':'fa','fill-opacity':.6},a);o.t=tx(a,x,0,v.toFixed(g?1:0),'A b');tx(a,x,270,g?g+'':'最初','s');return o});
el('path',{d:'M10,252H350','class':'li','stroke-width':1.5},a);tx(a,350,290,'世代','s','end');
S.k=el('g',{},a);tx(S.k,14,78,'いつか途絶える確率は？','D b','start');
S.o=['ほぼ0%？','2割？','4割？'].map(function(s,i){return tx(a,22+[0,84,142][i],112,s,'b','start')});
// 場面2：100回の招待を10世代まで（1回の人数が60人に届いたら、その先は数えない）
var b=S.c=el('g',{},svg),R=H.rng(19281);function poi(){var L=Math.exp(-1.5),k=0,p=1;do{k++;p*=R()}while(p>L);return k-1}
S.p=[];S.dead=[0,0,0,0,0,0,0,0,0,0,0];
for(i=0;i<100;i++){var p=1,h=[1];for(g=1;g<=10;g++){if(p&&p<60){var m=0;for(j=0;j<p;j++)m+=poi();p=m}h.push(p);if(!p)S.dead[g]++}S.p.push({h:h,e:el('circle',{},b)})}
var n0=0,n1=S.dead[10];S.p.forEach(function(o,i){o.i=i;o.j=o.h[10]?n1++:n0++});
S.ge=tx(b,302,92,'','b');tx(b,302,142,'途絶えた','D b');S.dn=tx(b,302,170,'','D h');S.al=tx(b,302,212,'','A');
// 場面3：階段
var c=S.d=el('g',{},svg),X=S.X=function(s){return 48+200*s},Y=S.Y=function(s){return 232-200*s};
el('path',{d:'M48,26V232H254','class':'li',fill:'none','stroke-width':1.5},c);el('path',{d:'M48,232L248,32','class':'li','stroke-width':1.5,'stroke-dasharray':'5 4'},c);
tx(c,X(.66),Y(.76),'縦＝横','s','end');
S.cu=el('path',{'class':'la',fill:'none','stroke-width':3.5,d:H.curve(function(x){return Y(G((x-48)/200))},48,248)},c);
tx(c,X(.72),Y(.46),'曲線 G(s)','A b','start');
S.st=el('path',{'class':'ld',fill:'none','stroke-width':3.5,'stroke-linejoin':'round'},c);S.dt=el('circle',{r:6,'class':'fd'},c);
tx(c,42,237,'0','s','end');tx(c,42,37,'1','s','end');tx(c,248,250,'1','s');S.qt=el('g',{},c);el('line',{x1:X(Q),x2:X(Q),y1:Y(Q),y2:232,'class':'ld','stroke-width':2,'stroke-dasharray':'3 4'},S.qt);tx(S.qt,X(Q),251,'0.417','D b');
tx(c,148,274,'横：呼ばれた1人の連鎖が途絶える確率','s');tx(c,148,291,'縦：全体が途絶える確率','s');
S.sg=tx(c,304,112,'','b');S.sq=tx(c,304,166,'','D h');tx(c,304,138,'途絶える','D b');
// 場面4：最初の人数を増やす
var d=S.e=el('g',{},svg);S.w=[];for(i=1;i<=10;i++){var x=30+33*(i-1),v=Math.pow(Q,i),o={v:v,h:v*330};o.g=el('g',{},d);
el('circle',{cx:x,cy:248,r:5.5,'class':'fa'},o.g);el('path',{d:'M'+(x-9)+',270q0,-13 9,-13q9,0 9,13z','class':'fa'},o.g);o.r=el('rect',{x:x-12,width:24,'class':'fd','fill-opacity':.6},d);S.w.push(o)}
el('path',{d:'M10,232H350','class':'li','stroke-width':1.5},d);S.wn=tx(d,224,62,'','A b');tx(d,224,94,'全部が途絶える確率','D b');S.wp=tx(d,224,124,'','D h');
// 場面5：途絶える連鎖と広がる連鎖（親の番号の並び）
var f=S.f=el('g',{},svg);
function tree(par,y0,sp,k){var ys=[[y0]],out=[],L;par.forEach(function(P,g){L=P.length;ys.push(P.map(function(_,i){return y0+(i-(L-1)/2)*sp[g]}))});
par.forEach(function(P,g){if(!P.length)return;var e=el('g',{},f),s='',n='';P.forEach(function(q,i){var x=26+44*g,Y=ys[g+1][i];s+='M'+x+','+ys[g][q]+'L'+(x+44)+','+Y;n+='M'+(x+44)+','+Y+'h0'});
el('path',{d:s,style:'stroke:var(--sub)','stroke-width':1.5,fill:'none'},e);el('path',{d:n,'class':'l'+k,'stroke-width':11,'stroke-linecap':'round'},e);out.push(e)});
el('path',{d:'M26,'+y0+'h0','class':'l'+k,'stroke-width':13,'stroke-linecap':'round'},f);return out}
S.t1=tree([[0,0],[1],[]],62,[44,30,0],'d');S.t2=tree([[0,0],[0,0,1],[0,1,1,2,2],[0,1,1,2,3,3,4,4],[0,0,1,2,2,3,4,4,5,6,6,7]],196,[70,48,32,21,14.5],'a');
S.u=el('g',{},f);tx(S.u,190,58,'途絶える','D b','start');tx(S.u,190,84,'42%','D h','start');S.v=el('g',{},f);tx(S.v,304,192,'広がる','A b');tx(S.v,304,218,'58%','A h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i;
op(S.a,1-s(t,5.2,5.6));op(S.c,H.io(t,5.6,6.1,14.9,15.3));op(S.d,H.io(t,15.3,15.8,22.5,22.9));op(S.e,H.io(t,22.9,23.4,28.9,29.3));op(S.f,s(t,29.3,29.7));
S.b.forEach(function(o,g){var k=s(t,.2+.35*g,.8+.35*g),h=15*o.v*k;o.r.setAttribute('height',h.toFixed(1));o.r.setAttribute('y',(251-h).toFixed(1));o.t.setAttribute('y',(243-h).toFixed(1));op(o.t,k)});
op(S.k,s(t,2.8,3.3));S.o.forEach(function(e,i){op(e,s(t,3.3+.3*i,3.7+.3*i))});
// 100回の招待
var u=Math.max(0,Math.min(10,(t-6.7)/.6)),g=Math.min(9,Math.floor(u)),f=s(u-g,.1,.9),z=s(t,12.9,13.9),R=function(p){return p?Math.min(10,.6+2.6*Math.sqrt(p)):0};
S.p.forEach(function(o){var a=o.h[g],b=o.h[g+1],r,d=0;if(!a){r=6.5;d=1}else if(!b){d=f>.5?1:0;r=d?6.5*(2*f-1):R(a)*(1-2*f)}else r=R(a)+(R(b)-R(a))*f;
o.e.setAttribute('r',Math.max(0,r).toFixed(2));o.e.setAttribute('class',d?'fd':'fa');o.e.setAttribute('fill-opacity',d?1:.6);
o.e.setAttribute('cx',(25+22*(o.i%10+(o.j%10-o.i%10)*z)).toFixed(1));var y0=Math.floor(o.i/10),y1=Math.floor(o.j/10);o.e.setAttribute('cy',(50+22*(y0+(y1-y0)*z)).toFixed(1))});
var gn=g+(f>.5?1:0);S.ge.textContent=gn+'世代目';S.dn.textContent=S.dead[gn]+'回';S.al.textContent='続いている '+(100-S.dead[gn])+'回';
// 階段：n 世代目の段は T[n]〜T[n+1]
var T=[16.4,17.6,18.6,19.3,19.8,20.2,20.5,20.7,20.85,21,21.1],X=S.X,Y=S.Y,q=S.q,d='M'+X(0)+','+Y(0),px=0,py=0,n=0;
for(i=0;i<10;i++){var w=Math.max(0,Math.min(1,(t-T[i])/(T[i+1]-T[i])));if(w<=0)break;var up=Math.min(1,w*2),ri=Math.max(0,w*2-1);px=q[i]+(q[i+1]-q[i])*ri;py=q[i]+(q[i+1]-q[i])*up;d+='V'+Y(py).toFixed(1)+'H'+X(px).toFixed(1);if(up>=1)n=i+1}
S.st.setAttribute('d',d);S.dt.setAttribute('cx',X(px));S.dt.setAttribute('cy',Y(py));S.sg.textContent=n>9?'いつかは':n+'世代目までに';S.sq.textContent=n>9?(100*S.Q).toFixed(0)+'%':(100*q[n]).toFixed(0)+'%';op(S.qt,s(t,21,21.5));
// 最初の人数
var N=1;S.w.forEach(function(o,i){var a=23.4+(i?.7+.32*(i-1):0),k=s(t,a,a+.3);op(o.g,k);if(t>=a+.15)N=i+1;o.r.setAttribute('height',Math.max(0,o.h*k).toFixed(2));o.r.setAttribute('y',(231-o.h*k).toFixed(2))});
var v=100*S.w[N-1].v;S.wn.textContent='最初に '+N+'人';S.wp.textContent=(v>=10?v.toFixed(0):v>=1?v.toFixed(1):v>=.1?v.toFixed(2):v.toFixed(3))+'%';
// 2つの連鎖
S.t1.forEach(function(e,i){op(e,s(t,29.7+.35*i,30.1+.35*i))});S.t2.forEach(function(e,i){op(e,s(t,29.7+.35*i,30.1+.35*i))});op(S.u,s(t,30.9,31.4));op(S.v,s(t,31.5,32))}});
/* aria: 約33秒のアニメーション。0時から24時の直線を丸めて円にすると、23時と1時の平均の点が12時から0時へ移る。点が散らばるほど平均の点は中心へ寄り、中心からの長さは0.96から0になる。巻く速さを上げながら重心の位置を記録した曲線が特性関数になる。 */
Teaser.start({day:40,bounds:[0,5.2,14.6,21.6,29,33.5],gate:4.8,
captions:[
'アプリの利用は、半分が<span class="A">1時</span>、半分が<span class="A">23時</span>。通知を送るべき<span class="D">平均の時刻</span>は？',
'時刻の線を<b>丸めて円にする</b>と、<span class="A">1時</span>と<span class="A">23時</span>は隣どうし。<span class="D">平均の点</span>は12時から0時へ移る。',
'<span class="A">利用時刻</span>が散るほど、<span class="D">平均の点（重心）</span>は中心へ寄る。矢印の<b>長さが、時刻の集中度</b>。',
'標準正規の<span class="A">データ</span>を円に巻き、速さ t を上げる。<span class="D">重心の位置</span>の記録が<b>特性関数</b>。',
'円に巻いて、<span class="D">重心</span>を取る。<b>向き</b>が平均の時刻、<b>長さ</b>が集まり具合。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 場面1・2：24時間の線 → 円
var g=S.g=el('g',{},svg);S.ln=el('path',{'class':'li',fill:'none','stroke-width':3},g);S.tk=[0,6,12,18,24].map(function(h){return {h:h,l:el('line',{'class':'li','stroke-width':2},g),t:tx(g,0,0,h+'時','s')}});
S.ch=el('line',{'class':'ld','stroke-width':2,'stroke-dasharray':'4 4'},g);S.ct=el('circle',{r:3.5,style:'fill:var(--sub)'},g);S.ar=H.arrow(g,'d');
S.u=[1,23].map(function(h){return {h:h,c:el('circle',{r:9,'class':'fa'},g),t:tx(g,0,0,h+'時','A b')}});S.m=el('circle',{r:8,'class':'fd'},g);
S.q=el('g',{},g);tx(S.q,180,40,'1日の利用時刻','b');tx(S.q,180,212,'平均の時刻は？','D h');tx(S.q,180,250,'（1＋23）÷2 で 12時？','b');tx(S.q,180,276,'それとも真夜中？','b');
S.ml=tx(g,0,0,'','D h');S.sc=tx(g,180,290,'','s');
// 場面3：24人の利用時刻
var c=S.c=el('g',{},svg);el('circle',{cx:134,cy:150,r:84,'class':'li',fill:'none','stroke-width':2},c);
[[0,134,46],[6,240,155],[12,134,258],[18,28,155]].forEach(function(a){tx(c,a[1],a[2],a[0]+'時','s')});
S.p=[];for(i=0;i<24;i++)S.p.push(el('circle',{r:6,'class':'fa','fill-opacity':.7},c));S.ar3=H.arrow(c,'d');S.m3=el('circle',{r:8,'class':'fd'},c);el('circle',{cx:134,cy:150,r:3.5,style:'fill:var(--sub)'},c);
tx(c,302,120,'重心の長さ','D b');S.l3=tx(c,302,150,'','D h');S.w3=tx(c,302,190,'','b');
// 場面4：巻く速さ t。標準正規の101個の点（分位点）
var d=S.d=el('g',{},svg);S.z=[];for(i=0;i<61;i++){var p=(i+.5)/61,a=-6,b=6;for(var k=0;k<40;k++){var v=(a+b)/2,u=1/(1+.3275911*Math.abs(v)/Math.SQRT2),e=.5*u*(.254829592+u*(-.284496736+u*(1.421413741+u*(-1.453152027+u*1.061405429))))*Math.exp(-v*v/2);if((v<0?e:1-e)<p)a=v;else b=v}S.z.push(a)}
el('circle',{cx:88,cy:140,r:74,'class':'li',fill:'none','stroke-width':2},d);S.pp=el('path',{'class':'la','stroke-width':9,'stroke-linecap':'round','stroke-opacity':.45,fill:'none'},d);
S.X=function(t){return 200+48*t};el('path',{d:'M200,54V140H354','class':'li',fill:'none','stroke-width':1.5},d);
S.pj=el('line',{'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 4'},d);S.cv=el('path',{'class':'ld',fill:'none','stroke-width':3.5},d);S.dt=el('circle',{r:6,'class':'fd'},d);
S.ar4=H.arrow(d,'d');el('circle',{cx:88,cy:140,r:3.5,style:'fill:var(--sub)'},d);
[0,1,2,3].forEach(function(t){tx(d,S.X(t),157,t,'s')});tx(d,346,176,'巻く速さ t','s','end');tx(d,194,61,'1','s','end');
S.t4=tx(d,88,256,'','b');S.l4=tx(d,270,216,'','D h');S.f4=tx(d,270,248,'特性関数 φ(t)','D b');S.g4=el('g',{},d);H.el('tspan',{'baseline-shift':'super','font-size':'70%'},tx(S.g4,270,274,'＝ e','D b'),'−t²/2');
// 場面5
S.e=el('g',{},g);tx(S.e,180,276,'向き 0時　長さ '+Math.cos(Math.PI/12).toFixed(2),'D h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,P=Math.PI;
var fin=t>28.8,k=fin?1:s(t,6.4,10.4),ro=fin?1:s(t,11.6,12.9);op(S.g,fin?s(t,29.2,29.7):1-s(t,14.5,14.9));
// 曲がり具合 k（0 が直線、1 が円）。長さも少しずつ伸ばす。ro は0時を上に向ける回転
var L=300+240*s(k,.4,1),th=2*P*k,Rr=k>1e-4?L/th:1e6,R0=540/2/P,cy=150,top=112+(cy-R0-112)*k;
function pt(h,off){var a=(h/24-.5)*th,x,y,nx=Math.sin(a),ny=-Math.cos(a);if(k<1e-4){x=(h/24-.5)*L;y=0}else{x=Rr*Math.sin(a);y=Rr*(1-Math.cos(a))}
x+=180+nx*off;y+=top+ny*off;var c=Math.cos(P*ro),q=Math.sin(P*ro),dx=x-180,dy=y-cy;return ro?[180+dx*c-dy*q,cy+dx*q+dy*c]:[x,y]}
var d='';for(i=0;i<=72;i++){var p=pt(i/3,0);d+=(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)}S.ln.setAttribute('d',d);
S.tk.forEach(function(o){var a=pt(o.h,-5),b=pt(o.h,5),c=pt(o.h,-20);o.l.setAttribute('x1',a[0]);o.l.setAttribute('y1',a[1]);o.l.setAttribute('x2',b[0]);o.l.setAttribute('y2',b[1]);o.t.setAttribute('x',c[0]);o.t.setAttribute('y',c[1]+5);
op(o.t,o.h==24?1-s(k,.5,.7):o.h==0?s(1-k,.3,.5):o.h==12?1-s(k,.05,.2)+s(k,.8,1):1)});
var A=pt(1,0),B=pt(23,0),M=[(A[0]+B[0])/2,(A[1]+B[1])/2],on=s(t,5.3,5.9);
S.u.forEach(function(o){var a=pt(o.h,0),b=pt(o.h,24+4*k);o.c.setAttribute('cx',a[0]);o.c.setAttribute('cy',a[1]);o.t.setAttribute('x',b[0]);o.t.setAttribute('y',b[1]+5);var w=fin?1:s(t,o.h==1?.6:1.2,o.h==1?1:1.6);op(o.c,w);op(o.t,w)});
S.ch.setAttribute('x1',A[0]);S.ch.setAttribute('y1',A[1]);S.ch.setAttribute('x2',B[0]);S.ch.setAttribute('y2',B[1]);op(S.ch,fin?0:on*(1-s(k,.85,1)));
S.m.setAttribute('cx',M[0]);S.m.setAttribute('cy',M[1]);op(S.m,fin?1:on);op(S.q,fin?0:s(t,2.2,2.8)*(1-s(t,5.2,5.6)));
var C=k>.98?s(t,10.6,11.1):0;if(fin)C=s(t,29.9,30.4);S.ct.setAttribute('cx',180);S.ct.setAttribute('cy',cy);op(S.ct,C);S.ar.set(180,cy,M[0],M[1]);op(S.ar.g,C);
var up=1-2*ro;S.ml.setAttribute('x',180);S.ml.setAttribute('y',k<.9?M[1]+(k<.9?56:0):cy+(ro>.5?34:-20));S.ml.textContent=k<.02?'平均 12時':k>.98?'平均 0時':'平均';op(S.ml,fin?0:on*(k>.98?C*(1-s(ro,0,.15)+s(ro,.85,1)):1-s(k,.02,.12)));
S.sc.textContent='0時を上にして見る';op(S.sc,fin?0:s(t,11.4,11.8));op(S.e,s(t,30.5,31));
// 場面3：±1時のかたまり → 一様
op(S.c,H.io(t,14.9,15.4,21.5,21.9));var w=s(t,16.4,20),sx=0,sy=0;
S.p.forEach(function(e,i){var h0=(i<12?-1:1)+((i%12)-5.5)*.06,h=h0+((i-11.5)-h0)*w,a=h/24*2*P;sx+=Math.sin(a)/24;sy+=Math.cos(a)/24;e.setAttribute('cx',(134+84*Math.sin(a)).toFixed(1));e.setAttribute('cy',(150-84*Math.cos(a)).toFixed(1))});
var l=Math.hypot(sx,sy);S.ar3.set(134,150,134+84*sx,150-84*sy);op(S.ar3.g,s(l,.1,.25));S.m3.setAttribute('cx',134+84*sx);S.m3.setAttribute('cy',150-84*sy);S.l3.textContent=l.toFixed(2);S.w3.textContent=w<.02?'真夜中に集中':w>.98?'1日中 均等':'散らばる';
// 場面4：角度 tz の重心
op(S.d,H.io(t,21.9,22.4,28.9,29.3));var T=3*s(t,23,27.2),X=S.X,f=function(v){return 140-74*Math.exp(-v*v/2)},r='';
S.z.forEach(function(z){var a=T*z;r+='M'+(88+74*Math.sin(a)).toFixed(1)+','+(140-74*Math.cos(a)).toFixed(1)+'h0'});S.pp.setAttribute('d',r);
var y=f(T),q='M200,66';for(i=1;i<=60;i++)q+='L'+X(T*i/60).toFixed(1)+','+f(T*i/60).toFixed(1);S.cv.setAttribute('d',q);S.ar4.set(88,140,88,y);
S.pj.setAttribute('x1',88);S.pj.setAttribute('x2',X(T));S.pj.setAttribute('y1',y);S.pj.setAttribute('y2',y);S.dt.setAttribute('cx',X(T));S.dt.setAttribute('cy',y);
S.t4.textContent='巻く速さ t ＝ '+T.toFixed(1);S.l4.textContent='長さ '+Math.exp(-T*T/2).toFixed(2);op(S.g4,s(t,27.2,27.7))}});
/* aria: 約34秒のアニメーション。40個の指標を平均していくと、ふつうの指標の点は0へ縮むのに、比の点は1万日平均しても散らばったままで、半分ほどが±1の外にある。比は点の向きを示す線の傾きなので、真上に近い日に桁違いの値になる。日ごとの比の平均は跳び続け、合計どうしの比は本当の値2に近づく。 */
Teaser.start({day:41,bounds:[0,5.4,14.6,21.8,29.4,34],gate:5,
captions:[
'毎日の「増分売上÷増分コスト」。効果がなく、どちらも0を中心に同じ幅で揺れる。<span class="D">比</span>の1万日平均は？',
'40個の指標を同時に平均する。<span class="A">ふつうの指標</span>は0へ縮むのに、<span class="D">比</span>は1万日でも<b>縮まない</b>。',
'（コスト, 売上）の点は、<b>どの向きにも均等</b>に出る。真上に近い日は分母がほぼ0で、<span class="D">比</span>は桁違い。',
'効果が本当にあっても、<span class="D">日ごとの比の平均</span>は1日で跳ぶ。<span class="B">合計どうしの比</span>は本当の値2に近づく。',
'分母が0をまたぐ<span class="D">比の平均</span>は、何日分集めても<b>落ち着かない</b>。要約は<span class="B" style="white-space:nowrap">合計どうしの比</span>で。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,R,P=Math.PI,nr=function(){return Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*P*R())};
// 場面1：12日分
var q=S.q=el('g',{},svg);R=H.rng(4862);S.b=[];
[[62,'増分売上',''],[122,'増分コスト',''],[196,'比','D b']].forEach(function(r){tx(q,10,r[0]+5,r[1],r[2],'start');el('path',{d:'M88,'+r[0]+'H350','class':'li','stroke-width':1.2},q)});
for(i=0;i<12;i++){var a=nr(),b=nr();[[a,62,13],[b,122,13],[a/b,196,7]].forEach(function(r,k){S.b.push({v:r[0]*r[2],y:r[1],i:i,e:el('rect',k<2?{x:92+21.5*i,width:14,style:'fill:var(--sub)','fill-opacity':.55}:{x:92+21.5*i,width:14,'class':'fd'},q)})})}
S.k=el('g',{},q);tx(S.k,180,258,'1万日平均の誤差は、1日分の？','b');S.o=['100分の1？','10分の1？','縮まない？'].map(function(s,i){return tx(q,66+114*i,286,s,'D b')});
// 場面2：40個ずつの指標を n 日平均。m 日分の和は、正規なら √m 倍、コーシーなら m 倍の1つの乱数と同じ分布
var c=S.c=el('g',{},svg);R=H.rng(4084);S.s=[];var A=[],B=[],n0=0;for(i=0;i<40;i++){A.push(0);B.push(0)}
for(j=0;j<=48;j++){var n=Math.round(Math.pow(10,j/12)),d=n-n0,o=[[],[]];for(i=0;i<40;i++){var g=nr(),u=Math.tan(P*(R()-.5));A[i]+=1.4826*Math.sqrt(d)*g;B[i]+=d*u;o[0].push(A[i]/n);o[1].push(B[i]/n)}n0=n;S.s.push(o)}
S.n=tx(c,180,28,'','h');
S.w=[[104,'ふつうの指標（正規分布）','A','la'],[212,'比','D','ld']].map(function(r,k){el('rect',{x:146,width:68,y:r[0]-34,height:68,style:'fill:var(--line)','fill-opacity':.6},c);el('path',{d:'M180,'+(r[0]-34)+'v68','class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},c);
tx(c,10,r[0]-42,r[1],r[2]+' b','start');return{y:r[0],p:el('path',{'class':r[3],'stroke-width':7.5,'stroke-linecap':'round','stroke-opacity':.75,fill:'none'},c),t:tx(c,350,r[0]-42,'','b','end')}});
[-4,-1,0,1,4].forEach(function(v){tx(c,180+34*v,264,(v<0?'−':'')+Math.abs(v),'s')});tx(c,180,287,'n日平均の値（両端の点は枠の外）','s');
// 場面3：線の傾き
var e=S.e=el('g',{},svg);S.U=46;S.O=[50,250];
el('path',{d:'M50,24V250H200','class':'li',fill:'none','stroke-width':1.5},e);el('path',{d:'M96,24V250',style:'stroke:var(--sub)','stroke-opacity':.4,'stroke-width':5},e);
tx(e,14,18,'増分売上','s','start');tx(e,200,270,'増分コスト','s','end');tx(e,108,40,'線が当たる高さ＝比','D b','start');
S.f=[];for(i=0;i<9;i++){var t=i*10*P/180,h=46*Math.tan(t),L=Math.max(112,46/Math.cos(t));if(h>222)L=222/Math.sin(t);S.f.push([el('path',{d:'M50,250l'+(L*Math.cos(t)).toFixed(1)+','+(-L*Math.sin(t)).toFixed(1),'class':'li','stroke-width':1.2,'stroke-opacity':.6},e),el('circle',{cx:96,cy:250-h,r:5,'class':'fd','fill-opacity':h>222?0:.6},e)])}
S.r=el('line',{x1:50,y1:250,'class':'ld','stroke-width':3.5,'stroke-linecap':'round'},e);S.h=el('circle',{cx:96,r:7,'class':'fd'},e);S.dy=el('circle',{r:6,'class':'fa'},e);S.dl=tx(e,0,0,'その日の点','A','start');
tx(e,290,132,'向き','b');S.th=tx(e,290,158,'','h');tx(e,290,202,'比','D b');S.tn=tx(e,290,230,'','D h');
// 場面4：200日分の累積
var f=S.d=el('g',{},svg);R=H.rng(350);S.A=[];S.B=[];var sy=0,sx=0,sr=0,X=S.X=function(i){return 34+1.55*i},Y=S.Y=function(v){return 186-30*v};
for(i=1;i<=200;i++){var x=1+nr(),y=2+nr();sy+=y;sx+=x;sr+=y/x;S.A.push(sr/i);S.B.push(sy/sx)}
el('path',{d:'M34,62V246H350','class':'li',fill:'none','stroke-width':1.5},f);[-1,0,1,2,3,4].forEach(function(v){tx(f,28,Y(v)+4.5,(v<0?'−':'')+Math.abs(v),'s','end')});
el('path',{d:'M34,'+Y(2)+'H350','class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},f);
S.pa=el('path',{'class':'ld',fill:'none','stroke-width':3,'stroke-linejoin':'round'},f);S.pb=el('path',{'class':'lb',fill:'none','stroke-width':3,'stroke-linejoin':'round'},f);
tx(f,10,24,'日ごとの比の平均','D b','start');S.va=tx(f,136,25,'','D h','start');tx(f,10,48,'合計どうしの比','B b','start');S.vb=tx(f,136,49,'','B h','start');S.dd=tx(f,350,264,'','s','end');
tx(f,180,288,'1日のコストは平均1、売上は平均2、標準偏差はどちらも1','s');
// 場面5：n 日平均の分布（高さは揃えて描く）
var u=S.u=el('g',{},svg);S.un=tx(u,180,28,'','h');
S.v=[[142,'ふつうの指標','A','fa la'],[246,'比','D','fd ld']].map(function(r){var p=el('path',{'class':r[3],'fill-opacity':.25,'stroke-width':2.5},u);el('path',{d:'M10,'+r[0]+'H350','class':'li','stroke-width':1.5},u);tx(u,10,r[0]-62,r[1],r[2]+' b','start');return{y:r[0],p:p,t:tx(u,350,r[0]-58,'',r[2]+' h','end')}});
[-4,-2,0,2,4].forEach(function(v){tx(u,180+34*v,263,(v<0?'−':'')+Math.abs(v),'s')});tx(u,180,287,'効果がないとき。± の数字は、半分が収まる幅','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,P=Math.PI;
op(S.q,1-s(t,5.4,5.8));op(S.c,H.io(t,5.8,6.3,14.5,14.9));op(S.e,H.io(t,14.9,15.4,21.7,22.1));op(S.d,H.io(t,22.1,22.6,29.3,29.7));op(S.u,s(t,29.7,30.2));
S.b.forEach(function(o){var k=s(t,.3+.2*o.i,.7+.2*o.i),h=o.v*k;o.e.setAttribute('height',Math.abs(h).toFixed(1));o.e.setAttribute('y',(h>0?o.y-h:o.y).toFixed(1))});op(S.k,s(t,3.1,3.6));S.o.forEach(function(e,i){op(e,s(t,3.6+.35*i,4+.35*i))});
function days(n){var q=Math.pow(10,Math.max(0,Math.floor(Math.log(n)/Math.LN10+1e-9)-1));n=Math.round(n/q)*q;return n>=10000?'1万日平均':n>1?n+'日平均':'1日分'}
// 場面2
var z=48*s(t,7,13.4),j=Math.min(47,Math.floor(z)),f=z-j;S.n.textContent=days(Math.round(Math.pow(10,z/12)));
S.w.forEach(function(o,k){var d='',c=0;for(i=0;i<40;i++){var v=S.s[j][k][i]*(1-f)+S.s[j+1][k][i]*f;if(Math.abs(v)<1)c++;d+='M'+(180+34*Math.max(-4.9,Math.min(4.9,v))).toFixed(1)+','+(o.y-28+(i*17%40)*56/39).toFixed(1)+'h0'}o.p.setAttribute('d',d);o.t.textContent='±1の内側 '+c+'/40'});
// 場面3
var a=80*s(t,15.8,19.2)+9*s(t,19.3,20.4),r=a*P/180,h=S.U*Math.tan(r),L=Math.max(112,S.U/Math.cos(r)),hit=h<222;if(!hit)L=222/Math.sin(r);
S.r.setAttribute('x2',50+L*Math.cos(r));S.r.setAttribute('y2',250-L*Math.sin(r));S.h.setAttribute('cy',250-Math.min(h,222));op(S.h,hit?1:0);
S.dy.setAttribute('cx',50+100*Math.cos(r));S.dy.setAttribute('cy',250-100*Math.sin(r));S.dl.setAttribute('x',62+100*Math.cos(r));S.dl.setAttribute('y',250-100*Math.sin(r)+(a<20?-10:-2));op(S.dl,1-s(a,35,50));
S.f.forEach(function(o,i){var k=s(a,10*i-.5,10*i+2);op(o[0],k);op(o[1],k)});S.th.textContent=a.toFixed(0)+'°';var v=Math.tan(r);S.tn.textContent=v<10?v.toFixed(1):v.toFixed(0);
// 場面4
var N=Math.max(1,Math.round(200*s(t,22.9,27.8))),da='',db='',C=function(v){return S.Y(Math.max(-1.9,Math.min(4.1,v))).toFixed(1)};for(i=0;i<N;i++){da+=(i?'L':'M')+S.X(i+1).toFixed(1)+','+C(S.A[i]);db+=(i?'L':'M')+S.X(i+1).toFixed(1)+','+C(S.B[i])}
S.pa.setAttribute('d',da);S.pb.setAttribute('d',db);function g(x){return (x<=-.05?'−':'')+Math.abs(x).toFixed(1)}S.va.textContent=g(S.A[N-1]);S.vb.textContent=g(S.B[N-1]);S.dd.textContent=N+'日目まで';
// 場面5
var m=Math.pow(10,4*s(t,30.4,32.8)),w=1/Math.sqrt(m);S.un.textContent=days(Math.round(m));
S.v.forEach(function(o,k){var d='M10,'+o.y,q=k?1:w;for(i=-85;i<=85;i++){var x=5*Math.pow(Math.abs(i)/85,3)*(i<0?-1:1),y=k?1/(1+x*x):Math.exp(-Math.pow(x/(1.4826*w),2)/2);d+='L'+(180+34*x).toFixed(2)+','+(o.y-66*y).toFixed(1)}o.p.setAttribute('d',d+'V'+o.y+'z');o.t.textContent='±'+(q>.095?q.toFixed(1):q.toFixed(2))})}});
/* aria: 約34秒のアニメーション。幅が事故の確率、高さが損失の長方形は、リリースを重ねると細く高くなるが、面積つまり期待損失は1百万円のまま変わらない。確率は0に向かい、損失の2乗の平均は増え続ける。当たる人の割合が減っても、1人を追うと当たりは毎巡やってくる。 */
Teaser.start({day:42,bounds:[0,5.4,14.4,21.6,29.6,34],gate:5,
captions:[
'n回目のリリースで大事故が起きる<span class="A">確率</span>は 1/n。でも損失は n百万円。<span class="D">期待損失</span>は0に近づく？',
'横が<span class="A">確率</span>、縦が損失、<span class="D">面積が期待損失</span>。細くなった分だけ高くなり、面積は減らない。',
'<span class="A">確率</span>は0へ、<span class="D">平均</span>は1のまま、<span class="B">2乗の平均</span>は増える。「0に近づく」は1種類ではない。',
'不具合が当番のように回ると、<span class="A">当たる人の割合</span>は0へ向かう。でも<b>1人</b>を追うと、当たりは終わらない。',
'<span class="A">起きる確率</span>が0に近づいても、<span class="D">期待値</span>は0に近づくとは限らない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
// 場面1：確率は減り、損失は増える
var q=S.q=el('g',{},svg);S.p=[];S.l=[];S.ns=[1,2,4,8,16];
tx(q,20,28,'大事故の確率 1/n','A b','start');tx(q,20,124,'起きたときの損失 n百万円','b','start');
S.ns.forEach(function(n,i){var x=52+64*i;
S.p.push(el('rect',{x:x-17,width:34,'class':'fa'},q));S.l.push(el('rect',{x:x-17,width:34,style:'fill:var(--sub)'},q));tx(q,x,226,n+'回目','s')});
[92,208].forEach(function(y){el('line',{x1:20,x2:340,y1:y,y2:y,'class':'li','stroke-width':1.5},q)});
S.ask=el('g',{},q);tx(S.ask,180,258,'掛け合わせた期待損失は？','D b');tx(S.ask,180,284,'0へ減る？　変わらない？　増える？','');
// 場面2・5：面積1の長方形。幅 1/n、高さ n
var g=S.g=el('g',{},svg);S.X0=34;S.B=258;S.W=300;S.K=11;
S.R=[1,2,3,5,10,20];
S.nest=S.R.map(function(n){return el('rect',{x:S.X0,y:S.B-S.K*n,width:S.W/n,height:S.K*n,'class':'fd ld','fill-opacity':.13,'stroke-width':1.5},g)});
S.r=el('rect',{x:S.X0,'class':'fd ld','fill-opacity':.45,'stroke-width':2},g);
el('line',{x1:S.X0,x2:S.X0+S.W,y1:S.B,y2:S.B,'class':'li','stroke-width':1.2},g);
S.pl=el('line',{x1:S.X0,y1:S.B+4,y2:S.B+4,'class':'la','stroke-width':6},g);S.hl=el('line',{x1:S.X0-6,x2:S.X0-6,y1:S.B,style:'stroke:var(--sub)','stroke-width':5},g);
S.pt=tx(g,S.X0,284,'','A b','start');S.lt=tx(g,120,98,'','','start');
S.nt=tx(g,120,70,'','b','start');
S.at=el('g',{},g);tx(S.at,120,140,'期待損失（面積）','D b','start');tx(S.at,120,168,'1百万円','D h','start');
S.e=el('g',{},g);tx(S.e,142,86,'面積はどれも','D b','start');tx(S.e,142,116,'期待損失 1百万円','D h','start');tx(S.e,142,150,'幅（確率）だけが0へ向かう','A b','start');
// 場面3：両対数の扇
var f=S.f=el('g',{},svg),FX=S.FX=function(n){return 34+190*Math.log(n)/Math.log(100)};S.FY=function(v){return 146-52*Math.log(v)/Math.LN10};
el('path',{d:'M34,30V262H232','class':'li',fill:'none','stroke-width':1.5},f);
[1,10,100].forEach(function(n){tx(f,FX(n),277,n+'回目','s')});tx(f,350,294,'縦横とも対数目盛','s','end');
S.ln=[['a','A','事故の確率'],['d','D','期待損失'],['b','B','2乗の平均']].map(function(c,k){var o={};
o.l=el('line',{x1:FX(1),y1:146,'class':'l'+c[0],'stroke-width':4,'stroke-linecap':'round'},f);o.c=el('circle',{r:6.5,'class':'f'+c[0]},f);
o.n=tx(f,250,0,c[2],c[1]+' b','start');o.v=tx(f,250,0,'',c[1]+' h','start');return o});
// 場面4：巡回する当たり
var c=S.c=el('g',{},svg);S.U=.59;S.cell=[];S.T=[];
for(k=0;k<5;k++){var m=Math.pow(2,k),y=36+36*k;tx(c,50,y+16,(k+1)+'巡目','s','end');
for(i=0;i<m;i++)S.cell.push([el('rect',{x:58+288*i/m+.6,y:y,width:288/m-1.2,height:22,'class':'fa'},c),Math.floor(S.U*m)===i,m])}
S.ul=el('line',{x1:58+288*S.U,x2:58+288*S.U,y1:27,y2:216,style:'stroke:var(--ink)','stroke-width':2.5},c);tx(c,58+288*S.U,232,'この人','b');
S.cp=tx(c,20,262,'','A b','start');S.ch=tx(c,180,290,'','h');
tx(c,346,262,'横幅＝全員','s','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)};
op(S.q,1-s(t,5.4,5.8));
S.ns.forEach(function(n,i){var a=s(t,.3+.25*i,.9+.25*i),b=s(t,1.9+.25*i,2.5+.25*i),p=48*a/n,l=4.6*n*b;S.p[i].setAttribute('y',V(92-p));S.p[i].setAttribute('height',V(p));S.l[i].setAttribute('y',V(208-l));S.l[i].setAttribute('height',V(l))});
op(S.ask,s(t,3.7,4.2));
// 長方形：n を1段ずつ進める
var on5=s(t,29.9,30.4),fin=t>29;op(S.g,H.io(t,5.8,6.3,14.2,14.6)+on5);
var n=1,N=1,i;for(i=1;i<6;i++){var a=6.9+1.15*(i-1),z=s(t,a,a+.75);n+=(S.R[i]-S.R[i-1])*z;if(z>.5)N=S.R[i]}
S.r.setAttribute('width',V(S.W/n));S.r.setAttribute('height',V(S.K*n));S.r.setAttribute('y',V(S.B-S.K*n));
S.pl.setAttribute('x2',V(S.X0+S.W/n));S.hl.setAttribute('y2',V(S.B-S.K*n));
S.pt.textContent='確率 '+(100/N).toFixed(0)+'%';S.nt.textContent=N+'回目のリリース';S.lt.textContent='起きたら '+N+'百万円の損失';
var o2=fin?0:1;op(S.nt,o2);op(S.lt,o2);op(S.at,o2);op(S.pt,o2);op(S.e,s(t,31.4,32));
S.nest.forEach(function(e,i){op(e,fin?s(t,30.2+.2*i,30.5+.2*i):0)});op(S.r,fin?0:1);op(S.pl,o2);op(S.hl,o2);
// 扇
op(S.f,H.io(t,14.6,15.1,21.4,21.8));var m=Math.pow(100,s(t,15.6,19.4)),M=Math.round(m),v=[1/m,1,m],w=[(100/m).toFixed(m<10?0:1).replace('.0','')+'%','1','' + M];
S.ln.forEach(function(o,k){var y=S.FY(v[k]),x=S.FX(m),e=[250,146,42][k];o.l.setAttribute('x2',V(x));o.l.setAttribute('y2',V(y));o.c.setAttribute('cx',V(x));o.c.setAttribute('cy',V(y));
o.n.setAttribute('y',e-8);o.v.setAttribute('y',e+16);o.v.textContent=w[k]});
// 巡回
op(S.c,H.io(t,21.8,22.3,29.4,29.8));var r=Math.max(0,Math.min(4.999,(t-22.5)/1.15)),k=Math.floor(r),j=Math.pow(2,k)-1+Math.floor((r-k)*Math.pow(2,k)),h=0,done=t>28.25;
S.cell.forEach(function(c,i){var p=i<=j&&t>22.4;if(p&&c[1])h++;op(c[0],!p?.07:c[1]?1:i===j&&!done?.6:.22)});
S.cp.textContent='当たる確率 1/'+Math.pow(2,k);S.ch.textContent='この人の当たり '+h+'回目'}});
/* aria: 約33秒のアニメーション。20人が3000円の積み木を1個ずつ持っている。積み木を集めて3万円の塔を作ると、2人分、つまり10%で使い切る。3万円以上が15%いるには、残り全員が0円でも平均4500円が必要で、平均3000円のレポートは成り立たない。 */
Teaser.start({day:43,bounds:[0,5.4,14.6,21.6,28.6,33],gate:5,
captions:[
'平均購入額は<span class="A">3000円</span>、<span class="D">3万円以上</span>の購入が15%。元データを見ずに、正しいか判断できる？',
'<span class="A">平均3000円</span>の積み木を集めて<span class="D">3万円の塔</span>を作る。<b>2人分、10%で使い切る。</b>',
'逆に、<span class="D">15%の塔</span>を全員にならす。残りが0円でも<span class="A">平均</span>は<b>4500円</b>。レポートは間違い。',
'0以上の量なら、平均だけで「<span class="D">いくら以上</span>が何%」の<span class="A">上限</span>が決まる。超えたら間違いと分かる。',
'総量が決まっていれば、<span class="D">高額な人</span>の数には限りがある。<b>割合の上限は、平均÷その金額。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 場面1：届いたレポート
var q=S.q=el('g',{},svg);
el('rect',{x:62,y:22,width:236,height:176,rx:8,style:'fill:var(--card);stroke:var(--line)','stroke-width':2},q);
tx(q,80,48,'購入レポート','b','start');
S.f=[['平均購入額','3000円','A',84],['3万円以上の購入','15%','D',120]].map(function(r){var g=el('g',{},q);tx(g,80,r[3],r[0],'','start');tx(g,282,r[3]+2,r[1],r[2]+' h','end');return g});
S.u=el('g',{},q);[['分布の形',152],['件数',180]].forEach(function(r){tx(S.u,80,r[1],r[0],'s','start');el('rect',{x:212,y:r[1]-13,width:70,height:16,rx:3,style:'fill:var(--line)'},S.u);tx(S.u,247,r[1],'不明','s')});
S.ask=el('g',{},q);tx(S.ask,180,236,'このレポートは？','b');tx(S.ask,180,266,'正しい？　間違い？　判断できない？','');
// 場面2・5：20人と積み木20個（1個＝3000円）
var g=S.g=el('g',{},svg);S.X=function(p){return 20+16*p};S.B=236;S.H=17;
el('line',{x1:16,x2:344,y1:S.B+1,y2:S.B+1,'class':'li','stroke-width':1.5},g);
for(i=0;i<20;i++)el('circle',{cx:S.X(i)+8,cy:S.B+9,r:3.5,style:'fill:var(--sub)'},g);
S.gh=el('rect',{x:S.X(17)+1,y:S.B-10*S.H,width:14,height:10*S.H-1,rx:2,'class':'ld',fill:'none','stroke-width':2,'stroke-dasharray':'5 4'},g);
// 塔は右端の人から。自分の積み木は動かさず、左の人から順に9個ずつもらう
S.bk=[];var from=0;for(i=0;i<20;i++)S.bk.push({p:i,q:i,h:0,k:-1});
[19,18].forEach(function(w,j){S.bk[w].k=-.5+9*j;for(var h=1;h<10;h++){var b=S.bk[from++];b.q=w;b.h=h;b.k=9*j+h-1}});
S.bk.forEach(function(b){b.e=el('rect',{width:14,height:S.H-2,rx:2,'class':'fa'},g)});
S.t3=tx(g,S.X(19)+16,S.B-10*S.H-10,'3万円','D b','end');
S.al=tx(g,20,S.B-S.H-12,'全員 3000円ずつ（1個＝3000円）','A b','start');
S.n=tx(g,20,96,'','D h','start');S.zr=tx(g,20,S.B-14,'この18人は0円でも','','start');
S.no=el('g',{},g);tx(S.no,20,140,'3人目の分は','b','start');tx(S.no,20,160,'もう残っていない','b','start');
tx(g,180,270,'●＝1人（全部で20人）','s');
S.e=el('g',{},g);tx(S.e,20,96,'3万円以上の割合','b','start');tx(S.e,20,128,'≤ 3000÷30000','','start');tx(S.e,20,158,'＝ 10%','D h','start');
// 場面3：塔をならすと平均になる
var c=S.c=el('g',{},svg);S.Y=function(v){return 226-v*170/30000};
el('line',{x1:20,x2:340,y1:226,y2:226,'class':'li','stroke-width':1.5},c);
S.gt=el('rect',{class:'ld',fill:'none','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
S.tw=el('rect',{'class':'fd','fill-opacity':.75},c);S.lv=el('rect',{x:20,width:320,'class':'fa','fill-opacity':.6},c);
S.m=el('line',{x1:20,x2:340,y1:S.Y(3000),y2:S.Y(3000),style:'stroke:var(--ink)','stroke-width':2,'stroke-dasharray':'6 4'},c);
S.ml=tx(c,20,S.Y(3000)-24,'レポートの平均 3000円','b','start');
S.tl=tx(c,340,46,'','D b','end');S.zl=tx(c,20,246,'残りは全員0円','s','start');
S.av=tx(c,180,276,'','A h');
// 場面4：平均3000円のときに、ありうる割合の範囲
var m=S.d=el('g',{},svg),PX=S.PX=function(a){return 50+a*296/60000},PY=S.PY=function(p){return 238-p*380};
var cv=H.curve(function(x){return PY(3000/((x-50)*60000/296))},PX(6000),PX(60000),90);
el('path',{d:'M50,'+PY(.5)+cv.replace('M','L')+'V238H50z','class':'fa','fill-opacity':.18},m);
el('path',{d:'M50,'+PY(.5)+'V238H346','class':'li',fill:'none','stroke-width':1.5},m);el('path',{d:cv,'class':'la',fill:'none','stroke-width':3.5},m);
[[.1,'10%'],[.3,'30%'],[.5,'50%']].forEach(function(r){tx(m,44,PY(r[0])+4,r[1],'s','end')});
[[10000,'1万円'],[30000,'3万円'],[50000,'5万円']].forEach(function(r){tx(m,PX(r[0]),256,r[1],'s')});
tx(m,198,278,'横：いくら以上か　縦：その人の割合','s');
S.dv=el('line',{'class':'ld','stroke-width':2,'stroke-dasharray':'4 4',y2:238},m);S.dd=el('circle',{r:7,'class':'fa'},m);
S.dt=tx(m,346,58,'','D b','end');S.du=tx(m,346,86,'','A h','end');
S.bad=el('g',{},m);el('path',{d:'M-6,-6L6,6M-6,6L6,-6',transform:'translate('+PX(30000)+','+PY(.15)+')','class':'ld','stroke-width':4,'stroke-linecap':'round'},S.bad);tx(S.bad,PX(30000)+14,PY(.15)-3,'レポートの15%','D b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)};
op(S.q,1-s(t,5.4,5.8));S.f.forEach(function(e,i){op(e,s(t,.4+.9*i,.9+.9*i))});op(S.u,s(t,2.2,2.7));op(S.ask,s(t,3.4,3.9));
// 積み木を1個ずつ塔へ
var fin=t>28.7,on5=s(t,28.9,29.4);op(S.g,H.io(t,5.8,6.3,14.4,14.8)+on5);
var k=fin?40:(t-7.4)/.27,top=[0,0];
S.bk.forEach(function(b){var f=b.k<0?(b.k<0&&b.p>17?1:0):Math.max(0,Math.min(1,(k-b.k)/2.2)),z=f*f*(3-2*f),x=S.X(b.p)+(S.X(b.q)-S.X(b.p))*z,y=S.B-S.H*(b.h*z+1)-(b.h?34*Math.sin(Math.PI*z):0);
b.e.setAttribute('x',V(x+1));b.e.setAttribute('y',V(y+1));if(b.h&&f>=1)top[19-b.q]++;b.e.setAttribute('class',b.q>17&&(b.h?f>.5:k>b.k+1.5)?'fd':'fa')});
var c=(top[0]>8?1:0)+(top[1]>8?1:0);S.n.textContent='塔は '+c+'人 ＝ '+5*c+'%';
op(S.al,1-s(t,7,7.4));var o=(fin?0:s(t,7.4,7.8));op(S.n,o);op(S.zr,fin?1:s(t,12.9,13.3));S.zr.textContent=fin?'この18人は全員0円':'この18人は0円でも';op(S.t3,fin?1:s(t,9.6,10));
op(S.gh,fin?1:s(t,12.9,13.3));op(S.no,fin?0:s(t,12.9,13.3));op(S.e,s(t,29.6,30.2));
// ならす：割合 p を動かし、面積を保ったまま広げる
op(S.c,H.io(t,14.8,15.3,21.4,21.8));var z=s(t,16.4,17.8),p=.1+.05*s(t,18.4,19.7),w=320*p,A=30000*p;
S.gt.setAttribute('x',V(340-w));S.gt.setAttribute('width',V(w));S.gt.setAttribute('y',V(S.Y(30000)));S.gt.setAttribute('height',170);
var hh=30000*(1-z);S.tw.setAttribute('x',V(340-w));S.tw.setAttribute('width',V(w));S.tw.setAttribute('y',V(S.Y(hh+A*z)));S.tw.setAttribute('height',V((hh)*170/30000));
S.lv.setAttribute('y',V(S.Y(A*z)));S.lv.setAttribute('height',V(A*z*170/30000));
S.tl.textContent='3万円が'+Math.round(p*100)+'%';op(S.zl,1-s(t,16.4,16.9));S.av.textContent='ならすと平均 '+Math.round(A/100)*100+'円 '+(p>.1017?'＞ 3000円':'ぴったり');op(S.av,s(t,17.5,18));
// 上限の曲線
op(S.d,H.io(t,21.8,22.3,28.4,28.8));var a=6000+54000*s(t,22.8,24.6)-30000*s(t,25,26.1),b=3000/a,x=S.PX(a);
S.dv.setAttribute('x1',V(x));S.dv.setAttribute('x2',V(x));S.dv.setAttribute('y1',V(S.PY(b)));S.dd.setAttribute('cx',V(x));S.dd.setAttribute('cy',V(S.PY(b)));
S.dt.textContent=(a<9950?Math.round(a/1000)+'000円':(a/10000).toFixed(1).replace('.0','')+'万円')+'以上は';S.du.textContent='最大 '+(100*b).toFixed(0)+'%';op(S.bad,s(t,26.3,26.8))}});
/* aria: 約34秒のアニメーション。障害確率が1/nのAチームと1/n²のBチームを、1001日目から1万日目まで20通り試すと、Aは18通りで障害が起き、Bは1度も起きない。確率を積み上げるとAは伸び続け、Bは1.64で頭打ちになる。合計が有限なら、障害はいつか止まる。 */
Teaser.start({day:44,bounds:[0,5.4,14.4,21.8,29,34],gate:5,
captions:[
'n日目の障害確率は、<span class="D">Aチーム 1/n</span>、<span class="A">Bチーム 1/n²</span>。1001〜1万日目に1度でも起きる確率は、どちらもほぼ0？',
'同じ9000日間を20通り試す。色つきの行が、障害の起きた回。<span class="D" style="white-space:nowrap">Aは90%</span>、<span class="A">Bは0.09%</span>。',
'差は確率の<b>合計</b>。<span class="D">1/n</span> は10倍先まで見るたびに同じだけ増え、<span class="A">1/n²</span> は天井で止まる。',
'毎日の検定も、独立なら同じ。<span class="D">毎回5%</span>の誤報は終わらない。<span class="A">合計5%の予算</span>を分けて使えば、いつか止まる。',
'分かれ目は確率の<b>合計</b>。<span class="A">有限</span>なら、いつか最後の1回が来る。<span class="D">無限</span>なら、独立な障害は終わらない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,n,w;
// 場面1：0へ向かう2つの確率
var q=S.q=el('g',{},svg);S.QX=function(d){return 50+26*(d-1)};S.QY=function(p){return 182-140*p};
el('path',{d:'M50,34V182H346','class':'li',fill:'none','stroke-width':1.5},q);
[[1,'100%'],[.5,'50%'],[0,'0%']].forEach(function(r){tx(q,44,S.QY(r[0])+4,r[1],'s','end')});
[1,4,8,12].forEach(function(d){tx(q,S.QX(d),202,d+'日目','s')});
S.qa=el('path',{'class':'ld',fill:'none','stroke-width':4},q);S.qb=el('path',{'class':'la',fill:'none','stroke-width':4},q);
S.ql=el('g',{},q);tx(S.ql,346,80,'Aチーム 1/n','D b','end');tx(S.ql,346,104,'Bチーム 1/n²','A b','end');tx(S.ql,346,48,'どちらも0へ向かう','b','end');
S.ask=el('g',{},q);tx(S.ask,180,242,'1001日目〜1万日目に、1度でも起きる確率は','b');tx(S.ask,180,274,'どちらもほぼ0？　片方だけ高い？','');
// 場面2：9000日間を20通り
var g=S.g=el('g',{},svg),r=H.rng(7);S.X=function(d){return 14+216*Math.log(d/1000)/Math.LN10};S.w=[];
for(w=0;w<20;w++){var ev=[],m=1000;while((m=Math.ceil(m/(1-r())))<=10000)ev.push(m);S.w.push(ev)}
S.row=[[],[]];S.mk=[];S.v=[];
[['Aチーム（1/n）','D','d',28],['Bチーム（1/n²）','A','a',156]].forEach(function(c,k){
tx(g,14,c[3],c[0],c[1]+' b','start');for(w=0;w<20;w++)S.row[k].push(el('rect',{x:14,y:c[3]+9+4.8*w,width:216,height:3.6,style:'fill:var(--line)'},g));
S.mk.push(el('path',{'class':'l'+c[2],'stroke-width':4,fill:'none'},g));
tx(g,244,c[3]+30,'1度でも起きる確率','s','start');S.v.push([tx(g,244,c[3]+56,'',c[1]+' h','start'),tx(g,244,c[3]+80,'','','start')])});
S.cur=el('path',{style:'stroke:var(--ink)','stroke-width':1.5},g);
tx(g,14,282,'1001日目','s','start');tx(g,230,282,'1万日目','s','end');tx(g,244,282,'1行＝1回の試行','s','start');
// 場面3：確率を積み上げる
var c=S.c=el('g',{},svg);S.K=14;S.B=246;S.Ha=function(n){return n<2?.5+.5*n:Math.log(n)+.5772157+.5/n-1/12/n/n};S.Hb=function(n){return n<2?.75+.25*n:1.644934-1/n+.5/n/n-1/6/n/n/n};
S.sg=[];for(i=0;i<6;i++){var lo=i?S.Ha(Math.pow(10,i)):0,hi=S.Ha(Math.pow(10,i+1));S.sg.push([lo,hi,el('rect',{x:40,width:76,'class':'fd','fill-opacity':i%2?.45:.75},c),
tx(c,126,S.B-S.K*(lo+hi)/2+5,(i?'〜':'1〜')+['10日','100日','1000日','1万日','10万日','100万日'][i]+'　'+(i?'＋':'')+(hi-lo).toFixed(1),i?'':'','start')])}
S.bb=el('rect',{x:258,width:76,'class':'fa','fill-opacity':.75},c);
S.cl=el('g',{},c);el('line',{x1:246,x2:346,y1:S.B-S.K*1.645,y2:S.B-S.K*1.645,'class':'la','stroke-width':2.5,'stroke-dasharray':'6 4'},S.cl);tx(S.cl,296,S.B-S.K*1.645-10,'天井 1.64','A b');
el('line',{x1:24,x2:346,y1:S.B,y2:S.B,'class':'li','stroke-width':1.5},c);
S.sa=tx(c,78,274,'','D h');S.sb=tx(c,296,274,'','A h');tx(c,187,274,'確率の合計','b');tx(c,187,292,'＝起きる回数の期待値','s');
S.dy=tx(c,346,30,'','b','end');
// 場面4：毎回5%と、合計5%の予算
var d=S.d=el('g',{},svg);tx(d,20,30,'毎日5%で検定する','D b','start');S.fx=[];S.bg=[];
for(i=0;i<10;i++)S.fx.push(el('rect',{x:20,y:40+12*i,width:190,height:10,'class':'fd','fill-opacity':.7},d));
S.ds=tx(d,226,92,'','b','start');S.f1=tx(d,226,122,'','D h','start');
tx(d,20,200,'合計5%を、残りの半分ずつ使う','A b','start');
el('rect',{x:20,y:212,width:190,height:24,'class':'la',fill:'none','stroke-width':2},d);
for(i=0;i<10;i++)S.bg.push(el('rect',{x:20+190*(1-Math.pow(.5,i)),y:213,width:Math.max(.5,190*Math.pow(.5,i+1)-1),height:22,'class':'fa','fill-opacity':.7},d));
S.f2=tx(d,226,232,'','A h','start');tx(d,20,264,'数字は、その日までの誤報確率の合計','s','start');
// 場面5：起き続ける／止まる
var e=S.e=el('g',{},svg);r=H.rng(186408);S.EX=function(n){return 24+320*Math.log(n)/Math.log(1e6)};var A=[1],m1=1,Bv=[1];
while((m1=Math.ceil(m1/(1-r())))<=1e6)A.push(m1);for(n=2;n<2000;n++)if(r()<1/n/n)Bv.push(n);
var EY=function(v){return 156-8.4*v};
S.ea=[A,Bv];S.et=el('path',{'class':'ld','stroke-width':4,fill:'none'},e);S.eb=el('path',{'class':'la','stroke-width':4,fill:'none'},e);
S.cp=['ld','la'].map(function(k){return el('path',{'class':k,fill:'none','stroke-width':4,'stroke-linecap':'round'},e)});S.EY=EY;
el('line',{x1:24,x2:344,y1:156,y2:156,'class':'li','stroke-width':1.5},e);tx(e,24,30,'確率の合計','b','start');S.gl=el('g',{},e);tx(S.gl,192,72,'増え続ける','D b','end');tx(S.gl,344,130,'1.64 で止まる','A b','end');
[206,256].forEach(function(y){el('line',{x1:24,x2:344,y1:y,y2:y,'class':'li','stroke-width':1.2},e)});
tx(e,24,178,'Aの障害：起き続ける','D b','start');tx(e,24,228,'Bの障害：最後の1回のあとは無事','A b','start');
[[1,'1日'],[100,'100日'],[1e4,'1万日'],[1e6,'100万日']].forEach(function(z){tx(e,S.EX(z[0]),276,z[1],'s',z[0]<2?'start':z[0]>1e5?'end':'middle')});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},i;
op(S.q,1-s(t,5.4,5.8));var d=1+11.3*s(t,.4,2.8)+.0001;
S.qa.setAttribute('d',H.curve(function(x){return S.QY(1/((x-50)/26+1))},50,S.QX(d),60));S.qb.setAttribute('d',H.curve(function(x){return S.QY(Math.pow((x-50)/26+1,-2))},50,S.QX(d),60));
op(S.ql,s(t,1.6,2.1));op(S.ask,s(t,3,3.5));
// 20通り
op(S.g,H.io(t,5.8,6.3,14.2,14.6));var N=1000*Math.pow(10,s(t,7,12.4)),h=0,p='';
S.w.forEach(function(ev,w){var on=0;ev.forEach(function(m){if(m<=N){on=1;p+='M'+V(S.X(m)-2)+','+V(38.8+4.8*w)+'h4'}});h+=on;S.row[0][w].setAttribute('style',on?'fill:var(--warm);fill-opacity:.35':'fill:var(--line)')});
S.mk[0].setAttribute('d',p||'M0,0');S.mk[1].setAttribute('d','M0,0');
S.cur.setAttribute('d','M'+V(S.X(N))+',36V134m0,30V264');op(S.cur,1-s(t,12.5,13));
S.v[0][0].textContent=(100*(1-1000/N)).toFixed(0)+'%';S.v[0][1].textContent='20回中 '+h+'回';
S.v[1][0].textContent=(100*(1-1000/1001*(N+1)/N)).toFixed(2).replace('-','')+'%';S.v[1][1].textContent='20回中 0回';
// 積み上げ
op(S.c,H.io(t,14.6,15.1,21.6,22));N=Math.pow(10,6*s(t,15.4,19.8));var a=S.Ha(N),b=S.Hb(N);
S.sg.forEach(function(o){var u=Math.max(o[0],Math.min(o[1],a));o[2].setAttribute('y',V(S.B-S.K*u));o[2].setAttribute('height',V(S.K*(u-o[0])));op(o[3],s(u,o[0]+(o[1]-o[0])*.7,o[1]))});
S.bb.setAttribute('y',V(S.B-S.K*b));S.bb.setAttribute('height',V(S.K*b));S.sa.textContent=a.toFixed(1)+'回';S.sb.textContent=b.toFixed(2)+'回';op(S.cl,s(t,17,17.5));
var L=Math.round(N);S.dy.textContent=(L>=1e4?Math.round(L/1e4)+'万':L>=1000?Math.round(L/100)*100:L)+'日目まで';
// 予算
op(S.d,H.io(t,22,22.5,28.8,29.2));var k=Math.max(0,Math.min(10,(t-22.8)/.42)),K=Math.floor(k+.001);
S.fx.forEach(function(e,i){op(e,s(k,i+.1,i+.9))});S.bg.forEach(function(e,i){op(e,s(k,i+.1,i+.9))});
S.ds.textContent=K+'日目まで';S.f1.textContent=5*K+'%';S.f2.textContent=K>9?'4.995%':(5*(1-Math.pow(.5,K))).toFixed(K<2?1:2)+'%';
// まとめ
op(S.e,s(t,29.2,29.7));op(S.gl,s(t,32,32.5));N=Math.pow(10,6*s(t,29.8,32.6))+.001;
[S.Ha,S.Hb].forEach(function(f,j){var q='',m=60;for(i=0;i<=m;i++){var n=Math.pow(N,i/m);q+=(i?'L':'M')+V(S.EX(n))+','+V(S.EY(f(n)))}S.cp[j].setAttribute('d',q);
q='';S.ea[j].forEach(function(n){if(n<=N)q+='M'+V(S.EX(n))+','+(206+50*j)+'v-18'});(j?S.eb:S.et).setAttribute('d',q)})}});
/* aria: 約34秒のアニメーション。累計CVRのグラフを100の世界で100万人まで追うと、±0.3ポイントの帯から一度でも出た世界は1万人時点の3から6に増えるだけで止まる。人数とともに縮む帯で見ると、同じ100本のうち49本が一度は外に出る。 */
Teaser.start({day:45,bounds:[0,5.4,14.6,21.8,29.6,34],gate:5,
captions:[
'1万人の時点で<span class="A">2%±0.3ptの帯</span>の外にいる確率は約3%。この先ずっと見続けて、<span class="D">一度でも外に出る</span>確率は？',
'100の世界で追い続ける。<span class="D">一度でも外に出た</span>のは3から6になっただけ。残りは<span class="A">帯の中</span>のまま。',
'人数が増えると山は細くなり、<span class="D">外にいる確率</span>は急減。合計が有限だから、はみ出しはいつか終わる。',
'「有意か」を見る<span class="B">帯</span>は人数とともに縮む。差がなくても、同じ100本のうち<span class="D">49本</span>が一度は「有意」になる。',
'<span class="A">幅を決めた帯</span>なら、いつか<span class="D">最後のはみ出し</span>が来て、あとは二度と出ない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,w,r,ga=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185*r())};
var Y=S.Y=function(d){return 112-172*d},cl=el('clipPath',{id:'tz45a'},el('defs',{},svg)),c2=el('clipPath',{id:'tz45b'},svg.firstChild);
S.c1=el('rect',{x:46,y:30,height:164},cl);S.c2=el('rect',{x:46,y:30,height:164},c2);
function frame(g){el('path',{d:'M46,30V194H350','class':'li',fill:'none','stroke-width':1.5},g);[[.3,'2.3%'],[0,'2%'],[-.3,'1.7%']].forEach(function(a){tx(g,41,Y(a[0])+4,a[1],'s','end')})}
// 場面1・5：1つの世界。1000人から100万人まで（誤差は正規分布で近似）
var q=S.q=el('g',{},svg),QX=S.QX=function(n){return 46+304*Math.log(n/1e3)/Math.log(1e3)};
S.qb=el('rect',{x:46,y:Y(.3),width:304,height:Y(-.3)-Y(.3),'class':'fa','fill-opacity':.18},q);
frame(q);[[1e3,'1000人',46,'start'],[1e4,'1万人',QX(1e4)],[1e5,'10万人',QX(1e5)],[1e6,'100万人',350,'end']].forEach(function(a){tx(q,a[2],212,a[1],'s',a[3])});
el('line',{x1:46,x2:350,y1:Y(0),y2:Y(0),'class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},q);
r=H.rng(911);var W=0,m=0,d='',o='',L=0,ld=0;for(i=0;i<=240;i++){var n=1e3*Math.pow(1e3,i/240);W+=ga()*Math.sqrt(n-m);m=n;var v=14*W/n;d+=(i?'L':'M')+QX(n).toFixed(1)+','+Y(v).toFixed(1);if(Math.abs(v)>.3){L=n;ld=v}}
var pg=el('g',{'clip-path':'url(#tz45a)'},q);el('path',{d:d,style:'stroke:var(--ink)',fill:'none','stroke-width':2,'stroke-linejoin':'round'},pg);S.L=L;
S.ft=el('g',{},q);tx(S.ft,QX(1e5),Y(0)-16,'？','D h');
S.ask=el('g',{},q);tx(S.ask,180,246,'この先、一度でも帯の外に出る確率は？','b');tx(S.ask,180,276,'3%のまま？　少し増える？　いつか必ず？','');
S.last=el('g',{},q);el('circle',{cx:QX(L),cy:Y(ld),r:7,'class':'ld',fill:'none','stroke-width':3.5},S.last);
el('line',{x1:QX(L),x2:QX(L),y1:Y(ld)+9*(ld<0?-1:1),y2:194,'class':'ld','stroke-width':1.8,'stroke-dasharray':'4 4'},S.last);
tx(S.last,QX(L)+14,ld>0?46:188,'最後のはみ出し','D b','start');
S.fin=el('g',{},q);S.fa=H.arrow(S.fin,'a');S.fa.set(QX(L),236,350,236);tx(S.fin,(QX(L)+350)/2,264,'ずっと帯の中','A h');
// 場面2・4：100の世界。1万人から100万人まで
var g=S.g=el('g',{},svg),M=160;S.X=function(n){return 46+304*Math.log(n/1e4)/Math.log(100)};
S.b1=el('rect',{x:46,y:Y(.3),width:304,height:Y(-.3)-Y(.3),'class':'fa','fill-opacity':.2},g);
var up=[],dn=[];for(i=0;i<=60;i++){var n2=1e4*Math.pow(100,i/60),h=1.96*14/Math.sqrt(n2);up.push(S.X(n2).toFixed(1)+','+Y(h).toFixed(1));dn.unshift(S.X(n2).toFixed(1)+','+Y(-h).toFixed(1))}
frame(g);[[1e4,'1万人',46,'start'],[1e5,'10万人',198],[1e6,'100万人',350,'end']].forEach(function(a){tx(g,a[2],212,a[1],'s',a[3])});
pg=el('g',{'clip-path':'url(#tz45b)'},g);r=H.rng(16783);S.p=[];var all='',D;S.al=el('path',{'class':'li',fill:'none','stroke-opacity':.3},pg);S.o1=el('g',{},pg);
for(w=0;w<100;w++){W=0;m=0;d='';var a=1e9,b=1e9,ya=0,yb=0;for(i=0;i<=M;i++){n=1e4*Math.pow(100,i/M);W+=ga()*Math.sqrt(n-m);m=n;v=14*W/n;d+=(i?'L':'M')+S.X(n).toFixed(1)+','+Y(v).toFixed(1);if(Math.abs(v)>.3&&a>n){a=n;ya=v}if(Math.abs(W/Math.sqrt(n))>1.96&&b>n){b=n;yb=v}}
all+=d;D=a<1e9?el('path',{d:d,'class':'ld','stroke-width':1.8,fill:'none'},S.o1):null;S.p.push([D,a,b,ya,yb])}S.al.setAttribute('d',all);
S.b2=el('path',{d:'M'+up.join('L')+'L'+dn.join('L')+'z','class':'fb lb','fill-opacity':.22,'stroke-width':2.5},g);
S.p.forEach(function(p){p[5]=[0,1].map(function(j){return p[1+j]<1e9?el('circle',{cx:S.X(p[1+j]).toFixed(1),cy:Y(p[3+j]).toFixed(1),r:j?3.8:5,'class':'fd'},g):null})});
S.cu=el('line',{y1:30,y2:194,style:'stroke:var(--ink)','stroke-width':1.5},g);
S.sq=[];for(i=0;i<100;i++)S.sq.push(el('rect',{x:46+6.1*(i%50),y:228+9*Math.floor(i/50),width:4.7,height:7},g));
S.ct=tx(g,46,280,'','','start');S.cn=tx(g,350,282,'','D h','end');
// 場面3：帯は動かず、山だけが細くなる
var e=S.e=el('g',{},svg);S.Z=function(x){return 180+330*x};
el('rect',{x:S.Z(-.3),y:44,width:198,height:182,'class':'fa','fill-opacity':.18},e);tx(e,180,34,'帯 2%±0.3pt','A b');
S.bell=el('path',{'class':'li',style:'fill:var(--sub);fill-opacity:.3','stroke-width':2},e);S.tl=el('path',{'class':'fd ld','stroke-width':2},e);
el('line',{x1:14,x2:346,y1:226,y2:226,'class':'li','stroke-width':1.5},e);
[[-.3,'1.7%'],[0,'2%'],[.3,'2.3%']].forEach(function(a){tx(e,S.Z(a[0]),244,a[1],'s')});
S.en=tx(e,14,64,'','b','start');tx(e,14,280,'この時点で外にいる確率','D b','start');S.ep=tx(e,346,282,'','D h','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},i,n;
var fin=t>29.5,on5=s(t,29.9,30.4);op(S.q,1-s(t,5.4,5.8)+on5);
n=fin?1e4*Math.pow(100,s(t,30.3,32)):1e3*Math.pow(10,s(t,.4,2.6));S.c1.setAttribute('width',V(S.QX(n)-46+(fin&&t>32?3:0)));
op(S.ft,fin?0:s(t,2.8,3.2));op(S.ask,fin?0:s(t,3.3,3.8));op(S.last,fin?s(t,32,32.5):0);op(S.fin,fin?s(t,32.4,32.9):0);
// 100の世界
var k=t>21.7,o=H.io(t,5.8,6.3,14.4,14.8)+H.io(t,22,22.5,29.4,29.8);op(S.g,o);
if(o>0){n=1e4*Math.pow(100,k?s(t,23.4,27.8):s(t,7,12.6));var x=S.X(n),c=0;S.c2.setAttribute('width',V(x-46+1.5));S.cu.setAttribute('x1',V(x));S.cu.setAttribute('x2',V(x));op(S.cu,k?1-s(t,27.8,28.2):1-s(t,12.6,13));
S.p.forEach(function(p){var u=p[k?2:1]<=n*1.0001;if(u)c++;if(p[0])op(p[0],u?1:0);if(p[5][0])op(p[5][0],u&&!k?1:0);if(p[5][1])op(p[5][1],u&&k?1:0)});op(S.o1,k?0:1);
S.sq.forEach(function(e,i){e.setAttribute('style',i<c?'fill:var(--warm)':'fill:var(--line)')});
op(S.b1,k?1-s(t,22.5,23.1):1);op(S.b2,k?s(t,22.5,23.1):0);S.cn.textContent=c+' / 100';
S.ct.textContent=(n<9.95e4?(n/1e4).toFixed(1).replace('.0',''):Math.round(n/1e4))+'万人までに外に出た世界'}
// 細くなる山
op(S.e,H.io(t,14.8,15.3,21.6,22));n=1e4*Math.pow(4,s(t,16.4,19.6));var sd=14/Math.sqrt(n),ht=84*.14/sd,f=function(x){var z=(x-180)/330/sd;return 226-ht*Math.exp(-z*z/2)},a=S.Z(-.3),b=S.Z(.3);
S.bell.setAttribute('d',H.curve(f,a,b,90)+'V226H'+a+'z');S.tl.setAttribute('d','M14,226'+H.curve(f,14,a,30).replace('M','L')+'V226zM'+b+',226'+H.curve(f,b,346,30).replace('M','L')+'V226z');
var z=.3/sd,q=0;for(i=0;i<200;i++)q+=Math.exp(-Math.pow(z+(i+.5)*.03,2)/2)*.03;q*=200/Math.sqrt(2*Math.PI);
S.en.textContent=(n/1e4).toFixed(1).replace('.0','')+'万人';S.ep.textContent=(q>=1?q.toFixed(1):q>=.1?q.toFixed(2):q.toFixed(3))+'%'}});
/* aria: 約30秒のアニメーション。真のCVRが2%のとき、人数を1000人から100万人に増やすと観測CVRの分布関数は垂直な階段に近づくが、2%以下になる確率だけは約50%のまま動かない。基準を真の値ちょうどに置いた判定は、何人集めてもコイン投げになる。 */
Teaser.start({day:46,bounds:[0,5.2,14.2,20.6,28,32.5],gate:4.8,
captions:[
'人数を増やすと、<span class="A">観測CVR</span>は真の値2%に張り付く。では<span class="D">「2%以下」になる確率</span>は、何に近づく？',
'<span class="A">曲線</span>は「その値以下になる確率」。人数を増やすと、<span class="B">2.1%以下</span>はほぼ100%、<span class="D">2%以下</span>は<b>約50%のまま</b>。',
'幅は縮んでも、<b>拡大すればほぼ同じ山</b>。<span class="D">2%以下</span>と2%超に、約半分ずつ。',
'「目標以上なら合格」の判定。目標を<span class="D">真のCVRちょうど</span>に置くと、何万人集めても<b>コイン投げ</b>。',
'分布は垂直な段に近づく。<b><span class="D">段の途中の高さ</span>は比べない</b>。これが分布収束の「連続点で」。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 二項分布 B(n,.02) を正確に計算し、分布関数を返す
var cdf=function(n){var p=.02,m=Math.round(n*p),w={},k,s=1,a=1;w[m]=1;
 for(k=m;k<n&&a>1e-15;k++){a*=(n-k)/(k+1)*p/(1-p);w[k+1]=a;s+=a}var hi=k;
 for(k=m,a=1;k>0&&a>1e-15;k--){a*=k/(n-k+1)*(1-p)/p;w[k-1]=a;s+=a}var lo=k,c={},q=0;
 for(k=lo;k<=hi;k++){q+=w[k]/s;c[k]=q}
 return function(j){return j<lo?0:j>hi?1:c[j]}};
// n を1000人〜100万人まで37段。1.5%〜2.5% の141点での値
S.T=[];for(i=0;i<=36;i++){var n=Math.round(Math.pow(10,3+i/12)/50)*50,F=cdf(n),r=[];
 for(j=0;j<=140;j++)r.push(F(Math.floor(n*(.015+.01*j/140)+1e-6)));
 S.T.push({n:n,r:r,a:F(n/50),b:F(Math.floor(n*.021+1e-6)),p0:1-F(n/50-1),p1:1-F(Math.ceil(n*.019-1e-6)-1)})}
S.at=function(u){u=Math.max(0,Math.min(1,u));var k=Math.min(35,Math.floor(u*36)),f=u*36-k,A=S.T[k],B=S.T[k+1],o={},z=function(x,y){return x+(y-x)*f};
 ['a','b','p0','p1'].forEach(function(e){o[e]=z(A[e],B[e])});o.r=A.r.map(function(v,i){return z(v,B.r[i])});
 var N=Math.pow(10,3+3*u);o.n=N>=9995?(N>=99950?Math.round(N/1e4):(N/1e4).toFixed(1).replace('.0',''))+'万人':Math.round(N/100)*100+'人';return o};
// 場面1：観測CVRのメーター。1人ずつ増える1本の実験を乱数で作る
var q=S.q=el('g',{},svg),cx=S.cx=180,cy=S.cy=172,R=S.R=122,P=S.P=function(v,r){var a=Math.PI*(1-(v-1.5));return[cx+r*Math.cos(a),cy-r*Math.sin(a)]};
var f=function(a){return a[0].toFixed(1)+','+a[1].toFixed(1)};
el('path',{d:'M'+f(P(1.5,R))+'A'+R+','+R+' 0 0 1 '+f(P(2,R))+'L'+f(P(2,R-34))+'A'+(R-34)+','+(R-34)+' 0 0 0 '+f(P(1.5,R-34))+'z','class':'fd','fill-opacity':.25},q);
el('path',{d:'M'+f(P(2,R))+'A'+R+','+R+' 0 0 1 '+f(P(2.5,R))+'L'+f(P(2.5,R-34))+'A'+(R-34)+','+(R-34)+' 0 0 0 '+f(P(2,R-34))+'z',style:'fill:var(--line)'},q);
tx(q,cx,40,'2%','b');tx(q,84,72,'2%以下','D b','end');tx(q,276,72,'2%超','','start');
tx(q,cx-R-4,190,'1.5%','s');tx(q,cx+R+4,190,'2.5%','s');
S.nd=H.arrow(q,'a');el('circle',{cx:cx,cy:cy,r:8,'class':'fa'},q);S.qn=tx(q,cx,204,'','A b');
S.gs=['0%？','50%？','100%？'].map(function(s,i){return tx(q,76+104*i,272,s,'D h')});S.gt=tx(q,cx,240,'100万人のとき「2%以下」の確率は？','b');
var g=H.rng(82),N=function(){return Math.sqrt(-2*Math.log(1-g()))*Math.cos(2*Math.PI*g())},b=0,p0=0;S.w=[];
for(i=0;i<=120;i++){var m=Math.pow(10,3+3*i/120);b+=N()*Math.sqrt(m-p0);p0=m;S.w.push(2+100*b/m*.14)}
// 場面2・5：分布関数
var c=S.c=el('g',{},svg);S.X=function(v){return 46+280*(v-1.5)};S.Y=function(p){return 246-184*p};
[0,.5,1].forEach(function(p){el('line',{x1:46,x2:326,y1:S.Y(p),y2:S.Y(p),'class':'li','stroke-width':1,'stroke-opacity':p?.35:1,'stroke-dasharray':p?'4 4':'none'},c);tx(c,40,S.Y(p)+4,100*p+'%','s','end')});
S.l2=el('line',{x1:S.X(2),x2:S.X(2),y1:S.Y(0),'class':'ld','stroke-width':2},c);S.l1=el('line',{x1:S.X(2.1),x2:S.X(2.1),y1:S.Y(0),'class':'lb','stroke-width':2},c);
S.cv=el('path',{'class':'la',fill:'none','stroke-width':3.5,'stroke-linejoin':'round'},c);
S.d1=el('circle',{r:6.5,cx:S.X(2.1),'class':'fb'},c);S.d2=el('circle',{r:8,cx:S.X(2),'class':'fd'},c);
tx(c,S.X(1.5),264,'1.5%','s');tx(c,S.X(2)-4,264,'2%','D b');S.t21=tx(c,S.X(2.1)+8,264,'2.1%','B b');tx(c,S.X(2.5),264,'2.5%','s');
S.e2=el('g',{},c);S.nn=tx(S.e2,186,34,'','A h');tx(S.e2,S.X(2)-14,96,'2%以下','D b','end');S.v2=tx(S.e2,S.X(2)-14,122,'','D h','end');
S.v1=el('g',{},S.e2);tx(S.v1,232,176,'2.1%以下','B b','start');S.v1t=tx(S.v1,232,202,'','B h','start');tx(S.e2,186,288,'横軸：観測CVR','s');
S.e5=el('g',{},c);tx(S.e5,S.X(2)+18,182,'いつも約50%','D h','start');tx(S.e5,112,232,'2%より左は 0%','b');tx(S.e5,266,84,'2%より右は 100%','b');tx(S.e5,186,290,'100万人のときの観測CVRの分布関数','s');
// 場面3：縮む山と、拡大した山（正規近似）
var z=S.z=el('g',{},svg);S.zn=tx(z,8,32,'','A h','start');
S.fan=el('path',{style:'fill:var(--line)','fill-opacity':.5},z);
S.s1=el('path',{'class':'fa','fill-opacity':.3},z);S.s2=el('path',{'class':'la',fill:'none','stroke-width':2.5},z);
el('line',{x1:30,x2:330,y1:112,y2:112,'class':'li','stroke-width':1.5},z);tx(z,46,102,'1.5%','s');tx(z,314,102,'2.5%','s');
S.mg=tx(z,352,32,'','b','end');
var G=function(x){return 262-108*Math.exp(-x*x/2)},B=function(px){return G((px-180)/42)};
el('path',{d:H.curve(B,40,180,60)+'L180,262L40,262z','class':'fd','fill-opacity':.25},z);
el('path',{d:H.curve(B,180,320,60)+'L320,262L180,262z','class':'fa','fill-opacity':.15},z);
el('path',{d:H.curve(B,40,320,120),'class':'la',fill:'none','stroke-width':3},z);
el('line',{x1:30,x2:330,y1:262,y2:262,'class':'li','stroke-width':1.5},z);tx(z,180,280,'2%','b');tx(z,180,297,'山の高さはそろえて描いた','s');
tx(z,150,244,'約半分','D b');tx(z,211,244,'約半分','b');
// 場面4：100回の判定
var a=S.a=el('g',{},svg);S.an=tx(a,180,32,'','A h');S.g=[];
[['ld','目標 2.0%（ちょうど）','D'],['lb','目標 1.9%（離す）','B']].forEach(function(r,k){var o={c:[],x:22+176*k},ord=[],rr=H.rng(5+k);
 tx(a,o.x+70,64,r[1],r[2]+' b');for(i=0;i<100;i++)ord.push([rr(),i]);ord.sort(function(x,y){return x[0]-y[0]});
 // 印の濃淡だけを変える（要素は1群1本の path に合格と不合格をまとめる）
 o.ord=ord.map(function(x){return x[1]});o.no=el('path',{style:'fill:var(--line)'},a);o.ok=el('path',{'class':k?'fb':'fd'},a);
 o.t=tx(a,o.x+70,252,'',r[2]+' h');S.g.push(o)});
tx(a,180,284,'1マス＝1回の実験。色つき＝合格（真のCVRは2%）','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},X=S.X,Y=S.Y;
// 場面1
op(S.q,1-s(t,5.2,5.6));var u=Math.min(1,Math.max(0,(t-.4)/2.8)),k=Math.min(119,Math.floor(u*120)),f=u*120-k,v=S.w[k]+(S.w[k+1]-S.w[k])*f,e=S.P(v,S.R-8);
S.nd.set(S.cx,S.cy,e[0],e[1]);S.qn.textContent=S.at(u).n;op(S.gt,s(t,3.2,3.6));S.gs.forEach(function(g,i){op(g,s(t,3.5+.25*i,3.9+.25*i))});
// 場面2・5
op(S.c,H.io(t,5.6,6.1,14.1,14.5)+s(t,28.3,28.9));var last=t>21,o=S.at(last?1:s(t,7.2,12.6)),d='';
o.r.forEach(function(p,i){d+=(i?'L':'M')+(46+2*i)+','+V(Y(p))});S.cv.setAttribute('d',d);
S.l2.setAttribute('y2',V(Y(o.a)));S.d2.setAttribute('cy',V(Y(o.a)));S.l1.setAttribute('y2',V(Y(o.b)));S.d1.setAttribute('cy',V(Y(o.b)));
S.nn.textContent=o.n;S.v2.textContent=(100*o.a).toFixed(1)+'%';S.v1t.textContent=(100*o.b).toFixed(1)+'%';
op(S.e2,last?0:1);op(S.e5,last?s(t,29,29.7):0);[S.l1,S.d1,S.t21].forEach(function(x){op(x,last?0:1)});
S.d2.setAttribute('r',V(8+(last?3*Math.sin(Math.PI*s(t,29.4,30.4)):0)));
// 場面3
op(S.z,H.io(t,14.5,15,20.5,20.9));var w=s(t,15.5,18.9),n=Math.pow(10,4+2*w),sd=280*Math.sqrt(.0196/n)*100,h=60;
// 幅だけを式から決め、高さはそろえる（図の中に注記）
var g=function(x){return 112-h*Math.exp(-Math.pow((x-180)/sd,2)/2)},a=Math.max(30,180-3.33*sd),b=Math.min(330,180+3.33*sd),c=H.curve(g,a,b,60);
S.s2.setAttribute('d',c);S.s1.setAttribute('d',c+'L'+V(b)+',112L'+V(a)+',112z');S.fan.setAttribute('d','M'+V(180-3.33*sd)+',113L'+V(180+3.33*sd)+',113L320,262L40,262z');
S.zn.textContent=S.at((Math.log(n)/Math.LN10-3)/3).n;S.mg.textContent='下は '+(42/sd).toFixed(1)+'倍に拡大';
// 場面4
op(S.a,H.io(t,20.9,21.4,27.9,28.3));o=S.at(2/3*s(t,22,26));S.an.textContent=o.n;
S.g.forEach(function(q,i){var p=100*(i?o.p1:o.p0),m=Math.round(p),y='',z='';q.ord.forEach(function(j,r){var e='M'+(q.x+j%10*14.4)+','+(76+Math.floor(j/10)*14.4)+'h11v11h-11z';if(r<m)y+=e;else z+=e});
 q.ok.setAttribute('d',y);q.no.setAttribute('d',z||'M0,0');q.t.textContent='合格 '+Math.round(p)+'%'})}});
/* aria: 約30秒のアニメーション。90%が0円、8%が3000円、2%が3万円という3本の棒の売上を、1人から1万人まで平均していくと、平均の分布は正規分布の山に変わり、840±83円に約95%が入る。歪みととがりは消え、平均と分散だけが残る。 */
Teaser.start({day:47,bounds:[0,5.2,15,21.8,28.6,33],gate:4.8,
captions:[
'<span class="A">1人の売上</span>は棒が3本だけ。では<span class="D">1万人の平均</span>は、どんな形に散らばる？',
'人数を増やすと、<span class="D">平均の散らばり方</span>はでこぼこを経て、<b>正規分布</b>（点線）に重なる。',
'元の形の特徴は、<b>歪みもとがりも平均するほど薄まる</b>。残るのは<b>平均と分散</b>だけ。',
'<span class="A">1人の売上</span>が正規でなくても、<b>人数が足りていれば</b>検定は使える。確かめる場所は<span class="D">平均</span>のほう。',
'独立で分散が有限なら、元の形が何でも<b><span class="D">平均</span>は正規分布の山に近づく</b>。これが中心極限定理。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,mu=.28,sg=Math.sqrt(2.08-mu*mu); // 3000円を1とした平均と標準偏差
// n人の合計の確率を正確に計算（多項式の n 乗の漸化式。小さい n は順に畳み込む）
var pn=function(n){var a,k;if(n<=30){a=[1];for(var m=0;m<n;m++){var b=[];for(k=0;k<a.length+10;k++)b.push(.9*(a[k]||0)+.08*(a[k-1]||0)+.02*(a[k-10]||0));a=b}return a}
 a=[1];var M=Math.ceil(n*mu+8*sg*Math.sqrt(n)),sum=1;for(k=1;k<=M;k++){var v=((n+1-k)*.08*a[k-1]+(k>9?(10*(n+1)-k)*.02*a[k-10]:0))/(.9*k);a.push(v);sum+=v;if(v>1e200){for(var j=0;j<=k;j++)a[j]*=1e-200;sum*=1e-200}}
 return a.map(function(v){return v/sum})};
// 標準化した目盛りでの棒グラフ（面積が確率）
S.mk=function(n,z0,z1,x0,x1,B,ht){var a=pn(n),w=1/(sg*Math.sqrt(n)),px=(x1-x0)/(z1-z0),g=Math.max(1,Math.round(1.6/(w*px))),R=[],mx=.4,k,j,cov=0;
 for(k=0;k<a.length;k++)if(Math.abs((k-n*mu)*w)<=1.96)cov+=a[k];
 for(k=0;k<a.length;k+=g){var s=0;for(j=0;j<g;j++)s+=a[k+j]||0;var h=s/(g*w),z=(k-.5-n*mu)*w;mx=Math.max(mx,h);if(z+g*w>z0&&z<z1&&h>1e-5)R.push([z,z+g*w,h])}
 var U=ht/mx,X=function(z){return x0+px*(Math.max(z0,Math.min(z1,z))-z0)},d='';
 R.forEach(function(r){d+='M'+X(r[0]).toFixed(1)+','+B+'V'+(B-U*r[2]).toFixed(1)+'H'+X(r[1]).toFixed(1)+'V'+B+'z'});
 return{n:n,d:d,c:cov,x:X,c2:H.curve(function(x){var z=z0+(x-x0)/px;return B-U*Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)},x0,x1,100)}};
S.F=[];var last=0;for(i=0;i<=64;i++){var n=Math.round(Math.pow(10,i/16));if(n===last)continue;last=n;var e=Math.min(1,i/32);e=e*e*(3-2*e);S.F.push(S.mk(n,-1.3-2.7*e,7.7-3.7*e,16,344,216,158))}
S.big=S.F[S.F.length-1];S.i0=S.F.length;
// 売上の棒（横は金額に比例）
S.raw=function(p,x,y,w,h,lab){var X=function(v){return x+w*v/10},o=[];[[0,.9,'0円'],[1,.08,'3,000円'],[10,.02,'3万円']].forEach(function(r,k){
 o.push(el('rect',{x:X(r[0])-7,y:y-h*r[1],width:14,height:h*r[1],'class':'fa','fill-opacity':.75},p));
 if(lab){tx(p,X(r[0])+(k==1?10:0),y-h*r[1]-7,100*r[1]+'%','A b');tx(p,X(r[0])+(k==1?16:k?0:-7),y+18,r[2],'s')}});
 el('line',{x1:x-14,x2:x+w+14,y1:y,y2:y,'class':'li','stroke-width':1.5},p);return o};
var bell=function(p,x,y,w,h,c){var f=function(u){return y-h*Math.exp(-Math.pow((u-x)/w*3.2,2)/2)};el('path',{d:H.curve(f,x-w,x+w,60),'class':c||'ld',fill:'none','stroke-width':3},p)};
// 場面1
var q=S.q=el('g',{},svg);tx(q,180,28,'1人の売上（平均840円）','A b');S.raw(q,40,140,280,90,1);
S.gs=[];[60,180,300].forEach(function(x,k){var g=el('g',{},q);S.gs.push(g);
 if(k==0)[[-34,.9],[-20,.08],[34,.05]].forEach(function(r){el('rect',{x:x+r[0]-5,y:252-52*r[1],width:10,height:52*r[1],'class':'fd','fill-opacity':.6},g)});
 if(k==1)el('path',{d:H.curve(function(u){var z=(u-x+42)/11;return 252-128*z*Math.exp(-z)},x-42,x+44,60),'class':'ld',fill:'none','stroke-width':3},g);
 if(k==2)bell(g,x,252,42,47);
 el('line',{x1:x-46,x2:x+46,y1:252,y2:252,'class':'li','stroke-width':1.5},g);tx(g,x,274,['3本のまま？','右に長い？','左右対称の山？'][k],'b')});
S.qt=tx(q,180,190,'1万人の平均を何度も取ると…','D b');
// 場面2
var c=S.c=el('g',{},svg);S.nt=tx(c,8,28,'','D h','start');
S.bd=el('rect',{y:40,height:176,style:'fill:var(--mk)','fill-opacity':.4},c);
S.hs=el('path',{'class':'fd','fill-opacity':.6},c);S.nm=el('path',{'class':'li',fill:'none','stroke-width':2,'stroke-dasharray':'5 4'},c);
el('line',{x1:10,x2:350,y1:216,y2:216,'class':'li','stroke-width':1.5},c);S.m0=tx(c,0,234,'840円','b');
S.rg=tx(c,180,262,'','b');S.cv=tx(c,180,286,'','D b');S.lg=tx(c,352,28,'点線：正規分布','s','end');
// 場面3：キュムラント
var k3=0,k4=0;[[0,.9],[1,.08],[10,.02]].forEach(function(r){var z=(r[0]-mu)/sg;k3+=r[1]*z*z*z;k4+=r[1]*z*z*z*z});S.k=[k3,k4-3];
var g=S.g=el('g',{},svg);S.gn=tx(g,180,34,'','D h');
S.rows=[['平均',0],['分散',0],['歪み',.5],['とがり',1]].map(function(r,i){var y=66+48*i,o={p:r[1]};
 tx(g,66,y+20,r[0],'b','end');el('rect',{x:78,y:y,width:190,height:30,rx:4,style:'fill:var(--line)','fill-opacity':.6},g);
 o.b=el('rect',{x:78,y:y,height:30,rx:4,'class':i<2?'fd':'fa','fill-opacity':i<2?.8:.6},g);
 if(r[1])o.w=tx(g,262,y+20,r[1]<1?'1/√n で減る':'1/n で減る','s','end');
 o.t=tx(g,278,y+21,'',(i<2?'D':'A')+' b','start');return o});
S.k0=tx(g,180,284,'標準化した平均に残る量（1人のときを100%）','s');
// 場面4
var w=S.w=el('g',{},svg);S.fr=el('rect',{x:8,width:344,rx:10,style:'fill:var(--mk)','fill-opacity':.55},w);
tx(w,20,36,'1人の売上','A b','start');tx(w,340,36,'正規でなくてよい','b','end');S.raw(w,50,112,260,66);
var B=S.mk(10000,-4,4,40,320,242,86);el('path',{d:B.d,'class':'fd','fill-opacity':.6},w);el('path',{d:B.c2,'class':'li',fill:'none','stroke-width':2,'stroke-dasharray':'5 4'},w);
el('line',{x1:36,x2:324,y1:242,y2:242,'class':'li','stroke-width':1.5},w);tx(w,20,154,'1万人の平均','D b','start');S.ok=tx(w,340,154,'ここが正規に近い','b','end');
[-1.96,1.96].forEach(function(z){el('line',{x1:B.x(z),x2:B.x(z),y1:200,y2:242,'class':'ld','stroke-width':2},w)});tx(w,180,264,'840±83円に 約95%','D b');
// 場面5
var e5=S.e=el('g',{},svg);S.src=[['コイン',[[-1,.5],[1,.5]],1],['さいころ',[1,2,3,4,5,6].map(function(v){return[(v-3.5)/2.5,1/6]}),2],['売上',[[-1,.9],[-.8,.08],[1,.02]],1]].map(function(r,i){var x=62+118*i,o=el('g',{},e5);
 tx(o,x,28,r[0],'A b');r[1].forEach(function(v){el('rect',{x:x+36*v[0]-3.5,y:90-50*v[1]*(i==1?1.5:1),width:7,height:50*v[1]*(i==1?1.5:1),'class':'fa','fill-opacity':.75},o)});
 el('line',{x1:x-44,x2:x+44,y1:90,y2:90,'class':'li','stroke-width':1.5},o);return o});
S.ar=[0,1,2].map(function(i){return H.arrow(e5,'d')});
var f=S.fin=el('g',{},e5),C=function(u){return 254-104*Math.exp(-Math.pow((u-180)/42,2)/2)};
el('path',{d:H.curve(C,40,320,100)+'z','class':'fd','fill-opacity':.3},f);el('path',{d:H.curve(C,40,320,100),'class':'ld',fill:'none','stroke-width':3.5},f);
el('line',{x1:30,x2:330,y1:254,y2:254,'class':'li','stroke-width':1.5},f);el('line',{x1:180,x2:180,y1:150,y2:254,'class':'ld','stroke-width':2,'stroke-dasharray':'4 4'},f);
el('line',{x1:180,x2:222,y1:C(222),y2:C(222),'class':'ld','stroke-width':3},f);tx(f,180,276,'位置は平均 μ','D b');tx(f,234,C(222)+2,'幅は σ/√n','D b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op;
op(S.q,1-s(t,5.2,5.6));op(S.qt,s(t,1.6,2.1));S.gs.forEach(function(g,i){op(g,s(t,2.4+.5*i,2.9+.5*i))});
op(S.c,H.io(t,5.6,6.1,14.9,15.3));
var F=S.F,u=s(t,6.8,8.8)*.3+.7*Math.max(0,Math.min(1,(t-8.2)/4.9)),f=F[Math.min(F.length-1,Math.round(u*(F.length-1)))],q=f.x;
S.nt.textContent=(f.n>=10000?'1万':f.n)+'人の平均';S.hs.setAttribute('d',f.d);S.nm.setAttribute('d',f.c2);
S.bd.setAttribute('x',q(-1.96));S.bd.setAttribute('width',q(1.96)-q(-1.96));S.m0.setAttribute('x',q(0));
S.rg.textContent='840円 ± '+Math.round(1.96*4244.34/Math.sqrt(f.n)).toLocaleString('en-US')+'円（1.96×標準誤差）';S.cv.textContent='この範囲に入る確率 '+(100*f.c).toFixed(1)+'%';
op(S.g,H.io(t,15.3,15.8,21.7,22.1));var n=Math.pow(10,4*s(t,16.6,20.2));S.gn.textContent=(n>9990?'1万':Math.round(n))+'人の平均';
S.rows.forEach(function(r){var v=Math.pow(n,-r.p),p=100*v;if(r.w)op(r.w,s(v,.4,.3));r.b.setAttribute('width',(190*v).toFixed(1));r.t.textContent=r.p?(p>=10?Math.round(p):p>=.1?p.toFixed(1):p.toFixed(2))+'%':'100%'});
op(S.w,H.io(t,22.1,22.6,28.5,28.9));var m=s(t,24.3,25.7);S.fr.setAttribute('y',16+116*m);S.fr.setAttribute('height',104+34*m);op(S.ok,s(t,25.5,26));
op(S.e,s(t,28.9,29.4));[62,180,298].forEach(function(x,i){var k=s(t,29.5,30.5),X=[140,180,220][i],Y=[174,143,174][i];S.ar[i].set(x,100,x+(X-x)*k,100+(Y-100)*k)});op(S.fin,s(t,30,30.8))}});
/* aria: 約30秒のアニメーション。CVR2%、1000人の成約件数の棒グラフは正規分布の曲線とほぼ重なって見えるが、右の裾を拡大すると棒がはみ出し、30件以上の確率は正規近似の1.2%ではなく2.1%になる。左右の裾を折り返すと、コイン30回は重なり、CVRは右だけがはみ出す。 */
Teaser.start({day:48,bounds:[0,5.2,14.4,21.4,28,32.5],gate:4.8,
captions:[
'1000人が来て、成約は平均20件。「30件以上」の確率は、<span class="A">正規近似</span>では1.2%。<b>信じてよい？</b>',
'全体では<span class="A">正規近似</span>と重なって見える。でも右端を拡大すると、<span class="D">実際の確率</span>は<b>2.1%</b>。',
'<span class="B">左の裾</span>を右へ折り返す。コインは30回でも左右対称。CVRは1000人でも<b>右に歪む</b>。',
'A/Bテストは<b>同じ人数なら歪みが打ち消し合う</b>。1:9に偏らせると、<span class="D">片側</span>だけ誤って有意になりやすい。',
'CVRの正規近似の良し悪しは、人数でなく<b>成約件数</b>で決まる。目安は<span class="D">歪み</span>が0.1になる<b>約100件</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,k,i,ph=S.ph=function(z){return Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)};
S.Q=function(x){for(var s=0,h=(8-x)/400,i=0;i<400;i++)s+=h*ph(x+h*(i+.5));return s}; // 正規分布の上側確率
var bin=function(n,p){var a=[Math.exp(n*Math.log(1-p))],k;for(k=1;k<=60&&k<=n;k++)a.push(a[k-1]*(n-k+1)/k*p/(1-p));return a},sum=function(a,f){return a.reduce(function(s,v,k){return s+(f(k)?v:0)},0)};
var P=S.P=bin(1000,.02),C=bin(30,.5),sd=S.sd=Math.sqrt(19.6),pc=function(v){return(100*v).toFixed(1)+'%'};S.pc=pc;
S.ex=1-sum(P,function(k){return k<30});
// 場面1・2：正規近似の曲線と正確な棒
var g=S.g=el('g',{},svg),cl=el('g',{'clip-path':'url(#tz48c)'},g);el('rect',{x:12,y:14,width:336,height:220},el('clipPath',{id:'tz48c'},g));S.bars=[];for(k=5;k<=41;k++)S.bars.push(el('rect',{'class':k>29?'fd':'','fill-opacity':k>29?.7:1,style:k>29?'':'fill:var(--line)'},cl));
S.ar=el('path',{'class':'fa','fill-opacity':.35},cl);S.cv=el('path',{'class':'la',fill:'none','stroke-width':3},cl);
el('line',{x1:10,x2:350,y1:232,y2:232,'class':'li','stroke-width':1.5},g);
S.tk=[10,20,30,40,35].map(function(v){return[v,tx(g,0,250,v+'件',v===20||v===30?'b':'s')]});
S.ct=el('line',{y2:232,'class':'la','stroke-width':2.5,'stroke-dasharray':'5 4'},g);
S.q=el('g',{},g);tx(S.q,180,32,'1日の成約件数（平均20件）','b');tx(S.q,300,168,'30件以上','A b');tx(S.q,300,194,'1.2%','A h');
S.gs=['もっと低い？','1.2%で正しい？','もっと高い？'].map(function(s,i){return tx(S.q,62+118*i,284,s,'b')});
S.r=[['正規近似','A',36],['境目を29.5にずらす','A',72],['実際（二項分布）','D',108]].map(function(r){var o=el('g',{},g);tx(o,268,r[2],r[0],r[1]+' b','end');o.v=tx(o,352,r[2]+2,'',r[1]+' h','end');return o});
S.zm=tx(g,180,282,'30件以上の部分を拡大','s');
// 場面3：左右の裾。横は標準化した目盛り（中央は省く）
var w=S.w=el('g',{},svg);S.X=function(z,s){return 180+s*(34+72*(z-1.9))};S.rw=[];
[[C,15,Math.sqrt(7.5),9,4,'コイン30回',['9回以下','21回以上'],132,'左右ぴったり'],[P,20,sd,10,7,'CVR2%×1000人',['10件以下','30件以上'],262,'右がはみ出す']].forEach(function(r){
 var B=r[7],o={b:[],B:B},m=r[1],d=m-r[3];tx(w,8,B-100,r[5],'b','start');o.v=tx(w,352,B-100,r[8],'b','end');
 for(i=0;i<r[4];i++){var z0=(d+i-.5)/r[2],z1=(d+i+.5)/r[2],a=1950*r[2]*r[0][m+d+i],b=1950*r[2]*(r[0][m-d-i]||0);
  el('rect',{x:S.X(z0,1),width:72*(z1-z0)-1,y:B-a,height:a,'class':'fd','fill-opacity':.55},w);
  el('rect',{x:S.X(z1,-1)+1,width:72*(z1-z0)-1,y:B-b,height:b,'class':'fb','fill-opacity':.2},w);
  if(b>.3)o.b.push([z0,z1,el('rect',{y:B-b,height:b,'class':'fb lb','fill-opacity':.35,'stroke-width':2},w)])}
 [1,-1].forEach(function(s){el('path',{d:H.curve(function(x){return B-1950*ph((Math.abs(x-180)-34)/72+1.9)},180+s*46,180+s*168,50),'class':'la',fill:'none','stroke-width':2,'stroke-dasharray':'5 4'},w)});
 el('line',{x1:8,x2:140,y1:B,y2:B,'class':'li','stroke-width':1.5},w);el('line',{x1:220,x2:352,y1:B,y2:B,'class':'li','stroke-width':1.5},w);
 tx(w,8,B-66,r[6][0],'B b','start');tx(w,8,B-42,pc(sum(r[0],function(k){return k<=r[3]})),'B h','start');
 tx(w,352,B-66,r[6][1],'D b','end');tx(w,352,B-42,pc(1-sum(r[0],function(k){return k<m+d})),'D h','end');S.rw.push(o)});
tx(w,180,290,'点線は正規近似。中央は省いた','s');
// 場面4：配分と両側の裾
var a=S.a=el('g',{},svg);tx(a,180,24,'1万人の分け方（効果は同じ）','b');
S.ba=el('rect',{x:20,y:36,height:30,style:'fill:var(--sub)','fill-opacity':.55},a);S.bb=el('rect',{y:36,height:30,style:'fill:var(--line)'},a);S.ta=tx(a,0,86,'','b');S.tb=tx(a,0,86,'','b');
S.tl=[-1,1].map(function(s){var p=el('path',{'class':s<0?'fb':'fd','fill-opacity':.5},a);
 el('path',{d:H.curve(function(x){return 234-1900*ph((Math.abs(x-180)-50)/75+1.96)},180+s*50,180+s*166,50),'class':'la',fill:'none','stroke-width':2.5,'stroke-dasharray':'5 4'},a);
 el('line',{x1:180+s*46,x2:180+s*170,y1:234,y2:234,'class':'li','stroke-width':1.5},a);
 tx(a,180+s*122,142,s<0?'Bが勝ちすぎ':'Aが勝ちすぎ',s<0?'B b':'D b');return[p,tx(a,180+s*122,168,'',s<0?'B h':'D h')]});
tx(a,180,262,'差がないのに有意と出る確率（本来は片側2.5%）','b');tx(a,180,284,'売上の例：1人の歪度 6.5、標準偏差は既知','s');
// 場面5：歪みと成約件数
var e=S.e=el('g',{},svg),X=S.Xe=function(v){return 46+2.4*v},Y=S.Ye=function(v){return 236-400*v};
el('line',{x1:46,x2:346,y1:236,y2:236,'class':'li','stroke-width':1.5},e);tx(e,46,28,'歪み ≈ 1/√成約件数','D b','start');
el('line',{x1:46,x2:346,y1:Y(.1),y2:Y(.1),'class':'li','stroke-width':1.5,'stroke-dasharray':'5 4'},e);tx(e,40,Y(.1)+4,'0.1','s','end');tx(e,40,240,'0','s','end');
S.ec=el('path',{'class':'ld',fill:'none','stroke-width':3.5},e);
S.pt=[[20,0,'0.22'],[100,0,'0.10']].map(function(r){var o=el('g',{},e),x=X(r[0]),y=Y(1/Math.sqrt(r[0]));el('line',{x1:x,x2:x,y1:y,y2:236,'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 3'},o);el('circle',{cx:x,cy:y,r:7,'class':'fd'},o);
 tx(o,x+(r[0]<50?14:0),y-(r[0]<50?8:18),r[2],'D h',r[0]<50?'start':'middle');tx(o,x,256,r[0]+'件','b');tx(o,x,276,r[0]<50?'1000人':'5000人','s');return o});
S.ed=el('circle',{r:7,'class':'fd'},e);tx(e,196,256,'成約件数','s');tx(e,196,276,'CVR2%なら','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},i;
op(S.g,1-s(t,14.3,14.7));op(S.q,1-s(t,5.2,5.6));S.gs.forEach(function(g,i){op(g,s(t,2.4+.5*i,2.9+.5*i))});
var z=s(t,7.4,9.2),k0=4+24.4*z,k1=41.5-2*z,U=1800*Math.pow(13500/1800,z),W=332/(k1-k0),X=function(k){return 14+(k-k0)*W},f=function(k){return 232-U*S.ph((k-20)/S.sd)/S.sd},g=s(t,5.7,6.9);
S.bars.forEach(function(b,i){var k=i+5,x=X(k-.5),x0=Math.max(12,x),h=Math.min(260,U*S.P[k])*g;b.setAttribute('x',V(x0));b.setAttribute('width',V(Math.max(0,x+W-x0-Math.min(1.2,W*.1))));b.setAttribute('y',V(232-h));b.setAttribute('height',V(h));op(b,s(x+W,16,30))});
var inv=function(x){return k0+(x-14)/W};S.cv.setAttribute('d',H.curve(function(x){return Math.max(-30,f(inv(x)))},14,346,110));
var c=30-.5*s(t,11.7,12.5),xc=X(c);S.ar.setAttribute('d',H.curve(function(x){return f(inv(x))},xc,346,50)+'L346,232L'+V(xc)+',232z');
S.ct.setAttribute('x1',V(xc));S.ct.setAttribute('x2',V(xc));S.ct.setAttribute('y1',V(f(c)-22));
S.tk.forEach(function(r){var x=X(r[0]);r[1].setAttribute('x',V(x));op(r[1],s(x,10,24)*(1-s(x,340,350))*(r[0]===35?z:1))});
op(S.r[0],s(t,9,9.4));op(S.r[2],s(t,9.9,10.4));op(S.r[1],s(t,11.6,12));op(S.zm,s(t,8.8,9.3));
S.r[0].v.textContent=S.pc(S.Q(10/S.sd));S.r[1].v.textContent=S.pc(S.Q((c-20)/S.sd));S.r[2].v.textContent=S.pc(S.ex);
// 折り返し
op(S.w,H.io(t,14.7,15.2,21.3,21.7));S.rw.forEach(function(o,i){var u=-1+2*s(t,16.2+1.7*i,17.7+1.7*i);
 o.b.forEach(function(b){var p=S.X(b[0],u),q=S.X(b[1],u);b[2].setAttribute('x',V(Math.min(p,q)+.5));b[2].setAttribute('width',V(Math.max(.1,Math.abs(p-q)-2)))});op(o.v,s(t,17.7+1.7*i,18.2+1.7*i))});
// 配分：m人 対 1万−m人。差の歪度とエッジワース展開の第1項
op(S.a,H.io(t,21.7,22.2,27.9,28.3));var m=Math.round((5000-4000*s(t,23.2,25.8))/50)*50,n=10000-m,k=6.5*(n-m)/Math.sqrt(m*n*(m+n));
S.ba.setAttribute('width',V(320*m/1e4-1));S.bb.setAttribute('x',V(20+320*m/1e4));S.bb.setAttribute('width',V(320*n/1e4));
S.ta.setAttribute('x',V(20+160*m/1e4+8*(1-m/5000)*2));S.tb.setAttribute('x',V(20+320*m/1e4+160*n/1e4));S.ta.textContent='A '+m+'人';S.tb.textContent='B '+n+'人';
S.tl.forEach(function(r,i){var g=i?1:-1,F=function(x){var z=(Math.abs(x-180)-50)/75+1.96;return 234-1900*S.ph(z)*(1+g*k/6*(z*z*z-3*z))};
 r[0].setAttribute('d',H.curve(F,180+g*50,180+g*166,50)+'V234H'+(180+g*50)+'z');r[1].textContent=S.pc(.025+g*k/6*(1.96*1.96-1)*S.ph(1.96))});
// まとめ
op(S.e,s(t,28.4,28.9));var v=5+95*s(t,28.9,30.8);S.ec.setAttribute('d',H.curve(function(x){return S.Ye(1/Math.sqrt((x-46)/2.4))},S.Xe(4.4),S.Xe(t<30.8?v:122),90));
S.ed.setAttribute('cx',V(S.Xe(v)));S.ed.setAttribute('cy',V(S.Ye(1/Math.sqrt(v))));[20,100].forEach(function(c,i){op(S.pt[i],s(v,c-3,c))})}});
/* aria: 約30秒のアニメーション。それぞれ標準正規分布の形をした2つの誤差を足す。関係を独立、同じ、逆向きと変えると、足した量の標準偏差は1.41、2、0と変わる。片方のぶれが消えて定数に近づくと、どの関係でも足した量の分布は1つに決まる。 */
Teaser.start({day:49,bounds:[0,5.2,14.6,21.6,28.4,33],gate:4.8,
captions:[
'<span class="A">施策前の誤差</span>も<span class="B">施策後の誤差</span>も、標準偏差1の同じ山。<span class="D">足した量</span>のばらつきは？',
'<span class="A">施策前</span>も<span class="B">施策後</span>も山は変えず、<b>関係だけ</b>を変える。<span class="D">足した量</span>の幅は、0から2まで動く。',
'でも、<span class="B">片方</span>のぶれが消えて<b>定数に近づく</b>なら、どんな関係でも<span class="D">和</span>は同じ山になる。',
'だから<span class="B">標準誤差</span>は推定値で代用できる。人数が増えると<b>幅がそろい</b>、真の値を含む確率は95%へ。',
'ぶれが残る2つは<b>関係を確認</b>。<span class="B">片方</span>が<b>定数に近づく</b>なら、安心して混ぜてよい。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,ph=function(z){return Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)};
// 平均 cx、標準偏差 sd の正規分布の山。面積一定。高すぎるときは mx に収める
S.bell=function(cx,B,px,U,sd,mx,R){sd=Math.max(sd,.004);var h=Math.min(mx,.3989*U/sd)/.3989;var d='M'+(cx-R)+','+B,n=90,i;for(i=0;i<=n;i++){var u=-1+2*i/n,x=Math.sign(u)*u*u*Math.min(R,5*sd*px);d+='L'+(cx+x).toFixed(1)+','+(B-h*ph(x/px/sd)).toFixed(1)}return d+'L'+(cx+R)+','+B};
S.cv=function(p,c,w,da,f){return el('path',{'class':'l'+c+(f?' f'+c:''),fill:'none','fill-opacity':f||0,'stroke-width':w||3,'stroke-dasharray':da||'none','stroke-linejoin':'round'},p)};
var ax=function(p,a,b,y){el('line',{x1:a,x2:b,y1:y,y2:y,'class':'li','stroke-width':1.5},p)};
// 場面1
var q=S.q=el('g',{},svg);S.cv(q,'a',3,0,.2).setAttribute('d',S.bell(90,124,20,170,1,99,74));S.cv(q,'b',3,0,.2).setAttribute('d',S.bell(270,124,20,170,1,99,74));ax(q,14,166,124);ax(q,194,346,124);
tx(q,90,38,'施策前の誤差','A b');tx(q,270,38,'施策後の誤差','B b');tx(q,180,104,'＋','h');tx(q,90,144,'標準偏差 1','s');tx(q,270,144,'標準偏差 1','s');
S.qa=tx(q,180,192,'足した量の標準偏差は？','D b');S.gs=[['分散が足されて','1.41？'],['そのまま足されて','2？'],['打ち消し合って','0？']].map(function(s,i){var g=el('g',{},q);tx(g,62+118*i,228,s[0],'s');tx(g,62+118*i,256,s[1],'D h');return g});
// 場面2：90組の点。標本でも平均0、標準偏差1、相関0にそろえてから、相関だけを変える
var c=S.c=el('g',{},svg),r=H.rng(7),N=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())},a=[],b=[],n=90;for(i=0;i<n;i++){a.push(N());b.push(N())}
var dot=function(x,y){return x.reduce(function(s,v,i){return s+v*y[i]},0)/n},st=function(x){var m=x.reduce(function(s,v){return s+v},0)/n;x=x.map(function(v){return v-m});var d=Math.sqrt(dot(x,x));return x.map(function(v){return v/d})};
a=st(a);var k=dot(a,b);b=st(b.map(function(v,i){return v-k*a[i]}));S.a=a;S.b=b;
el('rect',{x:42,y:72,width:112,height:112,style:'fill:var(--line)','fill-opacity':.45},c);
S.cv(c,'a',3,0,.2).setAttribute('d',S.bell(98,68,17.5,88,1,99,56));tx(c,98,24,'施策前','A b');
var g=el('g',{transform:'translate(158 128) rotate(90)'},c);S.cv(g,'b',3,0,.2).setAttribute('d',S.bell(0,0,17.5,88,1,99,56));tx(c,176,200,'施策後','B b');
S.pt=a.map(function(v){return el('circle',{cx:(98+17.5*v).toFixed(1),r:2.8,style:'fill:var(--sub)','fill-opacity':.75},c)});
S.co=tx(c,284,56,'','s');S.rl=['独立','同じ量','符号が逆'].map(function(s){return tx(c,284,84,s,'h')});
tx(c,284,126,'足した量の標準偏差','s');S.sd=tx(c,284,154,'','D h');
S.sm=S.cv(c,'d',3.5,0,.25);ax(c,20,340,274);tx(c,20,232,'足した量','D b','start');[-4,0,4].forEach(function(v){tx(c,180+26*v,291,(''+v).replace('-','−'),'s')});
// 場面3・5で使う「足し算の図」
S.mk=function(p,o){var e=el('g',{},p);S.cv(e,'a',2.5,0,.2).setAttribute('d',S.bell(o.a,o.y,o.p,o.u,1,99,o.r));e.B=S.cv(e,'b',2.5,0,.2);ax(e,o.a-o.r,o.a+o.r,o.y);ax(e,o.b-o.r,o.b+o.r,o.y);tx(e,(o.a+o.b)/2,o.y-14,'＋','h');
 e.D=['5 4','2 4','none'].map(function(d){return S.cv(e,'d',3,d)});ax(e,o.c-o.R,o.c+o.R,o.Y);
 e.set=function(k){e.B.setAttribute('d',S.bell(o.b,o.y,o.p,o.u,k,o.m,o.r));[Math.sqrt(1+k*k),1-k,1+k].forEach(function(v,i){e.D[i].setAttribute('d',S.bell(o.c,o.Y,o.P,o.U,v,o.M,o.R))})};return e};
var w=S.w=el('g',{},svg);S.f=S.mk(w,{a:92,b:268,y:104,p:19,u:140,r:72,m:74,c:180,Y:250,P:34,U:230,M:110,R:160});
tx(w,92,124,'ぶれが残る','A b');S.bt=tx(w,268,124,'','B b');
[['none','同じ量'],['5 4','独立'],['2 4','符号が逆']].forEach(function(l,i){el('line',{x1:10,x2:34,y1:155+19*i,y2:155+19*i,'class':'ld','stroke-width':3,'stroke-dasharray':l[0]},w);tx(w,40,160+19*i,l[1],'s','start')});
S.wt=tx(w,180,284,'','D h');
// 場面4：40回の実験の信頼区間。観測CVRは二項分布の分位点から取る（p=0.02）
var v=S.v=el('g',{},svg),p=.02;S.n=[100,1000,10000].map(function(n){var m=Math.round(n*p),W=[],A=1,k,s=0;W[m]=1;for(k=m;k<n&&k<m+140;k++){A*=(n-k)/(k+1)*p/(1-p);W[k+1]=A}for(k=m,A=1;k>0&&k>m-140;k--){A*=k/(n-k+1)*(1-p)/p;W[k-1]=A}
 W.forEach(function(x){s+=x});var se=Math.sqrt(p*(1-p)/n),cov=0,Q=[],F=0,j=0;
 W.forEach(function(x,k){var h=k/n,e=1.96*Math.sqrt(h*(1-h)/n),ok=Math.abs(h-p)<=e;if(ok)cov+=x/s;F+=x/s;while(j<40&&(j+.5)/40<=F){Q.push([(h-p)/se,e/se,ok]);j++}});return{q:Q,c:cov}});
S.nt=['100人','1000人','1万人'].map(function(s){return tx(v,8,30,s,'B h','start')});S.vl=el('line',{x1:180,x2:180,y1:48,y2:230,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},v);
tx(v,180,43,'真のCVR 2%','b');S.ci=[];var R=H.rng(4),o=a.slice(0,40).map(function(x,i){return[R(),i]}).sort(function(x,y){return x[0]-y[0]});for(i=0;i<40;i++)S.ci.push([el('line',{y1:54+4.4*o[i][1],y2:54+4.4*o[i][1],'stroke-width':2.6,'stroke-linecap':'round'},v)]);
S.vc=tx(v,180,256,'','D h');tx(v,180,284,'40回の95%信頼区間。横は真の標準誤差が単位','s');
// 場面5
var e=S.e=el('g',{},svg),O=function(y){return{a:52,b:144,y:y,p:10,u:110,r:38,m:62,c:277,Y:y,P:18,U:140,M:68,R:73}};S.e1=S.mk(e,O(108));S.e2=S.mk(e,O(230));S.e1.set(1);
S.e1a=tx(e,98,130,'どちらもぶれが残る','b');tx(e,272,130,'関係しだいで変わる','D b');tx(e,98,252,'片方は定数に近づく','B b');tx(e,272,252,'必ず1つに決まる','D b');
tx(e,180,286,'スルツキーの定理','b');[108,230].forEach(function(y){tx(e,192,y-14,'→','h')});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)};
op(S.q,1-s(t,5.2,5.6));op(S.qa,s(t,1.4,1.9));S.gs.forEach(function(g,i){op(g,s(t,2.1+.6*i,2.6+.6*i))});
// 相関 r：0 → 1 → −1
op(S.c,H.io(t,5.6,6.1,14.5,14.9));var h=Math.PI/2*(1-s(t,7.8,9.2)+2*s(t,10.6,12.8)),r=Math.cos(h),q=Math.sin(h),sd=Math.sqrt(Math.max(0,2+2*r));
S.pt.forEach(function(p,i){p.setAttribute('cy',V(128-17.5*Math.max(-3.1,Math.min(3.1,r*S.a[i]+q*S.b[i]))))});
S.sm.setAttribute('d',S.bell(180,274,26,150,sd,66,160));S.sd.textContent=sd.toFixed(2);S.co.textContent='2つの関係（相関 '+r.toFixed(1).replace('-0.0','0.0').replace('-','−')+'）';
op(S.rl[0],1-s(t,7.8,8.1)+0);op(S.rl[1],H.io(t,8.9,9.3,10.6,10.9));op(S.rl[2],s(t,12.5,12.9));
// 片方のぶれ k が 1 → 0
op(S.w,H.io(t,14.9,15.4,21.5,21.9));var k=1-s(t,16.4,19.6);S.f.set(k);S.bt.textContent='ぶれ '+k.toFixed(2);
S.wt.textContent=k<.005?'和の標準偏差 1 に決まる':'和の標準偏差 '+(1-k).toFixed(2)+'〜'+(1+k).toFixed(2);
// 信頼区間
op(S.v,H.io(t,21.9,22.4,28.3,28.7));var u=s(t,23.9,24.9)+s(t,25.7,26.7),j=u>=1?1:0,f=u-j,m=Math.round(u);
S.ci.forEach(function(c,i){var A=S.n[j].q[i],B=S.n[j+1].q[i],x=A[0]+(B[0]-A[0])*f,e=A[1]+(B[1]-A[1])*f,l=c[0];l.setAttribute('x1',V(180+26*(x-e)));l.setAttribute('x2',V(180+26*(x+e)+.1));l.setAttribute('class',Math.abs(x)<=e?'lb':'ld');l.setAttribute('stroke-width',Math.abs(x)<=e?2.4:3.4)});
S.nt.forEach(function(x,i){op(x,i===m?1:0)});S.vc.textContent='2%を含む確率 '+(100*S.n[m].c).toFixed(1)+'%';op(S.vc,Math.abs(u-m)<.02?1:.35);
// まとめ
op(S.e,s(t,28.8,29.3));S.e2.set(1-s(t,29.8,31.3))}});
/* aria: 約32秒のアニメーション。90%が0円の売上データで差のないA/Bテストをする。1群の人数を30人から1000人に増やすと、標準化した差の分布が正規分布の曲線に重なり、誤って有意になる割合が5%に落ち着く。推定した標準誤差が本当の値に揃うからで、10対90の偏った配分では誤りが13.5%に増える。 */
Teaser.start({day:50,bounds:[0,5.4,14,21.5,28.5,33],gate:5,
captions:[
'<span class="A">売上</span>は90%が0円。正規分布からほど遠いのに、A/Bテストの<span class="D">誤り</span>は5%のまま？',
'売上の形は同じでも、人数が増えると差の分布は<span class="B">正規分布</span>に重なり、<span class="D">誤り</span>は<b>5%</b>に落ち着く。',
'推定した標準誤差は、人数が増えると<b>本当の値に揃う</b>。だから割り算をしても、正規に近いまま。',
'注意は<b>偏った配分</b>。同じ合計1000人でも、10:90だと少ない群の<b>3万円の客</b>しだいで<span class="D">誤り</span>が増える。',
'<span class="A">データ</span>が正規でなくても、<b>人数</b>が十分なら、標準化した差は<span class="B">正規分布</span>に近づく。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
// 差÷推定した標準誤差 の密度（×10⁴、幅0.28。±1.96 がちょうど境目）。購入者の内訳（3,000円 a人、3万円 b人）を全部数え上げて計算した値
var W=S.W=.28;function full(a,k){var h=[],i;for(i=0;i<50;i++)h.push(0);a.forEach(function(v,i){h[k+i]=v/1e4});return h}
// 1群 30, 100, 300, 1000人。左右対称なので 0 から右側だけ
S.h2=[[3024,1886,2943,4812,2394,1804,658,236,69,23,7,1,0],
[3693,3313,3019,2646,2085,1475,935,461,176,44,9,1,0],
[3889,3566,3146,2464,1859,1263,802,458,234,110,45,15,4],
[3918,3639,3114,2475,1824,1237,773,447,237,114,50,20,7]].map(function(a){return full(a.slice().reverse().concat(a),12)});
// A:B＝500:500, 400:600, 300:700, 200:800, 100:900。−6.44 から 3.64 まで
S.h4=[[0,0,0,0,0,0,0,0,0,2,6,18,48,111,237,452,784,1244,1841,2510,3090,3631,3884,3884,3631,3090,2510,1841,1244,784,452,237,111,48,18,6],
[0,0,0,0,0,0,0,1,3,7,19,42,88,171,311,531,853,1288,1834,2432,3040,3565,3878,3925,3669,3183,2510,1826,1192,706,371,171,68,23,6,1],
[0,0,0,0,0,1,4,8,16,29,51,89,150,248,396,611,915,1313,1806,2375,2960,3481,3839,3940,3730,3236,2545,1793,1121,611,286,113,36,9,2,0],
[0,0,1,3,9,22,43,69,92,108,121,151,220,336,494,695,957,1304,1746,2263,2831,3353,3788,3949,3808,3299,2563,1732,1005,488,192,59,12,1,0,0],
[2,8,24,59,124,220,340,468,558,610,588,524,422,310,221,213,387,884,1650,2308,2632,2994,3622,3979,3885,3404,2537,1568,778,299,84,14,1,0,0,0]].map(function(a){return full(a,2)});
// 売上データの棒
var f=S.f=el('g',{},svg);S.dt=el('g',{},f);
[[70,.9],[180,.08],[290,.02]].forEach(function(r){el('rect',{x:r[0]-34,y:200-150*r[1],width:68,height:150*r[1],'class':'fa la','fill-opacity':.35,'stroke-width':1.5},S.dt)});
el('line',{x1:20,x2:340,y1:200,y2:200,'class':'li','stroke-width':2},S.dt);
S.dl=el('g',{},svg);[[70,.9,'0円','90%'],[180,.08,'3,000円','8%'],[290,.02,'3万円','2%']].forEach(function(r){tx(S.dl,r[0],222,r[2],'b');tx(S.dl,r[0],192-150*r[1],r[3],'A h')});
tx(S.dl,346,28,'1人あたりの売上','s','end');
S.q=tx(svg,180,262,'誤って有意になるのは？','b');S.q2=tx(svg,180,286,'5%より多い？　少ない？　5%のまま？','');
S.il=tx(svg,56,94,'売上データ','A b');
// 分布
var g=S.g=el('g',{},svg);S.hp=el('path',{'class':'li','stroke-width':1,style:'fill:var(--line)'},g);S.ht=el('path',{'class':'fd ld','fill-opacity':.6,'stroke-width':1},g);
S.nc=el('path',{'class':'lb',fill:'none','stroke-width':3},g);S.ax=el('line',{x1:8,x2:352,y1:262,y2:262,'class':'li','stroke-width':1.5},g);
S.cut=[-1.96,1.96].map(function(z){return[z,el('line',{y1:196,y2:262,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g),tx(g,0,277,z<0?'−1.96':'1.96','s')]});
S.nl=tx(g,0,0,'正規分布','B b','start');S.xl=tx(g,180,293,'差 ÷ 推定した標準誤差','s');
S.n=tx(g,350,30,'','b','end');S.e=tx(g,350,58,'','D h','end');
// 配分の帯
var c=S.c=el('g',{},svg);S.ra=el('rect',{x:10,y:16,height:16,'class':'fa','fill-opacity':.75},c);S.rb=el('rect',{y:16,height:16,style:'fill:var(--line)'},c);S.ta=tx(c,10,50,'','A b','start');S.tb=tx(c,226,50,'','b','end');
// 場面3：横＝差、縦＝推定した標準誤差（どちらも本当の標準誤差で割る）
var p=S.p=el('g',{},svg),r=H.rng(59),X=S.X=function(v){return 180+44*v},Y=S.Y=function(v){return 268-116*v};
S.ns=[100,180,320,560,1000,1800,3200,5600,10000];
S.pts=[];for(k=0;k<140;k++){var A=[[],[]];[0,1].forEach(function(u){var at=0,j=0,s1=0,s2=0;while(j<9){at+=1+Math.floor(Math.log(1-r())/Math.log(.9));while(j<9&&at>S.ns[j]){var n=S.ns[j],m=s1/n;A[u].push([m,(s2-n*m*m)/(n-1)/n]);j++}var y=r()<.8?3:30;s1+=y;s2+=y*y}});
S.pts.push(S.ns.map(function(n,j){var t=Math.sqrt(2*18.0144/n);return[(A[0][j][0]-A[1][j][0])/t,Math.sqrt(A[0][j][1]+A[1][j][1])/t]}))}
el('path',{d:'M180,268L340,'+Y(160/44/1.96)+'H352V268zM180,268L20,'+Y(160/44/1.96)+'H8V268z','class':'fd','fill-opacity':.13},p);
el('path',{d:'M180,268L340,'+Y(160/44/1.96)+'M180,268L20,'+Y(160/44/1.96),'class':'ld',fill:'none','stroke-width':1.5},p);
el('line',{x1:8,x2:352,y1:Y(1),y2:Y(1),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},p);
S.d1=el('path',{'class':'li','stroke-width':6,'stroke-linecap':'round',fill:'none'},p);S.d2=el('path',{'class':'ld','stroke-width':6.5,'stroke-linecap':'round',fill:'none'},p);
tx(p,8,22,'縦：推定した標準誤差','b','start');tx(p,346,Y(1)-8,'本当の値','s','end');S.pn=tx(p,350,22,'','b','end');
tx(p,304,258,'有意と判定','D b');tx(p,56,258,'有意と判定','D b');tx(p,180,290,'横：2群の差','s');
S.end=tx(svg,180,293,'形ではなく、人数が効く','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,W=S.W,i;
var last=t>=28.6,m=s(t,5.4,6.3)*(1-s(t,14,14.1));
// データの棒は、縮んで左上に残る
var k=.27*m+1-m;if(last)k=.27;
S.dt.setAttribute('transform','translate('+(last?8:8*m)+','+(last?24:24*m)+') scale('+k.toFixed(3)+')');
op(S.f,last?s(t,28.9,29.4):1-s(t,13.6,14));op(S.dl,s(t,.2,.9)*(1-s(t,5.2,5.6)));op(S.q,s(t,2,2.6)*(1-s(t,5.2,5.5)));op(S.q2,s(t,3,3.6)*(1-s(t,5.2,5.5)));
op(S.il,last?s(t,28.9,29.4):H.io(t,6.2,6.7,13.6,14));
var four=t>21.2&&!last,x0=four?224:180,kx=four?33:46,ky=four?380:400,X=function(z){return x0+kx*z};
op(S.g,last?s(t,28.9,29.4):H.io(t,6.1,6.7,13.6,14)+H.io(t,21.7,22.2,28.1,28.5));
var u=last?3:s(t,7.6,8.7)+s(t,9.4,10.5)+s(t,11.2,12.3),h=S.h2,E=[2,3.9,4.9,5],nn=[30,100,300,1000];
if(four){u=[0,1,2,3].reduce(function(a,j){return a+s(t,23+.95*j,23.75+.95*j)},0);h=S.h4;E=[5,5.1,5.8,7.4,13.4]}
var a=Math.min(h.length-2,Math.floor(u)),f=u-a,e=E[a]+(E[a+1]-E[a])*f+(four?0:-[.5,-.4,0][a]*4*f*(1-f)),B='',T='',lo=four?-6.44:-3.64,hi=3.64,q,y,x;
for(i=0;i<50;i++){q=(i-25)*W;if(q<lo-.01||q>hi-.01)continue;y=Math.min(210,ky*(h[a][i]+(h[a+1][i]-h[a][i])*f));x='M'+X(q).toFixed(1)+',262v'+(-y).toFixed(1)+'h'+(kx*W).toFixed(1)+'v'+y.toFixed(1)+'z';if(q<-1.97||q>1.95)T+=x;else B+=x}
S.hp.setAttribute('d',B);S.ht.setAttribute('d',T);
S.nc.setAttribute('d',H.curve(function(x){var z=(x-x0)/kx;return 262-ky*Math.exp(-z*z/2)/2.5066},X(four?-3.9:-3.7),X(3.7),90));
S.cut.forEach(function(c){c[1].setAttribute('x1',X(c[0]));c[1].setAttribute('x2',X(c[0]));c[2].setAttribute('x',X(c[0]))});
S.nl.setAttribute('x',X(1.2));S.nl.setAttribute('y',four?168:158);op(S.xl,last?0:1);
if(four){var w=10*(1+(50-10*u-1)*.44),na=500-100*u;w=216*na/1000;S.ra.setAttribute('width',w-1);S.rb.setAttribute('x',10+w);S.rb.setAttribute('width',216-w);S.ta.textContent='A '+Math.round(na)+'人';S.tb.textContent='B '+Math.round(1000-na)+'人'}
S.n.textContent=four?'':'1群 '+Math.round(nn[a]*Math.pow(nn[a+1]/nn[a],f))+'人';S.e.textContent='誤り '+e.toFixed(1)+'%';
op(S.c,four?H.io(t,21.7,22.2,28.1,28.5):0);op(S.end,s(t,29.6,30.2));
// 場面3
op(S.p,H.io(t,14.1,14.7,21,21.4));u=8*s(t,15.6,19.6);a=Math.min(7,Math.floor(u));f=u-a;B='';T='';
S.pts.forEach(function(p){var x=p[a][0]+(p[a+1][0]-p[a][0])*f,y=p[a][1]+(p[a+1][1]-p[a][1])*f,d='M'+S.X(x).toFixed(1)+','+S.Y(y).toFixed(1)+'h.01';if(Math.abs(x)>1.96*y)T+=d;else B+=d});
S.d1.setAttribute('d',B);S.d2.setAttribute('d',T);op(S.d2,T?1:0);S.pn.textContent='1群 '+(Math.round(100*Math.pow(100,u/8)/10)*10)+'人'}});
/* aria: 約32秒のアニメーション。リフト率は割る数のA群2.0%もぶれるので、標準誤差は10.4%ではなく11.4%になる。log の曲線を拡大すると直線に見え、ぶれの幅は接線の傾き倍になる。log の目盛りで作った左右対称の区間を戻すと、マイナス0.3%から44.5%になる。 */
Teaser.start({day:51,bounds:[0,5.4,13,22,29,33.5],gate:5,
captions:[
'<span class="A">A群</span>2.0%、<span class="B">B群</span>2.4%で、<span class="D">リフト率</span>は+20%。その標準誤差は「差の標準誤差÷2.0%」でいい？',
'割る数の<span class="A">2.0%も、ぶれる推定値</span>。固定して割ると、<span class="D">リフト率</span>のぶれを小さく見てしまう。',
'曲線も<b>拡大すれば直線</b>。だから log に通した<span class="D">ぶれの幅</span>は、元の幅の<b>「接線の傾き」倍</b>。',
'log の目盛りなら区間は左右対称。％に戻すと<span class="D">上側が長い</span>。割るだけの区間は、上が足りない。',
'デルタ法：曲線に通した<span class="D">ぶれ</span>は、<b>接線の傾き</b>×<span class="A">元のぶれ</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
S.sa=Math.sqrt(.02*.98/1e4)*100;S.sb=Math.sqrt(.024*.976/1e4)*100; // pt
// 場面1・2：2本の棒
var b=S.b=el('g',{},svg);
S.bar=[[2,44,'a','A','A群',S.sa],[2.4,92,'b','B','B群',S.sb]].map(function(r){tx(b,12,r[1]+5,r[4],r[3]+' b','start');
var o={y:r[1]};o.r=el('rect',{x:54,y:r[1]-15,width:100*r[0],height:30,'class':'f'+r[2],'fill-opacity':.4},b);o.t=tx(b,344,r[1]+6,r[0].toFixed(1)+'%',r[3]+' b','end');return o});
S.wb=el('line',{y1:44,y2:44,x1:54+100*(2-S.sa),x2:54+100*(2+S.sa),'class':'la','stroke-width':3},b);
var q=S.q=el('g',{},svg);tx(q,180,156,'リフト率 ＋20%','D h');S.q1=tx(q,180,196,'差の標準誤差 0.207pt ÷ 2.0% ＝ 10.4%','b');S.q2=tx(q,180,240,'これでいい？　狭すぎ？　広すぎ？','');tx(q,180,270,'どちらの群も1万人','s');
var c=S.c=el('g',{},svg);S.G=function(v){return 132+9.8*(v-10)};
el('line',{x1:S.G(10)-6,x2:S.G(30)+6,y1:212,y2:212,'class':'li','stroke-width':1.5},c);[10,20,30].forEach(function(v){tx(c,S.G(v),229,'＋'+v+'%','s')});
S.lf=tx(c,180,140,'','D h');
S.r1=el('line',{y1:176,y2:176,'class':'li','stroke-width':5,'stroke-opacity':.45,'stroke-linecap':'round'},c);S.r2=el('line',{y1:196,y2:196,'class':'ld','stroke-width':5,'stroke-opacity':.45,'stroke-linecap':'round'},c);
S.m1=el('circle',{cy:176,r:6,style:'fill:var(--sub)'},c);S.m2=el('circle',{cy:196,r:6,'class':'fd'},c);
S.g1=tx(c,12,181,'2.0%で割る','s','start');S.g2=tx(c,12,201,'','D','start');S.g2.textContent='動いたAで割る';
S.r=el('g',{},c);tx(S.r,180,262,'リフト率の標準誤差','b');tx(S.r,120,287,'10.4%','');tx(S.r,180,287,'→','');tx(S.r,240,289,'11.4%','D h');
// 場面3・5：log の曲線を θ=2% のまわりで拡大
var g=S.g=el('g',{},svg),cp=el('clipPath',{id:'tzlog'},g);el('rect',{x:56,y:12,width:296,height:226},cp);
S.bv=el('rect',{y:0,'class':'fa','fill-opacity':.25},g);S.bh=el('rect',{x:56,'class':'fd','fill-opacity':.25},g);
var w=el('g',{'clip-path':'url(#tzlog)'},g);S.tg=el('line',{'class':'ld','stroke-width':2.5,'stroke-dasharray':'7 5'},w);S.cv=el('path',{'class':'li',fill:'none','stroke-width':3.5,'stroke-opacity':.9},w);
S.pt=el('circle',{r:6,'class':'fd'},g);
el('path',{d:'M56,12V238H352','class':'li',fill:'none','stroke-width':1.5},g);
S.ha=el('line',{y1:238,y2:238,'class':'la','stroke-width':7},g);S.va=el('line',{x1:56,x2:56,'class':'ld','stroke-width':7},g);
S.xa=tx(g,0,260,'','A b');S.ya=tx(g,46,0,'','D b','end');
S.z=tx(g,68,30,'','b','start');S.ll=tx(g,344,30,'log(CVR)','b','end');S.eq=tx(g,180,287,'','b');S.eq.textContent='0.14pt × 傾き 50 ＝ 7.0%';
S.fin=tx(g,196,289,'傾き × 横の幅 ＝ 縦の幅','b');
// 場面4：log の目盛り → ％の目盛り
var d=S.d=el('g',{},svg);S.T=function(v){return 170+620*(v-Math.log(1.2))};S.U=function(l){return 170+620/1.2*(l-.2)};
S.se=Math.sqrt(.98/200+.976/240);S.lo=Math.log(1.2)-1.96*S.se;S.hi=Math.log(1.2)+1.96*S.se;
tx(d,12,28,'log(B÷A) の目盛り','b','start');tx(d,346,28,'標準誤差 0.0947','s','end');
el('line',{x1:10,x2:350,y1:76,y2:76,'class':'li','stroke-width':1.5},d);el('line',{x1:10,x2:350,y1:176,y2:176,'class':'li','stroke-width':1.5},d);
S.fan=el('path',{'class':'li','stroke-width':1.2,'stroke-opacity':.38,fill:'none'},d);var F='';for(i=0;i<=5;i++){var L=i/10;if(S.T(Math.log(1+L))>352)continue;F+='M'+(.72*S.T(Math.log(1+L))+.28*S.U(L))+',104L'+S.U(L)+',176'}S.fan.setAttribute('d',F);
[0,.2,.4].forEach(function(v){tx(d,S.T(v),94,v.toFixed(1),'s');tx(d,S.U(v),194,v?'＋'+v*100+'%':'0%','s')});
S.iv=el('line',{'class':'ld','stroke-width':6,'stroke-linecap':'round'},d);S.ic=el('circle',{r:7,cx:170,'class':'fd'},d);
S.sy=[tx(d,S.T(S.lo)+54,60,'−0.186','D b'),tx(d,S.T(S.hi)-54,60,'＋0.186','D b')];
S.o=el('g',{},d);tx(S.o,180,222,'−0.3% 〜 ＋44.5%','D h');
S.nv=el('g',{},d);el('line',{x1:S.U(-.003),x2:S.U(.403),y1:250,y2:250,'class':'li','stroke-width':5,'stroke-linecap':'round'},S.nv);el('circle',{cx:170,cy:250,r:6,style:'fill:var(--sub)'},S.nv);tx(S.nv,180,280,'割るだけ：−0.3% 〜 ＋40.3%','');
S.gap=el('rect',{x:S.U(.403),y:238,width:S.U(.445)-S.U(.403),height:24,fill:'var(--mk)'},d);d.insertBefore(S.gap,d.firstChild);S.gt=tx(d,S.U(.445)+4,255,'不足','D b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,A=function(e,o){for(var k in o)e.setAttribute(k,o[k])};
op(S.b,H.io(t,.1,.6,12.6,13));op(S.q,s(t,1.2,1.8)*(1-s(t,5.2,5.6)));op(S.q1,s(t,2.2,2.8));op(S.q2,s(t,3.4,4));
// 割る数が動く：2.0 → 2.0−SE → 2.0＋SE → 2.0
var d1=s(t,6.6,7.8),d2=s(t,8.3,9.9),d3=s(t,10.3,11),sa=S.sa,dx=-sa*d1+2*sa*d2-sa*d3,a=2+dx,l=(2.4/a-1)*100,n=(2.4-a)/2*100;
var hiR=(2.4/(2-sa*d1)-1)*100,loR=dx>0||d2>=1?(2.4/(2+(d2>=1?sa:Math.max(0,dx)))-1)*100:20,hiN=(.4+sa*d1)/2*100,loN=(.4-(d2>=1?sa:Math.max(0,dx)))/2*100,G=S.G;
S.bar[0].r.setAttribute('width',100*a);S.bar[0].t.textContent=(t>5.6?a.toFixed(2):'2.0')+'%';op(S.wb,s(t,5.5,6));
op(S.c,H.io(t,5.7,6.2,12.6,13));S.lf.textContent='リフト率 ＋'+l.toFixed(1)+'%';
A(S.r1,{x1:G(loN),x2:G(hiN)});A(S.r2,{x1:G(loR),x2:G(hiR)});S.m1.setAttribute('cx',G(n));S.m2.setAttribute('cx',G(l));op(S.r,s(t,10.8,11.4));
// log の曲線
var five=t>28.8,Z=five?1:1+7*s(t,15.2,18),kx=74*Z,ky=88*Z,cx=five?204:204,cy=118;
if(five){op(S.g,s(t,29.2,29.8))}else op(S.g,H.io(t,13.1,13.7,21.6,22));
var X=function(x){return cx+kx*(x-2)},Y=function(x){return cy-ky*Math.log(x/2)};
S.cv.setAttribute('d',H.curve(function(p){return Y(Math.max(.05,2+(p-cx)/kx))},Math.max(56,X(.2)),352,120));
var q=five?.8+1.2*s(t,30,32.3):2,h=five?.3:sa,f=five?1:s(t,18.2,18.9),v=five?1:s(t,19,19.8),sl=ky/q,px=X(q),py=Y(q);
A(S.tg,{x1:px-160,x2:px+160,y1:py+160*sl/kx,y2:py-160*sl/kx});op(S.tg,five?1:s(t,14,14.6));A(S.pt,{cx:px,cy:py});
var w=h*kx,H2=h*sl;A(S.bv,{x:px-w,width:2*w,y:py-H2,height:238-py+H2});op(S.bv,f);A(S.bh,{y:py-H2,height:2*H2,width:Math.max(1,(px+w-56)*v)});op(S.bh,v>0?1:0);
A(S.ha,{x1:px-w,x2:px+w});op(S.ha,f);A(S.va,{y1:py-H2,y2:py+H2});op(S.va,v>.9?1:0);
S.xa.setAttribute('x',px);S.xa.textContent=five?'同じ横の幅':f>.4?'2.0% ± 0.14pt':'A群のCVR 2.0%';S.ya.setAttribute('y',five?py+5:py+5);S.ya.textContent=five?'縦':'±7%';op(S.ya,five?1:s(v,.8,1));
S.z.textContent='拡大 ×'+Z.toFixed(1);op(S.z,five?0:1);S.ll.setAttribute('y',five?106:30);op(S.eq,five?0:s(t,20,20.6));op(S.fin,five?s(t,29.6,30.1):0);
// 区間を％に戻す
op(S.d,H.io(t,22.1,22.7,28.6,29));var g=s(t,22.9,23.9),k=s(t,24.4,25.8),T=S.T,U=S.U,m=Math.log(1.2);
A(S.iv,{x1:(T(m-(m-S.lo)*g))*(1-k)+U(Math.exp(S.lo)-1)*k,x2:(T(m+(S.hi-m)*g))*(1-k)+U(Math.exp(S.hi)-1)*k,y1:76+100*k,y2:76+100*k});S.ic.setAttribute('cy',76+100*k);
S.sy.forEach(function(e){op(e,s(g,.8,1))});op(S.o,s(t,25.6,26.1));op(S.nv,s(t,26.4,26.9));op(S.gap,s(t,27,27.5));op(S.gt,s(t,27,27.5))}});
/* aria: 約33秒のアニメーション。CVRと売上の2つのz値を点で打つ。相関を0から0.59に上げると、丸い雲が右上がりの楕円になり、両方が偶然有意になる角の確率が0.25%から1.2%に増える。相関は人数を増やしても消えない。2指標が逆向きに動いた点は、楕円の外に大きくはみ出す。 */
Teaser.start({day:52,bounds:[0,5.2,14,21.5,29.5,34],gate:4.8,
captions:[
'効果のない施策で、<span class="A">CVR</span>と<span class="B">売上</span>の<b>両方</b>が<span class="D">偶然で有意</span>になる確率は？　5%×5%？',
'2つの z 値は連動する。相関が上がると雲は<b>楕円</b>に伸び、<span class="D">角に落ちる確率</span>は<span style="white-space:nowrap">約5倍</span>の1.2%。',
'売上は買った人からしか出ない。だから人数を増やしても<b>連動は残り</b>、組のまま楕円の分布に近づく。',
'楕円で測ると、一緒に上がるのは<b>よくある方向</b>。<span class="D">逆に動く</span>のは、1つずつは有意でなくても<b>異常の合図</b>。',
'連動する2つの「有意」は、独立な証拠<b>2つ分ではない</b>。指標は<span class="D">組で見る</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,X=S.X=function(v){return 138+37*v},Y=S.Y=function(v){return 152-37*v},M=3.2;
var g=S.g=el('g',{},svg);
S.cr=el('g',{},g);[[0,0],[1,1],[0,1],[1,0]].forEach(function(c){el('rect',{x:c[0]?X(1.96):X(-M),y:c[1]?Y(M):Y(-1.96),width:37*1.24,height:37*1.24,style:'fill:var(--mk)','fill-opacity':.75},S.cr)});
el('path',{d:'M'+X(-M)+','+Y(0)+'H'+X(M)+'M'+X(0)+','+Y(-M)+'V'+Y(M),'class':'li','stroke-width':1.2,'stroke-opacity':.6},g);
el('path',{d:[-1.96,1.96].map(function(v){return'M'+X(v)+','+Y(-M)+'V'+Y(M)+'M'+X(-M)+','+Y(v)+'H'+X(M)}).join(''),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4',fill:'none'},g);
S.d1=el('path',{'class':'li','stroke-linecap':'round','stroke-opacity':.55,fill:'none'},g);
S.d2=el('path',{'class':'ld','stroke-width':5.5,'stroke-linecap':'round',fill:'none'},g);
tx(g,X(M)+6,Y(0)+5,'CVR の z','A b','start');tx(g,X(0),26,'売上の z','B b');tx(g,X(-1.96),286,'−1.96','s');tx(g,X(1.96),286,'1.96','s');
S.q=el('g',{},svg);[[1,1],[-1,-1],[-1,1],[1,-1]].forEach(function(c){tx(S.q,X(2.58*c[0]),Y(2.58*c[1])+7,'？','D h')});
el('rect',{x:X(-1.5),y:Y(1.1),width:111,height:80,style:'fill:var(--bg)'},S.q);tx(S.q,X(0),Y(.3),'四隅に落ちたら','b');tx(S.q,X(0),Y(-.35),'両方とも有意','b');
S.p=el('g',{},svg);tx(S.p,X(M)+6,56,'両方有意','D b','start');S.pr=tx(S.p,X(M)+6,82,'','D h','start');
S.r=el('g',{},svg);tx(S.r,X(M)+6,222,'相関','b','start');S.rho=tx(S.r,X(M)+6,248,'','h','start');S.n=tx(svg,X(M)+6,66,'','b','start');S.i=el('g',{},svg);tx(S.i,X(M)+6,108,'独立なら','s','start');tx(S.i,X(M)+6,126,'0.25%','b','start');
// 相関ρの正規乱数の組（2000組）
var r=H.rng(25);S.z=[];for(i=0;i<2000;i++){var a=Math.sqrt(-2*Math.log(1-r())),b=6.28318531*r();S.z.push([a*Math.cos(b),a*Math.sin(b)])}
// 両方が ±1.96 の外に出る確率（ρ ごとに数値積分）
function Q(x){var u=1/(1+.2316419*Math.abs(x)),p=Math.exp(-x*x/2)*.39894228*u*(.31938153+u*(-.356563782+u*(1.781477937+u*(-1.821255978+u*1.330274429))));return x>=0?p:1-p}
S.P=function(h){var c=1.959964,s=0,n=80,w=5/n,q=Math.sqrt(1-h*h);for(var i=0;i<n;i++){var x=c+w*(i+.5);s+=Math.exp(-x*x/2)*.39894228*(Q((c-h*x)/q)+Q((c+h*x)/q))*w}return 2*s};
// 1群n人のA/Bの差（売上は0円90%、3,000円8%、3万円2%）。人数を増やしながら z 値を記録
S.ns=[10,18,32,56,100,180,320,560,1000];S.w=[];r=H.rng(5);
function half(){var j=0,at=0,m=0,y=0,o=[];while(j<9){at+=1+Math.floor(Math.log(1-r())/Math.log(.9));while(j<9&&at>S.ns[j]){var n=S.ns[j];o.push([(m-.1*n)/Math.sqrt(.09*n),(y-.84*n)/Math.sqrt(18.0144*n)]);j++}m++;y+=r()<.8?3:30}return o}
for(i=0;i<700;i++){var A=half(),C=half();S.w.push(A.map(function(p,j){return[(C[j][0]-p[0])/Math.SQRT2,(C[j][1]-p[1])/Math.SQRT2]}))}
S.R=.59; // 756÷(0.3×4244)
// 楕円：z の組で Q＝一定
S.E=function(q){var d='',R=S.R,c=Math.sqrt(q);for(var i=0;i<=72;i++){var a=i*Math.PI/36,u=c*Math.cos(a),v=c*Math.sin(a);d+=(i?'L':'M')+X(u).toFixed(1)+','+Y(R*u+Math.sqrt(1-R*R)*v).toFixed(1)}return d+'z'};
S.Q=function(a,b){return(a*a-2*S.R*a*b+b*b)/(1-S.R*S.R)};
var c=S.c=el('g',{},svg);S.e1=el('path',{d:S.E(S.Q(1.8,1.8)),'class':'li',fill:'none','stroke-width':1.8},c);S.e=el('path',{'class':'fd ld','fill-opacity':.14,'stroke-width':3},c);
el('circle',{cx:X(1.8),cy:Y(1.8),r:7,style:'fill:var(--ink)'},c);el('circle',{cx:X(1.8),cy:Y(-1),r:7,'class':'fd'},c);
tx(c,X(M)+6,56,'両方 ＋1.8','b','start');S.p1=tx(c,X(M)+6,84,'','h','start');tx(c,X(M)+6,106,'p＝楕円の外','s','start');tx(c,X(M)+6,123,'に出る確率','s','start');
S.c2=el('g',{},c);tx(S.c2,X(M)+6,192,'＋1.8 と','D b','start');tx(S.c2,X(M)+6,210,'−1.0','D b','start');S.p2=tx(S.c2,X(M)+6,238,'','D h','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,i,B='',T='',x,y,d,v,M=3.2;
var w=t>=14&&t<21.5,four=t>=21.5&&t<29.4,last=t>=29.4,on5=s(t,29.6,30.2);
op(S.g,s(t,.1,.7));op(S.q,s(t,1.2,1.8)*(1-s(t,4.9,5.4)));op(S.cr,last?on5:s(t,.8,1.4)*(1-s(t,13.5,14)));
function dot(x,y){if(Math.abs(x)>M||Math.abs(y)>M)return;d='M'+X(x).toFixed(1)+','+Y(y).toFixed(1)+'h.01';if(!w&&Math.abs(x)>1.96&&Math.abs(y)>1.96)T+=d;else B+=d}
// 場面2・5：相関を上げる
var h=last?S.R:S.R*s(t,8.4,12),q=Math.sqrt(1-h*h),n=last?2000:Math.round(2000*s(t,5.6,7.6));
if(!w&&!four)for(i=0;i<n;i++)dot(S.z[i][0],h*S.z[i][0]+q*S.z[i][1]);
// 場面3：人数を増やす
var u=8*s(t,15.4,19.4),a=Math.min(7,Math.floor(u)),f=u-a;
if(w)S.w.forEach(function(p){dot(p[a][0]+(p[a+1][0]-p[a][0])*f,p[a][1]+(p[a+1][1]-p[a][1])*f)});
S.d1.setAttribute('d',B||'M0,0');S.d2.setAttribute('d',T||'M0,0');S.d1.setAttribute('stroke-width',w?4.4:3.2);
v=w?H.io(t,14.1,14.6,21,21.4):last?on5:four?0:1-s(t,13.5,14);op(S.d1,B?v:0);op(S.d2,T?v:0);
S.pr.textContent=(100*S.P(h)).toFixed(h<.45?2:1)+'%';op(S.p,last?on5:H.io(t,7.4,7.9,13.5,14));
S.rho.textContent=(w?S.R:h).toFixed(2);op(S.i,last?s(t,30.6,31.2):0);op(S.r,last?on5:H.io(t,7.8,8.3,21,21.4));
S.n.textContent='1群 '+(Math.round(Math.pow(100,u/8)*10/(u>4?10:1))*(u>4?10:1))+'人';op(S.n,H.io(t,14.3,14.8,21,21.4));
// 場面4：楕円を広げて、点に届いたところの外側の確率を読む
var q1=S.Q(1.8,1.8),q2=S.Q(1.8,-1),k=s(t,25.2,27.2),e=q1*s(t,22.7,24.4)+(q2-q1)*k,p=function(q){var z=100*Math.exp(-q/2);return'p＝'+z.toFixed(z<9.95?1:0)+'%'};
op(S.c,H.io(t,21.6,22.1,29,29.4));S.e.setAttribute('d',S.E(Math.max(.01,e)));S.p1.textContent=p(Math.min(e,q1));S.p2.textContent=p(e);op(S.c2,s(t,25,25.5));op(S.e1,k>.02?1:0)}});
/* aria: 約34秒のアニメーション。差のないA/Aテストで、累積の差を30本の線で描く。表示が独立なら線は帯の中に収まるが、ユーザーごとに率が違うと線は2倍に広がり、約33%が有意になる。1つの表示が同じ人の表示20個を連れているからで、ユーザーごとの残差から標準誤差を作ると5%に戻る。 */
Teaser.start({day:53,bounds:[0,5,14,22,29.5,34],gate:4.6,
captions:[
'差のない A/A テストで CTR を比べる。<span class="A">表示1回を独立な1件</span>と数えて検定すると、<span class="D">有意</span>になるのは何%？',
'<span class="A">表示が独立</span>なら帯に収まる。実際は同じ人の反応が似るので線が暴れ、<span style="white-space:nowrap">約<b>33%</b></span>が<span class="D">有意</span>に。',
'表示を1つ選ぶと、<span class="B">持ち主</span>の表示は平均21回。<b>仲間を20個</b>連れているので、独立な1件ではない。',
'<span class="B">ユーザーごとの残差</span>から標準誤差を作ると、正しく2倍になり、有意率は<b>5%</b>に戻る。',
'独立なのは<span class="A">表示</span>ではなく<span class="B">ユーザー</span>。CTR は<b>比率指標</b>として、ユーザー単位で誤差を測る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k;
// 10人・計100表示（平均10、分散110）
var N=S.N=[37,19,13,9,8,6,3,3,1,1],own=[];N.forEach(function(n,u){for(j=0;j<n;j++)own.push([u,j])});
var r=H.rng(8),ord=[];for(i=0;i<100;i++)ord.push(i);for(i=99;i>0;i--){j=Math.floor(r()*(i+1));k=ord[i];ord[i]=ord[j];ord[j]=k}
S.own=own;S.ord=ord;
S.D=el('path',{'class':'la','stroke-width':6.2,'stroke-linecap':'round',fill:'none'},svg);S.D2=el('path',{'class':'lb','stroke-width':6.8,'stroke-linecap':'round',fill:'none'},svg);S.D1=el('circle',{r:5.5,'class':'fd'},svg);
S.q=el('g',{},svg);tx(S.q,96,30,'A','b');tx(S.q,264,30,'A（同じ画面）','b');tx(S.q,180,214,'本当の差は 0','b');tx(S.q,180,250,'5%？　それとも？','D h');tx(S.q,180,280,'標準誤差は √(p(1−p)/総表示数) で計算','s');
S.Dq=el('path',{'class':'la','stroke-width':6.2,'stroke-linecap':'round',fill:'none'},S.q);
// A/Aテスト30回：1群320人。N は平均10・分散110の幾何型、率は平均5%・級内相関0.15のベータ分布
var g=S.g=el('g',{},svg),U=320,R=.05,sd=Math.sqrt(2*U*10*R*(1-R));S.SY=23;S.X=function(u){return 14+u*7.6};
function gam(a){var v=0,k=a;while(k>1){v-=Math.log(1-r());k--}for(;;){var x=Math.pow(r(),1/k),y=Math.pow(r(),1/(1-k));if(x+y<=1){return v-Math.log(1-r())*x/(x+y)}}}
function sim(seed,dep){r=H.rng(seed);var o=[];for(var t=0;t<30;t++){var p=[0],d=0;for(var i=1;i<=U;i++){[1,-1].forEach(function(e){var n=Math.floor(Math.log(1-r())/Math.log(10/11)),q=R,c=0,j;if(dep){var a=gam(.17/.6),b=gam(5.383333);q=a/(a+b)}for(j=0;j<n;j++)if(r()<q)c++;d+=e*(c-R*n)});if(i%8===0)p.push(d/sd)}o.push(p)}return o}
S.a=sim(10,0);S.b=sim(10,1);
S.cone=function(m){var a='',b='',i,v;for(i=0;i<=40;i++){v=1.96*m*S.SY*Math.sqrt(i/40);a+=(i?'L':'M')+(14+7.6*i).toFixed(1)+','+(150-v).toFixed(1);b='L'+(14+7.6*i).toFixed(1)+','+(150+v).toFixed(1)+b}return a+b+'z'};
S.wb=el('path',{d:S.cone(2),'class':'fb lb','fill-opacity':.14,'stroke-width':2.5},g);S.bd=el('path',{d:S.cone(1),'class':'fa la','fill-opacity':.16,'stroke-width':2,'stroke-dasharray':'5 4'},g);
el('line',{x1:14,x2:318,y1:150,y2:150,'class':'li','stroke-width':1.2},g);
S.L=el('path',{'class':'li','stroke-width':1.4,'stroke-opacity':.75,fill:'none'},g);S.Lo=el('path',{'class':'ld','stroke-width':1.8,fill:'none'},g);
S.t1=tx(g,14,24,'','b','start');S.cd=tx(g,14,44,'1人平均10表示、級内相関0.15','s','start');S.c=tx(g,346,28,'','D h','end');S.xl=tx(g,14,290,'横：ユーザーを足していく　縦：クリックの差の累積','s','start');
S.bl=tx(g,14,272,'','A b','start');S.wl=tx(g,14,48,'ユーザー単位の帯：2倍の幅','B b','start');
// 場面3
var h=S.h=el('g',{},svg);S.ht=tx(h,14,26,'10人の100表示（1行＝1人、平均10回）','b','start');S.hn=tx(h,346,226,'','B h','end');S.hs=tx(h,346,204,'持ち主の表示数の平均','s','end');S.he=tx(h,180,258,'分散：1 ＋ 0.15×20 ＝ 4倍','b');S.hf=tx(h,180,284,'標準誤差は 2倍','h');
// 場面4：表示数とクリック数
var c=S.f=el('g',{},svg),V=S.V=function(n){return 34+7.6*n},Wy=S.Wy=function(y){return 186-4.1*y};r=H.rng(12);
var pt=[3,6,9,13,17,20,24,28,32,36],e=[1.5,-3.2,4.6,-5.4,8,-6.5,-9,11.5,9.5,-11];k=0;e.forEach(function(v){k+=v});e=e.map(function(v){return v-k/10});
el('path',{d:'M34,20V186H342','class':'li',fill:'none','stroke-width':1.5},c);el('line',{x1:34,y1:186,x2:V(39),y2:Wy(39*.72),'class':'li','stroke-width':2.5},c);
tx(c,342,204,'1人の表示数','s','end');tx(c,42,28,'1人のクリック数','s','start');tx(c,V(30),178,'直線の傾き＝CTR','b');
S.res=pt.map(function(n,i){var y=n*.72,l=el('line',{x1:V(n),x2:V(n),y1:Wy(y),'class':'lb','stroke-width':3.5,'stroke-opacity':.65},c);el('circle',{cx:V(n),cy:Wy(y+e[i]),r:5.5,'class':'fb'},c);return[l,Wy(y),Wy(y+e[i])]});
S.rl=tx(c,V(36)+8,Wy(18),'残差','B b','start');
S.f2=el('g',{},c);tx(S.f2,14,232,'標準誤差','b','start');S.se=el('rect',{x:86,y:220,height:15,'class':'fb'},S.f2);S.sx=tx(S.f2,0,233,'','B b','start');el('line',{x1:196,x2:196,y1:215,y2:240,'class':'li','stroke-width':2},S.f2);tx(S.f2,196,211,'表示単位の式','s');tx(S.f2,14,272,'有意率','b','start');S.fr=tx(S.f2,86,274,'','D h','start');
tx(S.f2,346,272,'√(残差²の合計) ÷ 総表示数','s','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,d='',x,y;
op(S.q,s(t,.1,.7)*(1-s(t,4.7,5.1)));for(i=0;i<200;i++)if(i<200*s(t,.4,2.4)||0)d+='M'+((i%2?219:51)+10*((i>>1)%10)).toFixed(0)+','+(50+14*Math.floor((i>>1)/10))+'h.01';S.Dq.setAttribute('d',d||'M0,0');
var last=t>=29.4;
// 線を伸ばす
op(S.g,last?s(t,29.6,30.2):H.io(t,5.1,5.6,13.6,14));
var two=last||t>=9,P=two?S.b:S.a,u=last?40:40*(two?s(t,9.4,12):s(t,5.6,8)),I='',O='',m=last&&t>31?2:1,n=0,ju=Math.floor(u),en=u>39.9;
P.forEach(function(p){var d='',j;for(j=0;j<=ju;j++)d+=(j?'L':'M')+(14+7.6*j).toFixed(1)+','+(150-S.SY*p[j]).toFixed(1);if(ju<40)d+='L'+(14+7.6*u).toFixed(1)+','+(150-S.SY*(p[ju]+(p[ju+1]-p[ju])*(u-ju))).toFixed(1);if(en&&Math.abs(p[40])>1.96*m){O+=d;n++}else I+=d});
S.L.setAttribute('d',I||'M0,0');S.Lo.setAttribute('d',O||'M0,0');var fd=two&&!last?s(t,9,9.4):last?1:1-s(t,8.7,9);op(S.L,fd);op(S.Lo,O?fd:0);
S.t1.textContent=last?'':two?'実際：同じ人の反応は似る':'表示が独立なら';op(S.t1,fd);op(S.cd,two&&!last?fd:0);S.c.textContent='30回中 '+n+'回';op(S.c,en?fd:0);S.bl.textContent='帯＝表示単位で計算した ±1.96';
op(S.wb,last?s(t,30.8,31.4):0);op(S.wl,last?s(t,30.8,31.4):0);
// 100表示を1つずつ選び、持ち主の表示数を平均する
var on=H.io(t,14.1,14.6,21.5,21.9);d='';var m1=s(t,14.6,15.8),w=99.99*s(t,16.2,19),c=S.own[S.ord[Math.floor(w)]],z=0;
S.own.forEach(function(o,i){d+='M'+(80+22*(i%10)+(20+9*o[1]-80-22*(i%10))*m1).toFixed(1)+','+(50+15*Math.floor(i/10)+(16*o[0]-15*Math.floor(i/10))*m1).toFixed(1)+'h.01'});
S.D.setAttribute('d',d);op(S.D,on);d='';for(i=0;i<S.N[c[0]];i++)d+='M'+(20+9*i)+','+(50+16*c[0])+'h.01';S.D2.setAttribute('d',d);var run=t>16.1&&t<19.2;op(S.D2,run?on:0);
S.D1.setAttribute('cx',20+9*c[1]);S.D1.setAttribute('cy',50+16*c[0]);op(S.D1,run?on:0);
for(i=0;i<=w;i++)z+=S.N[S.own[S.ord[i]][0]];z/=Math.floor(w)+1;S.hn.textContent=z.toFixed(0)+'回';
op(S.h,on);op(S.hn,s(t,16.1,16.4));op(S.hs,s(t,16.1,16.4));op(S.he,s(t,19.4,19.9));op(S.hf,s(t,20.1,20.6));
// 残差から標準誤差
op(S.f,H.io(t,22,22.5,29,29.4));S.res.forEach(function(r,i){var k=s(t,23+.12*i,23.7+.12*i);r[0].setAttribute('y2',r[1]+(r[2]-r[1])*k)});op(S.rl,s(t,24.6,25));
var k=1+s(t,25.8,27.6);op(S.f2,s(t,25,25.5));S.se.setAttribute('width',110*k);S.sx.setAttribute('x',92+110*k);S.sx.textContent='×'+k.toFixed(1);
var q=.98*k,v=1/(1+.2316419*q);S.fr.textContent=(200*Math.exp(-q*q/2)*.39894228*v*(.31938153+v*(-.356563782+v*(1.781477937+v*(-1.821255978+v*1.330274429))))).toFixed(0)+'%'}});
/* aria: 約33秒のアニメーション。平均25件、100件、225件の店の件数の山は右ほど幅が広いが、目盛りを√件数に縮めると3つとも同じ幅0.5にそろう。√の目盛りで見ると、100件の店の130件と1万件の店の10300件は、どちらも標準偏差の約3倍の増加で、同じくらい珍しい。 */
Teaser.start({day:54,bounds:[0,5.6,14,21,28.4,33],gate:5.2,
captions:[
'1日平均<span class="A">100件の店</span>が130件、<span class="B">1万件の店</span>が10300件。ポアソン分布なら、珍しいのはどちら？',
'件数のままだと、大きい店ほど<span class="D">ぶれ</span>が広い。目盛りを<b>√件数</b>に縮めると、<span class="D">どの店も約0.5</span>。',
'大きい店は<b>ぶれが大きい</b>。その分だけ<b>√が強く縮める</b>。長方形の<span class="D">面積はいつも0.5</span>。',
'√で並べれば、大小の店を同じ幅で見張れる。<span class="A">130件</span>も<span class="B">10300件</span>も、珍しさは<b>ほぼ同じ</b>。',
'<b>√件数にすると、店の大小が消える。</b><span class="D">ぶれ</span>はどこでも約0.5。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 場面1：増えた割合（240px＝ふだんの件数）
var q=S.q=el('g',{},svg);
S.row=[[74,'ふだん100件 → 130件',.3,'30%増','A','a'],[164,'ふだん1万件 → 10300件',.03,'3%増','B','b']].map(function(r){var g=el('g',{},q);
tx(g,14,r[0]-16,r[1],r[4]+' b','start');el('rect',{x:14,y:r[0],width:240,height:30,'class':'f'+r[5],'fill-opacity':.25},g);
var o={g:g,w:240*r[2],r:el('rect',{x:254,y:r[0],height:30,'class':'fd'},g)};o.t=tx(g,346,r[0]-14,r[3],'D h','end');return o});
S.ask=el('g',{},q);tx(S.ask,180,244,'めったにない日なのは？','b');tx(S.ask,180,272,'30%増の店？　3%増の店？　同じくらい？','');
// 目盛り m=0 は件数、m=1 は√件数
var P=S.P=function(x,m){return 14+(1-m)*1.17*x+m*20*Math.sqrt(x)},D=function(x,m){return (1-m)*1.17+m*10/Math.sqrt(x)};
var pmf=function(x,u){return Math.exp(x*Math.log(u/x)+x-u-.5*Math.log(2*Math.PI*x)-1/(12*x))};
S.bell=function(u,m,b,k){var a=u-3.6*Math.sqrt(u),z=u+3.8*Math.sqrt(u),d='',i,x;for(i=0;i<=44;i++){x=a+(z-a)*i/44;d+=(i?'L':'M')+P(x,m).toFixed(1)+','+(b-k*pmf(x,u)/D(x,m)).toFixed(1)}return d+'z'};
S.tick=function(m,b){var d='M'+P(0,m).toFixed(1)+','+b+'H'+P(285,m).toFixed(1),i;for(i=0;i<=28;i++)d+='M'+P(10*i,m).toFixed(1)+','+b+'v'+(i%10?6:11);return d};
S.U=[25,100,225];
function ruler(p){var o={g:el('g',{},p)};o.b=S.U.map(function(){return el('path',{'class':'li',style:'fill:var(--line)','fill-opacity':.6,'stroke-width':1.8},o.g)});
o.t=el('path',{'class':'li',fill:'none','stroke-width':1.4},o.g);o.s=S.U.map(function(){return el('line',{'class':'ld','stroke-width':6,'stroke-linecap':'butt'},o.g)});
o.n=S.U.map(function(u){return [tx(o.g,0,0,'平均'+u,'s'),tx(o.g,0,0,'±'+Math.sqrt(u),'D h'),tx(o.g,0,0,'±0.5','D h')]});return o}
S.r1=ruler(svg);S.r2=ruler(svg);
S.ti=[tx(svg,346,30,'目盛り：件数','b','end'),tx(svg,346,30,'目盛り：√件数','b','end')];S.sd=tx(svg,14,284,'太い帯＝±1標準偏差（ぶれ）','s','start');
// 場面3：ぶれ×縮み方の長方形
var c=S.c=el('g',{},svg);S.RX=function(s){return 40+13*s};S.RY=function(g){return 226-1650*g};
el('path',{d:H.curve(function(x){return S.RY(.5/((x-40)/13))},S.RX(4.6),S.RX(23),60),'class':'li',fill:'none','stroke-width':1.6,'stroke-dasharray':'4 4'},c);
S.re=el('path',{'class':'fd ld','fill-opacity':.25,'stroke-width':2},c);el('path',{d:'M40,40V226H346','class':'li',fill:'none','stroke-width':1.5},c);
S.ra=tx(c,0,0,'0.5','D h');S.ru=tx(c,346,36,'','h','end');S.rw=tx(c,0,247,'','b');S.rh=tx(c,346,62,'','b','end');
S.rs=tx(c,180,282,'横：件数のぶれ　縦：√で縮む割合','s');
// 場面4：√件数の管理図
var k=S.k=el('g',{},svg),r=H.rng(223),a=[],b=[],n;S.CY=function(v){return 172-72*v};S.CX=function(i){return 24+24.5*i};
for(i=0;i<12;i++){n=0;var z=-Math.log(1-r());while(z<100){n++;z-=Math.log(1-r())}a.push(Math.sqrt(n)-10);
b.push(Math.sqrt(Math.round(1e4+100*Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())))-100)}
a.push(Math.sqrt(130)-10);b.push(Math.sqrt(10300)-100);
el('rect',{x:10,y:S.CY(1),width:340,height:144,style:'fill:var(--line)','fill-opacity':.6},k);el('line',{x1:10,x2:350,y1:S.CY(0),y2:S.CY(0),'class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},k);
tx(k,14,92,'±1（標準偏差の2倍）','s','start');tx(k,14,264,'縦：√件数 − ふだんの√件数　横：日','s','start');
S.ln=[[a,'a',-4],[b,'b',4]].map(function(o){var l=el('path',{'class':'l'+o[1],fill:'none','stroke-width':1.6,'stroke-opacity':.55},k);
return{v:o[0],dx:o[2],l:l,p:o[0].map(function(v,i){return el('circle',{cx:S.CX(i)+o[2],cy:S.CY(v),r:i===12?7:3.6,'class':'f'+o[1]},k)})}});
S.kl=[tx(k,304,34,'130件：＋1.40','A b','end'),tx(k,304,56,'10300件：＋1.49','B b','end')];
S.kz=tx(k,180,288,'どちらも標準偏差 0.5 の約3倍','b');
S.et=[tx(svg,14,30,'件数','b','start'),tx(svg,14,184,'√件数','b','start')];
return S},
render:function(S,t,H){var s=H.seg,op=H.op,f=t>28.2,e=s(t,28.8,29.5);
op(S.q,1-s(t,5.5,5.9));S.row.forEach(function(o,i){var a=.3+1.5*i;op(o.g,s(t,a,a+.5));o.r.setAttribute('width',(o.w*s(t,a+.6,a+1.3)).toFixed(1));op(o.t,s(t,a+.9,a+1.4))});op(S.ask,s(t,3.6,4.2));
var set=function(o,m,b,k,hi){S.U.forEach(function(u,i){var q=Math.sqrt(u),x=S.P(u,m);o.b[i].setAttribute('d',S.bell(u,m,b,k));
o.s[i].setAttribute('x1',S.P(u-q,m).toFixed(1));o.s[i].setAttribute('x2',S.P(u+q,m).toFixed(1));o.s[i].setAttribute('y1',b-4);o.s[i].setAttribute('y2',b-4);
o.n[i].forEach(function(w,j){w.setAttribute('x',x.toFixed(1));w.setAttribute('y',b+(j?hi:27))});op(o.n[i][0],f?0:1);op(o.n[i][1],1-s(m,.1,.4));op(o.n[i][2],s(m,.6,.9))});o.t.setAttribute('d',S.tick(m,b))};
var m=f?1:s(t,8.6,11.8);
set(S.r1,m,f?248:206,f?1250:1700,f?32:52);set(S.r2,0,122,f?1050:1,32);
op(S.r1.g,f?e:H.io(t,5.8,6.4,13.7,14));op(S.r2.g,f?e:0);
S.r1.s.concat(S.r2.s).forEach(function(l){op(l,f?1:s(t,6.8,7.4))});
op(S.sd,H.io(t,6.8,7.4,13.7,14));op(S.ti[0],H.io(t,5.8,6.4,8.7,9.2));op(S.ti[1],H.io(t,10.6,11.2,13.7,14));
// 長方形
op(S.c,H.io(t,14.2,14.8,20.7,21));var g=5+15*s(t,15.6,19.2),x=S.RX(g),y=S.RY(.5/g);
S.re.setAttribute('d','M40,226H'+x.toFixed(1)+'V'+y.toFixed(1)+'H40z');S.ra.setAttribute('x',((40+x)/2).toFixed(1));S.ra.setAttribute('y',((226+y)/2+7).toFixed(1));
S.ru.textContent='平均 '+Math.round(g*g)+'件の店';S.rw.textContent='ぶれ ±'+Math.round(g);S.rw.setAttribute('x',Math.max(78,(40+x)/2).toFixed(1));S.rh.textContent='√で 1/'+Math.round(2*g)+' に縮む';
// 管理図
op(S.k,H.io(t,21.2,21.7,28.1,28.4));var w=12*s(t,21.6,25);
S.ln.forEach(function(o){var d='',i;o.p.forEach(function(p,i){op(p,s(w,i-.35,i))});for(i=0;i<=12&&i<=w+.001;i++)d+=(i?'L':'M')+(S.CX(i)+o.dx).toFixed(1)+','+S.CY(o.v[i]).toFixed(1);
if(i<=12){var u=w-i+1;d+='L'+(S.CX(i-1+u)+o.dx).toFixed(1)+','+S.CY(o.v[i-1]+(o.v[i]-o.v[i-1])*u).toFixed(1)}o.l.setAttribute('d',d)});
S.kl.forEach(function(l,i){op(l,s(t,25+.4*i,25.5+.4*i))});op(S.kz,s(t,26,26.6));
S.et.forEach(function(l){op(l,f?e:0)})}});
/* aria: 約33秒のアニメーション。選択率を20%から50%へ動かすと、放物線 p(1−p) の頂上で傾きが0になり、指標のぶれは0.024から0.0035へつぶれる。人数を100倍にすると、斜面ではぶれが10分の1、頂上では100分の1になり、頂上での分布は正規ではなくχ²になる。 */
Teaser.start({day:55,bounds:[0,5.6,13.6,20.8,28.4,33],gate:5.2,
captions:[
'二択の<span class="A">選択率 p̂</span> から<span class="D">指標 p̂(1−p̂)</span> を計算。人数を100倍にすると、指標のぶれは何分の1？',
'<span class="A">p̂</span> は同じようにぶれるのに、<b>頂上</b>に近づくと傾きが0になり、<span class="D">指標のぶれ</span>がつぶれていく。',
'<span class="A">横のずれ</span>が1/10なら、斜面では<span class="D">縦も1/10</span>。頂上では2乗で効いて、<span class="D">1/100</span>。',
'50:50に分けた1万人の<span class="D">ずれの量</span>は、谷底が0。偶然で3.84を超えるのは5%だけなのに、結果は4.00。',
'傾きがあれば<b>1/√n</b> で縮み、正規分布。<b>傾きが0なら1/n</b> で縮み、<span class="D">χ²分布</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,g;
// 標準正規の分位点40個
var qn=function(p){var a=-5,b=5,m,k;for(k=0;k<40;k++){m=(a+b)/2;var z=0,h=m/40,j;for(j=0;j<40;j++)z+=Math.exp(-Math.pow((j+.5)*h,2)/2)*h;if(.5+z/2.50663<p)a=m;else b=m}return a};
S.z=[];for(i=0;i<40;i++)S.z.push(qn((i+.5)/40));
var r=H.rng(5);S.j=S.z.map(function(){return r()});S.j2=S.z.map(function(){return r()});
// 場面1
var q=S.q=el('g',{},svg);tx(q,14,38,'100人のときの、指標のぶれ','b','start');
S.b0=el('rect',{x:14,y:50,height:26,'class':'fd'},q);
S.g=[[128,'1万人なら、10分の1？',32],[186,'それとも、100分の1？',3.2]].map(function(a){var o={g:el('g',{},q),w:a[2]};
tx(o.g,14,a[0],a[1],'b','start');el('rect',{x:14,y:a[0]+12,width:320,height:20,'class':'li',fill:'none','stroke-width':1.2,'stroke-dasharray':'4 4'},o.g);o.r=el('rect',{x:14,y:a[0]+12,height:20,'class':'fd'},o.g);return o});
S.ask=tx(q,180,264,'本当の選択率が20%でも50%でも、同じ？','b');
// 場面2：放物線の丘
g=S.h=el('g',{},svg);var X=S.X=function(p){return 20+225*p},Y=S.Y=function(v){return 244-740*v};
el('path',{d:H.curve(function(x){var p=(x-20)/225;return Y(p*(1-p))},20,245,80),'class':'li',fill:'none','stroke-width':3},g);
el('line',{x1:20,x2:245,y1:244,y2:244,'class':'li','stroke-width':1.4},g);S.tl=el('line',{'class':'li','stroke-width':1.6,'stroke-dasharray':'5 4'},g);
var dots=function(c,o){return S.z.map(function(){return el('circle',{r:3.4,'class':c,'fill-opacity':o},g)})};S.d1=dots('fa',.5);S.d2=dots('fd',.45);S.d3=dots('fd',.45);
el('line',{x1:266,x2:266,y1:Y(.25)-6,y2:244,'class':'li','stroke-width':1.2},g);
tx(g,350,38,'指標 p̂(1−p̂)','D b','end');S.pt=tx(g,0,286,'','A b');tx(g,350,206,'指標のぶれ','b','end');S.sd=tx(g,350,232,'','D h','end');tx(g,14,30,'100人ずつ、40回の調査','s','start');
// 場面3：横を1/10に縮める
g=S.m=el('g',{},svg);S.C=[92,268];
S.pn=S.C.map(function(c,i){var o={};tx(g,c,62,i?'頂上（50%）':'斜面（20%）','b');
el('rect',{x:c-52,y:i?92:92,width:104,height:i?52:104,'class':'li',fill:'none','stroke-width':1.2,'stroke-dasharray':'4 4'},g);
o.r=el('rect',{'class':'fd ld','fill-opacity':.35,'stroke-width':1.5},g);
el('path',{d:i?H.curve(function(x){return 92+52*Math.pow((x-c)/52,2)},c-72,c+72,40):'M'+(c-68)+',212L'+(c+68)+',76','class':'li',fill:'none','stroke-width':3},g);
o.a=el('line',{y1:216,y2:216,'class':'la','stroke-width':6},g);o.n=tx(g,c,248,'','D h');o.e=tx(g,c,271,i?'100分の1':'10分の1','D b');return o});
S.n=tx(g,180,30,'','h');tx(g,180,221,'横','A b');tx(g,180,247,'縦','D b');tx(g,180,293,'図は、100人のときの箱の大きさをそろえて描いた','s');
// 場面4：谷底から測る
g=S.v=el('g',{},svg);var L=function(x){return x>0?x*Math.log(2*x):0};S.G=function(a){var x=a/1e4;return 2e4*(L(x)+L(1-x))};
S.VX=function(a){return 180+1.08*(a-5000)};S.VY=function(v){return 246-20*v};
el('rect',{x:14,y:76,width:332,height:S.VY(3.841)-76,style:'fill:var(--mk)','fill-opacity':.55},g);
el('path',{d:H.curve(function(x){return S.VY(S.G(5000+(x-180)/1.08))},36,324,80),'class':'li',fill:'none','stroke-width':3},g);
tx(g,180,S.VY(3.841)-7,'3.84 を超えるのは5%','');
S.vd=S.z.map(function(z){return el('circle',{r:3.6,'class':'fa','fill-opacity':.45,cx:S.VX(5000+50*z),cy:S.VY(S.G(5000+50*z))},g)});
S.vb=el('circle',{r:8,'class':'fd'},g);S.vl=el('line',{'class':'ld','stroke-width':3},g);
S.vt=tx(g,14,32,'','b','start');S.vn=tx(g,14,60,'','D h','start');tx(g,346,32,'小さい点＝50:50での40回','s','end');
tx(g,S.VX(5000),272,'5000人','s');tx(g,S.VX(5100),272,'5100人','s');tx(g,S.VX(4900),272,'4900人','s');tx(g,180,291,'A群の人数（1万人中）','s');
// 場面5
g=S.f=el('g',{},svg);var fx=function(p){return 14+186*p},fy=function(v){return 240-660*v};
el('path',{d:H.curve(function(x){var p=(x-14)/186;return fy(p*(1-p))},14,200,80),'class':'li',fill:'none','stroke-width':3},g);el('line',{x1:14,x2:200,y1:240,y2:240,'class':'li','stroke-width':1.4},g);
el('line',{x1:fx(.5)-40,x2:fx(.5)+40,y1:fy(.25),y2:fy(.25),'class':'ld','stroke-width':3},g);var k=.6*660/186;el('line',{x1:fx(.2)-20,x2:fx(.2)+20,y1:fy(.16)+20*k,y2:fy(.16)-20*k,'class':'ld','stroke-width':3},g);
[.2,.5].forEach(function(p){el('circle',{cx:fx(p),cy:fy(p*(1-p)),r:7,'class':'fd'},g);tx(g,fx(p),260,100*p+'%','s')});
var kai=function(x){return Math.exp(-x/2)/Math.sqrt(6.2832*x)},d='M226,112V52',v;for(i=0;i<=60;i++){v=.12+i*.09;d+='L'+(226+21*v).toFixed(1)+','+(112-54*kai(v)).toFixed(1)}
el('path',{d:d+'V112z','class':'fd ld','fill-opacity':.25,'stroke-width':2},g);tx(g,284,36,'頂上：χ²分布','D b');tx(g,284,134,'100倍で 1/100','b');
d='M226,226';for(i=0;i<=60;i++){v=-3+i*.1;d+='L'+(285+19*v).toFixed(1)+','+(226-56*Math.exp(-v*v/2)).toFixed(1)}
el('path',{d:d+'H226z','class':'fd ld','fill-opacity':.25,'stroke-width':2},g);tx(g,284,162,'斜面：正規分布','D b');tx(g,284,248,'100倍で 1/10','b');
tx(g,180,288,'指標のぶれの形と、人数100倍での縮み方','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,A=function(e,o){for(var k in o)e.setAttribute(k,typeof o[k]=='number'?o[k].toFixed(2):o[k])};
op(S.q,1-s(t,5.5,5.9));A(S.b0,{width:320*s(t,.3,1.1)});S.g.forEach(function(o,i){var a=1.4+.9*i;op(o.g,s(t,a,a+.4));A(o.r,{width:320+(o.w-320)*s(t,a+.4,a+1.3)})});op(S.ask,s(t,3.6,4.2));
// 丘：真の選択率を20%→50%
op(S.h,H.io(t,5.8,6.4,13.3,13.6));var p=.2+.3*s(t,8,11.6),se=Math.sqrt(p*(1-p)/100),b=Math.pow(1-p,100),m=0,v=0,k,x;
for(k=0;k<=100;k++){x=k/100*(1-k/100);m+=b*x;v+=b*x*x;b*=(100-k)/(k+1)*p/(1-p)}
S.sd.textContent=Math.sqrt(v-m*m).toFixed(4);S.pt.textContent='真の選択率 '+Math.round(100*p)+'%';A(S.pt,{x:Math.max(74,S.X(p))});
var u=s(t,6.6,7.6),gr=(1-2*p)*740/225;A(S.tl,{x1:S.X(p)-38,x2:S.X(p)+38,y1:S.Y(p*(1-p))+38*gr,y2:S.Y(p*(1-p))-38*gr});op(S.tl,s(t,7.4,7.9));
S.z.forEach(function(z,i){var w=p+z*se,y=S.Y(w*(1-w));A(S.d1[i],{cx:S.X(w),cy:251+13*S.j[i]});A(S.d2[i],{cx:S.X(w),cy:y});op(S.d2[i],u);A(S.d3[i],{cx:S.X(w)+(274+66*S.j2[i]-S.X(w))*u,cy:y});op(S.d3[i],u>0?1:0)});
// 縮み方
op(S.m,H.io(t,13.8,14.4,20.5,20.8));var n=100*Math.pow(100,s(t,15.2,18.4)),w=10/Math.sqrt(n);S.n.textContent=Math.round(n)+'人';
S.pn.forEach(function(o,i){var c=S.C[i];A(o.r,{x:c-52*w,width:104*w,y:i?92:144-52*w,height:i?52*w*w:104*w});A(o.a,{x1:c-52*w,x2:c+52*w});o.n.textContent=i?(Math.SQRT2/4/n).toFixed(n>2000?6:4):(.24/Math.sqrt(n)).toFixed(n>2000?4:3);op(o.e,s(t,18.5,19.1))});
// 谷
op(S.v,H.io(t,21,21.5,28.1,28.4));S.vd.forEach(function(e,i){op(e,s(t,21.6+.03*S.j[i]*40,21.9+.03*S.j[i]*40))});
var a=5000+100*s(t,24,26.2),h=S.G(a);A(S.vb,{cx:S.VX(a),cy:S.VY(h)});A(S.vl,{x1:S.VX(a),x2:S.VX(a),y1:246,y2:S.VY(h)});k=s(t,23.4,23.9);op(S.vb,k);op(S.vl,k);op(S.vt,k);op(S.vn,k);
S.vt.textContent='A '+Math.round(a)+'人 : B '+(10000-Math.round(a))+'人';S.vn.textContent='ずれの量 '+h.toFixed(2);
op(S.f,s(t,28.7,29.4))}});
/* aria: 約33秒のアニメーション。表示時間1000件から中央値と95%点を推定することを300回くり返すと、中央値は狭くそろい、95%点は約4.4倍広く散らばる。拡大すると、95%点のまわりはデータがまばらで、境目が数件ずれるだけで値が大きく動く。 */
Teaser.start({day:56,bounds:[0,5.6,13.4,21.2,28.6,33],gate:5.2,
captions:[
'表示時間1000件から<span class="A">中央値</span>と<span class="D">95%点</span>を推定。同じ1000件なら、標準誤差もほぼ同じ？',
'1000件を集め直すたびに、推定値を積む。<span class="D">95%点</span>のぶれは、<span class="A">中央値</span>の<span style="white-space:nowrap"><b>約4.4倍</b>。</span>',
'境目の順位がずれる件数は、<span class="D">95%点</span>のほうが少ない。でも<b>データがまばら</b>なので、秒では大きく動く。',
'毎時1000件、中身はずっと同じ。それでも<span class="B">99%点</span>（p99）は、悪化や改善に見えるほど動く。',
'分位点の精度を左右するのは、<b>その場所のデータの密度</b>。<span class="D">まばらな裾ほど、大きくぶれる</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,g,X=S.X=function(v){return 14+92*v},ln2=Math.log(2),q95=Math.log(20);
// 指数乱数1000件ずつから出した標本分位点（1/1000秒単位、36進3桁）。計算を軽くするため結果だけを置く。種は H.rng(127) と H.rng(65)
var un=function(s){return s.match(/.{3}/g).map(function(c){return parseInt(c,36)/1000})};
var den=function(b,h){return H.curve(function(x){return b-h*Math.exp(-(x-14)/92)},14,348,70)};
// 場面1・5：密度の曲線
g=S.c=el('g',{},svg);el('path',{d:den(196,140)+'V196H14z','class':'li',style:'fill:var(--line)','fill-opacity':.6,'stroke-width':2},g);
S.v=[[ln2,'a'],[q95,'d']].map(function(o){return el('line',{x1:X(o[0]),x2:X(o[0]),y1:196,'class':'l'+o[1],'stroke-width':4},g)});
S.vn=[tx(g,X(ln2),218,'中央値','A b'),tx(g,X(q95),218,'95%点','D b')];
S.q=el('g',{},svg);tx(S.q,346,34,'表示時間の分布（平均1秒の指数分布）','s','end');tx(S.q,X(ln2)+12,189,'右に500件','','start');tx(S.q,350,160,'右に50件','','end');
S.ask=el('g',{},svg);tx(S.ask,180,254,'推定のぶれは、何倍ちがう？','b');tx(S.ask,180,282,'ほぼ同じ？　2倍？　もっと？','');
// 場面2：300回くり返す
S.e=['0jo0j10j80hy0iu0jo0js0j60im0ho0j20jf0ii0jg0g80ip0j30i00jr0i40iq0ia0jz0ix0ig0jm0ji0k70jw0j80k90ip0k30js0ha0j30je0ii0il0hm0ih0iz0jj0il0j40kj0i50i90ig0l30k40jp0j70j00kk0jj0j80jf0ks0ir0jk0jy0l50i90ij0i90j00is0ih0hx0je0iw0ih0jj0ko0km0kc0hy0k70ix0k00jr0k90if0jb0iy0ls0is0ik0jv0i90hs0ja0jx0j50js0jm0kj0ih0ka0hu0iz0it0j20im0kd0j90jn0ia0kc0jg0k80jq0il0i50jy0k70kd0i30kd0jm0j30jx0jf0ib0jz0in0iz0hx0jb0k30j70kc0i30j60jm0j60ht0hl0j70jx0j80kd0jg0jh0iz0ku0ir0ix0in0kr0ii0j10gx0kg0j90iw0jc0j30hz0ht0jk0kz0jn0j70jf0jj0i40k00iz0jv0ii0i70ja0ka0jx0j90k10j80i90iq0j40is0hr0jf0ie0ks0k20jq0jf0kf0js0iw0jf0ip0j40k00hy0hu0ia0i80kf0jr0ig0jn0gy0lb0ia0jo0jo0jg0ke0iu0k00kh0hp0jz0j40j80j40id0im0kt0ji0iw0in0io0io0k70k10k30jl0j60ky0jo0ja0k50jd0j70jh0jd0k90in0ip0hs0iw0ii0jc0ii0k90ja0jj0ka0gc0if0hm0io0im0k60j90iy0it0ir0iq0j40hu0j60kb0k70jf0ir0j30jy0k90ic0ij0ie0ho0h80jf0j10i20jq0jp0j40ja0jc0hr0l60il0jn0is0ir0j40jq0ju0kj0hr0kp0ij','2c026329n2c52b426e2ae2em25029a27k27w2az2da2fe26x27n2ch26u28p2eb2d62gj2942ah2hr2ew2gp2fp2562ar2eh2972cs2bh28c29d29w2dk2e229q2c82al2bu26228s2dk26h2at29f2b52gs2ac29o2ip2dl2aa2f92i82hv2f62ct2fy2152c027729z2ch2hu26a26q2952as2ih2c42dl2b62iv2c22co2ev28k2dj25d2fb2942hm29k2af24m2cz2ib26h2652802ja2c42au2d928y2f82ai28o29l2cj26p2g52bj2562e42ha2hp2a22d226b24f2d22by2dp27l2cy2kc2bw2br2cm2fc2f926o2cy2bw2hz29x2gt29629t27n26p2da2cz2ad2ev2dh27o27i2cz29d2bj2dy23v2422id26b27q2e32gh2ae2dw27c27a28i2ck2a02c023p2ch26g28a2512d42do2az28z2d52h52cp28c2792a52gi2al2fa29r2es2622c324o2bv2cx2ge2dk2fx2b628329a2872id2aw2a026d2hd2ao2bw2jt2a127q2by2i829t28v2el28d2cr2d42ct2ep29z2lz24b29729329p27z2ip27c29z29m2nx2cq2n32gw2422dd2by2km2bs2e52722bg28h2dm2d32aq28f28t2aq21j2f42992772da26q2df2dr27b29j2bc2be2cu2a32at2a82ae2d62bv26y27t2d12j72as2aj2bo2et28e2au28625l28k2aq25x2di2a02de2a82fr2a72ae2a72bn2bp27w26s2bc2cv28b27f2fs2dw2da29127x'].map(un);
g=S.h=el('g',{},svg);S.bn=[];for(i=12;i<90;i++){var k=i<40?0:1;if(i>24&&i<58)continue;S.bn.push({i:i,k:k,r:el('rect',{x:X(.04*i)+.3,width:3.1,'class':k?'fd':'fa','fill-opacity':.7},g)})}
el('line',{x1:14,x2:348,y1:238,y2:238,'class':'li','stroke-width':1.5},g);[0,1,2,3].forEach(function(v){tx(g,X(v),256,v+'秒','s',v?'middle':'start')});
S.mk=['a','d'].map(function(c){return el('line',{y1:238,y2:246,'class':'l'+c,'stroke-width':3},g)});
S.lt=[tx(g,X(ln2)+30,112,'中央値','A b','start'),tx(g,X(q95),112,'95%点','D b')];S.ls=[tx(g,X(ln2)+30,138,'','A h','start'),tx(g,X(q95),138,'','D h')];S.ct=tx(g,180,286,'','b');
// 場面3：境目の近くを拡大（横340px＝0.36秒）。順位i番目の位置は真の分位点
g=S.z=el('g',{},svg);var Q=function(i){return -Math.log(1-i/1000)};
S.w=[[500,ln2,122,'A','a','中央値のまわり',15.8],[950,q95,246,'D','d','95%点のまわり',6.9]].map(function(w,n){var o={c:w[0],n:w[6],y:w[2]},d='',i,x;
o.x=function(i){return 180+340/.36*(Q(i)-w[1])};for(i=1;i<1000;i++){x=o.x(i);if(x>10&&x<350)d+='M'+x.toFixed(1)+','+w[2]+'v-34'}
el('path',{d:d,'class':'li','stroke-width':1,'stroke-opacity':.75},g);el('line',{x1:10,x2:350,y1:w[2],y2:w[2],'class':'li','stroke-width':1.5},g);
o.r=el('rect',{y:w[2]-34,height:34,'class':'f'+w[4],'fill-opacity':.35},g);o.l=el('line',{y1:w[2]+8,y2:w[2]+8,'class':'l'+w[4],'stroke-width':5},g);el('line',{x1:180,x2:180,y1:w[2]-40,y2:w[2],'class':'l'+w[4],'stroke-width':3},g);
tx(g,10,w[2]-48,w[5],w[3]+' b','start');o.a=tx(g,350,w[2]-48,'','b','end');o.t=tx(g,180,w[2]+33,'',w[3]+' h');return o});
tx(g,180,30,'縦線1本＝データ1件　どちらも0.36秒の幅','s');
// 場面4：24時間の監視
g=S.m=el('g',{},svg);var se=['0jg0k50k00k00i20jf0iu0jm0jb0ix0k10j70in0kc0k40l30ip0k90jv0is0i00hl0ji0j4','2c52b52as2cc22e2ek29x2b92dt2982bp2ds25v2ch2hi2a325c2da25j2ee21e2cw2ad2cv','3xw38o3jb3at35z3vq35335v3mt37s3ml3cz3bo3ke39d3jg3713na3ek3nq36t3ef3ic3qc'].map(un);
S.MY=function(v){return 256-39*v};S.MX=function(i){return 34+11.4*i};
[0,2,4].forEach(function(v){el('line',{x1:34,x2:300,y1:S.MY(v),y2:S.MY(v),'class':'li','stroke-width':1,'stroke-opacity':.35},g);tx(g,28,S.MY(v)+4,v+'秒','s','end')});
S.ml=[[Q(500),'a','中央値','A'],[Q(950),'d','95%点','D'],[Q(990),'b','99%点','B']].map(function(o,k){el('line',{x1:34,x2:300,y1:S.MY(o[0]),y2:S.MY(o[0]),'class':'l'+o[1],'stroke-width':1.5,'stroke-dasharray':'3 4'},g);
tx(g,306,S.MY(o[0])+5,o[2],o[3]+' b','start');return{v:se[k],p:el('path',{'class':'l'+o[1],fill:'none','stroke-width':2.8,'stroke-linejoin':'round'},g),d:el('circle',{r:4.5,'class':'f'+o[1]},g)}});
tx(g,167,286,'24時間　点線は本当の値（ずっと同じ）','s');
// 場面5
g=S.f=el('g',{},svg);[[ln2,.0316,'a'],[q95,.138,'d']].forEach(function(o){el('line',{x1:X(o[0]-o[1]),x2:X(o[0]+o[1]),y1:229,y2:229,'class':'l'+o[2],'stroke-width':8},g)});
tx(g,X(ln2)+12,120,'密度 0.5','A b','start');tx(g,X(q95),180,'密度 0.05','D b');tx(g,X(ln2),256,'±0.032秒','A b');tx(g,X(q95),256,'±0.138秒','D b');
tx(g,346,48,'ぶれは約4.4倍','D h','end');tx(g,180,288,'標準誤差 ＝ √(p(1−p)/n) ÷ 密度','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,on=t>28,e=s(t,28.9,29.6);
op(S.c,on?e:s(t,.1,.7)*(1-s(t,5.5,5.9)));S.v.forEach(function(l,i){var k=on?s(t,29.4+.3*i,30+.3*i):s(t,1+i,1.6+i),h=140*[.5,.05][i];l.setAttribute('y2',(196-(on?h:h+24)*k).toFixed(1));op(S.vn[i],k)});
op(S.q,on?0:s(t,.1,.7)*(1-s(t,5.5,5.9)));op(S.ask,on?0:s(t,3.2,3.8)*(1-s(t,5.5,5.9)));op(S.f,s(t,29.8,30.5));
// 積む
op(S.h,H.io(t,5.8,6.4,13.1,13.4));var u=Math.max(0,Math.min(1,(t-6.5)/5.3)),n=Math.max(1,Math.round(300*Math.pow(u,2.2))),c={},i,k;
for(i=0;i<n;i++)for(k=0;k<2;k++){var b=Math.floor(S.e[k][i]/.04);c[b]=(c[b]||0)+1}
S.bn.forEach(function(o){var h=1.3*(c[o.i]||0);o.r.setAttribute('height',h.toFixed(1));o.r.setAttribute('y',(238-h).toFixed(1))});
for(k=0;k<2;k++){var m=0,v=0;for(i=0;i<n;i++)m+=S.e[k][i]/n;for(i=0;i<n;i++)v+=Math.pow(S.e[k][i]-m,2);S.ls[k].textContent='±'+Math.sqrt(v/Math.max(1,n-1)).toFixed(3)+'秒';op(S.ls[k],n>9?1:0);
var x=S.X(S.e[k][n-1]);S.mk[k].setAttribute('x1',x);S.mk[k].setAttribute('x2',x)}
S.ct.textContent='1000件ずつ '+n+'回';
// 拡大
op(S.z,H.io(t,13.6,14.2,20.9,21.2));S.w.forEach(function(o,i){var f=o.n*s(t,15.2+.2*i,17.8+.2*i),a=o.x(o.c-f),b=o.x(o.c+f);o.r.setAttribute('x',a.toFixed(1));o.r.setAttribute('width',(b-a).toFixed(1));
o.l.setAttribute('x1',a.toFixed(1));o.l.setAttribute('x2',b.toFixed(1));o.a.textContent='境目のずれ ±'+Math.round(f)+'件';o.t.textContent='±'+((b-a)/2*.36/340).toFixed(2)+'秒';op(o.a,s(t,14.8,15.2));op(o.t,s(t,15,15.4))});
// 監視
op(S.m,H.io(t,21.4,21.9,28.3,28.6));var w=23*s(t,21.9,26.8)*.999;i=Math.floor(w);S.ml.forEach(function(o){var d='',j;for(j=0;j<=i;j++)d+=(j?'L':'M')+S.MX(j)+','+S.MY(o.v[j]).toFixed(1);
var y=S.MY(o.v[i]+(o.v[i+1]-o.v[i])*(w-i)),x=S.MX(w);o.p.setAttribute('d',d+'L'+x.toFixed(1)+','+y.toFixed(1));o.d.setAttribute('cx',x.toFixed(1));o.d.setAttribute('cy',y.toFixed(1))})}});
/* aria: 約33秒のアニメーション。標準偏差が10倍のデータの割合を0%から1%へ増やすと、平均の分散は1から1.99へ伸び、中央値は1.57から1.60までしか動かない。0.6%で勝敗が入れ替わる。1件の外れたデータが、ずれの2乗では残り99件と同じ大きさになるため。 */
Teaser.start({day:57,bounds:[0,5.8,13.4,21.4,28.6,33],gate:5.4,
captions:[
'きれいな正規分布に、標準偏差が10倍の<span class="D">データが1%</span>混じる。中心を当てるなら、平均？　中央値？',
'<span class="D">混入</span>を増やすと、<span class="A">平均の分散</span>はぐんぐん伸びる。<span class="B">中央値</span>はほぼ動かず、<b>わずか0.6%で逆転</b>。',
'<span class="A">平均</span>には、ずれが<b>2乗</b>で効く。<span class="D">1件</span>が残り99件ぶん。<span class="B">中央値</span>では、どんなに遠くても<b>1票</b>。',
'前後差など左右対称のデータで、混入が1%。同じ精度になるまで、<span class="A">平均</span>は<b>1.24倍</b>の件数がいる。',
'正規分布なら<span class="A">平均</span>の勝ち。でも標準偏差10倍のデータが<span class="D">0.6%</span>を超えると、<span class="B">中央値</span>の勝ち。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,g;
var ph=function(x){var z=0,h=x/40,j;for(j=0;j<40;j++)z+=Math.exp(-Math.pow((j+.5)*h,2)/2)*h;return .5+z/2.50663},qn=function(p){var a=-5,b=5,m,k;for(k=0;k<40;k++){m=(a+b)/2;ph(m)<p?a=m:b=m}return a};
// 場面1：99件＋1件
g=S.q=el('g',{},svg);var X=function(v){return 86+18*v},c={},r=H.rng(8),o=[];
S.dt=[];for(i=0;i<99;i++){var b=Math.round(qn((i+.5)/99)/.42);c[b]=(c[b]||0)+1;S.dt.push({x:X(.42*b),y:200-7*c[b],k:r(),e:el('circle',{r:3.3,'class':'li',style:'fill:var(--sub)','fill-opacity':.55,'stroke-width':0},g)})}
el('line',{x1:10,x2:350,y1:197.5,y2:197.5,'class':'li','stroke-width':1.5},g);S.o1=el('circle',{r:5,'class':'fd'},g);
S.t1=tx(g,X(0),218,'99件：標準偏差1','');S.t2=tx(g,X(13.6),218,'','D b','end');S.t2.textContent='1件：標準偏差10';S.t2.setAttribute('x',350);
S.ask=el('g',{},g);tx(S.ask,180,254,'99件はきれいな正規分布のまま','b');tx(S.ask,180,282,'まだ平均の勝ち？　もう中央値の勝ち？','');
// 場面2・5：混入割合を動かす
var V=S.V=[function(e){return 1+99*e},function(e){return Math.PI/2/Math.pow(1-.9*e,2)}],E=S.E=function(e){return 40+24000*e},Y=S.Y=function(v){return 252-92*v};
S.x0=.0059365;g=S.g=el('g',{},svg);S.sh=[el('rect',{x:40,width:E(S.x0)-40,y:46,height:206,'class':'fa','fill-opacity':.12},g),el('rect',{x:E(S.x0),width:E(.0125)-E(S.x0),y:46,height:206,'class':'fb','fill-opacity':.12},g)];
el('path',{d:'M40,46V252H346','class':'li',fill:'none','stroke-width':1.5},g);[1,2].forEach(function(v){tx(g,32,Y(v)+5,''+v,'s','end')});
S.at=tx(g,14,32,'推定値の分散×件数（小さいほど正確）','s','start');
S.vl=el('line',{y1:46,y2:252,'class':'ld','stroke-width':2,'stroke-dasharray':'4 4'},g);S.ln=['a','b'].map(function(k){return el('path',{'class':'l'+k,fill:'none','stroke-width':4},g)});S.hd=['a','b'].map(function(k){return el('circle',{r:6,'class':'f'+k},g)});
S.vt=[tx(g,0,0,'','A h','start'),tx(g,0,0,'','B h','start')];S.nm=[tx(g,58,Y(1)+24,'平均','A b','start'),tx(g,58,Y(1.57)-10,'中央値','B b','start')];S.sv=tx(g,0,280,'','D h');
S.cr=el('circle',{cx:E(S.x0),cy:Y(V[0](S.x0)),r:12,'class':'ld',fill:'none','stroke-width':3},g);
S.wn=[tx(g,E(S.x0)/2+20,232,'平均の勝ち','A b'),tx(g,268,232,'中央値の勝ち','B b')];
// 場面3：ずれの2乗を面積で
g=S.s=el('g',{},svg);S.cl=[];for(i=0;i<99;i++)S.cl.push(el('rect',{x:24+13*(i%10)+.8,y:78+13*Math.floor(i/10)+.8,width:11.4,height:11.4},g));
S.bg=el('rect',{'class':'fd ld','fill-opacity':.55,'stroke-width':1.5},g);S.sa=tx(g,89,60,'99件ぶん：99','A b');S.sb=tx(g,271,60,'1件ぶん：100','D b');S.pl=tx(g,180,152,'＋','h');
S.s1=tx(g,180,242,'平均の分散 1.00 → 1.99','A h');S.s2=tx(g,180,242,'中央値の分散 1.57 → 1.60','B h');S.s3=[tx(g,180,272,'1マス＝正規の1件の、ずれの2乗の平均','s'),tx(g,180,272,'右に1件いる、としか数えない','s')];S.sc=tx(g,164,202,'← 遠くても1票','D b','start');
// 場面4：標準誤差0.1まで集める
g=S.r=el('g',{},svg);el('rect',{x:95,y:44,width:90,height:186,style:'fill:var(--mk)','fill-opacity':.6},g);tx(g,140,34,'目標：標準誤差 ±0.1','b');
S.rw=[['平均','A','a',78],['中央値','B','b',168]].map(function(a,k){var o={y:a[3]+36,f:V[k](.01)};tx(g,14,a[3],a[0],a[1]+' b','start');o.n=tx(g,346,a[3],'',a[1]+' h','end');
o.l=el('line',{y1:o.y,y2:o.y,'class':'l'+a[2],'stroke-width':8},g);el('circle',{cx:140,cy:o.y,r:7,'class':'f'+a[2]},g);return o});
S.re=tx(g,180,262,'199 ÷ 160 ≈ 1.24倍','h');tx(g,180,288,'もとの標準偏差1、混入は10','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,A=function(e,o){for(var k in o)e.setAttribute(k,typeof o[k]=='number'?o[k].toFixed(2):o[k])},f=t>28.4,e=s(t,28.9,29.5);
op(S.q,1-s(t,5.7,6.1));S.dt.forEach(function(d){var k=s(t,.1+1.2*d.k,.7+1.2*d.k);A(d.e,{cx:d.x,cy:40+(d.y-40)*k});op(d.e,Math.min(1,3*k))});
var k=s(t,2.3,3.4);A(S.o1,{cx:86+18*13.6*k,cy:193-60*Math.sin(Math.PI*k)});op(S.o1,s(t,2,2.3));op(S.t1,s(t,1.8,2.2));op(S.t2,s(t,3.3,3.7));op(S.ask,s(t,3.9,4.4));
// 混入割合
op(S.g,f?e:H.io(t,6,6.6,13.1,13.4));var x=f?.01:S.x0*s(t,7,9.6)+(.01-S.x0)*s(t,10.4,11.8),X=S.E(x);
A(S.vl,{x1:f?S.E(S.x0):X,x2:f?S.E(S.x0):X});S.sv.textContent=f?'0.6%':'混入 '+(100*x).toFixed(1)+'%';A(S.sv,{x:f?S.E(S.x0):Math.max(66,X)});
S.V.forEach(function(v,i){var y=S.Y(v(x));S.ln[i].setAttribute('d',H.curve(function(u){return S.Y(v((u-40)/24000))},40,f?S.E(.0125):Math.max(40.1,X),40));A(S.hd[i],{cx:X,cy:y});op(S.hd[i],f?0:1);
var gap=Math.abs(v(x)-S.V[1-i](x)),up=v(x)>S.V[1-i](x);S.vt[i].textContent=v(x).toFixed(2);A(S.vt[i],{x:X+12,y:y+(up?-6:20)});op(S.vt[i],f?0:1)});
op(S.cr,f?s(t,29.8,30.4):H.io(t,9.6,10,12.8,13.2));op(S.at,1);S.sh.concat(S.wn).forEach(function(w){op(w,f?s(t,29.6,30.3):0)});op(S.nm[0],1);
// 面積
op(S.s,H.io(t,13.6,14.2,21.1,21.4));var m=s(t,14.8,16.8)*(1-s(t,17.9,18.9)),w=11.4+118.6*m,md=s(t,18,18.6);
S.cl.forEach(function(c){c.setAttribute('class',md>.5?'fb':'fa');c.setAttribute('fill-opacity',.35)});A(S.bg,{width:w,height:w,x:141.8+(206-141.8)*m,y:195.8+(78-195.8)*m});
op(S.sa,1-md);op(S.sb,s(t,16.5,16.9)*(1-md));op(S.pl,H.io(t,16.5,16.9,17.4,17.8));op(S.s1,s(t,16.8,17.2)*(1-md));op(S.s3[0],s(t,14.4,14.9)*(1-md));op(S.s2,s(t,18.9,19.4));op(S.s3[1],s(t,18.9,19.4));op(S.sc,s(t,18.9,19.4));
// 集める競争
op(S.r,H.io(t,21.6,22.2,28.3,28.6));var n=25+174*Math.max(0,Math.min(1,(t-22.6)/3.6));
S.rw.forEach(function(o){var N=Math.min(n,Math.round(100*o.f)),h=450*Math.sqrt(o.f/N);A(o.l,{x1:140-h,x2:140+h});o.n.textContent=Math.round(N)+'件'+(n>=100*o.f-.5?'で到達':'')});op(S.re,s(t,26.4,27))}});
/* aria: 約33秒のアニメーション。売上100人分の平均から95%信頼区間を作ることを100回くり返すと、真の平均を含むのは85回だけで、外れた15回はすべて下側に外れる。幅の順に並べると、外れは幅の狭い区間に集まる。大口の客が入らない回は平均も区間の幅も小さくなるためである。 */
Teaser.start({day:58,bounds:[0,5.2,15,22.5,28.8,33.4],gate:4.8,
captions:[
'大口の客が混じる<b>売上</b>。100人の平均から<span class="A">95%信頼区間</span>を作ると、真の平均を本当に95%含む？',
'100回やると、<span class="A">当たり</span>は85回だけ。<span class="D">外れ</span>は全部<b>下側</b>で、幅の<b>狭い</b>区間に集まる。',
'<span class="B">大口の客</span>が1人入ると、平均が上がり幅も広がる。<b>入らない回</b>は<span class="D">低くて狭い</span>。だから外れやすい。',
'<b>1群だけの売上平均</b>に付けた区間は要注意。1000人でも92%、1万人でようやく94.3%。',
'<span class="D">低すぎる平均</span>は、<span class="D">狭すぎる区間</span>と一緒に来る。だから95%のつもりが<b>85%</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,M=Math,mu=S.mu=M.exp(1.125),X=S.X=function(v){return 14+37*v};
// 売上 e^(1.5Z) を n 人分、R 回。[平均, 区間の片側の幅]
function sim(seed,n,tc,keep){var r=H.rng(seed),o=[],i,j;for(i=0;i<100;i++){var a=0,b=0,w=[];for(j=0;j<n;j++){var y=M.exp(1.5*M.sqrt(-2*M.log(1-r()))*M.cos(2*M.PI*r()));a+=y;b+=y*y;if(keep)w.push(y)}
 var m=a/n;o.push({m:m,h:tc*M.sqrt((b-n*m*m)/(n-1)/n),w:w})}
 o.slice().sort(function(p,q){return p.h-q.h}).forEach(function(p,k){p.k=k});return o}
var a=S.s1=sim(7,100,1.984,1),b=S.s2=[];
// 1000人の平均と区間の片側の幅（×1000）。H.rng(14) で同じ計算を100回した結果を、幅の順に並べたもの
[2600,284,2616,304,2720,324,2758,325,2773,333,2894,346,2753,357,2958,359,2748,360,2858,365,2905,370,2703,371,2651,373,2706,373,2951,374,2919,377,2680,377,2833,388,2880,391,2815,393,2980,397,2642,402,2819,402,2778,402,2882,403,2888,409,2972,410,3138,412,2991,415,2822,420,3252,420,2875,423,3192,430,3033,430,2833,433,3171,434,3008,434,2898,437,2759,443,2817,444,3104,447,2868,451,3172,452,3027,453,3085,454,3094,455,2986,456,2910,460,3041,470,3321,470,2885,475,3170,476,3208,479,2965,480,2917,481,3225,481,3107,482,2984,484,3020,486,3084,487,3250,489,3152,489,3056,490,3154,495,3262,497,3245,501,3146,502,3212,506,3115,513,3155,520,3076,523,2985,537,3202,541,3173,548,3348,555,3363,557,3085,557,3386,564,3275,572,3331,574,3407,575,3194,608,3369,609,3316,612,3415,625,3206,628,3175,652,3395,671,3169,673,3237,683,3671,695,3551,708,3611,710,3349,723,3550,751,3138,783,3406,806,3693,828,3647,959,3476,1105].forEach(function(v,i,A){if(i%2)b.push({m:A[i-1]/1e3,h:v/1e3})});
// 場面1
var q=S.q=el('g',{},svg),f=function(x){var y=(x-24)/16;return y<.02?170:170-150*M.exp(-M.pow(M.log(y)/1.5,2)/2)/y/1.5/2.507/.8};
el('path',{d:H.curve(f,24,350,160)+'V170H24z',style:'fill:var(--line)','fill-opacity':.6},q);
el('path',{d:H.curve(f,24,350,160),fill:'none','class':'li','stroke-width':2.5},q);
el('line',{x1:16,x2:352,y1:170,y2:170,'class':'li','stroke-width':1.2},q);
tx(q,92,40,'1人あたり売上の分布','b','start');tx(q,92,60,'対数正規、ログの標準偏差1.5','s','start');tx(q,346,146,'まれに大口 →','B b','end');
S.qi=el('g',{},q);var z=24+16*mu;
el('line',{x1:z,x2:z,y1:104,y2:216,'class':'li','stroke-width':2,'stroke-dasharray':'4 4'},S.qi);tx(S.qi,z+7,116,'真の平均','s','start');
S.ql=el('line',{x1:z,x2:z,y1:204,y2:204,'class':'la','stroke-width':5,'stroke-linecap':'round'},S.qi);tx(S.qi,z+34,209,'100人の95%信頼区間','A b','start');
S.qq=el('g',{},q);tx(S.qq,180,250,'真の平均を含む確率は？','b');tx(S.qq,180,278,'95%どおり？　もっと高い？　もっと低い？','');
// 場面2・4・5：100本の区間
var g=S.g=el('g',{},svg);
S.L=a.map(function(p){return el('line',{'stroke-width':1.7},g)});
S.v=el('line',{x1:X(mu),x2:X(mu),y1:40,y2:264,'class':'li','stroke-width':2},g);
S.vt=tx(g,X(mu),33,'真の平均','b');
S.top=tx(g,354,16,'','s','end');S.cn=tx(g,180,290,'','h');
S.na=el('g',{},g);tx(S.na,354,226,'幅が狭い順に下から','s','end');tx(S.na,354,250,'外れ 15回','D h','end');
S.row=[['100人','85%'],['1000人','92%'],['1万人','94.3%']].map(function(r,i){var o=el('g',{},g),x=[56,176,284][i];tx(o,x-4,291,r[0],'s','end');tx(o,x+2,291,r[1],'h','start');return o});
S.e=el('g',{},g);tx(S.e,354,216,'低い平均 × 狭い区間','D b','end');tx(S.e,354,242,'＝ 外れ','D h','end');tx(S.e,180,290,'当たりは 95% ではなく 85%','h');
// 場面3：1人だけ動かす
var c=S.c=el('g',{},svg),K=a[36].w.slice().sort(function(p,q){return p-q});S.big0=K.pop();S.rest=K;S.U=function(v){return 24+5*v};
S.sa=0;S.sb=0;K.forEach(function(y){S.sa+=y;S.sb+=y*y});
S.Z=function(v){return 40+58*(v-1)}; // 上段の目盛り（下段より拡大）
el('line',{x1:S.Z(mu),x2:S.Z(mu),y1:42,y2:128,'class':'li','stroke-width':2},c);tx(c,S.Z(mu),34,'真の平均','b');
S.ci=el('line',{y1:88,y2:88,'stroke-width':6,'stroke-linecap':'round'},c);S.cd=el('circle',{cy:88,r:7},c);
S.gh=el('line',{y1:112,y2:112,'class':'ld','stroke-width':4,'stroke-linecap':'round','stroke-opacity':.35},c);
S.gt=tx(c,64,116,'はじめ','s','end');S.ct=tx(c,354,34,'','h','end');S.cm=tx(c,24,152,'','b','start');S.cw=tx(c,354,152,'','b','end');
el('line',{x1:20,x2:350,y1:252,y2:252,'class':'li','stroke-width':1.2},c);
[0,20,40,60].forEach(function(v){tx(c,S.U(v),270,''+v,'s')});tx(c,354,290,'100人それぞれの売上（千円の例）','s','end');
var r=H.rng(3);K.forEach(function(y){el('circle',{cx:S.U(y).toFixed(1),cy:(206+40*r()).toFixed(1),r:2.6,style:'fill:var(--sub)','fill-opacity':.5},c)});
S.bg=el('circle',{cy:236,r:10,'class':'fb'},c);S.bt=tx(c,0,198,'','B b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,mu=S.mu,M=Math;
op(S.q,1-s(t,5.1,5.5));op(S.qi,s(t,1.2,1.8));var w=24*s(t,1.5,2.6),z=24+16*mu;S.ql.setAttribute('x1',z-w-6);S.ql.setAttribute('x2',z+w-6);op(S.qq,s(t,3,3.6));
op(S.g,H.io(t,5.5,6,14.9,15.3)+s(t,22.8,23.3));op(S.c,H.io(t,15.3,15.9,22.4,22.8));
var last=t>28,late=t>20,so=late?1:s(t,11.3,13.2),n=late?100:M.floor(100*M.max(0,M.min(1,(t-6)/4.6))),hit=0;
var m=last?1-s(t,28.8,29.6):late?s(t,24.4,25.8):0;
if(t<15.4&&t>5.4||t>22.7)S.s1.forEach(function(p,i){var b=S.s2[p.k],r=M.sqrt(10),x=p.m+(mu+(b.m-mu)*r-p.m)*m,h=p.h+(b.h*r-p.h)*m,y=42+2.22*((1-so)*i+so*(99-p.k)),L=S.L[i],ok=x-h<=mu&&x+h>=mu;
 if(i<n&&ok)hit++;L.setAttribute('x1',X(x-h).toFixed(1));L.setAttribute('x2',X(x+h).toFixed(1));L.setAttribute('y1',y.toFixed(1));L.setAttribute('y2',y.toFixed(1));L.setAttribute('class',ok?'la':'ld');L.setAttribute('stroke-width',ok?1.5:2.4);op(L,i<n?(ok?.6:1):0)});
S.top.textContent=late&&!last?(m<.5?'100人ずつ':'1000人ずつ（横は拡大）'):'100人の平均から区間を作る ×'+(late?100:n)+'回';
S.cn.textContent='当たり '+hit+'回 ／ '+n+'回';op(S.cn,late?0:s(t,6.2,6.6));op(S.na,late?0:s(t,13,13.6));
S.row.forEach(function(r,i){op(r,last?1-s(t,28.8,29.2):late?s(t,[23.2,25.4,26.4][i],[23.7,26,27][i]):0)});
op(S.e,last?s(t,29.6,30.2):0);
// 大口の客1人の売上だけを動かす
var y=S.big0+(60-S.big0)*s(t,17,20.4),a=(S.sa+y)/100,h=1.984*M.sqrt((S.sb+y*y-100*a*a)/99)/10,Z=S.Z,ok=a+h>=mu;
S.ci.setAttribute('x1',Z(a-h));S.ci.setAttribute('x2',Z(a+h));S.ci.setAttribute('class',ok?'la':'ld');S.cd.setAttribute('cx',Z(a));S.cd.setAttribute('class',ok?'fa':'fd');
if(S.a0==null){var y0=S.big0;S.a0=(S.sa+y0)/100;S.h0=1.984*M.sqrt((S.sb+y0*y0-100*S.a0*S.a0)/99)/10}
S.gh.setAttribute('x1',Z(S.a0-S.h0));S.gh.setAttribute('x2',Z(S.a0+S.h0));op(S.gh,s(t,17.6,18.2));op(S.gt,s(t,17.6,18.2));
S.ct.textContent=ok?'当たり':'外れ';S.ct.setAttribute('class',ok?'A h':'D h');
S.cm.textContent='平均 '+a.toFixed(2);S.cw.textContent='区間の幅 '+(2*h).toFixed(2);
var u=S.U(y);S.bg.setAttribute('cx',u);S.bt.setAttribute('x',M.min(u,318));S.bt.textContent=t>19?'大口の客':'1人だけ動かす';}});
/* aria: 約33秒のアニメーション。3分を超えて待つ人の割合を、400人のうち超えた人数を数える方法と、平均待ち時間だけから計算する方法で推定する。指数分布が正しければ平均から計算するほうがぶれが小さく、数える方法は約620人集めてやっと互角。ただし指数分布でなければ、平均からの計算は何人集めても外れた値に集まる。 */
Teaser.start({day:59,bounds:[0,5.2,15,22.8,29,33.4],gate:4.8,
captions:[
'3分を超えて待つ人の割合。<span class="B">数える</span>のと、<span class="A">平均だけから計算</span>するのと、どちらが正確？',
'指数分布なら、<span class="A">平均から計算</span>するほうがぶれが小さい。<span class="B">数える</span>方は約1.5倍の人数でやっと互角。',
'<span class="B">数える</span>と、待ち時間が「超えたか」だけに縮む。<span class="A">平均</span>は全員の値を使い、曲線で先を読む。',
'ただし指数分布でなければ、<span class="A">平均からの計算</span>は、何人集めても<b>外れた場所</b>に集まりうる。',
'分布の型が合えば<span class="A">平均から</span>、怪しければ<span class="B">数える</span>。まず両方出して<b>見比べる</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,M=Math,P=S.P=M.exp(-1.5);
// 40人分の待ち時間（平均2分の指数分布を40等分した代表）。1点＝10人
var W=[];for(i=0;i<40;i++)W.push(-2*M.log(1-(i+.5)/40));
var U=S.U=function(v){return 30+33*v};
function stack(p,y0,cls){var c={};return W.map(function(v){var b=M.floor(v/.3),n=c[b]=(c[b]||0)+1,o={x:U(b*.3+.15),y:y0-9.4*n+3.6,v:v};o.el=el('circle',{cx:o.x,cy:o.y,r:4.1,'class':cls},p);return o})}
function axis(p,y){el('line',{x1:24,x2:352,y1:y,y2:y,'class':'li','stroke-width':1.2},p)}
// 場面1
var q=S.q=el('g',{},svg);tx(q,20,20,'問い合わせの待ち時間 400人','b','start');tx(q,350,20,'1点＝10人','s','end');
S.d0=stack(q,122,'');S.d0.forEach(function(o){o.el.setAttribute('style','fill:var(--sub)')});axis(q,122);
S.l3=el('g',{},q);el('line',{x1:U(3),x2:U(3),y1:40,y2:122,'class':'ld','stroke-width':2.5},S.l3);tx(S.l3,U(3)+8,52,'3分','D b','start');
[0,3,6,9].forEach(function(v){tx(q,U(v),139,v+'分','s')});
S.m=[['B','b','超えた人を数える','超えた人数 ÷ 400',178],['A','a','平均だけから計算','e^(−3÷平均)',232]].map(function(r){var g=el('g',{},q);
 el('rect',{x:24,y:r[4]-20,width:326,height:42,rx:8,'class':'f'+r[1],'fill-opacity':.12},g);tx(g,38,r[4]+6,r[2],r[0]+' b','start');
 if(r[1]=='b')tx(g,338,r[4]+6,r[3],r[0],'end');else{var e=el('text',{x:338,y:r[4]+8,'class':'A','text-anchor':'end'},g);el('tspan',{'font-size':'120%'},e,'e');el('tspan',{'baseline-shift':'super','font-size':'85%'},e,'−3÷平均')}return g});
S.qq=tx(q,180,284,'何度もやり直すと、どちらがぶれない？','b');
// 場面2・4：割合の軸。上＝数える、下＝平均から
var g=S.g=el('g',{},svg),X=S.X=function(p){return 180+18*(p-100*P)};
S.D=600;
// 400人分の推定を600回。H.rng(4) で計算し、何番目の棒（0.5ポイント幅、文字の番号−48）に入るかを書いたもの
S.q1='K>F<?D=9:@C=CA@@:CA=@@;>@AB=@D?A<F?@;?DE>DFFB<AA?AA7D=A?<@A=B?@9DCEA@8=B?BGD=?D?C@@F>=@?;A<<CA>>;CA<HCCA:@=9=?;<?D<BAE>@C:C<D???>?;B>>@@>@@E=?GC>B@AF>DE;>>>9?=A>BB?>@?A><?:FA?FD?C<B>A?@>??BE>C@<G>BDBA??A@;B@:@=<B>AAAED:BABA>C=?AE@A<B6AB???B>D<<@CA<<@A?=A@E?9<CA><C?@<B>?C>F;CACABB<B?B@>BAB??A=?>>>A=CA5F?>AAD@=><A>AB<@;@CBC=A?A;<;B:B=A?FA@CC=DBC@B<><=FCF>AF>BAA@E>:E=FCE?DCF;@A<A:>C?BCE@?@HEAD>GBC@<>@@@C;D><:@B=CA@<C?@B=BC?@>A;B9C@>8C>:A?=@<F?@@CH:CD>EBBD==>EDDBE;@=EBAE8BB;@B>;?CB@??;B>;=?<A??>BAJB6D:;=;;<=>>?C@ABCCEA?E;:B@><C@D???B>=BE=?;=B?<>8=C>@9@?D@?;@:ADC><@DAAAD?AA>B@B?ADCBEA>D?>D<A=@7B?=<';
S.q2='I<D9>A@=:>E<BA>=7@@=CA:@?=@==D:@>FEF=;HA:FHJB:?=E>@4D:D?9AE@E>>9=BDA?9<F=BFH<@BAAA@H;;??9A=A?>=C;GB>KDBE:@@9AC8<CF=E>F@;E;E=B=>?@A=A<=A>>?@C@;H@<BABG<DB<@>?9A@B<BB<?=>??=>:F?>ED<A<=AB?BA<B?D<CA;F?EBD@=>?B<BC=D=<CBBE?DE?BDD?8G=AHDCE?B3>BB?>B?F8<@GC=:?B><@AHA;8AA??A>B>D;;@>G8AB?>A@@A=A@C>;@A=D<>C:<D:@A6EC;=CF><<<D>CA??8@CEB:>=>>96E9C>ABE?@FC=CECEG;><:FBC>AF=@AD=FB8F>FDF@D?B7>@9<;<G<D@H?>AHGAA:CCA@;AABFA<EB;7<B>ADB>@D<A?B?@=;E;A4F>?7C><C@<;?F<<>AJ9@E=EFBC6@?DACCD9A;FCBH:?D;=@?9?@ED??9@:9AA;C@<@B@IA9G8;=9:<=><>E:ACCKFD@E::A>?>B?EA=A>B<CD9B;>EA;?5?D>@6<AFB@;@9@CDA;?DCD@C@E>AD<A<CHAAH;@F>>F;F9@6A>=;';
S.b2=[];S.b1=[];for(i=0;i<33;i++){var x=X(14.125+.5*i)+.5;S.b2.push(el('rect',{x:x,width:8,'class':'fb','fill-opacity':.5},g));S.b1.push(el('rect',{x:x,width:8,y:150,'class':'fa','fill-opacity':.5},g))}
S.c2=el('path',{'class':'fb lb','fill-opacity':.2,'stroke-width':2.5},g);S.c1=el('path',{'class':'fa la','fill-opacity':.2,'stroke-width':2.5},g);
el('line',{x1:10,x2:350,y1:150,y2:150,'class':'li','stroke-width':1.5},g);
S.tr=el('line',{y1:42,y2:256,'class':'ld','stroke-width':2.5},g);S.tt=tx(g,0,273,'','D b');
S.t2=tx(g,10,58,'数える','B b','start');S.t1=tx(g,10,252,'平均から計算','A b','start');
S.s2=tx(g,350,60,'','B h','end');S.s1=tx(g,350,252,'±1.67','A h','end');S.n2=tx(g,350,80,'','B b','end');S.n1=tx(g,350,230,'400人','A b','end');
S.top=tx(g,180,22,'','b');S.un=tx(g,350,292,'±は標準誤差（ポイント）','s','end');
S.gm=tx(g,350,292,'待ち時間が Gamma(2,1)、平均は同じ2分','s','end');S.gap=H.arrow(g,'a');S.gt=tx(g,0,238,'2.4ポイント','A b','start');S.g2=tx(g,0,256,'ずれたまま','A b','start');
// 場面3
var c=S.c=el('g',{},svg);
S.f1=el('g',{},c);tx(S.f1,20,20,'数える','B b','start');S.d2=stack(S.f1,122,'fb');S.ax=el('g',{},S.f1);axis(S.ax,122);el('line',{x1:U(3),x2:U(3),y1:40,y2:122,'class':'ld','stroke-width':2.5},S.ax);tx(S.ax,U(3)+8,52,'3分','D b','start');
var n=[0,0];S.d2.forEach(function(o){var s=o.v>3?1:0,k=n[s]++;o.tx=(s?250:60)+11*(k%9);o.ty=62+13*M.floor(k/9)});
S.bx=el('g',{},S.f1);[[48,'3分以下 310人'],[238,'3分超 90人']].forEach(function(b){el('rect',{x:b[0],y:46,width:112,height:66,rx:8,fill:'none','class':'lb','stroke-width':2},S.bx);tx(S.bx,b[0]+56,132,b[1],'B b')});
S.f2=el('g',{},c);tx(S.f2,20,166,'平均から計算','A b','start');
var F=function(x){return 270-9.4*40*.15*M.exp(-(x-30)/66)};
S.d3=stack(S.f2,270,'fa');S.d3.forEach(function(o){o.el.setAttribute('fill-opacity',.4)});
S.tail=el('path',{d:'M'+U(3)+',270V'+F(U(3))+H.curve(F,U(3),350,50).replace('M','L')+'V270z','class':'fa','fill-opacity':.45},S.f2);
axis(S.f2,270);el('line',{x1:U(3),x2:U(3),y1:200,y2:270,'class':'ld','stroke-width':2.5},S.f2);
S.F=F;S.cv=el('path',{fill:'none','class':'la','stroke-width':3},S.f2);
S.tri=el('path',{d:'M0,272l-8,13h16z','class':'fa'},S.f2);tx(S.f2,U(3)+8,210,'3分','D b','start');S.mt=tx(S.f2,U(2)+14,287,'平均 2分','A b','start');
S.r=el('g',{},S.f2);tx(S.r,350,226,'3分の先 22.3%','A b','end');
// 場面5
var e=S.e=el('g',{},svg);S.pd=function(m,s,h,y,x0,x1){return H.curve(function(x){var z=(x-X(m))/18/s;return y-h*M.exp(-z*z/2)},x0||30,x1||330,220)};
[['型が合っている','平均から計算のほうが鋭い',100*P,1.058,1.317,122],['型がずれている','真の割合に当たるのは、数える方だけ',19.915,.748,1.263,262]].forEach(function(r){
 var y=r[5];el('path',{d:S.pd(r[2],r[4],76/r[4],y)+'z','class':'fb lb','fill-opacity':.2,'stroke-width':2.5},e);el('path',{d:S.pd(100*P,r[3],76/r[3],y)+'z','class':'fa la','fill-opacity':.2,'stroke-width':2.5},e);
 el('line',{x1:X(r[2]),x2:X(r[2]),y1:y-(r[5]==122?92:108),y2:y,'class':'ld','stroke-width':2.5},e);el('line',{x1:20,x2:340,y1:y,y2:y,'class':'li','stroke-width':1.2},e);
 tx(e,14,y-78,r[0],'b','start');tx(e,180,y+20,r[1],r[5]==122?'A b':'B b')});tx(e,X(100*P)+8,38,'真の割合','D b','start');tx(e,350,20,'どちらも1000人','s','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,M=Math,P=100*S.P,i;
op(S.q,1-s(t,5.1,5.5));S.d0.forEach(function(o,i){op(o.el,s(t,.1+i*.025,.3+i*.025))});op(S.l3,s(t,1.3,1.8));op(S.m[0],s(t,2,2.6));op(S.m[1],s(t,2.7,3.3));op(S.qq,s(t,3.6,4.2));
var l=t>19;op(S.g,l?H.io(t,22.8,23.3,28.9,29.3):H.io(t,5.5,6,14.9,15.3));
// 600日分を積む → 曲線 → 数える側の人数を増やす
var n=l?0:M.round(S.D*M.pow(s(t,6,10.3),1.6)),b1=[],b2=[];for(i=0;i<33;i++){b1.push(0);b2.push(0)}
for(i=0;i<n;i++){b2[S.q2.charCodeAt(i)-48]++;b1[S.q1.charCodeAt(i)-48]++}
var u=M.min(9,1.15*S.D/M.max(1,n)),fo=1-s(t,11,11.5);
S.b2.forEach(function(b,i){var h=u*b2[i];b.setAttribute('height',h.toFixed(1));b.setAttribute('y',(150-h).toFixed(1));op(b,l?0:fo)});
S.b1.forEach(function(b,i){b.setAttribute('height',(u*b1[i]).toFixed(1));op(b,l?0:fo)});
var N2=l?400*M.pow(25,s(t,24.4,27)):400+220*s(t,12.4,14),A=S.D*.5/2.5066*1.15,g=4*M.exp(-3);
var sd2=100*M.sqrt((l?g*(1-g):S.P*(1-S.P))/N2),sd1=l?100*.75*S.P*M.SQRT2/M.sqrt(N2):1.5*P/20,m2=l?100*g:P;
S.c2.setAttribute('d',S.pd(m2,sd2,l?80:A/sd2,150,10,350)+'z');S.c1.setAttribute('d',S.pd(P,sd1,l?-80:-A/sd1,150,10,350)+'z');
var co=l?1:s(t,10.6,11.1);op(S.c1,co);op(S.c2,co);
S.tr.setAttribute('x1',X(m2));S.tr.setAttribute('x2',X(m2));S.tt.setAttribute('x',X(m2));S.tt.textContent='真の割合 '+m2.toFixed(1)+'%';
S.s2.textContent='±'+sd2.toFixed(2);S.n2.textContent=l?'':(M.round(N2/10)*10)+'人';
[S.s1,S.s2,S.n1,S.n2,S.un].forEach(function(e){op(e,l?0:co)});
S.top.textContent=l?'実際は指数分布でない例　'+(N2>9990?'1万':M.round(N2/100)*100)+'人':'400人の記録から推定 ×'+n+'回';op(S.top,l?1:1-s(t,11.9,12.3));op(S.gm,l?1:0);
var ga=l?s(t,27,27.6):0;S.gap.set(X(m2)+3,240,X(P)+2,240);op(S.gap.g,ga);S.gt.setAttribute('x',X(P)+10);S.g2.setAttribute('x',X(P)+10);op(S.gt,ga);op(S.g2,ga);
// 値を2つの箱に潰す／平均から曲線を引く
op(S.c,H.io(t,15.3,15.8,22.4,22.8));var z=s(t,16.4,17.8);if(t>15.2&&t<22.9)S.d2.forEach(function(o){o.el.setAttribute('cx',(o.x+(o.tx-o.x)*z).toFixed(1));o.el.setAttribute('cy',(o.y+(o.ty-o.y)*z).toFixed(1))});
op(S.ax,1-s(t,16.2,16.8));op(S.bx,s(t,17.3,17.8));op(S.f2,s(t,17.9,18.4));
S.tri.setAttribute('transform','translate('+(S.U(0)+(S.U(2)-S.U(0))*s(t,18.5,19.3)).toFixed(1)+',0)');op(S.mt,s(t,19.2,19.6));
var x=30+320*s(t,19.6,21);S.cv.setAttribute('d',H.curve(S.F,30,M.max(30.1,x),60));op(S.tail,s(t,20.9,21.4));op(S.r,s(t,20.9,21.4));
op(S.e,s(t,29.3,30))}});
