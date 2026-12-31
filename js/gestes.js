// Toucher, souris et clavier
/* gestes : un doigt déplace, deux doigts zooment, toucher court choisit */
const pt=new Map();let moved=0,grab=false,span=0;
const minZ=()=>Math.min(.6,W/1000); // le terrain entier tient dans l'écran
let hop=0; // évite de rebondir entre les deux vues pendant un même geste
const zoom=(k,px,py)=>{const now=performance.now();if(now-hop<600)return;if(space){if(k>1.01){hop=now;space=false;ui()}return}if(RAIN)RAIN.own=true;if(k<.995&&cam.z<=minZ()&&!mode&&!naming&&!film()){hop=now;ACT.space();return ui()}const z=Math.max(minZ(),Math.min(3,cam.z*k)),q=1/cam.z-1/z;cam.x+=(px-W/2)*q;cam.y+=(py-midY)*q;cam.z=z;clampCam()};
const clampCam=()=>{cam.x=Math.max(-N*TW*.8,Math.min(N*TW*.8,cam.x));cam.y=Math.max(20,Math.min(N*TH*2-20,cam.y))};
cv.onpointerdown=e=>{FOLLOW=null;if(RAIN)RAIN.own=true;cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1){moved=0;const[x,y]=toWorld(e.clientX,e.clientY);grab=!!ghost&&Math.abs(x-ghost.x)<2&&Math.abs(y-ghost.y)<2}else{moved=99;grab=false;span=0}};
cv.onpointermove=e=>{const o=pt.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];
  if(space&&pt.size===1){spin-=dx/(W*.4);pt.set(e.pointerId,[e.clientX,e.clientY]);return}
  if(pt.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(moved<8&&!grab){pt.set(e.pointerId,[e.clientX,e.clientY]);return}
    if(grab){if(moved>8){const[x,y]=toWorld(e.clientX,e.clientY);if(inside(x,y)&&(x!==ghost.x||y!==ghost.y)){ghost.x=x;ghost.y=y;ui()}}}else{cam.x-=dx/cam.z;cam.y-=dy/cam.z;clampCam()}}
  pt.set(e.pointerId,[e.clientX,e.clientY]);
  if(pt.size===2){const[a,b]=[...pt.values()],s=Math.hypot(a[0]-b[0],a[1]-b[1]);cam.x-=dx/2/cam.z;cam.y-=dy/2/cam.z;if(span)zoom(s/span,(a[0]+b[0])/2,(a[1]+b[1])/2);span=s}};
cv.onpointerup=e=>{if(pt.delete(e.pointerId)&&!pt.size&&moved<8)tap(e.clientX,e.clientY);span=0};
cv.onpointercancel=e=>{pt.delete(e.pointerId);span=0};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
document.addEventListener('input',e=>{if(e.target.id==='pgent')e.target.dataset.own=1;if(e.target.id==='pname'&&!$('pgent').dataset.own)$('pgent').value=demonym(e.target.value||'Ocra')});
addEventListener('keydown',e=>{if(e.target.matches('input')){if(e.key==='Enter'&&!e.target.form){naming==='gent'?ACT.people():ACT.name();ui();save()}return}
  const m={ArrowLeft:[-40,0],ArrowRight:[40,0],ArrowUp:[0,-40],ArrowDown:[0,40]}[e.key];
  if(m){cam.x+=m[0];cam.y+=m[1];clampCam()}else if(e.key==='Escape')quit();else if(naming)return;else if(e.key===' '&&!e.target.closest('button')){e.preventDefault();speed=speed?0:1}else if(e.key==='1')speed=1;else return;ui()});

