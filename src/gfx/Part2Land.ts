import type Phaser from 'phaser';
let serial=0;
/** Baked mineral face from the approved texture, with organic lower silhouette.
 * The physical top and collision remain unchanged; no new collision geometry.
 */
export function paintPart2Land(scene:Phaser.Scene,key:string,x:number,y:number,w:number,h:number):boolean{
 if(!scene.textures.exists(key)||w<100||h<60||w>1600||h>320)return false;
 const pad=12,W=Math.ceil(w)+pad*2,H=Math.ceil(h)+pad*2;
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d');if(!ctx)return false;
 const src=scene.textures.get(key).getSourceImage() as HTMLImageElement|HTMLCanvasElement;
 if(!src.width||!src.height)return false;
 try{
  ctx.save();ctx.translate(pad,pad);
  ctx.beginPath();ctx.moveTo(0,24);ctx.lineTo(w,24);
  // Keep the collision face completely filled; protrusions are decorative and small.
  for(let yy=24;yy<h;yy+=16)ctx.lineTo(w+3+4*Math.sin((x+yy)*.045),yy);
  ctx.lineTo(w,h);
  for(let xx=w;xx>0;xx-=18)ctx.lineTo(xx,h+3+5*Math.sin((x+xx)*.037)*Math.sin((y+xx)*.019));
  ctx.lineTo(0,h);
  for(let yy=h;yy>24;yy-=16)ctx.lineTo(-3-4*Math.cos((x+yy)*.039),yy);
  ctx.closePath();ctx.clip();
  const size=256;
  for(let yy=0;yy<H;yy+=size)for(let xx=-((x%size+size)%size);xx<W;xx+=size)ctx.drawImage(src,xx,yy,size,size);
  const shade=ctx.createLinearGradient(0,24,0,h+8);
  shade.addColorStop(0,'rgba(202,224,255,0.03)');shade.addColorStop(.45,'rgba(42,62,107,0.08)');shade.addColorStop(1,'rgba(28,39,78,0.36)');
  ctx.fillStyle=shade;ctx.fillRect(-pad,0,W,H);
  ctx.restore();
  const name='part2_land_'+(++serial);
  if(!scene.textures.addCanvas(name,canvas))return false;
  scene.add.image(x-pad,y-pad,name).setOrigin(0).setDepth(1);
  scene.events.once('shutdown',()=>scene.textures.remove(name));
  return true;
 }catch{return false;}
}
