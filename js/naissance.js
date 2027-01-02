// Naissances : une fois les casques enlevés, les habitants prennent confiance et fondent des familles
/* S.trust : jours de confiance accumulés ; S.belly : la naissance à venir {p: parents, h: leur logement, ph: 1 quand la fenêtre s'est allumée} */
let BIRTH=null,bacc=0; // la scène en cours : {k:'night'|'day', t}
const babe=f=>!!f.kid&&f.age<BIRTHS.baby, small=f=>!!f.kid&&f.age<BIRTHS.child;
const tall=f=>!f.kid?1:f.age<BIRTHS.child?.5+.06*(f.age-BIRTHS.baby):Math.min(.88,.68+.025*(f.age-BIRTHS.child)); // taille d'un enfant selon son âge
const pusher=k=>{const l=S.folk.filter(f=>k.par?.includes(f.id));return l.find(f=>!f.ill)||l[0]||S.folk[0]}; // le parent qui promène le bébé
const carried=f=>S.kids.find(k=>k.id===f.pram);
const childrenOf=f=>all().filter(k=>k.par?.includes(f.id)).map(k=>k.name);
const parents=()=>S.belly?S.belly.p.map(id=>S.folk.find(f=>f.id===id)):[];
const both=()=>parents().map(f=>f.name).join(' et ');
function couple(){ // deux habitants du même logement, sans enfant, qui se sentent bien
  const l=S.folk.filter(f=>f.h&&!f.ill&&!f.pram&&mood(f)>=0&&!f.par&&f.act!=='exit');for(const pass of[1,0])for(const a of l){if(pass&&childrenOf(a).length)continue;const b=l.find(b=>b.id>a.id&&b.h[0]===a.h[0]&&b.h[1]===a.h[1]&&!(pass&&childrenOf(b).length));if(b)return{p:[a.id,b.id],h:a.h,ph:0}}return null}
const serene=()=>S.free&&S.water>0&&S.food>0&&F.pw>=LIFE.run&&S.folk.length>1&&S.folk.filter(f=>mood(f)<0).length<S.folk.length/4;
const calm=()=>!SCENE&&!RAIN&&!GROW&&!S.ev&&!S.bus&&S.ship===null&&!mode&&!space&&!naming&&!VUE&&!FETE;
function grow(dt){ // une fois par seconde : les enfants grandissent, la confiance s'installe
  const d=dt/DAY.len;for(const f of S.folk)f.pram=0;
  for(const k of[...S.kids]){const was=k.age??=BIRTHS.child+k.id%4;k.age+=d;const past=v=>was<v&&k.age>=v;
    if(babe(k)){const f=pusher(k);if(f)f.pram=k.id;continue}
    if(past(BIRTHS.baby)){k.act='look';k.w=2;son('etape');toast(`${k.name} fait ses premiers pas !`)}
    if(past(BIRTHS.child)&&k.first&&has('school')()[0]){son('etape');toast(`${k.name} entre à l’école !`)}
    if(k.age>=BIRTHS.adult&&F.home>S.pop&&!['exit','go','hush'].includes(k.act)){ // adulte : il lui faut une place pour vivre
      S.kids=S.kids.filter(q=>q!==k);delete k.kid;k.m=.8;if(has('school')()[0])k.ed=1;S.folk.unshift(k);if(S.folk.length>CROWD){const i=S.folk.findLastIndex(f=>!f.first&&!f.pram&&!f.par);S.folk.splice(i<0?S.folk.length-1:i,1)}S.pop++;k.act='look';k.w=1;staff();son('etape');toast(`${k.name} a grandi et cherche un métier.`)}}
  if(BIRTH?.pram!=null){const f=S.folk.find(f=>f.id===BIRTH.pram);if(f)f.pram=-1}
  if(S.belly){if(parents().some(f=>!f)||!at(...S.belly.h))S.belly=null;return} // un parent est parti : une autre famille prendra le relais
  if(!serene())return;S.trust+=d;
  if(S.trust<(S.born?BIRTHS.next:BIRTHS.first)||S.born&&(S.kids.length>=KIDS||F.home<=S.pop)||night()>.1)return;
  S.belly=couple();if(S.belly&&!S.born)toast(`${both()} attendent un bébé !`)}
function homeward(){for(const f of parents())if(f&&f.act!=='in'&&!(f.act==='go'&&f.next==='in')&&f.act!=='exit'&&f.act!=='build'){f.bed=S.belly.h;goTo(f,S.belly.h[0]+.5,S.belly.h[1]+1,'in',S.belly.h)}}
function meeting(h){ // où l'on se retrouve : la place si elle existe, sinon de l'herbe proche de la maison, bien en vue
  if(square())return spot();const c=spare(0,99).filter(([x,y])=>!(G[key(x,y)].w>.56&&S.soil[key(x,y)]>3.5)).map(([x,y])=>[Math.hypot(x-h[0],y-h[1])+(S.soil[key(x,y)]>=3?0:9)-NEAR.reduce((n,[i,j])=>n+(S.soil[key(x+i,y+j)]>=3?.7:0),0)+[[1,0],[0,1],[1,1],[2,1],[1,2]].reduce((n,[i,j])=>n+(block(x+i,y+j)?2:0),0),x,y]).sort((a,b)=>a[0]-b[0])[0];return c?[c[1]+.5,c[2]+.5]:[h[0]+.5,h[1]+1.1]}
