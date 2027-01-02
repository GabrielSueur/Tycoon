// Habitants, moral, bilan des ressources
/* ---------- colons : chacun a un prénom, un logement, un métier et des pauses ---------- */
const NAMES='Léa Noé Mila Sacha Inès Hugo Zoé Malik Jade Théo Lina Oscar Aya Louis Nour Jules Rose Adam Maya Gabin Alma Samir Iris Paul Lou Yanis Anna Ravi Eva Kenji Nina Tom Awa Victor Luna Diego Elsa Omar Chloé Marius Salomé Idris Emma Axel Manon Kofi Lucie Mateo'.split(' ');
const SUITS=['#e9c3b8','#b9d0e0','#cdc3de','#ead9b0','#e3c4d0','#bcd8cb'],TALL=.86; // combinaisons pâles, taille des colons
const SKINS=['#f0cdb0','#dba882','#b27b56','#7d5440'],HAIR=['#4a3630','#8a6448','#2b2528','#b9966a','#6d4a3c'];
let RAIN=null; // la pluie : {t} pour la grande scène, {soft} pour les averses d'après
const film=()=>!!RAIN&&!RAIN.soft&&RAIN.t<RAINT.card||!!FETE||S.expo?.st===0||S.tour!==null;
const RAINT={wide:3,close:10,drop:12.4,pour:14,wave:15,calm:33,card:44,end:56}; // moments de la scène (s)
let SCENE=null; // la scène du premier souffle
let FOLLOW=null;const rnd=(a,b)=>a+Math.random()*(b-a);
function person(){const id=S.nid++,used=new Set(all().map(f=>f.name)),free=NAMES.filter(n=>!used.has(n));
  return{id,name:free[Math.random()*free.length|0]||NAMES[id%NAMES.length],suit:id%SUITS.length,x:BX+1.5,y:BY+2.4,civ:S.era>1?1:0,act:'look',w:rnd(.5,3),dir:1}}
const same=(a,b)=>a&&b&&a[0]===b.x&&a[1]===b.y;
function settle(){ // accorde la liste des colons avec la population, les postes et les logements
  const n=Math.min(CROWD,S.pop);while(S.folk.length>n)S.folk.pop();while(S.folk.length<n)S.folk.push(person());
  const seat=new Map(),bed=new Map();
  for(const f of S.folk){const b=f.j&&at(...f.j),k=seat.get(b)||0;if(b&&linked(b)&&k<(b.w||0)){f.slot=k;seat.set(b,k+1)}else if(f.j){f.j=null;if(f.act==='work'){f.act='look';f.w=.5}}
    const h=f.h&&at(...f.h),m=bed.get(h)||0;if(h?.t==='module'&&linked(h)&&m<B.module.home[h.l])bed.set(h,m+1);else f.h=null}
  const jobs=S.b.filter(b=>b.w>0),beds=S.b.filter(b=>b.t==='module'&&linked(b));
  for(const f of S.folk){
    if(!f.j&&!f.ill){const b=jobs.find(b=>(seat.get(b)||0)<b.w);if(b){f.j=[b.x,b.y];f.slot=seat.get(b)||0;seat.set(b,f.slot+1);if(f.act==='look'||f.act==='in')f.w=Math.min(f.w,1)}}
    if(!f.h){const b=beds.find(b=>(bed.get(b)||0)<B.module.home[b.l]);if(b){f.h=[b.x,b.y];bed.set(b,(bed.get(b)||0)+1)}}}}
const upset=()=>S.folk.length<S.pop||S.folk.some(f=>mood(f)<0); // seuls les malheureux partent
function leave(){let f=null;if(S.folk.length===S.pop){const l=S.folk.filter(f=>!f.first&&!f.pram);f=(l.length?l:S.folk).reduce((a,b)=>(b.m??.5)<=(a.m??.5)?b:a);S.folk=S.folk.filter(q=>q!==f)}S.pop--;staff();son('depart');return f?`Départ de ${f.name}`:'Un colon est parti'}
function goTo(f,x,y,next){ // marche jusqu'à un point en suivant les bords des cases, par les routes si possible
  const l=(f.id%3-1)*.06,m=(f.id%2-.5)*.08;f.next=next;f.d=0;f.pts=[[f.x,f.y],...steps(f.x,f.y,x,y).map(n=>[nx_(n)+l,ny_(n)+m]),[x,y]];f.act='go'}
