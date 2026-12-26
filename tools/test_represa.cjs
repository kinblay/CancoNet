// Proves locals de la lògica del joc, sense àudio, xarxa ni credencials.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts=[...src.matchAll(/<script>([\s\S]*?)<\/script>/g)];
for (const [,s] of scripts)new vm.Script(s);
const context=vm.createContext({URLSearchParams,URL,console,location:{search:'?utm_source=instagram'},Date,Math,assert});
const run=code=>vm.runInContext(code,context,{timeout:2500});
function lines(start,until){const i=src.indexOf(start),e=src.indexOf(until,i+1);assert(i>=0&&e>i,start);return src.slice(i,e)}
run(lines("const SONGS_CA=[","const ALL_SONGS="));
run(lines('const CN_PERFILS=', 'function seededShuffle'));
run(lines('function seededShuffle','\n'));
run(lines('function cnDailySeed','function onStartWithStyle'));
run(lines('function doStartWithStyle','function showPregameShopHint'));
run(lines('function useAidHintDecade()','\n}').concat('\n}'));
run(lines('function getWrongAuthors(','\n'));
run(lines('function getWrongTitles(','\n'));
run(lines('function getWrongYears(','\n'));
run(`
let events=[],notes=1,queue=[];
const G={lang:'ca',usedAidsThisLevel:{}},localStorage={getItem(){return null}};
const norm=s=>s.toLowerCase(),toast=()=>{},renderGameAids=()=>{};
function telTrackEvent(type,obj){events.push({type,obj})}
function consumePendingAid(){notes--;return true}
function initGame(list){queue=list}
for(const [lang,pool] of Object.entries(SONGS_BY_LANG)){
 G.lang=lang;
 const clean=cnCurated(lang);
 const counts={};
 for(const s of clean){counts[s.a]=(counts[s.a]||0)+1;assert(s.t&&s.a&&s.dzId);assert(counts[s.a]<=10)}
 console.log(lang,clean.length,'peces',STYLES[lang].map(x=>x.id+' '+cnStylePool(lang,x.id).length).join(', '));
 const pairs=new Set(clean.map(x=>x.a.toLowerCase()+'-'+x.t.toLowerCase()));
 assert.equal(pairs.size,clean.length);
 if(lang==='ca'){
  assert(clean.every(s=>Number.isInteger(s.y)&&s.y>=1900&&s.y<=new Date().getFullYear()),'Anys del catàleg català');
  assert(STYLES.ca.every(o=>cnStylePool(lang,o.id).length>=10),'Estil català amb massa poques peces');
  assert(clean.every(s=>STYLES.ca.some(o=>o.id===s.st)));
  assert.equal(clean.filter(x=>x.t==='Camins'&&x.a==='Sopa de Cabra').length,1);
  assert.equal(clean.find(x=>x.id===1016).y,1991);
  assert.equal(clean.find(x=>x.id===1097).y,1968);
  assert(!clean.some(s=>[1185,1186,1187].includes(s.id)));
 }
 for(const style of STYLES[lang]){
  queue=[];events=[];doStartWithStyle(style.id);
  if(cnStylePool(lang,style.id).length<10){assert.equal(events.length,0);continue}
  assert.equal(events.length,1);assert(queue.length>=10);
  assert(queue.every(s=>style.id==='all'||s.st===style.id));
 }
 events=[];onDaily();assert.equal(events.length,1);const order=queue.map(q=>q.id).join('-');onDaily();
 assert.equal(order,queue.map(q=>q.id).join('-'));assert(queue.every(s=>s.st===G.style||G.style==='all'));
 for(const s of clean){
  const authors=getWrongAuthors(s.a,pool),titles=getWrongTitles(s,pool);
  assert(new Set(authors).size===2 && !authors.includes(s.a));assert(new Set(titles).size===2 && !titles.includes(s.t));
  if(s.y)assert(getWrongYears(s.y,7).includes(s.y))
 }
}
G.song={};useAidHintDecade();assert.equal(notes,1);
G.song={y:2001};useAidHintDecade();assert.equal(notes,0);useAidHintDecade();assert.equal(notes,0);
assert(CN_REPTES.length>=12&&CN_REPTES.length%3===0);
`);
const clearScripts=src.replace(/<script>[\s\S]*?<\/script>/g,'');
const ids=[...clearScripts.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
for(const id of ['s-login','s-modes','s-express','ex-options','ex-end','modal-report','sty-grid'])assert.equal(ids.filter(x=>x===id).length,1);
for(const k of ['instagram.com/canconet','tiktok.com/@canconet','twitter.com/canconet',"go('s-zone')",'G.timerInt'])assert(!src.includes(k),k);
assert(!/telTrackEvent\('start_game'.*?;telTrackEvent\('start_game'/.test(src));
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');new vm.Script(sw);
console.log('OK ·',scripts.length,'scripts del joc, filtres, límits, pistes i duplicats');
