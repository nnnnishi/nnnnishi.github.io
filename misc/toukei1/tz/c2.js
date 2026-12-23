/* aria: 約34秒のアニメーション。1000本のテストを左から調べると、有意になったものだけが下の箱に落ちる。効く施策の80本だけでなく、効かない施策の45本も落ちてきて、本物の割合は100%から64%まで下がる。もう一度テストすると97%に上がる。 */
Teaser.start({day:18,bounds:[0,5.4,15.4,22.6,29.6,34],gate:5,
captions:[
'試す施策のうち、<span class="A">本当に効く</span>のは1割。A/Bテストで「有意」と出た。本当に効いている確率は？',
'有意になったものだけを下に集める。<span class="A">本物</span>に<span class="D">まぐれ</span>が混ざり、本物は<b>64%</b>まで下がる。',
'<span class="A">効く施策</span>は8割が有意でも、幅が狭い。効かない施策の<span class="D">まぐれ</span>は5%でも、幅が9倍ある。',
'有意の125本を、もう一度テストする。<span class="D">まぐれ</span>はほとんど続かず、<span class="A">本物</span>は<b><span style="white-space:nowrap">約97%</span></b>になる。',
'同じ<span class="A">80本</span>でも、割る相手が違う。知りたいのは、「<b>有意だった中で</b>」の割合。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,r=H.rng(18),P=6.8,F=S.F=function(i){return[13.4+P*Math.floor(i/20),41.4+P*(i%20)]},
B=S.B=function(k,y){return[16.8+13.6*Math.floor(k/5),y+13.6*(k%5)]};
function pick(a,b,n){var v=[],i,j,q;for(i=a;i<b;i++)v.push(i);for(i=0;i<n;i++){j=i+Math.floor(r()*(v.length-i));q=v[i];v[i]=v[j];v[j]=q}return v.slice(0,n).sort(function(x,y){return x-y})}
function dots(p,l,c){return el('path',{d:l.map(function(i){var q=F(i);return'M'+q[0].toFixed(1)+','+q[1].toFixed(1)+'h.01'}).join(''),'class':c,fill:'none','stroke-width':4.8,'stroke-linecap':'round'},p)}
var sg=pick(0,100,80).concat(pick(100,1000,45)),on={},a=[],b=[];sg.forEach(function(i){on[i]=1});
for(i=0;i<1000;i++)if(!on[i])(i<100?a:b).push(i);
// 上：1000本。下：有意だけの箱
var f=S.f=el('g',{},svg);S.na=dots(f,a,'la');S.nb=dots(f,b,'li');S.nb.setAttribute('stroke-opacity',.35);
S.h=el('g',{},svg);S.h1=dots(S.h,sg.slice(0,80),'la');S.h2=dots(S.h,sg.slice(80),'ld');
S.t0=el('g',{},f);tx(S.t0,10,28,'効く 100本','A b','start');tx(S.t0,350,28,'効かない 900本','','end');
S.q=el('g',{},svg);tx(S.q,180,214,'「有意」が本物である確率は？','b');tx(S.q,180,246,'95%？　80%？　もっと低い？','');tx(S.q,180,280,'検出力80%、有意水準5%のテスト1000本','s');
S.bx=el('rect',{x:7,y:218,width:346,height:74,rx:6,fill:'none','class':'li','stroke-width':1.5},svg);
S.ln=el('line',{y1:36,y2:176,'class':'li','stroke-width':3},svg);
S.c=el('g',{},svg);S.dt=sg.map(function(i,k){return el('circle',{'class':k<80?'fa':'fd'},S.c)});
S.pos=sg.map(F);
S.go=sg.map(function(i){var c=Math.floor(i/20);return c<5?6.6+.3*c:8.3+.1*(c-5)});
// 2回目：本物64本、まぐれ2本が残る
var s1=pick(0,80,64),s2=pick(80,125,2),R={};s1.concat(s2).forEach(function(i,k){R[i]=k});S.R=R;
S.n1=tx(svg,10,204,'','b','start');S.n2=tx(svg,350,206,'','A h','end');
S.r=el('g',{},svg);tx(S.r,10,30,'1回目に有意：125本','b','start');tx(S.r,350,30,'2回目のテスト →','s','end');
S.e=el('g',{},svg);tx(S.e,10,28,'効く100本のうち 80本が有意','A b','start');tx(S.e,350,30,'80%','h','end');tx(S.e,10,204,'有意125本のうち 80本が本物','A b','start');
// 場面3：面積。幅＝施策の割合、高さ＝有意になる割合
var g=S.g=el('g',{},svg);
el('rect',{x:40,y:40,width:30,height:160,'class':'fa','fill-opacity':.14},g);el('rect',{x:70,y:40,width:270,height:160,style:'fill:var(--line)','fill-opacity':.5},g);
S.ga=el('rect',{'class':'fa'},g);S.gb=el('rect',{'class':'fd'},g);S.oa=el('rect',{x:40,y:72,width:30,height:128,'class':'fa','fill-opacity':.3},g);S.ob=el('rect',{x:70,y:192,width:270,height:8,'class':'fd','fill-opacity':.3},g);
el('line',{x1:40,x2:340,y1:200,y2:200,'class':'li','stroke-width':1.5},g);
tx(g,55,28,'効く 1割','A b');tx(g,205,28,'効かない 9割','');tx(g,78,77,'80%が有意','A b','start');S.g5=tx(g,205,182,'5%が有意','D b');
S.gt=el('g',{},g);tx(S.gt,180,224,'有意になった面積だけを並べ直す','s');tx(S.gt,136,284,'本物 64%','A h');tx(S.gt,286,284,'まぐれ 36%','D b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,fin=t>29.6,re=t>22.6&&!fin,k,n=0,m=0,i5=s(t,30,30.5);
op(S.f,H.io(t,0,.7,15.2,15.6)+i5);op(S.t0,fin?0:1);op(S.q,H.io(t,1.4,2,5.3,5.7));
op(S.h,i5);op(S.na,fin?.3:1-.7*s(t,8,8.6));
op(S.bx,H.io(t,5.8,6.3,15.2,15.6)+H.io(t,22.9,23.4,29.4,29.8)+i5);
var x=t<8.1?10+34*Math.max(0,Math.min(1,(t-6.6)/1.5)):44+306*Math.min(1,(t-8.3>0?t-8.3:0)/4.5),z=24.4,W=3;
if(re)x=10+340*Math.max(0,Math.min(1,(t-z)/W));
S.ln.setAttribute('x1',x);S.ln.setAttribute('x2',x);S.ln.setAttribute('y1',re?40:36);S.ln.setAttribute('y2',re?122:176);
op(S.ln,re?H.io(t,24,24.3,27.4,27.7):H.io(t,6.2,6.5,12.8,13.2));
op(S.c,fin?i5:re?H.io(t,22.9,23.4,29.4,29.8):H.io(t,0,.7,15.2,15.6));
S.dt.forEach(function(e,i){var a,b,u,r,o=1,c=i<80?'fa':'fd';
if(fin){a=S.B(i,227.8);b=a;u=1;r=5}
else if(re){a=S.B(i,54);k=S.R[i];b=k==null?a:S.B(k,227.8);u=z+W*(a[0]-10)/340;u=s(t,u,u+.7);r=5;if(k==null)o=1-.82*u;else if(u>.98)i<80?n++:m++}
else{a=S.pos[i];b=S.B(i,227.8);u=s(t,S.go[i],S.go[i]+.7);r=2.4+2.6*u;if(u>.98)i<80?n++:m++;if(i>79&&u===0){c='';o=.35}}
e.setAttribute('cx',(a[0]+(b[0]-a[0])*u).toFixed(1));e.setAttribute('cy',(a[1]+(b[1]-a[1])*u).toFixed(1));e.setAttribute('r',r);op(e,o);e.setAttribute('class',c);e.setAttribute('style',c?'':'fill:var(--sub)')});
k=n+m;S.n1.textContent='有意 '+k+'本のうち、本物 '+n+'本';S.n2.textContent=fin?'64%':(k?Math.round(100*n/k):100)+'%';
if(re)S.n1.textContent='2回とも有意 '+k+'本のうち、本物 '+n+'本';
var v=re?H.io(t,25.4,25.8,29.4,29.8):H.io(t,7.3,7.7,15.2,15.6);op(S.n1,v);op(S.n2,fin?i5:v);
op(S.r,H.io(t,22.9,23.4,29.4,29.8));op(S.e,i5);
// 面積を保ったまま、高さ20の帯に並べ直す
op(S.g,H.io(t,15.6,16.1,22.3,22.8));var g1=s(t,16.2,17),g2=s(t,17,17.8),q=s(t,18.6,20.4);
function R(e,A,x0,x1,h0,g){var h=h0+(20-h0)*q,y=(200-h0)+(240-200+h0)*q;e.setAttribute('x',x0+(x1-x0)*q);e.setAttribute('width',A/h);e.setAttribute('height',h*g);e.setAttribute('y',y+h*(1-g))}
R(S.ga,3840,40,30,128,g1);R(S.gb,2160,70,222,8,g2);op(S.oa,q>0?1:0);op(S.ob,q>0?1:0);op(S.g5,g2);op(S.gt,s(t,20.2,20.8))}});
/* aria: 約34秒のアニメーション。PCでもスマホでもBのCVRがAより高い。ところが訪問者数を重さにして合わせると、Aは8.4%、Bは4.2%で逆転する。PCの割合を同じ50%に揃えて比べると、Bが上に戻る。 */
Teaser.start({day:19,bounds:[0,5.4,15.4,22.8,29.8,34.3],gate:5,
captions:[
'新案<span class="B">B</span>のCVRは、スマホでもPCでも現行<span class="A">A</span>より高い。では、全体のCVRも必ずBが上？',
'丸の大きさは訪問者数。1つに合わせると大きい丸に引かれ、<span class="A" style="white-space:nowrap">A 8.4%</span>、<span class="B" style="white-space:nowrap">B 4.2%</span>と<b>逆転</b>する。',
'横軸はPCの割合。Bの線は<b>どこでも上</b>。離れた位置で比べていただけで、揃えるとBが上に戻る。',
'訪問者を<b>ランダムに振り分ける</b>と、人数が増えるほど、2つの点は同じ横位置に揃っていく。',
'全体の数字は、<b>案の実力</b>と<b>客層の違い</b>が混ざったもの。全勝でも、合計では負けることがある。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,X=S.X=function(v){return 38+26.5*v};
// 丸の図：横が CVR。大きさ（面積）が訪問者数
var g=S.g=el('g',{},svg);
el('path',{d:'M38,250H350','class':'li',fill:'none','stroke-width':1.5},g);
[0,5,10].forEach(function(v){el('line',{x1:X(v),x2:X(v),y1:246,y2:254,'class':'li','stroke-width':1.5},g);tx(g,X(v),269,v+'%','s')});S.ax=tx(g,350,269,'CVR','s','end');
S.top=el('g',{},g);tx(S.top,X(2.25),32,'スマホ','b');tx(S.top,X(10.5),32,'PC','b');
S.win=el('g',{},g);tx(S.win,X(2.25),151,'Bの勝ち','B b');tx(S.win,X(10.5),151,'Bの勝ち','B b');
tx(g,8,109,'A','A h','start');tx(g,8,197,'B','B h','start');
S.b=[[2,200,'a',102],[10,800,'a',102],[2.5,800,'b',190],[11,200,'b',190]].map(function(d,i){var o={v:d[0],n:d[1],y:d[3],m:d[2]==='a'?8.4:4.2},c=d[2],up=c==='a';
o.gh=el('circle',{cx:X(o.v),cy:o.y,r:24*Math.sqrt(o.n/800),'class':'l'+c,fill:'none','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
o.c=el('circle',{cy:o.y,'class':'f'+c+' l'+c,'fill-opacity':.45,'stroke-width':1.5},g);
o.t=tx(g,X(o.v),o.y+(up?-(o.n>500?32:20):(o.n>500?42:30)),o.v+'%',up?'A b':'B b');o.k=tx(g,X(o.v),o.y+5,o.n+'人',o.n>500?'':'s');
if(o.n<500){o.k.setAttribute('x',X(o.v)+(i?-17:17));o.k.setAttribute('text-anchor',i?'end':'start')}return o});
S.m=[['a',8.4,102,'A'],['b',4.2,190,'B']].map(function(d){var o=el('g',{},g);el('circle',{cx:X(d[1]),cy:d[2],r:24*Math.sqrt(1.25),'class':'f'+d[0]},o);tx(o,X(d[1])+(d[0]==='a'?-36:36),d[2]+8,'全体 '+d[1]+'%',d[3]+' h',d[0]==='a'?'end':'start');return o});
S.ask=tx(g,180,292,'合計した全体でも、必ずBの勝ち？','b');S.fl=tx(g,180,292,'合計するとAが上（どちらも1000人）','b');
S.en=tx(g,180,292,'差 −4.2pt ＝ CVRの差 ＋0.6 と 客層の差 −4.8','b');
// 直線の図：横が PC の割合
var p=S.p=el('g',{},svg),U=S.U=function(u){return 48+264*u},V=S.V=function(v){return 236-16.5*v};
el('path',{d:'M48,40V236H326','class':'li',fill:'none','stroke-width':1.5},p);tx(p,8,28,'全体のCVR','s','start');
tx(p,180,276,'訪問者のうちPCの割合','s');tx(p,48,254,'0%','s');tx(p,312,254,'100%','s');
el('line',{x1:U(0),y1:V(2),x2:U(1),y2:V(10),'class':'la','stroke-width':3,'stroke-opacity':.6},p);el('line',{x1:U(0),y1:V(2.5),x2:U(1),y2:V(11),'class':'lb','stroke-width':3,'stroke-opacity':.6},p);
tx(p,320,V(10)+9,'A','A b','start');tx(p,320,V(11)+2,'B','B b','start');
S.pt=[['a','A'],['b','B']].map(function(d,i){var o={};o.l=el('line',{'class':'l'+d[0],'stroke-width':2,'stroke-dasharray':'4 4'},p);o.c=el('circle',{r:8,'class':'f'+d[0]},p);o.u=tx(p,0,254,'',d[1]+' b');o.n=tx(p,62,62+28*i,'',d[1]+' h','start');return o});
S.eq=tx(p,U(.5),254,'どちらも50%','b');S.up=tx(p,164,76,'','b','start');S.nt=el('g',{},p);S.nn=tx(S.nt,350,28,'','b','end');
S.no=tx(p,180,296,'来る人の半分がPC。成約の偶然は省いて表示','s');
// ランダム割付：2000人（半分がPC）を A と B に分けたときの PC の割合
var r=H.rng(2000),c=[[0,0],[0,0]],i,k,q;S.sh=[];for(i=0;i<2000;i++){k=r()<.5?0:1;q=r()<.5?1:0;c[k][0]++;c[k][1]+=q;S.sh.push([c[0][1]/Math.max(1,c[0][0]),c[1][1]/Math.max(1,c[1][0])])}
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,fin=t>29.8,i5=s(t,30.1,30.6);
op(S.g,(1-s(t,15.2,15.6))+i5);op(S.p,H.io(t,15.6,16.1,29.4,29.9));
var g=fin?1:s(t,5.9,7.1),kA=fin?1:s(t,8.4,10),kB=fin?1:s(t,10.6,12.2);
S.b.forEach(function(o,i){var a=[1.1,2.4,1.4,2.7][i],k=i<2?kA:kB,R=24*Math.sqrt(o.n/800),v=o.v+(o.m-o.v)*k;
o.c.setAttribute('cx',X(v));o.c.setAttribute('r',(9+(R-9)*g).toFixed(1));op(o.c,fin?0:s(t,a,a+.4)*(k>.99?0:1));op(o.gh,k>0?1:0);op(o.t,fin?1:s(t,a+.1,a+.5));op(o.k,fin?0:s(t,6.8,7.3)*(1-s(k,0,.15)))});
op(S.m[0],fin?1:s(t,9.8,10.2));op(S.m[1],fin?1:s(t,12,12.4));
op(S.win,fin?1:H.io(t,2.9,3.3,8.2,8.6));op(S.ask,H.io(t,3.5,4,5.3,5.7));op(S.fl,fin?0:s(t,12.6,13.1));op(S.en,s(t,31,31.6));op(S.top,1);
// 点を線の上で動かす
var k=s(t,17.4,20.2),ua=.8-.3*k,ub=.2+.3*k,rn=t>22.8,n=0;
if(rn){n=Math.round(20*Math.pow(100,s(t,24.2,28)));var j=s(t,23,23.8),z=S.sh[n-1];ua=.5+(z[0]-.5)*j;ub=.5+(z[1]-.5)*j}
[[ua,2+8*ua],[ub,2.5+8.5*ub]].forEach(function(q,i){var o=S.pt[i],x=S.U(q[0]),y=S.V(q[1]);o.c.setAttribute('cx',x);o.c.setAttribute('cy',y);
['x1','x2'].forEach(function(a){o.l.setAttribute(a,x)});o.l.setAttribute('y1',y);o.l.setAttribute('y2',236);
o.u.setAttribute('x',x);o.u.textContent=Math.round(100*q[0])+'%';op(o.u,1-s(1-Math.abs(ua-ub),.86,.9));o.n.textContent='ABAB'[i]+' '+q[1].toFixed(q[1]===6.75?2:1)+'%'});
op(S.eq,rn?s(t,28.1,28.5):s(k,.97,1));op(S.no,rn?s(t,23,23.5):0);
S.nn.textContent='振り分けた人数 '+n+'人';op(S.nt,rn?s(t,23.4,23.9):0);
var d=2.5+8.5*ub-2-8*ua;S.up.textContent=d>0?'← Bが上':'← Aが上';op(S.up,1)}});
/* aria: 約34秒のアニメーション。初めて来る日の分布から最初の3日を切り落とし、残りを左へずらして高さを揃えると、1日目からの形にぴったり重なる。3日待っても、残りの平均は5日のまま。 */
Teaser.start({day:20,bounds:[0,5.4,15.6,22.8,30,34.2],gate:5,
captions:[
'毎日、確率1/5で来る人。平均5日で来るはずが、もう3日来ていない。来るまで、<span class="D">あと平均何日</span>？',
'来なかった3日を切り落とし、<span class="D">残り</span>の合計を100%に戻す。<span class="A">1日目からの形</span>と同じだから、<b>あと平均5日</b>。',
'「そろそろ当たる」のは、引くと減るくじ。毎日やり直す抽選は、何日外れても<span class="D">1/5</span>のまま。',
'人によって来やすさが違えば別。<b>来にくい人</b>が残り、<span class="D">翌日来る確率</span>は30%から16%へ。',
'毎日の抽選が独立で、確率も同じなら、<b>待った日数は残り時間を教えない</b>。いつも<span class="D">1日目から</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,L=S.L=function(k){return 20+27*(k-1)},Q=S.Q=function(k){return 150*Math.pow(.8,k-1)};
function box(p,k){var g=el('g',{},p),x=L(k);el('rect',{x:x,y:192,width:22,height:28,rx:3,style:'fill:var(--line)'},g);el('path',{d:'M'+(x+6)+',201l10,10m0,-10l-10,10','class':'li',fill:'none','stroke-width':2.5,'stroke-linecap':'round'},g);return g}
// 場面1・5：来なかった3日
S.bx=[1,2,3].map(function(k){return box(svg,k)});
S.ax=el('g',{},svg);el('line',{x1:12,x2:348,y1:220,y2:220,'class':'li','stroke-width':1.5},S.ax);
var q=S.q=el('g',{},svg);S.q2=el('g',{},q);tx(S.q2,L(2)+11,240,'来なかった3日','');tx(S.q2,L(4)-3,62,'今日','b');el('line',{x1:L(4)-3,x2:L(4)-3,y1:70,y2:220,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},S.q2);
S.qa=[[2,'5−3で あと2日？'],[5,'あと5日？'],[6.2,'もっと？']].map(function(d,i){var o={a:H.arrow(q,'d'),n:27*d[0],y:96+36*i};o.t=tx(q,L(4)+6+o.n,o.y+5,d[1],'D b','start');return o});S.qq=tx(q,180,276,'毎日1/5の抽選。残りの平均は？','b');
// 場面2：分布を切ってずらす
var g=S.g=el('g',{},svg);S.ol=[];S.br=[];
for(k=1;k<=15;k++)S.br.push(el('rect',{width:22},g));
for(k=1;k<=12;k++)S.ol.push(el('rect',{x:L(k),y:220-Q(k),width:22,height:Q(k),'class':'la',fill:'none','stroke-width':2,'stroke-dasharray':'4 3'},g));
S.dx=[1,4,8,12].map(function(k){return tx(g,L(k)+11,237,k+'日目','s')});
S.dy=[1,5,9].map(function(k){return tx(g,L(k)+11,237,'＋'+k+'日','s')});
S.h1=tx(g,350,40,'初めて来る日の確率','b','end');S.h2=tx(g,350,64,'1日目からの形とぴったり同じ','A b','end');S.h3=tx(g,350,64,'来なかった3日を切り落とす','D b','end');S.h4=tx(g,350,64,'左へ3日ずらす','D b','end');S.h5=tx(g,350,64,'合計を100%に戻す','D b','end');
S.ma=el('g',{},g);el('path',{d:'M'+(L(5)+11)+',244l-8,13h16z','class':'fa'},S.ma);S.mt=tx(S.ma,L(5)+11,276,'平均 5日','A b');
S.md=el('g',{},g);S.mp=el('path',{'class':'fd'},S.md);S.mx=tx(S.md,0,278,'','D h');
// 場面3：引くと減るくじ と 毎日同じ輪
var w=S.w=el('g',{},svg);el('line',{x1:180,x2:180,y1:56,y2:270,'class':'li','stroke-width':1,'stroke-opacity':.5},w);
tx(w,92,72,'引くと減るくじ','b');tx(w,268,72,'毎日やり直す抽選','b');S.wd=tx(w,180,34,'','b');
S.cd=[0,1,2,3,4].map(function(i){var g=el('g',{},w),x=22+29*i;el('rect',{x:x,y:120,width:23,height:52,rx:4,'class':i===4?'fd':'',style:i===4?'':'fill:var(--line)'},g);return g});
S.wh=el('g',{},w);for(i=0;i<5;i++){var a=2*Math.PI*i/5,b=a+2*Math.PI/5;el('path',{d:'M0,0L'+(50*Math.sin(a)).toFixed(2)+','+(-50*Math.cos(a)).toFixed(2)+'A50,50 0 0 1 '+(50*Math.sin(b)).toFixed(2)+','+(-50*Math.cos(b)).toFixed(2)+'z','class':i?'':'fd',style:(i?'fill:var(--line);':'')+'stroke:var(--bg)','stroke-width':2.5},S.wh)}
el('path',{d:'M268,99l-8,-14h16z',style:'fill:var(--ink)'},w);
tx(w,92,226,'次に当たる確率','s');tx(w,268,226,'次に当たる確率','s');S.c1=tx(w,92,254,'','h');S.c2=tx(w,268,254,'1/5','D h');
// 場面4：来やすさの違う200人
var c=S.c=el('g',{},svg),r=H.rng(20);
S.gp=[[30,[50,25,12,13],'lb'],[200,[10,9,8,73],'']].map(function(d){var v=[],i,j,z,o=[],n=0;for(i=0;i<100;i++)v.push(i);for(i=99;i>0;i--){j=Math.floor(r()*(i+1));z=v[i];v[i]=v[j];v[j]=z}
d[1].forEach(function(m){o.push(el('path',{d:v.slice(n,n+m).map(function(i){return'M'+(d[0]+6.5+13*(i%10))+','+(82.5+13*Math.floor(i/10))+'h.01'}).join(''),'class':d[2],style:d[2]?'':'stroke:var(--ink)',fill:'none','stroke-width':9,'stroke-linecap':'round'},c));n+=m});return o});
tx(c,95,62,'毎日1/2で来る','B b');tx(c,265,62,'毎日1/10で来る','b');S.cd4=tx(c,180,30,'','b');S.n1=tx(c,95,226,'','B b');S.n2=tx(c,265,226,'','b');
tx(c,118,274,'翌日来る確率','D b','end');S.pr=tx(c,128,276,'','D h','start');S.pn=tx(c,350,274,'','s','end');
// 場面5
var e=S.e=el('g',{},svg);for(k=1;k<=9;k++)el('rect',{x:L(k+3),y:220-Q(k),width:22,height:Q(k),'class':'fd','fill-opacity':.55},e);
tx(e,L(2)+11,237,'来ない3日','s');tx(e,L(4)+4,237,'明日から','s','start');tx(e,350,60,'また1日目の形から','D b','end');
S.ea=H.arrow(e,'d');tx(e,(L(4)+L(8))/2+6,284,'あと平均5日','D h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,L=S.L,Q=S.Q,fin=t>30,i5=s(t,30.3,30.8),k;
S.bx.forEach(function(b,i){op(b,fin?i5:H.io(t,.5+.6*i,.8+.6*i,5.3,5.7))});
op(S.q,1-s(t,5.3,5.7));op(S.q2,s(t,2.2,2.6));op(S.qq,s(t,4,4.5));S.qa.forEach(function(o,i){k=s(t,2.5+.5*i,3+.5*i);o.a.set(98,o.y,98+o.n*k,o.y);op(o.a.g,k>0?1:0);op(o.t,s(k,.7,1))});
op(S.ax,(1-s(t,15.3,15.7))+i5);op(S.g,H.io(t,5.7,6.2,15.3,15.7));
var cut=s(t,8,8.8),sl=s(t,9.8,11.2),st=s(t,12,13.4),m=1+(1/.512-1)*st;
S.br.forEach(function(b,i){i++;var y=Q(i)*s(t,6+.06*i,6.6+.06*i)*(i>3?m:1),x=L(i)-(i>3?81*sl:0),old=i<4;
b.setAttribute('x',x.toFixed(1));b.setAttribute('height',y.toFixed(1));b.setAttribute('y',(220-y).toFixed(1));b.setAttribute('class',!old&&cut>.05?'fd':'fa');
op(b,(old?.5*(1-cut):.55)*(1-s(x,L(12)+2,L(13))))});
S.ol.forEach(function(o){op(o,cut)});
S.dx.forEach(function(e){op(e,1-s(t,9.6,10.1))});S.dy.forEach(function(e){op(e,s(t,10.9,11.4))});
op(S.h3,H.io(t,8,8.4,9.5,9.8));op(S.h4,H.io(t,9.8,10.1,11.4,11.7));op(S.h2,s(t,13.5,13.9));op(S.h5,H.io(t,11.8,12.2,13.2,13.5));
op(S.ma,H.io(t,6.9,7.3,8.8,9.2));
var mx=L(8)+11-81*sl;S.mp.setAttribute('d','M'+mx+',244l-9,14h18z');S.mx.setAttribute('x',mx);S.mx.textContent=sl<.5?'平均 8日目':'あと平均 5日';op(S.md,s(t,9,9.4));
// くじと輪
op(S.w,H.io(t,15.7,16.2,22.5,22.9));var d=[17.2,18.7,20.2],n=0,a=0;d.forEach(function(z,i){var u=s(t,z,z+1);if(u>.9)n++;a+=u*(360+72*(i%2?1:1.4));op(S.cd[i],1-.85*s(t,z+.4,z+.9));S.cd[i].setAttribute('transform','translate(0,'+(-22*s(t,z+.2,z+.9)).toFixed(1)+')')});
S.wh.setAttribute('transform','translate(268,150) rotate('+(100+a).toFixed(1)+')');S.wd.textContent='外れ '+n+'日';S.c1.textContent='1/'+(5-n);
// 個人差
op(S.c,H.io(t,22.9,23.4,29.7,30.1));k=0;var T=[24.4,25.6,26.8];T.forEach(function(z){if(t>z+.35)k++});
S.gp.forEach(function(o){o.forEach(function(e,i){op(e,i<3?1-.88*s(t,T[i],T[i]+.7):1)})});
S.cd4.textContent=k?k+'日来なかった人':'はじめの200人';S.n1.textContent='残り '+[100,50,25,13][k]+'人';S.n2.textContent='残り '+[100,90,81,73][k]+'人';
S.pr.textContent=['30%','24%','19%','16%'][k];S.pn.textContent=k===3?'残りの85%が来にくい人':'';
op(S.e,i5);S.ea.set(L(4)-3,256,L(4)-3+135*s(t,30.9,32),256)}});
/* aria: 約34秒のアニメーション。三角形に均一に散らばる点を縦に切ると、最初の来訪が遅いほど切り口が短くなり、最後の来訪の平均が0.55から0.90へ動く。ムラがなくても独立ではない。独立な2つの時刻を小さい順に並べ替えると、正方形が折り返されてこの三角形になる。 */
Teaser.start({day:21,bounds:[0,5.4,14.8,22,29.6,34.2],gate:5,
captions:[
'1日2回来た人の<span class="A">最初の時刻</span>と<span class="B">最後の時刻</span>。どこも均一で、筋も濃淡もない。2つは独立？',
'<span class="A">最初</span>が遅いほど、<span class="B">最後</span>が動ける<span class="D">範囲</span>は短くなり、平均も上へずれる。だから<b>独立ではない</b>。',
'独立な2つの時刻も、<b>早い順に並べ替える</b>と、下半分が折り返されて<b>相関</b>が生まれる。',
'購入額はカート投入額を超えない。<b>比</b>に直すと、<span class="D">動ける範囲</span>がどこでも同じになる。',
'独立かどうかは、濃さだけでなく<b>散らばる範囲の形</b>でも決まる。<b>どこで切っても</b>同じ散らばりなら独立。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,r=H.rng(21),N=196;S.w=[];
// 正方形に均一な点（独立な2つの時刻）。並べ替えると三角形に均一
for(i=0;i<14;i++)for(j=0;j<14;j++)S.w.push([(i+.08+.84*r())/14,(j+.08+.84*r())/14]);
var X=S.X=function(v){return 64+190*v},Y=S.Y=function(v){return 234-190*v};
function pts(p,c){return el('path',{'class':c,fill:'none','stroke-width':5,'stroke-linecap':'round'},p)}
S.D=function(l,X,Y){return l.length?l.map(function(q){return'M'+X(q[0]).toFixed(1)+','+Y(q[1]).toFixed(1)+'h.01'}).join(''):'M0,0'};
var g=S.g=el('g',{},svg);
S.tr=el('path',{style:'fill:var(--line)','fill-opacity':.55},g);S.fl=el('path',{style:'fill:var(--line)','fill-opacity':.55},g);
S.p=pts(g,'li');S.p2=pts(g,'ld');
el('rect',{x:64,y:44,width:190,height:190,'class':'li',fill:'none','stroke-width':1.5},g);S.dg=el('line',{x1:64,y1:234,x2:254,y2:44,'class':'li','stroke-width':1.5,'stroke-dasharray':'5 4'},g);
[[60,239,'0'],[60,49,'1']].forEach(function(d){tx(g,d[0]-4,d[1],d[2],'s','end')});tx(g,254,250,'1','s');
S.lx=[tx(g,159,252,'最初の来訪 X','A b'),tx(g,159,252,'1つめの時刻',''),tx(g,159,252,'カート投入額','A b')];
S.ly=[tx(g,8,30,'最後の来訪 Y','B b','start'),tx(g,8,30,'2つめの時刻','','start'),tx(g,8,30,'購入額','B b','start'),tx(g,8,30,'購入額 ÷ カート投入額','B b','start')];
S.q=tx(g,180,286,'X と Y は独立？　独立ではない？','b');
// 切り口と、X を固定したときの Y の分布
var c=S.c=el('g',{},g);S.sl=el('line',{'class':'ld','stroke-width':6},c);S.gd=el('path',{'class':'ld',fill:'none','stroke-width':1.2,'stroke-dasharray':'3 4'},c);
S.ds=el('rect',{x:266,'class':'fd','fill-opacity':.45},c);el('line',{x1:266,x2:266,y1:44,y2:234,'class':'li','stroke-width':1.5},c);tx(c,308,30,'Y の分布','D b');
S.mk=el('path',{'class':'fb'},c);S.mt=tx(c,180,287,'','h');
S.f=[tx(g,180,287,'独立なので、相関係数 0','b'),tx(g,180,287,'相関係数 1/2','D h')];S.fw=el('g',{},g);tx(S.fw,264,130,'折り返す','D b','start');S.fa=H.arrow(S.fw,'d');
S.cut=[.3,.6,.9].map(function(x){return el('line',{x1:X(x),x2:X(x),'class':'ld','stroke-width':6},g)});
S.k=[tx(g,180,287,'相関係数 1/2','b'),tx(g,180,287,'相関係数 0：比は投入額と独立','b')];S.kn=el('g',{},g);tx(S.kn,264,194,'三角形の中に','s','start');tx(S.kn,264,212,'均一な例','s','start');tx(S.kn,264,230,'最大額＝1','s','start');
// まとめ：四角と三角の切り口
var e=S.e=el('g',{},svg);S.es=[[24,'独立','切り口がどこでも同じ'],[202,'独立ではない','切り口が変わる']].map(function(d,m){var x=d[0],o={x:x};
el('path',{d:m?'M'+x+',210V76H'+(x+134)+'z':'M'+x+',210V76h134V210z',style:'fill:var(--line)'},e);el('rect',{x:x,y:76,width:134,height:134,'class':'li',fill:'none','stroke-width':1.5},e);
o.m=[.2,.5,.8].map(function(v){return el('line',{x1:x+134*v,x2:x+134*v,y1:76,y2:m?210-134*v:210,'class':'ld','stroke-width':5,'stroke-opacity':.4},e)});
o.l=el('line',{y1:76,'class':'ld','stroke-width':7},e);tx(e,x+67,60,d[1],m?'D h':'h');tx(e,x+67,236,d[2],'b');return o});
tx(e,180,272,'横の値を知ると、縦の範囲が変わる？','');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,i3=H.io(t,14.6,15.1,21.8,22.1),sc4=t>=22,w=S.w,l=[],h=[],k,x,n;
op(S.g,(1-s(t,21.7,22))*(sc4?0:1)*(1-s(t,14.5,14.8)*(1-s(t,14.8,15.2)))+(sc4?H.io(t,22.1,22.6,29.3,29.7):0));
var two=t<14.8,sw=t<9.2?.1+.1*s(t,6,6.6):0;x=t<8?.1:.1+.7*s(t,8,12.4);
if(two){n=Math.round(196*s(t,.2,3));for(k=0;k<n;k++){var q=w[(k*37)%196],a=Math.min(q[0],q[1]),b=Math.max(q[0],q[1]);(t>6.2&&Math.abs(a-x)<.03?h:l).push([a,b])}}
else if(!sc4){k=s(t,17,19.2);w.forEach(function(q){l.push(q[1]>=q[0]?q:[q[0]+(q[1]-q[0])*k,q[1]+(q[0]-q[1])*k])})}
else{k=s(t,24.6,27);w.forEach(function(q){var a=Math.max(q[0],q[1]),b=Math.min(q[0],q[1]);l.push([a,b+(b/a-b)*k])})}
S.p.setAttribute('d',S.D(l,X,Y));S.p2.setAttribute('d',S.D(h,X,Y));
S.tr.setAttribute('d',sc4?'M64,'+Y(k)+'L64,234H254V44z':'M64,234V44H254z');
var c=two?1:k,fx=X(1-c),fy=Y(c);S.fl.setAttribute('d','M64,234L254,44L'+fx+','+fy+'z');op(S.fl,!two&&!sc4?1:0);op(S.dg,sc4?1-k:1);
op(S.lx[0],two?1:sc4?0:s(t,19.2,19.7));op(S.lx[1],!two&&!sc4?1-s(t,16.9,17.3):0);op(S.lx[2],sc4?1:0);
op(S.ly[0],two?1:sc4?0:s(t,19.2,19.7));op(S.ly[1],!two&&!sc4?1-s(t,16.9,17.3):0);op(S.ly[2],sc4?1-s(t,24.6,25.2):0);op(S.ly[3],sc4?s(t,26.2,26.8):0);
op(S.q,H.io(t,3.2,3.7,5.3,5.7));
// 切り口
op(S.c,H.io(t,5.8,6.3,14.4,14.7));S.sl.setAttribute('x1',X(x));S.sl.setAttribute('x2',X(x));S.sl.setAttribute('y1',Y(x));S.sl.setAttribute('y2',44);
S.gd.setAttribute('d','M'+X(x)+','+Y(x)+'H266');var W=14/(1-x);S.ds.setAttribute('width',W);S.ds.setAttribute('y',44);S.ds.setAttribute('height',Y(x)-44);
var my=Y((1+x)/2);S.mk.setAttribute('d','M'+(268+W)+','+my+'l10,-7v14z');S.mt.textContent='X＝'+x.toFixed(2)+' なら、Y の平均 '+((1+x)/2).toFixed(2);
// 折り返し
op(S.f[0],!two&&!sc4?H.io(t,15.3,15.8,17,17.4):0);op(S.f[1],!sc4?s(t,19.4,20):0);op(S.fw,H.io(t,16.2,16.6,19.2,19.6));S.fa.set(258,170,258-62,108);
// 比に直す
S.cut.forEach(function(e,i){var v=[.3,.6,.9][i];e.setAttribute('y1',234);e.setAttribute('y2',Y(v+(1-v)*(sc4?k:0)));op(e,sc4?s(t,23.2,23.8):0)});
op(S.k[0],sc4?H.io(t,23.2,23.7,24.6,25):0);op(S.k[1],s(t,27,27.5));op(S.kn,sc4?1:0);
// まとめ
op(S.e,s(t,29.8,30.3));var u=.05+.75*s(t,30.4,33);S.es.forEach(function(o,m){var x=o.x+134*u;o.l.setAttribute('x1',x);o.l.setAttribute('x2',x);o.l.setAttribute('y2',m?210-134*u:210);o.m.forEach(function(e,i){op(e,u>=[.2,.5,.8][i]-.001?1:0)})})}});
/* aria: 約34秒のアニメーション。200人の中から成約した10人を無作為に選び直すたび、A群に入った人数が棒グラフに積もる。1000回くり返すと8件以上は約5%になる。CVRを動かしても6通りの起きやすさはそろって動くので、計算にCVRは要らない。 */
Teaser.start({day:22,bounds:[0,5.4,15.5,22.5,29.8,34],gate:5,
captions:[
'100人ずつ試し、<span class="D">成約</span>は<span class="A">A群</span>8件、<span class="B">B群</span>2件。差がないのに、偶然ここまで偏る確率は？',
'差がないなら、<span class="D">成約した10人</span>は200人から無作為に選ばれた10人と同じ。何度も選び直してみる。',
'4人中2人が成約する小さい例。CVRを動かしても、6通りは<b>そろって</b>動く。だから<b>通り数だけ</b>で決まる。',
'<b>なめらかな山</b>で近似するz検定は、8件の棒を途中から数える。この例では<span class="D">正確な値</span>の約半分。',
'差がないなら、<b>合計10件</b>を固定すると、残るのは「誰が成約したか」だけ。<b>CVR</b>は消える。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
function C(n,k){for(var r=1,i=0;i<k;i++)r*=(n-i)/(i+1);return r}
S.P=[];for(k=0;k<=10;k++)S.P.push(C(100,k)*C(100,10-k)/C(200,10));
// 200人から10人を選ぶ試行を1000回。番号0〜99がA群
var r=H.rng(78);S.pick=[];S.cum=[[0,0,0,0,0,0,0,0,0,0,0]];
for(i=0;i<1000;i++){var u={},c=[],a=0;while(c.length<10){var j=Math.floor(200*r());if(!u[j]){u[j]=1;c.push(j);if(j<100)a++}}
S.pick.push(c.sort(function(p,q){return p-q}));var h=S.cum[i].slice();h[a]++;S.cum.push(h)}
S.real=[4,17,28,36,51,63,75,92,128,165]; // 実際の結果：A 8件、B 2件
// 200人の点
var g=S.g=el('g',{},svg);
S.da=el('path',{'class':'la','stroke-linecap':'round','stroke-opacity':.4},g);S.db=el('path',{'class':'lb','stroke-linecap':'round','stroke-opacity':.4},g);
S.dd=el('path',{'class':'ld','stroke-linecap':'round'},g);
S.ta=tx(g,0,30,'A群 100人','A b');S.tb=tx(g,0,30,'B群 100人','B b');
var q=S.q=el('g',{},svg);S.c1=tx(q,94,212,'成約 8件','D h');S.c2=tx(q,266,212,'成約 2件','D h');
S.q2=el('g',{},q);tx(S.q2,180,250,'偶然なら 1%もない？','b');tx(S.q2,180,276,'CVRが分からないから、計算できない？','');
// 棒グラフ
var b=S.b=el('g',{},svg);
el('rect',{x:6,y:20,width:348,height:234},el('clipPath',{id:'tzclip22'},svg));
var bc=el('g',{'clip-path':'url(#tzclip22)'},b);S.bar=[];S.lab=[];
for(k=0;k<=10;k++){S.bar.push(el('rect',{'class':'fd','fill-opacity':k>7?.95:.35},bc));S.lab.push(tx(b,0,271,''+k,k===8?'b':'s'))}
S.nA=el('path',{style:'fill:var(--mk)','fill-opacity':.85},bc);S.nc=el('path',{'class':'li',fill:'none','stroke-width':3},bc);
el('line',{x1:6,x2:354,y1:254,y2:254,'class':'li','stroke-width':1.5},b);S.xl=tx(b,180,291,'成約10件のうち、A群の件数','s');
S.ball=el('circle',{r:7,'class':'fd'},b);
S.cnt=tx(b,18,112,'','b','start');S.t0=tx(b,346,134,'8件以上は','D b','end');S.t1=tx(b,346,160,'','D h','end');S.t2=tx(b,346,180,'','s','end');
// 場面4の文字
var z=S.z=el('g',{},svg);
S.z1=el('g',{},z);tx(S.z1,346,44,'棒を全部足す','D b','end');tx(S.z1,346,70,'正確 5.0%','D h','end');
S.z2=el('g',{},z);el('rect',{x:222,y:91,width:128,height:21,style:'fill:var(--mk)'},S.z2);tx(S.z2,346,106,'8から右の面積だけ','b','end');tx(S.z2,346,132,'z検定 2.6%','h','end');
S.z3=tx(z,180,291,'片側の確率。8の棒の左半分を数え落としている','s');
// 場面3：4人から2人を選ぶ6通り
var m=S.m=el('g',{},svg);tx(m,40,40,'CVR','b');el('line',{x1:78,x2:262,y1:35,y2:35,'class':'li','stroke-width':3,'stroke-linecap':'round'},m);
S.kn=el('circle',{cy:35,r:9,style:'fill:var(--ink)'},m);S.kt=tx(m,346,42,'','h','end');
S.card=[];[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]].forEach(function(p){var a=(p[0]<2)+(p[1]<2),n=a===1?S.card.filter(function(o){return o.a===1}).length:0,x=[66,180,294][a],y=202-37*n,o={a:a,g:el('g',{},m),x:x};
 el('rect',{x:x-45,y:y,width:45,height:32,'class':'fa','fill-opacity':.16},o.g);el('rect',{x:x,y:y,width:45,height:32,'class':'fb','fill-opacity':.16},o.g);
 for(k=0;k<4;k++){var on=p.indexOf(k)>=0;el('circle',{cx:x-33+22*k,cy:y+12,r:on?6.5:3.5,'class':on?'fd':k<2?'fa':'fb'},o.g)}
 o.r=el('rect',{x:x-38,y:y+23,height:5,'class':'fd'},o.g);S.card.push(o)});
[['A群 0件','1通り',66],['A群 1件','4通り',180],['A群 2件','1通り',294]].forEach(function(p){tx(m,p[2],252,p[0],'b')});
S.m2=el('g',{},m);['1','4','1'].forEach(function(s,i){tx(S.m2,[66,180,294][i],279,s,'D h')});tx(S.m2,123,278,'：','b');tx(S.m2,237,278,'：','b');
S.m1=tx(m,66,72,'橙の棒','D b');S.m1b=tx(m,66,90,'その1通りの','s');S.m1c=tx(m,66,106,'起きやすさ','s');
// まとめ
var e=S.e=el('g',{},svg);tx(e,346,120,'偶然でも 20回に1回','b','end');tx(e,18,120,'CVR は不要','b','start');
S.sd=Math.sqrt(.05*.95*2/100)*50; // z検定の標準誤差をA群の件数の単位に直したもの
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,k,i,n;
var fin=t>29.6,m=fin?1:s(t,5.6,6.5),gone=io(t,15.4,15.9,29.8,30.3);
op(S.g,1-gone);
// 点の並び：10×10 → 20×5
function pos(i){var g=i<100?0:1,j=i%100,x0=31+172*g+14*(j%10),y0=48+14*Math.floor(j/10),x1=16+176*g+8*(j%20),y1=46+9*Math.floor(j/20);return[x0+(x1-x0)*m,y0+(y1-y0)*m]}
var a='',b='',p;for(i=0;i<200;i++){p=pos(i);p='M'+p[0].toFixed(1)+','+p[1].toFixed(1)+'h0';if(i<100)a+=p;else b+=p}
S.da.setAttribute('d',a);S.db.setAttribute('d',b);S.da.setAttribute('stroke-width',7-2*m);S.db.setAttribute('stroke-width',7-2*m);
S.ta.setAttribute('x',94-2*m);S.tb.setAttribute('x',266+2*m);
// 選び直し：最初の4回はゆっくり、その後加速
var T0=6.6,D=1.05,u=(t-T0)/D,id,f=1;
if(u<0){n=0;id=-1}else if(u<4){id=Math.floor(u);f=u-id;n=id+(f>.85?1:0)}else{n=Math.min(1000,Math.round(4+996*Math.pow(s(t,T0+4*D,14.3),2.4)));id=n-1;f=1}
var cur=id<0||fin?S.real:S.pick[id],prev=id<1?S.real:S.pick[id-1],mv=id>=0&&id<4&&!fin?s(f,0,.4):1,d='';
for(i=0;i<10;i++){var q=pos(cur[i]),w=pos(prev[i]);d+='M'+(w[0]+(q[0]-w[0])*mv).toFixed(1)+','+(w[1]+(q[1]-w[1])*mv).toFixed(1)+'h0'}
S.dd.setAttribute('d',d);S.dd.setAttribute('stroke-width',12-3*m);
var o1=t<1.2?s(t,.5,1.1):1;op(S.dd,o1);op(S.q,1-s(t,5.4,5.8));op(S.c1,s(t,1.1,1.6));op(S.c2,s(t,1.1,1.6));op(S.q2,s(t,2.6,3.2));
// 棒グラフ：場面2・4・5で共用。場面4は8の近くへ拡大
op(S.b,io(t,6,6.6,15.2,15.6)+io(t,22.7,23.2,29.3,29.6)+s(t,29.6,30.2));
var th=t>20,z=fin?0:s(t,24.2,25.6),W=30+66*z,cx=8*z+5*(1-z),X=function(v){return (180-22*z)+W*(v-cx)},Y=fin?380:420+2200*z,h=S.cum[n],mx=Math.max.apply(null,h),un=Math.min(9,108/Math.max(mx,1));
for(k=0;k<=10;k++){var v=th?Y*S.P[k]:un*h[k],e=S.bar[k];e.setAttribute('x',(X(k)-W*.46).toFixed(1));e.setAttribute('width',(W*.92).toFixed(1));e.setAttribute('y',(254-v).toFixed(1));e.setAttribute('height',v.toFixed(1));
 S.lab[k].setAttribute('x',X(k));op(S.lab[k],X(k)<16||X(k)>344?0:1)}
var a8=S.pick[Math.max(0,Math.min(3,id))].filter(function(x){return x<100}).length,fl=s(f,.5,.85);
op(S.ball,id>=0&&id<4&&!th&&f>.42&&f<.86?1:0);S.ball.setAttribute('cx',X(a8));S.ball.setAttribute('cy',(96+(244-96)*fl*fl).toFixed(1));
S.cnt.textContent=u<0?'選び直す':id<4?(id+1)+'回目'+(f>.4?'：A群 '+a8+'件':''):n+'回 くり返す';op(S.cnt,th?0:1);
var t8=h[8]+h[9]+h[10];op(S.t0,fin?1:th?0:s(t,11.3,11.8));op(S.t1,fin?1:th?0:s(t,11.3,11.8));op(S.t2,th?0:s(t,14.2,14.6));
S.t0.setAttribute('y',fin?148:134);S.t1.setAttribute('y',fin?176:160);
S.t1.textContent=fin?'5.03%':(100*t8/Math.max(n,1)).toFixed(1)+'%';S.t2.textContent='計算では 5.03%';
op(S.e,s(t,30.3,30.9));op(S.xl,1-z);
// なめらかな山
var pd=function(v){return Math.exp(-Math.pow((v-5)/S.sd,2)/2)/S.sd/Math.sqrt(2*Math.PI)},F=function(x){return 254-Y*pd((x-(180-22*z))/W+cx)},on=fin?0:s(t,25.8,26.4),x8=X(8);
S.nc.setAttribute('d',H.curve(F,6,354,90));S.nA.setAttribute('d','M'+x8+',254V'+F(x8).toFixed(1)+H.curve(F,x8,354,40).replace('M','L')+'V254z');op(S.nc,on);op(S.nA,fin?0:s(t,26.6,27.2));
op(S.z,io(t,23,23.5,29.4,29.8));op(S.z1,s(t,23.6,24.1));op(S.z2,s(t,26.8,27.4));op(S.z3,s(t,27.4,28));
// 6通りの札
op(S.m,io(t,15.7,16.2,22.2,22.6));S.card.forEach(function(o,i){op(o.g,s(t,16+.22*i,16.4+.22*i))});
var pr=.1+.4*s(t,17.8,19.2)-.35*s(t,19.4,20.8)+.15*s(t,20.9,21.4);
S.kn.setAttribute('cx',78+184*pr/.6);S.kt.textContent=Math.round(100*pr)+'%';S.card.forEach(function(o){o.r.setAttribute('width',(76*pr*pr*(1-pr)*(1-pr)/.0625).toFixed(1))});
op(S.m2,s(t,20.6,21.2))}});
/* aria: 約34秒のアニメーション。3万人の割付をやり直すたびに、A群とB群の人数の組を点にすると右下がりの雲になり、相関は−0.5になる。総数が固定なのでAが100人増えると残り2群で100人減るからだ。無関係な流入経路も、シェアに直すと同じ右下がりが現れる。 */
Teaser.start({day:23,bounds:[0,5.4,15,22.5,30,34],gate:5,
captions:[
'3万人を1人ずつ独立に、1/3ずつ3群へ。<span class="A">A群の人数</span>と<span class="B">B群の人数</span>の<span class="D">相関</span>は？',
'割付を何度もやり直す。<span class="A">A群</span>が多い回は<span class="B">B群</span>が少なめで、点は右下がり。<span class="D" style="white-space:nowrap">相関は −1/2</span>。',
'総数は3万人で固定。<span class="A">A群</span>が100人多ければ、残りは100人少ない。<span class="B">B群</span>の分は平均でその半分。',
'無関係な<span class="A">検索</span>と<span class="B">SNS</span>も、<b>合計100%のシェア</b>に直すと、<span class="D">食い合って見える</span>。見るなら件数で。',
'<b>人</b>は独立でも、<b>人数</b>は独立ではない。総数が決まっていると、増えたぶん、どこかが減る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,r=H.rng(1611);
function N(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())}
// 3万人の均等割付300回分の「1万人との差」（正規近似：標準偏差 √(3万×1/3×2/3)≈81.6人、3群の和は0）
S.a=[];S.b=[];for(i=0;i<300;i++){var z=[N(),N(),N()],m=(z[0]+z[1]+z[2])/3;S.a.push(100*(z[0]-m));S.b.push(100*(z[1]-m))}
// 3経路が独立なポアソン（平均100件）の200日。件数とシェアを、それぞれの標準偏差で割って保存
r=H.rng(1457);function po(){for(var k=0,p=1,L=Math.exp(-100);;k++){p*=1-r();if(p<=L)return k}}
S.c=[];for(i=0;i<200;i++){var x=po(),y=po(),w=po(),T=x+y+w,q=Math.sqrt(2/9/300);S.c.push([(x-100)/10,(y-100)/10,(x/T-1/3)/q,(y/T-1/3)/q])}
S.cor=function(P){var n=P.length,a=0,b=0,c=0,d=0,e=0;P.forEach(function(p){a+=p[0];b+=p[1]});a/=n;b/=n;P.forEach(function(p){c+=(p[0]-a)*(p[1]-b);d+=(p[0]-a)*(p[0]-a);e+=(p[1]-b)*(p[1]-b)});return n>1?c/Math.sqrt(d*e):0};
// 場面1：1人ずつ3つの箱へ
var g=S.q=el('g',{},svg);r=H.rng(63);tx(g,180,30,'1人ずつ、独立に抽選','b');S.p=[];var n=[0,0,0];
[['A群','a','A b'],['B群','b','B b'],['C群','i','b']].forEach(function(c,i){el('path',{d:'M'+(24+112*i)+',112V200h88V112','class':'l'+c[1],fill:'none','stroke-width':2.5},g);tx(g,68+112*i,220,c[0],c[2])});
for(i=0;i<66;i++){var k=Math.floor(3*r()),j=n[k]++;S.p.push({x:34+112*k+11.3*(j%7),y:192-11*Math.floor(j/7),e:el('circle',{r:4.4,'class':k<2?'f'+'ab'[k]:'',style:k<2?'':'fill:var(--sub)'},g)})}
S.q2=el('g',{},g);tx(S.q2,180,254,'A群とB群の人数の相関は？','D b');tx(S.q2,180,282,'0？　プラス？　マイナス？','');
// 場面2：左に3群のずれ、右に散布図
g=S.g=el('g',{},svg);S.L=el('g',{},g);tx(S.L,66,30,'1万人との差','b');
S.br=['a','b',''].map(function(c,i){return el('rect',{x:20+34*i,width:24,'class':c?'f'+c:'',style:c?'':'fill:var(--sub)'},S.L)});
S.bt=['A','B',''].map(function(c,i){return tx(S.L,32+34*i,0,'',c+(c?' b':'b'))});
['A','B','C'].forEach(function(c,i){tx(S.L,32+34*i,262,c,(i<2?c+' ':'')+'b')});el('line',{x1:12,x2:122,y1:150,y2:150,'class':'li','stroke-width':1.5},S.L);
S.sl=el('rect',{style:'fill:var(--mk)','fill-opacity':.75},g);
S.ax=el('path',{'class':'li',fill:'none','stroke-width':1.2},g);S.xa=tx(g,0,0,'','A b','end');S.ya=tx(g,0,0,'','B b','start');
S.pts=el('path',{'class':'ld','stroke-width':5.4,'stroke-linecap':'round'},g);S.ln=el('line',{'class':'ld','stroke-width':3.5},g);S.now=el('circle',{r:7.5,'class':'fd',style:'stroke:var(--bg)','stroke-width':2},g);
S.lk=el('path',{'class':'lb',fill:'none','stroke-width':1.5,'stroke-dasharray':'3 4'},g);
S.r=tx(g,0,0,'','D h');S.rn=tx(g,66,288,'','s');
// 場面3・5：総数の帯
var b=S.s=el('g',{},svg);S.st=['a','b',''].map(function(c){return el('rect',{y:44,height:30,'class':c?'f'+c:'',style:c?'':'fill:var(--sub)','fill-opacity':.45},b)});
el('path',{d:'M22,38V80M338,38V80','class':'li','stroke-width':4},b);tx(b,180,31,'合計はいつも3万人','b');S.sn=['A b','B b','b'].map(function(c,i){return tx(b,0,64,'ABC'[i],c)});
S.w=el('g',{},svg);S.wa=tx(S.w,346,140,'','A h','end');S.wb=tx(S.w,346,196,'','B h','end');S.wc=tx(S.w,346,226,'','h','end');S.wm=tx(S.w,346,172,'残りは平均して','s','end');
S.wz=tx(S.w,346,262,'帯の動きは誇張','s','end');
// 場面4
var v=S.v=el('g',{},svg);S.v1=el('g',{},v);tx(S.v1,14,34,'件数で見る','h','start');S.v2=el('g',{},v);tx(S.v2,14,34,'シェアで見る','D h','start');
tx(v,346,34,'1点＝1日','s','end');tx(v,346,226,'3経路は無関係','','end');tx(v,346,246,'各1日平均100件','s','end');S.vr=tx(v,346,150,'','D h','end');tx(v,346,124,'相関','D b','end');
// まとめ
var e=S.e=el('g',{},svg);tx(e,346,132,'均等に分けると','s','end');[['2群','−1',160,''],['3群','−1/2',192,'D '],['10群','−1/9',224,'']].forEach(function(p){tx(e,266,p[2],p[0],p[3]+'b','end');tx(e,346,p[2]+1,p[1],p[3]+'h','end')});tx(e,346,250,'相関＝−1/(群の数−1)','s','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,n;
op(S.q,1-s(t,5.4,5.9));op(S.q2,s(t,3.3,3.9));
S.p.forEach(function(p,i){var a=.4+i*.038,u=Math.max(0,Math.min(1,(t-a)/.7));p.e.setAttribute('cx',(180+(p.x-180)*Math.min(1,u*1.7)).toFixed(1));p.e.setAttribute('cy',(46+(p.y-46)*u*u).toFixed(1));op(p.e,u>0?1:0)});
// 散布図の位置
var m3=s(t,15.2,16.2),web=t>=22.6&&t<30,fin=t>=30,cx=238-114*m3,cy=150+32*m3,K=.385-.05*m3,R=100-13*m3;
op(S.g,s(t,5.8,6.4)*(1-s(t,22.2,22.6)+s(t,22.6,23)-s(t,29.7,30)+s(t,30,30.5)));op(S.L,1-s(t,15,15.4));
S.ax.setAttribute('d','M'+(cx-R)+','+cy+'H'+(cx+R)+'M'+cx+','+(cy-R)+'V'+(cy+R));
S.xa.textContent=web?'検索 →':'A群の人数 →';S.xa.setAttribute('x',cx+R+4);S.xa.setAttribute('y',cy+R+(m3>.5?20:12));S.ya.textContent=web?'↑ SNS':'↑ B群の人数';S.ya.setAttribute('x',cx+8);S.ya.setAttribute('y',cy-R-8+(m3>.5?4:0));op(S.xa,1);
// くり返し
var T0=6.5,D=.95,u=(t-T0)/D,id,f=1;if(u<0){n=0;id=0;f=0}else if(u<4){id=Math.floor(u);f=u-id;n=id+(f>.6?1:0)}else{n=Math.min(300,Math.round(4+296*Math.pow(s(t,T0+4*D,13.2),1.8)));id=n-1}
var P=[],d='',v=s(t,25.2,27);if(web)S.c.forEach(function(c){P.push([c[0]+(c[2]-c[0])*v,c[1]+(c[3]-c[1])*v])});else for(i=0;i<n;i++)P.push([S.a[i]/81.65,S.b[i]/81.65]);
var q=81.65*K;P.forEach(function(p){d+='M'+(cx+q*p[0]).toFixed(1)+','+(cy-q*p[1]).toFixed(1)+'h0'});S.pts.setAttribute('d',d);S.pts.setAttribute('stroke-opacity',m3>.3&&!web?.35:.65);
var A=S.a[id]||0,B=S.b[id]||0,g=(n>4?1:s(f,0,.4)),V=[A*g,B*g,-(A+B)*g];
V.forEach(function(x,i){S.br[i].setAttribute('y',Math.min(150,150-x*K));S.br[i].setAttribute('height',Math.abs(x*K));S.bt[i].setAttribute('y',150-x*K+(x>=0?-6:17));S.bt[i].textContent=(x<0?'−':'＋')+Math.abs(x).toFixed(0);op(S.bt[i],u>0&&n<=4?1:0)});
op(S.rn,1-m3);S.rn.textContent=n<=4?(id+1)+'回目':n+'回';
var rr=S.cor(P);S.r.setAttribute('x',cx);S.r.setAttribute('y',288);S.r.textContent='相関 '+(rr<0?'−':'')+Math.abs(rr).toFixed(2);op(S.r,s(t,11.4,11.9)*(1-m3));
// 直前の点を目立たせ、棒と結ぶ
var w=100*(s(t,16.8,17.8)-2*s(t,18,19.4)+2*s(t,19.6,21)),in3=m3>.5;if(fin)w=100;
S.now.setAttribute('cx',cx+(in3?w:A*g)*K);S.now.setAttribute('cy',cy-(in3?-w/2:B*g)*K);op(S.now,web?0:in3?s(t,16.3,16.8):u>=0&&n<=4?s(f,.3,.5):0);
S.lk.setAttribute('d','M78,'+(150-B*g*K)+'H'+(cx+A*g*K));op(S.lk,u>0&&u<4&&f>.3?1:0);
S.sl.setAttribute('x',cx+w*K-9);S.sl.setAttribute('width',18);S.sl.setAttribute('y',cy-R);S.sl.setAttribute('height',2*R);op(S.sl,web||fin?0:s(t,16.3,16.8));
var l=web?0:in3?1:s(t,13.4,14);S.ln.setAttribute('x1',cx-R);S.ln.setAttribute('x2',cx+R);S.ln.setAttribute('y1',cy-R/2);S.ln.setAttribute('y2',cy+R/2);op(S.ln,l);
// 帯
op(S.s,io(t,15.5,16.1,22.2,22.6)+s(t,30.2,30.7));var e=[105.3+.4*w,105.3-.2*w,105.3-.2*w],x=22;e.forEach(function(k,i){S.st[i].setAttribute('x',x+.8);S.st[i].setAttribute('width',k-1.6);S.sn[i].setAttribute('x',x+k/2);x+=k});
op(S.w,io(t,16.2,16.8,22.2,22.6));function sg(x){x=Math.round(x);return(x<0?'−':'＋')+Math.abs(x)+'人'}S.wa.textContent='A '+sg(w);S.wb.textContent='B '+sg(-w/2);S.wc.textContent='C '+sg(-w/2);
op(S.v,io(t,22.7,23.2,29.6,30));op(S.v1,1-s(t,25,25.4));op(S.v2,s(t,25.4,25.8));rr=web?rr:0;S.vr.textContent=(rr<-.005?'−':'')+Math.abs(rr).toFixed(2);
op(S.e,s(t,30.5,31.1))}});
/* aria: 約34秒のアニメーション。放物線の形に並んだデータに直線を当てると、どう傾けても水平のときが最良で誤差は0.089残る。線を曲げると誤差は0になる。ばらつくデータでも、区間ごとの平均を並べるとこの曲線が現れ、これが条件付き期待値にあたる。 */
Teaser.start({day:24,bounds:[0,5.4,15,22.8,29.8,34],gate:5,
captions:[
'相場とのずれ X で売れ残り度合い Y を予測。<span class="A">回帰直線</span>は傾き0、決定係数0。X は役に立たない？',
'<span class="A">直線</span>は、どう傾けても水平がいちばんまし。ところが<span class="D">曲げてよい</span>なら、誤差は<b>0</b>になる。',
'ばらつくデータでも、X を10区間に切って<span class="D">区間ごとの平均</span>を置くと、<span class="D">E[Y|X]</span> の形が見える。',
'予測が外れる原因は2つ。<b>X を知っても残るばらつき</b>は減らせない。<span class="A">形が合わない分</span>は、曲げれば消える。',
'二乗誤差で測ると、<span class="A">回帰直線</span>は「直線の中で」最良。<span class="D">E[Y|X]</span> は、X を使うすべての予測の中で最良。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,X=S.X=function(x){return 180+142*x},Y=S.Y=function(y){return 232-118*y};
var g=S.g=el('g',{},svg);
S.win=el('rect',{y:66,height:200,width:28.4,style:'fill:var(--mk)','fill-opacity':.75},g);
el('path',{d:'M30,266H330',fill:'none','class':'li','stroke-width':1.5},g);
tx(g,30,288,'安い','s','start');tx(g,180,288,'X：相場とのずれ','s');tx(g,330,288,'高い','s','end');S.yl=tx(g,30,62,'↑ Y：売れ残り度合い','s','start');
// ぴったり Y=X² の41点と、ばらつき（標準偏差0.15）を足した140点（10区間に14点ずつ）
S.p=[];for(i=0;i<=40;i++){var x=-1+.05*i;S.p.push([x,x*x])}
var r=H.rng(7305);S.q=[];S.m=[];for(i=0;i<10;i++){var m=0;for(j=0;j<14;j++){var u=-1+.2*(i+r()),e=.15*Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());S.q.push([u,u*u+e]);m+=(u*u+e)/14}S.m.push(m)}
S.rs=el('path',{'class':'la',fill:'none','stroke-width':2,'stroke-opacity':.45},g);
S.d1=el('path',{'class':'li','stroke-width':6.5,'stroke-linecap':'round'},g);
S.d2=el('path',{'class':'li','stroke-width':5,'stroke-linecap':'round','stroke-opacity':.5,d:S.q.map(function(p){return'M'+X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)+'h0'}).join('')},g);
S.l=el('line',{'class':'la','stroke-width':4,'stroke-linecap':'round'},g);S.c=el('path',{'class':'ld',fill:'none','stroke-width':4.5,'stroke-linecap':'round'},g);
S.st=S.m.map(function(m,i){return el('line',{x1:X(-1+.2*i)+2,x2:X(-.8+.2*i)-2,y1:Y(m),y2:Y(m),'class':'ld','stroke-width':6},g)});
S.ex=tx(g,330,62,'例：Y＝X²','s','end');
// 場面1
var q=S.a=el('g',{},svg);el('rect',{x:38,y:84,width:284,height:166,rx:10,'class':'li',fill:'none','stroke-width':1.5,'stroke-dasharray':'5 5'},q);tx(q,180,112,'データの点は伏せてある','s');
tx(q,180,Y(1/3)-14,'回帰直線：傾き0、決定係数0','A b');S.a2=el('g',{},q);tx(S.a2,180,222,'？','h');tx(S.a2,180,38,'X を知っても、予測は良くならない？','b');
// 場面2
var b=S.b=el('g',{},svg);S.e1=tx(b,180,34,'','A h');S.e2=tx(b,180,34,'','D h');
S.n=[tx(b,180,96,'傾けると悪くなる',''),tx(b,180,96,'直線では、ここが限界','b'),tx(b,180,96,'線を曲げる','D b')];
// 場面3
var c=S.k=el('g',{},svg);S.k1=tx(c,180,34,'','D h');S.k3=tx(c,180,100,'平均の並び ≒ E[Y|X]','D b');
// 場面4：平均二乗誤差の内訳。ばらつき 0.15²=0.0225、形のずれ 4/45=0.0889
var v=S.v=el('g',{},svg);S.L=300/(.0225+4/45);S.v1=el('rect',{x:30,y:20,height:22,width:S.L*.0225,style:'fill:var(--sub)'},v);S.v2=el('rect',{x:30+S.L*.0225,y:20,height:22,'class':'fa'},v);
S.v3=el('g',{},v);tx(S.v3,30,60,'X を知っても残るばらつき','b','start');S.v4=tx(v,330,60,'形が合わない分','A b','end');S.v5=tx(v,330,37,'形のずれは 0','D b','end');
// まとめ
var e=S.z=el('g',{},svg);tx(e,180,34,'E[Y|X]：誤差 0','D h');tx(e,180,Y(1/3)-12,'回帰直線：誤差 0.089','A b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y,fin=t>=29.9,s3=t>14.9&&!fin;
op(S.a,1-s(t,5.4,5.9));op(S.a2,s(t,1.8,2.4));
op(S.yl,fin?1:1-s(t,22.6,23));op(S.ex,fin?1:io(t,5.8,6.3,14.8,15.2));
// 点
op(S.d1,fin?s(t,29.9,30.5):io(t,5.7,6.3,14.9,15.4));op(S.d2,s3?io(t,15.3,15.9,29.4,29.8):0);
var gr=s(t,5.7,6.6);S.d1.setAttribute('d',S.p.map(function(p){var y=1/3+(p[1]-1/3)*gr;return'M'+X(p[0])+','+Y(y).toFixed(1)+'h0'}).join(''));
// 直線の傾き b と曲げ具合 k
var b=.55*s(t,7,8.2)-1.1*s(t,8.4,10)+.55*s(t,10.1,11.1),k=fin?1:s3?s(t,25.4,27.8):s(t,12.3,14);
if(s3)b=0;
S.l.setAttribute('x1',X(-1));S.l.setAttribute('x2',X(1));S.l.setAttribute('y1',Y(1/3-b));S.l.setAttribute('y2',Y(1/3+b));op(S.l,t<5?s(t,.3,1):s3?.9-.45*k:1-.55*(fin?0:k));
var h=function(x){return(1-k)/3+b*x+k*x*x};S.c.setAttribute('d',H.curve(function(px){return Y(h((px-180)/142))},X(-1),X(1),60));op(S.c,k>.001?Math.min(1,k*8):0);
// 点から線までの誤差
S.rs.setAttribute('d',S.p.map(function(p){return'M'+X(p[0])+','+Y(p[1]).toFixed(1)+'V'+Y(h(p[0])).toFixed(1)}).join(''));op(S.rs,fin||s3?0:s(t,6.6,7));
var E=k>0?(1-k)*(1-k)*4/45:4/45+b*b/3;S.e1.textContent=S.e2.textContent='平均二乗誤差 '+E.toFixed(3);
op(S.b,io(t,6.5,7,14.6,15));op(S.e1,k>.15?0:1);op(S.e2,k>.15?1:0);op(S.n[0],io(t,7.3,7.8,10.3,10.7));op(S.n[1],io(t,10.9,11.3,12,12.3));op(S.n[2],s(t,12.4,12.8));
// 区間を左から右へ
op(S.k,io(t,15.6,16.1,22.4,22.8));var u=(t-16.3)/.44,i=Math.max(0,Math.min(9,Math.floor(u))),f=Math.max(0,Math.min(1,(u-i)*3)),i0=Math.max(0,i-1);
S.win.setAttribute('x',X(-1+.2*(i0+(i-i0)*f*f*(3-2*f))));op(S.win,io(t,15.9,16.3,20.8,21.2));
S.st.forEach(function(e,j){op(e,fin||!s3?0:s(u,j+.35,j+.7)*(1-s(t,25,25.5)))});
S.k1.textContent='この区間の平均 '+(S.m[i]<-.005?'−':'')+Math.abs(S.m[i]).toFixed(2);op(S.k1,u>0?1-s(t,20.9,21.2):0);op(S.k3,s(t,21,21.5));
// 誤差の内訳
op(S.v,io(t,23.1,23.7,29.4,29.8));S.v2.setAttribute('width',(S.L*4/45*(1-k)*(1-k)).toFixed(1));op(S.v4,1-s(k,.5,.9));op(S.v5,s(k,.9,1));op(S.v3,1);
op(S.z,s(t,30.3,30.9))}});
/* aria: 約34秒のアニメーション。購入者数を400人に固定した日商の山は標準偏差10万円だが、人数も日ごとに動かすと山が左右に動き、日商の標準偏差は約14.1万円に広がる。日商は人数と平均単価を2辺とする長方形の面積で、縦と横の揺れがどちらも10万円ぶんになる。 */
Teaser.start({day:25,bounds:[0,5.6,15.4,22.6,30,34],gate:5.2,
captions:[
'購入者は1日平均400人。1人の<span class="A">購入額</span>は平均5000円、標準偏差も5000円。<span class="D">日商</span>のぶれは？',
'<span class="A">青い山</span>は人数を固定したときの日商。<span class="B">人数</span>が動くと山ごと左右に動き、<span class="D">日商</span>はもっと広がる。',
'日商は<span class="B">人数</span>×<span class="A">平均単価</span>の面積。<span class="A">縦</span>の揺れと<span class="B">横</span>の揺れが、どちらも10万円ぶんになる。',
'<span class="B">人数</span>の標準偏差が60人の店。<span class="A">単価</span>をいくら均しても5%減るだけ。効くのは<span class="B">人数</span>の側。',
'<span class="D">日商のぶれ</span>は、<span class="A">単価の揺れ</span>と<span class="B">人数の揺れ</span>を<b>分散で</b>足したもの。「√人数×標準偏差」は片方だけ。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 500日分。人数はポアソン（平均400）、購入額は指数分布（平均も標準偏差も5000円）。単位は万円
var r=H.rng(1721);S.n=[];S.f=[];S.s=[];S.day=[];
for(i=0;i<500;i++){var z=0,k=0;while((z-=Math.log(1-r()))<400)k++;var c=0,A=0,B=0,d=[];for(j=1;j<=Math.max(k,400);j++){var x=-.5*Math.log(1-r());c+=x;if(j===400)A=c;if(j===k)B=c;if(i<3&&j<=k)d.push(x)}
S.n.push(k);S.f.push(A);S.s.push(B);if(i<3)S.day.push(d)}
// 場面1：3日分の購入額（1本＝1人、実寸で人数分）
var q=S.q=el('g',{},svg);S.r=S.day.map(function(d,i){var g=el('g',{},q),y=78+66*i,p='',o={y:y,w:.63*d.length};
d.forEach(function(x,k){p+='M'+(12+.63*k).toFixed(2)+','+y+'v'+(-Math.min(44,16*x)).toFixed(1)});
el('rect',{x:10,y:y-46,height:47},o.cp=el('clipPath',{id:'tzclip25'+'abc'[i]},g));o.cr=o.cp.firstChild;
el('path',{d:p,'class':'la','stroke-width':.8},el('g',{'clip-path':'url(#tzclip25'+'abc'[i]+')'},g));o.b=el('line',{x1:12,y1:y+3,y2:y+3,'class':'lb','stroke-width':3},g);
o.t=tx(g,350,y+3,S.s[i].toFixed(0)+'万円','D b','end');o.m=tx(g,350,y-15,S.n[i]+'人','B b','end');return o});
S.q0=tx(q,12,24,'1本＝1人の購入額、横に人数分','s','start');
S.q2=el('g',{},q);tx(S.q2,180,251,'日商の標準偏差は √400×5000円＝10万円？','b');tx(S.q2,180,280,'合っている？　大きすぎ？　小さすぎ？','');
// 場面2：上に「人数が決まった日の山」、下に500日分の日商
var X=S.X=function(v){return 180+3*(v-200)};
var g=S.g=el('g',{},svg);S.bell=el('path',{'class':'fa la','fill-opacity':.25,'stroke-width':2.5},g);S.bl=el('line',{y1:44,y2:122,'class':'lb','stroke-width':2.5},g);S.bt=tx(g,0,36,'','B b');
el('path',{d:'M14,122H346M14,250H346',fill:'none','class':'li','stroke-width':1.5},g);
S.h=[];for(i=0;i<34;i++)S.h.push(el('rect',{x:X(149+3*i)+.5,width:8,'class':'fd','fill-opacity':.6},g));
S.gh=el('path',{'class':'li',fill:'none','stroke-width':2,'stroke-dasharray':'4 4'},g);
[160,180,200,220,240].forEach(function(v){tx(g,X(v),266,''+v,'s')});tx(g,350,266,'万円','s','end');
S.sd=tx(g,180,291,'','D h');S.dn=tx(g,346,150,'','s','end');S.bk=tx(g,14,150,'','b','start');
// 場面3・5：長方形の面積（5%の揺れも実寸）
var a=S.a=el('g',{},svg);S.body=el('rect',{'class':'fd','fill-opacity':.22},a);S.st=el('rect',{'class':'fa','fill-opacity':.85},a);S.sr=el('rect',{'class':'fb','fill-opacity':.85},a);
S.ct=tx(a,128,150,'','D h');S.cs=tx(a,128,172,'日商＝面積','s');
S.wl=tx(a,128,264,'','B b');S.hl=tx(a,30,24,'','A b','start');
S.A=el('g',{},a);tx(S.A,350,64,'単価の揺れ','A b','end');tx(S.A,350,84,'250円×400人','s','end');tx(S.A,350,108,'10万円','A h','end');
S.B=el('g',{},a);tx(S.B,350,150,'人数の揺れ','B b','end');tx(S.B,350,170,'20人×5000円','s','end');tx(S.B,350,194,'10万円','B h','end');
S.sum=tx(a,180,291,'合わせて √(10²＋10²) ≈ 14.1万円','D b');S.fin=tx(a,180,291,'√(10²＋10²) ≈ 14.1万円','D h');
// 場面4：2つのつまみ
var v=S.v=el('g',{},svg);S.k=[['単価の揺れ','A',40,'a'],['人数の揺れ','B',76,'b']].map(function(p){tx(v,12,p[2]+5,p[0],p[1]+' b','start');el('line',{x1:96,x2:270,y1:p[2],y2:p[2],'class':'li','stroke-width':3,'stroke-linecap':'round','stroke-opacity':.5},v);
return{l:el('line',{x1:96,y1:p[2],y2:p[2],'class':'l'+p[3],'stroke-width':5,'stroke-linecap':'round'},v),c:el('circle',{cy:p[2],r:9,'class':'f'+p[3]},v),t:tx(v,350,p[2]+5,'',p[1]+' b','end')}});
S.v0=el('path',{'class':'li',fill:'none','stroke-width':2,'stroke-dasharray':'4 4'},v);S.v1=el('path',{'class':'fd ld','fill-opacity':.25,'stroke-width':3},v);
el('path',{d:'M14,240H346','class':'li',fill:'none','stroke-width':1.5},v);[120,160,200,240,280].forEach(function(x){tx(v,180+1.5*(x-200),257,''+x,'s')});tx(v,350,257,'万円','s','end');
S.vt=tx(v,180,286,'','D h');S.vn=[tx(v,346,122,'単価を均す','A b','end'),tx(v,346,122,'人数を均す','B b','end')];S.vp=tx(v,346,143,'','D b','end');
S.pk=function(sd,m,sc,w,b,A){return H.curve(function(px){var u=(px-180)/sc+200-m;return b-A/sd*Math.exp(-u*u/2/sd/sd)},14,346,110)};
S.gh.setAttribute('d',S.pk(10,200,3,0,250,720));S.v0.setAttribute('d',S.pk(Math.sqrt(1000),200,1.5,0,240,1700));
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i;
op(S.q,1-s(t,5.6,6));S.r.forEach(function(o,i){var z=s(t,.2+.9*i,1.4+.9*i);o.cr.setAttribute('width',(2+o.w*z).toFixed(1));o.b.setAttribute('x2',(12+o.w*z).toFixed(1));op(o.b,z>0?1:0);op(o.t,s(t,1.2+.9*i,1.6+.9*i));op(o.m,s(t,1.2+.9*i,1.6+.9*i))});op(S.q2,s(t,3.6,4.2));
// 日商の山：前半は400人で固定、後半は人数も動かす
op(S.g,io(t,5.9,6.4,15.2,15.6));
var n=Math.round(500*Math.pow(s(t,6.4,9.2),1.6)),w=s(t,10.6,13.6),h=[],m=0,q=0,x;for(i=0;i<34;i++)h.push(0);
for(i=0;i<n;i++){x=S.f[i]+(S.s[i]-S.f[i])*w;m+=x;q+=x*x;var k=Math.floor((x-149)/3);if(k>=0&&k<34)h[k]++}
S.h.forEach(function(e,i){e.setAttribute('y',(250-1.2*h[i]).toFixed(1));e.setAttribute('height',(1.2*h[i]).toFixed(1))});
m/=Math.max(n,1);S.sd.textContent='日商の標準偏差 '+Math.sqrt(Math.max(0,q/Math.max(n,1)-m*m)).toFixed(1)+'万円';op(S.sd,s(t,8.2,8.7));S.dn.textContent=n+'日分';
S.bk.textContent=w>0?'人数も日ごとに動く':'毎日ちょうど400人なら';
// 山の中心は、その日の人数×5000円
var u=Math.max(0,(t-10.4)/.42),a=Math.floor(u),N=function(k){return k<1||k>9?400:S.n[k*3+7]},c=N(a)+(N(a+1)-N(a))*s(u-a,.1,.8);
S.bell.setAttribute('d',S.pk(10,c*.5,3,0,122,620)+'z');S.bl.setAttribute('x1',S.X(c*.5));S.bl.setAttribute('x2',S.X(c*.5));S.bt.setAttribute('x',S.X(c*.5));S.bt.textContent=Math.round(c)+'人の日';
op(S.gh,s(t,9.2,9.8));
// 面積
var f5=t>29.9,d1=f5?1:s(t,16.4,17)-2*s(t,17.1,18)+2*s(t,18,18.7),d2=f5?1:s(t,19,19.6)-2*s(t,19.7,20.5)+2*s(t,20.5,21.1),K=.49,W=400*K,Hh=196,x0=30,y0=246,p=Hh*.05*d1,g=W*.05*d2;
op(S.a,io(t,15.5,16.1,22.3,22.7)+s(t,30,30.6));
S.body.setAttribute('x',x0);S.body.setAttribute('y',y0-Hh-Math.min(0,p));S.body.setAttribute('width',W+Math.min(0,g));S.body.setAttribute('height',Hh+Math.min(0,p));
S.st.setAttribute('x',x0);S.st.setAttribute('width',W);S.st.setAttribute('y',y0-Hh-Math.max(0,p));S.st.setAttribute('height',Math.abs(p));S.st.setAttribute('fill-opacity',p<0?.25:.85);
S.sr.setAttribute('y',y0-Hh);S.sr.setAttribute('height',Hh);S.sr.setAttribute('x',x0+W+Math.min(0,g));S.sr.setAttribute('width',Math.abs(g));S.sr.setAttribute('fill-opacity',g<0?.25:.85);
S.ct.textContent=f5?'200万円':((400+20*d2)*(5000+250*d1)/1e4).toFixed(0)+'万円';
S.wl.textContent='人数 '+(f5?'400人 ± 20人':Math.round(400+20*d2)+'人');S.hl.textContent='1人あたりの平均 '+(f5?'5000円 ± 250円':Math.round(5000+250*d1)+'円');
op(S.A,f5?1:s(t,18.4,18.9));op(S.B,f5?1:s(t,20.8,21.2));op(S.sum,f5?0:s(t,21.1,21.6));op(S.fin,f5?1:0);
// つまみ：単価 10→0→10、人数 30→10
op(S.v,io(t,22.8,23.4,29.7,30));var A=10*(1-s(t,24,25.2)+s(t,26,26.6)),B=30-20*s(t,27,28.6),D=Math.sqrt(A*A+B*B);
[A,B].forEach(function(v,i){var o=S.k[i],x=96+174*v/30;o.l.setAttribute('x2',x);o.c.setAttribute('cx',x);o.t.textContent=v.toFixed(0)+'万円'});
S.v1.setAttribute('d',S.pk(D,200,1.5,0,240,1700));S.vt.textContent='日商の標準偏差 '+D.toFixed(1)+'万円';
op(S.vn[0],io(t,23.8,24.2,26,26.4));op(S.vn[1],s(t,26.7,27.1));S.vp.textContent='−'+Math.round(100*(1-D/Math.sqrt(1000)))+'%';op(S.vp,io(t,24.5,24.9,25.9,26.2)+s(t,27.4,27.8))}});
/* aria: 約33秒のアニメーション。1日1000クリックの成約数を30日ぶん点で並べ、その日のCVRを揺らし始めると、点が二項分布の帯の外へ広がり、標準偏差が5.4件から11.4件に増える。1組あたり0.0034の小さな相関も、相手が999クリックあると積もって、分散は4.4倍になる。 */
Teaser.start({day:26,bounds:[0,5,14.5,22,29,33.5],gate:4.6,
captions:[
'平均CVR3%で毎日1000クリック。<span class="D">本当のCVR</span>は日ごとに揺れる。成約数のぶれは、<span class="A">二項分布</span>でよい？',
'<span class="D">その日のCVR</span>を揺らすと、成約数も引きずられ、標準偏差は<b>5.4件から11.4件</b>へ広がる。',
'1つの相手との相関は0.0034だけ。でも<span class="D">同じ日の相手は999</span>。積もると、<b>分散は4.4倍</b>。',
'A/Bテストでも同じ。1人が何回も見た表示を独立と数えると、<span class="D">偽の「有意」</span>が5%から24%へ。',
'同じ日のクリックは<span class="D">その日のCVR</span>を共有する。<b>ほぼ独立でも、1000件集まれば分散は4倍以上。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,n=1000,m=.03;
// 平均3%、日ごとの標準偏差 s のベータ二項分布の確率（0〜75件）。s=0 は二項分布
S.pmf=function(s){var a=[],p=1,k,c=s<2e-4?0:m*(1-m)/s/s-1,A=c*m,B=c-A;
 for(k=0;k<n;k++)p*=c?(B+k)/(c+k):1-m;
 for(k=0;k<76;k++){a.push(p);p*=(n-k)/(k+1)*(c?(A+k)/(B+n-k-1):m/(1-m))}return a};
S.sd=function(s){return Math.sqrt(n*m*(1-m)+n*(n-1)*s*s)};
S.tail=function(p){for(var k=0,c=0;k<41;k++)c+=p[k];return 1-c};
// 30日：その日のCVR（ベータ分布 a+b=290 の分位点）と、日の中の偶然（正規の分位点）を組み合わせる
var qp=[],qz=[],c=0,x,tot=0,B=function(x){return Math.pow(x,7.7)*Math.pow(1-x,280.3)};for(x=5e-5;x<.12;x+=1e-4)tot+=B(x);
for(x=5e-5;x<.12&&qp.length<30;x+=1e-4){c+=B(x)/tot;while(qp.length<30&&c>=(qp.length+.5)/30)qp.push(x)}
c=0;for(x=-5;x<5&&qz.length<30;x+=.002){c+=.002*Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);while(qz.length<30&&c>=(qz.length+.5)/30)qz.push(x)}
var r=H.rng(254),sh=function(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),v=a[i];a[i]=a[j];a[j]=v}return a};sh(qp);sh(qz);S.p=qp;S.z=qz;
// 場面1：7日ぶんの本当のCVR
var q=S.q=el('g',{},svg);tx(q,180,26,'その日の本当のCVR（例）','D b');
S.w=[2.4,4.1,3.2,1.7,3.5,4.4,2.1].map(function(v,i){var g=el('g',{},q),x=43+46*i,o={v:v,g:g};
 o.r=el('rect',{x:x-17,width:34,'class':'fd','fill-opacity':.3},g);o.l=el('line',{x1:x-17,x2:x+17,'class':'ld','stroke-width':4},g);
 tx(g,x,166,v.toFixed(1)+'%','b');tx(g,x,192,'月火水木金土日'[i],'s');return o});
el('line',{x1:14,x2:346,y1:174,y2:174,'class':'li','stroke-width':1.5},q);
S.ask=el('g',{},q);tx(S.ask,180,226,'1日の成約数の標準偏差は？','b');tx(S.ask,180,253,'5.4件のまま？　少し増える？　倍以上？','');tx(S.ask,180,280,'同じ日の2クリックの相関は、たった0.0034','s');
// 場面2・5：30日の成約数と、右に横向きの分布
var g=S.g=el('g',{},svg),Y=S.Y=function(c){return 262-3.1*c};
S.bd=el('rect',{x:30,width:234,y:Y(30+2*S.sd(0)),height:6.2*2*S.sd(0),'class':'fa','fill-opacity':.14},g);
[0,30,60].forEach(function(v){tx(g,24,Y(v)+4,''+v,'s','end')});
el('path',{d:'M30,'+Y(68)+'V'+Y(0)+'H352','class':'li',fill:'none','stroke-width':1.2},g);
S.lv=el('path',{'class':'ld',fill:'none','stroke-width':3,'stroke-opacity':.42},g);
S.pt=qp.map(function(){return el('circle',{r:3.8,'class':'fd'},g)});
S.X=function(i){return 36+7.7*i};
S.path=function(p){var d='M270,'+Y(0);p.forEach(function(v,k){if(k<69)d+='L'+(270+1000*v).toFixed(1)+','+Y(k).toFixed(1)});return d+'L270,'+Y(68)+'z'};
S.fd=el('path',{'class':'fd ld','fill-opacity':.25,'stroke-width':2},g);
el('path',{d:S.path(S.pmf(0)),'class':'la',fill:'none','stroke-width':2,'stroke-dasharray':'5 4'},g);
S.bl=tx(g,352,Y(13),'二項分布','A b','end');
S.big=tx(g,30,28,'','D h','start');S.dn=tx(g,180,286,'点＝1日の成約数、短い線＝その日のCVR×1000（30日）','s');
S.th=el('g',{},g);el('line',{x1:30,x2:352,y1:Y(40.5),y2:Y(40.5),'class':'li','stroke-width':1.5,'stroke-dasharray':'3 4'},S.th);S.tt=tx(S.th,352,96,'','b','end');tx(S.th,352,76,'41件以上','','end');
S.fin=el('g',{},g);tx(S.fin,352,28,'二項分布なら 5.4件','A','end');tx(S.fin,180,287,'分散 ＝ 二項分布の 1＋999×0.0034 ≈ 4.4倍','b');
// 場面3：999個の相手と、積み上がる分散
var h=S.h=el('g',{},svg);S.h1=tx(h,124,34,'','D b');
S.gr=el('path',{'class':'li',fill:'none','stroke-width':4,'stroke-linecap':'round','stroke-opacity':.22},h);
S.go=el('path',{'class':'ld',fill:'none','stroke-width':4,'stroke-linecap':'round'},h);
S.dots=[];for(i=0;i<999;i++)S.dots.push('M'+(14+6*(i%37))+','+(52+6*Math.floor(i/37))+'h.1');S.gr.setAttribute('d',S.dots.join(''));
tx(h,124,236,'相手1つにつき、相関 0.0034','');S.h2=tx(h,124,264,'','D b');
el('rect',{x:264,y:206,width:46,height:44,'class':'fa','fill-opacity':.55},h);tx(h,287,233,'1','b');
S.bar=el('rect',{x:264,width:46,'class':'fd','fill-opacity':.6},h);el('line',{x1:252,x2:322,y1:250,y2:250,'class':'li','stroke-width':1.5},h);
S.h3=tx(h,287,0,'','D h');tx(h,287,270,'分散（独立なら1）','s');
// 場面4：差がないときの z値の分布が、1人の表示回数で広がる
var e=S.e=el('g',{},svg);tx(e,180,28,'差がないA/Bテストの z値','b');S.m=tx(e,180,54,'','D b');
S.nf=function(v){return function(x){var z=(x-180)/42;return 222-300*Math.exp(-z*z/2/v)/Math.sqrt(2*Math.PI*v)}};
S.t1=el('path',{'class':'fd','fill-opacity':.6},e);S.t2=el('path',{'class':'fd','fill-opacity':.6},e);
el('path',{d:H.curve(S.nf(1),12,348,90),'class':'la',fill:'none','stroke-width':2,'stroke-dasharray':'5 4'},e);S.nc=el('path',{'class':'ld',fill:'none','stroke-width':3},e);
el('line',{x1:12,x2:348,y1:222,y2:222,'class':'li','stroke-width':1.5},e);
[-1,1].forEach(function(s){var x=180+s*1.96*42;el('line',{x1:x,x2:x,y1:140,y2:222,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},e);tx(e,x,240,(s<0?'−':'')+'1.96','s')});
tx(e,38,132,'有意','b');tx(e,322,132,'有意','b');S.ez=tx(e,180,272,'','D h');tx(e,180,292,'同じ人の中の相関0.2、偶然だけで「有意」になる割合','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,Y=S.Y;
op(S.q,1-s(t,5,5.4));S.w.forEach(function(o,i){var k=s(t,.2+.32*i,.8+.32*i),h=26*o.v*k;o.r.setAttribute('y',174-h);o.r.setAttribute('height',h);o.l.setAttribute('y1',174-h);o.l.setAttribute('y2',174-h);op(o.g,k)});op(S.ask,s(t,3,3.6));
var f=t>25?1:0,on=H.io(t,5.4,6,21.9>t?14.4:14.4,14.8)+s(t,29.3,29.9),v=f?1:s(t,7.6,11.8),sd=.01*v;op(S.g,on);
var p=S.pmf(sd),d='';S.fd.setAttribute('d',S.path(p));
S.pt.forEach(function(c,i){var q=.03+(S.p[i]-.03)*v,x=S.X(i),y=Y(1000*q+S.z[i]*Math.sqrt(1000*q*(1-q)));c.setAttribute('cx',x);c.setAttribute('cy',y.toFixed(1));op(c,f?1:s(t,5.6+i*.04,5.9+i*.04));d+='M'+(x-3.4)+','+Y(1000*q).toFixed(1)+'h6.8'});
S.lv.setAttribute('d',d);S.big.textContent='標準偏差 '+S.sd(sd).toFixed(1)+'件';op(S.th,f?0:s(t,12,12.5));S.tt.textContent=Math.round(100*S.tail(S.pmf(0)))+'% → '+Math.round(100*S.tail(p))+'%';
op(S.dn,1-f);op(S.fin,s(t,30.2,30.9));
// 積もる相関
op(S.h,H.io(t,14.8,15.4,21.7,22.1));var k=Math.round(999*Math.pow(s(t,15.8,19.8),1.6)),w=.0034364*k;
S.go.setAttribute('d',k?S.dots.slice(0,k).join(''):'M14,52');op(S.go,k?1:0);S.h1.textContent='同じ日の相手 '+k+'クリック';S.h2.textContent='0.0034×'+k+' ≈ '+w.toFixed(1);
S.bar.setAttribute('y',206-44*w);S.bar.setAttribute('height',44*w);S.h3.setAttribute('y',198-44*w);S.h3.textContent=(1+w).toFixed(1)+'倍';
// 偽の有意
op(S.e,H.io(t,22.1,22.7,28.9,29.3));var M=1+9*s(t,23.6,26.8),D=1+.2*(M-1),F=S.nf(D),a=180-1.96*42,b=180+1.96*42;
S.nc.setAttribute('d',H.curve(F,12,348,90));S.t1.setAttribute('d',H.curve(F,12,a,30)+'V222H12z');S.t2.setAttribute('d',H.curve(F,b,348,30)+'V222H'+b+'z');
for(var z=0,c=0;z<1.96;z+=.01)c+=.01*Math.exp(-(z+.005)*(z+.005)/2/D)/Math.sqrt(2*Math.PI*D);
S.m.textContent='1人の表示回数 '+Math.round(M)+'回';S.ez.textContent=Math.round(100*(1-2*c))+'%'}});
/* aria: 約34秒のアニメーション。クリック率と来訪数、来訪数と売上の相関をどちらも0.7に保ったまま店の点を動かすと、クリック率と売上の相関は1から−0.02まで変わる。角度で見ると、売上の矢印は来訪数の矢印のまわりを46°の開きのまま回れるので、クリック率とは最大91°まで開く。 */
Teaser.start({day:27,bounds:[0,5,14.5,22.5,29.5,34],gate:4.6,
captions:[
'<span class="A">クリック率</span>と<span class="B">来訪数</span>の相関は0.7、<span class="B">来訪数</span>と<span class="D">売上</span>も0.7。ではクリック率と売上の相関は？',
'上の2つを<b>0.7に保ったまま</b>店の点を動かす。<span class="A">クリック率</span>と<span class="D">売上</span>の相関は、1から−0.02まで変わる。',
'相関0.7は、角度なら約46°。<span class="D">売上</span>は<span class="B">来訪数</span>のまわりを回れて、<span class="A">クリック率</span>から<b>91°まで</b>離れる。',
'2段でつなぐ代理指標は、0.7ずつでは<b>無相関もありうる</b>。0.9ずつなら、低くても0.62。',
'相関は、間に1つ挟むと伝わるとは限らない。<b>代理指標は、最終指標との相関を直接測る。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,a=.7,b=S.b=Math.sqrt(.51),n=30;
// 30店：標本の中で厳密に無相関・分散1の Y, R1, R2 を作る（だから相関はちょうど 0.7 になる）
var r=H.rng(1172),dot=function(u,v){return u.reduce(function(s,x,i){return s+x*v[i]},0)},V=[];
for(var k=0;k<3;k++){var u=[];for(i=0;i<n;i++)u.push(Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())*.9);
 var m=dot(u,u.map(function(){return 1}))/n;u=u.map(function(x){return x-m});V.forEach(function(w){var c=dot(u,w)/n;u=u.map(function(x,i){return x-c*w[i]})});
 var q=Math.sqrt(dot(u,u)/n);V.push(u.map(function(x){return x/q}))}
S.V=V;S.x=V[0].map(function(y,i){return a*y+b*V[1][i]});
// 場面1・5：3つの指標のつながり
var g=S.g=el('g',{},svg);
el('path',{d:'M98,142L156,76M204,76L262,142','class':'li','stroke-width':5,'stroke-linecap':'round'},g);
S.un=el('line',{x1:118,x2:242,y1:162,y2:162,'class':'li','stroke-width':3,'stroke-dasharray':'6 6'},g);
[[180,56,'b','来訪数','B'],[70,162,'a','クリック率','A'],[290,162,'d','売上','D']].forEach(function(c){el('rect',{x:c[0]-46,y:c[1]-19,width:92,height:38,rx:10,'class':'f'+c[2]+' l'+c[2],'fill-opacity':.18,'stroke-width':2},g);tx(g,c[0],c[1]+5,c[3],c[4]+' b')});
tx(g,104,104,'0.7','h');tx(g,256,104,'0.7','h');S.qm=tx(g,180,150,'？','D h');
S.ask=el('g',{},g);tx(S.ask,180,226,'0.7のまま？　掛けて0.49？','b');tx(S.ask,180,252,'それとも、もっと低いこともある？','');tx(S.ask,180,282,'どの相関も店舗別のデータ','s');
S.f=el('g',{},g);var X=S.G=function(v){return 180+140*v};
el('line',{x1:X(-1),x2:X(1),y1:236,y2:236,'class':'li','stroke-width':1.5},S.f);[-1,0,1].forEach(function(v){el('line',{x1:X(v),x2:X(v),y1:229,y2:243,'class':'li','stroke-width':1.5},S.f);tx(S.f,X(v),261,v<0?'−1':''+v,'s')});
S.fb=el('line',{y1:236,y2:236,'class':'ld','stroke-width':9,'stroke-opacity':.75},S.f);el('circle',{cx:X(.49),cy:236,r:5,style:'fill:var(--ink)'},S.f);tx(S.f,X(.49),220,'0.7×0.7＝0.49','b');
tx(S.f,180,288,'ありうる相関：−0.02 〜 1','D b');
// 場面2：3枚の散布図
var h=S.h=el('g',{},svg);S.pn=[[62,34,100,84,'来訪数','クリック率','B','A'],[232,34,100,84,'売上','来訪数','D','B'],[62,156,146,116,'売上','クリック率','D','A']].map(function(p,j){
 el('rect',{x:p[0],y:p[1],width:p[2],height:p[3],'class':'li',fill:'none','stroke-width':1.2},h);
 var c=[];for(var i=0;i<n;i++)c.push(el('circle',{r:j==2?3.6:2.6,'class':j==2?'fd':'','style':j==2?'':'fill:var(--sub)'},h));
 tx(h,p[0]-6,p[1]+(j==2?62:46),p[4],p[6]+' b','end');tx(h,p[0]+p[2]/2,p[1]+p[3]+17,p[5],p[7]+' b');return{p:p,c:c}});
tx(h,112,27,'相関 0.70','b');tx(h,282,27,'相関 0.70','b');
S.r=tx(h,284,212,'','D h');tx(h,284,186,'この2つの相関','b');tx(h,284,240,'点の1つ1つが店','s');
// 場面3：来訪数を軸にした円すい。横から少し見下ろす
var e=S.e=el('g',{},svg),L=172,ce=Math.cos(.36),se=Math.sin(.36);
S.P=function(v,k){k=(k||1)*L;return[180+k*v[0],246-k*(v[1]*ce-v[2]*se)]};
S.vx=[-b,a,0];S.vz=function(f){return[-b*Math.cos(f),a,b*Math.sin(f)]};
var d='';for(i=0;i<=72;i++){var p=S.P(S.vz(i*Math.PI/36));d+=(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)}
el('path',{d:d+'z','class':'lb fb','fill-opacity':.1,'stroke-width':1.8,'stroke-dasharray':'5 4'},e);
S.wg=el('path',{style:'fill:var(--mk)'},e);
S.ay=H.arrow(e,'b');S.ax=H.arrow(e,'a');S.az=H.arrow(e,'d');var y=S.P([0,1,0]);S.ay.set(180,246,y[0],y[1]);y=S.P(S.vx);S.ax.set(180,246,y[0],y[1]);
tx(e,180,72,'来訪数','B b');tx(e,44,92,'クリック率','A b');S.zl=tx(e,0,0,'売上','D b');
S.d1=tx(e,134,142,'46°','B b');S.d2=tx(e,226,142,'46°','B b');S.an=tx(e,180,282,'','D h');
// 場面4：2つの相関 a を上げると、残りの相関の範囲がせまくなる
var c=S.c=el('g',{},svg),U=S.U=function(v){return 44+290*v},W=S.W=function(v){return 148-96*v};
S.ok=el('rect',{x:U(Math.SQRT1_2),y:W(1),width:U(1)-U(Math.SQRT1_2),height:W(0)-W(1),fill:'var(--mk)'},c);
S.bd=el('path',{'class':'fd ld','fill-opacity':.22,'stroke-width':1.5},c);
el('path',{d:'M44,'+W(1)+'V'+W(-1)+'H334',fill:'none','class':'li','stroke-width':1.2},c);el('line',{x1:44,x2:334,y1:W(0),y2:W(0),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
[-1,0,1].forEach(function(v){tx(c,38,W(v)+4,v<0?'−1':''+v,'s','end')});[0,.5,1].forEach(function(v){tx(c,U(v),262,''+v,'s')});
tx(c,14,28,'クリック率と売上の相関の範囲','D b','start');tx(c,189,286,'「クリック率と来訪」「来訪と売上」の相関（同じ値）','s');
S.bar=el('line',{'class':'ld','stroke-width':7},c);S.bs=tx(c,U(1),W(-.42),'','b','end');S.bt=tx(c,U(1),W(-.68),'','D h','end');S.okt=tx(c,U(.03),W(.42),'0.71以上なら必ずプラス','b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,f,z=t>27;
op(S.g,1-s(t,5,5.4)+s(t,29.8,30.4));op(S.qm,z?0:s(t,1.4,1.9));op(S.ask,z?0:s(t,2.6,3.2));op(S.f,z?s(t,30.3,30.9):0);op(S.un,1);
var k=s(t,30.9,32.4);S.fb.setAttribute('x1',S.G(.49-.51*k));S.fb.setAttribute('x2',S.G(.49+.51*k));
// 残りどうしの相関 cos f を 1 → −1 へ動かす
op(S.h,io(t,5.4,6,14.2,14.6));f=Math.PI*s(t,7.6,12.4);var cf=Math.cos(f),sf=Math.sin(f),V=S.V,sc=[15.5,15.5,22];
if(t>5.3&&t<14.8)for(i=0;i<30;i++){var y=V[0][i],x=S.x[i],w=.7*y+S.b*(cf*V[1][i]+sf*V[2][i]);
 [[x,y],[y,w],[x,w]].forEach(function(q,j){var o=S.pn[j],p=o.p,e=o.c[i];e.setAttribute('cx',(p[0]+p[2]/2+sc[j]*1.18*q[0]).toFixed(1));e.setAttribute('cy',(p[1]+p[3]/2-sc[j]*q[1]).toFixed(1))})}
var fmt=function(v){return(v<-.004?'−':'')+Math.abs(v).toFixed(2)};S.r.textContent=fmt(.49+.51*cf);
// 円すい
op(S.e,io(t,14.7,15.3,22.2,22.6));f=Math.PI*s(t,16.4,20.6);var vz=S.vz(f),p=S.P(vz),rho=.49+.51*Math.cos(f),an=Math.acos(Math.min(1,rho));
S.az.set(180,246,p[0],p[1]);S.zl.setAttribute('x',p[0]-30*Math.cos(f)+28*Math.sin(f));S.zl.setAttribute('y',p[1]+(f<1.57?26*Math.sin(f)+4:26*Math.sin(f)-14*(-Math.cos(f))));op(S.zl,s(f,.35,.8));
var d='M180,246';if(t>14.6&&t<22.8)for(i=0;i<=20;i++){var u=an*i/20,a=an<.01?1:Math.sin(an-u)/Math.sin(an),b=an<.01?0:Math.sin(u)/Math.sin(an),q=S.P([a*S.vx[0]+b*vz[0],a*S.vx[1]+b*vz[1],b*vz[2]],.42);d+='L'+q[0].toFixed(1)+','+q[1].toFixed(1)}
S.wg.setAttribute('d',d+'z');S.an.textContent='角度 '+Math.round(an*180/Math.PI)+'° → 相関 '+fmt(rho);op(S.d2,s(t,20.4,20.9));
// 範囲
op(S.c,io(t,22.7,23.3,29.4,29.8));var A=.01+.69*s(t,23.5,25.2)+.2*s(t,26.4,27.6),lo=2*A*A-1,U=S.U,W=S.W;d='M'+U(0)+','+W(1)+'H'+U(A);
for(i=20;i>=0;i--){a=A*i/20;d+='L'+U(a).toFixed(1)+','+W(2*a*a-1).toFixed(1)}S.bd.setAttribute('d',d+'z');
S.bar.setAttribute('x1',U(A));S.bar.setAttribute('x2',U(A));S.bar.setAttribute('y1',W(1));S.bar.setAttribute('y2',W(lo));
S.bt.textContent=fmt(lo)+'〜1';S.bs.textContent=A.toFixed(2)+'ずつなら';op(S.bt,s(A,.55,.68));op(S.bs,s(A,.55,.68));
op(S.ok,s(t,26.2,26.8));op(S.okt,s(t,27.5,28))}});
/* aria: 約34秒のアニメーション。実験前の売上と実験中の売上の散布図で、実験前から読める分を引いていくと、傾きが消えて縦のばらつきが縮み、分散が1.00から0.51になる。10×10人の正方形から、相関0.7を1辺とする7×7人が抜け、残りは51人。減るのは7割ではなく49%。 */
Teaser.start({day:28,bounds:[0,5,15.5,23,29.5,34],gate:4.6,
captions:[
'<span class="A">実験前</span>と<span class="D">実験中</span>の売上の相関は0.7。実験前のデータでノイズを引くと、必要な人数は何割減る？',
'<span class="A">実験前</span>に多く買った人は、実験中も多め。その分を引くと傾きが消え、<span class="D">縦のばらつき</span>が縮む。',
'減る割合は相関の<b>2乗</b>。<span class="A">相関を1辺とする正方形</span>の<b>面積</b>のぶんだけ、人数が要らなくなる。',
'引いてよいのは<span class="A">実験前</span>に決まった値だけ。実験中のクリックで引くと、<span class="D">施策の効果</span>まで削ってしまう。',
'減るのは7割ではなく、0.7×0.7で<b>49%</b>。1群1万人の予定が、<b>5100人</b>で同じ精度になる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
// 場面1・3・5：10×10人の正方形
var g=S.g=el('g',{},svg);S.cr=el('g',{},g);
S.sq=el('rect',{x:0,'class':'fa la','fill-opacity':.13,'stroke-width':2.5},S.cr);
S.m=[];for(i=0;i<10;i++)for(j=0;j<10;j++){var x=22*j+11,y=22*i+11;
 S.m.push({i:9-i,j:j,e:el('path',{'class':'fd',d:'M'+(x-4)+','+(y-4)+'a4,4 0 1 0 8,0a4,4 0 1 0 -8,0M'+(x-6.5)+','+(y+9)+'v-3a6.5,5.5 0 0 1 13,0v3z'},S.cr)})}
S.a1=tx(g,180,28,'1群 1万人の予定（1つ＝100人）','b');S.a2=el('g',{},g);tx(S.a2,180,286,'3割減？　5割減？　7割減？','b');
var r=S.r=el('g',{},g);S.r1=tx(r,300,86,'','A b');tx(r,300,64,'相関','A b');S.r2=tx(r,300,138,'','h');tx(r,300,158,'減る','b');S.r3=tx(r,300,206,'','D h');tx(r,300,226,'残る','D b');
S.r1.setAttribute('class','A h');S.why=el('g',{},g);tx(S.why,180,272,'分散は2乗の量。0.7 ではなく 0.7² 減る','b');tx(S.why,180,292,'必要人数は分散に比例する','s');
S.e=el('g',{},g);tx(S.e,300,190,'5100人','D h');tx(S.e,300,96,'0.7×0.7','A b');tx(S.e,300,122,'49%減','h');tx(S.e,300,210,'残る','D b');tx(S.e,180,286,'縦も横も0.7。効くのは相関ではなく、その2乗','b');
// 場面2：60人の散布図。標本の相関をちょうど0.7にしてある
var rr=H.rng(909),n=60,dot=function(u,v){return u.reduce(function(s,x,i){return s+x*v[i]},0)/n},V=[],one=[];for(i=0;i<n;i++)one.push(1);
for(j=0;j<2;j++){var u=one.map(function(){return Math.sqrt(-2*Math.log(1-rr()))*Math.cos(2*Math.PI*rr())}),m=dot(u,one);u=u.map(function(x){return x-m});V.forEach(function(w){var c=dot(u,w);u=u.map(function(x,i){return x-c*w[i]})});var q=Math.sqrt(dot(u,u));V.push(u.map(function(x){return x/q}))}
S.x=V[0];S.y=V[0].map(function(x,i){return .7*x+Math.sqrt(.51)*V[1][i]});
var h=S.h=el('g',{},svg);S.X=function(v){return 146+48*v};S.Y=function(v){return 158-37*v};
el('path',{d:'M26,58V258H266','class':'li',fill:'none','stroke-width':1.2},h);el('line',{x1:26,x2:266,y1:158,y2:158,'class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},h);
S.fl=el('line',{x1:S.X(-2.4),x2:S.X(2.4),'class':'la','stroke-width':3,'stroke-opacity':.7},h);
S.pt=V[0].map(function(){return el('circle',{r:3.6,'class':'fd','fill-opacity':.8},h)});
S.rg=el('path',{'class':'ld',fill:'none','stroke-width':1.6,'stroke-opacity':.5},h);S.sb=el('line',{x1:310,x2:310,'class':'ld','stroke-width':7},h);
tx(h,146,274,'実験前の売上','A b');S.yl=tx(h,26,48,'','D b','start');
S.v=tx(h,352,28,'','D h','end');S.th=tx(h,26,24,'','A b','start');S.tg=tx(h,180,293,'','b');tx(h,352,48,'もとの分散を1とする','s','end');
// 場面4：引くものを間違えると、効果まで引いてしまう
var c=S.c=el('g',{},svg);tx(c,180,30,'施策の本当の効果：売上 ＋100円','b');
S.b=[[60,'実験前の売上で引く','A b'],[166,'実験中のクリックで引く','b']].map(function(p){var y=p[0];tx(c,28,y+10,p[1],p[2],'start');
 el('rect',{x:28,y:y+22,width:230,height:38,fill:'none','class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c);
 return{r:el('rect',{x:28,y:y+22,width:230,height:38,'class':'fd','fill-opacity':.6},c),t:tx(c,346,y+48,'','D h','end')}});
tx(c,28,138,'施策はまだ始まっていないので、影響を受けない','s','start');S.ct=tx(c,28,246,'','','start');S.cs=tx(c,28,268,'','b','start');
el('path',{d:'M28,76V126M28,182V232','class':'li','stroke-width':1.5},c);
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,Y=S.Y,z=t>27;
op(S.g,1-s(t,5,5.4)+s(t,15.8,16.4)-s(t,22.7,23.1)+s(t,29.8,30.4));
var mv=t>10?1:0;S.cr.setAttribute('transform','translate('+(mv?18:70)+','+(z?32:mv?28:42)+')');
op(S.a1,mv?0:1);op(S.a2,s(t,2.4,3)*(1-mv));op(S.r,mv*(z?0:1)*s(t,16.6,17.2));op(S.why,z?0:s(t,20.9,21.5));op(S.e,z?s(t,32.2,32.8):0);
// 相関を1辺とする正方形：0.5 → 0.7 → 0.9 → 0.7
var q=z?.7*s(t,30.6,32):.5*s(t,16.4,17.4)+.2*s(t,18,18.7)+.2*s(t,19.2,19.9)-.2*s(t,20.6,21.2),a=220*q;if(!mv)q=a=0;
S.sq.setAttribute('width',a);S.sq.setAttribute('height',a);S.sq.setAttribute('y',220-a);op(S.sq,a>1?1:0);
if(t<5.6||t>15.7&&t<23.3||t>29.7)S.m.forEach(function(o,k){var d=Math.max(o.i,o.j)+1,v=Math.max(0,Math.min(1,(10*q-d+.6)/.5));op(o.e,(t<5.5?s(t,.1+.012*k,.5+.012*k):1)*(1-.86*v))});
S.r1.textContent=q.toFixed(2);S.r2.textContent=Math.round(100*q*q)+'%';S.r3.textContent=(100-Math.round(100*q*q))+'%';
// 引く：y−θx。θ を 0 → 0.7 → 1 → 0.7
op(S.h,io(t,5.4,6,15.2,15.6));var th=.7*s(t,7.6,10)+.3*s(t,11.1,12.1)-.3*s(t,13.1,13.9),d='',va=1-1.4*th+th*th;
if(t>5.3&&t<15.8)S.pt.forEach(function(c,i){var y=S.y[i]-th*S.x[i];c.setAttribute('cx',X(S.x[i]).toFixed(1));c.setAttribute('cy',Y(y).toFixed(1));op(c,s(t,5.6+.015*i,5.9+.015*i));d+='M286,'+Y(y).toFixed(1)+'h16'});
S.rg.setAttribute('d',d);var k=.7-th;S.fl.setAttribute('y1',Y(-2.4*k));S.fl.setAttribute('y2',Y(2.4*k));op(S.fl,s(t,6.6,7.2));
S.sb.setAttribute('y1',Y(Math.sqrt(va)));S.sb.setAttribute('y2',Y(-Math.sqrt(va)));
S.v.textContent='分散 '+va.toFixed(2);S.th.textContent='実験前のずれ×'+th.toFixed(2)+' を引く';S.yl.textContent='実験中の売上'+(th>.005?'（引いた後）':'');
S.tg.textContent=t<11?'ちょうど読める分だけ引いた':t<13?'全部引く（前後差分）と引きすぎ':'最小は 0.7倍（前後のばらつきが同じとき）';op(S.tg,Math.max(io(t,10,10.4,10.9,11),io(t,12,12.4,12.9,13),s(t,13.9,14.3)));
// 効果まで引く
op(S.c,io(t,23.1,23.7,29.4,29.8));var w=1.5*s(t,24.8,27.2);S.b[0].t.textContent='100円';S.b[1].t.textContent=Math.round(100-40*w)+'円';S.b[1].r.setAttribute('width',2.3*(100-40*w));
S.ct.textContent='施策で増えたクリック '+w.toFixed(1)+'回 × 40円';S.cs.textContent='＝ 効果から '+Math.round(40*w)+'円 引いてしまう'}});
/* aria: 約34秒のアニメーション。独立な2つの乱数の丸い点の集まりを、0.6と0.4で混ぜると細くつぶれて相関0.83になり、0.6と0.8なら縦の幅が1に戻って相関は0.6になる。配合を4分の1の円の上で動かすと、縦の幅は1のまま相関だけが変わる。 */
Teaser.start({day:29,bounds:[0,5,15,22.5,29.5,34],gate:4.6,
captions:[
'独立な乱数 <span class="A">Z₁</span> と <span class="B">Z₂</span> を混ぜて、<span class="A">X＝Z₁</span> との相関が0.6の <span class="D">Y</span> を作りたい。配合は？',
'<span class="A">0.6</span>と<span class="B">0.4</span>で混ぜると、縦につぶれて相関は0.83。<span class="B">Z₂</span>を<b>0.8</b>まで増やすと、ちょうど0.6。',
'足して1ではなく、<b>2乗して足して1</b>。この円の上なら、<span class="D">Y</span>の幅は1のまま、相関だけが変わる。',
'1つずつ見れば、どちらもずっと正規分布。<b>組の形の違いは、1つずつ見ても分からない。</b>',
'相関ρの組は、独立な2つを <span class="A">ρ</span> と <span class="B">√(1−ρ²)</span> で混ぜるだけ。<b>足して1になるのは2乗。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,n=90;
// 90個の (Z₁,Z₂)。標本の平均0・分散1・無相関にそろえてある（だから表示の相関は点の相関と一致する）
var r=H.rng(2961),one=[],V=[],dot=function(u,v){return u.reduce(function(s,x,i){return s+x*v[i]},0)/n};for(i=0;i<n;i++)one.push(1);
for(j=0;j<2;j++){var u=one.map(function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())}),m=dot(u,one);u=u.map(function(x){return x-m});V.forEach(function(w){var c=dot(u,w);u=u.map(function(x,i){return x-c*w[i]})});var q=Math.sqrt(dot(u,u));V.push(u.map(function(x){return x/q}))}
S.V=V;S.sg=V[0].map(function(x){return r()<.5?-1:1});
var bell=function(x0,y0,w,h){return function(x){var z=(x-x0)/w;return y0-h*Math.exp(-z*z/2)}};
// 場面1：2つの乱数を器に注ぐ
var q=S.q=el('g',{},svg);[[90,'a','Z₁','A'],[270,'b','Z₂','B']].forEach(function(p){el('path',{d:H.curve(bell(p[0],92,20,54),p[0]-66,p[0]+66,50),'class':'l'+p[1]+' f'+p[1],'fill-opacity':.2,'stroke-width':2.5},q);tx(q,p[0],30,p[2]+'（標準正規）',p[3]+' b')});
S.fa=el('rect',{x:140,width:80,'class':'fa','fill-opacity':.55},q);S.fb=el('rect',{x:140,width:80,'class':'fb','fill-opacity':.55},q);
el('path',{d:'M140,124V244H220V124',fill:'none','class':'li','stroke-width':3,'stroke-linejoin':'round'},q);
S.ar=[H.arrow(q,'a'),H.arrow(q,'b')];S.ar[0].set(100,104,134,138);S.ar[1].set(260,104,226,138);
S.pa=tx(q,130,212,'Z₁ を60%','A b','end');S.pb=tx(q,230,164,'Z₂ を40%','B b','start');S.ask=tx(q,180,276,'これで X と Y の相関は0.6？','D b');
// 点の集まり（場面2〜5で共通）
var g=S.g=el('g',{},svg);S.ax=el('path',{'class':'li',fill:'none','stroke-width':1.2},g);
S.el=[1,2].map(function(){return el('ellipse',{'class':'ld',fill:'none','stroke-width':2},g)});
S.pt=V[0].map(function(){return el('circle',{'class':'fd','fill-opacity':.75},g)});S.lx=tx(g,0,0,'X','A b','start');S.ly=tx(g,0,0,'Y','D b');
S.w=el('g',{},g);S.wx=el('line',{'class':'la','stroke-width':7},S.w);S.wy=el('line',{'class':'ld','stroke-width':7},S.w);S.wt=tx(S.w,0,0,'幅 1','A b');S.wu=tx(S.w,0,0,'','D b','start');
// 場面2の読み取り
var h=S.h=el('g',{},svg);S.rc=tx(h,14,28,'','b','start');
S.co=tx(h,352,28,'','D h','end');
S.bx=[['a',0],['b',1]].map(function(p){var x=302;return el('rect',{x:x-9+22*p[1],width:18,'class':'f'+p[0],'fill-opacity':.7},h)});
el('line',{x1:286,x2:340,y1:246,y2:246,'class':'li','stroke-width':1.5},h);tx(h,352,290,'幅＝標準偏差','s','end');tx(h,302,264,'Z₁','A b');tx(h,324,264,'Z₂','B b');S.bn=[tx(h,300,0,'','A b'),tx(h,328,0,'','B b')];
// 場面3：配合の地図
var c=S.c=el('g',{},svg),R=S.R=166,ox=S.ox=34,oy=S.oy=236;
el('path',{d:'M34,52V236H222',fill:'none','class':'li','stroke-width':1.2},c);
el('path',{d:'M34,'+(oy-R)+'L'+(ox+R)+',236',fill:'none','class':'li','stroke-width':1.8,'stroke-dasharray':'5 5'},c);
S.arc=el('path',{'class':'ld',fill:'none','stroke-width':2.5,'stroke-opacity':.55},c);
S.gx=el('line',{'class':'la','stroke-width':6,'stroke-opacity':.8},c);S.gy=el('line',{'class':'lb','stroke-width':6,'stroke-opacity':.8},c);
S.r=H.arrow(c,'d');S.pd=el('circle',{r:6.5,'class':'fd'},c);
tx(c,222,254,'Z₁の量','A b','end');tx(c,14,42,'Z₂の量','B b','start');S.t1=tx(c,ox+78,228,'足して1','b','start');S.t2=tx(c,ox+R*.8+4,oy-R*.8,'2乗して','D b','start');S.t3=tx(c,ox+R*.8+4,oy-R*.8+18,'足して1','D b','start');
S.f=tx(c,14,286,'','b','start');S.c2=tx(c,352,286,'','D h','end');
// 場面4：影はどちらも正規分布
var d=S.d=el('g',{},svg);el('path',{d:H.curve(bell(140,66,33,38),30,250,70),'class':'la fa','fill-opacity':.2,'stroke-width':2.5},d);
var p='M270,60';for(i=0;i<=70;i++){var y=70+200*i/70,z=(y-170)/33;p+='L'+(268+44*Math.exp(-z*z/2)).toFixed(1)+','+y.toFixed(1)}el('path',{d:p.replace('M270,60L','M')+'H268z','class':'ld fd','fill-opacity':.2,'stroke-width':2.5},d);
tx(d,236,38,'X だけ見ると正規','A b','start');tx(d,352,238,'Y だけ','D b','end');tx(d,352,256,'見ても正規','D b','end');
S.s1=tx(d,140,290,'Y は X と独立','b');S.s2=tx(d,140,290,'Y は X か −X（半々の偶然）','b');S.s3=tx(d,352,290,'相関 0','D h','end');
// 場面5
var e=S.e=el('g',{},svg);tx(e,180,30,'Y ＝ 0.6 Z₁ ＋ 0.8 Z₂','b h');tx(e,180,54,'0.6² ＋ 0.8² ＝ 1','b');tx(e,352,126,'相関 0.6','D h','end');tx(e,352,148,'X も Y も標準正規','s','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i;
op(S.q,1-s(t,5,5.4));var a=70*s(t,.8,1.9),b=47*s(t,2,2.9);S.fa.setAttribute('y',243-a);S.fa.setAttribute('height',a);S.fb.setAttribute('y',243-a-b);S.fb.setAttribute('height',b);op(S.pa,s(t,1.2,1.8));op(S.pb,s(t,2.3,2.8));op(S.ask,s(t,3.2,3.8));op(S.ar[0].g,s(t,.4,.8));op(S.ar[1].g,s(t,1.7,2.1));
// 配合 (c,d)
var c,d,k,X0,Y0,sc,al=0,sn=t<15.2?0:t<22.6?1:t<29.6?2:3;
if(sn==0){k=s(t,7.4,9);c=.6*k;d=1-.6*k+.4*s(t,11.4,12.9);X0=132;Y0=160;sc=38}
else if(sn==1){var th=Math.acos(.6);d=.4+.4*s(t,16.4,17.2);c=.6;k=.6-.55*s(t,17.8,18.8)+.9*s(t,19,20.2)-.35*s(t,20.5,21.3);if(t>17.5){c=k;d=Math.sqrt(1-k*k)}X0=290;Y0=150;sc=21}
else if(sn==2){c=0;d=1;al=Math.PI/2*s(t,24.3,26.8);X0=140;Y0=170;sc=33}else{c=.6;d=.8;X0=126;Y0=176;sc=36}
var sd=Math.hypot(c,d),ro=c/sd,L=2.75*sc;
op(S.g,[io(t,5.4,6,14.7,15.1),io(t,15.3,15.9,22.2,22.55),io(t,22.7,23.3,29.2,29.55),s(t,29.7,30.3)][sn]);
S.ax.setAttribute('d','M'+(X0-L)+','+Y0+'H'+(X0+L)+'M'+X0+','+(Y0-L)+'V'+(Y0+L));
S.lx.setAttribute('x',X0+L-(sn==2?14:sn==1?8:0)+2);S.lx.setAttribute('y',Y0+(sn==2||sn==1?18:5));S.ly.setAttribute('x',X0+(sn==2?14:0));S.ly.setAttribute('y',Y0-L-(sn==2?-12:5));
if(t>5.3)S.pt.forEach(function(e,i){var x=S.V[0][i],y=(c*x+d*S.V[1][i])*Math.cos(al)+S.sg[i]*x*Math.sin(al);e.setAttribute('cx',(X0+sc*x).toFixed(1));e.setAttribute('cy',(Y0-sc*y).toFixed(1));e.setAttribute('r',sn==1?2.2:3.3)});
S.el.forEach(function(e,j){var m=(j+1)*sc;e.setAttribute('rx',m*Math.sqrt(1.6));e.setAttribute('ry',m*Math.sqrt(.4));e.setAttribute('transform','translate('+X0+','+Y0+') rotate(-45)');op(e,sn==3?s(t,30.6+.4*j,31.2+.4*j):0)});
// 幅（標準偏差）
op(S.w,sn<2?1:0);var by=Y0+L+6,bx=X0+L+(sn?6:18);S.wx.setAttribute('x1',X0-sc);S.wx.setAttribute('x2',X0+sc);S.wx.setAttribute('y1',by);S.wx.setAttribute('y2',by);S.wt.setAttribute('x',X0);S.wt.setAttribute('y',by+20);
S.wy.setAttribute('x1',bx-L*2-(sn?12:36)+(sn?0:4));S.wy.setAttribute('x2',bx-L*2-(sn?12:36)+(sn?0:4));S.wy.setAttribute('y1',Y0-sc*sd);S.wy.setAttribute('y2',Y0+sc*sd);
S.wu.setAttribute('x',X0-L-14);S.wu.setAttribute('y',Y0-sc*sd-10);S.wu.textContent=sn?'':'幅 '+sd.toFixed(2);
op(S.h,sn?0:io(t,5.4,6,14.7,15.1));S.rc.textContent='Y ＝ '+c.toFixed(2)+' Z₁ ＋ '+d.toFixed(2)+' Z₂';S.co.textContent='相関 '+ro.toFixed(2);
[c,d].forEach(function(v,i){S.bx[i].setAttribute('y',246-110*v);S.bx[i].setAttribute('height',110*v);S.bn[i].setAttribute('y',240-110*v);S.bn[i].textContent=v.toFixed(1)});
// 配合の地図
op(S.c,sn==1?io(t,15.3,15.9,22.2,22.55):0);var R=S.R,px=S.ox+R*c,py=S.oy-R*d,m=Math.PI/2*s(t,15.9,17);
S.r.set(S.ox,S.oy,px,py);S.pd.setAttribute('cx',px);S.pd.setAttribute('cy',py);S.gx.setAttribute('x1',S.ox);S.gx.setAttribute('x2',px);S.gx.setAttribute('y1',S.oy);S.gx.setAttribute('y2',S.oy);S.gy.setAttribute('x1',S.ox);S.gy.setAttribute('x2',S.ox);S.gy.setAttribute('y1',S.oy);S.gy.setAttribute('y2',py);
for(var q='M0,0',i=0;sn==1&&i<=40;i++){var u=m*i/40;q+=(i?'L':'M')+(S.ox+R*Math.sin(u)).toFixed(1)+','+(S.oy-R*Math.cos(u)).toFixed(1)}S.arc.setAttribute('d',q);op(S.t2,s(t,16.8,17.2));op(S.t3,s(t,16.8,17.2));
S.f.textContent=c.toFixed(2)+'² ＋ '+d.toFixed(2)+'² ＝ '+(c*c+d*d).toFixed(2);S.c2.textContent='相関 '+ro.toFixed(2);
op(S.d,sn==2?io(t,22.7,23.3,29.2,29.55):0);op(S.s1,1-s(t,24.2,24.6));op(S.s2,s(t,26.6,27.1));op(S.e,sn==3?s(t,29.8,30.5):0)}});
/* aria: 約33秒のアニメーション。先月1400万円を売った100店の今月の月商が横向きの山に積もり、平均は1240万円になる。先月の上振れ400万円のうち実力の240万円は残り、運の160万円は引き直されて平均0に戻る。下位10%の店も、研修をしてもしなくても平均140万円上がる。 */
Teaser.start({day:30,bounds:[0,5,14.5,22,29,33.5],gate:4.6,
captions:[
'月商の平均は1000万円。先月<span class="D">1400万円</span>を売った店は、何もしなければ今月いくら売る？',
'先月<span class="D">1400万円の店</span>を100店追うと、今月の平均は<b>1240万円</b>。落ちるが、平均までは戻らない。',
'上振れ400万円のうち、残るのは<span class="B">実力</span>の240万円。<span class="A">運</span>の160万円は毎月引き直され、平均すると0。',
'下から選ぶと逆に上がる。<b>効果ゼロの研修</b>でも+140万円。何もしない店と比べて初めて分かる。',
'次の月の予想は、平均からのずれを<b>0.6倍</b>（相関の値）に縮めた値。上は下がり、下は上がる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 正規分布の分位点
var tb=[[-5,0]],F=0,h=.01;for(i=1;i<=1000;i++){var x=-5+h*i;F+=h*Math.exp(-(x-h/2)*(x-h/2)/2)/Math.sqrt(2*Math.PI);tb.push([x,F])}
var Q=function(p){for(var k=1;k<tb.length;k++)if(tb[k][1]>=p)return tb[k][0]-h*(tb[k][1]-p)/(tb[k][1]-tb[k-1][1]);return 5};
// 横向きの山：縦軸が月商 v、右へ密度
var hill=S.hill=function(Y,x0,m,sd,w,a,b){for(var d='M'+x0+','+Y(a),v=a;v<=b;v+=10)d+='L'+(x0+w*Math.exp(-(v-m)*(v-m)/(2*sd*sd))).toFixed(1)+','+Y(v).toFixed(1);return d+'L'+x0+','+Y(b)};
var Y=S.Y=function(v){return 190-(v-1000)*.22};
// 場面1・2
var g=S.g=el('g',{},svg);
el('line',{x1:20,x2:354,y1:Y(1000),y2:Y(1000),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);tx(g,354,Y(1000)+18,'全店の平均 1000万円','s','end');
el('path',{d:hill(Y,24,1000,200,72,560,1660),'class':'li',style:'fill:var(--line)','fill-opacity':.55,'stroke-width':1.5},g);
tx(g,24,28,'先月の全店','b','start');tx(g,354,289,'店ごとの先月と今月の相関は 0.6','s','end');S.h2=tx(g,170,28,'今月','b','start');
S.src=el('circle',{cx:33,cy:Y(1400),r:7.5,'class':'fd'},g);S.sl=tx(g,46,Y(1400)-9,'1400万円','D b','start');
var q=S.q=el('g',{},g);
S.g1=[[1400,'実力どおり 1400？'],[800,'反動で 1000 割れ？']].map(function(r){var k=el('g',{},q);el('circle',{cx:184,cy:Y(r[0]),r:7.5,'class':'ld',fill:'none','stroke-width':2,'stroke-dasharray':'3 3'},k);tx(k,200,Y(r[0])+5,r[1],'b','start');return k});
S.g2=tx(q,184,150,'それとも？','b','start');
var c=S.c=el('g',{},g);
S.l14=el('line',{x1:44,x2:300,y1:Y(1400),y2:Y(1400),'class':'ld','stroke-width':1.5,'stroke-dasharray':'2 5'},c);
el('line',{x1:170,x2:170,y1:40,y2:Y(780),'class':'li','stroke-width':1.5},c);
S.top=el('g',{},c);tx(S.top,354,Y(1400)-34,'1400万円以上は','s','end');tx(S.top,354,Y(1400)-13,'100店中 16店','D b','end');
S.ml=el('line',{x1:164,x2:272,'class':'ld','stroke-width':3},c);S.mt=tx(c,354,0,'','D h','end');S.ms=tx(c,354,0,'平均（万円）','s','end');
var r=H.rng(5),o=[];for(i=0;i<100;i++)o.push([r(),1240+160*Q((i+.5)/100)]);o.sort(function(a,b){return a[0]-b[0]});
var pile={};S.pt=o.map(function(p,k){var b=Math.floor(p[1]/40),n=pile[b]=(pile[b]||0)+1;return{v:p[1],a:7+k*.045,x:170+8.6*(n-.5),y:Y(40*b+20),el:el('circle',{r:4,'class':'fd','fill-opacity':p[1]>=1400?1:.55},c)}});
// 場面3：実力と運
var w=S.w=el('g',{},svg),Z=S.Z=function(v){return 232-(v-1000)*.38};
el('line',{x1:20,x2:340,y1:232,y2:232,'class':'li','stroke-width':1.5},w);tx(w,180,250,'平均 1000万円','s');
tx(w,85,28,'先月','b');tx(w,235,28,'今月','b');
[85,235].forEach(function(x){el('rect',{x:x-42,y:Z(1240),width:84,height:232-Z(1240),'class':'fb lb','fill-opacity':.25,'stroke-width':2},w);tx(w,x,225,'実力 +240','B b')});
el('rect',{x:43,y:Z(1400),width:84,height:Z(1240)-Z(1400),'class':'fa la','fill-opacity':.25,'stroke-width':2},w);tx(w,85,115,'運 +160','A b');tx(w,85,Z(1400)-9,'1400万円','D b');
S.lk=el('rect',{x:193,width:84,'class':'fa la','fill-opacity':.35,'stroke-width':2},w);S.lt=tx(w,286,0,'','A b','start');
S.mk=[85,-175,27,175,-85,-27].map(function(v){return el('line',{x1:193,x2:277,y1:Z(1240+v),y2:Z(1240+v),'class':'la','stroke-width':2,'stroke-opacity':.7},w)});
S.zl=el('line',{x1:186,x2:284,y1:Z(1240),y2:Z(1240),'class':'ld','stroke-width':4},w);S.zt=el('g',{},w);tx(S.zt,290,Z(1240)-7,'平均すると','s','start');tx(S.zt,290,Z(1240)+16,'1240','D h','start');
tx(w,180,282,'1400万円の店を平均した内訳','s');
// 場面4：下位10%の店
var d=S.d=el('g',{},svg),V=S.V=function(v){return 99-(v-1000)*.26};
el('line',{x1:10,x2:350,y1:V(1000),y2:V(1000),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},d);tx(d,180,V(1000)-21,'全店平均','s');tx(d,180,V(1000)-6,'1000万円','s');
var h2=[0,1].map(function(){for(var a=[],i=0;i<20;i++)a.push([r(),i]);return a.sort(function(x,y){return x[0]-y[0]}).map(function(x){return x[1]})}),P=[],mx=0,my=0;for(i=0;i<20;i++){var a=Q(.1*(i+.5)/20),b=.6*a+.8*Q(((i*7+3)%20+.5)/20);P.push([a,b]);mx+=a/20;my+=b/20}
S.col=[[95,'研修した店','a'],[265,'何もしない店','b']].map(function(k,j){var u=el('g',{},d),R={g:u,x:k[0],p:[]};tx(u,k[0],28,k[1],k[2].toUpperCase()+' b');
 P.forEach(function(p,i){R.p.push({x:k[0]-48+96*h2[j][i]/19,a:649+200*(p[0]-mx),b:789+200*(p[1]-my),el:el('circle',{r:4.5,'class':'f'+k[2],'fill-opacity':.4},u)})});
 R.m=el('line',{x1:k[0]-60,x2:k[0]+60,'class':'l'+k[2],'stroke-width':4},u);R.t=tx(u,k[0],0,'',k[2].toUpperCase()+' h');return R});
S.dt=tx(d,180,266,'','b');S.de=tx(d,180,290,'差は 0 ＝ 研修の効果','b');
// 場面5
var e=S.e=el('g',{},svg),U=function(v){return 160-(v-1000)*.2};
el('line',{x1:20,x2:350,y1:160,y2:160,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},e);tx(e,20,152,'平均 1000万円','s','start');
tx(e,50,28,'先月','b');tx(e,250,28,'今月','b');
S.ar=[1400,600].map(function(v){var m=1000+.6*(v-1000),s=v>1000?1:-1,k=el('g',{},e);
 el('path',{d:hill(U,214,m,160,70,m-400,m+400),'class':'fd ld','fill-opacity':.2,'stroke-width':1.5},k);
 el('circle',{cx:50,cy:U(v),r:8,'class':'fd'},e);tx(e,50,U(v)+(s>0?-15:27),v+'','D b');tx(k,292,U(m)+7,m+'','D h','start');
 return{k:k,a:H.arrow(e,'d'),y0:U(v),y1:U(m)}});
S.x6=tx(e,158,82,'ずれ ×0.6','b');S.x7=tx(e,158,248,'ずれ ×0.6','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,Y=S.Y,Z=S.Z,V=S.V;
op(S.g,1-s(t,14.4,14.9));op(S.q,1-s(t,5,5.5));op(S.g1[0],s(t,1.4,2));op(S.g1[1],s(t,2.2,2.8));op(S.g2,s(t,3.1,3.7));op(S.c,s(t,5.5,6));
var n=0,m=0;S.pt.forEach(function(p){var u=Math.max(0,Math.min(1,(t-p.a)/1.1)),k=s(u,0,1),z=s(u,.1,.75);
 p.el.setAttribute('cx',(33+(p.x-33)*k).toFixed(1));p.el.setAttribute('cy',(Y(1400)+(p.y-Y(1400))*z).toFixed(1));op(p.el,u>0?1:0);if(u>=1){n++;m+=p.v}});
m=n?m/n:1400;var k=s(t,8.5,9);op(S.ml,k);op(S.mt,k);op(S.ms,k);S.ml.setAttribute('y1',Y(m));S.ml.setAttribute('y2',Y(m));S.mt.setAttribute('y',Y(m)+8);S.ms.setAttribute('y',Y(m)-14);S.mt.textContent=Math.round(m);
op(S.top,s(t,12.7,13.2));op(S.l14,s(t,5.6,6));
// 運の引き直し
op(S.w,io(t,14.9,15.4,21.8,22.2));var L=[85,-175,27,175,-85,-27],T=16.4,P=.55,j=Math.max(0,Math.min(5,Math.floor((t-T)/P))),f=s((t-T)/P-j,0,.45),v0=j?L[j-1]:160,v=v0+(L[j]-v0)*f;
if(t<T)v=160;var fin=s(t,T+6*P,T+6*P+.5);v*=1-fin;
S.lk.setAttribute('y',Math.min(Z(1240),Z(1240+v)));S.lk.setAttribute('height',Math.abs(Z(1240+v)-Z(1240)));op(S.lk,1-fin);
S.lt.setAttribute('y',Z(1240+v)+5);S.lt.textContent='運 '+(t<T?'？':(L[j]>0?'+':'−')+Math.abs(L[j]));op(S.lt,1-fin);
S.mk.forEach(function(e,i){op(e,t>T+P*(i+.45)?.75:0)});op(S.zl,fin);op(S.zt,fin);
// 下位10%
op(S.d,io(t,22.2,22.7,28.8,29.2));var g=[s(t,23.6,25),s(t,25.8,27.2)];
S.col.forEach(function(R,i){var u=g[i],y=V(649+140*u);R.p.forEach(function(p){p.el.setAttribute('cx',p.x);p.el.setAttribute('cy',V(p.a+(p.b-p.a)*u))});
R.m.setAttribute('y1',y);R.m.setAttribute('y2',y);R.t.setAttribute('y',54);R.t.textContent='+'+Math.round(140*u)+'万円';op(R.g,i?s(t,25.1,25.6):1)});
S.dt.textContent='先月の下位10%（平均649万円）→ 今月 789万円';op(S.dt,s(t,22.7,23.2));op(S.de,s(t,27.2,27.7));
// まとめ
op(S.e,s(t,29.1,29.6));var a=s(t,29.9,31);S.ar.forEach(function(r){r.a.set(64,r.y0,64+142*a,r.y0+(r.y1-r.y0)*a);op(r.k,s(t,30.8,31.4))});op(S.x6,s(t,30.4,31));op(S.x7,s(t,30.4,31))}});
/* aria: 約34秒のアニメーション。独立な3本の波A、B、Cがあり、BとCから同じAを引いていくと、2本の波が一緒に揺れ始めて相関が0から0.5に上がる。Aがたまたま低いと、BとAの差もCとAの差も同時に伸びるからである。 */
Teaser.start({day:31,bounds:[0,5,14.5,23,29.5,34],gate:4.6,
captions:[
'<span class="A">現行案A</span>、<span class="B">新案B</span>、<span class="D">新案C</span>に、別々のユーザーを同じ人数ずつ。「B−A」と「C−A」の誤差の相関は？',
'独立な3本の波。2本から<span class="A">A</span>を引いていくと、<span class="B">B−A</span>と<span class="D">C−A</span>が<b>一緒に揺れ始める</b>。',
'<span class="A">A</span>がたまたま低いと、2つの差が同時に伸びる。差の分散の<b>半分は、共有するAの分</b>。',
'本当は効果ゼロのとき、<span class="B">B</span>が偶然勝つと<span class="D">C</span>も勝ちやすい。2.5%ではなく<b style="white-space:nowrap">約18%</b>。',
'<b>同じAを引いた比較は似る。</b>「2案とも勝った」は、独立な証拠2つ分ではない。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,N=S.N=24;
// 24回分の誤差。3本の標本相関がちょうど0、分散が1になるように直交化する
var r=H.rng(2049),n=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())},W=[];
for(var k=0;k<3;k++){var v=[];for(i=0;i<N;i++)v.push(n());[v.map(function(){return 1})].concat(W).forEach(function(b){var p=0,q=0;for(i=0;i<N;i++){p+=v[i]*b[i];q+=b[i]*b[i]}v=v.map(function(x,i){return x-p/q*b[i]})});
 var s=0;v.forEach(function(x){s+=x*x});W.push(v.map(function(x){return x/Math.sqrt(s/N)}))}
S.W=W;S.px=function(i){return 76+11.8*i};
// 場面1・3・5：3群の位置と2つの差
var g=S.g=el('g',{},svg),X=S.X={b:80,a:180,c:280};
S.tr=el('line',{x1:20,x2:340,'class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},g);S.trt=tx(g,130,0,'本当の値','s');
S.lv=el('line',{x1:62,x2:298,'class':'la','stroke-width':1.5},g);
S.ab=H.arrow(g,'b');S.ac=H.arrow(g,'d');
S.dt=['a','b','c'].map(function(k,i){return el('circle',{cx:X[k],r:9,'class':['fa','fb','fd'][i]},g)});
S.nm=[tx(g,180,28,'A','A h'),tx(g,80,28,'B','B h'),tx(g,280,28,'C','D h')];
S.lb=tx(g,0,0,'B−A','B b','end');S.lc=tx(g,0,0,'C−A','D b','start');
S.q=el('g',{},svg);tx(S.q,180,232,'2つの差の誤差は、連動する？','b');tx(S.q,180,262,'独立だから 0？　それとも…','');
// 分散の内訳
var u=S.u=el('g',{},svg);S.bl=[];
[['B−A','B',196,'fb lb','B の分'],['C−A','D',236,'fd ld','C の分']].forEach(function(q){
 tx(u,20,q[2]+20,q[0],q[1]+' b','start');S.bl.push(el('rect',{x:70,y:q[2],width:130,height:30,'class':'fa la','fill-opacity':.25,'stroke-width':2},u));tx(u,135,q[2]+20,'A の分','A b');
 el('rect',{x:204,y:q[2],width:130,height:30,'class':q[3],'fill-opacity':.2,'stroke-width':2},u);tx(u,269,q[2]+20,q[4],q[1]+' b')});
S.hl=el('rect',{x:64,y:190,width:138,height:82,rx:6,fill:'none','class':'la','stroke-width':3,'stroke-dasharray':'7 5'},u);
S.ut=tx(u,180,292,'共通の1個分 ÷ 全体の2個分 ＝ 相関 0.5','b');
// 場面2：波
var c=S.c=el('g',{},svg);S.bd=[];var low=W[0].map(function(x,i){return[x,i]}).sort(function(a,b){return a[0]-b[0]}).slice(0,3);
low.forEach(function(p){S.bd.push(el('rect',{x:S.px(p[1])-5.5,y:36,width:11,height:216,fill:'var(--mk)'},c))});
S.wv=[['la','fa',68],['lb','fb',138],['ld','fd',212]].map(function(k){el('line',{x1:70,x2:350,y1:k[2],y2:k[2],'class':'li','stroke-width':1,'stroke-opacity':.35},c);
 return{y:k[2],p:el('path',{'class':k[0],fill:'none','stroke-width':3,'stroke-linejoin':'round'},c),d:el('path',{'class':k[1]},c)}});
tx(c,8,73,'A','A b','start');S.w1=tx(c,8,143,'','B b','start');S.w2=tx(c,8,217,'','D b','start');
S.wt=tx(c,8,26,'','A b','start');S.bt=tx(c,350,26,'A がたまたま低かった回','s','end');
S.cr=tx(c,350,284,'','h','end');tx(c,8,283,'下の2本の相関','b','start');
// 場面4：100回のうち C も勝つのは何回か
var e=S.e=el('g',{},svg);tx(e,20,32,'B が偶然勝った 100回','B b','start');S.gr=[];
for(i=0;i<100;i++){var x=30+19*(i%10),y=58+19*Math.floor(i/10);el('circle',{cx:x,cy:y,r:7,'class':'li',fill:'none','stroke-width':1,'stroke-opacity':.5},e);S.gr.push(el('circle',{cx:x,cy:y,r:7.5,'class':'fd'},e))}
tx(e,232,72,'2つの差の相関','s','start');S.er=tx(e,232,98,'','h','start');
tx(e,232,144,'C も勝つ','D b','start');S.ep=tx(e,232,172,'','D h','start');S.ei=tx(e,232,196,'独立なら 2.5%','s','start');
tx(e,20,276,'「勝つ」＝片側2.5%で有意。効果は両案ともゼロ','s','start');
// 相関 ρ のとき P(C>1.96 | B>1.96)
var ph=function(z){return Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)},T=[],a=0;for(i=0;i<=1600;i++){T.push(a);a+=.01*ph(-8+.01*i+.005)}
var Ph=function(z){if(z<-8)return 0;if(z>7.9)return 1;var q=(z+8)*100,j=Math.floor(q);return T[j]+(T[j+1]-T[j])*(q-j)};
S.pr=[];for(k=0;k<=50;k++){var R=k/100,m=0,w=0;for(i=0;i<500;i++){var z=1.96+.01*(i+.5),f=ph(z);w+=f;m+=f*Ph((R*z-1.96)/Math.sqrt(1-R*R))}S.pr.push(100*m/w)}
S.fi=tx(svg,180,270,'2つの差の相関 ＝ 1/2','h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,i;
// 3群の位置：場面1は上下にゆれて止まる。場面3は A だけ、次に B だけ、最後にまた A が下がる
var s3=t>14&&t<26,s5=t>=26,a,b,c,y0=s3?112:s5?142:122,U=s3?30:s5?38:34;
if(s5){a=-1.6+1.2*(1-s(t,30.3,31.8));b=1.1;c=.8}
else if(s3){a=-1.7*s(t,15.6,16.6)+1.7*s(t,17.2,17.9)-1.7*s(t,20.2,21.2);b=.6+1.2*s(t,18,18.6)-1.2*s(t,19,19.6);c=.5}
else{var k=1-s(t,2.6,3.8);a=-.7+k*1.1*Math.sin(3.1*t);b=.9+k*1.1*Math.sin(4.3*t+1);c=.4+k*1.1*Math.sin(3.7*t+4)}
var Y=function(v){return y0-U*v},ya=Y(a);
op(S.g,1-s(t,5,5.4)+io(t,14.5,15,22.5,23)+s(t,29.5,30));
S.tr.setAttribute('y1',y0);S.tr.setAttribute('y2',y0);S.trt.setAttribute('y',y0-7);S.lv.setAttribute('y1',ya);S.lv.setAttribute('y2',ya);
[b,a,c].forEach(function(v,i){var j=[1,0,2][i];S.dt[j].setAttribute('cy',Y(v))});
S.ab.set(X.b,ya,X.b,Y(b)+9);S.ac.set(X.c,ya,X.c,Y(c)+9);
var on=t<5.5?s(t,3,3.6):1;op(S.ab.g,on);op(S.ac.g,on);op(S.lb,on);op(S.lc,on);op(S.lv,on);
S.lb.setAttribute('x',X.b-14);S.lb.setAttribute('y',Math.max(y0+18,(ya+Y(b))/2+10));S.lc.setAttribute('x',X.c+14);S.lc.setAttribute('y',Math.max(y0+18,(ya+Y(c))/2+10));
op(S.q,s(t,3.4,4)*(1-s(t,5,5.4)));
op(S.u,io(t,18.6,19.3,22.5,23));op(S.hl,s(t,20.2,20.8));op(S.ut,s(t,21,21.6));
// 波：B−wA と C−wA
var w=s(t,8,12),V=[function(i){return S.W[0][i]},function(i){return S.W[1][i]-w*S.W[0][i]},function(i){return S.W[2][i]-w*S.W[0][i]}],n=(S.N-1)*s(t,5.6,7.6);
op(S.c,io(t,5.4,5.9,14.1,14.6));
S.wv.forEach(function(o,k){var d='',e='',x,y;for(i=0;i<S.N&&i<=n+.001;i++){x=S.px(i).toFixed(1);y=(o.y-13.5*V[k](i)).toFixed(1);d+=(i?'L':'M')+x+','+y;e+='M'+x+','+y+'m-3,0a3,3 0 1,0 6,0a3,3 0 1,0 -6,0'}o.p.setAttribute('d',d);o.d.setAttribute('d',e)});
S.w1.textContent=w>.02?'B−A':'B';S.w2.textContent=w>.02?'C−A':'C';S.wt.textContent='A を '+Math.round(100*w)+'% 引く';op(S.wt,s(t,7.6,8)*(1-s(t,12.2,12.6)));
S.cr.textContent=(w*w/(1+w*w)).toFixed(2);S.bd.forEach(function(e){op(e,s(t,12.2,12.8))});op(S.bt,s(t,12.2,12.8));
// 100回のうち
op(S.e,io(t,23,23.5,29.1,29.5));var R=50*s(t,24.6,27),j=Math.min(49,Math.floor(R)),p=S.pr[j]+(S.pr[j+1]-S.pr[j])*(R-j);
S.er.textContent=(R/100).toFixed(2);S.ep.textContent=(p<10?p.toFixed(1):Math.round(p))+'%';
S.gr.forEach(function(e,i){op(e,Math.max(0,Math.min(1,(p>10?Math.round(p):p)-i))*s(t,23.6,24.1))});op(S.ei,s(t,23.6,24.1));
op(S.fi,s(t,31.8,32.4));S.tr.setAttribute('opacity',1)}});
/* aria: 約34秒のアニメーション。購入額の予測の山は、通知数だけを知っても動かず細くもならない。ところが来訪回数を知ったあとに通知数を足すと、山は動き、さらに細くなる。通知で来ただけの来訪を差し引けるからである。 */
Teaser.start({day:32,bounds:[0,5.2,16,23.5,29.5,34],gate:4.8,
captions:[
'<span class="B">購入額</span>の予測に使う指標が2つ。<span class="D">通知数</span>は相関0。捨ててよい？',
'<span class="D">通知数</span>だけでは予測は動かない。<span class="A">来訪回数</span>を知ったあとに足すと、<b>動いて、細くなる</b>。',
'同じ10回の<span class="A">来訪</span>でも中身が違う。<span class="D">通知で来た分</span>を差し引くと、本人の買う気が見える。',
'この例で「相関の低い指標から捨てる」と、説明できる割合が56%から36%へ落ちる。',
'相関0の指標は、当てる道具ではなく、<b>ほかの指標の汚れを落とす道具</b>になりうる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k;
var X=S.X=function(v){return 180+48*v};
S.hill=function(m,v,B,h){return H.curve(function(x){var z=(x-180)/48-m;return B-h*Math.exp(-z*z/(2*v))/Math.sqrt(2*Math.PI*v)},12,348,110)};
// 場面1・2：予測の山と、知っている指標のつまみ
var g=S.g=el('g',{},svg);
S.gh=el('path',{d:S.hill(0,1,184,220),fill:'none','class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
S.hf=el('path',{'class':'fb','fill-opacity':.22},g);S.hc=el('path',{'class':'lb',fill:'none','stroke-width':3.5},g);
S.hm=el('line',{'class':'lb','stroke-width':1.5,y2:184},g);
el('line',{x1:12,x2:348,y1:184,y2:184,'class':'li','stroke-width':1.5},g);
tx(g,14,200,'少ない','s','start');tx(g,346,200,'多い','s','end');S.ht=tx(g,180,201,'購入額の予測','B b');
S.vl=tx(g,350,28,'残る分散','s','end');S.v=tx(g,350,52,'','B h','end');tx(g,180,295,'来訪回数と通知数の相関は 0.6','s');S.say=tx(g,12,30,'','b','start');
S.row=[['来訪回数','A','a',232],['通知数','D','d',264]].map(function(r){var u=el('g',{},g);tx(u,14,r[3]+5,r[0],r[1]+' b','start');
 el('line',{x1:110,x2:330,y1:r[3],y2:r[3],'class':'l'+r[2],'stroke-width':4,'stroke-linecap':'round','stroke-opacity':.35},u);
 return{u:u,k:el('circle',{r:10,cy:r[3],'class':'f'+r[2]},u)}});
var q=S.q=el('g',{},svg);
[['来訪回数','A','la fa',60,'相関 0.6'],['通知数','D','ld fd',180,'相関 0']].forEach(function(r,j){var y=r[3];
 el('rect',{x:20,y:y,width:104,height:46,rx:8,'class':r[2],'fill-opacity':.18,'stroke-width':2},q);tx(q,72,y+28,r[0],r[1]+' b');
 var a=H.arrow(q,j?'d':'a');a.set(132,y+23,228,143+(j?14:-14));if(j)a.g.firstChild.setAttribute('stroke-dasharray','2 9');tx(q,j?196:200,j?206:84,r[4],r[1]+' b','start')});
el('rect',{x:236,y:114,width:104,height:58,rx:8,'class':'fb lb','fill-opacity':.18,'stroke-width':2},q);tx(q,288,148,'購入額','B b');
S.tz=el('g',{},q);tx(S.tz,72,254,'捨てる？　残す？','b');
// 場面3：来訪10回の中身
var p=S.p=el('g',{},svg);S.ds=[];
[[74,2,'ユーザー1'],[192,7,'ユーザー2']].forEach(function(r,j){tx(p,20,r[0]-26,r[2]+'：来訪10回','b','start');
 for(i=0;i<10;i++)S.ds.push({y:r[0],i:i,n:i>=10-r[1],c:el('circle',{cx:32+33*i,cy:r[0],r:11},p)})});
S.pt=[[2,74],[7,192]].map(function(r){return tx(p,344,r[1]+36,'通知で '+r[0]+'回','D b','end')});
S.pb=[[8,74,'買う気は強い'],[3,192,'買う気は弱い']].map(function(r){var u=el('g',{},p);el('path',{d:'M21,'+(r[1]+22)+'H'+(43+33*(r[0]-1)),'class':'lb','stroke-width':4},u);tx(u,21,r[1]+45,'自分から '+r[0]+'回 → '+r[2],'B b','start');return u});
tx(p,350,28,'回数は説明用の例','s','end');
// 場面4：説明できる割合
var d=S.d=el('g',{transform:'translate(0,12)'},svg);
S.cd=[['来訪回数','A','la fa','相関 0.6'],['通知数','D','ld fd','相関 0']].map(function(r,j){var u=el('g',{},d);
 el('rect',{x:20+166*j,y:40,width:154,height:60,rx:8,'class':r[2],'fill-opacity':.18,'stroke-width':2},u);tx(u,97+166*j,66,r[0],r[1]+' b');tx(u,97+166*j,87,'購入額と'+r[3],'s');return u});
S.cx=el('path',{d:'M196,46L330,94M330,46L196,94','class':'li','stroke-width':3},d);
tx(d,20,150,'購入額のばらつきのうち','b','start');tx(d,20,170,'説明できる割合','b','start');S.dn=tx(d,340,168,'','B h','end');
el('rect',{x:20,y:186,width:320,height:44,'class':'li',fill:'none','stroke-width':1.5},d);S.db=el('rect',{x:20,y:186,height:44,'class':'fb','fill-opacity':.55},d);
S.dl=el('g',{},d);el('rect',{x:20+320*.36,y:186,width:320*.2025,height:44,'class':'ld',fill:'none','stroke-width':2.5,'stroke-dasharray':'5 4'},S.dl);
tx(S.dl,20+320*.46,256,'20ポイントの損','D b');
// まとめ
var e=S.e=el('g',{},svg);S.fh=[[1,'li','何も使わない＝通知数だけ','',1],[.64,'la','来訪回数だけ','A',.64],[.4375,'lb','来訪回数＋通知数','B',.4375]].map(function(r,j){var u=el('g',{},e);
 if(j==2)el('path',{d:S.hill(0,r[0],206,270)+'z','class':'fb','fill-opacity':.2},u);
 el('path',{d:S.hill(0,r[0],206,270),fill:'none','class':r[1],'stroke-width':j==2?4:2.5,'stroke-dasharray':j?'none':'5 4'},u);
 var y=[240,262,284][j];el('line',{x1:40,x2:70,y1:y-5,y2:y-5,'class':r[1],'stroke-width':j==2?4:2.5,'stroke-dasharray':j?'none':'5 4'},u);tx(u,80,y,r[2],r[3]+' b','start');tx(u,330,y,r[4]===1?'1.00':r[4]+'',r[3]+' b','end');return u});
el('line',{x1:12,x2:348,y1:206,y2:206,'class':'li','stroke-width':1.5},e);tx(e,350,28,'予測に残る分散','s','end');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X;
op(S.q,1-s(t,5.2,5.7));op(S.tz,s(t,2.4,3));
op(S.g,io(t,5.6,6.1,15.6,16));
// n=通知数を知っている度合い、v=来訪回数を知っている度合い、x2=通知数の値（来訪回数は +1）
var n=s(t,6.4,6.8)*(1-s(t,8.9,9.3))+s(t,11.2,11.8),v=s(t,9.5,10.4),x2=-1.8+3.6*s(t,7,8.4)-3*s(t,8.9,9.3)+3*s(t,12.4,14.2);
var m=v*(.48+n*(.27-.5625*x2)),q=1-v*(.36+n*.2025),d=S.hill(m,q,184,220),top=184-220/Math.sqrt(2*Math.PI*q);
S.hf.setAttribute('d',d+'V184H12z');S.hc.setAttribute('d',d);S.hm.setAttribute('x1',X(m));S.hm.setAttribute('x2',X(m));S.hm.setAttribute('y1',top);
S.v.textContent=q.toFixed(2);op(S.gh,v);
S.row[0].k.setAttribute('cx',260);op(S.row[0].u,.25+.75*v);op(S.row[0].k,v);S.row[1].k.setAttribute('cx',220+50*x2);op(S.row[1].u,.25+.75*n);op(S.row[1].k,n);
S.say.textContent=t<9.1?'通知数だけ → 動かない':t<11.2?'来訪回数だけ':'両方';op(S.say,t<9.1?io(t,7,7.4,8.7,9.1):t<11.2?io(t,9.6,10,10.9,11.2):s(t,11.3,11.7));
// 来訪10回の中身
op(S.p,io(t,16.1,16.6,23.1,23.5));var a=s(t,17.4,18.2),f=s(t,19.6,20.8);
S.ds.forEach(function(o){var u=Math.max(0,Math.min(1,(t-17.4-.05*o.i)/.4));o.c.setAttribute('class',o.n&&u>.5?'fd':'fa');o.c.setAttribute('cy',o.y+(o.n?26*f:0));op(o.c,o.n?1-f:1)});
S.pt.forEach(function(e){op(e,a*(1-s(t,19.4,19.8)))});S.pb.forEach(function(e){op(e,s(t,20.7,21.3))});
// 説明できる割合
op(S.d,io(t,23.6,24.1,29.1,29.5));var z=s(t,26,27.2);op(S.cd[1],1-.75*s(t,25.5,26));op(S.cx,s(t,25.5,26));
var w=.5625-.2025*z;S.db.setAttribute('width',320*w);S.dn.textContent=Math.round(100*w)+'%';op(S.dl,z);
op(S.e,s(t,29.6,30.1));S.fh.forEach(function(e,i){op(e,s(t,30+.8*i,30.6+.8*i))})}});
/* aria: 約34秒のアニメーション。ボット利用と購入額の点の雲は右上がりで相関0.48。来訪日数で3色に塗り、来訪日数の影響を引いて雲を同じ中心に重ねると、傾きが消えて相関は0になる。来訪日数が両方を動かしていただけなので、ボットだけを増やしても購入額は動かない。 */
Teaser.start({day:33,bounds:[0,5,14,21.5,28.5,33.5],gate:4.6,
captions:[
'<b>ボットをよく使う人ほど、購入額が多い</b>。相関は0.48。ボットへの導線を強くすれば、購入額は伸びる？',
'来訪日数が<span class="A">少ない人</span>から<span class="D">多い人</span>へ色分け。雲を<b>同じ中心に揃える</b>と、傾きは消える。',
'<b>来訪日数</b>が増えると、ボット利用も購入額も一緒に上がる。それだけで相関0.48ができる。',
'導線でボットだけを増やしても、来訪日数は変わらない。だから<b>購入額も動かない</b>。',
'<b>相関0.48と偏相関0は、同じデータで両立する。</b><b>共通の原因</b>を揃えてから、もう一度見る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,N=120;
// 120人：来訪日数 Z と2つの残差。標本相関が本文の値にちょうど一致するように直交化する
var r=H.rng(72),n=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())},W=[];
for(var k=0;k<3;k++){var v=[];for(i=0;i<N;i++)v.push(n());[v.map(function(){return 1})].concat(W).forEach(function(b){var p=0,q=0;for(i=0;i<N;i++){p+=v[i]*b[i];q+=b[i]*b[i]}v=v.map(function(x,i){return x-p/q*b[i]})});
 var s=0;v.forEach(function(x){s+=x*x});W.push(v.map(function(x){return x/Math.sqrt(s/N)}))}
var so=W[0].slice().sort(function(a,b){return a-b});
S.P=W[0].map(function(z,i){return{z:z,x:.8*z+.6*W[1][i],y:.6*z+.8*W[2][i],c:z<so[N/3]?0:z<so[2*N/3]?1:2}});
// w=0：そのまま、w=1：来訪日数の影響を全部引く
S.dots=function(E,w,cx,cy,U,R){var d=['','',''];if(!E.length)E=[E];S.P.forEach(function(p){d[p.c]+='M'+(cx+U*(p.x-.8*w*p.z)-R).toFixed(1)+','+(cy-U*(p.y-.6*w*p.z)).toFixed(1)+'a'+R+','+R+' 0 1,0 '+2*R+',0a'+R+','+R+' 0 1,0 '+-2*R+',0'});E.forEach(function(e,i){e.setAttribute('d',E.length>1?d[i]:d.join(''))})};
S.line=function(e,w,cx,cy,U,L){var b=.48*(1-w)*(1-w)/(1-.64*(2*w-w*w)),l=L*(1-.35*w);e.setAttribute('x1',cx-U*l);e.setAttribute('x2',cx+U*l);e.setAttribute('y1',cy+U*l*b);e.setAttribute('y2',cy-U*l*b)};
var three=function(p){return['fa','fb','fd'].map(function(c){return el('path',{'class':c,'fill-opacity':.75},p)})};
// 場面1・2
var g=S.g=el('g',{},svg);el('path',{d:'M36,40V262H346',fill:'none','class':'li','stroke-width':1.5},g);tx(g,36,30,'購入額','b');tx(g,346,281,'ボット利用','b','end');
S.gr=el('path',{style:'fill:var(--sub)','fill-opacity':.75},g);S.d3=three(g);S.ln=el('line',{'class':'li',style:'stroke:var(--ink)','stroke-width':3.5,'stroke-linecap':'round'},g);
S.ct=tx(g,346,30,'','h','end');
S.lg=el('g',{},g);tx(S.lg,36,282,'来訪','s','start');[['少','A','fa'],['中','B','fb'],['多','D','fd']].forEach(function(q,i){el('circle',{cx:76+42*i,cy:277.5,r:5,'class':q[2]},S.lg);tx(S.lg,86+42*i,282,q[0],q[1]+' b','start')});
// 場面3・4：水位でつながる3つの箱
var b=S.b=el('g',{},svg),ink='stroke:var(--ink)',V=function(x1,y1,x2,y2,p){var a=H.arrow(p,'i');a.g.lastChild.setAttribute('style','fill:var(--sub)');a.set(x1,y1,x2,y2);return a};
S.bx=[[145,40,'来訪日数'],[24,164,'ボット利用'],[266,164,'購入額']].map(function(q,i){
 var f=el('rect',{x:q[0],width:70,'fill-opacity':.55},b);el('rect',{x:q[0],y:q[1],width:70,height:84,'class':'li',fill:'none','stroke-width':2},b);
 tx(b,q[0]+35,i?q[1]+103:30,q[2],'b');return{f:f,y:q[1]}});
S.add=el('rect',{x:24,width:70,style:'fill:var(--ink)','fill-opacity':.45},b);
S.a1=V(139,100,74,154,b);S.a2=V(221,100,286,154,b);
S.t1=tx(b,92,118,'0.8','b','end');S.t2=tx(b,268,118,'0.6','b','start');
S.m3=el('g',{},b);tx(S.m3,180,186,'来訪日数を通る分','s');tx(S.m3,180,208,'0.8×0.6 ＝ 0.48','b');S.m4=tx(b,180,238,'直接の分は 0','b');
S.cut=el('path',{d:'M94,114l26,26M120,114l-26,26',style:ink,'stroke-width':4,'stroke-linecap':'round'},b);
S.pu=el('g',{},b);S.pa=V(108,240,108,180,S.pu);tx(S.pu,120,206,'導線で','b','start');tx(S.pu,120,226,'増やす','b','start');S.no=tx(b,258,216,'','b','end');
tx(b,180,293,'共通の原因が来訪日数だけの場合','s');
// 場面5
var e=S.e=el('g',{},svg);[[92,0,'混ぜて見る','相関 0.48'],[268,1,'来訪日数を揃える','偏相関 0']].forEach(function(q){
 el('rect',{x:q[0]-82,y:54,width:164,height:164,rx:8,'class':'li',fill:'none','stroke-width':1.5},e);tx(e,q[0],40,q[2],'b');tx(e,q[0],250,q[3],'h');
 S.dots(three(e),q[1],q[0],136,29,2.6);S.line(el('line',{style:'stroke:var(--ink)','stroke-width':3.5,'stroke-linecap':'round'},e),q[1],q[0],136,29,2.3)});
tx(e,180,282,'横：ボット利用　縦：購入額','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.g,1-s(t,13.6,14.1));var w=s(t,8,11.2),k=s(t,5.4,6.4);
S.dots(S.d3,w,190,152,43,4);S.dots(S.gr,0,190,152,43,4);
S.line(S.ln,w,190,152,43,2.4);op(S.ln,s(t,1.4,2.2));
S.d3.forEach(function(e){op(e,k)});op(S.gr,1-k);op(S.lg,s(t,5.6,6.4));
var c=.48*(1-w)*(1-w)/Math.sqrt((1-.64*(2*w-w*w))*(1-.36*(2*w-w*w)));S.ct.textContent=(w>.99?'偏相関 ':'相関 ')+c.toFixed(2);
// 水位
op(S.b,io(t,14.1,14.6,28.1,28.5));var z=t<21?1.1*Math.sin((t-15)*2*Math.PI/3.2)*s(t,15,15.4)*(1-s(t,18.4,19.4)):0,p=1.2*s(t,23.6,24.8);
var co=['fa','fb','fd'][z<-.43?0:z<.43?1:2];
[z,.8*z,.6*z].forEach(function(v,i){var h=42+30*v,f=S.bx[i].f;f.setAttribute('y',S.bx[i].y+84-h);f.setAttribute('height',h);f.setAttribute('class',co)});
S.add.setAttribute('y',164+42-30*p);S.add.setAttribute('height',30*p);
var c4=s(t,21.8,22.4);op(S.m3,s(t,18.6,19.2)*(1-s(t,21.3,21.8)));op(S.m4,s(t,19.4,20)*(1-s(t,21.3,21.8)));
op(S.a1.g,1-.75*c4);op(S.t1,1-c4);op(S.cut,c4);op(S.pu,s(t,22.8,23.4));S.pa.set(108,236,108,236-64*Math.max(.25,p/1.2));
S.no.textContent=t<21?'':'変わらない';op(S.no,s(t,25,25.6));
op(S.e,s(t,28.6,29.2))}});
/* aria: 約33秒のアニメーション。平面に散らばる300個の点を、時計の針のような線が一周して原点からの距離のまま集め、下に積み上げると、山は0ではなく1にできる。原点は濃いが、原点に近い輪ほど面積が狭いためである。相関0.5の2つの指標が両方プラスになる角度は120度で、確率は3分の1になる。 */
Teaser.start({day:34,bounds:[0,5.4,15,22.3,29,33.5],gate:5,
captions:[
'差のないA/Aテスト。独立な2指標の <span style="white-space:nowrap">z 値</span>を<span class="A">点</span>で打つと、原点が一番濃い。<span class="D">原点からの距離</span>も0が多い？',
'<span class="A">点</span>を<span class="D">距離</span>のまま1本の針に集めて、下に積む。一番多い距離は、0ではなく<b>1</b>。',
'原点は<span class="A">濃い</span>が、近くの<span class="B">輪は狭い</span>。濃さと広さを掛けた<span class="D">点の数</span>は、r＝1 で最大。',
'角度はどの向きも同じ確率。相関0.5は60°離れた2つの向きなので、効果ゼロでも<span class="D">両方プラス</span>が3回に1回。',
'<span class="A">濃さ</span>に<span class="B">輪の広さ r</span> が掛かって、<span class="D">山は1</span>にできる。√(2π) の π も、この円から来る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,N=300,r=H.rng(34),TP=2*Math.PI;
// 300個の代表点：距離は確率を300等分した値、角度は1周を300等分して順番を混ぜたもの
var ord=[];for(i=0;i<N;i++)ord.push([r(),i]);ord.sort(function(a,b){return a[0]-b[0]});
var ap=[];for(i=0;i<N;i++)ap.push([r(),i]);ap.sort(function(a,b){return a[0]-b[0]});
var X=S.X=function(v){return 40+85*v},pile={};
S.P=ord.map(function(o,k){var R=Math.sqrt(-2*Math.log(1-(o[1]+.5)/N)),b=Math.floor(R/.25),n=pile[b]=(pile[b]||0)+1;
 return{r:R,a:TP*(ap[k][1]+r())/N,ex:X(.25*b+.125)+((n-1)%2?4.6:-4.6),ey:264-3.8-7.6*Math.floor((n-1)/2)}});
S.f=function(v){return v*Math.exp(-v*v/2)};
S.dots=function(a,q){for(var d='',i=0;i<a.length;i++)d+='M'+(a[i][0]-q).toFixed(1)+','+a[i][1].toFixed(1)+'a'+q+','+q+' 0 1,0 '+2*q+',0a'+q+','+q+' 0 1,0 '+-2*q+',0';return d||'M0,0'};
// 場面3の輪（点より下に置く）
var w=S.w=el('g',{},svg);S.ring=el('circle',{cx:104,cy:112,'class':'lb',fill:'none','stroke-width':7,'stroke-opacity':.75},w);
// 場面4の扇（点より下に置く）
var c=S.c=el('g',{},svg);S.fan=el('path',{'class':'fd','fill-opacity':.2},c);
S.bd=[0,1].map(function(){return el('line',{'class':'li','stroke-width':1.3,'stroke-dasharray':'4 4'},c)});
// 場面5の輪
var e=S.e=el('g',{},svg);el('path',{d:'M105,152A75,75 0 0 1 255,152H205A25,25 0 0 0 155,152z','class':'fb','fill-opacity':.28},e);
// 場面1の軸
var q=S.q=el('g',{},svg);el('path',{d:'M58,130H302M180,18V242','class':'li','stroke-width':1.2},q);
tx(q,308,135,'指標1','s','start');tx(q,188,28,'指標2','s','start');
S.ask=el('g',{},svg);tx(S.ask,180,268,'原点からどれくらい離れた所に落ちやすい？','b');tx(S.ask,180,291,'0の近く？　1あたり？　2あたり？','');
// 場面2：積む軸
var g=S.g=el('g',{},svg);S.mk=el('rect',{x:X(.5),y:66,width:85,height:198,fill:'var(--mk)','fill-opacity':.55},g);
// 点
S.pa=el('path',{'class':'fa','fill-opacity':.75},svg);S.pd=el('path',{'class':'fd','fill-opacity':.85},svg);
S.hand=el('line',{'class':'ld','stroke-width':2.5,'stroke-linecap':'round'},svg);
S.ax=el('g',{},svg);el('path',{d:'M'+X(0)+',264H350','class':'li','stroke-width':1.5},S.ax);
[0,1,2,3].forEach(function(v){tx(S.ax,X(v),281,''+v,v===1?'b':'s')});S.al=tx(S.ax,350,296,'原点からの距離 r','D','end');
S.cv=el('path',{d:H.curve(function(x){return 264-285*S.f((x-40)/85)},X(0),X(3.6)),'class':'ld',fill:'none','stroke-width':3},g);
S.t1=el('g',{},g);tx(S.t1,X(1),34,'0.5〜1.5 に','D b');tx(S.t1,X(1),58,'56%','D h');
S.t0=el('g',{},g);tx(S.t0,8,118,'0.5以内','b','start');tx(S.t0,8,138,'12%','b','start');
// 場面3：濃さ×広さ
S.bar=[['濃さ','A','a',34],['輪の広さ r','B','b',88],['掛けると','D','d',142]].map(function(o){tx(w,226,o[3],o[0],o[1]+' b','start');
 return[el('rect',{x:226,y:o[3]+8,height:13,'class':'f'+o[2]},w),tx(w,352,o[3],'',o[1]+' b','end')]});
S.tr=el('path',{'class':'ld',fill:'none','stroke-width':3},w);S.td=el('circle',{r:6,'class':'fd'},w);S.tl=tx(w,X(1),194,'r＝1 で最大','D b');
// 場面4：2つの向き
S.ar=[0,1].map(function(){var a=H.arrow(c,'i');a.g.lastChild.setAttribute('style','fill:var(--sub)');return a});
S.n1=tx(c,308,155,'指標1','b','start');S.n2=tx(c,0,0,'指標2','b','start');
S.co=tx(c,8,28,'','b','start');S.pc=tx(c,352,288,'','D h','end');S.pd2=tx(c,8,288,'','','start');
// 場面5：上半分の平面と、同じ横軸の密度
el('path',{d:'M8,152H352','class':'li','stroke-width':1.3},e);
el('path',{d:'M180,268'+H.curve(function(x){return 268-140*S.f((x-180)/50)},180,350).replace('M','L')+'V268z','class':'fd ld','fill-opacity':.22,'stroke-width':3},e);
el('path',{d:'M176,268H352','class':'li','stroke-width':1.5},e);el('path',{d:'M230,152V268','class':'ld','stroke-width':2,'stroke-dasharray':'5 4'},e);
[0,1,2,3].forEach(function(v){tx(e,180+50*v,285,''+v,v===1?'D b':'s')});
tx(e,16,196,'輪の広さ r','B b','start');var u=tx(e,16,222,'× 濃さ e','A b','start');el('tspan',{'baseline-shift':'super','font-size':'70%'},u,'−r²/2');
tx(e,16,248,'＝ 距離の密度','D b','start');tx(e,300,208,'山は r＝1','D b');
return S},
render:function(S,t,H){var put=function(e,d){if(e._d!==d){e._d=d;e.setAttribute('d',d)}}; // 点が動いたときだけ書き直す
var s=H.seg,op=H.op,io=H.io,X=S.X,i,A=[],D=[],TP=2*Math.PI,q=2.7;
op(S.q,1-s(t,9.9,10.3));op(S.ask,s(t,3,3.6)*(1-s(t,5.3,5.7)));op(S.g,1-s(t,14.8,15.2));op(S.w,io(t,15.3,15.9,22,22.4));op(S.c,io(t,22.5,23,28.7,29.1));op(S.e,s(t,29.2,29.8));
if(t<15){ // 針が一周して集め、下に積む
var phi=TP*s(t,6.2,9.7);
S.P.forEach(function(p,k){if(k>=300*Math.min(1,t/2.6+.02))return;var hit=t>6.2&&p.a<=phi,a=hit?phi:p.a,x=180+32*p.r*Math.cos(a),y=130-32*p.r*Math.sin(a);
 var m=s(t,10.3+.35*p.r,11.2+.35*p.r);x+=(p.ex-x)*m;y+=(p.ey-y)*m*m;(hit?D:A).push([x,y])});
if(t>10)q=2.7+.9*s(t,10.3,11.2);
S.hand.setAttribute('x1',180);S.hand.setAttribute('y1',130);S.hand.setAttribute('x2',180+120*Math.cos(phi));S.hand.setAttribute('y2',130-120*Math.sin(phi));
}else if(t<22.4)S.P.forEach(function(p){A.push([104+27*p.r*Math.cos(p.a),112-27*p.r*Math.sin(p.a)])});
else if(t<29.1){var al=(90-30*s(t,24.6,26.4))*Math.PI/180;S.P.forEach(function(p){var a=p.a>Math.PI?p.a-TP:p.a;(a>al-Math.PI/2&&a<Math.PI/2?D:A).push([180+32*p.r*Math.cos(a),150-32*p.r*Math.sin(a)])});
 var P=function(a,R){return[180+R*Math.cos(a),150-R*Math.sin(a)]},b=P(al-Math.PI/2,118),y=P(al,118),z=P(al+Math.PI/2,118);
 S.fan.setAttribute('d','M180,150L'+b[0]+','+b[1]+'A118,118 0 0 0 180,32z');
 S.bd[0].setAttribute('x1',180);S.bd[0].setAttribute('x2',180);S.bd[0].setAttribute('y1',32);S.bd[0].setAttribute('y2',268);
 S.bd[1].setAttribute('x1',b[0]);S.bd[1].setAttribute('y1',b[1]);S.bd[1].setAttribute('x2',z[0]);S.bd[1].setAttribute('y2',z[1]);
 S.ar[0].set(180,150,300,150);S.ar[1].set(180,150,y[0],y[1]);S.n2.setAttribute('x',y[0]+8);S.n2.setAttribute('y',y[1]+8);
 var dg=180-al*180/Math.PI;S.co.textContent='相関 '+Math.cos(al).toFixed(1);S.pc.textContent='両方プラス '+Math.round(dg/3.6)+'%';S.pd2.textContent=Math.round(dg)+'°÷360°'}
else S.P.forEach(function(p){if(p.a<Math.PI&&p.r<3.3)A.push([180+50*p.r*Math.cos(p.a),152-50*p.r*Math.sin(p.a)])});
put(S.pa,S.dots(A,q));put(S.pd,S.dots(D,q));
var o=(1-s(t,14.7,15))+io(t,15.3,15.9,22,22.4)*.55+io(t,22.5,23,28.7,29.1)+s(t,29.2,29.8)*.8;op(S.pa,o);op(S.pd,o);
op(S.hand,io(t,5.8,6.2,10.1,10.4));op(S.ax,io(t,10,10.5,22,22.4));op(S.al,t<22?s(t,10,10.5):0);
op(S.cv,s(t,12.6,13.2));op(S.mk,s(t,12.7,13.2));op(S.t1,s(t,12.9,13.4));op(S.t0,s(t,13.1,13.6));
// 輪が外へ広がる
var R=3.3*s(t,16,19.3)-2.3*s(t,19.6,20.7),mx=t>19.3?3.3:R,v=[Math.exp(-R*R/2),R,S.f(R)],k=[100,34,100];
S.ring.setAttribute('r',Math.max(3.5,27*R));S.bar.forEach(function(b,i){b[0].setAttribute('width',Math.max(0,k[i]*v[i]).toFixed(1));b[1].textContent=v[i].toFixed(2)});
S.tr.setAttribute('d',H.curve(function(x){return 264-92*S.f((x-40)/85)},40,X(mx)+.1));S.td.setAttribute('cx',X(R));S.td.setAttribute('cy',264-92*S.f(R));op(S.tl,s(t,20.5,21))}});
/* aria: 約33秒のアニメーション。3群の割り付けのずれを3本の軸で打った点の雲を回していくと、真横から見たとき1本の線になり、点が平らな壁の上だけにあると分かる。動ける方向は2つなので、比べる境界は7.81ではなく5.99で、今日の値6.72は外に出る。相関のある2指標では、雲が丸くなるまで空間を伸ばすと珍しい組み合わせが遠くへ離れる。 */
Teaser.start({day:35,bounds:[0,5.6,14.6,22.2,29.2,33.6],gate:5.2,
captions:[
'3群均等のはずが、このずれ。標準化して2乗し、<b>3つ足す</b>と<span class="D">6.72</span>。自由度3の境界と比べて正常？',
'差のない割り付けを300回。<span class="A">3つのずれ</span>は合計がいつも0なので、立体に見えて<b>1枚の壁</b>の上だけにある。',
'壁の正面から見る。<span class="B">自由度2の境界 5.99</span> なら外は5%。<span class="D">今日の6.72</span>は外なので、割り付けを疑う。',
'相関0.8の2指標。<span class="B">雲が丸くなる</span>まで空間を伸ばして測ると、<span class="D">珍しい組み合わせの日</span>が遠く離れる。',
'<b>自由度</b>は、足した個数ではなく<span class="B">動ける方向の数</span>。合計が固定なら1つ減る。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,N=300,r=H.rng(351);
// 壁の上の代表点300個：距離²は自由度2のカイ2乗を300等分、角度は1周を300等分して混ぜたもの
var ap=[];for(i=0;i<N;i++)ap.push([r(),i]);ap.sort(function(a,b){return a[0]-b[0]});
S.P=ap.map(function(o,k){var R=Math.sqrt(-2*Math.log(1-(k+.5)/N)),a=2*Math.PI*(o[1]+r())/N;return{r:R,p:R*Math.cos(a),q:R*Math.sin(a),o:r()}});
S.dots=function(a,q){for(var d='',i=0;i<a.length;i++)d+='M'+(a[i][0]-q).toFixed(1)+','+a[i][1].toFixed(1)+'a'+q+','+q+' 0 1,0 '+2*q+',0a'+q+','+q+' 0 1,0 '+-2*q+',0';return d||'M0,0'};
// 今日のずれ (2, −0.4, −1.6) を壁の上の座標に直す
S.E=[[1/Math.SQRT2,1/Math.sqrt(6)],[-1/Math.SQRT2,1/Math.sqrt(6)],[0,-2/Math.sqrt(6)]];var Y=[2,-.4,-1.6];
S.T=[0,1].map(function(k){return Y[0]*S.E[0][k]+Y[1]*S.E[1][k]+Y[2]*S.E[2][k]});
// 場面1
var g=S.g=el('g',{},svg);el('line',{x1:176,x2:176,y1:24,y2:142,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},g);tx(g,176,18,'期待 10000人','s');
S.row=[['A群',10200],['B群',9960],['C群',9840]].map(function(o,i){var y=46+40*i,d=o[1]-10000;tx(g,8,y+5,o[0],'b','start');tx(g,46,y+5,o[1]+'人','','start');
 return{d:d,b:el('rect',{y:y-10,height:20,'class':'fa','fill-opacity':.75},g),t:tx(g,352,y+5,(d*d/10000).toFixed(2),'b','end')}});
tx(g,352,18,'ずれ²÷期待','s','end');el('line',{x1:270,x2:352,y1:146,y2:146,'class':'li','stroke-width':1.5},g);S.sum=tx(g,352,172,'','D h','end');
S.ask=el('g',{},g);tx(S.ask,180,220,'3つ足したから、自由度3の境界 7.81 と比べる？','b');tx(S.ask,180,250,'6.72 ＜ 7.81 だから、割り付けは正常？','');tx(S.ask,180,278,'それとも、比べる境界が違う？','');
// 場面2・3・5：立体
var v=S.v=el('g',{},svg);S.ball=el('circle',{'class':'li',fill:'none','stroke-width':1.3,'stroke-dasharray':'4 5'},v);
S.wall=el('path',{'class':'fa la','fill-opacity':.12,'stroke-width':1.5,'stroke-opacity':.6},v);
S.ax=['A','B','C'].map(function(n){return[el('line',{'class':'li','stroke-width':1.8},v),tx(v,0,0,n,'b')]});
S.pa=el('path',{'class':'fa','fill-opacity':.7},svg);S.pd=el('path',{'class':'fd'},svg);
S.bl=tx(v,180,22,'3方向とも自由なら、点線の球に広がる','s');S.zero=tx(v,180,266,'Aのずれ＋Bのずれ＋Cのずれ＝0','');S.two=tx(v,180,292,'動ける方向は 2つ','h');
var c=S.c=el('g',{},svg);S.cir=el('circle',{cx:180,cy:112,'class':'lb',fill:'none','stroke-width':3},c);S.today=el('circle',{r:6,'class':'fd'},c);
tx(c,352,28,'境界の外','D','end');S.out=tx(c,352,54,'','D h','end');
el('line',{x1:16,x2:352,y1:250,y2:250,'class':'li','stroke-width':1.5},c);S.V=function(x){return 16+30*x};tx(c,16,267,'0','s');tx(c,352,292,'3つの2乗の和','s','end');
el('circle',{cx:S.V(6.72),cy:250,r:6.5,'class':'fd'},c);tx(c,S.V(6.72)+2,227,'今日 6.72','D b','start');
el('line',{x1:S.V(7.81),x2:S.V(7.81),y1:243,y2:257,'class':'li','stroke-width':2.5},c);S.g3=tx(c,S.V(7.81)-6,272,'7.81（自由度3）','s','start');
S.bm=el('line',{y1:236,y2:260,'class':'lb','stroke-width':4,'stroke-linecap':'round'},c);S.bt=tx(c,0,280,'','B b','end');
// 場面4：マハラノビス距離
var m=S.m=el('g',{},svg);S.el=el('path',{'class':'lb fb','fill-opacity':.08,'stroke-width':2.5},m);
S.ln=[0,1].map(function(i){return el('line',{x1:138,y1:136,'class':i?'ld':'li','stroke-width':2.5},m)});
S.dt=[el('circle',{r:7,style:'fill:var(--ink)'},m),el('circle',{r:7,'class':'fd'},m)];
tx(m,8,24,'どちらの日も、指標1つずつの z 値は 1.96 以内','s','start');
S.d1=tx(m,352,62,'','b','end');tx(m,352,42,'同じ向きにずれた日','','end');S.s1=tx(m,352,82,'ふつう','','end');
S.d2=tx(m,352,272,'','D h','end');tx(m,352,248,'逆向きにずれた日','D','end');S.s2=tx(m,352,292,'1万回に4回','D b','end');
// 場面5
var e=S.e=el('g',{},svg);S.ar=[H.arrow(e,'b'),H.arrow(e,'b'),H.arrow(e,'b'),H.arrow(e,'b')];
S.nl=el('line',{'class':'li','stroke-width':3,'stroke-dasharray':'3 5'},e);S.nx=el('path',{'class':'li','stroke-width':3.5,fill:'none','stroke-linecap':'round'},e);
tx(e,180,25,'この向きには動けない','');
tx(e,180,268,'自由度 3 − 1 ＝ 2','h');tx(e,180,291,'k 群の割り付けチェックなら k−1','s');
return S},
render:function(S,t,H){var put=function(e,d){if(e._d!==d){e._d=d;e.setAttribute('d',d)}}; // 点が動いたときだけ書き直す
var s=H.seg,op=H.op,io=H.io,A=[],D=[],i;
op(S.g,1-s(t,5.5,5.9));var sm=0;S.row.forEach(function(o,i){var k=s(t,.3+.8*i,1+.8*i),w=.32*o.d*k;o.b.setAttribute('x',Math.min(176,176+w));o.b.setAttribute('width',Math.abs(w));op(o.t,s(t,.8+.8*i,1.1+.8*i));sm+=o.d*o.d/10000*k});
S.sum.textContent='合計 '+sm.toFixed(2);op(S.ask,s(t,3.2,3.8));
var on2=io(t,5.9,6.4,16.4,16.9),fin=t>29.1,on5=s(t,29.5,30.1),on3=io(t,16.2,16.8,21.9,22.3),on4=io(t,22.5,23,28.6,29);
// 視点：τ=0 で真横、90°で正面
var ta=fin?28:46-46*s(t,8.6,11.2)+90*s(t,14.7,16.4),ph=fin?-14+20*s(t,29.2,32.4):20+90*s(t,6,12)+17*s(t,14.7,16.4);ta*=Math.PI/180;ph*=Math.PI/180;
var z=s(t,14.7,16.4),K=fin?29:30-3*z,cx=180,cy=fin?140:142-30*z;
var Q=function(p,q,h){return[cx+K*(p*Math.cos(ph)+q*Math.sin(ph)),cy-K*(h*Math.cos(ta)+(-p*Math.sin(ph)+q*Math.cos(ph))*Math.sin(ta))]};
op(S.v,fin?on5:t<16.4?s(t,5.9,6.4):io(t,5.9,6.4,21.9,22.3));op(S.c,on3);op(S.m,on4);op(S.e,s(t,30,30.6));
var bz=fin?1:1-s(t,14.6,15);op(S.ball,bz);op(S.bl,fin?0:s(t,6.5,7)*bz);op(S.zero,fin?0:s(t,10.7,11.2)*bz);op(S.two,fin?0:s(t,11.6,12.1)*bz);
S.ball.setAttribute('cx',cx);S.ball.setAttribute('cy',cy);S.ball.setAttribute('r',3.6*K);
var d='';for(i=0;i<48;i++){var a=i*Math.PI/24,w=Q(3.6*Math.cos(a),3.6*Math.sin(a),0);d+=(i?'L':'M')+w[0].toFixed(1)+','+w[1].toFixed(1)}S.wall.setAttribute('d',d+'z');op(S.wall,1-.8*(fin?0:z));
S.ax.forEach(function(x,i){var o=Q(0,0,0),L=2.6,e=Q(L*S.E[i][0],L*S.E[i][1],L/Math.sqrt(3)),f=Q(1.1*L*S.E[i][0]+.0,1.1*L*S.E[i][1],1.1*L/Math.sqrt(3)+.1);x[0].setAttribute('x1',o[0]);x[0].setAttribute('y1',o[1]);x[0].setAttribute('x2',e[0]);x[0].setAttribute('y2',e[1]);x[1].setAttribute('x',f[0]);x[1].setAttribute('y',f[1]+4);op(x[0],fin?.5:1-.6*z);op(x[1],fin?0:1-z)});
// 境界：7.81 → 5.99
var c=7.81-1.82*s(t,18.2,20);S.cir.setAttribute('r',27*Math.sqrt(c));S.bm.setAttribute('x1',S.V(c));S.bm.setAttribute('x2',S.V(c));
S.bt.textContent=(c>7.8?'自由度3の':c<6?'自由度2の':'')+'境界 '+c.toFixed(2);S.bt.setAttribute('x',S.V(c)-(c>7.8?0:6));op(S.g3,s(t,19.6,20));S.out.textContent=(100*Math.exp(-c/2)).toFixed(1)+'%';
var u=Q(S.T[0],S.T[1],0);S.today.setAttribute('cx',u[0]);S.today.setAttribute('cy',u[1]);
// 相関0.8の雲を丸くする：長い向きを縮め、短い向きを伸ばす
var k=s(t,24.6,26.8),l1=Math.pow(1.8,(1-k)/2),l2=Math.pow(.2,(1-k)/2),M=function(a,b){return[138+31*(a*l1+b*l2)/Math.SQRT2,136-31*(a*l1-b*l2)/Math.SQRT2]};
if(t<5.8);else if(on4>0&&!fin){S.P.forEach(function(p){if(p.r<3.2)A.push(M(p.p,p.q))});d='';for(i=0;i<48;i++){var b=i*Math.PI/24,R=Math.sqrt(5.99),w2=M(R*Math.cos(b),R*Math.sin(b));d+=(i?'L':'M')+w2[0].toFixed(1)+','+w2[1].toFixed(1)}S.el.setAttribute('d',d+'z')}
else S.P.forEach(function(p){if(!fin&&t<8.4&&p.o>(t-6)/2.2)return;var w=Q(p.p,p.q,0);(on3>.5&&p.r*p.r>c?D:A).push(w)});
[[1.5,1],[1.5,-1]].forEach(function(p,i){var a=(p[0]+p[1])/Math.SQRT2/Math.sqrt(1.8),b=(p[0]-p[1])/Math.SQRT2/Math.sqrt(.2),w=M(a,b),D2=a*a*l1*l1+b*b*l2*l2;S.dt[i].setAttribute('cx',w[0]);S.dt[i].setAttribute('cy',w[1]);S.ln[i].setAttribute('x2',w[0]);S.ln[i].setAttribute('y2',w[1]);(i?S.d2:S.d1).textContent='距離² '+(k>.999||k<.001?D2+1e-9:D2).toFixed(1)});
op(S.s1,s(t,26.8,27.3));op(S.s2,s(t,26.8,27.3));
put(S.pa,S.dots(A,2.5));put(S.pd,S.dots(D,2.8));op(S.pa,fin?on5*.75:t<22.4?on2+on3>1?1:Math.max(on2,on3):on4*.7);op(S.pd,on3);
// 壁の上の2方向と、動けない向き
var o=Q(0,0,0),g=s(t,30.2,31.2);[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(p,i){var w=Q(2.7*g*p[0],2.7*g*p[1],0);S.ar[i].set(o[0],o[1],w[0],w[1])});
var n=Q(0,0,3);S.nl.setAttribute('x1',o[0]);S.nl.setAttribute('y1',o[1]);S.nl.setAttribute('x2',n[0]);S.nl.setAttribute('y2',n[1]);S.nx.setAttribute('d','M'+(n[0]-7)+','+(n[1]-7)+'l14,14m0,-14l-14,14')}});
/* aria: 約33秒のアニメーション。10個ずつの標本から平均と標本分散を計算して点を打つと、正規分布では平均が高い回も低い回も標本分散の平均は変わらず、指数分布では平均が高い回ほど標本分散が大きい。2個のデータの雲を45度回すと、正規の丸い雲は丸いままで、指数分布の角のある雲は扇のように開く。 */
Teaser.start({day:36,bounds:[0,5.4,14.4,22,29.2,33.6],gate:5,
captions:[
'同じ10個から、平均 <span class="A">X̄</span> と標本分散 S² を計算する。<span class="A">X̄</span> がたまたま高い標本では、S² も高め？',
'1点が標本1つ。<span class="B">正規分布</span>では <span class="A">X̄</span> が高い回も S² の出方は同じ。<span class="D">指数分布</span>では S² も大きめに。',
'データ2個の雲を45°回すと、横が<span class="A">平均</span>、縦が差。<span class="B">丸い雲</span>は丸いまま、<span class="D">角のある雲</span>は扇に開く。',
'売上で<span class="D">大口の1人</span>が出ると、<span class="A">平均</span>だけでなく標準誤差もふくらむ。上振れしても t 値は伸びにくい。',
'<span class="B">正規分布</span>の雲は丸い。だから、同じデータから出した <span class="A">X̄</span> と S² が<b>無関係（独立）</b>になる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,r=H.rng(193);
var Nm=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())},Ex=function(){return -Math.log(1-r())};
S.dots=function(a,q){for(var d='',i=0;i<a.length;i++)d+='M'+(a[i][0]-q).toFixed(1)+','+a[i][1].toFixed(1)+'a'+q+','+q+' 0 1,0 '+2*q+',0a'+q+','+q+' 0 1,0 '+-2*q+',0';return d||'M0,0'};
// 10個の標本220組ずつ：[平均, 標本分散]
S.st=[Nm,Ex].map(function(f){var o=[];for(i=0;i<220;i++){var a=[],m=0,v=0;for(j=0;j<10;j++){a.push(f());m+=a[j]/10}a.forEach(function(x){v+=(x-m)*(x-m)/9});o.push([m,v])}return o});
S.two=[Nm,Ex].map(function(f){var o=[];for(i=0;i<260;i++)o.push([f(),f()]);return o});
// 場面1
var q=S.q=el('g',{},svg),D=S.D=[-1.55,-1.05,-.7,-.4,-.1,.15,.45,.75,1.1,1.6];
S.rw=[62,142].map(function(y,k){var g=el('g',{},q);el('line',{x1:14,x2:346,y1:y,y2:y,'class':'li','stroke-width':1.3},g);
 var h=el('g',{},g);D.forEach(function(v){el('circle',{cx:150+46*v,cy:y,r:5.5,style:'fill:var(--sub)'},h)});
 el('line',{x1:151,x2:151,y1:y-20,y2:y+14,'class':'la','stroke-width':3.5},h);tx(h,151,y-27,'X̄','A b');
 tx(g,14,y-27,k?'たまたま高い標本':'いつもの標本','','start');S['v'+k]=tx(g,346,y+32,k?'S² ＝ ？':'S² ＝ '+(D.reduce(function(p,v){return p+(v-.025)*(v-.025)},0)/9).toFixed(2),k?'h':'b','end');return h});
S.fm=el('g',{},q);var f=tx(S.fm,180,218,'S² ＝ Σ( X − ','b');el('tspan',{'class':'A',style:'fill:var(--accent)'},f,'X̄');el('tspan',{},f,' )² ÷ 9');
tx(S.fm,180,250,'式に X̄ が入っているから、連動する？','');tx(S.fm,180,276,'それとも、まったく無関係？','');
// 場面2・5：X̄ と S² の散布図を2枚
var g=S.g=el('g',{},svg);
S.X=[function(m){return 88+64*m},function(m){return 196+64*m}];S.Y=function(v){return 238-46*v};S.E=[function(){return 1},function(m){return m*m/1.1}];
S.pn=[['正規分布','B','b',14],['指数分布','D','d',192]].map(function(o,k){var p={};
 p.w=el('rect',{y:72,width:20,height:166,fill:'var(--mk)'},g);
 el('path',{d:'M'+o[3]+',72V238H'+(o[3]+154),'class':'li',fill:'none','stroke-width':1.5},g);
 tx(g,o[3]+77,20,o[0],o[1]+' b');p.d=el('path',{'class':'f'+o[2],'fill-opacity':.55},g);
 tx(g,o[3]+154,255,'平均 X̄ →','A','end');tx(g,o[3]+5,84,'S²','b','start');
 p.c=el('path',{'class':'l'+o[2],fill:'none','stroke-width':3.5},g);p.l=el('line',{style:'stroke:var(--ink)','stroke-width':4,'stroke-linecap':'round'},g);
 p.n=tx(g,o[3]+77,50,'','h');p.r=tx(g,o[3]+77,285,k?'相関 0.70':'相関 0',o[1]+' h');return p});
// 場面3：データ2個の雲を回す
var c=S.c=el('g',{},svg);S.cp=[0,1].map(function(k){var p={};p.ax=el('path',{'class':'li',fill:'none','stroke-width':1.4,'stroke-dasharray':'4 4'},c);
 p.o=k?el('path',{'class':'fd ld','fill-opacity':.1,'stroke-width':1.5},c):el('circle',{cx:88,cy:140,r:71,'class':'fb lb','fill-opacity':.1,'stroke-width':1.5},c);
 p.d=el('path',{'class':k?'fd':'fb','fill-opacity':.55},c);p.h=H.arrow(c,'a');p.l=el('line',{style:'stroke:var(--ink)','stroke-width':4.5,'stroke-linecap':'round'},c);
 p.t=[tx(c,0,0,'1個目','s'),tx(c,0,0,'2個目','s')];p.v=tx(c,0,0,'差','b');return p});
tx(c,88,22,'正規分布','B b');tx(c,268,22,'指数分布','D b');S.cx=[tx(c,88,250,'平均 →','A b'),tx(c,268,250,'平均 →','A b')];
S.ct=[tx(c,88,282,'差の広がりは同じ','b'),tx(c,268,282,'差も広がる','b')];
// 場面4：大口の1人
var w=S.w=el('g',{},svg);S.W=function(v){return 20+48*v};S.nine=[.1,.25,.35,.5,.6,.8,1,1.2,1.5];
tx(w,8,24,'10人の売上（万円）','b','start');el('line',{x1:14,x2:350,y1:84,y2:84,'class':'li','stroke-width':1.5},w);
[0,2,4,6].forEach(function(v){tx(w,S.W(v),104,''+v,'s')});S.nine.forEach(function(v){el('circle',{cx:S.W(v),cy:84,r:6,style:'fill:var(--sub)'},w)});
S.big=el('circle',{cy:84,r:8,'class':'fd'},w);S.bt=tx(w,0,64,'大口','D b');
el('line',{x1:S.W(.5),x2:S.W(.5),y1:118,y2:186,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},w);tx(w,S.W(.5),203,'目標 0.5','s');
S.se=el('line',{y1:150,y2:150,'class':'la','stroke-width':14,'stroke-opacity':.3},w);S.mb=el('circle',{cy:150,r:7,'class':'fa'},w);S.ml=tx(w,0,134,'平均 ± 標準誤差','A b','start');
S.rd=[['平均','A',62],['標準誤差','',180],['t 値','',298]].map(function(o){tx(w,o[2],238,o[0],o[1]+' b');return[tx(w,o[2],264,'',o[1]+' h'),tx(w,o[2],286,'','s')]});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,fin=t>29.1,on5=s(t,29.5,30.1);
op(S.q,1-s(t,5.3,5.7));S.rw[1].setAttribute('transform','translate('+(70*s(t,1.8,2.8)).toFixed(1)+',0)');op(S.rw[1].parentNode,s(t,1.2,1.7));op(S.v1,s(t,2.7,3.1));op(S.fm,s(t,3,3.6));
op(S.g,fin?on5:io(t,5.7,6.2,14.2,14.6));op(S.c,io(t,14.6,15.1,21.8,22.2));op(S.w,io(t,22.2,22.7,29,29.4));
// 点がたまり、窓が X̄ の低い回から高い回へ動く
var n=fin?220:Math.round(220*Math.pow(s(t,5.9,9.4),1.6)),k=fin?0:s(t,10,12.8);
if(t>5&&t<14.7||fin)S.pn.forEach(function(p,j){var X=S.X[j],a=S.st[j].slice(0,n).filter(function(d){return d[1]<3.5&&d[0]<2.35}).map(function(d){return[X(d[0]),S.Y(d[1])]});
 p.d.setAttribute('d',S.dots(a,2.6));var m=(j?.5:-.6)+1.2*k,x=X(m),y=S.Y(S.E[j](m)),o=fin?0:s(t,9.4,9.9);
 p.w.setAttribute('x',x-10);p.l.setAttribute('x1',x-10);p.l.setAttribute('x2',x+10);p.l.setAttribute('y1',y);p.l.setAttribute('y2',y);op(p.w,o);op(p.l,o);op(p.n,fin?s(t,30.3,30.9):o);p.n.textContent=fin?(j?'連動する':'無関係'):'S²の平均 '+S.E[j](m).toFixed(1);
 var a0=j?.3:-.95,a1=fin?(j?1.87:.95):m;p.c.setAttribute('d',H.curve(function(x){return S.Y(S.E[j]((x-X(0))/64))},X(fin?a0:(j?.5:-.6)),X(a1)+.1));op(p.c,fin?s(t,30,30.6):o);op(p.r,fin?s(t,30.3,30.9):s(t,12.6,13.1))});
// 45°回す
var th=-Math.PI/4*s(t,16.1,18),C=Math.cos(th),Z=Math.sin(th),z=s(t,16.1,18),u=[[88,140,25],[204-8*z,206-66*z,27]];
if(t>14.4&&t<22.3)S.cp.forEach(function(p,j){var o=u[j],R=function(x,y){return[o[0]+o[2]*(x*C-y*Z),o[1]-o[2]*(x*Z+y*C)]},L=j?4.9:3.1,l=j?0:-3.1,a=R(l,0),b=R(L,0),c=R(0,l),d=R(0,L);
 p.ax.setAttribute('d','M'+a+'L'+b+'M'+c+'L'+d);p.d.setAttribute('d',S.dots(S.two[j].filter(function(v){return v[0]+v[1]<7.6&&(j||v[0]*v[0]+v[1]*v[1]<11)}).map(function(v){return R(v[0],v[1])}),2.3));
 if(j)p.o.setAttribute('d','M'+b+'L'+R(0,0)+'L'+d);
 [b,d].forEach(function(e,i){p.t[i].setAttribute('x',i?e[0]+(j?20:4):e[0]-(j?12:2));p.t[i].setAttribute('y',i?e[1]-(j?-2:8):e[1]+17);op(p.t[i],1-s(t,15.9,16.3))});
 op(p.ax,1-.6*z);var q=s(t,18,18.6);p.h.set(j?196:14,140,(j?196:14)+(j?150:148)*q,140);op(p.h.g,q);
 var m=s(t,18.8,20.6),x=j?.6+2.3*m:-1.6+3.2*m,y=j?x:1.6;op(p.l,s(t,18.5,18.9));['x1','x2'].forEach(function(k){p.l.setAttribute(k,o[0]+o[2]*x)});p.v.setAttribute('x',o[0]+o[2]*x);p.v.setAttribute('y',132-o[2]*y);op(p.v,s(t,18.5,18.9));p.l.setAttribute('y1',140-o[2]*y);p.l.setAttribute('y2',140+o[2]*y);
 op(S.cx[j],q);op(S.ct[j],s(t,20.4,20.9))});
// 大口の1人を右へ動かす
if(t<22||t>29.5)return;
var b=1.7+4.8*s(t,24.2,26.6),v=S.nine.concat(b),m=v.reduce(function(p,x){return p+x},0)/10,sd=Math.sqrt(v.reduce(function(p,x){return p+(x-m)*(x-m)},0)/9),e=sd/Math.sqrt(10),W=S.W;
S.big.setAttribute('cx',W(b));S.bt.setAttribute('x',W(b));op(S.bt,s(t,24.4,24.9));S.mb.setAttribute('cx',W(m));S.se.setAttribute('x1',W(m-e));S.se.setAttribute('x2',W(m+e));S.ml.setAttribute('x',W(m+e)+10);
[m,e,(m-.5)/e].forEach(function(x,i){S.rd[i][0].textContent=x.toFixed(2)});['0.80 から上昇','0.17 から上昇','1.76 から低下'].forEach(function(x,i){S.rd[i][1].textContent=x;op(S.rd[i][1],s(t,26.6,27.1))})}});
/* aria: 約33秒のアニメーション。真の分散が同じ10人ずつの2群で、標本分散を天秤の左右に載せると、毎回どちらかに傾く。比を1000回積み上げると、2倍以上ちがう回が約32%になる。人数を10人から30人、100人に増やすと、ばらつきが違うと言える境界は4.03倍から2.10倍、1.49倍へ縮む。 */
Teaser.start({day:37,bounds:[0,5.4,15,21.8,29.2,33.6],gate:5,
captions:[
'A/Aテストで10人ずつ。真の分散は同じなのに、<b>標本分散</b>が<span class="D">2倍以上ちがう</span>のは、どれくらいの確率？',
'<span class="A">A群</span>と<span class="B">B群</span>の標本分散を天秤にかける。<span class="D">2倍以上ちがう</span>回が、約32%もある。',
'なぜ？ <span class="A">A群</span>が3割小さく、<span class="B">B群</span>が4割大きい。どちらもよくあるぶれなのに、<span class="D">比は2倍</span>。',
'標準偏差が1.3倍の報告は、分散なら1.7倍。<b>30人ずつなら偶然の範囲</b>、100人ずつなら境界の外。',
'分子も分母もぶれる比、それが <b>F分布</b>。10人ずつなら、<span class="D">2倍以上の差</span>は3回に1回起きる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,L2=Math.LN2,r=H.rng(184);
var X=S.X=function(u){return 180+56*u};
// 自由度9の標本分散を1000組。比は倍々の目盛り（2を底とする対数）で置く
S.v=[];S.u=[];S.b=[];S.out=[0];
for(i=0;i<1000;i++){var a=[0,0];for(j=0;j<18;j++){var z=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());a[j%2]+=z*z/9}var u=Math.log(a[1]/a[0])/L2;S.v.push(a);S.u.push(u);S.b.push(Math.max(0,Math.min(23,Math.floor(4*u+12))));S.out.push(S.out[i]+(Math.abs(u)>=1?1:0))}
// 対数ガンマと、比が 2^u のときの F(d,d) の密度（u について）
var lg=function(x){var s=0;while(x<9){s-=Math.log(x);x++}return s+(x-.5)*Math.log(x)-x+.9189385332+1/(12*x)-1/(360*x*x*x)};
S.den=function(u,d){var w=u*L2;return L2*Math.exp(lg(d)-2*lg(d/2)-d*L2-d*Math.log((Math.exp(w/2)+Math.exp(-w/2))/2))};
// 上側2.5%点（u の値）を数値積分で求め、人数の対数で補間する
S.cr=[];for(i=0;i<=20;i++){var n=10*Math.pow(10,i/20),p=0,h=.01,x=0;while(p<.475){p+=h*S.den(x+h/2,n-1);x+=h}S.cr.push(x-(p-.475)/S.den(x,n-1))}
S.crit=function(n){var k=20*Math.log(n/10)/Math.LN10,i=Math.max(0,Math.min(19,Math.floor(k)));return S.cr[i]+(S.cr[i+1]-S.cr[i])*(k-i)};
// 天秤（場面1・2・5）
var g=S.bal=el('g',{},svg);el('path',{d:'M180,36L170,58H190z',style:'fill:var(--sub)'},g);S.beam=el('line',{'class':'li','stroke-width':5,'stroke-linecap':'round'},g);
S.pan=['a','b'].map(function(c){return[el('path',{'class':'li',fill:'none','stroke-width':1.6},g),el('rect',{'class':'f'+c,'fill-opacity':.8},g),tx(g,0,0,c==='a'?'A':'B',c.toUpperCase()+' b')]});
var q=S.q=el('g',{},svg);S.q1=tx(q,180,186,'四角の面積＝10人の標本分散（指標は正規分布）','s');S.qo=el('g',{},q);tx(S.qo,180,226,'これくらいの傾きは…','b');tx(S.qo,180,258,'20回に1回？　10回に1回？　3回に1回？','');
// 倍々の目盛り（場面2・4・5）
S.ax=el('g',{},svg);el('line',{x1:8,x2:352,y1:252,y2:252,'class':'li','stroke-width':1.5},S.ax);[['¼',-2],['½',-1],['1',0],['2',1],['4',2]].forEach(function(o){el('line',{x1:X(o[1]),x2:X(o[1]),y1:252,y2:257,'class':'li','stroke-width':1.5},S.ax);tx(S.ax,X(o[1]),272,o[0]+(o[1]?'倍':''),'b')});
tx(S.ax,180,292,'標本分散の比（B群 ÷ A群）','s');
var c=S.c=el('g',{},svg);S.bar=[];for(i=0;i<24;i++)S.bar.push(el('rect',{x:X(i/4-3)+.7,width:12.6,'class':i<8||i>=16?'fd':'','style':i<8||i>=16?'':'fill:var(--sub)','fill-opacity':i<8||i>=16?.75:.35},c));
S.fall=el('circle',{r:6},c);S.ct=tx(c,8,160,'','b','start');S.o1=tx(c,352,160,'2倍以上ちがう','D b','end');S.o2=tx(c,352,186,'','D h','end');
// 場面3：それぞれの標本分散のぶれ
var w=S.w=el('g',{},svg);S.V=function(v){return 24+128*v};var f=function(v){return v<=0?0:Math.exp(4.5*Math.log(4.5)-lg(4.5)+3.5*Math.log(v)-4.5*v)};
el('line',{x1:S.V(1),x2:S.V(1),y1:30,y2:218,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},w);tx(w,S.V(1),22,'真の分散','s');
S.cv=[['a','A',100],['b','B',206]].map(function(o){var y=o[2];
 el('path',{d:'M24,'+y+H.curve(function(x){return y-72*f((x-24)/128)},25,350).replace('M','L')+'V'+y+'z','class':'f'+o[0],'fill-opacity':.22},w);el('line',{x1:16,x2:352,y1:y,y2:y,'class':'li','stroke-width':1.5},w);
 tx(w,352,y-44,o[1]+'群の標本分散',o[1]+' b','end');return{m:el('circle',{cy:y,r:8,'class':'f'+o[0]},w),t:tx(w,0,y+22,'',o[1]+' b'),l:H.arrow(w,o[0]),y:y}});
S.rt=tx(w,180,264,'','D h');S.rs=tx(w,180,288,'分母が小さく、分子が大きい。ぶれが重なる','s');
// 場面4：人数を増やす
var m=S.m=el('g',{},svg);S.fl=el('path',{style:'fill:var(--line)'},m);S.tl=[0,1].map(function(){return el('path',{'class':'fd','fill-opacity':.6},m)});S.mc=el('path',{style:'stroke:var(--sub)',fill:'none','stroke-width':3},m);
S.cl=[0,1].map(function(){return el('line',{y1:104,y2:252,style:'stroke:var(--ink)','stroke-width':2.5},m)});
S.nn=tx(m,8,30,'','h','start');tx(m,352,24,'「違う」と言える境界','b','end');S.cn=tx(m,352,50,'','h','end');tx(m,352,68,'両側5%の検定','s','end');
var U=S.U=Math.log(1.69)/L2;el('line',{x1:X(U),x2:X(U),y1:92,y2:252,'class':'ld','stroke-width':3,'stroke-dasharray':'6 4'},m);el('circle',{cx:X(U),cy:252,r:6.5,'class':'fd'},m);
tx(m,X(U)+4,84,'報告された1.7倍','D b');S.jd=[tx(m,350,150,'偶然の範囲','b','end'),tx(m,350,150,'境界の外','D b','end')];
// 場面5
var e=S.e=el('g',{},svg),B=function(a,b){return'M'+X(a)+',252'+H.curve(function(x){return 252-200*S.den((x-180)/56,9)},X(a),X(b)).replace('M','L')+'V252z'};
el('path',{d:B(-1,1),style:'fill:var(--line)'},e);el('path',{d:B(-3,-1),'class':'fd','fill-opacity':.6},e);el('path',{d:B(1,3),'class':'fd','fill-opacity':.6},e);
el('path',{d:B(-3,3).replace(/^M[^L]*L/,'M').replace(/V252z$/,''),'class':'ld',fill:'none','stroke-width':3},e);
[['半分以下',42],['2倍以上',318]].forEach(function(o){tx(e,o[1],176,o[0],'b');tx(e,o[1],202,'15.8%','D h')});tx(e,180,224,'合わせて 約32%','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X,i,k,fin=t>29.1,on5=s(t,29.6,30.2);
op(S.q,1-s(t,5.3,5.7));op(S.q1,s(t,.8,1.3));op(S.qo,s(t,2.8,3.4));op(S.bal,fin?on5:1-s(t,14.7,15.1));
op(S.ax,fin?on5:s(t,5.7,6.2)*(1-s(t,14.7,15.1))+s(t,22,22.5)*(1-s(t,28.9,29.3)));op(S.c,io(t,5.7,6.2,14.7,15.1));op(S.w,io(t,15.1,15.6,21.5,21.9));op(S.m,io(t,22,22.5,28.9,29.3));op(S.e,on5);
// 天秤：最初の6回はゆっくり、あとは一気に数える
var T0=6.2,P=.95,Q=5,u=(t-T0)/P,idx=Math.max(0,Math.min(Q-1,Math.floor(u))),f=u<0?0:Math.min(1,u-idx),n;
if(u<Q)n=idx+(f>=.9?1:0);else n=Math.min(1000,Math.round(Q+(1000-Q)*Math.pow(s(t,T0+Q*P,13.6),2)));
var A=[1,1],to,g;
if(fin){A=[.7071,1.4142]}else if(t<5.6){g=s(t,1.4,2.6);A=[1-.293*g,1+.414*g]}
else{var fr,st;if(u<Q){fr=u<0||idx===0?[.7071,1.4142]:S.v[idx-1];to=S.v[idx];g=u<0?0:s(f,0,.4)}else{st=Math.min(3.999,Math.max(0,(t-T0-Q*P)/.65));i=Math.floor(st);fr=S.v[Q-1+(i?100+i:0)];to=S.v[Q+100+i];g=s(st-i,0,.6)}A=[0,1].map(function(j){return fr[j]+(to[j]-fr[j])*g})}
var an=Math.max(-.36,Math.min(.36,.17*Math.log(A[1]/A[0])/Math.LN2)),dx=82*Math.cos(an),dy=82*Math.sin(an),oy=36;
S.beam.setAttribute('x1',180-dx);S.beam.setAttribute('y1',oy-dy);S.beam.setAttribute('x2',180+dx);S.beam.setAttribute('y2',oy+dy);
var Sc=t<5.6?1+.25*(1-s(t,5.2,5.6)):1;[[180-dx,oy-dy],[180+dx,oy+dy]].forEach(function(p,j){var a=30*Sc*Math.sqrt(A[j]),py=p[1]+66;S.pan[j][0].setAttribute('d','M'+(p[0]-28)+','+py+'L'+p[0]+','+p[1]+'L'+(p[0]+28)+','+py+'z');
 S.pan[j][1].setAttribute('x',p[0]-a/2);S.pan[j][1].setAttribute('y',py-a);S.pan[j][1].setAttribute('width',a);S.pan[j][1].setAttribute('height',a);S.pan[j][2].setAttribute('x',p[0]);S.pan[j][2].setAttribute('y',py+16)});
var h=[],mx=1;for(i=0;i<24;i++)h.push(0);for(i=0;i<n;i++)mx=Math.max(mx,++h[S.b[i]]);k=Math.min(13,112/mx);if(t<15.2)S.bar.forEach(function(b,i){b.setAttribute('height',(k*h[i]).toFixed(1));b.setAttribute('y',(252-k*h[i]).toFixed(1))});
var z=s(f,.45,.9),xu=X((S.b[idx]+.5)/4-3);S.fall.setAttribute('cx',180+(xu-180)*s(f,.42,.7));S.fall.setAttribute('cy',70+(246-k*h[S.b[idx]]-70)*z);S.fall.setAttribute('class',Math.abs(S.u[idx])>=1?'fd':'');S.fall.setAttribute('style',Math.abs(S.u[idx])>=1?'':'fill:var(--sub)');op(S.fall,u>0&&u<Q&&f>.42&&f<.9?1:0);
S.ct.textContent=n+'回';S.o2.textContent=n?(100*S.out[n]/n).toFixed(n<100?0:1)+'%':'';
// 3割小さく、4割大きく
var a=1-.293*s(t,16.4,17.6),b=1+.414*s(t,18,19.2);[a,b].forEach(function(v,j){var c=S.cv[j];c.m.setAttribute('cx',S.V(v));c.t.setAttribute('x',S.V(v));c.t.textContent=v.toFixed(2)+'倍';op(c.t,Math.min(1,Math.abs(v-1)*5));c.l.set(S.V(1),c.y-14,S.V(v),c.y-14);op(c.l.g,Math.min(1,Math.abs(v-1)*8))});
S.rt.textContent='B群 ÷ A群 ＝ '+(b/a).toFixed(2)+'倍';op(S.rs,s(t,19.4,19.9));
// 人数 10→30→100
if(t<21.8||t>29.4)return;
var N=10*Math.pow(3,s(t,23.3,24.5))*Math.pow(10/3,s(t,26.1,27.4)),d=N-1,cr=S.crit(N),Y=function(x){return 252-105*S.den((x-180)/56,d)};
var ar=function(x0,x1){return'M'+x0+',252'+H.curve(Y,x0,x1,60).replace('M','L')+'V252z'};
S.fl.setAttribute('d',ar(X(-cr),X(cr)));S.tl[0].setAttribute('d',ar(10,X(-cr)));S.tl[1].setAttribute('d',ar(X(cr),350));S.mc.setAttribute('d',H.curve(Y,10,350,140));
[-cr,cr].forEach(function(v,i){S.cl[i].setAttribute('x1',X(v));S.cl[i].setAttribute('x2',X(v))});
S.nn.textContent=Math.round(N)+'人ずつ';S.cn.textContent=Math.pow(2,cr).toFixed(2)+'倍';var y=s(cr,S.U-.03,S.U+.03);op(S.jd[0],y*(1-s(cr,1.4,1.7)));op(S.jd[1],1-y)}});
/* aria: 約32秒のアニメーション。実験前の偏り z のつまみを0から2へ動かすと、差がないのに実験後の z の分布が右へずれ、偽陽性が0.6%から22%へ増える。200回の割り付け全体では5%で、偽陽性は偏った回に集まる。偏り×0.7を引く CUPED なら、つまみをどこに動かしても5%のまま。 */
Teaser.start({day:38,bounds:[0,5.4,14,21,28.5,33],gate:5,
captions:[
'差のないA/Aテスト。無作為に分けたのに、<span class="A">実験前の売上</span>がたまたま <span class="A" style="white-space:nowrap">z＝2</span> 偏った。<span class="D">偽陽性</span>は？',
'<span class="A">実験前の偏り</span>を動かすと、実験後の <span class="D" style="white-space:nowrap">z の分布</span>もつられてずれる。偏り2なら<span class="D">偽陽性22%</span>。',
'5%は、<b>すべての割り付けの平均</b>。<span class="D">偽陽性</span>は揃った回に少なく、<span class="A" style="white-space:nowrap">偏った回</span>に集まる。',
'<span class="B">CUPED</span>は、差から<span class="A">偏り</span>×0.7を引く。偏りがいくつでも中心は0に戻り、<b style="white-space:nowrap">5%のまま</b>。',
'無作為でも、<span class="A">偏った1回</span>は守られない。<span class="B">CUPED</span>は割り付けの運を帳消しにする。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,r=S.r=Math.sqrt(1-.49);
var ph=S.ph=function(x){return Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)};
var Ph=function(x){var t=1/(1+.3275911*Math.abs(x)/Math.SQRT2),e=1-t*(.254829592+t*(-.284496736+t*(1.421413741+t*(-1.453152027+t*1.061405429))))*Math.exp(-x*x/2);return x<0?(1-e)/2:(1+e)/2};
// 偏り z のもとで |Z_Y|>1.96 となる確率。Z_Y〜N(0.7z, 0.51)
var fp=S.fp=function(z){return 1-Ph((1.96-.7*z)/r)+Ph((-1.96-.7*z)/r)};
var R=H.rng(1814),nr=function(){return Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*Math.PI*R())};
// 200回の割り付け（場面3）
var cnt={};S.runs=[];for(i=0;i<200;i++){var x=nr(),y=.7*x+r*nr(),b=Math.floor(x/.2);cnt[b]=(cnt[b]||0)+1;S.runs.push([185+50*(.2*b+.1),246-8*cnt[b],Math.abs(y)>1.96])}
// 場面1：28人を2群に分ける（z がちょうど2になる例）
var q=S.q=el('g',{},svg),n=14,V=function(v){return 146-31*v};tx(q,100,30,'実験前の売上','A b');
S.p=[];var gs=[[],[]];for(k=0;k<2;k++){var m=0,s=0;for(i=0;i<n;i++)gs[k].push(nr());gs[k].forEach(function(v){m+=v/n});gs[k].forEach(function(v){s+=(v-m)*(v-m)/n});
gs[k]=gs[k].map(function(v){return (v-m)/Math.sqrt(s)+(k?1:-1)*Math.sqrt(2/n)})}
for(i=0;i<n;i++)for(k=0;k<2;k++){var j=((i*5)%7-3)*5;S.p.push([el('circle',{r:5,cy:V(gs[k][i]),'class':k?'fa':'',style:k?'':'fill:var(--sub)','fill-opacity':.75},q),100+j,(k?150:50)+j])}
S.m=el('g',{},q);var ya=V(-Math.sqrt(2/n)),yb=V(Math.sqrt(2/n));
el('line',{x1:20,x2:80,y1:ya,y2:ya,'class':'li','stroke-width':4},S.m);el('line',{x1:120,x2:180,y1:yb,y2:yb,'class':'la','stroke-width':4},S.m);
tx(S.m,50,254,'A群','b');tx(S.m,150,254,'B群','A b');tx(S.m,100,284,'B群が高い　z＝2','A b');
S.ask=el('g',{},q);tx(S.ask,276,82,'実験後の売上を','');tx(S.ask,276,102,'比べたら','');tx(S.ask,276,142,'偽陽性は？','D h');
S.o=['5%のまま？','5%より低い？','5%より高い？'].map(function(s,i){return tx(q,276,182+30*i,s,'b')});
// 場面2：つまみと分布
var X=S.X=function(z){return 154+46*z},g=S.g=el('g',{},svg);
S.d0=el('path',{d:H.curve(function(x){return 188-190*ph((x-154)/46)},16,350),'class':'li',fill:'none','stroke-width':1.6,'stroke-dasharray':'4 4'},g);
S.body=el('path',{'class':'fd','fill-opacity':.18},g);S.tail=el('path',{'class':'fd','fill-opacity':.85},g);S.ln=el('path',{'class':'ld',fill:'none','stroke-width':2.5},g);
el('path',{d:'M10,188H350','class':'li','stroke-width':1.5},g);
[-1.96,1.96].forEach(function(z){el('line',{x1:X(z),x2:X(z),y1:98,y2:188,'class':'li','stroke-width':1.5},g);tx(g,X(z)+(z>0?6:-6),108,(z>0?'':'−')+'1.96','s',z>0?'start':'end')});
S.big=tx(g,180,34,'','D h');S.c=tx(g,0,72,'','D b');
S.ax=tx(g,16,206,'実験後の z','s','start');
tx(g,350,206,'破線：全体では5%','s','end');tx(g,16,240,'実験前後の','s','start');tx(g,16,258,'相関 0.7','s','start');
S.lk=el('line',{'class':'la','stroke-width':2,'stroke-dasharray':'3 4',y1:236,y2:190},g);
el('line',{x1:X(0),x2:X(3),y1:236,y2:236,style:'stroke:var(--line)','stroke-width':8,'stroke-linecap':'round'},g);
[0,1,2,3].forEach(function(z){tx(g,X(z),262,z,'s')});S.th=el('circle',{r:10,cy:236,'class':'fa'},g);S.zl=tx(g,X(1.5),288,'','A b');
// 場面3：200回の割り付け
var c=S.d=el('g',{},svg);S.n=tx(c,185,26,'','b');S.f=tx(c,185,56,'','D h');
el('path',{d:'M20,248H350','class':'li','stroke-width':1.5},c);
S.dg=el('path',{style:'stroke:var(--sub)','stroke-opacity':.38,'stroke-width':7.4,'stroke-linecap':'round',fill:'none'},c);S.dr=el('path',{'class':'ld','stroke-width':7.8,'stroke-linecap':'round',fill:'none'},c);
[-2,0,2].forEach(function(z){tx(c,185+50*z,265,(z<0?'−':'')+Math.abs(z),'s')});tx(c,185,287,'実験前の偏り z','A b');
S.nt=el('g',{},c);el('path',{d:'M135,104V248M235,104V248','class':'la','stroke-width':1.5,'stroke-dasharray':'4 4'},S.nt);
var a=[0,0],w=[0,0];S.runs.forEach(function(p){k=Math.abs(p[0]-185)<50?0:1;a[k]++;if(p[2])w[k]++});
tx(S.nt,185,92,'揃った回：'+a[0]+'回中 '+w[0]+'回','b');tx(S.nt,246,134,'偏った回：','A b','start');tx(S.nt,246,154,a[1]+'回中 '+w[1]+'回','D b','start');tx(S.nt,246,172,'（左右の計）','s','start');
// 場面4：単純比較と CUPED
var e=S.e=el('g',{},svg),Z=S.Z=function(z){return 186+42*z};
S.r=r;S.t1=el('path',{'class':'fd','fill-opacity':.85},e);S.l1=el('path',{'class':'fd ld','fill-opacity':.15,'stroke-width':2.5},e);
S.t2=el('path',{'class':'fb','fill-opacity':.85},e);S.l2=el('path',{'class':'fb lb','fill-opacity':.15,'stroke-width':2.5},e);
[112,208].forEach(function(y){el('path',{d:'M66,'+y+'H352','class':'li','stroke-width':1.5},e)});
[-1.96,1.96].forEach(function(z){el('path',{d:'M'+Z(z)+',34V112M'+Z(z)+',150V208','class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},e);tx(e,Z(z),27,(z<0?'−':'')+'1.96','s')});
tx(e,8,68,'単純比較','D b','start');S.n1=tx(e,8,94,'','D h','start');tx(e,8,166,'CUPED','B b','start');S.n2=tx(e,8,192,'5%','B h','start');
S.ar=H.arrow(e,'b');S.at=tx(e,176,137,'偏り×0.7 を引く','B b','end');
el('line',{x1:Z(0),x2:Z(3),y1:238,y2:238,style:'stroke:var(--line)','stroke-width':8,'stroke-linecap':'round'},e);
[0,1,2,3].forEach(function(z){tx(e,Z(z),263,z,'s')});S.th2=el('circle',{r:10,cy:238,'class':'fa'},e);S.zl2=tx(e,Z(1.5),288,'','A b');
// 場面5：偏りごとの偽陽性率
var u=S.u=el('g',{},svg),U=function(z){return 180+52*z},Y=function(p){return 240-340*p};
el('path',{d:'M20,240H340','class':'li','stroke-width':1.5},u);[-3,-2,-1,0,1,2,3].forEach(function(z){tx(u,U(z),258,(z<0?'−':'')+Math.abs(z),'s')});tx(u,180,284,'実験前の偏り z','A b');
S.uc=el('path',{'class':'ld',fill:'none','stroke-width':4,'stroke-linecap':'round'},u);S.uf=function(v){return H.curve(function(x){return Y(fp((x-180)/52))},24,24+312*v)};
S.ul=el('line',{x1:24,x2:336,y1:Y(.05),y2:Y(.05),'class':'lb','stroke-width':4,'stroke-linecap':'round'},u);
S.ut=el('g',{},u);el('line',{x1:U(2),x2:U(2),y1:Y(fp(2)),y2:240,'class':'la','stroke-width':2,'stroke-dasharray':'3 4'},S.ut);el('circle',{cx:U(2),cy:Y(fp(2)),r:7,'class':'fd'},S.ut);
tx(S.ut,180,70,'偽陽性の確率','b');tx(S.ut,180,112,'単純比較','D b');tx(S.ut,180,140,'z＝2 で '+Math.round(100*fp(2))+'%','D h');tx(S.ut,180,208,'CUPED いつも5%','B b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,r=S.r,i;
op(S.q,1-s(t,5.4,5.8));op(S.g,H.io(t,5.8,6.3,13.9,14.3));op(S.d,H.io(t,14.3,14.8,20.9,21.3));op(S.e,H.io(t,21.3,21.8,28.4,28.8));op(S.u,s(t,28.8,29.3));
var v=s(t,.9,2);S.p.forEach(function(p){p[0].setAttribute('cx',p[1]+(p[2]-p[1])*v)});op(S.m,s(t,2,2.5));op(S.ask,s(t,2.9,3.4));S.o.forEach(function(o,i){op(o,s(t,3.4+.35*i,3.8+.35*i))});
// 分布（中心 m、標準偏差 d）の全体と、|z|>1.96 の部分
function area(X,m,d,k,y0,a,b){var p='M'+X(a).toFixed(1)+','+y0;for(var i=0;i<=60;i++){var z=a+(b-a)*i/60;p+='L'+X(z).toFixed(1)+','+(y0-k*S.ph((z-m)/d)/d).toFixed(1)}return p+'L'+X(b).toFixed(1)+','+y0+'z'}
function pct(p){return (p<.0995?(100*p).toFixed(1):Math.round(100*p))+'%'}
// 場面2
var z=2*s(t,8.2,12.4),n=s(t,6.9,7.7),d=1-(1-r)*n,m=.7*z,X=S.X,k=190;
S.body.setAttribute('d',area(X,m,d,k,188,-3,4.2));S.ln.setAttribute('d',area(X,m,d,k,188,-3,4.2));S.tail.setAttribute('d',area(X,m,d,k,188,-3,-1.96)+area(X,m,d,k,188,1.96,4.2));
S.big.textContent='偽陽性 '+(n<.5?'5%':pct(S.fp(z)));S.c.textContent='中心 '+m.toFixed(1);S.c.setAttribute('x',X(m));op(S.c,s(t,7.6,8));
S.th.setAttribute('cx',X(z));op(S.th,s(t,6.9,7.3));S.lk.setAttribute('x1',X(z));S.lk.setAttribute('x2',X(m));op(S.lk,s(t,7.4,7.8));
S.zl.textContent='実験前の偏り z ＝ '+z.toFixed(1);op(S.zl,s(t,6.9,7.3));
// 場面3
var N=200*s(t,14.7,18.3)*1.08,g='',o='',c=0,f=0;S.runs.forEach(function(p,i){var u=Math.min(1,(N-i)/16);if(u<=0)return;c++;if(p[2])f++;var q='M'+p[0].toFixed(1)+','+(p[1]-50*(1-u)*(1-u)+2).toFixed(1)+'h0';if(p[2])o+=q;else g+=q});
S.dg.setAttribute('d',g||'M0,-20h0');S.dr.setAttribute('d',o||'M0,-20h0');S.n.textContent='無作為割り付け '+c+'回';S.f.textContent='偽陽性 '+f+'回'+(c>199?' ＝ 5%':'');op(S.nt,s(t,18.6,19.2));
// 場面4
z=3*s(t,22.6,25)-s(t,25.6,26.6);m=.7*z;X=S.Z;k=118;
S.l1.setAttribute('d',area(X,m,r,k,112,-2.85,3.95));S.t1.setAttribute('d',area(X,m,r,k,112,-2.85,-1.96)+area(X,m,r,k,112,1.96,3.95));
S.l2.setAttribute('d',area(X,0,1,k,208,-2.85,3.95));S.t2.setAttribute('d',area(X,0,1,k,208,-2.85,-1.96)+area(X,0,1,k,208,1.96,3.95));
S.n1.textContent=pct(S.fp(z));S.th2.setAttribute('cx',X(z));S.zl2.textContent='実験前の偏り z ＝ '+z.toFixed(1);
S.ar.set(X(m),132,X(0),132);op(S.ar.g,s(z,.3,.6));op(S.at,s(t,26.6,27));
// 場面5
S.uc.setAttribute('d',S.uf(Math.max(.01,s(t,29.2,30.6))));op(S.ul,s(t,30.5,31));op(S.ut,s(t,30.7,31.3))}});
