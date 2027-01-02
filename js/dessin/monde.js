// La planète ronde : géographie, image du sol (WebGL) et caméra
/* la ville occupe une petite calotte de la planète ; vue de biais et de près elle paraît plate, de loin on voit la sphère entière */
/* ---------- géographie : altitude et relief tirés de la graine, autour de toute la planète ---------- */
const DW=1024,DH=512,SEA=.45;let GEO=new Uint8Array(DW*DH*4),WILD=[],GL={star:[]};
function makeWorld(){places();const r=rng(S.seed^977),T=Float32Array.from({length:4096},r),u=r()*50;GL={star:Array.from({length:110},()=>[r(),r(),.5+r()*1.4,r()*6])};
  const f=v=>v*v*(3-2*v),at3=(x,y,z)=>T[(x*73+y*179+z*283)&4095];
  const noise=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),a=f(x-X),b=f(y-Y),d=f(z-Z),m=(p,q,t)=>p+(q-p)*t;
    return m(m(m(at3(X,Y,Z),at3(X+1,Y,Z),a),m(at3(X,Y+1,Z),at3(X+1,Y+1,Z),a),b),m(m(at3(X,Y,Z+1),at3(X+1,Y,Z+1),a),m(at3(X,Y+1,Z+1),at3(X+1,Y+1,Z+1),a),b),d)};
  const fbm=(x,y,z)=>noise(x,y,z)*.5+noise(x*2.1,y*2.1,z*2.1)*.27+noise(x*4.3,y*4.3,z*4.3)*.15+noise(x*9,y*9,z*9)*.08,side=r()<.5?-1:1;
  for(let j=0;j<DH;j++){const la=Math.PI*(.5-(j+.5)/DH),cl=Math.cos(la),sl=Math.sin(la);for(let i=0;i<DW;i++){const lo=Math.PI*2*((i+.5)/DW-.5),x=cl*Math.sin(lo),z=cl*Math.cos(lo);
    const d=Math.hypot(lo,la),e=Math.hypot(lo-side*.2,(la-.5)*1.1); // de la terre ferme autour de la ville, une mer à l'horizon
    let h=fbm(x*2.3+u,sl*2.3+u,z*2.3+u)+.3*(1-ease(.3,.46,d))-.2*(1-ease(.08,.3,e));if(d<.72){const q=waterAt(...cellAt(lo,la));if(q<1.5)h=Math.min(h,SEA+q*.11)}let roc=0,ble=0,g=(fbm(x*5+u+9,sl*5+u,z*5+u)-.5)*1.7+.5;for(const k in LX){const q=LX[k],a=lo-q.lo,b=la-q.la;if(Math.abs(a)>.48||Math.abs(b)>.48)continue;[h,roc,ble]=relief(k,a,b,h,g);if(k!=='mont')g*=1-.4*(1-ease(.24,.4,Math.hypot(a,b)))}const k=(j*DW+i)*4;GEO[k+2]=roc*255;GEO[k+3]=ble*255;GEO[k]=Math.max(0,Math.min(255,h*255));GEO[k+1]=Math.max(0,Math.min(255,g*255))}}
  makeWild()}
function makeWild(){const r=rng(S.seed^5151);WILD=[];for(let y=-36;y<N+36;y++)for(let x=-36;x<N+36;x++){const a=r(),v=r(),d=Math.hypot(x+.5-MID,y+.5-MID);if(inside(x,y)||d>44)continue;const[lo,la]=geo(x+.5,y+.5),[h,n]=geoAt(lo,la),wd=wooded(x,y);if(h<SEA+.035)continue;
    const i=(v*5|0)/5;if(wd||a<(n>.56?.42:.05))WILD.push({x,y,d,o:x+y,t:1,key:(wd?'pin':'wild')+i,f:()=>wd?ART.pine(i,1):ART.bush({v:i,w:.9},1,0,0)});else if(a>.975)WILD.push({x,y,d,o:x+y,key:'rock'+(v*8|0)/8,f:()=>ART.rock((v*8|0)/8)})}}
