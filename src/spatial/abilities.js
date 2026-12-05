// Ability authority: all timers advance only in the fixed simulation step.
export const ABILITY={glideMax:1.65,glideFall:1.65,glideSpeed:5.8,poundSpeed:13,poundRadius:2.45,poundRecovery:.32,guardWindow:.8,guardCooldown:2.4};
export function abilityState(){return {glide:false,glideFuel:ABILITY.glideMax,pound:false,poundCooldown:0,slam:null,slamCount:0,guard:0,guardCooldown:0,guardBlocks:0};}
export function resetAbilities(s){const a=abilityState();a.slamCount=s.slamCount||0;a.guardBlocks=s.guardBlocks||0;Object.assign(s,a);}
export function tickAbilities(s,dt){s.guard=Math.max(0,s.guard-dt);s.guardCooldown=Math.max(0,s.guardCooldown-dt);s.poundCooldown=Math.max(0,s.poundCooldown-dt);if(s.slam){s.slam.ttl-=dt;if(s.slam.ttl<=0)s.slam=null;}}
export function startGuard(s){if(!s.grounded||s.guardCooldown>0||s.pound||s.poundCooldown>0||s.dash>0||s.attack>0)return false;s.guard=ABILITY.guardWindow;s.guardCooldown=ABILITY.guardCooldown;return true;}
export function absorbOrb(s){if(s.guard<=0||s.invuln>0)return false;s.guard=0;s.guardBlocks++;s.invuln=Math.max(s.invuln,.22);s.message='Rajada bloqueada pelo bastão!';return true;}
export function startPound(s){if(s.grounded||s.pound||s.poundCooldown>0||s.dash>0)return false;s.pound=true;s.glide=false;s.guard=0;s.attack=0;s.vel[1]=-ABILITY.poundSpeed;return true;}
export function updateGlide(s,dt,input){s.glide=!!input.glide&&!s.grounded&&!s.pound&&s.dash<=0&&s.vel[1]<0&&s.glideFuel>0;if(s.glide)s.glideFuel=Math.max(0,s.glideFuel-dt);}
export function finishPound(s){s.pound=false;s.poundCooldown=ABILITY.poundRecovery;s.slam={pos:[...s.pos],ttl:.42};s.slamCount++;}
