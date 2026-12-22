/* Greenlight V7 · Content (V6.1 content kept as is; V7 additions at the end)
   Every item says where it comes from:
     plan  = New Hire Onboarding Plan & Checklist V2
     hmc   = Hiring Manager Checklist
     guide = Hiring Manager Onboarding Guide & FAQ
     proposed = our proposal, not in the Toolkit
     open  = an unresolved decision
   Wording is kept close to the source. Links are shown as resource names only. */
"use strict";

const PRODUCT = "Greenlight"; // working name, still open

const SOURCES = {
  plan:{short:"Plan V2", long:"New Hire Onboarding Plan & Checklist V2 (review copy, Dec 14, 2026; known Dec 15 lock edits applied)"},
  hmc:{short:"HM Checklist", long:"Hiring Manager Checklist (review copy, Dec 14, 2026)"},
  guide:{short:"HM Guide", long:"Hiring Manager Onboarding Guide & FAQ (review copy, Dec 14, 2026)"},
  proposed:{short:"Proposed", long:"Our proposal. Not in the Toolkit."},
  open:{short:"Open decision", long:"Needs a decision before it can be called final."}
};

// Fictional people and dates
const START = new Date(2027, 1, 1); // Monday, February 1, 2027 (fictional)
const PEOPLE = {
  manager:{first:"Jordan", last:"Lee", title:"Design Manager"},
  hire:{first:"Maya", last:"Torres", role:"Product Designer", team:"Member Experience Design", location:"office"},
  hrbp:{name:"Priya Shah"}
};

// Stages. Hire stages follow the Plan's checklist sections; manager stages follow the HM Checklist.
const STAGES = [
  {id:"prehire", label:"Pre-Hire", hint:"1 week before start date or earlier", from:-30, to:0, src:"hmc"},
  {id:"day1", label:"Day One", from:1, to:1, src:"plan"},
  {id:"week1", label:"Week One", from:2, to:7, src:"plan"},
  {id:"month1", label:"Month One", from:8, to:30, src:"plan"},
  {id:"month23", label:"Months Two and Three", from:31, to:90, src:"plan"}
];
// Plan "Onboarding Journey" titles (Plan V2, Welcome tab)
const JOURNEY = [
  {id:"day1", label:"Day One", title:"Get Oriented", src:"plan"},
  {id:"week1", label:"Week One", title:"Build Context and Connections", src:"plan"},
  {id:"month1", label:"Month One", title:"Learn How Netflix Works", src:"plan"},
  {id:"month2", label:"Month Two", title:"Connect the Dots", src:"plan"},
  {id:"month3", label:"Month Three", title:"Sharpen Your Judgment", src:"plan"},
  {id:"capstone", label:"Live Event", title:"NEC Capstone", src:"plan"}
];

/* Manager tasks: Hiring Manager Checklist, section by section.
   due = day relative to the start date (Day 1). Due days are our proposal; the checklist gives sections only.
   kind links a task to the shared plan, so it completes itself when the plan says so. */
const MGR_TASKS = [
  {id:"m-loc", st:"prehire", due:-10, src:"hmc", t:"Determine your new hire’s onboarding location", d:"If they’ll be based somewhere Netflix doesn’t have an office, partner with your HRBP and Employee Services to confirm employment details."},
  {id:"m-ticket", st:"prehire", due:-10, src:"hmc", t:"Complete your New Hire Ticket in Workday", d:"Complete it promptly so N-Tech has time to set up and ship hardware. Ask about accessibility needs and check “Key Fob” if they need building access.", r:"New Hire Ticket"},
  {id:"m-firstday", st:"prehire", due:-7, src:"hmc", t:"Plan your new hire’s first day", d:"Connect with your new hire to discuss Day One expectations. Send building directions and make sure someone’s there to greet them, or schedule an early welcome 1:1 if they’re virtual.", r:"Workplace Help Form"},
  {id:"m-email", st:"prehire", due:-7, src:"hmc", t:"Send the “We’re Excited for You to Join Netflix!” email", d:"Send this template one week before their start date to confirm pre-hire tasks and what to expect on Day One.", r:"Email Template"},
  {id:"m-plan", st:"prehire", due:-5, src:"hmc", kind:"planSent", t:"Finalize your new hire’s onboarding plan", d:"Line up an onboarding buddy, a list of colleagues to meet, and a short description of role expectations.", r:"Onboarding Plan"},
  {id:"m-colleagues", st:"prehire", due:-5, src:"hmc", kind:"colleagues", t:"Finalize the list of stunning colleagues for your new hire to meet", d:"Add them to the plan with why each meeting matters, then get time on your new hire’s calendar."},
  {id:"m-hub", st:"prehire", due:-3, src:"hmc", t:"Get familiar with the NEC Onboarding Hub", d:"Skim the hub so you can help your new hire tell assigned learning from optional resources.", r:"NEC Onboarding Hub"},
  {id:"m-share", st:"day1", due:1, src:"hmc", t:"Share your new hire’s onboarding plan with the team", d:"So the team can see your new hire’s first-week schedule."},
  {id:"m-welcome", st:"day1", due:1, src:"hmc", kind:"conv:welcome", t:"Welcome your new hire to Netflix", d:"Meet to share their onboarding plan, walk through first-week expectations, and answer questions."},
  {id:"m-groups", st:"day1", due:1, src:"hmc", t:"Add your new hire to relevant Google Groups, Slack channels, and recurring meetings", d:"New hires don’t know what they’re missing. Add them everywhere relevant today."},
  {id:"m-ntech", st:"day1", due:1, src:"hmc", t:"Point your new hire to N-Tech help", d:"Laptop setup is self-paced. Send any access issues to #ntech-help in Slack."},
  {id:"m-buddy", st:"week1", due:2, src:"hmc", kind:"buddy", t:"Introduce your new hire to their onboarding buddy", d:"Make the introduction, share the Buddy Guide with your colleague, and help them set up a first check-in.", r:"Buddy Guide"},
  {id:"m-teamwelcome", st:"week1", due:3, src:"hmc", t:"Plan a team welcome", d:"Coffee, a virtual lunch, or a quick intro at your next team meeting. The gesture matters more than the format."},
  {id:"m-remind", st:"week1", due:3, src:"hmc", t:"Remind your new hire to write their welcome announcement", d:"Let them introduce themselves in their own words.", r:"New Hire Announcement Builder"},
  {id:"m-announce", st:"week1", due:5, src:"hmc", t:"Send the announcement to your broader team or function", d:"Send what they drafted, and add your own note of welcome."},
  {id:"m-culture", st:"week1", due:4, src:"hmc", t:"Discuss the Culture Memo", d:"Cover it in a 1:1. The point isn’t just reading it, it’s applying it day to day.", r:"Culture Memo"},
  {id:"m-expect", st:"week1", due:4, src:"hmc", t:"Set role expectations", d:"Excellence is the entry ticket here. Align on goals and outcomes early."},
  {id:"m-w1check", st:"week1", due:5, src:"hmc", kind:"conv:week1", t:"Hold a Week One check-in", d:"On their last working day of the week, check in on how it went."},
  {id:"m-1on1s", st:"month1", due:8, src:"hmc", t:"Set recurring 1:1s with your new hire", d:"Use them for regular check-ins on progress and feedback."},
  {id:"m-shadow", st:"month1", due:10, src:"hmc", t:"Invite your new hire to shadow meetings", d:"They may not contribute yet, but the context accelerates ramp-up."},
  {id:"m-demystify", st:"month1", due:15, src:"hmc", t:"Demystify the Culture", d:"Talk through culture concepts like the Keeper Test, Responsible Decision-Making, and Talent Density, and see what questions come up."},
  {id:"m-m1", st:"month1", due:30, src:"hmc", kind:"conv:month1", t:"Hold a Month One reflection", d:"Discuss what’s working, communication styles, and what could improve.", r:"Netflix Feedback Toolkit"},
  {id:"m-m2", st:"month23", due:60, src:"hmc", kind:"conv:month2", t:"Hold a Month Two reflection", d:"Revisit the Feedback Toolkit together. What should you stop, start, or continue doing?", r:"Netflix Feedback Toolkit"},
  {id:"m-capstone", st:"month23", due:75, src:"hmc", t:"Help your new hire make time for their NEC Capstone", d:"Capstone isn’t required, but we highly encourage it. Help them make time when the invitation arrives.", r:"NEC Capstone Overview"},
  {id:"m-90", st:"month23", due:90, src:"hmc", t:"Congratulate your new hire on completing their 90 days", d:"Take a moment to recognize their first 90 days. Ramping up here isn’t easy."},
  {id:"m-m3", st:"month23", due:90, src:"open", kind:"conv:month3", t:"Hold a Month Three reflection", d:"Use the 90-day mark as a final reflection on their onboarding. Final wording is Cherliza’s and lives in the live checklist.", r:"Anytime Feedback"}
];
const MGR_TIPS = { // HM Checklist manager tips
  prehire:"A warm email or a thoughtful desk setup helps your new hire feel welcome before they’ve even logged in.",
  day1:"Nerves are highest today. A five-minute personal welcome beats a packed agenda.",
  week1:"Week one is usually the first moment a new hire feels behind. Naming that out loud takes the pressure off.",
  month1:"Culture topics like the Keeper Test feel bigger in someone’s head than they need to. Bring them up before your new hire has to ask.",
  month23:"Momentum from NEC fades right about now. A specific, genuine callout of progress goes further than it sounds."
};

