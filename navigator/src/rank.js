/* Offline search. This exact file runs in the browser and in Node.
   Scores retrieve candidates. Evidence is resolved separately after sorting. */
(function(scope) {
'use strict';
const stop=new Set(('wherever anything everything re could name suggest recommendation recommend please doing possible want fast someone looking best know how why without really tell need available a about above actually after against all already am an and any are as at available back be because been before being best between both build but by can cannot case could data dataset datasets do does each either else end enough existing files file find first for from get give given gives go help here how i if in input into is it its just know like looking make many may me method methods might more most much my need new of on one only or other our out output over per please possible produce provide question rather result results return run same set should show so some something software take takes than that the their them then there these they this those through to tool tools turn use used useful using us want we what when where which who will with within without work works would you your research researcher support supports apply analysis analyze analyse analyzing analysing suitable let lets way need needs also am able there doing trying idk tell including based across several different next generate generating create here two identify get study studies got each such well etc').split(' '));
for(const w of 'non might provide provider takes looking able need using use could tried currently previous aim interested hope previous existing existing want way gives whether possible return returns help quickly currently please anyone via already working don doesn must initially basic obtain produce kind allow able biology biological research researcher general need lets find trying'.split(' '))stop.add(w);
for(const w of 'have downloaded downloading public several different unlabelled personal named original looking own collected sure working platform return converted input question lab biology biology public example thing individual typical found original output user task unchanged dataset needed looking trying'.split(' '))if(!['original','unchanged','individual','converted','unlabelled','named','downloaded','platform'].includes(w))stop.add(w);
for(const t of ['name','names','identify'])stop.delete(t);
const variants={
 'rarefy':'rarefaction','rarefied':'rarefaction','georeferenced':'georeference','jpegs':'jpeg','loci':'locus','mgfs':'mgf','pixels':'pixel','radii':'radius','geometries':'geometry','identities':'identity','transformed':'transform','transforming':'transform','preserving':'preserve','preserved':'preserve','preserves':'preserve','making':'make','mixes':'mix','scanned':'scan','extracts':'extract','cleaning':'clean','plots':'plot','rankings':'rank','graphing':'plot','charting':'plot','pieces':'piece','species':'species','biospecimens':'biospecimen','taxa':'taxon','series':'series','axis':'axis','misses':'miss','ms':'ms','tags':'tag','annotates':'annotate','atlas':'atlas','atlases':'atlas','times':'time','nuclei':'nucleus','fungi':'fungus','species':'species','specieses':'species','assays':'assay','axes':'axis','leaves':'leaf','phenotypes':'phenotype','analysing':'analyze','modelling':'model','images':'image','indexes':'index','addresses':'address','joining':'join','combined':'combine','combining':'combine','merged':'merge','merging':'merge','overlaying':'overlay','shapes':'shape','boundaries':'boundary','distributions':'distribution','frequencies':'frequency','filtering':'filter','visualizing':'plot','visualising':'plot','characters':'character','counting':'count','counts':'count','folding':'fold','redundant':'duplicate','separating':'separate','converted':'convert','converting':'convert','converts':'convert','grouping':'group',
  'mice':'mouse','murine':'mouse','humans':'human','people':'human','indices':'index','matrices':'matrix',
  'sequences':'sequence','sequenced':'sequence','sequencing':'sequence','seq':'sequence',
  'rnaseq':'rnaseq','scrna':'scrnaseq','snrna':'snrnaseq','labeled':'label','labelling':'label','labelled':'label',
  'segmented':'segment','segmenting':'segment','segmentation':'segment','segmentations':'segment',
  'classifying':'classify','classified':'classify','classification':'classify','classifier':'classify','classifiers':'classify',
  'clustered':'cluster','clustering':'cluster','clusters':'cluster','predicted':'predict','prediction':'predict','predictions':'predict','predicting':'predict','predicts':'predict','predictive':'predict',
  'detection':'detect','detecting':'detect','detected':'detect','detects':'detect','identification':'identify',
  'matching':'match','matches':'match','matched':'match','mappings':'map','mapping':'map','mapped':'map','maps':'map',
  'annotations':'annotate','annotation':'annotate','annotated':'annotate','annotating':'annotate',
  'measurements':'measure','measurement':'measure','measuring':'measure','measured':'measure','quantification':'quantify',
  'alignments':'align','alignment':'align','aligned':'align','aligning':'align',
  'embedded':'embedding','embeddings':'embedding','representations':'representation',
  'tracking':'track','tracked':'track','trajectories':'trajectory','comparison':'compare','comparing':'compare',
  'summaries':'summary','summarise':'summary','summarize':'summary','summarization':'summary',
  'extraction':'extract','extracted':'extract','extracting':'extract','retrieval':'retrieve','retrieving':'retrieve',
  'visualization':'plot','visualisation':'plot','visualise':'plot','visualize':'plot','plotting':'plot',
  'spectra':'spectrum','spectral':'spectrum','abundances':'abundance','differentially':'differential',
  'proteomic':'proteomics','genomic':'genome','transcriptomic':'transcriptome','transcriptomics':'transcriptome',
  'microscopic':'microscopy','imaging':'image','orthologous':'ortholog','orthologues':'ortholog',
  'modelling':'model','modeling':'model','image-based':'image','normalisation':'normalization',
  'colours':'color','colour':'color','behaviour':'behavior','tumour':'tumor','summarising':'summary',
  'forecasting':'forecast','diagnostics':'diagnostic','similarities':'similarity','calculating':'calculate','calculation':'calculate',
  'estimation':'estimate','estimating':'estimate','reducing':'reduce','reduction':'reduce','recognition':'recognize',
  'recognise':'recognize','ranking':'rank','ranked':'rank','comparisons':'compare','analyses':'analysis',
  'frequencies':'frequency','functionality':'function','functional':'function','converted':'convert','conversion':'convert',
  'standardise':'standardize','integration':'integrate','integrating':'integrate','integrated':'integrate',
  'generated':'generate','searching':'search','structures':'structure','structural':'structure',
  'abbreviations':'abbreviation','organisms':'organism','correcting':'correct','correction':'correct',
  'probabilities':'probability','similar':'similarity','relationships':'relationship'
};
function norm(t){
 return String(t||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
}
function canonical(t){
 return norm(t).replace(/\blook up\b/g,'lookup').replace(/\bde (novo|identified)\b/g,'de$1').replace(/\bnon model\b/g,'nonmodel').replace(/\b(?:sub cellular|intra cellular)\b/g,x=>x.replace(' ','')).replace(/\bsingle cell (?:rna|gene expression)(?: seq(?:uencing)?)?\b/g,'scrnaseq').replace(/\b(sc|sn) ?rna ?(seq|sequencing)\b/g,'$1rnaseq')
 .replace(/\bsingle (?:cell|nucleus) (?:rna|gene expression)(?: seq(?:uencing)?)?\b/g,x=>x.includes('nucleus')?'snrnaseq':'scrnaseq')
 .replace(/\b(single ?cell|single ?nucleus)\b/g,x=>x.replace(' ','')).replace(/\brna seq(?:uencing)?\b/g,'rnaseq')
 .replace(/\b(atac|chip) seq\b/g,'$1seq').replace(/\bpre trained\b/g,'pretrained')
 .replace(/\bamino acid(?:s)?\b/g,'aminoacid').replace(/\bms ms\b/g,'msms')
 .replace(/\b(?:whole slide|h e stain(?:ed)?)\b/g,'histology').replace(/\bquality control\b/g,'qc')
 .replace(/\b(?:feature|latent) vectors?\b/g,'embedding').replace(/\bgene ontology\b/g,'goontology')
 .replace(/\bgo (?:term|terms|enrichment|annotation|analysis|analyses|categories|functions)\b/g,x=>'goontology '+x.slice(3))
 .replace(/\b(?:three dimensional|3 d)\b/g,'3d').replace(/\b(?:natural language processing)\b/g,'nlp');
}
function stem(s){
 if(Object.hasOwn(variants,s)) return variants[s];
 if(s.length>4&&s.endsWith('ies')&&s!=='species')return s.slice(0,-3)+'y';
 if(s.length>3&&s.endsWith('s')&&!/(ss|us|is|ics|ms|ies|ness|sis)$/.test(s))return s.slice(0,-1);
 return s;
}
function words(t){
 return canonical(t).split(' ').filter(x=>x.length>1&&!stop.has(x)).map(stem).filter(x=>!stop.has(x)).slice(0,600);
}
const groups=[
 ['scrnaseq','snrnaseq'],['rnaseq','transcriptome'],['sequence','fasta'],['protein','aminoacid'],
 ['image','picture','photo','photograph'],['histology','histopathology','pathology','wsi'],
 ['embedding','representation','vector','encoder','descriptor'],['pretrained','foundation'],['label','annotate','annotation'],
 ['microscopy','microscope','micrograph'],['cell','cellular'],['chemical','molecule','molecular','compound'],
 ['segment','mask'],['msms','spectrometry'],['peptide','proteomics'],
 ['abundance','quantity'],['spectrometry','spectrum'],['quantify','measure'],['predict','forecast'],
 ['differential','de'],['id','identifier','accession'],['goontology','enrichment'],
 ['spreadsheet','table','tabular','csv'],['abstract','literature','paper','article','publication'],
 ['duplicate','deduplication','deduplicate'],['plot','figure','chart','graphical'],['diversity','rarefaction'],
 ['taxonomy','taxonomic','taxon'],['orthology','ortholog'],['missing','imputation','impute'],
 ['trajectory','track'],['code','coding','programming'],['debug','troubleshoot','troubleshooting','error'],
 ['slurm','hpc'],['jupyter','notebook'],['pipeline','workflow'],['geospatial','spatial','geographic','gis'],
 ['time','temporal'],['bibliography','citation','reference'],['human','patient'],['document','pdf'],
 ['detect','identify'],['classify','recognize'],['remove','filter'],['search','retrieve','lookup','fetch'],['join','merge','combine'],['column','field'],['detect','flag'],['align','superpose','superimpose','overlay'],['micrograph','image'],['location','coordinate'],['normalize','normalise','normalization'],['ordination','pcoa','nmds'],['cellular','cell'],['profile','profiling'],['distribution','histogram'],['record','entry'],['predict','estimate'],['nucleus','nuclear'],['distance','length'],['outline','boundary','mask','segment']
];
groups.push(['taxonomic','taxonomy','taxon','species'],['accepted','valid','synonym'],['accession','id','identifier'],['sum','summary','aggregate'],['mean','average'],['earliest','minimum','first'],['latest','maximum','last'],['date','year','time'],['scan','scanned','ocr'],['row','observation'],['microscope','microscopy']);
groups.push(['acoustic','audio','sound','soundscape','recording','bioacoustics'],['remote','satellite','multispectral'],['picture','illustration','plate','photograph'],['read','import','load'],['convert','export','write','conversion'],['morphology','shape'],['summary','aggregate','summarization'],['richness','rarefaction'],['georeferenced','coordinate','geographic','spatial'],['multichannel','channel'],['raster','geotiff'],['centroid','center','centre'],['chip','tile'],['measurement','reading','measure'],['label','class'],['pair','match'],['organism','species'],['3d','volume','volumetric'],['survey','observation','sighting','occurrence'],['sample','specimen'],['matrix','array'],['grid','montage','sheet'],['visual','image','photograph'],['frame','picture'],['date','timestamp']);
const aliases=new Map();
for(const g of groups)for(const a of g)aliases.set(a,new Set([...(aliases.get(a)||[]),...g.filter(w=>w!==a)]));
const broad=new Set('estimated approximate expected nonmodel sample model foundation pretrained ai machine learning language agent deep information record analysis public local open source type research compare calculate train trained experiment approach code example library online program scientific compute workflow process processing predict list each group value computer help single large small project measure new high multiple format try report free method collection result related result existing number different general standard study user system provide set biological classification task quantitative feature series'.split(' '));
const orgs='human mouse rat yeast zebrafish drosophila worm fly arabidopsis plant maize rice wheat fungal bacteria bacterial dog pig monkey bovine mammal invertebrate algae frog insect bird fish reptile'.split(' ');
const weights={name:2.6,output:3.1,input:2.2,uses:1.55,domain:.82,description:.70,material:2.15,result:2.65};
const names={bfm:'Foundation model',asa:'Scientific agent',conv:'Conventional',rca:'Coding assistant'};
const phrase=(s,p)=>!!p&&(' '+s+' ').includes(' '+p+' ');
const canon=s=>canonical(s).split(' ').map(stem).join(' ');
function evidenceTerms(pilot){
 const strict=new Set((pilot.strictWords||[]).map(canon)),out={};
 for(const side of ['inputs','outputs']){
   out[side]=Object.entries(pilot[side]).map(([k,v])=>[k,...new Set([v.label,...(v.aliases||[]),...(k==='enrich'?['GO enrichment']:[])].map(canon).filter(s=>s.length>2))]);
 }
 return q=>{
  const parts=canon(q),found={inputs:new Set(),outputs:new Set()};
  for(const key of Object.keys(found))for(const [k,...alts] of out[key]){
    if(alts.some(t=>parts===t||(!strict.has(t)&&phrase(parts,t))))found[key].add(k);
  }
  for(const [k,cues]of Object.entries(pilot.blockedCues||{}))if(cues.some(c=>phrase(parts,canon(c))))found.outputs.delete(k);
  return found;
 };
}
// Keep the unmodified text for readers. Licensing prose, restrictions and caveats
// cannot supply evidence that a record performs the operation it mentions.
function positive(t){
 return String(t||'').replace(/\b(?:require[ds]?|requiring|subject to|excludes?|cannot|does not|not (?:for|a|an|available|supported|included)|limitations?|unsupported|incompatible|only after|must first|not intended|except|unless|prerequisites?)\b[^.;\n]*/gi,' ')
  .replace(/\b(?:non[- ]?commercial|open[- ]source|licen[cs]e[ds]?|terms of use|commercial use|gated access)\b/gi,' ');
}
function fields(r,pack){
 const c=pack.pilot.records[r.id]?.capabilities.filter(x=>x.state!=='use')||[];
 const labels=(side)=>[...new Set(c.flatMap(x=>{
    const term=pack.pilot[side+'s'][x[side]];
    const alias=term.aliases||[];
    return [term.label,...(r.id.startsWith('conv-')&&x[side]===r.id?alias:alias.filter(t=>words(t).length>=2&&words(t).length<=3).slice(0,5))];
 }))].join(' ');
 return {name:[r.name,r.id,r.current,...(r.aliases||[])].filter(Boolean).join(' '),
   output:positive(r.produces),input:positive(r.given),uses:positive(r.uses),domain:positive([r.domain,r.section].join(' ')),
   description:r.type==='conv'?positive(r.description).split(/[.;]/)[0]:positive(r.description),material:labels('input'),result:labels('output')};
}
function requested(q){
 const s=String(q).toLowerCase();
 const after=s.match(/\b(?:i (?:want|need)|into|to (?:get|produce|make|return)|return(?:s)?|produce|generate|give me|looking for)\b(.{2,})/);
 const intent=(after?after[1]:s).split(/\b(?:from|using|given|based on|with my)\b/)[0];
 return new Set(words(intent).filter(w=>!broad.has(w)));
}
// Compare the question with independently assigned starting materials and outputs.
// Empty tags are unknown. They do not veto a free-text hit.
function taskIntent(q){
 const material=new Set([...q.m,...q.axes.m]);
 const goals=new Set([...q.a,...q.axes.a]);
 if(q.embed&&!q.already)goals.add('embed');
 if(q.already)goals.delete('embed');
 if(q.axes.m.has('landmarks'))goals.delete('align');
 const specific=new Set([...goals].filter(k=>!['plot','stats','change','clean','lookup','join','quantify','compare','count'].includes(k)));
 const strongest=new Set([...material].filter(k=>!['tables','image','sequence','features','taxa','expr'].includes(k)));
 const format=q.axes.m.has('variants')?'variants':q.axes.m.has('reads')?'reads':
   material.has('ids')&&!q.m.has('cells')&&!/\b(?:expression matrix|raw counts?|count matri\w*|fastq|aligned reads)\b/.test(q.positive)?'ids':null;
 const markers=/\b(?:only |just |a list of |lists? of |top |cluster |per cluster )?(?:marker genes?|markers? per cluster|gene markers?|marker lists?|marker tables?|gene symbols?|hgnc|ensembl ids?)\b/.test(q.positive)&&!/\b(?:expression matrix|raw counts?|count matrix|per cell counts?)\b/.test(q.positive);
 return {material,goals,specific,strongest,format,markers};
}

function alignment(want,profile,matches,primary,fraction,query){
 const {fm,fa}=profile;
 const m=[...fm].filter(z=>want.material.has(z));
 const a=[...fa].filter(z=>want.goals.has(z));
 const exactInput=m.some(x=>want.strongest.has(x));
 const exactOutput=a.some(x=>want.specific.has(x));
 const strength=Number(!!m.length)+Number(!!a.length)+Number(exactInput)+Number(exactOutput);
 const paired=m.length&&a.length&&primary>=2&&exactOutput&&(exactInput||fraction>.21);
 let off='';
 if(want.format&&!fm.has(want.format)&&fm.size&&!(want.format==='ids'&&want.material.has('protAb'))){
    if(want.format==='variants'&&!/\b(?:vcf|genotypes?|snps?|variant calls?|variant effects?)\b/.test(profile.input))off='Check the starting file. Variant calls are distinct from reads, a reference sequence or a table of expression counts.';
    if(want.format==='reads'&&!/\b(?:fastq|raw reads?|unaligned reads?|read pairs?)\b/.test(profile.input))off='This record does not list raw sequencing reads as input.';
 }
 if(want.markers&&!fm.has('ids')&&!/\b(?:marker lists?|marker genes? (?:lists?|per cluster)|lists? of (?:marker )?genes?)\b/.test(profile.input)&&
     (['cells','bulk','spatial','ranges','dna','expr','protein','reads'].some(k=>fm.has(k))||/\b(?:chromatin|accessibility|expression|profiles?|raw counts?|umi)\b/.test(profile.input)))off='Check whether a marker list is enough. This description expects additional measurements or sequence information.';
 if(!query.derivedList&&want.material.has('ids')&&(want.goals.has('gene')||want.markers)&&
     !/\b(?:expression (?:profiles?|matri\w*|data|values?|tables?)|counts?|ranked genes?|gene activity|umi|anndata|h5ad|per sample expression)\b/.test(query.positive)&&
     /\b(?:expression (?:profiles?|matri\w*|data|values?|tables?)|(?:sample |gene )?count (?:matri\w*|tables?)|sample counts?|umi counts?|per cell measurements?|anndata)\b/.test(profile.input)&&
     !/\b(?:or (?:a )?(?:list|table) of (?:marker )?genes?|or (?:marker )?gene (?:lists?|symbols?))\b/.test(profile.input)){
     off='A list of names alone does not supply the expression measurements this step needs.';
 }
 if(want.material.has('tracks')&&fm.has('audio')&&!want.material.has('audio'))off='Audio recordings are different from location records.';
 if(want.material.has('landmarks')&&fm.has('points')&&!fm.has('landmarks')&&!want.material.has('points'))off='This record expects geographic coordinates.';
 if(want.material.has('ids')&&want.goals.has('gene')&&fm.has('ranges')&&!fm.has('ids')&&!want.material.has('ranges'))off='This tool expects genomic coordinates.';
 return {m,a,exactInput,exactOutput,strength,paired,off};
}

// Material and result labels are independent. Require a compatible operation
// before upgrading a broad overlap to evidence for a specific question.
function requirements(spec,want,d){
 const t=spec.positive,src=d.input,dst=d.output,goal=dst+' '+d.outTerms;
 const is=(...keys)=>keys.some(k=>want.material.has(k));
 const seeks=(...keys)=>keys.some(k=>want.goals.has(k));
 const output=(...keys)=>keys.some(k=>d.fa.has(k));
 const caution=(why,hide=true)=>({why,hide});
 let lift=0,reason='';
 if(seeks('expression')&&is('bulk','expr')&&!seeks('plot','cluster')&&d.fm.has('bulk')&&output('plot')&&!output('expression')&&
    /\b(?:plot|scatter|graphic|visuali[sz]\w*|widget)\b/.test(dst)&&!/\b(?:test results|adjusted p values|differential expression results)\b/.test(dst)){
    return caution(/\b(?:already (?:fitted|calculated)|existing comparison|fitted (?:model|comparison))\b/.test(src)?
      'This display expects a comparison that has already been calculated.':
      'This is a view of the data. A plot alone does not establish a test for expression differences.');
 }
 if(spec.derivedList&&d.fm.has('ids')&&output('gene')&&/\benrich\w*\b/.test(dst)){
    if((d.fm.has('bulk')||d.fm.has('expr'))&&/\b(?:expression matrix|gene sets?)\b/.test(src)){
       return caution('This step scores samples against existing gene sets. Check whether a test on the gene list is needed instead.');
    }
    reason='This step starts with gene identifiers. Check the first comparison for the list it needs.';
 }
 if(is('history')&&seeks('survival')&&d.fm.has('history')&&output('survival')){
   if(/\b(?:curves?|step function|survival probabilities)\b/.test(dst)&&/\b(?:curves?|probability)\b/.test(t))lift+=18;
 }
 if(spec.direction?.startsWithText&&(d.fm.has('tissue')||d.fm.has('micro')||/\b(?:slides?|whole slide|histology|histopathology|images?|patches?|tiles?)\b/.test(src))&&
    !/\b(?:reports?|documents?|clinical notes?|free text|text alone)\b/.test(src)){
    return caution('This record describes images or prompts. It does not show that a full text report alone is sufficient.');
 }
 if(want.markers&&!d.fm.has('ids')&&!/\b(?:marker genes?|gene markers?|gene symbols?|marker lists?|marker sets?|lists? of markers?|cluster markers?|genes? per cluster)\b/.test(src)&&
    (d.fm.size||/\b(?:images?|tissue|panels?|waveforms?|signals?|recordings?)\b/.test(src))){
    return caution('This record uses a different type of marker or measurement. Check whether gene names alone are sufficient.');
 }
 if(spec.direction?.askTree&&d.fm.has('tree')&&!d.fm.has('alignment')&&!/\b(?:or sequences?|from alignments?|or (?:a |an )?(?:multiple )?sequence alignment)\b/.test(src)){
    return caution('This operation uses an existing tree. It does not establish how to obtain one from the supplied material.');
 }
 if(spec.direction?.askAlignment&&d.fm.has('alignment')&&!/\b(?:unaligned|or (?:raw |individual )?sequences?)\b/.test(src)){
    return caution('This operation needs an existing alignment. It cannot be credited with creating it from unaligned sequences.');
 }
 if(spec.embed&&!spec.already&&is('protein','dna','rna','sequence')&&!is('micro','tissue','image','photo')&&
    /\b(?:images?|channels?|microscopy|micrographs?|cell context)\b/.test(src)&&/\b(?:image|pixel|patch|tile|vision|vit)\w* (?:to |for |vit )?(?:embeddings?|representations?|vectors?)\b/.test(dst)&&
    !/\b(?:protein|sequence|dna|rna) (?:level )?(?:embeddings?|vectors?|representations?)\b/.test(dst)){
    return caution('This description associates the representation with an image. A sequence alone is a different starting point.');
 }
 if(is('features')&&spec.already&&output('embed')&&!output('cluster','plot','similar')&&!/\b(?:existing|input|precomputed) (?:vectors?|embeddings?)\b/.test(src)){
   return caution('This step creates representations. The question starts with them.');
 }
 if(is('photo','document')&&seeks('read')&&/\b(?:transcri\w*|text|ocr|labels?|printed|handwrit\w*)\b/.test(t)){
   if(output('morphology')&&!output('read')&&!/\b(?:mesh|reconstruct|outline|landmark|surface model|morphology)\w*\b/.test(t))return caution('This describes geometry or shape. It does not read the text.');
   if(/\b(?:existing classifications?|completed (?:volunteer )?(?:classifications?|text tasks?)|transcribed (?:text|labels?))\b/.test(src)&&!/\b(?:completed|existing|already transcribed|volunteer)\b/.test(t))return caution('This export needs a prior transcription.');
   if(/\b(?:plain text|text file|text format)\b/.test(dst)&&!/\b(?:transcri\w*|recogniz\w*|ocr|extracted text|label text)\b/.test(dst))return caution('A text output file does not establish text recognition.');
   if(output('read')&&/\b(?:label text|transcri\w*|recognized text|recognised text|ocr|word boxes|extracted text)\b/.test(goal))lift+=25;
 }
 if(is('volume')&&!is('micro','tissue')&&!spec.masks&&/\b(?:micro ?ct|computed tomography|3d scans?|ct scans?|mri)\b/.test(t)&&
    (d.fm.has('micro')||/\b(?:fluorescen\w*|microscop\w*|confocal|stained)\b/.test(src))&&
    !/\b(?:3d scans?|ct scans?|tomogra\w*|micro ?ct|mri|scalar (?:image|volume|array))\b/.test(src)){
    return caution('This description covers microscopy. Check support for the requested scan type before assuming it transfers.');
 }
 if(is('volume','image','micro','masks')&&seeks('measure','quantify','segment')&&output('measure','stats')&&
    /\b(?:correlations?|colocali[zs]ation|overlap coefficients?|manders)\b/.test(dst)&&
    /\b(?:channel pairs?|paired channels?|two (?:or more )?aligned|pairs? of images?)\b/.test(src+' '+dst)&&
    !/\b(?:co ?locali[zs]\w*|channels?|correlat\w*|overlap|pearson|manders)\b/.test(t)){
    return caution('This operation compares image channels and needs aligned measurements. It does not measure object size.');
 }
 if(is('volume')&&seeks('segment')&&!spec.masks&&!seeks('change')&&d.fm.has('volume')){
    if(output('change')&&!output('segment','measure')&&/\b(?:triangular faces|meshes?|vertices)\b/.test(dst)){
      return caution('This is a surface representation. It does not establish separate object masks.',false);
    }
    if(output('segment')&&/\b(?:seed markers?|labelled seeds?|labeled seeds?)\b/.test(src)&&!/\b(?:markers?|seeds?)\b/.test(t)){
       return caution('This operation first needs marked starting points for the objects.',false);
    }
 }
 if(is('volume','micro','photo','image')&&seeks('segment','measure','quantify')&&!spec.masks&&!/\b(?:segmented|labelled objects?|labeled objects?|binary|existing (?:masks?|label ?maps?|segmentation)|precomputed masks?)\b/.test(t)){
   if((d.fm.has('masks')||/\b(?:binary (?:images?|masks?|stacks?)|(?:existing|calibrated|loaded) (?:3d slicer )?segmentation|pre segmented|precomputed masks?|label ?maps?|labelled objects?)\b/.test(src))&&!output('segment')&&!/\b(?:or (?:a |an )?(?:raw|original|unsegmented)|optional mask)\b/.test(src)){
     return caution('This measurement starts with a mask or segmentation. Object boundaries are still needed.',false);
   }
   if(is('volume')&&seeks('measure')&&/\bvolume\b/.test(t)&&!/\b(?:landmarks?|points?|coordinates?)\b/.test(t)&&/\blandmark coordinates\b/.test(dst))return caution('Landmark coordinates do not measure volume.');
 }
 if(spec.masks&&seeks('measure','quantify')&&d.fm.has('masks')&&output('measure','quantify')&&
    /\b(?:object|region|segment|label|volume|area|diameter)s?\b/.test(dst)){
    lift+=32;
    if(is('volume')&&/\bvolumes?\b/.test(t)&&/\bvolumes?\b/.test(dst))lift+=34;
 }
 if(is('cells','expr')&&seeks('ortholog')){
   if(d.fm.has('protein')&&!is('protein')&&!/\b(?:proteomes?|proteins?|amino acids?)\b/.test(t))return {why:'This step needs proteomes for the species involved. Cell measurements alone do not supply them.',hide:false,showRelated:output('ortholog')&&/\bortholog\w*\b/.test(dst)};
   if(output('ortholog')&&/\b(?:ortholog\w*|orthologu\w*)\b/.test(goal))lift+=24;
   if(output('classify')&&/\b(?:cell type|cell identity)\b/.test(t)&&/\b(?:cell type|identity|cell labels?)\b/.test(dst)&&d.fm.has('cells')){lift+=10;reason='This is the labelling component only. Check organism support and the required gene mapping.';}
 }
 if(is('ids')&&seeks('annotate')&&/\b(?:protein function|protein domain|domains?|domain architecture)\b/.test(t)&&
    !/\b(?:domains?|protein function\w*|motifs?|functional annotation)\b/.test(dst)&&/\b(?:enrichment|ontology terms?|gene sets?)\b/.test(dst))return caution('Gene-set enrichment does not establish domain annotation for each protein.',false);
 if(is('tree')&&seeks('fit')&&/\b(?:regression|mixed model|signal|residuals?)\b/.test(t)){
   if(!d.fm.has('tree')&&!/\b(?:phylo\w*|tree)\b/.test(src+' '+goal))return caution('An ordinary fit alone does not account for a phylogenetic relationship.');
   if(/\b(?:regress\w*|fit\w* model|coefficients?|slope|residuals?|phylogenetic signal|pagel s lambda|blomberg s k)\b/.test(goal))lift+=45;
   else if(d.fm.has('tree'))return caution('This tree operation does not report the requested statistical relationship.');
 }
 if(is('survey')&&seeks('richness')){
   if(/\b(?:presence absence|detection\w*|incidence|binary)\b/.test(t)&&/\b(?:counts? of individuals|counted individuals|individual abundance|numbers? of individuals)\b/.test(src)&&!/\b(?:incidence|presence|detection)\b/.test(src))return caution('This calculation needs individual counts. Presence or absence alone is insufficient.');
   if(/\b(?:same|equal|common|standard\w*|target)\b/.test(t)&&/\b(?:coverage|completeness)\b/.test(t)&&/\b(?:coverage|completeness)\b/.test(src)&&/\b(?:richness|diversity)\b/.test(dst))lift+=63;
 }
 if(is('times','weather')&&seeks('seasonal')&&/\b(?:periods?|periodograms?|periodicity|rhythms?|rhythmicity)\b/.test(t)){
   const period=/\b(?:periods?|periodograms?|rhythmicity|dominant frequenc\w*|cycle length)\b/.test(dst);
   const irregular=/\b(?:irregular\w*|missing|uneven\w*|gaps?|dropped)\b/.test(t);
   if(period){
     lift+=20;
     if(irregular&&/\b(?:irregular\w*|gaps?|uneven\w*|missing)\b/.test(src+' '+d.inTerms))lift+=35;
     if(/\b(?:confidence|significan\w*|false alarm|p value|power)\b/.test(dst))lift+=12;
   }else if(output('seasonal')&&!/\b(?:decompos\w*|seasonal component|trend|phenolog\w*)\b/.test(t))return caution('Separating a seasonal component or finding transition dates does not give a new period estimate.');
 }
 if(seeks('fit')&&/\bcurve\w*\b/.test(t)&&output('fit')){
   // An explicitly named curve or target quantity carries more information than "fit".
   const target=t.match(/\b([a-z]+ (?:response|compensation|saturation|loss|dissociation|growth|calibration|accumulation|recovery|survival)) (?:point|curve|constant|rate)s?\b/);
   if(target){
     const key=target[1],short=key.split(' ')[0];
     if((src+' '+goal).includes(key))lift+=50;
     else if(!['a','an','the','estimate','my','each','its','our','fit','this','that'].includes(short)&&
             !new RegExp('\\b'+short+'\\b').test(src+' '+goal))return caution('Check the curve and the quantity returned. The specified relationship is missing here.',false);
   }
 }
 // A table that already contains the desired statistic is a different starting point.
 if(is('variants')&&/\b(?:tajima|heterozygosity|allele frequenc\w*|nucleotide diversity|divergence)\b/.test(t)){
   const term=t.match(/\b(?:tajima|heterozygosity|allele frequenc\w*|nucleotide diversity|divergence)\b/)[0].replace(/frequenc\w*/, 'frequenc');
   if(dst.includes(term)&&d.fm.has('variants')){
     lift+=40;
     if(seeks('plot')&&!output('plot'))reason='This returns the statistic. A separate plotting step is needed.';
   }
 }
 return {lift,reason};
}

const sectionKey=s=>s==='single cell'?'singlecell':s;
// Connect search language to a documented operation. Every rule needs a
// question about a task, a plausible starting object, and the particular
// result on the other side. Aliases alone never qualify as a result.
const operationLinks=[
 {name:'Time on a map',central:true,
  task:/\b(?:animat\w*|play ?back|viewer|same clock|time slider|temporal (?:map|navigation)|tracks? over time|map through time|play\w* back)\b/,
  material:/\b(?:gps|spatial|map|coordinates?|tracks?|features?|locations?|trajector\w*|shapefiles?|geojson|sightings?)\b/,
  input:/\b(?:layers?|points?|tracks?|polygons?|geographic features?|locations?)\b.*\b(?:dates?|time|timestamps?|dated)\b|\b(?:dates?|timed?|timestamps?|dated)\b.*\b(?:layers?|points?|tracks?|features?|locations?)\b/,
  result:/\b(?:map|spatial|features?|tracks?)\b.*\b(?:time windows?|time sequence|animat\w*|on each date|through time)\b|\banimated maps?\b/,
  check:'Check how the locations and times are stored. A map viewer may need a layer with a time field.'},
 {name:'Match by location',central:true,
  task:/\b(?:inside|within|intersect\w*|overlap\w*|join|assign|belong|fall into|by (?:county|zone|district|region|area|polygon|reserve|boundary)|in each)\b/,
  material:/\b(?:polygons?|boundaries|administrative areas?|zones?|reserves?|counties|districts?|municipalities|catchments?|basins?|spatial layers?)\b/,
  input:/\b(?:simple feature|spatial layers?|points? and (?:habitat )?polygons?|vector layers?|feature collections?|sf objects?)\b/,
  result:/\b(?:matching features?|attributes joined by (?:position|location|geometry)|spatial join|containing polygons?|matched geometries|points? (?:within|inside) (?:each )?polygon)\b/,
  check:'Check the coordinate systems and boundary rule. A spatial match may need grouping and counting afterwards.'},
 {name:'Place coordinates on a map',
  task:/\b(?:map|display|animate|viewer|inside|convert|layer|geojson|geopackage|shapefile|visuali[sz]\w*)\b/,
  material:/\b(?:latitudes?|longitudes?|coordinates?|gps|coordinate pairs?|point locations?|lat lon)\b/,
  input:/\b(?:columns?|table|csv|text file|data ?frame)\b.*\b(?:x and y|coordinates?|longitude|latitude)\b|\b(?:longitude|latitude|x and y)\b.*\b(?:columns?|table|csv)\b/,
  result:/\b(?:point layers?|point features?|geographical points?|coordinate pairs? to points?|point geometries|sf object)\b/,
  check:'Check the coordinate reference system and which fields must be retained. Analysis of the new layer is a separate step.'},
 {name:'Align observations in time',
  task:/\b(?:line \w+ up|line up|line the \w+ up|align\w*|nearest|closest|matching|match|join|synchroni[zs]\w*)\b/,
  material:/\b(?:timestamps?|times?|time series|readings?|dates?|sensors?|loggers?)\b/,
  input:/\b(?:time ?stamps?|time keys?|date time keys?|ordered timestamps?)\b/,
  result:/\b(?:closest|nearest|previous or next|matched times?|aligned (?:times|measurements))\b/,
  check:'Check whether times must match exactly or within a tolerance. Verify how unmatched rows are represented.'},
 {name:'Show gaps in a table',
  task:/\b(?:gaps?|missing (?:rows?|observations?|years?|entries|days?)|absent combinations?|no entry|incomplete (?:times?|records?|series))\b/,
  material:/\b(?:tables?|rows?|dates?|years?|times?|columns?|readings?|records?|spreadsheets?|data ?frames?|loggers?)\b/,
  input:/\b(?:combinations?|incomplete data|time series|data ?frame with gaps)\b/,
  result:/\b(?:previously absent combinations|new rows? (?:with|for)|explicit missing values|missing (?:rows?|combinations?) (?:added|filled))\b/,
  check:'Decide which combinations were expected. Adding a missing row cannot establish why an observation was absent.'},
 {name:'Show an ordered series',
  task:/\b(?:overlay|plot\w*|chart\w*|show|display|lines?|draw|compare|visuali[sz]\w*)\b/,
  material:/\b(?:series|calendar years?|traces?|time course|over time|through time|vs time|time series|numeric readings?|by year|annual\w*|monthly|longitudinal|time points?)\b/,
  input:/\b(?:measurements?|values?|columns?|observations?|data ?frames?)\b/,
  result:/\b(?:lines?|line chart|line plot|time series plot|traces?)\b.*\b(?:time|dates?|years?|series|ordered observations?)\b|\b(?:time|dated observations?)\b.*\b(?:traces?|lines?)\b/,
  check:'Check whether the plot preserves values, time order, missing observations and separate series.'},
 {name:'Compare groups in panels',
  task:/\b(?:side by side|each in (?:its|a) (?:separate|different)|multiple panels?|separate (?:plots?|charts?|panels?|column)|small multiples|facets?|faceted|one (?:plot|panel|chart) per)\b/,
  material:/\b(?:years?|groups?|measurements?|dates?|categories|samples?|columns?|percentages?|abundances?|tables?|records?)\b/,
  input:/\b(?:tables?|data ?frames?|plot coordinates?|columns?|tabular)\b/,
  result:/\b(?:grouped scatter plots?|multiple panels?|faceted|facets?|subplots?|separate panels?)\b/,
  check:'This plot needs values ready to display. Check which grouping controls and axis arrangements are available.'},
 {name:'Calculate a new column',
  task:/\b(?:per (?:square|unit|hectare|litre|liter|hour|minute|kilometre|kilometer)|per sq|normali[zs]e by|divid\w* by|derived column|new column|calculate (?:the |a |an )?(?:ratio|rate|proportion|percentage|density))\b/,
  material:/\b(?:counts?|rows?|values?|columns?|tables?|spreadsheets?|readings?|measurements?|observations?|quantities)\b/,
  input:/\b(?:source columns?|numeric columns?|calculation|formulas?)\b/,
  result:/\b(?:calculated values?|new column|derived fields?|added or updated columns?|calculated columns?)\b/,
  check:'Supply the formula and denominator in consistent units. Check that the calculation preserves the original rows.'},
 {name:'Summarise records by group',
  when:q=>!q.a.has('richness')&&!(q.m.has('points')&&/\b(?:boundaries|polygons?|inside|within)\b/.test(q.positive)),
  task:/\b(?:total|count|number of|sum of|average|mean|median|summari[sz]\w*|how many|proportion|aggregate)\b/,
  material:/\b(?:each|by|for every|within|per|group\w*) (?:\w+ ){0,2}(?:group|site|field|region|year|month|location|reserve|park|sample|category|species|plot|area|day|subject|patient|district|population|individual|batch)s?\b/,
  input:/\b(?:tables?|columns?|data ?frames?|tabular)\b/,
  result:/\b(?:summary|summaries|statistic\w*|aggregate\w*|counts?)\b.*\b(?:for each|by group|per group|per combination|grouping)\b|\b(?:one row per group|grouped summaries|group level summaries)\b/,
  check:'Check that the requested groups can be identified in the table before summarising them.'},
 {name:'Compare frequency tables',
  task:/\b(?:cross tab\w*|contingency|shared|overlap|how common|frequenc\w*|present in (?:each|both|either)|how often)\b/,
  material:/\b(?:categories|categorical|samples?|taxa|records?|columns?|groups?|species|observations?|positions?)\b/,
  input:/\b(?:categorical columns?|categorical variables?|categories)\b/,
  result:/\b(?:frequency and proportion tables?|cross tabulations?|contingency tables?|two way tables?|frequency tables?)\b/,
  check:'This counts combinations of categories. Define each row and check the denominator before comparing overlap.'},
 {name:'Model a count with unequal observation time',
  task:/\b(?:estimat\w*|effect|predict\w*|regression|confidence interval|influence|relationship|association)\b/,
  material:/\b(?:counts?|numbers? of|number observed)\b.*\b(?:hours?|minutes?|effort|exposure|duration|days?|time spent|repeat\w*|several times)\b/,
  input:/\b(?:exposure|effort|offset)\b/,
  result:/\b(?:count coefficients?|count model|expected counts?|rate ratios?)\b/,
  check:'Check the form of the counts, the exposure measure and the grouping of repeated observations.'},
 {name:'Compare groups at a glance',
  task:/\b(?:heat ?maps?|colou?red (?:table|matrix|grid|tiles|squares|cells))\b/,
  material:/\b(?:measurements?|readings?|tables?|values?|columns?|rows?|matri\w*|counts?|data ?frames?|array|samples?|time series|spreadsheets?)\b/,
  input:/\b(?:numeric array|data ?frame|numeric matrix|rectangular|measurements?|table of values)\b/,
  result:/\b(?:heat ?map|colou?red cells?|colou?red tiles?)\b/,
  check:'This displays existing values. Check the required table layout, alignment and treatment of gaps.'},
 {name:'Locate the objects to measure',model:true,
  task:/\b(?:count|counting|how many|areas?|sizes?|perimeters?|boundaries|outlines?)\b/,
  material:/\b(?:images?|photos?|micrographs?|pictures?|photographs?)\b.*\b(?:touch\w*|separat\w*|colonies|particles?|clumps?|overlap\w*)\b|\b(?:colonies|particles?|clumps?)\b.*\b(?:photos?|images?|pictures?|photographs?)\b/,
  input:/\b(?:photographs?|rgb images?|image prompts?|images? and (?:a |an )?(?:point|box|text)|binary images?)\b/,
  result:/\b(?:binary masks?|segmentation masks?|object masks?|instance masks?|masks? for (?:the |each )?object|individual regions?)\b/,
  check:'An outline is a starting point for measurement. Check whether touching objects can be separated and verify their boundaries.'},
 {name:'Summarise quality by position',
  task:/\b(?:base (?:call )?quality|quality (?:at|by|per|across|along)|per base|positions?|quality profiles?)\b/,
  material:/\b(?:fastqs?|read files?|sequencing reads?)\b/,
  input:/\b(?:fastq|sequencing reads?)\b/,
  result:/\b(?:quality scores?|median quality)\b.*\b(?:positions?|along|per base|cycle)\b/,
  check:'This reports one quality measure. Check which other measures are needed and how samples are compared.'}
];
function tasksFor(q){
 if(q.infer||q.missing||q.historyTransfer||q.constraints.genericCount||q.negEmbed&&q.already)return [];
 if(/\b(?:sample size|power analysis|statistical power|how (?:many|much) .{1,48} (?:do i|would i|should i|must i|do we|are required|are needed)|design (?:the |a |an )?(?:study|experiment))\b/.test(q.raw))return [];
 return operationLinks.filter(x=>(!x.when||x.when(q))&&x.task.test(q.positive)&&x.material.test(q.positive));
}
const specificInputs=[
 [/\b(?:videos?|film frames?|tracked points?|tracked motion)\b/,/\b(?:videos?|footage|movies?|film|tracking|cameras?|kinematic\w*|frames?|time lapse)\b/],
 [/\b(?:citations?|literature searches|bibliograph\w*|reference library|abstract screening)\b/,/\b(?:papers?|abstracts?|publications?|references?|literature|citations?|bibliograph\w*|reviews?|journals?|studies|manuscripts?)\b/],
 [/\b(?:gene ids?|gene and group|gene sets?|gene lists?|enrichment results?|go terms?)\b/,/\b(?:genetic\w*|genomes?|genomic\w*|genes?|proteins?|pathways?|go terms?|ontology|enrichment|deg\w*|rna|expression)\b/],
 [/\b(?:animal id\w*|animal track\w*|movement objects?|track fixes|telemetry records?)\b/,/\b(?:track\w*|movement|trajector\w*|gps|telemetry|visits?|revisits?|residence times?|individual animals?|animal ids?|tagged)\b/],
 [/\b(?:legacy (?:community|ecological) data|cep format|canoco files?)\b/,/\b(?:legacy|canoco|cep|community (?:files?|data)|import\w*|format convers\w*)\b/],
];
const discipline=[...specificInputs,
 [/\b(?:genotyp\w*|snp\w*|vcfs?|alleles?|variants?|haplotype\w*)\b/,/\b(?:genetic\w*|genomes?|genotyp\w*|snp\w*|vcfs?|alleles?|variants?|haplotype\w*|sequenc\w*)\b/],
 [/\b(?:spectrometr\w*|spectra|mzml|mass spec|mzxml)\b/,/\b(?:spectrometr\w*|spectra|mzml|mass spec|mzxml|ms ms|lc ms|proteom\w*)\b/],
 [/\b(?:soil cores?|tree rings?|rna seq|protein abundanc\w*|gene expression|dendro\w*|neuron\w*)\b/,/\b(?:soil|rings?|rna seq|protein\w*|gene\w*|expression|dendro\w*|neur\w*)\b/],
 [/\b(?:community (?:matri\w*|tables?)|taxon abundance|species counts?)\b/,/\b(?:species|survey\w*|tax\w*|communities|community|abundanc\w*)\b/],
 [/\b(?:remote sensing|satellite|earth observation)\b/,/\b(?:satellite|earth observation|sentinel|landsat|remote sensing|raster\w*|spatial imagery|vegetation index)\b/],
 [/\b(?:animal tracks?|movement paths?|trajectory|trajectories|tagged individuals?)\b/,/\b(?:track\w*|movement|trajector\w*|gps|visits?|revisits?|residence times?|locations?)\b/]
];
function directLink(list,p,q){
 if(!p.tool&&!p.model)return;
 const item=list.find(x=>p.model===!!x.model&&x.input.test(p.input)&&x.result.test(p.output));
 if(!item||discipline.some(([rx,needed])=>rx.test(p.input)&&!needed.test(q.positive)))return;
 if(/\b(?:seasonal|seasonality|each (?:month|season)|month of the year)\b/.test(p.output)&&!/\b(?:season\w*|each month|by month|monthly|periodic\w*)\b/.test(q.positive))return;
 return item;
}
// A narrow prerequisite on the card can override a tempting word match.
// A related but unverified use remains visible for manual inspection.
function scopeCaution(q,p){
 const t=q.positive,s=p.input,o=p.output;
 const ask=rx=>rx.test(t),takes=rx=>rx.test(s),gives=rx=>rx.test(o);
 const block=text=>({text,hide:true}),hold=text=>({text,hide:false});
 if(p.tool&&!p.fa.has('richness')&&q.a.has('richness')&&ask(/\b(?:raref\w*|accumulation curve\w*|sample coverage)\b/)&&
    !ask(/\b(?:already (?:computed|calculated|estimated)|have (?:estimates|estimates of richness|a diversity table))\b/)&&
    !gives(/\b(?:rar[ei]f\w*|sample coverage|species richness|richness estimates?|accumulation curve\w*|interpolation|extrapolation)\b/)&&
    !takes(/\b(?:species by sample|sample by species|species counts?|abundance (?:table|matrix))\b/))
    return hold('A generic summary or plot does not calculate the requested sampling curve. Check whether the estimates already exist.');
 if(p.tool&&q.a.has('plot')&&!q.a.has('derive')&&takes(/\b(?:source columns? for a formula|formula for (?:the |a )?new column)\b/)&&!gives(/\b(?:plot|chart|diagram|figure)\b/)&&
    !ask(/\b(?:rescal\w*|normaliz\w*|normalis\w*|convert(?:ing)? (?:the |all )?(?:measurements?|units?)|deriv\w*|calculat\w*|comput\w*|divid\w*|percent change|difference|ratio|formula|per (?:unit|square|litre|liter|metre|meter|hectare|mile|hour|second|minute|sq|kilometre|kilometer))\b/))
    return hold('The record describes calculating a column. Check whether you need that calculation before making a figure.');
 if(p.model&&ask(/\b(?:bioacoustic\w*|bird songs?|animal calls?|animal vocali[sz]\w*)\b/)&&q.m.has('audio')&&
    gives(/\b(?:patch level|patches|patch tokens|spectrogram patches)\b/)&&!gives(/\b(?:per clip|each clip|whole clip|per recording|per window|pooled|class scores)\b/)&&
    !ask(/\b(?:individual patches|spectrogram patches|patch level|patch embeddings|frames?)\b/))
    return hold('Only within-clip features are described. Check how a whole clip is represented and whether the model covers this sound.');
 if(p.tool&&q.m.has('spectrum')&&q.formats.has('mgf')&&ask(/\b(?:match\w*|scor\w*|similarity|library|search)\b/)&&
    gives(/\b(?:mgf|mascot generic format|converted (?:mass spectrometry )?file)\b/)&&!takes(/\b(?:mgf|mascot generic format)\b/)&&
    !ask(/\b(?:convert\w*|reformat\w*|mzml|mzxml)\b/))
    return hold('The description covers file conversion. Check for a reader of the existing peak lists and a separate matching operation.');
 // A shared table, a timestamp or a group name cannot stand in for
 // specialised measurements or a missing intermediate object.
 if(p.tool&&specificInputs.some(([rx,needed])=>rx.test(s)&&!needed.test(t))&&
      (q.m.has('tables')||q.m.has('times')||q.m.has('points')||q.m.has('survey'))&&
      ![...p.fm].some(v=>!['tables','times','points','survey','dates','terms'].includes(v)&&q.m.has(v)))
    return block('The record expects a different kind of input. Check how those measurements or identifiers would be obtained.');
 if(p.tool&&q.m.has('alignment')&&takes(/\b(?:existing|previously computed|already calculated) (?:frequencies|logo|profile)\b/)&&!ask(/\b(?:i have|given|start with) (?:the |an? )?(?:frequencies|logo|profile)\b/))
    return hold('This step needs a computed profile. Check how to produce it from the alignment.');
 if(p.tool&&takes(/\b(?:existing |fitted |computed )?(?:ordination (?:plot|object|model)|ordination or ordination plot|nmds object|ordination scores)\b/)&&
    !ask(/\b(?:have|with|given|from|existing|fitted|already|completed|my) (?:an? |the )?(?:existing |fitted |computed |finished )?(?:nmds|ordination|pcoa)\b/)&&
    !ask(/\b(?:enclos\w*|convex hull|outline groups?)\b/))
    return hold('This step starts from an ordination. Check how to calculate it from the measurements first.');
 if(p.tool&&q.m.has('points')&&ask(/\b(?:inside|within|intersect\w*|boundaries|polygons?|zones?)\b/)&&
    !ask(/\b(?:already assigned|grouping column|already grouped|group labels?|area codes?|group identifiers?|group ids?)\b/)){
    if(takes(/\b(?:vector layers?|shapefiles?|feature collection)\b/)&&gives(/\b(?:feature collection|geojson|vector layers?)\b/)&&
       !gives(/\b(?:counts?|join\w*|inside|intersect\w*|summar\w*|attributes from match\w*)\b/)&&!ask(/\b(?:reproject\w*|transform\w*|convert\w*|geojson|projection|coordinate (?:system|reference))\b/))
       return hold('A file conversion does not assign points to their containing areas or count them.');
    if(takes(/\b(?:grouping columns?|grouping variables?|grouped summaries|define the groups|group labels?|grouping fields?|columns? to group by)\b/)&&!takes(/\b(?:polygons?|boundary|boundaries|spatial join|geometries)\b/))
       return hold('This summary needs an area assigned to each row. First check how point locations are matched to boundaries.');
    if(gives(/\b(?:endemism|richness adjusted|species diversity|richness indices)\b/)&&!ask(/\b(?:endemism|richness|diversity|species count|number of species|unique species)\b/))
       return block('A biodiversity index does not give the requested count of observations by area.');
 }
 if(p.tool&&q.a.has('join')&&takes(/\b(?:sorted|ordered)\b/)&&gives(/\b(?:nearest|closest|preceding|following|within tolerance)\b/)&&
    ask(/\b(?:by|on|matching|same|using) (?:the |a |an |shared )?(?:\w+ ){0,2}(?:id|ids|identifiers?|accessions?|names?|codes?)\b/)&&
    !ask(/\b(?:near\w*|closest|tolerance|as of|asof|within \d+|preceding|following|stagger\w*|approximate\w*|out of sync)\b/))
    return hold('This is a proximity match. Check whether the task needs exact agreement on an identifier instead.');
 if(p.model&&q.m.has('alignment')&&ask(/\b(?:figure|chart|plot|logo|graphic|frequenc\w*)\b/)&&
    !ask(/\b(?:embedding\w*|representations?|language model|pre ?trained|contextual vectors?|feature vectors?)\b/)&&
    gives(/\b(?:embeddings?|contact maps?|structure prediction)\b/)&&!gives(/\b(?:logo|frequency|figure|graphic|chart|plot)\b/))
    return block('A sequence representation is different from a figure showing the observed frequencies at each position.');
 if(q.axes.m.has('accessibility')&&!q.m.has('spectrum')&&p.fm.has('spectrum'))
    return block('These peaks refer to spectra. Check the starting file and measurement.');
 if(q.m.has('points')&&!q.m.has('raster')&&!ask(/\b(?:raster\w*|satellite|earth observation|sentinel|modis|land use|remote sensing|temperature|climate|surface data|gridded)\b/)&&takes(/\b(?:satellite|earth observation|remote sensing|gridded|environmental rasters?|a raster (?:file|grid|map|layer)|input raster)\b/))
    return block('This result needs a raster or Earth observation product. Check whether you have that input.');
 if(q.m.has('points')&&ask(/\b(?:inside|within|intersect\w*|overlap\w*)\b/)&&ask(/\b(?:polygons?|boundaries|zones?|counties|districts?|reserves?)\b/)&&takes(/\b(?:join key|field for the same key|common key|shared key|matching fields?|matching attributes?)\b/)&&!takes(/\b(?:overlap|intersect\w*|match\w* by geometry)\b/))
    return block('Matching attribute values does not establish whether a point is inside a boundary.');
 if(ask(/\b(?:heat ?maps?|colou?red matrix|columns?|line chart|plot|axes)\b/)&&q.measurementSeries&&discipline.some(([rx,needed])=>rx.test(s)&&!needed.test(t)))
    return block('Check the input. This chart is specific to a different kind of measurement.');
 if((q.measurementSeries||q.m.has('times'))&&ask(/\b(?:loggers?|temperature|humidity|weather|air pressure|ocean|tree rings?)\b/)&&takes(/\b(?:anndata|cell by gene|single cell|cell type labels?|genotypes?|snpmatrix|dna|protein sequences?|taxon by site|gene expression|expression table)\b/)&&!ask(/\b(?:genomic|sequence\w*|expression|single cell|taxon\w*|genotype\w*)\b/))
    return block('This operation requires a different measurement or a precomputed object.');
 if(!q.m.has('movie')&&q.m.has('times')&&!ask(/\b(?:season\w*|monthly|periodic\w*|each month|repeating|by month|daily cycle|quarter\w*)\b/)&&gives(/\b(?:seasonal position|seasonality|each season|for each month|each calendar month)\b/))
    return hold('A seasonal summary may combine observations from different years. Check whether the individual dates must stay visible.');
 if(!ask(/\b(?:look up|download|find a dataset|retrieve records|public release|observatory|catalogue|database|data source|access to|where can i find|search for data)\b/)&&
   ask(/\b(?:my|our|downloaded|i have|i ve got|show|display|plot|compare)\b/)&&
   takes(/\b(?:sites? and dates? covered|covered by the (?:public )?\w+ (?:survey|release)|observations? (?:from|within) the \w+ (?:dataset|database)|only in the \w+ (?:dataset|project))\b/))
    return hold('The record describes a particular collection. Check that the tool can accept your own records.');
 if(q.m.has('survey')&&ask(/\b(?:abundance|counts?|density|per unit area|per square)\b/)&&
   !ask(/\b(?:raref\w*|richness|accumulation|community composition|diversity|species number|number of species|coverage|sampling curves?)\b/)&&
   gives(/\b(?:diversity indices|expected number of species|species richness|sites accumulate|rarefaction)\b/))
    return block('The number of species and the abundance of each species answer different questions.');
 if(ask(/\b(?:absent|absence|never present|no observations?|unsurveyed|occurred|no record|not observed)\b/)&&
   ask(/\b(?:nobody|no one|unsurveyed|positive (?:records?|observations?) only|presence only|surveyed at all|not surveyed|never surveyed)\b/)&&
   !gives(/\b(?:survey effort|non detections?|occupancy|detection probability|survey coverage|unobserved|estimated absences?)\b/))
    return hold('An empty row does not distinguish an observed absence from a missing visit. Check for independent information on survey effort.');
 if(q.m.has('taxa')&&ask(/\b(?:synonyms?|nomenclature|accepted names?|taxonomic (?:matches|backbone|status)|species names?)\b/)){
    if(takes(/\b(?:marine taxa|marine species|ocean species)\b/)&&!ask(/\b(?:marine|ocean|sea|coast\w*|aquatic|intertidal|reef|coral)\b/))return hold('The scope here is marine taxa. Check the relevant taxonomic group.');
    if(p.tool&&p.fm.has('tables')&&!p.fm.has('taxa')&&(p.fa.has('join')||p.fa.has('filter'))&&!gives(/\b(?:synonym\w*|taxonom\w*|name resolution|scientific names?)\b/))
      return hold('Filtering or joining rows requires a matching rule. This record does not resolve older taxonomic names.');
 }
 if(!p.model)return;
 if(q.m.has('cells')&&q.embed&&p.fm.has('protAb')&&!ask(/\b(?:antibod\w*|surface proteins?|cytof|protein abundanc\w*|protein profiles?|proteomics|cite seq|adt|marker panels?)\b/)&&takes(/\b(?:protein abundanc\w*|cytof|cite seq|protein markers?)\b/)&&!takes(/\b(?:gene counts?|transcriptom\w*|or gene expression|rna alone|rna only)\b/))
    return hold('This input includes protein measurements. Check which assays are available for the cells.');
 if(!q.embed||q.already)return;
 if(q.m.has('movie')&&ask(/\b(?:infrared|thermal|night vision|monochrome|gr[ae]y ?scale)\b/)&&takes(/\b(?:rgb|colou?r channels?|three channel)\b/)&&!takes(/\b(?:infrared|thermal|night vision|monochrome|gr[ae]y ?scale)\b/))
    return hold('The record expects colour frames. Check whether it supports your recording modality before comparing clips.');
 if(q.m.has('photo')&&ask(/\b(?:scanned|scans?|digitised|digitized|pressed|sheet images?)\b/)&&
    /\b(?:printed|stamps?|labels?|backgrounds?|writing|captions?|annotations?)\b/.test(q.raw)&&
    !takes(/\b(?:scans?|scanned|sheets?|document images?|isolated objects?|foreground masks?)\b/)&&
    !gives(/\b(?:mask\w*|foreground|remov\w* (?:labels?|text|backgrounds?))\b/))
    return hold('The record describes whole images or image patches. Check what will keep printed marks or background out of the comparison.');
 if(q.m.has('micro')){
    if(takes(/\b(?:cell painting|immunofluorescen\w*|five channel|four channel|human protein atlas|fluorescen\w*|stimulated emission depletion)\b/)&&!ask(/\b(?:cell painting|fluorescen\w*|human protein atlas|dapi|stain\w*|confocal|four channel|five channel|sted|high content)\b/))
       return hold('This input specifies a particular assay or channels. Check the image preparation before using the representation.');
    if(q.nonCrop&&!q.units.size&&takes(/\b(?:crops?|segmented cells?)\b/)&&!takes(/\b(?:full images?|whole fields?|fields? of view|uncropped|unsegmented)\b/))
       return hold('The input requires crops. Check whether the released model accepts whole fields.');
 }
 if(q.m.has('audio')&&ask(/\b(?:birds?|soundscapes?|animal calls?|vocali[zs]\w*|acoustic|bioacoust\w*|wildlife)\b/)){
    if(takes(/\b(?:hydrophone|underwater|reef)\b/)&&!ask(/\b(?:underwater|marine|hydrophone|coral|ocean|reef|sea|whales?)\b/))return hold('The input describes underwater sound. Check that the recording environment is appropriate.');
    if(!ask(/\b(?:speech|text|caption\w*|descriptions?|language|environmental sounds?|general audio)\b/)&&
       (takes(/\b(?:text descriptions?|written|speech|transcribed)\b/)||gives(/\b(?:audioset|speech tokens?|spoken words?)\b/))&&!takes(/\b(?:bird\w*|animal\w*|wildlife|vocali[sz]\w*)\b/))
       return hold('The supplied description does not establish support for this kind of animal recording.');
 }
 if(q.m.has('imagery')&&gives(/\b(?:annual|one year|yearly)\b/)&&!ask(/\b(?:year|annual\w*|yearly)\b/)&&ask(/\b(?:tiles?|seasons?|days?|across dates|dates?|patches?|single images?)\b/))
    return hold('Check the time scale. A representation for a year may combine the observations you want to compare.');
 if(q.m.has('papers')&&ask(/\b(?:search|retriev\w*|similar\w*|index\w*|compare\w*)\b/)&&gives(/\b(?:per token|token level|each token)\b/)&&!gives(/\b(?:sentence|document|paper|abstract|retrieval|pooled|paragraph)\b/))
    return hold('This describes token outputs. Check how a whole text is represented before comparing documents.');
 if(ask(/\b(?:herbarium|herbaria|pressed (?:plants?|specimens?)|specimen sheets?)\b/)&&takes(/\b(?:organism|insect|bird|wildlife|animal) (?:images?|photographs?|photos?|specimen)\b/)&&!takes(/\b(?:herbarium|botanical|plant|leaf|leaves|pressed)\b/))
    return hold('Check whether this model was evaluated on specimens mounted on sheets, including labels and collection marks.');
}
// Distinguish counting objects in images from an expression count matrix.
// Look for what the operation returns. A label image still needs a count.
function objectCountRequest(text) {
 const tally=/\b(?:count(?:s|ing)?|number of|how many|enumerat(?:e|ion)|tally)\b/;
 const objects=/\b(?:cells?|cellular|nuclei|nucleus|nuclear|objects?|particles?|blobs?|colonies|spots?)\b/;
 const picture=/\b(?:images?|imagery|pictures?|micrographs?|microscop\w*|masks?|fluorescen\w*|dapi|pixels?|bright ?field|confocal|fields? of view|thresholded|segmented)\b/;
 if(!tally.test(text)||!objects.test(text))return null;
 if(/\b(?:rna|scrna\w*|transcript\w*|genes?|datasets?|spreadsheets?|excel|nonempty|matri\w*|csv|cytomet\w*|ha?emocytometer|blood count|flow|fcs|umis?|reads?|cell by gene)\b/.test(text)&&!picture.test(text))return null;
 if(!picture.test(text)&&!/\b(?:count(?:ing)? (?:the |my )?(?:cells|nuclei)|cell counts?|number of cells|how many cells)\b/.test(text))return null;
 if(/\b(?:xylem|wood|stomat\w*|tree rings?|neurites?|vessels?|vascular|dendrites?|pores?|leaf|leaves|roots?|neurons?|histograms?|pixel counts?|point clouds?|satellite|aerial)\b/.test(text))return null;
 if(/\b(?:embeddings?|cell type annotation|gene expression|expression matrix|scrna\w*|counts? (?:matrix|table)|count data)\b/.test(text))return null;
 return {nuclear:/\b(?:nuclei|nucleus|nuclear|dapi|hoechst)\b/.test(text),
   cells:/\bcells?\b/.test(text),plant:/\bplants?\b/.test(text),picture:picture.test(text),
   prepared:/\b(?:already (?:segmented|labelled|labeled)|binary (?:images?|masks?)|label (?:masks?|images?)|thresholded|separated objects?)\b/.test(text)};
}
function countStep(req,profile) {
 const {fm,fa,input,output}=profile,terms=input+' '+output;
 if(!fm.has('image')&&!fm.has('micro')&&!fm.has('masks'))return null;
 if(/\b(?:xylem|stomat\w*|tree rings?|wood anatomy|neurites?|dendrites?|pore axes|vessel diameters?|leaf surface)\b/.test(terms)||
    !req.plant&&/\b(?:plant cells?|plant tissues?)\b/.test(input))return 'different';
 if(fa.has('count')&&/\b(?:count|counts|number of objects)\b/.test(output)&&
     /\b(?:per|for each|for every) (?:(?:analysed|analyzed|input|individual|processed|original) )?(?:image|slice|frame|field of view)\b/.test(output)&&
     /\b(?:mask|objects?|particles?|nuclei|cells?)\b/.test(input)&&!/\bpixel counts?\b/.test(output))return 'count';
 if(!req.prepared&&fa.has('segment')&&/\b(?:cells?|cellular|nuclei|nucleus|nuclear)\b/.test(terms)&&
     /\b(?:masks?|labels?|segmentation|instances?|outlines?)\b/.test(output)&&
     !/\b(?:existing (?:mask|label)|edited|manually edited)\b/.test(terms))return /\b(?:nuclei|nucleus|nuclear)\b/.test(terms)?'nuclei':'cells';
 return null;
}
function create(pack){
 const intent=typeof module!=='undefined'&&module.exports?require('./intent.js'):scope.Intent;
 const locationRules=typeof module!=='undefined'&&module.exports?require('./model_location.js'):scope.CodingLocation;
 const jobs=typeof module!=='undefined'&&module.exports?require('./jobs.js'):scope.Jobs;
 const details=(typeof module!=='undefined'&&module.exports?require('./choices.js'):scope.Clarification).create(pack,intent);
 const assess=(typeof module!=='undefined'&&module.exports?require('./steps.js'):scope.StepMatcher).create(pack,words,norm);
 const N=pack.records.length,df=new Map(),lengths={},mapping=evidenceTerms(pack.pilot);
 const common=intent.ordinaryLanguage(pack.records);
 const filterEvidence=(x,key)=>{
    if(!key)return true;
    const v=pack.pilot.records[x.record.id];
    if(key==='task')return !!v?.task;
    if(key==='example')return !!(v?.worked||v?.task||v?.example);
    if(key==='excerpt')return !!(v?.support?.anchors?.length||v?.worked||v?.task);
    return x.tier===key;
 };
 const docs=pack.records.map(r=>{
  const f=fields(r,pack),terms=new Map(),lens={},texts={};
  for(const [key,text]of Object.entries(f)){
    const tokens=words(text);lens[key]=tokens.length; lengths[key]=(lengths[key]||0)+tokens.length;
    texts[key]=tokens.join(' ');
    for(const t of tokens){
      const tf=terms.get(t)||{};tf[key]=(tf[key]||0)+1;terms.set(t,tf);
    }
  }
  for(const t of terms.keys())df.set(t,(df.get(t)||0)+1);
  const variants=[r.name,r.current,r.id,...(r.aliases||[])].filter(Boolean).map(norm);
  const embedded=intent.nameKeys(r,common),profile=intent.describe(r,pack);
  const overloaded=new Set(embedded.filter(([,,ambiguous])=>ambiguous).flatMap(([key])=>words(key)));
  return {r,terms,lens,texts,variants,embedded,profile,overloaded,activities:jobs.card(r,pack.pilot.records[r.id],norm,words)};
 });
 for(const k in lengths)lengths[k]=Math.max(1,lengths[k]/N);
 const idf=t=>Math.max(1.05,Math.min(5.4,Math.log(1+(N-(df.get(t)||0)+.5)/((df.get(t)||0)+.5))));
 function search(query,filters={}){
  const original=query,prefs=intent.preferences(query);
  if(prefs.gui||prefs.cpu)query=prefs.core;
  const location=locationRules.interpret(query,filters.location||(filters.local?'inference':''),filters.type==='rca',pack.records,pack.locations);
  const literal=norm(query),absent=intent.unavailable(literal);
  const wantedText=intent.requestedTests(absent.excluded.size?absent.text:literal);
  const tokens=absent.excluded.size||wantedText!==literal?wantedText:query,keywords=[...new Set(words(tokens))].slice(0,70),goal=requested(tokens);
  const spec=intent.features(query),context=assess(spec.positive),view=intent.notices(spec,pack.axes);
  const work=literal?jobs.interpret(spec,words):null;
  const want=taskIntent(spec),plan=intent.scopePlan(original),requestedTasks=tasksFor(spec);
  if(objectCountRequest(literal)?.picture===false)view.details.push('These examples assume you have images. For another kind of data, include the measurement or file type.');
  if(plan.some(c=>c.id==='privacy'))view.details.push(intent.privacyWarning);
  const joiningTables=/\b(?:join|merge|combine|link|match)\w*\b/.test(literal)&&/\b(?:csvs?|tables?|spreadsheets?|sheets?|tsvs?|data ?frames?)\b/.test(literal)&&/\b(?:id|ids|keys?|common|shared|matching|column|identifier\w*|field|on|by)\b/.test(literal)&&!/\b(?:map|spatial|geo\w*|shapefiles?|coordinates?|features?|vector layers?|rasters?|qgis|gis)\b/.test(literal);
  const focus=keywords.filter(t=>!broad.has(t)),weight=t=>idf(t)*(broad.has(t)?.22:1);
  const total=keywords.reduce((sum,t)=>sum+weight(t),0)||1,facets=mapping(tokens);
  const specific=keywords.filter(t=>/^(?:embedding|mask|cluster|plot|track|label|annotate|align|enrichment|fold|summary|count|join|merge|heatmap|coordinate|tree|overlay|superposition|record|accession|identifier|abundance|localization|probability|table|peak|statistic|diagram|boundary|report|csv|duplicate|histogram)$/.test(t));
  const org=orgs.filter(x=>keywords.includes(x)),askModel=/\b(pretrained|pre trained|foundation model|learned|encoder|embedding|embeddings|representation learning)\b/.test(literal);
  const source=literal.split(/\b(?:from|using|given|starting with|i have)\b/).pop();
  const anchors=[
   [/\b(?:protein sequences?|amino acid sequences?|sequences? of proteins?)\b/, /\b(?:aminoacid|protein sequence|sequence of protein|peptide|protein fasta)\b/],
   [/\b(?:dna sequences?|genomic sequences?|nucleotide sequences?)\b/, /\b(?:dna|genome|nucleotide|fasta)\b/],
   [/\b(?:rna sequences?|mrna sequences?|rna transcripts?)\b/, /\b(?:rna|mrna|transcript|nucleotide)\b/],
   [/\b(?:protein (?:accessions?|ids?)|accession (?:numbers?|ids?))\b/, /\b(?:accession|protein|identifier|id)\b/],
   [/\b(?:microscope images?|micrographs?|microscopy images?|microscopy|fluorescence images?)\b/, /\b(?:microscopy|image|slide|micrograph)\b/],
   [/\b(?:scanned|scans?|pdfs?)\b/, /\b(?:scanned|scan|pdf|screenshot|document|paper|image)\b/],
   [/\b(?:annotation files?|gff3?|gtf)\b/, /\b(?:gff3?|gtf|annotate)\b/],
   [/\b(?:scrna seq|single cell rna|scrnaseq)\b/, /\b(?:scrnaseq|expression|singlecell|single cell|transcriptome|anndata)\b/]
  ].filter(([rx])=>rx.test(source)||rx.test(literal));
  const operate=/\b(lookup|look up|retrieve|extract|plot|join|merge|combine|convert|read|summarise|summarize|validate|table|spreadsheet|calculate|scan|aggregate|list of|already|coordinates|filter|count)\b/.test(literal);
  const coding=/\b(code|coding|script|scripts|ide|programming|developer|repository|terminal|debug|troubleshoot|notebook|python|slurm|r studio|jupyter|sql|spreadsheet|csv|table|dataframe|workbook|rows|columns|merge|join)\b/.test(literal);
  const tally=objectCountRequest(literal);
  const rows=[],refs=[];
  for(const doc of docs){
   const {r,terms,lens,texts,variants,embedded,profile}=doc;
   if(!intent.facets(profile,filters))continue;
   if(filters.type&&filters.type!==r.type)continue;
   if(filters.section){
     const key=sectionKey(filters.section);
     if(location&&['cli','ide'].includes(key)){
       if(!locationRules.interfacesFor(pack.locations?.[r.id],location.kind).includes(key))continue;
     }else if(key!==sectionKey(r.section))continue;
   }
   if(filters.species&&!phrase(norm([r.given,r.produces,r.description,r.uses,r.domain].join(' ')),norm(filters.species)))continue;
   // Apply scope before lexical candidate pruning. Deep reading must keep the same scope.
   if(location&&(r.type!=='rca'||!locationRules.allowed(r,pack.locations?.[r.id],location)))continue;
   if(filters.open&&!/^open.source$/i.test(r.access))continue;
   const exact=!!literal&&variants.some(a=>a===literal||a.replaceAll(' ','')===literal.replaceAll(' ',''));
   const named=!exact&&!!literal&&intent.mentions(query,wantedText,embedded);
   const fit=literal?intent.decide(spec,profile,r):null;
   const counting=tally&&!location&&!r.reference?countStep(tally,profile):null;
   const matches=[],fieldHits=new Set();let score=0,coverage=0,primary=0,outputHits=0;
   for(const t of keywords){
     let best=0,used,where=[],power=0;
     for(const alt of [t,...(aliases.get(t)||[])]){
      let counts=terms.get(alt);if(!counts)continue;
      if(!named&&!exact&&doc.overloaded.has(alt)&&counts.name)counts=Object.fromEntries(Object.entries(counts).filter(([field])=>field!=='name'));
      let amount=0;
      for(const [k,n] of Object.entries(counts))amount+=weights[k]*Math.min(3,n)/(.67+.33*lens[k]/lengths[k]);
      const mult=alt===t?1:.43,value=weight(t)*mult*amount*2.15/(1.15+amount);
      if(value>best){best=value;used=alt;where=Object.keys(counts);power=mult;}
     }
     if(!best)continue;
     score+=best;coverage+=weight(t)*power;
     if(!broad.has(t)&&power===1)primary++;
     if(goal.has(t)&&where.some(k=>k==='output'||k==='result')){
       score+=best*.68;outputHits+=power;
     }
     matches.push({term:t,via:used,fields:where});
     for(const k of where)fieldHits.add(k);
   }
   const attribution=context.hits.get(r.id);
   const related=requestedTasks.length&&directLink(requestedTasks,profile,spec);
   const job=jobs.match(work,doc.activities,r,fit);
   const tag=pack.pilot.records[r.id];
   const item=intent.exampleEvidence(r,tag?.task);
   const taskConditions=item&&plan.length?intent.conditionReport(plan,item.row,item.review):[];
   // Overlap such as "rank" and "test" cannot establish a named method.
   // Preserve the parent independently and still support exact title lookup.
   const matchedTask=!!job?.taskHit&&!taskConditions.some(c=>c.status!=='supported'&&
       ['method','comparison','shape','scan','quantity','projection','excludedInput'].includes(c.id));
   const taskExact=!!literal&&doc.activities.example?.title===literal;
   if(!counting&&!location&&literal&&!taskExact&&!matchedTask&&!job?.surface&&!related&&!attribution&&!fit?.propose&&!exact&&!named&&(!matches.length||(!primary&&focus.length>=2&&matches.every(x=>broad.has(x.term)))))continue;
   const fraction=coverage/total;
   score*=.48+fraction;
   for(let i=1;i<keywords.length;i++){
    const pair=keywords[i-1]+' '+keywords[i];
    if(['name','output','input','uses','result','material'].some(f=>phrase(texts[f],pair)))score+=2.05;
   }
   const io=(fieldHits.has('input')||fieldHits.has('material'))&&(fieldHits.has('output')||fieldHits.has('result'));
   if(io)score*=1.24;
   if(askModel){if(r.type==='bfm')score*=1.32;}
   if(operate&&r.type==='conv')score*=1.27;
   if(coding&&r.type==='rca')score*=1.16;
   if(r.type==='conv'&&keywords.includes('accession')&&phrase(texts.description,'accession'))score*=1.28;
   if(!coding&&r.type==='rca'&&!filters.type&&!filters.local)score*=.68;
   const declared=tag?.organism;
   const anchored=[texts.input,texts.output,texts.domain,texts.uses].join(' ');
   const orgMatch=org.some(x=>phrase(anchored,x));
   const conflict=org.length===1&&(
       ['mouse','human','yeast','zebrafish','maize'].includes(declared)&&!org.includes(declared)||
       org[0]==='invertebrate'&&/\b(human|mouse|mammal)\b/.test(anchored));
   const imaging=context.mx||/\b(brightfield|microscopy|micrographs?|images?|imaging|immunofluorescen\w*|fluorescen\w*|slides?)\b/.test(literal);
   const engines=['nextflow','snakemake','cwl','wdl'];
   const workflow=engines.filter(x=>phrase(literal,x));
   const otherEngine=workflow.length===1&&!phrase(anchored,workflow[0])&&engines.some(x=>phrase(anchored,x));
   const exome=/\b(exome|wes)\b/.test(literal);
   const exomeMismatch=exome&&/\b(scatac|scatacseq|atacseq|bacterial|prokaryot\w*|microbial|bacteria|expression)\b/.test(texts.input)&&!/\b(exome|wes)\b/.test(anchored);
   const modalityRisk=otherEngine||exomeMismatch||(keywords.includes('scrnaseq')&&!imaging&&/\b(image|microscopy|fluorescence)\b/.test(texts.input)&&!/\b(scrnaseq|expression|transcriptome|anndata)\b/.test(texts.input))||
    (keywords.includes('proteomics')&&/\b(scrnaseq|transcriptome|rnaseq)\b/.test(texts.input)&&!/\b(proteomics|spectrometry|msms|peptide|protein)\b/.test(anchored))||
    (keywords.includes('bulk')&&/\b(scrnaseq|singlecell|single cell)\b/.test(texts.input)&&!phrase(anchored,'bulk'));
   let caution=otherEngine?'Check the workflow engine. The record names a different one.':conflict||modalityRisk?'Check the input. The recorded organism or data type may differ.':
      ((org.length&&!orgMatch)||/\b(brightfield|bright field)\b/.test(literal)&&!anchored.includes('brightfield'))?'Check organism or imaging compatibility before use.':'';
   const pairs=(tag?.capabilities||[]).filter(c=>c.state!=='use'&&facets.inputs.has(c.input)&&facets.outputs.has(c.output));
   const step=literal?(pairs.find(c=>c.state==='listed')||pairs[0]):intent.browsePair(profile,filters);
   let reviewed=!!(step&&(!literal||!caution&&primary>0&&fraction>=.28));
   if(reviewed)score*=1.33;
   if(orgMatch&&!conflict)score*=1.09;
   if(conflict||modalityRisk)score*=.36;
   // Prefer evidence in what a resource returns. Input mentions alone are not outputs.
   const outputTerms=matches.filter(m=>specific.includes(m.term)&&m.fields.some(f=>f==='output'||f==='result'));
   const taskPair=outputTerms.some(m=>matches.some(x=>x.term!==m.term&&x.fields.some(f=>f==='input'||f==='material')));
   if(specific.length&&outputTerms.length)score*=1+.34*Math.min(2,outputTerms.length);
   if(keywords.includes('embedding')&&askModel)score*=outputTerms.some(m=>m.term==='embedding')?1.84:.64;
   if(operate&&r.type==='conv'&&taskPair)score*=1.24;
   const inputSurface=[texts.input,texts.material].join(' ');
   const anchorFits=anchors.some(([,rx])=>rx.test(inputSurface));
   const anchorMiss=anchors.length>0&&!anchorFits&&r.type!=='rca'&&!!texts.input;
   if(anchorFits)score*=1.35;
   if(anchorMiss)score*=.36;
   if(askModel&&keywords.includes('embedding')&&phrase(texts.output,'embedding')&&anchorFits)score*=1.26;
   if(keywords.includes('accession')&&keywords.includes('protein')&&phrase(texts.output,'protein'))score*=1.6;
   const insufficient=focus.length>=3 ? (primary<2||fraction<.34) : focus.length===2 ? primary<1||fraction<.35 : !primary&&focus.length>0;
   const explicitFile=/\b(?:scanned|annotation file|gff3?|gtf)\b/.test(literal);
   if(/\bscanned\b/.test(literal)&&/\b(?:ocr|scanned|scan)\b/.test(texts.input))score*=1.6;
   if(/\bper (?:protein|sequence|sample)\b/.test(literal)&&/\b(?:pooled|sequence level|protein level|sequence embedding|sample embedding)\b/.test(texts.output))score*=1.4;
   let weak=!!literal&&!exact&&!named&&!reviewed&&(conflict||modalityRisk||explicitFile&&anchorMiss||(insufficient&&!(taskPair&&primary>=1&&fraction>=.16)&&!(anchorFits&&primary>=1&&(fraction>=.18&&outputHits>0||explicitFile&&fraction>=.14))&&!(primary>=2&&fraction>=.24&&io&&outputHits>0))||(!focus.length&&matches.length<2));
   let contribution=(!r.reference&&!conflict&&!modalityRisk&&attribution)||null;
   if(contribution&&context.single&&context.mx&&contribution.mode==='cell'){
     contribution={...contribution,limit:'Check the species and expression format. This step only covers the RNA profiles. Joint analysis with images is not established.'};
   }
   if(contribution&&exome&&!/\b(exome|wes|somatic|variant)\b/.test(anchored))contribution=null;
   if(context.mx&&context.single&&/\b(?:generated|synthesized|synthesised)\b.*\bimages?\b/i.test(r.produces)&&!/\b(generat\w*|synthesi\w*|virtual stain\w*)\b/.test(literal))weak=true;
   if(fit&&!r.reference){
    let declined=fit.ban||fit.hold;
    if(declined){
      reviewed=false;contribution=null;
      caution=fit.caution||caution;
      weak=!(exact||named);
      score*=fit.ban?.025:.35;
    }else{
      score=score+fit.lift;
      const condition=profile.limit||tag?.note;
      if(fit.propose&&!conflict&&!modalityRisk&&!contribution&&r.given&&r.produces){
       contribution={id:r.id,mode:'evidence',step:profile.task||r.produces,limit:condition||'Check the input format, output level and compatibility with your material in the source.',priority:6};
      }
      if(profile.add&&contribution&&!fit.propose&&!(fit.src&&fit.dst)){
       contribution=null;
       reviewed=false;
       if(!exact&&!named)weak=true;
      }
      if(contribution&&fit.modelMatch&&fit.suitable&&fit.dst)score+=14;
      if(!contribution&&!reviewed&&!exact&&!named&&spec.embed&&spec.subject.size&&!fit.modelMatch&&!fit.suitable)weak=true;
      if(!contribution&&!reviewed&&!exact&&!named&&spec.dest&&!fit.src&&!fit.dst)weak=true;
    }
    // A multi-part request needs more than an incidental mention on the wrong side.
    // Keep weaker possibilities in the expandable list and in the agent candidate pool.
    if(!contribution&&!reviewed&&!exact&&!named&&focus.length>=3){
       const asksOutput=[...spec.a].some(k=>!['lookup','stats','change','clean'].includes(k));
       const needsMaterial=spec.subject.size>0||spec.m.has('document')||spec.m.has('ids')||spec.m.has('network')||spec.m.has('raster');
       if((asksOutput&&!fit.dst||needsMaterial&&!fit.src&&!fit.suitable)&&fraction<.43&&!taskPair)weak=true;
       if(spec.embed&&!spec.already&&spec.subject.size&&r.type!=='bfm'&&!fit.dst&&!spec.a.has('plot')&&!spec.a.has('cluster'))weak=true;
       if(spec.a.has('gene')&&spec.m.has('ids')&&!profile.a.has('gene')&&!profile.m.has('ids')&&!fit.decisive)weak=true;
       if(spec.a.has('shape')&&!profile.a.has('shape')&&!exact&&!named&&!fit.decisive&&fraction<.5)weak=true;
       if(spec.m.has('document')&&spec.a.has('read')&&!profile.m.has('document')&&!fit.decisive)weak=true;
    }
    if(spec.missing&&!(exact||named))weak=true;
   }
   if(literal&&!r.reference&&fit){
      const cross=alignment(want,profile,matches,primary,fraction,spec);
      const safe=!fit.ban&&!fit.hold&&!modalityRisk&&!conflict&&!spec.missing&&!spec.infer;
      if(cross.off&&!exact){
         weak=!named;reviewed=false;contribution=null;
         caution=cross.off;score*=.045;
      }else if(safe){
         // A paired match can rescue a long question with a low fraction of exact words.
         // The same scope, access and constraint checks still apply to every rescue.
         if(cross.paired){
            score+=19+Math.min(14,(cross.m.length+cross.a.length-2)*5);
            weak=false;
            if(!contribution&&!reviewed&&profile.task&&profile.limit&&
                (profile.tool||!askModel||cross.a.includes('embed'))&&
                (primary>=3||fraction>=.25)&&!spec.constraints.genericCount){
              contribution={id:r.id,mode:'evidence',step:profile.task,limit:profile.limit,priority:3};
            }
         }else if(cross.strength>=2&&primary>=2)score+=5;
         // An unusually strong literal match may be worth inspection without a badge.
         if(primary>=3&&fraction>=.44&&io&&matches.some(v=>v.fields.includes('output')||v.fields.includes('result')))weak=false;
      }
   }

   if(literal&&!r.reference&&!exact&&fit&&!fit.ban&&!fit.hold&&!spec.infer&&!spec.missing&&!modalityRisk&&!conflict){
     const check=requirements(spec,want,profile);
     if(check.why){
        reviewed=false;contribution=null;
        if(!named&&check.hide)weak=true;
        score*=check.hide?.16:.53;
        if(check.showRelated){weak=false;score+=28;}
        caution=check.why;
     }else{
        score+=check.lift;
        if(check.reason&&!weak)caution=check.reason;
        if(check.reason&&profile.task&&profile.limit&&(!weak||want.material.has('cells')&&want.goals.has('ortholog')&&profile.fm.has('cells')&&profile.fa.has('classify'))){
           reviewed=false;
           contribution={id:r.id,mode:'evidence',step:profile.task,limit:profile.limit,priority:3};
           caution=check.reason;
        }
     }
   }
   if(literal&&!r.reference&&spec.units.size&&profile.model&&!spec.already&&fit&&!fit.ban&&!fit.hold&&!conflict&&!modalityRisk){
     const requested=[...spec.units],reported=profile.units;
     const missing=requested.filter(u=>!intent.unitSupported(u,reported,profile.input));
     if(!missing.length){
       if(fit.suitable||fit.compatible||named||!spec.subject.size)score+=42;
     }else if(requested.every(x=>['protein','sequence'].includes(x))&&/\b(?:protein|amino acid|peptide) sequences?\b/.test(profile.input)&&
        /\b(?:mean )?pooled (?:[0-9]+ (?:dimensional )?)?(?:embeddings?|vectors?|representations?)\b/.test(profile.output)&&!/\b(?:proteomes?|chains?|alignment|set of|domain|motif)\b/.test(profile.input+' '+profile.output)){
       reviewed=false;
       caution='This lists a pooled representation. Check whether each sequence gets exactly one result and how residues are pooled.';
     }else if(want.material.has('tissue')&&requested.length===1&&['tile','patch','crop'].includes(missing[0])&&[...reported].some(s=>['tile','patch','crop'].includes(s))){
       score+=21;
       caution='This describes a cropped tissue image. Check the image size, scale and preparation against your '+missing[0]+'s.';
       reviewed=false;
     }else if(reported.size){
       const note='The output describes a representation per '+[...reported].join(' or ')+'. Check the missing level ('+missing.join(', ')+') before choosing.';
       caution=caution?note+' '+caution:note;
       contribution=null;reviewed=false;
       if(!named&&!exact)score*=.49;
     }else if(fit.modelMatch){
       const note='Check whether this returns a separate vector for each '+missing.join(' or ')+'.';
       caution=caution?note+' '+caution:note;
       reviewed=false;contribution=null;
     }
   }
   if(literal&&!r.reference&&fit&&!exact){
     // A very specific starting format is more informative than a shared
     // topic. Do not equate handling an intermediate with deriving it.
     const t=spec.positive,src=profile.input,out=profile.output;
     const fm=profile.fm,fa=profile.fa;
     const suppress=(note,factor=.38,related=false)=>{
        reviewed=false;contribution=null;
        if(!named)score*=factor;
        if(related||named)weak=false;
        caution=note;
     };
     const valid=!fit.ban&&!fit.hold&&!modalityRisk&&!conflict&&!spec.missing&&!spec.infer;
     const relevant=(lift,note,endorse=false)=>{
        if(!valid&&!named)return;
        score+=lift;weak=false;
        if(note)caution=note;
        if(!endorse){contribution=null;reviewed=false;}
        else if(valid&&!reviewed&&!contribution&&profile.task&&profile.limit){
           contribution={id:r.id,mode:'evidence',step:profile.task,limit:profile.limit,priority:3};
        }
     };
     if(related&&valid){
        // Suggest a possible contribution only when it has a reviewed
        // prerequisite or explicit limit. Do not equate it with completion.
        score=Math.max(score,52);
        relevant(related.central?86:54,related.check,!!profile.task&&!!profile.limit&&!spec.embed);
     }
     if(profile.model&&spec.training.length){
        const training=[r.description,r.given,r.produces,r.domain,tag?.evidence];
        const absent=spec.training.filter(([,rx])=>!intent.trainingEvidence(training,rx));
        if(absent.length)suppress('Check the training data. This entry does not establish training on '+absent.map(x=>x[0]).join(' and ')+'.',.31);
        else if(valid&&(fit.suitable||fit.modelMatch||fit.src))score+=83;
     }
     if(want.material.has('flow')){
        const needGates=/\b(?:gating|gates?|positive events?|within the polygon)\b/.test(t);
        const accepts=/\b(?:fcs|flow cytometr\w*|flowframe|cytometry standard|cytof)\b/.test(src)||fm.has('flow');
        if(!accepts&&!want.material.has('image')&&fm.size)suppress('Check the input. This record does not list cytometry events or files.',.32);
        if(accepts&&needGates){
           if(/\b(?:gate[ds]?|gating|event fractions?)\b/.test(out))relevant(65,'Check how the gate is stored and whether it is applied to each file.',true);
           else if(/\b(?:scatter|scatterplot|point per (?:displayed )?event)\b/.test(out))relevant(55,'This shows the events. Applying a gate and exporting its counts or fractions are separate checks.');
           else if(/\b(?:events?|channels?)\b/.test(out))relevant(13,'The event data or report may be useful for inspection. Check the gate and the requested result separately.');
        }
     }
     const signal=/\b(?:big ?wig|bed ?graph|coverage tracks?|tss|genomic tracks?|signal tracks?|transcription start sites?)\b/.test(t)&&want.material.has('ranges');
     if(signal&&/\b(?:plot|chart|profile|heat ?map|graph|draw)\w*\b/.test(t)){
        if(/\b(?:big ?wig|bed ?graph|genomic signal|coverage track)\b/.test(src)&&/\b(?:heat ?map|matrix|profile|summary|plot)\b/.test(out))relevant(54,'Check the region coordinates, reference sequence and the unit of each row.',true);
        else if(/\b(?:scores?|signal|coverage)\b/.test(src)&&/\b(?:genomic|regions?|intervals?)\b/.test(src)&&/\b(?:heat ?map|plot|profile)\b/.test(out)){
           if(!fit.ban&&!conflict&&!modalityRisk){
             suppress('This plotting step needs an existing signal matrix. First check how to calculate it from the supplied tracks.',1,true);
             score+=38;
           }
        }else if(!/\b(?:genome|genomic|transcription start|bigwig|bedgraph)\b/.test(src))suppress('This expects a different table or matrix. A generic heatmap cannot derive signal around genomic regions.',.16);
     }
     if(want.material.has('reads')&&want.goals.has('qc')&&fm.has('reads')){
        if(/\b(?:quality|qc|adapter|contamination)\b/.test(out))relevant(36,'Check which quality measures are included and whether the summary covers one file or several.',true);
        else if(!/\b(?:length|sequences? counts?|number of reads?|statistics)\b/.test(t))suppress('File statistics or conversion alone do not measure the requested read quality.',.59);
     }
     if(spec.training.length&&profile.model&&want.material.has('spatial')&&!/\b(?:coordinates?|locations?|neighbou?r\w*|graph|positions?|x y)\b/.test(t)&&
        /\b(?:(?:with |and |plus |include |require\w* )(?:spatial )?coordinates?|spatial graph|from the spatial niche|neighbou?rhood graph)\b/.test(src)&&!/\b(?:optional\w*|without|or dissociated)\b/.test(src)){
        suppress('This method lists spatial context or coordinates as an additional input. Check what is available alongside the count table.',.65);
     }
     if(profile.model&&spec.embed&&spec.subject.has('cells')&&/\b(?:human |human only )/.test(src)&&/\b(?:mouse|mice|murine|rat|fly|zebrafish)\b/.test(t)&&!/\b(?:mouse|mice|murine|rat|fly|zebrafish|multiple species)\b/.test(src)){
        suppress('The input description names human data. Look for an explicit statement about your species.',.52);
     }
     if(spec.m.has('document')&&/\b(?:scanned|scans?|handwritten|handwriting|photocopied)\b/.test(t)&&!/\b(?:selectable text|already converted|already digitized|after ocr|i have text)\b/.test(t)){
        if(/\b(?:selectable text|text based pdf|searchable pdf|machine readable text)\b/.test(src)&&!/\b(?:scanned|ocr|handwrit\w*)\b/.test(src))suppress('This expects text that can already be selected. A scan may need recognition first.',.4);
        if(/\b(?:handwritten|handwriting)\b/.test(t)&&/\b(?:searchable|recognized text|text layer)\b/.test(out)&&!/\b(?:handwrit\w*|hand writing)\b/.test(src+' '+out))suppress('A text layer alone does not establish recognition of handwritten symbols.',.66);
        if(!fm.has('document')&&fm.has('tables')&&!/\b(?:scan\w*|document|ocr|image\w*|pdf)\b/.test(src))suppress('Check how the scan becomes a table. This step starts after extraction.',.28);
     }
     if(spec.subject.has('photo')&&spec.a.has('segment')&&/\b(?:seedling roots?|leaf veins?|stomata|xylem|wood anatomy)\b/.test(src)&&!/\b(?:roots?|veins?|stomata|xylem|wood anatomy)\b/.test(t))suppress('The record describes a specialised target. Check the object you want to outline.',.35);
     if(spec.subject.has('protein')&&!spec.m.has('structure')&&spec.embed&&!spec.already&&
       !/\b(?:proteomes?|structures?|complexes?|structures?|3d|pdb|coordinates?|alignments?|protein families|protein sets?)\b/.test(t)){
        if(/\b(?:whole proteomes?|complete proteomes?|proteome as a|assembly of|proteome wide)\b/.test(src))suppress('This expects a proteome. A single amino acid sequence may be insufficient.',.23);
        if(/\b(?:structure graph|3d structures?|structure file|pdb|atomic coordinates?)\b/.test(src)&&!/\b(?:or (?:an? )?(?:amino acid |protein )?sequences?|sequences? alone|structure optional|optional (?:predicted )?structures?)\b/.test(src))
           suppress('Check the input. This record calls for a structure as well as a sequence or in its place.',.28);
     }
     const atac=want.material.has('accessibility')||/\b(?:cell by peak|peak by cell|chromatin accessibility|scatac(?:seq)?|atac seq)\b/.test(t);
     const paired=/\b(?:paired|matching|matched|multi omics|multiome|both)\b/.test(t)&&/\b(?:rna|transcript\w*|expression)\b/.test(t);
     const requiresPairs=/\b(?:paired|matched|joint|together with)\b/.test(src)&&/\b(?:multi omics|multiome|rna|transcript\w*|expression)\b/.test(src)&&!/\b(?:alone|either|or both|optionally|one or both|separate modalities|individual modalities)\b/.test(src);
     if(atac&&!paired){
        const chromatin=/\b(?:atac\w*|scatac\w*|chromatin|accessibility|peaks?|cell by peak)\b/.test(src);
        const fragments=/\b(?:fragment files?|fragments? tsv|from fragments?|peak calling)\b/.test(t);
        if(!chromatin&&!fm.has('accessibility')&&!/\b(?:raw sequencing reads?|aligned reads?|binary alignments?|bam|fragments?)\b/.test(src))suppress('This record does not list chromatin accessibility as its input.',.26);
        else if(chromatin&&requiresPairs)suppress('This model expects paired measurements. Check whether a single assay is sufficient.',.38);
        else if(fragments&&chromatin&&!/\b(?:fragments?|reads?|alignments?|bam)\b/.test(src)){
           const accessible='This step expects profiles or counts. It does not show how to obtain them from the fragment file.';
           suppress(accessible,.77,valid&&!!(fit.src||fm.has('accessibility')));
           if(!weak)score+=21;
        }
     }
     if(!atac&&fm.has('accessibility')&&!fm.has('bulk')&&/\b(?:differential expression|gene counts?|gene expression|expression matrix)\b/.test(t)&&
        !/\b(?:gene expression|rna seq)\b/.test(src))suppress('Check the quantity. Counts for chromatin peaks are distinct from expression counts per gene.',.26);
     if(want.material.has('structure')&&spec.embed&&profile.model&&!spec.already){
        const molecular=/\b(?:atomic|atoms?|amino acids?|proteins?|residue\w*|pdb|mmcif|structural model|molecul\w*|crystal structure)\b/.test(src);
        if(fm.has('structure')&&molecular&&fit.modelMatch&&valid)score+=32;
        else if(!molecular&&!fm.has('structure'))suppress('The stated coordinates do not establish support for this molecular structure.',.17);
     }
     if(spec.nonCrop&&profile.model&&spec.embed&&spec.m.has('micro')&&/\bcell painting\b/.test(t)&&
        /\bcell painting (?:single cell |cell )?crops?\b/.test(src)&&!/\bcell painting (?:full |whole )?(?:fields?|fields? of view)\b/.test(src)){
        suppress('Check the exact checkpoint. A field of view from one assay and a cell crop from another cannot be used interchangeably.',.81);
     }
     if(/\b(?:nuclei|nucleus|nuclear)\b/.test(t)&&spec.m.has('micro')&&!/\b(?:nuclei|nucleus|nuclear)\b/.test(src+' '+out)){
        if(/\b(?:xylem|stomata|stomatal|pores?|tree rings?|neurites?|vascular|vessels?|dendrites?|animal tracks?|wood anatomy|roots?)\b/.test(src+' '+out))
           suppress('Check the object being measured. This record describes a different structure.',.23);
        else if(!fa.has('segment')&&/\b(?:count|counting|number|measure)\b/.test(t)&&!/\b(?:object|cells?)\b/.test(out))
           suppress('This file operation does not establish a measurement for individual nuclei.',.48);
     }
     if(want.material.has('points')&&/\b(?:latitude|longitude|gps|coordinates?)\b/.test(t)&&!want.material.has('tracks')&&!want.material.has('raster')&&
        /\b(?:map|spatial layer|point layer|shapefile|geojson|feature collection)\b/.test(t)){
        if((fm.has('raster')||/\b(?:earth observation|environmental layers?|gridded data)\b/.test(src))&&!/\b(?:raster|pixels?|grid|environmental variables?|climate|satellite|elevation)\b/.test(t))suppress('This step needs a raster layer in addition to point locations.',.28);
        else if(/\b(?:transform|reproject|project|convert|target coordinate)\w*\b/.test(out)&&/\b(?:existing|geometries|geometry column|spatial object|source coordinate reference)\b/.test(src)&&/\b(?:table|spreadsheet|csv)\b/.test(t)&&!/\b(?:table|spreadsheet|csv|columns?)\b/.test(src))
          suppress('Check how the table becomes a geographic layer. This operation already expects spatial features.',.47);
        else if(!/\b(?:location descriptions?|placenames?|locality|geocod\w*|address\w*|place names?|coordinates from)\b/.test(t)&&/\b(?:locality|street addresses|place names?|location descriptions?)\b/.test(src)&&!/\b(?:coordinates?|latitude|longitude)\b/.test(src))suppress('This operation derives coordinates from place descriptions. The requested map starts with coordinates.',.42);
        else if(fm.has('tracks')&&!/\b(?:track\w*|movement\w*|trajec\w*|paths?|routes?|sequential|time stamps?)\b/.test(t))suppress('A trajectory also needs an ordered sequence of locations for each individual.',.41);
     }
     if(/\b(?:ordination|nmds|non metric multidimensional scaling|pcoa|principal coordinates)\b/.test(t)&&want.material.has('survey')){
        if(/\b(?:ordination|nmds|pcoa|principal coordinates)\b/.test(out)&&/\b(?:site coordinates|sample coordinates|ordination axes|points|site scores?)\b/.test(out))relevant(65,'Check how the dissimilarities are calculated and whether the plot uses the requested grouping.',true);
        else if(/\b(?:dissimilarit\w*|distances?)\b/.test(out)&&/\b(?:each pair of (?:sites?|samples?|rows?)|pairwise (?:dissimilarit\w*|distances?)|between (?:sites?|samples?|rows?)|dissimilarity matrix|distance object)\b/.test(out)&&!/\b(?:to (?:its|the|a) (?:group )?(?:cent\w*|median)|between groups)\b/.test(out))relevant(33,'This produces dissimilarities. An ordination and a plot are additional steps.',true);
        else if(!/\b(?:ordination|nmds|pcoa|principal coordinates)\b/.test(src+' '+out)&&!/\b(?:richness|diversity indices|group differences)\b/.test(t))suppress('The output does not describe sample distances or an ordination.',.38);
     }
     if(want.material.has('ranges')&&/\b(?:overlap\w*|intersect\w*)\b/.test(t)&&/\b(?:bed|genomic intervals?)\b/.test(t)&&fm.has('ranges')){
        if(/\b(?:two (?:bed|sets|lists|files)|another (?:of |bed|set|file)|second (?:set|bed|file)|my own|both files)\b/.test(t)&&!/\b(?:two|second|another|both|sets? of (?:intervals?|regions?))\b/.test(src)&&/\b(?:assembly|hosted|reference|annotation track)\b/.test(src))suppress('A lookup against public annotations does not establish comparison of two files you provide.',.26);
        else if(/\b(?:overlap\w*|intersect\w*)\b/.test(out))relevant(38,'Check which intervals are kept and how many matches each can have.',true);
        else if(!/\b(?:change|lift|convert|download|search|annotation)\w*\b/.test(spec.aim))suppress('The stated result does not establish which intervals overlap.',.47);
     }
   }
   if(literal&&!r.reference){
      const warning=scopeCaution(spec,profile);
      if(warning){
        contribution=null;reviewed=false;caution=warning.text;
        if(!named&&!exact){score*=warning.hide?.16:.58;if(warning.hide)weak=true;}
      }
   }
   if(!literal&&!r.reference&&!step&&profile.task&&profile.limit&&!profile.reviewed.length){
     contribution={id:r.id,mode:'browse',step:profile.task,limit:profile.limit,priority:0};
   }
   if(contribution){
    weak=false;
    if(literal)score+=15+contribution.priority*3;
    if(contribution.mode==='mxif'&&context.single)score+=8;
   }
   // A list of generic words has no distinguishing subject. Keep weak hints separate.
   if(literal&&!exact&&!named&&!contribution&&!reviewed&&matches.length&&
      matches.every(x=>broad.has(x.term)))weak=true;
   if(exact)score+=500;
   else if(named)score+=reviewed||contribution?94:51;
   if(!literal)score=r.reference?0:reviewed?step.state==='listed'?4:3:contribution?2:0;
   const conditions=r.reference?[]:intent.conditionReport(plan,r,pack.pilot.records[r.id]);
   const openConditions=intent.unresolved(conditions);
   const taskConflict=taskConditions.some(c=>c.status==='contradicted')
       ||openConditions.some(c=>c.status==='contradicted'&&!taskConditions.some(v=>v.label===c.label&&v.status==='supported'));
   const incompatible=conditions.find(t=>t.status==='contradicted'&&['shape','scan','method','projection','excludedInput','quantity'].includes(t.id));
   if(incompatible){
     if(!named&&!exact){score*=.18;weak=true;}
     reviewed=false;contribution=null;
     caution=caution||incompatible.reason;
   }else if(conditions.some(t=>t.id==='shape'&&t.status==='supported')&&/\b(?:rows?|columns?|data frame|table|spreadsheet)\b/.test(norm(r.given))&&/\b(?:spreadsheet|table|data ?frame|reshape|columns?)\b/.test(literal)){
     score+=55;weak=false;
   }
   if(joiningTables&&!r.reference){
     const src=norm(r.given),out=norm(r.produces);
     if(/\b(?:vector|gis|qgis|map|geographic|spatial|feature) (?:layer|geometry|geometries|shapefile|features?)s?\b/.test(src)){
        reviewed=false;contribution=null;caution='This step also needs a geographic layer with compatible features.';
        if(!named&&!exact){score*=.24;weak=true;}
     }else if(/\b(?:tables?|data frames?|dataframes?|csvs?)\b/.test(src)&&/\b(?:joined|merged|columns from both|combined table|matched columns?|matches from both)\b/.test(out)){
        score+=32;weak=false;
     }
   }
   // A narrow documented output can make a short record visible. A tag
   // alone cannot raise its evidence tier or override a conflicting input.
   if(job&&!exact&&!named){
      const blocked=incompatible||conflict||modalityRisk||fit?.ban||fit?.hold;
      if(job.reason){
         score*=job.penalty;
         if(job.penalty<.3)weak=true;
         caution=job.reason;reviewed=false;contribution=null;
      }
      if(!blocked&&job.lift){
         score+=job.lift;
         if(job.surface&&!job.reason)weak=false;
      }
      if(!blocked&&matchedTask&&!job.reason&&!taskConflict){
         score+=job.taskLift;
         weak=false;
      }
   }
   if(tally&&!location&&!r.reference&&!exact&&!named&&!taskExact&&!conflict&&!modalityRisk&&!taskConflict&&!incompatible){
     const specific=profile.fm.has('micro')||profile.fm.has('image');
     if(counting==='different'){
        caution='This operation measures a particular structure. Check the specimen and object type.';
        reviewed=false;contribution=null;weak=true;score*=.06;
     }else if(counting){
        const counter=counting==='count';
        const same=counting===(tally.nuclear?'nuclei':'cells');
        const limit=counter?'Count distinct foreground objects. Touching objects may merge. Check the mask before counting.':
           counting==='nuclei'?'The output labels nuclei. Counting them is a separate step. A nucleus count can differ from a cell count.':
           'This step produces labels or masks. Check object separation and how to get a count per image.';
        // Relevance is not a claim that the entire question has been answered.
        weak=false;reviewed=false;caution=limit;
        contribution={id:r.id,mode:'evidence',step:r.produces,limit,priority:3};
        score=score*.45+(counter?(tally.prepared?250:189):same?135:68);
     }else if(!matchedTask){
        score*=specific?.43:.19;
        if(!specific||!profile.fa.has('count'))weak=true;
     }
   }
   let tier=r.reference?'reference':contribution&&(!reviewed||context.mx&&context.single)?'partial':reviewed?(step.state==='listed'?'documented':'conditional'):'exploratory';
   if(openConditions.length){
     if(tier==='documented'||tier==='conditional')tier=contribution?'partial':'exploratory';
     // Keep a useful component visible. A contradictory output weakens a
     // match more than a detail the index has not established.
     if(!named&&!exact&&openConditions.some(t=>t.status==='contradicted'&&t.id!=='unit'))score*=.82;
   }
   // A pasted example title is a lookup. It never certifies the parent.
   if(taskExact){score+=500;weak=false;}
   if(location){
      weak=false;
      score+=locationRules.priority(r,location)*12;
      if(pack.locations[r.id].interfaces?.includes('sdk')||/unreleased/i.test(pack.locations[r.id].setup))score-=120;
   }
   const row={record:r,location:location?.kind,taskExact,taskConditions,taskHit:taskExact||matchedTask,actionClues:job?.terms||[],operation:related?.name||null,conditions,contribution,weak,score:+score.toFixed(5),fraction,org,conflict,orgMatch,exact,named,matches,tier,step:step||null,caution,outputHits};
   (r.reference?refs:rows).push(row);
  }
  const rank=list=>list.filter(x=>filterEvidence(x,filters.tier)).sort((a,b)=>Number(a.weak)-Number(b.weak)||b.score-a.score||a.record.name.localeCompare(b.record.name,'en')||a.record.id.localeCompare(b.record.id,'en'));
  // Counts compare alternatives one at a time. A previous detail can
  // downgrade a row and remove it from an active tier. Restore the original
  // population for the menu before applying the replacement.
  const comparable=filters.detail&&filters.tier?rank(rows):null;
  if(filters.detail&&literal)details.apply(rows,filters.detail);
  const ranked=rank(rows);
  // A mixed request should expose both components even if one has many near-duplicate models.
  if(context.mx&&context.single&&!filters.type&&!filters.tier&&ranked.length>1){
   const image=ranked.find(x=>x.contribution?.mode==='mxif'),rna=ranked.find(x=>x.contribution?.mode==='cell'||!x.weak&&/\b(scrnaseq|expression|anndata)\b/.test(words(x.record.given).join(' ')));
   if(image&&rna&&image!==rna){
    for(const entry of [image,rna]){
     const at=ranked.indexOf(entry);
     if(at>=5){ranked.splice(at,1);ranked.splice(2,0,entry);}
    }
   }
  }
  const shown=ranked.filter(x=>!x.weak).slice(0,5);
  const seen=new Set(shown.flatMap(x=>x.matches.map(m=>m.term)));
  for(const x of shown){
   const evidence=pack.pilot.records[x.record.id];
   for(const example of [evidence?.task,evidence?.worked]){
      if(!example)continue;
      for(const field of [example.title,example.given,example.produces,...(example.headings||[])])
        for(const t of words(field))seen.add(t);
   }
   if(!x.contribution)continue;
   for(const e of pack.taskVocabulary[x.record.id]||[]){
    if(e.mode&&e.mode!==x.contribution.mode)continue;
    for(const text of [...e.inputs,...e.goals]){
      const tt=words(text);
      if(tt.length&&tt.every(t=>keywords.includes(t)))for(const t of tt)seen.add(t);
    }
   }
  }
  const missing=focus.filter(t=>!seen.has(t));
  const result={rows:ranked,refs:rank(refs),keywords,facets,missing:location?[]:missing,view,location};
  let menu;
  Object.defineProperty(result,'details',{get:()=>menu||(menu=details.menu(query,comparable||ranked,filters.detail))});
  return result;
 }
 const options=(axis)=>Object.entries((pack.axes||intent.labels)[axis]).map(([id,name])=>{
    const count=docs.filter(d=>!d.r.reference&&intent.facets(d.profile,{[axis]:id})).length;
    return {id,name,count};
 }).filter(x=>x.count).sort((a,b)=>a.name.localeCompare(b.name,'en'));
 const descriptions=new Map(docs.map(x=>[x.r.id,x.profile]));
 function facetCounts(rows,filters={},includeWeak=false,browsing=false){
    // Browse tiers can change with the selected input/output pair.
    // Count the exact conditional or listed operation that will be shown.
    if(browsing&&filters.tier&&!['excerpt','example','task'].includes(filters.tier)){
       const counts={material:{},goal:{}};
       const eligible=search('',{...filters,tier:'',material:'',goal:''}).rows;
       const tierFor=(d,f)=>{
         const step=intent.browsePair(d,f);
         return step?(step.state==='listed'?'documented':'conditional'):
            d.task&&d.limit&&!d.reviewed.length?'partial':'exploratory';
       };
       for(const item of eligible){
          const d=descriptions.get(item.record.id);
          for(const [axis,set]of [['material',d.fm],['goal',d.fa]])for(const id of set){
             const spec={...filters,[axis]:id};
             if(intent.facets(d,spec)&&tierFor(d,spec)===filters.tier)counts[axis][id]=(counts[axis][id]||0)+1;
          }
       }
       return counts;
    }
    // Within a dimension a choice replaces the current selection. Across dimensions
    // selections combine. The supplied rows are already filtered on every other axis.
    const counts={material:{},goal:{}};
    for(const x of rows){
      if(x.record.reference||x.weak&&!includeWeak)continue;
      const d=descriptions.get(x.record.id);
      if(!filters.goal||d.fa.has(filters.goal))for(const id of d.fm)counts.material[id]=(counts.material[id]||0)+1;
      if(!filters.material||d.fm.has(filters.material))for(const id of d.fa)counts.goal[id]=(counts.goal[id]||0)+1;
    }
    return counts;
 }
 // A separate route lets a visitor deliberately remove wording while keeping
 // reviewed filters. Match counts come from the same eligible records as Browse.
 function alternatives(question,filters={}){
   if(!question||!norm(question))return [];
   const q=intent.features(question),want=taskIntent(q);
   const usable=(axis,set)=>[...set].filter(k=>Object.hasOwn(pack.axes?.[axis]||{},k)&&(!filters[axis]||filters[axis]===k));
   const ms=usable('material',want.material),gs=usable('goal',want.goals);
   if(filters.material&&!ms.length)ms.push(filters.material);
   if(filters.goal&&!gs.length)gs.push(filters.goal);
   if(!ms.length&&!gs.length)return [];
   const pairs=[];
   for(const m of ms)for(const g of gs)pairs.push([m,g]);
   if(!filters.goal)for(const m of ms)pairs.push([m,'']);
   if(!filters.material)for(const g of gs)pairs.push(['',g]);
   const available=search('',filters).rows;
   const options=pairs.map(([material,goal])=>{
     const title=[pack.axes.material[material],pack.axes.goal[goal]].filter(Boolean).join(' → ');
     const count=filters.tier?search('',{...filters,material,goal}).rows.length:available.filter(x=>intent.facets(descriptions.get(x.record.id),{material,goal})).length;
     const priority=(material&&goal?8:0)+(want.strongest.has(material)?2:0)+(want.specific.has(goal)?1:0);
     return {material,goal,count,title,priority};
   }).filter(v=>v.count);
   return options.sort((a,b)=>b.priority-a.priority||a.count-b.count||a.title.localeCompare(b.title,'en')).slice(0,6);
 }
 // A spelling hint is never applied to a search without a click. Only
 // consider one edit, at least five letters and one unambiguous alternative.
 const spellNames=new Map(),plainWords=new Set(),tagWords=new Map();
 function spellingKeys(){
    for(const {r}of docs){
       if(r.reference)continue;
       for(const label of [r.name,r.name.split(' · ')[0],...(r.aliases||[])]){
          if(typeof label!=='string'||!/^[a-z][a-z0-9-]{4,29}$/i.test(label))continue;
          spellNames.set(label.toLowerCase(),label);
       }
       for(const w of (r.given+' '+r.produces+' '+r.name).toLowerCase().match(/[a-z]{5,}/g)||[])plainWords.add(w);
    }
    const labels=Object.values(pack.axes||intent.labels).flatMap(x=>Object.values(x)).join(' ');
    for(const w of (labels+' '+['boundaries','masks','species','recordings','structures','vectors','spreadsheet','counts','genes','identifiers','measurements','alignments','images','embeddings','proteomics','histopathology','transcriptomics','metagenomics','metabolomics','genomics','metagenomic','immunofluorescence','microscopy','cytometry','epigenetics','proteome','spectrometry','spectroscopy'].join(' ')).toLowerCase().match(/[a-z]{5,}/g)||[])tagWords.set(w,w);
 }
 function oneEdit(a,b){
    if(Math.abs(a.length-b.length)>1||a[0]!==b[0]||a===b)return false;
    let at=0;while(at<a.length&&at<b.length&&a[at]===b[at])at++;
    if(a.length!==b.length)return a.length>b.length?a.slice(at+1)===b.slice(at):a.slice(at)===b.slice(at+1);
    return a.slice(at+1)===b.slice(at+1)||a[at]===b[at+1]&&a[at+1]===b[at]&&a.slice(at+2)===b.slice(at+2);
 }
 function spelling(q){
    if(!q||q.length>160||/[\/@<>]|https?:/i.test(q))return '';
    if(!spellNames.size)spellingKeys();
    const pick=(term,lexicon)=>{
       const target=term.toLowerCase();
       if(lexicon.has(target)||plainWords.has(target))return term;
       const choices=[...lexicon.keys()].filter(k=>oneEdit(k,target));
       return choices.length===1?lexicon.get(choices[0]):term;
    };
    const name=/^[A-Za-z][A-Za-z0-9-]{4,29}$/.test(q)?pick(q,spellNames):q;
    if(name!==q)return name;
    let changes=0;
    const hint=q.replace(/\b[A-Za-z]{5,24}\b/g,v=>{
       const word=pick(v,tagWords);if(word!==v)changes++;
       return word;
    });
    return changes&&changes<=2?hint:'';
 }
 return {search,options,facetCounts,alternatives,spelling,details};
}
const api={create,words,norm,names,sectionKey};

if(typeof module!=='undefined'&&module.exports)module.exports=api;
else scope.Discovery=api;
})(globalThis);
