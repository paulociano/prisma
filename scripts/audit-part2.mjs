import fs from 'node:fs';
import {auditPart2} from '../.debug/part2Audit.mjs';
const report=auditPart2();fs.writeFileSync('.debug/part2-geometry-audit.json',JSON.stringify(report,null,2));
for(const s of report)console.log('PART2 AUDIT '+s.world+'-'+s.stage+' '+s.slabs+' surfaces '+s.foes+' creatures: '+(s.issues.join('; ')||'no static anchor warnings'));
console.log('PART2 AUDIT '+report.length+' stages, '+report.reduce((n,s)=>n+s.issues.length,0)+' warnings; not a full traversal proof');
