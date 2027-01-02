// Dessin de la fête et des lieux à explorer
Object.assign(ART,{
 mont(v){const h=62+v*30,T=P(1.35+v*.2,1.4,h),a=P(.12,2.75),b=P(2.85,2.85),d=P(2.8,.15),e=P(.15,.9),m=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]; // un sommet enneigé
  cast(.4,.4,2.2,2.2,.3);poly([e,a,T],'#6d6872');poly([a,m(a,b,.45),b,T],'#8b868d');poly([b,d,T],'#b9b2ae');const r=m(b,T,.45);poly([b,r,m(d,T,.3),d],'#a59d9a');poly([m(a,b,.3),m(a,T,.5),m(m(a,b,.5),T,.35)],'#77727b');
  const s=.58,l=m(a,T,s),c1=m(b,T,s-.1),q=m(d,T,s);poly([l,m(l,c1,.3),m(m(l,c1,.35),T,.28),m(l,c1,.65),c1,T],'#dfe7ef');poly([c1,m(m(c1,q,.3),T,.25),m(c1,q,.55),m(m(c1,q,.75),T,.2),q,T],'#fff');
  const u=P(2.3,2.35,24+v*12);poly([P(1.7,2.9),P(2.75,2.9),u],'#7f7a82');poly([P(2.75,2.9),P(2.9,2.0),u],'#b0a8a5')},
 roc(v){cast(.2,.25,.6,.5,.15);const h=13+v*16,a=P(.45,.45,h),b=P(.15,.55),d=P(.5,.88),e=P(.86,.5),f=P(.6,.3,h*.7),g=P(.52,.62,h*.5);poly([b,a,g,d],'#77727b');poly([d,g,a,f,e],'#a39c9a');poly([a,f,g],'#c9c3bf')},
 palme(v){const[a,b]=P(.5,.5),h=30+v*12,k=(v-.5)*12;c.beginPath();c.ellipse(a,b,11,5,0,0,7);c.fillStyle='#2f1f2430';c.fill();c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+k*.2,b-h*.6,a+k,b-h);c.strokeStyle='#a9794d';c.lineWidth=3.4;c.lineCap='round';c.stroke();
  for(const[q,w]of[[-2.7,15],[-2.1,13],[-1.1,13],[-.45,15],[.25,12],[2.9,12]]){const x=a+k+Math.cos(q)*w,y=b-h+Math.sin(q)*w*.55+7;c.beginPath();c.moveTo(a+k,b-h);c.quadraticCurveTo(a+k+Math.cos(q)*w*.6,b-h+Math.sin(q)*w*.9-3,x,y);c.quadraticCurveTo(a+k+Math.cos(q)*w*.45,b-h+Math.sin(q)*w*.5+3,a+k,b-h);c.fillStyle=Math.cos(q)>0?'#5faa4c':'#3f8540';c.fill()}c.beginPath();c.arc(a+k-1,b-h+2,2,0,7);c.arc(a+k+2,b-h+2.500,2,0,7);c.fillStyle='#7d5130';c.fill()},
 ble(v){for(let i=0;i<13;i++){const[a,b]=P(.1+(v*3+i*.29)%.82,.1+(v*5+i*.43)%.82),h=10+(i*7+v*9)%5;line([[a,b],[a+1.5,b-h]],i%2?'#d9a93c':'#c08f2e',1.3);c.beginPath();c.ellipse(a+1.8,b-h-2,1.5,3.2,.2,0,7);c.fillStyle=i%3?'#f2cf68':'#e3b548';c.fill()}},
 table(){cast(-.3,-.1,.6,.22,.05);for(const[x,y]of[[-.28,.1],[.28,.1],[.28,-.08]])line([P(x,y),P(x,y,7)],'#7d5130',1.4);box(-.33,-.13,.66,.26,7,1.6,'#fff8ec','#d9c4a8','#efe0c8');
  for(const[x,y,q]of[[-.24,0,'#e9785a'],[-.1,.04,'#ffcf6b'],[.05,-.02,'#7cc05a'],[.2,.03,'#f4b6cf']]){const[a,b]=P(x,y,9);c.beginPath();c.ellipse(a,b,3,1.6,0,0,7);c.fillStyle='#fff';c.fill();c.beginPath();c.arc(a,b-1.300,1.700,0,7);c.fillStyle=q;c.fill()}},
 musique(i,a,b,t){ // l'instrument tenu par un musicien
  const q=Math.sin(t*9+i)*1.2;c.save();c.translate(a,b-9);
  if(i===0){c.rotate(-.5);c.beginPath();c.ellipse(1,0,4,3.3,0,0,7);c.ellipse(5,0,2.800,2.500,0,0,7);c.fillStyle='#c98f4e';c.fill();c.beginPath();c.arc(2,0,1.100,0,7);c.fillStyle='#5a3420';c.fill();line([[6,0],[14,0]],'#7d5130',1.500);line([[2,-2],[2,2+q*.5]],'#fff8ec',.800)}
  else if(i===1){c.fillStyle='#b3402c';c.fillRect(-5,-1,10,7);c.beginPath();c.ellipse(0,-1,5,2,0,0,7);c.fillStyle='#fff8ec';c.fill();line([[-5,-7+q*1.500],[-1,-1.500]],'#7d5130',1.200);line([[5,-7-q*1.500],[1,-1.500]],'#7d5130',1.200)}
  else{const w=7+q;c.fillStyle='#3d6796';c.fillRect(-w,-3,3,7);c.fillRect(w-3,-3,3,7);for(let k=0;k<5;k++){c.fillStyle=k%2?'#fff8ec':'#e9785a';c.fillRect(-w+3+k*(2*w-6)/5,-2.500,(2*w-6)/5+.2,6)}}c.restore()}});
