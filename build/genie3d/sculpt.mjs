// Sculpts Muthusamy from smooth-blended forms and writes genie3d.bin + genie3d.json
// run: node sculpt.mjs      units: 1 = 100 art units, waist = origin, y up, z towards the viewer
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url));
const {sqrt,abs,min,max,sin,cos,atan2,exp,hypot,PI}=Math;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t;
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;},smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(x,y,z,cx,cy,cz,rx,ry,rz)=>{x-=cx;y-=cy;z-=cz;const a=x/rx,b=y/ry,c=z/rz,k0=sqrt(a*a+b*b+c*c);if(k0<1e-6)return -min(rx,ry,rz);const k1=hypot(a/rx,b/ry,c/rz);return k0*(k0-1)/k1;};
const cone=(x,y,z,ax,ay,az,bx,by,bz,r1,r2)=>{const X=bx-ax,Y=by-ay,Z=bz-az,px=x-ax,py=y-ay,pz=z-az;const t=cl((px*X+py*Y+pz*Z)/(X*X+Y*Y+Z*Z));return hypot(px-X*t,py-Y*t,pz-Z*t)-mix(r1,r2,t);};
const rbox=(x,y,z,cx,cy,cz,hx,hy,hz,r)=>{const a=abs(x-cx)-hx+r,b=abs(y-cy)-hy+r,c=abs(z-cz)-hz+r;return hypot(max(a,0),max(b,0),max(c,0))+min(max(a,b,c),0)-r;};
const gau=(d,r)=>exp(-d*d/(r*r));

/* ---------- torso ---------- */
const soft=(x,e)=>sqrt(x*x+e*e)-e*.35;
function torso(x,y,z,detail=true){const X=soft(x,.05);
 let d=ell(x,y,z,0,1.6,-.04,1.14,1.0,.70);
 d=smin(d,cone(X,y,z,.12,2.42,-.08,1.02,2.14,-.06,.40,.40),.30);           // trapezius
 d=smin(d,cone(X,y,z,.98,1.72,-.16,.46,.46,-.08,.34,.30),.35);              // lats
 d=smin(d,ell(x,y,z,0,.72,.02,.74,.86,.52),.35);                            // belly
 d=smin(d,ell(x,y,z,0,.10,0,.60,.42,.46),.25);
 d=smin(d,cone(x,y,z,0,2.15,-.02,0,2.52,-.36,.44,.32),.22);                       // neck
 d=smin(d,ell(X,y,z,.52,1.74,.44,.56,.43,.33),.13);                          // pecs
 if(detail){for(const [ey,r] of [[1.13,1],[.80,.95],[.48,.85]])d=smin(d,ell(X,y,z,.185,ey,.50,.185*r,.155,.10),.075);
  d+=.024*gau(x,.075)*ss(.3,.5,z)*ss(.28,.4,y)*(1-ss(1.9,2.05,y));            // centre line
  d+=.02*gau(hypot(x,(y-.31)),.05)*ss(.3,.5,z);                               // navel
  d=smin(d,ell(X,y,z,.36,2.33,.36,.34,.055,.06),.10);}                        // collar bones
 return d;}
/* hi-vis waistcoat: a shell around the torso, open at the front, big arm holes */
function vestCut(x,y,z){const X=abs(x);
 let c=-1e9;
 const open=z>-.1?mix(.50,.62,ss(.4,2.3,y)):-9;c=max(c,open-X);              // front opening
 c=max(c,.33-y);                                                              // hem
 c=max(c,.60-hypot(x*.98,(z-.02)*1.0)-(y<2.0?9:0));                           // neck
 c=max(c,.60-hypot((X-1.36)*1.0,(y-2.02)*.86,z*.62));                         // arm holes
 return c;}
function vest(x,y,z){const t=torso(x,y,z,false);const c=vestCut(x,y,z);const sh=abs(t-.062)-.034;return smax(sh,c,.03);}
function sash(x,y,z){const a=atan2(x,z),yy=y-.07+.05*cos(a);const rr=hypot(x/.665,z/.545);const d=(rr-1)*.56;
 const fold=.018*sin(yy*34+a*1.3+.6*sin(a*3))+.008*sin(yy*61-a*4);const bul=.035*(1-(yy/.2)**2);
 const q=abs(d)-.05-bul-fold,w=abs(yy)-.2;return smax(q,w,.07)*.8;}