/* New hire tasks: Plan V2 checklist (Dec 15 lock edits: I-9 step and “For UCAN” removed; benefits as a general Workday line).
   when = optional condition, shown as “if …”. */
const HIRE_TASKS = [
  {id:"h-account", st:"day1", sec:"Right Away", req:true, due:1, src:"plan", t:"Set up your Netflix account and technology", d:"On Day One, check your personal email for “Your Netflix Account” from N-Tech, then follow the self-paced setup. Need help? Slack #ntech-help.", r:"N-Tech Onboarding"},
  {id:"h-endpoint", st:"day1", sec:"Right Away", req:true, due:1, src:"plan", t:"Install Endpoint Verification", d:"You need this to access the Netflix intranet and internal pages.", r:"Endpoint Verification Install Guide"},
  {id:"h-vpn", st:"day1", sec:"Right Away", req:true, due:1, src:"plan", t:"Set up Ivanti Secure Access VPN and Netflix Go Link Assistant", d:"These give you full access to intranet pages and go/ links.", r:"Ivanti Secure Access"},
  {id:"h-security", st:"day1", sec:"Right Away", req:true, due:2, src:"plan", t:"Complete Netflix Security Training", d:"Connect to the VPN first. You can’t open the training without it.", r:"Netflix Security Training"},
  {id:"h-selfid", st:"day1", sec:"Right Away", due:3, src:"plan", optional:"Voluntary", t:"Complete Self ID in Workday", d:"Voluntary. You can choose not to disclose, and you can update your answers anytime.", r:"Self ID in Workday"},
  {id:"h-review", st:"day1", sec:"Day One", due:1, src:"plan", kind:"conv:welcome", t:"Review this plan with your manager", d:"Walk through this plan, your early priorities, and first-week expectations. Bring your questions."},
  {id:"h-workplace", st:"day1", sec:"Day One", due:1, src:"plan", when:"office", t:"Attend your Workplace Session", d:"A local office session on workplace resources, with Q&A. If you're remote, it's optional.", r:"Get Started: 1st Day"},
  {id:"h-workday", st:"day1", sec:"Day One", due:1, src:"plan", t:"Verify your Workday profile", d:"Confirm or add your address, personal email, and emergency contact.", r:"Workday Guide"},
  {id:"h-access", st:"day1", sec:"Day One", due:1, src:"plan", when:"office", t:"Set up your building access", d:"Do this before your first onsite day.", r:"Accessing Netflix Offices"},
  {id:"h-everbridge", st:"day1", sec:"Day One", due:1, src:"plan", t:"Install the Everbridge app", d:"Get emergency notifications and reach Global Security’s 24/7 Safe@ team.", r:"Everbridge Mobile FAQ"},
  {id:"h-buddy", st:"week1", sec:"Week One", due:3, src:"plan", kind:"buddyMet", t:"Meet your onboarding buddy", d:"Your buddy helps you settle in and find your way. Meet this week so you get off to a quick start."},
  {id:"h-announce", st:"week1", sec:"Week One", due:4, src:"plan", t:"Share your new hire announcement", d:"Introduce yourself in your own words. Fill out the announcement and send it to your manager.", r:"New Hire Announcement Builder"},
  {id:"h-benefitsvid", st:"week1", sec:"Week One", due:4, src:"plan", t:"Watch the Benefits Overview", d:"A video walkthrough that covers your benefits.", r:"NEC Onboarding Hub"},
  {id:"h-benefits", st:"week1", sec:"Week One", due:5, src:"open", t:"Enroll in your benefits", d:"Open the benefits task in your Workday inbox. The final global wording lives in the live Plan.", r:"New Hire Benefits"},
  {id:"h-compliance", st:"week1", sec:"Week One", due:7, src:"plan", t:"Complete assigned compliance trainings", d:"Required trainings come by email from time to time. Complete them when they're assigned."},
  {id:"h-wfh", st:"week1", sec:"Week One", due:5, src:"plan", when:"remote", t:"Order your work-from-home equipment", d:"Choose tech accessories at no cost to you.", r:"Tech Store"},
  {id:"h-1on1s", st:"month1", sec:"Month One", due:12, src:"plan", kind:"colleagues", t:"Schedule 1:1s with the colleagues on your list", d:"Relationships are crucial here. Set aside time for the 1:1s on your colleague list and keep them going through month three.", r:"1:1 Question Guide for New Employees"},
  {id:"h-retire", st:"month1", sec:"Month One", due:20, src:"open", t:"Enroll in the retirement plan", d:"Netflix provides an employer contribution to the plan. The final global wording lives in the live Plan.", r:"Retirement Plans"},
  {id:"h-cowork", st:"month1", sec:"Month One", due:20, src:"plan", t:"Get started with Claude Cowork", d:"Start with the on-demand 15-minute video, then join a live session if you want hands-on support.", r:"Getting Started with Claude Cowork"},
  {id:"h-openqa", st:"month1", sec:"Month One", due:25, src:"plan", t:"Explore Open Q&A", d:"A shared space to ask our leaders questions and learn more about our business, culture, and decisions through open dialogue.", r:"Open Q&A"},
  {id:"h-capstone", st:"month23", sec:"Months Two and Three", due:75, src:"plan", optional:"Encouraged, not required", optSrc:"hmc", t:"Get ready to attend your NEC Capstone!", d:"Expect an invitation by email around month three. Timing varies by region. Follow the registration instructions in your invitation.", r:"NEC Capstone Overview"}
];

