export const OPAL_ART={bg_far:[2048,1024],bg_mid:[1536,1024,3,2],bg_near:[1536,1024,3,2],bridge_top:[1024,1024],boss_idle_front:[1024,1024,2,2],boss_attack_front:[1536,1024,3,2],boss_end_front:[1024,1024,2,2]};
export const opalKey=name=>'w8_'+name;

// Add a world here after its full art batch is uploaded. Original campaign remains independent.
export const AMBER_ART={...OPAL_ART,ground_top:[1024,1024],terrain_wall:[1024,1024],props:[1536,1024,3,2]};
export const GROVE_ART={...AMBER_ART};
export const JADE_ART={...AMBER_ART};
export const MERCURY_ART={...AMBER_ART};
export const WORLD_ART={8:OPAL_ART,9:AMBER_ART,10:GROVE_ART,11:JADE_ART,12:MERCURY_ART,13:{boss_idle_front:[1024,1024,2,2],boss_attack_front:[1536,1024,3,2],boss_end_front:[1024,1024,2,2]}};
export const worldArtKey=(world,name)=>'w'+world+'_'+name;
export const worldArtEntries=()=>Object.entries(WORLD_ART).flatMap(([world,contract])=>Object.entries(contract).map(([name,spec])=>({world:Number(world),name,key:worldArtKey(world,name),spec})));