const geoAt=(lo,la)=>{const k=(Math.min(DH-1,(.5-la/Math.PI)*DH|0)*DW+((lo/Math.PI/2+.5)*DW|0)%DW)*4;return[GEO[k]/255,GEO[k+1]/255,GEO[k+2]/255,GEO[k+3]/255]};
/* le reste de la planète suit la ville : chaleur, eau et herbe gagnent le paysage, puis le globe entier (distance en cases) */
const front=v=>{v/=100;return v<.6?v*15:9+300*((v-.6)/.4)**3};
const vigor=()=>Math.min(1,(S.air*.4+LV.wet*.3+LV.green*.3)/75); // couleur du ciel : l'air, mais aussi l'eau et l'herbe

/* ---------- caméra : cam.lo, cam.la = longitude et latitude visées, cam.z = zoom ---------- */
const wrap=a=>a-Math.PI*2*Math.round(a/Math.PI/2),farZ=()=>Math.max(W*.14,Math.min(W*.43,(H-$('hud').offsetHeight-$('dock').offsetHeight)*.45))/RP;
let CY=0,ZF=.07;
function aimCam(){ZF=farZ();const L=Math.log,f=ease(L(ZF),L(.5),L(cam.z)),T=.42+(Math.PI/3-.42)*f;sv=1-ease(L(.11),L(.3),L(cam.z));
  VW.lo=cam.lo;VW.c=Math.cos(T-cam.la);VW.s=Math.sin(T-cam.la);VW.t=Math.cos(T);CY=midY+RP*cam.z*Math.sin(T)*f}
const lens=q=>{const k=(q||DPR),Z=cam.z;(q?nx:c).setTransform(k*Z,0,0,k*Z,k*W/2,k*CY)};
const onScreen=(a,b)=>[a*cam.z+W/2,b*cam.z+CY];
const toSpot=(px,py)=>{const k=cam.z*RP,x=(px-W/2)/k,v=(CY-py)/k,r=x*x+v*v;if(r>.999)return[-99,-99];const w=Math.sqrt(1-r),y=v*VW.c-w*VW.s,z=w*VW.c+v*VW.s;return cellAt(wrap(VW.lo+Math.atan2(x,z)),Math.asin(y))};
const toWorld=(px,py)=>toSpot(px,py).map(Math.floor);
const clampCam=()=>{const f=ease(.13,.4,cam.z),m=(a,b)=>a+(b-a)*f,r=((VUE?PORTEE:RAY)+3)/RS,x=m(Math.PI,r),y=m(.45,r),[u,v]=VUE?geo(...foyer()):[0,0];cam.lo=wrap(u+Math.max(-x,Math.min(x,wrap(cam.lo-u))));cam.la=v*f+Math.max(-y,Math.min(y,cam.la-v*f))}; // de près, on reste autour de la ville
const pan=(dx,dy)=>{cam.lo-=dx/(cam.z*RP*Math.cos(cam.la));cam.la+=dy/(cam.z*RP*VW.t);clampCam()};
const glide=(x,y,k)=>{const[a,b]=geo(x,y);cam.lo+=wrap(a-cam.lo)*k;cam.la+=(b-cam.la)*k};
/* voyage entre le sol et l'espace : suit le bouton, la caméra rejoint la vue demandée */
let TRAVEL=false;
function travel(dt){if(space?cam.z>.24:cam.z<.2)TRAVEL=true;if(TRAVEL){const z=space?ZF:Math.min(1.5,Math.max(1.05,W/360)),k=1-Math.exp(-dt*2.6);cam.z*=(z/cam.z)**k;if(!space)glide(...vise(),k);else if(!film()&&!quest?.k)cam.la*=1-k;if(Math.abs(Math.log(z/cam.z))<.03)TRAVEL=false;clampCam()}
  else if(space&&!pt.size&&!film()&&!quest?.k&&!(S.fete&&S.chap<2))cam.lo=wrap(cam.lo-dt*(quest?.1:.025));
  if(quest?.k&&!pt.size){const q=LX[quest.k],k=1-Math.exp(-dt*3.5);cam.lo+=wrap(q.lo-cam.lo)*k;cam.la+=(q.la*.7-cam.la)*k}}
