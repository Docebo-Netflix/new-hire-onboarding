/* Greenlight V6.1 · State
   One shared record of the onboarding, in this browser's localStorage, so the manager and new hire pages stay in step.
   What changed from V5:
   - Each page keeps its own view state (which tab, what's open) in sessionStorage. Only the onboarding itself is shared.
   - Every change goes through Store.commit(), which re-reads the latest saved copy first, so one page can't overwrite the other's work.
   - Nothing completes itself because of the demo date. Demo scenarios load explicit, complete states.
   - The saved record carries a schema number; an old or broken record is replaced with a clean scenario. */
"use strict";

const STATE_KEY = "greenlight.v61.state";
const SCHEMA = 1;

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
  prehire:{label:"A week before Day One", day:-8},
  day1:{label:"Day One", day:1},
  day9:{label:"Day 9", day:9}
};
function emptyState(){
  return {
    schema:SCHEMA, rev:0, scenario:"prehire", day:-8,
    plan:{status:"draft", sentDay:null, version:0, updatedDay:null, viewedDay:null,
      welcome:"", expectations:[], priorities:[], buddy:"", colleagues:[]},
    mgrDone:{}, hireDone:{}, conv:{}, buddyMet:null, blockers:[], log:[]
  };
}
function seedScenario(name){
  const s = emptyState(); s.scenario = name; s.day = SCENARIOS[name].day;
  const done = (map, ids, day) => ids.forEach(id => map[id] = day);
  // A week before Day One: two early pre-hire steps done, plan still a draft.
  done(s.mgrDone, ["m-loc","m-ticket"], -9);
  if (name === "prehire") return s;
  // From Day One on: the plan was finished and sent before the start.
  const H = PEOPLE.hire;
  Object.assign(s.plan, {status:"sent", sentDay:-4, version:1, viewedDay:-3,
    welcome:welcomeDraft(H.first, H.team),
    expectations:SUGGEST.expectations.slice(0,3), priorities:SUGGEST.priorities.slice(0,3),
    buddy:SUGGEST.buddies[0][0],
    colleagues:SUGGEST.colleagues.slice(0,2).map(c => ({name:c[0], role:c[1], why:c[2]}))});
  done(s.mgrDone, ["m-firstday","m-email","m-hub"], -4);
  if (name === "day1") return s;
  // Day 9: Day One and most of Week One done on both sides.
  done(s.mgrDone, ["m-share","m-groups","m-ntech","m-buddy","m-teamwelcome","m-remind","m-culture","m-expect","m-announce","m-1on1s"], 3);
  s.conv.welcome = {held:1, useful:true}; s.conv.week1 = {held:5, useful:null};
  s.buddyMet = 2;
  done(s.hireDone, ["h-account","h-endpoint","h-vpn","h-security","h-workday","h-access","h-everbridge","h-workplace","h-benefitsvid","h-announce"], 2);
  return s;
}

// ---------- the store ----------
const Store = (() => {
  let cache = null; const subs = new Set();
  let chan = null; try { chan = new BroadcastChannel(STATE_KEY); } catch (e) {}
  function valid(x){ return x && x.schema === SCHEMA && x.plan && typeof x.rev === "number"; }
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
    // Always the latest saved copy, so a page never acts on a stale view of the other page's changes
    get(){ return (cache = read()); },
    /* Read the latest saved record, change it, save it. Returns the new state. */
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
    loadScenario(name){ const x = seedScenario(name); x.rev = (this.get().rev || 0) + 1; write(x); cache = x; try { chan && chan.postMessage(x.rev); } catch (e) {} subs.forEach(fn => fn(x)); },
    subscribe(fn){ subs.add(fn); return () => subs.delete(fn); }
  };
})();

// ---------- per-page view state (not shared) ----------
function uiState(page, defaults){
  const key = "greenlight.v61.ui." + page;
  const v = Object.assign({}, defaults, Persist.uiGet(key) || {});
  return { get:(k)=>v[k], set:(k,val)=>{ v[k]=val; Persist.uiSet(key, v); } };
}
// Show sources is a reviewer setting shared by both pages on purpose
const Review = {
  on(){ try { return Persist.get("greenlight.v61.sources") === "1"; } catch (e) { return false; } },
  toggle(){ Persist.set("greenlight.v61.sources", this.on() ? "0" : "1"); }
};

