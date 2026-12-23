/* aria: 約33秒のアニメーション。実力がまったく同じ80店でも、100人ずつの来店では偶然だけでCVRの標準偏差が2.18%になる。観測された2.0%はそれより短く、直角三角形が作れないので、実力の分散は負の値になる。 */
Teaser.start({day:88,bounds:[0,5.2,14,22.6,29,33.5],gate:4.8,
captions:[
'80店に100人ずつ来店。<span class="A">店舗別CVR</span>の標準偏差は<span class="A">2.0%</span>だった。このうち<span class="D">店の実力の差</span>はどれくらい？',
'<b>全店の実力が同じ5%</b>でも、100人しか来ないと、<span class="B">偶然だけ</span>で<span class="B">2.18%</span>散らばる。',
'<span class="A">観測</span>を縮めると、<span class="D">実力の差</span>も縮む。<span class="A">2.0%</span>まで来ると<span class="B">偶然</span>より短く、<b>三角形が作れない</b>。',
'本当に<span class="D">標準偏差0.5%の差</span>があっても、推定は<b>43%</b>の確率で0以下。「差なし」ではなく「<b>測れない</b>」。',
'<b>モーメント法</b>は式を素直に解くだけ。だから<span class="D">実力の分散</span>がマイナスにもなる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k,X=S.X=function(v){return 28+26*v};
function axis(p,y){el('line',{x1:14,x2:350,y1:y,y2:y,'class':'li','stroke-width':1.5},p);[0,5,10].forEach(function(v){tx(p,X(v),y+17,v+'%','s')})}
function pile(L,base){var n={};return L.map(function(v){var c=n[v]=(n[v]||0)+1;return[X(v)+(c%2?-5:5),base-6-10*Math.floor((c-1)/2)]})}
// 場面1：平均5%、標準偏差2.0% ちょうどの80店
var q=S.q=el('g',{},svg),L=[];[3,7,9,13,16,13,9,7,3].forEach(function(n,k){for(i=0;i<n;i++)L.push(k+1)});
tx(q,14,28,'80店のCVR','b A','start');tx(q,14,48,'1つの点＝1店','s','start');axis(q,166);
S.p1=pile(L,166).map(function(p){return el('circle',{cx:p[0],cy:p[1],r:4.4,'class':'fa'},q)});
S.sd=el('g',{},q);el('line',{x1:X(3),x2:X(7),y1:204,y2:204,'class':'la','stroke-width':4,'stroke-linecap':'round'},S.sd);tx(S.sd,X(7)+12,209,'標準偏差 2.0%','b A','start');
S.ask=el('g',{},q);tx(S.ask,180,250,'店の実力の差 ？%','h D');tx(S.ask,180,280,'2.0%より少し小さいくらい？','');
// 場面2：実力は全店5%。来店100人の二項分布
var g=S.g=el('g',{},svg),r;S.bin=function(r,p){var u=r(),q=Math.pow(1-p,100),k=0;while(u>q&&k<60){u-=q;k++;q*=(101-k)/k*p/(1-p)}return k};
r=H.rng(9461);S.v=[];for(i=0;i<80;i++)S.v.push(S.bin(r,.05));
S.g1=tx(g,180,24,'80店とも、実力はちょうど 5%','b');axis(g,212);
S.to=pile(S.v,212);S.p2=S.v.map(function(v,i){return el('circle',{r:4.4,'class':'fb'},g)});
S.b1=el('line',{y1:244,y2:244,'class':'lb','stroke-width':5,'stroke-linecap':'round'},g);S.b1t=tx(g,X(7.6)+12,250,'','h B','start');
S.b2=el('g',{},g);el('line',{x1:X(3),x2:X(7),y1:276,y2:276,'class':'la','stroke-width':5,'stroke-linecap':'round'},S.b2);tx(S.b2,X(7.6)+12,281,'観測 2.0%','b A','start');
S.b1s=tx(g,X(2.4)-8,249,'偶然だけ','b B','end');
// 場面3・5：直角三角形。長さ1%＝74px
var c=S.c=el('g',{},svg);S.K=74;S.ox=92;S.oy=222;S.px=92+74*Math.sqrt(4.75);
S.gd=el('line',{x1:92,x2:92,y1:60,y2:222,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 5'},c);
S.ra=el('path',{d:'M92,208h14v14',fill:'none','class':'li','stroke-width':1.5},c);
S.arc=el('path',{fill:'none','class':'la','stroke-width':2,'stroke-dasharray':'3 5'},c);
el('line',{x1:92,x2:S.px,y1:222,y2:222,'class':'lb','stroke-width':5,'stroke-linecap':'round'},c);tx(c,(92+S.px)/2,246,'偶然 2.18%','b B');
S.v3=el('line',{x1:92,x2:92,y1:222,'class':'ld','stroke-width':5,'stroke-linecap':'round'},c);
S.h3=el('line',{x1:S.px,y1:222,'class':'la','stroke-width':5,'stroke-linecap':'round'},c);S.e3=el('circle',{r:6,'class':'fa'},c);el('circle',{cx:S.px,cy:222,r:5,'class':'fa'},c);
S.ht=tx(c,0,0,'','b A','start');S.vt=tx(c,82,0,'','b D','end');S.vt2=tx(c,82,0,'実力の差','b D','end');
S.no=tx(c,82,150,'届かない','b','end');
S.n1=tx(c,352,34,'','h D','end');S.n2=tx(c,352,56,'','s','end');
S.eq=tx(c,180,282,'観測² ＝ 偶然² ＋ 実力²','b');S.eq2=tx(c,180,282,'実力² ＝ 観測² − 偶然²　がマイナス','b');
// 場面4：本当の標準偏差0.5%で推定を1000回
var d=S.d=el('g',{},svg);S.XV=function(v){return 150+v*4.6e5};r=H.rng(19);S.est=[];
for(i=0;i<1000;i++){var a=0,b=0;for(j=0;j<80;j++){var p=Math.max(0,.05+.005*Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())),x=S.bin(r,p)/100;a+=x;b+=x*x}a/=80;S.est.push((b/80-a*a-a*(1-a)/100)/.99)}
S.hb=[];for(i=0;i<28;i++)S.hb.push(el('rect',{x:S.XV((i-12)*2.5e-5)+.7,width:10.1,'class':'fd','fill-opacity':i<12?.85:.3},d));
el('line',{x1:10,x2:350,y1:232,y2:232,'class':'li','stroke-width':1.5},d);el('line',{x1:150,x2:150,y1:56,y2:238,'class':'li','stroke-width':2},d);
tx(d,150,254,'0','b');[-2,2,4].forEach(function(v){tx(d,S.XV(v*1e-4),254,(v<0?'−':'')+'0.000'+Math.abs(v),'s')});
S.l=tx(d,140,42,'','h D','end');S.lr=tx(d,162,42,'','b','start');
S.tv=el('g',{},d);el('path',{d:'M'+S.XV(2.5e-5)+',230l-6,-11h12z','style':'fill:var(--ink)'},S.tv);tx(S.tv,352,96,'▼ 本当の値','b','end');tx(S.tv,352,115,'0.000025（0.5%の2乗）','s','end');
S.cn=tx(d,180,282,'','');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,i,n;
op(S.q,1-s(t,5.1,5.5));if(t<5.6)S.p1.forEach(function(e,i){op(e,s(t,.3+.018*((i*37)%80),.6+.018*((i*37)%80)))});op(S.sd,s(t,2.3,2.8));op(S.ask,s(t,3.4,4));
// 80店が偶然だけで散らばる
op(S.g,H.io(t,5.4,5.9,13.6,14));var a=0,b=0;n=0;
if(t<14.1)S.p2.forEach(function(e,i){var u=Math.max(0,Math.min(1,(t-6.9-.04*i)/.9)),w=u*u,x0=18+17*(i%20)+.5,y0=44+13*Math.floor(i/20),k=s(u,0,.7);
 e.setAttribute('cx',(x0+(S.to[i][0]-x0)*k).toFixed(1));e.setAttribute('cy',(y0+(S.to[i][1]-y0)*w).toFixed(1));if(u>=1){n++;a+=S.v[i];b+=S.v[i]*S.v[i]}});
var sd=n>1?Math.sqrt(Math.max(0,b/n-a*a/n/n)):0;if(n===80)sd=Math.sqrt(4.75);
S.b1.setAttribute('x1',X(5-sd));S.b1.setAttribute('x2',X(5+sd));S.b1t.textContent=sd.toFixed(2)+'%';var on=s(t,7.9,8.3);op(S.b1,on);op(S.b1t,on);op(S.b1s,on);op(S.b2,s(t,11.6,12.1));
// 三角形：観測を 3.0% から 2.0% へ
var fin=t>28.8,h=fin?2:3-1*s(t,16,19.2),L=Math.sqrt(4.75),d=h*h-4.75,V=(d/.99)/1e4,sw=fin?.5:h>L?0:.5*s(t,19.4,20.4)+.5*(s(t,19.4,19.9)-s(t,20,20.6)),th=h>L?Math.acos(L/h):sw,K=S.K;
op(S.c,H.io(t,14,14.6,22.2,22.6)+s(t,29,29.6));
var ex=S.px-K*h*Math.cos(th),ey=S.oy-K*h*Math.sin(th);S.h3.setAttribute('x2',ex);S.h3.setAttribute('y2',ey);S.e3.setAttribute('cx',ex);S.e3.setAttribute('cy',ey);
S.arc.setAttribute('d','M'+(S.px-K*h)+',222A'+K*h+','+K*h+' 0 0 1 '+(S.px-K*h*Math.cos(1.05))+','+(222-K*h*Math.sin(1.05)));op(S.arc,fin?1:s(t,19.3,19.8));
S.ht.textContent='観測 '+h.toFixed(1)+'%';S.ht.setAttribute('x',(ex+S.px)/2+8);S.ht.setAttribute('y',(ey+222)/2-12);
var z=d>0?Math.sqrt(d):0;S.v3.setAttribute('y2',222-K*z);op(S.v3,z>0?1:0);op(S.ra,s(z,.1,.4));S.vt.textContent=(d>0?Math.sqrt(V)*100:0).toFixed(2)+'%';S.vt.setAttribute('y',222-K*z/2+14);S.vt2.setAttribute('y',222-K*z/2-5);var vo=s(z,.25,.6);op(S.vt,vo);op(S.vt2,vo);op(S.no,fin?1:s(t,20,20.5));
S.n1.textContent='実力の分散 '+(V<0?'−':'')+Math.abs(V).toFixed(6);S.n2.textContent=V<0?'√が取れず、標準偏差がない':'標準偏差にすると '+(Math.sqrt(V)*100).toFixed(2)+'%';
op(S.eq,fin?0:1);op(S.eq2,fin?1:0);
// 1000回の推定
op(S.d,H.io(t,22.6,23.1,28.6,29));n=Math.round(1000*Math.pow(s(t,23.2,26.6),1.8));var c=[],neg=0,j;for(i=0;i<28;i++)c.push(0);for(i=0;i<n;i++){j=Math.floor(S.est[i]/2.5e-5)+12;if(j>=0&&j<28)c[j]++;if(S.est[i]<=0)neg++}
if(t>22.5&&t<29.1)S.hb.forEach(function(e,i){e.setAttribute('height',1.15*c[i]);e.setAttribute('y',232-1.15*c[i])});
S.l.textContent='0以下 '+(n?Math.round(100*neg/n):0)+'%';S.lr.textContent='プラス '+(n?100-Math.round(100*neg/n):0)+'%';S.cn.textContent='「80店×100人」の調査を '+n+'回';op(S.l,s(t,23.6,24));op(S.lr,s(t,23.6,24));op(S.tv,s(t,24.6,25.1))}});
/* aria: 約33秒のアニメーション。8人のくじの当選額に、上限θの一様分布の箱をかぶせる。箱を縮めるほど尤度は上がり、最大の当選額410円を下回った瞬間に崖のように0へ落ちる。いちばん尤もらしいのは410円で、傾き0の点はどこにもない。 */
Teaser.start({day:89,bounds:[0,5.4,15.6,22.4,29,33.4],gate:5,
captions:[
'くじの賞金は<span class="D">0〜θ円</span>のどこかが一様に当たる。<span class="A">8人の当選額</span>から、いちばん尤もらしい<span class="D">上限θ</span>は？',
'<span class="D">箱</span>を縮めるほど密度が上がり、<b>尤度</b>も上がる。ただし<span class="A">410円</span>がはみ出た瞬間、<b>0に落ちる</b>。',
'<span class="B">山</span>なら頂上で傾き0。<span class="D">崖</span>の頂上は傾き0ではない。「微分して0」を解いても見つからない。',
'応答時間の<span class="D">最短時間c</span>も同じ。右へ寄せるほど尤もらしく、<span class="A">いちばん速い1回</span>で止まる。',
'最尤推定は「微分が0の点」ではなく、<b>尤度が最大の点</b>。答えは<span class="D">崖の縁</span>にもある。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,X=S.X=function(v){return 14+.55*v};
S.v=[120,340,80,410,260,190,370,50];
function pts(p,y){return S.v.map(function(v){return el('circle',{cx:X(v),cy:y,r:6,'class':'fa'},p)})}
// 場面1
var q=S.q=el('g',{},svg);S.p1=pts(q,130);el('line',{x1:14,x2:352,y1:130,y2:130,'class':'li','stroke-width':1.5},q);
[0,200,400,600].forEach(function(v){tx(q,v===600?354:X(v)+(v?0:4),154,v+(v===600?'円':''),'s',v===600?'end':'middle')});
S.t1=S.v.map(function(v){return tx(q,X(v),0,v+'円','b A')});
S.bx1=el('path',{'class':'ld',fill:'none','stroke-width':3,'stroke-dasharray':'6 5'},q);S.th=tx(q,0,44,'θ ？','h D');
S.g1=el('g',{},q);tx(S.g1,180,196,'平均 227.5円 の2倍で','');tx(S.g1,180,226,'455円？','h D');S.g2=tx(q,180,266,'もっと大きい？　もっと小さい？','b');
// 場面2・5：箱（上）と尤度（下）。横軸は共通
var g=S.g=el('g',{},svg);S.Y=function(L){return 266-104*L};
S.bx=el('rect',{x:X(0),'class':'fd ld','fill-opacity':.22,'stroke-width':2.5},g);el('line',{x1:14,x2:352,y1:124,y2:124,'class':'li','stroke-width':1.5},g);S.p2=pts(g,124);
S.tl=tx(g,0,0,'','b D');S.out=tx(g,352,84,'はみ出した','b','end');
S.dn=el('line',{y1:131,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
el('line',{x1:14,x2:352,y1:266,y2:266,'class':'li','stroke-width':1.5},g);tx(g,352,285,'上限 θ（円）','s','end');[200,410].forEach(function(v){tx(g,X(v),285,''+v,v===410?'b':'s')});
S.cv=el('path',{'class':'ld',fill:'none','stroke-width':3.5,'stroke-linejoin':'round'},g);S.dt=el('circle',{r:7,'class':'fd'},g);
S.l0=tx(g,14,176,'尤度','b','start');S.l1=tx(g,14,204,'','h D','start');S.l2=tx(g,14,224,'410円のときを1とする','s','start');
S.m=el('g',{},g);el('circle',{cx:X(455),cy:S.Y(Math.pow(410/455,8)),r:5,style:'fill:var(--sub)'},S.m);tx(S.m,X(455)+7,S.Y(Math.pow(410/455,8))-6,'455円で0.43','s','start');
// 場面3：傾き。左 θ⁻⁸e^(−1820/θ)、右 θ⁻⁸
var c=S.c=el('g',{},svg);S.XL=function(v){return 12+.26*v};S.XR=function(v){return 192+.26*v};S.Z=function(L){return 210-120*L};
S.fL=function(v){return Math.exp(-8*Math.log(v/227.5)-1820/v+8)};S.fR=function(v){return v<410?0:Math.pow(410/v,8)};
tx(c,90,28,'指数分布の平均 θ','b B');tx(c,270,28,'一様分布の上限 θ','b D');
el('path',{d:H.curve(function(x){return S.Z(S.fL((x-12)/.26))},22,168,70),'class':'lb',fill:'none','stroke-width':3.5},c);
el('path',{d:'M192,210H'+S.XR(410)+'V90'+H.curve(function(x){return S.Z(S.fR((x-192)/.26))},S.XR(410)+.01,348,40).replace('M','L'),'class':'ld',fill:'none','stroke-width':3.5,'stroke-linejoin':'round'},c);
[12,192].forEach(function(x){el('line',{x1:x,x2:x+156,y1:210,y2:210,'class':'li','stroke-width':1.5},c)});
tx(c,S.XL(227.5),228,'227.5円','s');tx(c,S.XR(410),228,'410円','s');
S.tL=el('line',{style:'stroke:var(--ink)','stroke-width':3,'stroke-linecap':'round'},c);S.tR=el('line',{style:'stroke:var(--ink)','stroke-width':3,'stroke-linecap':'round'},c);S.dL=el('circle',{r:6,'class':'fb'},c);S.dR=el('circle',{r:6,'class':'fd'},c);
S.sL=tx(c,90,262,'','h B');S.sR=tx(c,270,262,'','h D');tx(c,180,287,'同じ8人のデータ。傾きは対数尤度のもの（1円あたり）','s');
// 場面4：応答時間 c＋指数分布。10回、最小205、平均232
var d=S.d=el('g',{},svg);S.W=function(v){return 14+2.7*(v-170)};S.w=[205,208,211,215,221,228,236,247,262,287];
S.ar=el('path',{'class':'fd','fill-opacity':.22},d);S.ln=el('path',{'class':'ld',fill:'none','stroke-width':3},d);
el('line',{x1:14,x2:352,y1:216,y2:216,'class':'li','stroke-width':1.5},d);S.pw=S.w.map(function(v){return el('circle',{cx:S.W(v),cy:216,r:6,'class':'fa'},d)});
[180,240,270].forEach(function(v){tx(d,S.W(v),240,''+v,'s')});tx(d,S.W(205),240,'205','b A');tx(d,352,240,'ミリ秒','s','end');
S.cl=tx(d,352,34,'','h D','end');S.ll=tx(d,352,60,'','b','end');tx(d,352,82,'10回の測定：平均232','s','end');
S.r4=tx(d,180,280,'c＝205、上乗せの平均＝232−205＝27','b');
S.e=el('g',{},g);tx(S.e,14,176,'θ ＝ 最大値','b','start');tx(S.e,14,206,'410円','h D','start');tx(S.e,X(410)+16,S.Y(1)+2,'ここが頂上','b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,i,fin=t>28.8;
op(S.q,1-s(t,5.3,5.7));S.v.forEach(function(v,i){var a=.2+.28*i,u=Math.max(0,Math.min(1,(t-a)/.35)),y=130-70*(1-u*u);S.p1[i].setAttribute('cy',y);op(S.p1[i],u>0?1:0);S.t1[i].setAttribute('y',y-16);op(S.t1[i],H.io(t,a,a+.1,a+.32,a+.55))});
var bs=s(t,2.7,3.2),q=X(455+50*Math.sin((t-3)*1.6));S.bx1.setAttribute('d','M14,130V62H'+q+'V130');S.th.setAttribute('x',q);op(S.bx1,bs);op(S.th,bs);op(S.g1,s(t,3,3.5));op(S.g2,s(t,3.9,4.4));
// θ：600 → 455 → 410 → 370あたり → 410
var th=fin?410:t<11.3?600-145*s(t,6.6,8.6)-45*s(t,9.3,11):410-55*s(t,11.8,12.6)+55*s(t,13.6,14.5),L=th<409.99?0:Math.pow(410/th,8),h=32800/th;
op(S.g,H.io(t,5.7,6.2,15.2,15.6)+s(t,29,29.5));
S.bx.setAttribute('width',X(th)-14);S.bx.setAttribute('height',h);S.bx.setAttribute('y',124-h);S.tl.setAttribute('x',Math.min(X(th),300));S.tl.setAttribute('y',124-h-9);S.tl.textContent='θ＝'+Math.round(th)+'円';
S.p2.forEach(function(e,i){var o=S.v[i]>th+.5;e.setAttribute('style',o?'fill:var(--ink)':'');e.setAttribute('r',o?8:6)});op(S.out,!fin&&th<409?1:0);
S.dn.setAttribute('x1',X(th));S.dn.setAttribute('x2',X(th));S.dn.setAttribute('y2',S.Y(L)-8);
// 通った範囲だけ曲線を描く。崖は一度はみ出してから現れる
var lo=fin||t>12.6?355:th,d='',v,a=Math.max(lo,410);for(i=0;i<=50;i++){v=600-(600-a)*i/50;d+=(i?'L':'M')+X(v).toFixed(1)+','+S.Y(Math.pow(410/v,8)).toFixed(1)}if(lo<409.99)d+='V266H'+(fin?14:X(lo).toFixed(1));S.cv.setAttribute('d',d);
S.dt.setAttribute('cx',X(th));S.dt.setAttribute('cy',S.Y(L));S.l1.textContent=L.toFixed(2);var n=fin?0:1;op(S.l0,n);op(S.l1,n);op(S.l2,n);op(S.m,fin?0:s(t,8.6,9));op(S.e,fin?1:0);
// 接線をすべらせる
op(S.c,H.io(t,15.7,16.2,22,22.4));
var p=130+97.5*s(t,16.8,20),r=540-130*s(t,16.8,20);
[[S.tL,S.dL,S.XL,S.fL,p,8*(227.5/p/p-1/p)],[S.tR,S.dR,S.XR,S.fR,Math.max(r,410),-8/r]].forEach(function(o){var y=S.Z(o[3](o[4])),x=o[2](o[4]),m=-120*o[3](o[4])*o[5]/.26,k=28/Math.hypot(1,m);o[0].setAttribute('x1',x-k);o[0].setAttribute('x2',x+k);o[0].setAttribute('y1',y-m*k);o[0].setAttribute('y2',y+m*k);o[1].setAttribute('cx',x);o[1].setAttribute('cy',y)});
var f=function(v){v=v.toFixed(3);return'傾き '+(+v===0?'0':(v[0]==='-'?'−':'＋')+v.replace('-',''))};S.sL.textContent=f(8*(227.5/p/p-1/p));S.sR.textContent=f(-8/r);
// 応答時間：c を右へ
op(S.d,H.io(t,22.5,23,28.6,29));var c=178+27*s(t,23.6,25.6)+9*s(t,26,26.5)-9*s(t,27,27.5),W=S.W,m=232-c,D=function(x){return 216-3510/m*Math.exp(-((x-14)/2.7+170-c)/m)},b='M'+W(c)+',216V'+D(W(c))+H.curve(D,W(c),350,60).replace('M','L');
S.ln.setAttribute('d',b);S.ar.setAttribute('d',b+'V216z');S.cl.textContent='c＝'+Math.round(c);S.ll.textContent='尤度（最大を1） '+(c>205.01?0:Math.pow(27/m,10)).toFixed(2);
S.pw.forEach(function(e,i){var o=S.w[i]<c-.3;e.setAttribute('style',o?'fill:var(--ink)':'');e.setAttribute('r',o?8:6)});op(S.r4,s(t,27.4,27.9))}});
/* aria: 約33秒のアニメーション。20人中3件の尤度を高さの決まったピンで立て、目盛りをCVRからオッズ、対数オッズへ伸び縮みさせても、一番高いピンは同じ15%のまま。いっぽう売上の密度は面積を保つので、目盛りを円に替えると頂上が3000円から1104円へ動く。 */
Teaser.start({day:90,bounds:[0,5.6,14.6,22,29,33.5],gate:5.2,
captions:[
'<span class="B">売上の密度</span>は、目盛りを替えると<span class="D">頂上</span>が動く。では <span class="A">CVR p の尤度</span>も、目盛りを替えると答えが動く？',
'<span class="A">尤度</span>は母数の値1つ1つに立つピン。目盛りを替えても横にずれるだけで、<span class="D">一番高いピン</span>は同じ。',
'<span class="B">密度</span>は面積が確率。目盛りが縮む所は高く、伸びる所は低くなる。だから<span class="D">頂上</span>が動く。',
'推定は1回でいい。<span class="D">CVRの最尤推定値</span>を変換すれば、オッズも「1件に何人」も、そのまま最尤推定値。',
'<span class="A">尤度</span>の頂上は、名札が替わるだけ。だから<b>推定してから変換</b>しても、最尤推定値のまま。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var lo=S.lo=function(p){return Math.log(p/(1-p))},sc=[function(p){return p},function(p){return p/(1-p)},lo],a=.01,b=.49;
S.L=function(p){return Math.exp(3*Math.log(p/.15)+17*Math.log((1-p)/.85))};
// 目盛り k（0=CVR、1=オッズ、2=対数オッズ）での横位置 0〜1
S.u=function(p,k){var z=function(j){return(sc[j](p)-sc[j](a))/(sc[j](b)-sc[j](a))},j=k<1?0:1;return z(j)+(z(j+1)-z(j))*(k-j)};
// 尤度
var g=S.g=el('g',{},svg);
S.cv=el('path',{'class':'la','stroke-width':1.5,'stroke-opacity':.4,fill:'none'},g);
S.top=el('line',{'class':'ld','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
S.pin=[];for(i=0;i<25;i++){var p=(2*i+1)/100,c=i===7?'d':'a';S.pin.push({p:p,l:el('line',{'class':'l'+c,'stroke-width':i===7?4:2.5},g),c:el('circle',{r:i===7?6.5:3.6,'class':'f'+c},g)})}
S.ax=el('line',{'class':'li','stroke-width':1.5},g);
S.tk=[[.05,'5%','0.05','−2.94'],[.15,'15%','0.18','−1.73'],[.3,'30%','0.43','−0.85'],[.45,'45%','0.82','−0.20']].map(function(r){return{p:r[0],t:[1,2,3].map(function(j){return tx(g,0,0,r[j],r[0]===.15?'D b':'s')})}});
S.big=tx(g,180,42,'','D h');S.nm=tx(g,180,286,'20人中3件の尤度','A b');
S.q=[tx(svg,180,166,'20人中3件の尤度：頂上は 15%','A b'),tx(svg,186,286,'目盛りを替えたら、頂上は動く？ 動かない？','b')];
// 売上の密度：u=log x、N(log 3000, 1)
var m=S.m=Math.log(3000),A=S.A=Math.log(150),W=S.W=Math.log(12000)-A;
S.v=function(u,k){return(1-k)*(u-A)/W+k*Math.exp(u)/12000};S.dv=function(u,k){return(1-k)/W+k*Math.exp(u)/12000};
S.f=function(u,k){return Math.exp(-(u-m)*(u-m)/2)/Math.sqrt(2*Math.PI)/S.dv(u,k)/2.7};
S.peak=function(k){var l=A,h=A+W;for(var i=0;i<30;i++){var c=(l+h)/2;if(c-m+k*Math.exp(c)/12000/S.dv(c,k)>0)h=c;else l=c}return l};
var d=S.d=el('g',{},svg);S.bk=[];for(i=-11;i<6;i++)S.bk.push({u:m+.25*i,r:el('rect',{'class':'fb','fill-opacity':i===-2?.6:i===2?.6:.2},d)});
S.dc=el('path',{'class':'lb','stroke-width':2.5,fill:'none'},d);S.dx=el('line',{x1:20,x2:340,'class':'li','stroke-width':1.5},d);
S.pl=el('line',{'class':'ld','stroke-width':3},d);S.pt=tx(d,0,0,'','D h');
S.dk=[[1000,'1千円'],[3000,'3千円'],[6000,'6千円'],[10000,'1万円']].map(function(r){return[Math.log(r[0]),tx(d,0,0,r[1],'s')]});
S.dn=[tx(d,344,0,'ログの目盛り','B b','end'),tx(d,344,0,'円の目盛り','B b','end')];
S.n3=tx(d,180,268,'濃い2枚の面積は、最初からずっと同じ','b');S.n4=tx(d,180,289,'ログ売上が N(log 3000, 1) のとき','s');
S.old=el('line',{'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},d);S.ar=H.arrow(d,'d');
// 場面4：1本の線で4つの物差しを読む
var r=S.r=el('g',{},svg);
S.rl=[['CVR p',[.02,.05,.1,.2,.3,.4],function(p){return Math.round(p*100)+'%'},function(z){return z}],
['オッズ',[.02,.05,.1,.2,.4,.6,.8],function(p){return(p/(1-p)).toFixed(3)},function(z){return z/(1+z)}],
['対数オッズ',[-4,-3,-2,-1],function(p){return lo(p).toFixed(2).replace('-','−')},function(z){return 1/(1+Math.exp(-z))}],
['1件に何人',[3,4,5,7,10,20,50],function(p){return(1/p).toFixed(2)+'人'},function(z){return 1/z}]].map(function(o,j){var y=156+36*j;
tx(r,8,y+5,o[0],'b','start');el('line',{x1:92,x2:270,y1:y,y2:y,'class':'li','stroke-width':1.5},r);
o[1].forEach(function(z){var x=92+178*S.u(o[3](z),2);el('line',{x1:x,x2:x,y1:y-6,y2:y+6,'class':'li','stroke-width':1.5},r)});
return{y:y,f:o[2],t:tx(r,352,y+7,'','D h','end')}});
S.cu=el('line',{y2:272,'class':'ld','stroke-width':3},r);S.cd=el('circle',{r:6.5,'class':'fd'},r);S.cn=tx(r,8,76,'尤度','A b','start');S.cm=tx(r,8,96,'20人中3件','s','start');
S.e=el('g',{},svg);tx(S.e,14,28,'尤度：一番高いピンは同じ','A b','start');S.e2=tx(S.e,344,190,'密度：頂上が動く','B b','end');
return S},
render:function(S,t,H){var W=function(e,v){if(e._v!==v){e._v=v;e.textContent=v}};var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)};
var s1=1-s(t,5.6,6),s2=H.io(t,6,6.6,14.3,14.7),s3=H.io(t,14.8,15.4,21.7,22.1),s4=H.io(t,22.2,22.8,28.7,29.1),s5=s(t,29.2,29.8);
var sc=t<5.99?1:t<14.75?2:t<22.15?3:t<29.15?4:5;
// 尤度のピン
var k=sc===2?s(t,7.6,9.4)+s(t,11,12.8):sc===4?2:sc===5?2*s(t,30.1,31.9):0;
var B=[0,254,238,0,120,118][sc],h=[0,64,158,1,84,68][sc],x0=sc===4?92:30,x1=sc===4?270:330;
var X=function(p){return x0+(x1-x0)*S.u(p,k)},Y=function(p){return B-h*S.L(p)},d='',i;
op(S.g,sc===1?s(t,2.6,3.2)*s1:sc===2?s2:sc===4?s4:sc===5?s5:0);
if(sc!==3){for(i=0;i<=80;i++){var p=.01+.006*i;d+=(i?'L':'M')+V(X(p))+','+V(Y(p))}S.cv.setAttribute('d',d);
S.pin.forEach(function(o){var x=V(X(o.p));o.l.setAttribute('x1',x);o.l.setAttribute('x2',x);o.l.setAttribute('y1',B);o.l.setAttribute('y2',V(Y(o.p)));o.c.setAttribute('cx',x);o.c.setAttribute('cy',V(Y(o.p)));
op(o.l,sc===4?0:1);op(o.c,sc===4?0:1)})}
S.ax.setAttribute('x1',x0);S.ax.setAttribute('x2',x1);S.ax.setAttribute('y1',B);S.ax.setAttribute('y2',B);
S.top.setAttribute('x1',x0);S.top.setAttribute('x2',x1);S.top.setAttribute('y1',B-h);S.top.setAttribute('y2',B-h);op(S.top,sc===2||sc===5?1:0);
S.tk.forEach(function(o){o.t.forEach(function(e,j){var a=Math.max(0,1-2.4*Math.abs(k-j));if(sc===4||sc===1)a=0;if(a){e.setAttribute('x',V(X(o.p)));e.setAttribute('y',B+19)}op(e,a)})});
var n=k<.5?'CVR 15%':k<1.5?'オッズ 0.176':'対数オッズ −1.73';W(S.big,'頂上 '+n);op(S.big,sc===2?Math.min(1,2.4*Math.abs(Math.abs(k-1)-.5)+.12):0);op(S.nm,sc===2?1:0);
op(S.q[0],s(t,2.6,3.2)*s1);op(S.q[1],s(t,3.8,4.4)*s1);
// 密度の砂山
var c=sc===1?s(t,.9,2.2):sc===3?s(t,16.4,19.6):sc===5?s(t,30.1,31.9):0;B=[0,124,228,228,228,264][sc];h=[0,78,180,180,180,84][sc];
op(S.d,sc===1?s1:sc===3?s3:sc===5?s5:0);var U=function(u){return 20+320*S.v(u,c)};d='';
if(sc===1||sc===3||sc===5){for(i=0;i<=120;i++){var u=S.A+S.W*i/120;d+=(i?'L':'M')+V(U(u))+','+V(B-h*S.f(u,c))}S.dc.setAttribute('d',d);
S.bk.forEach(function(o){var a=U(o.u-.125),b=U(o.u+.125);o.r.setAttribute('x',V(a+.4));o.r.setAttribute('width',V(b-a-.8));var y=h*S.f(o.u,c)*.25*S.dv(o.u,c)*320/(b-a);o.r.setAttribute('y',V(B-y));o.r.setAttribute('height',V(y));op(o.r,sc===3?1:.55)})
S.dx.setAttribute('y1',B);S.dx.setAttribute('y2',B);
var q=S.peak(c),x=U(q),y=B-h*S.f(q,c);S.pl.setAttribute('x1',x);S.pl.setAttribute('x2',x);S.pl.setAttribute('y1',B);S.pl.setAttribute('y2',y);
S.pt.setAttribute('x',V(Math.max(x,78)));S.pt.setAttribute('y',V(y-11));W(S.pt,'頂上 '+Math.round(Math.exp(q))+'円');
S.dk.forEach(function(o){o[1].setAttribute('x',V(U(o[0])));o[1].setAttribute('y',B+18)});
S.dn.forEach(function(e,j){e.setAttribute('y',sc===3?52:34);op(e,sc===5?0:j?s(c,.6,.9):1-s(c,.1,.4))})
op(S.n3,sc===3?s(t,17,17.6):0);op(S.n4,sc===3?1:0);
var z=U(S.m);S.old.setAttribute('x1',z);S.old.setAttribute('x2',z);S.old.setAttribute('y1',B);S.old.setAttribute('y2',B-h*.75);op(S.old,sc===5?c:0);
S.ar.set(z,B-16,Math.min(z-1,x+4),B-16);op(S.ar.g,sc===5?s(c,.5,.9):0);}
// 物差し
op(S.r,s4);var P=t<25.2?.4-.35*s(t,23,25):.05+.1*s(t,25.4,26.8);if(t<23)P=.4;x=92+178*S.u(P,2);
S.cu.setAttribute('x1',x);S.cu.setAttribute('x2',x);S.cu.setAttribute('y1',120-84*S.L(P));S.cd.setAttribute('cx',x);S.cd.setAttribute('cy',120-84*S.L(P));
S.rl.forEach(function(o){W(o.t,o.f(P))});
op(S.e,s5);op(S.e2,s(t,31.2,31.8))}});
/* aria: 約33秒のアニメーション。10人の客単価に2つの山を当てはめ、10,400円の客の真上に置いた山を細くしていくと、対数尤度は0.07円より細いところでふつうの解を追い抜き、どこまでも上がる。もう1つの広い山が残り9人を支えるからで、幅に下限を置くとふつうの解が一番に戻る。 */
Teaser.start({day:91,bounds:[0,5.6,15.2,22.5,30,34],gate:5.2,
captions:[
'<span class="A">10人の客単価</span>に2つの山を当てはめたら、片方が<span class="D">標準偏差0.0001円の針</span>に。計算のバグ？',
'<span class="D">山</span>を1人の真上で細くしていくと、対数尤度は<span class="B">ふつうの解</span>を追い抜き、<b>どこまでも上がる</b>。',
'山が1つなら、細くすると残りの客を見捨てて負ける。2つなら、<span class="B">広い山</span>が残り9人を支える。',
'だからソフトには<b>分散の下限</b>がある。壁で<span class="D">細い針</span>を禁じると、<span class="B">ふつうの解</span>が一番に戻る。',
'尤度に<b>最大値がない</b>こともある。<span class="D">極端に細い山</span>が出たら、発見ではなく発散を疑う。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var D=S.D=[2.1,2.8,3,3.4,3.9,4.2,4.6,8.5,9.2,10.4],N=S.N=function(v,m,s){return Math.exp(-(v-m)*(v-m)/2/s/s)/s/Math.sqrt(2*Math.PI)};
// 半々の混合正規を当てはめる（単位は千円）。fix なら片方の山は 10.4 の真上、幅 s も固定
var em=function(m,s,fix,M,G){for(var k=0;k<200;k++){var M0=M,s0=s,W=0,A=0,B=0,w=0,a=0,b=0,q=D.map(function(v){var p=N(v,m,s);return p/(p+N(v,M,G))});
D.forEach(function(v,i){w+=q[i];a+=q[i]*v;W+=1-q[i];A+=(1-q[i])*v});M=A/W;if(!fix)m=a/w;
D.forEach(function(v,i){b+=q[i]*(v-m)*(v-m);B+=(1-q[i])*(v-M)*(v-M)});G=Math.sqrt(B/W);if(!fix)s=Math.sqrt(b/w);if(Math.abs(M-M0)+Math.abs(s-s0)<1e-9)break}
return{m:m,s:s,M:M,G:G,l:D.reduce(function(z,v){return z+Math.log(.5*N(v,m,s)+.5*N(v,M,G))},0)}};
S.or=em(9.4,.8,0,3.4,.8);
// 幅の目盛り e＝log10(標準偏差)。0（千円）から −7（0.0001円）まで
S.tb=[];for(i=0;i<=80;i++){var a=em(10.4,Math.pow(10,-i*.0875),1,3.4,.8),b=i>30?a:em(10.4,Math.pow(10,-i*.0875),1,4.6,2.4);S.tb.push(a.l>b.l?a:b)}
S.at=function(e){var z=Math.max(0,Math.min(79.999,-e/.0875)),k=Math.floor(z),f=z-k,p=S.tb[k],q=S.tb[k+1];return{m:10.4,s:Math.pow(10,e),M:p.M+(q.M-p.M)*f,G:p.G+(q.G-p.G)*f,l:p.l+(q.l-p.l)*f}};
S.yen=function(e){var v=Math.pow(10,e+3);return(v>=1?Math.round(v):v.toFixed(Math.min(4,Math.ceil(-Math.log(v)/Math.LN10-1e-9))))+'円'};
var X=S.X=function(v){return 18+25*v};
// 枠より高い山は、上端 top に近づくところで丸めて収める（続きは矢印で示す）
S.hill=function(m,s,h,B,top){var d='',T=B-top,x;for(var i=-32;i<=32;i++){x=X(m+s*i/8);if(x<10||x>350)continue;var y=h*N(m+s*i/8,m,s);d+=(d?'L':'M'+x.toFixed(1)+','+B+'L')+x.toFixed(1)+','+(B-y/Math.pow(1+Math.pow(y/T,6),1/6)).toFixed(1)}return d+'V'+B};
// 上の図：客単価の軸と2つの山
var g=S.g=el('g',{},svg);
S.wide=el('path',{'class':'fb lb','fill-opacity':.2,'stroke-width':2.5},g);S.nar=el('path',{'fill-opacity':.25,'stroke-width':2.5,'stroke-linejoin':'round'},g);
S.up=H.arrow(g,'d');S.ax=el('line',{x1:10,x2:350,'class':'li','stroke-width':1.5},g);S.dot=D.map(function(v){return el('circle',{cx:X(v),r:5,'class':'fa'},g)});
S.tk=[3,6,9].map(function(v){return tx(g,X(v),0,v+'千円','s')});S.w=tx(g,X(10.4)-14,0,'','D h','end');
var q=S.q=el('g',{},svg);S.q1=[tx(q,14,34,'予想していた答え','B b','start'),tx(q,14,34,'返ってきた答え','D b','start')];S.q2=tx(q,180,268,'バグ？　それとも計算どおり？','b');
// 下の図：対数尤度と幅
var c=S.c=el('g',{},svg),E=S.E=function(e){return 24-44*e},Y=S.Y=function(l){return 262-6.8*(l+28)};
S.wall=el('g',{},c);S.wr=el('rect',{y:152,height:114,style:'fill:var(--line)'},S.wall);S.wv=el('line',{y1:146,y2:266,'class':'li','stroke-width':4},S.wall);S.wt=tx(S.wall,0,250,'禁止する幅','s');
el('path',{d:'M16,266H350','class':'li','stroke-width':1.5},c);
[[-3,'1円'],[-5,'0.01円']].forEach(function(r){tx(c,E(r[0]),284,r[1],'s')});tx(c,16,284,'千円','s','start');tx(c,352,284,'0.0001円','s','end');
S.ol=el('line',{x1:16,x2:350,y1:Y(S.or.l),y2:Y(S.or.l),'class':'lb','stroke-width':2.5,'stroke-dasharray':'6 5'},c);S.ot=tx(c,18,Y(S.or.l)-11,'ふつうの解 −18.9','B b','start');
S.path=function(e){var d='',i;for(i=0;i<=70;i++)d+=(i?'L':'M')+E(e*i/70).toFixed(1)+','+Y(S.at(e*i/70).l).toFixed(1);return d};
S.gh=el('path',{d:S.path(-7),'class':'ld',fill:'none','stroke-width':3,'stroke-opacity':.38},c);S.cv=el('path',{'class':'ld',fill:'none','stroke-width':3.5},c);
S.pt=el('circle',{r:7},c);S.ln=tx(c,18,166,'','h','start');S.ov=tx(c,E(-4.1)+4,232,'0.07円で追い抜く','D b','start');
S.inf=H.arrow(c,'d');S.it=tx(c,320,150,'上限なし','D b','end');
// 場面3：山1つと山2つ
var h=S.h=el('g',{},svg);S.p=[0,1].map(function(j){var y=[122,264][j],o={y:y};
tx(h,14,y-88,j?'山が2つ':'山が1つ','b','start');o.b=j?el('path',{'class':'fb lb','fill-opacity':.2,'stroke-width':2.5},h):null;o.n=el('path',{'class':'fd ld','fill-opacity':.25,'stroke-width':2.5},h);o.a=H.arrow(h,'d');
el('line',{x1:10,x2:350,y1:y,y2:y,'class':'li','stroke-width':1.5},h);
o.d=D.map(function(v){return el('circle',{cx:X(v),cy:y,r:5,'class':'fa'},h)});
o.r=tx(h,264,y-54,j?'尤度は ∞ へ':'尤度は 0 へ','h','end');o.k=tx(h,14,y+23,j?'9人は広い山が担当、針は1人だけを担当':'9人を見捨てる','','start');return o});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,E=S.E,Y=S.Y;
var sc=t<5.8?1:t<15.35?2:t<22.75?3:t<30.2?4:5;
op(S.q,1-s(t,5.4,5.8));op(S.h,H.io(t,15.4,16,22.3,22.7));
var on=sc===1?1-s(t,5.4,5.8):sc===2?H.io(t,5.9,6.5,14.9,15.3):sc===4?H.io(t,22.8,23.4,29.8,30.1):sc===5?s(t,30.3,30.9):0;op(S.g,on);op(S.c,sc===1?0:on);
// 幅 e と、いま描いている解
var e=sc===2?-1.2*s(t,7,8.8)-5.8*s(t,9,13.4):sc===4?-7+4*s(t,24,27.6):-7,p=S.at(e),ord=sc===4&&p.l<S.or.l||sc===1&&t<2.5;
var v=ord?S.or:p,B=sc===1?210:112,top=sc===1?52:18,h=sc===1?300:190,c=ord?'b':'d';
var f=sc===1?Math.max(1-s(t,2.1,2.45),s(t,2.55,3)):1; // 予想の解から返ってきた解へ
S.wide.setAttribute('d',S.hill(v.M,v.G,h*.5,B,top));S.nar.setAttribute('d',S.hill(v.m,v.s,h*.5,B,top));S.nar.setAttribute('class','f'+c+' l'+c);op(S.wide,f);op(S.nar,f);
S.up.set(X(10.4),B,X(10.4),top-4);op(S.up.g,ord?0:f*(1-s(v.s,.05,.12)));
S.ax.setAttribute('y1',B);S.ax.setAttribute('y2',B);S.dot.forEach(function(d){d.setAttribute('cy',B)});S.tk.forEach(function(d){d.setAttribute('y',B+20)});
S.w.setAttribute('y',sc===1?84:46);S.w.textContent='標準偏差 '+(sc===5?'→ 0':ord?'約780円':S.yen(e));S.w.setAttribute('class',c.toUpperCase()+' h');op(S.w,sc===1?s(t,2.8,3.3):ord?.999:1);
op(S.q1[0],s(t,.2,.6)*(1-s(t,2.1,2.45)));op(S.q1[1],s(t,2.55,3));op(S.q2,s(t,3.8,4.4));
// 対数尤度
S.cv.setAttribute('d',S.path(sc===5?-7:sc===2?Math.min(e,-.001):-.001));op(S.cv,sc===4?0:1);op(S.gh,sc===4?1:0);
S.pt.setAttribute('class','f'+c);S.pt.setAttribute('cx',ord?E(Math.log(v.s)/Math.LN10):E(e));S.pt.setAttribute('cy',Y(v.l));op(S.pt,sc===5?0:1);
S.ln.textContent=(sc===4?'最高点 ':'対数尤度 ')+v.l.toFixed(1).replace('-','−');S.ln.setAttribute('class',c.toUpperCase()+' h');op(S.ln,sc===5?0:1);
op(S.ov,sc===2?s(t,12.2,12.7):0);op(S.wall,sc===4?s(t,23.4,23.9):0);
S.wr.setAttribute('x',E(e));S.wr.setAttribute('width',350-E(e));S.wv.setAttribute('x1',E(e));S.wv.setAttribute('x2',E(e));S.wt.setAttribute('x',(E(e)+350)/2);op(S.wt,s(e,-5,-4.4));
S.inf.set(332,Y(-12.4),332,Y(-12.4)-22*s(t,31,31.8)-.1);op(S.inf.g,sc===5?s(t,31,31.3):0);op(S.it,sc===5?s(t,31.2,31.8):0);
// 山1つと山2つを同じ幅で細くする
var z=.5-3.5*s(t,16.8,19.8),w=Math.pow(10,z),u=S.at(Math.min(0,z)),k=s(t,16.9,18.6);
S.p.forEach(function(o,j){var a=j?.5:1,H0=j?190:260;o.n.setAttribute('d',S.hill(10.4,w,H0*a,o.y,o.y-92));
if(o.b)o.b.setAttribute('d',S.hill(u.M,u.G,H0*a,o.y,o.y-92));
o.a.set(X(10.4),o.y,X(10.4),o.y-96);op(o.a.g,1-s(w,.05,.12));
o.d.forEach(function(d,i){op(d,j||i===9?1:1-.75*k)});op(o.r,s(t,19.6,20.2));op(o.k,s(t,18.6,19.2))})}});
/* aria: 約34秒のアニメーション。90日で観察を終えた会員20本ぶんの継続日数の帯を、解約した人もまだ続いている人も全部つなぎ、解約の件数で等分すると1件あたり403日になる。平均43日や81日の曲線では90日後に残る割合が実際の80%より低すぎ、403日で一致する。 */
Teaser.start({day:92,bounds:[0,5.8,15,22.8,30,34],gate:5.4,
captions:[
'会員1,000人を<b>90日</b>観察。<span class="D">解約</span>は200人、<span class="B">800人はまだ続いている</span>。平均継続日数は何日？',
'<span class="A">解約した人</span>も<span class="B">続いている人</span>も、観察した日数を全部つなぐ。<span class="D">解約1件</span>あたり<b>403日</b>。',
'平均43日や81日なら、90日後に残る人は<span class="A">実際の80%</span>にまるで届かない。合うのは<b>403日</b>。',
'精度を決めるのは人数ではなく、<span class="D">解約の件数</span>。同じ10件を集めるなら、人数で縮むのは<b>待つ時間だけ</b>。',
'解約率が一定なら、平均は<b>総観察時間</b>÷<span class="D">解約件数</span>。<span class="B">続いている人</span>の日数も捨てない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,cr=function(p,r){return el('path',{d:'M'+-r+','+-r+'L'+r+','+r+'M'+-r+','+r+'L'+r+','+-r,'class':'ld','stroke-width':3.5,'stroke-linecap':'round'},p)};
// 20本＝1000人（1本50人）。解約は4本で平均43日、残り16本は90日
var ch=S.ch={3:52,8:12,12:77,17:31},cum=0;
var g=S.g=el('g',{},svg);S.x0=function(d){return 14+2.2*d};S.x1=function(d){return 12+.8*d};S.y0=function(i){return 34+8.6*i};S.y1=function(r){return 30+42*r};
S.b=[];S.k=[];for(i=0;i<20;i++){var d=ch[i]||90,a=cum,b=cum+d,r=Math.floor(a/403+1e-9),R=403*(r+1),o={i:i,d:d,end:b,p:[]};cum=b;
(b>R?[[a,R,r],[R,b,r+1]]:[[a,b,r]]).forEach(function(q){o.p.push({a:q[0]-a,w:q[1]-q[0],r:q[2],u:q[0]-403*q[2],e:el('rect',{'class':ch[i]?'fa':'fb','fill-opacity':ch[i]?.75:.45},g)})});S.b.push(o)}
S.b.forEach(function(o){if(ch[o.i]){var q=o.p[o.p.length-1];S.k.push({i:o.i,d:o.d,r:q.r,u:q.u+q.w,n:S.k.length,e:cr(g,4)})}});
S.tot=cum;
var q=S.q=el('g',{},svg);el('line',{x1:S.x0(90)+2,x2:S.x0(90)+2,y1:26,y2:208,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},q);
S.day=tx(q,14,24,'','b','start');tx(q,346,24,'1本＝50人','s','end');
S.q1=[tx(q,226,112,'まだ続いている','B b','start'),tx(q,226,134,'800人','B h','start'),tx(q,226,172,'× 解約 200人','D b','start')];
S.q2=[tx(q,14,240,'解約した人だけで平均すると','','start'),tx(q,346,242,'43日？','h','end')];S.q3=[tx(q,14,274,'続いている人は90日として平均すると','','start'),tx(q,346,276,'81日？','h','end')];
S.n=[tx(g,14,222,'','b','start'),tx(g,346,222,'','D b','end')];S.r=tx(g,180,262,'解約1件あたり 403日','h');S.rs=tx(g,180,287,'','s');
// 場面3：残る割合の曲線
var c=S.c=el('g',{},svg),X=S.X=function(d){return 48+1.5*d},Y=S.Y=function(p){return 226-176*p};
el('path',{d:'M48,40V226H350','class':'li',fill:'none','stroke-width':1.5},c);[[0,'0'],[.5,'50%'],[1,'100%']].forEach(function(v){tx(c,42,Y(v[0])+4,v[1],'s','end')});
[0,90,180].forEach(function(d){tx(c,X(d),244,d+'日','s')});tx(c,350,56,'まだ続いている割合','B b','end');
el('line',{x1:X(90),x2:X(90),y1:66,y2:226,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
S.ar=el('path',{'class':'fb','fill-opacity':.15},c);S.cv=el('path',{'class':'lb',fill:'none','stroke-width':3.5},c);S.cw=el('path',{'class':'lb',fill:'none','stroke-width':2.5,'stroke-dasharray':'5 5'},c);
S.pt=el('circle',{cx:X(90),r:6.5,'class':'fb'},c);S.pl=tx(c,X(90)+12,0,'','B b','start');
el('circle',{cx:X(90),cy:Y(.8),r:9.5,'class':'la','stroke-width':3.5,fill:'none'},c);S.ac=tx(c,X(90)+18,Y(.8)-9,'実際 80%','A b','start');
S.m=tx(c,180,282,'','h');
// 場面4：同じ10件が集まるまで（平均400日、j件目の期待時刻）
var w=S.w=el('g',{},svg);S.W=function(d){return 14+.27*d};
S.rc=[[50,28],[10,152]].map(function(v){var n=v[0],y=v[1],o={T:[0],dots:[],k:[],n:n};for(var j=1;j<=10;j++)o.T.push(o.T[j-1]+400/(n-j+1));
tx(w,14,y,n+'人を観察','b','start');for(j=0;j<n;j++){var u=n===50?(j*7)%50:(j*3)%10;o.dots[j]=el('circle',{cx:20+13.2*(u%25),cy:y+19+15*Math.floor(u/25),r:5},w)}
y+=n===50?62:48;el('line',{x1:14,x2:346,y1:y,y2:y,'class':'li','stroke-width':1.5},w);o.l=el('line',{x1:14,y1:y,y2:y,'class':'la','stroke-width':6},w);
o.t=tx(w,14,y+28,'','A h','start');o.c=tx(w,346,y+28,'','D h','end');return o});
S.we=tx(w,180,262,'どちらも解約10件ぶん ＝ 精度は同じ','b');tx(w,180,287,'平均400日・解約率が一定のとき。時刻は期待値','s');
return S},
render:function(S,t,H){var W=function(e,v){if(e._v!==v){e._v=v;e.textContent=v}};var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},cm=function(n){return String(n).replace(/\B(?=(\d{3})+$)/g,',')};
var fin=t>29.5,on5=s(t,30.2,30.8);
op(S.q,1-s(t,5.8,6.2));op(S.g,fin?on5:1-s(t,14.8,15.2));op(S.c,H.io(t,15.3,15.9,22.6,23));op(S.w,H.io(t,23.1,23.7,29.7,30.1));
// 帯：左の一覧で伸び、4段につめ直す
var day=90*s(t,.3,2.6),tot=0,ev=0;W(S.day,Math.round(day)+'日目');
var act=t<15.3||fin,pos=act?S.b.map(function(o){var k=fin?1:s(t,6.4+.22*o.i,7.3+.22*o.i);if(k>.9){tot+=o.d;if(S.ch[o.i])ev++}
o.p.forEach(function(p){var a0=Math.min(p.a,day),b0=Math.min(p.a+p.w,day),x=S.x0(a0)*(1-k)+S.x1(p.u)*k,w=2.2*(b0-a0)*(1-k)+(.8*p.w)*k;
p.e.setAttribute('x',V(x));p.e.setAttribute('width',V(Math.max(0,w-1.2*k)));p.e.setAttribute('y',V(S.y0(o.i)*(1-k)+S.y1(p.r)*k));p.e.setAttribute('height',V(5.6+18.4*k))});return k}):[];
if(act)S.k.forEach(function(c){var k=pos[c.i],z=fin?1:s(t,12,13),x=S.x0(c.d)+7,x1=S.x1(c.u)-7;x1+=(346-x1)*z;var y=S.y0(c.i)+2.8,y1=S.y1(c.r)+12;y1+=(S.y1(c.n)+12-y1)*z;
c.e.setAttribute('transform','translate('+V(x+(x1-x)*k)+','+V(y+(y1-y)*k)+')');op(c.e,day>=c.d?1:0)});
S.q1.forEach(function(e,i){op(e,s(t,2.6,3.1))});S.q2.forEach(function(e){op(e,s(t,3.2,3.7))});S.q3.forEach(function(e){op(e,s(t,4,4.5))});
var on2=fin?1:s(t,6.6,7.1);W(S.n[0],'総観察時間 '+cm(50*tot)+'日');W(S.n[1],'解約 '+50*ev+'件');op(S.n[0],on2);op(S.n[1],on2);
op(S.r,fin?1:s(t,12.8,13.4));W(S.rs,fin?'解約者だけなら43日、90日で止めた平均なら81日':'80,600 ÷ 200。1段の長さが403日');op(S.rs,fin?1:s(t,13.2,13.8));
// 平均 m の指数分布なら、90日後に何%残るか
var m=43*Math.pow(81/43,s(t,17,17.9))*Math.pow(403/81,s(t,18.8,20.4)),P=function(d){return Math.exp(-d/m)},f=function(x){return S.Y(P((x-48)/1.5))},a=H.curve(f,48,183,40);
if(t>15.2&&t<23.1){S.cv.setAttribute('d',a);S.cw.setAttribute('d',H.curve(f,183,348,40));S.ar.setAttribute('d',a+'V226H48z');
S.pt.setAttribute('cy',V(S.Y(P(90))));S.pl.setAttribute('y',V(S.Y(P(90))-10));W(S.pl,Math.round(100*P(90))+'%');op(S.pl,1-s(m,150,220));
W(S.m,m>402?'平均 403日 なら合う':'平均 '+Math.round(m)+'日だとすると')}
// 10件そろうまで
var z=s(t,24,28),T=1172*Math.pow(z,1.8);if(t>23&&t<30.2)S.rc.forEach(function(o){var e=0;while(e<10&&o.T[e+1]<=T+.2)e++;var u=Math.min(T,o.T[10]);
o.dots.forEach(function(d,j){d.setAttribute('class',j<e?'fd':'fb');d.setAttribute('fill-opacity',j<e?1:.45)});
o.l.setAttribute('x2',V(S.W(u)+.1));W(o.t,cm(Math.round(u))+'日');W(o.c,'解約 '+e+'件')});op(S.we,s(t,28,28.6))}});
/* aria: 約34秒のアニメーション。CVR3%の仮定に100人が投票すると、下げろが97票、上げろが3票。1票の重さは33.3と1.03なので、積み上げると高さ100どうしで釣り合う。仮定を6%や2%にずらすと票の合計が3%へ押し戻し、売上の平均では大口客1人が残り9人ぶんの力で引っぱる。 */
Teaser.start({day:93,bounds:[0,5.8,14.6,22.6,30,34],gate:5.4,
captions:[
'「CVRは3%」に100人が投票。<span class="A">買った3人は「上げろ」</span>、<span class="B">買わない97人は「下げろ」</span>。3%は下がる？',
'票の重さが違う。<span class="A">買った1人</span>は33.3、<span class="B">買わない1人</span>は1.03。積むと<b>ぴったり同じ高さ</b>。',
'仮定が6%なら<span class="B">下げろ</span>、2%なら<span class="A">上げろ</span>が勝つ。票の合計が0になる点が<span class="D">最尤推定値</span>。',
'売上の平均では、票の重さは平均からの差。<span class="A">大口客1人</span>が<span class="B">残り9人</span>ぶんの力で<span class="D">平均</span>を引っぱる。',
'この票が<b>スコア関数</b>。正しい値では<b>期待値が0</b>。手元の票の合計を0にする点が、<span class="D">最尤推定値</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 100人の票。▲▼ が板になって左右の柱に積まれる
var g=S.g=el('g',{},svg);S.up=[18,51,84];S.v=[];var a=0,b=0;
for(i=0;i<100;i++){var u=S.up.indexOf(i)>=0;S.v.push({u:u,n:u?a++:b++,x:336.5-16.5*Math.floor(i/5),y:62+18*(i%5),e:el('path',{'class':u?'fa':'fb','fill-opacity':u?.85:.55},g)})}
var q=S.q=el('g',{},svg);tx(q,180,34,'訪問者100人の投票','b');S.q1=[tx(q,100,172,'▲ 3票','A h'),tx(q,260,172,'▼ 97票','B h')];S.q2=tx(q,180,206,'多数決なら、圧倒的に「下げろ」？','b');
// 柱、合計、CVR のつまみ
var c=S.c=el('g',{},svg);el('line',{x1:14,x2:346,y1:190,y2:190,'class':'li','stroke-width':1.5},c);
S.tl=el('line',{x1:112,x2:248,y1:85,y2:85,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
S.l=[tx(c,65,210,'','A b'),tx(c,295,210,'','B b')];S.h=[tx(c,65,0,'','A h'),tx(c,295,0,'','B h')];
S.sl=tx(c,180,128,'票の合計','s');S.sm=tx(c,180,154,'','D h');
var k=S.k=el('g',{},svg),X=S.X=function(p){return 40+3500*p};S.kl=el('line',{x1:X(0),x2:X(.08),y1:250,y2:250,'class':'li','stroke-width':2},k);
[0,2,3,4,6,8].forEach(function(v){tx(k,X(v/100),273,v+'%',v===3?'b':'s')});
S.ar=H.arrow(k,'d');S.kn=el('circle',{cy:250,r:8,'class':'fd'},k);S.kt=tx(k,180,292,'仮定するCVR（データは100人中3件）','s');S.kf=tx(k,180,293,'0.03×33.3 − 0.97×1.03 ＝ 0','b');
// 場面4：大口客が平均を引っぱる（単位は千円）
var m=S.m=el('g',{transform:'translate(0,-6)'},svg),Z=S.Z=function(v){return 24+5.6*v};tx(m,14,44,'10人の売上','b','start');
S.D=[2,3,3,4,4,4,5,5,6];var st={};S.d=S.D.map(function(v){st[v]=(st[v]||0)+1;return el('circle',{cx:Z(v),cy:126-13*(st[v]-1),r:5.2},m)});
S.big=el('circle',{r:9},m);S.bt=tx(m,0,96,'','A b');
el('line',{x1:14,x2:346,y1:134,y2:134,'class':'li','stroke-width':3},m);[0,20,40,60].forEach(function(v){tx(m,v===60?348:Z(v),154,v?v/10+'万円':'0','s',v===60?'end':'middle')});
S.fu=el('path',{'class':'fd'},m);S.mt=tx(m,0,182,'','D h','start');
S.tb=H.arrow(m,'b');S.ta=H.arrow(m,'a');S.tk=el('circle',{cx:180,cy:218,r:8,'class':'fd'},m);
S.tt=[tx(m,172,246,'','B b','end'),tx(m,190,246,'','A b','start')];tx(m,180,284,'引く力＝金額 − 平均（正規分布、÷σ²は省略、千円）','s');
return S},
render:function(S,t,H){var W=function(e,v){if(e._v!==v){e._v=v;e.textContent=v}};var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},sg=function(v,d){v=+v.toFixed(d||0);return(v>0?'＋':v<0?'−':'')+Math.abs(v).toFixed(d||0)};
var fin=t>29.6,on5=s(t,30.2,30.8),onk=fin?on5:1-s(t,22.4,22.8);
op(S.q,1-s(t,5.6,6));op(S.g,onk);op(S.c,fin?on5:s(t,6,6.5)*onk);op(S.k,fin?on5:s(t,2.6,3.1)*onk);op(S.m,H.io(t,22.9,23.5,29.7,30.1));
S.q1.forEach(function(e,i){op(e,s(t,1.4+.6*i,1.9+.6*i))});op(S.q2,s(t,3.4,4));
// 仮定する p。6% と 2% から手を離すと、票の合計の向きに 3% へ戻る
var p=fin?.03:.03+.03*s(t,15.2,16.1)*(1-s(t,16.9,18.6))-.01*s(t,18.8,19.5)*(1-s(t,20.2,21.5));
var A=1/p,B=1/(1-p),U=1.05,L=190,cb=0,ca=0;
if(t<23||fin)S.v.forEach(function(o){var t0=o.u?10.4+.65*o.n:6.6+.03*o.n,k=fin?1:s(t,t0,t0+.7),w=o.u?A:B,x0=o.u?20:250,y0=L-U*w*o.n,y1=y0-U*w+(o.u?1.5:.25),r=5.4;if(k>.95){if(o.u)ca++;else cb++}
var T=o.u?[[-r,r],[0,-r],[0,-r],[r,r]]:[[0,r],[-r,-r],[r,-r],[0,r]],R=[[x0,y0],[x0,y1],[x0+90,y1],[x0+90,y0]];
o.e.setAttribute('d','M'+T.map(function(q,i){return V(o.x+q[0]+(R[i][0]-o.x-q[0])*k)+','+V(o.y+q[1]+(R[i][1]-o.y-q[1])*k)}).join('L')+'z');op(o.e,fin?1:s(t,.1+.012*(o.x+o.y)/3,.5+.012*(o.x+o.y)/3))});
var sa=ca*A,sb=cb*B;W(S.h[0],sg(sa));W(S.h[1],sg(-sb));S.h[0].setAttribute('y',V(L-U*sa-8));S.h[1].setAttribute('y',V(L-U*sb-8));op(S.h[0],fin?1:s(t,12.4,12.8));op(S.h[1],fin?1:s(t,10.2,10.6));
W(S.l[0],ca+'票 × '+A.toFixed(1));W(S.l[1],cb+'票 × '+B.toFixed(2));
var on2=fin?1:1-s(t,14.7,15.1);op(S.tl,fin?1:s(t,12.6,13)*on2);
var on3=fin?1:s(t,12.6,13.2);op(S.sl,on3);op(S.sm,on3);W(S.sm,sg(3*A-97*B));
var x=S.X(p),f=(3*A-97*B)*.5;S.kn.setAttribute('cx',V(x));S.ar.set(x,250,x+f+(f?8*Math.sign(f):0),250);op(S.ar.g,Math.min(1,Math.abs(f)/5));
op(S.kt,fin?0:1);op(S.kf,fin?1:0);
// 大口客の売上 4千円 → 5.4万円
var b=4+50*s(t,24.4,27.6),M=(36+b)/10,up=Math.max(0,b-M),dn=0;S.D.forEach(function(v,i){if(v>M)up+=v-M;else dn+=M-v;S.d[i].setAttribute('class',v>M+1e-9?'fa':'fb')});
S.big.setAttribute('cx',V(S.Z(b)));S.big.setAttribute('cy',b>8?124:124-34*(1-s(b,4,8)));S.big.setAttribute('class','fa');S.bt.setAttribute('x',V(Math.max(66,Math.min(300,S.Z(b)))));S.bt.setAttribute('y',104-34*(1-s(b,20,30)));W(S.bt,'大口客 '+(b<9.95?b.toFixed(0)+'千円':(b/10).toFixed(1)+'万円'));
var z=S.Z(M);S.fu.setAttribute('d','M'+V(z)+',136l9,17h-18z');S.mt.setAttribute('x',V(z-9));W(S.mt,'平均 '+M.toFixed(1)+'千円');
S.tb.set(180,218,180-3.2*dn-8,218);S.ta.set(180,218,180+3.2*up+8,218);
W(S.tt[0],(M>6?'残り9人 ':'平均より下 ')+sg(-dn));W(S.tt[1],(M>6?'大口1人 ':'平均より上 ')+sg(up))}});
/* aria: 約34秒のアニメーション。画面Aと画面Bの1人分の対数尤度の山が、データのたびに左右へ動く。真の値に置いた接線の傾きは、山の尖った画面Aのほうが2倍大きく振れる。山は人数分だけ足し算で尖り、画面Aの100人と画面Bの400人が同じ形になる。 */
Teaser.start({day:94,bounds:[0,5.2,14.8,22,29.6,34],gate:4.8,
captions:[
'滞在時間は、<span class="B">画面B</span>のほうが2倍ばらつく。では、<span class="D">スコア＝対数尤度の傾き</span>が大きくぶれるのは？',
'1人分のデータで描く山は、人が変わるたびに動く。<span class="D">真の値での傾き</span>は、<span class="A">A</span>のほうが<b>2倍</b>大きく振れる。',
'頂点のずれは<span class="B">B</span>が2倍。でも山の尖りは<span class="A">A</span>が4倍。差し引き、<span class="D">傾き</span>は<span class="A">A</span>が2倍。',
'傾きの分散が<span class="D">情報量</span>。人数分だけ足せる。<span class="A">A</span>の100人に並ぶには、<span class="B">B</span>は<b>400人</b>。',
'<span class="D">傾き</span>がよくぶれる＝山が尖っている。だから1件が多くを語る。これが<b>フィッシャー情報量</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var C=S.C=114,W=S.W=2.6,K=S.K=32; // 横 2.6px=1分、縦 32px=対数尤度1
S.ang=function(v){return Math.atan(v*K/W)}; // 画面での接線の角度
S.pan=[{c:'a',C:'A',n:'画面A',sd:10,top:46},{c:'b',C:'B',n:'画面B',sd:20,top:186}];
// 場面1：滞在時間の分布（標準偏差10分と20分、面積は同じ）
var q=S.q=el('g',{},svg);
S.q1=S.pan.map(function(p,k){var g=el('g',{},q),y=112+100*k,f=function(x){var z=(x-180)/(3*p.sd);return y-820/p.sd*Math.exp(-z*z/2)};
 el('path',{d:H.curve(f,14,346,90)+'z','class':'f'+p.c+' l'+p.c,'fill-opacity':.2,'stroke-width':2},g);
 tx(g,14,y-60,p.n,p.C+' b','start');tx(g,14,y-42,'標準偏差 '+p.sd+'分','s','start');return g});
S.ql=el('g',{},q);el('line',{x1:180,x2:180,y1:24,y2:214,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},S.ql);tx(S.ql,180,230,'平均 μ','s');
S.q2=el('g',{},q);tx(S.q2,180,262,'スコアが大きくぶれるのは A？　B？','b');tx(S.q2,180,286,'ぶれるのは、良いこと？　悪いこと？','');
// 1人12回分のずれ（標準正規の12等分点。標準偏差がちょうど1になるよう調整）
var z=[1.7317,1.1503,.8122,.5485,.3186,.1046],m=0;z.forEach(function(v){m+=v*v/6});m=Math.sqrt(m);
S.z=[.5485,-.8122,1.1503,-.3186,.1046,-1.7317,.8122,-.1046,1.7317,-.5485,.3186,-1.1503].map(function(v){return v/m});
// 場面2・3・5
var g=S.g=el('g',{},svg);
el('line',{x1:C,x2:C,y1:34,y2:278,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);tx(g,C,293,'真の μ','s');
S.pan.forEach(function(p){
 p.m=el('path',{'class':'l'+p.c,fill:'none','stroke-width':3.5,'stroke-linecap':'round'},g);
 p.t=tx(g,8,p.top-18,p.n,p.C+' b','start');
 p.l=el('line',{'class':'ld','stroke-width':4,'stroke-linecap':'round'},g);p.d=el('circle',{r:5.5,'class':'fd',cx:C},g);
 p.f=el('g',{},g);p.cy=p.top+40;el('circle',{cx:288,cy:p.cy,r:46,'class':'li',fill:'none','stroke-width':1.2,'stroke-opacity':.5},p.f);
 p.se=el('path',{'class':'fd','fill-opacity':.22},p.f);
 p.gh=S.z.map(function(z){var a=S.ang(z/p.sd);return el('line',{x1:288-46*Math.cos(a),x2:288+46*Math.cos(a),y1:p.cy+46*Math.sin(a),y2:p.cy-46*Math.sin(a),'class':'ld','stroke-width':2},p.f)});
 p.nd=el('line',{'class':'ld','stroke-width':4.5,'stroke-linecap':'round'},p.f);
 p.v=tx(g,288,p.cy+70,'標準偏差 '+(1/p.sd).toFixed(2),'D b');
 p.w=el('g',{},g);p.sh=H.arrow(p.w,p.c);
 p.s1=tx(p.w,350,p.top+6,'',p.C+' b','end');tx(p.w,350,p.top+30,'× 尖り '+1/p.sd/p.sd,'b','end');p.s2=tx(p.w,350,p.top+60,'','D h','end');
 p.e=tx(g,288,p.cy+70,'情報量 '+1/p.sd/p.sd,'D b')});
S.k=tx(g,288,26,'傾きの記録（12人）','s');
// 場面4：山の足し算。横 24px=1分
var c=S.c=el('g',{},svg);tx(c,180,28,'n人分の対数尤度を足した山（頂点をそろえて表示）','s');
el('line',{x1:180,x2:180,y1:44,y2:222,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
S.nb=el('path',{'class':'lb',fill:'none','stroke-width':8,'stroke-opacity':.45},c);S.na=el('path',{'class':'la',fill:'none','stroke-width':3},c);
S.ta=[tx(c,92,245,'','A h'),tx(c,92,267,'','D b')];S.tb=[tx(c,268,245,'','B h'),tx(c,268,267,'','D b')];
S.same=tx(c,180,293,'同じ尖り ＝ 同じ精度','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,C=S.C,W=S.W,K=S.K;
op(S.q,1-s(t,5.1,5.5));op(S.q1[0],s(t,.1,.7));op(S.q1[1],s(t,.9,1.5));op(S.ql,s(t,1.5,2));op(S.q2,s(t,2.6,3.2));
var fin=s(t,29.9,30.5),s3=io(t,14.9,15.5,21.7,22.1);
op(S.g,io(t,5.5,6.1,21.8,22.2)+fin);op(S.c,io(t,22.2,22.7,29.3,29.8));
// 頂点のずれ（標準偏差の何倍か）
var T0=6.6,P=.56,u=(t-T0)/P,i=Math.floor(u),z;
if(u<0)z=0;else if(i<12){var a=i?S.z[i-1]:0;z=a+(S.z[i]-a)*s(u-i,0,.6)}else z=S.z[11];
if(t>14.8)z=S.z[11]*(1-s(t,14.8,15.4))+s(t,16.2,18.2);if(t>25)z=1;
var f2=(1-s(t,14.7,15.2))*(t<25?1:0)+fin;
S.pan.forEach(function(p){var x=z*p.sd,sl=z/p.sd,A=S.ang(sl),y=p.top+K*z*z/2,R=2.45*p.sd,l=Math.max(-41,x-R),r=Math.min(41,x+R);
 p.m.setAttribute('d',H.curve(function(X){var d=((X-C)/W-x)/p.sd;return p.top+K*d*d/2},C+W*l,C+W*r,50));
 p.d.setAttribute('cy',y);
 [[p.l,C,y,36],[p.nd,288,p.cy,46]].forEach(function(e){var c=e[3]*Math.cos(A),n=e[3]*Math.sin(A);e[0].setAttribute('x1',e[1]-c);e[0].setAttribute('x2',e[1]+c);e[0].setAttribute('y1',e[2]+n);e[0].setAttribute('y2',e[2]-n)});
 op(p.f,f2);
 var M=0;S.z.forEach(function(v,k){M=Math.max(M,Math.abs(v)*(t>25?1:s(u,k,k+.6)))});var a=S.ang(M/p.sd),cx=46*Math.cos(a),sy=46*Math.sin(a);
 p.se.setAttribute('d','M288,'+p.cy+'l'+cx+','+(-sy)+'a46,46 0 0 1 0,'+2*sy+'zl'+(-cx)+','+(-sy)+'a46,46 0 0 0 0,'+2*sy+'z');p.gh.forEach(function(e,k){op(e,.38*(t>25?1:s(u,k+.55,k+.7)))});op(p.nd,t>25?0:1);
 op(p.v,s(t,13.2,13.7)*(1-s(t,14.7,15.1)));op(p.e,fin);
 op(p.w,s3);p.sh.set(C,p.top-16,C+W*x,p.top-16);p.s1.textContent='ずれ '+Math.abs(x).toFixed(0)+'分';p.s2.textContent='傾き '+Math.abs(sl).toFixed(2)});
op(S.k,t>25?0:1-s(t,14.7,15.1));
// 人数を増やす：100人までは同時、そこからはBだけ400人へ
var na=1+99*s(t,22.9,25),nb=na+300*s(t,25.6,28);
function hill(I){var R=Math.min(150,24*Math.sqrt(2*5.2/I));return H.curve(function(x){var d=(x-180)/24;return 52+K*I*d*d/2},180-R,180+R,60)}
S.na.setAttribute('d',hill(na/100));S.nb.setAttribute('d',hill(nb/400));
S.ta[0].textContent='A '+Math.round(na)+'人';S.ta[1].textContent='情報量 '+(na/100).toFixed(2);S.tb[0].textContent='B '+Math.round(nb)+'人';S.tb[1].textContent='情報量 '+(nb/400).toFixed(2);
op(S.same,s(t,27.9,28.4))}});
/* aria: 約34秒のアニメーション。CVR 2%と50%のページで、同じ1000人から出した推定値のぶれを物差しの上に描く。何ポイントかで測ると2%のほうが細く情報量は約13倍。物差しを何%増しかに刻み直すと、2%の周りが引き伸ばされてぶれも広がり、今度は50%のほうが49倍になる。 */
Teaser.start({day:95,bounds:[0,5.2,13,22,29.6,34],gate:4.8,
captions:[
'成約が100人中<span class="A">2人</span>のページと、<span class="B">50人</span>のページ。CVRについて、1人分のデータが多くを語るのは？',
'CVRの差を「何ポイントか」で測る。同じ1000人なら、<span class="A">2%</span>のほうがぶれは小さく、<span class="D">情報量</span>は約13倍。',
'物差しを「何%増しか」に刻み直す。すると<span class="A">2%</span>のぶれが広がり、今度は<span class="B">50%</span>が<b>49倍</b>。',
'同じ＋5ポイントでも、<span class="A">2%→7%</span>は3.5倍、<span class="B">50%→55%</span>は1.1倍。伸びた所は、ぶれも伸びる。',
'<span class="D">情報量</span>は物差しとセットで決まる。ポイント差なら<span class="A">2%</span>、リフト率なら<span class="B">50%</span>が有利。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 物差し：lin は 1ポイント=5.35px、log は 1〜60% を同じ長さに。m で連続に刻み直す
var L=Math.log(60),X=S.X=function(p,m){return 24+(1-m)*5.35*p+m*321*Math.log(p)/L};
var D=function(p,m){return(1-m)*5.35+m*321/L/p}; // 物差しの伸び（1ポイントあたり px）
S.sd=function(p,m,n){return D(p,m)*Math.sqrt(p*(100-p)/n)};
S.bell=function(p,m,n,y,C){var x=X(p,m),s=S.sd(p,m,n);return H.curve(function(u){var z=(u-x)/s;return y-C/s*Math.exp(-z*z/2)},Math.max(8,x-3.6*s),Math.min(354,x+3.6*s),60)+'z'};
function bell(p,c){return el('path',{'class':'f'+c+' l'+c,'fill-opacity':.28,'stroke-width':2},p)}
// 場面1：100人ずつ
var q=S.q=el('g',{},svg);
S.pg=[['a','A',2,90],['b','B',50,270]].map(function(r,k){var g=el('g',{},q),o={k:r[2],x:r[3]-58.5},R=H.rng(11+k),a=[];
 for(i=0;i<100;i++)a.push([R(),i]);a.sort(function(u,v){return u[0]-v[0]});o.hit={};a.slice(0,r[2]).forEach(function(v){o.hit[v[1]]=1});
 tx(g,r[3],40,'CVR '+r[2]+'%',r[1]+' h');o.n=el('path',{style:'fill:var(--line)'},g);o.y=el('path',{'class':'f'+r[0]},g);o.t=tx(g,r[3],206,'',r[1]+' b');return o});
S.q2=el('g',{},q);tx(S.q2,180,244,'多くを語るのは 2%？　50%？','b');tx(S.q2,180,270,'それとも、どちらも同じ？','');
// 場面2・3：1本の物差しを刻み直す
var g=S.g=el('g',{},svg),Y=S.Y=222;
S.ba=bell(g,'a');S.bb=bell(g,'b');
S.hs=tx(g,180,24,'1人分の情報量の比','s');S.hd=tx(g,180,50,'','D h');
S.det=[0,1].map(function(m){var u=el('g',{},g),xa=m?24:54,xb=m?314:350;
 tx(u,xa,112,'2%のページ','A b','start');tx(u,xa,133,'ぶれ ±'+(m?'22%':'0.44pt'),'','start');tx(u,xa,153,'情報量 '+(m?'0.020':'51.0'),'D b','start');
 tx(u,xb,112,'50%のページ','B b','end');tx(u,xb,133,'ぶれ ±'+(m?'3.2%':'1.58pt'),'','end');tx(u,xb,153,'情報量 '+(m?'1':'4'),'D b','end');return u});
el('line',{x1:14,x2:350,y1:Y,y2:Y,'class':'li','stroke-width':2},g);
S.tk=[1,2,3,4,5,6,7,8,9,10,20,30,40,50,60].map(function(p){return{p:p,l:el('line',{y1:Y,y2:Y+7,'class':'li','stroke-width':1.5},g),
 t:tx(g,0,Y+23,p+(p==2||p==50?'%':''),p==2?'A b':p==50?'B b':'s')}});
S.r=[tx(g,180,Y+50,'「何ポイントか」の物差し（p）','b'),tx(g,180,Y+50,'「何%増しか」の物差し（log p）','b')];
S.cond=tx(g,180,Y+70,'','s');
// 場面4：同じ＋5ポイントの行き先
var c=S.c=el('g',{},svg);
function ruler(p,y,m,up){el('line',{x1:14,x2:350,y1:y,y2:y,'class':'li','stroke-width':2},p);[1,2,3,4,5,6,7,8,9,10,20,30,40,50,60].forEach(function(v){el('line',{x1:X(v,m),x2:X(v,m),y1:y,y2:y+(up?-6:6),'class':'li','stroke-width':1.5},p)})}
S.fl=['a','b'].map(function(k){return el('path',{'class':'f'+k,'fill-opacity':.4},c)});
ruler(c,74,0,1);ruler(c,222,1,0);
tx(c,180,28,'何ポイントか','b');[[2,'A b','2%'],[20,'s','20'],[40,'s','40'],[50,'B b','50%']].forEach(function(r){tx(c,X(r[0],0),61,r[2],r[1])});
tx(c,178,100,'どちらも ＋5ポイント','b');
S.o=el('g',{},c);tx(S.o,120,208,'3.5倍','h');tx(S.o,314,208,'1.1倍','h','end');tx(S.o,127,246,'2%→7%','A b');tx(S.o,350,246,'50%→55%','B b','end');
tx(c,180,278,'何%増しか','b');
// 場面5：2本の物差し
var e=S.e=el('g',{},svg);S.f=[0,1].map(function(m){var u=el('g',{},e),y=126+128*m;
 [[2,'a','A'],[50,'b','B']].forEach(function(r){bell(u,r[1]).setAttribute('d',S.bell(r[0],m,1000,y,180));tx(u,X(r[0],m),y+22,r[0]+'%',r[2]+' b')});
 ruler(u,y,m,0);tx(u,m?205:165,y-64,m?'何%増しかで測る':'何ポイントかで測る','b');tx(u,m?205:165,y-34,m?'50%が 49倍':'2%が 約13倍','D h');return u});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.q,1-s(t,5.1,5.5));
S.pg.forEach(function(o){var n=Math.round(100*s(t,.3,2.9)),a='',b='',h=0;for(var i=0;i<n;i++){var d='M'+(o.x+13*(i%10)-4.6)+','+(60+13*Math.floor(i/10))+'a4.6,4.6 0 1 0 9.2,0a4.6,4.6 0 1 0 -9.2,0';if(o.hit[i]){b+=d;h++}else a+=d}
 o.n.setAttribute('d',a||'M0,0');o.y.setAttribute('d',b||'M0,0');o.t.textContent=n+'人中 '+h+'人が成約'});
op(S.q2,s(t,3.1,3.7));
op(S.g,io(t,5.5,6.1,21.9,22.3));op(S.c,io(t,22.3,22.8,29.3,29.8));op(S.e,s(t,29.8,30.4));
// 人数が増えてぶれが縮む → 物差しを刻み直す
var n=150+850*s(t,6.4,9),m=s(t,14.6,19),a=S.sd(2,m,n),b=S.sd(50,m,n),R=b*b/a/a;
S.ba.setAttribute('d',S.bell(2,m,n,S.Y,300));S.bb.setAttribute('d',S.bell(50,m,n,S.Y,300));
var w=R>1?R:1/R;S.hd.textContent=(R>1?'2%':'50%')+'が '+(w<9.95?w.toFixed(1):Math.round(w))+'倍';op(S.hd,s(t,10.2,10.8));op(S.hs,s(t,10.2,10.8));
S.cond.textContent='山：'+Math.round(n)+'人のCVRのぶれ（正規近似）';op(S.det[0],s(t,9,9.6)*(1-s(t,14,14.5)));op(S.det[1],s(t,19,19.6));
S.tk.forEach(function(k){var x=S.X(k.p,m);k.l.setAttribute('x1',x);k.l.setAttribute('x2',x);k.t.setAttribute('x',x);var p=k.p;
 op(k.t,p==2||p==50||p==10||p==20?1:p==1||p==5?s(m,.5,.8):p==30?1-s(m,.7,.9):p==40?1-s(m,.3,.6):0)});
op(S.r[0],1-s(t,14.2,14.7));op(S.r[1],s(t,14.7,15.2));
// 帯が下の物差しへ降りる
var d=s(t,23.9,26.3);S.fl.forEach(function(f,i){var u=i?50:2,v=u+5,x=S.X,y=74+148*d,l=x(u,0)+(x(u,1)-x(u,0))*d,r=x(v,0)+(x(v,1)-x(v,0))*d;
 f.setAttribute('d','M'+x(u,0)+',74H'+x(v,0)+'L'+r+','+y+'H'+l+'z')});
op(S.o,s(t,26.1,26.7));
op(S.f[0],s(t,29.9,30.5));op(S.f[1],s(t,30.9,31.5))}});
/* aria: 約34秒のアニメーション。滞在時間を0/1に丸める閾値の線を左から右へ動かすと、残る情報が山形の曲線になる。1000人のデータは、半々に割れる42秒では480人分、平均の約1.6倍の96秒で最大の648人分になる。閾値をさらに右へ動かすと急に減り、同じ精度に必要な人数がふくらむ。 */
Teaser.start({day:96,bounds:[0,5.2,15.4,23.4,30.2,34],gate:4.8,
captions:[
'滞在時間を「<b>○秒を超えたか</b>」の0/1に丸める。平均の変化を追うのに、情報がいちばん残る閾値は？',
'閾値を動かすと、<span class="D">残る情報</span>は1,000人のうち何人分かが変わる。最大は半々の42秒ではなく<b>96秒</b>。',
'0/1に丸めると、箱の中の<span class="A">票（スコア）</span>は平均にならされる。票の差が大きい<b>右側</b>で分けるほうが残る。',
'<span class="A">生データ</span>1,000人と同じ精度に、「3分超の率」なら2,100人、「5分超の率」なら<b>5,900人</b>要る。',
'丸めるのは、人数を捨てること。指数分布なら、いちばん残る境目は半々ではなく<b>平均の約1.6倍</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var X=S.X=function(v){return 26+1.05*v};S.r=function(c){var u=c/60;return u<.001?0:u*u/(Math.exp(u)-1)}; // 残る割合
S.den=function(a,b,y,h){return'M'+X(a)+','+y+H.curve(function(x){return y-h*Math.exp(-(x-26)/63)},X(a),X(b),60).replace('M','L')+'V'+y+'z'};
function hump(p,y,h){return[el('path',{style:'fill:var(--line)'},p),el('path',{'class':'fa','fill-opacity':.45},p),el('path',{d:H.curve(function(x){return y-h*Math.exp(-(x-26)/63)},26,352,90),fill:'none','class':'la','stroke-width':2.5},p),el('line',{x1:26,x2:352,y1:y,y2:y,'class':'li','stroke-width':1.5},p)]}
// 場面1
var q=S.q=el('g',{},svg),h=hump(q,186,142);h[0].setAttribute('d',S.den(0,41.589,186,142));h[1].setAttribute('d',S.den(41.589,310,186,142));
tx(q,350,34,'滞在時間（指数分布）','A b','end');tx(q,350,54,'平均 60秒','s','end');
S.q1=el('g',{},q);el('line',{x1:X(41.589),x2:X(41.589),y1:62,y2:194,'class':'li','stroke-width':3},S.q1);tx(S.q1,X(41.589),212,'42秒','b');
tx(S.q1,X(41.589)+10,80,'半々：0が500人、1が500人','b','start');
S.q2=el('g',{},q);S.ql=H.arrow(S.q2,'i');S.qr=H.arrow(S.q2,'i');tx(S.q2,180,252,'半々の42秒がいちばん？','b');tx(S.q2,180,278,'もっと左？　もっと右？','');
[S.ql,S.qr].forEach(function(a){a.g.lastChild.setAttribute('style','fill:var(--sub)')});
// 場面2・5：上は分布と閾値、下は残る情報
var g=S.g=el('g',{},svg);S.h=hump(g,120,92);
S.rd=[tx(g,350,30,'','b','end'),tx(g,350,60,'','D h','end'),tx(g,350,80,'','s','end')];
el('line',{x1:26,x2:352,y1:160,y2:160,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);tx(g,350,154,'生データなら 1,000人分','s','end');
el('line',{x1:26,x2:352,y1:264,y2:264,'class':'li','stroke-width':1.5},g);
[0,60,120,180,240,300].forEach(function(v){el('line',{x1:X(v),x2:X(v),y1:264,y2:268,'class':'li','stroke-width':1.5},g);tx(g,X(v),282,v+(v?'':'秒'),'s')});
S.R=function(c){return 264-104*S.r(c)};
S.cv=el('path',{fill:'none','class':'ld','stroke-width':3.5},g);
S.ln=el('path',{'class':'li','stroke-width':2.5},g);
S.m0=el('g',{},g);el('circle',{cx:X(41.589),cy:S.R(41.589),r:6,'class':'fd','fill-opacity':.6},S.m0);
tx(S.m0,90,S.R(41.589)+18,'480','b');tx(S.m0,90,S.R(41.589)+37,'半々','s');
S.pt=el('circle',{r:7,'class':'fd'},g);
S.top=el('g',{},g);tx(S.top,X(95.617)+10,S.R(95.617)-8,'96秒 648','D b','start');
// 場面3：1人ずつの票。24人を分位点に置く。縦 46px=1
var v=S.v=el('g',{},svg),Z=S.Z=function(s){return 196-44*s};
tx(v,8,28,'↑「平均はもっと長い」の票','s','start');tx(v,8,266,'↓「もっと短い」の票','s','start');
el('line',{x1:20,x2:352,y1:196,y2:196,'class':'li','stroke-width':1.2},v);
tx(v,352,189,'滞在時間 →','s','end');
el('line',{x1:X(0),y1:Z(-1),x2:X(232),y2:Z(232/60-1),'class':'la','stroke-width':1.5,'stroke-opacity':.5},v);
S.vl=el('line',{y1:44,y2:250,'class':'li','stroke-width':2.5},v);
S.lv=[0,1].map(function(){return el('line',{'class':'ld','stroke-width':5,'stroke-linecap':'round'},v)});
S.ps=[];for(i=0;i<24;i++){var x=-60*Math.log(1-(i+.5)/24);S.ps.push({x:x,l:el('line',{x1:X(x),x2:X(x),y1:Z(x/60-1),'class':'li','stroke-width':1.5,'stroke-opacity':.55},v),c:el('circle',{cx:X(x),r:4.6,'class':'fa'},v)})}
S.vt=[tx(v,350,232,'','b','end'),tx(v,350,260,'','D h','end'),tx(v,350,280,'細い縦線：ならされて消えた差','s','end')];
// 場面4：同じ精度に要る人数（1点＝100人）
var c=S.c=el('g',{},svg);
el('line',{x1:26,x2:352,y1:52,y2:52,'class':'li','stroke-width':3,'stroke-linecap':'round'},c);
[[95.617,'96秒'],[180,'3分'],[300,'5分']].forEach(function(r){el('line',{x1:X(r[0]),x2:X(r[0]),y1:46,y2:58,'class':'li','stroke-width':2},c);tx(c,X(r[0]),76,r[1],'s')});
tx(c,8,28,'閾値','b','start');S.kn=el('circle',{r:8,cy:52,'class':'fd'},c);
S.pp=[];for(i=0;i<59;i++)S.pp.push(el('circle',{cx:29+33.5*(i%10),cy:104+22*Math.floor(i/10),r:7,'class':i<10?'fa':'fb'},c));
S.nd=tx(c,350,258,'','h','end');tx(c,350,284,'0/1の指標で、同じ精度に要る人数','s','end');tx(c,8,258,'●＝100人','s','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,f=function(n){return String(Math.round(n)).replace(/(\d)(\d{3})$/,'$1,$2')};
op(S.q,1-s(t,5.1,5.5));op(S.q1,s(t,.9,1.5));op(S.q2,s(t,2.6,3.2));var w=26*s(t,2.6,3.6);S.ql.set(X(41.589)-6,226,X(41.589)-6-w,226);S.qr.set(X(41.589)+6,226,X(41.589)+6+w,226);
var fin=t>25;op(S.g,io(t,5.5,6.1,15.2,15.6)+s(t,30.4,31));
// 閾値：左端→42秒→96秒→225秒→96秒
var c=2+39.589*s(t,6.3,8.2)+54.028*s(t,9.3,10.8)+129.383*s(t,11.6,13)-129.383*s(t,13.2,14.2),mx=t>13?225+85*s(t,13.2,14.2):c;if(fin){c=95.617;mx=310}
var A=S.den(0,Math.max(c,.5),120,92),B=S.den(c,310,120,92);S.h[0].setAttribute('d',A);S.h[1].setAttribute('d',B);
S.ln.setAttribute('d','M'+X(c)+',24V126M'+X(c)+',166V264');S.pt.setAttribute('cx',X(c));S.pt.setAttribute('cy',S.R(c));
S.cv.setAttribute('d',H.curve(function(x){return S.R((x-26)/1.05)},26,X(mx),100));
S.rd[0].textContent='閾値 '+Math.round(c)+'秒';S.rd[1].textContent=Math.round(1000*S.r(c))+'人分';S.rd[2].textContent='超える人 '+Math.round(100*Math.exp(-c/60))+'%';
op(S.m0,s(t,8.6,9.1));op(S.top,fin?1:s(t,14,14.4));
// 票が箱の平均にならされる
op(S.v,io(t,15.6,16.2,23.2,23.6));
var k=41.589+54.028*s(t,19.4,21.4),d=s(t,17.2,18.4),q=Math.exp(-k/60),lo=-k/60*q/(1-q),hi=k/60;
S.vl.setAttribute('x1',X(k));S.vl.setAttribute('x2',X(k));op(S.vl,s(t,16.4,16.9));
S.lv.forEach(function(e,i){var y=S.Z(i?hi:lo);e.setAttribute('x1',X(i?k+3:0));e.setAttribute('x2',X(i?232:k-3));e.setAttribute('y1',y);e.setAttribute('y2',y);op(e,.55*s(t,17.8,18.4))});
S.ps.forEach(function(p){var o=p.x/60-1,m=s(p.x-k,-1.5,1.5),y=S.Z(o+(lo+(hi-lo)*m-o)*d);p.c.setAttribute('cy',y);p.l.setAttribute('y2',y)});
S.vt[0].textContent='閾値 '+Math.round(k)+'秒で残る情報';S.vt[1].textContent=Math.round(1000*S.r(k))+'人分';S.vt.forEach(function(e){op(e,s(t,18.2,18.8))});
// 必要な人数
op(S.c,io(t,23.6,24.1,30,30.4));var b=95.617+84.383*s(t,24.8,26)+120*s(t,27,28.9),n=1000/S.r(b);S.kn.setAttribute('cx',X(b));
S.pp.forEach(function(e,i){op(e,Math.max(0,Math.min(1,n/100-i)))});S.nd.textContent='約'+f(10*Math.round(n/10))+'人'}});
/* aria: 約34秒のアニメーション。1万人のデータの重みづけをいろいろ変えても、偏りのない計算式の標準誤差は0.14ポイントの床で止まり、全員同じ重みのときだけ床に着く。偏りなしの矢印は先端が点線に縛られるので、床より短くできない。標準誤差を半分にするには4倍の4万人が要る。 */
Teaser.start({day:97,bounds:[0,5.2,15,22.6,29.6,34],gate:4.8,
captions:[
'「<span class="A">御社の集計</span>と同じ1万人のログで、偏りなし、標準誤差は<span class="B">半分</span>」という売り込み。信じてよい？',
'重みをどう変えて平均しても、<span class="A">偏りのない計算式</span>の標準誤差は<span class="D">床</span>の0.14ポイントで止まる。',
'偏りがないなら、CVRが動いた分だけ動く義務がある。先端は点線に縛られ、<span class="A">矢印</span>は<span class="D">床</span>より短くできない。',
'<span class="B">0.07</span>がほしければ、<span class="D">床</span>ごと下げる。人数なら4万人。別の情報を足すか、偏りを許す道もある。',
'偏りのない推定量には<span class="D">床</span>がある。計算式を見なくても、人数と<b>情報量</b>だけで判定できる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
S.F=100*Math.sqrt(.02*.98/1e4); // 床 0.14ポイント（1万人、CVR 2%）
// 場面1：2つの推定値のぶれ。横 240px=1ポイント、面積は同じ
var q=S.q=el('g',{},svg);
S.r=[['a','A','御社の集計','成約数÷人数',S.F,104],['b','B','独自の計算式','中身は非公開',S.F/2,228]].map(function(r){var g=el('g',{},q),s=240*r[4],y=r[5];
 el('path',{d:H.curve(function(x){var z=(x-232)/s;return y-1700/s*Math.exp(-z*z/2)},118,346,90)+'z','class':'f'+r[0]+' l'+r[0],'fill-opacity':.22,'stroke-width':2},g);
 tx(g,8,y-58,r[2],r[1]+' b','start');tx(g,8,y-38,r[3],'s','start');tx(g,8,y-10,'±'+r[4].toFixed(2)+'pt',r[1]+' h','start');tx(g,232,y+17,'2%','s');return g});
S.q2=tx(q,180,280,'あり得る？　あり得ない？　式を見ないと不明？','b');
// 場面2・5：重みと床。1本=500人の重み（平均1）
var N=20,g=S.g=el('g',{},svg),R=H.rng(5),P=[[],[],[],[],[],[],[]];
for(i=0;i<N;i++){P[0].push(i<8?2.5:0);P[1].push(2*(i+.5)/N);P[2].push(i%2?0:2);P[3].push(R()*2.4);P[4].push(1);P[5].push(1.8-1.6*(i+.5)/N);P[6].push(1)}
var m=P[3].reduce(function(a,b){return a+b})/N;P[3]=P[3].map(function(v){return v/m});
S.tm=[6.4,7.4,8.6,9.8,11,12.1,13]; // それぞれの重みになる時刻
S.w=function(t){for(var k=0;k<6&&t>S.tm[k+1];)k++;var u=k>5?1:H.seg(t,S.tm[k]+.25,S.tm[k+1]);return P[k].map(function(v,i){return v+(P[Math.min(6,k+1)][i]-v)*u})};
S.se=function(w){var a=0;w.forEach(function(v){a+=v*v/N});return S.F*Math.sqrt(a)};
var Y=S.Y=function(v){return 286-520*v};
S.wg=el('g',{},g);S.wt=[tx(S.wg,180,24,'重みを変えた平均を、次々に試す','b'),tx(S.wg,180,24,'全員同じ重み ＝ 成約数÷人数','A b')];
el('line',{x1:20,x2:340,y1:110,y2:110,'class':'li','stroke-width':1.5},S.wg);tx(S.wg,20,127,'1本＝500人の重み','s','start');
S.b=P[0].map(function(v,i){return el('rect',{x:21.5+16*i,width:13,'class':'fa','fill-opacity':.5},S.wg)});
el('rect',{x:8,y:Y(S.F),width:344,height:286-Y(S.F),'class':'fd','fill-opacity':.16},g);el('line',{x1:8,x2:352,y1:Y(S.F),y2:Y(S.F),'class':'ld','stroke-width':4},g);
tx(g,16,Y(S.F)+24,'床 0.14pt','D b','start');
el('line',{x1:8,x2:352,y1:Y(S.F/2),y2:Y(S.F/2),'class':'lb','stroke-width':2,'stroke-dasharray':'6 5'},g);
S.bl=tx(g,350,Y(S.F/2)+20,'売り込み 0.07pt','B b','end');S.no=tx(g,350,Y(S.F/2)+20,'売り込み 0.07pt：偏りなしでは不可能','B b','end');
S.tr=el('path',{fill:'none','class':'la','stroke-width':2.5},g);S.pt=el('circle',{r:7,'class':'fa'},g);S.sv=tx(g,350,158,'','A h','end');
var T=S.T=function(t){return 26+212*(t-6.4)/6.6},a='';S.path=[];for(i=0;i<=132;i++){var tt=6.4+i*.05;S.path.push([tt,(i?'L':'M')+T(tt).toFixed(1)+','+(Y(S.se(S.w(tt)))-7).toFixed(1)])}
S.e=el('g',{},g);tx(S.e,180,40,'標準誤差 ≥ 1 ÷ √(人数 × 情報量)','b');tx(S.e,180,76,'1万人・CVR 2% なら 0.14pt','D h');
// 場面3：先端が点線に縛られた矢印。1000px=1ポイント
var v=S.v=el('g',{},svg);S.O=[56,206];S.L=1000*S.F;var x=S.O[0]+S.L;
S.vl=el('line',{x1:x,x2:x,y1:50,y2:240,'class':'li','stroke-width':2,'stroke-dasharray':'5 5'},v);
S.o1=el('g',{},v);tx(S.o1,x+12,64,'偏りなし','b','start');tx(S.o1,x+12,85,'＝ 先端が点線に届く','','start');
S.fl=el('line',{x1:S.O[0],x2:x,y1:S.O[1],y2:S.O[1],'class':'ld','stroke-width':9,'stroke-opacity':.35},v);S.ft=tx(v,S.O[0]+S.L/2,S.O[1]+24,'床 0.14pt','D b');
S.ar=H.arrow(v,'a');el('circle',{cx:S.O[0],cy:S.O[1],r:4.5,style:'fill:var(--sub)'},v);
S.vt=tx(v,8,40,'','A h','start');tx(v,8,60,'矢印の長さ＝標準誤差','s','start');
S.ba=H.arrow(v,'b');S.bt=tx(v,S.O[0]+S.L/2+12,267,'0.07pt では点線に届かない','B b','start');
// 場面4：人数と床。横 72px=1万人、縦 800px=1ポイント
var c=S.c=el('g',{},svg);S.X=function(n){return 42+72*n};S.U=function(v){return 244-800*v};
var f=H.curve(function(x){return S.U(S.F/Math.sqrt((x-42)/72))},S.X(.5),348,90);
el('path',{d:f+'V244H'+S.X(.5)+'z','class':'fd','fill-opacity':.16},c);el('path',{d:f,fill:'none','class':'ld','stroke-width':4},c);
el('line',{x1:42,x2:350,y1:244,y2:244,'class':'li','stroke-width':1.5},c);[1,2,3,4].forEach(function(n){tx(c,S.X(n),263,n+'万人',n==4?'b':'s')});
el('line',{x1:42,x2:S.X(4),y1:S.U(S.F/2),y2:S.U(S.F/2),'class':'lb','stroke-width':2,'stroke-dasharray':'6 5'},c);el('line',{x1:42,x2:S.X(1),y1:S.U(S.F),y2:S.U(S.F),'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 4'},c);tx(c,38,S.U(S.F/2)+5,'0.07','B b','end');tx(c,38,S.U(S.F)+5,'0.14','D b','end');
S.cd=el('line',{y2:244,'class':'li','stroke-width':1.5,'stroke-dasharray':'3 4'},c);S.cp=el('circle',{r:8,'class':'fa'},c);
S.ct=[tx(c,350,40,'','b','end'),tx(c,350,68,'','A h','end')];tx(c,196,290,'CVR 2%、成約数÷人数 の標準誤差（pt）','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,Y=S.Y,fin=t>25;
op(S.q,1-s(t,5.1,5.5));op(S.r[0],s(t,.1,.7));op(S.r[1],s(t,1.2,1.8));op(S.q2,s(t,2.8,3.4));
op(S.g,io(t,5.5,6.1,14.8,15.2)+s(t,29.8,30.4));
var u=Math.max(6.4,Math.min(13,t)),w=S.w(u),e=S.se(w);
S.b.forEach(function(b,i){var h=30*w[i];b.setAttribute('height',h);b.setAttribute('y',110-h)});
S.tr.setAttribute('d',S.path.filter(function(p){return p[0]<=u+.001}).map(function(p){return p[1]}).join('')||'M0,0');
S.pt.setAttribute('cx',S.T(u));S.pt.setAttribute('cy',Y(e)-7);S.sv.textContent=e.toFixed(2)+'pt';
var k=Math.max(io(t,10.6,11,11.3,11.6),s(t,12.7,13.1));op(S.wt[0],1-k);op(S.wt[1],k);
op(S.wg,fin?0:1);op(S.e,fin?1:0);op(S.sv,fin?0:1);op(S.bl,fin?0:1);op(S.no,fin?1:0);
// 矢印：先端は点線の上だけを動ける
op(S.v,io(t,15.2,15.8,22.4,22.8));
var h=150-105*s(t,16.2,17.2)+70*s(t,17.2,18.1)-115*s(t,18.1,19.7),x=S.O[0]+S.L,y=S.O[1];
S.ar.set(S.O[0],y,x,y-h);S.vt.textContent=(Math.hypot(S.L,h)/1000).toFixed(2)+'pt';
op(S.fl,s(t,19.5,20));op(S.ft,s(t,19.5,20));op(S.ba.g,s(t,20.2,20.6));S.ba.set(S.O[0],262,S.O[0]+S.L/2*s(t,20.2,21),262);op(S.bt,s(t,20.9,21.4));
// 人数を増やすと床が下がる
op(S.c,io(t,22.8,23.3,29.4,29.8));var n=1+3*s(t,24.2,27.4),v=S.F/Math.sqrt(n);
S.cp.setAttribute('cx',S.X(n));S.cp.setAttribute('cy',S.U(v));S.cd.setAttribute('x1',S.X(n));S.cd.setAttribute('x2',S.X(n));S.cd.setAttribute('y1',S.U(v));
S.ct[0].textContent=n.toFixed(1)+'万人';S.ct[1].textContent=v.toFixed(2)+'pt'}});
/* aria: 約33秒のアニメーション。5日間の合計件数から平均件数を推定する点は直線にぴったり乗り、分散は床と同じ1.00倍。0件の日の割合を推定する点は直線から曲がって外れ、最良の推定量でも床の1.23倍になる。日数を増やすと使う範囲が狭まって曲線が直線に近づき、100日では1.01倍になる。 */
Teaser.start({day:98,bounds:[0,5,15.5,22.5,29.5,34],gate:4.6,
captions:[
'5日ぶんの記録から2つの量を推定。どちらも最良の不偏推定量なら、分散は<b>クラメール・ラオの床</b>に届く？',
'<span class="A">平均件数</span>の推定は<span class="B">直線</span>に乗り、床にぴったり。<span class="D">0件の割合</span>は曲がって外れ、<b>床の1.23倍</b>。',
'<span class="B">直線の推定量</span>は、平均も直線。曲線の<span class="D">0件の割合</span>には、全部のλでは合わない。不偏なら<b>曲がるしかない</b>。',
'日数が増えると、使うのは曲線の<b>狭い範囲</b>だけ。ほぼ<span class="B">直線</span>になり、<span class="D">床との差</span>は消えていく。',
'<b>床に届くのは、<span class="B">直線</span>（スコアの1次式）に乗る推定量だけ。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,E=Math.exp(-2);
var sup=function(p,x,y,a,b,c,an){var e=tx(p,x,y,a,c,an);el('tspan',{'baseline-shift':'super','font-size':'70%'},e,b);return e};
// 場面1：5日ぶんの件数と、床の上の2つの玉
var q=S.q=el('g',{},svg);S.day=[];
tx(q,180,28,'1日の問い合わせ件数（5日ぶん）','b');
[2,3,0,1,4].forEach(function(k,d){var x=84+48*d,g=el('g',{},q);for(j=0;j<k;j++)el('circle',{cx:x,cy:98-14*j,r:5.5,style:'fill:var(--sub)'},g);
el('line',{x1:x-16,x2:x+16,y1:107,y2:107,'class':'li','stroke-width':1.5},g);tx(g,x,124,k+'件',k?'s':'b');S.day.push(g)});
S.q2=el('g',{},q);tx(S.q2,96,164,'平均件数 λ','A b');sup(S.q2,264,164,'0件の割合 e','−λ','D b');
S.b1=el('circle',{cx:96,r:11,'class':'fa'},S.q2);S.b2=el('circle',{cx:264,r:11,'class':'fd'},S.q2);
el('rect',{x:20,y:252,width:320,height:9,style:'fill:var(--line)'},S.q2);el('line',{x1:20,x2:340,y1:252,y2:252,'class':'li','stroke-width':2.5},S.q2);
tx(S.q2,180,226,'？','h');tx(S.q2,180,282,'床 ＝ 不偏推定量の分散の下限','s');
// 場面2：点と直線、右に「分散÷床」の棒
var g=S.g=el('g',{},svg),X=S.X=function(s){return 24+10.4*s};S.Y0=222;
el('line',{x1:16,x2:240,y1:222,y2:222,'class':'li','stroke-width':1.5},g);
[5,10,15,20].forEach(function(s){tx(g,X(s),262,s,'s')});tx(g,128,284,'5日間の合計件数 S','s');
S.ln=el('line',{'class':'lb','stroke-width':3},g);
S.dt=[];S.st=[];S.pr=[];var p=Math.exp(-10);for(i=0;i<=20;i++){S.pr.push(p);p*=10/(i+1)}
for(i=0;i<=20;i++)S.st.push(el('line',{x1:X(i),x2:X(i),'class':'ld','stroke-width':2.2,'stroke-opacity':.55},g));
for(i=0;i<=20;i++)S.dt.push(el('circle',{cx:X(i),r:(2.3+3.6*Math.sqrt(S.pr[i]/.1252)).toFixed(1)},g));
S.h1=el('g',{},g);tx(S.h1,16,30,'平均件数の推定','A b','start');tx(S.h1,16,50,'X̄ ＝ S/5','A','start');
S.h2=el('g',{},g);tx(S.h2,60,30,'0件の割合の推定','D b','start');sup(S.h2,60,50,'最良の推定量 0.8','S','D','start');
var G=S.G=el('g',{},g);
el('rect',{x:282,y:112,width:40,height:110,style:'fill:var(--line)'},G);S.ex=el('rect',{x:282,width:40,'class':'fd','fill-opacity':.75},G);
el('line',{x1:262,x2:342,y1:112,y2:112,'class':'li','stroke-width':2.5},G);tx(G,302,172,'床','b');
S.rt=tx(G,302,0,'','h');tx(G,302,262,'分散 ÷ 床','s');
// 場面3：λ を動かし、平均どうしを比べる
var w=S.w=el('g',{},svg),U=S.U=function(l){return 36+62*l},V=S.V=function(v){return 218-180*v};
el('path',{d:'M36,30V218H350','class':'li',fill:'none','stroke-width':1.5},w);
el('path',{d:H.curve(function(x){return V(Math.exp(-(x-36)/62))},36,350),'class':'ld',fill:'none','stroke-width':3.5},w);
el('line',{x1:36,y1:V(3*E),x2:U(4.6),y2:V(E*-1.6),'class':'lb','stroke-width':3.5},w);
S.gap=el('line',{'class':'li','stroke-width':3,'stroke-dasharray':'4 3'},w);S.c1=el('circle',{r:6.5,'class':'fd'},w);S.c2=el('circle',{r:6.5,'class':'fb'},w);
tx(w,350,199,'本当の割合','D b','end');tx(w,U(2.7),252,'直線の推定量の平均','B b','end');
S.gt=tx(w,346,62,'','h','end');S.lt=tx(w,346,86,'','','end');tx(w,350,284,'本当の平均件数 λ →','s','end');
S.neg=tx(w,346,108,'割合なのにマイナス','B b','end');
// 場面4：狭い範囲を拡大する
var z=S.z=el('g',{},svg);S.nd=tx(z,84,40,'','h');S.nr=tx(z,264,40,'','D h');
el('path',{d:'M14,74V250H154','class':'li',fill:'none','stroke-width':1.5},z);
S.win=el('rect',{y:74,height:176,style:'fill:var(--mk)'},z);S.gc=el('path',{'class':'ld',fill:'none','stroke-width':3},z);
S.j=el('path',{'class':'li',fill:'none','stroke-width':1,'stroke-dasharray':'3 4'},z);
el('rect',{x:186,y:74,width:160,height:176,rx:6,style:'fill:var(--mk)','fill-opacity':.35},z);
S.zl=el('line',{x1:190,y1:162-76*.72,x2:342,y2:162+76*.72,'class':'lb','stroke-width':3},z);S.zf=el('path',{'class':'fd','fill-opacity':.3},z);S.zc=el('path',{'class':'ld',fill:'none','stroke-width':3.5},z);
tx(z,84,274,'使う範囲（平均件数）','s');tx(z,266,274,'そこを拡大','s');
// 場面5
var e=S.e=el('g',{},svg);el('line',{x1:180,x2:180,y1:40,y2:226,'class':'li','stroke-width':1,'stroke-dasharray':'3 5'},e);
tx(e,92,34,'平均件数','A b');tx(e,268,34,'0件の割合','D b');
var P=function(s){return 20+8*s},R=function(s){return 200+7.6*s};
el('line',{x1:P(0),y1:204,x2:P(18),y2:204-18*7,'class':'lb','stroke-width':3},e);el('line',{x1:R(0),y1:204-130*3*E,x2:R(18),y2:204+130*.6*E,'class':'lb','stroke-width':3},e);
for(i=1;i<=18;i++){var r=(2+3*Math.sqrt(S.pr[i]/.1252)).toFixed(1),a=204-130*Math.pow(.8,i);
el('circle',{cx:P(i),cy:204-7*i,r:r,'class':'fa'},e);el('line',{x1:R(i),x2:R(i),y1:a,y2:204-130*E*(3-i/5),'class':'ld','stroke-width':2,'stroke-opacity':.55},e);el('circle',{cx:R(i),cy:a,r:r,'class':'fd'},e)}
tx(e,92,252,'床の1.00倍','A h');tx(e,268,252,'床の1.23倍','D h');tx(e,180,284,'5日ぶん、λ＝2 のとき','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,E=Math.exp(-2),i,k;
op(S.q,1-s(t,5,5.4));S.day.forEach(function(g,i){op(g,s(t,.2+.3*i,.6+.3*i))});op(S.q2,s(t,2.1,2.7));
k=184+20*s(t,2.6,4.2);S.b1.setAttribute('cy',k);S.b2.setAttribute('cy',k);
// 場面2
op(S.g,H.io(t,5.4,5.9,15.1,15.5));var two=t>=10.2,c=s(t,11.3,13.6),sw=(t-5.9)/1.6*21,on=two?s(t,10.2,10.7):1-s(t,9.8,10.2);
var L=function(v){return two?S.Y0-165*E*(3-v/5):S.Y0-8.4*v};
S.dt.forEach(function(d,i){var T=c<.001?3-i/5:1+(Math.pow(1-c/5,i)*Math.exp(2*c)-1)/c,y=two?S.Y0-165*E*T:L(i);
d.setAttribute('cy',y.toFixed(1));d.setAttribute('class',two?'fd':'fa');op(d,on*(two?1:Math.max(0,Math.min(1,sw-i))));
S.st[i].setAttribute('y1',L(i));S.st[i].setAttribute('y2',y.toFixed(1));op(S.st[i],two?on:0)});
k=two?1:s(t,7.5,8.2);S.ln.setAttribute('x1',S.X(0));S.ln.setAttribute('y1',L(0));S.ln.setAttribute('x2',S.X(20*k));S.ln.setAttribute('y2',L(20*k));op(S.ln,on*(k>0?1:0));
op(S.h1,two?0:on);op(S.h2,two?on:0);op(S.G,s(t,8.2,8.7));
var x=.4*c*c,r=x<1e-6?1:(Math.exp(x)-1)/x,h=110*(r-1);S.ex.setAttribute('height',h.toFixed(1));S.ex.setAttribute('y',(112-h).toFixed(1));
S.rt.setAttribute('y',(102-h).toFixed(1));S.rt.textContent=r.toFixed(2)+'倍';S.rt.setAttribute('class',two&&c>0?'D h':'h');
// 場面3：λ=2 → 0.5 → 4
op(S.w,H.io(t,15.6,16.1,22.1,22.5));var l=2-1.5*s(t,16.8,18.4)+3.5*s(t,18.8,21),a=Math.exp(-l),b=E*(3-l);
S.c1.setAttribute('cx',S.U(l));S.c1.setAttribute('cy',S.V(a));S.c2.setAttribute('cx',S.U(l));S.c2.setAttribute('cy',S.V(b));
S.gap.setAttribute('x1',S.U(l));S.gap.setAttribute('x2',S.U(l));S.gap.setAttribute('y1',S.V(a));S.gap.setAttribute('y2',S.V(b));
S.gt.textContent='ずれ '+Math.abs(b-a).toFixed(2);S.lt.textContent='λ＝'+l.toFixed(1)+' のとき';op(S.neg,s(l,3.1,3.5));
// 場面4：日数 5→30→100
op(S.z,H.io(t,22.6,23.1,29.1,29.5));var n=Math.round(5*Math.pow(6,s(t,24,25.7))*Math.pow(10/3,s(t,26.4,27.8)));
x=2/n;S.nd.textContent=n+'日ぶん';S.nr.textContent='床の'+((Math.exp(x)-1)/x).toFixed(2)+'倍';
var sd=Math.sqrt(2/n),W=2.2*sd,f=function(v){return Math.pow(1-1/n,n*v)},gx=function(v){return 14+28*v};
S.win.setAttribute('x',gx(2-W));S.win.setAttribute('width',(56*W).toFixed(1));
S.gc.setAttribute('d',H.curve(function(p){return 250-170*f((p-14)/28)},14,154,50));
S.j.setAttribute('d','M'+gx(2+W).toFixed(1)+',74L186,74M'+gx(2+W).toFixed(1)+',250L186,250');
var u=76/2.2,cv=H.curve(function(p){var q=(p-266)/u;return Math.max(76,162-.72*u*(f(2+q*sd)/E-1)/sd)},190,342,60);
S.zc.setAttribute('d',cv);S.zf.setAttribute('d',cv+'L342,'+(162+76*.72)+'L190,'+(162-76*.72)+'z');
op(S.e,s(t,29.6,30.2))}});
/* aria: 約33秒のアニメーション。待ち時間の上限θの壁を左へ動かすと尤度は上がり続け、最大のデータに触れた瞬間に0へ落ちて崖になる。θが動くと一様分布の端が伸びるが、下限の証明はその端を数えていない。データを10倍にすると、平均から出す推定の誤差は約3分の1、最大値から出す推定の誤差は10分の1になる。 */
Teaser.start({day:99,bounds:[0,5.4,16,22.5,29.5,34],gate:5,
captions:[
'0〜θ秒の一様乱数を100回記録し、θを推定。<span class="A">下限の式</span>は±1秒、<span class="D">実際</span>は±0.1秒。<b>定理が間違っている？</b>',
'上限θの<span class="D">壁</span>を縮めると尤度は上がり続け、データが<span style="white-space:nowrap">はみ出した</span>瞬間に0。山ではなく<span class="D">崖</span>。',
'θが動くと、<span class="A">高さが減り</span>、<span class="D">端が伸びる</span>。下限の証明は<span class="D">端の分</span>を数えていない。だから使えない。',
'データを<b>10倍</b>にすると、<span class="A">平均</span>から出すθの誤差は約3分の1。<span class="D">最大値</span>から出すと10分の1。',
'<span class="A">山</span>なら√nの速さ、<span class="D">崖</span>ならnの速さ。<b>台の端がθで動くか、先に確かめる。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,r=H.rng(9098);S.u=[];for(i=0;i<1000;i++)S.u.push(10*r());
S.tick=function(n,X,y,h){for(var d='',i=0;i<n;i++)d+='M'+X(S.u[i]).toFixed(1)+','+y+'v'+h;return d};
// 場面1
var q=S.q=el('g',{},svg),X1=S.X1=function(v){return 24+29*v};
tx(q,24,28,'100回の待ち時間','b','start');el('line',{x1:24,x2:314,y1:66,y2:66,'class':'li','stroke-width':1.5},q);
S.t1=el('path',{'class':'li','stroke-width':1.6,fill:'none'},q);tx(q,24,95,'0秒','s','start');tx(q,314,95,'θ（本当は10秒）','s','end');
var b=S.b1=el('g',{},q);el('rect',{x:105,y:132,width:150,height:30,'class':'fa la','fill-opacity':.2,'stroke-width':1.5},b);tx(b,180,124,'標準誤差の「下限」 ±1秒','A b');
b=S.b2=el('g',{},q);el('rect',{x:172.5,y:204,width:15,height:30,'class':'fd'},b);tx(b,180,195,'最大値から出した推定 ±0.1秒','D b');
el('path',{d:'M180,132v30M180,234v8',fill:'none','class':'li','stroke-width':1.5,'stroke-dasharray':'3 4'},q);tx(q,180,256,'10秒','s');
S.ask=tx(q,180,284,'下限を突き抜けている。なぜ？','b');
// 場面2：壁を動かす
var g=S.g=el('g',{},svg),X=S.X=function(v){return 22+22*v};S.d=S.u.slice(0,20);S.M=Math.max.apply(0,S.d);
S.box=el('rect',{x:X(0),'class':'fd','fill-opacity':.16},g);el('line',{x1:14,x2:350,y1:98,y2:98,'class':'li','stroke-width':1.5},g);
S.wall=el('line',{y1:42,y2:98,'class':'ld','stroke-width':5,'stroke-linecap':'round'},g);
S.p=S.d.map(function(v){return el('circle',{cx:X(v),cy:98,r:4.5},g)});S.wt=tx(g,0,32,'','D h');
tx(g,22,122,'20件の待ち時間','s','start');
el('path',{d:'M14,256H350','class':'li',fill:'none','stroke-width':1.5},g);S.lt=tx(g,22,150,'θ の尤度','b','start');
S.lk=el('path',{'class':'ld',fill:'none','stroke-width':3.5},g);S.lf=el('path',{'class':'fd','fill-opacity':.2},g);S.ld=el('circle',{r:6.5,'class':'fd'},g);
S.dr=el('line',{'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 4'},g);
S.tk=el('g',{},g);el('line',{x1:X(10),x2:X(10),y1:256,y2:263,'class':'li','stroke-width':2},S.tk);tx(S.tk,X(10),279,'本当の値 10','s');
S.zr=el('g',{},g);tx(S.zr,X(3.3),216,'はみ出す＝ありえない','b');tx(S.zr,X(3.3),238,'尤度 0','D b');
// 場面3：密度の長方形をのばす
var v=S.v=el('g',{},svg);S.r0=el('rect',{x:46,'class':'li',style:'fill:var(--line)','fill-opacity':.7,'stroke-width':1.5},v);
S.r1=el('rect',{x:46,y:70,width:190,'class':'fa la','fill-opacity':.3,'stroke-width':1.5},v);S.r2=el('rect',{x:236,'class':'fd ld','fill-opacity':.4,'stroke-width':1.5},v);
el('line',{x1:30,x2:346,y1:200,y2:200,'class':'li','stroke-width':1.5},v);
tx(v,46,218,'0','s');S.th=tx(v,0,218,'θ','b');tx(v,46,34,'一様分布の密度（面積はいつも1）','','start');
S.l1=tx(v,141,60,'高さが減った分','A b');S.l2=tx(v,300,0,'端の分','D b');
S.e1=tx(v,30,250,'本当の変化：','','start');S.e1b=el('g',{},v);tx(S.e1b,120,250,'−高さ','A b','start');tx(S.e1b,170,250,'＋端 ','D b','start');tx(S.e1b,212,250,'＝ 0','b','start');
S.e2=el('g',{},v);tx(S.e2,30,278,'証明の計算：','','start');tx(S.e2,120,278,'−高さ','A b','start');tx(S.e2,170,278,'だけ（端が抜ける）','','start');
// 場面4：件数を増やす
var c=S.c=el('g',{},svg);S.nt=tx(c,180,36,'','h');el('line',{x1:24,x2:336,y1:76,y2:76,'class':'li','stroke-width':1.5},c);
S.t4=el('path',{'class':'li','stroke-width':1.2,fill:'none'},c);tx(c,24,103,'0','s','start');tx(c,336,103,'θ＝10秒','s','end');
S.bA=el('rect',{y:144,height:32,'class':'fa la','fill-opacity':.25,'stroke-width':1.5},c);S.bD=el('rect',{y:226,height:34,'class':'fd ld','fill-opacity':.7,'stroke-width':1},c);
tx(c,24,135,'平均の2倍','A b','start');tx(c,24,216,'最大値×(n+1)/n','D b','start');S.vA=tx(c,336,136,'','A h','end');S.vD=tx(c,336,216,'','D h','end');
tx(c,180,286,'帯 ＝ 推定の±標準誤差（上の目盛りより拡大）','s');
// 場面5：山と崖
var e=S.e=el('g',{},svg),Z=S.Z=function(x){return 126+190*(x-1)};el('line',{x1:14,x2:350,y1:226,y2:226,'class':'li','stroke-width':1.5},e);
S.m0=el('path',{'class':'fa','fill-opacity':.16},e);S.m1=el('path',{'class':'la',fill:'none','stroke-width':3},e);S.m2=el('path',{'class':'fd ld','fill-opacity':.35,'stroke-width':3.5},e);
tx(e,Z(1),248,'尤度が最大の θ','b');tx(e,206,82,'山の幅は 1/√n','A b','start');tx(e,206,102,'台が動かない（指数分布）','s','start');tx(e,150,46,'崖の幅は 1/n','D b','start');
tx(e,262,248,'θ →','s');tx(e,180,284,'段差のある端が動く → 下限の式は使えない','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,k,i,A=function(e,o){for(var i in o)e.setAttribute(i,typeof o[i]=='number'?o[i].toFixed(1):o[i])};
op(S.q,1-s(t,5.4,5.8));S.t1.setAttribute('d',S.tick(Math.round(1+99*s(t,.1,1.6)),S.X1,54,24));
op(S.b1,s(t,1.7,2.2));op(S.b2,s(t,2.8,3.3));op(S.ask,s(t,3.8,4.3));
// 場面2：θ を 14.6 → 最大値 → 8
op(S.g,H.io(t,5.8,6.3,15.6,16));var M=S.M,th=14.6-(14.6-M)*s(t,6.8,10.6)-(M-7.6)*s(t,11.8,13.2),X=S.X,out=th<M-1e-6,lk=function(v){return 256-96*(v<M-1e-6?0:Math.pow(M/v,20))};
A(S.box,{width:22*th,y:98-420/th,height:420/th});A(S.wall,{x1:X(th),x2:X(th)});A(S.wt,{x:Math.min(316,X(th))});S.wt.textContent='θ＝'+th.toFixed(1);
S.p.forEach(function(p,i){var o=S.d[i]>th+1e-6;p.setAttribute('class',o?'fd':'fa');p.setAttribute('r',o?6.5:4.5)});
var d='M'+X(14.6)+','+lk(14.6).toFixed(1),n=80,a=Math.max(th,M);for(i=1;i<=n;i++){k=14.6+(a-14.6)*i/n;d+='L'+X(k).toFixed(1)+','+lk(k).toFixed(1)}
if(out)d+='L'+X(M).toFixed(1)+',256L'+X(th).toFixed(1)+',256';S.lk.setAttribute('d',d);S.lf.setAttribute('d',d+(out?'':'L'+X(th).toFixed(1)+',256')+'L'+X(14.6)+',256z');
A(S.ld,{cx:X(th),cy:out?256:lk(th)});A(S.dr,{x1:X(th),x2:X(th),y1:98,y2:out?250:lk(th)});op(S.zr,s(t,12.6,13.2));
// 場面3
op(S.v,H.io(t,16.1,16.6,22.1,22.5));var w=190+68*s(t,17,19),h=130*190/w;
A(S.r0,{width:w,y:200-h,height:h});A(S.r1,{height:130-h});A(S.r2,{y:200-h,height:h,width:w-190});A(S.th,{x:46+w});
k=s(t,17.2,17.8);op(S.r1,k);op(S.r2,k);op(S.l1,s(t,18.6,19.1));op(S.l2,s(t,18.6,19.1));A(S.l2,{x:46+190+34,y:200-h-12});
k=s(t,19.3,19.8);op(S.e1,k);op(S.e1b,k);op(S.e2,s(t,20.3,20.8));
// 場面4：n＝10 → 100 → 1000
op(S.c,H.io(t,22.6,23.1,29.1,29.5));n=Math.round(10*Math.pow(10,s(t,23.9,25.4)+s(t,26.4,27.9)));
S.nt.textContent='n＝'+n+'件';S.t4.setAttribute('d',S.tick(n,function(v){return 24+31.2*v},64,24));op(S.t4,n>300?.6:1);
var eA=10/Math.sqrt(3*n),eD=10/Math.sqrt(n*(n+2));A(S.bA,{x:180-80*eA,width:160*eA});A(S.bD,{x:180-80*eD,width:160*eD});
S.vA.textContent='±'+eA.toFixed(2)+'秒';S.vD.textContent='±'+eD.toFixed(2)+'秒';
// 場面5：8件 → 20件
op(S.e,s(t,29.6,30.2));n=8+12*s(t,30.4,32);var Z=S.Z,p='M16,226',q='M'+Z(1)+',226';
for(i=0;i<=120;i++){k=.43+1.77*i/120;p+='L'+Z(k).toFixed(1)+','+(226-170*Math.pow(Math.exp(1-1/k)/k,n)).toFixed(1);if(k>=1)q+=(q.length<20?'L'+Z(1)+',56':'')+'L'+Z(k).toFixed(1)+','+(226-170*Math.pow(k,-n)).toFixed(1)}
S.m1.setAttribute('d',p);S.m0.setAttribute('d',p+'V226z');S.m2.setAttribute('d',q+'V226')}});
/* aria: 約33秒のアニメーション。まったく同じ分布から毎週200件を取り出しても、形aと率λの推定値は斜めの帯に並び、相関は0.88になる。帯に沿って動かしても分布はほとんど変わらないためである。縦軸を率から平均に取り替えると、同じ点の雲がまっすぐになり相関はほぼ0になる。 */
Teaser.start({day:100,bounds:[0,5,14.8,22.3,29.3,33.5],gate:4.6,
captions:[
'毎週200件の単価に分布を当てはめると、<span class="D">形aと率λ</span>がそろって動く。客層と価格帯が<b>連動している？</b>',
'<span class="A">まったく同じ分布</span>から毎週200件を取り直しても、<span class="D">相関は0.88</span>。動いたのは市場でなく<b>推定の誤差</b>。',
'<span class="D">斜めの谷</span>に沿ってaとλを一緒に増やしても、分布はほぼ同じ。だからデータでは見分けにくい。',
'同じ点のまま、縦を<span class="B">平均 a/λ</span> に取り替える。谷はまっすぐになり、<span class="B">相関はほぼ消える</span>。',
'情報は<b>方向ごと</b>に違うので、<b>行列</b>で表す。非対角が0なら、2つの母数は<span class="B">混ざらない</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,w,r=H.rng(1415);
// 200件のガンマ乱数（a=2, λ=0.4）から最尤推定。340週ぶん
var psi=function(a){for(var s=0;a<8;a++)s-=1/a;return s+Math.log(a)-1/(2*a)-1/(12*a*a)+1/(120*a*a*a*a)};
S.w=[];S.h=[];for(w=0;w<340;w++){var m=0,l=0,h=[];for(i=0;i<20;i++)h.push(0);
for(j=0;j<200;j++){var x=-Math.log((1-r())*(1-r()))/.4;m+=x/200;l+=Math.log(x)/200;if(x<20)h[Math.floor(x)]++}
var c=Math.log(m)-l,a=(3-c+Math.sqrt((c-3)*(c-3)+24*c))/(12*c);for(i=0;i<4;i++)a-=(Math.log(a)-psi(a)-c)/(1/a-(psi(a+.001)-psi(a-.001))/.002);
S.w.push([(a-2)/.186,(a/m-.4)/.0422,(5-m)/.25]);if(w<5)S.h.push(h)}
S.cor=function(p,q,k){for(var n=q-p,x=0,y=0,xx=0,yy=0,xy=0,i=p;i<q;i++){var u=S.w[i][0],v=S.w[i][1]*(1-k)+S.w[i][2]*k;x+=u;y+=v;xx+=u*u;yy+=v*v;xy+=u*v}return(xy-x*y/n)/Math.sqrt((xx-x*x/n)*(yy-y*y/n))};
S.X=function(u){return 178+36*u};
S.gam=function(a,l){var f=1,z=a;while(z<7){f*=z;z++}var g=(z-.5)*Math.log(z)-z+.9189385+1/(12*z)-1/(360*z*z*z)-Math.log(f);return function(x){return Math.exp(a*Math.log(l)-g+(a-1)*Math.log(x)-l*x)}};
S.den=function(a,l){var f=S.gam(a,l);return H.curve(function(p){return 114-430*f((p-53.99)/14)},54,334,70)};
// 地図（横 a、縦 λ または m）
var g=S.g=el('g',{},svg);S.ax=el('path',{'class':'li',fill:'none','stroke-width':1.5},g);
S.va=el('line',{'class':'ld','stroke-width':3,'stroke-dasharray':'7 5'},g);
S.pD=el('path',{'class':'ld','stroke-width':5.5,'stroke-linecap':'round','stroke-opacity':.6,fill:'none'},g);S.pB=el('path',{'class':'lb','stroke-width':5.5,'stroke-linecap':'round','stroke-opacity':.6,fill:'none'},g);
S.xl=tx(g,334,0,'形 a →','s','end');S.y1=tx(g,8,0,'率 λ','D b','start');S.y2=el('g',{},g);S.y2a=tx(S.y2,8,0,'平均','B b','start');S.y2b=tx(S.y2,8,0,'a/λ','B b','start');S.y2c=tx(S.y2,8,0,'下ほど','s','start');S.y2d=tx(S.y2,8,0,'大','s','start');
S.co=tx(g,334,0,'','h','end');S.wk=tx(g,62,0,'','b','start');S.vt=tx(g,0,0,'平均5千円の線','D b');S.vs=tx(g,334,0,'平均5','D b','end');
S.q=el('g',{},svg);tx(S.q,180,28,'毎週の推定値（1点＝1週、200件）','b');tx(S.q,180,284,'市場の動き？　それとも…？','b');
// 上：単価の分布
var d=S.d=el('g',{},svg);S.hb=[];for(i=0;i<20;i++)S.hb.push(el('rect',{x:54.7+14*i,width:12.6,style:'fill:var(--line)'},d));
S.tr=el('path',{'class':'la',fill:'none','stroke-width':3,d:S.den(2,.4)},d);S.mv=el('path',{'class':'ld',fill:'none','stroke-width':3.5},d);
el('line',{x1:54,x2:334,y1:114,y2:114,'class':'li','stroke-width':1.5},d);tx(d,334,130,'注文単価（千円）','s','end');
S.dt=el('g',{},d);tx(S.dt,334,34,'本当の分布は毎週同じ','A b','end');tx(S.dt,334,54,'a＝2、λ＝0.4','A','end');
S.i1=el('g',{},d);tx(S.i1,334,36,'谷に沿う：情報量 0.145','D b','end');S.i2=el('g',{},d);tx(S.i2,334,60,'横切る：情報量 2.14','b','end');
S.dot=el('circle',{r:6.5,'class':'fd'},svg);S.ring=el('circle',{r:8,'class':'fd'},svg);
S.f=el('g',{},svg);tx(S.f,180,284,'動かしたのは縦の目盛りだけ。データは同じ','s');
// 場面5
var e=S.e=el('g',{},svg);S.el=[[96,.88,'d','D'],[264,0,'b','B']].map(function(o,n){
el('path',{d:'M'+(o[0]-70)+',66V206H'+(o[0]+72),'class':'li',fill:'none','stroke-width':1.5},e);
[60,34].forEach(function(R){for(var p='',i=0;i<=60;i++){var f=i*Math.PI/30;p+=(i?'L':'M')+(o[0]+R*Math.cos(f)).toFixed(1)+','+(136-R*(o[1]*Math.cos(f)+Math.sqrt(1-o[1]*o[1])*Math.sin(f))).toFixed(1)}
el('path',{d:p+'z','class':'f'+o[2]+' l'+o[2],'fill-opacity':.16,'stroke-width':2.5},e)});
tx(e,o[0],36,n?'形 a と 平均 m':'形 a と 率 λ',o[3]+' b');tx(e,o[0],56,n?'まっすぐ':'斜め','');
tx(e,o[0],236,n?'非対角 0':'非対角 −1/λ',o[3]+' b');return 0});tx(e,180,274,'非対角が0 ＝ 母数が「直交する」','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,A=function(e,o){for(var i in o)e.setAttribute(i,typeof o[i]=='number'?o[i].toFixed(1):o[i])};
var low=s(t,5,5.5)-s(t,22.3,23),yc=132+70*low,hs=25-8*low,k=s(t,24.2,26.6),X=S.X,Y=function(u){return yc-hs*u},sc=t<5.2?0:t<14.8?1:t<22.6?2:3;
op(S.g,(1-s(t,29,29.4)));op(S.q,1-s(t,4.95,5.3));op(S.e,s(t,29.5,30.1));op(S.f,H.io(t,26.6,27.2,29,29.4));
A(S.ax,{d:'M54,'+Y(3.5).toFixed(1)+'V'+Y(-3.5).toFixed(1)+'H336'});A(S.xl,{y:Y(-3.5)+17});A(S.y1,{y:Y(3.1)});A(S.y2a,{y:Y(3.1)});A(S.y2b,{y:Y(3.1)+19});A(S.y2c,{y:Y(3.1)+38});A(S.y2d,{y:Y(3.1)+54});
op(S.y1,1-s(k,.1,.4));op(S.y2,s(k,.6,.9));
// 点の雲：場面1は別の40週、場面2は1週ずつ、場面3・4は300週
var T0=6,P=.95,u=(t-T0)/P,id=Math.max(0,Math.min(3,Math.floor(u))),f=u<0?0:Math.min(1,u-id),p=0,q=300;
if(sc==0){p=300;q=300+Math.round(40*s(t,.3,2.8))}else if(sc==1)q=u<4?id+(f>=.8?1:0):Math.round(4+296*Math.pow(s(t,T0+4*P,13),2));
for(var d='',i=p;i<q;i++){var w=S.w[i];d+='M'+X(w[0]).toFixed(1)+','+Y(w[1]*(1-k)+w[2]*k).toFixed(1)+'h.01'}
A(S.pD,{d:d||'M0,0'});A(S.pB,{d:d||'M0,0'});var fade=sc==0?1-s(t,4.95,5.2):sc==2?1-.72*s(t,14.9,15.4)+.72*s(t,22.3,22.6):1;
op(S.pD,(q>p?1:0)*fade*(1-k));op(S.pB,k);
// 相関：点から計算
i=q-p>=20||sc>1;var c=i?S.cor(p,q,k):0;S.co.textContent='相関 '+Math.abs(c).toFixed(2);S.co.setAttribute('class',k>.5?'B h':'D h');A(S.co,{y:Y(-2.75)});
op(S.co,sc==0?s(t,3,3.5)*(1-s(t,4.95,5.2)):sc==1?(i?1:0):sc==2?1-s(t,14.9,15.3)+s(t,22.3,22.6):1);
S.wk.textContent=(sc==1?q:300)+'週';A(S.wk,{y:Y(2.6)});op(S.wk,sc==1?s(t,6,6.4)*(1-s(t,14.7,14.79)):0);
// 分布
op(S.d,H.io(t,5.3,5.8,22,22.3));var hv=u<4&&u>=0?s(f,0,.25)*(id<3?1-s(f,.9,1):1):u<0?0:1-s(t,14.6,15);
S.hb.forEach(function(b,j){var h=430*S.h[id][j]/200*hv;A(b,{y:114-h,height:h})});op(S.dt,1-s(t,14.8,15.2));
var on=u>0&&u<4&&f>.35&&f<.85?1:0,z=s(f,.35,.8),v=S.w[id];A(S.dot,{cx:94+(X(v[0])-94)*z,cy:80+(Y(v[1])-80)*z});op(S.dot,on);
// 谷に沿う → 横切る
var a=2+.5*s(t,15.8,16.8)-.9*s(t,16.9,18.2)+.4*s(t,18.3,18.8),x=.42*s(t,19.2,20.6);a+=x;var l=(a-x)/5-.2*x;
A(S.mv,{d:S.den(a,l)});var o3=sc==2?s(t,15,15.5):0;op(S.mv,o3);A(S.ring,{cx:X((a-2)/.186),cy:Y((l-.4)/.0422)});op(S.ring,o3*(1-s(t,22,22.3)));
op(S.i1,s(t,16.4,16.9));op(S.i2,s(t,20.2,20.7));
var U=function(a){return Y(((a/5-.4)/.0422)*(1-k))};A(S.va,{x1:X(-3),x2:X(3),y1:U(2-.558),y2:U(2+.558)});op(S.va,s(t,15,15.6));
A(S.vt,{x:X(-1.7),y:Y(1.5)});op(S.vt,s(t,15.2,15.8)*(1-s(t,23.8,24.2)));A(S.vs,{y:Y(0)+5});op(S.vs,s(t,26.5,26.9))}});
/* aria: 約33秒のアニメーション。A群200人とB群200人のテストで、A群の平均が既知ならA群が消え、分散も半分になるのでB群も100人に減らせて、必要な人数は4分の1になる。差のスコアのうち、A群の平均のスコアに重なる分は証拠として使えない。過去の平均で代用すると、人数を増やしてもずれが残る。 */
Teaser.start({day:101,bounds:[0,5.4,14.5,22.2,29.4,34],gate:5,
captions:[
'知りたいのは差だけ。もし<span class="A">A群の平均</span>を最初から正確に知っていたら、同じ精度に必要な人数は<b>半分？</b>',
'<span class="A">A群</span>が不要で半分。<span class="A">A群の誤差</span>も混ざらないから、<span class="B">B群</span>も半分にできる。合わせて<b>4分の1</b>。',
'<span class="D">差のスコア</span>のうち、<span class="A">知らない母数のスコア</span>と重なる分は証拠にならない。残るのは<b>垂直な部分</b>だけ。',
'<span class="B">過去の平均で代用</span>すると細くなるが、過去が0.1ptずれていれば、<b>人数を増やしてもずれたまま</b>。',
'<span class="A">対照群</span>の人数は、「現行の平均を<b>知らない</b>」と認めるための費用。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
var grid=function(p,x,y,n,c,o){for(var i=0;i<n;i++)o.push(el('circle',{cx:x+15*(i%5),cy:y+15*Math.floor(i/5),r:5.5,'class':c},p));return o};
// 場面1・2：人数と、差の分散の棒
var g=S.g=el('g',{},svg);S.tot=tx(g,180,34,'','h');
S.a=el('g',{},g);tx(S.a,104,64,'A群 200人','A b');grid(S.a,74,82,20,'fa',[]);
S.kn=el('g',{},g);tx(S.kn,104,64,'A群の平均','A b');el('line',{x1:62,x2:146,y1:104,y2:104,'class':'la','stroke-width':4,'stroke-linecap':'round'},S.kn);tx(S.kn,104,132,'既知','A b');
S.bt=tx(g,256,64,'','B b');S.b=grid(g,226,82,20,'fb',[]);tx(g,350,34,'●＝10人','s','end');
var v=S.v=el('g',{},g);tx(v,60,176,'差の分散','b','start');
S.va=el('rect',{x:60,y:188,width:120,height:32,'class':'fa','fill-opacity':.65},v);S.vb=el('rect',{y:188,height:32,'class':'fb','fill-opacity':.65},v);
el('path',{d:'M60,182V232M300,182V232','class':'li','stroke-width':2,'stroke-dasharray':'4 3',fill:'none'},v);tx(v,300,176,'必要な精度','s');
S.la=tx(v,120,238,'Aの誤差','A');S.lb=tx(v,240,238,'Bの誤差','B');
S.ask=el('g',{},g);tx(S.ask,180,284,'A群の平均が既知なら、400人 → 何人？','b');
S.m1=tx(g,180,284,'A群に人を割かない：×1/2','b');S.m2=tx(g,180,284,'さらに A の誤差が混ざらない：×1/2','b');
// 場面3：スコアの矢印と影
var c=S.c=el('g',{},svg);S.O=[34,216];
S.ar=H.arrow(c,'a');S.sh=el('line',{y1:216,x1:34,y2:216,'class':'la','stroke-width':11,'stroke-opacity':.35},c);
S.ds=H.arrow(c,'d');S.rs=el('line',{'class':'ld','stroke-width':4,'stroke-dasharray':'7 5'},c);S.ra=el('path',{'class':'li',fill:'none','stroke-width':1.6},c);
S.t1=tx(c,24,240,'','A b','start');S.tt=tx(c,24,34,'','b','start');S.t2=tx(c,0,0,'','D b');S.ov=tx(c,34,263,'重なる分（使えない）','A','start');
el('rect',{x:276,y:66,width:48,height:150,'class':'fa','fill-opacity':.3},c);S.bar=el('rect',{x:276,width:48,'class':'fd','fill-opacity':.75},c);
S.pc=tx(c,300,54,'','D h');tx(c,300,240,'残る情報','b');S.ti=tx(c,34,286,'スコアの長さの2乗 ＝ 情報量','s','start');
// 場面4：過去の平均で代用
var w=S.w=el('g',{},svg),X=S.X=function(d){return 60+600*d};S.nt=tx(w,180,34,'','h');
el('line',{x1:12,x2:348,y1:228,y2:228,'class':'li','stroke-width':1.5},w);
S.c1=el('path',{'class':'fa la','fill-opacity':.18,'stroke-width':3},w);S.c2=el('path',{'class':'fb lb','fill-opacity':.22,'stroke-width':3},w);
el('line',{x1:X(.2),x2:X(.2),y1:62,y2:234,'class':'li','stroke-width':2,'stroke-dasharray':'4 4'},w);
tx(w,X(0),248,'0','s');el('line',{x1:X(0),x2:X(0),y1:228,y2:234,'class':'li','stroke-width':1.5},w);tx(w,X(.2),248,'本当の差 0.2pt','b');
S.k1=el('g',{},w);tx(S.k1,X(.2)-14,88,'同時に走らせた','A b','end');tx(S.k1,X(.2)-14,107,'A群と比べる','A b','end');
S.k2=tx(w,X(.3)+8,70,'過去の平均で代用','B b');S.bi=H.arrow(w,'b');S.bx=tx(w,X(.3)+10,267,'0.1pt のずれ','B b','start');
tx(w,12,290,'CVR 約2%の場合。曲線は推定値の散らばり','s','start');
// 場面5
var e=S.e=el('g',{},svg);tx(e,96,34,'平均を知らない','A b');tx(e,274,34,'知っている','b');
grid(e,30,58,20,'fa',[]);grid(e,112,58,20,'fb',[]);grid(e,244,73,10,'fb',[]);
tx(e,101,142,'400人','h');tx(e,274,142,'100人','h');
[[31,70,'fa'],[101,70,'fb'],[204,140,'fb']].forEach(function(r){el('rect',{x:r[0],y:176,width:r[1],height:28,'class':r[2],'fill-opacity':.65},e)});
tx(e,186.5,228,'差の分散は同じ','b');tx(e,180,274,'同じ精度に、4倍の人数','D h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,A=function(e,o){for(var i in o)e.setAttribute(i,typeof o[i]=='number'?o[i].toFixed(1):o[i])};
op(S.g,s(t,.1,.6)*(1-s(t,14.1,14.5)));op(S.v,s(t,1.6,2.2));op(S.ask,s(t,3.2,3.8)*(1-s(t,5.4,5.8)));
// A群が消える → 分散が半分 → B群を半分にして元の精度に戻す
var k=s(t,6.4,7.4),j=s(t,10.4,12.4),nb=Math.round(200-100*j),tot=Math.round(200*(1-k))+nb;
op(S.a,1-k);op(S.kn,s(t,7.2,7.8));S.tot.textContent='合計 '+tot+'人';S.bt.textContent='B群 '+nb+'人';
S.b.forEach(function(d,i){op(d,Math.max(0,Math.min(1,20-10*j-i)))});
A(S.va,{width:120*(1-k)});var x=180-120*k,W=120*200/(200-100*j);A(S.vb,{x:x,width:W});op(S.la,1-s(t,6.3,6.8));A(S.lb,{x:x+W/2});
op(S.m1,H.io(t,7.4,7.9,9.6,10));op(S.m2,s(t,10.2,10.7));
// 場面3：重なり 0 → 1/2（A/B）→ ガンマの形（a=2、ψ′(2)=π²/6−1）
op(S.c,H.io(t,14.6,15.1,21.8,22.2));var r1=.5,r2=1/(2*(Math.PI*Math.PI/6-1)),p1=s(t,16,17.6),p2=s(t,19.2,20.4);
var th=Math.PI/2+(Math.PI/4-Math.PI/2)*p1+(Math.acos(Math.sqrt(r2))-Math.PI/4)*p2,L=150,ox=34,oy=216,ex=ox+L*Math.cos(th),ey=oy-L*Math.sin(th),R=Math.pow(Math.sin(th),2);
S.ar.set(ox,oy,ox+L*1.4142,oy);S.ds.set(ox,oy,ex,ey);A(S.sh,{x2:ex});A(S.rs,{x1:ex,y1:oy,x2:ex,y2:ey});op(S.rs,s(t,16.2,16.7));op(S.sh,s(t,16.1,16.4));
A(S.ra,{d:'M'+(ex-11).toFixed(1)+','+oy+'v-11h11'});op(S.ra,s(t,17.4,17.8));
var ph=t<16?0:t<19.3?1:2;S.tt.textContent=['重なりなし（直交）','A/Bテスト（同じ人数ずつ）','ガンマ分布の形 a（a＝2）'][ph];S.t1.textContent=ph==2?'率 λ のスコア':'A群の平均のスコア';S.t2.textContent=ph==2?'形のスコア':'差のスコア';
var q=ph==0?1-s(t,15.7,16):ph==1?s(t,16,16.4)*(1-s(t,19,19.3)):s(t,19.3,19.7);op(S.tt,q);op(S.t1,q);op(S.t2,q);A(S.t2,{x:Math.max(66,ex),y:ey-11});
op(S.ti,s(t,16.9,17.4)*(1-s(t,19,19.3)));op(S.ov,s(t,16.9,17.4));A(S.bar,{y:216-150*R,height:150*R});S.pc.textContent=Math.round(100*R)+'%';
// 場面4：合計人数 N＝4万 → 100万
op(S.w,H.io(t,22.3,22.8,29,29.4));var N=4e4*Math.pow(25,s(t,24.6,27)),sg=14,s1=2*sg/Math.sqrt(N),s2=sg/Math.sqrt(N),X=S.X;
S.nt.textContent='合計 '+Math.round(N/1e4)+'万人';var B=function(m,d){return H.curve(function(p){var z=((p-60)/600-m)/d;return 228-2.05/d*Math.exp(-z*z/2)},12,348,168)};
S.c1.setAttribute('d',B(.2,s1));S.c2.setAttribute('d',B(.3,s2));op(S.k1,s(t,26.6,27.1));op(S.k2,s(t,23,23.5));
S.bi.set(X(.2),262,X(.2)+(X(.3)-X(.2))*s(t,27,27.7),262);op(S.bi.g,s(t,27,27.1));op(S.bx,s(t,27.5,28));
op(S.e,s(t,29.5,30.1))}});
/* aria: 約33秒のアニメーション。同じ0.2ポイントの思い込み違いでも、CVR2%では約3万人、開封率50%では約37.5万人のデータで見抜ける。1人あたりの証拠であるKLダイバージェンスの谷がCVRのほうが約12倍高く、確率0%と言い切ると損失は無限大になる。 */
Teaser.start({day:102,bounds:[0,5,14,21.5,28,33],gate:4.6,
captions:[
'<span class="A">CVR</span>と<span class="B">開封率</span>、どちらも思い込みから0.2ポイントずれている。先に見抜けるのはどっち？',
'人数を増やし、<span class="D">証拠</span>をためる。見抜ける目安は<span class="A">CVR</span>が約3万人、<span class="B">開封率</span>は約37.5万人。',
'<span class="D">1人あたりの証拠</span>を<span style="white-space:nowrap">KLダイバージェンス</span>と呼ぶ。谷が鋭い<span class="A">CVR</span>は、同じ0.2でも<b>約12倍</b>高い。',
'予測した確率が低いほど、起きたときの<span class="D">損失</span>は大きい。<b><span style="white-space:nowrap">0%と言い切る</span>と、1件で無限大。</b>',
'同じ0.2ポイントでも、ばれる速さは<b>谷の鋭さ</b>で決まる。測るのが<span class="D">KLダイバージェンス</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,kl=S.kl=function(p,q){return p*Math.log(p/q)+(1-p)*Math.log((1-p)/(1-q))};
S.k=[kl(.022,.02),kl(.502,.5)];S.goal=Math.log(20);
// 場面1：同じ目盛りの2本の物差し
var q=S.q=el('g',{},svg);
S.r=[['CVR','2%','2.2%',66,'a','A'],['メール開封率','50%','50.2%',162,'b','B']].map(function(r){var g=el('g',{},q),y=r[3];
 tx(g,20,y-34,r[0],r[5]+' b','start');el('line',{x1:20,x2:340,y1:y,y2:y,'class':'li','stroke-width':1.2},g);
 for(var i=0;i<9;i++)el('line',{x1:40+35*i,x2:40+35*i,y1:y-4,y2:y+4,'class':'li','stroke-width':1},g);
 el('circle',{cx:110,cy:y,r:7,'class':'l'+r[4],style:'fill:var(--bg)','stroke-width':3},g);
 tx(g,110,y+25,'思い込み '+r[1],'');var m=el('g',{},g);tx(m,250,y+25,'本当 '+r[2],r[5]+' b');
 var d=el('circle',{cy:y,r:7,'class':'f'+r[4]},g),a=H.arrow(g,'d'),w=tx(m,180,y-20,'0.2ポイント','D b');return{d:d,a:a,m:m,y:y}});
S.q2=el('g',{},q);tx(S.q2,180,238,'「思い込みは違う」と先に言えるのは？','b');tx(S.q2,180,268,'CVR？　開封率？　どちらも同じ？');
// 場面2：証拠をためる競走
var g=S.g=el('g',{},svg);
tx(g,30,30,'たまった証拠（平均のペース）','s','start');tx(g,344,58,'20倍もっともらしい','D b','end');
el('line',{x1:320,x2:320,y1:66,y2:206,'class':'ld','stroke-width':3,'stroke-dasharray':'6 5'},g);
S.tr=[['CVR 2% → 2.2%',104,'a','A'],['開封率 50% → 50.2%',178,'b','B']].map(function(r){var y=r[1];
 tx(g,30,y-18,r[0],r[3]+' b','start');el('rect',{x:30,y:y-9,width:290,height:18,rx:9,style:'fill:var(--line)'},g);
 return{b:el('rect',{x:30,y:y-9,height:18,rx:9,'class':'f'+r[2]},g),c:el('circle',{cy:y,r:12,'class':'f'+r[2]},g),y:y}});
S.n=tx(g,180,252,'','h');S.a1=tx(g,300,133,'約3万人で到達','A b','end');S.a2=tx(g,180,280,'約37.5万人で到達：約12倍の人数','B b');
// 場面3：谷
var v=S.v=el('g',{},svg),X=S.X=function(d){return 180+500*d},Y=S.Y=function(k){return 246-7.4e5*k};
el('line',{x1:20,x2:340,y1:246,y2:246,'class':'li','stroke-width':1.2},v);
el('line',{x1:180,x2:180,y1:246,y2:204,'class':'li','stroke-width':1.2,'stroke-dasharray':'3 4'},v);tx(v,180,264,'本当の値','s');
S.cv=function(p,a,b,X,Y){return H.curve(function(x){return Y(kl(p,p+(a+(b-a)*(x-X(a))/(X(b)-X(a)))/100))},X(a),X(b),60)};
el('path',{d:S.cv(.502,-.3,.3,X,Y),'class':'lb',fill:'none','stroke-width':3},v);el('path',{d:S.cv(.022,-.3,.3,X,Y),'class':'la',fill:'none','stroke-width':3},v);
tx(v,322,78,'CVR 2.2%','A b','end');tx(v,352,226,'開封率 50.2%','B b','end');
S.h1=el('line',{'class':'ld','stroke-width':4,y1:246},v);S.p2=el('circle',{r:6,'class':'fb'},v);S.p1=el('circle',{r:7,'class':'fa'},v);
S.l1=tx(v,0,0,'','D h','start');S.l2=tx(v,72,222,'0.000008','B b','end');S.dd=tx(v,80,264,'−0.2','b');
tx(v,180,30,'1人あたりの証拠 ＝ KLダイバージェンス','D b');S.xl=tx(v,180,287,'思い込み − 本当（ポイント）','s');
// 場面4：0% の壁
var w=S.w=el('g',{},svg),L=S.L=function(u){return 54+1180*u},M=S.M=function(z){return 252-21*z};
el('path',{d:'M54,40V252H346',fill:'none','class':'li','stroke-width':1.2},w);
el('path',{d:(function(){var d='';for(var i=0;i<=140;i++){var u=Math.exp(Math.log(.24)+(Math.log(5e-5)-Math.log(.24))*i/140);d+=(i?'L':'M')+L(u).toFixed(1)+','+M(-Math.log(u)).toFixed(1)}return d})(),'class':'ld',fill:'none','stroke-width':3},w);
[[0,'0%'],[.1,'10%'],[.2,'20%']].forEach(function(r){tx(w,L(r[0]),270,r[1],'s')});tx(w,200,289,'「起きる」と予測していた確率','s');
tx(w,64,34,'損失','D b','start');S.wd=el('circle',{r:8,'class':'fd'},w);S.w1=tx(w,340,96,'','b','end');S.w2=tx(w,340,126,'','D h','end');S.w3=tx(w,340,60,'その出来事が1回起きた','s','end');
S.wa=H.arrow(w,'d');
// 場面5：並べた谷
var e=S.e=el('g',{},svg),E=function(k){return 196-9.5e5*k};
[[95,.022,'a','A','CVR 2.2%','約3万人'],[265,.502,'b','B','開封率 50.2%','約37.5万人']].forEach(function(r){
 var x=function(d){return r[0]+260*d},h=E(kl(r[1],r[1]-.002));
 el('line',{x1:r[0]-76,x2:r[0]+76,y1:196,y2:196,'class':'li','stroke-width':1.2},e);
 el('path',{d:S.cv(r[1],r[1]<.1?-.23:-.28,r[1]<.1?.23:.28,x,E),'class':'l'+r[2],fill:'none','stroke-width':3.5},e);
 el('line',{x1:x(-.2),x2:x(-.2),y1:196,y2:h,'class':'ld','stroke-width':5},e);el('circle',{cx:x(-.2),cy:h,r:6.5,'class':'f'+r[2]},e);
 el('path',{d:'M'+x(-.2)+',204v5H'+r[0]+'v-5','class':'li',fill:'none','stroke-width':1.4},e);tx(e,x(-.1),225,'0.2','s');
 tx(e,r[0],r[1]<.1?66:160,r[4],r[3]+' b');tx(e,r[0],256,r[5],r[3]+' h');tx(e,r[0],278,'が見抜く目安','')});
tx(e,180,32,'オレンジの高さ ＝ 1人あたりの証拠','D b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.q,1-s(t,5,5.5));op(S.q2,s(t,3,3.6));
S.r.forEach(function(r){var k=s(t,1.2,2.4);r.d.setAttribute('cx',110+140*k);op(r.d,s(t,.9,1.3));r.a.set(118,r.y,118+124*k,r.y);op(r.a.g,s(t,1.2,1.5));op(r.m,s(t,2.2,2.7))});
// 競走
op(S.g,io(t,5.4,6,13.6,14));var N1=S.goal/S.k[0],N2=S.goal/S.k[1],n=N1*s(t,6.3,8.6)+(N2-N1)*s(t,9.4,12);
S.tr.forEach(function(r,i){var x=30+290*Math.min(1,n*S.k[i]/S.goal);r.b.setAttribute('width',Math.max(1,x-30));r.c.setAttribute('cx',x);r.c.setAttribute('r',10+3*s(x,300,320))});
S.n.textContent=n<1e5?'データ '+(n/1e4).toFixed(1)+'万人':'データ '+(n/1e4).toFixed(n>N2-1?1:0)+'万人';
if(n>N2-1)S.n.textContent='データ 約37.5万人';op(S.a1,s(t,8.5,9));op(S.a2,s(t,12,12.5));
// 谷
op(S.v,io(t,14,14.6,21.1,21.5));var d=-.2*s(t,15.4,18.4),k1=S.kl(.022,.022+d/100),k2=S.kl(.502,.502+d/100),x=S.X(d);
S.h1.setAttribute('x1',x);S.h1.setAttribute('x2',x);S.h1.setAttribute('y2',S.Y(k1));S.p1.setAttribute('cx',x);S.p1.setAttribute('cy',S.Y(k1));S.p2.setAttribute('cx',x);S.p2.setAttribute('cy',S.Y(k2));
S.l1.setAttribute('x',98);S.l1.setAttribute('y',178);S.l1.textContent=Math.abs(k1).toFixed(6);op(S.l1,s(t,17,17.8));op(S.l2,s(t,18.3,18.9));op(S.dd,s(t,18.1,18.5));
// 0%の壁
op(S.w,io(t,21.5,22.1,27.6,28));var z=Math.log(.2)+(Math.log(1e-4)-Math.log(.2))*s(t,22.6,25.6),u=Math.exp(z),f=s(t,25.6,26.2);
S.wd.setAttribute('cx',S.L(u));S.wd.setAttribute('cy',S.M(-z));op(S.wd,1-f);
S.w1.textContent='予測 '+(f>.3?'0':(u*100).toFixed(u<.001?2:u<.01?1:0))+'%';S.w2.textContent='損失 '+(f>.3?'∞':(-z).toFixed(1));
S.wa.set(54,S.M(9.2),54,S.M(9.2)-39*f);op(S.wa.g,f);
op(S.e,s(t,28,28.7))}});
/* aria: 約33秒のアニメーション。真のCVR2.0%と偽の候補2.2%の尤度を比べる実験を40回重ねて描く。1万人では4回に1回は偽の候補が勝つが、人数が増えると全部の線が0より上へ離れていく。リードは人数に比例し、揺れは平方根でしか増えないためである。 */
Teaser.start({day:103,bounds:[0,5,14,21,28,33],gate:4.6,
captions:[
'CVRは<span class="A">2.0%</span>か<span class="D">2.2%</span>。1万人のデータで尤度の高いほうを選ぶと、間違える確率は？',
'同じ実験を40回。線の高さは<span class="A">正しい2.0%</span>のリード。0より下なら<span class="D">選び間違い</span>。',
'<span class="A">リード</span>は人数に比例して伸び、<span class="B">偶然の揺れ</span>は√でしか伸びない。いつか必ず追い越す。',
'候補が無数でも、山が1つなら同じ。<span class="D">左右の2点</span>に勝てば、<span class="A">山の頂上</span>はその間に閉じ込められる。',
'差がどんなに小さくても、人数を増やせば<span class="A">正しい候補</span>が勝つ確率は100%に近づく。これが<b>一致性</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,l1=Math.log(1.1),l0=Math.log(.98/.978);
S.K=.02*Math.log(.02/.022)+.98*l0;S.V=.02*.98*(l1+l0)*(l1+l0);
var df=el('defs',{},svg);function clip(id,x,y,w,h){return el('rect',{x:x,y:y,width:w,height:h},el('clipPath',{id:id},df))}
// 場面1：天びん
var q=S.q=el('g',{},svg);el('path',{d:'M180,112L166,176H194z',style:'fill:var(--line)'},q);S.beam=el('g',{},q);
el('line',{x1:70,x2:290,y1:110,y2:110,'class':'li','stroke-width':4,'stroke-linecap':'round'},S.beam);
[[84,'2.0%','本物','a','A'],[276,'2.2%','偽物','d','D']].forEach(function(r){el('rect',{x:r[0]-38,y:56,width:76,height:52,rx:8,'class':'f'+r[3]+' l'+r[3],'fill-opacity':.2,'stroke-width':2},S.beam);
 tx(S.beam,r[0],80,r[1],r[4]+' h');tx(S.beam,r[0],99,r[2],r[4])});
tx(q,180,30,'1万人の尤度は、どちらに傾く？','b');
S.q2=el('g',{},q);tx(S.q2,180,216,'偽物に傾いてしまう確率','b');[[72,'ほぼ0%？'],[180,'5%？'],[288,'25%？']].forEach(function(r){tx(S.q2,r[0],254,r[1],'h')});
// 場面2：40回の実験。横は√n、縦はリード
var g=S.g=el('g',{},svg),zg=S.zg=el('g',{},g),NM=2e5,W=S.W=function(n){return 44+296*Math.sqrt(n/NM)},Z=S.Z=function(v){return 196-3.9*v};
S.cw=clip('tz103up',44,16,0,180);S.cl=clip('tz103lo',44,196,0,60);
var r=H.rng(S.seed=11),M=90,d='';S.lead=[];for(i=0;i<40;i++){var c=0,nx=0,a=[0];nx=Math.ceil(Math.log(1-r())/Math.log(.98));
 for(var j=1;j<=M;j++){var n=Math.round(NM*j*j/M/M);while(nx<=n){c++;nx+=Math.ceil(Math.log(1-r())/Math.log(.98))}a.push((n-c)*l0-c*l1)}
 S.lead.push(a);a.forEach(function(v,j){d+=(j?'L':'M')+(44+296*j/M).toFixed(1)+','+Z(v).toFixed(1)})}S.M=M;
el('path',{d:d,'class':'la',fill:'none','stroke-width':1.3,'stroke-opacity':.55,'vector-effect':'non-scaling-stroke','clip-path':'url(#tz103up)'},zg);
el('path',{d:d,'class':'ld',fill:'none','stroke-width':1.8,'vector-effect':'non-scaling-stroke','clip-path':'url(#tz103lo)'},zg);
el('line',{x1:44,x2:344,y1:196,y2:196,'class':'li','stroke-width':1.6},g);tx(g,38,201,'0','b','end');
tx(g,50,32,'正しい2.0%のリード（対数尤度の差）','A b','start');S.now=tx(g,50,62,'','h','start');S.cnt=tx(g,50,88,'','D b','start');
S.mk=[[1e4,'1万人','25%'],[1e5,'10万人','1.4%'],[2e5,'20万人','0.09%']].map(function(m){var k=el('g',{},g),x=W(m[0]);
 el('line',{y1:118,y2:244,'class':'li','stroke-width':1.2,'stroke-dasharray':'3 4'},k);return{k:k,x:x,l:k.firstChild,t:[tx(k,x,260,m[1],'s'),tx(k,x,283,m[2],'D b')]}});
S.pl=tx(g,6,283,'間違える確率','s','start');
// 場面3：n と √n
var v=S.v=el('g',{},svg),A=S.A=function(n){return 40+1.45e-3*n},B=S.B=function(u){return 236-9.4*u};
el('path',{d:'M40,40V236H346',fill:'none','class':'li','stroke-width':1.2},v);
S.c1=clip('tz103r',40,20,0,230);var vg=el('g',{'clip-path':'url(#tz103r)'},v);
S.gap=el('path',{d:'M'+A(S.V/S.K/S.K)+','+B(S.V/S.K)+H.curve(function(x){return B((x-40)/1.45e-3*S.K)},A(S.V/S.K/S.K),A(2e5),40).replace('M','L')+H.curve(function(x){return B(Math.sqrt((x-40)/1.45e-3*S.V))},A(2e5),A(S.V/S.K/S.K),40).replace('M','L')+'z','class':'fa','fill-opacity':.15},vg);
el('path',{d:H.curve(function(x){return B(Math.sqrt(Math.max(0,x-40)/1.45e-3*S.V))},40,A(2e5),90),fill:'none','class':'lb','stroke-width':3.5},vg);
el('path',{d:H.curve(function(x){return B((x-40)/1.45e-3*S.K)},40,A(2e5),2),fill:'none','class':'la','stroke-width':3.5},vg);
S.v1=tx(v,248,72,'リード：n に比例','A b','end');S.v2=tx(v,340,210,'揺れ：√n に比例','B b','end');
S.x=el('g',{},v);el('circle',{cx:A(S.V/S.K/S.K),cy:B(S.V/S.K),r:6,'class':'fd'},S.x);tx(S.x,84,231,'約2万人で追い越す','D b','start');
[[1e5,'10万人'],[2e5,'20万人']].forEach(function(m){tx(v,A(m[0]),254,m[1],'s')});tx(v,40,254,'0','s');
// 場面4：山の頂上を閉じ込める
var m=S.m=el('g',{},svg),P=S.P=function(p){return 26+(p-1.65)*290};clip('tz103m',20,40,330,204);
el('line',{x1:20,x2:346,y1:246,y2:246,'class':'li','stroke-width':1.2},m);
[[1.8,'1.8%'],[2,'本物 2.0%'],[2.2,'2.2%'],[2.6,'2.6%']].forEach(function(r){tx(m,P(r[0]),264,r[1],r[0]==2?'A b':'s')});tx(m,180,287,'CVRの候補','s');
S.zone=el('rect',{x:P(1.8),y:120,width:P(2.2)-P(1.8),height:126,'class':'fa','fill-opacity':.1},m);
el('line',{x1:20,x2:346,y1:178,y2:178,'class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},m);tx(m,346,196,'本物の高さ','s','end');
S.hill=el('path',{'class':'la',fill:'none','stroke-width':3.5,'clip-path':'url(#tz103m)'},m);
el('circle',{cx:P(2),cy:178,r:5.5,'class':'fa'},m);S.riv=[1.8,2.2].map(function(p){return{p:p,c:el('circle',{r:7,cx:P(p),'class':'fd'},m)}});
S.top=el('path',{style:'fill:var(--ink)'},m);S.mn=tx(m,20,30,'','b','start');
// 場面5：リード÷揺れ の山が 0 から離れる
var e=S.e=el('g',{},svg),U=S.U=function(z){return 100+38*z};
el('line',{x1:100,x2:100,y1:44,y2:262,'class':'li','stroke-width':1.6},e);tx(e,100,281,'0','b');tx(e,350,281,'リード ÷ 揺れ →','s','end');
tx(e,92,34,'選び間違い','D b','end');tx(e,108,34,'正しい候補の勝ち','A b','start');
S.rows=[[1e4,'1万人','25%',112],[1e5,'10万人','1.4%',184],[2e5,'20万人','0.09%',256]].map(function(r){var k=el('g',{},e),y=r[3];
 el('line',{x1:6,x2:350,y1:y,y2:y,'class':'li','stroke-width':.8,'stroke-opacity':.35},k);var o={k:k,y:y,z:Math.sqrt(r[0])*S.K/Math.sqrt(S.V)};
 o.b=el('path',{'class':'fa','fill-opacity':.25},k);o.o=el('path',{'class':'fd'},k);o.l=el('path',{'class':'la',fill:'none','stroke-width':2.5},k);
 o.t=el('g',{},e);tx(o.t,8,y-40,r[1],'b','start');tx(o.t,8,y-18,r[2],'D h','start');return o});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.q,1-s(t,5,5.5));S.beam.setAttribute('transform','rotate('+(-7*io(t,.8,1.5,1.7,2.4)+7*io(t,1.9,2.6,2.8,3.5)).toFixed(2)+' 180 112)');op(S.q2,s(t,3.2,3.8));
// 40回
op(S.g,io(t,5.4,5.9,13.6,14));var q=Math.sqrt(.05)*s(t,6,7.6)+(1-Math.sqrt(.05))*s(t,8.6,12.4),w=296*q;S.cw.setAttribute('width',w);S.cl.setAttribute('width',w);var sx=Math.min(1/Math.sqrt(.05),1/Math.max(q,.01)),sy=Math.pow(sx,.8);S.zg.setAttribute('transform','translate('+44*(1-sx)+','+196*(1-sy)+') scale('+sx+','+sy+')');
S.mk.forEach(function(m){var x=44+(m.x-44)*sx;m.l.setAttribute('x1',x);m.l.setAttribute('x2',x);x=Math.min(x,328);m.t[0].setAttribute('x',x);m.t[1].setAttribute('x',x)});
var j=Math.round(q*S.M),bad=S.lead.filter(function(a){return a[j]<=0&&j>0}).length,n=2e5*q*q;
S.now.textContent=(n<1e4-1?Math.round(n/1e3)*1e3+'人':(n/1e4).toFixed(0)+'万人');S.cnt.textContent='40回中 '+bad+'回が選び間違い';op(S.cnt,s(t,6.4,6.8));
op(S.mk[0].k,s(t,7.6,8.1));op(S.mk[1].k,s(q,.7,.74));op(S.mk[2].k,s(t,12.2,12.7));op(S.pl,s(t,7.8,8.3));
// n と √n
op(S.v,io(t,14,14.6,20.6,21));S.c1.setAttribute('width',310*(.12*s(t,14.6,15.8)+.88*s(t,16.6,18.8)));op(S.v1,s(t,17.9,18.4));op(S.v2,s(t,18.3,18.8));op(S.x,s(t,15.8,16.3));
// 山
op(S.m,io(t,21,21.6,27.6,28));var k=s(t,22.4,24.2),k2=s(t,24.6,26.4),N=k2>0?Math.exp(Math.log(1e4)+Math.log(20)*k2):Math.exp(Math.log(1e3)+Math.log(10)*k),p=k2>0?2.15-.14*k2:2.6-.45*k,h=p/100;
var f=function(a){a/=100;return 178-1.5e5*(h*Math.log(a/.02)+(1-h)*Math.log((1-a)/.98))};
S.hill.setAttribute('d',H.curve(function(x){return f(1.65+(x-26)/290)},26,344,70));
S.riv.forEach(function(r){var y=f(r.p);r.c.setAttribute('cy',Math.min(y,244));op(r.c,1-s(y,236,243));r.c.setAttribute('class',y<178?'fd':'li');r.c.setAttribute('style',y<178?'':'fill:var(--bg);stroke-width:2.5')});
var tx=S.P(p),ty=f(p)-6;S.top.setAttribute('d','M'+tx.toFixed(1)+','+ty.toFixed(1)+'l-7,-12h14z');
S.mn.textContent=(N<9999?Math.round(N/1e3)*1e3+'人':Math.round(N/1e4)+'万人')+'　頂上 '+p.toFixed(2)+'%';op(S.zone,s(t,25.6,26.3));
// まとめ
op(S.e,s(t,28,28.6));S.rows.forEach(function(o,i){op(o.k,s(t,28.2+.7*i,28.7+.7*i));op(o.t,s(t,29.3+.7*i,29.8+.7*i));var z=o.z*s(t,28.3+.7*i,29.6+.7*i),g=function(x){var u=(x-S.U(z))/38;return o.y-46*Math.exp(-u*u/2)},a=S.U(Math.max(-2.4,z-3.3)),b=Math.min(348,S.U(z+3.3)),c=H.curve(g,a,b,60);
 o.l.setAttribute('d',c);o.b.setAttribute('d',c+'V'+o.y+'H'+a+'z');var l=Math.min(a,99);o.o.setAttribute('d',H.curve(g,l,100,24)+'V'+o.y+'H'+l+'z')})}});
/* aria: 約34秒のアニメーション。購入者1000人のデータを作り直すたびにスコアの線が上下し、0を横切る点、つまり最尤推定値が下に積もって正規分布の山になる。ずれは真の値での高さを傾きで割ったもので、標準誤差0.039は式を解かずに求まる。 */
Teaser.start({day:104,bounds:[0,5,15,22,29,34],gate:4.6,
captions:[
'購入者1000人の平均は1.582回。<span class="D">λの推定値</span>は手で解けない方程式の解。その標準誤差は書ける？',
'データを取り直すと<span class="A">スコアの線</span>が上下する。0を横切る点＝<span class="D">推定値</span>は<b>正規分布</b>に積もる。',
'<span class="D">ずれ</span>は<span class="B">高さ</span>÷<span class="A">傾き</span>。人数10倍で高さは√10倍、傾きは10倍。だから<span class="D">ずれ</span>は1/√10に縮む。',
'<span class="D">λ</span>が分かれば、記録にない0回の人も<b>誤差つきで</b>逆算できる（ポアソン分布が正しければ）。',
'方程式が解けなくても、<span class="D">推定値</span>の誤差は<b>スコアの高さと傾き</b>から先に分かる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,E1=Math.exp(-1),mu=S.mu=function(l){return l/(1-Math.exp(-l))};
S.I=1/(1-E1)-E1/((1-E1)*(1-E1));S.se=1/Math.sqrt(1000*S.I);var I=S.I;
function sub(p,a,b,c){var e=tx(p,a,b,c[0],c[2],c[3]);el('tspan',{'baseline-shift':'super','font-size':'70%'},e,c[1]);return e}
// 場面1・4：購買回数の棒（0回だけ空席）
var q=S.q=el('g',{},svg),bx=function(k){return 44+54*k},bh=function(n){return n/582*128};S.bh=bh;
el('line',{x1:20,x2:346,y1:196,y2:196,'class':'li','stroke-width':1.2},q);
S.bars=[1,2,3,4,5].map(function(k){var n=1000*E1/(1-E1)/[1,1,2,6,24,120][k],b=el('rect',{x:bx(k)-19,width:38,style:'fill:var(--sub)','fill-opacity':.45},q);tx(q,bx(k),214,k+'回','s');return{b:b,h:bh(n)}});
S.hole=el('rect',{x:bx(0)-19,y:46,width:38,height:150,fill:'none','class':'li','stroke-width':1.6,'stroke-dasharray':'5 4'},q);S.hq=tx(q,bx(0),130,'？','h');tx(q,bx(0),214,'0回','b');
S.q1=el('g',{},q);tx(S.q1,346,40,'購入者1000人の回数','b','end');tx(S.q1,346,62,'買わなかった人は記録にない','s','end');
S.q2=el('g',{},q);var e=tx(S.q2,180,246,'λ ÷ (1 − e','D h');el('tspan',{'baseline-shift':'super','font-size':'70%'},e,'−λ');el('tspan',{},e,') ＝ 1.582');
tx(S.q2,180,275,'解けない λ の標準誤差は、書ける？　書けない？','b');
S.f=el('rect',{x:bx(0)-19,width:38,'class':'fd','fill-opacity':.55},q);
S.w=el('g',{},q);var a=1000*(1/.660-1),b=1000*(1/.604-1);el('path',{d:'M36,'+(196-bh(b))+'h16M36,'+(196-bh(a))+'h16M44,'+(196-bh(b))+'V'+(196-bh(a)),'class':'ld','stroke-width':3,fill:'none'},S.w);
S.r=el('g',{},q);tx(S.r,346,44,'0回の人 約582人','D h','end');tx(S.r,180,250,'訪問者のうち購入者 63.2%','b');tx(S.r,180,275,'95%信頼区間 60.4〜66.0%','D b');
// 場面2：スコアの線と、0を横切る点の山
var g=S.g=el('g',{},svg),X=S.X=function(l){return 180+1080*(l-1)},Y=S.Y=function(v){return 92-.62*v};
el('line',{x1:20,x2:340,y1:92,y2:92,'class':'li','stroke-width':1.4},g);tx(g,14,97,'0','s','end');
el('line',{x1:180,x2:180,y1:22,y2:276,'class':'li','stroke-width':1.2,'stroke-dasharray':'3 4'},g);tx(g,180,292,'真の値 λ＝1','s');el('line',{x1:20,x2:340,y1:276,y2:276,'class':'li','stroke-width':1.2},g);
S.line=el('path',{'class':'la',fill:'none','stroke-width':3.5},g);tx(g,24,20,'スコア','A b','start');
var r=H.rng(S.seed=385),N=140,pile={},P=6.4;S.d=[];
for(i=0;i<N;i++){var sum=0;for(j=0;j<1000;j++){var u=r()*(1-E1),k=0,p=E1;while(u>0){k++;u-=p;p/=k+1}sum+=Math.max(1,k)}
 var xb=sum/1000,l=1;for(j=0;j<30;j++)l-=(mu(l)-xb)/((mu(l+1e-5)-mu(l-1e-5))/2e-5);
 var bn=Math.round((X(l)-180)/8),m=pile[bn]=(pile[bn]||0)+1;S.d.push({x:xb,l:l,e:[180+8*bn,276-P*(m-.5)],c:el('circle',{r:3,'class':'fd'},g)})}
S.hill=function(sc){return H.curve(function(x){var z=(x-180)/1080/S.se;return 276-sc*Math.exp(-z*z/2)},36,324,80)};
S.pk=N*8/(1080*S.se*Math.sqrt(2*Math.PI))*P;S.nc=el('path',{d:S.hill(S.pk),fill:'none','class':'ld','stroke-width':2.5},g);
S.z=el('circle',{r:7,cy:92,'class':'fd'},g);S.zt=tx(g,346,118,'推定値','D b','end');S.ct=tx(g,346,20,'','b','end');S.sd=el('g',{},g);tx(S.sd,346,196,'推定値の','s','end');tx(S.sd,346,212,'標準偏差','s','end');tx(S.sd,346,236,'0.039','D h','end');
// 場面3：高さ÷傾き
var v=S.v=el('g',{},svg);el('line',{x1:30,x2:346,y1:200,y2:200,'class':'li','stroke-width':1.4},v);tx(v,24,205,'0','s','end');
S.hl=el('line',{x1:90,x2:90,y1:200,'class':'lb','stroke-width':5},v);S.sl=el('line',{'class':'la','stroke-width':3.5},v);
S.er=el('line',{x1:90,y1:200,y2:200,'class':'ld','stroke-width':6},v);S.ep=el('circle',{cy:200,r:7,'class':'fd'},v);tx(v,90,222,'真の値','s');
S.vn=tx(v,346,34,'','h','end');S.vh=tx(v,346,64,'','B b','end');S.vs=tx(v,346,88,'','A b','end');S.ve=tx(v,180,262,'','D h');tx(v,180,286,'高さは典型的な大きさ。1人あたりの情報量 I ＝ 0.661','s');
// 場面5
var z=S.e=el('g',{},svg);el('line',{x1:20,x2:340,y1:118,y2:118,'class':'li','stroke-width':1.4},z);
el('path',{d:H.curve(function(x){return 118-.8*1000*(mu(1.042)-mu(1+(x-180)/1080))/(1+(x-180)/1080)},52,320,60),'class':'la',fill:'none','stroke-width':3.5},z);
S.eh=el('line',{x1:180,x2:180,y1:118,y2:118-.8*1000*(mu(1.042)-mu(1)),'class':'lb','stroke-width':5},z);
el('line',{x1:180,x2:X(1.042),y1:118,y2:118,'class':'ld','stroke-width':6},z);el('circle',{cx:X(1.042),cy:118,r:7,'class':'fd'},z);
tx(z,170,136,'高さ','B b','end');tx(z,92,42,'傾き','A b','start');tx(z,X(1.042)+12,108,'推定値','D b','start');
el('path',{d:H.curve(function(x){var y=(x-180)/1080/S.se;return 232-66*Math.exp(-y*y/2)},36,324,80)+'z','class':'fd ld','fill-opacity':.2,'stroke-width':2.5},z);
tx(z,180,206,'±0.039','D b');S.a5=[H.arrow(z,'d'),H.arrow(z,'d')];S.a5[0].set(180,217,222,217);S.a5[1].set(180,217,138,217);tx(z,180,260,'標準誤差 ＝ 1/√(nI)','D h');tx(z,180,285,'1 ÷ √(1000×0.661) ＝ 0.039','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,set=function(e,o){for(var k in o)e.setAttribute(k,o[k])};
var q4=io(t,22.1,22.7,28.6,29),q1=1-s(t,5,5.5);op(S.q,q1+q4);op(S.q1,q1);op(S.q2,q1*s(t,2.8,3.4));op(S.hole,t<20?1:1-s(t,23,23.6));op(S.hq,q1+(t>20?1-s(t,23,23.4):0));
S.bars.forEach(function(b,i){var h=t<20?b.h*s(t,.3+.25*i,1+.25*i):b.h;set(b.b,{y:196-h,height:h})});
var zf=s(t,23.2,25);set(S.f,{y:196-S.bh(582)*zf,height:S.bh(582)*zf});op(S.w,s(t,25.2,25.8));op(S.r,s(t,25.2,25.8));
// 0を横切る点を積む
op(S.g,io(t,5.4,6,14.6,15));var N=S.d.length,sl=[6.2,7.4,8.6],n,xb,i;
if(t<9.6){n=t<7.25?1:t<8.45?2:3;xb=S.d[0].x*(1-s(t,7,7.5))+S.d[1].x*(s(t,7,7.5)-s(t,8.2,8.7))+S.d[2].x*s(t,8.2,8.7)}
else{var k=Math.min(1,(t-9.6)/3.4);n=3+Math.floor((N-3)*k);xb=S.d[Math.min(N-1,3+Math.floor((n-3)/9)*9)].x}
S.line.setAttribute('d',H.curve(function(x){var l=1+(x-180)/1080;return S.Y(1000*(xb-S.mu(l))/l)},60,300,40));
// 横切る点（線形補間でなく方程式の解）
var l=1,j;for(j=0;j<8;j++)l-=(S.mu(l)-xb)/((S.mu(l+1e-5)-S.mu(l-1e-5))/2e-5);S.z.setAttribute('cx',S.X(l));
S.d.forEach(function(o,i){var a=i<3?6.9+1.2*i-(i==2?.1:0):9.6+(i-3)*3.4/(N-3),v=Math.max(0,Math.min(1,(t-a)/.5));v*=v;set(o.c,{cx:(S.X(o.l)+(o.e[0]-S.X(o.l))*v).toFixed(1),cy:(92+(o.e[1]-92)*v).toFixed(1)});op(o.c,t<a?0:1)});
S.ct.textContent='1000人のデータ '+Math.max(1,n)+'組目';op(S.nc,s(t,13.1,13.7));op(S.sd,s(t,13.1,13.7));
// 高さ÷傾き
op(S.v,io(t,15,15.6,21.6,22));var m=Math.exp(Math.log(100)+Math.log(10)*s(t,17,20)),h=Math.sqrt(m*S.I),b=m*S.I,e=h/b,x=90+1600*e,dy=4.2*b/1600,w=Math.min(30,34/dy);
set(S.hl,{y2:200-4.2*h});set(S.sl,{x1:90-w,y1:200-4.2*h-w*dy,x2:x+w,y2:200+w*dy});S.er.setAttribute('x2',x);S.ep.setAttribute('cx',x);
S.vn.textContent=Math.round(m)+'人';S.vh.textContent='高さ √(nI) ＝ '+h.toFixed(1);S.vs.textContent='傾き nI ＝ '+Math.round(b);S.ve.textContent='ずれ '+h.toFixed(1)+' ÷ '+Math.round(b)+' ＝ '+e.toFixed(3);
op(S.e,s(t,29,29.7))}});
/* aria: 約33秒のアニメーション。1000人のデータを100マスで表す。最尤推定の人数を減らしていくと、388人のところで推定値のばらつきがモーメント法の1000人分とぴったり重なる。小さい購入額の違いを2乗がつぶし、対数は広げるためで、分布の偏りが強いほど損が大きい。 */
Teaser.start({day:105,bounds:[0,5,14,21.5,29,33.5],gate:4.6,
captions:[
'分布の形αを、平均と分散だけの<span class="A">モーメント法</span>で推定。1000人のうち何人分が<span class="D">無駄</span>になる？',
'<span class="B">最尤推定</span>の人数を減らしていく。388人まで減らして、やっと<span class="A">モーメント法</span>の1000人と同じ精度。',
'αが小さいと、形の手がかりは<span class="D">0に近い額</span>にある。<span class="A">2乗</span>はそれをつぶし、<span class="B">対数</span>は広げる。',
'損の大きさは分布の形で変わる。<b>αが小さく、0の近くに集まるほど</b>、<span class="A">モーメント法</span>は損をする。',
'<span class="A">モーメント法の1000人</span>は、<span class="B">最尤推定の388人</span>分。式の選び方で<span class="D">6割</span>が消える。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// ψ′（トリガンマ）、効率、log Γ
S.tri=function(a){var r=0;while(a<8){r+=1/(a*a);a++}var b=1/(a*a);return r+1/a+b/2+b/a*(1/6-b*(1/30-b/42))};
S.eff=function(a){return 1/(2*(a+1)*(a*S.tri(a)-1))};
S.lg=function(a){var r=0;while(a<8){r-=Math.log(a);a++}return r+(a-.5)*Math.log(a)-a+.5*Math.log(2*Math.PI)+1/(12*a)-1/(360*a*a*a)};
// 1000人＝100マス
var gr=S.gr=el('g',{},svg);S.sq=[];S.bg=[];for(i=0;i<100;i++){var o={x:15*Math.floor(i/5),y:15*(i%5),width:12,height:12,rx:2.5};var b={};for(var k in o)b[k]=o[k];b['class']='fd';b['fill-opacity']=.28;S.bg.push(el('rect',b,gr));S.sq.push(el('rect',o,gr))}
// 場面1
var q=S.q=el('g',{},svg);tx(q,180,34,'顧客1000人の年間購入額','b');tx(q,346,158,'1マス ＝ 10人','s','end');
S.q2=el('g',{},q);tx(S.q2,180,200,'手軽なモーメント法で無駄になるのは','b');[[62,'ほぼ0？'],[180,'100人分？'],[298,'もっと？']].forEach(function(r){tx(S.q2,r[0],244,r[1],'h')});
// 場面2：推定値のばらつき
var g=S.g=el('g',{},svg);S.sM=Math.sqrt(4/1000);S.vL=1/(S.tri(1)-1);
S.h=function(sd,c){return H.curve(function(x){var z=(x-180)/620/sd;return 262-4.5/sd*Math.exp(-z*z/2)},20,340,90)+(c?'z':'')};
el('line',{x1:20,x2:340,y1:262,y2:262,'class':'li','stroke-width':1.2},g);el('line',{x1:180,x2:180,y1:262,y2:268,'class':'li','stroke-width':1.5},g);tx(g,180,284,'推定値（真の値 α＝1）','s');
el('path',{d:S.h(S.sM,1),'class':'fa','fill-opacity':.2},g);el('path',{d:S.h(S.sM),'class':'la',fill:'none','stroke-width':6,'stroke-opacity':.5},g);
S.ml=el('path',{'class':'lb',fill:'none','stroke-width':3},g);
tx(g,10,206,'モーメント法','A b','start');tx(g,10,224,'1000人','A b','start');tx(g,350,126,'最尤推定','B b','end');S.n=tx(g,350,150,'','B h','end');S.wa=el('g',{},g);tx(S.wa,10,126,'なくても同じ','D b','start');tx(S.wa,10,150,'612人分','D h','start');
// 場面3：x² と log x
var v=S.v=el('g',{},svg),Q=[];for(i=0;i<14;i++)Q.push(-Math.log(1-(i+.5)/14));var mx=Q[13],l0=Math.log(Q[0]),l1=Math.log(mx);
var P=function(u){return 30+300*u};[[74,'2乗 x²','A','モーメント法が見る'],[160,'','b',''],[246,'対数 log x','B','最尤推定が見る']].forEach(function(r){el('line',{x1:20,x2:340,y1:r[0],y2:r[0],'class':'li','stroke-width':1.2},v)});
tx(v,20,32,'モーメント法は 2乗 x² で見る','A b','start');tx(v,20,290,'最尤推定は 対数 log x で見る','B b','start');tx(v,322,150,'購入額 x','b','end');
S.pt=Q.map(function(x){var c=x<.55?'d':'i',o={x:P(x/mx),u:P(x*x/mx/mx),l:P((Math.log(x)-l0)/(l1-l0)),sm:x<.55};
 o.a=el('line',{x1:o.x,y1:160,'class':'l'+c,'stroke-width':1.3,'stroke-opacity':.38},v);o.b=el('line',{x1:o.x,y1:160,'class':'l'+c,'stroke-width':1.3,'stroke-opacity':.38},v);
 o.d=[0,1,2].map(function(){return el('circle',{r:5.5,cy:160,cx:o.x,'class':o.sm?'fd':'',style:o.sm?'':'fill:var(--sub)','fill-opacity':.75},v)});return o});
S.t1=tx(v,62,60,'小さい額が重なる','D b','start');S.t2=tx(v,62,268,'小さい額が広がる','D b','start');
// 場面4：形αを動かす
var a=S.a=el('g',{},svg);el('path',{d:'M30,128V262H340',fill:'none','class':'li','stroke-width':1.2},a);
el('rect',{x:30,y:130,width:312,height:134},el('clipPath',{id:'tz105c'},a));
S.den=el('path',{'clip-path':'url(#tz105c)',style:'fill:var(--sub)','fill-opacity':.18},a);S.dl=el('path',{'clip-path':'url(#tz105c)','class':'li',fill:'none','stroke-width':2.5},a);
tx(a,330,281,'購入額（平均をそろえた）','s','end');tx(a,30,281,'0','s');S.al=tx(a,340,136,'','h','end');S.ef=tx(a,340,166,'','B h','end');tx(a,340,187,'モーメント法で残る分','s','end');
// 場面5
var e=S.e=el('g',{},svg);tx(e,30,34,'最尤推定なら388人','B b','start');tx(e,330,34,'消えた612人分','D b','end');
tx(e,180,186,'1000人 ≒ 388人','h');tx(e,143,210,'モーメント法','A b');tx(e,227,210,'最尤推定','B b');tx(e,180,246,'漸近相対効率 39%（α＝1）','b');tx(e,180,276,'平均を比べるだけなら、どちらも X̄ で損はない','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.q,1-s(t,5,5.5));op(S.q2,s(t,2.4,3));
// 残る人数
var n=1000,al=1,c;if(t<14)n=1000-(1000-1000*S.eff(1))*s(t,7.6,11.6);
else if(t<29){al=Math.exp(Math.log(.5)+Math.log(2)*s(t,23.3,24.5)+Math.log(5)*s(t,25.6,27.4));n=1000*S.eff(al)}else n=1000*S.eff(1);
var big=1-s(t,5.2,6)+s(t,29,29.7),k=1+.02*big;S.gr.setAttribute('transform','translate('+(31.5-3*big)+','+(20+30*big)+') scale('+k+')');
op(S.gr,1-io(t,13.8,14.2,21.7,22.2));c=t<5.2?'':'fb';
S.sq.forEach(function(e,i){var u=Math.max(0,Math.min(1,n/10-i));e.setAttribute('class',c);e.setAttribute('style',c?'':'fill:var(--sub)');e.setAttribute('width',(12*u).toFixed(2))});
// ばらつき
op(S.g,io(t,5.6,6.2,13.6,14));S.ml.setAttribute('d',S.h(Math.sqrt(S.vL/n)));S.n.textContent=Math.round(n)+'人';op(S.wa,s(t,11.7,12.2));
// 2乗と対数
op(S.v,io(t,14,14.6,21.1,21.5));var a=s(t,15.4,17),b=s(t,17.8,19.4);
S.pt.forEach(function(o){var x=o.x+(o.u-o.x)*a,y=160-86*a;o.a.setAttribute('x2',x);o.a.setAttribute('y2',y);o.d[1].setAttribute('cx',x);o.d[1].setAttribute('cy',y);
 x=o.x+(o.l-o.x)*b;y=160+86*b;o.b.setAttribute('x2',x);o.b.setAttribute('y2',y);o.d[2].setAttribute('cx',x);o.d[2].setAttribute('cy',y)});
op(S.t1,s(t,16.8,17.3));op(S.t2,s(t,19.2,19.7));
// α
op(S.a,io(t,21.5,22.1,28.6,29));var g=al,L=g*Math.log(g)-S.lg(g),d='M30,262';for(var i=0;i<=90;i++){var x=.004+2.9*Math.pow(i/90,1.6),f=Math.exp(L+(g-1)*Math.log(x)-g*x);d+='L'+(30+106*x).toFixed(1)+','+(262-Math.min(900,104*f)).toFixed(1)}
S.den.setAttribute('d',d+'V262z');S.dl.setAttribute('d',d);S.al.textContent='α ＝ '+al.toFixed(1);S.ef.textContent=Math.round(n)+'人分';
op(S.e,s(t,29.4,30))}});
/* aria: 約33秒のアニメーション。標本平均が0に近ければ0と報告する推定量の誤差を、真の差を動かして描く。0では誤差がないが、そのすぐ横で標本平均の8.3倍になる。データを増やすと山は消えず、0に寄って高くなる。 */
Teaser.start({day:106,bounds:[0,5.6,13.6,20.8,29,33.5],gate:5.2,
captions:[
'平均の差が<span class="D">±0.1以内なら0と報告</span>、外なら<span class="A">標本平均</span>のまま。タダで良い推定が手に入った？',
'真の差を0から動かす。<span class="D">丸める推定</span>は0で圧勝、すぐ横で誤差が<span class="A">標本平均</span>の<b>8.3倍</b>。',
'真の差が0.088だと、<span class="A">標本平均</span>はほとんど0.1の手前。<b>100回中88回</b>、<span class="D">0に化ける</span>。',
'nを増やすと<span class="B">決まった場所</span>では1倍に戻る。でも<span class="D">大負けの場所</span>は、0へ逃げて<b>高くなる</b>。',
'<span class="D">0で勝った分の請求書</span>は、すぐ隣に届く。有意でなくても、推定値と区間をそのまま残す。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 正規分布の Φ と、(誤差÷標本平均の誤差)。h=√nθ、c=n^(1/4)
var ph=function(x){return Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)},Ph=function(x){var a=Math.abs(x)/Math.SQRT2,u=1/(1+.3275911*a),v=1-(((((1.061405429*u-1.453152027)*u)+1.421413741)*u-.284496736)*u+.254829592)*u*Math.exp(-a*a);return(1+(x<0?-v:v))/2};
S.R=function(th,n){var h=Math.abs(th)*Math.sqrt(n),c=Math.pow(n,.25),a=-c-h,b=c-h;return Math.sqrt(Math.max(0,1-(Ph(b)-b*ph(b)-Ph(a)+a*ph(a))+h*h*(Ph(b)-Ph(a))))};
// 場面1：標本平均の線から報告の線へ落とす
var q=S.q=el('g',{},svg),Q=S.Q=function(v){return 180+520*v};
S.band=el('rect',{x:Q(-.1),y:58,width:104,height:112,fill:'var(--mk)'},q);
tx(q,8,42,'標本平均の差','A b','start');tx(q,8,196,'報告する値','D b','start');tx(q,352,196,'±0.1はn=1万の幅。nとともに狭める','s','end');
[64,166].forEach(function(y){el('line',{x1:20,x2:340,y1:y,y2:y,'class':'li','stroke-width':1.4},q)});
tx(q,Q(0),44,'0','s');tx(q,Q(.1),44,'0.1','s');tx(q,Q(-.1),44,'−0.1','s');
S.qp=[.03,-.06,.17,-.21,.08,.26].map(function(v){return{v:v,g:el('line',{'class':'li','stroke-width':1.3,'stroke-dasharray':'3 4'},q),e:el('circle',{r:6.5},q)}});
S.q2=el('g',{},q);tx(S.q2,180,226,'真の差が0 → ほぼ確実に0と当てる','');tx(S.q2,180,250,'0でない → nを増やせば標本平均と同じ精度','');
S.q3=tx(q,180,283,'どこでも負けない？','h');
// 場面2・4・5：誤差の比の曲線
var g=S.g=el('g',{},svg);S.Y=function(r){return 254-22*r};
S.fill=el('path',{'class':'fd','fill-opacity':.2},g);
S.ax=el('line',{x1:20,x2:346,y1:254,y2:254,'class':'li','stroke-width':1.3},g);
S.one=el('line',{x1:20,x2:346,y1:S.Y(1),y2:S.Y(1),'class':'la','stroke-width':2.5},g);
S.c=el('path',{'class':'ld',fill:'none','stroke-width':3.2,'stroke-linejoin':'round'},g);
S.t2=[0,.05,.1,.15,.2].map(function(v){return tx(g,30+1540*v,272,''+v,'s')});
S.t4=[-.4,-.2,0,.2,.4].map(function(v){return tx(g,180+360*v,272,(''+v).replace('-','−'),'s')});
S.xl=tx(g,346,291,'真の差 θ','s','end');
S.ol=tx(g,326,S.Y(1)+17,'標本平均＝1倍','A b','end');
S.pd=el('line',{'class':'ld','stroke-width':1.6,'stroke-dasharray':'4 4'},g);S.pt=el('circle',{r:7,'class':'fd'},g);
S.g2=el('g',{},g);tx(S.g2,346,34,'誤差の大きさ','b','end');S.n2=tx(S.g2,346,62,'','D h','end');S.x2=tx(S.g2,346,84,'','','end');
tx(S.g2,346,108,'n=1万・分散1のデータ','s','end');S.m2=tx(S.g2,346,130,'2乗誤差なら約69倍','s','end');
S.g4=el('g',{},g);S.n4=tx(S.g4,10,34,'','h','start');S.w4=tx(S.g4,10,56,'','s','start');S.p4=tx(S.g4,0,0,'','D h');S.f4=tx(S.g4,352,166,'','B b','end');
S.fd=el('line',{'class':'lb','stroke-width':1.8,'stroke-dasharray':'4 4'},S.g4);S.fp=el('circle',{r:7,'class':'fb'},S.g4);
S.e=el('g',{},g);tx(S.e,180,292,'0では勝ち','D b');S.ea=H.arrow(S.e,'d');tx(S.e,352,76,'すぐ隣で','D b','end');tx(S.e,352,102,'8.3倍の負け','D h','end');tx(S.e,8,76,'n=1万','s','start');S.eb=H.arrow(S.e,'d');
S.top=tx(S.e,180,34,'データを増やしても、山は消えない','b');
// 場面3：100回の標本平均（正規分布を100等分した代表）
var k=S.k=el('g',{},svg),X=S.X=function(v){return 40+2450*v},P=5.8,pile={},j=0;
el('line',{x1:14,x2:346,y1:206,y2:206,'class':'li','stroke-width':1.4},k);
tx(k,X(0),225,'0','s');
S.th=el('line',{x1:X(.1),x2:X(.1),y1:80,y2:206,'class':'li','stroke-width':1.8,'stroke-dasharray':'5 4'},k);S.tl=tx(k,X(.1),70,'境目 0.1','b');
S.tr=el('line',{x1:X(.088),x2:X(.088),y1:206,y2:246,'class':'li','stroke-width':1.8},k);
S.d=[];for(i=0;i<100;i++){var p=(i+.5)/100,a=-5,b=5,m;for(var z=0;z<40;z++){m=(a+b)/2;Ph(m)<p?a=m:b=m}
 var v=.088+.01*m,B=Math.floor(v/.0025),n=pile[B]=(pile[B]||0)+1,o={x:X((B+.5)*.0025),y:206-P*(n-.5),el:el('circle',{r:2.7},k)};
 if(v<.1){o.z=[X(0)+P*(j%5-2),206-P*(Math.floor(j/5)+.5)];o.j=j++}S.d.push(o)}
S.zero=j;S.kn=tx(k,14,40,'','D h','start');S.ka=tx(k,346,40,'標本平均 100回ぶん','A b','end');
S.ar=H.arrow(k,'d');S.al=el('g',{},k);tx(S.al,(X(0)+X(.088))/2-6,270,'0.088 のはずれ','D b');tx(S.al,(X(0)+X(.088))/2-6,290,'標準誤差 0.01 の約9倍','s');S.trl=tx(k,X(.088)+4,264,'真の差','b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i;
function A(e,o){for(var k in o)e.setAttribute(k,typeof o[k]=='number'?o[k].toFixed(1):o[k])}
op(S.q,1-s(t,5.6,6.1));op(S.band,s(t,.3,.8));op(S.q2,s(t,3.2,3.7));op(S.q3,s(t,4.1,4.6));
S.qp.forEach(function(p,i){var f=s(t,1+i*.25,1.9+i*.25),x0=S.Q(p.v),x=Math.abs(p.v)<=.1?x0+(180-x0)*f:x0,y=64+102*f;A(p.e,{cx:x,cy:y,'class':f>.5?'fd':'fa'});A(p.g,{x1:x0,y1:64,x2:x,y2:y})});
// 曲線
var a2=io(t,5.9,6.4,13.4,13.8),a4=s(t,20.8,21.3),a5=s(t,28.9,29.4),four=t>17;op(S.g,a2+a4);
var n=four?Math.pow(10,2+2*s(t,22.4,26.8)):1e4,th=four?0:.088*s(t,7.6,10)+.112*s(t,11.3,12.7);
var R=S.R,Y=S.Y,x0=four?12:30,x1=four?348:30+1540*th,X=function(x){return four?(x-180)/360:(x-30)/1540};
var V={},Rv=function(x){return x in V?V[x]:V[x]=R(X(x),n)},N=four?220:120,d=H.curve(function(x){return Y(Rv(x))},x0,Math.max(x1,x0+.1),N);A(S.c,{d:d});
A(S.fill,{d:four?H.curve(function(x){return Y(Math.max(1,Rv(x)))},x0,x1,N)+'L'+x1+','+Y(1)+'L'+x0+','+Y(1)+'z':'M0,0'});
S.t2.forEach(function(e){op(e,four?0:1)});S.t4.forEach(function(e){op(e,four?1-a5:0)});
op(S.g2,four?0:1);op(S.pt,four?0:1);op(S.pd,four?0:1);op(S.ol,four?0:1);
var r=R(th,1e4),px=30+1540*th;A(S.pt,{cx:px,cy:Y(r)});A(S.pd,{x1:px,x2:px,y1:Y(r),y2:254});
var big=s(t,10,10.4)*(1-s(t,11.2,11.6));S.n2.textContent=(r<.05?'0':r.toFixed(1))+'倍';S.x2.textContent='真の差 θ = '+th.toFixed(3);op(S.m2,big);
// n を増やす
op(S.g4,four?1-a5:0);var c=Math.pow(n,-.25),m=0,pk=0;if(four){for(i=0;i<=120;i++){var q=c*(.5+.5*i/120),v=R(q,n);if(v>m){m=v;pk=q}}
S.n4.textContent='n = '+(n<9990?Math.round(n/(n<1000?10:100))*(n<1000?10:100)+'':'1万');S.w4.textContent='丸める幅 ±'+c.toFixed(2);
A(S.p4,{x:180-360*pk,y:Y(m)-10});S.p4.textContent=m.toFixed(1)+'倍';
var f=R(.3,n),fx=180+108;A(S.fp,{cx:fx,cy:Y(f)});A(S.fd,{x1:fx,x2:fx,y1:172,y2:254});S.f4.textContent='θ=0.3 で '+f.toFixed(1)+'倍'}
op(S.e,a5);S.ea.set(180,277,180,257);S.eb.set(286,72,180+360*.088+9,72);
// 100回
op(S.k,io(t,13.8,14.3,20.4,20.8));var cnt=0;
S.d.forEach(function(o,i){op(o.el,s(t,14+i*.006,14.4+i*.006));var f=0;if(o.z){f=s(t,15.6+o.j*.02,16.5+o.j*.02);if(f>.5)cnt++}
A(o.el,{cx:o.z?o.x+(o.z[0]-o.x)*f:o.x,cy:o.z?o.y+(o.z[1]-o.y)*f-30*Math.sin(Math.PI*f):o.y,'class':f>.5?'fd':'fa'})});
S.kn.textContent='0と報告 '+cnt+'回';op(S.kn,s(t,15.4,15.8));
var w=s(t,18.3,19);S.ar.set(S.X(.088),246,S.X(.088)+(S.X(0)-S.X(.088))*w,246);op(S.ar.g,w>0?1:0);op(S.al,s(t,18.8,19.3))}});
/* aria: 約34秒のアニメーション。対数尤度の山の幅が標準誤差になる。訪問者を1万人から10万人に増やしても山はほとんど変わらず、成約を10倍にすると山がとがって標準誤差が0.095から0.030に下がる。 */
Teaser.start({day:107,bounds:[0,5.4,15.4,22.4,29.8,34],gate:5,
captions:[
'<span class="B">成約の件数</span>は同じで、訪問者だけ10倍に。新旧LPの比較の<span class="D">標準誤差</span>はどうなる？',
'<span class="D">標準誤差</span>は<span class="A">対数尤度の山</span>の幅。訪問者だけ増やしてもほぼ変わらず、<span class="B">成約</span>が増えると<b>とがる</b>。',
'<span class="D">標準誤差の2乗</span>は、4つの件数の逆数の和。ほぼ全部が<span class="B">成約</span>の分で、未成約は端数。',
'天気で人数が変わる日も、<span class="A">今日の山</span>で測れば95%当たる。「平均の山」だと、雨の日は62%。',
'<span class="D">標準誤差</span>は<span class="A">頂上</span>のとがり方で決まる。CVRが低いとき、とがらせるのは訪問者ではなく<span class="B">成約</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx;
S.se=function(a,b,n){return Math.sqrt(1/a+1/(n-a)+1/b+1/(n-b))};
// 係数 β₁ のプロファイル対数尤度。β₀ は各 β₁ で最大にした値（2次方程式の解）を使う
S.lp=function(a,b,n){var s=(a+b)/n;function l(be){var k=Math.exp(be),A=k*(2-s),B=(1+k)*(1-s),u=(-B+Math.sqrt(B*B+4*A*s))/(2*A);return a*Math.log(u)-n*Math.log(1+u)+b*Math.log(k*u)-n*Math.log(1+k*u)}
 var m=Math.log(b/(n-b)/(a/(n-a))),t=l(m);return{m:m,f:function(be){return l(be)-t}}};
// 頂上 (cx,top)、横1あたり kx、下に1で ky の山。深さ D で切る
S.hill=function(a,b,n,cx,top,kx,ky,D,W){var L=S.lp(a,b,n),d='',go=false,x0=0,x1=0,i,x,y;for(i=-90;i<=90;i++){x=W*i/90;y=-L.f(L.m+x/kx)*ky;if(y>D)continue;if(!go)x0=x;d+=(go?'L':'M')+(cx+x).toFixed(1)+','+(top+y).toFixed(1);go=true;x1=x}
 return{d:d,z:d+'L'+(cx+x1).toFixed(1)+','+(top+D)+'L'+(cx+x0).toFixed(1)+','+(top+D)+'z'}};
S.mk=function(p){return{z:el('path',{'class':'fa','fill-opacity':.17},p),d:el('path',{'class':'la',fill:'none','stroke-width':3,'stroke-linejoin':'round'},p),
 v:el('line',{'class':'li','stroke-width':1.3,'stroke-dasharray':'4 4'},p),w:el('line',{'class':'ld','stroke-width':6},p)}};
// 頂上から1/2下がった高さに、標準誤差の幅を置く
S.pose=function(m,cx,top,half,w,base){var a={x1:cx,x2:cx,y1:top,y2:base},b={x1:cx,x2:cx+w,y1:top+half,y2:top+half},k;for(k in a){m.v.setAttribute(k,a[k]);m.w.setAttribute(k,b[k])}};
// 平均500人の幅で区間を作ったときに当たる確率（正規分布を数値積分）
S.cov=function(N){var z=1.96*Math.sqrt(N/500),v=0,i;for(i=0;i<200;i++)v+=Math.exp(-Math.pow((i+.5)*z/200,2)/2);return v*z/200*2/Math.sqrt(2*Math.PI)};
// 場面1：面積が人数に比例する正方形
var q=S.q=el('g',{},svg),k=128/Math.sqrt(2e5);S.k=k;
S.s1=el('rect',{'class':'li','stroke-width':1.3,style:'fill:var(--line)','fill-opacity':.6},q);S.s2=el('rect',{'class':'li','stroke-width':1.3,style:'fill:var(--line)','fill-opacity':.6},q);
var c=k*Math.sqrt(450);[80,250].forEach(function(x){el('rect',{x:x-c/2,y:182-c-3,width:c,height:c,'class':'fb'},q)});
tx(q,80,34,'1万人ずつ','b');tx(q,250,34,'10万人ずつ','b');
tx(q,80,208,'成約 200・250件','B b');tx(q,250,208,'成約 200・250件','B b');
tx(q,80,228,'面積＝人数','s');tx(q,80,262,'標準誤差','D');tx(q,80,287,'0.096','D h');
S.q2=el('g',{},q);tx(S.q2,250,262,'√10で割って','D');tx(S.q2,250,287,'0.030？','D h');
// 場面2：山
var g=S.g=el('g',{},svg);S.m=S.mk(g);
S.gh=el('path',{'class':'li',fill:'none','stroke-width':1.6,'stroke-dasharray':'5 4'},g);
el('line',{x1:14,x2:346,y1:256,y2:256,'class':'li','stroke-width':1.3},g);
[0,.2,.4].forEach(function(v){tx(g,180+500*(v-.2283),273,''+v,'s')});tx(g,346,292,'新LPの係数 β₁','s','end');
el('line',{x1:20,x2:340,y1:116,y2:116,'class':'li','stroke-width':1.2,'stroke-dasharray':'2 5'},g);tx(g,8,110,'頂上から1/2下','s','start');
tx(g,8,30,'訪問者（各LP）','s','start');S.gv=tx(g,8,54,'','h','start');tx(g,352,30,'成約（旧・新）','s','end');S.gc=tx(g,352,54,'','B h','end');
S.gl=tx(g,352,150,'標準誤差','D b','end');S.gs=tx(g,352,176,'','D h','end');
// 場面3：逆数の棒
var b=S.b=el('g',{},svg);S.r=[['旧LP 成約','B b',200,'fb'],['新LP 成約','B b',250,'fb'],['旧LP 未成約','',9800,''],['新LP 未成約','',9750,'']].map(function(r,i){var y=30+34*i,w=el('g',{},b);
 tx(w,8,y+5,r[0],r[1],'start');return{g:w,c:r[2],y:y,n:tx(w,158,y+5,'',r[1],'end'),a:el('rect',{x:172,y:y-9,height:18,'class':r[3],style:r[3]?'':'fill:var(--sub)','fill-opacity':.45},b),b:el('rect',{height:18,'class':r[3],style:r[3]?'':'fill:var(--sub)'},b)}});
S.br=el('path',{d:'M20,206V212H340V206',fill:'none','class':'li','stroke-width':1.4},b);S.bt=el('g',{},b);tx(S.bt,20,176,'横につなぐ ＝ 標準誤差の2乗','D b','start');tx(S.bt,340,229,'右端の端数＝未成約の分','s','end');
S.bv=tx(b,14,256,'','b','start');S.bn=tx(b,14,280,'','s','start');S.bs=tx(b,346,256,'長さの√ ＝ 標準誤差','D b','end');S.bh=tx(b,346,283,'','D h','end');
// 場面4：来た人数で変わる山
var r=S.w=el('g',{},svg);S.wr=tx(r,8,36,'雨の日 100人','h','start');S.wf=tx(r,8,36,'晴れの日 900人','h','start');
tx(r,352,30,'来る人数は100人か900人','s','end');tx(r,352,48,'（半々、平均500人）','s','end');
S.wz=el('path',{'class':'fa','fill-opacity':.17},r);S.wd=el('path',{'class':'la',fill:'none','stroke-width':3},r);
S.wq=function(N){return H.curve(function(x){return 74+22*N*Math.pow((x-124)/520,2)/2},124-Math.min(112,520*Math.sqrt(2*5/N)),124+Math.min(112,520*Math.sqrt(2*5/N)),60)};
el('path',{d:S.wq(500),fill:'none','class':'li','stroke-width':2.2,'stroke-dasharray':'6 4'},r);
el('line',{x1:8,x2:240,y1:184,y2:184,'class':'li','stroke-width':1.2},r);
tx(r,352,96,'今日の山','A b','end');tx(r,352,120,'平均の山','','end');el('line',{x1:252,x2:280,y1:115,y2:115,'class':'li','stroke-width':2.2,'stroke-dasharray':'6 4'},r);el('line',{x1:252,x2:280,y1:91,y2:91,'class':'la','stroke-width':3},r);
S.wi=el('line',{y1:214,y2:214,'class':'la','stroke-width':6,'stroke-linecap':'round'},r);el('line',{x1:124-520*1.96/Math.sqrt(500),x2:124+520*1.96/Math.sqrt(500),y1:252,y2:252,'class':'li','stroke-width':6,'stroke-linecap':'round'},r);
tx(r,352,198,'95%区間が当たる率','s','end');tx(r,352,224,'95%','A h','end');S.wp=tx(r,352,259,'','h','end');tx(r,124,284,'平均θの95%区間（分散1）','s');
// まとめ
var e=S.e=el('g',{},svg);[[92,200,250,'訪問者だけ10倍','0.095'],[270,2000,2500,'成約も10倍','0.030']].forEach(function(v){var m=S.mk(e),h=S.hill(v[1],v[2],1e5,v[0],70,300,26,112,80);
 m.d.setAttribute('d',h.d);m.z.setAttribute('d',h.z);S.pose(m,v[0],70,13,S.se(v[1],v[2],1e5)*300,182);
 el('line',{x1:v[0]-80,x2:v[0]+80,y1:182,y2:182,'class':'li','stroke-width':1.2},e);tx(e,v[0],36,v[3],'b');tx(e,v[0],206,'成約 '+(v[1]>999?'2000・2500':'200・250')+'件','B b');tx(e,v[0],238,v[4],'D h')});
tx(e,180,282,'標準誤差 ＝ 1 ÷ √（頂上の曲率）','D b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
function A(e,o){for(var k in o)e.setAttribute(k,typeof o[k]=='number'?o[k].toFixed(2):o[k])}
function sq(e,x,n){var a=S.k*Math.sqrt(n);A(e,{x:x-a/2,y:182-a,width:a,height:a})}
function man(n){return n>99400?'10万人':(Math.round(n/1000)/10)+'万人'}
op(S.q,1-s(t,5.4,5.9));sq(S.s1,80,2e4);sq(S.s2,250,2e4*Math.pow(10,s(t,1.2,2.8)));op(S.q2,s(t,3.3,3.9));
// 山
op(S.g,io(t,5.8,6.3,15,15.4));var n=1e4*Math.pow(10,s(t,7.8,10)),m=Math.pow(10,s(t,11.2,13.4)),a=200*m,b=250*m,h=S.hill(a,b,n,180,80,500,72,176,165),e=S.se(a,b,n);
A(S.m.d,{d:h.d});A(S.m.z,{d:h.z});S.pose(S.m,180,80,36,e*500,256);A(S.gh,{d:S.hill(200,250,1e4,180,80,500,72,176,165).d});op(S.gh,s(t,11.4,12));
S.gv.textContent=man(n);S.gc.textContent=Math.round(a)+'・'+Math.round(b)+'件';S.gs.textContent=e.toFixed(3);
// 逆数の棒
op(S.b,io(t,15.5,16,22,22.4));var N=1e4*Math.pow(10,s(t,19,20.6)),x=20,j=s(t,17.2,18.2),K=320/.00920460,sum=0;
S.r.forEach(function(r,i){var c=i<2?r.c:N-(i==2?200:250),w=K/c*s(t,16+i*.2,16.6+i*.2);r.n.textContent=i<2?c+'人':(N>99400?c.toFixed(0):Math.round(c/50)*50)+'人';A(r.a,{width:w});op(r.b,j>0?1:0);A(r.b,{x:172+(x-172)*Math.max(0,2*j-1),y:r.y-9+(194-r.y)*Math.min(1,2*j),width:w});x+=w;sum+=1/c});
op(S.br,j);op(S.bt,s(t,18,18.4));op(S.bs,j);op(S.bh,j);op(S.bv,j);op(S.bn,j);S.bv.textContent='訪問者 '+man(N);S.bn.textContent='成約はそのまま';S.bh.textContent=Math.sqrt(sum).toFixed(3);
// 天気
op(S.w,io(t,22.5,23,29.4,29.8));var f=s(t,25.6,27),M=100*Math.pow(9,f),d=S.wq(M),W=Math.min(112,520*Math.sqrt(10/M));A(S.wd,{d:d});A(S.wz,{d:d+'L'+(124+W)+',184L'+(124-W)+',184z'});
op(S.wr,1-s(f,.2,.5));op(S.wf,s(f,.5,.8));var i=520*1.96/Math.sqrt(M);A(S.wi,{x1:124-i,x2:124+i});S.wp.textContent=(100*S.cov(M)).toFixed(0)+'%';
op(S.e,s(t,29.9,30.5))}});
/* aria: 約34秒のアニメーション。平均の最尤推定を30から始めると、手元の曲率を使う放物線は上に開いて谷底の90へ飛び、期待値の曲率を使う放物線はどこから始めても下に開いて頂点がいつも10になる。 */
Teaser.start({day:108,bounds:[0,5.6,14.4,22.8,29.8,34.4],gate:5.2,
captions:[
'最尤推定の答えは10。30から始めると<span class="B">ニュートン法</span>は逃げ、<span class="D">曲率を平均に替える</span>と1回で着く。なぜ？',
'<span class="B">ニュートン法</span>は、今いる場所の曲がりで放物線を当てる。30では上に開き、<b>谷底の90</b>へ飛ぶ。',
'<span class="D">曲率の平均</span>で当てた放物線は、どこから始めても<b>下に開く</b>。しかも頂点はいつも10。',
'件数が多ければ、反復は要らない。粗い推定から<span class="D">1回更新</span>するだけで、ほぼ<span class="A">最尤推定</span>に並ぶ。',
'<span class="B">手元の曲率</span>は、遠くで逆を向く。<span class="D">平均した曲率</span>はいつも頂上の形で、必ず上り坂へ。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 場面1：数直線の上を跳ぶ。x=22+0.8μ
var q=S.q=el('g',{},svg),Q=S.Q=function(m){return 22+.8*m};S.nw=function(m){return m*(2*m-30)/(m-20)}; // X̄=10 のニュートン法
S.path=[30];for(i=0;i<3;i++)S.path.push(S.nw(S.path[i]));
el('line',{x1:14,x2:350,y1:176,y2:176,'class':'li','stroke-width':1.5},q);
tx(q,8,48,'ニュートン法（手元の曲率）','B b','start');
S.hp=[0,1,2].map(function(){return el('path',{fill:'none','class':'lb','stroke-width':3.2,'stroke-linecap':'round'},q)});S.hb=el('circle',{r:7,'class':'fb'},q);
S.hl=S.path.map(function(m,i){return tx(q,Math.min(338,Q(m)+(i?0:8)),196,''+Math.round(m),i?'B b':'b')});
el('line',{x1:Q(10),x2:Q(10),y1:164,y2:228,'class':'ld','stroke-width':2},q);tx(q,Q(10),246,'答え 10','D b','start');
S.sa=H.arrow(q,'d');S.st=tx(q,Q(30)+10,222,'曲率を平均に替えると1回','D b','start');S.qq=tx(q,180,284,'なぜ？','h');
// 対数尤度（1件あたり）：ℓ(μ)=−log μ−10/μ
var g=S.g=el('g',{},svg),L=S.L=function(m){return-Math.log(m)-10/m},X=S.X=function(m){return 22+2.6*m},Y=S.Y=function(v){return 66-118*(v-L(10))};
el('line',{x1:12,x2:350,y1:256,y2:256,'class':'li','stroke-width':1.4},g);
[10,30,60,90,120].forEach(function(m){tx(g,X(m),274,''+m,'s')});tx(g,350,292,'平均 μ（標本平均は10）','s','end');
el('path',{d:H.curve(function(x){return Y(L((x-22)/2.6))},X(3.9),X(125),160),fill:'none','class':'la','stroke-width':3},g);S.lt=tx(g,X(84),247,'対数尤度','A b','end');
S.top=el('line',{x1:X(10),x2:X(10),y1:66,y2:256,'class':'li','stroke-width':1.2,'stroke-dasharray':'3 5'},g);
// 出発点 m の接放物線。曲率 J を手元の値か期待値にする
S.sc=function(m){return(10-m)/(m*m)};S.J=function(m){return(20-m)/(m*m*m)};S.I=function(m){return 1/(m*m)};
S.par=function(m,J,a,b){var d='',go=0,i,u,y;for(i=0;i<=110;i++){u=a+(b-a)*i/110;y=Y(L(m)+S.sc(m)*(u-m)-J*(u-m)*(u-m)/2);if(y<22||y>254){go=0;continue}d+=(go?'L':'M')+X(u).toFixed(1)+','+y.toFixed(1);go=1}return d||'M0,0'};
S.pv=function(m,J,u){return Y(L(m)+S.sc(m)*(u-m)-J*(u-m)*(u-m)/2)};
S.pn=el('path',{fill:'none','class':'lb','stroke-width':3,'stroke-dasharray':'8 5'},g);S.ps=el('path',{fill:'none','class':'ld','stroke-width':3.4},g);
S.dr=el('line',{'class':'lb','stroke-width':1.6,'stroke-dasharray':'3 4'},g);S.ds=el('line',{'class':'ld','stroke-width':1.6},g);
S.bl=el('circle',{r:7,'class':'fa'},g);S.bn=el('circle',{r:7,'class':'fb'},g);S.bs=el('circle',{r:7.5,'class':'fd'},g);
S.t2=el('g',{},g);tx(S.t2,X(30)+4,Y(L(30))-14,'出発点 30','b','start');S.u2=tx(S.t2,352,40,'','B h','end');S.v2=tx(S.t2,X(90),182,'谷底 90','B b');S.w2=tx(S.t2,352,62,'次は 193、397…','B','end');
S.oa=H.arrow(S.t2,'b');
S.t3=el('g',{},g);S.n3=tx(S.t3,352,36,'','h','end');S.d3=tx(S.t3,352,62,'平均の曲率：頂点 10','D b','end');S.b3=tx(S.t3,352,84,'','B b','end');
S.t5=el('g',{},g);tx(S.t5,X(10)+18,44,'頂上 10 へ','D h','start');tx(S.t5,X(90),180,'谷底 90 へ','B h');tx(S.t5,X(30)+10,Y(L(30))-8,'出発点 30','b','start');
// 場面4：コーシー分布100件を40組。中央値から1回だけスコア法で更新する
var c=S.c=el('g',{},svg),r=H.rng(5);S.pt=[];
S.up=function(a,z){var s=0;a.forEach(function(x){var u=x-z;s+=u/(1+u*u)});return z+4*s/a.length};
for(i=0;i<40;i++){var a=[];for(j=0;j<100;j++)a.push(Math.tan(Math.PI*(r()-.5)));a.sort(function(x,y){return x-y});var m0=(a[49]+a[50])/2,m1=S.up(a,m0),z=m1;for(j=0;j<25;j++)z=S.up(a,z);
 S.pt.push({a:m0-z,b:m1-z,x:22+i*8.1,l:el('line',{'class':'li','stroke-width':1.2,'stroke-opacity':.6},c),e:el('circle',{r:4},c)})}
el('line',{x1:12,x2:350,y1:140,y2:140,'class':'la','stroke-width':2.4},c);
tx(c,8,34,'100件の推定を40回','b','start');tx(c,8,54,'裾の重いコーシー分布','s','start');tx(c,352,34,'横線＝最尤推定','A b','end');tx(c,352,54,'縦＝そこからのずれ','s','end');
tx(c,8,238,'n×平均二乗誤差','s','start');tx(c,8,256,'（4万回の計算）','s','start');
S.c0=tx(c,352,248,'粗い推定（中央値） 2.51','h','end');S.c1=tx(c,352,248,'1回更新 2.06','D h','end');tx(c,352,280,'最尤推定 2.05','A b','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y,L=S.L,i;
function A(e,o){for(var k in o)e.setAttribute(k,typeof o[k]=='number'?o[k].toFixed(1):o[k])}
// 数直線
op(S.q,1-s(t,5.6,6.1));var bx=S.Q(30),by=169;
S.hp.forEach(function(p,i){var k=s(t,.7+i*.8,1.4+i*.8),a=S.Q(S.path[i]),b=S.Q(S.path[i+1]),h=[56,84,108][i],d='',j,u;for(j=0;j<=24;j++){u=k*j/24;d+=(j?'L':'M')+(a+(b-a)*u).toFixed(1)+','+(169-4*h*u*(1-u)).toFixed(1)}A(p,{d:d});op(p,k>0?1:0);if(k>0){bx=a+(b-a)*k;by=169-4*h*k*(1-k)}op(S.hl[i+1],s(k,.8,1))});
A(S.hb,{cx:bx,cy:by});var w=s(t,3.4,4);S.sa.set(S.Q(30),212,S.Q(30)-16*w,212);op(S.sa.g,w>0?1:0);op(S.st,w);op(S.qq,s(t,4.3,4.8));
// 放物線
var g2=io(t,5.9,6.4,14.1,14.4),g3=io(t,14.4,14.9,22.4,22.8),g5=s(t,29.9,30.4);op(S.g,Math.min(1,g2+g3+g5));
var two=t<14.4,five=t>26,m=two||five?30:30-23*s(t,15.2,16.6)+58*s(t,17,20)-35*s(t,20.4,21.3),J=S.J(m),I=S.I(m);
var k=two?s(t,7.2,8.6):1;A(S.pn,{d:S.par(m,J,m-25*k,Math.min(126,m+96*k))});op(S.pn,two?s(t,7.1,7.3):five?1:.55);
A(S.ps,{d:S.par(m,I,1,126)});op(S.ps,two?0:1);op(S.top,two?0:1);
A(S.bl,{cx:X(m),cy:Y(L(m))});
var v=two?s(t,9.2,10.8):1,u=30+60*v,y=S.pv(30,S.J(30),u);op(S.bn,two?s(t,9.1,9.3):five?1:0);A(S.bn,{cx:X(u),cy:y});A(S.dr,{x1:X(90),x2:X(90),y1:S.pv(30,S.J(30),90),y2:256});op(S.dr,two?s(t,10.8,11.2):five?1:0);
var sy=S.pv(m,I,10);op(S.bs,two?0:1);A(S.bs,{cx:X(10),cy:sy});A(S.ds,{x1:X(10),x2:X(10),y1:sy,y2:256});op(S.ds,two?0:1);
op(S.t2,two?1:0);S.u2.textContent=v>0?'30 → '+Math.round(u):'上に開いている';op(S.u2,s(t,8.2,8.7));op(S.v2,s(t,10.8,11.2));var o=s(t,11.8,12.6);op(S.w2,o);S.oa.set(X(90)+12,206,X(90)+12+28*o,206);op(S.oa.g,o>0?1:0);
op(S.t3,!two&&!five?1:0);S.n3.textContent='出発点 '+Math.round(m);S.b3.textContent=m<20?'手元の曲率：下に開く':'手元の曲率：上に開く';
op(S.t5,five?1:0);op(S.lt,1);
// コーシー分布
op(S.c,io(t,22.9,23.4,29.4,29.8));var f=s(t,25.4,27);
S.pt.forEach(function(p){var y=140-330*(p.a+(p.b-p.a)*f);A(p.e,{cx:p.x,cy:y,'class':f>0?'fd':''});if(!f)p.e.setAttribute('style','fill:var(--sub)');else p.e.removeAttribute('style');A(p.l,{x1:p.x,x2:p.x,y1:140-330*p.a,y2:140});op(p.l,1-.6*f)});
op(S.c0,1-s(f,.2,.5));op(S.c1,s(f,.6,.9))}});
/* aria: 約34秒のアニメーション。クーポンを使った40人が全員購入したデータでは、対数尤度の山に頂上がなく、反復のたびに係数が右へ逃げて標準誤差が爆発する。40人中38人なら頂上がある。原因はクロス表の0の欄にある。 */
Teaser.start({day:109,bounds:[0,6,14.8,22.6,29.6,34],gate:5.6,
captions:[
'クーポンを使った40人は<b>全員が購入</b>。最強の特徴量なのに、p値は0.99。なぜ「有意でない」？',
'反復のたびに<span class="D">係数</span>は右へ逃げ、<span class="B">標準誤差</span>は爆発する。<span class="A">対数尤度</span>が上限に届かず、頂上がないから。',
'買わない人が2人いれば<span class="A">山</span>に<span class="D">頂上</span>がある。40人全員になった瞬間、頂上は無限の彼方へ。',
'同じデータでも、<b>止める回数</b>だけで有意にも「有意でない」にもなる。出力は打ち切った場所の記録。',
'<span class="D">係数</span>が10を超え、<span class="B">標準誤差</span>が桁違いなら<b>分離</b>を疑う。まずクロス表の<b>0の欄</b>を探す。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
function dots(a,r){return a.map(function(p){return'M'+(p[0]-r)+','+p[1]+'a'+r+','+r+' 0 1,0 '+2*r+',0a'+r+','+r+' 0 1,0 '+(-2*r)+',0'}).join('')}
var fill='fill:var(--ink)',C0=S.C0=Math.log(8/152),l1=function(x){return Math.log(1+Math.exp(x))};
// ニュートン法：2群の対数オッズを別々に更新する（全員0から）
S.it=[null];var u=0,v=0;for(i=1;i<=25;i++){u=u+1+Math.exp(-u);var p=1/(1+Math.exp(-v));v=v+(8-160*p)/(160*p*(1-p));p=1/(1+Math.exp(-v));S.it.push({b:u-v,se:Math.sqrt(1/(160*p*(1-p))+(Math.exp(u)+2+Math.exp(-u))/40)})}
// 場面1
var q=S.q=el('g',{},svg),a=[],b=[],c=[];for(i=0;i<40;i++)a.push([24+11*(i%8),64+11*Math.floor(i/8)]);
for(i=0;i<160;i++)(i<8?b:c).push([150+11.4*(i%16)+10,64+11*Math.floor(i/16)]);
S.q0=el('g',{},q);el('path',{d:dots(a,4),style:fill},S.q0);tx(S.q0,15,42,'使った 40人','b','start');tx(S.q0,15,134,'購入 40人','b','start');tx(S.q0,15,154,'全員','','start');
S.q1=el('g',{},q);el('path',{d:dots(b,4),style:fill},S.q1);el('path',{d:dots(c,3.6),fill:'none','class':'li','stroke-width':1,'stroke-opacity':.7},S.q1);tx(S.q1,336,42,'使わなかった 160人','b','end');tx(S.q1,336,189,'購入 8人','b','end');
S.q2=el('g',{},q);el('rect',{x:10,y:204,width:340,height:62,rx:8,'class':'li',style:'fill:var(--card)','stroke-width':1.2},S.q2);
[['係数','22.1','D'],['標準誤差','2,338','B'],['p値','0.99','']].forEach(function(r,i){tx(S.q2,68+112*i,226,r[0],'s');tx(S.q2,68+112*i,253,r[1],'h '+r[2])});
S.q3=tx(q,180,289,'効かない特徴量？','b');
// 場面2：係数だけ動かした対数尤度（使わなかった人の側は最尤推定値に固定）
var g=S.g=el('g',{},svg),X=S.X=function(b){return 14+12*(b-3)};S.Y=function(b){return 96+20*40*l1(-(b+C0))};
el('line',{x1:10,x2:350,y1:96,y2:96,'class':'li','stroke-width':1.6,'stroke-dasharray':'5 4'},g);tx(g,350,80,'上限（届かない）','s','end');
el('line',{x1:10,x2:350,y1:240,y2:240,'class':'li','stroke-width':1.4},g);[5,10,15,20,25,30].forEach(function(k){tx(g,X(k),257,''+k,'s')});tx(g,350,277,'係数 β₁','s','end');
el('path',{d:H.curve(S.f=function(x){return S.Y(3+(x-14)/12)},X(4.96),X(31),140),fill:'none','class':'la','stroke-width':3},g);tx(g,X(5.7),210,'対数尤度','A b','start');
S.w=el('path',{'class':'lb',fill:'none','stroke-width':4},g);S.wl=tx(g,350,166,'±標準誤差','B b','end');S.dn=el('line',{'class':'ld','stroke-width':1.6,'stroke-dasharray':'3 4'},g);S.bl=el('circle',{r:8,'class':'fd'},g);
tx(g,10,28,'反復','s','start');S.r0=tx(g,10,54,'','h','start');tx(g,190,28,'係数','s','end');S.r1=tx(g,190,54,'','D h','end');tx(g,350,28,'標準誤差','s','end');S.r2=tx(g,350,54,'','B h','end');
S.sp=tx(g,X(22.15),190,'ここで停止','D b');
// 場面3：40人中 k 人が購入のときの対数尤度（最大値を0にそろえる）
var m=S.m=el('g',{},svg);S.M=function(b){return 14+33*(b-2)};
S.lk=function(k,b){var e=b+C0,o=40-k,t=(k?k*Math.log(k/40):0)+(o>1e-12?o*Math.log(o/40):0);return-k*l1(-e)-o*l1(e)-t};
el('line',{x1:10,x2:350,y1:206,y2:206,'class':'li','stroke-width':1.4},m);[2,4,6,8,10,12].forEach(function(k){tx(m,S.M(k)+(k==2?2:0),223,''+k,'s')});tx(m,10,243,'係数 β₁','s','start');
S.mf=el('path',{'class':'fa','fill-opacity':.16},m);S.mc=el('path',{'class':'la',fill:'none','stroke-width':3.2},m);S.mv=el('line',{'class':'ld','stroke-width':1.8,'stroke-dasharray':'4 4'},m);S.mp=el('circle',{r:7.5,'class':'fd'},m);
S.ml=tx(m,350,32,'40人中','','end');S.mk=tx(m,350,58,'','h','end');S.mt=tx(m,10,54,'','D h','start');tx(m,10,32,'係数の最尤推定値','D','start');S.ma=H.arrow(m,'d');
a=[];for(i=0;i<38;i++)a.push([20+8.2*i,272]);el('path',{d:dots(a,3.3),style:fill},m);S.la=[38,39].map(function(i){el('circle',{cx:20+8.2*i,cy:272,r:3.3,fill:'none','class':'li','stroke-width':1.3},m);return el('circle',{cx:20+8.2*i,cy:272,r:3.3,style:fill},m)});
S.mn=tx(m,350,252,'使った40人','s','end');
// 場面4：反復の回数と z 値
var z=S.z=el('g',{},svg),Z=S.Z=function(k){return 38+12*k},W=function(v){return 246-23*v};
el('rect',{x:Z(0),y:W(7.4),width:Z(25.6)-Z(0),height:W(1.96)-W(7.4),fill:'var(--mk)','fill-opacity':.45},z);
el('line',{x1:Z(0),x2:Z(25.6),y1:246,y2:246,'class':'li','stroke-width':1.4},z);el('line',{x1:Z(0),x2:Z(25.6),y1:W(1.96),y2:W(1.96),'class':'li','stroke-width':1.6,'stroke-dasharray':'5 4'},z);
tx(z,Z(0)-5,W(1.96)+5,'1.96','s','end');tx(z,Z(0)-4,251,'0','s','end');[1,5,10,15,18,25].forEach(function(k){tx(z,Z(k),270,''+k,'s')});tx(z,346,290,'止めた回数','s','end');tx(z,Z(0),62,'z値 ＝ 係数÷標準誤差','b','start');
tx(z,338,98,'この帯なら有意','','end');
S.zd=[];for(i=1;i<=25;i++)S.zd.push(el('circle',{cx:Z(i),cy:W(S.it[i].b/S.it[i].se),r:4.2,style:fill},z));S.zr=el('circle',{r:9,fill:'none','class':'ld','stroke-width':2.6},z);
S.z5=el('g',{},z);tx(S.z5,Z(5)+14,W(2.587)+1,'5回なら p＝0.01','D b','start');S.z18=el('g',{},z);tx(S.z18,346,227,'18回なら p＝0.99','D b','end');S.zt=tx(z,346,40,'','h','end');S.W=W;
// まとめ
var e=S.e=el('g',{transform:'translate(-18,0)'},svg);S.hl=el('rect',{x:236,y:66,width:104,height:62,fill:'var(--mk)'},e);
tx(e,180,54,'購入','b');tx(e,288,54,'購入せず','b');tx(e,118,102,'使った','b','end');tx(e,118,164,'使わない','b','end');
[66,128,190].forEach(function(y){el('line',{x1:128,x2:340,y1:y,y2:y,'class':'li','stroke-width':1.2},e)});[128,236,340].forEach(function(x){el('line',{x1:x,x2:x,y1:66,y2:190,'class':'li','stroke-width':1.2},e)});
tx(e,182,104,'40','h');tx(e,288,104,'0','h D');tx(e,182,166,'8','h');tx(e,288,166,'152','h');
S.e2=el('g',{},e);tx(S.e2,198,228,'0の欄がある → 係数は決まらない','D b');tx(S.e2,198,262,'フィッシャーの正確検定なら','');var f=tx(S.e2,198,288,'p ＜ 10','h');el('tspan',{'baseline-shift':'super','font-size':'70%'},f,'−33');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,i;
function A(e,o){for(var k in o)e.setAttribute(k,typeof o[k]=='number'?o[k].toFixed(1):o[k])}
op(S.q,1-s(t,6,6.5));op(S.q0,s(t,.1,.6));op(S.q1,s(t,1.1,1.6));op(S.q2,s(t,2.5,3.1));op(S.q3,s(t,4,4.5));
// 反復 3→18
op(S.g,io(t,6.3,6.8,14.4,14.8));var k=3+2*s(t,7.2,8.2)+13*s(t,8.6,12.2),n=Math.min(17,Math.floor(k)),u=k-n,a=S.it[n],b=S.it[n+1],be=a.b+(b.b-a.b)*u,se=Math.exp(Math.log(a.se)+Math.log(b.se/a.se)*u),r=S.it[Math.round(k)],x=X(be),y=S.Y(be);
A(S.bl,{cx:x,cy:y});A(S.dn,{x1:x,x2:x,y1:y,y2:146});var l=x-12*se,h=x+12*se,Yw=146,d='M'+Math.max(6,l).toFixed(1)+','+Yw+'H'+Math.min(354,h).toFixed(1);if(l>6)d+='M'+l.toFixed(1)+',139V153';if(h<354)d+='M'+h.toFixed(1)+',139V153';A(S.w,{d:d});
S.r0.textContent=Math.round(k)+'回目';S.r1.textContent=r.b.toFixed(1);S.r2.textContent=r.se<100?r.se.toFixed(1):Math.round(r.se).toLocaleString('en-US');op(S.sp,s(t,12.3,12.8));
// 40人中38→39→40人
op(S.m,io(t,14.8,15.3,22.2,22.6));var f=s(t,16.6,17.8),g=s(t,18.8,20.6),K=38+f,E;if(g>0){E=6.6075+16*g*g;K=g>=1?40:40/(1+Math.exp(-(E+S.C0)))}else E=Math.log(K/(40-K))-S.C0;
var pts=[];for(i=0;i<=120;i++){var B=2+10*i/120,v=88-8*S.lk(K,B);if(v<=206)pts.push(S.M(B).toFixed(1)+','+v.toFixed(1))}var dd='M'+pts.join('L');A(S.mc,{d:dd});A(S.mf,{d:dd+'V206H'+pts[0].split(',')[0]+'z'});
var on=1-s(E,11.6,12.1),mx=S.M(Math.min(12,E));A(S.mp,{cx:mx,cy:88});A(S.mv,{x1:mx,x2:mx,y1:88,y2:206});op(S.mp,on);op(S.mv,on);
op(S.la[0],f);op(S.la[1],s(g,.4,.6));op(S.mt,E>12?s(E,12.2,13.5):(1-3.6*f*(1-f))*(1-s(g,0,.15)));S.mk.textContent=(f<.5?38:E<=12?39:40)+'人が購入';S.mt.textContent=E>12?'なし（∞）':E.toFixed(1);var w=s(E,12.2,18);S.ma.set(284,88,284+60*w,88);op(S.ma.g,w>0?1:0);
// z 値
op(S.z,io(t,22.7,23.2,29.2,29.6));var c=1+4*s(t,23.6,24.9)+13*s(t,25.8,27.6);S.zd.forEach(function(e,i){op(e,s(c,i+.4,i+1))});var j=Math.max(1,Math.min(25,Math.round(c))),o=S.it[j],jf=Math.floor(c),q=S.it[jf],q2=S.it[Math.min(25,jf+1)],zv=q.b/q.se+(q2.b/q2.se-q.b/q.se)*(c-jf);
A(S.zr,{cx:S.Z(c),cy:S.W(zv)});op(S.z5,s(t,24.9,25.3));op(S.z18,s(t,27.6,28));S.zt.textContent=j+'回目 z＝'+(o.b/o.se).toFixed(j>10?3:1);
op(S.e,s(t,29.7,30.2));op(S.hl,s(t,30.6,31.1));op(S.e2,s(t,31.1,31.7))}});
/* aria: 約33秒のアニメーション。成約数・注文件数・待ち時間という3つの違う分布で、データを取り直すたびに対数尤度の山が左右に動く。頂上から基準値までの落差を点で記録すると、3つとも同じ散らばり方になり、1.92より深く落ちるのは約5%になる。 */
Teaser.start({day:110,bounds:[0,5.2,15,22.4,29.4,34],gate:4.8,
captions:[
'成約数、注文件数、待ち時間。<span class="A">対数尤度の山</span>はどれも違う形。「有意」とみなす<span class="D">落差</span>の基準も別々？',
'差がないデータを何度も取り直す。<span class="D">落差</span>が1.92より深いのは、<b>どの分布でも約5%</b>。',
'差がなければ、データを増やすほど<span class="A">推定値</span>は基準に寄り、<span class="A">山</span>は尖る。打ち消し合って<span class="D">落差</span>は同じ。',
'<span class="A">推定値2.5%</span>から基準の2.0%まで山を下りる。<span class="D">落差</span>が1.92を超えたら有意。',
'山の幅が違っても、頂上が丸ければ、<span class="D">1.92</span>下がったところが5%の境目。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,K=22,CX=S.CX=[58,176,290],R=S.R=function(r){return 64*(r-1)};
var df=el('defs',{},svg),cp=el('clipPath',{id:'tz110c'},df);el('rect',{x:0,y:30,width:360,height:112},cp);
cp=el('clipPath',{id:'tz110d'},df);el('rect',{x:0,y:20,width:360,height:226},cp);cp=el('clipPath',{id:'tz110e'},df);el('rect',{x:0,y:20,width:360,height:156},cp);
// 頂上 e（基準値との比）の山を、比 r の位置で測った深さ。二項 n=5000,p=2%／ポアソン 40件／指数 20件
S.f=[function(e,r){var x=100*e;return -(x*Math.log(r/e)+(5000-x)*Math.log((1-.02*r)/(1-.02*e)))},
 function(e,r){return -40*(e*Math.log(r/e)-r+e)},
 function(e,r){return 20*(Math.log(r/e)+e/r-1)}];
// 200回分の推定値（基準値が正しいとき）
var rg=H.rng(437);S.e=[[],[],[]];
function bin(){var s=0,g=0;for(;;){g+=Math.floor(Math.log(1-rg())/Math.log(.98))+1;if(g>5000)return s/100;s++}}
function poi(){var s=-1,g=0;while(g<=40){g-=Math.log(1-rg());s++}return s/40}
function ex(){var g=0;for(var q=0;q<20;q++)g-=Math.log(1-rg());return g/20}
for(i=0;i<201;i++){S.e[0].push(bin());S.e[1].push(poi());S.e[2].push(ex())}
S.e[0][0]=1.14;S.e[1][0]=.8;S.e[2][0]=1.3; // 場面1の見せ方だけの位置
// 3列
var g=S.g=el('g',{},svg);S.col=[];
['成約数','注文件数','待ち時間'].forEach(function(n,k){var o={},c=CX[k];tx(g,c,24,n,'b');
o.bx=el('line',{x1:c,x2:c,y1:40,y2:142,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
o.m=el('path',{'class':'la',fill:'none','stroke-width':3,'clip-path':'url(#tz110c)'},g);
o.tp=el('line',{y1:44,y2:44,'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 3'},g);
o.d=el('line',{x1:c,x2:c,y1:44,'class':'ld','stroke-width':5},g);
o.p=el('circle',{cy:44,r:4.5,'class':'fa'},g);
o.a=el('path',{'class':'li','stroke-width':4,'stroke-linecap':'round','stroke-opacity':.38},g);
o.b=el('path',{'class':'ld','stroke-width':5,'stroke-linecap':'round'},g);
o.t=tx(g,c,292,'','D h');o.now=el('circle',{r:5,'class':'fd'},g);
o.D=S.e[k].map(function(e){return S.f[k](e,1)});
o.s=o.D.map(function(v,i){return 'M'+(c-44+88*((i*.618034+.37)%1)).toFixed(1)+','+(176+K*Math.min(v,4)).toFixed(1)+'h0'});
S.col.push(o)});
S.bt=tx(g,176,160,'点1つ＝1回分の落差（各200回）','s');
S.q=el('g',{},g);['5,000人','平均40件','20件分'].forEach(function(v,k){tx(S.q,CX[k],160,v,'s')});tx(S.q,180,280,'破線＝基準値（成約数ならCVR 2%）','s');tx(S.q,180,206,'分布ごとに別の基準？','b');tx(S.q,180,238,'それとも、同じ1つの数字？','b');
S.ln=el('g',{},g);el('line',{x1:8,x2:352,y1:172,y2:172,'class':'li','stroke-width':1.2},S.ln);
el('line',{x1:8,x2:352,y1:176+K*1.92,y2:176+K*1.92,'class':'lb','stroke-width':2.5},S.ln);
S.par=function(s,b,H){return H.curve(function(x){var z=(x-b)/s-1.96;return Math.min(180,46+26*z*z)},14,350,150)};
tx(S.ln,356,176+K*1.92+15,'1.92','B b','end');
// 場面3：頂上は基準値から 1.96×標準誤差 の位置（ぶれの端）。s＝標準誤差の画面幅
var w=S.w=el('g',{},svg);
S.wb=el('line',{x1:92,x2:92,y1:44,y2:176,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},w);tx(w,92,195,'基準値','b');
S.g0=[88,44].map(function(s){return el('path',{d:S.par(s,92,H),'class':'la',fill:'none','stroke-width':2,'stroke-opacity':.25,'clip-path':'url(#tz110e)'},w)});
S.wm=el('path',{'class':'la',fill:'none','stroke-width':3.5,'clip-path':'url(#tz110e)'},w);
S.wd=el('line',{x1:92,x2:92,y1:46,y2:46+52*1.92,'class':'ld','stroke-width':6},w);S.wt=el('line',{x1:92,y1:46,y2:46,'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 3'},w);
S.wp=el('circle',{cy:46,r:6,'class':'fa'},w);S.wl=tx(w,0,32,'推定値','A b');
tx(w,80,92,'落差','D b','end');tx(w,80,116,'1.92','D h','end');
S.wn=tx(w,180,230,'','h');S.w1=tx(w,180,256,'','A b');
tx(w,180,288,'推定値が、ぶれの端（標準誤差の1.96倍）に出た回','s');
// 場面4：5000人中125件。横は CVR 1.8〜3.2%
var c=S.c=el('g',{},svg),P=S.P=function(p){return 100+(p-2)*170},Q=S.Q=function(d){return 56+46*d};
S.dep=function(p){return 125*Math.log(2.5/p)+4875*Math.log(.975/(1-p/100))};
el('path',{d:H.curve(function(x){return Math.min(250,Q(S.dep((x-100)/170+2)))},76,310,90),'class':'la',fill:'none','stroke-width':3,'clip-path':'url(#tz110d)'},c);
el('line',{x1:20,x2:352,y1:Q(1.92),y2:Q(1.92),'class':'lb','stroke-width':2.5},c);tx(c,352,Q(1.92)-8,'1.92','B b','end');
el('line',{x1:P(2.5),x2:P(2.5),y1:56,y2:246,'class':'la','stroke-width':1.2,'stroke-dasharray':'4 4'},c);
el('line',{x1:P(2),x2:P(2),y1:56,y2:246,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
tx(c,P(2.5),265,'2.5%','A b');tx(c,P(2),265,'基準 2.0%','b');tx(c,P(2.5),34,'5,000人中125件','A b');
S.cd=el('line',{'class':'ld','stroke-width':6},c);S.ct=el('line',{y1:56,y2:56,x2:P(2.5),'class':'ld','stroke-width':1.5,'stroke-dasharray':'3 3'},c);
S.cp=el('circle',{r:7,'class':'fd'},c);S.cn=tx(c,88,0,'','D h','end');S.cv=tx(c,P(2.5),290,'落差 2.96 ＞ 1.92　有意（p値 1.5%）','b');
// 場面5：頂上をそろえた3つの山
var z=S.z=el('g',{},svg),F=function(d){return 44+72*d};
S.f.forEach(function(f,k){el('path',{d:H.curve(function(x){return Math.min(250,F(f(1,1+(x-180)/250)))},14,346,120),'class':'la',fill:'none','stroke-width':3,'stroke-opacity':[1,.7,.45][k],'clip-path':'url(#tz110d)'},z)});
S.zl=el('line',{x1:14,y1:F(1.92),y2:F(1.92),'class':'ld','stroke-width':4},z);
S.zd=H.arrow(z,'d');el('circle',{cx:180,cy:44,r:6,'class':'fa'},z);S.zy=F(1.92);
S.zt=tx(z,14,F(1.92)+24,'落差 1.92','D b','start');tx(z,180,26,'頂上＝推定値','A b');
tx(z,180,268,'1.92 ＝ 1.96² ÷ 2','D h');tx(z,180,290,'成約数・注文件数・待ち時間の3つの山','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,k,i;
op(S.g,1-s(t,14.9,15.3));
// 場面2：最初の4回はゆっくり、あとは早送り
var T=6.4,P=.85,u=(t-T)/P,n,st,fr;
if(u<4){st=Math.max(0,Math.floor(u)+1);fr=u<0?1:u-Math.floor(u);n=u<0?0:st+(fr>.75?0:-1)}
else{var v=(t-T-4*P)/.28;st=Math.min(20,5+Math.floor(v));fr=st<20?v-Math.floor(v):Math.min(1,v-15);n=Math.round(4+196*Math.pow(s(t,T+4*P,13.4),1.6))}
if(u<0)st=0;
S.col.forEach(function(o,k){var c=S.CX[k],E=S.e[k],a=E[Math.max(0,st-1)],e=a+(E[st]-a)*(st?s(fr,0,.55):1),f=S.f[k],d=f(e,1),x=c+S.R(e);
o.m.setAttribute('d',H.curve(function(p){return Math.min(146,44+22*f(e,1+(p-c)/64))},c-50,c+62,56));
o.p.setAttribute('cx',x);o.tp.setAttribute('x1',c);o.tp.setAttribute('x2',x);var y=44+22*Math.min(d,4.4);o.d.setAttribute('y2',y);
var g=s(t,2+.4*k,2.6+.4*k);op(o.d,g);op(o.tp,g);
var A='M-9,-9',B='M-9,-9',m=0;for(i=1;i<=n;i++){if(o.D[i]>1.9207){B+=o.s[i];m++}else A+=o.s[i]}
o.a.setAttribute('d',A);o.b.setAttribute('d',B);o.t.textContent=n>=200?'5%':(n?Math.round(100*m/n):0)+'%';op(o.t,s(t,10,10.5));
o.now.setAttribute('cx',c);o.now.setAttribute('cy',44+(176-44)*s(fr,.55,.8)+22*Math.min(d,4));op(o.now,u>0&&u<4&&fr>.55&&fr<.97?1:0)});
op(S.bt,s(t,5.7,6.2));op(S.q,s(t,3,3.6)*(1-s(t,5.2,5.6)));op(S.ln,s(t,5.7,6.2));
// 場面3
op(S.w,H.io(t,15.3,15.9,22.2,22.6));var q=88*Math.pow(.25,s(t,16.8,20.6)),x=92+1.96*q,m=88/q;
S.wm.setAttribute('d',S.par(q,92,H));S.wp.setAttribute('cx',x);S.wt.setAttribute('x2',x);S.wl.setAttribute('x',Math.max(x,120));
var M=(m*m).toFixed(m*m<9.95&&m>1.001?1:0);S.wn.textContent='データ '+M+'倍';S.w1.textContent='山の尖り '+M+'倍　×　ずれの2乗 1/'+M;
op(S.g0[0],s(t,17,17.5));op(S.g0[1],s(t,18.8,19.3));
// 場面4
op(S.c,H.io(t,22.6,23.2,29.2,29.6));var p=2.5-.5*s(t,23.9,27),d=S.dep(p);x=S.P(p);var y=S.Q(d);
S.cp.setAttribute('cx',x);S.cp.setAttribute('cy',y);S.cd.setAttribute('x1',x);S.cd.setAttribute('x2',x);S.cd.setAttribute('y1',56);S.cd.setAttribute('y2',y);S.ct.setAttribute('x1',x);
S.cn.setAttribute('y',Math.max(80,(56+y)/2));S.cn.textContent=d.toFixed(2);op(S.cn,s(t,24,24.5));op(S.cv,s(t,27.1,27.7));
// 場面5
op(S.z,s(t,29.7,30.3));k=s(t,30.3,31.4);S.zd.set(180,50,180,50+(S.zy-54)*k);S.zl.setAttribute('x2',14+332*s(t,31.2,32));op(S.zl,t>31.2?1:0);op(S.zt,s(t,31.4,32))}});
/* aria: 約34秒のアニメーション。ポアソン分布の母数を動かして実際の注文回数に合わせると、いちばん近いところでも平均しか一致しない。データを増やすと推定はポアソンの曲線の上の1点に集まり、本当の分布には届かない。狭すぎた信頼区間は、実際のぶれで計算し直すと直る。 */
Teaser.start({day:111,bounds:[0,5.2,14.8,21.8,29,34],gate:4.8,
captions:[
'<span class="A">注文回数</span>はポアソン分布の形ではない。それでも当てはめたら、信じてよい答えはどれ？',
'<span class="D">ポアソン</span>を動かし、<span class="A">実際</span>にいちばん近い所で止める。合うのは<b>平均だけ</b>。',
'データを増やすと、<span class="D">推定</span>は曲線上の1点に集まる。<span class="A">本当の分布</span>には届かない。',
'<span class="D">モデルの標準誤差</span>は小さすぎ、95%のはずが62%。<span class="B">実際のぶれ</span>で計算し直せば直る。',
'モデルが違うと、最尤推定は<span class="D">いちばん近い1点</span>を答える。<b>平均は合い、0回の割合は外れたまま。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k,q=Math.sqrt(.2);
// 本当の分布：負の二項分布（平均2・分散10）。g[k] は確率
var g=S.gk=[];for(k=0;k<400;k++){g.push(q);q*=(k+.5)/(k+1)*.8}
S.pois=function(m){var a=[],p=Math.exp(-m);for(var k=0;k<11;k++){a.push(p);p*=m/(k+1)}return a};
// KL：D(g‖Poisson(m)) ＝ Σg log g + m − 2 log m + Σg log k!
var c0=0,lf=0;for(k=0;k<400;k++){if(k)lf+=Math.log(k);c0+=g[k]*(Math.log(g[k])+lf)}
S.kl=function(m){return c0+m-2*Math.log(m)};
// 40回の調査。人数の節目ごとに平均・0回の割合・分散を残す
var ns=S.ns=[50,100,200,500,1000,2000],r=H.rng(32);S.sv=[];
for(i=0;i<40;i++){var s=0,z=0,w=0,o=[];for(j=1;j<=2000;j++){var u=r();k=0;while(u>g[k]&&k<399)u-=g[k++];s+=k;w+=k*k;if(!k)z++;if(ns.indexOf(j)>=0)o.push([s/j,z/j,w/j-s*s/j/j])}S.sv.push(o)}
// 場面1・2：棒
var a=S.a=el('g',{},svg),X=S.X=function(k){return 34+31*k};S.db=[];
for(k=0;k<11;k++){el('rect',{x:X(k)-12,y:146-230*g[k],width:24,height:230*g[k],'class':'fa','fill-opacity':.4},a);S.db.push(el('rect',{x:X(k)-5,width:10,'class':'fd'},a))}
el('line',{x1:14,x2:352,y1:146,y2:146,'class':'li','stroke-width':1.5},a);
for(k=0;k<11;k+=2)tx(a,X(k),161,''+k,'s');
tx(a,352,32,'0回の人　本当は45%','A b','end');S.z=tx(a,352,60,'','D h','end');
var b=S.b=el('g',{},a);tx(b,180,186,'1人あたりの注文回数（2,000人、平均2回）','s');
S.ch=['平均','標準誤差','0回の割合'].map(function(n,k){var o=el('g',{},b),x=62+118*k;el('rect',{x:x-50,y:206,width:100,height:66,rx:10,'class':'li','fill-opacity':0,'stroke-width':1.5},o);tx(o,x,230,n,'b');tx(o,x,258,'？','h');return o});
// KL の谷
var v=S.v=el('g',{},a),L=S.L=function(m){return 40+84*(m-.5)},V=S.V=function(d){return 276-60*d};
el('line',{x1:40,x2:352,y1:276,y2:276,'class':'li','stroke-width':1.5},v);
el('path',{d:H.curve(function(x){return V(S.kl((x-40)/84+.5))},L(.68),L(4.1),70),'class':'li',fill:'none','stroke-width':3},v);
tx(v,196,184,'ポアソンとのずれ（KL）','b');tx(v,352,292,'ずれ 0','s','end');
S.vl=el('line',{y2:276,'class':'ld','stroke-width':2,'stroke-dasharray':'3 4'},v);S.vb=el('circle',{r:7.5,'class':'fd'},v);S.vt=tx(v,0,262,'','D h','start');S.vm=tx(v,0,292,'','D b');
// 場面3・5：平均と0回の割合の平面。曲線 y＝e^(−平均) がポアソンで作れる組
var p=S.p=el('g',{},svg),P=S.P=function(m){return 52+76*m},Q=S.Q=function(z){return 246-340*z};
el('path',{d:'M52,40V246H352','class':'li',fill:'none','stroke-width':1.5},p);
[1,2,3].forEach(function(m){tx(p,P(m),263,m+'回','s')});[.2,.4,.6].forEach(function(z){tx(p,46,Q(z)+4,z*100+'%','s','end')});
tx(p,8,24,'0回の人の割合','b','start');tx(p,352,286,'平均の注文回数','b','end');
el('path',{d:H.curve(function(x){return Q(Math.exp(-(x-52)/76))},P(.52),352,60),'class':'ld',fill:'none','stroke-width':3},p);
tx(p,352,204,'ポアソンの曲線','D b','end');
S.ga=el('path',{'class':'la','stroke-width':5.5,'stroke-linecap':'round','stroke-opacity':.55},p);S.gd=el('path',{'class':'ld','stroke-width':5.5,'stroke-linecap':'round','stroke-opacity':.6},p);S.gl=el('path',{'class':'li','stroke-width':1,'stroke-opacity':.35},p);
S.gt=tx(p,P(2)+14,Q(g[0])+3,'本当の分布 45%','A b','start');S.gn=tx(p,352,40,'','h','end');
S.gf=tx(p,P(2)-10,Q(Math.exp(-2))+22,'14%','D b','end');
S.e=el('g',{},p);S.ar=H.arrow(S.e,'d');el('circle',{cx:P(2),cy:Q(g[0]),r:7,'class':'fa'},S.e);el('circle',{cx:P(2),cy:Q(Math.exp(-2)),r:7,'class':'fd'},S.e);
el('line',{x1:P(2),x2:P(2),y1:Q(Math.exp(-2))+9,y2:246,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},S.e);
tx(S.e,P(2)+14,Q(.29),'0回の割合は外れる','b','start');tx(S.e,P(2)+8,286,'平均は合う','b','end');
// 場面4：40本の区間
var c=S.c=el('g',{},svg);S.R=function(x){return 180+(x-2)*520};
tx(c,180,24,'本当の平均 2','b');el('line',{x1:180,x2:180,y1:32,y2:240,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
S.iv=S.sv.map(function(o,i){return el('line',{y1:38+5.1*i,y2:38+5.1*i,'stroke-width':3.2,'stroke-linecap':'round'},c)});
S.ct=tx(c,180,264,'','h');S.cs=tx(c,180,288,'','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,k;
// 場面1・2
op(S.a,1-s(t,14.7,15.1));S.ch.forEach(function(o,k){op(o,s(t,1.8+.5*k,2.4+.5*k))});op(S.b,1-s(t,5.2,5.6));op(S.v,s(t,5.7,6.2));
var on=s(t,5.7,6.2),m=4-3*s(t,6.8,9.6)+s(t,10,12),q=S.pois(m),d=S.kl(m);
S.db.forEach(function(e,k){var h=230*q[k]*on;e.setAttribute('y',(146-h).toFixed(1));e.setAttribute('height',h.toFixed(1))});
S.z.textContent='ポアソン '+Math.round(100*q[0])+'%';op(S.z,on);
var x=S.L(m),y=S.V(d);S.vb.setAttribute('cx',x);S.vb.setAttribute('cy',y);S.vl.setAttribute('x1',x);S.vl.setAttribute('x2',x);S.vl.setAttribute('y1',y);
var L=m>3.2;S.vt.setAttribute('x',L?x-10:x+10);S.vt.setAttribute('text-anchor',L?'end':'start');S.vt.textContent=d.toFixed(2);S.vm.setAttribute('x',Math.min(x,270));S.vm.textContent='平均 '+m.toFixed(1)+(t>11.95?'（本当も2）':'');
// 場面3・5
var e5=s(t,29.5,30.1);op(S.p,H.io(t,15.1,15.7,21.6,22)+(t>25?e5:0));
var f=5*s(t,16.4,20),j=Math.min(4,Math.floor(f)),w=f-j,A='',D='',G='',n=S.ns[j]*Math.pow(S.ns[j+1]/S.ns[j],w);
S.sv.forEach(function(o){var a=o[j][0]*(1-w)+o[j+1][0]*w,z=o[j][1]*(1-w)+o[j+1][1]*w,X=S.P(a).toFixed(1),Y=S.Q(z).toFixed(1),E=S.Q(Math.exp(-a)).toFixed(1);A+='M'+X+','+Y+'h0';D+='M'+X+','+E+'h0';G+='M'+X+','+Y+'V'+E});
S.ga.setAttribute('d',A);S.gd.setAttribute('d',D);S.gl.setAttribute('d',G);
[S.ga,S.gd,S.gl].forEach(function(e){op(e,t>25?1-s(t,30.1,30.8):1)});S.gn.textContent=(n>1995?'2,000':(''+Math.round(n/10)*10).replace(/^1(...)$/,'1,$1'))+'人 × 40回';op(S.gn,t>25?0:1);op(S.gt,t>25?1:s(t,19.6,20.2));op(S.gf,t>25?1:s(t,19.6,20.2));
op(S.e,t>25?s(t,30.2,30.8):0);var y0=S.Q(.447)+9,y1=S.Q(.135)-9;S.ar.set(S.P(2),y0,S.P(2),y0+(y1-y0)*s(t,30.4,31.6));
// 場面4：幅は 1.96×標準誤差。モデルの式 √(平均/n) → 実際のぶれ √(分散/n)
op(S.c,H.io(t,22,22.5,28.8,29.3));var z=s(t,25.4,27),hit=0;
S.iv.forEach(function(e,i){var o=S.sv[i][5],h=1.96*(Math.sqrt(o[0]/2000)*(1-z)+Math.sqrt(o[2]/2000)*z),ok=Math.abs(o[0]-2)<h,g=s(t,22.3+.03*i,22.8+.03*i);if(ok)hit++;
e.setAttribute('x1',S.R(o[0]-h*g));e.setAttribute('x2',S.R(o[0]+h*g));e.setAttribute('class',z>.5?'lb':'ld');e.setAttribute('stroke-opacity',ok?.4:1)});
S.ct.textContent='40本中 '+hit+'本が当たり';S.ct.setAttribute('class',z>.5?'B h':'D h');op(S.ct,s(t,23.8,24.3));
S.cs.textContent=z<.5?'標準誤差 0.032（分散＝平均＝2 と思い込む）':'標準誤差 0.071（実際の分散 10 で計算）';op(S.cs,s(t,23.8,24.3)*Math.min(1,Math.abs(z-.5)*4))}});
/* aria: 約34秒のアニメーション。効果ゼロのA/B比較を1,000セグメントで行い、リフト率を平均していく。ぶれは縮むが、線は0%ではなくプラス4.3%に落ち着く。分母の件数が同じだけ増減しても、リフト率は上に大きく動くから。分母に1を足すと線は0%に下りる。 */
Teaser.start({day:112,bounds:[0,5.2,14.8,22.6,29.2,34],gate:4.8,
captions:[
'<b>効果ゼロ</b>の施策を1,000セグメントで比べた。<span class="D">リフト率</span>を全部平均すれば、0%になる？',
'<span class="D">平均</span>を取るほど、ぶれは縮む。でも行き先は0%ではなく、<b>約+4.3%</b>。',
'<span class="A">分母のA</span>が5件減れば+25%、5件増えても−17%。<span class="D">平均</span>するとプラスが残る。',
'<span class="B">Aの件数に1を足して</span>割るだけ。同じデータなのに、平均はほぼ0%に下りる。',
'<b>ぶれ</b>は平均すれば消える。<span class="D">偏り</span>は、何個平均しても消えない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k,g=[],q=Math.pow(.98,1250);
for(k=0;k<90;k++){g.push(q);q*=(1250-k)/(k+1)*.02/.98} // 各群1,250人・CVR 2% の成約数
var r=H.rng(1298);function bin(){var u=r(),k=0;while(u>g[k]&&k<89)u-=g[k++];return k}
S.v=[];S.c1=[];S.c2=[];
for(j=0;j<8;j++){var a1=[0],a2=[0],s=0,w=0;for(i=0;i<1000;i++){var a=bin(),b=bin();s+=b/a-1;w+=b/(a+1)-1;a1.push(100*s/(i+1));a2.push(100*w/(i+1));if(!j)S.v.push(100*(b/a-1))}S.c1.push(a1);S.c2.push(a2)}
var df=el('defs',{},svg),cp=el('clipPath',{id:'tz112c'},df);el('rect',{x:48,y:44,width:306,height:210},cp);
var X=S.X=function(i){return 50+.3*i},Y=S.Y=function(v,c){return 190-v*(c||6.4)};
var p=S.p=el('g',{},svg);
S.k1=el('g',{},p);[[100,'+100%'],[-50,'−50%']].forEach(function(o){tx(S.k1,44,Y(o[0],1)+4,o[1],'s','end')});
S.k2=el('g',{},p);[[20,'+20%'],[10,'+10%'],[-10,'−10%']].forEach(function(o){tx(S.k2,44,Y(o[0])+4,o[1],'s','end');el('line',{x1:50,x2:350,y1:Y(o[0]),y2:Y(o[0]),'class':'li','stroke-width':1,'stroke-opacity':.25},S.k2)});
tx(p,44,195,'0%','b','end');
S.d=el('path',{'class':'ld','stroke-width':3.2,'stroke-linecap':'round','clip-path':'url(#tz112c)'},p);
S.fu=el('path',{'class':'fd','fill-opacity':.22,'clip-path':'url(#tz112c)',d:(function(){var u='',l='';for(var i=2;i<=1000;i=Math.ceil(i*1.12)){var h=1.96*30.97/Math.sqrt(i);u+=(u?'L':'M')+X(i)+','+Y(4.27+h).toFixed(1);l='L'+X(i)+','+Y(4.27-h).toFixed(1)+l}var h=1.96*30.97/Math.sqrt(1000);return u+'L350,'+Y(4.27+h)+'L350,'+Y(4.27-h)+l+'z'})()},p);
S.o=[];for(j=1;j<8;j++)S.o.push(el('path',{'class':'ld',fill:'none','stroke-width':1.3,'stroke-opacity':.5,'clip-path':'url(#tz112c)'},p));
el('line',{x1:50,x2:350,y1:190,y2:190,'class':'li','stroke-width':1.8,'stroke-dasharray':'5 4'},p);
S.h=el('path',{'class':'ld',fill:'none','stroke-width':3.6,'stroke-linejoin':'round','clip-path':'url(#tz112c)'},p);
S.t0=tx(p,350,28,'点1つ＝1セグメントのリフト率','s','end');S.m=tx(p,350,34,'','D h','end');S.n=tx(p,350,280,'','b','end');
S.r=tx(p,50,280,'同じことを8回','s','start');
S.q=el('g',{},p);tx(S.q,180,270,'平均は 0%？　プラス？　マイナス？','b');tx(S.q,180,291,'1つのセグメントは各群1,250人、平均25件','s');
// 場面4・5の添え字
S.fx=tx(p,50,34,'B ÷ (A＋1) − 1','B b','start');
S.f5=el('g',{},p);S.ba=H.arrow(S.f5,'d');el('line',{x1:50,x2:350,y1:Y(4.27),y2:Y(4.27),'class':'ld','stroke-width':3.6},S.f5);
tx(S.f5,350,96,'偏り 4.3 は残る','D h','end');tx(S.f5,350,234,'ぶれ 31 → 1（ポイント）','b','end');
// 場面3：B は25件のまま、A だけ動かす
var c=S.c=el('g',{},svg),W=S.W=function(n){return 74+6.4*n},Z=S.Z=function(v){return 150+4.6*v};
tx(c,60,60,'A','A h','end');tx(c,60,102,'B','h','end');
S.ab=el('rect',{x:74,y:40,height:28,'class':'fa','fill-opacity':.55},c);el('rect',{x:74,y:82,width:160,height:28,style:'fill:var(--line)'},c);
el('line',{x1:W(25),x2:W(25),y1:34,y2:116,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
S.an=tx(c,W(30)+14,60,'','A b','start');tx(c,W(30)+14,102,'25件','b','start');
tx(c,16,150,'リフト率 B÷A−1','D b','start');
el('line',{x1:16,x2:344,y1:200,y2:200,'class':'li','stroke-width':1.5},c);el('line',{x1:150,x2:150,y1:192,y2:250,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);tx(c,150,268,'0%','b');
S.up=H.arrow(c,'d');S.dn=H.arrow(c,'d');S.pt=el('circle',{cy:200,r:8,'class':'fd'},c);S.pv=tx(c,0,184,'','D h');
S.u1=tx(c,Z(25),228,'+25%','D b');S.u2=tx(c,Z(-16.7),228,'−17%','D b');
S.mm=el('g',{},c);el('path',{d:'M'+Z(4.17)+',206l-9,16h18z','class':'fd'},S.mm);tx(S.mm,Z(4.17)+14,258,'2つの平均 +4.2%','D h','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,j,X=S.X,Y=S.Y;
var l=t>28.9,z=s(t,5.8,7.4),c=1+5.4*z,A=t>22.4;
op(S.p,(1-s(t,14.7,15.1))+(A?s(t,22.6,23.1):0));
// 点：場面1で増え、場面2で縦軸を拡大して薄くする
var n=Math.round(1000*s(t,.4,3.6)),d='M0,0';if(!A&&t<8.2)for(i=0;i<n;i++)d+='M'+X(i+1).toFixed(1)+','+Y(S.v[i],c).toFixed(1)+'h0';
S.d.setAttribute('d',d);op(S.d,A?0:.5-.5*s(t,6.6,8));op(S.k1,A?0:1-s(t,5.6,6));op(S.k2,A?1:s(t,7,7.5));op(S.t0,A?0:s(t,.4,.9)*(1-s(t,5.2,5.6)));
op(S.q,A?0:s(t,3.6,4.2)*(1-s(t,5.2,5.6)));
// 平均の線：1から増やす。場面4では A＋1 で割った平均へ動かす
var N=t<7.6?0:Math.max(10,Math.round(1000*Math.pow(s(t,7.6,11.6),1.7))),w=A?s(t,24.2,26):0;
function line(j,N){var p='M'+X(1)+','+Y(0),a=S.c1[j],b=S.c2[j],q=1;for(var i=10;i<=N;i=i<30?i+1:i+5){var v=Math.max(-12,Math.min(23.6,a[i]+(b[i]-a[i])*w));p+=(q?'M':'L')+X(i).toFixed(1)+','+Y(v).toFixed(1);q=0}return p}
S.h.setAttribute('d',line(0,N));S.o.forEach(function(e,j){e.setAttribute('d',t<11.6?'M0,0':line(j+1,Math.max(10,Math.round(1000*s(t,11.7,13.2)))));e.setAttribute('class',w>.6?'lb':'ld')});
S.h.setAttribute('class',w>.6?'lb':'ld');var f5=s(t,29.3,29.9);
op(S.h,1-f5);S.o.forEach(function(e){op(e,1-f5)});
var v=N?S.c1[0][N]+(S.c2[0][N]-S.c1[0][N])*w:0,V=v.toFixed(1);S.m.textContent='平均 '+(v<0?'−'+V.slice(1):'+'+V)+'%';S.m.setAttribute('class',w>.6?'B h':'D h');op(S.m,s(t,7.6,8)*(1-f5));
S.n.textContent=l?'平均したセグメント数 →':(N>=1000?'1,000':N)+'個の平均';op(S.n,s(t,7.6,8)*(l?f5:1));op(S.r,(A?1:s(t,11.8,12.3))*(1-f5));
op(S.fx,A?s(t,24.2,24.8)*(1-f5):0);op(S.fu,l?f5:0);op(S.f5,l?s(t,29.9,30.5):0);S.ba.set(300,190,300,190-(27.3-3)*s(t,30.4,31.2));
// 場面3
op(S.c,H.io(t,15,15.6,22.2,22.6));var a=25-5*s(t,16.1,17.2)+10*s(t,18,19.4),k=100*(25/a-1),x=S.Z(k);
S.ab.setAttribute('width',6.4*a);S.an.textContent=Math.round(a)+'件';
S.pt.setAttribute('cx',x);S.pv.setAttribute('x',x);var K=Math.round(k);S.pv.textContent=(K<0?'−'+-K:K>0?'+'+K:'0')+'%';
S.up.set(150,200,t<17.2?Math.max(x,150):S.Z(25),200);S.dn.set(150,200,t<18.4?150:Math.min(x,150),200);
op(S.u1,s(t,17.8,18.3));op(S.u2,s(t,19.9,20.3));op(S.pv,1-s(t,19.7,20));op(S.mm,s(t,20.3,20.9))}});
/* aria: 約34秒のアニメーション。尤度の山を真上から見ると斜めの尾根になっている。βを固定してkを動かすと尾根を横切ってすぐ落ち、kごとにβを選び直すと尾根づたいになだらかに下りる。だから固定した標準誤差0.065は小さすぎ、正しくは0.161になる。 */
Teaser.start({day:113,bounds:[0,5.4,15,22,29,34],gate:5,
captions:[
'知りたいのは、離脱の勢いを表す<b>k</b>だけ。もう1つの<b>β</b>は、推定値に<span class="D">固定</span>していい？',
'<span class="D">βを固定</span>して歩くと、尾根を横切ってすぐ落ちる。<span class="A">βも選び直す</span>と、尾根づたいでなだらか。',
'k を動かすと、<span class="D">固定</span>した線はデータから離れる。<span class="A">選び直した線</span>は、βが埋め合わせてついていく。',
'k の標準誤差は<span class="D">0.065</span>ではなく<span class="A">0.161</span>。それでも k は1より小さく、離脱の勢いは<b>弱まる</b>と読める。',
'要らない母数は<span class="D">固定</span>せず、<b>毎回いちばんよい値に</b><span class="A">選び直して</span>消す。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,D=[1,2,3,5,8,12,18,25,34,45,58,75],T=D.concat([90,90,90,90,90,90,90,90]),sl=0;D.forEach(function(d){sl+=Math.log(d)});
// ワイブル：対数尤度 12 log β＋12 log k＋(k−1)Σlog t−βΣt^k。lb(k)＝選び直した log β
var lb=S.lb=function(k){var s=0;T.forEach(function(t){s+=Math.pow(t,k)});return Math.log(12/s)},lp=function(k){return 12*Math.log(k)+12*lb(k)+(k-1)*sl};
var a=.3,b=1,m;for(i=0;i<60;i++){var u=a+(b-a)/3,v=b-(b-a)/3;if(lp(u)<lp(v))a=u;else b=v}
var K=S.K=(a+b)/2,B=S.B=lb(K),top=lp(K);
S.dp=function(k){return top-lp(k)};S.df=function(k){var d=B-lb(k);return top-lp(k)+12*(Math.exp(d)-1-d)};
var df=el('defs',{},svg);[['a',176],['b',282],['c',236]].forEach(function(c){var p=el('clipPath',{id:'tz113'+c[0]},df);el('rect',{x:0,y:0,width:360,height:c[1]},p)});
// 等高線：深さ c の輪。各 k で e^d−1−d＝(c−dp)/12 を解く
function off(r,sg){var lo=0,hi=6;for(var j=0;j<40;j++){var m=(lo+hi)/2;if(Math.exp(sg*m)-1-sg*m<r)lo=m;else hi=m}return sg*lo}
S.X=function(k){return 46+295*(k-.2)};
function ring(c,Y){var lo=.05,hi=K,j,p='',q='';for(j=0;j<40;j++){m=(lo+hi)/2;if(S.dp(m)>c)lo=m;else hi=m}var k0=hi;lo=K;hi=3;for(j=0;j<40;j++){m=(lo+hi)/2;if(S.dp(m)<c)lo=m;else hi=m}
for(j=0;j<=60;j++){var k=k0+(lo-k0)*(1-Math.cos(Math.PI*j/60))/2,r=Math.max(0,(c-S.dp(k))/12),x=S.X(k).toFixed(1);p+=(j?'L':'M')+x+','+Y(lb(k)+off(r,1)).toFixed(1);q='L'+x+','+Y(lb(k)+off(r,-1)).toFixed(1)+q}return p+q+'z'}
function map(p,Y){[4.2,1.92,.5].forEach(function(c){el('path',{d:ring(c,Y),'class':'li','stroke-width':1.3,style:'fill:var(--sub)','fill-opacity':.13},p)})}
// 場面1
var q=S.q=el('g',{},svg);tx(q,14,24,'20人の継続日数','b','start');tx(q,352,24,'● 離脱　→ 90日で継続中','s','end');
S.li=T.map(function(d,i){var g=el('g',{},q),y=38+6.6*i,x=20+3.3*d;el('line',{x1:20,x2:x,y1:y,y2:y,'class':'li','stroke-width':1.6,'stroke-opacity':.6},g);
if(i<12)el('circle',{cx:x,cy:y,r:3.3,style:'fill:var(--sub)'},g);else el('path',{d:'M'+(x+9)+','+y+'l-8,-3v6z',style:'fill:var(--sub)'},g);return g});
S.q2=el('g',{},q);var f=tx(S.q2,180,206,'t日後に残る割合 ＝ exp(−β t','b');el('tspan',{'baseline-shift':'super','font-size':'80%'},f,'k');el('tspan',{},f,')');
S.q3=el('g',{},q);tx(S.q3,180,246,'β を固定して出した k の標準誤差は','b');tx(S.q3,180,274,'正しい？　小さすぎる？　大きすぎる？','');
// 場面2：上が真上から見た山、下が高さの変化
var g=S.g=el('g',{},svg),Y=S.Y=function(l){return 22+(-.75-l)*34},Z=S.Z=function(d){return Math.min(190+22*d,286)};
map(g,Y);tx(g,14,Y(B)+4,'β','b');tx(g,352,34,'尤度の山を真上から','b','end');
S.p1=el('path',{'class':'ld',fill:'none','stroke-width':3.5,'stroke-linecap':'round'},g);S.p2=el('path',{'class':'la',fill:'none','stroke-width':3.5,'stroke-linecap':'round'},g);
el('circle',{cx:S.X(K),cy:Y(B),r:4,style:'fill:var(--ink)'},g);
el('line',{x1:46,x2:350,y1:190,y2:190,'class':'li','stroke-width':1.2},g);tx(g,40,194,'頂上','s','end');
S.c1=el('path',{'class':'ld',fill:'none','stroke-width':3.5},g);S.c2=el('path',{'class':'la',fill:'none','stroke-width':3.5},g);
S.w=el('circle',{r:7},g);S.wd=el('circle',{r:7},g);S.wl=el('line',{'class':'li','stroke-width':1.2,'stroke-dasharray':'3 4'},g);
[.4,.6,.8,1].forEach(function(k){tx(g,S.X(k),292,'k='+k,'s')});
S.n1=tx(g,S.X(.79),268,'固定','D b','start');S.n2=tx(g,S.X(.97),214,'選び直す','A b','start');
// 場面3：残っている割合
var c=S.c=el('g',{},svg),x3=S.x3=function(t){return 50+3.18*t},y3=S.y3=function(p){return 246-206*p},d='M50,40';
D.forEach(function(t,i){d+='H'+x3(t).toFixed(1)+'V'+y3(1-(i+1)/20).toFixed(1)});
el('path',{d:'M50,34V246H352','class':'li',fill:'none','stroke-width':1.5},c);[0,.5,1].forEach(function(p){tx(c,44,y3(p)+4,100*p+'%','s','end')});[30,60,90].forEach(function(t){tx(c,x3(t),262,t+'日','s')});
el('path',{d:d+'H'+x3(90),'class':'li',fill:'none','stroke-width':5,'stroke-opacity':.45},c);tx(c,x3(90),y3(.4)-34,'20人のデータ','s','end');
S.s1=el('path',{'class':'ld',fill:'none','stroke-width':3.2},c);S.s2=el('path',{'class':'la',fill:'none','stroke-width':3.2},c);
S.k3=tx(c,352,50,'','h','end');S.r1=tx(c,56,289,'','D b','start');S.r2=tx(c,352,289,'','A b','end');
// 場面4：頂上からの落差と標準誤差
var e=S.e=el('g',{},svg),E=S.E=function(d){return Math.min(56+46*d,240)};
el('line',{x1:S.X(1),x2:S.X(1),y1:44,y2:236,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},e);tx(e,352,34,'k=1 は勢いが一定','b','end');
el('line',{x1:6,x2:352,y1:E(1.92),y2:E(1.92),'class':'li','stroke-width':1.5},e);tx(e,6,E(1.92)-9,'頂上から1.92下','s','start');
S.f=[S.df,S.dp].map(function(f,i){return el('path',{d:H.curve(function(x){return E(f(.2+(x-46)/295))},i?52:104,i?350:240,120),'class':i?'la':'ld',fill:'none','stroke-width':3.2,'clip-path':'url(#tz113c)'},e)});
S.w1=el('line',{y1:E(1.92),y2:E(1.92),'class':'ld','stroke-width':7},e);S.w2=el('line',{y1:E(1.92),y2:E(1.92),'class':'la','stroke-width':7},e);
S.t1=tx(e,S.X(K),262,'標準誤差：固定 0.065　→　選び直す 0.161','b');S.t2=tx(e,S.X(K),289,'','A h');
tx(e,S.X(K),36,'k＝0.62','b');
// 場面5
var z=S.z=el('g',{},svg),Yz=S.Yz=function(l){return 26+(-.6-l)*49};map(z,Yz);
S.z1=el('path',{'class':'ld',fill:'none','stroke-width':5,'stroke-linecap':'round'},z);S.z2=el('path',{'class':'la',fill:'none','stroke-width':5,'stroke-linecap':'round'},z);
el('circle',{cx:S.X(K),cy:Yz(B),r:6,style:'fill:var(--ink)'},z);
S.zt=[el('g',{},z),el('g',{},z)];tx(S.zt[0],10,Yz(B)+22,'固定：横切る','D b','start');tx(S.zt[0],10,Yz(B)+50,'±0.065','D h','start');
tx(S.zt[1],352,60,'選び直す：尾根づたい','A b','end');tx(S.zt[1],352,90,'±0.161','A h','end');tx(z,180,291,'尤度の山を真上から（横 k、縦 log β、±は標準誤差）','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,K=S.K,B=S.B,Y=S.Y,Z=S.Z;
S.li.forEach(function(e,i){op(e,s(t,.2+.09*i,.6+.09*i))});op(S.q2,s(t,2.4,3));op(S.q3,s(t,3.4,4));op(S.q,1-s(t,5.4,5.8));
// 場面2：右へ、戻って左へ
op(S.g,H.io(t,5.8,6.4,14.8,15.2));
function walk(a,r,l){var k=K+(r-K)*(s(t,a,a+1.5)-s(t,a+1.5,a+2))+(l-K)*s(t,a+2,a+3.5);return{k:k,hi:K+(r-K)*s(t,a,a+1.5),lo:K+(l-K)*s(t,a+2,a+3.5)}}
var w1=walk(6.6,.78,.44),w2=walk(10.4,1.17,.27),two=t>10.3,k=two?w2.k:w1.k,l=two?S.lb(k):B,d=two?S.dp(k):S.df(k),x=X(k);
function pth(f,a,b){return H.curve(function(x){return f(.2+(x-46)/295)},X(a),Math.max(X(b),X(a)+.1),50)}
S.p1.setAttribute('d',pth(function(){return Y(B)},w1.lo,w1.hi));S.p2.setAttribute('d',pth(function(k){return Y(S.lb(k))},w2.lo,w2.hi));
S.c1.setAttribute('d',pth(function(k){return Z(S.df(k))},w1.lo,w1.hi));S.c2.setAttribute('d',pth(function(k){return Z(S.dp(k))},w2.lo,w2.hi));
op(S.c1,t>6.6?1:0);op(S.p1,t>6.6?1:0);op(S.c2,two?1:0);op(S.p2,two?1:0);
[S.w,S.wd].forEach(function(e,i){e.setAttribute('cx',x);e.setAttribute('cy',i?Z(d):Y(l));e.setAttribute('class',two?'fa':'fd')});
S.wl.setAttribute('x1',x);S.wl.setAttribute('x2',x);S.wl.setAttribute('y1',Y(l)+8);S.wl.setAttribute('y2',Math.max(Y(l)+8,Z(d)-8));
op(S.n1,s(t,8.2,8.7));op(S.n2,s(t,12,12.5));
// 場面3
op(S.c,H.io(t,15.2,15.8,21.8,22.2));k=K-(K-.4)*s(t,16.2,17.5)+.5*s(t,18,20.2);
[Math.exp(B),Math.exp(S.lb(k))].forEach(function(b,i){(i?S.s2:S.s1).setAttribute('d',H.curve(function(x){return S.y3(Math.exp(-b*Math.pow((x-50)/3.18,k)))},50,336,90))});
S.k3.textContent='k = '+k.toFixed(2);S.r1.textContent='固定：落差 '+S.df(k).toFixed(1);S.r2.textContent='選び直す：落差 '+S.dp(k).toFixed(1);
// 場面4：太線は 1.92 下で切った幅
op(S.e,H.io(t,22.2,22.8,28.8,29.2));var a=s(t,23.2,24.2),b=s(t,24.8,26.2),r=S.R||(S.R=[S.df,S.dp].map(function(f){return[[.1,K],[K,1.6]].map(function(q,i){var a=q[0],b=q[1],m;for(var j=0;j<40;j++){m=(a+b)/2;if((f(m)>1.9207)===!i)a=m;else b=m}return a})}));
[[S.w1,r[0],a],[S.w2,r[1],b]].forEach(function(q){q[0].setAttribute('x1',X(K+(q[1][0]-K)*q[2]));q[0].setAttribute('x2',X(K+(q[1][1]-K)*q[2]));op(q[0],q[2]>0?1:0)});
op(S.f[1],s(t,24.4,25));op(S.t1,s(t,26,26.6));S.t2.textContent='k の95%区間 '+r[1][0].toFixed(2)+'〜'+r[1][1].toFixed(2)+' ＜ 1';op(S.t2,s(t,26.7,27.3));
// 場面5
op(S.z,s(t,29.3,29.9));a=s(t,29.9,30.8);b=s(t,31,32.2);
S.z1.setAttribute('d','M'+X(K+(.44-K)*a)+','+S.Yz(B)+'H'+X(K+(.79-K)*a));S.z2.setAttribute('d',pth(function(k){return S.Yz(S.lb(k))},K+(.25-K)*b,K+(1.17-K)*b));op(S.z2,b>0?1:0);
op(S.zt[0],s(t,30.4,30.9));op(S.zt[1],s(t,31.8,32.4))}});
/* aria: 約34秒のアニメーション。2通とも開封した人の割合を、12人を数えるだけで推定すると大きくぶれる。1回だけ開封した176人も使い、独立の曲線の上へ点を寄せると、ぶれは0.31ポイントから0.13ポイントに縮む。ただし開きやすさに個人差があると、寄せた推定は1.0%のままで、本当の1.8%から外れる。 */
Teaser.start({day:114,bounds:[0,5,13.5,22.5,29.5,34],gate:4.6,
captions:[
'1000人にメールを2通ずつ送った。<span class="A">2通とも開封</span>は12人。この確率は、<b>数えるしかない</b>？',
'開封が独立で確率 p が全員同じなら、<span class="D">2通とも</span>は p²。<span class="B">1通だけの176人</span>も p の推定に使える。',
'<span class="A">12人だけ数える</span>と大きくぶれる。1通だけの人数も使い<span class="D">曲線に寄せる</span>と、分散は5.5分の1。',
'開きやすさに<b>個人差</b>があると、<span class="D">寄せた推定</span>は1.0%のまま。本当の1.8%から外れ、得が偏りに変わる。',
'まれな組み合わせは、<span class="D">モデルの曲線に寄せる</span>。曲線が正しければ、この例では<b>人数5.5倍と同じ効果</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 1000人の点：場面1は40×25に整列、場面2は正方形の4区画へ（0通812・1通176・2通12）
var q=S.q=el('g',{},svg),r=H.rng(5),L=220,p=.1;S.L=L;S.ox=14;S.oy=22;
S.pp=['li','lb','la'].map(function(c,k){return el('path',{fill:'none','class':c,'stroke-width':[3.6,5,6.6][k],'stroke-linecap':'round','stroke-opacity':k?1:.38},q)});
S.dots=[];
function place(k){var a=p*L,w=L-a,m=3,u=r(),v=r();return k==2?[m+u*(a-2*m),m+v*(a-2*m)]:k==0?[a+m+u*(w-2*m),a+m+v*(w-2*m)]:S.sd++%2?[m+u*(a-2*m),a+m+v*(w-2*m)]:[a+m+u*(w-2*m),m+v*(a-2*m)]}
S.sd=0;var used=[[],[],[]];
for(i=0;i<1000;i++){var k=i<12?2:i<188?1:0,b=null,bd=-1;
 for(j=0;j<10;j++){var c=place(k);if(k==1&&j<9)S.sd++;var d=1e9;for(var W=used[k],n=0;n<W.length;n++){var e=W[n][0]-c[0],f=W[n][1]-c[1];e=e*e+f*f;if(e<d)d=e}if(d>bd){bd=d;b=c}}
 if(k==1)S.sd=i;used[k].push(b);S.dots.push([k,24+8*Math.floor(i/25),28+7.4*(i%25),S.ox+b[0],S.oy+b[1]])}
S.t1=el('g',{},svg);tx(S.t1,24,236,'2通とも 12人','A b','start');tx(S.t1,134,236,'1通だけ 176人','B b','start');tx(S.t1,250,236,'0通 812人','b','start');
S.t2=tx(svg,180,276,'12 ÷ 1000 ＝ 1.2%　もっと正確には？','b');
// 場面2：1通目の帯と2通目の帯の交わり
var g=S.g=el('g',{},svg);
el('rect',{x:S.ox,y:S.oy,width:L,height:L,fill:'none','class':'li','stroke-width':1.5},g);
S.v=el('rect',{x:S.ox,y:S.oy,height:L,'class':'fb','fill-opacity':.2},g);S.h=el('rect',{x:S.ox,y:S.oy,width:L,'class':'fb','fill-opacity':.2},g);
S.c=el('rect',{x:S.ox,y:S.oy,'class':'fd ld','fill-opacity':.35,'stroke-width':3},g);
tx(g,14,262,'1通目を開封','B','start');tx(g,242,38,'2通目を開封','B','start');
tx(g,242,92,'延べ2000通中','s','start');S.n=tx(g,242,113,'','b','start');S.p=tx(g,242,142,'','h','start');
S.r=el('g',{},g);tx(S.r,242,192,'2通とも開封','D b','start');S.r2=tx(S.r,242,220,'','D h','start');
// 場面3〜5：横＝2通ともの割合、縦＝1通だけの割合（%）
var X=S.X=function(v){return 24+104*v},Y=S.Y=function(v){return 172-11.2*(v-12)},f=S.f=el('g',{},svg);
el('path',{d:'M24,38V172H344','class':'li',fill:'none','stroke-width':1.2},f);el('line',{x1:24,x2:344,y1:270,y2:270,'class':'li','stroke-width':1.5},f);
[0,1,2,3].forEach(function(v){tx(f,X(v),287,v+'%','s')});tx(f,24,29,'↑ 1通だけの割合','s','start');S.n1=tx(f,344,165,'1点＝1000人の調査1回（150回分）','s','end');tx(f,29,167,'12%','s','start');tx(f,29,Y(20)+4,'20%','s','start');S.xl=tx(f,346,262,'2通ともの割合 →','s','end');
var M=function(v){return 200*(Math.sqrt(v/100)-v/100)};
S.tr=el('path',{'class':'li',fill:'none','stroke-width':1,'stroke-opacity':.35},f);
el('path',{d:H.curve(function(x){return Y(M((x-24)/104))},X(.42),X(1.72),50),'class':'ld',fill:'none','stroke-width':3},f);
S.cl=el('g',{},f);tx(S.cl,214,38,'独立で p が共通なら','D b','start');tx(S.cl,214,57,'この曲線の上','D b','start');
// 1000人の実験を150回：[2通とも%, 1通だけ%]
// 計算ずみ。1回を5桁で「2通とも（2桁）・1通だけ（3桁）」
function sim(q){var o=[];for(var i=0;i<q.length;i+=5){var a=+q.substr(i,2),b=+q.substr(i+2,3),h=(a+b/2)/1000;o.push([a/10,b/10,100*h*h,200*h*(1-h)])}return o}
S.s3=sim('101761517906182141901116810164071980919607169131621316305176121701117804188122010918010178082081419014178131791019805179081660917205188101641819008182131921319910195091941319015182161620917914162111720917211190121980919012186071640519311174101751117011182091900618807190131851117414174101821318606163062101120010178122061117213170091891018509174061670918008185101772017703195141831017508180131681118511159101971317010182081930717414197111741119607185091581416711177081761017207174091741417607154061751017413193121670419417178111601517906171091921219806183111950917812172041891018316170111851119112162131680718814185131920815611170121811119306163072071017407190081770917106180071931019509182111560918006173151721517605155051691116008174041701117608188'); // 確率 0.01, 0.18
S.s4=sim('191521714510165171462117219161231741714818153241641613723159151732517024156131722415719162231601915819156131571415014169201692117526170161712817820167131481315510175181661918117146171671715311174141642017020148211561916522147121831917223175231581815724174151542017313149121561615722161121742415914175261442016820153141681316013167171571915115159171722215313157211822116422173221681917522184171682217115160191491315513163181741814218182191621618823172201681916617175241622415115179151761717521161151751816518172131541817417160131582217511174181701917025162131692014121158231501616115153161521814217163161481413915185171581716318167151902116013204221621514713149151631515918172211682316616168181781916018157171762316518153231531616219173241591516422161'); // Beta(1,9)：確率 1/55, 9/55

S.cs=S.s3.map(function(){return el('circle',{r:3,'fill-opacity':.6},f)});
S.ha=el('path',{'class':'fa','fill-opacity':.6},f);S.hd=el('path',{'class':'fd','fill-opacity':.6},f);S.hg=el('path',{'class':'fa','fill-opacity':.28},f);
S.sd=tx(f,346,216,'','h','end');S.st=tx(f,346,193,'推定値の標準誤差','s','end');
S.tv=el('g',{},f);el('line',{x1:X(100/55),x2:X(100/55),y1:66,y2:270,'class':'li','stroke-width':2.5,'stroke-dasharray':'6 4'},S.tv);tx(S.tv,X(100/55)+9,216,'本当は 1.8%','h','start');
S.es=tx(f,X(1),190,'推定 1.0%','D b');S.tt=tx(f,346,38,'平均10%、人により違う','s','end');
S.e=el('g',{},f);tx(S.e,346,204,'数える 0.31pt','A b','end');tx(S.e,346,230,'寄せる 0.13pt','D h','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,i;
op(S.q,1-s(t,13.2,13.6));op(S.t1,s(t,1.2,1.8)*(1-s(t,4.9,5.3)));op(S.t2,s(t,2.6,3.2)*(1-s(t,4.9,5.3)));
var z=s(t,5.2,6.6),P=['','',''],n=Math.round(1000*Math.min(1,t/1.1+.05));
if(t<13.7)for(i=0;i<1000;i++){var d=S.dots[i];if(i<n)P[d[0]]+='M'+(d[1]+(d[3]-d[1])*z).toFixed(1)+','+(d[2]+(d[4]-d[2])*z).toFixed(1)+'h.01'}
S.pp.forEach(function(e,k){e.setAttribute('d',P[k]||'M0,0')});
op(S.g,H.io(t,6.4,6.9,13.1,13.5));var k=s(t,7.4,10),o=Math.round(200*k),w=S.L*.1*k;
S.v.setAttribute('width',w);S.h.setAttribute('height',w);S.c.setAttribute('width',w);S.c.setAttribute('height',w);
S.n.textContent='開封 '+o+'通';S.p.textContent='p = '+(o/20).toFixed(1)+'%';S.r2.textContent='p² = '+(o*o/40000).toFixed(1)+'%';op(S.r,s(t,8.2,8.8));
// 点の雲を、同じ p のまま曲線の上へ寄せる
op(S.f,H.io(t,13.6,14.1,29.2,29.6)+s(t,29.7,30.2));
var c4=t>=22.4&&t<29.6,c5=t>=29.6,D=c4?S.s4:S.s3,on=c4?s(t,22.6,23.1):1,m=c5?1:c4?s(t,25,26.8):s(t,17.9,20.2),N=c5||c4?150:Math.round(150*s(t,14.1,16.6)),sw=t<22.6&&t>22?1-s(t,22.1,22.4):on;
var B={},G={},T='',q=0,a=0;
S.cs.forEach(function(e,i){var v=D[i],x=v[0]+(v[2]-v[0])*m,y=v[1]+(v[3]-v[1])*m;e.setAttribute('cx',X(x).toFixed(1));e.setAttribute('cy',Y(y).toFixed(1));e.setAttribute('class',m>.5?'fd':'fa');op(e,i<N?sw:0);
if(i<N){var b=Math.round(x*10);B[b]=(B[b]||0)+1;b=Math.round(v[0]*10);G[b]=(G[b]||0)+1;a+=x;q+=x*x;if(m>0)T+='M'+X(v[0]).toFixed(1)+','+Y(v[1]).toFixed(1)+'L'+X(x).toFixed(1)+','+Y(y).toFixed(1)}});
function bars(B){var d='';for(var b in B)d+='M'+(X(b/10)-4.7).toFixed(1)+',270v'+(-1.55*B[b]).toFixed(1)+'h9.4V270z';return d||'M0,0'}
var h=bars(B);S.ha.setAttribute('d',h);S.hd.setAttribute('d',h);S.hg.setAttribute('d',bars(G));S.tr.setAttribute('d',T||'M0,0');
op(S.ha,(m>.5?0:1)*sw);op(S.hd,(m>.5?1:0)*sw);op(S.hg,s(m,.55,.9)*sw);op(S.tr,c5?.8:(1-s(m,.85,1)*.6)*sw);
var sd=N>1?Math.sqrt(Math.max(0,q/N-a*a/N/N)*N/(N-1)):0;S.sd.textContent=sd.toFixed(2)+'pt';S.sd.setAttribute('class',m>.5?'D h':'A h');
var on3=c4||c5?0:s(t,15,15.5)*(1-s(t,22.1,22.4));op(S.sd,on3);op(S.st,on3);op(S.n1,c4||c5?0:s(t,14.1,14.6)*(1-s(t,22.1,22.4)));op(S.xl,1-H.io(t,22.1,22.4,29.3,29.6));op(S.cl,c4?0:c5?1:s(t,16.6,17.1)*(1-s(t,22.1,22.4)));
op(S.tv,c4?s(t,23.2,23.7):0);op(S.tt,c4?s(t,22.8,23.3):0);op(S.es,c4?s(t,26.8,27.3):0);op(S.e,c5?s(t,30.2,30.8):0)}});
/* aria: 約34秒のアニメーション。1日ぶんの人と9日ぶんの人が混ざるとき、合計÷合計と率の平均のどちらが正確かを、2つの山の幅で比べる。ノイズが日ごとに独立なら合計÷合計の山が細く、人ごとのくせなら率の平均の山が細い。9日ぶんのログの重みが9倍か1倍かで優劣が入れ替わる。 */
Teaser.start({day:115,bounds:[0,5.2,14.5,22.5,29.5,34],gate:4.8,
captions:[
'1日あたりの注文数を知りたい。ログが1日の人と9日の人がいる。<span class="A">合計÷合計</span>と<span class="D">率の平均</span>、正しいのは？',
'率が全員同じなら、<b>どちらも真ん中は正しい</b>。細いほうが正確で、勝者は<b>ノイズの種類</b>で入れ替わる。',
'ノイズが<b>日ごとに独立</b>なら、日数が増えるほど細い。<b>人ごとのくせ</b>なら、何日見ても同じ。',
'よく使う人ほど率が高いなら、測るものが違う。<span class="D">1人あたり</span>か<span class="A" style="white-space:nowrap">1日あたり</span>か、知りたい量で選ぶ。',
'9日ぶんの重みは9倍か、1倍か。<b>決めるのは、ノイズについての仮定</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 中心 cx・標準偏差 sd・高さ h の正規の山（基線 y、h が負なら下向き）
S.bell=function(cx,y,sd,h){return H.curve(function(x){return y-h*Math.exp(-Math.pow((x-cx)/sd,2)/2)},cx-Math.min(160,3.6*sd),cx+Math.min(160,3.6*sd),60)+'V'+y+'H'+(cx-Math.min(160,3.6*sd))};
function man(p,x,y){el('circle',{cx:x,cy:y,r:6,'class':'fb'},p);el('path',{d:'M'+(x-9)+','+(y+20)+'a9,12 0 0 1 18,0z','class':'fb'},p)}
// 場面1：2人だけの例
var q=S.q=el('g',{},svg);S.day=[];
[[44,1,[1]],[104,9,[0,1,0,0,1,0,0,1,0]]].forEach(function(r){man(q,24,r[0]);tx(q,346,r[0]+13,r[1]+'日で '+(r[1]==1?1:3)+'件','b','end');
 r[2].forEach(function(v,k){var g=el('g',{},q),x=46+23*k;el('rect',{x:x,y:r[0]-4,width:20,height:24,rx:3,style:'fill:var(--line)'},g);if(v)el('circle',{cx:x+10,cy:r[0]+8,r:5.5,'class':'fb'},g);S.day.push(g)})});
S.w=[[186,'A','合計 ÷ 合計','4件 ÷ 10日','0.40'],[246,'D','率の平均','(1/1 ＋ 3/9) ÷ 2','0.67']].map(function(r){var g=el('g',{},q);
 tx(g,14,r[0],r[2],r[1]+' b','start');tx(g,14,r[0]+21,r[3],'','start');tx(g,346,r[0]+13,r[4]+'件/日',r[1]+' h','end');return g});
tx(q,14,24,'2人だけの例（丸＝注文1件）','s','start');
// 場面2：向かい合う2つの山。分散は σ²Σx^(2-2a+b)/(Σx^(2-a))²（1日50人、9日50人、σ=1）
var g=S.g=el('g',{},svg);S.V=function(a,b){return (50+50*Math.pow(9,2-2*a+b))/Math.pow(50+50*Math.pow(9,2-a),2)};
S.up=el('path',{'class':'fa la','fill-opacity':.25,'stroke-width':3},g);S.dn=el('path',{'class':'fd ld','fill-opacity':.25,'stroke-width':3},g);
el('line',{x1:14,x2:346,y1:128,y2:128,'class':'li','stroke-width':1.5},g);
el('line',{x1:180,x2:180,y1:20,y2:236,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
tx(g,14,34,'合計 ÷ 合計','A b','start');tx(g,14,222,'率の平均','D b','start');tx(g,346,34,'本当の値＝中央の線','s','end');
S.na=tx(g,14,79,'','A h','start');S.nd=tx(g,14,197,'','D h','start');S.sa=tx(g,14,55,'分散は下の','s','start');S.sd=tx(g,14,173,'分散は上の','s','start');
S.kn=el('g',{},g);el('line',{x1:60,x2:300,y1:260,y2:260,style:'stroke:var(--line)','stroke-width':8,'stroke-linecap':'round'},S.kn);S.k=el('circle',{cy:260,r:9,style:'fill:var(--sub)'},S.kn);
S.k0=tx(S.kn,14,289,'ノイズが日ごとに独立','b','start');S.k1=tx(S.kn,346,289,'人ごとのくせ','b','end');
// 場面3：ログが1日→9日に増えたとき、1人の率のぶれ
var c=S.c=el('g',{},svg);S.cell=[];
for(i=0;i<9;i++)S.cell.push(el('rect',{x:14+18*i,y:18,width:15,height:17,rx:3,'class':'fb'},c));S.dl=tx(c,186,33,'','B h','start');
S.pn=[[140,'日ごとに独立',0],[262,'人ごとのくせ',1]].map(function(r){var o={y:r[0],k:r[2]};
 el('path',{d:S.bell(130,r[0],34,30),'class':'li',fill:'none','stroke-width':1.8,'stroke-dasharray':'5 4'},c);o.p=el('path',{'class':'fb lb','fill-opacity':.25,'stroke-width':3},c);
 el('line',{x1:14,x2:246,y1:r[0],y2:r[0],'class':'li','stroke-width':1.5},c);tx(c,14,r[0]+20,r[1],'b','start');o.t=tx(c,346,r[0]-14,'','h','end');tx(c,346,r[0]-38,'この人の重み','s','end');return o});
S.ref=tx(c,246,66,'点線＝1日ぶん','s','end');
// 場面4：重さのつり合い（1日の人は率0.2、9日の人は率0.6）
var b=S.b=el('g',{},svg),X=S.X=function(v){return 24+390*v};
S.m=[];for(i=0;i<10;i++){var u=el('rect',{x:X(i?.6:.2)-22,y:i?186-14*i:172,width:44,height:13,rx:2,'class':'fb','fill-opacity':.75},b);S.m.push(u)}
el('rect',{x:14,y:186,width:332,height:5,rx:2,style:'fill:var(--sub)'},b);
tx(b,X(.2),164,'1日の人 率0.2','B b');S.b9=tx(b,X(.6),0,'9日の人 率0.6','B b');
S.f=el('path',{},b);S.fn=tx(b,0,252,'','h');S.fl=tx(b,0,276,'','b');tx(b,14,28,'つり合う位置 ＝ 平均（数値は例）','b','start');S.bw=tx(b,14,50,'','s','start');
// 場面5
var e=S.e=el('g',{},svg);el('line',{x1:180,x2:180,y1:24,y2:280,style:'stroke:var(--line)','stroke-width':2},e);S.z=[];
[[90,'日ごとに独立',9,'合計 ÷ 合計','A'],[270,'人ごとのくせ',1,'率の平均','D']].forEach(function(r){tx(e,r[0],36,r[1],'b');
 [[-34,1,'1日の人'],[34,r[2],'9日の人']].forEach(function(m){for(var k=0;k<m[1];k++){var a=el('rect',{x:r[0]+m[0]-22,y:192-15*k,width:44,height:13,rx:2,'class':'fb','fill-opacity':.75},e);if(k)S.z.push(a)}tx(e,r[0]+m[0],224,m[2],'s')});
 el('line',{x1:r[0]-72,x2:r[0]+72,y1:207,y2:207,'class':'li','stroke-width':1.5},e);tx(e,r[0],250,'重み 1 : '+r[2],'b');tx(e,r[0],280,r[3],r[4]+' h')});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i;
op(S.q,1-s(t,5.1,5.5));S.day.forEach(function(g,k){op(g,s(t,.3+.15*k,.6+.15*k))});op(S.w[0],s(t,2.1,2.6));op(S.w[1],s(t,2.9,3.4));
// ノイズのつまみ b=1→2
op(S.g,H.io(t,5.5,6,14.2,14.6));var b=1+s(t,9,12.4),va=S.V(1,b),vd=S.V(2,b),gr=s(t,5.9,7.2),px=460;
function bell(v,d){var sd=px*Math.sqrt(v),h=2050/sd*gr*d;return S.bell(180,128,sd,h)}
S.up.setAttribute('d',bell(va,1));S.dn.setAttribute('d',bell(vd,-1));S.k.setAttribute('cx',60+240*(b-1));op(S.kn,s(t,6.8,7.4));
var r=vd/va,big=r>1;S.nd.textContent=r.toFixed(1)+'倍';S.na.textContent=(1/r).toFixed(1)+'倍';
var v=s(t,7.4,7.9);op(S.nd,big?v*s(r,1,1.15):0);op(S.sd,big?v*s(r,1,1.15):0);op(S.na,!big?s(1/r,1,1.15):0);op(S.sa,!big?s(1/r,1,1.15):0);
op(S.k0,1-.6*s(b,1.3,1.8));op(S.k1,.4+.6*s(b,1.3,1.8));
// 日数 1→9
op(S.c,H.io(t,14.6,15.1,22.2,22.6));var d=1+8*s(t,16,19.4),n=Math.floor(d+1e-6);
S.cell.forEach(function(c,i){op(c,i<n?1:.18)});S.dl.textContent=n+'日ぶん';
S.pn.forEach(function(o){var w=o.k?1:Math.sqrt(1/d);o.p.setAttribute('d',S.bell(130,o.y,34*w,30/w));o.t.textContent=(o.k?1:n)+'倍'});
// 重さのつり合い
op(S.b,H.io(t,22.6,23.1,29.2,29.6));var w=1+8*s(t,25,27.6),m=(.2+.6*w)/(1+w),x=S.X(m),f=w>5;
S.m.forEach(function(e,i){if(i)op(e,Math.max(0,Math.min(1,w-i+1))*.999)});S.b9.setAttribute('y',(178-14*w).toFixed(1));
S.f.setAttribute('d','M'+x.toFixed(1)+',192l-13,22h26z');S.f.setAttribute('class',f?'fa':'fd');
S.fn.setAttribute('x',x);S.fl.setAttribute('x',Math.min(x,270));S.fn.textContent=m.toFixed(2);S.fn.setAttribute('class',f?'A h':'D h');S.fl.setAttribute('class',f?'A b':'D b');
S.fl.textContent=w<1.01?'率の平均（1人あたり）':w>8.99?'合計÷合計（1日あたり）':'';S.bw.textContent='重み 1 : '+Math.floor(w+1e-6);
op(S.e,s(t,29.6,30.1));S.z.forEach(function(e,i){op(e,s(t,30.2+.12*i,30.5+.12*i))})}});
