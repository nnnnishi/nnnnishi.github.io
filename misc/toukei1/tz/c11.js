/* aria: 約34秒のアニメーション。炉が1回ごとに温まる中で前半A・後半Bと焼くと、差がないのに、回数を5回から20回に増やすほど誤って有意と出る確率が10%からほぼ100%へ上がる。焼く順番をくじで決めると差は0の両側に散り、誤りは約5%に戻る。隣どうし2回を組にすると傾向はほとんど消える。 */
Teaser.start({day:239,bounds:[0,5.6,13.8,22,29.2,34],gate:5.2,
captions:[
'炉は使うほど温まる。差のない油<span class="A">A</span>と<span class="B">B</span>を<b>前半A・後半B</b>で焼く。回数を増やすと、誤って有意と出る確率は？',
'標準誤差は縮むのに、<span class="D">偏り</span>は消えず、ここでは育つ。だから反復するほど、<b>自信を持って間違える</b>。',
'焼く順番を<b>くじ</b>で決めると、炉の傾向は<span class="A">A</span>にも<span class="B">B</span>にも散る。<span class="D">差</span>は0の両側に均等に出る。',
'続けて焼く<b>2回を1組</b>にし、組の中でくじを引く。比べる2つの間に残る<span class="D">傾向</span>は、1回ぶんだけ。',
'「先週は旧LP、今週は新LP」も<span class="D">前半A・後半B</span>と同じ形。<b>来訪数を増やす前に、くじで割り付ける。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k;
// 硬さ（σ が単位）：1回ごとに 0.1 上がる傾向＋独立な標準正規の誤差、40回分
var r=H.rng(11825),u=S.u=[];for(i=0;i<40;i++)u.push(.1*(i+1)+Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()));
S.mean=function(f,n){for(var a=0,c=0,i=0;i<n;i++)if(f(i)){a+=u[i];c++}return a/c};
// 前半A・後半Bで n=5〜20 回ずつのとき、5%の t 検定が有意と出る割合（%、各24万回のシミュレーション）
S.pr=[10.3,14.9,21.3,30,40.5,52.6,65.1,76.5,86,92.4,96.4,98.6,99.5,99.9,100,100];
var dots=function(p,c,w){return el('path',{'class':'l'+c,fill:'none','stroke-width':w,'stroke-linecap':'round','stroke-opacity':.8},p)};
var line=function(p,c,w,o){return el('line',{'class':'l'+c,'stroke-width':w,'stroke-opacity':o||1},p)};
// 場面1・2：時間順に焼く
var g=S.g=el('g',{},svg);S.x=function(i){return 18+8*i};S.y=function(v){return 142-15*v};
S.tr=el('line',{'class':'ld','stroke-width':2.5,'stroke-dasharray':'5 4'},g);
S.da=dots(g,'a',9);S.db=dots(g,'b',9);S.ma=line(g,'a',4);S.mb=line(g,'b',4);S.br=H.arrow(g,'d');
S.la=tx(g,0,190,'','A b');S.lb=tx(g,0,190,'','B b');tx(g,14,26,'硬さ','s','start');S.lt=tx(g,346,26,'点線：炉の傾向（1回ごとに +0.1σ）','s','end');
S.q=tx(svg,180,240,'減る？　変わらない？　増える？','b');
var h=S.h=el('g',{},svg);tx(h,14,226,'偏り','D b','start');S.r1=el('rect',{x:78,y:214,height:14,'class':'fd'},h);S.v1=tx(h,0,226,'','D b','start');
tx(h,14,250,'標準誤差','','start');S.r2=el('rect',{x:78,y:238,height:14,style:'fill:var(--sub)'},h);S.v2=tx(h,0,250,'','','start');
tx(h,14,286,'誤って「有意」と出る確率','b','start');S.v3=tx(h,346,287,'','D h','end');
// 場面3：くじで並べる（各10回）
var c=S.c=el('g',{},svg);S.x3=function(i){return 24+16.4*i};S.y3=function(v){return 100-15*v};S.X=function(v){return 180+90*v};
el('line',{x1:S.x3(0),y1:S.y3(.1),x2:S.x3(19),y2:S.y3(2),'class':'ld','stroke-width':2,'stroke-dasharray':'5 4','stroke-opacity':.7},c);
S.ca=dots(c,'a',10);S.cb=dots(c,'b',10);S.na=line(c,'a',3,.8);S.nb=line(c,'b',3,.8);S.ct=tx(c,14,26,'','b','start');S.cn=tx(c,346,26,'','s','end');
S.bars=[];for(i=0;i<36;i++)S.bars.push(el('rect',{x:S.X(-1.8+.1*i)+.5,width:8,'class':'fd','fill-opacity':.5},c));
el('line',{x1:14,x2:346,y1:240,y2:240,'class':'li','stroke-width':1.5},c);
S.ze=el('line',{x1:180,x2:180,y1:146,y2:240,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
[-1,0,1].forEach(function(v){tx(c,S.X(v),257,v?(v<0?'−1σ':'+1σ'):'差 0','s')});
S.tk=el('circle',{r:6,'class':'fd'},c);S.c5=tx(c,180,286,'誤りの確率は、どの回数でも約5%','b');
r=H.rng(27);S.as=[];S.D=[];S.bn=[];var pm=[];for(i=0;i<20;i++)pm.push(i);S.as.push(pm.map(function(i){return i>9?1:0}));
for(k=0;k<600;k++){for(i=19;i>0;i--){j=Math.floor(r()*(i+1));var w=pm[i];pm[i]=pm[j];pm[j]=w}S.as.push(pm.map(function(v){return v>9?1:0}))}
S.as.forEach(function(a){var d=S.mean(function(i){return a[i]},20)-S.mean(function(i){return!a[i]},20);S.D.push(d);S.bn.push(Math.max(0,Math.min(35,Math.floor((d+1.8)*10))))});
// 場面4：2回ずつの組
var b=S.b=el('g',{},svg);S.bx=[];for(j=0;j<10;j++)S.bx.push(el('rect',{x:S.x3(2*j)-6.5,width:29.4,height:92,rx:6,'fill-opacity':.45,style:'fill:var(--line)'},b));
S.sg=el('path',{'class':'ld',fill:'none','stroke-width':3,'stroke-linecap':'round'},b);S.ea=dots(b,'a',10);S.eb=dots(b,'b',10);
S.bt=tx(b,14,26,'','b','start');S.co=[1,0,0,1,0,1,1,0,1,0];
S.vr=el('g',{},b);tx(S.vr,14,206,'各40回での、差の分散（σ²が単位）','b','start');
[[.32,'くじだけ','li'],[.0502,'組の中でくじ','ld']].forEach(function(o,i){var y=218+30*i;tx(S.vr,14,y+14,o[1],i?'D b':'','start');el('rect',{x:108,y:y+2,width:600*o[0],height:15,'class':i?'fd':'',style:i?'':'fill:var(--sub)'},S.vr);tx(S.vr,114+600*o[0],y+15,o[0].toFixed(3),i?'D b':'b','start')});
// 場面5：回数と誤りの確率
var z=S.z=el('g',{},svg);S.zx=function(n){return 44+19*(n-5)};S.zy=function(p){return 240-1.9*p};
el('path',{d:'M44,40V240H342','class':'li',fill:'none','stroke-width':1.5},z);tx(z,14,28,'差がないのに「有意」と出る確率','b','start');
[0,50,100].forEach(function(p){tx(z,38,S.zy(p)+5,p+'%','s','end')});[5,10,20].forEach(function(n){tx(z,S.zx(n),262,'各'+n+'回','s')});
S.z1=el('path',{'class':'ld',fill:'none','stroke-width':4,'stroke-linejoin':'round'},z);S.z2=el('line',{x1:44,y1:S.zy(5),y2:S.zy(5),'class':'li','stroke-width':4},z);
S.zd=el('circle',{r:7,'class':'fd'},z);S.t1=tx(z,190,84,'前半A・後半B','D b','start');S.t1.setAttribute('x',236);S.t2=tx(z,336,S.zy(5)-12,'くじで割り付け：約5%','b','end');
tx(z,180,286,'くじが、偏りを偶然の誤差に変える','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,u=S.u,i,d,e;
op(S.g,H.io(t,.1,.7,13.4,13.8));op(S.q,s(t,3.2,3.8)*(1-s(t,5.4,5.8)));op(S.h,H.io(t,6,6.5,13.4,13.8));
op(S.c,H.io(t,14,14.5,21.6,22));op(S.b,H.io(t,22.2,22.7,28.8,29.2));op(S.z,s(t,29.4,29.9));
// 場面1・2：各 n 回
if(t<13.9){var n=Math.round(5+15*s(t,7.4,12)),sh=t<5.6?Math.round(10*s(t,.7,2.6)):2*n,f=function(i){return i<n},A=S.mean(f,n),B=S.mean(function(i){return i>=n},2*n),st=8+22*(1-s(t,5.7,7.2)),x=function(i){return 18+st*i};d='';e='';
for(i=0;i<sh;i++){var p='M'+x(i).toFixed(1)+','+S.y(u[i]).toFixed(1)+'h0';if(i<n)d+=p;else e+=p}
S.da.setAttribute('d',d||'M-9,-9');S.db.setAttribute('d',e||'M-9,-9');
var L=function(l,a,b,c,q){l.setAttribute('x1',a);l.setAttribute('y1',b);l.setAttribute('x2',c);l.setAttribute('y2',q)};
L(S.tr,x(0),S.y(.1),x(2*n-1),S.y(.2*n));L(S.ma,x(0)-4,S.y(A),x(n-1)+4,S.y(A));L(S.mb,x(n)-4,S.y(B),x(2*n-1)+4,S.y(B));
var bx=x(2*n-1)+14;S.br.set(bx,S.y(A),bx,S.y(B));op(S.br.g,s(t,6.3,6.8));op(S.ma,s(t,5.9,6.3));op(S.mb,s(t,5.9,6.3));
S.la.setAttribute('x',Math.max(40,x((n-1)/2)));S.lb.setAttribute('x',x(n+(n-1)/2)+4);S.la.textContent=(n>7||st>16?'前半A ':'A ')+n+'回';S.lb.textContent=(n>7||st>16?'後半B ':'B ')+n+'回';op(S.lb,s(t,1.8,2.4));
var a=.1*n,q=Math.sqrt(2/n);S.r1.setAttribute('width',105*a);S.v1.setAttribute('x',84+105*a);S.v1.textContent=a.toFixed(1)+'σ';S.r2.setAttribute('width',105*q);S.v2.setAttribute('x',84+105*q);S.v2.textContent=q.toFixed(2)+'σ';
S.v3.textContent=n>16?'ほぼ100%':Math.round(S.pr[n-5])+'%'}
// 場面3：k=0 が前半後半、1〜600 がくじ
if(t>13.7&&t<22.1){var T0=15.6,P=.75,w=(t-T0)/P,id=Math.max(0,Math.min(3,Math.floor(w))),fr=w<0?0:Math.min(1,w-id),m,k;
if(w<4){m=w<0?0:id+(fr>=.95?1:0);k=w<0?0:id+1}else{m=Math.min(600,Math.round(4+596*Math.pow(s(t,T0+4*P,20.6),2)));k=t>=20.6?1:1+Math.floor((t-T0)*7)*7%600}
var as=S.as[k];d='';e='';for(i=0;i<20;i++){p='M'+S.x3(i).toFixed(1)+','+S.y3(u[i]).toFixed(1)+'h0';if(as[i])e+=p;else d+=p}
S.ca.setAttribute('d',d);S.cb.setAttribute('d',e);var ma=S.mean(function(i){return!as[i]},20),mb=S.mean(function(i){return as[i]},20);
[[S.na,ma],[S.nb,mb]].forEach(function(o){o[0].setAttribute('x1',14);o[0].setAttribute('x2',346);o[0].setAttribute('y1',S.y3(o[1]));o[0].setAttribute('y2',S.y3(o[1]))});
S.ct.textContent=k?'くじで決めた順':'前半A・後半B';S.cn.textContent=k?'くじ '+m+'回':'横線＝平均';if(k&&!m)S.cn.textContent='横線＝平均';
var c=[];for(i=0;i<36;i++)c.push(0);for(i=1;i<=m;i++)c[S.bn[i]]++;S.bars.forEach(function(b,i){var h=c[i]*Math.min(6,1000/Math.max(m,1));b.setAttribute('y',240-h);b.setAttribute('height',h)});
S.tk.setAttribute('cx',S.X(S.D[k]));S.tk.setAttribute('cy',w<0?234:150+84*s(fr,.4,.9));op(S.tk,w<0?s(t,14.8,15.1)*(1-s(t,15.3,15.6)):w<4?s(fr,.25,.4)*(fr<.95?1:0):0)}
op(S.c5,s(t,20.6,21.1));
// 場面4：組ごとに平均を引くと、右上がりの傾向が消える
if(t>22&&t<29.3){var v=s(t,24.1,26);d='';e='';var g='';for(i=0;i<20;i++){var j=i>>1,mu=(u[2*j]+u[2*j+1])/2,tm=.1*(2*j+1.5),yy=S.y3(u[i]-v*(mu-1.05))+22;p='M'+S.x3(i).toFixed(1)+','+yy.toFixed(1)+'h0';if((i%2)===S.co[j])e+=p;else d+=p;
g+=(i%2?'L':'M')+S.x3(i).toFixed(1)+','+(S.y3(.1*(i+1)-v*(tm-1.05))+22).toFixed(1);if(i%2)S.bx[j].setAttribute('y',S.y3(mu-v*(mu-1.05))-24)}
S.ea.setAttribute('d',d);S.eb.setAttribute('d',e);S.sg.setAttribute('d',g);S.bt.textContent=t<24.1?'隣どうし2回を1組に':'組ごとに平均をそろえる'}
op(S.vr,s(t,26,26.6));
// 場面5
var y=15*s(t,30,32),I=Math.min(14,Math.floor(y)),pv=S.pr[I]+(S.pr[I+1]-S.pr[I])*(y-I);d='';for(i=0;i<=I;i++)d+=(i?'L':'M')+S.zx(5+i)+','+S.zy(S.pr[i]).toFixed(1);d+='L'+S.zx(5+y).toFixed(1)+','+S.zy(pv).toFixed(1);
S.z1.setAttribute('d',d);S.zd.setAttribute('cx',S.zx(5+y));S.zd.setAttribute('cy',S.zy(pv));S.z2.setAttribute('x2',S.zx(5+y));op(S.t1,s(t,31.8,32.3));op(S.t2,s(t,32,32.5))}});
/* aria: 約34秒のアニメーション。5つの温度の平均のずれを直線と山に分けると、直線は4%、山が95%を占める。4つの形の F を平均すると、山の11.0がほぼ空の3つに薄められて全体の F は2.89に沈む。山を実験前に決めていれば限界は4.96、結果を見て選んだなら13.9になる。 */
Teaser.start({day:240,bounds:[0,5.4,14.4,22,29.6,34],gate:5,
captions:[
'接着剤を5つの温度で3回ずつ測った。全体の F は有意でなく、相関も弱い。温度は「影響なし」でよい？',
'平均のずれを<b>形ごと</b>に分ける。<span class="A">直線</span>で説明できるのは4%だけ。<span class="D">山</span>が<b>95%</b>を占める。',
'全体の F は、4つの形の F の<b>平均</b>。ほぼ空の3つに薄められ、<span class="D">山の11.0</span> が <b>2.89</b> に沈む。',
'<span class="D">山</span>を<b>実験前に</b>選んでいたなら限界は4.96。<b>結果を見て</b>選んだなら13.9になり、有意と言えない。',
'増やすほど良い（<span class="A">直線</span>）か、頭打ち（<span class="D">山</span>）か。<b>実験前に決めて</b>調べれば、その形の違いを見つけやすい。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var m=S.m=[70,73,74,73,71],X=S.X=function(x){return 144+48*x},Y=S.Y=function(v){return 232-29*(v-69)};
// 直交多項式の対比：平方和と F（n=3、V=2.8）
var c=[[-2,-1,0,1,2],[2,-1,-2,-1,2],[-1,2,0,-2,1],[1,-4,6,-4,1]];S.ss=c.map(function(a){var l=0,q=0;a.forEach(function(v,i){l+=v*m[i];q+=v*v});return 3*l*l/q});
S.F=S.ss.map(function(v){return v/2.8});S.tot=S.ss.reduce(function(a,b){return a+b});S.Fa=S.tot/4/2.8;
// 温度と強度の図（場面1・2・5）
var g=S.g=el('g',{},svg);
el('path',{d:'M30,50V240H258','class':'li',fill:'none','stroke-width':1.5},g);
S.rs=m.map(function(v,i){return el('line',{x1:X(i-2),x2:X(i-2),y1:Y(v),'class':'li','stroke-width':2,'stroke-dasharray':'3 3'},g)});
S.fit=el('path',{fill:'none','stroke-width':3.5,'stroke-linecap':'round'},g);
S.pt=m.map(function(v,i){tx(g,X(i-2),258,140+10*i+'','s');return el('circle',{cx:X(i-2),cy:Y(v),r:7,'class':'fb'},g)});
tx(g,144,280,'硬化温度（℃）','s');tx(g,22,34,'強度の平均 MPa','B b','start');tx(g,144,Y(74)-13,'74','B b');tx(g,62,Y(70)+6,'70','B b','start');
var q=S.q=el('g',{},svg);
S.q1=el('g',{},q);tx(S.q1,306,84,'全体の F','b');tx(S.q1,306,111,'2.89','h');tx(S.q1,306,131,'5%点 3.48','s');
S.q2=el('g',{},q);tx(S.q2,306,174,'相関係数','b');tx(S.q2,306,201,'0.14','h');
S.q3=tx(q,306,244,'影響なし？','D b');
// 場面2：説明できた割合の柱（高さ170 = 100%）
var b=S.b=el('g',{},svg);
el('rect',{x:280,y:70,width:56,height:170,style:'fill:var(--line)','fill-opacity':.6},b);
S.b1=el('rect',{x:280,width:56,'class':'fa'},b);S.b2=el('rect',{x:280,width:56,'class':'fd','fill-opacity':.45},b);
tx(b,308,56,'ずれの内訳','b');S.t1=tx(b,308,260,'直線 4%','A b');S.t2=el('g',{},b);tx(S.t2,308,146,'山','D b');tx(S.t2,308,172,'95%','D h');
S.st=[tx(b,196,34,'直線を当てる','A b'),tx(b,196,34,'曲がりを足す','D b')];
// 場面3：4つの水そう
var w=S.w=el('g',{},svg),W=S.W=function(f){return 236-15.5*f};S.wx=[30,92,154,216];
S.wa=S.wx.map(function(x,i){return el('rect',{x:x,width:62,'class':['fa','fd','fg','fg'][i],'fill-opacity':.45,style:i>1?'fill:var(--sub)':''},w)});
S.mix=el('rect',{x:30,width:248,'class':'fd','fill-opacity':.45},w);
S.wl=[92,154,216].map(function(x){return el('line',{x1:x,x2:x,y2:236,'class':'li','stroke-width':3},w)});
el('path',{d:'M30,56V236H278V56','class':'li',fill:'none','stroke-width':3},w);
S.wv=S.wx.map(function(x,i){tx(w,x+31,256,['直線','山','3次','4次'][i],['A b','D b','s','s'][i]);return tx(w,x+31,S.W(S.F[i])-8,['0.43','11.0','0.11','0.02'][i],['A b','D h','s','s'][i])});
tx(w,154,280,'形ごとの F','b');
S.cl=[4.965,3.478].map(function(f){var g=el('g',{},w);el('line',{x1:22,x2:348,y1:W(f),y2:W(f),'class':'li','stroke-width':2,'stroke-dasharray':'5 4'},g);tx(g,348,W(f)-7,'5%点 '+(f>4?'4.96':'3.48'),'s','end');return g});
S.all=el('g',{},w);tx(S.all,154,130,'全体の F ＝ 平均','b');tx(S.all,154,160,'2.89','D h');
// 場面4：限界が動く
var r=S.r=el('g',{},svg),R=S.R=function(f){return 246-14*f};
el('rect',{x:46,y:R(S.F[1]),width:70,height:246-R(S.F[1]),'class':'fd','fill-opacity':.45},r);el('line',{x1:24,x2:340,y1:246,y2:246,'class':'li','stroke-width':1.5},r);
tx(r,81,134,'11.0','D h');tx(r,81,268,'山の F','D b');
S.ll=el('line',{x1:30,x2:340,'class':'li','stroke-width':3,'stroke-dasharray':'7 5'},r);S.lt=tx(r,340,0,'','h','end');
S.r1=el('g',{},r);tx(S.r1,232,268,'実験前に選んでいた','b');tx(S.r1,232,130,'超えた → 有意','D h');
S.r2=el('g',{},r);tx(S.r2,232,268,'結果を見て選んだ','b');tx(S.r2,232,130,'届かない','h');tx(S.r2,232,154,'→ 有意と言えない','b');
// 場面5
S.z=el('g',{},svg);tx(S.z,306,92,'山の F','D b');tx(S.z,306,120,'11.0','D h');tx(S.z,306,142,'5%点 4.96','s');tx(S.z,306,190,'頂上は','b');tx(S.z,306,212,'約161℃','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,fin=t>29.6;
op(S.g,1-s(t,14.3,14.7)+s(t,29.9,30.4));op(S.q,1-s(t,5.4,5.8));
S.pt.forEach(function(p,i){op(p,s(t,.2+.3*i,.5+.3*i))});
op(S.q1,s(t,2,2.5));op(S.q2,s(t,2.9,3.4));op(S.q3,s(t,3.8,4.3));
// 2：平らな線 → 直線 → 2次式
var a=fin?.2:.2*s(t,7,8.4),c=fin?-6/7:-6/7*s(t,9.6,12),f=function(x){return 72.2+a*x+c*(x*x-2)};
S.fit.setAttribute('d',H.curve(function(x){return Y(f((x-144)/48))},34,254,40));S.fit.setAttribute('class',c<0?'ld':'la');
var k=fin?1:s(t,5.8,6.4);op(S.fit,k);
S.rs.forEach(function(l,i){l.setAttribute('y2',Y(f(i-2)).toFixed(1));op(l,k)});
op(S.b,H.io(t,5.8,6.4,14.3,14.7));
// 説明できた平方和（当てはめ値の動きに合わせる）：nΣ{(ȳ−平均)²−(ȳ−当てはめ)²}
var u=a/.2,v=c/(-6/7),e1=S.ss[0]*(2*u-u*u)/S.tot,e2=S.ss[1]*(2*v-v*v)/S.tot,h1=170*e1,h2=170*e2;
S.b1.setAttribute('y',240-h1);S.b1.setAttribute('height',h1);S.b2.setAttribute('y',240-h1-h2);S.b2.setAttribute('height',h2);
op(S.t1,s(t,8.2,8.7));op(S.t2,s(t,11.7,12.2));op(S.st[0],H.io(t,6.6,7,9.1,9.5));op(S.st[1],s(t,9.5,9.9));
// 3：仕切りを外すと平均の高さになる
op(S.w,H.io(t,14.7,15.2,21.8,22.2));
var o=s(t,17.6,18.2),z=s(t,18,19.8),W=S.W;
S.wa.forEach(function(r,i){var g=s(t,15.2+.25*i,16+.25*i),h=S.Fa+(S.F[i]-S.Fa)*(1-z);h*=g;r.setAttribute('y',W(h));r.setAttribute('height',236-W(h));op(r,1-s(t,19.4,20));op(S.wv[i],s(t,16+.25*i,16.4+.25*i)*(1-o))});
S.mix.setAttribute('y',W(S.Fa));S.mix.setAttribute('height',236-W(S.Fa));op(S.mix,s(t,19.4,20));
S.wl.forEach(function(l){l.setAttribute('y1',56+180*o);op(l,o<1?1:0)});
op(S.cl[0],s(t,16.6,17)*(1-o));op(S.cl[1],s(t,19.6,20.1));op(S.all,s(t,19.8,20.4));
// 4
op(S.r,H.io(t,22.2,22.7,29.4,29.8));
var L=4.965+(4*3.478-4.965)*s(t,25.2,26.9);S.ll.setAttribute('y1',S.R(L));S.ll.setAttribute('y2',S.R(L));S.lt.setAttribute('y',S.R(L)-9);S.lt.textContent='限界'+(L<4.97?' 4.96':L>13.9?' 13.9':'');
op(S.r1,H.io(t,22.8,23.3,25,25.4));op(S.r2,s(t,26.7,27.2));
op(S.z,s(t,30.3,30.9))}});
/* aria: 約34秒のアニメーション。1つずつ変える計画では温度の比較に使えるのは4回対4回。8通りを同時に動かすと、同じ16回を温度でも圧力でも時間でも8回対8回に割り直せて、推定の分散は半分になる。同時に上げて初めて出る効果も見える。 */
Teaser.start({day:241,bounds:[0,5.6,13.4,22.4,29.8,34.2],gate:5.2,
captions:[
'温度・圧力・時間を16回の実験で調べる。<b>1つずつ変える</b>のと<span class="B">同時に変える</span>の、温度の効果が精密なのは？',
'温度の比較に使えるのは、1つずつなら<b>4回 対 4回</b>。同時なら<span class="B">8回 対 8回</span>。推定値の分散は<b>半分</b>になる。',
'同じ16回を<span class="D">高い側</span>と<span class="A">低い側</span>に割り直すだけ。ほかの因子は両側に<b>同じ数ずつ</b>入り、打ち消し合う。',
'1つずつだと、温度は＋1、時間は−1。「効かない」と見える。<span class="B">両方上げて</span>初めて <span class="B">＋8</span> が出る。',
'釣り合わせて<span class="B">同時に</span>動かせば、1回の測定が<b>すべての因子の比較</b>に使い回される。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 立方体：右=温度が高い、上=圧力が高い、奥=時間が長い
function cube(p,n){var o={g:el('g',{},p),e:[],d:[],lb:[]},V=[],a,b;for(a=0;a<8;a++)V.push([a&1,a>>1&1,a>>2&1]);
for(a=0;a<8;a++)for(b=a+1;b<8;b++){var k=a^b;if(k===1||k===2||k===4)o.e.push([V[a],V[b],el('line',{'class':'li','stroke-width':1.2,'stroke-opacity':.7},o.g)])}
V.forEach(function(v){var c=n(v);for(b=0;b<c;b++)o.d.push([v,c===4?[b%2*11-5.5,(b>>1)*11-5.5]:[b*11-5.5,0],el('circle',{r:4.8},o.g),el('circle',{r:4.8},o.g)])});
o.lb=['温度','圧力','時間'].map(function(x,i){return tx(o.g,0,0,x,'s',['middle','end','start'][i])});return o}
// 置く：左下手前の角 x0,y0、辺 L、軸 k の方向に gap だけ2つに割る
S.put=function(o,x0,y0,L,k,gap){var P=function(v){var a=[0,0,0];if(k>=0)a[k]=(v[k]-.5)*gap;return[x0+L*v[0]+.42*L*v[2]+a[0]+.8*a[2],y0-L*v[1]-.34*L*v[2]-a[1]-.62*a[2]]};
o.e.forEach(function(e){var p=P(e[0]),q=P(e[1]);e[2].setAttribute('x1',p[0].toFixed(1));e[2].setAttribute('y1',p[1].toFixed(1));e[2].setAttribute('x2',q[0].toFixed(1));e[2].setAttribute('y2',q[1].toFixed(1))});
o.d.forEach(function(d){var p=P(d[0]);for(var i=2;i<4;i++){d[i].setAttribute('cx',(p[0]+d[1][0]).toFixed(1));d[i].setAttribute('cy',(p[1]+d[1][1]).toFixed(1))}});
[[.5,0,0,0,20],[0,.5,0,-10,4],[1,0,.5,8,10]].forEach(function(l,i){var p=P(l);p[0]+=l[3];p[1]+=l[4];o.lb[i].setAttribute('x',p[0].toFixed(1));o.lb[i].setAttribute('y',p[1].toFixed(1))})};
// 色：f(v)=1 高い側、0 低い側、null 使わない。w=色の濃さ（0 なら灰色）
S.col=function(o,f,w){o.d.forEach(function(d){var z=f(d[0]);d[2].setAttribute('style','fill:var(--sub)');d[3].setAttribute('class',z===null?'fa':z?'fd':'fa');H.op(d[3],z===null?0:w);H.op(d[2],z===null?1-.7*w:1-w)})};
var one=function(v){return v[0]+v[1]+v[2]<2?4:0};
S.q=el('g',{},svg);S.L=cube(S.q,one);S.ttl=[tx(S.q,96,28,'1つずつ変える','b'),tx(S.q,268,28,'同時に変える','B b')];
S.sb=el('g',{},S.q);tx(S.sb,96,50,'4条件×4回','s');tx(S.sb,268,50,'8条件×2回','s');
S.ask=tx(S.q,180,258,'点が1回の測定。どちらも16回','b');
S.R=cube(svg,function(){return 2});
// 場面2：推定値の散らばり
var g=S.g=el('g',{},svg);
tx(g,96,231,'4回 対 4回','b');tx(g,268,232,'8回 対 8回','B h');g=S.g2=el('g',{},g);
[[96,Math.SQRT1_2,'li'],[268,.5,'lb']].forEach(function(r){var sd=36*r[1];
el('path',{d:'M'+(r[0]-76)+',272'+H.curve(function(x){return 272-14/r[1]*Math.exp(-(x-r[0])*(x-r[0])/2/sd/sd)},r[0]-76,r[0]+76,50).replace('M','L')+'V272z','class':r[2]+(r[2]=='lb'?' fb':''),style:r[2]=='li'?'fill:var(--sub)':'','fill-opacity':.2,'stroke-width':2},g)});
tx(g,96,292,'分散 σ²/2','b');tx(g,268,292,'分散 σ²/4','B b');
// 場面3・5：因子ごとの割り直し
S.ls=el('g',{},svg);S.it=['温度','圧力','時間'].map(function(n,i){var o=el('g',{},S.ls),y=92+56*i;tx(o,346,y,n,'b','end');tx(o,346,y+24,'8 対 8','B h','end');return o});
S.k1=el('g',{},svg);el('circle',{cx:92,cy:27,r:5.5,'class':'fd'},S.k1);tx(S.k1,104,32,'高い側','D b','start');el('circle',{cx:182,cy:27,r:5.5,'class':'fa'},S.k1);tx(S.k1,194,32,'低い側','A b','start');
S.bal=tx(svg,150,290,'','b');
// 場面4：温度×時間（圧力は低いまま、2回の平均）
var c=S.c=el('g',{},svg);S.P=[[118,206],[262,206],[118,92],[262,92]];
tx(c,118,262,'温度 低','s');tx(c,262,262,'温度 高','s');tx(c,64,210,'時間 短','s','end');tx(c,64,96,'時間 長','s','end');
tx(c,180,288,'接着強度 MPa（演習2、圧力は低いまま）','s');
S.ar=['i','i','b'].map(function(k){var a=H.arrow(c,k);if(k=='i')a.g.lastChild.setAttribute('style','fill:var(--sub)');return a});
S.nd=[46,47,45,54].map(function(v,i){var o=el('g',{},c);el('circle',{cx:S.P[i][0],cy:S.P[i][1],r:27,style:'fill:var(--card);stroke:var('+(i==3?'--ok':'--line')+')','stroke-width':3},o);tx(o,S.P[i][0],S.P[i][1]+8,v,i==3?'B h':'h');return o});
S.un=el('g',{},c);el('circle',{cx:262,cy:92,r:27,fill:'none','class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},S.un);tx(S.un,262,97,'未測定','s');
S.df=[tx(c,190,196,'＋1','b'),tx(c,108,154,'−1','b','end'),tx(c,178,136,'＋8','B h','end')];
S.h4=[tx(c,180,36,'1つずつ変える','b'),tx(c,180,36,'同時に変える','B b')];
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i;
// 1・2
op(S.q,1-s(t,13.3,13.7));S.put(S.L,44,186,80,-1,0);op(S.ask,s(t,2.6,3.1)*(1-s(t,5.4,5.8)));
var w=s(t,6.1,6.8);S.col(S.L,function(v){return v[1]||v[2]?null:v[0]},w);
op(S.g,H.io(t,7.2,7.8,13.1,13.5));op(S.g2,s(t,8.8,9.5));
// 右の立方体：大きくして、因子ごとに割る
var m=s(t,13.6,14.6),k=-1,gap=0,cw=0,b=[14.8,17.2,19.5];
if(t<13.6){k=0;cw=w*(1-s(t,13.1,13.5))}
else if(t<29.8){b.forEach(function(a,i){if(t>=a)k=i});if(k>=0){cw=s(t,b[k],b[k]+.5)*(k<2?1-s(t,b[k]+2,b[k]+2.3):1);gap=34*s(t,b[k]+.2,b[k]+.9)*(k<2?1-s(t,b[k]+1.9,b[k]+2.3):1)}}
else{var p=[30.2,31.3,32.4];p.forEach(function(a,i){if(t>=a)k=i});if(k>=0)cw=s(t,p[k],p[k]+.35)*(k<2?1-s(t,p[k]+.8,p[k]+1.05):1)}
S.put(S.R,216+(58-216)*m,186+(224-186)*m,80+40*m,k,gap);S.col(S.R,k<0?function(){return 0}:function(v){return v[k]},cw);
op(S.R.g,t<25?1-s(t,22.2,22.6):s(t,29.9,30.4));op(S.ttl[1],1-m);
var f5=t>29.7;op(S.ls,t<25?1-s(t,22.2,22.6):s(t,29.9,30.3));op(S.k1,f5?s(t,30,30.5):H.io(t,14.4,14.9,22.2,22.6));
S.it.forEach(function(e,i){op(e,f5?s(t,30.2+1.1*i,30.6+1.1*i):s(t,b[i]+.5,b[i]+.9))});
S.bal.textContent=f5?'同じ16回を、3回使う':['どちら側も、圧力・時間は高4回・低4回','どちら側も、温度・時間は高4回・低4回','どちら側も、温度・圧力は高4回・低4回'][Math.max(0,k)];
op(S.bal,f5?s(t,32.6,33):t>22?1-s(t,22.2,22.6):cw*s(t,14.8,15.3));
// 4
op(S.c,H.io(t,22.5,23,29.5,29.9));
var P=S.P,A=[s(t,23.4,24.2),s(t,24.4,25.2),s(t,26.4,27.4)],q=[[0,1],[0,2],[0,3]];
q.forEach(function(e,i){var a=P[0],z=P[e[1]],d=Math.hypot(z[0]-a[0],z[1]-a[1]),u=(z[0]-a[0])/d,v=(z[1]-a[1])/d,l=33+(d-66)*A[i];S.ar[i].set(a[0]+33*u,a[1]+33*v,a[0]+l*u,a[1]+l*v);op(S.ar[i].g,A[i]>0?1:0);op(S.df[i],s(A[i],.8,1))});
op(S.nd[1],s(t,24,24.4));op(S.nd[2],s(t,25,25.4));op(S.nd[3],s(t,27.2,27.6));op(S.un,1-s(t,26.3,26.7));
op(S.h4[0],1-s(t,25.9,26.3));op(S.h4[1],s(t,26.3,26.7))}});
/* aria: 約34秒のアニメーション。8回の実験で因子Dの水準をA×Bの積にそろえると、Dの列と交互作用ABの列が8行すべて同じになる。効果6の内わけをDからABへ移しても8回の結果は動かず、Dだけを変えた確認の1回だけが動く。DをABCの列にそろえ直すと、混ざる相手はふつう小さい3因子の交互作用に変わる。 */
Teaser.start({day:242,bounds:[0,5.6,14,22.4,30,34.4],gate:5.2,
captions:[
'16通りのうち8回だけ実験し、<span class="D">金型温度D</span>の効果は＋6。なのに<span class="D">D</span>だけ変えても強度は変わらない。なぜ？',
'選んだ8回では、<span class="D">D</span>の水準が<span class="B">AとBの水準の積</span>になっていた。2つの列は8行すべて同じ。',
'<span class="D">D</span>が6でも<span class="B">交互作用AB</span>が6でも、8回の結果は同じ。測れるのは<b>合計</b>だけ。違いは9回目に出る。',
'<span class="D">D</span>を<span class="A">A×B×Cの列</span>にそろえれば、混ざる相手は3因子の交互作用。ふつうは<b>ずっと小さい</b>。',
'試す条件を減らすと、効果は消えずに<b>ほかの効果と合算</b>される。何と合算するかは、測る前に選べる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,Y=S.Y=function(k){return 60+25*k},a=[],b=[],c=[];
for(i=0;i<8;i++){a.push(i&1?1:-1);b.push(i&2?1:-1);c.push(i&4?1:-1)}
S.ab=a.map(function(v,k){return v*b[k]});S.abc=S.ab.map(function(v,k){return v*c[k]});S.c=c;
// ●＝＋、○＝−
function cell(g,x,y,k,p,r){return el('circle',{cx:x,cy:y,r:r||8,'class':k?'f'+k+' l'+k:'','stroke-width':2.2,'fill-opacity':p>0?1:0,style:k?'':'fill:var(--sub);stroke:var(--sub)'},g)}
function col(p,x,n,k,v,t){var g=el('g',{},p);tx(g,x,36,n,t+' b');return{g:g,c:v.map(function(s,j){return cell(g,x,Y(j),k,s)})}}
// 場面1
var q=S.q=el('g',{},svg);tx(q,180,26,'16通りの条件のうち、8回だけ実験','b');
for(i=0;i<16;i++)el('rect',{x:39+18*i,y:40,width:12,height:12,rx:2,'class':'li','stroke-width':1.5,style:(i&8?1:-1)===(i&1?1:-1)*(i&2?1:-1)?'fill:var(--sub)':'fill:none'},q);
function pan(x,n1,y0,y1,s,k){var g=el('g',{},q);tx(g,x,92,n1,'b');el('line',{x1:x-66,x2:x+66,y1:226,y2:226,'class':'li','stroke-width':1.5},g);el('line',{x1:x-40,x2:x+40,y1:y0,y2:y1,'class':'ld','stroke-width':3},g);
 cell(g,x-40,y0,'d',-1).setAttribute('style','fill-opacity:1;fill:var(--bg)');cell(g,x+40,y1,'d',1);tx(g,x-40,244,'D 低い','s');tx(g,x+40,244,'D 高い','s');tx(g,x-k[0],k[1],s,'D h');return g}
S.p1=pan(94,'8回から計算',202,130,'＋6 MPa',[24,128]);S.p2=pan(266,'Dだけ変えて確認',130,130,'±0',[0,164]);
S.qq=tx(q,180,280,'計算は正しく、誤差も小さい。では何が？','b');
// 場面2
var g=S.g=el('g',{},svg);S.rh=el('rect',{x:24,width:128,height:24,rx:6,style:'fill:var(--mk);fill-opacity:.55'},g);
for(i=0;i<8;i++)tx(g,20,Y(i)+4.5,''+(i+1),'s');
col(g,56,'A','',a,'');col(g,116,'B','',b,'');tx(g,86,36,'×','');
S.eq=tx(g,163,0,'＝','b');S.box=el('rect',{x:240,y:16,width:98,height:236,rx:10,fill:'none','class':'ld','stroke-width':2},g);
S.kd=col(g,310,'D','d',S.ab,'D');S.kb=col(g,190,'A×B','b',S.ab,'B');
S.sm=tx(g,289,274,'8行すべて同じ','D b');tx(g,14,274,'●は＋（高い）、○は−（低い）','s','start');S.r2=tx(g,14,292,'積：符号が同じなら＋、違えば−','s','start');
// 場面3
var m=S.m=el('g',{},svg),U=S.U=14;tx(m,58,30,'効果の内わけ','b');S.b1=el('rect',{x:29,width:58,'class':'fd'},m);S.b2=el('rect',{x:29,width:58,'class':'fb'},m);
S.t1=tx(m,58,0,'','D b');S.t2=tx(m,58,0,'','B b');el('line',{x1:20,x2:96,y1:190,y2:190,'class':'li','stroke-width':1.5},m);tx(m,58,232,'合計は','');tx(m,58,256,'いつも 6','b');
tx(m,196,30,'8回の結果（強度）','b');S.y0=190;el('line',{x1:122,x2:350,y1:190,y2:190,'class':'li','stroke-width':1.5},m);
S.dl=el('line',{x1:187,x2:318,y1:88,y2:88,'class':'ld','stroke-width':1.5,'stroke-dasharray':'4 4'},m);
S.ab.forEach(function(s,j){var y=130-s*3*U;cell(m,132+18.5*j,y,'d',s,6.5)});tx(m,196,212,'動かない','b');tx(m,196,234,'●D高い　○D低い','s');
el('line',{x1:290,x2:290,y1:44,y2:204,'class':'li','stroke-width':1.2,'stroke-dasharray':'3 4'},m);tx(m,324,30,'9回目','b');S.n9=cell(m,324,0,'d',-1,8);
tx(m,324,212,'動く','b');tx(m,324,234,'4回目の','s');tx(m,324,250,'Dだけ低く','s');S.cn=tx(m,180,284,'Dを変えても強度は同じ ＝ 効いていたのは AB','b');
// 場面4
var e=S.e=el('g',{},svg);for(i=0;i<8;i++)tx(e,20,Y(i)+4.5,''+(i+1),'s');
col(e,52,'C','',c,'');col(e,108,'A×B','b',S.ab,'B');col(e,178,'A×B×C','a',S.abc,'A');S.ed=col(e,310,'D','d',S.ab,'D');
S.gx=[el('rect',{x:78,y:18,width:60,height:232,rx:10,fill:'none','class':'ld','stroke-width':2},e),el('rect',{x:146,y:18,width:64,height:232,rx:10,fill:'none','class':'ld','stroke-width':2},e)];
S.gt=[tx(e,108,272,'','B b'),tx(e,178,272,'','A b')];tx(e,60,272,'一致','s','end');
S.ar=H.arrow(e,'d');tx(e,310,262,'計算上の効果','D');S.ev=tx(e,310,286,'','D h');tx(e,14,292,'本当は AB＝6、ほかは0の場合','s','start');
// 場面5
var z=S.z=el('g',{},svg);S.zo=[];S.zb=[[92,'D＝A×B','と決めると','AB','b','B',84,'相手が大きいことも'],[268,'D＝A×B×C','と決めると','ABC','a','A',22,'相手はふつう小さい']].map(function(r){var g=el('g',{},z),x=r[0];
 tx(g,x,30,r[1],r[5]+' b');tx(g,x,50,r[2],'s');el('line',{x1:x-62,x2:x+62,y1:236,y2:236,'class':'li','stroke-width':1.5},g);
 el('rect',{x:x-32,y:176,width:64,height:60,'class':'fd','fill-opacity':.3},g);tx(g,x,211,'D','D b');
 var u=el('g',{},g);el('rect',{x:x-32,y:176-r[6],width:64,height:r[6],'class':'f'+r[4],'fill-opacity':.35},u);tx(u,x,176-r[6]/2+5,r[3],r[5]+' b');
 el('rect',{x:x-32,y:176-r[6],width:64,height:60+r[6],fill:'none','class':'ld','stroke-width':2.5},S.zo[S.zo.length]=el('g',{},g));tx(g,x,260,r[7],'b');return u});
S.zt=tx(z,180,286,'箱ぜんぶが「計算した D の効果」','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},Y=S.Y,i;
op(S.q,1-s(t,5.4,5.8));op(S.g,H.io(t,5.8,6.3,13.5,13.9));op(S.m,H.io(t,14.1,14.6,21.9,22.3));op(S.e,H.io(t,22.5,23,29.5,29.9));op(S.z,s(t,30,30.5));
if(t<5.8){op(S.p1,s(t,1,1.5));op(S.p2,s(t,2.4,2.9));op(S.qq,s(t,3.7,4.2));return}
if(t<14){var k=(t-6.8)/.42,x=70*s(t,10.8,12.2);
 S.kb.c.forEach(function(c,j){op(c,s(t,6.9+.42*j,7.15+.42*j))});S.rh.setAttribute('y',Y(Math.max(0,Math.min(7,Math.floor(k))))-12);op(S.rh,H.io(t,6.4,6.8,10.2,10.5));
 S.kb.g.setAttribute('transform','translate('+V(x)+',0)');S.eq.setAttribute('y',Y(Math.max(0,Math.min(7,Math.floor(k))))+5);op(S.eq,H.io(t,6.4,6.8,10.2,10.5));op(S.box,s(t,12.2,12.6));op(S.sm,s(t,12.2,12.6));op(S.kd.g,s(t,10.2,10.7));return}
if(t<22.4){var d=6*(1-s(t,15.6,19.4)),U=S.U,b=6-d;S.b1.setAttribute('y',V(190-d*U));S.b1.setAttribute('height',V(d*U));S.b2.setAttribute('y',V(106));S.b2.setAttribute('height',V(b*U));
 S.b1.setAttribute('fill-opacity',.35);S.b2.setAttribute('fill-opacity',.35);S.t1.setAttribute('y',V(190-d*U/2+5));S.t2.setAttribute('y',V(106+b*U/2+5));S.t1.textContent='D '+d.toFixed(1);S.t2.textContent='AB '+b.toFixed(1);op(S.t1,s(d,1,1.6));op(S.t2,s(b,1,1.6));
 S.n9.setAttribute('cy',V(130+(d-b)/2*U));op(S.dl,s(t,19.4,19.9));op(S.cn,s(t,19.8,20.4));return}
if(t<30){var D=S.ab.slice(),n=0;for(i=0;i<8;i++){var f=S.c[i]<0?s(t,24.4+.8*i,24.8+.8*i):0,v=S.ab[i]*(f>.5?-1:1);D[i]=v;S.ed.c[i].setAttribute('fill-opacity',V(v>0?Math.abs(2*f-1)||0:1-Math.abs(2*f-1)));if(v<0&&(f===0||f===1))S.ed.c[i].setAttribute('fill-opacity',0)}
 var ab=0,abc=0,p=0,pn=0,m=0;D.forEach(function(v,j){if(v===S.ab[j])ab++;if(v===S.abc[j])abc++;if(v>0){p+=3*S.ab[j];pn++}else m+=3*S.ab[j]});
 var E=p/pn-m/(8-pn);S.gt[0].textContent=ab+'/8';S.gt[1].textContent=abc+'/8';op(S.gx[0],ab===8?1:0);op(S.gx[1],abc===8?1:0);
 S.ev.textContent=(E>.05?'＋':'')+(Math.abs(E-Math.round(E))<.01?Math.round(E)+'':E.toFixed(1));
 var h=s(t,24.2,24.4);S.ar.set(ab===8?142:214,135,290,135);op(S.ar.g,ab===8||abc===8?1:0);return}
S.zb.forEach(function(u,j){op(u,s(t,30.8+.5*j,31.3+.5*j));op(S.zo[j],s(t,31.6+.5*j,32+.5*j));u.setAttribute('transform','translate(0,'+V(-24*(1-s(t,30.8+.5*j,31.6+.5*j)))+')')});op(S.zt,s(t,32.2,32.7))}});
/* aria: 約33秒のアニメーション。L₈の7列を7つの点に、交互作用のつながりを線で描いた図に4因子を置くと、圧力と表面処理をどこに置いても、2つ目の交互作用が必ずほかの効果とぶつかる。どの2本の線も1点で交わるからで、+4Nと−4Nが同じ列に入ると0Nに見える。L₁₆の立体では2本の線がすれ違い、別々の列に出る。 */
Teaser.start({day:243,bounds:[0,5.4,15.4,22.2,28.8,33.2],gate:5,
captions:[
'8回の実験 <b>L₈</b> の列は7本。知りたい効果は、主効果4つと交互作用2つで6つ。<span class="D">割り付けられる？</span>',
'<span class="A">温度×時間</span>は、線の3つ目の列に出る。残り4列に<span class="B">圧力と処理</span>をどう置いても、<span class="D">必ずぶつかる</span>。',
'この図では、どの2本の線も<b>1点で交わる</b>。そこで効果は合算され、<span class="A" style="white-space:nowrap">＋4N</span>と<span class="B">−4N</span>なら<span class="D">0N</span>に見える。',
'16回の <b>L₁₆</b> の図は立体。2本の線は<b>すれ違える</b>ので、2つの交互作用が別々の列に出る。',
'列の数だけでは決まらない。因子の重ならない2つの交互作用は、<b>L₈</b>では<span class="D">必ず衝突し</span>、<b>L₁₆</b>なら分けられる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 列番号の規則は繰り上がりなしの和（1^2=3）。7点の図
function pts(cx,y1,w){var h=w*Math.sqrt(3)/2,p={1:[cx-w/2,y1],2:[cx+w/2,y1],4:[cx,y1-h]};p[3]=[cx,y1];p[5]=[cx-w/4,y1-h/2];p[6]=[cx+w/4,y1-h/2];p[7]=[cx,y1-h/3];return p}
S.L=[[1,3,2],[1,5,4],[2,6,4],[1,7,6],[2,7,5],[4,7,3],[3,5,6]];
function path(L,p,w){if(L[0]===3){var r=w*Math.sqrt(3)/6,c=p[7];return'M'+(c[0]-r)+','+c[1]+'a'+r+','+r+' 0 1 0 '+2*r+',0a'+r+','+r+' 0 1 0 '+(-2*r)+',0'}return'M'+p[L[0]]+'L'+p[L[2]]}
function plane(g,cx,y1,w,r){var p=pts(cx,y1,w),o={p:p,l:[],c:{}};S.L.forEach(function(L){el('path',{d:path(L,p,w),fill:'none','class':'li','stroke-width':1.3,'stroke-opacity':.38},g)});
 o.h=['a','b'].map(function(k){return S.L.map(function(L){return el('path',{d:path(L,p,w),fill:'none','class':'l'+k,'stroke-width':5},g)})});
 for(var k=1;k<8;k++){el('circle',{cx:p[k][0],cy:p[k][1],r:r,style:'fill:var(--bg)'},g);o.c[k]=el('circle',{cx:p[k][0],cy:p[k][1],r:r,'fill-opacity':.25,'stroke-width':2.5},g);if(r>10)tx(g,p[k][0],p[k][1]+5,''+k,'b')}return o}
S.li=function(a,b){for(var i=0;i<7;i++)if(S.L[i].indexOf(a)>=0&&S.L[i].indexOf(b)>=0)return i};
// 場面1
var q=S.q=el('g',{},svg);tx(q,180,34,'L₈ の列：7本','b');S.sl=[];for(i=0;i<7;i++){el('rect',{x:19+46.5*i,y:50,width:42,height:52,rx:6,fill:'none','class':'li','stroke-width':1.8},q);tx(q,40+46.5*i,124,'第'+(i+1)+'列','s')}
tx(q,180,164,'知りたい効果：6つ','b');S.ch=[['温度','A'],['時間','A'],['温度×時間','A'],['圧力','B'],['処理','B'],['圧力×処理','B']].map(function(w,j){var g=el('g',{},q),x=[52,134,254][j%3],y=j<3?192:234,W=j%3===2?108:64;
 el('rect',{x:x-W/2,y:y-17,width:W,height:30,rx:8,'class':'f'+w[1].toLowerCase()+' l'+w[1].toLowerCase(),'fill-opacity':.18,'stroke-width':1.8},g);tx(g,x,y+3,w[0],w[1]+' b');return g});
S.qq=tx(q,180,284,'7 − 6 ＝ 1本余る。入る？','b');
// 場面2・3
var g=S.g=el('g',{},svg);S.P=plane(g,140,226,222,15);var p=S.P.p;
S.n={1:tx(g,p[1][0]+2,267,'温度','A b'),2:tx(g,p[2][0],267,'時間','A b'),3:tx(g,p[3][0],267,'温度×時間','A b'),4:tx(g,p[4][0]+22,p[4][1]+1,'','B b','start'),5:tx(g,p[5][0]-22,p[5][1]+1,'','B b','end'),6:tx(g,p[6][0]+22,p[6][1]+1,'','B b','start'),7:tx(g,p[7][0]+22,p[7][1]+5,'','B b','start')};for(i in S.n)S.n[i].setAttribute('style','paint-order:stroke;stroke:var(--bg);stroke-width:4px');
S.rg=el('circle',{r:22,fill:'none','class':'ld','stroke-width':4},g);
S.f=[tx(g,352,36,'','','end'),tx(g,352,64,'','D h','end')];S.bt=tx(g,180,292,'','s');
S.k=el('g',{},g);S.ka=H.arrow(S.k,'a');S.kb=H.arrow(S.k,'b');tx(S.k,292,86,'＋4N','A b');tx(S.k,332,86,'−4N','B b');el('line',{x1:270,x2:352,y1:160,y2:160,'class':'li','stroke-width':1.5},S.k);tx(S.k,311,186,'0N','D h');tx(S.k,311,62,'第3列','b');
S.cr=tx(g,180,292,'','D b');
// 場面4・5：立体のうち1,2,4,8 と 3＝1⊕2, 12＝4⊕8
function solid(g,r){var o={e:[],c:{}};[[1,4],[1,8],[2,4],[2,8]].forEach(function(e){o.e.push([e,el('line',{'class':'li','stroke-width':1.2,'stroke-opacity':.45},g)])});
 function dot(k){var G=el('g',{},g),c=k%4?'a':'b';el('circle',{r:r,style:'fill:var(--bg)'},G);el('circle',{r:r,'class':'f'+c+' l'+c,'fill-opacity':.25,'stroke-width':2.5},G);if(r>10)tx(G,0,5,''+k,'b');o.c[k]=G}
 o.w=[[1,2,'a'],[4,8,'b']].map(function(e){var w=[e,el('line',{style:'stroke:var(--bg)','stroke-width':13},g),el('line',{'class':'l'+e[2],'stroke-width':5},g)];dot(e[0]);dot(e[1]);dot(e[0]^e[1]);return w});return o}
S.put=function(o,cx,cy,R,a,E){var P={},v=function(X,Y,Z){var x=X*Math.cos(a)+Z*Math.sin(a),z=-X*Math.sin(a)+Z*Math.cos(a),c=Math.cos(E),s=Math.sin(E);return[cx+R*x,cy-R*(Y*c-z*s)]};
 P[1]=v(-1,-.75,0);P[2]=v(1,-.75,0);P[4]=v(0,.75,-1);P[8]=v(0,.75,1);P[3]=v(0,-.75,0);P[12]=v(0,.75,0);
 function set(l,e){l.setAttribute('x1',P[e[0]][0].toFixed(1));l.setAttribute('y1',P[e[0]][1].toFixed(1));l.setAttribute('x2',P[e[1]][0].toFixed(1));l.setAttribute('y2',P[e[1]][1].toFixed(1))}
 o.e.forEach(function(e){set(e[1],e[0])});o.w.forEach(function(e){set(e[1],e[0]);set(e[2],e[0])});for(var k in o.c)o.c[k].setAttribute('transform','translate('+P[k][0].toFixed(1)+','+P[k][1].toFixed(1)+')');return P};
var u=S.u=el('g',{},svg);S.T=solid(u,15);S.ul=[tx(u,174,32,'圧力×処理 は第12列：−4N','B b','start'),tx(u,190,260,'温度×時間 は第3列：＋4N','A b'),tx(u,180,288,'15個の点のうち、6個だけを描いた図','s')];S.top=tx(u,180,280,'真上から見ると、交わって見える','b');S.sid=tx(u,14,146,'横から見ると','b','start');S.si2=tx(u,14,166,'離れている','b','start');
var z=S.z=el('g',{},svg);tx(z,92,40,'L₈（8回）','b');tx(z,270,40,'L₁₆（16回）','b');S.Pz=plane(z,92,196,140,8);S.Tz=solid(z,8);tx(z,92,240,'必ず1点で交わる','D b');tx(z,270,240,'すれ違える','b');tx(z,180,280,'線＝2つの列と、その交互作用が出る列','s');
S.zr=el('circle',{cx:92,cy:196,r:14,fill:'none','class':'ld','stroke-width':3.5},z);
return S},
render:function(S,t,H){var s=H.seg,op=H.op,k,i;
op(S.q,1-s(t,5.2,5.6));op(S.g,H.io(t,5.6,6.1,21.7,22.1));op(S.u,H.io(t,22.3,22.8,28.3,28.7));op(S.z,s(t,28.8,29.3));
if(t<5.6){S.ch.forEach(function(g,j){op(g,s(t,.7+.4*j,1.1+.4*j))});op(S.qq,s(t,3.7,4.2));return}
// 平面に色を塗る：a, b は線の番号、X は点の色
function paint(P,a,b,oa,ob,X){for(i=0;i<7;i++){op(P.h[0][i],i===a?oa:0);op(P.h[1][i],i===b?ob:0)}for(k=1;k<8;k++){var c=X[k]||'';P.c[k].setAttribute('class',c?'f'+c+' l'+c:'li');P.c[k].setAttribute('style',c?'':'fill:none')}}
if(t<22.2){var Q=[[4,7],[4,5],[4,6],[5,6],[5,7],[6,7]],T=[8.2,10.6,11.4,12.2,13,13.8],n=-1,X={},s3=t>=15.4,a=0,b=-1,oa=1,ob=1,r=0,v;
 if(!s3){for(i=0;i<6;i++)if(t>=T[i])n=i;oa=s(t,7,7.5);if(t>6.3)X[1]='a';if(t>6.7)X[2]='a';if(t>7.4)X[3]='a';
  if(n>=0){var dt=t-T[n],f=n?0:.5;X[Q[n][0]]=X[Q[n][1]]='b';b=S.li(Q[n][0],Q[n][1]);ob=s(dt,.05+f,.25+f);if(dt>.25+f){r=Q[n][0]^Q[n][1];X[r]='d'}}
 }else{// どの2本を選んでも交わる
  var W=[[5,0],[1,2],[3,1],[4,5],[0,6],[1,4],[2,3],[0,5]],j=Math.max(0,Math.min(7,Math.floor((t-15.8)/.45)));a=W[j][0];b=W[j][1];if(j===0){a=0;b=5}
  S.L[a].forEach(function(p){X[p]='a';if(S.L[b].indexOf(p)>=0)r=p});S.L[b].forEach(function(p){if(p!==r)X[p]='b'});X[r]='d'}
 paint(S.P,a,b,oa,ob,X);var end=s3&&t>18.95,lab=!s3||end;v=s3?[4,7]:n>=0?Q[n]:[];
 for(k=1;k<8;k++){var e=S.n[k];if(k>3)e.textContent=k===v[0]?'圧力':k===v[1]?'処理':'';op(e,lab?(k===1?s(t,6.2,6.6):k===2?s(t,6.6,7):k===3?s(t,7.4,7.8):1):0)}
 S.rg.setAttribute('cx',S.P.p[r||1][0]);S.rg.setAttribute('cy',S.P.p[r||1][1]);op(S.rg,r?1:0);
 S.f[0].textContent=s3?'':'置き方';S.f[1].textContent=n>=0&&!s3?(n+1)+'/6':'';op(S.f[0],n>=0?1:0);
 op(S.cr,r?(s3?(end?0:1):1):0);S.cr.textContent=s3?'交わる点：第'+r+'列':'圧力×処理 は第'+r+'列 → 衝突';
 S.bt.textContent=s3?'同じ列の効果は、足した値しか見えない':'線：2つの列と、その交互作用が出る列';op(S.bt,s3?s(t,19.6,20.1):r?0:s(t,6.8,7.3));
 op(S.k,s(t,19,19.5));var h=s(t,19.5,20.3);S.ka.set(292,160,292,160-60*h);S.kb.set(332,100,332,100+60*h);return}
if(t<28.8){var w=s(t,24,26.2);S.put(S.T,180+20*w,140,92,.6*w,Math.PI/2+(.35-Math.PI/2)*w);op(S.top,s(t,22.8,23.2)*(1-s(t,24,24.4)));op(S.sid,s(t,26,26.5));op(S.si2,s(t,26,26.5));S.ul.forEach(function(e){op(e,s(t,26.2,26.8))});return}
paint(S.Pz,0,5,1,1,{1:'a',2:'a',3:'d',4:'b',7:'b'});var y=s(t,29.8,31.6);S.put(S.Tz,270,136,58,.6*y,Math.PI/2+(.35-Math.PI/2)*y);op(S.zr,s(t,29.8,30.3))}});
/* aria: 約34秒のアニメーション。温度3水準×時間3水準の9つの強度を缶ごとに集め直すと、74Nの2条件が缶3に固まり、中身が同じ缶なのに平均が76Nになる。温度と時間の相性を0から強めると缶の平均だけがずれる。主効果だけの予測は86N、実際は74N。L₉の第3・4列には交互作用が出る。 */
Teaser.start({day:244,bounds:[0,5.4,15,22.4,29.6,34],gate:5,
captions:[
'9回の接着実験で、<span class="D">缶3</span>を使った3回だけ平均が低い。でも3缶の中身は同じで、測定誤差もほぼない。なぜ？',
'温度別でも時間別でも、平均はどれも80N。<b>缶ごとに集め直す</b>と、低い2条件が<span class="D">缶3</span>に固まっている。',
'<b>温度と時間の相性</b>を0から強めてみる。温度別・時間別の平均は動かず、<span class="D" style="white-space:nowrap">缶の平均</span>がずれていく。',
'主効果だけで計算した<span class="A">予測は86N</span>。実際に作ると<span class="D">74N</span>。<b>最適と予測した組は、作って確かめる。</b>',
'L₉の第3・第4列は、空いた列ではない。<span class="D">第1列と第2列の交互作用</span>が出る列。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,g;
// 場面1：3つの缶と平均
g=S.q=el('g',{},svg);S.can=[82,82,76].map(function(v,k){var c=el('g',{},g),x=68+112*k,d=k===2;
el('path',{d:'M'+(x-30)+',84v62a30,9 0 0 0 60,0v-62',style:'fill:var(--line)','fill-opacity':.7,'class':'li','stroke-width':1.5},c);
el('ellipse',{cx:x,cy:84,rx:30,ry:9,style:'fill:var(--card)','class':'li','stroke-width':1.5},c);tx(c,x,126,'缶'+(k+1),'b');
var n=el('g',{},g);tx(n,x,182,'平均','s');tx(n,x,208,v+'N',(d?'D':'A')+' h');return[c,n]});
S.q0=tx(g,180,44,'同じタンクから詰めた、同じ接着剤','s');S.q1=tx(g,180,256,'不良品？　偶然？　ほかの原因？','b');S.q2=tx(g,180,282,'温度3通り×時間3通りの9回。缶は3回ずつ使った','s');
// 場面2・3：9条件のマス
g=S.g=el('g',{},svg);S.lb=el('g',{},g);
['低温','中温','高温'].forEach(function(s,k){tx(S.lb,48,76+42*k,s,'b','end')});['短時間','中','長時間'].forEach(function(s,k){tx(S.lb,84+60*k,42,s,'b')});
S.mn=el('g',{},g);for(i=0;i<3;i++){tx(S.mn,246,76+42*i,'平均 80','B b','start');tx(S.mn,84+60*i,198,'80','B b')}
S.mt=tx(S.mn,180,238,'どの行もどの列も、平均は80N','B b');
S.bn=el('g',{},g);[0,1,2].forEach(function(k){tx(S.bn,68+112*k,36,'缶'+(k+1),k===2?'D b':'b')});
S.av=[82,82,76].map(function(v,k){var a=el('g',{},g);tx(a,68+112*k,216,'平均','s');tx(a,68+112*k,243,v+'N',(k===2?'D':'A')+' h');return a});
S.nt=tx(g,180,282,'3回の実験の平均。マスは「温度・時間」','s');
S.ce=[];for(i=0;i<3;i++)for(j=0;j<3;j++){var c=el('g',{},g),k=(i+j)%3,u=(i-1)*(j-1),o={g:c,k:k,u:u,x:84+60*j,y:70+42*i,n:0};
el('rect',{x:-28,y:-19,width:56,height:38,rx:5,style:'fill:var(--card);stroke:var(--line)'},c);
o.r=el('rect',{x:-28,y:-19,width:56,height:38,rx:5,'class':u>0?'fa':'fd'},c);
o.t=tx(c,0,-1,'','b');o.s=tx(c,0,14,'','s');o.a=['低','中','高'][i]+'・'+['短','中','長'][j];o.c='缶'+(k+1);
o.n=S.ce.filter(function(e){return e.k===k}).length;S.ce.push(o)}
// 場面3：相性のつまみと平均
g=S.v=el('g',{},svg);var X=S.X=function(v){return 208+20*(v-80)};
tx(g,299,66,'相性の強さ','b');el('line',{x1:254,x2:344,y1:92,y2:92,style:'stroke:var(--line)','stroke-width':6,'stroke-linecap':'round'},g);
S.kn=el('circle',{cy:92,r:9,'class':'fd'},g);S.kv=tx(g,299,128,'','D h');tx(g,299,150,'4つの角が増減','s');
el('line',{x1:X(80),x2:X(80),y1:200,y2:272,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);tx(g,X(80),290,'80N','s');
tx(g,8,220,'温度別・時間別','B b','start');el('circle',{cx:X(80),cy:215,r:7,'class':'fb'},g);
tx(g,8,254,'缶別','b','start');S.c1=el('circle',{cy:249,r:7,'class':'fa'},g);S.c3=el('circle',{cy:249,r:7,'class':'fd'},g);
S.t1=tx(g,0,254,'','A b','start');S.t3=tx(g,0,254,'','D b','end');
// 場面4：予測と実際
g=S.w=el('g',{},svg);var Y=S.Y=function(v){return 74+11.5*(88-v)};
tx(g,8,28,'低温・長時間・缶1・撹拌1','b','start');tx(g,352,28,'強度（N）','s','end');
[74,80,86].forEach(function(v){el('line',{x1:36,x2:352,y1:Y(v),y2:Y(v),'class':'li','stroke-width':1,'stroke-opacity':.35},g);tx(g,30,Y(v)+4.5,v+'','s','end')});
S.st=[[74,'全体の平均','80'],[152,'缶1','＋2'],[230,'撹拌1','＋4']].map(function(r){var a=el('g',{},g);tx(a,r[0],Y(74)+30,r[1],'s');tx(a,r[0],Y(74)+50,r[2],'A b');return a});
S.pa=el('path',{'class':'la',fill:'none','stroke-width':4,'stroke-linejoin':'round','stroke-linecap':'round'},g);
S.pd=el('circle',{r:7,'class':'fa'},g);S.pt=tx(g,262,Y(86)-12,'予測 86N','A h');
S.dw=H.arrow(g,'d');S.rt=el('g',{},g);tx(S.rt,300,Y(80)-10,'−12N','D b','end');tx(S.rt,302,Y(74)+34,'実際 74N','D h');
S.w0=tx(g,8,50,'缶も撹拌も、本当は効いていない','s','start');
// 場面5：L9
g=S.e=el('g',{},svg);S.cx=[62,118,232,296];
['温度','時間','第3列','第4列'].forEach(function(s,k){tx(g,S.cx[k],72,s,k>1?'D b':'b')});
S.hb=[2,3].map(function(k){return el('rect',{x:S.cx[k]-24,y:82,width:48,height:150,rx:6,'class':'fd','fill-opacity':.2},g)});
[0,1].forEach(function(k){el('rect',{x:S.cx[k]-24,y:82,width:48,height:150,rx:6,style:'fill:var(--line)','fill-opacity':.6},g)});
for(i=0;i<9;i++){var a=Math.floor(i/3),b=i%3;[a,b,(a+b)%3,(2*a+b)%3].forEach(function(v,k){tx(g,S.cx[k],99+16*i,v+1+'','s')})}
tx(g,90,28,'温度×時間の交互作用','D b','start');el('path',{d:'M62,56V42H118V56','class':'ld',fill:'none','stroke-width':2},g);
S.a1=H.arrow(g,'d');S.a2=H.arrow(g,'d');S.ln=el('path',{'class':'ld',fill:'none','stroke-width':4},g);
S.sl=el('g',{},g);tx(S.sl,90,258,'この例の平方和 0','b');tx(S.sl,264,258,'平方和 72ずつ','D b');tx(S.sl,180,286,'別の因子を置くと、交互作用がその効果に見える','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y;
op(S.q,1-s(t,5.2,5.6));S.can.forEach(function(c,k){op(c[0],s(t,.2+.2*k,.7+.2*k));op(c[1],s(t,1.4+.5*k,1.9+.5*k))});op(S.q0,s(t,.8,1.3));op(S.q1,s(t,3.5,4));op(S.q2,s(t,2.8,3.3));
op(S.g,H.io(t,5.6,6.1,22,22.4));op(S.v,H.io(t,15.6,16.1,22,22.4));op(S.w,H.io(t,22.5,23,29.2,29.6));op(S.e,s(t,29.7,30.2));
// マスの移動：表 → 缶ごと → 表
var th=t<15.3?6:6*s(t,16.8,20),bk=s(t,15,15.6);
S.ce.forEach(function(o){var m=s(t,9.2+.8*(2-o.k),10.2+.8*(2-o.k))*(1-bk),x=o.x+(68+112*o.k-o.x)*m,y=o.y+(70+42*o.n-o.y)*m;
o.g.setAttribute('transform','translate('+x.toFixed(1)+','+y.toFixed(1)+')');o.t.textContent=(80+th*o.u).toFixed(o.u&&th%1?1:0);o.s.textContent=m>.5?o.a:o.c;op(o.s,Math.abs(2*m-1));
o.r.setAttribute('fill-opacity',(o.u?.1+.35*th/6:0).toFixed(2));if(!o.u||th===0)o.r.setAttribute('fill-opacity',0)});
op(S.lb,1-s(t,8.8,9.2)+bk);op(S.mn,H.io(t,6.7,7.2,8.8,9.2));op(S.bn,s(t,9.1,9.6)*(1-s(t,14.8,15.1)));
S.av.forEach(function(a,k){op(a,s(t,11.8+.4*k,12.3+.4*k)*(1-s(t,14.8,15.1)))});op(S.nt,H.io(t,11.8,12.3,14.8,15.1));
// 相性の強さ θ と缶の平均 80+θ/3, 80+θ/3, 80−2θ/3
S.kn.setAttribute('cx',254+90*th/6);S.kv.textContent='±'+th.toFixed(th%1?1:0)+'N';
var h=80+th/3,l=80-2*th/3;S.c1.setAttribute('cx',X(h));S.c3.setAttribute('cx',X(l));
S.t1.textContent='缶1・2　'+h.toFixed(h%1?1:0);S.t1.setAttribute('x',X(h)+14);S.t3.textContent='缶3　'+l.toFixed(l%1?1:0);S.t3.setAttribute('x',X(l)-14);var q=s(th,.6,1.6);op(S.t1,q);op(S.t3,q);
// 予測の積み上げ
var P=[[74,80],[152,80],[152,82],[230,82],[230,86],[262,86]],z=[s(t,23.3,24),s(t,24,24.5),s(t,24.7,25.3),s(t,25.3,25.8),s(t,25.8,26.3)],d='M74,'+Y(80),px=74,py=80;
z.forEach(function(v,k){if(v>0){px=P[k][0]+(P[k+1][0]-P[k][0])*v;py=P[k][1]+(P[k+1][1]-P[k][1])*v;d+='L'+px.toFixed(1)+','+Y(py).toFixed(1)}});
S.pa.setAttribute('d',d);S.pd.setAttribute('cx',px);S.pd.setAttribute('cy',Y(py));
S.st.forEach(function(a,k){op(a,s(t,[23,24,25.3][k],[23.4,24.5,25.8][k]))});op(S.pt,s(t,26.2,26.7));
S.dw.set(314,Y(86),314,Y(86)+(Y(74)-Y(86))*s(t,27,27.8));op(S.dw.g,t>27?1:0);op(S.rt,s(t,27.6,28));op(S.w0,s(t,27.8,28.3));
// 交互作用が2列に出る
var e=s(t,30.6,31.5);S.ln.setAttribute('d','M118,42H'+(118+178*e));op(S.ln,e>0?1:0);
S.a1.set(232,42,232,42+16*s(t,31.2,31.6));S.a2.set(296,42,296,42+16*s(t,31.5,31.9));op(S.a1.g,t>31.2?1:0);op(S.a2.g,t>31.5?1:0);
S.hb.forEach(function(b){b.setAttribute('fill-opacity',(.06+.24*s(t,31.5,32.1)).toFixed(3))});op(S.sl,s(t,31.9,32.5))}});
/* aria: 約34秒のアニメーション。8条件を立方体の頂点に置く。添加剤の有無で2日に分けると、日の差6 MPaがそっくりCの主効果に出る。頂点の割り当てを入れ替えると行き先はABCに移り、どの面にも2日目が2つずつ入るので主効果からは消える。くじで分けると4つの効果に薄く散り、面積の合計は変わらない。 */
Teaser.start({day:245,bounds:[0,5.4,15,22.6,29.8,34],gate:5,
captions:[
'8条件を2日に分けて焼く。<span class="D">2日目</span>は湿度のせいで、全部が6 MPa高く出た。この差は、どの効果に化ける？',
'添加剤で分けると、<span class="D">日の差</span>がそっくりCの効果に出る。<b>頂点を入れ替えると</b>、行き先が動く。',
'この分け方では、どの面にも<span class="D">2日目</span>が2つずつ。向かい合う面を比べると、日の差は引き算で消える。',
'くじで分けると、日の差はたいてい散る。でも、<span class="D">正方形の面積（効果の2乗）</span>の合計は、いつも同じ。',
'日の差は消せない。でも、<b>どの効果に押しつけるかは選べる</b>。いちばん要らない<span class="D">ABC</span>に集める。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,g;
// 場面1：2日分の8条件
g=S.q=el('g',{},svg);S.dy=[0,1].map(function(k){var d=el('g',{},g),x=94+172*k;
el('rect',{x:x-82,y:78,width:164,height:104,rx:8,'class':k?'fd':'','fill-opacity':k?.18:.5,style:k?'':'fill:var(--line)'},d);
tx(d,x,99,(k+1)+'日目：添加剤'+(k?'あり':'なし'),k?'D b':'b');
['低温・短','高温・短','低温・長','高温・長'].forEach(function(s,j){var X=x-39+78*(j%2),Z=110+34*(j>>1);el('rect',{x:X-36,y:Z,width:72,height:29,rx:5,style:'fill:var(--card);stroke:var(--line)'},d);tx(d,X,Z+20,s,'')});return d});
S.ql=el('path',{d:'M184,182H348',style:'stroke:var(--line)','stroke-width':1.5,'stroke-dasharray':'4 4'},g);S.up=H.arrow(g,'d');
S.qt=tx(g,266,30,'全部が＋6 MPa','D b');S.q1=tx(g,180,232,'この6 MPaは、何の効果に見える？','b');S.q2=tx(g,180,262,'A 焼成温度　B 焼成時間　C 添加剤','');S.q3=tx(g,180,286,'汚されない分け方はある？','s');
// 立方体（A 横、B 奥、C 縦）
g=S.c=el('g',{},svg);var P=S.P=function(a,b,c){return[74+96*a+40*b,140-82*c-32*b]};
S.V=[];for(i=0;i<8;i++)S.V.push([i&1,i>>1&1,i>>2]);
S.fl=el('path',{'class':'fb','fill-opacity':.3},g);S.fh=el('path',{'class':'fa','fill-opacity':.3},g);
S.V.forEach(function(v,i){for(var m=1;m<8;m*=2)if(!(i&m)){var p=P.apply(0,v),q=P.apply(0,S.V[i|m]);el('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],'class':'li','stroke-width':1.5,'stroke-opacity':.7},g)}});
S.vx=S.V.map(function(v){var p=P.apply(0,v);el('circle',{cx:p[0],cy:p[1],r:9,style:'fill:var(--card)','class':'li','stroke-width':2},g);return el('circle',{cx:p[0],cy:p[1],r:10,'class':'fd'},g)});
tx(g,122,166,'A 温度','b');tx(g,198,138,'B 時間','b','start');tx(g,60,104,'C 添加剤','b','end');
S.lg=el('g',{},g);el('circle',{cx:246,cy:26,r:7,style:'fill:var(--card)','class':'li','stroke-width':2},S.lg);tx(S.lg,260,31,'1日目','s','start');el('circle',{cx:246,cy:48,r:8,'class':'fd'},S.lg);tx(S.lg,260,53,'2日目','D b','start');
S.dl=tx(g,300,84,'','D b');S.sp=tx(g,300,112,'','b');
// 7つの効果に出る日の差（因子の効果はどれも0とする）
S.N=['A','B','C','AB','AC','BC','ABC'];S.M=[1,2,4,3,5,6,7];S.ex=function(k){return 33+49*k};
S.eff=function(w,k){for(var s=0,i=0;i<8;i++){for(var c=1,b=1;b<8;b*=2)if(S.M[k]&b)c*=i&b?1:-1;s+=c*6*w[i]}return s/4};
S.nm=el('g',{},g);S.N.forEach(function(n,k){tx(S.nm,S.ex(k),290,n,'b')});
S.b=el('g',{},g);el('line',{x1:8,x2:352,y1:242,y2:242,'class':'li','stroke-width':1.5},S.b);
S.br=S.N.map(function(n,k){return{r:el('rect',{x:S.ex(k)-15,width:30,'class':'fd','fill-opacity':.65},S.b),t:tx(S.b,S.ex(k),0,'','D b')}});
S.sq=el('g',{},g);el('line',{x1:8,x2:352,y1:270,y2:270,'class':'li','stroke-width':1.5},S.sq);
S.sr=S.N.map(function(){return el('rect',{'class':'fd ld','fill-opacity':.45,'stroke-width':1.5},S.sq)});
tx(S.sq,302,96,'面積の合計','b');tx(S.sq,302,124,'6² ＝ 36','D h');S.s4=tx(S.sq,302,148,'3²×4 ＝ 36','D b');
S.sn=tx(S.sq,180,198,'','s');S.no=tx(S.b,180,186,'','s');
// 場面3：面の比較
g=S.f=el('g',{},g);S.f1=tx(g,96,216,'','A b');S.f2=tx(g,264,216,'','B b');tx(g,96,244,'（0＋0＋6＋6）÷4 ＝ 3','');tx(g,264,244,'（0＋0＋6＋6）÷4 ＝ 3','');S.f3=tx(g,180,282,'','h');
// 割り当て：2日目に焼く頂点（bit0=A, 1=B, 2=C）
var W=function(l){return S.V.map(function(_,i){return l.indexOf(i)<0?0:1})};
S.w=[W([4,5,6,7]),W([4,1,6,7]),W([4,1,2,7]),W([0,3,4,1]),W([2,0,5,4])];
return S},
render:function(S,t,H){var s=H.seg,op=H.op,P=S.P;
op(S.q,1-s(t,5.2,5.6));op(S.dy[0],s(t,.2,.7));op(S.dy[1],s(t,.8,1.3));var u=s(t,2,3);S.dy[1].setAttribute('transform','translate(0,'+(-30*u)+')');op(S.ql,u);S.up.set(352,182,352,182-30*u);op(S.up.g,u>.3?1:0);
op(S.qt,s(t,2.7,3.1));op(S.q1,s(t,3.2,3.7));op(S.q2,s(t,3.7,4.1));op(S.q3,s(t,4,4.4));
op(S.c,s(t,5.6,6.1));
// 2日目の頂点の移り変わり
var W=S.w,Q=[[10.2,11,0,1],[11.9,12.7,1,2],[24.2,24.8,2,3],[26,26.6,3,4],[29.9,30.5,4,2]],w=W[0],wd=W[0],zz=0;
Q.forEach(function(q){if(t>=q[0]){var z=s(t,q[0],q[1]);zz=z;wd=W[q[z<.5?2:3]];w=W[q[2]].map(function(v,i){return v+(W[q[3]][i]-v)*z})}});
S.vx.forEach(function(v,i){op(v,w[i])});
// 入れ替えの途中は実在しない分け方なので、数値は消し、正方形は消してから次を出す
var mv=Math.max(0,1-10*Math.min(zz,1-zz)),d=6*s(t,7.1,8.8),on3=H.io(t,15.2,15.7,22.3,22.7),on4=H.io(t,22.8,23.3,29.6,29.9),on5=s(t,30.2,30.8);
S.dl.textContent=on4>.01||t>22.5&&t<30?'':'日の差 '+(t<15?d.toFixed(d>5.94?0:1):6)+' MPa';
S.sp.textContent=t<10.2?'分け方：C':t>=12.7&&t<15||t>30?'分け方：ABC':'';
op(S.b,s(t,6.2,6.8)*(1-s(t,14.8,15.2))+on5);op(S.nm,s(t,6.2,6.8)*(1-s(t,14.8,15.2))+on4+on5);
S.br.forEach(function(b,k){var e=S.eff(w,k)*d/6,h=Math.abs(e)*6,p=e>=0;b.r.setAttribute('height',h.toFixed(1));b.r.setAttribute('y',(p?242-h:242).toFixed(1));
b.t.textContent=Math.abs(e)<.05?'0':(p?'＋':'−')+Math.abs(e).toFixed(Math.abs(e)%1>.05&&Math.abs(e)%1<.95?1:0);b.t.setAttribute('y',p?237-h:255+h);b.t.setAttribute('class',Math.abs(e)<.05?'s':'D b');op(b.t,mv)});
S.no.textContent=t<15?'各効果に出る日の差（MPa、因子は効かないとする）':'';op(S.no,1);
// 面の比較 A→B→C
op(S.f,on3);var k=t<17.9?0:t<20?1:2,a=[15.9,17.9,20][k],o=H.io(t,a,a+.4,[17.6,19.7,22.3][k],[17.9,20,22.6][k]),m=[1,2,4][k],n='ABC'[k];
[S.fh,S.fl].forEach(function(f,h){var c=[];S.V.forEach(function(v,i){if((i&m?0:1)===h)c.push(P.apply(0,v))});f.setAttribute('d','M'+c[0]+'L'+c[1]+'L'+c[3]+'L'+c[2]+'z');op(f,t>15&&t<22.7?o:0)});
S.f1.textContent=['高温','長時間','添加剤あり'][k]+'の面の平均';S.f2.textContent=['低温','短時間','添加剤なし'][k]+'の面の平均';S.f3.textContent=n+'の効果に出る日の差 3−3＝0';op(S.f1,o);op(S.f2,o);op(S.f3,s(t,a+.5,a+.9)*(k<2?1-s(t,[17.6,19.7][k],[17.9,20][k]):1));
// 面積の合計は一定
op(S.sq,on4);S.sr.forEach(function(r,k){var e=Math.abs(S.eff(wd,k))*7;op(r,Math.abs(2*zz-1));r.setAttribute('x',S.ex(k)-e/2);r.setAttribute('y',270-e);r.setAttribute('width',e);r.setAttribute('height',e)});
op(S.s4,s(t,24.8,25.2));S.sn.textContent=t<24.5?'ABCの符号で分けたとき':'くじの例'+(t<26.3?1:2)+'：±3が4つ（70通り中56通りがこの型）'}});
/* aria: 約30秒のアニメーション。材料×運転×位置の64マスから16マスだけを残して重ねると、どの材料も各運転・各位置に1回ずつ入るラテン方格になる。運転の差も位置の差も材料の平均では打ち消し合い、両方を引くと点のばらつきが縮んで材料の差が見える。 */
Teaser.start({day:246,bounds:[0,5,12.5,20.5,28.5,33],gate:4.6,
captions:[
'<span class="D">材料</span>4種を<span class="A">運転</span>4回×<span class="B">位置</span>4か所で全部試すと64個。16個で公平に比べられる？',
'各材料からうまく4個ずつ残して重ねると、すき間なく1枚に。<span class="D">どの材料</span>も、各運転・各位置に1回ずつ。',
'だから<span class="D">材料</span>ごとに合計すると、<span class="A">運転のむら</span>も<span class="B">位置のむら</span>も打ち消し合って<b>0</b>。',
'むらを引いても材料の平均は動かず、<b>ばらつきだけが縮む</b>。誤差の平均平方は84.7から4へ。',
'測らなかった48個は<b>交互作用</b>を調べる分。運転・位置・材料の影響が単純な<b>足し算</b>なら、16個で足りる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k;
var sq=S.sq=['ABCD','BDAC','CADB','DCBA'],val=S.val=[[56,45,60,51],[66,48,61,57],[67,51,70,64],[67,60,77,60]],L='ABCD';
// 平均からのずれを表から計算
var m=60,R=S.R=val.map(function(r){return(r[0]+r[1]+r[2]+r[3])/4-m}),C=S.C=[0,1,2,3].map(function(j){return(val[0][j]+val[1][j]+val[2][j]+val[3][j])/4-m});
var M=S.M=[0,0,0,0];for(i=0;i<4;i++)for(j=0;j<4;j++)M[L.indexOf(sq[i][j])]+=val[i][j]/4;
S.sg=function(v){return(v<0?'−':v>0?'+':'')+Math.abs(v)};
// 場面1・2・3・5：4枚の表 → 1枚
var G=S.g=el('g',{},svg);S.cells=[];S.org=[[74,32],[212,32],[74,174],[212,174]];S.op=[.8,.55,.34,.16];
S.ttl=el('g',{},G);for(k=0;k<4;k++)tx(S.ttl,S.org[k][0]+46,S.org[k][1]-10,'材料 '+L[k],'D b');
tx(S.ttl,34,82,'運転','A b');tx(S.ttl,34,100,'×4','A b');tx(S.ttl,34,218,'運転','A b');tx(S.ttl,34,236,'×4','A b');tx(S.ttl,120,140,'位置×4','B b');tx(S.ttl,258,140,'位置×4','B b');
tx(S.ttl,180,290,'4×4×4 ＝ 64個','h');
for(k=0;k<4;k++)for(i=0;i<4;i++)for(j=0;j<4;j++){var on=sq[i][j]===L[k];
 S.cells.push({k:k,i:i,j:j,on:on,r:el('rect',{rx:2,'class':'fd ld','fill-opacity':S.op[k],'stroke-width':1.2},G),t:on?tx(G,0,0,L[k],'b'):null})}
S.lab=el('g',{},svg);for(i=0;i<4;i++){tx(S.lab,96,72+40*i+5,''+(i+1),'A b');tx(S.lab,130+40*i,44,''+(i+1),'B b')}
tx(S.lab,58,137,'運転','A b');tx(S.lab,190,22,'位置','B b');S.n16=tx(S.lab,190,250,'16個で、全部の行と列','h');S.n16b=tx(S.lab,190,276,'同じ行・同じ列に同じ文字はない','s');
// 場面3：むらの札と集計
S.g3=el('g',{},svg);S.rc=[];S.cc=[];
for(i=0;i<4;i++){S.rc.push(tx(S.g3,90,72+40*i+5,S.sg(R[i]),'A b'));S.cc.push(tx(S.g3,130+40*i,44,S.sg(C[i]),'B b'))}
tx(S.g3,44,129,'運転の','A b');tx(S.g3,44,147,'むら','A b');tx(S.g3,190,22,'位置のむら','B b');
S.tl=tx(S.g3,28,262,'','D h');tx(S.g3,52,244,'運転','A b','start');tx(S.g3,52,272,'位置','B b','start');
S.tr=[];S.tc=[];for(i=0;i<4;i++){S.tr.push(tx(S.g3,118+44*i,244,'','A b'));S.tc.push(tx(S.g3,118+44*i,272,'','B b'))}
S.z1=tx(S.g3,312,246,'＝ 0','A h');S.z2=tx(S.g3,312,274,'＝ 0','B h');
S.ring=[0,1,2,3].map(function(){return el('rect',{width:36,height:36,rx:4,fill:'none',style:'stroke:var(--ink)','stroke-width':2.6},S.g3)});
// 場面4：16個の点
G=S.g4=el('g',{},svg);S.Y=function(v){return 246-(v-43)*4.7};
[50,60,70].forEach(function(v){el('line',{x1:44,x2:350,y1:S.Y(v),y2:S.Y(v),'class':'li','stroke-width':.8,'stroke-opacity':.45},G);tx(G,38,S.Y(v)+4,''+v,'s','end')});
tx(G,10,70,'摩耗量','s','start');tx(G,10,86,'(mg)','s','start');
S.X=[90,160,230,300];S.pts=[];
for(k=0;k<4;k++){el('line',{x1:S.X[k]-27,x2:S.X[k]+27,y1:S.Y(M[k]),y2:S.Y(M[k]),'class':'ld','stroke-width':4},G);tx(G,S.X[k],266,L[k],'D b')}
for(i=0;i<4;i++)for(j=0;j<4;j++){k=L.indexOf(sq[i][j]);S.pts.push({i:i,j:j,x:S.X[k]-18+12*i,e:el('circle',{r:4.5,style:'fill:var(--ink)','fill-opacity':.75},G)})}
S.st=[tx(G,14,24,'測ったまま','b','start'),tx(G,14,24,'運転の差を引く','A b','start'),tx(G,14,24,'位置の差も引く','B b','start')];
tx(G,248,24,'誤差の平均平方','s');
var SR=0,SC=0,ST=0,SM=0;for(i=0;i<4;i++){SR+=4*R[i]*R[i];SC+=4*C[i]*C[i];SM+=4*(M[i]-m)*(M[i]-m);for(j=0;j<4;j++)ST+=(val[i][j]-m)*(val[i][j]-m)}
var E=ST-SR-SC-SM;S.ms=[(E+SR+SC)/12,(E+SC)/9,E/6].map(function(v){return tx(G,330,28,v>9?v.toFixed(1):v.toFixed(0),'h')});
S.F=tx(G,200,290,'材料の差：F ＝ '+(SM/3/(E/6)).toFixed(1)+' ＞ 5%の限界 4.76','b');
// 場面5
S.g5=el('g',{},svg);tx(S.g5,190,244,'64個 → 16個','h');tx(S.g5,190,268,'運転を週、位置を商圏、材料を広告に替えても','s');tx(S.g5,190,286,'同じ形で使える（前の週の影響が残らなければ）','s');
S.L=L;return S},
render:function(S,t,H){var s=H.seg,op=H.op,i;
var go=s(t,7,9.4),fade=s(t,5.5,6.6),v3=H.io(t,12.5,13,20.1,20.5),v5=s(t,28.7,29.3);
op(S.g,1-s(t,20.1,20.5)+v5);op(S.ttl,1-s(t,5,5.5));op(S.lab,s(t,9.3,9.9)*(1-s(t,12.4,12.8))+v5);
op(S.n16,t<20?1:0);op(S.n16b,t<20?1:0);op(S.g3,v3);op(S.g4,H.io(t,20.5,21,28.2,28.6));op(S.g5,v5);
// 表のマス：1.2秒かけて1枚ずつ現れ、48個が消え、16個が1枚に重なる
var mk=t<13.2?-1:t<16.4?0:t<17.4?1:t<18.4?2:t<20.6?3:-1;if(t>28)mk=0;
S.cells.forEach(function(c){var o=S.org[c.k],a=s(t,.2+.7*c.k,.7+.7*c.k),z=23+(40-23)*go,x=o[0]+23*c.j,y=o[1]+23*c.i;
 x+=(110+40*c.j-x)*go;y+=(52+40*c.i-y)*go;
 op(c.r,a*(c.on?1:1-fade)*(mk>=0&&mk!==c.k?.45:1));
 if(!c.on&&t>7)return;
 c.r.setAttribute('x',(x+1).toFixed(1));c.r.setAttribute('y',(y+1).toFixed(1));c.r.setAttribute('width',(z-2).toFixed(1));c.r.setAttribute('height',(z-2).toFixed(1));
 if(c.t){c.t.setAttribute('x',(x+z/2).toFixed(1));c.t.setAttribute('y',(y+z/2+5).toFixed(1));op(c.t,s(t,5.6,6.4))}});
// むらの集計
var q=Math.max(0,mk),done=0;S.tl.textContent=S.L[q];
for(i=0;i<4;i++){var j=S.sq[i].indexOf(S.L[q]),on=q>0?1:s(t,13.3+.55*i,13.7+.55*i);
 S.ring[i].setAttribute('x',112+40*j);S.ring[i].setAttribute('y',54+40*i);op(S.ring[i],on);
 S.tr[i].textContent=S.sg(S.R[i]);S.tc[i].textContent=S.sg(S.C[j]);
 // 札が表の外から集計の行へ下りてくる（最初の材料だけ）
 var u=q>0?1:s(t,13.4+.55*i,14.1+.55*i);
 S.tr[i].setAttribute('x',(90+(118+44*i-90)*u).toFixed(1));S.tr[i].setAttribute('y',(77+40*i+(244-77-40*i)*u).toFixed(1));op(S.tr[i],on);
 S.tc[i].setAttribute('x',(130+40*j+(118+44*i-130-40*j)*u).toFixed(1));S.tc[i].setAttribute('y',(44+228*u).toFixed(1));op(S.tc[i],on)}
op(S.z1,s(t,15.5,15.9));op(S.z2,s(t,15.5,15.9));
// 点からむらを引く
var a=s(t,22.2,23.4),b=s(t,24.6,26);
S.pts.forEach(function(p){p.e.setAttribute('cx',p.x);p.e.setAttribute('cy',S.Y(S.val[p.i][p.j]-a*S.R[p.i]-b*S.C[p.j]).toFixed(1))});
var A=s(t,22,22.3),A2=s(t,22.4,22.7),B=s(t,24.4,24.7),B2=s(t,24.8,25.1);
op(S.st[0],1-A);op(S.st[1],A2*(1-B));op(S.st[2],B2);op(S.ms[0],1-s(t,23,23.2));op(S.ms[1],s(t,23.3,23.5)*(1-s(t,25.6,25.8)));op(S.ms[2],s(t,25.9,26.2));op(S.F,s(t,26.4,26.9))}});
/* aria: 約30秒のアニメーション。炉8回に試験片を4つずつ入れる。炉のぶれが変わると、同じ炉の4つはまとめて上下し、温度の差は揺れるが塗料の差は変わらない。普通の二元配置で、大きさ5と1の2種類の誤差を混ぜて2にすると、温度は誤って有意になりやすく、塗料はなりにくい。 */
Teaser.start({day:247,bounds:[0,5,13.5,21.5,28.5,33],gate:4.6,
captions:[
'炉8回で試験片32個。温度も塗料も効果なしなら、<b>普通の二元配置</b>で「有意」が出る率は5%ずつ？',
'炉のぶれは、同じ炉の4つを<b>まとめて</b>動かす。<span class="D">温度の差</span>は揺れ、<span class="A">塗料の差</span>は動かない。',
'普通の二元配置は、2つの誤差を<b>混ぜて1つ</b>にする。<span class="D">温度</span>には小さすぎ、<span class="A">塗料</span>には大きすぎる。',
'日ごとに替える<span class="D">検索ロジック</span>。誤差を人数で計算すると、同じ日の相関が0.003でも誤報は約33%。',
'割り付けた単位が、誤差の単位。<span class="D">温度</span>は炉8回、<span class="A">塗料</span>は炉の中の試験片で測る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k;
// 場面1：炉8回と試験片32個
var G=S.g1=el('g',{},svg);S.ov=[];
for(j=0;j<8;j++){var g=el('g',{},G),x=62+72*(j%4),y=j<4?34:124,o=[[3,1,4,2],[2,4,1,3],[1,3,2,4],[4,2,3,1],[2,1,3,4],[4,3,1,2],[3,4,2,1],[1,2,4,3]][j];
 el('rect',{x:x,y:y,width:62,height:62,rx:8,'class':'fd ld','fill-opacity':j<4?.12:.4,'stroke-width':2},g);
 for(k=0;k<4;k++)tx(g,x+19+24*(k%2),y+27+22*(k>>1),''+o[k],'A b');S.ov.push(g)}
tx(G,30,70,'低温','D b');tx(G,30,160,'高温','D b');tx(G,200,20,'1枠＝炉の運転1回、数字＝塗料の種類','s');
S.q=el('g',{},G);tx(S.q,110,232,'温度','D b');tx(S.q,110,262,'5%？','D h');tx(S.q,250,232,'塗料','A b');tx(S.q,250,262,'5%？','A h');tx(S.q,180,287,'効果がないのに有意と出る率','s');
// 場面2：試験片のぶれ e と炉のぶれ w は平均0・標準偏差1の乱数（種は固定）
var r=H.rng(94640),n=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())};
S.e=[];for(j=0;j<8;j++)S.e.push([n(),n(),n(),n()]);S.w=[[0,0,0,0,0,0,0,0]];for(i=0;i<3;i++){var w=[];for(j=0;j<8;j++)w.push(n());S.w.push(w)}
G=S.g2=el('g',{},svg);S.Y=function(v){return 140-27*v};S.X=function(j){return 34+38*j+(j>3?26:0)};
S.col=[];for(j=0;j<8;j++){var c={};S.col.push(c);
 c.b=el('rect',{x:S.X(j)-13,width:26,rx:8,'class':'fd','fill-opacity':j<4?.12:.3},G);
 c.l=el('line',{x1:S.X(j),x2:S.X(j),'class':'la','stroke-width':3},G);
 c.d=[0,1,2,3].map(function(k){return el('circle',{cx:S.X(j)+(k%3?(k==1?-7:7):0),r:k%3?3:5,'class':k%3?'':'fa',style:k%3?'fill:var(--sub)':''},G)})}
S.m=[0,4].map(function(j){return el('line',{x1:S.X(j)-16,x2:S.X(j+3)+16,'class':'ld','stroke-width':3.5},G)});
tx(G,S.X(1.5),20,'低温の炉4回','D b');tx(G,S.X(5.5),20,'高温の炉4回','D b');
S.dT=tx(G,95,270,'','D h');S.dP=tx(G,268,270,'','A h');tx(G,95,290,'高温−低温の平均','s');tx(G,268,290,'塗料4−1の平均（線の両端）','s');tx(G,6,20,'強度↑','s','start');
// 場面3：自由度を横幅、誤差の大きさを高さにした2つの水槽
G=S.g3=el('g',{},svg);S.b=182;S.u=27;
S.t1=el('rect',{x:30,width:75,'class':'fd','fill-opacity':.6},G);S.t2=el('rect',{x:105,width:225,'class':'fa','fill-opacity':.6},G);
S.mx=el('rect',{x:30,width:300,style:'fill:var(--sub)'},G);
el('path',{d:'M30,34V182H330V34','class':'li',fill:'none','stroke-width':2},G);S.wall=el('line',{x1:105,x2:105,y1:34,y2:182,'class':'li','stroke-width':3},G);
S.n5=el('line',{x1:30,x2:105,y1:47,y2:47,'class':'ld','stroke-width':2.5,'stroke-dasharray':'5 4'},G);S.n1=el('line',{x1:105,x2:330,y1:155,y2:155,'class':'la','stroke-width':2.5,'stroke-dasharray':'5 4'},G);
tx(G,67,24,'炉どうし','D b');tx(G,217,24,'炉の中','A b');tx(G,67,200,'自由度 6','s');tx(G,217,200,'自由度 18','s');
S.v5=tx(G,113,55,'5','D h','start');S.v1=tx(G,217,146,'1','A h');S.v2=tx(G,217,120,'混ぜると 2','h');
S.r1=el('g',{},G);tx(S.r1,20,234,'温度：5 が要るのに 2','D b','start');tx(S.r1,342,235,'誤報 21%','D h','end');
S.r2=el('g',{},G);tx(S.r2,20,264,'塗料：1 で済むのに 2','A b','start');tx(S.r2,342,265,'誤報 0.6%','A h','end');
tx(G,180,290,'高さ＝平均平方の期待値（ぶれの分散は炉も試験片も1）','s');
// 場面4：人数で計算した標準誤差を1とした、差の実際の広がり
G=S.g4=el('g',{},svg);S.X4=function(z){return 180+32*z};
S.a4=[el('path',{'class':'fd','fill-opacity':.65},G),el('path',{'class':'fd','fill-opacity':.65},G)];
el('path',{'class':'li',fill:'none','stroke-width':1.6,'stroke-dasharray':'5 4',d:H.curve(S.nd=function(x,s){s=s>1?s:1;return 190-130/s*Math.exp(-Math.pow((x-180)/32/s,2)/2)},14,346,110)},G);
S.c4=el('path',{'class':'ld',fill:'none','stroke-width':3},G);el('line',{x1:10,x2:350,y1:190,y2:190,'class':'li','stroke-width':1},G);
[-1.96,1.96].forEach(function(z){el('line',{x1:S.X4(z),x2:S.X4(z),y1:95,y2:196,'class':'li','stroke-width':1.5},G);tx(G,S.X4(z),212,z<0?'−1.96':'1.96','s')});
tx(G,12,24,'効果なしのときの差の広がり','s','start');tx(G,12,42,'（人数で割った標準誤差＝1）','s','start');tx(G,290,82,'有意','b');tx(G,70,82,'有意','b');
S.rh=tx(G,180,240,'','b');S.fp=tx(G,180,270,'','D h');tx(G,180,291,'1日1,000人。日ごとに検索ロジックを割り付け','s');
// 場面5
G=S.g5=el('g',{},svg);
[52,146,240].forEach(function(x,j){el('rect',{x:x,y:96,width:70,height:84,rx:10,'class':'fd ld','fill-opacity':[.12,.4,.12][j],'stroke-width':2.5},G);
 for(k=0;k<4;k++)el('circle',{cx:x+21+28*(k%2),cy:122+32*(k>>1),r:8,'class':'fa','fill-opacity':[.35,.55,.75,1][k]},G)});
el('path',{d:'M87,88V72H275V88M181,72V88','class':'ld',fill:'none','stroke-width':3},G);
tx(G,181,34,'炉どうしの差','D h');tx(G,181,58,'→ 温度の誤差（日ごとの検索ロジックも）','D b');
el('path',{d:'M165,188V202H197V188','class':'la',fill:'none','stroke-width':3},G);
tx(G,181,232,'炉の中の差','A h');tx(G,181,257,'→ 塗料の誤差（人ごとのボタンの色も）','A b');tx(G,181,286,'1つの実験に、誤差は2つ','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,j,k;
op(S.g1,1-s(t,5,5.4));S.ov.forEach(function(g,j){op(g,s(t,.2+.25*j,.6+.25*j))});op(S.q,s(t,3,3.6));
op(S.g2,H.io(t,5.4,5.9,13.1,13.5));op(S.g3,H.io(t,13.5,14,21.1,21.5));op(S.g4,H.io(t,21.5,22,28.1,28.5));op(S.g5,s(t,28.6,29.2));
if(t>5&&t<13.7){ // 炉のぶれ：なし → 1組目 → 2組目 → 3組目
 var a=[s(t,6.8,7.8),s(t,8.8,9.9),s(t,10.9,12)],m=[0,0],p=0;
 S.col.forEach(function(c,j){var w=S.w[1][j]*a[0];w+=(S.w[2][j]-w)*a[1];w+=(S.w[3][j]-w)*a[2];
  var v=S.e[j].map(function(x){return x+w}),hi=Math.max.apply(0,v),lo=Math.min.apply(0,v);
  c.b.setAttribute('y',(S.Y(hi)-9).toFixed(1));c.b.setAttribute('height',(S.Y(lo)-S.Y(hi)+18).toFixed(1));
  c.l.setAttribute('y1',S.Y(v[0]).toFixed(1));c.l.setAttribute('y2',S.Y(v[3]).toFixed(1));
  v.forEach(function(x,k){c.d[k].setAttribute('cy',S.Y(x).toFixed(1));m[j>3?1:0]+=x/16});p+=(v[3]-v[0])/8});
 S.m.forEach(function(e,i){e.setAttribute('y1',S.Y(m[i]).toFixed(1));e.setAttribute('y2',S.Y(m[i]).toFixed(1))});
 var f=function(x){return(x<-.05?'−':'+')+Math.abs(x).toFixed(1)};S.dT.textContent='温度の差 '+f(m[1]-m[0]);S.dP.textContent='塗料の差 '+f(p)}
if(t>13.4&&t<21.6){ // 水槽：水の量（平方和）を保ったまま高さがそろう
 var q=s(t,16.2,18),h1=5-3*q,h2=1+q,u=S.u,b=S.b;
 S.t1.setAttribute('y',b-u*h1);S.t1.setAttribute('height',u*h1);S.t2.setAttribute('y',b-u*h2);S.t2.setAttribute('height',u*h2);
 S.mx.setAttribute('y',b-u*2);S.mx.setAttribute('height',u*2);op(S.mx,.45*s(t,17.6,18.3));op(S.wall,1-s(t,15.7,16.2));
 op(S.v5,1);op(S.v1,1-s(t,16,16.3));op(S.v2,s(t,18,18.5));op(S.n5,s(t,15.2,15.7));op(S.n1,s(t,15.2,15.7));op(S.r1,s(t,18.7,19.3));op(S.r2,s(t,19.6,20.2))}
if(t>21.4&&t<28.6){var ro=.003*s(t,23.2,26),sd=Math.sqrt(1+999*ro),c=function(x){return S.nd(x,sd)};
 S.c4.setAttribute('d',H.curve(c,14,346,90));S.a4[0].setAttribute('d',H.curve(c,14,S.X4(-1.96),30)+'V190H14z');S.a4[1].setAttribute('d',H.curve(c,S.X4(1.96),346,30)+'V190H'+S.X4(1.96)+'z');
 // 両側確率 P(|Z|>1.96/sd) を数値積分で
 var z=1.96/sd,I=0,n=40;for(k=0;k<n;k++)I+=Math.exp(-Math.pow((k+.5)*z/n,2)/2)*z/n;
 S.rh.textContent='同じ日の2人の相関 '+ro.toFixed(4);S.fp.textContent='誤報 '+(100*(1-2*I/2.5066282746)).toFixed(0)+'%'}}});
/* aria: 約34秒のアニメーション。同じ人が測り直すと値は狭い山にそろうが、人が替わると山ごと左右にずれる。人の癖の標準偏差を0から3マイクロメートルに上げると、2人の差が8マイクロメートル以上になる確率は0.5%から約12%に増える。同じ人の測り直しを増やしても癖は残り、人を替えて平均すると減る。 */
Teaser.start({day:248,bounds:[0,5,13.5,21.5,29,34],gate:4.6,
captions:[
'同じ部品を<span class="A">担当A</span>と<span class="B">担当B</span>が測ると8µm違う。測り直しのぶれは2µmしかない。どちらかのミス？',
'同じ人が測り直せば、値はよくそろう。でも人が替わると、<span class="D">人の癖</span>の分だけ<b>山ごとずれる</b>。',
'<span class="D">人の癖</span>の標準偏差が3µmなら、2人の差が8µm以上になる確率は0.5%から<b style="white-space:nowrap">約12%</b>へ。珍しくない。',
'平均しても、<span class="A">同じ人の測り直し</span>では癖が残る。<span class="B">人を替えて</span>測れば、癖も平均されて減る。',
'測り直しのぶれが<b>繰り返し性</b>、人が替わって加わるぶれが<span class="D">再現性</span>。前者が小さいだけでは安心できない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var phi=function(x){return Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)};
var tail=S.tail=function(z){var n=200,h=z/n,s=0;for(var j=0;j<=n;j++)s+=(j==0||j==n?1:j%2?4:2)*phi(h*j);return 1-2*s*h/3}; // P(|Z|≥z)
var qn=function(p){var a=-5,b=5;for(var j=0;j<30;j++){var m=(a+b)/2,c=m<0?tail(-m)/2:1-tail(m)/2;c<p?a=m:b=m}return(a+b)/2};
var X=S.X=function(v){return 186+12*v};
// 場面1
var q=S.q=el('g',{},svg);tx(q,180,34,'同じ部品を1回ずつ測定','b');
el('line',{x1:40,x2:332,y1:130,y2:130,'class':'li','stroke-width':1.5},q);
[[-4,'a','担当A','A b'],[4,'b','担当B','B b']].forEach(function(r){el('circle',{cx:X(r[0]),cy:130,r:9,'class':'f'+r[1]},q);tx(q,X(r[0])+(r[0]<0?-30:30),108,r[2],r[3])});
S.gp=el('g',{},q);el('path',{d:'M'+X(-4)+',88H'+X(4)+'M'+X(-4)+',80V96M'+X(4)+',80V96','class':'ld','stroke-width':3,fill:'none'},S.gp);tx(S.gp,X(0),74,'8µm','D h');
S.rp=el('g',{},q);el('path',{d:'M'+X(-1)+',168H'+X(1)+'M'+X(-1)+',161v14M'+X(1)+',161v14','class':'li','stroke-width':3,fill:'none'},S.rp);tx(S.rp,X(0),194,'測り直しのぶれ（標準偏差）2µm','');
S.gu=['Aのミス？','Bのミス？','どちらでもない？'].map(function(w,k){return tx(q,[62,162,280][k],248,w,'b')});
// 場面2・5：3人それぞれの測り直し24回（正規分布を24等分した代表値）
var g=S.g=el('g',{},svg);S.t0=el('line',{x1:X(0),x2:X(0),y1:44,y2:272,'class':'li','stroke-width':1.8,'stroke-dasharray':'5 4'},g);S.tt=tx(g,X(0),291,'本当の寸法','s');
var r=H.rng(3);S.L=[[-3.2,104,'a','担当A','A b'],[3,180,'b','担当B','B b'],[.6,256,'i','担当C','b']].map(function(o,k){
var c=el('g',{},g),L={c:c,b:o[0],y:o[1],bin:{}},st=o[2]=='i'?'fill:var(--sub)':'';
L.h=el('path',{'class':'f'+o[2]+' l'+o[2],'fill-opacity':.2,'stroke-width':2,d:H.curve(function(x){return -110*phi((x-X(o[0]))/24)},X(o[0]-6.4),X(o[0]+6.4),50)+'z'},c);if(st)L.h.setAttribute('style',st);
el('line',{x1:60,x2:340,y1:0,y2:0,'class':'li','stroke-width':1.2},c);L.nm=tx(c,12,-4,o[3],o[4],'start');
L.p=el('path',{'class':'l'+o[2],fill:'none','stroke-width':8,'stroke-linecap':'round'},c);
var P=[];for(i=0;i<24;i++)P.push([r(),o[0]+2*qn((i+.5)/24)]);P.sort(function(a,b){return a[0]-b[0]});
L.d=P.map(function(p){var b=Math.floor(p[1]-o[0]+.5),n=L.bin[b]=(L.bin[b]||0)+1;return[X(o[0]+b),-9*(n-.5)]});
L.ar=H.arrow(c,'d');return L});
S.kz=tx(g,X(0)+8,51,'人の癖','D b','start');
// 場面3：2人の差の分布
var w=S.w=el('g',{},svg),V=S.V=function(v){return 180+11*v},B=S.B=226;
tx(w,180,32,'2人の差が 8µm 以上になる確率','b');S.pc=el('text',{x:180,y:70,'class':'D h','text-anchor':'middle',style:'font-size:34px'},w);
S.fl=el('path',{style:'fill:var(--line)','fill-opacity':.6},w);S.ou=el('path',{'class':'fd','fill-opacity':.75},w);S.cv=el('path',{'class':'li',fill:'none','stroke-width':2.5},w);
el('path',{d:'M14,'+B+'H346','class':'li','stroke-width':1.5},w);el('path',{d:'M'+V(-8)+',130V'+B+'M'+V(8)+',130V'+B,'class':'ld','stroke-width':2,'stroke-dasharray':'5 4',fill:'none'},w);
[-8,0,8].forEach(function(v){tx(w,V(v),B+17,v<0?'−8µm':v?'+8µm':'差 0','s')});
tx(w,14,281,'人の癖','D b','start');el('line',{x1:84,x2:244,y1:276,y2:276,style:'stroke:var(--line)','stroke-width':6,'stroke-linecap':'round'},w);S.kn=el('circle',{cy:276,r:8,'class':'fd'},w);S.kt=tx(w,258,281,'','b','start');
S.f=function(d){return function(x){return B-900*phi((x-180)/11/d)/d}};
// 場面4：平均の誤差（標準偏差）。同じ人 √(9+4/n)、人を替える √((9+4)/n)
var c=S.c=el('g',{},svg),N=S.N=function(n){return 48+20*(n-1)},Y=S.Y=function(v){return 262-54*v};S.f1=function(n){return Math.sqrt(9+4/n)};S.f2=function(n){return Math.sqrt(13/n)};
tx(c,14,32,'平均した値の誤差（標準偏差、µm）','b','start');el('path',{d:'M40,46V262H346',fill:'none','class':'li','stroke-width':1.5},c);[0,1,2,3,4].forEach(function(v){tx(c,30,Y(v)+4,''+v,'s','end')});[1,5,10].forEach(function(v){tx(c,N(v),280,v+'回','s')});
el('line',{x1:40,x2:236,y1:Y(3),y2:Y(3),'class':'ld','stroke-width':2,'stroke-dasharray':'5 4'},c);tx(c,140,Y(3)+20,'癖の3µmは残る','D b');
S.k1=el('path',{'class':'la',fill:'none','stroke-width':3.5},c);S.k2=el('path',{'class':'lb',fill:'none','stroke-width':3.5},c);S.e1=el('circle',{r:7,'class':'fa'},c);S.e2=el('circle',{r:7,'class':'fb'},c);
S.v1=tx(c,0,0,'','A h','start');S.v2=tx(c,0,0,'','B h','start');S.n1=tx(c,0,0,'同じ人','A b','start');S.n2=tx(c,0,0,'人を替える','B b','start');
// 場面5：全員ぶんの広い山
var z=S.z=el('g',{},svg);el('path',{d:H.curve(function(x){return 220-240*2/Math.sqrt(13)*phi((x-X(0))/12/Math.sqrt(13))},30,342,80),'class':'ld',fill:'none','stroke-width':3.5,'stroke-dasharray':'8 5'},z);
tx(z,180,80,'誰かが1回測った値の散らばり','D b');tx(z,180,262,'山の幅（標準偏差）2µm ＝ 繰り返し性','b');tx(z,180,287,'山のずれ（標準偏差）3µm ＝ 再現性','D b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,F=function(v){return v.toFixed(1)};
op(S.q,1-s(t,4.9,5.4));op(S.gp,s(t,.8,1.4));op(S.rp,s(t,1.8,2.4));S.gu.forEach(function(g,k){op(g,s(t,2.7+.4*k,3.2+.4*k))});
var m=s(t,30,31.4),on=H.io(t,5.4,5.9,13,13.4)+s(t,29.2,29.8);op(S.g,on);op(S.t0,1-m);op(S.tt,1-m);
S.L.forEach(function(L,k){var a=[6,8.4,10][k],w=[2,1.2,1.2][k],y=L.y+(220-L.y)*m,d='';
L.c.setAttribute('transform','translate(0,'+F(y)+')');op(L.c,s(t,a-.4,a));op(L.nm,1-m);
L.d.forEach(function(p,j){var v=Math.max(0,Math.min(1,(t-a-w*j/24)/.35));if(v)d+='M'+F(p[0])+','+F(p[1]-40*(1-v*v))+'h.01'});L.p.setAttribute('d',d||'M-9,-9');op(L.p,1-m);L.h.setAttribute('transform','scale(1,'+(1+1.18*m).toFixed(3)+')');op(L.h,s(t,a+w,a+w+.4));
var u=s(t,a+w+.1,a+w+.6);L.ar.set(X(0),-58,X(0)+(X(L.b)-X(0))*u,-58);op(L.ar.g,(k<2?u:0)*(1-m))});
op(S.kz,s(t,8.4,8.9)*(1-m));
op(S.w,H.io(t,13.5,14.1,21.1,21.5));var h=3*s(t,16,19.4),d=Math.sqrt(2*(4+h*h)),f=S.f(d),B=S.B,V=S.V,A=function(p,q){return'M'+F(p)+','+B+H.curve(f,p,q,40).replace('M','L')+'V'+B+'z'};
S.fl.setAttribute('d',A(V(-8),V(8)));S.ou.setAttribute('d',A(14,V(-8))+A(V(8),346));S.cv.setAttribute('d',H.curve(f,14,346,90));var p=100*S.tail(8/d);S.pc.textContent=(p<.95?p.toFixed(1):p.toFixed(0))+'%';
S.kn.setAttribute('cx',84+160*h/3);S.kt.textContent=h<.01?'0 ＝ 同じ人':h.toFixed(1)+'µm';
op(S.c,H.io(t,21.5,22.1,28.6,29));var n=1+9*s(t,23,26.6),x=S.N(n);[[S.f1,S.k1,S.e1,S.v1,S.n1,-10],[S.f2,S.k2,S.e2,S.v2,S.n2,12]].forEach(function(o,k){var v=o[0](n),y=S.Y(v);
o[1].setAttribute('d',H.curve(function(u){return S.Y(o[0](1+(u-48)/20))},48,x+.01,50));o[2].setAttribute('cx',F(x));o[2].setAttribute('cy',F(y));
o[3].setAttribute('x',F(x+14));o[3].setAttribute('y',F(y+7));o[3].textContent=v.toFixed(1)+'µm';op(o[3],s(n,k?2.2:2.2,3));o[4].setAttribute('x',F(x+14));o[4].setAttribute('y',F(y+(k?28:-16)));op(o[4],s(n,2.2,3))});
op(S.z,s(t,31.2,32))}});
/* aria: 約33秒のアニメーション。接着剤4種を炉4つに3種ずつ入れた強度の点。炉4だけ全体に低く、そこにDがいない。炉ごとの高さの差を取り除くと点がそろい、平均が1位だったDは56.3から51.3へ下がって最下位になる。どの2種も同じ炉で2回ずつ出会うので、どの差も同じ精度で比べられる。 */
Teaser.start({day:249,bounds:[0,5,13,21.5,28.5,33],gate:4.6,
captions:[
'接着剤4種の強度。炉に3枚しか入らず、4回に分けて3枚ずつ試した。平均1位の<span class="D">D</span>を採用してよい？',
'<span class="D">D</span>は、入った3つの炉のどれでも最下位（炉2は同点）。しかも弱く出た<b><span style="white-space:nowrap">炉4</span>に、Dだけいない</b>。',
'<b>炉の高さの違いを取り除く</b>。点をそろえると、平均1位だった<span class="D">D</span>は<b>最下位</b>に落ちる。',
'どの2種も<b>同じ炉で2回ずつ</b>出会うように組んだ。だから、どの差も<b>同じ精度</b>で分かる。',
'1つの炉に全種が入らないと、単純平均に<b>どの炉に当たったかの運</b>が混ざる。比べるなら、同じ炉の中で。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,n='ABCD',i,j;
// 本文の表。行＝炉、列＝A〜D
var Y0=[[0,67,64,61],[61,0,58,58],[55,57,0,50],[41,42,37,0]],G=0,T=[0,0,0,0],R=[0,0,0,0];Y0.forEach(function(r,j){r.forEach(function(v,i){G+=v;T[i]+=v;R[j]+=v})});
var tau=T.map(function(v,i){var q=v;Y0.forEach(function(r,j){if(r[i])q-=R[j]/3});return q*3/8});// a=kQ/(λt)
S.be=R.map(function(v,j){var m=0;Y0[j].forEach(function(y,i){if(y)m+=tau[i]});return v/3-G/12-m/3});S.mu=G/12;
S.m0=T.map(function(v){return v/3});S.m1=tau.map(function(a){return S.mu+a});
S.Y=function(v){return 262-6.9*(v-36)};S.Z=function(v){return 240-27*(v-51)};
function ball(p,i,r){var g=el('g',{},p);el('circle',{r:r,'class':i==2?'li':'f'+'ab d'[i]+' l'+'ab d'[i],style:i==2?'fill:var(--line)':'','fill-opacity':i==3?.4:.2,'stroke-width':i==3?2.6:1.6},g);tx(g,0,4.8,n[i],['A b','B b','b','D b'][i]);g.at=function(x,y){g.setAttribute('transform','translate('+x.toFixed(1)+','+y.toFixed(1)+')')};return g}
// 場面1：単純平均
var q=S.q=el('g',{},svg);tx(q,180,32,'平均の強度（MPa）','s');S.r=[3,1,2,0].map(function(i,k){var g=el('g',{},q),y=66+48*k;ball(g,i,13).at(30,y);
S['w'+k]=el('rect',{x:54,y:y-13,height:26,rx:4,'class':i==2?'':'f'+'ab d'[i],style:i==2?'fill:var(--sub)':'','fill-opacity':i==3?.6:.3},g);tx(g,346,y+7,S.m0[i].toFixed(1),(i==3?'D ':'')+'h','end');return g});S.ord=[3,1,2,0];
S.qq=tx(q,180,272,'1位の D を採用？　それとも？','b');
// 場面2・3
var g=S.g=el('g',{},svg),C=S.C=[36,94,152,210];
S.lv=C.map(function(x,j){tx(g,x,288,'炉'+(j+1),j==3?'b':'');return el('rect',{x:x-26,width:52,height:7,rx:3,style:'fill:var(--mk)'},g)});
S.lg=el('g',{},g);tx(S.lg,10,240,'帯 ＝ 炉の高さ','s','start');tx(S.lg,10,257,'（入った種類の違いも調整）','s','start');tx(g,200,34,'上ほど強い','s');S.no=tx(g,C[3],186,'D なし','D b');
S.pt=[];Y0.forEach(function(r,j){var k=0;r.forEach(function(v,i){if(v)S.pt.push({g:ball(g,i,8.6),x:C[j]+17*(k++-1),v:v,j:j,i:i})})});
el('line',{x1:248,x2:248,y1:22,y2:270,'class':'li','stroke-width':1.2,'stroke-dasharray':'3 4'},g);S.mt=el('g',{},g);tx(S.mt,304,34,'平均','b');tx(S.mt,304,52,'（目盛りは拡大）','s');
S.av=[0,1,2,3].map(function(i){var o=el('g',{},S.mt),b=ball(o,i,11);b.at(0,0);S['v'+i]=tx(o,18,7,'',(i==3?'D ':'')+'h','start');return o});
// 場面4：出会いの回数
var c=S.c=el('g',{},svg),P=[[80,70],[280,70],[280,216],[80,216]];S.ft=tx(c,180,34,'','b');S.tr=el('path',{style:'fill:var(--mk)','fill-opacity':.55},c);S.P=P;S.ed=[];
var cnt={};[[1,2,3],[0,2,3],[0,1,3],[0,1,2]].forEach(function(f,j){[[0,1],[0,2],[1,2]].forEach(function(e){var a=f[e[0]],b=f[e[1]],k=''+a+b,m=cnt[k]=(cnt[k]||0)+1,p=P[a],r=P[b],d=Math.hypot(r[0]-p[0],r[1]-p[1]),o=(m==1?-4:4),u=-(r[1]-p[1])/d*o,v=(r[0]-p[0])/d*o;
S.ed.push({j:j,e:el('line',{x1:p[0]+u,y1:p[1]+v,x2:r[0]+u,y2:r[1]+v,'class':'li','stroke-width':3.4},c)})})});S.F=[[1,2,3],[0,2,3],[0,1,3],[0,1,2]];
P.forEach(function(p,i){el('circle',{cx:p[0],cy:p[1],r:19,style:'fill:var(--bg,var(--card))'},c);ball(c,i,17).at(p[0],p[1])});S.ct=tx(c,180,262,'どの2種も2回ずつ','h');S.cs=tx(c,180,286,'4種とも入る炉と比べた精度は 8/9（誤差が同じなら）','s');
// 場面5：順位の入れ替わり
var e=S.e=el('g',{},svg);tx(e,92,36,'単純平均','b');tx(e,268,36,'炉の違いを除く','b');S.sl=[];[0,2,1,3].forEach(function(i){var a=S.Z(S.m0[i]),b=S.Z(S.m1[i]);
S.sl.push({l:el('line',{x1:106,x2:106,y1:a,y2:a,'class':'l'+(i==2?'i':'ab d'[i]),'stroke-width':i==3?5:2.5,'stroke-opacity':i==3?1:.6},e),a:a,b:b,r:el('g',{},e)});var o=S.sl[S.sl.length-1];
ball(e,i,10).at(92,a);tx(e,74,a+6,S.m0[i].toFixed(1),i==3?'D b':'','end');ball(o.r,i,10).at(268,b);tx(o.r,286,b+6,S.m1[i].toFixed(1),i==3?'D b':'','start')});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i;
op(S.q,1-s(t,4.9,5.4));S.r.forEach(function(g,k){op(g,s(t,.2+.4*k,.6+.4*k));S['w'+k].setAttribute('width',(3.9*S.m0[S.ord[k]]*s(t,.3+.4*k,1.2+.4*k)).toFixed(1))});op(S.qq,s(t,2.8,3.4));
op(S.g,H.io(t,5.3,5.8,21.1,21.5));var z=s(t,15.4,18.6);
S.lv.forEach(function(r,j){r.setAttribute('y',(S.Y(S.mu+S.be[j]*(1-z))-3.5).toFixed(1));op(r,s(t,13.2,13.8))});
S.pt.forEach(function(p){var a=5.9+1.1*p.j+.15*p.i,v=Math.max(0,Math.min(1,(t-a)/.6)),y=S.Y(p.v-S.be[p.j]*z);p.g.at(p.x,20+(y-20)*v*v);op(p.g,s(v,0,.3)*(p.i<3?1-.55*s(t,10.4,10.9)*(1-s(t,13,13.5)):1))});
op(S.no,s(t,10.8,11.3)*(1-s(t,13.4,14)));op(S.mt,s(t,5.8,6.4));op(S.lg,s(t,13.4,14));
S.av.forEach(function(o,i){var v=S.m0[i]+(S.m1[i]-S.m0[i])*z;o.setAttribute('transform','translate(276,'+S.Z(v).toFixed(1)+')');S['v'+i].textContent=v.toFixed(1);if(i<3)op(S['v'+i],1-H.io(t,15.2,15.6,18.2,18.7))});
op(S.c,H.io(t,21.5,22,28.1,28.5));var j=Math.max(0,Math.min(3,Math.floor((t-22.2)/1))),u=t<26.2;S.ft.textContent='炉'+(j+1)+'：'+S.F[j].map(function(i){return'ABCD'[i]}).join('・');op(S.ft,1-s(t,26.1,26.4));
S.tr.setAttribute('d','M'+S.F[j].map(function(i){return S.P[i].join(',')}).join('L')+'z');op(S.tr,u&&t>22.2?s((t-22.2)%1,0,.15)*(1-s((t-22.2)%1,.75,1)):0);
S.ed.forEach(function(e){op(e.e,s(t,22.2+e.j,22.6+e.j))});op(S.ct,s(t,26.3,26.8));op(S.cs,s(t,26.7,27.2));
op(S.e,s(t,28.6,29.1));S.sl.forEach(function(o,k){var v=s(t,29.5+(k==3?.5:0),31+(k==3?.6:0));o.l.setAttribute('x2',(106+148*v).toFixed(1));o.l.setAttribute('y2',(o.a+(o.b-o.a)*v).toFixed(1));op(o.r,s(v,.9,1))})}});
/* aria: 約34秒のアニメーション。強度80の条件から温度だけ、圧力だけを動かすと、どちらも78に下がる。切る向きを斜めへ回していくと、断面が山形から谷形に変わり、両方を同時に1段上げると82、2段なら88に上がる。中心は頂上ではなく鞍の形だった。9つの条件を試して2次式を当てはめると、本物の頂上を推定できる。 */
Teaser.start({day:250,bounds:[0,5.4,14.8,21.4,29.6,34],gate:5,
captions:[
'強度は80MPa。<span class="A">温度だけ</span>動かしても、<span class="A">圧力だけ</span>動かしても78に下がる。では、いまが最高？',
'切る向きを回すと、断面が<span class="A">山</span>から<span class="D">谷</span>に変わる。<span class="D">両方を同時に</span>上げれば82、88と上がる。',
'片方が0なら、<span class="D">かけ算の項</span>も0。両方を1段上げると、下がる<span class="A">−2と−2</span>に<span class="D">+6</span>が勝つ。',
'見抜くには、<span class="B">角と軸上と中心</span>を試し、2次式を丸ごと推定する。どの向きも山なら頂上。',
'「1つずつ変えて改善なし」は頂上の証拠にならない。A/Bテストでも、<span class="D">同時に</span>動かす案も試す。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,R5=Math.sqrt(5);
// 強度＝80−2x₁²−2x₂²+6x₁x₂。地図は中心(93,111)、1段が 37px。w1＝(1,1)方向(+1)、w2＝(1,−1)方向(−5)
var U=37,X=S.X=function(a){return 93+U*a},Y=S.Y=function(b){return 111-U*b};S.lam=function(h){return -2+3*Math.sin(2*h)};
function P(w,v){return X((w+v)/Math.SQRT2).toFixed(1)+','+Y((w-v)/Math.SQRT2).toFixed(1)}
var df=el('defs',{},svg);el('rect',{x:8,y:26,width:170,height:170},el('clipPath',{id:'tz250c'},df));
var m=S.m=el('g',{},svg);el('rect',{x:8,y:26,width:170,height:170,rx:3,fill:'none','class':'li','stroke-width':1.3},m);
tx(m,178,212,'温度 →','s','end');tx(m,8,18,'↑ 圧力','s','start');
var c=S.c=el('g',{'clip-path':'url(#tz250c)'},m);
[1,-1].forEach(function(s){el('path',{d:'M'+P(0,0)+'L'+P(6*s,6/R5)+'L'+P(6*s,-6/R5)+'z','class':'fd','fill-opacity':.24},c);el('path',{d:'M'+P(0,0)+'L'+P(9,9*s/R5)+'L'+P(9,20*s)+'L'+P(-9,20*s)+'L'+P(-9,9*s/R5)+'z','class':'fa','fill-opacity':.14},c);
[2,6].forEach(function(q){var d='',e='',i,v;for(i=0;i<=30;i++){v=-2.6+5.2*i/30;d+=(i?'L':'M')+P(s*Math.sqrt(q+5*v*v),v)}for(i=0;i<=30;i++){v=-3.6+7.2*i/30;e+=(i?'L':'M')+P(v,s*Math.sqrt((q+v*v)/5))}
el('path',{d:d,fill:'none','class':'ld','stroke-width':1.3,'stroke-opacity':.7},c);el('path',{d:e,fill:'none','class':'la','stroke-width':1.3,'stroke-opacity':.6},c)})});
S.sl=el('path',{fill:'none','stroke-width':3.5,'stroke-linecap':'round'},m);
S.cr=el('path',{d:'M12,111H174M93,30V192',fill:'none','class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},m);
S.p4=[[-1,0],[1,0],[0,-1],[0,1]].map(function(p){var g=el('g',{},m);el('circle',{cx:X(p[0]),cy:Y(p[1]),r:5.5,'class':'fa'},g);if(p[0])tx(g,X(p[0]),Y(0)-11,'78','A b');else tx(g,X(0)+11,Y(p[1])+(p[1]>0?0:10),'78','A b','start');return g});
el('circle',{cx:93,cy:111,r:6.5,style:'fill:var(--ink)'},m);S.l80=tx(m,84,130,'80','b','end');
S.ar=[[-1,0],[1,0],[0,-1],[0,1]].map(function(p){var a=H.arrow(m,'a');a.set(X(.27*p[0]),Y(.27*p[1]),X(1.25*p[0]),Y(1.25*p[1]));return a.g}).concat([1,-1].map(function(s){var a=H.arrow(m,'d');a.set(X(.2*s),Y(.2*s),X(1.75*s),Y(1.75*s));return a.g}));
// 場面1：軸ごとの断面
var q=S.q=el('g',{},svg);S.mn=[['温度だけ',62],['圧力だけ',152]].map(function(r){var g=el('g',{},q),y=r[1];
el('path',{d:H.curve(function(x){var u=(x-268)/44;return y+17*u*u},204,332,40),fill:'none','class':'la','stroke-width':3},g);
[-1,0,1].forEach(function(u){el('circle',{cx:268+44*u,cy:y+17*u*u,r:5,'class':u?'fa':'',style:u?'':'fill:var(--ink)'},g);tx(g,268+44*u,y+17*u*u+(u?22:-12),u?'78':'80',u?'A b':'b')});tx(g,268,y+34,r[0],'A b');return g});
S.q2=tx(q,180,256,'いまの 80 が頂上？ もっと上がある？','b');tx(q,180,280,'測定誤差はないとする','s');
// 場面2：回る断面。横は距離1が 27px、縦は1MPa が 9px
var s=S.s=el('g',{},svg);tx(s,274,18,'線に沿った断面','b');el('path',{d:'M198,111H350','class':'li',fill:'none','stroke-width':1.2,'stroke-dasharray':'4 4'},s);tx(s,196,107,'80','s','start');
S.sc=el('path',{fill:'none','stroke-width':3.5},s);el('circle',{cx:274,cy:111,r:6.5,style:'fill:var(--ink)'},s);
S.d1=el('circle',{r:7,'class':'fd'},s);S.d2=el('circle',{r:7,'class':'fd'},s);
S.st=tx(s,180,248,'','h');S.ss=tx(s,180,276,'','');
// 場面3：内訳。縦は1MPa が 17px、80 の高さが y=128
var w=S.w=el('g',{},svg);var f=el('text',{x:180,y:28,'class':'b','text-anchor':'middle'},w);
[['強度 ＝ 80 ',''],['− 2x₁² − 2x₂² ','A'],['＋ 6x₁x₂','D']].forEach(function(o){el('tspan',{style:o[1]?'fill:var(--'+(o[1]=='A'?'accent':'warm')+')':''},f,o[0])});
S.wt=tx(w,180,54,'','');S.V=function(v){return 150-17*(v-80)};
S.bx=[60,140,220,305];el('path',{d:'M20,'+S.V(80)+'H268','class':'li',fill:'none','stroke-width':1.2,'stroke-dasharray':'4 4'},w);tx(w,20,S.V(80)-6,'いま 80','s','start');
S.wb=S.bx.slice(0,3).map(function(x,i){return el('rect',{x:x-24,width:48,'class':i<2?'fa':'fd','fill-opacity':.75},w)});
S.wv=S.bx.slice(0,3).map(function(x,i){return tx(w,x,0,'',i<2?'A b':'D b')});['温度の2乗','圧力の2乗','かけ算','強度'].forEach(function(n,i){tx(w,S.bx[i],258,n,i<2?'A':i<3?'D b':'b')});
S.wp=el('circle',{cx:284,r:8,style:'fill:var(--ink)'},w);S.wn=tx(w,297,0,'','h','start');S.wl=el('path',{fill:'none','class':'li','stroke-width':1.2},w);
S.wx=tx(w,180,284,'x₁：温度を上げた段数、x₂：圧力を上げた段数','s');
// 場面4：別の例。中心複合計画の9条件と、推定した2次式。中心(112,130)、1単位 48px
var v=S.v=el('g',{},svg),b1=(6.8+Math.SQRT2*6.4)/8,b2=(8.8+Math.SQRT2*5)/8,x2=(3*b2+b1)/10,x1=(b1+2*x2)/6;// 勾配0：6x₁−2x₂=b1, −2x₁+4x₂=b2
S.A=function(a){return 112+48*a};S.B=function(b){return 130-48*b};S.pk=[S.A(x1),S.B(x2)];
tx(v,8,16,'別の例：焼入れの強度（推定）','b','start');
el('rect',{x:24,y:42,width:176,height:176,rx:3,fill:'none','class':'li','stroke-width':1.3},v);
el('rect',{x:24,y:42,width:176,height:176},el('clipPath',{id:'tz250d'},df));S.el=el('g',{'clip-path':'url(#tz250d)'},v);
S.l4=function(h){var c=Math.cos(h),s=Math.sin(h);return -3*c*c-2*s*s+2*c*s};
[.5,2,5].forEach(function(q){var d='';for(var i=0;i<=60;i++){var h=i*Math.PI/30,r=Math.sqrt(-q/S.l4(h));d+=(i?'L':'M')+(S.pk[0]+48*r*Math.cos(h)).toFixed(1)+','+(S.pk[1]-48*r*Math.sin(h)).toFixed(1)}el('path',{d:d+'z','class':'fd ld','fill-opacity':.1,'stroke-width':1.5},S.el)});
S.ln=el('path',{fill:'none','class':'la','stroke-width':3},S.el);
var a=Math.SQRT2;S.cc=[[-1,-1],[1,-1],[-1,1],[1,1],[-a,0],[a,0],[0,-a],[0,a],[0,0]].map(function(p){return el('circle',{cx:S.A(p[0]),cy:S.B(p[1]),r:6,'class':'fb'},v)});
S.tp=el('g',{},v);el('circle',{cx:S.pk[0],cy:S.pk[1],r:7,'class':'fd'},S.tp);
[[-1,'160℃'],[0,'170'],[1,'180']].forEach(function(o){tx(v,S.A(o[0]),234,o[1],'s')});tx(v,24,36,'↑ 時間（60分±15分が1段）','s','start');
S.lg=['角 4点','軸上 4点','中心 5回'].map(function(n,i){return tx(v,214,62+22*i,n,'B b','start')});
S.sm=el('g',{},v);S.sp=el('path',{fill:'none','class':'la','stroke-width':3.5},S.sm);el('circle',{cx:282,cy:150,r:6.5,'class':'fd'},S.sm);tx(S.sm,282,218,'どの向きも山','A b');
S.tn=tx(v,180,266,'推定した頂上 176℃・72分','D h');S.tm=tx(v,180,288,'まだ推定なので、確認の実験をする','s');
// まとめ
var e=S.e=el('g',{},svg);tx(e,270,62,'片方だけ1段','A b');tx(e,270,88,'80 → 78','A h');tx(e,270,136,'両方を1段ずつ','D b');tx(e,270,162,'80 → 82','D h');tx(e,180,250,'中心は頂上ではなく、鞍点（くらの形）','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,last=t>29.5;
var m1=1-s(t,14.4,14.8)+s(t,29.7,30.3);op(S.m,m1);
op(S.p4[0],io(t,.6,1,5.4,5.9));op(S.p4[1],io(t,.6,1,5.4,5.9));op(S.p4[2],io(t,2,2.4,5.4,5.9));op(S.p4[3],io(t,2,2.4,5.4,5.9));op(S.cr,1-s(t,5.4,5.9));op(S.l80,1-s(t,5.4,5.9));
op(S.q,1-s(t,5.4,5.8));op(S.mn[0],s(t,1,1.5));op(S.mn[1],s(t,2.4,2.9));op(S.q2,s(t,3.6,4.1));
op(S.c,s(t,8.2,10.4));op(S.s,io(t,5.8,6.3,14.4,14.8));
// 切る向き：0°→45°
var h=Math.PI/4*s(t,7,11),l=S.lam(h),R=Math.min(2.828,2.2/Math.cos(h)),up=l>.03,fl=Math.abs(l)<=.03;
S.sl.setAttribute('d','M'+S.X(-R*Math.cos(h)).toFixed(1)+','+S.Y(-R*Math.sin(h)).toFixed(1)+'L'+S.X(R*Math.cos(h)).toFixed(1)+','+S.Y(R*Math.sin(h)).toFixed(1));S.sl.setAttribute('class',up?'ld':'la');op(S.sl,last?0:s(t,5.8,6.3));
var r=l<0?Math.min(R,Math.sqrt(9.2/-l)):R;S.sc.setAttribute('d',H.curve(function(x){var u=(x-274)/27;return 111-9*l*u*u},274-27*r,274+27*r,50));S.sc.setAttribute('class',up?'ld':'la');
var k=s(t,11.4,12.1)+s(t,12.7,13.4),v=80+2*k*k;S.d1.setAttribute('cx',274+27*k*Math.SQRT2);S.d1.setAttribute('cy',111-9*(v-80));op(S.d1,s(t,11.2,11.4));
S.d2.setAttribute('cx',S.X(k));S.d2.setAttribute('cy',S.Y(k));op(S.d2,s(t,11.2,11.4));
S.st.textContent=t>11.35?'強度 '+Math.round(v):h<.01?'片方だけ：下がる':up?'斜め：上がる':fl?'横ばい':'少し斜め：まだ下がる';S.st.setAttribute('class','h '+(up?'D':'A'));
S.ss.textContent=t>11.35?(k<1.05?'温度も圧力も1段ずつ上げる':'温度も圧力も2段ずつ上げる'):'切る向き '+Math.round(h*180/Math.PI)+'°（45°＝両方を同じ段数だけ動かす）';
// 内訳：温度は1段で固定、圧力を0→1段
op(S.w,io(t,14.8,15.4,21,21.4));var y=s(t,16.6,19),V=S.V,ts=[80,78,78-2*y*y,78-2*y*y+6*y],dv=[-2,-2*y*y,6*y];
S.wt.textContent='x₁ ＝ 1、x₂ ＝ '+(y<.005?'0（温度だけ）':y>.995?'1（両方）':y.toFixed(2));
for(i=0;i<3;i++){var a=V(ts[i]),b=V(ts[i+1]);S.wb[i].setAttribute('y',Math.min(a,b));S.wb[i].setAttribute('height',Math.max(1.5,Math.abs(a-b)));S.wv[i].setAttribute('y',Math.max(a,b)+18);S.wv[i].textContent=Math.abs(dv[i])<.05?'0':(dv[i]>0?'+':'−')+(Math.abs(dv[i])%1<.005||Math.abs(dv[i])%1>.995?Math.round(Math.abs(dv[i])):Math.abs(dv[i]).toFixed(1))}
var z=V(ts[3]);S.wp.setAttribute('cy',z);S.wn.setAttribute('y',z+7);S.wn.textContent=(ts[3]%1<.005||ts[3]%1>.995)?Math.round(ts[3]):ts[3].toFixed(1);
S.wl.setAttribute('d','M84,'+V(ts[1])+'H116M164,'+V(ts[2])+'H196M244,'+z+'H276');
// 中心複合計画
op(S.v,io(t,21.4,22,29.2,29.6));S.cc.forEach(function(e,i){var g=i<4?0:i<8?1:2;op(e,s(t,21.9+.7*g+.08*(i%4),22.3+.7*g+.08*(i%4)))});S.lg.forEach(function(e,i){op(e,s(t,21.9+.7*i,22.3+.7*i))});
op(S.el,s(t,24,24.8));op(S.tp,s(t,24.6,25));op(S.sm,s(t,25,25.4));op(S.tn,s(t,27.2,27.7));op(S.tm,s(t,27.5,28));
var g=Math.PI*s(t,25.2,27.8),c=Math.cos(g),d=Math.sin(g),l4=S.l4(g);S.ln.setAttribute('d','M'+(S.pk[0]-56*c)+','+(S.pk[1]+56*d)+'L'+(S.pk[0]+56*c)+','+(S.pk[1]-56*d));op(S.ln,s(t,25,25.4));
var r4=Math.min(1.45,Math.sqrt(3.3/-l4));S.sp.setAttribute('d',H.curve(function(x){var u=(x-282)/44;return 150-14*l4*u*u},282-44*r4,282+44*r4,40));
op(S.e,s(t,30.6,31.2));S.ar.forEach(function(e,i){op(e,last?s(t,i<4?30.4:31.2,i<4?30.9:31.7):0)})}});
/* aria: 約34秒のアニメーション。めっきの厚さの分布で、甲は平均が目標どおりだがばらつきが大きく不合格32%、乙は平均が外れて不合格99%。乙の通電時間を縮めると、山が細くなりながら合格の範囲へすべり込み、不合格は0.3%になる。吊るす位置のむらは同じでも、線の傾きが平らな条件では厚さのばらつきが小さい。先にばらつきで選び、平均は後で合わせる。 */
Teaser.start({day:251,bounds:[0,5.4,13.6,21.8,29.6,34],gate:5,
captions:[
'めっきの厚さ。<span class="A">甲</span>は平均が目標どおり、<span class="D">乙</span>はほとんど不合格。採用するなら、やはり<span class="A">甲</span>？',
'選ぶのは<span class="D">乙</span>。通電時間を縮めると、山は<b>細いまま</b>目標へ動く。不合格は99%から0.3%へ。',
'<b>位置のむらは同じ</b>。線の傾きが平らなら、厚さのばらつきは小さい。平均は最後に時間で合わせる。',
'集客も同じ。天気や連休に強い<span class="D">案2</span>を選び、件数は<b>予算</b>で40件に合わせる。',
'ばらつきは後から直しにくい。平均を合わせる<b>つまみ</b>があるなら、<b>先にばらつきで選び、平均は後</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
S.Phi=function(x){if(x<-6)return 0;if(x>6)return 1;var s=x,u=x,j;for(j=1;j<70;j++){u*=x*x/(2*j+1);s+=u}return .5+s*Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)};
// 厚さの分布：横は 1µm が 15px、縦は密度×300
var X=S.X=function(v){return 22+15*(v-10)},F=S.F=function(m,s){return function(x){var z=((x-22)/15+10-m)/s;return 190-300*.39894/s*Math.exp(-z*z/2)}};
S.ar=function(m,s,a,b){if(b-a<.01)return 'M0,0';return 'M'+X(a).toFixed(1)+',190'+H.curve(F(m,s),X(a),X(b),40).replace('M','L')+'V190z'};
var g=S.g=el('g',{},svg);el('rect',{x:X(17),y:50,width:90,height:140,'class':'fb','fill-opacity':.15},g);tx(g,X(20),42,'合格 17〜23µm','B b');
el('path',{d:'M16,190H346',fill:'none','class':'li','stroke-width':1.3},g);[15,20,25,30].forEach(function(v){tx(g,X(v),206,''+v,'s')});tx(g,354,206,'µm','s','end');tx(g,16,20,'厚さの分布（正規分布とする）','s','start');
S.ga=el('g',{},g);el('path',{d:S.ar(20,3,10,17)+S.ar(20,3,23,31),'class':'fa','fill-opacity':.5},S.ga);el('path',{d:H.curve(F(20,3),16,346,90),fill:'none','class':'la','stroke-width':3},S.ga);tx(S.ga,X(14.6),146,'甲','A h');
S.gb=el('g',{},g);S.bf=el('path',{'class':'fd','fill-opacity':.5},S.gb);S.bl=el('path',{fill:'none','class':'ld','stroke-width':3},S.gb);S.bt=tx(S.gb,0,0,'乙','D h');
S.ca=el('g',{},g);tx(S.ca,92,232,'平均 20.0・標準偏差 3.0','A');tx(S.ca,92,260,'不合格 32%','A h');
S.cb=el('g',{},g);S.b1=tx(S.cb,270,232,'','D');S.b2=tx(S.cb,270,260,'','D h');
S.q=tx(g,180,287,'甲を選んで、ばらつきを減らしていく？','b');S.sl=tx(g,180,287,'','D b');
S.e=tx(g,180,287,'① ばらつきで選ぶ → ② 平均を合わせる','b');
// 場面3：位置のむら → 傾き → 厚さのばらつき。位置の標準偏差が 34px、厚さは 1µm が 10.5px
var w=S.w=el('g',{},svg),Y=S.Y=function(v){return 235-10.5*(v-11)};S.U=function(z){return 120+34*z};
el('rect',{x:20,y:Y(23),width:330,height:Y(17)-Y(23),'class':'fb','fill-opacity':.15},w);tx(w,24,Y(17)+16,'合格','B b','start');
el('path',{d:'M20,40V268H222M236,40V240',fill:'none','class':'li','stroke-width':1.3},w);
el('path',{d:'M20,268'+H.curve(function(x){var z=(x-120)/34;return 268-26*Math.exp(-z*z/2)},20,220,60).replace('M','L')+'V268z',style:'fill:var(--line);stroke:var(--sub)','stroke-width':1.3},w);
tx(w,20,288,'端','s','start');tx(w,120,288,'吊るす位置のむら','b');tx(w,222,288,'中央','s','end');tx(w,26,52,'厚さ','s','start');
S.bd=el('path',{style:'fill:var(--mk)','fill-opacity':.75},w);
S.lg=el('g',{},w);el('path',{d:'M'+S.U(-2.6)+','+Y(20-7.8)+'L'+S.U(2.6)+','+Y(20+7.8),fill:'none','class':'la','stroke-width':3},S.lg);el('path',{d:(function(){var d='';for(var i=0;i<=40;i++){var z=-3+6*i/40;d+=(i?'L':'M')+(236+34*Math.exp(-z*z/2)).toFixed(1)+','+Y(20+3*z).toFixed(1)}return d})(),fill:'none','class':'la','stroke-width':2},S.lg);
S.ln=el('path',{fill:'none','stroke-width':4,'stroke-linecap':'round'},w);S.ob=el('path',{'fill-opacity':.35,'stroke-width':2.5},w);
S.h=tx(w,180,24,'','b');tx(w,292,268,'標準偏差','s');S.sd=tx(w,292,291,'','h');
// 場面4：週ごとの予約数（説明用の数）。1件が 2.2px
var c=S.c=el('g',{},svg);S.P=[[52,49,22,50,26,53,19,49],[63,60,56,61,57,62,55,58]];S.mean=S.P.map(function(a){return a.reduce(function(p,q){return p+q})/8});
S.cx=function(i){return 40+41*i};S.cy=function(v){return 204-2.2*v};
el('path',{d:'M20,204H346',fill:'none','class':'li','stroke-width':1.3},c);el('path',{d:'M20,'+S.cy(40)+'H346','class':'lb',fill:'none','stroke-width':2.5,'stroke-dasharray':'7 5'},c);tx(c,20,134,'目標 40件','B b','start');
['晴','晴','雨','晴','連休','晴','雨','晴'].forEach(function(n,i){tx(c,S.cx(i),222,n,n=='晴'?'s':'b')});
S.k1=el('g',{},c);S.k2=el('g',{},c);function D(a,k){return a.map(function(v,i){return(i?'L':'M')+S.cx(i)+','+S.cy(v*k).toFixed(1)}).join('')}S.D=D;
el('path',{d:D(S.P[0],1),fill:'none','class':'la','stroke-width':3,'stroke-linejoin':'round'},S.k1);S.P[0].forEach(function(v,i){el('circle',{cx:S.cx(i),cy:S.cy(v),r:4.5,'class':'fa'},S.k1)});tx(S.k1,96,28,'案1：平均40件','A b');
S.l2=el('path',{fill:'none','class':'ld','stroke-width':3,'stroke-linejoin':'round'},S.k2);S.d2=S.P[1].map(function(v,i){return el('circle',{cx:S.cx(i),r:4.5,'class':'fd'},S.k2)});S.t2=tx(S.k2,354,28,'','D b','end');
S.u1=el('g',{},c);tx(S.u1,96,250,'40件からのずれ','A');tx(S.u1,96,273,'最大 21件','A h');S.u2=el('g',{},c);tx(S.u2,264,250,'40件からのずれ','D');S.u3=tx(S.u2,264,273,'','D h');
tx(c,180,293,'説明用の数。予約は予算に比例するとした。','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,last=t>29.5,i;
op(S.g,s(t,.1,.6)*(1-s(t,13.2,13.6)+s(t,29.7,30.2)));
op(S.ga,s(t,.5,1));op(S.ca,s(t,1,1.5));op(S.gb,s(t,1.9,2.4));op(S.cb,s(t,2.4,2.9));op(S.q,io(t,3.6,4.1,5.4,5.8));
// 乙の時間を a 倍にすると、平均も標準偏差も a 倍
var a=1-(6/26)*(last?s(t,31,32.4):s(t,6.6,11)),m=26*a,sd=1.3*a,f=1-S.Phi((23-m)/sd)+S.Phi((17-m)/sd);
S.bl.setAttribute('d',H.curve(S.F(m,sd),X(Math.max(9.6,m-4*sd)),X(Math.min(31.6,m+4*sd)),70));
S.bf.setAttribute('d',S.ar(m,sd,Math.min(17,m-4*sd),17)+S.ar(m,sd,Math.max(23,m-4*sd),Math.max(23,m+4*sd)));
S.bt.setAttribute('x',X(m)+34);S.bt.setAttribute('y',190-300*.39894/sd*.62);
S.b1.textContent='平均 '+m.toFixed(1)+'・標準偏差 '+sd.toFixed(1);S.b2.textContent='不合格 '+(f<.00995?(100*f).toFixed(1):Math.round(100*f))+'%';
S.sl.textContent='乙の通電時間を '+Math.round(100*a)+'% に（厚さは時間に比例）';op(S.sl,last?0:s(t,5.9,6.4));op(S.e,s(t,30.4,30.9));
// 位置のむらが線を通って厚さになる
op(S.w,io(t,13.6,14.2,21.4,21.8));
var p=s(t,16,17.8),r=s(t,18.8,20.2),mu=20+6*p-6*r,k=3-1.7*p-.3*r,Y=S.Y,U=S.U,cl=p>.02?'d':'a';
op(S.lg,.3*s(p,0,.2));S.ln.setAttribute('d','M'+U(-2.6)+','+Y(mu-2.6*k)+'L'+U(2.6)+','+Y(mu+2.6*k));S.ln.setAttribute('class','l'+cl);
S.bd.setAttribute('d','M'+U(-1)+',268V'+Y(mu-k)+'L'+U(1)+','+Y(mu+k)+'V268zM'+U(-1)+','+Y(mu-k)+'H236V'+Y(mu+k)+'H'+U(1)+'z');
var d='';for(i=0;i<=40;i++){var z=-3+6*i/40;d+=(i?'L':'M')+(236+102/k*Math.exp(-z*z/2)).toFixed(1)+','+Y(mu+k*z).toFixed(1)}S.ob.setAttribute('d',d+'z');S.ob.setAttribute('class','f'+cl+' l'+cl);
S.sd.textContent=k.toFixed(1)+'µm';S.sd.setAttribute('class','h '+(cl=='d'?'D':'A'));
S.h.textContent=t<15.9?'甲：位置で厚さが大きく変わる':t<18.7?'① 乙に変える：位置が効きにくい':'② 時間を縮める：平均が 20 へ';S.h.setAttribute('class','b '+(t<15.9?'A':'D'));op(S.h,1-io(t,15.6,15.85,15.95,16.2)-io(t,18.4,18.65,18.75,19));
// 週ごとの予約数
op(S.c,io(t,21.8,22.4,29.2,29.6));op(S.k1,s(t,22.2,22.7)*(1-.55*s(t,23.9,24.4)));op(S.u1,s(t,22.9,23.4));op(S.k2,s(t,23.9,24.4));op(S.u2,s(t,24.3,24.8));
var b=1-(1-40/S.mean[1])*s(t,25.4,27.4),mx=0;S.l2.setAttribute('d',S.D(S.P[1],b));S.d2.forEach(function(e,i){var v=S.P[1][i]*b;mx=Math.max(mx,Math.abs(v-40));e.setAttribute('cy',S.cy(v).toFixed(1))});
S.t2.textContent='案2：平均'+Math.round(S.mean[1]*b)+'件'+(b<.999?'（予算'+Math.round(100*b)+'%）':'');S.u3.textContent='最大 '+Math.round(mx)+'件'}});
/* aria: 約34秒のアニメーション。等間隔に置いた12個の測定点を両端へ寄せていくと、推定される直線の束が細くなり、傾きの標準誤差が最適な計画の1.59倍から1.00倍に縮む。ただし両端だけでは曲がりが分からず、中央を測って初めて1本に決まる。 */
Teaser.start({day:252,bounds:[0,5,13.5,20.5,29,34],gate:4.6,
captions:[
'20〜80℃で12回だけ測り、出力の傾きを知りたい。<span class="A">等間隔</span>と<span class="B">両端だけ</span>、どちらが正確？',
'関係が<b>直線なら</b>、測る点を<span class="B">両端</span>へ寄せるほど、傾きのばらつきは縮む。<span class="A">等間隔</span>の誤差は<b>1.59倍</b>。',
'1回ごとの測定のぶれは同じ。<b>2点を離すほど</b>、そのぶれは傾きに響きにくい。',
'代償もある。<span class="B">両端だけ</span>では、間で<span class="D">曲がって</span>いても気づけない。途中も測って初めて分かる。',
'クーポン額と購入率も、<b>直線とみてよいなら</b><span class="B">両端</span>だけ、<span class="D">頭打ち</span>も調べるなら中央にも配る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;var X=S.X=function(x){return 180+130*x};
function ax(g,x0,x1,y){return el('path',{d:'M'+x0+','+y+'H'+x1,'class':'li','stroke-width':1.4},g)}
function dot(g,x,y,c,r){return el('circle',{cx:x,cy:y,r:r||5,'class':'f'+c},g)}
// 場面1
var q=S.q=el('g',{},svg);S.q1=[['a','A','等間隔に12回',92],['b','B','20℃で6回、80℃で6回',214]].map(function(r,k){var g=el('g',{},q),y=r[3];tx(g,50,y-64+(k?-14:14),r[2],r[1]+' b','start');ax(g,36,324,y);
 for(var i=0;i<12;i++)k?dot(g,i<6?50:310,y-8-11*(i%6),'b'):dot(g,X(-1+2*i/11),y-8,'a');
 tx(g,50,y+18,'20℃','s');tx(g,310,y+18,'80℃','s');return g});
S.q2=tx(q,180,274,'傾きの誤差が小さいのは？','b');
// 場面2：12点を動かす。直線は正規分布の15個の分位点で代表させる
var g=S.g=el('g',{},svg);S.z=[-1.834,-1.282,-.967,-.728,-.524,-.341,-.168,0,.168,.341,.524,.728,.967,1.282,1.834];
S.fan=S.z.map(function(){return [el('path',{'class':'la','stroke-width':1.6,'stroke-opacity':.75},g),el('path',{'class':'lb','stroke-width':1.6,'stroke-opacity':.75},g)]});
ax(g,36,324,268);tx(g,50,286,'20℃','s');tx(g,180,286,'50℃','s');tx(g,310,286,'80℃','s');
S.pt=[];for(i=0;i<12;i++)S.pt.push([dot(g,0,0,'a'),dot(g,0,0,'b')]);
tx(g,12,20,'傾きの標準誤差','b','start');S.n=[tx(g,12,48,'','A h','start'),tx(g,12,48,'','B h','start')];tx(g,12,68,'両端だけ＝1倍','s','start');
tx(g,180,206,'実験をくり返すと引かれる直線','s');tx(g,180,224,'（中央の高さはそろえた）','s');
// 場面3：同じぶれ幅の2点と、傾きのぶれ
var c=S.c=el('g',{},svg);S.wd=el('path',{style:'fill:var(--mk)','fill-opacity':.6},c);S.wl=[0,1].map(function(){return el('path',{'class':'li','stroke-width':2.2},c)});
S.eb=[0,1].map(function(){return el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':3},c)});S.ep=[0,1].map(function(){return el('circle',{r:6.5,cy:142,style:'fill:var(--ink)'},c)});
ax(c,36,324,252);tx(c,50,270,'20℃','s');tx(c,310,270,'80℃','s');S.sp=el('path',{style:'stroke:var(--ink)','stroke-width':4,'stroke-linecap':'round'},c);
S.wn=tx(c,180,292,'','h');
// 場面4：両端を通る曲線はいくらでもある
var d=S.d=el('g',{},svg),Y=S.Y=function(x,b){return 142-62*x-b*(1-x*x)};S.cv=function(b){return H.curve(function(p){return Y((p-180)/130,b)},50,310,40)};
S.gh=[-44,-22,22,44].map(function(b){var e=el('path',{d:S.cv(b),fill:'none','class':'ld','stroke-width':1.5,'stroke-dasharray':'4 4'},d);e._b=b;return e});
el('path',{d:S.cv(0),'class':'lb','stroke-width':3},d);S.mv=el('path',{fill:'none','class':'ld','stroke-width':3.5},d);
[[-7,-3],[5,-8],[-4,6],[7,4],[0,-12],[1,11]].forEach(function(p){dot(d,50+p[0],204+p[1],'b',4.5);dot(d,310-p[0],80+p[1],'b',4.5)});
S.mp=el('g',{},d);[[-7,-6],[7,4],[-5,7],[6,-7]].forEach(function(p){dot(S.mp,180+p[0],Y(0,30)+p[1],'d',4.5)});
ax(d,36,324,240);tx(d,50,258,'20℃','s');tx(d,310,258,'80℃','s');S.mx=tx(d,180,258,'50℃','D');
S.d1=tx(d,16,26,'両端の点には、どれも同じだけ合う','b','start');S.d2=tx(d,16,26,'中央も測ると、曲がりが見える','D b','start');
S.d3=tx(d,180,286,'演習3のセンサーでは、50℃付近で約2.6℃のずれ','s');tx(d,16,46,'（曲がりは誇張）','s','start');
// まとめ：知りたいことに水準の数を合わせる
var e=S.e=el('g',{},svg);S.er=[['b','B','1円あたりの効果だけ',118,[0,2],6,0],['d','D','頭打ちも見たい',254,[0,1,2],4,10]].map(function(r){var g=el('g',{},e),y=r[3];tx(g,16,y-94,r[2],r[1]+' b','start');ax(g,36,324,y);
 el('path',{d:H.curve(function(p){var x=(p-180)/130;return y-79-(r[6]?20:18)*x-r[6]*(1-x*x)+(r[6]?8:0)},50,310,40),fill:'none','class':'l'+r[0],'stroke-width':3},g);
 r[4].forEach(function(p){for(var i=0;i<r[5];i++)dot(g,50+130*p,y-7-(r[5]>4?8.5:10)*i,r[0],4);tx(g,50+130*p,y+18,['0円','250円','500円'][p],'s')});return g});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X;
op(S.q,1-s(t,5,5.5));op(S.q1[0],s(t,.2,.8));op(S.q1[1],s(t,1.6,2.2));op(S.q2,s(t,3.1,3.7));
op(S.g,io(t,5.4,6,13,13.5));if(t>5.3&&t<13.6){var u=s(t,7.4,11.6),i,xs=[],sx=0;
for(i=0;i<12;i++){var a=-1+2*i/11,x=a+((i<6?-1:1)-a)*u;xs.push(x);sx+=x*x}
S.pt.forEach(function(p,i){var j=i<6?i:11-i,y=260-11*j*s(u,.35,1);p.forEach(function(c,k){c.setAttribute('cx',X(xs[i]).toFixed(1));c.setAttribute('cy',y.toFixed(1));op(c,k?u:1-u)})});
S.fan.forEach(function(p,k){var b=60*S.z[k]/Math.sqrt(sx),d='M50,'+(155-b).toFixed(1)+'L310,'+(75+b).toFixed(1);p.forEach(function(l,m){l.setAttribute('d',d);op(l,m?u:1-u)})});
S.n.forEach(function(e,k){e.textContent=Math.sqrt(12/sx).toFixed(2)+'倍';op(e,k?s(u,.5,.8):1-s(u,.5,.8))})}
// てこ
op(S.c,io(t,13.4,14,20,20.5));var d=.3+.7*s(t,15.2,18.4),h=28,e=h/d;
S.wd.setAttribute('d','M50,'+(142-e)+'L180,142L50,'+(142+e)+'zM310,'+(142-e)+'L180,142L310,'+(142+e)+'z');
S.wl[0].setAttribute('d','M50,'+(142-e)+'L310,'+(142+e));S.wl[1].setAttribute('d','M50,'+(142+e)+'L310,'+(142-e));
S.eb.forEach(function(b,k){var x=X(k?d:-d);b.setAttribute('d','M'+(x-7)+','+(142-h)+'h14M'+(x-7)+','+(142+h)+'h14M'+x+','+(142-h)+'v'+2*h);S.ep[k].setAttribute('cx',x)});
S.sp.setAttribute('d','M'+X(-d)+',252H'+X(d));
S.wn.textContent='傾きのぶれ '+(1/d).toFixed(1)+'倍';
// 曲がり
op(S.d,io(t,20.4,21,28.5,29));if(t>20.3&&t<29.1){var r=t-21.6,b=t<21.6?0:t<25.2?46*Math.sin(r/3.6*2*Math.PI):30*s(t,25.4,26.2),m=s(t,25.2,25.8);
S.mv.setAttribute('d',S.cv(b));op(S.mv,s(t,21.3,21.7));S.gh.forEach(function(g){var p=g._b;op(g,s(t,p>0?21.9:23.7,p>0?22.6:24.4)*(1-m)*.8)});
op(S.mp,m);op(S.mx,m);op(S.d1,1-m);op(S.d2,s(t,25.8,26.2));op(S.d3,s(t,26.6,27.2))}
op(S.e,s(t,29,29.6));op(S.er[0],s(t,29.2,29.8));op(S.er[1],s(t,30.6,31.2))}});
/* aria: 約34秒のアニメーション。4案に差がない実験を100回くり返すと、欠けた1マスをいちばん合う値で埋めた検定は11回も有意と出る。埋めたマスの残差は必ず0になり、誤差が小さく見えるからである。15マスとして計算し直すと、有意は5回に戻る。 */
Teaser.start({day:253,bounds:[0,5,12,21,29.5,34],gate:4.6,
captions:[
'16マスの1つが<span class="D">欠けた</span>。いちばん合う値で埋めて5%検定をすると、差がなくても有意と出る確率は？',
'差がない実験を100回。<span class="D">埋めた</span>16マスとして5%検定をすると、有意は5回のはずが<b>約11回</b>。',
'<span class="D">埋める値</span>は、残差がいちばん小さくなるように選ばれる。だから<span class="D">そのマス</span>の残差は<b>必ず0</b>。',
'同じ100回を、<span class="A">測った15マス</span>だけの検定に直す。有意は減って、狙いどおりの<b>5回</b>に戻る。',
'<span class="D">埋めた値</span>は情報を増やさない。欠けた日を補完した集計でも、<b>補完した分は数に入れない</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,L=['ABCD','BADC','CDBA','DCAB'];
// 4×4のラテン方格。(2行,3列) の D が欠測
function grid(g,x,y,w,lab){var o=[];for(i=0;i<16;i++){var r=i>>2,c=i%4,m=i==6;o.push(el('rect',{x:x+w*c+1.5,y:y+w*r+1.5,width:w-3,height:w-3,rx:4,'class':m?'fd ld':'fa','fill-opacity':m?0:.2,'stroke-width':m?2:0,'stroke-dasharray':'5 4'},g));
 if(lab&&(lab<2||!m))tx(g,x+w*(c+.5),y+w*(r+.5)+5,L[r][c],m?'D b':'A b')}return o}
// 場面1
var q=S.q=el('g',{},svg);grid(q,96,42,42,1);tx(q,180,30,'4週','s');tx(q,86,131,'4エリア','s','end');tx(q,276,94,'欠け','D b','start');
S.fl=el('rect',{x:181.5,y:85.5,width:39,height:39,rx:4,'class':'fd','fill-opacity':.35},q);
tx(q,180,232,'A〜D：4つのLP案（差はないとする）','');tx(q,180,252,'欠けた理由は、結果と無関係（タグの不具合）','s');S.q2=tx(q,180,284,'有意と出る確率は 5%？','h');
// 場面2・4：差がないデータの F を100組、あらかじめ計算した。N=16マス扱い、C=15マスで正しく計算（どちらも 5%の境目を100とする）
S.N=[39,24,64,96,4,104,281,9,29,12,183,18,57,237,126,1,21,112,89,7,13,47,37,13,23,17,4,44,93,41,4,7,22,63,14,36,88,24,42,4,30,63,21,53,151,19,39,70,7,34,168,10,152,13,26,102,46,50,5,10,20,5,29,1,56,6,18,6,6,11,18,3,35,11,46,21,23,2,12,40,34,47,38,13,88,24,268,19,19,17,17,9,21,14,12,42,24,66,10,56];
S.C=[27,17,32,52,2,68,206,7,19,8,91,12,28,164,63,1,12,77,59,4,9,32,20,8,14,12,3,33,60,30,2,4,16,38,11,19,59,16,27,3,19,46,13,32,108,11,28,36,4,19,120,7,91,7,18,67,27,33,3,7,11,3,16,0,40,4,13,3,3,8,11,2,21,7,33,14,17,2,6,25,17,27,27,8,59,18,155,14,13,12,8,5,12,8,8,31,15,33,5,28];
var c=S.c=el('g',{},svg);S.X=function(r){return 24+17.5*Math.sqrt(r)};
el('rect',{x:S.X(100),y:78,width:346-S.X(100),height:166,style:'fill:var(--mk)','fill-opacity':.55},c);el('path',{d:'M14,244H346','class':'li','stroke-width':1.4},c);
el('path',{d:'M'+S.X(100)+',78V250','class':'li','stroke-width':2},c);tx(c,S.X(100)+8,266,'5%の境目','s','end');tx(c,346,266,'差が大きく見える →','s','end');tx(c,342,96,'有意','b','end');
var ord=S.N.map(function(v,k){return k}).sort(function(a,b){return S.N[a]-S.N[b]}),y=[];ord.forEach(function(k,n){y[k]=88+148*((n*.618034+.3)%1)});S.y=y;
S.dt=S.N.map(function(_,k){return el('circle',{r:4,cy:y[k].toFixed(1)},c)});
S.cn=tx(c,16,36,'','h','start');S.cs=tx(c,16,60,'差がない実験を100回（代表例）','s','start');S.cm=['① 残差の自由度を 6 → 5 に','② 案の平方和も15マスで計算'].map(function(s,k){return tx(c,346,36+24*k,s,'A b','end')});
// 場面3：演習1の切削油のデータ。埋める値 x を動かし、16マスの残差を計算し直す
var g=S.g=el('g',{},svg);S.D=[30,37,37,41,36,36,0,44,46,49,47,43,39,38,40,37];S.L=L;
S.bg=grid(g,14,44,43,0);tx(g,100,28,'四角の面積＝残差の2乗','s');
S.rs=S.D.map(function(v,k){return el('rect',{'class':k==6?'fd':'fa','fill-opacity':.85},g)});
S.v=tx(g,272,36,'','D h');S.r0=tx(g,272,58,'','D');
S.SX=function(x){return 210+4*(x-30)};S.SY=function(x){return 204-.8*(27.5+.375*(x-46)*(x-46))};
el('path',{d:'M204,204H344','class':'li','stroke-width':1.4},g);S.pa=el('path',{fill:'none','class':'li','stroke-width':2.5},g);S.pd=el('circle',{r:6.5,'class':'fd'},g);tx(g,274,222,'埋める値','s');
S.rt=tx(g,274,84,'','b');tx(g,100,238,'数値は演習1の切削油の例','s');
S.f1=el('g',{},g);tx(S.f1,180,260,'残差0のマスまで「測った1個」と数えると','');tx(S.f1,180,287,'誤差が小さく見える','h');
// まとめ
var e=S.e=el('g',{},svg);grid(e,96,14,42,2);S.ec=el('path',{d:'M183,59L219,95M219,59L183,95','class':'ld','stroke-width':3,'stroke-linecap':'round'},e);
tx(e,180,206,'測った15マスだけを数える','A b');S.e2=el('g',{},e);tx(S.e2,180,238,'差がないのに有意と出る確率','s');tx(S.e2,180,268,'11% → 5%','h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.q,1-s(t,5,5.5));op(S.fl,s(t,1.6,2.4));op(S.q2,s(t,2.9,3.5));
// 100回の実験
var s2=io(t,5.4,6,11.5,12),s4=io(t,20.9,21.5,29,29.5);op(S.c,s2+s4);
if(s2+s4>0){var a=s(t,23,24.6),b=s(t,25.8,27.4),k5=.7328,n=0;S.dt.forEach(function(e,k){var X=S.X,x0=X(S.N[k]),x1=X(k5*S.N[k]),x2=X(S.C[k]),x=t<15?x0:x0+(x1-x0)*a+(x2-x1)*b,v=t<15?s(t,6.2+.038*k,6.5+.038*k):1,g=x>X(100);
if(g&&v>.5)n++;var q=(x-14*(1-v)).toFixed(1),o=v*(g?1:.55);if(e._x!==q){e._x=q;e.setAttribute('cx',q)}if(e._g!==g){e._g=g;e.setAttribute('style','fill:var('+(g?'--ink':'--sub')+')')}if(e._o!==o){e._o=o;op(e,o)}});
S.cn.textContent='有意 '+n+'回';op(S.cs,t<15?1:0);op(S.cm[0],t<15?0:s(t,22.4,22.9));op(S.cm[1],t<15?0:s(t,25.2,25.7))}
// 埋める値を動かす
op(S.g,io(t,11.9,12.5,20.5,21));
if(t>11.8&&t<21.1){var x=30+30*s(t,13.4,15.4)-14*s(t,15.6,17.4),D=S.D.slice(),R=[0,0,0,0],C=[0,0,0,0],T={A:0,B:0,C:0,D:0},G=0,i,sum=0;D[6]=x;
for(i=0;i<16;i++){R[i>>2]+=D[i];C[i%4]+=D[i];T[S.L[i>>2][i%4]]+=D[i];G+=D[i]}
for(i=0;i<16;i++){var e=D[i]-(R[i>>2]+C[i%4]+T[S.L[i>>2][i%4]])/4+G/8,w=Math.abs(e)*5.6;sum+=e*e;var cx=14+43*(i%4+.5),cy=44+43*((i>>2)+.5),r=S.rs[i];
r.setAttribute('x',(cx-w/2).toFixed(1));r.setAttribute('y',(cy-w/2).toFixed(1));r.setAttribute('width',w.toFixed(1));r.setAttribute('height',w.toFixed(1));if(i==6)S.r0.textContent='このマスの残差 '+Math.abs(e).toFixed(1)}
S.v.textContent='埋める値 '+x.toFixed(0);S.rt.textContent='残差平方和 '+sum.toFixed(1);
var far=t<15.4?x:60;S.pa.setAttribute('d',H.curve(function(p){return S.SY(30+(p-210)/4)},210,Math.max(210.5,S.SX(far)),40));S.pd.setAttribute('cx',S.SX(x));S.pd.setAttribute('cy',S.SY(x));
op(S.f1,s(t,18,18.7))}
op(S.e,s(t,29.5,30.1));op(S.ec,s(t,30.4,30.9));op(S.e2,s(t,31.2,31.8))}});
/* aria: 約35秒のアニメーション。10点の標準偏差の3倍に引いた線は、8時の点を24から60まで離すと一緒に広がり、離れ方は2.85倍を超えられないので一度も鳴らない。同じ時刻の5個の範囲から引いた線は広がらず、8時の点が外に出る。 */
Teaser.start({day:254,bounds:[0,5.6,14.2,22.8,30,34.5],gate:5.2,
captions:[
'毎時5個の<b>平均</b>が10点。<span class="A">10点の標準偏差の3倍</span>に線を引くと、全部内側だった。この工程は安定？',
'<span class="D">8時の点</span>をどれだけ離しても、<span class="A">線</span>が先へ逃げる。10点なら、離れ方は<b>2.85倍が上限</b>。',
'<span class="B">同じ時刻の5個の範囲</span>は、平均が動いても変わらない。これで線を引くと、<span class="D">8時</span>が外に出る。',
'線の幅は、<b>許せる空振りの頻度</b>で決める。正常でも、3σなら平均370点に1回、2σなら22点に1回鳴る。',
'<span class="A">異常を含めた物差し</span>は、異常と一緒に伸びる。<span class="B">群の中の範囲</span>で測れば線は広がらず、異常を見つけやすい。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
S.m=[2.4,-3.6,1.2,4.8,-5.2,.6,-1.8,24,3,-.4];S.R=[24,19,31,22,27,16,25,28,21,17];S.A=.577*S.R.reduce(function(a,b){return a+b})/10;
S.X=function(i){return 34+27*i};
var g=S.g=el('g',{},svg);
S.band=el('rect',{x:20,width:272,'class':'fa','fill-opacity':.1},g);
S.cl=el('line',{x1:20,x2:292,'class':'li','stroke-width':1.3,'stroke-dasharray':'4 4'},g);
S.u=el('line',{x1:20,x2:292,'class':'la','stroke-width':3},g);S.l=el('line',{x1:20,x2:292,'class':'la','stroke-width':3},g);
S.gu=el('line',{x1:20,x2:292,'class':'lb','stroke-width':3},g);S.gl=el('line',{x1:20,x2:292,'class':'lb','stroke-width':3},g);
S.rb=S.R.map(function(){return el('path',{'class':'lb',fill:'none','stroke-width':2.4,'stroke-opacity':.75},g)});
S.pl=el('path',{'class':'li',fill:'none','stroke-width':1.3},g);
S.p=S.m.map(function(_,i){return el('circle',{cx:S.X(i),r:i===7?6.5:5,'class':i===7?'fd':'',style:i===7?'':'fill:var(--ink)'},g)});
S.h=S.m.map(function(_,i){return tx(g,S.X(i),272,''+(i+1),i===7?'D b':'s')});S.hh=tx(g,292,290,'時（毎時5個ずつ測る）','s','end');
S.t0=tx(g,20,28,'5個の平均（目標との差 μm）','s','start');
S.tu=tx(g,20,0,'','A b','start');S.v=tx(g,0,0,'','D b','end');
// 場面1の問い
S.ask=tx(g,326,150,'外れ','');S.ask2=tx(g,326,172,'0点','h');
// 場面2の目盛り：離れ方÷標準偏差
var q=S.q=el('g',{},svg);S.gy=function(r){return 236-62*r};
el('rect',{x:318,y:S.gy(3),width:18,height:186,style:'fill:var(--line)'},q);S.gf=el('rect',{x:318,width:18,'class':'fd'},q);
el('line',{x1:308,x2:346,y1:S.gy(3),y2:S.gy(3),'class':'la','stroke-width':3},q);tx(q,327,40,'線＝3倍','A b');
S.gm=el('line',{x1:312,x2:342,y1:S.gy(2.846),y2:S.gy(2.846),'class':'ld','stroke-width':2,'stroke-dasharray':'3 2'},q);
S.gr=tx(q,327,260,'','D b');tx(q,327,278,'離れ方','s');S.far=tx(q,20,24,'1000 μm まで離しても 2.85倍','D b','start');
// 場面3・5の文字
S.o=el('g',{},g);S.oc=el('circle',{cx:S.X(7),r:12,'class':'ld',fill:'none','stroke-width':2.5},S.o);S.ot=tx(S.o,S.X(7)+16,0,'外に出た','D h','start');
S.rt=tx(g,20,28,'縦の棒＝5個の範囲（最大−最小）','B b','start');S.lt=tx(g,298,0,'±13.3','B b','start');S.lu=tx(g,20,28,'13.3＝0.577×範囲の平均（5個ずつのとき）','s','start');
S.ea=tx(g,20,50,'10点の標準偏差×3：鳴らない','A b','start');S.eb=tx(g,20,0,'群の中の範囲から：鳴る','B b','start');
// 場面4：正常な370点
var c=S.c=el('g',{},svg),r=H.rng(576);S.z=[];for(i=0;i<370;i++)S.z.push(Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()));
S.Z=function(z){return 176-30*z};S.xx=function(i){return 10+.92*i};
S.ci=el('path',{fill:'none','stroke-width':3.6,'stroke-linecap':'round','stroke-opacity':.45,style:'stroke:var(--ink)'},c);S.co=el('path',{'class':'ld',fill:'none','stroke-width':8,'stroke-linecap':'round'},c);
S.k1=el('line',{x1:6,x2:354,'class':'lb','stroke-width':3},c);S.k2=el('line',{x1:6,x2:354,'class':'lb','stroke-width':3},c);
S.kt=tx(c,10,34,'','B h','start');S.kn=tx(c,350,34,'','D h','end');tx(c,350,54,'正常なのに鳴る','s','end');tx(c,10,54,'線の幅','s','start');tx(c,350,292,'何も起きていない370点（正規分布）','s','end');S.kc=tx(c,10,292,'','D b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X;
var P=t<14.2?0:t<27?1:2; // 0:場面1・2 1:場面3 2:まとめ
op(S.g,1-s(t,13.8,14.15)+io(t,14.3,14.8,22.4,22.8)+s(t,30.2,30.8));op(S.q,io(t,5.8,6.3,13.8,14.15));op(S.c,io(t,22.9,23.4,29.6,30));
if(t<22.9||t>30){
var x8=P?24:24+36*s(t,7,10.4),k=P?2.9:2.9-1.28*s(t,5.7,6.7),Y=function(v){return(P?160:158)-k*v};
if(P===1)x8=24-22*s(t,15.9,16.7)+22*s(t,16.9,17.7);
var m=S.m.slice();m[7]=x8;var M=0,V=0,i;for(i=0;i<10;i++)M+=m[i]/10;for(i=0;i<10;i++)V+=(m[i]-M)*(m[i]-M)/9;var sd=Math.sqrt(V),r=(x8-M)/sd;
var d='',w=s(t,2.6,3.4),W=3*sd;m.forEach(function(v,i){var a=P?1:s(t,.2+.2*i,.45+.2*i);S.p[i].setAttribute('cy',Y(v));op(S.p[i],a);if(a>.5)d+=(i?'L':'M')+X(i)+','+Y(v).toFixed(1)});S.pl.setAttribute('d',d||'M0,0');
function L(e,y){e.setAttribute('y1',y);e.setAttribute('y2',y)}
L(S.cl,Y(M));L(S.u,Y(M+W));L(S.l,Y(M-W));S.band.setAttribute('y',Y(M+W));S.band.setAttribute('height',2*k*W);
var a=P===0?w:P===2?s(t,30.9,31.5):0;op(S.u,a);op(S.l,a);op(S.band,P===2?a*.7:a);op(S.cl,P?1:s(t,2.4,2.8));
S.tu.textContent='平均＋3×標準偏差＝'+(M+3*sd).toFixed(1);S.tu.setAttribute('y',Y(M+W)-8);op(S.tu,P?0:s(t,3.2,3.6));
S.v.textContent=x8.toFixed(0);S.v.setAttribute('x',X(7)-11);S.v.setAttribute('y',Y(x8)+(P?5:14));op(S.v,P===1?0:s(t,1.7,2));
op(S.t0,P?0:1-s(t,7,7.4));op(S.ask,P?0:s(t,3.8,4.3)*(1-s(t,5.4,5.7)));op(S.ask2,P?0:s(t,3.8,4.3)*(1-s(t,5.4,5.7)));
// 離れ方の目盛り
S.gf.setAttribute('y',S.gy(r));S.gf.setAttribute('height',62*r);S.gr.textContent=r.toFixed(2)+'倍';op(S.gm,s(t,10.6,11.1));op(S.far,s(t,11.2,11.7));
// 群の中の範囲
S.rb.forEach(function(e,i){var h=k*S.R[i]/2*(P===1?s(t,14.7+.05*i,15.3+.05*i):0),y=Y(m[i]),x=X(i);e.setAttribute('d','M'+(x-5)+','+(y-h)+'h10M'+x+','+(y-h)+'V'+(y+h)+'M'+(x-5)+','+(y+h)+'h10');op(e,P===1&&h>0?1-.75*s(t,18.4,19):0)});
op(S.rt,P===1?s(t,15,15.5)*(1-s(t,18.2,18.6)):0);var u=P===1?s(t,18.7,19.6):P===2?s(t,31.5,32.1):0,z=P===1?u:1;
L(S.gu,Y(M+S.A*z));L(S.gl,Y(M-S.A*z));op(S.gu,u>0?(P===1?1:u):0);op(S.gl,u>0?(P===1?1:u):0);
S.lt.setAttribute('y',Y(M)+5);op(S.lt,P===1?s(t,19.5,20):0);op(S.lu,P===1?s(t,18.8,19.3):0);
S.oc.setAttribute('cy',Y(x8));S.ot.setAttribute('y',Y(x8)+7);op(S.o,P===1?s(t,19.9,20.4):0);
S.ea.setAttribute('y',Y(M+3*sd)-9);op(S.ea,P===2?a:0);S.eb.setAttribute('y',Y(M+S.A)-9);op(S.eb,P===2?u:0)}
// 線の幅と空振り
if(t>22.8&&t<30.1){var kk=3-s(t,25,27.4),A='',B='',c=0;if(S.kk!==kk){S.kk=kk;S.z.forEach(function(z,i){var q='M'+S.xx(i).toFixed(1)+','+S.Z(z).toFixed(1)+'h0';if(Math.abs(z)>kk){B+=q;c++}else A+=q});
S.ci.setAttribute('d',A);S.co.setAttribute('d',B||'M0,0');op(S.co,B?1:0);S.kc.textContent='鳴った点 '+c}L4(S.k1,S.Z(kk));L4(S.k2,S.Z(-kk));
kk=Math.round(kk*10)/10;var q=0,h=kk/200,j;for(j=0;j<200;j++)q+=h*Math.exp(-Math.pow((j+.5)*h,2)/2)/2.5066283;S.kt.textContent='±'+kk.toFixed(1)+'σ';S.kn.textContent='平均'+Math.round(1/(1-2*q))+'点に1回';}
function L4(e,y){e.setAttribute('y1',y);e.setAttribute('y2',y)}}});
/* aria: 約35秒のアニメーション。不良率を1日500個で監視すると30日間一度も鳴らないが、5万個に増やすと限界線が狭まり、同じ工程なのに30日中11日が線の外に出る。日ごとの揺れ0.2ポイントは検査数を増やしても減らないためで、隣り合う日の差から線を引き直すと、いつもの揺れではほぼ鳴らず、3%に悪化した日は外に出る。 */
Teaser.start({day:255,bounds:[0,5.4,14.4,22.4,30,34.5],gate:5,
captions:[
'平均2%の不良率を、1日500個の検査で監視。<span class="A">3σの線</span>はほとんど鳴らない。1日5万個に増やすと？',
'工程は何も変わっていないのに、<span class="A">線</span>だけが狭まり、<span class="D">約3日に1回</span>鳴るようになる。',
'検査を増やせば<span class="A">偶然のばらつき</span>は減る。でも<span class="D">日ごとの揺れ</span>は減らない。線はそれを数えていない。',
'<span class="B">隣り合う日の差</span>から線を引き直す。いつもの揺れではほぼ鳴らず、<span class="D">3%に悪化した日</span>は外に出る。',
'検査数が増えたら、<span class="A">計算だけの線</span>ではなく、<span class="B">いつもの揺れ</span>の幅で線を引く。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,r=H.rng(3114);function nm(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())}
// 日ごとの本当の率（平均2%、標準偏差0.2ポイント）と、検査の偶然
S.a=[];S.e=[];for(i=0;i<30;i++){S.a.push(nm());S.e.push(nm())}
S.v=function(i,n){var p=.02+.002*S.a[i];return 100*(p+S.e[i]*Math.sqrt(p*(1-p)/n))};
S.lim=function(n){return 300*Math.sqrt(.0196/n)};S.sd=function(n){return Math.sqrt(196/n+.04*(1-1/n))};
S.Phi=function(z){var q=0,h=z/120,j;for(j=0;j<120;j++)q+=h*Math.exp(-Math.pow((j+.5)*h,2)/2)/2.5066283;return .5+q};
S.X=function(i){return 48+10.4*i};
var g=S.g=el('g',{},svg);
S.tk=[0,1,1.5,2,2.5,3,4].map(function(v){return{v:v,e:tx(g,32,0,v+'%','s','end')}});S.cl=el('line',{x1:38,x2:354,'class':'li','stroke-width':1.3,'stroke-dasharray':'4 4'},g);
S.bg=el('rect',{x:38,width:316,'class':'fb','fill-opacity':.12},g);
S.ln=[0,1].map(function(){return el('line',{x1:38,x2:354,'class':'la','stroke-width':3},g)});S.gn=[0,1].map(function(){return el('line',{x1:38,x2:354,'class':'lb','stroke-width':3},g)});
S.p=S.a.map(function(_,i){return el('circle',{cx:S.X(i)},g)});
S.n=tx(g,8,28,'','h','start');S.c=tx(g,352,28,'','D h','end');S.cs=tx(g,352,48,'','s','end');S.dy=tx(g,354,0,'30日分の不良率','s','end');
S.q=tx(g,180,286,'1日5万個なら：減る？　同じ？　増える？','b');
S.t3=tx(g,352,0,'3%に悪化した日','D b','end');S.f1=tx(g,8,286,'外に出る確率','','start');S.f2=tx(g,100,288,'96%','B h','start');S.f3=tx(g,352,286,'1日500個のままなら 13%','s','end');
S.la=tx(g,38,0,'検査数だけで計算した線：3日に1回鳴る','A b','start');S.lb=tx(g,38,0,'いつもの揺れから引いた線：めったに鳴らない','B b','start');
// 場面3：1日の不良率の分布と線
var c=S.d=el('g',{},svg);S.K=82;S.xx=function(v){return 180+S.K*(v-2)};
S.dn=tx(c,8,28,'','h','start');S.do=tx(c,352,28,'','D h','end');tx(c,352,48,'線の外に出る確率','s','end');
S.out=el('path',{'class':'fd'},c);S.in=el('path',{style:'fill:var(--line)'},c);S.cv=el('path',{'class':'li',fill:'none','stroke-width':2},c);
el('line',{x1:10,x2:350,y1:170,y2:170,'class':'li','stroke-width':1.3},c);[1,2,3].forEach(function(v){tx(c,S.xx(v),188,v+'%','s')});
S.dl=[0,1].map(function(){return el('line',{y1:62,y2:172,'class':'la','stroke-width':3},c)});S.dt=tx(c,8,48,'その日の不良率','s','start');
tx(c,8,220,'偶然のばらつき','A b','start');tx(c,8,232+20,'日ごとの揺れ','D b','start');S.b1=el('rect',{x:118,y:206,height:18,'class':'fa'},c);S.b2=el('rect',{x:118,y:238,height:18,'class':'fd',width:52},c);
S.w1=tx(c,0,220,'','A b','start');tx(c,178,252,'0.20 のまま','D b','start');tx(c,8,284,'標準偏差（ポイント）。線は「偶然」の3倍だけで引く','s','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i;
op(S.g,1-s(t,13.9,14.3)+io(t,22.5,23,29.6,30)+s(t,30.1,30.7));op(S.d,io(t,14.5,15,22,22.4));
function L(e,y){e.setAttribute('y1',y);e.setAttribute('y2',y)}
function nt(n){return n>=49999?'1日5万個':'1日'+(n<9950?Math.round(n/100)*100:(n/1e4).toFixed(1)+'万')+'個'}
if(t<14.4||t>22.4){
var P=t<18?0:t<30.02?1:2,n=P?5e4:500*Math.pow(100,s(t,6.8,10.2)),k=P===0?50+140*s(t,10.8,12.2):P===1?190-85*s(t,24.6,25.6):140,c0=P===1?158+40*s(t,24.6,25.6):P?168:162;
var Y=function(v){return c0-k*(v-2)},w=S.lim(n),up=P===1?s(t,25.8,27):0,g=P===1?s(t,23.7,24.6):P===2?s(t,31.6,32.2):0,G=.63,out=0,N=0;
S.tk.forEach(function(o){var y=Y(o.v),half=o.v%1!==0;o.e.setAttribute('y',y+4);op(o.e,y>60&&y<264?(half?s(k,85,100):1):0)});L(S.cl,Y(2));
L(S.ln[0],Y(2+w));L(S.ln[1],Y(2-w));op(S.ln[0],P===1?1-.65*g:1);op(S.ln[1],P===1?1-.65*g:1);
var gw=P===1?w+(G-w)*g:G;L(S.gn[0],Y(2+gw));L(S.gn[1],Y(2-gw));S.bg.setAttribute('y',Y(2+gw));S.bg.setAttribute('height',2*k*gw);op(S.gn[0],P===1?(g>0?1:0):g);op(S.gn[1],P===1?(g>0?1:0):g);op(S.bg,g);
S.p.forEach(function(e,i){var v=S.v(i,n)+(i>24?up:0),u=P===1&&g>0?gw:w,o=Math.abs(v-2)>u,a=P?1:s(t,.4+.07*i,.6+.07*i);if(o)out++;e.setAttribute('cy',Y(v).toFixed(1));e.setAttribute('r',o?5.6:4.2);e.setAttribute('class',o?'fd':'');e.setAttribute('style',o?'':'fill:var(--ink)');op(e,a)});
S.n.textContent=nt(n);S.c.textContent=(P===1&&up>0?25+'日中 '+(out-Math.min(5,out)):'30日中 '+out)+'日が外';op(S.c,P===2?0:P===1&&up>0?0:s(t,2.8,3.2));
var pr=200*(1-S.Phi(w/S.sd(n)));S.cs.textContent='1日ごとの確率 '+(pr<1?pr.toFixed(1):Math.round(pr))+'%';op(S.cs,P?0:s(t,6.2,6.7));op(S.n,P===2?0:1);
op(S.q,P?0:s(t,3.5,4)*(1-s(t,5.3,5.7)));op(S.dy,P?0:1-s(t,3.2,3.5));S.dy.setAttribute('y',278);
S.t3.setAttribute('y',Y(3.42));op(S.t3,P===1?s(t,26.8,27.3):0);[S.f1,S.f2,S.f3].forEach(function(e){op(e,P===1?s(t,27.4,28):0)});
S.la.setAttribute('y',Y(2)+118);S.lb.setAttribute('y',Y(2+G)-10);op(S.la,P===2?s(t,30.7,31.3):0);op(S.lb,P===2?g:0)}
else{
var m=500*Math.pow(100,s(t,16.3,20)),d=S.sd(m),W=S.lim(m),f=function(x){return 170-92*Math.exp(-Math.pow((x-180)/S.K/d,2)/2)},l=180-S.K*W,r=180+S.K*W,x0=12,x1=348;
S.dn.textContent=nt(m);var q=200*(1-S.Phi(W/d));S.do.textContent=(q<1?q.toFixed(1):Math.round(q))+'%';
S.cv.setAttribute('d',H.curve(f,x0,x1,110));var a=Math.max(x0,l),b=Math.min(x1,r);S.in.setAttribute('d',H.curve(f,a,b,70)+'V170H'+a.toFixed(1)+'z');
S.out.setAttribute('d',l>x0?H.curve(f,x0,a,40)+'V170H'+x0+'z'+H.curve(f,b,x1,40)+'V170H'+b.toFixed(1)+'z':'M0,0');
S.dl[0].setAttribute('x1',l);S.dl[0].setAttribute('x2',l);S.dl[1].setAttribute('x1',r);S.dl[1].setAttribute('x2',r);
var z=W/3;S.b1.setAttribute('width',260*z);S.w1.setAttribute('x',126+260*z);S.w1.textContent=z.toFixed(2)}}});
/* aria: 約34秒のアニメーション。平均が1σ上へずれても、1点ずつ見る3σ管理図の点は限界の中に収まったまま。各点の0.5との差を下の図へ運んで足し、0を下回ったら0に戻すと、ずれから10点目で高さ5に届いて警報が鳴る。正常なら下り坂で0へ戻り、ずれると上り坂になる。発見は平均44点から10点に縮む。 */
Teaser.start({day:256,bounds:[0,5.6,16.2,23.2,29.6,34],gate:5.2,
captions:[
'途中で平均が1σ上へずれたのに、<span class="A">1点ずつ見る3σ管理図</span>は鳴らない。もっと早く気づくには？',
'各点の<span class="D">0.5との差</span>を下へ運んで足す。0を割ったら0に戻す。<b>5に届いたら警報</b>。',
'正常なら1点あたり平均0.5の<b>下り坂</b>で、0へ戻る。<span class="D">1σずれると上り坂</span>になり、5まで届く。',
'1日5,000訪問のCVRが2.0%から1.8%へ。<span class="A">3σ監視</span>は平均44日、<span class="D">累積和</span>なら平均10日で気づく。',
'<span class="A">最後の1点</span>だけでなく、<span class="D">「少し高い」の積み重ね</span>を証拠にする。それが<b>累積和管理図</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 本文の図と同じ測定値（σ単位）。12点目まで平均0、13点目から平均1
var x=S.x=[.34,-1.57,-.41,1.85,-1.66,.14,-1.29,-.12,2.2,-.01,-.37,-.27,1.19,1,2.42,-.23,.71,.95,.87,1.28,1.02,.92],c=S.c=[0];
x.forEach(function(v,i){c.push(Math.max(0,c[i]+v-.5))});
S.X=function(n){return 34+14*n};S.T=function(v){return 86-15*v};S.B=function(v){return 264-15*v};
var a=S.a=el('g',{},svg);
[[3,'3σ'],[-3,'−3σ']].forEach(function(r){el('line',{x1:38,x2:350,y1:S.T(r[0]),y2:S.T(r[0]),'class':'la','stroke-width':1.6,'stroke-dasharray':'6 4'},a);tx(a,33,S.T(r[0])+5,r[1],'A','end')});
el('line',{x1:38,x2:350,y1:86,y2:86,'class':'li','stroke-width':1},a);tx(a,33,96,'0','s','end');S.h0=tx(a,33,81,'0.5','D','end');
S.h1=tx(a,38,28,'1点ずつ見る3σ管理図','A b','start');S.h5=tx(a,38,28,'最後の1点だけ見る：平均44点で発見','A b','start');
S.tl=el('path',{'class':'la',fill:'none','stroke-width':1.3,'stroke-opacity':.55},a);S.up=el('path',{'class':'fd','fill-opacity':.45},a);S.dw=el('path',{style:'fill:var(--sub)','fill-opacity':.4},a);S.pt=x.map(function(v,i){return el('circle',{cx:S.X(i+1),cy:S.T(v),r:4,'class':'fa'},a)});
S.sh=el('g',{},a);el('line',{x1:S.X(12.5),x2:S.X(12.5),y1:36,y2:136,'class':'li','stroke-width':1.4,'stroke-dasharray':'2 3'},S.sh);
S.st=tx(S.sh,S.X(12.5)+6,149,'ここから平均が1σ上','b','start');
S.hf=el('line',{x1:38,x2:350,y1:S.T(.5),y2:S.T(.5),'class':'ld','stroke-width':1.4,'stroke-dasharray':'3 3'},a);
S.q=el('g',{},svg);tx(S.q,180,196,'このずれに気づくまで、平均44点','A b');tx(S.q,180,232,'誤報を増やさずに、もっと早く気づける？','b');tx(S.q,180,262,'30点？　20点？　10点？','');
var b=S.b=el('g',{},svg);el('line',{x1:38,x2:350,y1:264,y2:264,'class':'li','stroke-width':1.4},b);tx(b,33,269,'0','s','end');
el('line',{x1:38,x2:350,y1:S.B(5),y2:S.B(5),'class':'ld','stroke-width':1.8,'stroke-dasharray':'6 4'},b);tx(b,33,S.B(5)+5,'5','D b','end');
S.h2=tx(b,38,174,'累積和：0.5との差を足していく（σ単位）','D b','start');S.h6=tx(b,38,174,'証拠をためる：平均10点で発見','D b','start');
S.cl=el('path',{'class':'ld',fill:'none','stroke-width':2.6,'stroke-linejoin':'round'},b);S.cf=el('path',{'class':'fd','fill-opacity':.18},b);
S.al=el('g',{},b);el('circle',{cx:S.X(22),cy:S.B(c[22]),r:7,'class':'fd'},S.al);S.at=tx(S.al,S.X(22)-10,255,'警報','D h','end');
S.n=tx(b,38,288,'','s','start');S.n2=tx(b,350,288,'ずれてから10点目','D b','end');
S.fy=el('rect',{width:9},svg);S.f5=[tx(svg,38,152,'誤報は、平均370点に1回','','start'),tx(svg,38,288,'誤報は、平均465点に1回（上下とも見張る）','','start')];
// 場面3：正常と1σずれで、8本ずつ
var k=S.k=el('g',{},svg),r=H.rng(214),N=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())};
S.KX=function(j,n){return 30+j*172+6.2*n};S.KB=function(v){return 202-20*v};
tx(k,96,38,'正常','b');tx(k,274,38,'1σずれている','D b');tx(k,22,S.KB(5)+5,'5','D b','end');tx(k,22,207,'0','s','end');
S.w=[0,1].map(function(j){el('line',{x1:S.KX(j,0),x2:S.KX(j,24),y1:202,y2:202,'class':'li','stroke-width':1.4},k);
 el('line',{x1:S.KX(j,0),x2:S.KX(j,24),y1:S.KB(5),y2:S.KB(5),'class':'ld','stroke-width':1.8,'stroke-dasharray':'6 4'},k);
 var o=[];for(var i=0;i<8;i++){var c=0,h=0,v=[0];for(var n=1;n<=24;n++){var z=N()+j;if(!h){c=Math.max(0,c+z-.5);v.push(c);if(c>=5)h=n}}
  o.push({v:v,h:h,l:el('path',{'class':j?'ld':'li',fill:'none','stroke-width':1.8,'stroke-opacity':.75},k),d:h?el('circle',{r:4.5,cx:S.KX(j,h),cy:S.KB(v[h]),'class':'fd'},k):null})}return o});
tx(k,104,224,'24点ぶん、8回','s');tx(k,276,224,'24点ぶん、8回','s');
S.k1=tx(k,104,252,'1点に平均 −0.5','b');S.k2=tx(k,276,252,'1点に平均 ＋0.5','D b');
S.k3=el('g',{},k);tx(S.k3,274,274,'平均10点で警報','D b');tx(S.k3,96,274,'誤報は465点に1回','b');tx(S.k3,180,294,'誤報の間隔は平均。下へのずれも同時に見張った場合','s');
// 場面4：気づくまでの日数
var d=S.d=el('g',{},svg);S.dn=tx(d,180,44,'','h');
S.r=[[96,'日次の3σ監視','a','A',44,'440'],[196,'累積和','d','D',10,'100']].map(function(r){var q={m:r[4],y:r[0]};
 tx(d,14,r[0]-10,r[1],r[3]+' b','start');var bg='';for(i=0;i<44;i++)bg+='M'+(14+7.55*i)+','+r[0]+'h6v26h-6z';el('path',{d:bg,style:'fill:var(--line)'},d);
 q.p=el('path',{'class':'f'+r[2]},d);q.t=tx(d,346,r[0]-10,'平均 '+r[4]+'日で気づく',r[3]+' b','end');q.e=tx(d,14,r[0]+48,'その間に減った成約 約'+r[5]+'件','','start');return q});
tx(d,180,286,'1マス＝1日。1日あたり 5,000訪問×0.2ポイント＝10件の減少','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},i,two=t>=5.4&&t<22,five=t>=26;
// 進んだ点の数（最初の4点はゆっくり）
var u=t-6.4,n=five?22:t<5.4?22*s(t,.5,3):Math.max(0,Math.min(22,u<2.6?u/.65:4+(u-2.6)/.31)),f=Math.floor(n),w=n-f;
op(S.a,five?s(t,29.8,30.3):t<5.2?1:t<6?1-s(t,5.3,5.6)+s(t,5.7,6):1-s(t,15.9,16.3));
var P='',U=['',''];S.pt.forEach(function(p,i){var on=t<5.4||five?i<n:i<f||(i===f&&w>0);op(p,on?1:0);if(on){P+=(P?'L':'M')+V(S.X(i+1))+','+V(S.T(S.x[i]));U[S.x[i]>.5?0:1]+='M'+(S.X(i+1)-4.5)+','+S.T(.5)+'h9V'+V(S.T(S.x[i]))+'h-9z'}});S.up.setAttribute('d',U[0]||'M0,0');S.dw.setAttribute('d',U[1]||'M0,0');op(S.up,t<5.6?0:1);op(S.dw,t<5.6?0:1);S.tl.setAttribute('d',P||'M0,0');
op(S.sh,n>=12?1:0);op(S.h1,five?0:1);op(S.h5,five?1:0);op(S.st,five?0:1);op(S.hf,five||two?1:0);op(S.h0,five||two?1:0);
op(S.q,H.io(t,3.2,3.8,5.3,5.6));
op(S.b,five?s(t,29.8,30.3):H.io(t,5.7,6.1,15.9,16.3));op(S.h2,five?0:1);op(S.h6,five?1:0);
// 下の図：運び終わった点まで線をのばす
var k=w>.75&&f<22?(w-.75)/.25:0,e=k*k*(3-2*k),L='M'+S.X(0)+',264';for(i=1;i<=f;i++)L+='L'+S.X(i)+','+V(S.B(S.c[i]));
var lx=S.X(f);if(f<22){lx=S.X(f+e);L+='L'+V(lx)+','+V(S.B(S.c[f]+(S.c[f+1]-S.c[f])*e))}
S.cl.setAttribute('d',L);S.cf.setAttribute('d',L+'V264H'+S.X(0)+'z');
op(S.al,five?1:s(t,14.7,15));op(S.n,five?0:1);S.n.textContent=n>0?Math.min(22,Math.ceil(n))+'点目':'';op(S.n2,five?0:s(t,14.8,15.1));
// 0.5からのはみ出しを、同じ長さのまま下へ運ぶ矢印
var mv=two&&n>0&&f<22&&w>0;op(S.fy,mv?Math.min(1,w*8)*(1-k):0);
if(mv){var g=s(w,.2,.75),v=S.x[f]-.5,y0=S.T(.5)+(S.B(S.c[f])-S.T(.5))*g,y1=y0-15*v,q=Math.min(y0,y1),Q=Math.max(y0,y1);if(q>200)Q=Math.min(Q,264);S.fy.setAttribute('x',V(S.X(f+1)-4.5));S.fy.setAttribute('y',V(q));S.fy.setAttribute('height',V(Math.max(0,Q-q)));S.fy.setAttribute('class',v>0?'fd':'');S.fy.setAttribute('style',v>0?'':'fill:var(--sub)')}
S.f5.forEach(function(q,i){op(q,five?s(t,31+.3*i,31.5+.3*i):0)});
// 場面3
op(S.k,H.io(t,16.4,16.9,22.8,23.2));var m=24*Math.max(0,Math.min(1,(t-17)/3.2));
S.w.forEach(function(o,j){o.forEach(function(q){var E=q.v.length-1,z=Math.min(m,E),a=Math.floor(z),d='';for(var i=0;i<=a;i++)d+=(i?'L':'M')+V(S.KX(j,i))+','+V(S.KB(q.v[i]));if(a<E)d+='L'+V(S.KX(j,z))+','+V(S.KB(q.v[a]+(q.v[a+1]-q.v[a])*(z-a)));q.l.setAttribute('d',d);if(q.d)op(q.d,m>=q.h?1:0)})});
op(S.k1,s(t,19.2,19.7));op(S.k2,s(t,19.2,19.7));op(S.k3,s(t,20.4,20.9));
// 場面4
op(S.d,H.io(t,23.4,23.9,29.2,29.6));var D=44*Math.max(0,Math.min(1,(t-24.2)/3.4)),I=Math.round(D);S.dn.textContent='CVRが下がってから '+I+'日';
S.r.forEach(function(r){var z='',M=Math.min(r.m,D);for(var i=0;i<M;i++)z+='M'+(14+7.55*i)+','+r.y+'h'+(6*Math.min(1,M-i)).toFixed(1)+'v26h-'+(6*Math.min(1,M-i)).toFixed(1)+'z';r.p.setAttribute('d',z||'M0,0');var o=D>=r.m-.01?s(t,24.2+3.4*r.m/44,24.5+3.4*r.m/44):0;op(r.t,o);op(r.e,o)})}});
/* aria: 約34秒のアニメーション。工程の実力は変えずに50個を測り直すたび、3σのものさしが伸び縮みし、工程能力指数の推定値は1.1から1.7までぶれる。真の値を1.16まで下げても、推定値が1.40以上になることが約20回に1回ある。測る数を50個から665個へ増やすと、95%信頼下限が1.16から条件の1.33まで上がる。 */
Teaser.start({day:257,bounds:[0,5.8,16,23,29.6,34],gate:5.4,
captions:[
'取引先の条件は工程能力指数 1.33以上。<span class="A">50個</span>を測ると<span class="D">1.40</span>。「満たしています」と言える？',
'工程は1.33のまま、<span class="A">50個</span>を測り直す。<span class="A">3σのものさし</span>が伸び縮みし、<span class="D">推定値</span>は<b>1.1〜1.7</b>とばらつく。',
'<b>真の値が1.16でも</b>、約20回に1回は<span class="D">1.40以上</span>が出る。この1.16が、<b>95%信頼下限</b>。',
'<span class="D">推定値1.40</span>のまま測る数を増やすと、下限が上がる。<span class="B">条件の1.33</span>に届くのは<b>約665個</b>。',
'<span class="D">推定値</span>は誤差をもつ。<span class="B">条件</span>と比べるのは推定値ではなく、<b>信頼下限のほう</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;S.Q3=3*Math.sqrt(50);
S.low=function(c,n){return c-1.645*Math.sqrt((1/9+c*c/2)/n)};
S.cdf=function(z){var u=1/(1+.3275911*Math.abs(z)/Math.SQRT2),e=u*(.254829592+u*(-.284496736+u*(1.421413741+u*(-1.453152027+u*1.061405429))))*Math.exp(-z*z/2)/2;return z>0?1-e:e};
function bell(x0,sd,y,h){return function(x){var z=(x-x0)/sd;return y-h*Math.exp(-z*z/2)}}
S.br=function(a,b,y){return 'M'+a.toFixed(1)+','+(y-6)+'v12m0,-6H'+b.toFixed(1)+'m0,-6v12'};
// 場面1：指数＝（平均から規格の上限まで）÷3σ。U は平均から 4.2σ
var a=S.a=el('g',{},svg),X=function(z){return 126+42*z};
S.a0=el('g',{},a);el('path',{d:H.curve(bell(126,42,136,88),14,346,90)+'V136H14z','class':'fa la','fill-opacity':.2,'stroke-width':2.2},S.a0);
el('line',{x1:14,x2:346,y1:136,y2:136,'class':'li','stroke-width':1.2},S.a0);el('line',{x1:126,x2:126,y1:48,y2:178,'class':'la','stroke-width':1.4,'stroke-dasharray':'4 4'},S.a0);tx(S.a0,14,66,'50個の測定','A b','start');
el('line',{x1:X(4.2),x2:X(4.2),y1:44,y2:178,'class':'li','stroke-width':2.6},S.a0);tx(S.a0,X(4.2),36,'規格の上限','b');
S.a1=el('g',{},a);el('path',{d:S.br(126,X(4.2),156),'class':'ld',fill:'none','stroke-width':3},S.a1);tx(S.a1,118,161,'上限まで 4.2σ','D b','end');
S.a2=el('g',{},a);el('path',{d:S.br(126,X(3),184),'class':'la',fill:'none','stroke-width':3},S.a2);tx(S.a2,118,189,'ものさし 3σ','A b','end');
S.a3=tx(a,180,226,'4.2 ÷ 3 ＝ 1.40','D h');S.a4=tx(a,180,258,'条件は 1.33以上','B b');S.a5=tx(a,180,284,'満たしている？　まだ言えない？','b');
// 場面2：真の指数4/3の工程から50個を30回
var b=S.b=el('g',{},svg),r=H.rng(3348),N=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())};S.X2=function(z){return 138+42*z};
el('path',{d:H.curve(bell(138,42,96,60),14,346,80)+'V96H14z',style:'fill:var(--line)','fill-opacity':.6},b);el('line',{x1:14,x2:346,y1:96,y2:96,'class':'li','stroke-width':1.2},b);
el('line',{x1:S.X2(4),x2:S.X2(4),y1:36,y2:146,'class':'li','stroke-width':2.6},b);tx(b,S.X2(4),28,'規格の上限','b');tx(b,14,32,'工程は同じまま','s','start');
S.jy=[];for(i=0;i<50;i++)S.jy.push(103+16*((i*.618034+.2)%1));
S.CX=function(c){return 40+350*(c-1)};var cnt={};
S.rep=[];for(j=0;j<30;j++){var v=[],m=0,q=0;for(i=0;i<50;i++){var z=N();v.push(z);m+=z;q+=z*z}m/=50;q=Math.sqrt((q-50*m*m)/49);var c=(4-m)/(3*q),k=Math.floor(c/.05+1e-9);cnt[k]=(cnt[k]||0)+1;
 S.rep.push({p:v.map(function(z,i){return'M'+S.X2(z).toFixed(1)+','+S.jy[i].toFixed(1)+'h.01'}).join(''),m:m,s:q,c:c,x:S.CX((k+.5)*.05),y:262-10*(cnt[k]-1)-6})}
S.b1=el('path',{'class':'la',fill:'none','stroke-width':5,'stroke-linecap':'round','stroke-opacity':.7},b);S.b2=el('path',{'class':'la',fill:'none','stroke-width':3.4},b);S.b3=tx(b,0,158,'3σ','A b');
S.b4=tx(b,14,188,'','D h','start');S.b5=tx(b,14,210,'','s','start');
S.bl=el('line',{x1:S.CX(4/3),x2:S.CX(4/3),y1:184,y2:262,'class':'li','stroke-width':1.6,'stroke-dasharray':'4 4'},b);tx(b,S.CX(4/3)+6,190,'真の値 1.33','b','start');
S.bd=S.rep.map(function(o){return el('circle',{r:4.8,'class':'fd'},b)});
function axis(p,y,X,l){el('line',{x1:X(l[0]),x2:X(l[l.length-1]),y1:y,y2:y,'class':'li','stroke-width':1.2},p);l.forEach(function(v){tx(p,X(v),y+17,v.toFixed(1),'s')})}
axis(b,262,S.CX,[1,1.2,1.4,1.6,1.8]);tx(b,180,295,'50個から計算した指数','s');
// 場面3：推定値の正確な分布（平均と標準偏差の誤差を両方入れて数値積分）
var c3=S.c=el('g',{},svg),w=S.w=[],tot=0;for(i=0;i<40;i++){var u=.62+.76*(i+.5)/40,f=Math.exp(48*Math.log(u)-24.5*(u*u-1));w.push([u,f]);tot+=f}w.forEach(function(o){o[1]/=tot});
S.EX=function(c){return 20+300*(c-.8)};S.c1=tx(c3,180,40,'','b');S.c1.setAttribute('class','h');
S.f1=el('path',{style:'fill:var(--line)'},c3);S.f2=el('path',{'class':'fd','fill-opacity':.75},c3);S.f0=el('path',{'class':'li',fill:'none','stroke-width':2},c3);
S.tl=el('path',{'class':'li','stroke-width':1.6,'stroke-dasharray':'4 4',fill:'none'},c3);el('line',{x1:S.EX(1.4),x2:S.EX(1.4),y1:86,y2:222,'class':'ld','stroke-width':2.6},c3);tx(c3,S.EX(1.4)+8,92,'1.40以上が','D b','start');S.c2=tx(c3,S.EX(1.4)+8,118,'','D h','start');
axis(c3,222,S.EX,[.8,1,1.2,1.4,1.6,1.8]);tx(c3,180,256,'50個から計算した指数の出方','s');S.c3=el('g',{},c3);tx(S.c3,180,278,'50個の1.40では、1.16を否定しきれない','b');tx(S.c3,180,295,'1.16は近似式の値。正確に5%になるのは1.15','s');
// 場面4・5：信頼下限から推定値までの棒
var d=S.d=el('g',{},svg);S.DX=function(c){return 40+740*(c-1.1)};S.d0=tx(d,180,44,'','A h');
S.dl=el('line',{x1:S.DX(4/3),x2:S.DX(4/3),y1:84,y2:196,'class':'lb','stroke-width':3},d);tx(d,S.DX(4/3),76,'条件 1.33','B b');
S.db=el('line',{x2:S.DX(1.4),y1:140,y2:140,'class':'ld','stroke-width':9,'stroke-opacity':.45},d);el('circle',{cx:S.DX(1.4),cy:140,r:8,'class':'fd'},d);tx(d,S.DX(1.4)+14,145,'1.40','D b','start');
S.d1=tx(d,0,145,'','D b','end');axis(d,196,S.DX,[1.1,1.2,1.3,1.4,1.5]);
tx(d,180,248,'真の値がこの下限なら、不良は','');S.d2=tx(d,180,276,'','h');tx(d,180,295,'（正規分布とみなしたとき）','s');
var e=S.e=el('g',{},svg);S.FX=function(c){return 20+520*(c-1.1)};S.fl=el('line',{x1:S.FX(4/3),x2:S.FX(4/3),y1:40,y2:270,'class':'lb','stroke-width':3},e);tx(e,S.FX(4/3),30,'条件 1.33','B b');
S.e1=[[50,1.40,'まだ言えない'],[665,1.40,'言える'],[50,1.61,'言える']].map(function(o,i){var y=82+74*i,g=el('g',{},e),q={g:g,y:y,c:o[1],lo:S.low(o[1],o[0])};
 tx(g,20,y-20,o[0]+'個で '+o[1].toFixed(2),'b','start');tx(g,346,y-20,o[2],i?'B b':'D b','end');
 q.b=el('line',{x2:S.FX(o[1]),y1:y,y2:y,'class':'ld','stroke-width':9,'stroke-opacity':.45},g);el('circle',{cx:S.FX(o[1]),cy:y,r:7.5,'class':'fd'},g);
 q.t=tx(g,S.FX(q.lo)-(i?8:0),i?y+5:y+24,'下限 '+q.lo.toFixed(2),'',i?'end':'middle');return q});
axis(e,270,S.FX,[1.1,1.2,1.3,1.4,1.5,1.6,1.7]);
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},i,j;
// 場面1
op(S.a,1-s(t,5.6,6));op(S.a0,s(t,.1,.7));op(S.a1,s(t,1,1.5));op(S.a2,s(t,1.8,2.3));op(S.a3,s(t,2.6,3.1));op(S.a4,s(t,3.4,3.9));op(S.a5,s(t,4.1,4.6));
// 場面2：最初の3回はゆっくり
op(S.b,H.io(t,6,6.5,15.6,16));var u=Math.max(0,t-6.7),n=Math.min(29.999,u<2.4?u/.8:3+(u-2.4)/.19),f=Math.floor(n),w=n-f,R=S.rep[f],P=S.rep[Math.max(0,f-1)],k=s(w,0,.4),m=P.m+(R.m-P.m)*k,q=P.s+(R.s-P.s)*k;
S.b1.setAttribute('d',R.p);S.b2.setAttribute('d',S.br(S.X2(m),S.X2(m+3*q),136));S.b3.setAttribute('x',V(S.X2(m+1.5*q)));
S.b4.textContent='推定値 '+R.c.toFixed(2);var lo=9,hi=0;
S.bd.forEach(function(d,j){var o=S.rep[j],g=j<f?1:j===f?s(w,.45,.95):0;d.setAttribute('cx',V(o.x));d.setAttribute('cy',V(o.y-50*(1-g)));op(d,g);if(j<f||t>14.5){lo=Math.min(lo,o.c);hi=Math.max(hi,o.c)}});
S.b5.textContent=hi&&f>1?Math.min(30,t>14.5?30:f)+'回で '+lo.toFixed(2)+'〜'+hi.toFixed(2):'';
// 場面3：真の値を 1.33 から 1.16 へ
op(S.c,H.io(t,16.2,16.7,22.6,23));if(t>16&&t<23.1){var c=4/3-(4/3-1.16)*s(t,18,20.8),E=S.EX,Q=S.Q3,pr=0,D=function(e){var a=0;S.w.forEach(function(o){var z=(e*o[0]-c)*Q;a+=o[1]*o[0]*Math.exp(-z*z/2)});return a*Q*.39894};
S.w.forEach(function(o){pr+=o[1]*S.cdf(-(1.4*o[0]-c)*Q)});var L=[];for(i=0;i<=70;i++){var e=.8+.0155*i;L.push(V(E(e))+','+V(222-32*D(e)))}
var x4=E(1.4),y4=V(222-32*D(1.4));S.f0.setAttribute('d','M'+L.join('L'));S.f1.setAttribute('d','M'+E(.8)+',222L'+L.filter(function(_,i){return .8+.0155*i<1.4}).join('L')+'L'+V(x4)+','+y4+'V222z');S.f2.setAttribute('d','M'+V(x4)+',222V'+y4+'L'+L.filter(function(_,i){return .8+.0155*i>1.4}).join('L')+'V222z');
S.tl.setAttribute('d','M'+V(E(c))+',62V222');S.c1.setAttribute('x',V(E(c)));S.c1.setAttribute('y',54);S.c1.textContent='真の値 '+c.toFixed(2);S.c2.textContent=(pr*100).toFixed(pr>.1?0:1)+'%'}
op(S.c3,s(t,21,21.5));
// 場面4：測る数を 50 から 665 へ
op(S.d,H.io(t,23.2,23.7,29.2,29.6));var M=50*Math.pow(13.3,s(t,24.8,27.6)),l=S.low(1.4,M);S.d0.textContent=Math.round(M)+'個 測ると';S.db.setAttribute('x1',V(S.DX(l)));S.d1.setAttribute('x',V(S.DX(l)-8));S.d1.textContent='下限 '+l.toFixed(2);
var z=1e6*S.cdf(-3*Math.max(1.16,l));S.d2.textContent='100万個に 約'+(z>100?Math.round(z/10)*10:Math.round(z))+'個';
// 場面5
op(S.e,s(t,29.8,30.3));S.e1.forEach(function(o,i){var a=30.1+.8*i;op(o.g,s(t,a,a+.4));o.b.setAttribute('x1',V(S.FX(o.c-(o.c-o.lo)*s(t,a+.3,a+1))));op(o.t,s(t,a+.8,a+1.2))})}});
/* aria: 約34秒のアニメーション。不良率2%の仕入先Aと10%の仕入先Bのロットを100個ずつ検査に通すと、Aは78ロットがそのまま合格して不良が残り、Bは1ロットしか合格せず残りは全部調べてきれいになる。不良率を0から12%へ動かすと、検査後に残る不良率は2.8%で最大1.57%の山になる。 */
Teaser.start({day:258,bounds:[0,6,14.4,23.6,30,34],gate:5.6,
captions:[
'不良率2%の<span class="A">仕入先A</span>と、10%の<span class="B" style="white-space:nowrap">仕入先B</span>。同じ検査を通した後、<span class="D">不良</span>が多く残るのは？',
'<span class="A">A</span>はほとんど合格し、中の<span class="D">不良</span>も通る。<span class="B">B</span>はほとんど不合格で、全部調べて直される。',
'<span class="D">残る不良</span>は、不良率×合格率×0.92（未検査の割合）。悪いロットほど合格しにくく、途中に<b>山</b>ができる。',
'データの入力元も同じ。直した後の誤り率だけを見ると、<b>いちばん悪いウ</b>がイより良く見える。',
'検査後にいちばん<span class="D">不良</span>が残るのは、良いロットでも悪いロットでもなく、<b>中途半端に悪いロット</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,r=H.rng(12);
// 80個を抜き取り、不良2個以下で合格する確率（二項分布）と、検査後の不良率（ロット1000個）
S.L=function(p){var q=1-p;return Math.pow(q,80)+80*p*Math.pow(q,79)+3160*p*p*Math.pow(q,78)};S.Q=function(p){return p*S.L(p)*.92};
var shuf=function(n){for(var a=[],i=0;i<n;i++)a.push(i);for(i=n-1;i>0;i--){var j=Math.floor(r()*(i+1)),k=a[i];a[i]=a[j];a[j]=k}return a};
var dot=function(x,y,R){return 'M'+(x-R)+','+y+'a'+R+','+R+' 0 1 0 '+2*R+',0a'+R+','+R+' 0 1 0 '+(-2*R)+',0'};
// 場面1：1000個のロット（1粒＝5個）
var q=S.q=el('g',{},svg);S.K=[[0,4,'A','不良率 2%'],[180,20,'B','不良率 10%']].map(function(a){var g=el('g',{},q),o=shuf(200),bad='',ok='';
o.forEach(function(c,k){var d=dot(20+a[0]+7.4*(c%20),62+7.4*Math.floor(c/20),2.7);if(k<a[1])bad+=d;else ok+=d});
tx(g,16+a[0],28,'仕入先'+a[2],a[2]+' b','start');tx(g,16+a[0],47,a[3],'','start');
el('path',{d:ok,style:'fill:var(--sub)','fill-opacity':.35},g);el('path',{d:bad,'class':'fd'},g);return g});
S.k1=tx(q,180,158,'1ロット1000個（1粒＝5個、橙＝不良）','s');
S.r=el('g',{},q);tx(S.r,16,192,'80個を抜き取って検査','b','start');
tx(S.r,16,216,'不良2個以下 → 合格、そのまま受け入れ','','start');tx(S.r,16,238,'不良3個以上 → 残りも全部調べる','','start');
tx(S.r,16,262,'見つけた不良は良品に取り替える','s','start');
// 場面2：100ロットずつの行き先（78と1は合格する確率の理論値から）
var g=S.g=el('g',{},svg);
S.G=[[14,.02,'A','a'],[196,.1,'B','b']].map(function(a){var o={x:a[0],o:shuf(100),k:Math.round(100*S.L(a[1]))},pos=shuf(100).slice(0,o.k);
o.pass=function(n){return pos.indexOf(n)>=0};
tx(g,a[0],28,'仕入先'+a[2],a[2]+' b','start');o.c=tx(g,a[0]+150,28,'','','end');
o.f=[0,1,2].map(function(i){return el('path',i?i===2?{'class':'fd','fill-opacity':a[1]>.05?1:.55}:{style:'fill:var(--line)'}:{style:'stroke:var(--sub)',fill:'none','stroke-opacity':.5},g)});
o.e=el('g',{},g);tx(o.e,a[0]+75,218,'検査後の不良率','');tx(o.e,a[0]+75,243,(100*S.Q(a[1])).toFixed(2)+'%','D h');return o});
S.lg=tx(g,180,268,'1マス＝1ロット（平均的な100ロット）','s');
S.l2=el('g',{},g);el('rect',{x:14,y:279,width:11,height:11,'class':'fd','fill-opacity':.55},S.l2);tx(S.l2,30,289,'合格（色が強いほど不良が残る）','s','start');
el('rect',{x:226,y:279,width:11,height:11,style:'fill:var(--line)'},S.l2);tx(S.l2,242,289,'全部調べて不良0','s','start');
// 場面3：不良率を動かす
var X=S.X=function(p){return 40+2200*p},h=S.h=el('g',{},svg),Y1=S.Y1=function(l){return 116-76*l},Y2=S.Y2=function(a){return 256-86*a/.0157};
S.ln=el('line',{y1:36,y2:256,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},h);
tx(h,350,46,'合格率','b','end');S.lv=tx(h,350,72,'','h','end');tx(h,350,158,'残る不良率','D b','end');S.qv=tx(h,350,184,'','D h','end');
[116,256].forEach(function(y){el('line',{x1:X(0),x2:X(.124),y1:y,y2:y,'class':'li','stroke-width':1.5},h)});
S.c1=el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':3},h);S.a2=el('path',{'class':'fd','fill-opacity':.2},h);S.c2=el('path',{fill:'none','class':'ld','stroke-width':3.5},h);
S.d1=el('circle',{r:6,style:'fill:var(--ink)'},h);S.d2=el('circle',{r:7,'class':'fd'},h);
[0,5,10].forEach(function(v){tx(h,X(v/100),273,v+'%','s')});tx(h,180,291,'もとの不良率','s');
S.pv=tx(h,0,28,'','b');
S.mk=[[.02,'A','a'],[.0281,'','d'],[.1,'B','b']].map(function(a){var k=el('g',{},h),x=X(a[0]),y=Y2(S.Q(a[0]));if(a[1]){el('circle',{cx:x,cy:y,r:6.5,'class':'f'+a[2]},k);tx(k,x+(a[1]==='A'?-14:13),y-(a[1]==='A'?4:9),a[1],a[1]+' b')}
else{el('path',{d:'M'+x+','+(y-4)+'v-14',"class":'ld','stroke-width':1.5},k);tx(k,x+2,y-24,'最大 1.57%','D b')}return k});
// 場面4：入力元の評価（500件中50件を抜き取り、誤り2件以上で全件見直し。n=50, c=1 のポアソン近似）
var w=S.w=el('g',{},svg);S.t1=tx(w,14,30,'','b','start');S.t2=tx(w,14,50,'','s','start');
S.W=[['ア',.005],['イ',.03],['ウ',.08]].map(function(a,i){var m=50*a[1],y=70+58*i,o={p:100*a[1],q:100*a[1]*(1+m)*Math.exp(-m)*.9};
tx(w,14,y+23,a[0],'h','start');o.r=el('rect',{x:44,y:y,height:32,rx:3,'class':'fd'},w);o.v=tx(w,0,y+23,'','h','start');return o});
S.nt=tx(w,180,262,'入力元の良し悪しは、直す前の誤り率で比べる','b');tx(w,180,287,'500件中50件を抜き取り、2件以上の誤りで全件見直し','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,i,e=t>29.9;
op(S.q,1-s(t,5.9,6.3));op(S.K[0],s(t,.1,.7));op(S.K[1],s(t,.8,1.4));op(S.k1,s(t,1.4,1.9));op(S.r,s(t,2.6,3.2));
// 場面2：1ロットずつ結果が決まる
op(S.g,H.io(t,6.2,6.8,14.1,14.5));
if(t>5.9&&t<14.6){var n=Math.round(100*s(t,7,11.4));S.G.forEach(function(g,k){var d=['','',''],c=0;
for(i=0;i<100;i++){var v=g.o[i],a=i>=n?0:g.pass(v)?2:1;if(a===2)c++;d[a]+='M'+(g.x+15*(v%10)+.5)+','+(40.5+15*Math.floor(v/10))+'h13v13h-13z'}
g.f.forEach(function(f,j){f.setAttribute('d',d[j]||'M0,0')});g.c.textContent='合格 '+c;op(g.e,s(t,11.7+.6*k,12.3+.6*k))});op(S.lg,s(t,6.6,7.1));op(S.l2,s(t,6.9,7.4))}
// 場面3・5
op(S.h,H.io(t,14.6,15.2,23.3,23.7)+s(t,30.1,30.7));
if(t>14.3&&t<23.9||e){var p=e?.12:.0281*s(t,15.6,18)+.0719*s(t,19,21.6),L=S.L(p),Q=S.Q(p),x=X(p).toFixed(1),x2=Math.max(X(p),41);
S.c1.setAttribute('d',H.curve(function(u){return S.Y1(S.L((u-40)/2200))},40,x2,70));
var d=H.curve(function(u){return S.Y2(S.Q((u-40)/2200))},40,x2,70);S.c2.setAttribute('d',d);S.a2.setAttribute('d',d+'L'+x+',256L40,256z');
S.ln.setAttribute('x1',x);S.ln.setAttribute('x2',x);S.d1.setAttribute('cx',x);S.d1.setAttribute('cy',S.Y1(L).toFixed(1));S.d2.setAttribute('cx',x);S.d2.setAttribute('cy',S.Y2(Q).toFixed(1));
S.lv.textContent=(L<.1?(100*L).toFixed(1):Math.round(100*L))+'%';S.qv.textContent=(100*Q).toFixed(2)+'%';S.pv.textContent='もとの不良率 '+(100*p).toFixed(1)+'%';S.pv.setAttribute('x',Math.max(74,Math.min(X(p),270)).toFixed(1));
[S.ln,S.d1,S.d2,S.pv,S.lv,S.qv].forEach(function(o){op(o,e?0:1)});
[[17.1,17.5],[18.1,18.6],[21.4,21.8]].forEach(function(a,k){op(S.mk[k],s(t,a[0],a[1]))})}
// 場面4：直した後 → 直す前
op(S.w,H.io(t,23.8,24.4,29.7,30.1));
if(t>23.5&&t<30.2){var z=s(t,26.3,27.7);S.W.forEach(function(o){var v=o.q+(o.p-o.q)*z,W=30*v*s(t,24.2,25);op(o.v,Math.max(0,1-5*Math.min(z,1-z)));o.r.setAttribute('width',W.toFixed(1));o.v.setAttribute('x',(52+W).toFixed(1));o.v.textContent=z<.5?o.q.toFixed(2)+'%':o.p.toFixed(1)+'%'});
S.t1.textContent=z<.5?'直した後の誤り率':'最初の抜き取りで見つかった誤り率';op(S.t1,Math.max(0,1-5*Math.min(z,1-z)));op(S.nt,s(t,27.8,28.3))}}});
/* aria: 約34秒のアニメーション。不良率1%と5%のロットを、測った値の平均で見分ける。個数を1から19へ増やすと2つの山が細くなって合格線の両側に分かれ、134個を数える検査と同じ守りになる。測った20個がすべて規格内でも、正規分布とみなせば約6.7%は規格外と推定できる。ただし山が右に歪むと、悪いロットの合格確率は10%から40%に上がる。 */
Teaser.start({day:259,bounds:[0,5.6,14.6,22,29.6,34],gate:5.2,
captions:[
'不良率<span class="A">1%</span>と<span class="B">5%</span>のロットを見分けたい。良・不良を数えると134個。<span class="D">寸法を測る</span>なら何個？',
'<span class="D">測った平均</span>が合格線の左なら合格。個数を増やすと山が細くなり、<b>19個</b>で同じ守りになる。',
'20個とも規格内。それでも、<b>正規分布とみなせば</b>、<span class="D">ロットの約6.7%は規格の外</span>と推定できる。',
'ただし、<b>裾まで正規分布</b>でないと狂う。山が右に歪むと、<span class="B">5%のロット</span>の40%が合格することも。',
'「良・不良」に丸めず<span class="D">規格までの余裕</span>を使えば、<b>正規分布なら</b>少ない個数で足りる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
S.F=function(z){var x=Math.abs(z)/Math.SQRT2,k=1/(1+.3275911*x),e=(((((1.061405429*k-1.453152027)*k)+1.421413741)*k-.284496736)*k+.254829592)*k*Math.exp(-x*x);return z<0?e/2:1-e/2};
var dot=function(x,y,R){return 'M'+(x-R)+','+y+'a'+R+','+R+' 0 1 0 '+2*R+',0a'+R+','+R+' 0 1 0 '+(-2*R)+',0'};
// 場面1：134個の粒
var q=S.q=el('g',{},svg);tx(q,14,32,'良・不良を数える','b','start');S.n1=tx(q,346,34,'','h','end');
S.dt=[];for(i=0;i<134;i++)S.dt.push(dot(18+14*(i%24),54+14*Math.floor(i/24),5));
S.p1=el('path',{style:'fill:var(--sub)','fill-opacity':.55},q);
S.q2=el('g',{},q);tx(S.q2,14,180,'寸法を測る','D b','start');tx(S.q2,346,182,'？個','D h','end');
S.q3=el('g',{},q);tx(S.q3,180,222,'減っても、半分の67個くらい？','b');
tx(S.q3,180,258,'守りは同じ：1%のロットは95%以上合格、','s');tx(S.q3,180,277,'5%のロットは90%以上不合格','s');
// 場面2：平均の分布。横軸は規格からの距離（σ単位）
var X=S.X=function(z){return 300+80*z},g=S.g=el('g',{},svg),B=S.B=236;S.m=[-2.3263,-1.6449];S.k=-1.943;
tx(g,14,30,'測る個数','','start');S.n2=tx(g,14,58,'','D h','start');
S.e1=tx(g,346,30,'','A b','end');S.e2=tx(g,346,52,'','B b','end');tx(g,346,71,'（134個を数えると 4.6% と 9.3%）','s','end');
S.ar=['a','b'].map(function(c){return el('path',{'class':'f'+c,'fill-opacity':.5},g)});
S.cv=['a','b'].map(function(c){return el('path',{'class':'l'+c,fill:'none','stroke-width':3},g)});
el('line',{x1:10,x2:350,y1:B,y2:B,'class':'li','stroke-width':1.5},g);
el('line',{x1:X(S.k),x2:X(S.k),y1:92,y2:B+8,'class':'ld','stroke-width':2.5},g);tx(g,X(S.k),B+24,'合格線','D b');
tx(g,X(S.k)-34,B+24,'← 合格','','end');tx(g,X(S.k)+34,B+24,'不合格 →','','start');
el('line',{x1:X(0),x2:X(0),y1:150,y2:B,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);tx(g,X(0),142,'上限規格','s');
S.gl=el('g',{},g);tx(S.gl,X(S.m[0])-14,112,'1%のロット','A b','end');tx(S.gl,X(S.m[1])+14,112,'5%のロット','B b','start');
tx(g,180,287,'測った平均（σ が分かっている場合）','s');
// 場面3：軸受20個（本文の演習2の測定値）
var V=[21,25,27,15,17,21,22,27,24,29,21,24,27,22,28,26,28,20,29,27],Z=S.Z=function(v){return 24+(v-12)*11.4},h=S.h=el('g',{},svg),C=S.C=226,ct={};
S.D=V.map(function(v){ct[v]=(ct[v]||0)+1;return{c:el('circle',{cx:Z(v),cy:C-6-11.2*(ct[v]-1),r:5.2,style:'fill:var(--sub)'},h)}});
S.pdf=function(x){var u=((x-24)/11.4+12-24)/4;return C-112*Math.exp(-u*u/2)};
S.ta=el('path',{'class':'fd','fill-opacity':.45},h);S.hc=el('path',{fill:'none','class':'ld','stroke-width':3.5},h);
el('line',{x1:10,x2:350,y1:C,y2:C,'class':'li','stroke-width':1.5},h);[15,20,25,30].forEach(function(v){tx(h,Z(v),C+18,v,'s')});
el('line',{x1:Z(30),x2:Z(30),y1:110,y2:C,style:'stroke:var(--ink)','stroke-width':2.5},h);tx(h,Z(30)+6,122,'上限規格 30','b','start');
tx(h,180,C+38,'測った振れ（μm）','s');
S.h1=el('g',{},h);tx(S.h1,14,32,'数える検査で見えるもの','','start');tx(S.h1,14,60,'不良 0個','h','start');
S.h2=el('g',{},h);tx(S.h2,14,96,'推定した山（高さは約5倍に拡大）','s','start');tx(S.h2,346,32,'測った値からの推定','D','end');tx(S.h2,346,60,'規格外 約6.7%','D h','end');
tx(S.h2,180,290,'平均24、標準偏差4 → 30 までの余裕は標準偏差1.5個分','s');
// 場面4：裾は5%のまま、山だけを右に歪ませる（歪度0→1のガンマ分布、σ既知の19個の検査）
S.T=[[1.6449,.0969],[1.6728,.1191],[1.6997,.1442],[1.7256,.1719],[1.7505,.2019],[1.7743,.2337],[1.797,.2667],[1.8186,.3004],[1.8392,.3342],[1.8586,.3676],[1.8768,.4]];
var w=S.w=el('g',{},svg);S.W=function(z){return 244+56*z};S.E=236;
tx(w,14,30,'5%のロットが合格する確率','B b','start');S.wv=tx(w,346,34,'','B h','end');S.ws=tx(w,14,52,'','s','start');
S.wa=el('path',{'class':'fb','fill-opacity':.5},w);S.wc=el('path',{'class':'lb',fill:'none','stroke-width':3.5},w);
el('line',{x1:10,x2:350,y1:S.E,y2:S.E,'class':'li','stroke-width':1.5},w);
el('line',{x1:S.W(0),x2:S.W(0),y1:150,y2:S.E,style:'stroke:var(--ink)','stroke-width':2.5},w);tx(w,S.W(0),142,'上限規格','b','start');tx(w,S.W(0)+10,206,'外は5%','B b','start');
el('line',{x1:S.W(S.k),x2:S.W(S.k),y1:78,y2:S.E+8,'class':'ld','stroke-width':2.5},w);tx(w,S.W(S.k)-6,S.E+24,'合格線','D b','end');
S.wm=el('path',{'class':'fb'},w);S.wt=tx(w,0,S.E+30,'平均','B b','start');
tx(w,180,287,'平均が合格線に近づき、19個の検査をすり抜けやすい','s');
// 場面5：個数の比較
var f=S.f=el('g',{},svg);S.R=[['良・不良を数える',134,'134個',''],['寸法を測る（σ が不明）',54,'約54個','D '],['寸法を測る（σ が既知）',19,'19個','D '],['さらに1個ずつ、決まれば止める',12,'平均11〜13個','D ']].map(function(a,i){var y=36+66*i,g=el('g',{},f),o={g:g,n:a[1]};
tx(g,14,y,a[0],a[3]+'b','start');o.r=el('rect',{x:14,y:y+9,height:22,rx:2},g);if(i)o.r.setAttribute('class','fd');else o.r.setAttribute('style','fill:var(--sub);fill-opacity:.6');
o.v=tx(g,22+1.9*a[1],y+27,a[2],a[3]+'h','start');return o});
tx(f,180,291,'どれもほぼ同じ守り（最後は不良率1%と5%のときの平均）','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,F=S.F,i,z,d;
op(S.q,1-s(t,5.5,5.9));
if(t<6){var c=Math.round(134*s(t,.3,2.2));S.p1.setAttribute('d',S.dt.slice(0,c).join('')||'M0,0');S.n1.textContent=c+'個';op(S.q2,s(t,2.4,2.9));op(S.q3,s(t,3.3,3.9))}
// 場面2：個数 1→19
op(S.g,H.io(t,5.8,6.4,14.3,14.7));
if(t>5.7&&t<14.8){var X=S.X,B=S.B,k=S.k,n=1+18*Math.pow(s(t,7.4,12.4),1.5),r=Math.sqrt(n),N=Math.round(n),R=Math.sqrt(N),xk=X(k);
[0,1].forEach(function(j){var m=S.m[j],y=function(x){var u=((x-300)/80-m)*r;return B-31*r*Math.exp(-u*u/2)},w=4*80/r,a=Math.max(10,X(m)-w),b=Math.min(350,X(m)+w);
S.cv[j].setAttribute('d',H.curve(y,a,b,44));var p=j?Math.min(a,xk):xk,q=j?xk:Math.max(b,xk);S.ar[j].setAttribute('d',H.curve(y,p,q,24)+'V'+B+'H'+p.toFixed(1)+'z')});
S.n2.textContent=N+'個';S.e1.textContent='1%のロットを落とす確率 '+(100*F(R*(S.m[0]-k))).toFixed(N<8?0:1)+'%';
S.e2.textContent='5%のロットを通す確率 '+(100*F(R*(k-S.m[1]))).toFixed(N<8?0:1)+'%';op(S.gl,s(t,12.2,12.7))}
// 場面3
op(S.h,H.io(t,14.8,15.4,21.7,22.1));
if(t>14.5&&t<22.2){S.D.forEach(function(o,i){op(o.c,s(t,15.2+.06*i,15.5+.06*i))});op(S.h1,s(t,16.6,17.1));z=s(t,17.8,19.6);var x1=24+320*Math.max(.01,z);op(S.hc,z>.02?1:0);
S.hc.setAttribute('d',H.curve(S.pdf,24,x1,70));var a=S.Z(30);S.ta.setAttribute('d',x1>a+1?H.curve(S.pdf,a,x1,24)+'V'+S.C+'H'+a+'z':'M0,0');op(S.h2,s(t,19.4,20))}
// 場面4：歪度 0→1
op(S.w,H.io(t,22.2,22.8,29.3,29.7));
if(t>21.9&&t<29.8){z=s(t,24.2,27.4);var u=Math.min(9.9999,10*z),j=Math.floor(u),v=u-j,m=S.T[j][0]+(S.T[j+1][0]-S.T[j][0])*v,P=S.T[j][1]+(S.T[j+1][1]-S.T[j][1])*v,W=S.W,E=S.E;
// 標準化したガンマ分布の密度（正規分布に近い形から形状4まで）。定数はスターリングの式
var g=Math.max(z,.02),A=4/(g*g),sa=Math.sqrt(A),lc=(A-.5)*Math.log(A)-A+.918938533+1/(12*A)-1/(360*A*A*A),de=function(x){var e=(x-244)/56+m,G=A+sa*e;return G<=0?E:E-330*Math.exp((A-1)*Math.log(G)-G-lc)*sa};
S.wc.setAttribute('d',H.curve(de,12,348,72));S.wa.setAttribute('d',H.curve(de,W(0),348,24)+'V'+E+'H'+W(0)+'z');
S.wv.textContent=Math.round(100*P)+'%';S.ws.textContent=z<.02?'正規分布のとき':z>.98?'右に歪んだ分布（形状4のガンマ分布）のとき':'右に歪ませていくと';
var x=W(-m);S.wm.setAttribute('d','M'+x.toFixed(1)+','+(E+2)+'l6,11h-12z');S.wt.setAttribute('x',(x+9).toFixed(1))}
// 場面5
op(S.f,s(t,29.8,30.3));S.R.forEach(function(o,i){z=s(t,29.9+.5*i,30.6+.5*i);o.r.setAttribute('width',(1.9*o.n*z).toFixed(1));op(o.g,s(t,29.9+.5*i,30.2+.5*i));op(o.v,s(z,.7,1))})}});
/* aria: 約34秒のアニメーション。1000台のうち弱い2割は月0.5、強い8割は月0.02で壊れ、どちらの故障率も一生変わらない。時間が進むと弱い装置から先に消え、集団の故障率は0.116から0.027、0.020へ下がる。変わったのは装置ではなく、生き残りの顔ぶれ。 */
Teaser.start({day:260,bounds:[0,5.4,15.2,22.4,29.4,34],gate:5,
captions:[
'同じ型番の装置1000台。<span class="D">故障率</span>は使うほど下がっていく。この装置は、使い込むほど<b>丈夫になる</b>？',
'中身は2種類で、<b>どちらの故障率も一生同じ</b>。<span class="B">弱い装置</span>から先に消え、<span class="D">集団の故障率</span>が下がる。',
'<span class="D">集団の故障率</span>は、<b>生き残りの割合</b>を重みにした平均。<span class="B">弱い装置</span>の割合が減れば、<span class="A">強い装置</span>の値に近づく。',
'半年いる会員は定着した人？　割引で残しただけなら、<span class="B">解約しやすい人</span>も混ざったまま。',
'1台ごとの故障率が一定でも、強弱が混ざれば<span class="D">集団の故障率</span>は下がる。変わるのは<b>生き残りの顔ぶれ</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,ln=function(p,x1,y1,x2,y2,c,w,d){var a={x1:x1,y1:y1,x2:x2,y2:y2,'class':c,'stroke-width':w};if(d)a['stroke-dasharray']=d;return el('line',a,p)},i;
var W=S.W=function(t){return .2*Math.exp(-.5*t)},G=S.G=function(t){return .8*Math.exp(-.02*t)},h=S.h=function(t){return(.5*W(t)+.02*G(t))/(W(t)+G(t))};
// 場面1
var q=S.q=el('g',{},svg);tx(q,180,34,'1台・1か月あたりの故障率','b');ln(q,40,230,320,230,'li',1.5);
S.b=[[0,'出荷直後'],[6,'半年後'],[12,'1年後']].map(function(r,k){var x=86+k*94,v=h(r[0]);tx(q,x,252,r[1],'b');
return{v:v,r:el('rect',{x:x-24,width:48,'class':'fd','fill-opacity':.6},q),t:tx(q,x,0,v.toFixed(3),'D h')}});
S.qm=tx(q,180,286,'1台ずつが丈夫になった？　それとも…','b');
// 場面2：1つ＝10台
var g=S.g=el('g',{},svg),u=H.rng(5),P=[],j,s;for(i=0;i<100;i++)P.push(i);for(i=99;i>0;i--){j=Math.floor(u()*(i+1));s=P[i];P[i]=P[j];P[j]=s}
S.dv=P.map(function(c,k){var w=k<20,x=12+c%10*19,y=26+Math.floor(c/10)*22;
el('rect',{x:x+.75,y:y+.75,width:12.5,height:15.5,rx:3,fill:'none','class':'li','stroke-width':1,'stroke-opacity':.35},g);
// k 番目に壊れる時刻＝残りの期待数が四捨五入で1つ減る時刻
return{e:el('rect',{x:x,y:y,width:14,height:17,rx:3,'class':w?'fb':'fa'},g),d:w?-Math.log((20-k-.5)/20)/.5:-Math.log((80-(k-20)-.5)/80)/.02}});
S.mo=tx(g,220,42,'','b','start');tx(g,220,78,'集団の故障率','D b','start');S.hz=tx(g,220,104,'','D h','start');
tx(g,220,150,'弱い2割','B b','start');tx(g,220,170,'月0.5のまま','B','start');tx(g,220,206,'強い8割','A b','start');tx(g,220,226,'月0.02のまま','A','start');
S.nm=tx(g,12,272,'','b','start');tx(g,12,292,'1つ＝10台','s','start');
// 場面3・4：故障率の曲線
var c=S.c=el('g',{},svg),X=S.X=function(t){return 46+t*24},Y=S.Y=function(v){return 246-v*1150},F=S.F=function(a,b,f){return H.curve(function(x){return Y(f((x-46)/24))},X(a),X(b),70)};
ln(c,X(0),246,X(12.4),246,'li',1.5);ln(c,X(0),96,X(0),246,'li',1.5);
[[0,'0'],[6,'6か月'],[12,'12か月']].forEach(function(r){tx(c,X(r[0]),264,r[1],'s')});[.05,.1].forEach(function(v){ln(c,X(0)-4,Y(v),X(0),Y(v),'li',1.5);tx(c,X(0)-7,Y(v)+4,String(v),'s','end')});
var k3=S.k3=el('g',{},c);tx(k3,14,22,'生き残りに占める弱い装置','b','start');S.sh=tx(k3,346,24,'','B h','end');
el('rect',{x:14,y:34,width:332,height:20,'class':'fa','fill-opacity':.75},k3);S.sw=el('rect',{x:14,y:34,height:20,'class':'fb'},k3);
ln(k3,X(0),Y(.02),X(12),Y(.02),'la',2,'5 4');tx(k3,X(0)+8,Y(.02)+17,'強い装置 0.02','A b','start');tx(k3,X(0)+8,84,'↑ 弱い装置 0.5（枠の上）','B b','start');
S.cv=el('path',{fill:'none','class':'ld','stroke-width':3.5},k3);S.dt=el('circle',{r:7,'class':'fd'},k3);S.dl=tx(k3,0,0,'','D h','start');S.eq=tx(k3,180,290,'','b');
var k4=S.k4=el('g',{},c);tx(k4,X(0)-32,24,'その月の解約率','b','start');tx(k4,X(0)-32,44,'2割が月0.5、8割が月0.02の会員。この性格は変わらない例','s','start');
el('rect',{x:X(0),y:96,width:144,height:150,fill:'var(--mk)','fill-opacity':.55},k4);tx(k4,X(3),88,'割引で全員残る','b');
el('path',{d:F(0,12,h),fill:'none','class':'li','stroke-width':2,'stroke-dasharray':'5 4'},k4);tx(k4,X(2.1),Y(h(2.1))-8,'割引なし','','start');
S.c4=el('path',{fill:'none','class':'ld','stroke-width':3.5},k4);S.d4=el('circle',{r:7,'class':'fd'},k4);S.t4=tx(k4,X(6)+14,Y(.116)+4,'0.116 から','D b','start');S.u4=tx(k4,X(7.6),Y(h(1.6))-8,'割引の終了後','D b','start');
S.b4=tx(k4,180,290,'割引なしで半年残った人なら、0.027','b');
// 場面5
var z=S.z=el('g',{},svg),ZX=function(t){return 52+t*21.5},ZY=function(v){return 250-v*168},T=function(t){return W(t)+G(t)},A=function(f,x0,x1){return H.curve(function(x){return ZY(f((x-52)/21.5))},x0,x1,60)};
el('path',{d:A(T,ZX(0),ZX(12))+'L'+ZX(12)+',250L'+ZX(0)+',250z','class':'fb','fill-opacity':.85},z);el('path',{d:A(G,ZX(0),ZX(12))+'L'+ZX(12)+',250L'+ZX(0)+',250z','class':'fa'},z);
el('path',{d:A(G,ZX(0),ZX(12))+'L'+ZX(12)+',250L'+ZX(0)+',250z',style:'fill:var(--bg)','fill-opacity':.7},z);
S.cv5=el('rect',{y:66,height:186,style:'fill:var(--bg)'},z);ln(z,ZX(0),250,ZX(12),250,'li',1.5);
tx(z,ZX(6),206,'強い装置','A b');S.wl=tx(z,ZX(2.2),100,'弱い装置が先に消える','B b','start');
tx(z,180,18,'集団の故障率','D b');S.n5=[[0,'出荷直後',.116],[6,'半年後'],[12,'1年後']].map(function(r){tx(z,ZX(r[0]),270,r[1],'b');return tx(z,ZX(r[0]),46,h(r[0]).toFixed(3),'D h')});tx(z,180,292,'面積の高さ＝残っている台数','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,A=function(e,o){for(var k in o)e.setAttribute(k,typeof o[k]=='number'?o[k].toFixed(1):o[k])},m,x;
op(S.q,1-s(t,5.4,5.9));S.b.forEach(function(b,k){var v=1250*b.v*s(t,.4+k*.8,1.2+k*.8);A(b.r,{y:230-v,height:v});A(b.t,{y:220-v});op(b.t,s(t,.8+k*.8,1.2+k*.8))});op(S.qm,s(t,3.4,4));
// 場面2
op(S.g,H.io(t,5.8,6.3,14.8,15.2));
if(t>5.7&&t<15.3){m=6*s(t,8,11)+6*s(t,11.6,13.6);S.dv.forEach(function(d){op(d.e,1-Math.max(0,Math.min(1,(m-d.d)/.25)))});
m=Math.round(m);S.mo.textContent=m<1?'出荷直後':m+'か月後';S.hz.textContent=S.h(m).toFixed(3);S.nm.textContent='残り '+Math.round(1000*(S.W(m)+S.G(m)))+'台'}
// 場面3
op(S.c,H.io(t,15.4,15.9,29,29.4));op(S.k3,1-s(t,22,22.4));op(S.k4,s(t,22.5,23));
m=6*s(t,16.4,18.4)+6*s(t,19.2,20.9);x=S.W(m)/(S.W(m)+S.G(m));A(S.sw,{width:332*x});S.sh.textContent=(100*x).toFixed(1)+'%';S.cv.setAttribute('d',S.F(0,Math.max(.01,m),S.h));A(S.dt,{cx:S.X(m),cy:S.Y(S.h(m))});
A(S.dl,{x:Math.min(S.X(m)+12,280),y:S.Y(S.h(m))-12});S.dl.textContent=S.h(m).toFixed(3);S.eq.textContent='0.5×'+(100*x).toFixed(1)+'% ＋ 0.02×'+(100-100*x).toFixed(1)+'% ＝ '+S.h(m).toFixed(3);
// 場面4
m=6*s(t,23.8,25.2)+6*s(t,25.6,27.4);var j=m<6?0:S.h(m-6),up=s(t,25.2,25.6),Y0=S.Y(0),a='M'+S.X(0)+','+Y0+'L'+S.X(Math.min(6,m)).toFixed(1)+','+Y0,yy=m<6?Y0:S.Y(.116*(m>6?1:up));
if(m>=6)a+='L'+S.X(6)+','+yy.toFixed(1);if(m>6.01)a+=H.curve(function(p){return S.Y(S.h((p-46)/24-6))},S.X(6),S.X(m),50).replace('M','L');
S.c4.setAttribute('d',a);A(S.d4,{cx:S.X(m),cy:m>6?S.Y(j):yy});op(S.t4,s(t,25.5,25.9));op(S.u4,s(t,27,27.5));op(S.b4,s(t,27.3,27.8));
// 場面5
op(S.z,s(t,29.6,30.1));x=258*s(t,30,32.2);A(S.cv5,{x:52+x,width:Math.max(0,262-x)});S.n5.forEach(function(e,k){op(e,s(t,[30,31,32][k],[30.4,31.4,32.4][k]))});op(S.wl,s(t,31.2,31.7))}});
/* aria: 約34秒のアニメーション。装置を1台から2台、3台、10台と並べると、別々の故障で全滅する組はほとんど消えるが、停電のように全台を同時に止める原因による全滅は1000組のうち10組のまま残る。3台の全滅は0.1%ではなく1.07%で、台数を増やしても1%より下がらない。 */
Teaser.start({day:261,bounds:[0,5.4,15,22.6,29.4,34],gate:5,
captions:[
'1年で10%が故障する装置を3台並べ、1台でも動けばよい構成にした。<span class="D">全滅の確率</span>は、0.1³ ＝ 0.1% でよい？',
'<span class="A">別々の故障</span>での全滅は、並べるほど消える。<span class="D">全台を同時に止める原因</span>（<span style="white-space:nowrap">年1%とした例</span>）の10組は残る。',
'<span class="A">1台や2台の故障</span>なら、ほかの道が残る。<span class="D">共通の原因</span>は、手前にある<span style="white-space:nowrap">1か所</span>。止まれば全部止まる。',
'拠点を分けても、同じ設定を<b>同時に</b>配れば<span class="D">共通原因</span>になる。<b>時期をずらせば</b>、1つ目で気づく機会がある。',
'<span class="A">独立の計算</span>はどこまでも下がる。<span class="D">共通原因</span>が年1%あれば、全滅の確率は<b>1%より下がらない</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,ln=function(p,x1,y1,x2,y2,c,w,d){var a={x1:x1,y1:y1,x2:x2,y2:y2,'class':c,'stroke-width':w};if(d)a['stroke-dasharray']=d;return el('line',a,p)},i,j;
// 1台の故障10%のうち、全台を同時に止める原因が1%。残りの独立な故障は 1−0.9/0.99
var C=.01,U=1-.9/.99;S.f=function(n){return C+(1-C)*Math.pow(U,n)};
function box(p,x,y,w,h,c){var g=el('g',{},p);el('rect',{x:x,y:y,width:w,height:h,rx:7,'class':'l'+c+' f'+c,'fill-opacity':.2,'stroke-width':2.5},g);return g}
function cross(p,x,y,r,c){return el('path',{d:'M'+(x-r)+','+(y-r)+'L'+(x+r)+','+(y+r)+'M'+(x+r)+','+(y-r)+'L'+(x-r)+','+(y+r),'class':'l'+c,'stroke-width':6,'stroke-linecap':'round',fill:'none'},p)}
// 場面1
var q=S.q=el('g',{},svg);S.m1=[70,180,290].map(function(x,k){var g=box(q,x-38,44,76,64,'a');tx(g,x,72,'装置'+(k+1),'A b');tx(g,x,94,'10%','A b');return g});
[125,235].forEach(function(x){tx(q,x,83,'×','b')});S.eq=tx(q,180,142,'0.1 × 0.1 × 0.1 ＝ 0.1%','b');
S.op=[['0.1% で正しい？',62],['もっと大きい？',184],['もっと小さい？',300]].map(function(r){return tx(q,r[1],204,r[0],'D b')});S.qn=tx(q,180,256,'3台とも同じ電源、同じ設定で動いている','s');
// 場面2：1000組（40列×25行）
var g=S.g=el('g',{},svg),P=[],u=H.rng(11),s,N=[100,18,11,10],c=function(k){return'M'+(20+k%40*8)+','+(82+Math.floor(k/40)*7.4).toFixed(1)+'h6v5.6h-6z'},d='';
for(i=0;i<1000;i++){P.push(i);d+=c(i)}for(i=999;i>0;i--){j=Math.floor(u()*(i+1));s=P[i];P[i]=P[j];P[j]=s}
el('path',{d:d,style:'fill:var(--line)'},g);
function set(a,b,cl){var d='';for(var i=a;i<b;i++){var k=P[i],x=20+k%40*8,y=82+Math.floor(k/40)*7.4;d+=cl=='fd'?'M'+(x-1.5)+','+(y-1.5).toFixed(1)+'h9v8.6h-9z':c(k)}return el('path',{d:d,'class':cl},g)}
// 青：n台でも全滅が残る組の期待数 90 → 8 → 1 → 0
S.bl=[set(18,100,'fa'),set(11,18,'fa'),set(10,11,'fa')];S.or=set(0,10,'fd');
S.nt=tx(g,16,26,'','h','start');S.fv=tx(g,346,26,'','D h','end');tx(g,280,25,'全滅','D b','end');
S.k1=tx(g,16,58,'','A b','start');tx(g,346,58,'同時に停止 10組','D b','end');tx(g,180,286,'1000組を1年動かして、全滅した組（期待値）','s');
// 場面3：つなぎ方の図
var h=S.h=el('g',{},svg),Y=[70,150,230];S.src=ln(h,14,150,40,150,'ld',5);S.pw=box(h,40,118,84,64,'d');S.pt=tx(h,82,155,'1か所','D b');tx(h,80,104,'共通の電源・設定','D b');
S.ln=Y.map(function(y){var g=el('g',{},h);el('path',{d:'M124,150H150V'+y+'H176M260,'+y+'H284V150H302',fill:'none','class':'li','stroke-width':4,'stroke-linejoin':'round'},g);return g});
S.lv=Y.map(function(y){var g=el('g',{},h);el('path',{d:'M124,150H150V'+y+'H176M260,'+y+'H284V150H302',fill:'none','class':'lb','stroke-width':5,'stroke-linejoin':'round'},g);return g});S.src.setAttribute('class','lb');
S.ut=[];S.un=Y.map(function(y,k){var g=box(h,176,y-26,84,52,'a');S.ut.push(tx(h,218,y+5,'装置'+(k+1),'A b'));return g});
S.x3=Y.map(function(y){return cross(h,218,y,18,'a')});S.xp=cross(h,82,150,24,'d');
S.ok=tx(h,332,157,'動く','B h');S.ng=tx(h,332,157,'停止','D h');S.c3=[tx(h,180,286,'装置だけの故障：2台止まっても道が残る','b'),tx(h,180,286,'共通原因：3台とも無事でも止まる','D b')];
// 場面4：設定の配り方
var e=S.e=el('g',{},svg);S.X=function(v){return 84+v*256};
S.rows=[[40,'同じ設定を同時に配る','3拠点とも停止',[.35,.35,.35]],[178,'時期をずらして配る','止まるのは1拠点',[.35,2,2]]].map(function(r,k){tx(e,14,r[0]-14,r[1],'b','start');var end=tx(e,346,r[0]-14,r[2],k?'B b':'D b','end');
return{end:end,b:[0,1,2].map(function(i){var y=r[0]+i*28;tx(e,14,y+14,'拠点'+(i+1),'','start');return{a:r[3][i],g:el('rect',{x:84,y:y,height:18,'class':'fb','fill-opacity':.65},e),r:el('rect',{y:y,height:18,'class':'fd'},e)}})}});
S.mk=[ln(e,S.X(.35),36,S.X(.35),118,'li',2,'4 3'),ln(e,S.X(.35),174,S.X(.35),256,'li',2,'4 3')];S.mt=[tx(e,S.X(.35),136,'不良な設定を配布','s'),tx(e,S.X(.35),274,'1拠点だけに配布','s')];S.wt=tx(e,354,274,'気づいて配布を中止','b','end');
[['fb',14,'稼働中'],['fd',84,'停止']].forEach(function(r){el('rect',{x:r[1],y:283,width:14,height:10,'class':r[0],'fill-opacity':r[1]<20?.65:1},e);tx(e,r[1]+19,293,r[2],'s','start')});
// 場面5：台数と全滅確率（縦は1目盛りで10分の1）
var z=S.z=el('g',{},svg),ZX=S.ZX=function(n){return 60+(n-1)*50},ZY=S.ZY=function(v){return 50+(-1-Math.log(v)/Math.LN10)*46};
ln(z,48,40,48,248,'li',1.5);ln(z,48,248,330,248,'li',1.5);[[.1,'10%'],[.01,'1%'],[.001,'0.1%'],[.0001,'0.01%']].forEach(function(r){ln(z,48,ZY(r[0]),330,ZY(r[0]),'li',1,'2 5');tx(z,44,ZY(r[0])+4,r[1],'s','end')});
[1,2,3,4,5,6].forEach(function(n){tx(z,ZX(n),265,n+'台','b')});tx(z,180,290,'並べた台数と、全滅する確率','s');
S.zl=ln(z,ZX(1),ZY(.1),ZX(1),ZY(.1),'la',2.5,'6 4');S.zf='';S.zp=el('path',{fill:'none','class':'ld','stroke-width':3.5},z);
S.zd=[1,2,3,4,5,6].map(function(n){return el('circle',{cx:ZX(n),cy:ZY(S.f(n)),r:6,'class':'fd'},z)});
S.zt=tx(z,ZX(3)+4,ZY(S.f(3))-16,'3台で 1.07%','D h','start');S.za=tx(z,ZX(3)-14,ZY(.001)+26,'独立なら 0.1%','A b','end');S.z1=el('circle',{cx:ZX(3),cy:ZY(.001),r:6,'class':'fa'},z);
return S},
render:function(S,t,H){var s=H.seg,op=H.op,A=function(e,o){for(var k in o)e.setAttribute(k,typeof o[k]=='number'?o[k].toFixed(1):o[k])},x;
op(S.q,1-s(t,5.4,5.9));S.m1.forEach(function(e,k){op(e,s(t,.2+k*.4,.7+k*.4))});op(S.eq,s(t,1.7,2.3));S.op.forEach(function(e,k){op(e,s(t,2.6+k*.4,3.1+k*.4))});op(S.qn,s(t,3.9,4.4));
// 場面2：台数を増やす
op(S.g,H.io(t,5.8,6.3,14.6,15));var T=[8,10,12],n=t<8?1:t<10?2:t<12?3:10;
S.bl.forEach(function(e,k){op(e,1-s(t,T[k],T[k]+.7))});S.nt.textContent=n>1?n+'台を並べる':'1台だけ';
S.fv.textContent=['','10%','1.8%','1.07%'][n]||'1.0%';S.k1.textContent='別々に故障 '+(['','90組','8組','約0.7組'][n]||'0組');
// 場面3
op(S.h,H.io(t,15.4,15.9,22.2,22.6));var f=[s(t,16.8,17.1),0,s(t,17.7,18)],b=1-s(t,19.2,19.6),p=s(t,20,20.3);f=f.map(function(v){return v*b});
S.x3.forEach(function(e,k){op(e,f[k])});S.lv.forEach(function(e,k){op(e,(1-f[k])*(1-p))});S.un.forEach(function(e,k){op(e,1-.6*f[k]-.6*p);op(S.ut[k],1-f[k])});op(S.pt,1-p);
op(S.xp,p);op(S.ok,1-p);op(S.ng,p);op(S.c3[0],H.io(t,18,18.5,19.2,19.6));op(S.c3[1],s(t,20.3,20.8));
// 場面4
op(S.e,H.io(t,22.8,23.3,29,29.4));var w=s(t,23.6,27.6);w=Math.max(0,Math.min(1,(t-23.6)/3.6));
S.rows.forEach(function(r,k){r.b.forEach(function(b){A(b.g,{width:Math.max(0,Math.min(w,b.a)*256)});A(b.r,{x:S.X(Math.min(b.a,1)),width:Math.max(0,w-b.a)*256})});op(r.end,s(t,26.9,27.4));op(S.mk[k],w>.35?1:0);op(S.mt[k],s(w,.35,.42))});op(S.wt,s(w,.6,.7));
// 場面5
op(S.z,s(t,29.6,30.1));x=1+5*s(t,30.3,32.3);var m=Math.min(x,5.3);A(S.zl,{x2:S.ZX(m),y2:S.ZY(Math.pow(.1,m))});
S.zp.setAttribute('d',H.curve(function(p){return S.ZY(S.f((p-60)/50+1))},60,S.ZX(x)+.01,50));S.zd.forEach(function(e,k){op(e,x>=k+1-.02?1:0)});op(S.z1,x>=3?1:0);op(S.za,s(t,31.3,31.8));op(S.zt,s(t,31.6,32.2))}});
/* aria: 約34秒のアニメーション。動く時間を200時間から400時間に延ばす改造と、直す時間を10時間から5時間に縮める予備品。後の帯を2倍に拡大すると前の帯とぴったり重なり、稼働率はどちらも97.6%。だが200時間一度も止まらないのは、100台中61台と37台で違う。 */
Teaser.start({day:262,bounds:[0,5,14,21.5,29,34],gate:4.6,
captions:[
'平均200時間動き、直すのに<span class="D">10時間</span>。<span class="A">改造で故障を半分</span>にするか、<span class="B">予備品で修理を半分</span>にするか？',
'<span class="A">動く時間を2倍</span>にするのも、<span class="B">直す時間を半分</span>にするのも、比は同じ。拡大すると<b>ぴったり重なる</b>。',
'違うのは止まり方。100台を200時間動かすと、<b>一度も止まらない</b>のは平均で<span class="A">61台</span>と<span class="B">37台</span>。',
'「稼働率99.9%」は、月に43分まで止まってよい約束。<span class="D">43分を1回</span>でも、<span class="D">1分を43回</span>でも同じ点数。',
'稼働率が見るのは、<span class="D">止まった合計</span>だけ。<b>回数</b>と<b>1回の長さ</b>は、別に決めておく。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;function rc(p,x,y,w,h,c,o){return el('rect',{x:x,y:y,width:w,height:h,'class':c,'fill-opacity':o||1},p)}
// 場面1：いまの動き（1時間＝0.76px）
var q=S.q=el('g',{},svg),K=S.K=.76;tx(q,20,32,'いまのプレス機','b','start');S.q0=[0,1].map(function(k){var x=20+K*210*k;return[rc(q,x,48,0,34,'',1),rc(q,x+K*200,48,0,34,'fd'),x]});S.q0.forEach(function(r){r[0].setAttribute('style','fill:var(--sub)');r[0].setAttribute('fill-opacity',.45)});
tx(q,20+K*80,102,'動く 200時間','s');tx(q,20+K*205,102,'直す 10時間','D b');
S.qc=[['fa','A','改造','故障を半分に',136],['fb','B','予備品','修理を半分に',182]].map(function(c){var g=el('g',{},q);rc(g,20,c[4],320,36,c[0],.15).setAttribute('rx',8);tx(g,34,c[4]+23,c[2],c[1]+' b','start');tx(g,150,c[4]+23,c[3],'b','start');return g});
S.qm=el('g',{},q);tx(S.qm,180,258,'稼働率が上がるのは、どちら？','h');tx(S.qm,180,284,'稼働率＝動いている時間の割合','s');
// 場面2：1サイクルの帯
var g=S.g=el('g',{},svg);S.r=[['fa','A','改造',62],['fb','B','予備品',162]].map(function(c){var y=c[3],o={y:y};tx(g,20,y-14,c[2],c[1]+' b','start');o.u=rc(g,20,y,152,36,c[0],.7);o.d=rc(g,172,y,8,36,'fd');o.a=tx(g,74,y-12,'',c[1]+' h','start');o.t=tx(g,0,y+23,'','b');o.t.setAttribute('style','fill:var(--bg)');o.s=tx(g,0,y+54,'','D b','end');return o});
S.zm=tx(g,310,148,'2倍に拡大','b','end');S.gl=el('path',{'class':'li',fill:'none','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
S.rt=tx(g,180,252,'','h');tx(g,180,278,'稼働率のオッズ ＝ 動く時間 ÷ 直す時間','s');
// 場面3：100台ずつ。i番目の台が止まる時刻は指数分布の等分点
var m=S.m=el('g',{},svg);S.p=[['la','A','改造','平均400時間で故障（故障率は一定）',400,52],['lb','B','予備品','平均200時間で故障（故障率は一定）',200,174]].map(function(c){var o={y:c[5],T:[]},w=20+14*c[2].length+8;for(var i=0;i<100;i++)o.T.push(-c[4]*Math.log(1-(i+.5)/100));
tx(m,20,o.y-12,c[2],c[1]+' b','start');tx(m,w,o.y-12,c[3],'s','start');o.l=el('path',{'class':c[0],fill:'none','stroke-width':.75,'stroke-opacity':.85},m);o.e=el('path',{'class':'ld',fill:'none','stroke-width':3.6,'stroke-linecap':'round'},m);
tx(m,306,o.y+36,'止まらず','');o.n=tx(m,306,o.y+64,'',c[1]+' h');return o});
S.hr=tx(m,20,283,'','b','start');tx(m,346,283,'横線1本＝1台、右端の点＝故障','s','end');
// 場面4：43分を43個に割って散らす
var w=S.w=el('g',{},svg);[[52,'1か月（720時間）'],[150,'同じ1か月']].forEach(function(r,k){tx(w,14,r[0]-14,r[1],'b','start');tx(w,346,r[0]-13,'99.9%','h','end');el('rect',{x:14,y:r[0],width:332,height:30,rx:4,style:'fill:var(--line)'},w)});
S.c0=el('path',{'class':'ld',fill:'none','stroke-width':30},w);S.c1=el('path',{'class':'ld',fill:'none','stroke-width':30},w);S.c0.setAttribute('d','M124,67H236');
tx(w,14,102,'停止 43分 × 1回','D b','start');S.w2=tx(w,14,200,'停止 1分 × 43回','D b','start');tx(w,346,102,'（停止の幅は拡大）','s','end');
S.wr=el('g',{},w);tx(S.wr,20,246,'途中で切れると困る決済','','start');tx(S.wr,340,246,'→ 回数に上限','b','end');tx(S.wr,20,276,'長い停止が困る社内業務','','start');tx(S.wr,340,276,'→ 長さに上限','b','end');
// 場面5：820時間の平均の姿
var e=S.e=el('g',{},svg),k=320/820;S.f=[['fa','A','改造',50,400,10],['fb','B','予備品',162,200,5]].map(function(c){var o={U:c[4],D:c[5],y:c[3],b:[]};tx(e,20,o.y-14,c[2],c[1]+' b','start');o.p=tx(e,340,o.y-12,'97.6%',c[1]+' h','end');
o.u=el('path',{'class':'l'+c[0][1],fill:'none','stroke-width':38,'stroke-opacity':.7},e);o.d=el('path',{'class':'ld',fill:'none','stroke-width':46},e);o.t=tx(e,20,o.y+66,'','D b','start');return o});
S.et=tx(e,340,277,'','b','end');tx(e,20,277,'平均どおりに並べた820時間','s','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,K=S.K,f=function(v){return v.toFixed(1)},i;
op(S.q,1-s(t,4.9,5.3));var h=420*Math.min(1,Math.max(0,(t-.2)/2));S.q0.forEach(function(r,k){r[0].setAttribute('width',f(K*Math.max(0,Math.min(200,h-210*k))));r[1].setAttribute('width',f(K*Math.max(0,Math.min(10,h-210*k-200))))});
op(S.qc[0],s(t,1.6,2.1));op(S.qc[1],s(t,2.2,2.7));op(S.qm,s(t,3,3.5));
// 改造：動く時間を延ばす。予備品：直す時間を縮める。そのあと下の帯を2倍に拡大する
op(S.g,H.io(t,5.3,5.8,13.6,14));var a=200+200*s(t,6.2,8),b=10-5*s(t,8.4,9.6),z=1+s(t,10.4,11.8);
[[a,10,1],[200,b,z]].forEach(function(v,k){var o=S.r[k],x=20+K*v[0]*v[2];o.u.setAttribute('width',f(x-20));o.d.setAttribute('x',f(x));o.d.setAttribute('width',f(K*v[1]*v[2]));o.a.textContent=(100*v[0]/(v[0]+v[1])).toFixed(1)+'%';o.t.setAttribute('x',f((20+x)/2));o.t.textContent='動く '+Math.round(v[0])+'時間';o.s.setAttribute('x',f(x-4));o.s.textContent='直す '+(v[1]===10||v[1]===5?v[1]:v[1].toFixed(1))+'時間'});
op(S.zm,s(t,10.3,10.8));var g=20+K*400;S.gl.setAttribute('d','M'+g+',98V160M'+(g+K*10)+',98V160');op(S.gl,s(t,11.8,12.2));
S.rt.textContent='200：10 ＝ 20：1';var r=t<8.2?'改造 '+Math.round(a)+'：10 ＝ '+f(a/10).replace('.0','')+'：1':'予備品 200：'+f(b).replace('.0','')+' ＝ '+f(200/b).replace('.0','')+'：1';S.rt.textContent=t>11.8?'どちらも 40：1':r;
// 100台が200時間に向けて走る
op(S.m,H.io(t,14.1,14.6,21.1,21.5));var T=200*Math.max(0,Math.min(1,(t-15)/4.2));if(t>13.9&&t<21.7){S.p.forEach(function(o){var d='',e='',n=0;o.T.forEach(function(x,i){var y=f(o.y+.92*(i+.5));d+='M20,'+y+'H'+f(20+1.18*Math.min(x,T)+.1);if(x<=T)e+='M'+f(20+1.18*x)+','+y+'h.01';else n++});o.l.setAttribute('d',d);o.e.setAttribute('d',e||'M-9,-9');o.n.textContent=n+'台'});S.hr.textContent=Math.round(T)+'時間後'}
// 43個に割れて散る
op(S.w,H.io(t,21.6,22.1,28.6,29));var u=s(t,23.4,25.6),d='';for(i=0;i<43;i++){var x=124+2.605*i,X=14+332*(i+.5)/43-1.3;x+=(X-x)*u;d+='M'+f(x)+',165H'+f(x+2.6)}S.c1.setAttribute('d',d);op(S.w2,s(t,25.4,25.9));op(S.wr,s(t,26.2,26.8));
// 820時間を左から描く
op(S.e,s(t,29.1,29.6));var E=820*Math.max(0,Math.min(1,(t-29.6)/2.8)),k=320/820;S.f.forEach(function(o){var a='',b='',n=0,h=0,c=o.U+o.D,j;for(j=0;j*c<E-.01;j++){var x=j*c,p=Math.min(E,x+o.U);a+='M'+f(20+k*x)+','+(o.y+18)+'H'+f(20+k*p);if(E>x+o.U){var y=Math.min(E,x+c);b+='M'+f(20+k*(x+o.U))+','+(o.y+18)+'H'+f(20+k*y);n++;h+=y-x-o.U}}
o.u.setAttribute('d',a||'M-9,-9');o.d.setAttribute('d',b||'M-9,-9');o.t.textContent='停止 '+o.D+'時間 × '+n+'回 ＝ '+Math.round(h)+'時間';op(o.p,s(t,32.4,32.9))});S.et.textContent='合計はどちらも20時間';op(S.et,s(t,32.4,32.9))}});
/* aria: 約34秒のアニメーション。軸受12個の票を積んだ柱を時間とともに見る。故障すると票が落ちて柱が低くなり、途中で外すと票が残りの仲間に分けられて高さは変わらない。1200時間で柱は41%。外したものを除く33%や生き残りに数える50%と違い、くり返しの平均が真の値に合うのはこの計算である。 */
Teaser.start({day:263,bounds:[0,5,15.6,22.6,29.4,34],gate:4.6,
captions:[
'軸受12個の試験。<span class="D">6個が故障</span>、<span class="B">3個は途中で外し</span>、<span class="A">3個は動作中</span>。1200時間の信頼度は？',
'<span class="D">故障</span>なら票が落ち、柱が低くなる。<span class="B">外したもの</span>は票を<span class="A">残りの仲間</span>に分ける。だから高さは<b>41%</b>。',
'真の信頼度を44.3%と決め、乱数で試験をくり返す。平均が真の値に寄るのは、<span class="A">仲間に譲る計算</span>だった。',
'空室日数も同じ。<span class="D">成約した部屋</span>だけの平均は、<span class="B">まだ空いている部屋</span>を捨てた分だけ短すぎる。',
'<span class="B">外したもの</span>は、見ていた間だけ分母に数える。<span class="D">故障</span>のたびに、乗り切った割合を掛けて下りる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 記録（百時間、故障なら1）
S.R=[[4,1],[6,1],[7,0],[8,1],[9,1],[9,0],[10,1],[10,0],[11,1],[13,1],[15,0],[15,0]];
S.X=function(v){return 18+13*v};S.Y=function(i){return 32+13.6*i};
// 場面1・2：1個ずつの寿命の線
var l=S.l=el('g',{},svg);S.vl=el('line',{y1:22,y2:192,style:'stroke:var(--ink)','stroke-width':1.6},l);
S.r=S.R.map(function(r,i){var o={l:el('line',{x1:S.X(0),y1:S.Y(i),y2:S.Y(i),'class':'la','stroke-width':3.5,'stroke-linecap':'round'},l)};o.e=r[1]?el('circle',{cy:S.Y(i),r:5,'class':'fd'},l):el('circle',{cy:S.Y(i),r:4.6,'class':'lb','stroke-width':2.6,style:'fill:var(--bg)'},l);o.e.setAttribute('cx',S.X(r[0]));return o});
S.vt=tx(l,0,209,'','s');
var q=S.q=el('g',{},svg);S.lg=[['故障 6個','D',62],['外した 3個','B',106],['動作中 3個','A',150]].map(function(a){return tx(q,226,a[2],a[0],a[1]+' b','start')});
S.op=[['3/9 ＝ 33%？','外した3個は除く',95],['6/12 ＝ 50%？','生き残りに数える',265]].map(function(a){var g=el('g',{},q);tx(g,a[2],244,a[0],'h');tx(g,a[2],264,a[1],'s');return g});S.q3=tx(q,180,290,'それとも、ほかの値？','b');
// 場面2：12票の柱。上から順に抜ける
var c=S.c=el('g',{},svg);S.y0=190;S.h=158;el('line',{x1:228,x2:290,y1:190,y2:190,'class':'li','stroke-width':1.5},c);el('path',{d:'M232,32H286V190H232z','class':'li',fill:'none','stroke-width':1.2,'stroke-dasharray':'3 4'},c);
S.b=S.R.map(function(){var g=el('g',{},c);return[el('rect',{x:233,width:52,'class':'fa'},g),el('rect',{x:233,width:52},g),g]});
S.sv=tx(c,293,0,'','A h','start');tx(c,346,209,'残った票（1個1票）','s','end');
S.k=['11/12','× 10/11','× 8/9','× 7/8','× 5/6','× 3/4'].map(function(s,k){return tx(c,[34,87,143,192,241,290][k],244,s,'b')});S.kt=[4,6,8,9,10,11];
S.ke=tx(c,180,280,'＝ 0.405 → 41%','A h');S.nt=tx(c,180,280,'票を9個の仲間に等分','B b');
// 重み：出来事ごとの前と後
var w=S.R.map(function(){return 1/12}),V=S.V=[];S.R.forEach(function(r,i){if(r[0]>12)return;var a=w.slice(),n=11-i;w=w.slice();if(!r[1])for(var j=i+1;j<12;j++)w[j]+=a[i]/n;w[i]=0;V.push({t:r[0]+((r[0]===9||r[0]===10)&&!r[1]?.5:0),i:i,f:r[1],a:a,b:w})});
// 場面3：くり返した試験の平均（2000回分を先に計算した値。[回数, 譲る, 除く, 生き残り扱い]）
S.M=[[5,49.3,35.4,63.3],[6,46.8,33.2,59.7],[8,42.5,32.2,54.2],[9,40,30.6,50.9],[11,38.7,27.6,50.8],[14,34.7,24,52.4],[17,38.4,27.2,54.4],[20,39.7,29.4,55.8],[25,41.9,32.3,57],[30,43.2,33.8,56.7],[36,44.2,34.6,56.7],[44,43.9,34,56.4],[53,44.3,34.2,56.6],[64,44.8,35.2,56.5],[77,44.2,35.2,56.3],[94,44.6,35.4,57.2],[114,44.1,34.8,56.7],[137,43,33.6,55.8],[166,43.3,34.3,55.9],[202,43.5,34.3,56.3],[244,43.2,34.3,56.3],[295,44.1,35,56.8],[358,44.2,35.1,56.7],[433,44.5,35.3,56.9],[524,44.3,35.1,56.8],[635,43.8,34.6,56.5],[769,43.6,34.5,56.5],[931,43.4,34.5,56.3],[1127,43.9,34.9,56.6],[1364,43.7,34.7,56.4],[1652,44.1,35,56.7],[2000,44.4,35.3,56.8]];
var g=S.g=el('g',{},svg);S.gx=function(n){return 22+226*Math.log(n/5)/Math.log(400)};S.gy=function(v){return 216-4.7*(v-24)};
el('path',{d:'M22,222H250','class':'li',fill:'none','stroke-width':1.5},g);[5,50,500,2000].forEach(function(n){tx(g,S.gx(n),240,''+n,'s')});tx(g,136,262,'作った試験の回数（平均の推移）','s');tx(g,180,287,'打ち切りは寿命と無関係に起こるとした場合','s');
el('line',{x1:22,x2:250,y1:S.gy(44.3),y2:S.gy(44.3),style:'stroke:var(--ink)','stroke-width':1.6,'stroke-dasharray':'6 4'},g);
S.m=[['la','A','仲間に譲る'],['li','','除いて計算'],['li','','生き残り扱い']].map(function(a,k){return{p:el('path',{'class':a[0],fill:'none','stroke-width':k?2.2:4,'stroke-linejoin':'round'},g),v:tx(g,262,0,'',a[1]+' h','start'),n:tx(g,262,0,a[2],k?'s':'A b','start')}});
S.tr=tx(g,346,24,'点線＝真の値 44.3%','b','end');
// 場面4：空室日数の例
var e=S.e=el('g',{},svg);S.D=[[10,1],[20,1],[45,0],[25,1],[79,0],[30,1],[35,1],[60,0]];S.dx=function(d){return 20+3.3*d};
S.dr=S.D.map(function(d,i){var y=34+19*i;return{y:y,l:el('line',{x1:20,y1:y,y2:y,'class':d[1]?'ld':'lb','stroke-width':8},e),a:d[1]?null:el('path',{'class':'lb',fill:'none','stroke-width':3,'stroke-dasharray':'4 4'},e)}});
S.dm=el('line',{y1:22,y2:182,style:'stroke:var(--ink)','stroke-width':2},e);S.dt=tx(e,0,204,'','h');
S.d1=tx(e,180,240,'成約した5室だけの平均','D b');S.d2=el('g',{},e);tx(S.d2,180,240,'空室中の3室を、今日までの日数で足しただけ','B b');tx(S.d2,180,264,'これから先も延びるので、本当はもっと長い','');tx(e,180,288,'8室の例。帯＝空室の日数、点線＝まだ続く','s');
// 場面5：階段
var z=S.z=el('g',{},svg);S.zx=function(v){return 44+19.5*v};S.zy=function(s){return 226-188*s};
el('path',{d:'M44,30V226H346','class':'li',fill:'none','stroke-width':1.5},z);[[1,'100%'],[.5,'50%'],[0,'0']].forEach(function(a){tx(z,39,S.zy(a[0])+4,a[1],'s','end')});[0,4,8,12].forEach(function(v){tx(z,S.zx(v),245,v?v*100:'0','s')});tx(z,322,245,'時間','s');
S.zs=el('path',{'class':'la',fill:'none','stroke-width':4},z);S.zd=el('path',{'class':'ld',fill:'none','stroke-width':4},z);S.zc=[7,9,10,15].map(function(v){return el('circle',{r:5.5,'class':'lb','stroke-width':2.8,style:'fill:var(--bg)'},z)});
S.zm=el('g',{},z);el('path',{d:'M'+S.zx(12)+',226V'+S.zy(.405),'class':'la','stroke-width':1.8,'stroke-dasharray':'4 4'},S.zm);tx(S.zm,S.zx(12)+16,S.zy(.405)-14,'41%','A h');
S.z1=tx(z,S.zx(9)+14,58,'故障で下りる','D b','start');S.z2=tx(z,S.zx(9)+14,80,'外しても下りない','B b','start');tx(z,180,278,'11/12 × 10/11 × 8/9 × 7/8 × 5/6 × 3/4','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,f=function(v){return v.toFixed(1)},i,u;
// 試験の時計（百時間）。700時間の打ち切りはゆっくり見せる
var k=[[5.9,0],[6.8,3.7],[8.2,6.7],[10.2,7.7],[14.2,12]],T=0;for(i=0;i<4;i++)if(t>k[i][0])T=k[i][1]+(k[i+1][1]-k[i][1])*Math.min(1,(t-k[i][0])/(k[i+1][0]-k[i][0]));if(t<5.3)T=12*s(t,.2,2);
op(S.l,s(t,0,.3)*(1-s(t,4.9,5.2)+s(t,5.4,5.8))*(1-s(t,15.3,15.6)));S.r.forEach(function(o,i){var r=S.R[i];o.l.setAttribute('x2',f(S.X(Math.min(T,r[0]))));op(o.e,T>=r[0]?1:0)});S.vl.setAttribute('x1',f(S.X(T)));S.vl.setAttribute('x2',f(S.X(T)));S.vt.setAttribute('x',f(Math.max(40,S.X(T))));S.vt.textContent=Math.round(T*100)+'時間';
op(S.q,1-s(t,4.9,5.3));S.lg.forEach(function(e,k){op(e,s(t,1.8+.3*k,2.2+.3*k))});op(S.op[0],s(t,2.8,3.2));op(S.op[1],s(t,3.3,3.7));op(S.q3,s(t,3.8,4.2));
// 柱：故障した票は右へ落ち、外した票は縮んで仲間に移る
op(S.c,H.io(t,5.4,5.9,15.2,15.6));var w=S.V[0].a,cur=null,p=0;if(t>5)S.V.forEach(function(v){if(T>=v.t){p=s(T,v.t,v.t+.45);cur=v;w=v.a.map(function(a,j){return a+(v.b[j]-a)*p})}});
var y=S.y0,sum=0;for(i=11;i>=0;i--){var h=S.h*w[i],b=S.b[i],F=cur&&cur.i===i&&p<1;if(F&&cur.f)h=S.h*cur.a[i];if(h<.05){op(b[2],0);continue}y-=h;b[0].setAttribute('y',f(y));b[1].setAttribute('y',f(y));var hh=Math.max(.1,h-1.6);b[0].setAttribute('height',f(hh));b[1].setAttribute('height',f(hh));b[1].setAttribute('class',F&&cur.f?'fd':'fb');op(b[1],F?s(p,0,.1):0);b[2].setAttribute('transform',F&&cur.f?'translate('+f(-48*p)+','+f(30*p*p)+')':'');op(b[2],F&&cur.f?1-s(p,.4,1):.85)}
w.forEach(function(a){sum+=a});S.sv.setAttribute('y',f(S.y0-S.h*sum+(sum>.97?8:4)));S.sv.textContent=Math.round(100*sum)+'%';
S.k.forEach(function(e,j){op(e,s(T,S.kt[j]+.1,S.kt[j]+.5))});op(S.nt,H.io(T,7,7.2,7.75,8));op(S.ke,s(t,14,14.5));
// くり返しの平均
op(S.g,H.io(t,15.7,16.2,22.2,22.6));u=5*Math.pow(400,Math.max(0,Math.min(1,(t-16.6)/4)));S.m.forEach(function(o,k){var d='',v=0;for(i=0;i<S.M.length;i++){var a=S.M[i];if(a[0]>u+.01){var b=S.M[i-1],q=Math.log(u/b[0])/Math.log(a[0]/b[0]);v=b[k+1]+(a[k+1]-b[k+1])*q;d+='L'+f(S.gx(u))+','+f(S.gy(v));break}v=a[k+1];d+=(i?'L':'M')+f(S.gx(a[0]))+','+f(S.gy(v))}
o.p.setAttribute('d',d);var j=s(t,20.4,20.8),y=S.gy(v);o.v.setAttribute('y',f(y+1));o.n.setAttribute('y',f(y+17));o.v.textContent=Math.round(v)+'%';op(o.v,j);op(o.n,j)});
// 空室
op(S.e,H.io(t,22.7,23.2,29,29.4));var G=79*s(t,23,24.6),n=s(t,26.5,27.5);S.dr.forEach(function(o,i){var d=S.D[i];o.l.setAttribute('x2',f(S.dx(Math.min(G,d[0]))));if(o.a){o.a.setAttribute('d','M'+f(S.dx(d[0])+3)+','+o.y+'h'+f(.1+34*s(t,24.6,25.2)));op(o.a,s(t,24.5,24.8));op(o.l,.45+.55*n)}});
var M=(120+184*n)/(5+3*n);if(n<=0)M=24;S.dm.setAttribute('x1',f(S.dx(M)));S.dm.setAttribute('x2',f(S.dx(M)));S.dt.setAttribute('x',f(S.dx(M)));S.dt.textContent=n<.5?'平均 24日':'平均 38日以上';op(S.dm,s(t,24.7,25.1));op(S.dt,H.io(t,24.7,25.1,26.2,26.5)+s(t,27.5,27.9));op(S.d1,H.io(t,24.7,25.1,26.2,26.5));op(S.d2,s(t,26.7,27.2));
// 階段
op(S.z,s(t,29.5,30));T=15*Math.max(0,Math.min(1,(t-29.8)/2.4));var L=1,A='M'+S.zx(0)+','+S.zy(1),B='',m=0;S.R.forEach(function(r,i){if(r[0]>T)return;if(r[1]){var N=L*(1-1/(12-i)),x=f(S.zx(r[0]));A+='H'+x+'M'+x+','+f(S.zy(N));B+='M'+x+','+f(S.zy(L)-2)+'V'+f(S.zy(N)+2);L=N}else if(i<11){S.zc[m].setAttribute('cx',f(S.zx(r[0])));S.zc[m].setAttribute('cy',f(S.zy(L)));m++}});
S.zc.forEach(function(e,i){op(e,i<m?1:0)});S.zs.setAttribute('d',A+'H'+f(S.zx(T)));S.zd.setAttribute('d',B||'M-9,-9');op(S.zm,s(t,32.2,32.7));op(S.z1,s(t,30.6,31));op(S.z2,s(t,31,31.4))}});
/* aria: 約34秒のアニメーション。110℃と150℃の試験結果を結ぶ直線を50℃まで延ばすと、110℃の点のずれは約3倍、150℃の点のずれは約2倍になって効く。110℃に多く置くと故障は69件から38件に減るのに、50℃での95%の幅は12倍から5.2倍に縮む。 */
Teaser.start({day:264,bounds:[0,5.8,14.6,22,29.4,34],gate:5.4,
captions:[
'100個を高温で試験し、<span class="B">50℃</span>での寿命を読む。故障が多く集まる<span class="D">150℃</span>に多く置くべき？',
'2点を結ぶ直線を<span class="B">50℃</span>へ延ばす。近い<span class="A">110℃</span>のずれは約3倍、遠い<span class="D">150℃</span>のずれは約2倍で効く。',
'<span class="A">110℃</span>へ個数を移すと、故障は減る。それでも<span class="B">50℃</span>での線の開きは、12倍から<b>5.2倍</b>に縮む。',
'ただし、<b>冷えても減りにくい原因</b>が隠れていると、直線で延ばした寿命は長すぎる。この例では1.8倍。',
'外へ延ばして読むなら、件数の合計だけで選ばない。同じ1件でも、<b>使う条件に近い側</b>のほうがよく効く。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,xH=27.43,xL=30.29,x0=35.91,X=S.X=function(x){return 58+(x-xH)/8.48*234},Y=S.Y=function(e){return 256-24*(e-5.6)};
S.xs=[xH,xL,x0];S.e=[12.206-.7*8.48,12.206-.7*5.62,12.206];
// 場面1：100個の置き方2通り。1000時間で故障する個数
var q=S.q=el('g',{},svg);S.dots=[];
[[75,63,25,6,'69件'],[25,21,75,17,'38件']].forEach(function(r,k){var y=62+104*k,W=[r[0]/5*10,r[2]/5*10],xx=[14,14+W[0]+(k?54:22)];
tx(q,xx[0],y-14,'150℃に'+r[0]+'個','D b','start');tx(q,k?xx[1]:xx[1]-14,y-14,'110℃に'+r[2]+'個','A b','start');
[0,1].forEach(function(j){var n=r[2*j],f=r[2*j+1],d=[],p,o=[];for(p=0;p<n;p++){o.push((p*29+7)%n);d.push('M'+(xx[j]+5+10*Math.floor(p/5))+','+(y+4+10*(p%5))+'h.01')}
el('path',{d:d.join(''),style:'stroke:var(--line)','stroke-width':8,'stroke-linecap':'round',fill:'none'},q);
S.dots.push([el('path',{'class':j?'la':'ld','stroke-width':8,'stroke-linecap':'round',fill:'none'},q),o.slice(0,f).map(function(z){return d[z]})])});
S['n'+k]=el('g',{},q);tx(S['n'+k],352,y+32,r[4],'h','end');tx(S['n'+k],352,y+8,'故障','s','end')});
S.qa=el('g',{},q);tx(S.qa,180,254,'50℃での寿命を正確に当てるのは？','b');tx(S.qa,180,280,'色つき＝1,000時間で故障する見込みの部品','s');
// 直線の図
var g=S.g=el('g',{},svg);
el('path',{d:'M44,24V262H352','class':'li',fill:'none','stroke-width':1.5},g);
[['1千',1e3],['1万',1e4],['10万',1e5],['100万',1e6]].forEach(function(r){tx(g,40,Y(Math.log(r[1]))+4,r[0],'s','end')});tx(g,6,18,'平均寿命（時間、1目盛りで10倍）','s','start');
[['150℃','D b'],['110℃','A b'],['50℃（使用）','B b']].forEach(function(r,i){tx(g,X(S.xs[i]),279,r[0],r[1])});
el('line',{x1:X(x0),x2:X(x0),y1:30,y2:262,'class':'lb','stroke-width':1.5,'stroke-dasharray':'4 5'},g);
S.fan=el('path',{'class':'lb',fill:'none','stroke-width':1.4,'stroke-opacity':.38},g);
S.base=el('line',{x1:X(xH),y1:Y(S.e[0]),x2:X(x0),y2:Y(S.e[2]),'class':'li','stroke-width':2,'stroke-dasharray':'5 5'},g);
S.ln=el('line',{x1:X(xH),x2:X(x0),'class':'li','stroke-width':3.5},g);
S.ar=[H.arrow(g,'d'),H.arrow(g,'a'),H.arrow(g,'b')];
S.p=['fd','fa','fb'].map(function(c,i){return el('circle',{cx:X(S.xs[i]),r:6.5,'class':c},g)});
S.t=[tx(g,58,64,'150℃のずれ → 約2倍','D b','start'),tx(g,58,42,'110℃のずれ → 約3倍','A b','start')];
// 場面3：120回分の誤差（正規分布の分位点の組）
var r=H.rng(11);S.z=[];for(i=0;i<60;i++){var a=Math.sqrt(-2*Math.log(1-(i+.5)/60)),b=2*Math.PI*((i*.6180339+r()*.02)%1);S.z.push([a*Math.cos(b),a*Math.sin(b)])}
S.nn=[0,1].map(function(i){return tx(g,X(S.xs[i]),294,'','')});
S.f=el('g',{},g);tx(S.f,58,46,'故障の合計','','start');S.fn=tx(S.f,58,72,'','h','start');
S.br=el('path',{'class':'lb',fill:'none','stroke-width':3},g);S.b1=tx(g,356,0,'','B b','end');S.b2=tx(g,356,0,'','B b','end');
S.fl=el('g',{},g);tx(S.fl,58,94,'線＝同じ試験を60回','s','start');tx(S.fl,58,112,'縦の幅＝95%の幅','s','start');
// 場面4：原因が2つあると直線にならない
var m=S.m=el('g',{},svg),YM=S.YM=function(v){return 118-24*v};
tx(m,6,20,'平均寿命（上ほど長い）','s','start');
el('path',{d:'M44,30V176H352','class':'li',fill:'none','stroke-width':1.5},m);
[['150℃','D b'],['110℃','A b'],['50℃','B b']].forEach(function(r,i){tx(m,X(S.xs[i]),194,r[0],r[1])});
S.life=function(x){var d=x-xL;return -Math.log(.9*Math.exp(-.7*d)+.1*Math.exp(-.3*d))};
S.share=function(x){var d=x-xL;return .1*Math.exp(-.3*d)/(.9*Math.exp(-.7*d)+.1*Math.exp(-.3*d))};
S.st=el('line',{x1:X(xL),y1:YM(0),'class':'li','stroke-width':2.5,'stroke-dasharray':'6 5'},m);S.tc=el('path',{'class':'lb',fill:'none','stroke-width':4},m);S.mc=el('circle',{r:6.5,'class':'fb'},m);
S.gap=el('g',{},m);el('path',{d:'M302,'+YM(.7*5.62)+'h8V'+YM(S.life(x0))+'h-8','class':'li','stroke-width':2,fill:'none'},S.gap);tx(S.gap,314,(YM(.7*5.62)+YM(S.life(x0)))/2+6,'1.8倍','b','start');tx(S.gap,240,40,'直線で延ばす','b','end');tx(S.gap,222,58,'（冷えると減る原因の傾きで）','s','end');tx(S.gap,X(33.4)+10,YM(S.life(33.4))+30,'本当の寿命','B b','start');
S.pl=tx(m,44,224,'故障の内訳','b','start');S.pt=tx(m,344,224,'','','end');
el('rect',{x:44,y:234,width:300,height:26,style:'fill:var(--line)'},m);S.sh=el('rect',{y:234,height:26,'class':'li','stroke-width':1.5,style:'fill:var(--mk)'},m);
tx(m,52,252,'冷えると減る原因','','start');S.sp=tx(m,344,284,'','b','end');
// 場面5
S.end=el('g',{},g);tx(S.end,58,46,'近い側に多く置く','A b','start');tx(S.end,58,70,'12倍 → 5.2倍','B h','start');tx(S.end,58,92,'故障は 69件 → 38件 でも','s','start');
S.wide=el('g',{},g);tx(S.wide,356,Y(S.e[2]+2.49)+5,'12倍','s','end');tx(S.wide,356,Y(S.e[2]-2.49)+5,'1/12','s','end');el('path',{d:'M'+X(x0)+','+Y(S.e[2]+2.49)+'L'+X(xL)+','+Y(S.e[1])+'L'+X(x0)+','+Y(S.e[2]-2.49),'class':'li',fill:'none','stroke-width':1.8,'stroke-dasharray':'3 5'},S.wide);
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,k,i,E=S.e;
op(S.q,1-s(t,5.7,6.1));S.dots.forEach(function(d,i){k=s(t,i<2?.5:1.9,i<2?1.8:3.2);d[0].setAttribute('d',d[1].slice(0,Math.round(k*d[1].length)).join('')||'M0,0')});
op(S.n0,s(t,1.7,2.1));op(S.n1,s(t,3.1,3.5));op(S.qa,s(t,3.8,4.3));
var fin=t>26,sc3=t>=14.5&&!fin,on5=s(t,29.6,30.2);op(S.g,s(t,6.1,6.6)*(1-s(t,21.7,22.1))+on5);op(S.m,H.io(t,22.1,22.6,29.1,29.5));
// てこ
var dH=0,dL=0;if(!fin){dH=.8*(s(t,7.4,8.2)-2*s(t,8.4,9.4)+s(t,9.6,10.2));dL=.8*(s(t,10.7,11.4)-2*s(t,11.6,12.4)+2*s(t,12.5,13.2))*(1-s(t,14.5,14.9))}
var e=[E[0]+dH,E[1]+dL,0];e[2]=2.965*e[1]-1.965*e[0];
S.ln.setAttribute('y1',Y(e[0]));S.ln.setAttribute('y2',Y(e[2]));S.p.forEach(function(p,i){p.setAttribute('cy',Y(e[i]));S.ar[i].set(X(S.xs[i]),Y(E[i]),X(S.xs[i]),Y(e[i]));op(S.ar[i].g,Math.abs(e[i]-E[i])>.05?1:0)});
k=fin?0:1-s(t,14.5,15);op(S.t[0],s(t,7.4,7.9)*k);op(S.t[1],s(t,10.7,11.2)*k);op(S.base,k);
// 配分を動かす
var v=fin?1:s(t,16.6,19.8),nL=25+50*v,vL=1/(nL*.226),vH=1/((100-nL)*.851),sd=Math.sqrt(2.965*2.965*vL+1.965*1.965*vH),w=1.96*sd,ap=fin?1:s(t,15.1,16.1);
var d='';if(sc3||fin)S.z.slice(0,fin?60:Math.round(60*ap)).forEach(function(z){var a=E[0]+z[0]*Math.sqrt(vH),b=E[1]+z[1]*Math.sqrt(vL),c=2.965*b-1.965*a;d+='M'+X(S.xs[0]).toFixed(1)+','+Y(a).toFixed(1)+'L'+X(S.xs[2]).toFixed(1)+','+Y(c).toFixed(1)});S.fan.setAttribute('d',d||'M0,0');
S.nn[0].textContent=Math.round(100-nL)+'個';S.nn[1].textContent=Math.round(nL)+'個';k=fin?1:s(t,15,15.4);op(S.nn[0],k);op(S.nn[1],k);
S.fn.textContent=Math.floor(nL*.226+(100-nL)*.851)+'件';k=fin?0:s(t,15.2,15.7);op(S.f,k);op(S.fl,k);
k=fin?1:s(t,16,16.5);var u=Math.exp(w),us=u<9.95?u.toFixed(1):Math.round(u);S.br.setAttribute('d','M296,'+Y(E[2]+w)+'h12M302,'+Y(E[2]+w)+'V'+Y(E[2]-w)+'M296,'+Y(E[2]-w)+'h12');op(S.br,k);
S.b1.textContent=us+'倍';S.b1.setAttribute('y',Y(E[2]+w)+5);S.b2.textContent='1/'+us;S.b2.setAttribute('y',Y(E[2]-w)+5);op(S.b1,k);op(S.b2,k);
op(S.end,fin?s(t,30.3,30.9):0);op(S.wide,fin?1:0);
// 隠れた原因
var x=27.43+8.48*s(t,23,26.4);S.tc.setAttribute('d',H.curve(function(p){return S.YM(S.life(27.43+(p-58)/234*8.48))},58,X(x)+.1,50));S.mc.setAttribute('cx',X(x));S.mc.setAttribute('cy',S.YM(S.life(x)));
var xx=Math.max(x,30.29);S.st.setAttribute('x2',X(xx));S.st.setAttribute('y2',S.YM(.7*(xx-30.29)));op(S.gap,s(t,26.5,27.1));
k=S.share(x);S.sh.setAttribute('width',300*k);S.sh.setAttribute('x',344-300*k);S.sp.textContent='冷えても減りにくい原因 '+Math.round(100*k)+'%';
S.pt.textContent='温度 '+Math.round(1/(8.617e-5*x)-273.15)+'℃'}});
/* aria: 約34秒のアニメーション。取替えの時期を早めていくと、摩耗する部品では故障が減って費用が下がり、563時間で541円の谷になる。早すぎると取替えの回数で費用が上がる。故障率が一定または下がる部品では谷がなく、早く替えるほど損をする。 */
Teaser.start({day:265,bounds:[0,5.8,14.6,21.4,29,34],gate:5.4,
captions:[
'平均1,000時間で故障する部品。その前の500時間ごとに<span class="A">計画的に替え</span>れば、費用は減る？',
'<b>使うほど壊れやすい部品</b>なら、早めの取替えで<span class="D">故障</span>が減る。ただし早すぎると<span class="A">取替え</span>代がかさむ。',
'ところが、<b>故障率が一定の部品と下がる部品</b>には谷がない。早く替えるほど<b>高くつく</b>。',
'新品に戻すと、故障率も振り出しに戻る。<span class="B">下がって得</span>か、<b>同じ</b>か、<span class="D">上がって損</span>かは、部品しだい。',
'サーバーの定期再起動も同じ。早めに替えて得をしうるのは、<b>使い込むほど壊れやすい</b>ものだけ。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// ワイブル分布：平均1000時間。費用＝(20R＋100F)÷∫R（円/時間）
S.T=[[3,1119.85],[1,1000],[.7,790.02]].map(function(p){var o=[],M=0,a=1,dt=5;for(var u=0;u<=1500;u+=dt){if(u){var b=Math.exp(-Math.pow(u/p[1],p[0]));M+=dt*(p[0]<1&&u<=dt?1-Math.pow(dt/p[1],p[0])/(p[0]+1):(a+b)/2);a=b}o.push(M?1e4*(20*a+100*(1-a))/M:1e9)}return o});
S.C=function(k,u){var z=u/5,i=Math.min(299,Math.floor(z)),f=z-i;return S.T[k][i]*(1-f)+S.T[k][i+1]*f};
var X=S.X=function(u){return 46+.198*u},Y=S.Y=function(c){return 254-.074*c};
// 場面1
var q=S.q=el('g',{},svg),Z=function(u){return 14+.3*u};
[[70,1000,'故障するまで使う','損失 100万円','D','d'],[166,500,'計画的に取り替える','費用 20万円','A','a']].forEach(function(r,k){var g=el('g',{},q),y=r[0];S['r'+k]=el('g',{},g);
tx(g,14,y-22,r[2],'b','start');el('line',{x1:14,x2:314,y1:y,y2:y,style:'stroke:var(--line)','stroke-width':14},g);
S['b'+k]=el('line',{x1:14,y1:y,y2:y,style:'stroke:var(--sub)','stroke-width':14},g);g.appendChild(S['r'+k]);S['w'+k]=Z(r[1]);
if(k)el('line',{x1:Z(500),x2:Z(500),y1:y-14,y2:y+14,'class':'la','stroke-width':5},S.r1);else el('circle',{cx:Z(1000),cy:y,r:11,'class':'fd'},S.r0);
tx(S['r'+k],k?Z(500)+0:Z(1000),y+34,r[3],r[4]+' b',k?'middle':'end');tx(S['r'+k],k?Z(500)+12:346,k?y-22:y-22,k?'500時間':'平均1,000時間','s',k?'start':'end')});
S.qa=el('g',{},q);tx(S.qa,180,238,'1時間あたりの費用は？','h');tx(S.qa,180,266,'500時間までに故障してしまえば、やはり100万円','s');
// 場面2・3：費用の曲線
var g=S.g=el('g',{},svg);el('path',{d:'M46,88V254H352','class':'li',fill:'none','stroke-width':1.5},g);
[1000,2000].forEach(function(c){tx(g,42,Y(c)+4,c.toLocaleString('en'),'s','end')});[0,500,1000,1500].forEach(function(u){tx(g,X(u),270,u.toLocaleString('en'),'s',u==1500?'end':'middle')});
tx(g,6,84,'円/時間','s','start');S.xt=tx(g,199,290,'','b');
S.k=el('line',{x1:46,x2:346,y1:Y(1000),y2:Y(1000),'class':'li','stroke-width':1.5,'stroke-dasharray':'5 5'},g);S.kt=tx(g,346,Y(1000)-7,'故障するまで使うと 1,000円','s','end');
S.v=el('line',{y1:92,'class':'li','stroke-width':1.5,'stroke-dasharray':'2 4'},g);
S.cv=[['lb',4,'none'],['li',3,'none'],['li',3,'3 5']].map(function(r){return el('path',{'class':r[0],fill:'none','stroke-width':r[1],'stroke-dasharray':r[2],'stroke-linecap':'round'},g)});
S.pt=['fb','',''].map(function(c){return el('circle',c?{r:7,'class':c}:{r:6,style:'fill:var(--sub)'},g)});S.num=tx(g,0,0,'','B h');
// 1万時間ぶんの運用の帯（寿命は形状3の分位点を並べ替えたもの）
var b=S.st=el('g',{},svg),r=H.rng(8),L=[];for(i=0;i<60;i++)L.push(1119.85*Math.pow(-Math.log(1-((i*23+11)%60+.5)/60),1/3));S.L=L;
[30,56].forEach(function(y){el('line',{x1:14,x2:346,y1:y,y2:y,style:'stroke:var(--line)','stroke-width':12},b)});
S.pa=el('path',{'class':'la',fill:'none','stroke-width':3.5},b);S.pd=el('path',{'class':'ld',fill:'none','stroke-width':12,'stroke-linecap':'round'},b);
S.bt=[tx(b,14,16,'','D b','start'),tx(b,90,16,'','A b','start'),tx(b,346,16,'1万時間の運用の例','s','end')];
// 場面3の見出し
var h=S.h=el('g',{},svg);S.ht=[['使うほど上がる','lb','none',4],['一定','li','none',3],['下がる','li','3 5',3]].map(function(r,k){var y=62-21*k;el('line',{x1:96,x2:126,y1:y-5,y2:y-5,'class':r[1],'stroke-width':r[3],'stroke-dasharray':r[2],'stroke-linecap':'round'},h);tx(h,134,y,r[0],k?'b':'B b','start');return tx(h,346,y,'',k?'b':'B b','end')});tx(h,14,20,'故障率が','','start');
// 場面4・5：故障率ののこぎり
var m=S.m=el('g',{},svg),XM=S.XM=function(u){return 14+.18*u};S.rows=[];
[[3,1119.85,'使うほど上がる部品'],[1,1000,'一定の部品'],[.7,790.02,'下がる部品']].forEach(function(p,k){var y=88+90*k,hz=function(u){return Math.min(52,15.5*1e3*p[0]/p[1]*Math.pow(Math.max(u,4)/p[1],p[0]-1))},A=[],B=[],d='';
for(i=0;i<=125;i++){A.push(y-hz(10*i));B.push(y-hz(i<50?10*i:i<100?10*i-500:10*i-1000))}
tx(m,14,y-64,'故障率が'+p[2],'b','start');var o={y:y,A:A,B:B};
o.f=el('path',{'class':k?'fd':'fb','fill-opacity':.3},m);el('line',{x1:14,x2:242,y1:y,y2:y,'class':'li','stroke-width':1.5},m);
o.a=el('path',{'class':'li',fill:'none','stroke-width':2.5,'stroke-dasharray':'5 5'},m);o.b=el('path',{'class':k==0?'lb':k==1?'li':'ld',fill:'none','stroke-width':3.5,'stroke-linejoin':'round'},m);
o.t=tx(m,300,y-14,['危険が減る','何も変わらない','危険が増える'][k],['B b','b','D b'][k]);o.g=el('g',{},m);tx(o.g,300,y-14,k?'使い切る':'早めに替える',(k?'':'B ')+'b');if(!k)tx(o.g,300,y+6,'（予防が安いなら）','s');
o.a.setAttribute('d',A.map(function(v,i){return (i?'L':'M')+(14+1.8*i).toFixed(1)+','+v.toFixed(1)}).join(''));S.rows.push(o)});
tx(m,XM(500),290,'500時間','s');tx(m,XM(1000),290,'1,000時間','s');S.lg=tx(m,354,290,'点線＝替えないまま','s','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,k,i;
op(S.q,1-s(t,5.7,6.1));S.b0.setAttribute('x2',14+(S.w0-14)*s(t,.3,1.6));op(S.r0,s(t,1.5,1.9));S.b1.setAttribute('x2',14.1+(S.w1-14.1)*s(t,2.1,2.9));op(S.r1,s(t,2.8,3.2));op(S.qa,s(t,3.7,4.2));
op(S.g,H.io(t,6.1,6.6,21,21.4));op(S.st,H.io(t,6.1,6.6,14.3,14.7));op(S.h,H.io(t,14.8,15.3,21,21.4));op(S.m,s(t,21.5,22));
// 取替えの時期を動かす
var u,lo;if(t<14.6){u=1500-1300*s(t,7.2,11)+363*s(t,11.6,13);lo=1500-1300*s(t,7.2,11)}else{u=563+937*s(t,14.6,15.4)-1000*s(t,16.2,19.4);lo=1500-1000*s(t,16.2,19.4)}
if(t<21.5)S.cv.forEach(function(c,j){var a=t<14.6?lo:j?lo:200,q=j&&t<16.2;c.setAttribute('d',q?'M0,0':H.curve(function(x){return Y(S.C(j,(x-46)/.198))},X(a),X(1500)+.01,90));op(c,q?0:1)});
S.pt.forEach(function(p,j){p.setAttribute('cx',X(u));p.setAttribute('cy',Y(S.C(j,u)));op(p,j?s(t,15.6,16.1):1)});
S.v.setAttribute('x1',X(u));S.v.setAttribute('x2',X(u));S.v.setAttribute('y2',t<14.6?Y(S.C(0,u)):254);
S.xt.textContent='予防取替えの時期 '+Math.round(u).toLocaleString('en')+'時間';
S.num.textContent=Math.round(S.C(0,u)).toLocaleString('en')+'円';S.num.setAttribute('x',Math.max(90,Math.min(320,X(u))));S.num.setAttribute('y',247);op(S.num,1-s(t,14.6,14.9));
S.ht.forEach(function(e,j){e.textContent=Math.round(S.C(j,u)).toLocaleString('en')+'円'});op(S.kt,1-s(t,14.6,15));
if(t<14.8){var T=0,n=0,m=0,pa='',pd='';for(i=0;i<60;i++){k=Math.min(S.L[i],u);T+=k;if(T>10000)break;var x=(14+332*(T%5000)/5000).toFixed(1),y=T<5000?30:56;if(S.L[i]<=u){n++;pd+='M'+x+','+y+'h.01'}else{m++;pa+='M'+x+','+(y-9)+'v18'}}
S.pa.setAttribute('d',pa||'M0,0');S.pd.setAttribute('d',pd||'M0,0');S.bt[0].textContent='● 故障 '+n;S.bt[1].textContent='｜ 取替え '+m}
// のこぎり
var c=Math.round(125*s(t,22.4,26.4)),ln=function(a,n){var d='';for(i=0;i<=n;i++)d+=(i?'L':'M')+(14+1.8*i).toFixed(1)+','+a[i].toFixed(1);return d};
if(t>21.4)S.rows.forEach(function(o){o.b.setAttribute('d',ln(o.B,Math.max(c,1)));var d='';if(c>50){d='M104,'+o.A[50].toFixed(1);for(i=50;i<=c;i++)d+='L'+(14+1.8*i).toFixed(1)+','+o.A[i].toFixed(1);for(i=c;i>=50;i--)d+='L'+(14+1.8*i).toFixed(1)+','+o.B[i].toFixed(1);d+='z'}o.f.setAttribute('d',d||'M0,0');
op(o.t,s(t,26.4,26.9)*(1-s(t,29.1,29.5)));op(o.g,s(t,29.6+.4*S.rows.indexOf(o),30.1+.4*S.rows.indexOf(o)))})}});
/* aria: 約33秒のアニメーション。故障しても気づけない警報器の点検を増やすと、点検の費用は増え、気づかない期間の損は減る。故障が4倍になって損の曲線が持ち上がっても、点検の費用の直線とぶつかる点は2倍の所までしか動かない。必要な点検の回数は、故障率の平方根にほぼ比例する。 */
Teaser.start({day:266,bounds:[0,5.6,15.2,22.2,28.8,33],gate:5.2,
captions:[
'壊れても気づけない警報器。いまは<span style="white-space:nowrap">2か月ごと</span>の<span class="A">点検</span>が最適。<span class="D">故障が4倍</span>の場所なら？',
'<span class="A">点検</span>を増やすと費用は増え、<span class="D">気づかない期間の損</span>は減る。合計が最小なのは、<b>約1か月ごと</b>。',
'故障が4倍になり、<span class="D">損の曲線</span>が持ち上がる。でも<span class="A">点検の直線</span>とぶつかる点は、<b>2倍</b>までしか動かない。',
'<span class="D">障害</span>を正方形の面積にすると、必要な<span class="A">確認</span>は<b>辺の長さ</b>。4倍なら2倍、9倍でも3倍で、ほぼ足りる。',
'<span class="A">点検の費用</span>と<span class="D">気づかない損</span>が釣り合う所が、ほぼ最適。点検の回数は<b>故障率の√</b>にほぼ比例。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 1回の点検1万円、取替え20万円、放置1か月25.4万円、寿命は指数分布（本文の演習3）
S.loss=function(l,t){var x=l*t;return x<1e-6?0:25.4*(1-(1-Math.exp(-x))/x)};
// 場面1：点検の予定表
var q=S.q=el('g',{},svg);S.o=[];
[[56,'いま','2か月ごと',2],[142,'そのまま？','2か月ごと',2],[190,'2倍？','1か月ごと',1],[238,'4倍？','半月ごと',.5]].forEach(function(r){
var g=el('g',{},q),y=r[0],k=[];tx(g,12,y-2,r[1],'b','start');tx(g,12,y+16,r[2],'s','start');
el('line',{x1:96,x2:344,y1:y,y2:y,'class':'li','stroke-width':1.5},g);
for(i=r[3];i<=8;i+=r[3])k.push(el('line',{x1:96+30*i,x2:96+30*i,y1:y-10,y2:y+10,'class':'la','stroke-width':4,'stroke-linecap':'round'},g));S.o.push({g:g,k:k})});
S.o4=tx(q,180,104,'故障が4倍起きやすい場所へ移すと…','D b');S.leg=tx(q,348,26,'青い線＝点検（8か月分の予定）','s','end');S.ask=tx(q,180,284,'最適な点検は、どれ？','b');
// 場面2：1年の時間の線と費用
var c=S.c=el('g',{},svg),X=function(m){return 14+27.6*m};S.X=X;
S.h=tx(c,12,30,'','h','start');tx(c,348,30,'故障が4倍の場所','D b','end');
S.fx=[2.72,5.64,10.38];S.bd=S.fx.map(function(v){return el('rect',{x:X(v),y:58,height:22,'class':'fd','fill-opacity':.6},c)});
el('line',{x1:X(0),x2:X(12),y1:80,y2:80,'class':'li','stroke-width':1.5},c);
S.tk=[];for(i=1;i<=24;i++){var m=i/2;S.tk.push([m%4===0?0:m%2===0?1:m%1===0?2:3,el('line',{x1:X(m),x2:X(m),y1:54,y2:86,'class':'la','stroke-width':3},c)])}
S.fx.forEach(function(v){el('path',{d:'M'+(X(v)-5)+',75l10,10m0,-10l-10,10',style:'stroke:var(--ink)','stroke-width':2.5},c)});
tx(c,12,108,'×故障の例（警報器3台ぶん）　橙＝気づかない期間','s','start');tx(c,348,108,'1年','s','end');
tx(c,12,140,'1か月あたりの費用（万円）','b','start');
S.rw=[[4,'4か月'],[2,'2か月'],[1,'1か月'],[.5,'半月']].map(function(r,k){var t=r[0],y=152+30*k,b=20*(1-Math.exp(-.08*t))/t,v=[1/t,S.loss(.08,t),b],g=el('g',{},c),x=66,o={g:g,v:v,r:[]};
tx(g,12,y+16,r[1],'','start');['fa','fd',''].forEach(function(cl,j){var a={x:x,y:y,height:21,width:0};if(cl){a['class']=cl;a['fill-opacity']=.75}else a.style='fill:var(--line)';o.r.push(el('rect',a,g))});
o.t=tx(g,0,y+17,(v[0]+v[1]+v[2]).toFixed(1),'b','start');return o});
S.best=el('rect',{x:6,y:209,width:346,height:27,rx:6,fill:'none',style:'stroke:var(--ink)','stroke-width':2},c);
S.lg=el('g',{},c);[['fa','点検',66],['fd','気づかない損',126],['','取替え',240]].forEach(function(r){var a={x:r[2],y:276,width:12,height:12};if(r[0]){a['class']=r[0];a['fill-opacity']=.75}else a.style='fill:var(--line)';el('rect',a,S.lg);tx(S.lg,r[2]+17,287,r[1],'s','start')});
// 場面3・5：直線と曲線
var g=S.g=el('g',{},svg),fx=S.gx=function(f){return 40+132*f},gy=S.gy=function(v){return 240-80*v};
el('path',{d:'M40,44V240H346','class':'li',fill:'none','stroke-width':1.5},g);tx(g,12,30,'1か月あたりの費用','s','start');
[[.5,'月0.5回'],[1,'月1回'],[2,'月2回']].forEach(function(r){tx(g,fx(r[0]),258,r[1],'s')});
el('path',{d:'M'+fx(0)+','+gy(0)+'L'+fx(2.25)+','+gy(2.25),'class':'la','stroke-width':3.5},g);tx(g,fx(1.62),gy(1.62)-12,'点検の費用','A b','end');
S.g0=el('path',{'class':'ld',fill:'none','stroke-width':2,'stroke-dasharray':'4 5'},g);S.cv=el('path',{'class':'ld',fill:'none','stroke-width':3.5},g);
S.cd=function(l){return H.curve(function(x){return gy(S.loss(l,1/((x-40)/132)))},S.top(l),fx(2.25),60)};
S.top=function(l){var a=.05,b=3;for(var i=0;i<30;i++){var m=(a+b)/2;if(S.loss(l,1/m)>2.35)a=m;else b=m}return fx(b)};
S.eq=function(l){var a=.05,b=3;for(var i=0;i<30;i++){var m=(a+b)/2;if(S.loss(l,1/m)>m)a=m;else b=m}return b};
S.g0.setAttribute('d',S.cd(.02));S.f0=S.eq(.02);
S.v0=el('path',{d:'M'+fx(S.f0)+','+gy(S.f0)+'V240','class':'li','stroke-width':1.5,'stroke-dasharray':'3 4'},g);S.d0=el('circle',{cx:fx(S.f0),cy:gy(S.f0),r:5,style:'fill:var(--sub)'},g);
S.v1=el('line',{y2:240,style:'stroke:var(--ink)','stroke-width':2},g);S.d1=el('circle',{r:7.5,style:'fill:var(--ink)'},g);
S.cl=tx(g,0,58,'気づかない損','D b','start');
S.go=H.arrow(g,'a');S.w=el('g',{},g);S.wf=tx(S.w,120,284,'','D h');S.wt=tx(S.w,252,284,'','A h');S.w5=tx(g,180,286,'故障 4倍 → 点検 √4 ＝ 2倍','h');
// 場面4：面積と辺
var k=S.k=el('g',{},svg);tx(k,12,30,'データの突き合わせ確認（もとは1日1回が最適）','b','start');
S.sq=el('rect',{x:40,'class':'fd ld','fill-opacity':.3,'stroke-width':2},k);S.gl=[1,2].map(function(){return el('path',{'class':'ld',fill:'none','stroke-width':1.5},k)});
S.sd=el('line',{x1:40,y1:246,y2:246,'class':'la','stroke-width':6,'stroke-linecap':'round'},k);
S.k1=tx(k,348,118,'','D h','end');S.k2=tx(k,348,176,'','A h','end');tx(k,348,96,'障害＝面積','s','end');tx(k,348,154,'確認＝辺の長さ','s','end');S.k3=tx(k,348,200,'','A','end');
tx(k,180,292,'1回の手間と、放置1日の損が変わらない場合','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,set=function(e,a){for(var k in a)e.setAttribute(k,typeof a[k]==='number'?a[k].toFixed(2):a[k])};
op(S.q,1-s(t,5.4,5.9));S.o.forEach(function(o,j){var a=j?2.1+.55*(j-1):.2;op(o.g,s(t,a,a+.4));o.k.forEach(function(e,i){op(e,s(t,a+.3+i*.05,a+.5+i*.05))})});op(S.o4,s(t,1.4,1.9));op(S.leg,s(t,.2,.6));op(S.ask,s(t,4.2,4.7));
op(S.c,H.io(t,5.9,6.4,14.8,15.2));
// 点検の間隔を半分ずつにする
var T=[6.6,8.6,10.4,12.2],lv=t<T[1]?0:t<T[2]?1:t<T[3]?2:3,tau=[4,2,1,.5];
S.h.textContent=['4か月ごと','2か月ごと','1か月ごと','半月ごと'][lv];
S.tk.forEach(function(r){op(r[1],r[0]?s(t,T[r[0]],T[r[0]]+.4):1)});
S.bd.forEach(function(e,i){var x=S.fx[i],d=0,w;for(var j=3;j>=0;j--){w=Math.ceil(x/tau[j]-1e-9)*tau[j]-x;if(j===3)d=w;else d=d+(w-d)*(1-s(t,T[j+1]+.2,T[j+1]+.8))}e.setAttribute('width',(27.6*d).toFixed(1))});
S.rw.forEach(function(o,j){var z=s(t,T[j]+.4,T[j]+1.3),x=66;op(o.g,s(t,T[j]+.2,T[j]+.5));o.v.forEach(function(v,i){set(o.r[i],{x:x,width:44*v*z});x+=44*v*z});o.t.setAttribute('x',(x+7).toFixed(1));op(o.t,s(z,.8,1))});
op(S.lg,s(t,6.8,7.3));op(S.best,s(t,13.4,13.9));
// 故障率を4倍にする
var fin=t>28.8,m=fin?4:1+3*s(t,17,20),f=S.eq(.02*m),px=S.gx(f),py=S.gy(f);
op(S.g,H.io(t,15.4,15.9,21.8,22.2)+s(t,29,29.5));if(t>15.2&&t<22.4||fin)S.cv.setAttribute('d',S.cd(.02*m));
S.cl.setAttribute('x',(S.top(.02*m)+9).toFixed(1));var mv=s(m,1,1.4);op(S.g0,mv);op(S.v0,mv);op(S.d0,mv);set(S.v1,{x1:px,x2:px,y1:py});set(S.d1,{cx:px,cy:py});
op(S.go.g,px-S.gx(S.f0)>14?1:0);S.go.set(S.gx(S.f0)+3,228,px-3,228);
S.wf.textContent='故障 ×'+m.toFixed(1);S.wt.textContent='点検 ×'+(f/S.f0).toFixed(1);op(S.w,fin?0:1);op(S.w5,fin?s(t,30,30.5):0);
// 正方形
var r=1+s(t,23.6,24.8)+s(t,25.8,27),u=60,W=u*r;op(S.k,H.io(t,22.4,22.9,28.4,28.8));
set(S.sq,{y:238-W,width:W,height:W});S.gl.forEach(function(e,i){var a=u*(i+1);op(e,s(r,i+1.3,i+1.9));e.setAttribute('d','M'+(40+a)+',238v'+(-W).toFixed(1)+'M40,'+(238-a)+'h'+W.toFixed(1))});
S.sd.setAttribute('x2',(40+W).toFixed(1));
var F=function(v){return '×'+(Math.abs(v-Math.round(v))<.02?Math.round(v):v.toFixed(1))};S.k1.textContent=F(r*r);S.k2.textContent=F(r);
S.k3.textContent=r<1.02?'1日1回':r>2.98?'1日3回':Math.abs(r-2)<.02?'1日2回':''}});
/* aria: 約33秒のアニメーション。軸100本の外径と質量の散布図で、外径の単位を mm から μm へ細かくしていくと、点の雲が横に伸び、いちばん長い向きである第1主成分が、縦の質量から横の外径へ倒れる。寄与率は99.99%、80%、99.4%と変わる。標準化すれば両方を同じ重みで見る。 */
Teaser.start({day:267,bounds:[0,5.8,13.6,22.8,28.8,33.2],gate:5.4,
captions:[
'同じ軸100本なのに、「ばらつきの主役は<span class="B">質量</span>」と「<span class="A">外径</span>」に割れた。正しいのは？',
'主成分分析は、点を線に下ろしたときの散らばりが<b>最大になる向き</b>を探す。これが<span class="D">第1主成分</span>。',
'<span class="A">外径</span>の単位を細かくすると、数値が増えて雲が<b>横に伸びる</b>。<span class="D">いちばん長い向き</span>も横へ倒れる。',
'売上（円）と来訪数とCVRを、そのまま入れた第1主成分は<b>ほぼ売上</b>。数値の桁が大きいだけ。',
'<span class="D">いちばん長い向き</span>は、単位で変わる。単位がそろわない変数は、<b>標準化してから</b>主成分分析。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 外径の標準偏差0.02mm、質量2g、相関0.6。外径を「u mm を1とする単位」で測ったときの第1主成分
S.pc=function(u){var x=.02/u,y=2,c=.6*x*y,h=(x*x-y*y)/2,r=Math.sqrt(h*h+c*c),m=(x*x+y*y)/2;return{x:x,y:y,th:.5*Math.atan2(c,h),p:(m+r)/(2*m),l:m+r}};
S.fmt=function(p){return p>.999?(100*p).toFixed(2)+'%':p>.99?(100*p).toFixed(1)+'%':Math.round(100*p)+'%'};
S.split=function(p,x,y,w){var o={x:x,w:w};o.a=el('rect',{x:x,y:y,height:13,'class':'fa'},p);o.b=el('rect',{y:y,height:13,'class':'fb'},p);o.set=function(v){o.a.setAttribute('width',(w*v).toFixed(1));o.b.setAttribute('x',(x+w*v).toFixed(1));o.b.setAttribute('width',(w*(1-v)).toFixed(1))};return o};
// 場面1：2つの報告
var q=S.q=el('g',{},svg);for(i=0;i<9;i++)el('rect',{x:112+19*i,y:24,width:11,height:32,rx:3,style:'fill:var(--line);stroke:var(--sub)'},q);
tx(q,12,45,'同じ軸100本','b','start');tx(q,292,45,'…','','start');
S.cd=[['Aさん','外径を mm で記録',.001,'99.99%','ほぼ質量','B'],['Bさん','外径を μm で記録',1,'99.4%','ほぼ外径','A']].map(function(r,k){var g=el('g',{},q),y=76+92*k,o={g:g,v:S.pc(k?.001:1)};
el('rect',{x:8,y:y,width:344,height:80,rx:10,style:'fill:none;stroke:var(--line)','stroke-width':1.5},g);
tx(g,20,y+25,r[0],'b','start');tx(g,72,y+25,r[1],'s','start');tx(g,20,y+48,'第1主成分の寄与率','s','start');tx(g,20,y+70,r[3],'h','start');
tx(g,340,y+25,'その中身','s','end');tx(g,340,y+70,r[4],r[5]+' h','end');o.s=S.split(g,196,y+34,144);return o});
S.ask=tx(q,180,281,'主役は、どっち？','b');
// 散布図。標本の平均0、標準偏差1、相関0.6にぴったりそろえた100点
var r=H.rng(2877),a=[],b=[],n=100;for(i=0;i<n;i++){var u=Math.sqrt(-2*Math.log(1-r())),v=2*Math.PI*r();a.push(u*Math.cos(v));b.push(u*Math.sin(v))}
function norm(z){var m=0,s=0;z.forEach(function(x){m+=x/n});z.forEach(function(x){s+=(x-m)*(x-m)/n});return z.map(function(x){return(x-m)/Math.sqrt(s)})}
a=norm(a);var c=0;b=norm(b);a.forEach(function(x,i){c+=x*b[i]/n});b=norm(b.map(function(x,i){return x-c*a[i]}));
S.px=a;S.py=b.map(function(x,i){return .6*a[i]+.8*x});
var g=S.g=el('g',{},svg);S.X0=180;S.Y0=154;
S.ex=el('path',{'class':'li',fill:'none','stroke-width':1.2,'stroke-opacity':.7},g);
S.ax=tx(g,348,0,'','A b','end');S.ay=tx(g,0,64,'質量 (g)','B b','start');
S.dots=el('path',{style:'fill:var(--ink)','fill-opacity':.42},g);S.pr=el('path',{'class':'li',fill:'none','stroke-width':.8,'stroke-opacity':.6},g);
S.ln=el('line',{'class':'ld','stroke-width':4,'stroke-linecap':'round'},g);S.ft=el('path',{'class':'fd'},g);
S.t1=tx(g,12,28,'','s','start');S.t2=tx(g,12,52,'','D h','start');
S.w=el('g',{},g);tx(S.w,214,28,'外径','A b','start');tx(S.w,348,28,'質量','B b','end');S.sp=S.split(S.w,214,36,134);
// 場面2の目盛り
S.m=el('g',{},g);tx(S.m,12,282,'この向きの散らばり','s','start');el('rect',{x:160,y:271,width:188,height:14,style:'fill:var(--line)'},S.m);S.mb=el('rect',{x:160,y:271,height:14,'class':'fd'},S.m);S.mx=el('g',{},S.m);el('line',{x1:310.4,x2:310.4,y1:266,y2:290,style:'stroke:var(--ink)','stroke-width':2},S.mx);tx(S.mx,310,262,'最大','b');tx(S.m,348,28,'どちらも標準化した値','s','end');
// 場面3のつまみ
S.k=el('g',{},g);el('line',{x1:70,x2:310,y1:266,y2:266,style:'stroke:var(--line)','stroke-width':6,'stroke-linecap':'round'},S.k);
[['mm',70],['0.01 mm',230],['μm',310]].forEach(function(r){tx(S.k,r[1],290,r[0],'s')});tx(S.k,12,250,'外径の単位','A b','start');S.kn=el('circle',{cy:266,r:9,'class':'fa'},S.k);
// 場面5
S.f=el('g',{},g);[['M180,150V70',188,82,'mm の答え'],['M186,154H336',342,146,'μm の答え']].forEach(function(r,k){el('path',{d:r[0],'class':'ld',fill:'none','stroke-width':2.5,'stroke-dasharray':'5 5'},S.f);S['f'+k]=tx(S.f,k?342:172,k?174:82,r[3],'s','end')});
tx(S.f,180,284,'標準化：どの変数も標準偏差を1にそろえる','b');
// 場面4：3つの指標
var k=S.c=el('g',{},svg);S.ch=tx(k,12,30,'','b','start');tx(k,348,30,'店舗のデータの例','s','end');tx(k,12,54,'ばらつき（分散）全体に占める割合','s','start');
var V=[4e10,9e4,.09],sum=V[0]+V[1]+V[2];S.b=[['売上（円）','標準偏差 200,000'],['来訪数（人）','標準偏差 300'],['CVR（%）','標準偏差 0.3']].map(function(r,i){var y=84+58*i,o={v:V[i]/sum};
tx(k,12,y,r[0],'b','start');tx(k,348,y,r[1],'s','end').setAttribute('class','s');o.sd=k.lastChild;o.s0=r[1];el('rect',{x:12,y:y+9,width:220,height:20,style:'fill:var(--line)','fill-opacity':.6},k);o.r=el('rect',{x:12,y:y+9,height:20,'class':'fd'},k);o.t=tx(k,348,y+26,'','D h','end');return o});
S.cc=tx(k,180,282,'','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,N=S.px.length,set=function(e,a){for(var k in a)e.setAttribute(k,typeof a[k]==='number'?a[k].toFixed(2):a[k])};
op(S.q,1-s(t,5.6,6.1));S.cd.forEach(function(o,k){var a=.7+1.5*k;op(o.g,s(t,a,a+.5));var z=s(t,a+.4,a+1.2),v=Math.pow(Math.cos(o.v.th),2);o.s.set(.5+(v-.5)*z)});op(S.ask,s(t,4,4.5));
var k=t<13.7?2:t<22.8?3:5,on=t<13.7?H.io(t,6.1,6.6,13.3,13.7):t<22.8?H.io(t,13.9,14.4,22.4,22.8):s(t,29.1,29.6);op(S.g,on);op(S.c,H.io(t,22.9,23.4,28.4,28.8));
// 単位（u mm を1とする）。場面2と5は標準化した雲と同じ形
var L=k===3?-3*s(t,15.4,20.8):-2,P=S.pc(Math.pow(10,L)),K=36/Math.max(P.x,P.y),ex=K*P.x,ey=K*P.y,X=S.X0,Y=S.Y0,th=P.th;
if(k===2)th=(135-125*s(t,7.6,10.2)+35*s(t,10.8,12))*Math.PI/180;
var C='a2.4,2.4 0 1 0 4.8,0a2.4,2.4 0 1 0 -4.8,0',d='',f='',p='',cs=Math.cos(th),sn=Math.sin(th);
if(on>0)for(i=0;i<N;i++){var x=X+ex*S.px[i],y=Y-ey*S.py[i];d+='M'+(x-2.4).toFixed(1)+','+y.toFixed(1)+C;
if(k===2){var h=ex*S.px[i]*cs+ey*S.py[i]*sn,fx=X+h*cs,fy=Y-h*sn;f+='M'+(fx-2.4).toFixed(1)+','+fy.toFixed(1)+C;p+='M'+x.toFixed(1)+','+y.toFixed(1)+'L'+fx.toFixed(1)+','+fy.toFixed(1)}}
S.dots.setAttribute('d',d||'M0,0');S.ft.setAttribute('d',f||'M0,0');S.pr.setAttribute('d',p||'M0,0');op(S.ft,k===2?1:0);op(S.pr,k===2?1:0);
var R=104;set(S.ln,{x1:X-R*cs,y1:Y+R*sn,x2:X+R*cs,y2:Y-R*sn});S.ln.setAttribute('stroke-opacity',k===2?.35:1);
S.ex.setAttribute('d','M'+(X-150)+','+Y+'H'+(X+168)+'M'+X+','+(Y-94)+'V'+(Y+92));
S.ax.setAttribute('y',k===3?Y+20:Y-8);S.ay.setAttribute('x',X-(k===3?70:44));S.ay.setAttribute('y',k===5?-20:66);
S.ax.textContent=k===3?'外径':k===2?'外径':'';S.ay.textContent=k===3?'質量':'質量';op(S.ay,k===5?0:1);
var q=k===2?(1+.6*Math.sin(2*th))/2:P.p;
S.t1.textContent=k===2?'全体に占める割合':'第1主成分の寄与率';S.t2.textContent=k===2?Math.round(100*q)+'%':S.fmt(q);
op(S.w,k===2?0:1);S.sp.set(cs*cs);op(S.m,k===2?1:0);S.mb.setAttribute('width',(188*q).toFixed(1));op(S.mx,s(t,12.1,12.5));
op(S.k,k===3?1:0);S.kn.setAttribute('cx',(70-80*L).toFixed(1));op(S.f,k===5?s(t,29.8,30.4):0);
// 指標
var z=s(t,26,27);S.ch.textContent=z<.5?'そのまま入れる':'標準化してから入れる';
S.b.forEach(function(o,j){var v=(o.v+(1/3-o.v)*z)*s(t,23.5,24.3);o.r.setAttribute('width',Math.max(0,220*v).toFixed(1));o.t.textContent=z<.01?(j?'ほぼ0':'ほぼ100%'):Math.round(100*v)+'%';op(o.t,z<.01?1:s(z,.97,1));o.sd.textContent=z<.5?o.s0:'標準偏差 1'});
S.cc.textContent=z<.5?'第1主成分 ≒ 売上':'3つを同じ重さで扱える'}});
/* aria: 約33秒のアニメーション。3項目の相関を0.4から0へ下げると共通の原因の割合は40%から0%になるのに、第1主成分の寄与率は60%から33%までしか下がらない。相関の表の対角線にだけ乗る項目ごとの事情が、9マスにならされて上乗せされるため。項目を増やすと上乗せは薄まり40%に近づく。 */
Teaser.start({day:268,bounds:[0,5.2,13.6,21.6,28.6,33],gate:4.8,
captions:[
'3項目の採点は、どの2つも相関0.4で、<span class="D">第1主成分の寄与率は60%</span>。共通の出来ばえが6割を決めている？',
'<span class="A">共通の原因</span>が1つなら、その分は40%。相関を0まで下げても、<span class="D">第1主成分</span>は33%も残る。',
'相関の表では、<span class="B">項目ごとの事情</span>は対角線にだけ乗る。<span class="D">第1主成分</span>はそれも9マスにならして数える。',
'項目を増やすと<span class="B">対角線</span>の割合が減り、<span class="D">第1主成分</span>は<span class="A">共通の原因</span>の40%に近づく。',
'<span class="D">主成分分析</span>は<b>ばらつき</b>を要約し、<span class="A">因子分析</span>は<b>相関</b>を説明する。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k,nm=['光沢','なめらかさ','色むら'];
// 場面1
var q=S.q=el('g',{},svg),P=[[180,48],[92,142],[268,142]];
S.ed=[[0,1,116,92],[0,2,244,92],[1,2,180,132]].map(function(e){var g=el('g',{},q);el('line',{x1:P[e[0]][0],y1:P[e[0]][1],x2:P[e[1]][0],y2:P[e[1]][1],'class':'li','stroke-width':2.5},g);tx(g,e[2],e[3],'0.4','b');return g});
P.forEach(function(p,i){el('circle',{cx:p[0],cy:p[1],r:9,style:'fill:var(--sub)'},q);tx(q,p[0]+(i?0:18),p[1]+(i?28:5),nm[i],'b',i?'middle':'start')});tx(q,10,28,'採点の相関','s','start');
S.q2=el('g',{},q);tx(S.q2,10,206,'第1主成分の寄与率','D b','start');tx(S.q2,350,234,'60%','D h','end');
el('rect',{x:10,y:216,width:280,height:20,rx:4,style:'fill:var(--line)'},S.q2);S.q3=el('rect',{x:10,y:216,height:20,rx:4,'class':'fd'},S.q2);
S.q4=tx(q,180,280,'共通の出来ばえが60%？','h');
// 場面2：平均0・分散1・互いに無相関にそろえた f, e1, e2, e3 から採点を作る
var N=24,r=H.rng(12),V=[];for(k=0;k<4;k++){var v=[],m=0,s=0;for(i=0;i<N;i++)v.push(Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()));
 v.forEach(function(x){m+=x/N});v=v.map(function(x){return x-m});V.forEach(function(u){var c=0;u.forEach(function(x,i){c+=x*v[i]/N});v=v.map(function(x,i){return x-c*u[i]})});v.forEach(function(x){s+=x*x/N});V.push(v.map(function(x){return x/Math.sqrt(s)}))}
S.V=V;S.N=N;var c=S.c=el('g',{},svg);tx(c,10,22,'24個の製品の採点','s','start');tx(c,350,22,'共通の原因の分','A','end');
S.row=nm.map(function(n,i){var y=52+42*i;tx(c,10,y+5,n,'b','start');return{y:y,x:el('path',{'class':'li',fill:'none','stroke-width':1.8,'stroke-linejoin':'round'},c),f:el('path',{'class':'la',fill:'none','stroke-width':3,'stroke-linejoin':'round'},c)}});
tx(c,10,182,'2項目の相関','b','start');S.rv=tx(c,350,184,'','h','end');el('line',{x1:112,x2:276,y1:177,y2:177,'class':'li','stroke-width':4,'stroke-linecap':'round','stroke-opacity':.4},c);S.kb=el('circle',{cy:177,r:9,style:'fill:var(--ink)'},c);
S.bar=[['共通の原因が決める割合','A','a',214],['第1主成分の寄与率','D','d',262]].map(function(z){tx(c,10,z[3],z[0],z[1]+' b','start');el('rect',{x:10,y:z[3]+8,width:280,height:18,rx:4,style:'fill:var(--line)'},c);
 return{r:el('rect',{x:10,y:z[3]+8,height:18,rx:4,'class':'f'+z[2]},c),t:tx(c,350,z[3]+24,'',z[1]+' h','end')}});
// 場面3：3×3の相関の表。塗りの高さ＝値
var g=S.g=el('g',{},svg),W=60,G=66,X0=94,Y0=36;S.W=W;
nm.forEach(function(n,i){tx(g,X0+G*i+30,28,n,'s');tx(g,X0-8,Y0+G*i+35,n,'s','end')});
S.cb=[];S.sl=[];S.ct=[];
for(i=0;i<3;i++)for(j=0;j<3;j++){var x=X0+G*j,y=Y0+G*i;el('rect',{x:x,y:y,width:W,height:W,style:'fill:var(--line)','fill-opacity':.55},g);S.cb.push(el('rect',{x:x,y:y+W*.6,width:W,height:W*.4,'class':'fa','fill-opacity':.55},g))}
// 対角線の上乗せ0.6を、0.2ずつ3枚に分けて、同じ行の3マスへ配る
for(i=0;i<3;i++){var o=[i,(i+1)%3,(i+2)%3];for(k=0;k<3;k++)S.sl.push({k:k,x0:X0+G*i,x1:X0+G*o[k],y0:Y0+G*i+W*(.4-.2*k),y1:Y0+G*i+W*.4,e:el('rect',{width:W,height:W*.2,'class':'fb','fill-opacity':.7},g)})}
for(i=0;i<3;i++)for(j=0;j<3;j++)S.ct.push({d:i==j,e:tx(g,X0+G*j+30,Y0+G*i+53,'0.4','b')});
S.up=[0,1,2].map(function(i){return tx(g,X0+G*i+30,Y0+G*i+23,'0.6','b')});
S.lv=el('path',{d:[0,1,2].map(function(i){return'M'+(X0-3)+','+(Y0+G*i+W*.4)+'H'+(X0+2*G+W+3)}).join(''),'class':'ld','stroke-width':3},g);
S.n1=tx(g,180,258,'もとの分散1 ＝ 0.4 ＋ 0.6','b');S.n2=el('g',{},g);tx(S.n2,180,258,'9マスの平均 0.4＋0.6÷3 ＝ 0.6','b');tx(S.n2,180,284,'第1主成分の寄与率 60%','D h');
// 場面4：項目を増やす
var h=S.h=el('g',{},svg);S.gd=[3,5,10,20].map(function(p){var a=el('g',{},h),L=176,u=L/p,w=u*.9,d=['','',''],i,j;
 for(i=0;i<p;i++)for(j=0;j<p;j++){var x=92+u*j,y=34+u*i,B=function(z,h){return'M'+x.toFixed(1)+','+z.toFixed(1)+'h'+w.toFixed(1)+'v'+h.toFixed(1)+'h'+(-w).toFixed(1)+'z'};d[0]+=B(y,w);d[1]+=B(y+.6*w,.4*w);if(i==j)d[2]+=B(y,.6*w)}
 el('path',{d:d[0],style:'fill:var(--line)','fill-opacity':.55},a);el('path',{d:d[1],'class':'fa','fill-opacity':.55},a);el('path',{d:d[2],'class':'fb','fill-opacity':.8},a);tx(a,10,60,p+'項目','h','start');return a});
el('rect',{x:10,y:254,width:280,height:22,style:'fill:var(--line)'},h);el('rect',{x:10,y:254,width:112,height:22,'class':'fa'},h);S.gx=el('rect',{x:122,y:254,height:22,'class':'fb'},h);
S.gl=el('line',{y1:248,y2:282,'class':'ld','stroke-width':4},h);S.gt=tx(h,350,273,'','D h','end');tx(h,10,243,'第1主成分の寄与率','D b','start');tx(h,66,293,'共通の原因 40%','A');tx(h,350,243,'どの2項目の相関も0.4のまま','s','end');
// 場面5
var e=S.e=el('g',{},svg);S.e2=[];[[24,'主成分分析','D','寄与率 60%','表の全部をならす','d'],[200,'因子分析','A','共通の原因 40%','対角線以外を説明','a']].forEach(function(z,n){var a=el('g',{},e);S.e2.push(a);tx(a,z[0]+68,44,z[1],z[2]+' h');
 for(i=0;i<3;i++)for(j=0;j<3;j++){var x=z[0]+46*j,y=66+46*i,D=i==j;
 if(n&&D){el('rect',{x:x+1,y:y+1,width:42,height:42,fill:'none','class':'li','stroke-width':1.2,'stroke-dasharray':'3 4'},a);continue}
 el('rect',{x:x,y:y,width:44,height:44,style:'fill:var(--line)','fill-opacity':.55},a);el('rect',{x:x,y:y+26.4,width:44,height:17.6,'class':'fa','fill-opacity':.55},a);if(D)el('rect',{x:x,y:y,width:44,height:26.4,'class':'fb','fill-opacity':.7},a)}
 if(!n)el('rect',{x:z[0]-5,y:61,width:146,height:146,'class':'ld',fill:'none','stroke-width':3,rx:4},a);
 tx(a,z[0]+68,238,z[3],z[2]+' h');tx(a,z[0]+68,262,z[4],'')});
tx(e,180,290,'3項目、どの2つも相関0.4の場合','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,k;
op(S.q,1-s(t,5,5.4));op(S.c,io(t,5.4,5.9,13.4,13.8));op(S.g,io(t,13.8,14.3,21.4,21.8));op(S.h,io(t,21.8,22.3,28.4,28.8));op(S.e,s(t,28.8,29.3));
S.ed.forEach(function(e,i){op(e,s(t,.3+.4*i,.8+.4*i))});op(S.q2,s(t,1.7,2.1));S.q3.setAttribute('width',168*s(t,2,3));op(S.q4,s(t,3.2,3.8));
if(t>5&&t<14){
var r=.4*(1-s(t,7.6,10.2)+s(t,11.4,12.6)),a=Math.sqrt(r),b=Math.sqrt(1-r),X=function(i){return(94+i*11.1).toFixed(1)};
S.row.forEach(function(o,j){var d='',f='';for(i=0;i<S.N;i++){d+=(i?'L':'M')+X(i)+','+(o.y-8*(a*S.V[0][i]+b*S.V[j+1][i])).toFixed(1);f+=(i?'L':'M')+X(i)+','+(o.y-8*a*S.V[0][i]).toFixed(1)}o.x.setAttribute('d',d);o.f.setAttribute('d',f)});
S.rv.textContent=r.toFixed(2);S.kb.setAttribute('cx',112+164*r/.4);
[r,(1+2*r)/3].forEach(function(v,i){S.bar[i].r.setAttribute('width',280*v);S.bar[i].t.textContent=Math.round(100*v)+'%'})}
if(t>13.4&&t<22){
var u=s(t,14.4,15);S.sl.forEach(function(o){var z=o.k?s(t,16.6+.8*(o.k-1),17.7+.8*(o.k-1)):0,h=s(z,0,.75),v=s(z,.6,1);o.e.setAttribute('x',o.x0+(o.x1-o.x0)*h);o.e.setAttribute('y',o.y0+(o.y1-o.y0)*v);op(o.e,u)});
S.up.forEach(function(e){op(e,u*(1-s(t,16.3,16.7)))});op(S.n1,io(t,14.8,15.3,16.2,16.6));op(S.lv,s(t,18.6,19.1));op(S.n2,s(t,19,19.6))}
if(t>21.4&&t<29){
var T=[22.9,24.3,25.7],w=T.map(function(x){return s(t,x,x+.5)});S.gd.forEach(function(g,i){op(g,(i?w[i-1]:1)*(i<3?1-w[i]:1))});
var p=3+2*w[0]+5*w[1]+10*w[2],m=.6/p;S.gx.setAttribute('width',280*m);S.gl.setAttribute('x1',122+280*m);S.gl.setAttribute('x2',122+280*m);S.gt.textContent=Math.round(100*(.4+m))+'%'}
op(S.e2[0],s(t,28.9,29.5));op(S.e2[1],s(t,29.8,30.5))}});
/* aria: 約34秒のアニメーション。良品と軸受不良の点の雲に引いた境界線を回すと、誤判別は電流だけの31%から下がり、斜めの線で10%になり、回転数だけでは38%に上がる。電圧のゆれは両方の点を境界線に沿って動かすだけなので、引き算で消える。不良のずれがゆれと同じ向きなら、組み合わせても30%までしか下がらない。 */
Teaser.start({day:269,bounds:[0,5.2,14.4,22.4,30,34],gate:4.8,
captions:[
'<span class="D">軸受不良</span>を見分けたい。電流だけなら31%、回転数だけなら38%を間違える。2つを合わせると？',
'境界線を回していくと、誤りが急に減る向きがある。斜めに切れば<b>10%</b>。',
'電圧がゆれると、2つは一緒に上下する。点は境界線に<b>沿って</b>動くだけなので、誤りは増えない。',
'同じ大きさのずれでも、<span class="D">不良</span>がふだんのゆれと<b>同じ向き</b>なら、組み合わせてもほとんど得をしない。',
'変数の値打ちは、単独の成績では決まらない。<b>ふだんのゆれに逆らうずれ</b>は、合わせると見える。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
S.Phi=function(z){var a=Math.abs(z),t=1/(1+.2316419*a),p=.3989423*Math.exp(-a*a/2)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-p:p};
// 場面1：1つずつの分布。間を1.0倍と0.6倍だけ離す
var q=S.q=el('g',{},svg),U=34;S.one=[['消費電流',1,102,'31%を間違える'],['回転数',-.6,210,'38%を間違える']].map(function(z){var g=el('g',{},q),y=z[2],m=180,n=function(c){return function(x){var v=(x-m)/U-c;return y-58*Math.exp(-v*v/2)}},a=z[1]/2;
 [[-a,'a'],[a,'d']].forEach(function(r){el('path',{d:H.curve(n(r[0]),40,320,80)+'V'+y+'H40z','class':'f'+r[1]+' l'+r[1],'fill-opacity':.2,'stroke-width':2},g)});
 el('line',{x1:10,x2:350,y1:y,y2:y,'class':'li','stroke-width':1.3},g);el('line',{x1:m,x2:m,y1:y-70,y2:y+6,'class':'li','stroke-width':2.5},g);
 tx(g,10,y-52,z[0],'b','start');if(z[1]>0){tx(g,118,y-60,'良品','A b','end');tx(g,242,y-60,'軸受不良','D b','start')}
 return{g:g,t:tx(g,m,y+22,z[3],'b')}});
S.ask=tx(q,180,264,'2つを組み合わせたら何%？','h');tx(q,180,288,'良品と軸受不良が半々のとき','s');
// 平面：1標準偏差＝39px。良品の中心と不良の中心の中点が (cx,cy)
S.K=39;S.cx=180;S.cy=136;var g=S.g=el('g',{},svg);
S.fr=el('path',{d:'M50,16V256H310',fill:'none','class':'li','stroke-width':1.3},g);tx(g,310,274,'消費電流 →','','end');tx(g,44,28,'↑','','end');tx(g,44,46,'回転','','end');tx(g,44,62,'数','','end');
S.bd=el('line',{'class':'li','stroke-width':4,'stroke-linecap':'round'},g);
// 平均0・分散1・互いに無相関にそろえた電圧 v と固有のゆれ e1,e2（各群70点）
var N=70;function grp(r){var V=[];for(k=0;k<3;k++){var v=[],m=0,s=0;for(i=0;i<N;i++)v.push(Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()));v.forEach(function(x){m+=x/N});v=v.map(function(x){return x-m});
 V.forEach(function(u){var c=0;u.forEach(function(x,i){c+=x*v[i]/N});v=v.map(function(x,i){return x-c*u[i]})});v.forEach(function(x){s+=x*x/N});V.push(v.map(function(x){return x/Math.sqrt(s)}))}return V}
S.N=N;S.G=[grp(H.rng(3)),grp(H.rng(4))];S.pt=['a','d'].map(function(c){return el('path',{'class':'l'+c,fill:'none','stroke-width':6,'stroke-linecap':'round','stroke-opacity':.75},g)});
S.ms=el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':1.6},g);
S.ea=el('ellipse',{'class':'la fa','fill-opacity':.14,'stroke-width':2.5},g);S.eb=el('ellipse',{'class':'ld fd','fill-opacity':.14,'stroke-width':2.5},g);
S.ca=el('circle',{r:6,'class':'fa'},g);S.cb=el('circle',{r:6,'class':'fd'},g);S.ar=H.arrow(g,'d');
S.la=tx(g,64,84,'良品','A b','start');S.lb=tx(g,310,232,'軸受不良','D b','end');
S.er=tx(g,64,34,'','h','start');S.wh=tx(g,64,54,'','b','start');S.rg=tx(g,180,292,'○ ＝ 間違えた製品（各群70台）','s');
// 場面3：電圧のつまみと2つの誤り
var v=S.v=el('g',{},g);S.vv=tx(v,10,292,'電圧のゆれ','b','start');el('line',{x1:104,x2:200,y1:287,y2:287,'class':'li','stroke-width':4,'stroke-linecap':'round','stroke-opacity':.4},v);S.kb=el('circle',{cy:287,r:8,style:'fill:var(--ink)'},v);
S.v1=tx(v,64,34,'','b','start');S.v2=tx(v,64,56,'','b','start');S.ve=el('line',{x1:180,x2:180,y1:66,y2:256,'class':'li','stroke-width':2,'stroke-dasharray':'5 5'},v);
S.cur=tx(g,310,204,'電流だけなら 31%','b','end');
S.f=el('g',{},g);tx(S.f,350,212,'電流だけ 31%','','end');tx(S.f,350,234,'回転数だけ 38%','','end');S.f1=tx(S.f,64,34,'合わせて 10%','h','start');
S.sw=el('g',{},g);S.s1=H.arrow(S.sw,'i');S.s2=H.arrow(S.sw,'i');[S.s1,S.s2].forEach(function(a){a.g.lastChild.setAttribute('style','fill:var(--sub)')});tx(S.sw,350,166,'ふだんのゆれ','','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,K=S.K,cx=S.cx,cy=S.cy,i,j;
op(S.q,1-s(t,5,5.4));S.one.forEach(function(o,i){op(o.g,s(t,.2+1.3*i,.8+1.3*i));op(o.t,s(t,1+1.3*i,1.5+1.3*i))});op(S.ask,s(t,3.4,4));
op(S.g,s(t,5.4,5.9)*(t<30.1?1-s(t,29.8,30.1):s(t,30.1,30.6)));if(t<5)return;
// 不良のずれ dy、電圧のゆれの大きさ a（1がふだん）
var s3=io(t,14.3,14.8,22.2,22.6),s4=io(t,22.6,23.1,29.8,30.1),s5=t<30.1?0:1,dy=-.6+1.2*(t<30.1?s(t,24.4,27.2):0),a=1-s(t,14.8,15.8)+s(t,17,19.6);
var V=.8*a*a,v=V+.2; // 分散、共分散 V
// 境界の法線 w の向き
var best=Math.atan2(-V+v*dy,v-V*dy),b0=Math.atan2(-V-v*.6,v+V*.6),th=best;
if(t<14.4)th=b0*s(t,7,8.8)+(-Math.PI/2-b0)*s(t,9.6,11.2)-(-Math.PI/2-b0)*s(t,12,13.2);
if(t>=14.4&&t<22.5)th=b0+(-Math.PI/4-b0)*s(t,14.4,15);
var w=[Math.cos(th),Math.sin(th)],d=Math.abs(w[0]+w[1]*dy),sd=Math.sqrt(v*(w[0]*w[0]+w[1]*w[1])+2*V*w[0]*w[1]),e=S.Phi(-d/2/sd);
// 点
var P=['',''],M='',r=Math.sqrt(.8)*a,o=Math.sqrt(.2);
for(j=0;j<2;j++)for(i=0;i<S.N;i++){var G=S.G[j],x=(j-.5)+r*G[0][i]+o*G[1][i],y=(j-.5)*dy+r*G[0][i]+o*G[2][i],X=cx+K*x,Y=cy-K*y;if(X<54||X>330||Y<14||Y>252)continue;P[j]+='M'+X.toFixed(1)+','+Y.toFixed(1)+'h0';
 if((w[0]*x+w[1]*y>0)!=(j==1))M+='M'+(X-5.5).toFixed(1)+','+Y.toFixed(1)+'a5.5,5.5 0 1 0 11,0a5.5,5.5 0 1 0 -11,0'}
S.pt[0].setAttribute('d',P[0]);S.pt[1].setAttribute('d',P[1]);S.ms.setAttribute('d',M||'M0,0');var pd=1-.8*s5-.5*s4;op(S.pt[0],pd);op(S.pt[1],pd);op(S.ms,(1-s5)*s(t,6.2,6.8)*(1-.55*s4));
// 境界線（枠の中で切る）
var u=[-w[1],w[0]],L=Math.min(118/Math.max(Math.abs(u[1]),.001),128/Math.max(Math.abs(u[0]),.001))/1;
S.bd.setAttribute('x1',cx-L*u[0]);S.bd.setAttribute('y1',cy+L*u[1]);S.bd.setAttribute('x2',cx+L*u[0]);S.bd.setAttribute('y2',cy-L*u[1]);op(S.bd,s(t,6,6.5));
// 中心と楕円（まとめ）、ずれの矢印
var ax=cx-K/2,ay=cy+K*dy/2,bx=cx+K/2,by=cy-K*dy/2;
S.ca.setAttribute('cx',ax);S.ca.setAttribute('cy',ay);S.cb.setAttribute('cx',bx);S.cb.setAttribute('cy',by);op(S.ca,s5);op(S.cb,s5);
[[S.ea,ax,ay],[S.eb,bx,by]].forEach(function(z){z[0].setAttribute('rx',1.269*K*Math.sqrt(1.8));z[0].setAttribute('ry',1.269*K*Math.sqrt(.2));z[0].setAttribute('transform','translate('+z[1].toFixed(1)+' '+z[2].toFixed(1)+') rotate(-45)');op(z[0],s5)});
S.ar.set(ax,ay,bx,by);op(S.ar.g,Math.max(s4,s5));
op(S.la,s(t,5.8,6.3)*(1-s5));op(S.lb,s(t,5.8,6.3)*(1-s5));op(S.cur,io(t,27.2,27.7,29.7,30));
// 読み
S.er.textContent='誤り '+Math.round(100*e)+'%';op(S.er,s(t,6,6.5)*(1-s3)*(1-s5));
S.wh.textContent=t>22.4?(dy<-.3?'ゆれと逆向きのずれ':dy>.3?'同じ向きのずれ':''):th>-.06?'電流だけで切る':th<-1.5?'回転数だけで切る':'両方を使って切る';op(S.wh,s(t,6,6.5)*(1-s3)*(1-s5));op(S.rg,s(t,6.4,6.9)*(1-s3)*(1-s5));
op(S.v,s3);S.kb.setAttribute('cx',104+96*a);S.v1.textContent='電流だけ '+Math.round(100*S.Phi(-.5/Math.sqrt(v)))+'%';S.v2.textContent='斜めの線 '+Math.round(100*e)+'%';
op(S.f,s(t,30.6,31.2));
var z=s(t,31,31.8)*46;S.s1.set(304,104,304+z*.7,104-z*.7);S.s2.set(304,104,304-z*.7,104+z*.7);op(S.sw,s(t,31,31.5))}});
/* aria: 約33秒のアニメーション。ずれのない工程で10個×5項目を測って統計量T²を求めることを100回くり返すと、基準11.07を41回が超え、基準を45.5まで動かすと5回になる。2つの穴のずれを写す軸を回すとt²が変わり、間隔に近い向きで最大の11.6になって、これがT²。項目を9つに増やすと誤報は94%。今回の30以上の値は、ずれがなくても約1割出る。 */
Teaser.start({day:270,bounds:[0,5,14,23,28.4,33.4],gate:4.6,
captions:[
'試作品10個で<b>5つの寸法</b>を測り、図面からのずれを<span class="D">T²</span>にまとめると30。基準11.07の2.7倍。ずれている？',
'<b>ずれのない工程</b>でも、10個ずつ測ると100回中<b>41回</b>が基準を超える。5回に抑える基準は<b>45.5</b>。',
'<span class="D">T²</span>は、寸法の混ぜ方の中で<b>最大の t²</b>。ばらつきがたまたま小さく見える向きも拾うぶん、基準も高くなる。',
'項目が増えると、試せる混ぜ方も増える。10個のデータで9項目なら、χ²の基準での<span class="D">誤報は94%</span>。',
'10個で5項目なら、正しい基準は<b>45.5</b>。<span class="D">30以上</span>は、ずれがなくても<b>約1割</b>出る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,G=function(){return el('g',{},svg)},i,X=S.X=function(v){return 24+4.9*v},Y0=250;
// 場面1・2・5：T² の軸。chi=共分散行列が既知のときの χ²₅、ff=10個から推定したときの分布（9×F(5,5)）
var chi=function(v){return Math.pow(v,1.5)*Math.exp(-v/2)/7.5199},ff=function(v){v/=9;return 13.5812*Math.pow(v,1.5)*Math.pow(1+v,-5)/9},cv=function(f,a,b){return H.curve(function(x){return Y0-900*f(Math.max(0,(x-24)/4.9))},X(a),X(b),110)};
S.ax=G();el('line',{x1:X(0),x2:X(66),y1:Y0,y2:Y0,'class':'li','stroke-width':1.5},S.ax);[0,20,40,60].forEach(function(v){el('line',{x1:X(v),x2:X(v),y1:Y0,y2:Y0+5,'class':'li','stroke-width':1.5},S.ax);tx(S.ax,X(v),Y0+20,v,'s')});
S.c1=G();el('path',{d:cv(chi,0,66)+'L'+X(0)+','+Y0+'z',style:'fill:var(--line)','fill-opacity':.55},S.c1);el('path',{d:cv(chi,0,66),fill:'none','class':'li','stroke-width':2.5},S.c1);
S.c2=G();el('path',{d:cv(ff,30,66)+'L'+X(66)+','+Y0+'L'+X(30)+','+Y0+'z','class':'fd','fill-opacity':.55},S.c2);el('path',{d:cv(ff,0,66),fill:'none','class':'ld','stroke-width':3},S.c2);
S.th=G();S.tl=el('line',{y1:92,y2:Y0,'class':'li','stroke-width':2,'stroke-dasharray':'5 4'},S.th);S.tt=tx(S.th,0,84,'','b');
S.me=G();el('line',{x1:X(30),x2:X(30),y1:178,y2:Y0,'class':'ld','stroke-width':3},S.me);el('circle',{cx:X(30),cy:Y0,r:7,'class':'fd'},S.me);S.mt=tx(S.me,X(30),168,'T² ＝ 30','D h');
S.q=G();tx(S.q,180,40,'共分散行列がわかっている場合の T² の分布','s');S.q2=el('g',{},S.q);tx(S.q2,256,112,'基準の2.7倍。','b');tx(S.q2,256,134,'図面からずれている？','b');
// 場面2：ずれのない標本100組の T²（10個×5項目の標準正規乱数から計算ずみ）
var T='9.7 6.9 14.8 104.4 11.5 2.2 5.1 2.5 32.6 8.7 18.1 9.8 2.7 91.7 4.8 8.4 22.6 6.1 16.2 3.3 32.9 23.6 5 6.3 12.1 8.4 23.6 5.4 536 21.1 9.1 6.6 8.5 27.8 9 11.4 3.3 27 14.3 10.5 19.1 9.5 5.7 10.6 5.1 10.5 10.6 11.6 2.4 1.6 4.6 4.1 12.4 14.4 6 2 4.3 7.4 7.7 3.8 10.5 12.8 16.1 3.5 8.2 12.2 4.5 6 9.7 .7 1.8 8.4 6.4 15.8 4.7 17.4 6 84.4 3.6 14.7 36.8 22.4 40.5 2.7 18.4 14.9 24.9 16.2 5.5 13.1 7.5 38 6.2 12.6 7.3 12.7 5.1 4.5 64.1 7.1'.split(' ').map(Number),n={},w=11.0705/4;
S.s=G();S.dt=T.map(function(v,k){var b=Math.floor(Math.min(v,61)/w);n[b]=(n[b]||0)+1;return{v:v,a:6+.045*k,y:Y0-5-8.6*(n[b]-1),e:el('circle',{cx:X((b+.5)*w),r:4.1},S.s)}});
tx(S.s,180,28,'ずれのない工程で「10個×5項目」を100回','s');S.ct=tx(S.s,352,130,'','D h','end');tx(S.s,352,152,'が基準を超えた','b','end');tx(S.s,X(62.3),Y0+36,'60以上','s');
// 場面3：穴 A,B のずれ10個。軸の向き θ ごとの t²
var P=[[4,3],[2,0],[2,2],[2,2],[-2,-5],[6,-2],[-1,-6],[4,1],[6,-1],[-3,-4]],g=S.g=G(),cx=S.cx=98,cy=S.cy=152,k=S.k=11.5;S.P=P;
S.t2=function(a){var c=Math.cos(a),s=Math.sin(a);return 10*Math.pow(2*c-s,2)/(10+12*c*s)};S.mx=Math.PI-Math.atan(22/26);
tx(g,180,28,'試作品10個の、穴 A・B の位置のずれ','s');
el('line',{x1:cx-84,x2:cx+84,y1:cy,y2:cy,style:'stroke:var(--line)','stroke-width':1.5},g);el('line',{x1:cx,x2:cx,y1:cy-84,y2:cy+84,style:'stroke:var(--line)','stroke-width':1.5},g);
tx(g,cx,258,'→ A のずれ','A');tx(g,8,62,'↑ B のずれ','B','start');
S.pj=el('path',{fill:'none','class':'ld','stroke-width':1.2,'stroke-opacity':.6},g);S.rl=el('line',{'class':'ld','stroke-width':3,'stroke-linecap':'round'},g);
P.forEach(function(p){el('circle',{cx:cx+k*p[0],cy:cy-k*p[1],r:4.5,style:'fill:var(--ink)','fill-opacity':.75},g)});
S.ft=P.map(function(){return el('circle',{r:3.4,'class':'fd'},g)});
S.XR=function(a){return 212+132*a/Math.PI};S.YR=function(v){return 236-12.5*v};
el('line',{x1:208,x2:350,y1:236,y2:236,'class':'li','stroke-width':1.5},g);[[0,'A','A b'],[.5,'B','B b'],[.75,'A−B','b'],[1,'A','A b']].forEach(function(o){tx(g,S.XR(o[0]*Math.PI),254,o[1],o[2])});tx(g,280,274,'軸の向き','s');
S.g1=el('g',{},g);el('line',{x1:208,x2:350,y1:S.YR(5.12),y2:S.YR(5.12),'class':'li','stroke-width':1.6,'stroke-dasharray':'4 4'},S.g1);tx(S.g1,210,S.YR(5.12)-6,'1方向なら 5.1','s','start');
S.g2=el('g',{},g);S.l2=el('line',{x1:208,x2:350,'class':'li','stroke-width':2.4},S.g2);S.l2t=tx(S.g2,210,S.YR(10.03)-7,'選ぶなら 10.0','b','start');
S.tr=el('path',{fill:'none','class':'ld','stroke-width':3},g);S.td=el('circle',{r:6,'class':'fd'},g);S.tv=tx(g,280,62,'','D h');S.fd=tx(g,180,292,'最大の向きは、ほぼ A−B（穴の間隔のずれ）','b');
// 場面4：χ²_p の5%点と比べたときの誤報率
var f=S.f=G();S.r=[8.16,12.99,19.89,29.3,41.29,55.37,70.25,83.97,94.36];var r2=[5.28,5.62,6,6.43,6.91,7.44,8.02,8.67,9.38];
S.XF=function(p){return 56+33*(p-1)};S.YF=function(v){return 240-1.75*v};
[0,50,100].forEach(function(v){el('line',{x1:48,x2:328,y1:S.YF(v),y2:S.YF(v),style:'stroke:var(--line)','stroke-width':1.5},f);tx(f,42,S.YF(v)+4,v+'%','s','end')});
for(i=1;i<10;i++)tx(f,S.XF(i),258,i,i==5?'b':'s');tx(f,188,280,'測る項目の数（基準は、その数の χ² の5%点）','s');tx(f,8,30,'ずれがないのに基準を超える割合','b','start');
el('line',{x1:48,x2:328,y1:S.YF(5),y2:S.YF(5),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},f);tx(f,333,S.YF(5)+5,'5%','s','start');
S.f2=el('g',{},f);el('path',{d:'M'+r2.map(function(v,i){return S.XF(i+1)+','+S.YF(v)}).join('L'),fill:'none',style:'stroke:var(--ink)','stroke-width':2.5},S.f2);tx(S.f2,326,206,'100個なら 9%','b','end');
S.fp=el('path',{fill:'none','class':'ld','stroke-width':3.5},f);S.fc=S.r.map(function(v,i){return el('circle',{cx:S.XF(i+1),cy:S.YF(v),r:5,'class':'fd'},f)});
S.fv=tx(f,64,100,'','D h','start');tx(f,64,122,'データは10個','','start');
// 場面5
S.e=G();tx(S.e,352,206,'30以上 10.6%','D b','end');[[34,'ld','共分散行列も同じ10個から推定','D b'],[56,'li','共分散行列がわかっている','s']].forEach(function(o){el('line',{x1:78,x2:104,y1:o[0]-5,y2:o[0]-5,'class':o[1],'stroke-width':3},S.e);tx(S.e,112,o[0],o[2],o[3],'start')});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,A=function(e,k,v){e.setAttribute(k,v.toFixed(2))},X=S.X,i;
var o12=1-s(t,13.6,14),e5=s(t,28.6,29.2);
op(S.ax,o12+e5);op(S.c1,s(t,.2,.8)*(1-s(t,5,5.5))+e5);op(S.c2,s(t,29.3,30));op(S.e,s(t,29.6,30.2));
op(S.me,s(t,1.8,2.4)*(1-s(t,5,5.5))+s(t,30.2,30.8));op(S.q,s(t,.3,.9)*(1-s(t,5,5.4)));op(S.q2,s(t,3,3.6));
var c=t<20?11.07+34.38*s(t,11.2,12.7):11.07+34.38*s(t,30.6,31.8),tx=X(c);A(S.tl,'x1',tx);A(S.tl,'x2',tx);A(S.tt,'x',Math.max(tx,62));
S.tt.textContent='基準 '+(c<11.08?'11.07':c.toFixed(1));op(S.th,s(t,1,1.6)*o12+e5);
op(S.s,s(t,5.4,5.9)*o12);
if(t<14.1){var n=0;S.dt.forEach(function(d){var u=s(t,d.a,d.a+.55),on=d.v>c;A(d.e,'cy',98+(d.y-98)*u);op(d.e,s(t,d.a,d.a+.15));if(u>.98&&on)n++;d.e.setAttribute('class',on?'fd':'');d.e.setAttribute('style',on?'':'fill:var(--sub)')});S.ct.textContent=n+'回'}
// 軸を回す
op(S.g,H.io(t,14.1,14.6,22.6,23));
if(t>14&&t<23){var pi=Math.PI,sw=pi*s(t,15.2,19),a=sw-(pi-S.mx)*s(t,19.3,20.2),ca=Math.cos(a),sa=Math.sin(a),d='',q=S.k;
A(S.rl,'x1',S.cx-88*ca);A(S.rl,'y1',S.cy+88*sa);A(S.rl,'x2',S.cx+88*ca);A(S.rl,'y2',S.cy-88*sa);
S.P.forEach(function(p,j){var m=p[0]*ca+p[1]*sa,x=S.cx+q*m*ca,y=S.cy-q*m*sa;A(S.ft[j],'cx',x);A(S.ft[j],'cy',y);d+='M'+(S.cx+q*p[0])+','+(S.cy-q*p[1])+'L'+x.toFixed(1)+','+y.toFixed(1)});S.pj.setAttribute('d',d);
S.tr.setAttribute('d',H.curve(function(x){return S.YR(S.t2((x-212)/132*pi))},212,S.XR(sw)+.01,60));A(S.td,'cx',S.XR(a));A(S.td,'cy',S.YR(S.t2(a)));
var fin=t>20.2;S.tv.textContent=(fin?'T² ＝ 最大の t² ＝ ':'t² ＝ ')+S.t2(a).toFixed(1);A(S.tv,'x',fin?238:280);op(S.fd,s(t,20.2,20.8));
var r=s(t,20.6,21.6),yl=S.YR(5.12+4.91*r);op(S.g2,s(t,20.5,20.7));A(S.l2,'y1',yl);A(S.l2,'y2',yl);op(S.l2t,s(t,21.4,21.8))}
// 誤報率
op(S.f,H.io(t,23.1,23.6,28,28.4));
var p=1+8*s(t,23.9,26.3),b=Math.min(8,Math.floor(p)),v=S.r[b-1]+(S.r[b]-S.r[b-1])*(p-b),dd='M'+S.XF(1)+','+S.YF(S.r[0]);for(i=1;i<b;i++)dd+='L'+S.XF(i+1)+','+S.YF(S.r[i]);S.fp.setAttribute('d',dd+'L'+S.XF(p)+','+S.YF(v));
S.fc.forEach(function(e,j){op(e,p>=j+.999?1:0)});S.fv.textContent=Math.floor(p+.001)+'項目 → '+Math.round(S.r[Math.floor(p+.001)-1])+'%';op(S.f2,s(t,26.4,27))}});
/* aria: 約33秒のアニメーション。1つの正規分布から出した100個の山に切れ目を入れて左右に動かすと、どこで切っても分散分析のFは5%点3.94を超え、真ん中では180になる。切るだけで平方和の約65%が群の間へ移るため。1つの山を2群に分けたときのFを100回ぶん積むと137〜245に集まり、180は普通の値、418なら混在を疑う。最後は1つの丸い塊が、頼んだ数だけ2群、3群、5群に塗り分けられる。 */
Teaser.start({day:271,bounds:[0,5,14,21.2,28,33.4],gate:4.6,
captions:[
'部品100個の寸法を<span class="A">第1群</span>と<span class="B">第2群</span>に分けたら、平均の差は<span class="D">F＝180</span>。2種類の部品が混ざっている？',
'実は<b>1つの正規分布</b>から出した乱数。この100個は、どこで切っても<span class="D">F</span>が5%点の3.94を超える。',
'真ん中で左右に分けて平均を測り直すと、それだけで平方和の約3分の2が<span class="D" style="white-space:nowrap">群の間</span>へ移る。',
'正しい物差しは、<b>正規分布1つの100個を2群に分けたときのF</b>。5%の境目は<b>229</b>で、<span class="D">180</span>は普通の値。',
'k平均法は、<b>頼んだ数だけ</b>群を返す。分かれたことは、種類がある証拠ではない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,G=function(){return el('g',{},svg)},i,j,k,Y=S.Y=172;
// 標準正規乱数100個（小さい順、標準化ずみ）
var V=S.V='-284 -237 -219 -176 -158 -155 -149 -146 -143 -141 -140 -116 -111 -99 -97 -97 -97 -94 -92 -88 -85 -79 -75 -74 -68 -64 -62 -56 -51 -50 -48 -46 -45 -40 -38 -37 -37 -32 -29 -28 -24 -23 -15 -14 -13 -11 -10 -5 3 3 3 3 7 14 14 15 16 18 19 22 23 24 25 31 41 42 43 44 44 49 56 62 63 68 71 74 77 80 81 86 104 105 108 112 113 116 120 122 123 124 129 132 155 162 165 166 170 171 178 200'.split(' ').map(function(v){return v/100}),sum=0,cu=[0],r=H.rng(12),n={};
V.forEach(function(v){sum+=v;cu.push(sum)});var mu=sum/100,tot=0;V.forEach(function(v){tot+=(v-mu)*(v-mu)});
S.F=[0];for(k=1;k<100;k++){var b=Math.pow(cu[k]-k*mu,2)*100/(k*(100-k));S.F[k]=b/((tot-b)/98)}
S.m=[cu[48]/48,(sum-cu[48])/52];S.mu=mu;S.tot=tot;
var X=S.X=function(v){return 180+52*v};
// 場面5の位置：同じ100個を並べ替え、縦の座標を足した丸い塊
var sh=V.slice();for(i=99;i>0;i--){j=Math.floor(r()*(i+1));var q=sh[i];sh[i]=sh[j];sh[j]=q}
var pt=sh.map(function(v){return[v,Math.max(-2.7,Math.min(2.7,Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())))]});
function km(k){var c=[],L=[],it,a;for(a=0;a<k;a++)c.push([Math.cos(2*Math.PI*a/k+.4),Math.sin(2*Math.PI*a/k+.4)]);
for(it=0;it<60;it++){L=pt.map(function(p){var o=0,d=1e9;c.forEach(function(q,i){var e=(p[0]-q[0])*(p[0]-q[0])+(p[1]-q[1])*(p[1]-q[1]);if(e<d){d=e;o=i}});return o});
c=c.map(function(_,i){var s=[0,0,0];pt.forEach(function(p,j){if(L[j]==i){s[0]+=p[0];s[1]+=p[1];s[2]++}});return[s[0]/s[2],s[1]/s[2]]})}return{L:L,c:c}}
S.k={1:{L:pt.map(function(){return 4}),c:[]},2:km(2),3:km(3),5:km(5)};
S.P5=function(p){return[180+40*p[0],162-40*p[1]]};
// 切れ目と F の曲線
var f=S.f=G(),YF=S.YF=function(v){return 270-.36*v};
el('line',{x1:24,x2:336,y1:270,y2:270,'class':'li','stroke-width':1.5},f);S.fc=el('path',{fill:'none','class':'ld','stroke-width':3},f);
el('line',{x1:24,x2:336,y1:YF(3.94),y2:YF(3.94),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 3'},f);tx(f,336,288,'点線：F の5%点 3.94','s','end');tx(f,24,288,'切る位置とF','s','start');
S.fd=el('circle',{r:5.5,'class':'fd'},f);S.ct=el('line',{y1:44,y2:270,style:'stroke:var(--ink)','stroke-width':2},f);
S.ba=G();el('line',{x1:20,x2:340,y1:Y+1,y2:Y+1,'class':'li','stroke-width':1.5},S.ba);
S.d=V.map(function(v,i){var b=Math.floor(v/.375);n[b]=(n[b]||0)+1;return{v:v,x0:X(v),y0:120+[-24,10,-8,24,0,-16,16][i%7],x1:180+52*.375*(b+.5),y1:Y-4.5-7.7*(n[b]-1),p:S.P5(pt[i]),e:el('circle',{r:4},svg)}});
S.q=G();[0,1].forEach(function(g){var x=X(S.m[g]);el('line',{x1:x,x2:x,y1:86,y2:154,'class':g?'lb':'la','stroke-width':4,'stroke-linecap':'round'},S.q);tx(S.q,x,72,'第'+(g+1)+'群の平均',g?'B b':'A b')});
tx(S.q,180,28,'100個の寸法（1点＝1個）','s');S.q2=el('g',{},S.q);tx(S.q2,180,214,'F ＝ 180','D h');tx(S.q2,180,234,'p値は事実上0','s');S.q3=tx(S.q,180,272,'2種類の部品が混ざっている？','b');
S.fv=tx(svg,352,32,'','D h','end');S.f1=tx(svg,8,30,'正規分布1つから出した100個','b','start');
// 場面3：1個ごとのずれ（横棒）と平方和
var g=S.g=G();S.x3=function(v){return 122+36*v};S.y3=function(i){return 62+1.9*i};
tx(g,122,34,'横棒＝平均からのずれ','s');S.st=[el('path',{'class':'la','stroke-width':1.5,fill:'none'},g),el('path',{'class':'lb','stroke-width':1.5,fill:'none'},g)];
S.mn=[0,1].map(function(){return el('line',{style:'stroke:var(--ink)','stroke-width':2.5},g)});
S.t3=tx(g,122,274,'','b');tx(g,298,34,'平方和','b');
S.bw=el('rect',{x:250,width:96,style:'fill:var(--line)'},g);S.bb=el('rect',{x:250,width:96,y:62,'class':'fd','fill-opacity':.3},g);el('rect',{x:250,width:96,y:62,height:190,fill:'none','class':'li','stroke-width':1.5},g);
S.b1=tx(g,298,120,'群の間','D b');S.b2=tx(g,298,146,'','D h');S.w1=tx(g,298,212,'群の中','b');S.w2=tx(g,298,236,'','b h');S.th=tx(g,298,274,'理論値は 2/π ≈ 64%','s');
// 場面4：正規分布1つからの100個を2群に分けたFを100回（計算ずみ）
var N=[186,184,213,177,171,166,195,208,210,188,202,184,165,167,210,151,195,208,156,165,169,155,197,192,181,202,207,176,152,210,162,195,176,160,167,245,245,174,192,161,163,185,182,203,149,172,182,213,166,186,138,170,149,163,150,162,236,177,180,207,157,183,235,195,168,214,239,179,153,216,199,160,145,188,158,179,192,177,180,169,138,174,209,147,166,203,139,177,184,189,210,207,160,172,186,183,137,137,177,170],h=S.h=G(),X4=S.X4=function(v){return 24+.72*v},ds=[],m={};
for(i=0;i<10;i++)ds.push('');N.forEach(function(v,i){var b=Math.floor(v/10);m[b]=(m[b]||0)+1;ds[Math.floor(i/10)]+='M'+X4(10*b+5).toFixed(1)+','+(196-6.6*(m[b]-1)).toFixed(1)+'h.01'});
tx(h,180,28,'正規分布1つの100個を2群に分ける、を100回','s');
S.ds=ds.map(function(d){return el('path',{d:d,'class':'li','stroke-width':6,'stroke-linecap':'round','stroke-opacity':.8},h)});
el('line',{x1:X4(0),x2:X4(450),y1:201,y2:201,'class':'li','stroke-width':1.5},h);[0,100,300].forEach(function(v){tx(h,X4(v),218,v,'s')});
S.o=el('g',{},h);el('line',{x1:X4(3.94),x2:X4(3.94),y1:130,y2:201,'class':'li','stroke-width':2,'stroke-dasharray':'4 4'},S.o);tx(S.o,16,118,'3.94','s','start');
S.nw=el('g',{},h);el('line',{x1:X4(229),x2:X4(229),y1:72,y2:201,style:'stroke:var(--ink)','stroke-width':2.5},S.nw);tx(S.nw,X4(229)+8,82,'5%の境目 229','b','start');
S.mk=[[180,'今回 180','普通の値',X4(180)],[418,'別のロット 418','混在を疑う',300]].map(function(o){var g=el('g',{},h),x=X4(o[0]);el('path',{d:'M'+x+',206l8,15h-16z','class':'fd'},g);tx(g,o[3],243,o[1],'D b');tx(g,o[3],264,o[2],'b');return g});
// 場面5
S.e=G();S.kt=tx(S.e,180,34,'','b h');S.cr={};[2,3,5].forEach(function(k){var g=S.cr[k]=el('g',{},svg);S.k[k].c.forEach(function(c){var p=S.P5(c);el('path',{d:'M'+(p[0]-7)+','+p[1]+'h14M'+p[0]+','+(p[1]-7)+'v14',style:'stroke:var(--ink)','stroke-width':3.5,'stroke-linecap':'round'},g)})});
S.et=tx(S.e,180,290,'正規分布1つから出した塊。＋は群の平均','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,A=function(e,k,v){e.setAttribute(k,v.toFixed(2))},X=S.X,i;
op(S.q,s(t,.1,.7)*(1-s(t,5,5.4)));op(S.q2,s(t,1.8,2.4));op(S.q3,s(t,3,3.6));
// 切れ目を動かす
var c=-2.6+4.5*s(t,7.5,11.2)-1.9*s(t,11.8,12.9),k=0;while(k<99&&S.V[k]<c)k++;
op(S.f,H.io(t,7,7.5,13.6,14));op(S.ba,H.io(t,5.4,6,13.6,14));op(S.fv,H.io(t,7,7.5,13.6,14));op(S.f1,H.io(t,5.5,6.1,13.6,14));
if(t>5&&t<14.1){S.fv.textContent='F ＝ '+Math.round(S.F[k]);A(S.ct,'x1',X(c));A(S.ct,'x2',X(c));var d='',e=t<11.5?k:99;for(i=1;i<=Math.min(e,99);i++)d+=(i>1?'L':'M')+X((S.V[i-1]+S.V[i])/2).toFixed(1)+','+S.YF(S.F[i]).toFixed(1);S.fc.setAttribute('d',d||'M0,0');A(S.fd,'cx',X(c));A(S.fd,'cy',S.YF(S.F[k]))}
// 点：帯 → 山 → 塊
var u=s(t,5.4,6.6),w=t>21,cur=t<29.2?1:t<30.4?2:t<31.6?3:5,L=S.k[cur].L,cl=['fa','fb','fd','',''],sy=['','','','fill:var(--ink)','fill:var(--sub)'],vis=w?s(t,28,28.5):1-s(t,13.6,14),pop=w?1+.35*(s(t,29.2,29.3)-s(t,29.3,29.6)+s(t,30.4,30.5)-s(t,30.5,30.8)+s(t,31.6,31.7)-s(t,31.7,32)):1;
S.d.forEach(function(o,i){var g=w?L[i]:t>5.4&&t<7.5?4:t<5.4?(i<48?0:1):(o.v<c?0:1);
A(o.e,'cx',w?o.p[0]:o.x0+(o.x1-o.x0)*u);A(o.e,'cy',w?o.p[1]:o.y0+(o.y1-o.y0)*u);A(o.e,'r',4*pop);o.e.setAttribute('class',cl[g]);o.e.setAttribute('style',sy[g]);op(o.e,vis*(w?1:s(t,.1+.01*i,.4+.01*i)))});
// 平方和
op(S.g,H.io(t,14.1,14.6,20.8,21.2));
if(t>14&&t<21.3){var v=s(t,16.2,18.6),b=S.m.map(function(m){return S.mu+(m-S.mu)*v}),q=['',''],W=0;S.V.forEach(function(x,i){var g=i<48?0:1;W+=(x-b[g])*(x-b[g]);q[g]+='M'+S.x3(b[g]).toFixed(1)+','+S.y3(i).toFixed(1)+'H'+S.x3(x).toFixed(1)});W/=S.tot;
S.st.forEach(function(e,g){e.setAttribute('d',q[g]);A(S.mn[g],'x1',S.x3(b[g]));A(S.mn[g],'x2',S.x3(b[g]))});A(S.mn[0],'y1',S.y3(-3));A(S.mn[0],'y2',S.y3(v?47.5:102));A(S.mn[1],'y1',S.y3(v?47.5:-3));A(S.mn[1],'y2',S.y3(102));
S.t3.textContent=v<.01?'全体の平均から':v<.99?'群の平均へ動かすと…':'それぞれの群の平均から';S.w1.textContent=v<.01?'全体':v<.99?'残り':'群の中';S.b1.textContent=v<.99?'減った分':'群の間';A(S.bb,'height',190*(1-W));A(S.bw,'y',62+190*(1-W));A(S.bw,'height',190*W);
S.b2.textContent=Math.round(100*(1-W))+'%';S.w2.textContent=Math.round(100*W)+'%';op(S.b1,1-s(W,.6,.75));op(S.b2,1-s(W,.6,.75));op(S.th,s(t,18.6,19.2))}
// 物差し
op(S.h,H.io(t,21.3,21.8,27.6,28));S.ds.forEach(function(e,i){op(e,s(t,21.9+.18*i,22.2+.18*i))});op(S.nw,s(t,24,24.5));op(S.mk[0],s(t,24.9,25.5));op(S.mk[1],s(t,25.9,26.5));
op(S.e,s(t,28,28.5));S.kt.textContent=cur==1?'塊は1つ':'k＝'+cur+' と頼むと '+cur+'群';for(i in S.cr)op(S.cr[i],w&&cur==i?1:0)}});
/* aria: 約34秒のアニメーション。良品40個と不良品40個の間を通るいちばん広い帯。77個を消しても境界線は動かず、帯に触れる3個を消すと幅が1.47倍に広がる。帯は3個に当たって止まり、触れない点の重みは0になる。ラッソでも、罰の水位に届かない係数はちょうど0になる。 */
Teaser.start({day:272,bounds:[0,5,14,21.5,28.5,34],gate:4.6,
captions:[
'<span class="A">良品</span>と<span class="D">不良品</span>の間に、いちばん広い<span class="B">帯</span>を通した。印の3個だけ残すと、境界線はどれだけ動く？',
'77個を消しても、<span class="B">境界線</span>は<b>まったく動かない</b>。印の3個を消すと、<span class="B">帯</span>は1.47倍に広がる。',
'<span class="B">帯</span>を広げると、3個に当たって止まる。押し返す力が点の<b>重み</b>。触れない77個は<b>ちょうど0</b>。',
'ラッソも同じ。罰の水位の下に沈んだ係数は<b>ちょうど0</b>。水面から出た分だけが残る。',
'余裕のある点や、罰に届かない変数は、答えを動かさない。だから<b>「ちょうど0」</b>が生まれる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 本文の図と同じ80個（座標は10倍の整数）。3個のサポートベクターは別に持つ
var G=[459,638,555,386,509,486,619,412,389,450,530,634,424,570,373,782,543,398,494,404,469,702,288,672,767,570,240,531,471,613,430,676,473,843,348,588,656,452,832,323,233,441,691,492,234,594,401,468,719,420,366,395,534,361,484,498,521,571,774,381,598,773,417,533,661,731,330,359,427,483,684,438,345,646,421,479,573,355],
B=[1187,905,1066,1111,835,1166,809,1193,1361,1018,1114,1073,1018,1068,1281,1225,994,1204,1046,630,1431,732,882,1280,1271,1201,1163,1274,1307,1070,1143,1223,951,852,944,801,896,1027,893,895,1300,991,1043,1175,1052,1283,947,865,998,1073,1333,1012,1099,891,1179,999,1133,826,1392,1445,1439,929,1046,913,850,1006,1312,1104,1068,815,1268,725,1131,927,1228,1145];
var X=S.X=function(v){return 12+1.85*(v-16)},Y=S.Y=function(v){return 28+1.85*(v-12)};
function pts(A){var o=[];for(var i=0;i<A.length;i+=2)o.push('M'+X(A[i]/10).toFixed(1)+','+Y(A[i+1]/10).toFixed(1)+'h0');return o}
var r=H.rng(5),all=pts(G).map(function(d){return[r(),0,d]}).concat(pts(B).map(function(d){return[r(),1,d]}));all.sort(function(a,b){return a[0]-b[0]});S.all=all;
// 触れる3点 (良品,不良品,不良品) で f=−1,1,1 となる直線 w1x+w2y+b
function line(p,s){var a=p[1][0]-p[0][0],b=p[1][1]-p[0][1],c=p[2][0]-p[0][0],d=p[2][1]-p[0][1],u=s[1]-s[0],v=s[2]-s[0],D=a*d-b*c,w=[(u*d-b*v)/D,(a*v-u*c)/D];return[w[0],w[1],s[0]-w[0]*p[0][0]-w[1]*p[0][1]]}
S.sv=[[62.2,83.1],[104.3,58.9],[69.8,103.4]];
var L1=line(S.sv,[-1,1,1]),L2=line([[76.7,57],[94.4,80.1],[104.6,63]],[-1,1,1]); // L2：3個を除いた77個での解
// f=c の線が上端 y=12 と下端 y=146 を通る x
S.xs=function(m,c){return[12,146].map(function(y){var g=function(L){return(c-L[2]-L[1]*y)/L[0]};return g(L1)*(1-m)+g(L2)*m})};
S.wid=function(m){var a=S.xs(m,-1),b=S.xs(m,1),k=(a[1]-a[0])/134;return(b[0]-a[0])/Math.sqrt(1+k*k)};S.w0=S.wid(0);
var g=S.g=el('g',{},svg);
S.band=el('path',{'class':'fb lb','fill-opacity':.2,'stroke-width':1.5},g);
S.gh=el('path',{fill:'none','class':'li','stroke-width':1.6,'stroke-dasharray':'5 4'},g);
S.mid=el('path',{fill:'none','class':'lb','stroke-width':3.5},g);
S.a=el('path',{fill:'none','class':'la','stroke-width':6,'stroke-linecap':'round'},g);S.b=el('path',{fill:'none','class':'ld','stroke-width':5,'stroke-linecap':'square'},g);
S.p=el('g',{},g);S.sv.forEach(function(p,i){el('path',{d:'M'+X(p[0])+','+Y(p[1])+'h0','class':i?'ld':'la','stroke-width':i?5:6,'stroke-linecap':i?'square':'round'},S.p)});
S.rg=S.sv.map(function(p){return el('circle',{cx:X(p[0]),cy:Y(p[1]),fill:'none','stroke-width':2.2,style:'stroke:var(--ink)'},g)});
// 押し返す力：重み α は (良品側の和)＝(不良品側の和)、w＝Σα y x から決まる
var s=S.sv,a1=s[1][0]-s[0][0],b1=s[2][0]-s[0][0],a2=s[1][1]-s[0][1],b2=s[2][1]-s[0][1],D=a1*b2-b1*a2,q1=(L1[0]*b2-b1*L1[1])/D,q2=(a1*L1[1]-L1[0]*a2)/D;
var n=Math.hypot(L1[0],L1[1]);S.nv=[L1[0]/n,L1[1]/n];S.al=[1,q1/(q1+q2),q2/(q1+q2)];
S.ar=S.sv.map(function(p,i){return H.arrow(g,i?'d':'a')});
// 右の欄
S.k=el('g',{},svg);el('circle',{cx:266,cy:35,r:4,'class':'fa'},S.k);tx(S.k,276,40,'良品40個','','start');el('rect',{x:262,y:55,width:8,height:8,'class':'fd'},S.k);tx(S.k,276,64,'不良品40個','','start');
S.c=el('g',{},svg);tx(S.c,262,106,'残した点','s','start');S.n=tx(S.c,262,130,'','h','start');
S.wt=el('g',{},svg);tx(S.wt,262,164,'帯の幅','s','start');S.w=tx(S.wt,262,188,'','B h','start');
S.q=tx(svg,262,226,'動きは？','b','start');S.no=tx(svg,262,226,'動かない','B b','start');
S.f=el('g',{},svg);tx(S.f,262,118,'触れる3個','b','start');tx(S.f,262,138,'重み ＞ 0','D b','start');tx(S.f,262,226,'触れない77個','b','start');tx(S.f,262,250,'重み 0','h','start');
// 場面4：ラッソ。最小二乗の係数 z と水位 λ/n（0→2）
var l=S.l=el('g',{},svg),U=S.U=21,O=S.O=172;S.z=[['A',5],['B',-3],['AB',2.5],['AC',1.25],['C',.25],['BC',-.25],['ABC',-.25]];
S.zb=S.z.map(function(z,i){var x=64+42*i,h=U*Math.abs(z[1]);el('rect',{x:x-12,y:z[1]>0?O-h:O,width:24,height:h,'class':'li',fill:'none','stroke-width':1.3,'stroke-dasharray':'3 3'},l);tx(l,x,271,z[0],'b');
 return{x:x,e:el('rect',{x:x-12,width:24,'class':'fb'},l),t:tx(l,x,0,'','B b')}});
S.wa=el('rect',{x:36,width:312,style:'fill:var(--mk)','fill-opacity':.75},l);el('path',{d:'M36,'+O+'H348','class':'li','stroke-width':1.3},l);
tx(l,36,292,'要因（接着強度の実験。7列は互いに直交）','s','start');S.wl=tx(l,348,0,'','b','end');S.lh=tx(l,348,34,'点線：最小二乗の係数','s','end');S.l0=tx(l,348,38,'4つは ちょうど0','h','end');
// まとめ
var e=S.e=el('g',{},svg);[[60,'点の重み'],[176,'ラッソの係数']].forEach(function(r,i){tx(e,258,r[0],r[1],'b','start');tx(e,258,r[0]+28,i?'3つ残る':'3個残る','B h','start');tx(e,258,r[0]+54,i?'4つは 0':'77個は 0','h','start')});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,X=S.X,Y=S.Y;
var l=io(t,21.5,22,28.2,28.7);op(S.l,l);op(S.g,1-l);
// 残す点の数
var N=Math.round(77*(1-s(t,5.6,7.8)+s(t,9,9.6))),d=['',''];if(t<2)N=Math.round(77*s(t,.1,1.2));
for(i=0;i<N;i++)d[S.all[i][1]]+=S.all[i][2];S.a.setAttribute('d',d[0]||'M0,0');S.b.setAttribute('d',d[1]||'M0,0');
var v=1-io(t,10,10.5,13.8,14.2),far=1-.65*Math.max(io(t,17.6,18.4,21.4,21.6),s(t,28.7,28.8));op(S.a,far);op(S.b,far);op(S.p,v*s(t,.6,1));
S.rg.forEach(function(e,i){e.setAttribute('r',(9+2*io(t,17,17.3,17.5,18)).toFixed(1));op(e,v*s(t,2.6,3.1)*(1-io(t,13.9,14.3,16.8,17.1)))});
// 帯：m は77個での解への移り、c は帯の半幅（1で3個に触れる）
var m=s(t,10.7,12.4)*(1-s(t,13.8,14)),c=t<14?s(t,1.3,2.3):s(t,14.6,17),y0=Y(12).toFixed(1),y1=Y(146).toFixed(1);
var P=function(f){var x=S.xs(m,f);return X(x[0]).toFixed(1)+','+y0+'L'+X(x[1]).toFixed(1)+','+y1},a=S.xs(m,-c),b=S.xs(m,c),k=S.xs(m,0);
S.band.setAttribute('d','M'+X(a[0]).toFixed(1)+','+y0+'H'+X(b[0]).toFixed(1)+'L'+X(b[1]).toFixed(1)+','+y1+'H'+X(a[1]).toFixed(1)+'z');S.mid.setAttribute('d','M'+P(0));
var bl=s(t,1.2,1.6)*(1-io(t,13.6,13.9,14.1,14.5));op(S.band,bl);op(S.mid,bl);
var z=S.xs(0,-1),u=S.xs(0,1);S.gh.setAttribute('d','M'+X(z[0])+','+y0+'L'+X(z[1])+','+y1+'M'+X(u[0])+','+y0+'L'+X(u[1])+','+y1);op(S.gh,io(t,10.6,11,13.5,13.8));
// 力の矢印（長さは重みに比例）
var f=s(t,17.2,18.2)*(1-s(t,21.4,21.6))+s(t,28.6,28.7);S.ar.forEach(function(r,i){var p=S.sv[i],g=i?1:-1,L=80*S.al[i]*Math.min(1,f),x=X(p[0])+g*6*S.nv[0],y=Y(p[1])+g*6*S.nv[1];r.set(x+g*L*S.nv[0],y+g*L*S.nv[1],x,y);op(r.g,f>.05?1:0)});
// 右の欄
op(S.k,1-s(t,21.4,21.8));op(S.q,io(t,3.2,3.7,5,5.4));op(S.no,io(t,7.8,8.3,8.9,9.3));
op(S.c,io(t,5.3,5.7,13.6,14));S.n.textContent=(N+(t>10.2?0:3))+'個';
op(S.wt,io(t,5.3,5.7,13.6,14)+io(t,14.4,14.8,17,17.3));S.w.textContent=(S.wid(m)/S.w0*(t<14?1:c)).toFixed(2)+'倍';op(S.f,io(t,18,18.6,21.4,21.7));
// ラッソ
var U=S.U,O=S.O,q=2*s(t,23.4,26.2);S.wa.setAttribute('y',O-U*q);S.wa.setAttribute('height',2*U*q);
S.zb.forEach(function(e,i){var z=S.z[i][1],g=z>0?1:-1,h=Math.max(0,Math.abs(z)-q),gr=s(t,22,22.8),hh=U*h*gr,e0=O-g*U*q;e.e.setAttribute('y',g>0?e0-hh:e0);e.e.setAttribute('height',hh);
 e.t.textContent=h<.005?'0':((g>0?'':'−')+(+h.toFixed(2)));e.t.setAttribute('y',g>0?O-U*Math.max(z,h?0:q)-8:O+U*Math.max(-z,h?0:q)+18);op(e.t,h>.005||t>26?s(t,22.6,23)*(t<23.4||t>26.2?1:0):0)});
S.wl.setAttribute('y',O-U*q-8);S.wl.textContent='罰の水位 '+q.toFixed(1);op(S.wl,s(t,23.4,23.8));op(S.l0,s(t,26.6,27.1));op(S.lh,1-s(t,26.2,26.6));
op(S.e,s(t,29,29.6))}});
/* aria: 約34秒のアニメーション。目標からのずれを毎回打ち消すように設定を動かすと、同じ偶然のぶれを放っておいた場合より、ばらつきが1.41倍に増える。1回のぶれは次の回には終わっているのに、打ち消す設定だけが残って2回顔を出すためである。戻す割合を増やすほど、前回との相関は−0.5に近づく。 */
Teaser.start({day:273,bounds:[0,5,14,21.5,28.5,34],gate:4.6,
captions:[
'2g重ければ設定を2g下げ、1g軽ければ1g上げる。まじめに毎回調整すると、ばらつきは減る？',
'同じ<span class="A">偶然のぶれ</span>で比べる。毎回<span class="B">設定</span>を動かしたほうは、ばらつきが<b>1.41倍に増える</b>。',
'<span class="A">ぶれ</span>は1回きり。でも、打ち消す<span class="B">設定</span>が次の回に残る。<b>1回のぶれが、2回顔を出す。</b>',
'戻す割合を上げるほど、「<span class="D">重い回の次は軽い</span>」という跡が濃くなる。前回との相関は−0.5へ。',
'平均が目標どおりで、ぶれが独立なら、<b>何もしない</b>のが最良。反応すると過去のぶれを引きずる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 独立な標準正規のぶれ100回ぶん。設定 s は毎回 k×(ずれ) だけ戻す：Y=s+ε, s←s−kY
var r=H.rng(24233),e=S.e=[];for(i=0;i<50;i++){var R=Math.sqrt(-2*Math.log(1-r())),a=6.283185307179586*r();e.push(R*Math.cos(a),R*Math.sin(a))}
S.run=function(k){var s=0,o=[];for(var i=0;i<100;i++){var y=s+e[i];o.push(y);s-=k*y}return o};
var y1=S.y1=S.run(1);S.rms=function(a,n){var q=0;for(var i=0;i<n;i++)q+=a[i]*a[i];return Math.sqrt(q/n)};
// 場面1
var q=S.q=el('g',{},svg),Y=function(v){return 136-34*v};S.Y=Y;
el('line',{x1:56,x2:346,y1:Y(0),y2:Y(0),'class':'li','stroke-width':1.5},q);tx(q,50,Y(0)+5,'目標','s','end');
[['2g重い',86,2,'設定を2g下げる',-2],['1g軽い',216,-1,'設定を1g上げる',1]].forEach(function(o,j){var g=el('g',{},q),x=o[1];S['q'+j]=g;
 el('line',{x1:x,x2:x,y1:Y(0),y2:Y(o[2]),'class':'ld','stroke-width':1.8,'stroke-dasharray':'4 4'},g);el('circle',{cx:x,cy:Y(o[2]),r:7,'class':'fd'},g);tx(g,x+14,Y(o[2])+5,o[0],'D b','start');
 var p=S['p'+j]=el('g',{},q),w=H.arrow(p,'b');w.set(x+44,Y(0),x+44,Y(o[4])+0);tx(p,x+44,o[4]<0?Y(o[4])+20:Y(o[4])-10,o[3],'B b')});
S.q3=tx(svg,180,266,'ばらつきは 減る？ 増える？','h');
// 場面2・5：上＝何もしない、下＝毎回調整
var g=S.g=el('g',{},svg),K=S.K=13,X=S.X=function(i){return 22+8.2*i};S.c=[92,224];
[['何もしない','A',30],['毎回調整する','D',158]].forEach(function(o,j){tx(g,16,o[2],o[0],o[1]+' b','start')});
S.bd=[0,1].map(function(j){return el('rect',{x:16,width:332,'class':j?'fd':'fa','fill-opacity':.16},g)});
[0,1].forEach(function(j){el('line',{x1:16,x2:348,y1:S.c[j],y2:S.c[j],'class':'li','stroke-width':1.2},g)});
S.st=el('path',{fill:'none','class':'lb','stroke-width':1.6,'stroke-opacity':.75},g);
S.d=[0,1].map(function(j){return el('path',{fill:'none','class':j?'ld':'la','stroke-width':6.4,'stroke-linecap':'round'},g)});
S.n=[0,1].map(function(j){return tx(g,348,j?160:32,'',(j?'D':'A')+' h','end')});S.lg=tx(g,16,294,'緑の線：設定の位置　40回ぶん（1時間ごと）','s','start');
S.l5=tx(g,16,294,'帯は ±2×標準偏差','s','start');
// 場面3：ぶれが1回だけ起きたとき
var b=S.b=el('g',{},svg),Z=S.Z=function(i){return 76+50*i};
S.b1=el('g',{},b);tx(S.b1,16,36,'偶然のぶれ','A b','start');el('line',{x1:40,x2:346,y1:88,y2:88,'class':'li','stroke-width':1.2},S.b1);
S.r1=el('rect',{x:Z(1)-13,width:26,'class':'fa'},b);S.t1=tx(b,Z(1)+20,66,'+2g','A b','start');S.t0=tx(b,Z(2)-13,105,'次の回には消えている','s','start');
S.b2=el('g',{},b);tx(S.b2,16,134,'毎回調整したときのずれ','D b','start');el('line',{x1:40,x2:346,y1:192,y2:192,'class':'li','stroke-width':1.2},S.b2);
S.r2=[1,2].map(function(i){return el('rect',{x:Z(i)-13,width:26,'class':'fd','fill-opacity':.85},b)});
S.t2=[tx(b,Z(1)-20,176,'+2g','D b','end'),tx(b,Z(2)+33,218,'−2g','D b','start')];
S.sl=el('path',{fill:'none','class':'lb','stroke-width':3.5,'stroke-linejoin':'round'},b);S.ts=tx(b,Z(1)+17,226,'設定 −2g','B b','end');
S.v=el('g',{},b);tx(S.v,180,264,'分散：1 → 1＋1 ＝ 2（ぶれが独立なら）','b');tx(S.v,180,290,'標準偏差 √2 ≈ 1.41倍','D h');
// 場面4：今回と次回の散布図
var c=S.f=el('g',{},svg),U=S.U=26;S.ox=118;S.oy=150;
el('path',{d:'M14,150H222M118,46V254','class':'li',fill:'none','stroke-width':1.2},c);
tx(c,222,274,'横：今回のずれ','s','end');tx(c,14,34,'縦：次の回のずれ','s','start');
S.sc=el('path',{fill:'none','class':'ld','stroke-width':5.4,'stroke-linecap':'round','stroke-opacity':.75},c);S.ln=el('line',{'stroke-width':3.5,style:'stroke:var(--ink)'},c);
[['戻す割合',76],['前回との相関',146],['ばらつき',216]].forEach(function(o){tx(c,242,o[1],o[0],'s','start')});
S.k1=tx(c,242,101,'','B h','start');S.k2=tx(c,242,171,'','D h','start');S.k3=tx(c,242,241,'','D h','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,j;
op(S.q,1-s(t,5,5.4));op(S.q0,s(t,.3,.8));op(S.p0,s(t,1.1,1.6));op(S.q1,s(t,1.9,2.4));op(S.p1,s(t,2.6,3.1));op(S.q3,io(t,3.4,3.9,5,5.4));
// 2つの列
var e5=s(t,28.5,29);op(S.g,s(t,5.4,5.9)*(1-s(t,14,14.4))+s(t,28.4,29));
var N=t<20?Math.max(1,Math.floor(1+39*Math.max(0,Math.min(1,(t-5.9)/5.6)))):40,d=['',''],st='',K=S.K,p=0;
for(i=0;i<N;i++){var x=S.X(i).toFixed(1),A=S.c[0]-K*S.e[i],B=S.c[1]-K*S.y1[i],q=S.y1[i]-S.e[i];d[0]+='M'+x+','+A.toFixed(1)+'h0';d[1]+='M'+x+','+B.toFixed(1)+'h0';
 st+=(i?'V':'M'+(S.X(0)-4.1)+',')+(S.c[1]-K*q).toFixed(1)+'H'+(S.X(i)+4.1).toFixed(1)}
S.d[0].setAttribute('d',d[0]);S.d[1].setAttribute('d',d[1]);S.st.setAttribute('d',st);op(S.st,t<20?1:0);
var r0=S.rms(S.e,N),r1=S.rms(S.y1,N),b=s(t,11.6,12.4);
S.n[0].textContent='標準偏差 1.00';S.n[1].textContent=(r1/r0).toFixed(2)+'倍';op(S.n[0],s(t,6.4,6.9));op(S.n[1],s(t,6.9,7.4));
[1,Math.SQRT2].forEach(function(w,j){var h=2*w*K*b;S.bd[j].setAttribute('y',S.c[j]-h);S.bd[j].setAttribute('height',2*h)});
op(S.lg,t<20?1-s(t,11.5,11.8):0);op(S.l5,s(t,11.9,12.4));
// 1回だけのぶれ
op(S.b,io(t,14.2,14.7,21.3,21.7));var u=20;
var a=s(t,15,15.6);S.r1.setAttribute('y',88-2*u*a);S.r1.setAttribute('height',2*u*a);op(S.t1,a);op(S.t0,s(t,15.8,16.3));
op(S.b2,s(t,14.4,14.9));var m=s(t,16.2,16.8),n=s(t,17.8,18.4);
S.r2[0].setAttribute('y',192-2*u*m);S.r2[0].setAttribute('height',2*u*m);S.r2[1].setAttribute('y',192);S.r2[1].setAttribute('height',2*u*n);op(S.t2[0],m);op(S.t2[1],n);
var w=s(t,17,17.7),e=s(t,18.6,19.1),Z=S.Z,x1=Z(1)+25,x2=Z(2)+25;S.sl.setAttribute('d','M40,192H'+x1+'V'+(192+2*u*Math.min(1,2*w))+'H'+(x1+50*Math.max(0,2*w-1))+(e>0?'V'+(192+2*u*(1-Math.min(1,2*e)))+'H'+(x2+(346-x2)*Math.max(0,2*e-1)):''));op(S.sl,s(t,16.2,16.6));op(S.ts,w);
op(S.v,s(t,19.3,20));
// 戻す割合 k を 0→1
op(S.f,io(t,21.7,22.2,28.2,28.6));if(t>21&&t<29){var k=s(t,22.8,26.6),y=S.run(k),U=S.U,g='';for(i=0;i<99;i++)g+='M'+(S.ox+U*y[i]).toFixed(1)+','+(S.oy-U*y[i+1]).toFixed(1)+'h0';
S.sc.setAttribute('d',g);S.ln.setAttribute('x1',S.ox-100);S.ln.setAttribute('x2',S.ox+100);S.ln.setAttribute('y1',S.oy-100*k/2);S.ln.setAttribute('y2',S.oy+100*k/2);
S.k1.textContent=Math.round(100*k)+'%';S.k2.textContent=(k/2<.005?'':'−')+(k/2).toFixed(2);S.k3.textContent=Math.sqrt(2/(2-k)).toFixed(2)+'倍'}}});
/* aria: 約34秒のアニメーション。無関係な2台の温度計のずれが100日積もる実験をくり返すと、相関は5%の限界の外へ何度もはみ出し、50回中38回が有意になる。2台のずれを縦横にとると、点は独立な100個ではなく1本の道になっている。前日との差に直すと丸い雲に変わり、相関はほぼ0になる。 */
Teaser.start({day:274,bounds:[0,5.8,15,22.6,29.6,34],gate:5.4,
captions:[
'無関係な温度計<span class="A">A</span>と<span class="B">B</span>。ずれが毎日ランダムに積もる。傾きの検定が「有意」になる確率は？',
'同じ100日を50回やり直す。無関係なのに、<span class="D">相関</span>は<b>5%水準の限界</b>を次々にはみ出す。',
'<span class="A">A</span>を横、<span class="B">B</span>を縦にとると、<span class="D">100日の点</span>は<b>1本の道</b>。どの日も、前の日のすぐ隣。',
'<b>前日との差</b>に直すと、道はほどけて丸い雲に。「有意」の確率は5%に戻る。',
'積み上がる系列どうしの相関は、それだけでは関係の証拠にならない。まず<b>差分を取って</b>比べる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
function cor(a,b){var n=a.length,x=0,y=0,p=0,q=0,s=0,i;for(i=0;i<n;i++){x+=a[i]/n;y+=b[i]/n}for(i=0;i<n;i++){p+=(a[i]-x)*(a[i]-x);q+=(b[i]-y)*(b[i]-y);s+=(a[i]-x)*(b[i]-y)}return s/Math.sqrt(p*q)}
function walk(N){var o=[[],[],[],[]],x=0,y=0,i,d,e;for(i=0;i<100;i++){d=N();e=N();x+=d;y+=e;o[0].push(x);o[1].push(y);o[2].push(d);o[3].push(e)}return o}
function gen(s){var R=H.rng(s);return function(){return Math.sqrt(-2*Math.log(R()+1e-12))*Math.cos(2*Math.PI*R())}}
function mm(a){return[Math.min.apply(null,a),Math.max.apply(null,a)]}
S.cor=cor;
// 場面1・2：時系列。縦の目盛は実験ごとに、いちばん大きいずれに合わせる
S.line=function(w,j,n,y0,h){var m=Math.max.apply(null,w[0].concat(w[1]).map(Math.abs)),d='M24,'+y0,i;for(i=0;i<n;i++)d+='L'+(24+3.16*(i+1)).toFixed(1)+','+(y0-h*w[j][i]/m).toFixed(1);return d};
var w0=S.w0=walk(gen(45988)),N=gen(761);S.runs=[];for(k=0;k<50;k++)S.runs.push(walk(N));
var g=S.g=el('g',{},svg);
S.ax=el('line',{x1:24,x2:340,'class':'li','stroke-dasharray':'4 4'},g);S.a=el('path',{fill:'none','class':'la','stroke-width':2.6,'stroke-linejoin':'round'},g);S.b=el('path',{fill:'none','class':'lb','stroke-width':2.6,'stroke-linejoin':'round'},g);
S.t1=el('g',{},g);tx(S.t1,24,26,'校正値からのずれ','b','start');tx(S.t1,272,26,'A','A b');tx(S.t1,300,26,'B','B b');S.day=tx(S.t1,340,160,'','','end');
S.q=el('g',{},g);tx(S.q,180,262,'見込みどおり 5%？ それとも？','b');
// 場面2：相関係数の点がたまる。r の限界は t検定（自由度98）から ±0.197
var c=S.c=el('g',{},svg),X=S.X=function(r){return 180+140*r};
el('rect',{x:X(-.1966),y:178,width:280*.1966,height:88,style:'fill:var(--line)','fill-opacity':.75},c);
el('line',{x1:36,x2:324,y1:266,y2:266,'class':'li','stroke-width':1.4},c);
[[-1,'−1'],[-.2,'−0.2'],[.2,'0.2'],[1,'1']].forEach(function(r){tx(c,X(r[0]),282,r[1],'s')});
tx(c,180,172,'5%の限界','s');S.rl=tx(c,24,170,'相関 r','D b','start');
var h={};S.dt=S.runs.map(function(w){var r=cor(w[0],w[1]),b=Math.floor(r/.0655333);h[b]=(h[b]||0)+1;var o=Math.abs(r)>.1966;return{o:o,y:261-9.2*(h[b]-1),r:r,e:el('circle',{cx:180+9.175*(b+.5),r:4.2,'class':o?'fd':'',style:o?'':'fill:var(--sub)'},c)}});
S.n1=tx(c,180,146,'','D h');
// 場面3・4：横A、縦B の面。元の値 → 差
var p=S.p=el('g',{},svg),q=[0,1].map(function(j){return mm(w0[j])}),L=210,sc=L*.94/Math.max(q[0][1]-q[0][0],q[1][1]-q[1][0]),cx=S.cx=196,cy=S.cy=150;
S.P=w0[0].map(function(v,i){return[cx+sc*(v-(q[0][0]+q[0][1])/2),cy-sc*(w0[1][i]-(q[1][0]+q[1][1])/2),cx+31*w0[2][i],cy-31*w0[3][i]]});
el('path',{d:'M'+(cx-L/2-8)+','+(cy-L/2-6)+'V'+(cy+L/2+6)+'H'+(cx+L/2+6),fill:'none','class':'li','stroke-width':1.3},p);
S.lk=el('path',{fill:'none','class':'li','stroke-width':1.3},p);
S.rg=el('line',{'stroke-width':2.5,style:'stroke:var(--ink)','stroke-dasharray':'7 5'},p);
S.pt=el('path',{fill:'none','class':'ld','stroke-width':6,'stroke-linecap':'round'},p);S.hd=el('circle',{r:7,'class':'fd'},p);
S.l1=[tx(p,cx,282,'Aのずれ','A b'),tx(p,14,cy,'Bの','B b','start'),tx(p,14,cy+18,'ずれ','B b','start')];
S.l2=[tx(p,cx,282,'Aの前日との差','A b'),tx(p,14,cy,'Bの前日','B b','start'),tx(p,14,cy+18,'との差','B b','start'),tx(p,352,282,'約3倍に拡大','s','end')];
S.r=tx(p,350,34,'','D h','end');S.dn=tx(p,14,48,'','','start');
function fit(a,b){var r=cor(a,b),n=a.length,x=0,y=0,s=0,u=0,i;for(i=0;i<n;i++){x+=a[i]/n;y+=b[i]/n}for(i=0;i<n;i++){s+=(a[i]-x)*(b[i]-y);u+=(a[i]-x)*(a[i]-x)}return{r:r,x:x,y:y,k:s/u}}
S.f=[0,2].map(function(j){return fit(S.P.map(function(v){return v[j]}),S.P.map(function(v){return v[j+1]}))});
// 場面5：2枚を並べる
var e=S.e=el('g',{},svg);[0,1].forEach(function(j){var ox=94+172*j,d='',l='',o=2*j;
 el('rect',{x:ox-74,y:52,width:148,height:148,rx:8,fill:'none',style:'stroke:var(--line)','stroke-width':1.5},e);
 S.P.forEach(function(v,i){var x=(ox+.6*(v[o]-cx)).toFixed(1),y=(126+.6*(v[o+1]-cy)).toFixed(1);d+='M'+x+','+y+'h0';l+=(i?'L':'M')+x+','+y});
 if(!j)el('path',{d:l,fill:'none','class':'li','stroke-width':1},e);
 el('path',{d:d,fill:'none','class':'ld','stroke-width':4,'stroke-linecap':'round'},e);
 tx(e,ox,40,['元の値','前日との差'][j],'b');tx(e,ox,226,'「有意」になる確率','');tx(e,ox,256,['76%','5%'][j],'D h')});
tx(e,180,286,'無関係な2台の100日分（右は約3倍に拡大）','s');
return S},
render:function(S,t,H){var s=H.seg,op=function(e,v){v=v.toFixed(3);if(e._o!==v){e._o=v;e.setAttribute('opacity',v)}},i,d='',w=S.w0,n,y0,hh;
// 1・2：時系列
op(S.g,1-s(t,15,15.5));op(S.t1,1-s(t,5.8,6.2));op(S.q,s(t,4.2,4.8)*(1-s(t,5.8,6.2)));
var key,k=-1,f=1;
if(t<6.2){n=Math.round(100*Math.min(1,Math.max(0,(t-.4)/3.6)));y0=126;hh=84}
else{y0=70;hh=52;var u=t-6.6,T=[0,1.1,2.1,2.9];if(u<2.9){k=u<1.1?0:u<2.1?1:2;f=Math.max(0,(u-T[k])/(T[k+1]-T[k])/.7)}else{k=Math.min(49,3+2*Math.floor((u-2.9)/.19))}
 n=Math.round(100*Math.min(1,f));w=S.runs[k]}
key=k+'/'+n+'/'+y0;if(S.key!==key&&t<15.6){S.key=key;S.a.setAttribute('d',S.line(w,0,n,y0,hh));S.b.setAttribute('d',S.line(w,1,n,y0,hh));S.ax.setAttribute('y1',y0);S.ax.setAttribute('y2',y0);S.day.textContent=n+'日目'}
var sw=1-H.io(t,5.8,6.1,6.3,6.7);op(S.a,sw);op(S.b,sw);
op(S.c,H.io(t,6.2,6.8,15,15.5));var cnt=0,sig=0;
if(t>6&&t<15.6)S.dt.forEach(function(q,i){var a=i<3?6.6+[.8,1.8,2.65][i]:9.5+.095*(i-3),v=s(t,a,a+.3);if(v>.5){cnt++;if(q.o)sig++}q.e.setAttribute('cy',(q.y-30*(1-v)).toFixed(1));op(q.e,v)});
S.n1.textContent=cnt?cnt+'回中 '+sig+'回が「有意」':'';
// 3・4：道 → 雲
op(S.p,H.io(t,15.3,15.9,29.6,30));
if(t>15&&t<30.2){var m=s(t,23.6,25.6);n=t<20.2?Math.max(1,Math.round(100*Math.min(1,(t-15.9)/3.9))):100;var l='',P=S.P,x,y;
for(i=0;i<n;i++){x=P[i][0]+(P[i][2]-P[i][0])*m;y=P[i][1]+(P[i][3]-P[i][1])*m;d+='M'+x.toFixed(1)+','+y.toFixed(1)+'h0';l+=(i?'L':'M')+x.toFixed(1)+','+y.toFixed(1)}
S.pt.setAttribute('d',d);S.lk.setAttribute('d',l);S.hd.setAttribute('cx',x);S.hd.setAttribute('cy',y);op(S.hd,1-s(t,19.8,20.2));op(S.lk,1-s(t,23,23.6));
var F=S.f[m<.5?0:1];[-88,88].forEach(function(v,j){var X=F.x+v;S.rg.setAttribute('x'+(j+1),X);S.rg.setAttribute('y'+(j+1),F.y+F.k*(X-F.x))});op(S.rg,H.io(t,20.2,20.8,23,23.5)+s(t,25.8,26.4));
S.l1.forEach(function(e){op(e,1-s(t,23.2,23.7))});S.l2.forEach(function(e){op(e,s(t,23.8,24.3))});
S.r.textContent='r＝'+(m<.5?'0.80':Math.abs(F.r).toFixed(2));op(S.r,H.io(t,20.2,20.8,23,23.5)+s(t,25.8,26.4));
S.dn.textContent=m<.5?n+'日':'';}
op(S.e,s(t,30.1,30.8))}});
/* aria: 約34秒のアニメーション。鋼板の厚さの記録から127本の周期の強さを計算すると、1本が平均の6倍を超える。周期のない雑音で50回くり返しても、いちばん高い棒は13回も6倍を超えるが、先に決めた1本は一度も超えない。見比べる本数を増やすほど確率は0.2%から26%へ積み上がる。 */
Teaser.start({day:275,bounds:[0,5.8,14.6,21.6,29.4,34],gate:5.4,
captions:[
'鋼板の厚さを127通りの周期に分けると、<span class="D">1本</span>が平均の6倍を超えた。ロールの偏心を見つけた？',
'周期のない雑音でも、<span class="D">いちばん高い棒</span>は4回に1回ほど6倍を超える。<span class="A">先に決めた1本</span>はほぼ超えない。',
'1本だけ見るなら0.2%。<b>見比べる周期を増やすほど</b>、どれかが6倍を超える確率は積み上がる。',
'見つけた周期は<span class="A">1本に決めて</span>、次の256点で確かめる。偶然の山なら、たいてい消える。',
'同じ高さの山でも、<span class="A">先に決めていた</span>か、<span class="D">後から探した</span>かで、雑音で起きる確率は100倍違う。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k,cs=[];for(i=0;i<256;i++)cs.push(Math.cos(Math.PI*i/128));
function gen(s){var R=H.rng(s);return function(){return Math.sqrt(-2*Math.log(R()+1e-12))*Math.cos(2*Math.PI*R())}}
function ser(N,a){var o=[],i;for(i=0;i<256;i++)o.push(N()+a*cs[28*i%256]);return o}
// 256点の「周期ごとの強さ」127本。平均を1にそろえる
function per(x){var o=[],m=0,j,t,c,s;for(j=1;j<128;j++){c=s=0;for(t=0;t<256;t++){c+=x[t]*cs[j*t&255];s+=x[t]*cs[j*t+192&255]}o.push(c*c+s*s);m+=(c*c+s*s)/127}return o.map(function(v){return v/m})}
S.bar=function(h,x,w,y,u,a,b){var d='',j,z=(w*.8).toFixed(2);for(j=a||0;j<(b==null?127:b);j++)d+='M'+(x+w*j).toFixed(1)+','+y+'v'+(-u*h[j]).toFixed(1)+'h'+z+'V'+y+'z';return d};
var N=gen(773),M=gen(4865),x1=ser(N,0),P=S.P=[per(x1),per(ser(N,0)),per(ser(M,.306)),per(ser(M,.306))];S.J=27;
function bars(p,c,o){return el('path',{'class':c||'',style:c?'':'fill:var(--sub)','fill-opacity':o||1},p)}
function six(p,x,y,u,w){el('line',{x1:x,x2:x+w,y1:y-6*u,y2:y-6*u,'class':'li','stroke-width':1.4,'stroke-dasharray':'5 4'},p);el('line',{x1:x,x2:x+w,y1:y,y2:y,'class':'li','stroke-width':1.2},p)}
// 場面1
var a=S.a=el('g',{},svg),d='';tx(a,20,26,'厚さの記録（1秒おきに256点）','b','start');
x1.forEach(function(v,i){d+=(i?'L':'M')+(20+1.255*i).toFixed(1)+','+(64-9*v).toFixed(1)});el('path',{d:d,fill:'none',style:'stroke:var(--ink)','stroke-width':1.2},a);
S.a2=el('g',{},a);tx(S.a2,20,122,'周期ごとの揺れの強さ（127本）','b','start');six(S.a2,20,268,20,320);tx(S.a2,340,142,'平均の6倍','s','end');
tx(S.a2,20,286,'長い周期','s','start');tx(S.a2,340,286,'短い周期','s','end');
S.ab=bars(S.a2,'',.75);S.ad=bars(S.a2,'fd');S.aq=tx(a,104,164,'この周期？','D b','start');
// 場面2：雑音の棒は互いに独立な指数分布（÷平均）。50回分
var b=S.b=el('g',{},svg),R=H.rng(405);S.runs=[];S.y=238;S.u=21;S.w=1.76;
for(k=0;k<50;k++){var h=[],m=0;for(j=0;j<127;j++){h.push(-Math.log(1-R()));m+=h[j]/127}h=h.map(function(v){return v/m});var q=h.indexOf(Math.max.apply(null,h));S.runs.push({q:q,v:h[q],p:h[30],h:h,e:S.bar(h,18,2*S.w-.2,S.y,S.u,q,q+1).replace('M'+(18+(2*S.w-.2)*q).toFixed(1),'M'+(17.6+S.w*q).toFixed(1)),f:S.bar([h[30]],17.6+S.w*30,2*S.w-.2,S.y,S.u,0,1)})}
six(b,18,S.y,S.u,326);tx(b,18,S.y-6*S.u-6,'平均の6倍','s','start');tx(b,18,24,'周期のない雑音','b','start');tx(b,302,24,'最大の棒の高さ','D b');
S.bb=bars(b,'',.55);S.bd=bars(b,'fd');S.bp=bars(b,'fa');S.cr=el('path',{d:'M'+(19+S.w*30)+','+(S.y+3)+'l-6,9h12z','class':'fa'},b);
var c={};S.dots=S.runs.map(function(r){var z=Math.floor(r.v/.3);c[z]=(c[z]||0)+1;return el('circle',{cx:262+6.4*(c[z]-1),cy:S.y-S.u*(z+.5)*.3,r:2.9,'class':r.v>6?'fd':'',style:r.v>6?'':'fill:var(--sub)'},b)});
S.n1=tx(b,344,268,'','D b','end');S.n2=tx(b,344,290,'','A b','end');tx(b,18,268,'最大の棒が6倍超','D b','start');tx(b,18,290,'先に決めた1本が6倍超','A b','start');
// 場面3：m 本を見比べたとき、どれかが平均の6倍を超える確率（包除原理）
var C=S.c=el('g',{},svg);S.pr=[0];for(i=1;i<128;i++){var s=0,t=1;for(k=1;k<=i&&k*6<127;k++){t*=(i-k+1)/k;s+=(k%2?1:-1)*t*Math.pow(1-6*k/127,126)}S.pr.push(s)}
six(C,20,122,14,320);tx(C,20,32,'平均の6倍','s','start');S.cw=el('rect',{x:20,y:20,height:102,style:'fill:var(--mk)','fill-opacity':.55},C);S.cb=bars(C,'',.8);S.cb.setAttribute('d',S.bar(P[0],20,2.52,122,14));
tx(C,20,160,'どれかが6倍を超える確率','b','start');el('line',{x1:20,x2:340,y1:270,y2:270,'class':'li','stroke-width':1.2},C);
S.cl=el('path',{fill:'none','class':'ld','stroke-width':4,'stroke-linecap':'round'},C);S.cd=el('circle',{r:6.5,'class':'fd'},C);S.cn=tx(C,0,0,'','D h');S.cm=tx(C,180,290,'','b');
// 場面4：次のデータで確かめる
var D=S.d=el('g',{},svg);S.r4=[[132,'偶然の山'],[270,'本物の周期']].map(function(r,i){six(D,20,r[0],13,320);tx(D,20,r[0]-98,r[1],'b','start');
 var o={y:r[0],b:bars(D,'',.55),p:bars(D,'fd'),q:bars(D,'fa'),c:el('path',{d:'M91,'+(r[0]+3)+'l-6,9h12z','class':'fa'},D),n:tx(D,106,r[0]-84,'','h','start')};return o});
S.d1=tx(D,340,34,'はじめの256点','b','end');S.d2=tx(D,340,34,'次の256点','A b','end');tx(D,340,290,'破線は平均の6倍（模擬データ）','s','end');
// 場面5
var E=S.e=el('g',{},svg);[0,1].forEach(function(j){var x=22+172*j,w=1.14;six(E,x,176,18,146);bars(E,'',j?.6:.22).setAttribute('d',S.bar(P[0],x,w,176,18));
 bars(E,j?'fd':'fa').setAttribute('d',S.bar([P[0][27]],x+27*w-1.2,3.6,176,18,0,1));tx(E,x+73,36,['先に決めた1本','127本から探した'][j],(j?'D':'A')+' b');tx(E,x+73,240,['0.2%','26%'][j],(j?'D':'A')+' h')});
el('path',{d:'M'+(23+27*1.14)+',179l-6,9h12z','class':'fa'},E);tx(E,180,212,'雑音だけで、平均の6倍を超える確率','');tx(E,180,276,'破線：平均の6倍','s');
return S},
render:function(S,t,H){var s=H.seg,op=function(e,v){v=v.toFixed(3);if(e._o!==v){e._o=v;e.setAttribute('opacity',v)}},P=S.P,J=S.J,g,i,k;
function up(e,key,f){if(e._k!==key){e._k=key;e.setAttribute('d',f())}}
op(S.a,s(t,.1,.6)*(1-s(t,5.8,6.2)));op(S.a2,s(t,1.2,1.7));op(S.aq,s(t,4,4.5));
if(t<6.3){g=s(t,1.6,3.4);up(S.ab,g,function(){return S.bar(P[0],20,2.52,268,20*g)});up(S.ad,g,function(){return S.bar([P[0][J]],19.6+2.52*J,3.4,268,20*g,0,1)});op(S.ad,s(t,3.4,3.8))}
// 50回のやり直し
op(S.b,H.io(t,6.2,6.8,14.6,15));
if(t>6&&t<15.1){var A=function(i){return i<3?7+1.05*i:10.1+.072*(i-3)};k=0;for(i=0;i<50;i++)if(t>=A(i))k=i;if(k>2)k=3+2*Math.floor((k-3)/2);var r=S.runs[k];
up(S.bb,k,function(){return S.bar(r.h,18,S.w,S.y,S.u)});up(S.bd,k,function(){return r.e});up(S.bp,k,function(){return r.f});
var n=0,c=0,c2=0;S.dots.forEach(function(e,i){var a=A(i)+(i<3?.35:0),v=s(t,a,a+.2);op(e,v);if(v>.5){n++;if(S.runs[i].v>6)c++;if(S.runs[i].p>6)c2++}});
S.n1.textContent=n+'回中 '+c+'回';S.n2.textContent=n+'回中 '+c2+'回'}
// 見比べる本数を増やす
op(S.c,H.io(t,15,15.6,21.6,22));
if(t>14.8&&t<22.2){var m=1+Math.round(126*s(t,17,20.2)),d='M20,270',x;S.cw.setAttribute('width',2.52*m);
for(i=1;i<=m;i++){x=20+2.52*i;d+='L'+x.toFixed(1)+','+(270-340*S.pr[i]).toFixed(1)}
S.cl.setAttribute('d',d);var y=270-340*S.pr[m];S.cd.setAttribute('cx',x);S.cd.setAttribute('cy',y);S.cn.setAttribute('x',Math.min(x+8,312));S.cn.setAttribute('y',y-16);S.cn.setAttribute('text-anchor',x<100?'start':'end');if(x>=100)S.cn.setAttribute('x',x-14);
S.cn.textContent=(100*S.pr[m]).toFixed(m<20?1:0)+'%';S.cm.textContent='見比べた周期 '+m+'本'}
// 次のデータで確かめる
op(S.d,H.io(t,22,22.6,29.4,29.8));
if(t>21.8&&t<30){var f=s(t,25.4,26.6);op(S.d1,1-s(t,25,25.4));op(S.d2,s(t,25.4,25.8));
S.r4.forEach(function(o,i){var h=P[2*i],q=P[2*i+1],z=h.map(function(v,j){return v+(q[j]-v)*f});
up(o.b,f,function(){return S.bar(z,20,2.52,o.y,13)});up(o.p,f,function(){return S.bar([z[J]],19.4+2.52*J,3.8,o.y,13,0,1)});up(o.q,f,function(){return S.bar([z[J]],19.4+2.52*J,3.8,o.y,13,0,1)});
var b=s(t,24,24.5);op(o.p,1-b);op(o.q,b);op(o.c,b);o.n.textContent=(f<.5?h[J]:q[J]).toFixed(1)+'倍';op(o.n,Math.min(1,Math.abs(f-.5)*3))})}
op(S.e,s(t,29.9,30.6))}});
/* aria: 約34秒のアニメーション。ふらふら動く炉の温度を、直近何回の平均で当てるかを1回から100回まで変えると、ずれは2.0℃から0.97℃へ下がり、8回を過ぎると増えて100回で2.57℃になる。予想を立てて測り、外れた分の2割だけ直すカルマンフィルタは0.89℃で、これより小さい。 */
Teaser.start({day:276,bounds:[0,5.8,14.6,23,29.6,34],gate:5.4,
captions:[
'誤差2℃の温度計で、動き続ける炉を1分おきに測った。今を知るなら<b>最新の1回</b>？　<span class="A">100回の平均</span>？',
'<span class="A">平均する回数</span>を増やすと、ずれは減り、<b>8回</b>を過ぎると増える。<span class="D">本当の温度</span>が動いた昔まで混ざるから。',
'もっと良いのは、予想 → 測る → <b>外れた分の2割だけ直す</b>。<span class="B">このくり返し</span>で、ずれは <b>0.89℃</b>。',
'直す割合は、<span class="D">炉の動き</span>と測定誤差の比で決まる。よく動く炉なら、昔を<b>早く忘れる</b>。',
'動くものを追うときは、集めるのと同じくらい<b>忘れる</b>ことが大事。この炉では<span class="B" style="white-space:nowrap">古いほど軽く</span>がいちばん近い。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,X=S.X=function(n){return 345-3.3*(n-1)},T=S.T=function(v){return 140-9.4*(v-844.2)},E=S.E=function(n){return Math.sqrt(4/n+.2*(n-1)*(2*n-1)/6/n)},Q=S.Q=function(e){return 254-34*e},R=S.R=function(e){return 250-74*e};
// 炉の温度（分散0.2のランダムウォーク）と測定値（標準偏差2℃）を100分ぶん
var r=H.rng(8707),g=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())},m=850,mu=S.mu=[],y=S.y=[],k=S.k=[];
for(i=0;i<100;i++){mu.push(m);y.push(m+2*g());m+=Math.sqrt(.2)*g();k.push(i?k[i-1]+.2*(y[i]-k[i-1]):y[0])}
S.cum=[0];for(i=0;i<100;i++)S.cum.push(S.cum[i]+y[99-i]);
// 場面1・2（上）：測定値の列
var a=S.a=el('g',{},svg);S.win=el('rect',{y:38,height:108,fill:'var(--mk)'},a);
var d='';for(i=0;i<100;i++)d+='M'+(X(100-i)-2.4).toFixed(1)+','+T(y[i]).toFixed(1)+'a2.4,2.4 0 1,0 4.8,0a2.4,2.4 0 1,0 -4.8,0';
S.pts=el('path',{d:d,style:'fill:var(--sub)'},a);S.tr=el('path',{d:'M'+mu.map(function(v,i){return X(100-i).toFixed(1)+','+T(v).toFixed(1)}).join('L'),'class':'ld',fill:'none','stroke-width':3},a);
S.av=el('line',{'class':'la','stroke-width':4,'stroke-linecap':'round'},a);S.la=el('circle',{cx:X(1),cy:T(y[99]),r:6,style:'fill:var(--ink)'},a);
var q=S.q=el('g',{},svg);tx(q,14,30,'炉の温度の測定値（100分ぶん）','','start');tx(q,X(1),164,'今','b');tx(q,X(100),164,'100分前','s','start');
S.g1=el('g',{},q);el('circle',{cx:24,cy:201,r:6,style:'fill:var(--ink)'},S.g1);tx(S.g1,42,206,'最新の1回だけ','b','start');tx(S.g1,346,208,'ずれ ?℃','h','end');
S.g2=el('g',{},q);el('line',{x1:14,x2:34,y1:237,y2:237,'class':'la','stroke-width':4},S.g2);tx(S.g2,42,242,'100回の平均','A b','start');tx(S.g2,346,244,'ずれ ?℃','A h','end');
S.g3=tx(q,180,282,'本当の温度は1分ごとに標準偏差0.45℃動く','s');
// 場面2（下）：回数とずれ
var b=S.b=el('g',{},svg);S.hn=tx(b,14,28,'','A b','start');S.he=tx(b,346,28,'','A h','end');tx(b,190,166,'平均的なずれ（℃）','s');
el('line',{x1:14,x2:350,y1:254,y2:254,'class':'li','stroke-width':1.5},b);
S.lt=tx(b,180,28,'本当の温度','D');[[100,'100回','start'],[60,'60回','middle'],[30,'30回','middle'],[8,'8回','middle']].forEach(function(v){tx(b,X(v[0]),272,v[1],'s',v[2])});tx(b,180,291,'ここから今までを平均','s');
S.P=[];for(i=0;i<=99;i++)S.P.push(X(i+1).toFixed(1)+','+Q(E(i+1)).toFixed(1));S.cv=el('path',{'class':'la',fill:'none','stroke-width':3.5},b);S.cu=el('line',{y1:38,y2:254,'class':'la','stroke-width':1.5,'stroke-dasharray':'4 4'},b);S.cd=el('circle',{r:6,'class':'fa'},b);
S.mn=el('g',{},b);el('circle',{cx:X(8),cy:Q(E(8)),r:6,'class':'fa'},S.mn);tx(S.mn,X(8)-14,Q(E(8))+22,'8回で 0.97','A b');
// 場面3：最後の6回を拡大
var c=S.c=el('g',{},svg),U=S.U=function(j){return 40+56*j},Z=y.slice(94).concat(k.slice(93),mu.slice(94)),lo=Math.min.apply(0,Z),hi=Math.max.apply(0,Z),V=S.V=function(v){return 244-184*(v-lo)/(hi-lo)};S.j0=94;
el('path',{d:'M'+[0,1,2,3,4,5].map(function(j){return U(j)+','+V(mu[94+j]).toFixed(1)}).join('L'),'class':'ld',fill:'none','stroke-width':2.5,'stroke-opacity':.55},c);S.ct=tx(c,14,274,'本当の温度（ふつうは見えない）','D','start');
S.kl=el('path',{'class':'lb',fill:'none','stroke-width':3},c);S.st=[0,1,2,3,4,5].map(function(j){var o={};
o.gp=el('line',{x1:U(j),x2:U(j),style:'stroke:var(--ink)','stroke-width':1.5,'stroke-dasharray':'3 4'},c);o.y=el('circle',{cx:U(j),cy:V(y[94+j]),r:5.5,style:'fill:var(--ink)'},c);
o.p=el('circle',{cx:U(j),cy:V(k[93+j]),r:6,'class':'lb',style:'fill:var(--bg)','stroke-width':2},c);o.f=el('circle',{cx:U(j),r:6,'class':'fb'},c);return o});
tx(c,14,293,'○ 予想　● 測定値','s','start');S.h1=tx(c,14,30,'','b','start');S.h2=tx(c,346,30,'','B b','end');S.h3=tx(c,346,276,'平均的なずれ 0.89℃','B h','end');
// 場面4：測定値の重み
var w=S.w=el('g',{},svg);S.w1=tx(w,14,30,'','D b','start');S.w2=tx(w,14,58,'','B h','start');S.wb=[];
for(i=0;i<28;i++)S.wb.push(el('rect',{x:334-12*i,width:10,'class':'fb','fill-opacity':.8},w));
el('line',{x1:8,x2:350,y1:250,y2:250,'class':'li','stroke-width':1.5},w);tx(w,339,270,'今','b');tx(w,14,270,'27分前','s','start');tx(w,180,270,'それぞれの測定値にかける重み','s');S.wn=tx(w,14,100,'','b','start');
// 場面5
var f=S.f=el('g',{},svg);el('line',{x1:10,x2:350,y1:250,y2:250,'class':'li','stroke-width':1.5},f);S.fc=el('path',{d:'M'+S.P.map(function(p,i){return X(i+1).toFixed(1)+','+R(E(i+1)).toFixed(1)}).join('L'),'class':'la',fill:'none','stroke-width':3.5},f);
[1,8,100].forEach(function(n){el('circle',{cx:X(n),cy:R(E(n)),r:6,'class':'fa'},f)});
tx(f,14,24,'↑平均的なずれ（℃）','s','start');tx(f,40,50,'100回の平均 2.57','A b','start');tx(f,334,98,'最新の1回 2.00','A b','end');tx(f,322,128,'8回 0.97','A b','end');el('line',{x1:317,y1:134,x2:X(8)-1,y2:R(E(8))-9,'class':'la','stroke-width':1.5,'stroke-dasharray':'3 3'},f);
S.fk=el('g',{},f);el('line',{x1:14,x2:346,y1:R(.894),y2:R(.894),'class':'lb','stroke-width':3.5,'stroke-dasharray':'8 5'},S.fk);tx(S.fk,14,R(.894)+24,'古いほど軽く（カルマンフィルタ） 0.89','B b','start');
tx(f,180,272,'← 平均する回数を増やす','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,i;
op(S.a,s(t,0,.5)*(1-s(t,14.3,14.7)));op(S.q,1-s(t,5.5,5.9));op(S.g1,s(t,1.4,2));op(S.g2,s(t,2.4,3));op(S.g3,s(t,3.6,4.2));
var on=s(t,6,6.5),n=t<5.7?100:1+7*s(t,6.8,9.2)+92*s(t,9.8,12.8),m=Math.min(99,Math.floor(n)),z=n-m,av=(S.cum[m]*(1-z)/m+S.cum[m+1>100?100:m+1]*z/(m+1)),xs=X(n)-1.6;
if(n>=100)av=S.cum[100]/100;
S.win.setAttribute('x',xs);S.win.setAttribute('width',347-xs);op(S.win,on);op(S.tr,s(t,6.2,6.9));
S.av.setAttribute('x1',X(n));S.av.setAttribute('x2',X(1));S.av.setAttribute('y1',S.T(av));S.av.setAttribute('y2',S.T(av));op(S.av,t<5.7?io(t,2.4,3,5.3,5.6):on);op(S.la,s(t,1.4,2)*(1-s(t,6.8,7.2)));
op(S.b,on*(1-s(t,14.3,14.7)));S.hn.textContent=n<1.5?'最新の1回だけ':'直近'+Math.round(n)+'回の平均';S.he.textContent='ずれ '+S.E(Math.round(n)).toFixed(2)+'℃';
var P=S.P.slice(0,m);S.cd.setAttribute('cx',X(n));S.cd.setAttribute('cy',S.Q(S.E(n)));P.push(X(n).toFixed(1)+','+S.Q(S.E(n)).toFixed(1));S.cv.setAttribute('d','M'+P.join('L'));S.cu.setAttribute('x1',X(n));S.cu.setAttribute('x2',X(n));op(S.mn,s(t,9.2,9.7));
// 場面3：1回1.15秒で6回
op(S.c,io(t,14.8,15.3,22.7,23.1));var j=Math.max(0,Math.min(5,Math.floor((t-15.2)/1.05))),K=S.k,V=S.V,U=S.U,d='';
S.st.forEach(function(o,i){var a=15.2+1.05*i,e=K[93+i]+(K[94+i]-K[93+i])*s(t,a+.6,a+.9);op(o.p,s(t,a,a+.2));op(o.y,s(t,a+.25,a+.4));op(o.gp,s(t,a+.35,a+.55));op(o.f,s(t,a+.5,a+.6));
o.gp.setAttribute('y1',V(K[93+i]));o.gp.setAttribute('y2',V(S.y[94+i]));o.f.setAttribute('cy',V(e));if(t>=a+.6)d+=(d?'L':'M')+U(i)+','+V(e).toFixed(1)});
S.kl.setAttribute('d',d||'M0,0');var v=S.y[94+j]-K[93+j],sg=function(x){return(x<0?'−':'＋')+Math.abs(x).toFixed(1)+'℃'};
S.h1.textContent='予想から '+sg(v)+' 外れた';op(S.h1,t>=15.6?1:0);S.h2.textContent=sg(.2*v)+' だけ直す';op(S.h2,t>=15.9?1:0);op(S.h3,s(t,21.5,22));op(S.ct,1-s(t,21.1,21.5));
// 場面4：τ を 0.45→1.5→0.1→0.45 と動かす
op(S.w,io(t,23.2,23.7,29.3,29.7));var l=Math.log,u=Math.exp(l(Math.sqrt(.2))+(l(1.5)-l(Math.sqrt(.2)))*s(t,24.1,25.2)+(l(.1)-l(1.5))*s(t,25.9,27.4)+(l(Math.sqrt(.2))-l(.1))*s(t,28,28.6)),r=u*u/4,k=(-r+Math.sqrt(r*r+4*r))/2;
S.w1.textContent='炉の動き 1分に '+u.toFixed(2)+'℃（測定誤差 2℃）';S.w2.textContent='直す割合 '+Math.round(100*k)+'%';
S.wb.forEach(function(b,i){var h=250*k*Math.pow(1-k,i);b.setAttribute('height',h);b.setAttribute('y',250-h)});
S.wn.textContent=u>1.2?'よく動く → すぐ忘れる':'ほぼ動かない → 長く覚える';op(S.wn,u>1.2||u<.15?1:0);
op(S.f,s(t,29.8,30.4));op(S.fk,s(t,30.8,31.4))}});
/* aria: 約34秒のアニメーション。検査装置の稼働率を50%から95%へ上げていくと、平均待ち時間は5分から20分、45分、95分へと急に伸びる。20分ぶん固まって届いた遅れは余裕でしか取り戻せず、余裕が2割なら100分、1割なら200分かかる。装置を2台にするとき、列を1本にまとめれば待ちは4.1分から1.3分になる。 */
Teaser.start({day:277,bounds:[0,5.6,13.6,21,29.4,34],gate:5.2,
captions:[
'<span class="A">稼働率</span>80%の検査装置で、待ちは平均20分。注文が増えて90%に。まだ<span class="B">余裕</span>は1割。<span class="D">待ち</span>は何分？',
'答えは<b>45分</b>。<span class="D">待ち</span>を決めるのは稼働率ではなく、<span class="B">余裕</span>の逆数。<b>余裕が半分になると、待ちは倍以上</b>。',
'部品は<b>固まって</b>届く日がある。たまった<span class="D">遅れ</span>を取り戻せるのは、<span class="B">余裕</span>のぶんだけ。',
'2台に増やすなら、<b>列は1本</b>に。別々の列では、片方が待っているのに、もう片方が空く。',
'あと1割の<span class="B">余裕</span>は、残り物ではない。<b>固まって届いた遅れを吸収する場所</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,X=S.X=function(r){return 40+300*(r-.5)/.5},Y=S.Y=function(w){return 246-1.75*w},W=S.W=function(r){return 5*r/(1-r)};
// 稼働率の帯（場面1・2・5）
var a=S.a=el('g',{},svg);S.bA=el('rect',{x:14,y:42,height:20,'class':'fa','fill-opacity':.75},a);S.bB=el('rect',{y:42,height:20,'class':'fb'},a);S.tA=tx(a,14,32,'','A b','start');S.tB=tx(a,346,32,'','B b','end');
// 場面1
var q=S.q=el('g',{},svg);S.qr=[0,1].map(function(k){var g=el('g',{},q),y=130+74*k;tx(g,14,y+5,k?'90%':'80%','A b','start');
for(i=0;i<(k?1:4);i++)el('rect',{x:i?232-22*i:248,y:y-9,width:18,height:18,rx:3,'class':'fd'},g);if(k)tx(g,196,y+8,'？','h');
el('rect',{x:240,y:y-18,width:34,height:36,rx:5,'class':'la',fill:'none','stroke-width':2.5},g);tx(g,346,y+7,k?'?分':'20分','D h','end');return g});
S.qn=el('g',{},q);tx(S.qn,180,258,'届く部品は12.5%増えただけ（検査は1個平均5分）','s');tx(S.qn,180,284,'22分？　30分？　もっと？','b');
// 場面2・5：稼働率と待ち
var g=S.g=el('g',{},svg);el('path',{d:'M40,80V246H350','class':'li',fill:'none','stroke-width':1.5},g);[.5,.8,.9,1].forEach(function(r){tx(g,X(r),264,100*r+'%','s')});tx(g,190,286,'稼働率','A b');tx(g,46,90,'↑平均待ち時間','s','start');tx(g,48,138,'到着間隔・検査時間は指数分布','s','start');
S.P=[];for(i=0;i<=120;i++){var r0=.5+.45*i/120;S.P.push(X(r0).toFixed(1)+','+Y(W(r0)).toFixed(1))}
S.cv=el('path',{'class':'ld',fill:'none','stroke-width':4},g);S.dt=el('circle',{r:6.5,'class':'fd'},g);S.dl=el('line',{y2:246,'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 4'},g);S.wt=tx(g,0,0,'','D h','end');
S.mk=[[.8,'20分'],[.9,'45分']].map(function(m){var o=el('g',{},g),x=X(m[0]),y=Y(W(m[0]));el('path',{d:'M40,'+y+'H'+x+'V246','class':'li',fill:'none','stroke-width':1.3,'stroke-dasharray':'4 4'},o);el('circle',{cx:x,cy:y,r:6,'class':'fd'},o);tx(o,48,y-7,m[1],'D b','start');return o});
S.fm=tx(g,48,120,'待ち ＝ 検査5分 × 稼働率 ÷ 余裕','b','start');
// 場面3：20分ぶんの遅れが、余裕の速さで減る
var b=S.b=el('g',{},svg),B=S.B=function(m){return 34+1.48*m},V=S.V=function(w){return 232-7*w};
tx(b,14,30,'たまった仕事（分）','D b','start');el('path',{d:'M34,60V232H352','class':'li',fill:'none','stroke-width':1.5},b);[0,50,100,150,200].forEach(function(m){tx(b,B(m),250,m,'s')});tx(b,190,272,'固まって届いてからの時間（分）','s');
S.f=[[.2,'余裕2割：100分','start',42,222],[.1,'余裕1割：200分','end',330,150]].map(function(r){var o={m:r[0]};o.a=el('path',{'class':'fd','fill-opacity':.16},b);o.l=el('line',{'class':'ld','stroke-width':3.5},b);if(r[0]==.2)o.l.setAttribute('stroke-dasharray','8 5');o.d=el('circle',{r:6,'class':'fd'},b);o.t=tx(b,r[3],r[4],r[1],'B b',r[2]);return o});
S.bk=el('g',{},b);for(i=0;i<4;i++)el('rect',{x:16,y:V(5*i+5)+2,width:32,height:31,rx:3,'class':'fd','fill-opacity':.85},S.bk);S.bt=tx(b,58,V(20)+8,'検査4個ぶんが一度に到着','','start');tx(b,180,292,'その後は平均どおりに届くとした場合','s');
// 場面4：同じ8個（到着・検査時間・行き先）を、2列と1列で流す
var N=S.N=[[0,6,0],[.6,5,0],[1.2,3,1],[2,5,0],[5,3,0],[6.2,3,1],[6.8,6,0],[8,3,0]],fr=[0,0],one=[0,0];S.J=[[],[]];
N.forEach(function(n){var k=n[2],s=Math.max(n[0],fr[k]);fr[k]=s+n[1];S.J[0].push([n[0],s,s+n[1],k]);k=one[0]<=one[1]?0:1;s=Math.max(n[0],one[k]);one[k]=s+n[1];S.J[1].push([n[0],s,s+n[1],k])});
var c=S.c=el('g',{},svg);S.K=[0,1].map(function(m){var o={y:74+134*m,p:[],b:[],n:tx(c,14,82+134*m,'','','start')},y=o.y;tx(c,14,y-44,m?'列は1本':'別々の列','b','start');if(!m)tx(c,72,y-44,'（無作為に振り分け）','s','start');S['w'+m]=tx(c,346,y-42,m?'待ち 平均1.3分':'待ち 平均4.1分','D h','end');
for(j=0;j<2;j++){o.b.push([el('rect',{x:262,y:y-14+44*j,width:34,height:34,rx:5,'class':'la',fill:'none','stroke-width':2.5},c),tx(c,304,y+8+44*j,'空き','B b','start')])}
for(j=0;j<8;j++)o.p.push(el('rect',{width:18,height:18,rx:3,'class':'fd'},c));return o});
tx(c,180,292,'枠が検査装置。平均は、稼働率45%の2台で長く続けた場合','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y,W=S.W,i;
var end=s(t,29.8,30.4),on=s(t,5.8,6.3)*(1-s(t,13.3,13.7));
// 帯：80→90（問い）、50→95→90（場面2）、80→90（まとめ）
var r=t<5.7?.8+.1*s(t,2,3):t<20?.5+.3*s(t,6.4,7.6)+.1*s(t,8.2,9.4)+.05*s(t,10,11)-.05*s(t,11.6,12.4):.8+.1*s(t,31,32.4);
op(S.a,1-s(t,13.3,13.7)+end);S.bA.setAttribute('width',332*r);S.bB.setAttribute('x',14+332*r);S.bB.setAttribute('width',332*(1-r));S.tA.textContent='稼働率 '+Math.round(100*r)+'%';S.tB.textContent='余裕 '+Math.round(100*(1-r))+'%';
op(S.q,1-s(t,5.4,5.8));op(S.qr[0],s(t,.5,1.1));op(S.qr[1],s(t,2,2.6));op(S.qn,s(t,3.4,4));
op(S.g,on+end);var hi=t<20?(t<11?r:.95):.95,n=Math.floor((hi-.5)/.45*120+1e-6);S.cv.setAttribute('d','M'+S.P.slice(0,n+1).join('L')+'L'+X(hi).toFixed(1)+','+Y(W(hi)).toFixed(1));
var x=X(r),y=Y(W(r));S.dt.setAttribute('cx',x);S.dt.setAttribute('cy',y);S.dl.setAttribute('x1',x);S.dl.setAttribute('x2',x);S.dl.setAttribute('y1',y);S.wt.setAttribute('x',Math.max(96,x-12));S.wt.setAttribute('y',Math.max(96,y-8));S.wt.textContent=Math.round(W(r))+'分';
op(S.mk[0],t<20?s(t,7.7,8.1):1);op(S.mk[1],t<20?s(t,9.4,9.8):s(t,32.2,32.6));op(S.fm,s(t,30.6,31.2));
// 場面3
op(S.b,io(t,13.8,14.3,20.7,21.1));var m=200*Math.max(0,Math.min(1,(t-15.8)/3.8)),k0=s(t,14.4,15);op(S.bk,k0*(1-s(t,15.6,16)));op(S.bt,k0*(1-s(t,15.8,16.2)));
S.f.forEach(function(o){var T=20/o.m,u=Math.min(m,T),w=20-o.m*u,B=S.B,V=S.V;o.l.setAttribute('x1',B(0));o.l.setAttribute('y1',V(20));o.l.setAttribute('x2',B(u));o.l.setAttribute('y2',V(w));o.a.setAttribute('d','M'+B(0)+','+V(20)+'L'+B(u)+','+V(w)+'V'+V(0)+'H'+B(0)+'z');o.d.setAttribute('cx',B(u));o.d.setAttribute('cy',V(w));var z=t>15.6?1:0;op(o.l,z);op(o.d,z);op(o.a,z);op(o.t,m>=T?s(t,15.8+3.8*T/200,16.2+3.8*T/200):0)});
// 場面4：図の時計は1秒で2.6分進む
op(S.c,io(t,21.2,21.7,29.1,29.5));var c=2.6*(t-21.9);
S.K.forEach(function(o,q){var J=S.J[q],busy=[0,0];J.forEach(function(p,i){var k=p[3],y0=o.y-6+(q?22:44*k),ah=0,j;for(j=0;j<i;j++)if(q||J[j][3]===k)ah+=1-s(c,J[j][1]-.25,J[j][1]+.25);
var go=s(c,p[1]-.25,p[1]+.25),x=236-24*ah;x+=(270-x)*go;x-=70*(1-s(c,p[0]-.8,p[0]));var y=y0+(o.y-6+44*k-y0)*go;o.p[i].setAttribute('x',x);o.p[i].setAttribute('y',y);op(o.p[i],s(c,p[0]-.8,p[0]-.2)*(1-s(c,p[2]-.3,p[2])));if(c>=p[1]&&c<p[2])busy[k]=1});
var wait=J.filter(function(p){return c>=p[0]&&c<p[1]-.1}).length;o.n.textContent='待っている '+wait+'個';o.b.forEach(function(b,k){op(b[1],busy[k]?0:c<0?0:1);b[1].setAttribute('class',wait&&!busy[k]?'D b':'B b')})});
op(S.w0,s(t,26.6,27.1));op(S.w1,s(t,27.4,27.9))}});
/* aria: 約34秒のアニメーション。1000時間で12回の故障を順に積むと、前半に8回あり、曲線はだんだん寝ていく。次の500時間の見込みは6回ではなく3.1回。起きるはずの回数を目盛りにした時計に取り替えると、前半と後半が6回ずつになる。いまのペースは曲線のいまの傾きで、148時間に1回。 */
Teaser.start({day:278,bounds:[0,5,14,21,27.6,34],gate:4.6,
captions:[
'装置を直しながら1000時間動かし、<span class="A">故障は12回</span>。平均は83時間に1回。では、<span class="D">次の500時間</span>は？',
'順に積むと、<span class="A">12回のうち8回は前半</span>。<span class="D">あてはめた曲線</span>では、次の500時間の見込みは<b>6回でなく3.1回</b>。',
'<span class="D">起きるはずの回数</span>を目盛りにすると、混んだ時間は伸び、すいた時間は縮む。<b>ペースは一定に戻る</b>。',
'注文でも同じ。1日144件のままでも、<span class="D">昼夜の差</span>がつくだけで、1分以内に続く注文は増える。',
'<span class="B">総数÷総時間</span>は、これまでの平均。<span class="D">いまのペース</span>は、曲線の<b>いまの傾き</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,T=S.T=[8,35,41,82,155,185,297,361,516,564,754,892],q=0;
T.forEach(function(t){q+=Math.log(1000/t)});var b=S.b=12/q; // 最尤推定 0.564
var L=S.L=function(t){return 12*Math.pow(t/1000,b)};
var X=S.X=function(t){return 34+.2*t},Y=S.Y=function(n){return 236-11*n};
var cross=function(p,x,y,r){return el('path',{d:'M'+(x-r)+','+(y-r)+'l'+2*r+','+2*r+'m0,'+(-2*r)+'l'+(-2*r)+','+2*r,'class':'la','stroke-width':3,'stroke-linecap':'round'},p)};
// 場面1
var g=S.q=el('g',{},svg);el('rect',{x:20,y:52,width:204,height:104,rx:8,'class':'fa','fill-opacity':.14},g);tx(g,122,40,'これまでの1000時間','A b');
S.cr=T.map(function(_,i){return cross(g,47+30*(i%6),84+32*Math.floor(i/6),6)});tx(g,122,147,'故障 12回','A b');
S.nx=el('g',{},g);el('rect',{x:236,y:52,width:104,height:104,rx:8,'class':'ld',fill:'none','stroke-width':2,'stroke-dasharray':'6 5'},S.nx);tx(S.nx,288,40,'次の500時間','D b');tx(S.nx,288,113,'？回','D h');
S.gs=['平均どおり 6回？','もっと多い？','もっと少ない？'].map(function(s,i){return tx(g,180,200+32*i,s,'b')});
// 場面2・5：累積回数
var c=S.c=el('g',{},svg);el('path',{d:'M34,24V236H350','class':'li',fill:'none','stroke-width':1.5},c);
[0,500,1000].forEach(function(t){tx(c,X(t),253,t,'s')});tx(c,350,253,'時間','s','end');[6,12].forEach(function(n){tx(c,28,Y(n)+4,n,'s','end')});tx(c,40,30,'故障の累積回数','s','start');
S.fu=el('g',{},c);el('rect',{x:X(1000),y:38,width:100,height:198,style:'fill:var(--line)','fill-opacity':.5},S.fu);
S.avg=el('path',{'class':'lb',fill:'none','stroke-width':2.5,'stroke-dasharray':'7 5'},c);
S.st=el('path',{'class':'la',fill:'none','stroke-width':3},c);S.mk=T.map(function(t){return cross(c,X(t),236,3.5)});
S.cv=el('path',{'class':'ld',fill:'none','stroke-width':3.5},c);
S.n2=el('g',{},c);tx(S.n2,X(1250),208,'次の500時間','b');S.p6=tx(S.n2,X(1110),62,'+6回','B b');S.p3=tx(S.n2,X(1250),134,'','D h');
S.ct=tx(c,110,286,'','A h');
S.tg=el('line',{'class':'ld','stroke-width':3},c);S.td=el('circle',{r:6.5,'class':'fd'},c);
S.e=el('g',{},c);S.e1=tx(S.e,96,72,'平均 83時間に1回','B b');S.e2=tx(S.e,180,286,'','D h');
// 場面3：時計の取り替え
var w=S.w=el('g',{},svg),U=S.U=function(p){return 24+312*p};
tx(w,24,40,'元の時計（時間）','A b','start');el('line',{x1:24,x2:336,y1:80,y2:80,'class':'li','stroke-width':3},w);
[0,500,1000].forEach(function(t){el('line',{x1:U(t/1000),x2:U(t/1000),y1:72,y2:88,'class':'li','stroke-width':1.5},w)});[0,500,1000].forEach(function(t){tx(w,U(t/1000),62,t,'s')});
S.h1=[tx(w,U(.25),104,'前半 8回','b'),tx(w,U(.75),104,'後半 4回','b')];
el('line',{x1:24,x2:336,y1:206,y2:206,'class':'li','stroke-width':3},w);
S.ln=T.map(function(t){return el('line',{x1:U(t/1000),y1:112,y2:196,'class':'li','stroke-width':1.2,'stroke-opacity':.6},w)});
S.tk=[];for(i=0;i<=10;i++)S.tk.push(el('line',{y1:199,y2:213,'class':'li','stroke-width':1.5},w));
T.forEach(function(t){el('circle',{cx:U(t/1000),cy:80,r:5,'class':'fa'},w)});S.wd=T.map(function(){return el('circle',{cy:206,r:5.5,'class':'fd'},w)});
S.lt=el('g',{},w);[0,6,12].forEach(function(n){tx(S.lt,U(n/12),230,n+'回','D')});
S.h2=[tx(w,U(.25),254,'前半 6回','b'),tx(w,U(.75),254,'後半 6回','b')];tx(w,180,284,'新しい時計（起きるはずの回数）','D b');
// 場面4：昼夜の差
var o=S.o=el('g',{},svg);tx(o,24,30,'1時間あたりの注文数（合計は144件のまま）','s','start');el('line',{x1:24,x2:336,y1:180,y2:180,'class':'li','stroke-width':1.5},o);
S.ob=['夜','昼','夜'].map(function(n,i){var x=[30,105,255][i],W=[75,150,75][i];tx(o,x+W/2,200,n+(i===1?' 12時間':''),'b');return{r:el('rect',{x:x,width:W-3,'class':'fd','fill-opacity':i===1?.7:.35},o),t:tx(o,x+W/2,0,'','D b')}});
tx(o,180,240,'1分以内に続く注文（1日の平均）','b');S.on=tx(o,180,274,'','D h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,V=function(x){return x.toFixed(1)},i,d;
op(S.q,1-s(t,5,5.4));S.cr.forEach(function(c,i){op(c,s(t,.3+.1*i,.5+.1*i))});op(S.nx,s(t,1.8,2.3));S.gs.forEach(function(c,i){op(c,s(t,2.7+.35*i,3.2+.35*i))});
var e=t>25;op(S.c,s(t,5.4,5.9)*(1-s(t,13.8,14.2)+s(t,27.7,28.2)));
// 階段を積む → 曲線をあてはめて先へのばす
var u=e?1000:1000*Math.max(0,Math.min(1,(t-6)/3)),n=0;d='M'+X(0)+','+Y(0);S.T.forEach(function(a,i){if(a<=u){n++;d+='H'+V(X(a))+'V'+V(Y(n))}op(S.mk[i],a<=u&&!e?1:0)});S.st.setAttribute('d',d+'H'+V(X(u)));op(S.st,e?.45:1);
S.ct.textContent=u<500?'故障 '+n+'回':u<1000?'前半8回、後半'+(n-8)+'回':'前半8回、後半4回';S.ct.setAttribute('x',180);op(S.ct,e?0:s(t,5.9,6.2)*(1-s(t,13.7,14)));
var a=e?1000:1500*s(t,9.6,12),v=e?1000:1500*s(t,9.3,11);S.avg.setAttribute('d','M'+X(0)+','+Y(0)+'L'+V(X(v))+','+V(Y(.012*v)));op(S.avg,v>0?1:0);
d='M'+X(0)+','+Y(0);for(i=1;i<=50;i++){var z=a*i*i/2500;d+='L'+V(X(z))+','+V(Y(S.L(z)))}S.cv.setAttribute('d',d);op(S.cv,a>0?1:0);
op(S.fu,e?0:s(t,9.2,9.7));op(S.n2,e?0:s(t,9.2,9.7));op(S.p6,s(t,10.6,11));S.p3.textContent='+'+(S.L(1500)-12).toFixed(1)+'回';op(S.p3,s(t,11.8,12.3));
// 接線：ペース λ(t)
z=60+940*s(t,29,31.8);var l=S.L(z)*S.b/z,w=s(t,28.3,28.8)*(e?1:0),h=Math.min(130,z-8);S.tg.setAttribute('x1',V(X(z-h)));S.tg.setAttribute('x2',V(X(z+h*2.3)));S.tg.setAttribute('y1',V(Y(S.L(z)-l*h)));S.tg.setAttribute('y2',V(Y(S.L(z)+l*h*2.3)));
S.td.setAttribute('cx',V(X(z)));S.td.setAttribute('cy',V(Y(S.L(z))));op(S.tg,w);op(S.td,w);op(S.e,w);
S.e2.textContent=(z>999?'いまは ':Math.round(z)+'時間の時点 ')+Math.round(1/l)+'時間に1回';
// 目盛りを t から Λ(t) へ
op(S.w,H.io(t,14.3,14.8,20.8,21.2));var k=s(t,16,18.6);
S.T.forEach(function(a,i){var p=S.U((1-k)*a/1000+k*S.L(a)/12);S.wd[i].setAttribute('cx',V(p));S.ln[i].setAttribute('x2',V(p))});
S.tk.forEach(function(e,i){var p=S.U((1-k)*i/10+k*S.L(100*i)/12);e.setAttribute('x1',V(p));e.setAttribute('x2',V(p))});
S.h1.forEach(function(e){op(e,s(t,15.1,15.6))});op(S.lt,s(t,18.5,19));S.h2.forEach(function(e){op(e,s(t,19,19.5))});
// 昼夜の差 g：昼 6+g、夜 6−g（件/時）
op(S.o,H.io(t,21.3,21.8,27.4,27.8));var g=4*s(t,22.8,25.4),r=[6-g,6+g,6-g];
S.ob.forEach(function(b,i){var y=180-11*r[i];b.r.setAttribute('y',V(y));b.r.setAttribute('height',V(11*r[i]));b.t.setAttribute('y',V(y-8));b.t.textContent=r[i].toFixed(g>0&&g<4?1:0)+'件'});
S.on.textContent=(12*(6+g)*(1-Math.exp(-(6+g)/60))+12*(6-g)*(1-Math.exp(-(6-g)/60))).toFixed(1)+'組'}});
/* aria: 約34秒のアニメーション。夜間の障害6件を0時から24時の直線に並べると、平均は何もない12時10分になる。直線を曲げて円にすると、6件は0時のまわりに集まる。円を切る位置を変えると数字の平均は飛び回るが、矢印を足した向きは0時9分のまま動かない。 */
Teaser.start({day:279,bounds:[0,5,13,21.4,29,34],gate:4.6,
captions:[
'<span class="A">夜間の障害6件</span>の時刻を<span class="B">足して6で割る</span>と12:10。真昼に当番を増やす？',
'0時と24時は同じ時刻。直線を<b>円に戻す</b>と、<span class="A">6件</span>は0時のまわりにいて、<span class="B">12:10</span>はほぼ真裏。',
'<span class="B">数字の平均</span>は、円を<b>どこで切って</b>伸ばすかで変わる。切り口が障害をまたぐたびに4時間飛ぶ。',
'時刻を、長さ1の<b>矢印</b>にする。6本を6分の1に縮めてつなぐと、<span class="D">矢印の平均</span>は<b>0:09</b>を指す。',
'<span class="D">向き</span>が中心、<span class="D">長さ</span>が集まり具合。散らばるほど短い。<b>一周して戻るデータは円で平均する。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;S.h=[22,23,23.5,.5,1,3];S.R=88;S.cx=180;S.cy=146;
var c=S.c=el('g',{},svg);
S.ln=el('path',{'class':'li',fill:'none','stroke-width':3},c);
S.lb=[[0,'0時'],[6,'6時'],[12,'12時'],[18,'18時'],[24,'24時']].map(function(a){return{h:a[0],t:tx(c,0,0,a[1],'s'),k:el('line',{'class':'li','stroke-width':1.5},c)}});
S.cut=el('g',{},c);el('line',{x1:0,x2:0,y1:-100,y2:-74,'class':'lb','stroke-width':4,'stroke-linecap':'round'},S.cut);S.ctx=tx(c,0,0,'切り口','B b');
S.ar=S.h.map(function(){return H.arrow(c,'a')});S.ar.forEach(function(a){a.g.firstChild.setAttribute('stroke-width',2.5)});
S.d=S.h.map(function(){return el('circle',{r:6.5,'class':'fa'},c)});
S.m=el('path',{'class':'fb'},c);S.mt=tx(c,0,0,'','B h');
S.big=H.arrow(c,'d');S.big.g.firstChild.setAttribute('stroke-width',6);
S.q=tx(svg,180,232,'6件の中心は、本当はどこ？','b');
S.n=tx(svg,180,290,'','B h');S.v=tx(svg,180,290,'','D h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},P=Math.PI,i;
var fmt=function(h){var m=Math.round(((h%24)+24)%24*60)%1440;return Math.floor(m/60)+':'+('0'+m%60).slice(-2)};
// 直線（k=0）を曲げて円（k=1）にし、0時が上に来るまで回す
var k=s(t,6,8.8),ro=P*s(t,8.9,10.4),L=312+(2*P*S.R-312)*k*k,q=2*P*Math.max(k,.0005),cy=110+(S.cy-110)*k;
var raw=function(u){return[L/q*(Math.sin(ro+q*u)-Math.sin(ro)),L/q*(Math.cos(ro)-Math.cos(ro+q*u))]};
// 弧の重心を画面の決まった位置に置く
var gx=L/q*(Math.sin(ro)*Math.sin(q/2)/(q/2)-Math.sin(ro)),gy=L/q*(Math.cos(ro)-Math.cos(ro)*Math.sin(q/2)/(q/2));
var pos=function(h,o){var u=h/24-.5,p=raw(u),a=ro+q*u;return[S.cx+p[0]-gx+o*Math.sin(a),cy+p[1]-gy-o*Math.cos(a)]};
var d='';for(i=0;i<=72;i++){var p=pos(i/3,0);d+=(i?'L':'M')+V(p[0])+','+V(p[1])}S.ln.setAttribute('d',d);
S.lb.forEach(function(l){var a=pos(l.h,22),b=pos(l.h,-5),c=pos(l.h,5);l.t.setAttribute('x',V(Math.max(22,Math.min(338,a[0]))+(k>.9?(l.h===6?8:l.h===18?-8:0):0)*s(k,.9,1)*s(ro,2.6,P)));l.t.setAttribute('y',V(a[1]+4));l.k.setAttribute('x1',V(b[0]));l.k.setAttribute('y1',V(b[1]));l.k.setAttribute('x2',V(c[0]));l.k.setAttribute('y2',V(c[1]));op(l.t,l.h===24?1-s(t,8,8.6):1)});
// 最後の場面だけ、0:09 からのずれを広げてから戻す
var f=1+1.9*s(t,30,31.2)-1.9*s(t,31.5,32.7),C=0,Q=0,hs=S.h.map(function(h){return .1436+(h>12?h-24-.1436:h-.1436)*f});
hs.forEach(function(h){C+=Math.cos(h*P/12)/6;Q+=Math.sin(h*P/12)/6});var Rb=Math.hypot(C,Q),mu=Math.atan2(Q,C);
S.d.forEach(function(e,i){var p=pos(t<29?S.h[i]:hs[i],0);e.setAttribute('cx',V(p[0]));e.setAttribute('cy',V(p[1]));op(e,s(t,.3+.2*i,.6+.2*i))});
// 数字の平均：切り口 c から測る
var c=.75*s(t,14.4,15.2)+1.25*s(t,16.2,16.9)+5*s(t,18,19.6),w=0,z;S.h.forEach(function(h){w+=(h<c-1e-9?h+24:h)/6});
var hop=w;z=s(t,2.2,2.8);var mk=pos(hop%24,0),a=ro+q*(hop%24/24-.5),nx=Math.sin(a),ny=-Math.cos(a);
// 三角の印は線の下側（円では内側）
var ix=mk[0]-nx*4,iy=mk[1]-ny*4,jx=mk[0]-nx*20,jy=mk[1]-ny*20,tx=-ny,ty=nx;
S.m.setAttribute('d','M'+V(ix)+','+V(iy)+'L'+V(jx+9*tx)+','+V(jy+9*ty)+'L'+V(jx-9*tx)+','+V(jy-9*ty)+'z');
var on=z*(1-s(t,21.2,21.6));op(S.m,on);S.mt.textContent='平均 '+fmt(hop);S.mt.setAttribute('x',V(mk[0]));S.mt.setAttribute('y',V(mk[1]+46));op(S.mt,z*(1-s(t,5.4,5.8)));
op(S.q,s(t,3.2,3.7)*(1-s(t,5,5.4)));
S.n.textContent=(t<13.6?'数字の平均 ':'切り口 '+fmt(c)+' → 平均 ')+fmt(hop);op(S.n,s(t,10.4,10.9)*(1-s(t,21.2,21.6)));
var cv=H.io(t,13.4,13.9,21.2,21.6),r=c*P/12;op(S.cut,cv);S.cut.setAttribute('transform','translate('+S.cx+','+S.cy+') rotate('+V(c*15)+')');
op(S.ctx,cv);S.ctx.setAttribute('x',V(S.cx+46*Math.sin(r)));S.ctx.setAttribute('y',V(S.cy-58*Math.cos(r)+5));
// 矢印：中心から → 6分の1に縮めてつなぐ
var x=S.cx,y=S.cy,g=s(t,21.8,22.6);S.ar.forEach(function(e,i){var b=(t<29?S.h[i]:hs[i])*P/12,u=s(t,23.2+.45*i,23.9+.45*i),l=S.R*g*(1-5/6*u),x0=S.cx+(x-S.cx)*u,y0=S.cy+(y-S.cy)*u;
e.set(x0,y0,x0+l*Math.sin(b),y0-l*Math.cos(b));op(e.g,(g>0?1:0)*(1-s(t,28.9,29.3)));x+=S.R/6*Math.sin(b);y-=S.R/6*Math.cos(b)});
var G=s(t,26.6,27.4);S.big.set(S.cx,S.cy,S.cx+S.R*Rb*Math.sin(mu)*G,S.cy-S.R*Rb*Math.cos(mu)*G);op(S.big.g,G>0?1:0);
S.v.textContent=t<29.2||t>32.8?'向き '+fmt(mu*12/P)+'　長さ '+Rb.toFixed(2):'長さ '+Rb.toFixed(2);op(S.v,s(t,27.2,27.7))}});
/* aria: 約34秒のアニメーション。48か月の記録に直線を当てるとt値は14.7。だが傾向ゼロで増減が積み重なるだけの系列を100本作ると、82本が有意な傾向になる。前月との差に直して計算すると、毎月の傾きの95%信頼区間は−0.08〜1.05で、0を含む。 */
Teaser.start({day:280,bounds:[0,5,14,22,29.5,34],gate:4.6,
captions:[
'ある指標の<span class="A">48か月の記録</span>に<span class="D">直線</span>を当てると、t値は14.7。「上昇傾向は確実」と報告してよい？',
'<b>傾向ゼロ</b>で、毎月の増減がでたらめに積み重なる系列を100本。<span class="D">82本が「有意な傾向」</span>になる。',
'同じ乱数でも、前月のずれを引きつぐほど同じ側に続く。<b>同じ証拠を何度も数え</b>、t値がふくらむ。',
'見分ける鍵は<span class="B">前月との差</span>。積み重なる系列とみれば、毎月の傾きの<span class="B">95%区間</span>は0を含む。',
'1つずつ見ると見誤る。確実さを決めるのは<span class="D">t値の大きさ</span>ではなく、<b>ずれの積み重なり方</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 本文 演習2 の記録（最初の測定からのずれ）
var Y=S.Y=[0,.7,-.8,-1.5,2.1,4.3,4.1,1.7,4.6,5.2,2.3,6.2,7.5,11.1,12.2,15.8,13.4,15.7,19.8,21.7,19.8,21.5,20.8,17.9,18.2,22.6,21.3,23,23.6,22.1,25.4,25.5,26.3,26.6,27.8,29.4,29.4,30.5,31.1,30.4,30.2,26.7,25.8,26.7,25,25.4,23.7,23.7,23.1];
S.fit=function(y){var n=48,q=n*(n+1)*(n+2)/12,m=0,b=0,r=0,t;for(t=0;t<=n;t++){m+=y[t]/(n+1);b+=(t-n/2)*y[t]/q}for(t=0;t<=n;t++)r+=Math.pow(y[t]-m-b*(t-n/2),2);return{b:b,m:m,t:b/Math.sqrt(r/(n-1)/q)}};
S.X=function(t){return 30+6.25*t};
S.path=function(y,f,n){var d='';for(var t=0;t<=n;t++)d+=(t?'L':'M')+S.X(t).toFixed(1)+','+f(y[t]).toFixed(1);return d};
function gauss(k){var r=H.rng(k);return function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())}}
function ln(p,c,w){return el('path',{'class':c,fill:'none','stroke-width':w,'stroke-linejoin':'round','stroke-linecap':'round'},p)}
// 場面1・5：記録と直線
var g=S.g=el('g',{},svg),V=S.V=function(v){return 200-3.5*v};
el('line',{x1:30,x2:336,y1:200,y2:200,'class':'li','stroke-width':1.2},g);tx(g,30,218,'0','s');tx(g,330,229,'48か月','s');
S.fan=el('path',{'class':'fb','fill-opacity':.2},g);
S.rec=ln(g,'la',3);S.recd=S.path(Y,V,48);S.rec.setAttribute('d',S.recd);var F=S.fit(Y);
S.reg=el('line',{'class':'ld','stroke-width':3.5,'stroke-linecap':'round',x1:30,y1:V(F.m-24*F.b)},g);S.F=F;
S.a=el('g',{},svg);tx(S.a,40,40,'毎月 +0.65','D b','start');tx(S.a,40,66,'t = '+F.t.toFixed(1),'D h','start');
S.a2=tx(S.a,180,264,'上昇は確実？　まだ言えない？','h');
S.e=el('g',{},svg);tx(S.e,40,36,'直線の t = 14.7','D b','start');tx(S.e,40,60,'傾きの95%区間 −0.08〜1.05','B b','start');
tx(S.e,180,252,'傾向があるとは、まだ言えない','h');tx(S.e,180,280,'月どうしのつながりを忘れると、ない傾向まで見える','s');
// 場面2：傾向ゼロのランダムウォーク100本
var b=S.b=el('g',{},svg),W=S.W=function(v){return 138-4.8*v},r=gauss(2623);S.w=[];
el('line',{x1:30,x2:336,y1:138,y2:138,'class':'li','stroke-width':1.2,'stroke-dasharray':'3 4'},b);
for(j=0;j<100;j++){var y=[0];for(i=0;i<48;i++)y.push(y[i]+r());var f=S.fit(y),sig=Math.abs(f.t)>2.01;
S.w.push({y:y,f:f,sig:sig,e:el('path',{d:S.path(y,W,48),'class':sig?'ld':'li',fill:'none','stroke-width':1.1,'stroke-opacity':.32},b)})}
S.cw=ln(b,'la',3);S.cl=el('line',{'class':'ld','stroke-width':3.5,x1:30,x2:330},b);
S.bt=tx(b,34,30,'','b','start');S.bn=tx(b,180,264,'','D h');S.bs=tx(b,180,288,'|t| が14.7を超えるものも12本','s');
// 場面3：ずれを引きつぐ割合を 0 → 1
var c=S.c=el('g',{},svg);r=gauss(764);S.eps=[];for(i=0;i<49;i++)S.eps.push(r());
S.rl=el('line',{'class':'ld','stroke-width':3,x1:30,x2:330},c);S.cd=[];for(i=0;i<49;i++)S.cd.push(el('circle',{cx:S.X(i),r:4},c));
S.ct=tx(c,34,34,'','D h','start');S.cs=tx(c,330,34,'','b','end');tx(c,34,54,'傾向ゼロの同じ乱数','s','start');
el('line',{x1:60,x2:300,y1:246,y2:246,'class':'li','stroke-width':4,'stroke-opacity':.4,'stroke-linecap':'round'},c);S.kn=el('circle',{cy:246,r:9,'class':'fb'},c);
tx(c,180,226,'前月のずれを引きつぐ割合','B b');tx(c,60,274,'0：独立','s');tx(c,300,274,'1：積み重なる','s');
// 場面4：前月との差
var d=S.d=el('g',{},svg),D=[],m=0;for(i=1;i<49;i++){D.push(Y[i]-Y[i-1]);m+=D[i-1]/48}
var T=function(v){return 56-1.3*v};S.T=T;ln(d,'la',2.2).setAttribute('d',S.path(Y,T,48));S.dp=el('circle',{r:5,'class':'fa'},d);
S.Z=function(v){return 136-9*v};
var sd=Math.sqrt(D.reduce(function(a,v){return a+(v-m)*(v-m)},0)/47);S.g6=el('g',{},d);el('rect',{x:26,width:308,y:S.Z(6.2),height:9*12.4,style:'fill:var(--line)','fill-opacity':.6},S.g6);tx(S.g6,32,S.Z(-6.2)-6,'ずれが独立なら、差の標準偏差は 6.2 のはず','s','start');
S.g2=el('rect',{x:26,width:308,y:S.Z(sd),height:18*sd,'class':'fb','fill-opacity':.2},d);tx(d,30,74,'前月との差','B b','start');
S.D=D.map(function(v,i){return{v:v,e:el('rect',{x:S.X(i+1)-2.2,width:4.4,'class':'fb'},d)}});
el('line',{x1:26,x2:334,y1:136,y2:136,'class':'li','stroke-width':1.2},d);
S.d2=tx(d,330,S.Z(6.2)+16,'実際は 2.0','B b','end');
var U=S.U=function(v){return 120+170*v},h=1.96*sd/Math.sqrt(48);S.ci=el('g',{},d);
tx(S.ci,180,222,'毎月の傾き（差の平均）','b');
el('line',{x1:60,x2:330,y1:252,y2:252,'class':'li','stroke-width':1.2},S.ci);el('line',{x1:U(0),x2:U(0),y1:238,y2:264,'class':'li','stroke-width':2},S.ci);tx(S.ci,U(0),280,'0','s');
S.cil=el('line',{x1:U(m-h),x2:U(m+h),y1:252,y2:252,'class':'lb','stroke-width':6,'stroke-linecap':'round'},S.ci);el('circle',{cx:U(m),cy:252,r:7,'class':'fb'},S.ci);
tx(S.ci,U(m),282,(m-h).toFixed(2).replace('-','−')+'〜'+(m+h).toFixed(2),'B b');
S.fan.setAttribute('d','M30,200L330,'+V(48*(m+h)).toFixed(1)+'V'+V(48*(m-h)).toFixed(1)+'z');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,A=function(e,o){for(var k in o)e.setAttribute(k,o[k])},last=s(t,29.5,30);
op(S.g,1-s(t,5,5.4)+s(t,29.8,30.3));op(S.a,1-s(t,5,5.4));op(S.a2,s(t,3.2,3.8));op(S.e,s(t,30.8,31.4));op(S.fan,s(t,30.4,31));
op(S.b,H.io(t,5.4,5.9,13.9,14.3));op(S.c,H.io(t,14.3,14.8,21.9,22.3));op(S.d,H.io(t,22.3,22.8,29.4,29.8));
var u=t>14?1:Math.max(0,Math.min(1,(t-.3)/1.5)),v=t>14?1:s(t,2,2.8);
if(u<1){S.rec.setAttribute('d',S.path(S.Y,S.V,Math.floor(48*u)))}else S.rec.setAttribute('d',S.recd);
var F=S.F;A(S.reg,{x2:30+300*v,y2:S.V(F.m+(48*v-24)*F.b)});op(S.reg,v>0?1:0);op(S.a.firstChild,v);op(S.a.childNodes[1],v);
// 場面2：はじめの4本はゆっくり、残りは速く
if(t>5.2&&t<14.5){var z=t-6,n=z<0?-1:z<4?Math.floor(z):Math.min(99,4+Math.floor((z-4)/2.4*96)),fr=z<4&&z>=0?s(z-n,0,.55):1,k=0,q=S.w[Math.max(0,n)],done=z>6.6;
S.w.forEach(function(o,j){var on=j<n||done||j==n&&fr>=1;if(on&&o.sig)k++;if(o.on!==on){o.on=on;o.e.setAttribute('display',on?'inline':'none')}});
S.cw.setAttribute('d',S.path(q.y,S.W,Math.round(48*fr)));var w=done?0:n<0?0:1;op(S.cw,w);op(S.cl,n>=0&&z<4?s(z-n,.5,.7):0);
A(S.cl,{y1:S.W(q.f.m-24*q.f.b),y2:S.W(q.f.m+24*q.f.b)});
S.bt.textContent=done||n>3?'傾向ゼロの系列 '+(n+1)+'本':n<0?'傾向ゼロの系列':(n+1)+'本目'+(fr>=1?'　t = '+q.f.t.toFixed(1).replace('-','−')+(q.sig?'　有意':'　有意でない'):'');
S.bn.textContent='5%水準で有意 '+k+'本';op(S.bs,s(t,12.7,13.1))}
if(t>14.1&&t<22.5){var p=1-Math.pow(1-s(t,15.6,20.4),1.8),y=[S.eps[0]],M=0;for(i=1;i<49;i++)y.push(p*y[i-1]+S.eps[i]);
var f=S.fit(y),sm=0,R=y.map(function(x,i){return x-f.m-f.b*(i-24)});y.forEach(function(x){M=Math.max(M,Math.abs(x-f.m))});
for(i=1;i<49;i++)if(R[i]*R[i-1]>0)sm++;var c=66/M;
S.cd.forEach(function(e,i){A(e,{cy:(136-c*(y[i]-f.m)).toFixed(1),'class':R[i]>0?'fa':'','fill-opacity':R[i]>0?1:.55,style:R[i]>0?'':'fill:var(--sub)'})});
A(S.rl,{y1:136+c*24*f.b,y2:136-c*24*f.b});S.kn.setAttribute('cx',60+240*p);S.ct.textContent='t = '+Math.abs(f.t).toFixed(1);S.cs.textContent='翌月も同じ側 '+sm+' / 48回'}
if(t>22.1&&t<30){var e=48*Math.max(0,Math.min(1,(t-22.8)/1.8)),l=Math.min(48,Math.floor(e));A(S.dp,{cx:S.X(l),cy:S.T(S.Y[l])});op(S.dp,e<48?1:0);
S.D.forEach(function(o,i){var h=9*Math.abs(o.v)*Math.max(0,Math.min(1,e-i));A(o.e,{y:o.v>0?136-h:136,height:h})});
op(S.g6,s(t,24.7,25.2));op(S.d2,s(t,25.3,25.8));op(S.g2,s(t,25.3,25.8));op(S.ci,s(t,26.6,27.2))}}
});