// ---------- dates ----------
function dateFor(day){ const d = new Date(START); d.setDate(d.getDate() + day - 1); return d; }
const fmtDay = (day, opts) => dateFor(day).toLocaleDateString("en-US", opts || {weekday:"short", month:"short", day:"numeric"});
const fmtLong = day => fmtDay(day, {weekday:"long", month:"long", day:"numeric"});
function timeLabel(t){ const [h, m] = t.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2,"0")} ${h < 12 ? "AM" : "PM"}`; }

// ---------- selectors ----------
const stageOf = day => STAGES.find(s => day >= s.from && day <= s.to) || (day > 90 ? STAGES[STAGES.length-1] : STAGES[0]);
const applies = (t) => !t.when || t.when === PEOPLE.hire.location;

function mgrDone(s, t){
  if (t.kind === "planSent") return s.plan.status === "sent";
  if (t.kind === "colleagues") return s.plan.colleagues.filter(c => c.name).length >= 2;
  if (t.kind && t.kind.startsWith("conv:")) { const c = s.conv[t.kind.slice(5)]; return !!(c && c.held != null); }
  if (t.kind === "buddy") return s.mgrDone[t.id] != null && !!s.plan.buddy;
  return s.mgrDone[t.id] != null;
}
function hireDone(s, t){
  if (t.kind && t.kind.startsWith("conv:")) { const c = s.conv[t.kind.slice(5)]; return !!(c && c.held != null); }
  if (t.kind === "buddyMet") return s.buddyMet != null;
  return s.hireDone[t.id] != null;
}
// Timing, worded without judgment
function timing(s, due){
  const d = due - s.day;
  if (d === 0) return {key:"today", text:"Due today"};
  if (d < 0) return {key:"past", text:`Was due ${fmtDay(due)}`};
  if (d === 1) return {key:"soon", text:"Due tomorrow"};
  if (d <= 7) return {key:"soon", text:`Due ${fmtDay(due)}`};
  return {key:"later", text:`${fmtDay(due)}`};
}
const convOn = (s, id) => CONVERSATIONS.find(c => c.id === id);
function nextConversation(s){
  return CONVERSATIONS.find(c => { const x = s.conv[c.id]; return !(x && x.held != null) && c.day >= s.day - 3; });
}

/* The manager's next meaningful action, in this order:
   1. The new hire is stuck on something (open blocker)
   2. A conversation is today
   3. The plan isn't sent yet (before Day One)
   4. Anything that was due, earliest first
   5. What's due today
   6. The next thing coming up */
function managerToday(s, skip){
  skip = skip || [];
  const tasks = MGR_TASKS.filter(t => !mgrDone(s, t) && !skip.includes(t.id));
  const H = PEOPLE.hire.first;
  const blocker = s.blockers.find(b => b.status === "open");
  if (blocker) return {type:"blocker", blocker, title:`Help ${H} with “${blocker.task}”`, why:`${H} is stuck: “${blocker.note}”`, src:"proposed", timing:{key:"today", text:`Raised ${fmtDay(blocker.day)}`}};
  const today = CONVERSATIONS.find(c => c.day === s.day && !(s.conv[c.id] && s.conv[c.id].held != null));
  if (today) return {type:"conv", conv:today, title:`${today.title} with ${H}`, why:`Today at ${timeLabel(today.time)}, ${today.mins} minutes. The agenda pulls in ${H}'s plan and progress.`, src:today.src, timing:{key:"today", text:`Today, ${timeLabel(today.time)}`}};
  const plan = MGR_TASKS.find(t => t.kind === "planSent");
  if (s.day <= 1 && !mgrDone(s, plan) && !skip.includes(plan.id)) return {type:"task", task:plan, title:"Finish and send " + H + "’s onboarding plan", why:`Everything ${H} sees on Day One comes from this plan: your welcome, role expectations, buddy and the people to meet.`, src:"hmc", timing:timing(s, plan.due)};
  const sorted = tasks.filter(t => t.due <= s.day + 30).sort((a, b) => a.due - b.due);
  const t = sorted[0];
  if (!t) return {type:"none", title:"You’re caught up", why:`Nothing is due for ${H} right now.`, src:"proposed", timing:{key:"later", text:""}};
  return {type:"task", task:t, title:t.t, why:t.d, src:t.src, timing:timing(s, t.due)};
}
// Up to 3 more steps due this week, leaving out anything the next step already covers
function alsoThisWeek(s, next){
  const covered = t => (next.task && next.task.id === t.id)
    || (next.task && next.task.kind === "planSent" && (t.kind === "planSent" || t.kind === "colleagues"))
    || (next.type === "conv" && t.kind === "conv:" + next.conv.id);
  return MGR_TASKS.filter(t => !mgrDone(s, t) && t.due <= s.day + 7 && !covered(t))
    .sort((a, b) => a.due - b.due).slice(0, 3);
}
function progress(s, who, stageId){
  const list = (who === "mgr" ? MGR_TASKS : HIRE_TASKS).filter(t => t.st === stageId && (who === "mgr" || applies(t)));
  const fn = who === "mgr" ? mgrDone : hireDone;
  return {done:list.filter(t => fn(s, t)).length, total:list.length};
}
function readiness(s){
  const p = s.plan, items = [
    [p.welcome.trim().length > 20, "a welcome note"],
    [p.expectations.filter(Boolean).length >= 3, "3 role expectations"],
    [p.priorities.filter(Boolean).length >= 2, "2 first priorities"],
    [!!p.buddy, "a buddy"],
    [p.colleagues.filter(c => c.name).length >= 2, "2 colleagues to meet"]];
  const ok = items.filter(i => i[0]).length;
  return {pct:Math.round(ok / items.length * 100), missing:items.filter(i => !i[0]).map(i => i[1])};
}
function agendaText(s, c){
  const H = PEOPLE.hire.first, st = stageOf(Math.max(1, s.day));
  const pr = progress(s, "hire", st.id);
  const open = HIRE_TASKS.filter(t => applies(t) && t.st === st.id && !hireDone(s, t)).slice(0, 3).map(t => t.t);
  return [`${c.title} · ${H} + ${PEOPLE.manager.first}`, `${fmtLong(c.day)}, ${timeLabel(c.time)} · ${c.mins} min`, "",
    "1. How it’s going", `   Ask: “${c.ask}”`, "",
    "2. Progress", `   ${st.label}: ${pr.done} of ${pr.total} steps done.` + (open.length ? `\n   Still open: ${open.join("; ")}.` : ""), "",
    "3. Role expectations", ...s.plan.expectations.filter(Boolean).map(x => "   • " + x), "",
    "4. Agree before you finish", "   • One thing to do before next time, and who owns it."].join("\n");
}
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
