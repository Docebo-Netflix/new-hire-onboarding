/* Greenlight V6.1 tests. Run: NODE_PATH=<dir with jsdom> node tests/run.js
   Loads each page in jsdom with a storage shared between pages (like two tabs), clicks through, and checks results. */
const {JSDOM} = require("jsdom"); const fs = require("fs"); const path = require("path");
const DIR = path.resolve(__dirname, "..");
const results = []; const errors = [];
const ok = (cond, name) => results.push([!!cond, name]);

// Shared storage across windows, firing storage events like a browser does
function sharedStorage(){
  const data = {}; const wins = new Set();
  const api = {
    getItem:k => (k in data ? data[k] : null), setItem:(k,v) => { const old = data[k] ?? null; data[k] = String(v);
      wins.forEach(w => { if (w !== api._caller) { const ev = new w.StorageEvent("storage", {key:k, oldValue:old, newValue:String(v)}); w.dispatchEvent(ev); } }); },
    removeItem:k => { delete data[k]; }, clear:() => { for (const k in data) delete data[k]; }, key:i => Object.keys(data)[i] ?? null,
    get length(){ return Object.keys(data).length; }, _wins:wins, _data:data, _caller:null
  };
  return api;
}
function inline(file){
  let html = fs.readFileSync(path.join(DIR, file), "utf8");
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => "<script>" + fs.readFileSync(path.join(DIR, src), "utf8").replace(/<\/script/g, "<\\/script") + "</script>");
  return html;
}
function open(file, store){
  const dom = new JSDOM(inline(file), {url:"http://localhost/" + file, runScripts:"dangerously", pretendToBeVisual:true,
    beforeParse(w){
      w.addEventListener("error", e => errors.push(file + ": " + e.message));
      const local = new Proxy(store, {get(t, p){ if (p === "setItem") return (k, v) => { store._caller = local; t.setItem(k, v); store._caller = null; }; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; }});
      Object.defineProperty(w, "localStorage", {value:local, configurable:true});
      store._wins.add(w);
    }});
  return dom;
}
const G = (d, n) => d.window.eval(n);
const W = d => d.window, Q = (d, s) => d.window.document.querySelector(s), QA = (d, s) => [...d.window.document.querySelectorAll(s)];
const text = d => Q(d, "#app").textContent.replace(/\s+/g, " ");
const click = (d, s) => { const el = Q(d, s); if (!el) { results.push([false, "missing " + s]); return false; } el.click(); return true; };
const type = (d, s, v) => { const el = Q(d, s); el.focus(); el.value = v; el.dispatchEvent(new d.window.Event("input", {bubbles:true})); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const state = st => JSON.parse(st._data["greenlight.v61.state"]);

(async () => {
  // ---------- 1. Architecture ----------
  let st = sharedStorage();
  let m = open("manager.html", st);
  ok(state(st).schema === 1 && state(st).scenario === "prehire", "A1 first open seeds the pre-hire scenario with schema 1");
  st._data["greenlight.v61.state"] = '{"v":5,"junk":true}';
  m = open("manager.html", st);
  ok(state(st).schema === 1, "A2 an old or broken saved record is replaced with a clean scenario");
  const h = open("hire.html", st);
  // UI state is per page: switching the manager's tab doesn't change anything shared
  const rev0 = state(st).rev;
  click(m, '[data-action="view:checklist"]');
  ok(state(st).rev === rev0, "A3 changing the manager's tab writes nothing to the shared record");
  ok(W(m).sessionStorage.getItem("greenlight.v61.ui.manager").includes("checklist"), "A4 the manager's tab is kept in that page's session only");
  click(m, '[data-action="view:today"]');
  // No clobbering: two pages change different things one after the other
  G(m,"Store").commit("manager", "test m", s => s.mgrDone["m-email"] = s.day);
  G(h,"Store").commit("hire", "test h", s => s.hireDone["h-account"] = s.day);
  const s2 = state(st);
  ok(s2.mgrDone["m-email"] != null && s2.hireDone["h-account"] != null, "A5 changes from both pages are kept (no overwrite)");
  ok(s2.log.slice(-2).map(x => x.who).join() === "manager,hire", "A6 every change is logged with who made it");
  // Scenarios are explicit: changing the date alone completes nothing
  click(m, '[data-action="scenario:day1"]');
  const d1 = state(st);
  ok(d1.plan.status === "sent" && !d1.conv.welcome, "A7 Day One scenario: plan sent, welcome 1:1 not held yet");
  ok(Object.keys(d1.hireDone).length === 0, "A8 Day One scenario: no new hire steps are done by default");

  // ---------- 2. Content fidelity ----------
  const C = {HIRE_TASKS:G(m,"HIRE_TASKS"), MGR_TASKS:G(m,"MGR_TASKS"), STAGES:G(m,"STAGES")};
  ok(C.HIRE_TASKS.every(t => t.src), "C1 every new hire step names its source");
  ok(C.MGR_TASKS.every(t => t.src), "C2 every manager step names its source");
  ok(!C.HIRE_TASKS.some(t => /I-9/.test(t.t + t.d)) && !/For UCAN/.test(fs.readFileSync(path.join(DIR, "js/content.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")), "C3 locked edits applied: no I-9 step, no “For UCAN” label in content");
  ok(C.MGR_TASKS.filter(t => t.src === "hmc").length >= 25, "C4 the HM Checklist's steps are all present");
  ok(C.STAGES.map(s => s.label).join("|") === "Pre-Hire|Day One|Week One|Month One|Months Two and Three", "C5 sections match the Toolkit's section names");
  click(m, '[data-action="sources"]');
  ok(QA(m, ".src").length > 0, "C6 Show sources labels items on the page");
  ok(Q(m, "footer").textContent.includes("Open decisions"), "C7 open decisions are listed when sources are shown");
  click(m, '[data-action="sources"]');
  ok(QA(m, ".src").length === 0, "C8 sources are hidden by default for a clean demo");

  // ---------- 3. Manager Today ----------
  click(m, '[data-action="scenario:prehire"]');
  ok(text(m).includes("Finish and send Maya’s onboarding plan"), "T1 before Day One, the next step is the plan");
  ok(QA(m, "h1").length === 1 && Q(m, "#next-title"), "T2 one page title and a single next-step heading");
  ok(text(m).includes("Maya starts in 9 days"), "T3 the page says when Maya starts");
  click(m, '[data-action="view:plan"]');
  ok(text(m).includes("0% ready") || text(m).includes("% ready"), "T4 the plan editor shows readiness");
  click(m, '[data-action="draft"]');
  ok(state(st).plan.welcome.includes("so glad"), "T5 the welcome draft fills in");
  for (let i = 0; i < 3; i++) click(m, '[data-action="sug:expectations"]');
  for (let i = 0; i < 2; i++) click(m, '[data-action="sug:priorities"]');
  click(m, '[data-action="buddy"]'); click(m, '[data-action="col"]'); click(m, '[data-action="col"]');
  ok(text(m).includes("100% ready"), "T6 suggestions take the plan to 100% ready");
  type(m, "#welcome", "Hi Maya <img src=x onerror=alert(1)> welcome!");
  await wait(300);
  ok(state(st).plan.welcome.includes("<img"), "T7 typing saves after a short pause");
  ok(Q(m, "#preview").innerHTML.includes("&lt;img") && !Q(m, "#preview img"), "T8 the preview shows typed text as text");
  W(m).document.activeElement.blur();
  click(m, '[data-action="send"]');
  ok(state(st).plan.status === "sent", "T9 sending marks the plan sent");
  ok(Q(m, "#toast").textContent.includes("Maya can see the plan now"), "T10 sending confirms in a message");
  ok(W(m).document.activeElement && W(m).document.activeElement.id === "next-title", "T11 focus moves to the new next step");
  ok(!text(m).includes("Finish and send"), "T12 after sending, Today moves on to the next step");
  // the checklist step completes itself
  ok(G(m,"mgrDone")(state(st), C.MGR_TASKS.find(t => t.id === "m-plan")), "T13 the checklist's “Finalize the plan” step is done because the plan was sent");
  ok(G(m,"mgrDone")(state(st), C.MGR_TASKS.find(t => t.id === "m-colleagues")), "T14 the colleagues step is done because the plan lists 2");
  // mark done advances
  const firstNext = Q(m, "#next-title").textContent;
  if (Q(m, '.hero [data-action^="done:"]')) { click(m, '.hero [data-action^="done:"]'); ok(Q(m, "#next-title").textContent !== firstNext, "T15 marking the next step done shows a new next step"); }
  else ok(false, "T15 the next step has a Mark done button");
  const beforeSkip = Q(m, "#next-title").textContent;
  click(m, '.hero [data-action^="skip:"]');
  ok(Q(m, "#next-title").textContent !== beforeSkip && text(m).includes("you set aside"), "T16 Not now sets a step aside for this session");
  click(m, '[data-action="unskip"]');
  ok(Q(m, "#next-title").textContent === beforeSkip, "T17 the set-aside step can come back");
  // Day One: conversation first
  click(m, '[data-action="scenario:day1"]');
  ok(text(m).includes("Welcome 1:1 and plan walkthrough with Maya"), "T18 on Day One, the welcome 1:1 is the next step");
  ok(!Q(m, ".card").textContent.includes("Welcome your new hire to Netflix"), "T18b Also this week leaves out the step the 1:1 already covers");
  click(m, '.hero [data-action^="agenda:"]');
  ok(Q(m, "#agenda") && text(m).includes("How do you like to give and receive feedback?"), "T19 the agenda opens with the Guide's question");
  click(m, '#agenda [data-action^="held:"]');
  ok(state(st).conv.welcome && state(st).conv.welcome.held === 1, "T20 marking the 1:1 held saves it");
  ok(G(h,"hireDone")(state(st), C.HIRE_TASKS.find(t => t.id === "h-review")), "T21 Maya's “Review this plan with your manager” step is done too");
  // Day 9
  click(m, '[data-action="scenario:day9"]');
  ok(text(m).includes("Invite your new hire to shadow meetings") && text(m).includes("Due tomorrow"), "T22 on Day 9 the next step is the next due checklist step, with plain timing");
  ok(!/overdue|late|behind/i.test(text(m)), "T23 no judging words on Today");
  click(m, '[data-action="view:checklist"]');
  ok(QA(m, ".sec-h").length === 5 && QA(m, '.done-box[aria-disabled="true"]').length >= 5, "T24 the checklist shows 5 sections, and linked steps can't be ticked by hand");
  click(m, '[data-action="view:today"]');

  // ---------- 4. Cross-page ----------
  click(m, '[data-action="scenario:prehire"]');
  ok(text(h).includes("getting your onboarding plan ready"), "X1 before the plan is sent, the new hire page says it's on its way");
  click(m, '[data-action="view:plan"]'); click(m, '[data-action="draft"]'); click(m, '[data-action="send"]');
  await wait(20);
  ok(text(h).includes("so glad you’re joining"), "X2 after sending, the new hire page shows the manager's welcome without a reload");
  ok(state(st).plan.viewedDay != null, "X3 the new hire opening the plan is recorded");
  click(m, '[data-action="view:today"]');
  ok(text(m).includes("Opened"), "X4 the manager sees that the plan was opened");

  // ---------- 5. Accessibility basics ----------
  for (const d of [m, h]) {
    const doc = W(d).document;
    const ids = QA(d, "[id]").map(e => e.id); ok(new Set(ids).size === ids.length, "Y1 no duplicate ids on " + doc.title);
    ok(QA(d, "button").every(b => (b.textContent.trim() || b.getAttribute("aria-label"))), "Y2 every button has a name on " + doc.title);
    ok(QA(d, "input,textarea").every(i => i.getAttribute("aria-label") || i.getAttribute("aria-labelledby") || (i.id && Q(d, `label[for="${i.id}"]`))), "Y3 every field has a label on " + doc.title);
    ok(Q(d, "main") && Q(d, "header") && Q(d, ".skip"), "Y4 landmarks and a skip link on " + doc.title);
  }

  const pass = results.filter(r => r[0]).length;
  results.forEach(r => console.log((r[0] ? "PASS " : "FAIL ") + r[1]));
  console.log(`\n${pass} of ${results.length} passed. Script errors: ${errors.length ? errors.join(" | ") : "none"}`);
  process.exit(pass === results.length && !errors.length ? 0 : 1);
})();
