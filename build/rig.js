/* ---------------- genie rig (Muthusamy v2) ---------------- */
const G={wrap:$('#genieWrap'),svg:$('#genie'),sc:1,fl:1};
['genieAll','gfloat','lamp','body','torso','head','face','ears','pupL','pupR','lidL','lidR','lidLineL','lidLineR','llidL','llidR','browL','browR','mouth','stache','cheeks',
 'armL','armR','foreWL','foreWR','foreL','foreR','handL','handR','tailGlow','tailOl','tailFill','tailHi','ptOl','ptFill','ptHi','glint'].forEach(id=>G[id]=document.getElementById('g_'+id));
G.jaw=[...document.querySelectorAll('#genie .g_jaw')];
const MOUTH={rest:$('#g_m_rest'),ah:$('#g_m_ah'),oh:$('#g_m_oh'),ee:$('#g_m_ee'),grin:$('#g_m_grin')};
/* springs: every joint and expression eases with a little overshoot */
function Sp(v,k=170,c=20){return{v,t:v,vel:0,k,c};}
const R={lookX:Sp(0,260,28),lookY:Sp(0,260,28),lid:Sp(.12,220,26),llid:Sp(0,200,24),browL:Sp(0,240,20),browR:Sp(0,240,20),browA:Sp(0,200,22),smile:Sp(.25,160,20),
 tilt:Sp(0,90,12),nod:Sp(0,260,16),turn:Sp(0,120,16),lean:Sp(0,70,12),bodyX:Sp(0,80,12),
 Ls:Sp(10,95,12.5),Le:Sp(-12,120,13),Lh:Sp(0,140,14),Rs:Sp(10,95,12.5),Re:Sp(-12,120,13),Rh:Sp(0,140,14),
 shake:0,hpL:'open',hpR:'open'};
const SPR=Object.keys(R).filter(k=>R[k]&&R[k].k);
const base={L:[24,-40,-8,'open'],R:[24,-40,-8,'open']};
const over={L:null,R:null};             // temporary gesture overriding the mood pose
let lockReact=0;                        // >now: no automatic pointing
const MOODS={
 neutral:{lid:.12,llid:0,bl:0,br:0,ba:0,smile:.3,tilt:0,lean:0,L:[24,-40,-8,'open'],R:[24,-40,-8,'open']},
 tired:{lid:.5,llid:.1,bl:-.3,br:-.3,ba:-.6,smile:-.3,tilt:-5,lean:3,L:[10,-8,0,'open'],R:[34,-112,8,'fist']},
 annoyed:{lid:.32,llid:.15,bl:-.2,br:-.2,ba:.85,smile:-.45,tilt:4,lean:-2,L:[34,-112,8,'fist'],R:[34,-112,8,'fist']},
 excited:{lid:0,llid:0,bl:.9,br:.9,ba:-.2,smile:1,tilt:0,lean:0,L:[150,18,0,'open'],R:[150,18,0,'open']},
 present:{lid:.08,llid:.05,bl:.35,br:.3,ba:0,smile:.55,tilt:3,lean:-3,L:[72,96,8,'open'],R:[30,70,10,'open']},
 point_jaya:{lid:0,llid:.1,bl:-.1,br:.3,ba:.55,smile:-.1,tilt:-5,lean:-5,L:[40,10,0,'point'],R:[34,-112,8,'fist']},
 sneaky:{lid:.38,llid:.32,bl:.85,br:-.25,ba:0,smile:.75,tilt:7,lean:2,L:[24,-40,-8,'open'],R:[22,-140,0,'fist']},
 laugh:{lid:.72,llid:.6,bl:.6,br:.6,ba:-.3,smile:1,tilt:0,lean:0,L:[30,-112,0,'fist'],R:[30,-112,0,'fist']},
 shrug:{lid:.2,llid:0,bl:.8,br:.8,ba:-.4,smile:.2,tilt:-6,lean:0,L:[46,92,-6,'open'],R:[46,92,-6,'open']},
};
let curMood='neutral';
function setHand(side,p){if(R['hp'+side]===p)return;R['hp'+side]=p;$$('.hp',G['hand'+side]).forEach(u=>u.style.display=u.dataset.p===p?'':'none');}
function setArm(side,a){base[side]=a;}
function mood(m){const M=MOODS[m]||MOODS.neutral;curMood=m;R.lid.t=M.lid;R.llid.t=M.llid;R.browL.t=M.bl;R.browR.t=M.br;R.browA.t=M.ba;R.smile.t=M.smile;R.tilt.t=M.tilt;R.lean.t=M.lean;base.L=M.L;base.R=M.R;}
function look(x,y){R.lookX.t=x;R.lookY.t=y;R.turn.t=x*.45;}
/* old-style calls still work: armL = outward swing of the left arm, armR negative = raise right arm */
function pose(o){
 if('armL'in o){const a=o.armL;base.L=[a,a>60?4:(a>30?10:-12),0,a>30?'point':'open'];}
 if('armR'in o){const a=-o.armR;base.R=a>100?[150,18,0,'open']:[Math.max(a,8),-14,0,'open'];}
 if(o.L)base.L=o.L;if(o.R)base.R=o.R;
 if('lid'in o)R.lid.t=o.lid;if('smile'in o)R.smile.t=o.smile;if('ba'in o)R.browA.t=o.ba;
 if('brow'in o){const b=o.brow;R.browL.t=R.browR.t=b<0?Math.min(1,-b/9):-b/9;if(b<=-10)R.browA.t=.7;}
 if('tilt'in o)R.tilt.t=o.tilt;if('shake'in o)R.shake=o.shake;}
