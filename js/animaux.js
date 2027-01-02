// Animaux : ils arrivent d'eux-mêmes quand la planète leur plaît, il n'y a rien à gérer
/* S.fauna garde le jour d'arrivée de chaque espèce ; les animaux eux-mêmes (ZOO) sont recréés à chaque ouverture */
let ZOO=[],zid=0,zacc=0,zhome={};
const cells=fn=>{const o=[];for(let k=0;k<N*N;k++){const x=k%N,y=k/N|0;if(inside(x,y)&&fn(k,x,y))o.push([x,y])}return o};
const leafyTree=k=>G[k].w>.86&&G[k].v>=.12&&!G[k].f&&!G[k].k&&S.soil[k]>=3.9;
const meadow=(x,y)=>!block(x,y)&&!G[key(x,y)].k&&!G[key(x,y)].f&&!pond(x,y);
const far=(x,y,d)=>S.b.every(b=>Math.hypot(b.x+dim(b.t)[0]/2-x-.5,b.y+dim(b.t)[1]/2-y-.5)>=d);
const HABITAT={ // cases où vit chaque espèce ; une espèce sans habitat n'est pas là
 papillon:()=>cells((k,x,y)=>{const b=at(x,y);return b?b.t==='garden':meadow(x,y)&&S.soil[k]>=4.08&&G[k].w>.12&&G[k].w<=.5}),
 oiseau:()=>cells((k,x,y)=>{const b=at(x,y);return b?!!roof(b):leafyTree(k)}),
 canard:()=>cells((k,x,y)=>!at(x,y)&&pond(x,y)&&!G[k].k||lakeIn(x,y)),
 lapin(){const l=cells((k,x,y)=>meadow(x,y)&&S.soil[k]>=3&&!leafyTree(k)),q=l.filter(([x,y])=>far(x,y,1.8));return q.length>4?q:l},
 poisson:()=>cells((k,x,y)=>lakeIn(x,y)),
 cerf(){const t=FOR.filter(k=>treeUp(k)),l=cells((k,x,y)=>meadow(x,y)&&far_(x,y)>RAYS[0]-1&&far(x,y,2.6)&&t.some(q=>Math.hypot(q%N-x,(q/N|0)-y)<2.3));return l.length>3?l:t.map(k=>[k%N,k/N|0]).filter(([x,y])=>inside(x,y)&&far(x,y,2))}};
const lakeMid=()=>polar(LAKE[0],LAKE[1]), lakeIn=(x,y)=>{if(!S.wide)return false;const[a,b]=lakeMid();return Math.hypot(x+.5-a,y+.5-b)<LAKE[2]-.9};
/* toits où un oiseau se pose : position dans la case et hauteur */
const roof=b=>b.site||!linked(b)?null:b.t==='module'&&b.l!==3?[[],[.5,.5,20],[.5,.5,33],0,[.34,.35,39]][b.l]:b.t==='school'?[.7,.33,b.l>1?38:27]:b.t==='bakery'?[.55,.39,29+b.l*3]:null;
const perchOf=([x,y])=>{const b=at(x,y),r=b&&roof(b),g=G[key(x,y)];return r?[x+r[0],y+r[1],r[2]]:[x+.35+g.v*.3,y+.58,27]};
const home1=(a,d=99)=>{const l=zhome[a.k]||[],q=l.filter(([x,y])=>Math.hypot(x+.5-a.x,y+.5-a.y)<d);return any(q.length?q:l)};
const settled=a=>(zhome[a.k]||[]).some(([x,y])=>x===a.c[0]&&y===a.c[1]);
function birthOf(k,first){const l=zhome[k],c=first?[...l].sort((p,q)=>far_(...p)-far_(...q))[0]:any(l),a={id:'z'+zid++,n:zid,k,c,x:c[0]+.5,y:c[1]+.5,z:0,w:rnd(1,4),dir:1,act:'rest',t:rnd(0,9)};
  if(k==='oiseau')[a.x,a.y,a.z]=perchOf(c);if(k==='poisson')a.j=rnd(4,16);ZOO.push(a);return a}