// Conversations both sides share. Times are fictional.
const CONVERSATIONS = [
  {id:"welcome", day:1, time:"10:00", mins:30, title:"Welcome 1:1 and plan walkthrough", src:"hmc", ask:"How do you like to give and receive feedback?", askSrc:"guide"},
  {id:"week1", day:5, time:"15:00", mins:30, title:"Week One check-in", src:"hmc", ask:"What's been surprising so far?", askSrc:"proposed"},
  {id:"month1", day:30, time:"14:00", mins:45, title:"Month One reflection", src:"hmc", ask:"What’s working, and what could improve?", askSrc:"hmc"},
  {id:"month2", day:60, time:"14:00", mins:45, title:"Month Two reflection", src:"hmc", ask:"What should we stop, start, or continue?", askSrc:"hmc"},
  {id:"month3", day:90, time:"14:00", mins:45, title:"Month Three reflection", src:"open", ask:"Cherliza’s final wording goes here.", askSrc:"open"}
];

// Five things good managers do (HM Guide, “People come to Netflix to do the best work of their lives.”)
const GUIDE_PRACTICES = [
  ["Build on what you know about your new hire.","Use what you learned in hiring to personalize their onboarding."],
  ["Share context generously.","Share not only what we do, but why we do it."],
  ["Give feedback early and directly.","Create chances to give and receive candid feedback early and often."],
  ["Help them build their network.","Consider who they need to meet and what context those people can provide."],
  ["Learn and adapt along the way.","Invite feedback about their onboarding and adjust as they progress."]
];
const PLAN_PROMPTS = [ // HM Guide, “Preparing the Plan”
  "What experiences, knowledge, and strengths does my new hire bring?",
  "What does success look like in their role in the first 30, 60, and 90 days?",
  "Who are the key people they should connect with, and when?",
  "How can I help them feel welcomed and connected to the team?"
];

