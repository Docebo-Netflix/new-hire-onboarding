/* Greenlight V7 · Shared views
   hireHome() draws Maya's welcome page. The manager's "See what Maya will see" uses the same function,
   so the preview is exactly what Maya gets. */
"use strict";

const H = PEOPLE.hire, M = PEOPLE.manager;
const srcTag = src => { const x = SOURCES[src]; return x ? `<span class="src src-${src}" title="${esc(x.long)}">${esc(x.short)}</span>` : ""; };
// A button, or a quiet disabled stand-in when drawn inside a preview
const btn = (o, action, label, cls, extra) => o.preview
  ? `<button type="button" class="${cls || "btn"}" disabled tabindex="-1">${esc(label)}</button>`
  : `<button type="button" class="${cls || "btn"}" data-action="${esc(action)}"${extra || ""}>${esc(label)}</button>`;
const initials = n => n.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
const kickerFor = day => {
  const st = hireStage(day);
  if (st === "pre") return "Before Day One";
  if (st === "day1") return "Day One · Get Oriented";
  if (st === "week1") return "Week One · Build Context and Connections";
  if (st === "month1") return "Month One · Learn How Netflix Works";
  return day <= 60 ? "Month Two · Connect the Dots" : "Month Three · Sharpen Your Judgment";
};

// ---------- Maya's welcome page ----------
function hireHome(s, o){
  o = o || {};
  const P = s.plan, st = hireStage(s.day), shared = planShared(s) || o.asShared;
  const hTag = o.preview ? "p" : "h1";
  const head = {
    pre:[`Welcome, ${H.first}.`, `You start ${fmtLong(1)}. Here’s what to expect, and who’s ready for you.`],
    day1:[`Welcome to Netflix, ${H.first}.`, "Today is about getting set up and meeting the people around you."],
    week1:[`Your first week, ${H.first}.`, "This week is about people and context."],
    month1:[`Your first month, ${H.first}.`, "Time to learn how Netflix works and start contributing."],
    month23:[`Connecting the dots, ${H.first}.`, "Keep the conversations going, and look ahead to NEC Capstone."]
  }[st];
  const parts = {
    note:noteBlock(s, o, shared), start:startBlock(s, o), people:peopleBlock(s, Object.assign({buddyInStart:[hireFocus(s).start, ...hireFocus(s).also].some(t => t && t.kind === "buddyMet")}, o), shared),
    contrib:contribBlock(s, o, shared), capstone:st === "month23" ? capstoneBlock(s) : ""
  };
  const order = {pre:["note","start","people","contrib"], day1:["note","start","people","contrib"], week1:["note","start","people","contrib"],
    month1:["start","contrib","people"], month23:["start","contrib","people","capstone"]}[st];
  return `<div class="hire-home">
    <p class="kicker">${esc(kickerFor(s.day))}</p>
    <${hTag} class="title" ${o.preview ? 'id="pv-title"' : 'id="page-title" tabindex="-1"'}>${esc(head[0])}</${hTag}>
    <p class="lede">${esc(head[1])}</p>
    ${order.map(k => parts[k]).join("")}
    <p class="more">${o.preview ? `<span class="quietlink">View my full onboarding plan and action list</span>` : `<a class="quietlink" href="#plan" data-action="full">View my full onboarding plan and action list</a>`}</p>
  </div>`;
}

function noteBlock(s, o, shared){
  const P = s.plan, text = shared && P.welcome.trim() ? P.welcome : welcomeDraft(H.first, H.team);
  const sample = !(shared && P.welcome.trim());
  return `<section class="note" aria-labelledby="${o.preview ? "pv-" : ""}h-note">
    <h2 class="kick" id="${o.preview ? "pv-" : ""}h-note">A note from ${esc(M.first)}</h2>
    ${sample ? `<p class="sample">Sample note. ${esc(M.first)} hasn’t shared a personal note yet.</p>` : ""}
    <blockquote><p>${esc(text)}</p></blockquote>
    <p class="sig">${esc(M.first)} ${esc(M.last)}, ${esc(M.title)}</p>
  </section>`;
}

