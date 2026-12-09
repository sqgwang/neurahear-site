import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const root = 'public/tools/digit-in-noise-test/';
const source = fs.readFileSync(root + 'admin.js', 'utf8');
const records = Array.from({length:1005},(_,i)=>({
  _id:'row-'+i, sessionId:'session-'+i, participantId:'PID-'+i,
  userInfo:{ pid:'PID-'+i, stimLang:i%2?'mandarin':'cantonese', dateOfBirth:'1960-02-03', testConditions:['3f','3b'], ...(i%3===0?{projectId:'jc-hearing-care'}:{}) },
  meta:{ nFormalTrials:i%5?48:24, ...(i%3===1?{projectId:'jc-hearing-care'}:{}), completionMode:{'3f':'independent','3b':'staff_assisted'} },
  trials:[{condition:'3f',practice:false,response:'',correct:false,responseType:'not_heard',enteredBeforeNotHeard:'2',rt_ms:250}]
}));
records[1004].participantId = 'jc-hearing-care in PID is not a project';
records[1002].participantId = 'ID, "quoted"\nline';
const baseline = JSON.stringify(records);

function harness(data=records, saved='') {
  const nodes=new Map(), listeners={}, requests=[], downloads=[], blobs=new Map();
  const storage=new Map([['idin_admin_project_filter',saved]]);
  const node=id=>{
    if(!nodes.has(id)) nodes.set(id,{value:'',style:{},innerHTML:'',textContent:'',disabled:false,handlers:{},
      addEventListener(type,fn){this.handlers[type]=fn;},querySelectorAll(){return[];}});
    return nodes.get(id);
  };
  let override;
  const response=body=>({ok:true,headers:{get:()=> 'application/json'},json:async()=>body});
  const env={ console:{log(){},warn(){},error(){}}, Blob, AbortController, setTimeout,clearTimeout,
    location:{protocol:'https:'},alert(){},
    localStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)},
    URL:{createObjectURL:blob=>{const id='blob:'+blobs.size;blobs.set(id,blob);return id;}},
    document:{querySelector:selector=>node(selector.slice(1)),getElementById:node,
      addEventListener:(type,fn)=>{listeners[type]=fn;},
      createElement:()=>({click(){downloads.push({filename:this.download,blob:blobs.get(this.href)});}})},
    fetch:async(path,options={})=>{
      assert.ok(!options.method || options.method==='GET','listing/export must never write server data');
      const url=new URL(path,'https://local.test'); requests.push(url);
      if(url.pathname==='/api/me') return response({user:{username:'local-viewer',role:'viewer'}});
      assert.equal(url.pathname,'/api/results');
      if(override) return response(await override(url,options));
      const q=(url.searchParams.get('search')||'').toLowerCase();
      const matching=data.filter(rec=>!q||JSON.stringify(rec).toLowerCase().includes(q));
      const offset=Number(url.searchParams.get('offset'));
      return response({total:matching.length,items:matching.slice(offset,offset+500)});
    }
  };
  env.window=env;
  vm.runInNewContext(source.replace('  // ===== Bootstrap =====',
    'window.qa={loadList,applyDashboardFilters,exportCurrentSummaryCSV,exportCurrentTrialsCSV,fetchMatchingResults,getItems:()=>currentItems};\n  // ===== Bootstrap ====='),env);
  return {node,env,requests,downloads,storage,start:()=>listeners.DOMContentLoaded(),override:fn=>{override=fn;}};
}

