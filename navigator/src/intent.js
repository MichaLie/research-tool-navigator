/* Shared language for the Explorer and Navigator.
   These cues help retrieval. They are never presented as ontology assignments or
   certified model scope. A record's input, output and conditions stay authoritative. */
(function(scope){
'use strict';
const material={
 photo:['Photographs',/\b(?:photos?|photographs?|photographic|pictures?|natural images?|digitized (?:plates?|illustrations?)|illustrations?|camera trap|rgb images?|specimen images?|[ij]pe?gs?|pngs?|photography)\b/],
 masks:['Masks and labelled objects',/\b(?:existing masks?|label images?|segmentation masks?|object labels?|segmented cells?|labelled objects?|cell masks?|labeled objects?|binary images?)\b/],
 micro:['Microscopy',/\b(?:microscop\w*|microscopes?|micrographs?|cell painting|confocal|fluorescen\w*|bright ?field|immunofluorescen\w*|phase contrast|tissue sections?|cells? (?:images?|crops?)|slide image|high content (?:screen|imag)\w*|multiplex(?:ed)? (?:if|protein|antibody|fluorescen\w*)|mxif|mif)\b/],
 tissue:['Tissue slides',/\b(?:whole slide|histolog\w*|h e|histopath\w*|wsi|pathology images?)\b/],
 volume:['Volumes and stacks',/\b(?:volum(?:e|es|etric)|stacks?|voxels?|3 d (?:images?|scans?|microscop\w*|reconstructions?)|3d (?:images?|scans?|microscop\w*|reconstructions?)|micro ?ct|tomo(?:gram|graphic|graphy)\w*|nimaging|nifti)\b/],
 movie:['Video and time lapse',/\b(?:videos?|footage|time lapse|timelapse|movies?|image sequence|video frames?|recorded frames?)\b/],
 imagery:['Aerial and satellite imagery',/\b(?:satellite|earth observation|(?:rgb |multispectral |overhead )?(?:drone|uav|aerial) (?:photo\w*|imag\w*|survey\w*|footage)|sentinel [12]|multispectral|remote sensing|landsat|aerial imag\w*|hyperspectral|geospatial imag\w*|radar imag\w*|satellite imag\w*|sar imag\w*)\b/],
 audio:['Audio',/\b(?:audio|sounds?|soundscapes?|recordings?|wav|waveform|acoust\w*|bioacoust\w*|bird ?songs?|hydrophones?|microphones?|mp3|flac|field calls?)\b/],
 image:['Images',/\b(?:images?|imagery|imaging|[xX] rays?|gr[ae]yscale|pixels?|tiff?s?|ome tiff|raster images?)\b/],
 points:['Locations and map layers',/\b(?:geojson|latitudes?|longitudes?|coordinates?|shapefiles?|gps|spatial points?|geometries|polygons?|map layers?|geospatial|geographical?|point layers?|reference system|utm|epsg|gis|georeferenc\w*|vector layers?)\b/],
 raster:['Rasters',/\b(?:rasters?|elevation (?:models?|grids?)|geotiff|gridded|land cover (?:data|grids?|layers?)|environmental grids?|environmental layers?|climate (?:layers?|grids?)|land cover maps?)\b/],
 network:['Networks',/\b(?:networks?|graph (?:data|edges?|nodes?|structures?|layouts?|topolog\w*)|bipartite|edges?|nodes?|interaction tables?|adjacency|interactions? matri\w*|food webs?)\b/],
 survey:['Surveys and occurrences',/\b(?:abundances?|sightings?|species (?:counts?|observations?|by|incidence|presence|richness|abundance)|survey\w*|occurrences?|community (?:tables?|matri\w*)|sampling units?|camera traps?|visitation|field observations?|biodiversity records?)\b/],
 taxa:['Taxon names',/\b(?:taxon|taxa|taxonomic\w*|scientific names?|species names?|binomials?|taxonom\w*|genus names?|species lists?)\b/],
 tables:['Tables and spreadsheets',/\b(?:table|matrix|matrices|numeric array|tabular|tables|observations?|spreadsheets?|rows?|columns?|csv|tsv|xlsx|excel|worksheets?|data ?frames?|workbooks?|measurements?|record list|long format|wide format|metadata sheets?|delimited)\b/],
 times:['Time series',/\b(?:time series|timeseries|time vs|versus time|over time|through time|vs time|time against|longitudinal|timestamps?|sampling dates?|hourly|monthly|daily|annual|date time|dates?|time points?|ztimes?|sensor readings?)\b/],
 eeg:['EEG and electrical signals',/\b(?:eeg|eeglab|nwb|neural recordings?|electroencephal\w*|electrophysiolog\w*|ecg|brain waves?|neuronal signals?)\b/],
 history:['Time to event',/\b(?:follow up (?:time|duration|days?)s?|time to (?:event|germination|emergence|flowering)|survival (?:time|data|records?)|censor(?:ed|ing)|event (?:time|status|indicator|flag)s?)\b/],
 spectrum:['Spectra',/\b(?:spectra|spectrometry|mass spec|spectral|spectrum|mzml|mzxml|mgf|ms ms|msms|lc ms|peak lists?)\b/],
 protAb:['Protein abundances',/\b(?:proteomics?|(?:protein|peptide) (?:intensit\w*|abundance\w*|expression|quant\w*|counts?|levels?)|mass spec\w* (?:intensit\w*|abundance\w*))\b/],
 bulk:['Bulk expression',/\b(?:bulk (?:gene|tissue|expression|rna|transcript\w*)|pseudobulk|pseudo bulk|microarray|sample by gene|gene by sample|expression (?:counts?|profiles?) (?:from|across) (?:samples?|tissues?))\b/],
 cells:['Single-cell profiles',/\b(?:single cell|single nucleus|singlecell|scrna(?:seq)?|snrna(?:seq)?|h5ad|anndata|cell by gene|singlecellexperiment|seurat object|gene by cell)\b/],
 spatial:['Spatial profiles',/\b(?:spatial (?:transcript\w*|omics|expression|proteom\w*|gene|rna)|visium|xenium|merfish|cosmx|slide seq)\b/],
 expr:['Expression tables',/\b(?:rna seq|rnaseq|gene (?:express\w*|counts?|intensities)|expression (?:profiles?|matri\w*|values?|tables?|levels?|counts?|measurements?|vectors?|data)|transcriptom\w*|rna counts?|count matri\w*)\b/],
 protein:['Protein sequences',/\b(?:amino ?acids?|proteins? (?:sequences?|fasta|strings?|language models?)|sequences? of (?:\w+ ){0,3}proteins?|polypeptide sequences?|peptide sequences?|proteomes?)\b/],
 dna:['DNA sequences',/\b(?:dna|genomic (?:sequences?|regions?|windows?)|genomes?|nucleotides?|dna sequences?|chromosomes?)\b/],
 rna:['RNA sequences',/\b(?:rna (?:sequences?|strings?|transcripts?|fasta|molecules?)|(?:mrna|ncrna|lncrna|sirna|mirna)|ribonucleic acid|transcript sequences?)\b/],
 alignment:['Sequence alignments',/\b(?:aligned (?:\w+ ){0,2}(?:fasta|sequences?)|multiple (?:sequence )?alignments?|alignment files?|aligned bases|msa|clustal|phylip|nexus alignment)\b/],
 sequence:['Sequence files',/\b(?:sequences?|fasta|fastq|fastas|genbank|sequence files?)\b/],
 ids:['Gene or protein IDs',/\b(?:marker genes?|cluster markers?|gene lists?|(?:lists?|tables?|sets?|groups?|panels?) (?:of |with )(?:human |mouse |my |the |expressed |differentially expressed )?(?:genes?|protein identifiers?)|(?:protein|gene|ensembl|uniprot|entrez|transcript|refseq) (?:accessions?|identifiers?|ids?|names?|symbols?|lists?)|gene sets?|go terms?|list of (?:\w+ ){0,3}(?:proteins?|genes?))\b/],
 structure:['Molecular structures',/\b(?:pdb|mmcif|structural (?:models?|alignments?)|protein structures?|molecular structures?|atomic coordinates?|residue coordinates?)\b/],
 molecule:['Molecular descriptions',/\b(?:smiles|inchi|molecular graphs?|chemical structures?|small molecules?|compound structures?|molecules?)\b/],
 papers:['Literature and citations',/\b(?:abstracts?|publications?|papers?|articles?|literature|bibliograph\w*|pubmed|doi|citation\w*|reference lists?|references|bibtex|zotero)\b/],
 document:['Documents and scans',/\b(?:documents?|pdfs?|page scans?|scanned|handwriting|handwritten|pages?|printed text|text files?|captions?|documents?|texts?)\b/],
 features:['Vectors and features',/\b(?:feature (?:table|vector|matri\w*|set)s?|embeddings?|latent (?:space|codes?)|numeric (?:matri\w*|features?|vectors?)|distance matri\w*|representations?|pc scores?)\b/],
 tree:['Phylogenetic trees',/\b(?:phylo(?:genetic|geny|genies)|newick|tree files?|tree topolog\w*|branch lengths?|dendrograms?)\b/],
 code:['Code and logs',/\b(?:scripts?|repositories|repository|code|codebase|errors?|logs?|traceback|workflows?|pipelines?|notebooks?|nextflow|snakemake|slurm)\b/]
};

const goal={
 embed:['Embeddings',/\b(?:embed(?:ding|dings|ded)?|embeds|encoders?|latent (?:space|codes?|features?|vectors?)|(?:numeric|numerical|feature|dense|sample|pooled|pretrained|sequence|fixed length|learned|image) vectors?|(?:latent|global|dense|pooled|per cell|one|shared|vector|image|audio|protein|numerical) representations?|representations? (?:from|per|for|using)|one vector|vectors? (?:from|per|for|using)|(?:pre ?trained|learned|feature|fixed length|numerical|vector) representations?|(?:extract|generate|reuse|compare) (?:pre ?trained |visual |image |acoustic )?features?|featuri[sz]\w*|representation learning)\b/],
 similar:['Similarity search',/\b(?:similarit\w*|nearest (?:neighbou?rs?|matches?)|most similar|looks? (?:most )?(?:similar|alike)|sound similar|closest (?:matches?|images?|sequences?|papers?|points?|sites?)|retrieval|retrieve similar|similar (?:images?|photos?|pictures?|shapes?|specimens?|papers?|sequences?|articles?)|(?:find|suggest|retrieve|match|search for) similar|(?:look|looks|sound|sounds) (?:more )?like each other|rank(?:ed|ing)? (?:by|matches?|images?|photos?)|text to (?:image|audio))\b/],
 segment:['Segmentation',/\b(?:segment(?:ation|ing|ed|s)?|masks?|(?:nuclear|cell|object|nuclei) (?:boundaries|outlines?)|outlines? (?:of|for) (?:each |the |individual )?(?:cell|nucle\w*|object|tree)s?|delineate|trace outlines?|outline (?:each|the|my) (?:individual )?(?:cell|nucle\w*|object)s?)\b/],
 track:['Tracking',/\b(?:tracking|track|tracks|trajector\w*|paths? (?:of|over)|link (?:cells?|detections?|objects?) (?:between|across|over)|follow (?:each |individual )?(?:cells?|objects?))\b/],
 classify:['Labels and classes',/\b(?:classif\w*|(?:find|recognize|identify|tell|which|recognise) (?:the |each |which |my )?(?:bird|animal|species|birds|bat|call|calls)|species (?:names?|labels?)|assigned? labels?|assign (?:a |cell )?(?:type|class|labels?)|cell type (?:annotation|labels?|assignment|prediction)|(?:label|annotate) (?:each |the |my )?(?:cells?|clusters?|images?|objects?)|recognise|recognize|categorise|categorize|identification|species identification)\b/],
 cluster:['Clusters and ordination',/\b(?:cluster(?:s|ing|ed)?|groups? of similar|grouping|ordination|dimensionality reduction|reduce dimensionality|principal components?|pca|nmds|pcoa|umap|t sne)\b/],
 plot:['Plots and figures',/\b(?:graphs?|plots?|plotting|plotted|figures?|visuali[sz]\w*|display|draw|charts?|histograms?|box ?plots?|dot ?plots?|heat ?maps?|scatter ?plots?|violin plots?|dendrogram|network diagram|distribution by|curves?|error bars?)\b/],
 stats:['Statistics and summaries',/\b(?:correlat\w*|earliest|latest|first date|last date|association test|standard deviation|statistics?|summari[sz]\w*|summar(?:y|ies)|average|means?|median|quantile\w*|proportions?|totals?|confidence intervals?|test (?:for|whether)|regression|difference between|how many|tally|frequency tables?|contingency|crosstab|aggregat\w*|per group|tabulate)\b/],
 clean:['Clean and check data',/\b(?:clean\w*|(?:marked|flagged|labelled|labeled|tagged) (?:as|with)|rows? (?:where|that satisfy)|qc|quality (?:control|checks?|reports?)|validat\w*|invalid|(?:drop|remove|flag|check|find|keep) (?:only |any |the |missing |bad |empty |blank )?(?:values?|rows?|outliers?|duplicates?|records?|coordinates?)|missing (?:values?|coordinates?|data)|deduplicat\w*|duplicate\w*|repeat(?:ed)? (?:entries|values|rows|records|identifiers|ids)|missing (?:entries|records|rows)|outliers?|filter\w*|subset)\b/],
 join:['Merge and link',/\b(?:joins?|join\w+|merge\w*|merging|combine|concatenat\w*|combined tables?|link(?:ing)? (?:two|tables?|entries|records? by)|match\w* (?:on |by )?(?:identifiers?|ids?|names?|two (?:lists?|tables?))|crosswalk|integrat\w*|harmoni[zs]\w*)\b/],
 shape:['Reshape tables',/\b(?:reshap\w*|pivot\w*|(?:wide|long|tidy) (?:tables?|files?|format|data)|one (?:row|column|record) (?:for|per)|columns? (?:into|to) rows?|rows? (?:into|to) columns?|melt|unpivot|transpos\w*|spread across|split (?:a |the )?(?:column|field)|split into (?:several |multiple )?(?:fields?|columns?))\b/],
 change:['Conversion and export',/\b(?:conver(?:sion|t|ts|ting|ted|ter)|export\w*|reformat\w*|reproject\w*|transform\w*|standardise|standardize|change (?:units?|format)|write (?:out|a|an|to)|save (?:as|in|to)|(?:to|into|as) (?:an? )?(?:csv|tiff|ome|geojson|xlsx|pdf|nexus|fast[aq]|png|newick|json|gff3?|tsv)|file format)\b/],
 map:['Mapping and spatial operations',/\b(?:map(?:ping)?|maps|spatial joins?|(?:value|values) (?:for|at|within) (?:each |every |my )?(?:locations?|sites?|points?|areas?|polygons?)|coordinates? (?:to|into)|point layers?|reproject\w*|projections?|spatial intersections?|geojson|overlap\w*|intersect\w*|georeferenc\w*|buffers?|distances? (?:between|to|from)|on a map|zonal)\b/],
 duration:['Time intervals and change',/\b(?:elapsed|annual(?:i[sz]ed)? (?:[a-z]+ ){0,2}(?:changes?|growth|increments?)|growth per year|differences? (?:from|between) (?:the |each )?(?:successive|previous|consecutive)|time (?:difference|interval)s?|how long|interval length|duration between)\b/],
 survival:['Time-to-event analysis',/\b(?:survival (?:curves?|function|probabilit\w*)|kaplan meier|probability of remaining|log rank|survival analysis|event free)\b/],
 measure:['Image measurements',/\b(?:measure\w*|intensit\w*|areas?|perimeter\w*|size(?:s)? of|spatial calibration|calibrat\w*|line profiles?|quantif\w*|morphometr\w*|diameter\w*|object counts?|(?:cell|nuclei) counts?|(?:count|count the number of|number of|how many) (?:all |the |my |individual |separate |visible )?(?:objects?|cells?|nuclei|spots?))\b/],
 richness:['Diversity and richness',/\b(?:raref\w*|extrapolat\w*|species accumulation|species richness|diversity|shannon|simpson|dissimilarit\w*|beta divers\w*|jaccard|bray curtis|species at (?:equal|common|the same) (?:numbers?|sample|effort|coverage|size|depth|count|number of individuals))\b/],
 gene:['Gene sets and enrichment',/\b(?:enrich\w*|over ?represent\w*|go terms?|pathways?|gene ontology|go analysis|gsea|functional annotation)\b/],
 ortholog:['Orthology',/\b(?:ortholog\w*|orthologu\w*|orthogroups?|homolog\w*|homologu\w*|counterparts?|corresponding genes)\b/],
 expression:['Differential expression',/\b(?:differential\w*|fold changes?|expression (?:change|differences?)|compar\w* (?:expression|gene counts)|differential expression|deseq2|de genes)\b/],
 read:['Text and metadata extraction',/\b(?:ocr|character recognition|machine readable|extract\w* (?:the |all |structured |image )?(?:tables?|words?|titles?|abstracts?|metadata|text|captions?|dates?|coordinates?|information)|searchable (?:pdf|text)|transcrib\w*|transcription of|digitiz\w*|metadata (?:table|export|extraction|report)|full text|bibliograph\w*)\b/],
 lookup:['Lookup and retrieval',/\b(?:find|search for|look ?up|download\w*|retriev\w*|fetch\w*|resolve\w*|accession mapping|synonyms?|accepted names?|taxon match\w*|return (?:public |the )?records?|matching (?:references?|articles?|names?)|searchable index|identifier mapping)\b/],
 align:['Alignment',/\b(?:align(?:ing|ment|ments)?|superpos\w*|superimpos\w*|registration|register\w*|overlay)\b/],
 debug:['Code and troubleshooting',/\b(?:code|script\w*|debug\w*|errors?|fail\w*|troubleshoot\w*|fix\w*|traceback|reproducib\w*|workflow\w*)\b/]
};
const tokenize=t=>String(t||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/µ|μ/g,'micro').replace(/[^a-z0-9]+/g,' ').trim();
const detect=(defs,s)=>new Set(Object.keys(defs).filter(k=>defs[k][1].test(s)));
const shared=(a,b)=>Array.from(a).filter(x=>b.has(x));
const any=(a,s)=>s.split(' ').some(k=>a.has(k));
const label=(defs,k)=>defs[k][0];
const collection=(defs)=>Object.fromEntries(Object.keys(defs).map(k=>[k,label(defs,k)]));
const labels={material:collection(material),goal:collection(goal)};

// An existing representation, a segmentation mask or a matrix can be the
// input rather than the goal. Keep explicit target wording where possible.
// An unavailable input may still be a legitimate output. Remove only
// explicit exclusions, and inspect requirements on the input side.
const materialClues=[
 ['SMILES','(?:canonical |isomeric )?smiles(?: strings?)?'],
 ['molecular structures','(?:(?:molecular |chemical |protein |3d |atomic |pdb )?structure files?|sdf files?|mol files?|pdb(?: structures?| files?| coordinates?)?|(?:molecular |chemical |protein |3d |atomic )structures?)'],
 ['coordinates','(?:gps |geographic |latitude longitude )?coordinates?'],
 ['masks','(?:segmentation |binary |object )?masks?'],
 ['images','(?:raw |source |histology |slide )?(?:images?|photographs?|photos?)'],
 ['text','(?:extracted |embedded |selectable |plain )?text(?: layer)?'],
 ['alignments','(?:(?:protein |dna |rna |multiple |precomputed |nucleotide |sequence ){0,3}alignments?|aligned sequences?)'],
 ['sequences','(?:(?:amino acid |raw |protein |nucleotide |fasta |dna |rna |genome |genomic )?sequences?|fasta(?: files?)?|amino acid strings?)'],
 ['FASTQ reads','(?:fastq(?: reads?| files?)?|raw (?:sequencing )?reads?)'],
 ['count matrices','(?:(?:gene |rna seq |expression |read )?counts? (?:matri(?:x|ces)|tables?|files?|data)|(?:gene|read) counts?)'],
 ['labels','(?:species |class |training )?labels?'],
 ['identifiers','(?:gene |protein |external )?(?:ids?|identifiers?|accessions?)'],
 ['a tree','(?:existing |newick |phylogenetic |rooted |unrooted )?(?:trees?|phylogen(?:y|ies))'],
 ['expression measurements','expression (?:data|matri(?:x|ces)|profiles?)'],
 ['embeddings','(?:precomputed |existing )?(?:vectors?|embeddings?)']
].map(([label,s])=>[label,new RegExp('\\b(?:'+s+')\\b')]);
const materialPhrases=materialClues.map(([,r])=>r.source).join('|');
// Consume a list of explicitly unavailable inputs. Continue only across
// conjunctions (or a comma flattened to whitespace by the normaliser).
// Stop as soon as the next phrase is not a recognised material.
const negativeInput=/\b(?:without|with no|no|do not have|don t have|lack|lacking|missing|rather than|not using|not with|but not|and not|not|instead of|except for) /g;
const inputItem=new RegExp('^(?:an? |the |any |using |available |access to |my |corresponding |provided |matching |original |raw |existing |precomputed |supplied |either ){0,4}('+materialPhrases+')');
function unavailable(raw){
 const excluded=new Map();
 let text='',start=0;
 for(const hit of raw.matchAll(negativeInput)){
   if(hit.index<start)continue;
   let at=hit.index+hit[0].length,found=false;
   for(let i=0;i<12;i++){
     const rest=raw.slice(at);
     const join=i&&rest.match(/^ (?:and or |or |and |nor )?/);
     if(i&&!join)break;
     const item=inputItem.exec(rest.slice(join?join[0].length:0));
     if(!item)break;
     const match=materialClues.find(([,r])=>r.test(item[1]));
     if(match)excluded.set(match[0],match[1]);
     found=true;
     at+=(join?join[0].length:0)+item[0].length;
   }
   if(found){text+=raw.slice(start,hit.index)+' ';start=at;}
 }
 return {excluded,text:(text+raw.slice(start)).replace(/\s+/g,' ').trim()};
}
function admitsInput(t,rx){
 return String(t||'').split(/[.;\n]/).some(s=>rx.test(tokenize(s).replace(/\b(?:no|without|does not (?:require|need)|instead of|rather than|not|except)\b.*$/g,'')));
}
// A well-defined conditional missing-value rule describes an output. It
// does not negate producing that output. Other denials remain untouched.
function tableNulls(s){
 return String(s)
   .replace(/\b(?:absent|empty|null|blank) (cells?|values?|entries|fields?) (?:may |can )?(?:remain|stay|be left) missing\b/gi,'null cells')
   .replace(/\b(?:nulls?|missing values?|na) (?:where|when|if) (?:a |an |the |any )?(?:source |input |original )?(?:table|sheet|file|record|data frame) lacks (?:an? |the )?(?:column|field|value)\b/gi,'null cells');
}
function interpret(text){
 const raw=tokenize(text).replace(/\b(fastq|bigwig|fasta|tiff|jpeg|png|pdf|csv|mgf|bed|vcf|bam|xlsx|gtf|newick)s\b/g,'$1');
 const negative={
  embed:/\b(?:no|not|without|avoid|don t (?:want|need)|do not (?:want|need)) (?:a |an |any |new |more |using |making |generating |learning |need |pretrained |pre trained |another |protein |image |precomputed |newly learned |to |compute |recomputing |recompute |additional |extracting |calculate |learned |sequence |model |of |creating |fresh )*(?:embeddings?|encoders?|vectors?|features?|representations?|foundation models?|language models?)\b/,
  segment:/\b(?:no|not|without|don t (?:want|need)|do not (?:want|need)) (?:new |any |a |cell )?(?:segmentation|masks?|segmenting)\b/
 };
 const positive=unavailable(raw).text.replace(/\b(?:rather than|but not|not using|not with|except for|and not|instead of|do not have|don t have|without any|without|no|not) (?:\w+ ){0,2}?(?:rna seq|dna|protein sequences?|sequences?|masks?|cells?|mri|images?|photos?|audio|segmentation|labels?|species|cell types?|pretrained models?|embeddings?|vectors?|tables?|intensities|expression (?:data|profiles?)|transcripts?)\b/g,' ');
 const want=positive.match(/\b(?:(?:(?:and|but|now|then|also) (?:now |also )?)(?:need|want|would like|am looking for|are looking for)|(?:i|we) (?:d like|would love|am looking for|are looking for)|i (?:need|want|would like)|we (?:need|want|would like)|looking for|my goal is|need to|want to|so (?:that )?(?:i|we) can|in order to|trying to|goal is|would like to)\b/);
 const aim=want?positive.slice(want.index+want[0].length).trim():positive;
 const source=want&&want.index>=4?positive.slice(0,want.index):'';
 const m=detect(material,positive),a=detect(goal,aim),all=detect(goal,positive);
 const explicit=detect(material,source);
 if(!a.size)for(const x of all)a.add(x);
 if(/\b(?:year|age|time|length|height|weight|size|abundanc\w*) (?:versus|vs|against|by|over)\b/.test(positive)&&/\b(?:plot|chart|graph|draw|relationship)\b/.test(positive))a.add('plot');
 if(/\b(?:from an? |from my |i have (?:an? |my )?)(?:table|spreadsheet|csv|tsv|xlsx|excel|sheet|matrix|dataframe)\b/.test(positive))m.add('tables');
 if(/\b(?:identifier|id|codes?|table|csv|spreadsheet)s?\b/.test(positive)&&/\b(?:repeated|duplicate|duplicates|recurring)\b/.test(positive))a.add('clean');
 if(/\b(?:gene ontology|go analysis|go enrichment|go terms?)\b/.test(positive)&&/\bgenes?\b/.test(positive))m.add('ids');
 if(/\b(?:extract|export|convert|read|turn|transfer|make|save|pull|get)\b(?: [a-z]+){0,3} (?:csv|tsv|xlsx|tiff|zarr|json|pdf|mzml|mgf|jpeg|png|svg|nexus)\b/.test(positive)&&!/\b(?:plot|chart|graph|draw)\b.*\bfrom\b/.test(positive))a.add('change');
 if(/\b(?:scanned|photocopied|printed|pdf)\b/.test(positive)&&/\b(?:table|csv|spreadsheet|text|columns?)\b/.test(positive))a.add('read');
 const frozen=/\b(?:pre ?trained|frozen model|foundation models?|pre ?training|pre ?trained models?|language models?|existing encoders?)\b/.test(positive);
 const existingPattern=/\b(?:have|got|made|computed|use|existing|precomputed|pre computed|saved|already|using|table of|provided|stored|previously|downloaded|given|these|known|from)\b(?: \w+){0,6} (?:embeddings?|vectors?|embedding matri\w*|embedding tables?|features?|representations?)\b|\b(?:cluster|plot|display|group|visuali[sz]e|project|index|search|reduce|compare) (?:my |the |our |existing |precomputed |saved |of |these |image |protein |sequence |cell |gene |pre computed )*(?:embeddings?|vectors?|representations?)\b/;
 const existing=existingPattern.test(source||positive)||existingPattern.test(aim);
 const wantsEmb=all.has('embed')||frozen&&/\b(?:vectors?|features?|representations?|latent|codes?|descriptors?)\b/.test(positive);
 const asksNew=/\b(?:compute|derive|create|extract|produce|generate|obtain|get|make|return|calculate|supply|build|encode|turn \w+ into)\b(?: \w+){0,5} (?:vectors?|embeddings?|features?|representations?)\b|\b(?:into|to) (?:an? |one |numeric |pretrained |new )?(?:vector|embedding|representation)s?\b/.test(aim);
 const commonSpace=/\b(?:into|to|in) (?:a |the |one )?(?:same |shared |common |joint |new )?(?:latent |feature |vector |embedding |representation )space\b/.test(positive)&&/\b(?:put|project|align|encode|map|bring|represent|embed|fit)\b/.test(positive);
 const activeEncoder=/\b(?:uses?|apply|applies|using|via|run|with|need|want|seeking|takes? advantage of|rely on|employs?) (?:the |our |my |an? |some )?(?:pre ?trained|frozen|foundation) (?:\w+ ){0,4}(?:encoders?|representations?|models?|feature extractors?)\b/.test(positive)&&!/\b(?:provided|already|have|got|precomputed|pre computed|stored|saved|existing|table of|matrix of) (?:\w+ ){0,4}(?:vectors?|embeddings?|representations?|feature matrix|features?)\b/.test(source||positive);
 const already=existing&&!activeEncoder&&!commonSpace&&!asksNew&&!/\b(?:into|extract|produce|compute|generate|give me|create) (?:a |an |one |each |numeric |feature |pooled |new |single |fixed length )*(?:embeddings?|vectors?|representations?)\b/.test(positive)&&!/\b(?:into|obtain|generate|produce|create|extract|make|return) (?:one |an? |the |feature )?(?:embedding|vector|representation)s?\b|\b(?:embeddings?|vectors?|features?) (?:of|from|using|with) (?:a |an |the |my |same |shared |frozen )*(?:pre ?trained|foundation|language)\b/.test(positive)&&!/\b(?:reuse|run|apply|use|with|using|from) (?:a |the |an )?(?:pre ?trained|frozen) (?:\w+ ){0,3}(?:model|encoder)\b/.test(aim);
 const embed=(wantsEmb||commonSpace&&frozen)&&!already&&!negative.embed.test(raw);
 if(!embed)a.delete('embed');else a.add('embed');
 if(!already&&(!explicit.has('features')||embed))m.delete('features');
 if(already)m.add('features');
 const masks=/\b(?:existing|already|have|has|got|from|using|given|precomputed|with|takes?|accepts?) (?:\w+ ){0,5}(?:masks?|(?:existing|calibrated|loaded|completed|manual) segmentations?|label ?maps?|segmented (?:cells?|objects?|images?|volumes?))\b/.test(source||positive)&&
    !/\b(?:generate|create|make|produce|predict|need|obtain|get|return|want) (?:\w+ ){0,3}(?:masks?|label ?maps?|segmentations?)\b/.test(aim);
 if(masks||negative.segment.test(raw))a.delete('segment');
 if(masks)m.add('masks');else if(a.has('segment'))m.delete('masks');
 const scan=/\b(?:archive|archived|historical|history|original|museum|holdings|accession|catalogue?|collections?|specimen|herbarium|previous|older|old|originally|labels?)\b/.test(raw);
 const onHand=/\b(?:digitiz(?:e|ing)|digitis(?:e|ing)|transcrib(?:e|ing)|read|extract|scan|have|hold|compar(?:e|ing)|match(?:ing)?|download(?:ed)?|upload(?:ed)?|process(?:ing)?)\b(?: \w+){0,7} (?:photos?|photographs?|scans?|images?|ledgers?|diagrams?|documents?|labels?|pdfs?)\b/.test(raw);
 const missing=scan&&!onHand&&(/\b(?:pre existing|predating|prior to|lost|undigitized|unpublished|before (?:the |it |they |a )?(?:19\d\d|20\d\d|remount\w*|relab\w*|loss|war|sheets?|specimens?|collections?)|historic\w*|never (?:scanned|photographed)|exchange logs?|archival|ledger|original (?:paper|field|catalogue?|collection|label|photograph|register|receipt|record|mounted)\w*)\b/.test(raw))&&!/\b(?:have|downloaded|hold|already have) (?:two |my |the |these |digitized |a |an |both |scanned |a set of |historical |original )*(?:files?|tables?|images?|logs?|records?|pdfs?|photographs?|scans?|ledgers?)\b/.test(raw);
 const multi=/\b(?:text to (?:image|audio)|image to text|cross modal|captions?|text queries|using words|words? (?:to|and) (?:images?|photos?)|words and pictures|phrases?|image (?:and|with) text|vision language|image text|text image|text and image|text and audio|language and image|written descriptions?|natural language (?:queries|description)|short text)\b/.test(positive);
 const molecule=/\b(?:smiles|chemical structures?|molecular (?:graphs?|structures?)|chemicals?|drug like)\b/.test(positive);
 if(!molecule&&any(m,'rna protein dna'))m.delete('molecule');
 if(m.has('expr')&&!/\b(?:rna sequences?|transcript sequences?|rna strings?|rna fasta)\b/.test(positive))m.delete('rna');
 if(any(m,'rna dna protein')&&m.has('sequence'))m.delete('sequence');
 if(any(m,'micro tissue photo imagery volume movie'))m.delete('image');
 if(any(m,'micro tissue')&&!/\b(?:photographs?|photos?|camera trap|field photos?|visible light images?)\b/.test(positive))m.delete('photo');
 if(m.has('tables')&&any(m,'bulk cells expr'))if(!/\b(?:tables?|rows?|columns?|csv|spreadsheet\w*)\b/.test(positive))m.delete('tables');
 if(m.has('audio')&&/\b(?:recordings? of (?:eeg|ecg)|eeg|electroencephal\w*|neuronal signals?|electrophysiolog\w*)\b/.test(positive))m.delete('audio');
 if(m.has('imagery')&&/\b(?:satellite|earth observation)\b/.test(positive))m.delete('photo');
 const image=any(m,'image micro tissue photo imagery volume movie');
 if(!image&&!/\b(?:pixels?|image|microns?|micrometers?|photographs?)\b/.test(positive))a.delete('measure');
 if(/\b(?:forest|study|experimental|survey|sample|field|test|observation|monitoring) plots?\b/.test(positive)&&!/\b(?:draw|visual\w*|make (?:a|the) plot|graph\w*|charts?|curves?)\b/.test(positive))a.delete('plot');
 if(/\b(?:censored|follow up|survival|kaplan meier|log rank|time to event)\b/.test(positive))m.add('history');
 if(m.has('history')&&/\b(?:survival|time to event|kaplan meier|log rank|remaining event free)\b/.test(positive))a.add('survival');
 if(m.has('eeg')&&!/\b(?:audio|acoustic|sounds?|microphone)\b/.test(positive))m.delete('audio');
 const typed=any(m,'photo micro tissue volume imagery audio spectrum bulk cells spatial expr protAb protein rna dna alignment structure molecule');
 const sid=source?detect(material,source):m;
 return {raw,positive,m,a,all,aim,sid,explicit,multi,embed,already,masks,frozen,missing,image,typed,negEmbed:negative.embed.test(raw),negMask:negative.segment.test(raw)};
}

// Compare the two evidence sides separately. Do not treat a negative sentence
// in the limitation as a capability or a downstream use as a direct output.
const visual='image micro tissue photo imagery volume movie';
const modelTypes='eeg audio imagery micro tissue photo volume movie spectrum bulk cells spatial expr protAb protein rna dna alignment structure molecule papers';
const typesOk={
 photo:'photo',image:visual,micro:'micro',tissue:'tissue',volume:'volume',movie:'movie',imagery:'imagery',audio:'audio',spectrum:'spectrum',
 protAb:'protAb',bulk:'bulk',cells:'cells',spatial:'spatial',expr:'expr bulk cells spatial',protein:'protein',dna:'dna',rna:'rna',structure:'structure',molecule:'molecule',papers:'papers',alignment:'alignment'
};
const genericIn=new Set(['tables','times','image','sequence','features','document']);
const genericOut=new Set(['stats','clean','change','join','lookup','plot','align','measure','classify','similar','map','cluster']);
const sets=(defs,s)=>new Set(detect(defs,s));
// Keys from the pinned pilot. A broad facet is a retrieval group. The raw pair
// stays visible on its own and keeps its listed, conditional or downstream state.
const pilotIn={micro:'micro image',mask:'masks image',spatial:'spatial',single:'cells expr',marks:'ids',bulk:'bulk expr',list:'ids',genes:'ids',proteins:'ids',protein:'protein sequence',proteomes:'protein sequence',iprot:'protAb',dna:'dna sequence',rna:'rna sequence',papers:'papers',logs:'code',tables:'tables',pipelines:'code',code:'code',cell:'cells',expression:'expr',matrix:'expr tables',graphs:'network',documents:'document',repository:'code',anndata:'cells',taxa:'taxa',xy:'tables',pbulk:'bulk expr',citations:'papers',visits:'survey',incidence:'survey'};
const pilotOut={masks:'segment',tracks:'track',measure:'measure',embed:'embed',labels:'classify',expr:'expression',align:'align',ids:'lookup',enrich:'gene',get:'lookup',qc:'clean',lookup:'lookup',papers:'lookup',mine:'read',workflow:'debug',code:'debug',stats:'stats',clusters:'cluster',integrate:'join',figures:'plot',access:'lookup',concat:'join',taxmatch:'lookup',occurrences:'lookup',crosstab:'stats',panels:'plot',sampleDE:'expression',dedup:'clean',effort:'richness',pbulk:'stats'};
function browseSteps(r,pack,m,a){
 const records=pack.pilot.records[r.id]?.capabilities||[];
 const operations=[];
 for(const c of records){
    if(c.state==='use')continue;
    const inputs=(pilotIn[c.input]||'').split(' ').filter(Boolean);
    const outputs=(pilotOut[c.output]||'').split(' ').filter(Boolean);
    for(const key of inputs)m.add(key);
    for(const key of outputs)a.add(key);
    operations.push({c,inputs,outputs});
 }
 if(r.type==='conv'&&operations.length&&operations.every(x=>x.c.output==='measure'))a.delete('segment');
 if(operations.some(x=>x.c.input==='mask')&&!operations.some(x=>x.c.output==='masks'))a.delete('segment');
 if(operations.length&&operations.every(x=>x.c.output==='embed')&&!/\b(?:classif\w*|labels?|predicted classes)\b/.test(tokenize(r.produces)))a.delete('classify');
 return operations;
}
function browsePair(profile,f){
 let available=profile.reviewed.filter(row=>
    (!f.material||!row.inputs.length||row.inputs.includes(f.material))&&
    (!f.goal||!row.outputs.length||row.outputs.includes(f.goal)));
 if(f.tier==='conditional'||f.tier==='documented')available=available.filter(row=>row.c.state===(f.tier==='conditional'?'conditional':'listed'));
 const best=available.find(x=>x.c.state==='listed')||available[0];
 return best?.c;
}
function describe(r,pack){
 const rec=pack.pilot.records[r.id],voc=pack.taskVocabulary?.[r.id]||[];
 const add=!!rec?.sourceNote;
 const model=r.type==='bfm',tool=r.type==='conv';
 const input=tokenize(r.given),output=tokenize(r.produces||r.uses);
 const inTerms=tokenize(voc.flatMap(v=>v.inputs).join(' '));
 const outTerms=tokenize(voc.flatMap(v=>v.goals).join(' '));
 const out=output+' '+outTerms;
 const m=sets(material,input+(add||tool?' '+inTerms:''));
 const a=sets(goal,out);
 if(/\b(?:point clouds?|surface mesh(?:es)?|landmarks?|semilandmarks?|triangulated surfaces?|3d shapes?|shape coordinates?)\b/.test(input))m.add('landmarks');
 if(model&&/\b(?:sequence of visual features|features (?:per|for each) (?:clip|frame)|tensor of features)\b/.test(output))a.add('embed');
 if(model&&/\b(?:video processor|sampled (?:rgb )?frames?|video clips?)\b/.test(input))m.add('movie');
 const clue=tokenize([r.given,r.section].join(' '));
 if(model){
    if(/\b(?:single cell|scrna|scrnaseq|cell by gene|anndata|nuclei by gene|gene count vectors?|cell expression)\b/.test(input))m.add('cells');
    if(/\b(?:proteins?|amino acids?|peptide sequences?|polypeptide|protein fasta)\b/.test(input)&&!any(m,'protAb structure cells bulk expr micro image tissue spatial')&&!/\b(?:protein abundances?|protein levels?|protein expression|protein names?|protein ids?|protein structures?|protein surfaces?)\b/.test(input))m.add('protein');
    if(/\b(?:rna|transcripts?)\b/.test(input)&&!any(m,'cells bulk expr spatial'))m.add('rna');
    if(/\b(?:embeddings?|latent|representations?|(?:feature|global|pooled|hidden|sequence level|patch|tile|image|cell|latent|learned|text) (?:vectors?|features?)|encodings?|descriptors?)\b/.test(output))a.add('embed');
    if(/\b(?:image retrieval|natural history|biodiversity images|image embeddings|wildlife imagery|photograph\w*|camera traps?|specimen imag\w*|everyday images?)\b/.test(clue+' '+inTerms)&&!any(m,'micro tissue imagery'))m.add('photo');
    if(/\b(?:earth observation|satellite|remote sensing|multispectral|sentinel [1-2]|optical bands?)\b/.test(clue+' '+inTerms))m.add('imagery');
    if(/\b(audio|acoustics?|bioacoustics?|birdsong|soundscape)\b/.test(clue))m.add('audio');
    if(/\b(?:whole slide|histology|pathology|histopathology)\b/.test(clue))m.add('tissue');
    if(/\b(?:channel microscopy|microscopy|cell painting|fluorescence|microscope)\b/.test(clue))m.add('micro');
 }
 if(model&&/\b(?:multiplex|multiplexed|multiplexing) (?:spatial )?(?:protein|tissue|fluorescence|imaging|antibody|immunofluorescence)\b/.test(input)){m.add('micro');m.delete('protein');}
 if(m.has('imagery')){m.delete('photo');m.delete('volume');m.delete('movie');m.delete('micro');}
 if(any(m,'micro tissue photo imagery movie volume'))m.add('image');
 if(m.has('papers')&&m.has('image')&&!/\b(?:literature|articles?|abstracts?|paper titles?|publications?|scientific papers?|bibtex|pubmed|doi)\b/.test(input))m.delete('papers');
 if(m.has('micro')&&m.has('tissue')&&!/\b(?:fluorescen\w*|bright ?field|confocal|microscop\w*)\b/.test(input))m.delete('micro');
 if(any(m,'cells bulk spatial')&&/\b(?:rna|expression|transcript\w*|genes?)\b/.test(input))m.add('expr');
 if(any(m,'protein rna dna alignment'))m.add('sequence');
 if(/\b(?:plot|chart|graph|histogram|boxplot|figure|scatterplot|visuali[sz]\w*)\b/.test(output))a.add('plot');
 if(/\b(?:umap|tsne|pca|nmds)\b/.test(output))a.add('cluster');
 const paired=/\b(?:text|caption\w*|language|phrases?|prompts?|descriptions?|words?)\b/.test(input+' '+output)&&/\b(?:text|captions?|language|descriptions?|image text|text image)\b/.test(out);
 const fixed=/\b(?:published|precomputed|pre computed|existing|annual)\b/.test(input)&&m.has('features')&&!/\b(?:your|new) (?:images?|tiles?|scenes?)\b/.test(input);
 if(m.has('eeg')&&!/\b(?:audio|sound files?|microphone|acoustic)\b/.test(input))m.delete('audio');
 if(!m.has('image'))a.delete('measure');
 const reviewed=browseSteps(r,pack,m,a);
 const species=tokenize(rec?.organism);
 const restrict=rec?.allowedSpecies||[];
 // Browsing uses reviewed axes only. Never infer facet membership from incidental words.
 const fm=new Set(pack.facets?.[r.id]?.material||[]),fa=new Set(pack.facets?.[r.id]?.goal||[]);
 return {m,a,fm,fa,input,output,inTerms,outTerms,model,tool,add,paired,fixed,species,restrict,reviewed,units:representationUnits(r.produces),task:voc[0]?.step,limit:rec?.note||voc[0]?.limit,scope:rec?.capabilities?.[0]?.state||''};
}
// Explicit phrase and output-level checks are stronger than topic words.
function requirements(q){
 const s=q.positive.split(/\b(?:rather than|instead of|as opposed to)\b/)[0];
 const vector=q.embed;
 const per=(u)=>new RegExp('\\b(?:one (?:[a-z0-9]+ ){0,3}(?:for|per)|per|for each|each|every|at the) (?:individual |entire |whole |input |distinct )?(?:'+u+')s?\\b|\\b(?:'+u+') level\\b').test(s);
 return {
  residue:vector&&(/\b(?:per residue|residue level|residue wise|amino acid position|every position|per token|each residue|each nucleotide|per nucleotide|base level)\b/.test(s)),
  pooled:vector&&(per('protein|sequence|peptide')||/\b(?:pooled|whole sequence|fixed length|sequences? embeddings?)\b/.test(s)),
  chip:vector&&(per('chip|tile|scene|image|photograph|field|photo|clip|recording')||/\b(?:whole image|picture level|global image|pooled)\b/.test(s)),
  tile:vector&&(per('tile|patch')||/\b(?:image patches|h e patches|tile embeddings?)\b/.test(s)),
  slide:vector&&/\b(?:entire slide|whole slide|per slide|slide level|whole wsi|slide embedding)\b/.test(s)&&!/\b(?:image patches|tiles? from|patches? from|(?:slide|patch) (?:tile|patch)s?|tile (?:features?|embeddings?|vectors?)|tile level|per (?:tile|patch))\b/.test(s),
  perCell:/\b(?:per cell|each cell|individual cells?|cell type labels?|cell level|cell by cell)\b/.test(s),
  noRef:/\b(?:no|lack|lacking|without|don t have|do not have) (?:a |an |any |matched |labeled |labelled |annotated |suitable )*(?:reference|atlas|training labels?)\b/.test(q.raw),
  genericCount:/\b(?:how many|number of|minimum|sample size)\b/.test(s)&&/\b(?:need|needed|required|necessary|enough|sufficient|power|sample size calculation)\b/.test(s),
  units:/\b(?:calibrat\w*|scale bar|millimet\w*|micromet\w*|kilomet\w*|centimet\w*|mm|cm|pixels? per|converting units?|mixed units?)\b/.test(s),
  expression:/\b(?:genes? (?:differ|chang\w*)|expression (?:change|differ\w*)|fold change|differential\w*|upregulated|downregulated)\b/.test(s),
  encoderConflict:q.embed&&((q.explicit.has('dna')||/\bdna (?:strings?|sequences?)\b/.test(s))&&/\bprotein (?:language model|encoder|embedding model)\b/.test(s)&&!q.explicit.has('protein')),
  file:/\b(?:csv|tsv|xlsx|excel|pdf|tiff|ome|geojson|json|gff3?|zarr|mzml|nexus|fast[aq]|png|newick|jpeg|jpg|netcdf|mgf|bed|gtf|vcf|phylip|genbank|geotiff|geojson|parquet|wav|mp3|svg|h5ad|anndata|shapefile)\b/g
 };
}
function fileSides(s){
 const dest=s.match(/\b(?:into|to|as|write|export|create|need|want|make|save|return|output|produce|output in|save in|export in|written in|stored in)\b (?:an? |the |one |valid |single |compressed |multi (?:page|channel) |standard |dated |tidy |new ){0,3}(ome zarr|ome tiff|csv|tsv|xlsx|excel|pdf|tiffs?|geojson|json|gff3?|zarr|mzml|nexus|fasta|fastq|png|newick|jpe?g|netcdf|mgf|bed|gtf|vcf|phylip|genbank|geotiff|parquet|wav|mp3|svg|h5ad|anndata|shapefile)\b/);
 return dest?dest[1].replace(/tiffs$/,'tiff'):'';
}

const singular=(s)=>s.replace(/(?:ies|s)\b/g,(a,i,t)=>a==='ies'?'y':i&&/[sui]$/.test(t.slice(0,i))?'s':'');
const contexts=[
 ['eeg',/\b(?:eeg|ecg|electroencephal\w*|electrophysiolog\w*)\b/],
 ['movie',/\b(?:videos?|video frames?|recorded frames?|video clips?|movie clips?|animal footage)\b/],
 ['audio',/\b(?:audio|acoustic|sound|recording|recordings|bioacoustic|underwater|soundscapes?)\b/],
 ['photo',/\b(?:photograph\w*|photos?|visual features?|natural images?|camera traps?|specimen|herbarium|digital images?|drawings?|illustrations?|botanical plates?|pictures?|image collection|rgb images?)\b/],
 ['imagery',/\b(?:satellite|earth observation|aerial|drone|uav|remote sensing|landsat|sentinel|multispectral|geospatial image\w*)\b/],
 ['tissue',/\b(?:h e|wsi|histolog\w*|histopath\w*|whole slide|tissue slides?|pathology)\b/],
 ['micro',/\b(?:bright ?field|confocal|fluorescen\w*|micrograph\w*|microscop\w*|cell painting)\b/],
 ['volume',/\b(?:volum\w*|3d (?:imaging|images?|scans?)|micro ?ct|tomo\w*|ct scans?|voxels?)\b/],
 ['cells',/\b(?:scrna\w*|snrna\w*|single cell|cell by gene|anndata|h5ad|per cell|cells? with gene counts?)\b/],
 ['bulk',/\b(?:bulk|sample by gene|gene by sample|expression profiles? (?:of |for )?(?:tissues?|samples?))\b/],
 ['expr',/\b(?:expression matri\w*|gene expression|expression profiles?|rna seq|gene counts?)\b/],
 ['protein',/\b(?:amino acids?|protein sequences?|protein language model|protein fasta|peptide sequences?)\b/],
 ['rna',/\b(?:rna sequences?|mrna sequences?|rna strings?|rna language model|noncoding rna|rna fasta)\b/],
 ['dna',/\b(?:dna|genomic windows?|nucleotide sequences?|genome sequences?|dna barcodes?|coi barcodes?)\b/],
 ['molecule',/\b(?:smiles|chemical structures?|molecular graphs?|inchi)\b/],
 ['papers',/\b(?:scientific papers?|abstracts?|publications?|article titles?|research articles?|journal articles?)\b/],
 ['spectrum',/\b(?:mgf|mass spec\w*|mzml|ms ms|spectra|spectrometry)\b/],
 ['protAb',/\b(?:proteom\w*|peptide intensit\w*|protein abundan\w*|protein intensit\w*)\b/]
];
// Input clues are distinct from output clues. A cue is a navigation aid only.
// These map phrasing to the same reviewed axes used by faceted browse.
const askMaterial={
 dates:/\b(?:date times?|dates?|time stamps?|timestamps?|time zones?|weekdays?|business days?|time intervals?)\b/,
 accession:/\b(?:accessions?|dois?|pmids?|isbns?|pubmed ids?|publication identifiers?)\b/,
 terms:/\b(?:metadata|catalog(?:ue)? numbers?|keywords?|field labels?)\b/,
 values:/\b(?:numeric samples?|measurements?|measured values?|units? of measure)\b/,
 fitted:/\b(?:fitted|regression results?|model objects?|estimates? (?:of |and )?(?:regression )?coefficients?|coefficient table|prediction intervals?)\b/,
 accessibility:/\b(?:atac seq|atacseq|peak count\w*|chromatin accessibility)\b/,
 spectrogram:/\b(?:spectrograms?|power spectra)\b/,
 variants:/\b(?:g?vcf|bcf|genotypes?|snps?|variant calls?|allele frequenc\w*|plink)\b/,
 tracks:/\b(?:gps (?:fix\w*|points?|locations?|collars?|tracks?)|telemetry|movement tracks?|tracking data|animal tracks?|radio collars?|home ranges?|positions? and (?:times?|timestamps?)|timestamped (?:positions?|locations?|fixes))\b/,
 landmarks:/\b(?:landmarks?|semilandmarks?|procrustes|morphometric\w*|point clouds?|surface mesh\w*|shape coordinates?)\b/,
 ranges:/\b(?:gff3?|genomic intervals?|genome coordinates?|gtf|bed files?|genomic regions?|genomic ranges?)\b/,
 flow:/\b(?:fcs|fcs files?|flow cytometr\w*|mass cytometry|cytof)\b/,
 reads:/\b(?:fastqs?|sequencing reads?|paired end reads?|read pairs?|fastq gz|raw reads?)\b/,
 signals:/\b(?:sensor signals?|signal traces?|chromatograms?|spectroscopic data)\b/,
 chemistry:/\b(?:metabolite\w* (?:abundance\w*|tables?|intensities|levels?|concentrations?)|metabolomic\w* tables?)\b/,
 traits:/\b(?:traits?|character matrix|characters? by species|species by character|comparative measurements?)\b/,
 weather:/\b(?:meteorological|rainfall|precipitation|climate (?:record\w*|series)|weather observations?)\b/,
 behaviour:/\b(?:behaviou?r\w* (?:event\w*|tables?|coding|record\w*|observations?)|ethograms?)\b/,
 survey:/\b(?:incidence (?:data|table|records?)|tax(?:a|on) by (?:sample|site)|species by (?:plot|site|sample)|presence absence|richness|community composition|community (?:table|matrix)|occurrence data)\b/,
 times:/\b(?:dropped time points?|time stamps?|periodograms?|irregularly sampled|daily activity|activity rhythms?|time series|timepoints?)\b/
};
const askGoal={
 filter:/\b(?:filter (?:the |my )?(?:table|rows?|columns?)|keep (?:only |the )?(?:rows?|columns?)|select (?:certain |some |the )?columns?|only (?:the )?rows? (?:where|with))\b/,
 derive:/\b(?:new column|derived (?:variable|column)|calculate (?:a |the )?(?:ratio|rate|proportion))\b/,
 prepare:/\b(?:set (?:the |a )?scale|scale bars?|crop|calibrate|split channels?|montage|contact sheet)\b/,
 detect:/\b(?:bounding box\w*|detect (?:each|every|individual|objects?)|object detection)\b/,
 fit:/\b(?:regression|fit(?:s|ted|ting)? (?:an? |the )?(?:\w+ ){0,3}(?:curve|line|model)|parameters?|curve fitting|mixed effects?|nonlinear models?|generalized linear|glm|gam)\b/,
 seasonal:/\b(?:cycles?|circadian|periodicit\w*|periodograms?|estimate (?:the |a )?period|period estimates?|seasonality|rhythms?|rhythmicity)\b/,
 compare:/\b(?:group comparisons?|compare (?:groups?|conditions?|populations?|treatments?)|group differences?|treated vs|treated versus|anova|test for differences?)\b/,
 distribution:/\b(?:home ranges?|occupancy|species distribution|range (?:estimates?|areas?)|habitat suitability)\b/,
 morphology:/\b(?:shape (?:variation|changes?|differences?)|morphometric\w*|align (?:the )?specimens?|procrustes|outline analysis)\b/,
 phylogeny:/\b(?:phylogen\w*|tree topolog\w*|ancestral state\w*|evolutionary (?:distances?|comparisons?|relationships?))\b/,
 annotate:/\b(?:functional annotation|protein functions?|protein domains?|variant effect\w*|annotate variants?|variant annotation|functional categories)\b/,
 qc:/\b(?:base quality|quality control|quality checks?|check quality|assess quality|qc)\b/,
 abundance:/\b(?:transcript abundance|quantif\w* (?:gene expression|abundanc\w*|transcripts?)|estimate abundanc\w*|abundance estimation)\b/,
 count:/\b(?:event counts?|count (?:how many|each|the number|cells?|reads?|objects?|events?)|read counting|feature counts?)\b/,
 community:/\b(?:community (?:composition|structure|similarity)|ordination|turnover|assemblages?|beta diversity|permanova)\b/,
 interactions:/\b(?:interaction networks?|cell cell communication|ligand receptor|community detection|connectivity|network centrality|co occurrence)\b/,
 correct:/\b(?:normali[sz]\w*|correct for batch|batch correction|remove batch|remove (?:the )?batch effects?)\b/,
 signal:/\b(?:denois\w*|signal processing|baseline correction|signal peaks?|spectrograms?)\b/,
 register:/\b(?:co registration|register (?:the |two |my )?(?:images?|stacks?|scans?)|image registration|stitch (?:images?|tiles?))\b/,
 quantify:/\b(?:measurements?|measure (?:the |each )?(?:area|length|width|size|intensity)|quantif\w*|area estimate\w*)\b/,
 richness:/\b(?:richness|rarefaction|diversity indices|sampling completeness|sample coverage)\b/,
 measure:/\b(?:micromet\w*|object size\w*|pixel areas?|length and width|perimeter|feret diameter)\b/,
 segment:/\b(?:outline (?:each|every|individual|the individual)|separate touching|object outlines?|correct (?:the )?outlines?)\b/
};
function requestedAxes(q){
 const t=q.positive;
 const m=detectNamed(askMaterial,t),a=detectNamed(askGoal,t);
 function detectNamed(def,text){return new Set(Object.keys(def).filter(k=>def[k].test(text)));}
 if(m.has('times')&&!/\b(?:recordings? of (?:sounds?|calls?)|microphones?|audio|acoustic\w*|sounds?|wav files?|birdsong)\b/.test(t)){
    q.subject.delete('audio');q.m.delete('audio');
 }
 if(m.has('landmarks')&&!/\b(?:gps|spatial layer|longitude|latitude|shapefile|geographic)\b/.test(t))q.m.delete('points');
 if(q.m.has('expr')&&/\b(?:rna seq|rnaseq|gene counts?)\b/.test(t)&&!any(q.m,'cells spatial')&&!m.has('reads')&&/\b(?:counts?|expression|samples?)\b/.test(t))m.add('bulk');
 if((m.has('bulk')||any(q.m,'expr bulk cells'))&&/\b(?:compare|versus|vs|treatment|treated|effect of|conditions?|differ\w*|contrast)\b/.test(t)&&!q.embed&&!q.already)a.add('expression');
 if(q.m.has('cells')&&/\b(?:cell type|cell identity|cell labels?|cell annotation)\b/.test(t))a.add('classify');
 if(q.image&&a.has('segment'))q.a.add('segment');
 if(!q.image)a.delete('measure');
 if(!q.image)a.delete('segment');
 if(q.m.has('volume')&&/\b(?:separate|segment|split|outline|delineate)\b/.test(t)&&!q.masks)a.add('segment');
 if(q.m.has('volume')&&q.masks&&/\b(?:volumes?|areas?|lengths?|diameters?)\b/.test(t)&&/\b(?:table|object|objects|cells?|per|each|measure|tabulate|quantify|report|size)\b/.test(t))a.add('measure');
 if(q.m.has('volume')&&/\b(?:report|estimate|measure|quantify|calculate|size)\b.{0,30}\b(?:volumes?|areas?|lengths?|diameters?)\b/.test(t))a.add('measure');
 if(m.has('variants')&&/\b(?:tajima|heterozygosity|allele frequenc\w*|nucleotide diversity|divergence)\b/.test(t))a.add('stats');
 if(q.m.has('cells')&&q.a.has('ortholog')&&!/\b(?:assign|predict|annotat\w*|identif\w*|classif\w*)\b/.test(t))a.delete('classify');
 if(q.m.has('document')&&/\b(?:transcrib\w*|reads? (?:the |visible )?(?:label |printed )?text|ocr|recognize text)\b/.test(t))a.add('read');
 q.axes={m,a};
 return q;
}

// Distinguish material already in hand from an output mentioned in the request.
// Rely on explicit wording. A single noun may occur on both sides.
function direction(q){
 const t=q.positive;
 const startsWithText=!/\b(?:transcripts? sequences?|rna transcripts?|mrna transcripts?|fasta transcripts?|transcript fasta|transcripts? for splicing)\b/.test(t)&&/\b(?:free text|(?:from|using|have|classify|categorize|categorise|read) (?:only |the |raw |scanned |written |text |plain |surgical |pathology |clinical |archived |laboratory |patient |histology )*(?:reports?|texts?|notes?|transcripts?|documents?|summaries|descriptions?))\b/.test(t)&&!/\b(?:and|plus|with) (?:paired |whole |matching )?(?:images?|slides?|scans?|tiles?|photographs?)\b/.test(t);
 if(startsWithText){
    q.m.add('document');
    for(const k of ['micro','tissue','photo','image']){q.m.delete(k);q.subject.delete(k);q.axes.m.delete(k);}
    q.details.push('The starting point appears to be text. Some image models use short prompts and still require an image.');
 }
 let hasTree=/\b(?:trees? (?:already |is |are )?(?:given|available|ready|provided|with |in )|(?:my|a given|existing|inferred|supplied|given|input|dated|rooted|unrooted|have an?|from an?|got an?) (?:species |phylogenetic |evolutionary |time )*trees?|newick|nexus trees?)\b/.test(t)&&!/\b(?:make|create|build|construct|infer|reconstruct|estimate) (?:a |an |the )?(?:[a-z]+ ){0,2}tree with\b/.test(t);
 if(requestedFormat(t,'newick|nexus')&&!/\b(?:have|existing|from|using|given) (?:an? |the |my |newick |species |phylogenetic )*trees?\b/.test(t))hasTree=false;
 const askTree=!hasTree&&/\b(?:(?:infer|build|create|reconstruct|construct|estimate|generate|produce|make|recover) (?:an? |the |my |new |consensus |species |phylogenetic |evolutionary |gene |supported |maximum likelihood )*trees?|tree (?:building|reconstruction|construction|estimation|inference)|(?:phylogen\w* )?trees? from (?:my |a |an |aligned |unaligned |multiple |protein |dna |rna |gene |sequence )*(?:sequences?|alignments?|fasta))\b/.test(t);
 const hasAlignment=/\b(?:aligned|prealigned|pre aligned|existing alignment|given alignment|from (?:my |an? |the |protein |dna |multiple |sequence )*alignment|alignment (?:is )?(?:ready|given|supplied))\b/.test(t);
 const askAlignment=!hasAlignment&&/\b(?:sequences?|fasta|unaligned)\b/.test(t)&&/\b(?:align|multiple sequence alignment|make (?:a |an )?alignment|alignment from|alignments? of)\b/.test(t);
 if(askTree){q.m.delete('tree');q.axes.m.delete('tree');q.axes.a.add('phylogeny');}
 if(askAlignment){q.m.delete('alignment');q.axes.m.delete('alignment');q.axes.a.add('align');}
 if(askTree||askAlignment)q.details.push('Check which step creates the '+(askTree&&askAlignment?'alignment and the tree':askTree?'tree':'alignment')+'. A viewer may need that result as input.');
 // A description of a follow-up endpoint can omit technical survival terms.
 const followUp=/\b(?:last (?:visit|day|time|check|observation)|final (?:day|visit|check|observation)|end of (?:follow up|observation|tracking|the study)|when (?:the |our )?(?:study|survey|monitoring|tracking|follow up) ended|by the end)\b/.test(t);
 const absent=/\b(?:hadn t|had not|still (?:present|alive|waiting|there)|never|without (?:the |an? )?event|hasn t|didn t|did not|event free|no event|yet to)\b/.test(t);
 if(followUp&&absent&&/\b(?:probability|curve\w*|time|days?|weeks?|months?|time until|times?)\b/.test(t)){
    q.m.add('history');q.a.add('survival');
    if(!/\b(?:gps|trajectory|tagged animals?|locations?|video|camera|movements?)\b/.test(t)){q.a.delete('track');q.axes.a.delete('track');}
    q.details.push('Check how each record distinguishes an observed event from the end of follow-up.');
 }
 return {startsWithText,askTree,askAlignment,hasTree,hasAlignment};
}
// Terms shared by unrelated kinds of data need an explicit context.
// Correct these before matching words against both sides of a card.
function disambiguate(q){
 const t=q.positive;
 const has=rx=>rx.test(t);
 const drop=(...keys)=>{for(const k of keys){q.subject.delete(k);q.m.delete(k);q.axes.m.delete(k);}};
 const removeGoal=(...keys)=>{for(const k of keys){q.a.delete(k);q.axes.a.delete(k);}};
 const add=(...keys)=>keys.forEach(k=>q.m.add(k));
 const ask=(...keys)=>keys.forEach(k=>q.a.add(k));
 const page=has(/\b(?:pages?|reports?|slides?|documents?|pdfs?|micro ?ct|mri|satellite|mr images?|medical imaging|ct scans?|computed tomography|volume scans?)\b/);
 // A scan can be an image volume or a surface model. Explicit masks,
 // volumes and voxels favour the former unless a mesh or point set is supplied.
 const solid=has(/\b(?:ct|mri|voxel\w*|masks?|image stacks?|volumes?|volumetric|slices?|segmentations?|label ?maps?)\b/)&&
   !has(/\b(?:point clouds?|surface mesh(?:es)?|surface scans?|vertices|landmarks?|triangle\w*|photogrammetr\w*|ply|obj|stl)\b/);
 q.geometry=!page&&!solid&&has(/\b(?:point clouds?|3 d|3d|3 dimensional|three dimensional|surface mesh(?:es)?|surface scans?|photogrammetry|triangular mesh(?:es)?|vertices)\b/)&&has(/\b(?:mesh(?:es)?|landmarks?|scans?|point clouds?|shapes?|specimens?|vertices|surfaces?|obj|ply|morphometr\w*)\b/)&&!has(/\b(?:molecular|protein|rna|dna|ligand|atoms?|amino acids?|structure prediction|residues?|molecules?|microscop\w*|voxel\w*)\b/);
 if(q.geometry){
    if(!has(/\b(?:photos?|photographs?|pictures?|photogrammetry|from images?)\b/))drop('photo','image','document');
    if(!has(/\b(?:scripts?|programs?|code|repository|programming|debugging)\b/)){drop('code');removeGoal('debug');}
    add('landmarks');q.subject.add('landmarks');q.image=q.m.has('image');
 }
 q.sensors=has(/\b(?:acceleromet\w*|accelerations?|accelerometry|gyroscopes?|inertial (?:sensors?|units?)|three axis|tri ?axial|motion sensors?|wearable sensors?|heart rate|sensor signals?|gyro data)\b/);
 q.measurementSeries=q.sensors||has(/\b(?:(?:data|temperature|pressure|salinity|humidity|weather|light|oxygen|depth) loggers?|time stamped readings|sensor networks?|readings? (?:over|up in|through) time|observations? (?:over|through) time|measurements? (?:over|through) time|calendar years?|series of measurements)\b/);
 if(q.measurementSeries){
    if(!has(/\b(?:song|audio|microphone|sound|hydrophone|waveform|acoustic|speech|voice|wav|mp3|sonar)\w*\b/))drop('audio');
    add('times');if(q.sensors)q.axes.m.add('signals');
 }
 if(q.m.has('movie')&&has(/\b(?:camera traps?|footage)\b/)&&!has(/\b(?:still images?|photos?|photographs?|paired images?)\b/))drop('photo');
 if(q.m.has('spectrum')&&has(/\b(?:retention time|chromatograph\w*|chromatograms?|aligned peaks?)\b/)&&!has(/\b(?:sequence|protein|structure) alignments?\b/)){
    removeGoal('align');q.axes.a.add('signal');
 }
 if(has(/\b(?:round trip|undo history|edit history|editing history|revision history|full provenance|all changes)\b/)&&has(/\b(?:annotat\w*|lossless|without losing|preserve|complete|across|convert\w*|export\w*)\b/)){
    q.historyTransfer=true;
    q.details.push('A file converter can preserve a drawing or data values while losing the original edits. Look for an explicit statement about retaining history.');
 }
 if(q.axes.m.has('accessibility')&&!has(/\b(?:mzml|ms ms|mass spec\w*|spectra)\b/))drop('spectrum');
 if(has(/\b(?:time lapses?|animat\w*|play(?:back)?|map|display|viewer)\b/)&&has(/\b(?:gps|coordinates?|location\w*|trajector\w*|map layers?|geographic|shapefiles?)\b/)){
    add('points');q.axes.a.add('map');
 }
 if(has(/\b(?:count|counting|how many|number of)\b/)&&has(/\b(?:within|inside|per|for each|by)\b/))q.axes.a.add('count');
 if(has(/\b(?:part of|in|inside|across|outside|within|per|by|each)\b/)&&has(/\b(?:polygons?|boundaries|zones?|districts?|municipalities|counties|reserves?)\b/)&&q.m.has('points')){q.axes.a.add('map');ask('join');}
 if(has(/\b(?:time series|time course|annual|daily|traces?|series|trajectories)\b/)&&has(/\b(?:overlay|show|draw|plot|graph|traces?|compare|display)\b/)&&q.m.has('times')){
    if(!has(/\b(?:sequences?|proteins?|structures?|spatial|images?)\b/))removeGoal('align');
    ask('plot');
 }
 if(q.m.has('times')&&has(/\b(?:heat ?map|chart|plot|graph|readings?)\b/)||has(/\b(?:one|each|a) row per\b/))add('tables');
 if(q.m.has('molecule')&&!has(/\b(?:smiles|chemical structures?|molecular (?:graphs?|structures?)|inchi)\b/)&&has(/\b(?:physicochemical|descriptor\w*|calculated features?)\b/)){drop('molecule');add('tables');}
 if(has(/\b(?:markers?|estimators?|tools?|cohorts?)\b/)&&!has(/\b(?:photos?|images?|microscop\w*)\b/)&&!q.subject.size&&q.m.has('code')&&!has(/\b(?:script|code|debug|workflow|program|error|log)\w*\b/))drop('code');
}
function features(query){
 const q=interpret(query);
 q.units=q.embed?requiredUnits(query):new Set();
 q.constraints=requirements(q);
 q.dest=fileSides(q.aim);
 q.formats=new Set((q.positive.match(q.constraints.file)||[]).filter(f=>!q.dest.includes(f)));
 q.subject=new Set(contexts.filter(([k,r])=>r.test(q.positive)).map(([k])=>k));
 if(any(q.subject,'cells bulk'))q.subject.delete('expr');
 if(q.subject.has('movie')&&!/\b(?:audio|sounds?|acoustic\w*|waveforms?|microphone)\b/.test(q.raw)){q.subject.delete('audio');q.m.delete('audio');}
 if(q.subject.has('eeg')&&!q.m.has('audio'))q.subject.delete('audio');
 if(q.subject.has('volume')&&!q.m.has('micro'))q.subject.delete('micro');
 if(q.subject.has('volume')&&/\b(?:micro ?ct|tomo\w*|magnetic resonance|mri)\b/.test(q.raw))q.subject.delete('photo');
 if(q.subject.has('imagery'))q.subject.delete('photo');
 if(q.subject.has('protAb'))q.subject.delete('spectrum');
 if(q.subject.has('rna')&&q.subject.has('dna')&&!/\bdna (?:strings?|sequences?|fasta)\b/.test(q.raw))q.subject.delete('dna');
 if(q.m.has('micro')&&/\b(?:immunofluorescen\w*|multiplex(?:ed)? (?:if|protein|antibody|fluorescen\w*)|mxif|mif|microscopy|micrographs?)\b/.test(q.positive))q.subject.add('micro');
 if(any(q.subject,'micro tissue')&&!/\b(?:photographs?|photos?|camera trap)\b/.test(q.positive))q.subject.delete('photo');
 if(q.subject.has('photo'))q.m.add('photo');
 if(q.subject.has('imagery')){q.m.add('imagery');q.m.delete('photo');}
 if(q.subject.has('eeg'))q.m.add('eeg');
 if(q.m.has('spatial'))q.subject.add('spatial');
 if(q.constraints.expression&&any(q.m,'cells bulk expr protAb'))q.a.add('expression');
 if(q.subject.has('cells'))q.m.add('cells');
 if(q.m.has('papers')&&q.embed&&!q.subject.size)q.subject.add('papers');
 if(/\b(?:proteins?|polypeptides?)\b/.test(q.positive)&&/\b(?:fasta|sequences?|peptides?|amino acids?)\b/.test(q.positive)&&!any(q.m,'ids protAb expr dna rna structure')){q.subject.add('protein');q.m.add('protein');q.m.delete('sequence');}
 if(q.a.has('debug')&&!q.m.has('code')&&!/\b(?:code|scripts?|debug|troubleshoot|errors?|failed|failure|traceback|workflows?|pipelines?)\b/.test(q.positive))q.a.delete('debug');
 if(q.a.has('plot')&&q.a.size===1&&/\b(?:box ?plots?|histograms?|scatter ?plots?|(?:plot|chart|graph) of)\b/.test(q.positive)&&!q.typed&&!q.image)q.m.add('tables');
 if(q.a.has('gene')&&/\b(?:genes?|transcripts?|ids?|identifiers?)\b/.test(q.positive))q.m.add('ids');
 if(any(q.m,'bulk cells expr')&&/\b(?:genes?|transcripts?)\b/.test(q.positive)&&/\b(?:differ\w*|(?:are|went|go) (?:up|down)|higher|lower|change[ds]?|upregulated|downregulated)\b/.test(q.positive))q.a.add('expression');
 // A derived list can be an intermediate in one question and the only
 // available input in another. Attribute each operation separately.
 const namesOnly=/\b(?:list of (?:\w+ ){0,3}genes|only (?:the |a |my )?(?:names|genes|ids)|gene (?:list|names?|symbols?|ids?)|published (?:list|analysis|results))\b/.test(q.positive)&&
    !/\b(?:expression matrix|count (?:table|matrix)|counts? (?:by|per|for) sample|my (?:bulk |rna )?counts?)\b/.test(q.positive);
 q.derivedList=q.a.has('gene')&&q.a.has('expression')&&any(q.m,'bulk expr cells')&&!namesOnly&&
   /\b(?:followed by|and then|then|also|next|which pathways|and (?:what|which|see|check|test|find|analyse|analyze|enrich)|from (?:my |the )?(?:bulk|counts|expression)|count (?:data|table|matrix)|rna seq data)\b/.test(q.positive);
 if(q.derivedList)q.m.add('ids');
 if(q.m.has('photo')&&/\b(?:names? of|identify|recogn[izs]\w*|identit\w*|what species|which species)\b/.test(q.positive))q.a.add('classify');
 if(q.image&&/\b(?:pictures?|photos?|images?|photographs?)\b/.test(q.positive)&&/\b(?:geo ?locat\w*|what (?:site|location)|where (?:it|this|they|an? |the )?(?:was|were|came|taken|lived|grew|from)|birth|how old|exact age|age of|date of death|genome size|dna sequence)\b/.test(q.positive)&&!/\b(?:recorded|stored|embedded|metadata|exif|printed)\b/.test(q.positive))q.infer=true;

 if(q.m.has('network')&&/\b(?:draw|visual\w*|plot|diagram|link width\w*|edges? (?:proportional|scal\w*))\b/.test(q.raw))q.a.add('plot');
 if(/\b(?:raref\w*|richer|species richness|richness|abundance|number of species|species counts?)\b/.test(q.positive)&&q.a.has('richness'))q.m.add('survey');
 requestedAxes(q);
 q.namesOnly=q.m.size===0&&q.a.size===0&&!q.axes.m.size&&!q.axes.a.size;
 q.details=[];
 q.direction=direction(q);
 specificData(q);
 disambiguate(q);
 q.plant=/\b(?:plant[s]?|arabidopsis|thale cress|rice|maize|barley|tobacco|wheat|grasses|grass|tomato|moss|seedling\w*|chloroplasts?|root tips?|legumes?|agricultural crops?|oak|flowering plants?|poplar|algae)\b/.test(q.positive);
 q.otherSpecies=q.plant||/\b(?:rat|zebrafish|worm|drosophila|yeast|fish|chicken|cow|pig|frog|flies|fungal|fungi|non mammalian|nonhuman primate)\b/.test(q.positive);
 q.repeated=/\b(?:repeated|successive|each year|annual\w*|growth|previous|consecutive|longitudinal|over time|year to year)\b/.test(q.positive);
 q.nonCrop=/\b(?:full images?|image fields?|fields? of view|whole frames?|each field|whole images?|uncropped|unsegmented)\b/.test(q.positive);
 if(q.plant&&q.m.has('bulk')&&q.embed)q.details.push('Plant samples need explicit organism support. Look for an encoder that accepts plant expression profiles. A human or mouse model alone cannot establish that fit.');
 if(q.m.has('eeg')&&!q.m.has('audio'))q.details.push('A recording here refers to an electrical signal. Check that the input and time resolution are supported.');
 if(q.m.has('tables')&&/\b(?:missing rows?|missing records?|missing observation\w*)\b/.test(q.positive))q.details.push('A blank value and an absent row are different. To count absent rows, check which observations were expected.');
 if(q.infer)q.details.push('A visible feature or a capture timestamp alone cannot verify this inference. Look for an independent record or evidence specific to the requested result.');
 if(q.constraints.encoderConflict)q.details.push('The sequence type and the encoder family conflict. Confirm the type of sequence to represent.');
 if(q.m.has('bulk')&&q.constraints.perCell&&!q.m.has('cells'))q.details.push('The question asks for cell-level results from a bulk measurement. Check whether individual cell measurements exist.');
 if(q.plant&&q.m.has('micro')&&q.embed)q.details.push('Plant micrographs need a compatible imaging setup. Check the channel layout, image scale and whether the model accepts full fields or individual cells.');
 if(q.missing)q.details.push('This looks like a request for a specific historical source. A tool cannot recover missing records on its own. Check which collection holds the original documents and whether you have a linking key.');
 if(q.m.has('cells')&&q.a.has('ortholog'))q.details.push('Compare two steps separately. Mapping orthologs requires species and gene or protein identifiers. It does not assign cell types.');
 if(q.m.has('volume')&&q.axes.a.has('measure')&&!q.masks)q.details.push('A size measurement for each object requires boundaries and calibrated spacing. Object size alone cannot establish chronology.');
 if(q.embed&&/\b(?:grasses?|poaceae|non model species|algae|algal|invertebrate\w*)\b/.test(q.positive))q.details.push('Check the organism in the source. A model trained across many species may still omit yours.');
 if(q.already)q.details.push('Existing vectors were treated as your starting material. Tools that only compute new embeddings are lower in the list.');
 return q;
}
function decide(q,d,r){
 const {m,a,subject,raw,positive,sid,constraints:c}=q;
 const inputs=shared(d.m,m),outputs=shared(d.a,a);
 const suitable=Array.from(subject).some(k=>any(d.m,typesOk[k]||k));
 const compatible=inputs.some(k=>!genericIn.has(k));
 const decisive=outputs.some(k=>!genericOut.has(k));
 const src=inputs.length, dst=outputs.length;
 const matchFirst=shared(sid,d.m).length>0;
 const modelMatch=d.model&&q.embed&&d.a.has('embed')&&(suitable||!subject.size&&(compatible||m.has('image')&&d.m.has('image')));
 const fromFile=q.formats.size&&Array.from(q.formats).some(t=>(' '+d.input+' '+d.inTerms+' ').includes(' '+t+' '));
 const toFile=q.dest&&(' '+d.output+' '+d.outTerms+' ').includes(' '+q.dest+' ');
 const bio=any(m,'bulk cells expr protAb protein spectrum ids dna rna micro tissue spatial');
 const isTableTask=d.tool&&(r.section==='tables'||/\b(?:tabular|tables?|csv|data frames?|spreadsheets?|rows?|columns?)\b/.test(d.input)&&!any(d.m,'cells spatial bulk protAb expr spectrum points structure protein rna dna micro tissue audio network image')&&!/\b(?:species|survey|ecolog\w*|occurrences?|taxon)\b/.test(d.input));
 let caution='',ban=false,hold=false,lift=0,propose=false;
 function exclude(reason){ban=true;if(!caution)caution=reason;}
 function cautionOnly(reason){hold=true;if(!caution)caution=reason;}
 const requested=q.embed||q.frozen;
 if(q.historyTransfer&&!/\b(?:undo|round trip|revision history|annotation history|edit(?:ing)? history|preserve\w* (?:all )?operations?|lossless)\b/.test(d.output))exclude('This result does not document the history or reversibility of the conversion.');
 if(q.geometry&&!d.m.has('landmarks')&&!any(d.fm,'landmarks')&&d.input&&!any(d.m,'photo')&&!m.has('photo'))exclude('The starting material is geometric. A flat image or a general reference to objects may describe a different input.');
 if(q.sensors&&(d.model||any(d.fm,'imagery survey audio'))&&!/\b(?:accelero\w*|motion sensors?|wearable sensors?|inertial|gyroscope|triaxial|tri axial|multivariate time series|numeric time series|sensor (?:streams?|readings?|signals?|data))\b/.test(d.input))exclude('This input does not establish support for motion sensor measurements.');
 if(q.axes.m.has('accessibility')&&d.fm.has('spectrum')&&!d.fm.has('accessibility')&&!m.has('spectrum'))exclude('The record describes mass spectra. The requested features come from a different measurement.');
 if(q.measurementSeries&&!q.sensors&&!m.has('audio')&&any(d.fm,'audio protAb spectrum cells expr bulk accessibility')&&!any(d.fm,'weather times signals')&&!any(m,'protAb spectrum cells expr bulk accessibility'))exclude('This tool expects a different kind of measurement.');
 if(d.model&&q.embed&&q.m.has('cells')&&!/\b(?:multi ?omi\w*|accessibility|atac\w*|proteins?|surface markers?|paired|joint (?:assays?|modalities))\b/.test(positive)&&/\b(?:paired|matched|joint|corresponding) (?:single cell )?(?:multi ?omi\w*|rna (?:and|atac|protein)|gene expression and)\b/.test(d.input)&&!/\b(?:single modality|rna alone|rna only|unpaired|or rna alone|either modality)\b/.test(d.input))cautionOnly('Check the input. This model describes paired measurements. A single expression table may be insufficient.');
 if(d.model&&q.embed&&m.has('cells')&&d.fm.has('flow')&&!any(d.fm,'cells')&&!/\b(?:flow|cytometr\w*|cytof|marker intensities|mass cytometry)\b/.test(positive))cautionOnly('Check the input. This model expects cytometry measurements for each cell.');
 if(d.restrict.length&&q.otherSpecies&&d.restrict.every(x=>x==='human'||x==='mouse'))exclude('The released checkpoint documents human and mouse expression only. Check the requested organism.');
 if(m.has('eeg')&&d.m.has('eeg')&&/\bsleep (?:stages?|staging)\b/.test(positive)&&!/\b(?:sleep|epoch)\b/.test(d.output))cautionOnly('Check support for sleep staging. A general neural analysis does not specify epoch labels.');
 if(m.has('eeg')&&!m.has('audio')&&d.m.has('audio')&&!d.m.has('eeg'))exclude('The record expects sound. The question concerns an electrical signal.');
 if(q.infer)exclude('This inference needs independent supporting evidence.');
 if(m.has('tables')&&a.has('clean')&&/\b(?:missing rows?|missing records?|missing observations?)\b/.test(positive)&&/\b(?:empty|missing values|row counts?)\b/.test(d.output)&&!/\b(?:expected|absent rows|time gaps?)\b/.test(d.input))cautionOnly('This tool checks existing rows. It cannot determine which expected records are absent.');
 if(q.missing)exclude('The records or historical evidence must be available first.');
 if(c.encoderConflict)exclude('The sequence and encoder types conflict.');
 if(q.m.has('bulk')&&c.perCell&&!m.has('cells')&&d.model)exclude('Bulk expression does not supply measurements for individual cells.');
 if(d.model&&q.already&&d.a.has('embed')&&!d.m.has('features'))exclude('The record makes representations. The question starts from existing ones.');
 if(q.negEmbed&&d.model&&d.a.has('embed')&&!outputs.some(k=>k!=='embed'&&k!=='similar'))exclude('An encoder alone cannot provide this result.');
 if((q.masks||q.negMask)&&d.a.has('segment')&&!d.fm.has('masks')&&!/\b(?:masks?|label images?|label ?maps?|segmented|(?:existing|calibrated) segmentation)\b/.test(d.input))exclude('This tool creates masks. Check for an operation that accepts masks.');
 if(!c.noRef&&/\b(?:labell?ed reference|reference atlas|annotated reference|reference cells?)\b/.test(positive)&&/\b(?:requires?|with|using|against) (?:\w+ ){0,3}(?:labell?ed|annotated) reference\b/.test(d.input+' '+tokenize(d.limit))&&a.has('classify')&&d.a.has('classify')&&suitable){lift+=57;propose=true;}
 if(c.noRef&&/\b(?:labelled|labeled|annotated|reference (?:atlas|dataset|cells?|panel|profiles?)|training reference)\b/.test(d.input+' '+tokenize(d.limit))&&!/\b(?:does not require|without (?:a|an)|optional reference|reference free)\b/.test(tokenize(d.limit)))exclude('This record may need the missing annotated reference.');
 if(c.genericCount&&isTableTask)exclude('Summarising observations cannot determine the required sample size.');
 if(q.raw!==q.positive&&any(d.m,visual)&&!q.image&&/\b(?:no|without|not|never)\b.*\b(?:images?|microscopy|photos?)\b/.test(raw))exclude('The available material does not include the images this record needs.');
 if(q.raw!==q.positive&&d.m.has('cells')&&!m.has('cells')&&/\b(?:no|without|not)\b.*\b(?:single cell|scrna\w*)\b/.test(raw))exclude('This record requires single-cell data.');
 if(d.model&&subject.size&&!suitable&&!(any(subject,'rna dna protein')&&any(d.m,'sequence')&&!any(d.m,'rna dna protein')&&!q.embed))exclude('The record describes a different kind of input.');
 if(d.model&&q.embed&&d.fixed)exclude('A precomputed product does not establish that the encoder accepts new inputs.');
 if(d.model&&q.embed&&d.m.has('micro')&&/\b(?:sted|cell painting|single cell crop|cell line)\b/.test(d.input)&&!/\b(?:sted|cell painting|cell line|single cell crops?)\b/.test(positive)){
   if(/\b(?:fields?|whole image|full image|whole frame)\b/.test(positive)&&!/\b(?:fields?|image level|field of view|whole image)\b/.test(d.output+' '+d.input))cautionOnly('This record expects a specific imaging technique or crop. Check the field, modality and channel layout.');
 }
 if(d.model&&q.embed&&q.multi&&!d.paired)exclude('An encoder for one modality does not establish the requested pairing.');
 if(d.model&&q.embed&&!d.a.has('embed')&&!q.multi&&!any(a,'segment classify track'))exclude('The recorded output does not establish reusable features.');
 if(d.model&&q.embed&&q.multi&&d.paired&&!d.a.has('embed')&&/\b(?:scores?|rank\w*)\b/.test(d.output))cautionOnly('Check whether this resource exposes embeddings or just scores.');
 if(d.model&&q.embed&&d.m.has('cells')&&m.has('bulk')&&!d.m.has('bulk'))exclude('A cell profile and a bulk sample are different inputs.');
 if(d.model&&q.embed&&m.has('expr')&&d.m.has('rna')&&!any(d.m,'expr cells bulk spatial'))exclude('An expression profile is not a nucleotide string.');
 if(d.model&&q.embed&&any(m,'protAb ids')&&d.m.has('protein')&&!m.has('protein'))exclude('Protein measurements or identifiers do not supply amino acid sequences.');
 if(!any(m,'movie photo micro image imagery')&&/\b(?:nmr|nuclear magnetic resonance|epr|electron paramagnetic resonance|raman|infrared|ftir|x ray diffraction)\b/.test(positive)&&!/\b(?:nmr|nuclear magnetic resonance|epr|electron paramagnetic resonance|raman|infrared|ftir|x ray diffraction)\b/.test(d.input+' '+d.output+' '+tokenize(r.name)))exclude('The recorded measurement type differs from the requested one.');
 if(d.model&&q.embed&&m.has('volume')&&d.m.has('volume')&&/\b(?:medical|human|patient|brain|chest|abdom\w*|ct scans?)\b/.test(d.input)&&/\b(?:micro ?ct|micro computed|non clinical|non medical|museum|specimen)\b/.test(positive))cautionOnly('Transfer from medical volumes to a different imaging domain is not established.');

 // Check input and output direction before the general word score can nominate a step.
 if(d.model&&q.embed&&d.m.has('protein')&&!m.has('structure')&&/\b(?:structure tokens?|3di|atomic coordinates?|with structure|plus structure|and (?:a |the )?(?:protein )?structure|structure files?|3d coordinates?|conformation)\b/.test(d.input)&&!/\b(?:optional(?:ly)?|or just|or alone|with or without)\b/.test(d.input))cautionOnly('This record expects structure information in addition to sequence. Check which inputs are available.');
 if(d.model&&q.embed&&m.has('micro')&&d.m.has('micro')){
    const constrained=/\b(?:multiplex\w*|spatial proteomic\w*|h e|whole slide|cell painting|hpa|segmented cells?|single cell (?:crops?|images?)|sted|tissue sections?|immunofluorescence|single cell microscopy)\b/.test(d.input);
    if(!m.has('tissue')&&d.m.has('tissue')&&/\b(?:whole slide|h e|histopath\w*)\b/.test(d.input)&&!/\b(?:fluorescen\w*|bright ?field|confocal)\b/.test(d.input))exclude('This record expects histology slides or slide features. Check the source imaging modality.');
    if(!/\b(?:multiplex\w*|mxif|mif|codex|spatial protein\w*|immunofluorescen\w*)\b/.test(positive)&&/\b(?:multiplex\w*|spatial protein)\b/.test(d.input))cautionOnly('This record expects multiplexed imaging. The required channels need confirmation.');
    const single=/\b(?:single cell|cell crops?|cell images?|segmented|individual cells?)\b/.test(d.input);
    const fields=/\b(?:field of view|whole field|fields? of view|uncropped|unsegmented|whole microscopy images?)\b/.test(d.input);
    if(q.nonCrop&&single&&!fields)cautionOnly('A whole field is different from the individual cell crops in this record.');
    if(q.plant&&constrained&&!/\b(?:plants?|leaf|arabidopsis|chloroplasts?)\b/.test(d.input))cautionOnly('This record specifies a different cell system or channel layout. Transfer to plant images is unconfirmed.');
    if(/\b(?:bright ?field|phase contrast)\b/.test(positive)&&/\b(?:fluorescen\w*|cell painting)\b/.test(d.input)&&!/\b(?:bright ?field|phase contrast)\b/.test(d.input))cautionOnly('This checkpoint describes fluorescence input. The requested imaging contrast differs.');
 }
 if(m.has('imagery')&&a.has('segment')&&d.m.has('image')&&!d.m.has('imagery')&&(/\b(?:cells?|microscopy|nuclei|tissue|cytoplasm)\b/.test(d.input+' '+d.output)||!d.a.has('segment')))exclude('Check the imaging domain. This operation does not document the requested outlines in aerial images.');
 if(a.has('track')&&m.has('movie')&&/\b(?:head|limbs?|tail|joints?|pose|key ?points?|body landmarks?)\b/.test(positive)&&/\bspots?\b/.test(d.input)&&!/\b(?:landmarks?|pose|key ?points?)\b/.test(d.output))exclude('Spot trajectories do not identify anatomical landmarks.');
 if(m.has('movie')&&/\b(?:fish|zebrafish|bird|birds|flies|insects?)\b/.test(positive)&&/\b(?:four legged|quadruped\w*)\b/.test(d.input))exclude('This checkpoint describes four-legged animals.');
 if(m.has('history')&&a.has('survival')&&d.tool&&d.m.has('history')){
    const compare=/\b(?:log rank|significan\w*|test|p value)\b/.test(q.aim);
    const curve=/\b(?:curve|plot|graph|kaplan meier|survival probability|event free probability|visuali[sz]e)\w*\b/.test(q.aim);
    const prob=/\b(?:probability|curve)\b/.test(d.output);
    if(compare&&/\blog rank\b/.test(d.output)||curve&&prob){lift+=72;propose=true;}
    else if(curve&&!compare&&!prob)cautionOnly('A group test is a different result from a survival curve.');
 }
 if(d.tool&&a.has('duration')&&q.repeated&&m.has('tables')&&/\b(?:changes?|differences?) from the previous observation\b/.test(d.output)){
    lift+=96;propose=true;
 }
 if(d.tool&&a.has('duration')&&m.has('times')&&/\b(?:elapsed time|elapsed duration)\b/.test(d.output)&&/\b(?:dates?|duration|time|interval|years?)\b/.test(q.positive)){
    lift+=31;propose=true;
 }
 if(m.has('tables')&&a.has('clean')&&/\b(?:marked|flagged|labell?ed|tagged) (?:as|with)|rows? (?:where|for which|that)\b/.test(positive)&&d.tool&&/\brows that satisfy\b/.test(d.output)){
    lift+=53;propose=true;
 }
 if(m.has('audio')&&d.m.has('audio')&&/\b(?:species|birds?|calls?|bats?|birdsong)\b/.test(positive)&&/\b(?:identify|detect\w*|recogn\w*|which|species|times?|intervals?|labels?)\b/.test(positive)&&/\b(?:species names?|species labels?|species predictions?)\b/.test(d.output)){
    const focus=tokenize(r.name+' '+r.section+' '+d.input+' '+d.inTerms);
    if(/\b(?:birds?|birdsong)\b/.test(positive)&&/\b(?:bat\w*|bats)\b/.test(focus)&&!/\bbird\w*\b/.test(focus)||/\bbats?\b/.test(positive)&&/\bbird\w*\b/.test(focus)&&!/\b(?:bat\w*|bats)\b/.test(focus))exclude('The recording is from a different group of animals.');
    else if(!q.embed){lift+=52;propose=true;}
 }
 if(isTableTask&&a.has('shape')&&!any(a,'clean join')&&/\b(?:rows that satisfy|selected columns|unique rows|duplicate values)\b/.test(d.output))cautionOnly('Selecting rows or columns does not reshape the table.');
 if(isTableTask&&m.has('network')&&a.has('plot')&&!any(a,'stats clean join shape')&&!d.m.has('network'))exclude('A generic summary does not produce a network figure.');
 if(m.has('photo')&&d.m.has('photo')&&/\b(?:contact sheets?|montage|thumbnail grid|photo grid|thumbnail sheets?)\b/.test(q.aim)&&/\b(?:detection table|record table|species identities|detections|detection history|known species)\b/.test(d.input))exclude('This requires a detection table. Photographs alone do not supply that input.');
 if(d.tool&&a.has('measure')&&q.image&&!any(m,'volume movie')&&/\b(?:slice number|z axis|over time|each slice)\b/.test(d.output)&&/\b(?:line|transect|distance|profile along|across an image)\b/.test(positive))cautionOnly('This profile measures across slices or frames. Check whether a line across one image is needed.');
 if(q.dest&&a.has('change')&&d.tool&&!toFile&&d.input&&d.output){
    const fmtOut=(d.output.match(c.file)||[]).filter(t=>t!=='ome');
    if(fmtOut.length&&fmtOut.every(t=>!q.dest.includes(t)))cautionOnly('This operation produces another format. The requested export is not established.');
    if(d.input.includes(q.dest)&&!d.output.includes(q.dest))exclude('This operation reads the requested format. Check which format it actually writes.');
 }
 if(a.has('change')&&q.dest&&d.model&&!requested&&!a.has('classify')&&!a.has('segment')&&!toFile)exclude('An encoder does not establish support for this export.');
 if(d.tool&&isTableTask&&/\b(?:earliest|latest|first date|latest date|last date|first observation|minimum|maximum)\b/.test(positive)&&/\b(?:statistic and p value|p value|confidence interval|t statistic|test for)\b/.test(d.output)&&!/\b(?:test|p value|significant|confidence)\b/.test(positive))exclude('A statistical test is a different output from a grouped minimum or maximum.');
 if(q.embed&&d.model&&d.m.has('cells')&&q.constraints.perCell&&/\b(?:gene embeddings?|gene level embeddings?)\b/.test(d.output)&&!/\b(?:cell|cellular|cells)\b/.test(d.output))cautionOnly('The recorded output is at gene level. Check for a separate vector for each cell.');
 // Select concrete output families. Require a second indication of input
 // compatibility or a requested operation with an explicit input prerequisite.
 if(m.has('tables')&&!any(m,'times history')&&!q.repeated&&/\b(?:datetime|regularly indexed|repeated numeric|follow up|evenly spaced|time series|time intervals?)\b/.test(d.input)&&!/\b(?:date|time|temporal|period|elapsed|days?|months?|timepoints?|longitudinal|years?)\b/.test(positive)&&!any(a,'duration survival'))cautionOnly('Check the time information. This record requires ordered, repeated or dated observations.');
 if(a.has('expression')&&m.has('expr')&&!m.has('cells')&&d.m.has('cells')&&/\b(?:cell groups?|single cell|cell types?)\b/.test(d.input+' '+tokenize(d.task)))cautionOnly('Check that cell groups are present. This operation uses cell-specific measurements or grouped counts.');
 if(d.tool&&m.has('tables')&&a.has('plot')&&!q.image&&!any(m,'network spatial survey')&&!q.embed&&!q.already){
    const paired=/\b(?:vs|versus|against|scatter ?plot|correlation plot|x axis|y axis)\b/.test(positive);
    const line=paired&&m.has('times')||/\b(?:line (?:plot|graph|chart)|time series|over time|through time)\b/.test(positive);
    if(!q.already&&!a.has('cluster')&&/\b(?:t sne|pca|umap|dimension reduction|embedding coordinates|principal component)\b/.test(d.output))cautionOnly('This view uses transformed coordinates. The original measurements may be the requested axes.');
    if(line&&/\b(?:inside one spreadsheet cell|sparkline)\b/.test(d.output)&&!/\b(?:small|spreadsheet|inside|cell|sparkline)\b/.test(q.aim))cautionOnly('This record makes a small in-cell chart. Check whether a full plot is needed.');
    const explicitPlots=[
        [paired&&!line,/\bscatter ?plots?\b/],
        [line,/\b(?:line chart|line graph|time series plot)\b/],
        [/\b(?:heat ?maps?|colou?red matrix)\b/.test(positive),/\bheat ?maps?\b/],
        [/\b(?:box ?plots?|box and whisker)\b/.test(positive),/\b(?:box ?plots?|box and whisker)\b/],
        [/\b(?:histograms?|frequency distribution)\b/.test(positive),/\bhistograms?\b/],
        [/\b(?:error bars?|uncertainty bars?)\b/.test(positive),/\berror bars?\b/],
        [/\b(?:bar ?charts?|bar ?plots?)\b/.test(positive),/\b(?:bar ?charts?|bar ?plots?|bars)\b/]
    ];
    if(explicitPlots.some(([asked,rx])=>asked&&rx.test(d.output))&&!any(d.m,'history survey image spectrum')&&/\b(?:tables?|data ?frame|matrix|array|variables?|observations?|coordinates?|numeric)\b/.test(d.input)){
        lift+=89;propose=true;
    }else if(explicitPlots.some(([asked])=>asked)&&d.a.has('plot')&&!q.m.has('history')&&!any(a,'stats duration survival clean join shape'))cautionOnly('Check the requested plot type against the output listed here.');
 }
 if(m.has('tables')&&a.has('clean')&&/\b(?:duplicate\w*|recurring|repeat(?:ed)? (?:entries|values|rows|records|identifiers|ids))\b/.test(positive)&&/\b(?:unique rows|duplicat\w*|repeated values|distinct rows|distinct combinations?|highlighted cells)\b/.test(d.output+' '+tokenize(d.task))&&d.tool&&d.m.has('tables')){
    lift+=54;propose=true;
    if(/\b(?:identify|flag|mark|highlight|show|check|find|detect)\b/.test(positive)&&/\bhighlight\w*\b/.test(d.output))lift+=47;
 }
 if(m.has('tables')&&a.has('clean')&&/\b(?:missing|empty|blank)\b/.test(positive)&&/\b(?:empty|missing|blank)\b/.test(d.output)&&/\b(?:count\w*|percent\w*|number)\b/.test(d.output)&&isTableTask){
    lift+=43;propose=true;
 }
 if(m.has('document')&&/\b(?:pdfs?|page scans?|scanned|photocopied)\b/.test(positive)&&/\b(?:table|csv|rows?|columns?|tsv|spreadsheet)\b/.test(positive)&&d.tool&&d.m.has('document')){
    const scan=/\b(?:scan\w*|photocop\w*|image only)\b/.test(positive);
    const usesOCR=/\b(?:ocr|image only|scan\w*|optical character|images? of a page)\b/.test(d.input+' '+d.inTerms);
    if(scan&&!usesOCR&&/\b(?:text|textual|selectable|digital|native)\b/.test(d.input))exclude('This operation needs selectable text. A scanned page requires text recognition first.');
    if(/\b(?:csv|rows and columns|data ?frames?|spreadsheet)\b/.test(d.output)&&/\b(?:pdf|documents?)\b/.test(d.input)&&/\btables?\b/.test(d.input)&&(!scan||usesOCR)){lift+=113;propose=true;}
    if(scan&&usesOCR&&/\b(?:recognized text|searchable pdf|extracted text|recognised text)\b/.test(d.output)){lift+=56;propose=true;}
 }
 if(a.has('gene')&&m.has('ids')&&/\b(?:functional |gene set |pathway |go )?enrich(?:ed|ment)\b/.test(d.output)&&d.m.has('ids')){
     if(/\b(?:go|gene ontology)\b/.test(positive)&&/\b(?:go|gene ontology)\b/.test(d.output))lift+=38;
     lift+=83;propose=true;
 }
 if(a.has('expression')&&m.has('expr')&&/\b(?:expression differences|differential expression)\b/.test(d.output)&&d.m.has('bulk')&&!m.has('cells')){
     lift+=68;propose=true;
 }
 if(m.has('raster')&&m.has('points')&&/\b(?:mean\w*|summary|summaries|average|mean|median|total|statistic\w*|value\w*)\b/.test(positive)&&d.tool&&d.m.has('raster')&&/\b(?:polygon\w*|zones?)\b/.test(d.input)&&/\b(?:polygon\w*|summar\w*|zones?)\b/.test(d.output)){
     lift+=74;propose=true;
 }
 if(m.has('photo')&&a.has('classify')&&d.m.has('photo')&&/\b(?:camera trap|trail camera|wildlife camera)\b/.test(positive)&&/\b(?:specie\w*|taxonom\w*|animal class\w*)\b/.test(d.output)&&!q.embed){
     lift+=83;propose=true;
 }
 if(m.has('micro')&&a.has('measure')&&/\b(?:count|how many|number of)\b/.test(positive)&&/\b(?:nuclei|nucleus|cells?)\b/.test(positive)&&!q.masks&&!q.negMask&&/\b(?:nucleus|nuclei|cells?)\b/.test(d.output)&&/\b(?:integer|mask|instance)\b/.test(d.output)&&d.m.has('micro')){
    const nuclear=/\b(?:nuclei|nucleus)\b/.test(positive);
    if(!nuclear||/\b(?:nucleus|nuclei)\b/.test(d.output)){lift+=67;propose=true;}
 }
 if(!q.masks&&/\b(?:binary|threshold\w*|masks?|label images?)\b/.test(d.input)&&a.has('measure')&&q.image&&!/\b(?:binary|masks?|threshold\w*|existing labels?|already segmented)\b/.test(positive)&&!/\b(?:raw|grayscale|greyscale|or original)\b/.test(d.input))cautionOnly('This measurement first needs separated or labelled objects. Check whether a mask already exists.');
 if(d.tool&&/\b(?:photos?|camera trap|captures?)\b/.test(positive)&&!/\b(?:detections?|time ?stamps?|labels?|logs?|record table|identified|per (?:station|day|trap))\b/.test(positive)&&/\b(?:dated species detections|identities and time stamped detections)\b/.test(d.input))cautionOnly('This record expects a detection table. Photographs alone do not supply one.');
 if(d.tool&&/\b(?:traps?|cameras?|camera stations?)\b/.test(positive)&&/\b(?:visits?|sightings?|detections?|records?)\b/.test(positive)&&/\b(?:per (?:station|day|camera|hour|week|trap)|count|number|by period|detection history|how many)\b/.test(positive)&&/\bstation by period\b/.test(d.output)){lift+=65;propose=true;}
 if(d.tool&&/\b(?:stereo|left and right)\b/.test(d.input)&&/\b(?:one|single|monocular)\b(?: \w+){0,3} (?:image|photograph|video|photo|camera|view)\b/.test(positive)&&!/\b(?:stereo|calibrated pair)\b/.test(positive))exclude('This operation needs both views of a calibrated stereo pair.');
 if(d.tool&&/\b(?:stereo|left and right)\b/.test(d.input)&&/\b(?:fish|head to tail)\b/.test(d.input+' '+d.output)&&!/\b(?:fish\w*|stereo|pairs? of videos?|two cameras?|camera pair)\b/.test(positive))exclude('This operation requires calibrated stereo views of fish.');
 if(d.tool&&/\b(?:marine taxa|marine species)\b/.test(d.input)&&/\b(?:fern\w*|terrestrial|forest|birds?|moths?|trees?|mammals?|insects?|freshwater|grassland|desert)\b/.test(positive)&&!/\b(?:marine|ocean|sea species|coastal)\b/.test(positive))cautionOnly('Check the taxonomic scope. This record focuses on marine organisms.');
 if(d.tool&&a.has('segment')&&m.has('imagery')&&/\b(?:canopy height|elevation raster|height model)\b/.test(d.input)&&!/\b(?:canopy height|height (?:model|raster)|treetop points?|elevation|lidar)\b/.test(positive))exclude('This method needs a height model and treetop positions, which are separate from an RGB image.');
 if(d.tool&&a.has('segment')&&m.has('imagery')&&/\b(?:tree\w*|forest|crown\w*)\b/.test(positive)&&/\b(?:boxes|rectangles)\b/.test(d.output)&&/\btree crown\w*\b/.test(d.output)){lift+=33;propose=true;}
 if(d.tool&&d.m.has('movie')&&m.has('movie')&&/\b(?:animals?|fish|flies|larvae|insects?|zebrafish)\b/.test(positive)&&/\b(?:track\w*|paths?|trajector\w*|positions?)\b/.test(positive)&&/\bper animal\b/.test(d.output)&&!/\b(?:head|tail|body parts?|keypoints?)\b/.test(positive)){lift+=46;propose=true;}
 if(d.tool&&m.has('micro')&&d.m.has('micro')&&/\bstomat\w*\b/.test(positive)&&/\bstomat\w*\b/.test(d.output)&&any(a,'measure segment')){lift+=82;propose=true;}
 if(d.model&&q.embed&&m.has('movie')&&!q.m.has('audio')&&!d.m.has('movie')&&!q.multi&&!any(m,'micro tissue photo'))cautionOnly('The question describes video. A still-image encoder does not establish a clip-level representation.');
 if(d.model&&q.embed&&m.has('audio')&&!m.has('movie')&&d.m.has('movie')&&!/\b(?:waveform|audio|sound\w*|bioacoustic\w*)\b/.test(d.input))exclude('The checkpoint encodes visual frames. An audio clip is a different input.');
 if(d.model&&q.embed&&m.has('micro')&&d.m.has('micro')&&q.plant&&!/\b(?:plant\w*|chloroplast\w*|arabidopsis)\b/.test(d.input+' '+tokenize(d.limit))&&!/\b(?:plant\w*|leaf)\b/.test(d.inTerms)&&!/\b(?:fluorescen\w*|bright ?field|confocal)\b/.test(d.input))cautionOnly('Transfer to this plant imaging modality needs specific evidence.');
 if(d.model&&q.embed&&m.has('imagery')&&c.chip&&/\b(?:pixel|patch tokens|one vector per pixel)\b/.test(d.output)&&!/\b(?:whole|global|pooled|chip|tile vector)\b/.test(d.output))cautionOnly('Pixel or patch features do not directly supply one representation per scene.');
 if(d.model&&q.embed&&/\b(?:patch embeddings?|tile embeddings?|precomputed features?)\b/.test(d.input)&&!m.has('features')&&!/\b(?:i have|already|existing) (?:\w+ ){0,3}(?:tile|patch) (?:vectors?|embeddings?|features?)\b/.test(positive)&&!/\b(?:raw patches|tile images|raw tiles)\b/.test(d.input))cautionOnly('This record expects existing patch features. A separate encoder must produce them from images.');
 const level=d.output;
 if(q.a.has('richness')&&d.tool&&/\b(?:sites?|sampling units?)\b/.test(d.output)&&/\b(?:individuals?|individual based|species counts?)\b/.test(positive)&&!/\b(?:individuals?|abundances?)\b/.test(d.output))exclude('This record counts sites or visits. The comparison asks for numbers of individuals.');
 if(/\b(?:markers?|marker genes?|cluster markers?)\b/.test(positive)&&/\b(?:ids?|symbols?|names?|table|lists?)\b/.test(positive)&&!/\b(?:h5ad|anndata|count matri\w*|expression (?:data|matri\w*)|umi)\b/.test(positive)){
   if(/\b(?:count\w*|umi|expression|single cell|cell by gene|anndata)\b/.test(d.input)&&!/\bmarkers?\b/.test(d.input))exclude('The starting point is a list of markers. This record calls for a cell-level matrix.');
   if(/\b(?:marker genes?|gene markers?|gene symbols?|marker lists?|marker sets?|marker gene lists?|lists? of markers?|cluster markers?|genes? per cluster)\b/.test(d.input)&&/\b(?:cell type|cell labels?|annotation)\b/.test(d.output)){lift+=76;propose=true;}
 }
 if(/\b(?:fastq|bam files?|raw reads?)\b/.test(positive)&&!/\b(?:count matri\w*|counts? tables?|tabulated)\b/.test(positive)&&/\b(?:expression matrix|counts? (?:matrix|tables?)|table with)\b/.test(d.input))exclude('This record needs a prepared table. The question starts with raw files.');
 if(any(d.m,'cells expr')&&q.embed&&subject.has('protein')&&!any(subject,'cells expr')&&!/\b(?:amino acids?|protein sequences?)\b/.test(d.input))exclude('This record expects expression measurements. Check the sequence requirement.');
 if(q.embed&&d.model&&d.m.has('protein')&&/\b(?:genomic order|genomic position|genomic context|ordered proteome)\b/.test(d.input)&&!/\b(?:genomic|order|genome|context|proteome)\b/.test(positive))cautionOnly('Check the input order. This record requires genomic context.');
 if(modelMatch){
   if(c.pooled&&!c.residue){
    if(/\b(?:mean pooled|pooled|sentence|global|whole|per (?:protein|sequence)|protein level|sequence level|sequence (?:embeddings?|vectors?)|protein (?:embeddings?|vectors?)|per peptide)\b/.test(level))lift+=39;
    else if(/\b(?:residues?|tokens?|per position|amino acid)\b/.test(level))cautionOnly('Check the pooling step. A feature for every position differs from a sequence vector.');
   }
   if(c.residue){
    if(/\b(?:residue|residues|tokens?|per (?:base|position)|nucleotide level|base level|amino acids?|position wise)\b/.test(level))lift+=41;
    else if(/\b(?:pooled|protein level|sequence level|whole|global)\b/.test(level))exclude('This record lists a pooled output. The requested positions need separate features.');
    else cautionOnly('The required per-position output is not documented here.');
   }
   if(c.slide){
    if(/\b(?:slide|wsi|whole slide)\b/.test(level.split(/\b(?:for|used|to support)\b/)[0]))lift+=46;
    else if(/\b(?:patch\w*|tiles?)\b/.test(level+' '+d.input))exclude('Patch features are different from a whole-slide representation.');
   }else if(c.tile){
    if(/\b(?:patch\w*|tiles?)\b/.test(level))lift+=26;
    else if(/\bslide\b/.test(level))cautionOnly('A whole-slide summary does not establish a separate vector for each tile.');
   }
   if(c.chip){
    if(/\b(?:image vector|image embedding|tile vector|per (?:image|clip|photograph|field|chip|tile|recording)|global|pooled|whole image)\b/.test(level))lift+=27;
    else if(/\b(?:per pixel|subpatch|patches|patch|per window|time step|per frame|each window|each audio window)\b/.test(level))cautionOnly('Check whether separate local features can be combined at the required level.');
   }
   if(q.multi&&d.paired)lift+=29;
   if(d.add)lift+=9;
   lift+=35;
   const explicitRepresentation=/\b(?:embeddings?|feature vectors?|representations?)\b/.test(d.output);
   if(!d.limit&&!d.task&&!explicitRepresentation)lift-=14;
   if(c.pooled&&/\b(?:pooled|sequence level|sequence embeddings?|per sequence)\b/.test(d.output))lift+=32;
   if(c.residue&&/\b(?:per residue|residue embeddings?|tokens?|per nucleotide|nucleotide level|base level)\b/.test(d.output))lift+=26;
   if(q.embed&&!d.add&&!d.limit&&explicitRepresentation&&suitable&&(!c.pooled&&!c.residue||lift>=64))propose=true;
   else propose=!!(d.limit||d.task||d.add)&&!hold;
 }
 const survey=a.has('richness')||/\b(?:rarefy|rarefaction|species richness|equal effort|rarefrac\w*)\b/.test(positive);
 const byIndividual=survey&&/\b(?:individuals?|individual based|number of organisms|counts? of each species|species counts?|abundance|counts? per species|specimens?)\b/.test(positive);
 const byIncidence=survey&&/\b(?:incidence|presence|absence|surveys?|visits?|repeated visits?|sampling effort|checklists?|sample based)\b/.test(positive)&&!byIndividual;
 if(survey&&byIndividual&&d.tool&&d.m.has('survey')&&/\b(?:raref\w*|same number|common sample size)\b/.test(positive)&&!/\b(?:raref\w*|expected number of species|subsampl\w*|sampling size)\b/.test(d.output+' '+tokenize(d.task)))exclude('The task compares richness at a fixed individual count. This operation describes a different summary.');
 const effort=/\b(?:incidence|visits?|repeated surveys?|sampling units?)\b/.test(d.input);
 const abund=/\b(?:abundance|abundances|individuals?|counts? (?:of |by |per )?species|organisms?)\b/.test(d.input);
 if(survey&&d.tool&&/\b(?:species|communities|community)\b/.test(d.input)&&/\b(?:richness|expected number of species|species accumulation|rarefaction|diversity)\b/.test(d.output)){
   if(byIncidence&&abund&&!effort||byIndividual&&effort&&!abund)exclude('Counts of individuals and incidences across visits use different sampling units.');
   else if(byIncidence&&effort||byIndividual&&abund||!byIncidence&&!byIndividual){
    lift+=37;if(/\b(?:curve\w*|plot|graph)\b/.test(positive)&&/\b(?:curves?|graph\w*|plot)\b/.test(d.output))lift+=29;
    propose=true;
   }
 }
 const wantsTable=any(a,'join clean stats shape plot change')||/\b(?:select|choose|sort|rename|keep|retain|remove|exclude|duplicate|subset|filter|total|aggregate|tally|count (?:how many|the number)|wide format|separate columns?|split|sample mean|summary|columns? into|by group|combine by|drop|replace|units?)\b/.test(q.aim);
 if(isTableTask&&(!wantsTable&&bio||q.embed&&!any(a,'join clean shape')||c.expression&&!any(a,'join clean shape plot')||q.missing))exclude('A general table operation does not establish this specific analysis.');
 if(isTableTask&&bio&&!any(m,'tables features')&&!(a.has('plot')&&any(a,'stats cluster')))cautionOnly('Confirm that the input is already a table with the necessary fields.');
 if(d.tool&&q.embed&&d.m.has('audio')&&!outputs.some(k=>k!=='embed')&&!q.already)cautionOnly('This record supports an audio operation. A pretrained feature model is a separate requirement.');
 if(a.has('change')&&q.dest&&d.tool&&!toFile&&!outputs.some(k=>k!=='change')&&!fromFile)cautionOnly('The requested output format is not established by this record.');
 if(q.dest&&fromFile&&!toFile&&d.model&&!requested&&!a.has('classify'))exclude('Reading the source format does not establish export to the requested format.');
 if(q.dest&&toFile&&src>0&&(!q.formats.size||fromFile)){
   lift+=40+(fromFile?45:0);
   if(d.tool)propose=true;
 }
 if(fromFile&&q.formats.size&&dst)lift+=19;
 if(d.model&&q.frozen&&!q.embed&&!any(a,'segment classify track')&&!suitable&&subject.size)exclude('Input type differs from the requested model application.');
 if(q.already&&d.tool&&d.m.has('features')&&any(a,'plot cluster similar')&&dst){lift+=39;propose=true;}
 if(d.tool&&a.has('expression')&&d.a.has('expression')&&suitable){lift+=58;propose=true;}
 if(d.tool&&m.has('tables')&&a.has('shape')&&d.a.has('shape')&&d.m.has('tables')){
    const narrow=/\b(?:one row (?:for|per)|long format|tidy|across columns|columns? (?:into|to) rows?|long table|stack columns?)\b/.test(q.aim);
    const wide=/\b(?:one column (?:for|per)|wide format|spread out|rows? (?:into|to) columns?|side by side|wide table)\b/.test(q.aim);
    const longer=/\b(?:long|longer)\b/.test(d.output);
    const wider=/\b(?:wide|wider)\b/.test(d.output);
    if(wide&&longer&&!narrow||narrow&&wider&&!wide)exclude('This reshapes the table in the other direction.');
    if(narrow&&longer||wide&&wider)lift+=67;
 }
 if(d.tool&&c.units&&q.image&&/\b(?:calibrat\w*|scale bar|physical units?)\b/.test(d.output)&&d.m.has('image')){lift+=34;propose=true;}
 if(d.tool&&c.units&&!q.image&&/\bunits?\b/.test(d.output)&&/\b(?:convert\w*|mixed|millimet\w*|metric|centimet\w*)\b/.test(positive)&&!any(d.m,'survey micro image')){lift+=36;propose=true;}
 if(!q.embed&&a.has('segment')&&d.a.has('segment')&&suitable&&/\b(?:masks?|segmentation)\b/.test(d.output)){lift+=42;propose=true;}
 if(!q.embed&&a.has('classify')&&d.a.has('classify')&&suitable&&/\b(?:cell type|cell labels)\b/.test(d.output)&&/\b(?:cell types?|labels?)\b/.test(positive)){lift+=39;propose=true;}
 if(d.tool&&/\b(?:fastq|fasta)\b/.test(positive)&&/\b(?:fasta|fastq)\b/.test(d.input)&&/\b(?:quality control|quality checks?|qc|length|summary|stats|statistics|file counts?)\b/.test(positive)&&/\b(?:length|summary|quality|report)\b/.test(d.output)){
   lift+=43;propose=/\b(?:length|stats|summary|statistics|count sequences|number of sequences)\b/.test(positive);
 }
 if(/\b(?:csv|tables?|spreadsheets?|lengths?|weights?|measurements?|measurements by)\b/.test(positive)&&!q.image&&d.tool&&d.m.has('image')&&!any(d.m,'survey points tables')&&!m.has('document'))cautionOnly('Check that the starting material is an image. An existing measurement table is a different input.');
 if(d.tool&&m.has('tables')&&a.has('plot')&&!a.has('survival')&&/\b(?:distribution|boxplot|box plot|compare (?:distributions?|groups?|categories))\b/.test(positive)&&/\b(?:box and whisker|box plot|boxplot|empirical cumulative distribution)\b/.test(d.output)&&!any(m,'network survey')){
    lift+=35;propose=true;
 }
 if(d.tool&&m.has('spectrum')&&a.has('change')&&fromFile&&/\b(?:mgf|mass spec\w*|mzml|mzxml)\b/.test(d.output)){
    lift+=37;propose=true;
 }
 if(d.tool&&src){
   if(m.has('points')&&d.m.has('points')&&a.has('map')&&/\b(?:points?|geojson|feature collection)\b/.test(d.output)&&/\b(?:points?|geojson)\b/.test(q.aim)){
      if(toFile)lift+=46;
      if(fromFile||m.has('tables')&&/\b(?:table|csv|coordinates? columns?)\b/.test(d.input))lift+=49;
      if(toFile||fromFile||m.has('tables')&&d.m.has('tables'))propose=true;
   }
   if(a.has('plot')&&m.has('network')&&d.m.has('network')&&/\b(?:plot|diagram|visual\w*)\b/.test(d.output)){lift+=55;propose=true;}
   if(m.has('photo')&&d.m.has('photo')&&/\b(?:contact sheets?|montage|thumbnail grid|photo grid|thumbnail sheets?)\b/.test(q.aim)&&/\b(?:thumbnail|contact sheet|montage)\b/.test(d.output)){lift+=50;propose=true;}
   if(m.has('photo')&&d.m.has('photo')&&m.has('times')&&/\b(?:times?|date|time stamps?|timestamps?)\b/.test(d.output)&&/\b(?:embedded|metadata|tags?|exif)\b/.test(d.input)){lift+=38;propose=true;}
 }
 if(src&&dst){
   lift+=Math.min(16,src*5)+Math.min(26,dst*9)+(compatible?8:0)+(decisive?8:0)+(matchFirst?6:0);
   if(d.tool&&!isTableTask&&compatible&&decisive&&d.add&&(!q.embed||q.already)&&(!subject.size||suitable)&&outputs.some(k=>!genericOut.has(k)&&k!=='track'&&k!=='segment'&&k!=='duration'&&k!=='survival'))propose=true;
 }
 if(q.embed&&d.tool&&!q.already&&!outputs.some(k=>k!=='embed'&&k!=='similar'))exclude('The requested output is a model representation. This operation alone does not provide it.');
 if(d.tool&&/\b(?:earliest|latest|first date|latest date|first observation|minimum|maximum)\b/.test(positive)&&m.has('tables')&&/\b(?:each group|grouping column)\b/.test(d.input)&&/\b(?:one row per group|summary for each|statistic per group)\b/.test(d.output)&&/\b(?:mean|count|median)\b/.test(d.output)){
   lift+=53;propose=true;
 }
 if(q.missing||c.genericCount&&isTableTask)propose=false;
 if(d.model&&m.has('imagery')&&d.m.has('imagery')&&/\bmultispectral\b/.test(positive)&&!/\b(?:multispectral|bands?|sentinel|landsat|channels?)\b/.test(d.input))cautionOnly('Check the available bands against the recorded input. The requested multispectral format is not confirmed.');
 if(q.embed&&m.has('micro')&&d.m.has('micro')&&/\b(?:fields?|images?|microscop\w*)\b/.test(positive)&&/\b(?:fluorescen\w*|cell painting|field of view|channels?)\b/.test(d.input))lift+=23;
 if(hold)lift*=.2;
 if(ban)lift=0;
 return {ban,hold,caution,lift,propose:propose&&!hold&&!ban,inputs,outputs,modelMatch,suitable,src,dst,compatible,decisive};
}

// A name inside a sentence needs evidence of naming, especially for acronyms
// that double as everyday words. A standalone exact lookup always works.
// Compare proposed product names against lowercase language in the catalogue.
// A collision requires deliberate capitalization or an explicit lookup phrase.
function ordinaryLanguage(records){
 const df=new Map();
 for(const r of records){
   const terms=new Set(['given','produces','uses','description'].flatMap(f=>String(r[f]||'').match(/\b[a-z]{2,32}\b/g)||[]));
   for(const t of terms)df.set(t,(df.get(t)||0)+1);
 }
 return new Set([...df].filter(([,n])=>n>=2).map(([k])=>k));
}
function nameKeys(r,common){
 const head=r.name.split(/\s*(?:·|\(|:|\/)\s*/)[0];
 const brand=head.split(/\s/)[0];
 const labels=[r.id,r.name,head,(/[a-z][A-Z]/.test(brand)?brand:''),...(r.aliases||[])].filter(x=>typeof x==='string'&&x.trim().length>=3);
 return labels.map(x=>{const key=tokenize(x);return [key,x,common?.has(key)||false];}).filter(([k,x])=>k.length>=3&&k.split(' ').length<=7&&(x===r.id||/[0-9]|[a-z][A-Z]|[_.:@/-]|^[A-Z]{3,}$/.test(x)||x===r.name||x===head));
}
function mentions(query,raw,keys){
 const orig=' '+String(query).replace(/[^a-zA-Z0-9]+/g,' ').trim()+' ';
 const padded=' '+raw+' ';
 return keys.some(([k,x,ambiguous])=>{
    let at=padded.indexOf(' '+k+' ');if(at<0)return false;
    const before=padded.slice(0,at),after=padded.slice(at+k.length+2);
    const asked=/\b(?:called|named|using|with the tool|about|install|review|versus|vs|compare|run|try|package|software|library|program|app|look up|model called)$/.test(before.trim())||/^(?:model|agent|software|package|library|tool|assistant|version|tutorial|manual|cli|vs|versus|documentation|paper|repo|repository|by|from the)(?:\s|$)/.test(after);
    const conspicuous=/[a-z][A-Z]|[0-9]/.test(x)||k.includes(' ')&&x.length>=6&&/[A-Z]/.test(x);
    const acronym=/^[A-Z]{3,}$/.test(x);
    // Data containers are often capitalized like product names.
    const container=/^(?:anndata|h5ad|csv|excel|xlsx|seurat|fastq|fasta|vcf|geojson|newick|pdf|tiff|geotiff|netcdf|zarr|mzml|pdb|smiles|gff3?|hdf5|bed|bam|tsv|bibtex)$/.test(k);
    if(container&&!asked)return false;
    if(ambiguous){
      const lookup=/\b(?:called|named|with the tool|install|package|software|library|program|app|look up|model called|tool called)$/.test(before.trim())||/^(?:software|package|library|tool|assistant|version|tutorial|manual|cli|documentation|repo|repository)(?:\s|$)/.test(after);
      const branded=orig.includes(' '+x+' ')&&(/[a-z][A-Z]/.test(x)||acronym&&asked);
      return lookup||branded;
    }
    const deliberate=/\b(?:(?:should|could|can|may|would|do) (?:i|we) (?:use|try|run)|planning to use|want to use)$/.test(before.trim())&&orig.includes(' '+x+' ')&&/^[A-Z]/.test(x);
    return deliberate||asked||conspicuous||acronym&&orig.includes(' '+x+' ')&&!/^(?:sample|state|coral|agent|time|labels?|features?|atlas|model|path|probe|space|align|genes?|cells?|scan|table|tissue|plant|count|base|phase|data|plots?|chart)$/.test(k);
 });
}
function facets(info,filters){
 return (!filters.material||info.fm.has(filters.material))&&(!filters.goal||info.fa.has(filters.goal));
}
function notices(q,axes=labels){
 const names=(a,b,labels)=>[...new Set([...a,...b])].map(k=>labels[k]).filter(Boolean);
 return {materials:names(q.m,q.axes.m,axes.material),goals:names(q.a,q.axes.a,axes.goal),details:q.details,dest:q.dest};
}
// An explicit request for evidence deserves a targeted check. These are
// conservative prompts and excerpt categories. They are never conclusions.
const checks={
 prerequisite:{label:'Prerequisites',ask:'What supporting information is already available?',re:/\b(?:prerequisites?|what (?:else|metadata) (?:do i|would i|is)|additional (?:files?|metadata|measurements?) (?:required|needed))\b/i},
 uncertainty:{label:'Uncertainty',ask:'Which uncertainty measure do you need, and for what estimate?',re:/\b(?:confidence (?:intervals?|bands?|bounds?|limits?)|credible intervals?|uncertaint(?:y|ies)|prediction intervals?|standard errors?|error bars?|(?:95|99)\s*%?\s*c\.?i\.?s?)\b/i},
 identity:{label:'Identifiers',ask:'What must be linked back to each result?',re:/\b(?:keyed by|linked (?:back )?to (?:the |my )?(?:original )?(?:files?|records?|samples?|ids?|identifiers?)|match (?:them|it|these|each|the results?) back|(?:keep|retain|retaining|keeps|preserv\w*|carry|include|with|alongside) (?:the |my |their |its |original |sample |slide |source |record |input |file |sequence |fasta |compound |unique |each |same ){0,5}(?:file ?names?|ids?|identifiers?|accessions?))\b/i},
 level:{label:'Result per item',ask:'Should there be one result per item or a result for each smaller part?',re:/\b(?:(?:patch|tile|token|gene|spot|residue|sequence|slide|clip|cell|image|sample|protein|object|nucleus|well|plate|peptide|section|transcript|spectrum)[ -]level (?:vectors?|embeddings?|representations?|features?)|(?:embedding|vector|representation|descriptor)s? (?:per|for (?:each|every)) [a-z0-9-]+|(?:one|single) (?:fixed[- ]length |feature )?(?:embedding|vector|representation|descriptor) (?:for|per)|(?:per|for each)[ -](?:cell|image|patch|tile|record|slide|clip|sequence|sample|gene|spot|protein|nucleus|peptide|transcript|spectrum|well|plate) (?:feature )?(?:embeddings?|vectors?))\b/i}
};
function checksFor(text){
 return Object.entries(checks).flatMap(([field,rule])=>{
    const hit=String(text||'').match(rule.re);
    return hit?[{field,label:rule.label,need:hit[0],ask:rule.ask}]:[];
 });
}
// An array containing several tile vectors does not establish one slide vector.
// These are linguistic cues about representations. They are never a source.
const unitNames={
    cell:'cells?',nucleus:'nuclei|nucleus',gene:'genes?',spot:'spots?',sample:'samples?',donor:'donors?',specimen:'specimens?',
    transcript:'transcripts?',peptide:'peptides?',band:'bands?',channel:'channels?',section:'sections?',
    tile:'tiles?',patch:'patch(?:es)?',crop:'crops?',slide:'slides?|wsi[s]?',image:'images?|photos?|photographs?',
    field:'fields?(?: of view)?|fovs?',pixel:'pixels?',object:'objects?',frame:'frames?',video:'videos?',
    clip:'clips?',recording:'recordings?|audio files?|sound files?',window:'windows?',segment:'segments?',
    residue:'residues?|amino acids?',base:'bases?|nucleotides?',token:'tokens?',sequence:'sequences?|fasta (?:entries|entry|records?)',
    protein:'proteins?',chain:'chains?',molecule:'molecules?|compounds?',spectrum:'spectrum|spectra',
    paper:'papers?|articles?|publications?',abstract:'abstracts?',report:'reports?',document:'documents?',text:'texts?',
    region:'regions?|rois?',well:'wells?',plate:'plates?',colony:'colon(?:y|ies)',series:'time series|series','point cloud':'(?:3d )?point clouds?',point:'points?',scan:'(?:3d )?scans?',scene:'scenes?',location:'locations?|sites?',track:'tracks?',animal:'animals?',record:'records?',file:'files?'
};
const unitPattern=Object.values(unitNames).join('|');
const unitPatterns=Object.entries(unitNames).map(([id,word])=>[id,new RegExp('^(?:'+word+')$','i')]);
const unitKey=word=>unitPatterns.find(([id,rx])=>rx.test(word))?.[0];
const vectorWord='(?:embedding|vector|representation|descriptor|feature vector)s?';
const qty='(?:(?:a|an|the|my|our|each of|each|every|whole|entire|individual|retained|original|input|full|source|single|complete|full length|h e|scanned|sound|animal|tissue|plant|[0-9]+ (?:s|sec|second|minute)s?|fixed length|pooled|global|audio|feature|biological|histology|microscopy|protein|gene|rna|dna|histological) ){0,5}';
const pairedUnits=new RegExp('\\b('+unitPattern+') (?:and |or )?('+unitPattern+') (?:level )?'+vectorWord+'\\b','g');
const unitRx=[
 new RegExp('\\b'+vectorWord+' (?:per|for|representing|corresponding to|for each|of) '+qty+'('+unitPattern+')\\b','g'),
 new RegExp('\\b(?:per |for each |each |whole |global |one |single |entire )?('+unitPattern+') (?:level |wise |pooled |feature |image level )?'+vectorWord+'\\b','g'),
 new RegExp('\\b(?:one|single) (?:[0-9]+ (?:value |number |dimensional |d )?)?(?:vector|embedding|representation) (?:of (?:unit |fixed )?length )?(?:for |per )'+qty+'('+unitPattern+')\\b','g')
];
function representationUnits(text){
 const t=tokenize(text).replace(/\b([a-z]+) level (?:cls |histopathology |histological |microscopy |protein |dna |rna |contextual |language |sequence |vision |image |pretrained |deep |feature ){1,4}(?=(?:vectors?|embeddings?|representations?|descriptors?)\b)/g,'$1 level ').replace(/\b(?:microscopy |image )fields?(?: of view)?\b/g,'field').replace(/\b(?:microscopy |image )crops?\b/g,'crop').replace(/\b\d+ value summary (?:for|per)\b/g,'vector per').replace(/\b\d+ values per\b/g,'vector per');
 const found=new Set();
 if(!/\b(?:embedding|vector|representation|descriptor)s?\b/.test(t))return found;
 for(const hit of t.matchAll(new RegExp('\\b'+vectorWord+' (?:at|at the|per) (?:each |the |whole )?('+unitPattern+') (?:crop )?level\\b','g'))){
    const val=unitKey(hit[1]);if(val)found.add(val);
 }
 for(const hit of t.matchAll(pairedUnits)){
    if(/\b(?:and|or)\b/.test(hit[0])||String(text).includes('/')){found.add(unitKey(hit[1]));found.add(unitKey(hit[2]));}
 }
 for(const [n,rule] of [unitRx[0],unitRx[2],unitRx[1]].entries()){
   if(n===2&&found.size)break;
   for(const hit of t.matchAll(rule)){
     const left=t.slice(Math.max(0,hit.index-48),hit.index);
     if(/\b(?:no|never|not|without|rather than|instead of|does not (?:return|give|produce|output)) (?:a |an |one |single |any |new |another |original |whole |per ){0,3}$/.test(left))continue;
     const key=unitKey(hit[1]);
     if(key)found.add(key);
   }
 }
 return found;
}
function requiredUnits(text){
 const chunks=tokenize(text).split(/\b(?:i want|we want|and want|want to|i need|we need|and need|need to|return|give me|looking for|turn \w+ into|my goal is|aim is|would like|need|produce|obtain|generate|extract|get|output should be)\b/);
 const useful=chunks.slice(1).filter(part=>representationUnits(part).size);
 if(useful.length)return new Set(useful.flatMap(x=>[...representationUnits(x)]));
 if(chunks.length>1&&/\b(?:have|got|using|start|already|available|input)\b/.test(chunks[0]))return new Set();
 return representationUnits(text);
}

// File direction matters. "My results are in CSV" should not require a
// CSV export. Keep the clue only when the requested result names the format.
function resultText(text){
 const raw=tokenize(text);
 const want=/\b(?:and i want|i want|we want|and want|want to|i need|we need|and need|need to|return|give me|looking for|my goal is|aim is|would like|need|produce|obtain|generate|extract|get|output should be|i d like|we d like|i want to|can i|how can|what can|which tool|i m trying to)\b/;
 const match=raw.match(want);
 if(match)return raw.slice(match.index+match[0].length).trim();
 return raw.replace(/^(?:we |i )?(?:have|got|using|start with|given|my|our|input)\b.*?\b(?:and |to |then )?(?=(?:can|how|plot|export|convert|format|write|save|create|make|calculate|classify|compare|give|draw|report|assess|estimate|summari[sz]e|find|identify|measure)\b)/,'');
}
function requestedFormat(text,format){
 const t=tokenize(text);
 const term='\\b(?:'+format+')\\b';
 const marker='(?:into|as|to|in|save|export|extract|convert to|write|output|produce|generate|return|provide|make|create|deliver|need|want|give me)';
 const rx=new RegExp('\\b('+marker+') (?:me |the |a |an |one |single |my |new |valid |plain |tidy |separate |text |standard |formatted ){0,5}'+term,'g');
 for(const hit of t.matchAll(rx)){
    const before=t.slice(0,hit.index).split(/\b(?:and|then|but|so that)\b/).pop().trim();
    if(/^(?:in|as|to)$/.test(hit[1])){
       const explicit=/\b(?:give|save|export|convert|output|produce|return|deliver|write|report|obtain|get|generate|want|need|result|results|returned|converted|output|summarize)\b/.test(before);
       const input=/\b(?:from|using|read|load|open|import|available|currently|have|got|input|start with|provided|supply|given|stored|comes?)\b/.test(before);
       if(input&&!explicit)continue;
       if(input&&/\b(?:from|using|read|load|import|input|start with|provided|given) (?:\w+ ){0,4}\w+$/.test(before)&&!/^(?:into|to)$/.test(hit[1]))continue;
       if(!explicit&&hit[1]==='in'&&/\b(?:file|records?|table|observations?|metadata|measurements?|data)\b/.test(before))continue;
    }
    const after=t.slice(hit.index+hit[0].length).trim();
    if(/^(?:need|want)$/.test(hit[1])&&/^(?:reader|parser|viewer|import\w*|to |data to|file (?:to |as input))/.test(after))continue;
    return true;
 }
 return false;
}
const expertise=[
 ['spatial transcriptomics',/\b(?:spatial(?:ly)? (?:resolved )?(?:transcript\w*|rna|expression|profiles?|omics|cells?)|visium|xenium|merfish|cosmx|seqfish|spatialcorpus)\b/],
 ['chromatin accessibility',/\b(?:chromatin accessibility|atac(?:seq)?|scatac(?:seq)?|single cell atac)\b/],
 ['single-cell expression',/\b(?:single cell (?:rna|gene|express\w*|transcript\w*)|scrna(?:seq)?|cell by gene)\b/],
 ['protein sequences',/\b(?:amino acid sequences?|protein (?:sequences?|language)|protein databases?|uniref\w*)\b/],
 ['audio',/\b(?:audio|sounds?|acoustic\w*|vocalizations?|bird song|birdsong)\b/],
 ['microscopy',/\b(?:microscopy|micrographs?|cell painting|fluorescen\w* imaging)\b/],
 ['tissue slides',/\b(?:histolog\w*|h e|histopath\w*|whole slide|wsi)\b/],
 ['plant data',/\b(?:plants?|plant genomes?|flowering plants?|grasses|crops?|plantae)\b/]
];
function trainingNeeds(text){
 const t=tokenize(text);
 const clause=t.match(/\b(?:(?:pre ?trained|pre ?training|trained|training)(?: data| set| corpus)? (?:on|using|from|included|includes|including|with|containing|that includes|that included)|(?:seen|included|including) (?:in |during )?pre ?training (?:on )?) (.{3,130})/);
 if(!clause)return [];
 return expertise.filter(([,rx])=>rx.test(clause[1].split(/\b(?:that can|to (?:create|give|output|generate|build|get|embed|find)|and (?:can|returns?|provides?|produces?|gives?)|so i|which (?:can|will)|for my|to use)\b/)[0]));
}
function trainingEvidence(lines,rx){
 return lines.filter(Boolean).flatMap(v=>v.split(/[.!?;]\s+/)).some(s=>{
   const line=tokenize(s);
   if(/\b(?:not|no|never|without|only evaluated|unknown|fine tuned only)\b/.test(line))return false;
   const hit=line.match(/\b(?:pre ?train\w*|train(?:ed|ing)|training corpus)\b/);
   if(!hit)return false;
   return rx.test(line.slice(Math.max(0,hit.index-64),hit.index+185).split(/\b(?:whereas|applied to|evaluated on|tested on|fine tuned on|adapted to|applied on)\b/)[0]);
 });
}
function specificData(q){
 const t=q.positive;
 if(q.axes.m.has('reads')&&!/\b(?:count (?:matrix|table)|sample sheet|expression (?:data|values?|tables?)|counts? from|and (?:a |an )?(?:rna seq )?(?:count|expression))\b/.test(t)){
    for(const k of ['expr','bulk']){q.m.delete(k);q.axes.m.delete(k);q.subject.delete(k);}
    if(/\b(?:quality|qc|adapter|contamination)\w*\b/.test(t))q.axes.a.add('qc');
 }
 if(q.axes.m.has('flow')&&!/\b(?:images?|imag(?:e|ing) flow|imaging|micrographs?|microscopy|microscope|spatial images?)\b/.test(t)){
    for(const k of ['micro','image']){q.m.delete(k);q.axes.m.delete(k);q.subject.delete(k);}
 }
 if(/\b(?:big ?wig|bed ?graph|coverage tracks?|tss|genomic tracks?|signal tracks?|transcription start sites?)\b/.test(t)){
    q.axes.m.add('ranges');
    for(const k of ['track','tracks']){q.m.delete(k);q.axes.m.delete(k);q.a.delete(k);q.axes.a.delete(k);}
    if(/\b(?:row per (?:site|region|gene)|signal around|heatmap|heat map)\b/.test(t)&&!/\b(?:pivot|long table|widen|reshape)\b/.test(t)){
       q.a.delete('shape');q.axes.a.delete('shape');
    }
 }
 if(/\b(?:atac seq|scatac|scatacseq|cell by peak|peak by cell|chromatin accessibility)\b/.test(t))q.axes.m.add('ranges');
 const sequences=/\b(?:rna|mrna|dna|transcripts?) sequences?\b/.test(t)||/\b(?:transcript(?:s|ome)?|mrna)\b/.test(t)&&/\b(?:rna|fasta|splicing|seq|nucleotide|transcripts? embeddings?)\b/.test(t);
 if(sequences&&!/\b(?:reports?|written|free text|interviews?|audio|captions?|handwritten|spoken|documents?|manuals?|pdfs?)\b/.test(t)){
    q.m.delete('document');q.axes.m.delete('document');q.subject.delete('document');
    if(/\b(?:rna|mrna|transcript sequences?)\b/.test(t)&&!q.m.has('cells')&&!q.m.has('bulk')){
       q.m.add('rna');q.subject.add('rna');
    }
 }
 if(/\b(?:pdb|mmcif|atomic coordinates?|residue coordinates?|protein (?:three dimensional |3d )?(?:structures?|coordinates?))\b/.test(t)&&
    !/\b(?:gps|latitude|longitude|field sites?|geographic|geospatial)\b/.test(t)){
    for(const k of ['points','tracks','landmarks']){q.m.delete(k);q.axes.m.delete(k);q.subject.delete(k);}
    q.m.add('structure');q.subject.add('structure');
    if(!/\b(?:maps? (?:of |over )?(?:regions?|areas?|sites?)|spatial distribution)\b/.test(t)){q.a.delete('map');q.axes.a.delete('map');}
 }
 if(q.axes.m.has('reads')&&/\b(?:shotgun|metagenom\w*|taxonomic profil\w*|paired end)\b/.test(t)){
    for(const k of ['survey','taxa']){q.m.delete(k);q.axes.m.delete(k);}
    if(!/\b(?:gene lists?|enrichment|ontology)\b/.test(t)){q.a.delete('gene');q.axes.a.delete('gene');}
    q.details.push('A tool for abundance tables may require results that have yet to be obtained from the reads.');
 }
 if(q.axes.m.has('accessibility')&&/\b(?:fragment files?|fragments? tsv|from fragments?|peak calling)\b/.test(t)){
    q.details.push('Check the starting file. A matrix of counts or a list of peaks may need to be created before this step.');
 }
 if(q.axes.m.has('ranges')&&/\b(?:peak|chromosome|chromatin|enhancer|genomic|bed|big ?wig)\b/.test(t)&&!/\b(?:latitude|longitude|geographic|gps)\b/.test(t)){
    for(const k of ['points','tracks']){q.m.delete(k);q.axes.m.delete(k);q.subject.delete(k);}
 }
 if(q.subject.has('rna')&&!/\b(?:dna|genomic|chromosome|enhancer|promoters?)\b/.test(t)){
    q.m.delete('dna');q.axes.m.delete('dna');
 }
 if(q.m.has('document')&&/\b(?:scanned|scans?|handwriting|handwritten|photocopied|printed pages?)\b/.test(t)&&!/\b(?:table|spreadsheet|workbook|dataframe|csv|excel|rows?) (?:with|of|containing|has|already)\b/.test(t)&&!/\b(?:starting|have|got|given|input|uploaded|downloaded) (?:the |my |an? |our |existing )?(?:table|workbook|spreadsheet|csv|excel)\b/.test(t)){
    q.m.delete('tables');q.axes.m.delete('tables');
 }
 if(q.axes.m.has('ranges')&&/\b(?:overlap\w*|intersect\w*)\b/.test(t)&&/\b(?:bed|genomic intervals?)\b/.test(t)){
   q.axes.a.add('join');
   if(!/\b(?:sequence|nucleotide|fasta|dna)\b/.test(t))q.m.delete('dna');
 }
 if(/\b(?:ordination|nmds|pcoa|principal coordinates)\b/.test(t)&&!/\b(?:species richness|richness|diversity|rarefaction)\b/.test(t)){
   q.a.delete('richness');q.axes.a.delete('richness');
 }
 q.training=trainingNeeds(t);
 if(q.training.length)q.details.push('Check the original training data for '+q.training.map(v=>v[0]).join(' and ')+'. Accepting this input does not establish how the model was trained.');
}

// A sequence representation is a per-protein lead when the input is a
// single protein sequence. Preserve the difference for multi-chain structures
// and sets of proteins. Pooling alone is a clue for browsing, never proof.
function unitSupported(target,reported,input){
 if(reported.has(target))return true;
 const source=tokenize(input);
 if(!/\b(?:protein|amino acid|peptide|polypeptide) sequences?\b/.test(source)||/\b(?:chains?|complex|proteomes?|alignments?|paired|concaten\w*|segments?)\b/.test(source))return false;
 return target==='protein'&&reported.has('sequence')||target==='sequence'&&reported.has('protein');
}
// Public, shared condition checks. Scope lives on an output or a clause, not on
// a whole document. Silence is never interpreted as an explicit refusal.
const fileFormats=[
 ['Newick','newick|nwk'],['CSV','csv|comma separated'],['TSV','tsv|tab separated|tab delimited'],
 ['PNG','png'],['GeoJSON','geojson'],['TEI XML','tei xml'],['plain text','plain text|txt'],
 ['XLSX','xlsx'],['JSON','json'],['SVG','svg'],['TIFF','tiff?'],['FASTA','fasta'],['BED','bed']
];
const numberedMeasures=[
 ['confidence interval',/\b(?:confidence (?:intervals?|bands?|bounds?|limits?)|(?:95|99)\s*%?\s*c\.?i\.?s?)\b/i],
 ['credible interval',/\bcredible intervals?\b/i],['prediction interval',/\bprediction intervals?\b/i],
 ['standard error',/\bstandard errors?\b/i],['error bars',/\berror bars?\b/i]
];
const namedMethods=[
 ['Pearson',/\bpearson(?:s)?\b/i],['Spearman',/\bspearman(?:s)?\b/i],['Kendall',/\bkendall(?:s)?\b/i],
 ['bootstrap',/\bbootstrap(?:ped|ping)?\b/i],['permutation',/\bpermutation\w*\b/i]
];
const privacyWarning='Keep identifying information out of searches and prompts. Running a program locally does not establish where its data, logs or prompts go. Check every service before using sensitive data.';
// A named method, starting format or coordinate system can change the
// answer even when every query shares the same broad operation.
const inferentialTests=[
 ['Welch',/\bwelch(?:s)?\b/],['Mann–Whitney',/\bmann whitney\b|\bwilcoxon rank sum\b/],
 ['paired t-test',/\bpaired (?:samples? )?t (?:tests?|statistics?|values?)\b/],['signed rank',/\b(?:wilcoxon )?signed ranks?\b/],
 ['Fisher exact',/\bfisher(?: s)? exact\b/],['chi-squared',/\bchi (?:squared?|2)\b/],
 ['log-rank',/\blog ?rank\b/],['Shapiro–Wilk',/\bshapiro wilk\b/],['Kruskal–Wallis',/\bkruskal wallis\b/],
 ['McNemar',/\bmcnemar\b/],['permutation',/\bpermutation test\b/],
 ['Pearson',/\bpearson(?:s)?\b/],['Spearman',/\bspearman(?:s)?\b/],['Kendall',/\bkendall(?:s)?\b/]
];
function reshapeTo(q){
 if(!/\b(?:tables?|reshape|spreadsheet|csv|rows?|columns?|pivot|long to wide|wide to long|data ?frame)\b/.test(q))return '';
 const longer=/\b(?:wide (?:format |table )?(?:to |into |2 )long|(?:to|into|as|need|make|in|want) (?:a |the )?(?:longer|long)(?: format| form| table)?$|(?:to|into|as|need|want) (?:a )?(?:long|longer) (?:table|format|form)|columns? (?:to|into|as) rows?)\b/.test(q);
 const wider=/\b(?:long (?:format |table )?(?:to |into |2 )wide|(?:to|into|as|need|make|in|want) (?:a |the )?(?:wider|wide)(?: format| form| table)?$|(?:to|into|as|need|want) (?:a )?(?:wide|wider) (?:table|format|form)|rows? (?:to|into|as) columns?)\b/.test(q);
 return longer===wider?'':longer?'long':'wide';
}
function requestedTests(s){
 // Ignore a negated alternative, including a named competing test.
 const denied=/\b(?:not|rather than|instead of|but not|exclude|excluding|without|no|avoid|never|other than|do not use|don t use) (?:an? |the |that |using |paired |independent |two sample |unpaired ){0,3}(?:wilcoxon (?:signed rank|rank sum)|(?:mann whitney|welch|wilcoxon|paired t|signed rank|fisher exact|chi square(?:d)?|log ?rank|shapiro wilk|kruskal wallis|mcnemar|permutation|pearson|spearman|kendall))(?: s)?(?: u)?(?: rank sum)?(?: test)?\b/g;
 return s.replace(denied,' ').replace(/\s+/g,' ').trim();
}
function qualifierPlan(q,aim,add){
 aim=requestedTests(aim);
 const shape=reshapeTo(q);
 if(shape)add('shape',shape==='long'?'Columns to rows':'Rows to columns','Verify the direction of the reshape.',{shape});
 if(/\b(?:pdfs?|documents?|papers?|articles?|pages?)\b/.test(q)&&
    /\b(?:scanned|scans?|image only|image based|page image|no (?:selectable |embedded |recognizable |recognized )?text|lacks? (?:a )?text layer|without (?:a )?(?:selectable |embedded )?text|non selectable text)\b/.test(q)&&
    !/\b(?:not (?:a )?(?:scan|scanned|image only)|has already been (?:ocr|recognized)|already (?:ran|applied|performed) ocr)\b/.test(q))
    add('scan','Image-only pages','Confirm that the input can be a scan without selectable text.');
 const testList=inferentialTests.filter(([,rx])=>rx.test(aim));
 const testsNamed=inferentialTests.filter(([,rx])=>rx.test(requestedTests(q)));
 if(testsNamed.length>1&&/\b(?:vs|versus|compared? (?:to|with)|compare|and|or|both|contrast|difference between)\b/.test(q)){
    add('comparison',testsNamed.map(([label])=>label).join(' and '),'Check which tests are needed.',{methods:testsNamed});
 }
 const source=unavailable(q).text;
 const rna=/\b(?:differential expression|gene counts?|gene expression|expression matri\w*|rna seq counts?)\b/.test(source);
 const atac=/\b(?:atac seq|atacseq|scatac\w*|differential accessibility|chromatin (?:accessibility|peaks?)|accessibility peaks?|peak counts?)\b/.test(source);
 if(rna!==atac)add('quantity',rna?'Gene expression':'Chromatin accessibility','Check what is being counted.',{rna});
 if(testList.length===1&&/\b(?:p values?|pvalues?|p value|test statistic|significance|hypothesis test|rank (?:sum )?test|statistical test|t test|u test|mann whitney|welch(?: s)? test|signed rank)\b/.test(aim)){
   const [label,rx]=testList[0],pValue=/\bp ?values?\b/.test(aim);
   add('method',label+(pValue?' p-value':label.endsWith('test')?'':' test'),'Match the reported statistic to the requested test.',{rx,pValue});
 }
 const map=/\b(?:geojson|shapefile|geometr\w*|coordinates?|projection|layers?|map|geographic|crs|referenc\w* system|epsg|reproject\w*)\b/.test(q);
 if(map){
   const ask=aim.match(/\b(?:to|into|as|in|output|target|return|written|produce|want|need) (?:an? |the |new |valid |projected |unprojected |geographic |projected coordinates? in |coordinates? in |output |horizontal |crs |epsg code |using ){0,5}(epsg ?\d{4,6}|web mercator|wgs ?84|longitude and latitude|latitude and longitude|degrees|metres|meters)\b/);
   if(ask){
     const key=ask[1].replace(/\s/g,''),geo=/^(?:wgs84|epsg4326|longitudeandlatitude|latitudeandlongitude|degrees)$/.test(key);
     const mercator=/^(?:webmercator|epsg3857)$/.test(key);
     const rx=geo?/\b(?:wgs ?84|epsg ?4326|longitude and latitude|latitude and longitude)\b/:mercator?/\b(?:web mercator|epsg ?3857)\b/:key.startsWith('epsg')?new RegExp('\\bepsg ?'+key.slice(4)+'\\b'):/\b(?:metres?|meters?)\b/;
     add('projection',ask[1].toUpperCase()+' output','Confirm the target coordinate system and units independently of the file format.',{rx,geo,mercator});
   }
 }
}

// Keep access needs for evidence checks. They are not positive search terms.
// "Without writing code" by itself is not a request for a programming assistant.
// In “without a GPU or writing code” one negation governs both constraints.
// Limit this to the two known noun phrases. Leave unrelated uses of “or” alone.
const codeTerm='(?:(?:having to |needing to )?(?:write |writing |use |using |knowing |learning )?(?:any |a |custom )?(?:code|coding|programming|scripts?|scripting))';
const gpuTerm='(?:(?:access to )?(?:a |an |any )?(?:dedicated |discrete |nvidia )?gpus?)';
const noCoding=new RegExp('\\b(?:(?:no|without|avoid|cannot|can t|don t want to|prefer not to|rather not|unable to|do not want to) '+codeTerm+'|(?:code|coding|programming) (?:free|not required)|point and click)\\b','g');
const cpuOnly=new RegExp('\\b(?:(?:no|without|lack|don t have|do not have|haven t got|can t use) '+gpuTerm+'|cpu only|only (?:a )?cpu|gpu (?:free|not available|unavailable|not required))\\b','g');
const pairedLimits=new RegExp('\\b(?:no|without) (?:'+codeTerm+' or '+gpuTerm+'|'+gpuTerm+' or '+codeTerm+')\\b','g');
function preferences(question){
 const t=tokenize(String(question||'')).replace(pairedLimits,'no coding no gpu');
 const gui=!!t.match(noCoding),cpu=!!t.match(cpuOnly);
 const core=t.replace(noCoding,' ').replace(cpuOnly,' ').replace(/\s+/g,' ').trim();
 return {gui,cpu,core:core||t};
}
function scopePlan(question){
 const text=String(question||'');
 const q=tokenize(text),aim=resultText(text),list=[];
 const add=(id,label,prompt,extra={})=>list.push({id,label,prompt,...extra});
 const prefs=preferences(question);
 if(prefs.gui)add('gui','No coding','Confirm the task can be done without writing code.');
 if(prefs.cpu)add('cpu','CPU only','Check that this step can run without a GPU.');
 qualifierPlan(q,aim,add);
 for(const [label,rx]of unavailable(q).excluded)add('excludedInput','Without '+label,'Check which starting materials the tool needs.',{rx,material:label});
 const sensitive=/\b(?:hipaa|gdpr|hospitals?|patient records?|sensitive|de identified|deidentified|pseudonymi[sz]ed|protected health|private health|clinical data)\b/.test(q)||/\b(?:identifiable|identifying|restricted|medical|anonymi[sz]ed|confidential|sensitive|personal|private|patient|clinical) (?:human |patient |clinical |research |health |personally identifiable )?(?:records?|data|information|files?|images?|notes?|identifiers?|names?)\b|\b(?:personally identifiable|protected health information|phi|pii)\b/.test(q);
 const offline=/\b(?:(?:(?:must|can|should|may|will) )?(?:never|not|cannot|can t|no|without|avoid|forbid(?:den)?|prohibit(?:ed)?|don t|doesn t) (?:any |be |ever |being |data |to |getting |the data |external |remote |cloud |online ){0,5}(?:upload\w*|sen[dt]\w*|transmit\w*|transmission|internet|cloud|network|servers?|share\w*|leav\w*|transfer\w*|external (?:services?|apis?))|(?:stay|stays|remain|remains|kept) (?:entirely |strictly )?(?:local|on (?:this |my |the )?(?:device|machine|premises|laptop|computer))|air gapped|no (?:outbound|network|external) (?:traffic|calls?|requests?|services?)|(?:strictly |completely )offline)\b/.test(q);
 if(sensitive||offline)add('privacy','Data handling','Confirm that no data, prompts or logs leave the approved environment.');
 for(const [label,syn]of fileFormats){
    if(requestedFormat(text,syn))add('format',label+' output','Look for '+label+' as a result, including the requested contents.',{rx:new RegExp('\\b(?:'+syn+')\\b')});
 }
 const artifact='(?:csvs?|tsvs?|spreadsheets?|files?|workbooks?|documents?|reports?|tables?|exports?|archives?|pdfs?|xlsx|json)';
 const words='(?:(?:single|combined|merged|joint|consolidated|output|summary|plain|text|tidy|wide|long|master|csv|tsv|excel|results?|final|tabular|downloadable|new) ){0,4}';
 const eachFile=new RegExp('\\b(?:'+words+artifact+' (?:per|for (?:each|every))|(?:per|for (?:each|every)) (?:\\w+ ){1,3}'+words+artifact+')\\b');
 const together=new RegExp('\\b(?:one|single|combined|merged|consolidated) '+words+artifact+'\\b');
 if(eachFile.test(aim)&&!/\b(?:all|together) (?:in|into|as|to)\b/.test(aim))
    add('separate','Separate results','Check that one output is supplied for each requested item.',{noun:aim.match(/\b(?:per|for (?:each|every)) (?:individual |detected |input |source |recognized |original ){0,3}(table|file|image|page|sheet|sample|document|record|group|object|column|item)s?\b/)?.[1]});
 else if(together.test(aim)&&(!/\b(?:from|with|have|got|read|input|start with|using|upload|supply|given) (?:a |one |my )?(?:single |one )/.test(aim)||/\b(?:to|into|as|in|produce|return|create|make|export|output|write|save|generate) (?:a |one )?(?:single |one |combined )/.test(aim)))
    add('combined','One file or table','Check that all requested items are delivered together.');
 if(/\b(?:all|entire|full|complete|every|both|including|extract the whole) (?:the |of the |selectable |embedded |original |recognized |printed )?(?:text|pages?|scanned|paragraphs?)\b/.test(aim)&&
    /\b(?:pdfs?|document\w*|scans?|scanned|ocr|pages?)\b/.test(q)&&/\b(?:extract|export|save|write|plain text|text file|return|copy|convert|get|recover)\b/.test(aim))
    add('text','Coverage of the text','Confirm that the text output includes existing and newly recognized text.');
 const many=aim.match(/\b(?:all|every) (?:of |the |detected |original |my |input ){0,3}(tables?|files?|rows?|columns?|images?|figures?|samples?|sheets?|worksheets?|records?)\b/);
 if(many&&/\b(?:extract|export|save|write|return|keep|retain|merge|combine|convert|copy|consolidate|join|append|include)\b/.test(aim)){
    const noun=many[1].replace(/s$/,'');
    add('all','Every '+noun,'Check whether any '+noun+' can be skipped or lost.',{noun});
 }
 const provenance=checksFor(text).find(c=>c.field==='identity');
 if(/\b(?:files?|csvs?|tsvs?|spreadsheets?|workbooks?)\b/.test(q)&&/\b(?:in|from|inside|across|within|of|all) (?:an? |the |one |my |single |same |input |shared )*(?:folders?|director(?:y|ies))\b/.test(q))
    add('directory','Files in a folder','Confirm that the input can be a folder of files.');
 const fileNames=/\b(?:original|input|source|preserve|include|with|keep|retain|each|my|the) (?:file ?names?|names? of (?:the )?files?)\b/.test(q)&&
          /\b(?:carry|include|keep|retain|match|link|trace|tracing|preserv\w*|alongside|with|unchanged|inside)\b/.test(q);
 if(fileNames)add('filename','Original filenames','Find an explicit link to the original filename. Other identifiers can refer to parts of a file.');
 else if(provenance){
    const kind=tokenize(provenance.need).match(/\b(sample|slide|sequence|record|compound|file|cell|image|protein|gene|spot|object|subject|patient)s?\b/);
    if(kind)add('identity',kind[1]+' identifiers','Check what the identifiers actually refer to.',{noun:kind[1]});
 }
 const methods=namedMethods.filter(([,rx])=>rx.test(requestedTests(q)));
 for(const [measure,rx]of numberedMeasures)if(rx.test(text)){
    const level=text.match(/\b(\d{1,2}(?:\.\d+)?)\s*%\s*(?:confidence|credible|prediction|CI\b)/i)?.[1];
    const method=methods.length===1?methods[0]:null;
    const label=(method?method[0]+' ':'')+(level?level+'% ':'')+measure;
    add('estimate',label,'Match the interval or error to the requested estimate and method.',{rx,method,level,measure});
 }
 if(/\b(?:class|label|category|species|classification|cell type) probabilit(?:y|ies)\b/.test(aim))add('probability','Class probabilities','Check for class probabilities in the result. Scores or representations alone are insufficient.');
 for(const u of requiredUnits(text))add('unit','Representation per '+u,'Check for a representation at the requested level.',{unit:u});
 for(const [topic,rx]of trainingNeeds(text))add('training','Training on '+topic,'Look for training data, separately from test data and supported inputs.',{rx});
 return list;
}
const clauseDenial=/\b(?:no|never|cannot|can t|not|doesn t|isn t|without|unsupported|unavailable|unconfirmed|unknown|unverified|unestablished|excludes?|except|excluded|omits?|lacks?|missing|rather than|instead of|unable to)\b/;
const splitClauses=parts=>parts.filter(v=>typeof v==='string').flatMap(v=>v.split(/[.!?;]\s+|\s+(?:whereas|but|however)\s+/i)).filter(Boolean);
function conditionReport(plan,row,review={},proof){
 if(!plan.length)return [];
 const support=review?.support||{},anchors=support.anchors||[],worked=review?.worked||{};
 const result=proof?.output||row.produces||((row.type==='rca'&&!row.given)?row.uses:'')||'';
 const output=splitClauses([result]),material=proof?.input||row.given||'';
 const words=output.map(s=>tokenize(tableNulls(s)));
 const hints=proof?proof.constraints.map(t=>t.quote):[support.detail,row.description,row.uses,row.access,row.route,row.data,review?.note,...anchors.map(a=>a.quote)];
 const passages=splitClauses(hints);
 const all=[...output,...passages],summary=all.map(tokenize);
 // An illustration can reveal a limiting condition. It cannot certify a
 // different capability or replace a missing output on the parent record.
 const limits=splitClauses([row.produces,review?.note,support.detail,worked.limit,worked.produces]).map(tokenize);
 const affirm=(lines,rx)=>lines.some(v=>!clauseDenial.test(v)&&rx.test(v));
 const fromSource=(field,rx)=>anchors.some(a=>a.field===field&&(!proof||proof.constraints.some(c=>tokenize(c.quote)===tokenize(a.quote)))&&
       !clauseDenial.test(tokenize(a.quote))&&rx.test(tokenize(a.quote)));
 const scores={contradicted:0,silent:1,supported:2};
 const resultUnits=plan.some(t=>t.id==='unit')?representationUnits(result):new Set();
 return plan.map(rule=>{
    let yes=false,no=false,reason=rule.prompt;
    switch(rule.id){
    case 'gui':
        yes=summary.some(s=>/\b(?:no code required|no coding required|without (?:writing )?code|point and click|without programming)\b/.test(s));
        no=summary.some(s=>/\b(?:requires? (?:writing |custom )?(?:code|programming)|command line only|api only)\b/.test(s));
        break;
    case 'cpu':
        yes=summary.some(s=>/\b(?:runs? (?:on |with )(?:a |the )?cpu|cpu only (?:mode|inference|support)|gpu (?:is )?not required|runs? without (?:a )?gpu)\b/.test(s));
        no=summary.some(s=>/\b(?:requires? (?:an? )?(?:nvidia )?gpu|gpu (?:is )?required|gpu only)\b/.test(s)&&!clauseDenial.test(s));
        break;
    case 'excludedInput':{
        // Quote selection must not hide a missing prerequisite.
        if(!admitsInput(row.given,rule.rx)&&!admitsInput(support.needs,rule.rx))return null;
        no=true;
        reason='The record mentions '+rule.material+' as input. Check whether there is an alternative that uses what you have.';
        break;}
    case 'shape':{
        const long=/\b(?:longer table|long format|columns? (?:to|into|as) rows?|row for each selected cell|columns? stacked)\b/;
        const wide=/\b(?:wider table|wide table|wide format|separate columns made from|rows? (?:to|into|as) columns?|columns? from (?:the )?labels)\b/;
        yes=affirm(words,rule.shape==='long'?long:wide);
        no=!yes&&affirm(words,rule.shape==='long'?wide:long);
        if(no)reason='This operation changes the table in the other direction.';
        break;}
    case 'scan':{
        const scans=/\b(?:scans?|scanned|image only|page images?|non selectable|optical character recognition|ocr)\b/;
        const input=(proof?[material]:[material,support.needs]).map(tokenize);
        const textRequired=[row.given,support.needs].some(t=>/\b(?:selectable text|text layer|machine readable text|extractable text)\b/.test(tokenize(t))&&!scans.test(tokenize(t)));
        yes=input.some(t=>scans.test(t)&&!clauseDenial.test(t))||affirm(words,/\b(?:ocr|recogniz\w* text|scanned pages?)\b/);
        no=!yes&&textRequired;
        if(no)reason='This step expects text it can read. A scanned page can first need text recognition.';
        break;}
    case 'quantity':{
        // A shorter quote cannot erase what the full input measures.
        const first=tokenize(row.given),last=tokenize(row.produces);
        const peaks=/\b(?:atac seq|atacseq|scatac\w*|chromatin (?:accessibility|peaks?)|accessibility peaks?|counts? (?:per|for each) peak|peak (?:counts?|matrix|matrices))\b/;
        const expression=/\b(?:gene expression|expression (?:counts?|matri\w*|profiles?)|transcript (?:levels?|counts?)|rna seq|rnaseq|gene (?:read )?counts?)\b/;
        const wrong=rule.rna?peaks:expression,right=rule.rna?expression:peaks;
        if(!wrong.test(first+' '+last))return null;
        no=!right.test(first+' '+last);
        if(!no&&affirm(words,right)&&right.test(tokenize(material)))yes=true;
        reason=no?'Check the quantity. Counts for chromatin peaks are distinct from expression counts per gene.':'Both quantities appear. Check which input and result the selected operation uses.';
        break;}
    case 'comparison':{
        yes=rule.methods.every(([label,rx])=>affirm(words,rx));
        if(!yes)reason='The question names more than one test. Confirm which one is wanted or find evidence for both.';
        break;}
    case 'method':{
        const matches=words.filter(v=>!rule.pValue||/\bp ?values?\b/.test(v));
        yes=matches.some(t=>rule.rx.test(t)&&!clauseDenial.test(t)&&!inferentialTests.some(([,rx])=>rx!==rule.rx&&rx.test(t)));
        no=!yes&&matches.some(v=>!rule.rx.test(v)&&inferentialTests.some(([,rx])=>rx.test(v)));
        if(no)reason='The record reports a result from a different test.';
        break;}
    case 'projection':
        yes=affirm(words,rule.rx);
        no=!yes&&affirm(words,rule.geo?/\b(?:web mercator|epsg ?3857|projected (?:coordinates?|metres?))\b/:/\b(?:wgs ?84 (?:longitude|longitudes)|epsg ?4326|longitude and latitude|latitude and longitude)\b/);
        if(no)reason='The output describes a different coordinate system. The file format alone is insufficient.';
        break;

    case 'privacy':
        yes=summary.some(v=>/\b(?:all (?:data|processing|computation|inputs|prompts|files|information) (?:stays?|remains?|runs?) (?:on (?:the |your )?(?:device|machine|computer)|local(?:ly)?|on premises)|no (?:data|inputs|prompts|files) (?:are |is )?(?:uploaded|transmitted|sent|leaves?))\b/.test(v)&&!/\b(?:except|unless|optional|may|only when|by default|third party)\b/.test(v));
        no=limits.concat([tokenize(row.data)]).some(v=>/\b(?:requires? (?:a |an )?(?:cloud|remote|hosted|external)|cloud only|must (?:be )?upload\w*|sent to (?:the )?(?:cloud|server))\b/.test(v)&&!clauseDenial.test(v));
        if(no)reason='This description requires an external service. Check the data route before proceeding.';
        break;
    case 'directory':
        yes=affirm([tokenize(material)],/\b(?:folders?|director(?:y|ies))\b/);
        break;
    case 'format':yes=affirm(words,rule.rx);break;
    case 'combined':{
        // Results can share a file even if each object has its own row.
        // Keep "a file per object" separate from "one file with a row per object".
        const multiple=/\b(?:per|for each|for every|separate (?:files?|exports?) (?:per|for)) (?:individual |detected |input |source |recognized |original ){0,3}(?:table|file|image|page|sheet|sample|document|record|group|object|column|item)s?\b/;
        const repeats=v=>multiple.test(v.replace(/\b(?:rows?|columns?|lines?|values?|entries|entry) (?:per|for each|for every)\b/g,'by'));
        yes=words.some(v=>!clauseDenial.test(v)&&!repeats(v)&&/\b(?:one|single|consolidated|combined|merged|joint) (?:single |plain |text |combined |output |final |summary |csv |excel |tsv |shared |merged ){0,4}(?:csv|tsv|spreadsheet|file|workbook|document|report|table|export|archive|pdf|xlsx|json)\b/.test(v));
        no=!yes&&limits.some(v=>repeats(v)||/\b(?:separate|additional|extra) (?:step|merge|operation)\b/.test(v)&&/\b(?:together|combin\w*|merg\w*|one|single)\b/.test(v));
        if(no)reason='The record describes separate results. Combining them would need another step.';
        break;}
    case 'separate':yes=affirm(words,rule.noun?new RegExp('\\b(?:per|for (?:each|every)) (?:individual |detected |input |source |recognized |original ){0,3}'+rule.noun+'s?\\b'):/\b(?:per|for (?:each|every)|separat\w*)\b/);break;
    case 'all':{
        const every=new RegExp('\\b(?:all|every|each) (?:the |input |original |source )*'+rule.noun+'s?\\b');
        yes=affirm(words,every);
        no=limits.some(v=>/\b(?:skips?|omits?|drops?|excludes?|discard\w*)\b/.test(v)&&v.includes(rule.noun));
        break;}
    case 'text':
        yes=affirm(words,/\b(?:(?:complete|all|entire|full) (?:document |original )?text|(?:existing|embedded|original|selectable) (?:and|plus) (?:newly |ocr |scanned |recognized ){1,3}text|both (?:kinds|types) of text)\b/);
        no=limits.some(v=>/\b(?:skip\w*|omit\w*|excludes?|misses|except|without|only)\b/.test(v)&&/\b(?:existing|embedded|original|scanned|recognized|selectable|digital) (?:pages?|text)\b/.test(v));
        if(no)reason='The separate text output can omit part of the document. Check what it includes.';
        break;
    case 'filename':
        yes=fromSource('identity',/\b(?:file ?names?|names? of (?:the )?files?)\b/)&&affirm(summary,/\b(?:source|input|original|uploaded) file ?names?\b|\bnames? of (?:the )?(?:source|original|input) files?\b/);
        break;
    case 'identity':{
        const identifier=new RegExp('\\b'+rule.noun+'s? (?:names?|labels?|ids?|identifiers?|barcodes?|accessions?|keys?|indices)\\b|\\b(?:names?|ids?|identifiers?|barcodes?|accessions?|keys?|indices) (?:of |for |per |to )(?:each |the |original )*'+rule.noun+'s?\\b');
        yes=fromSource('identity',identifier);
        break;}
    case 'estimate':{
        const numeric=rule.level&&new RegExp('(?:^|\\D)'+rule.level.replace('.','\\.')+'\\s*(?:%|percent)\\s*(?:confidence|credible|prediction|c\\.?i\\b|as the default|level)','i');
        const ok=s=>!clauseDenial.test(tokenize(s))&&rule.rx.test(s);
        const owner=s=>!rule.method||rule.method[1].test(s)&&!namedMethods.some(([name,rx])=>name!==rule.method[0]&&rx.test(s));
        const bound=all.some(s=>ok(s)&&owner(s));
        const level=!numeric||all.some(s=>numeric.test(s)&&owner(s)&&!clauseDenial.test(tokenize(s)));
        yes=bound&&level;
        if(!bound&&rule.method&&all.some(s=>ok(s)&&namedMethods.some(([name,rx])=>name!==rule.method[0]&&rx.test(s))))reason='The measure is described for another method. Check support for '+rule.method[0]+'.';
        else if(bound&&!level)reason='Confirm that the requested '+rule.level+'% level is available for this result.';
        break;}
    case 'probability':yes=affirm(words,/\b(?:class|label|category|species|classification|cell type) (?:assignment )?probabilit(?:y|ies)\b/);break;
    case 'unit':
        yes=unitSupported(rule.unit,resultUnits,material);
        no=!yes&&resultUnits.size>0;
        if(no)reason='The stated representation is at another level ('+[...resultUnits].join(', ')+').';
        break;
    case 'training':yes=trainingEvidence(all,rule.rx);break;
    }
    const status=no?'contradicted':yes?'supported':'silent';
    return {id:rule.id,label:rule.label,status,reason:status==='supported'?'Check the surrounding wording and any qualifications.':reason};
 }).filter(Boolean).sort((a,b)=>scores[a.status]-scores[b.status]);
}
function unresolved(report){
 return report.filter(t=>t.status!=='supported');
}
function explainCondition(c){
 return (c.status==='contradicted'?'Conflicting evidence':c.status==='silent'?'Unconfirmed':'Wording found')+' · '+c.label+'. '+c.reason;
}

function exampleEvidence(row,t){
 if(!row||row.reference||!t)return null;
 return {task:t,row:{id:row.id,type:row.type,name:row.name,given:t.given,produces:t.produces,
         uses:t.middle,description:t.title,url:t.url},review:{note:t.limit,support:{needs:t.needs,detail:t.middle,anchors:t.anchors}}};
}
const api={preferences,exampleEvidence,tableNulls,unavailable,requestedTests,scopePlan,conditionReport,unresolved,explainCondition,privacyWarning,unitSupported,requestedFormat,resultText,trainingNeeds,trainingEvidence,checks,checksFor,requiredUnits,representationUnits,features,describe,decide,labels,browsePair,ordinaryLanguage,nameKeys,mentions,facets,notices};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else scope.Intent=api;
})(globalThis);
