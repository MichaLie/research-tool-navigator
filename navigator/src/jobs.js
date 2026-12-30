/* Retrieval cues shared by the browser and the two command-line readers.
   A match here never verifies support. Check the original input and output.
   Use operations and material types, never resource IDs or example questions. */
(function(scope){
'use strict';
const group=(key,label,query,input,output,topic,weight=72)=>({key,label,query,input,output,topic,weight});
const jobs=[
 group('distinct','Remove duplicate records',
  /\b(?:deduplicat\w*|de dup\w*|duplicates?|repeat(?:ed)? (?:rows?|entries|records?|observations?)|one (?:row|record|copy) (?:per|for each) (?:unique|distinct)|keep (?:just |only )?one (?:copy|row per|record per))\b/,
  /\b(?:tables?|data frames?|dataframes?|rows?|columns?)\b/,
  /\b(?:one (?:row|copy) (?:for|per|of) (?:distinct|each distinct|unique|each full row)|duplicate (?:rows|records|entries) removed|duplicates? (?:dropped|removed)|deduplicated (?:table|rows?)|distinct (?:rows?|combinations?))\b/,
  /\b(?:records?|rows?|columns?|csv|tables?|spreadsheet\w*|entries|sightings?|observations?|inventor\w*)\b/,116),
 group('points','Map locations',
  /\b(?:on (?:a |the )?map|(?:make|create|plot|produce|show|draw|give|save|export) (?:me )?(?:a |the |an )?(?:point |interactive |simple )?map|map (?:the |each )?(?:sites?|locations?|sightings?|sites?|occurrences?|observations?|points?)|geojson)\b/,
  /\b(?:latitude|longitude|location table|coordinate pairs?|coordinates?|sites?)\b/,
  /\b(?:interactive map|map (?:of |with )?(?:locations|points|sites|markers|circular)|markers?|point layer|geojson|points? (?:layer|features?))\b/,
  /\b(?:sites?|occurrences?|sightings?|observations?|survey\w*|latitudes?|longitudes?|coordinates?|locations?|gps|points?|csv)\b/),
 group('ord','Compare samples',
  /\b(?:ordinat\w*|nmds|pcoa|community similarity|(?:samples?|sites?|communities|plots?) (?:look |seem |are )?(?:more |most |less )?(?:like|alike|similar|different)|(?:similar|different) .{0,34}(?:samples?|sites?|communities)|(?:dot|point) (?:per|for each) (?:sample|site)|(?:samples?|sites?) cluster)\b/,
  /\b(?:abundances?|dissimilarit\w*|species counts?|communit\w*|assemblages?)\b/,
  /\b(?:ordination|site scores?|site coordinates|distances? (?:to|between)|dissimilarity (?:matri\w*|value)|pcoa|pairwise (?:dissimilarit\w*|distances?))\b/,
  /\b(?:abundances?|species|taxa|communities|assemblages?|community|ordination|diversity|nmds|pcoa)\b/,102),
 group('interval','Estimate a proportion',
  /\b(?:binomial (?:confidence )?intervals?|confidence (?:bounds?|intervals?)|error bars?|uncertainty (?:of|in|around))\b/,
  /\b(?:success(?:es)?|failures?|trial total|binomial|binary outcomes?)\b/,
  /\b(?:proportions?|binomial|clopper pearson)\b.*\b(?:intervals?|bounds?|limits?)\b/,
  /\b(?:binomial|proportions?|percent\w*|success\w*|failure\w*|fractions?|trials?)\b/,115),
 group('collection','Find relevant studies or datasets',
  /\b(?:find|search|discover|locate|look for|look up|collect|retrieve|identify|browse|gather|pull)\b(?: \w+){0,6} (?:studies|data ?sets?|cohorts?|experiments?|series|repositories)\b/,
  /\b(?:quer\w*|search terms?|metadata|articles?|studies|repository|repositories|catalogue)\b/,
  /\b(?:datasets?|accessions?|retrieved records?|search results?|study metadata|studies|download links?)\b/,
  /\b(?:expression|omics|transcript\w*|rna seq|array\w*|public|data ?sets?|repositories|open data)\b/,104),
 group('locations','Show movement tracks',
  /\b(?:draw|show|split|break|map|connect|separate|plot|display|convert|make|reconstruct)\w*\b(?: \w+){0,4} (?:tracks?|trajector\w*|movement paths?|routes?)\b|\bgps tracks?\b/,
  /\b(?:track|coordinates?|gps|positions?|locations?|trajectory|movement)\b/,
  /\b(?:lines?|multilines?|paths?|line ?strings?|trajector\w*|movement tracks?|track segments?|track plots?)\b/,
  /\b(?:gps|movement|positions?|tracking|telemetry|locations?|fix(?:es)?|tagged|coordinates?)\b/),
 group('elapsed','Find time gaps',
  /\b(?:gaps?|longer than|more than|elapsed|time intervals?|intervals? between|time difference\w*|time since|how (?:long|much time) between|apart)\b/,
  /\b(?:dates?|date times?|timestamps?|date time values?)\b/,
  /\b(?:interval|time span|duration|elapsed time|time difference\w*)\b/,
  /\b(?:timestamps?|times?|dates?|time stamps?|fixes|tracks?|hours?|minutes?|days?)\b/),
 group('bouts','Summarise time spent in a state',
  /\b(?:bouts?|duration\w*|time spent|timelines?|activity periods?|time budget\w*)\b/,
  /\b(?:behaviou?r\w*|states?|transitions?|events?)\b/,
  /\b(?:bouts?|duration\w*|time spent|onsets?|time budgets?|state change\w*)\b/,
  /\b(?:behaviou?r\w*|ethograms?|events?|observers?|bouts?|states?|logs?)\b/),
 group('nearTime','Match observations by time',
  /\b(?:align\w*|match\w*|merge\w*|join\w*|synchroni[sz]\w*|nearest|pair(?:ing|ed)?)\b/,
  /\b(?:timestamps?|date times?|time series|time stamps?|time keys?)\b/,
  /\b(?:closest|nearest|previous|matched|aligned|joined|paired|matching)\b/,
  /\b(?:timestamps?|time stamps?|time series|time points?|by time|nearest (?:date|time))\b/),
 group('slices','Inspect slices through a shape',
  /\b(?:slices?|layers?|cross sections?|profiles?|silhouettes?|sections?)\b/,
  /\b(?:meshes|mesh|point clouds?|volume images?|3d volumes?)\b/,
  /\b(?:slices?|sections?|clipping|cropped|cut through|profiles?)\b/,
  /\b(?:meshes|mesh|point cloud\w*|3d scans?|surface models?|volume images?)\b/),
 group('align','Align sequences',
  /\b(?:line up|lining up|multiple sequence alignment|align(?:ing|ment)? (?:many |the |multiple |my |these )?(?:[\w-]+ ){0,3}sequences?)\b/,
  /\b(?:unaligned|sequences?|fasta)\b/,
  /\b(?:aligned sequences?|multiple sequence alignment|aligned fasta)\b/,
  /\b(?:sequences?|fasta|nucleotide\w*|protein\w*)\b/),
 group('transcribe','Read scanned text',
  /\b(?:transcri\w*|handwrit\w*|recogn[izs]\w* text|read (?:the |a |my )?(?:labels?|pages?|text|writing)|ocr|extract (?:the )?text)\b/,
  /\b(?:images?|scans?|photos?|documents?|pages?|pdfs?|handwrit\w*)\b/,
  /\b(?:transcri\w*|searchable (?:pdfs?|text)|recognized text|recognised text|ocr text|extracted text|readable text)\b/,
  /\b(?:handwrit\w*|scans?|scanned|photocop\w*|documents?|ocr|labels?|pdfs?|text)\b/),
 group('missingTime','Account for gaps in measurements',
  /\b(?:missing|skips?|gaps?|dropped|lost|irregular)\b/,
  /\b(?:dates?|series|signals?|times?|observations?|readings?)\b/,
  /\b(?:gaps?|missing (?:dates?|times?|values?|entries|periods?|measurements?|observations?)|interpolat\w*|complete grid)\b/,
  /\b(?:times?|time points?|readings?|recordings?|hours?|days?|monthly|dates?|weeks?)\b/,52),
 group('rhythm','Check for cycles',
  /\b(?:periodicity|rhythm\w*|dominant period|estimate .{0,15}periods?|cycle length|repeat\w* (?:cycle|pattern)|circa\w*)\b/,
  /\b(?:readings?|time series|signals?|observations?|recordings?|activity)\b/,
  /\b(?:periodograms?|frequency peaks?|periodicity|autocorrelation|rhythm\w*|cycle length)\b/,
  /\b(?:activity|time|signal|movement|samples?|days?|readings?|recordings?)\b/),
 group('unit','Convert measurement units',
  /\b(?:mix\w*|chang\w*|unit conversion|convert\w*|standardiz\w*|standardis\w*)\b/,
  /\b(?:units?|measurements?|quantities)\b/,
  /\b(?:new number and unit|new units?|target units?|other units?|different units?|converted magnitudes?|converted quantities|unit conversions?)\b/,
  /\b(?:meters?|metres?|feet|inches?|yards?|miles?|centimet\w*|millimet\w*|kilomet\w*|kilograms?|grams?|celsius|fahrenheit|units? of (?:length|weight|temperature|measurement))\b/)
];
// Optional examples use only the words in the reviewed title, material,
// end product and step names. Never index excerpts, caveats or proposed uses.
const filler=new Set('tool software result step compare open public existing example data output input original tool set without first need file using each other simple based chart plot show table format model image label record provide able create measure number time analysis group use test one two three'.split(' '));
const terms=(s,words)=>new Set(words(s).filter(t=>t.length>=3&&!filler.has(t)));
function card(r,review,norm,words){
 const task=review?.task,primary=norm(r.given),output=norm(r.produces);
 const facts=norm([r.name,r.given,r.produces,r.uses,r.description,review?.support?.needs].filter(Boolean).join(' '));
 const tools=norm([r.name,r.given,r.produces,r.uses,r.description,r.access,r.route,review?.support?.needs,task?.needs].filter(Boolean).join(' '));
 const languages=[];
 if(/\b(?:r (?:stats|package|language|functions?|objects?|tables?|data frames?|library|environment|scripts?|sessions?|version|code|software)|(?:in|using|uses|for|requires|needs|with) r(?: |$)|bioconductor|cran package|rstudio)\b/.test(tools))languages.push('r');
 if(/\b(?:python|python3|cpython|ipython)\b/.test(tools))languages.push('python');
 for(const t of ['julia','matlab','stata','sas','javascript'])if((' '+tools+' ').includes(' '+t+' '))languages.push(t);
 const base=jobs.filter(j=>j.input.test(primary)&&j.output.test(output));
 const title=task?norm([task.title,...task.headings].join(' ')):'';
 const example=task?{title:norm(task.title),q:terms(title,words),src:terms(task.given,words),dst:terms(task.produces,words),
  jobs:jobs.filter(j=>j.input.test(norm(task.given))&&j.output.test(title+' '+norm(task.produces)))}:null;
 return {base,example,primary,output,facts,languages};
}
const tissues=/\b(brain|liver|kidney|kidneys|lung|lungs|heart|pancreas|spleen|thymus|muscle|intestine|intestinal|retina|skin|cortex|bone marrow)\b/g;
const organs=t=>new Set((t.match(tissues)||[]).map(x=>x==='cortex'?'brain':x==='intestinal'?'intestine':x.replace(/s$/,'')));
const species=/\b(mouse|human|zebrafish|rat|fly|maize|rice|arabidopsis|yeast|plant|mammal)\b/g;
const origin=t=>new Set((t.replace(/\b(?:mice|murine)\b/g,'mouse').replace(/\bhumans\b/g,'human').match(species)||[]));
const shares=(a,b)=>{for(const x of a)if(b.has(x))return true;return false;};
function interpret(spec,words){
 const q=spec.positive,raw=spec.raw;
 const asked=jobs.filter(t=>t.query.test(q)&&t.topic.test(q));
 const language=q.match(/\b(?:in|with|for|using|needs|use|requires?|uses) (r|python|julia|matlab|stata|sas|javascript)\b|\b(r|python|julia|matlab|stata|sas|javascript) (?:language|software|library|package|packages|programming|tool|tools|only|code|script)\b|^(r|python|julia|matlab|stata|sas|javascript)$/);
 const lang=language?.slice(1).find(Boolean);
 const onlyLanguage=lang&&/^(?:(?:in|for|using|with) )?(?:r|julia|python|matlab|stata|sas|javascript)(?: (?:language|software|library|package|packages|programming|tool|tools|only|code|script))?$/.test(q);
 return {asked,q,raw,lang,onlyLanguage,terms:terms(q,words),species:origin(q),organs:organs(q),
  cell:spec.m.has('cells')&&spec.embed,spatial:spec.m.has('spatial')&&spec.m.has('tissue')&&/\b(?:integrat\w*|joint\w*|paired|both|combin\w*|together|and|multi ?modal|plus)\b/.test(q),
  visual:spec.m.has('photo')&&spec.a.has('similar')&&/\b(?:pretrained|foundation|models?|deep learning|embeddings?|vectors?)\b/.test(q),
  rawSignal:/\b(?:raw|recordings?|sweeps?|files?)\b/.test(q)&&/\b(?:abf\w*|axon|electrophysiolog\w*|patch clamp|ecg|eeg)\b/.test(q),
  missing:!!spec.missing};
}
function match(query,d,r,fit){
 if(!query||query.missing||r.reference)return null;
 const {asked,lang,onlyLanguage,terms:want}=query;
 const {primary:src,output:out,base,example:e}=d;
 let lift=0,penalty=1,reason='',surface=false,terms=[],taskHit=false,taskLift=0;
 const main=(n)=>{lift+=n;surface=true;};
 const flag=(k,detail)=>{penalty=Math.min(penalty,k);reason=detail;};
 for(const j of base){
  if(!asked.includes(j))continue;
  if(j.key==='collection'&&/\b(?:expression|omics|transcript\w*|rna seq)\b/.test(query.q)&&!/\b(?:omics|expression|transcript\w*|rna seq|rnaseq|microarray|biomedical|geo|arrayexpress)\b/.test(d.facts))continue;
  main(j.weight);terms.push(j.label);
 }
 if(e&&want.size>1){
    const hits=s=>[...want].filter(t=>s.has(t));
    const a=hits(e.src),b=hits(e.dst),c=hits(e.q);
    const linked=e.jobs.filter(t=>asked.includes(t));
    const overlap=new Set([...a,...b,...c]).size;
    const separated=a.length&&[...b,...c].some(t=>!a.includes(t));
    if((separated&&(overlap>=3||want.size<4))||(linked.length&&overlap>=2)||(c.length>=2&&b.length&&overlap>=3)){
        taskHit=true;taskLift=Math.min(130,20+6*overlap+11*c.length+15*Number(!!separated)+28*linked.length);
    }
 }
 if(lang&&d.languages.includes(lang)){
    lift+=onlyLanguage?84:34;
    if(onlyLanguage)surface=true;
    terms.push(lang==='r'?'R':lang);
 }else if(onlyLanguage)flag(.06,'The programming language is not documented in this record.');
 if(query.rawSignal){
    if(/\b(?:abf\d*|axon|eeg|ecg|waveform|electrophysiolog\w*|biosignals?)\b/.test(src)){
       if(/\b(?:abf\d*|axon)\b/.test(query.q)&&/\b(?:abf\d*|axon)\b/.test(src))main(78);
    }else if(/\b(?:table|data ?frame|dates|timestamp\w*|numeric measurements)\b/.test(src))
       flag(.16,'This needs measurements in a table. Check for a separate reader for the raw recording.');
 }
 if(query.cell&&r.type==='bfm'&&fit?.modelMatch){
    const seen=origin(d.facts),sites=organs(src);
    const field=origin(src),common=query.species.size===1&&shares(query.species,seen);
    const restricted=/\b(?:specific|only|exclusive\w*)\b/.test(d.facts)||field.size===1;
    if(common&&/\b(?:cell (?:latent |level )?(?:vector|embedding|representation)\w*|per cell|each cell)\b/.test(out))
        lift+=/\b(?:tissues|multiple organs|cross tissue|multi tissue)\b/.test(d.facts)?145:32;
    if(query.organs.size&&sites.size&&!shares(query.organs,sites)&&!/\b(?:including|for example|such as)\b/.test(src))
        flag(.33,'The starting tissue named by this model differs from the one in the question. Check transfer to your tissue.');
    if(query.species.size===1&&seen.size&&!common&&restricted)
        flag(.52,'Check organism coverage. The description names a different organism.');
 }
 if(query.spatial&&r.type==='bfm'){
    const tissue=/\b(?:h e|histolog\w*|histopath\w*|tissue (?:patch\w*|images?|tiles?)|image (?:tiles?|patches))\b/.test(src);
    const expression=/\b(?:spatial (?:expression|transcript\w*|omics|profiles?)|transcript\w*|gene expression|expression .{0,26}coordinates)\b/.test(src);
    if(tissue&&expression)main(/\b(?:embeddings?|vectors?|representations?)\b/.test(out)?145:68);
    else if(expression&&!tissue)flag(.66,'Check the two inputs. The record lists spatial measurements but does not establish that it takes tissue images.');
 }
 if(query.visual&&r.type==='bfm'&&/\b(?:images?|photos?|photographs?|pictures?)\b/.test(src)&&
    /\b(?:representations?|vectors?|embeddings?|visual matching|image retrieval|similarity)\b/.test(out)&&
    !/\b(?:tissue|microscop\w*|medical|x ray|histolog\w*|satellite|clinical|patholog\w*)\b/.test(src)){
    if(/\b(?:organisms?|biodiversity|natural (?:history|images?|photographs?)|camera traps?|wildlife|specimens?|animals?|plants?)\b/.test(src))main(53);
    else lift+=10;
 }
 if(!lift&&!reason&&!taskLift)return null;
 return {lift,penalty,reason,surface,terms,taskHit,taskLift};
}
const api={interpret,card,match};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else scope.Jobs=api;
})(globalThis);
