// Chargement et boucle
/* ================= DÉMARRAGE ================= */
let CAP=2;const size=()=>{W=innerWidth;H=innerHeight;DPR=Math.min(CAP,devicePixelRatio||1);SPR.clear();cv.width=W*DPR;cv.height=H*DPR};addEventListener('resize',size);
function start(d){
  let old=d?.game;if(!old)try{old=JSON.parse(localStorage.getItem(KEY))}catch{}
  if(VITRINE&&(!old?.name||/neuf/.test(location.search)))old=vitrine(VITRINE);
  if(old&&Array.isArray(old.b)&&old.name){recentre(old);oldPlaza(old);oldDrills(old);oldGoals(old);S={...fresh(old.seed),...old};if(typeof S.keep==='number')S.keep={metal:S.keep,glass:S.keep};if(!old.soil&&S.goal>8)S.goal++;if(old.era===undefined&&S.goal>20)S.goal=20;for(const f of S.folk)if(f.act==='hush'){f.act='look';f.w=1}} // l'objectif « batterie » s'est ajouté en 9e position
  else naming=true;
  VUE=0;if(S.expo?.st===0)S.expo.t=-1;if(S.tour!==null){S.tour=null;S.vu=1} // partie quittée pendant le vol
  RAY=RAYS[S.wide?1:0];
  relink();if(S.roads){reroad(S.roads);delete S.roads}staff();makeMap();size();look(MID-.5,MID-.5);cam.z=Math.min(1.5,Math.max(1.05,W/360));if(S.rained&&!S.chap){RAIN={x:0,y:0,dt:0};wetAll(99);RAIN=null;survey()}F=flow();if(S.chap&&!S.wide)widen();if(S.expo?.t===-1)terre();ui();midY=mid();aimCam();
  if(!naming)toast(`${S.name} vous attendait.`);
  let t0=performance.now(),acc=0,anim=0,since=0,slow=.016,tuned=performance.now(),before=0,tries=0;
  const loop=now=>{const dt=Math.min(.25,(now-t0)/1000);t0=now;speed=naming||PAGE||CHOIX?0:1; // pas de pause : seuls un nom à écrire ou la connexion arrêtent le temps
    anim+=dt;if(speed)AT+=dt;
    if(dt<.12){slow=slow*.96+dt*.04;if(tries<3&&now-tuned>3000){if(slow>.0235){if(before&&slow>before*.93){CAP=2;tries=9;size()}else if(CAP>1.4){before=slow;CAP=Math.max(1.4,Math.min(CAP,DPR)-.3);tries++;size()}}tuned=now}} // si l'appareil peine, l'image s'allège un peu ; si cela n'aide pas, elle redevient nette
    if(speed)tick(dt);SON.ambiance(dt);for(const f of FX)f.t+=dt;FX=FX.filter(f=>f.t<1.8);if(COINS.length){for(const q of COINS)q.t+=dt;COINS=COINS.filter(q=>q.t<3)}
    if((acc+=dt)>.25){acc=0;ui()}if((since+=dt)>5){since=0;save()}travel(dt);if(GROW){GROW.t+=dt;if(GROW.t<3&&!mode&&!space){glide(MID,MID,.05);const z=Math.max(.42,Math.min(1,W/(RAY*2*TW*1.15)));cam.z*=(z/cam.z)**.045}if(GROW.t>6)GROW=null}if(FEAST>0){FEAST-=dt;if(mode||space||sel||VUE)FEAST=0;else{glide(BX+2,BY+1,.05);cam.z*=(1.35/cam.z)**.04}}
    if(FOLLOW&&VUE)FOLLOW=null;if(FOLLOW){const q=[...all(),...ZOO].filter(f=>FOLLOW.ids.includes(f.id));if((FOLLOW.t-=dt)<=0||!q.length||mode||space)FOLLOW=null;else{glide(q.reduce((n,f)=>n+f.x,0)/q.length,q.reduce((n,f)=>n+f.y,0)/q.length,.06);if(FOLLOW.near&&cam.z<FOLLOW.near)cam.z+=(FOLLOW.near-cam.z)*.03;if(FOLLOW.z)cam.z+=(FOLLOW.z-cam.z)*.03;if(FOLLOW.z&&!SCENE)FOLLOW=null}}
    frame(anim);requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
  addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){speed=0;save();ui()}});
}
start({});
compte().catch(()=>{}); // hors connexion : on joue avec la sauvegarde locale
