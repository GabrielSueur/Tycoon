// Dessin des animaux et du landau
const disc=(x,y,rx,ry,col,rot=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,rot,0,7);c.fillStyle=col;c.fill()};
const PETS={
 papillon(a,t){const f=Math.abs(Math.sin(t*9+a.n))*.85+.15,[p,q]=[['#ff9a3d','#ffd36b'],['#5aa9ec','#bfe2ff'],['#f27aa8','#ffd0e0'],['#fff','#ffe79a'],['#a684e0','#dccbff']][a.n%5];
  for(const s of[-1,1]){disc(s*2.5*f,-1.5,2.9*f,3,p,s*.5);disc(s*2*f,1.7,2*f,2,p,-s*.4);disc(s*2.6*f,-1.6,1.3*f,1.5,q,s*.5)}line([[0,-2.6],[0,2.6]],'#3a2a2c',1.1)},
 oiseau(a,t){const[p,q,r]=[['#4f8fd0','#35689f','#f6d9b8'],['#d9694f','#9c4434','#f7e3cc'],['#e8b93a','#a97e1d','#fff3cf'],['#7b6a63','#57483f','#e9ddd0']][a.n%4],up=a.act==='fly'?Math.sin(t*13+a.n):0,nod=a.act==='fly'?0:Math.sin(t*2.6+a.n)>.9?1.3:0;
  if(a.act==='fly'){poly([[-1,-2.5],[2,-2.5],[-3,-3-up*8]],q);poly([[-4,-2.5],[-9,-3.6],[-8.6,-.8]],q);disc(0,-2.5,4.6,2.5,p);disc(.8,-1.7,3,1.5,r);poly([[-2,-3],[2.4,-3],[-1,-3-up*9]],p)}
  else{line([[0,0],[0,-2]],'#8a5a2c',.9);line([[1.5,0],[1.5,-2]],'#8a5a2c',.9);poly([[-3,-4.6],[-8,-2.2],[-7.2,-.6],[-2.4,-2.4]],q);disc(0,-4.3,4,3.2,p,-.25);disc(1.2,-3.5,2.4,2.1,r);disc(-1,-4.5,2.6,1.7,q,.3)}
  const h=a.act==='fly'?[4.4,-3.6]:[2.9,-7.4+nod];disc(...h,2.5,2.4,p);poly([[h[0]+2,h[1]-.7],[h[0]+4.8,h[1]+.3],[h[0]+2,h[1]+1]],'#f0a030');disc(h[0]+.9,h[1]-.5,.55,.6,'#2b2022')},
 canard(a,t){const male=a.n%2,[p,q]=male?['#cfc7bd','#8d7a6a']:['#b98a5c','#8a6140'],fl=a.act==='fly',dip=!fl&&Math.sin(t*.7+a.n*2)>.93;
  if(!fl){c.globalAlpha=.55;c.beginPath();c.ellipse(-.6,.4,8+Math.sin(t*2+a.n)*.8,3.2,0,0,7);c.strokeStyle='#e4f6ff';c.lineWidth=.9;c.stroke();c.globalAlpha=1}
  const b=fl?0:Math.sin(t*2+a.n)*.3;poly([[-4,-3.4+b],[-8.2,-5+b],[-5,-.6+b]],q);disc(-.4,-2.2+b,5.8,3,p);if(fl){const w=Math.sin(t*14+a.n)*8;poly([[-3,-3.4],[2,-3.4],[-2,-3.4-w]],q)}else disc(-1.4,-2.8+b,3.8,1.9,q,-.1);
  const h=dip?[6.4,-1]:[5,-7.4+b];if(!dip)line([[3.6,-3+b],[4.7,-6.4+b]],male?'#3c7d55':p,2.7);if(male&&!dip)line([[3.4,-4+b],[5.2,-4.3+b]],'#fff',1);disc(...h,2.6,2.4,male?'#2f7a50':'#a87a4e');poly([[h[0]+2,h[1]-.6],[h[0]+5.2,h[1]+.5],[h[0]+2,h[1]+1.2]],'#f2a832');disc(h[0]+.8,h[1]-.7,.55,.6,'#20181a')},
 lapin(a,t){const[p,q]=[['#c9a684','#a47f5f'],['#f4efe8','#cfc5b8'],['#9a8f8a','#756b67']][a.n%3],go=a.act==='go',k=go?Math.abs(Math.sin(a.d*9)):0,y=-k*4.5,eat=!go&&Math.sin(t*1.3+a.n)>.1;
  c.translate(0,y);disc(-5,-3.4,1.9,1.8,'#fff');disc(-1.2,-3.5,4.5,3.5,p,go?-.15:0);disc(-2.8,-2.3,2.7,2.3,q);line([[2,-1.4],[3.4+k*1.6,-.3]],q,1.7);line([[-3.4,-.5],[-1.2-k*2,-.2]],q,1.7);
  const h=eat?[4,-3.6]:[3.3,-6.8],e=go?-2.6:Math.sin(t*3+a.n)*.3;for(const[x,col]of[[-.9,q],[.6,p]])line([[h[0]+x,h[1]-1.4],[h[0]+x-.8+e,h[1]-6.6+Math.abs(e)*.5]],col,1.9);disc(...h,2.7,2.3,p);disc(h[0]+1,h[1]-.5,.6,.7,'#2b2022');disc(h[0]+2.6,h[1]+.3,.55,.45,'#e58f8f')},
 poisson(a){const j=a.j<0?-a.j/.9:-1,col=['#f08a3c','#e8c24a','#dfe6ea'][a.n%3];
  if(j<0||j>1){c.globalAlpha=.38;disc(0,0,5,1.9,'#143a5a');poly([[-4,0],[-8,-2],[-8,2]],'#143a5a');c.globalAlpha=1;return}
  c.globalAlpha=(1-j)*.9;c.strokeStyle='#e9f8ff';c.lineWidth=1.2;c.beginPath();c.ellipse(-5+(j>.7?11:0),1,3+j*7,1.3+j*3,0,0,7);c.stroke();c.globalAlpha=1;
  c.translate(-6+j*12,-Math.sin(j*Math.PI)*15);c.rotate(-1+j*2);disc(0,0,5,2.3,col);poly([[-4,0],[-8,-2.8],[-7.4,2.6]],col);disc(.4,.8,3.4,1.1,'#ffffff90');disc(3,-.5,.6,.6,'#20181a')},
 cerf(a,t){const go=a.act==='go',s=go?Math.sin(a.d*(a.v>1?7:11)):0,eat=!go&&Math.sin(t*.6+a.n*1.7)>0,p='#b87a4a',q='#8f5b35',male=a.n%3===1,y=go?-Math.abs(s)*(a.v>1?3:.8):0;
  c.translate(0,y);for(const[x,k]of[[-5.4,-1],[4.2,1]])line([[x,-9],[x+k*s*2.6,-.4]],'#7a4c2c',1.7);disc(-.6,-11,7.4,3.9,p);for(const[x,k]of[[-6.4,1],[5.4,-1]])line([[x,-9.5],[x+k*s*2.6,0]],q,1.9);disc(-7.6,-12.2,1.7,2,'#fff');for(const[x,z]of[[-4,-13],[-1.5,-12.2],[1,-13.2],[-2.8,-10.8]])disc(x,z,.75,.7,'#f0d8b8');
  const h=eat?[12,-4]:[9.4,-20];line([[5,-12.5],[h[0]-1.4,h[1]+1.6]],p,3.4);line([[h[0]-1.6,h[1]-.6],[h[0]-4,h[1]-3]],q,1.9);if(male)for(const k of[-1,1.6]){line([[h[0]-.6+k*.4,h[1]-2],[h[0]-1.4+k,h[1]-8.4]],'#6e4a30',1.1);line([[h[0]-1+k*.7,h[1]-5],[h[0]+1.4+k,h[1]-7.2]],'#6e4a30',1)}
  disc(h[0],h[1],2.9,2.2,p,eat?.8:.25);disc(h[0]+(eat?1.5:2.6),h[1]+(eat?2:.7),.9,.8,'#2b2022');disc(h[0]+.4,h[1]-.7,.6,.7,'#2b2022')}};
