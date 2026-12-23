/* aria: 約30秒のアニメーション。標準誤差1ポイントの2つの矢印が直角に交わり、差の標準誤差が約1.41ポイントになる。長さではなく2乗、つまり分散が足し算になる。だから2群の信頼区間が重なっていても差は有意になりうる。 */
Teaser.start({day:1,bounds:[0,5,14.5,21.5,29.5,34],gate:4.6,
captions:[
'<span class="A">A群</span>の標準誤差は1pt、<span class="B">B群</span>も1pt。では<span class="D">差 B−A</span> の標準誤差は？',
'<span class="D">差の誤差</span>は、2つの誤差の連動で決まる。別々のユーザーなら独立で、矢印は<b>直角</b>。',
'足し算できるのは長さではなく、<b>長さの2乗</b>。標準誤差の2乗、つまり<b>分散</b>なら足せる。',
'だから、<span class="A">A</span>と<span class="B">B</span>の95%信頼区間が重なっていても、<span class="D">差</span>は有意になりうる。',
'独立な誤差は直角に交わる。<b>足すのは分散、最後に√で長さに戻す。</b>'],
build:function(svg,H){
var S={},el=H.el;function tx(p,x,y,s,c,a){return el('text',{x:x,y:y,'class':c||'','text-anchor':a||'middle'},p,s)}
// 場面1：2つの予想
var q=S.q=el('g',{},svg),a,k;S.guess=[];
[[64,'足して 2pt？',180],[176,'引いて 0pt？',0]].forEach(function(r){
 var g=el('g',{},q),y=r[0];S.guess.push(g);
 tx(g,20,y-22,r[1],'b','start');
 a=H.arrow(g,'a');k=H.arrow(g,'b');
 if(r[2]){a.set(180,y+16,280,y+16);k.set(180,y+16,80,y+16);tx(g,230,y+38,'A 1pt','A');tx(g,130,y+38,'B 1pt','B')}
 else{a.set(130,y+22,230,y+22);k.set(130,y+8,230,y+8);tx(g,240,y+27,'A 1pt','A','start');tx(g,240,y+9,'B 1pt','B','start')}
});
S.qm=el('g',{},q);tx(S.qm,180,262,'2pt、0pt、それとも？','b');tx(S.qm,180,284,'矢印の長さ＝標準誤差、先端どうしの間隔＝差の誤差','s');
// 場面2・3・5：矢印と直角三角形
var g=S.g=el('g',{},svg);
S.sq=[];[['fa','la'],['fb','lb'],['fd','ld']].forEach(function(c){S.sq.push(el('path',{'class':c[0]+' '+c[1],'fill-opacity':.22,'stroke-width':1.5},g))});
S.sl=[tx(g,0,0,'1² = 1','A b'),tx(g,0,0,'1² = 1','B b'),tx(g,0,0,'2','D h')];
S.ra=el('path',{'class':'li',fill:'none','stroke-width':1.6},g);
S.d=el('line',{'class':'ld','stroke-width':4,'stroke-dasharray':'7 5'},g);
S.a=H.arrow(g,'a');S.b=H.arrow(g,'b');
S.la=tx(g,0,0,'A 1pt','A b');S.lb=tx(g,0,0,'B 1pt','B b');
S.how=[tx(g,180,28,'いつも正反対に動く2つの誤差なら',''),tx(g,180,28,'いつも同じに動く2つの誤差なら',''),tx(g,180,28,'別々のユーザーの誤差なら（独立）','b')];
S.num=tx(g,180,284,'','D h');
S.eq=tx(g,180,290,'分散：1 ＋ 1 ＝ 2　→　標準誤差：√2 ≈ 1.41pt','b');
S.end=el('g',{},g);tx(S.end,276,130,'√(1²+1²)','D b');tx(S.end,276,157,'≈ 1.41pt','D h');
tx(S.end,180,262,'分散は足せる：1 ＋ 1 ＝ 2','b');tx(S.end,180,286,'標準誤差は足せない：1 ＋ 1 ≠ 1.41','s');
// 場面4：信頼区間
var c=S.c=el('g',{},svg),X=function(v){return 40*v-18};
S.ov=el('rect',{x:X(5.24),y:34,width:X(5.96)-X(5.24),height:88,fill:'var(--mk)'},c);
S.ci=[[4,56,'a','A群','A'],[7.2,100,'b','B群','B']].map(function(r){var g=el('g',{},c);
 el('line',{x1:X(r[0]-1.96),x2:X(r[0]+1.96),y1:r[1],y2:r[1],'class':'l'+r[2],'stroke-width':4,'stroke-linecap':'round'},g);
 el('circle',{cx:X(r[0]),cy:r[1],r:6.5,'class':'f'+r[2]},g);tx(g,X(r[0]),r[1]-13,r[3]+' ±1.96pt',r[4]+' b');return g});
S.ovt=tx(c,X(5.6),142,'区間は重なっている','b');
var z=70;S.cd=el('g',{},c);
el('line',{x1:z,x2:z,y1:176,y2:258,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},S.cd);tx(S.cd,z,274,'差 0','s');
S.dl=el('line',{x1:z+40*.43,x2:z+40*5.97,y1:220,y2:220,'class':'ld','stroke-width':4,'stroke-linecap':'round'},S.cd);
el('circle',{cx:z+40*3.2,cy:220,r:6.5,'class':'fd'},S.cd);tx(S.cd,z+40*3.2,206,'差 3.2pt ±2.77pt','D b');
tx(S.cd,z+40*3.2,188,'2.77 ＝ 1.96×√2','s');
S.sig=tx(c,z+40*3.2,250,'0 をまたがない ＝ 有意','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op;
op(S.q,1-s(t,5,5.5));op(S.guess[0],s(t,.1,.7));op(S.guess[1],s(t,1.5,2.1));op(S.qm,s(t,3,3.6));
op(S.g,s(t,5.3,5.9)*(1-s(t,21.5,22)+s(t,29.5,30.1)));
op(S.c,s(t,21.9,22.5)*(1-s(t,29.2,29.6)));
// 角度：180° → 0° → 90°
var th=180-180*s(t,7.2,8.8)+90*s(t,10.6,12),r=th*Math.PI/180;
var m=s(t,14.5,15.3),ox=180+(118-180)*m,oy=190+(172-190)*m,U=100-28*m;
var ax=ox+U,ay=oy,bx=ox+U*Math.cos(r),by=oy-U*Math.sin(r);
var lift=6*(1-s(th,0,14)); // 重なるときだけ少しずらす
S.a.set(ox,oy+lift,ax,ay+lift);S.b.set(ox,oy-lift,bx,by-lift);
var up=16*s(th,150,180); // 一直線のときは差の線を上に離して見せる
S.d.setAttribute('x1',ax);S.d.setAttribute('y1',ay-up);S.d.setAttribute('x2',bx);S.d.setAttribute('y2',by-up);
op(S.d,Math.min(1,Math.hypot(ax-bx,ay-by)/20));
S.la.setAttribute('x',ox+U/2);S.la.setAttribute('y',oy+26);op(S.la,1-m+s(t,29.5,30));
var nx=-Math.sin(r),ny=-Math.cos(r); // B の左側
S.lb.setAttribute('x',ox+U/2*Math.cos(r)+nx*30*Math.sin(r));S.lb.setAttribute('y',oy-U/2*Math.sin(r)+ny*22+4);op(S.lb,1-m+s(t,29.5,30));
op(S.ra,s(t,11.9,12.3));S.ra.setAttribute('d','M'+(ox+13)+','+oy+'V'+(oy-13)+'H'+ox);
op(S.how[0],1-s(t,7.2,7.6));op(S.how[1],s(t,8.4,8.9)*(1-s(t,10.6,11)));op(S.how[2],s(t,11.6,12.1)*(1-m));
S.num.textContent='差の誤差 '+(2*Math.sin(r/2)).toFixed(2)+'pt';op(S.num,1-m);
// 正方形
var k=[s(t,15.4,16.2),s(t,16.2,17),s(t,17.4,18.6)],V=function(x){return x.toFixed(1)};
S.sq[0].setAttribute('d','M'+V(ox)+','+V(oy)+'h'+V(U)+'v'+V(U*k[0])+'h'+V(-U)+'z');
S.sq[1].setAttribute('d','M'+V(ox)+','+V(oy)+'v'+V(-U)+'h'+V(-U*k[1])+'v'+V(U)+'z');
S.sq[2].setAttribute('d','M'+V(ox+U)+','+V(oy)+'L'+V(ox)+','+V(oy-U)+'l'+V(U*k[2])+','+V(-U*k[2])+'l'+V(U)+','+V(U)+'z');
S.sq.forEach(function(e,i){op(e,(k[i]>0?1:0)*(1-s(t,29.3,29.5)))});
[[ox+U/2,oy+U/2+5],[ox-U/2,oy-U/2+5],[ox+U,oy-U+7]].forEach(function(p,i){S.sl[i].setAttribute('x',p[0]);S.sl[i].setAttribute('y',p[1]);op(S.sl[i],s(k[i],.7,1)*(1-s(t,29.3,29.5)))});
op(S.eq,s(t,18.8,19.5)*(1-s(t,29.3,29.5)));op(S.end,s(t,30,30.8));
// 信頼区間
op(S.ci[0],s(t,22.2,22.8));op(S.ci[1],s(t,22.7,23.3));op(S.ov,s(t,23.6,24.2));op(S.ovt,s(t,23.6,24.2));
op(S.cd,s(t,25,25.7));op(S.sig,s(t,26.3,26.9))}});
/* aria: 約30秒のアニメーション。真のCVRが2%のLPで観測されるCVRは、1日の人数が100人から1万人に増えるにつれて2%のまわりに寄り、ぶれは約1.4ポイントから0.14ポイントへ10分の1になる。1人ずつの誤差は直角につながるので、合計は人数の平方根でしか伸びない。 */
Teaser.start({day:2,bounds:[0,5.5,15,22.5,29.5,34],gate:5.1,
captions:[
'真のCVRはどちらも2%。観測されるCVRの<span class="D">ぶれ</span>は、<span class="A">100人の日</span>と<span class="B">1万人の日</span>で何倍違う？',
'人数が増えるほど2%に寄っていく。<span class="B">1万人の日</span>のぶれは、<span class="A">100人の日</span>の<b style="white-space:nowrap">10分の1</b>。',
'成約数は人数ぶんのコイン投げの和。独立な誤差は直角につながり、<span class="D">合計</span>は<b>√人数</b>でしか伸びない。',
'CVRが小さければ、<span class="D">相対誤差</span>は成約件数でほぼ決まる。<b>誤差を半分にするには、4倍の成約</b>。',
'人数が100倍でも、<span class="D">ぶれ</span>は<span style="white-space:nowrap">100分の1</span>ではなく、<b style="white-space:nowrap">10分の1</b>。√人数で縮む。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,k;
var p=.02,sd=S.sd=function(n){return 100*Math.sqrt(p*(1-p)/n)},Y=S.Y=function(v){return 232-38*v},X=S.X=function(n){return 90+105*Math.log(n/100)/Math.LN10};
// 場面1：帯の長さで3つの予想
var q=S.q=el('g',{},svg);
function bar(g,y,s,c,w){tx(g,18,y+5,s,'b','start');el('rect',{x:140,y:y-8,width:w,height:16,'class':c},g)}
S.g0=el('g',{},q);bar(S.g0,46,'100人の日','fa',200);
S.g1=el('g',{},q);tx(S.g1,18,104,'1万人の日は、どれ？','B b','start');
S.gu=[['同じ？',200],['10分の1？',20],['100分の1？',2]].map(function(r,i){var g=el('g',{},q);bar(g,140+i*42,r[0],'fb',r[1]);return g});
S.qs=tx(q,180,284,'帯の長さ ＝ 観測されるCVRのぶれ（標準偏差）','s');
// 場面2・5：人数がたまるほど2%に寄る
var g=S.g=el('g',{},svg);
[0,2,4].forEach(function(v){tx(g,32,Y(v)+4,v+'%','s','end')});
el('line',{x1:90,x2:300,y1:Y(0),y2:Y(0),style:'stroke:var(--line)','stroke-width':1.5},g);
tx(g,90,250,'100人','A b');tx(g,195,250,'1000人','s');tx(g,300,250,'1万人','B b');
S.clip=el('rect',{x:86,y:0,width:0,height:260},el('clipPath',{id:'tz2c'},g));
var f=el('g',{'clip-path':'url(#tz2c)'},g),up=H.curve(function(x){return Y(2+sd(100*Math.pow(10,(x-90)/105)))},90,300,50),dn=H.curve(function(x){return Y(2-sd(100*Math.pow(10,(x-90)/105)))},300,90,50);
el('path',{d:up+'L'+dn.slice(1)+'z','class':'fd','fill-opacity':.2},f);
var r=H.rng(24);S.end=[];S.start=[];
for(i=0;i<18;i++){var c=0,n=0,d='',e;for(j=0;j<=56;j++){e=Math.round(100*Math.pow(100,j/56));while(n<e){n++;if(r()<p)c++}d+=(j?'L':'M')+X(n).toFixed(1)+','+Y(100*c/n).toFixed(1);if(!j)S.start.push(100*c/n)}S.end.push(100*c/n);
el('path',{d:d,'class':'li',fill:'none','stroke-width':1.2,'stroke-opacity':.65},f)}
el('line',{x1:90,x2:300,y1:Y(2),y2:Y(2),style:'stroke:var(--ink)','stroke-width':1.5,'stroke-dasharray':'5 4'},g);
S.mv=el('line',{'class':'ld','stroke-width':5},g);
S.a=el('g',{},g);el('line',{x1:74,x2:74,y1:Y(2+sd(100)),y2:Y(2-sd(100)),'class':'la','stroke-width':8},S.a);tx(S.a,62,Y(2+sd(100))-10,'±1.4pt','A b');
S.b=el('g',{},g);el('line',{x1:310,x2:310,y1:Y(2+sd(1e4)),y2:Y(2-sd(1e4)),'class':'lb','stroke-width':8},S.b);tx(S.b,316,Y(2)-22,'±0.14pt','B b');
S.bk=[];for(k=0;k<10;k++)S.bk.push(el('rect',{width:10,height:76*sd(1e4)-1.4,'class':'fb'},g));
S.x10=tx(g,54,Y(2-sd(100))+17,'10個','B b');
S.num=tx(g,180,284,'','D h');S.sum=tx(g,180,284,'人数 100倍 → ぶれ 1/√100 ＝ 1/10','D b');
// 場面3：直角に継ぎ足すと、合計の長さは √人数
var w=S.w=el('g',{},svg),U=32,th=-2.2,P=S.P=[[0,0]];
for(k=1;k<=16;k++){P.push([U*Math.sqrt(k)*Math.cos(th),U*Math.sqrt(k)*Math.sin(th)]);th+=Math.atan(1/Math.sqrt(k))}
var xs=P.map(function(a){return a[0]}),ys=P.map(function(a){return a[1]}),mm=function(a,c){return(Math.max.apply(0,a)+Math.min.apply(0,a))/2-c};
var dx=mm(xs,180),dy=mm(ys,110);P.forEach(function(a){a[0]-=dx;a[1]-=dy});
S.sp=[];S.ar=[];for(k=1;k<=16;k++){S.sp.push(el('line',{x1:P[0][0],y1:P[0][1],x2:P[k][0],y2:P[k][1],'class':'li','stroke-width':1,'stroke-opacity':.4},w));
S.ar.push(el('line',{x1:P[k-1][0],y1:P[k-1][1],'class':'li','stroke-width':3.5,'stroke-linecap':'round'},w))}
S.s=H.arrow(w,'d');S.wn=tx(w,180,236,'','D h');
S.w2=tx(w,180,262,'16で割ってCVRにすると、ぶれは 4/16 ＝ 1/4','b');tx(w,180,286,'灰色の線1本 ＝ 1人ぶんのぶれ（長さ1とする）','s');
// 場面4：成約の数を正方形に並べる（1辺 ＝ √件数）
var v=S.v=el('g',{},svg);S.dot=[];
for(i=0;i<20;i++){for(j=0;j<=i;j++)S.dot.push([i,j]);for(j=i-1;j>=0;j--)S.dot.push([j,i])}
S.dp=el('path',{fill:'none',style:'stroke:var(--ink)','stroke-width':5.4,'stroke-linecap':'round'},v);
S.v1=el('g',{},v);tx(S.v1,275,148,'成約 100件','b');tx(S.v1,275,174,'相対誤差 10%','D h');
S.v2=el('g',{},v);tx(S.v2,275,54,'成約 400件','b');tx(S.v2,275,80,'相対誤差 5%','D h');
S.er=el('line',{y1:226,y2:226,'class':'ld','stroke-width':5,'stroke-linecap':'round'},v);el('circle',{cx:180,cy:226,r:7,'class':'fd'},v);
S.et=tx(v,180,256,'','D b');tx(v,180,284,'相対誤差 ＝ ぶれ ÷ CVR ≈ 1/√成約件数（点1つ＝1件）','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,set=function(e,a){for(var k in a)e.setAttribute(k,a[k])};
op(S.q,1-s(t,5.5,6));op(S.g0,s(t,.1,.6));op(S.qs,s(t,.4,.9));op(S.g1,s(t,1.4,1.9));S.gu.forEach(function(g,i){op(g,s(t,2+i*.6,2.5+i*.6))});
var last=s(t,29.9,30.5);op(S.g,H.io(t,5.9,6.4,14.9,15.3)+last);
var u=s(t,7,11.2),n=Math.round(100*Math.pow(100,u)),x=S.X(n),h=S.sd(n);
S.clip.setAttribute('width',(x-86+3*s(t,6.3,6.6)).toFixed(1));
set(S.mv,{x1:x,x2:x,y1:S.Y(2+h),y2:S.Y(2-h)});op(S.mv,1-s(t,11.3,11.7));
op(S.a,s(t,6.4,6.9));op(S.b,s(t,11.2,11.6));
var bh=76*S.sd(1e4),y0=S.Y(2-S.sd(100));
S.bk.forEach(function(b,i){var k=s(t,11.7+i*.13,12.4+i*.13);set(b,{x:(305+(49-305)*k).toFixed(1),y:(S.Y(2)-bh/2+(y0-(i+1)*bh-S.Y(2)+bh/2)*k).toFixed(1)});op(b,t>11.7+i*.13?1:0)});
op(S.x10,s(t,13.3,13.7));
S.num.textContent=(n<9999?'1日 '+n+'人：ぶれ ±'+h.toFixed(2)+'pt':'1日 1万人：ぶれ ±0.14pt');op(S.num,1-s(t,15,15.4));op(S.sum,s(t,30.4,31));
// らせん
op(S.w,H.io(t,15.4,15.9,22.4,22.8));
var m=1+15*s(t,16,19.8),k=Math.min(15,Math.floor(m)),f=m-k,P=S.P,T=[P[k][0]+(P[k+1][0]-P[k][0])*f,P[k][1]+(P[k+1][1]-P[k][1])*f];
S.ar.forEach(function(a,i){var e=i<k?P[i+1]:i===k?T:P[i];set(a,{x2:e[0].toFixed(1),y2:e[1].toFixed(1)});op(a,i<k||(i===k&&f>0)?1:0);op(S.sp[i],i<k?1:0)});
S.s.set(P[0][0],P[0][1],T[0],T[1]);var N=Math.floor(m+1e-6);
S.wn.textContent=N+'人の合計のぶれ √'+N+' ＝ '+(N===16?'4':Math.sqrt(N).toFixed(2));op(S.w2,s(t,20.2,20.8));
// 成約件数
op(S.v,H.io(t,22.8,23.3,29.4,29.8));
var c=Math.round(100*Math.pow(4,s(t,25.2,27.2))),d='';for(i=0;i<c;i++)d+='M'+(32+S.dot[i][0]*8.4)+','+(188-S.dot[i][1]*8.4).toFixed(1)+'h0';S.dp.setAttribute('d',d);
var e=Math.sqrt(.98/c),W=e*1200;set(S.er,{x1:(180-W).toFixed(1),x2:(180+W).toFixed(1)});S.et.textContent='CVR 2% ±'+(2*e).toFixed(e>.0985||e<.0505?1:2)+'pt';
op(S.v1,s(t,23.6,24.1));op(S.v2,s(t,27,27.5))}});
/* aria: 約30秒のアニメーション。1日平均2件の問い合わせが35日ぶんのカレンダーにたまり、0件の日が週に1日ほど混ざる。1日を細かく刻むと件数の分布はポアソン分布に落ち着き、0件は約13.5%。それが7日続く確率は0.00008%まで縮み、偶然とは考えにくい。 */
Teaser.start({day:3,bounds:[0,5.5,15,22.5,30.5,35],gate:5.1,
captions:[
'<span class="A">問い合わせ</span>は1日平均2件。<span class="D">0件の日</span>はどのくらいある？　7日続いたら？',
'平均2件でも、日ごとの数はばらつく。<span class="D">0件の日</span>は<b>週に1日ほど</b>混ざるのがふつう。',
'1日を細かく刻み、各区間でまれに1件起きるとする。件数の分布は1つの形、<b>ポアソン分布</b>に落ち着く。',
'日ごとに独立なら、<span class="D">0件</span>が1日続くごとに確率は<b>0.135倍</b>。7日続くと、もう目に見えない。',
'<span class="D">0件</span>は、ときどきならふつう。<b>7日連続なら、偶然より掲載停止などを疑う。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j;
var C=46,G=47,X0=16;
function cell(p,x,y,h){return el('rect',{x:x,y:y,width:C-3,height:h||C-6,rx:5,style:'fill:none;stroke:var(--line)','stroke-width':1.5},p)}
function zero(p,x,y,w,h,s){var g=el('g',{},p);el('rect',{x:x,y:y,width:w,height:h,rx:5,'class':'fd ld','fill-opacity':.2,'stroke-width':1.5},g);tx(g,x+w/2,y+h/2+7,s||'0','D h');return g}
function dots(p,x,y,n){var a=[],r;for(r=0;r<n;r++)a.push(el('circle',{cx:x+21.5+(r%3-(Math.min(3,n-3*Math.floor(r/3))-1)/2)*11.5,cy:y+(n>3?13:20)+Math.floor(r/3)*13,r:4.4,'class':'fa'},p));return a}
// 場面1
var q=S.q=el('g',{},svg);S.q1=el('g',{},q);S.q2=el('g',{},q);
zero(S.q1,75,40,76,70,'0件');tx(S.q1,175,72,'0件の日は、','b','start');tx(S.q1,175,94,'めったにない？','b','start');
for(i=0;i<7;i++)zero(S.q2,X0+i*G,170,C-3,C-6);
tx(S.q2,180,238,'7日連続で0件','b');tx(S.q2,180,262,'これも、ただの偶然？','b');
// 場面2：35日ぶんのカレンダー。1日の件数は「1000区間、各0.2%」のコイン投げの和
var c=S.c=el('g',{},svg),r=H.rng(79),d;S.day=[];S.cnt=[];
for(d=0;d<35;d++){var n=0;for(j=0;j<1000;j++)if(r()<.002)n++;S.cnt.push(n);
var x=X0+(d%7)*G,y=20+Math.floor(d/7)*44;cell(c,x,y);S.day.push(n?dots(c,x,y,n):[zero(c,x,y,C-3,C-6)])}
S.cn=tx(c,180,266,'','D h');S.c2=tx(c,180,289,'計算では1日あたり 13.5%（7日に約1日）','b');
// 場面3：1日を刻む
var g=S.g=el('g',{},svg);S.gn=tx(g,180,26,'','b');
S.slot=[0,1].map(function(){return el('rect',{y:40,height:24,'class':'fa'},g)});
S.tick=el('path',{fill:'none','class':'li','stroke-width':1},g);el('rect',{x:30,y:40,width:300,height:24,fill:'none','class':'li','stroke-width':1.5},g);
S.po=function(k){for(var v=Math.exp(-2),i=1;i<=k;i++)v*=2/i;return v};
S.bar=[];S.o=el('g',{},g);for(i=0;i<8;i++){S.bar.push(el('rect',{x:34+i*37,width:31,'class':i?'fa':'fd','fill-opacity':i?.55:1},g));
el('line',{x1:32+i*37,x2:67+i*37,y1:250-480*S.po(i),y2:250-480*S.po(i),style:'stroke:var(--ink)','stroke-width':2.5},S.o);tx(g,49.5+i*37,267,i,i?'':'D b')}
g.appendChild(S.o);
tx(g,180,289,'1日の問い合わせ件数','s');S.p0=tx(g,49.5,0,'','D b');
S.on=el('g',{},g);tx(S.on,336,104,'横線 ＝ ポアソン分布','b','end');tx(S.on,336,127,'0件の確率は e⁻² ≈ 13.5%','D b','end');
// 場面4：0件が続く確率を面積で
var w=S.w=el('g',{},svg);S.z=[];for(i=0;i<7;i++){cell(w,X0+i*G,20);S.z.push(zero(w,X0+i*G,20,C-3,C-6))}
S.gh=[];for(i=0;i<4;i++){var a=180*Math.exp(-i);S.gh.push(el('rect',{x:30,y:268-a,width:a,height:a,'class':'li',fill:'none','stroke-width':1.2,'stroke-dasharray':i?'3 3':''},w))}
S.sq=el('rect',{x:30,'class':'fd'},w);
S.k=tx(w,284,130,'','b');S.pk=tx(w,284,158,'','D h');S.all=tx(w,120,290,'四角の面積 ＝ 確率（外枠が100%）','s');
S.no=el('g',{},w);S.na=H.arrow(S.no,'d');S.na.set(101,228,37,263);tx(S.no,106,228,'ここにある点','D b','start');tx(S.no,284,184,'約120万回に1回','b');
// 場面5
var e=S.e=el('g',{},svg);S.e1=el('g',{},e);S.e2=el('g',{},e);
[3,1,2,0,4,2,2].forEach(function(n,i){var x=X0+i*G;if(n){cell(S.e1,x,50);dots(S.e1,x,50,n)}else zero(S.e1,x,50,C-3,C-6)});
tx(S.e1,180,36,'0件が週に1日','b');tx(S.e1,180,118,'1日 13.5%：ふつう','D h');
for(i=0;i<7;i++)zero(S.e2,X0+i*G,190,C-3,C-6);
tx(S.e2,180,176,'0件が7日連続','b');tx(S.e2,180,258,'0.00008%：ほぼ起きない','D h');tx(S.e2,180,284,'どちらも、平均2件のポアソン分布で計算','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,V=function(x){return x.toFixed(2)};
op(S.q,1-s(t,5.5,6));op(S.q1,s(t,.1,.7));op(S.q2,s(t,1.9,2.5));
// カレンダーがたまる
op(S.c,H.io(t,5.9,6.4,14.9,15.3));
var D=35*Math.max(0,Math.min(1,(t-6.5)/5.5)),z=0;
S.day.forEach(function(a,d){var n=S.cnt[d];a.forEach(function(e,j){op(e,s(D,d+(n?j/n*.8:.8),d+(n?j/n*.8+.3:1)))});if(!n&&D>=d+1)z++});
S.cn.textContent='0件の日：'+Math.floor(D+1e-6)+'日のうち '+z+'日';op(S.c2,s(t,12.5,13.1));
// 刻む
op(S.g,H.io(t,15.4,15.9,22.4,22.8));
var n=Math.round(4*Math.pow(250,s(t,16.2,20))),p=2/n,L=300/n,d='';
S.gn.textContent='1日を '+n+' 区間に刻む：平均2件のまま';
if(n<=150)for(i=1;i<n;i++)d+='M'+V(30+i*L)+',40v24';S.tick.setAttribute('d',d);S.tick.setAttribute('stroke-opacity',n<40?.8:V(.8-.8*(n-40)/110));
[.31,.72].forEach(function(u,i){S.slot[i].setAttribute('x',V(30+Math.floor(u*n)*L));S.slot[i].setAttribute('width',V(Math.max(2.5,L)))});
var q=Math.pow(1-p,n);for(i=0;i<8;i++){var h=480*Math.max(0,q);S.bar[i].setAttribute('y',V(250-h));S.bar[i].setAttribute('height',V(h));if(!i){S.p0.textContent=(100*q).toFixed(1)+'%';S.p0.setAttribute('y',V(242-h))}q*=Math.max(0,n-i)/(i+1)*p/(1-p)}
op(S.o,s(t,20.1,20.6));op(S.on,s(t,20.3,20.9));
// 0件が続く
op(S.w,H.io(t,22.8,23.3,30.4,30.8));
var k=0,m=0;for(i=0;i<7;i++){var a=23.6+i*.6,v=s(t,a,a+.45);op(S.z[i],v);k+=v;if(t>=a+.2)m=i+1}
var b=180*Math.exp(-k);S.sq.setAttribute('width',V(b));S.sq.setAttribute('height',V(b));S.sq.setAttribute('y',V(268-b));
S.gh.forEach(function(e,i){op(e,i?s(k,i-.1,i+.3):1)});
S.k.textContent=m?m+'日連続で0件':'まだ何も起きていない';S.pk.textContent=['100%','13.5%','1.8%','0.25%','0.034%','0.0045%','0.0006%','0.00008%'][m];op(S.no,s(t,28.1,28.7));
op(S.e,s(t,30.8,31.3));op(S.e2,s(t,31.7,32.3))}});
/* aria: 約30秒のアニメーション。バスの本数と平均間隔10分を変えずに間隔をばらつかせると、待ち時間の平均が5分から10分に伸びる。ランダムな時刻は長い間隔に当たりやすく、当たる間隔の平均は20分になる。ある日に掲載中の物件だけを集めても、同じ理由で掲載期間が長めに出る。 */
Teaser.start({day:4,bounds:[0,5,14,21,28,32.5],gate:4.6,
captions:[
'<span class="A">バス</span>はランダムに、平均10分間隔で来る。ふらりと<span class="B">来たあなた</span>の<span class="D">待ち時間</span>は平均何分？',
'<span class="D">山の高さ</span>は、その時刻に来た人の待ち時間。間隔をランダムにすると、平均は<b>5分から10分</b>へ伸びる。',
'<span class="B">ランダムに来る</span>と、長い<span class="A">間隔</span>ほど当たりやすい。本数は少なくても、時間の大半を占めるから。',
'<span class="B">ある日</span>に<span class="A">掲載中の物件</span>だけを集めても同じ。長く残る物件ほど居合わせ、平均が長めに出る。',
'ランダムに来ると<b>長い間隔に当たる</b>。だから<span class="D">待ち時間</span>は5分ではなく<b>10分</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,sum=function(a){return a.reduce(function(p,q){return p+q},0)};
// 間隔12個：指数分布の乱数を平均10分にそろえたもの（2乗の平均は約200）
var r=H.rng(263360),i,g=[],ex=function(r){return -Math.log(1-r())};
for(i=0;i<12;i++)g.push(ex(r));var m=sum(g)/12;S.gap=g=g.map(function(v){return v*10/m});
var at=[0];g.forEach(function(v){at.push(at[at.length-1]+v)});
var X=S.X=function(u){return 20+u*320/120};S.base=226;
// 場面1：道とバスとあなた
var q=S.q=el('g',{},svg);
el('line',{x1:14,x2:346,y1:110,y2:110,'class':'li','stroke-width':2},q);
S.bus=[36,70,166,206].map(function(x){var b=el('g',{},q);
 el('rect',{x:x-14,y:86,width:28,height:18,rx:4,'class':'fa'},b);
 [-9,-1,7].forEach(function(d){el('rect',{x:x+d-1,y:90,width:5,height:5,style:'fill:var(--bg)'},b)});
 [-7,7].forEach(function(d){el('circle',{cx:x+d,cy:105,r:3.5,'class':'fa'},b)});return b});
S.me=el('g',{},q);el('circle',{cx:250,cy:76,r:6,'class':'fb'},S.me);
el('path',{d:'M250,84V97M250,97L244,109M250,97L256,109M242,89H258','class':'lb',fill:'none','stroke-width':4,'stroke-linecap':'round'},S.me);
tx(S.me,250,58,'あなた','B b');
S.wt=H.arrow(q,'d');S.wl=tx(q,302,84,'？分','D h');
S.gs=[['平均間隔の半分で','5分？'],['平均間隔と同じで','10分？'],['もっと長くて','20分？']].map(function(s,k){
 var e=el('g',{},q),y=176+k*40;tx(e,76,y,s[0],'','start');tx(e,286,y+2,s[1],'D h','end');return e});
// 場面2・3・5：バスの列と待ち時間の山
S.g=el('g',{},svg);
S.band=g.map(function(v,k){return v>10?el('rect',{x:X(at[k]),y:86,width:v*320/120,height:S.base-86,'class':'fa','fill-opacity':.16},S.g):null});
S.bl=g.map(function(v,k){return v>10?tx(S.g,X(at[k]+v/2),116,Math.round(v)+'分','A b'):null});
S.saw=el('path',{'class':'fd ld','fill-opacity':.22,'stroke-width':1.5,'stroke-linejoin':'round'},S.g);
el('line',{x1:20,x2:340,y1:S.base,y2:S.base,'class':'li','stroke-width':1.5},S.g);
S.avg=el('line',{x1:20,x2:340,'class':'ld','stroke-width':3,'stroke-dasharray':'7 5'},S.g);
S.dot=at.map(function(){return el('circle',{cy:S.base,r:4.5,'class':'fa'},S.g)});
S.you=el('line',{'class':'lb','stroke-width':3,y1:S.base},S.g);S.yd=el('circle',{r:6,'class':'fb'},S.g);
S.h2=[tx(S.g,180,30,'バスがきっちり10分おき','A b'),tx(S.g,180,30,'同じ12本を、ランダムな間隔に','A b')];
S.n2=tx(S.g,180,274,'','D h');
// 場面3：60回来てみる
var R=H.rng(79002),st={};S.rain=[];S.hit=0;
for(i=0;i<60;i++){var u=120*R(),b=Math.floor(u*320/120/10),k=0;st[b]=(st[b]||0)+1;while(at[k+1]<u)k++;if(g[k]>10)S.hit++;
 S.rain.push([el('circle',{cx:25+10*b,r:4.2,'class':'fb'},S.g),S.base-10-9*(st[b]-1)])}
S.h3=tx(S.g,180,30,'ランダムな時刻に 60回 来てみる','B b');
S.a3=tx(S.g,180,254,'10分を超える間隔は12個中'+g.filter(function(v){return v>10}).length+'個、そこに60回中'+S.hit+'回','b');
S.b3=tx(S.g,180,284,'当たる間隔の平均 '+Math.round(sum(g.map(function(v){return v*v}))/120)+'分','A h');
// 場面4：掲載期間16件と、ある日の縦線
var c=S.c=el('g',{},svg),Q=H.rng(488997),L=[];for(i=0;i<16;i++)L.push([130*Q(),30*ex(Q)]);
L.sort(function(a,b){return a[0]-b[0]});S.day=104;S.bar=L.map(function(l,k){return[l,
 el('rect',{x:20+2*l[0],y:42+k*11,width:2*l[1],height:6.5,rx:2,style:'fill:var(--sub)'},c),
 el('rect',{x:20+2*l[0],y:42+k*11,width:2*l[1],height:6.5,rx:2,'class':'fa'},c)]});
var hit=L.filter(function(l){return l[0]<=S.day&&l[0]+l[1]>=S.day}),mean=function(a){return Math.round(sum(a.map(function(l){return l[1]}))/a.length)};
S.vl=el('line',{y1:34,y2:220,'class':'lb','stroke-width':3},c);S.vt=tx(c,220,27,'ある日','B b');
tx(c,20,27,'1本＝1物件の掲載期間','s','start');
S.m1=tx(c,180,248,'全16件の平均 '+mean(L)+'日','b');
S.m2=tx(c,180,280,'掲載中の'+hit.length+'件の平均 '+mean(hit)+'日','A h');
// 場面5
S.e=el('g',{},svg);tx(S.e,180,30,'バスの平均間隔は 10分','b');
tx(S.e,180,254,'当たる間隔の平均は 20分','A b');tx(S.e,180,284,'待ち時間はその半分で 10分','D h');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)};
op(S.q,1-s(t,5,5.4));S.bus.forEach(function(b,i){op(b,s(t,.1+i*.3,.5+i*.3))});op(S.me,s(t,1.4,1.9));
S.wt.set(264,100,264+76*s(t,1.9,2.7),100);op(S.wt.g,s(t,1.9,2.1));op(S.wl,s(t,2.4,2.9));
S.gs.forEach(function(e,i){op(e,s(t,2.8+i*.4,3.3+i*.4))});
op(S.g,s(t,5.3,5.8)*(1-s(t,21,21.4)+s(t,28.3,28.9)));
// 間隔のばらつき k：0＝10分おき、1＝ランダム。平均間隔は10分のまま
var k=s(t,9.6,12.4),a=0,sq=0,cut=t<9?120*Math.max(0,Math.min(1,(t-5.9)/2.4)):120,d='',B=S.base,yh=0,X=S.X;
S.dot[0].setAttribute('cx',X(0));
S.gap.forEach(function(v,i){var w=10+k*(v-10),b=a+w,e=Math.min(b,cut);sq+=w*w;
 if(cut>a){d+='M'+V(X(a))+','+B+'V'+V(B-4*w)+'L'+V(X(e))+','+V(B-4*(b-e))+'V'+B+'z';yh=b-e}
 a=b;S.dot[i+1].setAttribute('cx',V(X(b)))});
S.saw.setAttribute('d',d||'M0,0');
var avg=sq/240,on2=1-s(t,14,14.5),on5=s(t,28.4,29);
op(S.saw,on2+on5);
S.avg.setAttribute('y1',V(B-4*avg));S.avg.setAttribute('y2',V(B-4*avg));op(S.avg,s(t,8.5,9)*on2+on5);
S.n2.textContent='平均の待ち時間 '+avg.toFixed(1)+'分';op(S.n2,s(t,8.5,9)*on2);
var y=s(t,5.7,5.9)*(1-s(t,8.3,8.6));op(S.you,y);op(S.yd,y);S.you.setAttribute('x1',V(X(cut)));S.you.setAttribute('x2',V(X(cut)));S.you.setAttribute('y2',V(B-4*yh));S.yd.setAttribute('cx',V(X(cut)));S.yd.setAttribute('cy',V(B-4*yh));
op(S.h2[0],1-s(t,9.3,9.6));op(S.h2[1],s(t,9.6,10)*on2);
// 60個の点が降る
var off=1-s(t,20.9,21.2);op(S.h3,s(t,14.4,14.9)*off);
S.rain.forEach(function(p,i){var t0=14.8+i*.045,f=Math.max(0,Math.min(1,(t-t0)/.6));p[0].setAttribute('cy',V(44+(p[1]-44)*f*f));op(p[0],s(t,t0,t0+.12)*off)});
S.band.forEach(function(b,i){if(!b)return;var y=124-38*on5;b.setAttribute('y',V(y));b.setAttribute('height',V(B-y));op(b,s(t,17.9,18.5)*(1-s(t,21,21.4))+on5*.8);op(S.bl[i],s(t,17.9,18.5)*off)});
op(S.a3,s(t,18.4,18.9)*off);op(S.b3,s(t,19.3,19.8)*off);
// ある日の線が右へ動き、触れた物件が青くなる
op(S.c,s(t,21.4,21.9)*(1-s(t,28,28.4)));var D=S.day*s(t,22.4,25.2);
S.vl.setAttribute('x1',V(20+2*D));S.vl.setAttribute('x2',V(20+2*D));op(S.vl,s(t,22.1,22.4));op(S.vt,s(t,25,25.4));
S.bar.forEach(function(b){var l=b[0],h=Math.min(s(D,l[0]-.8,l[0]),1-s(D,l[0]+l[1],l[0]+l[1]+.8))*s(t,22.2,22.5);op(b[2],h);op(b[1],.35*(1-h))});
op(S.m1,s(t,25.2,25.7));op(S.m2,s(t,25.8,26.3));
op(S.e,s(t,29,29.7))}});
/* aria: 約30秒のアニメーション。問い合わせ3件ぶんの待ち時間をつないだ終点を100日ぶん積むと、右に裾の長い山になる。平均は3時間だが、3時間以内に終わる確率は約58%。3件目が3時間以内に来ることは、3時間に3件以上来ることと同じ。 */
Teaser.start({day:5,bounds:[0,5,14.5,21.5,29,33.5],gate:4.6,
captions:[
'<span class="A">問い合わせ</span>は平均1時間に1件。3件目までは<span class="B">平均3時間</span>。では<span class="D">3時間以内にそろう</span>確率は？',
'<span class="A">3つの待ち時間</span>をつないだ終点が、3件目の時刻。100日ぶん積むと、右に裾の長い山になる。',
'面積の半分は2.67時間で終わる。<span class="B">平均</span>は長い右の裾に引かれてもっと右。だから<span class="D">平均の左側</span>は58%。',
'「3件目が3時間以内に来る」と「3時間に3件以上来る」は<b>同じこと</b>。だからポアソンで計算できる。',
'待ち時間を3つ足すと<b>ガンマ分布</b>。右に裾が長く、<span class="D">平均より早い日</span>が半分を超える。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,X=S.X=function(h){return 26+36*h},B=S.B=232;
var pdf=function(u){return u*u*Math.exp(-u)/2},cdf=S.cdf=function(u){return 1-Math.exp(-u)*(1+u+u*u/2)};
S.Y=function(x){return B-540*pdf((x-26)/36)};
var pct=function(v){return Math.round(100*v)+'%'};
// 場面1：平均1時間ずつの3件と、3つの予想
var q=S.q=el('g',{},svg);
S.g1=[0,1,2].map(function(k){var g=el('g',{},q),x=40+k*84;
 el('line',{x1:x+3,x2:x+76,y1:70,y2:70,'class':'la','stroke-width':4,'stroke-linecap':'round'},g);
 el('circle',{cx:x+84,cy:70,r:7,'class':'fa'},g);tx(g,x+40,56,'平均1時間','s');tx(g,x+84,96,(k+1)+'件目','A');return g});
S.g2=el('g',{},q);tx(S.g2,292,34,'平均 3時間','B b');el('path',{d:'M292,40V58','class':'lb','stroke-width':3},S.g2);
S.gs=[['半分より低い？',.36],['ちょうど 50%？',.5],['半分より高い？',.64]].map(function(r,k){var g=el('g',{},q),y=142+k*46;
 tx(g,20,y+17,r[0],'b','start');el('rect',{x:136,y:y,width:204,height:24,rx:4,style:'fill:var(--line)'},g);
 el('rect',{x:136,y:y,width:204*r[1],height:24,rx:4,'class':'fd','fill-opacity':.75},g);return g});
S.gl=tx(q,136,288,'橙＝3時間以内に3件そろう確率','s','start');
// 時間の軸（場面2・3・5）
var g=S.g=el('g',{},svg);
S.area=[el('path',{'class':'fd','fill-opacity':.28},g),el('path',{style:'fill:var(--sub)','fill-opacity':.13},g)];
S.cv=el('path',{d:H.curve(S.Y,X(0),X(9),120),'class':'li',fill:'none','stroke-width':2.5},g);
el('line',{x1:X(0),x2:X(9),y1:B,y2:B,'class':'li','stroke-width':1.5},g);
[0,6,9].forEach(function(h){tx(g,X(h),B+18,h?h+'時間':'0','s',h==9?'end':'middle')});
S.mean=el('g',{},g);S.ml=el('line',{x1:X(3),x2:X(3),y2:B,'class':'lb','stroke-width':3},S.mean);
el('path',{d:'M'+X(3)+','+(B+2)+'l8,13h-16z','class':'fb'},S.mean);tx(S.mean,X(3),B+31,'平均 3時間','B b');
// 場面2：1日ぶんの3つの待ち時間 → 終点の点が積もる
var R=H.rng(982395),bin={},w=function(){return -Math.log(1-R())};S.days=[];S.in3=0;
for(i=0;i<100;i++){var a=w(),b=w(),c=w(),T=a+b+c,k=Math.floor(T*4);bin[k]=(bin[k]||0)+1;if(T<=3)S.in3++;
 S.days.push({w:[a,b,c],T:T,y:B-5.5-8.7*(bin[k]-1),x:X((k+.5)/4),t0:i<3?6.9+i*1.3:9.9+2.3*Math.sqrt((i-3)/97),e:el('circle',{r:4,'class':T<=3?'fd':''},g)});
 if(T>3)S.days[i].e.setAttribute('style','fill:var(--sub)')}
S.st=[0,1,2].map(function(d){var e=el('g',{},g),x=0;tx(e,X(0),32,(d+1)+'日目','b','start');
 var o=S.days[d].w.map(function(v,j){var l=el('line',{y1:56,y2:56,'class':'la','stroke-width':5},e),c=el('circle',{cy:56,cx:X(x+v),r:6,'class':'fa'},e),p=[l,c,x,v];x+=v;return p});return{g:e,o:o}});
S.n2=tx(g,180,288,'100日のうち '+S.in3+'日 が3時間以内','D h');
// 場面3・5の数字
S.md=el('g',{},g);var M=X(2.674),ym=S.Y(M);el('line',{x1:M,x2:M,y1:ym-14,y2:B,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},S.md);
tx(S.md,M-4,ym-22,'半分は 2.67時間','b');
S.tail=el('g',{},g);tx(S.tail,264,150,'長い右の裾','b');S.ta=H.arrow(S.tail,'i');S.ta.g.lastChild.setAttribute('style','fill:var(--sub)');S.ta.g.firstChild.setAttribute('stroke-width',2.5);
S.n3=tx(g,180,288,'','D h');
S.e=el('g',{},g);tx(S.e,X(1.95),202,pct(cdf(3)),'D h');tx(S.e,X(4.15),212,pct(1-cdf(3)),'b');
tx(S.e,250,96,'1件目＋2件目＋3件目','A b');tx(S.e,250,118,'の待ち時間の合計','s');
tx(S.e,180,288,'平均までに終わる確率 '+pct(cdf(3)),'D h');
// 場面4：件数の階段。角（3時間・3件）の左を通る ⇔ 上へ抜ける
var c4=S.c=el('g',{},svg),PX=S.PX=function(h){return 44+50*h},PY=S.PY=function(n){return 226-28*n};
el('path',{d:'M'+PX(0)+',44V'+PY(0)+'H'+PX(3),'class':'li',fill:'none','stroke-width':1.5},c4);
[0,1,2,3,4,5,6].forEach(function(n){tx(c4,PX(0)-8,PY(n)+5,n+(n==3?'件':''),n==3?'b':'s','end')});
[1,2].forEach(function(h){tx(c4,PX(h),PY(0)+25,h,'s')});tx(c4,PX(3),PY(0)+25,'3時間','B b');
el('line',{x1:PX(3),x2:PX(3),y1:44,y2:PY(0),'class':'lb','stroke-width':3},c4);
el('line',{x1:PX(0),x2:PX(3),y1:PY(3),y2:PY(3),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},c4);
S.pt=[[[.5,1.1,2.1,2.6],'d'],[[.9,2.4],'i']].map(function(p){return{a:p[0],l:el('path',{'class':'l'+p[1],fill:'none','stroke-width':3.5,'stroke-linejoin':'round'},c4),
 c:el('circle',{r:6,'class':p[1]=='d'?'fd':'',style:p[1]=='d'?'':'fill:var(--sub)'},c4)}});
S.p3=el('g',{},c4);el('circle',{cx:PX(2.1),cy:PY(3),r:6,'class':'fa'},S.p3);tx(S.p3,PX(2.1)-4,PY(3)-13,'3件目','A b','end');
var P=Math.exp(-3);S.po=[];for(i=0;i<=6;i++){S.po.push([el('rect',{x:PX(3)+4,y:PY(i)-9,height:18,rx:2,'class':i>2?'fd':'','fill-opacity':i>2?.75:.4,style:i>2?'':'fill:var(--sub)'},c4),P*330]);P*=3/(i+1)}
S.pl=el('g',{},c4);tx(S.pl,318,PY(4.6),'3件以上','D b');tx(S.pl,318,PY(4.6)+24,pct(cdf(3)),'D h');tx(S.pl,318,PY(.7),'2件以下','');tx(S.pl,318,PY(.7)+20,pct(1-cdf(3)),'b');
tx(S.pl,250,28,'3時間の件数（ポアソン）','s');
S.p5=tx(c4,180,284,'横に見れば待ち時間、縦に見れば件数','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,V=function(x){return x.toFixed(1)},X=S.X,B=S.B;
op(S.q,1-s(t,5,5.4));S.g1.forEach(function(g,i){op(g,s(t,.1+i*.45,.6+i*.45))});op(S.g2,s(t,1.5,2));
S.gs.forEach(function(g,i){op(g,s(t,2.2+i*.45,2.7+i*.45))});op(S.gl,s(t,3.4,3.9));
op(S.g,s(t,5.3,5.8)*(1-s(t,21.5,21.9)+s(t,28.9,29.5)));
// 1〜3日目はゆっくり、4日目からは続けて積む
S.st.forEach(function(d,i){var a=5.7+i*1.3;op(d.g,s(t,a,a+.15)*(1-s(t,a+1.55-.3,a+1.3)));
 d.o.forEach(function(p,j){var f=s(t,a+.15+j*.32,a+.47+j*.32);p[0].setAttribute('x1',V(X(p[2])));p[0].setAttribute('x2',V(X(p[2]+p[3]*f)));op(p[0],f>0?(j%2?.55:1):0);op(p[1],s(f,.85,1))})});
var o2=1-s(t,14.5,15);
S.days.forEach(function(d,i){var f=Math.max(0,Math.min(1,(t-d.t0)/.55)),y0=i<3?56:40,x0=X(d.T);d.e.setAttribute('cx',V(x0+(d.x-x0)*f));d.e.setAttribute('cy',V(y0+(d.y-y0)*f*f));op(d.e,s(t,d.t0-.02,d.t0+.1)*o2)});
op(S.n2,s(t,12.9,13.4)*o2);op(S.mean,s(t,5.6,6.1));
var top=s(t,14.6,15.2);S.ml.setAttribute('y1',V(120+(S.Y(X(3))-120)*top));op(S.ml,s(t,12.4,12.9));
// 面積の境目が 0 → 2.67（半分）→ 3 時間へ動く
op(S.cv,s(t,14.8,15.4));var u=2.674*s(t,15.5,17.6)+.326*s(t,18.5,19.4),u5=t>28?3:u,n=Math.max(1,Math.round(u5*12));
S.area[0].setAttribute('d',H.curve(S.Y,X(0),X(u5),n)+'V'+B+'H'+X(0)+'z');S.area[1].setAttribute('d',H.curve(S.Y,X(u5),X(9),90)+'V'+B+'H'+V(X(u5))+'z');
op(S.area[0],s(t,15.4,15.6));op(S.area[1],s(t,28.9,29.5));
var o3=1-s(t,21.4,21.6);op(S.md,s(t,17.5,17.9)*o3);S.n3.textContent=u.toFixed(2)+'時間までの面積 '+Math.round(100*S.cdf(u))+'%';op(S.n3,s(t,15.4,15.7)*o3);
op(S.tail,s(t,18.3,18.7)*o3);var k=s(t,18.4,19.4);S.ta.set(200,166,200+126*k,166);
op(S.e,s(t,29.3,30));
// 階段
op(S.c,s(t,21.9,22.4)*(1-s(t,28.5,28.9)));
S.pt.forEach(function(p,i){var h=3*Math.max(0,Math.min(1,(t-22.4-i*1.9)/1.7)),d='M'+S.PX(0)+','+S.PY(0),m=0;p.a.forEach(function(v){if(h>=v){m++;d+='H'+S.PX(v)+'V'+S.PY(m)}});d+='H'+V(S.PX(h));
 p.l.setAttribute('d',d);p.c.setAttribute('cx',V(S.PX(h)));p.c.setAttribute('cy',S.PY(m));op(p.l,h>0?1:0);op(p.c,h>0?1:0)});
op(S.p3,s(t,23.6,23.9));S.po.forEach(function(r){r[0].setAttribute('width',V(r[1]*s(t,26,26.8)))});op(S.pl,s(t,26.6,27.1));op(S.p5,s(t,27,27.4))}});
/* aria: 約33秒のアニメーション。平均1件と平均2件のポアソン分布を、重み e の tX 乗を掛けて足すことで1本ずつの曲線、つまり指紋に変える。2本の高さを掛けた曲線は平均3件のポアソンの指紋に重なり、合計の分布が平均3件のポアソンだと分かる。 */
Teaser.start({day:6,bounds:[0,5,13.5,21.5,28.5,33],gate:4.6,
captions:[
'<span class="A">店A</span>の問い合わせは1日平均1件、<span class="B">店B</span>は2件の<b>独立な</b>ポアソン。<span class="D">合計</span>はどんな分布？',
'x件の棒に重み e<sup style="line-height:0">tx</sup> を掛けて積む。t を動かすと、<span class="A">分布</span>が<b>1本の曲線＝指紋</b>になる。',
'独立な和の指紋は<b>掛け算</b>。<span class="A">A</span>×<span class="B">B</span> は平均3のポアソンの指紋に重なる。<b>同じ指紋なら同じ分布。</b>',
'毎日の<span class="D">合計</span>を集めても、やはりポアソン。店ごとでも全店でも、<b>同じモデルで監視</b>できる。',
'分布の足し算は面倒でも、<b>指紋なら掛けるだけ</b>。だから E[e<sup style="line-height:0">tX</sup>] を考える。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,g;
// Poi(l) の確率と、指紋 exp(l(e^t-1))
var P=S.P=function(l,k){var p=Math.exp(-l);for(var j=1;j<=k;j++)p*=l/j;return p};
var M=S.M=function(l,t){return Math.exp(l*(Math.exp(t)-1))};
function sup(p,x,y,a,b,c,z){var e=tx(p,x,y,a,c);el('tspan',{'baseline-shift':'super','font-size':'72%'},e,b);if(z)el('tspan',{},e,z);return e}
var X0=[10,129,248],C=['a','b','d'],K=['A','B','D'],N=['店A','店B','合計'];
// 場面1・5：分布の足し算
g=S.q=el('g',{},svg);S.p=[];
[1,2,3].forEach(function(l,i){var p=el('g',{},g),x=X0[i];
 tx(g,x+51,52,N[i]+(i<2?' 平均'+l+'件':''),K[i]+' b');
 for(k=0;k<9;k++){var h=P(l,k)*260;el('rect',{x:x+k*11.5,y:170-h,width:9,height:h,'class':'f'+C[i]},p)}
 S.p.push(p);
 el('line',{x1:x-2,x2:x+103,y1:170.5,y2:170.5,'class':'li','stroke-width':1},g);
 [0,4,8].forEach(function(k){tx(g,x+4.5+k*11.5,186,k,'s')})});
tx(g,120,128,'＋','b');tx(g,240,128,'＝','b');
S.qq=el('g',{},g);tx(S.qq,299,136,'？','D h');
S.ask=el('g',{},svg);tx(S.ask,180,206,'1日の件数','s');tx(S.ask,180,246,'合計が3件になるだけでも4通り','b');tx(S.ask,180,270,'0＋3、1＋2、2＋1、3＋0　…全部の件数で計算する？','s');
// 場面2：棒×重み → 積む → 曲線
g=S.f=el('g',{},svg);var z=S.z=236,U=S.U=106;S.w=[];S.st=[];
for(k=0;k<8;k++){
 if(k<7){el('rect',{x:12+k*19,y:z-P(1,k)*U,width:14,height:P(1,k)*U,'class':'li',fill:'none','stroke-width':1.2,'stroke-dasharray':'2 2'},g);
 S.w.push(el('rect',{x:12+k*19,width:14,'class':'fa','fill-opacity':.75},g));tx(g,19+k*19,z+17,k,'s')}
 S.st.push(el('rect',{x:160,width:22,'class':'fa','fill-opacity':k%2?.5:.85},g))}
tx(g,78,z+37,'x（件数）','s');tx(g,171,z+17,'積む','s');
el('line',{x1:8,x2:188,y1:z+.5,y2:z+.5,'class':'li','stroke-width':1},g);
S.tx=function(t){return 300+88*t};
el('line',{x1:206,x2:352,y1:z+.5,y2:z+.5,'class':'li','stroke-width':1},g);
el('line',{x1:300,x2:300,y1:z,y2:z-U,'class':'li','stroke-width':1,'stroke-dasharray':'2 4'},g);
[-1,0,.5].forEach(function(t){tx(g,S.tx(t),z+17,t<0?'−1':t,'s')});tx(g,256,z+17,'t','s');
S.h=el('line',{'class':'li','stroke-width':1.4,'stroke-dasharray':'4 4'},g);
S.c1=el('path',{'class':'la',fill:'none','stroke-width':4,'stroke-linecap':'round'},g);
S.d1=el('circle',{r:6,'class':'fa'},g);
S.t1=tx(g,78,62,'','h');sup(g,78,88,'棒を e','tx','',' 倍する');
S.m1=tx(g,250,62,'','A h');S.fin=tx(g,250,86,'店Aの指紋 M(t)','A b');
// 場面3：掛け算
g=S.x=el('g',{},svg);
var bx=S.bx=function(t){return 220+170*t},by=S.by=function(m){return 262-31*m};
var T=function(l){return H.curve(function(x){return by(M(l,(x-220)/170))},50,305,80)};
S.mk=el('path',{d:T(3),fill:'none',style:'stroke:var(--mk)','stroke-width':15,'stroke-linecap':'round'},g);
el('line',{x1:44,x2:320,y1:262.5,y2:262.5,'class':'li','stroke-width':1},g);
[-1,0,.5].forEach(function(t){tx(g,bx(t),279,t<0?'−1':t,'s')});tx(g,135,279,'t','s');
S.v=el('line',{y1:262,'class':'li','stroke-width':1.4,'stroke-dasharray':'4 4'},g);
[1,2].forEach(function(l,i){el('path',{d:T(l),fill:'none','class':'l'+C[i],'stroke-width':3.5},g);tx(g,314,by(M(l,.5))+5,N[i],K[i]+' b','start')});
S.c3=el('path',{'class':'ld',fill:'none','stroke-width':4,'stroke-linecap':'round'},g);
S.d3=C.map(function(c){return el('circle',{r:5.5,'class':'f'+c},g)});
S.n3=[tx(g,34,62,'','A h'),tx(g,106,62,'','B h'),tx(g,178,62,'','D h')];
S.o3=[tx(g,70,61,'×','b'),tx(g,142,61,'＝','b')];tx(g,34,40,'A','A b');tx(g,106,40,'B','B b');tx(g,178,40,'合計','D b');
S.l3=el('g',{},g);tx(S.l3,104,104,'平均3のポアソンの指紋','b');tx(S.l3,104,124,'と、すべての t で一致','b');
// 場面4：400日分の合計（種つき乱数）
g=S.r=el('g',{},svg);var R=H.rng(199),poi=function(l){var u=R(),k=0,c=P(l,0);while(u>c&&k<20){k++;c+=P(l,k)}return k};
S.day=[];for(i=0;i<400;i++)S.day.push([poi(1),poi(2)]);
S.rb=[];S.rz=236;S.ru=620;
for(k=0;k<11;k++){S.rb.push(el('rect',{x:20+k*30,width:22,'class':'fd','fill-opacity':.55},g));tx(g,31+k*30,254,k<10?k:'10+','s')}
el('line',{x1:12,x2:350,y1:236.5,y2:236.5,'class':'li','stroke-width':1},g);tx(g,180,276,'1日の合計件数','s');
S.po=el('g',{},g);for(k=0;k<11;k++){el('line',{x1:17+k*30,x2:45+k*30,y1:236-P(3,k)*620,y2:236-P(3,k)*620,'class':'li','stroke-width':3,'stroke-linecap':'round'},S.po)}
tx(S.po,180,64,'横線：平均3のポアソン','s');
S.one=el('g',{},g);S.on=[tx(S.one,62,36,'','s'),tx(S.one,134,36,'','A b'),tx(S.one,180,36,'＋','b'),tx(S.one,220,36,'','B b'),tx(S.one,258,36,'＝','b'),tx(S.one,296,36,'','D b')];
S.cnt=tx(g,180,38,'','D h');
S.al=el('g',{},g);el('line',{x1:256,x2:256,y1:150,y2:236,'class':'li','stroke-width':1.6,'stroke-dasharray':'5 4'},S.al);
tx(S.al,306,166,'8件以上は約1%','s');tx(S.al,306,186,'→ 警報の目安','b');
// 場面5：上段の指紋
g=S.e=el('g',{},svg);
[1,2,3].forEach(function(l,i){var x=X0[i];el('path',{d:H.curve(function(u){return 124-12.5*M(l,-1+1.5*(u-x-5)/92)},x+5,x+97,40),fill:'none','class':'l'+C[i],'stroke-width':4,'stroke-linecap':'round'},g);
 el('line',{x1:x-2,x2:x+103,y1:124.5,y2:124.5,'class':'li','stroke-width':1},g)});
tx(g,120,102,'×','b');tx(g,240,102,'＝','b');tx(g,12,50,'指紋は掛け算','b','start');
S.last=tx(g,299,156,'合計 平均3件','D b');S.name=S.q.querySelectorAll('text.D')[0];
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,k;
function set(e,o){for(var a in o)e.setAttribute(a,o[a])}
var e5=s(t,28.9,29.4);
op(S.q,s(t,0,.5)*(1-s(t,5,5.4))+e5);S.q.setAttribute('transform','translate(0,'+(t>20?104:0)+')');
op(S.p[0],t>20?1:s(t,.2,.8));op(S.p[1],t>20?1:s(t,1,1.6));op(S.p[2],s(t,30.3,31));op(S.name,t>20?0:1);op(S.qq,t>20?0:s(t,1.9,2.4));
op(S.ask,io(t,2.8,3.4,5,5.4));
// 場面2
op(S.f,io(t,5.4,5.9,13.5,13.9));
if(t>5&&t<14){var a=s(t,6.8,8.8),b=s(t,9.3,12),q=-a+1.5*b,lo=-a,hi=Math.max(0,q),z=S.z,U=S.U,y=z;
for(k=0;k<8;k++){var h=S.P(1,k)*Math.exp(q*k)*U;if(k<7)set(S.w[k],{y:z-h,height:h});y-=h;set(S.st[k],{y:y,height:h})}
var yy=z-U*S.M(1,q),xx=S.tx(q);set(S.h,{x1:184,x2:Math.max(184,xx-7),y1:yy,y2:yy});set(S.d1,{cx:xx,cy:yy});
S.c1.setAttribute('d',H.curve(function(x){return z-U*S.M(1,(x-300)/88)},S.tx(lo),S.tx(hi),60));
S.t1.textContent='t = '+(q<-.004?'−':'')+Math.abs(q).toFixed(2);S.m1.textContent='高さ '+S.M(1,q).toFixed(2);op(S.fin,s(t,12,12.5));}
// 場面3
op(S.x,io(t,13.9,14.4,21.5,21.9));
if(t>13.8&&t<22){var r=-1+1.5*s(t,15,18.6),A=S.M(1,r),B=S.M(2,r),m=[A,B,A*B],X=S.bx(r);
m.forEach(function(v,i){set(S.d3[i],{cx:X,cy:S.by(v)});S.n3[i].textContent=v.toFixed(2)});
set(S.v,{x1:X,x2:X,y2:S.by(A*B)});
S.c3.setAttribute('d',H.curve(function(x){var u=(x-220)/170;return S.by(S.M(1,u)*S.M(2,u))},50,X,70));
op(S.mk,s(t,19,19.7));op(S.l3,s(t,19.2,19.8));}
// 場面4：はじめの数日はゆっくり、あとは一気に
op(S.r,io(t,21.9,22.4,28.5,28.9));
if(t>21.8&&t<29){var n=t<24.2?Math.floor(Math.max(0,(t-22.4)/.6))+1:Math.round(3+397*Math.pow(Math.min(1,(t-24.2)/1.9),2)),c=[0,0,0,0,0,0,0,0,0,0,0];
n=Math.max(1,Math.min(400,n));for(i=0;i<n;i++)c[Math.min(10,S.day[i][0]+S.day[i][1])]++;
var sc=S.ru*Math.min(1,.15+.85*s(n,1,60));
for(k=0;k<11;k++){var v=c[k]/n*sc;set(S.rb[k],{y:S.rz-v,height:v})}
var d=S.day[Math.min(n,3)-1];S.on[0].textContent=Math.min(n,3)+'日目';S.on[1].textContent='A '+d[0]+'件';S.on[3].textContent='B '+d[1]+'件';S.on[5].textContent=(d[0]+d[1])+'件';
op(S.one,1-s(t,24.1,24.3));op(S.cnt,s(t,24.3,24.5));S.cnt.textContent=n+'日分';
op(S.po,s(t,25.4,26));op(S.al,s(t,26.5,27.1));}
op(S.e,e5)}});
/* aria: 約33秒のアニメーション。全員の平均が2回にそろっている状態から、人ごとの平均を左右に散らすと、来訪回数の分布は0回が13.5%から33%へ増え、右の裾も伸びる。0回は来ない人たち、裾はよく来る人たちから生まれる。分散6は偶然の2と個人差の4に分かれる。 */
Teaser.start({day:7,bounds:[0,5,14.5,22,29,33.5],gate:4.6,
captions:[
'月間来訪回数の平均は2回。<span class="A">ポアソンの予測</span>より、<span class="D">実際</span>は0回も10回以上も多い。なぜ？',
'<span class="D">点は1人ずつの平均</span>。全体の平均は2のまま<b>人ごとに散らす</b>と、0回と右の裾が同時に増える。',
'人を3分の1ずつ3層に分けると、<b>0回は主にあまり来ない人</b>、<b>右の裾はよく来る人</b>から出ている。',
'<span class="A">ポアソンの想定</span>は個人差のぶん誤差を小さく見積もり、効いていない施策も有意に見えやすい。',
'ばらつき＝<span class="A">偶然</span>＋<span class="D">個人差</span>。<b>分散が平均より大きければ、個人差を疑う。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,j,g;
// 平均2、個人差 v=1/r の負の二項分布（v=0 はポアソン）。k=0..9 と 10以上
var nb=S.nb=function(v){var p=v<1e-6?Math.exp(-2):Math.exp(-Math.log(1+2*v)/v),a=[],c=0;for(var k=0;k<10;k++){a.push(p);c+=p;p*=2*(1+k*v)/((1+2*v)*(k+1))}a.push(1-c);return a};
var x=S.x=function(k){return 36+30*k};S.z=258;
function axis(p,z,lab){el('line',{x1:18,x2:352,y1:z+.5,y2:z+.5,'class':'li','stroke-width':1},p);if(lab)for(var k=0;k<11;k++)tx(p,x(k),z+17,k<10?k:'10+','s')}
// 場面1：予測と実際
g=S.q=el('g',{},svg);var pa=nb(0),pd=nb(1);S.qa=el('g',{},g);S.qd=el('g',{},g);
for(k=0;k<11;k++){el('rect',{x:x(k)-12,y:240-pa[k]*480,width:11,height:pa[k]*480,'class':'fa'},S.qa);el('rect',{x:x(k)+1,y:240-pd[k]*480,width:11,height:pd[k]*480,'class':'fd'},S.qd)}
axis(g,240,1);tx(g,180,280,'月間の来訪回数（どちらも平均2回）','s');
tx(S.qa,350,44,'予測：ポアソン','A b','end');tx(S.qd,350,66,'実際のユーザー','D b','end');
S.qm=el('g',{},g);tx(S.qm,58,84,'予測14% → 実際33%','b','start');tx(S.qm,58,66,'0回の人','s','start');
tx(S.qm,350,184,'10回以上の人','s','end');tx(S.qm,350,204,'予測0.005% → 実際1.7%','b','end');
// 場面2：人の散らばり（ガンマ分布の分位点）と回数の分布
g=S.m=el('g',{},svg);var n=22,G=21,R=H.rng(5),ord=[];
S.lam=[];for(j=0;j<G;j++){var v=j/(G-1),row=[];if(!j){for(i=0;i<n;i++)row.push(2)}else{
 var r=1/v,h=.01,w=[],tot=0;for(i=0;i<2400;i++){var u=(i+.5)*h/2;var f=Math.exp((r-1)*Math.log(u)-r*(u-1));w.push(f);tot+=f}
 var c=0,q=0;for(i=0;i<2400&&q<n;i++){c+=w[i]/tot;while(q<n&&c>=(q+.5)/n){row.push((i+.5)*h);q++}}}
 S.lam.push(row)}
for(i=0;i<n;i++)ord.push(i);for(i=n-1;i>0;i--){j=Math.floor(R()*(i+1));k=ord[i];ord[i]=ord[j];ord[j]=k}
S.pt=[];el('line',{x1:x(2),x2:x(2),y1:30,y2:138,'class':'li','stroke-width':1.2,'stroke-dasharray':'3 4'},g);tx(g,x(2),24,'平均2','s');
for(i=0;i<n;i++){S.pt.push(el('circle',{r:3.6,cy:36+4.7*ord[i],'class':'fd'},g))}
S.t=[tx(g,350,56,'全員が同じ平均','b','end'),tx(g,350,56,'人ごとに違う平均','b','end')];
S.va=tx(g,350,86,'','D h','end');tx(g,350,108,'平均 2.0','s','end');
el('line',{x1:18,x2:352,y1:142.5,y2:142.5,'class':'li','stroke-width':1},g);
S.b=[];for(k=0;k<11;k++)S.b.push(el('rect',{x:x(k)-11,width:22,'class':'fd','fill-opacity':.6},g));
for(k=0;k<11;k++)el('path',{d:'M'+(x(k)-13)+','+(258-pa[k]*270)+'h26','class':'la','stroke-width':3,'stroke-linecap':'round'},g);
axis(g,258,1);tx(g,180,293,'来訪回数','s');S.b0=tx(g,18,161,'','D b','start');S.lg=tx(g,350,190,'青い線：ポアソン','A','end');
// 場面3：3つの層（λ が小さい・中くらい・大きい、各3分の1）の寄与を積分で
S.g3=[];S.y3=[];var cut=[0,2*Math.log(1.5),2*Math.log(3),60];g=S.w=el('g',{},svg);S.f=[];
var nm=['あまり来ない人','ふつうの人','よく来る人'],oc=[1,.55,.2];
for(j=0;j<3;j++){var con=[],st=(cut[j+1]-cut[j])/3000,sum=0;for(k=0;k<11;k++)con.push(0);
 for(i=0;i<3000;i++){var l=cut[j]+(i+.5)*st,p=.5*Math.exp(-l/2)*Math.exp(-l)*st,tt=.5*Math.exp(-l/2)*st,ac=0;for(k=0;k<10;k++){con[k]+=p;ac+=p;p*=l/(k+1)}con[10]+=tt-ac}
 S.g3.push(con);S.f.push(con.map(function(v,k){return el('rect',{x:x(k)-11,width:22,'class':'fd ld','fill-opacity':oc[j]},g)}))}
S.l3=nm.map(function(s,j){return tx(g,350,[62,134,206][j],s,'b','end')});
S.ax=[84,156].map(function(z){var e=el('g',{},g);axis(e,z);return e});axis(g,228,1);tx(g,180,268,'来訪回数','s');
S.e3=el('g',{},g);
nm.forEach(function(s,j){el('rect',{x:226,y:60+j*24,width:14,height:14,'class':'fd ld','fill-opacity':oc[j]},S.e3);tx(S.e3,248,72+j*24,s,'','start')});
tx(S.e3,x(0)-11,42,'0回の7割は「あまり来ない人」','b','start');tx(S.e3,350,192,'右の裾は「よく来る人」','b','end');
// 場面4：施策の差の95%信頼区間。各群1000人、差0.15回、分散2と6
g=S.c=el('g',{},svg);var z0=S.z0=130,sc=S.sc=500;S.se=function(v){return 1.96*Math.sqrt(2*v/1000)};
el('line',{x1:z0,x2:z0,y1:62,y2:214,'class':'li','stroke-width':1.6,'stroke-dasharray':'5 4'},g);tx(g,z0,232,'差 0','s');
tx(g,180,28,'施策あり − なし：差 0.15回（各1000人）','b');tx(g,180,48,'横棒は95%信頼区間（計算例）','s');
function ci(p,y,c){var o={l:el('line',{y1:y,y2:y,'class':'l'+c,'stroke-width':5,'stroke-linecap':'round'},p)};el('circle',{cx:z0+.15*sc,cy:y,r:7,'class':'f'+c},p);return o}
S.c1=el('g',{},g);S.i1=ci(S.c1,96,'a');tx(S.c1,z0+.15*sc,76,'分散2（ポアソン）','A b');tx(S.c1,z0+14,122,'0 をまたがない：有意？','','start');
S.c2=el('g',{},g);S.i2=ci(S.c2,176,'d');S.c2t=tx(S.c2,z0+.15*sc,156,'分散6（実際）','D b');
S.c2e=tx(g,z0+14,202,'0 をまたぐ：有意ではない','b','start');
S.c2f=tx(g,180,270,'分散が3倍 → 区間の幅は √3 ≈ 1.73倍','b');
// 場面5：分散の内訳
g=S.e=el('g',{},svg);S.ep=[];
[[92,'全員同じ',0],[268,'人ごとに違う',1]].forEach(function(r){var X=function(l){return r[0]-78+(l+.4)*18.5};
 tx(g,r[0],28,r[1],'b');for(i=0;i<n;i++){var l=S.lam[r[2]*(G-1)][i];el('circle',{cx:X(l),cy:44+4.4*ord[i],r:3.4,'class':r[2]?'fd':'fa'},g)}
 el('line',{x1:r[0]-78,x2:r[0]+78,y1:144.5,y2:144.5,'class':'li','stroke-width':1},g);tx(g,X(2),160,'平均2','s')});
tx(g,14,196,'分散2','A b','start');tx(g,190,196,'分散6 ＝ 2 ＋ 4','D b','start');
el('rect',{x:14,y:206,width:52,height:30,rx:3,'class':'fa'},g);el('rect',{x:190,y:206,width:52,height:30,rx:3,'class':'fa'},g);
S.er=el('rect',{x:244,y:206,height:30,rx:3,'class':'fd'},g);
tx(g,40,254,'偶然','A b');tx(g,216,254,'偶然','A b');S.et=tx(g,296,254,'個人差','D b');
S.ef=tx(g,180,286,'分散 ÷ 平均 ＝ 3　（ポアソンなら 1）','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,i,k,j;
function set(e,o){for(var a in o)e.setAttribute(a,o[a])}
op(S.q,1-s(t,5,5.4));op(S.qa,s(t,.1,.7));op(S.qd,s(t,1.2,1.9));op(S.qm,s(t,2.6,3.2));
// 場面2：v=0（全員同じ）→ v=1（r=1）
op(S.m,io(t,5.4,5.9,14.5,14.9));
var v=s(t,7.4,12.4),p=S.nb(v),a=Math.min(19,Math.floor(v*20)),f=v*20-a;
S.pt.forEach(function(e,i){e.setAttribute('cx',S.x(S.lam[a][i]*(1-f)+S.lam[a+1][i]*f))});
S.b.forEach(function(e,k){set(e,{y:258-p[k]*270,height:p[k]*270})});
S.b0.textContent='0回 '+(p[0]*100).toFixed(v>.999?0:1)+'%';
S.va.textContent='分散 '+(2+4*v).toFixed(1);op(S.t[0],1-s(t,7.4,7.9));op(S.t[1],s(t,8,8.5));
// 場面3：3つの層が1つに積み重なる
op(S.w,io(t,14.9,15.4,22,22.4));var m=s(t,18,19.6),y0=[84,156,228];
for(k=0;k<11;k++){var y=228;for(j=0;j<3;j++){var u=280+200*m,h=S.g3[j][k]*u;y-=h;var yy=(y0[j]-h)*(1-m)+y*m;set(S.f[j][k],{y:yy,height:h})}}
S.l3.forEach(function(e){op(e,1-s(t,17.8,18.2))});S.ax.forEach(function(e){op(e,1-s(t,17.8,18.4))});op(S.e3,s(t,19.7,20.4));
// 場面4
op(S.c,io(t,22.4,22.9,29,29.4));op(S.c1,s(t,22.7,23.2));op(S.c2,s(t,24.2,24.6));
var w=S.se(2),V=2+4*s(t,24.8,26.4),W=S.se(V),Z=S.z0,c=S.sc;
set(S.i1.l,{x1:Z+(.15-w)*c,x2:Z+(.15+w)*c});set(S.i2.l,{x1:Z+(.15-W)*c,x2:Z+(.15+W)*c});
S.c2t.textContent='分散'+(V>5.99?'6（実際）':V.toFixed(1));op(S.c2e,s(t,26.4,26.9));op(S.c2f,s(t,26.8,27.3));
// 場面5
op(S.e,s(t,29.4,29.9));S.er.setAttribute('width',(104*s(t,30.2,31.4)).toFixed(1));op(S.et,s(t,31,31.5));op(S.ef,s(t,31.4,32))}});
/* aria: 約30秒のアニメーション。標準正規の値を3つ2乗して横につなぎ、端に点を落とすことを100回くり返すと、平均3、右に裾を引く自由度3のカイ二乗分布の山ができる。1つの2乗は、正規分布を0で折り返して2乗した形で平均が1。3つ足すので平均は3になる。 */
Teaser.start({day:8,bounds:[0,5,14.5,22.5,29,33.5],gate:4.6,
captions:[
'本当は差がないとき、<span class="A">z値</span>の平均は0。独立な3指標の<span class="D">z値を2乗して足す</span>と、平均はいくつ？',
'<span class="A">3つの2乗</span>を横につなぎ、<span class="D">端に点を落とす</span>。くり返すと、<b>平均3の山</b>になる。',
'負の側を折り返し、2乗すると平均は0から<b>1</b>へ。1つにつき1だから、<span class="D">3つ足せば3</span>。',
'<span class="A">1つずつ</span>は1.96に届かなくても、<span class="D">2乗和</span>は5%点を超えることがある。',
'<b>2乗した個数を数える。</b>独立な z が k個なら、自由度 k の χ² 分布で、<span class="D">平均も k</span>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,phi=S.phi=function(z){return Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)},
c3=S.c3=function(v){return v>0?Math.sqrt(v)*phi(Math.sqrt(v)):0};
S.pre=function(p,x,y,s,c,a){var e=tx(p,x,y,'',c,a);s.split('|').forEach(function(q,j){el('tspan',j%2?{'baseline-shift':'sub','font-size':'70%'}:{},e,q)});return e};
function line(p,x1,y1,x2,y2,c,w,d){return el('line',{x1:x1,y1:y1,x2:x2,y2:y2,'class':c,'stroke-width':w||1.5,'stroke-dasharray':d||'none'},p)}
// 場面1：3つの z 値
var q=S.q=el('g',{},svg);S.bell=[[62,-1.1],[180,.4],[298,1.5]].map(function(r,j){var g=el('g',{},q),x=r[0],f=function(u){return 116-170*phi((u-x)/17)};
 el('path',{d:H.curve(f,x-50,x+50,50)+'V116H'+(x-50)+'z','class':'fa','fill-opacity':.18},g);
 el('path',{d:H.curve(f,x-50,x+50,50),'class':'la',fill:'none','stroke-width':2},g);line(g,x-50,116,x+50,116,'li');
 el('circle',{cx:x+17*r[1],cy:116,r:6,'class':'fa'},g);tx(g,x,137,'0','s');tx(g,x,30,'指標'+(j+1),'A b');return g});
S.sum=el('g',{},q);S.pre(S.sum,180,192,'Z|1|² ＋ Z|2|² ＋ Z|3|²','D h');tx(S.sum,180,222,'この平均は？','b');
S.gs=['0？','3？','9？'].map(function(s,j){return tx(q,100+80*j,264,s,'h')});
// 場面2：つないで落とす
var X=S.X=function(v){return 24+24*v},g=S.g=el('g',{},svg),B=250,D=10,r=H.rng(19414),z=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())},cnt=[];
S.ax=el('g',{},g);line(S.ax,X(0),B,X(13.4),B,'li');[0,3,6,9,12].forEach(function(v){tx(S.ax,X(v),B+18,v,'s')});
S.dr=[];S.avg=[0];for(i=0;i<100;i++){var a=[z(),z(),z()].map(function(u){return u*u}),v=a[0]+a[1]+a[2],b=Math.floor(v*2);cnt[b]=(cnt[b]||0)+1;
 S.dr.push({a:a,v:v,x:X(b/2+.25),y:B-D*(cnt[b]-.5),e:el('circle',{r:4.7,'class':'fd'},g)});S.avg.push(S.avg[i]+v)}
S.ch=el('g',{},g);S.sg=[0,1,2].map(function(k){return line(S.ch,0,56,0,56,'la',11)});
S.sl=[0,1,2].map(function(k){return S.pre(S.ch,0,40,'Z|'+(k+1)+'|²','A b')});S.tip=el('circle',{r:6,cy:56,'class':'fd'},S.ch);
S.cv=el('path',{d:H.curve(function(x){return B-D*50*c3((x-24)/24)},X(0),X(13.4),110),'class':'ld',fill:'none','stroke-width':3},g);
S.m=el('g',{},g);line(S.m,X(3),84,X(3),B,'li',2,'5 4');
S.n=tx(g,346,112,'','D h','end');S.nk=tx(g,346,136,'','s','end');
// 場面3：折り返しと2乗
var f=S.f=el('g',{},svg);S.L=el('path',{'class':'fa','fill-opacity':.25},f);S.R=el('path',{'class':'fa','fill-opacity':.25},f);
S.Ll=el('path',{'class':'la',fill:'none','stroke-width':2.5},f);S.Rl=el('path',{'class':'la',fill:'none','stroke-width':2.5},f);
line(f,20,190,340,190,'li');S.tk=[-2,0,2,4,6].map(function(v){return tx(f,120+36*v,228,v<0?'−2':v,'s')});S.tr=el('path',{'class':'fd'},f);
S.fn=tx(f,346,60,'','D h','end');S.fw=['z の分布','負の側を折り返す','2乗する：Z² の分布'].map(function(s){return tx(f,346,34,s,'b','end')});
S.bk=[0,1,2].map(function(k){var b=el('g',{},f);el('rect',{x:78+70*k,y:246,width:66,height:26,rx:4,'class':'fa','fill-opacity':.25},b);tx(b,111+70*k,264,'1','A b');return b});
S.eq=tx(f,296,266,'＝ 3','D h','start');
// 場面4：A/Bテストの3指標
var c=S.c=el('g',{},svg),W=function(u){return 74+96*u};
line(c,W(1.96),28,W(1.96),108,'li',2,'5 4');tx(c,W(1.96),20,'1.96','s');
S.z=[1.9,1.6,1.7].map(function(u,k){var g=el('g',{},c),y=44+26*k;tx(g,20,y+5,'指標'+(k+1),'A b','start');line(g,W(0),y,W(u),y,'la',9);tx(g,W(1.96)+14,y+5,'z='+u.toFixed(1),'A','start');return {u:u*u,g:g,y:y,w:W(u)-W(0)}});
S.lo=el('g',{},c);var Y=function(v){return 246-330*c3(v)},Yx=function(x){return Y((x-24)/24)},x5=X(7.81);
el('path',{d:H.curve(Yx,x5,X(13.4),50)+'V246H'+x5+'z',fill:'var(--mk)'},S.lo);el('path',{d:H.curve(Yx,X(0),X(13.4),110),'class':'ld',fill:'none','stroke-width':2.5},S.lo);
line(S.lo,X(0),246,X(13.4),246,'li');line(S.lo,x5,190,x5,268,'li',2);tx(S.lo,x5,286,'5%点 7.81','s');tx(S.lo,x5+7,196,'右側は5%','s','start');
S.cs=S.z.map(function(o){return line(c,0,0,0,0,'la',9)});S.ct=el('circle',{r:6,cy:258,'class':'fd'},c);S.cn=tx(c,X(9.06)+12,263,'2乗和 9.06','D b','start');
// 場面5：まとめ
var e=S.e=el('g',{},svg),K=function(v){return 30+26*v},E=function(x){return 208-640*c3((x-30)/26)};
el('path',{d:H.curve(E,K(0),K(12),110)+'V208H'+K(0)+'z','class':'fd','fill-opacity':.15},e);el('path',{d:H.curve(E,K(7.81),K(12),50)+'V208H'+K(7.81)+'z',fill:'var(--mk)'},e);
el('path',{d:H.curve(E,K(0),K(12),110),'class':'ld',fill:'none','stroke-width':3},e);line(e,K(0),208,K(12),208,'li');line(e,K(3),62,K(3),208,'ld',2.5,'5 4');
tx(e,K(3)+8,66,'平均 3','D h','start');tx(e,K(7.81)+4,170,'7.81 より右が5%','s');
S.eb=[0,1,2].map(function(k){var b=el('g',{},e);el('rect',{x:K(k)+1,y:216,width:24,height:22,rx:3,'class':'fa','fill-opacity':.28},b);tx(b,K(k+.5),232,'1','A b');return b});
tx(e,K(3)+12,232,'Z² 1個につき、平均1','A b','start');tx(e,180,276,'3個足したので、自由度3の χ² 分布','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,at=function(e,o){for(var k in o)e.setAttribute(k,typeof o[k]=='number'?o[k].toFixed(2):o[k])},X=S.X;
op(S.q,1-s(t,5,5.4));S.bell.forEach(function(e,i){op(e,s(t,.1+.4*i,.6+.4*i))});op(S.sum,s(t,1.6,2.2));S.gs.forEach(function(e,i){op(e,s(t,2.6+.4*i,3+.4*i))});
// 場面2：最初の3回はゆっくり、残りは続けて落とす
op(S.g,H.io(t,5.3,5.8,14.5,14.9));
if(t>5&&t<15){var T=function(i){return i<1?7.5:i<3?7.5+1.1*i:9.9+(i-3)*.024},j=t<7.9?0:t<9?1:2,d=S.dr[j],st=[5.9,7.95,9.05][j],du=[1.35,.5,.5][j],x=0;
[0,1,2].forEach(function(k){var w=d.a[k]*s(t,st+du*k/3,st+du*(k+1)/3);at(S.sg[k],{x1:X(x)+(k?1:0),x2:Math.max(X(x)+(k?1:0),X(x+w)-1),'stroke-opacity':[1,.7,.42][k]});at(S.sl[k],{x:X(x+w/2)});op(S.sl[k],j?0:s(t,st+du*(k+.5)/3,st+du*(k+1)/3));x+=w});
at(S.tip,{cx:X(x)});op(S.tip,s(t,5.8,6));op(S.ch,1-s(t,9.9,10.3));
var n=0;S.dr.forEach(function(o,i){var u=Math.max(0,Math.min(1,(t-T(i))/.45)),k=u*u;at(o.e,{cx:X(o.v)+(o.x-X(o.v))*u,cy:56+(o.y-56)*k});op(o.e,t<T(i)?0:i<3?1:Math.min(1,u*3));if(u>=1)n++});
S.n.textContent=n?'平均 '+(S.avg[n]/n).toFixed(1):'';S.nk.textContent=n+'回';op(S.nk,n?1:0);op(S.cv,s(t,12.6,13.2));op(S.m,s(t,12.6,13.2));}
// 場面3：k は左半分の横倍率（−1→1 で折り返し）、p は |z| の指数（1→2）
op(S.f,H.io(t,14.9,15.4,22.5,22.9));
if(t>14.8&&t<23){var k=-1+2*s(t,16,17.4),mg=s(t,17.4,17.7),p=1+s(t,18.1,19.4),A=190,sc=190,cl=function(y){return Math.max(46,y)},m=0,w=0,i,y;
var pd=function(v){v=Math.max(v,1e-4);return S.phi(Math.pow(v,1/p))*Math.pow(v,1/p-1)/p};
var cu=H.curve(function(x){return cl(A-sc*(1+mg)*pd((x-120)/36))},120,340,220),x0=120;while(A-sc*(1+mg)*pd((x0-120)/36)<46)x0+=.5;at(S.Rl,{d:H.curve(function(x){return A-sc*(1+mg)*pd((x-120)/36)},x0,340,220)});at(S.R,{d:cu+'V190H120z'});
var lc=H.curve(function(u){return A-sc*S.phi((u-120)/36)},120,228,50).replace(/([\d.]+),/g,function(_,u){return(120+(u-120)*k).toFixed(1)+','});
at(S.Ll,{d:lc});at(S.L,{d:lc+'V190H120z'});op(S.Ll,1-mg);op(S.L,1-mg);
for(i=0;i<240;i++){y=(i+.5)/40;w+=S.phi(y);m+=S.phi(y)*Math.pow(y,p)}m=m/w*(1+k)/2;x=120+36*m;
at(S.tr,{d:'M'+x.toFixed(1)+',192l9,17h-18z'});S.fn.textContent='平均 '+m.toFixed(2);
op(S.fw[0],1-s(t,15.9,16.2));op(S.fw[1],H.io(t,16.2,16.5,17.9,18.1));op(S.fw[2],s(t,18.1,18.4));
S.bk.forEach(function(b,i){op(b,s(t,19.7+.4*i,20.1+.4*i))});op(S.eq,s(t,20.9,21.3));}
// 場面4：棒が2乗になって下でつながる
op(S.c,H.io(t,22.9,23.4,29,29.4));op(S.lo,s(t,24.7,25.2));x=0;
S.z.forEach(function(o,i){op(o.g,s(t,23.2+.35*i,23.6+.35*i));var u=s(t,25.3+.45*i,25.9+.45*i),a=74+(X(x)-74)*u,b=o.w+(24*o.u-o.w)*u,h=o.y+(258-o.y)*u;at(S.cs[i],{x1:a+(i?1:0),x2:a+b-1,y1:h,y2:h,'stroke-opacity':[1,.7,.42][i]});op(S.cs[i],u>0?1:0);x+=o.u});
at(S.ct,{cx:X(x)});op(S.ct,s(t,26.8,27));op(S.cn,s(t,26.9,27.4));
op(S.e,s(t,29.4,29.9));S.eb.forEach(function(b,i){op(b,s(t,30+.4*i,30.4+.4*i))})}});
/* aria: 約30秒のアニメーション。施策のあと、売上順に20組に分けた棒のうち14組は少し減り、上位の6組が大きく伸びる。中央値は0.90倍に下がるのに、平均は1.13倍に上がる。ログで左右対称な山を売上に戻すと右の裾だけが伸び、平均はその裾に引っぱられる。 */
Teaser.start({day:9,bounds:[0,5,14.5,23,29,33.5],gate:4.6,
captions:[
'ある施策で、売上の<span class="D">平均</span>は上がったのに、<span class="A">中央値</span>は下がった。そんなことがありうる？',
'ユーザーを売上順に20組に分ける。<span class="A">大勢が少し減り</span>、<span class="D">大口が大きく伸びる</span>と、平均だけ上がる。',
'ログで左右対称な山も、売上に戻すと右だけ伸びる。<span class="D">平均</span>だけが、<b>裾に引っぱられる</b>。',
'同じ施策でも、<span class="A">ログ売上</span>で比べれば負け、<span class="D">売上の平均</span>で比べれば勝ち。',
'<span class="A">中央値</span>は人数を半分に分ける点、<span class="D">平均</span>は重さがつりあう点。<b>別の問いの答え。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
function line(p,x1,y1,x2,y2,c,w,d){return el('line',{x1:x1,y1:y1,x2:x2,y2:y2,'class':c,'stroke-width':w||1.5,'stroke-dasharray':d||'none'},p)}
function sup(p,x,y,a,b,c,n){var e=tx(p,x,y,'',c,n);el('tspan',{},e,a);el('tspan',{'baseline-shift':'super','font-size':'72%'},e,b);return e}
var phi=S.phi=function(z){return Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)};
// 正規の分布関数（刻み 0.01 の台形和）
var C=[0],Phi=function(z){return z<=-8?0:z>=8?1:C[Math.round((z+8)*100)]};for(i=1;i<=1600;i++)C[i]=C[i-1]+(phi(-8+i/100)+phi(-8.01+i/100))/200;
var Q=[-20];for(i=1;i<20;i++){var a=0;while(C[a]<i/20-1e-9)a++;Q.push(-8+(a-(C[a]-i/20)/(C[a]-C[a-1]))/100)}Q.push(20);
var Pi=function(z){if(z<=-8)return 0;if(z>=8)return 1;var u=(z+8)*100,k=Math.floor(u);return C[k]+(C[k+1]-C[k])*(u-k)};
// 20等分した各組の平均売上。20本の平均がちょうど e^(μ+σ²/2) になる
S.bin=function(m,s){return Q.slice(0,20).map(function(a,i){return 20*Math.exp(m+s*s/2)*(Pi(Q[i+1]-s)-Pi(a-s))})};
S.b0=S.bin(0,1);
// 場面1
var q=S.q=el('g',{},svg);line(q,84,48,84,232,'li',1.5,'4 4');line(q,264,48,264,232,'li',1.5,'4 4');tx(q,84,254,'施策の前','s');tx(q,264,254,'施策の後','s');
S.up=H.arrow(q,'d');S.dn=H.arrow(q,'a');S.ul=tx(q,276,86,'平均','D h','start');S.dl=tx(q,276,198,'中央値','A h','start');
el('circle',{cx:84,cy:140,r:7,style:'fill:var(--ink)'},q);S.gq=tx(q,180,286,'集計ミス？　それとも、ありうる？','b');
// 場面2：20組の棒
var g=S.g=el('g',{},svg);S.bar=[];S.gh=[];for(i=0;i<20;i++){S.bar.push(el('rect',{x:22+16*i,width:12,'class':'fb'},g))}
for(i=0;i<20;i++)S.gh.push(el('rect',{x:22+16*i,width:12,'class':i<14?'fa':'fd'},g));
S.base=line(g,18,0,342,0,'li');S.k1=tx(g,20,286,'← 売上が少ない組','s','start');S.k2=tx(g,342,286,'多い組 →','s','end');
S.mD=tx(g,20,40,'','D h','start');S.mA=tx(g,20,68,'','A h','start');S.ti=tx(g,20,96,'','s','start');
S.kd=tx(g,22+16*7-2,262,'14組は減る（金額はわずか）','A b');S.ku=tx(g,296,146,'6組は','D b','end');S.ku2=tx(g,296,166,'増える','D b','end');
// 場面3：ログ → 売上
var f=S.f=el('g',{},svg);S.fa=el('path',{'class':'fb','fill-opacity':.2},f);S.fl=el('path',{'class':'lb',fill:'none','stroke-width':2.5},f);line(f,14,226,346,226,'li');
S.fA=line(f,118,40,118,226,'la',2.5);S.fD=line(f,0,40,0,226,'ld',2.5,'6 4');S.tA=tx(f,112,36,'中央値','A b','end');S.tD=tx(f,0,36,'平均','D b','start');
S.r=tx(f,20,284,'','D h','start');S.r2=tx(f,346,84,'','b','end');S.ax=[tx(f,346,284,'ログ売上の目盛り','s','end'),tx(f,346,284,'売上の目盛り','s','end')];
S.w=H.arrow(f,'a');S.e=H.arrow(f,'a');S.wt=tx(f,0,264,'−1σ','A');S.et=tx(f,0,264,'＋1σ','A');S.sg=el('g',{},f);
// 場面4：判定
var c=S.c=el('g',{},svg);line(c,170,42,170,232,'li',1.5,'4 4');tx(c,170,250,'1倍（変化なし）','s');
var P=function(v){return 170+1000*(v-1)};S.P=P;tx(c,20,56,'ログ売上で比べる','A b','start');S.ba=el('rect',{y:70,height:36,'class':'fa'},c);S.na=tx(c,184,95,'0.90倍 負け','A h','start');
tx(c,340,150,'売上の平均で比べる','D b','end');S.bd=el('rect',{y:164,height:36,x:170,'class':'fd'},c);S.nd=tx(c,158,189,'1.13倍 勝ち','D h','end');
S.ct=tx(c,180,282,'売上総額を増やしたいなら、見るのは平均','b');
// 場面5：半分に分ける点と、つりあう点
var e=S.z=el('g',{},svg),K=function(v){return 24+62*v},ln=function(v){return v<=0?0:phi(Math.log(v))/v},E=function(x){return 196-225*ln((x-24)/62)},m=Math.exp(.5);
el('path',{d:H.curve(E,24,K(1),60)+'V196H24z','class':'fa','fill-opacity':.25},e);el('path',{d:H.curve(E,24,K(5.1),180),'class':'lb',fill:'none','stroke-width':3},e);
line(e,20,196,346,196,'li',3);line(e,K(1),50,K(1),196,'la',2.5);
S.fu=el('g',{},e);el('path',{d:'M'+K(m)+',199l14,25h-28z','class':'fd'},S.fu);tx(S.fu,K(m)+22,220,'平均：つりあう点','D b','start');
tx(e,K(1)+8,62,'中央値：左右に半分ずつ','A b','start');
S.fo=el('g',{},e);sup(S.fo,96,264,'中央値 e','μ','A h');sup(S.fo,250,264,'平均 e','μ+σ²/2','D h');tx(S.fo,180,290,'σ が広がると、平均だけが上がる','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,i,at=function(e,o){for(var k in o)e.setAttribute(k,typeof o[k]=='number'?o[k].toFixed(2):o[k])};
// 場面1：高さは比 1.13 と 0.90 に比例
op(S.q,1-s(t,5,5.4));var u=s(t,.6,1.6),d=s(t,1.8,2.8),R=Math.exp(.12),N=Math.exp(-.1);
S.up.set(84,140,84+180*u,140-450*(R-1)*u);S.dn.set(84,140,84+180*d,140+450*(1-N)*d);op(S.up.g,u>0?1:0);op(S.dn.g,d>0?1:0);op(S.ul,s(t,1.5,1.9));op(S.dl,s(t,2.7,3.1));op(S.gq,s(t,3.2,3.7));
// 場面2：σ を 1→1.2、μ を 0→−0.1。そのあと変化した分だけを残して拡大
op(S.g,H.io(t,5.3,5.8,14.5,14.9));if(t>5&&t<15){var v=s(t,7,9.2),m=-.1*v,g=1+.2*v,b=S.bin(m,g),z=s(t,10.2,11.8),k=17+23*z,B=250-26*z;
S.bar.forEach(function(e,i){var a=S.b0[i]*(1-z),h=Math.min(S.b0[i],b[i]),y=h-S.b0[i]*z;at(e,{y:B-k*Math.max(0,y),height:k*Math.max(0,y)});op(e,.45*(1-s(z,.6,1)));
 var hi=Math.max(S.b0[i],b[i])-S.b0[i]*z,lo=h-S.b0[i]*z;at(S.gh[i],{y:B-k*hi,height:k*(hi-lo)})});
at(S.base,{y1:B,y2:B});S.mD.textContent='平均 '+Math.exp(m+g*g/2-.5).toFixed(2)+'倍';S.mA.textContent='中央値 '+Math.exp(m).toFixed(2)+'倍';
S.ti.textContent=t<10.7?'ログ売上：μ='+(m>-.005?'0':m.toFixed(2).replace('-','−'))+'、σ='+g.toFixed(2):'変化した分だけを拡大';
op(S.kd,s(t,11.9,12.4));op(S.ku,s(t,12.4,12.9));op(S.ku2,s(t,12.4,12.9));}
// 場面3：y=(e^(λx)−1)/λ。λ=0 はログのまま、λ=1 は売上（中央値を1とした目盛り）
op(S.f,H.io(t,14.9,15.4,23,23.4));if(t>14.8&&t<23.5){var l=Math.max(1e-6,s(t,16,18)),sg=1+.5*s(t,20,21.4),Y=function(x){return(Math.exp(l*x)-1)/l},X=function(y){return 118+36*y};
var D=H.curve(function(x){var y=(x-118)/36,q=1+l*y;if(q<=1e-9)return 226;return 226-215*S.phi(Math.log(q)/l/sg)/sg/q},14,346,220);
at(S.fl,{d:D});at(S.fa,{d:D+'V226H14z'});var M=X((Math.exp(l*l*sg*sg/2)-1)/l);at(S.fD,{x1:M,x2:M});at(S.tD,{x:M+6});
S.r.textContent='平均÷中央値 '+Math.exp(sg*sg/2).toFixed(2);S.r2.textContent='ばらつき σ='+sg.toFixed(1);op(S.r,s(t,19.2,19.6));op(S.r2,s(t,19.2,19.6));
op(S.ax[0],1-s(t,16,16.4));op(S.ax[1],s(t,17.6,18));
var w=X(Y(-1)),e=X(Y(1)),o=H.io(t,15.4,15.8,18.8,19.2);S.w.set(116,242,w,242);S.e.set(120,242,e,242);op(S.w.g,o);op(S.e.g,o);at(S.wt,{x:Math.min(w+10,100)});at(S.et,{x:(118+e)/2+6});op(S.wt,o);op(S.et,o);}
// 場面4
op(S.c,H.io(t,23.4,23.9,29,29.4));u=s(t,24,24.9);d=s(t,25.4,26.3);at(S.ba,{x:S.P(1-(1-N)*u),width:1000*(1-N)*u});at(S.bd,{width:1000*(R-1)*d});op(S.na,s(t,24.7,25.1));op(S.nd,s(t,26.1,26.5));op(S.ct,s(t,26.9,27.4));
op(S.z,s(t,29.4,29.9));op(S.fu,s(t,30,30.5));op(S.fo,s(t,30.8,31.4))}});
/* aria: 約34秒のアニメーション。縦軸に平らに並んだ一様乱数の点が、分布関数の曲線に当たって下へ落ち、指数分布の形に積もる。曲線が平らなところほど横に広がるため右ほど薄い。逆向きに戻すと点はまた平らに並び、これが差のないときのp値になる。 */
Teaser.start({day:10,bounds:[0,5,15,22,29.5,34],gate:4.6,
captions:[
'コンピュータが出せるのは0〜1の<span class="A">一様乱数</span>だけ。<span class="D">指数分布</span>や正規分布の乱数はどう作る？',
'<span class="A">一様乱数</span>を<span class="B">分布関数の曲線</span>に横から当て、下へ落とす。すると<span class="D">指数分布</span>が積もる。',
'同じ確率0.1でも、<span class="B">曲線</span>が平らなところほど横に広がる。だから<span class="D">右ほど薄い</span>。',
'逆向きにも通せる。差のないA/Aテストの<span class="D">検定統計量T</span>を曲線に戻すと、<span class="A">p値</span>は<b>平ら</b>。',
'<span class="A">平ら</span>を曲線で落とせば<span class="D">ほしい分布</span>。連続な分布を自分の曲線に戻せば<b>必ず平ら</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 画面座標：上の図は横 x（1あたり50）、縦 u=F(x)。下の図は積もった点（基線 y=276）
var X=S.X=function(x){return 86+50*x},Y=S.Y=function(u){return 152-128*u},Q=S.Q=function(u){return -Math.log(1-u)};
var P=6.4,den=S.den=function(x){return 80*.25*P*Math.exp(-x)}; // 80点・階級幅0.25 のときの山の高さ
// 場面1
var q=S.q=el('g',{},svg);
tx(q,180,26,'出せる乱数','b');el('rect',{x:110,y:40,width:140,height:36,'class':'fa la','fill-opacity':.22,'stroke-width':2},q);
tx(q,104,76,'0','s','end');tx(q,256,76,'1','s','start');
S.q2=el('g',{},q);
el('path',{d:'M30,238V158'+H.curve(function(x){return 238-80*Math.exp(-(x-30)/28)},30,160,40).replace('M','L')+'V238z','class':'fd ld','fill-opacity':.22,'stroke-width':2},S.q2);
el('path',{d:H.curve(function(x){return 238-80*Math.exp(-Math.pow((x-265)/22,2)/2)},195,335,50)+'z','class':'li','stroke-width':2,style:'fill:var(--line)','fill-opacity':.5},S.q2);
tx(S.q2,95,260,'指数分布','D b');tx(S.q2,265,260,'正規分布','b');
S.q3=el('g',{},q);S.qa=[[150,90,105,136],[210,90,255,136]].map(function(p){el('line',{x1:p[0],y1:p[1],x2:p[2],y2:p[3],'class':'li','stroke-width':2.5,'stroke-dasharray':'5 5'},S.q3)});
tx(S.q3,180,126,'？','h');
// 共通の図
var g=S.g=el('g',{},svg);
S.zone=el('g',{},g);el('rect',{x:46,y:Y(1),width:304,height:6.4,fill:'var(--mk)'},S.zone);
S.bar=el('rect',{x:53,y:24,width:27,height:128,'class':'fa la','fill-opacity':.25,'stroke-width':1.5},g);
S.area=el('path',{d:'M86,276V'+(276-den(0))+H.curve(function(x){return 276-den((x-86)/50)},86,346,80).replace('M','L')+'V276z','class':'fd','fill-opacity':.2},g);
el('path',{d:'M86,20V152H350',fill:'none','class':'li','stroke-width':1.2},g);
el('path',{d:'M86,276H350',fill:'none','class':'li','stroke-width':1.2},g);
[0,1,2,3,4,5].forEach(function(v){tx(g,X(v),291,''+v,'s')});
el('path',{d:H.curve(function(x){return Y(1-Math.exp(-(x-86)/50))},86,350,90),fill:'none','class':'lb','stroke-width':3},g);
S.F=tx(g,346,50,'分布関数 F','B b','end');
S.dc=el('path',{d:H.curve(function(x){return 276-den((x-86)/50)},86,346,80),fill:'none','class':'ld','stroke-width':2.5},g);
S.u=el('g',{},g);tx(S.u,8,17,'一様乱数 U','A b','start');tx(S.u,42,33,'1','s','end');tx(S.u,42,152,'0','s','end');
S.p=el('g',{},g);tx(S.p,42,17,'p値','A b','start');tx(S.p,42,33,'0','s','end');tx(S.p,42,152,'1','s','end');
S.xl=tx(g,346,216,'指数分布の乱数 X','D b','end');S.tl=tx(g,346,216,'検定統計量 T','D b','end');
// 80個の点：確率を80等分した代表。左は0.05ごとに4個、下は階級幅0.25で積む
var r=H.rng(7),ord=[];for(i=0;i<80;i++)ord.push([r(),i]);ord.sort(function(a,b){return a[0]-b[0]});
var pile={};S.pts=[];ord.forEach(function(o,k){var j=o[1],u=(j+.5)/80,x=Q(u),b=Math.floor(x/.25),n=pile[b]=(pile[b]||0)+1;
 S.pts.push({k:k,u0:[76.5-P*(j%4),Y((Math.floor(j/4)+.5)/20)],c:[X(x),Y(u)],e:[X(.25*b+.125),276-P*(n-.5)],el:el('circle',{r:2.9,'class':'fa'},g)})});
// 見本の1個 U=0.7
S.one=el('g',{},g);S.tr=el('path',{fill:'none','class':'ld','stroke-width':2,'stroke-dasharray':'4 4'},S.one);
S.od=el('circle',{r:7},S.one);S.o1=tx(S.one,96,Y(.7)-8,'0.7','A b','start');S.o2=tx(S.one,X(Q(.7))+12,268,'1.20','D b','start');
// 場面3：高さ0.1の帯
var b=S.b=el('g',{},g);S.b0=el('g',{},b);
function band(p,o){return[el('path',{'class':'fb','fill-opacity':o},p),el('rect',{'class':'fd','fill-opacity':.65},p)]}
S.band=band(b,.35);S.ghost=band(S.b0,.2);
S.w=tx(b,346,182,'','D h','end');S.wl=tx(b,346,202,'同じ確率 0.1 の行き先','s','end');
S.pv=tx(g,346,120,'p<0.05 は平均で','b','end');S.pv2=tx(g,346,140,'80回中4回 ＝ 5%','b','end');
// まとめ
var e=S.e=el('g',{},g);S.ar=['d','d','a','a'].map(function(c){return H.arrow(e,c)});
tx(e,346,92,'行き U → X：乱数づくり','D b','end');tx(e,346,116,'帰り X → U：平らに戻る','A b','end');tx(e,346,137,'差がないときのp値もこれ','s','end');
S.setBand=function(B,u){var a=Q(u),c=Q(u+.1),w=50*(c-a),h=80*.1*P*.25*50/w;
 B[0].setAttribute('d','M86,'+Y(u)+'V'+Y(u+.1)+'H'+X(c)+H.curve(function(x){return Y(1-Math.exp(-(x-86)/50))},X(c),X(a),12).replace('M','L')+'z');
 B[1].setAttribute('x',X(a));B[1].setAttribute('width',w);B[1].setAttribute('y',276-h);B[1].setAttribute('height',h);return c-a};
S.setBand(S.ghost,0);
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.q,1-s(t,5,5.5));op(S.q2,s(t,1,1.7));op(S.q3,s(t,2.2,2.9));
op(S.g,s(t,5.4,6));
var s3=io(t,15,15.6,21.6,22.1),s4=io(t,21.8,22.4,29.3,29.7),s5=s(t,29.6,30.2);
op(S.u,1-s4);op(S.p,s4);op(S.xl,s(t,11.5,12.2)*(1-s3)*(1-s4)*(1-s5)+s5);op(S.tl,s4);op(S.F,1);
// 見本の1個
var k=s(t,6.6,7.5),m=s(t,7.7,8.6),x1=S.X(S.Q(.7)),y1=S.Y(.7),cx=80+(x1-80)*k,cy=y1+(269-y1)*m;
op(S.one,io(t,6.1,6.5,9.4,9.8));S.od.setAttribute('cx',cx);S.od.setAttribute('cy',cy);S.od.setAttribute('class',m>0?'fd':'fa');
S.tr.setAttribute('d','M80,'+y1+'H'+cx+(m>0?'V'+cy:''));op(S.o1,1);op(S.o2,s(t,8.5,8.8));
// 80個の点
var dim=s(t,5.6,6.2)*(1-s3)*(1-s5);
S.pts.forEach(function(p){var a=9.7+p.k*.032,b=23+(79-p.k)*.032,v=t<18?Math.max(0,Math.min(1,(t-a)/1.1)):1-Math.max(0,Math.min(1,(t-b)/1.1));
 var h=Math.min(1,v/.45),d=Math.max(0,(v-.45)/.55);d=d*d;
 var x=p.u0[0]+(p.c[0]-p.u0[0])*h,y=p.u0[1]+(p.c[1]-p.u0[1])*h;x+=(p.e[0]-x)*d;y+=(p.e[1]-y)*d;
 p.el.setAttribute('cx',x.toFixed(1));p.el.setAttribute('cy',y.toFixed(1));p.el.setAttribute('class',v<.45?'fa':'fd');op(p.el,dim)});
op(S.dc,s(t,13.2,13.8)*(1-.75*s4)*(1-s5)+s5);op(S.area,Math.max(s3,s5));op(S.bar,Math.max(s5,.45*s(t,9.7,12.5)));
// 帯：高さは同じ、横幅だけが変わる
op(S.b,s3);var u=.8*s(t,16.4,19.8),w=S.setBand(S.band,u);S.w.textContent='横幅 0.11'+(u>.01?' → '+w.toFixed(2):'');op(S.b0,s(t,17,17.6));
op(S.zone,s(t,26.9,27.4)*s4);op(S.pv,s(t,27,27.5)*s4);op(S.pv2,s(t,27,27.5)*s4);
op(S.e,s(t,30,30.7));var f=S.X(S.Q(.75)),b=S.X(S.Q(.5)),Y=S.Y,z=function(x){return 276-S.den((x-86)/50)};
S.ar[0].set(82,Y(.75),f-2,Y(.75));S.ar[1].set(f,Y(.75)+5,f,z(f)-2);S.ar[2].set(b,z(b)-3,b,Y(.5)+5);S.ar[3].set(b-2,Y(.5),82,Y(.5))}});
/* aria: 約34秒のアニメーション。2つの待ち時間の組を表す点の扇形を、合計が一定の線の長さをそろえて長方形に広げると、Xの割合が0から1に平らに並ぶ。合計が同じ線の上では密度がどこも同じで、合計が小さい組でも大きい組でも割合の分布は変わらない。 */
Teaser.start({day:11,bounds:[0,5,14,22.5,29,34],gate:4.6,
captions:[
'独立な待ち時間 <span class="A">X</span> と <span class="B">Y</span>（どちらも Exp(1)）。合計が分かったとき、<span class="D">Xの割合</span>はどう分布する？',
'点は1組の (<span class="A">X</span>, <span class="B">Y</span>)。合計が一定の線をどれも同じ長さに広げると、<span class="D">割合</span>は<b>平ら</b>。',
'<b>合計が同じ線</b>の上では、密度がどこでも同じ。だから<span class="D">割合</span>に偏りが出ない。',
'合計が小さい組も大きい組も、<span class="D">割合</span>は同じく平ら。<b>規模を知っても、構成は分からない。</b>',
'<b>合計</b>と<span class="D">割合</span>に座標を取り直すと、密度が別々の式の<b>かけ算</b>に分かれる。<b>これが独立。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i;
// 場面1：合計の棒と予想
var q=S.q=el('g',{},svg);
S.bx=el('rect',{x:40,y:50,height:30,'class':'fa','fill-opacity':.8},q);S.by=el('rect',{y:50,height:30,'class':'fb','fill-opacity':.8},q);
S.tX=tx(q,0,100,'X','A b');S.tY=tx(q,0,100,'Y','B b');
el('path',{d:'M40,42V36H320V42',fill:'none','class':'li','stroke-width':1.5},q);tx(q,180,28,'合計 X＋Y','b');
S.gs=[[30,'半々に集まる？',function(v){return Math.exp(-Math.pow((v-.5)/.17,2)/2)}],[135,'片方に偏る？',function(v){return .12+.88*Math.pow(2*v-1,4)}],[240,'',null]].map(function(r){var g=el('g',{},q),x=r[0];
 if(r[2])el('path',{d:'M'+x+',230'+H.curve(function(p){return 230-62*r[2]((p-x)/90)},x,x+90,40).replace('M','L')+'V230z','class':'fd ld','fill-opacity':.2,'stroke-width':2},g);else tx(g,x+45,212,'？','h');
 el('line',{x1:x,x2:x+90,y1:230,y2:230,'class':'li','stroke-width':1.5},g);tx(g,x+2,246,'0','s');tx(g,x+88,246,'1','s');tx(g,x+45,154,r[1]||'それとも','b');return g});
tx(S.gs[1],180,276,'横軸＝Xの割合 X/(X＋Y)','D');
// 点と格子。扇形（X横, Y縦）と長方形（割合 横, 合計 縦）の間を動く
var g=S.g=el('g',{},svg);
S.shade=el('g',{},g);for(i=0;i<20;i++){var a=i/4,b=a+.25;el('path',{d:'M'+(62+44*a)+',252H'+(62+44*b)+'L62,'+(252-44*b)+'V'+(252-44*a)+'z',style:'fill:var(--ink)','fill-opacity':(.42*Math.exp(-(a+b)/2)).toFixed(3)},S.shade)}
S.ray=[0,.25,.5,.75,1].map(function(v){return el('line',{'class':v==0||v==1?'li':'ld','stroke-width':1.5,'stroke-opacity':v==0||v==1?1:.55},g)});
S.tot=[0,1,2,3,4,5].map(function(){return el('line',{'class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},g)});
var r=H.rng(776);S.pts=[];S.n=[[0,0,0,0,0],[0,0,0,0,0]];
while(S.pts.length<110){var x=-Math.log(1-r()),y=-Math.log(1-r()),u=x+y;if(u>5)continue;var v=x/u,k=u>2?1:0;S.n[k][Math.floor(5*v)]++;S.pts.push({u:u,v:v,k:k,el:el('circle',{r:3,'class':'fd','fill-opacity':.75},g)})}
S.ax=el('g',{},svg);tx(S.ax,296,256,'X','A b','start');tx(S.ax,62,24,'Y','B b');
// 場面2の割合の棒グラフ
S.h=el('g',{},svg);S.hb=S.n[0].map(function(a,j){return el('rect',{x:71+48*j,width:46,'class':'fd','fill-opacity':.7},S.h)});
el('line',{x1:70,x2:310,y1:274,y2:274,'class':'li','stroke-width':1.5},S.h);tx(S.h,70,291,'0','s');tx(S.h,310,291,'1','s');tx(S.h,190,292,'Xの割合','D b');
S.ul=el('g',{},svg);tx(S.ul,60,32,'大','s','end');tx(S.ul,60,198,'小','s','end');tx(S.ul,60,116,'合計','b','end');
// 場面3：線の上を動く点
var c=S.c=el('g',{},svg);S.cl=el('line',{'class':'ld','stroke-width':4,'stroke-linecap':'round'},c);S.cp=el('circle',{r:8,'class':'fd',style:'stroke:var(--bg);stroke-width:2'},c);
S.c1=tx(c,352,44,'','b','end');S.c2=tx(c,352,72,'','h','end');S.c3=tx(c,352,96,'','D','end');
S.c4=el('g',{},svg);tx(S.c4,352,132,'線の長さは','','end');tx(S.c4,352,151,'合計 u に比例','','end');tx(S.c4,352,172,'→ ヤコビアン u','b','end');tx(S.c4,180,286,'密度 e⁻ᵘ × u に、割合は出てこない','b');
// 場面4
S.d=el('g',{},svg);S.db=[[126,'合計が大きい組',20,1],[264,'合計が小さい組',154,0]].map(function(R){var G=el('g',{},S.d),n=S.n[R[3]],T=n[0]+n[1]+n[2]+n[3]+n[4];tx(G,70,R[2],R[1],'b','start');
 el('line',{x1:70,x2:310,y1:R[0],y2:R[0],'class':'li','stroke-width':1.5},G);
 return{g:G,y:R[0],b:n.map(function(a,j){return[a/T,el('rect',{x:71+48*j,width:46,'class':'fd','fill-opacity':.7},G)]})}});
tx(S.d,70,281,'0','s');tx(S.d,310,281,'1','s');tx(S.d,190,283,'Xの割合','D b');
// まとめ：左に扇形を残す
var e=S.e=el('g',{},svg);
[1,2,3,4,5].forEach(function(u){el('line',{x1:20,y1:170-26*u,x2:20+26*u,y2:170,'class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},e)});
[0,.25,.5,.75,1].forEach(function(v){el('line',{x1:20,y1:170,x2:20+130*v,y2:170-130*(1-v),'class':v%1?'ld':'li','stroke-width':1.5,'stroke-opacity':v%1?.55:1},e)});
tx(e,150,188,'X','A b');tx(e,20,33,'Y','B b');
S.e2=el('g',{},svg);S.ea=H.arrow(S.e2,'i');S.ea.g.lastChild.setAttribute('style','fill:var(--sub)');S.ea.set(136,96,184,96);
tx(S.e2,270,30,'縦＝合計','b');tx(S.e2,270,190,'横＝割合','D b');
S.e3=el('g',{},svg);tx(S.e3,112,242,'u e⁻ᵘ','h');tx(S.e3,186,242,'×','h');tx(S.e3,254,242,'1','D h');tx(S.e3,112,267,'合計だけの式','b');tx(S.e3,254,267,'割合は一様','D b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.q,1-s(t,5,5.5));
var v=.4+.3*Math.sin(t*2.2)*(1-s(t,3,3.9)),w=280*v;
S.bx.setAttribute('width',w);S.by.setAttribute('x',40+w);S.by.setAttribute('width',280-w);S.tX.setAttribute('x',40+w/2);S.tY.setAttribute('x',40+w+(280-w)/2);
S.gs.forEach(function(g,i){op(g,s(t,1+.7*i,1.5+.7*i))});
// 扇形→長方形の割合 m と、置き場所
var s3=t>=13.8&&t<22.5,s4=t>=22.5&&t<29,s5=t>=29,m=s3?0:s4?1:s5?s(t,30,31.6):s(t,8,10.6);
var F=s5?[20+190*m,170,26]:[62,252,44],R=s5?[210,130,170,26]:[70,240,196,34];
function pos(v,u){return[(1-m)*(F[0]+F[2]*u*v)+m*(R[0]+R[1]*v),(1-m)*(F[1]-F[2]*u*(1-v))+m*(R[2]-R[3]*u)]}
function line(e,a,b){e.setAttribute('x1',a[0].toFixed(1));e.setAttribute('y1',a[1].toFixed(1));e.setAttribute('x2',b[0].toFixed(1));e.setAttribute('y2',b[1].toFixed(1))}
S.ray.forEach(function(e,i){line(e,pos(i/4,0),pos(i/4,5))});S.tot.forEach(function(e,i){line(e,pos(0,i),pos(1,i))});
var gr=s4?0:1;S.ray.concat(S.tot).forEach(function(e){op(e,gr)});
var sp=0;S.pts.forEach(function(p,i){var a=pos(p.v,p.u);if(s4)a[1]=p.k?82-17*(p.u-2):204-20*p.u;
 p.el.setAttribute('cx',a[0].toFixed(1));p.el.setAttribute('cy',a[1].toFixed(1));p.el.setAttribute('r',s5?2.2:3);op(p.el,s3?0:s5||s4?1:s(t,5.8+i*.012,6.1+i*.012))});
op(S.g,s5?s(t,29.3,29.8):s4?io(t,22.7,23.3,28.5,28.9):s3?io(t,14,14.6,22,22.5):io(t,5.4,6,13.3,13.8));
op(S.shade,s3?1:0);op(S.ax,s3?io(t,14,14.6,22,22.5):t<14?io(t,5.4,6,8,8.6):0);
op(S.h,io(t,10.7,11.2,13.3,13.8));op(S.ul,io(t,10.4,10.9,13.3,13.8));
var k=s(t,11.1,12.3);S.hb.forEach(function(e,j){var h=2*k*(S.n[0][j]+S.n[1][j]);e.setAttribute('y',274-h);e.setAttribute('height',h)});
// 線の上を動く点
op(S.c,io(t,14.5,15,22,22.5));var u=2+s(t,18.3,19.6),z=.5-.4*s(t,15.2,15.9)+.8*s(t,16,17.4)-.4*s(t,17.5,18.2);
var A=62,B=252;line(S.cl,[A,B-44*u],[A+44*u,B]);S.cp.setAttribute('cx',A+44*u*z);S.cp.setAttribute('cy',B-44*u*(1-z));
S.c1.textContent='合計 u＝'+u.toFixed(1);S.c2.textContent='密度 '+Math.exp(-u).toFixed(3);S.c3.textContent='Xの割合 '+z.toFixed(2);
op(S.c4,io(t,19.8,20.4,22,22.5));
// 2つの組
op(S.d,io(t,22.7,23.3,28.5,28.9));S.db.forEach(function(o,i){var k=s(t,23.8+1.4*(1-i),25+1.4*(1-i));o.b.forEach(function(b){var h=150*b[0]*k;b[1].setAttribute('y',o.y-h);b[1].setAttribute('height',h)})});
op(S.e,s(t,29.3,29.8));op(S.e2,s(t,31.4,31.9));op(S.e3,s(t,31.8,32.4))}});
/* aria: 約34秒のアニメーション。広告の真の件数の水準λを動かすと合計件数の分布は左右に動くが、合計を48件に固定したときのAの内訳の分布はまったく動かない。内訳はコイン48回と同じ二項分布で、30件以上か18件以下に偏る確率は約11%。 */
Teaser.start({day:12,bounds:[0,5,14,22.5,29,34],gate:4.6,
captions:[
'露出が同じ広告で、<span class="A">A 30件</span>、<span class="B">B 18件</span>の問い合わせ。真の水準 λ が分からないまま、差を検定できる？',
'差がない（どちらも λ）とする。λ で合計は動くのに、48件に固定した<span class="D">内訳の分布</span>は<b>動かない</b>。',
'差がないなら、48件の1件ずつが<span class="A">A</span>か<span class="B">B</span>かは<b>コイン投げ</b>。λ の出番はなく、<span class="D">二項分布</span>になる。',
'コイン48回で、<span class="A">30件</span>以上か18件以下に<span class="D">偏る</span>確率は約11%。5%では有意と言えない。',
'<b>合計で条件付ける</b>と、邪魔な λ が消える。残った<span class="D">内訳</span>だけで検定できる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,k,g;
// ポアソンの対数確率と、合計48件のもとでの A=k の確率（λ から毎回計算する）
var lf=[0];for(i=1;i<=130;i++)lf[i]=lf[i-1]+Math.log(i);
S.poi=function(k,m){return Math.exp(k*Math.log(m)-m-lf[k])};
S.cond=function(l){var w=[],s=0;for(var k=0;k<=48;k++){w[k]=S.poi(k,l)*S.poi(48-k,l);s+=w[k]}return w.map(function(v){return v/s})};
// 場面1・3：48個の点
g=S.dots=el('g',{},svg);S.pt=[];
for(i=0;i<48;i++){var a=i<30,j=a?i:i-30;S.pt.push({x1:122+(j%10)*22,y1:(a?36:120)+Math.floor(j/10)*20,x3:70+(i%12)*20,y3:32+Math.floor(i/12)*19,
 g:el('circle',{r:6.5,style:'fill:var(--line)'},g),a:el('circle',{r:6.5,'class':'fa'},g),b:el('circle',{r:6.5,'class':'fb'},g)})}
g=S.q=el('g',{},svg);tx(g,20,61,'A 30件','A b','start');tx(g,20,135,'B 18件','B b','start');
S.q2=el('g',{},g);tx(S.q2,180,266,'λ が分からないと、無理？','b');tx(S.q2,180,288,'それとも、できる？','b');
// つまみ λ
g=S.kn=el('g',{},svg);S.kl=tx(g,20,0,'真の水準 λ','','start');S.kt=el('line',{x1:122,x2:302,'class':'li','stroke-width':3,'stroke-linecap':'round'},g);
S.kc=el('circle',{r:9,style:'fill:var(--ink)'},g);S.kv=tx(g,340,0,'','b');
// 合計の分布
g=S.tot=el('g',{},svg);S.tl=tx(g,30,0,'合計の件数の分布','','start');
S.pin=el('rect',{width:6,style:'fill:var(--mk)'},g);S.hp=el('path',{'class':'li',fill:'none'},g);S.ax=el('line',{'class':'li','stroke-width':1.2},g);
S.pl=tx(g,0,0,'48件','b');
// 内訳の分布
g=S.br=el('g',{},svg);S.bar=[];for(k=10;k<=38;k++)S.bar.push(el('rect',{'class':'fd'},g));
S.bx=el('line',{'class':'li','stroke-width':1.2},g);S.tk=[12,24,36].map(function(v){return tx(g,0,0,v,'s')});
S.bt=tx(svg,30,174,'合計48件のうち、Aの件数の分布','D b','start');
S.th=el('path',{'class':'ld',fill:'none','stroke-width':1.6},svg);
// 場面3：コイン
var r=H.rng(5);S.ts=[];for(i=0;i<300;i++){var c=[],n=0;for(k=0;k<48;k++){c[k]=r()<.5?1:0;n+=c[k]}S.ts.push({c:c,n:n})}
g=S.toss=el('g',{},svg);S.now=el('path',{'class':'fa'},g);S.nt=tx(g,180,124,'','b');
// 場面4
g=S.res=el('g',{},svg);S.ob=el('g',{},g);el('path',{'class':'fa',d:'M240,204l-6,-11h12z'},S.ob);tx(S.ob,240,184,'実際は 30件','A b','start');
S.r1=el('g',{},g);tx(S.r1,72,216,'18件以下','D');tx(S.r1,300,216,'30件以上','D');tx(S.r1,180,32,'p ≈ 0.11','D h');
tx(g,180,286,'差がないときの、Aの件数','s');
// 場面5
g=S.end=el('g',{},svg);tx(g,92,52,'合計','b');tx(g,268,52,'内訳','D b');tx(g,180,140,'×','h');
tx(g,92,76,'λ で動く','s');tx(g,268,76,'λ は入らない','s');
tx(g,92,230,'48件に固定','b');tx(g,268,230,'これで検定','D b');
tx(g,180,276,'知りたいのは A と B の比だけ','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,L=function(a,b,v){return a+(b-a)*v},P=function(e,o){for(var k in o)e.setAttribute(k,typeof o[k]=='number'?o[k].toFixed(2):o[k])};
var m3=t>=14?1:0,m5=t>=29?1:0,m4=s(t,22.6,23.6)*(1-m5);
// λ：場面1では候補をさまよい、場面2・5では動かして見せる
var l=t<5?25-10*s(t,1.8,2.5)+20*s(t,2.6,3.5)-10*s(t,3.6,4.2):t<14?24-9*s(t,6.6,8)+20*s(t,8.5,10.7)-11*s(t,11.3,12.7):24-6*s(t,30.2,30.9)+12*s(t,31,32)-6*s(t,32.1,32.8);
op(S.q,1-s(t,4.9,5.3));op(S.q2,s(t,3.3,3.9));
var ky=L(206,26,t<5?0:1),kx=122+9*(l-15);
op(S.kn,t<5?s(t,1,1.6)*(1-s(t,4.8,5)):H.io(t,5.3,5.8,13.6,14));
P(S.kl,{y:ky+5});P(S.kt,{y1:ky,y2:ky});P(S.kc,{cx:kx,cy:ky});P(S.kv,{y:ky+5,x:332});S.kv.textContent=t<5?'？':Math.round(l);
// 点
var toss=t<15.2?-1:t<16.5?0:t<17.8?1:t<19?2:Math.min(6,3+Math.floor((t-19)/.6));
op(S.dots,t<14?s(t,.1,.7)*(1-s(t,4.9,5.3)):H.io(t,14.1,14.6,22.1,22.5));
S.pt.forEach(function(p,i){var A=t<14?(i<30?1:0):toss<0?0:S.ts[toss].c[i],on=t<14?1:toss<0?0:toss>0?1:s(t,15.2+i*.012,15.4+i*.012);
[p.g,p.a,p.b].forEach(function(e){P(e,{cx:m3?p.x3:p.x1,cy:m3?p.y3:p.y1})});op(p.g,1-on);op(p.a,on*A);op(p.b,on*(1-A))});
// 合計の分布（ポアソン 2λ）
op(S.tot,H.io(t,5.4,6,13.6,14)+s(t,29.3,29.9));
var x0=m5?20:30,u=m5?1.45:3,yb=m5?190:130,h=m5?1250:800,d='',k;
for(k=5;k<=98;k++){var v=S.poi(k,2*l)*h;if(v>.3)d+='M'+(x0+k*u).toFixed(1)+','+yb+'v'+(-v).toFixed(1)}
S.hp.setAttribute('d',d);P(S.hp,{'stroke-width':m5?1:2});P(S.ax,{x1:x0,x2:x0+100*u,y1:yb,y2:yb});
P(S.pin,{x:x0+48*u-3,y:yb-(m5?95:72),height:m5?95:72});P(S.pl,{x:x0+48*u,y:yb+17});op(S.pl,1-m5);P(S.tl,{y:60});op(S.tl,1-m5);
// 内訳の分布
var pr=S.cond(l),cx=m5?268:L(180,180,m4),dx=m5?5:L(8,10,m4),by=m5?190:L(262,250,m4),sc=m5?800:L(650,1500,m4),w=dx*.78;
var N=t<15.6?0:t<16.7?1:t<18?2:t<19?3:3+297*s(t,18.8,21.2),cnt={},i;for(i=0;i<Math.floor(N);i++)cnt[S.ts[i].n]=(cnt[S.ts[i].n]||0)+1;
op(S.br,H.io(t,5.9,6.5,13.6,14)+H.io(t,14.2,14.7,28.6,29)+s(t,29.3,29.9));
S.bar.forEach(function(e,i){var k=i+10,q=pr[k];if(t>=14&&t<22.6)q=(cnt[k]||0)*Math.min(.022,1/Math.max(1,N));else if(t>=22.6&&t<29)q=L((cnt[k]||0)/300,q,m4);
P(e,{x:cx+(k-24)*dx-w/2,y:by-q*sc,width:w,height:q*sc,'fill-opacity':t<14||m5?.75:t<22.6?.45:(k<=18||k>=30)?L(.45,1,s(t,24.3,25)):L(.45,.22,s(t,24.3,25))})});
P(S.bx,{x1:cx-15*dx,x2:cx+15*dx,y1:by,y2:by});S.tk.forEach(function(e,i){P(e,{x:cx+(i-1)*12*dx,y:by+16});op(e,1-m5)});
op(S.bt,H.io(t,5.9,6.5,13.6,14));
d='';pr.forEach(function(q,k){if(k>=10&&k<=38)d+=(d?'L':'M')+(180+(k-24)*8).toFixed(1)+','+(262-q*650).toFixed(1)});S.th.setAttribute('d',d);op(S.th,H.io(t,20.4,21.1,22.4,22.8));
// 投げた結果
op(S.toss,H.io(t,15.6,16,22.1,22.5));var n=S.ts[Math.max(0,toss)].n,nx=180+(n-24)*8;
S.now.setAttribute('d','M'+nx+',208l-6,-11h12z');S.nt.textContent=Math.max(1,Math.floor(N))+'回目：'+'A '+n+'件';
if(t>19)S.nt.textContent=Math.floor(N)+'回くり返す';op(S.now,1-s(t,18.7,19));
op(S.res,H.io(t,23.4,24,28.6,29));op(S.r1,s(t,24.6,25.3));op(S.end,s(t,29.4,30))}});
/* aria: 約34秒のアニメーション。成約率2%の架空の観測100件に実際の観測を足すと、1件中1件の物件は約3%にとどまり、100件中30件の物件は16%まで動く。観測数で並べ替えの順位が逆転する。 */
Teaser.start({day:13,bounds:[0,5,14,21.5,28.5,33.5],gate:4.6,
captions:[
'<span class="A">1回中1回</span>成約の物件と、<span class="B">100回中30回</span>の物件。おすすめで上に出すのは？',
'どちらも<span class="D">全体のCVR 約2%</span>の山から出発。<span class="A">1件</span>ではほぼ動かず、<span class="B">100件</span>なら大きく動く。',
'出発点は<span class="D">「100件中2件成約」という架空の観測</span>。そこに実際の観測を<b>足して割るだけ</b>。',
'ランキングも入れ替わる。数件しか見られていない物件の<b>まぐれの上位</b>が下がる。',
'<span class="D">事前分布は架空の観測</span>。実際の観測が少ないほど、全体の2%へ<b>強く引き戻される</b>。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,g;
// 場面1・5：実測のCVRの棒（0〜100% を 300px）
S.b=[[62,'a','A','1回中 1回',1,3/101,'≈ 3%'],[166,'b','B','100回中 30回',.3,32/200,'16%']].map(function(r){var g=el('g',{},svg),o={g:g,r:r};
tx(g,30,r[0]-14,r[3],r[2]+' b','start');el('rect',{x:30,y:r[0],width:300*r[4],height:30,'class':'f'+r[1],'fill-opacity':.18},g);
o.f=el('rect',{x:30,y:r[0],height:30,'class':'f'+r[1]},g);o.v=tx(g,330,r[0]-14,(r[4]*100)+'%',r[2]+' h','end');
o.a=H.arrow(g,'d');o.n=tx(g,0,r[0]+52,r[6],r[2]+' h','start');return o});
S.q=el('g',{},svg);tx(S.q,180,250,'100% のほうが上？','b');tx(S.q,180,274,'それとも、30% のほう？','b');
S.p2=el('g',{},svg);el('line',{x1:36,x2:36,y1:158,y2:234,'class':'ld','stroke-width':2,'stroke-dasharray':'5 4'},S.p2);el('line',{x1:36,x2:36,y1:54,y2:118,'class':'ld','stroke-width':2,'stroke-dasharray':'5 4'},S.p2);tx(S.p2,30,250,'全体の 2%','D b','start');
tx(S.p2,180,284,'（2＋成約数）÷（100＋観測数）','b');
// 場面2：Beta(2+成約, 98+不成約) の密度
var lf=[0];for(i=1;i<=250;i++)lf[i]=lf[i-1]+Math.log(i);S.lf=lf;
var rnd=H.rng(3),o=[];for(i=0;i<100;i++)o.push(i<30?1:0);for(i=99;i>0;i--){var j=Math.floor(rnd()*(i+1)),h=o[i];o[i]=o[j];o[j]=h}
S.cum=[0];o.forEach(function(v,i){S.cum.push(S.cum[i]+v)});
S.c=el('g',{},svg);S.X=function(p){return 30+p*100*8.6};
S.pn=[[118,'a','A'],[258,'b','B']].map(function(r){var g=el('g',{},S.c),q={y:r[0]};
q.pr=el('path',{'class':'fd','fill-opacity':.2},g);q.f=el('path',{'class':'f'+r[1]+' l'+r[1],'fill-opacity':.25,'stroke-width':2.2},g);
el('line',{x1:30,x2:335,y1:r[0],y2:r[0],'class':'li','stroke-width':1.2},g);
[0,10,20,30].forEach(function(v){tx(g,S.X(v/100),r[0]+18,v+'%','s')});
q.t=tx(g,335,r[0]-84,'',r[2]+' b','end');q.m=tx(g,335,r[0]-58,'',r[2]+' h','end');q.d=el('circle',{r:6,cy:r[0],'class':'f'+r[1]},g);return q});
S.w=tx(S.c,64,46,'見る前','D b','start');
S.raw=el('g',{},S.c);tx(S.raw,335,108,'実測100%は枠の外 →','s','end');
el('circle',{cx:S.X(.3),cy:258,r:5,'class':'lb','stroke-width':2,style:'fill:var(--bg)'},S.raw);tx(S.raw,S.X(.3),244,'実測','s');
// 場面3：マス目
S.k=el('g',{},svg);var cell=function(x,y,a,b,hit){var d='';for(var i=a;i<b;i++)if(hit(i))d+='M'+(x+(i%10)*9.5)+','+(y+Math.floor(i/10)*9.5)+'h7.5v7.5h-7.5z';return d};
S.row=[[44,'a','A',1,'3/101','≈ 3%'],[186,'b','B',100,'32/200','＝ 16%']].map(function(r){var g=el('g',{},S.k),y=r[0],q={},one=r[3]==1;
q.i=el('g',{},g);el('path',{'class':'fd','fill-opacity':.22,d:cell(20,y,0,100,function(i){return i>1})},q.i);el('path',{'class':'fd',d:cell(20,y,0,100,function(i){return i<2})},q.i);
q.r=el('g',{},g);tx(q.r,130,y+54,'＋','b');
if(!one)el('path',{'class':'fb','fill-opacity':.25,d:cell(146,y,0,100,function(i){return i>=30})},q.r);
el('path',{'class':'f'+r[1],d:cell(146,one?y+42:y,0,r[3],function(i){return i<30})},q.r);
tx(q.r,one?146:193,y-10,one?'実際の1件':'実際の100件',r[2]+' b',one?'start':'middle');
q.e=el('g',{},g);tx(q.e,300,y+40,r[4],r[2]+' b');tx(q.e,300,y+68,r[5],r[2]+' h');
tx(q.i,67,y-10,'架空の100件','D b');return q});
// 場面4：並べ替え
S.l=el('g',{},svg);S.h1=tx(S.l,20,30,'実測のCVR順（成約/閲覧）','b','start');S.h2=tx(S.l,20,30,'架空の100件を足した順','D b','start');
var it=[[1,1,'A','a'],[2,5,'',''],[30,100,'B','b'],[40,400,'','']];
S.it=it.map(function(r,i){var g=el('g',{},S.l),p=(r[0]+2)/(r[1]+100),q={g:g,raw:r[0]/r[1],p:p,i:i,j:0};it.forEach(function(z){if((z[0]+2)/(z[1]+100)>p)q.j++});
q.n=tx(g,46,0,r[0]+'/'+r[1],r[2]+' b','start');q.gh=el('rect',{x:116,height:20,width:180*q.raw,'fill-opacity':.16,style:r[3]?'':'fill:var(--sub)','class':r[3]?'f'+r[3]:''},g);q.bar=el('rect',{x:116,height:20,style:r[3]?'':'fill:var(--sub)','class':r[3]?'f'+r[3]:''},g);q.v=tx(g,345,0,'',r[2]+' b','end');return q});
[0,1,2,3].forEach(function(i){tx(S.l,20,77+i*58,(i+1),'s','start')});
return S},
render:function(S,t,H){var s=H.seg,op=H.op,m5=t>=28.5?1:0;
var sh=s(t,30,31.6);
S.b.forEach(function(o,i){var r=o.r,v=m5?r[4]+(r[5]-r[4])*sh:r[4]*s(t,.3+i*1.2,1.1+i*1.2);
op(o.g,m5?s(t,28.9,29.5):s(t,.1+i*1.2,.6+i*1.2)*(1-s(t,4.9,5.4)));o.f.setAttribute('width',(300*v).toFixed(1));
op(o.v,m5?1:s(t,.9+i*1.2,1.3+i*1.2));
o.a.set(30+300*r[4],r[0]+15,30+300*(m5?v:r[4]),r[0]+15);op(o.a.g,m5*s(t,30,30.3));
o.n.setAttribute('x',46);op(o.n,m5*s(t,31.4,32))});
op(S.q,H.io(t,3,3.6,4.9,5.4));op(S.p2,s(t,29,29.6));
// 密度
op(S.c,H.io(t,5.4,6,13.6,14));
var n=[s(t,7,7.8),100*Math.max(0,Math.min(1,(t-8.6)/3.8))],B=function(a,b,y){ // a,b は整数でなくてもよいように階乗を対数で補間
var lf=function(v){var k=Math.floor(v);return S.lf[k]+(v-k)*Math.log(k+1)},c=lf(a+b-1)-lf(a-1)-lf(b-1);
return H.curve(function(x){var p=(x-30)/860;return y-(p<=0?0:1.9*Math.exp(c+(a-1)*Math.log(p)+(b-1)*Math.log(1-p)))},30,335,150)+'L335,'+y+'L30,'+y+'z'};
S.pn.forEach(function(q,i){var k=n[i],f=Math.floor(k),c=i?S.cum[f]+(f<100?(S.cum[f+1]-S.cum[f])*(k-f):0):k,m=(2+c)/(100+k);
q.pr.setAttribute('d',B(2,98,q.y));q.f.setAttribute('d',B(2+c,98+k-c,q.y));q.d.setAttribute('cx',S.X(m).toFixed(1));
q.t.textContent=i?f+'回中 '+S.cum[f]+'回':'1回中 1回';if(k<.5)q.t.textContent='まだ見ていない';q.m.textContent='平均 '+(m*100).toFixed(0)+'%'});
op(S.w,1);op(S.raw,s(t,12.4,12.9));
// マス目
op(S.k,H.io(t,14,14.5,21.1,21.5));
S.row.forEach(function(q,i){op(q.i,s(t,14.2,14.8));op(q.r,s(t,16+i*1.3,16.6+i*1.3));op(q.e,s(t,16.8+i*1.5,17.4+i*1.5))});
// 並べ替え：棒が縮んでから順位が動く
op(S.l,H.io(t,21.6,22.2,28.1,28.5));var a=s(t,23.6,24.8),mv=s(t,25,26.4);op(S.h1,1-s(t,23.3,23.6));op(S.h2,s(t,23.6,24));
S.it.forEach(function(q){var y=72+58*(q.i+(q.j-q.i)*mv),v=q.raw+(q.p-q.raw)*a,w=180*v;
q.n.setAttribute('y',y+5);q.bar.setAttribute('y',y-10);q.bar.setAttribute('width',w.toFixed(1));q.gh.setAttribute('y',y-10);q.v.setAttribute('y',y+5);q.v.textContent=(v*100).toFixed(0)+'%'})}});
/* aria: 約30秒のアニメーション。ずれの2乗の合計は標本平均から測ると最小になり、真の平均から測るより平均でちょうど1つ分（σ²）小さい。5個のずれは合計が0なので、自由に動けるのは4個。だから n−1 で割る。 */
Teaser.start({day:14,bounds:[0,5,14,21.5,29,34],gate:4.6,
captions:[
'5個のデータの分散を推定したい。<span class="B">ずれの2乗</span>を足したら、割るのは 5？ それとも 4？',
'<span class="B">ずれの2乗の合計</span>は X̄ から測ると最小。<span class="A">真の平均 μ</span> から測るより小さく出てしまう。',
'実験をくり返して平均すると、<span class="D">足りない分</span>はちょうど σ² 1つ分。だから <b>4 で割ると合う</b>。',
'なぜ1つ分？ X̄ からのずれは<span style="white-space:nowrap">合計が必ず0。</span><span class="B">4つ</span>を決めると、<span class="D">最後の1つ</span>も決まる。',
'<span class="D">1つ分</span>は X̄ を決めるのに使った。<b>残りは n−1 個分、だから n−1 で割る。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx;
var X=S.X=function(v){return 140+70*v},D=S.D=[.6,-1,1.7,.1,1.1]; // σ=1、μ=0 の5個。X̄=0.5
S.ss=function(c){return D.reduce(function(a,v){return a+(v-c)*(v-c)},0)};
S.Y=function(v){return 288-20*v};
// 場面1・2：データと測る中心
var g=S.g=el('g',{},svg);
S.c=el('line',{y1:28,y2:122,'class':'li','stroke-width':2.5},g);S.seg=[];
D.forEach(function(v,i){var y=42+17*i;S.seg.push(el('line',{x2:X(v),y1:y,y2:y,'class':'lb','stroke-width':3.5},g));
 el('circle',{cx:X(v),cy:y,r:5.5,style:'fill:var(--ink)'},g)});
S.cl=tx(g,0,20,'X̄','b');S.mc=tx(g,0,20,'測る中心','b');
S.q=el('g',{},svg);S.gu=[[96,'5 で割る？','データは5個'],[264,'4 で割る？','なぜ1つ少ない']].map(function(r){var q=el('g',{},S.q);
 el('rect',{x:r[0]-72,y:196,width:144,height:72,rx:12,style:'fill:var(--line)','fill-opacity':.45},q);
 tx(q,r[0],228,r[1],'h');tx(q,r[0],253,r[2],'s');return q});
S.q0=tx(S.q,180,164,'標本分散 ＝ ずれの2乗の合計 ÷ ？','');
// 場面2：合計が作る谷
var p=S.p=el('g',{},svg);
el('line',{x1:60,x2:345,y1:288,y2:288,'class':'li','stroke-width':1.2},p);
S.cv=el('path',{fill:'none','class':'li','stroke-width':1.8},p);
S.bar=el('rect',{width:24,'class':'fb','fill-opacity':.75},p);S.dot=el('circle',{r:5,'class':'fb'},p);
S.now=[tx(p,292,226,'2乗の合計','B b'),tx(p,292,252,'','B h')];
var m=S.m=el('g',{},p),hi=S.ss(0),lo=S.ss(.5),f=function(v){return v.toFixed(2)};
el('line',{x1:X(0),x2:X(0),y1:28,y2:S.Y(hi),'class':'la','stroke-width':2,'stroke-dasharray':'5 4'},m);
el('rect',{x:X(0)-12,width:24,y:S.Y(hi),height:20*hi,'class':'fa','fill-opacity':.75},m);tx(m,X(0)-6,20,'真の平均 μ','A b','end');
S.gap=el('rect',{x:X(.5)-12,width:24,y:S.Y(hi),height:20*(hi-lo),'class':'fd'},p);
S.r=el('g',{},p);tx(S.r,216,216,'μ から '+f(hi),'A b','start');tx(S.r,216,240,'X̄ から '+f(lo),'B b','start');tx(S.r,216,264,'足りない分 '+f(hi-lo),'D b','start');
// 場面3：実験をくり返したときの平均
var r=H.rng(34),N=S.N=1000,z=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())},a=0,b=0,V=S.V=function(v){return 300-50*(v-2)},e=S.e=el('g',{},svg);
S.pa=[];S.pb=[];
for(var k=1;k<=N;k++){var s=0,q=0;for(var i=0;i<5;i++){var u=z();s+=u;q+=u*u}a+=q;b+=q-s*s/5;
 if(k>=8&&k%4==0){var x=(24+216*Math.sqrt(k/N)).toFixed(1);S.pa.push(x+','+V(a/k).toFixed(1));S.pb.push(x+','+V(b/k).toFixed(1))}}
[5,4].forEach(function(v){el('line',{x1:24,x2:246,y1:V(v),y2:V(v),'class':'li','stroke-width':1.2,'stroke-dasharray':'4 4'},e)});
S.la=el('path',{fill:'none','class':'la','stroke-width':3},e);S.lb=el('path',{fill:'none','class':'lb','stroke-width':3},e);
S.ga=el('rect',{x:241,y:V(5),width:10,height:50,'class':'fd'},e);
S.el=el('g',{},e);tx(S.el,258,V(5)-3,'μ から 5σ²','A b','start');tx(S.el,258,V(4)+13,'X̄ から 4σ²','B b','start');S.gt=tx(e,258,V(4.5)+5,'差は σ²','D b','start');
tx(e,24,34,'2乗の合計の平均','b','start');S.cnt=tx(e,24,54,'','s','start');
S.dv=[tx(e,24,244,'5 で割ると 4σ²÷5 ＝ 0.8σ²　小さすぎる','','start'),tx(e,24,270,'4 で割ると 4σ²÷4 ＝ σ²　ぴったり','b','start')];
// 場面4：5本のずれ
var w=S.w=el('g',{},svg);el('line',{x1:20,x2:340,y1:140,y2:140,'class':'li','stroke-width':1.5},w);
S.b5=[0,1,2,3,4].map(function(i){return{r:el('rect',{x:34+66*i-2,width:32,'class':i<4?'fb':'fd','fill-opacity':.85},w),t:tx(w,48+66*i,0,'',(i<4?'B':'D')+' b')}});
el('path',{d:'M30,240v6H264v-6',fill:'none','class':'lb','stroke-width':2},w);tx(w,147,266,'自由に動ける 4つ','B b');
el('path',{d:'M294,240v6H330v-6',fill:'none','class':'ld','stroke-width':2},w);tx(w,312,266,'自動で決まる','D b');
tx(w,180,290,'5つの合計は いつも 0','b');tx(w,20,26,'X̄ からのずれ','s','start');
// 場面5：5マス
var n=S.n=el('g',{},svg);S.bx=[0,1,2,3,4].map(function(i){var h=el('g',{},n);el('rect',{x:-23,y:-23,width:46,height:46,rx:6,'class':i<4?'fb':'fd','fill-opacity':.85},h);
 el('text',{x:0,y:6,'text-anchor':'middle','class':'b',style:'fill:var(--bg);font-size:16px'},h,'σ²');return h});
S.n1=tx(n,180,58,'μ から測った2乗の合計：平均で5つ分','A b');
S.n2=el('g',{},n);tx(S.n2,142,172,'X̄ から測ると 4つ分','B b');tx(S.n2,316,172,'X̄ に使用','D b');
S.n3=el('g',{},n);tx(S.n3,180,238,'割るのは 5 − 1 ＝ 4','h');tx(S.n3,180,266,'自由度 n − 1 ＝ 自由に動けるずれの数','s');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io,X=S.X;
op(S.g,1-s(t,13.5,14));op(S.q,1-s(t,5,5.5));op(S.q0,s(t,1,1.6));op(S.gu[0],s(t,1.8,2.4));op(S.gu[1],s(t,2.7,3.3));
// 中心：X̄ → 左端 → 右端 → X̄（谷の底）
var c=.5-.8*s(t,5.4,6.4)+1.6*s(t,6.6,8.9)-.8*s(t,9.1,10.4),x=X(c),v=S.ss(c);
S.c.setAttribute('x1',x);S.c.setAttribute('x2',x);S.seg.forEach(function(e){e.setAttribute('x1',x)});
S.cl.setAttribute('x',x+4);S.mc.setAttribute('x',x);op(S.cl,1-s(t,5.2,5.5)+s(t,10.4,10.8));op(S.mc,io(t,5.5,5.9,10.1,10.4));
op(S.p,io(t,5.7,6.3,13.5,14));
var hi=t<6.5?-.299:Math.max(-.299,t<9?c:1.3);S.cv.setAttribute('d',H.curve(function(p){return S.Y(S.ss((p-140)/70))},X(-.3),X(hi),50));
S.bar.setAttribute('x',x-12);S.bar.setAttribute('y',S.Y(v));S.bar.setAttribute('height',20*v);S.dot.setAttribute('cx',x);S.dot.setAttribute('cy',S.Y(v));
S.now[1].textContent=v.toFixed(2);S.now.forEach(function(e){op(e,1-s(t,10.7,11.1))});
op(S.m,s(t,10.9,11.5));op(S.gap,s(t,11.8,12.4));op(S.r,s(t,11.4,12));op(S.dot,1-s(t,11.6,11.9));
// くり返し
op(S.e,io(t,14,14.5,21,21.5));var k=Math.max(2,Math.round(S.pa.length*Math.pow(Math.max(0,Math.min(1,(t-14.4)/3)),1.6)));
S.la.setAttribute('d','M'+S.pa.slice(0,k).join('L'));S.lb.setAttribute('d','M'+S.pb.slice(0,k).join('L'));
S.cnt.textContent='5個取る実験を '+(4*k+4>S.N?S.N:4*k+4)+' 回';
op(S.el,s(t,17.3,17.8));op(S.ga,s(t,17.7,18.1));op(S.gt,s(t,17.7,18.1));op(S.dv[0],s(t,18.4,18.9));op(S.dv[1],s(t,19.3,19.8));
// 残差：4つは自由、5つめは −合計
op(S.w,io(t,21.5,22,28.5,29));var u=s(t,22.3,23)*(1-s(t,26.8,27.8)),h5=0,q5=0;
S.b5.forEach(function(b,i){var d=-h5,q=-q5;
 if(i<4){d=S.D[i]-.5+u*1.1*Math.sin((t-22.3)*(1.5+.35*i)+i*1.9);q=Math.round(10*d);h5+=d;q5+=q}
 var h=27*d;b.r.setAttribute('y',h>0?140-h:140);b.r.setAttribute('height',Math.abs(h));
 b.t.textContent=(q>0?'+':q<0?'−':'')+(Math.abs(q)/10).toFixed(1);b.t.setAttribute('y',h>0?134-h:157-h)});
// 5マス
op(S.n,s(t,29,29.5));var o=s(t,30.2,31.2);S.bx.forEach(function(e,i){e.setAttribute('transform','translate('+(i<4?76+52*i-12*o:284+32*o).toFixed(1)+',112)')});
op(S.n2,s(t,31.1,31.6));op(S.n3,s(t,31.8,32.4))}});
/* aria: 約30秒のアニメーション。差が0の5人のデータで検定をくり返すと、±1.96 の外に出る割合は5%ではなく約12%になる。標準偏差の推定がたまたま小さいと統計量が大きく振れるため。t分布の境界 ±2.776 を使うと5%に戻る。 */
Teaser.start({day:15,bounds:[0,5,14.5,22,29,34],gate:4.6,
captions:[
'本当は差が0の5人。検定で <b>±1.96</b> の外なら「差あり」とすると、まちがいは本当に5%？',
'差が0のまま5人の実験を1000回。<span class="D">±1.96 の外</span>は5%でなく<b>約12%</b>。',
'平均が同じでも、5人から見積もった<span class="B">ばらつき S</span> がたまたま小さいと、<span class="D">T</span> は外へ飛び出す。',
'S のぶれまで入れた分布が <span class="D">t分布</span>。裾が厚いので、境界を <b>2.776</b> まで広げて、やっと5%。',
'人数が少ないほど、<span class="D">境界は 1.96 より外へ</span>。<b>σ を知らない分だけ、広げる。</b>'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx;S.n=function(x){return Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)};S.f=function(x){return .375*Math.pow(1+x*x/4,-2.5)}; // 正規と t4 の密度
S.P=function(c){var u=c/Math.sqrt(4+c*c);return 1-1.5*(u-u*u*u/3)}; // t4 の両側確率
S.area=function(f,a,b,X,y,h){return'M'+X(a).toFixed(1)+','+y+'L'+H.curve(function(p){return y-h*f((p-180)/(X(1)-180))},X(a),X(b),24).slice(1)+'L'+X(b).toFixed(1)+','+y+'z'};
function axis(g,X,y,c,top,lab){el('line',{x1:14,x2:346,y1:y,y2:y,'class':'li','stroke-width':1.4},g);[-1,1].forEach(function(k){
 el('line',{x1:X(k*c),x2:X(k*c),y1:top,y2:y,'class':'li','stroke-width':1.6,'stroke-dasharray':'5 4'},g);if(lab)tx(g,X(k*c),y+17,(k<0?'−':'')+c,'b')})}
// 場面1
var q=S.q=el('g',{},svg),X=function(v){return 180+38*v};
S.q1=el('g',{},q);el('path',{d:S.area(S.n,-4,4,X,142,250),'class':'fa','fill-opacity':.14},S.q1);
[[-4,-1.96],[1.96,4]].forEach(function(r){el('path',{d:S.area(S.n,r[0],r[1],X,142,250),'class':'fa','fill-opacity':.8},S.q1)});
el('path',{d:H.curve(function(p){return 142-250*S.n((p-180)/38)},28,332),fill:'none','class':'la','stroke-width':2.5},S.q1);axis(S.q1,X,142,1.96,92,1);
tx(S.q1,180,104,'正規分布','A b');tx(S.q1,302,84,'外側は','A b');tx(S.q1,302,104,'合わせて5%','A b');
S.q2=el('g',{},q);tx(S.q2,180,192,'たった5人のデータでも','b');
[0,1,2,3,4].forEach(function(i){var x=100+40*i;el('circle',{cx:x,cy:211,r:6,style:'fill:var(--sub)'},S.q2);el('path',{d:'M'+(x-10)+',234a10,14 0 0 1 20,0z',style:'fill:var(--sub)'},S.q2)});
S.q3=tx(q,180,274,'5%のまま？　もっと多い？　少ない？','b');
// 場面2：T を1000回
var g=S.g=el('g',{},svg),r=H.rng(36),z=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())},N=S.N=1000;S.T=[];
for(var k=0;k<N;k++){var a=0,b=0;for(var i=0;i<5;i++){var u=z();a+=u;b+=u*u}S.T.push(a/Math.sqrt(5)/Math.sqrt((b-a*a/5)/4))}
S.G=function(v){return 180+24*v};S.hi=el('path',{style:'fill:var(--sub)','fill-opacity':.45},g);S.ho=el('path',{'class':'fd'},g);
S.nc=el('path',{d:H.curve(function(p){return 262-1.6*N*.28*S.n((p-180)/24)},20,340),fill:'none','class':'la','stroke-width':2.5},g);axis(g,S.G,262,1.96,130,1);
S.nt=tx(g,238,96,'正規分布','A b','start');tx(g,180,292,'T の値','s');
S.c1=tx(g,16,30,'','s','start');S.c2=tx(g,344,32,'','D h','end');tx(g,344,52,'±1.96 の外','D','end');
S.dr=[0,1,2,3,4,5,6,7].map(function(i){return el('circle',{cx:S.G(S.T[i]),r:5,'class':Math.abs(S.T[i])>1.96?'fd':'',style:Math.abs(S.T[i])>1.96?'':'fill:var(--sub)'},g)});
// 場面3：S だけが変わる
var w=S.w=el('g',{},svg),zz=[-1.2,-.5,.1,.4,1.2],sd=Math.sqrt(zz.reduce(function(a,v){return a+v*v},0)/4);S.z=zz.map(function(v){return v/sd});S.M=216;
tx(w,16,24,'5人のデータ（平均は同じ）','','start');el('line',{x1:14,x2:346,y1:72,y2:72,'class':'li','stroke-width':1.4},w);
el('line',{x1:180,x2:180,y1:50,y2:80,'class':'li','stroke-width':1.6,'stroke-dasharray':'4 3'},w);tx(w,180,96,'0','s');
el('line',{x1:S.M,x2:S.M,y1:44,y2:124,style:'stroke:var(--ink)','stroke-width':2},w);tx(w,S.M,38,'平均','b');
S.ds=S.z.map(function(v,i){return el('circle',{cy:72,r:6,'class':'fb'},w)});S.sb=el('line',{x1:S.M,y1:112,y2:112,'class':'lb','stroke-width':7},w);S.st=tx(w,204,117,'','B b','end');
S.Tx=function(v){return 180+44*v};[[-3.7,-1.96],[1.96,3.7]].forEach(function(r){el('rect',{x:S.Tx(r[0]),y:196,width:S.Tx(r[1])-S.Tx(r[0]),height:52,'class':'fd','fill-opacity':.18},w)});
axis(w,S.Tx,248,1.96,196,1);tx(w,16,176,'T ＝ √5 × 平均 ÷ S','','start');
S.td=[el('circle',{cy:248,r:9,style:'fill:var(--ink)'},w),el('circle',{cy:248,r:9,'class':'fd'},w)];S.tt=[tx(w,0,232,'','b'),tx(w,0,232,'','D b')];
S.tr=tx(w,180,290,'S が小さい回ほど、外へ出やすい','b');
// 場面4：境界を動かす
var c=S.c=el('g',{},svg);S.X=function(v){return 180+40*v};
S.sh=[el('path',{'class':'fd','fill-opacity':.85},c),el('path',{'class':'fd','fill-opacity':.85},c)];
el('path',{d:H.curve(function(p){return 220-400*S.n((p-180)/40)},14,346),fill:'none','class':'la','stroke-width':2,'stroke-dasharray':'5 4'},c);
el('path',{d:H.curve(function(p){return 220-400*S.f((p-180)/40)},14,346),fill:'none','class':'ld','stroke-width':3},c);
el('line',{x1:14,x2:346,y1:220,y2:220,'class':'li','stroke-width':1.4},c);
S.cl=[0,1].map(function(){return el('line',{y1:140,y2:220,style:'stroke:var(--ink)','stroke-width':2.5},c)});S.ct=[tx(c,0,238,'','b'),tx(c,0,238,'','b')];
tx(c,232,72,'正規分布','A b','start');tx(c,16,72,'t分布（5人）','D b','start');
S.cp=tx(c,180,272,'','D h');tx(c,180,292,'差が0なのに「差あり」と言う割合','s');
// 場面5：人数と境界
var e=S.e=el('g',{},svg);S.E=function(v){return 196+48*v};S.rw=[['5人',2.776],['11人',2.228],['31人',2.042],['大人数',1.96]].map(function(r,i){var h=el('g',{},e),y=66+52*i;
 tx(h,16,y+5,r[0],'b','start');[-1,1].forEach(function(k){el('line',{x1:S.E(k*1.96),x2:S.E(k*r[1]),y1:y,y2:y,'class':'ld','stroke-width':13},h)});
 el('line',{x1:S.E(-1.96),x2:S.E(1.96),y1:y,y2:y,'class':'la','stroke-width':13,'stroke-opacity':.35},h);
 tx(h,196,y-12,'±'+(i==3?'1.960':r[1].toFixed(3)),i==3?'A b':'D b');return h});
[-1,1].forEach(function(k){el('line',{x1:S.E(k*1.96),x2:S.E(k*1.96),y1:44,y2:240,'class':'la','stroke-width':1.8,'stroke-dasharray':'5 4'},e);tx(e,S.E(k*1.96),34,(k<0?'−':'')+'1.96','A b')});
S.et=tx(e,180,272,'5人に 1.96 を使うと、まちがいは 5% → 12%','b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,io=H.io;
op(S.q,1-s(t,5,5.5));op(S.q1,s(t,.1,.7));op(S.q2,s(t,1.6,2.2));op(S.q3,s(t,2.9,3.5));
// 1000回ためる（±6.72 の外の2回は枠の外なので棒は描かず、割合には数える）
op(S.g,io(t,5.5,6,14,14.5));var p=Math.max(0,Math.min(1,(t-6)/5.5)),n=Math.floor(S.N*Math.pow(p,3)+1e-9),B={},out=0,a='',b='',i,k;
for(i=0;i<n;i++){k=Math.floor(S.T[i]/.28);B[k]=(B[k]||0)+1;if(Math.abs(S.T[i])>1.96)out++}
for(k=-24;k<24;k++)if(B[k]){var d='M'+(S.G(k*.28)+.5).toFixed(1)+',262v'+(-1.6*B[k]).toFixed(1)+'h5.7V262z';if(k<-7||k>=7)b+=d;else a+=d}
S.hi.setAttribute('d',a||'M0,0');S.ho.setAttribute('d',b||'M0,0');S.c1.textContent='実験 '+n+' 回（データは正規分布）';S.c2.textContent=n?(100*out/n).toFixed(1)+'%':'';
op(S.c2,n>=30?1:0);op(S.nc,s(t,11.4,12.1));op(S.nt,s(t,11.4,12.1));
S.dr.forEach(function(e,i){var h=6+5.5*Math.cbrt((i+1)/S.N),v=Math.max(0,Math.min(1,(t-h+.7)/.7));e.setAttribute('cy',(80+180*v*v).toFixed(1));op(e,v>0&&v<1?1:0)});
// S が変わる：1 → 1.35 → 0.5
op(S.w,io(t,14.5,15,21.5,22));var q=1+.35*s(t,15.4,16.6)-.85*s(t,17.2,19.4),T=Math.sqrt(5)*.6/q,o=T>1.96;
S.ds.forEach(function(e,i){e.setAttribute('cx',(S.M+60*q*S.z[i]).toFixed(1))});S.sb.setAttribute('x2',S.M+60*q);S.st.textContent='S ＝ '+q.toFixed(2)+'σ';
S.td.concat(S.tt).forEach(function(e,i){e.setAttribute(i<2?'cx':'x',(S.Tx(T)+(i==3?9:0)).toFixed(1));op(e,(i%2==1)==o?1:0)});S.tt.forEach(function(e){e.textContent='T ＝ '+T.toFixed(2)});op(S.tr,s(t,19.5,20));
// 境界
op(S.c,io(t,22,22.5,28.5,29));var c=1.96+(2.776-1.96)*s(t,23.8,26.6);
[-1,1].forEach(function(k,i){S.sh[i].setAttribute('d',k<0?S.area(S.f,-4.15,-c,S.X,220,400):S.area(S.f,c,4.15,S.X,220,400));S.cl[i].setAttribute('x1',S.X(k*c));S.cl[i].setAttribute('x2',S.X(k*c));
 S.ct[i].setAttribute('x',S.X(k*c));S.ct[i].textContent=(k<0?'−':'')+(c<1.9601?'1.96':c.toFixed(3))});S.cp.textContent=(100*S.P(c)).toFixed(1)+'%';
op(S.e,s(t,29,29.5));S.rw.forEach(function(e,i){op(e,s(t,29.3+.5*i,29.8+.5*i))});op(S.et,s(t,31.8,32.4))}});
/* aria: 約30秒のアニメーション。効果が全部ゼロの10案を何度もテストし、毎回一番良い推定値だけを積み上げると、山は0ではなく標準誤差の1.54倍を中心にできる。案の数を1から10に増やすと最大値の分布が右へずれ、勝者を測り直すと平均は0に戻る。 */
Teaser.start({day:16,bounds:[0,5.4,15,22.5,29,33.5],gate:5,
captions:[
'どれも本当は<b>効果ゼロ</b>の10案をテストし、<span class="D">一番良い案</span>を採用。その推定値は、平均するといくつ？',
'毎回<span class="D">一番良い値</span>だけを積み上げると、平均は0ではなく、<b>標準誤差の1.54倍</b>。',
'<b>案が多いほど</b>、全部が0以下で終わることは減る。どれかが上振れし、<span class="D">最大値</span>は右へずれる。',
'実務でも、<span class="D">勝者の上振れ</span>は<span class="B">測り直す</span>と消える。本番の効果は実験時より小さいのが普通。',
'<b>「一番良かったもの」を選んだ瞬間</b>に、その推定値は<b>平均して</b>上振れする。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,X=S.X=function(v){return 150+50*v};
// 1000回×10案の推定値（単位は標準誤差、真の効果は0）
var r=H.rng(81),N=function(){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())};
S.R=[];S.M=[];S.cum=[0];S.bin=[];
for(i=0;i<1000;i++){var a=[];for(j=0;j<10;j++)a.push(N());var m=Math.max.apply(0,a);S.R.push(a);S.M.push(m);S.cum.push(S.cum[i]+m);S.bin.push(Math.max(0,Math.min(19,Math.floor((m+1)/.25))))}
// 正規分布の密度と分布関数の表、n案の最大値の平均
S.g=[];var F=0,h=.05;for(i=0;i<=160;i++){var x=-4+h*i,f=Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);if(i)F+=h*(f+S.g[i-1][1])/2;S.g.push([x,f,F])}
S.pdf=function(k,n){return n*S.g[k][1]*Math.pow(S.g[k][2],n-1)};
S.mean=function(n){for(var s=0,k=1;k<=160;k++)s+=S.g[k][0]*S.pdf(k,n)*h;return s};
S.area=function(n,B,s,x1){for(var d='',k=24;k<=158&&S.g[k][0]<=x1+1e-9;k++)d+=(d?'L':'M')+X(S.g[k][0]).toFixed(1)+','+(B-s*S.pdf(k,n)).toFixed(1);return d};
S.zero=el('line',{x1:X(0),x2:X(0),y1:36,'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},svg);
// 場面1
var q=S.q=el('g',{},svg);S.zt=tx(q,X(0),28,'本当の効果 0','b');
S.row=el('g',{},q);for(i=0;i<10;i++)tx(S.row,8,56+17*i,'案'+(i+1),'s','start');
S.win=tx(q,0,0,'一番良い → 採用','D b','start');
S.ask=el('g',{},q);tx(S.ask,180,252,'何度もくり返したら、採用案の平均は？','b');tx(S.ask,180,280,'0のまま？　プラス？　マイナス？','');
// 場面2：積み上がる山
var c=S.c=el('g',{},svg);S.bars=[];
for(i=0;i<20;i++)S.bars.push(el('rect',{x:X(-1+.25*i)+.7,width:11.1,'class':'fd','fill-opacity':.5},c));
el('line',{x1:10,x2:350,y1:250,y2:250,'class':'li','stroke-width':1.5},c);
tx(c,8,28,'10案の推定値','A b','start');S.cnt=tx(c,352,28,'','b','end');
tx(c,X(0),270,'0','b');tx(c,X(0),288,'（本当の効果）','s');tx(c,352,270,'単位は標準誤差','s','end');tx(c,352,288,'10案は独立な正規分布','s','end');
S.ml=el('line',{y1:104,y2:250,'class':'ld','stroke-width':3},c);S.mt=tx(c,0,118,'','D h','start');
S.dots=[];for(i=0;i<10;i++)S.dots.push(el('circle',{r:5.5,'class':'fa'},svg));
S.fall=el('circle',{r:6.5,'class':'fd'},svg);
// 場面3・5：最大値の密度
var g=S.d=el('g',{},svg);
S.neg=el('path',{'class':'fd','fill-opacity':.45},g);S.fill=el('path',{'class':'fd','fill-opacity':.14},g);
el('path',{d:S.area(1,216,205,2.9),'class':'la',fill:'none','stroke-width':2,'stroke-dasharray':'5 4'},g);
S.cv=el('path',{'class':'ld',fill:'none','stroke-width':3.5},g);
el('line',{x1:10,x2:350,y1:216,y2:216,'class':'li','stroke-width':1.5},g);
S.dm=el('line',{y2:216,'class':'ld','stroke-width':2.5},g);
S.top=el('g',{},g);S.nt=tx(S.top,8,30,'','b','start');S.nd=[];for(i=0;i<10;i++)S.nd.push(el('circle',{cx:112+19*i,cy:25,r:6.5,'class':'fa'},S.top));
S.tk=[1,2,10].map(function(n){var k=el('g',{},g),m=S.mean(n);tx(k,X(m),234,n+'案','s');tx(k,X(m),251,n===1?'0':m.toFixed(2),'D b');return k});
S.p=tx(S.top,180,284,'','b');
S.end=el('g',{},g);S.ar=H.arrow(S.end,'d');tx(S.end,X(.77),48,'上振れ','D b');tx(S.end,X(1.54)+8,62,'1.54','D h','start');tx(S.end,X(1.54)+56,61,'×標準誤差','s','start');
tx(S.end,8,150,'1案ずつ','A b','start');tx(S.end,X(2.35),130,'10案の最大値','D b','start');
tx(S.end,180,282,'最大値の分布関数 ＝ F(x)¹⁰','b');
// 場面4：勝者を測り直す（最大値と正規分布の分位点を30個ずつ）
var w=S.w=el('g',{},svg);S.Y=function(v){return 186-41*v};
var Q=function(p,n){for(var k=1;k<160;k++){var u=Math.pow(S.g[k][2],n);if(u>=p){var l=Math.pow(S.g[k-1][2],n);return S.g[k-1][0]+h*(p-l)/(u-l)}}return 4};
el('line',{x1:8,x2:352,y1:S.Y(0),y2:S.Y(0),'class':'li','stroke-width':1.5,'stroke-dasharray':'4 4'},w);
tx(w,8,S.Y(0)+20,'本当の効果 0','s','start');
tx(w,118,26,'採用したときの値','D b');S.rt=tx(w,262,26,'同じ案を測り直す','B b');
S.pr=[];for(i=0;i<30;i++){var o={a:Q((i+.5)/30,10),b:Q(((i*11+4)%30+.5)/30,1)};
o.l=el('line',{x1:118,y1:S.Y(o.a),'class':'li','stroke-opacity':.3,'stroke-width':1},w);
el('circle',{cx:118,cy:S.Y(o.a),r:4,'class':'fd','fill-opacity':.5},w);o.c=el('circle',{r:4,'class':'fb','fill-opacity':.5},w);S.pr.push(o)}
S.wm=H.arrow(w,'d');tx(w,104,S.Y(1.54)+5,'平均 1.54','D b','end');S.w0=tx(w,276,S.Y(0)-10,'平均 0','B b','start');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,i,k;
var on3=s(t,15.3,15.9)*(1-s(t,22.3,22.7))+s(t,29.4,30);
op(S.q,1-s(t,5.3,5.7));op(S.row,1-s(t,5.2,5.5));op(S.win,s(t,2.8,3.3));op(S.ask,s(t,3.5,4.1));
op(S.c,H.io(t,5.9,6.4,14.9,15.3));op(S.d,on3);op(S.w,H.io(t,22.7,23.2,28.9,29.3));
op(S.zero,(1-s(t,22.3,22.7))+s(t,29.4,30));S.zero.setAttribute('y2',212+(t>5.4?38*s(t,5.5,6.2):0)-(t>15?34*s(t,15,15.3):0));
// 何回目か：最初の5回はゆっくり、あとは一気に
var T0=6.4,P=.75,u=(t-T0)/P,idx=Math.max(0,Math.min(4,Math.floor(u))),f=u<0?0:Math.min(1,u-idx),n;
if(u<5)n=idx+(f>=.95?1:0);else n=Math.min(1000,Math.round(5+995*Math.pow(s(t,T0+5*P,13.6),2.2)));
var cur=u<5?idx:t>=13.6?999:Math.min(999,5+Math.floor((t-T0)*6)*7%900);
// 10個の点：場面1は案ごとの行、場面2は1列に集まる
var e=s(t,1.4,2.4),col=s(t,5.4,6.1),D=S.R[cur],best=D.indexOf(S.M[cur]),hi=t<T0?s(t,2.5,2.9):1;
S.dots.forEach(function(c,i){c.setAttribute('cx',X(D[i]*(cur?1:e)));c.setAttribute('cy',(51+17*i)*(1-col)+54*col);
c.setAttribute('class',i===best&&hi>.5?'fd':'fa');c.setAttribute('r',i===best?5.5+2*hi:5.5);
op(c,(i===best?1:1-.45*hi)*(1-s(t,14.9,15.3))*(u<5&&i===best&&f>.35?.25:1))});
var b0=S.R[0].indexOf(S.M[0]);S.win.setAttribute('x',X(S.M[0])+13);S.win.setAttribute('y',56+17*b0);
var ct=[],mx=1;for(i=0;i<20;i++)ct.push(0);for(i=0;i<n;i++)mx=Math.max(mx,++ct[S.bin[i]]);
var U=Math.min(12,128/mx);S.bars.forEach(function(b,i){var v=U*ct[i];b.setAttribute('height',v.toFixed(1));b.setAttribute('y',(250-v).toFixed(1))});
var fy=s(f,.35,.95);S.fall.setAttribute('cx',X(S.M[idx]));S.fall.setAttribute('cy',54+(244-U*ct[S.bin[idx]]-54)*fy);
op(S.fall,u>0&&u<5&&f>.35&&f<.95?1:0);
S.cnt.textContent=(n||1)+'回';var m=n?S.cum[n]/n:0;
S.ml.setAttribute('x1',X(m));S.ml.setAttribute('x2',X(m));S.mt.setAttribute('x',X(m)+9);S.mt.textContent='平均 '+m.toFixed(2);
k=s(t,T0+2*P,T0+2.6*P);op(S.ml,k);op(S.mt,k);
// 案の数 1→2→10
var N=t>28?10:1+s(t,16.6,17.4)+8*s(t,18.4,20.6),M=S.mean(N),r=Math.round(N),B=216,h=205;
var d=S.area(N,B,h,4);S.cv.setAttribute('d',d);S.fill.setAttribute('d',d+'L'+X(3.9)+','+B+'L'+X(-2.8)+','+B+'z');
S.neg.setAttribute('d',S.area(N,B,h,0)+'L'+X(0)+','+B+'L'+X(-2.8)+','+B+'z');op(S.neg,t>28?0:1);
S.dm.setAttribute('x1',X(M));S.dm.setAttribute('x2',X(M));S.dm.setAttribute('y1',t>28?60:B-h*.72);
S.nt.textContent='案の数 '+r;S.nd.forEach(function(c,i){op(c,.15+.85*Math.max(0,Math.min(1,N-i)))});
op(S.top,t>28?0:1);op(S.end,s(t,29.9,30.5));
[[16,16.4],[17.3,17.7],[20.5,20.9]].forEach(function(a,i){op(S.tk[i],s(t,a[0],a[1])*(t>28&&i===1?0:1))});
var p=100*Math.pow(.5,N);S.p.textContent='全部が0以下になる確率 '+(p<10?p.toFixed(1):Math.round(p))+'%';
S.ar.set(X(0),60,X(0)+(X(M)-X(0))*s(t,30.3,31.2),60);
// 測り直し
S.pr.forEach(function(o,i){var z=s(t,24.4+.03*i,25.4+.03*i),x=118+144*z,y=S.Y(o.a+(o.b-o.a)*z);o.l.setAttribute('x2',x);o.l.setAttribute('y2',y);o.c.setAttribute('cx',x);o.c.setAttribute('cy',y);op(o.c,z>0?1:0)});
op(S.rt,s(t,24.1,24.6));var z=s(t,26.2,27.2);S.wm.set(118,S.Y(1.54),118+144*z,S.Y(1.54*(1-z)));op(S.w0,s(t,27.1,27.5))}});
/* aria: 約31秒のアニメーション。5件の待ち時間の平均を曲線 1/x に通して推定値にすると、平均の値は1を中心に左右へぶれるのに、推定値は上にだけ大きく伸び、平均は1ではなく1.25になる。データが多いほど偏りは小さく、n を n−1 に変えると消える。 */
Teaser.start({day:17,bounds:[0,5.4,15.5,22.5,29.5,34],gate:5,
captions:[
'待ち時間5件から、<span class="D">λ＝1時間あたりの件数</span>を「件数÷合計」で推定。平均すると、真の値に当たる？',
'<span class="A">待ち時間の平均</span>は1を中心にぶれる。逆数にした<span class="D">推定値</span>の平均は、1ではなく<b>1.25</b>。',
'横に<span class="A">同じ幅</span>だけぶれても、縦は上に大きく、下に小さい。だから平均は<span class="D">上に偏る</span>。',
'「1時間に何件」に直す指標は、<b>少数データほど</b><span class="D">多めに出る</span>。n を <span class="B">n−1</span> に変えれば、偏りは消える。',
'<span class="A">平均</span>の逆数と、<span class="D">逆数の平均</span>は違う。1/x の曲がりが、推定値を上に偏らせる。'],
build:function(svg,H){
var S={},el=H.el,tx=H.tx,i,j,X=S.X=function(v){return 104+92*v},Y=S.Y=function(v){return 250-70*v};
// 5件の待ち時間（真の λ=1）を1000組
var r=H.rng(3073);S.a=[];S.w=[];S.ca=[0];S.ce=[0];
for(i=0;i<1000;i++){var z=0,w=[];for(j=0;j<5;j++){var e=-Math.log(1-r());w.push(e);z+=e}S.w.push(w);S.a.push(z/5);S.ca.push(S.ca[i]+z/5);S.ce.push(S.ce[i]+5/z)}
// 場面1：3組の例
var q=S.q=el('g',{},svg);tx(q,14,28,'真の値 λ＝1（平均1時間に1件）','b','start');
S.ex=[0,1,2].map(function(k){var g=el('g',{},q),y=78+58*k,x=14,o={g:g,m:[]};
o.l=el('line',{x1:14,x2:14,y1:y,y2:y,'class':'la','stroke-width':3},g);o.y=y;
S.w[k].forEach(function(v){x+=28*v;o.m.push([x,el('circle',{cx:x,cy:y,r:5.5,'class':'fa'},g)])});o.x=x;
o.t=tx(g,14,y-14,'合計 '+(5*S.a[k]).toFixed(2)+'時間','A','start');o.e=tx(g,346,y+7,(1/S.a[k]).toFixed(2),'D h','end');o.f=tx(g,346,y-15,'5÷'+(5*S.a[k]).toFixed(2),'s','end');return o});
S.ask=el('g',{},q);tx(S.ask,180,250,'推定値を何度も出して平均したら？','b');tx(S.ask,180,278,'ちょうど1？　高め？　低め？','');
// 場面2・3・5：曲線 1/x に通す
var g=S.g=el('g',{},svg);
S.hb=el('g',{},g);S.bx=[];S.by=[];
for(i=0;i<26;i++)S.bx.push(el('rect',{x:X(.1*i)+.6,width:8,'class':'fa','fill-opacity':.45},S.hb));
for(i=0;i<31;i++)S.by.push(el('rect',{y:Y(.1*i+.1)+.5,height:6,'class':'fd','fill-opacity':.5},S.hb));
el('path',{d:'M104,30V250H350','class':'li',fill:'none','stroke-width':1.5},g);
el('path',{d:H.curve(function(x){return Y(92/(x-104))},X(1/3.1),X(2.65)),'class':'li',fill:'none','stroke-width':3},g);
S.cl=tx(g,X(.62),Y(2.35),'推定値 ＝ 1 ÷ 平均','b','start');
S.one=el('path',{d:'M'+X(1)+',250V'+Y(1)+'M104,'+Y(1)+'H350','class':'li',fill:'none','stroke-width':1.5,'stroke-dasharray':'4 4'},g);
S.t1=tx(g,350,Y(1)+19,'真の値 1','b','end');
S.xa=tx(g,X(1),272,'','A b');S.xs=tx(g,350,290,'5件の待ち時間の平均（時間）','s','end');
S.cnt=tx(g,350,30,'','b','end');
S.ml=el('line',{x1:18,x2:350,'class':'ld','stroke-width':3},g);S.mt=tx(g,350,0,'','D h','end');
S.tr=el('path',{'class':'ld',fill:'none','stroke-width':2,'stroke-dasharray':'3 4'},g);S.pt=el('circle',{r:6.5},g);
// 場面3：左右に同じだけぶれる
var v=S.v=el('g',{},g);S.gd=el('path',{'class':'li',fill:'none','stroke-width':1.2,'stroke-dasharray':'3 4'},v);S.ch=el('line',{'class':'ld','stroke-width':2},v);
S.al=H.arrow(v,'a');S.ar=H.arrow(v,'a');S.up=H.arrow(v,'d');S.dn=H.arrow(v,'d');
S.pL=el('circle',{r:6,'class':'fd'},v);S.pR=el('circle',{r:6,'class':'fd'},v);S.mid=el('circle',{r:6,cx:X(1),'class':'fd'},v);
S.vt=[tx(v,X(.72),272,'−0.5','A b'),tx(v,X(1.28),272,'＋0.5','A b'),tx(v,78,Y(1.5)+6,'＋1.00','D h','end'),tx(v,78,Y(.8)+4,'−0.33','D b','end')];
S.md=el('g',{},v);tx(S.md,X(1)+14,Y(4/3)-6,'2点の平均 1.33','D b','start');
// 場面5
S.end=el('g',{},g);var G=function(x){return x<=0?0:Math.pow(5,5)/24*Math.pow(x,4)*Math.exp(-5*x)},d='M104,250',p;
for(i=0;i<=52;i++)d+='L'+X(.05*i).toFixed(1)+','+(250-38*G(.05*i)).toFixed(1);el('path',{d:d+'V250z','class':'fa la','fill-opacity':.2,'stroke-width':2},S.end);
d='M104,250';for(i=1;i<=62;i++){p=.05*i;d+='L'+(104-88*G(1/p)/p/p).toFixed(1)+','+Y(p).toFixed(1)}el('path',{d:d+'H104z','class':'fd ld','fill-opacity':.2,'stroke-width':2},S.end);
tx(S.end,X(1),272,'平均 1','A b');tx(S.end,180,293,'逆数の平均 1.25 ＞ 平均の逆数 1','b');
// 場面4：1時間あたり件数（真の値は6件、データ n 件なら平均 6n/(n−1)）
var c=S.c=el('g',{},svg),Q=S.Q=function(x){return 244-19*x};
tx(c,8,28,'平均10分の作業を「1時間に何件」に直す','b','start');
S.bar=[3,5,10,30].map(function(n,i){var x=74+76*i,E=6*n/(n-1),o={E:E,n:n};
el('rect',{x:x-23,y:Q(6),width:46,height:114,style:'fill:var(--line)'},c);
o.r=el('rect',{x:x-23,width:46,'class':'fd','fill-opacity':.55},c);o.t=tx(c,x,0,'','D b');tx(c,x,263,n+'件',i===1?'b':'');return o});
el('line',{x1:8,x2:352,y1:244,y2:244,'class':'li','stroke-width':1.5},c);
S.tl=el('line',{x1:8,x2:352,y1:Q(6),y2:Q(6),'class':'li','stroke-width':2,'stroke-dasharray':'4 4'},c);
S.tb=el('line',{y1:Q(6),y2:Q(6),x1:8,'class':'lb','stroke-width':4},c);
S.tt=tx(c,352,58,'時間は指数分布、本当は6件','s','end');
S.n0=tx(c,180,290,'推定値の平均：n ÷ 合計時間','D b');S.n1=tx(c,180,290,'推定値の平均：(n−1) ÷ 合計時間','B b');
return S},
render:function(S,t,H){var s=H.seg,op=H.op,X=S.X,Y=S.Y,i,k;
var fin=t>28,on5=s(t,29.9,30.4);
op(S.q,1-s(t,5.3,5.7));op(S.g,H.io(t,5.7,6.3,22.3,22.7)+on5);op(S.c,H.io(t,22.7,23.2,29.4,29.8));
S.ex.forEach(function(o,k){var a=.4+.9*k,z=s(t,a,a+.9),x=14+(o.x-14)*z;o.l.setAttribute('x2',x);o.m.forEach(function(m){op(m[1],x>=m[0]-.5?1:0)});op(o.g,s(t,a-.3,a));op(o.t,s(z,.8,1));k=s(t,a+.9,a+1.3);op(o.e,k);op(o.f,k)});
op(S.ask,s(t,3.6,4.2));
// 1組ずつ曲線に通す。最初の5組はゆっくり
var T0=6.4,P=.95,u=(t-T0)/P,idx=Math.max(0,Math.min(4,Math.floor(u))),f=u<0?0:Math.min(1,u-idx),n;
if(u<5)n=idx+(f>=.9?1:0);else n=Math.min(1000,Math.round(5+995*Math.pow(s(t,T0+5*P,14.3),2.2)));
var bx=[],by=[],mx=1,my=1;for(i=0;i<26;i++)bx.push(0);for(i=0;i<31;i++)by.push(0);
for(i=0;i<n;i++){k=Math.floor(S.a[i]*10);if(k<26)mx=Math.max(mx,++bx[k]);k=Math.floor(10/S.a[i]);if(k<31)my=Math.max(my,++by[k])}
var ux=Math.min(9,38/mx),uy=Math.min(12,80/my);
S.bx.forEach(function(b,i){b.setAttribute('height',(ux*bx[i]).toFixed(1));b.setAttribute('y',(250-ux*bx[i]).toFixed(1))});
S.by.forEach(function(b,i){b.setAttribute('width',(uy*by[i]).toFixed(1));b.setAttribute('x',(104-uy*by[i]).toFixed(1))});
var a=S.a[idx],x0=X(a),y1=Y(1/a),p1=s(f,.05,.45),p2=s(f,.45,.9),px=x0+(104-x0)*p2,py=250+(y1-250)*p1,go=u>0&&u<5&&f<.93?1:0;
S.pt.setAttribute('cx',px);S.pt.setAttribute('cy',py);S.pt.setAttribute('class',p1<1?'fa':'fd');op(S.pt,go);
S.tr.setAttribute('d','M'+x0+',250V'+py+'H'+px);op(S.tr,go);
var h=1-s(t,15.4,15.9),m2=s(t,T0+5*P,T0+5*P+.5);
op(S.hb,h);S.cnt.textContent=(n||1)+'組';op(S.cnt,h);
var ma=n?S.ca[n]/n:1,me=fin?1.25:n?S.ce[n]/n:1;S.xa.textContent='平均 '+ma.toFixed(2);op(S.xa,m2*h);op(S.xs,h);
S.ml.setAttribute('y1',Y(me));S.ml.setAttribute('y2',Y(me));S.mt.setAttribute('y',Y(me)-8);S.mt.textContent='平均 '+me.toFixed(2);
k=fin?on5:m2*h;op(S.ml,k);op(S.mt,k);op(S.t1,s(t,6,6.4));
// 同じ幅のぶれ
var d=.5*s(t,16.6,18.6),L=1/(1-d),R=1/(1+d);op(S.v,fin?0:s(t,15.9,16.4));
S.pL.setAttribute('cx',X(1-d));S.pL.setAttribute('cy',Y(L));S.pR.setAttribute('cx',X(1+d));S.pR.setAttribute('cy',Y(R));
S.al.set(X(1),250,X(1-d),250);S.ar.set(X(1),250,X(1+d),250);S.up.set(96,Y(1),96,Y(L));S.dn.set(96,Y(1),96,Y(R));
S.gd.setAttribute('d','M'+X(1-d)+',250V'+Y(L)+'H104M'+X(1+d)+',250V'+Y(R)+'H104');
S.vt.forEach(function(e){op(e,s(t,18.5,19))});
k=s(t,19.4,20.2);S.ch.setAttribute('x1',X(1-d));S.ch.setAttribute('y1',Y(L));S.ch.setAttribute('x2',X(1-d)+(X(1+d)-X(1-d))*k);S.ch.setAttribute('y2',Y(L)+(Y(R)-Y(L))*k);op(S.ch,k>0?1:0);
S.mid.setAttribute('cy',Y((L+R)/2));op(S.mid,s(t,20.1,20.5));op(S.md,s(t,20.2,20.7));
op(S.end,on5);
// 件数ごとの偏りと補正
var z=s(t,26,27.2);S.bar.forEach(function(o,i){var g=s(t,23.3+.35*i,24+.35*i),e=(o.E-6)*g*(1-z),y=S.Q(6+e);
o.r.setAttribute('y',y);o.r.setAttribute('height',S.Q(6)-y);o.t.setAttribute('y',y-9);o.t.textContent=(6+e).toFixed(1);o.t.setAttribute('class',z>.9?'B b':'D b');op(o.t,g)});
S.tb.setAttribute('x2',8+344*z);op(S.tb,z>0?1:0);op(S.n0,s(t,23.4,24)*(1-s(t,25.7,26)));op(S.n1,s(t,26,26.5))}});
