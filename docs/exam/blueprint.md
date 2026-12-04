# End-of-programme exam: blueprint for A1, A2 and B1

Each paper follows the **published format** of an official exam at the same level: parts, task types, number of questions and timing. Every text, recording and question is **original EnglishCamp writing**; nothing is copied from the providers. B2, C1 and C2 are shown as "coming soon".

The papers live in `cloudflare/exams/`, which is bundled only into the Worker, so keys and listening scripts never reach the browser. A test checks this. Every paper is a **draft** until Yahia approves it in the admin.

| Level | Model (format only) | Format source |
|---|---|---|
| A1 | LanguageCert International ESOL A1 Preliminary | languagecert.org, A1 Preliminary exam page and qualification overview |
| A2 | Cambridge English A2 Key | cambridgeenglish.org, A2 Key exam format |
| B1 | Cambridge English B1 Preliminary | cambridgeenglish.org, B1 Preliminary exam format |

## A1 — 52 marked questions + 2 writing + 4 speaking

| Section | Time | Parts (questions) |
|---|---|---|
| Listening | about 20 min, each recording twice | 1: 7 short statements, choose the details · 2: 7 utterances, choose the reply · 3: 6 short conversations, multiple choice · 4: 1 conversation, complete a form (6) |
| Reading | 50 min (Reading + Writing = 1 h 20 together) | 1: 6 gapped short texts · 2: email with 5 gaps, 6 words (1 extra) · 3: 4 texts on one topic, 7 "which text" questions · 4: 9 notices, 8 sentences (1 notice extra) |
| Writing | 30 min | 1: four sentences (~30 words) · 2: short message with two points |
| Speaking | about 9 min | 1: about you · 2: situations · 3: information from a poster · 4: short talk |

## A2 — 55 marked questions + 2 writing + 2 speaking

| Section | Time | Parts (questions) |
|---|---|---|
| Reading | 40 min (Reading + Writing = 60 min) | 1: 6 short texts · 2: 3 texts, 7 matching · 3: article, 5 multiple choice · 4: multiple-choice cloze, 6 (vocabulary) · 5: open cloze, 6 (grammar) |
| Writing | 20 min | 6: email, 25+ words, 3 points · 7: story from three described scenes, 35+ words |
| Listening | 25 min, each recording twice | 1: 5 short dialogues · 2: notes with 5 gaps · 3: conversation, 5 multiple choice · 4: 5 short recordings (gist) · 5: matching, 5 of 8 |
| Speaking | about 10 min | 1: interview · 2: discussion of five ideas + follow-up |

## B1 — 57 marked questions + 2 writing (one is a choice) + 4 speaking

| Section | Time | Parts (questions) |
|---|---|---|
| Reading | 45 min | 1: 5 short texts · 2: 5 people, 8 courses · 3: article, 5 four-option questions · 4: 5 missing sentences from 8 · 5: multiple-choice cloze, 6 (vocabulary) · 6: open cloze, 6 (grammar) |
| Writing | 45 min | 1: email reply with three notes (~100 words) · 2: article **or** story (~100 words) |
| Listening | 25 min, each recording twice | 1: 7 short recordings · 2: 6 dialogues (opinion) · 3: radio talk, 6 gaps · 4: interview, 6 multiple choice |
| Speaking | about 12 min | 1: interview · 2: long turn (described scene) · 3: choosing between five ideas · 4: discussion |

## Adaptations for an online exam (stated, not hidden)

- **Pictures:** picture options become written options. The A2 picture story uses three described scenes.
- **Speaking:** the paired and examiner tasks are answered alone, as recordings. The examiner's questions appear on screen.
- **Listening time:** there is no answer-transfer time, so listening is 25 minutes instead of 30.
- **Listening audio:** generated with a neural voice from the scripts in the papers. It is labelled as a computer voice, not a real recording.
- **Grammar and vocabulary:** reported separately. They come from the cloze parts (A2 parts 4–5, B1 parts 5–6, A1 reading part 1).

## Still to decide (stage 2)

- **Pass rule:** provisional, needs Yahia's approval. LanguageCert A1 uses 50% overall; Cambridge reports a scale score. Proposal: overall 60% and no skill below 40%, configurable in the admin.
- **Writing and speaking:** automatic scores are provisional; Yahia can confirm or change them before a certificate is issued.
