/* Greenlight V4 · shared data, state, sync, simulated messages and calendar file.
   Prototype only. Fictional people and dates. Nothing here sends anything:
   Slack, email and calendar items are simulated and stored in this browser. */
const PRODUCT = "Greenlight";
const KEY = "gl_v4";
const START = new Date(2027, 1, 1); // fictional start date: Monday, February 1, 2027

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// ---------- dates ----------
function dateFor(day){ const d = new Date(START); d.setDate(d.getDate() + (day >= 1 ? day - 1 : day - 1)); return d; }
function workDay(day){ let d = day; for(let i=0;i<3;i++){ const w = dateFor(d).getDay(); if(w===6) d+=2; else if(w===0) d+=1; else break; } return d; }
function fmt(d){ return d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"}); }
const dayLabel = day => day < 1 ? `${1-day} day${1-day===1?"":"s"} before Day One` : `Day ${day}`;

// ---------- Toolkit content ----------
const STAGES = [
 {id:"pre",label:"Before Day One",title:"Get ready",from:-30,to:0},
 {id:"day1",label:"Day One",title:"Get oriented",from:1,to:1},
 {id:"week1",label:"Week One",title:"Build context and connections",from:2,to:7},
 {id:"month1",label:"Month One",title:"Learn how Netflix works",from:8,to:30},
 {id:"month23",label:"Months Two–Three",title:"Connect the dots",from:31,to:89},
 {id:"capstone",label:"NEC Capstone",title:"Practice with colleagues",from:90,to:110},
 {id:"month6",label:"To Month Six",title:"Sharpen your judgment",from:111,to:182}
];
const stageIdx = d => Math.max(0, STAGES.findIndex(s => d >= s.from && d <= s.to));
const sIdx = id => STAGES.findIndex(s => s.id === id);

// New Hire Onboarding Plan & Checklist V2 (known Dec 15 edits applied; resource names stand in for links)
const BASE_TASKS = [
 {id:"t1",st:"pre",t:"Set up your Netflix account and technology",d:"Follow the self-paced N-Tech setup from the “Your Netflix Account” email. Stuck? #ntech-help.",r:"N-Tech Onboarding"},
 {id:"t2",st:"pre",t:"Install Endpoint Verification",d:"Needed for the intranet and internal pages.",r:"Endpoint Verification Install Guide"},
 {id:"t3",st:"pre",t:"Set up the VPN and Go Link Assistant",d:"Full access to intranet pages and go/ links.",r:"Ivanti Secure Access"},
 {id:"t4",st:"pre",t:"Complete Netflix Security Training",d:"Connect to the VPN first.",r:"Netflix Security Training"},
 {id:"t6",st:"day1",t:"Verify your Workday profile",d:"Address, personal email and emergency contact.",r:"Workday Guide"},
 {id:"t7",st:"day1",t:"Set up your building access",d:"Before your first onsite day.",r:"Accessing Netflix Offices",office:true},
 {id:"t8",st:"day1",t:"Install the Everbridge app",d:"Emergency notifications and the 24/7 Safe@ team.",r:"Everbridge Mobile FAQ"},
 {id:"t10",st:"week1",t:"Share your new hire announcement",d:"Introduce yourself in your own words and send it to your manager.",r:"New Hire Announcement Builder"},
 {id:"t11",st:"week1",t:"Watch the Benefits Overview",d:"A video walkthrough of your benefits.",r:"NEC Onboarding Hub"},
 {id:"t12",st:"week1",t:"Enroll in your benefits",d:"Open the benefits task in your Workday inbox.",r:"New Hire Benefits"},
 {id:"t13",st:"week1",t:"Complete assigned compliance trainings",d:"They arrive by email when assigned."},
 {id:"t15",st:"month1",t:"Enroll in the retirement plan",d:"Netflix provides an employer contribution.",r:"Retirement Plans"},
 {id:"t16",st:"month1",t:"Explore Open Q&A",d:"Ask leaders about the business, culture and decisions.",r:"Open Q&A"},
 {id:"t17",st:"month23",t:"Get ready for your NEC Capstone",d:"Expect an invitation by email around month three. Timing varies by region.",r:"NEC Capstone Overview"},
 {id:"t19",st:"month23",t:"Agree your first meaningful contribution",d:"What, by when, and how you'll both know it worked."},
 {id:"t21",st:"capstone",t:"Attend NEC Capstone",d:"Hear from leaders and practice with colleagues from across Netflix."},
 {id:"t22",st:"month6",t:"Bring one Capstone idea to your team",d:"Pick one thing you heard and try it on real work."},
 {id:"t23",st:"month6",t:"Offer to be someone's buddy next",d:"Tell your manager you're open to buddying a future new hire."}
];
const TEMPLATES = {
 ic:{label:"Individual contributor",add:[]},
 leader:{label:"New people leader",add:[
   {id:"x1",st:"month1",t:"Explore Leadership 101 on the NEC Hub",d:"Short videos and audio stories on leading at Netflix, feedback, context not control.",r:"Leadership 101"},
   {id:"x2",st:"capstone",t:"Attend the people leader day at Capstone",d:"Newly hired people managers attend a second day focused on leadership."}],
   tip:"Pick a peer manager as their buddy (Hiring Manager Guide)."},
 remote:{label:"Remote",add:[
   {id:"x3",st:"week1",t:"Order your work-from-home equipment",d:"Choose tech accessories at no cost to you.",r:"Tech Store"}],
   tip:"Consider a buddy who's also remote, and make regular time to connect."}
};
// Touchpoints from the Hiring Manager Guide: welcome call, buddy, check-ins
const TOUCH = [
 {id:"c1",day:1,time:"10:00",mins:30,title:"Walk through your onboarding plan",with:"mgr",ask:"How do you like to give and receive feedback?"},
 {id:"cb",day:2,time:"11:00",mins:30,title:"Meet your onboarding buddy",with:"buddy",ask:"Make sure they've met their buddy."},
 {id:"c2",day:30,time:"14:00",mins:30,title:"Day 30 conversation",with:"mgr",ask:"How does this compare with how your last team worked?"},
 {id:"ccap",day:75,time:"",mins:0,title:"Heads-up: your NEC Capstone invitation is coming",with:"none",ask:"Help them make time for Capstone."},
 {id:"c3",day:85,time:"14:00",mins:45,title:"Month Three reflection",with:"mgr",ask:"Where are you starting to contribute? What's getting in the way?"}
];
const MGR_GUIDE = {
 pre:["Have the plan ready before they arrive.","Choose a buddy and agree on the commitment.","Share first-day logistics yourself."],
 day1:["Make time on their first morning.","Walk through the plan together, then log it."],
 week1:["Make sure they've met their buddy.","Talk about how you both give and receive feedback."],
 month1:["Connect what they're learning in NEC to their role.","Get curious about what's familiar and what's different.","Help them build their network."],
 month23:["Create a meaningful chance to contribute.","Revisit the plan together and reflect on progress."],
 capstone:["Help them make time for Capstone."],
 month6:["Keep feedback going and revisit the plan as needs change."]
};
const RESOURCE_PICKS = ["Culture Quick Start Guide","Connecting the Dots (three core memos)","Business Function Intro Videos","1:1 Question Guide for New Employees","6 Tips for Building Connections at Netflix","Leadership 101","Open Q&A"];
const TOPICS = [
 {id:"ctx",t:"Context, not control"},{id:"fb",t:"Candid feedback"},{id:"jdg",t:"Judgment over process"}
];
const SLOTS = [
 {id:"V1",where:"Learn & Practice, top",need:"Welcome to Netflix from a senior leader",len:"60–90 s",src:"XStaff welcome on the NEC Hub Business page"},
 {id:"V2",where:"Episode 1",need:"A Netflix leader telling the story of one real decision and its trade-off",len:"3–5 min",src:"Leaders' audio stories on the Hub, or an approved seminar case"},
 {id:"V3",where:"Episode 2 debrief",need:"What actually happened in that case, in the leader's words",len:"1–2 min",src:"Same source as V2"},
 {id:"V4",where:"My Path, before Capstone",need:"What NEC Capstone feels like, from a past event",len:"~60 s",src:"Corporate Events or the NEC Capstone Overview"},
 {id:"V5",where:"Your People",need:"A recent hire and their buddy on what helped most",len:"60–90 s",src:"New recording; ask the Onboarding team"},
 {id:"V6",where:"Manager page, plan builder",need:"A Netflix manager on how they prepare a new hire's first week",len:"60–90 s",src:"New recording, or a Leadership 101 audio story"}
];

// ---------- state ----------
function defaults(){
  return {
    v:4, day:-7, theme:"dark",
    plan:{
      status:"draft", template:"ic", sentDay:null, version:0,
      profile:{first:"Maya",last:"Torres",role:"Product Designer",team:"Member Experience Design",start:"2027-02-01",location:"office",office:"Los Gatos",buddy:"Sam Okafor",hrbp:"Priya Shah",manager:"Jordan Lee"},
      welcome:"Maya, we're so glad you're here. Your first few weeks are about context and people, not output. This plan is where we'll keep track of it together.",
      expectations:["Own the design of the new profile settings flow, end to end.","Raise the bar on accessibility across our team's work.","Build strong partnerships with Product and Engineering."],
      priorities:["Meet the people on your list below.","Learn how our team decides what to build next.","Ship one small improvement in your first month."],
      colleagues:[
        {n:"Lena Park",r:"Design Lead, partner team",why:"Owns the design system your work plugs into.",when:"Week 1–2"},
        {n:"Omar Reyes",r:"Product Manager",why:"Sets priorities for the area you're joining.",when:"Week 1–2"}],
      resources:["Culture Quick Start Guide","Connecting the Dots (three core memos)"],
      custom:[{t:"Sit in on a team design critique",st:"week1"}],
      touch:{c1:{cal:true,slack:true,email:false},cb:{cal:true,slack:true,email:false},c2:{cal:true,slack:true,email:false},ccap:{cal:false,slack:false,email:true},c3:{cal:true,slack:true,email:false}}
    },
    hire:{viewedDay:null,done:{},useful:{},topics:[],pick:null,seen:false,morePeople:false,pulse:{},pulseDone:false},
    convos:{}, events:[], mgrView:"build", mgrStep:0, hireView:"path"
  };
}
// Storage: this browser's localStorage, so the two pages share one plan. Falls back to memory if a browser blocks it.
const mem = {};
const store = {get:k=>{ try{ return localStorage.getItem(k); }catch(e){ return mem[k]??null; } }, set:(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){ mem[k]=v; } }};
let S = load();
function load(){ try{ const x = JSON.parse(store.get(KEY)); if(x && x.v===4) return x; }catch(e){} return defaults(); }
function save(){ store.set(KEY, JSON.stringify(S)); try{ chan && chan.postMessage("sync"); }catch(e){} }
function resetDemo(){ S = defaults(); save(); }
let chan = null; try{ chan = new BroadcastChannel(KEY); }catch(e){}
// Re-render when the other page changes the plan, but not while someone is typing here.
function onSync(fn){
  let pending=false;
  const run=()=>{ S=load(); const a=document.activeElement; if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)){ pending=true; return; } fn(); };
  window.addEventListener("storage", e => { if(e.key===KEY) run(); });
  if(chan) chan.onmessage = run;
  document.addEventListener("focusout", () => { if(pending){ pending=false; setTimeout(fn, 0); } });
}
function getPath(o,p){ return p.split(".").reduce((a,k)=>a==null?a:a[k], o); }
function setPath(o,p,v){ const ks=p.split("."); const last=ks.pop(); const t=ks.reduce((a,k)=>a[k],o); t[last]=v; }
function logEvent(type, data){ S.events.push({type, day:S.day, data:data||{}}); }

// ---------- derived ----------
const P = () => S.plan, PR = () => S.plan.profile;
const sent = () => S.plan.status === "sent";
const cur = () => stageIdx(S.day);
const mgrFirst = () => PR().manager.split(" ")[0];
const buddyFirst = () => (PR().buddy||"your buddy").split(" ")[0];
function touchDay(t){ return t.time ? workDay(t.day) : t.day; }
function held(id){ if(id in S.convos) return S.convos[id]; const t=TOUCH.find(x=>x.id===id); if(S.day===40 && id==="c2") return false; return S.day > touchDay(t) + 2; }
function planTasks(){
  const pr=PR(), tpl=TEMPLATES[P().template]||TEMPLATES.ic;
  const base = BASE_TASKS.filter(t=>!(t.office && pr.location==="remote"));
  const tps = TOUCH.filter(t=>t.with!=="none").map(t=>({id:"tp_"+t.id,st:STAGES[stageIdx(touchDay(t))].id,t:t.with==="buddy"?`Meet ${pr.buddy||"your onboarding buddy"}, your onboarding buddy`:`${t.title} with ${mgrFirst()}`,d:t.time?`${fmt(dateFor(touchDay(t)))}, ${t.time}${P().touch[t.id].cal?" · on your calendar":""}`:"",convo:t.id,who:t.with}));
  const cols = P().colleagues.filter(c=>c.n).map((c,i)=>({id:"col_"+i,st:/3|4/.test(c.when)?"month1":"week1",t:`Set up a 1:1 with ${c.n}`,d:c.why||"",fromMgr:true}));
  const cus = P().custom.filter(c=>c.t).map((c,i)=>({id:"cus_"+i,st:c.st,t:c.t,d:`Added by ${mgrFirst()}`,fromMgr:true}));
  return base.concat(tpl.add, tps, cols, cus).sort((a,b)=>sIdx(a.st)-sIdx(b.st));
}
const avail = t => sIdx(t.st) <= cur();
function done(t){ if(t.convo) return held(t.convo); if(t.id in S.hire.done) return S.hire.done[t.id]; return sIdx(t.st) < cur(); }
function owner(t){ return t.convo && !held(t.convo) ? "wait" : "you"; }
function openTasks(){ return planTasks().filter(t=>avail(t)&&!done(t)).sort((a,b)=>(owner(a)==="wait")-(owner(b)==="wait")||sIdx(a.st)-sIdx(b.st)); }

