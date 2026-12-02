import Phaser from 'phaser';
import {GAME_W,GAME_H,PHYS} from '../config';
import {Player} from '../objects/Player';
import {Controls} from '../systems/Controls';
import {has,F} from '../gfx/art';
import {ensureBlockTextures,PORTAL_FRAMES} from '../gfx/blocks';
import {textStyle} from '../gfx/ui';
import {playMusic,playSfx,isMuted,toggleMute} from '../systems/Audio';
import {applyColorblind,getSettings} from '../systems/Settings';
import {closeCameraZoom} from '../world/CloseCamera';
import {CameraDirector} from '../world/CameraDirector';
import {loadSave} from '../systems/Save';
import {loadPart2,writePart2,completePart2Stage,part2CompletionRecorded,grovePreviewUnlocked,jadePreviewUnlocked,mercuryPreviewUnlocked,recordExplorationFragment,recordOpalShard,obsidianUnlocked,nexusUnlocked,hasInsignia,opalPreviewUnlocked,amberPreviewUnlocked,part2Unlocked} from '../world/Part2';
import {OPAL_BEFORE,OPAL_AFTER,OPAL_FINALE} from '../story/opalStory';
import {AMBER_BEFORE,AMBER_AFTER,AMBER_FINALE} from '../story/amberStory';
import {amberStage,newFurnace,advanceFurnace,hitFurnace,ventPhase,shuttleX,type FurnaceState,type ThermalVent,type Shuttle} from '../levels/amber';
import {GROVE_BEFORE,GROVE_AFTER,GROVE_FINALE} from '../story/groveStory';
import {groveStage,newBloom,advanceBloom,hitBloom,lightBloom,activateRelay,relaysReady,lightPhase,type BloomState,type LightRelay,type LightPlatform} from '../levels/grove';
import {JADE_BEFORE,JADE_AFTER,JADE_FINALE} from '../story/jadeStory';
import {jadeStage,tideY,currentAt,newLeviathan,advanceLeviathan,hitLeviathan,type LeviathanState,type WaterZone} from '../levels/jade';
import {OBSIDIAN_BEFORE,OBSIDIAN_AFTER,OBSIDIAN_FINALE,NEXUS_BEFORE,NEXUS_AFTER,NEXUS_FINALE} from '../story/finalWorldStory';
import {finalStage,finalShardAnchors,finalRestoredBridges,newFinalBoss,advanceFinalBoss,hitFinalBoss,finalDanger,type FinalBoss} from '../levels/finalWorlds';
import {MERCURY_BEFORE,MERCURY_AFTER,MERCURY_FINALE} from '../story/mercuryStory';
import {mercuryStage,mirrorPhase,newSovereign,advanceSovereign,sovereignStrike,hitSovereign,type SovereignState,type MirrorPlatform} from '../levels/mercury';
import {enemyProfile,enemyCycle,canRestoreEnemy,inRange,type EnemyPhase,type AttackKind} from '../levels/part2Enemies';
import {explorationBranch,type ExplorationBranch} from '../levels/part2Exploration';
import {routeBalance,canWarn,RECOVERY_GRACE,checkpointHealth,nearestObjective,objectiveDirection,exposedCore,type Objective} from '../levels/part2Balance';
import type {Line} from './DialogueScene';
import {decorFits,surfaceArtHeight,oneWayLanding,restorationQuota,safeAnchor} from '../levels/part2Geometry';
import {paintPart2Land} from '../gfx/Part2Land';
import {withMiddleJourney} from '../levels/middleJourney';
import {middleShardAnchors} from '../levels/part2Collectibles';
import {nextAct,activateJourney,journeyComplete,opalRestoredBridges,opalShardAnchors,restoredSector,opalRouteLook,routePlan,routeReady,advanceRoutePractice,routePracticeTime,routePracticePercent,relayActionLabel,relayWindFactor,type RelayAction,type RestoredBridge,type OpalAct} from '../levels/opalJourney';
import {galleryAt,galleryGateOpen,galleryLinks,galleryLinkDestination,type GalleryLink,type GalleryRow,type GalleryCheckpoint} from '../levels/opalSwitchback';
import {opalStage,newCrown,advanceCrown,hitCrown,opalHazardPhase,opalPortalDestination,surfaceCheckpointAt,opalSegmentBlocked,crownPattern,crownTargets,crownDangerAt,caveAt,caveHatch,cavePortalDestination,relayAvailable,type OpalCave,type OpalStage,type CrownState,type OpalHazard,type OpalPortal} from '../levels/opal';

import {bossFrame,bossPose,easeBossPose,neutralBossPose,bossOrbit,type BossPose} from '../world/BossMotion';

import {dangerStrands,effectBudget,nexusRenderInterval} from '../world/BossEffects';

import type {Nexus3D} from '../world/Nexus3D.js';

