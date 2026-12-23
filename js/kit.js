// Ботик и Том: рисуются прямо в браузере, без картинок. Тот же код, что в рекламных роликах.
const W=1080,H=1920,PI=Math.PI,P2=2*PI;
let g;export const use=c=>{g=c};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,sg=(t,a,b)=>cl((t-a)/(b-a)),sin=Math.sin,cos=Math.cos,abs=Math.abs;
const E={out:k=>1-Math.pow(1-k,3),in:k=>k*k*k,io:k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,back:(k,c=1.7)=>1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
const rnd=i=>{const x=sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
// пружина: 0 -> 1 с перелётом и затуханием
const spr=(t,a,f=2.6,d=7.5)=>t<=a?0:1-Math.exp(-d*(t-a))*cos(P2*f*(t-a));
// дрожь после удара
const wob=(t,a,f=3.6,d=6)=>t<a?0:Math.exp(-d*(t-a))*sin(P2*f*(t-a));
const imp=(t,a,d=8)=>t<a?0:Math.exp(-d*(t-a));
const arc=(t,a,b)=>{const k=sg(t,a,b);return 4*k*(1-k)};
const beat=(t,k=6)=>{const q=((t%.5)+.5)%.5;if(q<.41)return Math.exp(-q*k);const u=(q-.41)/.09,a=Math.exp(-.41*k);return a+(1-a)*u*u*(3-2*u)};
const shade=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>Math.round(k<1?v*k:mix(v,255,k-1));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
const C={BLU:'#3b5bfd',BLD:'#2741cf',NAV:'#1d2350',LIM:'#c8f547',PNK:'#ff5fa8',RED:'#ff4b4b',ORG:'#ff9600',YEL:'#ffc800',GRN:'#46c93a',TEA:'#1cc9c0',VIO:'#8b5cff',SKY:'#38b6ff',CRM:'#fff4df',WHT:'#ffffff',GRY:'#e3e8f2'};
function at(x,y,r,sx,sy,f){g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(sx||1e-4,(sy??sx)||1e-4);f();g.restore()}
const fill=c=>{g.fillStyle=c;g.fill()};
const circ=(x,y,r,c)=>{g.beginPath();g.arc(x,y,Math.max(0,r),0,P2);fill(c)};
const ell=(x,y,a,b,c,r=0)=>{g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,P2);fill(c)};
const rr=(x,y,w,h,r,c)=>{g.beginPath();g.roundRect(x,y,w,h,r);c&&fill(c)};
// плашка с толстой нижней гранью
const key=(x,y,w,h,r,c,lip=14,lc)=>{rr(x,y+lip,w,h,r,lc||shade(c,.8));rr(x,y,w,h,r,c)};
const line=(p,w,c)=>{g.beginPath();g.moveTo(p[0],p[1]);p.length===4?g.lineTo(p[2],p[3]):p.length===6?g.quadraticCurveTo(p[2],p[3],p[4],p[5]):g.bezierCurveTo(...p.slice(2));g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.strokeStyle=c;g.stroke()};
const poly=(p,c,rd=0)=>{g.beginPath();for(let i=0;i<p.length;i+=2)g[i?'lineTo':'moveTo'](p[i],p[i+1]);g.closePath();if(rd){g.lineJoin='round';g.lineWidth=rd;g.strokeStyle=c;g.stroke()}fill(c)};
const starP=(x,y,R,r=.5,rot=0)=>{g.beginPath();for(let k=0;k<10;k++){const a=k/10*P2-PI/2+rot,q=k%2?R*r:R;g[k?'lineTo':'moveTo'](x+cos(a)*q,y+sin(a)*q)}g.closePath()};
const star=(x,y,R,c,rot=0)=>{starP(x,y,R,.52,rot);g.lineJoin='round';g.lineWidth=R*.28;g.strokeStyle=c;g.stroke();fill(c)};
const font=s=>{g.font=`900 ${s}px N`;g.textAlign='center';g.textBaseline='middle'};
/* ---- Ботик ---- */
// o: x,y (ступни) s sq turn(рад) lean eyes mouth aL aR (угол: 0 вниз, PI вверх) bL bR изгиб, gy — земля
var botik=function(t,F){const o=typeof F==='function'?F(t):F,q=typeof F==='function'?F(t-.045):o,n=typeof F==='function'?F(t+.01):o;
 const s=o.s||1,vx=(n.x-o.x)/.01/s,vy=(n.y-o.y)/.01/s,c=o.c||C.BLU,cd=o.cd||shade(c,.74),e=o.e||C.LIM,fm=o.form??1;
 const st=cl(abs(vy)/5200,0,.24)*(o.nost?0:1),sq=(o.sq||0)-st;const lean=(o.lean||0)+cl(vx/7000,-.28,.28);
 const air=o.gy!=null?cl((o.gy-o.y)/300,0,1):0;if(o.gy!=null)ell(o.x,o.gy+4,(120-50*air)*s,(20-8*air)*s,'rgba(15,15,60,.16)');
 g.save();g.translate(o.x,o.y);g.rotate(o.rot||0);g.scale(s*(1+sq*.75),s*(1-sq));
 const L=o.legs||0,turn=o.turn||0,ct=cos(turn),stn=sin(turn);
 // ноги
 if(fm>.05&&o.foot){for(const d of[-1,1]){const ph=o.foot[0]+(d>0?PI:0),v=o.foot[1],fx=cos(ph)*78*v+d*20,fy=-16-Math.max(0,sin(ph))*66*v;line([d*34,-84,d*34+cos(ph)*22+26*v,-50-Math.max(0,sin(ph))*22,fx,fy],44,d<0?cd:shade(c,.86));at(fx+12,fy+2,Math.max(0,sin(ph))*.6*v,1,1,()=>ell(0,0,38,21,shade(c,.62)))}}
 else if(fm>.05)for(const d of[-1,1]){const k=d<0?(o.lL||0):(o.lR||0),fx=d*(56+air*6)*mix(1,.75,abs(stn))+k*46+(o.sit?d*26:0),fy=-16-abs(k)*16+air*10+(o.sit?-6:0);line([d*52*mix(1,.75,abs(stn)),-84,d*60+k*10-vx*.012,-50,fx,fy],44*fm,cd);ell(fx+stn*12+(o.sit?d*6:0),fy+3,36*fm,o.sit?30*fm:21*fm,shade(c,.62))}
 g.transform(1,0,-lean,1,0,0);
 const BW=mix(236,284,fm),BH=mix(236,226,fm),BR=mix(118,90,fm),cy=mix(-118,-158,fm);
 // руки
 const arm=d=>{if(fm<.05)return;const a=(d<0?o.aL:o.aR)??.3,b=(d<0?o.bL:o.bR)??.35,len=(o.al||112)*fm,sx=d*(BW/2-18)*mix(1,.5,abs(stn)),sy=cy+8,hx=sx+d*sin(a)*len-vx*.012,hy=sy+cos(a)*len+vy*.012*(a>1.5?1:-.3),mx=(sx+hx)/2+d*cos(a)*len*b,my=(sy+hy)/2-sin(a)*len*b*-.6;line([sx,sy,mx,my,hx,hy],42*fm,o.front?shade(c,.86):cd);circ(hx,hy,29*fm,shade(c,o.front?.92:.86));const it=d<0?o.iL:o.iR;it&&at(hx,hy,0,1,1,()=>it(a))};
 if(!o.front){arm(-1);arm(1)}
 // антенна
 if(fm>.05){const ax=(q.x-o.x)*.55/s+(o.ant||0)*60+sin(t*P2)*5,ay=(q.y-o.y)*.3/s,ty=cy-BH/2-66*fm-ay*.4;line([0,cy-BH/2+10,ax*.15,cy-BH/2-30,ax,ty],17*fm,cd);if(!o.noBall){circ(ax,ty,25*fm,e);circ(ax-7,ty-8,7*fm,'rgba(255,255,255,.75)')}else circ(ax,ty,11,cd)}
 // корпус
 rr(-BW/2,cy-BH/2,BW,BH,BR,c);g.save();g.clip();
 g.beginPath();g.rect(-200,cy-160,400,400);g.ellipse(-8,cy-34,BW*.62,BH*.66,0,0,P2);g.fillStyle=cd;g.globalAlpha=.55;g.fill('evenodd');g.globalAlpha=1;
 rr(-BW/2+40,cy-BH/2+15,66,17,9,'rgba(255,255,255,.38)');circ(-BW/2+124,cy-BH/2+23,8.5,'rgba(255,255,255,.38)');
 // лицо ездит по корпусу при повороте
 if(ct>.02){g.translate(stn*BW*.52,0);g.scale(mix(.35,1,ct),1);const fw=mix(190,220,fm),fh=mix(130,136,fm);
  for(const d of[-1,1])ell(d*104,cy+88,21,12,'#ff9ccb');
  rr(-fw/2,cy-6-fh/2,fw,fh,58,C.NAV);g.save();g.clip();poly([-fw/2+18,cy-90,-fw/2+78,cy-90,-fw/2-2,cy+80,-fw/2-62,cy+80],'rgba(255,255,255,.07)');g.restore();
  face2(t,o,cy-10,e)}
 else{rr(-30,cy-30,60,60,18,cd);for(let i=0;i<3;i++)rr(-18,cy-15+i*13,36,6,3,c)}
 g.restore();
 if(o.front){arm(-1);arm(1)}
 o.top&&o.top(cy-BH/2);
 g.restore()}
function face2(t,o,y,e){const ey=o.eyes||'open',lx=(o.lx||0)*13,ly=(o.ly||0)*9,p=(t+(o.bo||0)+.6)%2.9,bl=p<.13?sin(p/.13*PI):0,z=1+(o.pop||0);
 for(const d of[-1,1]){const x=d*47+lx,yy=y-8+ly,w=(d>0&&ey==='wink')?'happy':ey==='wink'?'open':ey;
  if(w==='happy'){g.beginPath();g.arc(x,yy+13,24,PI*1.1,PI*1.9);g.lineWidth=13;g.lineCap='round';g.strokeStyle=e;g.stroke()}
  else if(w==='star')star(x,yy,24*(1+.14*sin(t*P2*2)),'#ffd21f',sin(t*7+d)*.2);
  else if(w==='heart'){at(x,yy+2,0,1+.16*beat(t),1+.16*beat(t),()=>{g.beginPath();g.moveTo(0,24);g.bezierCurveTo(-46,-6,-22,-36,0,-13);g.bezierCurveTo(22,-36,46,-6,0,24);fill('#ff6aa8')})}
  else if(w==='swirl'){g.beginPath();for(let a=0;a<13;a+=.3)g.lineTo(x+cos(a+t*12)*a*2,yy+sin(a+t*12)*a*2);g.lineWidth=7;g.strokeStyle=e;g.stroke()}
  else{const W2=(w==='wide'?33:27)*z,H2=(w==='wide'?36:30)*z*(1-.92*bl);ell(x,yy,W2,H2,e);if(bl<.6){circ(x+9+lx*.3,yy-10+ly*.3,w==='wide'?8:9,'#fff');circ(x-8+lx*.3,yy+11+ly*.3,4,'rgba(255,255,255,.8)')}
   if(w==='sly'){g.fillStyle=C.NAV;g.fillRect(x-40,yy-44,80,36)}}
  if(o.brow){line([x-15,yy-41-o.brow*d*0-(d*-o.brow*7),x+15,yy-41-(d*o.brow*7)],9,e)}}
 const m=o.mouth||'smile',k=o.mk??1,my=y+38+ly*.7,mx=lx*.8;
 if(m==='smile'){g.beginPath();g.moveTo(mx-19,my-5);g.quadraticCurveTo(mx,my+14,mx+19,my-5);g.lineWidth=10;g.lineCap='round';g.strokeStyle=e;g.stroke()}
 else if(m==='open'){const h=8+22*k;g.beginPath();g.moveTo(mx-25,my-9);g.quadraticCurveTo(mx,my-5,mx+25,my-9);g.quadraticCurveTo(mx+25,my-9+h,mx,my-9+h);g.quadraticCurveTo(mx-25,my-9+h,mx-25,my-9);g.closePath();g.lineJoin='round';g.lineWidth=6;g.strokeStyle=e;g.stroke();fill(e);g.save();g.clip();ell(mx,my-6+h,16,12*k,'#ff7fb0');g.restore()}
 else if(m==='o')ell(mx,my+3,12+4*k,8+12*k,e);
 else if(m==='chew')ell(mx+sin(t*26)*7,my,15,6+5*abs(sin(t*26)),e);
 else if(m==='flat')line([mx-14,my,mx+14,my],10,e);
 else if(m==='wave')line([mx-22,my+3,mx-8,my-14,mx+8,my+18,mx+22,my-2],9,e)}
/* ---- Том ---- */
let TO0;const TO='#ff9a2e',TD='#e8740c',TC='#fff1dc',TK='#3b2030';
var tom=function(t,o){const s=o.s||1,q=o.sq||0;if(o.gy!=null)ell(o.x,o.gy+3,92*s,15*s,'rgba(15,15,60,.15)');g.save();g.translate(o.x,o.y);g.rotate(o.rot||0);g.scale(s*(1+q*.7)*(o.flip?-1:1),s*(1-q));
 const w=sin(t*P2+(o.tp||0)),eyes=o.eyes||'open';
 line([44,-26,120,-10,128+w*16,-84,92+w*26,-140],26,TO);circ(92+w*26,-140,13.4,TC);
 for(const d of[-1,1])ell(d*44,-12,30,16,TC);
 g.beginPath();g.moveTo(0,-170);g.bezierCurveTo(64,-160,84,-60,74,-24);g.bezierCurveTo(66,4,-66,4,-74,-24);g.bezierCurveTo(-84,-60,-64,-160,0,-170);fill(TO);g.save();g.clip();if(!o.back)ell(0,-46,42,62,TC);else for(let i=0;i<3;i++)rr(-34,-120+i*30,68,12,6,TD);g.fillStyle='rgba(200,80,0,.18)';g.beginPath();g.ellipse(0,20,90,40,0,0,P2);g.fill();for(const d of[-1,1])for(const k of[0,1])line([d*92,-58-k*28,d*62,-54-k*28],12,TD);g.restore();
 const arm=(d,a)=>{const x=d*50,y=-116,ln=66+56*Math.max(0,-cos(a)),hx=x+d*sin(a)*ln,hy=y+cos(a)*ln;line([x,y,(x+hx)/2+d*18*cos(a),(y+hy)/2+6,hx,hy],27,'#f88a1a');circ(hx,hy,18,TC)};
 arm(-1,o.aL??.12);arm(1,o.aR??.12);
 g.translate((o.hx||0),-206+(o.hy||0));g.rotate((o.hr||0)+w*.03);
 const tw=Math.max(0,sin(t*2.1)-.9)*3;
 for(const d of[-1,1]){at(d*66,-48,d*(.18+tw*.4),1,1,()=>{poly([-30,18,d*8,-56,32,18],TO,20);if(!o.back)poly([-14,14,d*7,-30,17,14],'#ff9fa6',10)})}
 g.beginPath();g.moveTo(0,-82);g.bezierCurveTo(78,-84,112,-44,110,4);g.bezierCurveTo(110,60,58,78,0,78);g.bezierCurveTo(-58,78,-110,60,-110,4);g.bezierCurveTo(-112,-44,-78,-84,0,-82);fill(TO);g.save();g.clip();
 for(const[x,l]of[[-28,24],[0,34],[28,24]])line([x,-88,x*.85,-88+l],14,TD);for(const d of[-1,1])for(const k of[0,1])line([d*120,-6+k*26,d*(90-k*5),-1+k*22],12,TD);if(o.back)for(const k of[0,1])line([-40,-20+k*30,40,-20+k*30],12,TD);
 g.restore();
 if(!o.back){const lx=(o.lx||0)*9,ly=(o.ly||0)*7;g.translate((o.tn||0)*16,0);ell(0,46,54,33,TC);for(const d of[-1,1])ell(d*76,30,17,10,'#ff9fa6');
  const p=(t+.9)%3.3,bl=p<.13?sin(p/.13*PI):0;
  for(const d of[-1,1]){const x=d*44,y=-4;if(eyes==='happy'){g.beginPath();g.arc(x,y+10,20,PI*1.1,PI*1.9);g.lineWidth=10;g.lineCap='round';g.strokeStyle=TK;g.stroke()}else{const z=eyes==='wide'?1.22:1;ell(x+lx*.4,y+ly*.4,19*z,25*z*(1-.92*bl),TK);if(bl<.6){circ(x+6+lx,y-9+ly,7.5*z,'#fff');circ(x-6+lx,y+9+ly,3.5*z,'#fff')}}}
  ell(0,26,11,7.5,'#ff6f80');
  if(o.mouth==='open'){g.beginPath();g.moveTo(-20,40);g.quadraticCurveTo(0,46,20,40);g.quadraticCurveTo(20,68,0,68);g.quadraticCurveTo(-20,68,-20,40);fill('#8c2338');g.save();g.clip();ell(0,68,13,10,'#ff7f8e');g.restore()}else{line([-20,40,-10,54,0,40],6.5,TK);line([0,40,10,54,20,40],6.5,TK)}
  for(const d of[-1,1])for(const k of[0,1])line([d*80,44+k*13,d*132,40+k*20+sin(t*5+k)*3],5,'rgba(90,40,20,.55)')}
 g.restore()}

const phones=y=>{g.beginPath();g.arc(0,y+82,128,PI*1.06,PI*1.94);g.lineWidth=20;g.lineCap='round';g.strokeStyle=C.PNK;g.stroke();for(const d of[-1,1])key(d*146-26,y+62,52,92,24,C.PNK,8)};
const Q={x:300,y:560,s:1,nost:1},br=t=>.018*sin(t*P2);
// позы: каждая повторяется раз в 3 секунды, рисуется в поле 600×600
export const poses={
 hello:t=>botik(t,u=>({...Q,sq:br(u),eyes:'happy',mouth:'open',mk:.8+.2*sin(u*P2*2),aL:.5+.08*sin(u*P2),aR:2.45+.38*sin(u*P2*2),rot:.03*sin(u*P2)})),
 listen:t=>botik(t,u=>({...Q,sq:.03*(.5-.5*cos(u*P2*2)),mouth:'smile',aL:.4+.12*sin(u*P2),aR:.4-.12*sin(u*P2),rot:.055*sin(u*P2),noBall:1,top:phones})),
 cheer:t=>botik(t,u=>{const k=((u%1)+1)%1,h=k<.6?sin(k/.6*PI):0;return{...Q,y:560-h*46,sq:k>=.6?.09*sin((k-.6)/.4*PI):-.04*h,eyes:'happy',mouth:'open',aL:2.3+.4*h,aR:2.3+.4*h}}),
 oops:t=>botik(t,u=>({...Q,sq:br(u),eyes:'open',mouth:'o',mk:.6,aL:.4,aR:2.7+.1*sin(u*P2*2),rot:.05+.02*sin(u*P2),lx:.4*sin(u*P2/3)})),
 tom:t=>tom(t,{x:300,y:560,s:1.2,sq:br(t),mouth:'open',hr:.03*sin(t*P2)})
};