const tri=(x,y,s)=>{// rounded upright triangle signed distance (approx)
 const k=sqrt(3);let px=abs(x)-s,py=y+s/k;if(px+k*py>0){const nx=(px-k*py)/2,ny=(-k*px-py)/2;px=nx;py=ny;}px-=cl(px,-2*s,0);return -hypot(px,py)*Math.sign(py);};
function buckle(x,y,z){const X=x,Y=y-.05,Z=z-.63;const o=tri(X,Y,.205)-.03,i=tri(X,Y,.085)-.012;
 let d=smax(o,abs(Z)-.05,.03);const ridge=smax(abs(o+.045)-.02,abs(Z-.05)-.022,.02);d=smin(d,ridge,.02);const inner=smax(i,abs(Z-.045)-.03,.03);return smin(d,inner,.01);}

/* ---------- arm (shoulder at origin, hanging down -y, +x = away from the body, palm side +z) ---------- */
function arm(x,y,z){
 let d=ell(x,y,z,.02,-.10,-.01,.44,.47,.42);                                  // deltoid
 d=smin(d,ell(x,y,z,-.02,-.60,.11,.30,.44,.29),.12);                          // biceps
 d=smin(d,ell(x,y,z,.05,-.58,-.13,.30,.48,.26),.12);                          // triceps
 d=smin(d,cone(x,y,z,0,-.3,0,0,-1.10,0,.28,.235),.12);
 d=smin(d,ell(x,y,z,.05,-1.34,.02,.31,.42,.275),.16);                         // forearm
 d=smin(d,ell(x,y,z,-.07,-1.30,.05,.22,.34,.24),.14);
 d=smin(d,cone(x,y,z,0,-1.2,0,0,-2.02,0,.24,.165),.14);
 return d;}
function cuff(x,y,z){const r=hypot(x,z*1.06),t=abs(y)-.155;                    // origin at its own centre
 let d=smax(abs(r-.265)-.035,t,.03);
 for(const yy of [-.135,.135])d=smin(d,hypot(r-.285,y-yy)-.042,.03);
 for(let i=0;i<10;i++){const a=i/10*2*PI+PI/2;d=smin(d,hypot(x-cos(a)*.297,y,(z*1.06-sin(a)*.297))-.034,.015);}
 return d;}
/* ---------- hand (wrist at origin, fingers -y, palm +z, thumb +x) ---------- */
export const FING=[ // base x,y, fan angle, 3 lengths, r0,r1
 [ .200,-.455, .13,.175,.135,.10,.080,.066],[ .068,-.490, .035,.195,.150,.11,.082,.067],[-.068,-.475,-.045,.180,.140,.105,.080,.066],[-.195,-.425,-.16,.145,.110,.09,.072,.060]];
export const THUMB={b:[.165,-.150,.045],d:[.80,-.58,.17],l:[.215,.185],r:[.098,.078]};
{const n=hypot(...THUMB.d);THUMB.d=THUMB.d.map(v=>v/n);}
const fdir=f=>[sin(f[2]),-cos(f[2]),0];
const fingerD=(x,y,z,f)=>{const u=fdir(f),L=f[3]+f[4]+f[5]-f[7];let d=cone(x,y,z,f[0],f[1],0,f[0]+u[0]*L,f[1]+u[1]*L,0,f[6],f[7]);
 for(const s of [f[3],f[3]+f[4]])d=smin(d,ell(x,y,z,f[0]+u[0]*s,f[1]+u[1]*s,-.012,f[6]*1.02,.05,f[6]*1.0),.04);return d;};
function hand(x,y,z){
 let d=rbox(x,y,z,.0,-.27,0,.235,.235,.095,.09);
 d=smin(d,cone(x,y,z,0,.12,0,0,-.12,0,.155,.165),.12);
 d=smin(d,ell(x,y,z,.13,-.21,.075,.12,.16,.085),.08);                         // thumb pad
 d=smin(d,ell(x,y,z,-.14,-.27,.065,.09,.17,.07),.08);
 d+=.03*gau(hypot(x,(y+.29)*.8),.11)*ss(.03,.09,z);                            // palm hollow
 const T=THUMB,L=T.l[0]+T.l[1]-T.r[1];let t=cone(x,y,z,...T.b,T.b[0]+T.d[0]*L,T.b[1]+T.d[1]*L,T.b[2]+T.d[2]*L,T.r[0],T.r[1]);
 let fs=1e9;for(const f of FING)fs=min(fs,fingerD(x,y,z,f));
 d=smin(d,fs,.055);d=smin(d,t,.075);return d;}
