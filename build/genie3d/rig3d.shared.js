function zap(side,p){if(quiet())return;p=stagePt(p);const f=fingertip(side);const n=12;for(let i=0;i<n;i++){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',f.x);c.setAttribute('cy',f.y);c.setAttribute('r',3+Math.random()*4);c.setAttribute('fill',['#ffe27a','#fff','#2ee6d6','#c9b8ff'][i%4]);FX.appendChild(c);
  const mx=(f.x+p.x)/2+(Math.random()-.5)*120,my=Math.min(f.y,p.y)-60-Math.random()*80;
  c.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${mx-f.x}px,${my-f.y}px)`,opacity:1,offset:.5},{transform:`translate(${p.x-f.x+(Math.random()-.5)*40}px,${p.y-f.y+(Math.random()-.5)*30}px)`,opacity:0}],{duration:520+i*28,easing:'cubic-bezier(.4,0,.2,1)'}).onfinish=()=>c.remove();}
 setTimeout(()=>sparkleAt(p.x,p.y),520);}
function sparkleAt(x,y){if(quiet())return;for(let i=0;i<8;i++){const s=document.createElementNS('http://www.w3.org/2000/svg','path');const r=6+Math.random()*8;s.setAttribute('d',`M${x} ${y-r}L${x+r*.25} ${y-r*.25}L${x+r} ${y}L${x+r*.25} ${y+r*.25}L${x} ${y+r}L${x-r*.25} ${y+r*.25}L${x-r} ${y}L${x-r*.25} ${y-r*.25}Z`);s.setAttribute('fill',i%2?'#fff':'#ffe27a');FX.appendChild(s);
  const a=Math.random()*6.28,d=30+Math.random()*60;s.animate([{transform:'translate(0,0) scale(.2)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(1)`,opacity:0}],{duration:600+Math.random()*300,easing:'ease-out'}).onfinish=()=>s.remove();}}
/* automatic reactions: whenever something appears on the slide, he points, presents or glances at it */
let lastReact=0;const reacted=new WeakSet();let reactQ=null;
function react(e){const now=performance.now();if(now<lockReact||now-lastReact<950||reacted.has(e))return;
 const p=stagePt(e);if(!p||p.w*p.h<5000||p.x>1500)return;reacted.add(e);lastReact=now;
 const r=Math.random();
 if(r<.55)pointAt(p,{hand:'point',ms:1150});
 else if(r<.85)pointAt(p,{hand:'open',ms:1250,zap:Math.random()<.5});
 else{lookAt(p);FK.bi.vel+=4;FK.bo.vel+=4;R.nod.vel+=60;}}
function watchContent(){const mo=new MutationObserver(ms=>{let cand=null;
 for(const m of ms){const t=m.target;
  if(m.type==='childList'){m.addedNodes.forEach(n=>{if(n.nodeType===1&&(n.classList.contains('pop')||n.classList.contains('stamp')))cand=n;});}
  else if(m.type==='attributes'&&t.nodeType===1){if(m.attributeName==='class'&&(t.classList.contains('on')||t.classList.contains('pop')))cand=t;
   else if(m.attributeName==='style'&&t.style.opacity==='1'&&(m.oldValue||'').includes('opacity'))cand=t;}}
 if(cand){clearTimeout(reactQ);const c=cand;reactQ=setTimeout(()=>react(c),40);}});
 mo.observe($('#content'),{subtree:true,childList:true,attributes:true,attributeFilter:['class','style'],attributeOldValue:true});}
watchContent();
/* sparkles & smoke wisps on a canvas behind the genie */
const GFX=document.createElement('canvas');GFX.width=1920;GFX.height=1080;GFX.id='gfx';
GFX.style.cssText='position:absolute;left:0;top:0;width:1920px;height:1080px;pointer-events:none;z-index:19';
G.wrap.parentNode.insertBefore(GFX,G.wrap);const gx=GFX.getContext('2d');
function sprite(r,stops){const c=document.createElement('canvas');c.width=c.height=r*2;const g=c.getContext('2d');const gr=g.createRadialGradient(r,r,0,r,r,r);stops.forEach(([o,col])=>gr.addColorStop(o,col));g.fillStyle=gr;g.fillRect(0,0,r*2,r*2);return c;}
const SPRT={smoke:sprite(64,[[0,'rgba(205,190,255,.6)'],[.45,'rgba(160,140,255,.22)'],[1,'rgba(120,100,240,0)']]),
 gold:sprite(32,[[0,'rgba(255,252,230,1)'],[.22,'rgba(255,220,130,.75)'],[1,'rgba(255,190,90,0)']]),
 vio:sprite(32,[[0,'rgba(250,245,255,1)'],[.22,'rgba(190,160,255,.75)'],[1,'rgba(140,110,255,0)']])};