function gesture(side,a,ms=1100){over[side]=a;clearTimeout(gesture['t'+side]);gesture['t'+side]=setTimeout(()=>over[side]=null,ms);}
/* geometry. character space (art) -> svg viewBox -> stage px (1920x1080) */
const n2v=(x,y)=>[200+(x-300)*.8,(y-40)*.8];
const SH={L:n2v(178,302),R:n2v(422,302)};
const FL={x:0,y:0};                      // current float offset in viewBox units
function toStage(x,y){const L=parseFloat(G.wrap.style.left)||1300,T=parseFloat(G.wrap.style.top)||170,s=G.sc,f=G.fl;
 return{x:L+290+(x*1.45-290)*s*f,y:T+900+(15+y*1.45-900)*s};}
function toSvg(X,Y){const L=parseFloat(G.wrap.style.left)||1300,T=parseFloat(G.wrap.style.top)||170,s=G.sc,f=G.fl;
 return{x:((X-L-290)/(s*f)+290)/1.45,y:((Y-T-900)/s+900-15)/1.45};}
const charStage=(x,y)=>{const v=n2v(x,y);return toStage(v[0],v[1]);};
const lampXY=()=>charStage(450,752), spoutXY=()=>charStage(386,718), chestXY=()=>charStage(300,380);
function rotv(th,len,side){const r=th*Math.PI/180;return side==='L'?[-len*Math.sin(r),len*Math.cos(r)]:[len*Math.sin(r),len*Math.cos(r)];}
function fingertip(side){const s=R[side+'s'].v,e=R[side+'e'].v,h=R[side+'h'].v;const o=SH[side];const a=rotv(s,85,side),b=rotv(s+e,72,side),c=rotv(s+e+h,66,side);return toStage(o[0]+a[0]+b[0]+c[0]+FL.x,o[1]+a[1]+b[1]+c[1]+FL.y);}
function stagePt(t){if(t instanceof Element){const fr=$('#gsafe').getBoundingClientRect(),k=fr.width/1920,r=t.getBoundingClientRect();return{x:(r.left+r.width/2-fr.left)/k,y:(r.top+r.height/2-fr.top)/k,w:r.width/k,h:r.height/k};}return t;}
function headStage(){return toStage(200,128+FL.y);}
/* aim an arm at a stage point */
function aim(side,p,hand='point',ms=1200){const q=toSvg(p.x,p.y),o=SH[side];const dx=q.x-o[0],dy=q.y-o[1];
 let a=side==='L'?Math.atan2(-dx,dy):Math.atan2(dx,dy);a=a*180/Math.PI;if(a<-90)a+=360;a=Math.max(-10,Math.min(190,a)); // straight up = 180, never wraps to 'down'
 const bend=hand==='point'?10:24;gesture(side,[a-bend,bend,hand==='open'?-18:0,hand],ms);}
