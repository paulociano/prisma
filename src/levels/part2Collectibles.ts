// Stable optional crystals for the original four Chapter II regions between Opala and Obsidiana.
const points:Record<number,readonly (readonly [number,number][])[]>={
 9:[[[640,432],[1280,417],[2530,427]],[[647,402],[1565,417],[2745,402]],[[732,382],[1520,382],[3440,382]]],
 10:[[[520,432],[1310,412],[2595,402]],[[610,422],[1515,412],[2720,392]],[[300,582],[2430,407],[3860,582]]],
 11:[[[617,412],[1532,392],[2550,422]],[[1260,292],[1990,407],[3385,397]],[[722,392],[1570,397],[3455,392]]],
 12:[[[610,412],[1365,402],[2570,417]],[[640,412],[1527,397],[2712,407]],[[610,402],[1460,412],[3340,402]]]
};
export function middleShardAnchors(world:number,stage:number){
 return (points[world]?.[stage-1]??[]).map(([x,y],i)=>({id:'w'+world+'-'+stage+'-shard-'+(i+1),x,y}));
}
export function stageShardCount(ids:readonly string[]|undefined,world:number,stage:number){
 if(stage===4)return 0;
 const prefix=(world===8?'opal':'w'+world)+'-'+stage+'-shard-';
 return [1,2,3].filter(i=>ids?.includes(prefix+i)).length;
}