const ORB=Array.from({length:30},()=>({a:Math.random()*6.28,r:.45+Math.random()*.55,va:(.15+Math.random()*.3)*(Math.random()<.5?1:-1),y:Math.random(),vy:.03+Math.random()*.05,sz:1.6+Math.random()*2.6,p:Math.random()*6,gold:Math.random()<.5}));
const WISP=[];let wispAcc=0,fxOn=true;
function star(x,y,s,a,gold){gx.globalAlpha=a;gx.drawImage(gold?SPRT.gold:SPRT.vio,x-s*4,y-s*4,s*8,s*8);gx.globalAlpha=a*.8;gx.strokeStyle=gold?'#fff3c4':'#efe6ff';gx.lineWidth=1;
 gx.beginPath();gx.moveTo(x-s*3,y);gx.lineTo(x+s*3,y);gx.moveTo(x,y-s*3);gx.lineTo(x,y+s*3);gx.stroke();}
function drawGFX(dt,t,talk){gx.clearRect(0,0,1920,1080);
 if(!fxOn||G.genieAll.style.opacity!=='1'||!$('#gstage').classList.contains('on'))return;
 const k=1.45*.8*G.sc;
 if(tailSamples.length){wispAcc+=dt*(14+talk*8);while(wispAcc>1){wispAcc--;const sm=tailSamples[6+Math.floor(Math.random()*(tailSamples.length-10))];
   const p=charStage(sm[0]+(Math.random()-.5)*sm[2],sm[1]);WISP.push({x:p.x,y:p.y,vx:(Math.random()-.5)*20,vy:-15-Math.random()*25,life:0,max:1.8+Math.random()*1.6,size:(14+sm[2]*.3)*k,grow:30*k,a:.3});}
  if(Math.random()<dt*5){const p=spoutXY();WISP.push({x:p.x,y:p.y,vx:-10+Math.random()*20,vy:-20-Math.random()*20,life:0,max:2.4,size:10*k,grow:26*k,a:.26});}}
 gx.globalCompositeOperation='source-over';
 for(let i=WISP.length-1;i>=0;i--){const w=WISP[i];w.life+=dt;if(w.life>=w.max){WISP.splice(i,1);continue;}const q=w.life/w.max;
  w.x+=(w.vx+Math.sin(t*1.3+w.y*.02)*12)*dt;w.y+=w.vy*dt;const s=w.size+w.grow*q;gx.globalAlpha=Math.sin(Math.PI*q)*w.a;gx.drawImage(SPRT.smoke,w.x-s,w.y-s,s*2,s*2);}
 gx.globalCompositeOperation='lighter';
 const c=chestXY(),Rd=330*k,spd=1+talk*1.2;
 for(const o of ORB){o.a+=o.va*dt*spd;o.y-=o.vy*dt*spd;if(o.y<-.1)o.y=1.1;const dep=Math.sin(o.a);
  star(c.x+Math.cos(o.a)*Rd*o.r,c.y+(o.y-.5)*700*k+dep*30*k,o.sz*k*(dep>0?1:.7),(.45+.55*Math.sin(t*3+o.p)**2)*(dep>0?.85:.35),o.gold);}
 gx.globalAlpha=1;gx.globalCompositeOperation='source-over';}
/* speech bubble: always placed beside the head (up and to the side), never over the face */
function bubble(txt,ms){const b=$('#bubble');b.textContent=txt;b.classList.remove('on','lft');
 const h=headStage(),sc=G.sc,bw=b.offsetWidth,bh=b.offsetHeight,left=h.x>760;
 let x=left?h.x-170*sc-bw:h.x+170*sc,y=h.y-40*sc-bh;
 x=Math.max(24,Math.min(1896-bw,x));y=Math.max(24,y);
 if(!left)b.classList.add('lft');b.style.left=x+'px';b.style.top=y+'px';void b.offsetWidth;b.classList.add('on');
 clearTimeout(bubble.t);if(ms)bubble.t=setTimeout(()=>b.classList.remove('on'),ms);}
function unbubble(){$('#bubble').classList.remove('on');}
/* a sweeping "magic wipe" with the left hand, used on scene changes */
function wipe(){gesture('L',[150,20,0,'open'],260);setTimeout(()=>gesture('L',[40,30,-20,'open'],380),260);R.lean.vel-=60;}
