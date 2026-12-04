# End-of-programme exam: stage 1 report

Date: 2026-12-04. Stage 1 covers the platform audit, the source registry, the licence report and the coverage matrix. No code was changed.

The registry is in `docs/exam/sources.csv`: 51 rows. Each row has a URL, a licence class, the permitted use, and the date it was checked.

## 1. Short answer

- **Inside the platform** we can only use:
  - **VOA Learning English / VOA** (public domain, credit VOA);
  - **Tatoeba** sentences (CC BY 2.0 FR; attribution).
- **Cambridge, LanguageCert, Trinity, telc, Pearson, British Council, EF SET, Test-English, Exam English, Flo-Joe and EngExam** are **link-only**. Their terms reserve all rights, or limit use to personal, non-commercial use.
- **Council of Europe CEFR** material needs written permission before we reproduce it in a paid product. Until then it is a reference only.
- **Coverage:**
  - A1 to B1 is well covered by VOA's own courses and quizzes.
  - B2 is partly covered.
  - C1 can only use items derived from VOA News texts and audio.
  - **C2 has no suitable public-domain material.**
- **Items counted: 0.** VOA quiz answer keys are not in the page HTML. They are revealed only after answering, so items are counted and keyed in stage 3, in a browser, one quiz at a time.

## 2. Platform audit

### Reuse