const bouton=(a,b,m,sz=15,col='#fff',ink='#35202c')=>{c.font=`800 ${sz}px "Baloo 2",system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(m).width+20;a=Math.max(w/2+6,Math.min(W-w/2-6,a));c.fillStyle=col;c.beginPath();c.roundRect(a-w/2,b-sz*.8,w,sz*1.6,sz*.8);c.fill();c.fillStyle=ink;c.fillText(m,a,b+1)};
/* objets posés au sol : tables de la fête, décor du lieu, base, robots, vaisseau */
function poseLieu(O,near){
  if(FETE&&FETE.t<FETE_T.large)for(const[x,y]of TABLES)O.push({wx:BX+x,wy:BY+y,abs:1,o:BX+BY+x+y-.99,f:()=>{const m=stand(BX+x,BY+y,.001);c.save();plant(c,m);dom=false;ART.table();dom=true;c.restore()}});
  const e=S.expo;if(!VUE||!e||near>=1)return;
  const here=q=>e.x!==undefined&&q.x+(q.s||1)>e.x-.5&&q.x<e.x+4.5&&q.y+(q.s||1)>e.y-.5&&q.y<e.y+2.5;
  for(const q of decor(e.k))if(!here(q)){q.a=1-near;if(q.w)q.sw=Math.sin(AT*1.1+q.x*3+q.y)*.03;O.push(q)}
  if(e.st<2)return;const t=e.st>2?99:e.t,up=(g,v)=>()=>{if(v<1){c.translate(0,TH*2);c.scale(1,Math.max(.01,v));c.translate(0,-TH*2)}g()},a=ease(4,5,t),b=ease(5.500,10,t),s=e.x+e.y;
  if(t>1)O.push({x:e.x+2,y:e.y,s:2,o:s+2.05,f:up(()=>{c.globalAlpha=ease(1,3,t);ART.pad();c.globalAlpha=1},1)});
  if(b>0)O.push({x:e.x,y:e.y,s:2,o:s+1,key:b<1?'':'base',mv:1,f:up(()=>ART.base(1,AT),b)});
  const sh=t<8?Math.min(t,DOCK.land+1):t<11?DOCK.land+1:DOCK.go-.3+(t-11);if(sh<DOCK.end&&e.st<3)O.push({x:e.x+2,y:e.y,s:2,o:s+3.06,f:()=>ART.ship(sh)});
  if(t>7)for(let i=0;i<3;i++){const q=i*2.1,pts=[[e.x+1,e.y+2.1],[e.x+2+Math.cos(q)*2.4,e.y+3.1+i*.5],[e.x+2+Math.cos(q+1)*(4+i),e.y+3.600+Math.sin(q)*.8]],len=lenOf(pts),p=(AT*.55+i*3)%(len*2+5),o={k:'scout',res:'metal',n:0,pts,len,d:p<len?p:p<len+2.5?len:Math.max(0,len*2+2.5-p),ph:p<len?0:p<len+2.5?1:2},[x,y]=where(o);if(o.d>0)O.push({o:x+y-.99,abs:1,wx:x,wy:y,f:()=>ART.bot(o,AT)})}}
/* par-dessus la scène, après la nuit : lanternes, feu d'artifice, endroit où poser la base */
const FEUX=['#ffc12e','#ff6a4d','#4fb8ff','#ff74b8','#7fe05a','#b98aff'];
function surLieu(t,mark){
  if(FETE&&FETE.t<FETE_T.large+2){const q=FETE.t,T=FETE_T,noir=ease(T.feux-2,T.feux,q)*(1-ease(T.calme+1,T.large,q));if(noir){c.setTransform(DPR,0,0,DPR,0,0);c.globalAlpha=noir*.42;c.fillStyle='#14123a';c.fillRect(0,0,W,H);c.globalAlpha=1;lens()} // la ville s'assombrit pour laisser briller le ciel

    if(q>T.lamp)for(let i=0;i<26;i++){const k=(q-T.lamp-hash(i,4)*9)/16;if(k<=0||k>1)continue;const[a,b]=P(BX+hash(i,1)*4,BY+hash(i,2)*2,20+k*330),x=a+Math.sin(q*.7+i)*9+k*(hash(i,3)-.5)*90,f=Math.min(1,k*9,(1-k)*4);
      c.globalAlpha=f*.65;c.globalCompositeOperation='lighter';c.drawImage(LAMP,x-24,b-20,48,40);c.globalCompositeOperation='source-over';c.globalAlpha=f;c.beginPath();c.moveTo(x-3.5,b+5);c.quadraticCurveTo(x-7,b-7,x,b-8);c.quadraticCurveTo(x+7,b-7,x+3.5,b+5);c.closePath();c.fillStyle='#ffb45c';c.fill();c.beginPath();c.ellipse(x,b+2,2.500,3.500,0,0,7);c.fillStyle='#fff0b8';c.fill()}
    for(let i=0;i<FETE.n;i++){const a=q-T.feux-i*.6;if(a<0||a>3)continue;const[x0,y0]=P(BX+2+(hash(i,7)-.5)*7,BY+1-(hash(i,7)-.5)*3,170+hash(i,8)*170),col=FEUX[i%6],n=34,R0=74+hash(i,9)*46;
      if(a<.55){const k=a/.55,[u,v]=P(BX+2,BY+1,30);c.globalAlpha=.9;line([[u+(x0-u)*k,v+(y0-v)*k],[u+(x0-u)*Math.max(0,k-.12),v+(y0-v)*Math.max(0,k-.12)]],'#ffe9b0',2);continue}
      const k=(a-.55)/2.450,r=R0*(1-(1-k)**3);c.globalAlpha=(1-k)**2*.6;c.globalCompositeOperation='lighter';c.drawImage(LAMP,x0-90,y0-72,180,144);c.globalCompositeOperation='source-over';for(let j=0;j<n;j++){const w=j/n*6.283+i,z=j%2?1:.62,x=x0+Math.cos(w)*r*z,y=y0+Math.sin(w)*r*z+k*k*34;c.globalAlpha=(1-k)**.7;line([[x,y],[x-Math.cos(w)*(3+13*(1-k)),y-Math.sin(w)*(3+13*(1-k))]],j%4?col:'#fff6dc',3.6)}}
    c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  const e=S.expo;if(VUE&&e?.st===1&&!space){const no=refus(e.x,e.y),col=no?'#ff5b48':'#6fe07c',p=.5+.5*Math.sin(t*4),[X,Y]=ici().c;c.beginPath();for(let i=0;i<=72;i++)c.lineTo(...P(X+.5+Math.cos(i/36*Math.PI)*(PORTEE+2.5),Y+.5+Math.sin(i/36*Math.PI)*(PORTEE+2.5)));c.strokeStyle='#ffffffb0';c.lineWidth=2;c.setLineDash([8,8]);c.stroke();c.setLineDash([]);
    c.globalAlpha=.5+p*.2;quad(e.x,e.y,4,2,col);c.globalAlpha=.8;for(const[x,f]of[[0,()=>ART.base(1,0)],[2,()=>ART.pad()]]){c.save();plant(c,stand(e.x+x,e.y,2));dom=false;f();dom=true;c.restore()}c.globalAlpha=1;mark(e.x,e.y,'#fff',3.5,.02,[4,2]);mark(e.x,e.y,col,3,.09+p*.1,[4,2])}}
/* vue de l'espace : la lumière au loin, les lieux à choisir, le trajet du vaisseau, les noms */
function globe(t){TAGS=[];if(!sv)return;const Z=cam.z,pt_=(lo,la,z=0)=>{dom=true;const[a,b]=onScreen(...P(...cellAt(lo,la),z));return[a,b,PZ]};c.setTransform(DPR,0,0,DPR,0,0);
  const nuit=FETE?ease(FETE_T.large,FETE_T.large+2,FETE.t):S.fete&&S.chap<2?1:0;
  if(nuit){c.globalCompositeOperation='multiply';c.globalAlpha=nuit*sv;c.fillStyle='#5a5fa8';c.beginPath();c.arc(W/2,CY,RP*Z+1,0,7);c.fill();c.globalCompositeOperation='source-over';c.globalAlpha=1;const[a,b,z]=pt_(0,0);if(z>0){c.globalCompositeOperation='lighter';c.globalAlpha=nuit*sv;for(const s of[30,13])c.drawImage(LAMP,a-s,b-s*.8,s*2,s*1.6);c.globalCompositeOperation='source-over'}}
  const k=S.fete?1:FETE?ease(FETE_T.lueur-1,FETE_T.lueur+1.500,FETE.t):0;
  if(k){const q=LX.lueur,[a,b,z]=pt_(q.lo,q.la);if(z>.05){const p=.75+.25*Math.sin(t*2.6),s=(nuit?46:20)*p;c.globalCompositeOperation='lighter';c.globalAlpha=k*sv;for(let i=0;i<(nuit?3:1);i++)c.drawImage(LAMP,a-s/(i+1),b-s*.8/(i+1),s*2/(i+1),s*1.6/(i+1));c.globalCompositeOperation='source-over';c.beginPath();c.arc(a,b,nuit?3.200:2.200,0,7);c.fillStyle='#fff6d0';c.fill();c.globalAlpha=1;if(nuit){c.globalAlpha=k*(1-(t*.5)%1)*.8;c.beginPath();c.arc(a,b,6+(t*.5)%1*26,0,7);c.strokeStyle='#ffe9a6';c.lineWidth=2;c.stroke()}}}
  c.globalAlpha=1;const e=S.expo;
  if(e&&!e.st&&e.t>VOL.haut){const n=volK(),at_=q=>pt_(...pole(q),90*Math.sin(q*Math.PI)*4);c.lineCap='round';for(let i=0;i<34;i++){const[a,b,z]=at_(i/34);if(i/34>n||z<-.1)continue;c.globalAlpha=sv*.85;c.beginPath();c.arc(a,b,1.700,0,7);c.fillStyle='#fff';c.fill()}
    const[a,b]=at_(n),[u,v]=at_(Math.min(1,n+.01));c.globalAlpha=sv;c.save();c.translate(a,b);if(n<.99)c.rotate(Math.atan2(v-b,u-a)+Math.PI/2);c.scale(.5,.5);const F2=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))};F2(`M-9 30Q0 ${62+Math.sin(t*40)*8} 9 30z`,'#ff9a2e');F2('M-14 12-26 40h9l6-14zM14 12 26 40h-9l-6-14z','#e9634a');F2('M0-38Q18-20 17 8 17 24 12 31h-24q-5-7-5-23 0-28 17-46z','#f5f7f8');F2('M0-38q8 8 12 19h-24q4-11 12-19z','#e9634a');c.beginPath();c.arc(1,-4,6,0,7);c.fillStyle='#46708a';c.fill();c.restore();c.globalAlpha=1}
  const tag=(k,lo,la,m,pin)=>{const[a,b,z]=pt_(lo,la);if(z<.12)return;const on=quest?.k===k,y=b-(pin?34:RP*Z*.19+14);c.globalAlpha=sv*Math.min(1,z*4);if(pin){const p=(t*.7)%1;c.beginPath();c.arc(a,b,5+p*17,0,7);c.strokeStyle='#fff';c.lineWidth=2;const g=c.globalAlpha;c.globalAlpha=g*(1-p);c.stroke();c.globalAlpha=g;line([[a,b],[a,y]],'#fff',2);c.beginPath();c.arc(a,b,5,0,7);c.fillStyle=on?'#ffcf6b':'#fff';c.fill();c.strokeStyle='#35202c';c.lineWidth=2;c.stroke()}
    bouton(a,y,m,on?17:15,on?'#ffcf6b':'#fff');c.globalAlpha=1;TAGS.push({k,x:a,y:pin?(y+b)/2:y})};
  if(S.name&&!quest&&!FETE&&(!S.fete||S.chap>1))tag('village',0,0,S.name);
  if(quest)for(const k in LIEUX)tag(k,LX[k].lo,LX[k].la,LIEUX[k].name,1);else if(e?.st)tag(e.k,LX[e.k].lo,LX[e.k].la,LIEUX[e.k].name,1)}