function lookAt(p){const h=headStage();const dx=(p.x-h.x)/700,dy=(p.y-h.y)/500;look(Math.max(-1,Math.min(1,dx*G.fl)),Math.max(-1,Math.min(1,dy)));}
function pointAt(t,opt={}){const p=stagePt(t);if(!p)return;const side=opt.side||(toSvg(p.x,p.y).x<200?'L':'R');
 aim(side,p,opt.hand||'point',opt.ms||1300);lookAt(p);R.browL.vel+=6;R.browR.vel+=6;R.lean.t=side==='L'?-4:4;
 if(opt.zap!==false)setTimeout(()=>zap(side,p),220);
 clearTimeout(pointAt.t);pointAt.t=setTimeout(()=>{R.lean.t=(MOODS[curMood]||MOODS.neutral).lean;},opt.ms||1300);}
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
 else{lookAt(p);R.browL.vel+=8;R.browR.vel+=8;R.nod.vel+=60;}}
function watchContent(){const mo=new MutationObserver(ms=>{let cand=null;
 for(const m of ms){const t=m.target;
  if(m.type==='childList'){m.addedNodes.forEach(n=>{if(n.nodeType===1&&(n.classList.contains('pop')||n.classList.contains('stamp')))cand=n;});}
  else if(m.type==='attributes'&&t.nodeType===1){if(m.attributeName==='class'&&(t.classList.contains('on')||t.classList.contains('pop')))cand=t;
   else if(m.attributeName==='style'&&t.style.opacity==='1'&&(m.oldValue||'').includes('opacity'))cand=t;}}
 if(cand){clearTimeout(reactQ);const c=cand;reactQ=setTimeout(()=>react(c),40);}});
 mo.observe($('#content'),{subtree:true,childList:true,attributes:true,attributeFilter:['class','style'],attributeOldValue:true});}
watchContent();
/* viseme (from the recorded voice) -> [mouth drawing, jaw drop, mouth height] */
const VM={X:['rest',0,1],M:['rest',0,1],A:['ah',1,1],E:['ee',.28,1],O:['oh',.75,1],U:['oh',.6,.8],F:['grin',.25,.75],L:['ee',.22,.85],C:['oh',.5,.85],K:['ah',.55,.62],R:['oh',.5,.75]};
let curAudio=null,curEnv=null,curVis=null,lastBeat=0,idleLookAt=0,blinkAt=performance.now()+2000,blinkT=0;
function beatCheck(e,i,now){const v=+e[i]||0;let mn=9;for(let k=Math.max(0,i-7);k<i;k++)mn=Math.min(mn,+e[k]||0);
 if(v-mn>=4&&now-lastBeat>300){lastBeat=now;R.nod.vel+=55+v*9;if(Math.random()<.5){R.browL.vel+=5;R.browR.vel+=5;}
  const free=over.L?(over.R?null:'R'):(Math.random()<.5?'L':'R');if(free&&!over[free]){R[free+'e'].vel+=(Math.random()-.4)*160;R[free+'h'].vel+=(Math.random()-.5)*160;}
  if(Math.random()<.25)R.tilt.vel+=(Math.random()-.5)*40;}}
/* tube/spline helpers for the smoke tail and the topknot */
function spline(p,seg=8){const o=[];for(let i=0;i<p.length-1;i++){const p0=p[i-1]||p[i],p1=p[i],p2=p[i+1],p3=p[i+2]||p[i+1];
 for(let k=0;k<seg;k++){const t=k/seg,t2=t*t,t3=t2*t;const cr=j=>.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3);
  o.push([cr(0),cr(1),p1[2]+(p2[2]-p1[2])*t]);}}o.push(p[p.length-1].slice());return o;}
