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