const TIME={hush:[99,99],party:[99,99],build:[99,99],work:[16,26],in:[5,9],look:[4,7],chat:[5,8],wave:[2.4,3.2]};
function arrive(f){f.act=f.next==='hush'&&!SCENE&&!BIRTH?'look':f.next;f.pts=null;
  if(f.act==='chat'){const p=S.folk.find(p=>p.id===f.pal);if(p&&(p.act==='look'||p.act==='chat')&&Math.hypot(p.x-f.x,p.y-f.y)<1.2){f.w=rnd(...TIME.chat);p.act='chat';p.w=f.w;const d=Math.sign((p.x-p.y)-(f.x-f.y))||1;f.dir=d;p.dir=-d;return}f.act='look'}
  if(f.act==='work'||f.act==='build')f.dir=1;f.w=rnd(...(f.kid&&f.act==='look'?[.6,2.4]:TIME[f.act]||TIME.look))}
const owl=f=>f.id%5===0; // ceux qui veillent pour regarder les étoiles
const stay=()=>night()>.5||dust()>.5; // la nuit et pendant une tempête, on rentre
const agora=()=>{const q=S.clock%DAY.len;if(q<EVENING[0]||q>EVENING[1]||dust()>.3||S.ev?.k==='aurora')return null;const b=plaza();return square()&&all().filter(f=>{const[x,y]=f.pts?.at(-1)||[f.x,f.y];return onSquare(x,y)}).length<30?b:null};
const onSquare=(x,y)=>x>BX&&x<BX+4&&y>BY&&y<BY+2;
function spot(){const l=square();for(let i=0;i<40;i++){const x=rnd(.15,3.85),y=rnd(.15,1.88);if(SOLID(l).every(([a,b,r])=>Math.hypot(x-a,y-b)>r))return[BX+x,BY+y]}return[BX+2,BY+1.9]} // un endroit libre sur la place
const gala=l=>{for(const f of l){goTo(f,...spot(),'party')}};
let FEAST=0; // la caméra rejoint la place quand elle ouvre
function opening(){ // le village est né : tout le monde sort habillé et fait la fête sur la place
  S.era=2;for(const f of all())if(f.act!=='exit')f.civ=1;if(!S.ev){S.ev={k:'party',t:0,x:BX+2,y:BY+1,sq:1};gala(all().filter(f=>!f.ill&&!babe(f)&&!['exit','hush','build'].includes(f.act)).slice(-28))}FEAST=5;son('chapitre');toast(`${S.name} devient un village !`)} // la place, à l'heure où l'on s'y retrouve, tant qu'il y a de la place
function gather(f,b){ // le soir : on flâne et on discute sur la place
  const on=p=>onSquare(p.x,p.y),p=!f.kid&&on(f)&&S.folk.find(p=>p!==f&&p.act==='look'&&p.w>2&&on(p)&&Math.hypot(p.x-f.x,p.y-f.y)<1);
  if(p&&Math.random()<.5){f.pal=p.id;return goTo(f,p.x+(p.x>b.x+2?-.24:.24),p.y,'chat')}
  goTo(f,...spot(),'look')}
function kid(f){ // enfants : classe le matin, jeux au parc, puis dodo
  if(babe(f)){const p=pusher(f);f.act='in';f.w=1;if(p){f.x=p.x;f.y=p.y}return}
  const homes=S.b.filter(b=>b.t==='module'&&linked(b)),own=f.par&&S.folk.find(p=>f.par.includes(p.id)&&p.h)?.h,h=own&&at(...own)||homes[f.id%homes.length],sc=small(f)?[]:S.b.filter(b=>b.t==='school'&&linked(b)),c=sc[f.id%sc.length],inn=b=>{if(f.act==='in'&&same(f.bed,b)){f.w=rnd(3,6);return}f.bed=[b.x,b.y];goTo(f,b.x+.5,b.y+1,'in',[b.x,b.y])};
  const pz=agora();if(pz)return gather(f,pz);
  if(stay()){if(h)return inn(h);f.w=5;return}
  if(c&&S.clock%DAY.len<62)return inn(c);
  const pk=S.b.filter(b=>b.t==='park'&&linked(b)),q=pk[f.id%Math.max(1,pk.length)]||c||h;if(!q){f.w=3;return}
  if(q.t==='park')return goTo(f,q.x+rnd(.15,.85),q.y+rnd(.62,.95),'look',[q.x,q.y]);
  const n=NEAR.map(([i,j])=>[q.x+i,q.y+j]).filter(z=>!block(...z)),z=n[Math.random()*n.length|0];if(z)goTo(f,z[0]+rnd(.2,.8),z[1]+rnd(.2,.8),'look');else goTo(f,q.x+rnd(.1,.9),q.y+1.04,'look')}
