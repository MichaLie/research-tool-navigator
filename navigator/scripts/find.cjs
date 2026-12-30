#!/usr/bin/env node
'use strict';
const data=require('../output/catalogue.json'),{create}=require('../src/rank.js');
const guide=require('../src/orientation.js');
const display=require('../src/presentation.js');
try{main(process.argv.slice(2));}
catch(e){console.error('find: '+e.message);process.exitCode=2;}
function main(args){
args=args.flatMap(a=>a.startsWith('--location=')?['--location',a.slice(11)]:[a]);
function option(flag,defaultValue){
 const i=args.indexOf(flag);
 if(i===-1)return defaultValue;
 if(i===args.length-1||args[i+1].startsWith('--')) throw new Error('Value required for '+flag);
 return args.splice(i,2)[1];
}
function flag(f){const i=args.indexOf(f);if(i<0)return false;args.splice(i,1);return true;}
if(flag('--help')||!args.length){console.log(guide.heading,guide.scope,guide.start,guide.retry);console.log('node scripts/find.cjs "question" [--limit 50] [--json] [--type bfm|asa|conv|rca] [--section FIELD] [--material KEY] [--goal KEY] [--species WORD] [--tier task|example|excerpt|documented|conditional|partial|exploratory] [--location client|inference|controlled] [--local] [--open] [--references] [--details | --detail KEY]\nTask filters select multi-step examples. The example filter also includes individual worked examples and excerpt selects records with source passages. Other tiers describe search clues only. Use --id ID to inspect a full record or --browse [--section FIELD] for an alphabetical list without a keyword filter. Use --facets to see available material and goal keys. Use --details with a question to see optional wording matches, then --detail KEY after a choice.');return;}
const detail=option('--detail',null),menu=flag('--details');
if(menu&&detail!==null)throw Error('Use either --details or --detail KEY.');
if((menu||detail!==null)&&(['--facets','--id','--browse','--references'].some(f=>args.includes(f))||detail===''))throw Error('Use details with a question and eligible records only.');
if(flag('--facets')){
 const index=create(data);
 console.log(JSON.stringify({material:index.options('material'),goal:index.options('goal')},null,2));
 return;
}
const id=option('--id',''),broad=flag('--browse'),json=flag('--json'),references=flag('--references');
const limit=Number(option('--limit',broad?String(data.records.length):'50'));
const filters={type:option('--type',''),material:option('--material',''),goal:option('--goal',''),section:option('--section',''),species:option('--species',''),tier:option('--tier',''),local:flag('--local'),location:option('--location',''),open:flag('--open')};
if(filters.local&&filters.location)throw Error('Use either --local (model on this device) or --location.');
if(!Number.isInteger(limit)||limit<1||limit>data.records.length||args.some(a=>a.startsWith('--')))throw Error('Use --help to check arguments.');
for(const axis of ['material','goal'])if(filters[axis]&&!Object.hasOwn(data.axes[axis],filters[axis]))throw Error('Unknown '+axis+' key. Use --facets to see the available keys.');
if(filters.type&&!['bfm','asa','conv','rca'].includes(filters.type))throw Error('Unknown resource type. See --help.');
if(filters.tier&&!['task','example','excerpt','documented','conditional','partial','exploratory','reference'].includes(filters.tier))throw Error('Unknown evidence tier. See --help.');
if(id){
 const r=data.records.find(x=>x.id===id);if(!r)throw Error('Unknown ID');
 console.log(JSON.stringify({record:r,modelLocation:data.locations?.[id]||null,review:data.pilot.records[id]||null,localTerms:data.taskVocabulary[id]||[],tags:data.facets[id]||null,accessCheck:data.searchNotes?.[id]?.accessNote||null},null,2));return;
}
const q=broad?'':args.join(' ').trim();
if(!broad&&!q)throw Error('Give a question or use --browse.');
const engine=create(data);
if(menu||detail!==null){
 const base=engine.search(q,filters);
 const groups=base.rows.length&&!base.rows[0].exact?base.details:[];
 if(menu){
    const note=guide.scope+' Main results mentioning each option. Zero means unconfirmed.';
    if(json)console.log(JSON.stringify({manifest:data.pilot.manifest,note,groups}));
    else {
      console.log(guide.heading);console.log(note);
      if(!groups.length)console.log('No optional details for this search.');
      for(const g of groups){
        console.log(g.title);
        for(const row of g.choices)console.log('  '+row.id+' | '+row.label+' | '+row.count);
      }
    }
    return;
 }
 if(!groups.some(g=>g.choices.some(c=>c.id===detail)))throw Error('Choose a detail offered by --details with the same question and filters.');
 filters.detail=detail;
}
const out=engine.search(q,filters),matches=references?out.refs:out.rows;
const hits=matches.slice(0,limit).map(x=>{
 const r=x.record;
 const v=display.present(data,x,q);
 return {id:r.id,name:r.name,modelLocation:data.locations?.[r.id]||null,setup:v.context,checkFirst:v.check,clarification:x.clarification,tags:data.facets[r.id]||null,support:data.pilot.records[r.id]?.support||null,worked:data.pilot.records[r.id]?.worked||null,task:data.pilot.records[r.id]?.task||null,taskExact:!!x.taskExact,taskConditions:x.taskConditions||[],taskHit:!!x.taskHit,actionClues:x.actionClues,tier:x.tier,contribution:x.contribution,weak:x.weak,named:x.named||x.exact,input:r.given,output:r.produces||r.uses,field:r.section,caution:display.useful(x.caution),conditions:x.conditions,matched:x.matches.map(t=>t.via),url:r.url};
});
const orientation={heading:guide.heading,notice:hits.length?guide.notice:guide.scope,
  hint:hits.length?guide.retry:((broad?'No close matches with these filters.':guide.empty)+' '+guide.next)};
if(json)console.log(JSON.stringify({manifest:data.pilot.manifest,orientation,location:out.location?.kind,locationNote:out.location?.message,count:matches.length,shownByDefault:matches.filter(x=>!x.weak).length,checks:require('../src/intent.js').checksFor(q),unmatched:out.missing,understood:out.view,hits}));
else{
 console.log(orientation.heading);
 console.log(orientation.notice);
 if(out.location)console.log(out.location.message);
 console.log(orientation.hint);
 console.log(matches.length+(matches.length===1?' candidate':' candidates')+' · '+hits.length+' shown. A word match alone cannot establish suitability.');
 const reminder=display.reminder(q);
 if(reminder&&hits.length)console.log(reminder);
 for(const note of out.view.details)if(hits.length)console.log(note);
 for(const h of hits)console.log([h.id,h.name,h.setup,(h.input||'unspecified').slice(0,95)+' → '+(h.output||'unspecified').slice(0,130),h.checkFirst,h.weak?'weak':''].filter(Boolean).join(' | '));
}
}