// ---------- simulated messages ----------
// Each message: ch (slack|email|cal), to, from, at (demo day it goes out), subject, body
function messages(){
  const out=[]; if(!sent()) return out;
  const pr=P().profile, hire=pr.first, m=pr.manager, mf=mgrFirst(), sd=P().sentDay;
  const first3 = planTasks().filter(t=>!t.convo).slice(0,3).map(t=>"• "+t.t).join("\n");
  out.push({ch:"email",to:hire+" (personal email)",from:m,at:sd,subject:`Your ${PRODUCT} onboarding plan from ${mf}`,
    body:`Hi ${hire},\n\n${P().welcome}\n\nYour plan is ready in ${PRODUCT}. A few things to start with:\n${first3}\n\nSee you on ${fmt(dateFor(1))}!\n${mf}`});
  if(pr.buddy) out.push({ch:"slack",to:pr.buddy,from:PRODUCT,at:sd,subject:"Direct message",
    body:`Hi ${buddyFirst()}, ${mf} picked you as ${hire}'s onboarding buddy. ${hire} starts ${fmt(dateFor(1))}. The Buddy Guide has what to cover across the first 90 days, and your first meeting is on your calendar.`});
  if(P().version>1) out.push({ch:"slack",to:hire,from:PRODUCT,at:P().updatedDay,subject:"Direct message",body:`${mf} updated your onboarding plan. Take a look at what changed in ${PRODUCT}.`});
  TOUCH.forEach(t=>{
    const c=P().touch[t.id]; if(!c) return; const d=touchDay(t); const whoName=t.with==="buddy"?pr.buddy:m;
    if(c.cal && t.time) out.push({ch:"cal",to:`${hire}, ${whoName}`,from:m,at:sd,subject:t.with==="buddy"?`${hire} + ${buddyFirst()}: meet your buddy`:`${hire} + ${mf}: ${t.title}`,
      body:`${fmt(dateFor(d))}, ${t.time} · ${t.mins} min\nAgenda: ${t.with==="buddy"?"Get to know each other and agree how often to meet.":t.title+". Bring your questions."}`,when:d,touch:t});
    if(c.slack && t.with==="mgr") out.push({ch:"slack",to:m,from:PRODUCT,at:Math.max(sd,d-1),subject:"Reminder",body:`Tomorrow: ${t.title} with ${hire}. A question to ask: “${t.ask}”`});
    if(c.slack && t.with!=="none") out.push({ch:"slack",to:hire,from:PRODUCT,at:Math.max(sd,d),subject:"Today",body:`Today${t.time?" at "+t.time:""}: ${t.with==="buddy"?"meet "+pr.buddy+", your onboarding buddy":t.title+" with "+mf}.`});
    if(c.email) out.push({ch:"email",to:hire,from:PRODUCT,at:Math.max(sd,d-2),subject:t.title,body:t.id==="ccap"?`Hi ${hire},\n\nYour NEC Capstone invitation should arrive by email soon. Timing varies by region, so follow the registration steps in the invitation. ${mf} knows it's coming and will help you make time for it.`:`Hi ${hire},\n\nComing up on ${fmt(dateFor(d))}: ${t.title}.`});
  });
  S.events.forEach(e=>{
    if(e.type==="topic") out.push({ch:"slack",to:m,from:hire+" via "+PRODUCT,at:e.day,subject:"Direct message",body:`I'd like to talk about “${e.data.t}” in our next 1:1.`});
    if(e.type==="ask") out.push({ch:"slack",to:m,from:hire+" via "+PRODUCT,at:e.day,subject:"Direct message",body:`Could we find 20 minutes for our ${e.data.t}?`});
    if(e.type==="question") out.push({ch:"slack",to:m,from:hire+" via "+PRODUCT,at:e.day,subject:"Direct message",body:e.data.q});
    if(e.type==="logged") out.push({ch:"slack",to:hire,from:PRODUCT,at:e.day,subject:"Direct message",body:`${mf} logged your ${e.data.t}. Was it useful? Let ${mf} know in ${PRODUCT}.`});
  });
  return out.sort((a,b)=>a.at-b.at);
}
const delivered = m => m.at <= S.day;