function decide(f){if(f.kid)return kid(f);const was=f.act,b=f.j&&at(...f.j),h=f.h&&at(...f.h);
  if(f.ill){const c=S.b.filter(b=>b.t==='clinic'&&linked(b)).sort((p,q)=>Math.hypot(p.x-f.x,p.y-f.y)-Math.hypot(q.x-f.x,q.y-f.y))[0]||h;if(!c){f.act='look';f.w=5;return}if(was==='in'&&same(f.bed,c)){f.w=4;return}f.bed=[c.x,c.y];return goTo(f,c.x+.5,c.y+1,'in',[c.x,c.y])}
  if(S.ev?.k==='aurora'){if(was==='in'&&h&&f.id%3)return goTo(f,h.x+rnd(.1,.9),h.y+1.25,'look');f.w=was==='in'?6:Math.max(1,EVENTS.aurora-S.ev.t);if(was!=='in')f.act='look';return}
  if(dust()>.5&&h){if(was!=='in')return goTo(f,h.x+.5,h.y+1,'in',[h.x,h.y]);f.w=rnd(3,6);return}
  const pz=f.id%4&&agora();if(pz)return gather(f,pz);
  if(night()>.5&&h&&!owl(f)&&was!=='wave'){if(was!=='in')return goTo(f,h.x+.5,h.y+1,'in',[h.x,h.y]);f.w=rnd(4,10);return}
  if(night()>.5&&owl(f)&&was==='work'){f.act='look';f.w=.2;return}
  if(b&&!f.pram&&was!=='work'&&was!=='wave'&&!(night()>.5&&owl(f)))return goTo(f,b.x+.3+f.slot*.4,b.y+1.02,'work',[b.x,b.y]);
  if(h&&(was==='wave'||was!=='in'&&Math.random()<(f.pram?.1:.35)))return goTo(f,h.x+.5,h.y+1,'in',[h.x,h.y]);
  const pk=S.b.filter(b=>b.t==='park'&&linked(b)&&Math.hypot(b.x-f.x,b.y-f.y)<9);if(pk.length&&Math.random()<.4){const b=pk[Math.random()*pk.length|0];return goTo(f,b.x+rnd(.2,.8),b.y+rnd(.62,.92),'look',[b.x,b.y])}
  if(S.wide&&Math.random()<.3){const c=BANK.filter(([x,y])=>!block(x,y)&&Math.hypot(x-f.x,y-f.y)<8),q=c[Math.random()*c.length|0];if(q)return goTo(f,q[0]+rnd(.25,.75),q[1]+rnd(.25,.75),'look')} // au bord de l'eau
  const p=S.folk.find(p=>p!==f&&p.act==='look'&&p.w>2.5&&Math.hypot(p.x-f.x,p.y-f.y)<6);
  if(p&&Math.random()<.65){f.pal=p.id;const o=[[.3,-.3],[.3,0],[0,.3],[-.3,0],[0,-.3]].find(([i,j])=>!wall(p.x+i,p.y+j,p.x+i,p.y+j))||[.3,0];return goTo(f,p.x+o[0],p.y+o[1],'chat')}
  const c=[],X=Math.floor(f.x),Y=Math.floor(f.y);for(let y=Y-3;y<=Y+3;y++)for(let x=X-3;x<=X+3;x++)if(inside(x,y)){if(!block(x,y)&&!G[key(x,y)].k&&!pond(x,y)){c.push([x+rnd(.2,.8),y+rnd(.2,.8)]);if(S.soil[key(x,y)]>=3)c.push(c.at(-1),c.at(-1))}if(L.has(node(x,y)))c.push([x+rnd(-.05,.05),y+rnd(-.05,.05)])}
  const q=c[Math.random()*c.length|0];if(q)goTo(f,q[0],q[1],'look');else f.w=4}
