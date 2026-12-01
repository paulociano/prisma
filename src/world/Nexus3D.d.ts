export function nexusPose(phase:string,age:number,time:number,reduced?:boolean,restoration?:number):{coreScale:number;coreRotation:number;fragments:{x:number;y:number;z:number;rx:number;ry:number;rz:number;color:number}[]};
export class Nexus3D{
 constructor(size?:number);
 readonly canvas:HTMLCanvasElement;
 render(phase:string,age:number,time:number,reduced:boolean,restoration?:number):boolean;
 dispose():void;
}