const PSIZE={papillon:1,oiseau:.95,canard:.95,lapin:1.05,poisson:1,cerf:1.1};
ART.pet=(a,t)=>{const[x,y]=P(a.x,a.y),[u,v]=P(a.x,a.y,a.z||0),on=sel?.pet===a.id;if(on){c.beginPath();c.ellipse(x,y,11,5,0,0,7);c.fillStyle='#ffffffb0';c.fill()}
  if(a.k!=='poisson'&&a.k!=='canard'&&(a.k!=='oiseau'||a.act==='fly')){c.globalAlpha=a.k==='papillon'?a.v??1:1;disc(x,y,a.k==='cerf'?8.5:a.k==='papillon'?2.4:5,a.k==='cerf'?3.2:a.k==='papillon'?1.1:2,'#3a1f2440');c.globalAlpha=1}
  if(a.k==='papillon')c.globalAlpha=a.v??1;c.save();c.translate(u,v);const s=PSIZE[a.k];c.scale(a.dir<0?-s:s,s);PETS[a.k](a,t);c.restore();c.globalAlpha=1;
  if(on)label(FAUNA[a.k].name,x,v-(a.k==='cerf'?30:16))};
const label=(m,x,y)=>{c.font='800 13px "Baloo 2",system-ui,sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#35202c';c.fillStyle='#fff';c.strokeText(m,x,y);c.fillText(m,x,y)};
/* landau, dans le repère du parent qui le pousse */
function pram(t,roll){const col='#e9785a',d='#b34e38';for(const x of[9,17]){c.beginPath();c.arc(x,-1.8,1.9,0,7);c.fillStyle='#fff';c.fill();c.strokeStyle='#4a4048';c.lineWidth=1.1;c.stroke();line([[x,-1.8],[x+Math.cos(roll)*1.6,-1.8+Math.sin(roll)*1.6]],'#4a4048',.7)}
  line([[5.6,-11],[9,-7.5]],'#4a4048',1.3);line([[9,-3.4],[16,-6]],'#4a4048',1);line([[17,-3.4],[10,-6]],'#4a4048',1);
  c.beginPath();c.moveTo(7.4,-9.4);c.lineTo(19,-9.4);c.quadraticCurveTo(18.4,-4,13,-4);c.quadraticCurveTo(8,-4,7.4,-9.4);c.fillStyle=col;c.fill();disc(11.4,-10.2,2.1,1.9,'#f0cdb0');disc(11.4,-9,2.8,1.1,'#fff3df');
  c.beginPath();c.moveTo(13,-9.4);c.arc(13,-9.4,6,-Math.PI/2,0);c.closePath();c.fillStyle=d;c.fill();line([[7.4,-9.4],[19,-9.4]],'#fff3df',1.2)}
