/* Greenlight V7 · State
   Carried over from V6.1 unchanged in approach: one shared record in this browser's localStorage, every change through
   Store.commit() (re-reads the latest copy first, so the two pages never overwrite each other), per-page view state in
   sessionStorage, explicit demo scenarios, and completion only from a recorded action or a linked fact.
   V7 changes: new key and schema 2 (the plan now holds the four first-pass edits plus people), four scenarios,
   and selectors for the new pages. Nothing here completes because the demo day changed. */
"use strict";

const STATE_KEY = "greenlight.v7.state";
const SCHEMA = 2;

const Persist = (() => {
  const mem = {};
  const ls = () => { try { const t = "__gl_t"; window.localStorage.setItem(t, "1"); window.localStorage.removeItem(t); return window.localStorage; } catch (e) { return null; } };
  const ss = () => { try { return window.sessionStorage; } catch (e) { return null; } };
  return {
    get(k){ const s = ls(); return s ? s.getItem(k) : (mem[k] ?? null); },
    set(k, v){ const s = ls(); if (s) s.setItem(k, v); else mem[k] = v; },
    uiGet(k){ const s = ss(); try { return JSON.parse(s ? s.getItem(k) : mem["ui:" + k]); } catch (e) { return null; } },
    uiSet(k, v){ const s = ss(); const j = JSON.stringify(v); if (s) s.setItem(k, j); else mem["ui:" + k] = j; }
  };
})();

// ---------- scenarios: explicit, complete demo states ----------
const SCENARIOS = {
  prehire:{label:"A week before Day One", day:-6},
  day1:{label:"Day One", day:1},
  week1:{label:"Day 3", day:3},
  month1:{label:"Day 12", day:12}
};
function emptyState(){
  return {
    schema:SCHEMA, rev:0, scenario:"prehire", day:-6,
    plan:{status:"draft", sharedDay:null, welcome:"", priorities:[], expectations:[], contribution:"",
      buddy:"", buddyDay:null, colleagues:[], welcomeBookedDay:null},
    mgrDone:{}, hireDone:{}, conv:{}, buddyMet:null, blockers:[], log:[]
  };
}
function seedScenario(name){
  const s = emptyState(); s.scenario = name; s.day = SCENARIOS[name].day;
  const H = PEOPLE.hire;
  const done = (map, ids, day) => ids.forEach(id => map[id] = day);
  // A week before: location confirmed. The plan is a pre-filled draft that Jordan hasn't shared.
  done(s.mgrDone, ["m-loc"], -9);
  Object.assign(s.plan, {welcome:welcomeDraft(H.first, H.team), priorities:SUGGEST.priorities.slice(0,2), expectations:SUGGEST.expectations.slice(0,2)});
  if (name === "prehire") return s;
  // Day One: everything before Day One was done and the plan was shared four days ahead.
  Object.assign(s.plan, {status:"shared", sharedDay:-4, contribution:CONTRIB_SUGGESTION, buddy:SUGGEST.buddies[0][0], buddyDay:-5,
    colleagues:SUGGEST.colleagues.slice(0,2).map(c => ({name:c[0], role:c[1], why:c[2]})), welcomeBookedDay:-5});
  done(s.mgrDone, ["m-ticket","m-firstday","m-email","m-hub"], -5);
  if (name === "day1") return s;
  // Day 3: Day One happened. Right Away and Day One steps done; buddy not met yet.
  s.conv.welcome = {held:1};
  done(s.mgrDone, ["m-share","m-groups","m-ntech"], 1);
  done(s.hireDone, ["h-account","h-endpoint","h-vpn","h-security","h-workplace","h-workday","h-access","h-everbridge"], 1);
  if (name === "week1") return s;
  // Day 12: Week One done on both sides.
  s.conv.week1 = {held:5}; s.buddyMet = 3;
  done(s.mgrDone, ["m-buddy","m-teamwelcome","m-remind","m-announce","m-culture","m-expect","m-1on1s"], 4);
  done(s.hireDone, ["h-announce","h-benefitsvid","h-benefits","h-compliance"], 5);
  return s;
}