function startBlock(s, o){
  const f = hireFocus(s);
  const id = o.preview ? "pv-h-start" : "h-start";
  if (!f.start) return `<section class="start" aria-labelledby="${id}"><h2 id="${id}">Start here</h2><div class="focus-card"><p>You’re all caught up. Your full plan has what’s coming next.</p></div></section>`;
  const t = f.start, c = HIRE_CARD[t.id] || {}, b = openBlocker(s), blocked = b && b.task === t.id;
  const help = c.help || DEFAULT_HELP;
  let body;
  if (blocked) body = blockedCard(s, o, t, c, b);
  else {
    const UIx = o.ui || {get:() => null};
    const formOpen = !o.preview && UIx.get("blockForm") === t.id;
    const whenTxt = f.upcoming ? `On your first day, ${fmtDay(t.due)}` : (t.kind === "conv:welcome" && s.day === 1 ? `Today, ${timeLabel(CONVERSATIONS[0].time)}` : when(s, t.due));
    let actions = "";
    if (!f.upcoming) {
      if (t.kind && t.kind.startsWith("conv:")) actions = `<p class="meta">${esc(M.first)} marks this as held after you meet.</p>`;
      else if (t.kind === "buddyMet") actions = btn(o, "met", `I’ve met ${s.plan.buddy || "my buddy"}`, "btn primary");
      else actions = btn(o, "done:" + t.id, "Mark as done", "btn primary");
      if (c.blockable && !formOpen) actions += btn(o, "stuck:" + t.id, "Something isn’t working", "btn quiet");
    }
    body = `<article class="focus-card">
      <p class="when">${esc(whenTxt)}</p>
      <h3>${esc(c.short || t.t)}</h3>
      ${c.why ? `<p class="why">${esc(c.why)}</p>` : ""}
      <dl class="facts">
        <div><dt>What to do</dt><dd>${esc(t.d)}</dd></div>
        ${t.r ? `<div><dt>Where</dt><dd>${esc(t.r)}</dd></div>` : ""}
        <div><dt>Help</dt><dd>${esc(help.text)}</dd></div>
        ${c.owner ? `<div><dt>Who owns it</dt><dd>${esc(c.owner)}</dd></div>` : ""}
      </dl>
      ${f.upcoming ? `<p class="meta">Nothing to do here before then. The rest of your first day is in your full plan.</p>` : ""}
      ${formOpen ? blockForm(t) : `<div class="actions">${actions}</div>`}
    </article>`;
  }
  const also = f.also.length ? `<div class="also"><h3 id="${o.preview ? "pv-" : ""}also-h">Also important today</h3><ul aria-labelledby="${o.preview ? "pv-" : ""}also-h">
    ${f.also.map(a => { const ac = HIRE_CARD[a.id] || {};
      const right = a.kind && a.kind.startsWith("conv:") ? `<span class="meta">${s.day === 1 && a.kind === "conv:welcome" ? timeLabel(CONVERSATIONS[0].time) + " with " + esc(M.first) : "With " + esc(M.first)}</span>`
        : a.kind === "buddyMet" ? btn(o, "met", "I’ve met them", "btn small") : btn(o, "done:" + a.id, "Done", "btn small", ` aria-label="Mark done: ${esc(ac.short || a.t)}"`);
      return `<li><span>${esc(ac.short || a.t)}</span>${right}</li>`; }).join("")}
    </ul>${f.more ? `<p class="meta">${f.more} more for today in your full plan.</p>` : ""}</div>` : "";
  return `<section class="start" aria-labelledby="${id}"><h2 id="${id}">Start here</h2>${body}${also}</section>`;
}

function blockForm(t){
  return `<form class="blockform" data-form="block" data-task="${esc(t.id)}">
    <fieldset><legend>What’s happening?</legend>
      ${BLOCK_REASONS.map((r, i) => `<label class="radio"><input type="radio" name="reason" value="${i}"${i === 0 ? " checked" : ""}> ${esc(r)}</label>`).join("")}
    </fieldset>
    <label for="b-note">Anything to add? Only you see this note.</label>
    <textarea id="b-note" rows="2"></textarea>
    <p class="meta">${esc(M.first)} will see that your setup is blocked and who’s helping, but not your note.</p>
    <div class="actions"><button type="submit" class="btn primary">Mark as blocked</button><button type="button" class="btn quiet" data-action="cancelblock">Cancel</button></div>
  </form>`;
}

