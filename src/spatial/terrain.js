import {surfaceContour} from './footprint.js';
// The visual top exactly matches the canonical rectangular collision surface.
import * as THREE from 'three';
export function outline(w,d,segments=12){
 const points=[];for(let i=0;i<segments;i++)points.push([-w/2+i*w/segments,-d/2]);for(let i=0;i<segments;i++)points.push([w/2,-d/2+i*d/segments]);for(let i=0;i<segments;i++)points.push([w/2-i*w/segments,d/2]);for(let i=0;i<segments;i++)points.push([-w/2,d/2-i*d/segments]);return points;
}
export function glacierGeometry(w,d,depth=2.8,seed=0,rooted=false,contour=null){
 const edge=contour||outline(w,d),n=edge.length,positions=[],uvs=[];
 const add=(x,y,z,u,v)=>{positions.push(x,y,z);uvs.push(u,v);};
 // Clockwise when seen from below: top triangles face +Y.
 for(let i=0;i<n;i++){const a=edge[i],b=edge[(i+1)%n];add(0,0,0,w/5,d/5);add(b[0],0,b[1],(b[0]+w/2)/2.5,(b[1]+d/2)/2.5);add(a[0],0,a[1],(a[0]+w/2)/2.5,(a[1]+d/2)/2.5);}
 const topCount=positions.length/3;
 const rings=[edge.map(([x,z])=>[x,0,z]),edge.map(([x,z],i)=>{const t=.90+.065*Math.sin(i*2.4+seed);return [x*t,-Math.min(.42,depth*.18),z*t];}),edge.map(([x,z],i)=>{const t=rooted?.87+.10*Math.sin(i*1.7+seed):.68+.14*Math.sin(i*1.7+seed);return [x*t,-depth*(.61+.12*Math.cos(i*2.1+seed)),z*t];}),edge.map(([x,z],i)=>{const t=rooted?.84+.13*Math.cos(i*1.9+seed):.40+.13*Math.cos(i*1.9+seed);return [x*t,-depth*(.9+.1*Math.sin(i*2.7+seed)),z*t];})];
 const perimeter=[0];for(let i=1;i<=n;i++)perimeter.push(perimeter[i-1]+Math.hypot(edge[i%n][0]-edge[i-1][0],edge[i%n][1]-edge[i-1][1]));
 const v=(p,u)=>add(...p,u/2.5,-p[1]/2.5);
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n,a=rings[j][i],b=rings[j][k],c=rings[j+1][i],e=rings[j+1][k],u=perimeter[i],t=perimeter[i+1];v(a,u);v(b,t);v(c,u);v(b,t);v(e,t);v(c,u);}
 // Close underside; no walkable geometry is added.
 const bottom=rings.at(-1);for(let i=0;i<n;i++){v([0,-depth,0],0);v(bottom[i],perimeter[i]);v(bottom[(i+1)%n],perimeter[i+1]);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.addGroup(0,topCount,0);g.addGroup(topCount,positions.length/3-topCount,1);g.computeVertexNormals();g.computeBoundingBox();return g;
}
export function glacier(p,top,side,seed=0,bridge=false){
 const m=new THREE.Mesh(glacierGeometry(p[2],p[3],bridge?.75:3.1,seed),[top,side]);m.position.set(p[0],p[4],p[1]);m.castShadow=true;m.receiveShadow=true;return m;
}
export function skylineGeometry(radius,height,seed){
 const g=new THREE.CylinderGeometry(radius*.17,radius,height,7,3,false),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),angle=Math.atan2(z,x);const k=.83+.17*Math.sin(angle*3+seed)+.08*Math.cos(angle*5+y*.3+seed);a.setXYZ(i,x*k+Math.sin(seed)*y*.1,y,z*k+Math.cos(seed)*y*.08);}g.computeVertexNormals();return g;
}
export function skyTexture(theme=8){const amber=theme===9||theme===true,grove=theme===10,jade=theme===11,mercury=theme===12,obsidian=theme===13,nexus=theme===14;
 const c=document.createElement('canvas');c.width=4;c.height=512;const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,512);g.addColorStop(0,nexus?'#3a345b':obsidian?'#34293f':mercury?'#454e70':jade?'#408eaa':grove?'#17192f':amber?'#5c3849':'#779dc8');g.addColorStop(.45,nexus?'#77719c':obsidian?'#895b68':mercury?'#919bbd':jade?'#83c5c5':grove?'#3b315e':amber?'#ab7160':'#c2d7ec');g.addColorStop(.7,nexus?'#d6c9e8':obsidian?'#d3a28b':mercury?'#d1d8ed':jade?'#b0e5d7':grove?'#6d598d':amber?'#edb27b':'#e0e9f4');g.addColorStop(1,nexus?'#514568':obsidian?'#473144':mercury?'#4e526e':jade?'#235466':grove?'#282239':amber?'#634045':'#8ba9cb');ctx.fillStyle=g;ctx.fillRect(0,0,4,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

// Industrial slab: exact top and collider footprint; top UVs retain consistent scale.
export function forgePlatform(p,top,side){const g=new THREE.BoxGeometry(p[2],.8,p[3]);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++){const face=Math.floor(i/4);uv.setXY(i,uv.getX(i)*(face<2?p[3]:p[2])/2.5,uv.getY(i)*(face===2||face===3?p[3]:.8)/2.5);}const m=new THREE.Mesh(g,[side,side,top,side,side,side]);m.position.set(p[0],p[4]-.4,p[1]);m.castShadow=true;m.receiveShadow=true;return m;}