// RFC 4180 reader verifies commas, double quotes and multiline participant IDs.
function parseCSV(text) {
  const rows=[]; let row=[],cell='',quoted=false;
  for(let i=0;i<text.length;i++) {
    const c=text[i];
    if(c==='"') { if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted; }
    else if(c===','&&!quoted){row.push(cell);cell='';}
    else if(c==='\n'&&!quoted){row.push(cell);rows.push(row);row=[];cell='';}
    else cell+=c;
  }
  assert.equal(quoted,false); row.push(cell);rows.push(row);return rows;
}
const h=harness();
await h.start();
assert.equal(h.env.qa.getItems().length,1005,'all pages must load, including records after 500');
assert.deepEqual(h.requests.filter(u=>u.pathname==='/api/results').map(u=>u.searchParams.get('offset')),['0','500','1000']);
h.node('filterProject').value='jc-hearing-care';
await h.node('filterProject').handlers.change();
await new Promise(setImmediate);
const jc=records.filter(rec=>(rec.userInfo.projectId||rec.meta.projectId)==='jc-hearing-care');
assert.equal(h.env.qa.getItems().length,jc.length);
assert.equal(h.storage.get('idin_admin_project_filter'),'jc-hearing-care');
assert.ok(h.node('list').innerHTML.includes('JC Hearing Care'));
assert.ok(!h.node('list').innerHTML.includes('in PID is not a project'));
h.env.qa.exportCurrentSummaryCSV(); h.env.qa.exportCurrentTrialsCSV();
for(const download of h.downloads) {
  assert.match(download.filename,/^idin_jc_hearing_care_(summary|trials)_/);
  const rows=parseCSV(await download.blob.text()); const headers=rows.shift();
  assert.equal(rows.length,jc.length);
  assert.ok(rows.every(row=>row[headers.indexOf('projectId')]==='jc-hearing-care'));
  assert.ok(rows.some(row=>row[headers.indexOf('participantId')]==='ID, "quoted"\nline'));
  assert.ok(rows.every(row=>row.length===headers.length));
  if(download.filename.includes('_trials_')) {
    assert.ok(rows.every(row=>row[headers.indexOf('responseType')]==='not_heard'));
    assert.ok(rows.every(row=>row[headers.indexOf('completionMode')]==='independent'));
    assert.ok(rows.every(row=>row[headers.indexOf('correct')]==='false'));
  }
}
h.node('filterLang').value='cantonese'; h.node('filterCompletion').value='complete';
await h.env.qa.loadList();
assert.ok(h.env.qa.getItems().every(rec=>rec.userInfo.stimLang==='cantonese'&&rec.meta.nFormalTrials===48));
h.node('q').value='PID-6'; await h.env.qa.loadList();
assert.ok(h.env.qa.getItems().every(rec=>rec.participantId.includes('PID-6')));
const conflicting={userInfo:{projectId:'another-project'},meta:{projectId:'jc-hearing-care'}};
assert.equal(h.env.qa.applyDashboardFilters([conflicting]).length,0);
assert.equal(JSON.stringify(records),baseline,'filter/export must not rewrite records');
const restored=harness(records,'jc-hearing-care'); await restored.start();
assert.equal(restored.node('filterProject').value,'jc-hearing-care');
assert.equal(restored.env.qa.getItems().length,jc.length);
console.log('PASS project identity, legacy/meta-only records, >500 pagination, remembered filter, combined filters, full summary/trial CSV and immutable data');

// Reject partial loads, duplicate pages and changing totals; never export stale rows.
for(const mode of ['error','empty','duplicate','changed']) {
  const failed=harness();
  failed.override(async url=>{
    const offset=Number(url.searchParams.get('offset'));
    if(offset===0) return {total:1005,items:records.slice(0,500)};
    if(mode==='error') throw new Error('Offline');
    if(mode==='empty') return {total:1005,items:[]};
    if(mode==='duplicate') return {total:1005,items:records.slice(0,500)};
    return {total:1006,items:records.slice(500,1000)};
  });
  await failed.env.qa.loadList();
  assert.equal(failed.env.qa.getItems().length,0);
  assert.equal(failed.node('btnExportSummary').disabled,true);
  assert.equal(failed.node('btnExportTrials').disabled,true);
  assert.equal(failed.node('count').textContent,'Results unavailable');
}
const racing=harness(); let release;
racing.override(url=>url.searchParams.get('search')==='slow' ? new Promise(resolve=>{release=resolve;}) : {total:1,items:[records[0]]});
racing.node('q').value='slow'; const old=racing.env.qa.loadList();
await new Promise(setImmediate);
racing.node('q').value=''; racing.node('filterProject').value='jc-hearing-care';
await racing.env.qa.loadList();
release({total:1,items:[records[2]]}); await old;
assert.equal(racing.env.qa.getItems()[0]._id,records[0]._id,'late response cannot replace current project results');
console.log('PASS loading/failure export lock, changing snapshots and stale-response protection');
