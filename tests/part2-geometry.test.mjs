import test from 'node:test';
import assert from 'node:assert/strict';
import {hasFooting,decorFits,surfaceArtHeight,oneWayLanding,restorationQuota,safeAnchor} from '../.debug/part2Geometry.mjs';
import {auditPart2} from '../.debug/part2Audit.mjs';
test('decor requires real support and clear headroom',()=>{const floor={x:0,y:640,w:500,h:80},wall={x:200,y:480,w:64,h:160};const f={x:150,y:640,halfWidth:30,height:100};assert.ok(hasFooting([floor],f));assert.equal(hasFooting([floor,wall],{...f,x:220}),false);assert.equal(hasFooting([floor],{...f,x:490}),false);assert.equal(decorFits([floor],f,[{x:160,y:640}]),false);assert.ok(decorFits([floor],f,[]));assert.equal(safeAnchor([floor],150,640).y,594);});
test('one-way ledges allow upward and deliberate downward passage',()=>{assert.ok(oneWayLanding(490,500,100,0));assert.equal(oneWayLanding(490,500,-100,0),false);assert.equal(oneWayLanding(530,500,100,0),false);assert.equal(oneWayLanding(490,500,100,.2),false);assert.equal(surfaceArtHeight(24,.25)*.75,24);assert.equal(restorationQuota(6),4);assert.equal(restorationQuota(7),5);});
test('audit covers all 20 integrated stages without invalid spawn or terrain dimensions',()=>{const report=auditPart2();assert.equal(report.length,20);for(const s of report)assert.ok(!s.issues.some(x=>x.startsWith('spawn:')||x.startsWith('invalid terrain')),JSON.stringify(s));});