// ---------- calendar file (.ics) ----------
function icsFor(filter){
  const pad=n=>String(n).padStart(2,"0");
  const stamp=d=>`${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}`;
  const ev = messages().filter(m=>m.ch==="cal"&&(!filter||filter(m)));
  const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//"+PRODUCT+" prototype//EN","CALSCALE:GREGORIAN"];
  ev.forEach((m,i)=>{
    const d=dateFor(m.when), [h,mi]=m.touch.time.split(":").map(Number);
    const end=new Date(d); end.setHours(h,mi+m.touch.mins);
    lines.push("BEGIN:VEVENT",`UID:gl-v4-${m.touch.id}-${i}@prototype.invalid`,`DTSTAMP:${stamp(new Date())}T000000Z`,
      `DTSTART:${stamp(d)}T${pad(h)}${pad(mi)}00`,`DTEND:${stamp(end)}T${pad(end.getHours())}${pad(end.getMinutes())}00`,
      `SUMMARY:${m.subject.replace(/[,;]/g,"\\$&")}`,`DESCRIPTION:PROTOTYPE · fictional. ${m.body.replace(/\n/g,"\\n").replace(/[,;]/g,"\\$&")}`,"END:VEVENT");
  });
  lines.push("END:VCALENDAR"); return lines.join("\r\n");
}
function downloadIcs(name, filter){
  const blob=new Blob([icsFor(filter)],{type:"text/calendar"}); const a=document.createElement("a");
  a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove();
}