// Keep the exact walkable top; lower strata reach the continuous non-playable valley.
export function rootedGlacier(p,top,side,seed=0,bridge=false){const depth=p[4]+10.5;const g=glacierGeometry(p[2],p[3],depth,seed,true),m=new THREE.Mesh(g,[top,side]);m.position.set(p[0],p[4],p[1]);m.castShadow=true;m.receiveShadow=true;return m;}
export function opalBasinGeometry(level){const g=new THREE.PlaneGeometry(300,300,100,100);g.rotateX(-Math.PI/2);const a=g.attributes.position,uv=g.attributes.uv;const xs=level.platforms.flatMap(p=>[p[0]-p[2]/2,p[0]+p[2]/2]),zs=level.platforms.flatMap(p=>[p[1]-p[3]/2,p[1]+p[3]/2]);const minX=Math.min(...xs)-9,maxX=Math.max(...xs)+9,minZ=Math.min(...zs)-9,maxZ=Math.max(...zs)+9;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i)-10,away=Math.hypot(Math.max(minX-x,0,x-maxX),Math.max(minZ-z,0,z-maxZ));const ripple=.48*Math.sin(x*.19+z*.12)+.42*Math.cos(z*.23-x*.06);const ridge=Math.min(12,Math.max(0,away-5)*.20)*(.55+.45*Math.sin(x*.09+z*.07)**2);a.setXYZ(i,x,-9.4+ripple+ridge,z);uv.setXY(i,x/5,z/5);}g.computeVertexNormals();g.computeBoundingBox();return g;}

// Shared composition contract: monumental intermediate massifs, smaller near forms.
export const LANDSCAPE_LAYERS=Object.freeze([
 Object.freeze({name:'bg_mid',radius:76,count:14,size:72,offset:0}),
 Object.freeze({name:'bg_near',radius:39,count:11,size:15,offset:.24})
]);
export function landscapePlacements(layers=LANDSCAPE_LAYERS){return layers.flatMap(({name,radius,count,size,offset})=>Array.from({length:count},(_,i)=>{const a=i*2*Math.PI/count+offset,r=radius+3*Math.sin(i*2.4);return {name,cell:i%6,x:Math.cos(a)*r,z:-10+Math.sin(a)*r,size:size*(.86+.18*Math.sin(i*1.7))};}));}
// Anchor the base to the actual triangulated visible terrain.
export function landscapeBase(basin,x,z){basin.updateMatrixWorld(true);const hit=new THREE.Raycaster(new THREE.Vector3(x,100,z),new THREE.Vector3(0,-1,0),0,200).intersectObject(basin,false)[0];return hit?hit.point.y-.35:null;}

// Basalt strata use the same exact rectangular playable top; the visual foundation runs down into the valley.
export function rootedForge(p,top,side,seed=0){return rootedGlacier(p,top,side,seed);}

// Living root ribs are visual-only, within the original collision footprint and below the walkable top.
export function rootedGrove(p,top,side,seed=0,bridge=false){
 const m=rootedGlacier(p,top,side,seed,bridge);
 for(let i=0;i<(bridge?3:5);i++){
 const a=(i/(bridge?3:5))*Math.PI*2+seed*.13,dx=Math.cos(a)*p[2]/2,dz=Math.sin(a)*p[3]/2,depth=p[4]+10.5;
 const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(dx*.92,-.35,dz*.92),new THREE.Vector3(dx*.75,-depth*.22,dz*.82),new THREE.Vector3(dx*.64,-depth*.55,dz*.62),new THREE.Vector3(dx*.82,-depth*.95,dz*.82)]);
 const root=new THREE.Mesh(new THREE.TubeGeometry(curve,12,Math.min(.38,p[2]*.035,p[3]*.035),6,false),side);root.receiveShadow=true;m.add(root);
 }
 return m;
}