function handSkin(x,y,z){let bi=-1,bd=1e9;FING.forEach((f,i)=>{const d=fingerD(x,y,z,f);if(d<bd){bd=d;bi=i;}});
 const T=THUMB,s=(x-T.b[0])*T.d[0]+(y-T.b[1])*T.d[1]+(z-T.b[2])*T.d[2];
 const td=cone(x,y,z,...T.b,T.b[0]+T.d[0]*.36,T.b[1]+T.d[1]*.36,T.b[2]+T.d[2]*.36,T.r[0],T.r[1]);
 if(td<bd&&s>-.12){const w1=ss(-.06,.10,s)*ss(.10,.02,td),w2=ss(T.l[0]-.05,T.l[0]+.05,s)*w1;return[[0,1-w1],[13,w1-w2],[14,w2]];}
 const f=FING[bi],u=fdir(f),q=(x-f[0])*u[0]+(y-f[1])*u[1];const a=ss(-.055,.055,q),b=ss(f[3]-.042,f[3]+.042,q),c=ss(f[3]+f[4]-.038,f[3]+f[4]+.038,q);
 return[[0,1-a],[1+bi*3,a-b],[2+bi*3,b-c],[3+bi*3,c]];}

/* ---------- head (neck pivot at origin; mouth line y=ML) ---------- */
const ML=.265,EY=.955,EX=.245;
function head(x,y,z){const X=soft(x,.06);
 let d=ell(x,y,z,0,1.02,-.04,.645,.62,.62);                                   // skull
 d=smin(d,ell(X,y,z,.27,.52,.16,.37,.36,.38),.22);                             // cheeks
 d=smin(d,ell(x,y,z,0,.24,.10,.555,.40,.47),.22);                               // jaw
 d=smin(d,ell(x,y,z,0,-.03,.38,.25,.16,.17),.18);                             // chin
 d=smin(d,cone(X,y,z,.10,1.205,.50,.42,1.18,.33,.085,.075),.14);               // brow ridge
 d=smin(d,ell(X,y,z,.40,.60,.38,.17,.13,.13),.14);                             // apple of the cheek
 d=smax(d,-ell(X,y,z,EX,EY-.01,.66,.225,.25,.15),.10);                         // eye sockets
 // ears
 let e=cone(X,y,z,.56,.86,-.06,.98,1.12,-.17,.155,.035);const ez=(z+.06)+(X-.56)*.27;e=smax(e,abs(ez)-.062,.05);
 e=smax(e,-ell(X,y,z,.74,.965,.0,.17,.085,.06),.04);d=smin(d,e,.07);
 // lips and the mouth opening
 const cx=X/.30;d=smin(d,ell(x,y,z,0,ML+.070-.02*cx*cx,.545-.10*cx*cx,.29,.058,.085),.07);
 d=smin(d,ell(x,y,z,0,ML-.082+.03*cx*cx,.535-.10*cx*cx,.245,.066,.095),.07);
 d+=.03*gau(hypot(x,(y-.05)*1.4),.13)*ss(.3,.45,z);                             // under-lip dip
 const slit=ell(x,y,z,0,ML,.50,.315,.030,.42),cav=ell(x,y,z,0,ML-.01,.16,.37,.20,.30);
 d=smax(d,-smin(slit,cav,.04),.022);
 // nose
 d=smin(d,cone(x,y,z,0,1.06,.52,0,.78,.72,.085,.12),.10);
 d=smin(d,ell(x,y,z,0,.715,.79,.175,.175,.17),.07);
 d=smin(d,ell(X,y,z,.135,.665,.695,.085,.075,.095),.05);
 d=smax(d,-ell(X,y,z,.075,.565,.76,.038,.045,.055),.03);
 return d;}