const mood=f=>(f.m??.5)>=MOOD.happy?1:(f.m??.5)<=MOOD.sad?-1:0;
const leafy=f=>{const X=Math.floor(f.x),Y=Math.floor(f.y);for(let y=Y-1;y<=Y+1;y++)for(let x=X-1;x<=X+1;x++)if(inside(x,y)&&(S.soil[key(x,y)]>=3||at(x,y)?.t==='park'))return true;return false}; // sur l'herbe ou juste à côté
const cheer=(f,h)=>S.ev?.k==='aurora'?f.act==='look':S.ev?.k==='party'&&(f.act==='party'||h&&Math.hypot(h.x-S.ev.x,h.y-S.ev.y)<=4); // aurore ou fête
const all=()=>[...S.folk,...S.kids];
function fall(f){f.ill=1;f.pj=f.j;f.j=null;staff();if(f.act!=='go'||f.next!=='in')f.w=0;if(f.act==='go'){f.act='look';f.pts=null;f.w=0}if(f.act==='build'||f.act==='party')f.act='look'}
function nurse(dt){for(const f of S.folk)if(f.ill){const c=f.act==='in'&&f.bed&&at(...f.bed);f.ill=Math.max(0,f.ill-dt/(c?.t==='clinic'&&linked(c)?ILL.cure[c.l]:ILL.rest));if(!f.ill){f.pj=null;f.bed=null;if(f.act==='in')f.w=.3;staff()}}}
function feel(dt){ // moral : eau, nourriture, logement, verdure près du logement ou du travail
  for(const b of S.b){b.v=0;zone(b,MOOD.view,k=>{if(S.soil[k]>=3&&S.sick[k]<.5)b.v++});b.j=0;b.n=0;b.p=0;b.br=0;b.k=0;b.h=0;b.o=S.wide&&BANK.some(([x,y])=>Math.hypot(x-b.x,y-b.y)<2.6)?1:0}
  const joy=B.plaza.merry[square()];
  for(const p of S.b)if(p.t==='park'&&linked(p))for(const b of S.b)if(Math.hypot(b.x-p.x,b.y-p.y)<=B.park.joy[p.l])b.p=1;
  for(const p of S.b)if(p.t==='bakery'&&linked(p)&&F.pw>.5)for(const b of S.b)if(Math.hypot(b.x-p.x,b.y-p.y)<=B.bakery.bread[p.l])b.br=1;
  for(const p of S.b){const d=B[p.t],q=(d.learn||d.care)?.[p.l];if(!q||!linked(p))continue;const e=half(p)*F.pw*(ROBOT+(1-ROBOT)*(p.w||0));for(const b of S.b)if(Math.hypot(b.x-p.x,b.y-p.y)<=q)if(d.learn)b.k=Math.max(b.k,e);else b.h=1}
  if(S.era&&!SCENE&&S.folk.filter(f=>f.ill).length<ILL.max&&S.folk.length){const f=S.folk[Math.random()*S.folk.length|0];if(!f.ill&&f.act!=='exit'&&Math.random()<ILL.odds*dt*(mood(f)>0?.25:mood(f)<0?1:.5))fall(f)}
  for(const f of S.folk){const h=f.h&&at(...f.h),j=f.j&&at(...f.j);if(h?.k)f.ed=Math.min(1,(f.ed||0)+dt*h.k/EDU.time);
    const v=Math.min(1,Math.max(h?.v||0,j?.v||0)/MOOD.leaves);
    const goal=Math.min(1,.5+.4*v+((h?.p||j?.p)?MOOD.park:0)+(h?.l>3?MOOD.house:0)+(h?.h?MOOD.care:0)+(h?.o?MOOD.shore:0)+(h?.br?MOOD.bread:0)+joy+(cheer(f,h)?MOOD.feast:0));const aim=Math.max(0,goal-(S.water<=0?.4:0)-(S.food<=0?.4:0)-(h?0:.35)),m=f.m??.5;
    f.m=m+Math.max(-MOOD.down*dt,Math.min(MOOD.up*dt,aim-m));if(j){j.j+=(mood(f)>0?MOOD.best:mood(f)<0?MOOD.worst:1)*(f.ed>=1?EDU.boost:1);j.n++}}}
const spirit=b=>b.n?b.j/b.n:1; // effet du moral de l'équipe sur le rendement
const headgear=f=>!S.free?`fermé, air à ${f0(S.air)} %`:bare(f)?'enlevé, l’air est bon':'remis, pas de verdure tout près';
const spirits=f=>{const h=f.h&&at(...f.h),j=f.j&&at(...f.j),lack=S.water<=0?'il manque de l’eau':S.food<=0?'il manque de la nourriture':!h?'il manque un logement':'';
  return mood(f)>0?`très bon, ${(h?.p||j?.p)?'un parc est tout près':h?.br?'le pain chaud est tout près':h?.o?'sa maison est au bord de l’eau':(h?.v||j?.v)?'la verdure est tout près':'grâce à sa maison'}`:`${mood(f)<0?'mauvais':'correct'}${lack?', '+lack:mood(f)<0?', mais ça s’améliore':Math.max(h?.v||0,j?.v||0)?'':', pas encore de verdure autour'}`};