// One-tap suggestions in the plan editor (proposed wording, fictional names)
const SUGGEST = {
  expectations:["Own the design of a key flow, end to end.","Raise the bar on accessibility across the team’s work.","Build strong partnerships with Product and Engineering.","Bring research into early decisions."],
  priorities:["Meet the people on your list.","Learn how the team decides what to build next.","Ship one small improvement in your first month."],
  buddies:[["Sam Okafor","Product Designer, same team"],["Rae Kim","Designer, remote"]],
  colleagues:[["Lena Park","Design Lead, partner team","Owns the design system your work plugs into."],["Omar Reyes","Product Manager","Sets priorities for the area you're joining."],["Dana Ito","Research Lead","Knows what members told us about this area."]]
};
const welcomeDraft = (first, team) => `${first}, we’re so glad you’re joining ${team}. Your first few weeks are about context and people, not output. This plan is where we’ll keep track of it together.`;

/* ================= V7 additions =================
   V7 changes presentation only. Exact source wording stays in t and d above and shows when a person opens an item.
   The short labels, "why" lines and owner lines below are our plain-language framing (Proposed), except where src says otherwise. */

// Manager items in plain words, with who actually owns each action
const MGR_CANVAS = {
  "m-loc":{short:"Confirm where Maya will work", owner:"You", next:"If there’s no Netflix office nearby, your HRBP and Employee Services confirm employment details.", nextSrc:"hmc"},
  "m-ticket":{short:"Complete Maya’s New Hire Ticket", owner:"You, in Workday", next:"N-Tech then sets up and ships Maya’s laptop. N-Tech owns the setup itself.", nextSrc:"hmc", doneLabel:"I’ve completed it in Workday", system:"Workday"},
  "m-firstday":{short:"Plan Maya’s first day", owner:"You", next:"For a desk or building request, use the Workplace Help Form. The Workplace team handles it.", nextSrc:"hmc"},
  "m-email":{short:"Send Maya a personal welcome", owner:"You, from your own email", next:"Use the “We’re Excited for You to Join Netflix!” template. This demo doesn’t send email.", nextSrc:"hmc", doneLabel:"I’ve sent it"},
  "m-plan":{short:"Share Maya’s plan with her", owner:"You"},
  "m-colleagues":{short:"Choose colleagues for Maya to meet", owner:"You"},
  "m-hub":{short:"Get familiar with the NEC Onboarding Hub", owner:"You"},
  "m-share":{short:"Share Maya’s plan with your team", owner:"You"},
  "m-welcome":{short:"Hold your welcome 1:1 with Maya", owner:"You and Maya"},
  "m-groups":{short:"Add Maya to groups, channels and meetings", owner:"You"},
  "m-ntech":{short:"Point Maya to N-Tech help", owner:"You point the way. N-Tech owns the fix.", next:"Access issues go to #ntech-help in Slack.", nextSrc:"hmc"},
  "m-buddy":{short:"Introduce Maya to her buddy", owner:"You", doneLabel:"I’ve introduced them"},
  "m-teamwelcome":{short:"Plan a team welcome", owner:"You"},
  "m-remind":{short:"Remind Maya to write her announcement", owner:"You"},
  "m-announce":{short:"Send Maya’s announcement to the wider team", owner:"You"},
  "m-culture":{short:"Talk through the Culture Memo", owner:"You and Maya"},
  "m-expect":{short:"Agree on role expectations", owner:"You and Maya"},
  "m-w1check":{short:"Hold a Week One check-in", owner:"You and Maya"},
  "m-1on1s":{short:"Set up recurring 1:1s", owner:"You"},
  "m-shadow":{short:"Invite Maya to shadow meetings", owner:"You"},
  "m-demystify":{short:"Talk through the culture in practice", owner:"You and Maya"},
  "m-m1":{short:"Hold a Month One reflection", owner:"You and Maya"},
  "m-m2":{short:"Hold a Month Two reflection", owner:"You and Maya"},
  "m-capstone":{short:"Help Maya make time for NEC Capstone", owner:"You"},
  "m-90":{short:"Celebrate Maya’s first 90 days", owner:"You"},
  "m-m3":{short:"Hold a Month Three reflection", owner:"You and Maya"}
};