// ---------- the store ----------
const Store = (() => {
  let cache = null; const subs = new Set();
  let chan = null; try { chan = new BroadcastChannel(STATE_KEY); } catch (e) {}
  function valid(x){ return x && x.schema === SCHEMA && x.plan && typeof x.rev === "number" && Array.isArray(x.blockers); }
  function read(){
    let x = null; try { x = JSON.parse(Persist.get(STATE_KEY)); } catch (e) {}
    if (!valid(x)) { x = seedScenario("prehire"); write(x); }
    return x;
  }
  function write(x){ Persist.set(STATE_KEY, JSON.stringify(x)); }
  function notify(){ cache = read(); subs.forEach(fn => fn(cache)); }
  window.addEventListener("storage", e => { if (e.key === STATE_KEY) notify(); });
  if (chan) chan.onmessage = notify;
  return {
    get(){ return (cache = read()); },
    commit(who, label, fn){
      const x = read();
      fn(x);
      x.rev += 1;
      x.log.push({rev:x.rev, day:x.day, who, label});
      if (x.log.length > 200) x.log.splice(0, x.log.length - 200);
      cache = x; write(x);
      try { chan && chan.postMessage(x.rev); } catch (e) {}
      subs.forEach(fn2 => fn2(x));
      return x;
    },
    loadScenario(name){ const x = seedScenario(name); x.rev = (this.get().rev || 0) + 1; cache = x; write(x); try { chan && chan.postMessage(x.rev); } catch (e) {} subs.forEach(fn => fn(x)); },
    subscribe(fn){ subs.add(fn); return () => subs.delete(fn); }
  };
})();

// ---------- per-page view state (not shared) ----------
function uiState(page, defaults){
  const key = "greenlight.v7.ui." + page;
  const v = Object.assign({}, defaults, Persist.uiGet(key) || {});
  return { get:(k)=>v[k], set:(k,val)=>{ v[k]=val; Persist.uiSet(key, v); } };
}