function blockedCard(s, o, t, c, b){
  return `<article class="focus-card is-blocked">
    <p class="status-blocked">Blocked · Follow-up pending</p>
    <h3>${esc(c.short || t.t)}</h3>
    <p>You told us: ${esc(BLOCK_REASONS[b.reason] || "")}.${b.note && !o.preview ? ` Your note, only for you: “${esc(b.note)}”` : ""}</p>
    <dl class="facts">
      <div><dt>Who fixes it</dt><dd>N-Tech owns technical setup.</dd></div>
      <div><dt>Next step</dt><dd>Post in #ntech-help on Slack. If you can’t reach Slack yet, ${esc(M.first)} can raise it for you.</dd></div>
      <div><dt>${esc(M.first)}</dt><dd>${b.mgrSeenDay != null ? `${esc(M.first)} has seen this and is ready to help.` : `${esc(M.first)} can see that your setup is blocked. Your note stays with you.`}</dd></div>
      <div><dt>Follow-up</dt><dd>${b.contactedDay != null ? `You contacted N-Tech ${b.contactedDay === s.day ? "today" : "on " + fmtDay(b.contactedDay)}. Waiting on their reply.` : "Not contacted yet."}</dd></div>
    </dl>
    <div class="actions">${b.contactedDay == null ? btn(o, "contacted", "I’ve contacted N-Tech", "btn primary") : ""}${btn(o, "resolved", "It’s working now", b.contactedDay == null ? "btn quiet" : "btn primary")}</div>
  </article>`;
}

function peopleBlock(s, o, shared){
  const P = s.plan, id = o.preview ? "pv-h-people" : "h-people";
  const nc = s.plan.welcomeBookedDay != null && !(s.conv.welcome && s.conv.welcome.held != null) ? ` Your welcome 1:1 is ${s.day === 1 ? "today" : fmtDay(1)} at ${timeLabel(CONVERSATIONS[0].time)}.` : "";
  const person = (name, role, why, extra) => `<li><span class="avatar" aria-hidden="true">${esc(initials(name))}</span><div><p class="name">${esc(name)} <span class="role">${esc(role)}</span></p><p>${esc(why)}</p>${extra || ""}</div></li>`;
  let list = person(`${M.first} ${M.last}`, "Your manager", `Your partner on priorities and feedback.${nc}`);
  if (shared && P.buddy) {
    const meta = (SUGGEST.buddies.find(x => x[0] === P.buddy) || [])[1];
    const met = s.buddyMet != null ? `<p class="meta">You met ${s.buddyMet === s.day ? "today" : "on " + esc(fmtDay(s.buddyMet))}.</p>` : (s.day >= 2 && !o.buddyInStart ? `<div class="actions">${btn(o, "met", `I’ve met ${P.buddy.split(" ")[0]}`, "btn small")}</div>` : "");
    list += person(P.buddy, "Your onboarding buddy" + (meta ? ` · ${meta}` : ""), BUDDY_WHY.text, met);
  }
  if (shared) namedColleagues(s).forEach(c => { list += person(c.name, c.role || "Colleague", c.why || "Someone worth meeting early."); });
  const pending = !shared || !P.buddy || namedColleagues(s).length === 0 ? `<p class="meta">${esc(M.first)} is choosing ${!shared || !P.buddy ? "your onboarding buddy and " : ""}the first people for you to meet.</p>` : "";
  return `<section class="people" aria-labelledby="${id}"><h2 id="${id}">People you’ll meet</h2><ul class="plist">${list}</ul>${pending}</section>`;
}

