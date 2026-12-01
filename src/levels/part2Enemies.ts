// Chapter II enemy behavior, deterministic and independently testable.
export type ChapterWorld=8|9|10|11|12|13|14;
export type AttackKind='none'|'gust'|'ember'|'root'|'current';
export type EnemyPhase='patrol'|'warning'|'active'|'recovery';
export type EnemyProfile={attack:AttackKind;period:number;warning:number;active:number;recovery:number;reach:number;speed:number;amplitude:number};
export function enemyProfile(world:ChapterWorld,air:boolean):EnemyProfile{
 if(world===8)return air?{attack:'gust',period:5.2,warning:.8,active:.55,recovery:1.15,reach:310,speed:260,amplitude:25}:{attack:'none',period:4,warning:0,active:0,recovery:0,reach:0,speed:0,amplitude:0};
 if(world===9)return air?{attack:'ember',period:4.6,warning:.9,active:.35,recovery:1.6,reach:370,speed:320,amplitude:22}:{attack:'none',period:4,warning:0,active:0,recovery:0,reach:0,speed:0,amplitude:0};
 if(world===10)return air?{attack:'none',period:4,warning:0,active:0,recovery:0,reach:0,speed:0,amplitude:30}:{attack:'root',period:5.1,warning:1,active:.55,recovery:1.35,reach:155,speed:0,amplitude:0};
 if(world===13)return air?{attack:'ember',period:5,warning:1,active:.4,recovery:1.5,reach:350,speed:285,amplitude:30}:{attack:'root',period:5.4,warning:1,active:.5,recovery:1.5,reach:140,speed:0,amplitude:0};
 if(world===14)return air?{attack:'gust',period:4.8,warning:.9,active:.45,recovery:1.4,reach:325,speed:300,amplitude:35}:{attack:'none',period:4,warning:0,active:0,recovery:0,reach:0,speed:0,amplitude:0};
 if(world===12)return {attack:'none',period:4,warning:0,active:0,recovery:0,reach:0,speed:0,amplitude:air?24:0};
 return air?{attack:'current',period:5.6,warning:.8,active:.45,recovery:1.45,reach:330,speed:275,amplitude:55}:{attack:'none',period:4,warning:0,active:0,recovery:0,reach:0,speed:0,amplitude:0};
}
export function enemyCycle(profile:EnemyProfile,time:number,offset:number){
 const t=Math.max(0,time+offset),cycle=Math.floor(t/profile.period),local=t%profile.period;
 const start=profile.period-profile.warning-profile.active-profile.recovery;
 const phase:EnemyPhase=profile.attack==='none'||local<start?'patrol':local<start+profile.warning?'warning':local<start+profile.warning+profile.active?'active':'recovery';
 return {phase,cycle};
}
export function inRange(x:number,y:number,px:number,py:number,reach:number):boolean{
 return Math.abs(x-px)<=reach&&Math.abs(y-py)<=175;
}
export function canRestoreEnemy(world:ChapterWorld,air:boolean,kind:'staff'|'shot'|'pound'|'stomp',phase:EnemyPhase,clock:number,fromX:number,enemyX:number,facing:number):boolean{
 const impact=kind==='pound'||kind==='stomp';
 if(world===8)return air||impact;
 if(world===9)return air?phase==='recovery':clock>=.68;
 if(world===10)return air?(clock>=.45||kind==='shot'):impact||phase==='recovery';
 if(world===13)return impact||phase==='recovery'||(air&&kind==='shot');
 if(world===14)return impact||!air||phase==='recovery'||kind==='staff';
 if(world===12)return !air||clock>=.65||impact;
 return air||impact||(fromX-enemyX)*facing<=0;
}
