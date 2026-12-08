import type { ExamPaper } from './types';

/**
 * C2 end-of-programme exam, form 1.
 * Format follows Cambridge English C2 Proficiency (Reading and Use of English: 1 hour 30 minutes, 7 parts,
 * 53 questions; Writing: 1 hour 30 minutes, a compulsory essay summarising and evaluating two texts and one task
 * chosen from three; Listening: about 40 minutes, 4 parts, 30 questions, heard twice; Speaking: 3 parts, about
 * 16 minutes). Paper weights follow the official exam: Reading and Use of English 40%, the other papers 20% each.
 * In Listening Part 1 the extracts are played as one recording, and the two tasks of Part 4 are shown as two
 * parts. The paired speaking tasks are answered alone. All texts, recordings and questions are original
 * EnglishCamp material.
 */
const L = 'ABCDEFGH';
const mc = (id: string, prompt: string, options: string[], answer: number, explanation: string) =>
  ({ id, kind: 'choice' as const, skill: 'reading' as const, prompt, choices: options.map((text, i) => ({ id: L[i], text })), answer: L[answer], explanation });
const ue = (id: string, skill: 'grammar' | 'vocabulary', prompt: string, options: string[], answer: number, explanation: string) => ({ ...mc(id, prompt, options, answer, explanation), skill });
const gap = (id: string, skill: 'grammar' | 'vocabulary' | 'listening', prompt: string, answers: string[], explanation: string) => ({ id, kind: 'gap' as const, skill, prompt, answers, explanation });
const lc = (id: string, prompt: string, options: string[], answer: number, explanation: string) => ({ ...mc(id, prompt, options, answer, explanation), skill: 'listening' as const });
/** The five speakers of Listening Part 4, heard for both tasks. */
const TURNS = [
  { speaker: 'Speaker 1', text: 'I took up the cello at forty-five, which everyone assured me was far too late. They were partly right — my fingers will never be as quick as a child’s. What I hadn’t bargained for was how humbling it would be to be a beginner again after decades of being the expert in the room. That, more than any technique, is what the instrument has taught me.' },
  { speaker: 'Speaker 2', text: 'My grandmother was a weaver, and when she died I found her loom in the attic. I suppose I started out of a sense of duty, to keep her craft alive. The surprise was how sociable it turned out to be: I now belong to a group that meets every Thursday, and some of my closest friendships began over a tangled thread.' },
  { speaker: 'Speaker 3', text: 'I’d always told myself I had no talent for drawing, but a doctor suggested I find something calming after a difficult year, so I signed up for a life-drawing class. What struck me was that drawing is mostly about looking — I’d spent my whole life glancing at things without ever really seeing them.' },
  { speaker: 'Speaker 4', text: 'I’m a software engineer, and I wanted something I couldn’t undo with a keyboard shortcut. Pottery fitted the bill. The hardest lesson was accepting failure: half of what I make collapses on the wheel or cracks in the kiln, and there’s no going back. Oddly, it’s made me far less of a perfectionist at work.' },
  { speaker: 'Speaker 5', text: 'I began learning calligraphy because I’d seen it in a museum and wanted to understand how such beauty was possible. Years later, what I value most is the patience it demands. You cannot rush a stroke. In a world that rewards speed, an hour of deliberate slowness has become essential to me.' },
];
const match = (id: string, skill: 'reading' | 'listening', prompt: string, answer: string, explanation: string) => ({ id, kind: 'choice' as const, skill, prompt, answer, explanation });

