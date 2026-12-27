let sd=5;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return(hs(i,j)*(1-f)+hs(i+1,j)*f)*(1-g)+(hs(i,j+1)*(1-f)+hs(i+1,j+1)*f)*g},fb=(x,y)=>ns(x,y)*.52+ns(x*2.1,y*2.1)*.28+ns(x*4.3,y*4.3)*.2;
let c,W,H;const K=1.5;function init(w,h){W=w;H=h;const e=document.createElement('canvas');e.width=w*K;e.height=h*K;c=e.getContext('2d');c.scale(K,K);c.lineJoin=c.lineCap='round';return e}
// dense spline through points; [x,y,1] marks a hard corner
function sp(P,cl=true){const n=P.length,o=[],m=n-(cl?0:1);const g=i=>P[cl?(i+n)%n:Math.max(0,Math.min(n-1,i))];for(let i=0;i<m;i++){const a=g(i-1),b=g(i),d=g(i+1),e=g(i+2),t1=b[2]?[0,0]:[(d[0]-a[0])/2,(d[1]-a[1])/2],t2=d[2]?[0,0]:[(e[0]-b[0])/2,(e[1]-b[1])/2],N=Math.max(2,Math.ceil(Math.hypot(d[0]-b[0],d[1]-b[1])/6));for(let k=0;k<N;k++){const u=k/N,u2=u*u,u3=u2*u;o.push([0,1].map(j=>(2*u3-3*u2+1)*b[j]+(u3-2*u2+u)*t1[j]+(-2*u3+3*u2)*d[j]+(u3-u2)*t2[j]))}}if(!cl)o.push(P[n-1].slice(0,2));return o}
const path=(P,cl=true)=>{c.beginPath();P.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));if(cl)c.closePath()};
const poly=(P,f,a=1)=>{c.save();c.globalAlpha*=a;path(P);c.fillStyle=f;c.fill();c.restore()};
const blob=(P,f,a=1)=>{const q=sp(P);poly(q,f,a);return q};
const clip=(P,fn)=>{c.save();path(P);c.clip();fn();c.restore()};
const ell=(x,y,a,b,r=0,n=60)=>Array.from({length:n},(_,i)=>{const t=i/n*6.28318,u=Math.cos(t)*a,v=Math.sin(t)*b;return[x+u*Math.cos(r)-v*Math.sin(r),y+u*Math.sin(r)+v*Math.cos(r)]});
const grad=(x0,y0,x1,y1,s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach(([o,k])=>g.addColorStop(o,k));return g},rad=(x,y,r0,r,s)=>{const g=c.createRadialGradient(x,y,r0,x,y,r);s.forEach(([o,k])=>g.addColorStop(o,k));return g};
// ink line with living width
function ink(P,w,col='#000',{raw=0,tap=.18,wob=.8,a=1,cl=false}={}){const q=raw?P.slice():sp(P,cl);if(cl)q.push(q[0],q[1]||q[0]);const n=q.length;if(n<2)return;const s=rr(0,99),A=[],B=[];for(let i=0;i<n;i++){const u=q[Math.max(0,i-1)],v=q[Math.min(n-1,i+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1,t=i/(n-1),e=cl||!tap?1:Math.min(1,.2+t/tap,.2+(1-t)/tap),h=w*.5*e*(.8+.4*ns(i*.07+s,1)),nx=-(v[1]-u[1])/l,ny=(v[0]-u[0])/l,o=(ns(i*.05+s,7)-.5)*2*wob;A.push([q[i][0]+nx*(h+o),q[i][1]+ny*(h+o)]);B.push([q[i][0]-nx*(h-o),q[i][1]-ny*(h-o)])}poly([...A,...B.reverse()],col,a)}
const out=(P,w,col,o={})=>ink(P,w,col,{raw:1,cl:true,...o});
// flat gouache strokes, clipped to a shape
function paint(P,cols,{n=60,l=90,w=26,ang=1.2,jit=.25,a=.8}={}){const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);clip(P,()=>{for(let i=0;i<n;i++){const x=rr(x0,x1),y=rr(y0,y1),t=(typeof ang==='function'?ang(x,y):ang)+rr(-jit,jit),L=l*rr(.5,1.3)/2,h=w*rr(.45,1.25)/2,co=Math.cos(t),si=Math.sin(t),q=[];for(let k=0;k<=5;k++)q.push([-L+rr(-7,7)*(l/90),-h+k*h*.4]);q.push([0,h*rr(.85,1.1)]);for(let k=0;k<=5;k++)q.push([L+rr(-9,9)*(l/90),h-k*h*.4]);q.push([0,-h*rr(.85,1.1)]);poly(q.map(([u,v])=>[x+u*co-v*si,y+u*si+v*co]),pick(cols),a*rr(.6,1))}})}
function grain(k,mono=true,f){const w=W*K,h=H*K,d=c.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){const g=(Math.random()-.5)*k;p[i]+=g;p[i+1]+=g;p[i+2]+=g;if(f)f(p,i,(i/4)%w/K,Math.floor(i/4/w)/K)}c.putImageData(d,0,0)}
const blur=(r,fn)=>{c.save();c.filter=`blur(${r*K}px)`;fn();c.restore()};

