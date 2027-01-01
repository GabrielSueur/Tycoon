// Le sol d'une case : terrain nu et sol vivant
const hue=(a,b,t)=>{const n=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),x=n(a),y=n(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const part=(v,a)=>Math.max(0,Math.min(1,v-a));
function bareCell(x,y,g,pass){const{v,w}=g; // 1 : couleur, 2 : détails
  if(pass<2)return quad(x-.01,y-.01,1.02,1.02,{ice:v>.5?'#b9e4f0':'#a5d8ea',ore:v>.5?'#8d4a4c':'#84454a',fault:'#8a3436'}[g.k]||['#d9693f','#dd7045','#d5633c','#e0774a'][v*4|0]);
  if(g.k==='ice'){line([P(x+.2,y+.3),P(x+.5,y+.45),P(x+.45+w*.3,y+.8)],'#fff',1.3);line([P(x+.5,y+.45),P(x+.85,y+.3+v*.2)],'#e8fbff',1.3)}
  else if(g.k==='fault'){const q=[P(x,y+.4+v*.2),P(x+.35,y+.6),P(x+.6,y+.35),P(x+1,y+.5+w*.1)];line(q,'#4a1a24',6);line(q,'#ff9a2e',2.4)}
  else if(!g.k){if(v<.12){oval(x+.5,y+.5,.34,0,'#b34e33');oval(x+.53,y+.54,.28,-1,'#c65b3a')}else if(w<.3){oval(x+v,y+w*2+.2,.05,0,'#a8452f');oval(x+v+.02,y+w*2+.17,.04,2,'#f09a6c')}else if(w>.8)line([P(x+.1,y+v),P(x+.5,y+v+.06),P(x+.9,y+v)],'#c65b3a',1.5)}}
function lifeCell(x,y,g,q,i){ // le sol vivant d'une case : q = état (0 à 6), i = jaunissement
  const cell=(x,y,col,a)=>{if(a>0){c.globalAlpha=a;quad(x-.01,y-.01,1.02,1.02,col);c.globalAlpha=1}};
  if(!q)return;const h=part(q,0),w=part(q,1),e=part(q,2),a=g.k==='fault'?.35:g.k==='ore'?.55:1;
    if(g.k==='ice'){cell(x,y,['#4fa6cf','#58aed4'][g.v*2|0],h);if(h<1||e<1){c.globalAlpha=1-e*.7;quad(x+.2,y+.25,.3*(1.6-h),.25*(1.6-h),'#dff4fb');c.globalAlpha=1}c.globalAlpha=h;line([P(x+.2,y+.7),P(x+.45,y+.66),P(x+.7,y+.72)],'#bfe8f7',1.3);c.globalAlpha=1;return}
    cell(x,y,['#c4825a','#bf7c55','#c98a61','#ba7750'][g.v*4|0],h*.9*a);cell(x,y,['#7d5140','#84563f','#775043','#8a5b45'][g.v*4|0],w*.9*a);
    const G1=['#6fae4f','#7ab957','#65a448','#84c061'][g.v*4|0],col=hue(hue(G1,['#5b9c41','#67a94a','#549639','#70b04f'][g.v*4|0],part(q,4)*.8),'#cdb55a',i);cell(x,y,col,e*a);
    if(!g.k&&g.v<.12&&w>0){c.globalAlpha=w;oval(x+.5,y+.5,.2+w*.16,0,'#3f93bd');oval(x+.47,y+.47,.14+w*.13,0,'#6cc0e2');c.globalAlpha=1}
    else if(e>.3&&!g.k){c.globalAlpha=e;const d=hue('#4c8a38','#a48c3e',i),l=hue('#a5d880','#e6d488',i);
      const F1=part(q,4),tufts=3+Math.round(F1*4);for(let n=0;n<tufts;n++){const u=x+.15+(g.v*7+n*.27)%.75,v=y+.15+(g.w*9+n*.41)%.75,[m,o]=P(u,v);line([[m-2,o-3.5],[m,o],[m+2,o-4]],n%2?d:l,1.3)}
      if(g.w>.55&&g.w<.7&&i<.5){for(let n=0;n<3;n++)oval(x+.25+n*.24,y+.3+(g.v*5+n*.37)%.5,.032,2,['#fff','#ffe08a','#f4b6cf'][n])}
      if(F1>.15&&g.w>.12&&g.w<=.5&&i<.5){const m=1+Math.round(F1*4);for(let n=0;n<m;n++)oval(x+.14+(g.w*11+n*.31)%.72,y+.14+(g.v*13+n*.43)%.72,.042,2,[['#fff','#ffe9b0'],['#f4b6cf','#fff'],['#c9b6ee','#fff'],['#ffe08a','#fff']][g.v*4|0][n%2])}c.globalAlpha=1}
}
