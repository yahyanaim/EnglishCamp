import type { ExamPaper } from './types';

/**
 * C2 end-of-programme exam, form 2 (Form B). Same format, timing, weights and difficulty as form 1, new content.
 * Format follows Cambridge English C2 Proficiency (Reading and Use of English: 7 parts, 53 questions; Writing: a
 * compulsory essay summarising and evaluating two texts and one task chosen from three; Listening: 4 parts,
 * 30 questions, heard twice; Speaking: 3 parts). In Listening Part 1 the extracts are played as one recording, and
 * the two tasks of Part 4 are shown as two parts. The paired speaking tasks are answered alone. All texts,
 * recordings and questions are original EnglishCamp material.
 */
const L = 'ABCDEFGH';
const mc = (id: string, prompt: string, options: string[], answer: number, explanation: string) =>
  ({ id, kind: 'choice' as const, skill: 'reading' as const, prompt, choices: options.map((text, i) => ({ id: L[i], text })), answer: L[answer], explanation });
const ue = (id: string, skill: 'grammar' | 'vocabulary', prompt: string, options: string[], answer: number, explanation: string) => ({ ...mc(id, prompt, options, answer, explanation), skill });
const gap = (id: string, skill: 'grammar' | 'vocabulary' | 'listening', prompt: string, answers: string[], explanation: string) => ({ id, kind: 'gap' as const, skill, prompt, answers, explanation });
const lc = (id: string, prompt: string, options: string[], answer: number, explanation: string) => ({ ...mc(id, prompt, options, answer, explanation), skill: 'listening' as const });
const match = (id: string, skill: 'reading' | 'listening', prompt: string, answer: string, explanation: string) => ({ id, kind: 'choice' as const, skill, prompt, answer, explanation });
/** The five speakers of Listening Part 4, heard for both tasks. */
const TURNS = [
  { speaker: 'Speaker 1', text: 'I gave up my smartphone after I caught myself checking it at my father’s funeral. That was the moment I knew something had gone badly wrong. What genuinely surprised me afterwards was how little I missed — the news still reached me, just a day later and with far less panic attached to it.' },
  { speaker: 'Speaker 2', text: 'My reasons were mostly financial: I’d cracked the screen for the third time and simply refused to pay again. I went back to an old flip phone as a temporary measure. A year on, I still have it. The real revelation was boredom — I’d forgotten what it felt like, and it turns out that’s where most of my ideas come from.' },
  { speaker: 'Speaker 3', text: 'I’m a journalist, and I was writing a piece on digital addiction, so my editor dared me to try it for a month. I expected to be miserable. Instead, what astonished me was how much more I noticed on my commute — faces, shop signs, the way the light changes on the river in winter.' },
  { speaker: 'Speaker 4', text: 'My teenage son told me, quite calmly, that I never listened to him because I was always looking at a screen. That stung, so I switched to a basic phone the next day. What I hadn’t predicted was the effect on him: within a few weeks he was leaving his own phone in another room at dinner.' },
  { speaker: 'Speaker 5', text: 'I’d been sleeping badly for years, and a sleep clinic suggested I keep all screens out of the bedroom. I went further and got rid of the smartphone altogether. The biggest surprise was practical rather than emotional: so many services now assume you have one that parking, banking and even booking a doctor became small battles.' },
];

