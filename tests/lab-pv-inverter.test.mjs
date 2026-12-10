import assert from "node:assert/strict";
import {gridFollowingSample,gridFollowingCurrent} from "../scripts/LabPVInverter.ts";
import {
 defaultPVGeneratorSettings, pvGeneratorCurrent, pvGeneratorLoadConductance,
 pvGeneratorMaximumPowerPoint, pvGeneratorStamp, validPVGeneratorSettings
} from "../scripts/LabPVGenerator.ts";
function close(actual,expected,tolerance=1e-8){
 assert(Math.abs(actual-expected)<=tolerance,`${actual} != ${expected}`);
}
function integrate(power,reactivePower){
 const N=4096,settings={voltageRms:230,frequency:50,power,reactivePower};
 let sumP=0,sumQ=0,sumI2=0;
 for(let n=0;n<N;n++){
  const time=n/(N*settings.frequency),phase=2*Math.PI*n/N;
  const {voltage,current}=gridFollowingSample({...settings,time});
  sumP+=voltage*current/N;
  sumQ+=(-Math.SQRT2*settings.voltageRms*Math.cos(phase))*current/N;
  sumI2+=current*current/N;
 }
 close(sumP,power,1e-7);
 close(sumQ,reactivePower,1e-7);
 close(Math.sqrt(sumI2),Math.hypot(power,reactivePower)/230,1e-7);
}
integrate(3000,0);
integrate(3000,1200);
integrate(0,-1500);
integrate(-500,0);
const p={voltageRms:230,frequency:50,power:3000,time:0.005};
close(gridFollowingCurrent(p),Math.SQRT2*3000/230);
assert.throws(()=>gridFollowingCurrent({...p,voltageRms:0}));

const generator = defaultPVGeneratorSettings;
assert(validPVGeneratorSettings(generator));
assert(!validPVGeneratorSettings({...generator, maximumPowerVoltage:500}));
assert(!validPVGeneratorSettings({...generator, maximumPowerCurrent:13}));
assert(!validPVGeneratorSettings({...generator, irradiance:Infinity}));
close(pvGeneratorCurrent(generator,0),11);
close(pvGeneratorCurrent(generator,320),10,4e-6);
close(pvGeneratorCurrent(generator,400),0,5e-6);
close(pvGeneratorCurrent({...generator,irradiance:500},320),5,4e-6);
const dark = {...generator,irradiance:0};
assert.equal(pvGeneratorMaximumPowerPoint(dark).current,0);
assert.equal(pvGeneratorLoadConductance(dark,1200),0);
assert.equal(pvGeneratorLoadConductance(generator,0),0);

const maximum = pvGeneratorMaximumPowerPoint(generator);
const {conductance,currentSource} = pvGeneratorStamp(generator,maximum.voltage+1);
for(const demand of [1,1500,3199,4000]){
 const load = pvGeneratorLoadConductance(generator,demand);
 const terminalVoltage = currentSource/(conductance+load);
 assert(terminalVoltage>=maximum.voltage-1e-8);
 close(terminalVoltage*terminalVoltage*load,Math.min(demand,maximum.voltage*maximum.current));
}
console.log("OK: P/Q y corriente RMS del inversor, curva FV y efecto de la irradiancia");
