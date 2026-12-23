/* aria: 約34秒のアニメーション。同じテストをくり返すと、真の差は動かず、95%信頼区間のほうが左右に動きながら積もり、40本中38本が真の差を含む。次のテストの推定値を打つと、区間に入るのは40回中33回。次の推定値も同じだけぶれるので、入る確率は95%から83%に下がる。 */
Teaser.start({day:151,bounds:[0,5,14,21,29,34],gate:4.6,
captions:[
'CVRの差の<span class="A">95%信頼区間</span>は [0.1, 0.9]。同じ規模でもう一度テストし、<span class="D">次の推定値</span>が入る確率は？',
'<span class="B">真の差</span>は動かない。テストのたびに動くのは<span class="A">区間</span>のほう。今回は40本中<b>38本</b>が真の差を含む。',
'今度は、それぞれの<span class="D">次の推定値</span>を打つ。<span class="A">区間</span>に入るのは40回中<b>33回</b>に減る。',
'<span class="A">区間</span>の幅は今日のぶれの分だけ。<span class="D">次の推定値</span>も同じだけぶれるので、入る割合は95%から<b>83%</b>に下がる。',
'95%は<b>作り方の成績</b>。できた<span class="A">1本</span>は、<span class="B">真の差</span>を含むか含まないかの<b>どちらか</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 標準誤差を1とする単位。区間は 推定値±1.96
var z=S.z=1.96,C=180,U=33,X=S.X=function(v){return C+U*v};
var phi=function(x){return Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)};
S.In=function(c){var n=200,h=2*c/n,s=0;for(var j=0;j<=n;j++)s+=(j==0||j==n?1:j%2?4:2)*phi(-c+h*j);return s*h/3}; // P(|Z|≤c)
// 場面1：0.1〜0.9 を 50〜310 に
var q=S.q=el('g',{},svg),P=S.P=function(v){return 60+300*(v-.1)};
el('path',{d:'M60,96H300M60,84V108M300,84V108','class':'la','stroke-width':5,'stroke-linecap':'round',fill:'none'},q);el('circle',{cx:P(.5),cy:96,r:8,'class':'fa'},q);
tx(q,P(.5),44,'今日の推定値 0.5','A b');tx(q,P(.5),64,'CVRの差（ポイント）','s');tx(q,60,130,'0.1','A b');tx(q,300,130,'0.9','A b');
S.nx=el('g',{},q);S.nd=el('circle',{cy:172,r:9,'class':'fd'},S.nx);S.nt=tx(S.nx,0,202,'次の推定値','D b');
S.gu=['95%より低い？','95%？','95%より高い？'].map(function(w,k){return tx(q,[66,180,294][k],256,w,'b')});
// 40回のテスト（種は固定）
var r=H.rng(18925),R=S.R=[];for(i=0;i<40;i++){var a=Math.sqrt(-2*Math.log(1-r())),b=2*Math.PI*r(),e=a*Math.cos(b),n=a*Math.sin(b);R.push({e:e,n:n,y:268-5.4*i,m:Math.abs(e)>z,k:Math.abs(n-e)>z})}
var g=S.g=el('g',{},svg);S.m1=el('path',{style:'stroke:var(--mk)','stroke-width':5.4,fill:'none'},g);S.m2=el('path',{style:'stroke:var(--mk)','stroke-width':5.4,fill:'none'},g);
S.iv=el('path',{'class':'la','stroke-width':2.6,fill:'none'},g);S.ce=el('path',{'class':'la','stroke-width':5.2,'stroke-linecap':'round',fill:'none'},g);
S.tr=el('line',{x1:C,x2:C,y1:50,y2:273,'class':'lb','stroke-width':3},g);S.nn=el('path',{'class':'ld','stroke-width':6,'stroke-linecap':'round',fill:'none'},g);
S.tl=tx(svg,C,291,'真の差','B b');S.c1=tx(svg,180,36,'','h');S.c2=tx(svg,180,36,'','h');S.lg=tx(svg,350,291,'帯＝外れ','s','end');
// 場面4：今日の推定値から見た、ずれの分布
var w=S.w=el('g',{},svg),V=S.V=function(v){return 180+44*v},B=210;S.B=B;
S.out=el('path',{style:'fill:var(--mk)'},w);S.fl=el('path',{'class':'fd','fill-opacity':.3},w);S.cv=el('path',{'class':'ld',fill:'none','stroke-width':3},w);
S.gh=el('path',{d:H.curve(function(x){return B-300*phi((x-180)/44)},20,340,90),'class':'li',fill:'none','stroke-width':1.6,'stroke-dasharray':'4 4'},w);
el('line',{x1:14,x2:346,y1:B,y2:B,'class':'li','stroke-width':1.5},w);
el('path',{d:'M'+V(-z)+',222H'+V(z)+'M'+V(-z)+',70V230M'+V(z)+',70V230','class':'la','stroke-width':3,fill:'none'},w);el('circle',{cx:180,cy:222,r:6,'class':'fa'},w);
tx(w,180,246,'今日の区間','A b');S.pc=el('text',{x:180,y:180,'class':'D h','text-anchor':'middle',style:'font-size:32px'},w);tx(w,180,200,'区間に入る','s');
S.dl=tx(w,180,36,'次の推定値 − 今日の推定値','D b');
tx(w,14,282,'次のぶれ','D','start');el('line',{x1:96,x2:236,y1:277,y2:277,style:'stroke:var(--line)','stroke-width':6,'stroke-linecap':'round'},w);S.kn=el('circle',{cy:277,r:8,'class':'fd'},w);S.kt=tx(w,248,282,'','','start');
// 場面5
var f=S.f=el('g',{},svg);tx(f,196,62,'作り方の成績','s','start');tx(f,196,92,'40本中 38本','h','start');tx(f,196,122,'くり返すほど95%に近づく','s','start');
S.f2=el('g',{},f);tx(S.f2,180,186,'今日の1本 [0.1, 0.9]','A b');
[[20,1],[190,0]].forEach(function(o){var x=o[0];el('rect',{x:x,y:198,width:150,height:88,rx:12,style:'fill:var(--line)','fill-opacity':.45},S.f2);
var u=x+(o[1]?28:14);el('path',{d:'M'+u+',232h94m-94,-8v16m94,-16v16','class':'la','stroke-width':4,'stroke-linecap':'round',fill:'none'},S.f2);var t=o[1]?u+62:u+112;el('line',{x1:t,x2:t,y1:212,y2:252,'class':'lb','stroke-width':3.5},S.f2);tx(S.f2,x+75,274,o[1]?'含む':'含まない','b')});
tx(S.f2,180,247,'か','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,z=S.z,F=function(v){return v.toFixed(1)};
op(S.q,1-s(t,4.9,5.4));op(S.nx,s(t,1.2,1.7));var nx=180+165*Math.sin(1.9*Math.min(t,4.4))*s(t,1.2,2.4);S.nd.setAttribute('cx',F(nx));S.nt.setAttribute('x',F(Math.max(52,Math.min(308,nx))));
S.gu.forEach(function(g,k){op(g,s(t,2.4+.5*k,2.9+.5*k))});
// 区間が1本ずつ落ちる。はじめの4本はゆっくり
var iv='',ce='',m1='',m2='',nn='',n=0,h=0,N=0,K=0;
if(t>5&&(t<21.6||t>28.8))S.R.forEach(function(o,k){var a=k<4?6+.7*k:8.8+3.1*(k-4)/36,v=Math.max(0,Math.min(1,(t-a)/.55));if(!v)return;
var y=56+(o.y-56)*v*v;iv+='M'+F(X(o.e-z))+','+F(y)+'H'+F(X(o.e+z));ce+='M'+F(X(o.e))+','+F(y)+'h.01';
if(v==1){n++;if(!o.m)h++;else m1+='M20,'+F(y)+'H340'}
var b=15+3.6*k/40;v=Math.max(0,Math.min(1,(t-b)/.4));if(v&&t<22){nn+='M'+F(X(o.n))+','+F(50+(y-50)*v)+'h.01';if(v==1){N++;if(!o.k)K++;else m2+='M20,'+F(y)+'H340'}}});
S.iv.setAttribute('d',iv||'M-9,-9');S.ce.setAttribute('d',ce||'M-9,-9');S.m1.setAttribute('d',m1||'M-9,-9');S.m2.setAttribute('d',m2||'M-9,-9');S.nn.setAttribute('d',nn||'M-9,-9');
var e=s(t,28.9,29),s3=s(t,14.1,14.7);op(S.g,H.io(t,5.3,5.8,20.9,21.4)+s(t,29.1,29.6));S.g.setAttribute('transform',e>.5?'translate(8,-3) scale(.5)':'');
op(S.m1,1-s3+e);op(S.m2,s3*(1-e));op(S.tr,1-.75*s3*(1-e));op(S.iv,1-.35*s3*(1-e));op(S.ce,1-s3*(1-e));
op(S.tl,H.io(t,5.5,6,14,14.4));op(S.lg,H.io(t,9.5,10,20.9,21.3));
S.c1.textContent=n+'本中 '+h+'本が含む';op(S.c1,H.io(t,6.4,6.9,14,14.4));S.c2.textContent=N+'回中 '+K+'回が入る';op(S.c2,H.io(t,14.9,15.4,20.9,21.3));
// 次のぶれ v（分散の比）を 0→1。ずれの標準偏差は √(1+v)
op(S.w,H.io(t,21.4,22,28.6,29));var v=s(t,23.6,26.8),d=Math.sqrt(1+v),B=S.B,f=function(x){var u=(x-180)/44/d;return B-300/d*Math.exp(-u*u/2)/Math.sqrt(2*Math.PI)};
var a=S.V(-z),b=S.V(z),A=function(p,q){return 'M'+F(p)+','+B+H.curve(f,p,q,40).replace('M','L')+'V'+B+'z'};
S.fl.setAttribute('d',A(a,b));S.out.setAttribute('d',A(14,a)+A(b,346));S.cv.setAttribute('d',H.curve(f,14,346,100));op(S.gh,s(t,23.6,24.4));
S.pc.textContent=Math.round(100*S.In(z/d))+'%';S.kn.setAttribute('cx',96+140*v);S.kt.textContent=v<.01?'なし ＝ 真の差':v>.99?'今日と同じ':'';
op(S.f,s(t,29.4,29.9));op(S.f2,s(t,30.6,31.2))}});
/* aria: 約34秒のアニメーション。本当の平均 μ を動かすと10人の平均の分布は伸び縮みするが、2×合計÷μ に直した分布は動かない。その95%の範囲に入る μ を集めると17.6〜62.6日という左右非対称な区間になり、10人でもちょうど95%になる。±型の区間は90.4%しか当たらない。 */
Teaser.start({day:152,bounds:[0,5.6,14.2,22.8,30.4,34],gate:5.2,
captions:[
'<span class="B">10人</span>全員を解約まで追うと、平均30日。10人だけでも、本当の平均 μ の<b>ちょうど95%</b>の信頼区間は作れる？',
'<span class="D">μ</span> が変わると<span class="B">10人の平均</span>の分布は伸び縮みする。だが<span class="A">2×合計÷μ</span>の分布は、<b>まったく動かない</b>。',
'95%の範囲も動かない。今回は合計300日。<span class="A">600÷μ</span> がその範囲に入る <span class="D">μ</span> を集めれば、95%の区間。',
'推定値が小さく出ると、±型は先に μ を外す。95%のつもりが<b>90.4%</b>。上へ長い<span class="D">新しい区間</span>は<b>95%</b>。',
'指数分布なら、<span class="A">μ によらず同じ分布</span>になる量（ピボット量）を使って、10人でも<b>ちょうど95%</b>にできる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var C=S.C=function(c){return 30+7*c},L=S.L=9.591,U=S.U=34.170; // χ²(20) の下側・上側2.5%点
// χ²(20) の密度
var f=S.f=function(c){return c<=0?0:Math.exp(9*Math.log(c)-c/2-10*Math.LN2-Math.log(362880))};
S.area=function(a,b,X,y0,k){var d='M'+X(a).toFixed(1)+','+y0,n=50;for(var i=0;i<=n;i++){var c=a+(b-a)*i/n;d+='L'+X(c).toFixed(1)+','+(y0-k*f(c)).toFixed(1)}return d+'V'+y0+'z'};
// 場面1：10人の期間（合計300日）
var q=S.q=el('g',{},svg),D=function(d){return 30+3.4*d};S.D=D;
S.v=[33,6,87,14,44,3,25,60,9,19];
tx(q,30,26,'10人の、解約までの日数','B b','start');tx(q,346,26,'指数分布と仮定','s','end');
S.b=S.v.map(function(v,i){return el('rect',{x:30,y:40+12*i,height:8,width:1,'class':'fb','fill-opacity':.6},q)});
S.m=el('g',{},q);el('line',{x1:D(30),x2:D(30),y1:34,y2:214,'class':'lb','stroke-width':2.5,'stroke-dasharray':'5 4'},S.m);
tx(S.m,D(30)+66,178,'平均 30日','B h','start');
S.i=el('g',{},q);el('line',{x1:D(11.4),x2:D(48.6),y1:214,y2:214,'class':'li','stroke-width':5,'stroke-linecap':'round'},S.i);el('circle',{cx:D(30),cy:214,r:6,'class':'fb'},S.i);
tx(S.i,D(48.6)+12,219,'正規近似 30±18.6日','b','start');
S.k=el('g',{},q);tx(S.k,180,256,'10人だから、不正確で仕方ない？','b');tx(S.k,180,282,'それとも、ちょうど95%にできる？','b');
// 場面2：伸び縮みする分布と、動かない分布
var g=S.g=el('g',{},svg);S.T=function(d){return 30+2.8*d};
S.mu=tx(g,30,28,'','D h','start');
S.ta=el('path',{'class':'fb','fill-opacity':.25},g);S.tc=el('path',{'class':'lb',fill:'none','stroke-width':2.5},g);
el('line',{x1:30,x2:346,y1:138,y2:138,'class':'li','stroke-width':1.5},g);
tx(g,346,58,'10人の平均','B b','end');
[0,50,100].forEach(function(d){tx(g,S.T(d),154,d+(d?'日':''),'s')});
S.ln=[L,U].map(function(){return el('path',{'class':'li',fill:'none','stroke-width':1.5,'stroke-dasharray':'4 4'},g)});
// 動かない分布（場面2・3・5で共用。上下に移す）
var p=S.p=el('g',{},svg);
el('path',{d:S.area(L,U,C,0,1150),'class':'fa','fill-opacity':.25},p);
el('path',{d:H.curve(function(x){return -1150*f((x-30)/7)},30,345),'class':'la',fill:'none','stroke-width':2.5},p);
el('line',{x1:30,x2:346,y1:0,y2:0,'class':'li','stroke-width':1.5},p);
tx(p,C(L),17,'9.59','s');tx(p,C(U),17,'34.17','s');tx(p,C(20),-22,'95%','A h');
S.pn=tx(p,346,-52,'2×合計÷μ','A b','end');
// 場面3：600÷μ を動かし、μ の軸に塗る
var r=S.r=el('g',{},svg),M=S.M=function(m){return 30+4*m};
S.pc=el('circle',{r:8,cy:142,'class':'fa'},r);
S.r1=tx(r,30,32,'','D h','start');S.r2=tx(r,346,32,'','A h','end');
S.ax=el('g',{},svg);el('line',{x1:30,x2:346,y1:226,y2:226,'class':'li','stroke-width':1.5},S.ax);
[0,30].forEach(function(d){tx(S.ax,M(d),252,d+(d?'日':''),'s')});el('path',{d:'M'+M(30)+',220v12','class':'li','stroke-width':1.5},S.ax);
S.axl=tx(S.ax,346,252,'μ の候補','D b','end');
S.pt=el('line',{x1:M(600/U),y1:226,y2:226,'class':'ld','stroke-width':9},S.ax);
S.hd=el('circle',{r:8,cy:226,'class':'fd'},S.ax);
S.e1=tx(S.ax,M(600/U),208,'17.6日','D b');S.e2=tx(S.ax,M(600/L),208,'62.6日','D b');
S.r3=tx(r,180,284,'','b');
// 場面4：同じ標本平均から作った2つの区間
var c=S.c=el('g',{},svg);
S.ms=el('path',{style:'fill:var(--mk)'},c);
el('path',{d:H.curve(function(x){return 128-1150*f((x-30)/7)},30,345),'class':'lb',fill:'none','stroke-width':2.5},c);
el('line',{x1:30,x2:346,y1:128,y2:128,'class':'li','stroke-width':1.5},c);
tx(c,346,50,'10人の平均','B b','end');
el('line',{x1:C(20),x2:C(20),y1:128,y2:226,'class':'li','stroke-width':2,'stroke-dasharray':'5 4'},c);tx(c,C(20),244,'本当の平均 μ','b');
S.cd=el('circle',{r:6.5,cy:128,'class':'fb'},c);S.cv=el('line',{y1:128,y2:202,'class':'lb','stroke-width':1.5,'stroke-dasharray':'3 4'},c);
S.i1=el('line',{y1:162,y2:162,'class':'li','stroke-width':6,'stroke-linecap':'round'},c);S.i2=el('line',{y1:202,y2:202,'class':'ld','stroke-width':6,'stroke-linecap':'round'},c);
S.h1=tx(c,276,167,'','b','start');tx(c,276,207,'新しい区間','D b','start');S.ml=tx(c,66,104,'9.6%','b');
S.res=el('g',{},c);tx(S.res,24,283,'当たる割合','b','start');tx(S.res,176,284,'±型 90.4%','b');tx(S.res,346,285,'新 95%','D h','end');
// 場面5
S.z=el('g',{},svg);S.za=H.arrow(S.z,'a');S.za.set(180,132,180,176);tx(S.z,194,160,'μ について解く','s','start');
tx(S.z,180,286,'30日（17.6〜62.6日）','D h');el('circle',{cx:M(30),cy:226,r:7,'class':'fb'},S.z);
return S},
render:function(S,t,H){var s=H.seg,op=H.op,C=S.C,L=S.L,U=S.U,T=S.T,M=S.M;
// 1
op(S.q,1-s(t,5.5,5.9));S.b.forEach(function(b,i){b.setAttribute('width',Math.max(.1,3.4*S.v[i]*s(t,.2+.12*i,1+.12*i)).toFixed(1))});
op(S.m,s(t,2,2.5));op(S.i,s(t,2.8,3.3));op(S.k,s(t,3.7,4.3));
// 2：μ を 30→15→60→30
var m=30-15*s(t,6.9,8.4)+35*s(t,8.8,11.2)-20*s(t,11.5,12.8),X=function(c){return T(m*c/20)},k;
// 面積を一定に保つ高さ（px）：μ=15 のとき最も高い
k=72/.0659*15/m;
op(S.g,H.io(t,5.9,6.4,14,14.4));S.mu.textContent='μ＝'+m.toFixed(0)+'日 なら';
S.ta.setAttribute('d',S.area(L,U,X,138,k));
S.tc.setAttribute('d',H.curve(function(x){return 138-k*S.f((x-30)/2.8*20/m)},30,345,110));
[L,U].forEach(function(c,i){S.ln[i].setAttribute('d','M'+X(c).toFixed(1)+',160L'+C(c).toFixed(1)+','+(268-1150*S.f(c)-4).toFixed(1));op(S.ln[i],s(t,6.4,6.8))});
// 共用の分布
var mv=s(t,14.3,15.1),y=268-126*mv-(t>29?16:0);
S.p.setAttribute('transform','translate(0,'+y.toFixed(1)+')');op(S.p,H.io(t,6.3,6.8,22.6,23)+s(t,30.7,31.2));
// 3
var on3=H.io(t,15.1,15.6,22.6,23),u=(t-16)/4.8;u=Math.max(0,Math.min(1,u));var mu=13.6+(72-13.6)*u,c=600/mu,inn=c<=U&&c>=L;
op(S.r,on3);op(S.ax,on3+s(t,31,31.5));
S.pc.setAttribute('cx',C(c));
S.r1.textContent='μ＝'+mu.toFixed(0)+'日 なら';S.r2.textContent='600÷μ＝'+c.toFixed(1);
S.hd.setAttribute('cx',M(mu).toFixed(1));op(S.hd,t>29?0:1);
S.r3.textContent=inn?'95%の範囲に入る → 残す':'95%の範囲の外 → 外す';
var fin=t>29,pe=fin?600/L:Math.max(600/U,Math.min(600/L,mu));S.pt.setAttribute('x2',M(pe).toFixed(1));op(S.pt,pe>600/U?1:0);
op(S.e1,fin||mu>=600/U?1:0);op(S.e2,fin||mu>=600/L?1:0);
// 4：標本平均を小さい方へ動かす
op(S.c,H.io(t,23,23.5,30.2,30.6));
var w=16-5*s(t,24.4,27),a=.61981,x2=C(Math.min(45,w*20/L));
S.cd.setAttribute('cx',C(w));S.cv.setAttribute('x1',C(w));S.cv.setAttribute('x2',C(w));
S.i1.setAttribute('x1',C(w*(1-a)));S.i1.setAttribute('x2',C(w*(1+a)));S.i2.setAttribute('x1',C(w*20/U));S.i2.setAttribute('x2',x2);
var o1=w*(1+a)<20;S.h1.textContent=o1?'±型：外れ':'±型';op(S.ml,s(t,27.8,28.3));
var e=20/(1+a);S.ms.setAttribute('d',S.area(Math.min(e,w*(1-s(t,27.3,28))+.01),e,C,128,1150));op(S.ms,w<e?1:0);
op(S.res,s(t,28,28.6));
op(S.z,s(t,31.3,31.8))}});
/* aria: 約34秒のアニメーション。仮説の差 δ₀ を −0.6 から 1.5 ポイントまで動かしながら同じデータで検定すると、p値の山ができる。5%以上で棄却されない δ₀ を残らず集めると、95%信頼区間 −0.2〜1.0 になる。0も0.9も区間の中にあり、まだ区別できない。 */
Teaser.start({day:153,bounds:[0,5.4,15.4,23.2,30.4,34.2],gate:5,
captions:[
'差の95%信頼区間は0を含み、<span style="white-space:nowrap">「差は0」</span>は棄却されない。では<span class="D" style="white-space:nowrap">「差は0.9」</span>は、棄却される？',
'<span class="D">仮説の差 δ₀</span> を端から動かし、同じ<span class="B">データ0.4</span>で毎回検定する。<b>p値が5%以上</b>の δ₀ だけ残す。',
'<span class="B">データ</span>と<span class="D">仮説</span>が両立する組は、1本の<b>帯</b>。<span class="A">横に切れば検定</span>、<b>縦に切れば信頼区間</b>。',
'一覧には0も、採算ライン0.3も、0.9も載っている。結論は「差がない」ではなく<b>「まだ区別できない」</b>。',
'95%信頼区間は、5%の検定で<b>棄却されない仮説の一覧</b>。0が載っていても、差0の証明ではない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,E=S.E=.306,Z=1.96;
// 標準正規の上側確率
S.up=function(z){var k=1/(1+.2316419*z);return Math.exp(-z*z/2)/2.5066283*k*(.31938153+k*(-.356563782+k*(1.781477937+k*(-1.821255978+k*1.330274429))))};
S.p=function(d){return 2*S.up(Math.abs(.4-d)/E)};
var X=S.X=function(d){return 100+138*d};S.lo=.4-Z*E;S.hi=.4+Z*E;S.f=function(z){return 70*Math.exp(-z*z/2)};
// 場面1
var q=S.q=el('g',{},svg);
tx(q,180,34,'A/Bテストの差（ポイント）','b');
el('line',{x1:20,x2:346,y1:120,y2:120,'class':'li','stroke-width':1.5},q);
S.q1=el('g',{},q);el('line',{x1:X(S.lo),x2:X(S.hi),y1:120,y2:120,'class':'lb','stroke-width':6,'stroke-linecap':'round'},S.q1);el('circle',{cx:X(.4),cy:120,r:8,'class':'fb'},S.q1);
tx(S.q1,X(.4),102,'0.4','B b');tx(S.q1,X(S.lo),102,'−0.2','B');tx(S.q1,X(S.hi),102,'1.0','B');tx(S.q1,X(.4),76,'95%信頼区間','B b');
S.q2=el('g',{},q);S.q3=el('g',{},q);
[[0,S.q2,'差は0','棄却されない'],[.9,S.q3,'差は0.9','棄却される？']].forEach(function(r,i){var x=X(r[0]);
el('path',{d:'M'+x+',128v36','class':i?'ld':'li','stroke-width':2.5},r[1]);tx(r[1],x,186,r[2],i?'D h':'b');tx(r[1],x,210,r[3],i?'D b':'')});
S.q4=tx(q,180,268,'同じデータで、別の仮説を検定したら？','b');
// 場面2：仮説の世界の山（上）と p 値の山（下）
var g=S.g=el('g',{},svg);
S.h1=tx(g,14,28,'','D h','start');S.h2=tx(g,346,28,'','h','end');
S.ta=el('path',{'class':'fd','fill-opacity':.5},g);S.be=el('path',{'class':'ld',fill:'none','stroke-width':2.5},g);
el('line',{x1:14,x2:346,y1:128,y2:128,'class':'li','stroke-width':1.5},g);
S.dl=el('path',{'class':'lb',d:'M'+X(.4)+',56V128','stroke-width':3},g);tx(g,X(.4),146,'データ 0.4','B b');
// p 値の山（場面2・4・5で共用）
var c=S.c=el('g',{},svg),Y=S.Y=function(p){return 258-88*p};
S.ar=el('path',{'class':'fd','fill-opacity':.25},c);
S.cv=el('path',{'class':'ld',fill:'none','stroke-width':2.5},c);
el('line',{x1:14,x2:346,y1:258,y2:258,'class':'li','stroke-width':1.5},c);
el('line',{x1:14,x2:346,y1:Y(.05),y2:Y(.05),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
tx(c,346,Y(.05)-6,'5%','s','end');S.pl=tx(c,14,186,'p値','b','start');
S.iv=el('line',{x1:X(S.lo),y1:258,y2:258,'class':'ld','stroke-width':8},c);
S.a0=tx(c,X(S.lo),281,'−0.2','D b');S.a1=tx(c,X(S.hi),281,'1.0','D b');
S.dot=el('circle',{r:6.5,'class':'fd'},c);S.st=tx(g,346,50,'','b','end');
// 場面3：帯。横軸=データ、縦軸=仮説
var b=S.b=el('g',{},svg),U=S.U=function(x){return 60+104*(x+.8)},V=S.V=function(d){return 246-90*(d+.8)},w=Z*E;
el('path',{d:'M'+U(-.8)+','+V(-.8)+'L'+U(-.8)+','+V(-.8+w)+'L'+U(1.6-w)+','+V(1.6)+'L'+U(1.6)+','+V(1.6)+'L'+U(1.6)+','+V(1.6-w)+'L'+U(-.8+w)+','+V(-.8)+'z',style:'fill:var(--line)'},b);
el('path',{d:'M60,24V246H318','class':'li',fill:'none','stroke-width':1.5},b);
tx(b,318,264,'データ（推定値）','s','end');tx(b,52,30,'仮説','D b','end');tx(b,52,47,'δ₀','D b','end');
S.hz=el('line',{'class':'la','stroke-width':5,'stroke-linecap':'round'},b);
S.hl=tx(b,52,0,'','D','end');
S.vg=el('g',{},b);el('line',{x1:U(.4),x2:U(.4),y1:30,y2:246,'class':'lb','stroke-width':1.5,'stroke-dasharray':'4 4'},S.vg);tx(S.vg,U(.4)-12,264,'0.4','B b');
S.vl=el('line',{x1:U(.4),x2:U(.4),y1:V(S.lo),'class':'ld','stroke-width':7},S.vg);
S.vt=el('g',{},b);el('path',{d:'M60,'+V(S.lo)+'H'+U(.4)+'M60,'+V(S.hi)+'H'+U(.4),'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 4'},S.vt);
tx(S.vt,52,V(S.lo)+5,'−0.2','D b','end');tx(S.vt,52,V(S.hi)+5,'1.0','D b','end');
S.v2=tx(b,180,290,'縦の切り口 ＝ 信頼区間 −0.2〜1.0','D b');S.v1=tx(b,180,290,'横の切り口 ＝ δ₀ を棄却しないデータ','A b');
// 場面4：3つの仮説
S.k=[[0,'差は0','p＝0.19',58],[.3,'採算ライン0.3','p＝0.74',160],[.9,'差は0.9','p＝0.10',290]].map(function(r){var g=el('g',{},svg),x=X(r[0]),y=S.Y(S.p(r[0]));
tx(g,r[3],40,r[1],'b');tx(g,r[3],66,r[2],'D h');el('path',{d:'M'+r[3]+',76L'+x+','+(y-9),'class':'li',fill:'none','stroke-width':1.5},g);el('circle',{cx:x,cy:y,r:6.5,'class':'fd'},g);return g});
// 場面5
S.z=el('g',{},svg);tx(S.z,X(.4),96,'棄却されない仮説の一覧','b');tx(S.z,X(.4),126,'＝ 95%信頼区間','D h');
tx(S.z,X(.4),281,'残す','b');tx(S.z,40,238,'棄却','s');tx(S.z,304,238,'棄却','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,E=S.E,U=S.U,V=S.V;
op(S.q,1-s(t,5.3,5.7));op(S.q1,s(t,.3,.9));op(S.q2,s(t,1.5,2));op(S.q3,s(t,2.4,2.9));op(S.q4,s(t,3.5,4));
// 2：δ₀ を動かす
var fin=t>23,u=s(t,6.8,7.8)*.12+Math.max(0,Math.min(1,(t-7.4)/6.2))*.88,d=-.6+2.1*Math.min(1,u),p=S.p(d),x0=14,x1=346,sg=138*E,f=function(x){return 128-S.f((x-X(d))/sg)};
op(S.g,H.io(t,5.7,6.3,15.2,15.6));
S.h1.textContent='仮説 δ₀＝'+(d<-.049?'−':'')+Math.abs(d).toFixed(1);S.h2.textContent=p<.001?'p＜0.001':'p＝'+(p<.095?p.toFixed(3):p.toFixed(2));
S.be.setAttribute('d',H.curve(f,x0,x1,90));
var r=Math.abs(.4-d)*138,A=function(a,b){a=Math.max(x0,Math.min(x1,a));b=Math.max(x0,Math.min(x1,b));if(b-a<.5)return'';return'M'+a.toFixed(1)+',128'+H.curve(f,a,b,30).replace('M','L')+'V128z'};
S.ta.setAttribute('d',(A(x0,X(d)-r)+A(X(d)+r,x1))||'M0,0');
op(S.c,H.io(t,5.9,6.5,15.2,15.6)+s(t,23.4,23.9));
var e=fin?1.783:d,xe=Math.min(346,X(e)),P=function(x){return Y(S.p((x-100)/138))};
var pk=X(.4),W=function(a,b,n){return b<=pk?H.curve(P,a,b,n):H.curve(P,a,pk,n)+H.curve(P,pk,b,n).replace('M','L')};
S.cv.setAttribute('d',W(x0,Math.max(x0+.5,xe),35));
var a=X(S.lo),b=Math.min(X(S.hi),xe),on=xe>a+.5;
S.ar.setAttribute('d',on?'M'+a.toFixed(1)+',258'+W(a,b,25).replace('M','L')+'V258z':'M0,0');
S.iv.setAttribute('x2',on?b:a);op(S.iv,on?1:0);op(S.a0,on?1:0);op(S.a1,xe>=X(S.hi)?1:0);
var dd=fin?.3*s(t,25.2,26.1)+.6*s(t,26.8,28):d;S.dot.setAttribute('cx',X(dd));S.dot.setAttribute('cy',Y(S.p(dd)));op(S.dot,1-s(t,30.2,30.6));
S.st.textContent=p>=.05?'5%以上 → 残す':'5%未満 → 棄却';
// 3：帯を横に、次に縦に切る
op(S.b,H.io(t,15.6,16.1,23,23.4));
var h=-.2+1.1*s(t,16.6,18.8),w=1.96*E,hv=1-s(t,19.4,19.8);
S.hz.setAttribute('x1',U(Math.max(-.8,h-w)));S.hz.setAttribute('x2',U(Math.min(1.6,h+w)));S.hz.setAttribute('y1',V(h));S.hz.setAttribute('y2',V(h));op(S.hz,s(t,16,16.5)*(1-.75*(1-hv)));

S.hl.setAttribute('y',V(h)+5);S.hl.textContent=(h<-.049?'−':'')+Math.abs(h).toFixed(1);op(S.hl,s(t,16,16.5)*hv);op(S.v1,s(t,16,16.5)*hv);
op(S.vg,s(t,19.7,20.1));S.vl.setAttribute('y2',V(S.lo+(S.hi-S.lo)*s(t,20.1,21.4)));op(S.vt,s(t,21.4,21.9));op(S.v2,s(t,21.4,21.9));
// 4・5
S.k.forEach(function(g,i){op(g,H.io(t,[24,25.9,27.8][i],[24.5,26.4,28.3][i],30.2,30.6))});
op(S.z,s(t,30.7,31.2))}});
/* aria: 約30秒のアニメーション。両側2.5%ずつの誤りの枠のうち、上側の2.5%を下側へ移すと、区間の下端が−0.03から+0.02へ上がり、上端はなくなる。外れる回数は同じ40回中2回。真の伸びが0のとき、符号を見てから側を選ぶと40回中4回に増える。 */
Teaser.start({day:154,bounds:[0,5,14.5,22,29.5,34],gate:4.6,
captions:[
'同じデータ、同じ95%。<span class="A">両側の区間</span>は0をまたぎ、<span class="D">片側の区間</span>は0を超えた。どちらかが間違い？',
'誤りの枠は合わせて5%。上側の2.5%を下側へ移すと、上端は消え、<span class="D">下端</span>が0の上まで締まる。',
'40回報告すれば、外れはどちらも平均2回。片側は外れを<b>「下端が高すぎ」に集めた</b>だけ。',
'だが伸びの符号を見てから側を選ぶと、真の伸びが0なら上にも下にも5%ずつ外れる。<b>95%が90%に</b>。',
'<b>上を捨てて、下を締める。</b>どちらも正しい95%。どちら側を見るかは、データを見る前に決める。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx;
S.N=40;
// 標準正規の密度・分布関数・分位点
S.phi=function(z){return Math.exp(-z*z/2)/2.5066282746};
var cdf=function(z){var n=60,h=z/n,s=.5*(S.phi(0)+S.phi(z));for(var i=1;i<n;i++)s+=S.phi(i*h);return .5+s*h};
S.q=function(p){if(p<=.0001)return -9;var z=-1.8;for(var i=0;i<30;i++){var d=(cdf(z)-p)/S.phi(z);z-=Math.max(-.5,Math.min(.5,d));if(Math.abs(d)<1e-7)break}return z};
// 枠 a（下側）に対する限界点の表（毎回は解かない）
S.zt=[];for(var i=0;i<=100;i++)S.zt.push(-S.q(i*.0005));
S.z=function(a){var u=Math.max(0,Math.min(100,a/.0005)),k=Math.min(99,Math.floor(u));return S.zt[k]+(S.zt[k+1]-S.zt[k])*(u-k)};
var X=S.X=function(z){return 180+60*z},x0=S.x0=X(-.3/.17); // 1標準誤差＝60、中心＝推定値0.30
// 場面1
var g=S.g1=el('g',{},svg);
tx(g,180,30,'伸びの推定 +0.30pt（標準誤差 0.17pt）','s');
el('line',{x1:x0,x2:x0,y1:52,y2:212,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);tx(g,x0,230,'0','s');
S.r1=el('g',{},g);S.r2=el('g',{},g);
tx(S.r1,200,78,'両側：−0.03 〜 0.63','A b');
el('line',{x1:X(-1.96),x2:X(1.96),y1:98,y2:98,'class':'la','stroke-width':6},S.r1);el('circle',{cx:180,cy:98,r:7,'class':'fa'},S.r1);
tx(S.r2,200,152,'片側：+0.02 以上','D b');
S.ar=H.arrow(S.r2,'d');S.ar.set(X(-1.645),172,352,172);el('circle',{cx:180,cy:172,r:7,'class':'fd'},S.r2);
S.qm=tx(g,180,272,'どちらかが計算ミス？','h');
// 場面2
g=S.g2=el('g',{},svg);var yb=S.yb=196;S.hy=function(z){return yb-108*S.phi(z)/.39894};
S.bell=el('path',{'class':'li',fill:'none','stroke-width':2,d:H.curve(function(x){return S.hy((x-180)/60)},8,352,100)},g);
el('line',{x1:6,x2:354,y1:yb,y2:yb,'class':'li','stroke-width':1},g);
S.tl=el('path',{'class':'fd','fill-opacity':.55},g);S.tr=el('path',{'class':'fd','fill-opacity':.55},g);
S.boxes=[];for(i=0;i<10;i++)S.boxes.push(el('rect',{width:12,height:12,rx:2,'class':'fd'},g));
tx(g,180,20,'誤りの枠 5%（1つ 0.5%）','b');tx(g,180,150,'推定の誤差','s');tx(g,180,166,'の広がり','s');
S.pl=tx(g,50,92,'','D h');S.pr=tx(g,310,92,'','D h');
el('line',{x1:x0,x2:x0,y1:176,y2:254,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);tx(g,x0,270,'0','s');
el('line',{x1:X(-1.96),x2:X(1.96),y1:216,y2:216,'class':'la','stroke-width':5,opacity:.45},g);
S.bar=H.arrow(g,'d');S.barE=el('line',{y1:229,y2:245,'class':'ld','stroke-width':4,'stroke-linecap':'round'},g);
S.lo=tx(g,96,287,'','D h','start');S.hi=tx(g,346,287,'','s','end');
// 場面3・4：40回の報告。Z は標準正規の (i+0.5)/40 分位点（理論どおりの割合）を混ぜた順に並べる
var r=H.rng(5),a=[],j,k;for(i=0;i<40;i++)a.push(i);for(i=39;i>0;i--){j=Math.floor(r()*(i+1));k=a[i];a[i]=a[j];a[j]=k}
S.zs=a.map(function(i){var p=(i+.5)/40;return p<.5?S.q(p):-S.q(1-p)});
g=S.g3=el('g',{},svg);S.xt=180;S.u=34;S.ry=function(i){return 38+5.3*i};
S.hl=[0,1,2,3].map(function(){return el('rect',{x:6,width:348,height:7,rx:2,fill:'var(--mk)'},g)});
S.hit=el('path',{'class':'li',fill:'none','stroke-width':1.4,'stroke-opacity':.6},g);
S.mU=el('path',{fill:'none','stroke-width':3.6},g);S.mD=el('path',{'class':'lb',fill:'none','stroke-width':3.6},g);
S.dt=el('path',{'class':'li',fill:'none','stroke-width':3.4,'stroke-linecap':'round'},g);
el('line',{x1:180,x2:180,y1:30,y2:252,style:'stroke:var(--ink)','stroke-width':1.6},g);
S.t3=tx(g,180,22,'真の値','b');S.cnt=tx(g,180,275,'','h');S.sub=tx(g,180,293,'','s');
// 場面5
g=S.g5=el('g',{},svg);var V=function(z){return 180+44*z},v0=V(-.3/.17);
el('line',{x1:v0,x2:v0,y1:88,y2:262,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);tx(g,v0,279,'0','s');
[[100,'A','a',1.96,1.96],[222,'D','d',1.645,9]].forEach(function(r,n){var G=el('g',{},g),b=r[0],f=function(x){return b-72*S.phi((x-180)/44)/.39894};
S['e'+n]=G;
el('path',{'class':'li',fill:'none','stroke-width':1.8,d:H.curve(f,48,312,80)},G);el('line',{x1:40,x2:320,y1:b,y2:b,'class':'li','stroke-width':1},G);
el('path',{'class':'f'+r[2],'fill-opacity':.7,d:H.curve(f,48,V(-r[3]),20)+'V'+b+'H48z'},G);
if(r[4]<5)el('path',{'class':'f'+r[2],'fill-opacity':.7,d:H.curve(f,V(r[4]),312,20)+'V'+b+'H'+V(r[4])+'z'},G);
var w=H.arrow(G,r[2]);if(n)w.set(V(-1.645),b+17,340,b+17);else{w.g.remove();el('line',{x1:V(-1.96),x2:V(1.96),y1:b+17,y2:b+17,'class':'la','stroke-width':4},G)}
tx(G,54,b-24,n?'5%':'2.5%',r[1]+' h');tx(G,306,b-24,n?'0%':'2.5%',r[1]+' h');
tx(G,180,b-18,n?'片側95%':'両側95%',r[1]+' b');
tx(G,(n?v0:V(-1.96))-6,b+22,n?'+0.02':'−0.03',r[1]+' b','end')});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,i;
op(S.g1,1-s(t,5,5.4));op(S.r1,s(t,.3,.9));op(S.r2,s(t,1.5,2.1));op(S.qm,s(t,3,3.6));
op(S.g2,H.io(t,5.4,5.9,14.4,14.8));op(S.g3,H.io(t,14.8,15.3,29.4,29.8)*(1-s(t,21.8,22.2)+s(t,22.4,22.8)));op(S.g5,s(t,29.8,30.3));
// 場面2：枠を5つ、右から左へ順に移す
if(t>5&&t<15){var mv=0;S.boxes.forEach(function(e,i){var x=18+13.2*(i%5),y=50;
 if(i>4){var k=s(t,7.4+(i-5)*.75,8.6+(i-5)*.75);mv+=k;x=278+13.2*(i-5)-260*k;y=50-15*k}
 e.setAttribute('x',x.toFixed(1));e.setAttribute('y',y.toFixed(1))});
 var a=.025+.005*mv,zl=S.z(a),zu=S.z(.05-a),L=X(-zl),U=X(zu),c=function(x){return S.hy((x-180)/60)},yb=S.yb;
 S.tl.setAttribute('d',H.curve(c,8,L,24)+'V'+yb+'H8z');
 S.tr.setAttribute('d',U<352?H.curve(c,U,352,24)+'V'+yb+'H'+U.toFixed(1)+'z':'M352,'+yb);
 S.pl.textContent=(a*100).toFixed(1)+'%';S.pr.textContent=Math.abs(5-a*100).toFixed(1)+'%';
 S.bar.set(L,237,Math.min(U,354),237);S.bar.g.lastChild.setAttribute('display',U>350?'inline':'none');
 S.barE.setAttribute('x1',L);S.barE.setAttribute('x2',L);
 var lo=.3-.17*zl;S.lo.textContent='下端 '+(lo<-.0005?'−':'+')+Math.abs(lo).toFixed(2);
 S.hi.textContent=mv>4.999?'上端 なし':'上端 '+(.3+.17*zu).toFixed(2)}
// 場面3：両側 → 片側、場面4：符号を見て側を選ぶ
if(t>14&&t<30){var hit='',mU='',mD='',dt='',ms=[],u=S.u,xt=S.xt,four=t>22.2,nU=0,nD=0,
 a3=.025+.025*s(t,17.4,20),l3=S.z(a3),u3=S.z(.05-a3),n=four?Math.round(S.N*Math.max(0,Math.min(1,(t-22.9)/4))):S.N,z95=S.z(.05);
 for(i=0;i<n;i++){var z=S.zs[i],y=S.ry(i).toFixed(1),lo4=-9,hi4=9;
  if(four){if(z>=0)lo4=z-z95;else hi4=z+z95}else{lo4=z-l3;hi4=z+u3}
  var d='M'+Math.max(6,xt+u*lo4).toFixed(1)+','+y+'H'+Math.min(354,xt+u*hi4).toFixed(1);
  if(lo4>0){mU+=d;nU++;ms.push(i)}else if(hi4<0){mD+=d;nD++;ms.push(i)}else hit+=d;
  dt+='M'+(xt+u*z).toFixed(1)+','+y+'h.01'}
 S.hit.setAttribute('d',hit||'M0,0');S.mU.setAttribute('d',mU||'M0,0');S.mD.setAttribute('d',mD||'M0,0');S.dt.setAttribute('d',dt||'M0,0');
 var one=four||t>18.7;S.mU.setAttribute('class',one?'ld':'la');S.mD.setAttribute('class',four?'lb':'la');
 S.hl.forEach(function(e,i){if(i<ms.length)e.setAttribute('y',(S.ry(ms[i])-3.5).toFixed(1));op(e,i<ms.length?1:0)});
 S.t3.textContent=four?'真の伸び 0':'真の値';
 S.cnt.textContent=n+'回中 '+(nU+nD)+'回 外れ';
 S.sub.textContent='下端が高すぎ '+nU+'回、上端が低すぎ '+nD+'回'}
op(S.e0,s(t,30,30.6));op(S.e1,s(t,31,31.6))}});
/* aria: 約30秒のアニメーション。分散の95%信頼区間で、切り落とす割合を2.5%ずつから0.2%と4.8%へずらすと、信頼度は95%のまま長さが286から240へ縮む。密度の高いところから順に集め、両端の高さがそろったときが最短になる。 */
Teaser.start({day:155,bounds:[0,5,14,21,28.5,33],gate:4.6,
captions:[
'売上の分散 σ² の<span class="A">95%信頼区間</span>。上下を2.5%ずつ切るのが慣習。<span style="white-space:nowrap">95%のまま</span>、もっと短くできる？',
'切り落とす5%の配り方を変える。左を増やすと延び、右を4.8%まで増やすと<span class="D">区間</span>は最短。信頼度は<b>95%のまま</b>。',
'同じ2.3%でも、低い<span class="A">右の裾</span>では幅59、高い<span class="D">左側</span>なら幅13。<b>取りかえた分だけ短い。</b>',
'高いところから順に集め、95%で止める。左右対称な1つの山の<span class="B">平均の差</span>なら、2.5%ずつがそのまま最短。',
'両側へ下がる山では、<b>両端の高さがそろう区間</b>が最短。ただし真の分散が上端を超える外れは4.8%に増える。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 自由度9のχ²。f=密度、F=分布関数の表、Q=分位点
var lg=Math.pow(2,4.5)*11.6317283966,f=function(v){return v<=0?0:Math.pow(v,3.5)*Math.exp(-v/2)/lg},h=.03,F=[0];
for(i=1;i<=2400;i++)F.push(F[i-1]+h*(f((i-1)*h)+4*f((i-.5)*h)+f(i*h))/6);
var Q=function(p){var a=0,b=2400,m;while(b-a>1){m=(a+b)>>1;F[m]<p?a=m:b=m}return h*(a+(p-F[a])/(F[b]-F[a]))};
var P=function(v){var u=Math.min(2399.999,v/h),k=Math.floor(u);return F[k]+(F[k+1]-F[k])*(u-k)};
// σ²=900/V（S=10万円、単位は万円²）。g=σ²の目盛りの密度
var g=S.g=function(r){return r<=5?0:f(900/r)*900/r/r},gm=S.gm=g(900/11);
S.end=function(al){return[900/Q(1-al),900/Q(.05-al)]}; // 左を al、右を 5%−al 切る
// 高さ c 以上の範囲とその確率。p から引けるように並べる
S.hpd=[];for(i=0;i<=60;i++){var c=gm*Math.pow(.045,i/60),A=6,B=900/11,C=B,D=1200,m,k;
for(k=0;k<34;k++){m=(A+B)/2;g(m)<c?A=m:B=m;m=(C+D)/2;g(m)>c?C=m:D=m}S.hpd.push([P(900/A)-P(900/D),A,D])}
S.at=function(p){for(var i=1;i<60&&S.hpd[i][0]<p;i++);var a=S.hpd[i-1],b=S.hpd[i],k=Math.max(0,Math.min(1,(p-a[0])/(b[0]-a[0])));return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
S.best=S.at(.95);S.aL=1-P(900/S.best[0]);S.eq=S.end(.025);
// 正規分布の「中央 p」の表
S.zp=[[0,0]];var s=0;for(i=1;i<=100;i++){s+=.02*2*Math.exp(-Math.pow((i-.5)*.02,2)/2)/2.5066282746;S.zp.push([s,i*.02])}
S.zat=function(p){for(var i=1;i<100&&S.zp[i][0]<p;i++);var a=S.zp[i-1],b=S.zp[i];return a[1]+(b[1]-a[1])*Math.min(1,(p-a[0])/(b[0]-a[0]))};
var X=S.X=function(r){return 22+.8*r};
// 高さ hh・基線 b の曲線と、[r0,r1] の面
S.cv=function(b,hh){return function(x){return b-hh*g((x-22)/.8)/gm}};
S.area=function(b,hh,r0,r1){return H.curve(S.cv(b,hh),X(r0),X(r1),40)+'V'+b+'H'+X(r0).toFixed(1)+'z'};
var axis=function(p,b,lab){el('line',{x1:14,x2:354,y1:b,y2:b,'class':'li','stroke-width':1},p);if(lab)[0,100,200,300,400].forEach(function(v){tx(p,X(v),b+16,''+v,'s')})};
// 場面1・2・3 の共通の曲線
var G=S.g1=el('g',{},svg);
S.cL=el('path',{style:'fill:var(--sub)','fill-opacity':.6},G);S.cR=el('path',{style:'fill:var(--sub)','fill-opacity':.6},G);
S.mid=el('path',{'class':'fa','fill-opacity':.2},G);S.mid2=el('path',{'class':'fd','fill-opacity':.25},G);
el('path',{'class':'li',fill:'none','stroke-width':2,d:H.curve(S.cv(165,125),22,350,150)},G);axis(G,165,1);
S.e1=el('line',{y1:75,y2:240,'class':'li','stroke-width':1.3,'stroke-dasharray':'4 4'},G);S.e2=el('line',{y1:75,y2:240,'class':'li','stroke-width':1.3,'stroke-dasharray':'4 4'},G);
tx(G,354,20,'9S²/V の密度（V〜χ²₉）。横軸は σ²（万円²）','s','end');
S.pL=tx(G,22,144,'','b');S.pR=tx(G,0,144,'','b');
S.b1=el('g',{},G);el('line',{x1:X(S.eq[0]),x2:X(S.eq[1]),y1:206,y2:206,'class':'la','stroke-width':6},S.b1);
S.t1=tx(G,180,262,'長さ '+(S.eq[1]-S.eq[0]).toFixed(0)+'。これが最短？','h');S.t1b=tx(G,180,286,'10日分のデータ、標本標準偏差 S＝10万円','s');
S.g2=el('g',{},svg);S.b2=el('line',{y1:230,y2:230,'class':'ld','stroke-width':6},S.g2);
S.len=tx(S.g2,180,270,'','D h');S.keep=tx(S.g2,180,290,'','s');
// 場面3：同じ確率2.3%の帯を取り出し、同じ倍率で拡大
var E=S.eq,O=S.best;G=S.g3=el('g',{},svg);
S.sL=el('path',{'class':'fd','fill-opacity':.85,d:S.area(165,125,O[0],E[0])},G);S.sR=el('path',{'class':'fa','fill-opacity':.85,d:S.area(165,125,O[1],E[1])},G);
S.q1=el('rect',{'class':'fd','fill-opacity':.85},G);S.q2=el('rect',{'class':'fa','fill-opacity':.85},G);
S.wL=E[0]-O[0];S.wR=E[1]-O[1];S.dp=(.025-S.aL);
S.l1=el('g',{},G);tx(S.l1,62,232,'取りこむ 2.3%','D b','start');tx(S.l1,62,258,'幅 '+S.wL.toFixed(0),'D h','start');
S.l2=el('g',{},G);tx(S.l2,263,232,'手放す 2.3%','A b');tx(S.l2,263,258,'幅 '+S.wR.toFixed(0),'A h');
// 場面4：水面を下げる
G=S.g4=el('g',{},svg);var cp=function(y,hh){return el('rect',{x:14,width:340,y:y,height:hh,style:'fill:var(--line)'},G)};
S.w1=cp(0,0);S.w2=cp(0,0);S.a1=el('path',{'class':'fd','fill-opacity':.75},G);S.a2=el('path',{'class':'fb','fill-opacity':.75},G);
S.nf=function(x){return 268-95*Math.exp(-Math.pow((x-180)/44,2)/2)};
el('path',{'class':'li',fill:'none','stroke-width':2,d:H.curve(S.cv(120,95),22,350,150)},G);axis(G,120);
el('path',{'class':'li',fill:'none','stroke-width':2,d:H.curve(S.nf,18,342,100)},G);axis(G,268);
tx(G,318,38,'分散 σ²','D b');tx(G,306,190,'平均の差','B b');S.p4=tx(G,250,66,'','h');tx(G,250,86,'集めた確率','s');
S.c4=el('g',{},G);[[30,140,'0.2%'],[310,140,'4.8%'],[60,288,'2.5%'],[300,288,'2.5%']].forEach(function(r){tx(S.c4,r[0],r[1],r[2],'b')});
tx(S.c4,180,140,'切り落とし','s');tx(S.c4,180,288,'切り落とし','s');
// 場面5
G=S.g5=el('g',{},svg);var y5=130,c5=g(O[0])/gm*105;
el('path',{'class':'fd','fill-opacity':.3,d:S.area(y5,105,O[0],O[1])},G);
el('path',{'class':'li',fill:'none','stroke-width':2,d:H.curve(S.cv(y5,105),22,350,150)},G);axis(G,y5);
O.forEach(function(r){el('line',{x1:X(r),x2:X(r),y1:y5-c5,y2:216,'class':'ld','stroke-width':1.5,'stroke-dasharray':'4 4'},G);el('circle',{cx:X(r),cy:y5-c5,r:5,'class':'fd'},G)});
el('line',{x1:X(O[0]),x2:X(O[1]),y1:y5-c5,y2:y5-c5,'class':'ld','stroke-width':2},G);tx(G,130,y5-c5-10,'同じ高さ','D b');
el('line',{x1:X(E[0]),x2:X(E[1]),y1:174,y2:174,'class':'la','stroke-width':6},G);tx(G,145,164,'2.5%ずつ　長さ '+(E[1]-E[0]).toFixed(0),'A b');
S.b5=el('line',{x1:X(O[0]),y1:216,y2:216,'class':'ld','stroke-width':6},G);tx(G,145,206,'最短　長さ '+(O[1]-O[0]).toFixed(0),'D b');
S.f5=tx(G,180,262,'95%のまま '+(100*(1-(O[1]-O[0])/(E[1]-E[0]))).toFixed(0)+'%短い','h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X;
op(S.g1,1-s(t,20.6,21));op(S.g2,H.io(t,5.4,5.9,13.6,14));op(S.g3,H.io(t,14,14.5,20.6,21));op(S.g4,H.io(t,21.1,21.6,28.1,28.5));op(S.g5,s(t,28.6,29.1));
if(t<21.2){ // 左の切り落とし：2.5% → 3.0%（長くなる）→ 0.2%（最短）
 var a=.025+.005*s(t,6,7.6)+(S.aL-.03)*s(t,8,12.4),e=S.end(a),l=e[0],r=e[1],two=s(t,5,5.5);
 S.cL.setAttribute('d',S.area(165,125,6,l));S.cR.setAttribute('d',S.area(165,125,r,410));
 var d=S.area(165,125,l,r);S.mid.setAttribute('d',d);S.mid2.setAttribute('d',d);op(S.mid,1-two);op(S.mid2,two);
 [[S.e1,l],[S.e2,r]].forEach(function(q){q[0].setAttribute('x1',X(q[1]).toFixed(1));q[0].setAttribute('x2',X(q[1]).toFixed(1));op(q[0],1-s(t,14,14.4))});
 S.pL.textContent=(a*100).toFixed(1)+'%';S.pR.textContent=(5-a*100).toFixed(1)+'%';S.pR.setAttribute('x',Math.min(334,X(r)+24).toFixed(1));
 op(S.pL,1-s(t,14,14.4));op(S.pR,1-s(t,14,14.4));
 op(S.b1,s(t,.6,1.2)*(1-s(t,13.8,14.2)));op(S.t1,s(t,2,2.6)*(1-s(t,5,5.4)));op(S.t1b,s(t,.6,1.2)*(1-s(t,5,5.4)));
 S.b2.setAttribute('x1',X(l).toFixed(1));S.b2.setAttribute('x2',X(r).toFixed(1));
 S.len.textContent='長さ '+(r-l).toFixed(0);S.keep.textContent='切り落とし '+(a*100).toFixed(1)+'%＋'+(5-a*100).toFixed(1)+'%＝5%'}
// 帯を長方形にして下へ。確率＝面積なので、どの大きさでも2つの面積は等しい
if(t>13.9&&t<21.2)[[S.q1,S.best[0],S.wL,14,15,S.l1],[S.q2,S.best[1],S.wR,180,16.6,S.l2]].forEach(function(q){
 var k=s(t,q[4],q[4]+1.4),z=1+2.5*k,w=q[2]*.8*z,h=125*S.dp/q[2]/S.gm*(1+2*k),x=X(q[1])+(q[3]-X(q[1]))*k,b=165+(280-165)*k;
 q[0].setAttribute('x',x.toFixed(1));q[0].setAttribute('y',(b-h).toFixed(1));q[0].setAttribute('width',w.toFixed(1));q[0].setAttribute('height',h.toFixed(1));op(q[0],s(t,q[4]-.2,q[4]+.2));op(q[5],s(t,q[4]+1.2,q[4]+1.7))});
// 水面
if(t>21&&t<28.6){var p=.02+.93*s(t,21.8,26.2),v=S.at(p),z=S.zat(p),y1=S.cv(120,95)(X(v[1])),x1=180+44*z,y2=S.nf(x1);
 S.w1.setAttribute('y',y1.toFixed(1));S.w1.setAttribute('height',(120-y1).toFixed(1));S.w2.setAttribute('y',y2.toFixed(1));S.w2.setAttribute('height',(268-y2).toFixed(1));
 S.a1.setAttribute('d',S.area(120,95,v[0],v[1]));S.a2.setAttribute('d',H.curve(S.nf,360-x1,x1,40)+'V268H'+(360-x1).toFixed(1)+'z');
 S.p4.textContent=(p*100).toFixed(0)+'%';op(S.c4,s(t,26.2,26.8))}
S.b5.setAttribute('x2',X(S.eq[1]+(S.best[1]-S.eq[1])*s(t,29.4,30.4)).toFixed(1));op(S.f5,s(t,30.3,30.9))}});
/* aria: 約33秒のアニメーション。A群とB群の信頼区間のうちBを右へ動かすと、差が306円を超えたところで差の区間が0から離れ、431円まで開いてやっと2本の重なりが消える。差のないテストを400回くり返すと、差の区間なら約5%、重なりなら約0.6%しか引っかからない。共通の対照群Aがぶれると2本の差の区間は一緒に動き、CとBの差は動かない。 */
Teaser.start({day:156,bounds:[0,5,14.2,21.6,29,33.5],gate:4.6,
captions:[
'<span class="A">A</span>と<span class="B">B</span>の客単価の95%信頼区間が、少し重なっている。「差があるとは言えない」は正しい？',
'<span class="B">B</span>を動かすと、先に<span class="D">差の区間</span>が0から離れ、<b>重なりが消えるのはそのあと</b>。',
'重なりが消えるには、<b>両方が逆向きに端までぶれた</b>ほどの差が要る。差のない2群では、めったに起きない。',
'共通の<span class="A">A</span>がぶれると、<b>2本は一緒に動く</b>。この例は重なっているのに、<span class="D">C−B</span>の区間は0を含まない。',
'差を知りたいなら、重なりを見比べずに、<span class="D">差の区間</span>を<b>1本</b>作る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,G=function(){return el('g',{},svg)};
function bar(p,c,y,w){var g=el('g',{},p);el('line',{x1:-w,x2:w,y1:y,y2:y,'class':'l'+c,'stroke-width':5,'stroke-linecap':'round'},g);el('circle',{cx:0,cy:y,r:6.5,'class':'f'+c},g);return g}
S.se=Math.sqrt(100*100+120*120);S.h=1.96*S.se;S.K=.32;S.X0=112;var K=S.K,X=function(v){return S.X0+K*v};
// 場面1・2・5：Aの中心の真下が「差0」、Bの中心の真下が「差の推定値」
S.ab=G();S.ov=el('rect',{y:58,height:56,fill:'var(--mk)'},S.ab);
S.a=bar(S.ab,'a',66,196*K);S.a.setAttribute('transform','translate('+S.X0+' 0)');tx(S.ab,S.X0,48,'A 5,000 ±196円','A b');
S.b=bar(S.ab,'b',106,235.2*K);S.bt=tx(S.ab,0,132,'','B b');
S.ovt=tx(S.ab,352,71,'','b','end');
S.q=G();tx(S.q,180,206,'重なっているから',''  );tx(S.q,180,234,'差があるとは言えない？','b h');tx(S.q,180,264,'それとも、差はある？','');
S.df=G();el('line',{x1:S.X0,x2:S.X0,y1:172,y2:240,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},S.df);S.z=tx(S.df,S.X0-7,186,'差 0','s','end');
S.d=bar(S.df,'d',212,S.h*K);S.dt=tx(S.df,352,188,'','D h','end');S.st=tx(S.df,352,163,'','b','end');
S.ax=el('g',{},S.df);el('rect',{x:X(S.h),y:254,width:K*(431.2-S.h),height:10,fill:'var(--mk)'},S.ax);
el('line',{x1:X(-200),x2:X(740),y1:264,y2:264,'class':'li','stroke-width':1.4},S.ax);
S.tk=[0,S.h,431.2].map(function(v,i){var g=el('g',{},S.ax);el('line',{x1:X(v),x2:X(v),y1:254,y2:264,'class':'li','stroke-width':1.6},g);tx(g,X(v),279,['0','306','431'][i],'s');return g});
S.dr=el('line',{y1:220,y2:262,'class':'ld','stroke-width':1.8,'stroke-dasharray':'2 4'},S.ax);
S.zn=tx(S.ax,X(368),293,'重なるのに、有意','b');
// 場面3：差のないテスト400回。横=Aのぶれ、縦=Bのぶれ
var c=S.c=G(),k=.27,cx=124,cy=162,P=function(x,y){return[cx+k*x,cy-k*y]},r=H.rng(2170),i,ds=['','','','','','','',''],out=[];S.k=k;
for(i=0;i<400;i++){var R=Math.sqrt(-2*Math.log(1-r())),a=2*Math.PI*r(),x=100*R*Math.cos(a),y=120*R*Math.sin(a),p=P(x,y);
if(Math.abs(y-x)>S.h)out.push([p,Math.abs(y-x),i]);else ds[i>>3&7]+='M'+p[0].toFixed(1)+','+p[1].toFixed(1)+'h.01'}
el('line',{x1:cx-108,x2:cx+108,y1:cy,y2:cy,style:'stroke:var(--line)','stroke-width':1.5},c);el('line',{x1:cx,x2:cx,y1:cy-108,y2:cy+108,style:'stroke:var(--line)','stroke-width':1.5},c);
S.ds=ds.map(function(d){return el('path',{d:d,'class':'li','stroke-width':3.6,'stroke-linecap':'round','stroke-opacity':.55},c)});
S.out=out.map(function(o){return{e:el('circle',{cx:o[0][0],cy:o[0][1],r:3.6},c),v:o[1],i:o[2]}});
S.box=el('g',{},c);el('rect',{x:cx-k*196,y:cy-k*235.2,width:2*k*196,height:2*k*235.2,fill:'none','class':'li','stroke-width':1.8,'stroke-dasharray':'5 4'},S.box);
tx(c,8,30,'差のないテストを400回（1点＝1回）','b','start');tx(c,cx,288,'→ Aのぶれ','A');
tx(c,8,56,'↑ Bのぶれ','B','start');
S.ln=[1,-1].map(function(s){return{s:s,g:el('line',{'class':'ld','stroke-width':1.6,'stroke-dasharray':'3 4'},c),e:el('line',{'class':'ld','stroke-width':3},c)}});
S.line=function(e,s,D){var L=108/k,v=s*D,x1=Math.max(-L,-L-v),x2=Math.min(L,L-v),p=P(x1,x1+v),q=P(x2,x2+v);e.setAttribute('x1',p[0]);e.setAttribute('y1',p[1]);e.setAttribute('x2',q[0]);e.setAttribute('y2',q[1])};
S.ln.forEach(function(l){S.line(l.g,l.s,S.h)});
S.r1=el('g',{},c);tx(S.r1,300,78,'差の区間で判定','b');S.n1=tx(S.r1,300,106,'','D h');tx(S.r1,300,126,'理論値は 5%','s');
S.r2=el('g',{},c);tx(S.r2,300,178,'重なりで判定','b');S.n2=tx(S.r2,300,206,'','D h');tx(S.r2,300,226,'理論値は 0.6%','s');
S.rb=tx(S.box,298,268,'枠：各群の95%の幅','s');
// 場面4：共通の対照群
var e=S.e=G();S.X4=function(v){return 84+.26*v};var w=1.96*Math.SQRT2*100*.26;
tx(e,180,28,'標準誤差はどれも100円','s');el('line',{x1:30,x2:330,y1:68,y2:68,style:'stroke:var(--line)','stroke-width':2},e);
S.pa=el('g',{},e);el('circle',{cx:0,cy:68,r:7.5,'class':'fa'},S.pa);tx(S.pa,0,53,'A','A b');
[[260,'B 5,260円','fb','B b'],[600,'C 5,600円','','b']].forEach(function(o){el('circle',o[2]?{cx:S.X4(o[0]),cy:68,r:7.5,'class':o[2]}:{cx:S.X4(o[0]),cy:68,r:7.5,style:'fill:var(--ink)'},e);tx(e,S.X4(o[0])+(o[0]<300?6:10),53,o[1],o[3])});
S.o4=el('rect',{y:104,height:62,width:2*w-.26*340,fill:'var(--mk)'},e);S.w4=w;
el('line',{x1:84,x2:84,y1:92,y2:246,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},e);tx(e,84,262,'差 0','s');
S.ba=bar(e,'i',114,w);S.ca=bar(e,'i',156,w);[S.ba,S.ca].forEach(function(g){g.lastChild.setAttribute('style','fill:var(--sub)')});
tx(e,8,119,'B−A','b','start');tx(e,8,161,'C−A','b','start');
S.cb=el('g',{},e);bar(S.cb,'d',220,w).setAttribute('transform','translate('+S.X4(340)+' 0)');tx(S.cb,8,225,'C−B','D b','start');tx(S.cb,S.X4(340),206,'340 ±277円','D b');S.cs=tx(e,214,288,'0を含まない ＝ 有意','b');
S.o4t=tx(e,0,184,'重なっている','s');
// 場面5
S.f=G();tx(S.f,X(44),236,'44','D b');tx(S.f,X(656),236,'656円','D b');tx(S.f,180,284,'±306 ＝ 1.96×√(100²＋120²)','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,K=S.K,h=S.h,T=function(e,x){e.setAttribute('transform','translate('+x.toFixed(2)+' 0)')};
var d=350-350*s(t,5.8,6.8)+306.2*s(t,7.2,9)+125*s(t,9.8,10.9)-81.2*s(t,11.7,12.5),bx=S.X0+K*d,v=Math.max(0,431.2-d);
var two=1-s(t,14,14.5),end=s(t,29.3,30);
op(S.ab,(two+.4*end)*s(t,.1,.7));T(S.b,bx);S.bt.setAttribute('x',bx+4);
S.bt.textContent='B '+(5000+Math.round(d)).toLocaleString('en-US')+' ±235円';
var lo=Math.max(-196,d-235.2);S.ov.setAttribute('x',S.X0+K*lo);S.ov.setAttribute('width',Math.max(0,K*(196-lo)));op(S.ov,s(t,1.4,2)*(1-end));
S.ovt.textContent=v>.5?'重なっている':'重なりなし';op(S.ovt,s(t,1.4,2)*(1-end));
op(S.q,H.io(t,2.4,3.1,5,5.4));
op(S.df,s(t,5.3,5.8)*two+end);T(S.d,bx);S.dt.textContent=end>0?'差 350 ±306円':'差 '+Math.round(d)+'円';
S.st.textContent=d>h?'0を含まない ＝ 有意':'0を含む';op(S.ax,1-end);
S.dr.setAttribute('x1',bx);S.dr.setAttribute('x2',bx);op(S.tk[1],s(t,8.8,9.2));op(S.tk[2],s(t,10.7,11.1));S.ax.firstChild.setAttribute('opacity',s(t,11.1,11.7).toFixed(3));op(S.zn,s(t,11.3,11.9));
// 400回
op(S.c,H.io(t,14.5,15,21.2,21.6));
if(t>14.4&&t<21.7){S.ds.forEach(function(e,i){op(e,s(t,14.9+.18*i,15.2+.18*i))});
var D=h+(431.2-h)*s(t,18.2,19.6),n=0;S.ln.forEach(function(l){S.line(l.e,l.s,D);op(l.e,s(t,16.4,16.9));op(l.g,s(t,18.2,18.6))});
var n5=0;S.out.forEach(function(o){var on=o.v>D;if(on)n++;if(o.v>h)n5++;op(o.e,s(t,14.9+.18*(o.i>>3&7),15.2+.18*(o.i>>3&7)));o.e.setAttribute('class',on&&t>16.4?'fd':'');o.e.setAttribute('style',on&&t>16.4?'':'fill:var(--sub)');o.e.setAttribute('r',on&&t>16.4?4.2:2.6)});
S.n1.textContent=n5+'回';op(S.r1,s(t,16.6,17.1));S.n2.textContent=n+'回';op(S.r2,s(t,18.2,18.7));op(S.box,s(t,18,18.5));}
// 共通の対照群
op(S.e,H.io(t,21.7,22.2,28.7,29.1));
var A=-100*Math.sin(2*Math.PI*Math.max(0,Math.min(1,(t-22.8)/3.2)));
T(S.pa,S.X4(A));T(S.ba,S.X4(260-A));T(S.ca,S.X4(600-A));S.o4.setAttribute('x',S.X4(600-A)-S.w4);S.o4t.setAttribute('x',S.X4(430-A));
op(S.cs,s(t,26.1,26.7));
op(S.f,s(t,30,30.6))}});
/* aria: 約33秒のアニメーション。20人の予備調査をやり直すたびに標準偏差が変わり、必要人数は455人から1777人まで散らばって、1005人の±1割に入るのは40回中10回だけ。標準偏差を1辺とする正方形の面積が人数にあたり、1辺が30秒から58秒まで動くと580人から2140人になる。2140人が本当なら、1005人のテストの検出力は48%に落ちる。予備調査を200人に増やすと区間は830人から1240人に縮む。 */
Teaser.start({day:157,bounds:[0,5,14,21.4,27.2,33],gate:4.6,
captions:[
'<span class="A">20人の予備調査</span>から計算した<span class="D">必要人数</span>は1群1005人。この数字の誤差は、上下1割くらい？',
'<span class="A">20人</span>を選び直すたびに、<span class="D">必要人数</span>は大きく動く。±1割に入るのは、40回中<b>10回だけ</b>。',
'人数は<span class="A">標準偏差</span>の<b>2乗</b>に比例する。辺が30〜58秒とあいまいなら、面積の<span class="D">人数</span>は<b>580〜2140人</b>。',
'もし<span class="D">本当の必要人数</span>が2140人なら、1005人で始めたテストの<span class="B">検出力</span>は<b>48%</b>しかない。',
'<span class="D">必要人数</span>も推定値。95%信頼区間が推定値の何倍から何倍かは、<span class="A">予備調査の人数</span>で決まる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,G=function(){return el('g',{},svg)},i,j,r=H.rng(957);
// 予備調査：0回目は標準偏差がちょうど40秒の20人、1〜40回目は N(平均, 40²) から選び直した20人
S.tr=[];for(i=0;i<=40;i++){var z=[],m=0,q=0;for(j=0;j<20;j++){z[j]=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());m+=z[j]/20}
z.forEach(function(v){q+=(v-m)*(v-m)/19});if(!i){z=z.map(function(v){return(v-m)/Math.sqrt(q)});q=1;m=0}S.tr.push({z:z,m:m,s:Math.sqrt(q),N:1005*q})}
var p=S.p=G();el('line',{x1:30,x2:330,y1:66,y2:66,style:'stroke:var(--line)','stroke-width':2},p);
S.t0=tx(p,180,36,'20人の滞在時間（1点＝1人）','s');S.pt=[];for(j=0;j<20;j++)S.pt.push(el('circle',{cy:66+[-6,3,-2,6,0][j%5],r:4.5,'class':'fa','fill-opacity':.7},p));
S.sd=el('line',{y1:92,y2:92,'class':'la','stroke-width':5,'stroke-linecap':'round'},p);S.sl=tx(p,180,116,'','A b');
S.q=G();el('path',{d:'M180,130V152M173,145L180,153L187,145',fill:'none','class':'li','stroke-width':2.5,'stroke-linecap':'round'},S.q);
tx(S.q,180,184,'必要人数 1群 1005人','D h');tx(S.q,180,206,'5秒の差を、検出力80%で見つけるため','s');
S.q2=el('g',{},S.q);tx(S.q2,180,250,'誤差は ±1割くらい？','b');tx(S.q2,180,276,'それとも、もっと大きい？','');
// 場面2：必要人数の粒
var h=S.h=G(),X=S.X=function(v){return 24+.14*v},cnt={};
S.bd=el('g',{},h);el('rect',{x:X(904.5),y:160,width:X(1105.5)-X(904.5),height:86,fill:'var(--mk)'},S.bd);tx(S.bd,X(1005),154,'±1割','b');
el('line',{x1:X(0),x2:X(2250),y1:246,y2:246,'class':'li','stroke-width':1.5},h);[0,500,1005,1500,2000].forEach(function(v){el('line',{x1:X(v),x2:X(v),y1:246,y2:251,'class':'li','stroke-width':1.5},h);tx(h,X(v),266,v+(v==2000?'人':''),v==1005?'D b':'s')});
S.nv=tx(h,180,142,'','D h');S.res=tx(h,180,290,'1粒＝予備調査1回（正規分布、真の標準偏差40秒）','s');
S.dt=S.tr.slice(1).map(function(o,k){var b=Math.floor((o.N-1005)/100.5),n=cnt[b]=(cnt[b]||0)+1;
return{e:el('circle',{r:5.8,'class':'fd'},h),x0:X(o.N),x:X(1005+100.5*(b+.5)),y:240-12.4*(n-1),a:k<3?5.9+.85*k:8.4+.1*(k-3),in:Math.abs(o.N/1005-1)<.1}});
S.st=[5.4].concat(S.dt.map(function(d){return d.a}));
// 場面3：1辺＝標準偏差、面積＝人数
var c=S.c=G(),K=3.3,x0=20,y0=264;S.sq=function(e,s){e.setAttribute('x',x0);e.setAttribute('width',K*s);e.setAttribute('y',y0-K*s);e.setAttribute('height',K*s)};
S.big=el('rect',{'class':'fd','fill-opacity':.24},c);
S.gh=[[30.42,'580人'],[40,'1005人'],[58.42,'2140人']].map(function(o,i){var g=el('g',{},c),e=el('rect',{fill:'none','class':'ld','stroke-width':i==1?3:1.8,'stroke-dasharray':i==1?'none':'5 4'},g);S.sq(e,o[0]);tx(g,x0+K*o[0]-7,y0-K*o[0]+19,o[1],'D b','end');return g});
S.sd2=el('line',{x1:x0,y1:y0,y2:y0,'class':'la','stroke-width':6,'stroke-linecap':'round'},c);S.K=K;S.x0=x0;
tx(c,x0,288,'辺＝標準偏差、面積＝人数','s','start');
tx(c,292,92,'標準偏差','A b');S.v1=tx(c,292,118,'','A h');tx(c,292,166,'必要人数','D b');S.v2=tx(c,292,192,'','D h');
S.ci=el('g',{},c);tx(S.ci,292,228,'95%信頼区間では','s');tx(S.ci,292,250,'辺 0.76〜1.46倍','A');tx(S.ci,292,272,'面積 0.58〜2.13倍','D');
// 場面4：検出力の曲線
var e=S.e=G();S.XP=function(v){return 48+.127*v};S.YP=function(w){return 236-170*w};
var phi=function(x){var t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2),v=d*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x>0?1-v:v};
S.pw=function(N){return phi(2.8016*Math.sqrt(1005/N)-1.96)};
tx(e,8,28,'1群1005人のテストの検出力（真の差5秒）','b','start');
[0,.5,.8,1].forEach(function(w){el('line',{x1:S.XP(0),x2:S.XP(2300),y1:S.YP(w),y2:S.YP(w),style:'stroke:var(--line)','stroke-width':1.5},e);tx(e,42,S.YP(w)+4,w*100+'%','s','end')});
el('rect',{x:S.XP(581),y:S.YP(1),width:S.XP(2143)-S.XP(581),height:170,'class':'fd','fill-opacity':.1},e);
el('path',{d:H.curve(function(x){return S.YP(S.pw((x-48)/.127))},S.XP(300),S.XP(2300),70),fill:'none','class':'lb','stroke-width':3},e);
S.dl=el('line',{'class':'ld','stroke-width':1.8,'stroke-dasharray':'3 4'},e);S.pd=el('circle',{r:7,'class':'fb'},e);S.pl=tx(e,0,0,'','B h','start');
[[581,'580'],[1005,'1005'],[2143,'2140人']].forEach(function(o){tx(e,S.XP(o[0]),254,o[1],'D b')});tx(e,180,280,'本当の必要人数（色の範囲＝95%信頼区間）','s');
// 場面5：予備調査の人数と区間の倍率 (n−1)/χ²
var f=S.f=G();S.X5=function(v){return 52+.09*v};
S.tb=[[20,.5783,2.1333],[22,.5919,2.0422],[25,.6097,1.9353],[30,.6343,1.8072],[35,.6543,1.7166],[40,.671,1.6487],[50,.6978,1.5528],[60,.7185,1.4876],[80,.749,1.403],[100,.7709,1.3495],[130,.7947,1.2971],[160,.812,1.2621],[200,.8293,1.2297]];
S.Y5=function(n){return 84+152*Math.log(n/20)/Math.log(10)};
tx(f,8,36,'予備調査','A b','start');tx(f,352,36,'必要人数の95%信頼区間','D b','end');
S.fu=el('path',{'class':'fd','fill-opacity':.18},f);
el('line',{x1:S.X5(1005),x2:S.X5(1005),y1:64,y2:252,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},f);tx(f,S.X5(1005),270,'1005人','s');
S.rw=[[20,'580〜2140人'],[50,'700〜1560人'],[100,'770〜1360人'],[200,'830〜1240人']].map(function(o){var g=el('g',{},f),k=S.tb.filter(function(b){return b[0]==o[0]})[0],y=S.Y5(o[0]);
el('line',{x1:S.X5(1005*k[1]),x2:S.X5(1005*k[2]),y1:y,y2:y,'class':'ld','stroke-width':5,'stroke-linecap':'round'},g);tx(g,8,y+5,o[0]+'人','A b','start');tx(g,352,y+5,o[1],'D b','end');return{g:g,n:o[0]}});
S.mv=el('line',{'class':'ld','stroke-width':5,'stroke-linecap':'round'},f);
tx(f,180,292,'どれも標準偏差40秒、正規分布の場合','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,A=function(e,k,v){e.setAttribute(k,v.toFixed(2))},i;
op(S.p,1-s(t,13.6,14));op(S.t0,s(t,.1,.6));
if(t<14.1){var k=0;while(k<40&&S.st[k+1]<=t)k++;var a=S.tr[Math.max(0,k-1)],b=S.tr[k],w=k?s(t,S.st[k],S.st[k]+(k<4?.35:.1)):1,L=function(u,v){return u+(v-u)*w};
S.pt.forEach(function(e,j){A(e,'cx',180+44*L(a.z[j],b.z[j]));op(e,s(t,.2+.06*j,.5+.06*j))});
var m=180+44*L(a.m,b.m),sd=L(a.s,b.s);A(S.sd,'x1',m-44*sd);A(S.sd,'x2',m+44*sd);op(S.sd,s(t,1.6,2.1));op(S.sl,s(t,1.6,2.1));
S.sl.textContent='平均 ± 標準偏差 '+(40*b.s).toFixed(0)+'秒';S.nv.textContent=k?'必要人数 '+Math.round(b.N)+'人':'';op(S.nv,1-s(t,12.5,12.9));
S.dt.forEach(function(d){var u=s(t,d.a+.1,d.a+.7);A(d.e,'cx',d.x0+(d.x-d.x0)*u);A(d.e,'cy',158+(d.y-158)*u);op(d.e,s(t,d.a+.05,d.a+.2)*(1-.6*(d.in?0:s(t,12.6,13))))})}
op(S.q,s(t,2.2,2.8)*(1-s(t,5,5.4)));op(S.q2,s(t,3.2,3.8));
op(S.h,H.io(t,5.4,5.9,13.6,14));op(S.bd,s(t,12.5,13));
// 正方形
op(S.c,H.io(t,14.1,14.6,21,21.4));
var g=40-9.58*s(t,15.4,16.8)+28*s(t,17.3,19.3);S.sq(S.big,g);A(S.sd2,'x2',S.x0+S.K*g);
S.v1.textContent=g.toFixed(0)+'秒';S.v2.textContent=(Math.abs(g-40)<.05?1005:10*Math.round(100.5*g*g/1600))+'人';
op(S.gh[0],s(t,16.6,17));op(S.gh[2],s(t,19.1,19.5));op(S.ci,s(t,19.2,19.8));
// 検出力
op(S.e,H.io(t,21.5,22,26.8,27.2));
var N=1005+1138*s(t,23,25),x=S.XP(N),y=S.YP(S.pw(N));A(S.dl,'x1',x);A(S.dl,'x2',x);A(S.dl,'y1',y);A(S.dl,'y2',236);A(S.pd,'cx',x);A(S.pd,'cy',y);
S.pl.textContent=Math.round(100*S.pw(N))+'%';A(S.pl,'x',Math.min(x-4,304));A(S.pl,'y',y-16);
// 予備調査を増やす
op(S.f,s(t,27.3,27.8));
var l=Math.log(20)+Math.log(10)*s(t,28.2,31),n=Math.exp(l),T=S.tb,c=1;while(c<T.length-1&&T[c][0]<n)c++;
var u=(l-Math.log(T[c-1][0]))/Math.log(T[c][0]/T[c-1][0]),R=function(j){return T[c-1][j]+(T[c][j]-T[c-1][j])*u},lo=S.X5(1005*R(1)),hi=S.X5(1005*R(2)),yy=S.Y5(n);
A(S.mv,'x1',lo);A(S.mv,'x2',hi);A(S.mv,'y1',yy);A(S.mv,'y2',yy);
var d='M'+lo+','+yy,e='';for(i=c-1;i>=0;i--)d+='L'+S.X5(1005*T[i][1])+','+S.Y5(T[i][0]);for(i=0;i<c;i++)d+='L'+S.X5(1005*T[i][2])+','+S.Y5(T[i][0]);S.fu.setAttribute('d',d+'L'+hi+','+yy+'z');
S.rw.forEach(function(o){op(o.g,n>=o.n*.9999?1:0)})}});
/* aria: 約34秒のアニメーション。人数を100人から147人へ増やすと、95%信頼区間が真のCVR 2%を含む確率は94.6%まで上がるが、148人で79.5%に急落する。成約1件の日の区間の上端が2%に届かなくなるため。その後ものこぎりのように上下し、94%を下回らなくなるのは約3400人から。 */
Teaser.start({day:158,bounds:[0,5.4,15.2,22.2,29.8,34],gate:5,
captions:[
'147人のデータで作る95%信頼区間が、真のCVR 2%を含む確率は94.6%。<span class="D">もう1人</span>増やすと？',
'人数とともに確率は上がる。ところが148人目で、<span class="D">成約1件だった日の区間</span>が2%に届かなくなる。',
'届かないのは、ほんのわずか。それでも、<span class="D">1件の日が起きる確率 約15%</span>が、丸ごと「外れ」に変わる。',
'急落はその後も続く。94%を下回らなくなるのは約3400人、<b>成約が67件</b>を過ぎてから。',
'「人数が増えれば95%に近づく」は、<b>今の人数で95%ある</b>という意味ではない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,z=1.959964,P=.02;
// n人でx件の区間、確率、真の値を含む確率
S.iv=function(n,x){var p=x/n,h=z*Math.sqrt(p*(1-p)/n);return[100*(p-h),100*(p+h)]};
S.pr=function(n){for(var a=[Math.pow(1-P,n)],x=0;x<9;x++)a.push(a[x]*(n-x)/(x+1)*P/(1-P));return a};
S.C=[0];for(var n=1;n<=4000;n++){var q=Math.pow(1-P,n),c=0,m=n*P,top=Math.min(n,Math.ceil(m+2.5*Math.sqrt(m)+8));
for(i=0;i<=top;i++){if((i-m)*(i-m)<=z*z*i*(1-i/n))c+=q;q*=(n-i)/(i+1)*P/(1-P)}S.C.push(c)}
// 場面1：147個の点に1個足す
var g=S.q=el('g',{},svg),d='';
tx(g,180,30,'LPを見た人','b');
for(i=0;i<147;i++)d+='M'+(27+15*(i%21))+','+(52+15*Math.floor(i/21))+'a4.5,4.5 0 1 0 9,0a4.5,4.5 0 1 0 -9,0';
el('path',{d:d,'class':'fa','fill-opacity':.55},g);S.one=el('circle',{cy:157,r:5.5,'class':'fd'},g);S.ot=tx(g,46,162,'＋1人','D b','start');
S.q1=el('g',{},g);tx(S.q1,100,204,'147人','b');tx(S.q1,100,234,'94.6%','A h');
S.q2=el('g',{},g);tx(S.q2,260,204,'148人','b');tx(S.q2,260,234,'？','D h');
S.qa=H.arrow(g,'i');S.qa.g.lastChild.setAttribute('style','fill:var(--sub)');S.qa.set(156,226,204,226);S.q3=tx(g,180,268,'少し上がる？ 変わらない？ 下がる？','b');tx(g,180,290,'区間：推定値±1.96×標準誤差','s');
// 場面2：成約0〜9件の日の区間と、その日の確率
g=S.r=el('g',{},svg);var X=S.X=function(v){return 48+26*v};S.y=function(i){return 84+17.5*i};
S.n=tx(g,8,36,'','h','start');S.cv=tx(g,352,36,'','A h','end');S.cl=tx(g,262,34,'2%を含む確率','b','end');
tx(g,X(4),64,'95%信頼区間','s');tx(g,352,64,'その日の確率','s','end');
S.hl=el('rect',{x:4,y:S.y(1)-9,width:352,height:18,rx:4,style:'fill:var(--mk)'},g);
el('line',{x1:X(2),x2:X(2),y1:72,y2:252,'class':'li','stroke-width':2,'stroke-dasharray':'4 4'},g);
tx(g,X(2),270,'真のCVR 2%','b');tx(g,X(5),270,'5%','s');tx(g,X(8),270,'8%','s');tx(g,8,292,'○件＝成約の件数。区間は0〜8%の範囲だけ表示','s','start');
S.rows=[];for(i=0;i<10;i++){var y=S.y(i),o={};tx(g,8,y+4.5,i+'件',i===1?'b':'s','start');
o.l=el('line',{y1:y,y2:y,'stroke-width':5,'stroke-linecap':'round'},g);o.b=el('rect',{x:270,y:y-6,height:12,'fill-opacity':.5},g);S.rows.push(o)}
// 場面3：上端の拡大と、確率の帯
g=S.z=el('g',{},svg);tx(g,8,30,'成約1件の日の区間の上端（拡大）','b','start');
S.Z=function(v){return 190+4600*(v-2)};
el('line',{x1:190,x2:190,y1:62,y2:142,'class':'li','stroke-width':2,'stroke-dasharray':'4 4'},g);tx(g,190,162,'真のCVR 2%','b');
S.ze=el('line',{x1:8,y1:108,y2:108,'stroke-width':12},g);S.zt=tx(g,0,88,'','h');S.zn=tx(g,352,30,'','b','end');
S.W=function(p){return 10+340*p};S.sg=[0,1,2,3].map(function(){return el('rect',{height:34},g)});
S.s1=tx(g,0,0,'1件','b');S.s2=tx(g,0,0,'2〜8件','b');S.s0=tx(g,0,0,'0件','s');
S.zc=tx(g,180,278,'','h');
// 場面4・5：のこぎり
g=S.w=el('g',{},svg);var Y=S.Y=function(c){return 62+425*(1-c)};
el('path',{d:'M44,50V232H352','class':'li',fill:'none','stroke-width':1.5},g);
[.6,.7,.8,.9].forEach(function(c){tx(g,38,Y(c)+4.5,100*c+'%','s','end')});
el('line',{x1:44,x2:352,y1:Y(.95),y2:Y(.95),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
tx(g,8,28,'2%を含む確率','A b','start');tx(g,352,72,'95%','s','end');
S.cu=el('path',{'class':'la',fill:'none','stroke-width':2,'stroke-linejoin':'round'},g);
S.dp=el('line',{'class':'ld','stroke-width':4},g);
S.w4=el('g',{},g);S.tk=[100,200,1000,2000,3000,4000].map(function(n){var k=el('g',{},S.w4);tx(k,0,252,n+(n<4000?'人':''),'s');if(n>=1000)tx(k,0,272,(n/50)+'件','b');return k});
S.yo=el('g',{},S.w4);tx(S.yo,8,272,'成約の平均','s','start');tx(S.yo,180,294,'1群のCVRに付けるときの目安：成約が数十件以上','b');
S.f=el('g',{},S.w4);var x4=44+308*3400/4000;S.fl=el('line',{x1:x4,x2:x4,y1:Y(.945),y2:232,'class':'ld','stroke-width':3},S.f);
tx(S.f,x4-8,168,'約3400人から','D b','end');tx(S.f,x4-8,188,'ずっと94%以上','D b','end');
S.w5=el('g',{},g);S.L=function(n){return 44+308*(n-100)/110};
tx(S.w5,S.L(147)-12,Y(.946)-16,'147人','b','end');
S.e1=tx(S.w5,S.L(147)-36,Y(.946)+54,'94.6%','A h','end');S.e2=tx(S.w5,S.L(148)+14,Y(.795)+34,'79.5%','D h','start');tx(S.w5,S.L(148)+14,Y(.795)+54,'148人','b','start');
[100,150,200].forEach(function(n){tx(S.w5,S.L(n),252,n+'人','s')});tx(S.w5,180,284,'原因は、1件の日が丸ごと外れに変わること','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,X=S.X,Y=S.Y;
op(S.q,1-s(t,5.3,5.7));op(S.r,H.io(t,5.7,6.3,15,15.4));op(S.z,H.io(t,15.4,15.9,22,22.4));op(S.w,H.io(t,22.4,22.9,29.5,29.8)+s(t,29.9,30.4));
// 1
S.one.setAttribute('cx',346-314.5*s(t,2,2.9));op(S.one,s(t,1.8,2.1));op(S.ot,s(t,2.8,3.1));op(S.q1,s(t,.6,1.1));op(S.q2,s(t,3,3.4));op(S.qa.g,s(t,3,3.4));op(S.q3,s(t,3.7,4.2));
// 2（見えない場面の計算は省く）
if(t>5.6&&t<15.5){var n=t<12.2?Math.round(100+47*s(t,6.9,11.2)):148,p=S.pr(n),c=S.C[n],F=n===148;
S.n.textContent=n+'人';S.cv.textContent=(100*c).toFixed(1)+'%';S.cv.setAttribute('class',(F?'D':'A')+' h');op(S.hl,.75*s(t,11,11.5));
S.rows.forEach(function(o,i){var v=S.iv(n,i),k=v[0]<=2&&v[1]>=2,a=Math.max(0,v[0]),b=Math.min(8,v[1]);
o.l.setAttribute('x1',X(a));o.l.setAttribute('x2',X(b)+(i?0:.1));o.l.setAttribute('class',k?'la':'ld');o.b.setAttribute('width',(300*p[i]).toFixed(1));o.b.setAttribute('class',k?'fa':'fd')})}
// 3
if(t>15.3&&t<22.5){var p,u=146+s(t,16.4,17.2)+s(t,18,19),e=S.iv(u,1)[1],hit=e>=2,m=hit?Math.min(147,Math.round(u)):148,x=S.Z(e);p=S.pr(m);
S.ze.setAttribute('x2',x);S.ze.setAttribute('class',hit?'la':'ld');S.zn.textContent=m+'人';
S.zt.setAttribute('x',hit?Math.min(x+4,284):x+6);S.zt.setAttribute('text-anchor',hit?'start':'end');S.zt.textContent=(m===148?'1.995':S.iv(m,1)[1].toFixed(2))+'%';S.zt.setAttribute('class',(hit?'A':'D')+' h');
var y=196,dn=16*s(t,19,19.6),mid=S.C[148]*(m===148?1:0)+(m<148?S.C[m]-p[1]:0),w=[p[0],p[1],mid,1-p[0]-p[1]-mid],a=0;
w.forEach(function(v,i){var r=S.sg[i];r.setAttribute('x',S.W(a)+.7);r.setAttribute('width',Math.max(.5,340*v-1.4).toFixed(1));r.setAttribute('y',y+(i===1?dn:0));r.setAttribute('class',i===2||(i===1&&hit)?'fa':'fd');r.setAttribute('fill-opacity',i===1?.6:.35);a+=v});
S.s0.setAttribute('x',S.W(p[0]/2)+2);S.s0.setAttribute('y',y-7);S.s1.setAttribute('x',S.W(p[0]+p[1]/2));S.s1.setAttribute('y',y+22+dn);S.s2.setAttribute('x',S.W(p[0]+p[1]+mid/2));S.s2.setAttribute('y',y+22);
S.zc.textContent='2%を含む確率 '+(100*S.C[m]).toFixed(1)+'%';S.zc.setAttribute('class',(m===148?'D':'A')+' h')}
if(t<22.3)return;
// 4・5
var z5=t>29.8,A=z5?100:50*(1-s(t,24,26.2)),B=z5?210:300*Math.pow(4000/300,s(t,24,26.6)),L=function(n){return 44+308*(n-A)/(B-A)},C=S.C,q=Math.max(1,Math.round((B-A)/300)),d='',a0=Math.max(50,Math.ceil(A)),b0=Math.floor(B);
var R=z5?s(t,30.3,31.4):1,b1=a0+(b0-a0)*R;
for(i=a0;i<=b1;i++)if(i===a0||i%q===0||C[i]-C[i-1]<-.003||(i<b0&&C[i+1]-C[i]<-.003))d+=(d?'L':'M')+L(i).toFixed(1)+','+Y(C[i]).toFixed(1);
S.cu.setAttribute('d',d||'M0,0');
S.dp.setAttribute('x1',L(147));S.dp.setAttribute('x2',L(148));S.dp.setAttribute('y1',Y(C[147]));S.dp.setAttribute('y2',Y(C[148]));op(S.dp,b1>=148?1:0);
op(S.w4,z5?0:1);op(S.w5,z5?s(t,31.2,31.8):0);
S.tk.forEach(function(k,i){var n=[100,200,1000,2000,3000,4000][i],x=L(n);k.setAttribute('transform','translate('+Math.min(x,338).toFixed(1)+',0)');op(k,i<2?1-s(t,23.9,24.3):x<=353?s(t,26.2,26.7):0)});
op(S.yo,s(t,26.2,26.7));op(S.f,s(t,27,27.6))}});
/* aria: 約34秒のアニメーション。3人中3人満足の商品Aと200人中188人満足の商品Bに、表裏が半々のコインを約4回ぶん足すと、区間の中心はAが100%から71.9%へ大きく、Bは94%から93.2%へ少しだけ動く。区間の下端で並べるとBが上で、全員満足の商品がBを抜くには34人いる。 */
Teaser.start({day:159,bounds:[0,5.4,14.8,22.8,30,34],gate:5,
captions:[
'「満足」と答えた人は、<span class="A">商品A</span>が<span style="white-space:nowrap">3人中3人</span>、<span class="B">商品B</span>が200人中188人。Aのほうが良い商品？',
'<span class="D">表裏が半々のコイン</span>を約4回ぶん混ぜた割合を、区間の中心にする。<span class="A">3人のA</span>は大きく、<span class="B">200人のB</span>は少しだけ動く。',
'ワルド区間は、誤差を推定値100%の場所で測るので幅0。<span class="D">候補ごと</span>に測り直し、データに届く候補を残す。',
'ランキングは区間の<b>下端</b>で並べる。<span class="A">全員満足の商品</span>が<span class="B">B</span>を抜くには、34人いる。',
'<span class="D" style="white-space:nowrap">コイン約4回ぶん</span>だけ、区間の中心は1/2に寄る。同じ割合なら、<b>件数が少ないほど</b>大きく寄る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,g,Z=S.Z=1.959964*1.959964,X=S.X=function(p){return 34+290*p};
// スコア区間 [下端, 中心, 上端]
S.iv=function(x,n){var c=(x+Z/2)/(n+Z),h=Math.sqrt(Z*(x*(n-x)/n+Z/4))/(n+Z);return[c-h,c,c+h]};
S.IA=S.iv(3,3);S.IB=S.iv(188,200);
function dots(a,b,x,y,m,d,r){for(var s='',i=a;i<b;i++)s+='M'+(x+d*(i%m)-r)+','+(y+d*Math.floor(i/m))+'a'+r+','+r+' 0 1 0 '+2*r+',0a'+r+','+r+' 0 1 0 '+(-2*r)+',0';return s}
// 場面1・2・5：人の点と 0〜100% の目盛り
g=S.g=el('g',{},svg);S.pp=el('g',{},g);
S.ha=el('g',{},g);tx(S.ha,8,28,'商品A','A b','start');S.na=tx(S.ha,60,28,'3人中3人','s','start');S.va=tx(S.ha,352,30,'','A h','end');
S.hb=el('g',{},g);tx(S.hb,8,158,'商品B','B b','start');S.nb=tx(S.hb,60,158,'200人中188人','s','start');S.vb=tx(S.hb,352,160,'','B h','end');
el('path',{d:dots(0,3,18,54,9,22,8),'class':'fa'},S.pp);
el('path',{d:dots(0,188,13,176,40,6.6,2.5),'class':'fb'},S.pp);el('path',{d:dots(188,200,13,176,40,6.6,2.3),'class':'lb',fill:'none','stroke-width':1},S.pp);
S.co=[];[[86,54,8],[286,190,6]].forEach(function(r,k){for(i=0;i<4;i++)S.co.push({r:r[2],x:r[0]+(k?17:22)*i,y:r[1],k:i,e:el('circle',{r:r[2],'class':i%2?'ld':'fd ld','stroke-width':2,'fill-opacity':i%2?0:1},g)})});
S.ct=el('g',{},g);tx(S.ct,176,59,'＋コイン約4回ぶん','D b','start');S.lg=tx(g,180,292,'● 満足・コインの表　○ 不満・コインの裏','s');
S.ax=el('g',{},g);[[98],[232]].forEach(function(y){el('line',{x1:X(0),x2:X(1),y1:y[0],y2:y[0],'class':'li','stroke-width':1.5},S.ax);[0,.5,1].forEach(function(p){el('line',{x1:X(p),x2:X(p),y1:y[0]-5,y2:y[0]+5,'class':'li','stroke-width':1.5},S.ax);tx(S.ax,X(p),y[0]+24,p===.5?'1/2':100*p+'%','s')})});
S.m=[[98,'a',S.IA,1],[232,'b',S.IB,.94]].map(function(r){var o={y:r[0],I:r[2],p:r[3]};
o.l=el('line',{y1:o.y,y2:o.y,'class':'l'+r[1],'stroke-width':7,'stroke-linecap':'round','stroke-opacity':.55},g);
o.g=el('circle',{cx:X(o.p),cy:o.y,r:7,'class':'l'+r[1],fill:'none','stroke-width':2},g);o.a=H.arrow(g,'d');o.c=el('circle',{cy:o.y,r:7,'class':'f'+r[1]},g);
o.t=el('g',{},g);return o});
tx(S.m[0].t,X(S.IA[0]),84,'43.9%','A b');tx(S.m[1].t,X(S.IB[0])-8,218,'89.8%','B b','end');
S.ask=tx(g,180,292,'Aが上？ Bが上？','b');S.end2=tx(g,180,292,'帯：95%スコア区間　塗った丸：中心　輪：元の割合','s');
// 場面3：候補ごとに誤差を測る（3人中3人）
g=S.c=el('g',{},svg);var U=S.U=function(p){return 20+264*p};
tx(g,8,28,'3人中3人のとき','A b','start');
el('line',{x1:U(1),x2:U(1),y1:62,y2:196,'class':'la','stroke-width':2,'stroke-dasharray':'4 4'},g);tx(g,U(1),52,'データ 100%','A b');
el('line',{x1:U(0),x2:U(1),y1:186,y2:186,'class':'li','stroke-width':1.5},g);tx(g,U(0),216,'0%','s','start');tx(g,U(1),216,'100%','s');
S.kp=el('line',{x2:U(1),y1:186,y2:186,'class':'la','stroke-width':9},g);S.kt=tx(g,U(.4385),216,'43.9%','A b');
S.cl=el('line',{y1:120,y2:192,'class':'ld','stroke-width':2},g);S.cc=el('circle',{cy:186,r:7,'class':'fd'},g);
S.ca=H.arrow(g,'d');S.c1=tx(g,0,100,'','D b');
S.c2=tx(g,180,252,'','b');S.c3=tx(g,180,280,'','h');
// 場面4：全員満足の人数と下端
g=S.r=el('g',{},svg);var L=S.L=function(n){return 48+7.6*n},Y=S.Y=function(p){return 60+280*(1-p)};
el('path',{d:'M48,52V228H352','class':'li',fill:'none','stroke-width':1.5},g);
[.4,.6,.8,1].forEach(function(p){tx(g,42,Y(p)+4.5,100*p+'%','s','end')});[10,20,30].forEach(function(n){tx(g,L(n),247,n+'人','s')});
tx(g,8,28,'95%スコア区間の下端','b','start');
el('line',{x1:48,x2:352,y1:Y(S.IB[0]),y2:Y(S.IB[0]),'class':'lb','stroke-width':3},g);tx(g,54,Y(S.IB[0])-8,'B 89.8%','B b','start');
S.cu=el('path',{'class':'la',fill:'none','stroke-width':3},g);S.bar=el('line',{'class':'la','stroke-width':7,'stroke-opacity':.35},g);S.dt=el('circle',{r:6.5,'class':'fa'},g);
tx(g,150,168,'1位','s','start');tx(g,150,200,'2位','s','start');S.ra=tx(g,186,0,'','A b','start');S.rb=tx(g,186,0,'商品B '+(100*S.IB[0]).toFixed(2)+'%','B b','start');
S.rn=tx(g,180,280,'','A h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,fin=t>29.95,on5=s(t,30.05,30.5),Z=S.Z;
op(S.g,(1-s(t,14.5,14.9))+on5);op(S.c,H.io(t,14.9,15.4,22.4,22.8));op(S.r,H.io(t,22.9,23.4,29.6,30));
// コインを混ぜる：k 回ぶん（最後は z²=3.84）
var k=fin?Z:Z*(s(t,6.9,7.9)+s(t,9,10))/2,w=fin?1:s(t,11,12.2),ca=(3+k/2)/(3+k),cb=(188+k/2)/(200+k);
S.va.textContent=(100*ca).toFixed(k?1:0)+'%';S.vb.textContent=(100*cb).toFixed(k?1:0)+'%';
op(S.va,s(t,.9,1.3));op(S.vb,s(t,2.1,2.5));op(S.ha,s(t,.2,.6));op(S.hb,s(t,1.4,1.8));op(S.ax,s(t,2.6,3));op(S.pp,s(t,.4,.9));
S.co.forEach(function(c){var a=6.1+2.1*(c.k>>1),z=fin?1:s(t,a,a+.8);c.e.setAttribute('cx',c.x);c.e.setAttribute('cy',c.y-(c.r>7?26:10)*(1-z));op(c.e,z)});
op(S.ct,fin?1:s(t,6,6.6));
S.m.forEach(function(o,i){var c=i?cb:ca,x=X(c);o.c.setAttribute('cx',x);op(o.c,s(t,2.8,3.2));op(o.g,k>0?1:0);
o.l.setAttribute('x1',x+(X(o.I[0])-x)*w);o.l.setAttribute('x2',x+(X(o.I[2])-x)*w);op(o.l,w>0?1:0);op(o.t,s(w,.8,1));
var q=fin?s(t,30.8,32):0;o.a.set(X(o.p),o.y-15,X(o.p)+(x-X(o.p))*q,o.y-15);op(o.a.g,!i&&q>.05?1:0)});
op(S.ask,s(t,3.6,4.1)*(1-s(t,5.3,5.6)));op(S.lg,H.io(t,5.8,6.3,11.6,12));op(S.end2,fin?1:s(t,12.2,12.7));
// 候補を 100% から下げていく。橙の矢印＝その候補での 1.96×標準誤差
if(t>14.8&&t<23){var U=S.U,p0=S.IA[0],p=1-.3*s(t,16.4,17.8)-(.7-p0)*s(t,18.4,19.6)-(p0-.3)*s(t,20,20.8),h=Math.sqrt(Z*p*(1-p)/3),ok=p>=p0-1e-6;
S.cl.setAttribute('x1',U(p));S.cl.setAttribute('x2',U(p));S.cc.setAttribute('cx',U(p));S.ca.set(U(p),124,U(p+h),124);
S.c1.textContent='候補 '+(100*p).toFixed(p===1||p<.301?0:Math.abs(p-p0)<1e-6?1:0)+'%';S.c1.setAttribute('x',Math.min(U(p),244));
S.kp.setAttribute('x1',U(Math.max(p,p0)));op(S.kt,p<=p0+1e-6?1:0);
S.c2.textContent='1.96×標準誤差 '+(100*h).toFixed(0)+'ポイント、データまで '+(100*(1-p)).toFixed(0)+'ポイント';
S.c3.textContent=p===1?'ここだけで測ると幅0':ok?'届く → 残す':'届かない → 外す';S.c3.setAttribute('class',(p===1?'D':ok?'A':'')+' h')}
// 全員満足の人数を増やす。n人中n人の下端は n/(n+z²)
if(t>22.8&&t<30.1){var n=3+31*s(t,24.4,27.6),m=Math.round(n),f=m/(m+Z),Y=S.Y,L=S.L,up=s(t,27.35,27.75);
S.cu.setAttribute('d',H.curve(function(x){var v=(x-48)/7.6;return Y(v/(v+Z))},L(3),L(m)+.01,40));
S.bar.setAttribute('x1',L(m));S.bar.setAttribute('x2',L(m));S.bar.setAttribute('y1',Y(1));S.bar.setAttribute('y2',Y(f));S.dt.setAttribute('cx',L(m));S.dt.setAttribute('cy',Y(f));
S.ra.textContent='全員満足の商品 '+(100*f).toFixed(2)+'%';S.ra.setAttribute('y',200-32*up);S.rb.setAttribute('y',168+32*up);S.rn.textContent=m+'人中'+m+'人'}}});
/* aria: 約33秒のアニメーション。50人中3人成約の対数尤度の山を、頂上から1.92下で水平に切ると、候補は1.5%から14.8%になる。目盛りのゴムをCVRから対数オッズへ伸び縮みさせると、±の区間が指す値はマイナス0.6〜12.6%から1.9〜17.0%へ変わるが、水平に切った区間は1.5〜14.8%のまま動かない。 */
Teaser.start({day:160,bounds:[0,5.4,13.6,22.8,29.6,34],gate:5,
captions:[
'50人中3人が成約（CVR 6%）。<span class="A">CVRのまま</span>と<span class="B">対数オッズ</span>で±の区間を作ると食い違った。間違いはどちら？',
'候補の値ごとに、データとの合い具合（対数尤度）を描く。頂上から<b>1.92下で切り</b>、<span class="D">残った候補</span>が区間。',
'横軸の目盛りを替える。横に測る<span class="B">±の区間</span>は指す値が変わり、<span class="D">水平に切った区間</span>は<b>変わらない</b>。',
'<span class="A">CVRの±</span>は、合い具合の低い1%を残し、もっと合う13%を捨てていた。<span class="D">水平に切れば</span>、この逆転は起きない。',
'どちらの±も計算は正しい。<span class="D">尤度比区間</span>は縦に測って切るから、<b>横の目盛りに左右されない。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,P=.06;
var ln=function(p,a,b,c,d,k,w){return el('line',{x1:a,y1:b,x2:c,y2:d,'class':k,'stroke-width':w||1.5},p)};
// 頂上からの落差、目盛り（m=0：CVR、m=1：対数オッズ。推定値のところの伸び率はそろえる）
S.f=function(p){return 3*Math.log(P/p)+47*Math.log((1-P)/(1-p))};
S.lo=function(p){return Math.log(p/(1-p))};
S.u=function(p,m){return (1-m)*(p-P)+(m?m*P*(1-P)*(S.lo(p)-S.lo(P)):0)};
S.bis=function(g,a,b){for(var i=0;i<24;i++){var c=(a+b)/2;if(g(c)<0)a=c;else b=c}return(a+b)/2};
S.end=function(d){return d<=0?[P,P]:[S.bis(function(p){return d-S.f(p)},1e-6,P),S.bis(function(p){return S.f(p)-d},P,.6)]};
S.hw=1.96*Math.sqrt(P*(1-P)/50);
S.pc=function(p){return (p*100).toFixed(1).replace('-','−')+'%'};
S.E=S.end(1.92);S.R=S.end(3.35);
// 山の path。cx,K：横の位置と倍率、y0：頂上、s：縦の倍率
S.path=function(a,b,m,cx,K,y0,s,close){var d='',n=40;for(var i=0;i<=n;i++){var p=a+(b-a)*Math.pow(i/n,1.5);d+=(i?'L':'M')+(cx+K*S.u(p,m)).toFixed(1)+','+(y0+s*S.f(p)).toFixed(1)}return d+(close?'z':'')};
// 場面1
var q=S.q=el('g',{},svg),X=function(p){return 62+p*1330};
S.q1=[[80,'a','A','CVRのまま計算',[P-S.hw,P+S.hw]],[166,'b','B','対数オッズで計算して戻す',[-1,1].map(function(k){var v=S.lo(P)+k*S.hw/(P*(1-P));return 1/(1+Math.exp(-v))})]].map(function(r){
 var g=el('g',{},q),e=r[4];tx(g,X(.078),r[0]-30,r[3],r[2]+' b');ln(g,X(e[0]),r[0],X(e[1]),r[0],'l'+r[1],6);
 el('circle',{cx:X(P),cy:r[0],r:7,'class':'f'+r[1]},g);tx(g,X(e[0]),r[0]+24,S.pc(e[0]),r[2]+' b');tx(g,X(e[1]),r[0]+24,S.pc(e[1]),r[2]+' b');return g});
var ax=el('g',{},q);ln(ax,30,222,336,222,'li');[0,.06,.12,.18].forEach(function(p){ln(ax,X(p),218,X(p),226,'li');tx(ax,X(p),242,p*100+'%','s')});
S.qm=tx(q,180,270,'同じデータなのに、なぜ違う？','b');tx(q,180,291,'区間：推定値±1.96×標準誤差','s');
// 場面2〜4：山とゴムの目盛り
var g=S.g=el('g',{},svg);
S.hill=el('path',{'class':'fd','fill-opacity':.25},g);
S.cv=el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':3,'stroke-linejoin':'round'},g);
S.dot=el('circle',{r:7,style:'fill:var(--ink)'},g);
S.cut=ln(g,24,0,336,0,'ld',2);S.cut.setAttribute('stroke-dasharray','6 5');
S.dr=H.arrow(g,'d');S.drt=tx(g,190,0,'1.92','D b','start');
S.v=[0,1].map(function(){var l=ln(g,0,0,0,186,'ld',1.5);l.setAttribute('stroke-dasharray','3 4');return l});
S.vt=[tx(g,0,0,'','D h','end'),tx(g,0,0,'','D h','start')];
S.rub=el('rect',{x:14,y:190,width:332,height:32,rx:5,style:'fill:var(--line)','fill-opacity':.45},g);
S.band=ln(g,0,186,0,186,'ld',8);
S.tk=[0,.01,.02,.03,.04,.05,.06,.07,.08,.09,.1,.11,.12,.13,.14,.15,.2,.25,.3,.4].map(function(p){var k=el('g',{},g),L={0:1,1:1,2:1,6:1,10:1,15:1,20:1,30:1}[Math.round(p*100)];
 var a=ln(k,0,190,0,L?195:199,'li',1.4),b=ln(k,0,L?217:213,0,222,'li',1.4),t=L?tx(k,0,210.5,Math.round(p*100)+'%','s'):null;return{p:p,k:k,a:a,b:b,t:t}});
S.w=[ln(g,0,228,0,228,'la',8),ln(g,0,228,0,228,'lb',8)];
S.wv=['A','B'].map(function(c){return[tx(g,0,250,'',c+' h'),tx(g,0,250,'',c+' h')]});
S.wn=tx(g,180,249,'±の区間','b');
S.sc=[tx(g,180,284,'CVRが等間隔の目盛り','A b'),tx(g,180,284,'対数オッズが等間隔の目盛り','B b')];
S.yl=tx(g,14,30,'データとの合い具合','s','start');
// 場面4の2点
S.pt=[[.01,'±の中'],[.13,'±の外']].map(function(r,i){var o=el('g',{},g),x=180+1140*S.u(r[0],0),y=44+36*S.f(r[0]),R=i;
 var l=ln(o,x,y,x,228,'la',2);l.setAttribute('stroke-dasharray','2 4');
 el('circle',{cx:x,cy:y,r:7.5,'class':'fa'},o);
 var a=i?'start':'end',z=i?x+17:x-13;tx(o,z,y-(i?40:12),r[1]+' '+r[0]*100+'%','A b',a);tx(o,z,y-(i?22:-6),'尤度は頂上の','s',a);
 tx(o,z,y+(i?0:28),'1/'+(i?Math.exp(S.f(r[0])).toFixed(1):Math.exp(S.f(r[0])).toFixed(0)),'A h',a);return o});
// 場面5：2つの目盛りで同じ区間
var z=S.z=el('g',{},svg);
[[84,0,'CVRの目盛り','A'],[272,1,'対数オッズの目盛り','B']].forEach(function(r){var K=640,y0=62,s=34,cx=r[0],m=r[1],x=S.E.map(function(p){return cx+K*S.u(p,m)}),yc=y0+s*1.92;
 tx(z,cx+6,36,r[2],r[3]+' b');
 el('path',{'class':'fd','fill-opacity':.25,d:S.path(S.E[0],S.E[1],m,cx,K,y0,s,1)},z);
 el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':3,d:S.path(S.R[0],S.R[1],m,cx,K,y0,s)},z);
 x.forEach(function(v){ln(z,v,yc,v,196,'ld',1.5).setAttribute('stroke-dasharray','3 4')});
 ln(z,x[0],198,x[1],198,'ld',8);tx(z,x[0],222,S.pc(S.E[0]),'D b');tx(z,x[1],222,S.pc(S.E[1]),'D b')});
ln(z,14,62+34*1.92,346,62+34*1.92,'ld',2).setAttribute('stroke-dasharray','6 5');
S.z2=el('g',{},z);tx(S.z2,180,258,'尤度比区間 '+S.pc(S.E[0])+'〜'+S.pc(S.E[1]),'D h');tx(S.z2,180,284,'頂上から1.92下で切った、およそ95%の区間','s');
return S},
render:function(S,t,H){// 変わった属性だけ書き直す（軽くするため）
var s=H.seg,A=function(e,o){var c=e._c||(e._c={});for(var k in o){var v=typeof o[k]=='number'?o[k].toFixed(k=='opacity'?3:1):o[k];if(c[k]!==v){c[k]=v;if(k=='txt')e.textContent=v;else e.setAttribute(k,v)}}},op=function(e,v){A(e,{opacity:v})};
op(S.q,1-s(t,5.4,5.8));op(S.q1[0],s(t,.2,.8));op(S.q1[1],s(t,1.5,2.1));op(S.qm,s(t,3,3.6));
op(S.g,s(t,5.8,6.3)*(1-s(t,29.5,29.9)));op(S.z,s(t,29.9,30.5));op(S.z2,s(t,31,31.7));
if(t<5.4||t>30)return;
var m=s(t,15.2,19.4)*(1-s(t,22.8,24)),K=1140,X=function(p){return 180+K*S.u(p,m)},Y=function(d){return 44+36*d};
// 山を描く → 切る
var k=s(t,6.3,8.8),pe=S.R[0]+(S.R[1]-S.R[0])*k;
A(S.cv,{d:S.path(S.R[0],Math.max(pe,S.R[0]+1e-4),m,180,K,44,36)});
A(S.dot,{cx:X(pe),cy:Y(S.f(pe))});op(S.dot,1-s(t,8.8,9.2));
var d=1.92*s(t,9.4,11.8),e=d==1.92?S.E:S.end(d),c=s(t,9,9.4);
A(S.hill,{d:S.path(e[0],e[1],m,180,K,44,36,1)});
A(S.cut,{y1:Y(d),y2:Y(d)});op(S.cut,c);
S.dr.set(180,46,180,Y(d));op(S.dr.g,d>.3?1:0);var no4=1-s(t,22.8,23.3);A(S.drt,{y:Y(d*.55)+6});op(S.drt,s(t,11.6,12.1));
[0,1].forEach(function(i){var x=X(e[i]);A(S.v[i],{x1:x,x2:x,y1:Y(d)});op(S.v[i],c);
 A(S.vt[i],{x:x+(i?8:-12),y:Y(d)-8,txt:S.pc(e[i])});op(S.vt[i],s(t,9.6,10.1)*no4)});
A(S.band,{x1:X(e[0]),x2:X(e[1])});op(S.band,c);
// ゴムの目盛り
S.tk.forEach(function(q){var x=q.p?X(q.p):180-K*.06,v=x>18&&x<342?1:0,P=Math.round(q.p*100);if(!P)v*=1-s(m,0,.02);
 [q.a,q.b].forEach(function(l){A(l,{x1:x,x2:x})});op(q.k,v);
 if(q.t){A(q.t,{x:x});op(q.t,(P==1||P==30)?s(m,.7,.95):P==20?s(338-x,0,8)*(1-s(m,.7,.9)):1)}});
// ±の区間：画面の上では動かない。指す値だけが変わる
var h=K*S.hw,b=s(t,13.7,14.4),w=[180-h,180+h],mb=s(m,.15,.85);
var val=[-1,1].map(function(j){if(!m)return .06+j*S.hw;return S.bis(function(p){return S.u(p,m)-j*S.hw},1e-9,.6)});
[0,1].forEach(function(i){var o=b*(i?mb:1-mb);A(S.w[i],{x1:w[0],x2:w[1]});op(S.w[i],o);
 S.wv[i].forEach(function(T,j){A(T,{x:w[j]+(j?8:-8),txt:S.pc(val[j])});op(T,o)});
 op(S.sc[i],i?s(m,.6,.95):1-s(m,.05,.4))});
op(S.wn,b);
op(S.pt[0],s(t,24.2,24.9));op(S.pt[1],s(t,25.6,26.3))}});
/* aria: 約34秒のアニメーション。商談20件で、真の成約率を0%から50%まで動かし、成約数ごとの正確区間のうち真の値を含むものの確率を足すと、被覆確率がのこぎり形になり、どこでも95%を超える。成約率10%では、外れに使えるのが6件以上の1.1%だけで、含む確率は98.9%になる。 */
Teaser.start({day:161,bounds:[0,5.2,14.6,23.2,30,34],gate:4.8,
captions:[
'商談20件で3件成約。ソフトの<span class="D">「正確」な95%区間</span>。この作り方が真の成約率を含む確率は、ちょうど<span class="A">95%</span>？',
'真の成約率を動かし、その値を<span class="D">含む区間</span>が出る確率を足していく。ぎざぎざで、<b>どこでも</b><span class="A">95%</span><b>より上</b>。',
'成約率10%の例。<span class="A">外れてよい枠</span>は片側2.5%。件数は1件刻みで枠にぴったり入らず、<b>余りが出る</b>。',
'<span class="A">95%</span>の保証が要る契約なら<span class="D">正確区間</span>。日々のダッシュボードなら、短くて平均が95%に近い<span class="B">スコア区間</span>。',
'「正確」の約束は、ちょうど<span class="A">95%</span>ではなく、<b>どんな成約率でも95%を下回らない</b>こと。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,N=20,i,k;
var ln=function(p,a,b,c,d,k,w,da){var e=el('line',{x1:a,y1:b,x2:c,y2:d,'class':k,'stroke-width':w||1.5},p);if(da)e.setAttribute('stroke-dasharray',da);return e};
var C=[1];for(k=1;k<=N;k++)C[k]=C[k-1]*(N-k+1)/k;
var b=S.b=function(k,p){return C[k]*Math.pow(p,k)*Math.pow(1-p,N-k)};
var tail=function(x,p){var s=0;for(var k=x;k<=N;k++)s+=b(k,p);return s};
// 正確区間：P(X≥x)=2.5% を解いた下端。上端は成功と失敗の入れ替えで 1−L(20−x)
var L=[0],E=S.E=[],W=S.W=[],z=1.959964;
for(i=1;i<=N;i++){var u=0,v=1;for(k=0;k<26;k++){var m=(u+v)/2;if(tail(i,m)<.025)u=m;else v=m}L[i]=u}
for(i=0;i<=N;i++){E[i]=[L[i],1-L[N-i]];var q=i/N,c=(q+z*z/2/N)/(1+z*z/N),h=z*Math.sqrt(q*(1-q)/N+z*z/4/N/N)/(1+z*z/N);W[i]=[c-h,c+h]}
S.cov=function(I,p){var s=0;for(var k=0;k<=N;k++)if(I[k][0]<=p&&p<=I[k][1])s+=b(k,p);return s};
// 端点で区切って点を取る（段差がそのまま縦線になる）
S.saw=function(I){var B=[0,.5],P=[];I.forEach(function(r){r.forEach(function(v){if(v>0&&v<.5)B.push(v)})});B.sort(function(a,b){return a-b});
 for(var j=0;j<B.length-1;j++)for(var a=B[j]+1e-7,w=B[j+1]-1e-7-a,n=0;n<=7;n++)if(w>0)P.push([a+w*n/7,S.cov(I,a+w*n/7)]);return P};
S.pe=S.saw(E);S.pw=S.saw(W);S.P=function(v,d){return(v*100).toFixed(d==null?1:d)+'%'};
var X=S.X=function(p){return 42+p*600};
// 場面1
var g=S.q=el('g',{},svg);S.sq=[];
for(i=0;i<20;i++)S.sq.push(el('rect',{x:70+(i%10)*22.4,y:22+(i/10|0)*23,width:18,height:18,rx:4,'class':i<3?'fd':'',style:i<3?'':'fill:var(--line)'},g));
S.q1=el('g',{},g);ln(S.q1,X(E[3][0]),112,X(E[3][1]),112,'ld',9);
tx(S.q1,X((E[3][0]+E[3][1])/2),94,'「正確」95%信頼区間','D b');
ln(S.q1,42,134,342,134,'li');[0,10,20,30,40,50].forEach(function(v){ln(S.q1,X(v/100),130,X(v/100),138,'li');tx(S.q1,X(v/100),153,v+'%','s')});
tx(S.q1,192,174,'20件中3件から出た区間：'+S.P(E[3][0])+'〜'+S.P(E[3][1]),'s');
S.q2=el('g',{},g);tx(S.q2,180,214,'この作り方が、真の成約率を含む確率は？','b');
[['95%より低い',66],['ちょうど95%',180],['95%より高い',294]].forEach(function(r){el('rect',{x:r[1]-52,y:232,width:104,height:36,rx:18,style:'fill:var(--line)','fill-opacity':.5},S.q2);tx(S.q2,r[1],255,r[0],'b')});
// 場面2：成約数ごとの区間と、のこぎり
g=S.g=el('g',{},svg);
S.h1=tx(g,14,26,'','b','start');S.h2=tx(g,346,28,'','D h','end');
tx(g,46,54,'横棒：成約数ごとの95%区間','s','start');tx(g,46,71,'丸の大きさ：その件数の確率','s','start');
var Y=S.Y=function(k){return 166-8.4*k};S.r=[];S.c=[];
for(i=0;i<15;i++){S.r.push(ln(g,X(E[i][0]),Y(i),X(Math.min(.5,E[i][1])),Y(i),'ld',4));S.c.push(el('circle',{cy:Y(i),'class':'fd'},g));if(i%5==0&&i<11)tx(g,37,Y(i)+4,i+'件','s','end')}
S.v=ln(g,0,38,0,274,'li',1.5,'4 3');
var V=S.V=function(c){return 190+(1-c)*1200};
ln(g,42,274,342,274,'li');[0,.1,.2,.3,.4,.5].forEach(function(p){tx(g,X(p),290,p*100+'%','s')});
tx(g,37,194,'100%','s','end');tx(g,37,254,'95%','A b','end');ln(g,42,V(.95),342,V(.95),'la',2.5);
S.cv=el('path',{fill:'none','class':'ld','stroke-width':2.5,'stroke-linejoin':'round'},g);S.dot=el('circle',{r:5.5,'class':'fd'},g);
S.pl=tx(g,192,267,'含む確率（被覆確率）','D b');
// 場面3：外れてよい枠（2.5% = 40px）
g=S.w=el('g',{},svg);var U=1600,p0=.1,T=[b(0,p0),tail(6,p0),b(5,p0)],B0=232;
tx(g,93,24,'少なすぎて外れる','b');tx(g,267,24,'多すぎて外れる','b');
var blk=function(x,p,a,c){var o=el('g',{},g),h=p*U;el('rect',{x:x-52,y:-h+1,width:104,height:h-2,rx:3,'class':c,'fill-opacity':.28},o);
 el('rect',{x:x-52,y:-h+1,width:104,height:h-2,rx:3,fill:'none','class':c.replace('f','l'),'stroke-width':1.5},o);tx(o,x,-h/2+(a=='5件'?-3:5),a+' '+S.P(p),'b');return o};
S.k=[blk(93,T[0],'0件','fi'),blk(267,T[1],'6件以上','fd'),blk(267,T[2],'5件','fi')];
S.k.forEach(function(o,i){if(i!=1)o.firstChild.setAttribute('style','fill:var(--line)');if(i!=1)o.firstChild.setAttribute('fill-opacity',.8)});
S.T=T;S.U=U;S.B0=B0;
[93,267].forEach(function(x){ln(g,x-60,B0-40,x+60,B0-40,'la',2.5,'6 4');el('path',{d:'M'+(x-60)+','+(B0-40)+'V'+B0+'H'+(x+60)+'V'+(B0-40),fill:'none','class':'la','stroke-width':2.5},g);tx(g,x,B0+18,'枠 2.5%','A b')});
S.no=[tx(g,180,120,'',''),tx(g,180,120,'','')];
S.no[0].textContent='2.5% を超える';S.no[1].textContent='足すと '+S.P(T[1]+T[2])+' ＞ 2.5%';S.no[0].setAttribute('x',204);S.no[1].setAttribute('x',267);S.no[1].setAttribute('y',B0-(T[1]+T[2])*U-10);S.no[0].setAttribute('y',130);S.no[0].setAttribute('class','b');S.no[1].setAttribute('class','b');
S.rs=tx(g,180,283,'外れ '+S.P(T[1])+' → 含む確率 '+S.P(1-T[1]),'D h');
S.em=tx(g,93,B0-14,'使えない','s');
// 場面4・5：2つの区間の被覆確率
g=S.z=el('g',{},svg);S.F=function(c){return 48+(1-c)*950};
var F=S.F;ln(g,42,F(.82),342,F(.82),'li');[0,.1,.2,.3,.4,.5].forEach(function(p){tx(g,X(p),F(.82)+17,p*100+'%','s')});
[1,.9].forEach(function(c){tx(g,37,F(c)+4,c*100+'%','s','end');ln(g,42,F(c),342,F(c),'li',.7).setAttribute('stroke-opacity',.35)});tx(g,37,F(.95)+4,'95%','A b','end');
S.gap=el('path',{'class':'fd','fill-opacity':.22},g);
ln(g,42,F(.95),342,F(.95),'la',2.5);
S.ze=el('path',{fill:'none','class':'ld','stroke-width':2.5,'stroke-linejoin':'round'},g);S.zw=el('path',{fill:'none','class':'lb','stroke-width':2.5,'stroke-linejoin':'round'},g);
S.d4=[el('circle',{r:5.5,'class':'fd'},g),el('circle',{r:5.5,'class':'fb'},g)];
tx(g,192,26,'含む確率（商談20件。50%より上は左右対称）','s');
S.t4=el('g',{},g);S.n4=el('g',{},g);tx(S.n4,100,258,'正確区間','D b');tx(S.t4,100,284,'平均97.7%','D h');tx(S.n4,260,258,'スコア区間','B b');tx(S.t4,260,284,'平均95.3%','B h');
S.t5=el('g',{},g);tx(S.t5,192,160,'余り ＝ 安全のぶん、区間は長い','D b');tx(S.t5,180,268,'95%以上を保証','D h');tx(S.t5,180,290,'ちょうど95%ではない','s');
S.path=function(P,p,f){var d='',l=null;for(var i=0;i<P.length;i++){if(P[i][0]>p)break;d+=(i?'L':'M')+X(P[i][0]).toFixed(1)+','+f(P[i][1]).toFixed(1)}return d||'M42,'+f(1)};
S.gap.setAttribute('d',S.path(S.pe,1,F)+'V'+F(.95)+'H42z');
return S},
render:function(S,t,H){
// 変わった属性だけ書き直す（軽くするため）
var s=H.seg,A=function(e,o){var c=e._c||(e._c={});for(var k in o){var v=typeof o[k]=='number'?o[k].toFixed(k=='opacity'?3:1):o[k];if(c[k]!==v){c[k]=v;if(k=='txt')e.textContent=v;else e.setAttribute(k,v)}}},op=function(e,v){A(e,{opacity:v})};
op(S.q,1-s(t,5.2,5.6));S.sq.forEach(function(e,i){op(e,s(t,.1+i*.03,.4+i*.03))});op(S.q1,s(t,1,1.7));op(S.q2,s(t,2.6,3.3));
op(S.g,s(t,5.6,6.1)*(1-s(t,14.6,15)));op(S.w,s(t,15,15.5)*(1-s(t,23.2,23.6)));op(S.z,s(t,23.6,24.1));
// 場面2
if(t>5.2&&t<15.1){var u=Math.max(0,Math.min(1,(t-6.5)/6.8)),p=.01+.49*u,top=0,c=S.cov(S.E,p),x=S.X(p);
A(S.h1,{txt:'真の成約率 '+S.P(p)});A(S.h2,{txt:'含む確率 '+S.P(c)});A(S.v,{x1:x,x2:x});
S.r.forEach(function(e,i){var on=S.E[i][0]<=p&&p<=S.E[i][1];A(e,{'class':on?'ld':'li','stroke-opacity':on?'1':'.3'});
 A(S.c[i],{cx:x,r:12*Math.sqrt(S.b(i,p)),style:on?'':'fill:var(--sub)'});if(on)top=i});A(S.v,{y1:Math.max(43,S.Y(top)-14),y2:250});
A(S.cv,{d:S.path(S.pe,p,S.V)});A(S.dot,{cx:x,cy:S.V(c)});op(S.pl,s(t,7.5,8.2))}
// 場面3
if(t>14.6&&t<24){var B=S.B0,k=[s(t,18.6,19.4)*(1-s(t,20.3,21)),s(t,15.5,16.3),s(t,16.5,17.3)*(1-s(t,18.1,18.7))];
A(S.k[0],{transform:'translate('+(-34*(1-k[0])).toFixed(1)+','+B+')'});
A(S.k[1],{transform:'translate('+(34*(1-k[1])).toFixed(1)+','+B+')'});
A(S.k[2],{transform:'translate('+(34*(1-k[2])).toFixed(1)+','+(B-S.T[1]*S.U).toFixed(1)+')'});
S.k.forEach(function(e,i){op(e,k[i])});op(S.no[1],s(t,17.2,17.5)*(1-s(t,18,18.2)));op(S.no[0],s(t,19.3,19.6)*(1-s(t,20.2,20.4)));op(S.em,s(t,21,21.5));op(S.rs,s(t,21.2,21.9))}
// 場面4・5
if(t>23.2){var w=Math.min(1,Math.max(0,(t-24.2)/3.4)),P=.5*w,f=s(t,30,30.5);
if(w>0||t<24.3){A(S.ze,{d:S.path(S.pe,P,S.F)});A(S.zw,{d:S.path(S.pw,P,S.F)})}
[S.E,S.W].forEach(function(I,i){A(S.d4[i],{cx:S.X(P),cy:S.F(S.cov(I,P))});op(S.d4[i],1-s(t,27.6,28))});
op(S.zw,1-f);op(S.n4,1-f);op(S.t4,s(t,27.6,28.3)*(1-f));op(S.gap,s(t,30.6,31.4));op(S.t5,s(t,31,31.8))}}});
/* aria: 約32秒のアニメーション。300人に見せて申込0件という世界を100個並べ、真のCVRを上げていくと、0件のままの世界は0.5%で22個、1.0%で5個、1.5%で1個に減る。0件の確率が5%に落ちるのは、期待される件数が約3件になるところで、人数が違ってもほぼ同じ。だからn人で0件なら、95%の信頼度でCVRの上限は約3÷n。 */
Teaser.start({day:162,bounds:[0,5.4,15.4,22.6,29,33],gate:5,
captions:[
'<b>300人</b>に見せて、<span class="D">申込は0件</span>。CVRは0%と断定できる？ それとも、何も言えない？',
'真のCVRを上げると、<span class="D">0件で終わる世界</span>が減る。5%に落ちるのは<b>約1%</b>。<span class="B">それ以下は残る</span>。',
'人数が違っても、<span class="D">0件の確率</span>が5%に落ちるのは、<b>期待される件数が約3件</b>のところ。',
'だから<span class="B">上限</span>は<b>3÷人数</b>。「0件でした」と聞いたら、まず<b>分母</b>を聞く。',
'n 人で<span class="D">0件</span>なら、95%の信頼度で <span class="B">CVRは 3/n 以下</span>。<b>3の法則</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
// 場面1・5：300人の点（30列×10行）
var P=S.P=el('g',{},svg);S.dots=el('path',{'class':'li',fill:'none','stroke-width':6.5,'stroke-linecap':'round'},P);
S.dt=function(n){for(var d='',i=0;i<n;i++)d+='M'+(20.5+11*(i%30))+','+(24+11*Math.floor(i/30))+'h.01';return d||'M0,0'};
S.pn=tx(P,96,164,'','b');S.pz=tx(P,264,166,'申込 0件','D h');
var q=S.q=el('g',{},svg);tx(q,180,208,'標準誤差も 0 と計算される','s');
S.g1=tx(q,96,246,'0% と断定できる？','b');S.g2=tx(q,264,246,'何も言えない？','b');
// 場面2：100の世界。世界 i は、0件の確率が (i−0.5)/100 を下回ると1件以上に変わる
var g=S.g=el('g',{},svg),r=H.rng(162),o=[],d='';for(i=0;i<100;i++)o.push(i);
for(i=99;i>0;i--){k=Math.floor(r()*(i+1));var z=o[i];o[i]=o[k];o[k]=z}
S.w=[];var XY=function(i){return[25+18.6*(i%10),22+18.6*Math.floor(i/10)]};
for(i=0;i<100;i++)d+='M'+XY(i)[0].toFixed(1)+','+XY(i)[1].toFixed(1)+'h.01';
el('path',{d:d,'class':'li','stroke-width':6,'stroke-linecap':'round','stroke-opacity':.45,fill:'none'},g);
for(i=0;i<100;i++)S.w.push([(o[i]+.5)/100,el('circle',{cx:XY(i)[0],cy:XY(i)[1],r:7,'class':'fd'},g)]);
tx(g,284,42,'0件で終わる世界','D b');S.wn=tx(g,284,84,'','D h');S.wn.setAttribute('style','font-size:36px');
tx(g,284,108,'100の世界のうち','s');
el('path',{d:'M232,140h.01','class':'li','stroke-width':6,'stroke-linecap':'round','stroke-opacity':.45},g);tx(g,243,145,'申込が1件以上','s','start');
tx(g,284,172,'どの世界も300人','s');
var X=S.X=function(p){return 30+150*p}; // p は %
el('line',{x1:X(0),x2:X(2),y1:252,y2:252,'class':'li','stroke-width':3,'stroke-linecap':'round'},g);
S.bar=el('line',{x1:X(0),y1:252,y2:252,'class':'lb','stroke-width':9},g);
S.kn=el('circle',{cy:252,r:8,style:'fill:var(--ink)'},g);S.kt=tx(g,0,235,'','b');
[0,.5,1,1.5,2].forEach(function(p){tx(g,X(p),273,p?p.toFixed(1)+'%':'0','s')});
S.kl=tx(g,X(.5),294,'まだ捨てられないCVR','B b');
// 場面3：人数のちがう3本の曲線 (1−e/n)^n が、横軸を期待件数にすると重なる
var c=S.c=el('g',{},svg);S.Y=function(v){return 236-196*v};var Y=S.Y;
el('path',{d:'M50,34V236H346','class':'li',fill:'none','stroke-width':1.5},c);tx(c,44,45,'100%','s','end');
tx(c,58,24,'0件の確率','D b','start');
el('line',{x1:50,x2:346,y1:Y(.05),y2:Y(.05),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);tx(c,44,Y(.05)+3,'5%','b','end');
S.cv=[100,1000,300].map(function(n,i){return{n:n,p:el('path',{'class':i>1?'ld':'li',fill:'none','stroke-width':i>1?4:2.5,'stroke-dasharray':['8 5','2 4','none'][i]},c),
c:el('circle',{r:i>1?6.5:5,cy:Y(Math.pow(1-3/n,n)),'class':i>1?'fd':'',style:i>1?'':'fill:var(--ink)'},c)}});
S.lg=el('g',{},c);tx(S.lg,346,38,'5%に落ちるCVR（約）','s','end');[['1,000人なら','0.3%','2 4'],['300人なら','1%','none'],['100人なら','3%','8 5']].forEach(function(r,i){var y=62+26*i,m=i===1;
el('line',{x1:166,x2:202,y1:y-5,y2:y-5,'class':m?'ld':'li','stroke-width':m?4:2.5,'stroke-dasharray':r[2]},S.lg);tx(S.lg,292,y,r[0],m?'D b':'','end');tx(S.lg,346,y,r[1],m?'D b':'b','end')});
S.t1=el('g',{},c);[1,2,3,4,5,6].forEach(function(p){tx(S.t1,50+290*p/6,255,p+'%','s')});tx(S.t1,198,282,'真のCVR','b');
S.t2=el('g',{},c);[1,2,4,5,6].forEach(function(p){tx(S.t2,50+290*p/6,255,p,'s')});tx(S.t2,195,259,'3件','h');tx(S.t2,198,284,'期待される件数 ＝ 人数 × 真のCVR','b');
S.v3=el('g',{},c);el('line',{x1:195,x2:195,y1:150,y2:216,'class':'li','stroke-width':3},S.v3);tx(S.v3,206,146,'3本が重なり、','','start');tx(S.v3,206,166,'同じ所で5%に','','start');
// 場面4：分母がふえると上限が縮む（棒の長さは 3/n）
var f=S.f=el('g',{},svg);tx(f,14,28,'どれも「成約 0件」の報告','D b','start');
S.r=[30,300,3000].map(function(n,i){var y=84+76*i,o={n:n,y:y,g:el('g',{},f)};o.t=tx(o.g,14,y-14,'','b','start');
el('line',{x1:14,x2:344,y1:y+3,y2:y+3,'class':'li','stroke-width':1.2},o.g);
o.b=el('rect',{x:14,y:y-5,height:16,'class':'fb'},o.g);o.v=tx(o.g,344,y-13,'','B h','end');o.c=tx(o.g,344,y+32,['ほとんど何も言えない','','強い主張になる'][i],'s','end');return o});
tx(f,14,292,'棒：95%の信頼度で残るCVR（0〜上限）','s','start');
// 場面5
var e=S.e=el('g',{},svg);el('line',{x1:30,x2:330,y1:246,y2:246,'class':'li','stroke-width':3,'stroke-linecap':'round'},e);
S.eb=el('line',{x1:30,y1:246,y2:246,'class':'lb','stroke-width':11},e);
S.et=tx(e,180,214,'3 ÷ 300 ＝ 1% 以下','B h');[0,1,2].forEach(function(p){tx(e,30+150*p,274,p?p+'%':'0','s')});tx(e,255,293,'真のCVR','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,i;
var e5=s(t,29.4,29.9);op(S.P,1-s(t,5.3,5.7)+e5);op(S.q,1-s(t,5.3,5.7));
var n=t>28?300:Math.round(300*s(t,.2,2.9));if(S.last!==n){S.dots.setAttribute('d',S.dt(n));S.pn.textContent='見せた人 '+n+'人';S.last=n}
S.q.firstChild.setAttribute('opacity',s(t,2.9,3.3).toFixed(3));op(S.g1,s(t,3.4,3.9));op(S.g2,s(t,4.1,4.6));
// 場面2
op(S.g,H.io(t,5.7,6.2,15.1,15.5));
var p=.5*s(t,6.6,8.4)+.5*s(t,9.2,10.6)+.5*s(t,11.8,13),Q=Math.pow(1-p/100,300),k=0;
S.w.forEach(function(w){var a=Math.max(0,Math.min(1,(Q-w[0])/.002+.5));if(a>=.5)k++;if(w[2]!==a){w[2]=a;w[1].setAttribute('r',(7*a).toFixed(2))}});
S.wn.textContent=k;S.kn.setAttribute('cx',X(p));S.kt.setAttribute('x',Math.max(86,X(p)));S.kt.textContent='真のCVR '+p.toFixed(1)+'%';
var lim=100*(1-Math.pow(.05,1/300));S.bar.setAttribute('x2',X(Math.max(.01,Math.min(p,lim))));op(S.bar,p>.01?1:0);op(S.kl,s(t,13.2,13.7));
// 場面3
op(S.c,H.io(t,15.5,16,22.2,22.6));var m=s(t,18.5,20.2),W=290;
if(S.m!==m)S.cv.forEach(function(o){var x=function(e){return 50+W*((1-m)*e/o.n/.06+m*e/6)},d='';
for(var j=0;j<=60;j++)d+=(j?'L':'M')+x(j/10).toFixed(1)+','+S.Y(Math.pow(1-j/10/o.n,o.n)).toFixed(1);o.p.setAttribute('d',d);o.c.setAttribute('cx',x(3))});S.m=m;
op(S.lg,s(t,16.2,16.7)*(1-s(t,18.3,18.7)));op(S.t1,1-s(t,18.3,18.7));op(S.t2,s(t,19.8,20.3));op(S.v3,s(t,20.4,20.9));
// 場面4
op(S.f,H.io(t,22.7,23.1,28.8,29.2));
S.r.forEach(function(o,i){var a=22.9+1.5*i,z=i?s(t,a+.3,a+1.6):1,N=i?S.r[i-1].n*Math.pow(10,z):30,q=3/N;if(z===1)N=o.n;q=3/N;
op(o.g,s(t,a,a+.3));o.t.textContent=Math.round(N).toLocaleString('en-US')+'人で0件';o.b.setAttribute('width',(3300*q).toFixed(1));o.v.textContent='上限 約'+(100*q).toFixed(q<.0095?1:0)+'%';op(o.c,i===1?0:s(t,a+1.6,a+2))});
// 場面5
op(S.e,e5);S.eb.setAttribute('x2',30+150*Math.max(.01,s(t,30,31)));op(S.et,s(t,30.6,31.1))}});
/* aria: 約33秒のアニメーション。旧LPは100人中0件、新LPは100人中4件。旧LPの人数を10万人まで増やしても、よくある式の差の区間は0.2〜7.8ポイントのまま動かない。2群のスコア区間を組み合わせるニューコムの方法では、下端がマイナス0.4から1.6ポイントへ上がる。旧LPが0件でも、人数が少なければ横のぶれが残るからだ。 */
Teaser.start({day:163,bounds:[0,5.8,14.8,23.6,29.8,34],gate:5.4,
captions:[
'<span class="A">旧LP</span>は0件、<span class="B">新LP</span>は4件。旧LPが100人でなく<b>10万人</b>で0件だったら、差の区間はどれだけ短くなる？',
'よくある式は、<span class="A">0件</span>のぶれを0と数えるので<b>動かない</b>。<span class="D" style="white-space:nowrap">ニューコムの方法</span>なら、下端が動く。',
'<span class="A">Aが高め</span>で<span class="B">Bが低め</span>の世界が、<span class="D">差の下限</span>を決める。Aの人数が増えると、横のぶれはほぼ消える。',
'件数が増えると2つの区間はほぼ重なる。とくに気をつけるのは、<b>片方が一桁件数</b>のとき。',
'0件の群にも、<span class="A">ぶれはある</span>。1群ずつのスコア区間を組み合わせて、<span class="D">差の端</span>を決める。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,Z=1.959964;
// 1群のスコア区間（割合）と、2群の差の区間（ポイント）
S.sc=function(p,n){var c=p+Z*Z/2/n,h=Z*Math.sqrt(p*(1-p)/n+Z*Z/4/n/n),d=1+Z*Z/n;return[Math.max(0,(c-h)/d),(c+h)/d]};
S.ci=function(a,na,b,nb){var A=S.sc(a,na),B=S.sc(b,nb),d=b-a,w=Z*Math.sqrt(a*(1-a)/na+b*(1-b)/nb);
return{w:[100*(d-w),100*(d+w)],n:[100*(d-Math.hypot(b-B[0],A[1]-a)),100*(d+Math.hypot(B[1]-b,a-A[0]))],uA:100*A[1],lB:100*B[0]}};
var X=S.X=function(v){return 58+27.5*v}; // 差（ポイント）
S.pt=function(v){return(Math.abs(v)<.05?'0.0':v.toFixed(1)).replace('-','−')};
function bar(p,y,c,X){var g=el('g',{},p),o={g:g};o.l=el('line',{y1:y,y2:y,'class':c?'ld':'',style:c?'':'stroke:var(--ink)','stroke-width':c?9:5},g);
o.c=el('circle',{cy:y,r:6,'class':c?'fd':'',style:c?'':'fill:var(--ink)'},g);o.a=tx(g,0,y-14,'',c?'D h':'b');o.b=tx(g,0,y-14,'',c?'D h':'b');
o.set=function(v,m){o.l.setAttribute('x1',X(v[0]));o.l.setAttribute('x2',X(v[1]));o.c.setAttribute('cx',X(m));o.a.setAttribute('x',X(v[0]));o.b.setAttribute('x',X(v[1]));o.a.textContent=S.pt(v[0]);o.b.textContent=S.pt(v[1])};return o}
S.X4=function(v){return 86+26*v};
function axis(p,y,X,y1){el('path',{d:'M'+X(0)+','+(y[0]-10)+'v20M'+X(0)+','+(y[1]-11)+'V'+y1,'class':'li',fill:'none','stroke-width':1.5},p);
[0,2,4,6,8,10].forEach(function(v){tx(p,X(v),y1+16,v,'s')});tx(p,X(5),y1+34,'差 B−A（ポイント）','s')}
// 場面1
var q=S.q=el('g',{},svg);S.cd=[['旧LP（A）','A','la','fa',93,'0件'],['新LP（B）','B','lb','fb',267,'4件']].map(function(r){var g=el('g',{},q);
el('rect',{x:r[4]-79,y:18,width:158,height:88,rx:10,'class':r[2]+' '+r[3],'fill-opacity':.12,'stroke-width':1.5},g);tx(g,r[4],42,r[0],r[1]+' b');tx(g,r[4],72,r[5],r[1]+' h');
var o={g:g};o.n=tx(g,r[4],95,'100人中','b');return o});
S.q1=el('g',{},q);tx(S.q1,180,140,'100人のときの、差の95%区間','b');
el('line',{x1:X(.159),x2:X(7.841),y1:176,y2:176,style:'stroke:var(--ink)','stroke-width':5},S.q1);el('circle',{cx:X(4),cy:176,r:6,style:'fill:var(--ink)'},S.q1);
tx(S.q1,X(.159),162,'0.2','b');tx(S.q1,X(7.841),162,'7.8','b');tx(S.q1,X(4),200,'4ポイント','s');
S.q2=tx(q,180,250,'半分になる？　少し縮む？　変わらない？','b');
// 場面2：Aの人数のつまみ
var g=S.g=el('g',{},svg);tx(g,14,26,'旧LP（A）','A b','start');S.an=tx(g,346,28,'','A h','end');
el('line',{x1:40,x2:320,y1:52,y2:52,'class':'li','stroke-width':3,'stroke-linecap':'round'},g);S.kn=el('circle',{cy:52,r:9,'class':'fa'},g);
[['100人',40],['1,000人',133.3],['1万人',226.7],['10万人',320]].forEach(function(r){tx(g,r[1],78,r[0],'s')});
tx(g,14,113,'よくある式（ワルド）','b','start');S.b1=bar(g,150,0,X);tx(g,14,183,'ニューコムの方法','D b','start');S.b2=bar(g,222,1,X);
S.gh=el('line',{x1:X(-.428),x2:X(1.566),y1:222,y2:222,'class':'ld','stroke-width':9,'stroke-opacity':.25},g);axis(g,[150,222],X,248);
// 場面3・5：横 pA、縦 pB の平面。1ポイント＝44
var c=S.c=el('g',{},svg),U=S.U=function(v){return 70+44*v},V=S.V=function(v){return 244-44*v};
S.clip=el('clipPath',{id:'tz163c'},svg);el('rect',{x:70,y:18,width:232,height:226},S.clip);
el('path',{d:'M70,18V244H304','class':'li',fill:'none','stroke-width':1.5},c);[0,1,2,3,4,5].forEach(function(v){tx(c,U(v),260,v,'s');if(v&&v<5)tx(c,62,V(v)+4,v,'s','end')});
tx(c,180,281,'AのCVR（%）','A b');tx(c,8,14,'BのCVR（%）','B b','start');
S.ln=el('line',{'class':'ld','stroke-width':3.5,'clip-path':'url(#tz163c)'},c);
S.el=el('path',{'class':'li','fill':'var(--sub)','fill-opacity':.14,'stroke-width':1.8},c);
S.ar=H.arrow(c,'a');S.br=H.arrow(c,'b');el('circle',{cx:U(0),cy:V(4),r:6.5,style:'fill:var(--ink)'},c);
S.tp=el('circle',{r:6,'class':'fd'},c);
S.nt=tx(c,82,V(4)-12,'','A b','start');S.dt=tx(c,346,184,'','D h','end');S.dl=tx(c,346,160,'差の下限','D b','end');S.d0=tx(c,346,160,'この線の差','D b','end');
S.sl=tx(c,346,220,'斜めの線の上では、差が一定','s','end');
// 場面4：Aは100k人中k件、Bは100k人中4k件
var f=S.f=el('g',{},svg);S.f1=tx(f,14,36,'','A h','start');S.f2=tx(f,112,36,'','B h','start');S.fn=tx(f,346,34,'','b','end');
tx(f,14,84,'よくある式（ワルド）','b','start');S.b3=bar(f,122,0,S.X4);tx(f,14,164,'ニューコムの方法','D b','start');S.b4=bar(f,206,1,S.X4);axis(f,[122,206],S.X4,234);
return S},
render:function(S,t,H){var s=H.seg,op=H.op,U=S.U,V=S.V,r,v;
var com=function(n){return n>=1e5?'10万':Math.round(n).toLocaleString('en-US')};
// 場面1
op(S.q,1-s(t,5.7,6.1));op(S.cd[0].g,s(t,.1,.6));op(S.cd[1].g,s(t,.7,1.2));op(S.q1,s(t,1.6,2.2)*(1-.55*s(t,3.6,4.2)));op(S.q2,s(t,4.2,4.8));
v=s(t,2.8,4);S.cd[0].n.textContent=v>0&&v<1?com(100*Math.pow(1000,v))+'人中':v?'10万人中なら？':'100人中';
// 場面2
op(S.g,H.io(t,6.1,6.6,14.5,14.9));
var z=s(t,8,12.6),n=100*Math.pow(1000,z);r=S.ci(0,n,.04,100);S.an.textContent=com(n)+'人中 0件';S.kn.setAttribute('cx',40+280*z);
S.b1.set(r.w,4);S.b2.set(r.n,4);op(S.gh,z>0?1:0);
// 場面3・5
var e5=t>27,k=e5?0:s(t,19.4,21.8),N=100*Math.pow(1000,k);r=S.ci(0,N,.04,100);op(S.c,H.io(t,14.9,15.4,23.3,23.7)+s(t,30.1,30.6));
var a=r.uA*(e5?1:s(t,15.7,16.5)),b=(4-r.lB)*(e5?1:s(t,16.1,16.9)),go=e5?1:s(t,17,18.7);
S.ar.set(U(0),V(4),U(a),V(4));S.br.set(U(0),V(4),U(0),V(4-b));
for(var i=0,d='M'+U(0)+','+V(4);i<=30;i++){var h=i/30*Math.PI/2;d+='L'+U(a*Math.sin(h)).toFixed(1)+','+V(4-b*Math.cos(h)).toFixed(1)}S.el.setAttribute('d',d+'z');
v=4-go*(4-r.n[0]);if(k>0)v=r.n[0]; // 差 v の線：pB = pA + v
S.ln.setAttribute('x1',U(-1));S.ln.setAttribute('y1',V(v-1));S.ln.setAttribute('x2',U(6));S.ln.setAttribute('y2',V(v+6));op(S.ln,e5?1:s(t,16.9,17.2));

var R=Math.hypot(a,b)||1;S.tp.setAttribute('cx',U(a*a/R));S.tp.setAttribute('cy',V(4-b*b/R));op(S.tp,go>=1?1:0);
S.dt.textContent=S.pt(v)+'ポイント';op(S.dt,e5?1:s(t,16.9,17.2));op(S.d0,e5?0:H.io(t,16.9,17.2,18.4,18.6));op(S.dl,e5?1:s(t,18.6,19));
S.nt.textContent='A '+com(N)+'人中0件';op(S.sl,e5?0:s(t,17,17.4));
// 場面4
op(S.f,H.io(t,23.8,24.3,29.6,30));
var m=Math.round(Math.pow(30,s(t,25,28)));r=S.ci(.01,100*m,.04,100*m);S.f1.textContent='A '+m+'件';S.f2.textContent='B '+4*m+'件';S.fn.textContent='各群 '+com(100*m)+'人';
S.b3.set(r.w,3);S.b4.set(r.n,3)}});
/* aria: 約34秒のアニメーション。横軸が成約の増分、縦軸が費用の増分の平面で、原点からの直線を回し、推定の誤差を表す楕円に当たる傾きだけを残す。当たる傾きは1.32万円から上へ伸び、真上の無限大を通り抜けてマイナス側の−13.3万円まで続く。規模を4倍にして楕円が縦軸から離れると、1.84〜7.76万円のふつうの区間に戻る。 */
Teaser.start({day:164,bounds:[0,5.6,15.6,22.8,29.6,34],gate:5.2,
captions:[
'費用12万円増、成約4件増。1件あたり3万円のはずが、95%区間は<span class="D">真ん中が抜けて</span>返ってきた。バグ？',
'<span class="D">直線の傾き</span>が1件あたりの費用。回して、<span class="A">推定の誤差の楕円</span>に当たる傾きだけを残す。',
'<span class="B">成約の増分の区間</span>は0をまたぐ。0の両隣で割ると<span class="D">＋24</span>と<span class="D">−24</span>。直線では隣でも、数直線では遠い。',
'規模を4倍にして誤差を半分にすると、<span class="A">楕円</span>が縦軸から離れ、<span class="D" style="white-space:nowrap">1.84〜7.76万円</span>の1本に戻る。',
'分母が0かもしれない比は、区間が<span class="D">∞を回って両端へ</span>伸びる。そのときは費用と成約を別々に示す。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,P=Math.PI,Z=1.959964;
// フィラーの集合：誤差を k 倍にしたときの2つの端（lo から角度が増える向きに hi まで）
S.ends=function(k){var A=16-Z*Z*6.25*k*k,C=144-Z*Z*k*k,D=Math.sqrt(2304-A*C);return[C/(48+D),(48+D)/A]};
// 平面と数直線の一組。c: 原点, 目盛りの幅, 枠, 数直線の中心・倍率・高さ
S.unit=function(par,c){var u={g:el('g',{},par)},g=u.g,V=function(x){return x.toFixed(1)};
 u.ang=function(th){var a=Math.atan(th*c.ky/c.kx);return a<0?a+P:a};
 u.end=function(a){var C=Math.cos(a),q=Math.sin(a),r=Math.min(C>1e-9?(c.R-c.ox)/C:C<-1e-9?(c.L-c.ox)/C:1e9,q>1e-9?(c.oy-c.T)/q:1e9);return[c.ox+r*C,c.oy-r*q]};
 u.f=el('path',{'class':'fd','fill-opacity':.2},g);
 el('line',{x1:c.L,x2:c.R,y1:c.oy,y2:c.oy,'class':'li','stroke-width':1.5},g);el('line',{x1:c.ox,x2:c.ox,y1:c.oy+5,y2:c.T,'class':'li','stroke-width':1.5},g);
 u.e=el('ellipse',{cx:c.ox+4*c.kx,cy:c.oy-12*c.ky,'class':'fa la','fill-opacity':.25,'stroke-width':2},g);
 u.r=[0,1].map(function(){return el('line',{x1:c.ox,y1:c.oy,'class':'ld','stroke-width':c.w,'stroke-linecap':'round'},g)});
 el('circle',{cx:c.ox+4*c.kx,cy:c.oy-12*c.ky,r:c.w+1.5,'class':'fa'},g);
 u.N=function(v){return c.nx+c.nk*Math.max(-c.nm,Math.min(c.nm,v))};
 el('line',{x1:c.nx-c.nk*c.nm,x2:c.nx+c.nk*c.nm,y1:c.ny,y2:c.ny,'class':'li','stroke-width':1.5},g);el('line',{x1:c.nx,x2:c.nx,y1:c.ny-6,y2:c.ny+6,'class':'li','stroke-width':1.5},g);tx(g,c.nx,c.ny+20,'0','s');
 u.b=[0,1].map(function(){return el('path',{'class':'fd'},g)});
 u.ray=function(i,a,o){var p=u.end(a);u.r[i].setAttribute('x2',V(p[0]));u.r[i].setAttribute('y2',V(p[1]));H.op(u.r[i],o)};
 u.size=function(k){u.e.setAttribute('rx',V(Z*2.5*k*c.kx));u.e.setAttribute('ry',V(Z*k*c.ky))};
 // 角度 a0〜a1 の扇と、数直線の帯
 u.fan=function(a0,a1){if(a1<=a0){u.f.setAttribute('d','');u.b.forEach(function(b){b.setAttribute('d','')});return}
  var p=u.end(a0),q=u.end(a1),d='M'+c.ox+','+c.oy+'L'+V(p[0])+','+V(p[1]),cr=Math.atan2(c.oy-c.T,c.R-c.ox);if(a0<cr&&a1>cr)d+='L'+c.R+','+c.T;u.f.setAttribute('d',d+'L'+V(q[0])+','+V(q[1])+'z');
  var th=function(a){return Math.tan(a)*c.kx/c.ky},h=c.w+1,bar=function(x,y,l,r){var X=u.N(x),Y=u.N(y),s='M'+V(X)+','+(c.ny-h)+'H'+V(Y);s+=r?'l'+1.6*h+','+h+'l'+(-1.6*h)+','+h:'v'+2*h;s+='H'+V(X);return s+(l?'l'+(-1.6*h)+','+(-h):'')+'z'};
  var over=a1>=P/2,hi=over?1e9:th(a1);u.b[0].setAttribute('d',bar(th(a0),hi,0,hi>c.nm));u.b[1].setAttribute('d',over&&th(a1)<0?bar(-1e9,th(a1),1,0):'')};
 return u};
// 場面1
var q=S.q=el('g',{},svg),X=S.X=function(v){return 180+6*v};
tx(q,180,38,'費用 12万円増 ÷ 成約 4件増','');tx(q,180,66,'＝ 1件あたり 3万円','D h');
S.q1=el('g',{},q);tx(S.q1,180,116,'予想：3万円のまわりに1本','b');S.q2=el('g',{},q);tx(S.q2,180,192,'ツールの答え：真ん中がない','b');
[[S.q1,136],[S.q2,214]].forEach(function(r){el('line',{x1:20,x2:340,y1:r[1],y2:r[1],'class':'li','stroke-width':1.5},r[0]);el('line',{x1:180,x2:180,y1:r[1]-6,y2:r[1]+6,'class':'li','stroke-width':1.5},r[0]);tx(r[0],180,r[1]+22,'0','s')});
el('line',{x1:X(-.71),x2:X(6.71),y1:136,y2:136,'class':'li','stroke-width':9},S.q1);el('circle',{cx:X(3),cy:136,r:5,'class':'fd'},S.q1);
var e1=S.ends(1);el('path',{'class':'fd',d:'M'+X(e1[0])+',209H336l8,5l-8,5H'+X(e1[0])+'z'},S.q2);el('path',{'class':'fd',d:'M'+X(e1[1])+',209H24l-8,5l8,5H'+X(e1[1])+'z'},S.q2);
tx(S.q2,X(e1[0])+6,236,'1.32万円以上','D b','start');tx(S.q2,X(e1[1]),236,'−13.3万円以下','D b','end');
S.qq=tx(q,180,278,'計算ミス？　それとも正しい？','b');
// 場面2〜4の大きい図
var m=S.m=S.unit(svg,{ox:80,oy:200,kx:23,ky:11.6,L:10,R:350,T:26,w:4,nx:180,nk:6,nm:26,ny:262}),g=m.g;
tx(g,80,17,'費用の増分（万円）','s');tx(g,350,218,'成約の増分（件）','s','end');
S.et=tx(g,184,65,'4件、12万円','s','start');
S.v=tx(g,0,246,'','D h');S.lo=tx(g,186,246,'1.32万円以上','D b','start');S.hi=tx(g,X(e1[1]),246,'−13.3万円以下','D b','end');S.fin=tx(g,X(4.8),246,'1.84〜7.76万円','D b');
S.up=tx(g,196,150,'真上は「成約0件増」','b','start');S.up2=tx(g,196,172,'傾きは無限大（∞）','D b','start');
S.cn=[tx(g,350,150,'推定値は同じ','s','end'),tx(g,350,168,'4件・12万円のまま','s','end')];S.dot=el('circle',{r:7,cy:262},g);
// 場面3
var k=S.k=el('g',{},g);el('line',{x1:10,x2:350,y1:60.8,y2:60.8,'class':'li','stroke-width':1.2,'stroke-dasharray':'3 4'},k);
S.gb=el('line',{y1:200,y2:200,'class':'lb','stroke-width':7},g);S.gt=tx(g,86,218,'','B b','start');
S.pt=el('circle',{cy:60.8,r:6,'class':'fb'},k);S.gh=el('circle',{cx:80+11.5,cy:60.8,r:6,'class':'fb'},k);
S.c1=tx(k,340,138,'','D b','end');S.c2=tx(k,340,164,'12 ÷ (−0.5件) ＝ −24万円','D b','end');
S.d2=[24,-24].map(function(v){return[el('circle',{cx:X(v),cy:262,r:7,'class':'fd'},k),tx(k,X(v),246,(v>0?'＋':'−')+'24','D b')]});
// 場面5
var z=S.z=el('g',{},svg);S.p=[[0,1,'0をまたぐ','∞を回って両端へ'],[182,.5,'0から離れている','ふつうの1本']].map(function(r){var x=r[0],u=S.unit(z,{ox:x+40,oy:172,kx:11.2,ky:8.2,L:x+8,R:x+168,T:52,w:3,nx:x+88,nk:3,nm:24,ny:222});
 tx(u.g,x+88,24,'成約の増分の区間が','');tx(u.g,x+88,43,r[2],'B b');tx(u.g,x+88,270,r[3],'D b');
 el('line',{x1:x+40+11.2*(4-Z*2.5*r[1]),x2:x+40+11.2*(4+Z*2.5*r[1]),y1:172,y2:172,'class':'lb','stroke-width':5},u.g);
 u.size(r[1]);u.k=r[1];return u});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,P=Math.PI,V=function(x){return x.toFixed(1)},m=S.m,X=S.X,i;
op(S.q,1-s(t,5.4,5.8));op(S.q1,s(t,.8,1.4));op(S.q2,s(t,2.2,2.8));op(S.qq,s(t,3.6,4.1));
op(m.g,s(t,5.8,6.3)*(1-s(t,29.3,29.7)));op(S.z,s(t,29.7,30.3));
// 見えている側だけを描き直す
if(t>29.5)S.p.forEach(function(u,j){var e=S.ends(u.k),A=u.ang(e[0]),B=u.ang(e[1]),f=s(t,30.2+.5*j,31.8+.5*j);u.fan(A,A+(B-A)*f);u.ray(0,A,1);u.ray(1,A+(B-A)*f,1)});
if(t<5.6||t>29.8)return;
// 直線の角度：触れるところと真上のあたりは遅く
var E=S.ends(1),a0=m.ang(E[0]),a1=m.ang(E[1]),K=[[6.8,0],[8.2,a0],[8.7,a0],[10.2,1.4],[11.2,P/2],[11.7,P/2],[12.6,a1],[13,a1],[14.1,P]],a=0;
for(i=1;i<K.length;i++)if(t>K[i-1][0])a=K[i-1][1]+(K[i][1]-K[i-1][1])*Math.min(1,(t-K[i-1][0])/(K[i][0]-K[i-1][0]));
var s2=t<15.6,s3=t>=15.6&&t<22.8,s4=t>=22.8,k=s4?1-.5*s(t,24.2,27):1,e=S.ends(k),th=Math.tan(a)*23/11.6,hit=a>=a0-1e-6&&a<=a1+1e-6,off=Math.abs(th)>=1000;
m.size(k);
if(s2){m.fan(a0,Math.min(a,a1));m.ray(0,a,1-s(t,14.1,14.5));m.ray(1,a1,t>13?1:0)}
if(s2&&t>14.1){m.ray(0,a0,s(t,14.1,14.5))}
m.r[0].setAttribute('class',s2&&!hit&&t<14.1?'li':'ld');
S.dot.setAttribute('cx',V(m.N(th)));S.dot.setAttribute('class',hit?'fd':'fa');S.dot.setAttribute('style',hit?'':'fill:var(--sub)');op(S.dot,s2&&t<14.1?1:0);
S.v.textContent=off?'∞':(th<0?'−':'')+Math.abs(th).toFixed(Math.abs(th)<100?1:0)+'万円';S.v.setAttribute('x',V(Math.max(62,Math.min(off?332:300,m.N(th)))));op(S.v,s2&&a<=a1&&t<12.7?1:0);
op(S.up,H.io(t,11,11.4,15.1,15.5));op(S.up2,H.io(t,11,11.4,15.1,15.5));
op(S.lo,s2?s(t,12.7,13.1)*(1-s(t,15.2,15.5)):s4?s(t,23,23.4)*(1-s(t,24.1,24.4)):0);op(S.hi,s2?s(t,12.7,13.1)*(1-s(t,15.2,15.5)):s4?s(t,23,23.4)*(1-s(t,24.1,24.4)):0);op(S.fin,s(t,26.9,27.4));S.cn.forEach(function(e){op(e,s(t,23.2,23.7))});
// 場面3：割る数を4から0の両隣へ
var y=4-3.5*s(t,16.8,18.4)-s(t,19.2,20.2),r=12/y,b=s3?s(t,15.8,16.3)*(1-s(t,22.4,22.8)):0;
op(S.k,b);op(S.gb,s3?b:s4?s(t,23,23.4):0);op(S.gt,s3?b:s4?s(t,23,23.4):0);
var w=1.959964*2.5*k;S.gb.setAttribute('x1',V(80+23*(4-w)));S.gb.setAttribute('x2',V(80+23*(4+w)));S.gt.textContent='4±'+w.toFixed(1)+'件';
op(S.et,s3||k<.98?0:1);
if(s3){m.fan(1,0);m.ray(0,Math.abs(y)<1e-6?P/2:m.ang(r),1);m.ray(1,m.ang(24),t>18.8?1:0)}
S.pt.setAttribute('cx',V(80+23*y));op(S.gh,t>18.8?1:0);
var y1=Math.max(.5,y);S.c1.textContent='12 ÷ '+(y1===.5||y1===4?''+y1:y1.toFixed(1))+'件 ＝ '+(y1===.5?'＋24':(12/y1).toFixed(y1===4?0:1))+'万円';op(S.c2,s(t,20,20.5));
S.d2.forEach(function(d,j){var o=j?s(t,20.1,20.3):s(t,18.3,18.5);op(d[0],o);op(d[1],o)});
if(s3&&t<18.5){S.dot.setAttribute('cx',V(m.N(12/y1)));S.dot.setAttribute('class','fd');S.dot.setAttribute('style','');op(S.dot,b)}
if(s4){m.fan(m.ang(e[0]),m.ang(e[1]));m.ray(0,m.ang(e[0]),1);m.ray(1,m.ang(e[1]),1)}}});
/* aria: 約34秒のアニメーション。面積4件の正方形の1辺を0.98だけ縮めたり伸ばしたりすると、面積は1.04件から8.88件になる。その幅は4±1.96√4と同じ7.84件で、位置だけが0.96件上へずれている。件数ごとの区間をまとめて0.96件ずらすと、真の平均5件を含む確率は87.0%から94.6%に上がる。 */
Teaser.start({day:165,bounds:[0,5.6,15.8,24.4,30,34.2],gate:5.2,
captions:[
'クレーム4件。月平均の95%区間を、<span class="A">そのまま±</span>でなく<span class="D">√の世界で±</span>して2乗で戻すと、幅は何件ぶん広がる？',
'面積4の正方形の<span class="D">1辺（√件数）</span>を±0.98動かす。幅は<b>同じ7.84件</b>。<span class="D">0.96件</span>上へずれただけ。',
'<span class="B">真の平均</span>が5件だと、件数の少ない月の<span class="A">区間</span>は下に外れやすい。<span class="D">0.96件</span>上げると当たりが増える。',
'95%区間の早見は<b>「√件数に±1して2乗」</b>。25件なら<span class="D">16〜36件</span>。正確な区間の16.2〜36.9件とほぼ合う。',
'√で作った区間は、<b>幅はそのまま、位置だけ上へ</b>。<span class="A">元の区間</span>は狭すぎたのでなく、低すぎた。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,h=S.h=1.959964/2,i,j,X=S.X=function(v){return 30+31*v};
// 数直線（場面1・2・5で共用）
function axis(g,y){el('line',{x1:X(0),x2:X(10),y1:y,y2:y,'class':'li','stroke-width':1.5},g);[0,2,4,6,8,10].forEach(function(v){el('line',{x1:X(v),x2:X(v),y1:y-4,y2:y+4,'class':'li','stroke-width':1.5},g);tx(g,X(v),y+20,v+(v===10?'件':''),'s')})}
function bar(g,a,b,y,c){return el('line',{x1:X(a),x2:X(b),y1:y,y2:y,'class':'l'+c,'stroke-width':11},g)}
var w=[4-4*h,4+4*h],r=[Math.pow(2-h,2),Math.pow(2+h,2)];S.r=r;
// 場面1
var q=S.q=el('g',{},svg);axis(q,240);tx(q,X(4),44,'観測 4件','b');S.q1=el('g',{},q);tx(S.q1,X(4),84,'4 ± 1.96×√4　幅 7.84件','A b');bar(S.q1,w[0],w[1],104,'a');
S.q2=el('g',{},q);tx(S.q2,X(4),152,'(√4 ± 0.98)²　幅は？','D b');S.qb=el('rect',{y:164,height:14,'class':'fd ld','fill-opacity':.2,'stroke-width':2,'stroke-dasharray':'6 5'},S.q2);S.qh=tx(S.q2,X(4),179,'？','D h');
el('line',{x1:X(4),x2:X(4),y1:54,y2:66,'class':'li','stroke-width':1.5},q);S.qq=tx(q,180,288,'広がる？　変わらない？　縮む？','b');
// 場面2
var c=S.c=el('g',{},svg),u=S.u=44,x0=S.x0=30,y0=S.y0=160;axis(c,254);
S.sq=el('rect',{x:x0,'class':'fd ld','fill-opacity':.22,'stroke-width':2.5},c);
S.s0=el('rect',{x:x0,y:y0-2*u,width:2*u,height:2*u,fill:'none','class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
S.co=el('g',{},c);el('rect',{x:x0+2*u,y:y0-(2+h)*u,width:h*u,height:h*u,'class':'ld','stroke-width':1.5,style:'fill:var(--mk);fill-opacity:.55'},S.co);tx(S.co,x0+(2+h/2)*u,y0-(2+h/2)*u+5,'0.96','b');
S.e1=tx(c,200,70,'','b','start');S.e2=tx(c,200,102,'','D h','start');
S.cx=[tx(c,200,64,'角の正方形','b','start'),tx(c,200,86,'0.98² ＝ 0.96件','b','start'),tx(c,200,108,'これがずれの大きさ','s','start')];
S.ob=el('line',{y1:232,y2:232,'class':'ld','stroke-width':11},c);S.dt=el('circle',{r:7,cy:232,'class':'fd'},c);
S.l=[tx(c,X(r[0])-6,237,'1.04','D b','end'),tx(c,X(r[1])+6,237,'8.88','D b','start')];
S.wg=el('g',{},c);bar(S.wg,w[0],w[1],0,'a');S.wt=tx(S.wg,X(4),-9,'そのまま± の区間　幅 7.84件','A b');
// 場面3：件数0〜12の区間を縦に積む
var g=S.g=el('g',{},svg),Y=function(k){return 262-17.6*k},Z=S.Z=function(v){return 96+12.3*(v+1)},p=Math.exp(-5);S.R=[];
tx(g,14,24,'観測した件数','s','start');tx(g,Z(5),24,'真の平均 5件','B b');
for(i=0;i<13;i++){var o={k:i,p:p,a:i-2*h*Math.sqrt(i),b:i+2*h*Math.sqrt(i)};
 if(i===2||i===11)o.hl=el('rect',{x:12,y:Y(i)-8.5,width:i===2?192:338,height:17,rx:4,style:'fill:var(--mk);fill-opacity:.5'},g);
 el('rect',{x:46,y:Y(i)-5,width:(220*p).toFixed(1),height:10,style:'fill:var(--sub);fill-opacity:.45'},g);tx(g,36,Y(i)+4.5,''+i,'s','end');
 o.e=el('line',{y1:Y(i),y2:Y(i),'class':'la','stroke-width':6},g);S.R.push(o);p*=5/(i+1)}
el('line',{x1:Z(5),x2:Z(5),y1:32,y2:272,'class':'lb','stroke-width':2.5},g);
tx(g,46,288,'棒：その件数になる確率　薄い線：外れた区間','s','start');
S.g1=tx(g,350,196,'当たる確率','b','end');S.g2=tx(g,350,222,'','h','end');S.g3=tx(g,350,250,'2件が当たりに','s','end');S.g4=tx(g,350,268,'11件は外れに','s','end');
// 場面4：25件の点を1辺ずつ増減
var d=S.d=el('g',{},svg);S.D=[];for(i=0;i<6;i++)for(j=0;j<6;j++)S.D.push([Math.max(i,j),el('circle',{cx:40+27*i,cy:200-27*j,r:9,'class':'fd'},d)]);
S.fr=el('rect',{x:24,fill:'none','class':'ld','stroke-width':2.5,rx:4},d);S.d0=tx(d,206,72,'5 × 5 ＝ 25件','b','start');
S.d1=tx(d,206,112,'4 × 4 ＝ 16件','D b','start');S.d2=tx(d,206,152,'6 × 6 ＝ 36件','D b','start');
S.dn=tx(d,206,200,'','D h','start');S.dz=tx(d,180,262,'0件のときは短すぎる。3の法則（Day 162）を使う','s');
// 場面5
var z=S.z=el('g',{},svg);axis(z,196);S.zw=bar(z,w[0],w[1],96,'a');tx(z,X(4),80,'そのまま±　幅 7.84件','A b');
S.zg=el('g',{},z);bar(S.zg,w[0],w[1],150,'d');S.zt=tx(z,X(4)+15,134,'√で±して2乗　幅 7.84件','D b');
S.za=H.arrow(z,'d');S.zs=tx(z,X(r[1])+7,128,'+0.96','D b','start');S.z1=tx(z,180,250,'真の平均5件に当たる確率','b');S.z2=[tx(z,104,280,'87.0%','A h'),tx(z,180,280,'→',''),tx(z,256,280,'94.6%','D h')];
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},X=S.X,h=S.h,A=function(e,o){for(var k in o)e.setAttribute(k,o[k])};
op(S.q,1-s(t,5.4,5.8));op(S.c,H.io(t,5.8,6.3,15.3,15.7));op(S.g,H.io(t,15.9,16.4,23.9,24.3));op(S.d,H.io(t,24.5,25,29.5,29.9));op(S.z,s(t,30,30.5));
if(t<5.8){op(S.q1,s(t,.5,1));op(S.q2,s(t,1.7,2.2));op(S.qq,s(t,3.8,4.3));
 var W=3.92+.8*Math.sin(2*Math.PI*s(t,2.2,4.2));op(S.qb,1-s(t,3.7,4.1));op(S.qh,s(t,4,4.4));A(S.qb,{x:V(X(4-W)),width:V(62*W)});return}
if(t<15.8){
 var d1=-h*s(t,7,8.4)+h*s(t,8.9,9.5)+h*s(t,9.5,11),L=2+d1,a=L*L,lo=t<8.4?a:S.r[0],hi=t>9.5?a:4;
 A(S.sq,{y:V(S.y0-L*S.u),width:V(L*S.u),height:V(L*S.u)});A(S.dt,{cx:V(X(a))});op(S.dt,1-s(t,11.1,11.5));
 A(S.ob,{x1:V(X(lo)),x2:V(X(hi)+.1)});op(S.l[0],s(t,8.2,8.5));op(S.l[1],s(t,10.8,11.1));
 S.e1.textContent='1辺 '+L.toFixed(2);S.e2.textContent='面積 '+a.toFixed(2)+'件';var f=1-s(t,13.6,13.9);op(S.e1,f);op(S.e2,f);
 // そのまま±の区間を0.96件ずらして重ねる
 var m=s(t,12.6,13.6);A(S.wg,{transform:'translate('+V(31*h*h*m)+','+V(193+26*m)+')'});op(S.wg,s(t,11.4,11.9));op(S.wt,1-s(t,12.5,12.8));
 op(S.co,s(t,13.7,14.2));S.cx.forEach(function(e){op(e,s(t,13.9,14.4))});return}
if(t<24.4){var m3=s(t,19.8,21.4),cv=0;S.R.forEach(function(o){var sh=h*h*m3,l=o.k?o.a+sh:0,r=o.k?o.b+sh:sh,hit=l<=5&&r>=5,on=s(t,16.4+.13*o.k,16.8+.13*o.k);if(hit)cv+=o.p;
  A(o.e,{x1:V(S.Z(l)),x2:V(S.Z(r)+(o.k?0:3)),'class':hit?(m3>.5?'ld':'la'):'li'});op(o.e,on*(hit?1:.5));if(o.hl)op(o.hl,s(t,21.5,22))});
 S.g2.textContent=(100*cv).toFixed(1)+'%';S.g2.setAttribute('class',m3>.5?'D h':'A h');op(S.g1,s(t,18.2,18.7));op(S.g2,s(t,18.2,18.7)*(1-H.io(t,19.6,19.8,21.3,21.6)));op(S.g3,s(t,21.7,22.2));op(S.g4,s(t,21.7,22.2));return}
if(t<30){var n=5-s(t,25.4,26)+s(t,26.6,27.1)+s(t,27.1,27.7);S.D.forEach(function(d){op(d[1],d[0]<4?1:.1+.9*s(n,d[0]+.3,d[0]+.9)*(1-(d[0]===4?.5:.75)*s(t,27.9,28.4)))});
 A(S.fr,{y:V(216-27*n-5),width:V(27*n+5),height:V(27*n+5)});op(S.d1,s(t,25.9,26.3));op(S.d2,s(t,27.6,28));S.dn.textContent='16〜36件';op(S.dn,s(t,28,28.4));op(S.dz,s(t,28,28.4));return}
var m5=s(t,31,32);A(S.zg,{transform:'translate('+V(31*h*h*m5)+',0)'});S.zt.setAttribute('x',V(X(4)+31*h*h*m5));
S.za.set(X(7.92),123,X(7.92)+Math.max(.1,31*h*h*m5),123);op(S.za.g,m5>.02?1:0);op(S.zs,s(t,31.8,32.2));op(S.z1,s(t,32.2,32.7));S.z2.forEach(function(e){op(e,s(t,32.2,32.7))})}});
/* aria: 約30秒のアニメーション。30件の最小値から最大値までの区間を20組作ると、真のp95に届かない組が4組出る。30件すべてが真のp95の左に落ちる確率は21.5%なので、信頼度は78.5%。件数を増やすと上がり、59件で95%に届く。 */
Teaser.start({day:166,bounds:[0,5,13.5,21.5,29.5,34],gate:4.6,
captions:[
'問い合わせ30件の対応時間。<span class="A">最小値〜最大値</span>と全範囲を答えたら、<span class="B" style="white-space:nowrap">真のp95</span>を含む確率は95%を超える？',
'30件を集めて全範囲を答える。これを20組くり返すと、<span class="D">真のp95に届かない組</span>がいくつも出る。',
'全部が<span class="B">真のp95</span>より短いと<span class="D">外れ</span>。その確率は0.95を件数分だけ掛けた値で、59件でようやく5%を切る。',
'100件あれば全範囲は要らない。<span class="A">90番目〜99番目</span>と、順位を2つ選ぶだけで95%の区間になる。',
'<span class="A">全範囲</span>を答えても、30件では<b>78.5%</b>。必要なのは分布の形ではなく、<b>件数と順位</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
var X=S.X=function(v){return 24+62*v},P=S.P=X(-Math.log(.05)); // 指数分布（平均1）の p95 = 3.00
var r=H.rng(144);S.D=[];
for(j=0;j<20;j++){var a=[];for(i=0;i<30;i++)a.push(X(-Math.log(1-r())));S.D.push(a)}
function sup(p,b,e){return el('tspan',{'baseline-shift':'super','font-size':'70%'},p,e)}
function dots(p,c,w){return el('path',{'class':c,fill:'none','stroke-width':w,'stroke-linecap':'round'},p)}
// 場面1
var q=S.q=el('g',{},svg);S.q0=S.D[1];S.qd=dots(q,'la',9);S.qd.setAttribute('stroke-opacity',.55);
tx(q,180,62,'問い合わせ30件の対応時間','b');
el('line',{x1:16,x2:344,y1:150,y2:150,'class':'li','stroke-width':1.2},q);tx(q,16,170,'短い','s','start');tx(q,344,170,'長い','s','end');
S.qb=el('g',{},q);var m0=Math.min.apply(0,S.q0),m1=Math.max.apply(0,S.q0);
el('path',{d:'M'+m0+',96V112M'+m1+',96V112M'+m0+',104H'+m1,'class':'la',fill:'none','stroke-width':4,'stroke-linecap':'round'},S.qb);
tx(S.qb,m0-6,90,'最小値','A','start');tx(S.qb,m1,90,'最大値','A');
S.qt=el('g',{},q);tx(S.qt,180,222,'真のp95を含む確率は？','b');tx(S.qt,180,254,'100%？　95%超？　それとも？','h');tx(S.qt,180,284,'p95＝遅いほうから5%の境目','s');
// 場面2：20組
var g=S.g=el('g',{},svg);
tx(g,P,20,'真のp95','B b');el('line',{x1:P,x2:P,y1:27,y2:238,'class':'lb','stroke-width':2.5,'stroke-dasharray':'6 4'},g);
S.R=S.D.map(function(a,j){var y=38+10.3*j,o={y:y};o.b=el('line',{y1:y,y2:y,'stroke-width':2.5,'class':'la'},g);o.d=dots(g,'la',5);return o});
S.c1=tx(g,24,270,'','A h','start');S.c2=tx(g,336,270,'','D h','end');
S.c3=tx(g,180,290,'計算では、含む確率 78.5%、届かない確率 21.5%','s');
// 場面3：件数と信頼度
var w=S.w=el('g',{},svg);S.N=function(n){return 40+300*(n-1)/64};S.Y=function(p){return 262-150*p};
S.cd=dots(w,'ld',7);el('line',{x1:232,x2:232,y1:10,y2:50,'class':'lb','stroke-width':2.5,'stroke-dasharray':'6 4'},w);tx(w,240,35,'真のp95','B b','start');
S.wl=tx(w,24,80,'','D b','start');S.wn=tx(w,24,104,'','A h','start');
el('path',{d:'M40,112V262H340','class':'li',fill:'none','stroke-width':1.2},w);
el('line',{x1:40,x2:340,y1:S.Y(.95),y2:S.Y(.95),'class':'li','stroke-width':1.4,'stroke-dasharray':'3 4'},w);
tx(w,36,S.Y(.95)+9,'95%','s','end');tx(w,36,266,'0','s','end');
S.f=function(n){return 1-Math.pow(.95,n)-Math.pow(.05,n)};
S.cv=el('path',{'class':'la',fill:'none','stroke-width':3},w);
S.v1=el('line',{'class':'la','stroke-width':6,'stroke-opacity':.35},w);S.v2=el('line',{'class':'ld','stroke-width':6},w);S.pt=el('circle',{r:6.5,'class':'fa'},w);
[1,30,59].forEach(function(n){tx(w,S.N(n),280,n+'件','s')});
// 場面4：100件、B〜Bin(100,.95)
var h=S.h=el('g',{},svg);S.K=function(k){return 34+18.2*(k-85)};S.p=[];
var c=1;S.p[100]=Math.pow(.95,100);for(i=99;i>=0;i--)S.p[i]=S.p[i+1]*(i+1)/(100-i)*.05/.95;
tx(h,180,20,'真のp95は、並べた100件のどのすき間？','b');tx(h,180,41,'棒の高さ＝真のp95がそのすき間に来る確率','s');
S.B=[];for(i=85;i<=100;i++)S.B.push(el('rect',{x:S.K(i)+2.6,width:13},h));
el('line',{x1:26,x2:326,y1:186,y2:186,'class':'li','stroke-width':1.2},h);
S.O=[];for(i=85;i<=100;i++)S.O.push(el('circle',{cx:S.K(i),cy:200,r:5},h));
S.br=el('path',{'class':'la',fill:'none','stroke-width':4,'stroke-linecap':'round'},h);
S.kl=tx(h,0,238,'','A b');S.kr=tx(h,0,238,'','A b');S.kp=tx(h,180,272,'','A h');
S.kn=tx(h,180,292,'点は短い順の順位（85番目から右を表示）','s');
// 場面5
var e=S.e=el('g',{},svg),d='';for(i=0;i<30;i++)d+='M'+(32+12*(i%15))+','+(56+14*(i/15|0))+'h.01';
tx(e,116,34,'30件が全部こちら側','D b');dots(e,'ld',8).setAttribute('d',d);
el('line',{x1:228,x2:228,y1:22,y2:84,'class':'lb','stroke-width':3,'stroke-dasharray':'6 4'},e);tx(e,238,48,'真のp95','B b','start');tx(e,238,70,'届かない','D b','start');
sup(tx(e,180,118,'0.95','D h'),0,'30');S.es=e.lastChild;S.es.appendChild(document.createTextNode(' ＝ 21.5%'));
tx(e,180,160,'最小値〜最大値の信頼度','');tx(e,100,196,'30件','A b');tx(e,100,226,'78.5%','A h');
var ar=H.arrow(e,'i');ar.g.lastChild.setAttribute('style','fill:var(--sub)');ar.set(152,214,208,214);
tx(e,260,196,'59件','A b');tx(e,260,226,'95.2%','A h');
tx(e,180,268,'独立な件数で数える。p99なら299件から','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,A=function(e,o){for(var k in o)e.setAttribute(k,o[k])};
op(S.q,1-s(t,5,5.5));op(S.g,H.io(t,5.4,5.9,13.4,13.8));op(S.w,H.io(t,13.8,14.3,21.4,21.8));op(S.h,H.io(t,21.8,22.3,29.4,29.8));op(S.e,s(t,29.9,30.5));
function ds(a,n,y){var d='',i;for(i=0;i<n;i++)d+='M'+a[i].toFixed(1)+','+y+'h.01';return d||'M-20,-20'}
S.qd.setAttribute('d',ds(S.q0,Math.round(30*Math.min(1,Math.max(0,(t-.2)/1.6))),138));
op(S.qb,s(t,2,2.6));op(S.qt,s(t,2.9,3.5));
var hit=0,miss=0;if(t>5.3&&t<13.9)S.R.forEach(function(o,j){var a=S.D[j],b=j?7.6+.2*j:5.9,L=j?.55:1.7,n=Math.round(30*Math.max(0,Math.min(1,(t-b)/L)));
var x=a.slice(0,n),m0=n?Math.min.apply(0,x):-20,m1=n?Math.max.apply(0,x):-20,ok=m1>=S.P,done=n==30;
if(done){if(ok)hit++;else miss++}
o.d.setAttribute('d',ds(a,n,o.y));A(o.b,{x1:m0,x2:m1,'class':done&&!ok?'ld':'la'});o.d.setAttribute('class',done&&!ok?'ld':'la')});
S.c1.textContent='含んだ '+hit+'組';S.c2.textContent='届かない '+miss+'組';op(S.c3,s(t,12,12.5));
// 場面3
if(t>13.7&&t<21.9){var n=1+29*s(t,14.4,16.8)+29*s(t,18,20.2),k=Math.round(n),i,d='';
for(i=0;i<k;i++)d+='M'+(28+10*(i%20))+','+(16+14*(i/20|0))+'h.01';S.cd.setAttribute('d',d);
var f=S.f(k),q=Math.pow(.95,k),x=S.N(k);
S.wl.textContent=k+'件が全部左に落ちる確率 '+(100*q).toFixed(1)+'%';S.wn.textContent='含む確率 '+(100*f).toFixed(1)+'%';
d='';for(i=1;i<=k;i++)d+=(i>1?'L':'M')+S.N(i).toFixed(1)+','+S.Y(S.f(i)).toFixed(1);S.cv.setAttribute('d',d);
A(S.v1,{x1:x,x2:x,y1:262,y2:S.Y(f)});A(S.v2,{x1:x,x2:x,y1:S.Y(f),y2:S.Y(1)});A(S.pt,{cx:x,cy:S.Y(f)})}
// 場面4
if(t<21.7||t>29.9)return;var l=85+Math.round(5*s(t,25.4,27)),r=100-Math.round(s(t,24.8,25.2)),sum=0;for(i=l;i<r;i++)sum+=S.p[i];
S.B.forEach(function(b,m){var B=85+m,g=s(t,22.3+.08*m,23+.08*m),h=700*S.p[B]*g,inn=B>=l&&B<r;A(b,{y:186-h,height:h,'class':inn?'fb':'fd','fill-opacity':inn?.6:.9})});
S.O.forEach(function(o,m){var R=85+m;o.setAttribute('class',R>=l&&R<=r?'fa':'');o.setAttribute('style',R>=l&&R<=r?'':'fill:var(--line)')});
var a=S.K(l),b=S.K(r);S.br.setAttribute('d','M'+a+',210V219H'+b+'V210');op(S.br,s(t,24,24.4));
S.kl.setAttribute('x',a+12);S.kr.setAttribute('x',b);S.kl.textContent=l+'番目';S.kr.textContent=r+'番目';op(S.kl,s(t,24,24.4));op(S.kr,s(t,24,24.4));
S.kp.textContent='含む確率 '+(100*sum).toFixed(1)+'%';op(S.kp,s(t,24,24.4))}
});
/* aria: 約30秒のアニメーション。明日の売上を100通り落とすと、平均の信頼区間に入るのは31個だけ。データを増やすと信頼区間は細くなるが、明日の売上の散らばりは残り、入る割合は下がる。明日を捕まえるのは予測区間。 */
Teaser.start({day:167,bounds:[0,5,13,21,29,34],gate:4.6,
captions:[
'25日分の売上から、<span class="A">平均の95%信頼区間</span>を作った。<span class="D">明日の売上</span>は95%の確率でここに入る？',
'起こりうる<span class="D">明日</span>を100通り落とす。<span class="A">平均の信頼区間</span>に入るのは31個だけ。3日に2日は外れる。',
'データを増やすと<span class="A">信頼区間</span>は細くなる。でも<span class="D">毎日の揺れ</span>は減らないので、ますます入らない。',
'警報の線に<span class="A">信頼区間</span>を使うと、3日に2日は鳴る。揺れを足した<span class="B">予測区間</span>なら平均で20日に1日。',
'同じ95%でも、捕まえる相手が違う。<span class="A">平均</span>か、<span class="B">明日の1日</span>か、日々の95%か。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var X=S.X=function(v){return 180+(v-200)*1.72},Y0=S.Y0=214;
// t分布の密度・上側2.5%点（自由度 v≧24 で使う近似。誤差は 0.0001 未満）
S.pdf=function(x,v){return (1-1/(4*v)+1/(32*v*v))/Math.sqrt(2*Math.PI)*Math.pow(1+x*x/v,-(v+1)/2)};
S.crit=function(v){var z=1.959964,a=z*z*z,b=a*z*z;return z+(a+z)/(4*v)+(5*b+16*a+3*z)/(96*v*v)+(3*b*z*z+19*b+17*a-15*z)/(384*v*v*v)};
S.hit=function(n){var v=n-1,c=S.crit(v)/Math.sqrt(n+1),q=0,m=40;for(var j=0;j<m;j++)q+=S.pdf((j+.5)*c/m,v);return 2*q*c/m};
// 自由度24の分位点の表
var T=[-6],C=[0],q=0;for(i=1;i<=3000;i++){var x=-6+i*.004;q+=S.pdf(x-.002,24)*.004;T.push(x);C.push(q)}
function quant(p){for(var j=1;C[j]<p;)j++;return T[j-1]+.004*(p-C[j-1])/(C[j]-C[j-1])}
var se=30*Math.sqrt(1.04);S.ci=S.crit(24)*6;S.pi=S.crit(24)*se;
function mix(n,k,o){var a=[],r=H.rng(k),j;for(j=0;j<n;j++)a.push(200+se*quant((j+o)/n));for(j=n-1;j>0;j--){var m=r()*(j+1)|0,b=a[j];a[j]=a[m];a[m]=b}return a}
// 軸と帯（場面1〜3）
var g=S.g=el('g',{},svg);
S.band=el('rect',{y:88,height:Y0-88,'class':'fa','fill-opacity':.2},g);S.bt=el('path',{'class':'la',fill:'none','stroke-width':4,'stroke-linecap':'round'},g);
el('line',{x1:8,x2:352,y1:Y0,y2:Y0,'class':'li','stroke-width':1.2},g);
[120,160,200,240,280].forEach(function(v){tx(g,X(v),Y0+17,v+(v==280?'万円':''),'s')});
// 場面1
var a=S.a=el('g',{},svg);tx(a,180,76,'平均の信頼区間 188〜212','A b');
S.ball=el('g',{},a);el('circle',{cx:0,cy:0,r:15,'class':'fd'},S.ball);tx(S.ball,0,6,'？','b').setAttribute('style','fill:var(--bg)');
S.bl=tx(a,180,24,'明日の売上はどこに落ちる？','D b');S.aq=tx(a,180,268,'95%で帯の中？','h');
// 場面2：100個の点（分位点なので割合は理論どおり）
var b=S.b=el('g',{},svg),w=S.w=S.ci*2/3,cnt={};S.dots=mix(100,5,.6).map(function(v){var k=Math.round((v-200)/w);cnt[k]=(cnt[k]||0)+1;
return{x:X(200+k*w),y:Y0-6-11*(cnt[k]-1),in:Math.abs(v-200)<S.ci,e:el('circle',{r:5.2,'class':'fd'},b)}});
S.bn=tx(b,180,264,'','D h');S.bs=tx(b,180,286,'正規分布で、25日分の平均 200、標準偏差 30 の場合','s');S.bf=el('g',{},b);tx(S.bf,180,44,'31%しか入らない','D h');tx(S.bf,180,76,'平均の信頼区間 188〜212','A b');
// 場面3：件数を増やす
var c=S.c=el('g',{},svg);S.den=el('path',{'class':'fd ld','fill-opacity':.2,'stroke-width':2.5},c);
S.cn=tx(c,180,34,'','b');S.cp=tx(c,180,62,'','D h');
S.r1=el('rect',{x:56,y:246,height:14,width:240,'class':'fd','fill-opacity':.7},c);S.r2=el('rect',{x:296,y:246,height:14,'class':'fa'},c);
tx(c,176,278,'毎日の揺れ σ²','D b');S.rl=tx(c,304,278,'平均のぶれ σ²/n','A b');S.rl.setAttribute('x',300);tx(c,180,296,'横棒＝明日の予測の誤差（分散）の内訳','s');
// 場面4：警報の線
var d=S.d=el('g',{},svg);S.V=function(v){return 156-(v-200)*1.2};
S.lim=el('rect',{x:44,width:304},d);S.l1=el('line',{x1:44,x2:348,'stroke-width':2.5},d);S.l2=el('line',{x1:44,x2:348,'stroke-width':2.5},d);
[140,200,260].forEach(function(v){tx(d,38,S.V(v)+4,v,'s','end')});
S.day=mix(40,11,.5).map(function(v,i){return{v:v,e:el('circle',{cx:52+7.4*i,cy:S.V(v)},d)}});
S.dt=tx(d,180,24,'','b');S.dn=tx(d,180,276,'','D h');tx(d,180,294,'40日の模式図（正規分布の場合）','s');
// 場面5
var e=S.e=el('g',{},svg);S.bars=[[S.ci,'信頼区間','平均','188〜212','a','A'],[S.pi,'予測区間','明日の1日','137〜263','b','B'],[79,'許容区間','日々の95%','121〜279','i','']].map(function(r,i){
var y=74+72*i,k=el('g',{},e);tx(k,180,y-34+12,r[1]+' '+r[3],r[5]+' b');el('path',{d:'M'+X(200-r[0])+','+(y-9)+'v18m0,-9H'+X(200+r[0])+'m0,-9v18','class':'l'+r[4],fill:'none','stroke-width':5,'stroke-linecap':'round'},k);tx(k,180,y+24,'→ '+r[2],r[5]);return k});
el('line',{x1:8,x2:352,y1:256,y2:256,'class':'li','stroke-width':1.2},e);[120,160,200,240,280].forEach(function(v){tx(e,X(v),273,v+(v==280?'万円':''),'s')});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,A=function(e,o){for(var k in o)e.setAttribute(k,o[k])},X=S.X,Y0=S.Y0,i;
op(S.g,s(t,0,.5)*(1-s(t,20.9,21.3)));op(S.a,1-s(t,5,5.4));op(S.b,H.io(t,5.4,5.8,13,13.5));op(S.c,H.io(t,13.4,13.9,20.9,21.3));op(S.d,H.io(t,21.4,21.9,28.9,29.3));op(S.e,s(t,29.4,29.9));
// 件数 n：25 → 100 → 10000（対数で動かす）
var n=Math.round(Math.exp(Math.log(25)+Math.log(4)*s(t,14.6,15.8)+Math.log(100)*s(t,16.8,18.8))),hw=S.crit(n-1)*30/Math.sqrt(n),x0=X(200-hw),x1=X(200+hw),grow=s(t,.5,1.4);
var m=(x0+x1)/2;x0=m+(x0-m)*grow;x1=m+(x1-m)*grow;A(S.band,{x:x0,width:x1-x0,'fill-opacity':.2+.4*s(t,13.4,13.9)});S.bt.setAttribute('d','M'+x0+',88H'+x1);
var dr=s(t,1.8,2.8);S.ball.setAttribute('transform','translate(180,'+(38+10*dr).toFixed(1)+')');op(S.bl,s(t,1.8,2.4));op(S.aq,s(t,3,3.6));op(S.ball,s(t,1.8,2.3));
// 落ちる点
var k=0,h=0;if(t>5.3&&t<13.6)S.dots.forEach(function(o,i){var b=6+.045*i,u=Math.max(0,Math.min(1,(t-b)/.8)),y=-10+(o.y+10)*u*u;if(u==1){k++;if(o.in)h++}
A(o.e,{cx:o.x.toFixed(1),cy:y.toFixed(1),opacity:t<b?0:o.in||u<1?1:.38})});
S.bn.textContent='入った '+h+' / '+k+'個';op(S.bf,s(t,11.4,11.9));
// 密度（明日の売上−平均 を S√(1+1/n) で割ると t 分布）
if(t>13.3&&t<21.4){var q=30*Math.sqrt(1+1/n),H0=100*S.w*11;S.den.setAttribute('d','M8,'+Y0+H.curve(function(x){return Y0-H0*S.pdf(((x-180)/1.72)/q,n-1)/q},8,352,90).replace('M','L')+'L352,'+Y0+'z');
var p=100*S.hit(n);S.cn.textContent='データ '+n.toLocaleString('en-US')+'日分の信頼区間に';S.cp.textContent='明日が入る確率 '+(p<9.95?p.toFixed(1):Math.round(p))+'%';
S.r2.setAttribute('width',240/n)}
// 警報
if(t>21.3&&t<29.4){var v=s(t,24.4,26.2),L=S.ci+(S.pi-S.ci)*v,y0=S.V(200+L),y1=S.V(200-L),c=v>.5?'b':'a',al=0;
A(S.lim,{y:y0,height:y1-y0,'class':'f'+c,'fill-opacity':.14});A(S.l1,{y1:y0,y2:y0,'class':'l'+c});A(S.l2,{y1:y1,y2:y1,'class':'l'+c});
S.day.forEach(function(o,i){var on=t>22+.035*i,out=Math.abs(o.v-200)>L;if(on&&out)al++;A(o.e,{opacity:on?1:0,r:out?5.2:3.4,'class':out?'fd':'',style:out?'':'fill:var(--sub)'})});
S.dt.textContent=v<=0?'平均の信頼区間 188〜212':v>=1?'予測区間 137〜263':Math.round(200-L)+'〜'+Math.round(200+L);S.dt.setAttribute('class','b '+(c=='a'?'A':'B'));
S.dn.textContent='警報 '+al+'日 / 40日'}
S.bars.forEach(function(b,i){op(b,s(t,29.7+.6*i,30.3+.6*i))})}
});
/* aria: 約34秒のアニメーション。閲覧ページ数の差と滞在時間の差は、95%信頼区間がどちらも0を含む。だが、どちらも変化なしの世界で推定値を400回出すと右上がりの楕円に散らばり、今回の点はその外にある。楕円に光を当てると、2つの軸への影は0を含み、斜めの影は0を外す。どちらも0という見方は棄却される。 */
Teaser.start({day:168,bounds:[0,5,13.3,20.8,30,34.5],gate:4.6,
captions:[
'閲覧ページ数の差も、滞在時間の差も、<span class="D">95%信頼区間</span>は<span class="A">0</span>を含む。「どちらも変化なし」と言ってよい？',
'<span class="A">どちらも変化なし</span>なら、推定値は右上がりに散らばる（誤差の相関0.6）。<span class="D">今回の結果</span>は95%の範囲の外。',
'<span class="D">そろって上がった</span>結果なら、偶然でも珍しくない。片方だけ<b>下がる</b>と珍しく、p値は23%から1.3%に。',
'同じ形の楕円を<span class="D">今回の結果</span>の上に置く。2つの軸への影は<span class="A">0</span>を含むのに、<b>斜めの影は0を外す</b>。',
'1本ずつの区間は、楕円の影でしかない。<b>まとめて見ると、「どちらも0」は棄却される。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,R=.6,K=S.K=40,c=S.c=Math.sqrt(5.99);
// 場面1：1本ずつの95%区間（±1.96）
var q=S.q=el('g',{},svg),X=function(v){return 150+42*v};
el('line',{x1:X(0),x2:X(0),y1:34,y2:182,'class':'la','stroke-width':2,'stroke-dasharray':'5 4'},q);tx(q,X(0),25,'0（変化なし）','A b');
S.ci=[['閲覧ページ数の差',1.7,88],['滞在時間の差',-.9,158]].map(function(r){var g=el('g',{},q);
el('line',{x1:X(r[1]-1.96),x2:X(r[1]+1.96),y1:r[2],y2:r[2],'class':'ld','stroke-width':6,'stroke-linecap':'round'},g);el('circle',{cx:X(r[1]),cy:r[2],r:8,'class':'fd'},g);
tx(g,r[1]>0?X(0)+12:X(0)-12,r[2]-24,r[0],'b',r[1]>0?'start':'end');tx(g,X(r[1]),r[2]+27,(r[1]>0?'＋':'−')+Math.abs(r[1]),'D b');return g});
S.qm=el('g',{},q);tx(S.qm,180,238,'「どちらも変化なし」と','b');tx(S.qm,180,268,'言ってよい？　言えない？','h');tx(S.qm,180,292,'数値の単位は、それぞれの標準誤差','s');
// 場面2・3：どちらも0の世界の推定値400個。座標は原点からの px
var w=S.w=el('g',{},svg);S.ax=el('g',{},w);
el('path',{d:'M-160,0H160M0,132V-128','class':'li','stroke-width':1.3,fill:'none'},S.ax);
S.al=el('g',{},S.ax);tx(S.al,-162,-9,'ページ数の差','s','start');tx(S.al,18,-118,'滞在時間の差','s','start');
var r=H.rng(15);S.pt=[];S.out=[0,0];
for(i=0;i<400;i++){var m=Math.sqrt(-2*Math.log(1-r())),a=2*Math.PI*r(),x=m*Math.cos(a),y=R*x+Math.sqrt(1-R*R)*m*Math.sin(a);S.pt.push('M'+(K*x).toFixed(1)+','+(-K*y).toFixed(1)+'h.01');if(m*m>5.99)S.out[0]++;if(m*m>8.65)S.out[1]++}
S.cl=el('path',{'class':'la',fill:'none','stroke-width':4.2,'stroke-linecap':'round','stroke-opacity':.5},w);
var E='';for(i=0;i<=90;i++){a=2*Math.PI*i/90;x=c*Math.cos(a);y=R*x+Math.sqrt(1-R*R)*c*Math.sin(a);E+=(i?'L':'M')+(K*x).toFixed(1)+','+(-K*y).toFixed(1)}E+='z';
S.e0=el('path',{d:E,'class':'la fa','fill-opacity':.1,'stroke-width':2.5},w);
S.rc=el('rect',{x:-2.24*K,y:-2.24*K,width:4.48*K,height:4.48*K,'class':'li',fill:'none','stroke-width':2.5,'stroke-dasharray':'7 5'},w);
S.e1=el('path',{d:E,'class':'ld fd','fill-opacity':.16,'stroke-width':3},w);
// 影：光の線、壁、影の棒
S.ry=el('path',{'class':'li','stroke-width':1.3,'stroke-dasharray':'3 4',fill:'none'},w);S.r0=el('path',{'class':'la','stroke-width':2,'stroke-dasharray':'5 4',fill:'none'},w);
S.wl=[0,1,2].map(function(){var g=el('g',{},w);return{g:g,l:el('line',{style:'stroke:var(--line)','stroke-width':3,'stroke-linecap':'round'},g),b:el('line',{'class':'ld','stroke-width':7,'stroke-linecap':'butt'},g),d:el('circle',{r:5.5,'class':'fa'},g)}});
S.o=el('circle',{r:7,'class':'fa'},w);S.o0=tx(w,-51,-7,'どちらも0','A b','end');
S.p=el('circle',{r:8,'class':'fd'},w);S.pl=tx(w,0,0,'今回','D b','start');
// 文字
S.t2=el('g',{},svg);tx(S.t2,14,28,'どちらも変化なし','A b','start');tx(S.t2,14,47,'の世界の推定値','A b','start');S.n=tx(S.t2,14,67,'','s','start');
S.t3=tx(svg,346,266,'楕円の外に出るのは5%','s','end');
S.t4=el('g',{},svg);tx(S.t4,346,246,'相関こみの距離で','s','end');tx(S.t4,346,263,'これ以上離れる確率','s','end');S.pv=tx(S.t4,346,290,'','D h','end');
S.sn=['ページ数の区間','滞在時間の区間','ページ数 − 滞在時間'].map(function(s){return tx(svg,346,262,s,'b','end')});
S.si=tx(svg,346,289,'0 は影の中','h','end');S.so=tx(svg,346,289,'0 は影の外','D h','end');
S.hw=el('g',{},svg);['影の半幅は','標準誤差の','2.45倍'].forEach(function(v,i){tx(S.hw,8,30+16*i,v,'s','start')});
S.end=el('g',{},svg);tx(S.end,308,234,'1本ずつは ±2.24','s','end');tx(S.end,180,262,'長方形の中、でも楕円の外','D h');tx(S.end,180,287,'どちらも、2つまとめて95%以上で捕まえる範囲','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,K=S.K,R=.6,f=function(v){return v.toFixed(1)};
op(S.q,1-s(t,4.9,5.3));op(S.ci[0],s(t,.2,.8));op(S.ci[1],s(t,1.2,1.8));op(S.qm,s(t,2.6,3.2));
// 原点の位置：場面4で左上へ寄せる
var g=s(t,20.9,22.2),ox=176-26*g,oy=150-58*g;S.w.setAttribute('transform','translate('+f(ox)+','+f(oy)+')');op(S.w,s(t,5.3,5.8));
op(S.ax,1-.55*g);op(S.al,1-s(t,20.7,21));
var n=Math.round(400*Math.max(0,Math.min(1,(t-5.8)/3.4)));if(n!==S.pn){S.pn=n;S.cl.setAttribute('d',n?S.pt.slice(0,n).join(''):'M-900,-900')}S.n.textContent=n+'回分';
op(S.cl,1-.45*s(t,13.4,14)-.55*g);op(S.e0,s(t,9.1,9.8)*(1-g));op(S.t2,H.io(t,5.4,5.9,20.7,21.1));op(S.t3,H.io(t,9.3,9.9,13.2,13.5));
// 今回の点：場面3で滞在時間の差を ＋0.9 にして、−0.9 に戻す
var y=-.9+1.8*s(t,14,15.2)-1.8*s(t,16.8,19),px=1.7*K,py=-y*K,d2=(1.7*1.7-2*R*1.7*y+y*y)/(1-R*R);
S.p.setAttribute('cx',px);S.p.setAttribute('cy',f(py));op(S.p,s(t,10.4,10.9));
var u=s(t,29.9,30.5);S.pl.setAttribute('x',f(px+12+27*s(y,.2,.8)));S.pl.setAttribute('y',f(py+6-12*s(y,.2,.8)));op(S.pl,s(t,10.4,10.9));S.pl.textContent=y>.6?'両方＋なら':'今回';
op(S.t4,H.io(t,13.6,14.1,20.6,21));S.pv.textContent='p = '+(100*Math.exp(-d2/2)).toFixed(1)+'%';
op(S.o,s(t,5.4,5.9));op(S.o0,s(t,21.9,22.4));
// 楕円を原点から今回の点へ移す
var m=s(t,21.6,22.9);op(S.e1,s(t,21.2,21.7));S.e1.setAttribute('transform','translate('+f(1.7*K*m)+','+f(.9*K*m)+')');
// 光の向き φ：0°（ページ数）→ −90°（滞在時間）→ −45°（差）
var ph=-90*s(t,24.5,25.9)+45*s(t,26.6,27.9),q=s(t,23,23.5)*(1-u);
function shadow(o,deg){var r=deg*Math.PI/180,a=Math.cos(r),b=Math.sin(r),D=108+50*Math.pow(Math.sin(2*r),2),h=Math.sqrt(a*a+b*b+2*R*a*b),L=S.c*h*K;
// 壁の中心（楕円の中心から光の進む向きへ D）。画面は y が下向き
var cx=1.7*K+b*D,cy=.9*K+a*D,z=-(1.7*a-.9*b)*K;function P(v){return[cx+v*a,cy-v*b]}
var A=P(-L),B=P(L),W=P(-112),V=P(112),Z=P(z);if(o){[[o.l,W,V],[o.b,A,B]].forEach(function(e){e[0].setAttribute('x1',f(e[1][0]));e[0].setAttribute('y1',f(e[1][1]));e[0].setAttribute('x2',f(e[2][0]));e[0].setAttribute('y2',f(e[2][1]))});o.d.setAttribute('cx',f(Z[0]));o.d.setAttribute('cy',f(Z[1]))}
var k=S.c*K/h,tx=(a+R*b)*k,ty=-(b+R*a)*k;return{A:A,B:B,Z:Z,x:tx,y:ty,out:Math.abs(z)>L}}
shadow(S.wl[0],0);shadow(S.wl[1],-90);var v=shadow(S.wl[2],ph);
op(S.wl[0].g,.45*s(t,24.6,25.2)*(1-u));op(S.wl[1].g,.45*s(t,26.7,27.3)*(1-u));op(S.wl[2].g,q);op(S.ry,q);op(S.r0,q);
var ex=1.7*K,ey=.9*K;S.ry.setAttribute('d','M'+f(ex+v.x)+','+f(ey+v.y)+'L'+f(v.B[0])+','+f(v.B[1])+'M'+f(ex-v.x)+','+f(ey-v.y)+'L'+f(v.A[0])+','+f(v.A[1]));S.r0.setAttribute('d','M0,0L'+f(v.Z[0])+','+f(v.Z[1]));
op(S.sn[0],H.io(t,23.1,23.6,24.5,24.8));op(S.sn[1],H.io(t,25.7,26,26.6,26.9));op(S.sn[2],s(t,27.6,28)*(1-u));
op(S.hw,q);var z=q*(1-H.io(t,24.4,24.6,25.7,26));op(S.si,v.out?0:z);op(S.so,v.out?z:0);
op(S.rc,s(t,30.3,30.9));S.rc.setAttribute('transform','translate('+f(ex)+','+f(ey)+')');op(S.end,s(t,30.8,31.4))}});
/* aria: 約34秒のアニメーション。同じA/Bテスト100本で、毎日95%信頼区間を計算し直す。14日のうちに真の差を一度でも外すものが増え、一度も外さないのは78本だけになる。区間を日数に合わせて広げ、14日目の幅を約1.55倍にすると99本に戻る。1年続けても幅は0に近づき、いつ止めても95%以上と言える。 */
Teaser.start({day:169,bounds:[0,5,13.8,21.2,29.2,34],gate:4.6,
captions:[
'毎朝、<span class="A">95%信頼区間</span>を計算し直す。14日間、<b>一度も</b>真の差を外さない確率は？',
'1日ずつ見れば、どの日も正しい95%。でも14日間<b>一度も外さない</b>のは、100本のうち<span class="A">78本</span>だけ。',
'<span class="D">倍率1.96を、14日目で3.04まで上げる</span>。幅は約1.55倍。これだけで、14日間に外すテストはほぼ消える。',
'1年見続けると、<span class="A">1.96のまま</span>では53%。<span class="D">広げた区間</span>は95%以上を保ち、幅もちゃんと0へ向かう。',
'95%の約束を「その日」から「<b>すべての日</b>」へ。だから<span class="D">いつ見ても、いつ止めても</span>95%以上。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,n,V=1.7;
S.C=function(n){return Math.sqrt((1+V/n)*(2*Math.log(20)+Math.log(1+n/V)))};
// 100本のテスト。Z[i][n-1] は n日目の (推定値−真の差)/標準誤差。#98 を先頭に移して上の図に使う
function gen(k){var r=H.rng(k);return function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())}}
var g=gen(5357),Z=S.Z=[];for(i=0;i<100;i++){var c=0,z=[];for(n=1;n<=14;n++){c+=g();z.push(c/Math.sqrt(n))}Z.push(z)}
Z.unshift(Z.splice(98,1)[0]);
// 先頭の1本を365日まで延ばす。E は推定値のずれ（単位は1日分の標準誤差 s）
S.E=Z[0].map(function(z,j){return z/Math.sqrt(j+1)});g=gen(3);c=S.E[13]*14;for(n=15;n<=365;n++){c+=g();S.E.push(c/n)}
S.X=function(n){return 66+20.2*(n-1)};
// 上の図：毎日の区間
var b=S.b=el('g',{},svg);S.hl=[6,7].map(function(n){return el('rect',{x:S.X(n)-9,y:36,width:18,height:84,rx:5,style:'fill:var(--mk)'},b)});
S.cr=el('g',{},b);S.cb=el('rect',{x:-9.5,y:34,width:19,height:132,rx:5,style:'fill:var(--mk)'},S.cr);tx(S.cr,0,24,'ここで止める','b');
S.ba=el('path',{'class':'la',fill:'none','stroke-width':6},b);S.bd=el('path',{'class':'ld',fill:'none','stroke-width':6},b);
S.tr=el('g',{},b);el('line',{x1:56,x2:346,y1:100,y2:100,style:'stroke:var(--ink)','stroke-width':1.8},S.tr);tx(S.tr,10,105,'真の差','b','start');
[1,7,14].forEach(function(n){tx(b,S.X(n),190,n+'日目','s')});S.ms=tx(b,S.X(7)+16,38,'6、7日目は外した','b','start');S.wd=tx(b,346,28,'','D h','end');
// 場面1の選択肢
S.q=el('g',{},svg);tx(S.q,180,222,'14日間、一度も外さない確率は？','b');S.op=[[70,'95%？','毎日95%だから'],[180,'78%？','その間くらい'],[290,'49%？','0.95を14回掛ける']].map(function(r){var g=el('g',{},S.q);tx(g,r[0],258,r[1],'h');tx(g,r[0],280,r[2],'s');return g});
// 100個の点：1つが1本のテスト
var y=S.y=el('g',{},svg);S.ta=el('path',{'class':'la',fill:'none','stroke-width':9,'stroke-linecap':'round'},y);S.td=el('path',{'class':'ld',fill:'none','stroke-width':9,'stroke-linecap':'round'},y);
S.no=el('path',{'class':'li',fill:'none','stroke-width':3.4,'stroke-linecap':'round'},y);S.P=function(i){return[21+11.8*(i%20),215+12.6*Math.floor(i/20)]};
el('circle',{cx:21,cy:215,r:7.2,style:'stroke:var(--ink)','stroke-width':1.6,fill:'none'},y);
tx(y,304,220,'一度も','');tx(y,304,238,'外していない','');S.ct=tx(y,304,267,'','A h');S.cu=tx(y,304,267,'','D h');tx(y,14,291,'大きい点＝外していないテスト。丸で囲んだ点が上の図','s','start');
// 場面4：365日までの帯
var f=S.f=el('g',{},svg);S.fd=el('path',{'class':'fd ld','fill-opacity':.25,'stroke-width':2},f);S.fb=el('path',{style:'fill:var(--bg)'},f);S.fa=el('path',{'class':'fa la','fill-opacity':.45,'stroke-width':1.5},f);
el('line',{x1:20,x2:346,y1:110,y2:110,style:'stroke:var(--ink)','stroke-width':1.8},f);tx(f,346,170,'横線＝真の差','s','end');S.dn=tx(f,346,34,'','h','end');
tx(f,180,214,'ここまで一度も外さない確率','b');S.ha=tx(f,92,240,'1.96倍のまま','A b');S.hd=tx(f,262,240,'','D b');S.na=tx(f,92,272,'','A h');tx(f,262,272,'95%以上','D h');tx(f,180,293,'帯＝3日目からの毎日の区間（倍率 × 標準誤差）','s');
// 1.96のままで一度も外さない確率（正規の累積和の数値積分）
S.tb=[[14,78],[20,75.2],[30,72],[45,68.8],[60,66.5],[90,63.4],[120,61.3],[180,58.3],[250,56],[365,53.4]];
S.e=el('g',{},svg);tx(S.e,180,232,'いつ止めてもよい代わりに','b');tx(S.e,180,260,'日数 約2.4倍','D h');tx(S.e,180,283,'最終日に1回だけ見る区間と、同じ幅にするなら','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,n,f=function(v){return v.toFixed(1)};
var L=s(t,15.4,18.6),K=18;
op(S.b,s(t,.1,.5)*(1-s(t,4.9,5.3)+s(t,5.4,5.8))*(1-s(t,21,21.4)+s(t,29.4,29.9)));
op(S.q,H.io(t,2.4,2.9,4.9,5.3));S.op.forEach(function(g,k){op(g,s(t,2.6+.4*k,3+.4*k))});
// 何日目まで見たか
var D=t<5.3?14*Math.min(1,t/2.4):t<13.8?1+13*Math.max(0,Math.min(1,(t-6.1)/5.4)):14,m=function(n){return 1.96+(S.C(n)-1.96)*L},d='',e;
for(n=1;n<=14&&n<=D+.001;n++){var x=f(S.X(n)),c=100-K*S.E[n-1],h=K*m(n)/Math.sqrt(n);d+='M'+x+','+f(c-h)+'V'+f(c+h)}d=d||'M-9,-9';
S.ba.setAttribute('d',d);S.bd.setAttribute('d',d);op(S.ba,1-L);op(S.bd,L);
op(S.tr,s(t,5.3,5.8));var hit=[6,7].map(function(n){return t>5.3&&D>=n&&Math.abs(S.Z[0][n-1])>m(n)?1:0});hit.forEach(function(v,k){op(S.hl[k],v*s(D,6+k,6.5+k))});op(S.ms,H.io(t,11.6,12.1,14,14.4));
op(S.wd,H.io(t,14.6,15.1,20.8,21.1));S.wd.textContent='14日目の幅 '+(m(14)/1.96).toFixed(2)+'倍';
// 100本のうち、D日目まで一度も外していないもの
op(S.y,H.io(t,5.4,5.9,20.8,21.1));var a='',b='',N=0,F=Math.floor(D+.001),M=[];for(n=1;n<=F;n++)M.push(m(n));
if(t>5&&t<21.3){S.Z.forEach(function(z,i){var ok=1,p=S.P(i),q='M'+f(p[0])+','+f(p[1])+'h.01';for(var j=0;j<F;j++)if(Math.abs(z[j])>M[j]){ok=0;break}if(ok){N++;a+=q}else b+=q})}
S.ta.setAttribute('d',a||'M-9,-9');S.td.setAttribute('d',a||'M-9,-9');S.no.setAttribute('d',b||'M-9,-9');op(S.ta,1-L);op(S.td,L);S.ct.textContent=S.cu.textContent=N+'本';op(S.ct,L<.5?1:0);op(S.cu,L<.5?0:1);
// 帯：横軸を14日から365日へ縮めていく
op(S.f,H.io(t,21.4,21.9,28.9,29.3));var u=s(t,22.6,26.8),Q=14*Math.pow(365/14,u);
if(t>21&&t<29.6){[[S.fa,function(){return 1.96}],[S.fd,S.C]].forEach(function(o){var A='',B='';for(i=0;i<=110;i++){var n=3+(Q-3)*i/110,k=Math.min(363,Math.floor(n)-1),w=n-1-k,E=S.E[k]*(1-w)+S.E[k+1]*w,x=f(20+320*i/110),h=32*o[1](n)/Math.sqrt(n),c=110-32*E;A+=(i?'L':'M')+x+','+f(Math.max(16,c-h));B='L'+x+','+f(Math.min(196,c+h))+B}o[0].setAttribute('d',A+B+'z');if(o[0]===S.fa)S.fb.setAttribute('d',A+B+'z')});
var T=S.tb,j=0;while(j<T.length-2&&T[j+1][0]<Q)j++;var w=Math.log(Q/T[j][0])/Math.log(T[j+1][0]/T[j][0]);S.na.textContent=Math.round(T[j][1]+(T[j+1][1]-T[j][1])*w)+'%';S.dn.textContent=Math.round(Q)+'日目';S.hd.textContent='広げた区間（'+S.C(Q).toFixed(2)+'倍）'}
// まとめ：止める日を動かす
op(S.cr,s(t,30,30.4));S.cr.setAttribute('transform','translate('+f(S.X(6+6*s(t,30.4,31.4)-4*s(t,31.6,32.4)+2*s(t,32.5,33)))+',0)');op(S.e,s(t,29.6,30.2))}});
/* aria: 約33秒のアニメーション。推定値が+100円のとき、人数を増やすと95%信頼区間が縮む。1群25,117人で0円から離れて有意になるが、区間はまだ30円から170円まである。±30円まで縮めるには粒が1行から5行半まで増え、136,586人、5.4倍が要る。 */
Teaser.start({day:170,bounds:[0,5.4,13.8,21.3,29,33.4],gate:5,
captions:[
'<span class="A">1群25,117人</span>のテストで、差の推定値は<span class="D">＋100円</span>。有意だった。「効果は100円前後」と報告していい？',
'<span class="D">推定値が同じ＋100円</span>なら、人数が多いほど区間は短い。<span class="A">25,117人</span>で有意でも、まだ<b>30〜170円</b>。',
'検出力80%の設計は、見込んだ差が標準誤差2.80個ぶん。区間の片側は1.96個ぶんで、いつも差の<b>7割</b>。',
'「±30円なら投資額を決められる」。そう決めて、<span class="B">幅から人数を逆算</span>すると1群136,586人。<b>5.4倍</b>。',
'<span class="A">「0ではない」</span>と言う人数と、<span class="B">「いくらか」</span>を言う人数は別。<b>先に、必要な幅を決める。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;S.X=function(v){return 180+.95*(v-100)};S.hw=function(n){return 1.959964*4000*Math.sqrt(2/n)};
function iv(p,c,C){var g=el('g',{},p),o={g:g,l:el('line',{'class':'l'+c,'stroke-width':6},g),e:[0,1].map(function(){return el('line',{'class':'l'+c,'stroke-width':4,'stroke-linecap':'round'},g)}),t:[0,1].map(function(){var e=tx(g,0,0,'',C+' b');e.setAttribute('style','paint-order:stroke;stroke:var(--bg);stroke-width:6px');return e})};
 o.set=function(y,h,q){var X=S.X,a=X(100-h),b=X(100+h);o.l.setAttribute('x1',a.toFixed(1));o.l.setAttribute('x2',b.toFixed(1));o.l.setAttribute('y1',y);o.l.setAttribute('y2',y);
  [a,b].forEach(function(x,i){var e=o.e[i];e.setAttribute('x1',x.toFixed(1));e.setAttribute('x2',x.toFixed(1));e.setAttribute('y1',y-9);e.setAttribute('y2',y+9);o.t[i].setAttribute('x',(x+(i?6:-6)).toFixed(1));o.t[i].setAttribute('y',y+5);o.t[i].setAttribute('text-anchor',i?'start':'end');var v=Math.round(100+(i?h:-h));o.t[i].textContent=q?'？':(v<0?'−'+-v:v)+'円'})};return o}
// 場面1・2・4・5の舞台：上に区間、下に人数の粒
var g=S.g=el('g',{},svg);
S.bd=el('rect',{x:S.X(70),y:52,width:S.X(130)-S.X(70),height:84,style:'fill:var(--mk)'},g);S.bt=tx(g,180,40,'±30円なら、投資額を決められる','b');
el('line',{x1:20,x2:340,y1:136,y2:136,'class':'li','stroke-width':1.5},g);
[0,100,200].forEach(function(v){el('line',{x1:S.X(v),x2:S.X(v),y1:132,y2:140,'class':'li','stroke-width':1.5},g);tx(g,S.X(v),155,(v?'＋':'')+v+'円','s')});
S.z=el('line',{x1:S.X(0),x2:S.X(0),y1:52,y2:132,'class':'li','stroke-width':1.8,'stroke-dasharray':'4 4'},g);
S.A=iv(g,'a','A');S.B=iv(g,'b','B');S.pt=el('circle',{cx:180,r:7.5,'class':'fd'},g);S.pb=el('circle',{cx:180,r:6.5,'class':'fd'},g);S.pl=tx(g,180,40,'推定値 ＋100円','D h');
S.s5=[tx(g,180,44,'「0ではない」 25,117人','A b'),tx(g,180,102,'「いくらか」 136,586人','B b')];
S.cl=tx(g,24,190,'1群の人数','b','start');S.cn=[tx(g,336,191,'','A h','end'),tx(g,336,191,'','B h','end')];
S.dt=[];for(i=0;i<6;i++)S.dt.push(el('line',{x1:30,y1:206+13.2*i,y2:206+13.2*i,'class':i?'lb':'la','stroke-width':8.8,'stroke-linecap':'round','stroke-dasharray':'0 12.5'},g));
S.k=tx(g,336,293,'1粒＝1,000人。売上の標準偏差は4,000円','s','end');
S.st=[tx(g,180,244,'区間が0円を含む：有意でない','b'),tx(g,180,244,'区間が0円を含まない：有意','b')];S.s6=tx(g,180,268,'でも、上の端は下の端の約6倍','A b');
S.qt=tx(g,180,248,'95%信頼区間の幅は、どのくらい？','b');
// 場面3：標準誤差の個数
var c=S.c=el('g',{},svg),u=S.u=120/2.8016,x0=70,x1=190;
[[x0,'0円'],[x1,''],[310,'']].forEach(function(r,i){el('line',{x1:r[0],x2:r[0],y1:50,y2:226,'class':i===1?'ld':'li','stroke-width':i===1?2.5:1.5,'stroke-dasharray':'4 4'},c);if(!i)tx(c,r[0],40,r[1],'s')});
S.d=tx(c,190,38,'','D b');S.d2=tx(c,310,40,'','s');
function bl(p,w,c){return el('rect',{height:26,width:(w*u).toFixed(1),'class':c+' '+c.replace('f','l'),'fill-opacity':.2,'stroke-width':1.6},p)}
S.b=[1,1,.8016].map(function(w,i){var r=bl(c,w,'fd');r.setAttribute('x',(x0+i*u).toFixed(1));return r});
S.bl=tx(c,200,86,'標準誤差 2.80個','D b','start');
S.m=[1,.96].map(function(w,i){return[-1,1].map(function(q){return{q:q,x:q<0?x1-(i+w)*u:x1+i*u,r:bl(c,w,'fa')}})});
S.ml=[tx(c,(x1-.98*u),182,'1.96個','A b'),tx(c,(x1+.98*u),182,'1.96個','A b')];
S.iv=el('path',{d:'M'+(x1-1.96*u)+',208h'+(3.92*u)+'m0,-9v18M'+(x1-1.96*u)+',199v18','class':'la',fill:'none','stroke-width':4},c);
S.il=[tx(c,x1-1.96*u,240,'','A b'),tx(c,x1+1.96*u,240,'','A b')];S.r=tx(c,180,276,'','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,f=function(n){return String(Math.round(n)).replace(/(\d)(?=(\d{3})+$)/g,'$1,')};
var N1=25117,N2=136586,on3=t>=13.8&&t<21.3,s5=s(t,29,29.6),s4=t>=21.3?1:0;
op(S.g,s(t,.1,.6)*(1-s(t,13.4,13.8)+s(t,21.3,21.8)));op(S.c,H.io(t,13.8,14.3,20.9,21.3));
// 人数
var n=t<5.4?N1:t<21.3?N1+(8000-N1)*s(t,5.4,6)+(12000-8000)*s(t,6.4,8.3)+(N1-12000)*s(t,9.2,11):N1+(N2-N1)*s(t,23.4,26.6);
if(t>6&&t<=6.4)n=8000;
S.dt.forEach(function(e,i){var k=Math.min(25,Math.round(n/1000)-25*i);op(e,k>0?1:0);e.setAttribute('x2',30.1+12.5*Math.max(0,k-1))});
S.cn[0].textContent=f(n)+'人';S.cn[1].textContent=f(n)+'人'+(n>=N2?'（5.4倍）':'');op(S.cn[0],1-s(t,23.4,23.6));op(S.cn[1],s(t,23.4,23.6));
// 区間
var q=t<5.4,h=q?64+30*Math.sin(2*Math.PI*(t-.8)/2.8)*s(t,.8,1.2)*(1-s(t,4.2,4.8)):S.hw(s4?N1:n);
S.A.set(s4?74-8*s5:84,h,q);op(S.A.g,q?s(t,.6,1)*(1-s(t,5.1,5.4)):s4?1:s(t,5.6,6));S.A.l.setAttribute('stroke-dasharray',q?'7 5':'none');
S.B.set(114+7*s5,S.hw(n));S.pb.setAttribute('cy',(114+7*s5).toFixed(1));op(S.pb,s4*s(t,22.9,23.3));op(S.B.g,s4*s(t,22.9,23.3));op(S.B.t[0],s(t,24,24.4));op(S.B.t[1],s(t,24,24.4));
S.pt.setAttribute('cy',s4?74-8*s5:84);op(S.pl,1-s4);op(S.z,1);
op(S.bd,s4*s(t,22,22.5)*(1-s5));op(S.bt,s4*s(t,22,22.5)*(1-s(t,28.8,29.1)));op(S.s5[0],s(t,29.3,29.8));op(S.s5[1],s(t,30,30.5));
op(S.qt,s(t,2.4,2.9)*(1-s(t,5.1,5.4)));op(S.k,s(t,6,6.4));
var no=S.hw(n)>=100;op(S.st[0],q||s4?0:no?s(t,6.6,7):0);op(S.st[1],q||s4?0:s(t,9.9,10.3));op(S.s6,s4?0:s(t,11.3,11.8));
if(t>9.2&&t<9.9)op(S.st[0],1-s(t,9.2,9.6));
// 場面3
S.b.forEach(function(e,i){var k=s(t,14.4+.4*i,14.9+.4*i);op(e,k);e.setAttribute('y',(68-14*(1-k)).toFixed(1))});op(S.bl,s(t,15.6,16));
S.m.forEach(function(p,i){p.forEach(function(o){var k=s(t,16.3+.35*i,17.1+.35*i),fx=70+i*S.u;op(o.r,s(k,0,.15));o.r.setAttribute('x',(fx+(o.x-fx)*k).toFixed(1));o.r.setAttribute('y',(68+72*k).toFixed(1))})});
S.ml.forEach(function(e){op(e,s(t,17.4,17.8))});op(S.iv,s(t,17.6,18));
var d=100-50*s(t,18.4,18.9)+150*s(t,19.4,19.9);S.d.textContent='見込んだ差 '+Math.round(d)+'円';S.d2.textContent=Math.round(2*d)+'円';
[.3,1.7].forEach(function(k,i){S.il[i].textContent=Math.round(d*(i?1+1.96/2.8016:1-1.96/2.8016))+'円';op(S.il[i],s(t,17.6,18))});
S.r.textContent='ねらいどおりの推定値なら ±'+Math.round(d*1.96/2.8016)+'円 ＝ 差の0.70倍';op(S.r,s(t,17.8,18.2));
}});
/* aria: 約34秒のアニメーション。障害16件から作った4つの95%信頼区間に同じ長さの枠を当てると、幅はほぼ同じで、中心だけが16件から上へ0、1.0、1.3、1.9件ずれている。平均が大きいほどばらつきも大きいので、両端の外れを2.5%ずつにそろえると右の端が遠くなる。ずらさないワルド区間は、真の値がもっと多い側に外れが偏る。 */
Teaser.start({day:171,bounds:[0,5.4,13.6,22,29.8,34.2],gate:5,
captions:[
'今月の障害は<b>16件</b>。月の平均件数の95%信頼区間を4人に頼んだら、答えは4通り。どれを信じる？',
'同じ枠を当ててみる。<b>幅はどれも<span style="white-space:nowrap">約16件</span></b>。違うのは中心で、16件から<b>上へのずれ方</b>が違う。',
'平均が大きいほど、ばらつきも大きい。だから<span class="D">外れを2.5%ずつ</span>にそろえると、右の端が遠くなる。',
'外れを数える。<span class="A">ワルド</span>は8割以上が「真の値はもっと多い」側。<span class="B">尤度比</span>はほぼ均等。<span class="D">正確区間</span>は外れが少ない。',
'作り方の違いは、幅より<b>「どちらに外れやすいか」</b>に出る。必ず95%以上がほしいなら<span class="D">正確区間</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,z=1.959964,X=S.X=function(v){return 30+12.5*(v-5)},r=Math.sqrt(16+z*z/4);
// 尤度比の端は 2{λ−16−16log(λ/16)}=z² を二分法で解く
function lr(a,b){for(var i=0;i<50;i++){var m=(a+b)/2;if(2*(m-16-16*Math.log(m/16))>z*z)a=m;else b=m}return a}
S.V=[[16-4*z,16+4*z],[Math.pow(4-z/2,2),Math.pow(4+z/2,2)],[lr(1,16),lr(60,16)],[16+z*z/2-z*r,16+z*z/2+z*r]];S.E=[9.14538,25.98300]; // 正確区間（χ²の%点の半分）
function ax(p,y,y0){el('line',{x1:20,x2:340,y1:y,y2:y,'class':'li','stroke-width':1.5},p);[8,16,24].forEach(function(v){el('line',{x1:X(v),x2:X(v),y1:y-4,y2:y+4,'class':'li','stroke-width':1.5},p);tx(p,X(v),y+19,v+'件',v===16?'b':'s')});
 el('line',{x1:X(16),x2:X(16),y1:y0,y2:y,'class':'li','stroke-width':2,'stroke-dasharray':'4 4'},p)}
function iv(p,c){var g=el('g',{},p);el('path',{'class':'l'+c,'stroke-width':5,fill:'none'},g);return g.firstChild}
function dr(e,a,b,y){e.setAttribute('d','M'+X(a).toFixed(1)+','+y+'H'+X(b).toFixed(1)+'M'+X(a).toFixed(1)+','+(y-8)+'v16M'+X(b).toFixed(1)+','+(y-8)+'v16')}S.dr=dr;
// 場面1・2：4つの区間
var g=S.g=el('g',{},svg);ax(g,262,14);S.fr=el('rect',{width:12.5*8*z,height:22,rx:4,'class':'li',style:'fill:var(--mk)','stroke-width':1.5},g);
S.r=S.V.map(function(v,i){var y=44+60*i,q=el('g',{},g),o={g:q,y:y,l:iv(q,'i'),c:(v[0]+v[1])/2};dr(o.l,v[0],v[1],y);
 if(i%2===0){o.k=iv(q,i?'b':'a');dr(o.k,v[0],v[1],y)}
 o.t=[tx(q,X(v[0])-8,y+5,v[0].toFixed(1),'b','end'),tx(q,X(v[1])+8,y+5,v[1].toFixed(1),'b','start')];
 o.n=[tx(q,14,y-16,(i+1)+'人目','s','start'),tx(q,14,y-16,['ワルド','分散安定化','尤度比','スコア'][i],['A b','b','B b','b'][i],'start')];
 o.m=el('line',{x1:X(o.c),x2:X(o.c),y1:y-11,y2:y+11,style:'stroke:var(--ink)','stroke-width':3.5},q);
 o.s=tx(q,346,y-16,['中心は16件のまま','中心 ＋1.0件（z²/4）','中心 ＋1.3件（z²/3）','中心 ＋1.9件（z²/2）'][i],'b','end');return o});
// 場面3：ポアソン分布の端
var c=S.c=el('g',{},svg);S.K=function(k){return 30+7.8*k};
S.p=[132,254].map(function(y,j){var o={y:y,b:el('path',{style:'fill:var(--line)'},c),d:el('path',{'class':'fd'},c)};el('line',{x1:20,x2:346,y1:y,y2:y,'class':'li','stroke-width':1.5},c);
 o.a=tx(c,168,y-(j?78:80),'','b','start');o.t=tx(c,168,y-(j?53:54),'','D h','start');o.m=el('path',{'class':'li',style:'fill:var(--sub)'},c);o.w=[tx(c,0,y+15,'ワルド','A b','start'),tx(c,0,y+15,'正確','D b','start')];return o});
el('line',{x1:S.K(16),x2:S.K(16),y1:36,y2:254,'class':'li','stroke-width':2,'stroke-dasharray':'4 4'},c);tx(c,S.K(16),28,'今月 16件','b');
[0,8].forEach(function(k){tx(c,S.K(k),271,k+'件','s')});S.gap=tx(c,180,291,'16件から左の端へ 6.9件、右の端へ 10.0件','b');
// 場面4：外れを数える（1,000回あたり）
var m=S.m=el('g',{},svg);tx(m,176,22,'← もっと少ない','b','end');tx(m,186,22,'真の値はもっと多い →','b','start');
el('line',{x1:181,x2:181,y1:34,y2:270,'class':'li','stroke-width':1.5},m);
S.w=[['ワルド','A','a',11,53,'93.6%'],['尤度比','B','b',23,28,'94.9%'],['正確区間','D','d',20,18,'96.2%']].map(function(w,i){var y=48+78*i,o={y:y,L:[],n:[w[3],w[4]]};
 tx(m,14,y+10,w[0],w[1]+' b','start');tx(m,14,y+30,'当たり','s','start');tx(m,14,y+49,w[5],w[1]+' b','start');
 [0,1].forEach(function(q){for(var j=0;j<5;j++)o.L.push({q:q,j:j,e:el('line',{y1:y+10.5*j,y2:y+10.5*j,x1:q?192:170,'class':'l'+w[2],'stroke-width':8,'stroke-linecap':'round','stroke-dasharray':'0 10.5'},m)})});
 o.t=[tx(m,0,y+26,'',w[1]+' b','end'),tx(m,0,y+26,'',w[1]+' b','start')];return o});
S.mn=tx(m,346,291,'1,000回あたり。真の平均5〜40件でならした値','s','end');
// 場面5
var f=S.f=el('g',{},svg);ax(f,254,24);S.z=[['ワルド：ずらさない','A','a',S.V[0],'外れが片側に偏る'],['尤度比：上へ1.3件','B','b',S.V[2],'外れがほぼ均等'],['正確区間：上へ1.6件','D','d',S.E,'必ず95%以上']].map(function(w,i){var y=64+72*i;
 tx(f,14,y-20,w[0],w[1]+' b','start');tx(f,346,y-20,w[4],w[1]+' b','end');return{y:y,v:w[3],l:iv(f,w[2]),c:el('circle',{cy:y,r:6,'class':'f'+w[2]},f)}});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,T=[6.4,7.8,9.3,10.8],i;
op(S.g,1-s(t,13.2,13.6));op(S.c,H.io(t,13.7,14.2,21.6,22));op(S.m,H.io(t,22.1,22.6,29.4,29.8));op(S.f,s(t,29.9,30.4));
// 場面1・2
var c=16,y=S.r[0].y;for(i=1;i<4;i++){var k=s(t,T[i],T[i]+.8);c+=(S.r[i].c-S.r[i-1].c)*k;y+=60*k}
S.fr.setAttribute('x',(X(c)-S.fr.getAttribute('width')/2).toFixed(1));S.fr.setAttribute('y',(y-11).toFixed(1));op(S.fr,s(t,6,6.5));
S.r.forEach(function(o,i){op(o.g,s(t,.3+.8*i,.8+.8*i));var k=s(t,5.4,5.9);op(o.n[0],1-s(t,5.4,5.65));op(o.n[1],s(t,5.6,5.9));if(o.k)op(o.k,k);var a=T[i]+(i?.7:.4);op(o.m,s(t,a,a+.3));op(o.s,s(t,a,a+.3))});
// 場面3
var k=s(t,17,19.6);S.p.forEach(function(o,j){var l=S.V[0][j]+(S.E[j]-S.V[0][j])*k,p=Math.exp(-l),b='',d='',q=0;
 for(var n=0;n<=40;n++){if(n)p*=l/n;var h=p*520,in_=j?n<=16:n>=16;if(in_)q+=p;if(h>.3){var r='M'+(S.K(n)-3.1).toFixed(1)+','+o.y+'v'+(-h).toFixed(1)+'h6.2v'+h.toFixed(1)+'z';if(in_)d+=r;else b+=r}}
 o.b.setAttribute('d',b||'M0,0');o.d.setAttribute('d',d||'M0,0');o.a.textContent='平均が '+l.toFixed(1)+'件だとしたら';o.t.textContent='16件以'+(j?'下':'上')+'は '+(100*q).toFixed(1)+'%';
 var x=S.K(l).toFixed(1);o.m.setAttribute('d','M'+x+','+(o.y+2)+'l-6,10h12z');o.w.forEach(function(e,i){e.setAttribute('x',(+x+10).toFixed(1));op(e,i?s(t,19.5,19.9):1-s(t,17,17.4))});op(o.d,s(t,15,15.5));op(o.t,s(t,15,15.5))});op(S.gap,s(t,19.8,20.3));
// 場面4
var a=Math.max(0,Math.min(1,(t-22.8)/3.6));S.w.forEach(function(o){var n=o.n.map(function(v){return Math.round(v*a)});
 o.L.forEach(function(e){var m=Math.floor((n[e.q]-e.j+4)/5),x=e.q?192:170;op(e.e,m>0?1:0);e.e.setAttribute('x2',(x+(e.q?1:-1)*(.1+10.5*Math.max(0,m-1))).toFixed(1))});
 o.t.forEach(function(e,q){var m=Math.ceil(n[q]/5);e.setAttribute('x',q?192+10.5*m+2:170-10.5*m-2);e.textContent=n[q]+'回'})});op(S.mn,s(t,22.6,23));
// 場面5
S.z.forEach(function(o,i){var c=(o.v[0]+o.v[1])/2,w=(o.v[1]-o.v[0])/2,k=i?s(t,30.8,32.2):1,m=16+(c-16)*k;S.dr(o.l,m-w,m+w,o.y);o.c.setAttribute('cx',X(m).toFixed(1))});
}});
