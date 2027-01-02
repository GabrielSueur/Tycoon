// Toucher, souris et clavier
/* gestes : un doigt déplace, deux doigts zooment, toucher court choisit */
const pt=new Map();let moved=0,grab=false,span=0;
const zoom=(k,px,py)=>{if(TRAVEL)return;if(RAIN)RAIN.own=true;const stay=mode||naming||film(),a=toSpot(px,py),z=cam.z;cam.z=Math.max(stay?.3:ZF*.9,Math.min(3,z*k));aimCam();
  const b=toSpot(px,py);if(a[0]>-90&&b[0]>-90&&cam.z>.3){const A=geo(...a),B=geo(...b);cam.lo+=A[0]-B[0];cam.la+=A[1]-B[1]}clampCam();aimCam();
  if(cam.z<.2&&!space){quit();space=true;ui()}else if(cam.z>.24&&space&&!film()){space=false;quest=null;if(S.expo?.st){const[a,b]=[[0,0],[ici().lo,ici().la]].map(([u,v])=>Math.hypot(wrap(cam.lo-u),cam.la-v));VUE=b<a?1:0}ui()}}; // entre les deux vues, le zoom est continu
cv.onpointerdown=e=>{FOLLOW=null;if(RAIN)RAIN.own=true;if(FETE)FETE.own=true;cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1){moved=0;const[x,y]=toWorld(e.clientX,e.clientY);grab=!!ghost&&Math.abs(x-ghost.x)<2&&Math.abs(y-ghost.y)<2}else{moved=99;grab=false;span=0}};
cv.onpointermove=e=>{const o=pt.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];
  if(pt.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(moved<8&&!grab){pt.set(e.pointerId,[e.clientX,e.clientY]);return}
    if(grab){if(moved>8){const[x,y]=toWorld(e.clientX,e.clientY);if(inside(x,y)&&(x!==ghost.x||y!==ghost.y)){ghost.x=x;ghost.y=y;ui()}}}else{pan(dx,dy)}}
  pt.set(e.pointerId,[e.clientX,e.clientY]);
  if(pt.size===2){const[a,b]=[...pt.values()],s=Math.hypot(a[0]-b[0],a[1]-b[1]);pan(dx/2,dy/2);if(span)zoom(s/span,(a[0]+b[0])/2,(a[1]+b[1])/2);span=s}};
cv.onpointerup=e=>{if(pt.delete(e.pointerId)&&!pt.size&&moved<8)tap(e.clientX,e.clientY);span=0};
cv.onpointercancel=e=>{pt.delete(e.pointerId);span=0};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
document.addEventListener('input',e=>{if(e.target.id==='pgent')e.target.dataset.own=1;if(e.target.id==='pname'&&!$('pgent').dataset.own)$('pgent').value=demonym(e.target.value||'Ocra')});
addEventListener('keydown',e=>{if(e.target.matches('input')){if(e.key==='Enter'&&!e.target.form){ACT[{gent:'people',bebe:'baby'}[naming]||'name']();ui();save()}return}
  const m={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];
  if(m){pan(...m)}else if(e.key==='Escape')quit();else return;ui()});