// Marine shelf: keep visual thickness aligned with swimming collision under submerged ledges.
// Dry islands outside the swim volume can descend all the way to the macro seabed.
export function reefPlatform(p,top,side,seed=0,water=null){
 const intersects=water&&Math.abs(p[0]-water.x)<=(p[2]+water.w)/2&&Math.abs(p[1]-water.z)<=(p[3]+water.d)/2;
 if(!intersects)return rootedGlacier(p,top,side,seed);
 const m=new THREE.Mesh(glacierGeometry(p[2],p[3],.8,seed),[top,side]);m.position.set(p[0],p[4],p[1]);m.castShadow=true;m.receiveShadow=true;return m;
}
// Four non-overlapping decorative ocean bands surround, but never change, the bounded swim volume.
// The boss sanctuary has no swimming volume: its dry combat floor occludes a full visual ocean.
export function oceanBands(w,extent=300){
 const min=-extent/2,max=extent/2,zmin=min-10,zmax=max-10;
 if(!w)return [[0,-10,extent,extent]];
 const x0=w.x-w.w/2,x1=w.x+w.w/2,z0=w.z-w.d/2,z1=w.z+w.d/2;
 return [[(min+x0)/2,-10,x0-min,extent],[(x1+max)/2,-10,max-x1,extent],[w.x,(zmin+z0)/2,w.w,z0-zmin],[w.x,(z1+zmax)/2,w.w,zmax-z1]].filter(p=>p[2]>0&&p[3]>0);
}

// Silver shelves preserve their exact collision footprint. Puzzle bridges retain a narrow deck and rooted end supports.
export function mercuryPlatform(p,top,side,seed=0,bridge=false){
 if(!bridge)return rootedGlacier(p,top,side,seed);
 const m=forgePlatform(p,top,side),alongX=p[2]>=p[3],len=alongX?p[2]:p[3],cross=alongX?p[3]:p[2],depth=p[4]+10.1;
 for(const sign of [-1,1]){const w=Math.min(1.4,cross*.48,len*.24),g=glacierGeometry(w,w,depth,seed+(sign+1),true),o=new THREE.Mesh(g,[side,side]);o.position.set(alongX?sign*len*.33:0,-.4,alongX?0:sign*len*.33);o.receiveShadow=true;m.add(o);}
 return m;
}

// Production terrain uses the gameplay footprint, not the old rectangular blockout.
export function organicPlatform(p,top,side,seed=0,{water=null,grove=false}={}){
 const wet=water&&Math.abs(p[0]-water.x)<=(p[2]+water.w)/2&&Math.abs(p[1]-water.z)<=(p[3]+water.d)/2;
 const depth=wet?.8:p[4]+10.5,edge=surfaceContour(p).points;
 const m=grove?rootedGrove(p,top,side,seed):new THREE.Mesh();
 if(grove)m.geometry.dispose();
 m.geometry=glacierGeometry(p[2],p[3],depth,seed,!wet,edge);m.material=[top,side];m.position.set(p[0],p[4],p[1]);m.castShadow=true;m.receiveShadow=true;m.userData.organicContour=edge.length;return m;
}

// Desert dunes vary the macro relief, but never intrude into the playable canyon.
export function obsidianBasinGeometry(level){const g=opalBasinGeometry(level),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),away=Math.min(...level.platforms.map(p=>Math.hypot(Math.max(0,Math.abs(x-p[0])-p[2]/2),Math.max(0,Math.abs(z-p[1])-p[3]/2))));const dune=Math.min(1,Math.max(0,away-9)/14)*1.65*(1+Math.sin(x*.13+z*.075+Math.sin(z*.09)));a.setY(i,a.getY(i)+dune);}a.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();return g;}
export function obsidianPlatform(p,top,side,seed=0,bridge=false){return bridge?mercuryPlatform(p,top,side,seed,true):rootedGlacier(p,top,side,seed);}
// Visual support locations are at the shelter rim, not in the marked safe center.
export function shelterSupports(a){return [-1,1].map(sign=>[a.x+sign*a.r*.80,a.y+1.4,a.z+a.r*.18]);}
