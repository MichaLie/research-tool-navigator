#!/usr/bin/env node
'use strict';
/* Navigator reading lists. Offline, no disk state.
   First list: the first 50 eligible records in ranked order.
   Bounded search (default): on explicit empty, at most 250 further matches.
   Reconsideration (--deep): a fresh second decision.
     - a choice marked as verified for the entire requested output ends the search;
     - after an empty selection, every eligible record, the first list included;
     - after provisional choices, the first 150 ranked eligible records plus every
       eligible conventional tool.
     Second lists are shuffled by seed, so position carries no ranking signal.
   Legacy controls, unchanged: shortlist and widen. */

const FIRST = 50, MAX_PICKS = 5, FOCUS = 150;

function fail(message) { throw new TypeError(message); }

function eligible(pack) {
  if (!pack || typeof pack !== 'object' || !Array.isArray(pack.records)) fail('pack.records must be an array');
  const all = new Set(), open = new Set();
  for (const r of pack.records) {
    if (!r || typeof r.id !== 'string' || !r.id) fail('Every record needs a non-empty string id');
    if (all.has(r.id)) fail('Duplicate record id: ' + r.id);
    all.add(r.id);
    if (!r.reference) open.add(r.id);
  }
  return { all, open };
}

function idList(value, label, known) {
  if (!Array.isArray(value)) fail(label + ' must be an array of record IDs');
  for (const id of value) {
    if (typeof id !== 'string' || !id) fail(label + ' must contain non-empty strings');
    if (!known.has(id)) fail(label + ' has an unknown record ID: ' + id);
  }
  return value;
}

/* Up to 50 distinct eligible IDs, in the order given. References and repeats are skipped. */
function shortlist(pack, rankedIds) {
  const { all, open } = eligible(pack);
  idList(rankedIds, 'rankedIds', all);
  const out = [], seen = new Set();
  for (const id of rankedIds) {
    if (!open.has(id) || seen.has(id)) continue;
    seen.add(id); out.push(id);
    if (out.length === FIRST) break;
  }
  return out;
}

