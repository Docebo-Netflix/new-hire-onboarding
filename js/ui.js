/* Greenlight V6.1 · Shared interface pieces for both pages */
"use strict";

function srcTag(src){
  if (!Review.on() || !src) return "";
  const s = SOURCES[src]; return ` <span class="src ${src}" title="${esc(s.long)}">${esc(s.short)}</span>`;
}
function srcLine(text, src){ return Review.on() ? `<p class="meta" style="margin-top:6px">${esc(text)}${srcTag(src)}</p>` : ""; }

// One task row. Steps tied to the plan or a conversation can't be ticked by hand; they say what completes them.
function taskRow(s, t, who, full){
  const isMgr = who === "mgr", done = isMgr ? mgrDone(s, t) : hireDone(s, t);
  const linked = !!t.kind && !(isMgr && t.kind === "buddy");
  const how = t.kind === "planSent" ? "Checks itself when you send the plan" : t.kind === "colleagues" && isMgr ? "Checks itself when the plan lists 2 colleagues" : t.kind && t.kind.startsWith("conv:") ? "Checks itself when the conversation is marked as held" : t.kind === "buddyMet" ? "Checks itself when you confirm you've met" : "";
  const tm = timing(s, t.due);
  const box = linked
    ? `<span class="done-box" role="img" aria-label="${done ? "Done" : "Not done yet"}" title="${esc(how)}" aria-disabled="true">${done ? "✓" : ""}</span>`
    : `<button class="done-box" role="checkbox" aria-checked="${done}" aria-label="${esc(t.t)}" data-action="${done ? "undo" : "done"}:${t.id}">${done ? "✓" : ""}</button>`;
  return `<div class="task">${box}<div class="body"><div class="title${done ? " done-t" : ""}">${esc(t.t)}${srcTag(t.src)}</div>
    ${full || !done ? `<div class="meta">${esc(t.d)}</div>` : ""}
    <div class="meta">${done ? "Done" : `<span class="chip ${tm.key}">${esc(tm.text)}</span>`}${t.r ? ` · ${esc(t.r)}` : ""}${t.optional ? ` · ${esc(t.optional)}` : ""}${linked && !done ? ` · ${esc(how)}` : ""}</div></div></div>`;
}

// What the new hire sees from the manager's plan
function planPreview(s){
  const p = s.plan, M = PEOPLE.manager;
  const blank = t => `<p class="meta">${t}</p>`;
  return `<div class="kicker">From ${esc(M.first)}</div>
    ${p.welcome.trim() ? `<p style="font-size:17px">${esc(p.welcome)}</p>` : blank("Your welcome note shows here.")}
    <h3 style="margin-top:16px">How your role makes an impact</h3>${p.expectations.filter(Boolean).length ? `<ul>${p.expectations.filter(Boolean).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : blank("Role expectations show here.")}
    <h3>Your first priorities</h3>${p.priorities.filter(Boolean).length ? `<ul>${p.priorities.filter(Boolean).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : blank("First priorities show here.")}
    <h3>Your people</h3>${p.buddy || p.colleagues.some(c => c.name) ? `<ul>${p.buddy ? `<li><strong>${esc(p.buddy)}</strong>, your onboarding buddy</li>` : ""}${p.colleagues.filter(c => c.name).map(c => `<li><strong>${esc(c.name)}</strong>${c.role ? ", " + esc(c.role) : ""}${c.why ? `<div class="meta">${esc(c.why)}</div>` : ""}</li>`).join("")}</ul>` : blank("Your buddy and colleagues show here.")}`;
}

// ---------- demo controls (clearly apart from the product) ----------
function demoBar(){
  const s = Store.get();
  return `<strong>Demo</strong> <span>Scenario:</span> ${Object.entries(SCENARIOS).map(([k, v]) => `<button data-action="scenario:${k}" aria-pressed="${s.scenario === k}">${esc(v.label)}</button>`).join("")}
    <button data-action="restart">Start this scenario over</button>
    <span class="spacer"></span>
    <button data-action="sources" aria-pressed="${Review.on()}">Show sources</button>
    <button data-action="theme">${theme() === "dark" ? "Light mode" : "Dark mode"}</button>`;
}
function demoAction(k, x){
  if (k === "scenario") { Store.loadScenario(x); toast(`Scenario: ${SCENARIOS[x].label}.`); return true; }
  if (k === "restart") { Store.loadScenario(Store.get().scenario); toast("Scenario restarted."); return true; }
  if (k === "sources") { Review.toggle(); return true; }
  if (k === "theme") { Persist.set("greenlight.v61.theme", theme() === "dark" ? "light" : "dark"); return true; }
  return false;
}
const theme = () => Persist.get("greenlight.v61.theme") || "dark";
const applyTheme = () => { document.documentElement.dataset.theme = theme(); };
function footNote(){
  return `Content from the ${esc(SOURCES.plan.long)}, ${esc(SOURCES.hmc.long)} and ${esc(SOURCES.guide.long)}. Resource names stand in for live links. People and dates are fictional.
  ${Review.on() ? `<div style="margin-top:10px"><strong>Open decisions</strong><ul>${OPEN_DECISIONS.map(d => `<li><strong>${esc(d[0])}:</strong> ${esc(d[1])}</li>`).join("")}</ul></div>` : ""}`;
}

// ---------- feedback ----------
let toastTimer = null;
function toast(msg){
  const t = document.getElementById("toast"); t.textContent = msg; t.hidden = false;
  announce(msg); clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3500);
}
function announce(msg){ const l = document.getElementById("live"); if (l) { l.textContent = ""; setTimeout(() => { l.textContent = msg; }, 30); } }
function copyText(txt){
  try { if (navigator.clipboard) { navigator.clipboard.writeText(txt); return; } } catch (e) {}
  const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove();
}
const isTyping = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName); };
const focusMain = () => { const h = document.querySelector("#app h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } };
