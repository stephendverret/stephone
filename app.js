// Stephone 4.2 — screens and logic. Runs as a preview with sample data unless config.js sets SV_CONFIG.firebase.
{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => (n < 0 ? '−$' : '$') + Math.abs(+n || 0).toLocaleString('en-US', {maximumFractionDigits: 0});
const kmoney = n => Math.abs(n) >= 10000 ? (n < 0 ? '−$' : '$') + (Math.abs(n)/1000).toFixed(1).replace(/\.0$/, '') + 'k' : money(n);
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const TODAY = ymd(new Date()), YESTERDAY = addDays(-1);
const parseDay = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const nice = s => parseDay(s).toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric'});
const dayLabel = s => s === TODAY ? 'Today' : s === addDays(1) ? 'Tomorrow' : nice(s);
const hm = d => d.toLocaleTimeString('en-US', {hour:'numeric', minute:'2-digit'}).replace(':00', '').replace(' ', '').toLowerCase();
const hm24 = s => { if (!s) return ''; const [h,m] = s.split(':').map(Number); const d = new Date(); d.setHours(h, m); return hm(d); };
const daysUntil = s => Math.round((parseDay(s) - parseDay(TODAY)) / 864e5);
const uid = () => Math.random().toString(36).slice(2, 9);
const CFG = self.SV_CONFIG || null;
const isSunday = new Date().getDay() === 0;
const weekIdx = () => (new Date().getDay() + 6) % 7;

/* ================= sample data (preview only) ================= */
const at = (n, h, m=0) => { const d = new Date(); d.setDate(d.getDate()+n); d.setHours(h, m, 0, 0); return d.toISOString(); };
const SAMPLE = {
  routine: [
    {id:'r1', t:'Coffee outside, no phone', url:'', done:true},
    {id:'r2', t:'10-minute stretch', url:'https://www.youtube.com/results?search_query=10+minute+morning+stretch', done:true},
    {id:'r3', t:'Read the brief: horoscope, tarot, affirmation', url:'', done:false},
    {id:'r4', t:'Walk the dog', url:'', done:false},
    {id:'r5', t:'Check money and schedule', url:'', done:false}],
  streak: {count:6, last:YESTERDAY},
  journal: {[addDays(-1)]:'Good day at work.', [addDays(-2)]:'Finished sanding the cedar. Platform is looking right.', [addDays(-4)]:'Grateful for a slow morning with the dog.'},
  countdowns: [{id:'d1', name:'Van shopping', date:addDays(40)}, {id:'d2', name:'New Year\'s camp trip', date:addDays(25)}, {id:'d3', name:'Big handoff', date:addDays(55)}],
  accounts: [{id:'a1', name:'Checking', bal:4820}, {id:'a2', name:'Savings', bal:12650}, {id:'a3', name:'Credit card', bal:-1240}],
  bills: [{id:'b1', name:'Phone', amt:85, due:addDays(3), every:'monthly'}, {id:'b2', name:'Car insurance', amt:142, due:addDays(9), every:'monthly'}, {id:'b3', name:'Storage unit', amt:110, due:addDays(16), every:'monthly'}],
  subs: [{id:'q1', name:'Music streaming', amt:10.99, cycle:'monthly', renews:addDays(12)}, {id:'q2', name:'Cloud storage', amt:2.99, cycle:'monthly', renews:addDays(4)}, {id:'q3', name:'Video streaming', amt:139, cycle:'yearly', renews:addDays(80)}],
  habits: [{id:'h1', name:'Drink water', log:{[addDays(-1)]:1, [addDays(-2)]:1, [addDays(-3)]:1}}, {id:'h2', name:'10 minutes outside', log:{[addDays(-1)]:1}}, {id:'h3', name:'Read', log:{}}],
  checkins: Object.fromEntries(Array.from({length:13}, (_, i) => [addDays(i-13), {energy:[3,4,3,2,4,5,3,4,3,4,4,2,3][i], mood:[4,4,3,3,4,5,4,4,3,5,4,3,4][i]}])),
  mealplan: {Mon:'Chicken and rice bowls', Tue:'Tacos', Wed:'Red beans and rice', Thu:'Leftovers', Fri:'Out', Sat:'Grill night', Sun:'Gumbo'},
  groceries: ['Chicken thighs','Rice','Tortillas','Red beans','Onions','Bell peppers','Celery','Andouille'].map((t,i) => ({id:'gr'+i, t, done:i<2})),
  vans: [{id:'vn1', name:'2019 Transit 350 AWD high roof', price:38500, miles:61000, url:'', notes:'Clean, dealer'}, {id:'vn2', name:'2017 Sprinter 2500 4x4 high roof', price:44900, miles:88000, url:'', notes:'Needs tires'}],
  dog: [{id:'dg1', date:addDays(-20), type:'Vet', text:'Checkup, all good'}, {id:'dg2', date:addDays(-5), type:'Meds', text:'Flea and tick dose'}],
  budget: [{id:'g1', cat:'Groceries', limit:500, spent:312}, {id:'g2', cat:'Eating out', limit:250, spent:268}, {id:'g3', cat:'Gas', limit:200, spent:96}, {id:'g4', cat:'Gear and camping', limit:150, spent:40}],
  goals: [{id:'o1', name:'Van fund', target:15000, saved:6200, by:addDays(45)}, {id:'o2', name:'Emergency cushion', target:10000, saved:7400, by:addDays(180)}],
  income: [{id:'i1', source:'Client invoice', amt:1500, date:addDays(-6)}, {id:'i2', source:'Consulting session', amt:400, date:addDays(-14)}],
  nw: Array.from({length:60}, (_, i) => ({d:addDays(i-60), v:Math.round(30200 + i*38 + Math.sin(i/4)*420 + (i>40?-300:0))})),
  workouts: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i) => ({id:'w'+i, day:d, plan:['Upper body + 20 min walk','Zone 2 cardio, 35 min','Lower body + core','Rest or easy hike','Full body circuit','Long walk or bike','Rest + mobility'][i], done:i<2})),
  meals: [{id:'m1', date:TODAY, name:'Eggs, toast, fruit', cal:520, protein:32}, {id:'m2', date:TODAY, name:'Chicken and rice bowl', cal:740, protein:48}],
  targets: {cal:2400, protein:160},
  shifts: [{id:'s1', date:TODAY, start:'15:00', end:'23:00', where:'Restaurant'}, {id:'s2', date:addDays(1), start:'15:00', end:'23:00', where:'Restaurant'}, {id:'s3', date:addDays(4), start:'15:00', end:'23:00', where:'Restaurant'}],
  projects: [
    {id:'p1', name:'Truck sleeping platform', status:'Cedar cut, finishing next', tasks:[{id:'t1', t:'Sand and seal cedar', done:true}, {id:'t2', t:'Install drawer slides', done:false}, {id:'t3', t:'Mattress foam to size', done:false}], costs:[{id:'c1', t:'Cedar boards', amt:240}, {id:'c2', t:'Slides and hardware', amt:85}], photos:[]},
    {id:'p2', name:'Trailer camper build', status:'Insulation stage', tasks:[{id:'t4', t:'Order insulation panels', done:false}, {id:'t5', t:'Wire 12V system', done:false}], costs:[{id:'c3', t:'Trailer', amt:2500}], photos:[]},
    {id:'p3', name:'Side project', status:'Signing up restaurants', tasks:[{id:'t6', t:'Demo video', done:false}], costs:[], photos:[]}],
  assets: [{id:'x1', name:'Truck', kind:'Vehicle', value:14000, note:'Cedar sleeping platform'}, {id:'x2', name:'Cargo trailer', kind:'Trailer', value:2500, note:'Camper conversion'}],
  maint: [{id:'n1', t:'Truck oil change', due:addDays(5), every:90}, {id:'n2', t:'Vet checkup', due:addDays(12), every:180}, {id:'n3', t:'Trailer wheel bearings', due:addDays(40), every:365}],
  watch: [{id:'v1', name:'Waxed canvas jacket', url:'', target:180, price:228}, {id:'v2', name:'Portable power station', url:'', target:600, price:579}],
  packs: [
    {id:'k1', name:'Car camping', items:['Sleeping bag','Pillow','Headlamp','Camp stove + fuel','Cast iron','Water jug','Cooler + ice','Dog bowl and food','Camp chairs','First aid kit','Recovery strap','Tire inflator'].map((t,i) => ({id:'ki'+i, t, done:i<3}))},
    {id:'k2', name:'Weekend away', items:['Charger','Toiletries','Two outfits','Rain shell','Book'].map((t,i) => ({id:'kj'+i, t, done:false}))}],
  music: [{id:'u1', name:'Morning Coffee', url:''}, {id:'u2', name:'Road Trip', url:''}, {id:'u3', name:'Workout Mix', url:''}],
  settings: {}
};
const SAMPLE_R = {
  brief: {date:TODAY, kind:isSunday?'weekly':'daily',
    brief:'Work tonight from 3 to 11, and again tomorrow. The phone bill ($85) comes due in three days. Eating out is $18 over for the month, so groceries carry the rest of it.\nToday is lower body and core; you slept 6.8 hours, so keep it moderate. The van fund needs about $1,270 a week to hit its date, and the power station on your watchlist just dropped under your target.',
    horoscope:'Steady, practical energy today. Finish one thing before starting the next.', tarot:'Six of Pentacles: what you give comes back around.', affirmation:'I build steadily, and abundance flows through me to others.'},
  events: [{title:'Client check-in call', start:at(0,10)}, {title:'Staff meeting', start:at(1,14)}, {title:'Call with the van seller', start:at(2,12,30)}],
  music: {recent:[{name:'Morning Coffee', sub:'Playlist', id:'', type:'playlists'}, {name:'Road Trip', sub:'Playlist', id:'', type:'playlists'}, {name:'Workout Mix', sub:'Your library', id:'', type:'playlists'}], recs:[{name:'Chill Mix', sub:'Made for you', id:'', type:'playlists'}]},
  health: Array.from({length:14}, (_, i) => ({date:addDays(i-13), steps:[6200,8400,5100,9900,7300,11200,4800,8800,6600,10400,7900,5600,9200,3100][i], sleep:[7.1,6.4,7.8,6.9,7.2,8.1,6.2,7.4,6.8,7.7,7.0,6.5,7.3,6.8][i], active:[420,610,350,720,480,830,300,640,450,760,560,380,690,210][i], rhr:[62,61,63,60,61,59,64,60,61,59,60,62,60,61][i], workouts:i%2?[{type:'Strength', min:40}]:[]})),
  biz: {mrr:450, last30:520, customers:6, available:380},
  news: [
    {source:'Outside', kind:'news', title:'A beginner\'s guide to winter car camping', link:'#'},
    {source:'Wired', kind:'news', title:'The best portable power stations, tested', link:'#'},
    {source:'Gear Patrol', kind:'shop', title:'Waxed canvas jackets worth buying this winter', link:'#'},
    {source:'Uncrate', kind:'shop', title:'A cast-iron camp kitchen set', link:'#'},
    {source:'Huckberry', kind:'shop', title:'New arrivals: flannel and boots', link:'#'},
    {source:'Outside', kind:'news', title:'How to pick a campsite that stays dry', link:'#'}],
  videos: [{title:'Overland rig walkaround', channel:'Your subscriptions', link:'#'}, {title:'Small trailer camper build, part 4', channel:'Your subscriptions', link:'#'}, {title:'Restaurant P&L basics', channel:'Your subscriptions', link:'#'}],
  weather: {temp:58, hi:64, lo:47, text:'Partly cloudy', place:'Sample location', sunrise:at(0,6,52), sunset:at(0,17,14)}
};
const EMPTY = {routine:[], streak:{count:0, last:''}, journal:{}, countdowns:[], accounts:[], bills:[], budget:[], goals:[], income:[], nw:[], workouts:SAMPLE.workouts.map(w => ({...w, plan:'', done:false})), meals:[], targets:{cal:0, protein:0}, shifts:[], projects:[], assets:[], maint:[], watch:[], packs:[], music:[], subs:[], habits:[], checkins:{}, mealplan:{}, groceries:[], vans:[], dog:[], settings:{}};
const KEYS = Object.keys(EMPTY);