function headAttr(x,y,z){const X=abs(x);
 const inside=1-ss(.20,.40,X),front=ss(-.25,.12,z);
 const hard=y<ML?1:0,soft=1-ss(-.02,.62,y);let wj=mix(soft,hard,inside*ss(.0,.2,z));wj*=mix(.0,1,front);
 // keep the outer corner band soft
 const cav=ell(x,y,z,0,ML-.01,.16,.40,.23,.335)<0||(X<.33&&abs(y-ML)<.030&&z>.2&&z<.56)?1:0;
 const near=gau(max(0,X-.10),.26)*ss(.2,.4,z);
 const up=(y>=ML?1:0)*gau(y-ML,.13)*near,lo=(y<ML?1:0)*gau(y-ML,.14)*near,ear=ss(.60,.80,X);
 const lipD=min(ell(x,y,z,0,ML+.070,.545-.10*(X/.3)**2,.29,.06,.10),ell(x,y,z,0,ML-.082,.535-.10*(X/.3)**2,.25,.07,.11));
 const lip=1-ss(.0,.045,lipD);
 const blush=max(gau(hypot(X-.42,y-.60,(z-.42)*.6),.20),gau(hypot(x,y-.70,z-.92),.20)*.9,ear*gau(hypot(X-.74,y-.97),.14)*.9);
 return{w:[wj,up,lo,ear],c:[blush,lip,cav]};}
/* ring at the base of the topknot + forehead jewel */
function hairRing(x,y,z){const r=hypot(x,z+.05),q=hypot(r-.135,(y-1.625)*.8)-.05;return smin(q,hypot(x,y-1.40,(z-.52)*1.2)-.062,.01);}
function earring(x,y,z){const q=hypot(hypot(x,y+.10)-.10,z)-.026;return smin(q,hypot(x,y+.205,z)-.042,.02);}   // hangs from origin
function teethU(x,y,z){const r=hypot(x*.92,z);const arc=abs(r-.27)-.042;let d=smax(arc,abs(y)-.062,.035);d=smax(d,-(z+.02),.02);const a=atan2(x,z);d+=.010*ss(.82,1,abs(cos(a*8.5)));return d;}
function tongue(x,y,z){let d=ell(x,y,z,0,0,0,.20,.065,.27);d+=.02*gau(x,.035)*ss(0,.05,y);return d;}
/* ---------- lamp (origin at its belly) ---------- */
function lamp(x,y,z){let d=ell(x,y,z,0,0,0,.50,.185,.36);
 d=smin(d,ell(x,y,z,0,.13,0,.27,.13,.22),.05);d=smin(d,hypot(x,(y-.235)*1.1,z)-.075,.06);d=smin(d,hypot(x,y-.345,z)-.055,.03);
 d=smin(d,cone(x,y,z,-.30,-.02,0,-.52,.09,0,.13,.075),.10);d=smin(d,cone(x,y,z,-.52,.09,0,-.655,.30,0,.072,.05),.05);
 d=smin(d,hypot(hypot(x+.665,z)-.055,(y-.325)*1.1)-.018,.03);d=smax(d,-cone(x,y,z,-.655,.30,0,-.675,.42,0,.035,.05),.015);
 d=smin(d,hypot(hypot((x-.60)*1.0,(y-.02)*1.0)-.155,z)-.038,.05);
 d=smin(d,cone(x,y,z,0,-.16,0,0,-.24,0,.17,.10),.05);const f=smax(hypot(x,z)-.27+.10*(y+.31)/.06*.3,abs(y+.30)-.035,.03);d=smin(d,f,.05);
 const r=hypot(x/.5,z/.36);d=smin(d,smax(abs(r-.985)*.36-.012,abs(y-.0)-.02,.015),.02);
 const a=atan2(x/.5,z/.36);d-=.010*ss(.55,1,abs(cos(a*7)))*ss(-.16,-.04,y)*(1-ss(-.03,.0,y))*(x>-.3?1:0);return d;}

