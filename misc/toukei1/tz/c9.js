/* aria: 約34秒のアニメーション。CVRは5%を超えないと言い切ったAさんと、1%だけ可能性を残したBさんに、CVR6%のデータを1万人まで見せる。Bさんの山は5%の壁の右へ移り、5%超の確率は1%から99.9%になる。Aさんの山は壁に張り付いて細くなるだけで、確率は0%のまま動かない。 */
Teaser.start({day:200,bounds:[0,5.6,15.4,22.6,29.4,34],gate:5.2,
captions:[
'新しいLPのCVR。5%超は<span class="A">Aさん「絶対ない」</span>、<span class="B">Bさん「1%はある」</span>。同じデータを見たら、近づく？',
'<span class="D">6%のデータ</span>が増えると、<span class="B">Bさん</span>の山は5%の壁を越えて移る。<span class="A">Aさん</span>は0%のまま。',
'<b>事後の形は、事前×尤度</b>。0には何を掛けても0。壁の先に、新しい山は生まれない。',
'しかも<span class="A">Aさんの山</span>は細くなり、自信だけが増す。<b>幅の狭さは、前提が正しいときだけの確信。</b>',
'データは<b>残した可能性</b>の重みを付け替えるだけ。「ありえない」と思う所にも、<b>小さな重みを残す</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx;
// 尤度（最大を1にそろえる）。観測CVRはつねに6%
S.L=function(p,n){return p<=0?(n>0?0:1):Math.exp(n*(.06*Math.log(p/.06)+.94*Math.log((1-p)/.94)))};
// 場面1・2・5：2人の密度
var g=S.g=el('g',{},svg);S.X=function(p){return 22+2700*p};
S.top=tx(g,180,30,'','D h');
S.wl=el('line',{x1:S.X(.05),x2:S.X(.05),y1:62,y2:240,'class':'li','stroke-width':1.6,'stroke-dasharray':'4 4'},g);
S.dl=el('line',{x1:S.X(.06),x2:S.X(.06),y1:62,y2:240,'class':'ld','stroke-width':2,'stroke-dasharray':'2 4'},g);
S.dt=tx(g,S.X(.06)+6,72,'データ 6%','D b','start');
tx(g,310,54,'5%超の確率','b');
S.p=[[138,'a','A','Aさん',.05],[236,'b','B','Bさん',.085]].map(function(r){var q={y:r[0]};
 q.f=el('path',{'class':'f'+r[1]+' l'+r[1],'fill-opacity':.25,'stroke-width':2.2},g);
 el('line',{x1:22,x2:S.X(.085),y1:r[0],y2:r[0],'class':'li','stroke-width':1.2},g);
 el('line',{x1:22,x2:S.X(r[4]),y1:r[0],y2:r[0],'class':'l'+r[1],'stroke-width':4},g);
 tx(g,22,r[0]-74,r[3],r[2]+' b','start');q.n=tx(g,310,r[0]-26,'',r[2]+' h');q.o=tx(g,310,r[0]-50,r[1]==='a'?'0% →':'1% →','s');return q});
[0,2,5,6,8].forEach(function(v){tx(g,S.X(v/100),255,v+'%',v===5?'b':'s')});
S.th=el('g',{},g);tx(S.th,S.X(.06)+6,226,'薄く20%まで','B b','start');
S.q=el('g',{},g);tx(S.q,180,286,'2人の結論は、近づく？ 離れたまま？','b');
S.nt=tx(g,180,284,'山の高さは、それぞれの最大にそろえて描いた','s');
S.end=tx(g,180,286,'事後 ∝ 尤度 × 事前','b');
// 場面3：上から 事前、尤度、積（Aさん、1000人中60件）
var k=S.k=el('g',{},svg),Z=S.Z=function(p){return 96+4800*(p-.03)};S.R=[88,176,264];
tx(k,14,28,'Aさんの場合：1000人中60件','b','start');
[['事前','A'],['尤度','D'],['事後の形','A']].forEach(function(r,i){tx(k,14,S.R[i]-14,r[0],r[1]+' b','start');el('line',{x1:96,x2:342,y1:S.R[i],y2:S.R[i],'class':'li','stroke-width':1.2},k)});
tx(k,34,118,'×','h');tx(k,34,206,'＝','h');
el('path',{d:'M96,88V42H'+Z(.05)+'V88z','class':'fa la','fill-opacity':.25,'stroke-width':2.2},k);
el('path',{d:H.curve(function(x){return 176-56*S.L(.03+(x-96)/4800,1000)},96,342,90),'class':'ld',fill:'none','stroke-width':2.5},k);
el('line',{x1:Z(.05),x2:Z(.05),y1:42,y2:264,'class':'li','stroke-width':1.4,'stroke-dasharray':'4 4'},k);
S.pr=el('path',{'class':'fa la','fill-opacity':.25,'stroke-width':2.2},k);
S.z=tx(k,Z(.065),76,'ここは 0','A b');S.z2=tx(k,Z(.065),250,'何を掛けても 0','A b');
S.sc=el('line',{y1:42,y2:264,'class':'li','stroke-width':1},k);
S.dot=['fa','fd','fa'].map(function(c){return el('circle',{r:5.5,'class':c},k)});
[3,4,5,6,7,8].forEach(function(v){tx(k,Z(v/100),283,v+'%','s')});
// 場面4：Aさんの事後密度（面積はつねに1）
var c=S.c=el('g',{},svg);S.W=function(p){return 34+11800*(p-.04)};
S.cn=tx(c,180,30,'','D b');
el('line',{x1:22,x2:342,y1:252,y2:252,'class':'li','stroke-width':1.2},c);
el('line',{x1:S.W(.05),x2:S.W(.05),y1:58,y2:252,'class':'li','stroke-width':1.6,'stroke-dasharray':'4 4'},c);
S.cf=el('path',{'class':'fa la','fill-opacity':.25,'stroke-width':2.2},c);
el('line',{x1:S.W(.06),x2:S.W(.06),y1:176,y2:252,'class':'ld','stroke-width':3},c);tx(c,S.W(.06),166,'データは 6%','D b');
tx(c,172,70,'Aさんの答え','A b','start');S.cm=tx(c,172,98,'','A h','start');S.cs=tx(c,172,122,'','A b','start');
[4,5,6].forEach(function(v){tx(c,S.W(v/100),271,v+'%',v===5?'b':'s')});tx(c,180,291,'CVR（山の面積はいつも1）','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,V=function(x){return x.toFixed(1)};
op(S.g,s(t,.1,.7)*(1-s(t,15.2,15.6))+s(t,29.5,30));
// 人数：0→1000（止めて読ませる）→1万
var n=t>=29?10000:1000*s(t,6.4,8.6)+9000*s(t,10,13.4);
S.top.textContent=n<1?(t<5.6?'1万人中600件（6%）を見たら？':'まだ見ていない'):Math.round(n)+'人中 '+Math.round(.06*n)+'件';op(S.top,t<5.6?H.io(t,2.6,3.1,5.4,5.6):s(t,5.7,6.1));
if(t<16||t>29){var I=[0,0],N=400,h=.2/N,L=[];for(i=0;i<N;i++){L[i]=S.L((i+.5)*h,n);I[i<100?0:1]+=L[i]}
var a=I[0]*.99/.05,b=I[1]*.01/.15,P=b/(a+b),w=[[1,0],[1,.01/.15/(.99/.05)]],l5=S.L(.05,n),pk=S.L(Math.min(.06,.085),n);
S.p.forEach(function(q,j){var m=j?Math.max(l5,pk*w[1][1]):l5,X=S.X,y=q.y,d='M'+X(0)+','+y;if(n<1)m=1;
 for(i=0;i<=50;i++){var h1=.05*(1-Math.pow(1-i/50,2));d+='L'+V(X(h1))+','+V(y-62*S.L(h1,n)/m)}
 if(j){for(i=0;i<=50;i++)d+='L'+V(X(.05+i*.0007))+','+V(y-62*w[1][1]*S.L(.05+i*.0007,n)/m);d+='V'+y+'z'}else d+='V'+y+'z';
 q.f.setAttribute('d',d);q.n.textContent=j?(P*100).toFixed(n<1?0:1)+'%':'0%';op(q.o,s(t,6.2,6.7))})}
op(S.p[0].n,s(t,1,1.5));op(S.p[1].n,s(t,1.6,2.1));op(S.th,H.io(t,1.6,2.1,8.8,9.4));
op(S.dl,s(t,2.6,3.1));op(S.dt,s(t,2.6,3.1));op(S.q,H.io(t,3.6,4.1,5.5,5.9));op(S.nt,H.io(t,6,6.5,15,15.3));op(S.end,s(t,30.6,31.2));
// 場面3
op(S.k,H.io(t,15.6,16.1,22.3,22.7));var p=.03+.05*s(t,16.8,20.4),x=S.Z(p),R=S.R,y=S.L(p,1000),e=Math.min(p,.05),d='M96,'+R[2];
for(i=0;i<=50;i++){var u=.03+(e-.03)*i/50;d+='L'+V(S.Z(u))+','+V(R[2]-56*S.L(u,1000))}
S.pr.setAttribute('d',d+'V'+R[2]+(p>.05?'H'+V(x):'')+(p>.05?'':'z'));
S.sc.setAttribute('x1',V(x));S.sc.setAttribute('x2',V(x));var on=1-s(t,20.4,20.8);op(S.sc,.6*on);
[p<=.05?R[0]-46:R[0],R[1]-56*y,p<=.05?R[2]-56*y:R[2]].forEach(function(v,i){S.dot[i].setAttribute('cx',V(x));S.dot[i].setAttribute('cy',V(v));op(S.dot[i],on)});
op(S.z,s(t,18.6,19.1));op(S.z2,s(t,20.4,20.9));
// 場面4
op(S.c,H.io(t,22.8,23.3,29,29.4));if(t>22.5&&t<29.5){var m=1000+9000*s(t,24,27),K=400,q=.02/K,A=0,M=0,Q=0,z=[];
for(i=0;i<K;i++){var v=.03+(i+.5)*q,f=S.L(v,m);z[i]=f;A+=f;M+=f*v;Q+=f*v*v}M/=A;Q=Math.sqrt(Q/A-M*M);
var W=S.W,T=function(v){return V(252-7.8*S.L(v,m)/(A*q*100))};d='M'+V(W(.039))+',252';
for(i=0;i<=80;i++){v=.039+.011*i/80;d+='L'+V(W(v))+','+T(v)}S.cf.setAttribute('d',d+'V252z');
S.cn.textContent=Math.round(m)+'人中 '+Math.round(.06*m)+'件';S.cm.textContent='平均 '+(M*100).toFixed(2)+'%';S.cs.textContent='標準偏差 '+(Q*100).toFixed(2)+'ポイント'}}});
/* aria: 約34秒のアニメーション。過去のクリックを4万から400万へ増やしても、200本のLPの散らばりは標準偏差1ポイントで縮まなくなる。新しいLPの偶然のぶれがそれと同じ幅になるのは290クリックで、これが過去の重さ。290と200の重りをてこに載せると4.2%で釣り合う。似たLPだけを集めるほど過去は重くなる。 */
Teaser.start({day:201,bounds:[0,5.8,14,21.4,28.4,34],gate:5.4,
captions:[
'<span class="A">過去200本、計400万クリック</span>は平均3%。<span class="B">新LPは200クリックで6%</span>。過去は何クリックぶんに数える？',
'過去のクリックを増やすと、偶然のぶれはほぼ消える。でも<span class="A">LPどうしの差</span>は残り、<b>1ポイント</b>で止まる。',
'<span class="B">新LPの偶然のぶれ</span>は、クリックが増えると縮む。<span class="A">LPどうしの差</span>と同じ幅になるのが<b>290クリック</b>。',
'だから<span class="A">過去は290クリックぶん</span>。<span class="B">自分の200クリック</span>と釣り合う<span class="D">4.2%</span>が、新LPの見積もり。',
'過去の重さは、データの量ではなく、<span class="A">過去のLPがどれだけ似ているか</span>で決まる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 密度 f の分位点を m 個（分布どおりの間隔）。[lo,hi] を K 等分して数える
function qt(f,lo,hi,m){var K=1500,c=[0],i,j=0,o=[],h=(hi-lo)/K;for(i=0;i<K;i++)c[i+1]=c[i]+f(lo+(i+.5)*h);for(i=0;i<m;i++){var u=(i+.5)/m*c[K];while(c[j+1]<u)j++;o.push(lo+h*(j+(u-c[j])/(c[j+1]-c[j])))}return o}
function be(sd,m){var N=.03*.97/(sd*sd)-1,a=.03*N-1,b=.97*N-1;return qt(function(p){return Math.exp(a*Math.log(p/.03)+b*Math.log((1-p)/.97))},0,.2,m)}
function mix(a,r){for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),h=a[i];a[i]=a[j];a[j]=h}return a}
S.dot=function(xs,ys){return xs.map(function(x,i){return'M'+x.toFixed(1)+','+ys[i].toFixed(1)+'h.01'}).join('')};
var r=H.rng(33);
// 場面1・4：てこ。3%と6%の位置に重りを載せる
var g=S.g=el('g',{},svg),X=S.X=function(v){return 70+73.33*(v-3)};S.Y=186;
S.blk=function(cx,n){var d='';for(var i=0;i<n;i++){var h=Math.min(1,n-i);d+='M'+(cx-40+(i%5)*16+1)+','+(S.Y-3-Math.floor(i/5)*16)+'h14v'+(-14*h).toFixed(1)+'h-14z'}return d};
S.bm=el('line',{x1:24,x2:336,y1:S.Y,y2:S.Y,'class':'li','stroke-width':4,'stroke-linecap':'round'},g);
S.bx=el('rect',{x:31,y:S.Y-97,width:78,height:94,rx:4,'class':'fa la','fill-opacity':.14,'stroke-width':2,'stroke-dasharray':'6 5'},g);S.bq=tx(g,70,S.Y-43,'？','A h');
S.ab=el('path',{'class':'fa'},g);S.bb=el('path',{'class':'fb'},g);
tx(g,14,S.Y-129,'過去 平均3%','A b','start');tx(g,346,S.Y-129,'自分 6%','B b','end');
S.l1=tx(g,14,S.Y-110,'400万クリック','A b','start');S.l4=tx(g,14,S.Y-110,'290クリックぶん','A b','start');S.l2=tx(g,346,S.Y-110,'','B b','end');
S.fu=el('path',{'class':'fd'},g);S.fv=tx(g,0,0,'','D h');
S.q=tx(g,180,262,'過去の重さは？','b');S.q2=tx(g,180,284,'400万クリック？　1本ぶんの2万？　それとも？','');
S.eq=tx(g,180,284,'（8.7＋12）÷（290＋200）＝ 4.2%','b');S.e2=tx(g,180,263,'8.7 ＝ 290クリックの3%','s');
// 場面2：200本のLP。観測CVR＝真のCVR＋偶然のぶれ（正規近似）
var c=S.c=el('g',{},svg);S.U=function(p){return 24+3900*p};
S.p=be(.01,200);S.z=mix(qt(function(z){return Math.exp(-z*z/2)},-4,4,200),r);S.y=[];for(i=0;i<200;i++)S.y.push(74+116*((i*.618034+.3)%1));
S.ct=tx(c,180,34,'','A h');S.c2=tx(c,180,56,'','s');
S.d2=el('path',{'class':'la',fill:'none','stroke-width':6,'stroke-linecap':'round','stroke-opacity':.6},c);
el('line',{x1:20,x2:340,y1:202,y2:202,'class':'li','stroke-width':1.2},c);[0,2,3,4,6,8].forEach(function(v){tx(c,S.U(v/100),219,v+'%',v===3?'b':'s')});
S.br=el('path',{'class':'la',fill:'none','stroke-width':3.5},c);S.bs=tx(c,180,274,'','A h');S.bn=tx(c,180,293,'1つの点＝1本のLPの観測CVR。横棒は平均±標準偏差','s');
// 場面3：偶然の幅と、LPどうしの差の幅
var k=S.k=el('g',{},svg);tx(k,180,28,'新しいLPのクリック数','B b');S.kn=tx(k,180,54,'','B h');
S.nm=function(sd){return H.curve(function(x){var v=(x-160)/34/sd;return 190-112*Math.exp(-v*v/2)},14,306,90)};
S.ka=el('path',{d:S.nm(1)+'V190H14z','class':'fa la','fill-opacity':.22,'stroke-width':2.2},k);S.kb=el('path',{'class':'lb',fill:'none','stroke-width':3},k);
el('line',{x1:14,x2:306,y1:190,y2:190,'class':'li','stroke-width':1.2},k);
S.bk=function(cx,y,w){return'M'+(cx-w).toFixed(1)+','+(y-5)+'v10m0,-5H'+(cx+w).toFixed(1)+'m0,-5v10'};
el('path',{d:S.bk(160,212,34),'class':'la',fill:'none','stroke-width':3.5},k);S.gb=el('path',{'class':'lb',fill:'none','stroke-width':3.5},k);
tx(k,346,217,'LPの差 1.0','A b','end');S.gt=tx(k,346,243,'','B b','end');tx(k,160,262,'横棒の半分の長さ ＝ 標準偏差（ポイント）','s');
S.ke=tx(k,180,290,'過去の重さ ＝ 290クリックぶん','A h');
// 場面5：散らばりの違う3つの過去
var e=S.e=el('g',{},svg);tx(e,14,28,'過去のLPの散らばり','b','start');tx(e,222,28,'重さ（クリック）','b','start');
S.E=function(p){return 14+1850*p};
S.w=[.02,.01,.005].map(function(sd,i){var y=68+76*i,g=el('g',{},e),q={y:y,sd:sd,n:.03*.97/sd/sd-1,p:be(sd,60)};q.g=g;
 q.d=el('path',{'class':'la',fill:'none','stroke-width':6,'stroke-linecap':'round','stroke-opacity':.6},g);
 el('line',{x1:14,x2:198,y1:y+20,y2:y+20,'class':'li','stroke-width':1.2},g);q.s=tx(g,14,y+37,'標準偏差 '+['2','1','0.5'][i]+'ポイント','','start');
 q.b=el('rect',{x:222,y:y+4,height:16,'class':'fa'},g);q.t=tx(g,222,y-6,'','A h','start');return q});
S.yy=[];for(i=0;i<60;i++)S.yy.push(((i*.618034+.3)%1-.5)*42);
S.en=tx(e,180,290,'平均はどれも3%、合計クリック数も同じ400万','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},four=t>=20?1:0,i;
// てこ
op(S.g,four?H.io(t,21.7,22.2,28,28.4):1-s(t,5.6,6));
var a=four?29:0,b=four?20*s(t,23.2,25.8):20,v=four?(8.7+.06*b*10)/(290+b*10)*100:4.5+1.3*Math.sin((t-2.6)*2.244)*s(t,2.6,3.4);
S.ab.setAttribute('d',S.blk(70,a));S.bb.setAttribute('d',S.blk(290,b));op(S.bb,four?1:s(t,1.4,2));
op(S.bx,four?0:s(t,.2,.8));op(S.bq,four?0:s(t,.6,1.1));op(S.l1,four?0:s(t,.2,.8));op(S.l4,four);
S.l2.textContent=Math.round(b*10)+'クリック';op(S.l2,four?1:s(t,1.4,2));
var x=S.X(v);S.fu.setAttribute('d','M'+V(x)+','+(S.Y+3)+'l13,22h-26z');S.fv.setAttribute('x',V(x));S.fv.setAttribute('y',S.Y+48);S.fv.textContent=four?v.toFixed(1)+'%':'？';op(S.fu,four?1:s(t,2.4,2.9));op(S.fv,four?1:s(t,2.4,2.9));
op(S.q,four?0:s(t,3.4,3.9));op(S.q2,four?0:s(t,4,4.5));op(S.eq,four*s(t,26,26.5));op(S.e2,four*s(t,26,26.5));
// 場面2
op(S.c,H.io(t,6,6.5,13.6,14));if(t>5.9&&t<14.1){var n=200*Math.pow(100,s(t,7.2,11.6)),m=0,q=0,o=S.p.map(function(p,i){var w=Math.max(0,p+S.z[i]*Math.sqrt(p*(1-p)/n));m+=w;q+=w*w;return w});m/=200;q=Math.sqrt(q/200-m*m);
S.d2.setAttribute('d',S.dot(o.map(S.U),S.y));S.br.setAttribute('d',S.bk(S.U(m),238,3900*q));S.bs.textContent='標準偏差 '+(q*100).toFixed(1)+'ポイント';
S.ct.textContent='過去 合計'+Math.round(n*200/1e4)+'万クリック';S.c2.textContent='1本あたり '+(n<9950?Math.round(n/50)*50:(n/1e4).toFixed(1).replace('.0','')+'万')+'クリック'}
// 場面3
op(S.k,H.io(t,14.2,14.7,21,21.4));var N=Math.round(40*Math.pow(7.25,s(t,15.4,18.8))),sd=Math.sqrt(290*1e-4/N)*100;
S.kn.textContent=N+'クリック';S.kb.setAttribute('d',S.nm(sd));S.gb.setAttribute('d',S.bk(160,238,34*sd));S.gt.textContent='偶然 '+sd.toFixed(1);op(S.ke,s(t,19.1,19.7));
// 場面5
op(S.e,s(t,28.6,29.1));S.w.forEach(function(w,i){var a=29+1.2*i,k=s(t,a+.3,a+1.3),u=i?S.w[i-1]:w;op(w.g,s(t,a-.2,a+.2));op(w.s,s(t,a+.8,a+1.3));
var pv=w.p.map(function(p,j){return S.E(u.p[j]+(p-u.p[j])*k)});w.d.setAttribute('d',S.dot(pv,S.yy.map(function(z){return w.y-4+z*.95})));
var sd=u.sd+(w.sd-u.sd)*k,Q=.03*.97/sd/sd-1;w.b.setAttribute('width',V(Q*118/1163));w.t.textContent=(i===1&&k===1?'':'約')+(Q>1000?Math.round(Q/10)*10:Math.round(Q))});op(S.en,s(t,32.4,32.9))}});
/* aria: 約34秒のアニメーション。先月0回だった人だけを追うと、クーポンを配らなくても、この例では翌月は平均0.67回来て、40%が戻る。先月0回でもその人たちのペースは0ではなく、平均すると月0.67回だから。先月8回の人は逆に平均6回へ下がる。施策の成果は、0回ではなく0.67回から測る。 */
Teaser.start({day:202,bounds:[0,5.4,14.6,23,29,34],gate:5,
captions:[
'<span class="D">先月0回の人</span>に<span class="B">クーポン</span>を配ると、翌月は平均0.67回、40%が戻った。これは<span class="B">クーポン</span>の効果？',
'<b>何も配らず</b>に<span class="D">先月0回の人</span>を追う。ペースが人ごとに違うこの例では、翌月は<b>平均0.67回</b>、40%が戻る。',
'日がたつほど、<span class="D">まだ0回の人</span>には、ペースの低い人が濃く残る。それでもペースの平均は<b>0にならない</b>。',
'<span class="A">先月多かった人</span>は下がり、<span class="D">0回の人</span>は上がる。何もしなくても、平均すれば<b>全体の2回へ</b>近づく。',
'施策の成果は、0回からではなく、<span class="D">何もしない場合の0.67回</span>から測る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,j;
var man=function(p,x,y,c){var g=el('g',{},p);el('circle',{cx:x,cy:y-15,r:5,'class':'f'+c},g);el('path',{d:'M'+(x-7)+','+(y+7)+'V'+(y-2)+'a7,7 0 0 1 14,0V'+(y+7)+'z','class':'f'+c},g);return g};
// 場面1
var q=S.q=el('g',{},svg);S.p1=[];S.p2=[];
tx(q,20,34,'先月','b','start');tx(q,340,34,'全員 0回','D b','end');
S.r2=el('g',{},q);tx(S.r2,20,156,'翌月','b','start');tx(S.r2,340,156,'平均 0.67回','D h','end');
for(i=0;i<10;i++){S.p1.push(man(q,36+32*i,66,'d'));S.p2.push(man(q,36+32*i,192,'d'))}
S.ca=H.arrow(q,'b');S.cl=tx(q,196,112,'クーポン','B b','start');
S.gs=['全部が効果？','半分くらい？','無関係？'].map(function(s,i){return tx(q,[70,184,288][i],252,s,'b')});
// 場面2：90人を、理論の割合（負の二項分布）どおりに並べる
var c=S.c=el('g',{},svg),X=function(k){return 26+30.5*k},N=[30,20,13,9,6,4,3,2,1,1,1],M=[18,7,3,1,1],to=[];
S.T=122;S.B=238;
[S.T,S.B].forEach(function(b){el('line',{x1:8,x2:350,y1:b+5,y2:b+5,'class':'li','stroke-width':1.5},c);for(k=0;k<11;k++)tx(c,X(k),b+20,k,'s')});
S.all=el('g',{},c);var dot=function(p,k,n,b,cl){return el('circle',{cx:X(k)+8*(n%3-1),cy:b-8*Math.floor(n/3),r:3.4,'class':cl},p)};
N.forEach(function(n,k){if(k)for(j=0;j<n;j++)dot(S.all,k,j,S.T,'fa')});
S.gh=el('g',{},c);for(j=0;j<30;j++)dot(S.gh,0,j,S.T,'fd');
M.forEach(function(n,k){for(j=0;j<n;j++)to.push([X(k)+8*(j%3-1),S.B-8*Math.floor(j/3),k])});
// 落ちる順は、列がかたよらないように混ぜる
var r=H.rng(919),ord=to.map(function(v,i){return[v[2]?r():r(),i]}).sort(function(a,b){return a[0]-b[0]}).map(function(v){return v[1]});
S.f=[];for(j=0;j<30;j++){var z=to[ord[j]],s0=29-j;S.f.push({x0:X(0)+8*(s0%3-1),y0:S.T-8*Math.floor(s0/3),x:z[0],y:z[1],k:z[2],e:el('circle',{r:3.4,'class':'fd'},c)})}
tx(c,350,40,'先月の来訪回数（90人、平均は約2回）','A b','end');S.zl=tx(c,46,60,'0回が30人','D b','start');
S.nl=tx(c,350,178,'翌月（クーポンなし）','b','end');S.mv=tx(c,350,208,'','b','end');
S.av=tx(c,180,288,'','D h');
// 場面3：ペースの分布 0.5e^(-0.5λ) と、まだ0回の人の分 ×e^(-λt)
var g=S.g=el('g',{},svg);S.L=function(v){return 30+52*v};S.D=function(v){return 218-300*v};
S.pr=function(t){return function(x){var v=(x-30)/52;return S.D(.5*Math.exp(-(.5+t)*v))}};
S.fi=el('path',{'class':'fd','fill-opacity':.4},g);
el('path',{d:H.curve(S.pr(0),30,346,60),'class':'la',fill:'none','stroke-width':3},g);
el('line',{x1:24,x2:350,y1:218,y2:218,'class':'li','stroke-width':1.5},g);
[0,1,2,3,4,5,6].forEach(function(v){tx(g,S.L(v),234,v,'s')});tx(g,350,252,'その人のペース（回/月）','s','end');
tx(g,24,52,'高さ＝人の多さ','s','start');S.tr=el('path',{'class':'fd'},g);S.dy=tx(g,350,44,'','b','end');S.lv=tx(g,350,72,'','D b','end');
S.al=tx(g,S.L(2.05),126,'全員','A b','start');
S.tl=el('g',{},g);tx(S.tl,S.L(2.05),158,'来るのに、たまたま0回だった人','D','start');el('path',{d:'M'+S.L(2)+',160L'+S.L(1.45)+',198','class':'ld','stroke-width':1.5,fill:'none'},S.tl);
S.pm=tx(g,180,288,'','D h');
// 場面4：先月の回数 → 翌月の平均 (1+k)/1.5
var w=S.w=el('g',{},svg);S.Y=function(v){return 262-25*v};
tx(w,110,26,'先月','b');tx(w,250,26,'翌月の平均','b');
S.sl=[];for(k=0;k<9;k++){var h=k===0?'d':k===8?'a':'i',o={k:k};o.l=el('line',{x1:110,x2:250,y1:S.Y(k),'class':'l'+h,'stroke-width':h==='i'?1.5:4,'stroke-opacity':h==='i'?.55:1,'stroke-linecap':'round'},w);
el('circle',{cx:110,cy:S.Y(k),r:h==='i'?3:6,'class':h==='i'?'':'f'+h,style:h==='i'?'fill:var(--sub)':''},w);o.c=el('circle',{cx:250,r:h==='i'?3:6,'class':h==='i'?'':'f'+h,style:h==='i'?'fill:var(--sub)':''},w);
if(k===0||k===2||k===8){var cl=h==='d'?'D ':h==='a'?'A ':'';tx(w,96,S.Y(k)+5,k+'回',cl+'b','end');o.t=tx(w,264,0,'',cl+(h==='i'?'b':'h'),'start')}S.sl.push(o)}
// 場面5：ものさしの起点をずらす
var e=S.e=el('g',{},svg);S.U=function(v){return 30+300*v};
tx(e,30,32,'先月0回の人の、翌月の平均','b','start');
tx(e,40,66,'何もしない場合','D b','start');el('rect',{x:30,y:76,width:200,height:26,rx:3,'class':'fd','fill-opacity':.75},e);tx(e,240,96,'0.67回','D b','start');
tx(e,40,136,'クーポンを配った','B b','start');el('rect',{x:30,y:146,width:200,height:26,rx:3,'class':'fb','fill-opacity':.75},e);tx(e,240,166,'0.67回','B b','start');
S.st=el('line',{y1:72,y2:216,'class':'li','stroke-width':2,'stroke-dasharray':'5 4'},e);S.sn=tx(e,0,234,'測る起点','s');
S.ea=H.arrow(e,'b');S.et=tx(e,180,274,'','B h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)};
op(S.q,1-s(t,5.4,5.8));op(S.r2,s(t,2.1,2.6));S.p1.forEach(function(p,i){op(p,.4*s(t,.1+.05*i,.5+.05*i))});
S.p2.forEach(function(p,i){op(p,s(t,2.1,2.6)*(.22+(i%3===1||i===9?.78*s(t,2.7,3.2):0)))});
S.ca.set(180,84,180,84+46*s(t,1.2,2));op(S.ca.g,s(t,1.2,1.4));op(S.cl,s(t,1.3,1.8));
S.gs.forEach(function(e,i){op(e,s(t,3.3+.35*i,3.8+.35*i))});
// 90人から0回の30人を選び、翌月へ落とす
op(S.c,H.io(t,5.8,6.3,14.4,14.8));op(S.all,1-.72*s(t,7,7.6));op(S.zl,s(t,7,7.6));op(S.nl,s(t,7.6,8.1));
var sum=0,n=0,c=0;op(S.gh,.2);S.f.forEach(function(d,j){var a=8.2+.12*j,x=s(t,a+.4,a+.9),y=Math.max(0,Math.min(1,(t-a-.15)/.75));y*=y;
 d.e.setAttribute('cx',V(d.x0+(d.x-d.x0)*x));d.e.setAttribute('cy',V(d.y0+(d.y-d.y0)*y));if(y>=1){c++;sum+=d.k;if(d.k)n++}});
S.av.textContent='翌月の平均 '+(sum/(c||1)).toFixed(2)+'回';op(S.av,s(t,9.15,9.5));
S.mv.textContent=c+'人中'+n+'人が来訪'+(c===30?'（40%）':'');op(S.mv,s(t,9.15,9.5));
// 1か月の観察が進む
op(S.g,H.io(t,14.9,15.4,22.8,23.2));var m=s(t,16.4,20),u=1/(.5+m);
S.fi.setAttribute('d','M30,218L'+H.curve(S.pr(m),30,346,60).slice(1)+'V218z');
S.dy.textContent=m>=.999?'1か月後':Math.round(30*m)+'日目';S.lv.textContent='まだ0回の人 '+Math.round(50*u)+'%';
var p=S.L(u);S.tr.setAttribute('d','M'+V(p)+',220l-9,15h18z');
S.pm.textContent='ペースの平均 月'+u.toFixed(2)+'回';op(S.tl,s(t,20.2,20.8));
// 翌月へ
op(S.w,H.io(t,23.2,23.7,28.8,29.2));m=s(t,24.4,26.6);
S.sl.forEach(function(o){var v=(1+o.k)/1.5,y=S.Y(o.k+(v-o.k)*m),x=V(110+140*m);o.l.setAttribute('x2',x);o.l.setAttribute('y2',V(y));o.c.setAttribute('cx',x);o.c.setAttribute('cy',V(y));if(o.t){o.t.setAttribute('y',V(S.Y(v)+(o.k===2?5:7)));o.t.textContent=v.toFixed(o.k?1:2)+'回';op(o.t,s(t,26.5,26.9))}});
// 起点を 0 から 0.67 へ
op(S.e,s(t,29.2,29.7));m=s(t,30.6,32.4)*2/3;p=S.U(m);S.st.setAttribute('x1',V(p));S.st.setAttribute('x2',V(p));S.sn.setAttribute('x',V(Math.max(p,34)));
S.ea.set(p,200,S.U(2/3),200);op(S.ea.g,Math.min(1,(S.U(2/3)-p)/12));S.et.textContent='起点からの上乗せ '+(2/3-m).toFixed(2)+'回'}});
/* aria: 約34秒のアニメーション。店長の見積もり3,000円とデータの平均3,800円を合わせると、中心は3,400円、標準偏差は200円から141円に縮む。2つの山を重ねても離しても幅は141円のまま。精度を重さとみると、答えは重心で、重さは足し算だから。食い違いは混ぜる前に別に点検する。 */
Teaser.start({day:203,bounds:[0,5.4,14.8,23.6,29.4,34],gate:5,
captions:[
'<span class="A">店長の見積もり</span>と<span class="B">100人のデータ</span>が800円も違う。<span class="D">合わせた見積もり</span>の幅は、広がる？ 縮む？',
'高さを掛けて面積を1に直すと、<span class="D">合わせた山</span>は<b>元より細い</b>。近づけても離しても、<b>幅は141円</b>。',
'<b>精度</b>（分散の逆数）を重さと見ると、<span class="D">答え</span>は<b>重心</b>。離しても合計の重さは同じ。客が増えれば重くなる。',
'だから混ぜる前に点検する。<span class="A">店長の見立て</span>どおりなら、<span class="B">これほどずれる</span>のは0.5%ほど。',
'正規どうしで<b>ばらつきが既知</b>なら、<span class="D">合わせた幅</span>は<b>一致でも食い違いでも同じ</b>。ずれは別に点検する。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,k;
var X=S.X=function(v){return 180+(v-3400)*.16},yen=S.yen=function(v){v=Math.round(v);return(v>=1000?Math.floor(v/1000)+','+('00'+v%1000).slice(-3):v)+'円'};
// 平均 m、標準偏差 s の正規密度。peak は標準偏差200円の山の高さ(px)
S.pdf=function(m,s,b,peak,c){c=c||3400;return function(x){var v=c+(x-180)/.16,z=(v-m)/s;return b-peak*200/s*Math.exp(-z*z/2)}};
var hill=S.hill=function(p,c,w,o){return el('path',{'class':'f'+c+' l'+c,'stroke-width':w||2.5,'fill-opacity':o==null?.18:o},p)};
S.put=function(e,m,s,b,peak){e.setAttribute('d','M8,'+b+'L'+H.curve(S.pdf(m,s,b,peak),8,352,86).slice(1)+'V'+b+'z')};
var ax=function(p,b){el('line',{x1:8,x2:352,y1:b,y2:b,'class':'li','stroke-width':1.5},p)};
// 場面1
var q=S.q=el('g',{},svg);S.a1=el('g',{},q);S.b1=el('g',{},q);S.put(hill(S.a1,'a'),3000,200,150,80);S.put(hill(S.b1,'b'),3800,200,150,80);
tx(S.a1,X(3000)-10,34,'店長 3,000円','A b');tx(S.a1,X(3000)-10,54,'標準偏差 200円','s');tx(S.b1,X(3800)+10,34,'データ 3,800円','B b');tx(S.b1,X(3800)+10,54,'標準誤差 200円','s');ax(q,150);
S.gp=el('g',{},q);S.ar=[H.arrow(S.gp,'i'),H.arrow(S.gp,'i')];S.ar.forEach(function(a){a.g.lastChild.setAttribute('style','fill:var(--sub)')});S.ar[0].set(180,168,X(3000),168);S.ar[1].set(180,168,X(3800),168);tx(S.gp,180,190,'800円の食い違い','b');
S.gs=[['広がる？',46],['同じ？',32],['縮む？',18]].map(function(r,i){var g=el('g',{},q),x=[66,180,294][i];el('line',{x1:x-r[1],x2:x+r[1],y1:236,y2:236,'class':'ld','stroke-width':6,'stroke-linecap':'round'},g);tx(g,x,266,r[0],'D b');return g});
// 場面2
var c=S.c=el('g',{},svg);S.a2=hill(c,'a',2,.1);S.b2=hill(c,'b',2,.1);S.d2=hill(c,'d',3.5,.3);ax(c,196);S.put(S.a2,3000,200,196,86);
tx(c,8,26,'店長 3,000円','A b','start');S.bt=tx(c,352,26,'','B b','end');
S.sc=el('line',{y1:66,y2:196,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
S.ct=tx(c,0,64,'','D h');
S.wb=el('g',{},c);[[-22.6,22.6,212,212],[-22.6,-22.6,205,219],[22.6,22.6,205,219]].forEach(function(p){el('line',{x1:p[0],x2:p[1],y1:p[2],y2:p[3],'class':'ld','stroke-width':3.5,'stroke-linecap':'round'},S.wb)});
S.gt=tx(c,180,250,'','b');S.sd=tx(c,180,284,'標準偏差 141円','D h');
// 場面3：1個＝客100人分の重さ
var g=S.g=el('g',{},svg),box=function(p,x,y,cl){return el('rect',{x:x-12,y:y-24,width:24,height:24,rx:3,'class':'f'+cl,'fill-opacity':.8},p)};
el('line',{x1:20,x2:340,y1:140,y2:140,'class':'li','stroke-width':4,'stroke-linecap':'round'},g);
box(g,X(3000),138,'a');tx(g,X(3000)+12,88,'店長','A b','end');tx(g,X(3000)+12,105,'3,000円','s','end');
S.bx=el('g',{},g);S.bs=[];[0,-1,1].forEach(function(d,i){for(k=0;k<3;k++)S.bs[i+3*k]=box(S.bx,26*d,138-26*k,'b')});
S.bl=tx(S.bx,0,0,'','B b');S.bm=tx(S.bx,0,0,'','s');tx(g,20,30,'■ 1個 ＝ 客100人分の重さ','s','start');
S.tr=el('path',{'class':'fd'},g);S.tc=tx(g,0,186,'','D h');
S.tw=tx(g,180,236,'','b');S.ts=tx(g,180,272,'','D h');
// 場面4：店長の見立てから見た、100人の平均の散らばり N(3000, 283²)
var w=S.w=el('g',{},svg),f=S.pdf(3000,Math.sqrt(80000),190,150,3000);S.f=f;S.Z=function(v){return 180+(v-3000)*.16};
S.tL=el('path',{'class':'fb','fill-opacity':.55},w);S.tR=el('path',{'class':'fb','fill-opacity':.55},w);
el('path',{d:H.curve(f,8,352,86),'class':'la',fill:'none','stroke-width':3},w);ax(w,190);
tx(w,8,30,'100人の平均は、このあたりのはず','A b','start');tx(w,8,50,'標準偏差 √(見積もり200²＋データ200²) ≈ 283円','s','start');
el('line',{x1:180,x2:180,y1:190,y2:196,'class':'li','stroke-width':1.5},w);S.z0=tx(w,180,212,'3,000円','A');
S.ob=el('g',{},w);el('line',{y1:80,y2:190,'class':'lb','stroke-width':3},S.ob);el('circle',{cy:80,r:6,'class':'fb'},S.ob);S.ot=tx(S.ob,0,68,'','B b');
S.pt=tx(w,180,250,'これ以上ずれる確率','b');S.pv=tx(w,180,280,'','h');
// 場面5
var e=S.e=el('g',{},svg);S.bd=el('rect',{x:X(3400)-22.6,y:34,width:45.2,height:212,style:'fill:var(--mk)','fill-opacity':.75},e);
[[3400,3400,126,'一致'],[3000,3800,246,'800円の差']].forEach(function(r,i){
 S.put(hill(e,'a',2,.1),r[0],200,r[2],54);var h=hill(e,'b',2,.1);S.put(h,r[1],200,r[2],54);if(!i)h.setAttribute('stroke-dasharray','6 5');
 S.put(hill(e,'d',3.5,.3),3400,Math.sqrt(20000),r[2],54);ax(e,r[2]);tx(e,8,r[2]-84,r[3],'b','start')});
S.en=tx(e,180,284,'どちらも 標準偏差 141円','D h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,V=function(x){return x.toFixed(1)},yen=S.yen,m,d,c,x;
op(S.q,1-s(t,5.4,5.8));op(S.a1,s(t,.1,.7));op(S.b1,s(t,.9,1.5));op(S.gp,s(t,1.9,2.4));S.gs.forEach(function(g,i){op(g,s(t,2.9+.4*i,3.4+.4*i))});
// 掛け算：左から右へ
op(S.c,H.io(t,5.8,6.3,14.6,15));m=s(t,6.6,8.4);x=8+344*m;
d=3800-800*s(t,9.8,11.4)+800*s(t,12,13.4);c=(3000+d)/2;
if(t<15.2){S.put(S.b2,d,200,196,86);
S.d2.setAttribute('d','M8,196L'+H.curve(S.pdf(c,Math.sqrt(20000),196,86),8,x+.1,86).slice(1)+'V196z')}
S.sc.setAttribute('x1',V(x));S.sc.setAttribute('x2',V(x));op(S.sc,H.io(t,6.3,6.6,8.4,8.7));
S.bt.textContent='データ '+yen(d);S.ct.textContent=yen(c);S.ct.setAttribute('x',V(X(c)));
S.wb.setAttribute('transform','translate('+V(X(c))+',0)');m=s(t,8.5,9);[S.ct,S.wb,S.gt,S.sd].forEach(function(e){op(e,m)});S.gt.textContent='食い違い '+yen(d-3000);
// 重心：まず離れ方だけ変え、次に客を100人から900人へ
op(S.g,H.io(t,15,15.5,23.4,23.8));d=3800-400*s(t,16,17.2)+400*s(t,17.6,18.8);var n=100+800*s(t,19.4,21.8);
S.bs.forEach(function(b,i){var u=Math.max(0,Math.min(1,n/100-i));op(b,u);b.setAttribute('y',V(114-26*Math.floor(i/3)-10*(1-u)))});
S.bx.setAttribute('transform','translate('+V(X(d))+',0)');x=105-52*s(n,200,650);S.bl.setAttribute('y',V(x-17));S.bm.setAttribute('y',V(x));S.bm.textContent='平均 '+yen(d);S.bl.textContent='データ '+Math.round(n)+'人';
var W=n/(n+100);c=3000*(1-W)+d*W;x=X(c);S.tr.setAttribute('d','M'+V(x)+',143l-11,18h22z');S.tc.setAttribute('x',V(x));S.tc.textContent=yen(c);
S.tw.textContent='重さの合計 '+(n+100>=999.5?'1,000':Math.round(n+100))+'人分';S.ts.textContent='標準偏差 '+Math.round(2000/Math.sqrt(n+100))+'円';
// 点検：観測した平均が 3,000円から3,800円へ
op(S.w,H.io(t,23.8,24.3,29.2,29.6));d=800*s(t,25,27.2);x=S.Z(3000+d);S.ob.setAttribute('transform','translate('+V(x)+',0)');S.ot.textContent=yen(3000+d);
if(t>23&&t<30){S.tR.setAttribute('d','M'+V(x)+',190L'+H.curve(S.f,x,352,40).slice(1)+'V190z');S.tL.setAttribute('d','M8,190L'+H.curve(S.f,8,360-x,40).slice(1)+'V190z')}
var z=d/Math.sqrt(80000),a=0,i,h=z/40;for(i=0;i<40;i++){var y=(i+.5)*h;a+=h*Math.exp(-y*y/2)}var p=100*(1-2*a/Math.sqrt(2*Math.PI));
S.pv.textContent=(p<1?p.toFixed(2):p<10?p.toFixed(1):Math.round(p))+'%';
op(S.e,s(t,29.7,30.2));op(S.bd,.75*s(t,30.8,31.6));op(S.en,s(t,30.8,31.6))}});
/* aria: 日商の予想を実績の120万円から100万円へずらしていくと、平均の見積もりの山が左へ動きながら広がり、幅が±6.7万円から±10.1万円になる。ずれの二乗が正方形の面積に足され、その一辺である区間の幅が1.5倍に伸びる。 */
Teaser.start({day:204,bounds:[0,5.6,14.2,22.2,30.4,34.6],gate:5.2,
captions:[
'<span class="A">5日分の実績</span>の平均とばらつきは同じ。違うのは開店前の<span class="D">予想</span>だけ。<span class="B">見積もりの幅</span>は同じ？',
'<span class="D">予想</span>だけを左へずらす。日々のばらつき σ が未知だと、<span class="B">見積もりの幅</span>が<b>広がっていく</b>。',
'<span class="D">予想と実績のずれ</span>の二乗が、ばらつきの証拠として面積に加わる。その一辺が<span class="B">幅</span>。',
'σ が未知なら、いろいろな σ の正規分布を<b>混ぜて</b>予測する。だから<span class="B">裾の重い t 分布</span>になる。',
'σ が未知なら、<span class="D">予想の外れ</span>は<b>ばらつきの証拠</b>。外すほど<span class="B">幅</span>が広がる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 日商 v（万円）→ 画面 x。事後分布は t(9)：b=400+1.25(120−m)²、中心 (m+120)/2、尺度 √(b/45)
var X=S.X=function(v){return 10+7.5*(v-90)};
S.post=function(m){var b=400+1.25*(120-m)*(120-m),c=Math.sqrt(b/45);return{b:b,c:(m+120)/2,s:c,w:2.262*c}};
var day=[107,114.43,120,125.57,133]; // 平均120、標準偏差10.0
function tri(p,c){var g=el('g',{},p);el('path',{d:'M0,0l-7,-13h14z','class':c},g);return g}
S.tri=function(g,x,y){g.setAttribute('transform','translate('+x.toFixed(1)+','+y+')')};
// 場面1
var q=S.q=el('g',{},svg);S.row=[];
[['A店',120,88],['B店',100,196]].forEach(function(r){var g=el('g',{},q),y=r[2];S.row.push(g);
 tx(g,8,y-46,r[0],'b','start');el('line',{x1:10,x2:350,y1:y,y2:y,'class':'li','stroke-width':1.5},g);
 day.forEach(function(v){el('circle',{cx:X(v),cy:y,r:5.5,'class':'fa'},g)});
 S.tri(tri(g,'fd'),X(r[1]),y-9);tx(g,X(r[1]),y-28,'予想 '+r[1]+'万円','D b');tx(g,X(120),y+24,'実績5日 平均120、標準偏差10','A')});
S.qm=el('g',{},q);tx(q,180,242,'予想は、どちらもデータ5日分の重みで扱う','s');tx(S.qm,180,264,'平均日商の見積もりの幅は？','b');tx(S.qm,180,288,'同じ？　A店が狭い？　B店が狭い？','');
// 場面2
var g=S.g=el('g',{},svg),B=S.B=168;
S.ar=el('path',{'class':'fb','fill-opacity':.22},g);S.cv=el('path',{fill:'none','class':'lb','stroke-width':3},g);
el('line',{x1:10,x2:350,y1:B,y2:B,'class':'li','stroke-width':1.2},g);
S.iv=el('line',{y1:B,y2:B,'class':'lb','stroke-width':6,'stroke-linecap':'round'},g);
S.n=tx(g,0,0,'','B h');S.nl=tx(g,346,24,'95%の範囲','s','end');
el('line',{x1:X(97),x2:X(123),y1:213,y2:213,style:'stroke:var(--line)','stroke-width':6,'stroke-linecap':'round'},g);
S.k=el('circle',{cy:213,r:9,'class':'fd'},g);S.kt=tx(g,0,238,'','D b');
el('line',{x1:X(120),x2:X(120),y1:B-8,y2:203,'class':'la','stroke-width':3},g);tx(g,X(120)+8,192,'実績 120万円','A b','start');
S.old=el('g',{},g);S.ol=el('line',{y1:262,y2:262,'class':'li','stroke-width':5,'stroke-linecap':'round'},S.old);tx(S.old,180,286,'σ＝10 と分かっているなら ±6.2 のまま','s');
// 場面3：一辺が区間の幅になる正方形（面積は b に比例）
var c=S.c=el('g',{},svg);
el('line',{x1:10,x2:350,y1:50,y2:50,'class':'li','stroke-width':1.2},c);
S.gap=el('line',{y1:50,y2:50,'class':'ld','stroke-width':4},c);S.t3=tri(c,'fd');el('circle',{cx:X(120),cy:50,r:6,'class':'fa'},c);
tx(c,X(120)+4,30,'実績 120','A b','start');S.p3=tx(c,0,27,'','D b');S.gt=tx(c,0,72,'','D b');
S.sq=el('path',{'class':'fd','fill-opacity':.3},c);S.s0=el('rect',{y:104,style:'fill:var(--line)'},c);
S.s1=el('rect',{y:104,fill:'none','class':'li','stroke-width':1.5},c);
S.i3=el('line',{y1:104,y2:104,'class':'lb','stroke-width':6,'stroke-linecap':'round'},c);S.w3=tx(c,0,0,'','B h','start');
S.l0=tx(c,0,0,'400','b');S.l1=tx(c,0,0,'','D b');
S.tt=tx(c,246,160,'','b','start');S.t2=el('g',{},c);tx(S.t2,248,184,'面積 2.25倍','','start');tx(S.t2,248,208,'一辺 1.5倍','B b','start');
tx(c,180,275,'面積 ＝ ばらつきの証拠（事後分布の b）','s');tx(c,180,293,'400 は、予想が当たっていても入る分','s');
// 場面4：σ²〜IG(2,200) の分位点48個で N(120,1.2σ²) を混ぜる
var e=S.e=el('g',{},svg),Z=function(v){return 176+4.2*(v-120)},E=246,K=48,N=80,U=1900;S.K=K;
var ph=function(x,s){return Math.exp(-x*x/s/s/2)/s/2.5066};
var sf=function(z){var a=0,h=(9-z)/200;for(var k=0;k<200;k++)a+=ph(z+(k+.5)*h,1)*h;return a};
// χ²(4) の上側確率は (1+w/2)e^(−w/2)。σ²=400/w を二分法で解く
var sg=[];for(i=0;i<K;i++){var u=(i+.5)/K,lo=0,hi=60;for(var j=0;j<40;j++){var w=(lo+hi)/2;if((1+w/2)*Math.exp(-w/2)>u)lo=w;else hi=w}sg.push(Math.sqrt(1.2*400/lo))}
var ord=[];for(i=0;i<K;i++)ord.push((i*29+23)%K);
var acc=[],P=0;for(i=0;i<=N;i++)acc.push(0);S.mix=[];
function path(f,a){var d='';for(var k=a||0;k<=N;k++)d+=(d?'L':'M')+Z(80+80*k/N).toFixed(1)+','+(E-U*f(k)).toFixed(1);return d}
S.th=[];ord.forEach(function(o,n){var s=sg[o];P+=sf(20/s);for(var k=0;k<=N;k++)acc[k]+=ph(-40+80*k/N,s);
 var f=function(k){return acc[k]/(n+1)};
 S.mix.push({s:s/Math.sqrt(1.2),d:path(f),a:path(f,60)+'V'+E+'H'+Z(140)+'z',p:P/(n+1),one:path(function(k){return ph(-40+80*k/N,s)})})});
S.tail=el('path',{'class':'fb','fill-opacity':.55},e);
S.one=el('path',{fill:'none','class':'li','stroke-width':1.5},e);
var nd=path(function(k){return ph(-40+80*k/N,10)});
S.nd=el('path',{d:nd,fill:'none','class':'li','stroke-width':2,'stroke-dasharray':'5 4'},e);
S.mx=el('path',{fill:'none','class':'lb','stroke-width':3},e);
el('line',{x1:8,x2:352,y1:E,y2:E,'class':'li','stroke-width':1.2},e);
el('line',{x1:Z(140),x2:Z(140),y1:148,y2:E,'class':'li','stroke-width':1.5,'stroke-dasharray':'3 3'},e);
[100,120,140].forEach(function(v){tx(e,Z(v),263,v+(v==140?'万円':''),'s')});
tx(e,350,24,'明日の日商が','','end');tx(e,350,43,'140万円を超える確率','','end');
S.p1=tx(e,350,70,'N(120, 10²) と決めると 2.3%','s','end');S.sl=tx(e,8,140,'','s','start');S.p2=tx(e,350,100,'','B h','end');S.p3b=tx(e,350,120,'','B','end');
tx(e,180,288,'予想は使わず、5日分（平均120、標準偏差10）だけで予測','s');
// まとめ
var z=S.z=el('g',{},svg);
[[120,92,'A店','予想が当たり','400'],[100,254,'B店','予想が20万円外れ','900']].forEach(function(r){var p=S.post(r[0]),w=p.w*2*6.2,a=S.post(120).w*2*6.2,x=r[1]-w/2,y=86;
 tx(z,r[1],22,r[2],'b');tx(z,r[1],42,r[3],r[0]==100?'D b':'');
 if(w>a+1)el('rect',{x:x,y:y,width:w,height:w,'class':'fd','fill-opacity':.3},z);
 el('rect',{x:x,y:y,width:a,height:a,style:'fill:var(--line)'},z);
 el('rect',{x:x,y:y,width:w,height:w,fill:'none','class':'li','stroke-width':1.5},z);
 el('line',{x1:x,x2:x+w,y1:y,y2:y,'class':'lb','stroke-width':6,'stroke-linecap':'round'},z);
 tx(z,r[1],y-14,'±'+p.w.toFixed(1)+'万円','B h');
 tx(z,x+a/2,y+a/2+5,'400','b');if(w>a+1)tx(z,r[1],y+a+(w-a)/2+5,'ずれの分 500','D b')});
tx(z,180,252,'幅 1.5倍','B h');tx(z,180,280,'σ が既知なら、どちらも同じ幅','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,f=function(v){return v.toFixed(1)};
op(S.q,1-s(t,5.6,6.1));op(S.row[0],s(t,.1,.7));op(S.row[1],s(t,1.3,1.9));op(S.qm,s(t,3,3.6));
// 場面2：予想を120→100へ
op(S.g,io(t,6,6.5,13.8,14.2));
var m=120-20*s(t,7.6,11.8),p=S.post(m),y=function(x){var v=((x-10)/7.5+90-p.c)/p.s;return S.B-880*.388*Math.pow(1+v*v/9,-5)/p.s};
var a=X(p.c-p.w),b=X(p.c+p.w);
S.cv.setAttribute('d',H.curve(y,10,350,90));S.ar.setAttribute('d','M'+f(a)+','+S.B+H.curve(y,a,b,50).replace('M','L')+'V'+S.B+'z');
S.iv.setAttribute('x1',a);S.iv.setAttribute('x2',b);
S.n.textContent='±'+f(p.w)+'万円';S.n.setAttribute('x',X(p.c));S.n.setAttribute('y',y(X(p.c))-12);
S.k.setAttribute('cx',X(m));S.kt.setAttribute('x',X(m));S.kt.textContent='予想 '+m.toFixed(0)+'万円';
S.ol.setAttribute('x1',X(p.c-6.2));S.ol.setAttribute('x2',X(p.c+6.2));op(S.old,s(t,6.6,7.1));
// 場面3
op(S.c,io(t,14.2,14.7,21.8,22.2));
m=120-20*s(t,15.6,19);p=S.post(m);var d=120-m,w=15*p.w,w0=15*S.post(120).w,x=X(p.c)-w/2;
S.gap.setAttribute('x1',X(m));S.gap.setAttribute('x2',X(120));S.tri(S.t3,X(m),49);
S.p3.setAttribute('x',X(m));S.p3.textContent='予想 '+m.toFixed(0);op(S.p3,s(d,9,11));
S.gt.setAttribute('x',X(120-d/2));S.gt.textContent='ずれ '+d.toFixed(0)+'万円';op(S.gt,s(d,9,11));
S.sq.setAttribute('d','M'+x+',104h'+w+'v'+w+'h'+(-w)+'z');
S.s0.setAttribute('x',x);S.s0.setAttribute('width',w0);S.s0.setAttribute('height',w0);
S.s1.setAttribute('x',x);S.s1.setAttribute('width',w);S.s1.setAttribute('height',w);
S.i3.setAttribute('x1',x);S.i3.setAttribute('x2',x+w);
S.w3.setAttribute('x',x+w+12);S.w3.setAttribute('y',111);S.w3.textContent='±'+f(p.w);
S.l0.setAttribute('x',x+w0/2);S.l0.setAttribute('y',104+w0/2+5);
S.l1.setAttribute('x',x+w/2);S.l1.setAttribute('y',104+w0+(w-w0)/2+5);S.l1.textContent='ずれの分 ＋'+(p.b-400).toFixed(0);op(S.l1,s(w-w0,26,34));
S.tt.setAttribute('x',x+w+12);S.tt.textContent='合計 '+p.b.toFixed(0);op(S.tt,s(d,10,13));op(S.t2,s(t,19.2,19.8));
// 場面4
op(S.e,io(t,22.2,22.7,30,30.4));
var n=Math.max(0,Math.min(1,(t-24)/4.2)),k=Math.min(S.K-1,Math.floor(n*n*(S.K-1)+.001)),M=S.mix[k],on=s(t,23.9,24.2);
S.mx.setAttribute('d',M.d);S.tail.setAttribute('d',M.a);S.one.setAttribute('d',M.one);
op(S.mx,on);op(S.tail,on);op(S.one,on*(1-s(t,28,28.4)));op(S.sl,on*(1-s(t,28,28.4)));S.sl.textContent='混ぜている1つ：σ＝'+f(M.s);op(S.p2,on);op(S.p3b,on);S.p2.textContent=(100*M.p).toFixed(1)+'%';S.p3b.textContent=k<S.K-1?(k+1)+'通りの σ を混ぜた時点':'平均と σ の不確かさ込み';
op(S.z,s(t,30.4,30.9))}});
/* aria: 平均2.0の架空の10件が載ったてんびんに、平均3.0のデータを5件載せると、支点は2.33で釣り合う。データが正規でもポアソンでも指数でも、事後平均は同じ速さで2.33へ動き、違うのは幅だけになる。 */
Teaser.start({day:205,bounds:[0,5.6,14.8,22.6,30.4,34.6],gate:5.2,
captions:[
'平均 μ の<span class="B">見込みは2.0（10件分）</span>、<span class="A">データ5件</span>の平均は3.0。データの種類はまだ不明。<span class="D">事後平均</span>は出せる？',
'<span class="B">見込み</span>は<b>架空の10件</b>。<span class="A">データ5件</span>を載せて釣り合う<span class="D">支点</span>が、事後平均。',
'共役事前分布を使うなら、3種類とも<span class="D">事後平均</span>は<b>そろって動く</b>。違うのは<b>幅</b>のほう。',
'CVR も同じ計算。<span class="B">全体平均2%</span>を783人分と数え、<span class="A">この店の実績4%</span>と人数で重みづけする。',
'指数型分布族の共役事前分布なら、<span class="D">寄せる先</span>は<b>件数と平均</b>で決まる。<b>自信の幅</b>は分布しだい。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var X=S.X=function(v){return 100*v-50}; // μ=2.0→150、3.0→250
// 事後密度（n 件分、平均 m）：正規 N(m,1/n)、ポアソン Gamma(nm,n)、指数は μ=1/λ の逆ガンマ IG(n+1,nm)
var lg=function(a){return (a-.5)*Math.log(a)-a+.9189385+1/(12*a)},L=Math.log;
S.pdf=[function(x,n,m){return Math.exp(-n*(x-m)*(x-m)/2)*Math.sqrt(n/6.2832)},
 function(x,n,m){var a=n*m;return Math.exp(a*L(n)+(a-1)*L(x)-n*x-lg(a))},
 function(x,n,m){var a=n+1,b=n*m;return Math.exp(a*L(b)-(a+1)*L(x)-b/x-lg(a))}];
S.sd=[function(n){return Math.sqrt(1/n)},function(n,m){return Math.sqrt(m/n)},function(n,m){return m/Math.sqrt(n-1)}];
var ax=function(p,y,a,b){return el('line',{x1:a||10,x2:b||350,y1:y,y2:y,'class':'li','stroke-width':1.2},p)};
var block=function(p,x,y,c){return el('rect',{x:x-19,y:y-10.5,width:38,height:9.5,rx:1.5,'class':c},p)};
// 場面1
var q=S.q=el('g',{},svg);ax(q,150);
S.q1=el('g',{},q);for(i=0;i<10;i++)block(S.q1,150,150-10.5*i,'fb');tx(S.q1,150,34,'見込み（10件分）','B b');tx(S.q1,150,168,'2.0','B b');
S.q2=el('g',{},q);for(i=0;i<5;i++)block(S.q2,250,150-10.5*i,'fa');tx(S.q2,250,86,'データ5件','A b');tx(S.q2,250,168,'3.0','A b');
S.q3=el('g',{},q);tx(S.q3,180,204,'何のデータかは、まだ言えない','b');
['来訪回数？','待ち時間？','測定値？'].forEach(function(s,k){el('rect',{x:16+112*k,y:218,width:104,height:32,rx:8,style:'fill:var(--line)'},S.q3);tx(S.q3,68+112*k,239,s,'')});
S.q4=tx(q,180,282,'もう計算できる？　種類を聞くまで無理？','b');
// 場面2：てんびん
var g=S.g=el('g',{},svg);S.beam=el('g',{},g);
el('line',{x1:90,x2:310,y1:160,y2:160,'class':'li','stroke-width':5,'stroke-linecap':'round'},S.beam);
for(i=0;i<10;i++)block(S.beam,150,157-10.5*i,'fb');S.dt=[];for(i=0;i<5;i++)S.dt.push(block(S.beam,250,157-10.5*i,'fa'));
tx(g,150,22,'架空の10件','B b');tx(g,150,39,'平均 2.0','B b');S.d2=tx(g,250,22,'','A b');S.d3=tx(g,250,39,'平均 3.0','A b');
S.tri=el('path',{d:'M0,163l-15,27h30z','class':'fd'},g);S.fn=tx(g,0,216,'','D h');tx(g,20,212,'事後平均','D b','start');
S.eq=el('g',{},g);tx(S.eq,180,252,'(10×2.0 ＋ 5×3.0) ÷ 15 ＝ 2.33','b');tx(S.eq,180,280,'データの種類は使っていない（共役事前分布なら）','');
// 場面3：3つの分布が同時に動く
var c=S.c=el('g',{},svg);S.R=[];
[['測定値（正規 σ＝1）',98],['来訪回数（ポアソン）',176],['待ち時間（指数）',254]].forEach(function(r){var o={y:r[1]};
 o.a=el('path',{'class':'fd','fill-opacity':.22},c);o.l=el('path',{fill:'none','class':'ld','stroke-width':2.5},c);ax(c,r[1]);
 o.w=el('line',{y1:r[1],y2:r[1],'class':'ld','stroke-width':6,'stroke-linecap':'round'},c);
 tx(c,352,r[1]-46,r[0],'b','end');o.t=tx(c,352,r[1]-24,'','','end');S.R.push(o)});
S.v=el('line',{y1:28,y2:254,'class':'ld','stroke-width':2,'stroke-dasharray':'5 4'},c);
S.vn=tx(c,0,21,'','D h');S.vl=tx(c,8,20,'事後平均','D b','start');[2,3].forEach(function(v){tx(c,X(v),273,v+'.0','s')});
S.kn=tx(c,180,292,'','s');
// 場面4：CVR。n₀＝0.019575/0.005²＝783
var e=S.e=el('g',{},svg),Z=S.Z=function(p){return 70+110*(p-2)};
ax(e,110,30,330);[[2,'B','全体平均 2%','b'],[4,'A','この店の実績 4%','a']].forEach(function(r){el('line',{x1:Z(r[0]),x2:Z(r[0]),y1:98,y2:122,'class':'l'+r[3],'stroke-width':4},e);tx(e,Z(r[0]),142,r[2],r[1]+' b')});
S.o=el('circle',{cy:110,r:9,'class':'fd'},e);S.on=tx(e,0,84,'','D h');tx(e,180,34,'この店の CVR の事後平均','D b');
S.gh=el('g',{},e);el('circle',{cx:Z(2.779),cy:110,r:6,fill:'none','class':'ld','stroke-width':2},S.gh);
S.b0=el('rect',{x:70,y:170,width:783*.28,height:20,rx:2,'class':'fb','fill-opacity':.75},e);tx(e,64,185,'全体','B b','end');tx(e,298,185,'783人分','B b','start');
S.b1=el('rect',{x:70,y:200,height:20,rx:2,'class':'fa','fill-opacity':.75},e);tx(e,64,215,'この店','A b','end');S.bn=tx(e,0,215,'','A b','start');
S.e5=tx(e,180,246,'500人なら 2.78%','b');S.e6=tx(e,180,246,'783人たまって、ちょうど真ん中','b');
tx(e,180,275,'店ごとの真の CVR は平均2%、標準偏差0.5ポイント','s');tx(e,180,293,'のベータ分布、この店の実績は4%のままとする','s');
// まとめ
var z=S.z=el('g',{},svg),M=7/3,y0=186;
[[0,''],[1,'8 4'],[2,'2.5 4']].forEach(function(r){var f=S.pdf[r[0]],o={d:H.curve(function(x){return y0-100*f((x+50)/100,15,M)},20,350,110),fill:'none','class':'ld','stroke-width':2.8};if(r[1])o['stroke-dasharray']=r[1];el('path',o,z);
 var y=62+24*r[0],l={x1:220,x2:246,y1:y-5,y2:y-5,'class':'ld','stroke-width':2.8};if(r[1])l['stroke-dasharray']=r[1];el('line',l,z);tx(z,252,y,['正規 σ＝1','ポアソン','指数'][r[0]],'','start');tx(z,352,y,S.sd[r[0]](15,M).toFixed(2),'b','end')});
tx(z,352,38,'標準偏差','s','end');ax(z,y0);el('path',{d:'M'+X(M)+','+(y0+3)+'l-13,23h26z','class':'fd'},z);
tx(z,X(M),238,'2.33','D h');tx(z,180,268,'(10×2.0 ＋ 5×3.0) ÷ 15','b');tx(z,180,290,'頂上は違っても平均は共通、幅は2倍以上違う','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,i;
op(S.q,1-s(t,5.6,6.1));op(S.q1,s(t,.1,.6));op(S.q2,s(t,.9,1.4));op(S.q3,s(t,1.9,2.5));op(S.q4,s(t,3.4,4));
// 場面2：1件載るたびに傾き、支点が動いて釣り合う
op(S.g,io(t,6,6.5,14.4,14.8));var k=0,f=0,n=0;
for(i=0;i<5;i++){var a=7+i*1.05,p=Math.max(0,Math.min(1,(t-a)/.35));op(S.dt[i],s(t,a,a+.08));S.dt[i].setAttribute('transform','translate(0,'+(-60*(1-p*p)).toFixed(1)+')');k+=s(t,a+.33,a+.5);f+=s(t,a+.5,a+1);if(p==1)n++}
var m=function(k){return (20+3*k)/(10+k)},x=X(m(f)),th=70*(m(k)-m(f));
S.beam.setAttribute('transform','rotate('+th.toFixed(2)+' '+x.toFixed(1)+' 160)');
S.tri.setAttribute('transform','translate('+x.toFixed(1)+',0)');S.fn.setAttribute('x',x);S.fn.textContent=m(f).toFixed(2);
S.d2.textContent='データ'+n+'件';op(S.d2,s(t,7.2,7.5));op(S.d3,s(t,7.2,7.5));op(S.eq,s(t,12.5,13.1));
// 場面3
op(S.c,io(t,14.8,15.3,22.2,22.6));k=0;for(i=0;i<5;i++)k+=s(t,16.2+.85*i,16.75+.85*i);var N=10+k,u=m(k);
S.R.forEach(function(o,j){var h=S.pdf[j],d=H.curve(function(x){return o.y-38*h((x+50)/100,N,u)},20,350,75),w=S.sd[j](N,u);
 o.l.setAttribute('d',d);o.a.setAttribute('d',d+'V'+o.y+'H20z');o.w.setAttribute('x1',X(u-w));o.w.setAttribute('x2',X(u+w));o.t.textContent='標準偏差 '+w.toFixed(2)});
S.v.setAttribute('x1',X(u));S.v.setAttribute('x2',X(u));S.vn.setAttribute('x',X(u));S.vn.textContent=u.toFixed(2);
S.kn.textContent='見込み10件分 ＋ データ'+k.toFixed(0)+'件　　太い線は ±標準偏差';
// 場面4
op(S.e,io(t,22.6,23.1,30,30.4));n=500*s(t,24,26.2)+283*s(t,27.7,28.8);var c=(783*2+4*n)/(783+n);
S.o.setAttribute('cx',S.Z(c));S.on.setAttribute('x',S.Z(c));S.on.textContent=c.toFixed(2)+'%';
S.b1.setAttribute('width',n*.28);S.bn.setAttribute('x',70+n*.28+9);S.bn.textContent=n.toFixed(0)+'人';
op(S.e5,io(t,26.2,26.6,27.5,27.8));op(S.gh,s(t,27.8,28.3));op(S.e6,s(t,28.7,29.1));
op(S.z,s(t,30.4,30.9))}});
/* aria: 約34秒のアニメーション。CVRの目盛りで平らに積んだ箱が、目盛りを対数オッズに引き伸ばすと面積はそのままで山の形になる。平らにする目盛りで事後平均は1.96%と1.00%に分かれ、ジェフリーズの事前分布はどちらの目盛りで作っても同じ形に重なる。 */
Teaser.start({day:206,bounds:[0,5.5,14,21.5,29.5,34],gate:5.1,
captions:[
'「何も知らない」を、<span class="A">CVRで平ら</span>と<span class="B">対数オッズで平ら</span>の2通りで表した。同じデータなら結論は同じ？',
'<span class="A">CVRで平ら</span>に積んだ10個の箱。目盛りを対数オッズに引き伸ばすと、<b>面積はそのままで山になる</b>。',
'100人中1件という同じデータでも、CVRの事後平均は<span class="A">1.96%</span>と<span class="B">1.00%</span>。<b>平らにする目盛り</b>で約2倍違う。',
'<span class="D">ジェフリーズ</span>は√情報量を重みにする。どちらの目盛りで作り始めても、<b>同じ分布</b>に行き着く。',
'「平ら」は目盛りしだい。成約が少ないうちは、<b>事前分布を<span style="white-space:nowrap">2〜3通り</span>試して</b>結論を比べる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
S.p=function(e){return 1/(1+Math.exp(-e))};S.lo=function(p){return Math.log(p/(1-p))};
// 目盛り：m=0 で CVR、m=1 で対数オッズ、途中は2つの混ぜ合わせ。横の位置と、pが1増えるときの伸び率
S.x=function(e,m){return (1-m)*(30+300*S.p(e))+m*(180+30*e)};
S.dx=function(e,m){var p=S.p(e);return (1-m)*300+m*30/(p*(1-p))};
// √情報量の重みの高さ（面積を保って移す）。両端では画面の外まで伸びる
S.jh=function(e,m){var p=S.p(e);return 3900/(Math.sqrt(p*(1-p))*S.dx(e,m))};
function ax(g,x0,x1,y){return el('path',{d:'M'+x0+','+y+'H'+x1,'class':'li','stroke-width':1.3},g)}
S.P=[.01,.1,.5,.9,.99];
function ticks(g,y){return S.P.map(function(p){var o=el('g',{},g);el('path',{d:'M0,'+y+'v5','class':'li','stroke-width':1.3},o);tx(o,0,y+18,100*p+'%','s');o._e=S.lo(p);return o})}
// 場面1
var q=S.q=el('g',{},svg);tx(q,180,34,'100人に見せて、成約1件','b');
S.q1=[['a','A','CVRで平ら',96,['0%','50%','100%'],[24,96,168]],['b','B','対数オッズで平ら',264,['1%','50%','99%'],[202,264,326]]].map(function(r){var g=el('g',{},q),x=r[3];
 tx(g,x,78,r[2],r[1]+' b');el('rect',{x:x-72,y:92,width:144,height:44,'class':'f'+r[0],'fill-opacity':.22},g);el('path',{d:r[0]=='a'?'M24,136V92H168V136z':'M192,92H336M192,136H336',fill:'none','class':'l'+r[0],'stroke-width':1.8},g);
 r[4].forEach(function(s,k){tx(g,r[5][k]+(r[0]=='a'?[4,0,-6][k]:0),154,s,'s')});return g});
S.q2=el('g',{},q);[96,264].forEach(function(x,k){var a=H.arrow(S.q2,k?'b':'a');a.set(x,170,x,204);tx(S.q2,x,232,'事後平均','');tx(S.q2,x,262,'？%',(k?'B':'A')+' h')});tx(S.q2,180,250,'同じ？','b');
// 場面2：確率10%ずつの箱10個
var g=S.g=el('g',{},svg);S.box=[];for(i=0;i<10;i++)S.box.push(el('path',{'class':'fa la','fill-opacity':i==5||i==9?.6:.2,'stroke-width':1.3},g));
ax(g,18,342,250);S.tk=ticks(g,250);S.n0=tx(g,180,290,'CVRの目盛り','b');S.n1=tx(g,180,290,'対数オッズの目盛り','b');
tx(g,20,30,'箱1つ＝確率10%','A b','start');tx(g,20,52,'面積はどれも同じ','s','start');
S.g1=tx(g,0,0,'細く高く','A b');S.g2=tx(g,0,0,'広く低く','A b');
// 場面3：事前分布 Beta(a,a) の a を 1→0 と動かしたときの事後分布 Beta(1+a,99+a)
var c=S.c=el('g',{},svg);
tx(c,16,24,'CVRで平ら','A b','start');tx(c,344,24,'対数オッズで平ら','B b','end');
el('path',{d:'M50,44H310','class':'li','stroke-width':3,'stroke-linecap':'round','stroke-opacity':.5},c);S.kn=el('circle',{cy:44,r:9,style:'fill:var(--ink)'},c);tx(c,180,68,'事前分布を取りかえていく','s');
S.f=function(a,p){return Math.pow(p,a)*Math.pow(1-p,98+a)};
S.cv=function(a){var n=0,u=0,k,h=.0004;for(k=0;k<500;k++){var v=S.f(a,(k+.5)*h);n+=v;if(k>=50)u+=v}n*=h;var d=[0,1e-6,1e-5,5e-5,2e-4,5e-4].map(function(p){return[30+5000*p,250-1.45*S.f(a,p)/n]});for(k=1;k<=60;k++)d.push([30+5*k,250-1.45*S.f(a,k/1000)/n]);return{d:d,u:u*h/n}};
function path(d,b){return 'M'+d.map(function(v){return v[0].toFixed(1)+','+v[1].toFixed(1)}).join('L')+(b?'V250H'+d[0][0]+'z':'')}S.path=path;
S.big=[el('path',{'class':'fa','fill-opacity':.5},c),el('path',{'class':'fb','fill-opacity':.5},c)];
S.gh=el('path',{d:path(S.cv(1).d),fill:'none','class':'la','stroke-width':2,'stroke-dasharray':'5 4'},c);
S.ln=[el('path',{fill:'none','class':'la','stroke-width':3},c),el('path',{fill:'none','class':'lb','stroke-width':3},c)];
ax(c,24,340,250);for(i=0;i<=6;i++)tx(c,30+50*i,267,i+'%','s');tx(c,180,290,'CVR','b');
S.ml=el('path',{'class':'li','stroke-width':2,'stroke-dasharray':'3 3'},c);
S.mt=tx(c,344,112,'','h','end');S.ut=tx(c,344,140,'','b','end');tx(c,344,160,'（濃い部分）','s','end');
// 場面4：上は平ら、下は√情報量。CVRで作って移した形（青）と、対数オッズで直接作った形（緑の破線）
var j=S.j=el('g',{},svg);
S.pan=[[132,'平ら'],[262,'√情報量（ジェフリーズ）']].map(function(r,k){var y=r[0],o={y:y,k:k},cp=el('clipPath',{id:'tz206k'+k},j);el('rect',{x:18,y:y-(k?77:86),width:324,height:k?77:86},cp);
 var z=el('g',{'clip-path':'url(#tz206k'+k+')'},j);o.a=el('path',{'class':(k?'fd':'fa')+' la','fill-opacity':.25,'stroke-width':3},z);
 o.t=el('path',{fill:'none','class':'lb','stroke-width':3.5,'stroke-dasharray':'8 6'},z);
 o.t.setAttribute('d',k?H.curve(function(x){return y-S.jh((x-180)/30,1)},18,342,80):'M18,'+(y-7200/312)+'H342');
 ax(j,18,342,y);o.tk=ticks(j,y);tx(j,18,k?172:40,r[1],(k?'D':'')+' b','start');o.r=tx(j,342,k?172:40,k?'ぴったり重なる':'重ならない',(k?'D':'')+' b','end');return o});
tx(j,18,16,'実線：CVRで作って移す','A','start');S.j0=tx(j,180,294,'横軸：CVRの目盛り','s');S.j1=tx(j,180,294,'横軸：対数オッズの目盛り','s');
S.jl=tx(j,342,16,'破線：対数オッズで作る','B','end');
// まとめ
var e=S.e=el('g',{},svg);tx(e,180,22,'同じ1つの分布','A b');
el('path',{d:'M22,118V84H158V118z','class':'fa la','fill-opacity':.25,'stroke-width':2.5},e);
el('path',{d:'M202,118'+H.curve(function(x){var p=S.p((x-270)/14);return 118-34*136/14*p*(1-p)},202,338,60).replace('M','L')+'V118z','class':'fa la','fill-opacity':.25,'stroke-width':2.5},e);
ax(e,16,164,118);ax(e,196,344,118);S.ar=['a','a'].map(function(k){return H.arrow(e,k)});S.ar[0].set(180,96,194,96);S.ar[1].set(180,96,166,96);
tx(e,90,138,'CVRの目盛り','');tx(e,270,138,'対数オッズの目盛り','');
S.e2=el('g',{},e);tx(S.e2,180,184,'100人中1件のときの事後平均','b');ax(S.e2,20,340,232);
S.dt=[[1,'b','B','対数オッズで平ら','1.00%'],[1.5/101*100,'d','D','ジェフリーズ','1.49%'],[2/102*100,'a','A','CVRで平ら','1.96%']].map(function(r){var o=el('g',{},S.e2),x=70+230*(r[0]-1);el('circle',{cx:x,cy:232,r:8,'class':'f'+r[1]},o);tx(o,x,218,r[4],r[2]+' h');tx(o,x,262,r[3],r[2]);return o});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,cl=function(x){return Math.max(18,Math.min(342,x))};
op(S.q,1-s(t,5.5,6));op(S.q1[0],s(t,.3,.9));op(S.q1[1],s(t,1.5,2.1));op(S.q2,s(t,3,3.7));
// 目盛りを引き伸ばす
op(S.g,io(t,5.9,6.5,13.6,14));var m=s(t,8,12),K=300*62;
function xe(e,mm){return cl(S.x(e,mm))}
if(t>5.8&&t<14.1){S.box.forEach(function(b,i){var a=i?S.lo(i/10):-9.2,z=i<9?S.lo((i+1)/10):9.2,d='',k,e;for(k=0;k<=14;k++){e=a+(z-a)*k/14;d+='L'+xe(e,m).toFixed(1)+','+(250-K/S.dx(e,m)).toFixed(1)}
b.setAttribute('d','M'+xe(a,m).toFixed(1)+',250'+d+'V250z')});
S.tk.forEach(function(o,i){op(o,i%4?1:s(m,.1,.35));o.setAttribute('transform','translate('+S.x(o._e,m).toFixed(1)+',0)')});
op(S.n0,1-s(m,.1,.45));op(S.n1,s(m,.55,.9));
var e5=S.lo(.55);S.g1.setAttribute('x',S.x(e5,m)+42);S.g1.setAttribute('y',72);op(S.g1,s(t,12,12.6));S.g2.setAttribute('x',300);S.g2.setAttribute('y',212);op(S.g2,s(t,12,12.6))}
// 事後分布
op(S.c,io(t,13.9,14.5,21.1,21.5));if(t>13.8&&t<21.6){var a=1-s(t,16,19.4),r=S.cv(a),mu=(1+a)/(100+2*a),d=S.path(r.d),hi=S.path(r.d.slice(25),1);
S.kn.setAttribute('cx',310-260*a);S.ln.forEach(function(l,k){l.setAttribute('d',d);op(l,k?1-a:a)});S.big.forEach(function(l,k){l.setAttribute('d',hi);op(l,k?1-a:a)});
op(S.gh,s(1-a,.1,.4)*.8);var X=30+5000*mu;S.ml.setAttribute('d','M'+X+',250V104');
S.mt.textContent='事後平均 '+(100*mu).toFixed(2)+'%';S.ut.textContent='2%を超える確率 '+Math.round(100*r.u)+'%'}
// ジェフリーズ
op(S.j,io(t,21.4,22,29.1,29.5));if(t>21.3&&t<29.6){var w=s(t,23.2,26.4);
op(S.j0,1-s(w,.1,.45));op(S.j1,s(w,.55,.9));
S.pan.forEach(function(o){var k,e,d='';for(k=0;k<=90;k++){e=-9+18*k/90;d+='L'+xe(e,w).toFixed(1)+','+(o.y-(o.k?S.jh(e,w):7200/S.dx(e,w))).toFixed(1)}
o.a.setAttribute('d','M'+xe(-9,w).toFixed(1)+','+o.y+d+'V'+o.y+'z');op(o.t,s(t,26.4,27));op(o.r,s(t,27.1,27.6));o.tk.forEach(function(q,i){op(q,i%4?1:s(w,.1,.35));q.setAttribute('transform','translate('+S.x(q._e,w).toFixed(1)+',0)')})});op(S.jl,s(t,26.4,27))}
op(S.e,s(t,29.5,30.1));op(S.e2,s(t,30.4,31));S.dt.forEach(function(o,k){op(o,s(t,30.8+.4*k,31.3+.4*k))})}});
/* aria: 約33秒のアニメーション。同じ事後分布の上で答えを左から右へ動かし、3通りの損の期待値を測ると、いちばん低い所が最頻値2.0%、中央値3.3%、平均3.8%に分かれる。片側の損が9倍の作業時間の例では、確保する時間は90%分位点の約78分になる。 */
Teaser.start({day:207,bounds:[0,5,13.5,21.5,29.5,34],gate:4.6,
captions:[
'3人が<b>同じ事後分布</b>から報告したCVRは、2.0%、3.3%、3.8%とばらばら。計算を間違えたのは誰？',
'答えを左から右へ動かし、<b>損の期待値</b>を測る。損の数え方が違うと、<b>いちばん低い所</b>も違う。',
'<span class="D">外れは全部同じ損</span>なら最も混んだ所、<span class="B">ずれの大きさ</span>なら半々の所、<span class="A">2乗</span>なら長い裾に引かれて平均。',
'不足の損が余りの9倍なら、平均では足りない。<b>1分足す損得が釣り合う90%分位点</b>、約78分を確保する。',
'誰も間違えていない。<b>事後分布と損の数え方</b>がそろって、初めて1つの答えが決まる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
// 事後分布 Beta(2,50)。v は CVR（%）。0〜40% を 0.1 刻みの確率にしておく
var f=S.f=function(v){var p=v/100;return 2550*p*Math.pow(1-p,49)/100},pk=f(2),W=[],V=[];
for(i=0;i<400;i++){V.push((i+.5)*.1);W.push(f(V[i])*.1)}
S.F=function(v){if(v<=0)return 0;var p=v/100;return 1-Math.pow(1-p,51)-51*p*Math.pow(1-p,50)};
function E(L,a){var s=0;for(var i=0;i<400;i++)s+=W[i]*L(V[i]-a);return s}
function ax(g,x0,x1,y){return el('path',{d:'M'+x0+','+y+'H'+x1,'class':'li','stroke-width':1.3},g)}
function post(g,x0,u,b,h,v0,v1){v0=v0||0;return'M'+(x0+u*v0)+','+b+H.curve(function(x){return b-h*f((x-x0)/u)/pk},x0+u*v0,x0+u*v1,90).replace('M','L')+'V'+b+'z'}S.post=post;
function hill(g,x0,u,b,h,v1){el('path',{d:post(g,x0,u,b,h,0,v1),style:'fill:var(--line)','fill-opacity':.6},g);el('path',{d:H.curve(function(x){return b-h*f((x-x0)/u)/pk},x0,x0+u*v1,90),fill:'none','class':'li','stroke-width':2.2},g)}
var C=['d','b','a'],N=['最頻値 2.0%','中央値 3.3%','平均 3.8%'];S.opt=[2,3.268,200/52];
// 場面1とまとめ：同じ山から3つの答え
var q=S.q=el('g',{},svg),X=function(v){return 30+30*v};
hill(q,30,30,158,112,10);ax(q,24,336,158);
[0,6,8,10].forEach(function(v){tx(q,X(v),175,v+'%','s')});
S.t1=tx(q,186,30,'50人中1件のCVRの事後分布','b');S.t5=tx(q,186,30,'同じ事後分布 ＋ 損の数え方','b');
S.rows=S.opt.map(function(v,k){var g=el('g',{},q),y=268-32*k,x=X(v),o={g:g};el('path',{d:'M'+x+','+(158-112*f(v)/pk)+'V'+(y-5)+'h12',fill:'none','class':'l'+C[k],'stroke-width':3},g);
 o.a=tx(g,x+18,y,(k+1)+'人目　'+['2.0%','3.3%','3.8%'][k],C[k].toUpperCase()+' b','start');
 o.b=el('g',{},g);tx(o.b,x+18,y,N[k],C[k].toUpperCase()+' b','start');
 el('path',{d:['M246,0H266V20H274V0H294','M246,0L270,20L294,0',H.curve(function(x){return 20-20*Math.pow((x-270)/24,2)},246,294,24)][k],transform:'translate(20,'+(y-16)+')',fill:'none','class':'l'+C[k],'stroke-width':2.5,'stroke-linejoin':'round'},o.b);return o});
// 場面2：答え a を動かして3通りの期待損失を描く
var g=S.g=el('g',{},svg);S.X2=function(v){return 24+27*v};
hill(g,24,27,92,66,8);ax(g,18,246,92);tx(g,256,60,'事後分布','','start');tx(g,256,110,'縦目盛りは別々','s','start');
var L=[function(d){return Math.abs(d)>.2?1:0},Math.abs,function(d){return d*d}];S.L=L;
S.r2=L.map(function(l,k){var b=[164,227,290][k],a,o={b:b,y:[]},m=9e9,M=0,z;for(i=0;i<=80;i++){a=i*.1;z=k?E(l,a):1-S.F(a+.2)+S.F(a-.2);o.y.push(z);m=Math.min(m,z);M=Math.max(M,z)}
 o.y=o.y.map(function(z){return b-5-40*(z-m)/(M-m)});ax(g,18,246,b);
 tx(g,256,b-30,['外れは同じ損','ずれの大きさ','ずれの2乗'][k],C[k].toUpperCase(),'start');o.v=tx(g,256,b-8,N[k],C[k].toUpperCase()+' b','start');
 o.p=el('path',{fill:'none','class':'l'+C[k],'stroke-width':3},g);o.up=el('path',{d:'M'+S.X2(S.opt[k])+','+(b-5)+'V'+(92-66*f(S.opt[k])/pk),'class':'l'+C[k],'stroke-width':1.8,'stroke-dasharray':'3 3'},g);
 o.c=el('circle',{r:5,'class':'f'+C[k]},g);return o});
S.cu=el('path',{'class':'li','stroke-width':2},g);S.ca=el('g',{},g);tx(S.ca,0,17,'答え','b');
// 場面3：損の形。|ずれ|^k の k を1→2 と変えたときの最適な答えを先に求めておく
var c=S.c=el('g',{},svg);S.ak=[];for(k=0;k<=10;k++){var e=1+k/10,lo=3,hi=4.2,D=function(d){return Math.sign(d)*Math.pow(Math.abs(d),e-1)};if(!k){S.ak.push(S.opt[1]);continue}for(i=0;i<14;i++){var md=(lo+hi)/2;E(D,md)>0?lo=md:hi=md}S.ak.push(lo)}
hill(c,30,30,262,96,10);ax(c,24,336,262);
[0,2,4,6,8,10].forEach(function(v){tx(c,X(v),280,v+'%','s')});
S.hf=el('path',{'class':'fb','fill-opacity':.35},c);S.wn=el('path',{'class':'fd','fill-opacity':.7},c);
ax(c,24,336,146);S.ls=['d','b','a'].map(function(z){return el('path',{fill:'none','class':'l'+z,'stroke-width':3.5,'stroke-linejoin':'round'},c)});
S.dn=el('path',{'class':'li','stroke-width':2,'stroke-dasharray':'4 4'},c);
S.lt=N.map(function(n,k){var o=el('g',{},c),z=C[k].toUpperCase();tx(o,344,20,['損：外れは全部同じ','損：ずれの大きさ','損：ずれの2乗'][k],z+' b','end');tx(o,344,196,n,z+' h','end');tx(o,344,218,['いちばん混んだ所','左右の確率が半々','遠い外れが引っぱる'][k],'','end');return o});
tx(S.lt[0],344,40,'±0.2ポイント以内なら損なし','s','end');S.pl=H.arrow(c,'a');
// 場面4：作業時間の予測分布（過去10件で300分、事前は 1/λ）
var d=S.d=el('g',{},svg);S.G=function(y){return Math.pow(300/(300+y),10)};S.h4=function(y){return 142-88*Math.pow(300/(300+y),11)};S.X4=function(y){return 26+2*y};
S.sf=[el('path',{style:'fill:var(--line)','fill-opacity':.9},d),el('path',{style:'fill:var(--mk)'},d)];
el('path',{d:H.curve(function(x){return S.h4((x-26)/2)},26,346,80),fill:'none','class':'li','stroke-width':2.5},d);ax(d,20,350,142);
[0,40,80,120].forEach(function(v){tx(d,S.X4(v),159,v+'分','s')});tx(d,16,18,'次の依頼の作業時間（過去10件で計300分、指数分布）','s','start');
S.am=el('path',{style:'stroke:var(--ink)','stroke-width':3},d);S.at=tx(d,0,46,'','h','start');S.as=tx(d,346,72,'','','end');
tx(d,20,186,'1分足すと減る損 ＝ 9 × 足りない確率','','start');tx(d,20,232,'1分足すと増える損 ＝ 1 × 余る確率','','start');
S.bs=[el('rect',{x:20,y:194,height:16,style:'fill:var(--mk);stroke:var(--sub)','stroke-width':1},d),el('rect',{x:20,y:240,height:16,style:'fill:var(--line);stroke:var(--sub)','stroke-width':1},d)];
S.bn=[tx(d,0,208,'','b','start'),tx(d,0,254,'','b','start')];S.ex=tx(d,180,286,'','h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=function(v){return 30+30*v},end=s(t,29.5,30.1);
op(S.q,1-s(t,5,5.5)+end);S.rows.forEach(function(o,k){op(o.g,t<20?s(t,1+.7*k,1.5+.7*k):s(t,30.1+.6*k,30.6+.6*k));op(o.a,t<20?1:0);op(o.b,t<20?0:1)});
op(S.t1,t<20?1:0);op(S.t5,t<20?0:1);
// 答えを動かす
op(S.g,io(t,5.4,6,13.1,13.5));if(t>5.3&&t<13.6){var a=8*s(t,6.6,11),n=a/.1,j=Math.floor(n),x=S.X2(a),z=s(t,11.2,11.7);
S.cu.setAttribute('d','M'+x.toFixed(1)+',24V290');S.ca.setAttribute('transform','translate('+Math.max(20,x).toFixed(1)+',0)');op(S.cu,1-z);op(S.ca,1-z);
S.r2.forEach(function(o,k){var d='',i,y=o.y[j]+(j<80?(o.y[j+1]-o.y[j])*(n-j):0);for(i=0;i<=j;i++)d+=(i?'L':'M')+S.X2(i*.1).toFixed(1)+','+o.y[i].toFixed(1);d+='L'+x.toFixed(1)+','+y.toFixed(1);o.p.setAttribute('d',d);
o.c.setAttribute('cx',z>0?S.X2(S.opt[k]):x);o.c.setAttribute('cy',z>0?o.b-5:y);op(o.up,z);op(o.v,z)})}
// 損の形
op(S.c,io(t,13.4,14,21.1,21.5));if(t>13.3&&t<21.6){var m=s(t,15.8,16.7),k=s(t,18.3,19.8),q=k*10,i=Math.min(9,Math.floor(q)),v=S.opt[0]+(S.opt[1]-S.opt[0])*m;if(m>=1)v=S.ak[i]+(S.ak[i+1]-S.ak[i])*(q-i);
var c=X(v),e=1+k,sh=function(x){return 142-60*Math.pow(Math.abs(x-c)/100,e)},xe=Math.min(336,c+100*Math.pow(1.6,1/e));
S.ls[0].setAttribute('d','M30,82H'+(c-6)+'V142H'+(c+6)+'V82H336');var u=H.curve(sh,30,c,40)+H.curve(sh,c,xe,60).replace('M','L');S.ls[1].setAttribute('d',u);S.ls[2].setAttribute('d',u);
op(S.ls[0],1-s(m,.2,.7));op(S.ls[1],s(m,.4,.9)*(1-k));op(S.ls[2],k);
S.dn.setAttribute('d','M'+c+',146V262');S.wn.setAttribute('d',S.post(0,30,30,262,96,1.8,2.2));op(S.wn,1-s(m,0,.4));
S.hf.setAttribute('d',S.post(0,30,30,262,96,0,S.opt[1]));op(S.hf,s(m,.7,1)*(1-s(k,0,.4)));
op(S.lt[0],1-s(m,.1,.4));op(S.lt[1],s(m,.6,1)*(1-s(k,.1,.4)));op(S.lt[2],s(k,.6,1));S.pl.set(c+6,242,c+6+44,242);op(S.pl.g,s(k,.3,.7))}
// 確保する時間
op(S.d,io(t,21.4,22,29.1,29.5));if(t>21.3&&t<29.6){var A=300/9+(300*(Math.pow(10,.1)-1)-300/9)*s(t,23.8,27),G=S.G(A),Q=S.X4(A),h=S.h4,cv=function(a,b){return 'M'+a+',142'+H.curve(function(x){return h((x-26)/2)},a,b,50).replace('M','L')+'V142z'};
S.sf[0].setAttribute('d',cv(26,Q));S.sf[1].setAttribute('d',cv(Q,346));S.am.setAttribute('d','M'+Q+',30V142');
S.at.setAttribute('x',Q+8);S.at.textContent=A<33.5?'平均の33分を確保':'確保 '+Math.round(A)+'分';S.as.textContent='足りない確率 '+Math.round(100*G)+'%';
[9*G,1-G].forEach(function(b,i){S.bs[i].setAttribute('width',(88*b).toFixed(1));S.bn[i].setAttribute('x',28+88*b);S.bn[i].textContent=b.toFixed(2)});
S.ex.textContent='損の期待値 129'+(A>34?' → '+Math.round(10*100/3*Math.pow(300/(300+A),9)+A-100/3):'')}}});
/* aria: 約34秒のアニメーション。50人中0件の事後分布は0%で一番高い。両端を2.5%ずつ切ると、残る区間は0.05%から6.98%で、頂上の0%が外れる。水平な線を上から下げて密度の高い順に95%を集めると、0%から5.70%の短い区間になる。信頼区間は真の値が止まって区間が動き、信用区間は区間が止まって真の値の候補が動く。 */
Teaser.start({day:208,bounds:[0,5.4,14,22,30,34],gate:5,
captions:[
'50人に試して<b>成約0件</b>。事後分布の<span class="A">両端を2.5%ずつ</span>切って95%の区間を作る。一番高い0%は入る？',
'<span class="A">左端の2.5%</span>は、一番密度の高い場所だった。残った95%の区間に、<b>0%は入らない</b>。',
'今度は線を下げて、<span class="D">密度の高い順</span>に95%集める。<b>0%を含み</b>、区間も短い。',
'信頼区間は、データを取り直すたびに<b>区間</b>が動く。<span class="D">信用区間</span>は区間が止まり、<span class="B">真の値の候補</span>が動く。',
'<span class="D">密度の高い順</span>に95%集めたのが<b>HPD区間</b>。事前分布を置いたから「95%の確率で入る」と言える。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 事後分布 Beta(1,51)：密度 51(1−p)^50、分布関数 1−(1−p)^51。横は 1% が 33.3px、頂上 51 が 160px
var X=S.X=function(p){return 40+100*p/3},f=S.f=function(p){return 160*Math.pow(1-p/100,50)},Q=S.Q=function(q){return 100*(1-Math.pow(1-q,1/51))};
S.area=function(a,b){return 'M'+X(a).toFixed(1)+',230'+H.curve(function(x){return 230-f((x-40)*.03)},X(a),X(b),40).replace('M','L')+'V230z'};
var g=S.g=el('g',{},svg);
S.fl=el('path',{style:'fill:var(--line)','fill-opacity':.6,d:S.area(0,9)},g);
S.A=el('path',{'class':'fa','fill-opacity':.28},g);S.c1=el('path',{style:'fill:var(--mk)'},g);S.c2=el('path',{style:'fill:var(--mk)'},g);
S.D=el('path',{'class':'fd','fill-opacity':.35},g);
el('path',{d:H.curve(function(x){return 230-f((x-40)*.03)},40,340,90),fill:'none',style:'stroke:var(--ink)','stroke-width':2.5},g);
el('path',{d:'M40,230H350',fill:'none','class':'li','stroke-width':1.3},g);
[0,2,4,6,8].forEach(function(v){tx(g,X(v),246,v+'%','s')});tx(g,354,246,'CVR','s','end');
S.pk=el('circle',{cx:40,cy:70,r:6,style:'fill:var(--ink)'},g);
// 場面1：50人の丸と問い
var q=S.q=el('g',{},svg);for(i=0;i<50;i++)el('circle',{cx:204+15*(i%10),cy:42+15*Math.floor(i/10),r:5,fill:'none','class':'li','stroke-width':1.5},q);
tx(q,271,26,'50人中 成約0件','b');tx(q,271,126,'事前分布は一様','s');
S.q2=el('g',{},svg);tx(S.q2,54,62,'頂上は 0%','b','start');
S.kn=[el('path',{'class':'la',fill:'none','stroke-width':3},g),el('path',{'class':'la',fill:'none','stroke-width':3},g)];
S.q3=el('g',{},svg);tx(S.q3,180,274,'0% は、残した95%に「入る」？「入らない」？','b');
// 場面2：左端 0〜0.2% の拡大。横 0.01% が 7px、縦 51 が 86px
var z=S.z=el('g',{},svg);S.Z=function(p){return 206+700*p};
S.zp=function(a,b){return 'M'+S.Z(a).toFixed(1)+',148'+H.curve(function(x){return 148-f((x-206)/700)*86/160},S.Z(a),S.Z(b),12).replace('M','L')+'V148z'};
el('rect',{x:206,y:44,width:140,height:104,rx:3,style:'fill:var(--bg)'},z);
S.za=el('path',{'class':'fa','fill-opacity':.28},z);S.zc=el('path',{style:'fill:var(--mk)'},z);
el('path',{d:H.curve(function(x){return 148-f((x-206)/700)*86/160},206,346,12),fill:'none',style:'stroke:var(--ink)','stroke-width':2.5},z);
el('rect',{x:206,y:44,width:140,height:104,rx:3,fill:'none','class':'li','stroke-width':1.5},z);
el('path',{d:'M47,226L206,148M47,216L206,44',fill:'none','class':'li','stroke-width':1,'stroke-dasharray':'3 4','stroke-opacity':.39},z);
S.zk=el('line',{y1:50,y2:148,'class':'la','stroke-width':3},z);
el('circle',{cx:206,cy:62,r:6,style:'fill:var(--ink)'},z);tx(z,276,36,'左端 0〜0.2% の拡大','s');
S.z5=el('g',{},z);tx(S.z5,248,140,'0.05%','A b','start');tx(S.z5,248,108,'← 切った2.5%','','start');
S.r=tx(svg,352,184,'','A b','end');S.r2=tx(svg,352,205,'頂上の 0% は外れた','b','end');
// 区間の棒
S.b1=el('g',{},svg);el('path',{d:'M'+X(Q(.025))+',264H'+X(Q(.975)),'class':'la','stroke-width':6},S.b1);S.b1t=tx(S.b1,352,269,'幅 6.93pt','A b','end');
S.b2=el('g',{},svg);S.b2l=el('path',{'class':'ld','stroke-width':6},S.b2);S.b2t=tx(S.b2,352,290,'幅 5.70pt','D b','end');
// 場面3：下がる線
S.w=el('g',{},svg);S.lv=el('line',{x1:34,x2:350,'class':'ld','stroke-width':2.5},S.w);
S.p1=tx(svg,350,42,'','D h','end');S.p2=tx(svg,350,86,'[0%, 5.70%]','D h','end');S.p3=tx(svg,350,110,'0%を含み、18%短い','b','end');
S.p4=tx(svg,350,60,'線より高い所だけを集める','s','end');S.p5=tx(svg,350,42,'高い順に 95%','D h','end');
// 場面4：差の推定 0.5、標準誤差 0.4/1.96（ポイント）。1ポイントが 130px、中心 x=132
var v=S.v=el('g',{},svg),se=.4/1.96,U=S.U=function(d){return 132+130*(d-.5)};
var r=H.rng(5),z40=[];for(i=0;i<40;i++)z40.push([r(),nq((i+.5)/40)]);z40.sort(function(a,b){return a[0]-b[0]});
function nq(p){var a=-5,b=5,m,k;for(k=0;k<40;k++){m=(a+b)/2;if(cdf(m)<p)a=m;else b=m}return m}
function cdf(x){var s=x,t=x,k;for(k=1;k<80;k++){t*=x*x/(2*k+1);s+=t}return .5+s*Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)}
tx(v,8,20,'信頼区間：真の値は止まり、区間が動く','b','start');
S.ci=z40.map(function(o,i){var c=.5+o[1]*se,m=Math.abs(o[1])>1.96;return el('line',{x1:U(c-.4),x2:U(c+.4),y1:36+2.6*i,y2:36+2.6*i,'class':m?'':'li',style:m?'stroke:var(--ink)':'','stroke-width':m?3.6:1.4},v)});
S.miss=z40.map(function(o){return Math.abs(o[1])>1.96?1:0});
el('line',{x1:132,x2:132,y1:30,y2:142,'class':'lb','stroke-width':3.5},v);
S.n1=tx(v,302,84,'','h');S.n1s=tx(v,302,104,'真の値を含む','s');tx(v,302,126,'太い線は外れ','s');
var w=S.v2=el('g',{},svg);
tx(w,8,172,'信用区間：区間は止まり、真の値の候補が動く','b','start');
el('rect',{x:U(.1),y:184,width:104,height:92,'class':'fd','fill-opacity':.2},w);el('path',{d:'M'+U(.1)+',184V276M'+U(.9)+',184V276',fill:'none','class':'ld','stroke-width':3.5},w);
el('path',{d:'M34,276H230','class':'li',fill:'none','stroke-width':1.3},w);tx(w,U(.1),292,'0.1','s');tx(w,U(.9),292,'0.9','s');tx(w,132,292,'差（pt）','s');
var pile={},W=.4*se*130;S.dt=z40.map(function(o){var b=Math.round(o[1]/.4),n=pile[b]=(pile[b]||0)+1;return{x:132+W*b,y:276-4.9-9.8*(n-1),i:Math.abs(o[1])<1.96?1:0,e:el('circle',{r:4.5,'class':'fb'},w)}});
S.n2=tx(w,302,222,'','D h');tx(w,302,242,'区間の中','s');tx(w,302,268,'平らな事前分布','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Q=S.Q,f=S.f;
var last=t>29.8;
op(S.g,s(t,.2,.8)*(1-s(t,21.6,22)+s(t,30,30.5)));
op(S.q,io(t,.2,.8,5.4,5.9));op(S.q2,io(t,1.6,2.1,5.4,5.9));op(S.q3,io(t,3.2,3.8,5.4,5.9));
// 両端から切る
var q=.025*s(t,7,10.4),cut=s(t,5.6,6.1)*(1-s(t,14,14.5)),lo=Q(q),hi=Math.min(9,q>0?Q(1-q):9);
S.A.setAttribute('d',S.area(lo,hi));op(S.A,cut);S.c1.setAttribute('d',S.area(0,lo));S.c2.setAttribute('d',S.area(hi,9));op(S.c1,cut);op(S.c2,cut);
S.kn[0].setAttribute('d','M'+X(lo)+',231V'+(224-f(lo)));S.kn[1].setAttribute('d','M'+X(hi)+',231V'+(214-f(hi)));var hint=t<5.4?s(t,2.6,3.1):cut;op(S.kn[0],hint);op(S.kn[1],hint);
op(S.fl,1-cut);op(S.pk,s(t,1.4,1.9)*(last?0:1));
op(S.z,io(t,5.9,6.5,14,14.4));S.za.setAttribute('d',S.zp(lo,.2));S.zc.setAttribute('d',S.zp(0,lo));S.zk.setAttribute('x1',S.Z(lo));S.zk.setAttribute('x2',S.Z(lo));
op(S.z5,s(t,10.3,10.8));
S.r.textContent=t<10.6?'両端から '+(100*q).toFixed(1)+'% ずつ切る':'残り [0.05%, 6.98%]';op(S.r,io(t,6.3,6.8,14,14.4)*(t<10.6?1-s(t,10.4,10.6):s(t,10.6,11)));
op(S.r2,io(t,11.6,12.1,14,14.4));op(S.b1,s(t,10.8,11.3)*(1-s(t,21.6,22)+s(t,30,30.5)));
// 線を下げて、高い所から集める。u は線の高さ L での右端
var k=last?s(t,30.2,31.8):s(t,15.2,19),L=160-(160-f(Q(.95)))*k,u=100*(1-Math.pow(L/160,1/50)),P=1-Math.pow(1-u/100,51);
var on=io(t,14.4,14.9,21.6,22)+s(t,30,30.5);S.D.setAttribute('d',S.area(0,Math.max(u,.001)));op(S.D,on);
op(S.w,on);S.lv.setAttribute('y1',230-L);S.lv.setAttribute('y2',230-L);
S.p1.textContent='集めた確率 '+Math.round(100*P)+'%';op(S.p1,last?0:on*s(t,15,15.5));op(S.p4,last?0:on*(1-s(t,18.6,19)));
op(S.p2,last?s(t,31.6,32.1):on*s(t,19,19.5));op(S.p3,last?s(t,31.8,32.3):on*s(t,19.6,20.1));op(S.p5,s(t,30.2,30.7));
S.b2l.setAttribute('d','M40,285H'+X(u).toFixed(1));op(S.b2,on);S.b1t.textContent=last?'2.5%ずつ':'幅 6.93pt';S.b2t.textContent=last?'HPD':'幅 5.70pt';op(S.b2t,last?s(t,31.6,32):s(t,19,19.4));
// 何が動くか
op(S.v,io(t,22,22.6,29.5,29.9));op(S.v2,io(t,25.2,25.7,29.5,29.9));
var n=Math.round(40*Math.max(0,Math.min(1,(t-22.7)/2.2))),c=0,m=0;S.ci.forEach(function(e,i){op(e,i<n?1:0);if(i<n&&!S.miss[i])c++});
S.n1.textContent=c+' / '+n+'本';op(S.n1,s(t,22.7,23));
var d=0,h=0;S.dt.forEach(function(p,i){var a=25.7+i*.055,v=Math.max(0,Math.min(1,(t-a)/.5));p.e.setAttribute('cx',p.x.toFixed(1));p.e.setAttribute('cy',(p.y-(p.y-186)*(1-v*v)).toFixed(1));op(p.e,Math.min(1,v*5));if(v>=1){d++;h+=p.i}});
S.n2.textContent=h+' / '+d+'個'}});
/* aria: 約34秒のアニメーション。差のないテスト100本で、新が勝つ確率を毎朝見て95%を超えた日に止めると、誤った勝ちが5本から19本に増える。平らな事前分布では、勝つ確率95%は片側p値5%と同じ条件だから。事前分布の幅を過去の効果に合わせると、勝ちと宣言したテストのうち本当に勝っている割合は83%から96%になる。 */
Teaser.start({day:209,bounds:[0,5.4,14.4,21.6,29.4,34],gate:5,
captions:[
'差のない新旧LPで、毎朝「<span class="A">新が勝つ確率</span>」を見る。95%を超えた日に終了。<span class="D">誤った勝ち</span>は5%以下？',
'<b>平らな事前分布</b>で、差のない100本を毎朝見る。<span class="D">誤った勝ち</span>は約5本から、14日で<b>約19本</b>にたまる。',
'<b>平らな事前分布</b>だと、<span class="A">勝つ確率95%</span>は<span class="D">片側p値5%</span>と同じ条件。だから毎朝の検定と同じことが起きる。',
'<span class="A">事前分布</span>を過去の効果に合わせると、勝ち宣言のうち<span class="B">本当に勝ち</span>は83%から96%へ。表示どおりになる。',
'事前分布が現実に合えば、途中で止めても<span class="B">的中率</span>は守られる。<span class="D">誤報率</span>は<b>分母が違う</b>。別に確かめる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
// 差のないテスト100本の14日間。毎日のデータ量は同じ。平らな事前分布なので、勝つ確率＝Φ(z)
S.Phi=function(x){if(x<-6)return 0;if(x>6)return 1;var s=x,u=x,j;for(j=1;j<70;j++){u*=x*x/(2*j+1);s+=u}return .5+s*Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)};
var r=H.rng(1269);S.T=[];for(i=0;i<100;i++){var c=0,a=[.5],h=0;for(k=1;k<=14;k++){c+=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());if(!h){var p=S.Phi(c/Math.sqrt(k));a.push(p);if(p>=.95)h=k}}S.T.push({a:a,h:h||99})}
// 場面1：1本のテスト
var q=S.q=el('g',{},svg);S.X=function(d){return 46+21*d};S.Y=function(p){return 226-180*p};
el('path',{d:'M46,40V226H350',fill:'none','class':'li','stroke-width':1.3},q);
tx(q,14,34,'新が勝つ確率','A','start');tx(q,40,51,'100%','s','end');tx(q,40,231,'0%','s','end');tx(q,40,141,'50%','s','end');
[1,7].forEach(function(d){tx(q,S.X(d),243,d+'日目','s')});tx(q,354,243,'14日目','s','end');
el('path',{d:'M46,'+S.Y(.95)+'H350','class':'ld','stroke-width':2.5,'stroke-dasharray':'7 5'},q);tx(q,350,34,'95%を超えたら「勝ち」で終了','D b','end');
S.pt=el('path',{fill:'none','class':'la','stroke-width':3,'stroke-linejoin':'round'},q);S.pd=el('circle',{r:6.5,'class':'fa'},q);
S.q1=el('g',{},q);tx(S.q1,S.X(11.7),150,'？','h');
S.q2=el('g',{},q);tx(S.q2,180,280,'誤った勝ちは 5%以下？ 5%より多い？','b');
// 場面2：100本の目盛り
var g=S.g=el('g',{},svg),d='';for(i=0;i<100;i++)d+='M'+(10+23*(i%10))+','+(34+25*Math.floor(i/10))+'h19v21h-19z';
el('path',{d:d,style:'fill:var(--line)','fill-opacity':.45},g);S.ga=el('path',{'class':'fa','fill-opacity':.55},g);S.gd=el('path',{'class':'fd'},g);
tx(g,10,23,'差のないテスト100本（高さ＝','s','start');tx(g,186,23,'勝つ確率','A','start');tx(g,242,23,'）','s','start');
S.dy=tx(g,300,72,'','b');S.n=tx(g,300,136,'','D h');tx(g,300,112,'誤った勝ち','D b');tx(g,300,186,'1回だけ','s');tx(g,300,204,'見るなら 5本','s');
// 場面3：2つの山。横は標準誤差1つ分が 45px
var w=S.w=el('g',{},svg);S.U=function(z){return 150+45*z};
tx(w,8,20,'差がないときの、データの差の分布','b','start');tx(w,8,150,'平らな事前分布の、差の事後分布','b','start');
S.t1=el('path',{'class':'fd','fill-opacity':.6},w);S.t2=el('path',{'class':'fd','fill-opacity':.6},w);S.t3=el('path',{'class':'fa','fill-opacity':.25},w);
S.h1=el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':2.5,d:H.curve(function(x){var z=(x-150)/45;return 122-68*Math.exp(-z*z/2)},14,346,90)},w);
S.h2=el('path',{fill:'none','class':'la','stroke-width':2.5},w);
el('path',{d:'M8,122H352M8,246H352',fill:'none','class':'li','stroke-width':1.3},w);
el('line',{x1:150,x2:150,y1:166,y2:250,'class':'li','stroke-width':1.5},w);
S.dl=el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':1.6,'stroke-dasharray':'5 5'},w);
tx(w,150,262,'差 0','s');S.dt=tx(w,0,262,'出た差','s','start');
S.p1=tx(w,352,92,'','D b','end');S.p2=tx(w,8,214,'','D b','start');S.p3=tx(w,180,289,'','A h');
// 場面4：事前分布の幅と、宣言したテストの中身。横は 1ポイントが 130px
var v=S.v=el('g',{},svg);S.vt=[tx(v,180,20,'事前分布：広く平ら','A b'),tx(v,180,20,'事前分布：過去の効果の幅に合わせる','A b')];
for(i=-6;i<=6;i++){var ht=70*Math.exp(-Math.pow(.1*i/.2,2)/2);el('rect',{x:180+13*i-6,y:112-ht,width:12,height:ht,style:'fill:var(--line)'},v)}
S.pr=el('path',{fill:'none','class':'la','stroke-width':3},v);el('path',{d:'M14,112H346',fill:'none','class':'li','stroke-width':1.3},v);
tx(v,14,60,'過去の効果','s','start');tx(v,14,77,'標準偏差 0.2pt','s','start');tx(v,346,60,'CVR 2%','s','end');tx(v,346,77,'1日各群1,000人','s','end');
[[-.5,'−0.5'],[0,'差 0'],[.5,'0.5pt']].forEach(function(o){tx(v,180+130*o[0],128,o[1],'s')});
tx(v,180,154,'「勝ち」と宣言したテスト100本あたり','b');
S.vb=el('path',{'class':'fb'},v);S.vd=el('path',{'class':'fd'},v);S.vn=tx(v,180,268,'','B h');S.vs=tx(v,180,290,'','A b');
// 場面5：分母の違う2つの割合
var e=S.e=el('g',{},svg);tx(e,87,26,'的中率','B h');tx(e,87,48,'勝ちと宣言した100本','');tx(e,271,26,'誤報率','D h');tx(e,271,48,'差がない100本','');
S.eb=el('path',{'class':'fb'},e);S.ed=el('path',{'class':'fd'},e);S.el=el('path',{style:'fill:var(--line)'},e);S.ex=el('path',{'class':'fd'},e);
S.e1=tx(e,87,238,'','B h');S.e2=tx(e,271,238,'','D h');
S.et=[tx(e,180,276,'平らな事前分布','A b'),tx(e,180,276,'過去の効果に合わせた事前分布','A b')];
// 事前分布の標準偏差（pt）ごとの、的中率・画面の表示・誤報率（%）。1日各群1,000人、CVR 2%、14日、各30万回のシミュレーション
S.tab=[[3,83.3,97,19.3],[1.5,84.5,96.9,17.8],[1,85.7,96.9,16.3],[.7,87.4,96.8,14.2],[.5,89.5,96.6,11.6],[.4,91,96.6,9.6],[.3,93.1,96.4,6.8],[.25,94.5,96.3,5],[.2,96.2,96.2,3]];
S.at=function(m){var u=m*(S.tab.length-1),j=Math.min(S.tab.length-2,Math.floor(u)),f=u-j;return S.tab[j].map(function(x,i){return x+(S.tab[j+1][i]-x)*f})};
// 縦横に並べた四角 a〜b 番目
S.cells=function(a,b,x,y,n,p,z){var d='';for(var i=a;i<b;i++)d+='M'+(x+p*(i%n))+','+(y+p*Math.floor(i/n))+'h'+z+'v'+z+'h-'+z+'z';return d||'M0,0'};
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,k;
// 場面1
op(S.q,io(t,.1,.6,5.4,5.9));if(t<6){var a=S.T[9].a,u=1+8*Math.max(0,Math.min(1,(t-1)/2.6)),d='';for(k=1;k<=u;k++)d+=(k>1?'L':'M')+S.X(k)+','+S.Y(a[k]).toFixed(1);k=Math.floor(u);var f=u-k,yy=a[k]+(f>0?(a[k+1]-a[k])*f:0);
d+='L'+S.X(u).toFixed(1)+','+S.Y(yy).toFixed(1);S.pt.setAttribute('d',d);S.pd.setAttribute('cx',S.X(u));S.pd.setAttribute('cy',S.Y(yy))}
op(S.pt,s(t,.8,1));op(S.pd,s(t,.8,1));op(S.q1,s(t,3.6,4));op(S.q2,s(t,3.8,4.3));
// 場面2
var g2=io(t,5.8,6.4,14,14.4);op(S.g,g2);
if(g2>0){var D=Math.max(0,Math.min(14,(t-6.6)/.44)),A='',B='',n=0;S.T.forEach(function(o,i){var e=Math.min(D,o.h),k=Math.floor(e),v=o.a[k]+(e>k?(o.a[k+1]-o.a[k])*(e-k):0),h=21*v,win=D>=o.h;if(win){n++;h=21}
var r='M'+(10+23*(i%10))+','+(55+25*Math.floor(i/10))+'v-'+h.toFixed(1)+'h19v'+h.toFixed(1)+'z';if(win)B+=r;else A+=r});
S.ga.setAttribute('d',A);S.gd.setAttribute('d',B||'M0,0');S.dy.textContent=Math.floor(D)+'日目';S.n.textContent=n+'本'}
// 場面3：出た差を右へ動かすと、2つの裾の面積がそろって減る
var g3=io(t,14.4,15,21.2,21.6);op(S.w,g3);
if(g3>0){var z=.5+1.1449*s(t,15.8,19.2),x=S.U(z),p=1-S.Phi(z),hl=function(m,b){return function(x){var q=(x-150)/45-m;return b-68*Math.exp(-q*q/2)}};
S.t1.setAttribute('d','M'+x.toFixed(1)+',122'+H.curve(hl(0,122),x,346,40).replace('M','L')+'V122z');
S.t2.setAttribute('d','M14,246'+H.curve(hl(z,246),14,150,40).replace('M','L')+'V246z');
S.t3.setAttribute('d','M150,246'+H.curve(hl(z,246),150,346,50).replace('M','L')+'V246z');
S.h2.setAttribute('d',H.curve(hl(z,246),14,346,90));S.dl.setAttribute('d','M'+x+',38V122M'+x+',160V246');S.dt.setAttribute('x',x-6);
var P=(100*p).toFixed(0)+'%';S.p1.textContent='片側p値 '+P;S.p2.textContent='新が負け '+P;S.p3.textContent='新が勝つ確率 '+(100*(1-p)).toFixed(0)+'%'}
// 場面4：事前分布の幅を 3pt から 0.2pt へ
var g4=io(t,21.6,22.2,29,29.4);op(S.v,g4);
if(g4>0){var m=s(t,24,27),r=S.at(m),N=Math.round(r[1]),ta=r[0];
S.pr.setAttribute('d',H.curve(function(x){var q=(x-180)/130/ta;return 112-70*.2/ta*Math.exp(-q*q/2)},14,346,90));
S.vb.setAttribute('d',S.cells(0,N,11,162,20,17,14));S.vd.setAttribute('d',S.cells(N,100,11,162,20,17,14));
S.vn.textContent='本当に勝ち '+N+'本';S.vs.textContent='画面の「勝つ確率」は平均 '+Math.round(r[2])+'%';op(S.vt[0],1-s(t,23.8,24.2));op(S.vt[1],s(t,24.2,24.6))}
// 場面5
var g5=s(t,29.5,30);op(S.e,g5);
if(g5>0){var m2=s(t,31,32.4),r2=S.at(m2),a2=Math.round(r2[1]),b2=Math.round(r2[3]);
S.eb.setAttribute('d',S.cells(0,a2,13,62,10,15,13));S.ed.setAttribute('d',S.cells(a2,100,13,62,10,15,13));S.ex.setAttribute('d',S.cells(0,b2,197,62,10,15,13));S.el.setAttribute('d',S.cells(b2,100,197,62,10,15,13));
S.e1.textContent=a2+'%';S.e2.textContent=b2+'%';op(S.et[0],1-s(t,30.8,31.1));op(S.et[1],s(t,31.1,31.5))}}});
/* aria: 約34秒のアニメーション。2つの仮説が100枚ずつの札を、起こりそうなz値の所に置く。各群100万人では、効果が0という予想は狭く、0でないという予想は広く薄く散り、z=1.96の所は6枚対4枚。だからp値が5%でも、効果は0の確率が約60%になる。人数を増やすほど、この確率は上がる。 */
Teaser.start({day:210,bounds:[0,5.4,14.4,22.6,29.4,34],gate:5,
captions:[
'テスト前は半々だった。各群100万人で両側<span class="D">p値がちょうど0.05</span>。いま「<span class="A">効果は0</span>」の確率は？',
'2つの仮説が100枚の札を、出そうな z の所に置く。<span class="D">1.96</span> の所は<span class="A">6枚</span>対<span class="B">4枚</span>。「<span class="A">効果は0</span>」が優勢。',
'<span class="D">p値5%</span>のまま3万人から増やすと、<span class="B">「0でない」の予想</span>は広く薄くなり、「<span class="A">効果は0</span>」の確率が上がる。',
'100万人規模のリフト+1.9%は、p=0.04でも効果の証拠としては弱い。<span class="B">想定した効果</span>よりずっと小さい。',
'p値は<span class="A">0の側</span>だけを見る。<b>ベイズ因子</b>は、<span class="A">0</span>と<span class="B">0でない</span>がデータをどれだけうまく予測したかの比。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
// 差 D〜N(δ,v/n)、v=2×0.02×0.98、効果の標準偏差 0.2ポイント。r=nτ²/v
S.r=function(n){return n*4e-6/.0392};
S.ph=function(z,s){return Math.exp(-z*z/2/s/s)/s/Math.sqrt(2*Math.PI)};
S.P0=function(z,n){var a=S.ph(z,1),b=S.ph(z,Math.sqrt(1+S.r(n)));return a/(a+b)};
var Y=S.Y=138,Z=S.Z=function(z){return 180+6.3*z},K=S.K=280;
function bar(g,y){var o={y:y};o.a=el('rect',{x:16,y:y,height:26,'class':'fa','fill-opacity':.55},g);o.b=el('rect',{y:y,height:26,'class':'fb','fill-opacity':.35},g);
 o.ta=tx(g,16,y+48,'','A h','start');o.tb=tx(g,344,y+48,'','B b','end');
 o.set=function(p){var w=328*p;o.a.setAttribute('width',w.toFixed(1));o.b.setAttribute('x',(16+w).toFixed(1));o.b.setAttribute('width',(328-w).toFixed(1));o.ta.textContent='効果は0：'+Math.round(100*p)+'%';o.tb.textContent='0でない：'+(100-Math.round(100*p))+'%'};return o}
function axis(g){el('path',{d:'M8,'+Y+'H352','class':'li','stroke-width':1.3},g);[-20,-10,0,10,20].forEach(function(z){el('path',{d:'M'+Z(z)+',202v5','class':'li','stroke-width':1},g);tx(g,Z(z),221,String(z).replace('-','−'),'s')});el('path',{d:'M8,202H352','class':'li','stroke-width':1},g);tx(g,346,221,'z 値','s','end')}
// 場面1
var q=S.q=el('g',{},svg);tx(q,16,30,'テスト前','b','start');S.b0=bar(q,40);S.b0.set(.5);S.b0.ta.setAttribute('class','A b');
S.qd=el('g',{},q);tx(S.qd,180,130,'両側 p値 ＝ 0.05','D h');tx(S.qd,180,151,'各群100万人の結果','');
S.qa=el('g',{},q);tx(S.qa,16,186,'結果を見た後','b','start');el('rect',{x:16,y:196,width:328,height:26,style:'fill:var(--line)'},S.qa);
S.gs=[5,30,60].map(function(v){var g=el('g',{},q),x=16+3.28*v;el('path',{d:'M'+x+',192V228','class':'la','stroke-width':3,'stroke-dasharray':'5 4'},g);tx(g,x,246,v+'%？','A b');return g});
S.qn=tx(q,180,282,'0でないときの効果は標準偏差0.2ポイント、CVRは2%','s');
// 場面2：札。0側は N(0,1)、0でない側は N(0,1+r) を幅1の列に分け、100枚に丸める
var c=S.c=el('g',{},svg);S.cx=el('g',{},c);axis(S.cx);
S.hl=el('rect',{x:Z(1.5),y:Y-24,width:6.3,height:42,style:'fill:var(--mk)'},c);
function cdf(x){var h=x/400,s=0,j;for(j=0;j<400;j++)s+=S.ph((j+.5)*h,1)*h;return s}
S.chip=[1,Math.sqrt(1+S.r(1e6))].map(function(sd,h){var c0=Math.round(200*cdf(.5/sd)),L=[],n=0,a,j;for(j=0;j<c0;j++)L.push([0,j]);
 for(k=1;L.length<100&&k<40;k++){a=Math.round(100*(cdf((k+.5)/sd)-cdf(.5/sd)));for(j=0;j<a-n;j++){L.push([k,j]);L.push([-k,j])}n=a}
 L.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});return L.map(function(e,i){var o={i:i,k:e[0],hit:e[0]===2?e[1]:-1};
 o.x0=(h?222:58)+8.2*(i%10);o.y0=50+8.2*(i/10|0);o.x1=Z(e[0])-2.7;o.y1=h?Y+1.2+2.8*e[1]:Y-3.4-2.8*e[1];return o})});
S.n2=S.chip.map(function(L){return L.filter(function(e){return e.hit>=0}).length});
S.cp=[el('path',{'class':'fa'},c),el('path',{'class':'fb'},c)];S.cb=[el('path',{'class':'fa','fill-opacity':.7},c),el('path',{'class':'fb','fill-opacity':.7},c)];
S.l0=el('g',{},c);tx(S.l0,98,30,'効果は0','A b');tx(S.l0,262,30,'0でない','B b');tx(S.l0,180,176,'札は100枚ずつ。1枚が確率1%','b');
S.l1=el('g',{},c);tx(S.l1,16,90,'「効果は0」の予想','A b','start');tx(S.l1,16,182,'「0でない」の予想','B b','start');tx(S.l1,14,20,'各群 100万人','b','start');
S.ar=H.arrow(c,'d');S.at=el('g',{},c);tx(S.at,206,46,'結果 z ＝ 1.96','D b','start');tx(S.at,206,66,'（p値 5%）','D','start');
S.cr=el('g',{},c);tx(S.cr,16,284,'6枚 対 4枚','b','start');tx(S.cr,344,284,'効果は0：約60%','A h','end');
// 場面3：人数を増やす
var g=S.g=el('g',{},svg);axis(g);
S.h0=el('path',{'class':'fa','fill-opacity':.35},g);S.h1=el('path',{'class':'fb','fill-opacity':.35},g);
S.h0.setAttribute('d','M8,'+Y+H.curve(function(x){return Y-K*S.ph((x-180)/6.3,1)},150,210,80).replace('M','L')+'L352,'+Y+'z');
el('path',{d:'M'+Z(1.96)+',34V202','class':'ld','stroke-width':1.6,'stroke-dasharray':'4 3'},g);S.dt=[el('circle',{r:4,'class':'fa',cx:Z(1.96),cy:Y-K*S.ph(1.96,1)},g),el('circle',{r:4,'class':'fb',cx:Z(1.96)},g)];
S.nt=tx(g,14,24,'','h','start');tx(g,206,46,'z ＝ 1.96','D b','start');tx(g,206,66,'p値はずっと 5%','D b','start');
tx(g,14,90,'「効果は0」の予想','A b','start');tx(g,14,182,'「0でない」の予想','B b','start');S.b3=bar(g,232);
// 場面4：想定した効果と、出た差（リフト。CVR 2%なので 0.2ポイント＝10%）
var d=S.d=el('g',{},svg),X=S.X=function(v){return 180+6.4*v};
tx(d,180,28,'p ＝ 0.04、リフト ＋1.9%','D h');
el('path',{d:'M'+X(-25)+',150'+H.curve(function(x){return 150-80*Math.exp(-Math.pow((x-180)/64,2)/2)},X(-25),X(25),90).replace('M','L')+'V150z','class':'fb','fill-opacity':.25},d);
el('path',{d:'M16,150H344','class':'li','stroke-width':1.3},d);[-20,-10,0,10,20].forEach(function(v){tx(d,X(v),168,(v>0?'＋':v<0?'−':'')+Math.abs(v)+'%','s')});
tx(d,16,66,'想定した効果の広がり','B b','start');tx(d,16,84,'（0でないとき）','B','start');
S.a1=H.arrow(d,'b');S.a2=el('path',{'class':'ld','stroke-width':9},d);S.t1=tx(d,184,204,'想定の標準偏差 10%','B b','start');S.t2=tx(d,X(1.9)+8,140,'出た差 1.9%','D b','start');
S.db=el('g',{},d);S.b4=bar(S.db,224);var se=Math.sqrt(.0392/1.15e6);S.b4.set(S.P0(.02*.019/se,1.15e6));S.nn=tx(S.db,180,292,'各群 約115万人、CVR 2%、事前は半々','s');
// まとめ：p値は0の側の裾だけ、ベイズ因子は2つの高さの比
var e=S.e=el('g',{},svg);S.e1=el('g',{},e);S.e2=el('g',{},e);
tx(S.e1,92,34,'p値','h');tx(S.e2,268,34,'ベイズ因子','h');el('path',{d:'M180,20V200','class':'li','stroke-width':1},e);
var U=function(z){return 92+21*z},f=function(x){return 150-88*Math.exp(-Math.pow((x-92)/21,2)/2)};
el('path',{d:'M'+U(-3.5)+',150'+H.curve(f,U(-3.5),U(3.5),70).replace('M','L')+'V150z','class':'fa','fill-opacity':.2},S.e1);
[[-3.5,-1.96],[1.96,3.5]].forEach(function(r){el('path',{d:'M'+U(r[0])+',150'+H.curve(f,U(r[0]),U(r[1]),30).replace('M','L')+'V150z','class':'fd'},S.e1)});
el('path',{d:'M'+U(-3.6)+',150H'+U(3.6),'class':'li','stroke-width':1.3},S.e1);tx(S.e1,92,172,'0なら珍しいか','A b');tx(S.e1,92,194,'両端で 5%','D b');
[[0,'a',226],[1,'b',284]].forEach(function(r){for(var j=0;j<S.n2[r[0]];j++)el('rect',{x:r[2]-20,y:137-14*j,width:40,height:12,rx:2,'class':'f'+r[1],'fill-opacity':.75},S.e2)});
el('path',{d:'M196,151H314','class':'li','stroke-width':1.3},S.e2);tx(S.e2,226,172,'0','A b');tx(S.e2,284,172,'0でない','B b');tx(S.e2,268,194,'高さの比は約1.5倍','b');
S.e3=el('g',{},e);S.b5=bar(S.e3,226);S.b5.set(S.P0(1.96,1e6));S.e4=tx(S.e3,16,216,'p値 5%でも（各群100万人、事前は半々）','s','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,Y=S.Y,i;
op(S.q,1-s(t,5,5.4));op(S.qd,s(t,1,1.6));op(S.qa,s(t,2,2.6));S.gs.forEach(function(g,k){op(g,s(t,2.6+.5*k,3+.5*k))});op(S.qn,s(t,.3,.9));
// 札を置く
op(S.c,io(t,5.4,6,14,14.4));if(t>5.3&&t<14.5){
op(S.l0,1-s(t,7,7.5));op(S.cx,s(t,7,7.6));op(S.l1,s(t,9.2,9.8));
S.chip.forEach(function(L,h){var d='',b='',m=s(t,11.3,12.3);L.forEach(function(o){var u=s(t,7.2+.008*o.i,8.6+.008*o.i),x=o.x0+(o.x1-o.x0)*u,y=o.y0+(o.y1-o.y0)*u,w=6.8+(5.4-6.8)*u,q=6.8+(2.2-6.8)*u;
d+='M'+x.toFixed(1)+','+y.toFixed(1)+'h'+w.toFixed(1)+'v'+q.toFixed(1)+'h'+(-w).toFixed(1)+'z';
if(o.hit>=0&&m>0){var j=h?S.n2[0]+o.hit:o.hit,X=o.x1+(16+32.8*j+1-o.x1)*m,V=o.y1+(232-o.y1)*m,W=5.4+(30.8-5.4)*m,Q=2.2+(26-2.2)*m;b+='M'+X.toFixed(1)+','+V.toFixed(1)+'h'+W.toFixed(1)+'v'+Q.toFixed(1)+'h'+(-W).toFixed(1)+'z'}});
S.cp[h].setAttribute('d',d);S.cb[h].setAttribute('d',b)});
var a=s(t,9.7,10.5);S.ar.set(S.Z(1.96),16,S.Z(1.96),20+92*a);op(S.ar.g,s(t,9.6,9.9));op(S.at,s(t,10,10.5));op(S.hl,s(t,10.5,10.9));op(S.cr,s(t,12.3,12.9))}
// 人数を増やす（3万人 → 1000万人、対数で動かす）
op(S.g,io(t,14.4,15,22.2,22.6));if(t>14.3&&t<22.7){var n=3e4*Math.pow(1e7/3e4,s(t,15.8,20.8)),sd=Math.sqrt(1+S.r(n)),f=function(x){return Y+S.K*S.ph((x-180)/6.3,sd)};
S.h1.setAttribute('d','M8,'+Y+H.curve(f,8,352,110).replace('M','L')+'V'+Y+'z');S.dt[1].setAttribute('cy',f(S.Z(1.96)).toFixed(1));
var w=n/1e4,p=Math.pow(10,Math.max(0,Math.floor(Math.log(w)/Math.LN10+1e-9)-1));S.nt.textContent='各群 '+Math.round(Math.round(w/p)*p)+'万人';S.b3.set(S.P0(1.96,n))}
// 実務
op(S.d,io(t,22.6,23.2,29,29.4));if(t>22.5&&t<29.5){S.a1.set(180,181,180+64*s(t,24,25),181);op(S.a1.g,s(t,23.9,24.2));op(S.t1,s(t,24.6,25.1));
S.a2.setAttribute('d','M180,150H'+(180+6.4*1.9*s(t,25.4,26)).toFixed(1));op(S.a2,s(t,25.3,25.5));op(S.t2,s(t,25.7,26.2));
op(S.db,s(t,26.6,27.3))}
op(S.e,s(t,29.4,30));op(S.e1,s(t,29.5,30.1));op(S.e2,s(t,30.6,31.2));op(S.e3,s(t,31.8,32.4))}});
/* aria: 約34秒のアニメーション。CVRを平均10%と見る楽観的な人と平均0.5%と見る悲観的な人の分布が、同じデータを見るたびに近づき、100人では2.7%と1.0%、1万人では2.01%と1.97%でほぼ重なる。3%未満を確率0と決めた人の分布は、1万人見ても3%の壁に張り付く。 */
Teaser.start({day:211,bounds:[0,5.4,14.8,22,28.8,34],gate:5,
captions:[
'新LPのCVR。<span class="A">楽観的な人</span>は平均10%、<span class="D">悲観的な人</span>は平均0.5%と予想。同じデータで、いつ意見が合う？',
'2人が同じデータを見ていく。100人ではまだ3倍近く違い、<b>1万人でほぼ重なる</b>。',
'対数で見ると、<span class="B">尤度の山</span>は人数に比例して尖る。<span class="A">事前</span><span class="D">分布</span>の線は動かないので、影響が薄れる。',
'「3%以上のはず」と、3%未満を<b style="white-space:nowrap">確率0</b>にした人は別。1万人見ても壁に張り付き、2%へは行けない。',
'事前分布を2通り試す。結論がほぼ同じなら<b>データ</b>が、大きく変わるなら<b>事前分布</b>が語っている。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx;
// 成約がちょうど2%のペースのとき、Beta(1,b) から出発した事後分布。頂上を1にした高さ
var lg=function(c,p){return c===0?0:p<=0?-1e9:c*Math.log(p)};
S.f=function(n,b){var A=.02*n,B=.98*n+b-1,m=A/(A+B),h=lg(A,m)+B*Math.log(1-m);return function(p){return Math.exp(lg(A,p)+B*Math.log(1-p)-h)}};
S.m=function(n,b){return(1+.02*n)/(1+b+n)};
function hill(g,c){return[el('path',{'class':'f'+c,'fill-opacity':.2},g),el('path',{fill:'none','class':'l'+c,'stroke-width':2.6},g)]}
S.dr=function(P,f,x0,u,v0,v1,y,h,n){var a=x0,b=x0+u*(v1-v0),d=H.curve(function(x){return y-h*f((v0+(x-x0)/u)/100)},a,b,n);P[1].setAttribute('d',d);P[0].setAttribute('d',d+'L'+b.toFixed(1)+','+y+'L'+a+','+y+'z')};
function axis(g,x0,x1,y,X,T){el('path',{d:'M'+x0+','+y+'H'+x1,'class':'li','stroke-width':1.3},g);T.forEach(function(v){tx(g,X(v),y+17,v+'%','s')})}
// 場面1・2：2人の分布
var g=S.g=el('g',{},svg),X=S.X=function(v){return 16+30*v};
S.pa=hill(g,'a');S.pd=hill(g,'d');axis(g,12,348,146,X,[0,2,4,6,8,10]);
S.nt=tx(g,346,30,'','h','end');S.nn=tx(g,346,50,'成約は2%のペース','s','end');tx(g,346,68,'山の高さはそろえた','s','end');
S.gap=el('path',{'class':'li','stroke-width':3},g);S.ca=el('circle',{r:7,cy:186,'class':'fa'},g);S.cd=el('circle',{r:7,cy:186,'class':'fd'},g);
tx(g,16,214,'悲観：平均','D b','start');tx(g,344,214,'楽観：平均','A b','end');S.vd=tx(g,16,238,'','D h','start');S.va=tx(g,344,238,'','A h','end');
S.ds=tx(g,180,280,'','h');S.q=el('g',{},svg);S.gs=[['100人？',62],['1万人？',160],['ずっと合わない？',276]].map(function(r){return tx(S.q,r[1],280,r[0],'b')});
// 場面3：対数の世界。頂上を0にそろえ、1目盛り13px
var c=S.c=el('g',{},svg);S.X3=function(v){return 20+52*v};S.Y3=function(z){return 66-14*z};
tx(c,16,20,'対数で見た高さ（上の端をそろえた）','s','start');el('path',{d:'M14,240H346','class':'li','stroke-width':1.3},c);[0,2,4,6].forEach(function(v){tx(c,S.X3(v)+(v?0:4)-(v>5?6:0),257,v+'%','s')});
[[8,'a'],[198,'d']].forEach(function(r){el('path',{d:H.curve(function(x){return S.Y3(r[0]*Math.log(1-(x-20)/5200))},20,332,40),fill:'none','class':'l'+r[1],'stroke-width':3},c)});
S.lk=[el('path',{'class':'fb','fill-opacity':.16},c),el('path',{fill:'none','class':'lb','stroke-width':3.5},c)];
S.kl=function(p){return .02*Math.log(p/.02)+.98*Math.log((1-p)/.98)};
S.n3=tx(c,346,30,'','B h','end');tx(c,346,60,'楽観的な事前分布','A b','end');tx(c,346,166,'悲観的な','D b','end');tx(c,346,184,'事前分布','D b','end');S.t3=tx(c,180,284,'','B b');
// 場面4：3%未満を確率0にした人
var d=S.d=el('g',{},svg);S.X4=function(v){return 20+145*(v-1.4)};
el('rect',{x:14,y:46,width:S.X4(3)-14,height:140,style:'fill:var(--line)','fill-opacity':.55},d);el('path',{d:'M'+S.X4(3)+',40V186',style:'stroke:var(--ink)','stroke-width':3},d);
tx(d,130,30,'この人が「確率0」と決めた範囲','b');S.p4=hill(d,'a');S.w4=[el('path',{style:'fill:var(--ink)','fill-opacity':.3},d),el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':2.6},d)];
axis(d,14,346,186,S.X4,[1.5,2,2.5,3,3.5]);tx(d,20,72,'広く置いた人','A b','start');tx(d,346,72,'「3%以上」','b','end');tx(d,346,90,'の人','b','end');
S.n4=tx(d,180,234,'','h');S.v4=[tx(d,20,262,'楽観的な人の平均','A','start'),tx(d,20,286,'','A h','start'),tx(d,344,262,'「3%以上」の人の平均','','end'),tx(d,344,286,'','h','end')];
// 「3%以上」の事後平均（%）を数値積分で出しておく
S.wm=function(n){var a=0,b=0,k=1/(n*.344),i,p,w;for(i=0;i<200;i++){p=.03+(i+.5)*k*.05;w=Math.exp(n*(S.kl(p)-S.kl(.03)));a+=w;b+=w*p}return 100*b/a};
// まとめ
var e=S.e=el('g',{},svg);S.e1=el('g',{},e);S.e2=el('g',{},e);
[[S.e1,100,'100人中2件',18,0,8,[0,4,8],'2.7%','1.0%','事前分布しだい'],[S.e2,1e4,'1万人中200件',198,1.4,2.6,[1.6,2,2.4],'2.01%','1.97%','ほぼ同じ答え']].forEach(function(r){
 var G=r[0],u=144/(r[5]-r[4]),n=r[1],A=hill(G,'a'),D=hill(G,'d'),sd=Math.sqrt(.0196/n),M=0,i,p,dn=function(b){var f=S.f(n,b),s=0;for(i=0;i<1200;i++)s+=f((i+.5)*.15/1200)*.15/1200;return function(p){return f(p)/s}},fa=dn(9),fd=dn(199);
 for(i=0;i<=200;i++){p=(r[4]+(r[5]-r[4])*i/200)/100;M=Math.max(M,fa(p),fd(p))}
 S.dr(A,function(p){return fa(p)/M},r[3],u,r[4],r[5],158,104,90);S.dr(D,function(p){return fd(p)/M},r[3],u,r[4],r[5],158,104,90);
 el('path',{d:H.curve(function(x){p=(r[4]+(x-r[3])/u)/100;return 158-104*Math.exp(-Math.pow((p-.02)/sd,2)/2)/sd/Math.sqrt(2*Math.PI)/M},r[3],r[3]+144,70),fill:'none','class':'lb','stroke-width':3.6,'stroke-linecap':'round','stroke-dasharray':'.1 7'},G);
 axis(G,r[3]-4,r[3]+148,158,function(v){return r[3]+u*(v-r[4])},r[6]);
 tx(G,r[3]+72,30,r[2],'b');tx(G,r[3]+68,204,'平均 '+r[7],'A b');tx(G,r[3]+68,226,'平均 '+r[8],'D b');tx(G,r[3]+72,258,r[9],'b')});
S.e3=tx(e,180,286,'点線：事前分布を使わない正規分布','B');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
// 0人 → 100人（ひと息）→ 1万人。人数は対数で動かす
op(S.g,1-s(t,14.3,14.7));op(S.q,1-s(t,5.1,5.5));S.gs.forEach(function(e,i){op(e,s(t,2+.6*i,2.5+.6*i))});op(S.ds,s(t,5.6,6.1));op(S.nn,s(t,5.6,6.1));
if(t<14.8){var n=Math.pow(101,s(t,6.2,8.8))-1;if(t>9.8)n=100*Math.pow(100,s(t,9.8,12.8));
S.dr(S.pa,S.f(n,9),16,30,0,11,146,96,180);S.dr(S.pd,S.f(n,199),16,30,0,11,146,96,180);
var a=100*S.m(n,9),b=100*S.m(n,199),k=n>=1000?2:1,w=n<100?1:Math.pow(10,Math.floor(Math.log(n)/Math.LN10+1e-9)-1),N=Math.round(Math.round(n/w)*w);
S.ca.setAttribute('cx',S.X(a));S.cd.setAttribute('cx',S.X(b));S.gap.setAttribute('d','M'+S.X(b).toFixed(1)+',186H'+(S.X(a)+.1).toFixed(1));
S.va.textContent=a.toFixed(k)+'%';S.vd.textContent=b.toFixed(k)+'%';S.nt.textContent=N>=1e4?'1万人':N+'人';
S.ds.textContent='平均の開き '+(a-b).toFixed(k)+'ポイント'}
// 対数：尤度は人数に比例、事前分布は一定
op(S.c,io(t,14.7,15.3,21.5,21.9));if(t>14.6&&t<22){n=100*Math.pow(100,s(t,16.2,20));var Y=function(x){return S.Y3(n*S.kl(Math.max(1e-9,(x-20)/5200)))},cut=function(a,b){for(var i=0;i<22;i++){var m=(a+b)/2;Y(m)>240?a=m:b=m}return b},xa=cut(20,124),xb=Y(332)>240?cut(332,124):332,d=H.curve(Y,xa,xb,120);
S.lk[1].setAttribute('d',d);S.lk[0].setAttribute('d',d+'L'+xb.toFixed(1)+',240L'+xa.toFixed(1)+',240z');w=Math.pow(10,Math.floor(Math.log(n)/Math.LN10+1e-9)-1);N=Math.round(Math.round(n/w)*w);
S.n3.textContent=N>=1e4?'1万人':N+'人';S.t3.textContent='尤度の山の高低差：100人のときの '+Math.round(N/100)+'倍'}
// 確率0の壁
op(S.d,io(t,21.9,22.5,28.3,28.7));if(t>21.8&&t<28.8){n=1000*Math.pow(10,s(t,23.6,26.6));
S.dr(S.p4,S.f(n,9),20,145,1.4,3.6,186,100,150);var W=function(p){return Math.exp(n*(S.kl(p)-S.kl(.03)))};S.dr(S.w4,W,S.X4(3),145,3,3.6,186,100,80);
N=Math.round(n/100)*100;S.n4.textContent=N>=1e4?'1万人中200件':N+'人（成約2%）';S.v4[1].textContent=(100*S.m(n,9)).toFixed(2)+'%';S.v4[3].textContent=S.wm(n).toFixed(2)+'%'}
op(S.e,s(t,28.7,29.2));op(S.e1,s(t,28.8,29.4));op(S.e2,s(t,30,30.6));op(S.e3,s(t,31.2,31.8))}});
/* aria: 約34秒のアニメーション。成約数÷人数の式と、過去のLPへ寄せる式の誤差を、真のCVRを0%から10%まで動かして比べると、寄せる式が勝つのは約0.6%から6.2%の間だけ。過去のLPの分布を重みにして二乗誤差を平均すると、寄せる式はちょうど半分になり、200人集めたのと同じ精度になる。 */
Teaser.start({day:212,bounds:[0,5.8,15,23.6,29.6,34],gate:5.4,
captions:[
'100人のCVR推定。<span class="A">そのまま割る</span>か、<span class="B">過去の平均2%へ寄せる</span>か。真の値がいくつでも誤差が小さいのは？',
'<span class="D">真のCVR</span>を動かすと、<span class="B">寄せる式</span>が勝つのは約0.6〜6.2%の間だけ。<b>どこでも一番の式は存在しない。</b>',
'そこで<span class="D">過去のLPの分布</span>を重みにして、二乗誤差を平均する。<span class="B">寄せる式</span>は<b>ちょうど半分</b>。',
'<span class="A">割る式</span>が平均で同じ成績になるには<b>200人</b>必要。この重みで平均する限り、<span class="B">寄せる式</span>が最良。',
'式の成績は1つの数字ではなく、<span class="D" style="white-space:nowrap">真の値</span>の<b>関数</b>。どこを重く見るかで、最良の式が決まる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
// 場面1：成約0〜8件の日の答えを、2つの式で
var q=S.q=el('g',{},svg),Q=S.Q=function(v){return 28+38*v};
S.q2=el('g',{},q);el('line',{x1:Q(2),x2:Q(2),y1:66,y2:250,'class':'ld','stroke-width':2,'stroke-dasharray':'5 5'},S.q2);tx(S.q2,Q(2),272,'過去の平均 2%','D b');
tx(q,14,34,'あ：成約数 ÷ 100','A b','start');tx(q,346,34,'100人中0〜8件の場合','s','end');
S.qb=tx(q,346,228,'い：(成約数＋2) ÷ 200','B b','end');
[78,190].forEach(function(y,j){el('line',{x1:Q(0),x2:Q(8),y1:y,y2:y,'class':'li','stroke-width':1.5},j?S.q2:q)});
[0,4,8].forEach(function(v){tx(q,Q(v),58,v+'%','s')});
S.ln=[];S.d1=[];for(i=0;i<9;i++){S.ln.push(el('line',{x1:Q(i),y1:78,'class':'lb','stroke-width':1.5,'stroke-opacity':.5},q))}
for(i=0;i<9;i++){el('circle',{cx:Q(i),cy:78,r:6,'class':'fa'},q);S.d1.push(el('circle',{r:6,'class':'fb'},q))}
// 場面2・3・5：横軸は真のCVR
var X=S.X=function(v){return 42+30*v},Y=S.Y=function(e){return 232-38*e};
var ra=S.ra=function(p){return p*(1-p)/100},rb=S.rb=function(p){return(100*p*(1-p)+1e4*(p-.02)*(p-.02))/4e4},g=function(p){return 9702*p*Math.pow(1-p,97)};
var P=function(x){return Math.max(0,(x-42)/3000)};
var cp=el('clipPath',{id:'tz212c'},el('defs',{},svg));S.cp=el('rect',{x:30,y:0,height:300},cp);
var a=S.ax=el('g',{},svg);el('line',{x1:X(0),x2:X(10),y1:232,y2:232,'class':'li','stroke-width':1.5},a);
[0,2,4,6,8,10].forEach(function(v){tx(a,X(v),264,v+'%','s')});tx(a,X(5),286,'真のCVR','D b');
S.dn=el('path',{d:H.curve(function(x){return 232-1.9*g(P(x))},42,342,80)+'V232H42z','class':'fd ld','fill-opacity':.22,'stroke-width':2},svg);
S.dl=tx(svg,X(1.4),227,'重み','D b');
var r=S.r=el('g',{},svg);[1,2,3,4].forEach(function(v){tx(r,34,Y(v)+5,v,'s','end')});S.yt=tx(r,14,60,'↑誤差（二乗平均の平方根、ポイント）','s','start');
var rc=el('g',{'clip-path':'url(#tz212c)'},r);
[[ra,'la'],[rb,'lb']].forEach(function(f){el('path',{d:H.curve(function(x){return Y(100*Math.sqrt(f[0](P(x))))},42,342,150),'class':f[1],fill:'none','stroke-width':4},rc)});
[[0,.63,'fa'],[.63,6.17,'fb'],[6.17,10,'fa']].forEach(function(f){el('rect',{x:X(f[0]),width:X(f[1])-X(f[0]),y:236,height:10,'class':f[2]},rc)});
S.la=tx(r,X(8.4),Y(1.95),'そのまま割る','A b');S.lb=tx(r,X(7.2),Y(3.5),'寄せる','B b','end');
S.cu=el('line',{y2:232,'class':'ld','stroke-width':2},svg);S.pa=el('circle',{r:6,'class':'fa'},svg);S.pb=el('circle',{r:6,'class':'fb'},svg);
S.h=el('g',{},svg);S.h1=tx(S.h,14,32,'','D b','start');S.hw=['A','B'].map(function(c,j){return tx(S.h,346,34,j?'寄せる式の勝ち':'割る式の勝ち',c+' h','end')});
// 場面3：重み（上）と、重みつきの二乗誤差（下）
var w=S.w=el('g',{},svg);el('path',{d:H.curve(function(x){return 116-1.9*g(P(x))},42,342,80)+'V116H42z','class':'fd ld','fill-opacity':.22,'stroke-width':2},w);
tx(w,346,92,'重み：過去のLPの分布','D b','end');
S.wt=el('g',{},w);S.wn=[tx(S.wt,256,34,'','A b','end'),tx(S.wt,346,34,'','B b','end')];tx(S.wt,14,34,'重み×二乗誤差の合計','','start');
var wc=el('g',{'clip-path':'url(#tz212c)'},w);
[[ra,'a'],[rb,'b']].forEach(function(f){el('path',{d:H.curve(function(x){var p=P(x);return 232-1.55e4*f[0](p)*g(p)},42,342,120)+'V232H42z','class':'f'+f[1]+' l'+f[1],'fill-opacity':f[1]=='a'?.25:.55,'stroke-width':2.5},wc)});
S.ac=[[0],[0]];for(i=0;i<200;i++){var p=(i+.5)/2000;S.ac[0].push(S.ac[0][i]+ra(p)*g(p)*5);S.ac[1].push(S.ac[1][i]+rb(p)*g(p)*5)}
S.ac[0][200]=196/101;S.ac[1][200]=98/101;S.tl=tx(S.wt,346,54,'単位：ポイント²、10%超のぶんも含む','s','end');
// 場面4：人数を増やす
var c=S.c=el('g',{},svg);S.cn=tx(c,14,34,'','A b','start');S.co=[];
for(i=0;i<20;i++){var d='';for(k=0;k<10;k++)d+='M'+(18+16.6*i)+','+(50+9.6*k)+'a3.6,3.6 0 1,0 7.2,0a3.6,3.6 0 1,0 -7.2,0';S.co.push(el('path',{d:d,'class':'fa'},c))}
tx(c,14,176,'平均の誤差（二乗平均の平方根、ポイント）','s','start');
S.ba=el('rect',{x:14,y:188,height:26,'class':'fa','fill-opacity':.75},c);S.bt=tx(c,0,207,'','A b','start');
var L=S.L=.98504*130;el('rect',{x:14,y:232,height:26,width:L,'class':'fb','fill-opacity':.75},c);tx(c,24+L,251,'寄せる式 100人のまま 0.985','B b','start');
el('line',{x1:14+L,x2:14+L,y1:182,y2:268,style:'stroke:var(--ink)','stroke-width':2,'stroke-dasharray':'5 4'},c);
S.same=tx(c,14+L,290,'2倍の人数と同じ精度','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,X=S.X,Y=S.Y;
op(S.q,1-s(t,5.6,6));op(S.q2,s(t,1.6,2.2));op(S.qb,s(t,2.2,2.8));var k=s(t,2.3,3.8);
for(i=0;i<9;i++){var x=S.Q(i+((i+2)/2-i)*k),y=78+112*k;S.d1[i].setAttribute('cx',x);S.d1[i].setAttribute('cy',y);S.ln[i].setAttribute('x2',x);S.ln[i].setAttribute('y2',y);op(S.d1[i],k>0?1:0);op(S.ln[i],k>0?1:0)}
// 真のCVR（%）
var c=t<15.2?10*s(t,6.8,13.4):t<26?10*s(t,17.2,21.6):10,p=c/100,e=[100*Math.sqrt(S.ra(p)),100*Math.sqrt(S.rb(p))];
S.cp.setAttribute('width',Math.max(0,X(c)-30));
var on=io(t,6,6.6,14.8,15.2),fin=s(t,29.8,30.4);
op(S.ax,s(t,6,6.6)*(1-s(t,23.4,23.8))+fin);op(S.r,on+fin);op(S.h,on);op(S.dn,fin);op(S.dl,fin);op(S.yt,1);
op(S.la,t<20?s(t,13.2,13.7):1);op(S.lb,t<20?s(t,13.2,13.7):1);
S.h1.textContent='真のCVR '+c.toFixed(1)+'%';var b=c>.63&&c<6.17;op(S.hw[0],b?0:1);op(S.hw[1],b?1:0);
var m=on*(1-s(t,13.4,13.9))+io(t,16.8,17.2,21.8,22.2);op(S.cu,m);S.cu.setAttribute('y1',t<16?66:114-1.9*9702*p*Math.pow(1-p,97));S.cu.setAttribute('x1',X(c));S.cu.setAttribute('x2',X(c));
S.pa.setAttribute('cx',X(c));S.pa.setAttribute('cy',Y(e[0]));S.pb.setAttribute('cx',X(c));S.pb.setAttribute('cy',Y(e[1]));op(S.pa,on);op(S.pb,on);
op(S.w,io(t,15.3,15.9,23.3,23.7));op(S.wt,s(t,16.8,17.3));
i=Math.round(c*20);S.wn[0].textContent='割る '+S.ac[0][i].toFixed(2);S.wn[1].textContent='寄せる '+S.ac[1][i].toFixed(2);
op(S.tl,c>=10?1:0);
// 場面4
op(S.c,io(t,23.8,24.4,29.3,29.7));var n=Math.round(100+100*s(t,24.9,27.6)),w=130*100*Math.sqrt(.0194059/n);
S.cn.textContent='割る式に集める人数 '+Math.round(n)+'人';for(i=0;i<20;i++)op(S.co[i],Math.max(.12,Math.min(1,n/10-i)));
S.ba.setAttribute('width',w);S.bt.setAttribute('x',24+w);S.bt.textContent='割る式 '+Math.round(n)+'人 '+(w/130).toFixed(3);op(S.same,s(t,27.5,28))}});
/* aria: 約34秒のアニメーション。成約と不成約を同じ人数ずつ水増しすると、真のCVRごとの誤差の山が低くなり、5人ずつでどこでも4.5ポイントの平らな線になる。それより増やすと両端がはね上がる。この式が想定しているのはCVR50%前後の世界で、真のCVRが2%の現場では誤差が1.4から4.5ポイントに増える。 */
Teaser.start({day:213,bounds:[0,5.8,15.6,22.4,29.4,34],gate:5.4,
captions:[
'100人のCVR推定。真の値がいくつでも<span class="D">最悪の誤差</span>がいちばん小さい式は、素直に<span class="A">成約数÷人数</span>？',
'<span class="B">成約と不成約を同じ数だけ水増し</span>すると、<span class="D">最悪の誤差</span>が下がる。<b>5人ずつ</b>で平らになり、これが底。',
'この式は、<b>いちばん困る世界</b>を想定したベイズ推定。困るのは、データが最も揺れる<b>CVR 50%前後</b>。',
'だから<b>CVR 2%の現場</b>では損をする。<span class="A">2件÷100人</span>なら2%なのに、<span class="B">7÷110</span> で<span style="white-space:nowrap">約6.4%</span>と答える。',
'<b>最悪に備える式</b>は、中央の山を削って端の谷を埋める。その<span class="D">最悪</span>は、現場で起きるか？'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,X=S.X=function(p){return 44+296*p},Y=S.Y=function(e){return 236-20*e};
// 誤差（二乗平均の平方根、ポイント）。両側に a 人ずつ水増し、n=100
S.R=function(p,a){return 100*Math.sqrt(100*p*(1-p)+Math.pow(a-2*a*p,2))/(100+2*a)};
var a=S.ax=el('g',{},svg);el('line',{x1:X(0),x2:X(1),y1:236,y2:236,'class':'li','stroke-width':1.5},a);
[0,50,100].forEach(function(v){tx(a,X(v/100),255,v+'%','s')});tx(a,X(.5),276,'真のCVR','b');
S.yy=el('g',{},a);[2,4,6,8].forEach(function(v){tx(S.yy,34,Y(v)+5,v,'s','end')});S.yt=tx(a,14,58,'↑誤差（二乗平均の平方根、ポイント）','s','start');
var d='';for(i=0;i<=80;i++){var p0=(1-Math.cos(Math.PI*i/80))/2;d+=(i?'L':'M')+X(p0).toFixed(1)+','+Y(S.R(p0,0)).toFixed(1)}S.m0=el('path',{d:d,'class':'la',fill:'none','stroke-width':4},svg);
S.m1=el('path',{'class':'lb',fill:'none','stroke-width':4},svg);
// 場面1
var q=S.q=el('g',{},svg);tx(q,14,32,'成約数 ÷ 100人','A b','start');S.q1=tx(q,X(.5),Y(5)-14,'最悪 5.0ポイント','D b');
S.q2=el('g',{},q);tx(S.q2,X(.5),212,'最悪がこれより低い式はある？','b');S.qa=H.arrow(S.q2,'d');
// 場面2
S.wl=el('line',{x1:44,x2:340,'class':'ld','stroke-width':2,'stroke-dasharray':'6 5'},svg);S.wd=[0,1].map(function(){return el('circle',{r:7,'class':'fd'},svg)});
var h=S.h=el('g',{},svg);S.h1=tx(h,14,32,'','B b','start');S.h2=tx(h,346,34,'','D h','end');
S.nt=[tx(svg,X(.5),190,'真の値がどこでも、同じ誤差','b'),tx(svg,X(.5),200,'増やしすぎると、両端が最悪に','b')];
// 場面3：最も不利な事前分布 Beta(5,5)
var g=S.g=el('g',{},svg);S.bc=el('path',{'class':'fb lb','fill-opacity':.2,'stroke-width':2.5},g);S.gb=function(p){return 630*Math.pow(p*(1-p),4)};
tx(g,14,32,'事前分布 Beta(5,5)（10人ぶんの重み）','B b','start');S.g1=el('g',{},g);tx(S.g1,X(.5),152,'この式が','');tx(S.g1,X(.5),172,'想定する世界','');
S.g2=el('g',{},g);el('line',{x1:X(.02),x2:X(.02),y1:206,y2:233,style:'stroke:var(--ink)','stroke-width':3},S.g2);tx(S.g2,X(.02)-4,196,'2%','b');tx(S.g2,X(.02)-30,176,'現場は','','start');
// 場面4：真のCVR2%で、100人中 k 件の確率
var c=S.c=el('g',{},svg),C=S.C=function(v){return 22+32*v};S.pk=[];var pr=Math.pow(.98,100);for(i=0;i<8;i++){S.pk.push(pr);pr*=(100-i)/(i+1)*.02/.98}
S.dA=[];S.dB=[];
[[132,'割る式の答え','A','a',function(k){return k},'1.4'],[248,'水増しした式の答え','B','b',function(k){return(k+5)/1.1},'4.5']].forEach(function(r,j){
var g=el('g',{},c);el('line',{x1:C(0),x2:C(10.2),y1:r[0],y2:r[0],'class':'li','stroke-width':1.5},g);tx(g,346,r[0]-98,r[1],r[2]+' b','end');S['e'+j]=tx(g,346,r[0]-76,'誤差 '+r[5]+'ポイント',r[2]+' h','end');
for(var k=0;k<8;k++){var w=S.pk[k]*230;(j?S.dB:S.dA).push(el('rect',{x:C(r[4](k))-11,y:r[0]-w,width:22,height:w,'class':'f'+r[3],'fill-opacity':.75},g))}if(j)S.c2=g});
el('line',{x1:C(2),x2:C(2),y1:40,y2:252,'class':'ld','stroke-width':2.5,'stroke-dasharray':'5 4'},c);tx(c,C(2),32,'真のCVR 2%','D b');
[0,2,4,6,8,10].forEach(function(v){tx(c,C(v),270,v+'%','s')});tx(c,180,290,'棒の高さ＝その答えが出る確率','s');
// 場面5
S.f=el('g',{},svg);tx(S.f,X(.5),Y(5)-14,'割る式：最悪 5.0','A b');tx(S.f,X(.5),Y(4.545)+25,'水増し式：どこでも 4.5','B b');
el('line',{x1:X(.02),x2:X(.02),y1:Y(1.4),y2:Y(4.545),'class':'ld','stroke-width':3},S.f);el('circle',{cx:X(.02),cy:Y(1.4),r:6,'class':'fa'},S.f);el('circle',{cx:X(.02),cy:Y(4.545),r:6,'class':'fb'},S.f);
tx(S.f,X(.09),200,'CVR 2%の現場では','','start');tx(S.f,X(.09),220,'1.4 → 4.5 に悪化','D b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y,i;
var z=s(t,29.6,30.2),mid=s(t,5.8,6.3)*(1-s(t,15.3,15.7));
op(S.ax,s(t,0,.5)*(1-s(t,22.1,22.5))+z);op(S.yy,1-s(t,15.3,15.7)+z);op(S.yt,1-s(t,15.3,15.7)+z);
op(S.q,1-s(t,5.6,6));op(S.q1,s(t,1.6,2.2));op(S.q2,s(t,3.2,3.8));S.qa.set(X(.5),Y(5)+8,X(.5),Y(5)+8+38*s(t,3.4,4.4));
// 水増し人数 a：0→5→9→5
var a=t<20?5*s(t,6.6,9)+4*s(t,10.4,11.6)-4*s(t,12.6,13.8):5,w=Math.max(S.R(.5,a),S.R(0,a));
op(S.m0,s(t,.3,.9)*(1-.65*s(t,5.8,6.4))*(1-s(t,15.3,15.7))+z);
S.m1.setAttribute('d',H.curve(function(x){return Y(S.R((x-44)/296,a))},44,340,60));op(S.m1,mid+z);
S.wl.setAttribute('y1',Y(w));S.wl.setAttribute('y2',Y(w));op(S.wl,mid);
var end=S.R(0,a)>S.R(.5,a)+.001;S.wd.forEach(function(d,i){d.setAttribute('cx',X(end?i:.5));d.setAttribute('cy',Y(w));op(d,mid*(Math.abs(S.R(0,a)-S.R(.5,a))<.01?0:1))});
op(S.h,mid);S.h1.textContent='水増し '+(a<.05?0:a.toFixed(1).replace('.0',''))+'人ずつ';S.h2.textContent='最悪の誤差 '+w.toFixed(1);
op(S.nt[0],io(t,9,9.4,10.2,10.5)+io(t,13.8,14.3,15.3,15.6));op(S.nt[1],io(t,11.4,11.8,12.6,12.9));
// 場面3
var k=s(t,16.4,18);op(S.g,io(t,15.8,16.3,22.1,22.5));op(S.g1,s(t,17.8,18.4));op(S.g2,s(t,19.2,19.8));
S.bc.setAttribute('d',H.curve(function(x){return 236-66*k*S.gb((x-44)/296)},44,340,60)+'V236H44z');
// 場面4
op(S.c,io(t,22.6,23.1,29.1,29.5));op(S.c2,s(t,24.6,25.2));op(S.e0,s(t,23.8,24.3));op(S.e1,s(t,27,27.5));
var m=s(t,25,26.8),C=S.C;S.dB.forEach(function(r,k){r.setAttribute('x',C(k+((k+5)/1.1-k)*m)-11)});
op(S.f,s(t,30.3,30.9))}});
/* aria: 約34秒のアニメーション。分散の3つの推定案の誤差を、真の値を動かしながら比べる。不偏分散は、18%小さくした案にいつも負ける。データを見ずに100と答える案は、真の値が100のとき誤差0なので、どの案も全域では勝てない。残った案の順位は、どの真の値を重く見るかで変わる。 */
Teaser.start({day:214,bounds:[0,5.4,13.6,21.4,29,34],gate:5,
captions:[
'売上（<b>正規分布</b>）の分散の推定案が3つ。真の値が何でも、<b>ほかの案に負けている</b>のはどれ？',
'真の分散を動かして誤差を比べる。<span class="A">あ</span>は<span class="B">い</span>に<b>どこでも負ける</b>。差は、いつも18%。',
'S² の倍率をどう変えても、<span class="D">う</span>には全域で勝てない。真の値が<b>100のとき、<span class="D">う</span>の誤差は0</b>だから。',
'実務では、まず<span class="A">あ</span>を外す。残りの順位は、<b>どの真の値を重く見るか</b>で入れ替わる。',
'どこでも勝てず、どこかで負ける相手がいれば<b>捨てる</b>。いなければ<b>許容的</b>。最低限の合格ライン。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 場面1：10日ぶんの売上（S² = 120 にそろえた例）
var q=S.q=el('g',{},svg),z=[-1.5,-1.1,-.75,-.35,-.1,.2,.5,.7,1.05,1.6],m=0,v=0;
z.forEach(function(a){m+=a/10});z.forEach(function(a){v+=(a-m)*(a-m)/9});
tx(q,20,32,'10日ぶんの売上（例、万円）','s','start');el('line',{x1:20,x2:340,y1:78,y2:78,'class':'li','stroke-width':1.5},q);
[40,60,80].forEach(function(a){tx(q,180+7*(a-60),97,a,'s')});
S.d=z.map(function(a){return el('circle',{cx:180+7*(a-m)*Math.sqrt(120/v),cy:69,r:5.5,style:'fill:var(--sub)'},q)});
S.rw=[['あ　不偏分散 S²','120','A'],['い　S² を18%小さく','98','B'],['う　データを見ずに','100','D']].map(function(r,i){var g=el('g',{},q),y=152+46*i;tx(g,40,y,r[0],r[2]+' b','start');tx(g,316,y+2,r[1],r[2]+' h','end');return g});
tx(q,316,122,'分散の推定値','s','end');
// 場面2・3・5：真の分散 v に対する平均二乗誤差（n=10）
var g=S.g=el('g',{},svg),X=S.X=function(v){return 36+1.26*v},Y=S.Y=function(r){return 240-.02*r},BL=240;
S.K=function(a){return a*a*11/9-2*a+1}; // aS² の誤差 ÷ σ⁴
S.pq=function(k,v1){for(var d='',i=0;i<=50;i++){var v=Math.min(v1,Math.sqrt(10500/k))*i/50;d+=(i?'L':'M')+X(v).toFixed(1)+','+Y(k*v*v).toFixed(1)}return d};
S.pc=function(v1){for(var d='',i=0;i<=50;i++){var v=v1*i/50;d+=(i?'L':'M')+X(v).toFixed(1)+','+Y((v-100)*(v-100)).toFixed(1)}return d};
S.gap=el('path',{'class':'fa','fill-opacity':.2},g);
el('path',{d:'M36,24V240H300','class':'li',fill:'none','stroke-width':1.5},g);tx(g,44,30,'平均二乗誤差','s','start');
[0,100,200].forEach(function(v){tx(g,X(v),262,v,'s')});tx(g,X(0)+63,262,'真の分散','s');
S.ca=el('path',{'class':'la',fill:'none','stroke-width':3},g);S.cb=el('path',{'class':'lb',fill:'none','stroke-width':3},g);S.cc=el('path',{'class':'ld',fill:'none','stroke-width':3},g);
S.vl=el('line',{y1:44,y2:BL,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
S.dt=['a','b','d'].map(function(c){return el('circle',{r:6,'class':'f'+c},g)});
S.lb=el('g',{},g);S.la=tx(S.lb,294,Y(8889)+7,'あ S²','A b','start');S.li=tx(S.lb,294,0,'い','B b','start');tx(S.lb,294,Y(10000)+3,'う 100','D b','start');
S.t2=tx(g,180,287,'','B h');S.t3=tx(g,180,287,'','B h');
S.zr=el('g',{},g);el('circle',{cx:X(100),cy:BL,r:9,'class':'ld',fill:'none','stroke-width':2.5},S.zr);tx(S.zr,248,232,'ここで誤差 0','D b');
// 場面4：重みを付けて平均した誤差。あ＝1
var w=S.w=el('g',{},svg);S.W=function(v){return 36+1.3*v};
tx(w,20,30,'重く見る真の値','b','start');tx(w,346,30,'山の標準偏差 15','s','end');el('line',{x1:30,x2:340,y1:98,y2:98,'class':'li','stroke-width':1.5},w);[0,100,200].forEach(function(v){tx(w,S.W(v),115,v,'s')});
S.hl=el('path',{style:'fill:var(--mk);stroke:var(--sub)','stroke-width':1.5},w);
tx(w,20,150,'重みを付けて平均した誤差（あ＝1）','b','start');
S.br=[['あ','a','A'],['い','b','B'],['う','d','D']].map(function(r,i){var y=164+34*i;tx(w,20,y+17,r[0],r[2]+' b','start');return{b:el('rect',{x:44,y:y,height:22,rx:3,'class':'f'+r[1],'fill-opacity':.75},w),t:tx(w,0,y+17,'',r[2]+' b','start')}});
S.top=tx(w,180,290,'','h');
// 場面5
S.e=el('g',{},svg);tx(S.e,166,70,'あ　捨てる','A b','end');S.el=el('path',{d:'M172,66L'+(X(163)-5)+','+Y(.2222*163*163),'class':'la','stroke-width':1.5,fill:'none'},S.e);
tx(S.e,180,287,'う は許容的（正解とは限らない）','D b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,V=function(x){return x.toFixed(1)},i;
op(S.q,1-s(t,5.4,5.8));S.d.forEach(function(d,i){op(d,s(t,.1+.08*i,.4+.08*i))});S.rw.forEach(function(r,i){op(r,s(t,1.4+.7*i,2+.7*i))});
op(S.g,s(t,5.8,6.3)*(1-s(t,21.2,21.6)+s(t,29.2,29.8)));
var e=t>25,m=e?1:s(t,6.6,11.2),v=200*m,k=S.K(1),a=e?9/11:9/11+(2/11)*s(t,14.2,15)-(2/11)*s(t,15.4,16.6)-(.42)*s(t,17,18.2)+.42*s(t,18.4,19.6),kb=S.K(a);
S.ca.setAttribute('d',S.pq(k,v));S.cb.setAttribute('d',S.pq(kb,v));S.cc.setAttribute('d',S.pc(v));
var ga=e?s(t,30.2,30.8):s(t,11.4,12)*(1-s(t,13.6,14));op(S.gap,ga);S.gap.setAttribute('d',S.pq(k,200)+'L'+S.pq(S.K(9/11),200).slice(1).split('L').reverse().join('L')+'z');
op(S.lb,e?1:s(t,11,11.4));op(S.ca,e?1-.65*s(t,30.8,31.4):1-.65*s(t,13.8,14.2));op(S.la,e?1:1-.65*s(t,13.8,14.2));
S.li.textContent='い ×'+a.toFixed(2);S.li.setAttribute('y',V(Math.max(Y(kb*4e4)+9,76)));op(S.li,Math.abs(a-9/11)<.01?1:0);
var u=t<13.8?v:100,o=t<13.8?s(t,6.3,6.6)*(1-s(t,11.4,11.8)):s(t,14,14.4)*(e?0:1);
S.vl.setAttribute('x1',V(X(u)));S.vl.setAttribute('x2',V(X(u)));op(S.vl,o);
[k*u*u,kb*u*u,(u-100)*(u-100)].forEach(function(r,i){var d=S.dt[i];d.setAttribute('cx',V(X(u)));d.setAttribute('cy',V(Y(r)));op(d,t>13.8&&i===0?0:o)});
S.t2.textContent='い の誤差は、あ の82%';op(S.t2,H.io(t,7.6,8.1,13.5,13.8));
S.t3.textContent='S² × '+a.toFixed(2);op(S.t3,H.io(t,14,14.4,21.2,21.4));op(S.zr,e?s(t,30.2,30.8):s(t,19.4,19.9));
// 重みの山（標準偏差15）を動かす
op(S.w,H.io(t,21.7,22.2,28.8,29.2));var c=60+40*s(t,23,24.4)+80*s(t,25.6,27.2),q=c*c+225,R=[1,9/11,((c-100)*(c-100)+225)/(q*2/9)];
S.hl.setAttribute('d','M30,98L'+H.curve(function(x){var z=((x-36)/1.3-c)/15;return 98-52*Math.exp(-z*z/2)},30,340,70).slice(1)+'V98z');
S.br.forEach(function(b,i){var L=100*R[i];b.b.setAttribute('width',V(L));b.t.setAttribute('x',V(52+L));b.t.textContent=R[i].toFixed(2)});
var d=R[2]<R[1];S.top.textContent='1位は '+(d?'う':'い');S.top.setAttribute('class',(d?'D':'B')+' h');
op(S.e,s(t,30.8,31.4))}});
/* aria: 約34秒のアニメーション。無関係な10件の推定値に同じ倍率を掛けて0へ寄せると、二乗誤差の合計は平均10から6.2に減る。真の効果がどんな大きさでも、合計の期待値は10を下回る。ただし1件だけが大当たりなら、その1件の誤差は1から2.9に増える。 */
Teaser.start({day:215,bounds:[0,5.2,14.6,20.8,27.2,34],gate:4.8,
captions:[
'無関係なテスト10件。全部の<span class="A">推定値</span>を<span class="D">一律に割り引く</span>と、<span class="B">真の効果</span>との誤差の合計はどうなる？',
'<span class="D">割り引く</span>と、悪くなる件もあるが、二乗誤差の<b>合計</b>は減りやすい。この例の平均は<b>10から6.2へ</b>。',
'なぜ？ 件数が多いと、誤差は<span class="B">真の値</span>とほぼ直角。<span class="A">観測</span>は長すぎて、<span class="D">縮める</span>と近づく。',
'<span class="B">真の効果</span>がどんな大きさでも、<span class="D">合計の平均</span>は<b>10を下回る</b>。大きいほど、得は小さい。',
'減る保証があるのは<b>合計の平均</b>だけ。1件だけの大当たりは、<span class="D">割り引き</span>で誤差が増える。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 真の効果（標準誤差を1とする）。2乗和が10になるようにそろえる
var th=[1.6,-.5,.9,.2,-1.5,.6,1.3,-.9,0,-.3],q=0;th.forEach(function(a){q+=a*a});th=S.th=th.map(function(a){return a*Math.sqrt(10/q)});
var r=H.rng(20776),N=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())};
var world=function(){var x=th.map(function(a){return a+N()}),s=0,a=0,b=0;x.forEach(function(v){s+=v*v});var k=1-8/s;x.forEach(function(v,i){a+=(v-th[i])*(v-th[i]);b+=(k*v-th[i])*(k*v-th[i])});return{x:x,k:k,a:a,b:b}};
S.wd=[];S.ma=[0];S.mb=[0];for(i=0;i<1000;i++){var o=world();if(i<40)S.wd.push(o);S.ma.push(S.ma[i]+o.a);S.mb.push(S.mb[i]+o.b)}
// 場面1・2：10件の推定値
var g=S.g=el('g',{},svg),X=S.X=function(v){return 190+37*v},Y=S.Y=function(i){return 46+17.6*i};
S.nm=el('g',{},g);['東京のバナー','大阪の送料','札幌の件名'].forEach(function(n,i){tx(S.nm,10,Y(i)+5,n,'s','start')});tx(S.nm,34,Y(4.6),'⋮','s');tx(S.nm,10,Y(9)+5,'10件目','s','start');
el('line',{x1:X(0),x2:X(0),y1:34,y2:Y(9)+9,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);tx(g,X(0),26,'効果 0','s');
S.r=th.map(function(a,i){return{e:el('line',{y1:Y(i),y2:Y(i),'class':'ld','stroke-width':3},g),t:el('path',{d:'M'+X(a).toFixed(1)+','+(Y(i)-6)+'v12','class':'lb','stroke-width':4},g),g:el('circle',{cy:Y(i),r:4.5,'class':'la',fill:'none','stroke-width':1.5},g),c:el('circle',{cy:Y(i),r:5.5},g)}});
S.k1=tx(g,352,26,'● 推定値','A b','end');S.k2=tx(g,10,26,'┃真の効果','B b','start');
S.gs=tx(g,180,241,'減る？　増える？　真の値しだい？','b');S.hr=H.arrow(g,'d');S.hl=H.arrow(g,'d');S.ht=tx(g,180,284,'0へ向けて一律に割り引く','D b');
S.kt=tx(g,10,246,'','D b','start');S.sm=tx(g,180,286,'','h');
S.cn=tx(g,352,246,'','b','end');S.un=tx(g,164,246,'標準誤差を1として','s');
// 場面3：直角三角形（真の値の2乗 10、誤差の2乗 10）
var c=S.c=el('g',{},svg);S.O=[60,214];S.T=[230,214];S.P=[230,44];
S.er=el('line',{x1:230,y1:214,x2:230,y2:44,'class':'li','stroke-width':3,'stroke-dasharray':'6 5'},c);
el('path',{d:'M216,214v-14h14','class':'li',fill:'none','stroke-width':1.5},c);
S.ax=H.arrow(c,'a');S.at=H.arrow(c,'b');S.at.set(60,214,230,214);S.ad=H.arrow(c,'d');S.ax.g.lastChild.setAttribute('fill-opacity',.5);S.ax.g.firstChild.setAttribute('stroke-opacity',.4);
S.ds=el('line',{x1:230,y1:214,'class':'ld','stroke-width':3,'stroke-dasharray':'6 5'},c);
el('circle',{cx:230,cy:214,r:6,'class':'fb'},c);
tx(c,140,238,'真の値 θ','B b');tx(c,242,118,'誤差','b','start');S.xl=tx(c,150,78,'観測 X','A b','end');
S.tl=tx(c,0,0,'縮めた推定','D b','end');tx(c,180,264,'観測のままを100%として','s');S.dn=tx(c,180,288,'','D h');
// 場面4：リスク 10−64E[1/S] の曲線
var w=S.w=el('g',{},svg);S.U=function(v){return 40+75*v};S.V=function(v){return 232-17*v};
S.R=function(m){var l=10*m*m/2,p=Math.exp(-l),s=0;for(var j=0;j<150;j++){s+=p/(8+2*j);p*=l/(j+1)}return 10-64*s};
el('path',{d:'M40,40V232H346','class':'li',fill:'none','stroke-width':1.5},w);[0,1,2,3,4].forEach(function(v){tx(w,S.U(v),249,v,'s')});[0,5,10].forEach(function(v){tx(w,33,S.V(v)+4,v,'s','end')});
tx(w,193,267,'真の効果の大きさ（標準誤差の何倍か）','s');tx(w,40,28,'二乗誤差の合計の平均','s','start');
el('line',{x1:40,x2:346,y1:S.V(10),y2:S.V(10),'class':'la','stroke-width':3},w);tx(w,346,S.V(10)-9,'そのまま：いつも10','A b','end');
var pt=[];for(i=0;i<=60;i++){var m=i/15;pt.push([S.U(m),S.V(S.R(m))])}S.pt=pt;
S.cv=el('path',{'class':'ld',fill:'none','stroke-width':3.5},w);S.cd=el('circle',{r:7,'class':'fd'},w);S.gn=el('line',{'class':'ld','stroke-width':2,'stroke-dasharray':'4 4'},w);S.ct=tx(w,0,0,'','D h','start');
S.cl=tx(w,346,176,'一律に割り引く','D b','end');
// 場面5：1件だけ大当たり（標準誤差3.5個ぶん）
var e=S.e=el('g',{},svg),tot=S.R(3.5/Math.sqrt(10));S.h=[2.92];for(i=0;i<9;i++)S.h.push((tot-2.92)/9);S.tot=tot;
el('line',{x1:20,x2:340,y1:206,y2:206,'class':'li','stroke-width':1.5},e);tx(e,20,28,'1件ごとの二乗誤差の平均（枠：割り引く前は 1）','s','start');tx(e,180,250,'大当たりの真の効果は、標準誤差3.5個ぶん','s');
S.bs=S.h.map(function(h,i){var x=26+31.5*i;el('rect',{x:x,y:158,width:24,height:48,'class':'fa la','fill-opacity':.18,'stroke-width':1.5},e);return el('rect',{x:x,width:24,'class':'fd','fill-opacity':.7},e)});
tx(e,38,226,'大当たり','b');tx(e,212,226,'残り9件は効果 0','b');S.b1=tx(e,58,0,'','D h','start');S.b2=tx(e,212,146,'','b');
S.et=tx(e,180,280,'','D h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},X=S.X,i;
op(S.g,1-s(t,14.4,14.8));op(S.nm,1-s(t,9.7,10.1));op(S.k1,s(t,.8,1.2));op(S.k2,s(t,0,.4));
var q=1-s(t,5.2,5.6);op(S.gs,s(t,3.4,3.9)*q);op(S.ht,s(t,2.4,2.9)*q);[S.hr,S.hl].forEach(function(a,i){var d=i?-1:1;a.set(180+d*150,262,180+d*(150-60*s(t,2.4,3.2)),262);op(a.g,s(t,2.4,2.6)*q)});
// 1回目はゆっくり縮め、その後は何度もやり直す
var n=t<10.2?0:Math.min(39,1+Math.floor((t-10.2)/.075)),w=S.wd[t>13.2?0:n],k=t<10.2?s(t,6.6,8.8):1,m=1+(w.k-1)*k,sum=0;
if(t<15)S.r.forEach(function(r,i){var x=w.x[i],v=m*x,a=S.th[i],on=s(t,.8+.1*i,1.1+.1*i);sum+=(v-a)*(v-a);
 r.c.setAttribute('cx',V(X(v)));r.c.setAttribute('class',k>0?'fd':'fa');r.g.setAttribute('cx',V(X(x)));op(r.c,on);op(r.g,k>0?1:0);op(r.t,s(t,.1,.6));
 r.e.setAttribute('x1',V(X(a)));r.e.setAttribute('x2',V(X(v)));r.e.setAttribute('class',k>0?'ld':'la');op(r.e,.55*s(t,5.5,6)) });
S.kt.textContent='倍率 '+m.toFixed(2);op(S.kt,s(t,5.7,6.1));
var c=t<10.2?0:Math.round(1+999*Math.pow(s(t,10.2,13.2),2));
S.sm.textContent=c?'平均 '+(S.ma[c]/c).toFixed(1)+' → '+(S.mb[c]/c).toFixed(1):'二乗誤差の合計 '+sum.toFixed(1);S.sm.setAttribute('class',k>0?'D h':'A h');op(S.sm,s(t,5.7,6.1));
S.cn.textContent=c?c+'回くり返す':'1回目';op(S.cn,s(t,5.7,6.1));op(S.un,s(t,5.7,6.1));
// 三角形
op(S.c,H.io(t,14.8,15.3,20.6,21));var a=s(t,15.5,16.4),z=1-.5*s(t,17.2,19.2);S.ax.set(60,214,60+170*a,214-170*a);op(S.xl,s(t,16,16.5));
var px=60+170*z,py=214-170*z,u=s(t,16.8,17.2);S.ad.set(60,214,px,py);op(S.ad.g,u);S.ds.setAttribute('x2',V(px));S.ds.setAttribute('y2',V(py));op(S.ds,u);
S.tl.setAttribute('x',V(px-14));S.tl.setAttribute('y',V(py-4));op(S.tl,s(t,18.8,19.3));op(S.xl,s(t,16,16.5));
S.dn.textContent='θ までの距離 '+(100*Math.hypot(170*(z-1),170*z)/170).toFixed(0)+'%';op(S.dn,u);
// 曲線
op(S.w,H.io(t,21,21.5,27,27.4));m=4*s(t,22,25.4);var R=S.R(m),ux=S.U(m),uy=S.V(R),d='';
if(t>20.5&&t<27.6){for(i=0;i<S.pt.length&&S.pt[i][0]<ux;i++)d+=(d?'L':'M')+V(S.pt[i][0])+','+V(S.pt[i][1]);S.cv.setAttribute('d',(d?d+'L':'M')+V(ux)+','+V(uy))}
S.cd.setAttribute('cx',V(ux));S.cd.setAttribute('cy',V(uy));S.gn.setAttribute('x1',V(ux));S.gn.setAttribute('x2',V(ux));S.gn.setAttribute('y1',S.V(10));S.gn.setAttribute('y2',V(uy));
S.ct.textContent=R.toFixed(1);S.ct.setAttribute('x',V(Math.min(ux+10,310)));S.ct.setAttribute('y',V(uy+24));op(S.cl,s(t,25.2,25.7));
// 棒
op(S.e,s(t,27.4,27.9));m=s(t,28.8,30.8);var T=0;S.bs.forEach(function(b,i){var h=1+(S.h[i]-1)*m;T+=h;b.setAttribute('height',V(48*h));b.setAttribute('y',V(206-48*h))});
S.b1.textContent=(1+(S.h[0]-1)*m).toFixed(1);S.b1.setAttribute('y',V(206-48*(1+(S.h[0]-1)*m)+18));op(S.b1,s(m,.35,.6));S.b2.textContent='1件あたり '+(1+(S.h[1]-1)*m).toFixed(1);
S.et.textContent='合計の平均 10.0 → '+T.toFixed(1)}});
/* aria: 約34秒のアニメーション。40店舗のCVRの散らばりは偶然だけより広く、残りの実力差から事前分布が決まる。それは200人中6人の実績と同じ重さで、全店に足すと、100人中6人のA店は6.0%から4.0%へ、1000人中45人のB店は4.5%から4.25%へ動き、1位が入れ替わる。 */
Teaser.start({day:216,bounds:[0,5,14,22,29,34],gate:4.6,
captions:[
'CVRで1位の店を表彰する。<span class="A">A店</span>は100人中6人、<span class="B">B店</span>は1000人中45人。<b>1位はどちら？</b>',
'40店舗の散らばりは、<b>偶然だけ</b>より広い。余った分が実力差。ここから<span class="D">事前分布</span>が決まる。',
'<span class="D">事前分布</span>は「200人中6人」の実績と同じ重さ。全店に足すと<span class="A">A店</span>が大きく動き、<span class="B">B店</span>が1位。',
'生の1位は、平均すると<b>真のCVR</b>が見かけよりずっと低い。<span class="D">事前分布</span>が合えば、<span class="D">縮めた1位</span>はずれない。',
'<span class="D">事前分布</span>は、並んだデータ自身が教える。<b>人数の少ない店ほど、平均へ戻る割合が大きい。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 場面1・3：2店舗のCVRを横軸に
var X=S.X=function(v){return 40+75*(v-2.5)},R=S.R=[72,156];
var g=S.g=el('g',{},svg);
el('path',{d:'M'+X(3)+',34V206','class':'li','stroke-width':1.6,'stroke-dasharray':'4 4'},g);tx(g,X(3),24,'全店の平均','s');
el('path',{d:'M50,206H350','class':'li','stroke-width':1.2},g);[3,4,5,6].forEach(function(v){tx(g,X(v),222,v+'%','s')});
S.gh=[6,4.5].map(function(v,k){return el('circle',{cx:X(v),cy:R[k],r:9,fill:'none','class':'l'+'ab'[k],'stroke-width':1.6,'stroke-dasharray':'3 3'},g)});
S.tr=[0,1].map(function(k){return el('path',{'class':'l'+'ab'[k],'stroke-width':2.5},g)});
S.d=[0,1].map(function(k){return el('circle',{cy:R[k],r:9,'class':'f'+'ab'[k]},g)});
S.v=[0,1].map(function(k){return tx(g,0,R[k]-17,'','AB'[k]+' h')});
S.rk=[0,1].map(function(k){tx(g,8,R[k]+5,'AB'[k]+'店','AB'[k]+' b','start');return tx(g,8,R[k]+25,'1位','b','start')});
S.q=el('g',{},g);tx(S.q,X(6)-20,R[0]+30,'100人中 6人','s');tx(S.q,X(4.5),R[1]+30,'1000人中 45人','s');S.qq=tx(S.q,180,264,'表彰するのは？','h');
var K=S.K=.13;S.b=el('g',{},g);
S.add=[100,1000].map(function(n,k){var y=R[k]+17;el('rect',{x:90,y:y,width:n*K,height:12,'class':'f'+'ab'[k],'fill-opacity':.45},S.b);
 return{n:n,r:el('rect',{x:90+n*K,y:y,height:12,'class':'fd'},S.b),t:tx(S.b,0,y+11,'','s','start')}});
S.kt=tx(S.b,180,258,'','D h');tx(S.b,180,282,'全店に足す実績（Beta(6,194) と同じ重さ）','s');
// 場面2：先月の40店舗（各1000人）の成約数。平均3%、標準偏差1.32pt
var C=[8,11,12,14,15,16,17,18,19,20,21,22,22,23,24,25,26,26,27,28,29,30,30,31,32,33,34,35,36,37,38,40,41,43,44,46,49,53,58,67];
var g2=S.g2=el('g',{},svg),W=S.W=function(v){return 23+46*v},P=11.6;
S.pf=el('path',{'class':'fd','fill-opacity':.28},g2);
el('path',{d:'M20,250H350','class':'li','stroke-width':1.2},g2);[0,1,2,3,4,5,6,7].forEach(function(v){tx(g2,W(v),267,v+'%','s')});
tx(g2,350,286,'先月のCVR（各店1000人）','s','end');
var r=H.rng(5),pile={};S.p=[];
C.forEach(function(c,i){var b=Math.floor(c/5),n=pile[b]=(pile[b]||0)+1;S.p.push({x:W(.5*b+.25),y:250-P*(n-.5),o:r()*2.2,e:el('circle',{r:5.1,style:'fill:var(--sub)'},g2)})});
// 平均3、標準偏差 s のガンマ分布で、40店ぶんの山の高さを描く
S.hump=function(s){var k=9/s/s,q=3/k,m=(k-1)*q,z=0,f=function(v){return v<=0?0:Math.exp((k-1)*Math.log(v/m)-(v-m)/q)};for(var j=1;j<=160;j++)z+=f(j*.05)*.05;
 return H.curve(function(x){return 250-40*.5*P*f((x-23)/46)/z},23,350,110)};
S.pf.setAttribute('d',S.hump(1.2)+'V250H23z');
S.cv=el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':2.6},g2);S.pl=el('path',{d:S.hump(1.2),fill:'none','class':'ld','stroke-width':2.6},g2);
S.t1=tx(g2,350,28,'実際の標準偏差 1.32pt','b','end');S.t2=tx(g2,350,52,'偶然だけなら 0.54pt','b','end');
S.t3=el('g',{},g2);tx(S.t3,350,80,'合うまで実力差を足すと','','end');S.t4=tx(S.t3,350,106,'','D h','end');
S.t6=tx(g2,350,125,'1.32² ≈ 0.54²＋1.20²','s','end');S.t5=tx(g2,350,149,'事前分布 Beta(6,194)','D b','end');
// 場面4：40店舗のシミュレーション（本文の値）
var g4=S.g4=el('g',{},svg),Y=S.Y=function(v){return 246-28*(v-2)};
el('path',{d:'M20,'+Y(3)+'H350','class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g4);tx(g4,180,Y(3)-7,'平均3%','s');
tx(g4,95,24,'生のCVRで1位','b');tx(g4,265,24,'縮めた推定で1位','D b');
el('circle',{cx:95,cy:Y(8.4),r:10,style:'fill:var(--sub)'},g4);tx(g4,112,Y(8.4)+6,'見かけ 8.4%','','start');
S.a4=H.arrow(g4,'i');S.a4.g.lastChild.setAttribute('style','fill:var(--sub)');
S.m4=el('circle',{cx:95,r:10,style:'fill:var(--ink)'},g4);S.n4=tx(g4,95,Y(4.7)+31,'真は 4.7%','h');
S.m5=el('circle',{cx:265,cy:Y(5.4),r:10,'class':'fd'},g4);tx(g4,265,Y(5.4)-18,'推定 5.4%','D');S.n5=tx(g4,265,Y(5.4)+34,'真も 5.4%','h');S.r5=el('circle',{cx:265,cy:Y(5.4),r:14.5,fill:'none',style:'stroke:var(--ink)','stroke-width':2.5},g4);
tx(g4,180,284,'Beta(6,194) から作った40店舗（50〜1000人）での平均','s');
// 場面5：丸の面積＝人数
var e=S.e=el('g',{},svg),V=S.V=function(v){return 226-31*v};tx(e,12,24,'点線の丸：生のCVR','s','start');
el('path',{d:'M20,'+V(3)+'H350','class':'li','stroke-width':1.6,'stroke-dasharray':'4 4'},e);tx(e,350,V(3)+17,'平均3%','s','end');
S.s=[[75,0,2.4,50,'C店','b','li','4/5'],[180,6,4,100,'A店','A b','la','2/3'],[285,4.5,4.25,1000,'B店','B b','lb','1/6']].map(function(s){var q=.5*Math.sqrt(s[3]),c=s[6].slice(1);
 el('circle',{cx:s[0],cy:V(s[1]),r:q,fill:'none','class':s[6],'stroke-width':1.6,'stroke-dasharray':'3 3'},e);
 var l=el('path',{'class':s[6],'stroke-width':1.6},e),d=el('circle',{cx:s[0],r:q,'class':'fd'},e);
 tx(e,s[0],256,s[4]+' '+s[3]+'人',s[5]);var a=tx(e,s[0]+q+7,V(s[2])+5,s[2]+(s[2]==4?'.0':'')+'%','D b','start'),b=tx(e,s[0],278,s[7]+' だけ戻る','s');return{x:s[0],a:V(s[1]),b:V(s[2]),l:l,d:d,t:a,u:b}});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X;
op(S.g,1-s(t,5,5.5)+s(t,14.1,14.6)*(1-s(t,21.6,22.1)));
op(S.q,1-s(t,5.3,5.6));op(S.qq,s(t,2,2.7));op(S.b,s(t,14.1,14.6));
var k=200*s(t,15.4,19.4),e=[(6+.03*k)/(100+k)*100,(45+.03*k)/(1000+k)*100],B=e[1]>e[0];
[0,1].forEach(function(j){var x=X(e[j]),x0=X([6,4.5][j]);S.d[j].setAttribute('cx',x.toFixed(1));S.v[j].setAttribute('x',x.toFixed(1));S.v[j].textContent=(k<.5?e[j].toFixed(1):e[j].toFixed(2))+'%';
 S.tr[j].setAttribute('d','M'+x0+','+S.R[j]+'H'+x.toFixed(1));op(S.gh[j],k>0?1:0);op(S.rk[j],t>14&&j==B?1:0);
 var a=S.add[j];a.r.setAttribute('width',(k*S.K).toFixed(1));a.t.setAttribute('x',(97+(a.n+k)*S.K).toFixed(1));a.t.textContent=a.n+'人'+(k>=1?'＋'+Math.round(k)+'人':'')});
S.kt.textContent='仮の実績 '+Math.round(k)+'人中 '+(k>199.9?'6':(.03*k).toFixed(1))+'人';
// 40店舗が積もり、山の幅を合わせる
op(S.g2,io(t,5.4,5.9,13.6,14));
S.p.forEach(function(p){var a=5.8+p.o*.7,v=Math.max(0,Math.min(1,(t-a)/.8));p.e.setAttribute('cx',p.x);p.e.setAttribute('cy',(20+(p.y-20)*v*v).toFixed(1));op(p.e,Math.min(1,v*4)*(1-.45*s(t,11.8,12.4)))});
op(S.t1,s(t,7.7,8.1));op(S.t2,s(t,8.3,8.7));op(S.t3,s(t,9.3,9.7));
var w=1.2045*s(t,9.6,11.6);S.cv.setAttribute('d',S.hump(Math.sqrt(.2916+w*w)));op(S.cv,s(t,8.3,8.7)*(1-.7*s(t,11.9,12.4)));S.t4.textContent=w.toFixed(2)+'pt';
op(S.pf,s(t,11.9,12.5));op(S.pl,s(t,11.9,12.5));op(S.t5,s(t,12,12.6));op(S.t6,s(t,11.6,12));
// 選んだ1位の真の値
op(S.g4,io(t,22.1,22.6,28.6,29));var f=s(t,24,25.6),Y=S.Y,y=Y(8.4-3.7*f);
S.m4.setAttribute('cy',y.toFixed(1));op(S.m4,s(t,23.7,24));S.a4.set(95,Y(8.4)+12,95,Math.max(Y(8.4)+12.1,y-13));op(S.a4.g,s(t,24.2,24.5));op(S.n4,s(t,25.5,26));op(S.r5,s(t,25.9,26.4));op(S.n5,s(t,25.9,26.4));
// まとめ
op(S.e,s(t,29.1,29.6));S.s.forEach(function(p,i){var v=s(t,30+.3*i,31.4+.3*i),y=p.a+(p.b-p.a)*v;p.d.setAttribute('cy',y.toFixed(1));p.l.setAttribute('d','M'+p.x+','+p.a+'V'+y.toFixed(1));op(p.t,s(v,.8,1));op(p.u,s(v,.8,1))})}});
/* aria: 約34秒のアニメーション。5市の効果から推定した都市差は0だが、都市差1ポイントでも尤度は最大の61%ある。本当の都市差が1ポイントの実験を100回くり返すと26回は0と推定される。都市差を1つに決めず、ありえる値で平均すると、A市の効果は2.0から2.8になり、範囲も1.2〜4.7に広がる。 */
Teaser.start({day:217,bounds:[0,5,14,21,29.5,34],gate:4.6,
captions:[
'施策の効果を5市で測ると、<span class="D">都市差 τ</span> の推定はちょうど0。「どの市も同じ +2.0±0.9」と報告してよい？',
'<span class="D">都市差</span>を0から増やすと、各市の推定は平均から離れていく。1ポイントでも、尤度は最大の61%ある。',
'本当は<span class="D">都市差</span>が1ポイントあっても、5市だけの推定は<b>4回に1回ほど0</b>になる。',
'<span class="D">τ</span> を0に決めず、ありえる値すべてで平均する（階層ベイズ）。<span class="A">A市</span>の推定は+2.8、範囲は広がる。',
'<b>「0と推定された」</b>と<b>「0と分かった」</b>は別。<span class="D">都市差</span>の不確かさも、答えの幅に入れる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var Y=S.Y=[3.3,2.4,2,1.5,.8],s2=S.s2=3.54,X=S.X=function(v){return 56+54*v},R=function(j){return 34+20*j};
var L=S.L=function(t){var v=1+t*t;return Math.exp(-s2/2/v+s2/2)/v/v}; // τ=0 を1とした周辺尤度
// 場面1・2：5市の測定値と、都市差 τ のときの推定
var g=S.g=el('g',{},svg);
S.bd=el('rect',{x:X(2-1.96*Math.sqrt(.2)),y:22,width:54*3.92*Math.sqrt(.2),height:104,rx:4,style:'fill:var(--mk)','fill-opacity':.7},g);
el('path',{d:'M50,130H350','class':'li','stroke-width':1.2},g);[0,1,2,3,4,5].forEach(function(v){tx(g,X(v),146,v?'+'+v:'0','s')});
S.bar=el('g',{},g);S.ln=[];S.pt=[];
Y.forEach(function(y,j){var c=j?'li':'la';tx(g,8,R(j)+5,'ABCDE'[j]+'市',j?'':'A b','start');
 el('path',{d:'M'+X(y-1)+','+R(j)+'H'+X(y+1),'class':c,'stroke-width':2},S.bar);
 el('circle',{cx:X(y),cy:R(j),r:6.5,fill:'none','class':c,'stroke-width':1.6},g);
 S.ln.push(el('path',{'class':c,'stroke-width':1.6},g));S.pt.push(el('circle',{cy:R(j),r:6.5,'class':'f'+(j?'':'a'),style:j?'fill:var(--sub)':''},g))});
S.q=el('g',{},g);tx(S.q,350,17,'効果（ポイント、棒は±標準誤差）','s','end');S.q1=tx(S.q,180,190,'都市差 τ の推定 ＝ 0','D h');S.q2=tx(S.q,180,228,'どの市も +2.0±0.9 ？','h');
// 尤度の山とつまみ
var U=S.U=function(t){return 56+72*t},V=S.V=function(l){return 262-78*l};
var m=S.m=el('g',{},g);
el('path',{d:'M56,262'+H.curve(function(x){return V(L((x-56)/72))},56,350,90).replace('M','L')+'V262z','class':'fd ld','fill-opacity':.2,'stroke-width':2.5},m);
el('path',{d:'M50,262H350','class':'li','stroke-width':1.2},m);[0,1,2,3,4].forEach(function(v){tx(m,U(v),278,''+v,'s')});
tx(m,350,295,'都市差 τ（ポイント）','s','end');tx(m,8,180,'尤度','s','start');
S.dl=el('path',{'class':'ld','stroke-width':2.5},m);S.dp=el('circle',{r:8,'class':'fd'},m);
S.t1=tx(m,350,188,'','D h','end');S.t2=tx(m,350,212,'','b','end');
// 場面3：本当の τ=1 の世界を100回。S/2 はカイ二乗（自由度4）の100等分点
var w=S.w=el('g',{},svg),Z=S.Z=function(t){return 62+104*t},P=6.7,r=H.rng(11),pile={};S.b=[];
function q4(p){var a=0,b=40;for(var k=0;k<40;k++){var c=(a+b)/2;1-Math.exp(-c/2)*(1+c/2)<p?a=c:b=c}return a}
el('path',{d:'M40,252H350','class':'li','stroke-width':1.2},w);[0,.5,1,1.5,2,2.5].forEach(function(v){tx(w,Z(v),269,''+v,'s')});
tx(w,350,289,'5市から推定した都市差（標準誤差は各市1）','s','end');
el('path',{d:'M'+Z(1)+',92V252','class':'ld','stroke-width':2,'stroke-dasharray':'5 4'},w);tx(w,Z(1),82,'本当の都市差 1','D b');
for(i=0;i<100;i++){var t=Math.sqrt(Math.max(0,q4((i+.5)/100)/2-1)),k=t?Math.ceil(t/.125):0,n=pile[k]=(pile[k]||0)+1;
 S.b.push({z:!t,o:r(),x:t?Z(.125*k-.0625):Z(0),y:252-P*(n-.5),e:el('circle',{r:3.1,'class':t?'':'fd',style:t?'fill:var(--sub)':''},w)})}
S.b.sort(function(a,b){return a.o-b.o});
S.n1=tx(w,350,28,'','D h','end');S.n2=tx(w,350,50,'','','end');
// 場面4：A市の効果。B=1/(1+τ²) の事後密度は e^(−uB) に比例
var a=S.a=el('g',{},svg),u=s2/2,N=S.N=40,G=[],J=S.J=70;
var nd=S.nd=function(x,b){var m=2+1.3*(1-b),v=1-.8*b;return Math.exp(-(x-m)*(x-m)/2/v)/Math.sqrt(2*Math.PI*v)};
S.B=function(q){return -Math.log(q*(1-Math.exp(-u))+Math.exp(-u))/u};
S.path=function(f){var d='';for(var j=0;j<=J;j++)d+=(j?'L':'M')+(56+j*294/J).toFixed(1)+','+(188-150*f(j)).toFixed(1);return d};S.vx=function(j){return j*294/J/54};
var acc=[];for(i=0;i<=J;i++)acc.push(0);S.mix=[S.path(function(){return 0})+'z'];
for(i=0;i<N;i++){var b=S.B((i+.5)/N);for(var j=0;j<=J;j++)acc[j]+=nd(S.vx(j),b)/N;S.mix.push(S.path(function(j){return acc[j]})+'V188H56z')}
S.mx=el('path',{'class':'fa la','fill-opacity':.28,'stroke-width':2.5},a);
S.z0=el('path',{d:S.path(function(j){return nd(S.vx(j),1)}),fill:'none','class':'li','stroke-width':2,'stroke-dasharray':'5 4'},a);
S.co=el('path',{fill:'none','class':'ld','stroke-width':2.5},a);
el('path',{d:'M50,188H350','class':'li','stroke-width':1.2},a);[0,1,2,3,4,5].forEach(function(v){tx(a,X(v),204,v?'+'+v:'0','s')});
tx(a,8,20,'A市の効果','A b','start');S.ct=tx(a,350,60,'','D h','end');tx(a,350,82,'の場合を重ねる','D b','end');
function ci(p,y,l,h,c,s){el('path',{d:'M'+X(l)+','+y+'H'+X(h),'class':'l'+c,'stroke-width':5,'stroke-linecap':'round'},p);tx(p,8,y+5,s,c=='a'?'A b':'b','start')}
S.c0=el('g',{},a);ci(S.c0,232,2-1.96*Math.sqrt(.2),2+1.96*Math.sqrt(.2),'i','τ＝0');tx(S.c0,350,237,'+2.0±0.9','b','end');
S.c1=el('g',{},a);ci(S.c1,262,1.18,4.73,'a','平均');tx(S.c1,X(2.83),253,'+2.8（1.2〜4.7）','A b');
tx(a,350,291,'95%の範囲。τ² に一様な事前分布','s','end');
// 場面5
var e=S.e=el('g',{},svg);
S.e1=el('g',{},e);S.e2=el('g',{},e);
tx(S.e1,88,30,'0と推定された','b');tx(S.e2,274,30,'0と分かった','b');S.ne=tx(e,181,110,'≠','h');
el('path',{d:'M30,160'+H.curve(function(x){return 160-96*L((x-30)/34)},30,148,50).replace('M','L')+'V160z','class':'fd ld','fill-opacity':.25,'stroke-width':2.5},S.e1);
el('path',{d:'M224,60V160','class':'ld','stroke-width':6},S.e2);
[[24,152,88],[214,334,274]].forEach(function(v,k){var p=k?S.e2:S.e1;el('path',{d:'M'+v[0]+',160H'+v[1],'class':'li','stroke-width':1.2},p);tx(p,k?224:30,177,'0','s');tx(p,v[1],177,'τ','D b','end')});
S.e3=el('g',{},e);S.gb=el('path',{'class':'la','stroke-width':6,'stroke-linecap':'round'},S.e3);S.gt=tx(S.e3,20,222,'A市 +2.8','A h','start');tx(S.e3,20,276,'1.2〜4.7','A b','start');
S.e4=el('g',{},e);el('path',{d:'M'+(230)+',246H'+(230+30*1.754),'class':'li','stroke-width':6,'stroke-linecap':'round'},S.e4);tx(S.e4,226,222,'+2.0','h','start');tx(S.e4,226,276,'1.1〜2.9','b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X;
op(S.g,1-s(t,13.5,14));op(S.q,1-s(t,5,5.5));op(S.q1,s(t,1.2,1.8));op(S.q2,s(t,2.6,3.2));op(S.bd,s(t,2.6,3.2)*(1-s(t,5,5.5)));op(S.bar,1-s(t,5,5.5));op(S.m,s(t,5.5,6.1));
var u=4*s(t,6.6,9.8)-3*s(t,10.4,12.2),B=1/(1+u*u),l=S.L(u),x=S.U(u),y=S.V(l);
S.Y.forEach(function(v,j){var c=2+(1-B)*(v-2);S.pt[j].setAttribute('cx',X(c).toFixed(1));op(S.pt[j],s(t,5.5,6.1));S.ln[j].setAttribute('d','M'+X(v)+','+(34+20*j)+'H'+X(c).toFixed(1));op(S.ln[j],s(t,5.5,6.1)*.5)});
S.dl.setAttribute('d','M'+x.toFixed(1)+',262V'+y.toFixed(1));S.dp.setAttribute('cx',x.toFixed(1));S.dp.setAttribute('cy',y.toFixed(1));
S.t1.textContent='都市差 '+u.toFixed(1);S.t2.textContent='尤度は最大の '+Math.round(100*l)+'%';
// 100回の推定
op(S.w,io(t,13.9,14.4,20.6,21));var n=0,k=0;
S.b.forEach(function(p,i){var v=Math.max(0,Math.min(1,(t-14.5-i*.038)/.7));if(v>=1){k++;if(p.z)n++}p.e.setAttribute('cx',(S.Z(1)+(p.x-S.Z(1))*Math.min(1,v*1.6)).toFixed(1));p.e.setAttribute('cy',(100+(p.y-100)*v*v).toFixed(1));op(p.e,Math.min(1,v*5))});
S.n1.textContent='0 と推定 '+n+'回';S.n2.textContent=k+'回くり返したうち';
// τ で平均する
op(S.a,io(t,21,21.5,29.1,29.5));var q=s(t,22.8,26.6),c=Math.round(q*S.N),b=S.B(Math.min(.985,q)),T=Math.sqrt(Math.max(0,1/b-1));
S.mx.setAttribute('d',S.mix[c]);op(S.mx,c?1:0);S.co.setAttribute('d',S.path(function(j){return S.nd(S.vx(j),b)}));op(S.co,1-s(t,26.6,27.1));op(S.ct.nextSibling,1-s(t,26.6,27.1));op(S.ct,1-s(t,26.6,27.1));
S.ct.textContent='τ ＝ '+T.toFixed(1);op(S.c0,s(t,21.8,22.3));op(S.c1,s(t,26.9,27.5));op(S.z0,1);
// まとめ
op(S.e,s(t,29.5,30));op(S.e2,s(t,31.5,32));op(S.ne,s(t,31.5,32));op(S.e4,s(t,31.8,32.3));op(S.e3,s(t,30.3,30.8));
S.gb.setAttribute('d','M24,246H'+(24+30*3.55*s(t,30.5,31.5)).toFixed(1))}});
/* aria: 約34秒のアニメーション。20台の検知時刻から障害の発生時刻を推定する実験を1000回くり返すと、最初と最後の中点を使う推定は、全台の平均を使う推定の約半分のずれに収まる。60分の窓が全員を覆える範囲だけが発生時刻の候補で、中点はその真ん中になる。 */
Teaser.start({day:218,bounds:[0,5.6,14.4,22.8,30,34.4],gate:5.2,
captions:[
'障害の発生から60分以内に、20台がばらばらに検知した。<span class="A">検知時刻</span>から、発生時刻をどう推定する？',
'発生時刻を決めて1000回試す。18台を捨てた<span class="D">中点</span>のほうが、<span class="B">平均</span>より<b>真の時刻の近くに集まる</b>。',
'<span class="A">全20台</span>を覆える60分の窓。その左端が発生時刻の候補で、<span class="D">候補の真ん中</span>が中点−30分。',
'時計を1時間ずらすと、答えも1時間ずれる。そんな<b>同変</b>な推定だけで比べる。「必ず14時」は失格。',
'遅れが一様分布のとき、同変な推定の中で最良は、<span class="D">ありうる範囲の重心</span>。それが<span class="D">中点</span>だった。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 検知時刻（14時からの分）。最初 5、最後 62、平均 36.5
var D=S.D=[5,8,12,16,19,24,27,31,34,38,41,43,46,49,51,53,55,57,59,62];
var X=S.X=function(m){return 20+4.7*m};
var ax=function(p,y,a,b){return el('line',{x1:a,x2:b,y1:y,y2:y,'class':'li','stroke-width':1.3},p)};
// 場面1
var q=S.q=el('g',{},svg);ax(q,70,12,348);S.qd=D.map(function(m){return el('circle',{cx:X(m),cy:70,r:5,'class':'fa'},q)});
tx(q,X(5),98,'14:05','A b');tx(q,X(62),98,'15:02','A b');tx(q,180,26,'20台の検知時刻','A b');tx(q,180,46,'発生からの遅れは0〜60分の一様分布','s');
S.o=[['20台の平均 − 30分','全台の記録を使う','B b'],['最初と最後の中点 − 30分','残り18台の記録は捨てる','D b']].map(function(r,k){var g=el('g',{},q);
 el('rect',{x:50,y:122+64*k,width:260,height:52,rx:9,style:'fill:var(--line)','fill-opacity':.6},g);tx(g,180,144+64*k,r[0],r[2]);tx(g,180,164+64*k,r[1],'s');return g});
S.qm=tx(q,180,284,'真の発生時刻に近いのは、どちら？','b');
// 場面2：1000回の実験（種23。標準偏差 3.9 と 2.0、3分以内 56% と 88%）
var g=S.g=el('g',{},svg),r=H.rng(23);S.M=1000;S.dl=[];S.e1=[];S.e2=[];
for(i=0;i<S.M;i++){var a=[],s=0,l=99,h=0;for(j=0;j<20;j++){var u=60*r();if(i<60)a.push(u);s+=u;l=Math.min(l,u);h=Math.max(h,u)}if(i<60)S.dl.push(a);S.e1.push(s/20-30);S.e2.push((l+h)/2-30)}
tx(g,10,22,'1回の検知（20台）','A b','start');ax(g,48,30,330);S.gd=[];for(j=0;j<20;j++)S.gd.push(el('circle',{cy:48,r:4,'class':'fa','fill-opacity':.75},g));
S.t1=el('path',{'class':'fb'},g);S.t2=el('path',{'class':'fd'},g);
S.zl=el('path',{d:'M165,68L115,92M195,68L245,92',fill:'none','class':'li','stroke-width':1,'stroke-dasharray':'3 3'},g);
S.h=[['b','平均 − 30分','B b',166],['d','中点 − 30分','D b',262]].map(function(c){var o={y:c[3]};o.p=el('path',{'class':'f'+c[0],'fill-opacity':.7},g);ax(g,c[3],20,340);
 tx(g,8,c[3]-44,c[1],c[2],'start');o.t=tx(g,352,c[3]-44,'',c[2],'end');o.u=tx(g,352,c[3]-25,'','','end');return o});
el('line',{x1:180,x2:180,y1:92,y2:262,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
[[-10,'−10分'],[-5,'−5分'],[0,'真の時刻'],[5,'＋5分'],[10,'＋10分']].forEach(function(k){tx(g,180+13*k[0],278,k[1],k[0]?'s':'b')});S.n=tx(g,352,22,'','b','end');
// 場面3：60分の窓を動かす
var c=S.c=el('g',{},svg),Z=S.Z=function(m){return 32+43*m};
S.w=el('rect',{y:44,width:282,height:42,rx:4,'class':'fd ld','fill-opacity':.16,'stroke-width':2.5},c);ax(c,65,8,352);
S.cd=D.map(function(m,k){return el('circle',{cx:X(m),cy:65,r:k%19?4.5:6.5,'class':'fa'},c)});
S.st=tx(c,180,28,'','b');tx(c,X(5),106,'最初 14:05','A b');tx(c,X(62)-6,106,'最後 15:02','A b');
tx(c,8,142,'窓の左端＝発生時刻の候補（拡大）','','start');ax(c,204,20,346);
[0,2,5,7].forEach(function(m){el('line',{x1:Z(m),x2:Z(m),y1:204,y2:209,'class':'li','stroke-width':1.3},c);tx(c,Z(m),223,'14:0'+m,'s')});
S.bx=el('rect',{x:Z(2),y:172,height:32,'class':'fd','fill-opacity':.35},c);
S.pt=el('path',{d:'M0,204l-8,14h16z','class':'fd'},c);S.pt.setAttribute('d','M0,170l-7,-13h14z');
S.cc=el('g',{},c);el('circle',{cx:Z(3.5),cy:204,r:7,'class':'fd'},S.cc);tx(S.cc,Z(3.5),249,'14時3分30秒','D h');
S.cm=el('g',{},c);el('line',{x1:Z(6.5),x2:Z(6.5),y1:172,y2:204,'class':'lb','stroke-width':4},S.cm);tx(S.cm,352,166,'平均−30分','B b','end');tx(S.cm,180,282,'平均−30分は、最初の検知14:05より後になってしまう','');
// 場面4：時計を1時間ずらす
var e=S.e=el('g',{},svg),T=S.T=function(m){return 118+80*m/60};
[0,1,2].forEach(function(k){el('line',{x1:T(60*k),x2:T(60*k),y1:44,y2:244,style:'stroke:var(--line)','stroke-width':1.5},e);tx(e,T(60*k),34,(14+k)+'時','s')});
S.cl=tx(e,8,34,'','b','start');
S.ed=D.map(function(){return el('circle',{cy:72,r:3.6,'class':'fa','fill-opacity':.8},e)});tx(e,8,77,'検知時刻','A b','start');
S.er=[['中点−30分','D b','fd',3.5,122],['平均−30分','B b','fb',6.5,166],['必ず14時','b','',0,224]].map(function(o,k){tx(e,8,o[4]+5,o[0],o[1],'start');
 var u={m:o[3],a:el('line',{y1:o[4],y2:o[4],'class':k==2?'li':'l'+o[2][1],'stroke-width':3,'stroke-dasharray':'2 4'},e),g:el('circle',{cx:T(o[3]),cy:o[4],r:6.5,'fill-opacity':.25,'class':o[2],style:k==2?'fill:var(--sub)':''},e),c:el('circle',{cy:o[4],r:7.5,'class':o[2],style:k==2?'fill:var(--sub)':''},e)};
 u.t=tx(e,352,o[4]+5,'',o[1],'end');return u});
el('line',{x1:8,x2:352,y1:195,y2:195,style:'stroke:var(--line)','stroke-width':1.5},e);
S.ok=tx(e,180,268,'上の2つは、データと同じだけ動く → 同変','b');S.ng=tx(e,180,290,'「必ず14時」は動かない → 候補から外す','');
// まとめ：ずれの密度。中点は (n/w)(1−2|d|/w)^(n−1)、平均は正規近似
var z=S.z=el('g',{},svg),y0=196,W=function(x){return (x-180)/13};
el('path',{d:H.curve(function(x){return y0-480*Math.exp(-W(x)*W(x)/30)/3.873/2.5066},20,340,80)+'V'+y0+'H20z','class':'fb lb','fill-opacity':.18,'stroke-width':2.8},z);
el('path',{d:H.curve(function(x){return y0-480/3*Math.pow(1-Math.abs(W(x))/30,19)},20,340,160)+'V'+y0+'H20z','class':'fd ld','fill-opacity':.25,'stroke-width':2.8},z);
el('line',{x1:180,x2:180,y1:24,y2:y0,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},z);tx(z,180,216,'真の時刻','b');
tx(z,216,58,'中点−30分','D b','start');tx(z,216,84,'±2.0分','D h','start');tx(z,250,128,'平均−30分','B b','start');tx(z,250,154,'±3.9分','B h','start');
tx(z,20,216,'± は標準偏差','s','start');
tx(z,180,250,'重心 ＝ 平らな事前分布での事後平均','b');tx(z,180,276,'ピットマン推定量という（平均二乗誤差が最小）','');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,i,j;
op(S.q,1-s(t,5.6,6.1));S.qd.forEach(function(e,k){op(e,s(t,.1+k*.05,.3+k*.05))});op(S.o[0],s(t,1.8,2.3));op(S.o[1],s(t,2.6,3.1));op(S.qm,s(t,3.7,4.2));
// 場面2：はじめの6回はゆっくり、あとは速く
op(S.g,io(t,6,6.5,14,14.4));var u=Math.max(0,t-6.4),n=u<3?1+Math.floor(u/.5):Math.min(S.M,Math.round(6+994*Math.pow(Math.min(1,(u-3)/3.8),2)));
var k=(n-1)%60,x1=180+5*S.e1[n-1],x2=180+5*S.e2[n-1],F=function(v){return v.toFixed(1)};
S.gd.forEach(function(e,j){e.setAttribute('cx',F(30+5*S.dl[k][j]))});
S.t1.setAttribute('d','M'+F(x1)+',54l-6,12h12z');S.t2.setAttribute('d','M'+F(x2)+',42l-6,-12h12z');op(S.t1,n<=60?1:0);op(S.t2,n<=60?1:0);
var sc=62/Math.max(8,n*.335);[S.e1,S.e2].forEach(function(E,q){var b=[],w=0,d='',o=S.h[q];for(i=0;i<25;i++)b.push(0);
 for(i=0;i<n;i++){b[Math.max(0,Math.min(24,Math.round(E[i])+12))]++;if(Math.abs(E[i])<=3)w++}
 b.forEach(function(v,i){if(v)d+='M'+F(180+13*(i-12)-6)+','+o.y+'v'+F(-v*sc)+'h12v'+F(v*sc)+'z'});o.p.setAttribute('d',d);
 o.t.textContent=n<20?'':'3分以内 '+(100*w/n).toFixed(0)+'%';o.u.textContent=t>13?'標準偏差 '+(q?'2.0':'3.9')+'分':''});
S.n.textContent=n+'回目';
// 場面3：窓の左端 θ を 0.5 → 6.5 分へ動かし、最後は 3.5 へ
op(S.c,io(t,14.4,14.9,22.4,22.8));var v=.5+6*Math.max(0,Math.min(1,(t-15.6)/3.6))-3*s(t,19.3,20);
S.w.setAttribute('x',X(v));var a=v<2,b=v>5;S.st.textContent=a?'最後の1台が、窓からはみ出す':b?'最初の1台が、窓からはみ出す':'全20台が、60分の窓に収まる';
S.cd[19].setAttribute('fill-opacity',a?.35:1);S.cd[0].setAttribute('fill-opacity',b?.35:1);
S.pt.setAttribute('transform','translate('+F(S.Z(v))+',0)');S.bx.setAttribute('width',43*(t>19.2?3:Math.max(0,Math.min(3,v-2))));
op(S.cc,s(t,19.9,20.4));op(S.cm,s(t,20.7,21.2));
// 場面4
op(S.e,io(t,22.8,23.3,29.6,30));var c=60*s(t,24.4,26.6),hm=function(m,c){m+=Math.round(c);var h=Math.floor(m/60),r=Math.floor(m-60*h);return(14+h)+':'+(r<10?'0':'')+r+':30'};
S.cl.textContent='時計 ＋'+c.toFixed(0)+'分';S.ed.forEach(function(e,j){e.setAttribute('cx',F(S.T(S.D[j]+c)))});
S.er.forEach(function(o,k){var m=o.m+(k<2?c:0);o.c.setAttribute('cx',F(S.T(m)));o.a.setAttribute('x1',S.T(o.m));o.a.setAttribute('x2',F(S.T(m)));o.t.textContent=k<2?hm(o.m,c):'14:00:00'});
op(S.ok,s(t,26.7,27.2));op(S.ng,s(t,27.6,28.1));
op(S.z,s(t,30,30.5))}});
/* aria: 約34秒のアニメーション。山が2つある曲線の上を点が歩く。高くなる候補へは必ず進み、低くなる候補へは高さの比の確率で進む。4万歩の足あとを積むと曲線にほぼ重なり、左の山にいた割合は正しい確率と同じ66%になる。 */
Teaser.start({day:219,bounds:[0,5.6,15.2,22.4,30,34.4],gate:5.2,
captions:[
'<span class="A">事後分布</span>は「尤度×事前分布÷<b>分母</b>」。<b>分母</b>が計算できなくても、従う乱数を作れる？',
'近くに<span class="B">候補</span>を左右均等に出す。<b>上りは必ず進み</b>、下りは<b>高さの比</b>の確率で進む。外れたら<span class="D">とどまる</span>。',
'4万歩くり返すと、<span class="D">足あと</span>の割合が<span class="A">事後分布</span>の形に近づく。分母は一度も使っていない。',
'なぜ崩れない？　低い所からは全員、高い所からは比のぶんだけ通す。<b>行きと帰りが平均で同じ人数</b>になる。',
'分母は、<b>高さの比</b>を取れば消える。比だけを頼りに長く歩けば、<span class="D">足あと</span>は<span class="A">事後分布</span>に近づく。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
var f=S.f=function(x){return Math.exp(-x*x/1.62)+.615*Math.exp(-(x-3.92)*(x-3.92)/1.125)},X=S.X=function(v){return 118+36*v},V=S.V=function(x){return (x-118)/36};
var curve=S.curve=function(p,y,h,w){return el('path',{d:H.curve(function(x){return y-h*f(V(x))},12,348,110),fill:'none','class':'la','stroke-width':w||3},p)};
var ax=function(p,y){return el('line',{x1:8,x2:352,y1:y,y2:y,'class':'li','stroke-width':1.3},p)};
// 場面1
var q=S.q=el('g',{},svg);
S.qa=el('path',{d:'M12,170'+H.curve(function(x){return 170-120*f(V(x))},12,348,110).replace('M','L')+'V170z','class':'fa','fill-opacity':.18},q);
curve(q,170,120);ax(q,170);S.rod=[-1.2,0,1.3,3.1,3.92,5].map(function(v){var g=el('g',{},q);el('line',{x1:X(v),x2:X(v),y1:170,y2:170-120*f(v),'class':'la','stroke-width':1.5,'stroke-dasharray':'3 3'},g);el('circle',{cx:X(v),cy:170-120*f(v),r:5,'class':'fa'},g);return g});
tx(q,352,30,'尤度×事前分布は、1点ずつならすぐ計算できる','A b','end');S.qq=tx(q,180,189,'色の部分の全体の量（分母）は？','b');
S.q2=el('g',{},q);tx(S.q2,180,214,'母数32個のモデルを積分するには','');tx(S.q2,180,240,'10³² 点 ＝ 約3京年','h');tx(S.q2,180,260,'各軸を10点に刻み、毎秒1億点で計算','s');
S.q3=tx(q,180,289,'分母なしで、乱数を作れる？','b');
// 場面2：決めておいた5歩。候補・比は f から計算
var g=S.g=el('g',{},svg),B=S.B=206;ax(g,B);curve(g,B,130);
S.P=[-2,-1,.2,.2,1.5,3];S.C=[-1,.2,1.42,1.5,3];S.go=[1,1,0,1,1];
S.r1=el('line',{y1:B,'class':'ld','stroke-width':5},g);S.r2=el('line',{y1:B,'class':'lb','stroke-width':5},g);
S.cd=el('circle',{r:8,fill:'none','class':'lb','stroke-width':3},g);S.wk=el('circle',{r:8.5,'class':'fd'},g);
S.ft=[];var cnt={};S.P.forEach(function(p){var n=cnt[p]=(cnt[p]||0)+1;S.ft.push(el('circle',{cx:X(p),cy:B+10*n,r:4.2,'class':'fd','fill-opacity':.65},g))});
tx(g,352,224,'足あと','D b','end');S.m1=tx(g,180,258,'','b');S.m2=tx(g,180,284,'','b');
tx(g,352,22,'比 ＝ 候補の高さ ÷ 今の高さ','b','end');tx(g,352,42,'共通の分母は約分で消える','s','end');
// 場面3：4万歩。候補は今の位置±2.5の一様。種11
var c=S.c=el('g',{},svg),Y0=S.Y0=236,HT=S.HT=136,NB=S.NB=28,r=H.rng(11),x=-2,fx=f(x),L=0,h=[],n=0,T=[];for(i=0;i<3200;i++)T.push(f(-6+.005*i));S.N=40000;S.ck=[];for(i=0;i<NB;i++)h.push(0);
var Z=0;for(i=0;i<1100;i++)Z+=f(-4+.01*i)*.01;S.Z=Z; // 描いた棒の縮尺を合わせるためだけに使う
for(k=1;k<=S.N;k++){var y=x+(r()-.5)*5,fy=T[Math.round((y+6)*200)]||0;if(r()<fy/fx){x=y;fx=fy}h[Math.max(0,Math.min(NB-1,Math.floor((x+2.9444)*3)))]++;if(x<2.202)L++;
 if(k>=300*Math.pow(400/3,n/60)-.01){S.ck.push({k:k,h:h.slice(),L:L/k,x:x});n++}}
S.bars=el('path',{'class':'fd','fill-opacity':.55},c);ax(c,Y0);curve(c,Y0,HT);
el('line',{x1:X(2.2),x2:X(2.2),y1:96,y2:Y0,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
S.w3=el('circle',{r:8,'class':'fd'},c);S.n3=tx(c,352,24,'','b','end');tx(c,352,48,'左の山にいた割合','D b','end');S.p3=tx(c,352,74,'','D h','end');
S.z3=el('g',{},c);tx(S.z3,180,264,'積分で求めた正しい確率も 66%','b');tx(S.z3,180,288,'棒は足あとの割合、線は事後分布','s');
// 場面4：低い所4人と高い所12人の入れ替わり（高さの比 1:3）
var e=S.e=el('g',{},svg),G=S.G=function(s,row,j){return[(s?232:62)+22*j,196-24*row]};
[[0,1,'低い所：4人'],[1,3,'高い所：12人']].forEach(function(o){var p=G(o[0],0,0);el('rect',{x:p[0]-15,y:208-24*o[1]-1,width:96,height:24*o[1]+1,'class':'fa la','fill-opacity':.16,'stroke-width':2},e);tx(e,o[0]?352:8,246,o[2],'A b',o[0]?'end':'start')});ax(e,208);
S.pp=[];for(i=0;i<4;i++)S.pp.push(el('circle',{r:8,'class':'fd'},e));for(i=0;i<12;i++)S.pp.push(el('circle',{r:8,'class':'fd'},e));
S.a1=H.arrow(e,'i');S.a1.set(140,64,212,64);S.a2=H.arrow(e,'i');S.a2.set(212,252,140,252);[S.a1,S.a2].forEach(function(a){a.g.querySelector('path').setAttribute('style','fill:var(--sub)')});
tx(e,180,24,'上り：全員通す','b');tx(e,180,48,'4人','D h');tx(e,180,274,'4人','D h');tx(e,180,294,'下り：3分の1だけ通す（平均で）','b');
S.ro=[[0,0],[1,2],[0,1]];
// まとめ
var z=S.z=el('g',{},svg),last=S.ck[S.ck.length-1];S.bar=function(o,y,ht){var d='';o.h.forEach(function(v,i){if(v)d+='M'+(12.6+12*i)+','+y+'v'+(-v/o.k/(12/36)*Z*ht).toFixed(1)+'h10.8V'+y+'z'});return d};
el('path',{d:S.bar(last,214,170),'class':'fd','fill-opacity':.5},z);ax(z,214);curve(z,214,170);
S.zw=el('circle',{r:9,'class':'fd'},z);
tx(z,352,34,'上り：必ず進む','b','end');tx(z,352,58,'下り：高さの比の確率','b','end');
tx(z,180,250,'4万歩の足あとの割合 ≈ 事後分布','D b');tx(z,180,278,'使ったのは、2点の高さの比だけ','');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,f=S.f,F=function(v){return v.toFixed(1)},i;
op(S.q,1-s(t,5.6,6.1));S.rod.forEach(function(e,k){op(e,s(t,.3+k*.22,.5+k*.22))});op(S.qa,s(t,1.8,2.3));op(S.qq,s(t,1.8,2.3));op(S.q2,s(t,2.5,3.1));op(S.q3,s(t,3.9,4.4));
// 場面2
op(S.g,io(t,6,6.5,14.8,15.2));var u=Math.max(0,t-6.7)/1.62,k=Math.min(4,Math.floor(u)),v=Math.min(1,u-k),a=S.P[k],b=S.C[k],go=S.go[k],m=s(v,.58,.8);
var x=go?a+(b-a)*m:a,ra=f(b)/f(a),B=S.B,y=function(p){return B-130*f(p)},on=s(v,0,.12);
S.wk.setAttribute('cx',F(X(x)));S.wk.setAttribute('cy',F(y(x)));S.r1.setAttribute('x1',X(a));S.r1.setAttribute('x2',X(a));S.r1.setAttribute('y2',F(y(a)));
S.r2.setAttribute('x1',X(b));S.r2.setAttribute('x2',X(b));S.r2.setAttribute('y2',F(y(b)));S.cd.setAttribute('cx',X(b));S.cd.setAttribute('cy',F(y(b)));
var off=k<4?1-s(v,.9,1):1;op(S.r1,(1-go*m)*on);op(S.r2,on*off);op(S.cd,on*off*(1-go*m));
S.ft.forEach(function(e,j){op(e,j===0?1:j<=k?1:j===k+1?s(v,.78,.88):0)});
S.m1.textContent=ra>=1?'上り（比 '+ra.toFixed(1)+'）→ 必ず進む':'下り（比 '+ra.toFixed(2)+'）→ '+(100*ra).toFixed(0)+'%の確率で進む';op(S.m1,s(v,.1,.22)*off);
S.m2.textContent=ra>=1?'':go?'今回は当たり：進む':'今回は外れ：とどまる';op(S.m2,s(v,.46,.56)*off);
// 場面3
op(S.c,io(t,15.2,15.7,22,22.4));var j=Math.round(60*Math.max(0,Math.min(1,(t-15.7)/4.6))),o=S.ck[Math.min(j,S.ck.length-1)];
S.bars.setAttribute('d',S.bar(o,S.Y0,S.HT));S.w3.setAttribute('cx',F(X(o.x)));S.w3.setAttribute('cy',F(S.Y0-S.HT*f(o.x)));op(S.w3,1-s(t,20.3,20.6));
S.n3.textContent=(o.k>=10000?(o.k/10000).toFixed(1).replace('.0','')+'万':o.k)+'歩';S.p3.textContent=(100*o.L).toFixed(0)+'%';op(S.z3,s(t,20.6,21.1));
// 場面4：1.9秒ごとに4人ずつ入れ替わる
op(S.e,io(t,22.4,22.9,29.6,30));var G=S.G,pos=[],w=Math.max(0,t-23.3)/1.9;
for(i=0;i<4;i++)pos.push([0,0,i]);for(i=0;i<12;i++)pos.push([1,Math.floor(i/4),i%4]);
var mv={},fr=0;for(i=0;i<3&&w>i;i++){var R=S.ro[i][1],p=Math.min(1,(w-i)/.8);mv={};pos.forEach(function(q,n){if(q[0]===0||q[1]===R){var to=q[0]===0?[1,R,q[2]]:[0,0,q[2]];if(p<1)mv[n]=to;else pos[n]=to}});fr=p*p*(3-2*p);if(p<1)break}
S.pp.forEach(function(e,n){var q=pos[n],a=G(q[0],q[1],q[2]),x=a[0],y=a[1];if(mv[n]){var b=G(mv[n][0],mv[n][1],mv[n][2]);x+=(b[0]-x)*fr;y+=(b[1]-y)*fr+(q[0]?1:-1)*(q[0]?(R0(q[1])):96)*4*fr*(1-fr)*.8}e.setAttribute('cx',F(x));e.setAttribute('cy',F(y))});
function R0(r){return 30+15*r}
op(S.z,s(t,30,30.5));var g=-1.1;S.zw.setAttribute('cx',X(g));S.zw.setAttribute('cy',214-170*f(g))}});
/* aria: 約34秒のアニメーション。明日の需要の予測は平均10個。発注数を10個から1個ずつ増やすと、品切れの損が減り、損の平均は1日1370円から13個で1016円まで下がり、その先でまた増える。損失の比が変わると、同じ予測でも最適な発注数が変わる。 */
Teaser.start({day:220,bounds:[0,5,14,22.5,29.5,34],gate:4.6,
captions:[
'明日の需要の予測は平均10個。<span class="A">売れ残り</span>は1個200円、<span class="D">品切れ</span>は1個800円の損。<span class="B">10個発注</span>が最適？',
'<span class="B">発注</span>を1個ずつ増やすと<span class="D">品切れの損</span>が減っていく。損の平均がいちばん小さいのは<b>13個</b>。',
'もう1個積むか。<span class="D">足りない確率×800円</span>が<span class="A">余る確率×200円</span>より大きい間は、積んだほうが得。',
'同じ予測でも、損の比が変われば答えも変わる。<span class="D">品切れ</span>が重いほど、<span class="B">発注</span>は多めになる。',
'第9章の骨組み。まず<b>分布を作り</b>、次に<b>損失で答えを選ぶ</b>。予測の平均が、そのまま答えとは限らない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 予測分布：負の二項分布 A=50, β=5（平均10、分散12）
var f=S.f=[Math.pow(5/6,50)],F=S.F=[f[0]];for(i=1;i<90;i++){f[i]=f[i-1]*(49+i)/i/6;F[i]=F[i-1]+f[i]}
// 発注 d（実数でもよい）のときの損の平均：[売れ残り, 品切れ]
S.C=function(d){var a=0,b=0;f.forEach(function(p,x){if(x<d)a+=200*(d-x)*p;else b+=800*(x-d)*p});return[a,b]};
var X=S.X=function(v){return 24+13*v};S.Y0=186;
var g=S.g=el('g',{},svg),cnt={};S.D=[];
for(i=0;i<100;i++){var k=0;while(F[k]<(i+.5)/100)k++;cnt[k]=(cnt[k]||0)+1;S.D.push({k:k,e:el('circle',{cx:X(k),cy:S.Y0-6-10.6*(cnt[k]-1),r:4.9},g)})}
el('line',{x1:16,x2:344,y1:S.Y0,y2:S.Y0,'class':'li','stroke-width':1.2},g);
[0,5,10,15,20].forEach(function(v){tx(g,X(v),S.Y0+16,v+(v==20?'個':''),'s')});
S.ol=el('line',{y1:40,y2:S.Y0,'class':'lb','stroke-width':3.5},g);S.ot=tx(g,0,28,'','B h');
// 場面1
var a=S.a=el('g',{},svg);tx(a,16,52,'予測を100日分の','s','start');tx(a,16,69,'点で並べた図','s','start');
S.a1=tx(a,180,240,'少なめ？　10個？　多めに？','h');S.a2=el('g',{},a);
tx(S.a2,96,274,'売れ残り 200円','A b');tx(S.a2,264,274,'品切れ 800円','D b');tx(S.a2,180,274,'vs','s');
// 場面2：損の平均
var b=S.b=el('g',{},svg);S.k=.165;
tx(b,20,228,'品切れの損','D b','start');S.bl=tx(b,340,228,'売れ残りの損','A b','end');
S.r1=el('rect',{x:20,y:236,height:18,'class':'fd'},b);S.r2=el('rect',{y:236,height:18,'class':'fa'},b);
S.b0=el('path',{'class':'li',fill:'none','stroke-width':1.5,'stroke-dasharray':'3 3'},b);
S.bn=tx(b,180,284,'','b');tx(b,344,62,'100日のうち','s','end');S.bd=tx(b,344,82,'','D b','end');tx(b,252,250,'10個のとき','s','start');
// 場面3：面積＝確率×損
var c=S.c=el('g',{},svg);S.PX=function(p){return 30+300*p};
S.ct=tx(c,30,34,'','B h','start');S.cv=tx(c,330,34,'','h','end');
S.s1=el('rect',{x:30,'class':'fa la','fill-opacity':.3,'stroke-width':1.5},c);S.s2=el('rect',{'class':'fd ld','fill-opacity':.3,'stroke-width':1.5},c);
S.t1=tx(c,0,0,'','A b');S.t3=tx(c,0,0,'余る確率','A');S.t2=tx(c,0,0,'','D b');S.t4=tx(c,0,0,'足りない確率','D');
tx(c,34,170,'高さ200円','s','start');S.t5=tx(c,0,58,'高さ800円','s','end');
S.c8=el('g',{},c);el('path',{d:'M270,228V252','class':'lb','stroke-width':3},S.c8);tx(S.c8,270,268,'80%','B b');tx(S.c8,180,290,'余る確率が80%に届いたら、積むのをやめる','B b');
// 場面4
var d=S.d=el('g',{},svg);S.dr=[[1,.5,10],[4,.8,13],[9,.9,15]].map(function(r,i){var y=230+27*i,q=el('g',{},d);
S.q=q;tx(q,24,y,'品切れ '+r[0]+' ： 売れ残り 1','','start');tx(q,196,y,'→ '+r[1]*100+'%点','','start');tx(q,340,y,r[2]+'個','B h','end');return q});
// 場面5
var e=S.e=el('g',{},svg);tx(e,100,34,'① 分布を作る','b');tx(e,270,34,'② 損失で選ぶ','b');
for(i=2;i<=20;i++)el('rect',{x:14+8.6*(i-2),y:150-760*f[i],width:7,height:760*f[i],'class':i>13?'fd':'fa','fill-opacity':.75},e);
el('line',{x1:10,x2:182,y1:150,y2:150,'class':'li','stroke-width':1.2},e);tx(e,96,168,'明日の需要','s');
var x13=14+8.6*12-.8;el('line',{x1:x13,x2:x13,y1:54,y2:150,'class':'lb','stroke-width':3},e);
el('rect',{x:222,y:70,width:36,height:80,'class':'fd'},e);el('rect',{x:282,y:130,width:36,height:20,'class':'fa'},e);el('line',{x1:210,x2:332,y1:150,y2:150,'class':'li','stroke-width':1.2},e);
tx(e,240,62,'800円','D b');tx(e,300,122,'200円','A b');tx(e,240,168,'品切れ','s');tx(e,300,168,'売れ残り','s');
S.ef=el('g',{},e);tx(S.ef,180,210,'需要が収まる確率 80% に初めて届く','');tx(S.ef,180,246,'発注 13個','B h');tx(S.ef,180,276,'10個のときより、損の平均が約26%少ない','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,A=function(e,o){for(var k in o)e.setAttribute(k,o[k])};
op(S.g,s(t,0,.5)*(1-s(t,14,14.4)+s(t,22.8,23.3)*(1-s(t,29.4,29.8))));
op(S.a,1-s(t,5,5.4));op(S.a1,s(t,3,3.6));op(S.a2,s(t,1.5,2.1));op(S.b,H.io(t,5.4,5.9,14,14.4));op(S.c,H.io(t,14.4,14.9,22.4,22.8));op(S.d,H.io(t,22.8,23.3,29.4,29.8));op(S.e,s(t,29.8,30.4));
var d=10,i;
if(t<14.6){[7,7.8,8.6,9.7,10.3,10.9].forEach(function(u){d+=s(t,u,u+.5)});d-=3*s(t,11.7,12.5)}
else d=10+3*s(t,25,25.6)+2*s(t,27,27.6);
var n=Math.round(d),ov=0,x=S.X(d+.5);
if(t<14.6||t>22.6&&t<30){S.D.forEach(function(o){var u=o.k>n;if(u)ov++;o.e.setAttribute('class',u?'fd':'fa')});
A(S.ol,{x1:x,x2:x});S.ot.setAttribute('x',x);S.ot.textContent='発注 '+n+'個'}
if(t>5.2&&t<14.6){var c=S.C(d),m=S.C(n),k=S.k,w0=20+k*(S.C(10)[0]+S.C(10)[1]);A(S.r1,{width:k*c[1]});A(S.r2,{x:20+k*c[1],width:k*c[0]});
S.b0.setAttribute('d','M'+w0+',232V258');S.bn.textContent='損の平均 1日 '+Math.round(m[0]+m[1]).toLocaleString('en-US')+'円';S.bn.setAttribute('class',n==13?'B h':'h');
S.bd.textContent='品切れ '+ov+'日'}
if(t>14.2&&t<23){var j=s(t,16.4,17)+s(t,17.8,18.4)+s(t,19.4,20),q=Math.round(j),lo=Math.floor(j),p=S.F[10+lo]+(j-lo)*((S.F[11+lo]||1)-S.F[10+lo]),P=S.F[10+q],b=S.PX(p),y=228,L=800*(1-P),R=200*P;
S.ct.textContent=(11+q)+'個目は？';S.cv.textContent=L>R?'積む':'やめる';op(S.cv,s(t,15.6,16));
A(S.s1,{y:y-42,width:b-30,height:42});A(S.s2,{x:b,y:y-168,width:330-b,height:168});
A(S.t3,{x:(30+b)/2,y:y+17});A(S.t1,{x:(30+b)/2,y:y-15});A(S.t4,{x:330,y:y+17,'text-anchor':'end'});A(S.t2,{x:b-8,y:y-120,'text-anchor':'end'});
S.t1.textContent='余る損 '+Math.round(R)+'円';S.t2.textContent='品切れを防ぐ得 '+Math.round(L)+'円';A(S.t5,{x:b-8,y:y-152});
op(S.c8,s(t,20.2,20.7));op(S.t3,1-s(t,20.1,20.3));op(S.t4,1-s(t,20.1,20.3))}
[23.4,25.2,27.2].forEach(function(u,i){op(S.dr[i],s(t,u,u+.5))});
op(S.ef,s(t,31,31.6))}
});
