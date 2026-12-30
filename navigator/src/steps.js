/* Bind everyday descriptions to catalogue inputs and specific outputs.
   A cue is a reason to consider a step. It never certifies the whole question. */
(function(scope) {
'use strict';
const imageTerms=/\b(?:multiplex(?:ed)? (?:immuno ?fluorescen\w*|fluorescen\w*|if|antibody imag\w*|protein imag\w*)|mxif|mif|codex imag\w*|spatial proteomic\w*)\b/;
const materials={
 protein:/\b(?:proteins? sequences?|amino acids?|sequences? of proteins?|protein fasta|peptides?|proteins?)\b/,
 rna:/\b(?:rna|mrna|transcripts?|noncoding rna|ncrna|lncrna)\b/,
 dna:/\b(?:genomic|dna|nucleotide|genome sequences?)\b/,
 cell:/\b(?:single cell|scrna|scrnaseq|anndata|h5ad|cell by gene|snrna)\b/,
 histology:/\b(?:h e|histolog\w*|histopatholog\w*|pathology|whole slide)\b/,
 chemical:/\bsmiles\b/,
 mxif:imageTerms,eeg:/\b(?:eeg|eeglab|nwb|neural recordings?)\b/
};
const actions={
 'rowSubset':[/\b(table|csv|tsv|column|row|spreadsheet|sheet|workbook|dataframe|entry|field|label|list|marked|tagged)\b/,/\b(filter|only|marked|keep|select|contain|match|subset|where|exclude|retain|flagged|satisfy|labelled)\b/],
 'columnSubset':[/\b(table|csv|tsv|column|row|spreadsheet|sheet|dataframe|field)\b/,/\b(column|field|identifier)\b.*\b(keep|retain|select|only|remove|subset)\b|\b(keep|retain|select|only|remove|subset|extract)\b.*\b(column|field|identifier)\b/],
 'distinctRows':[/\b(table|csv|tsv|entry|sample|list|id|record|spreadsheet|sheet|identifier|row)\b/,/\b(duplicate|deduplicate|deduplication|unique|nonredundant|deduplicated)\b/],
 'groupSummary':[/\b(table|row|sheet|spreadsheet|observation|sighting|record|event|csv|tsv|column|dataframe|workbook|survey|log|visit|by site)\b/,/\b(mean|average|total|how many|summary|count|minimum|maximum|median|sum|per hour)\b/],
 'derivedColumn':[/\b(observation|survey|record|table|sighting|hour|visit|column|row|sheet|spreadsheet|value|csv|rate)\b/,/\b(new column|per (?:[a-z]+ )?hour|rate|proportion|ratio|share|divide|percentage|fraction|annual (?:growth|change))\b/],
 'pivotLonger':[/\b(column|wide|spreadsheet|repeated|year|table)\b/,/\b(long format|long table|stack|reshape|each row|column into row|column to row|one row per|repeated (?:[a-z]+ )?measure)\b/],
 'pivotWider':[/\b(table|row|column|long format|spreadsheet|repeat)\b/,/\b(wide format|wider|wide table|column per|separate column|side by side|row to column|row into column|one column)\b/],
 'joinTables':[/\b(table|csv|spreadsheet|file|sheet|identifier|key|column)\b/,/\b(join|merge|combine|match)\b/],
 'crossTabulation':[/\b(category|label|column|categorical|class|group)\b/,/\b(contingency|crosstab|cross tab|count|frequency|tabulate|how many)\b/],
 'principalComponents':[/\b(table|numeric|measure|variable|matrix|trait|sample|dataframe|expression|pca)\b/,/\b(pca|principal component|ordination)\b/],
 'correlation':[/\b(value|variable|measure|pair|numeric|column|series|trait|rank|sample|length|weight|group|expression)\b/,/\b(spearman|pearson|kendall|correlation|correlated|correlate)\b/],
 'histogram':[/\b(table|numeric|measure|length|size|distribution|column|count|value|weight)\b/,/\b(histogram|frequency distribution)\b/],
 'coordinateTransform':[/\b(utm|crs|gps|projection|latitude|coordinate|longitude)\b/,/\b(convert|project|reproject|latitude|longitude|projection|crs)\b/],
 'areaIntersection':[/\b(polygon|home range|map layer|boundaries|boundary|shapefile)\b/,/\b(overlap|intersect|intersection|shared area|common area)\b/],
 'cameraActivity':[/\b(camera trap|trapping|camera|timestamp|time stamp)\b/,/\b(active|activity|time of day|night|hour|daily)\b/],
 'proteinComparison':[/\b(proteomics|protein intensit\w*|protein abundance|mass spectrometry|tmt|dia)\b/,/\b(differential|differ|difference|compare|abundance change)\b/],
 'peptideComparison':[/\b(proteomics|peptide|fragment intensit\w*|mass spectrometry|tmt|dia)\b/,/\b(differential|differ|difference|compare|abundance change)\b/],
 'findOrtholog':[/\b(proteome|protein|gene|organism|species|singlecell|scrnaseq|invertebrate)\b/,/\b(ortholog|orthology|orthologue|orthogroup)\b/],
 'orthologAndEnrichment':[/\b(gene|protein|identifier|species|singlecell|scrnaseq|invertebrate)\b/,/\b(ortholog|orthology|orthologue|goontology|enrichment|ontology)\b/],
 'searchableDocument':[/\b(pdf|scanned|scan)\b/,/\b(ocr|text|searchable|editable|spreadsheet)\b/]
};
const boring=new Set('data record file result output tool count type code sample input value sample group new simple one two first already measure list name existing based each individual public different table column row number format per standard method using label result give without them enough study test existing provide many following several into relevant requested across single available analysis'.split(' '));
function create(pack,words,norm){
 const lex=new Map();
 const terms=t=>[...new Set(words(t))];
 for(const [id,entries]of Object.entries(pack.taskVocabulary||{})){
  lex.set(id,entries.map(e=>({e,inputs:e.inputs.map(terms),goals:e.goals.map(terms)})));
 }
 function align(variants,query){
  let best=0;
  for(const tokens of variants){
   if(!tokens.length)continue;
   const hit=tokens.filter(t=>query.has(t));
   const meaningful=hit.filter(t=>!boring.has(t)&&t.length>2);
   if(!meaningful.length)continue;
   const score=hit.length===tokens.length?(hit.length>1?4:2):hit.length>=2&&hit.length/tokens.length>=.55?3:hit.length>=2?1:0;
   best=Math.max(score,best);
  }
  return best;
 }
 return function assess(q){
  const literal=norm(q),query=new Set(words(q)),flat=[...query].join(' ');
  const mx=imageTerms.test(literal),single=materials.cell.test(literal);
  const vectors=/\b(embedding|representation|latent|vector|encoder|featurize|encode|descriptor)\b/.test(flat)||/\b(pretrained|pre trained|foundation model)\b/.test(literal)&&/\bfeatures?\b/.test(literal);
  const block=/\b(umap|tsne|t sne|pca|embedding plot|existing embeddings|already have embeddings)\b/.test(literal);
  const typed=Object.fromEntries(Object.entries(materials).map(([m,rx])=>[m,rx.test(literal)]));
  const hits=new Map();
  if(!literal)return {hits,mx,single,vectors};
  for(const [id,v]of lex){
   for(const {e,inputs,goals}of v){
    let input=align(inputs,query),goal=align(goals,query),priority=0;
    const kind=pack.searchNotes?.[id]?.cue,rule=actions[kind];
    const inputCue=rule&&(rule[0].exec(flat)||rule[0].exec(literal));
    const cue=inputCue&&(rule[1].test(flat.replace(inputCue[0],' '))||rule[1].test(literal.replace(inputCue[0],' ')));
    if(kind==='groupSummary'&&!cue)continue;
    if(e.mode){
     if(!typed[e.mode])continue;
     if(e.mode==='mxif'){
       if(!mx||!(vectors||single||/\b(imag\w*|tissue|protein|multiplex\w*)\b/.test(literal)))continue;
       priority=single?10:8;
     }else if(e.mode==='cell'&&mx&&single){priority=6;}else if(e.mode==='eeg'){if(goal<2)continue;priority=6;}
     else {
       if(!vectors||block||e.mode==='rna'&&single||e.mode==='protein'&&/\bprotein (?:id|accession|quantification|abundance)\b/.test(flat)&&!query.has('sequence'))continue;
       priority=9;
       if(e.mode==='protein'&&/\b(?:protein level|per (?:protein|sequence))\b/.test(literal)&&e.goals.includes('one vector per protein'))priority++;
       else if(e.mode==='protein'&&/\bresidues?\b/.test(literal)&&e.goals.includes('residue features'))priority++;
     }
    }else{
     if(!cue&&!(input>=2&&goal>=3||input>=3&&goal>=2||goal===4&&input>=1))continue;
     if(!cue&&!inputs.some(tokens=>tokens.some(t=>query.has(t)&&!boring.has(t)&&!goals.some(z=>z.includes(t))))&&input<4)continue;
     if(rule&&!cue&&goal<4)continue;
     priority=(cue?7:4)+Math.min(3,(input+goal)/3);
    }
    const hit={step:e.step,limit:e.limit,priority,id,mode:e.mode||'operation'};
    if(kind==='derivedColumn'&&/\bper (?:[a-z]+ )?hour\b/.test(literal)){
     hit.step='Calculate a rate from counts and duration columns';
     hit.limit='This needs totals for the same unit of observation. Combine visits by site before calculating a site-level rate.';
    }
    if(kind==='orthologAndEnrichment'&&query.has('ortholog')){
      hit.step='Map gene identifiers to orthologs in another species';
      hit.limit='Requires supported species and identifiers. It does not label the cells.';
    }
    if(!hits.has(id)||hits.get(id).priority<hit.priority)hits.set(id,hit);
   }
  }
  return {hits,mx,single,vectors};
 };
}
const api={create,cues:Object.keys(actions)};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else scope.StepMatcher=api;
})(globalThis);