/* ================= surface nets on a sparse grid ================= */
function mesh(name,f,lo,hi,h,attr,opt={}){
 const t0=Date.now(),B=6;const nx=Math.ceil((hi[0]-lo[0])/h/B)*B,ny=Math.ceil((hi[1]-lo[1])/h/B)*B,nz=Math.ceil((hi[2]-lo[2])/h/B)*B;
 const S=[nx+1,ny+1,nz+1],V=new Float32Array(S[0]*S[1]*S[2]).fill(9);const id=(i,j,k)=>i+S[0]*(j+S[1]*k);const act=[];
 const R=h*B*.87*2.0;
 for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){const c=f(lo[0]+(i+B/2)*h,lo[1]+(j+B/2)*h,lo[2]+(k+B/2)*h);
  if(abs(c)>R){if(c<0)for(let c2=0;c2<=B;c2++)for(let b=0;b<=B;b++)for(let a=0;a<=B;a++){const q=id(i+a,j+b,k+c2);if(V[q]===9)V[q]=-9;}continue;}act.push([i,j,k]);}
 for(const[i,j,k]of act)for(let c=0;c<=B;c++)for(let b=0;b<=B;b++)for(let a=0;a<=B;a++){const q=id(i+a,j+b,k+c);if(abs(V[q])===9)V[q]=f(lo[0]+(i+a)*h,lo[1]+(j+b)*h,lo[2]+(k+c)*h)||1e-6;}
 const vid=new Int32Array(V.length).fill(-1),P=[],I=[];
 for(const[bi,bj,bk]of act)for(let c=0;c<B;c++)for(let b=0;b<B;b++)for(let a=0;a<B;a++){const i=bi+a,j=bj+b,k=bk+c;let m=0;const g=[];
  for(let q=0;q<8;q++){const v=V[id(i+(q&1),j+(q>>1&1),k+(q>>2))];g.push(v);if(v<0)m|=1<<q;}if(m===0||m===255)continue;
  let x=0,y=0,z=0,n=0;for(let q=0;q<8;q++)for(const ax of[1,2,4]){if(q&ax)continue;const r=q|ax;if((g[q]<0)===(g[r]<0))continue;const t=g[q]/(g[q]-g[r]);x+=(q&1)+(ax===1?t:0);y+=(q>>1&1)+(ax===2?t:0);z+=(q>>2)+(ax===4?t:0);n++;}
  vid[id(i,j,k)]=P.length;P.push([lo[0]+(i+x/n)*h,lo[1]+(j+y/n)*h,lo[2]+(k+z/n)*h]);}
 const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c);};
 for(const[bi,bj,bk]of act)for(let c=0;c<B;c++)for(let b=0;b<B;b++)for(let a=0;a<B;a++){const i=bi+a,j=bj+b,k=bk+c,s=V[id(i,j,k)]<0;if(!i||!j||!k)continue;
  if(s!==(V[id(i+1,j,k)]<0))quad(vid[id(i,j-1,k-1)],vid[id(i,j,k-1)],vid[id(i,j,k)],vid[id(i,j-1,k)],s);
  if(s!==(V[id(i,j+1,k)]<0))quad(vid[id(i-1,j,k-1)],vid[id(i-1,j,k)],vid[id(i,j,k)],vid[id(i,j,k-1)],s);
  if(s!==(V[id(i,j,k+1)]<0))quad(vid[id(i-1,j-1,k)],vid[id(i,j-1,k)],vid[id(i,j,k)],vid[id(i-1,j,k)],s);}
 const E=h*.35,gr=(x,y,z)=>{const a=f(x+E,y,z)-f(x-E,y,z),b=f(x,y+E,z)-f(x,y-E,z),c=f(x,y,z+E)-f(x,y,z-E),l=hypot(a,b,c)||1;return[a/l,b/l,c/l,l/(2*E)];};
 const n=P.length,buf=Buffer.alloc(n*24);let mx=0;for(const p of P)for(const v of p)mx=max(mx,abs(v));mx*=1.02;
 const aof=opt.ao||f;
 for(let i=0;i<n;i++){let[x,y,z]=P[i];for(let it=0;it<2;it++){const g=gr(x,y,z),d=cl(f(x,y,z)/max(.4,g[3]),-h*.6,h*.6);x-=g[0]*d;y-=g[1]*d;z-=g[2]*d;}
  const g=gr(x,y,z);let ao=0,w=1,tw=0;for(const q of[.03,.07,.14,.26]){ao+=w*cl(aof(x+g[0]*q,y+g[1]*q,z+g[2]*q)/q);tw+=w;w*=.8;}ao/=tw;
  const A=attr?attr(x,y,z):{},c=A.c||[0,0,0],sk=A.sk,wt=A.w||[1,0,0,0];const o=i*24;
  buf.writeInt16LE(Math.round(x/mx*32767),o);buf.writeInt16LE(Math.round(y/mx*32767),o+2);buf.writeInt16LE(Math.round(z/mx*32767),o+4);
  for(let k=0;k<3;k++)buf.writeInt8(Math.round(cl(g[k],-1,1)*127),o+8+k);
  for(let k=0;k<3;k++)buf.writeUInt8(Math.round(cl(c[k])*255),o+12+k);buf.writeUInt8(Math.round(cl(ao)*255),o+15);
  if(sk){for(let k=0;k<4;k++){buf.writeUInt8(sk[k]?sk[k][0]:0,o+16+k);buf.writeUInt8(sk[k]?Math.round(cl(sk[k][1])*255):0,o+20+k);}}
  else for(let k=0;k<4;k++)buf.writeUInt8(Math.round(cl(wt[k]||0)*255),o+20+k);}
 const big=n>65535,ib=Buffer.alloc(I.length*(big?4:2));I.forEach((v,i)=>big?ib.writeUInt32LE(v,i*4):ib.writeUInt16LE(v,i*2));
 console.log(name.padEnd(9),'verts',n,'tris',I.length/3,(Date.now()-t0)+'ms');
 return{name,scale:mx,n,ni:I.length,big,vb:buf,ib};}

