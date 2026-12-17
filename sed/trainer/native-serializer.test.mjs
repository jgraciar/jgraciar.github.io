import assert from "node:assert/strict";
import {parse} from "./parser.mjs";
import {serializeNative} from "./native-serializer.mjs";
const samples=[
"1\n2 3 99 7 8 10 20 30 40\n1 7400 50 60\n",
"Version 0.9.7\n1\n2 10 20 30 40 99 7\n0\n1\n3 99 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16\n1\n7400 99 14 50 60 91 92 93 94 7\n"
];
for(const source of samples){
 const p=parse(source);
 assert.deepEqual(parse(serializeNative(p)),p);
 p.chips[0].x+=20;p.wires[0].points[0]+=5;
 const q=parse(serializeNative(p));
 assert.equal(q.chips[0].x,p.chips[0].x);
 assert.deepEqual(q.wires[0].points,p.wires[0].points);
 assert.equal(q.wires[0].nativeRecord[p.version==="0.9.7"?1:2],99);
 if(p.version==="0.9.7"){assert.equal(q.chips[0].nativeRecord[1],99);assert.equal(q.modules[0].nativeRecord[5],99)}
 p.chips[0].x=NaN;assert.throws(()=>serializeNative(p));
}
assert.throws(()=>serializeNative({...parse(samples[0]),version:"unknown"}));
console.log("Native serializer: observed layouts, edits and opaque fields OK");