function contribBlock(s, o, shared){
  const P = s.plan, st = hireStage(s.day), id = o.preview ? "pv-h-contrib" : "h-contrib";
  const has = shared && P.contribution.trim();
  const pri = shared ? P.priorities.filter(x => x && x.trim()) : [], exp = shared ? P.expectations.filter(x => x && x.trim()) : [];
  const later = st === "week1" || st === "month1" || st === "month23";
  const nc = (st === "month1" || st === "month23") && nextConversation(s);
  return `<section class="contrib" aria-labelledby="${id}"><h2 id="${id}">Your first contribution</h2>
    ${has ? `<p class="big">${esc(P.contribution)}</p><p class="meta">From ${esc(M.first)}’s plan for you.</p>` : `<p class="big">To discuss at your first 1:1 with ${esc(M.first)}.</p>`}
    ${later && pri.length ? `<h3>Your early priorities</h3><ul>${pri.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${later && exp.length ? `<h3>What success looks like</h3><ul>${exp.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${nc ? `<p class="next-conv"><strong>Next with ${esc(M.first)}:</strong> ${esc(nc.title)}, ${esc(fmtDay(nc.day))}. ${nc.src === "open" ? "" : `A question to think about: “${esc(nc.ask)}”`}</p>` : ""}
  </section>`;
}

function capstoneBlock(s){
  const t = htask("h-capstone");
  return `<section class="contrib" aria-labelledby="h-cap"><h2 id="h-cap">Coming up: NEC Capstone</h2><p>${esc(t.d)}</p><p class="meta">${esc(t.optional)}.</p></section>`;
}

// ---------- Maya's full plan ----------
function hireFull(s){
  const P = s.plan, shared = planShared(s), b = openBlocker(s);
  const secs = [...new Set(HIRE_TASKS.map(t => t.sec))];
  const row = t => {
    const c = HIRE_CARD[t.id] || {}, done = hireDone(s, t), ap = applies(t), blocked = b && b.task === t.id;
    const labels = [t.req ? `<span class="lbl">Required</span>` : "", t.optional ? `<span class="lbl soft">${esc(t.optional)}</span>` : "",
      t.when ? `<span class="lbl soft">Only if you work ${t.when === "office" ? "in an office" : "remotely"}</span>` : ""].join("");
    let status, action = "";
    if (!ap) status = `<span class="meta">Not part of your plan</span>`;
    else if (blocked) status = `<span class="status-blocked">Blocked · Follow-up pending</span>`;
    else if (done && t.kind === "conv:welcome") status = `<span class="ok">Done · ${esc(M.first)} marked your welcome 1:1 as held</span>`;
    else if (done && t.kind === "buddyMet") status = `<span class="ok">Done · you marked that you met</span>`;
    else if (done) status = `<span class="ok">Done · marked by you on ${esc(fmtDay(s.hireDone[t.id]))}</span>`;
    else status = `<span class="meta">${esc(when(s, t.due))}</span>`;
    if (ap && !blocked && !t.kind && s.day >= 1) action = done ? `<button type="button" class="btn quiet small" data-action="undo:${t.id}" aria-label="Undo done: ${esc(t.t)}">Undo</button>` : `<button type="button" class="btn small" data-action="done:${t.id}" aria-label="Mark done: ${esc(t.t)}">Mark as done</button>`;
    if (ap && t.kind === "buddyMet" && !done && s.day >= 1 && P.buddy) action = `<button type="button" class="btn small" data-action="met">I’ve met my buddy</button>`;
    return `<li class="frow${ap ? "" : " na"}" data-search="${esc((t.t + " " + t.d + " " + (t.r || "")).toLowerCase())}">
      <div class="frow-main"><p class="ftitle">${esc(t.t)} ${srcTag(t.src)}</p><p class="fdesc">${esc(t.d)}</p>
      <p class="fmeta">${labels}${t.r ? `<span>${esc(t.r)}</span>` : ""}</p></div>
      <div class="frow-side">${status}${action}</div></li>`;
  };
  return `<p><a class="back" href="#" data-action="home">← Back to Welcome, ${esc(H.first)}</a></p>
    <h1 id="page-title" tabindex="-1">Your full onboarding plan</h1>
    <p class="lede">Everything in one place. Your welcome page shows what matters right now; this page has the rest.</p>
    <section aria-labelledby="f-jordan"><h2 id="f-jordan">From ${esc(M.first)}</h2>
      ${shared ? `<blockquote><p>${esc(P.welcome)}</p></blockquote>
        <h3>How your role makes an impact</h3>${listOr(P.expectations, "To discuss with " + M.first + ".")}
        <h3>Your early priorities</h3>${listOr(P.priorities, "To discuss with " + M.first + ".")}
        <h3>Your first contribution</h3><p>${esc(P.contribution.trim() || "To discuss at your first 1:1 with " + M.first + ".")}</p>
        <h3>Your people</h3><ul>${P.buddy ? `<li><strong>${esc(P.buddy)}</strong>, your onboarding buddy</li>` : ""}${namedColleagues(s).map(c => `<li><strong>${esc(c.name)}</strong>${c.role ? ", " + esc(c.role) : ""}. ${esc(c.why || "")}</li>`).join("")}</ul>`
      : `<p>${esc(M.first)} is still preparing your plan. It shows here once it’s shared.</p>`}
    </section>
    <section aria-labelledby="f-journey"><h2 id="f-journey">Your journey ${srcTag("plan")}</h2>
      <ol class="journey">${JOURNEY.map(j => `<li${j.id === hireStage(s.day) || (j.id === "month2" && hireStage(s.day) === "month23" && s.day <= 60) ? ' aria-current="step"' : ""}><strong>${esc(j.label)}</strong> ${esc(j.title)}</li>`).join("")}</ol>
    </section>
    <section aria-labelledby="f-list"><h2 id="f-list">Your action list ${srcTag("plan")}</h2>
      <p class="meta">“Done” here means you marked it done in this demo. It isn’t checked against Workday or any other system.</p>
      ${secs.map(sec => `<h3 class="sec-h">${esc(sec)}</h3><ul class="flist">${HIRE_TASKS.filter(t => t.sec === sec).map(row).join("")}</ul>`).join("")}
    </section>
    <section aria-labelledby="f-video"><h2 id="f-video">A welcome from Netflix</h2>
      <div class="video-slot" role="img" aria-label="Placeholder for approved Netflix footage"><span>Placeholder · approved, authentic Netflix footage goes here</span></div>
      <p class="meta">A supporting resource, not a replacement for the conversations in your plan.</p>
    </section>
    ${register("hire")}`;
}
const listOr = (arr, empty) => { const a = arr.filter(x => x && x.trim()); return a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p>${esc(empty)}</p>`; };

// ---------- sources and open questions ----------
function register(page){
  return `<section class="register" aria-labelledby="reg-${page}"><h2 id="reg-${page}">About these sources</h2>
    <p class="meta">Labels on each item: ${Object.keys(SOURCES).map(srcTag).join(" ")}. Resource names stand in for live links. People and dates are fictional.</p>
    <div class="tablewrap"><table><caption>Source and version used</caption><thead><tr><th scope="col">Document</th><th scope="col">Version</th><th scope="col">Status</th><th scope="col">Used for</th></tr></thead>
    <tbody>${SOURCE_MATRIX.map(r => `<tr><th scope="row">${esc(r.doc)}</th><td>${esc(r.version)}</td><td>${esc(r.status)}</td><td>${esc(r.used)}</td></tr>`).join("")}</tbody></table></div>
    <h3>Still to be decided</h3><dl class="open">${OPEN_DECISIONS.map(d => `<div><dt>${esc(d[0])}</dt><dd>${esc(d[1])}</dd></div>`).join("")}</dl>
  </section>`;
}

// ---------- demo settings (kept out of the product) ----------
function demoPanel(page, open){
  const s = Store.get(), other = page === "manager" ? ["hire.html", `${H.first}’s page`] : ["manager.html", `${M.first}’s page`];
  return `<button type="button" class="demo-toggle" data-action="demo" aria-expanded="${!!open}" aria-controls="demo-panel">Demo settings</button>
  <div id="demo-panel" class="demo-panel"${open ? "" : " hidden"}>
    <p>This is a demo that saves only in this browser. People and dates are fictional. Nothing is sent to anyone, and nothing connects to Workday, Slack or N-Tech.</p>
    <p class="demo-row"><span id="sc-l">Show the moment:</span> ${Object.entries(SCENARIOS).map(([k, v]) => `<button type="button" data-action="scenario:${k}" aria-pressed="${s.scenario === k}" aria-describedby="sc-l">${esc(v.label)}</button>`).join("")}</p>
    <p class="demo-row"><button type="button" data-action="restart">Start this moment over</button> <a href="${other[0]}" target="_blank" rel="noopener">Open ${esc(other[1])} in a new tab</a> <button type="button" data-action="theme">${theme() === "dark" ? "Light" : "Dark"} theme</button></p>
  </div>`;
}
function demoAction(k, x){
  if (k === "scenario") { Store.loadScenario(x); toast(`Showing: ${SCENARIOS[x].label}.`); return true; }
  if (k === "restart") { Store.loadScenario(Store.get().scenario); toast("Started this moment over."); return true; }
  if (k === "theme") { Persist.set("greenlight.v7.theme", theme() === "dark" ? "light" : "dark"); applyTheme(); return true; }
  return false;
}
function theme(){
  const t = Persist.get("greenlight.v7.theme"); if (t) return t;
  try { return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; } catch (e) { return "light"; }
}
const applyTheme = () => { document.documentElement.dataset.theme = theme(); };

// ---------- feedback ----------
let toastTimer = null;
function toast(msg){
  const t = document.getElementById("toast"); if (!t) return; t.textContent = msg; t.hidden = false;
  announce(msg); clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3500);
}
function announce(msg){ const l = document.getElementById("live"); if (l) { l.textContent = ""; setTimeout(() => { l.textContent = msg; }, 30); } }
const isTyping = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== "radio"; };
function focusEl(sel){ const el = document.querySelector(sel); if (el) { if (!el.hasAttribute("tabindex") && !/^(BUTTON|A|INPUT|TEXTAREA)$/.test(el.tagName)) el.setAttribute("tabindex", "-1"); el.focus(); if (el.scrollIntoView) try { el.scrollIntoView({block:"center", behavior:matchReduce() ? "auto" : "smooth"}); } catch (e) {} } }
function matchReduce(){ try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return true; } }
