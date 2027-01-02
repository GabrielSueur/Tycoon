// Première pluie
/* la première pluie : la station appelle les nuages, la première goutte tombe sur un habitant, puis le vert gagne toute la planète */
const tower=()=>S.b.find(b=>b.t==='station'&&linked(b));
// l'habitant qui reçoit la première goutte : dehors, et pas caché derrière un bâtiment
const star=b=>{const v=f=>{const x=Math.floor(f.x),y=Math.floor(f.y);return Math.hypot(f.x-b.x,f.y-b.y)+[[0,0],[1,0],[0,1],[1,1]].reduce((n,[i,j])=>n+(at(x+i,y+j)&&at(x+i,y+j).t!=='park'||inside(x+i,y+j)&&G[key(x+i,y+j)].k==='rock'?12:0),0)};return S.folk.filter(f=>!f.ill&&f.act!=='in'&&f.act!=='exit').sort((p,q)=>v(p)-v(q))[0]};
function callRain(){const b=tower();if(!b||S.rained||RAIN||LV.all<RAINY)return;
  if(BIRTH)return toast('Une naissance se fête : la pluie attendra un instant.');if(S.ship!==null||SCENE||b.site)return toast('La station attend le départ de la navette.');if(S.ev?.k==='wreck')return toast('Un vaisseau en détresse attend votre aide.');
  S.ev=null;quit();FOLLOW=null;son('nuage');const f=star(b);
  RAIN={t:0,x:b.x,y:b.y,id:f?.id,z:cam.z};const q=S.clock%DAY.len;RAIN.skip=q>70?DAY.len-q+14:0} // la nuit file jusqu'au matin
const wetAll=r=>{for(let k=0;k<N*N;k++){const x=k%N,y=k/N|0;if(inside(x,y)&&!isBase(x,y)&&Math.hypot(x-RAIN.x,y-RAIN.y)<=r&&S.soil[k]<3.4){S.soil[k]=Math.min(3.4,S.soil[k]+(r>90?4:RAIN.dt*1.1));S.sick[k]=0;dirty=true}}};
function rain(dt){const w=RAIN.t;RAIN.t+=dt;RAIN.dt=dt;const t=RAIN.t,past=v=>w<v&&t>=v;
  if(RAIN.soft){if(t>36)RAIN=null;return}
  if(RAIN.skip&&t>2&&t<10)S.clock+=dt*RAIN.skip/8;
  if(past(RAINT.close-1)){for(const f of all())if(f.act==='in')f.w=rnd(0,3);RAIN.id=star(RAIN)?.id;const h=S.folk.find(f=>f.id===RAIN.id);if(h){h.act='hush';h.pts=null;h.dir=1}}
  if(past(RAINT.pour)){S.rained=true;toast(`Il pleut sur ${S.name} !`);save()}
  if(t>RAINT.pour+.6&&t<RAINT.calm+4)for(const f of all())if(!f.ill&&(['look','chat','work'].includes(f.act)||f.act==='hush'&&t>RAINT.pour+2)&&Math.random()<dt*1.5){f.act='party';f.w=99}
  if(t>RAINT.wave&&t<RAINT.calm)wetAll((t-RAINT.wave)/(RAINT.calm-RAINT.wave-2)*26);
  if(past(RAINT.card)){wetAll(99);survey()}
  if(t>RAINT.end)RAIN=null;
  if(!RAIN||RAIN.own||t>RAINT.card)return; // caméra : la station, toute la planète, un visage, puis on recule
  const h=S.folk.find(f=>f.id===RAIN.id),wide=Math.min(.8,W/(RAYS[0]*2*TW*1.25)),near=t>RAINT.close&&t<RAINT.pour+2.5&&h,[a,b]=near?[h.x,h.y]:t<RAINT.wide?[RAIN.x+.5,RAIN.y+.5]:[MID,MID],z=near?2.5:t<RAINT.wide?1.9:t<RAINT.close?wide*1.15:wide,k=1-Math.exp(-dt*(near?2.2:1.3));
  glide(a,b,k);cam.z*=(z/cam.z)**k}
const SKY=()=>{if(!RAIN)return null;const t=RAIN.t;return RAIN.soft?{cloud:ease(0,7,t)*(1-ease(28,36,t))*.7,fall:ease(6,10,t)*(1-ease(24,31,t))*.6,bow:0}:{cloud:ease(2.5,11,t)*(1-ease(RAINT.calm,RAINT.calm+8,t)),fall:ease(RAINT.pour,RAINT.pour+5,t)*(1-ease(RAINT.calm-1,RAINT.calm+4,t)),bow:ease(RAINT.calm+2,RAINT.calm+7,t)*(1-ease(RAINT.end-5,RAINT.end,t))}};
