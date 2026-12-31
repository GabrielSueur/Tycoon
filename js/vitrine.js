// Ville de démonstration au niveau maximal, juste avant la première pluie (index.html?vitrine)
const PLAN={solar:'7,1 8,1 9,1 10,1 11,1 12,1 7,2 8,2 9,2 10,2 11,2 12,2 7,3 8,3 9,3 10,3 11,3 12,3',battery:'5,2 6,2 6,3 13,2 13,3',mine:'10,4 11,4 12,4 10,5',drill:'3,4 4,4 5,4 4,5 3,3 4,3 5,5 3,5',kiln:'13,5 14,5',heater:'15,4 16,3 5,11 4,12',oxygen:'16,11 17,11',green:'4,7 5,7 6,7 3,9 4,9 5,9',nursery:'3,14 15,15 2,8 15,7',
 module:'7,12 8,12 10,12 11,12 6,14 7,14 9,14 10,14 6,10 7,10 10,16 11,16 8,7 11,7 15,9 14,8',park:'9,12 8,14 11,14 9,7 9,16 7,9',shop:'14,10 14,11',school:'6,12',clinic:'12,12',station:'12,17'};
function vitrine(){S=fresh(3);S.name='Ocra';makeMap();Object.assign(S,{landed:true,era:1,free:true,air:100,pop:100,flights:18,goal:GOALS.length-1,metal:450,glass:450,money:42000,water:300,food:300,clock:DAY.len*24+6,calm:150,keep:{metal:200,glass:200}});for(const k of['meteor','aurora','storm','party','wreck'])S.seen[k]=1;
  for(const t in PLAN)for(const q of PLAN[t].split(' ')){const[x,y]=q.split(',').map(Number),g=G[key(x,y)];if(!inside(x,y)||isBase(x,y)||at(x,y)||g.k==='rock'||B[t].on&&g.k!==B[t].on){console.warn('plan',t,q);continue}S.b.push({t,x,y,l:t==='station'?1:t==='module'?4:3,on:true,...(B[t].cap?{e:B[t].cap*MULT[3]}:{})})}
  for(const b of[...S.b].sort((a,b)=>Math.hypot(a.x-10,a.y-9)-Math.hypot(b.x-10,b.y-9)))if(!linked(b)){const p=linkPath(b);if(p)pave(p)}
  for(let k=0;k<N*N;k++)if(inside(k%N,k/N|0)&&!isBase(k%N,k/N|0))S.soil[k]=6;
  relink();staff();survey();for(let i=0;i<8;i++)S.kids.push(Object.assign(person(),{kid:1,m:.95,act:'look',w:i*.4,x:9.2+i%4*.2,y:12.7}));
  S.folk.forEach((f,i)=>{f.m=.95;f.ed=1;f.o=1;const h=f.h||[9,12];f.x=h[0]+.2+i%3*.3;f.y=h[1]+1.02;f.act='look';f.w=i%7*.3});F=flow();
  for(let i=0;i<300;i++)tick(.1);S.ev=null;S.ship=null;FX=[];COINS=[];SPROUT=[];return JSON.parse(JSON.stringify(S))}