const armSk=(x,y,z)=>{const t=-y-1.06,w2=ss(.0,.27,t),w0=1-ss(-.27,.0,t);return{sk:[[0,w0],[1,max(0,1-w0-w2)],[2,w2]]};};
const M=[
 mesh('torso',torso,[-1.75,-.45,-1.0],[1.75,2.95,1.05],.060,(x,y,z)=>({c:[gau(hypot(abs(x)-.52,y-1.62,(z-.75)),.07),0,0]}),{ao:(x,y,z)=>min(torso(x,y,z),vest(x,y,z)+.02)}),
 mesh('vest',vest,[-1.6,.2,-1.0],[1.6,2.85,1.0],.050,(x,y,z)=>({c:[ss(-.085,-.035,vestCut(x,y,z)),0,0]})),
 mesh('sash',sash,[-.95,-.3,-.8],[.95,.45,.8],.038),
 mesh('buckle',buckle,[-.35,-.3,.45],[.35,.45,.8],.017),
 mesh('arm',arm,[-.6,-2.3,-.6],[.6,.5,.6],.049,armSk),
 mesh('cuff',cuff,[-.42,-.28,-.42],[.42,.28,.42],.027),
 mesh('hand',hand,[-.5,-1.06,-.25],[.65,.32,.3],.0235,(x,y,z)=>({sk:handSkin(x,y,z),c:[ss(-.62,-.95,y)*.5,0,0]})),
 mesh('head',head,[-1.15,-.42,-.80],[1.15,1.80,1.06],.0265,headAttr),
 mesh('hairring',hairRing,[-.25,1.25,-.3],[.25,1.8,.65],.014),
 mesh('earring',earring,[-.18,-.3,-.08],[.18,.08,.08],.012),
 mesh('teeth',teethU,[-.36,-.12,-.1],[.36,.12,.36],.0125),
 mesh('tongue',tongue,[-.26,-.12,-.32],[.26,.12,.32],.02),
 mesh('lamp',lamp,[-.80,-.42,-.45],[.85,.48,.45],.024),
];
let off=0;const parts=[],meta=[];for(const m of M){const rec={name:m.name,s:m.scale,n:m.n,ni:m.ni,big:m.big,v:off};parts.push(m.vb);off+=m.vb.length;rec.i=off;parts.push(m.ib);off+=m.ib.length;const pad=(4-off%4)%4;if(pad){parts.push(Buffer.alloc(pad));off+=pad;}meta.push(rec);}
fs.writeFileSync(path.join(HERE,'genie3d.bin'),Buffer.concat(parts));
fs.writeFileSync(path.join(HERE,'genie3d.json'),JSON.stringify({m:meta,fing:FING,thumb:THUMB,ML,EX,EY}));
console.log('total',(off/1e6).toFixed(2)+'MB');