function census(){ // combien de chaque espèce, selon la place disponible
  for(const k in FAUNA){const l=zhome[k]=S.fauna[k]?HABITAT[k]():[],n=l.length?Math.min(FAUNA[k].max,Math.ceil(l.length/FAUNA[k].per)):0,now=ZOO.filter(a=>a.k===k);
    for(let i=now.length;i<n;i++)birthOf(k);if(now.length>n){const out=new Set(now.slice(n));ZOO=ZOO.filter(a=>!out.has(a))}}}
const quiet=()=>!mode&&!sel&&!space&&!SCENE&&!BIRTH&&!RAIN&&!GROW&&!S.ev&&!S.bus&&S.ship===null&&!FOLLOW&&night()<.1;
function welcome(){ // une nouvelle espèce arrive : un message, et la caméra la montre une fois
  if((S.zt-=1)>0||!quiet())return;
  const k=Object.keys(FAUNA).find(k=>!S.fauna[k]&&FAUNA[k].when()&&HABITAT[k]().length);if(!k)return;
  S.fauna[k]=(S.clock/DAY.len|0)+1;S.zt=FAUNE_GAP;zhome[k]=HABITAT[k]();const a=birthOf(k,1);census();FOLLOW={ids:[a.id],t:6,near:1.9};toast(FAUNA[k].hello);son(k)}
/* déplacements */
function trot(a,x,y,v){const n=steps(a.x,a.y,x,y),p=n.map(n=>[nx_(n),ny_(n)]);if(segs(n).some(wet)){a.w=1;return}a.v=v;a.d=0;a.pts=[[a.x,a.y],...p,[x,y]];a.act='go'}
const face=(a,x,y)=>{const s=(x-a.x)-(y-a.y);if(Math.abs(s)>.004)a.dir=Math.sign(s)};
function fly(a,to,c){a.c=c;a.from=[a.x,a.y,a.z];a.to=to;a.q=0;a.act='fly';a.T=Math.max(.8,Math.hypot(to[0]-a.x,to[1]-a.y)/2.4)}
function soar(a,dt){a.q=Math.min(1,a.q+dt/a.T);const k=a.q,[x,y,z]=a.from,[u,v,w]=a.to,X=x+(u-x)*k,Y=y+(v-y)*k;face(a,X,Y);a.x=X;a.y=Y;a.z=z+(w-z)*k+Math.sin(k*Math.PI)*Math.min(44,14+a.T*9);return k>=1}
const shy=(a,d)=>all().some(f=>f.act!=='in'&&f.act!=='exit'&&Math.hypot(f.x-a.x,f.y-a.y)<d);
const LIVE={
 papillon(a,dt){const rest=stay();a.v=Math.max(0,Math.min(1,(a.v??1)+(rest?-dt:dt)));if((a.w-=dt)<0||!settled(a)){a.c=home1(a,4)||a.c;a.w=rnd(4,9)}
  const t=a.t,x=a.c[0]+.5+Math.sin(t*.9+a.n)*.34,y=a.c[1]+.5+Math.cos(t*1.3+a.n*2)*.34,k=1-Math.exp(-dt*1.1);face(a,a.x+(x-a.x)*k,a.y+(y-a.y)*k);a.x+=(x-a.x)*k;a.y+=(y-a.y)*k;a.z=11+Math.sin(t*1.7+a.n)*5+Math.sin(t*5)*1.2},
 oiseau(a,dt){if(a.act==='fly'){if(soar(a,dt)){a.act='rest';a.w=S.ship!==null?0:rnd(4,14)*(night()>.5?4:1)}return}
  if((a.w-=dt)<0||!settled(a)||S.ship!==null&&S.ship<DOCK.end){const c=home1(a,S.ship!==null?99:7);if(c)fly(a,perchOf(c),c)}},
 canard(a,dt){if(a.act==='fly'){if(soar(a,dt)){a.act='rest';a.w=1;a.z=0}return}
  if(!settled(a)){const c=home1(a);if(c)fly(a,[c[0]+.5,c[1]+.5,0],c);return}
  swim(a,dt,.16,.22)},
 poisson(a,dt){swim(a,dt,.5,.5);if((a.j-=dt)<-.9)a.j=rnd(7,22)},
 lapin(a,dt){beast(a,dt,{run:1.9,walk:1.1,fear:.9,w:[1.5,6],near:3})},
 cerf(a,dt){beast(a,dt,{run:2.4,walk:.5,fear:2.3,w:[4,11],near:6})}};