/* position d'un objet posé au sol : où, et comment il penche */
function stand(x,y,s=1){const h=s/2,[lo,la]=geo(x+h,y+h),d=lo-VW.lo,cl=Math.cos(la),X=cl*Math.sin(d),z=cl*Math.cos(d),Y=Math.sin(la)*VW.c+z*VW.s;PZ=z*VW.c-Math.sin(la)*VW.s;
  const k=1/Math.max(.866*Math.min(1,Math.hypot(X,Y)/.736),Math.hypot(X,Y)*.5);return[Math.cos(d),Math.sin(d)*VW.s,-X*k,Y*k,X*RP,-Y*RP,-TH*s]}
const plant=(q,m)=>{q.transform(m[0],m[1],m[2],m[3],m[4],m[5]);q.translate(0,m[6])};

/* ---------- image du sol ---------- */
const GLV=document.createElement('canvas'),TS=2048,CQ=Math.floor(TS/(N+2)),strip=document.createElement('canvas');strip.width=TS;strip.height=CQ;
let gl=null,PROG,U,TX,row=-1,painted=0,seenSol='',stamp_=0;
const FRAG=`precision highp float;uniform vec2 C;uniform float S,lo,ca,sa,far,mid,cq,seaL,ray;uniform vec3 haze;uniform vec3 L;uniform sampler2D tC,tD,tA,tB;
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 p=(gl_FragCoord.xy-C)/S;float r=length(p);
 vec3 glow=mix(haze,vec3(1.),.25);float halo=exp(-max(0.,r-1.)*mix(60.,26.,far))*mix(.5,.75,far);
 if(r>=1.){gl_FragColor=vec4(glow*halo,halo);return;}
 float w=sqrt(1.-r*r),y=p.y*ca-w*sa,z=w*ca+p.y*sa,lon=lo+atan(p.x,z),la=asin(clamp(y,-1.,1.));lon-=6.2831853*floor(lon/6.2831853+.5);
 vec2 q=vec2(lon,la)*${RS.toFixed(1)}*.70710678,c=vec2(mid+q.x-q.y,mid-q.x-q.y),k=floor(c);
 vec3 A=texture2D(tA,c/8.).rgb,B=texture2D(tB,c/8.).rgb,I=texture2D(tC,((c+1.)*cq)/${TS}.).rgb,col;vec4 g=texture2D(tD,vec2(lon/6.2831853+.5,.5-la/3.14159265));
 float d=acos(clamp(sqrt(max(0.,1.-y*y))*cos(lon),-1.,1.))*${RS.toFixed(1)},n=g.g-.5,old=step(distance(k+.5,vec2(mid)),${RAYS[0]}.);
 vec3 e=smoothstep(vec3(0.),vec3(5.)+L*.12,L+n*(L*.5+3.)-d);if(ray>${RAYS[0]}.1)e=vec3(1.);float tone=.93+.14*g.g;
 if(distance(k+.5,vec2(mid))<=ray)col=I;else{
  col=A*tone*mix(1.,.86,smoothstep(seaL+.03,seaL-.03,g.r));
  col=mix(col,A*vec3(.9,1.24,1.43),e.x*.9);col=mix(col,A*vec3(.58,.77,1.02),e.y*.9);
  vec3 G=mix(B*tone*1.03,B*vec3(.74,.86,.76),smoothstep(.52,.64,g.g)*.75);col=mix(col,G,e.z);
  col=mix(col,mix(vec3(.47,.5,.45),vec3(.68,.66,.63),smoothstep(.35,.62,g.g))*tone,g.b*e.z*.88);col=mix(col,vec3(.93,.95,.97),smoothstep(.75,.98,g.b)*smoothstep(.56,.68,g.g)*e.z*.9);
  col=mix(col,vec3(.87,.71,.34)*tone*(1.+.07*sin(c.x*12.566)*(1.-far)),smoothstep(.25,.7,g.a)*e.z*.9);
 }
 if(old<.5){
  float px=fwidth(g.r)+.001,lv=seaL-.1*(1.-e.y),sea=smoothstep(lv+px,lv-px,g.r)*min(1.,e.y*3.);
  col=mix(col,vec3(.87,.8,.56),smoothstep(lv+.022+px,lv+.022-px,g.r)*e.y*.9);
  vec3 W=mix(vec3(.5,.8,.91),vec3(.25,.58,.745),smoothstep(lv-.01+px,lv-.01-px,g.r));W=mix(W,vec3(.2,.5,.68),smoothstep(lv-.07+px,lv-.07-px,g.r));col=mix(col,W,sea);
  float ice=abs(la)+n*.25;col=mix(col,vec3(.91,.965,.985),smoothstep(1.3,1.315,ice));}
 vec3 nn=vec3(p,w);float sh=smoothstep(-.3,.5,dot(nn,vec3(.5,.37,.78)));col*=mix(vec3(1.),mix(vec3(.36,.3,.52),vec3(1.03),sh),far);
 col=mix(col,haze,pow(1.-w,mix(3.2,5.,far))*mix(.8,.45,far));
 float m=clamp((1.-r)*S,0.,1.);gl_FragColor=vec4(mix(glow*halo,col,m),mix(halo,1.,m));}`;
