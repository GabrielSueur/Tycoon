// L'exploration : un vaisseau fait le tour de la planète et trouve trois lieux, puis un autre va y poser la base d'exploration
/* S.tour : secondes depuis le départ du premier vaisseau, null sinon ; S.vu : 1 quand les lieux sont trouvés ;
   S.expo = {k : lieu choisi, st : 0 en vol, 1 à poser, 2 en chantier, 3 installée, t : secondes de l'étape, x, y : case de la base} ;
   les cases d'un lieu lointain sont des cases comme les autres, mais hors de la grille de la ville */
let LX={},VUE=0,quest=null; // LX : centre de chaque lieu ; VUE : 0 le village, 1 le lieu exploré ; quest : choix du lieu ouvert
function places(){const r=rng(S.seed^31337),v=q=>(r()-.5)*q;LX={};for(const[k,lo,la]of[['mer',-1.2,.05],['mont',1.2,.22],['plaine',2.45,-.04]]){const q=LX[k]={lo:lo+v(.16),la:la+v(.08)};q.c=cellAt(q.lo,q.la).map(Math.floor)}}
/* relief des lieux : rend [altitude, roche, blé] à (u, v) radians du centre ; n : bruit du terrain, pour des bords naturels */
function relief(k,u,v,h,n){const e=Math.hypot(u,v)+(n-.5)*.12,m=(a,b)=>1-ease(a,b,e),w=(a,b,q)=>a+(b-a)*q;
  if(k==='mer'){const s=u*.75-v*.6+(n-.5)*.22;return[w(h,Math.max(SEA-.17,Math.min(SEA+.09,SEA+.055-s*1.1)),m(.26,.4)),0,0]}
  if(k==='mont')return[w(h,Math.max(h,SEA+.14),m(.24,.38)),m(.15,.3),0];
  if(k==='plaine')return[w(h,SEA+.1,m(.26,.4)),0,m(.17,.3)];
  return[w(h,Math.max(h,SEA+.06),m(.08,.16)),0,0]}
const ici=()=>S.expo&&LX[S.expo.k], foyer=()=>!VUE||!S.expo?[MID,MID]:S.expo.st>1?[S.expo.x+2,S.expo.y+1]:ici().c; // ce que la caméra regarde
const vise=()=>VUE&&S.expo?.st===1?[S.expo.x+2,S.expo.y+1]:foyer(); // où la caméra se pose en arrivant
/* décor d'un lieu, tiré de la graine */
let DECO={};
function decor(k){if(DECO.k===k&&DECO.seed===S.seed)return DECO.l;const r=rng(S.seed^k.length*977),[X,Y]=LX[k].c,l=[],big=[];
  for(let y=Y-16;y<=Y+16;y++)for(let x=X-16;x<=X+16;x++){const a=r(),v=r(),d=Math.hypot(x-X,y-Y);if(d>16)continue;const[h,n,roc,ble]=geoAt(...geo(x+.5,y+.5)),i=(v*5|0)/5,add=(key,f,o={})=>l.push({x,y,o:x+y,key,f,...o});
    if(h<SEA+.03)continue;
    if(roc>.5&&d>4.5&&a<.13&&big.every(q=>Math.hypot(q[0]-x,q[1]-y)>2.7)){big.push([x,y]);add('mont'+i,()=>ART.mont(i),{s:3,o:x+y+2});continue}
    if(big.some(q=>x-q[0]>=0&&x-q[0]<3&&y-q[1]>=0&&y-q[1]<3))continue;
    if(roc>.35){if(a>.86)add('roc'+i,()=>ART.roc(i));else if(a<.1)add('pin'+i,()=>ART.pine(i,1))}
    else if(ble>.5){if(a<.34)add('ble'+i,()=>ART.ble(i),{w:1});else if(a>.975)add('wild'+i,()=>ART.bush({v:i,w:.9},1,0,0))}
    else if(k==='mer'&&h<SEA+.07){if(a<.15)add('palme'+i,()=>ART.palme(i),{w:1});else if(a>.95)add('roc'+i,()=>ART.roc(i))}
    else if(a<.09)add('wild'+i,()=>ART.bush({v:i,w:.9},1,0,0))}
  for(const[x,y]of big)for(let i=l.length-1;i>=0;i--){const q=l[i];if(!q.s&&q.x>=x&&q.x<x+3&&q.y>=y&&q.y<y+3)l.splice(i,1)}
  DECO={k,seed:S.seed,l,big};return l}