function dawn(){ // au matin, les parents sortent avec le landau et les voisins viennent voir
  const[a,b]=parents(),c=meeting(S.belly.h),sq=square(),busy=['exit','hush','build','party'];
  for(const f of[a,b])if(f.act==='in'){f.x=S.belly.h[0]+.5;f.y=S.belly.h[1]+1.02}
  const near=[...S.folk.filter(f=>f!==a&&f!==b&&!f.ill&&!f.pram&&!busy.includes(f.act)).sort((p,q)=>Math.hypot(p.x-c[0],p.y-c[1])-Math.hypot(q.x-c[0],q.y-c[1])).slice(0,6),...S.kids.filter(k=>!babe(k)&&!busy.includes(k.act)).slice(0,2)];
  goTo(a,c[0],c[1],'hush');goTo(b,c[0]-.24,c[1]+.24,'hush');const o=[[.8,-.3],[-.3,.85],[-.8,.1],[.15,-.8],[-.6,-.5],[.5,-.65],[.95,.2],[.2,.95]]; // en cercle, sans cacher le landau
  near.forEach((f,i)=>{const p=sq?spot():[c[0]+o[i][0],c[1]+o[i][1]];goTo(f,...p,'hush')});
  BIRTH={k:'day',t:-18,pram:a.id,c,ids:[a.id,b.id,...near.map(f=>f.id)],name:person().name};a.pram=-1;FOLLOW={ids:[a.id,b.id],t:40,near:2.1};quit()}
function hatch(name,first){const[a,b]=parents(),k=Object.assign(person(),{kid:1,m:.95,age:0,par:[a.id,b.id],born:(S.clock/DAY.len|0)+1,civ:S.era>1?1:0,act:'in',w:1,x:a.x,y:a.y});if(name)k.name=name;if(first)k.first=1;S.kids.push(k);S.born++;S.belly=null;S.trust=0;return k}
function birth(dt){
  if((bacc+=dt)>=1){grow(bacc);bacc=0}
  if(BIRTH&&(RAIN&&!RAIN.soft||!S.belly&&BIRTH.t<0)){BIRTH=null;return}
  if(!S.belly&&!BIRTH)return;const q=S.clock%DAY.len;
  if(!BIRTH){const ph=S.belly.ph;
    if(!ph&&q>DAY.dusk&&q<DAY.dawn-12)homeward();
    if(!ph&&q>DAY.night+3&&q<DAY.dawn-12){if(S.born)S.belly.ph=1;else if(calm()){S.belly.ph=1;BIRTH={k:'night',t:0};son('fenetre');toast(`Une fenêtre s’allume chez ${both()}…`)}}
    else if(ph&&q<70&&night()<.12){if(S.born){const k=hatch();if(calm()){son('bienvenue');toast(`Bienvenue à ${k.name}, qui vient de naître !`)}}else if(calm())dawn()}
    return}
  const was=BIRTH.t;BIRTH.t+=dt;const past=v=>was<v&&BIRTH.t>=v;
  if(BIRTH.k==='night'){if(mode||space||sel||pt.size)BIRTH.own=1;if(!BIRTH.own){glide(...S.belly.h.map(v=>v+.5),1-Math.exp(-dt*1.6));if(cam.z<1.9)cam.z+=(1.9-cam.z)*(1-Math.exp(-dt))}if(BIRTH.t>7)BIRTH=null;return}
  if(BIRTH.t<0){const l=parents();if(l.every(f=>f?.act==='hush')||BIRTH.t>-.2){BIRTH.t=0;for(const f of l)if(f?.act==='go'){[f.x,f.y]=f.pts.at(-1);arrive(f)}for(const f of l){if(f)f.dir=1}}return}
  if(past(1.6)){quit();naming='bebe';son('berceuse');return}
  if(BIRTH.t>9){for(const f of all())if(BIRTH.ids.includes(f.id)&&(f.act==='hush'||f.act==='wave')){f.act='look';f.w=rnd(1,5)}BIRTH=null}}
function baptize(){if(naming!=='bebe')return;const v=($('pbebe')?.value||'').trim().slice(0,14)||BIRTH.name,k=hatch(v,1),[x,y]=BIRTH.c;naming=false;son('bienvenue');BIRTH.pram=null;const f=pusher(k);f.pram=k.id;
  for(const q of all())if(BIRTH.ids.includes(q.id)&&!k.par.includes(q.id)&&q.act==='hush'){q.act='wave';q.w=6}
  for(let i=0;i<3;i++)SPROUT.push({x:Math.floor(x)+(i%2),y:Math.floor(y)+(i>1?1:0)});FX.push({m:`Bienvenue, ${v} !`,x:x-.5,y:y-.5,col:'#ffd76a',t:0});toast(`${v} est le premier enfant né sur ${S.name} !`)}