let S = {};
const R = {feed:{items:[], failed:[]}, videos:[], bank:null, weather:null, brief:null, briefLoading:false, events:[], music:null, health:[], biz:null};
let live = null, feedFilter = 'all';

function loadPreview(){
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('sv-preview3') || '{}'); } catch(e) {}
  S = {...structuredClone(SAMPLE), ...saved};
  Object.assign(R, {feed:{items:SAMPLE_R.news, failed:[]}, videos:SAMPLE_R.videos, weather:SAMPLE_R.weather, brief:SAMPLE_R.brief, events:SAMPLE_R.events, health:SAMPLE_R.health});
}
function save(key){
  if (live) return live.save(key, S[key]);
  try { const o = {}; KEYS.forEach(k => o[k] = S[k]); localStorage.setItem('sv-preview3', JSON.stringify(o)); } catch(e) {}
}

/* ================= derived numbers ================= */
const money2 = n => '$' + (+n || 0).toFixed(2);
const subsMonthly = () => S.subs.reduce((a, x) => a + (+x.amt||0) * ({monthly:1, yearly:1/12, weekly:52/12})[x.cycle||'monthly'], 0);
function rollDate(d, every){ const x = parseDay(d); if (every === 'weekly') x.setDate(x.getDate()+7); else if (every === 'yearly') x.setFullYear(x.getFullYear()+1); else x.setMonth(x.getMonth()+1); return ymd(x); }
const accts = () => R.bank ? R.bank.accounts : S.accounts;
const netWorth = () => accts().reduce((a,b) => a + (+b.bal||0), 0) + S.assets.reduce((a,b) => a + (+b.value||0), 0);
const cashOnHand = () => accts().filter(a => a.bal > 0).reduce((a,b) => a + b.bal, 0);
const streakNow = () => (S.streak?.last === TODAY || S.streak?.last === YESTERDAY) ? S.streak.count : 0;
const spentOf = g => R.bank?.spending?.[g.cat.toLowerCase()] ?? g.spent;
function moon(d = new Date()){
  const syn = 29.530588853, age = (((d - Date.UTC(2000,0,6,18,14)) / 864e5) % syn + syn) % syn, f = age / syn;
  const names = ['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'];
  return {name:names[Math.floor(f*8 + .5) % 8], lit:(1 - Math.cos(2*Math.PI*f)) / 2, waxing:f < .5};
}
function moonSvg(m){
  // lit part drawn as a circle with an ellipse terminator
  const rx = Math.abs(1 - 2*m.lit) * 7, side = m.waxing ? 1 : 0, sweep = m.lit > .5 ? (m.waxing ? 0 : 1) : (m.waxing ? 1 : 0);
  return `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#24432f" stroke="#e6d9c2" stroke-width="1"/><path d="M8 1 A7 7 0 0 ${side} 8 15 A${rx} 7 0 0 ${sweep} 8 1" fill="#e6d9c2"/></svg>`;
}
const sunSvg = up => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 13h14" stroke="#e88a5a" stroke-width="2"/><circle cx="8" cy="12" r="4" fill="#e88a5a"/><path d="M8 ${up?'1v4M5 4l3-3 3 3':'1v4M5 2l3 3 3-3'}" stroke="#e6d9c2" stroke-width="1.6" fill="none"/></svg>`;

/* ================= sheet (forms, dialogs, Ask, Settings) ================= */
function sheet(html, onSubmit){
  const f = $('#sheetForm'); f.innerHTML = html;
  f.onsubmit = e => { e.preventDefault(); onSubmit && onSubmit(f); };
  f.querySelectorAll('[data-close]').forEach(b => b.onclick = closeSheet);
  $('#sheet').classList.add('open');
  const first = f.querySelector('input,textarea'); first && first.focus();
}
function closeSheet(){ $('#sheet').classList.remove('open'); }
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
const alertSheet = msg => sheet(`<p>${esc(msg)}</p><button type="button" class="btn" data-close>OK</button>`);

