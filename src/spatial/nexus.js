// Final world: two synthesis routes and seven distinct restoration windows.
export const SPECTRUM=[
 {name:'Opala',color:0xa2dff3,pattern:'ring'},
 {name:'Âmbar',color:0xe5ac66,pattern:'lane'},
 {name:'Ametista',color:0xbb92e4,pattern:'shadow'},
 {name:'Jade',color:0x83d6bb,pattern:'tide'},
 {name:'Mercúrio',color:0xd4d9ed,pattern:'sweep'},
 {name:'Obsidiana',color:0xc58cbe,pattern:'annulus'},
 {name:'Harmonia',color:0xf0e5c1,pattern:'fan'}
];
export const NEXUS_STAGES=[
 {world:14,name:'14-S1 · Átrio do Espectro',spawn:[0,0,6],platforms:[[0,4,12,12,0],[0,-7,10,8,4],[9,-9,8,8,4.8],[9,-18,10,10,5.6]],bridges:[],crystals:[[0,0,2],[0,4,-7],[9,5.6,-18]],shards:[[-4,0,5],[3,4,-7],[11,5.6,-17]],foes:[[3,0,1],[10,4.8,-10]],exit:[9,5.6,-20],lifts:[{x:0,z:-.5,y:0,r:2.1,ceiling:5.6}],lightBridges:[{surface:[9,-13.5,5,1,4.8],beacon:[0,4,-7],need:2}],shadows:[{x:9,y:4.8,z:-9,r:2}]},
 {world:14,name:'14-S2 · Convergência das Memórias',spawn:[0,0,9],platforms:[[0,6,16,12,0],[-7,-9,14,10,0],[6,-22,16,12,0],[-17,-9,6,6,0]],bridges:[],crystals:[[0,0,7],[-7,0,-7],[6,0,-23]],shards:[[5,0,7],[-17,0,-9],[10,0,-22]],foes:[[4,0,8],[-11,0,-8]],exit:[6,0,-26],optional:{platforms:[3],shard:1,name:'Arquivo das Memórias'},puzzles:[{need:1,source:[-5,0,5],mirrors:[[0,0,5],[0,0,1]],receiver:[5,0,1],bridge:[-4,-2,5,4,0]}],eclipseGates:[{need:2,beacon:[-2,0,-13],bridge:[-1,-15,4,2,0]}],sunFields:[{x:6,z:-20,y:0,w:10,d:5}],shelters:[{x:6,z:-23,y:0,r:1.6}]},
 {world:14,boss:true,bossKind:'nexus',name:'14-S3 · A Dissonância',spawn:[0,0,8],platforms:[[0,-2,22,24,0]],bridges:[],crystals:[[-7,0,3],[7,0,3],[0,0,-10]],shards:[],foes:[],exit:[0,0,-12]}
];
export const bossMax=b=>b?.kind==='nexus'?7:6;
export const nexusPattern=b=>SPECTRUM[Math.max(0,Math.min(6,7-b.hp))].pattern;
export const restoredChannels=b=>b?.kind==='nexus'?SPECTRUM.slice(0,7-b.hp):[];
export const lightAllowed=l=>l.world===10||l.world===14;
export const nexusLightUnlocked=(s,l,index)=>l.world!==14||!(l.lightBridges||[]).some((b,i)=>b.need<=index&&!s.revealed.includes(i));