function paintOn(cv2,q,ox,oy,fn){const m=c,d=dom;c=cv2.getContext('2d',{willReadFrequently:true});dom=false;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.setTransform(q/64,-q/64,q/32,q/32,ox,oy);fn();c=m;dom=d} // le dessin en biais est redressé : la sphère le remettra en perspective
function openGL(){gl=GLV.getContext('webgl',{premultipliedAlpha:true,antialias:false});if(!gl)return;gl.getExtension('OES_standard_derivatives');const an=gl.getExtension('EXT_texture_filter_anisotropic');
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(o));return o};
  PROG=gl.createProgram();gl.attachShader(PROG,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(PROG,sh(gl.FRAGMENT_SHADER,'#extension GL_OES_standard_derivatives:enable\n'+FRAG));gl.linkProgram(PROG);gl.useProgram(PROG);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(PROG,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(PROG,'a'),2,gl.FLOAT,false,0,0);
  U={};for(const k of['C','S','lo','ca','sa','far','mid','cq','seaL','ray','haze','L','tC','tD','tA','tB'])U[k]=gl.getUniformLocation(PROG,k);
  TX=['tC','tD','tA','tB'].map((n,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);const P_=(a,b)=>gl.texParameteri(gl.TEXTURE_2D,a,b),w=i>1?gl.REPEAT:gl.CLAMP_TO_EDGE;P_(gl.TEXTURE_WRAP_S,i===1?gl.REPEAT:w);P_(gl.TEXTURE_WRAP_T,w);P_(gl.TEXTURE_MAG_FILTER,gl.LINEAR);P_(gl.TEXTURE_MIN_FILTER,i===1?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);if(an&&i!==1)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.uniform1i(U[n],i);return t});
  gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,TS,TS,0,gl.RGB,gl.UNSIGNED_BYTE,null)}
GLV.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null});GLV.addEventListener('webglcontextrestored',()=>{openGL();paintWorld()});
function tiles(){const r=rng(41),g=Array.from({length:64},()=>({k:'',v:.12+r()*.88,w:r()})),e=document.createElement('canvas');e.width=e.height=1024;
  for(const live of[0,1]){paintOn(e,128,0,0,()=>{for(let y=-1;y<9;y++)for(let x=-1;x<9;x++)bareCell(x,y,g[(y+8)%8*8+(x+8)%8],1);for(let y=-1;y<9;y++)for(let x=-1;x<9;x++){const q=g[(y+8)%8*8+(x+8)%8];live?lifeCell(x,y,q,4.3,0):bareCell(x,y,q,2)}});gl.activeTexture(gl.TEXTURE2+live);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,e);gl.generateMipmap(gl.TEXTURE_2D)}}
