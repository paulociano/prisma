// Shared convex footprint: collision, meshes, projectile clipping and map use the exact same polygon.
// The first five fields remain [x,z,width,depth,topY]; optional sixth identifies an arena theme.
const cache=new Map();
export function surfaceContour(p){
 const [x,z,w,d,,theme]=p,key=[x,z,w,d,theme||0].join(':');if(cache.has(key))return cache.get(key);
 const a=w/2,b=d/2,small=Math.min(w,d),arena=theme>=8&&theme<=14;
 let points;
 if(theme===8)points=Array.from({length:48},(_,i)=>{const t=2*Math.PI*i/48;return [a*Math.cos(t),b*Math.sin(t)];});
 else if(small<=5&&!arena)points=[[-a,-b],[a,-b],[a,b],[-a,b]];
 else {
  // Four independently rounded corners retain the axial connection points.
  const strength=arena?({8:.44,9:.42,10:.43,11:.40,12:.32,13:.36,14:.44}[theme]):.20;
  const seed=(theme||0)*1.27+x*.33+z*.19;
  points=[];
  for(let k=0;k<4;k++){const angle=-Math.PI/2+k*Math.PI/2,signs=[[1,-1],[1,1],[-1,1],[-1,-1]][k],r=small*strength*(.86+.14*Math.cos(seed+k*1.7));const cx=signs[0]*(a-r),cz=signs[1]*(b-r);for(let i=0;i<=8;i++){const t=angle+i*Math.PI/16;points.push([cx+r*Math.cos(t),cz+r*Math.sin(t)]);}}
 }
 const edges=points.map((a,i)=>{const b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz),nx=dz/n,nz=-dx/n;return [nx,nz,nx*a[0]+nz*a[1]];});
 const value={points,edges};cache.set(key,value);return value;
}
export function surfaceContains(p,x,z,r=0){const dx=x-p[0],dz=z-p[1];return surfaceContour(p).edges.every(([nx,nz,c])=>nx*dx+nz*dz<=c+r+1e-8);}
export function surfaceSegment(a,b,p,r=0){
 let lo=0,hi=1;const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 const clip=(v,d,c)=>{if(Math.abs(d)<1e-10)return v<=c+1e-8;const t=(c-v)/d;if(d>0)hi=Math.min(hi,t);else lo=Math.max(lo,t);return lo<=hi+1e-9;};
 if(!clip(a[1],dy,p[4]+r)||!clip(-a[1],-dy,-p[4]+.8+r))return null;
 for(const [nx,nz,c] of surfaceContour(p).edges)if(!clip(nx*(a[0]-p[0])+nz*(a[2]-p[1]),nx*dx+nz*dz,c+r))return null;
 return lo<=1&&hi>=0?Math.max(0,lo):null;
}