/* le premier souffle : à 50 % de planète vivante, un colon enlève son casque, puis les autres */
const pond=(x,y)=>G[key(x,y)].v<.12&&S.soil[key(x,y)]>1; // cratère rempli d'eau
function openScene(){
  let best=null,score=-1e9;for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!inside(x,y)||block(x,y)||G[key(x,y)].k||S.soil[key(x,y)]<3||pond(x,y))continue;let n=0;zone({x,y},2,k=>{if(S.soil[k]>=3)n+=at(k%N,k/N|0)?-1:1});
    const d=Math.min(...S.folk.map(f=>Math.hypot(f.x-x,f.y-y)));if(n-d*.8>score){score=n-d*.8;best=[x,y]}}
  if(!S.folk.length)return;if(!best){S.free=true;toast(`On respire sur ${S.name} !`);return} // ville trop dense pour la scène
  const c=[best[0]+.55,best[1]+.55],team=S.folk.filter(f=>f.act!=='exit'&&!f.ill).sort((a,b)=>Math.hypot(a.x-c[0],a.y-c[1])-Math.hypot(b.x-c[0],b.y-c[1])).slice(0,5);if(!team.length)return;
  const around=[[0,0],[-.75,.1],[.1,-.75],[-.6,.8],[.8,-.6]];team.forEach((f,i)=>goTo(f,c[0]+around[i][0],c[1]+around[i][1],'hush'));
  quit();SCENE={ids:team.map(f=>f.id),t:-14};FOLLOW={ids:[team[0].id],t:40,z:2.3}}
function play(dt){
  const team=SCENE.ids.map(id=>S.folk.find(f=>f.id===id)).filter(Boolean),hero=team[0];if(!hero||hero.id!==SCENE.ids[0]){SCENE=null;S.free=true;for(const f of team){f.act='look';f.w=1}return}
  const was=SCENE.t;SCENE.t+=dt;if(SCENE.t<0){if(hero.act==='hush'||SCENE.t>-.2)SCENE.t=0;return}
  if(hero.act==='go'){[hero.x,hero.y]=hero.pts.at(-1);arrive(hero)}
  const past=v=>was<v&&SCENE.t>=v;hero.dir=1;
  if(past(2))son('casque');if(past(4.6))S.free=true;
  if(past(6))for(const f of team){if(f.act==='go')continue;f.act='wave';f.w=3.4}
  if(past(6.2))toast(`On respire sur ${S.name} !`);
  if(SCENE.t>9.4){for(const f of team)if(f.act==='hush'||f.act==='wave'){f.act='look';f.w=rnd(1,5)}SCENE=null}}
const bare=f=>f.civ||(S.free||SCENE&&SCENE.ids[0]===f.id&&SCENE.t>2)&&leafy(f); // sans casque ?
function walk(dt){const late=stay()&&S.ev?.k!=='aurora';for(const f of all()){if(S.era>1&&!f.civ&&f.act==='in')f.civ=1;const o=f.o||0;f.o=Math.max(0,Math.min(1,o+(bare(f)?dt:-dt)/.9));if(f.act==='hush'){if(!SCENE&&!BIRTH&&!(RAIN&&RAIN.id===f.id&&RAIN.t<RAINT.calm)){f.act='look';f.w=1}continue}if(f.act==='build'){if(!(f.on&&at(...f.on)?.site)){f.act='wave';f.w=2.4}continue}if(f.act==='party'){if(S.ev?.k!=='party'&&!(RAIN&&!RAIN.soft&&RAIN.t<RAINT.calm+6)){f.act='look';f.w=rnd(.5,3)}continue}if(late&&f.w>7&&f.act!=='in'&&f.act!=='go')f.w=rnd(.5,7);
  if(f.act==='exit'){if((f.w-=dt)<=0){f.act='go';f.next='wave';f.d=0;const[dx,dy]=dock();f.pts=[[dx+1.05,dy+1.45],[dx+.35+f.k*.43,dy+1.86]];[f.x,f.y]=f.pts[0]}}
  else if(f.act==='go'){let d=f.d+=PACE*dt*(f.kid?1.25:f.ill?.5:mood(f)>0?1.12:mood(f)<0?.6:1),i=1;for(;i<f.pts.length;i++){const a=f.pts[i-1],b=f.pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<l){[f.x,f.y]=mix(a,b,d/l);const s=(b[0]-a[0])-(b[1]-a[1]);if(Math.abs(s)>.02)f.dir=Math.sign(s);break}d-=l}if(i>=f.pts.length){[f.x,f.y]=f.pts.at(-1);arrive(f)}}
  else if((f.w-=dt)<=0)decide(f)}}
