// Sol vivant, jour et nuit
/* ---------- planète : chaque case passe de rouge (0) à réchauffée (1), humide (2), herbe (3), buissons (4), sans jamais reculer ---------- */
let LV={all:0,air:0,temp:0,wet:0,green:0,veg:0,fit:0},LAND=1,gacc=0,dirty=true;
const range=b=>(B[b.t].heat||B[b.t].grow||[])[b.l]||0;
const zone=(b,q,fn)=>{const m=Math.ceil(q);for(let y=b.y-m;y<=b.y+m;y++)for(let x=b.x-m;x<=b.x+m;x++)if(inside(x,y)&&!isBase(x,y)&&Math.hypot(x-b.x,y-b.y)<=q)fn(key(x,y))};
function survey(){let t=0,w=0,v=0,f=0;LAND=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(inside(x,y)&&!isBase(x,y)){LAND++;const k=key(x,y),q=S.soil[k];if(q>=1)t++;if(q>=2)w++;if(q>=3){v++;if(S.sick[k]<.5)f++}}
  const c=n=>n/LAND*100;LV={air:S.air,temp:c(t),wet:c(w),green:c(v),veg:v,fit:f};LV.all=(LV.air+LV.temp+LV.wet+LV.green)/4}
/* l'herbe adulte avance d'elle-même, case par case, à partir des zones entretenues, sans jamais s'arrêter : plus l'air est bon et plus elle en est proche, plus elle va vite */
function wild(own){const d=new Int8Array(N*N),far=40;let q=[];for(let k=0;k<N*N;k++)if(own(k))q.push(k);const home=new Set(q);
  for(let n=1;n<=far;n++){const z=[];for(const k of q)for(const[a,b]of NEAR){const x=k%N+a,y=(k/N|0)+b;if(!inside(x,y)||isBase(x,y))continue;const m=key(x,y);if(d[m]||home.has(m))continue;d[m]=n;z.push(m)}q=z}return d}
/* forêt : la scierie coupe l'arbre le plus proche, qui repousse ; S.cut garde la pousse (0 à 1) des arbres coupés */
let FELL=[];const treeUp=k=>S.cut[k]===undefined&&!at(k%N,k/N|0);
const trees=b=>S.wide?FOR.filter(k=>treeUp(k)&&Math.hypot(k%N-b.x,(k/N|0)-b.y)<=B.saw.cut):[];
function fell(b){const k=trees(b).sort((p,q)=>Math.hypot(p%N-b.x,(p/N|0)-b.y)-Math.hypot(q%N-b.x,(q/N|0)-b.y))[0];if(k!==undefined){S.cut[k]=0;FELL.push({k,t:0})}}
const regrow=dt=>{for(const k in S.cut)if((S.cut[k]+=dt/TREE.grow)>=1)delete S.cut[k]};
/* le village : le terrain s'élargit sous les yeux du joueur */
let GROW=null;
function widen(){S.wide=true;RAY=RAYS[1];for(let k=0;k<N*N;k++)if(inside(k%N,k/N|0)&&far_(k%N,k/N|0)>RAYS[0])S.soil[k]=Math.max(S.soil[k],4.4);makeWild();survey();paintLife();ROADS=null;GROW={t:0};son('chapitre');toast('Le terrain s’agrandit : une forêt, une rivière et un lac !')}
let SPROUT=[]; // cases qui viennent de verdir : quelques feuilles s'envolent
function bloom(dt){
  const hot=new Set(),hotOk=new Set(),wet=new Set(),wetOk=new Set();
  for(const b of S.b){const q=range(b);if(!q)continue;const h=!!B[b.t].heat,up=linked(b)&&(h||S.water>0),ok=up&&F.pw>=LIFE.run;
    if(up)b.g=Math.min(q,(b.g??.8)+dt*half(b)*LIFE.reach*F.pw*(h?1:ROBOT+(1-ROBOT)*(b.w||0)));
    if(up){zone(b,b.g||.8,k=>{(h?hot:wet).add(k);if(ok)(h?hotOk:wetOk).add(k)});if(!h)zone(b,Math.min(LIFE.nest,b.g||.8),k=>{hot.add(k);if(ok)hotOk.add(k)})}}
  const near=wild(k=>hot.has(k)&&wet.has(k)),well=S.rained||F.pw>=LIFE.run&&S.water>0,lush=k=>S.soil[k]>=3.6&&S.sick[k]<.5;
  for(let k=0;k<N*N;k++){let q=S.soil[k];const o=q,i=S.sick[k];
    const own=hot.has(k)&&wet.has(k),free=!own&&near[k]>0;
    if(hot.has(k)&&q<1)q=Math.min(1,q+dt/LIFE.warm);
    else if(own&&q>=1&&q<4)q=Math.min(4,q+dt/(q<2?LIFE.wet:q<3?LIFE.grass:LIFE.bush));
    else if(free&&well&&q<3&&NEAR.some(([a,b])=>{const x=k%N+a,y=(k/N|0)+b;return inside(x,y)&&!isBase(x,y)&&lush(key(x,y))}))q=Math.min(3,q+dt/(LIFE.wild*(1+LIFE.slow*(near[k]-1))*(1.5-S.air/100)));
    else if(free&&well&&q>=3&&q<4)q=Math.min(4,q+dt/LIFE.bush);
    if(q>=4&&q<6&&i<.3&&(own||free))q=Math.min(6,q+dt/(q<5?LIFE.flower:LIFE.tree));
    let j=i;if(q>2)j=S.rained||hotOk.has(k)&&wetOk.has(k)||free&&well?Math.max(0,i-dt/LIFE.heal):Math.min(1,i+dt/LIFE.sick);
    if(o<3&&q>=3&&SPROUT.length<14)SPROUT.push({x:k%N,y:k/N|0});
    if(q!==o||j!==i){S.soil[k]=Math.round(q*1e3)/1e3;S.sick[k]=Math.round(j*1e3)/1e3;dirty=true}}
  survey();if(!S.melt&&S.b.some(worn)){S.melt=1;toast('La glace fond : vos foreuses peuvent devenir des pompes.')}}
const ease=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
const night=()=>{const q=S.clock%DAY.len;return ease(DAY.dusk,DAY.night,q)*(1-ease(DAY.dawn,DAY.len,q))}; // 0 : plein jour, 1 : pleine nuit