const f1=p=>p[0].toFixed(1)+','+p[1].toFixed(1);
function tube(c,hiOff=-.22){const n=c.length,L=[],Rr=[],H=[];
 for(let i=0;i<n;i++){const a=c[Math.max(0,i-1)],b=c[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const h=c[i][2]/2;
  L.push([c[i][0]-dy*h,c[i][1]+dx*h]);Rr.push([c[i][0]+dy*h,c[i][1]-dx*h]);H.push([c[i][0]-dy*h*hiOff*2,c[i][1]+dx*h*hiOff*2]);}
 const e=c[n-1],q=c[n-2];let d='M'+L.map(f1).join('L');d+='Q'+f1([e[0]+(e[0]-q[0])*.9,e[1]+(e[1]-q[1])*.9])+' '+f1(Rr[n-1]);d+='L'+Rr.reverse().map(f1).join('L')+'Z';
 return{d,hi:'M'+H.slice(2,Math.floor(n*.8)).map(f1).join('L')};}
const TAIL=[[300,524,104],[292,586,88],[256,636,70],[208,678,54],[190,728,40],[234,768,30],[302,763,20],[352,739,12],[386,721,6]];
const FOLLOW=[1,.82,.58,.34,.16,.06,0,0,0];
const lagT=TAIL.map(()=>[0,0]);let tailSamples=[];
const PT_REST=[[0,0],[2,-16],[10,-32],[26,-44],[48,-46],[66,-36],[74,-20]],PT_W=[22,21,19,16,12,8,3];
const ptPos=PT_REST.map(()=>null),ptVel=PT_REST.map(()=>[0,0]);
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
/* ---------------- main loop ---------------- */
let lastT=performance.now(),prevBob=0,sqS=0,vis='rest',mSc=[1,1],jaw=0,talkE=0;
function setMouth(v){if(v===vis)return;MOUTH[vis].style.display='none';MOUTH[v].style.display='';vis=v;
 mSc=v==='ah'?[.94+Math.random()*.1,.86+Math.random()*.24]:v==='oh'?[.9+Math.random()*.15,.88+Math.random()*.2]:[1,1];}
function rig(now){
 const dt=Math.min(.05,(now-lastT)/1000);lastT=now;const t=now/1000;
 // arm targets: gesture override, else the mood pose (elbow folds during big swings)
 for(const s of['L','R']){const a=over[s]||base[s];R[s+'s'].t=a[0];const d=Math.abs(a[0]-R[s+'s'].v);R[s+'e'].t=Math.max(-160,a[1]-Math.min(105,d*1.1));R[s+'h'].t=a[2];setHand(s,a[3]);}
 // speech
 let speaking=false,env=0,vc='X';
 if(curAudio&&!curAudio.paused&&curEnv){const i=Math.floor(curAudio.currentTime*40);env=+curEnv[i]||0;vc=curVis?(curVis[Math.floor((curAudio.currentTime+.045)*40)]||'X'):(env>=3?'H':'X');speaking=true;beatCheck(curEnv,i,now);}
 talkE+=((speaking?1:0)-talkE)*Math.min(1,dt*3);
 // idle life: glance around, blink
 if(!speaking&&now>idleLookAt){idleLookAt=now+1800+Math.random()*2600;if(now>lockReact&&!over.L&&!over.R)look((Math.random()-.5)*1.2,(Math.random()-.5)*.6);}
 if(now>blinkAt){blinkT=now;blinkAt=now+1800+Math.random()*3200;if(Math.random()<.2)blinkAt=now+260;}
 R.nod.t=speaking?-env*.35:0;
 for(const k of SPR){const p=R[k];const a=p.k*(p.t-p.v)-p.c*p.vel;p.vel+=a*dt;p.v+=p.vel*dt;}
 const sh=R.shake?Math.sin(t*48)*R.shake:0;
 // float with squash & stretch (stretch rising, squash at the bottom); head and tail lag behind
 const bob=Math.sin(t*1.85)*11+(speaking?Math.sin(t*5)*env*.3:0),lx=Math.sin(t*1.08)*6+R.bodyX.v+sh*.8;
 const v=(bob-prevBob)/(dt||.016);prevBob=bob;sqS+=(Math.max(-.035,Math.min(.035,-v*.0026))-sqS)*Math.min(1,dt*8);const sq=sqS;
 FL.x=lx*.8;FL.y=bob*.8;
 const lean=R.lean.v+Math.sin(t*.9)*1.2+Math.sin(t*2.1)*1.2*talkE*.4,la=lean*Math.PI/180,cl=Math.cos(la),sl=Math.sin(la);
 const up=(x,y)=>{const dx=x-300,dy=y-520;return[300+dx*cl-dy*sl+lx,520+dx*sl+dy*cl+bob];};
 const sqp=(x,y)=>[300+(x-300)*(1-sq*.6),520+(y-520)*(1+sq)];
 G.body.setAttribute('transform',`translate(${lx.toFixed(2)} ${bob.toFixed(2)}) rotate(${lean.toFixed(2)} 300 520)`);
 G.torso.setAttribute('transform',`translate(300 520) scale(${(1-sq*.6).toFixed(4)} ${(1+sq).toFixed(4)}) translate(-300 -520)`);
 // head: overlapping action, nods, tilt, turn
 for(let i=0;i<TAIL.length;i++){const rate=Math.min(1,dt*7/(1+i*1.1));lagT[i][0]+=(lx-lagT[i][0])*rate;lagT[i][1]+=(bob-lagT[i][1])*rate;}
 const [nx,ny]=sqp(300,288),hy=(lagT[0][1]-bob)*.5+R.nod.v*.8+sh*.3;
 const tilt=R.tilt.v+Math.sin(t*1.3)*1.2+sh*.8+Math.sin(t*2.1)*1.4*talkE;
 G.head.setAttribute('transform',`translate(${(nx-300+R.turn.v*3).toFixed(2)} ${(ny-288+hy).toFixed(2)}) rotate(${tilt.toFixed(2)} 300 288)`);
 G.face.setAttribute('transform',`translate(${(R.turn.v*8).toFixed(2)} ${(R.nod.v*.25).toFixed(2)})`);
 G.ears.setAttribute('transform',`translate(${(-R.turn.v*3).toFixed(2)} 0)`);
 // arms: upper arm behind the torso, forearm + hand in front; both share the shoulder transform
 const [lsx,lsy]=sqp(178,302),[rsx,rsy]=sqp(422,302),drag=sqS*90,sw=Math.sin(t*1.2)*2;
 const aL=`translate(${lsx.toFixed(1)} ${lsy.toFixed(1)}) rotate(${(R.Ls.v+drag+sw).toFixed(2)})`,aR=`translate(${rsx.toFixed(1)} ${rsy.toFixed(1)}) scale(-1 1) rotate(${(R.Rs.v+drag-sw).toFixed(2)})`;
 G.armL.setAttribute('transform',aL);G.foreWL.setAttribute('transform',aL);G.armR.setAttribute('transform',aR);G.foreWR.setAttribute('transform',aR);
 G.foreL.setAttribute('transform',`translate(0 106) rotate(${(R.Le.v+drag*.6+Math.sin(t*1.5+1)*2.5).toFixed(2)})`);
 G.foreR.setAttribute('transform',`translate(0 106) rotate(${(R.Re.v+drag*.6+Math.sin(t*1.4+2)*2.5).toFixed(2)})`);
 G.handL.setAttribute('transform',`translate(0 90) rotate(${(R.Lh.v+Math.sin(t*1.9)*4).toFixed(2)}) scale(1.18)`);
 G.handR.setAttribute('transform',`translate(0 90) rotate(${(R.Rh.v+Math.sin(t*1.7+1)*4).toFixed(2)}) scale(1.18)`);
 // eyes
 const px=R.lookX.v*6+R.turn.v*1.5,py=R.lookY.v*5;G.pupL.setAttribute('transform',`translate(${px.toFixed(2)} ${py.toFixed(2)})`);G.pupR.setAttribute('transform',`translate(${px.toFixed(2)} ${py.toFixed(2)})`);
 const bl=blinkT&&now-blinkT<130?1:0,sm=R.smile.v,lid=Math.max(0,Math.min(1,Math.max(R.lid.v,bl)));
 const lh=(lid*46).toFixed(1),ly=(168+lid*46).toFixed(1);G.lidL.setAttribute('height',lh);G.lidR.setAttribute('height',lh);
 G.lidLineL.setAttribute('d',`M 258 ${ly} L 294 ${ly}`);G.lidLineR.setAttribute('d',`M 306 ${ly} L 342 ${ly}`);
 const ll=Math.max(0,Math.min(1,R.llid.v+Math.max(0,sm)*.22))*16;for(const e of[G.llidL,G.llidR]){e.setAttribute('y',(214-ll).toFixed(1));e.setAttribute('height',ll.toFixed(1));}
 // mouth: pick one of the 5 drawings from the viseme track
 let mk,jw,hs;
 if(vc==='H'){if(env<2){mk='rest';jw=0;hs=1;}else{mk='ah';jw=Math.min(1,env/8);hs=.45+.6*Math.min(1,env/9);}}
 else{[mk,jw,hs]=VM[vc]||VM.X;if(speaking&&mk!=='rest'){const k=Math.min(1.15,.75+.35*env/9);jw*=k;hs*=k;}}
 if(!speaking||vc==='X'){if(sm>.62){mk='grin';jw=.15;hs=.9;}else{mk='rest';jw=0;hs=sm<-.15?-.8:1;}}
 setMouth(mk);jaw+=(jw-jaw)*Math.min(1,dt*24);
 for(const j of G.jaw)j.setAttribute('transform',`translate(0 ${(jaw*9).toFixed(2)})`);
 const my=hs<0?272:262+jaw*4;
 G.mouth.setAttribute('transform',`translate(300 ${my.toFixed(2)}) scale(${(mSc[0]*(mk==='ee'||mk==='grin'?1:1)).toFixed(3)} ${(mSc[1]*hs).toFixed(3)})`);
 const wide=mk==='ee'||mk==='grin'?1.06:mk==='oh'?.92:1;
 G.stache.setAttribute('transform',`translate(300 ${(250+jaw*2.5).toFixed(2)}) scale(${wide} 1) translate(-300 -250)`);
 G.cheeks.setAttribute('transform',`translate(0 ${(-Math.max(0,sm)*3-(mk==='grin'?2:0)).toFixed(2)})`);
 // brows
 const ba=R.browA.v*13;
 G.browL.setAttribute('transform',`translate(0 ${(-R.browL.v*9-jaw*3+lid*3).toFixed(2)}) rotate(${ba.toFixed(2)} 276 158)`);
 G.browR.setAttribute('transform',`translate(0 ${(-R.browR.v*9-jaw*3+lid*3).toFixed(2)}) rotate(${(-ba).toFixed(2)} 324 158)`);
 // smoke tail: delayed follow-through, tip stays in the lamp spout
 const pts=[];for(let i=0;i<TAIL.length;i++){const [x,y,w]=TAIL[i];
  if(i===0){const p=up(x,y);pts.push([p[0],p[1],w*(1-sq*.5)]);continue;}
  const A=15*Math.sin(Math.PI*i/(TAIL.length-1));
  pts.push([x+lagT[i][0]*FOLLOW[i]+Math.sin(t*1.6-i*.75)*A,y+lagT[i][1]*FOLLOW[i]+Math.cos(t*1.25-i*.6)*A*.4,w]);}
 tailSamples=spline(pts,8);const tb=tube(tailSamples);
 G.tailGlow.setAttribute('d',tb.d);G.tailOl.setAttribute('d',tb.d);G.tailFill.setAttribute('d',tb.d);G.tailHi.setAttribute('d',tb.hi);
 // topknot: spring chain anchored on top of the head
 const ta=tilt*Math.PI/180,c=Math.cos(ta),s=Math.sin(ta);
 const anc=(ox,oy)=>{const ax=300+ox,ay=134+oy;const rx=300+(ax-300)*c-(ay-288)*s+R.turn.v*3,ry=288+(ax-300)*s+(ay-288)*c;return up(rx+nx-300,ry+ny-288+hy);};
 for(let i=0;i<PT_REST.length;i++){const tg=anc(PT_REST[i][0]+Math.sin(t*2.2-i*.6)*i*.7,PT_REST[i][1]);if(!ptPos[i]||i===0){ptPos[i]=tg;continue;}
  const kk=.34/(1+i*.45);ptVel[i][0]=(ptVel[i][0]+(tg[0]-ptPos[i][0])*kk)*.74;ptVel[i][1]=(ptVel[i][1]+(tg[1]-ptPos[i][1])*kk)*.74;ptPos[i][0]+=ptVel[i][0];ptPos[i][1]+=ptVel[i][1];}
 const pt=tube(spline(ptPos.map((p,i)=>[p[0],p[1],PT_W[i]]),6),-.25);G.ptOl.setAttribute('d',pt.d);G.ptFill.setAttribute('d',pt.d);G.ptHi.setAttribute('d',pt.hi);
 G.glint.setAttribute('opacity',(.45+.3*Math.sin(t*2.4)).toFixed(2));
 drawGFX(dt,t,talkE);
 requestAnimationFrame(rig);}
requestAnimationFrame(rig);
mood('neutral');
function gpos(x,y,s=1,flip=false,instant=false){if(instant)G.wrap.style.transition='none';G.wrap.style.left=x+'px';G.wrap.style.top=y+'px';G.wrap.style.transform=`scale(${flip?-s:s},${s})`;G.sc=s;G.fl=flip?-1:1;if(instant){void G.wrap.offsetWidth;G.wrap.style.transition='';}}
async function fly(x,y,s=1){const a=chestXY();smoke(a.x,a.y,8,'#cbbcff');sfx('whoosh');R.lean.vel+=(x<parseFloat(G.wrap.style.left)?-1:1)*-160;gpos(x,y,s);await wait(500);}
async function turn(){const w=G.wrap;w.animate([{transform:w.style.transform||'none'},{transform:(w.style.transform||'')+' scaleX(.1)'},{transform:w.style.transform||'none'}],{duration:420,easing:'ease-in-out'});sfx('whoosh');await wait(420);}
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