export const C2_PAPER: ExamPaper = {
  id: 'c2-form-1',
  level: 'C2',
  version: 1,
  title: 'C2 end-of-programme exam',
  modelledOn: { exam: 'Cambridge English C2 Proficiency', formatSource: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/proficiency/format/' },
  sections: [
    {
      id: 'reading', title: 'Reading and Use of English', minutes: 90, weight: 40,
      parts: [
        {
          id: 'c2-r1', section: 'reading', title: 'Part 1',
          instructions: 'For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.',
          texts: [{ id: 'c2-r1-text', label: 'The archive of lost sounds', body: 'Few people give a second thought to the noises that (1) their daily lives: the clatter of a typewriter, the dial tone of an old telephone, the particular creak of a wooden staircase. Yet as technology moves on, such sounds disappear almost without (2). A small group of enthusiasts has set out to record them before they are lost for good, and their online archive has (3) a surprisingly large following.\n\nVisitors describe listening to the recordings as a curiously moving experience. A sound can (4) memories with an immediacy that photographs rarely match, and many write to say that a forgotten noise brought a childhood home (5) back to life. The founders are (6) to stress that their aim is not nostalgia for its own sake. Sound, they argue, is a historical (7) in its own right, and future historians will be (8) the poorer if it is not preserved.' }],
          items: [
            ue('c2-r1-1', 'vocabulary', 'Gap (1)', ['accompany', 'attend', 'escort', 'follow'], 0, 'Noises that accompany our daily lives: go with them.'),
            ue('c2-r1-2', 'vocabulary', 'Gap (2)', ['trace', 'track', 'mark', 'sign'], 0, 'Disappear without trace is the fixed phrase.'),
            ue('c2-r1-3', 'vocabulary', 'Gap (3)', ['attracted', 'invited', 'pulled', 'fetched'], 0, 'Attract a following.'),
            ue('c2-r1-4', 'vocabulary', 'Gap (4)', ['evoke', 'invoke', 'convoke', 'revoke'], 0, 'Evoke memories = bring them to mind.'),
            ue('c2-r1-5', 'vocabulary', 'Gap (5)', ['vividly', 'brightly', 'sharply', 'keenly'], 0, 'Brought vividly back to life.'),
            ue('c2-r1-6', 'vocabulary', 'Gap (6)', ['keen', 'avid', 'fond', 'prone'], 0, 'Be keen to stress = want to make clear; avid and fond do not take to + verb, prone to suggests a bad tendency.'),
            ue('c2-r1-7', 'vocabulary', 'Gap (7)', ['record', 'register', 'entry', 'file'], 0, 'A historical record in its own right.'),
            ue('c2-r1-8', 'vocabulary', 'Gap (8)', ['all', 'much', 'far', 'so'], 0, 'All the poorer = poorer as a result.'),
          ],
        },
        {
          id: 'c2-r2', section: 'reading', title: 'Part 2',
          instructions: 'For questions 9–16, read the text below and think of the word which best fits each gap. Use only one word in each gap.',
          texts: [{ id: 'c2-r2-text', label: 'In praise of the second draft', body: 'Ask any experienced writer about the secret of good prose and you are (1) likely to hear about inspiration as about revision. The first draft, as one novelist put it, is simply the writer telling (2) the story. Only in the second and subsequent drafts does the real work begin.\n\nThis is (3) beginners often find hardest to accept. Having struggled to produce a few pages, they are understandably reluctant to cut them, (4) though the text would be stronger without them. Yet the willingness to discard work is, (5) all accounts, one of the clearest signs of a mature writer.\n\nNone of this is to suggest that revision is a purely mechanical process. On the (6), it often involves rethinking the very purpose of a piece. A writer may discover, as late (7) halfway through a second draft, that the story they thought they were telling is not the one that interests them most. Far (8) being a failure, such a discovery is usually the moment a piece comes alive.' }],
          items: [
            gap('c2-r2-1', 'grammar', 'Gap (1)', ['as'], 'As likely to hear about X as about Y.'),
            gap('c2-r2-2', 'grammar', 'Gap (2)', ['themselves', 'himself', 'herself'], 'The writer telling themselves the story.'),
            gap('c2-r2-3', 'grammar', 'Gap (3)', ['what'], 'This is what beginners find hardest to accept.'),
            gap('c2-r2-4', 'grammar', 'Gap (4)', ['even'], 'Even though.'),
            gap('c2-r2-5', 'grammar', 'Gap (5)', ['by'], 'By all accounts = according to what people say.'),
            gap('c2-r2-6', 'grammar', 'Gap (6)', ['contrary'], 'On the contrary.'),
            gap('c2-r2-7', 'grammar', 'Gap (7)', ['as'], 'As late as halfway through: as … as.'),
            gap('c2-r2-8', 'grammar', 'Gap (8)', ['from'], 'Far from being a failure.'),
          ],
        },
        {
          id: 'c2-r3', section: 'reading', title: 'Part 3',
          instructions: 'For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in each gap.',
          texts: [
            { id: 'c2-r3-text', label: 'The appeal of the unfinished', body: 'There is something (1) satisfying about a task left half done. Psychologists have long observed that unfinished activities linger in the mind with a curious (2), demanding our attention long after we have moved on. This tendency has obvious (3) for productivity: a writer who stops mid-sentence often finds it easier to resume the next morning.\n\nCritics, however, point to the (4) of living with too many open loops. A mind crowded with incomplete tasks can become (5) and anxious, and the habit may lead to chronic (6). The key, it seems, lies in a (7) balance: leaving a single thread loose can be a powerful motivator, while leaving dozens is merely (8).' },
            { id: 'c2-r3-words', label: 'Words in capitals', body: '(1) PERVERSE · (2) PERSIST · (3) IMPLY · (4) ADVANTAGE · (5) FOCUS · (6) PROCRASTINATE · (7) DELICACY · (8) ORGANISE' },
          ],
          items: [
            gap('c2-r3-1', 'vocabulary', 'PERVERSE', ['perversely'], 'An adverb before satisfying: perversely.'),
            gap('c2-r3-2', 'vocabulary', 'PERSIST', ['persistence'], 'With a curious persistence: noun.'),
            gap('c2-r3-3', 'vocabulary', 'IMPLY', ['implications'], 'Obvious implications for productivity.'),
            gap('c2-r3-4', 'vocabulary', 'ADVANTAGE', ['disadvantages', 'disadvantage'], 'Critics point to the disadvantages.'),
            gap('c2-r3-5', 'vocabulary', 'FOCUS', ['unfocused', 'unfocussed'], 'Become unfocused and anxious.'),
            gap('c2-r3-6', 'vocabulary', 'PROCRASTINATE', ['procrastination'], 'Chronic procrastination: noun.'),
            gap('c2-r3-7', 'vocabulary', 'DELICACY', ['delicate'], 'A delicate balance: adjective.'),
            gap('c2-r3-8', 'vocabulary', 'ORGANISE', ['disorganised', 'disorganized'], 'Leaving dozens of loose threads is merely disorganised.'),
          ],
        },
        {
          id: 'c2-r4', section: 'reading', title: 'Part 4',
          instructions: 'For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between three and eight words, including the word given.',
          items: [
            gap('c2-r4-1', 'grammar', 'I had no intention of offending anyone with my remarks.\nMEANT\nI never ______ anyone with my remarks.', ['meant to offend'], 'Mean to do = intend to do.'),
            gap('c2-r4-2', 'vocabulary', 'The rumours about the company were completely untrue.\nBASIS\nThere was ______ the rumours about the company.', ['no basis for', 'absolutely no basis for', 'no basis whatsoever for', 'no basis at all for'], 'There is no basis for = it is untrue.'),
            gap('c2-r4-3', 'grammar', 'As soon as the minister arrived, the protest began.\nSOONER\nNo ______ than the protest began.', ['sooner had the minister arrived'], 'No sooner had… than: inversion.'),
            gap('c2-r4-4', 'vocabulary', 'She found it impossible to stop laughing.\nHELP\nShe ______ laughing.', ['could not help', 'couldn’t help', 'couldn\'t help'], 'Can’t help + -ing = be unable to stop.'),
            gap('c2-r4-5', 'vocabulary', 'People say that the painting is worth millions.\nREPUTED\nThe painting ______ millions.', ['is reputed to be worth'], 'Be reputed to be = people say it is.'),
            gap('c2-r4-6', 'grammar', 'If you need any help, just call me.\nSHOULD\nShould ______, just call me.', ['you need any help', 'you need help', 'you require any help'], 'Inverted first conditional: Should you need…'),
          ],
        },
        {
          id: 'c2-r5', section: 'reading', title: 'Part 5',
          instructions: 'You are going to read an extract from an essay about expertise. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.',
          texts: [{ id: 'c2-r5-text', label: 'The trouble with experts', body: 'It has become fashionable to announce the death of expertise. Every week brings a fresh lament that the public no longer trusts specialists, that a confident voice on social media carries as much weight as a lifetime of study. There is truth in this, but the diagnosis is usually too convenient for those making it. Experts are rarely asked whether they themselves bear some responsibility for the loss of faith.\n\nConsider the way specialist knowledge is communicated. Too often it arrives in one of two forms: as a set of instructions to be obeyed, or as a cloud of qualifications so dense that no conclusion can be drawn from it at all. Neither invites the listener into the reasoning. The first treats the public as children; the second as an audience for a performance of caution. It is hardly surprising that people turn instead to voices that speak plainly, even when those voices are wrong.\n\nThere is also the matter of humility, a word experts use more often than they practise it. Specialists are, by definition, people who know a great deal about a narrow field. The danger arises when that authority is carried, unexamined, into neighbouring fields where the expert is no wiser than an interested amateur. The economist who pronounces on epidemiology, or the physician who offers confident views on education, may do more damage to public trust than any anonymous critic, precisely because their credentials lend borrowed weight to opinions they have not earned.\n\nNone of this means that expertise is a fiction, or that every view deserves equal respect. A society that cannot distinguish between a structural engineer and someone who has read about bridges is in real trouble. But the remedy is not to demand deference. It is to make the grounds of expertise visible: to show how a conclusion was reached, what evidence would change it, and where the limits of knowledge lie.\n\nThis is harder than it sounds. Explaining uncertainty without appearing indecisive requires a skill that few specialists are trained in, and the incentives of public life reward the confident soundbite over the careful explanation. Yet the alternative — a continuing contest between experts who will not explain and critics who will not listen — benefits no one. Trust, once lost, is not restored by insisting on it, but by earning it again, one honest explanation at a time.' }],
          items: [
            mc('c2-r5-1', 'In the first paragraph, the writer suggests that complaints about the “death of expertise”', ['are entirely unjustified.', 'overlook the part experts may have played.', 'come mainly from social media users.', 'have been exaggerated by the public.'], 1, 'Experts are rarely asked whether they bear some responsibility.'),
            mc('c2-r5-2', 'What criticism does the writer make of how experts communicate?', ['They use too many technical terms.', 'They fail to involve the public in their reasoning.', 'They speak too plainly.', 'They refuse to give instructions.'], 1, '“Neither invites the listener into the reasoning.”'),
            mc('c2-r5-3', 'The phrase “a performance of caution” suggests that some experts', ['are genuinely uncertain.', 'appear careful without being helpful.', 'enjoy public speaking.', 'avoid speaking in public.'], 1, 'So many qualifications that no conclusion can be drawn: caution as display rather than help.'),
            mc('c2-r5-4', 'According to the writer, why might experts who speak outside their field be especially harmful?', ['Their mistakes are more frequent.', 'Their qualifications make unfounded views seem credible.', 'They are less humble than amateurs.', 'They usually contradict other experts.'], 1, 'Their credentials lend borrowed weight to opinions they have not earned.'),
            mc('c2-r5-5', 'What does the writer propose in the fourth paragraph?', ['Every opinion should be treated equally.', 'The public should defer to specialists.', 'Experts should explain how and how firmly they know what they know.', 'Engineers should be given more authority.'], 2, 'Make the grounds visible: how a conclusion was reached, what would change it, the limits.'),
            mc('c2-r5-6', 'In the final paragraph, the writer acknowledges that', ['public life discourages careful explanation.', 'trust can never be restored.', 'experts are well trained in explaining uncertainty.', 'critics are usually right.'], 0, 'The incentives of public life reward the confident soundbite.'),
          ],
        },
        {
          id: 'c2-r6', section: 'reading', title: 'Part 6',
          instructions: 'You are going to read an extract from a travel memoir. Seven paragraphs have been removed from the extract. Choose from the paragraphs A–H the one which fits each gap (37–43). There is one extra paragraph which you do not need to use.',
          texts: [
            { id: 'c2-r6-text', label: 'The slow road south', body: 'I had planned the journey with the thoroughness of someone who does not quite trust herself: every bus, every guesthouse, every stop between Tangier and the edge of the Sahara marked on a map that I kept folded in a plastic sleeve.\n\n(1)\n\nIt was the driver who suggested I abandon the timetable. We had stopped for tea at a roadside café, and he watched me consult my map with undisguised amusement.\n\n(2)\n\nI did not take his advice that day, but the remark stayed with me. Two towns later, when a landslide closed the road ahead, I found myself with no choice.\n\n(3)\n\nThe family who took me in had little in common with me except, it turned out, a love of terrible jokes. By the second evening I had learnt enough Darija to tell one badly, which delighted the children far more than any joke told well.\n\n(4)\n\nWhen the road finally reopened, I was surprised to feel reluctant to leave. The map, still in its plastic sleeve, now seemed less like a guide than a record of a journey I had decided not to take.\n\n(5)\n\nThe desert, when I reached it at last, was everything the guidebooks had promised and something they had not. Nothing had prepared me for its silence — not an absence of sound, exactly, but a quality of attention that seemed to slow my own thoughts.\n\n(6)\n\nI have travelled a great deal since then, and I still make plans. But I hold them more loosely now, and I have learnt to treat a closed road less as an obstacle than as an invitation.\n\n(7)\n\nPerhaps that is the real lesson of the slow road south: that the journeys we remember are rarely the ones we planned.' },
            { id: 'c2-r6-options', label: 'Paragraphs', body: 'A — “You have planned the road,” he said, “but not the journey.” Then he paid for my tea and refused to let me argue.\nB — For the first week, everything went exactly as intended, which is to say that nothing of any interest happened at all.\nC — I spent four days in a village whose name I had not even noticed on my map, waiting for the bulldozers to clear the rocks.\nD — I folded it away and did not open it again until I was home, when I found it hard to believe I had ever relied on it so completely.\nE — That silence taught me more than any guidebook: how to listen, to the desert and, later, to other people.\nF — Some of those invitations have led nowhere; others have led to friendships that have lasted twenty years.\nG — Their grandmother, who spoke no French and only a little of my Arabic, taught me to bake bread in a clay oven before dawn.\nH — The guesthouse in Ouarzazate had cancelled my booking, so I slept on the bus.' },
          ],
          options: 'ABCDEFGH'.split('').map(id => ({ id, text: id })),
          items: [
            match('c2-r6-1', 'reading', 'Gap (1)', 'B', 'The careful plan worked, but nothing interesting happened — before the driver’s suggestion.'),
            match('c2-r6-2', 'reading', 'Gap (2)', 'A', 'The driver’s remark, which “stayed with me”.'),
            match('c2-r6-3', 'reading', 'Gap (3)', 'C', 'The landslide leaves her in a village for four days.'),
            match('c2-r6-4', 'reading', 'Gap (4)', 'G', 'More about life with the family, before the road reopens.'),
            match('c2-r6-5', 'reading', 'Gap (5)', 'D', 'She folds the map away — following the comment about the map as a record.'),
            match('c2-r6-6', 'reading', 'Gap (6)', 'E', '“That silence” refers back to the desert’s silence.'),
            match('c2-r6-7', 'reading', 'Gap (7)', 'F', '“Some of those invitations” refers back to closed roads as invitations.'),
          ],
        },
        {
          id: 'c2-r7', section: 'reading', title: 'Part 7',
          instructions: 'You are going to read four reviews of a book about the history of maps. For questions 44–53, choose from the reviews (A–D). The reviews may be chosen more than once.',
          texts: [
            { id: 'A', label: 'Review A', body: 'This is a handsome book, generously illustrated and clearly the product of years of research. The early chapters on medieval world maps are its strongest, combining scholarship with a genuine sense of wonder. My reservation concerns the final section on digital mapping, which reads as though it had been added in haste and offers little that a reader could not find in a newspaper.' },
            { id: 'B', label: 'Review B', body: 'The author’s central claim — that every map is an argument rather than a neutral picture — is hardly new, but it is argued here with unusual clarity. What lifts the book above others on the subject is its attention to the people who made maps, many of whom have been forgotten. I would have liked fewer illustrations and more of these human stories.' },
            { id: 'C', label: 'Review C', body: 'Readers expecting a straightforward history will be surprised: the book is organised by theme rather than by period, which occasionally makes it hard to follow. The prose is lively, though at times the author’s enthusiasm runs ahead of the evidence. The chapter on digital maps is, for me, the most original part of the book, raising questions about privacy that few historians have addressed.' },
            { id: 'D', label: 'Review D', body: 'There is a great deal to admire here, but the book tries to cover too much. In under four hundred pages it moves from Babylonian clay tablets to satellite navigation, and some periods inevitably receive only a paragraph. The illustrations are superb, however, and would justify the price on their own. Specialists will find little new; general readers will find a great deal to enjoy.' },
          ],
          options: [{ id: 'A', text: 'Review A' }, { id: 'B', text: 'Review B' }, { id: 'C', text: 'Review C' }, { id: 'D', text: 'Review D' }],
          items: [
            match('c2-r7-1', 'reading', 'Which reviewer considers the section on digital maps the weakest?', 'A', 'A: the final section “reads as though it had been added in haste”.'),
            match('c2-r7-2', 'reading', 'Which reviewer finds the book’s structure confusing at times?', 'C', 'Organised by theme, which occasionally makes it hard to follow.'),
            match('c2-r7-3', 'reading', 'Which reviewer says the book’s main idea is not original?', 'B', 'The central claim “is hardly new”.'),
            match('c2-r7-4', 'reading', 'Which reviewer believes the illustrations alone make the book worth buying?', 'D', 'The illustrations “would justify the price on their own”.'),
            match('c2-r7-5', 'reading', 'Which reviewer praises the book’s treatment of mapmakers themselves?', 'B', 'Attention to the people who made maps.'),
            match('c2-r7-6', 'reading', 'Which reviewer thinks the author sometimes makes claims the evidence does not support?', 'C', 'Enthusiasm runs ahead of the evidence.'),
            match('c2-r7-7', 'reading', 'Which reviewer feels the book attempts too wide a range?', 'D', 'It tries to cover too much.'),
            match('c2-r7-8', 'reading', 'Which reviewer singles out the chapters on medieval maps for praise?', 'A', 'The early chapters on medieval world maps are its strongest.'),
            match('c2-r7-9', 'reading', 'Which reviewer finds the discussion of digital maps the most original part?', 'C', 'The chapter on digital maps is the most original part.'),
            match('c2-r7-10', 'reading', 'Which reviewer would have preferred fewer pictures?', 'B', 'Fewer illustrations and more human stories.'),
          ],
        },
      ],
    },
    {
      id: 'writing', title: 'Writing', minutes: 90, weight: 20,
      parts: [
        {
          id: 'c2-w1', section: 'writing', title: 'Part 1',
          instructions: 'Read the two texts below. Write an essay summarising and evaluating the key points from both texts. Use your own words throughout as far as possible, and include your own ideas in your answer. Write your answer in 240–280 words.',
          texts: [
            { id: 'c2-w1-t1', label: 'Text 1 — The case for tourist taxes', body: 'Popular destinations are paying a heavy price for their success. Residents are priced out of city centres as homes become holiday rentals, while streets, beaches and transport struggle under the weight of visitors. A modest tax on each night’s stay would ensure that tourists contribute to the services they use. The money could fund housing for local families and the maintenance of historic sites, turning a source of resentment into a shared investment.' },
            { id: 'c2-w1-t2', label: 'Text 2 — A tax on the wrong people', body: 'Tourist taxes are politically attractive because visitors do not vote. Yet the evidence that they reduce overcrowding is weak: a few euros a night rarely changes anyone’s plans. Worse, the revenue frequently disappears into general budgets rather than reaching the neighbourhoods most affected. If cities are serious about the problem, they should regulate short-term rentals and spread visitors more evenly through the year, rather than simply charging them more.' },
          ],
          items: [{ id: 'c2-w1', kind: 'writing', skill: 'writing', prompt: 'Write your essay summarising and evaluating the key points of both texts.', points: ['Summarise the key points of each text in your own words.', 'Evaluate the arguments: which are stronger, and why?', 'Include your own ideas.'], minWords: 240, maxWords: 280, marks: 20 }],
        },
        {
          id: 'c2-w2', section: 'writing', title: 'Part 2', chooseOne: true,
          instructions: 'Write an answer to ONE of the questions in this part. Write your answer in 280–320 words in an appropriate style.',
          items: [
            { id: 'c2-w2-article', kind: 'writing', skill: 'writing', prompt: 'A cultural magazine has invited readers to submit articles with the title “The object that tells my family’s story”. Write an article describing an object that has been passed down in your family, explaining what it reveals about your family’s history and reflecting on why such objects matter.', points: ['Describe the object vividly.', 'Explain what it reveals about your family’s history.', 'Reflect on why such objects matter.'], minWords: 280, maxWords: 320, marks: 20 },
            { id: 'c2-w2-report', kind: 'writing', skill: 'writing', prompt: 'You work for an organisation that runs cultural exchange programmes for young people. Your manager has asked you to write a report evaluating last year’s programme, identifying what worked well and what did not, and recommending changes for next year.', points: ['Evaluate last year’s programme.', 'Identify strengths and weaknesses with evidence.', 'Recommend specific changes; use headings.'], minWords: 280, maxWords: 320, marks: 20 },
            { id: 'c2-w2-review', kind: 'writing', skill: 'writing', prompt: 'An international website publishes reviews of museums and exhibitions. Write a review of an exhibition or museum you have visited, assessing how successfully it brought its subject to life and whether it would appeal to visitors with no previous interest in the subject.', points: ['Describe the exhibition or museum.', 'Assess how well it brought its subject to life.', 'Consider its appeal to non-specialist visitors.'], minWords: 280, maxWords: 320, marks: 20 },
          ],
        },
      ],
    },
    {
      id: 'listening', title: 'Listening', minutes: 40, weight: 20,
      parts: [
        {
          id: 'c2-l1', section: 'listening', title: 'Part 1', plays: 2,
          instructions: 'You will hear three different extracts. For questions 1–6, choose the answer (A, B or C) which fits best according to what you hear. There are two questions for each extract.',
          recordings: [{ id: 'c2-l1', turns: [
            { speaker: 'Narrator', text: 'Extract one. You hear part of a radio discussion about a new biography.' },
            { speaker: 'Woman', text: 'What I admired was the author’s refusal to tidy her subject up. Most biographers of artists can’t resist turning a messy life into a neat story of genius overcoming obstacles. Here, the contradictions are left standing.' },
            { speaker: 'Man', text: 'Which is admirable in principle, but there were moments when I longed for a little more interpretation. You can only be handed so many unresolved facts before you start to wonder what the author actually thinks.' },
            { speaker: 'Narrator', text: 'Extract two. You hear an economist talking about working from home.' },
            { speaker: 'Economist', text: 'The early data suggested productivity rose when people worked from home, and that became the headline. What got less attention was who was being measured. Experienced staff, with established networks, did well. Newer employees, who learn largely by observing colleagues, fared noticeably worse — and that cost may not show up in the figures for years.' },
            { speaker: 'Narrator', text: 'Extract three. You hear two colleagues discussing a conference.' },
            { speaker: 'Man', text: 'I came away more convinced than ever that these events are about the conversations in the corridor rather than the talks.' },
            { speaker: 'Woman', text: 'I’d have agreed with you last year. This time, though, the keynote actually changed how I think about our project. I’ve already rewritten the proposal on the strength of it.' },
          ] }],
          items: [
            lc('c2-l1-1', 'Extract 1 — What does the woman admire about the biography?', ['its clear account of the artist’s genius', 'its unwillingness to simplify a complex life', 'its strong interpretation of the facts'], 1, 'The author refuses to tidy her subject up; contradictions are left standing.'),
            lc('c2-l1-2', 'Extract 1 — What reservation does the man have?', ['The author’s own view is not clear enough.', 'The book is too long.', 'The facts are inaccurate.'], 0, 'He longed for more interpretation: what the author actually thinks.'),
            lc('c2-l1-3', 'Extract 2 — What point does the economist make?', ['Working from home lowers productivity overall.', 'Early studies overlooked differences between groups of workers.', 'Newer employees prefer working from home.'], 1, 'Experienced staff did well, newer staff fared worse.'),
            lc('c2-l1-4', 'Extract 2 — Why might the cost to newer employees be hidden?', ['It will only become visible over time.', 'They do not report problems.', 'Their work is not measured.'], 0, 'It may not show up in the figures for years.'),
            lc('c2-l1-5', 'Extract 3 — What is the man’s view of conferences?', ['The talks are their main value.', 'Informal conversations matter most.', 'They are a waste of time.'], 1, 'They are about conversations in the corridor rather than the talks.'),
            lc('c2-l1-6', 'Extract 3 — How does the woman respond?', ['She agrees completely.', 'She says this conference was an exception.', 'She found the corridor conversations useless.'], 1, 'Last year she would have agreed, but this keynote changed her thinking.'),
          ],
        },
        {
          id: 'c2-l2', section: 'listening', title: 'Part 2', plays: 2,
          instructions: 'You will hear a historian called Samia Ouazzani talking about the history of public clocks. For questions 7–15, complete the sentences with a word or short phrase.',
          recordings: [{ id: 'c2-l2', turns: [{ speaker: 'Samia', text: 'When we think of the history of timekeeping, we usually think of inventions — the pendulum, the spring, the quartz crystal. My own research looks instead at how public clocks changed the way communities organised themselves. Before the arrival of the railways, each town kept its own local time, set by the position of the sun at noon, so a clock in one town might differ from its neighbour by several minutes. That was perfectly acceptable until trains began running to timetables. The confusion led to the adoption of what was called railway time, and eventually to the time zones we use today. What interests me most is the resistance this provoked. In some towns, clocks were fitted with two minute hands, one showing local time and one showing railway time. People were reluctant to let go of the idea that time belonged to their own place. I first became interested in this subject through a diary I found in a second-hand bookshop, written by a stationmaster in the 1850s. He complained constantly that passengers arrived late because they trusted the church clock rather than his. Public clocks were also symbols of civic pride: towns competed to build the tallest clock tower, and a clock that ran slow could become a source of genuine embarrassment. Today, of course, most of us rely on our phones, and public clocks have become largely decorative. But I would argue that they still serve a purpose — they remind us that time is something we share, not just something we each carry in our pockets. My next project will look at how factory bells shaped working life in the nineteenth century.' }] }],
          items: [
            gap('c2-l2-1', 'listening', 'Samia’s research focuses on how public clocks affected the way ______ organised themselves.', ['communities', 'community'], '“How public clocks changed the way communities organised themselves.”'),
            gap('c2-l2-2', 'listening', 'Before the railways, local time was set by the position of the ______ at noon.', ['sun'], '“The position of the sun at noon.”'),
            gap('c2-l2-3', 'listening', 'The need for trains to run to ______ caused problems with local time.', ['timetables', 'timetable', 'a timetable', 'schedules'], '“Until trains began running to timetables.”'),
            gap('c2-l2-4', 'listening', 'The solution was first known as ______ time.', ['railway'], '“What was called railway time.”'),
            gap('c2-l2-5', 'listening', 'Some clocks had two ______ to show both times.', ['minute hands', 'hands'], '“Fitted with two minute hands.”'),
            gap('c2-l2-6', 'listening', 'Samia’s interest began with a ______ she found in a bookshop.', ['diary'], '“A diary I found in a second-hand bookshop.”'),
            gap('c2-l2-7', 'listening', 'The stationmaster complained that passengers trusted the ______ clock.', ['church'], '“Trusted the church clock rather than his.”'),
            gap('c2-l2-8', 'listening', 'A clock that ran slow could cause ______ for a town.', ['embarrassment'], '“A source of genuine embarrassment.”'),
            gap('c2-l2-9', 'listening', 'Samia’s next project is about factory ______.', ['bells'], '“How factory bells shaped working life.”'),
          ],
        },
        {
          id: 'c2-l3', section: 'listening', title: 'Part 3', plays: 2,
          instructions: 'You will hear an interview with a novelist called Rachid Benali about writing for young readers. For questions 16–20, choose the answer (A, B, C or D) which fits best according to what you hear.',
          recordings: [{ id: 'c2-l3', turns: [
            { speaker: 'Interviewer', text: 'Rachid, you wrote three novels for adults before turning to books for teenagers. Was that a deliberate change of direction?' },
            { speaker: 'Rachid', text: 'Not at all. I was stuck on my fourth adult novel, and my niece, who was fourteen, complained that there was nothing worth reading about people like her. I wrote a chapter to prove her wrong, and I suppose I never stopped.' },
            { speaker: 'Interviewer', text: 'Many people assume writing for young readers must be easier.' },
            { speaker: 'Rachid', text: 'It’s a common assumption, and it couldn’t be more mistaken. Adult readers will forgive a slow chapter if the writing is beautiful. Teenagers won’t. If you lose them for two pages, you’ve lost them for good. That discipline has made me a better writer, frankly, even for adults.' },
            { speaker: 'Interviewer', text: 'Your books deal with difficult subjects — family breakdown, migration. Have you faced criticism for that?' },
            { speaker: 'Rachid', text: 'From some adults, yes. Never from young readers. Teenagers know perfectly well that life is complicated; what they resent is being protected from it in fiction while living it at home. My job isn’t to shield them but to tell the truth carefully.' },
            { speaker: 'Interviewer', text: 'How do you research the way young people speak today?' },
            { speaker: 'Rachid', text: 'I don’t try to copy it, actually. Slang changes so fast that a book full of it is out of date before it’s printed. I aim for something that feels natural without being tied to a particular year — readers recognise the rhythm rather than the vocabulary.' },
            { speaker: 'Interviewer', text: 'And what would you say to adults who don’t read young adult fiction?' },
            { speaker: 'Rachid', text: 'That they’re missing some of the most ambitious writing around. The label tells you who the main character is, not how serious the book is.' },
          ] }],
          items: [
            mc('c2-l3-1', 'Why did Rachid start writing for teenagers?', ['His publisher asked him to.', 'He wanted to respond to a relative’s complaint.', 'His adult novels were not selling.', 'He had always planned to.'], 1, 'His niece complained; he wrote a chapter to prove her wrong.'),
            mc('c2-l3-2', 'What does Rachid say about writing for young readers?', ['It is easier than writing for adults.', 'It requires a writer to hold the reader’s attention constantly.', 'Beautiful writing matters more than plot.', 'Teenagers are more forgiving than adults.'], 1, 'Lose them for two pages and you have lost them for good.'),
            mc('c2-l3-3', 'How does Rachid view criticism of the subjects he writes about?', ['He accepts that young readers find them upsetting.', 'He believes teenagers prefer honesty to protection.', 'He has changed his books as a result.', 'He avoids the most difficult subjects.'], 1, 'Teenagers resent being protected from life in fiction; his job is to tell the truth carefully.'),
            mc('c2-l3-4', 'What is Rachid’s approach to the way his characters speak?', ['He copies current slang closely.', 'He avoids language that will quickly date.', 'He asks teenagers to check his dialogue.', 'He uses formal language deliberately.'], 1, 'Slang dates fast; he aims for a natural rhythm not tied to a year.'),
            mc('c2-l3-5', 'What point does Rachid make about the label “young adult fiction”?', ['It describes the readers’ ability.', 'It says nothing about the book’s seriousness.', 'It should no longer be used.', 'It attracts too many adult readers.'], 1, 'The label tells you who the main character is, not how serious the book is.'),
          ].map(i => ({ ...i, skill: 'listening' as const })),
        },
        {
          id: 'c2-l4a', section: 'listening', title: 'Part 4 — Task 1', plays: 2,
          instructions: 'You will hear five short extracts in which people talk about taking up a craft or an art as an adult. For questions 21–25, choose from the list (A–H) why each speaker started. Use each letter only once. There are three extra letters.',
          options: [
            { id: 'A', text: 'to keep a family tradition going' }, { id: 'B', text: 'on medical advice' }, { id: 'C', text: 'after seeing it in a museum' }, { id: 'D', text: 'to prove other people wrong' },
            { id: 'E', text: 'to balance a screen-based job' }, { id: 'F', text: 'to make money' }, { id: 'G', text: 'because a friend insisted' }, { id: 'H', text: 'despite being told it was too late' },
          ],
          recordings: [{ id: 'c2-l4a', turns: TURNS }],
          items: [
            match('c2-l4-1', 'listening', 'Speaker 1', 'H', 'Everyone assured her that forty-five was far too late.'),
            match('c2-l4-2', 'listening', 'Speaker 2', 'A', 'Out of duty to keep her grandmother’s craft alive.'),
            match('c2-l4-3', 'listening', 'Speaker 3', 'B', 'A doctor suggested something calming.'),
            match('c2-l4-4', 'listening', 'Speaker 4', 'E', 'A software engineer wanting something he couldn’t undo with a keyboard shortcut.'),
            match('c2-l4-5', 'listening', 'Speaker 5', 'C', 'He had seen calligraphy in a museum.'),
          ],
        },
        {
          id: 'c2-l4b', section: 'listening', title: 'Part 4 — Task 2', plays: 2,
          instructions: 'Listen to the same five speakers. For questions 26–30, choose from the list (A–H) what each speaker has gained. Use each letter only once. There are three extra letters.',
          options: [
            { id: 'A', text: 'a new circle of friends' }, { id: 'B', text: 'a professional qualification' }, { id: 'C', text: 'a more relaxed attitude to mistakes' }, { id: 'D', text: 'the ability to observe closely' },
            { id: 'E', text: 'a better understanding of history' }, { id: 'F', text: 'the experience of being a learner again' }, { id: 'G', text: 'an appreciation of slowness' }, { id: 'H', text: 'better physical health' },
          ],
          recordings: [{ id: 'c2-l4b', turns: TURNS }],
          items: [
            match('c2-l4-6', 'listening', 'Speaker 1', 'F', 'How humbling it is to be a beginner again.'),
            match('c2-l4-7', 'listening', 'Speaker 2', 'A', 'Close friendships began in the weaving group.'),
            match('c2-l4-8', 'listening', 'Speaker 3', 'D', 'Drawing is mostly about looking — really seeing things.'),
            match('c2-l4-9', 'listening', 'Speaker 4', 'C', 'Accepting failure has made him less of a perfectionist.'),
            match('c2-l4-10', 'listening', 'Speaker 5', 'G', 'An hour of deliberate slowness has become essential.'),
          ],
        },
      ],
    },
    {
      id: 'speaking', title: 'Speaking', minutes: 16, weight: 20,
      parts: [
        {
          id: 'c2-s1', section: 'speaking', title: 'Part 1 — Interview',
          instructions: 'Answer the examiner’s questions about yourself.',
          items: [{ id: 'c2-s1', kind: 'speaking', skill: 'speaking', prompt: 'Let’s talk about you.', questions: ['What aspect of your life has changed most in the last few years?', 'What do you think you will be doing in five years’ time?', 'How important is it for you to spend time on your own?'], prepSeconds: 15, speakSeconds: 120 }],
        },
        {
          id: 'c2-s2', section: 'speaking', title: 'Part 2 — Collaborative task',
          instructions: 'A museum is planning an exhibition called “Moments that changed how we live”. Look at the ideas, talk about what each moment says about how life has changed, then decide which two should be at the centre of the exhibition. (In the real exam you discuss this with a partner; here, give both sides yourself.)',
          texts: [{ id: 'c2-s2-ideas', label: 'Ideas for the exhibition', body: '• the first mobile phone call\n• the arrival of electricity in rural villages\n• the first passenger flight across the Atlantic\n• the invention of the printing press\n• the first photograph of the Earth from space' }],
          items: [{ id: 'c2-s2', kind: 'speaking', skill: 'speaking', prompt: 'Discuss what each moment says about how life has changed, and choose the two that should be at the centre of the exhibition.', questions: ['What does each moment say about how our lives have changed?', 'Which moments had the deepest effect, and on whom?', 'Which two should be at the centre of the exhibition, and why?'], prepSeconds: 45, speakSeconds: 210 }],
        },
        {
          id: 'c2-s3', section: 'speaking', title: 'Part 3 — Long turn and discussion',
          instructions: 'Read the question and the ideas on the card. Speak for about two minutes, then answer the follow-up questions.',
          texts: [{ id: 'c2-s3-card', label: 'Card', body: 'Is it ever right to break a rule?\n• the law\n• personal conscience\n• the consequences for others' }],
          items: [{ id: 'c2-s3', kind: 'speaking', skill: 'speaking', prompt: 'Is it ever right to break a rule? Speak for about two minutes, then answer the follow-up questions.', questions: ['Talk about the question using the ideas on the card.', 'Are there rules in your society that most people ignore? Why?', 'Should young people be taught to question rules?', 'Who should decide which rules can be changed?'], prepSeconds: 60, speakSeconds: 240 }],
        },
      ],
    },
  ],
};
