import * as THREE from 'three';
import {surfaceContour} from './footprint.js';
import {skylineGeometry,landscapeBase} from './terrain.js';
// Each sanctuary is a spatial reconstruction of its authored direction, not a flat backdrop.
const THEMES={
 8:{stone:0xb9dcf0,trim:0xd9b77d,gem:0x9fdbff,height:7.2,columns:10,style:'ice'},
 9:{stone:0x987364,trim:0xcd9253,gem:0xf6b760,height:8.1,columns:8,style:'forge'},
 10:{stone:0x79639c,trim:0xa78ac7,gem:0xca96ff,height:8.8,columns:10,style:'root'},
 11:{stone:0xb4dbcf,trim:0xf2e7cd,gem:0x8ce2cc,height:6.7,columns:10,style:'reef'},
 12:{stone:0x8c9bb3,trim:0xd8e6f3,gem:0xc3c7ff,height:8.3,columns:8,style:'silver'},
 13:{stone:0x63515f,trim:0xa98168,gem:0xd19fcf,height:7.5,columns:8,style:'obsidian'},
 14:{stone:0xc5bbd5,trim:0xf0deba,gem:0xd9c7ff,height:9.6,columns:12,style:'prism'}
};
export function sanctuaryProfile(w){return THEMES[w]||THEMES[8];}
export function buildSanctuary(mesh,level,w,basin,side,deck){
 const p=level.platforms[0],theme=sanctuaryProfile(w),floor=p[4],{style,height,columns}=theme;
 const rock=new THREE.MeshStandardMaterial({color:theme.stone,map:side||null,roughness:.72}),trim=new THREE.MeshStandardMaterial({color:theme.trim,roughness:.38,metalness:['silver','forge'].includes(style)?.55:.18}),gem=new THREE.MeshStandardMaterial({color:theme.gem,roughness:.28,metalness:.12});
 const items=[],make=(g,m,x,y,z)=>{const o=mesh(g,m,x,y,z);o.castShadow=false;o.receiveShadow=true;items.push(o);return o;};
 const edge=surfaceContour(p).points;
 // Edge-attached rocky shoulders and a continuous architectural rim below walking height.
 const rim=new THREE.BufferGeometry(),v=[];for(let i=0;i<edge.length;i++){const a=edge[i],b=edge[(i+1)%edge.length],A=[p[0]+a[0],floor-.07,p[1]+a[1]],B=[p[0]+b[0],floor-.07,p[1]+b[1]],C=[p[0]+a[0]*1.12,floor-.85,p[1]+a[1]*1.12],D=[p[0]+b[0]*1.12,floor-.85,p[1]+b[1]*1.12];v.push(...A,...B,...C,...B,...D,...C);}
 rim.setAttribute('position',new THREE.Float32BufferAttribute(v,3));rim.computeVertexNormals();const rimMat=rock.clone();rimMat.side=THREE.DoubleSide;rimMat.map=null;make(rim,rimMat,0,0,0);
 const points=[];
 for(let i=0;i<columns;i++){
  const a=i*2*Math.PI/columns+Math.PI/columns,dx=Math.cos(a),dz=Math.sin(a);
  // Intersect radial ray with the same convex boundary, then move outward far enough for the column radius.
  const t=Math.min(...surfaceContour(p).edges.filter(([nx,nz])=>nx*dx+nz*dz>1e-6).map(([nx,nz,c])=>c/(nx*dx+nz*dz)));
  const x=p[0]+dx*(t+1.65),z=p[1]+dz*(t+1.65),ground=landscapeBase(basin,x,z)??-9, h=height*(.80+.20*(.5+.5*Math.cos(i*1.9)));
  points.push([x,z,h]);const depth=floor-ground+.4;
  make(skylineGeometry(1.65,depth,i+w*9),rock,x,ground+depth/2,z);
  if(style==='root'){
   const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(x,ground,z),new THREE.Vector3(x+dx*.65,floor+1,z+dz*.65),new THREE.Vector3(x+dx*.9,floor+h*.55,z+dz*.9),new THREE.Vector3(x,floor+h,z)]);
   make(new THREE.TubeGeometry(curve,22,.72,9,false),rock,0,0,0);
  }else{
   const sides=style==='forge'||style==='obsidian'?6:style==='ice'||style==='prism'?5:10;
   make(new THREE.CylinderGeometry(style==='ice'?.40:.55,.85,h,sides),rock,x,floor+h/2,z);
   make(new THREE.CylinderGeometry(.94,1.02,.38,sides),trim,x,floor+.26,z);
   make(new THREE.CylinderGeometry(.97,.62,.36,sides),trim,x,floor+h-.18,z);
  }
  if(style!=='root'){const crystal=make(new THREE.OctahedronGeometry(style==='forge'?.65:1.0),gem,x,floor+h+.65,z);crystal.scale.y=style==='ice'||style==='prism'?1.65:1.1;crystal.rotation.y=a;}
 }
 // Arches bridge adjacent perimeter columns; never cross the clear central combat space.
 for(let i=0;i<points.length;i++){if(i%2!==0)continue;const A=points[i],B=points[(i+1)%points.length],h=Math.max(A[2],B[2]),mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2;
  const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(A[0],floor+A[2]-.35,A[1]),new THREE.Vector3(A[0]*.72+mx*.28,floor+h+1.35,A[1]*.72+mz*.28),new THREE.Vector3(mx,floor+h+(style==='forge'?1.7:2.6),mz),new THREE.Vector3(B[0]*.72+mx*.28,floor+h+1.35,B[1]*.72+mz*.28),new THREE.Vector3(B[0],floor+B[2]-.35,B[1])]);
  make(new THREE.TubeGeometry(curve,26,style==='root'?.70:.51,8,false),style==='root'?rock:trim,0,0,0);
 }
 // Main focal gateway faces the player's approach. Each theme uses distinct architectural detailing.
 const gateZ=p[1]-p[3]/2-3.1,span=style==='root'?6:5.2,gateH=height+2.5;
 for(const sign of [-1,1]){const x=sign*span,y=landscapeBase(basin,x,gateZ)??-9;
  make(skylineGeometry(2.1,floor-y+1,sign+w*3),rock,x,(floor+y+1)/2,gateZ);
  make(new THREE.CylinderGeometry(.72,1.24,gateH,style==='forge'?8:6),rock,x,floor+gateH/2,gateZ);
  make(new THREE.CylinderGeometry(1.32,1.46,.48,8),trim,x,floor+1,gateZ);
 }
 for(const s of [1,.86]){const r=span*s,baseY=floor+gateH-r*.85,curve=new THREE.CatmullRomCurve3(Array.from({length:21},(_,i)=>{const a=Math.PI*i/20;return new THREE.Vector3(Math.cos(a)*r,baseY+Math.sin(a)*r*.85,gateZ);}));
  make(new THREE.TubeGeometry(curve,40,s===1?.72:.24,10,false),s===1?rock:trim,0,0,0);
 }
 const emblem=make(new THREE.OctahedronGeometry(1.35),gem,0,floor+gateH-2.6,gateZ);emblem.scale.y=style==='ice'||style==='prism'?1.8:1.3;
 if(style==='ice'){for(let i=0;i<9;i++){const x=(i-4)*1.1,y=floor+gateH-Math.abs(x)*.27;const icicle=make(new THREE.ConeGeometry(.22+(i%3)*.07,1.6+(i%3)*.45,5),gem,x,y-.9,gateZ-.16);icicle.rotation.z=Math.PI;}}
 if(style==='forge'){const furnace=new THREE.MeshStandardMaterial({color:0xf29938,emissive:0xb74b14,emissiveIntensity:.72,roughness:.52});const o=make(new THREE.CircleGeometry(span*.66,40,0,Math.PI),furnace,0,floor+1.25,gateZ-.14);o.scale.y=1.45;for(const x of [-7.8,7.8]){const pipe=make(new THREE.CylinderGeometry(.48,.62,gateH*.78,12),trim,x,floor+gateH*.39,gateZ-.4);make(new THREE.CylinderGeometry(.8,.8,.34,12),trim,x,floor+gateH*.78,gateZ-.4);}}
 // Three distinct objective plinths, flush with the floor: no new obstacle.
 for(const [x,y,z] of level.crystals){const plinth=make(new THREE.CylinderGeometry(.92,1.15,.07,12),trim,x,y-.025,z);const halo=make(new THREE.RingGeometry(.95,1.12,40),new THREE.MeshBasicMaterial({color:theme.gem,side:THREE.DoubleSide}),x,y+.025,z);halo.rotation.x=-Math.PI/2;}
 // Engraved ring stays within all seven arena footprints.
 const inlay=make(new THREE.RingGeometry(5.65,5.77,96),new THREE.MeshBasicMaterial({color:theme.trim,side:THREE.DoubleSide,transparent:true,opacity:.7}),p[0],floor+.018,p[1]);inlay.rotation.x=-Math.PI/2;
 return items;
}
export function clipArenaHazards(view,p){const planes=surfaceContour(p).edges.map(([nx,nz,c])=>new THREE.Plane(new THREE.Vector3(-nx,0,-nz),c+nx*p[0]+nz*p[1]));for(const [key,value] of Object.entries(view)){if(['sprite','orbs'].includes(key))continue;for(const o of Array.isArray(value)?value:[value])if(o?.material){o.material.clippingPlanes=planes;o.material.needsUpdate=true;}}}
