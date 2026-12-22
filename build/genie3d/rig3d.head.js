/* ---------------- genie rig (Muthusamy 3D): how he moves, feels and speaks ---------------- */
const G={wrap:$('#genieWrap'),sc:1,fl:1};
(()=>{const old=$('#genie');if(old)old.style.display='none';
 const d=document.createElement('div');d.id='gn3';d.innerHTML='<div id="gnAura3"></div>';GN.cv.style.cssText=`position:absolute;left:${GN.box.left}px;top:${GN.box.top}px;width:${GN.W}px;height:${GN.H}px`;d.appendChild(GN.cv);
 const l=document.createElement('div');l.id='lamp3';l.innerHTML='<div class="lg"></div><canvas width="560" height="330"></canvas>';G.wrap.append(d,l);G.genieAll=d;G.lamp=l;G.lampCv=l.querySelector('canvas');})();
function Sp(v,k=170,c=20){return{v,t:v,vel:0,k,c};}
const R={lookX:Sp(0,420,34),lookY:Sp(0,420,34),lid:Sp(.12,220,26),llid:Sp(0,200,24),browL:Sp(0,240,20),browR:Sp(0,240,20),browA:Sp(0,200,22),smile:Sp(.25,160,20),
 tilt:Sp(0,70,10),nod:Sp(0,210,15),turn:Sp(0,62,11.5),lean:Sp(0,60,9.5),bodyX:Sp(0,70,10),hx:Sp(0,75,12),hy:Sp(0,75,12),
 Ls:Sp(10,58,10.4),Le:Sp(-12,84,10.6),Lh:Sp(0,130,11.5),Rs:Sp(10,58,10.4),Re:Sp(-12,84,10.6),Rh:Sp(0,130,11.5),shake:0,hpL:'open',hpR:'open'};
const SPR=Object.keys(R).filter(k=>R[k]&&R[k].k);
const base={L:[24,-40,-8,'open'],R:[24,-40,-8,'open']},over={L:null,R:null};
let lockReact=0;
/* arm poses: [shoulder swing, elbow, wrist, hand, optional 3D detail] */
const MOODS={
 neutral:{lean:0,tilt:0,L:[24,-36,-6,'open'],R:[24,-36,-6,'open'],e:'warm'},
 tired:{lean:3,tilt:-4,L:[14,-14,0,'open'],R:[30,-138,6,'open',{zu:.12,zf:.75,palm:[-.4,.1,-1],curl:[.35,.4,.45,.5,.2]}],e:'tired'},
 annoyed:{lean:-2,tilt:3,L:[46,-118,0,'fist'],R:[46,-118,0,'fist'],e:'annoyed'},
 excited:{lean:0,tilt:0,L:[146,20,0,'open'],R:[146,20,0,'open'],e:'joy'},
 present:{lean:-3,tilt:2,L:[34,50,6,'open',{zu:.22,zf:1,palm:[.1,.9,.45]}],R:[46,-118,0,'fist'],e:'warm'},
 point_jaya:{lean:-5,tilt:-4,L:[40,10,0,'point'],R:[46,-118,0,'fist'],e:'annoyed'},
 sneaky:{lean:2,tilt:6,L:[34,-128,0,'steeple',{zu:.1,zf:.95,palm:[-1,0,-.35]}],R:[34,-128,0,'steeple',{zu:.1,zf:.95,palm:[-1,0,-.35]}],e:'sneaky'},
 laugh:{lean:0,tilt:0,L:[40,-112,0,'open',{zu:-.1,zf:.6,palm:[0,0,-1]}],R:[40,-112,0,'open',{zu:-.1,zf:.6,palm:[0,0,-1]}],e:'laugh'},
 shrug:{lean:0,tilt:-6,L:[40,84,-6,'open'],R:[40,84,-6,'open'],e:'think'},
};
let curMood='neutral',moodAt=0;
const CURL={open:[.04,.09,.13,.19,0,.75],relax:[.22,.30,.38,.46,.22,.15],point:[0,1,1,1,.75,0],fist:[1,1,1,1,.85,0],thumb:[1,1,1,1,-.35,0],steeple:[.16,.2,.24,.3,.12,.5]};
function mood(m){const M=MOODS[m]||MOODS.neutral;if(m!==curMood)moodAt=performance.now();if(m==='excited')moodAt=performance.now();curMood=m;R.tilt.t=M.tilt;R.lean.t=M.lean;base.L=M.L;base.R=M.R;}
function look(x,y){R.lookX.t=x;R.lookY.t=y;R.hx.t=x;R.hy.t=y;R.turn.t=x*.62;}
function pose(o){
 if('armL'in o){const a=o.armL;base.L=[a,a>60?6:(a>30?10:-12),0,a>30?'point':'open'];}
 if('armR'in o){const a=-o.armR;base.R=a>100?[150,18,0,'open']:[Math.max(a,8),-14,0,'open'];}
 if(o.L)base.L=o.L;if(o.R)base.R=o.R;if('tilt'in o)R.tilt.t=o.tilt;if('shake'in o)R.shake=o.shake;}