const DOING={party:'fait la fête',build:'travaille sur un chantier',hush:'vit un moment historique',work:'au travail',in:'au repos dans son logement',look:'en pause, admire le paysage',chat:'en pleine discussion',wave:'salue la planète',exit:'descend de la navette'};
const doing=f=>f.kid&&f.act!=='hush'?babe(f)?(night()>.5?'dort à la maison':'se promène en landau'):(f.act==='in'?(night()>.5?'dort':stay()||small(f)?'à l’abri à la maison':'en classe'):f.act==='go'&&f.next==='in'?(stay()||small(f)?'rentre à la maison':'en route vers l’école'):f.act==='exit'?DOING.exit:'joue dehors'):f.pram&&['look','go','chat'].includes(f.act)?`promène ${carried(f)?.name||'son bébé'}`:f.ill?(f.act==='in'?(at(...f.bed||[-1,-1])?.t==='clinic'?'soigné à la clinique':'se repose à la maison'):f.act==='go'?'va se faire soigner':'se repose'):f.act==='look'&&S.ev?.k==='aurora'?'regarde l’aurore':f.act==='go'?({build:'en route vers un chantier',work:'en route vers le travail',in:night()>.5?'rentre dormir':'rentre se reposer',chat:'va discuter',wave:'descend de la navette'}[f.next]||'en promenade'):night()>.5&&f.act==='in'?'dort dans son logement':(f.act==='look'||f.act==='chat')&&at(Math.floor(f.x),Math.floor(f.y))?.t==='plaza'?'profite de la place du village':night()>.5&&f.act==='look'?'regarde les étoiles':DOING[f.act];
function flow(){ // bilan de la colonie, par seconde
  const on=S.b.filter(linked),sun=(1-(1-DAY.sun)*night())*(1-.5*dust());let out=0,prod=BASE.energy,use=0,jobs=0,busy=0,home=0;
  for(const b of on){const d=B[b.t];prod+=(d.make?.energy||0)*MULT[b.l]*sun*half(b);if(d.cap&&b.e>0)out+=DAY.flow*MULT[b.l];use+=(d.use||0)*USE[b.l]*(d.home?1:half(b));jobs+=d.jobs||0;busy+=b.w||0;if(d.home)home+=d.home[b.l]}
  const bat=Math.max(0,Math.min(use-prod,out)),pw=use>prod+bat+1e-9?(prod+bat)/use:1,f={prod,bat,air:0,wood:0,use,jobs,busy,home,pw,store:STORE,money:0,tax:busy*WAGE,metal:BASE.metal,glass:BASE.glass,water:BASE.water-S.pop*EAT,food:BASE.food-S.pop*EAT};
  f.sold={metal:0,glass:0};f.sales=0;f.ice=0;f.hold={water:0,food:0};for(const b of S.b)b.r=0;
  let sell=0;
  for(const b of on){const d=B[b.t],m=half(b)*MULT[b.l]*(d.use?pw:1)*(b.pump?PUMPS.gain:1)*(d.jobs?ROBOT*(1-(b.w||0)/d.jobs)+(b.w||0)/d.jobs*spirit(b):1);
    for(const k in d.make||{})if(k!=='energy'){const v=m*(d.drink&&S.water<=0?.4:1)*(k==='glass'&&b.s<=0||k==='wood'&&!trees(b).length?0:1)*d.make[k];f[k]+=v;b.r=v;if(k==='water'&&!b.pump)f.ice+=v}
    if(d.hold)f.hold[d.hold[0]]+=d.hold[1]*MULT[b.l];if(d.drink)f.water-=d.drink*m;if(d.sell){sell+=d.sell*m;f.store+=150*b.l}}
  if(S.landed)for(const k of['metal','glass']){if(S.keep[k]<0)continue;const v=Math.min(sell,Math.max(0,f[k]+(S[k]-S.sale[k]-S.keep[k])*.5));sell-=v;f[k]-=v;f.sold[k]=v;f.money+=v*TRADE[k].sell;f.sales+=v*TRADE[k].sell}
  return f;
}