// ---------- dates and words ----------
function dateFor(day){ const d = new Date(START); d.setDate(d.getDate() + day - 1); return d; }
const fmtDay = (day, opts) => dateFor(day).toLocaleDateString("en-US", opts || {weekday:"short", month:"short", day:"numeric"});
const fmtLong = day => fmtDay(day, {weekday:"long", month:"long", day:"numeric"});
function timeLabel(t){ const [h, m] = t.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2,"0")} ${h < 12 ? "AM" : "PM"}`; }
const NUM = ["zero","one","two","three","four","five","six","seven","eight","nine","ten"];
const numWord = n => NUM[n] || String(n);
const when = (s, due) => due === s.day ? "Today" : due < s.day ? `From ${fmtDay(due)}` : due === s.day + 1 ? "Tomorrow" : `On ${fmtDay(due)}`;

// ---------- completion (from V6.1, plan field names updated) ----------
const stageOf = day => STAGES.find(s => day >= s.from && day <= s.to) || (day > 90 ? STAGES[STAGES.length-1] : STAGES[0]);
const applies = t => !t.when || t.when === PEOPLE.hire.location;
const planShared = s => s.plan.status === "shared";
const namedColleagues = s => s.plan.colleagues.filter(c => c.name && c.name.trim());
function mgrDone(s, t){
  if (t.kind === "planSent") return planShared(s);
  if (t.kind === "colleagues") return namedColleagues(s).length >= 2;
  if (t.kind && t.kind.startsWith("conv:")) { const c = s.conv[t.kind.slice(5)]; return !!(c && c.held != null); }
  if (t.kind === "buddy") return s.mgrDone[t.id] != null && !!s.plan.buddy;
  return s.mgrDone[t.id] != null;
}
function hireDone(s, t){
  if (t.kind && t.kind.startsWith("conv:")) { const c = s.conv[t.kind.slice(5)]; return !!(c && c.held != null); }
  if (t.kind === "buddyMet") return s.buddyMet != null;
  return s.hireDone[t.id] != null;
}
const mtask = id => MGR_TASKS.find(t => t.id === id);
const htask = id => HIRE_TASKS.find(t => t.id === id);
const openBlocker = s => s.blockers.find(b => b.status === "open");

// ---------- manager: getting Maya ready (before Day One) ----------
// The preparation steps, in the order "Continue preparing Maya" walks them.
function prepItems(s){
  return [
    {id:"m-loc", sec:"ready", done:mgrDone(s, mtask("m-loc"))},
    {id:"m-ticket", sec:"ready", done:mgrDone(s, mtask("m-ticket"))},
    {id:"m-firstday", sec:"ready", done:mgrDone(s, mtask("m-firstday"))},
    {id:"m-email", sec:"ready", done:mgrDone(s, mtask("m-email"))},
    {id:"plan", sec:"personal", done:planShared(s), label:"Share Maya’s plan with her"},
    {id:"buddy", sec:"people", done:!!s.plan.buddy, label:"Confirm Maya’s onboarding buddy"},
    {id:"colleagues", sec:"people", done:namedColleagues(s).length >= 2, label:"Choose 2 or 3 colleagues for Maya to meet"},
    {id:"welcome1on1", sec:"people", done:s.plan.welcomeBookedDay != null, label:"Put your welcome 1:1 on the calendar"}
  ];
}
const prepComplete = s => prepItems(s).every(i => i.done);
const nextPrep = s => prepItems(s).find(i => !i.done) || null;

// ---------- manager: after Day One ----------
function mgrStageKey(day){ return day <= 7 ? "week" : day <= 30 ? "month1" : "month23"; }
function mgrSections(s){
  const view = MGR_STAGE_VIEW[mgrStageKey(s.day)];
  const leftover = ["m-loc","m-ticket","m-firstday","m-email","m-plan","m-colleagues"].filter(id => !mgrDone(s, mtask(id)));
  const secs = view.sections.map(x => Object.assign({}, x));
  if (leftover.length) secs.unshift({id:"left", title:"Still open from before Day One", tasks:leftover});
  return {title:view.title, sections:secs};
}
function nextMgrTask(s){
  for (const sec of mgrSections(s).sections) for (const id of sec.tasks) if (!mgrDone(s, mtask(id))) return {sec:sec.id, id};
  return null;
}

// ---------- new hire ----------
function hireStage(day){ return day < 1 ? "pre" : day === 1 ? "day1" : day <= 7 ? "week1" : day <= 30 ? "month1" : "month23"; }
// The one thing that matters now, and a short list of what else is today.
function hireFocus(s){
  const d = Math.max(s.day, 1);
  const order = t => HIRE_TASKS.indexOf(t);
  const open = HIRE_TASKS.filter(t => applies(t) && !t.optional && !hireDone(s, t));
  const b = openBlocker(s);
  const dueNow = open.filter(t => t.due <= d).sort((a, z) => a.due - z.due || order(a) - order(z));
  const later = open.filter(t => t.due > d).sort((a, z) => a.due - z.due || order(a) - order(z));
  const start = b ? htask(b.task) : (dueNow[0] || later[0] || null);
  if (s.day < 1) return {start, also:[], more:0, upcoming:true};
  const rest = dueNow.filter(t => t !== start);
  const timed = rest.filter(t => t.kind === "conv:welcome" && s.day === 1); // the welcome 1:1 is at a set time today
  const also = [...timed, ...rest.filter(t => !timed.includes(t))].slice(0, 3);
  return {start, also, more:rest.length - also.length, upcoming:false};
}
const nextConversation = s => CONVERSATIONS.find(c => { const x = s.conv[c.id]; return !(x && x.held != null) && c.day >= s.day; });

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