function soilRow(y){ // une rangée du terrain, avec ce qui dépasse de la rangée suivante ; hors du terrain, on prolonge la couleur du bord
  const cells=fn=>{for(let j=y;j<y+2;j++)for(let x=-1;x<=N;x++){let u=x,v=j;if(!inside(u,v)){const d=Math.hypot(x+.5-MID,j+.5-MID),k=(RAY-.8)/d;u=Math.floor(MID+(x+.5-MID)*k);v=Math.floor(MID+(j+.5-MID)*k)}const g=G[key(u,v)];fn(x,j,u===x&&v===j?g:{k:'',v:.2+g.v*.8,w:.4},key(u,v))}};
  paintOn(strip,CQ,CQ,-y*CQ,()=>{cells((x,y,g)=>bareCell(x,y,g,1));cells((x,y,g)=>bareCell(x,y,g,2));cells((x,y,g,k)=>lifeCell(x,y,g,S.soil[k],S.sick[k]))});
  gl.activeTexture(gl.TEXTURE0);gl.texSubImage2D(gl.TEXTURE_2D,0,0,(y+1)*CQ,gl.RGB,gl.UNSIGNED_BYTE,strip)}
function paintWorld(){if(!gl)openGL();if(!gl)return;gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,DW,DH,0,gl.RGBA,gl.UNSIGNED_BYTE,GEO);tiles();paintLife()}
function paintLife(){if(!gl)return;dirty=false;row=-1;for(let y=-1;y<=N;y++)soilRow(y);gl.generateMipmap(gl.TEXTURE_2D);stamp_++}
function growLife(t){if(!gl)return;if(row===-1){if(!dirty||t-painted<1.2)return;dirty=false;row=0}soilRow(row-1);stamp_++;if(++row>N+1){gl.generateMipmap(gl.TEXTURE_2D);row=-1;painted=t}} // une rangée par image : aucun à-coup
function drawWorld(haze){ // l'image n'est recalculée que si la vue ou le sol change
  if(!gl){c.beginPath();c.arc(W/2,CY,RP*cam.z,0,7);c.fillStyle=hue(hue('#d9693f','#7d5140',LV.wet/100),'#6fae4f',LV.green/100);c.fill();return}
  const w=cv.width,h=cv.height;if(GLV.width!==w||GLV.height!==h){GLV.width=w;GLV.height=h}
  const ray=GROW?RAYS[0]+(RAY-RAYS[0])*ease(.3,3,GROW.t):RAY,L=[front(LV.temp),front(LV.wet),front(LV.green)],id=[w,h,CY,cam.z,VW.lo,VW.c,VW.s,haze,stamp_,ray,...L].join();
  if(id!==seenSol){seenSol=id;gl.viewport(0,0,w,h);const k=w/W;gl.uniform2f(U.C,w/2,h-CY*k);gl.uniform1f(U.S,RP*cam.z*k);gl.uniform1f(U.lo,VW.lo);gl.uniform1f(U.ca,VW.c);gl.uniform1f(U.sa,VW.s);gl.uniform1f(U.far,sv);gl.uniform1f(U.mid,MID);gl.uniform1f(U.cq,CQ);gl.uniform1f(U.seaL,SEA);gl.uniform1f(U.ray,ray);gl.uniform3f(U.haze,...[1,3,5].map(i=>parseInt(haze.slice(i,i+2),16)/255));gl.uniform3f(U.L,...L);gl.drawArrays(gl.TRIANGLES,0,3)}
  c.drawImage(GLV,0,0,W,H)}
