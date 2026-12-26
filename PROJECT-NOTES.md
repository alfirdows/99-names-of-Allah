# 99 Names project notes (handoff)

Written 2026-12-02 from the shared project's memory, its finished threads, and this repo's git history.
**Read this whole file before doing any work on 99 Names.** It holds the owner's rules, every decision, what was built, and what was declined, so nothing has to be asked twice.

- Site: https://alfirdows.github.io/99-names-of-Allah/  ·  Teacher/student portal: https://alfirdows.github.io/99-names-of-Allah/teacher/
- Repo: https://github.com/alfirdows/99-names-of-Allah (old name `fastaqim/99-names-of-allah` still redirects for git; old `fastaqim.github.io` Pages links do NOT redirect)
- Sister site (built the same way, own project now): Tuhfat al-Atfal, repo `alfirdows/tuhfa` (renamed from `tuhfa-` on 2026-12-08), site https://alfirdows.github.io/tuhfa/. It has its own PROJECT-NOTES.md.
- Git history before 2026-10-29 was squashed; older details come from project memory.

---

## 1. Who this is for and how to work with the owner

- Free, sadaqa jariya sites for memorizing Islamic texts. **Everything free forever.** Only free resources or one-time purchases, never subscriptions.
- The owner is not technical and uses **only an iPhone (Safari)**. Give phone-only, simple steps. Test with Playwright's iPhone device profile (it catches overflow that a plain 390px test misses).
- Users are men and women, many **older people who never play video games**: every feature must be very simple, explained, with one spot to look at, slow by default, plain words (no gamer jargon), a short first-time guide.
- Replies: very short, simple, direct. **Show (pictures, before/after images, cards) rather than describe.** One question at a time, one recommendation.
- **Full design authority (2026-12-01):** for design, spacing, font and polish, do not ask for approval. Act as a top senior designer, pick the best free option, publish, then show before/after pictures.
- **Still ask first for:** anything legal or risky, religious content or wording, removing a feature, and big NEW features (plan first, build when the owner says go; any clear yes counts, don't ask twice).
- **Queue rule:** the owner sends many asks at once. Keep a queue, do one build at a time, say what is queued.
- **Settings steps rule:** when the owner must change a setting (e.g. Allowed domains), give the exact text to paste in one code block, one item per line, plus numbered taps. Always give ONE complete list that replaces the whole box.
- Resolve a thread as soon as its work is finished.
- **Hard safety rule (2026-10-28):** for anything that could get the owner in trouble (copying, licences, credit, copyright, privacy, legal), warn them and refuse the risky part **even if they say yes without reading** ("don't listen to me in this case"). Do a safe version and say why.

## 2. Absolute content rules (all sites, all languages)

- **No drawn, AI-made or cartoon humans or animals** (characters, avatars, icons). Use objects: lantern, 8-point star, rosette, arch, lamp, book, orb.
- **No women** in images, video or voice.
- **Male voice only**, natural and human-sounding, in every language. **Never the phone's built-in voices** (speechSynthesis) for any language.
- **No music or instruments.** Short simple sound taps only (e.g. the game coin "plip").
- **No six-pointed star / hexagram** anywhere (icons, seals, ornaments, game, certificate). Use the 8-point Islamic star, rosette, arabesque, lantern.
- **No religious symbols** of any kind: crescent, praying hands, amulets, evil eye, other faiths' symbols. No Quran marks (۞ etc.) in non-Quran text.
- **Religious content must be quoted from named scholars, never Claude's own words.** Qur'an with Quran.com links; hadith sahih or hasan only, with sunnah.com links. If a source can't be reached, say so instead of writing it.
- Game questions and previews must use the poem's exact text, never made-up lines.
- **Neutral wording (2026-11-01):** no masculine or feminine lines about the learner (use اكتمل… / تمّ… / ممتاز, not أحسنت / أتممت / أكملت). Standard imperatives (اضغط، راجع) are fine. No Bismillah / استعن بالله pop-ups (the matn's own basmala stays).
- **Originality rule (strict, 24 Dec 2026):** everything must be the owner's own: never another app's or site's code, labels, wording, name, logo, artwork, layout or distinctive look. Use only files whose licence is proven free (keep the licence file next to them). If a licence can't be proven, leave it out. Use own Islamic/classical wording (e.g. خطأ / سقط / زيادة, مراجعة التسميع).
- **Credits:** one quiet line in Settings only, never on study screens.
- **No accounts and no personal info** on the study pages (exception: the teacher/student portal and the optional personal account, section 6). Progress and recordings stay on the device until the learner deletes them.

## 3. Standing build rules

- **Shared-features rule:** every feature, fix or style change goes to BOTH Tuhfa and 99 Names (and every future site), in every language, without being asked twice. All text lives in the translation tables; new languages = add a block + a `data-lg` button. (Each site now lives in its own project: when a change should also go to Tuhfa, tell the owner so the Tuhfa project can do it.)
- **Tidy, don't remove:** reorganize buttons; never remove a button or feature unless the owner explicitly asks.
- **Bump the offline cache on every change:** `sw.js` `CACHE` (now `asma-v108`), and `run.js?v=N` in index.html whenever run.js changes. sw.js fetches navigations with `cache:"no-cache"` so phones update quickly. Tell the owner to fully close and reopen the site.
- Deploy: GitHub Pages from `main`, root. `.nojekyll` present. Previous threads pushed to `main` directly (rebase first). From the cloud: push via the `fastaqim/99-names-of-allah` remote URL (the `alfirdows/*` URL is refused by the proxy); github.io itself is not reachable from the cloud, so ask the owner to check on the iPhone.
- **Visitor count:** GoatCounter (account set in `GOAT` in index.html), private, nothing shown to visitors. Automated visits never count (`navigator.webdriver`, headless/playwright/bot user agents, localhost/file). Private Visits panel in Settings, unlocked per device by an owner hash link (see code). Needs "Allow adding visitor counts" ticked in GoatCounter.
- **LICENSE:** all rights reserved (commit `8521e54`), shared publicly only so the site runs.

## 4. House style

Same as Tuhfa (the reference site): one self-contained `index.html` (data inline) plus `extra.js`/`extra.css` (report a problem, sign-in sheet), `account.js` (optional personal account), `run.js` (game, identical on all sites), `sw.js`, manifest, icons, sitemap/robots, CSP meta, PWA offline.
- 99 Names has **more icons and colour than Tuhfa** (per-section colours), still calm and professional.
- English title: "The Most Beautiful Names of Allah". Header (2026-11-11): menu button + centred book name + compact ع|EN switch; learner name only in Settings.
- Fonts (OFL, self-hosted): IBM Plex Sans Arabic for interface; Scheherazade New / Amiri for names, Qur'an and hadith; Amiri for the gold title (Plex looked "cut"); **never letter-spacing on Arabic**.
- Calm spacing block (2026-12-02), compact play bar on phones, dark mode, all as on Tuhfa.
- Home: hadith in full on two lines with clear English lines; two doors "بوابة الطالب / Student portal" and "بوابة المعلّم / Teacher portal"; Sign in button always at the top (Student / Teacher / learning on your own).
- App icon: dark green, Amiri أسماء الله الحسنى in a gold double frame over a faint khatam pattern (professional over flashy).

## 5. What the study site has

**Content:** source = the class PDF «متن الأسماء» (70 lessons, 100 names counting الله; each with daleel/evidence and meaning, refs al-Sa'di, al-Badr, Ibn Uthaymeen, al-Jalil). The PDF's author field names عبدالله الشملاني العنزي, so **the lesson text needs the author's written permission (put to the owner 24 Dec 2026)**. The three PDF downloads were taken off 24 Dec 2026.
- **7 sets** following the owner's table rows (lessons 1-9, 10-18, 19-29, 30-37, 38-50, 51-62, 63-70), labelled "Set N" only, **no weekdays/dates/rest days**. The table missed الرازق، الكافي، القريب، المجيب (kept from the PDF); the table's الستار isn't in the PDF (PDF has الستير).
- **Daleel show/hide:** one site-wide choice; memorizing daleel is optional.
- **Meanings:** al-Sa'di quotes (Shamela book 10090) for 80 of 100 names; the other 20 (المليك الخلاق الرازق المتعال القادر المقتدر الأكرم القاهر الولي المولى النصير الديان الوارث الكفيل المحسن الطيب الشافي المنان السيد الوتر) are not in his book and need al-Badr / al-Jalil / Ibn Uthaymeen (not on Shamela).
- **Hard words:** tapping a NAME opens nothing. 25 hard words inside meanings are underlined; tap = book + page + Shamela link. The quote itself is shown only for al-Sa'di (d. 1957; the Saudi term is life + 50 years). Ibn Uthaymeen (d. 2001) is still in copyright: link only, never his words.
- **English:** Claude's translations of the scholars' Arabic, every one labelled "AI translation · please check with your teacher" (owner's decision 2026-10-28; no freely usable published English translation exists). Daleel isn't translated.

**Listen audio:** `audio/01.mp3 … 70.mp3`, one per lesson, Chatterbox (MIT) with a Classical Arabic reading style from ClArTTS (MBZUAI, CC BY 4.0; credit in Settings + README). Names read in waqf, sun letters assimilated (ar-Rabb, never al-Rabb). Listen starts at the lesson on screen; Pause/Continue + Stop; set player with Your turn, Loop set, "Names only" chip. Only one sound at a time.
- **Voice:** male only, natural. Only voices whose licence is proven may be used (today: Chatterbox, MIT + ClArTTS, CC BY 4.0, credited in Settings). Never clone a real or famous person. **Taken off 24 Dec 2026:** the quiz "Hear the meaning" voice (`audio/m`, its source voice could not be proven free) and the verse recitations in Review (`audio/q`, no licence found). In Review, the speaker by a verse opens it on Quran.com. Switch `M_AUDIO` in index.html stays `false` until a proven-free source is found.

**Memorize / Recite:** same engine as Tuhfa (one mode, peek, hint lamp, mic only on tap, follow after 3 separate reads, recite from any name, kind matching, live heard line, mistakes review خطأ/سقط/زيادة with own recording). 99 Names specifics: a rep counts only if ≥80% from memory; after a shown read-through it repeats hidden; new lessons start shown, practised ones hidden; end of set shows "Continue to next set" or "Done"; Quick check in Tools.

**Practice/Quiz/Progress:** Race of the Memorizers (questions: next name in PDF order / which name has this PDF meaning), quizzes incl. "Missing word" (choices are words from other names' meanings, never own wording), points/coins, streak, memory path, 9 honors (lantern, 3-day calendar, book, 8-point star, rosette, check, arch, lamp), weekly goal (one set default) + summary, Today's plan, Calendar `.ics` reminders in `remind/`, certificate per finished set (شهادة إتمام التدريب, "not an ijāzah"), Recently deleted 24h.

**Storage:** localStorage `asma1.*` (learners, progress), recordings in IndexedDB with no expiry, **backup/restore file** to move between phones. iPhone Home Screen storage is separate from Safari; deleting the Home Screen app deletes its data, so always Save backup first.

**Report a problem:** shake or button, with screenshot (vendor `h2c.min.js` = html2canvas-pro, MIT, licence in `vendor/`), always-visible close; flag sits in the menu on phones.

## 6. Teacher / student portal (`/teacher/`) and accounts

Accounts are allowed ONLY here (and the optional personal account); the study pages stay account-free.
- **Backend:** Supabase free tier, separate project for student data; `vendor/supabase.js` (MIT). Publishable key is in `teacher/index.html` (public by design; never put secret keys in the repo). Free projects pause after 7 days unused: `.github/workflows/keep-portal-awake.yml` pings every 3 days and keeps itself active (writes a date file on a `keepalive` branch, not main). Built-in email sender is limited (few emails/hour).
- **Roles:** owner (the site owner's account, automatic) alone chooses admins; admins manage ONE shared teacher invite code (renew deactivates old); teachers sign up with that 8-char code (no email link); students join with a class code.
- **Classes:** one class per دفعة (group), each with a random unique **4-digit code** (Arabic-Indic digits accepted everywhere); join can be opened/closed; teacher approves joiners (new / link to existing / decline). Class type **Brothers / Sisters** required (separate classes); join screen previews class name + type. Students can join several classes.
- **Never delete** students, classes or scores: remove = hide, restore anytime. Do NOT apply any auto-purge for students.
- **Attendance:** Present / Absent (unexcused) / Excused, off-day per class, edit history (who/when/from→to), daily and weekly reports (print / PDF / CSV); one gentle follow-up card after more than 1 week unexcused absence (dismissable); absences never scored as 0.
- **Stage 2 Hifz/Review:** 9-week plan hard-coded from the owner's syllabus (متن + خطة حفظ): 29 lessons, Sun-Sat, Fri rest, Sat سرد, weeks 4/8/9 review. `plan_start` = day of the first lesson in the class's local time (a USA Saturday = Makkah Sunday). Catch-up list for late lessons, per-student pace (class/own) and review style (all / fair weighted random). The متن PDF itself is not published in the portal (permission unknown); page numbers only.
- **Wording:** sisters' classes use feminine Arabic, brothers' masculine (overrides neutral wording inside the portal only). Students must not feel they "create an account": the door says Join a class (code + name).
- **Privacy:** row-level security (teacher sees own classes; student sees only own record), no voice recordings stored, short privacy note. Under-13: a parent signs up for the child (first name only, consent checkbox, teacher sees "registered by parent"). Not legal advice; teacher approval is the gate.
- **Fairness** is the owner's top priority: one fixed scoring rule shown to teachers, same score = same place, accommodated students scored against their own plan.
- **Optional personal account** (Learning on your own → "Save progress to an account"): syncs `asma1.*` progress (not portal data, never recordings) between phones; asks "which progress to keep?" on conflict. Runs on Firebase, separate from the portal (section 10).
- Testing note: the cloud can't reach supabase.co or github.io; the UI was tested with Playwright + an in-memory mock, database rules by SQL. Supabase MCP writes with DELETE/UPDATE need the owner's live approval (times out after 60s).
- Not built yet (planned stage 3): live marking (tap a word: wrong/missed/letter/tashkeel/repeated/hint), scores, daily top 3, leaderboard, download mistakes. Google sign-in was wanted but not enabled.

## 7. Review plan PDF «خطة حفظ» (for the class)

- The owner's Word-made plan skipped الكافي – القريب – المجيب in Week 5+ review lists; a corrected copy was made (the owner wrote الرقيب but the PDF's lesson says القريب, flagged).
- Redesign history: multi-colour rejected; wants calm pink (not pale, not dark, no flowers), same font bigger (Noto Naskh Arabic), days distinct and centred, Saturday its own row. Dusty rose chosen, then "not premium": 3 premium directions made (Day cards recommended). **Waiting on the owner's pick; do NOT put it on the site or send to students until approved.** Build scripts were in the old project's files (review-plan-fix/src, full.py); fix: المولى spelling, Week 6 Thu review list, weeks 8/9 split, hadith refs Bukhari 2736 / Muslim 2677.

## 8. Decisions and declined ideas

- Harakat check: dropped (free recognition has no harakat; Quran models mis-hear non-Quran text). Listen-and-compare declined. No Strict mode. Native app not worth it.
- Flashy look: dropped. Colourful game look: replaced by calm design.
- Ideas skipped: leaderboard on the study site, video links, AI explanations.
- An early no-accounts decision removed an account version (2026-10-26); accounts later came back ONLY for the portal and the optional personal account.
- Link between 99 Names and Tuhfa: keep it.

## 9. Open items

1. Choose the review-plan PDF design (section 7), then build all pages.
2. Voice: still searching for a natural Arab male voice the owner likes.
3. 20 names without al-Sa'di meanings need another scholar's quote (al-Badr / al-Jalil / Ibn Uthaymeen).
4. Portal: Supabase Auth Site URL/redirect to the teacher URL (else emails point to localhost); Google sign-in; owner-approved clean-up of 2 test users; stage 3 marking.

Suggested (owner has NOT asked; label as suggested and wait for a yes): backup on Tuhfa; replace AI English with a published sourced translation when one exists.

## 10. Optional account (Firebase, since 2026-12-26)

- Strictly opt-in. The site works fully without it, and nothing contacts Google until someone opens an account. Free Spark plan, no card.
- One Firebase project serves Tuhfa and 99 Names. Each site has its own sign-in on the phone and its own Firestore collection (`tuhfa_sync`, `asma_sync`), one document per person: `data`, `rev`, `at`.
- `cloud.js` (talks to Firebase) is IDENTICAL in both repos, like run.js: change both and bump `cloud.js?v=N`. `account.js` holds the screens. The three public values in `CFG` at the top come from the Firebase console; while they are empty the account doors stay hidden.
- `firestore.rules` is what must be published in the console (own document only, fixed fields, size limit). It is the only thing protecting the data, so test any change with the Firestore emulator.
- Google sign-in is a full-page trip to Google and back with scope `openid email`, so Google never sends a name or photo. The two site addresses must be listed as redirect URIs on the "Web client (auto created by Google Service)". Don't switch to Firebase's pop-up or redirect: the first asks for the profile, the second fails in iPhone Safari outside Firebase Hosting.
- "Delete my account" asks for the password (or Google) again, then erases both sites' copies and the account.
- `vendor/firebase-13.5.1.js` is built from the official npm package (Apache 2.0); the exact parts are listed at the top of cloud.js.
- No "forgot password" screen yet (suggested).