function gesture(side,a,ms=1100){over[side]=a;clearTimeout(gesture['t'+side]);gesture['t'+side]=setTimeout(()=>over[side]=null,ms);}
/* geometry: character space -> stage px (1920x1080) */
const n2v=(x,y)=>[200+(x-300)*.8,(y-40)*.8];
const SH={L:n2v(183,317),R:n2v(417,317)},FL={x:0,y:0};
const LV={x:1300,y:170,s:1,vx:0,vy:0,vs:0,ax:0,ay:0};               // where he really is right now (springs towards gpos)
const tgtL=()=>parseFloat(G.wrap.style.left)||1300,tgtT=()=>parseFloat(G.wrap.style.top)||170;
function toStage(x,y){const s=G.sc,f=G.fl;return{x:tgtL()+290+(x*1.45-290)*s*f,y:tgtT()+900+(15+y*1.45-900)*s};}
function toSvg(X,Y){const s=G.sc,f=G.fl;return{x:((X-tgtL()-290)/(s*f)+290)/1.45,y:((Y-tgtT()-900)/s+900-15)/1.45};}
function world(p){const q=GN.project(p);return{x:LV.x+290+(q[0]-290)*LV.s*G.fl,y:LV.y+900+(q[1]-900)*LV.s};}
const charStage=(x,y)=>world([(x-300)/100,(520-y)/100,0]);
const lampXY=()=>charStage(450,752),spoutXY=()=>charStage(386,718),chestXY=()=>charStage(300,380);
function fingertip(side){const l=GN.last;if(!l)return charStage(side==='L'?80:520,300);return world(GN.tip(side==='L'?l.aL:l.aR,side==='L'?l.fL:l.fR));}
function stagePt(t){if(t instanceof Element){const fr=$('#gsafe').getBoundingClientRect(),k=fr.width/1920,r=t.getBoundingClientRect();return{x:(r.left+r.width/2-fr.left)/k,y:(r.top+r.height/2-fr.top)/k,w:r.width/k,h:r.height/k};}return t;}
function headStage(){return toStage(200,128+FL.y);}
function aim(side,p,hand='point',ms=1200){const q=toSvg(p.x,p.y),o=SH[side];const dx=q.x-o[0],dy=q.y-o[1];
 let a=side==='L'?Math.atan2(-dx,dy):Math.atan2(dx,dy);a=a*180/Math.PI;if(a<-90)a+=360;a=Math.max(-10,Math.min(190,a));
 const bend=hand==='point'?10:22;gesture(side,[a-bend*.7,bend,hand==='open'?-10:0,hand],ms);}
function lookAt(p){const h=headStage();const dx=(p.x-h.x)/700,dy=(p.y-h.y)/500;look(Math.max(-1,Math.min(1,dx*G.fl)),Math.max(-1,Math.min(1,dy)));clearTimeout(lookAt.t);lookAt.t=setTimeout(()=>{if(curAudio)look(0,0);},1500);}
function pointAt(t,opt={}){const p=stagePt(t);if(!p)return;const side=opt.side||(toSvg(p.x,p.y).x<200?'L':'R');
 aim(side,p,opt.hand||'point',opt.ms||1300);lookAt(p);FK.bi.vel+=3;FK.bo.vel+=3;R.lean.t=side==='L'?-5:5;
 if(opt.zap!==false)setTimeout(()=>zap(side,p),260);
 clearTimeout(pointAt.t);pointAt.t=setTimeout(()=>{R.lean.t=(MOODS[curMood]||MOODS.neutral).lean;},opt.ms||1300);}