// What each manager page groups together, by stage. Every HM Checklist step stays in the full list either way.
const MGR_STAGE_VIEW = {
  week:{title:"first week", sections:[
    {id:"w-welcome", title:"Welcome her", tasks:["m-welcome","m-share","m-groups","m-ntech"]},
    {id:"w-people", title:"Introduce her people", tasks:["m-buddy","m-teamwelcome","m-remind","m-announce"]},
    {id:"w-expect", title:"Set expectations together", tasks:["m-culture","m-expect","m-w1check"]}]},
  month1:{title:"first month", sections:[
    {id:"m-stay", title:"Stay close", tasks:["m-1on1s","m-m1"]},
    {id:"m-doors", title:"Open doors", tasks:["m-shadow"]},
    {id:"m-cult", title:"Talk about culture", tasks:["m-demystify"]}]},
  month23:{title:"months two and three", sections:[
    {id:"t-reflect", title:"Reflect together", tasks:["m-m2","m-m3"]},
    {id:"t-celebrate", title:"Celebrate and look ahead", tasks:["m-capstone","m-90"]}]}
};

// New hire items in plain words. help = where to get help; Plan-backed where src says plan.
const NTECH_HELP = {text:"#ntech-help in Slack", src:"plan"};
const DEFAULT_HELP = {text:"Ask Jordan or your onboarding buddy", src:"proposed"};
const HIRE_CARD = {
  "h-account":{short:"Set up your laptop and Netflix account", why:"Almost everything else this week, from training to Slack, starts here.", help:NTECH_HELP, owner:"N-Tech owns the setup itself.", blockable:true},
  "h-endpoint":{short:"Install Endpoint Verification", why:"You need it to open the intranet and internal pages.", whySrc:"plan", help:NTECH_HELP},
  "h-vpn":{short:"Set up the VPN and Go Link Assistant", why:"They give you full access to intranet pages and go/ links.", whySrc:"plan", help:NTECH_HELP},
  "h-security":{short:"Complete Netflix Security Training", why:"Connect to the VPN first. You can’t open the training without it.", whySrc:"plan"},
  "h-selfid":{short:"Self ID in Workday"},
  "h-review":{short:"Walk through your plan with Jordan", why:"Bring your questions. Jordan marks this as held after you meet."},
  "h-workplace":{short:"Go to your Workplace Session"},
  "h-workday":{short:"Check your Workday profile"},
  "h-access":{short:"Set up your building access"},
  "h-everbridge":{short:"Install the Everbridge app"},
  "h-buddy":{short:"Meet your onboarding buddy"},
  "h-announce":{short:"Write your welcome announcement"},
  "h-benefitsvid":{short:"Watch the Benefits Overview"},
  "h-benefits":{short:"Enroll in your benefits"},
  "h-compliance":{short:"Complete assigned compliance trainings"},
  "h-wfh":{short:"Order work-from-home equipment"},
  "h-1on1s":{short:"Book 1:1s with the colleagues on your list"},
  "h-retire":{short:"Enroll in the retirement plan"},
  "h-cowork":{short:"Get started with Claude Cowork"},
  "h-openqa":{short:"Explore Open Q&A"},
  "h-capstone":{short:"Get ready for NEC Capstone"}
};
const BLOCK_REASONS = [ // Proposed wording
  "The “Your Netflix Account” email hasn’t arrived",
  "I can’t sign in",
  "My laptop isn’t working or hasn’t arrived",
  "Something else"
];
const CONTRIB_SUGGESTION = "Join next week’s design critique and share one observation about the account settings flow."; // fictional, Proposed
const BUDDY_WHY = {text:"Helps you settle in and find your way.", src:"plan"};