// ---------- shared render bits ----------
function slot(id){ const v=SLOTS.find(x=>x.id===id); return `<div class="slot" role="img" aria-label="Video slot ${id}: ${esc(v.need)}"><span class="stag">VIDEO SLOT ${id} · REAL NETFLIX FOOTAGE</span><span class="play" aria-hidden="true">▶</span><p><strong>${esc(v.need)}</strong><br><span class="meta">${v.len} · Likely source: ${esc(v.src)}</span></p></div>`; }
const CH = {slack:["slack","Slack"],email:["email","Email"],cal:["cal","Calendar"]};
function msgCard(m, showStatus){
  return `<div class="msg"><div class="hdr"><span class="tag ${CH[m.ch][0]}">${CH[m.ch][1]}</span><span>To ${esc(m.to)}</span><span>· From ${esc(m.from)}</span><span>· ${fmt(dateFor(m.at))}</span>${showStatus?`<span class="tag ${delivered(m)?"sim":""}">${delivered(m)?"Simulated · would have sent":"Scheduled"}</span>`:""}</div><strong>${esc(m.subject)}</strong><pre>${esc(m.body)}</pre></div>`;
}
function simBar(){
  const days=[[-7,"Plan week"],[1,"Day 1"],[9,"Day 9"],[33,"Day 33"],[40,"Day 40 · check-in slipped"],[75,"Day 75"],[100,"Day 100"],[160,"Day 160"]];
  return `Demo · shared “today” for both pages: ${days.map(([d,l])=>`<button data-day="${d}" aria-pressed="${S.day===d}">${l}</button>`).join("")} <span>· ${fmt(dateFor(S.day))}</span> <button data-reset="1">Reset demo</button>`;
}
function commonClick(D){
  if(D.day!==undefined){ S.day=+D.day; return true; }
  if(D.reset){ if(confirm("Reset the demo for both pages?")) resetDemo(); return true; }
  if(D.theme){ S.theme=S.theme==="dark"?"light":"dark"; return true; }
  return false;
}