const FORMS = {
  routine: ['Add a routine step', [['t','Step'],['url','Link or video (optional)','url']]],
  countdowns: ['Add a countdown', [['name','What you\'re counting down to'],['date','Date','date']]],
  accounts: ['Add an account', [['name','Account'],['bal','Balance (negative for debt)','number']]],
  bills: ['Add a bill', [['name','Bill'],['amt','Amount','number'],['due','Next due date','date'],['every','Repeats','select:monthly|weekly|yearly|once']]],
  subs: ['Add a subscription', [['name','Subscription'],['amt','Price','number'],['cycle','Billed','select:monthly|yearly|weekly'],['renews','Next renewal','date']]],
  habits: ['Add a habit', [['name','Habit']]],
  vans: ['Add a van listing', [['name','Year, make, model'],['price','Price','number'],['miles','Miles','number'],['url','Listing link','url'],['notes','Notes']]],
  dog: ['Add to the dog log', [['type','Type','select:Vet|Meds|Food|Grooming|Note'],['text','What happened'],['date','Date','date']]],
  grocery: ['Add groceries', [['t','Items, separated by commas']]],
  budget: ['Add a budget category', [['cat','Category'],['limit','Monthly limit','number'],['spent','Spent so far','number']]],
  goals: ['Add a savings goal', [['name','Goal'],['target','Target amount','number'],['saved','Saved so far','number'],['by','Target date','date']]],
  income: ['Log income', [['source','From'],['amt','Amount','number'],['date','Date','date']]],
  meals: ['Log a meal', [['name','What you ate'],['cal','Calories','number'],['protein','Protein (g)','number']]],
  shifts: ['Add a shift', [['where','Where / what'],['date','Date','date'],['start','Start','time'],['end','End','time']]],
  projects: ['Add a project', [['name','Project'],['status','Status / next step']]],
  assets: ['Add an asset', [['name','Item'],['kind','Type'],['value','Est. value','number'],['note','Notes']]],
  maint: ['Add a maintenance reminder', [['t','What'],['due','Next due','date'],['every','Repeat every (days, 0 for once)','number']]],
  watch: ['Watch an item', [['name','Item'],['url','Product link','url'],['target','Alert me under','number'],['price','Current price (optional)','number']]],
  packs: ['New packing list', [['name','List name'],['items','Items, separated by commas']]],
  targets: ['Your daily targets', [['cal','Calorie target','number'],['protein','Protein target (g)','number']]],
  task: ['Add a task', [['t','Task']]],
  cost: ['Add a cost', [['t','What'],['amt','Amount','number']]],
  item: ['Add an item', [['t','Item']]],
  deposit: ['Add to this goal', [['amt','Amount added','number']]],
  music: ['Add a playlist', [['name','Playlist name'],['url','Apple Music link (Share → Copy Link)','url']]],
  price: ['Update price', [['price','Current price','number']]],
  balance: ['Update balance', [['bal','Balance (negative for debt)','number']]]
};
function openForm(key, onSave, cur = {}){
  const [title, fields] = FORMS[key];
  sheet(`<h2>${esc(title)}</h2>` + fields.map(([n,l,t], i) => String(t).startsWith('select:')
      ? `<label>${esc(l)}<select name="${n}">${t.slice(7).split('|').map(o => `<option ${cur[n]===o?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`
      : `<label>${esc(l)}<input name="${n}" type="${t||'text'}" ${t==='number'?'step="any" inputmode="decimal"':''} value="${esc(cur[n] ?? (t==='date'?TODAY:''))}" ${i===0?'required':''}></label>`).join('') +
    `<div style="display:flex;gap:10px"><button class="btn" style="flex:1">Save</button><button type="button" class="btn alt" data-close>Cancel</button></div>`,
    f => { const o = {}; new FormData(f).forEach((v,k) => o[k] = fields.find(x => x[0]===k)[2]==='number' ? +v : v); onSave(o); closeSheet(); render(); });
}
function addTo(key){
  if (key === 'targets') return openForm('targets', o => { S.targets = o; save('targets'); }, S.targets);
  if (key === 'grocery') return openForm('grocery', o => { String(o.t||'').split(',').map(x => x.trim()).filter(Boolean).forEach(t => S.groceries.push({id:uid(), t, done:false})); save('groceries'); });
  if (key === 'habits') return openForm('habits', o => { S.habits.push({id:uid(), name:o.name, log:{}}); save('habits'); });
  openForm(key, o => {
    if (key === 'meals') o.date = TODAY;
    if (key === 'projects') Object.assign(o, {tasks:[], costs:[], photos:[]});
    if (key === 'packs') o.items = String(o.items||'').split(',').map(t => t.trim()).filter(Boolean).map(t => ({id:uid(), t, done:false}));
    S[key].push({id:uid(), ...o}); save(key);
  });
}

/* ================= shared bits ================= */
const sec = (t, key, label='Add') => `<h2 class="sec">${t}${key ? `<button class="add" data-add="${key}">+ ${label}</button>` : ''}</h2>`;
const ph = (t, key, label='Add') => `<h2>${t}${key ? `<button class="add" data-add="${key}">+ ${label}</button>` : ''}</h2>`;
const del = (key, id) => `<button class="x" aria-label="Remove" data-del="${key}" data-id="${esc(id)}">×</button>`;
const sample = () => live ? '' : '<p class="note">Sample content. Your real data shows here once the app is live.</p>';
const meter = (p, over) => `<div class="meter"><i class="${over?'over':''}" style="width:${Math.max(0,Math.min(100,p*100))}%"></i></div>`;
const tile = (label, val, hot, href) => `<${href?`a href="${href}"`:'div'} class="tile ${hot?'hot':''}"><span>${esc(label)}</span><b>${val}</b></${href?'a':'div'}>`;
const evDay = e => ymd(new Date(e.start));

function summary(){
  return {
    today: TODAY, weekday: new Date().toLocaleDateString('en-US', {weekday:'long'}), sign: CFG?.sign || 'Taurus', moon: moon().name,
    weather: R.weather, shifts: S.shifts.filter(s => s.date >= TODAY && s.date <= addDays(7)),
    events: R.events.slice(0, 15).map(e => ({title:e.title, start:e.start})), countdowns: S.countdowns,
    bills: S.bills.filter(b => b.due <= addDays(14)), budget: S.budget.map(g => ({cat:g.cat, limit:g.limit, spent:spentOf(g)})),
    accounts: accts().map(a => ({name:a.name, bal:a.bal})), netWorth: netWorth(), netWorth30dAgo: (S.nw.find(n => n.d >= addDays(-30)) || {}).v,
    goals: S.goals, income: S.income.slice(-10), business: R.biz,
    workoutToday: S.workouts[weekIdx()], workoutsDone: S.workouts.filter(w => w.done).length,
    mealsToday: S.meals.filter(m => m.date === TODAY), targets: S.targets, health: R.health.slice(-7),
    projects: S.projects.map(p => ({name:p.name, status:p.status, open:(p.tasks||[]).filter(t => !t.done).map(t => t.t)})),
    maintenance: S.maint.filter(m => m.due <= addDays(30)), watchlist: S.watch, routine: S.routine.map(r => ({t:r.t, done:r.done})),
    routineStreak: streakNow(), journal: Object.entries(S.journal||{}).sort().slice(-5)
  };
}

/* ================= headers ================= */
function heroToday(){
  const w = R.weather, m = moon(), h = new Date().getHours();
  const done = S.routine.filter(r => r.done).length;
  const nextBill = [...S.bills].filter(b => b.due >= TODAY).sort((a,b) => a.due.localeCompare(b.due))[0];
  const steps = R.health[R.health.length-1];
  const cd = [...S.countdowns].filter(c => c.date >= TODAY).sort((a,b) => a.date.localeCompare(b.date))[0];
  return `<div class="bar1"><span class="brand">Stephone<b>4.2</b></span><button class="iconbtn" id="setBtn">Settings</button></div>
    <div class="hgrid">
      <div class="me"><div><div class="date">${new Date().toLocaleDateString('en-US', {weekday:'long', month:'long', day:'numeric'})}</div>
        <h1 class="hello">${h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'}, Stephen</h1></div></div>
      <div><div class="temp">${w ? Math.round(w.temp) + '°' : '--°'}</div>
        <div class="wx">${w ? `${esc(w.text)} · H ${Math.round(w.hi)}° L ${Math.round(w.lo)}°${w.place?' · '+esc(w.place):''}` : 'Weather appears once your location is set'}</div>
        <div class="sky">${w?.sunrise ? `<span>${sunSvg(true)} ${hm(new Date(w.sunrise))}</span><span>${sunSvg(false)} ${hm(new Date(w.sunset))}</span>` : ''}<span>${moonSvg(m)} ${m.name}</span></div></div>
    </div>
    <div class="strip" aria-label="Today at a glance">
      ${tile('Routine', `${done}/${S.routine.length}`)}
      ${tile('Streak', `${streakNow()} day${streakNow()===1?'':'s'}`)}
      ${tile('Cash on hand', kmoney(cashOnHand()), false, '#money')}
      ${nextBill ? tile(`${nextBill.name} due`, daysUntil(nextBill.due) === 0 ? 'today' : `${daysUntil(nextBill.due)}d`, daysUntil(nextBill.due) <= 3, '#money') : ''}
      ${steps ? tile('Steps', (steps.steps||0).toLocaleString(), false, '#health') : ''}
      ${cd ? tile(cd.name, `${daysUntil(cd.date)}d`) : ''}
    </div>`;
}
function heroPage(title, tiles){
  return `<div class="bar1"><span class="brand">Stephone<b>4.2</b></span><button class="iconbtn" id="setBtn">Settings</button></div>
    <div class="pagehead"><h1>${title}</h1></div><div class="strip">${tiles.join('')}</div>`;
}

/* ================= TODAY ================= */
function timeline(days){
  const rows = [];
  for (const d of days) {
    const items = [
      ...S.shifts.filter(s => s.date === d).map(s => ({k:s.start, t:hm24(s.start), what:s.where, sub:`until ${hm24(s.end)}`, c:'shift', id:s.id, del:'shifts'})),
      ...R.events.filter(e => evDay(e) === d).map(e => { const x = new Date(e.start); return {k:x.toTimeString().slice(0,5), t:hm(x), what:e.title, sub:e.where||'calendar', c:'cal'}; }),
      ...S.bills.filter(b => b.due === d || (d === TODAY && b.due < TODAY)).map(b => ({k:'00:00', t:'due', what:`${b.name} · ${money(b.amt)}`, sub:b.due < TODAY ? 'past due' : 'bill', c:'due'})),
      ...S.maint.filter(m => m.due === d || (d === TODAY && m.due < TODAY)).map(m => ({k:'00:01', t:'due', what:m.t, sub:'maintenance', c:'due', mid:m.id})),
      ...(d === TODAY ? (R.reminders || []).map(r => ({k:'00:02', t:'to do', what:r, sub:'reminder', c:'cal'})) : [])
    ].sort((a,b) => a.k.localeCompare(b.k));
    if (!items.length && days.length > 2) continue;
    rows.push(`<li class="day">${dayLabel(d)}</li>`);
    rows.push(...(items.length ? items : [{t:'', what:'Open day', sub:'', c:''}]).map(i => `<li><span class="t">${esc(i.t)}</span><span class="dot ${i.c}"></span><span>${esc(i.what)}<br><span class="mut">${esc(i.sub)}</span></span>
      ${i.mid ? `<button class="x" title="Done" aria-label="Mark done" data-mdone="${i.mid}">✓</button>` : i.del ? del(i.del, i.id) : '<span></span>'}</li>`));
  }
  return `<ul class="tl">${rows.join('') || '<li class="mut" style="display:block">Nothing scheduled.</li>'}</ul>`;
}
const TAROT = [
  ['The Fool','a fresh start; say yes to something new'],['The Magician','you already have the tools; use them'],['The High Priestess','trust what you know before you can explain it'],
  ['The Empress','tend what you are growing; it is working'],['The Emperor','structure frees you; set the plan'],['The Hierophant','learn from people who have done it'],
  ['The Lovers','choose with your whole heart'],['The Chariot','steady will moves you forward'],['Strength','patience beats force today'],
  ['The Hermit','step back and listen'],['Wheel of Fortune','momentum is turning your way'],['Justice','fair deals and clear accounts'],
  ['The Hanged Man','a pause shows a new angle'],['Death','let one chapter close cleanly'],['Temperance','balance and blend; no extremes'],
  ['The Devil','notice what has a grip on you'],['The Tower','a shake-up clears the ground'],['The Star','hope and healing; keep going'],
  ['The Moon','not everything is clear yet; go gently'],['The Sun','warmth, success, a good day'],['Judgement','answer the call you keep hearing'],
  ['The World','something comes full circle'],['Six of Pentacles','what you give comes back around'],['Ace of Pentacles','a seed of real money or opportunity'],
  ['Three of Pentacles','good work with good people'],['Ten of Pentacles','building something that lasts'],['Ace of Cups','an open heart'],
  ['Two of Cups','connection and partnership'],['Ace of Wands','a spark worth following'],['Eight of Wands','things move fast now'],
  ['Ace of Swords','a clear decision'],['Four of Swords','rest is part of the work']];
const AFFIRM = ['I build steadily, and abundance flows through me to others.','I have everything I need for today.','Good things come to me, and I pass them on.',
  'I take care of the people around me, and I am taken care of.','My work matters, and it is getting easier.','I move at my own pace and still arrive.',
  'I am grateful for what is already here.','Money comes to me with ease, and I use it well.','I trust myself to handle whatever today brings.',
  'I make room for rest, fun and the outdoors.','Every small step is building the bigger thing.','I give freely, and my cup stays full.'];
const dayNum = () => Math.floor(parseDay(TODAY) / 864e5);
const pick = (arr, salt) => arr[(dayNum() * 7 + salt) % arr.length];
function localBrief(){
  const out = [], weekly = isSunday;
  const shifts = S.shifts.filter(s => s.date === TODAY), evs = R.events.filter(e => evDay(e) === TODAY);
  if (shifts.length) out.push(shifts.map(s => `${s.where} ${hm24(s.start)} to ${hm24(s.end)}`).join(' and ') + ' today.');
  if (evs.length) out.push(`On the calendar: ${evs.slice(0,3).map(e => `${e.title} at ${hm(new Date(e.start))}`).join(', ')}.`);
  if (!shifts.length && !evs.length) out.push('Nothing on the schedule today.');
  const tm = S.shifts.filter(s => s.date === addDays(1));
  if (tm.length) out.push(`Tomorrow: ${tm.map(s => `${s.where} at ${hm24(s.start)}`).join(', ')}.`);
  const due = S.bills.filter(b => daysUntil(b.due) <= 3).sort((a,b) => a.due.localeCompare(b.due));
  due.forEach(b => { const n = daysUntil(b.due); out.push(`${b.name} (${money(b.amt)}) is ${n < 0 ? 'past due' : n === 0 ? 'due today' : `due in ${n} day${n===1?'':'s'}`}.`); });
  S.budget.filter(g => g.limit && spentOf(g) > g.limit).forEach(g => out.push(`${g.cat} is ${money(spentOf(g) - g.limit)} over for the month.`));
  const w = S.workouts[weekIdx()], last = R.health[R.health.length-1];
  if (w?.plan) out.push(`Training: ${w.plan}${last?.sleep ? `; you slept ${last.sleep} hours${last.sleep < 6.5 ? ', so keep it easy' : ''}` : ''}.`);
  const g = S.goals.find(x => x.saved < x.target);
  if (g) out.push(`${g.name} needs ${money((g.target - g.saved) / Math.max(1, daysUntil(g.by) / 7))} a week to hit ${nice(g.by)}.`);
  S.maint.filter(m => daysUntil(m.due) <= 3).forEach(m => out.push(`Maintenance: ${m.t}.`));
  S.subs.filter(x => x.renews && daysUntil(x.renews) >= 0 && daysUntil(x.renews) <= 3).forEach(x => out.push(`${x.name} renews ${daysUntil(x.renews) === 0 ? 'today' : 'in ' + daysUntil(x.renews) + ' days'} (${money2(x.amt)}).`));
  const dinner = S.mealplan?.[['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][weekIdx()]];
  if (dinner) out.push(`Dinner plan: ${dinner}.`);
  const todo = (R.reminders || []).length; if (todo) out.push(`${todo} reminder${todo===1?'':'s'} open.`);
  S.watch.filter(x => x.price && x.target && x.price <= x.target).forEach(x => out.push(`${x.name} is at ${money(x.price)}, under your target.`));
  const cd = S.countdowns.filter(c => c.date >= TODAY).sort((a,b) => a.date.localeCompare(b.date))[0];
  if (cd && daysUntil(cd.date) <= 14) out.push(`${daysUntil(cd.date)} days until ${cd.name}.`);
  if (weekly) {
    const wk = addDays(-7), inc = S.income.filter(i => i.date > wk).reduce((a,b) => a + b.amt, 0), jd = Object.keys(S.journal||{}).filter(d => d > wk).length;
    const steps = R.health.filter(h => h.date > wk).reduce((a,b) => a + (b.steps||0), 0);
    out.unshift(`Your week: ${S.workouts.filter(x => x.done).length} workouts, ${money(inc)} income logged, ${jd} journal entries${steps ? `, ${steps.toLocaleString()} steps` : ''}.`);
  }
  const m = moon(), t = pick(TAROT, 3);
  return {brief: out.join(' '), moon: `${m.name}. ${({'New moon':'Set an intention.','Waxing crescent':'Start small and keep going.','First quarter':'Push through the first obstacle.','Waxing gibbous':'Refine and adjust.','Full moon':'Celebrate and let go of what is done.','Waning gibbous':'Share what you have learned.','Last quarter':'Clear out what is not working.','Waning crescent':'Rest and reset.'})[m.name]}`,
    tarot: `${t[0]}: ${t[1]}.`, affirmation: pick(AFFIRM, 5)};
}
function briefPanel(){
  const b = localBrief();
  return `<section class="panel brief"><h2>${isSunday ? 'Your week in review' : 'Morning brief'}</h2>
    <p>${esc(b.brief)}</p>
    <div class="trio"><div><span>Moon</span>${esc(b.moon)}</div><div><span>Tarot</span>${esc(b.tarot)}</div><div><span>Affirmation</span>${esc(b.affirmation)}</div></div>
    <form class="run" id="runForm"><input id="runIn" placeholder="lunch $14 · worked out · journal: …" aria-label="Quick add" autocomplete="off"><button class="btn warm">Add</button></form>
    <p class="note">Quick add: "lunch $14", "chicken bowl 650 cal 45g", "shift fri 3-11", "got paid $1500", "worked out", "journal: …"</p></section>`;
}
function routinePanel(){
  const done = S.routine.filter(r => r.done).length;
  return `<section class="panel">${ph('Morning routine','routine','Step')}
    <div class="streak"><span class="flame">${streakNow()}</span><span class="mut">day streak of finishing the whole routine</span></div>
    ${meter(S.routine.length ? done / S.routine.length : 0)}
    <ul class="list" style="margin-top:8px">${S.routine.map(r => `<li><input type="checkbox" class="chk" data-tog="routine" data-id="${r.id}" ${r.done?'checked':''} aria-label="${esc(r.t)}">
      <span class="grow ${r.done?'done':''}">${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.t)}</a>` : esc(r.t)}</span>${del('routine', r.id)}</li>`).join('') || '<li class="mut">Add the steps of your ideal morning.</li>'}</ul></section>`;
}
function habitStreak(h){ let n = 0, d = h.log?.[TODAY] ? 0 : 1; while (h.log?.[addDays(-d)]) { n++; d++; } return n + (h.log?.[TODAY] ? 1 : 0); }
function habitsPanel(){
  const last7 = Array.from({length:7}, (_, i) => addDays(i-6));
  return `<section class="panel">${ph('Habits','habits','Habit')}
    <ul class="list">${S.habits.map(h => `<li><input type="checkbox" class="chk" data-habit="${h.id}" ${h.log?.[TODAY]?'checked':''} aria-label="${esc(h.name)} today">
      <span class="grow">${esc(h.name)}<br><span class="mut" style="font-family:VT323,monospace;font-size:18px;letter-spacing:2px">${last7.map(d => h.log?.[d] ? '■' : '□').join('')}</span></span>
      <span class="tag">${habitStreak(h)}d</span>${del('habits', h.id)}</li>`).join('') || '<li class="mut">Add habits to build: water, reading, time outside…</li>'}</ul>
    <p class="note">Squares show the last 7 days; the tag is your current streak.</p></section>`;
}
function journalPanel(){
  const past = Object.entries(S.journal||{}).filter(([d]) => d < TODAY).sort((a,b) => b[0].localeCompare(a[0])).slice(0, 3);
  return `<section class="panel"><h2>Journal</h2>
    <textarea class="journal" id="journal" placeholder="One line about today: a win, a thanks, a note to self.">${esc(S.journal?.[TODAY]||'')}</textarea>
    <ul class="list">${past.map(([d,t]) => `<li style="display:block"><span class="mut">${nice(d)}</span><br>${esc(t)}</li>`).join('')}</ul></section>`;
}
function today(){
  const items = R.feed.items.filter(i => feedFilter === 'all' || i.kind === feedFilter || i.source === feedFilter);
  const sources = [...new Set(R.feed.items.map(i => i.source))];
  const lead = items[0], rest = items.slice(1, 13);
  const media = [
    ...(R.recentMusic || []).slice(0, 8).map(it => `<div class="media sq"><div class="art">♫</div><div class="cap"><span class="k">Recently played</span><b>${esc(it)}</b></div></div>`),
    ...S.music.map(it => `<div class="media sq"><div class="art">♪</div><div class="cap"><span class="k">Apple Music</span><b>${it.url ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.name)}</a>` : esc(it.name)}</b>${del('music', it.id)}</div></div>`),
    ...R.videos.map(v => `<a class="media" href="${esc(v.link)}" target="_blank" rel="noopener"><div class="art" ${v.thumb?`style="background-image:url('${esc(v.thumb)}')"`:''}>${v.thumb?'':'▶ video'}</div><div class="cap"><span class="k">YouTube</span><b>${esc(v.title)}</b><span class="mut">${esc(v.channel)}</span></div></a>`)];
  const cds = [...S.countdowns].filter(c => c.date >= TODAY).sort((a,b) => a.date.localeCompare(b.date));
  return `
  ${briefPanel()}
  <div class="cols wideleft">
    <div>${sec('Your day')}${timeline([TODAY, addDays(1)])}</div>
    <div>${sec('Morning')}<div class="cols" style="grid-template-columns:1fr">${routinePanel()}${habitsPanel()}${journalPanel()}</div></div>
  </div>
  ${sec('Counting down','countdowns','Countdown')}
  <div class="cds">${cds.map(c => `<div class="cd"><b>${daysUntil(c.date)}</b><span>days to ${esc(c.name)}</span><br><span class="mut" style="color:#c9d6b8">${nice(c.date)}</span>${del('countdowns', c.id)}</div>`).join('') || '<p class="mut">Add the dates you\'re looking forward to.</p>'}</div>
  <h2 class="sec">Listen and watch<button class="add" data-add="music" style="order:3">+ Playlist</button><span class="shelfnav" style="order:4"><button data-shelf="-1" aria-label="Scroll back">‹</button><button data-shelf="1" aria-label="Scroll forward">›</button></span></h2>
  <div class="shelf" id="shelf">${media.join('') || ''}
    ${live && !live.googleToken() ? `<div class="media"><div class="art">▶</div><div class="cap"><b>YouTube</b><div class="mini"><button class="add" data-act="google">Connect</button></div></div></div>` : ''}</div>
  ${sample()}
  ${sec('Reading and finds')}
  <div class="mini" style="margin:-4px 0 14px"><span class="mut" style="align-self:center">Open:</span>${[['Gear Patrol','https://www.gearpatrol.com'],['Uncrate','https://uncrate.com'],['Huckberry','https://huckberry.com']].map(([n,u]) => `<a class="add" style="text-decoration:none;display:inline-grid;place-items:center" href="${u}" target="_blank" rel="noopener">${n} ↗</a>`).join('')}</div>
  <div class="chips">${['all','news','shop',...sources].map(f => `<button class="chip ${feedFilter===f?'on':''}" data-filter="${esc(f)}">${f==='all'?'Everything':f==='news'?'Reading':f==='shop'?'Products':esc(f)}</button>`).join('')}</div>
  ${lead ? `<a class="lead" href="${esc(lead.link)}" target="_blank" rel="noopener"><div class="art" ${lead.image?`style="background-image:url('${esc(lead.image)}')"`:''}>${lead.image?'':esc(lead.source)}</div><div class="cap"><span class="mut">${esc(lead.source)}${lead.kind==='shop'?' · product':''}</span><h3>${esc(lead.title)}</h3><span class="add" style="display:inline-block;margin-top:6px">Read</span></div></a>` : '<p class="mut">Loading your feeds…</p>'}
  <div class="reads">${rest.map(i => `<a href="${esc(i.link)}" target="_blank" rel="noopener"><span class="th" ${i.image?`style="background-image:url('${esc(i.image)}')"`:''}>${i.image?'':esc(i.source)}</span><span><b>${esc(i.title)}</b><span class="mut">${esc(i.source)}${i.kind==='shop'?' · product':''}</span></span></a>`).join('')}</div>
  ${R.feed.failed.length ? `<p class="note">Couldn't reach: ${R.feed.failed.map(esc).join(', ')}</p>` : ''}${sample()}`;
}

/* ================= MONEY ================= */
function moneyView(){
  const net = netWorth(), upcoming = [...S.bills].sort((a,b) => a.due.localeCompare(b.due));
  const due30 = upcoming.filter(b => b.due <= addDays(30)).reduce((a,b) => a + b.amt, 0);
  const inc30 = S.income.filter(i => i.date >= addDays(-30)).reduce((a,b) => a + b.amt, 0) + (R.biz?.last30 || 0);
  const ago = (S.nw.find(n => n.d >= addDays(-30)) || {}).v, chg = ago ? net - ago : null;
  return `
  <section class="panel"><h2>Net worth</h2>
    <div style="display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap"><div class="big">${money(net)}</div>
      ${chg != null ? `<span class="tag ${chg<0?'hot':''}">${chg<0?'▼':'▲'} ${money(Math.abs(chg))} in 30 days</span>` : ''}</div>
    <div class="fig" data-nw role="img" aria-label="Net worth over the last ${S.nw.length} days"><svg></svg></div>
    <p class="note">Recorded once a day: accounts plus the assets on your Gear tab.</p>${sample()}</section>
  <div class="cols">
    <section class="panel">${ph(R.bank ? 'Linked accounts' : 'Accounts', R.bank ? null : 'accounts', 'Account')}
      <ul class="list">${accts().map(a => `<li><span class="grow">${esc(a.name)}${a.mask?` <span class="mut">····${esc(a.mask)}</span>`:''}</span><button class="num" style="background:none;border:0;cursor:pointer" data-abal="${a.id}" title="Update balance">${money(a.bal)}</button>${del('accounts', a.id)}</li>`).join('') || '<li class="mut">No accounts yet.</li>'}</ul>
      <p class="note">Update balances when you check your bank; net worth and the chart follow.</p></section>
    <section class="panel">${ph('Bills','bills','Bill')}
      <ul class="list">${upcoming.map(b => { const n = daysUntil(b.due); return `<li><span class="grow">${esc(b.name)}<br><span class="mut">${nice(b.due)}${b.every && b.every !== 'once' ? ' · ' + esc(b.every) : ''}</span></span><span class="tag ${n<=3?'hot':''}">${n<0?'past due':n===0?'today':n+'d'}</span><span class="num">${money(b.amt)}</span><button class="add" data-paid="${b.id}" title="Mark paid">Paid</button>${del('bills', b.id)}</li>`; }).join('') || '<li class="mut">No bills added.</li>'}</ul>
      <p class="note">${money(due30)} due in the next 30 days. Tap Paid and repeating bills roll to their next date.</p></section>
    <section class="panel">${ph('Subscriptions','subs','Sub')}
      <ul class="list">${[...S.subs].sort((a,b) => (a.renews||'').localeCompare(b.renews||'')).map(x => `<li><span class="grow">${esc(x.name)}<br><span class="mut">${esc(x.cycle)}${x.renews ? ' · renews ' + nice(x.renews) : ''}</span></span><span class="num">${money2(x.amt)}</span>${del('subs', x.id)}</li>`).join('') || '<li class="mut">Streaming, apps, memberships…</li>'}</ul>
      <p class="note">${money2(subsMonthly())} a month · ${money(subsMonthly()*12)} a year</p></section>
    <section class="panel">${ph('Income','income','Log')}
      <ul class="list">${[...S.income].sort((a,b) => b.date.localeCompare(a.date)).slice(0,5).map(i => `<li><span class="grow">${esc(i.source)}<br><span class="mut">${nice(i.date)}</span></span><span class="num">${money(i.amt)}</span>${del('income', i.id)}</li>`).join('') || '<li class="mut">Log your income.</li>'}</ul>
      <p class="note">${money(inc30)} in the last 30 days.</p>${sample()}</section>
    <section class="panel">${ph('Savings goals','goals','Goal')}
      <ul class="list">${S.goals.map(g => { const left = Math.max(0, g.target - g.saved), wks = Math.max(1, daysUntil(g.by) / 7);
        return `<li><span class="grow"><b>${esc(g.name)}</b> <span class="mut">${money(g.saved)} of ${money(g.target)}</span>${meter(g.target ? g.saved/g.target : 0)}
          <span class="mut">${left ? `${money(left/wks)} a week to hit ${nice(g.by)}` : 'Reached!'}</span></span><button class="add" data-goal="${g.id}">+ $</button>${del('goals', g.id)}</li>`; }).join('') || '<li class="mut">Set a goal, like the van fund.</li>'}</ul></section>
  </div>
  ${sec('Monthly budget','budget','Category')}
  <div class="mini" style="margin:-4px 0 10px"><label class="btn alt" style="display:inline-grid;place-items:center">Import bank CSV<input type="file" accept=".csv,text/csv" data-csv hidden></label><span class="mut" style="align-self:center">Download this month's transactions from your bank's website and drop the file here.</span></div>
  <ul class="list">${S.budget.map(g => { const s = spentOf(g), p = g.limit ? s / g.limit : 0;
    return `<li><span class="grow"><span style="display:flex;justify-content:space-between;gap:8px"><b>${esc(g.cat)}</b><span class="mut">${money(s)} of ${money(g.limit)}</span></span>${meter(p, p > 1)}</span>${del('budget', g.id)}</li>`; }).join('') || '<li class="mut">Set a few categories to keep an eye on.</li>'}</ul>
  ${R.bank?.top?.length ? `<p class="note">Bank spending this month: ${R.bank.top.map(t => `${esc(t.cat)} ${money(t.amt)}`).join(' · ')}</p>` : ''}`;
}

/* ================= HEALTH ================= */
function health(){
  const meals = S.meals.filter(m => m.date === TODAY), t = S.targets;
  const cal = meals.reduce((a,b) => a + (+b.cal||0), 0), pro = meals.reduce((a,b) => a + (+b.protein||0), 0);
  const h = R.health, maxSteps = Math.max(10000, ...h.map(d => d.steps||0));
  return `
  ${checkinPanel()}
  <section class="panel"><h2>Steps, last 14 days</h2>
    ${h.length ? `<div class="bars" role="img" aria-label="Daily steps for the last 14 days">${h.map(d => `<i class="${d.date===TODAY?'now':''}" style="height:${(d.steps||0)/maxSteps*100}%" title="${nice(d.date)}: ${(d.steps||0).toLocaleString()} steps"></i>`).join('')}</div>
      <div class="axis"><span>${nice(h[0].date)}</span><span>${nice(h[h.length-1].date)}</span></div>
      <p class="note">From Apple Health via your iPhone Shortcut, every night.</p>`
    : '<p class="mut">Set up the iPhone Shortcut (see README) and your steps, sleep and workouts land here every night.</p>'}${sample()}</section>
  <div class="cols">
    <section class="panel"><h2>Today's fuel<button class="add" data-add="targets">Targets</button></h2>
      <div class="stats"><div><span class="mut">Calories</span><b>${cal.toLocaleString()}</b><span class="mut">${t.cal ? 'of ' + t.cal.toLocaleString() : 'no target'}</span>${meter(t.cal ? cal/t.cal : 0)}</div>
        <div><span class="mut">Protein</span><b>${pro}g</b><span class="mut">${t.protein ? 'of ' + t.protein + 'g' : 'no target'}</span>${meter(t.protein ? pro/t.protein : 0)}</div></div>
      <h3 style="font-size:13px;margin:16px 0 4px;display:flex;justify-content:space-between;align-items:center">Meals <button class="add" data-add="meals">+ Meal</button></h3>
      <ul class="list">${meals.map(m => `<li><span class="grow">${esc(m.name)}</span><span class="mut" style="white-space:nowrap">${m.cal} cal · ${m.protein}g</span>${del('meals', m.id)}</li>`).join('') || '<li class="mut">Nothing logged yet today.</li>'}</ul>${sample()}</section>
    <section class="panel"><h2>This week's training</h2>
      <ul class="list">${S.workouts.map((w,i) => `<li><input type="checkbox" class="chk" data-tog="workouts" data-id="${w.id}" ${w.done?'checked':''} aria-label="${w.day}">
        <span style="width:42px;font-family:Silkscreen;font-size:13px;${i===weekIdx()?'color:var(--orange)':''}">${w.day}</span><input class="grow" data-plan="${w.id}" value="${esc(w.plan)}" placeholder="Plan…" style="border:0;border-bottom:1px dashed var(--mut);background:none;font-size:16px;padding:6px 0"></li>`).join('')}</ul>
      <p class="note">Apple Watch workouts check off automatically. Resets each Monday.</p></section>
    <section class="panel"><h2>Meal plan</h2>
      <ul class="list">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i) => `<li><span style="width:42px;font-family:Silkscreen;font-size:13px;${i===weekIdx()?'color:var(--orange)':''}">${d}</span><input class="grow" data-mplan="${d}" value="${esc(S.mealplan?.[d]||'')}" placeholder="Dinner…" style="border:0;border-bottom:1px dashed var(--mut);background:none;font-size:16px;padding:6px 0"></li>`).join('')}</ul>
      <p class="note">Paste a recipe link or just a name.</p></section>
    <section class="panel">${ph('Grocery list','grocery','Items')}
      <ul class="list">${S.groceries.map(g => `<li><input type="checkbox" class="chk" data-gro="${g.id}" ${g.done?'checked':''} aria-label="${esc(g.t)}"><span class="grow ${g.done?'done':''}">${esc(g.t)}</span>${del('groceries', g.id)}</li>`).join('') || '<li class="mut">Add what you need.</li>'}</ul>
      ${S.groceries.some(g => g.done) ? '<div class="mini"><button class="add" data-act="clear-gro">Clear checked</button></div>' : ''}</section>
  </div>`;
}
function checkinPanel(){
  const c = S.checkins?.[TODAY] || {}, days = Array.from({length:14}, (_, i) => addDays(i-13));
  const scale = (k, label) => `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span style="width:62px">${label}</span>${[1,2,3,4,5].map(n => `<button class="chip ${c[k]===n?'on':''}" data-ck="${k}:${n}" aria-label="${label} ${n}">${n}</button>`).join('')}</div>`;
  const line = k => days.map(d => S.checkins?.[d]?.[k] || 0);
  const sleep = days.map(d => (R.health.find(h => h.date === d) || {}).sleep || 0);
  const pts = (arr, max) => arr.map((v,i) => v ? `${(i/(days.length-1)*100).toFixed(1)},${(100 - v/max*92).toFixed(1)}` : null).filter(Boolean).join(' ');
  return `<section class="panel"><h2>Daily check-in</h2>
    <div style="display:grid;gap:8px">${scale('energy','Energy')}${scale('mood','Mood')}</div>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:110px;margin-top:12px;border-bottom:2px solid var(--line)" role="img" aria-label="Energy, mood and sleep over the last 14 days">
      <polyline points="${pts(sleep, 10)}" fill="none" stroke="var(--sage)" stroke-width="2" vector-effect="non-scaling-stroke"/>
      <polyline points="${pts(line('energy'), 5)}" fill="none" stroke="var(--green)" stroke-width="3" vector-effect="non-scaling-stroke"/>
      <polyline points="${pts(line('mood'), 5)}" fill="none" stroke="var(--orange)" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>
    <p class="note"><span style="color:var(--green)">■ Energy</span> · <span style="color:var(--orange)">■ Mood</span> · <span style="color:#8c9a78">■ Sleep</span> — last 14 days</p></section>`;
}

/* ================= WORK ================= */
function work(){
  const days = Array.from({length:14}, (_, i) => addDays(i));
  return `<div class="cols wideleft">
    <div>${sec('Next two weeks','shifts','Shift')}${timeline(days)}</div>
    <div>${sec('Projects','projects','Project')}${S.projects.some(p => p.kind === 'move') ? '' : '<div class="mini" style="margin:-4px 0 10px"><button class="add" data-act="move">+ Start the move planner</button></div>'}<section class="panel">
    ${S.projects.map(p => { const tasks = p.tasks||[], costs = p.costs||[], spent = costs.reduce((a,b) => a + (+b.amt||0), 0), dn = tasks.filter(t => t.done).length;
      return `<details class="fold" data-fold="${p.id}"><summary><span class="grow"><b>${esc(p.name)}</b><br><span class="mut">${esc(p.status)} · ${dn}/${tasks.length} · ${money(spent)}${p.budget ? ' of ' + money(p.budget) : ''}${p.date ? ' · ' + daysUntil(p.date) + ' days to go' : ''}</span></span>${del('projects', p.id)}</summary>
        ${tasks.length ? meter(dn/tasks.length) : ''}
        <ul class="list">${tasks.map(t => `<li><input type="checkbox" class="chk" data-ptask="${p.id}:${t.id}" ${t.done?'checked':''} aria-label="${esc(t.t)}"><span class="grow ${t.done?'done':''}">${esc(t.t)}</span><button class="x" data-psub="${p.id}:tasks:${t.id}" aria-label="Remove">×</button></li>`).join('')}
          ${costs.map(c => `<li><span class="grow mut">${esc(c.t)}</span><span class="num">${money(c.amt)}</span><button class="x" data-psub="${p.id}:costs:${c.id}" aria-label="Remove">×</button></li>`).join('')}</ul>
        ${(p.photos||[]).length ? `<div class="photos">${p.photos.map(u => `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="${esc(p.name)} progress photo" loading="lazy"></a>`).join('')}</div>` : ''}
        <div class="mini"><button class="add" data-padd="${p.id}:task">+ Task</button><button class="add" data-padd="${p.id}:cost">+ Cost</button></div>
      </details>`; }).join('') || '<p class="mut">No projects yet.</p>'}</section></div></div>`;
}

/* ================= GEAR ================= */
function gear(){
  const total = S.assets.reduce((a,b) => a + (+b.value||0), 0);
  return `<div class="cols">
  <section class="panel">${ph('Assets','assets','Item')}
    <ul class="list">${S.assets.map(a => `<li><span class="grow"><b>${esc(a.name)}</b><br><span class="mut">${esc(a.kind)}${a.note ? ' · ' + esc(a.note) : ''}</span></span><span class="num">${money(a.value)}</span>${del('assets', a.id)}</li>`).join('') || '<li class="mut">List vehicles, gear and property here.</li>'}</ul>
    <p class="note">Total estimated value ${money(total)}</p>${sample()}</section>
  <section class="panel">${ph('Maintenance','maint','Reminder')}
    <ul class="list">${[...S.maint].sort((a,b) => a.due.localeCompare(b.due)).map(m => { const n = daysUntil(m.due);
      return `<li><span class="grow">${esc(m.t)}<br><span class="mut">${nice(m.due)}${m.every?` · every ${m.every} days`:''}</span></span><span class="tag ${n<=3?'hot':''}">${n<0?'overdue':n+'d'}</span><button class="x" title="Done" aria-label="Mark done" data-mdone="${m.id}">✓</button>${del('maint', m.id)}</li>`; }).join('') || '<li class="mut">Oil changes, registration, vet visits…</li>'}</ul>
    <p class="note">Tap ✓ when done; repeating reminders roll forward.</p></section>
  <section class="panel">${ph('Van hunt','vans','Listing')}
    <ul class="list">${[...S.vans].sort((a,b) => (a.price||0) - (b.price||0)).map(v => `<li><span class="grow"><b>${v.url ? `<a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.name)}</a>` : esc(v.name)}</b><br><span class="mut">${(+v.miles||0).toLocaleString()} mi${v.miles && v.price ? ` · ${money2(v.price / v.miles)}/mi` : ''}${v.notes ? ' · ' + esc(v.notes) : ''}</span></span><span class="num">${money(v.price)}</span>${del('vans', v.id)}</li>`).join('') || '<li class="mut">Save listings to compare.</li>'}</ul>
    ${(() => { const g = S.goals.find(x => /van/i.test(x.name)), cheapest = [...S.vans].sort((a,b) => (a.price||0) - (b.price||0))[0]; return g && cheapest ? `<p class="note">Van fund: ${money(g.saved)} saved · cheapest listing is ${money(cheapest.price)}${cheapest.price > g.saved ? ` (${money(cheapest.price - g.saved)} to go)` : ''}.</p>` : ''; })()}</section>
  <section class="panel">${ph('Dog care','dog','Entry')}
    <ul class="list">${[...S.dog].sort((a,b) => b.date.localeCompare(a.date)).slice(0, 12).map(x => `<li><span class="tag">${esc(x.type)}</span><span class="grow">${esc(x.text)}<br><span class="mut">${nice(x.date)}</span></span>${del('dog', x.id)}</li>`).join('') || '<li class="mut">Vet visits, meds, food and notes.</li>'}</ul>
    <p class="note">Add repeating vet or med reminders under Maintenance.</p></section>
  <section class="panel">${ph('Packing lists','packs','List')}
    ${S.packs.map(k => { const dn = k.items.filter(i => i.done).length;
      return `<details class="fold" data-fold="${k.id}"><summary><span class="grow"><b>${esc(k.name)}</b><br><span class="mut">${dn}/${k.items.length} packed</span></span>${del('packs', k.id)}</summary>
        ${meter(k.items.length ? dn/k.items.length : 0)}
        <ul class="list">${k.items.map(i => `<li><input type="checkbox" class="chk" data-pitem="${k.id}:${i.id}" ${i.done?'checked':''} aria-label="${esc(i.t)}"><span class="grow ${i.done?'done':''}">${esc(i.t)}</span><button class="x" data-ksub="${k.id}:${i.id}" aria-label="Remove">×</button></li>`).join('')}</ul>
        <div class="mini"><button class="add" data-kadd="${k.id}">+ Item</button><button class="add" data-kreset="${k.id}">Unpack all</button></div></details>`; }).join('') || '<p class="mut">Make a list once, reuse it every trip.</p>'}</section>
  <section class="panel">${ph('Watchlist','watch','Item')}
    <ul class="list">${S.watch.map(w => { const hit = w.price && w.target && w.price <= w.target;
      return `<li><span class="grow">${w.url ? `<a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.name)}</a>` : esc(w.name)}<br><span class="mut">Alert under ${money(w.target)}</span></span>${hit?'<span class="tag hot">deal</span>':''}<button class="num" style="background:none;border:0;cursor:pointer" data-wprice="${w.id}" title="Update price">${w.price?money(w.price):'--'}</button>${del('watch', w.id)}</li>`; }).join('') || '<li class="mut">Save gear you\'re eyeing.</li>'}</ul>
    <p class="note">Tap a price to update it. Anything at or under your target shows up in the morning brief.</p></section>
  </div>`;
}

/* ================= render ================= */
const VIEWS = {today, money:moneyView, health, work, gear};
function currentView(){ const h = location.hash.slice(1); return h === 'assets' ? 'gear' : (h in VIEWS ? h : 'today'); }
function topFor(v){
  if (v === 'today') return heroToday();
  if (v === 'money') {
    const inc30 = S.income.filter(i => i.date >= addDays(-30)).reduce((a,b) => a + b.amt, 0) + (R.biz?.last30 || 0);
    const over = S.budget.filter(g => g.limit && spentOf(g) > g.limit).length;
    return heroPage('Money', [tile('Net worth', kmoney(netWorth())), tile('Cash on hand', kmoney(cashOnHand())), tile('Bills, 30 days', money(S.bills.filter(b => b.due <= addDays(30)).reduce((a,b) => a + b.amt, 0))), tile('Income, 30 days', money(inc30)), tile('Over budget', over, over > 0)]);
  }
  if (v === 'health') {
    const h = R.health, last = h[h.length-1] || {}, avg = k => h.length ? h.reduce((a,b) => a + (+b[k]||0), 0) / h.length : 0;
    return heroPage('Health', [tile('Steps', (last.steps||0).toLocaleString()), tile('Sleep avg', avg('sleep').toFixed(1) + 'h'), tile('Resting HR', last.rhr || '--'), tile('Active cal', last.active || '--'), tile('Workouts', `${S.workouts.filter(w => w.done).length}/${S.workouts.filter(w => w.plan).length}`)]);
  }
  if (v === 'work') {
    const next = [...S.shifts].filter(s => s.date >= TODAY).sort((a,b) => (a.date+a.start).localeCompare(b.date+b.start))[0];
    const open = S.projects.reduce((a,p) => a + (p.tasks||[]).filter(t => !t.done).length, 0);
    return heroPage('Work', [next ? tile('Next shift', `${dayLabel(next.date) === 'Today' ? 'today' : dayLabel(next.date) === 'Tomorrow' ? 'tmrw' : nice(next.date).split(',')[0]} ${hm24(next.start)}`) : '', tile('Shifts, 7 days', S.shifts.filter(s => s.date >= TODAY && s.date <= addDays(7)).length), tile('Open tasks', open), tile('Projects', S.projects.length)]);
  }
  const dueN = S.maint.filter(m => daysUntil(m.due) <= 14).length, deals = S.watch.filter(w => w.price && w.target && w.price <= w.target).length;
  return heroPage('Gear', [tile('Asset value', kmoney(S.assets.reduce((a,b) => a + (+b.value||0), 0))), tile('Maintenance due', dueN, dueN > 0), tile('Deals', deals, deals > 0), tile('Packing lists', S.packs.length)]);
}
function render(){
  if (!S.routine) return;   // live mode: wait until your data has loaded
  const v = currentView();
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.hash === '#' + v));
  const open = [...document.querySelectorAll('details.fold[open]')].map(d => d.dataset.fold);
  const y = scrollY;
  $('#top').innerHTML = topFor(v);
  $('#view').innerHTML = VIEWS[v]();
  open.forEach(id => { const d = document.querySelector(`details.fold[data-fold="${id}"]`); if (d) d.open = true; });
  scrollTo(0, y);
  $('#setBtn').onclick = openSettings;
  const rf = $('#runForm'); if (rf) rf.onsubmit = e => { e.preventDefault(); quickAdd($('#runIn').value.trim()); };
  const j = $('#journal'); if (j) { let t; j.oninput = () => { clearTimeout(t); t = setTimeout(() => { S.journal = {...S.journal, [TODAY]: j.value}; save('journal'); }, 600); }; }
  drawNw();
}
let nwObs = null;
function drawNw(){
  const fig = document.querySelector('.fig[data-nw]'); if (!fig) return;
  const s = fig.querySelector('svg');
  const draw = () => {
    const W = s.clientWidth, H = s.clientHeight, pts = S.nw.slice(-90);
    if (pts.length < 2 || !W) { s.innerHTML = `<text x="0" y="${H/2}" fill="currentColor" font-size="14">The trend line fills in as days are recorded.</text>`; return; }
    const vs = pts.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo) * .15 || 100, top = 14, bot = H - 22, L = W < 520 ? 0 : 56;
    const x = i => L + i / (pts.length - 1) * (W - L - 6), y = v => top + (1 - (v - (lo - pad)) / ((hi + pad) - (lo - pad))) * (bot - top);
    const line = pts.map((p,i) => `${i?'L':'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
    const last = pts[pts.length-1];
    s.innerHTML = `${L ? [lo, hi].map(v => `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule)" stroke-dasharray="4 4"/><text x="0" y="${y(v)+5}" font-family="VT323,monospace" font-size="18" fill="var(--mut)">${kmoney(v)}</text>`).join('') : ''}
      <path d="${line} L${x(pts.length-1)},${bot} L${x(0)},${bot}Z" fill="var(--green)" opacity=".14"/>
      <path d="${line}" fill="none" stroke="var(--green)" stroke-width="3" stroke-linejoin="round"/>
      <rect x="${x(pts.length-1)-5}" y="${y(last.v)-5}" width="10" height="10" fill="var(--orange)" stroke="var(--line)" stroke-width="2"/>
      <text x="${L}" y="${H-4}" font-family="VT323,monospace" font-size="18" fill="var(--mut)">${nice(pts[0].d)}</text><text x="${W}" y="${H-4}" text-anchor="end" font-family="VT323,monospace" font-size="18" fill="var(--mut)">${nice(last.d)}</text>`;
  };
  if (nwObs) nwObs.disconnect();
  nwObs = new ResizeObserver(draw); nwObs.observe(s); draw();
}

/* ================= bank CSV import ================= */
function parseCSV(text){
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i+1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i+1] === '\n') i++; row.push(f); f = ''; if (row.some(x => x.trim())) rows.push(row); row = []; }
    else f += c;
  }
  row.push(f); if (row.some(x => x.trim())) rows.push(row);
  return rows;
}
function importCSV(text){
  const rows = parseCSV(text); if (rows.length < 2) return alertSheet('That file looks empty.');
  const hi = rows.findIndex(r => r.some(c => /date/i.test(c)) && r.some(c => /amount|debit/i.test(c)));
  if (hi < 0) return alertSheet("I couldn't find Date and Amount columns in that file. Most banks call them that; try the CSV export from your bank's transactions page.");
  const h = rows[hi].map(c => c.trim().toLowerCase()), col = re => h.findIndex(c => re.test(c));
  const iD = col(/date/), iDesc = col(/description|memo|payee|merchant|name|details/), iAmt = col(/^amount|amount$/), iDeb = col(/debit|withdrawal/), iCat = col(/category/);
  const num = v => +String(v||'').replace(/[$,\s]/g, '').replace(/^\((.*)\)$/, '-$1') || 0;
  const data = rows.slice(hi+1).filter(r => r.length >= h.length - 1);
  const anyNeg = iAmt >= 0 && data.some(r => num(r[iAmt]) < 0);
  const month = TODAY.slice(0, 7), sums = {}; let count = 0, skipped = 0;
  for (const r of data) {
    const d = new Date(r[iD]); const ds = isNaN(d) ? '' : ymd(d);
    if (ds && ds.slice(0, 7) !== month) { skipped++; continue; }
    const desc = String(r[iDesc] ?? '').toLowerCase();
    if (/payment|transfer|thank you|deposit|refund|autopay|interest paid/.test(desc)) continue;
    let amt = iDeb >= 0 && r[iDeb] ? Math.abs(num(r[iDeb])) : iAmt >= 0 ? num(r[iAmt]) : 0;
    if (iDeb < 0) { if (anyNeg) { if (amt >= 0) continue; amt = -amt; } }
    if (!amt) continue;
    const cat = catFor(desc + ' ' + String(iCat >= 0 ? r[iCat] : '').toLowerCase());
    sums[cat] = (sums[cat] || 0) + amt; count++;
  }
  if (!count) return alertSheet(`No spending for ${month} found in that file${skipped ? ` (${skipped} rows were from other months)` : ''}.`);
  Object.entries(sums).forEach(([cat, amt]) => { let g = S.budget.find(x => x.cat === cat); if (!g) { g = {id:uid(), cat, limit:0, spent:0}; S.budget.push(g); } g.spent = Math.round(amt); });
  save('budget'); render();
  alertSheet(`Imported ${count} purchases from this month: ` + Object.entries(sums).sort((a,b) => b[1]-a[1]).map(([c,a]) => `${c} ${money(a)}`).join(' · ') + '. Set a limit on any new category with the + Category button.');
}

/* ================= quick add, search, settings ================= */
function writeBrief(){ render(); }
function applyActions(actions){
  const did = [];
  for (const a of actions || []) {
    if (a.type === 'meal') { S.meals.push({id:uid(), date:TODAY, name:a.name, cal:+a.cal||0, protein:+a.protein||0}); save('meals'); did.push(`Meal: ${a.name}`); }
    if (a.type === 'spend') { let g = S.budget.find(x => x.cat.toLowerCase() === String(a.cat).toLowerCase()); if (!g) { g = {id:uid(), cat:a.cat, limit:0, spent:0}; S.budget.push(g); } g.spent = (+g.spent||0) + (+a.amt||0); save('budget'); did.push(`${money(a.amt)} to ${g.cat}`); }
    if (a.type === 'bill') { S.bills.push({id:uid(), name:a.name, amt:+a.amt||0, due:a.due||TODAY}); save('bills'); did.push(`Bill: ${a.name}`); }
    if (a.type === 'shift') { S.shifts.push({id:uid(), where:a.where||'Shift', date:a.date||TODAY, start:a.start||'', end:a.end||''}); save('shifts'); did.push(`Shift: ${a.where} ${dayLabel(a.date)} ${hm24(a.start)}–${hm24(a.end)}`); }
    if (a.type === 'income') { S.income.push({id:uid(), source:a.source, amt:+a.amt||0, date:a.date||TODAY}); save('income'); did.push(`Income: ${money(a.amt)}`); }
    if (a.type === 'workout_done') { S.workouts[weekIdx()].done = true; save('workouts'); did.push('Workout checked off'); }
    if (a.type === 'goal_add') { const g = S.goals.find(x => x.name.toLowerCase().includes(String(a.name).toLowerCase())); if (g) { g.saved += +a.amt||0; save('goals'); did.push(`${money(a.amt)} to ${g.name}`); } }
    if (a.type === 'journal') { S.journal = {...S.journal, [TODAY]: [S.journal?.[TODAY], a.text].filter(Boolean).join(' ')}; save('journal'); did.push('Journal line'); }
    if (a.type === 'countdown') { S.countdowns.push({id:uid(), name:a.name, date:a.date}); save('countdowns'); did.push(`Countdown: ${a.name}`); }
  }
  return did;
}
const DAYS = ['sun','mon','tue','wed','thu','fri','sat'];
function dayWord(t){
  if (/\btomorrow\b|\btmrw\b/.test(t)) return addDays(1);
  const m = t.match(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/);
  if (m) { const want = DAYS.indexOf(m[1]); const n = (want - new Date().getDay() + 7) % 7; return addDays(n); }
  const d = t.match(/\b(\d{1,2})\/(\d{1,2})\b/);
  if (d) { const y = new Date().getFullYear(); let x = `${y}-${d[1].padStart(2,'0')}-${d[2].padStart(2,'0')}`; if (x < TODAY) x = `${y+1}${x.slice(4)}`; return x; }
  return TODAY;
}
function catFor(t){
  const known = S.budget.find(g => t.includes(g.cat.toLowerCase()));
  if (known) return known.cat;
  const guess = [[/grocer|market|trader|whole foods|walmart|rouses|costco|aldi|kroger|h-e-b|heb/, 'Groceries'], [/\bgas\b|fuel|shell|exxon|chevron|valero|circle k|racetrac|automotive/, 'Gas'], [/gear|rei|camp|outdoor|huckberry/, 'Gear and camping'], [/lunch|dinner|breakfast|brunch|coffee|\bbar\b|beer|drink|restaurant|dining|takeout|pizza|taco|burger|cafe|food & drink|doordash|uber eats/, 'Eating out']].find(([r]) => r.test(t));
  return guess ? guess[1] : 'Other';
}
function parseQuick(text){
  const s = text.trim(), t = s.toLowerCase(), A = [];
  const clean = x => x.replace(/\$\s?\d+(\.\d+)?|\d+\s*(cal|kcal|calories|g)\b|\b(today|tomorrow|tmrw)\b/gi, '').replace(/\s+/g, ' ').trim();
  if (/^(journal|note|grateful for)\b[:\-]?/i.test(s)) return [{type:'journal', text:s.replace(/^(journal|note)[:\-]?\s*/i, '')}];
  const cd = s.match(/^countdown[:\s]+(.+?)\s+(?:on\s+)?(\d{1,2}\/\d{1,2})$/i);
  if (cd) return [{type:'countdown', name:cd[1], date:dayWord(cd[2])}];
  const sh = t.match(/\b(shift|work|working)\b.*?(\d{1,2})(?::(\d\d))?\s*(am|pm)?\s*(?:-|–|to)\s*(\d{1,2})(?::(\d\d))?\s*(am|pm)?/);
  if (sh) {
    let h1 = +sh[2], h2 = +sh[5];
    if (sh[4] === 'pm' && h1 < 12) h1 += 12; else if (!sh[4] && h1 < 7) h1 += 12;
    if (sh[7] === 'pm' && h2 < 12) h2 += 12; else if (sh[7] === 'am') { if (h2 === 12) h2 = 0; } else while (h2 <= h1 && h2 < 24) h2 += 12;
    const where = (s.match(/\bat\s+([A-Za-z][\w' ]+)/) || [])[1] || (S.shifts[S.shifts.length-1]?.where) || 'Shift';
    return [{type:'shift', where:where.trim(), date:dayWord(t), start:`${String(h1%24).padStart(2,'0')}:${sh[3]||'00'}`, end:`${String(h2%24).padStart(2,'0')}:${sh[6]||'00'}`}];
  }
  if (/\b(worked out|workout done|did my workout|lifted|went for a run|went on a run|did yoga|hiked)\b/.test(t)) A.push({type:'workout_done'});
  const amt = +(s.match(/\$\s?(\d+(?:\.\d{1,2})?)/) || [])[1];
  const cal = (t.match(/(\d{2,4})\s*(cal|kcal|calories)\b/) || [])[1], pro = (t.match(/(\d{1,3})\s*g\b/) || [])[1];
  if (cal || pro) A.push({type:'meal', name:clean(s).replace(/^(ate|had)\s+/i, '') || 'Meal', cal:+cal||0, protein:+pro||0});
  if (amt) {
    const goal = S.goals.find(g => t.includes(g.name.toLowerCase().split(' ')[0]));
    if (/\b(saved|save|put)\b/.test(t) && goal) A.push({type:'goal_add', name:goal.name, amt});
    else if (/\b(paid me|got paid|invoice|income|earned|received)\b/.test(t)) A.push({type:'income', source:clean(s).replace(/\b(got paid|paid me|invoice|income|earned|received)\b/gi, '').trim() || 'Income', amt});
    else if (/\bbill\b|\bdue\b/.test(t)) A.push({type:'bill', name:clean(s).replace(/\b(bill|due)\b.*$/i, '').trim() || 'Bill', amt, due:dayWord(t)});
    else A.push({type:'spend', cat:catFor(t), amt});
  }
  return A;
}
function quickAdd(text){
  if (!text) return;
  const did = applyActions(parseQuick(text));
  alertSheet(did.length ? 'Added: ' + did.join(' · ') : 'I couldn\'t tell what to add. Try "lunch $14", "chicken bowl 650 cal 45g", "shift fri 3-11", "worked out" or "journal: …".');
  render();
}
function searchAll(q){
  q = q.toLowerCase().trim(); if (q.length < 2) return [];
  const hit = x => String(x||'').toLowerCase().includes(q), out = [];
  const add = (where, hash, text, sub) => out.push({where, hash, text, sub});
  S.routine.filter(r => hit(r.t)).forEach(r => add('Routine', 'today', r.t));
  Object.entries(S.journal||{}).filter(([,t]) => hit(t)).sort((a,b) => b[0].localeCompare(a[0])).forEach(([d,t]) => add('Journal', 'today', t, nice(d)));
  S.countdowns.filter(c => hit(c.name)).forEach(c => add('Countdown', 'today', c.name, nice(c.date)));
  S.music.filter(m => hit(m.name)).forEach(m => add('Playlist', 'today', m.name));
  S.accounts.filter(a => hit(a.name)).forEach(a => add('Account', 'money', a.name, money(a.bal)));
  S.bills.filter(b => hit(b.name)).forEach(b => add('Bill', 'money', b.name, `${money(b.amt)} · ${nice(b.due)}`));
  S.income.filter(i => hit(i.source)).forEach(i => add('Income', 'money', i.source, `${money(i.amt)} · ${nice(i.date)}`));
  S.goals.filter(g => hit(g.name)).forEach(g => add('Goal', 'money', g.name, `${money(g.saved)} of ${money(g.target)}`));
  S.budget.filter(g => hit(g.cat)).forEach(g => add('Budget', 'money', g.cat, `${money(spentOf(g))} of ${money(g.limit)}`));
  S.meals.filter(m => hit(m.name)).slice(-10).reverse().forEach(m => add('Meal', 'health', m.name, `${nice(m.date)} · ${m.cal} cal`));
  S.workouts.filter(w => hit(w.plan)).forEach(w => add('Training', 'health', w.plan, w.day));
  S.shifts.filter(x => hit(x.where)).filter(x => x.date >= addDays(-7)).forEach(x => add('Shift', 'work', x.where, `${nice(x.date)} ${hm24(x.start)}`));
  S.projects.forEach(p => { if (hit(p.name) || hit(p.status)) add('Project', 'work', p.name, p.status); (p.tasks||[]).filter(t => hit(t.t)).forEach(t => add('Task', 'work', t.t, p.name)); (p.costs||[]).filter(c => hit(c.t)).forEach(c => add('Cost', 'work', c.t, `${p.name} · ${money(c.amt)}`)); });
  S.assets.filter(a => hit(a.name) || hit(a.note)).forEach(a => add('Asset', 'gear', a.name, money(a.value)));
  S.maint.filter(m => hit(m.t)).forEach(m => add('Maintenance', 'gear', m.t, nice(m.due)));
  S.watch.filter(w => hit(w.name)).forEach(w => add('Watchlist', 'gear', w.name, w.price ? money(w.price) : ''));
  S.subs.filter(x => hit(x.name)).forEach(x => add('Subscription', 'money', x.name, `${money2(x.amt)} ${x.cycle}`));
  S.habits.filter(h => hit(h.name)).forEach(h => add('Habit', 'today', h.name, `${habitStreak(h)} day streak`));
  S.groceries.filter(g => hit(g.t)).forEach(g => add('Grocery', 'health', g.t));
  Object.entries(S.mealplan||{}).filter(([,m]) => hit(m)).forEach(([d,m]) => add('Meal plan', 'health', m, d));
  S.vans.filter(v => hit(v.name) || hit(v.notes)).forEach(v => add('Van', 'gear', v.name, money(v.price)));
  S.dog.filter(x => hit(x.text) || hit(x.type)).forEach(x => add('Dog', 'gear', x.text, `${x.type} · ${nice(x.date)}`));
  S.packs.forEach(k => { if (hit(k.name)) add('Packing list', 'gear', k.name); k.items.filter(i => hit(i.t)).forEach(i => add('Packing', 'gear', i.t, k.name)); });
  return out.slice(0, 40);
}
function openSearch(){
  sheet(`<h2>Search Stephone</h2><input name="q" id="sq" placeholder="Search everything you've saved" autocomplete="off" aria-label="Search">
    <ul class="list" id="sres" style="max-height:55vh;overflow:auto"></ul><button type="button" class="btn alt" data-close>Close</button>`, () => {});
  const draw = () => { const r = searchAll($('#sq').value);
    $('#sres').innerHTML = r.map(x => `<li><a href="#${x.hash}" data-close-link style="flex:1;color:var(--ink);text-decoration:none"><span class="tag">${esc(x.where)}</span> ${esc(x.text)}${x.sub ? `<br><span class="mut">${esc(x.sub)}</span>` : ''}</a></li>`).join('') || ($('#sq').value.length > 1 ? '<li class="mut">Nothing found.</li>' : '<li class="mut">Try "oil", "van", "camp"…</li>');
    $('#sres').querySelectorAll('[data-close-link]').forEach(a => a.onclick = closeSheet); };
  $('#sq').oninput = draw; draw();
}
function openSettings(){
  sheet(`<h2>Settings</h2>
    <p class="mut" style="margin:0">YouTube and Google Calendar: Google keeps this connection for about an hour at a time, so reconnect whenever the YouTube shelf asks.</p>
    <div class="mini"><button type="button" class="btn alt" data-s="google">${live?.googleToken() ? 'Google connected ✓ (reconnect)' : 'Connect YouTube + Google Calendar'}</button>${live ? '<button type="button" class="btn alt" data-s="out">Sign out</button>' : ''}</div>
    <p class="mut" style="margin:0">Apple Health: your iPhone Shortcut sends steps, sleep and workouts each night. News and finds refresh every morning from your sites.</p>
    <p class="mut" style="margin:0">Backup: save a copy of everything you've entered.</p>
    <div class="mini"><button type="button" class="btn alt" data-s="download">Download backup</button><button type="button" class="btn alt" data-s="copy">Copy backup</button><label class="btn alt" style="display:inline-grid;place-items:center">Restore…<input type="file" accept=".json,application/json" id="restore" hidden></label></div>
    ${live ? '' : '<p class="note">This is the preview with sample data. Connections work on the live app.</p>'}
    <button type="button" class="btn" data-close>Done</button>`);
  const backup = () => { const o = {app:'Stephone 4.2', saved:new Date().toISOString()}; KEYS.forEach(k => o[k] = S[k]); return JSON.stringify(o, null, 1); };
  $('#restore').onchange = e => { const f = e.target.files[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => { try { const o = JSON.parse(fr.result); if (o.app !== 'Stephone 4.2') throw new Error('not a Stephone backup'); KEYS.forEach(k => { if (k in o) { S[k] = o[k]; save(k); } }); render(); alertSheet('Restored your backup from ' + new Date(o.saved).toLocaleString() + '.'); } catch (err) { alertSheet('Could not restore: ' + err.message); } }; fr.readAsText(f); };
  $('#sheetForm').querySelectorAll('[data-s]').forEach(b => b.onclick = async () => {
    if (b.dataset.s === 'download') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([backup()], {type:'application/json'})); a.download = `stephone-backup-${TODAY}.json`; document.body.appendChild(a); a.click(); a.remove(); return; }
    if (b.dataset.s === 'copy') { try { await navigator.clipboard.writeText(backup()); b.textContent = 'Copied ✓'; } catch (e) { alertSheet('Copy was blocked here; use Download backup instead.'); } return; }
    if (!live) return alertSheet('Connections work once the app is live.');
    if (b.dataset.s === 'google') live.connectGoogle(); else live.signOut();
  });
}

/* ================= events ================= */
function checkStreak(){
  if (S.routine.length && S.routine.every(r => r.done) && S.streak?.last !== TODAY) {
    S.streak = {count: S.streak?.last === YESTERDAY ? (S.streak.count||0) + 1 : 1, last: TODAY}; save('streak');
  }
}
$('#view').addEventListener('click', async e => {
  const t = e.target.closest('[data-add],[data-del],[data-filter],[data-act],[data-mdone],[data-goal],[data-padd],[data-psub],[data-abal],[data-wprice],[data-kadd],[data-ksub],[data-kreset],[data-ck],[data-paid],[data-shelf]'); if (!t) return;
  const d = t.dataset;
  if (d.add) addTo(d.add);
  if (d.del) { e.preventDefault(); S[d.del] = S[d.del].filter(x => x.id !== d.id); save(d.del); render(); }
  if (d.filter) { feedFilter = d.filter; render(); }
  if (d.shelf) { const s = $('#shelf'); s.scrollBy({left: +d.shelf * s.clientWidth * .8, behavior:'smooth'}); }
  if (d.mdone) { const m = S.maint.find(x => x.id === d.mdone); if (m.every) { const n = parseDay(TODAY); n.setDate(n.getDate() + m.every); m.due = ymd(n); } else S.maint = S.maint.filter(x => x !== m); save('maint'); render(); }
  if (d.goal) openForm('deposit', o => { const g = S.goals.find(x => x.id === d.goal); g.saved += +o.amt || 0; save('goals'); });
  if (d.padd) { const [pid, kind] = d.padd.split(':'), p = S.projects.find(x => x.id === pid); openForm(kind, o => { p[kind === 'task' ? 'tasks' : 'costs'].push({id:uid(), ...o, done:false}); save('projects'); }); }
  if (d.psub) { e.preventDefault(); const [pid, list, id] = d.psub.split(':'), p = S.projects.find(x => x.id === pid); p[list] = p[list].filter(x => x.id !== id); save('projects'); render(); }
  if (d.kadd) { const k = S.packs.find(x => x.id === d.kadd); openForm('item', o => { k.items.push({id:uid(), t:o.t, done:false}); save('packs'); }); }
  if (d.ksub) { e.preventDefault(); const [kid, iid] = d.ksub.split(':'), k = S.packs.find(x => x.id === kid); k.items = k.items.filter(i => i.id !== iid); save('packs'); render(); }
  if (d.paid) { const b = S.bills.find(x => x.id === d.paid); if (b.every && b.every !== 'once') b.due = rollDate(b.due, b.every); else S.bills = S.bills.filter(x => x !== b); save('bills'); render(); }
  if (d.ck) { const [k, n] = d.ck.split(':'); S.checkins = {...S.checkins, [TODAY]: {...(S.checkins?.[TODAY]||{}), [k]: +n}}; save('checkins'); render(); }
  if (d.act === 'clear-gro') { S.groceries = S.groceries.filter(g => !g.done); save('groceries'); render(); }
  if (d.act === 'move') { const t0 = addDays(120); S.projects.push({id:uid(), kind:'move', name:'Move planner', status:'Planning', date:t0, budget:0, tasks:['Pick a target move date', 'Get a moving quote', 'List the house', 'Schedule a final walkthrough', 'Set up utilities and internet at the new place', 'Plan solar and power', 'Forward mail', 'Change address on accounts', 'Pack the shop and gear', 'Book help or a truck'].map(t => ({id:uid(), t, done:false})), costs:[], photos:[]}); save('projects'); render(); }
  if (d.kreset) { S.packs.find(x => x.id === d.kreset).items.forEach(i => i.done = false); save('packs'); render(); }
  if (d.abal) { const x = S.accounts.find(v => v.id === d.abal); openForm('balance', o => { x.bal = o.bal; save('accounts'); recordNetWorth(); }, x); }
  if (d.wprice) { const x = S.watch.find(v => v.id === d.wprice); openForm('price', o => { x.price = o.price; save('watch'); }, x); }
  const act = d.act;
  if (act === 'google') live ? live.connectGoogle() : alertSheet('Connections work once the app is live.');
});
$('#view').addEventListener('change', async e => {
  const t = e.target, d = t.dataset;
  if (d.tog) { S[d.tog].find(x => x.id === d.id).done = t.checked; save(d.tog); if (d.tog === 'routine') checkStreak(); render(); }
  if (d.plan) { S.workouts.find(w => w.id === d.plan).plan = t.value; save('workouts'); }
  if (d.ptask) { const [pid, tid] = d.ptask.split(':'), p = S.projects.find(x => x.id === pid); p.tasks.find(x => x.id === tid).done = t.checked; save('projects'); render(); }
  if (d.habit) { const h = S.habits.find(x => x.id === d.habit); h.log = {...(h.log||{})}; if (t.checked) h.log[TODAY] = 1; else delete h.log[TODAY]; save('habits'); render(); }
  if (d.gro) { S.groceries.find(x => x.id === d.gro).done = t.checked; save('groceries'); render(); }
  if (d.mplan) { S.mealplan = {...S.mealplan, [d.mplan]: t.value}; save('mealplan'); }
  if ('csv' in d && t.files[0]) { const fr = new FileReader(); fr.onload = () => importCSV(String(fr.result)); fr.readAsText(t.files[0]); t.value = ''; }
  if (d.pitem) { const [kid, iid] = d.pitem.split(':'); S.packs.find(x => x.id === kid).items.find(i => i.id === iid).done = t.checked; save('packs'); render(); }
});
$('#ask').onclick = openSearch;

function resets(){
  const d = new Date(), mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay()+6)%7)); const week = ymd(mon);
  if (S.lastDay !== TODAY) { S.routine.forEach(r => r.done = false); S.lastDay = TODAY; save('routine'); save('lastDay'); }
  if (S.lastWeek !== week) { S.workouts.forEach(w => w.done = false); S.lastWeek = week; save('workouts'); save('lastWeek'); }
}
function recordNetWorth(){
  // One snapshot a day, after accounts load.
  const v = Math.round(netWorth()), last = S.nw[S.nw.length-1];
  if (last && last.d === TODAY) { if (last.v !== v) { last.v = v; save('nw'); } return; }
  S.nw.push({d:TODAY, v}); S.nw = S.nw.slice(-730); save('nw');
}
function syncWorkoutsFromHealth(){
  const mon = new Date(); mon.setDate(mon.getDate() - weekIdx()); let changed = false;
  R.health.forEach(h => { if (h.workouts?.length && h.date >= ymd(mon)) { const w = S.workouts[(parseDay(h.date).getDay()+6)%7]; if (!w.done) { w.done = true; changed = true; } } });
  if (changed) save('workouts');
}

addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
self.SVAPP = {CFG, R, EMPTY, KEYS, TODAY, addDays, ymd, render, resets, writeBrief, syncWorkoutsFromHealth, recordNetWorth, alertSheet,
  get S(){ return S; }, set S(v){ S = v; }, setLive(l){ live = l; },
  gate: html => { $('#top').innerHTML = '<div class="bar1"><span class="brand">Stephone<b>4.2</b></span></div>'; $('#view').innerHTML = html; },
  mode: () => {}};
if (CFG && CFG.firebase) {
  SVAPP.gate('<section class="panel gate" style="margin-top:20px"><h2 style="justify-content:center">Loading your day<span class="blink">_</span></h2></section>');
  import('./live.js?v=6').then(m => m.start(self.SVAPP)).catch(e => alertSheet('Could not start: ' + e.message));
} else {
  loadPreview(); render();
}
}