const PORTEE=7; // distance maximale entre la base et le centre du lieu (cases)
function refus(x,y){const[X,Y]=ici().c;decor(S.expo.k);if(Math.hypot(x+1.5-X,y+.5-Y)>PORTEE)return'Trop loin.';
  for(let j=0;j<2;j++)for(let i=0;i<4;i++)if(geoAt(...geo(x+i+.5,y+j+.5))[0]<SEA+.012)return'Trop près de l’eau.';
  return DECO.big.some(([a,b])=>x<a+3&&x+4>a&&y<b+3&&y+2>b)?'Une montagne bloque cet endroit.':''}
function terre(){const e=S.expo,[X,Y]=ici().c,c=[];e.st=1;e.t=0;for(let y=Y-PORTEE;y<=Y+PORTEE;y++)for(let x=X-PORTEE;x<=X+PORTEE;x++)if(!refus(x,y))c.push([Math.hypot(x+1.5-X,y+.5-Y),x,y]);[,e.x,e.y]=c.sort((a,b)=>a[0]-b[0])[0]||[0,X,Y]} // l'endroit proposé au départ
function plonge(v){quit();VUE=v;FOLLOW=null;[cam.lo,cam.la]=geo(...vise());cam.z=.3;TRAVEL=true} // la caméra descend vers un lieu
const chezSoi=()=>{if(VUE)plonge(0)};
const VOL={haut:5.5,part:7,fin:14}; // voyage : on quitte le sol, le vaisseau file, il arrive (s)
const volK=()=>ease(VOL.part,VOL.fin-.4,S.expo.t);
const pole=k=>{const[a,b]=geo(...dock()),q=LX[S.expo.k];return[a+wrap(q.lo-a)*k,b+(q.la-b)*k+Math.sin(k*Math.PI)*.12]};
/* premier vol : [moment, lieu survolé] ; le vaisseau ralentit au-dessus de chaque lieu et le fait découvrir */
const TOUR={haut:5.5,etapes:[[7,''],[11,'mont'],[15.5,'plaine'],[20.5,'mer'],[24,'']],fin:24.5};
const survol=t=>{const E=TOUR.etapes,o=geo(...dock()),pt=i=>{const k=E[i][1];return k?[LX[k].lo+(k==='mer'?Math.PI*2:0),LX[k].la]:[o[0]+(i?Math.PI*2:0),o[1]]};
  let i=0;while(i<E.length-2&&t>E[i+1][0])i++;const k=ease(E[i][0],E[i+1][0],t),[a,b]=pt(i),[u,v]=pt(i+1);return[a+(u-a)*k,b+(v-b)*k]};
const trouve=k=>!!S.vu||S.tour>=(TOUR.etapes.find(e=>e[1]===k)[0]-.4);
function eclaire(dt){if(S.tour===null)return;const w=S.tour,t=S.tour+=dt;if(w<TOUR.haut&&t>=TOUR.haut){space=true;ui()}
  for(const[v,k]of TOUR.etapes)if(k&&w<v-.4&&t>=v-.4){son('trouve');toast(`${LIEUX[k].name} !`)}
  if(t>TOUR.haut+.5){const[a,b]=survol(t),k=1-Math.exp(-dt*3);cam.lo+=wrap(a-cam.lo)*k;cam.la+=(b*.6-cam.la)*k}
  if(t>=TOUR.fin){S.tour=null;S.vu=1;space=true;quest={k:''};toast('Trois beaux endroits où s’installer !');save();ui()}}
function explore(dt){eclaire(dt);const e=S.expo;if(!e||e.st===1||e.st>2)return;const w=e.t;e.t+=dt;
  if(!e.st){if(w<VOL.haut&&e.t>=VOL.haut){space=true;ui()}
    if(e.t>VOL.part-1){const[a,b]=pole(volK()),k=1-Math.exp(-dt*3);cam.lo+=wrap(a-cam.lo)*k;cam.la+=(b*.6-cam.la)*k}
    if(e.t>=VOL.fin){terre();plonge(1);save();ui()}return}
  if(w<4&&e.t>=4)son('pose',e.x+2,e.y);if(w<11&&e.t>=11)son('envol',e.x+2,e.y);
  if(e.t>=EXPO.time){e.st=3;son('chapitre');FX.push({m:'Base installée !',x:e.x+.5,y:e.y+.5,col:'#ffd76a',t:0});toast(`${LIEUX[e.k].name} : la base d’exploration est installée !`);save()}}
