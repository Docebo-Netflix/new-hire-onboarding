# Greenlight V7 · First screens, designed together

V7 starts over on presentation and interaction. It keeps V6.1's data model, content, completion rules and shared state.
Both first screens answer one question each in the first ten seconds:

- **Jordan (hiring manager):** What does Maya need before she arrives, and what's mine to do?
- **Maya (new hire):** What matters now, who has my back, and what will I contribute?

Counts below come from loading each page in the test harness and counting what's visible and pressable (`tests/run.js`, plus a one-off count of V6.1). No real browser was used.

---

## 1. Jordan's first screen · "Get Maya ready" (a week before Day One)

```
 GREENLIGHT  For Jordan Lee, hiring manager                  ← no tabs, no nav

 Get Maya ready                                               ← (a) kicker
 Maya joins in seven days.                                    ← (b) the outcome, in a sentence
 Let's make sure she feels ready.
 Product Designer, Member Experience Design · starts Monday, February 1

 [ Continue preparing Maya ]                                  ← (c) the only red button
 Next: Complete Maya's New Hire Ticket                        ← (d) what the button will open

 ─────────────────────────────────────────────────────────
 (1) Ready for Day One                                  ⌄     ← (e) three sections, closed
     Next: Complete Maya's New Hire Ticket
 (2) Make it personal                                   ⌄
     Next: Share Maya's plan with her
 (3) Bring people together                              ⌄
     Next: Confirm Maya's onboarding buddy
 ─────────────────────────────────────────────────────────
 All responsibilities & source details                        ← (f) one quiet link

 Prototype · fictional people and dates · saved only in this browser
 Demo settings                                                ← (g) demo, closed, below the product
```

(a)–(b) Replaces V6.1's "Today" tab, date line and hero card. The headline is the outcome, not a task title.
(c) One action. It opens the next unfinished step, wherever it lives, and puts focus on it. When the step is done, focus comes back to this button, so a manager can walk the whole preparation with one button. When everything's ready, it becomes **Review Maya's first week**.
(d) One line, so the button never surprises anyone.
(e) Three plain sections instead of three tabs. Each says what's next or "All set". Opened, each step shows **who owns it** first ("You, in Workday", "N-Tech owns the setup itself"), then the exact Hiring Manager Checklist wording in a quiet box.
(f) All 26 checklist steps, searchable, in their original periods, plus the source/version table and open decisions.
(g) Scenarios, start over, theme. Out of the product's way.

**Opened sections, in short**
- *Ready for Day One:* where Maya will work, New Hire Ticket (Workday → N-Tech handoff), first day plan (Workplace team for desk and building), personal welcome email. "Done" reads *Marked done by you · not verified by Workday*.
- *Make it personal:* four edits, each pre-filled as a draft: a welcome in your words, 2–3 early priorities, 1–3 "what success looks like", a first chance to contribute (left empty on purpose, with one suggestion). **See what Maya will see** opens Maya's actual page in a dialog. **Share with Maya** completes the checklist's "Finalize your new hire's onboarding plan".
- *Bring people together:* buddy (two suggestions or a typed name), 2–3 colleagues with why each matters, the welcome 1:1 time. Nothing is booked or sent.

After Day One the same page becomes *Maya starts today* / *Maya's first week* / *first month* / *months two and three*, with the same shape: one sentence, one **Continue** button, two or three sections of that period's checklist steps, the same footer link. If Maya marks something blocked, a plain notice appears above the button.

## 2. Maya's first screen · "Welcome, Maya" (Day One)

```
 GREENLIGHT  For Maya Torres

 Day One · Get Oriented                                       ← (a) the Plan's own journey title
 Welcome to Netflix, Maya.
 Today is about getting set up and meeting the people around you.

 A NOTE FROM JORDAN                                           ← (b) personal first
 "Maya, we're so glad you're joining Member Experience Design. …"
 Jordan Lee, Design Manager

 Start here                                                   ← (c) one real action
 ┌──────────────────────────────────────────────────────┐
 │ Today                                                │
 │ Set up your laptop and Netflix account               │
 │ Almost everything else this week starts here.        │ ← why it matters
 │ What to do  Check your personal email for "Your …"   │
 │ Where       N-Tech Onboarding                        │
 │ Help        #ntech-help in Slack                     │ ← support route
 │ Who owns it N-Tech owns the setup itself.            │
 │ [ Mark as done ]  Something isn't working            │
 └──────────────────────────────────────────────────────┘
 ALSO IMPORTANT TODAY                                         ← (d) 3 at most, said out loud
 Walk through your plan with Jordan        10:00 AM with Jordan
 Install Endpoint Verification                         [Done]
 Set up the VPN and Go Link Assistant                  [Done]
 4 more for today in your full plan.

 People you'll meet                                           ← (e)
 JL Jordan Lee · Your manager · welcome 1:1 today at 10:00 AM
 SO Sam Okafor · Your onboarding buddy · helps you settle in
 LP Lena Park · Design Lead · owns the design system your work plugs into
 OR Omar Reyes · Product Manager · sets priorities for your area

 Your first contribution                                      ← (f)
 Join next week's design critique and share one observation …
 From Jordan's plan for you.

 View my full onboarding plan and action list                 ← (g) one quiet link
```