export const C2_PAPER_B: ExamPaper = {
  id: 'c2-form-2',
  level: 'C2',
  version: 1,
  title: 'C2 end-of-programme exam',
  modelledOn: { exam: 'Cambridge English C2 Proficiency', formatSource: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/proficiency/format/' },
  sections: [
    {
      id: 'reading', title: 'Reading and Use of English', minutes: 90, weight: 40,
      parts: [
        {
          id: 'c2b-r1', section: 'reading', title: 'Part 1',
          instructions: 'For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.',
          texts: [{ id: 'c2b-r1-text', label: 'The psychology of the queue', body: 'Few everyday experiences try our (1) quite like waiting in line. Researchers who study queues have found that our irritation has surprisingly little to do with the length of the wait itself. What (2) most is whether the wait seems fair. A customer who sees a later arrival served first will often feel more aggrieved than one who has simply waited longer. Uncertainty, too, takes its (3): an unexplained delay of ten minutes can feel longer than a twenty-minute wait whose end is in (4). Airports and theme parks have been quick to (5) on these findings, placing mirrors near lifts and screens beside queues to keep people occupied. Some critics argue that such techniques are little more than sleight of (6), designed to distract customers rather than to serve them more quickly. Others counter that, since the wait cannot always be shortened, making it more bearable is no small (7). Either way, the humble queue has turned out to be a (8) of insight into how we judge fairness.' }],
          items: [
            ue('c2b-r1-1', 'vocabulary', 'Gap (1)', ['temper', 'tolerance', 'patience', 'endurance'], 2, 'Try someone’s patience is the fixed collocation.'),
            ue('c2b-r1-2', 'vocabulary', 'Gap (2)', ['affects', 'applies', 'concerns', 'matters'], 3, 'What matters most = what is most important; the other verbs need an object or have the wrong meaning.'),
            ue('c2b-r1-3', 'vocabulary', 'Gap (3)', ['effect', 'toll', 'price', 'cost'], 1, 'Take its toll = have a harmful effect.'),
            ue('c2b-r1-4', 'vocabulary', 'Gap (4)', ['sight', 'glimpse', 'vision', 'scene'], 0, 'In sight = visible or expected soon: the end is in sight.'),
            ue('c2b-r1-5', 'vocabulary', 'Gap (5)', ['cash', 'gain', 'capitalise', 'profit'], 2, 'Capitalise on = take advantage of. “Cash” needs “in on”; “profit” takes “from”.'),
            ue('c2b-r1-6', 'vocabulary', 'Gap (6)', ['mind', 'hand', 'eye', 'heart'], 1, 'Sleight of hand = clever trickery.'),
            ue('c2b-r1-7', 'vocabulary', 'Gap (7)', ['feat', 'deed', 'act', 'stunt'], 0, 'No small feat = a real achievement.'),
            ue('c2b-r1-8', 'vocabulary', 'Gap (8)', ['spring', 'stream', 'source', 'fountain'], 2, 'A source of insight.'),
          ],
        },
        {
          id: 'c2b-r2', section: 'reading', title: 'Part 2',
          instructions: 'For questions 9–16, read the text below and think of the word which best fits each gap. Use only one word in each gap.',
          texts: [{ id: 'c2b-r2-text', label: 'The invisible art of translation', body: 'A good translation, it is often said, is one you do not notice. The reader should be no (1) aware of the translator than a concert audience is of the person who tuned the piano. Yet this invisibility comes at a price. Translators are rarely named on book covers, and fewer (2) a handful are known to the general public. (3) the translator’s skill, many of the world’s great novels would never have reached readers outside their own language. Translation is not a mechanical process of swapping one word (4) another. Jokes, rhythms and cultural references must all be reinvented, and there is seldom one correct solution. (5) is more, every choice involves a loss of some kind: keep the sound of a line and you may lose its meaning, and vice (6). Some translators have begun to argue that their role should be acknowledged more openly, and a number of publishers now print their names on the front cover. It is a small change, but one that (7) long overdue. After all, a reader who loves a translated novel has, (8) realising it, fallen in love with two writers at once.' }],
          items: [
            gap('c2b-r2-1', 'grammar', 'Gap (1)', ['more'], 'No more aware of X than of Y = just as unaware.'),
            gap('c2b-r2-2', 'grammar', 'Gap (2)', ['than'], 'Fewer than a handful.'),
            gap('c2b-r2-3', 'grammar', 'Gap (3)', ['Without', 'without'], 'Without the translator’s skill = if it had not been for.'),
            gap('c2b-r2-4', 'grammar', 'Gap (4)', ['for'], 'Swap one thing for another.'),
            gap('c2b-r2-5', 'grammar', 'Gap (5)', ['What', 'what'], 'What is more = in addition.'),
            gap('c2b-r2-6', 'grammar', 'Gap (6)', ['versa'], 'Vice versa = the other way round.'),
            gap('c2b-r2-7', 'grammar', 'Gap (7)', ['is', 'was', 'seems', 'feels'], 'One that is long overdue.'),
            gap('c2b-r2-8', 'grammar', 'Gap (8)', ['without'], 'Without realising it.'),
          ],
        },
        {
          id: 'c2b-r3', section: 'reading', title: 'Part 3',
          instructions: 'For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in each gap.',
          texts: [
            { id: 'c2b-r3-text', label: 'The myth of multitasking', body: 'Many of us take pride in our ability to do several things at once, answering emails while listening to a meeting and keeping one eye on the news. Research suggests that this confidence is largely (1). What feels like doing two tasks at the same time is in fact a rapid switching between them, and each switch carries a small but (2) cost. Over a day, these costs add up to a significant loss of (3). Curiously, those who consider themselves the most skilled multitaskers often perform the worst, a finding that has been (4) repeated in laboratory studies. The (5) of constant notifications has made the problem harder to escape. Some companies have responded by introducing hours in which messages are (6) discouraged, so that staff can concentrate on a single task. Early results are (7), though it is too soon to say whether the benefits will last. What is clear is that attention is a resource with very real (8), and that spreading it thinly rarely serves us well.' },
            { id: 'c2b-r3-words', label: 'Words in capitals', body: '(1) PLACE · (2) MEASURE · (3) EFFICIENT · (4) CONSIST · (5) PROLIFERATE · (6) ACTIVE · (7) COURAGE · (8) LIMIT' },
          ],
          items: [
            gap('c2b-r3-1', 'vocabulary', 'PLACE', ['misplaced'], 'Confidence that is misplaced = wrongly given.'),
            gap('c2b-r3-2', 'vocabulary', 'MEASURE', ['measurable'], 'A small but measurable cost: adjective.'),
            gap('c2b-r3-3', 'vocabulary', 'EFFICIENT', ['efficiency'], 'A loss of efficiency: noun.'),
            gap('c2b-r3-4', 'vocabulary', 'CONSIST', ['consistently'], 'Consistently repeated: adverb.'),
            gap('c2b-r3-5', 'vocabulary', 'PROLIFERATE', ['proliferation'], 'The proliferation of notifications: noun.'),
            gap('c2b-r3-6', 'vocabulary', 'ACTIVE', ['actively'], 'Actively discouraged: adverb.'),
            gap('c2b-r3-7', 'vocabulary', 'COURAGE', ['encouraging'], 'Early results are encouraging: adjective.'),
            gap('c2b-r3-8', 'vocabulary', 'LIMIT', ['limits', 'limitations'], 'A resource with real limits.'),
          ],
        },
        {
          id: 'c2b-r4', section: 'reading', title: 'Part 4',
          instructions: 'For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between three and eight words, including the word given.',
          items: [
            gap('c2b-r4-1', 'grammar', 'The moment she walked in, everyone stopped talking.\nHARDLY\n______ in when everyone stopped talking.', ['Hardly had she walked'], 'Hardly had … when: negative adverb at the start, then inversion.'),
            gap('c2b-r4-2', 'vocabulary', 'I really don’t want to work late again tonight.\nMOOD\nI’m ______ late again tonight.', ['in no mood to work', 'not in the mood to work', 'not in the mood for working', 'in no mood for working'], 'Be in no mood to do / not in the mood for.'),
            gap('c2b-r4-3', 'grammar', 'It was wrong of you to read my letters.\nOUGHT\nYou ______ my letters.', ['ought not to have read', 'oughtn’t to have read', 'oughtn\'t to have read'], 'Ought not to have + past participle = criticism of a past action.'),
            gap('c2b-r4-4', 'vocabulary', 'The new manager is completely different from the old one.\nCOMMON\nThe new manager has ______ the old one.', ['nothing in common with', 'little in common with', 'nothing at all in common with', 'very little in common with'], 'Have nothing in common with.'),
            gap('c2b-r4-5', 'grammar', 'They will only refund your money if you have the receipt.\nUNLESS\nThey won’t refund your money ______ the receipt.', ['unless you have', 'unless you can show', 'unless you show them', 'unless you produce'], 'Unless = only if … not.'),
            gap('c2b-r4-6', 'vocabulary', 'Nobody expected the team to win the final.\nCAME\nThe team’s victory in the final ______ everyone.', ['came as a surprise to', 'came as a complete surprise to', 'came as a shock to', 'came as a total surprise to'], 'Come as a surprise to someone.'),
          ],
        },
        {
          id: 'c2b-r5', section: 'reading', title: 'Part 5',
          instructions: 'You are going to read an extract from an essay about keeping a diary. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.',
          texts: [{ id: 'c2b-r5-text', label: 'Dear nobody', body: 'I have kept a diary, on and off, for thirty years, and I have never once reread it with pleasure. This is not, I think, because my life has been unusually dull, though it has had its share of dull years. It is because the person writing those entries is so consistently, embarrassingly certain. At nineteen I was certain about politics; at twenty-six, about love; at thirty-five, about the shape my career would take. Every one of these certainties turned out to be wrong, and the diary records them all with the pitiless accuracy of a witness who has no interest in my reputation.\n\nWhy, then, do I keep writing it? The usual answers do not quite convince me. Diarists often claim to be writing for posterity, but very few of us will ever have readers, and those who imagine an audience tend to write for it, which defeats the purpose. Others speak of the diary as a kind of therapy, a place to unload what cannot be said elsewhere. There is some truth in this, but it makes the diary sound like a rubbish bin, and mine has always felt more like a workshop.\n\nWhat I mean is that the act of writing an entry is less a record of what I think than a way of finding out. I rarely sit down knowing what I am going to say. More often I begin with a small irritation — a remark at work, a conversation that went wrong — and discover, three paragraphs later, that it was never really about that at all. The diary is where my vaguer feelings are forced to take a definite shape, and the shape is frequently not the one I expected.\n\nThis is also, I suspect, why rereading is so uncomfortable. The entries are not finished thoughts but drafts, written by someone thinking aloud, and drafts are rarely flattering. A published memoir allows its author to arrange the past with the benefit of hindsight; a diary allows no such editing. It catches us in the act of being wrong, before we have had the chance to pretend we knew all along.\n\nAnd yet I have come to value precisely that discomfort. In a culture that encourages us to present a polished version of ourselves to the world, the diary is one of the few places where uncertainty is allowed to stand on the page without apology. Reading my old entries, I am reminded not only of how often I was mistaken, but of how confidently I was mistaken — a lesson that has made me, I hope, a little slower to judge others now.\n\nI will probably never reread most of what I have written. That no longer seems to me a reason to stop. The value of the diary, I have decided, lies largely in the writing of it, not in the record it leaves. Whatever it is that I am addressing in those pages, it is not a reader. It may simply be the person I am about to become.' }],
          items: [
            mc('c2b-r5-1', 'Why does the writer dislike rereading his diary?', ['It reminds him of how dull his life has been.', 'It shows how sure he was about things that proved false.', 'It contains entries that others might read.', 'It is badly written.'], 1, 'The writer is “so consistently, embarrassingly certain”, and every certainty turned out wrong.'),
            mc('c2b-r5-2', 'What is the writer’s objection to writing a diary for posterity?', ['Imagining readers changes what the diarist writes.', 'It is too time-consuming.', 'Future readers will misunderstand it.', 'It makes the diary too private.'], 0, 'Those who imagine an audience write for it, “which defeats the purpose”.'),
            mc('c2b-r5-3', 'The writer compares his diary to “a workshop” because', ['he writes it at work.', 'he uses it to make sense of his thoughts.', 'he stores things he no longer needs in it.', 'it helps him plan his career.'], 1, 'Writing an entry is “a way of finding out” what he thinks.'),
            mc('c2b-r5-4', 'What contrast does the writer draw between a diary and a memoir?', ['A memoir is more honest.', 'A diary is written with the benefit of hindsight.', 'A memoir can reshape the past; a diary cannot.', 'A diary is intended for a wider audience.'], 2, 'A memoir arranges the past with hindsight; a diary “allows no such editing”.'),
            mc('c2b-r5-5', 'What has the writer learnt from the discomfort of rereading?', ['to avoid expressing opinions', 'to present himself more carefully', 'to edit his entries more thoroughly', 'to be more cautious in judging other people'], 3, 'It has made him “a little slower to judge others now”.'),
            mc('c2b-r5-6', 'In the final paragraph, the writer concludes that his diary', ['will one day be read by others.', 'should be destroyed.', 'matters mainly for the act of writing it.', 'has been a waste of time.'], 2, 'Its value “lies largely in the writing of it, not in the record it leaves”.'),
          ],
        },
        {
          id: 'c2b-r6', section: 'reading', title: 'Part 6',
          instructions: 'You are going to read an extract from a memoir about building a boat. Seven paragraphs have been removed from the extract. Choose from the paragraphs A–H the one which fits each gap (37–43). There is one extra paragraph which you do not need to use.',
          texts: [
            { id: 'c2b-r6-text', label: 'The last boat', body: 'My father built wooden fishing boats in Essaouira for forty years, and for most of that time I showed no interest whatsoever in his work. I studied accounting in Rabat, took a job in an office, and visited the boatyard only when duty required it.\n\n(1)\n\nIt was his announcement, the summer he turned seventy, that changed things. He would build one final boat, he said, and then close the yard. There was nobody to take it over, and fibreglass hulls from the factories in the north had made his trade almost obsolete.\n\n(2)\n\nI arrived on the first Monday of my holiday expecting to fetch tools and make tea. Instead, he handed me a plane and a length of eucalyptus and told me to make it flat.\n\n(3)\n\nBy the end of the first week my hands were blistered and my back ached in places I had not known existed. Yet I found I was sleeping better than I had in years, and the spreadsheets that usually followed me into my dreams had vanished.\n\n(4)\n\nWhat struck me most was how little he measured. In my world, nothing was done without a calculation. My father would look at a curve, run his palm along it, and decide by touch whether it was right.\n\n(5)\n\nThe boat was launched in October, painted blue and white like every boat he had ever built. Half the harbour came to watch, and an old fisherman who had bought my father’s first boat in the 1980s made a short, rambling speech that left my father unable to speak.\n\n(6)\n\nThe yard is closed now, as he said it would be. But I kept the plane he gave me on that first morning, and some weekends I take it down from the shelf and work on a small dinghy in my garage in Rabat.\n\n(7)\n\nIt will never be as good as one of his. That, I have come to think, is not the point.' },
            { id: 'c2b-r6-options', label: 'Paragraphs', body: 'A — It took me most of the morning, and when I proudly showed him the result, he ran his thumb along the edge, shook his head and handed it back without a word.\nB — I told myself I would help for a fortnight, partly out of guilt and partly, I suspect, out of curiosity about what I had been missing.\nC — When I asked him how he knew, he shrugged. “The wood tells you,” he said, which annoyed me at the time and which I now believe to be simply true.\nD — I would arrive, sit in the shade drinking mint tea, and leave as soon as I politely could, faintly embarrassed by the smell of tar and sawdust that clung to my clothes.\nE — He did not say much that evening either, but before I left for Rabat he gave me a small notebook in which he had sketched, in pencil, the shape of every boat he had ever made.\nF — The fishermen had long since stopped ordering wooden boats, and the yard had not had a customer for three years.\nG — I phoned my office and asked for another month of unpaid leave. To my surprise, and somewhat to my alarm, they agreed.\nH — Progress is slow. I measure far too much, and I still cannot hear what the wood is telling me. But I am learning to listen.' },
          ],
          options: 'ABCDEFGH'.split('').map(id => ({ id, text: id })),
          items: [
            match('c2b-r6-1', 'reading', 'Gap (1)', 'D', 'His reluctant visits “only when duty required it”: tea in the shade, embarrassed by the smell.'),
            match('c2b-r6-2', 'reading', 'Gap (2)', 'B', 'After the announcement he decides to help for a fortnight; “I arrived on the first Monday of my holiday” follows.'),
            match('c2b-r6-3', 'reading', 'Gap (3)', 'A', '“It took me most of the morning” refers to planing the eucalyptus flat.'),
            match('c2b-r6-4', 'reading', 'Gap (4)', 'G', 'Sleeping better and free of spreadsheets, he extends his leave from the office.'),
            match('c2b-r6-5', 'reading', 'Gap (5)', 'C', '“How he knew” follows the father deciding by touch whether a curve was right.'),
            match('c2b-r6-6', 'reading', 'Gap (6)', 'E', '“He did not say much that evening either” follows the father being unable to speak at the launch.'),
            match('c2b-r6-7', 'reading', 'Gap (7)', 'H', '“Progress is slow” continues the dinghy in his garage, and “It will never be as good” follows. F is the extra paragraph.'),
          ],
        },
        {
          id: 'c2b-r7', section: 'reading', title: 'Part 7',
          instructions: 'You are going to read four reviews of a new concert hall. For questions 44–53, choose from the reviews (A–D). The reviews may be chosen more than once.',
          texts: [
            { id: 'A', label: 'Review A', body: 'From the outside, the new hall is undeniably striking: a curved shell of pale stone that seems to rise out of the old harbour wall. Inside, the main auditorium is warm and intimate despite its size, and the acoustics are superb — every instrument can be heard clearly, even from the back row. My one reservation concerns the foyer, which is cramped and badly signposted; on the opening night, half the audience was still searching for the cloakroom when the bell rang.' },
            { id: 'B', label: 'Review B', body: 'The architects deserve credit for listening to local residents, who were consulted at every stage and whose request for a public rooftop garden has been honoured. It is a genuinely welcoming building. The acoustics, however, are uneven: strings sound glorious, but the brass can be overwhelming in the side seats. At these ticket prices, which are already putting off younger audiences, such flaws are harder to forgive.' },
            { id: 'C', label: 'Review C', body: 'It is rare for a building to change the way a whole city sees itself, but this hall may do just that. The views across the bay from the upper foyer are breathtaking, and the café and bookshop will surely draw visitors who have never attended a concert. The auditorium itself is acoustically excellent, if a little cold in its décor. My concern is the cost: the project ran three years late and far over budget, and it remains to be seen who will pay.' },
            { id: 'D', label: 'Review D', body: 'Much has been made of the building’s exterior, but what matters in a concert hall is what you hear, and here the results are mixed. Small ensembles sound wonderful; a full orchestra, at least on opening night, sounded muddy in the lower register. To be fair, acousticians often need months to fine-tune a new space. Credit, too, for an imaginative education programme that will bring every primary school child in the region to a free concert.' },
          ],
          options: [{ id: 'A', text: 'Review A' }, { id: 'B', text: 'Review B' }, { id: 'C', text: 'Review C' }, { id: 'D', text: 'Review D' }],
          items: [
            match('c2b-r7-1', 'reading', 'Which reviewer praises the involvement of local people in the design?', 'B', 'Residents were consulted at every stage.'),
            match('c2b-r7-2', 'reading', 'Which reviewer criticises the practical arrangements for audiences before a concert?', 'A', 'The foyer is cramped and badly signposted.'),
            match('c2b-r7-3', 'reading', 'Which reviewer suggests the acoustics may improve with time?', 'D', 'Acousticians often need months to fine-tune a new space.'),
            match('c2b-r7-4', 'reading', 'Which reviewer believes the building will attract people who do not usually go to concerts?', 'C', 'The café and bookshop will draw visitors who have never attended a concert.'),
            match('c2b-r7-5', 'reading', 'Which reviewer is concerned that high prices are discouraging some audiences?', 'B', 'Ticket prices are putting off younger audiences.'),
            match('c2b-r7-6', 'reading', 'Which reviewer considers the sound equally good throughout the auditorium?', 'A', 'Every instrument is clear, even from the back row.'),
            match('c2b-r7-7', 'reading', 'Which reviewer mentions problems with the cost and timing of the construction?', 'C', 'Three years late and far over budget.'),
            match('c2b-r7-8', 'reading', 'Which reviewer finds the interior design of the auditorium unwelcoming?', 'C', 'Acoustically excellent, “if a little cold in its décor”.'),
            match('c2b-r7-9', 'reading', 'Which reviewer thinks too much attention has been paid to the building’s appearance?', 'D', 'Much has been made of the exterior, but what matters is what you hear.'),
            match('c2b-r7-10', 'reading', 'Which reviewer welcomes a scheme for young children?', 'D', 'An education programme bringing every primary school child to a free concert.'),
          ],
        },
      ],
    },
    {
      id: 'writing', title: 'Writing', minutes: 90, weight: 20,
      parts: [
        {
          id: 'c2b-w1', section: 'writing', title: 'Part 1',
          instructions: 'Read the two texts below. Write an essay summarising and evaluating the key points from both texts. Use your own words throughout as far as possible, and include your own ideas in your answer. Write your answer in 240–280 words.',
          texts: [
            { id: 'c2b-w1-t1', label: 'Text 1 — Give the streets back to people', body: 'City centres were not designed for cars, and it shows. Narrow streets choked with traffic are noisy, dangerous and polluted, and they leave little room for the activities that make a city worth living in. Where cars have been banned from central areas, the results have been striking: fewer accidents, cleaner air and, contrary to the warnings of shopkeepers, more customers on foot. A car-free centre is not a luxury but a basic condition for a healthy city.' },
            { id: 'c2b-w1-t2', label: 'Text 2 — Who pays for a car-free city?', body: 'Banning cars from city centres sounds admirable, but its costs fall unevenly. Older and disabled residents, parents with small children and workers who start before public transport runs may find the centre harder to reach, not easier. Unless buses and trains are improved first, a ban risks turning the centre into a pleasant space for those who live nearby while shutting out everyone else. The question is not whether to reduce traffic, but how to do it fairly.' },
          ],
          items: [{ id: 'c2b-w1', kind: 'writing', skill: 'writing', prompt: 'Write your essay summarising and evaluating the key points of both texts.', points: ['Summarise the key points of each text in your own words.', 'Evaluate the arguments: which are more convincing, and why?', 'Include your own ideas.'], minWords: 240, maxWords: 280, marks: 20 }],
        },
        {
          id: 'c2b-w2', section: 'writing', title: 'Part 2', chooseOne: true,
          instructions: 'Write an answer to ONE of the questions in this part. Write your answer in 280–320 words in an appropriate style.',
          items: [
            { id: 'c2b-w2-article', kind: 'writing', skill: 'writing', prompt: 'An online magazine is running a series called “What I wish I had learnt sooner”. Write an article describing a skill or lesson you learnt later than you would have liked, explaining how you came to learn it and reflecting on why it is not taught earlier.', points: ['Describe the skill or lesson.', 'Explain how you came to learn it.', 'Reflect on why it is not taught earlier.'], minWords: 280, maxWords: 320, marks: 20 },
            { id: 'c2b-w2-report', kind: 'writing', skill: 'writing', prompt: 'Your company introduced a mentoring scheme last year, in which experienced staff support new employees. Your manager has asked you to write a report assessing how well the scheme has worked, identifying any problems and recommending whether and how it should continue.', points: ['Assess how well the scheme has worked.', 'Identify problems, with evidence.', 'Make recommendations; use headings.'], minWords: 280, maxWords: 320, marks: 20 },
            { id: 'c2b-w2-review', kind: 'writing', skill: 'writing', prompt: 'A literary website invites reviews of books that changed the reader’s mind about something. Write a review of such a book, explaining what you used to think, how the book challenged your view, and whether you would recommend it to others.', points: ['Explain your earlier view.', 'Show how the book challenged it.', 'Say whether and to whom you would recommend it.'], minWords: 280, maxWords: 320, marks: 20 },
          ],
        },
      ],
    },
    {
      id: 'listening', title: 'Listening', minutes: 40, weight: 20,
      parts: [
        {
          id: 'c2b-l1', section: 'listening', title: 'Part 1', plays: 2,
          instructions: 'You will hear three different extracts. For questions 1–6, choose the answer (A, B or C) which fits best according to what you hear. There are two questions for each extract.',
          recordings: [{ id: 'c2b-l1', turns: [
            { speaker: 'Narrator', text: 'Extract one. You hear two critics discussing a film adaptation of a novel.' },
            { speaker: 'Man', text: 'I went in braced for disappointment — the novel is almost entirely interior, all memory and doubt, which is the hardest thing to film. And yet the director found a visual language for it. Those long, silent shots of the kitchen said more than any voice-over could.' },
            { speaker: 'Woman', text: 'I agree they were beautiful. My problem was the ending. The book leaves you genuinely unsure whether she forgives her brother, and that uncertainty is the whole point. The film resolves it with a hug in the rain. It felt like a loss of nerve.' },
            { speaker: 'Narrator', text: 'Extract two. You hear an urban planner talking about green roofs.' },
            { speaker: 'Planner', text: 'Green roofs are often sold on their environmental benefits — they cool buildings, they absorb rain. All true. But when we surveyed residents, what they valued most was something we had barely considered: having somewhere to go. In dense neighbourhoods with no gardens, a shared roof became the place where neighbours actually met. That changes how we should design them — less as technical systems, more as social spaces.' },
            { speaker: 'Narrator', text: 'Extract three. You hear two friends talking about volunteering abroad.' },
            { speaker: 'Woman', text: 'I loved my three months there, but I’m honestly not sure how much use I was. The local teachers knew far more than I did. I think I gained more than the school did.' },
            { speaker: 'Man', text: 'That’s a fair worry, but I’d push back a little. The friendships you made, the fact that you still raise money for them — that’s not nothing. The trip was only the beginning of what you gave.' },
          ] }],
          items: [
            lc('c2b-l1-1', 'Extract 1 — What impressed the man about the film?', ['It used a voice-over effectively.', 'It found a way to show the characters’ inner lives.', 'It followed the novel’s plot closely.'], 1, 'The novel is “almost entirely interior”, and the director found a visual language for it.'),
            lc('c2b-l1-2', 'Extract 1 — What is the woman’s criticism of the film?', ['It removes the novel’s ambiguity.', 'Its ending is too sad.', 'It is too slow.'], 0, 'The book leaves the forgiveness uncertain; the film resolves it.'),
            lc('c2b-l1-3', 'Extract 2 — What did the residents’ survey reveal?', ['Residents mainly valued the environmental benefits.', 'Residents appreciated the roofs as places to meet.', 'Residents wanted private gardens instead.'], 1, 'A shared roof became the place where neighbours met.'),
            lc('c2b-l1-4', 'Extract 2 — What does the planner conclude?', ['Green roofs are too expensive.', 'Green roofs should be designed with social use in mind.', 'Green roofs should be built only on new buildings.'], 1, '“Less as technical systems, more as social spaces.”'),
            lc('c2b-l1-5', 'Extract 3 — How does the woman feel about her volunteering?', ['proud of what she taught', 'doubtful about how useful she was', 'regretful that she went'], 1, '“I’m honestly not sure how much use I was.”'),
            lc('c2b-l1-6', 'Extract 3 — What does the man suggest?', ['Her contribution continued after the trip.', 'She should have stayed longer.', 'The local teachers did not need help.'], 0, 'She still raises money: “The trip was only the beginning of what you gave.”'),
          ],
        },
        {
          id: 'c2b-l2', section: 'listening', title: 'Part 2', plays: 2,
          instructions: 'You will hear a perfumer called Nour Alaoui talking about her work. For questions 7–15, complete the sentences with a word or short phrase.',
          recordings: [{ id: 'c2b-l2', turns: [{ speaker: 'Nour', text: 'People are often surprised to hear that I began my working life as a chemist in a laboratory testing water quality. I was good at it, but I found it terribly lonely. My path into perfume started with my grandmother, who grew roses in the valley near Kelaat M’Gouna and distilled her own rose water every spring. The smell of that kitchen in May is still, for me, the smell of home. Training as a perfumer takes far longer than most people imagine — around seven years before you are trusted to create a fragrance on your own. Much of that time is spent learning to recognise raw materials blind; by the end of my training I could identify about fifteen hundred of them. Contrary to what you might expect, the most difficult note to work with isn’t an exotic flower but something very ordinary: the smell of clean laundry. Everybody knows it, so everybody notices when it’s wrong. A typical fragrance goes through more than two hundred versions before it’s finished. My nose gets tired quickly, so I never work on scents for more than two hours without a break, and I avoid strong coffee in the mornings. One of my proudest projects was a scent for a museum in Marrakech, designed to accompany an exhibition about the old spice markets. Visitors told us it brought back memories they had forgotten they had. My advice to anyone interested in this field is to keep a smell diary: write down every scent you notice in a day, and what it reminds you of. Next year I am hoping to open a small school, so that young people from the rose valley can train without having to move abroad.' }] }],
          items: [
            gap('c2b-l2-1', 'listening', 'Nour first worked as a ______ testing water quality.', ['chemist'], '“I began my working life as a chemist.”'),
            gap('c2b-l2-2', 'listening', 'Her grandmother made her own ______ every spring.', ['rose water', 'rosewater'], '“Distilled her own rose water every spring.”'),
            gap('c2b-l2-3', 'listening', 'Training takes around ______ years.', ['seven', '7'], '“Around seven years.”'),
            gap('c2b-l2-4', 'listening', 'By the end of her training she could identify about ______ raw materials.', ['1,500', '1500', 'fifteen hundred', '1 500', 'one thousand five hundred'], '“About fifteen hundred of them.”'),
            gap('c2b-l2-5', 'listening', 'The hardest note to work with is the smell of clean ______.', ['laundry', 'washing', 'clothes'], '“The smell of clean laundry.”'),
            gap('c2b-l2-6', 'listening', 'A fragrance usually goes through more than ______ versions.', ['200', 'two hundred'], '“More than two hundred versions.”'),
            gap('c2b-l2-7', 'listening', 'She avoids strong ______ in the mornings.', ['coffee'], '“I avoid strong coffee in the mornings.”'),
            gap('c2b-l2-8', 'listening', 'She created a scent for an exhibition about old ______.', ['spice markets', 'markets', 'spice market'], '“An exhibition about the old spice markets.”'),
            gap('c2b-l2-9', 'listening', 'She advises beginners to keep a ______.', ['smell diary', 'scent diary', 'diary'], '“Keep a smell diary.”'),
          ],
        },
        {
          id: 'c2b-l3', section: 'listening', title: 'Part 3', plays: 2,
          instructions: 'You will hear an interview with an architect called Karima Idrissi about restoring traditional earth buildings. For questions 16–20, choose the answer (A, B, C or D) which fits best according to what you hear.',
          recordings: [{ id: 'c2b-l3', turns: [
            { speaker: 'Interviewer', text: 'Karima, you trained in Paris and worked on glass towers for a decade. What brought you back to building with earth?' },
            { speaker: 'Karima', text: 'A failure, honestly. One of my towers won a prize, and in its first summer the air conditioning broke down. The building became unbearable within hours. That same week I visited my mother’s village in the Drâa valley, and the old earth houses were cool without any machinery at all. It made me question everything I had been taught.' },
            { speaker: 'Interviewer', text: 'Many people see earth buildings as primitive. How do you respond?' },
            { speaker: 'Karima', text: 'I don’t argue with them directly. I invite them to spend a night in one in August. Earth is a remarkably sophisticated material: thick walls absorb heat during the day and release it slowly at night. The technology is old, but that doesn’t make it simple. If anything, we have forgotten knowledge that took centuries to develop.' },
            { speaker: 'Interviewer', text: 'What’s the biggest obstacle to restoring these villages?' },
            { speaker: 'Karima', text: 'Not money, surprisingly — there are grants available. The real problem is skills. The master builders who knew how to mix and lay the earth are in their seventies and eighties, and many of their sons went to work in the cities. Every year we lose knowledge that isn’t written down anywhere.' },
            { speaker: 'Interviewer', text: 'So how are you addressing that?' },
            { speaker: 'Karima', text: 'We run apprenticeships where young people work alongside the old masters on real buildings. I was worried at first that young people wouldn’t be interested. In fact, we have more applicants than places. What draws them isn’t nostalgia — it’s the chance to do work they can see and touch, and to stay in their own region.' },
            { speaker: 'Interviewer', text: 'Do you think earth will ever replace concrete?' },
            { speaker: 'Karima', text: 'Replace? No, and I’d be suspicious of anyone who says it will. Earth suits some climates and some buildings, not all. But I’d like it to be a serious option that architects consider, rather than something we only see in old photographs.' },
          ] }],
          items: [
            mc('c2b-l3-1', 'What led Karima to change her approach to architecture?', ['a prize she won for an earth building', 'a request from her mother', 'a course she took in Paris', 'a building of hers that failed in hot weather'], 3, 'Her prize-winning tower became unbearable when the air conditioning broke down.'),
            mc('c2b-l3-2', 'How does Karima respond to people who think earth buildings are primitive?', ['She shows them scientific studies.', 'She lets them experience the buildings for themselves.', 'She agrees that the technology is simple.', 'She avoids the subject.'], 1, 'She invites them to spend a night in one in August.'),
            mc('c2b-l3-3', 'According to Karima, what is the main obstacle to restoration?', ['the loss of traditional building skills', 'a lack of funding', 'government regulations', 'the cost of materials'], 0, '“The real problem is skills.”'),
            mc('c2b-l3-4', 'What does Karima say attracts young people to the apprenticeships?', ['nostalgia for the past', 'high wages', 'practical work and the chance to stay in their region', 'the opportunity to travel'], 2, 'Work they can see and touch, and staying in their own region; “it isn’t nostalgia”.'),
            mc('c2b-l3-5', 'What is Karima’s view of the future of earth as a building material?', ['It will eventually replace concrete.', 'It should be considered seriously in suitable cases.', 'It belongs only in historic villages.', 'It is unsuitable for modern buildings.'], 1, 'It suits some climates and buildings; she wants it to be “a serious option”.'),
          ].map(i => ({ ...i, skill: 'listening' as const })),
        },
        {
          id: 'c2b-l4a', section: 'listening', title: 'Part 4 — Task 1', plays: 2,
          instructions: 'You will hear five short extracts in which people talk about giving up their smartphones. For questions 21–25, choose from the list (A–H) why each speaker gave up their smartphone. Use each letter only once. There are three extra letters.',
          options: [
            { id: 'A', text: 'a remark from a family member' }, { id: 'B', text: 'a professional challenge' }, { id: 'C', text: 'a health recommendation' }, { id: 'D', text: 'the cost of repairs' },
            { id: 'E', text: 'a moment of shame at their own behaviour' }, { id: 'F', text: 'concerns about privacy' }, { id: 'G', text: 'a friend’s example' }, { id: 'H', text: 'a change of job' },
          ],
          recordings: [{ id: 'c2b-l4a', turns: TURNS }],
          items: [
            match('c2b-l4-1', 'listening', 'Speaker 1', 'E', 'He caught himself checking his phone at his father’s funeral.'),
            match('c2b-l4-2', 'listening', 'Speaker 2', 'D', 'She cracked the screen a third time and refused to pay again.'),
            match('c2b-l4-3', 'listening', 'Speaker 3', 'B', 'His editor dared him while he was writing a piece on digital addiction.'),
            match('c2b-l4-4', 'listening', 'Speaker 4', 'A', 'Her teenage son said she never listened to him.'),
            match('c2b-l4-5', 'listening', 'Speaker 5', 'C', 'A sleep clinic suggested keeping screens out of the bedroom.'),
          ],
        },
        {
          id: 'c2b-l4b', section: 'listening', title: 'Part 4 — Task 2', plays: 2,
          instructions: 'Listen to the same five speakers. For questions 26–30, choose from the list (A–H) what surprised each speaker most. Use each letter only once. There are three extra letters.',
          options: [
            { id: 'A', text: 'the influence on someone else’s habits' }, { id: 'B', text: 'how much more they noticed around them' }, { id: 'C', text: 'how little important information they missed' }, { id: 'D', text: 'how lonely they felt' },
            { id: 'E', text: 'the everyday difficulties it created' }, { id: 'F', text: 'how much money they saved' }, { id: 'G', text: 'the value of being bored' }, { id: 'H', text: 'how quickly they wanted it back' },
          ],
          recordings: [{ id: 'c2b-l4b', turns: TURNS }],
          items: [
            match('c2b-l4-6', 'listening', 'Speaker 1', 'C', 'The news still reached him, just a day later.'),
            match('c2b-l4-7', 'listening', 'Speaker 2', 'G', 'Boredom is where most of her ideas come from.'),
            match('c2b-l4-8', 'listening', 'Speaker 3', 'B', 'He noticed faces, shop signs and the light on the river.'),
            match('c2b-l4-9', 'listening', 'Speaker 4', 'A', 'Her son started leaving his own phone in another room.'),
            match('c2b-l4-10', 'listening', 'Speaker 5', 'E', 'Parking, banking and booking a doctor became small battles.'),
          ],
        },
      ],
    },
    {
      id: 'speaking', title: 'Speaking', minutes: 16, weight: 20,
      parts: [
        {
          id: 'c2b-s1', section: 'speaking', title: 'Part 1 — Interview',
          instructions: 'Answer the examiner’s questions about yourself.',
          items: [{ id: 'c2b-s1', kind: 'speaking', skill: 'speaking', prompt: 'Let’s talk about you.', questions: ['Which person has had the greatest influence on the way you think?', 'What kind of place would you most like to live in later in life?', 'How do you usually react when your plans go wrong?'], prepSeconds: 15, speakSeconds: 120 }],
        },
        {
          id: 'c2b-s2', section: 'speaking', title: 'Part 2 — Collaborative task',
          instructions: 'A city council wants to make its streets more pleasant places to spend time. Look at the ideas, talk about how each might change life in the city, then decide which two should be funded first. (In the real exam you discuss this with a partner; here, give both sides yourself.)',
          texts: [{ id: 'c2b-s2-ideas', label: 'Ideas for the city', body: '• planting trees along every main street\n• closing some streets to cars at weekends\n• free outdoor concerts and performances\n• more benches and drinking fountains\n• public art painted by local residents' }],
          items: [{ id: 'c2b-s2', kind: 'speaking', skill: 'speaking', prompt: 'Discuss how each idea might change life in the city, and choose the two that should be funded first.', questions: ['How might each idea change the way people use the streets?', 'Which groups of people would benefit most from each idea?', 'Which two should be funded first, and why?'], prepSeconds: 45, speakSeconds: 210 }],
        },
        {
          id: 'c2b-s3', section: 'speaking', title: 'Part 3 — Long turn and discussion',
          instructions: 'Read the question and the ideas on the card. Speak for about two minutes, then answer the follow-up questions.',
          texts: [{ id: 'c2b-s3-card', label: 'Card', body: 'How far should we rely on technology to remember things for us?\n• phone numbers and dates\n• photographs and personal memories\n• knowledge and skills' }],
          items: [{ id: 'c2b-s3', kind: 'speaking', skill: 'speaking', prompt: 'How far should we rely on technology to remember things for us? Speak for about two minutes, then answer the follow-up questions.', questions: ['Talk about the question using the ideas on the card.', 'Is there anything you think people should always learn by heart?', 'Does taking many photographs help or harm our memories?', 'Will future generations remember less than we do?'], prepSeconds: 60, speakSeconds: 240 }],
        },
      ],
    },
  ],
};