// ================= SERIES KIT: teal and amber noir =================
const I='#0b0a08'; // ink
const C={ink:I,black:'#0c0c0b',night:'#0b1210',teal1:'#0c1a18',teal2:'#122520',teal3:'#24463e',teal4:'#58735c',mist:'#8fb09a',
 amber1:'#3a3a22',amber2:'#6b521f',amber3:'#a87a2c',amber4:'#d8a544',amber5:'#f4c878',glow:'#ffd98a',rust1:'#471a18',rust2:'#7b2f1f',rust3:'#8f3822',wood:'#30140f',
 skinD:'#5b3426',skinS:'#8e5836',skin:'#dba964',skinL:'#f6cf82'};
const FULL=()=>[[0,0],[W,0],[W,H],[0,H]];
// loose hand-ruled scratches: the texture on every surface
function scratch(P,n,cols,{ang=1.57,l=[40,160],w=1.6,a=.45,j=.12}={}){const X=P.map(p=>p[0]),Y=P.map(p=>p[1]);clip(P,()=>{for(let i=0;i<n;i++){const x=rr(Math.min(...X),Math.max(...X)),y=rr(Math.min(...Y),Math.max(...Y)),t=ang+rr(-j,j),L=rr(...l);ink([[x,y],[x+Math.cos(t)*L*.5+rr(-3,3),y+Math.sin(t)*L*.5],[x+Math.cos(t)*L,y+Math.sin(t)*L]],w,pick(cols),{a})}})}
// outlined flat shape
const shp=(P,f,w=2.6)=>{const q=sp(P);poly(q,f);if(w)out(q,w,I);return q};
const hard=P=>P.map(p=>[...p,1]);
const bloom=(x,y,a,b,col=C.amber3,al=.34,r=60)=>{c.save();c.globalCompositeOperation='screen';blur(r,()=>poly(ell(x,y,a,b),col,al));c.restore()};
const rain=(n=120,a=.22)=>{for(let i=0;i<n;i++){const x=rr(0,W+20),y=rr(0,H-20),l=rr(20,60);ink([[x,y],[x-l*.12,y+l]],1.6,'#a9c4b0',{a:rr(.05,a)})}};
// every frame ends here: vignette pulled around the light, then grain
const finish=(x,y,{dark=.72,r=1180}={})=>{poly(FULL(),rad(x,y,330,r,[[0,'rgba(0,0,0,0)'],[1,`rgba(0,4,4,${dark})`]]));grain(8)};
const ribbonUp=(P,w0,w1,col,a)=>{const q=sp(P,false),A=[],B=[];q.forEach((p,i)=>{const t=i/q.length,h=w0+(w1-w0)*t+Math.abs(Math.sin(i*.05))*w1*.35;A.push([p[0]-h,p[1]]);B.push([p[0]+h*.7,p[1]])});poly([...A,...B.reverse()],col,a)};
// the man, front view. Native box: head centre 542,830; neck base 540,1150. look = pupil offset -12..12
function manFront(x,y,k=1,o={}){const look=o.look??7;c.save();c.translate(x,y);c.scale((o.flip?-1:1)*k,k);c.translate(-542,-830);
if(o.neck!==false){// neck
const nk=sp([[486,960],[482,1070],[540,1150,1],[600,1070],[598,960]]);poly(nk,'#a0683c');clip(nk,()=>{poly([[470,940],[610,940],[604,1030],[560,1060],[520,1150],[470,1080]],'#4b2a22')});ink([[556,1060],[548,1110]],2,I);
// roll neck collar
poly(sp([[466,1062],[486,1120],[540,1148],[600,1116],[618,1058],[628,1110],[596,1160],[540,1180],[484,1164],[452,1112]]),'#8f3822');ink([[466,1064],[488,1120],[540,1148],[600,1116],[618,1060]],2.4,I);
}
const ear=(s)=>{const q=sp([[542+s*92,792],[542+s*118,756],[542+s*138,772],[542+s*132,830],[542+s*108,872],[542+s*88,856]]);poly(q,s<0?'#7c4a30':'#d2904a');out(q,2.4,I);ink([[542+s*100,790],[542+s*122,784],[542+s*116,828],[542+s*100,844]],2,'#3a1d16')};ear(-1);
ear(1);
// face
const f=sp([[452,690],[472,650],[540,636],[610,650],[634,692],[640,780],[632,868],[610,948],[578,1010],[542,1024],[506,1012],[472,950],[450,868],[444,780]]);poly(f,'#dba964');
const pl=(p,k,a=1)=>clip(f,()=>poly(sp(p),k,a));pl([[430,620],[508,620],[486,700],[500,770],[470,850],[492,930],[520,1040],[430,1040]],'#8e5836');pl([[430,640],[466,700],[456,800],[462,900],[500,1030],[420,1030]],'#5b3426');pl([[612,660],[660,660],[660,880],[596,1010],[616,900],[622,780]],'#f6cf82');
pl([[440,620],[650,620],[636,694],[590,680],[540,690],[490,684],[452,720]],'#6b3f2a',.8);
// sockets, cheeks, chin
pl([[464,760],[500,742],[530,760],[528,820],[496,842],[466,820]],'#6f3e34');pl([[558,760],[594,742],[626,762],[624,818],[592,840],[560,818]],'#b0713f');pl([[474,880],[500,900],[508,960],[494,960],[472,920]],'#4b2a22',.7);pl([[610,880],[588,906],[584,960],[600,950]],'#a8683a',.8);pl([[520,986],[564,986],[558,1010],[528,1010]],'#f0c078',.6);
// nose
pl([[532,760],[556,760],[562,850],[574,884],[560,906],[530,906],[514,888],[526,850]],'#c4854a');pl([[532,760],[540,760],[538,850],[532,904],[514,888],[526,850]],'#6d3d2c');pl([[552,770],[558,850],[566,880],[556,884],[548,840]],'#ffdf98');clip(f,()=>poly(sp([[518,892],[544,900],[572,890],[562,910],[544,916],[526,908]]),'#3a1a17'));ink([[526,762],[524,840],[512,884],[526,908],[560,910],[576,886],[566,856]],2.6,I);
// eyes
const eye=(x,y,s)=>{const q=sp([[x-29,y+4],[x-14,y-17],[x+12,y-18],[x+29,y+2],[x+14,y+19],[x-14,y+19]]);poly(q,s<0?'#c9c09a':'#efe6bb');clip(q,()=>{poly(ell(x+look,y-1,12.5,13.5),'#1d4a45');poly(ell(x+look,y+2,9,9),'#4f8d78');poly(ell(x+look,y-1,5.5,6),'#050505');poly(ell(x+look+4,y-6,3.4,3.4),'#fffbe4');poly([[x-40,y-30],[x+40,y-30],[x+40,y-12],[x-40,y-10]],'#2b1814',.55)});out(q,2.8,I);ink([[x-32,y+5],[x-14,y-18],[x+12,y-19],[x+32,y+2]],5.5,I);ink([[x-24,y+27],[x,y+34],[x+24,y+25]],2.4,'#38190f');ink([[x-16,y+39],[x+6,y+43]],1.8,'#38190f');ink([[x-26,y-24],[x,y-33],[x+26,y-23]],2.2,'#38190f')};eye(498,790,-1);eye(592,788,1);
poly([[458,760],[470,738],[520,712],[530,728],[486,746]],I);poly([[558,726],[568,710],[616,732],[634,756],[602,744]],I);ink([[534,716],[530,740]],2.2,'#38190f');ink([[552,714],[556,738]],2.2,'#38190f');ink([[492,700],[540,690],[592,698]],2,'#38190f');
// mouth, stubble lines
if(o.smile){ink([[494,934],[516,950],[544,955],[572,950],[598,930]],4.6,I);poly(sp([[512,952],[544,957],[576,951],[560,970],[530,971]]),'#a5583c',.8);ink([[486,926],[492,938]],2.4,'#38190f');ink([[606,922],[600,936]],2.4,'#38190f')}else{ink([[506,952],[524,942],[544,939],[566,942],[584,954]],4.4,I);poly(sp([[524,958],[544,954],[568,958],[556,972],[534,972]]),'#7c4430',.8);}
ink([[484,888],[492,920],[490,946]],2,'#38190f');ink([[606,884],[598,918],[602,942]],2,'#38190f');clip(f,()=>{for(let i=0;i<90;i++){const x=rr(470,620),y=rr(930,1020);ink([[x,y],[x+rr(-2,2),y+7]],1.2,'#2a140f',{a:.45})}});
out(f,2.8,I);
// hair: receding sweep, loose strands
const hr=sp([[446,786],[432,712],[446,648],[506,604],[586,600],[636,634],[656,700],[640,786],[630,740],[622,700,1],[596,672],[560,684,1],[534,664],[500,690,1],[474,696],[458,740]]);poly(hr,'#0d1412');clip(hr,()=>{poly(sp([[590,600],[640,640],[656,700],[632,690],[600,644]]),'#6d5420');for(let i=0;i<9;i++)ink([[470+i*18,694],[486+i*17,640],[520+i*13,606]],2,'#36453a',{a:.8})});for(const p of[[[470,630],[430,612],[404,628]],[[456,650],[420,650],[402,676]],[[470,618],[440,590],[418,592]]])ink(p,4,'#0d1412',{tap:.7});ink([[534,664],[526,700],[532,716]],4,'#0d1412',{tap:.6});
if(o.after)o.after();c.restore()}
