import * as THREE from 'three';
// Presentation prototype only. No world, physics, input or progression authority.
const palette=[0xff7b9d,0xffb36a,0xffe18b,0x9be2a5,0x83dee6,0x8c9dff,0xc9a7f5];
const clamp=(x)=>Math.max(0,Math.min(1,x));
export function nexusPose(phase,age,time,reduced=false,restoration=0){
 const restore=clamp(restoration),t=reduced?0:time;
 const charge=phase==='warning'?(reduced?1:clamp(age/.65)):0;
 const strike=phase==='strike'?(reduced?1:Math.exp(-Math.max(0,age)*3)):0;
 const open=phase==='exposed'?(reduced?1:clamp(age/.3)):0;
 const r=1.28-.34*charge+.38*strike+.45*open+.14*restore;
 return {coreScale:1+.08*charge+.10*strike-.12*open,coreRotation:t*.35,
  fragments:Array.from({length:7},(_,i)=>{
   const a=i*Math.PI*2/7+t*(.48+.03*i),tilt=.42+Math.sin(i*2.11)*.20;
   return {x:Math.cos(a)*r,y:Math.sin(a)*r*.79,z:Math.sin(a+tilt)*.76,
    rx:Math.sin(a)*.75,ry:a*.9,rz:a+Math.PI/2,
    color:restore>=((i+1)/7)?palette[i]:0xb9a9cd};
  })};
}
export class Nexus3D{
 constructor(size=384){
  this.disposed=false;this.resources=[];this.renderer=null;
  try{
   const renderer=this.renderer=new THREE.WebGLRenderer({alpha:true,antialias:size>=384,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
   renderer.setPixelRatio(1);renderer.setSize(size,size,false);renderer.setClearColor(0x000000,0);
   renderer.outputColorSpace=THREE.SRGBColorSpace;
   const scene=this.scene=new THREE.Scene();
   const camera=this.camera=new THREE.PerspectiveCamera(36,1,.1,30);camera.position.set(0,0,7.5);
   scene.add(new THREE.AmbientLight(0xe9dcff,1.1));
   const key=new THREE.DirectionalLight(0xf5e6ff,3);key.position.set(-3,4,5);scene.add(key);
   const rim=new THREE.DirectionalLight(0x9462cf,2.5);rim.position.set(3,-2,-3);scene.add(rim);
   const coreGeo=new THREE.IcosahedronGeometry(.62,2),coreMat=new THREE.MeshStandardMaterial({color:0x53306d,emissive:0x341151,emissiveIntensity:.7,metalness:.55,roughness:.28,flatShading:true});
   this.resources.push(coreGeo,coreMat);this.core=new THREE.Mesh(coreGeo,coreMat);scene.add(this.core);
   const shellGeo=new THREE.IcosahedronGeometry(.70,1),shellMat=new THREE.MeshBasicMaterial({color:0xceb5ef,wireframe:true,transparent:true,opacity:.24});
   this.resources.push(shellGeo,shellMat);this.shell=new THREE.Mesh(shellGeo,shellMat);scene.add(this.shell);
   const fragmentGeo=new THREE.OctahedronGeometry(.48,0);fragmentGeo.scale(.57,1.30,.68);this.resources.push(fragmentGeo);
   this.fragments=Array.from({length:7},()=>{const m=new THREE.MeshStandardMaterial({color:0xb9a9cd,metalness:.66,roughness:.24,flatShading:true,emissive:0x291c45,emissiveIntensity:.35});this.resources.push(m);const mesh=new THREE.Mesh(fragmentGeo,m);scene.add(mesh);return mesh;});
  }catch(error){this.dispose();throw error;}
 }
 get canvas(){return this.renderer.domElement;}
 render(phase,age,time,reduced,restoration=0){
  if(this.disposed||this.renderer.getContext().isContextLost())return false;
  const pose=nexusPose(phase,age,time,reduced,restoration);
  this.core.scale.setScalar(pose.coreScale);this.core.rotation.set(pose.coreRotation*.5,pose.coreRotation,pose.coreRotation*.2);
  this.core.material.color.setHex(restoration>=1?0xe6e3fa:0x53306d);
  this.core.material.emissive.setHex(restoration>=1?0x7f81a5:0x341151);
  this.shell.scale.setScalar(pose.coreScale);this.shell.rotation.set(0,-pose.coreRotation*.7,pose.coreRotation*.2);
  pose.fragments.forEach((p,i)=>{const m=this.fragments[i];m.position.set(p.x,p.y,p.z);m.rotation.set(p.rx,p.ry,p.rz);m.material.color.setHex(p.color);});
  this.renderer.render(this.scene,this.camera);return true;
 }
 dispose(){
  if(this.disposed)return;this.disposed=true;
  for(const x of this.resources)x.dispose();this.resources=[];
  if(this.renderer){this.renderer.dispose();this.renderer.forceContextLoss();}
 }
}