(a) Uses the Plan's journey titles, so the page says where she is without a progress bar.
(b) Jordan's note comes before any task. Before Jordan shares, it's labeled **Sample note** and the contribution says **To discuss at your first 1:1 with Jordan**, never a made-up assignment.
(c) One action, why it matters, where to do it, where to get help, who owns it. Voluntary steps (Self ID) and anything that only applies to remote staff never appear here.
(d) Nothing time-sensitive is hidden: the rest of today is counted and one tap away.
(e) Jordan, the buddy and two colleagues, with why each matters. From Day 2 the buddy line has "I've met Sam".
(f) From Week One this section adds her early priorities and "what success looks like". From Month One it moves up and adds the next conversation with Jordan and its question.
(g) The full plan: everything from Jordan, the six-part journey, every Plan step with Required / Voluntary / "Only if you work remotely" labels, one placeholder for approved Netflix footage, and the sources.

---

## 3. What disappears, what becomes contextual, what merges

| V6.1 today | V7 | Why |
|---|---|---|
| Three tabs: Today / Maya's plan / Checklist | **Gone.** One page per person | Tabs made the manager learn a system first |
| Sidebar: plan status, Maya's progress, manager progress, next conversation, tip card | **Gone** from the main page. Plan status lives in its section ("Shared with Maya on…"). Next conversation sits inside its step. Tips moved to the full list | Metrics didn't change what anyone does next |
| "x% ready" meter and "0 of 10 done" counts | **Gone** | Invented scores (rule 1) |
| Hero card + "Also this week" (3 more tasks) | **Merged** into one **Continue** button and its "Next:" line | One action per state |
| "Not now" / set aside | **Gone** | Fewer decisions; the full list is always there |
| Long plan editor with readiness and suggestion chips for everything | **Merged** into *Make it personal*: four pre-filled edits | First pass needs four edits, not a form |
| Separate preview column | **Contextual:** "See what Maya will see" opens her real page | Exactly what she gets, only when asked |
| Agenda panel with Copy | **Contextual:** inside the conversation's step | Shown when the step is opened |
| Demo bar (3 scenarios, restart, Show sources, theme) at the top of every page | **Moved** to a closed "Demo settings" link under the footer | Not part of the product |
| "Show sources" switch | **Moved:** sources always show in the full list and in each step's details | Reviewers don't need to flip a switch |
| Side-by-side start page with frames | **Replaced** by two doors: "I'm Jordan" / "I'm Maya" | No reviewer homepage in the product |
| Maya's interim page: a wall of 17 checkboxes | **Replaced** by the welcome page; the list lives in her full plan | Personal welcome before compliance |
| Manager checklist as a tab | **Moved** behind "All responsibilities & source details", searchable, in original periods | Collapsed, not deleted |

## 4. Fewer decisions

Counted on first load in the test harness (everything visible and pressable, including demo controls):

| First screen | V6.1 | V7 | In V7, the product itself offers |
|---|---|---|---|
| Jordan, a week before Day One | 14 | 6 | 1 button, 3 section headings, 1 quiet link |
| Maya, Day One | 24 | 6 | Mark as done, Something isn't working, 2 small Done buttons, 1 quiet link |
| Maya, a week before Day One | 7 | 2 | 1 quiet link (nothing to do before Day One) |

The sixth item on each V7 page is the closed "Demo settings" link.

## 5. Rules from the brief, and where each is met

1. No dashboard: no tabs, sidebar, percentages or reviewer homepage (tests M4, M6, M7).
2. One principal action per state (M3, L3).
3. Both pages finished, no interim page.
4. One fictional US and Canada office-based hire. Roles and regions are open questions.
5. Ownership shown on every manager step; N-Tech, Workday and Workplace own their outcomes (M11, B3).
6. No fake integrations: "Marked done by you · not verified by Workday"; nothing is sent; no web addresses or network calls in the code (M12, H17, Y7).
7. V5, V6.1 and both zips unchanged (checked by checksum).
8. Work authorization (I-9) and applicability labels sit in the open-decisions register, neither required nor declared removed (C2, C3).
9. One quiet video placeholder in Maya's full plan (H16).
10. Keyboard, focus, labels, reduced motion, no hover-only actions (Y1–Y6). Not checked with a screen reader or in a real browser.
