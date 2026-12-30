/* One optional clarification. This file runs identically in the offline
   page and both CLI tools. A choice reorders the current matches. It does
   not filter them away, rewrite the question or establish a complete answer. */
(function(scope) {
'use strict';
const normalize=t=>String(t||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const phrase=words=>new RegExp('\\b(?:'+words+')\\b','i');
const axisNames={input:'Starting material',unit:'Result unit',language:'Content language',direction:'From and to',setting:'Settings'};
const groups=[],options=new Map();
function group(axis,key,title,theme,list){
 const rows=list.map(([slug,label,pattern])=>{
  const id=axis+'-'+key+'-'+slug,option={id,label,axis,key,rx:pattern&&phrase(pattern)};
  if(options.has(id))throw Error('Repeated clarification '+id);
  options.set(id,option);return option;
 });
 groups.push({axis,key,title,theme:phrase(theme),rows});
}
// Related alternatives are offered together even if no record mentions one
// of them. The interface makes that gap visible before a choice is made.
group('input','page','What kind of document do you have?',
 'pdfs?|papers?|articles?|manuscripts?|scans?|scanned|page images?|documents?|ocr|page layout|printed pages?',[
 ['scan','Scans or image-only pages','(?:scanned|image only|image based|rasteri[sz]ed) (?:page|document|paper|image|file|report|pdf)s?|page images?|document images?|scans? of (?:pages?|documents?)'],
 ['text','PDF with selectable text','(?:text based|digital|born digital|searchable|selectable|machine readable) pdfs?|(?:pdfs?|documents?) with (?:a |an )?(?:embedded|selectable|digital|text) (?:text|layer)'],
 ['plain','Text already extracted','plain text|(?:extracted|free|unstructured|raw|typed) text|strings? of text|text strings?'],
 ['citations','Bibliographic records','bibliographic (?:data|records?|information)|citation (?:files?|records?|lists?)|bibtex|ris files?']
]);
group('input','text','How much text is available?',
 'text|abstracts?|titles?|captions?|sentences?|documents?|papers?|articles?|reports?|literature|passages?|paragraphs?|questions?|citations?|transcripts?|notes?|descriptions?',[
 ['title','Titles or short labels','titles?|short labels?'],
 ['abstract','Abstracts','abstracts?'],
 ['paper','Full papers or documents','full (?:text|length|articles?|papers?|documents?)|entire (?:papers?|documents?)|whole documents?'],
 ['short','Phrases, captions or queries','phrases?|captions?|(?:short |natural language |text )?(?:queries|query|prompts?)|short (?:strings?|texts?|descriptions?)'],
 ['passage','Sentences or paragraphs','sentences?|paragraphs?|passages?|text chunks?'],
 ['report','Written reports or notes','(?:clinical |radiology |radiological |pathology |textual |written |medical )?(?:reports?|notes?|narratives?)']
]);
group('input','picture','What is the image input?',
 'images?|pictures?|photos?|photographs?|microscop\\w*|masks?|slides?|tiles?|patch(?:es)?|volumes?|stacks?|scans?|fields? of view|micrographs?|segmentation',[
 ['photo','Photographs','photos?|photographs?|natural images?|camera trap images?|rgb images?'],
 ['micro','Microscope images','microscop\\w*|micrographs?|fluorescen\\w* images?|cell painting'],
 ['stack','Stacks or 3D volumes','(?:z |image )?stacks?|volumetric|3d (?:images?|volumes?)|image volumes?'],
 ['whole','Whole slide images','whole slide|wsi[s]?|whole histology slides?'],
 ['part','Tiles, patches or crops','tiles?|patch(?:es)?|crops?|cropped images?'],
 ['mask','Masks or segmented objects','masks?|label images?|segmented (?:objects?|images?|cells?)|segmentation maps?'],
 ['scene','Full fields of view','fields? of view|uncropped (?:images?|fields?)|full field']
]);
group('input','space','What spatial information do you have?',
 'coordinates?|longitude|latitude|gps|map|projection|raster\\w*|shapefiles?|geojson|polygons?|geocod\\w*|addresses|place names?|towns?|localit(?:y|ies)|geographic|satellite|boundaries|locations?|geometries',[
 ['words','Place names or addresses','place ?names?|(?:written |named |textual |collecting |specimen )localit(?:y|ies)|locality (?:strings?|descriptions?|texts?|fields?)|addresses|street address|town names?|location descriptions?|named places?'],
 ['numbers','Coordinates or GPS points','longitude|latitude|gps|geographic coordinates?|(?:x y|lat lon|point|geographical) coordinates?|point locations?'],
 ['surface','Raster grids or satellite imagery','raster\\w*|gridded data|satellite imag\\w*|remote sensing'],
 ['shape','Existing features or polygons','polygon\\w*|shapefiles?|(?:vector|gis|feature|spatial) layers?|geojson|geometries|spatial features?'],
 ['track','Timed tracks','trajector(?:y|ies)|movement paths?|(?:gps|animal|location|time stamped) tracks?|time stamped locations?']
]);
group('input','geometry','What describes the shape?',
 'point clouds?|3 d|3d|scans?|surface\\w*|landmarks?|meshes|mesh|vertices|shapes?',[
 ['points','3D point clouds','point clouds?|sets? of 3d points'],
 ['mesh','Surface meshes','mesh(?:es)?|(?:ply|obj|stl) files?'],
 ['landmarks','Landmark coordinates','landmarks?|semilandmarks?'],
 ['volume','Volumetric scans','volume images?|3d volumes?|volumetric|ct scans?|image stacks?']
]);
group('input','file','How is the table stored?',
 'csvs?|tsv|xlsx|excel|workbook\\w*|sheets?|spreadsheets?|tables?|data ?frames?|rows?|columns?|matrix|matrices|records?|tabular',[
 ['csv','CSV files','csvs?|comma (?:separated|delimited)'],
 ['tsv','Tab-delimited files','tsvs?|tab (?:separated|delimited)'],
 ['sheet','Excel workbooks','excel|workbooks?|xls[xm]?'],
 ['matrix','Numeric matrices','matri(?:x|ces)'],
 ['frame','Data frames or tables in memory','data ?frames?|in memory tables?|tabular objects?'],
 ['json','JSON records','jsonl?|ndjson']
]);
group('input','media','What is the recording?',
 'recordings?|sounds?|song\\w*|calls?|audio|acoustic\\w*|spectrograms?|speech|waveforms?|videos?|frames?|clips?|movies?|camera traps?',[
 ['wav','Audio or waveforms','audio|sounds?|waveforms?|wav|acoustic recordings?|microphone recordings?|songs?|bird calls?'],
 ['spec','Spectrograms','spectrograms?|mel spectra'],
 ['video','Videos or movies','videos?|movies?|footage|video clips?'],
 ['frames','Extracted frames or images','extracted frames?|image sequences?|frames? of video|series of images|video frames?'],
 ['transcript','Written transcripts','transcribed (?:text|speech)|(?:interview|audio|speech|video|text|verbatim) transcripts?|transcriptions? of speech']
]);
group('input','sequence','Which biological records do you have?',
 'proteins?|amino acids?|dna|rna|sequences?|fasta|fastq|alignments?|genomes?|nucleotides?|phylogen\\w*|trees?|pdb|accessions?|residues?',[
 ['amino','Protein sequences','protein sequences?|amino acids?|protein fasta|peptide sequences?|sequences? of proteins?'],
 ['nucleotide','DNA sequences','dna|genomic sequences?|genome sequences?'],
 ['rna','RNA sequences','rna sequences?|mrna sequences?|rna transcripts?|transcript sequences?'],
 ['reads','Unaligned reads','fastq|raw reads?|unaligned reads?'],
 ['aligned','Alignments','aligned sequences?|multiple sequence alignments?|sequence alignments?|aligned reads?|bam files?|cram files?'],
 ['tree','Existing trees','phylogenetic trees?|newick|nexus trees?|(?:supplied|given|input|rooted|existing) trees?'],
 ['structure','Molecular structures','mmcif|pdb|protein structures?|molecular (?:coordinates?|structures?)|atomic coordinates?'],
 ['ids','Identifiers or accession codes','accessions?|accession numbers?|identifiers?|(?:uniprot|protein|gene) ids?']
]);
group('input','expression','How is expression represented?',
 'expression|transcriptom\\w*|single cell|cell profiles?|rna seq|scrna\\w*|profiling|counts? matri\\w*|h5ad|marker genes?',[
 ['bulk','Bulk measurements','bulk|pseudo ?bulk'],
 ['cells','Single-cell profiles','single cell|scrna\\w*|cell by gene|cells? by genes?'],
 ['counts','Raw count matrices','raw counts?|count matri\\w*|umi counts?'],
 ['normalized','Normalized measurements','normali[sz]ed|log transformed|log expression'],
 ['list','Marker lists or gene symbols','gene (?:symbols?|lists?|ids?|identifiers?)|list of genes|markers? lists?|marker genes?'],
 ['spatial','Spatial profiles','spatial (?:transcriptom\\w*|data|measurements?|profiles?|gene expression)|visium']
]);
group('input','representation','What will you give the model?',
 'representations?|vectors?|features?|embeddings?|labels?|classif\\w*|encoder\\w*|pre ?trained|similar\\w*|pairs?|precomputed',[
 ['vectors','Previously computed vectors','(?:provided |precomputed |pre computed |input |existing )?(?:feature vectors?|representations?|embeddings?)|vector (?:table|matrix)'],
 ['paired','Paired inputs from two sources','paired (?:inputs?|text|images?|sequences?|data|audio|video|examples?)|image text pairs?|text image pairs?|paired with'],
 ['labels','Labelled examples','labe(?:l|ll)ed (?:data|images?|examples?|training|samples?)|class labels?|ground truth'],
 ['unlabelled','Unlabelled examples','unlabe(?:l|ll)ed|without labels|no (?:class )?labels']
]);
// An input mention is never enough to infer the unit of a result.
const family=(key,theme,items)=>group('unit',key,'What should have its own result?',theme,items);
family('document','text|documents?|passages?|words?|sentences?|publications?|papers?|abstracts?|reports?|tokens?|language|entries|paragraphs?|articles?|notes?|records?',[
 ['token','Token','tokens?'],['word','Word','words?'],['sentence','Sentence','sentences?'],['paragraph','Paragraph','paragraphs?'],
 ['passage','Passage or chunk','passages?|chunks?|text segments?'],['entry','Text entry','text entries|text entry|texts?|strings?|short texts?|text records?'],
 ['abstract','Abstract','abstracts?'],['document','Document','documents?'],['paper','Paper','papers?|publications?|articles?'],['report','Report or note','reports?|notes?'],
 ['page','Page','pages?']
]);
family('picture','microscop\\w*|images?|photos?|pixels?|objects?|patch\\w*|slides?|tiles?|scans?|regions?|tissues?|histolog\\w*|fields? of view|micrographs?',[
 ['pixel','Pixel','pixels?'],['object','Object','objects?|detected instances?'],['crop','Crop','crops?|cell crops?'],
 ['tile','Tile or patch','tiles?|patch(?:es)?'],['region','Region of interest','regions?|regions? of interest|rois?'],['field','Field of view','fields? of view|fovs?'],
 ['image','Image','images?|photographs?|photos?'],['slide','Whole slide','(?:whole )?slides?|wsis?'],['specimen','Specimen','specimens?']
]);
family('molecular','dna|rna|sequences?|peptides?|genes?|genomic|amino acids?|proteins?|nucleotides?|bases?|fasta|residues?|molecules?|compounds?|chains?|spectra',[
 ['base','Base or nucleotide','bases?|nucleotides?'],['residue','Residue or amino acid','residues?|amino acids?'],
 ['sequence','Whole sequence','sequences?|fasta (?:entries|entry|records?)'],['protein','Protein','proteins?'],['chain','Chain','chains?'],
 ['gene','Gene','genes?'],['region','Genomic interval','genomic (?:intervals?|regions?)|intervals?|loci|locus'],
 ['molecule','Molecule or compound','molecules?|compounds?'],['spectrum','Spectrum','spectrum|spectra']
]);
family('sample','cells?|genes?|patients?|spots?|donors?|samples?|subjects?|participants?|tissues?|individuals?|specimens?|expression|profiles?|organisms?',[
 ['cell','Cell','cells?'],['gene','Gene','genes?'],['spot','Spot','spots?'],['sample','Sample','samples?'],
 ['donor','Donor','donors?'],['person','Patient or participant','patients?|participants?|people|persons?|subjects?'],
 ['individual','Individual','individuals?'],['cluster','Cluster','clusters?'],['tissue','Tissue','tissues?']
]);
family('media','recordings?|sounds?|calls?|audio|acoustic\\w*|windows?|segments?|seconds?|videos?|frames?|clips?|movies?|camera traps?|speech',[
 ['frame','Frame','frames?'],['window','Time window','(?:time )?windows?'],['clip','Clip','clips?'],['segment','Segment','segments?'],
 ['call','Call or event','calls?|events?'],['recording','Whole recording','recordings?|audio files?|sound files?'],['video','Video','videos?|movies?']
]);
family('table','columns?|rows?|files?|tables?|records?|groups?|measurements?|cs[vs]|spreadsheets?|observations?|pairs?|categories|datasets?|samples?',[
 ['row','Row or record','rows?|records?|entries|entry'],['column','Column or variable','columns?|variables?'],['observation','Observation','observations?|measurements?'],
 ['group','Group','groups?|categories|category'],['pair','Pair','pairs?|paired comparison[s]?'],['file','File','files?'],
 ['table','Table or sheet','tables?|worksheets?|sheets?'],['dataset','Entire dataset','data ?sets?|collections?|cohorts?']
]);
family('place','survey\\w*|locations?|individuals?|sites?|points?|parks?|areas?|reserves?|polygons?|animals?|plants?|species|taxa|plots?|populations?|tracks?|zones?',[
 ['point','Point or location','points?|locations?'],['site','Study site','sites?|stations?|plots?|sampling localities'],
 ['polygon','Polygon or area','polygons?|zones?|areas?|parks?|reserves?'],['species','Species or taxon','species|taxa|taxon'],
 ['individual','Individual','individuals?|animals?|plants?'],['track','Track','tracks?|trajector(?:y|ies)'],['visit','Survey or visit','visits?|surveys?']
]);
family('time','hour\\w*|days?|daily|month\\w*|weeks?|weekly|annual\\w*|year\\w*|seasons?|time series|time ?points?|dates?|intervals?|windows?',[
 ['point','Time point','time ?points?|timestamps?|time stamps?|dates?'],['interval','Time interval','intervals?|windows?|bins?'],
 ['hour','Hour','hours?'],['day','Day','days?'],['week','Week','weeks?'],['month','Month','months?'],['season','Season','seasons?'],['year','Year','years?']
]);
// A named language only qualifies where the input itself names it.
// Multilingual alone never attests support for a particular language.
const languages=('Arabic Bulgarian Catalan Chinese Croatian Czech Danish Dutch English Estonian Finnish French German Greek Hebrew Hindi Hungarian Indonesian Italian Japanese Korean Latin Latvian Lithuanian Mandarin Norwegian Persian Polish Portuguese Romanian Russian Serbian Slovak Slovenian Spanish Swedish Thai Turkish Ukrainian Vietnamese').split(' ');
const languageRx=languages.join('|').toLowerCase();
group('language','content','What language is the material in?',
 languageRx+'|languages?|non english|multilingual|bilingual|cross lingual|multiling\\w*|translat\\w*|in different languages|mixed languages|cestina|cesky|ceske|deutsch|francais|espanol|english only',[
 ...languages.map(name=>[name.toLowerCase(),name,name.toLowerCase()+({Czech:'|cestina|cesky|ceske',Spanish:'|espanol',German:'|deutsch',French:'|francais'}[name]||'')]),
 ['many','Several languages','multilingual|bilingual|in (?:several|multiple|different) languages|mixed languages|cross lingual']
]);
group('setting','weights','How do you need to use the model?',
 'pre ?trained|weights?|(?:fine|re) ?tun\\w*|(?:re)?train\\w*|frozen|fixed encoder\\w*|as is|out of the box|adapters?|zero shot|custom model|learned representation\\w*|feature extract\\w*',[
 ['frozen','Use fixed weights without further training','without (?:retraining|fine tuning|further training|additional training|training)|no (?:additional |further )?training|frozen (?:model|weights|backbone|encoder|features)|(?:fixed|unchanged) (?:weights|encoder|backbone)|zero shot inference'],
 ['tune','Adapt or fine-tune weights','(?:supports?|allows?|enable[sd]?|permits?|for) (?:downstream |model |task specific |full |further )?(?:fine tuning|retraining|adaptation)|(?:can|may) be (?:retrained|fine tuned|adapted)|(?:fine tuning|retraining) (?:code|instructions|pipeline)|trainable (?:weights|parameters|adapters)'],
 ['adapter','Adapt with an extra head or adapter','(?:trainable |task specific )?(?:adapters?|prediction heads?|classifier heads?)|lora (?:adapters?|tuning)|linear probing']
]);
group('setting','options','How should the setting be chosen?',
 'adjust\\w*|custom\\w*|configur\\w*|tunabl\\w*|tune|tuning|manually|manual|automatic\\w*|default\\w*|parameters?|set (?:my|our|a|the)|fixed|threshold\\w*|cut ?offs?|window (?:size|length)|bins?|binning|(?:my|our|its) own|change (?:the|my)|control (?:over|the)|choose (?:the|a|my)|set by|specif(?:y|ied)',[
 ['adjust','I set the value myself','user (?:supplied|set|defined|selected|chosen|specified)|adjustable|customi[sz]able|configurable|tunable|manually (?:set|select|choose)|(?:choose|specify|set|select) (?:your |the |a |an )?(?:threshold|cut ?off|number|window|tolerance|bin|resolution|radius|distance|minimum|maximum|length|size|interval|weights?)'],
 ['auto','The software chooses automatically','automatic(?:ally)? (?:determin\\w*|select\\w*|choos\\w*|estimat\\w*|detect\\w*|threshold\\w*|set\\w*|fit\\w*)|(?:set|computed|selected|chosen|estimated) automatically|automatic mode'],
 ['default','Use a documented default','defaults?|preset(?:s)?|predefined (?:settings?|parameters?|values?)'],
 ['fixed','Use an explicitly fixed value','fixed (?:size|length|number|radius|time|threshold|window|duration|resolution|parameters?|settings?|interval|values?|cut ?off)|cannot be (?:adjusted|changed)|hard coded']
]);
// Only a jointly stated source and destination on the same record can
// point toward a conversion. Never infer the reverse transformation.
function directions(key,theme,title,ends){
 const items=ends.map(([id,label,rx])=>[id,label,phrase(rx)]);
 const rows=[];
 for(const a of items)for(const b of items)if(a!==b)rows.push([a[0]+'-to-'+b[0],a[1]+' → '+b[1],null]);
 group('direction',key,title,theme,rows);
 const g=groups[groups.length-1];
 let i=0;
 for(const a of items)for(const b of items)if(a!==b){
  g.rows[i].src=a[2];g.rows[i++].dst=b[2];
 }
}
directions('layout','reshape\\w*|pivot\\w*|long format|wide format|long tables?|wide tables?|columns? (?:to|into|as) rows?|rows? (?:to|into|as) columns?|long to wide|wide to long|unpivot\\w*|wider|longer','Which way should the table change?',[
 ['wide','Wide (columns)','(?:wide|wider) (?:data|table|format|form|layout)|across (?:multiple )?columns|separate columns|as columns|one column (?:per|for each)'],
 ['long','Long (rows)','(?:long|longer|tidy) (?:data|table|format|form|layout)|separate rows|as rows|one row (?:per|for each)']
]);
directions('names','names?|synonyms?|identifiers?|accessions?|symbols?|taxon\\w*|ids?|id mapping','Which names or identifiers do you need?',[
 ['name','Names or symbols','(?:scientific|common|taxon|species|gene|protein|gene product|official|taxonomic) names?|(?:official |gene )?symbols?'],
 ['id','IDs or accessions','ids?|identifiers?|accessions?|accession codes?|accession numbers?']
]);
directions('taxon','scientific names?|common names?|synonyms?|vernacular|taxon\\w*|accepted names?|species names?|latin names?|preferred names?','Which taxonomic labels should change?',[
 ['old','Synonyms','synonyms?|older names?|alternative names?|obsolete names?'],
 ['scientific','Accepted scientific names','accepted (?:scientific |taxonomic )?names?|scientific names?|accepted taxa|accepted taxon|valid names?|canonical names?'],
 ['common','Common names','common names?|vernacular names?']
]);
directions('geo','geocod\\w*|addresses?|place names?|towns?|localit(?:y|ies)|latitudes?|longitudes?|geo\\w* coordinates?|map locations?|gps','Which location information is missing?',[
 ['place','Place names or addresses','place ?names?|localit(?:y|ies)|street addresses|addresses|named locations?|location descriptions?|town names?'],
 ['point','Coordinates','coordinates?|latitude|longitude|gps|lat lon']
]);
directions('map','rasteri\\w*|vectori\\w*|grids?|vector layers?|geojson|shapefiles?|rasters?|polygoni\\w*','Which spatial form should change?',[
 ['vector','Vector features','vector(?:s| features?| layers?)|polygons?|point features?|geometries|shapefiles?|geojson'],
 ['raster','Raster grid','rasters?|rasteri[sz]ed|grids?|gridded layers?']
]);
directions('retrieval','image text|text image|multimodal|cross modal|captions?|retrieve|retrieval|(?:search|query|find|match) (?:for |with |by |using |similar )*(?:text|descriptions?|pictures?|images?|passages?|abstracts?|audio|sounds?|videos?)','What is the query and what comes back?',[
 ['text','Text','text|prompts?|descriptions?|captions?|abstracts?|sentences?|written queries'],
 ['image','Images','images?|photographs?|pictures?|photos?'],
 ['audio','Audio','recordings?|audio|sounds?'],
 ['video','Video','videos?|video clips?']
]);
directions('annotation','segment\\w*|masks?|contours?|polygons?|outlines?|image annotations?','Which representation should change?',[
 ['mask','Masks','masks?|label images?'],['outline','Outlines','outlines?|contours?|polygons?']
]);
directions('file','(?:convert|export|import|transform|read|save|change|write|from|into|to)\\w* .*\\b(?:csv|tsv|xlsx|excel|json|parquet|workbooks?)|(?:csv|tsv|xlsx|excel|json|parquet|workbook) (?:to|into)','Which table format should change?',[
 ['csv','CSV','csvs?|comma (?:separated|delimited)'],['excel','Excel','excel|xls[xm]?|workbooks?'],['tsv','TSV','tsvs?|tab (?:separated|delimited)'],['json','JSON','jsonl?|ndjson'],['parquet','Parquet','parquet']
]);
// Compare the two fields of a single record. Ignore examples, training
// descriptions, possible later uses and instructions to check the source.
function affirmative(text){
 return String(text||'').split(/[.;\n]+/).map(s=>normalize(s)
  .replace(/\b(?:check|confirm|verify|training data|training corpus|trained on|training examples|during training|excluded|excluding|does not|not supported|cannot|do not|rather than|instead of|unsupported|neither|lacks?|no support for)\b.*$/g,'')
  .replace(/\b(?:needing no|without|not|no|non) (?!further training|additional training|retraining|fine tuning|training|labels|class labels).*$/g,'')
 ).filter(Boolean);
}
const scopeFor={input:'Input',unit:'Output',language:'Input language',direction:'Input and output',setting:'Setting'};
const units=new Map();
for(const g of groups)if(g.axis==='unit')for(const o of g.rows){
 const word=o.rx.source.replace(/^\\b/,'').replace(/\\b$/,'');
 const adj='(?:(?:the|each|every|whole|entire|individual|retained|original|input|full|source|single|distinct|unique|complete|full length|one|scanned|sound|animal|tissue|plant|fixed length|pooled|global|audio|feature|biological|histology|microscopy|protein|gene|rna|dna|histological|extracted|processed|analyzed|analysed|query|provided|selected|submitted|data|matched|document|different|observed|detected|study|time|survey|sampling) ){0,5}';
 units.set(o.id,new RegExp('\\b(?:(?:per|for each|for every|by|grouped by|corresponding to|each|every) '+adj+word+'|'+word+' (?:level|wise) (?:results?|vectors?|features?|embeddings?|representations?|scores?|summaries|descriptors?|statistics|counts?|features?|predictions?|means?|measurements?|coordinates?|outputs?|aggregates?)|(?:rows?|columns?) (?:are|represent|correspond to) '+word+'|one (?:row|column|output|value) for '+adj+word+')\\b'));
}
const aliases=new Map([['entry',['text']],['tile',['patch']],['point',['location']],['row',['record']],['person',['patient']],['abstract',['abstract']],['report',['report']]]);
function resultUnit(o,line,set){
 return units.get(o.id).test(line)||set.has(o.labelKey||o.id.split('-').at(-1))||
   aliases.get(o.id.split('-').at(-1))?.some(k=>set.has(k));
}
function supportsDirection(key,ins,outs){
 const src=ins.join(' '),out=outs.join(' ');
 // The presence of two file extensions does not establish a converter.
 if(key==='file')return /\b(?:conver\w+|reformatted|same data|same columns|original (?:table|columns|values|rows)|preserves? (?:the )?(?:rows|columns|values))\b/.test(out);
 // Require a spatial feature, not a feature vector in an image model.
 if(key==='map')return /\b(?:rasteriz\w*|rasteris\w*|polygoniz\w*|polygonis\w*|vectoriz\w*|vectoris\w*|vector data ?set|vector layers?|boundaries|polygon features?)\b/.test(out)
    &&/\b(?:georeferenced|geojson|shapefiles?|vector layers?|raster layers?|geographic|vector features?|grid cells?)\b/.test(src);
 // A detector that optionally saves a table as text is not image retrieval.
 if(key==='retrieval')return /\b(?:retriev\w*|ranked (?:matches|images?|clips?|texts?|passages?)|nearest neighbou?rs?|matching (?:images?|clips?|texts?|passages?))\b/.test(out);
 if(key==='geo')return !/\b(?:drawn|selected|digitized|digitised|supplied) (?:point|line|polygon|area|geometry)\b/.test(src);
 if(key==='annotation')return !/\b(?:georeferenced|spatial layer|raster|vector data ?set|crs)\b/.test(src+' '+out);
 if(key==='taxon'||key==='names')return /\b(?:names?|identifiers?|accessions?|symbols?|matched|mappings?|taxa|ids?|synonyms?)\b/.test(out);
 return true;
}
function inspect(record,review,intent){
 if(record.reference)return new Map();
 const ins=affirmative(record.given),outs=affirmative(record.produces);
 const extra=affirmative(review?.support?.detail);
 const terms=[...ins,...outs,...extra,...affirmative(review?.support?.needs)];
 const hit=new Map();
 const levels=[...outs,...extra].map(t=>[t,intent.representationUnits(t)]);
 const tabularCells=ins.some(t=>/\b(?:spreadsheet|workbook|data ?frame|table|rows?|columns?)\b/.test(t))&&
     !ins.some(t=>/\b(?:cells?|cellular|expression|single cell|cell type|microscop\w*|counts? matrix)\b/.test(t.replace(/\bcell values?\b/g,'')));
 // A capability with multiple sources can produce a misleading direction.
 const single=!(review?.capabilities?.filter(c=>c.state!=='use').length>1);
 for(const g of groups)for(const o of g.rows){
  let part='';
  if(o.axis==='unit'){
    if(tabularCells&&o.id==='unit-sample-cell')continue;
    const match=levels.find(([line,set])=>resultUnit(o,line,set));
    if(match)part=match[0];
  }else if(o.axis==='direction'){
    const a=ins.find(line=>o.src.test(line)),b=outs.find(line=>o.dst.test(line));
    if(single&&a&&b&&supportsDirection(o.key,ins,outs)&&!ins.some(line=>o.dst.test(line))&&!outs.some(line=>o.src.test(line)))part=a+' → '+b;
    if(single&&o.key==='layout'&&b){
     // A wide output can also describe its row key. Require the varying
     // labels and their destination instead of assuming row counts imply direction.
     const valueFields=ins.find(t=>/\b(?:fields?|columns?) (?:whose|containing|of) (?:values?|labels?|keys?) (?:will |to )?(?:become|make|form) (?:the |new )?(?:column )?(?:names?|headings?|headers?)\b/.test(t));
     if(valueFields&&o.id.endsWith('-to-wide')&&/\b(?:new|separate|distinct) columns? (?:from|made from|for)\b/.test(b))part=valueFields+' → '+b;
    }
  }else{
    const source=o.axis==='setting'?terms:ins;
    part=source.find(line=>o.rx.test(line));
    if(o.axis==='setting'&&o.id==='setting-weights-frozen'&&part&&/\b(?:trained|pretrained|training) (?:a|with|on)\b/.test(part))part='';
    if(o.axis==='language'&&part&&(/\b(?:programming|commands?|code snippets?|source code|code in|latin names?|latin script)\b/.test(part)||/\b(?:mixed|non|except|excluding) english\b/.test(part)&&o.label==='English'))part='';
  }
  if(part)hit.set(o.id,{field:scopeFor[o.axis]});
 }
 return hit;
}
const option=(id)=>{
 const item=options.get(id);
 if(!item)throw Error('Unknown detail. Use --details with the original wording.');
 return item;
};
function describe(id){
 const o=option(id);
 return {id,label:o.label,axis:o.axis,title:axisNames[o.axis]+' · '+o.label};
}
const groupFor=o=>groups.find(g=>o.axis===g.axis&&o.key===g.key);
const modelTerms=phrase('pre ?trained|parameters?|weights?|fine tun\\w*|encoder\\w*|embeddings?|representations?');
const strongSetting=phrase('weights?|fine tun\\w*|fully train\\w*|trainable|frozen|fixed (?:encoder|model)|train\\w* (?:on |with )?(?:our|my)|without (?:re)?train\\w*|adapters?');
const unitQuestion=phrase('per|for each|for every|summari[zs]e|one (?:per|vector|embedding|row|number|value|score|label|result)|at the level|level|for the whole|at each|grouped by|individual|separate|every|each|pooled|granularity');
const directionQuestion=phrase('convert\\w*|transform\\w*|(?:map|link|match|chang|translat|export|import)\\w*|lookup|look up|revers\\w*|into|from|to (?:the |their |an? |its )?(?:corre\\w+ |matching |respective )?(?:columns?|rows?|images?|pictures?|speech|sounds?|text|names?|ids?|coordinates?|pdfs?|csv|excel|geojson)|find similar|text to|image to|retrieve|given|search by|wide to|long to');
function strength(g,text){
 const hits=g.rows.filter(o=>o.rx?o.rx.test(text):o.src.test(text)&&o.dst.test(text)).length;
 const count=Math.min(hits,3);
 if(g.axis==='language'){
   if(!hits)return /\b(?:language|text|translation|documents?)\b/.test(text)?3:0;
   return 66+count;
 }
 if(g.axis==='setting')return g.key==='weights'?(strongSetting.test(text)?58:modelTerms.test(text)?7:1):45;
 if(g.axis==='unit')return (unitQuestion.test(text)?30:modelTerms.test(text)?10:2)+count*5;
 if(g.axis==='direction'){
   const a=g.rows.some(o=>o.src.test(text)||o.dst.test(text));
   return (hits&&directionQuestion.test(text)?50:a&&directionQuestion.test(text)?22:a?8:3)+count;
 }
 return (/\b(?:start|starting|given|only|already|available|supply|using|have|input|files?|from)\b/.test(text)?16:11)+count*6;
}
function create(pack,intent){
 // Evaluate only the records returned. A map entry is valid for this
 // immutable pack, never for a replacement with an identical identifier.
 const cache=new Map();
 function evidence(row){
  const k=row.id;
  if(!cache.has(k))cache.set(k,inspect(row,pack.pilot.records[k],intent));
  return cache.get(k);
 }
 function menu(query,rows,selected){
   if(!String(query||'').trim())return [];
   const text=normalize(query).slice(0,2000);
   const main=rows.filter(x=>!x.weak&&!x.record.reference);
   const profile=main.map(x=>evidence(x.record));
   const cards=[];
   for(const g of groups){
     const active=g.rows.some(o=>o.id===selected);
     const on=g.theme.test(text);
     // At least one relevant distinction in the shortlist is useful even
     // when the user used a short tool name and omitted the terminology.
     if(!on&&!active&&g.axis!=='input'&&g.axis!=='unit'&&g.axis!=='language')continue;
     const rows=g.rows.map(o=>{
       let n=0,front=false;
       for(let i=0;i<profile.length;i++)if(profile[i].has(o.id)){n++;if(i<5)front=true;}
       return {id:o.id,label:o.label,count:n,front};
     });
     const contrasting=rows.filter(r=>r.front).length;
     if(!active&&!on&&contrasting<2)continue;
     let value=on?strength(g,text):0;
     if(g.axis==='direction'&&value<=8&&!active&&!contrasting)continue;
     if(!active&&value<5&&contrasting<1)continue;
     if(g.axis==='language'&&value<5&&contrasting===0&&!active)continue;
     value+=Math.min(3,contrasting)*2;
     const order=rows.map((r,i)=>{
       const o=g.rows[i];
       const present=o.rx?o.rx.test(text):o.src.test(text)&&o.dst.test(text);
       return [r,(present?9:0)+(r.front?3:r.count?1:0)];
     }).sort((a,b)=>b[1]-a[1]);
     cards.push({axis:g.axis,key:g.key,title:g.title,label:axisNames[g.axis],value,active,choices:order.map(a=>a[0])});
   }
   return cards.sort((a,b)=>b.active-a.active||b.value-a.value);
 }
 function check(r,id){
   const o=option(id),seen=evidence(r),item=describe(id);
   const found=seen.has(id);
   const other=groupFor(o).rows.filter(row=>seen.has(row.id)&&row.id!==id).map(row=>row.label);
   const reason=found?'The '+seen.get(id).field.toLowerCase()+' wording mentions this detail. Check the exact context.':
    (other.length?'The record mentions '+other.slice(0,3).join(', ')+'. ':'')+'This choice is unconfirmed. Check the source.';
   return {...item,found,other,reason};
 }
 function apply(rows,choice){
   if(!choice)return;
   for(const x of rows){
    const c=check(x.record,choice);
    x.clarification=c;
    if(c.found){
      // A match is a cue, never sufficient to promote an exploratory card.
      if(!x.weak&&!x.exact&&!x.named)x.score=+(x.score*1.17+12).toFixed(5);
    }else{
      x.conditions.unshift({id:'clarification',label:c.title,status:'silent',reason:c.reason});
      x.tier='exploratory';
      x.contribution=null;
      if(!x.exact&&!x.named)x.score=+(x.score*(c.other.length?.58:.76)).toFixed(5);
    }
   }
 }
 function facts(record){
   return [...evidence(record).keys()].sort();
 }
 function quoted(proof,id){
   const quoted=proof.constraints.map(t=>t.quote).join('. ');
   return inspect({given:proof.input,produces:proof.output},{support:{needs:quoted}},intent).has(id);
 }
 return {menu,apply,check,facts,describe,quoted};
}
const api={create,describe,dictionary:()=>[...options.keys()].map(describe)};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else scope.Clarification=api;
})(globalThis);
