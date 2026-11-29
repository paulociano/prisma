// Shared Part II placement contract. All dimensions in gameplay pixels.
export type Rect={x:number;y:number;w:number;h:number};
export type Footing={x:number;y:number;halfWidth:number;height:number};
export function overlaps(a:Rect,b:Rect):boolean{return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
export function hasFooting(slabs:readonly Rect[],f:Footing):boolean{
 return slabs.some(s=>s.y===f.y&&f.x-f.halfWidth>=s.x&&f.x+f.halfWidth<=s.x+s.w)&&
 !slabs.some(s=>overlaps(s,{x:f.x-f.halfWidth,y:f.y-f.height,w:f.halfWidth*2,h:f.height}));
}
export function decorFits(slabs:readonly Rect[],f:Footing,reserved:readonly {x:number;y:number}[],gap=90):boolean{
 return hasFooting(slabs,f)&&!reserved.some(r=>Math.abs(r.y-f.y)<100&&Math.abs(r.x-f.x)<gap+f.halfWidth);
}
export function surfaceArtHeight(depth:number,pivot:number):number{
 return depth/(1-Math.max(0,Math.min(.55,Number.isFinite(pivot)?pivot:0)));
}
export function oneWayLanding(previousBottom:number,platformTop:number,velocityY:number,dropTime:number):boolean{
 return dropTime<=0&&velocityY>=-1&&previousBottom<=platformTop+12;
}
export function restorationQuota(total:number):number{return total<=0?0:Math.ceil(total*.6);}
export function safeAnchor(slabs:readonly Rect[],x:number,y:number,halfWidth=24,height=96):{x:number;y:number}|undefined{
 const candidates=[0,32,-32,64,-64,96,-96,128,-128,160,-160];
 for(const dx of candidates)if(hasFooting(slabs,{x:x+dx,y,halfWidth,height}))return {x:x+dx,y:y-46};
 return undefined;
}
