'use strict';
// A full claim must point into the actual record. These checks verify the text
// and its direction. A reader must still decide whether the evidence is enough.
const clean=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
// Exclude stopword-only and mid-word evidence. Long excerpts may end midway
// through the displayed text. They must still include at least one real word.
function includes(fields,span){
 if(typeof span!=='string'||clean(span).length<3||span.length>600)return false;
 const s=clean(span);
 if(!(s.match(/[\p{L}\d]+/gu)||[]).some(w=>!/^(?:the|are|and|for|an?|with|from|was|those|this|these|which|of|to|be|in|use|has|how|will|can|into|what|that|than|our|your|its|why|you|want|have|need|would|could|any|also|show|there|all|or|on|about|their|get|but|may|one|then)$/i.test(w)))return false;
 return fields.some(raw=>{
    if(typeof raw!=='string')return false;
    const t=clean(raw);
    for(let i=t.indexOf(s);i>=0;i=t.indexOf(s,i+1)){
       if(i&&/[\p{L}\d]/u.test(t[i-1])&&/^[\p{L}\d]/u.test(s))continue;
       if(s.length<35&&/[\p{L}\d]$/u.test(s)&&/[\p{L}\d]/u.test(t[i+s.length]||''))continue;
       return true;
    }
    return false;
 });
}
const refused=/\b(?:no|cannot|can['’]t|not|without|unsupported|unknown|unavailable|unclear|unconfirmed|check|verify|non[- ]commercial|restricted|unverified|prohibited|disallowed|excluded)\b/i;
function positiveContext(fields,quote){
 const part=clean(quote);
 if(refused.test(part))return false;
 // An excerpt like 'open weights' can be a substring of 'no open weights'.
 // Check the clause on both sides. Stay provisional on ambiguous negatives.
 return fields.some(raw=>{
    if(typeof raw!=='string')return false;
    const t=clean(raw);
    for(let i=t.indexOf(part);i>=0;i=t.indexOf(part,i+1)){
       const left=t.slice(0,i).split(/[.!?;]\s+/).pop();
       const right=t.slice(i+part.length).split(/[.!?;]\s+/)[0];
       if(!refused.test(left+part+right)&&!/(?:^|\W)non[- ]$/i.test(left))return true;
    }
    return false;
 });
}
// Guard against a formally complete answer that has no evidence for a
// requested operating condition. A word match still needs contextual review.
const policies=[
 [/\b(?:local(?:ly)?(?! (?:moran|autocorrelation|density|field|spatial|environment|diversity|habitat|species|scale|time|weather|temperature|climate|extrema|peaks?|alignment|features?|coordinates?|neighbou?rhood)\b)|on[- ]premises?|offline|without (?:uploading|internet|a network)|no upload)\b/i,/\b(?:local(?:ly)?|on[- ]premises?|offline)\b/i,'local processing'],
 [/\b(?:open|publicly (?:available|accessible))[- ](?:weights?|checkpoints?)\b/i,/\b(?:open[- ]weights?|(?:public|open|ungated) (?:checkpoints?|model weights?)|weights? (?:are )?(?:open|public|ungated))\b/i,'open weights'],
 [/\bopen[- ]source\b/i,/\bopen[- ]source\b/i,'open source'],
 [/\b(?:non[- ]model (?:plant|animal|organism|species|invertebrate)\w*)\b/i,/\bnon[- ]model\b/i,'non-model organisms'],
 [/\b(?:commercial (?:use|licen[sc]e|research)|for commercial)\b/i,/\b(?:commercial use (?:is )?(?:allowed|permitted)|permits? commercial (?:use|reuse)|commercial licence available)\b/i,'commercial reuse']
];
// Check conditions that are often lost when an excerpt is shortened. The
// record and its cited sources still need a separate reading for meaning.
const negativeClaim=/\b(?:no|never|cannot|can['’]t|not|doesn['’]t|don['’]t|without|unsupported|unavailable|unconfirmed|unverified|unestablished|excludes?|except|excluded|omits?|lacks?|missing|rather than|instead of|unable to)\b/i;
function asserted(fields,quote){
 const part=clean(quote);
 const check=t=>negativeClaim.test(require('../src/intent.js').tableNulls(t));
 if(check(part))return false;
 return fields.some(raw=>{
    if(typeof raw!=='string')return false;
    const t=clean(raw);
    for(let i=t.indexOf(part);i>=0;i=t.indexOf(part,i+1)){
       if(i&&/[\p{L}\d]/u.test(t[i-1])&&/^[\p{L}\d]/u.test(part))continue;
       if(/[\p{L}\d]$/u.test(part)&&/[\p{L}\d]/u.test(t[part.length+i]||''))continue;
       const left=t.slice(0,i).split(/[.!?;]\s+/).pop();
       const right=t.slice(i+part.length).split(/[.!?;]\s+/)[0];
       if(!check(left+part+right)&&!/(?:^|\W)non[- ]$/i.test(left))return true;
    }
    return false;
 });
}
const outcomeCues=[
 ['newick|nwk',/\b(?:newick|nwk)\b/i,'Newick output'],
 ['csv|comma separated',/\b(?:CSV|comma[- ]separated)\b/i,'CSV output'],
 ['tsv|tab separated',/\b(?:TSV|tab[- ](?:separated|delimited))\b/i,'TSV output'],
 ['png',/\bpng\b/i,'PNG output'],
 ['geojson',/\bgeojson\b/i,'GeoJSON output']
];
const measures=[
 /\b(?:confidence (?:intervals?|bands?|bounds?|limits?)|(?:95|99)\s*%?\s*c\.?i\.?s?)\b/i,
 /\bcredible intervals?\b/i,
 /\bprediction intervals?\b/i,
 /\bstandard errors?\b/i
];
function verifyScope(question,proof,material,goal,fields,anchors,checks){
 const held=why=>{throw Error('Keep provisional. '+why);};
 if(!asserted(material,proof.input)||!asserted(goal,proof.output))
    held('The input or output passage is qualified, negated or incomplete. Check the entire sentence.');
 for(const item of proof.constraints){
   if(!asserted(fields,item.quote))held('A condition is quoted from a negative or ambiguous statement.');
 }
 const intent=require('../src/intent.js'),asked=intent.requiredUnits(question);
 const given=intent.representationUnits(proof.output);
 for(const unit of asked){
   if(!intent.unitSupported(unit,given,proof.input))held('The output passage needs a representation at the requested level ('+unit+').');
 }
 for(const check of checks){
   const lines=anchors.filter(a=>a.field===check.field&&proof.constraints.some(i=>clean(i.quote)===clean(a.quote))).map(a=>a.quote);
   if(check.field==='uncertainty'){
      for(const rule of measures)if(rule.test(question)&&!lines.some(v=>rule.test(v)))held('The requested uncertainty measure needs its own supporting passage.');
   }
   if(check.field==='identity'&&!lines.some(v=>/\b(?:id|ids|identifiers?|accessions?|names?|file ?names?|indices|labels?|barcodes?|keys?|idx|index|column names?|row names?|row\.names|header|headers|sequence_id)\b/i.test(v)))held('The source passage must identify how items are linked.');
 }
 if(/\b(?:class|label|category|species|classification|cell[- ]type) probabilit(?:y|ies)\b/i.test(intent.resultText(question))&&!/\bprobabilit(?:y|ies)\b/i.test(proof.output))held('The stated result does not establish class probabilities.');
 for(const [topic,rx] of intent.trainingNeeds(question)){
    if(!proof.constraints.some(item=>rx.test(clean(item.need).replaceAll('-',' '))&&intent.trainingEvidence([item.quote],rx)))held('The passages must document training on '+topic+'.');
 }
 for(const [request,output,label]of outcomeCues){
    if(intent.requestedFormat(question,request)&&!output.test(proof.output))held('The stated result does not establish '+label+'.');
 }
}
const taxa=[
 /\b(?:rabbits?|oryctolagus cuniculus)\b/i,/\b(?:dogs?|canine)\b/i,/\b(?:cats?|feline)\b/i,
 /\b(?:pigs?|porcine)\b/i,/\b(?:cattle|bovine|cows?)\b/i,/\b(?:horse|horses|equine)\b/i,/\b(?:sheep|ovine)\b/i,
 /\b(?:bees?|honeybees?|apis mellifera)\b/i,/\b(?:insects?)\b/i,/\b(?:fungi|fungal)\b/i,
 /\b(?:nematodes?)\b/i,/\b(?:medaka)\b/i,/\b(?:frogs?|anurans?)\b/i,/\b(?:salmon)\b/i,/\b(?:macaques?)\b/i,
 /\b(?:plants?|plantae)\b/i,/\b(?:invertebrates?)\b/i,
 /\b(?:mouse|mice|murine|mus musculus)\b/i,/\b(?:humans?|homo sapiens)\b/i,
 /\b(?:yeast|saccharomyces cerevisiae)\b/i,/\b(?:zebrafish|danio rerio)\b/i,
 /\b(?:fruit fl(?:y|ies)|drosophila)\b/i,/\b(?:grass(?:es)?|poaceae)\b/i,
 /\b(?:arabidopsis|thale cress)\b/i,/\b(?:chicken|gallus gallus)\b/i,
 /\b(?:maize|corn|zea mays)\b/i,/\b(?:rice|oryza sativa)\b/i,/\b(?:wheat|triticum)\b/i,
 /\b(?:algae|algal)\b/i,/\b(?:rat|rats|rattus)\b/i
];
function exampleScope(pack,id){
 const t=pack.pilot.records[id]?.task;
 const current=pack.records.find(r=>r.id===id);
 if(!t||!current||current.reference)return null;
 // A particular example is its own source of claims. Never silently combine
 // evidence from the package or model with an illustration from another page.
 return require('../src/intent.js').exampleEvidence(current,t);
}
function verifyEvidence(pack,question,id,proof){
 if(proof&&Object.hasOwn(proof,'example')){
    const scope=exampleScope(pack,id);
    if(!scope||proof.example!==scope.task.title)throw Error('Use the exact title of the multi-step example in the selected record.');
    const {example,middle,...quotes}=proof,t=scope.task;
    if(middle!==t.middle||quotes.input!==t.given||quotes.output!==t.produces)
       throw Error('Use the complete given, middle and produces statements from that same example.');
    if(!asserted([t.middle],middle))throw Error('Keep provisional. The intermediate result is qualified or unresolved.');
    return verifyRecord(question,id,quotes,scope.row,scope.review);
 }
 return verifyRecord(question,id,proof,pack.records.find(r=>r.id===id),pack.pilot.records[id]);
}
function verifyRecord(question,id,proof,row,review){
 if(!row||row.reference)throw Error('Use an eligible record.');
 if(!proof||Object.keys(proof).sort().join()!=='constraints,input,output'||!Array.isArray(proof.constraints))throw Error('A full claim needs an input quote, output quote and constraints array. Omit --verified for a provisional choice.');
 const material=[row.given],goal=[row.produces];
 // Coding-agent records do not have typed I/O. Use cases describe their work.
 if(!row.given&&!row.produces&&row.type==='rca'){material.push(row.uses,row.description);goal.push(row.uses,row.description);}
 const support=review?.support,anchors=support?.anchors||[];
 const fields=[support?.needs,support?.detail,...anchors.map(a=>a.quote),...material,...goal,row.uses,row.description,row.domain,row.access,row.route,row.licence,row.data,review?.note];
 if(!includes(material,proof.input)||!includes(goal,proof.output))throw Error('Quote the stated input and output in the correct direction for '+id+'.');
 if(proof.constraints.length>12)throw Error('Too many constraints.');
 for(const item of proof.constraints){
    if(!item||Object.keys(item).sort().join()!=='need,quote'||!includes([question],item.need)||!includes(fields,item.quote))throw Error('Each condition needs a passage from the question and a separate matching record quote.');
 }
 if(!proof.constraints.length)throw Error('At least one condition is required for verification. Map a real phrase from the question to the record, even on a simple request.');
 for(const [request,answer,label]of policies)if(request.test(question)){
    const evidence=proof.constraints.some(item=>request.test(item.need)&&answer.test(item.quote)&&
      positiveContext(fields,item.quote));
    if(!evidence)throw Error('Keep provisional. The checked passages do not establish '+label+'.');
 }
 const checks=require('../src/intent.js').checksFor(question);
 for(const check of checks){
    const anchored=anchors.filter(a=>a.field===check.field);
    const ok=proof.constraints.some(c=>clean(c.need).includes(clean(check.need))&&anchored.some(a=>clean(a.quote)===clean(c.quote)));
    if(!ok)throw Error('Keep provisional. '+check.label+' needs the question clause containing “'+check.need+'” and a complete matching '+check.field+' source excerpt in constraints.');
 }
 const intent=require('../src/intent.js');
 const open=intent.unresolved(intent.conditionReport(intent.scopePlan(question),row,review,proof));
 if(open.length)throw Error('Keep provisional. '+open.map(intent.explainCondition).join(' '));
 verifyScope(question,proof,material,goal,fields,anchors,checks);
 const quoted=[proof.input,proof.output,...proof.constraints.map(t=>t.quote)].join(' ');
 if(row.type==='bfm'){
    const missing=taxa.map(re=>re.exec(question)?.[0]&&!re.test(quoted)?re.exec(question)[0]:null).filter(Boolean);
    if(missing.length)throw Error('Keep provisional. The checked passages do not explicitly name '+missing.join(', ')+'.');
 }
 return true;
}
module.exports={verifyEvidence,exampleScope};