function generator(seed) {
  const b = BigInt.asUintN(64, BigInt(seed));
  let a = (Number(b & 0xffffffffn) ^ Math.imul(Number(b >> 32n), 0x9E3779B1)) >>> 0;
  return () => {                                   // mulberry32, integer arithmetic only
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* [] after any valid non-empty selection. After an explicit empty selection: every
   eligible record outside firstIds, shuffled by seed. Lexical match is not required. */
function widen(pack, firstIds, picks, seed) {
  const { open } = eligible(pack);
  idList(firstIds, 'firstIds', open);
  if (firstIds.length > FIRST) fail('firstIds can hold at most ' + FIRST + ' IDs');
  const first = new Set(firstIds);
  if (first.size !== firstIds.length) fail('firstIds must not repeat an ID');
  if (!Array.isArray(picks)) fail('picks must be an array; use [] for an explicit empty selection');
  if (picks.length > MAX_PICKS) fail('picks can hold at most ' + MAX_PICKS + ' IDs');
  for (const id of picks) if (typeof id !== 'string' || !first.has(id)) fail('Every pick must be one of firstIds: ' + String(id));
  if (new Set(picks).size !== picks.length) fail('picks must not repeat an ID');
  if (!Number.isSafeInteger(seed)) fail('seed must be an integer');
  if (picks.length) return [];
  const rest = [...open].filter(id => !first.has(id)).sort();   // code-unit order, independent of catalogue order
  const next = generator(seed);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return rest;
}

/* Sorted by code unit first, so the result depends on the set and the seed only. */
function shuffled(ids, seed) {
  const list = [...ids].sort(), next = generator(seed);
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const conventional = r => r.type === 'conv';

/* IDs for a fresh second decision.
   picks: up to 5 distinct IDs from the first list (shortlist of rankedIds); [] for none.
   verifiedIds: the subset of picks whose record was checked and found to deliver the
   entire requested output; [] for none. Any verified ID returns [] (stop).
   Zero picks: every eligible record, first list included.
   Provisional picks: first 150 ranked eligible records plus every eligible conventional tool.
   Both lists are shuffled by seed. References never appear. */
function validateSelection(pack, rankedIds, picks, verifiedIds, seed) {
  const { open } = eligible(pack);
  const first = shortlist(pack, rankedIds), inFirst = new Set(first);
  if (!Array.isArray(picks)) fail('picks must be an array; use [] for an explicit empty selection');
  if (picks.length > MAX_PICKS) fail('picks can hold at most ' + MAX_PICKS + ' IDs');
  for (const id of picks) if (typeof id !== 'string' || !inFirst.has(id)) fail('Every pick must come from the first list: ' + String(id));
  const chosen = new Set(picks);
  if (chosen.size !== picks.length) fail('picks must not repeat an ID');
  if (!Array.isArray(verifiedIds)) fail('verifiedIds must be an array; use [] when nothing is verified');
  for (const id of verifiedIds) if (typeof id !== 'string' || !chosen.has(id)) fail('Every verified ID must be listed in --after: ' + String(id));
  if (new Set(verifiedIds).size !== verifiedIds.length) fail('verifiedIds must not repeat an ID');
  if (!Number.isSafeInteger(seed)) fail('seed must be an integer');
  return open;
}

function reconsider(pack, rankedIds, picks, verifiedIds, seed) {
  const open=validateSelection(pack, rankedIds, picks, verifiedIds, seed);
  if (verifiedIds.length) return [];
  if (!picks.length) return shuffled(open, seed);
  const focus = new Set();
  for (const id of rankedIds) {
    if (!open.has(id) || focus.has(id)) continue;
    focus.add(id);
    if (focus.size === FOCUS) break;
  }
  for (const r of pack.records) if (conventional(r) && open.has(r.id)) focus.add(r.id);
  return shuffled(focus, seed);
}

/* Default. A first step is returned with its limitation. Look beyond the shortlist
   only if the selection is explicitly empty. Reserve the next 100 ranks then take
   one per type and section in rounds, up to 250 total additional distinct records.
   An absent match is not a reason to fill pages with arbitrary catalogue entries. */
const EXTRA = 250, CONTIGUOUS = 100;
function bounded(pack, rankedIds, picks, verifiedIds, seed) {
  // Share the same argument checking as the other second-pass policies.
  validateSelection(pack, rankedIds, picks, verifiedIds, seed);
  if(picks.length) return [];
  const byId = new Map(pack.records.filter(r => !r.reference).map(r => [r.id, r]));
  const pool = [...new Set(rankedIds)].filter(id => byId.has(id)).slice(FIRST);
  const rest = pool.slice(0, CONTIGUOUS), groups = new Map();
  for(const id of pool.slice(CONTIGUOUS)) {
    const row=byId.get(id), k=JSON.stringify([row.type,row.section]);
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(id);
  }
  for(let i=0;rest.length<EXTRA;i++){
    const before=rest.length;
    for(const list of groups.values()){
      if(i<list.length)rest.push(list[i]);
      if(rest.length===EXTRA)break;
    }
    if(before===rest.length)break;
  }
  return shuffled(rest, seed);
}

module.exports = { bounded, EXTRA, shortlist, widen, reconsider, FIRST, MAX_PICKS, FOCUS };

if (require.main === module) {
  try { main(process.argv.slice(2)); }
  catch (e) { console.error('navigate: ' + e.message + '\nUse --help to check arguments.'); process.exit(2); }
}

function main(argv) {
  const guide = require('../src/orientation.js');
  const display = require('../src/presentation.js');
  const overview = (hasExamples = true) => {
    console.log(guide.heading);
    console.log(hasExamples ? guide.notice : guide.scope);
  };
  const HELP = [
    'Research Tool Navigator · offline search', '',
    'Compare  node scripts/navigate.cjs "question" --compare [--per 1..5] [--include ID,ID] [--detail KEY]',
    '         Inspect the leading records with their inputs, outputs, sources and limitations.',
    '         Use --include to check selected or later discoveries first. These IDs need not be first-pass picks.',
    '         This is a comparison, never a verification of end-to-end coverage.', '' ,
    'Quick overview  node scripts/navigate.cjs "question" --preview [--per 1..5]',
    'Step 1  node scripts/navigate.cjs "question"',
    '        Up to ' + FIRST + ' ranked candidates. Choose at most ' + MAX_PICKS + ', or none.',
    'Refine  node scripts/navigate.cjs "question" --details',
    '        Show the available choices. After the researcher selects one, repeat --detail KEY',
    '        on all calls with that question, including --check and --after.',
    'Check   node scripts/navigate.cjs "question" --check ID',
    '        Show possible conflicts, missing evidence and limits before choosing.',
    'Step 2  node scripts/navigate.cjs "question" --after \'["ID", ...]\' [--verified \'["ID"]\' --proof JSON] [--seed N]',
    '        For a full claim about a multi-step example, also give example (the exact title)',
    '        and middle. Copy the full example input, middle and output. Cite only that example.',
    '        --after     your step 1 choices as a JSON array; \'[]\' if none fits.',
    '        --verified  the choices whose full record you checked and found to deliver the ENTIRE',
    '                    requested output. Any verified choice ends the search. Default: none.',
    '        --proof     required with --verified. Supply JSON keyed by ID with literal record excerpts.',
    '                    Each has input, output and a nonempty constraints array of {need,quote}.',
    '                    Quote each need from the question. Confirm the implication yourself.',
    '                    For a flagged detail quote the whole source excerpt and the indicated clause.',
    '                    Missing or insufficient excerpt? Offer the step as provisional.',
    '                    Example shape  {"ID":{"input":"input passage","output":"output passage","constraints":[{"need":"from question","quote":"from record"}]}}',
    '        Default after []: at most 250 additional text matches across fields. After a step,',
    '        return the supported component or ask about a missing prerequisite. No extra reading.',
    'Deep    Add --deep for a fresh decision. When nothing was verified this reads:',
    '          after \'[]\'             every record, the first list included;',
    '          after provisional IDs  up to the first ' + FOCUS + ' ranked records plus all conventional tools.',
    '        Second lists are shuffled; --seed (default 0) fixes the order.',
    'Pages   --page N, --per N (1 to 200). Options also accept --flag=value.',
    'Legacy  --legacy with --after reproduces the earlier fallback (wider list only after \'[]\').',
    'Nothing is stored between calls. Repeat the same question and options to see the same list.',
    'Inspect one record: node scripts/find.cjs --id ID'
  ].join('\n');
  const VALUE = new Set(['--detail', '--check', '--after', '--verified', '--proof', '--seed', '--page', '--per', '--include']), BARE = new Set(['--compare','--preview','--details', '--legacy', '--deep', '--help']);
  const opts = {}, words = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--') || a === '--') { words.push(a); continue; }
    const eq = a.indexOf('='), name = eq === -1 ? a : a.slice(0, eq);
    if (!VALUE.has(name) && !BARE.has(name)) fail('Unknown option: ' + name);
    if (Object.hasOwn(opts, name)) fail('Option given twice: ' + name);
    if (BARE.has(name)) { if (eq !== -1) fail(name + ' takes no value'); opts[name] = true; continue; }
    if (eq !== -1) opts[name] = a.slice(eq + 1);
    else { if (i === argv.length - 1) fail('Value required for ' + name); opts[name] = argv[++i]; }
  }
  if (!argv.length || opts['--help']) { console.log(HELP); return; }
  const question = words.join(' ').trim();
  if (!question) fail('Give a question in quotes');
  const whole = (text, label, low, high, fallback) => {
    if (text === undefined) return fallback;
    if (!/^-?\d+$/.test(text)) fail(label + ' must be an integer');
    const n = Number(text);
    if (!Number.isSafeInteger(n) || n < low || n > high) fail(label + ' is out of range');
    return n;
  };
  const array = (text, label) => {
    let v;
    try { v = JSON.parse(text); } catch { fail(label + ' must be a JSON array, for example \'[]\' or \'["ID"]\''); }
    if (!Array.isArray(v)) fail(label + ' must be a JSON array, for example \'[]\' or \'["ID"]\'');
    return v;
  };
  const second = opts['--after'] !== undefined, legacy = !!opts['--legacy'], deep = !!opts['--deep'];
  if (deep && legacy) fail('Choose either --deep or --legacy.');
  for (const name of ['--verified', '--proof', '--seed', '--legacy', '--deep']) if (opts[name] !== undefined && !second) fail(name + ' only applies with --after');
  if (legacy && opts['--verified'] !== undefined) fail('--verified does not apply with --legacy');
  const seed = whole(opts['--seed'], '--seed', Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, 0);
  const picks = second ? array(opts['--after'], '--after') : undefined;
  const verified = opts['--verified'] !== undefined ? array(opts['--verified'], '--verified') : [];

  const pack = require('../output/catalogue.json');
  const intent=require('../src/intent.js');
  const {create,names}=require('../src/rank.js');
  if(opts['--include']!==undefined&&!opts['--compare'])fail('Use --include only with --compare.');
  if(opts['--compare']&&Object.keys(opts).some(k=>!['--compare','--per','--include','--detail'].includes(k)))fail('Compare accepts --per, --include and --detail.');
  if(opts['--preview']){
    if(Object.keys(opts).some(k=>!['--preview','--per'].includes(k)))fail('Use --preview with just the question and an optional --per 1 to 5.');
    const result=create(pack).search(question);
    const list=result.rows.filter(x=>!x.weak).slice(0,whole(opts['--per'],'--per',1,5,3));
    console.log('# '+guide.heading+'\n');
    if(result.location)console.log(result.location.message+(result.location.kind==='ask'?' Choose Local client, Model on this device or Institution-controlled.':'')+'\n');
    if(result.location?.blocked){console.log(guide.scope);return;}
    if(!list.length){console.log(guide.empty+' '+guide.scope+' '+guide.next);return;}
    console.log(guide.notice+'\n');
    const reminder=display.reminder(question);
    if(reminder)console.log(reminder+'\n');
    for(const x of list){
      const r=x.record,v=display.present(pack,x,question);
      console.log('## ['+r.name.replace(/[\[\]]/g,ch=>'\\'+ch)+']('+r.url+')\n');
      console.log([v.type,v.context].filter(Boolean).join(' · ')+'\n');
      if(r.type==='rca')console.log('**Interface** '+(require('../src/model_location.js').deviceInterface(pack.locations?.[r.id],x.location)||r.section)+'\n\n**Reported uses** '+(r.uses||'Not recorded.')+'\n');
      else console.log('**Input** '+(r.given||'Not recorded.')+'\n\n**Output** '+(r.produces||r.uses||'Not recorded.')+'\n');
      if(v.check)console.log('**'+v.checkLabel+'** '+v.check+'\n');
      if(v.conflicts.length>1)console.log(v.conflicts.slice(1).join(' ')+'\n');
    }
    console.log(guide.retry+'\n\n*Local catalogue, '+pack.date+'. No tool or model was run.*');
    return;
  }
  const detail=opts['--detail'];
  let engine;
  if(opts['--details']||detail!==undefined){
    engine=create(pack);
    const base=engine.search(question);
    const menu=base.rows[0]?.exact||!base.rows.length?[]:base.details;
    if(opts['--details']){
      if(Object.keys(opts).length!==1)fail('--details takes only the question.');
      overview(false);
      console.log('Optional details · main results mentioning each option. Zero means unconfirmed.');
      if(!menu.length)console.log('No optional details for this search.');
      for(const g of menu){
        console.log(g.title);
        for(const o of g.choices)console.log('  '+o.id+' | '+o.label+' | '+o.count);
      }
      console.log('Keep the original question. Add --detail KEY only after the researcher selects one option. Repeat this option on later calls.');
      return;
    }
    if(!menu.some(g=>g.choices.some(c=>c.id===detail)))fail('The detail must be one offered by --details for this question.');
    console.log('Selected detail · '+engine.details.describe(detail).title+'. Confirm against the source.');
  }
  const scope=intent.scopePlan(question);
  if(opts['--check']!==undefined){
    if(Object.keys(opts).some(k=>k!=='--detail'&&k!=='--check'))fail('--check takes only an ID, a question and an optional --detail.');
    inspect(opts['--check']);
    return;
  }
  // Inspect user selections and late discoveries without treating them as first-pass picks.
  if(opts['--compare']){
    const limit=whole(opts['--per'],'--per',1,5,5);
    engine=engine||create(pack);
    const {rows,location,view}=engine.search(question,{detail});
    const ids=opts['--include']===undefined?[]:opts['--include'].split(',').map(s=>s.trim());
    if(ids.length>limit||new Set(ids).size!==ids.length||ids.some(id=>!pack.records.some(r=>r.id===id&&!r.reference)))
      fail('Use distinct active IDs up to the comparison limit. If this browser snapshot differs, check its version.');
    if(location?.blocked){overview(false);console.log(location.message);return;}
    const selected=new Set(ids);
    for(const row of rows){
      if(selected.size>=limit)break;
      if(!row.weak)selected.add(row.record.id);
    }
    if(!selected.size){console.log(guide.heading);console.log(guide.empty+' '+guide.scope+' '+guide.next);return;}
    overview();
    console.log('Catalogue',pack.date,pack.pilot.manifest);
    console.log('Provisional examples. Check all conditions before describing an end-to-end fit.');
    if(location)console.log(location.message);
    for(const hint of view.details)console.log(hint);
    for(const id of selected){
      const hit=rows.find(x=>x.record.id===id);
      console.log('\n'+(ids.includes(id)?'Selected for inspection. ':'')+(!hit||hit.weak?'Weak or absent wording match. Check relevance independently.':''));
      inspect(id,hit);
    }
    console.log('\nNo candidate was run. Only the displayed examples were inspected.');
    return;
  }
  function inspect(id,hit){
    const record=pack.records.find(r=>r.id===id&&!r.reference);
    if(!record)fail('Use an eligible ID with --check.');
    const info=pack.pilot.records[id],checks=intent.conditionReport(scope,record,info);
    const requested=require('../src/model_location.js');
    const pref=intent.preferences(question);
    const constraint=requested.interpret(pref.gui||pref.cpu?pref.core:question,'',false,pack.records,pack.locations),place=pack.locations?.[id];
    if(constraint){
      if(!requested.allowed(record,place,constraint)){
        if(!opts['--compare'])overview(false);
        console.log(record.name+' · '+id);
        console.log('Does not meet this filter. '+(constraint.blocked?constraint.message:'The requested setup is not documented for this tool.'));
        console.log('Check the full source · '+record.url);
        return;
      }
    }
    if(detail){
       const c=engine.details.check(record,detail);
       checks.unshift({id:'clarification',label:c.title,status:c.found?'supported':'silent',reason:c.reason});
    }
    if(!opts['--compare'])overview();
    console.log(record.name+' · '+id);
    if(constraint){
      console.log('Setup · '+requested.description(place,constraint.kind));
      console.log('Catalogue evidence · '+place.evidence);
    }
    if(scope.some(c=>c.id==='privacy'))console.log(intent.privacyWarning);
    const missing=intent.unresolved(checks);
    if(missing.length)console.log('Keep provisional · '+missing.length+(missing.length===1?' open condition.':' open conditions.'));
    for(const c of checks)console.log(intent.explainCondition(c));
    const view=display.present(pack,{...hit,record,conditions:checks},question);
    if(view.context)console.log('Setup and access · '+view.context);
    if(view.terms&&view.terms!==view.access)console.log('Access terms · '+view.terms);
    if(record.route)console.log('Deployment · '+record.route);
    if(view.check&&view.check!==info?.note&&view.check!==info?.support?.needs&&!view.conflicts.includes(view.check))console.log(view.checkLabel+' · '+view.check);
    console.log('Starting material · '+(record.given||record.uses||'Check the source.'));
    console.log('Stated result · '+(record.produces||record.description||'Check the source.'));
    if(info?.support)console.log('Also needed · '+info.support.needs);
    if(display.useful(info?.note))console.log('Limits · '+info.note);
    if(info?.worked)console.log('Example limits · '+info.worked.limit);
    if(info?.task){
       const t=info.task;
       const scopeOfExample=require('./evidence.cjs').exampleScope(pack,id);
       const taskChecks=intent.conditionReport(scope,scopeOfExample.row,scopeOfExample.review);
       console.log('Multi-step example · '+t.title);
       for(const c of taskChecks)console.log('Example · '+intent.explainCondition(c));
       for(const [label,body]of [['Starts with',t.given],['Intermediate result',t.middle],['Final result',t.produces],
           ['Requires',t.needs],['Limit',t.limit],['Version',t.version],['Source',t.locator+' · '+t.url]])console.log(label+' · '+body);
    }
    for(const c of intent.checksFor(question)){
       const quotes=info?.support?.anchors?.filter(a=>a.field===c.field)||[];
       const label=c.field==='level'?'Output level':c.label;
       console.log(label+' · '+(quotes.length?'Read the excerpt in context.':'No matching source excerpt. Keep provisional.'));
       for(const a of quotes)console.log('“'+a.quote+'” · '+a.url);
    }
    console.log('Check the full source · '+record.url);
    if(opts['--compare']){
      const want=new Set(['input','output']);
      for(const a of info?.support?.anchors||[])if(want.delete(a.field))
         console.log('Evidence · '+a.field+' · “'+a.quote+'” · '+a.url);
      const refs=(info?.sources||[]).filter(v=>v!==record.url);
      if(refs.length)console.log('Further sources · '+refs.slice(0,3).join(' · '));
    }else console.log('This wording check cannot certify a complete answer. Inspect the input, output and every requested condition.');
    return;
  }
  engine=engine||create(pack);
  const result=engine.search(question,{detail});
  const rows = result.rows, matches = new Map(rows.map(x=>[x.record.id,x]));
  const ranked = rows.map(x => x.record.id);
  const eligiblePack=result.location?{...pack,records:rows.map(x=>x.record)}:pack;
  const first = shortlist(eligiblePack, ranked);
  const ids = !second ? first : legacy ? widen(eligiblePack, first, picks, seed) : (deep ? reconsider : bounded)(eligiblePack, ranked, picks, verified, seed);
  if(result.location){
    if(!ranked.length)overview(false);
    console.log(result.location.message);
    if(result.location.kind==='ask')console.log('Ask about the local client, a model on this device or an institution-controlled setup before continuing.');
    if(!ranked.length){if(!result.location.blocked)console.log('No documented match for this setup.');return;}
  }

  if(opts['--proof']!==undefined||verified.length){
    if(legacy||!verified.length)fail('Use --proof with a verified selection only.');
    if(!opts['--proof'])fail('A verified choice requires --proof. Check the full input, output and decisive conditions, or keep it provisional without --verified.');
    const proof=JSON.parse(opts['--proof']);
    if(!proof||Array.isArray(proof)||Object.keys(proof).length!==verified.length||verified.some(id=>!Object.hasOwn(proof,id)))fail('Provide one proof for each verified ID.');
    for(const id of verified){
      require('./evidence.cjs').verifyEvidence(pack,question,id,proof[id]);
      if(detail&&(!matches.get(id)?.clarification?.found||!engine.details.quoted(proof[id],detail)))fail('The selected detail needs support in the record and the cited passages. Keep the choice provisional.');
    }
  }
  const per = whole(opts['--per'], '--per', 1, 200, second ? 100 : FIRST);
  const pages = Math.max(1, Math.ceil(ids.length / per));
  const page = whole(opts['--page'], '--page', 1, pages, 1);
  const byId = new Map(pack.records.map(r => [r.id, r]));
  const weak = new Set(rows.filter(x => x.weak).map(x => x.record.id));
  const clip = (text, n) => { const s = String(text || 'unspecified').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const summary=id=>display.present(pack,matches.get(id)||{record:byId.get(id)},question);
  const line = id => {
    const r = byId.get(id);
    const material=r.type==='rca'?[require('../src/model_location.js').deviceInterface(pack.locations?.[id],result.location?.kind)||r.section,r.access].filter(Boolean).join(' · '):r.given;
    return [r.id, names[r.type] || r.type || 'Record', clip(r.name, 60), summary(id).context || clip(r.section, 28),
      clip(material, 95) + ' → ' + clip(r.produces || r.uses, 130)+(pack.pilot.records[id]?.task?' | Example · '+pack.pilot.records[id].task.title:'')].join(' | ');
  };
  const sh = text => "'" + String(text).replaceAll("'", "'\\''") + "'";
  const again = extra => 'node scripts/navigate.cjs ' + sh(question) + (detail?' --detail '+sh(detail):'') +
    (second ? ' --after ' + sh(JSON.stringify(picks)) + (legacy ? ' --legacy' : deep ? ' --deep' : '') + ' --seed ' + seed : '') + extra;
  const pageHint = () => console.log('Next page: ' + again(' --page ' + (page + 1) + (opts['--per'] !== undefined ? ' --per ' + per : '')));
  const NOTHING = 'Nothing is stored between calls: repeat the same question and options to see the same list.';
  const HEAD = 'id | kind | name | setup or field | input → output';
  const INSPECT = 'Inspect a record: node scripts/find.cjs --id ID';
  const shown = ids.slice((page - 1) * per, page * per);

  if (!second) {
    const weakFirst = first.filter(id => weak.has(id)).length;
    console.log('First reading list · ' + ids.length + ' candidates in ranked order · page ' + page + ' of ' + pages +
      '. A word match alone cannot establish suitability.');
    overview(ids.length > 0);
    if(!ids.length) {
      console.log(guide.empty+' '+guide.next);
      console.log("To inspect all eligible records, use " + again('') + " --after '[]' --deep --per 200");
      console.log(NOTHING);
      return;
    }
    const remind=display.reminder(question);
    if(remind)console.log(remind);
    for (const note of result.view.details) console.log(note);
    console.log('Weak matches: ' + weakFirst + ' of ' + ids.length + ' share little with the question; their rows end in "weak".' +
      (ids.length && weakFirst === ids.length ? ' Every candidate here is weak, and choosing none is a valid answer.' : ''));
    console.log(guide.retry);
    console.log(HEAD+' | match | key limit if recorded');
    for (const id of shown) {
      const row = matches.get(id);
      const note=summary(id).check;
      const tier = ({documented:'input and result tags',conditional:'tags with conditions',partial:'related step',exploratory:'wording match'})[row.tier]||row.tier;
      console.log(line(id)+' | '+tier+(note?' | '+clip(note,170):'')+(weak.has(id) ? ' | weak' : ''));
    }
    console.log(INSPECT);
    if(!detail)console.log('Optional details · '+again(' --details'));
    console.log('Check open conditions · '+again(' --check ID'));
    if (page < pages) pageHint();
    else console.log('Choose up to ' + MAX_PICKS + ' IDs, or none. Then: ' + again('') + " --after '[\"ID\"]'   (use '[]' if none fits). " +
      "Add --verified '[\"ID\"]' with --proof only after checking the actual input, complete output and constraints. See --help.");
    console.log(NOTHING);
    return;
  }

  if (legacy) {
    if (picks.length) { console.log('Selection of ' + picks.length + ' received. No further candidates are listed after a non-empty selection.'); overview(); return; }
    console.log('Wider reading list · ' + ids.length + ' other records · shuffled, seed ' + seed + ' · page ' + page + ' of ' + pages +
      '. The order carries no ranking. This includes records with no matching words.');
  } else if (verified.length) {
    console.log('Reader decision · ' + verified.length + (verified.length === 1 ? ' full choice.' : ' full choices.') + ' No second list.');
    overview();
    console.log('Record excerpts matched. This checks wording only. The reader is responsible for the interpretation. If a check was partial, omit --verified and --proof. ' + NOTHING);
    return;
  } else if (!deep) {
    if(picks.length){
      console.log('Possible step only · ' + picks.length + (picks.length === 1 ? ' choice.' : ' choices.') + ' No full claim. No second list.');
      overview();
      console.log('State the supported contribution and what is missing. If one input detail could change the choice, ask about it.');
      for(const id of picks){
         const record=pack.pilot.records[id];
         for(const c of intent.unresolved(matches.get(id)?.conditions||[]))console.log(intent.explainCondition(c));
         console.log('Check ' + id + ' · '+(record?.support?.needs||record?.note||'Check the starting material and output against the source.'));
      }
      console.log('For an independent second decision including conventional tools, add --deep.');
      return;
    }
    if(!ids.length){
      overview(false);
      console.log('No other text matches. '+guide.next);
      console.log('Ask for the missing material or output, or explain the gap. A full catalogue read is available with --deep.');
      return;
    }
    console.log('Additional matches · ' + ids.length + ' other records · shuffled, seed ' + seed + ' · page ' + page + ' of ' + pages + '.');
    console.log('Inspect the contribution from your starting material. None is a valid result. For a full catalogue read, use --deep.');
  } else if (!picks.length) {
    console.log('Second reading list · ' + ids.length + ' records · every eligible record, the first list included · shuffled, seed ' + seed +
      ' · page ' + page + ' of ' + pages + '.');
    console.log('The order carries no ranking, and most records share no wording with the question. Decide afresh. ' +
      'A record you passed over earlier may be reconsidered. Choosing none remains a valid answer.');
  } else {
    console.log('Second reading list · ' + ids.length + ' records · the first ' + Math.min(FOCUS,ranked.length) + (result.location?' candidates meeting the location requirement':' ranked candidates and all conventional tools') + ' · shuffled, seed ' + seed +
      ' · page ' + page + ' of ' + pages + '.');
    console.log('Your ' + picks.length + ' provisional ' + (picks.length === 1 ? 'choice is' : 'choices are') + ' in this list, unmarked. ' +
      'Reassess each against the alternatives here. Do not assume an earlier choice works: keep it only if its record supports the requested result, otherwise replace or drop it. ' +
      'The order carries no ranking. Choosing none remains a valid answer.');
  }
  overview(ids.length > 0);
  if(!ids.length) console.log(guide.next);
  if(pages>1&&page===1&&per<200)console.log('For longer pages, pass --per 200 from page 1. Keep that setting for the remaining pages.');
  console.log(HEAD+' | evidence | recorded limitation when available');
  for(const id of shown){
     const note=summary(id).check;
     const match=matches.get(id);
     const tier=match?({documented:'input and result tags',conditional:'tags with conditions',partial:'related step',exploratory:'wording match'})[match.tier]:'no text match';
     console.log(line(id)+' | '+(tier||'check record')+(match?.weak?' · weak overlap':'')+(note?' | '+clip(note,170):''));
  }
  console.log(INSPECT);
  if (page < pages) pageHint();
  else console.log('End of list. Give your final answer: up to ' + MAX_PICKS + ' IDs, or none.');
  console.log(NOTHING);
}