/* fiches */
const voyage=()=>{const e=S.expo,m=S.chap<2?'':e?.st?e.st>1?`Voyager vers ${LIEUX[e.k].vers}`:'Poser la base d’exploration':S.vu?'Choisir où s’installer':'Découvrir un nouveau lieu';return m&&`<button class="go" data-a="explore">${m}</button>`}; // bouton du port volant et de la navette
const serre=c=>Math.max(c.metal||0,c.glass||0,c.wood||0)>F.store?`<p class="bad">Vos réserves s’arrêtent à ${f0(F.store)} : agrandissez un comptoir.</p>`:'';
const avance=v=>`<div class="needs"><div class="need ok"><span>Installation</span><div><i style="transform:scaleX(${v.toFixed(2)})"></i></div><em>${Math.round(v*100)} %</em></div></div>`;
function ficheLieu(){const x='<button data-a="close" aria-label="Fermer">Fermer</button>',back='<button data-a="village">Retour au village</button>';
  if(quest&&!S.vu)return`<h2>Explorer ${esc(S.name)} ${x}</h2><p>Un vaisseau fait le tour de la planète et cherche de beaux endroits où s’installer.</p>${needs(EXPO.tour,'Le vaisseau d’exploration')}${serre(EXPO.tour)}<div class="acts"><button class="go" data-a="eclaireur" ${can(EXPO.tour)&&S.ship===null&&!S.bus?'':'disabled'}>Envoyer le vaisseau</button></div>`;
  if(quest){const q=LIEUX[quest.k];return`<h2>Où s’installer ? ${x}</h2><div class="lieux">${Object.entries(LIEUX).map(([k,d])=>`<button data-lieu="${k}" aria-pressed="${quest.k===k}"><svg viewBox="0 0 48 32" aria-hidden="true">${d.img}</svg>${d.name}<small>${d.bien}</small></button>`).join('')}</div>${q?`<p>${q.mot}</p>${needs(EXPO.cost,'Le vaisseau et son matériel')}${serre(EXPO.cost)}<div class="acts"><button class="go" data-a="partir" ${can(EXPO.cost)&&S.ship===null&&!S.bus?'':'disabled'}>Partir vers ${q.vers}</button></div>`:''}`}
  const e=S.expo,d=LIEUX[e.k];
  if(space)return`<h2>${esc(S.name)}</h2><div class="acts"><button class="go" data-a="village">Le village</button><button class="up" data-a="lieu">${d.name}</button></div>`;
  if(e.st<2){const no=refus(e.x,e.y);return`<h2>Poser la base</h2><p class="${no?'bad':''}">${no||'Touchez le sol pour choisir l’endroit.'}</p><div class="acts"><button class="go" data-a="installer" ${no?'disabled':''}>Poser ici</button>${back}</div>`}
  return`<h2>${d.name}</h2>${e.st<3?avance(Math.min(1,e.t/EXPO.time)):`<p>Base d’exploration installée. Vos robots découvrent les environs.</p><div class="stats"><span>Robots <b>3</b></span><span>Richesse <b>${d.bien}</b></span></div>`}<div class="acts">${back}</div>`}
/* toucher : un lieu sur le globe, ou l'endroit où poser la base */
let TAGS=[]; // étiquettes dessinées sur le globe : {k, x, y}
function toucheGlobe(px,py){const q=TAGS.map(q=>[Math.hypot(q.x-px,(q.y-py)*1.4),q]).sort((a,b)=>a[0]-b[0])[0];if(!q||q[0]>52){if(quest||Math.hypot(px-W/2,py-CY)>RP*cam.z*1.05)plonge(0);return ui()} // à côté : retour au village
  const k=q[1].k;if(quest&&LIEUX[k]){quest.k=k;son('touche')}else if(!quest&&S.expo){son('touche');plonge(k==='village'?0:1)}ui()}
function toucheLieu(px,py){const e=S.expo;if(e.st===1){const[x,y]=toSpot(px,py),[X,Y]=ici().c;if(Math.hypot(x-X,y-Y)<PORTEE+5){e.x=Math.floor(x)-1;e.y=Math.floor(y);son('touche')}}ui()}
