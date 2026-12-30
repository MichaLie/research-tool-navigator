/* Shared between the coding index and the two Navigator routes.
   A location is a requirement. A data policy or a keyword is never location evidence. */
(function(root){
'use strict';
const normal = value => String(value||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu,' ').trim();
const options = {client:'Local client',inference:'Model on this device',controlled:'Institution-controlled'};
const terms = {client:'local client',inference:'local inference',controlled:'institution controlled inference'};
const messages = {
  client:'The client runs on your computer. The model may run elsewhere.',
  inference:'The model can run on your computer with the listed setup. Check network and telemetry settings separately.',
  controlled:'The model can run on infrastructure you or your institution control. This may require a server.',
  ask:'Which part needs to run locally?',
  offline:'A local model can still need a network connection. This catalogue does not verify fully offline use.',
  conflict:'These location requirements need clarification. Choose one setup to explore.',
  unsupported:'Search one location at a time. This search cannot confirm exclusions.'
};
const contains=(text,key)=>key && (' '+text+' ').includes(' '+key+' ');
const coding=/\b(?:cod(?:e|ing)|programming|developer|assistant[s]?|chatbot|cli|command line|terminals?|ide|ides|editors?|jupyter|jupyterlab|notebooks?|vscode|jetbrains|rstudio|llms?|ollama|lm studio|chat interface)\b/;
const offline=/\b(?:offline|air ?gapped|disconnected|(?:no|without|doesn t need|cannot use) (?:any |an? )?(?:internet|network|cloud|external (?:calls|connections)|wi fi|wifi)|no data (?:can )?leaves)\b/;
const exclusion=/\b(?:without|never|not|cannot|exclude|except|avoid|don t|doesn t|can t|no)\b/;
const onDevice=/\b(?:on (?:my|our|this|the same|a single|your|a) (?:own )?(?:computer|machine|device|laptop|desktop|workstation|pc|mac|macbook|imac|windows pc|linux machine|macbook pro|macbook air)|on device|same machine|same computer|on my own machine)\b/;
const localModel=/\b(?:local(?:ly)? (?:hosted |running |language |ai )?(?:models?|llms?|inference|model inference)|(?:models?|llms?|inference) (?:that |which )?(?:(?:can |must |will |to )?(?:runs?|running|is|operates?|works?|executes?) )?(?:entirely |fully )?locally|infer(?:ence)? on device|local ollama|ollama locally)\b/;
const institution=/\b(?:(?:institution|institutionally|university|customer|organisation|organization) (?:controlled|managed|hosted)|(?:self hosted|on premise[s]?|on prem)(?: (?:model|llm|inference|server))?|(?:institution|university|lab|institutional|company) (?:s )?(?:own )?(?:server|endpoint|cluster)|(?:our|my) (?:own )?(?:server|cluster))\b/;
const app=/\b(?:local(?:ly)? (?:installed |running )?(?:clients?|apps?|applications?|software|interface|executable)|(?:install|installed|installing) (?:the |my |a )?(?:app|client|software) locally)\b/;
const incidental=/\blocal (?:files?|folders?|disk|data(?:sets?)?|repository|repositories|csv|images?|cache|database|copy|storage|alignment|ancestry|field|structure|features?|adaptation|gene|species|sequence|resolution|time|coordinates?)\b/;
// Retain the names of individual clients in combined product records.
function productNames(r) {
  const values=[r.name,r.current,r.current_name,r.id,...(r.aliases||[])].filter(Boolean);
  return values.flatMap(s=>[s, ...s.split(/\s+\/\s+/),s.replace(/\s+\(.+$/,''),
    s.replace(/^(?:OpenAI|Google|JetBrains)\s+/,'')]);
}
const interfaceKey=q=>/\b(?:cli|command line|terminals?|shell)\b/.test(q)?'cli':/\b(?:ides?|editors?|integrated development environment)\b/.test(q)?'ide':'';
function interpret(query, forced='', inIndex=false, records=[], locations={}) {
  const q=normal(query);
  if(forced==='device')forced='inference';
  if(forced&&!Object.hasOwn(options,forced))throw Error('Choose a location of client, inference or controlled.');
  const explicit=localModel.test(q)||/\b(?:model|llm|inference) (?:itself )?(?:to )?(?:run|running|runs) (?:entirely |fully )?locally\b/.test(q)||onDevice.test(q)&&/\b(?:model|llm|inference|models|llms)\b/.test(q);
  const controlled=institution.test(q),client=app.test(q),disconnect=offline.test(q);
  const vague=(/\b(?:local|locally)\b/.test(q)&&!incidental.test(q))||onDevice.test(q);
  if(!forced&&!explicit&&!controlled&&!client&&!vague&&!disconnect)return null;
  const scoped=inIndex||coding.test(q)||forced||client||records.some(r=>
    r.id?.startsWith('rca-') && productNames(r).some(n=>
      normal(n).length>=3 && contains(q,normal(n))));
  // Do not turn a science task with a local dataset or a compute constraint into a coding-tool search.
  if(!scoped){
    // Accept a location-only request even when its word order varies. A task word
    // outside this vocabulary keeps e.g. a scientific model search in the main index.
    const plain=/^(?:i|we|you|my|our|your|on|me|an?|this|the|of|to|is|it|that|which|must|can|will|could|please|show|find|give|would|like|need|want|looking|for|only|own|same|single|work|works|run|runs|running|use|uses|using|local|locally|hosted|hosting|models?|ai|language|inference|execution|entirely|fully|itself|computers?|machines?|devices?|laptops?|desktop|workstation|pc|mac|institution|customer|institutionally|university|controlled|managed|servers?|endpoint|self|premises?|prem|offline|tools?|with|without|internet|no|cloud|calls)$/;
    if(!q.split(' ').every(w=>plain.test(w)))return null;
  }
  let kind=explicit?'inference':controlled?'controlled':client?'client':vague?'ask':'';
  const hasAlternative=/\b(?:or|instead of|vs|versus)\b/.test(q)&&[explicit,controlled,client].filter(Boolean).length>1;
  if(disconnect)kind='offline';
  else if(exclusion.test(q.replace(/\b(?:no training|no train)\b/g,'')))kind='unsupported';
  else if(hasAlternative)kind='conflict';
  else if(forced){
    if(kind&&kind!=='ask'&&kind!==forced)kind='conflict';
    else kind=forced;
  }
  if(!kind)return null;
  const section=interfaceKey(q);
  const device=kind==='inference';
  const notebook=/\b(?:notebooks?|jupyter(?:lab)?|ipynb)\b/.test(q);
  const desktop=/\b(?:desktop (?:coding |chat |ai |assistant )?(?:apps?|application|clients?|tools?|software|assistant)|(?:apps?|client) for (?:the )?desktop)\b/.test(q);
  const contexts=[];
  if(device){
    for(const [key,re] of [['vscode',/\b(?:vs ?code|visual studio code)\b/],['jetbrains',/\bjetbrains\b/],['rstudio',/\br ?studio\b/],['jupyter-notebook',/\b(?:jupyter(?:lab)?|ipynb)\b/]])
      if(re.test(q))contexts.push(key);
  }
  const server=kind==='controlled'&&/\b(?:servers?|clusters?|(?:hospital|university|lab|institution|company) (?:hosted|managed)|(?:our|my) (?:hospital|university|institution|company))\b/.test(q);
  if(server)contexts.push('managed-server');
  const runtime=device?['ollama','lm studio','llama cpp'].filter(key=>contains(q,key)):[];
  const interfaces=[section,notebook?'notebook':'',desktop?'desktop':''].filter(Boolean);
  const open=/\b(?:open source|oss|opensource)\b/.test(q);
  const jupyter=/\b(?:jupyter|ipynb)\b/.test(q);
  const other=[];
  for(const [key,re] of [['zdr',/\b(?:zero (?:data )?retention|zdr)\b/],['noTrain',/\bno training\b/],['core',/\bopen ?core\b/],['education',/\b(?:student|academic|education|research) plans?\b/]]){
    if(re.test(q))other.push(key);
  }
  const named=new Set();
  for(const r of records){
    if(!r.id?.startsWith('rca-'))continue;
    if(locations?.[r.id]?.client_names?.some(s=>contains(q,normal(s))))named.add(r.id);
    for(const s of productNames(r)){
      const key=normal(s);
      if(key.length>=3&&!['cli','code','ide','terminal','chat','python','jupyter','ollama','notebook','agent','assistant','editor','models','copilot'].includes(key)&&contains(q,key)){
        named.add(r.id);break;
      }
    }
  }
  // Keep the remaining request when the user answers a clarification.
  const rest=q.replace(/\b(?:that |which )?(?:(?:can |must |will |to )?(?:runs?|running|works?|installed|operate[sd]?|works? entirely) )?(?:locally|local)\b/g,' ')
    .replace(onDevice,' ').replace(/\s+/g,' ').trim();
  const choice=k=>(rest+' '+terms[k]).trim();
  return {kind,section,open,jupyter,notebook,desktop,contexts,interfaces,runtime,other,named,choice,
    message:server?'The documented setup uses a server or endpoint under your control. Check the plan and settings.':messages[kind],label:options[kind]||'',blocked:!Object.hasOwn(options,kind),question:q};
}
function allowed(r,route,plan){
  if(!plan)return true;
  if(plan.blocked||!route||!route[plan.kind]||plan.named.size&&!plan.named.has(r.id))return false;
  if(plan.kind==='inference'&&route.hosted_names?.some(s=>contains(plan.question,normal(s))))return false;
  if(plan.interfaces.some(k=>!interfacesFor(route,plan.kind).includes(k)))return false;
  if(plan.contexts.some(k=>!route.contexts?.includes(k)))return false;
  if(plan.runtime.length&&!plan.runtime.some(k=>contains(normal(route.setup),k)))return false;
  if(plan.open&&!route.open)return false;
  if(plan.jupyter&&!route.jupyter)return false;
  if(plan.other.some(k=>!route[k]))return false;
  return true;
}
// Interface class and an explicit coding task outrank incidental words in vendor prose.
function priority(r,plan){
  const type=r.type==='rca'?r.section:r.type;
  const text=normal([r.name,r.uses,...(r.use_cases||[]),r.route,r.deployment].join(' '));
  const codingQuestion=/\b(?:cod(?:e|ing)|programming|developer)\b/.test(plan.question);
  let score=codingQuestion&&['cli','ide'].includes(type)?6:0;
  if(codingQuestion&&/\b(?:code|coding|programming|debugging)\b/.test(text))score+=3;
  for(const word of plan.question.split(' ')){
    if(word.length>3&&!/^(?:local|locally|model|models|inference|coding|assistant|computer|with|that|runs|want|need)$/.test(word)&&contains(text,word))score++;
  }
  return score;
}
function interfacesFor(route,kind){
  return route?.[kind==='inference'?'interfaces':kind+'_interfaces']||[];
}
function deviceInterface(route,kind){
  if(!kind||!route?.[kind])return '';
  const labels={cli:'Command line',ide:'IDE',notebook:'Notebook',desktop:'Desktop',web:'Web app',sdk:'SDK',server:'Server'};
  return interfacesFor(route,kind).map(k=>labels[k]).filter(Boolean).join(' / ');
}
function description(route,kind){
  if(!route)return 'Model location is unconfirmed.';
  if(kind==='client'&&route.client)return route.inference?'Local client. '+route.setup:'Local client. The model may run elsewhere.';
  if(kind==='controlled'&&route.controlled&&route.contexts?.includes('managed-server'))return 'Use a server or model endpoint under your control. Check the plan and settings.';
  if(route.inference)return route.setup;
  if(kind==='inference')return 'No same-device model setup is documented here.';
  if(route.controlled)return 'Requires a controlled server or endpoint. Check the plan and settings.';
  return route.client?'Local client. The model may run elsewhere.':'No controlled model setup is documented here.';
}
const api={interpret,allowed,priority,description,deviceInterface,interfacesFor,options,messages,terms};
if(typeof module==='object'&&module.exports)module.exports=api;
else root.CodingLocation=api;
})(globalThis);
