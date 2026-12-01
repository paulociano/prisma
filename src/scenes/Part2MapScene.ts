import Phaser from 'phaser';
import {ensureWorld} from '../systems/Loader';
import {loadSave} from '../systems/Save';
import {part2Unlocked} from '../world/Part2';
// Compatibility with older cutscene destinations: always redirect to the shared map scenes.
export class Part2MapScene extends Phaser.Scene{
 constructor(){super('Part2Map');}
 create(data:{opal?:boolean;world?:number}={}){
  if(!part2Unlocked(loadSave())){this.scene.start('Map');return;}
  ensureWorld(this,8,()=>{if(data.world&&data.world>=8&&data.world<=14)ensureWorld(this,data.world,()=>this.scene.start('WorldMap',{chapter:2,world:data.world}));else this.scene.start('Map',{chapter:2});});
 }
}
export function enterPart2(scene:Phaser.Scene){
 if(!part2Unlocked(loadSave())||scene.data.get('part2Entering'))return;
 scene.data.set('part2Entering',true);
 scene.events.once('shutdown',()=>scene.data.set('part2Entering',false));
 ensureWorld(scene,8,()=>scene.scene.start('Map',{chapter:2}));
}
