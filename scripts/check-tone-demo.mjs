import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const protocolSource = fs.readFileSync('public/tools/pure-tone-demo/protocol.js', 'utf8');
const {FREQUENCIES,EARS,REFERENCE_RMS,defaultOffsets,validateOffsets,toneRms,toneChannels,normalizeReference,makePlan,summarize}
  = await import('data:text/javascript;base64,' + Buffer.from(protocolSource).toString('base64'));

const rms = values => Math.sqrt(values.reduce((sum,value)=>sum+value*value,0)/values.length);
assert.equal(validateOffsets(defaultOffsets()),true);
for (const invalid of [NaN,Infinity,-61,1,null,undefined]) {
  const config=defaultOffsets(); config.right[1000]=invalid;
  assert.equal(validateOffsets(config),false);
  assert.throws(()=>toneRms(invalid));
}
assert.equal(toneRms(0),REFERENCE_RMS);
assert.ok(Math.abs(toneRms(-30)/REFERENCE_RMS-10**(-30/20))<1e-12);
for (const rate of [44100,48000]) for (const frequency of FREQUENCIES) for (const ear of EARS) {
  const channels=toneChannels(rate,frequency,ear,-30), active=channels[ear==='right'?1:0],silent=channels[ear==='right'?0:1];
  assert.equal(active.length,rate);
  assert.ok(silent.every(value=>value===0),'opposite ear must be exactly silent');
  assert.equal(active[0],0); assert.equal(Math.abs(active.at(-1)),0);
  assert.ok(Math.abs(rms(active.slice(rate/10,rate*9/10))-toneRms(-30))<1e-9,'plateau RMS matches configured gain');
  let sine=0,cosine=0;
  for(let i=rate/10;i<rate*9/10;i++) { sine+=active[i]*Math.sin(2*Math.PI*frequency*i/rate); cosine+=active[i]*Math.cos(2*Math.PI*frequency*i/rate); }
  assert.ok(Math.abs(cosine)<1e-5); assert.ok(sine>0,'frequency and phase match');
  assert.ok(active.every(value=>Number.isFinite(value)&&Math.abs(value)<1));
}
assert.throws(()=>toneChannels(48000,500,'right',-30));
assert.throws(()=>normalizeReference([new Float32Array(10)]));

// Compare directly against the unchanged iDIN normalization function, not a second interpretation.
const app=fs.readFileSync('public/tools/digit-in-noise-test/js/app.js','utf8');
const mono=app.slice(app.indexOf('function mixToMonoArray('),app.indexOf('function rms('));
const normalize=app.slice(app.indexOf('function normalizeAudioBuffer('),app.indexOf('/* ========== LOAD AUDIO'));
const buffer=channels=>({numberOfChannels:channels.length,length:channels[0].length,sampleRate:48000,getChannelData:index=>channels[index]});
const legacy=vm.createContext({Float32Array,audioContext:{createBuffer:(n,length)=>buffer(Array.from({length:n},()=>new Float32Array(length)))}});
vm.runInContext(mono+normalize,legacy);
for (const count of [1,2]) {
  const channels=Array.from({length:count},(_,c)=>Float32Array.from({length:4800},(_,i)=>.1*Math.sin(i*.3+c*.1)));
  legacy.input=buffer(channels);
  const original=vm.runInContext('normalizeAudioBuffer(input, 0.05)',legacy);
  const actual=normalizeReference(channels);
  for(let c=0;c<count;c++) assert.deepEqual(actual[c],original.getChannelData(c));
}
const plan=makePlan();
assert.equal(plan.length,21);
assert.equal(plan.filter(t=>t.catch).length,3);
for(const ear of EARS) for(const frequency of FREQUENCIES) assert.equal(plan.filter(t=>t.ear===ear&&t.frequency===frequency).length,3);
const complete=plan.map(t=>({...t,heard:!t.catch}));
assert.equal(summarize(complete).outcome,'demo_pass');
const oneMiss=complete.map(t=>({...t,heard:t.catch?false:t.repeat!==1}));
assert.equal(summarize(oneMiss).outcome,'demo_pass');
const oneFailedFrequency=complete.map(t=>({...t,heard:t.ear==='left'&&t.frequency===4000?t.repeat===1:t.heard}));
assert.equal(summarize(oneFailedFrequency).outcome,'demo_recheck');
assert.equal(summarize(complete.map(t=>({...t,heard:true}))).outcome,'unreliable');
assert.equal(summarize(complete.slice(1)).complete,false);
assert.equal(summarize([...complete.slice(0,-1),complete[0]]).complete,false);
const entry=fs.readFileSync('public/tools/pure-tone-demo/app.js','utf8');
assert.doesNotMatch(entry,/localStorage|sessionStorage|\/api\/|method:\s*['"]POST/,'demo must not use production persistence');
assert.match(entry,/actualDbHL: null/);
assert.match(entry,/measuredBySoftware: false/);
assert.match(entry,/demoOnly: true, clinicalUse: false/);
console.log('PASS tone demo: gain, per-ear routing, frequencies, envelopes, exact iDIN normalization, repeated response rules, silent-check reliability, incomplete records and production isolation');