| Need | Existing piece |
|---|---|
| Writing and speaking scoring | `/api/placement/writing` and `/api/placement/speaking`. Both use OpenAI, have a consent screen and a 0–4 scale per dimension, and are rate-limited through `placementLimits.ts`. The model comes from `ENGLISHCAMP_SPEAKING_MODEL`, default `gpt-audio-1.5`, for both endpoints. |
| Result UI | `/placement-test` result: skill tiles, "how it was scored", actions (PR #107). |
| Certificate | `cloudflare/certificates.ts`, tables `cloud_certificates` and `cloud_assessment_receipts` (migration 0019), the `/certificate/<id>` check page, and admin revoke. Issuing is closed (`ISSUING_OPEN=false`). |
| Calendar lock | `cloud_study_plans` (0017), `usePlanAccess`, and the locked tiles in `RouteCalendar`. |
| Payment | PayPal subscriptions (`billing.ts`), with no one-time order. Bank transfer (`transfers.ts`, 0018) with admin approval. |
| VOA audio | `/api/listening/audio` already proxies VOA MP3s, allowing only `voa-audio.voanews.eu`. |

### Gaps

- No tables for exam items, attempts, answers or source records.
- No PayPal one-time order (needed for the US$5 unlock).
- No admin screen to review items.
- Certificate issuing is closed.

### Risk found in the current app

The mock exams (`/mock-exam`: IELTS Academic, IELTS General, TOEFL iBT, B2 First) and the placement items live in `src/data`. Their answers therefore ship to the browser. That is acceptable for practice. It is **not** acceptable for a paid final exam, whose keys must live in D1 and be scored in the Worker.

The existing VOA listening clips use VOA audio, but their questions were written by EnglishCamp. They are not exam items.

## 3. Licence report

| Class | Rows | Meaning | Sources |
|---|---|---|---|
| A — public domain | 27 | Copy into the platform, credit VOA | VOA Learning English: Let's Learn English 1 & 2, lesson and review quizzes, article quizzes, Word of the Day quizzes, podcast. VOA News (VOA-produced only). |
| B — open licence | 2 | Copy under the licence | Tatoeba (CC BY 2.0 FR text; audio licences vary, so text only). State Department American English is **pending**: its own copyright page was not opened, so treat it as C for now. |
| C — link only | 19 | Methodology and "practise more" links | Cambridge (website terms: personal, non-commercial use; no scraping or storing). LanguageCert (© all rights reserved). Trinity, telc (all rights reserved), Pearson, British Council, EF SET, Test-English (copying forbidden, links allowed), Exam English, Flo-Joe, EngExam, Write & Improve. Skills for English and English Practice Test were not verified. |
| D — needs permission | 3 | Reference only | CEFR scales, Companion Volume, illustrative tasks. |

Rules that follow from the terms:

- **VOA:** only material produced by VOA is public domain.
  - Skip any article, audio or image credited to AP, AFP, Reuters or any other outlet.
  - From 2025 onward, also check every byline. VOA ended its wire contracts in 2025, and an outside news feed was offered to VOA free of charge in 2026; anything not produced by VOA is excluded.
- An archived 2009 VOA notice asked users not to edit VOA material. The current terms do not say this.
  - Derived items (gap fill, shortened dictation) will be labelled "adapted from VOA" with the original URL.
- **Tatoeba:**
  - Every sentence used must keep its author name and a link to the licence.
  - Sentences have no CEFR label, so they need a documented level rule.

## 4. Coverage matrix

Legend:
- ✅ = source-native items exist (VOA quizzes).
- 🔧 = derived items only (gap fill, dictation, ordering, from VOA text or audio).
- ✍️ = prompt source for writing/speaking.
- ⚠️ = thin.
- ❌ = none found.

Levels are **EnglishCamp estimates**, based on VOA's own labels: Let's Learn English 1 = beginners, Let's Learn English 2 = intermediate, then the Learning English articles and VOA News.

| Level | Reading | Listening | Grammar | Vocabulary | Writing | Speaking |
|---|---|---|---|---|---|---|
| A1 | 🔧 lesson texts | ✅ LLE1 lesson and review quizzes | 🔧 from LLE1 conversations; VOA lists each lesson's grammar focus | 🔧 | ✍️ LLE1 lesson plans | ✍️ LLE1 lesson plans |
| A2 | 🔧 | ✅ LLE1 reviews 20–34 | 🔧 (should/ought to, past, comparatives…) | 🔧 | ✍️ | ✍️ |
| B1 | ✅ article quizzes ⚠️ | ✅ LLE2 quizzes; 🔧 podcast dictation | 🔧 (present perfect, two-word verbs, used to/would, indirect questions, adverb clauses…) | ✅ Word of the Day quizzes | ✍️ LLE2 lesson plans | ✍️ LLE2 lesson plans |
| B2 | ✅ article quizzes ⚠️ | 🔧 podcast/news audio | 🔧 | ✅ ⚠️ | ⚠️ neutral task frame + VOA topic | ⚠️ same |
| C1 | 🔧 VOA News ⚠️ | 🔧 VOA News audio ⚠️ | 🔧 ⚠️ | 🔧 ⚠️ | ⚠️ neutral frame | ⚠️ neutral frame |
| C2 | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

**Counts today:**
- items keyed: 0;
- complete exams: 0;
- linked-only providers: 19.

Stage 3 will count the questions in each VOA quiz and record their keys.

## 5. Risks

1. **VOA's future.**
   - USAGM cuts and court cases continued through 2026.
   - The Learning English podcast list shows episodes to February 2026; publishing since then is not confirmed.
   - Recommendation: keep our own copy of every VOA text and audio file we use (public domain allows it), not only a link.
2. **Answer keys:** VOA quiz keys need a manual browser pass, and each key needs your check before publishing.
3. **Scoring cost:** writing and speaking use OpenAI (`gpt-audio-1.5` by default for both). The cost per US$5 exam must be estimated in stage 2.
4. **No standard setting:** the certificate cannot claim an official CEFR level. Wording as in the prompt (§8).

## 6. Decisions needed from Yahia

1. Approve **VOA + Tatoeba** as the only sources copied into the platform.
2. **C2:**
   - (a) do not offer a C2 final exam for now; or
   - (b) offer C2 as link-only (external official exams).
3. **VOA copies:** store copies of the texts and audio we use (recommended), or only link to VOA.
4. **Council of Europe:** do you want to ask the CoE for permission to show CEFR descriptors? (Optional; not needed to start.)
5. Accept that **answer keys are collected in stage 3** by answering each VOA quiz in the browser, then reviewed by you.

Next, after your answers: **stage 2**. That means the exam structure per level (sections, item types, counts, timing, listening plays, writing and speaking tasks), the provisional pass rule and the cost estimate.
