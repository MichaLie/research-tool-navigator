// Read-only display choices. Do not feed these labels into ranking, evidence or proof.
(function(root){
'use strict';
const intent=typeof module==='object'&&module.exports?require('./intent.js'):root.Intent;
const generic=new Set([
 'Check organism or imaging compatibility before use.',
 'Check the input format, output level and compatibility with your material in the source.',
 'Check the source for access and reuse terms.',
 'Check software access, version and reuse terms.',
 'Check the documentation for access and reuse terms.',
 'Check the resource documentation',
 'Check the example version, software access and reuse terms.'
]);
const useful=s=>s && !generic.has(s.trim())?s.trim():'';
const unique=items=>[...new Set(items.filter(Boolean))];
const types={bfm:'Foundation model',conv:'Conventional tool',asa:'Scientific agent',rca:'Coding assistant'};
const conventional=[
 ['Python',/^(?:pandas\.pydata\.org|docs\.scipy\.org|numpy\.org|seaborn\.pydata\.org|scikit-(?:image|learn)\.org|www\.statsmodels\.org|scanpy\.scverse\.org|biopython\.org|squidpy\.(?:readthedocs\.io|scverse\.org)|networkx\.org|scikit-allel\.readthedocs\.io|docs\.plantcv\.org)$/],
 ['R',/^(?:cran\.r-project\.org|search\.r-project\.org|stat\.ethz\.ch|(?:[a-z0-9-]+\.)?tidyverse\.org|r\.igraph\.org|docs\.ropensci\.org|(?:veganDevs|r-spatial|rspatial)\.github\.io)$/i],
 ['Desktop app',/^(?:imagej\.net|slicer\.readthedocs\.io|manual\.audacityteam\.org|cellprofiler-manual\.s3\.amazonaws\.com)$/]
];
// These describe the documented route only. They never imply an exclusive route or a price.
function interfaceName(r,p){
 if(r.type!=='conv'||r.reference)return '';
 const host=new URL(r.url).hostname.toLowerCase();
 const needs=[r.given,p?.support?.needs].filter(Boolean).join(' ');
 if(/\bdesktop (?:gui|application|app)\b/i.test(needs))return 'Desktop app';
 if(/\b(?:an? |the )?R data frame\b/.test(needs))return 'R';
 if(/\bpandas DataFrame\b/.test(needs))return 'Python';
 if(/^Excel · /.test(r.name)&&host==='support.microsoft.com')return 'Spreadsheet';
 if(/^Power Query · /.test(r.name)&&host==='learn.microsoft.com')return 'Power Query';
 if(/^(?:www\.)?bioconductor\.org$/.test(host)&&/\/packages\//.test(r.url))return 'R · Bioconductor';
 return conventional.find(([,re])=>re.test(host))?.[0]||'';
}
function species(p){
 if(p?.allowedSpecies?.length)return p.allowedSpecies.join(', ');
 if(['human','mouse','human or mouse'].includes(p?.organism))return p.organism;
 if(p?.organism==='multiple')return 'multiple species';
 return '';
}
function accessSummary(r,needs){
 const v=useful(r.access),out=[];
 if(v && v.length<=55 && !/;/.test(v))out.push(v.replace('Open code + weights','Open code and weights'));
 else if(/^Open code \+ weights[:;(]/i.test(v))out.push('Open code and weights');
 else if(/^Open code, gated weights/i.test(v))out.push('Gated weights');
 else if(/\brequires? (?:an )?approved access request\b/i.test(needs))out.push('Approval required');
 if(/\bPython library\b/i.test(v)&&r.type==='bfm')out.push('Python library');
 if(/\bcheckpoints? download automatically\b/i.test(v))out.push('Automatic checkpoint download');
 if(r.noncommercial&&!out.some(x=>/non.?commercial/i.test(x)))out.push('Non-commercial terms apply');
 if(/(?:^|[.!] )Requires (?:an? )?(?:CUDA )?GPUs?\b/i.test(v))out.push('GPU required');
 else if(/\b(?:GPUs?|CUDA|VRAM)\b/i.test(v+' '+needs))out.push('Check hardware needs');
 return unique(out).join(' · ');
}
function reminder(q){
 if(!q)return '';
 const {gui,cpu}=intent.preferences(q);
 if(gui||cpu)return 'Check '+(gui&&cpu?'both the point-and-click steps and CPU support':gui?'which steps work without coding':'which steps run on a CPU')+' before choosing.';
 const flags=intent.checksFor(q);
 const units=unique(intent.scopePlan(q).filter(x=>x.id==='unit').map(x=>x.unit));
 if(units.length&&flags.some(x=>x.field==='level'))return 'Check that the output includes '+units.map(u=>'a representation per '+u).join(' and ')+'.';
 const prompts={level:'Check the unit for each result.',identity:'Check how results link to the original identifiers.',prerequisite:'Check which additional inputs are required.',uncertainty:'Check which measure of uncertainty the tool reports.'};
 return prompts[flags[0]?.field]||'';
}
function present(pack,x,q=''){
 const r=x.record,p=pack.pilot.records[r.id],needs=p?.support?.needs||'';
 const route=interfaceName(r,p),taxon=r.type==='bfm'?species(p):'';
 const access=accessSummary(r,needs);
 const context=unique([route,taxon&&taxon[0].toUpperCase()+taxon.slice(1),access]).join(' · ');
 const conflicts=intent.unresolved(x.conditions||[]).filter(c=>!['gui','cpu'].includes(c.id)||c.status==='contradicted').map(c=>intent.explainCondition(c));
 const specific=useful(x.caution),limit=useful(x.contribution?.limit),note=useful(p?.note);
 const entry=pack.searchNotes?.[r.id]?.accessNote;
 const noCode=intent.preferences(q).gui;
 const coding=noCode&&['R','R · Bioconductor','Python'].includes(route)?'This entry describes '+(route==='Python'?'a Python':'an R')+' function. A point-and-click option is unconfirmed.':'';
 // Prioritize an actual mismatch, then a requirement relevant to using this tool.
 const required=needs&&/^(?:The (?:desktop GUI|released interface|measurements)|Choose a checkpoint|Downloading|This (?:tool|model) requires)/i.test(needs)?needs:'';
 const given=r.given||'';
 let inputCheck='';
 if(r.type==='bfm'&&/\b(?:vectors?|embeddings?|representations?)\b/i.test(q)){
   if(/gene identifiers.*align.*reference gene list/i.test(given))inputCheck='Confirm that your gene identifiers match the model’s reference list.';
   else if(/tokenized expression/i.test(given)&&/\bcounts?\b/i.test(q))inputCheck='Confirm how to convert your counts into the tokens this model expects.';
   else if(/raw [^.;]{0,40}UMI counts/i.test(given))inputCheck='This model expects raw UMI counts.';
 }
 if(r.type==='conv'&&/\b(?:handwrit\w*|transcri\w+)\b/i.test(q)&&/\b(?:camera|photo)/i.test(given)&&/\bcapture (?:date|time)/i.test(given)){
    inputCheck='The date comes from photo metadata. Reading a date written on a label is a separate task.';
 }
 const locationRules=typeof module==='object'&&module.exports?require('./model_location.js'):root.CodingLocation;
 const placement=x.location&&r.type==='rca'?locationRules.description(pack.locations?.[r.id],x.location):'';
 const concerns=unique([placement,...conflicts,coding,specific,inputCheck,entry,route==='Desktop app'?limit:'',r.type==='bfm'?required:'',limit,note,needs]);
 const check=concerns.find(v=>v!==r.given&&v!==r.produces)||'';
 const checkLabel=placement&&check===placement?(x.location==='inference'?'On this device':'Setup'):/^check\b/i.test(check)?'Before you start':check&&(conflicts.includes(check)||[required,coding,specific,entry,inputCheck].includes(check)||/\b(?:check|must|need\w*|before|requires?|depend\w*|assum\w*|omit\w*|limit\w*|discard\w*|missing|avoid|cannot|exclude\w*|warn\w*|confidence|reliability|only|without|affect\w*|may|unreliable|not|verify|choose|ensure|confirm|expect\w*|unless|restrict\w*|default|uncertain|unavailable|vary|varies|lost)\b/i.test(check))?'Check first':'Note';
 return {checkLabel,type:types[r.type]||r.type,route,taxon,access,context,check,conflicts,needs,concerns,terms:useful(r.access)};
}
function missingWords(missing,rows){
 const skip=new Set(('need have already without show using want look find download downloaded prefer convert current compare research trying make result produce data user plot my name first take someone training unknown supplied any new much many getting one help would think valid use personal simple information keep start file case usable like just public program available even right which where how could also sure know tell something there can from each possible good way please try would software tool tools suitable get give should looking').split(' '));
 const text=rows.slice(0,5).map(x=>[x.record.name,x.record.given,x.record.produces,x.caution,x.contribution?.limit].join(' ')).join(' ').toLowerCase();
 const words=new Set(text.split(/[^a-z0-9]+/));
 return missing.filter(t=>!skip.has(t)&&t.length>=3&&!/^\d+$/.test(t)&&![t+'s',t+'ed',t+'ing'].some(w=>words.has(w)));
}
const api=Object.freeze({present,reminder,missingWords,useful,types});
if(typeof module==='object'&&module.exports)module.exports=api;else root.NavigatorDisplay=api;
})(globalThis);
