/* Greenlight V7 tests. Run: NODE_PATH=<dir with jsdom> node tests/run.js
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
const state = st => JSON.parse(st._data["greenlight.v7.state"]);
const visible = el => { for (let e = el; e; e = e.parentElement) if (e.hidden) return false; return true; };
const vtext = (d, sel) => { const el = Q(d, sel || "#app"); if (!el) return ""; const parts = []; const walk = n => { if (n.nodeType === 3) parts.push(n.textContent); else if (n.nodeType === 1 && !n.hidden && n.tagName !== "SCRIPT") n.childNodes.forEach(walk); }; walk(el); return parts.join(" ").replace(/\s+/g, " "); };
const controls = (d, sel) => QA(d, (sel || "#app") + " button, " + (sel || "#app") + " a, " + (sel || "#app") + " input, " + (sel || "#app") + " textarea").filter(visible);
const F = (d, name) => G(d, name);

(async () => {
  // ================= 1. State carried over from V6.1 =================
  let st = sharedStorage();
  let m = open("manager.html", st);
  ok(state(st).schema === 2 && state(st).scenario === "prehire", "S1 first open seeds the week-before scenario with schema 2");
  st._data["greenlight.v7.state"] = JSON.stringify({schema:1, plan:{}, rev:3});
  m = open("manager.html", st);
  ok(state(st).schema === 2 && Array.isArray(state(st).blockers), "S2 a V6.1-shaped or broken record is replaced with a clean scenario");
  const h = open("hire.html", st);
  const rev0 = state(st).rev;
  click(m, '[data-action="sec:ready"]');
  ok(state(st).rev === rev0, "S3 opening a section writes nothing to the shared record");
  ok((W(m).sessionStorage.getItem("greenlight.v7.ui.manager") || "").includes('"ready":true'), "S4 what's open is kept in that page's session only");
  G(m, "Store").commit("manager", "t", s => s.mgrDone["m-email"] = s.day);
  G(h, "Store").commit("hire", "t", s => s.hireDone["h-workday"] = s.day);
  ok(state(st).mgrDone["m-email"] != null && state(st).hireDone["h-workday"] != null, "S5 changes from both pages are kept (no overwrite)");
  // The demo day alone never completes anything
  click(m, '[data-action="restart"]');
  const before = state(st);
  G(m, "Store").commit("demo", "jump day", s => { s.day = 40; });
  const after = state(st), M_ = F(m, "MGR_TASKS"), H_ = F(m, "HIRE_TASKS");
  ok(M_.filter(t => F(m, "mgrDone")(after, t)).length === M_.filter(t => F(m, "mgrDone")(before, t)).length
    && H_.filter(t => F(m, "hireDone")(after, t)).length === H_.filter(t => F(m, "hireDone")(before, t)).length, "S6 moving the date forward marks nothing done");
  click(m, '[data-action="restart"]');

  // ================= 2. Content fidelity carried over =================
  click(m, '[data-action="sec:ready"]'); // close it again for the first-screen checks
  ok(M_.length === 26 && M_.every(t => t.src) && H_.every(t => t.src), "C1 all 26 manager steps and every new hire step keep a source");
  ok(!H_.some(t => /I-9|work authori/i.test(t.t + t.d)), "C2 no work authorization step is coded as a requirement");
  ok(F(m, "OPEN_DECISIONS").some(d => /I-9/.test(d[0])) && F(m, "OPEN_DECISIONS").some(d => /Applicability/.test(d[0])), "C3 work authorization and applicability labels sit in the open-decisions register");
  ok(F(m, "STAGES").map(s => s.label).join("|") === "Pre-Hire|Day One|Week One|Month One|Months Two and Three", "C4 periods keep the Toolkit's names");

  // ================= 3. Manager first screen: no dashboard =================
  const mt = vtext(m);
  ok(/Maya joins in seven days\./.test(mt) && /Let’s make sure she feels ready\./.test(mt), "M1 headline: Maya joins in seven days. Let’s make sure she feels ready.");
  ok(QA(m, "h1").length === 1, "M2 one page title");
  ok(controls(m).filter(b => b.classList.contains("primary")).length === 1 && Q(m, "#cta").textContent.trim() === "Continue preparing Maya", "M3 exactly one main action: Continue preparing Maya");
  ok(!Q(m, '[role="tablist"],[role="tab"],aside,nav') && !/\d+\s?%/.test(vtext(m, "body")), "M4 no tabs, no sidebar, no percentages anywhere on the page");
  ok(QA(m, ".psec").length === 3 && ["Ready for Day One", "Make it personal", "Bring people together"].every(x => mt.includes(x)), "M5 exactly three preparation sections, in plain words");
  ok(QA(m, ".sec-body").every(b => b.hidden), "M6 the sections start closed, so the first screen is the headline, one action and three lines");
  ok(!Q(m, "#app [data-action^=scenario], #app [data-action=theme]") && Q(m, "#demo-panel").hidden, "M7 demo controls are outside the page content and closed");
  ok(Q(m, '.more a').textContent.trim() === "All responsibilities & source details", "M8 one quiet footer link to the full list");
  // Continue opens the next item, which says who owns it and where
  click(m, "#cta");
  ok(!Q(m, "#sb-ready").hidden && !Q(m, "#rowb-m-ticket").hidden, "M9 Continue opens the next step: the New Hire Ticket");
  ok(W(m).document.activeElement === Q(m, '[data-action="row:m-ticket"]'), "M10 focus moves to that step");
  const tk = vtext(m, "#row-m-ticket");
  ok(tk.includes("You, in Workday") && tk.includes("N-Tech owns the setup itself") && tk.includes("Complete your New Hire Ticket in Workday"), "M11 the step shows the owner, the handoff to N-Tech and the exact checklist wording");
  click(m, '#row-m-ticket [data-action="done:m-ticket"]');
  ok(vtext(m, "#row-m-ticket").includes("not verified by Workday"), "M12 done reads “marked done by you, not verified by Workday”");
  ok(W(m).document.activeElement === Q(m, "#cta") && Q(m, "#toast").textContent.includes("Next: Plan Maya’s first day"), "M13 focus returns to the main action and the next step is announced");
  click(m, "#cta"); click(m, '#row-m-firstday [data-action^="done:"]');
  click(m, "#cta"); click(m, '#row-m-email [data-action^="done:"]');
  // ---- Acceptance flow: one welcome line, one priority, a buddy, and Maya's exact view ----
  click(m, "#cta");
  ok(W(m).document.activeElement && W(m).document.activeElement.id === "f-welcome", "M14 Continue then opens Make it personal at the welcome");
  ok(QA(m, "#sb-personal input, #sb-personal textarea").length === 6, "M15 the plan starts with four edits: welcome, 2 priorities, 2 expectations, a contribution");
  type(m, "#f-welcome", "Maya, the team can’t wait to work with you. <b>Welcome</b>!");
  await wait(300);
  click(m, '[data-action="add:priorities"]');
  type(m, "#f-priorities-2", "Pair with Sam on the settings flow");
  await wait(300);
  W(m).document.activeElement.blur(); await wait(5);
  ok(state(st).plan.welcome.includes("can’t wait") && state(st).plan.priorities[2] === "Pair with Sam on the settings flow", "M16 the edits save on their own");
  ok(vtext(h).includes("Sample note") && !vtext(h).includes("can’t wait"), "H1 before sharing, Maya sees a clearly labeled sample note, not the draft");
  ok(vtext(h).includes("To discuss at your first 1:1 with Jordan."), "H2 with no agreed contribution, Maya sees “To discuss at your first 1:1”");
  click(m, '[data-action="share"]'); await wait(5);
  ok(state(st).plan.status === "shared" && F(m, "mgrDone")(state(st), M_.find(t => t.id === "m-plan")), "M17 Share completes the checklist's “Finalize the plan” step");
  ok(vtext(h).includes("can’t wait") && !vtext(h).includes("Sample note") && !Q(h, "blockquote b"), "X1 Maya's page shows the new welcome at once, as text");
  click(m, "#cta");
  click(m, '#buddy-choices [data-action="buddy:0"]');
  ok(state(st).plan.buddy === "Sam Okafor", "M18 one tap confirms a buddy");
  click(m, '[data-action="preview"]');
  const pv = Q(m, "#overlay .dialog");
  ok(pv && Q(m, "#overlay").hidden === false && pv.getAttribute("role") === "dialog" && pv.getAttribute("aria-modal") === "true", "M19 See what Maya will see opens a labeled dialog on the same page");
  const pvHTML = Q(m, "#overlay .hire-home").innerHTML, hHTML = Q(h, ".hire-home").innerHTML;
  const norm = x => x.replace(/ (id|aria-labelledby|data-action|tabindex)="[^"]*"/g, "").replace(/<(h1|p) class="title"/g, "<T").replace(/<\/(h1|p)>/g, "</X>").replace(/ disabled=""/g, "").replace(/<a [^>]*>|<\/a>|<span class="quietlink">|<\/span>/g, "");
  ok(norm(pvHTML) === norm(hHTML), "M20 the preview is the exact page Maya sees (same markup, buttons inert)");
  ok(vtext(m, "#overlay").includes("Sam Okafor") && vtext(m, "#overlay").includes("can’t wait"), "M21 the preview shows the new welcome and the buddy");
  ok(QA(m, "#overlay [data-action]").filter(b => b.dataset.action !== "closepreview").length === 0, "M22 nothing in the preview can be pressed by mistake");
  click(m, "#pv-close");
  ok(Q(m, "#overlay").hidden && W(m).document.activeElement === Q(m, '[data-action="preview"]'), "M23 Close returns focus to the button that opened it");
  click(m, '#col-sugs [data-action^="col:"]'); click(m, '#col-sugs [data-action^="col:"]');
  click(m, '[data-action="book"]');
  ok(Q(m, "#cta").textContent.trim() === "Review Maya’s first week", "M24 when everything is ready, the main action becomes Review Maya’s first week");
  click(m, "#cta");
  ok(vtext(m, "#week-panel").includes("welcome 1:1 with Maya") && vtext(m, "#week-panel").includes("N-Tech owns the setup"), "M25 the first week shows who does what");
  ok(QA(h, ".plist li").length === 4, "X2 Maya's page now lists Jordan, her buddy and two colleagues");

  // ================= 4. Full list: nothing deleted, all searchable =================
  click(m, '[data-action="all"]');
  ok(QA(m, ".frow").length === 26 && QA(m, ".fsec").length === 5, "F1 the full list has all 26 checklist steps in the 5 original periods");
  ok(QA(m, ".frow .src").length >= 26 && vtext(m).includes("Source and version used") && vtext(m).includes("Work authorization (I-9) step"), "F2 every step shows its source; the version table and open decisions are there");
  type(m, "#q", "culture");
  ok(QA(m, ".frow").filter(visible).length === 2 && Q(m, "#q-count").textContent.startsWith("2 of 26"), "F3 search narrows the list (culture: 2 steps)");
  type(m, "#q", "");
  W(m).document.activeElement.blur();
  click(m, '[data-action="home"]');
  ok(Q(m, "#cta"), "F4 Back returns to the main page");

  // ================= 5. New hire first screen =================
  click(m, '[data-action="scenario:day1"]'); await wait(5);
  const ht = vtext(h);
  ok(/Welcome to Netflix, Maya\./.test(ht), "H3 Day One: a personal welcome headline");
  const order = ["#h-note", "#h-start", "#h-people", "#h-contrib"].map(sel => Q(h, sel));
  ok(order.every(Boolean) && order.every((e, i) => i === 0 || (order[i - 1].compareDocumentPosition(e) & 4)), "H4 order: Jordan's note, Start here, People, First contribution");
  const card = vtext(h, ".focus-card");
  ok(card.includes("Set up your laptop and Netflix account") && card.includes("#ntech-help") && card.includes("N-Tech Onboarding") && card.includes("Almost everything else"), "H5 Start here: one action, why it matters, where, and the help route");
  ok(QA(h, ".also li").length <= 3 && vtext(h, ".also").includes("Walk through your plan with Jordan"), "H6 a short “Also important today” list (3 at most), with the 10:00 welcome 1:1 first");
  ok(controls(h).length <= 8, "H7 no wall of checkboxes: at most 8 things to press on the first screen (" + controls(h).length + ")");
  ok(!/Self ID/.test(vtext(h, ".start")), "H8 the voluntary Self ID step never shows as a to-do on the first screen");
  ok(!M_.some(t => ht.includes(t.t)), "H9 no manager responsibility appears on Maya's page");
  ok(Q(h, ".more a").textContent.trim() === "View my full onboarding plan and action list", "H10 one quiet link to the full plan");
  click(h, '.focus-card [data-action="done:h-account"]');
  ok(state(st).hireDone["h-account"] === 1 && vtext(h, ".focus-card").includes("Install Endpoint Verification"), "H11 Mark as done moves Start here to the next step");
  ok(Q(h, "#toast").textContent.includes("Marked done by you"), "H12 the confirmation says it was marked by Maya");
  // full plan
  click(h, ".more a");
  ok(vtext(h).includes("Your full onboarding plan") && QA(h, ".frow").length === H_.length, "H13 the full plan lists every new hire step");
  const selfid = QA(h, ".frow").find(r => r.textContent.includes("Self ID"));
  ok(selfid && selfid.textContent.includes("Voluntary") && !selfid.textContent.includes("Required"), "H14 Self ID is labeled Voluntary, never Required");
  ok(QA(h, ".frow.na").length === 1 && vtext(h).includes("Not part of your plan"), "H15 the remote-only step shows as not part of Maya's plan");
  ok(Q(h, ".video-slot") && vtext(h).includes("approved, authentic Netflix footage"), "H16 one quiet placeholder for approved Netflix footage");
  ok(vtext(h).includes("isn’t checked against Workday"), "H17 the plan says “done” is Maya's own mark, not a system check");
  click(h, '[data-action="home"]');

  // ================= 6. Blocked technology setup and follow-up =================
  click(m, '[data-action="restart"]'); await wait(5);
  click(h, '[data-action="stuck:h-account"]');
  ok(Q(h, ".blockform") && Q(h, ".blockform legend").textContent.includes("What’s happening"), "B1 Something isn’t working opens a short form");
  Q(h, '.blockform input[value="1"]').checked = true;
  Q(h, "#b-note").value = "Private: I think my password reset went to an old email";
  Q(h, ".blockform").dispatchEvent(new (W(h).Event)("submit", {bubbles:true, cancelable:true}));
  await wait(5);
  const b = state(st).blockers[0];
  ok(b && b.status === "open" && b.task === "h-account" && state(st).hireDone["h-account"] == null, "B2 the step is recorded as blocked, not done");
  const bc = vtext(h, ".focus-card");
  ok(bc.includes("Blocked · Follow-up pending") && bc.includes("N-Tech owns technical setup") && bc.includes("#ntech-help"), "B3 Maya sees who fixes it, the next step and Follow-up pending");
  ok(!/ticket (number|#)|INC\d|#\d{3,}|resolved by N-Tech|fixed by N-Tech/i.test(bc), "B4 no invented ticket number or resolution");
  const mn = vtext(m, ".notice");
  ok(mn.includes("technology setup is blocked") && mn.includes("N-Tech owns the fix") && !mn.includes("password reset"), "B5 Jordan gets a plain notice without Maya's private note");
  click(m, '[data-action="seen"]'); await wait(5);
  ok(vtext(h, ".focus-card").includes("Jordan has seen this"), "B6 Jordan's response shows on Maya's page");
  click(h, '[data-action="contacted"]');
  ok(vtext(m, ".notice").includes("has contacted N-Tech"), "B7 Maya's follow-up shows on Jordan's page");
  ok(vtext(h, ".focus-card").includes("Follow-up pending"), "B8 it stays pending until Maya says it works");
  click(h, '[data-action="resolved"]'); await wait(5);
  ok(state(st).blockers[0].status === "resolved" && state(st).hireDone["h-account"] === 1 && !Q(m, ".notice"), "B9 It’s working now closes it, marks the step done by Maya, and clears Jordan's notice");

  // ================= 7. Later stages change emphasis, never completion =================
  click(m, '[data-action="scenario:week1"]'); await wait(5);
  ok(/Your first week, Maya\./.test(vtext(h)) && vtext(h, "section.contrib").includes("Your early priorities"), "L1 Day 3: Maya's page adds her early priorities");
  ok(vtext(h, ".focus-card").includes("Meet your onboarding buddy") && QA(h, '[data-action="met"]').length === 1, "L2 Day 3: Start here moves on to meeting the buddy, with one button for it");
  ok(/Maya’s first week\./.test(vtext(m)) && Q(m, "#cta").textContent.includes("Continue with Maya’s first week"), "L3 Day 3: Jordan's page becomes Maya's first week with one action");
  click(m, "#cta");
  const nx = Q(m, '.row-btn[aria-expanded="true"]');
  ok(nx && W(m).document.activeElement === nx, "L4 Continue opens Jordan's next step for the week");
  click(m, '[data-action="scenario:month1"]'); await wait(5);
  const hm = ["#h-start", "#h-contrib", "#h-people"].map(sel => Q(h, sel));
  ok(!Q(h, "#h-note") && hm.every(Boolean) && (hm[1].compareDocumentPosition(hm[2]) & 4), "L5 Day 12: Maya's page leads with Start here, then her contribution, then people");
  ok(vtext(h, "section.contrib").includes("Next with Jordan: Month One reflection"), "L6 Day 12: the next conversation with Jordan is in view");
  ok(/Maya’s first month\./.test(vtext(m)), "L7 Day 12: Jordan's page is about Maya's first month");

  // ================= 8. Accessibility and safety basics =================
  for (const d of [m, h]) {
    const doc = W(d).document;
    const ids = QA(d, "[id]").map(e => e.id); ok(new Set(ids).size === ids.length, "Y1 no duplicate ids on " + doc.title);
    ok(QA(d, "button").every(b => (b.textContent.trim() || b.getAttribute("aria-label"))), "Y2 every button has a name on " + doc.title);
    ok(QA(d, "input,textarea").every(i => i.type === "radio" ? i.closest("label") : (i.getAttribute("aria-label") || (i.id && Q(d, `label[for="${i.id}"]`)))), "Y3 every field has a label on " + doc.title);
    ok(Q(d, "main") && Q(d, "header") && Q(d, ".skip") && doc.documentElement.lang === "en", "Y4 landmarks, a skip link and a language on " + doc.title);
    ok(QA(d, "[aria-expanded]").every(b => b.tagName === "BUTTON"), "Y5 everything that opens is a real button on " + doc.title);
  }
  const css = fs.readFileSync(path.join(DIR, "css/v7.css"), "utf8");
  ok(/prefers-reduced-motion/.test(css) && /:focus-visible/.test(css) && !/:hover[^{]*\{[^}]*display\s*:\s*(block|flex)/.test(css), "Y6 reduced motion, visible focus, and nothing that only appears on hover");
  const all = ["manager.html","hire.html","index.html","js/content.js","js/store.js","js/views.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  ok(!/https?:\/\//.test(all) && !/fetch\(|XMLHttpRequest|sendBeacon/.test(all), "Y7 no web addresses and no network calls: nothing is sent anywhere");

  const pass = results.filter(r => r[0]).length;
  results.forEach(r => console.log((r[0] ? "PASS " : "FAIL ") + r[1]));
  console.log(`\n${pass} of ${results.length} passed. Script errors: ${errors.length ? errors.join(" | ") : "none"}`);
  process.exit(pass === results.length && !errors.length ? 0 : 1);
})();