function swim(a,dt,r,v){ // dans une mare on tourne en rond, sur le lac on va plus loin
  const big=lakeIn(...a.c);if(a.act!=='swim'){if((a.w-=dt)<0){const m=big?lakeMid():[a.c[0]+.5,a.c[1]+.5],q=Math.random()*6.28,R=(big?LAKE[2]-.75:r)*Math.sqrt(Math.random());a.to=[m[0]+Math.cos(q)*R,m[1]+Math.sin(q)*R];a.act='swim'}return}
  const d=Math.hypot(a.to[0]-a.x,a.to[1]-a.y),s=Math.min(d,(big?v*1.6:v*.6)*dt);if(d<.02){a.act='rest';a.w=rnd(1,5);return}const x=a.x+(a.to[0]-a.x)*s/d,y=a.y+(a.to[1]-a.y)*s/d;face(a,x,y);a.x=x;a.y=y;a.z=0}
function beast(a,dt,o){
  if((a.s=(a.s??0)-dt)<0){a.s=.5;const lost=block(Math.floor(a.x),Math.floor(a.y));if(lost||a.v!==o.run&&shy(a,o.fear)){const c=zhome[a.k].map(c=>[Math.min(...all().filter(f=>f.act!=='in').map(f=>Math.hypot(f.x-c[0]-.5,f.y-c[1]-.5)),6)-Math.abs(Math.hypot(c[0]-a.x,c[1]-a.y)-3),c]).sort((p,q)=>q[0]-p[0])[0]?.[1];if(c){a.c=c;trot(a,c[0]+rnd(.3,.7),c[1]+rnd(.3,.7),o.run);a.s=2}}}
  if(a.act==='go'){let d=a.d+=a.v*dt,i=1;for(;i<a.pts.length;i++){const[p,q]=[a.pts[i-1],a.pts[i]],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<l){const[x,y]=mix(p,q,d/l);face(a,x,y);a.x=x;a.y=y;return}d-=l}[a.x,a.y]=a.pts.at(-1);a.act='rest';a.v=0;a.w=rnd(...o.w)*(night()>.5?3:1);return}
  if((a.w-=dt)<0){const c=home1(a,o.near);a.w=2;if(c){a.c=c;trot(a,c[0]+rnd(.25,.75),c[1]+rnd(.25,.75),o.walk)}}}
function fauna(dt){if((zacc+=dt)>=1){zacc=0;welcome();census()}for(const a of ZOO){a.t+=dt;LIVE[a.k](a,dt)}}
const petDoing=a=>({papillon:()=>'butine les fleurs',oiseau:()=>a.act==='fly'?'vole au-dessus de la ville':night()>.5?'dort, la tête sous l’aile':at(...a.c)?'chante sur un toit':'chante dans un arbre',canard:()=>a.act==='fly'?'cherche une autre mare':a.act==='swim'?'nage tranquillement':'se repose sur l’eau',lapin:()=>a.act==='go'?(a.v>1.5?'file se cacher':'gambade dans l’herbe'):'grignote de l’herbe',poisson:()=>'nage dans le lac',cerf:()=>a.act==='go'?(a.v>1?'s’éloigne des habitants':'se promène près de la forêt'):'broute à l’orée de la forêt'}[a.k]());
