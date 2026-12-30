'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const exec=require('node:child_process').execFileSync;
const root=path.resolve(__dirname,'..'),kit=path.join(root,'navigator');
const pack=require('../navigator/output/catalogue.json');
const {starter,heading}=require('../navigator/src/orientation.js');
const engine=require('../navigator/src/rank.js').create(pack);
const rows=q=>engine.search(q).rows.filter(r=>!r.weak);
const cli=(...args)=>exec(process.execPath,['scripts/navigate.cjs',...args],{cwd:kit,encoding:'utf8',stdio:['ignore','pipe','pipe']});
const object='conv-imagej-analyze-particles-summary';
const question='Count cells per image from fluorescence microscope images of DAPI-stained nuclei in cultured cells';
const limits=' without writing code, on a laptop without a GPU';
test('The guide, browser and README offer one prompt',()=>{
 const guide=fs.readFileSync(path.join(root,'docs/index.html'),'utf8');
 assert.equal(guide.match(/id="starter">([^<]+)<\/code>/)[1],starter);
 assert.equal(fs.readFileSync(path.join(root,'README.md'),'utf8').split(starter).length,2);
 assert.match(starter,/AGENTS.md/);
 assert.match(starter,/fresh clone.*new folder.*Leave existing copies alone/);
 assert(!starter.includes('prototype'));
});
test('Hardware and ease of use remain conditions and never imply a coding tool',()=>{
 for(const q of ['count cells on a laptop without writing code','Count cells on my laptop, no coding',question+limits]){
    const res=engine.search(q);
    assert(!res.location);
    assert(res.rows.slice(0,3).some(x=>x.record.id===object&&!x.weak));
    assert(res.rows[0].conditions.some(c=>c.id==='gui'));
 }
 const first=rows(question+limits)[0];
 assert(first.conditions.some(t=>t.id==='cpu'&&t.status==='silent'));
 const cliResults=cli(question+limits,'--compare');
 assert(cliResults.startsWith(heading));
 assert.match(cliResults,/No coding/);
 assert.match(cliResults,/CPU only/);
 assert.match(cliResults,/Analyze Particles/);
 assert.match(cliResults,/StarDist/);
 assert.doesNotMatch(cliResults,/one location at a time/);
});
test('A single negation can apply to two constraints in either order',()=>{
 const pref=require('../navigator/src/intent.js').preferences;
 for(const suffix of ['without a GPU or writing code','without writing code or a GPU','no coding or GPU','no GPU or scripts']){
   const q='Count cells on a laptop '+suffix;
   const opts=pref(q),result=engine.search(q);
   assert(opts.gui&&opts.cpu,q);
   assert(!result.location,q);
   assert.equal(result.rows[0].record.id,object);
   for(const id of ['cpu','gui'])assert(result.rows[0].conditions.some(item=>item.id===id));
 }
 assert(!pref('Count cells without writing code on a GPU laptop').cpu);
 assert(!pref('Choose an editor without a GPU or a web IDE').gui);
 const res=cli('Count cells on a laptop without a GPU or writing code','--compare');
 assert.match(res,/No coding/);
 assert.match(res,/CPU only/);
 assert.match(res,/ImageJ/);
});
test('Differentiate per-image counts, segmentations and specimen-specific measurements',()=>{
 for(const q of ['Can I count cells in microscope images without writing code?',question,question+limits]){
   const top=rows(q).slice(0,4);
   assert(top.some(r=>r.record.id===object));
   assert(top.some(r=>/cellpose|stardist|cellsam/i.test(r.record.name)));
   assert(!top.some(r=>/StomaVision|ROXAS/.test(r.record.name)));
 }
 assert.match(rows('Count stomata in leaf micrographs')[0].record.name,/StomaVision/);
 assert.match(rows('ROXAS')[0].record.name,/ROXAS/);
 assert(!rows('RNA gene count matrix').slice(0,5).some(x=>x.record.id===object));
 const filtered=engine.search('',{material:'micro',goal:'count'}).rows;
 assert(filtered.some(r=>r.record.id===object));
 assert.match(cli(question,'--detail','unit-picture-image','--check',object),/Wording found · Result unit · Image/);
});
test('Selected records outside the first list are checked directly and never laundered into verification',()=>{
 const later='conv-imagej-image-sequence';
 assert(!engine.search(question).rows.slice(0,50).some(x=>x.record.id===later));
 assert.match(cli(question,'--compare','--include',later),/Image Sequence/);
 assert.throws(()=>cli(question,'--after',JSON.stringify([later])));
 assert.throws(()=>cli(question,'--compare','--include','conv-retired-abc'));
 assert.throws(()=>cli(question,'--compare','--include',pack.records.find(r=>r.reference).id));
 assert.throws(()=>cli(question,'--compare','--verified','[]'));
 assert.match(cli('editor with local inference','--compare','--include','rca-snowflake-coco'),/Does not meet this filter/);
 assert.doesNotMatch(cli('editor with local inference','--compare'),/Snowflake/);
 assert.match(cli('qzzxzzqxxvzz','--compare'),/No close matches/);
});
test('Real coding tool requests retain inference requirements',()=>{
 for (const q of ['editor with local inference','I want a coding assistant that runs the model locally']){
   const res=engine.search(q);
   assert.equal(res.location?.kind,'inference');
   assert(res.rows.length>0&&res.rows.every(x=>pack.locations[x.record.id].inference));
 }
});