const REQUIRED:Record<string,number>={idle:4,run:6,jump:6,attack:6,hurt_win:6,doublejump:6,dash:6,glide:6,wall:6,swim:6,shoot:6,pound_air:4,pound_land:2};
const validFrames=(scene:Phaser.Scene,key:string,count:number)=>has(scene,key)&&Array.from({length:count},(_,i)=>String(i)).every(f=>scene.textures.get(key).has(f));
export function opalBossArtReady(scene:Phaser.Scene){return validFrames(scene,'w8_boss_idle',4)&&validFrames(scene,'w8_boss_attack',6)&&validFrames(scene,'w8_boss_end',4);}
export function opalFinaleReady(scene:Phaser.Scene){return opalBossArtReady(scene)&&validFrames(scene,'w8_guardian',8)&&validFrames(scene,'w8_boss_projectiles',6)&&validFrames(scene,'w8_tiles',12)&&has(scene,'w8_boss_arena')&&has(scene,'part2_insignia_8')&&OPAL_FINALE.every(s=>has(scene,s.tex));}
export function amberBossArtReady(scene:Phaser.Scene){return validFrames(scene,'w9_boss_idle',4)&&validFrames(scene,'w9_boss_attack',6)&&validFrames(scene,'w9_boss_end',4);}
export function amberFinaleReady(scene:Phaser.Scene){return amberBossArtReady(scene)&&validFrames(scene,'w9_guardian',8)&&validFrames(scene,'w9_boss_projectiles',6)&&validFrames(scene,'w9_tiles',12)&&has(scene,'w9_boss_arena')&&has(scene,'part2_insignia_9')&&AMBER_FINALE.every(s=>has(scene,s.tex));}
export function groveBossArtReady(scene:Phaser.Scene){return validFrames(scene,'w10_boss_idle',4)&&validFrames(scene,'w10_boss_attack',6)&&validFrames(scene,'w10_boss_end',4);}
export function groveFinaleReady(scene:Phaser.Scene){return groveBossArtReady(scene)&&validFrames(scene,'w10_guardian',8)&&validFrames(scene,'w10_boss_projectiles',6)&&validFrames(scene,'w10_tiles',12)&&has(scene,'w10_boss_arena')&&has(scene,'part2_insignia_10')&&GROVE_FINALE.every(s=>has(scene,s.tex));}
export function jadeBossArtReady(scene:Phaser.Scene){return validFrames(scene,'w11_boss_idle',4)&&validFrames(scene,'w11_boss_attack',6)&&validFrames(scene,'w11_boss_end',4);}
export function jadeFinaleReady(scene:Phaser.Scene){return jadeBossArtReady(scene)&&validFrames(scene,'w11_guardian',8)&&validFrames(scene,'w11_boss_projectiles',6)&&validFrames(scene,'w11_tiles',12)&&has(scene,'w11_boss_arena')&&has(scene,'part2_insignia_11')&&JADE_FINALE.every(s=>has(scene,s.tex));}
export function mercuryBossArtReady(scene:Phaser.Scene){return validFrames(scene,'w12_boss_idle',4)&&validFrames(scene,'w12_boss_attack',6)&&validFrames(scene,'w12_boss_end',4);}
export function mercuryFinaleReady(scene:Phaser.Scene){return mercuryBossArtReady(scene)&&validFrames(scene,'w12_guardian',8)&&validFrames(scene,'w12_boss_projectiles',6)&&validFrames(scene,'w12_tiles',12)&&has(scene,'w12_boss_arena')&&has(scene,'part2_insignia_12')&&MERCURY_FINALE.every(s=>has(scene,s.tex));}
function finalBossArtReady(scene:Phaser.Scene,w:number){return validFrames(scene,'w'+w+'_boss_idle',4)&&validFrames(scene,'w'+w+'_boss_attack',6)&&validFrames(scene,'w'+w+'_boss_end',4);}
function finalWorldArtReady(scene:Phaser.Scene,w:13|14){return finalBossArtReady(scene,w)&&validFrames(scene,'w'+w+'_guardian',8)&&validFrames(scene,'w'+w+'_boss_projectiles',6)&&validFrames(scene,'w'+w+'_tiles',12)&&has(scene,'w'+w+'_boss_arena')&&has(scene,'part2_insignia_'+w)&&(w===13?OBSIDIAN_FINALE:NEXUS_FINALE).every(s=>has(scene,s.tex));}
export function pilotArtReady(scene:Phaser.Scene,world=8){
 const valid=(key:string,count:number)=>validFrames(scene,key,count);
 return Object.entries(REQUIRED).every(([n,count])=>valid('part2_iris_'+n,count))&&has(scene,'w'+world+'_bg_far')&&valid('w'+world+'_enemy',6)&&valid('w'+world+'_enemy_alt',6);
}
type Foe={view:Phaser.GameObjects.Sprite;x:number;y:number;air:boolean;range:number;restored:boolean;restoring:boolean;phase:EnemyPhase;cycle:number;aim?:{x:number;y:number};warning?:Phaser.GameObjects.Arc};
type Shot={view:Phaser.GameObjects.Arc;dir:number;life:number;reflected?:boolean};
type EnemyShot={view:Phaser.GameObjects.Arc;owner:Foe;kind:AttackKind;vx:number;vy:number;life:number;originY:number;age:number};
export class Part2PilotScene extends Phaser.Scene{
 player!:Player;
 private controls!:Controls;
 private foes:Foe[]=[];
 private shots:Shot[]=[];
 private enemyShots:EnemyShot[]=[];
 private recoveryGrace=0;
 private terrain!:Phaser.Physics.Arcade.StaticGroup;
 private oneWays=new Set<Phaser.Physics.Arcade.Sprite>();
 private bg?:Phaser.GameObjects.TileSprite;
 private arenaBackground?:Phaser.GameObjects.Image;
 private effectFrameSafe=new Map<string,boolean>();
 private checkpoint=false;
 private respawnX=150;
 private respawnY=594;
 private galleryGates:{row:GalleryRow;body:Phaser.Physics.Arcade.Sprite;art:Phaser.GameObjects.Container;label:Phaser.GameObjects.Text;open:boolean}[]=[];
 private galleryCheckpoints:{spec:GalleryCheckpoint;view:Phaser.GameObjects.Image;active:boolean}[]=[];
 private gallerySeen=new Set<number>();
 private journeyGates:{act:OpalAct;body:Phaser.Physics.Arcade.Sprite;art:Phaser.GameObjects.Container;open:boolean}[]=[];
 private journeyBeacon?:Phaser.GameObjects.Container;
 private journeyReached=new Set<string>();
 private restoredBridges:{spec:RestoredBridge;body:Phaser.Physics.Arcade.Sprite;art:Phaser.GameObjects.Image;open:boolean}[]=[];
 private galleryShortcuts:{spec:GalleryLink;a:Phaser.GameObjects.Image;b:Phaser.GameObjects.Image;labels:Phaser.GameObjects.Text[]}[]=[];
 private caveVisited=new Set<string>();
 private caveCheckpoints=new Set<string>();
 private caveReturns:{spec:OpalCave;lower:Phaser.GameObjects.Image;upper:Phaser.GameObjects.Image;mark:Phaser.GameObjects.Text}[]=[];
 private caveHatches:{spec:OpalCave;body:Phaser.Physics.Arcade.Sprite;art:Phaser.GameObjects.Image;label:Phaser.GameObjects.Text;opened:boolean}[]=[];
 private checkpointArts:{x:number;view:Phaser.GameObjects.Image;mark:Phaser.GameObjects.Text;active:boolean}[]=[];
 private routePortals:{spec:OpalPortal;a:Phaser.GameObjects.Image;b:Phaser.GameObjects.Image}[]=[];
 private exitPortal?:Phaser.GameObjects.Image;
 private iceHazards:{spec:OpalHazard;view:Phaser.GameObjects.Image;warning:Phaser.GameObjects.Rectangle}[]=[];
 private portalCooldown=0;
 private sectorsSeen=new Set<number>();
 private complete=false;
 private saved=true;
 private ambience?:Phaser.Sound.BaseSound;
 private glide?:Phaser.Sound.BaseSound;
 private wasGliding=false;
 private t=0;
 private stage!:OpalStage;
 private branch?:ExplorationBranch;
 private fragment?:Phaser.GameObjects.Star;
 private fragmentFound=false;
 private fragmentPreviouslyFound=false;
 private coreMarker?:Phaser.GameObjects.Arc;
 private trailClock=0;
 private routeCamera?:CameraDirector;
 private worldId:8|9|10|11|12|13|14=8;
 private finalBoss?:FinalBoss;
 private sovereign?:SovereignState;
 private mirrorPlatforms:{spec:MirrorPlatform;body:Phaser.Physics.Arcade.Sprite;art:Phaser.GameObjects.Image}[]=[];
 private motionHistory:{t:number;vx:number}[]=[];
 private leviathan?:LeviathanState;
 private waterZones:{spec:WaterZone;view:Phaser.GameObjects.Rectangle;surface:Phaser.GameObjects.Rectangle}[]=[];
 private exitLabel?:Phaser.GameObjects.Text;
 private exitGate?:Phaser.GameObjects.Rectangle;
 private checkpointMark?:Phaser.GameObjects.Text;
 private bloom?:BloomState;
 private lightPlatforms:{spec:LightPlatform;body:Phaser.Physics.Arcade.Sprite;art:Phaser.GameObjects.Image}[]=[];
 private relays:{spec:LightRelay & {requires?:string};view:Phaser.GameObjects.Rectangle;crystal?:Phaser.GameObjects.Image}[]=[];
 private lit:string[]=[];
 private opalPickups:{x:number;y:number;kind:'coin'|'shard';id?:string;view:Phaser.GameObjects.Sprite;collected:boolean}[]=[];
 private coins=0;
 private shards=0;
 private furnace?:FurnaceState;
 private vents:{spec:ThermalVent;view:Phaser.GameObjects.Rectangle}[]=[];
 private shuttles:{spec:Shuttle;body:Phaser.Physics.Arcade.Sprite;art:Phaser.GameObjects.Image}[]=[];
 private get bossState(){return this.finalBoss??this.sovereign??this.leviathan??this.bloom??this.furnace??this.crown;}
 private tex(s:string){return 'w'+this.worldId+'_'+s;}
 private get finaleReady(){return this.worldId===13||this.worldId===14?finalWorldArtReady(this,this.worldId):this.worldId===12?mercuryFinaleReady(this):this.worldId===11?jadeFinaleReady(this):this.worldId===10?groveFinaleReady(this):this.worldId===9?amberFinaleReady(this):opalFinaleReady(this);}
 private slabs:{body:Phaser.Physics.Arcade.Sprite;top:Phaser.GameObjects.GameObject;ice:boolean;breakable:boolean}[]=[];
 private crown?:CrownState;
 private crownView?:Phaser.GameObjects.Container;
 private crownDanger?:Phaser.GameObjects.Rectangle;
 private crownDanger2?:Phaser.GameObjects.Rectangle;
 private crownArt?:Phaser.GameObjects.Sprite;
 private finalBossScale=1;
 private nexus3D?:Nexus3D;
 private nexusTexture?:Phaser.Textures.CanvasTexture;
 private nexusImage?:Phaser.GameObjects.Image;
 private nexusSession?:object;
 private nexusLastRender=-Infinity;
 private nexusRenderCost=0;
 private nexusRenderedPhase='';
 private bossVisualPhase='';
 private bossVisualAge=0;
 private bossVisualPose:BossPose=neutralBossPose();
 private bossOrbitBack?:Phaser.GameObjects.Graphics;
 private bossOrbitFront?:Phaser.GameObjects.Graphics;
 private crownEffect?:Phaser.GameObjects.Image;
 private crownFx?:Phaser.GameObjects.Graphics;
 private routeTime=0;
 private routePractice:number[]=[];
 private get practiceCount(){return this.routeRule?.mode==='flight'?this.stage.winds.length:this.routeRule?.mode==='swim'?this.waterZones.length:0;}
 private holdTime=0;
 private rescueMarkers:Phaser.GameObjects.Text[]=[];
 private get routeRule(){return this.stage?.journey?routePlan(this.worldId,this.stage.id):undefined;}
 private get rescueTargets(){if(this.routeRule?.mode!=='rescue')return [];const ground=this.foes.filter(f=>!f.air);const candidates=ground.length>=3?ground:this.foes;return [candidates[0],candidates[Math.floor(candidates.length/2)],candidates[candidates.length-1]].filter((f,i,a)=>!!f&&a.indexOf(f)===i);}
 private get rescued(){return this.rescueTargets.filter(f=>f.restored).length;}
 private get routeFinished(){const rule=this.routeRule;return rule?routeReady(rule,this.lit.length,this.stage.journey?.length??0,this.rescued,this.routeTime):journeyComplete(this.stage.journey??[],this.lit);}
 private talking=false;
 private finishing=false;
 private earned=false;
 private crownTarget=0;
 private crownHit=false;
 private crownRitualRound=0;
 private mid?:Phaser.GameObjects.TileSprite;
 private near?:Phaser.GameObjects.TileSprite;
 constructor(){super('Part2Pilot');}
 create(data:{stage?:number;world?:number}={}){
  this.worldId=data.world===14?14:data.world===13?13:data.world===12?12:data.world===11?11:data.world===10?10:data.world===9?9:8;
  const mercury=this.worldId===12?mercuryStage(data.stage??1):undefined;
  const jade=this.worldId===11?jadeStage(data.stage??1):undefined;
  const grove=this.worldId===10?groveStage(data.stage??1):undefined;
  const amber=this.worldId===9?amberStage(data.stage??1):undefined;
  const rawStage:OpalStage|undefined=this.worldId===13||this.worldId===14?finalStage(this.worldId,data.stage??1):this.worldId===12?(mercury?{...mercury,winds:[]}:undefined):this.worldId===11?(jade?{...jade,winds:[]}:undefined):this.worldId===10?(grove?{...grove,winds:[]}:undefined):this.worldId===9?(amber?{...amber,winds:[]}:undefined):opalStage(data.stage??1);
  const unlocked=this.worldId===14?nexusUnlocked:this.worldId===13?obsidianUnlocked:this.worldId===12?mercuryPreviewUnlocked:this.worldId===11?jadePreviewUnlocked:this.worldId===10?grovePreviewUnlocked:this.worldId===9?amberPreviewUnlocked:opalPreviewUnlocked;
  if(!part2Unlocked(loadSave())||!pilotArtReady(this,this.worldId)||!rawStage||!unlocked(loadPart2(),rawStage.id)){this.scene.start('Map',{chapter:2});return;}
  const stage=this.worldId>=9&&this.worldId<=12?withMiddleJourney(this.worldId,rawStage):rawStage;
  this.branch=explorationBranch(this.worldId,stage.id);
  this.coreMarker=undefined;this.trailClock=0;this.routeCamera=undefined;this.fragment=undefined;this.fragmentFound=false;this.fragmentPreviouslyFound=!!this.branch&&loadPart2().explorationFragments.includes(this.branch.id);
  this.stage=stage;
  this.routeTime=0;this.routePractice=[];this.holdTime=0;this.rescueMarkers=[];this.bossVisualPhase='';this.bossVisualAge=0;this.bossVisualPose=neutralBossPose();this.bossOrbitBack=undefined;this.bossOrbitFront=undefined;this.nexusSession=undefined;this.nexus3D=undefined;this.nexusTexture=undefined;this.nexusImage=undefined;this.nexusLastRender=-Infinity;this.nexusRenderCost=0;this.nexusRenderedPhase='';
  ensureBlockTextures(this);
  this.respawnX=150;this.respawnY=594;this.journeyGates=[];this.restoredBridges=[];this.journeyBeacon=undefined;this.journeyReached.clear();this.galleryGates=[];this.galleryCheckpoints=[];this.galleryShortcuts=[];this.gallerySeen.clear();this.caveVisited.clear();this.caveCheckpoints.clear();this.caveReturns=[];this.caveHatches=[];this.checkpointArts=[];this.routePortals=[];this.exitPortal=undefined;this.iceHazards=[];this.portalCooldown=0;this.sectorsSeen.clear();
  applyColorblind(this);this.foes=[];this.shots=[];this.enemyShots=[];this.recoveryGrace=0;this.slabs=[];this.complete=false;this.checkpoint=false;this.saved=true;this.t=0;this.wasGliding=false;this.crown=undefined;this.crownView=undefined;this.crownDanger=undefined;this.crownDanger2=undefined;this.crownHit=false;this.crownRitualRound=0;this.mid=undefined;this.near=undefined;this.crownArt=undefined;this.crownEffect=undefined;this.crownFx=undefined;this.talking=false;this.finishing=false;this.earned=false;
  this.finalBoss=undefined;this.sovereign=undefined;this.mirrorPlatforms=[];this.motionHistory=[];this.furnace=undefined;this.vents=[];this.shuttles=[];this.bloom=undefined;this.leviathan=undefined;this.waterZones=[];this.exitLabel=undefined;this.exitGate=undefined;this.checkpointMark=undefined;this.lightPlatforms=[];this.relays=[];this.lit=[];this.opalPickups=[];this.coins=0;this.shards=0;
  this.physics.world.resume();
  const width=stage.width;
  this.physics.world.setBounds(0,0,width,stage.depth??1300);
  this.physics.world.setBoundsCollision(true,true,false,false);
  const zoom=stage.boss?1:closeCameraZoom(GAME_H),cam=this.cameras.main;
  cam.setZoom(zoom).setBounds(0,0,width,stage.depth??GAME_H);
  const look=this.worldId===8?opalRouteLook(stage.id):undefined;
  const bgKey=stage.boss&&has(this,this.tex('boss_arena'))?this.tex('boss_arena'):this.tex('bg_far');
  this.bg=undefined;this.arenaBackground=undefined;this.effectFrameSafe.clear();
  if(stage.boss){
   // Arena artwork is a single composition, not a repeating parallax texture.
   const art=this.add.image(GAME_W/2,GAME_H/2,bgKey).setOrigin(.5).setDepth(-5).setScrollFactor(0);
   const scale=Math.max(GAME_W/art.width,GAME_H/art.height);art.setScale(scale);
   // Keep the painted foreground edge below the fixed collision plane (640).
   // Opala's front edge is calibrated from the provided screenshot; other
   // arenas use a conservative common anchor until their art is reviewed.
   const floorRatio=this.worldId===8?.85:.83;
   art.y=Phaser.Math.Clamp(650+(.5-floorRatio)*art.displayHeight,GAME_H-art.displayHeight/2,art.displayHeight/2);
   this.arenaBackground=art;
  }else this.bg=this.add.tileSprite(GAME_W/2,GAME_H/2,GAME_W,GAME_H,bgKey).setDepth(-5).setScrollFactor(0);
  if(!stage.boss&&has(this,this.tex('bg_mid')))this.mid=this.add.tileSprite(GAME_W/2,GAME_H/2,GAME_W,GAME_H,this.tex('bg_mid')).setDepth(-4).setScrollFactor(0);
  if(!stage.boss&&has(this,this.tex('bg_near')))this.near=this.add.tileSprite(GAME_W/2,GAME_H/2+(look?.nearY??160),GAME_W,GAME_H,this.tex('bg_near')).setDepth(-3).setScrollFactor(0);
  if(look){this.bg?.setTint(Phaser.Display.Color.GetColor(look.far[0],look.far[1],look.far[2]));this.mid?.setTint(Phaser.Display.Color.GetColor(look.mid[0],look.mid[1],look.mid[2]));this.near?.setTint(look.near);}
  for(const c of stage.caves??[]){
   this.add.rectangle((c.left+c.right)/2,1030,c.right-c.left,620,0x202743,.88).setDepth(-2);
   if(has(this,this.tex('bg_mid')))this.add.tileSprite((c.left+c.right)/2,1030,c.right-c.left,610,this.tex('bg_mid')).setTint(0x7686ba).setAlpha(.65).setDepth(-1);

   this.add.text(c.left+140,1245,'Cristal profundo',textStyle(16,'#c4d4fa')).setOrigin(.5).setDepth(6);
   const lower=this.add.image(c.returnX,1320,'blk_portal').setOrigin(.5,1).setDisplaySize(80,128).setAlpha(.35).setDepth(3);
   const upper=this.add.image(c.surface,640,'blk_portal').setOrigin(.5,1).setDisplaySize(80,128).setAlpha(.35).setDepth(3);
   const mark=this.add.text(c.checkpointX,1205,'✦',textStyle(22,'#c6f4ff')).setOrigin(.5).setDepth(6);
   this.caveReturns.push({spec:c,lower,upper,mark});
  }
  this.terrain=this.physics.add.staticGroup();this.oneWays.clear();
  if(stage.journey){
   const tileKey=validFrames(this,this.tex('tiles'),12)?this.tex('tiles'):'pixel';
   for(const spec of (this.worldId===13||this.worldId===14?finalRestoredBridges(this.worldId,stage.id):this.worldId===8?opalRestoredBridges(stage.id):[])){
    const body=this.terrain.create(spec.x+spec.w/2,spec.y+12,'pixel') as Phaser.Physics.Arcade.Sprite;body.setDisplaySize(spec.w,24).setVisible(false).refreshBody();this.markOneWay(body);if(body.body)body.body.enable=false;
    const art=this.surfaceImage(spec.x+spec.w/2,spec.y,tileKey,tileKey==='pixel'?undefined:'5',spec.w,24).setDepth(2).setVisible(false);
    this.restoredBridges.push({spec,body,art,open:false});
   }
   for(const act of stage.journey){
    if(!act.gate||this.routeRule?.mode!=='mechanism')continue;
    const g=act.gate,body=this.terrain.create(g.x+g.w/2,g.h/2,'pixel') as Phaser.Physics.Arcade.Sprite;
    body.setDisplaySize(g.w,g.h).setVisible(false).refreshBody();
    const art=this.add.container(g.x+g.w/2,act.floor).setDepth(4);
    // Luminous curtain gives a visible boundary, rather than a giant stone rectangle.
    art.add(this.add.rectangle(0,-g.h/2+100,26,g.h+200,0x96c9f4,.13).setStrokeStyle(2,0xd0e6fa,.5));
    const portal=this.add.image(0,0,'blk_portal').setOrigin(.5,1).setDisplaySize(94,148).setTint(0xb0c9ed);
    art.add(portal);
    art.add(this.add.text(0,-170,'Passagem selada',textStyle(17,'#d3eaff')).setOrigin(.5));
    this.journeyGates.push({act,body,art,open:false});
   }
   const arrow=this.add.triangle(0,-70,0,0,18,0,9,14,0xffdf9e).setOrigin(.5);
   const halo=this.add.circle(0,0,35,0xc6ebff,.10).setStrokeStyle(2,0xffdf9e,.85);
   this.journeyBeacon=this.add.container(0,0,[halo,arrow]).setDepth(8);
   this.tweens.add({targets:arrow,y:-54,duration:650,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  }
  if(stage.switchback){
   const route=stage.switchback,key=validFrames(this,this.tex('tiles'),12)?this.tex('tiles'):'pixel';
   for(const row of route.rows){
    if(row.id>0)this.add.rectangle(route.right/2,row.floor-170,route.right,340,0x202b48,.88).setDepth(-2);
    if(row.id>0&&has(this,this.tex('bg_mid')))this.add.tileSprite(route.right/2,row.floor-170,route.right,340,this.tex('bg_mid')).setTint(0x6e86b6).setAlpha(.48).setDepth(-1);
    const g=row.gate,body=this.terrain.create(g.x+g.w/2,g.y+g.h/2,'pixel') as Phaser.Physics.Arcade.Sprite;
    body.setDisplaySize(g.w,g.h).setVisible(false).refreshBody();
    const art=this.add.container(g.x,g.y).setDepth(3),count=Math.max(1,Math.ceil(Math.max(g.w,g.h)/55));
    for(let i=0;i<count;i++){const w=g.w>g.h?g.w/count:g.w,h=g.h>g.w?g.h/count:g.h;art.add(this.add.image((g.w>g.h?i*w:0)+w/2,(g.h>g.w?i*h:0)+h/2,key,key==='pixel'?undefined:'10').setDisplaySize(w,h).setTint(0xc0e2ff));}
    const label=this.add.text(g.x+g.w/2,g.y-45,'Passagem selada',textStyle(16,'#e0f1ff')).setOrigin(.5).setDepth(6);
    this.galleryGates.push({row,body,art,label,open:false});
    this.add.text(row.entryX,row.floor-155,row.name+' · '+(row.direction===1?'→':'←'),textStyle(19,'#d8e6ff')).setOrigin(.5).setDepth(6);
   }
   for(const spec of galleryLinks(route)){
    const a=this.add.image(spec.a.x,spec.a.y,'blk_portal').setOrigin(.5,1).setDisplaySize(64,104).setDepth(3).setVisible(false);
    const b=this.add.image(spec.b.x,spec.b.y,'blk_portal').setOrigin(.5,1).setDisplaySize(64,104).setDepth(3).setVisible(false);
    const labels=[this.add.text(spec.a.x,spec.a.y-117,'↓ Avançar',textStyle(15,'#d1edff')).setOrigin(.5).setDepth(6).setVisible(false),this.add.text(spec.b.x,spec.b.y-117,'↓ Retornar',textStyle(15,'#d1edff')).setOrigin(.5).setDepth(6).setVisible(false)];
    this.galleryShortcuts.push({spec,a,b,labels});
   }
   const shaftCenter=(route.right+64+route.offset-64)/2;
   this.add.text(shaftCenter,route.rows[route.rows.length-1].floor-125,'↑ Escadaria de retorno',textStyle(18,'#d8e6ff')).setOrigin(.5).setDepth(6);
   for(const spec of route.checkpoints){const key=validFrames(this,'level_objects',2)?'level_objects':'blk_portal';const view=this.add.image(spec.x,spec.y,key,key==='level_objects'?String(F.objects.checkpointOff):undefined).setOrigin(.5,1).setDisplaySize(65,112).setDepth(3);this.galleryCheckpoints.push({spec,view,active:false});}
  }
  for(const c of stage.caves??[]){
   const h=caveHatch(c,stage.slabs),x=h.x+h.w/2;
   const body=this.terrain.create(x,h.y+12,'pixel') as Phaser.Physics.Arcade.Sprite;body.setDisplaySize(h.w,24).setVisible(false).refreshBody();
   const key=validFrames(this,this.tex('tiles'),12)?this.tex('tiles'):'pixel';
   const art=this.add.image(x,h.y,key,key==='pixel'?undefined:'10').setOrigin(.5,0).setDisplaySize(h.w,24).setDepth(3);
   const label=this.add.text(x,595,'Gruta selada',textStyle(16,'#d1edff')).setOrigin(.5).setDepth(6);
   this.caveHatches.push({spec:c,body,art,label,opened:false});
  }
  for(const slab of [...stage.slabs,...(this.branch?.slabs??[])]){
   const {x,y,w,h}=slab;
   const painted=validFrames(this,this.tex('tiles'),12);
   const s=this.terrain.create(x+w/2,y+h/2,'pixel') as Phaser.Physics.Arcade.Sprite;
   s.setDisplaySize(w,h).setTint(slab.breakable?0x9fa7dc:slab.ice?0x7fb8cf:0x879cb5).setDepth(1).refreshBody();
   if(h===24)this.markOneWay(s);
   // Authored arena already contains its floor: preserve collision but never paint a duplicate floor.
   if(stage.boss&&bgKey===this.tex('boss_arena')&&h>36){s.setVisible(false);const top=this.add.container(x,y).setVisible(false);this.slabs.push({body:s,top,ice:!!slab.ice,breakable:false});continue;}
   if(painted)s.setVisible(false);
   if(painted&&h>36&&!(stage.journey&&paintPart2Land(this,this.tex('ground'),x,y,w,h))){const inset=w<=80&&h>=180?0:24,fillH=h-inset,key=this.tex('ground');if(has(this,key))this.add.tileSprite(x+w/2,y+inset+fillH/2,w,fillH,key).setDepth(1);else this.add.rectangle(x+w/2,y+inset+fillH/2,w,fillH,0x879cb5).setDepth(1);}
   let top:Phaser.GameObjects.GameObject;
   if(painted){
    const art=this.add.container(x,y).setDepth(2);
    const count=h===24?1:Math.max(1,Math.ceil(w/(stage.journey?128:64))),piece=w/count;
    for(let i=0;i<count;i++){
     const frame=slab.breakable?'10':h===24?(w<=100?'4':w>=160?'5':'6'):count===1?'1':i===0?'0':i===count-1?'2':'1';
     if(!(w<=80&&h>=180))art.add(this.surfaceImage(i*piece+piece/2,0,this.tex('tiles'),frame,piece+1,h===24?h:Math.min(36,h)).setTint(look?.ground??0xffffff));
    }
    top=art;
   }else top=this.add.rectangle(x+w/2,y+5,w,10,slab.breakable?0xc8a6ec:slab.ice?0xe5f7ff:0xd2dbea).setDepth(2);
   this.slabs.push({body:s,top,ice:!!slab.ice,breakable:!!slab.breakable});
   if(slab.breakable)s.setData('fragile',true);
  }
  if(!stage.boss&&has(this,this.tex('props'))){
   const frames=this.textures.get(this.tex('props')).getFrameNames().filter(f=>/^\d+$/.test(f));
   const reserved=[...(stage.checkpoints??[stage.checkpoint]).map(x=>({x,y:640})),{x:stage.exit,y:640},...(stage.portals??[]).flatMap(p=>[{x:p.a,y:640},{x:p.b,y:640}]),...(stage.caves??[]).flatMap(c=>[{x:c.surface,y:640},{x:c.returnX,y:1320},{x:c.checkpointX,y:1320}]),...(stage.switchback?.checkpoints??[]),...(stage.journey??[]).map(a=>a.checkpoint),...this.galleryShortcuts.flatMap(r=>[r.spec.a,r.spec.b]),...(stage.relays??[]).map(r=>({x:r.x,y:r.y+62})),...(stage.hazards??[]).map(h=>({x:h.x,y:h.y??640}))];
   if(frames.length)stage.slabs.filter(s=>s.h>=80&&s.w>=300&&s.w>s.h).forEach((floor,i)=>{
    const places=Math.max(1,Math.floor(floor.w/640));
    for(let k=0;k<places;k++){
     const x=floor.x+(k+.5)*floor.w/places,frame=frames[(i*3+k+(look?.propOffset??0))%frames.length];
     const prop=this.add.image(x,floor.y,this.tex('props'),frame).setOrigin(.5,1).setDepth(0);
     prop.setScale(Math.min(105/prop.height,110/prop.width));
     if(!decorFits(stage.slabs,{x,y:floor.y,halfWidth:prop.displayWidth/2+12,height:prop.displayHeight+12},reserved,75)){prop.destroy();continue;}
     reserved.push({x,y:floor.y});prop.setData('part2Grounded',true);
    }
   });
  }
  if(!stage.boss){
   if(this.worldId===8||stage.journey){
    for(const {x,y} of (stage.journey?stage.journey.map(a=>a.checkpoint):(stage.checkpoints??[stage.checkpoint]).map(x=>({x,y:640})))){
     const key=validFrames(this,'level_objects',2)?'level_objects':'blk_portal';
     const view=this.add.image(x,y,key,key==='level_objects'?String(F.objects.checkpointOff):undefined).setOrigin(.5,1).setDisplaySize(68,118).setDepth(3);
     const mark=this.add.text(x,y-140,'✦',textStyle(22,'#c6f4ff')).setOrigin(.5).setDepth(6);
     this.checkpointArts.push({x,view,mark,active:false});
    }
    this.exitPortal=this.add.image(stage.exit,640,'blk_portal').setOrigin(.5,1).setDisplaySize(96,145).setDepth(3).setTint(0x8591ae).setAlpha(.55);
    for(const spec of stage.portals??[]){
     const a=this.add.image(spec.a,640,'blk_portal').setOrigin(.5,1).setDisplaySize(80,128).setDepth(3).setAlpha(.35);
     const b=this.add.image(spec.b,640,'blk_portal').setOrigin(.5,1).setDisplaySize(80,128).setDepth(3).setAlpha(.35);
     this.routePortals.push({spec,a,b});
    }
    for(const spec of stage.hazards??[]){
     const key=validFrames(this,this.tex('tiles'),12)?this.tex('tiles'):'pixel';
     const view=this.add.image(spec.x,spec.y??640,key,key==='pixel'?undefined:'8').setOrigin(.5,1).setDisplaySize(spec.width,76).setDepth(3).setVisible(false);
     const warning=this.add.rectangle(spec.x,(spec.y??640)-5,spec.width,10,0xb6eaff,.0).setDepth(4);
     this.iceHazards.push({spec,view,warning});
    }
   }else{
    this.add.rectangle(stage.checkpoint,565,16,150,0xebe8ff).setDepth(3);
    this.checkpointMark=this.add.text(stage.checkpoint,485,'✦',textStyle(30,'#c6f4ff')).setOrigin(.5);
    this.exitPortal=this.add.image(stage.exit,640,'blk_portal').setOrigin(.5,1).setDisplaySize(96,145).setDepth(3).setTint(0x8591ae).setAlpha(.55);
   }
   this.exitLabel=this.add.text(stage.exit,420,'PORTAL FECHADO',textStyle(16)).setOrigin(.5).setDepth(6);
   for(const wind of stage.winds){
    const bottom=wind.maxY??640,top=wind.minY??50;
    if(!stage.journey)this.add.rectangle((wind.from+wind.to)/2,(top+bottom)/2,wind.to-wind.from,bottom-top,0xb5dffa,.075);
    this.add.text((wind.from+wind.to)/2,top+80,wind.force<0?'← ← ←':'→ → →',textStyle(23,'#c8f0ff')).setOrigin(.5);
   }
  }else this.createCrown();
  if((amber||grove||jade||mercury||stage.shuttles)&&!stage.boss){
   for(const spec of amber?.vents??[])this.vents.push({spec,view:this.add.rectangle(spec.x,550,spec.width,180,0xf2ad54,0).setDepth(4)});
   for(const spec of amber?.shuttles??grove?.roots??jade?.rafts??mercury?.shuttles??stage.shuttles??[]){
    const body=this.terrain.create(spec.fromX,spec.y+12,'pixel') as Phaser.Physics.Arcade.Sprite;
    body.setDisplaySize(spec.width,24).setVisible(false).refreshBody();
    const key=validFrames(this,this.tex('tiles'),12)?this.tex('tiles'):'pixel';
    this.markOneWay(body);
    const art=this.surfaceImage(spec.fromX,spec.y,key,key==='pixel'?undefined:'9',spec.width,24).setDepth(2);
    this.shuttles.push({spec,body,art});
   }
  }
  if(mercury&&!stage.boss){
   const key=validFrames(this,this.tex('tiles'),12)?this.tex('tiles'):'pixel';
   for(const spec of mercury.mirrors){
    const x=spec.x+spec.width/2,body=this.terrain.create(x,spec.y+12,'pixel') as Phaser.Physics.Arcade.Sprite;
    body.setDisplaySize(spec.width,24).setVisible(false).refreshBody();
    this.markOneWay(body);
    const art=this.surfaceImage(x,spec.y,key,key==='pixel'?undefined:'6',spec.width,24).setDepth(2);
    this.mirrorPlatforms.push({spec,body,art});
   }
  }
  if(jade&&!stage.boss){
   for(const spec of jade.waters){
    const y=tideY(spec.tide,0),w=spec.to-spec.from,cx=(spec.from+spec.to)/2;
    const view=this.add.rectangle(cx,y,w,850-y,0x269eae,.28).setOrigin(.5,0).setDepth(3);
    const surface=this.add.rectangle(cx,y,w,5,0x9cece0,.85).setDepth(4);
    this.waterZones.push({spec,view,surface});
    // A submerged floor catches swimmers in the gaps; it never blocks the normal dry ground.
    const bed=this.terrain.create(cx,850+20,'pixel') as Phaser.Physics.Arcade.Sprite;
    bed.setDisplaySize(w,40).setTint(0x3c7779).setDepth(1).refreshBody();
    if(spec.current)this.add.text(cx,y+45,spec.current>0?'→ → →':'← ← ←',textStyle(19,'#d0fff2')).setOrigin(.5).setDepth(4);
   }
  }
  if(grove){
   const key=validFrames(this,this.tex('tiles'),12)?this.tex('tiles'):'pixel';
   for(const spec of grove.lights){
    const body=this.terrain.create(spec.x+spec.width/2,spec.y+12,'pixel') as Phaser.Physics.Arcade.Sprite;
    body.setDisplaySize(spec.width,24).setVisible(false).refreshBody();
    this.markOneWay(body);
    const art=this.surfaceImage(spec.x+spec.width/2,spec.y,key,key==='pixel'?undefined:'6',spec.width,24).setDepth(2);
    this.lightPlatforms.push({spec,body,art});
   }
   for(const spec of stage.journey?[]:grove.relays){
    const view=this.add.rectangle(spec.x,spec.y,26,40,0x514072).setAngle(45).setStrokeStyle(3,0xd5c4ff).setDepth(6);
    this.relays.push({spec,view});
   }
  }
  for(const spec of (this.worldId===8||stage.journey)?(stage.relays??[]):[]){const view=this.add.rectangle(spec.x,spec.y,26,40,0x514072).setAngle(45).setStrokeStyle(3,0xd5c4ff).setDepth(6);this.relays.push({spec,view});}
  for(const r of this.relays){
   if(validFrames(this,'collectibles',4)){r.crystal=this.add.image(r.spec.x,r.spec.y,'collectibles',String(F.collectibles.shard)).setDisplaySize(46,60).setDepth(7);r.view.setVisible(false);}
  }
  if(!stage.boss){
   const previousShards=new Set(loadPart2().opalShards??[]);
   const anchors=this.worldId===13||this.worldId===14?finalShardAnchors(this.worldId,stage.id):this.worldId===8?opalShardAnchors(stage.id):middleShardAnchors(this.worldId,stage.id);
   const addPickup=(x:number,y:number,kind:'coin'|'shard',id?:string)=>{
    const frame=kind==='coin'?F.collectibles.coin[0]:F.collectibles.shard;
    const art=has(this,'collectibles')&&this.textures.get('collectibles').has(String(frame));
    const view=this.add.sprite(x,y,art?'collectibles':kind,art?String(frame):undefined).setDepth(7);
    view.setDisplaySize(kind==='coin'?28:38,kind==='coin'?28:48);
    if(kind==='coin'&&art&&this.anims.exists('coin-spin'))view.play('coin-spin');
    const collected=!!id&&previousShards.has(id);
    if(collected){view.setVisible(false);this.shards++;}
    this.opalPickups.push({x,y,kind,id,view,collected});
   };
   const blocked=(x:number,y:number)=>[...stage.slabs,...(this.branch?.slabs??[])].some(s=>x>s.x-18&&x<s.x+s.w+18&&y>s.y-18&&y<s.y+s.h+18);
   for(const slab of stage.slabs){
    if(slab.breakable)continue;
    const count=Math.min(48,Math.max(1,Math.floor(slab.w/90)));
    for(let i=0;i<count;i++){
     const x=slab.x+slab.w*(i+1)/(count+1),y=slab.y-48;
     if(x<250||anchors.some(a=>Math.hypot(x-a.x,y-a.y)<42)||Math.abs(x-stage.exit)<110||blocked(x,y)||stage.journey?.some(a=>Math.abs(x-a.end)<85)||this.relays.some(r=>Math.hypot(x-r.spec.x,y-r.spec.y)<90)||amber?.vents.some(v=>Math.abs(x-v.x)<v.width/2+25&&y>500)||stage.hazards?.some(h=>Math.abs(x-h.x)<h.width/2+35&&Math.abs(y-(h.y??640))<100))continue;
     addPickup(x,y,'coin');
    }
   }
   for(const a of anchors)addPickup(a.x,a.y,'shard',a.id);
  }
  if(this.branch){
   const b=this.branch;
   const color=[0x9ed9ed,0xe5a454,0xb68ce0,0x71cba5][this.worldId-8];
   const marker=this.add.star(b.x,b.y,4,9,21,color,this.fragmentPreviouslyFound?.22:1).setStrokeStyle(2,0xffffff).setDepth(7);
   this.fragment=marker;
   this.tweens.add({targets:marker,angle:90,duration:1500,repeat:-1});
   this.add.text(b.slabs[0].x+60,b.slabs[0].y-30,'✦',textStyle(20,'#e9d6ff')).setOrigin(.5).setDepth(6);
  }
  this.player=new Player(this,150,594,'part2_',stage.boss?1.24:1);
  const p=this.player;p.canDoubleJump=p.canDash=p.canWallJump=p.canGlide=p.canShoot=p.canPound=true;p.hp=p.maxHp=4;
  this.physics.add.collider(p.hit,this.terrain,(_player,platform)=>{
   if(this.oneWays.has(platform as Phaser.Physics.Arcade.Sprite))p.onOneWayAt=this.time.now;
  },(_player,platform)=>{
   const q=platform as Phaser.Physics.Arcade.Sprite;
   if(!this.oneWays.has(q))return true;
   const body=q.body;if(!body)return false;
   return oneWayLanding(p.body.prev.y+p.body.height,body.y,p.body.velocity.y,p.dropTime);
  });
  if(!stage.boss){this.routeCamera=new CameraDirector([],zoom);const pose=this.routeCamera.reset(p.hit.x,getSettings().reduceMotion);cam.startFollow(p.hit,true,.10,.10,pose.x,pose.y);}
  else cam.centerOn(GAME_W/2,GAME_H/2);
  this.controls=new Controls(this);
  const spawn=(x:number,y:number,air:boolean,range:number)=>{
   const key=(this.worldId===10?!air:air)?this.tex('enemy_alt'):this.tex('enemy');
   const view=this.add.sprite(x,y,key,'0').setDepth(5);
   view.setScale((air?62:66)/view.height).setOrigin(.5,air?.5:1);
   const anim=key+'-move';if(this.anims.exists(anim))view.play(anim);
   this.foes.push({x,y,air,range,view,restored:false,restoring:false,phase:'patrol',cycle:-1});
  };
  stage.foes.forEach(f=>spawn(f.x,f.y,f.air,f.range));
  this.rescueMarkers=this.rescueTargets.map(f=>this.add.text(f.view.x,this.foeY(f)-65,'✦ RESGATE',textStyle(15,'#ffdf9e')).setOrigin(.5).setDepth(8));
  const on=(event:string,fn:()=>void)=>{this.events.on(event,fn);this.events.once('shutdown',()=>this.events.off(event,fn));};
  on('player-jump',()=>playSfx(this,'jump'));on('player-doublejump',()=>{playSfx(this,'double_jump');this.prismPulse(p.hit.x,p.body.bottom,12,52,true);});
  on('player-walljump',()=>this.prismPulse(p.hit.x,p.hit.y,10,42));
  on('player-land',()=>{playSfx(this,'land');if(!p.inWater)this.prismPulse(p.hit.x,p.body.bottom,10,46,true);});
  on('player-swim',()=>{if(this.worldId===11)this.waterRipple(p.hit.x,p.hit.y);});on('player-dash',()=>{playSfx(this,'staff_dash');this.prismPulse(p.hit.x,p.hit.y,23,95);});
  on('player-hurt',()=>playSfx(this,'hurt',0));
  on('player-attack',()=>{this.staffSweep(p.hit.x,p.hit.y,p.facing);this.activateNearby(this.worldId===8?p.hit.x:p.hit.x+50*p.facing,p.hit.y,this.worldId===8?145:100,'staff');playSfx(this,'staff_extend',0);playSfx(this,'staff_attack',0);for(const f of this.foes)if((f.view.x-p.hit.x)*p.facing>-25&&Math.abs(f.view.x-p.hit.x)<145&&Math.abs(this.foeY(f)-p.hit.y)<90&&!this.opalBlocked(p.hit.x,p.hit.y,f.view.x,this.foeY(f)))this.restore(f,'staff');if(this.bossState&&Math.abs(p.hit.x-925)<155&&Math.abs(p.hit.y-510)<125)this.hitBoss();this.time.delayedCall(260,()=>playSfx(this,'staff_retract',0));});
  on('player-shoot',()=>{playSfx(this,'staff_shoot',0);this.prismPulse(p.hit.x+45*p.facing,p.hit.y,12,50);this.shots.push({view:this.add.circle(p.hit.x+45*p.facing,p.hit.y,12,0xc7f4ff).setStrokeStyle(3,0xd0a4fc).setDepth(8),dir:p.facing,life:1.2});});
  on('player-pound',()=>{playSfx(this,'staff_pound',0);this.prismPulse(p.hit.x,p.body.bottom-4,25,155,true);for(const f of this.foes)if(Math.abs(f.view.x-p.hit.x)<125&&Math.abs(this.foeY(f)-p.hit.y)<120&&!this.opalBlocked(p.hit.x,p.hit.y,f.view.x,this.foeY(f)))this.restore(f,'pound');
   for(const s of this.slabs){if(!s.breakable||!s.body.active)continue;const b=s.body.getBounds();if(p.hit.x>=b.left-24&&p.hit.x<=b.right+24&&Math.abs(p.body.bottom-b.top)<22){s.body.destroy();s.top.destroy();playSfx(this,'break_block',0);}}
   if(this.bossState&&Math.abs(p.hit.x-925)<150&&Math.abs(p.hit.y-510)<165)this.hitBoss('pound');
  });
  // Route transitions explicitly stop the HUD before restarting or leaving.
  // Do not queue a second HUD stop during shutdown of a restarting scene.
  // Arcade Physics shuts down before this listener; the next create() resumes its new world.
  this.events.once('shutdown',()=>{this.disposeNexus3D();this.stopLoops();if(this.talking)this.scene.stop('Dialogue');});
  this.scene.launch('Hud',{part2:true});
  playMusic(this,stage.boss?'boss_w'+this.worldId:'w'+this.worldId);
  cam.fadeIn(400);
  if(stage.boss&&validFrames(this,this.tex('guardian'),8))this.talk(this.worldId===14?NEXUS_BEFORE:this.worldId===13?OBSIDIAN_BEFORE:this.worldId===12?MERCURY_BEFORE:this.worldId===11?JADE_BEFORE:this.worldId===10?GROVE_BEFORE:this.worldId===9?AMBER_BEFORE:OPAL_BEFORE,()=>{this.crownTarget=this.player.hit.x;});
 }
 private surfaceImage(x:number,y:number,key:string,frame:string|undefined,w:number,depth:number){
  const img=this.add.image(x,y,key,frame);
  const pivot=img.frame.customPivot?Math.max(0,Math.min(.55,img.frame.pivotY)):0;
  return img.setOrigin(.5,pivot).setDisplaySize(w,surfaceArtHeight(depth,pivot));
 }
 private markOneWay(sprite:Phaser.Physics.Arcade.Sprite){
  this.oneWays.add(sprite);
  const b=sprite.body as Phaser.Physics.Arcade.StaticBody;
  b.checkCollision.down=b.checkCollision.left=b.checkCollision.right=false;
 }
 private talk(lines:Line[],done:()=>void){
  this.talking=true;this.player.frozen=true;this.player.body.setVelocity(0,0);this.physics.world.pause();
  this.scene.launch('Dialogue',{lines,onDone:()=>{this.talking=false;this.player.frozen=this.complete||this.finishing;this.physics.world.resume();done();}});
 }
 private prismPulse(x:number,y:number,start=12,end=65,flat=false){
  const settings=getSettings(),reduced=settings.reduceMotion||settings.reduceFlashes;
  const colors=[0xf4a4bf,0xffd58b,0xa4eacb,0x9ed9f5,0xd4b8fa].slice(0,Math.max(1,effectBudget(settings.quality,reduced)));
  for(const [i,color] of colors.entries()){
   const ring=this.add.ellipse(x,y,start+i*3,flat?(start+i*3)*.36:start+i*3,color,0).setStrokeStyle(2,color,.72).setDepth(8);
   this.tweens.add({targets:ring,scaleX:reduced?1:end/start,scaleY:reduced?1:end/start,alpha:0,duration:250+i*25,onComplete:()=>ring.destroy()});
  }
 }
 private staffSweep(x:number,y:number,dir:number){
  const g=this.add.graphics().setPosition(x,y).setDepth(9);
  const settings=getSettings(),reduced=settings.reduceMotion||settings.reduceFlashes;
  for(const [i,color] of [0xd4b8fa,0xa9eff1,0xffe4a8].slice(0,Math.max(1,effectBudget(settings.quality,reduced))).entries()){
   g.lineStyle(3,color,.8-i*.12);g.beginPath();
   const center=dir===1?0:Math.PI;
   g.arc(0,0,62+i*9,center-1.1,center+1.1,false);g.strokePath();
  }
  this.tweens.add({targets:g,alpha:0,scaleX:reduced?1:1.2,scaleY:reduced?1:1.2,duration:190,onComplete:()=>g.destroy()});
 }
 private waterRipple(x:number,y:number){
  const ring=this.add.ellipse(x,y,22,12,0xbdf5f0,0).setStrokeStyle(2,0xc7fff4,.7).setDepth(9);
  this.tweens.add({targets:ring,scaleX:2.8,scaleY:2.8,alpha:0,duration:380,onComplete:()=>ring.destroy()});
 }
 private foeY(f:Foe){return f.view.y-(f.air?0:32);}
 private restore(f:Foe,kind:'staff'|'shot'|'pound'|'stomp'='staff',fromX=this.player.hit.x){
  if(f.restored||f.restoring)return;
  // The Frostshell's shell resists frontal strikes; stomping or pounding opens it.
  const heatPhase=((this.t+f.x*.001)%4)/4;
  if(!canRestoreEnemy(this.worldId,f.air,kind,f.phase,heatPhase,fromX,f.view.x,f.view.flipX?-1:1)){
   playSfx(this,'staff_shield',0);this.prismPulse(f.view.x,this.foeY(f),15,45);f.view.setTint(0xb6e6ff);this.time.delayedCall(140,()=>{if(f.view.active)f.view.clearTint();});return;
  }
  f.restoring=true;f.warning?.destroy();f.warning=undefined;f.aim=undefined;f.view.anims.stop();f.view.setFrame('4');playSfx(this,'staff_hit',0);
  this.time.delayedCall(180,()=>{if(!f.view.active)return;f.restoring=false;f.restored=true;this.prismPulse(f.view.x,this.foeY(f),12,65);f.view.clearTint().setAlpha(1);f.view.setFrame('5');playSfx(this,'dissonance_restored',0);});
 }
 private updateEnemy(f:Foe,dt:number){
  const p=this.player,profile=enemyProfile(this.worldId,f.air),balance=routeBalance(this.stage.id,this.routeRule?.mode);
  const prev=f.phase,step=enemyCycle(profile,this.t,(f.x%700)*.003);
  f.phase=step.phase;
  const near=inRange(f.view.x,this.foeY(f),p.hit.x,p.hit.y,profile.reach)&&!this.opalBlocked(f.view.x,this.foeY(f),p.hit.x,p.hit.y);
  const local=(this.t+(f.x%700)*.003)%profile.period;
  const remaining=profile.period-profile.active-profile.recovery-local;
  const threats=this.enemyShots.length+this.foes.filter(other=>other!==f&&!!other.warning).length;
  if(step.phase==='warning'&&near&&f.cycle!==step.cycle&&canWarn(remaining,threats,balance,this.recoveryGrace)){
   f.cycle=step.cycle;f.aim={x:p.hit.x,y:p.hit.y};
   const root=profile.attack==='root';
   f.warning?.destroy();
   f.warning=this.add.circle(root?f.aim.x:f.view.x,root?f.aim.y+35:this.foeY(f)-38,root?50:18,0xf4d48e,.22).setStrokeStyle(3,0xfff0b5).setDepth(7);
  }
  if(f.warning&&profile.attack!=='root')f.warning.setPosition(f.view.x,this.foeY(f)-38);
  if(step.phase==='active'&&prev==='warning'&&f.aim&&f.warning&&this.recoveryGrace<=0){
   const x=f.view.x,y=this.foeY(f),kind=profile.attack,root=kind==='root';
   const target=f.aim,dx=target.x-x,dy=target.y-y,len=Math.max(1,Math.hypot(dx,dy));
   const color=kind==='ember'?0xf5ae68:kind==='root'?0xba8be8:kind==='current'?0x73dec6:0xc2edff;
   const view=this.add.circle(root?target.x:x,root?target.y:y,root?48:14,color,root?.38:.92).setStrokeStyle(3,0xf2faff,.85).setDepth(7);
   this.enemyShots.push({view,owner:f,kind,vx:root?0:dx/len*profile.speed*balance.speedFactor,vy:root?0:dy/len*profile.speed*balance.speedFactor,life:root?.55:1.45,originY:y,age:0});
  }
  if(step.phase!=='warning'){f.warning?.destroy();f.warning=undefined;}
  if(step.phase==='patrol'||step.phase==='recovery')f.aim=undefined;
  if(this.worldId===9&&f.air)f.view.setTint(step.phase==='recovery'?0xffefd2:0xf4ae69);
  if(this.worldId===10&&!f.air)f.view.setTint(step.phase==='recovery'?0xd9f8ed:0xffffff);
 }
 private updateEnemyShots(dt:number){
  const p=this.player;
  this.enemyShots=this.enemyShots.filter(s=>{
   s.life-=dt;s.age+=dt;
   if(s.owner.restoring||s.owner.restored||s.life<=0){s.view.destroy();return false;}
   const oldX=s.view.x,oldY=s.view.y;
   s.view.x+=s.vx*dt;s.view.y+=s.vy*dt+(s.kind==='current'?Math.cos(s.age*5)*85*dt:0);
   if(this.opalBlocked(oldX,oldY,s.view.x,s.view.y)){s.view.destroy();return false;}
   const root=s.kind==='root',hit=Math.abs(p.hit.x-s.view.x)<(root?65:34)&&Math.abs(p.hit.y-s.view.y)<(root?65:50);
   if(hit){if(s.kind==='gust'){if(p.hurt(s.view.x,false))p.body.setVelocityX(Math.sign(s.vx||1)*400);}else p.hurt(s.view.x);s.view.destroy();return false;}
   return true;
  });
 }
 private createCrown(){
  if(this.worldId===13||this.worldId===14)this.finalBoss=newFinalBoss(this.worldId);else if(this.worldId===12)this.sovereign=newSovereign();else if(this.worldId===11)this.leviathan=newLeviathan();else if(this.worldId===10)this.bloom=newBloom();else if(this.worldId===9)this.furnace=newFurnace();else this.crown=newCrown();this.crownTarget=280;
  // Temporary readable collision proxy; never presented as approved boss art.
  const core=this.add.circle(0,0,51,0x8cddf5,.85).setStrokeStyle(5,0xe6fcff);
  const shield=this.add.circle(0,0,76,0xc8eaff,.15).setStrokeStyle(5,0xb5a0ed,.85);
  const crown=this.add.star(0,-83,5,20,46,0xc3ddf5).setStrokeStyle(3,0xeefbff);
  const label=this.add.text(0,95,this.worldId===14?'A DISSONÂNCIA':this.worldId===13?'DEVORADOR DO ECLIPSE':this.worldId===12?'SOBERANO DOS REFLEXOS':this.worldId===11?'LEVIATÃ DAS CORRENTES':this.worldId===10?'FLOR DO SILÊNCIO':this.worldId===9?'CORAÇÃO DA FORNALHA':'COROA DA GEADA',textStyle(20)).setOrigin(.5);
  this.crownView=this.add.container(925,510,[shield,core,crown,label]).setDepth(5);
  this.coreMarker=this.add.circle(925,510,36,0x9df0d9,.10).setStrokeStyle(3,0xd5fff0,.8).setDepth(7).setVisible(false);
  this.crownDanger=this.add.rectangle(280,480,146,320,0xb8e8ff,.18).setAlpha(0).setDepth(4).setVisible(false);
  this.crownFx=this.add.graphics().setDepth(4);
  if(this.worldId===14){this.bossOrbitBack=this.add.graphics().setDepth(4.8);this.bossOrbitFront=this.add.graphics().setDepth(5.2);}
  if(this.worldId===8||this.worldId>=13)this.crownDanger2=this.add.rectangle(900,480,146,320,0xb8e8ff,.18).setAlpha(0).setDepth(4).setVisible(false);
  if(this.worldId>=13?finalBossArtReady(this,this.worldId):this.worldId===12?mercuryBossArtReady(this):this.worldId===11?(validFrames(this,this.tex('boss_idle'),4)&&validFrames(this,this.tex('boss_attack'),6)):this.worldId===10?groveBossArtReady(this):this.worldId===9?amberBossArtReady(this):opalBossArtReady(this)){
   this.crownView.setVisible(false);
   this.crownArt=this.add.sprite(925,640,this.tex('boss_idle'),'0').setOrigin(.5,1).setDepth(5);
   this.crownArt.setScale(310/this.crownArt.height);
   if(this.worldId===14){const frames=this.textures.get(this.tex('boss_idle'));const maxH=Math.max(...frames.getFrameNames().filter(n=>/^\d+$/.test(n)).map(n=>frames.get(n).realHeight));this.finalBossScale=340/Math.max(1,maxH);this.crownArt.setPosition(925,510);this.setBossFrame('boss_idle',0);}
  }
  if(this.worldId===14&&this.crownArt&&new URLSearchParams(location.search).get('nexus3d')==='1'&&getSettings().quality!=='low')this.startNexus3D();
  // Known opaque source frames in W13/W14: use transparent procedural FX until approved sheets are repaired.
  if(this.worldId<13&&validFrames(this,this.tex('boss_projectiles'),6))this.crownEffect=this.add.image(280,640,this.tex('boss_projectiles'),'0').setOrigin(.5,1).setDepth(4).setVisible(false);
 }
 private startNexus3D(){
  const session={};this.nexusSession=session;
  void import('../world/Nexus3D.js').then(({Nexus3D})=>{
   if(this.nexusSession!==session||!this.sys.isActive()||this.complete||this.finishing)return;
   try{
    const size=getSettings().quality==='high'?384:256;
    this.nexus3D=new Nexus3D(size);
    this.nexusTexture=this.textures.createCanvas('prisma-nexus-3d-runtime',size,size)??undefined;
    if(!this.nexusTexture)throw Error('Nexus canvas texture unavailable');
    this.nexusImage=this.add.image(925,510,this.nexusTexture.key).setDisplaySize(380,380).setDepth(5).setVisible(false);
    this.renderNexus3D('guard',0,0,0);
   }catch(error){console.warn('Nexus 3D fallback',error);this.disposeNexus3D();}
  }).catch(error=>{if(this.nexusSession===session){console.warn('Nexus 3D unavailable',error);this.disposeNexus3D();}});
 }
 private renderNexus3D(phase:string,age:number,time:number,restoration=0){
  const model=this.nexus3D,texture=this.nexusTexture,view=this.nexusImage;
  if(!model||!texture||!view)return;
  const now=performance.now();
  try{
   const settings=getSettings();
   if(settings.quality==='low'||!model.render(phase,age,time,settings.reduceMotion||settings.reduceFlashes,restoration)){this.disposeNexus3D();return;}
   const ctx=texture.getContext();ctx.clearRect(0,0,texture.width,texture.height);ctx.drawImage(model.canvas,0,0);texture.refresh();
   view.setVisible(true);this.crownArt?.setVisible(false);this.bossOrbitBack?.clear();this.bossOrbitFront?.clear();
   const elapsed=performance.now()-now;this.nexusRenderCost=this.nexusRenderCost?this.nexusRenderCost*.8+elapsed*.2:elapsed;this.nexusLastRender=performance.now();this.nexusRenderedPhase=phase;
  }catch(error){console.warn('Nexus 3D render fallback',error);this.disposeNexus3D();}
 }
 private disposeNexus3D(){
  this.nexusSession=undefined;this.nexus3D?.dispose();this.nexus3D=undefined;
  this.nexusImage?.destroy();this.nexusImage=undefined;
  if(this.nexusTexture){this.textures.remove(this.nexusTexture.key);this.nexusTexture=undefined;}
  if(this.crownArt?.active)this.crownArt.setVisible(true);
 }
 private drawBossDanger(strike:boolean){
  const g=this.crownFx;if(!g)return;g.clear();
  const settings=getSettings(),still=settings.reduceMotion||settings.reduceFlashes;
  const color=[0xb8eaff,0xffbd72,0xd2b2fa,0x80efdf,0xd8d9ff,0xc7a0ed,0xe2b3ff][this.worldId-8];
  for(const z of [this.crownDanger,this.crownDanger2]){
   if(!z?.visible)continue;
   const x=z.x,y=z.y,w=z.width,h=z.height,bottom=y+h/2,top=y-h/2,left=x-w/2,right=x+w/2;
   // The collision bounds remain invisible. Communicate the footprint with
   // concentric ground rings, not a rectangular wireframe around the effect.
   const horizontal=h<=100||w>h*2;
   g.lineStyle(3,color,.9).strokeEllipse(x,bottom-3,w,Math.min(24,h));
   g.lineStyle(2,0xffffff,.8).strokeEllipse(x,bottom-3,w*.84,Math.min(15,h));
   if(!strike){
    if(!horizontal){g.lineStyle(2,color,.65).strokeEllipse(x,top+6,w*.55,12);}
    continue;
   }
   if(still){g.lineStyle(5,color,.8);g.beginPath();g.moveTo(horizontal?left:x,horizontal?y:bottom);g.lineTo(horizontal?right:x,horizontal?y:top);g.strokePath();continue;}
   for(const strand of dangerStrands({x,y,w,h},this.t,this.worldId,settings.quality,false)){
    const draw=(width:number,c:number,alpha:number)=>{g.lineStyle(width,c,alpha);g.beginPath();g.moveTo(strand.points[0].x,strand.points[0].y);for(const point of strand.points.slice(1))g.lineTo(point.x,point.y);g.strokePath();};
    draw(12,color,.15);draw(4,color,strand.alpha);draw(1,0xffffff,.7);
   }
  }
 }
 private fitBossEffect(frame:string,w:number,h:number){
  const fx=this.crownEffect;if(!fx)return;fx.setFrame(frame);
  const key=fx.texture.key+':'+frame;
  if(!this.effectFrameSafe.has(key)){
   // A baked opaque/checkerboard cell must never cover the procedural attack.
   // Check atlas-local corner alpha once per frame, retaining valid artwork.
   const fw=fx.frame.realWidth,fh=fx.frame.realHeight;
   let opaque=0;for(const x of [1,Math.max(1,fw-2)])for(const y of [1,Math.max(1,fh-2)]){
    const alpha=this.textures.getPixelAlpha(x,y,fx.texture.key,frame);if(alpha!==null&&alpha>180)opaque++;
   }
   this.effectFrameSafe.set(key,opaque<3);
  }
  if(!this.effectFrameSafe.get(key)){fx.setVisible(false);return;}
  fx.setScale(Math.min(w/Math.max(1,fx.frame.realWidth),h/Math.max(1,fx.frame.realHeight)));
 }
 private setBossFrame(sheet:string,index:number){
  const art=this.crownArt;if(!art)return;
  const key=this.tex(sheet),frame=String(index);
  if(art.texture.key!==key||art.frame.name!==frame)art.setTexture(key,frame);
  if(this.worldId===14){art.setOrigin(art.frame.customPivot?art.frame.pivotX:.5,art.frame.customPivot?art.frame.pivotY:.5).setScale(this.finalBossScale);}
  else art.setOrigin(.5,1).setScale(310/art.frame.realHeight);
 }
 private presentBoss(phase:string,dt:number){
  const art=this.crownArt;if(!art)return;
  if(phase!==this.bossVisualPhase){this.bossVisualPhase=phase;this.bossVisualAge=0;}else this.bossVisualAge+=dt;
  const settings=getSettings(),reduced=settings.reduceMotion;
  const frame=bossFrame(phase,this.bossVisualAge,this.t,reduced);
  this.setBossFrame(frame.sheet,frame.index);
  const target=bossPose(this.worldId,phase,this.bossVisualAge,this.t,reduced);
  this.bossVisualPose=reduced?neutralBossPose():easeBossPose(this.bossVisualPose,target,dt);
  const pose=this.bossVisualPose,base=art.scaleX;
  art.setPosition(925+pose.x,(this.worldId===14?510:640)+pose.y).setScale(base*pose.scaleX,base*pose.scaleY).setAngle(pose.angle);
  if(this.nexus3D){
   const phaseChanged=this.nexusRenderedPhase!==phase;
   if(phaseChanged||performance.now()-this.nexusLastRender>=nexusRenderInterval(settings.quality,this.nexusRenderCost))this.renderNexus3D(phase,this.bossVisualAge,this.t);
   if(this.nexus3D)return;
  }
  const back=this.bossOrbitBack,front=this.bossOrbitFront;
  if(back&&front){
   back.clear();front.clear();
   if(!reduced&&!settings.reduceFlashes&&settings.quality!=='low'){
    const count=settings.quality==='high'?7:4;
    for(const mote of bossOrbit(this.t,phase,count)){
     const g=mote.depth<0?back:front,x=925+pose.x+mote.x,y=510+pose.y+mote.y;
     g.fillStyle(0xb998d8,.13).fillCircle(x,y,mote.radius*2.2);
     g.fillStyle(0xdfc9f5,.65).fillCircle(x,y,mote.radius);
    }
   }
  }
 }
 private sectorCalm(x:number){return !!this.stage.journey&&restoredSector(this.stage.journey,this.lit,x);}
 private opalBlocked(ax:number,ay:number,bx:number,by:number):boolean{
  for(const child of this.terrain.getChildren()){
   const body=(child as Phaser.Physics.Arcade.Sprite).body;
   if(!child.active||!body||!body.enable||this.oneWays.has(child as Phaser.Physics.Arcade.Sprite))continue;
   if(body.x>Math.max(ax,bx)||body.x+body.width<Math.min(ax,bx)||body.y>Math.max(ay,by)||body.y+body.height<Math.min(ay,by))continue;
   if(opalSegmentBlocked(ax,ay,bx,by,{x:body.x,y:body.y,w:body.width,h:body.height}))return true;
  }
  return false;
 }
 private activateNearby(x:number,y:number,radius:number,source:RelayAction='proximity'){
  const specs=this.relays.map(r=>r.spec);
  for(const r of this.relays){
   if(Math.hypot(r.spec.x-x,r.spec.y-y)>radius||this.opalBlocked(x,y,r.spec.x,r.spec.y))continue;
   const before=this.bloom?.lit??this.lit;
   if(before.includes(r.spec.id))continue;
   if(this.stage.journey&&nextAct(this.stage.journey,before)?.relay.id!==r.spec.id)continue;
   if(this.routeRule?.mode==='mechanism'&&this.routeRule.actions?.[before.length]!==source)continue;
   if(this.worldId===8&&!relayAvailable(r.spec,before)){playSfx(this,'staff_shield',0);continue;}
   if(this.bloom)this.bloom=lightBloom(this.bloom,r.spec.id);else if(this.stage.journey)this.lit=activateJourney(this.stage.journey,this.lit,r.spec.id);else this.lit=activateRelay(specs,this.lit,r.spec.id);
   if((this.bloom?.lit??this.lit).includes(r.spec.id)){playSfx(this,'staff_hit',0);this.prismPulse(r.spec.x,r.spec.y,18,100);if(this.stage.journey){const message=this.worldId===9?'Erupções estabilizadas':this.worldId===10?'Plataformas de luz estabilizadas':this.worldId===11?'Correntes suavizadas':this.worldId===12?'Reflexos estabilizados':'Energia restaurada';this.events.emit('toast',this.routeRule?.mode==='mechanism'&&journeyComplete(this.stage.journey,this.lit)?'Mecanismos ativados!\nPortal final aberto.':message+(this.routeRule?.mode==='mechanism'?' · mecanismo liberado':' · restauração opcional'));}}
  }
 }
 private hitBoss(kind:'staff'|'shot'|'pound'='staff'){
  const old=this.bossState;if(!old)return;
  if(this.crown&&!relaysReady(this.relays.map(r=>r.spec),this.lit)){playSfx(this,'staff_shield',0);return;}
  if(this.finalBoss)this.finalBoss=hitFinalBoss(this.finalBoss);else if(this.sovereign)this.sovereign=hitSovereign(this.sovereign,kind);else if(this.leviathan)this.leviathan=hitLeviathan(this.leviathan);else if(this.bloom)this.bloom=hitBloom(this.bloom);else if(this.furnace)this.furnace=hitFurnace(this.furnace);else if(this.crown)this.crown=hitCrown(this.crown);
  if(this.bossState===old){playSfx(this,'staff_shield',0);this.prismPulse(925,510,20,55);return;}
  if(this.crown&&this.crown.hp===3&&this.crownRitualRound===0){this.crownRitualRound=1;this.lit=[];this.events.emit('toast','O gelo voltou a fechar o núcleo.\nReative os dois cristais do santuário.');}
  playSfx(this,'boss_hit',0);this.prismPulse(925,510,22,105);this.crownTarget=this.player.hit.x;this.crownHit=false;
  if(this.bossState?.phase==='restored'){playSfx(this,'part2_boss_restored',0);this.crownDanger?.setVisible(false);}
 }
 private updateCrown(dt:number){
  const old=this.bossState;if(!old||!this.crownView||!this.crownDanger)return;
  if(this.crown&&!relaysReady(this.relays.map(r=>r.spec),this.lit)){this.crownDanger.setVisible(false);this.crownDanger2?.setVisible(false);this.crownEffect?.setVisible(false);this.crownFx?.clear();this.coreMarker?.setVisible(false);this.presentBoss('bound',dt);this.crownTarget=this.player.hit.x;return;}
  if(this.finalBoss)this.finalBoss=advanceFinalBoss(this.finalBoss,dt);else if(this.sovereign)this.sovereign=advanceSovereign(this.sovereign,dt);else if(this.leviathan)this.leviathan=advanceLeviathan(this.leviathan,dt);else if(this.bloom)this.bloom=advanceBloom(this.bloom,dt);else if(this.furnace)this.furnace=advanceFurnace(this.furnace,dt);else if(this.crown)this.crown=advanceCrown(this.crown,dt);
  const s=this.bossState!;this.coreMarker?.setVisible(exposedCore(s.phase)) .setAlpha((getSettings().reduceFlashes||getSettings().reduceMotion)? .85 : .65+.25*Math.sin(this.t*9));const strike=s.phase==='strike'||s.phase==='venting'||s.phase==='pulse'||s.phase==='wave';
  if(s.phase==='warning'&&old.phase!=='warning'){this.crownTarget=this.player.hit.x;this.crownHit=false;}
  if(this.finalBoss){
   const active=s.phase==='warning'||s.phase==='strike',zones=finalDanger(this.finalBoss,this.crownTarget);
   const [a,b]=zones;
   this.crownDanger.setPosition(a.x,a.y).setSize(a.w,a.h).setVisible(active).setFillStyle(0xb991ee,strike?.65:.16);
   this.crownDanger2?.setPosition(b?.x??0,b?.y??0).setSize(b?.w??1,b?.h??1).setVisible(active&&!!b).setFillStyle(0xd7b4ff,strike?.65:.16);
   if(strike&&!this.crownHit&&zones.some(z=>Math.abs(this.player.hit.x-z.x)<z.w/2+18&&this.player.body.bottom>z.y-z.h/2&&this.player.body.top<z.y+z.h/2))this.crownHit=this.player.hurt(this.crownTarget);
   if(this.crownEffect){this.crownEffect.setVisible(active).setPosition(a.x,a.y+a.h/2);if(active)this.fitBossEffect(String(strike?a.frame:0),Math.min(a.w,360),strike?a.h:28);}
  }else if(this.sovereign){
   const warning=s.phase==='warning',reflect=s.phase==='reflect';
   this.crownDanger.setPosition(925,510).setSize(190,230).setVisible(warning||reflect).setFillStyle(0xbfaef1,reflect?.24:.10);
   if(this.crownEffect){this.crownEffect.setVisible(warning||reflect).setPosition(925,640);if(warning||reflect)this.fitBossEffect(warning?'0':'4',210,warning?30:230);}
  }else if(this.leviathan){
   const wave=this.leviathan.phase==='wave',warning=this.leviathan.phase==='warning',dir=this.leviathan.direction;
   const start=dir===1?90:1190;
   const x=wave?start+dir*1100*(1-this.leviathan.remaining/.8):start;
   this.crownDanger.setPosition(x,595).setSize(warning?160:180,90).setVisible(warning||wave).setFillStyle(0x5adaca,wave?.54:.20);
   if(wave&&!this.crownHit&&Math.abs(this.player.hit.x-x)<110&&this.player.body.bottom>552)this.crownHit=this.player.hurt(x);
   if(this.crownEffect){this.crownEffect.setVisible(warning||wave).setPosition(x,640).setFlipX(dir===1);if(warning||wave)this.fitBossEffect(warning?'0':'3',warning?160:180,warning?28:90);}
  }else if(this.crown){
   const pattern=crownPattern(this.crown.cycle),active=this.crown.phase==='warning'||this.crown.phase==='strike',wave=pattern==='groundWave';
   const targets=crownTargets(this.crown.cycle,this.crownTarget);
   this.crownDanger.setPosition(targets[0],wave?605:480).setSize(wave?1280:146,wave?70:320).setVisible(active).setFillStyle(0xa7dfff,strike?.65:.16);
   this.crownDanger2?.setPosition(targets[1]??0,480).setSize(146,320).setVisible(active&&targets.length===2).setFillStyle(0xa7dfff,strike?.65:.16);
   if(strike&&!this.crownHit&&crownDangerAt(this.crown.cycle,this.crownTarget,this.player.hit.x,this.player.body.bottom,this.player.hit.y))this.crownHit=this.player.hurt(this.crownTarget);
   if(this.crownEffect){this.crownEffect.setVisible(active&&!wave).setPosition(targets[0],640);if(active&&!wave)this.fitBossEffect(strike?'1':'0',146,strike?320:36);}
  }else if(s.phase==='warning'||strike){
   this.crownDanger.setX(this.crownTarget).setVisible(true).setFillStyle(strike?(this.worldId===9?0xf6ad55:0xa7dfff):(this.worldId===9?0xffd27f:0xc5e9ff),strike?.75:.18);
   if(strike&&!this.crownHit&&Math.abs(this.player.hit.x-this.crownTarget)<94&&this.player.hit.y>310){this.crownHit=this.player.hurt(this.crownTarget);}
  }else this.crownDanger.setVisible(false);
  if(s.phase!=='restored')this.presentBoss(s.phase,dt);
  if(this.crownEffect&&!this.leviathan&&!this.sovereign&&!this.crown&&!this.finalBoss){this.crownEffect.setVisible(s.phase==='warning'||strike).setPosition(this.crownTarget,640);if(s.phase==='warning'||strike)this.fitBossEffect(s.phase==='warning'?'0':'1',146,s.phase==='warning'?36:320);}
  this.drawBossDanger(strike||s.phase==='reflect');
  const core=this.crownView.list[1] as Phaser.GameObjects.Arc;
  core.setFillStyle(s.phase==='restored'?0x8de8bf:(s.phase==='exposed'||s.phase==='open')?0xffe5a2:0x8cddf5,.95);
 }
 private finishRoute(){
  if(this.finishing||this.complete)return;
  this.finishing=true;for(const s of [...this.enemyShots,...this.shots])s.view.destroy();this.enemyShots=[];this.shots=[];const p=this.player;p.frozen=true;p.victory=true;p.body.setVelocity(0,0);p.body.setAllowGravity(false);this.stopLoops();
  const finish=()=>{
   const old=loadPart2();
   let next=completePart2Stage(old,this.worldId,this.stage.id,this.bossState?.phase==='restored',this.finaleReady);
   for(const item of this.opalPickups)if(item.kind==='shard'&&item.collected&&item.id)next=recordOpalShard(next,item.id);
   if(this.branch&&this.fragmentFound)next=recordExplorationFragment(next,this.branch.id);
   this.saved=writePart2(next)&&part2CompletionRecorded(loadPart2(),this.worldId,this.stage.id)&&(!this.stage.boss||this.finaleReady);
   this.earned=this.saved&&!hasInsignia(old,this.worldId)&&hasInsignia(next,this.worldId);
   if(this.earned)playSfx(this,'insignia_collect',0);
   this.complete=true;this.finishing=false;playMusic(this,'victory_part2',false);
  };
  if(!this.stage.boss){finish();return;}
  this.crownFx?.clear();this.bossOrbitBack?.clear();this.bossOrbitFront?.clear();this.crownEffect?.setVisible(false);this.crownDanger?.setVisible(false);this.crownDanger2?.setVisible(false);this.coreMarker?.setVisible(false);
  this.crownArt?.setPosition(925,this.worldId===14?510:640).setAngle(0);
  if(this.nexus3D){
   const clock={v:0};this.tweens.add({targets:clock,v:1,duration:1100,onUpdate:()=>{if(clock.v>=1||performance.now()-this.nexusLastRender>=nexusRenderInterval(getSettings().quality,this.nexusRenderCost))this.renderNexus3D('restored',clock.v,this.t+clock.v,clock.v);}});
   this.time.delayedCall(1250,()=>{this.disposeNexus3D();if(this.crownArt&&validFrames(this,this.tex('boss_end'),4))this.setBossFrame('boss_end',3);});
  }
  const after=()=>validFrames(this,this.tex('guardian'),8)?this.talk(this.worldId===14?NEXUS_AFTER:this.worldId===13?OBSIDIAN_AFTER:this.worldId===12?MERCURY_AFTER:this.worldId===11?JADE_AFTER:this.worldId===10?GROVE_AFTER:this.worldId===9?AMBER_AFTER:OPAL_AFTER,finish):finish();
  if(this.crownArt&&validFrames(this,this.tex('boss_end'),4)){
   for(let i=0;i<4;i++)this.time.delayedCall(i*320,()=>{if(this.crownArt){this.setBossFrame('boss_end',i);}});
   this.time.delayedCall(1450,after);
  }else {if(this.crownArt)this.crownArt.setTint(0xb9f0d6);after();}
 }
 private stopLoops(){for(const s of [this.ambience,this.glide])if(s){s.stop();s.destroy();}this.ambience=this.glide=undefined;}
 private syncLoops(){
  const v=isMuted()?0:getSettings().sfxVol/100;
  if(!this.sound.locked&&!this.ambience&&this.cache.audio.exists('sfx_ambient_w'+this.worldId+'_loop')){
   this.ambience=this.sound.add('sfx_ambient_w'+this.worldId+'_loop',{loop:true,volume:.16*v});this.ambience.play();
  }
  if(this.ambience)(this.ambience as Phaser.Sound.WebAudioSound).setVolume(.16*v);
  if(this.player.gliding&&!this.wasGliding){
   playSfx(this,'staff_extend',0);
   if(!this.sound.locked&&this.cache.audio.exists('sfx_staff_glide_loop')){this.glide=this.sound.add('sfx_staff_glide_loop',{loop:true,volume:.22*v});this.glide.play();}
  }
  if(!this.player.gliding&&this.wasGliding){this.glide?.stop();this.glide?.destroy();this.glide=undefined;playSfx(this,'staff_retract',0);}
  this.wasGliding=this.player.gliding;
  if(this.glide)(this.glide as Phaser.Sound.WebAudioSound).setVolume(.22*v);
 }
 update(_time:number,delta:number){
  if(!this.player||this.talking)return;
  if(this.complete||this.finishing){this.player.update(Math.min(delta/1000,.04),this.controls);return;}
  const dt=Math.min(delta/1000,.04),p=this.player;this.t+=dt;this.recoveryGrace=Math.max(0,this.recoveryGrace-dt);
  this.controls.update();const c=this.controls;
  if(c.pausePressed){this.scene.launch('Pause',{part2:true});this.scene.pause();return;}if(c.restartPressed){if(this.stage.boss)this.restartRoute();else this.recoverCheckpoint();return;}if(c.mutePressed)toggleMute(this);
  p.wind=this.stage.winds.reduce((v,w)=>v+(p.hit.x>=w.from&&p.hit.x<=w.to&&p.hit.y>=(w.minY??0)&&p.hit.y<=(w.maxY??(this.stage.depth?720:1300))?w.force*(this.stage.journey&&restoredSector(this.stage.journey,this.lit,p.hit.x)?.35:1):0),0);
  p.wind*=relayWindFactor(this.routeRule,this.stage.journey??[],this.lit,p.hit.x,p.hit.y);
  p.groundGrip=this.slabs.some(s=>s.ice&&s.body.active&&Math.abs(p.body.bottom-s.body.getBounds().top)<9&&p.hit.x>=s.body.getBounds().left&&p.hit.x<=s.body.getBounds().right)?.23:1;
  for(const w of this.waterZones){const y=tideY(w.spec.tide,this.t);w.view.setY(y).setDisplaySize(w.spec.to-w.spec.from,850-y);w.surface.setY(y);}
  const wasWet=p.inWater;
  p.inWater=this.waterZones.some(w=>p.hit.x>=w.spec.from&&p.hit.x<w.spec.to&&p.hit.y>=tideY(w.spec.tide,this.t)+8&&p.hit.y<850);
  if(p.inWater){p.wind+=currentAt(this.waterZones.map(w=>w.spec),p.hit.x,p.hit.y,this.t)*(this.sectorCalm(p.hit.x)?.35:1);if(!wasWet)this.waterRipple(p.hit.x,p.hit.y);}
  else if(wasWet){p.body.setGravityY(0);this.waterRipple(p.hit.x,p.hit.y);}
  for(const m of this.shuttles){
   const old=m.body.x,oldY=m.body.y-12,next=shuttleX(m.spec,this.t),dx=next-old;
   const water=this.waterZones.find(w=>next>=w.spec.from&&next<w.spec.to);
   const nextY=water?Math.min(m.spec.y,tideY(water.spec.tide,this.t)-8):m.spec.y,dy=nextY-oldY;
   const onTop=Math.abs(p.body.bottom-oldY)<8&&Math.abs(p.hit.x-old)<m.spec.width/2+12&&p.body.velocity.y>=0;
   m.body.setPosition(next,nextY+12).refreshBody();m.art.setPosition(next,nextY);
   if(onTop&&p.dropTime<=0&&!this.opalBlocked(p.hit.x,p.hit.y,p.hit.x+dx,p.hit.y+dy)){p.hit.x+=dx;p.hit.y+=dy;p.body.position.x+=dx;p.body.position.y+=dy;p.body.prev.x+=dx;p.body.prev.y+=dy;}
  }
  for(const v of this.vents){const phase=this.sectorCalm(v.spec.x)?'cool':ventPhase(v.spec,this.t);v.view.setFillStyle(phase==='eruption'?0xffa04b:0xffd375,phase==='cool'?0:phase==='warning'?.22:.68);
   if(phase==='eruption'&&Math.abs(p.hit.x-v.spec.x)<v.spec.width/2+20&&p.hit.y>440)p.hurt(v.spec.x);
  }
  for(const l of this.lightPlatforms){
   const phase=this.sectorCalm(l.spec.x)?'bright':lightPhase(l.spec,this.t),standing=Math.abs(p.body.bottom-l.spec.y)<8&&Math.abs(p.hit.x-l.body.x)<l.spec.width/2+10&&p.body.velocity.y>=0;
   // A dim platform will not accept a new landing, but never drops an already standing player without warning.
   if(l.body.body)l.body.body.enable=phase!=='dim'||standing;
   l.art.setAlpha(phase==='bright'?1:phase==='fading'?.6:.24);
  }
  for(const m of this.mirrorPlatforms){
   const phase=this.sectorCalm(m.spec.x)?'solid':mirrorPhase(m.spec,this.t),standing=Math.abs(p.body.bottom-m.spec.y)<8&&Math.abs(p.hit.x-m.body.x)<m.spec.width/2+10&&p.body.velocity.y>=0;
   if(m.body.body)m.body.body.enable=phase!=='echo'||standing;
   m.art.setAlpha(phase==='solid'?1:phase==='warning'?.65:.23);
  }
  for(const r of this.relays){const active=(this.bloom?.lit??this.lit).includes(r.spec.id)||this.bloom?.phase==='restored';const unlocked=relayAvailable(r.spec,this.lit);r.view.setFillStyle(active?0x8bf5eb:unlocked?0x514072:0x39354c).setStrokeStyle(3,active?0xe4fff8:unlocked?0xd5c4ff:0x8e849d);if(r.crystal){r.crystal.setTint(active?0xa8fff1:unlocked?0xb9a2ec:0x625779).setAlpha(active||unlocked?1:.6);}}
  p.update(dt,c);
  if(this.routeCamera){const pose=this.routeCamera.step({x:p.hit.x,vx:p.body.velocity.x,vy:p.body.velocity.y,grounded:p.onGround,frozen:p.frozen,reduced:getSettings().reduceMotion,dt});this.cameras.main.setFollowOffset(pose.x,pose.y);}
  if(this.stage.journey)this.updateJourney(dt);
  for(const item of this.opalPickups){
   if(item.collected)continue;
   item.view.y=item.y+Math.sin(this.t*4+item.x*.02)*4;
   if(Math.hypot(p.hit.x-item.x,p.hit.y-item.view.y)>40)continue;
   item.collected=true;item.view.destroy();
   if(item.kind==='coin'){this.coins++;playSfx(this,'coin',0);if(this.coins%50===0){p.hp=Math.min(p.maxHp,p.hp+1);playSfx(this,'heart',0);this.events.emit('toast','50 faíscas: +1 coração');}}
   else{this.shards++;if(item.id&&!writePart2(recordOpalShard(loadPart2(),item.id)))this.events.emit('toast','Cristal coletado · salvamento será tentado novamente na saída');playSfx(this,'shard',0);this.events.emit('toast','Cristal de luz '+this.shards+'/'+this.opalPickups.filter(q=>q.kind==='shard').length);}
   this.prismPulse(item.x,item.y,8,item.kind==='coin'?28:65);
  }
  if(this.worldId===12){this.motionHistory.push({t:this.t,vx:p.body.velocity.x});while(this.motionHistory.length>1&&this.motionHistory[1].t<this.t-.65)this.motionHistory.shift();}
  this.trailClock-=dt;
  const fxSettings=getSettings();
  if((p.gliding||Math.abs(p.body.velocity.x)>650)&&this.trailClock<=0&&!fxSettings.reduceMotion&&!fxSettings.reduceFlashes){
   this.trailClock=fxSettings.quality==='low'?.16:.065;
   const fast=Math.abs(p.body.velocity.x)>650;
   const mote=this.add.ellipse(p.hit.x-24*p.facing,p.hit.y-20,fast?34:15,fast?6:9,0xc6b6fa,.55).setDepth(8);
   this.tweens.add({targets:mote,alpha:0,x:mote.x-24*p.facing,scaleX:1.8,scaleY:.5,duration:220,onComplete:()=>mote.destroy()});
  }
  if(this.fragment&&this.branch&&!this.fragmentFound&&!this.fragmentPreviouslyFound&&Math.hypot(p.hit.x-this.fragment.x,p.hit.y-this.fragment.y)<64){
   this.fragmentFound=true;this.fragment.setVisible(false);playSfx(this,'insignia_collect',0);
   const msg=this.add.text(p.hit.x,p.hit.y-65,'Fragmento de luz!',textStyle(18,'#e9d6ff')).setOrigin(.5).setDepth(12);
   this.tweens.add({targets:msg,y:msg.y-35,alpha:0,duration:1200,onComplete:()=>msg.destroy()});
  }
  if(this.bg&&!this.stage.boss)this.bg.tilePositionX=p.hit.x*(this.worldId===8?opalRouteLook(this.stage.id)?.farRate??.18:.18);
  if(this.mid)this.mid.tilePositionX=p.hit.x*(this.worldId===8?opalRouteLook(this.stage.id)?.midRate??.36:.36);
  if(this.near)this.near.tilePositionX=p.hit.x*(this.worldId===8?opalRouteLook(this.stage.id)?.nearRate??.62:.62);
  if(this.stage.journey){const depth=Phaser.Math.Clamp((p.hit.y-520)/600,0,1);const look=this.worldId===8?opalRouteLook(this.stage.id):undefined,far=look?.far??[255,255,255],mid=look?.mid??[255,255,255];this.bg?.setTint(Phaser.Display.Color.GetColor(Math.round(far[0]-32*depth),Math.round(far[1]-20*depth),far[2]));this.mid?.setTint(Phaser.Display.Color.GetColor(Math.round(mid[0]-38*depth),Math.round(mid[1]-20*depth),mid[2]));if(this.mid)this.mid.tilePositionY=depth*72;if(this.near)this.near.tilePositionY=depth*105;}
  this.updateCrown(dt);
  if((this.worldId===8||this.stage.journey)&&!this.stage.boss){
   this.portalCooldown=Math.max(0,this.portalCooldown-dt);
   if(this.stage.switchback){
    const row=galleryAt(this.stage.switchback,p.hit.x,p.hit.y);
    if(row&&!this.gallerySeen.has(row.id)){this.gallerySeen.add(row.id);this.events.emit('toast',row.name+'\nRestaure parte das criaturas e os dois cristais da galeria.');}
    for(const gate of this.galleryGates){if(gate.open)continue;
     const restored=this.foes.filter(f=>f.restored&&gate.row.foes.some(q=>q.x===f.x&&q.y===f.y)).length;
     gate.label.setText('Criaturas '+Math.min(restored,restorationQuota(gate.row.foes.length))+'/'+restorationQuota(gate.row.foes.length)+' · Cristais '+gate.row.relayIds.filter(id=>this.lit.includes(id)).length+'/2');
     if(galleryGateOpen(gate.row,this.lit,restored)){gate.open=true;gate.body.destroy();gate.art.destroy();gate.label.setText('Passagem aberta');this.prismPulse(gate.row.gate.x+gate.row.gate.w/2,gate.row.gate.y,20,105);playSfx(this,'part2_portal',0);}
    }
    for(const link of this.galleryShortcuts){
     const open=!!this.galleryGates[link.spec.row]?.open,frame='blk_portal'+Math.floor(this.t*8)%PORTAL_FRAMES;
     for(const img of [link.a,link.b]){img.setVisible(open);if(open&&has(this,frame))img.setTexture(frame).setDisplaySize(64,104);}
     for(const label of link.labels)label.setVisible(open);
     if(open&&p.onGround&&c.downPressed&&!c.jumpPressed&&this.portalCooldown<=0){
      const dest=galleryLinkDestination(link.spec,p.hit.x,p.body.bottom,open);
      if(dest){this.portalCooldown=1.2;p.respawn(dest.x,dest.y);this.prismPulse(dest.x,dest.y,24,120);playSfx(this,'part2_portal',0);break;}
     }
    }
    for(const cp of this.galleryCheckpoints){if(cp.active||!p.onGround||Math.abs(p.hit.x-cp.spec.x)>65||Math.abs(p.body.bottom-cp.spec.y)>22)continue;cp.active=true;this.respawnX=cp.spec.x;this.respawnY=cp.spec.y-46;this.checkpoint=true;if(cp.view.texture.key==='level_objects')cp.view.setFrame(String(F.objects.checkpointOn));p.hp=checkpointHealth(p.hp,p.maxHp,routeBalance(this.stage.id));playSfx(this,'checkpoint',0);}
   }
   for(const hatch of this.caveHatches){if(hatch.opened||!this.lit.includes(hatch.spec.entryRelay))continue;hatch.opened=true;hatch.body.destroy();hatch.art.destroy();hatch.label.setText('↓ Entrada da gruta');this.prismPulse(hatch.spec.shaft,640,18,95,true);playSfx(this,'break_block',0);}
   const cave=caveAt(this.stage.caves??[],p.hit.x,p.hit.y);
   if(cave&&!this.caveVisited.has(cave.id)){this.caveVisited.add(cave.id);this.events.emit('toast',cave.name+'\nDesça, explore os dois níveis e restaure os cristais.');}
   const caveFrame='blk_portal'+Math.floor(this.t*8)%PORTAL_FRAMES;
   for(const r of this.caveReturns){
    const on=this.lit.includes(r.spec.entryRelay);
    for(const img of [r.lower,r.upper]){const usable=on||img===r.lower;img.setAlpha(usable?1:.32);if(usable&&has(this,caveFrame))img.setTexture(caveFrame).setDisplaySize(80,128);}
    if(cave?.id===r.spec.id&&this.lit.includes(r.spec.entryRelay)&&p.onGround&&Math.abs(p.hit.x-r.spec.checkpointX)<65&&Math.abs(p.body.bottom-1320)<20&&!this.caveCheckpoints.has(cave.id)){
     this.caveCheckpoints.add(cave.id);this.respawnX=r.spec.checkpointX;this.respawnY=1274;this.checkpoint=true;r.mark.setColor('#90f4b7');p.hp=checkpointHealth(p.hp,p.maxHp,routeBalance(this.stage.id));playSfx(this,'checkpoint',0);
    }
    if(this.portalCooldown<=0&&p.onGround&&c.downPressed&&!c.jumpPressed){const dest=cavePortalDestination(r.spec,p.hit.x,p.body.bottom,this.lit);if(dest){this.portalCooldown=1.2;p.respawn(dest.x,dest.y);this.prismPulse(dest.x,dest.y,24,120);playSfx(this,'part2_portal',0);}}
   }
   for(const sector of this.stage.sectors??[])if(p.hit.y<720&&p.hit.x>=sector.x&&p.hit.x<sector.x+180&&!this.sectorsSeen.has(sector.x)){
    this.sectorsSeen.add(sector.x);
    this.events.emit('toast',sector.name+'\n'+sector.hint);
   }
   for(const h of this.iceHazards){
    const phase=this.stage.journey&&restoredSector(this.stage.journey,this.lit,h.spec.x)?'quiet':opalHazardPhase(h.spec,this.t);h.view.setVisible(phase==='active');h.warning.setFillStyle(this.worldId===13?0xffb46f:0xb6eaff,phase==='quiet'?0:phase==='warning'?.7:1);
    if(phase==='active'&&Math.abs(p.hit.x-h.spec.x)<h.spec.width/2+12&&p.body.bottom>(h.spec.y??640)-65&&p.hit.y<(h.spec.y??640)+10)p.hurt(h.spec.x);
   }
   const frame='blk_portal'+Math.floor(this.t*8)%PORTAL_FRAMES;
   for(const r of this.routePortals){
    const on=this.lit.includes(r.spec.relay);
    for(const img of [r.a,r.b]){if(on&&has(this,frame))img.setTexture(frame).setDisplaySize(80,128);img.setAlpha(on?1:.32);}
    if(on&&this.portalCooldown<=0&&p.onGround&&p.hit.y<720&&c.downPressed&&!c.jumpPressed){
     const dest=opalPortalDestination(r.spec,p.hit.x,this.lit);
     if(dest!==undefined){this.portalCooldown=1.2;p.respawn(dest,594);playSfx(this,'part2_portal',0);this.prismPulse(dest,580,24,120);}
    }
   }
   const cp=surfaceCheckpointAt(this.stage.checkpoints??[this.stage.checkpoint],p.hit.x,p.body.bottom,p.onGround);
   if(cp!==undefined){
    const a=this.checkpointArts.find(a=>a.x===cp);
    if(a&&!a.active){a.active=true;this.respawnX=cp;this.respawnY=594;this.checkpoint=true;p.hp=checkpointHealth(p.hp,p.maxHp,routeBalance(this.stage.id));a.mark.setColor('#90f4b7');if(a.view.texture.key==='level_objects')a.view.setFrame(String(F.objects.checkpointOn));playSfx(this,'checkpoint',0);}
   }
  }
  for(const f of this.foes){
   if(f.restored||f.restoring)continue;
   const nearby=Math.abs(f.x-p.hit.x)<950&&Math.abs(f.y-p.hit.y)<650;
   if(!nearby){f.warning?.destroy();f.warning=undefined;f.aim=undefined;f.view.anims.pause();continue;}
   if(f.view.anims.isPaused)f.view.anims.resume();
   f.view.x=f.x+Math.sin(this.t*(f.air?1.5:1.1)+f.x)* f.range;
   f.view.y=f.y+(f.air?Math.sin(this.t*2+f.x)*(this.worldId===11?55:25):0);
   f.view.setFlipX(Math.cos(this.t*(f.air?1.5:1.1)+f.x)<0);
   if(this.worldId===12){
    const clock=((this.t+f.x*.001)%4)/4;
    if(f.air)f.view.setTint(clock<.65?0xbfcde8:0xf5e4ff);
    else {const echo=this.motionHistory[0]?.vx??0;f.view.x=f.x+Math.max(-f.range,Math.min(f.range,echo*.17));if(Math.abs(echo)>10)f.view.setFlipX(echo<0);}
   }
   if(this.worldId===10&&f.air)f.view.setAlpha(((this.t+f.x*.001)%4)/4<.45?.46:1);
   if(this.worldId===9&&!f.air){const cooling=((this.t+f.x*.001)%4)/4>=.68;f.view.setTint(cooling?0xffefd2:0xf4ae69);}
   this.updateEnemy(f,dt);
   const dx=Math.abs(f.view.x-p.hit.x),dy=Math.abs(this.foeY(f)-p.hit.y);
   if(dx<49&&dy<55&&!this.opalBlocked(p.hit.x,p.hit.y,f.view.x,this.foeY(f))){
    if(p.pounding||(p.body.velocity.y>180&&p.hit.y<this.foeY(f)-10)){this.restore(f,p.pounding?'pound':'stomp');p.body.setVelocityY(-PHYS.stompBounce);}
    else p.hurt(f.view.x);
   }
  }
  this.updateEnemyShots(dt);
  this.shots=this.shots.filter(s=>{
   s.life-=dt;const oldX=s.view.x;s.view.x+=PHYS.shotSpeed*s.dir*dt;
   if(this.opalBlocked(oldX,s.view.y,s.view.x,s.view.y)){s.view.destroy();return false;}
   if(s.reflected){
    if(Math.abs(p.hit.x-s.view.x)<34&&Math.abs(p.hit.y-s.view.y)<50){p.hurt(s.view.x);s.view.destroy();return false;}
    if(s.life<=0){s.view.destroy();return false;}return true;
   }
   this.activateNearby(s.view.x,s.view.y,45,'shot');
   const f=this.foes.find(f=>!f.restored&&!f.restoring&&Math.abs(f.view.x-s.view.x)<45&&Math.abs(this.foeY(f)-s.view.y)<45);
   const bossHit=!!this.bossState&&Math.abs(s.view.x-925)<60&&Math.abs(s.view.y-510)<90;
   const sentinelReflect=this.worldId===12&&f?.air&&((this.t+f.x*.001)%4)/4<.65;
   if(sentinelReflect||(bossHit&&this.sovereign&&sovereignStrike(this.sovereign,'shot')==='reflected')){
    s.reflected=true;s.dir*=-1;s.life=.9;s.view.setFillStyle(0xe6b4f7).setStrokeStyle(3,0xffffff);playSfx(this,'staff_shield',0);return true;
   }
   if(f)this.restore(f,'shot',s.view.x-s.dir*35);if(bossHit)this.hitBoss('shot');
   if(f||bossHit||s.life<=0){s.view.destroy();return false;}return true;
  });
  if(this.worldId!==8&&!this.stage.journey&&!this.stage.boss&&!this.checkpoint&&p.hit.x>=this.stage.checkpoint-40&&p.onGround){this.checkpoint=true;p.hp=checkpointHealth(p.hp,p.maxHp,routeBalance(this.stage.id));this.checkpointMark?.setColor('#90f4b7');playSfx(this,'checkpoint',0);}
  const fallLimit=this.stage.switchback&&p.hit.x>=this.stage.switchback.offset?1640:(this.stage.depth??920);
  if(p.hp<=0||p.hit.y>fallLimit){
   for(const s of [...this.enemyShots,...this.shots])s.view.destroy();this.enemyShots=[];this.shots=[];
   if(this.stage.boss){this.restartRoute();return;}
   this.recoverCheckpoint();
  }
  const left=Math.max(0,this.requiredRestored-this.foes.filter(f=>f.restored).length),unlit=this.relays.filter(r=>!this.lit.includes(r.spec.id)).length;
  const ready=this.stage.journey?this.routeFinished:left===0&&relaysReady(this.relays.map(r=>r.spec),this.lit);
  if(!this.stage.boss){this.exitGate?.setFillStyle(ready?0x9de7f5:0x817491,.55);this.exitLabel?.setText(ready?'SAÍDA DA FASE ↓':(this.stage.journey?'PORTAL FINAL · objetivo pendente':left?'Restaurar: '+left:'Cristais: '+unlit));if(this.exitPortal){const frame='blk_portal'+Math.floor(this.t*8)%PORTAL_FRAMES;if(ready&&has(this,frame))this.exitPortal.setTexture(frame).setDisplaySize(144,192);this.exitPortal.setAlpha(ready?1:.55);if(ready)this.exitPortal.clearTint();}}
  if(this.bossState?.phase==='restored'||(!this.stage.boss&&ready&&Math.abs(p.hit.x-this.stage.exit)<85&&p.body.bottom>=500&&p.body.bottom<=665)){if(!this.stage.boss)playSfx(this,'part2_portal',0);this.finishRoute();}
  else this.syncLoops();
 }
 private updateJourney(dt:number){
  const acts=this.stage.journey!,p=this.player;
  const next=nextAct(acts,this.lit);
  const rule=this.routeRule,close=!!next&&Math.hypot(p.hit.x-next.relay.x,p.hit.y-next.relay.y)<=82;
  if(rule?.mode==='mechanism'){
   if(close&&rule.actions?.[this.lit.length]==='hold'){this.holdTime+=dt;if(this.holdTime>=1){this.activateNearby(p.hit.x,p.hit.y,82,'hold');this.holdTime=0;}}else this.holdTime=0;
  }else if(close)this.activateNearby(p.hit.x,p.hit.y,82);
  if(rule?.mode==='flight'||rule?.mode==='swim'){
   const zone=rule.mode==='flight'&&p.gliding?this.stage.winds.findIndex(w=>p.hit.x>=w.from&&p.hit.x<w.to&&p.hit.y>=(w.minY??0)&&p.hit.y<=(w.maxY??Infinity)):
    rule.mode==='swim'&&p.inWater&&(this.controls.left||this.controls.right||this.controls.jumpHeld||this.controls.down)?this.waterZones.findIndex(w=>p.hit.x>=w.spec.from&&p.hit.x<w.spec.to):-1;
   if(zone>=0&&(this.routePractice[zone]??0)<(rule.seconds??1)){
    this.routePractice=advanceRoutePractice(this.routePractice,this.practiceCount,zone,rule.seconds??1,dt);
    this.routeTime=routePracticeTime(this.routePractice,this.practiceCount);
    if(this.routePractice[zone]>=(rule.seconds??1)){playSfx(this,'part2_portal',0);this.events.emit('toast',`Corrente dominada · ${this.routePractice.filter(v=>v>=(rule.seconds??1)).length}/${this.practiceCount}`);}
   }
  }
  this.rescueTargets.forEach((f,i)=>this.rescueMarkers[i]?.setPosition(f.view.x,this.foeY(f)-65).setVisible(!f.restored));
  const target=rule?.mode==='mechanism'?nextAct(acts,this.lit):undefined;
  const rescue=this.rescueTargets.find(f=>!f.restored);
  this.journeyBeacon?.setVisible(rule?.mode==='mechanism'||this.routeFinished||!!rescue);
  this.journeyBeacon?.setPosition(target?target.relay.x:rescue?rescue.view.x:this.stage.exit,target?target.relay.y:rescue?this.foeY(rescue)-30:555);
  for(const bridge of this.restoredBridges){if(!bridge.open&&this.lit.includes(bridge.spec.requires)){bridge.open=true;if(bridge.body.body)bridge.body.body.enable=true;bridge.art.setVisible(true).setAlpha(.25);this.tweens.add({targets:bridge.art,alpha:1,duration:480});this.prismPulse(bridge.spec.x+bridge.spec.w/2,bridge.spec.y,18,105,true);}}
  for(const gate of this.journeyGates){
   if(!gate.open&&this.lit.includes(gate.act.relay.id)){gate.open=true;gate.body.destroy();this.tweens.add({targets:gate.art,alpha:0,duration:420,onComplete:()=>gate.art.destroy()});playSfx(this,'part2_portal',0);}
  }
  // Save a safe arrival point in the next region; only once actually entered.
  const act=acts.find(a=>p.hit.x>=a.start&&p.hit.x<a.end);
  if(act&&p.onGround&&!this.journeyReached.has(act.relay.id)&&(this.routeRule?.mode!=='mechanism'||!act.relay.requires||this.lit.includes(act.relay.requires))){
   for(const reached of acts){if(reached.start<=act.start)this.journeyReached.add(reached.relay.id);}
   this.respawnX=act.checkpoint.x;this.respawnY=act.checkpoint.y-46;this.checkpoint=true;
   const marker=this.checkpointArts.find(m=>m.x===act.checkpoint.x);if(marker){marker.active=true;marker.mark.setColor('#90f4b7');if(marker.view.texture.key==='level_objects')marker.view.setFrame(String(F.objects.checkpointOn));}
   p.hp=checkpointHealth(p.hp,p.maxHp,routeBalance(this.stage.id));playSfx(this,'checkpoint',0);
   this.events.emit('toast',act.name+'\n'+act.hint);
  }
 }
 private get guidance(){
  const p=this.player;if(!p||!this.stage||this.complete)return '';
  if(this.stage.boss){
   if(this.crown&&!relaysReady(this.relays.map(r=>r.spec),this.lit)){const r=this.relays.find(r=>!this.lit.includes(r.spec.id)&&relayAvailable(r.spec,this.lit));return r?objectiveDirection(p.hit.x,r.spec.x)+' Ative o cristal do santuário':'Ative os dois cristais do santuário.';}
   if(exposedCore(this.bossState?.phase??''))return 'Núcleo aberto: use o bastão!';
   if(this.finalBoss)return this.finalBoss.phase==='warning'?(finalDanger(this.finalBoss,this.crownTarget)[0].h===70?'Salte sobre a onda!':'Saia das zonas iluminadas!'):'Aguarde a abertura do núcleo.';
   if(this.sovereign)return this.sovereign.phase==='reflect'?'Escudo ativo: não dispare!':'Aguarde a abertura do núcleo.';
   if(this.bloom)return 'Acenda os dois cristais com ataque ou disparo.';
   if(this.crown?.phase==='warning')return crownPattern(this.crown.cycle)==='groundWave'?'Rajada rasteira: salte!':crownPattern(this.crown.cycle)==='twinPillars'?'Dois pilares: saia das áreas iluminadas!':'Pilar de gelo: desvie!';
   if(this.bossState?.phase==='warning')return this.leviathan?'Salte sobre a onda!':'Saia da área iluminada!';
   return 'Observe o aviso e aguarde a abertura do núcleo.';
  }
  if(this.stage.journey){
   const a=nextAct(this.stage.journey,this.lit);
   const rule=this.routeRule;
   if(this.routeFinished)return objectiveDirection(p.hit.x,this.stage.exit)+' SAÍDA · '+Math.ceil(Math.abs(p.hit.x-this.stage.exit)/64)+' blocos';
   if(rule?.mode==='rescue'){const f=this.rescueTargets.find(f=>!f.restored);return this.rescued+'/'+this.rescueTargets.length+' resgates · '+(f?objectiveDirection(p.hit.x,f.view.x)+' criatura marcada':'');}
   if(rule?.mode==='flight'||rule?.mode==='swim')return (rule.mode==='flight'?'Plane em cada rajada':'Nade em cada corrente')+' · '+this.routePractice.filter(v=>v>=(rule.seconds??1)).length+'/'+this.practiceCount+' · '+routePracticePercent(this.routePractice,this.practiceCount,rule.seconds??1)+'%';
   if(!a)return objectiveDirection(p.hit.x,this.stage.exit)+' SAÍDA';
   const n=this.stage.journey.indexOf(a)+1,dx=a.relay.x-p.hit.x,dy=a.relay.y-p.hit.y;
   const dir=Math.abs(dx)<120&&Math.abs(dy)>70?(dy<0?'↑':'↓'):objectiveDirection(p.hit.x,a.relay.x);
   return n+'/'+this.stage.journey.length+' · '+a.name+' · '+dir+' '+relayActionLabel(rule?.actions?.[n-1]??'proximity')+(rule?.actions?.[n-1]==='hold'?' '+Math.floor(this.holdTime*100)+'%':'');
  }
  if(this.galleryShortcuts.some(r=>galleryLinkDestination(r.spec,p.hit.x,p.body.bottom,!!this.galleryGates[r.spec.row]?.open)))return '↓ Atalho entre galerias';
  if(this.stage.switchback&&p.hit.x<this.stage.switchback.offset){
   const row=galleryAt(this.stage.switchback,p.hit.x,p.hit.y);
   if(!row)return '↑ Suba pela escadaria de gelo até a superfície.';
   const gate=this.galleryGates.find(g=>g.row.id===row.id);
   const relay=this.relays.find(r=>row.relayIds.includes(r.spec.id)&&!this.lit.includes(r.spec.id)&&relayAvailable(r.spec,this.lit));
   if(relay)return objectiveDirection(p.hit.x,relay.spec.x)+' Cristal · '+row.name;
   const targets=this.foes.filter(f=>!f.restored&&!f.restoring&&row.foes.some(q=>q.x===f.x&&q.y===f.y));
   if(targets.length&&!gate?.open){targets.sort((a,b)=>Math.abs(a.view.x-p.hit.x)-Math.abs(b.view.x-p.hit.x));return objectiveDirection(p.hit.x,targets[0].view.x)+' Criatura · '+row.name;}
   if(gate?.open)return (Math.abs(p.hit.x-row.endX)<85?(row.id===this.stage.switchback.rows.length-1?'→':'↓'):objectiveDirection(p.hit.x,row.endX))+' Passagem da galeria · atalho disponível';
   return 'Restaure os cristais e criaturas desta galeria.';
  }
  if(this.worldId===8&&this.caveReturns.some(r=>!!cavePortalDestination(r.spec,p.hit.x,p.body.bottom,this.lit)))return '↓ Portal de retorno da gruta';
  if(this.worldId===8&&p.hit.y<720&&this.routePortals.some(r=>this.lit.includes(r.spec.relay)&&Math.min(Math.abs(p.hit.x-r.spec.a),Math.abs(p.hit.x-r.spec.b))<55))return '↓ Atalho prismático';
  if(this.worldId===8&&this.stage.caves?.length){
   const cave=caveAt(this.stage.caves,p.hit.x,p.hit.y);
   if(cave){
    const rel=this.relays.find(r=>[cave.lowerRelay,cave.upperRelay].includes(r.spec.id)&&!this.lit.includes(r.spec.id)&&relayAvailable(r.spec,this.lit));
    const foes=this.foes.filter(f=>!f.restored&&!f.restoring&&f.y>745&&f.x>cave.left&&f.x<cave.right);
    const needCreatures=this.foes.filter(f=>f.restored).length<this.requiredRestored;
    const goals=[...(rel?[{x:rel.spec.x,y:rel.spec.y,name:'Cristal'}]:[]),...foes.filter(()=>needCreatures).map(f=>({x:f.view.x,y:this.foeY(f),name:'Criatura'}))];
    if(goals.length){goals.sort((a,b)=>Math.hypot(a.x-p.hit.x,a.y-p.hit.y)-Math.hypot(b.x-p.hit.x,b.y-p.hit.y));const g=goals[0];return (Math.abs(g.y-p.hit.y)>140?(g.y>p.hit.y?'↓':'↑'):objectiveDirection(p.hit.x,g.x))+' '+g.name+' · '+cave.name;}
    return objectiveDirection(p.hit.x,cave.returnX)+' Portal inferior de retorno';
   }
   const pending=this.stage.caves.find(c=>!this.lit.includes(c.upperRelay));
   if(pending&&this.lit.includes(pending.entryRelay)){if(Math.abs(p.hit.x-pending.surface)<65)return '↓ Portal para revisitar '+pending.name;return (Math.abs(p.hit.x-pending.shaft)<65?'↓':objectiveDirection(p.hit.x,pending.shaft))+' Entrada: '+pending.name;}
  }
  const needCreatures=this.foes.filter(f=>f.restored).length<this.requiredRestored;
  const objectives:Objective[]=[...this.foes.filter(f=>!f.restored&&!f.restoring&&needCreatures&&(this.worldId!==8||f.y<745)).map(f=>({x:f.view.x,kind:'creature' as const})),...this.relays.filter(r=>!this.lit.includes(r.spec.id)&&(this.worldId!==8||(r.spec.y<745&&relayAvailable(r.spec,this.lit)))).map(r=>({x:r.spec.x,kind:'crystal' as const}))];
  const target=nearestObjective(p.hit.x,objectives)??{x:this.stage.exit,kind:'exit'};
  const kind=target.kind==='creature'?'Criatura':target.kind==='crystal'?'Cristal':'Saída';
  return objectiveDirection(p.hit.x,target.x)+' '+kind+' · '+Math.round(Math.abs(target.x-p.hit.x)/64)+' blocos';
 }
 private get requiredRestored(){if(this.stage?.journey)return 0;return this.worldId===8&&this.stage?.switchback?this.stage.switchback.rows.reduce((n,r)=>n+restorationQuota(r.foes.length),0)+4:this.foes.length;}
 get status(){return {routeMode:this.routeRule?.mode,coins:this.coins,shards:this.shards,coinTotal:this.opalPickups.filter(q=>q.kind==='coin').length,shardTotal:this.opalPickups.filter(q=>q.kind==='shard').length,world:this.worldId,stage:this.stage?.id??1,name:this.stage?.name??'Opala',brief:this.stage?.brief??'',guidance:this.guidance,crown:this.bossState,heat:this.furnace?.heat,fragment:this.branch?Number(this.fragmentFound||this.fragmentPreviouslyFound):undefined,fragmentNew:this.fragmentFound,lit:(this.bloom?.lit??this.lit).length,relays:this.relays.length,hp:this.player?.hp??4,maxHp:this.player?.maxHp??4,restored:this.foes.filter(f=>f.restored).length,total:this.foes.length,requiredRestored:this.requiredRestored,complete:this.complete,saved:this.saved,earned:this.earned,finaleReady:this.finaleReady,busy:this.talking||this.finishing,checkpoint:this.checkpoint};}
 recoverCheckpoint(){
  if(this.stage.boss){this.restartRoute();return;}
  const journey=this.worldId===8||!!this.stage.journey;const x=journey?this.respawnX:this.checkpoint?this.stage.checkpoint:150,y=journey?this.respawnY:594;
  const anchor=safeAnchor(this.stage.slabs,x,y+46)??{x:150,y:594};
  for(const shot of [...this.shots,...this.enemyShots])shot.view.destroy();this.shots=[];this.enemyShots=[];
  for(const f of this.foes){f.warning?.destroy();f.warning=undefined;f.aim=undefined;}
  this.recoveryGrace=RECOVERY_GRACE;
  this.player.respawn(anchor.x,anchor.y);this.player.hp=this.player.maxHp;this.cameras.main.centerOn(anchor.x,anchor.y);if(this.routeCamera){const pose=this.routeCamera.reset(anchor.x,getSettings().reduceMotion);this.cameras.main.setFollowOffset(pose.x,pose.y);}this.events.emit('toast','Retorno ao checkpoint · progresso da fase preservado');
 }
 restartRoute(){this.scene.stop('Hud');this.scene.restart({stage:this.stage.id,world:this.worldId});}
 nextStage(){
  if(!this.complete||!this.saved||this.stage.id>=4)return;
  this.scene.stop('Hud');this.scene.restart({stage:this.stage.id+1,world:this.worldId});
 }
 leave(){if(this.talking||this.finishing)return;this.scene.stop('Hud');const focus=(this.worldId-1)*4+Math.min(3,this.stage.id-1+(this.complete&&this.saved?1:0));const data={chapter:2,world:this.worldId,focus};if(this.complete&&this.stage.boss&&this.saved&&this.finaleReady)this.scene.start('Cutscene',{slides:this.worldId===14?NEXUS_FINALE:this.worldId===13?OBSIDIAN_FINALE:this.worldId===12?MERCURY_FINALE:this.worldId===11?JADE_FINALE:this.worldId===10?GROVE_FINALE:this.worldId===9?AMBER_FINALE:OPAL_FINALE,next:'Map',nextData:{chapter:2,focus:this.worldId===14?55:(this.worldId-1)*4+4},music:this.worldId===14?'ending_part2':'map_part2'});else this.scene.start('WorldMap',data);}
}