// Source and version matrix (rule 8 of the V7 brief)
const SOURCE_MATRIX = [
  {doc:"New Hire Onboarding Plan & Checklist V2", version:"Review copy, Dec 14, 2026", status:"Draft under review. Dec 15 content-lock edits applied from meeting notes. The live locked copy hasn’t been compared yet.", used:"New hire steps, section names, journey titles"},
  {doc:"Hiring Manager Checklist", version:"Review copy, Dec 14, 2026", status:"Draft under review. Final Month Three wording not yet seen.", used:"All 26 manager steps and the five manager tips"},
  {doc:"Hiring Manager Onboarding Guide & FAQ", version:"Review copy, Dec 14, 2026", status:"Draft under review.", used:"Planning questions, five practices, the welcome 1:1 question"},
  {doc:"Onboarding Digital Design Brief", version:"Nov 10, 2026", status:"Reference", used:"The six problems"},
  {doc:"V7 Experience Reset brief", version:"Dec 21, 2026", status:"Independent UX direction, not approved Netflix policy", used:"Interaction and design rules"}
];
const OPEN_DECISIONS = [
  ["Work authorization (I-9) step","Meeting notes from Dec 15 say it was removed at content lock, but later December revisions may differ. This demo doesn’t show it as a requirement and doesn’t state that it was removed, until the signed-off source is confirmed."],
  ["Applicability labels","Labels like “if you work in an office” may differ between revisions. This demo shows one fictional US and Canada, office-based hire. Other roles and regions are open questions, not coded rules."],
  ["Benefits and retirement wording","The final global wording lives in the live Plan."],
  ["Month Three reflection wording","Cherliza’s final wording lives in the live Hiring Manager Checklist."],
  ["Help before a new hire can reach Slack","The Plan names #ntech-help in Slack. What a new hire does if they can’t sign in yet needs N-Tech’s confirmation. “Jordan can raise it for you” is our proposal."],
  ["Help routes for non-technical steps","“Ask Jordan or your onboarding buddy” is our proposal."],
  ["Due days within each period","The Toolkit gives periods, not days. The days here are our proposal."],
  ["NEC Capstone 2027 dates","Not shown until confirmed."],
  ["Approved Netflix footage","One placeholder only. It needs cleared footage, and an activity, before it can claim to teach culture in practice."],
  ["Working name","Greenlight, Opening Credits or First Act."]
];
