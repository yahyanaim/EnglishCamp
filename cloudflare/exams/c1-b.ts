import type { ExamPaper } from './types';

/**
 * C1 end-of-programme exam, form 2 (Form B). Same format, timing, weights and difficulty as form 1, new content.
 * Format follows Cambridge English C1 Advanced (Reading and Use of English: 8 parts, 56 questions; Writing: essay
 * plus one task from three, 220–260 words; Listening: 4 parts, 30 questions, heard twice; Speaking: 4 parts).
 * In Listening Parts 1 and 4 the extracts are played as one recording. Photos are replaced by written descriptions
 * and the paired tasks are answered alone. All material is original EnglishCamp writing.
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
  { speaker: 'Speaker 1', text: 'My daughter started oud lessons last year, and I was tired of sitting outside the music school while she played, so I signed up too. What I hadn’t expected was how long it would take before I sounded anything other than terrible. For a whole year I practised behind a closed door so the neighbours wouldn’t complain.' },
  { speaker: 'Speaker 2', text: 'My doctor told me I needed to move more, so I joined a climbing wall. I’m not naturally brave, and the hardest thing by far was trusting the rope — every time I let go, my whole body screamed at me not to. It took months before I could relax at the top.' },
  { speaker: 'Speaker 3', text: 'I’d always wanted to speak Japanese, ever since I read manga as a teenager. Now that I’m retired, I finally have the time. The grammar is manageable, but the writing system has been brutal — three alphabets, and thousands of characters. I keep forgetting the ones I learnt last week.' },
  { speaker: 'Speaker 4', text: 'After my divorce I needed something that was mine, not ours, so I signed up for a pottery class. Technically it’s been fine, but walking into a room where everyone already knew each other was harder than I’d imagined. I almost didn’t go back after the first evening.' },
  { speaker: 'Speaker 5', text: 'My company offered to pay for a coding course, and since I could see where the industry was heading, I accepted. The content wasn’t the issue. The real problem was finding the time — the course was three evenings a week, on top of a full-time job and two small children.' },
];

export const C1_PAPER_B: ExamPaper = {
  id: 'c1-form-2',
  level: 'C1',
  version: 1,
  title: 'C1 end-of-programme exam',
  modelledOn: { exam: 'Cambridge English C1 Advanced', formatSource: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/advanced/format/' },
  sections: [
    {
      id: 'reading', title: 'Reading and Use of English', minutes: 90, weight: 40,
      parts: [
        {
          id: 'c1b-r1', section: 'reading', title: 'Part 1',
          instructions: 'For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.',
          texts: [{ id: 'c1b-r1-text', label: 'The art of forgetting', body: 'We tend to think of forgetting as a failure, a sign that the mind is not working as it should. Yet a growing (1) of research suggests that forgetting plays an essential role in how we think. A memory that held on to every detail would quickly become overwhelmed, unable to (2) the important from the trivial. By letting go of what is no longer useful, the brain (3) room for what matters. Some scientists go (4) far as to argue that forgetting is an active process, carefully (5) by the brain rather than something that simply happens to us. This may explain why people who remember everything often find it hard to (6) general conclusions from specific events. None of this means we should stop (7) about memory loss in old age, which is a different matter entirely. But it does suggest that the occasional forgotten name is less a cause for (8) than a sign of a mind doing its job.' }],
          items: [
            ue('c1b-r1-1', 'vocabulary', 'Gap (1)', ['body', 'number', 'mass', 'group'], 0, 'A growing body of research/evidence is the fixed collocation.'),
            ue('c1b-r1-2', 'vocabulary', 'Gap (2)', ['recognise', 'differ', 'distinguish', 'decide'], 2, 'Distinguish A from B = tell the difference. “Differ” takes no object; the others do not combine with “from” this way.'),
            ue('c1b-r1-3', 'vocabulary', 'Gap (3)', ['makes', 'gives', 'takes', 'opens'], 0, 'Make room for something.'),
            ue('c1b-r1-4', 'vocabulary', 'Gap (4)', ['too', 'that', 'very', 'so'], 3, 'Go so far as to do something = go to the extreme of doing it.'),
            ue('c1b-r1-5', 'vocabulary', 'Gap (5)', ['treated', 'regulated', 'dealt', 'served'], 1, 'A process carefully regulated (controlled) by the brain. “Dealt” needs “with”.'),
            ue('c1b-r1-6', 'vocabulary', 'Gap (6)', ['make', 'pull', 'draw', 'take'], 2, 'Draw conclusions from something is the fixed collocation.'),
            ue('c1b-r1-7', 'vocabulary', 'Gap (7)', ['fearing', 'worrying', 'caring', 'bothering'], 1, 'Stop worrying about something. “Fearing” takes a direct object; “caring about” means valuing.'),
            ue('c1b-r1-8', 'vocabulary', 'Gap (8)', ['interest', 'attention', 'warning', 'concern'], 3, 'A cause for concern is the fixed phrase.'),
          ],
        },
        {
          id: 'c1b-r2', section: 'reading', title: 'Part 2',
          instructions: 'For questions 9–16, read the text below and think of the word which best fits each gap. Use only one word in each gap.',
          texts: [{ id: 'c1b-r2-text', label: 'The silent librarian', body: 'For nearly forty years, Aicha Bennani ran the library of a small mountain town without (1) once raising her voice. Visitors who expected a strict guardian of silence were surprised to find (2) of the warmest people they had ever met. She believed that a library should be a place where everyone felt welcome, (3) of how much they had read. Children who could barely read were given (4) much attention as university professors. When the town council threatened to close the library in the 1990s, it was Aicha (5) organised the campaign to save it, persuading hundreds of residents to write letters. Not (6) did the library survive, but it doubled in size. Aicha retired last year, (7) she still visits most mornings. “Books changed my life,” she says simply, “and I wanted to make sure that nobody was ever turned away (8) the door.”' }],
          items: [
            gap('c1b-r2-1', 'grammar', 'Gap (1)', ['ever'], 'Without ever doing something = never doing it.'),
            gap('c1b-r2-2', 'grammar', 'Gap (2)', ['one'], 'One of the warmest people.'),
            gap('c1b-r2-3', 'grammar', 'Gap (3)', ['regardless', 'irrespective'], 'Regardless of = without considering.'),
            gap('c1b-r2-4', 'grammar', 'Gap (4)', ['as'], 'As much attention as.'),
            gap('c1b-r2-5', 'grammar', 'Gap (5)', ['who', 'that'], 'Cleft sentence: it was Aicha who organised.'),
            gap('c1b-r2-6', 'grammar', 'Gap (6)', ['only'], 'Not only … but (also): with inversion after “not only”.'),
            gap('c1b-r2-7', 'grammar', 'Gap (7)', ['but', 'although', 'though', 'yet'], 'Contrast: she retired, but she still visits.'),
            gap('c1b-r2-8', 'grammar', 'Gap (8)', ['from', 'at'], 'Turned away from/at the door.'),
          ],
        },
        {
          id: 'c1b-r3', section: 'reading', title: 'Part 3',
          instructions: 'For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in each gap.',
          texts: [
            { id: 'c1b-r3-text', label: 'The case for slow travel', body: 'In an age of cheap flights, the idea of crossing a continent by train might seem (1). Yet slow travel is enjoying a quiet revival. Its supporters point to the (2) of long journeys, which allow travellers to watch landscapes change gradually rather than appearing (3) in a new place. There are environmental arguments too: the (4) produced by a train journey are a fraction of those of a flight. Critics argue that slow travel is a (5) for those with time and money to spare, and that it is (6) for most working people. Supporters respond that even a single (7) journey each year can change the way we think about distance. Whatever its (8), slow travel reminds us that the journey can be as valuable as the destination.' },
            { id: 'c1b-r3-words', label: 'Words in capitals', body: '(1) SENSE · (2) PLEASANT · (3) EXPECT · (4) EMIT · (5) LUXURIOUS · (6) PRACTICE · (7) LEISURE · (8) LIMIT' }],
          items: [
            gap('c1b-r3-1', 'vocabulary', 'SENSE', ['nonsensical', 'senseless'], 'The idea might seem nonsensical (absurd).'),
            gap('c1b-r3-2', 'vocabulary', 'PLEASANT', ['pleasures', 'pleasure', 'pleasantness'], 'After “the” we need a noun: the pleasures of long journeys.'),
            gap('c1b-r3-3', 'vocabulary', 'EXPECT', ['unexpectedly'], 'An adverb: appearing unexpectedly.'),
            gap('c1b-r3-4', 'vocabulary', 'EMIT', ['emissions'], 'Plural noun with “are”: emissions.'),
            gap('c1b-r3-5', 'vocabulary', 'LUXURIOUS', ['luxury'], 'A noun after “a”: a luxury.'),
            gap('c1b-r3-6', 'vocabulary', 'PRACTICE', ['impractical', 'unpractical'], 'Negative adjective: impractical for most working people.'),
            gap('c1b-r3-7', 'vocabulary', 'LEISURE', ['leisurely'], 'An adjective before a noun: a leisurely journey.'),
            gap('c1b-r3-8', 'vocabulary', 'LIMIT', ['limitations'], 'After “its” a noun: whatever its limitations.'),
          ],
        },
        {
          id: 'c1b-r4', section: 'reading', title: 'Part 4',
          instructions: 'For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between three and six words, including the word given.',
          items: [
            gap('c1b-r4-1', 'grammar', 'The concert was cancelled because very few tickets had been sold.\nLACK\nThe concert was cancelled ______ sales.', ['due to a lack of ticket', 'because of a lack of ticket', 'owing to a lack of ticket', 'due to the lack of ticket', 'because of the lack of ticket'], 'Due to / because of + a lack of + noun.'),
            gap('c1b-r4-2', 'grammar', 'I didn’t realise how difficult the job was until I started it.\nUNTIL\nIt was not ______ I realised how difficult the job was.', ['until I started it that', 'until I had started it that'], 'Cleft: It was not until … that …'),
            gap('c1b-r4-3', 'grammar', 'People say that the castle was built in the twelfth century.\nSAID\nThe castle ______ built in the twelfth century.', ['is said to have been'], 'Passive reporting: is said to have been + past participle.'),
            gap('c1b-r4-4', 'grammar', 'Nadia was so tired that she couldn’t finish the race.\nTOO\nNadia ______ finish the race.', ['was too tired to'], 'too + adjective + to-infinitive.'),
            gap('c1b-r4-5', 'grammar', 'You should book early, otherwise there may be no seats left.\nCASE\nYou should book early ______ no seats left.', ['in case there are', 'just in case there are'], 'In case = as a precaution against something happening.'),
            gap('c1b-r4-6', 'grammar', 'It doesn’t matter what you say; I won’t change my mind.\nWHATEVER\n______, I won’t change my mind.', ['Whatever you say', 'Whatever you may say'], 'Whatever + clause = it makes no difference what.'),
          ],
        },
        {
          id: 'c1b-r5', section: 'reading', title: 'Part 5',
          instructions: 'You are going to read an extract from a memoir by a former orchestra musician. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.',
          texts: [{ id: 'c1b-r5-text', label: 'The second violin', body: 'For twenty-two years I sat in the second violin section of a national orchestra, and for most of them I told people, if they asked, that I “played in an orchestra”. It was technically true and conveniently vague. What I rarely admitted, even to myself, was that I had spent my twenties preparing to be a soloist, and that the chair I occupied every evening was, in my own private accounting, a kind of defeat.\n\nThe second violins are the unglamorous engine of an orchestra. We rarely have the melody; our job is to fill in the harmony, to keep the rhythm steady, to support the more visible voices around us. Audiences do not come to hear us, and critics, if they mention us at all, do so only when something goes wrong. In my first years I played with the slightly sulky perfection of someone who believed she was wasting her talent. I was never late, never out of tune, and never once, I think, truly listening to anybody else.\n\nThe change, when it came, was not dramatic. A new principal conductor arrived, a quiet man who spoke little in rehearsals and conducted with small, almost hesitant gestures. For several weeks I assumed he was simply weak. Then, during a rehearsal of a symphony I had played perhaps thirty times, he stopped the orchestra and asked the second violins, alone, to play a passage I had always regarded as filler. We played it. He listened, said nothing for a long moment, and then asked us to play it again, “but this time as if the whole piece depended on it.”\n\nIt is hard to explain what happened next without sounding sentimental. We played the same notes, at the same speed, in the same key. But something in the sound shifted, and when the rest of the orchestra joined us, the familiar music seemed to stand on firmer ground. I remember looking up and seeing the principal oboist, a woman I had sat near for years and barely spoken to, turn round in her chair and smile at us.\n\nI would like to say that I was transformed overnight. In truth, it took years before I stopped measuring my career against the one I had imagined. But that rehearsal planted a question I could not get rid of: what if the value of what I did lay not in being heard, but in making others sound better? It is not a question that would have occurred to me as a student, when every competition and teacher had trained me to listen for my own sound above everyone else’s.\n\nWhen I retired last year, the orchestra’s youngest member, a nervous second violinist barely out of the conservatoire, asked me for advice. I found myself telling her the opposite of what I had been told at her age. Don’t try to be noticed, I said. Try to be indispensable. She looked at me with polite disbelief, exactly as I would have done. I suspect she will understand eventually — or perhaps she will become a soloist, and never need to.' }],
          items: [
            mc('c1b-r5-1', 'In the first paragraph, the writer suggests that she', ['was proud of the position she held in the orchestra.', 'privately saw her job as a failure to achieve her ambition.', 'had never wanted to be a soloist.', 'enjoyed explaining her work to other people.'], 1, 'She saw the chair as “a kind of defeat” in her “private accounting”.'),
            mc('c1b-r5-2', 'How does the writer describe her playing in her first years?', ['careless and often late', 'enthusiastic but inaccurate', 'technically correct but lacking awareness of others', 'admired by critics'], 2, 'Never late or out of tune, but “never once … truly listening to anybody else”.'),
            mc('c1b-r5-3', 'What was the writer’s first impression of the new conductor?', ['She thought he lacked authority.', 'She found him intimidating.', 'She thought he was too talkative.', 'She admired his gestures.'], 0, 'She “assumed he was simply weak”.'),
            mc('c1b-r5-4', 'What is suggested by the oboist turning round and smiling?', ['She found the second violins’ playing amusing.', 'She recognised that something had changed in their playing.', 'She wanted to start a conversation with the writer.', 'She disagreed with the conductor.'], 1, 'The sound shifted, and a colleague who rarely interacted with her reacted to it.'),
            mc('c1b-r5-5', 'According to the writer, the question raised by the rehearsal', ['was one her teachers had often discussed.', 'immediately changed how she saw her career.', 'contradicted the values of her training.', 'made her want to leave the orchestra.'], 2, 'Her training taught her to listen for her own sound; the question valued making others sound better. It took years to change her view.'),
            mc('c1b-r5-6', 'How does the writer expect the young violinist to react to her advice?', ['She will follow it immediately.', 'She will report it to the conductor.', 'She will decide to stop playing.', 'She may only appreciate it in time, if at all.'], 3, '“I suspect she will understand eventually — or perhaps … never need to.”'),
          ],
        },
        {
          id: 'c1b-r6', section: 'reading', title: 'Part 6',
          instructions: 'You are going to read four extracts from articles about banning phones in schools. For questions 37–40, choose from the writers A–D. The writers may be chosen more than once.',
          texts: [
            { id: 'A', label: 'A', body: 'Schools that have banned phones often report calmer corridors and more conversation at break times. These anecdotes are appealing, but they should be treated with caution: head teachers who introduce a ban have every reason to declare it a success. What is missing is careful, independent research comparing similar schools over several years. Until we have it, a ban is a reasonable experiment rather than a proven solution.' },
            { id: 'B', label: 'B', body: 'The argument that phones are essential learning tools is largely a myth. Very few lessons genuinely require a personal device, and where they do, schools can provide tablets. Meanwhile, the constant pull of notifications undermines concentration in ways that teachers notice every day. A ban is not a perfect answer, but it removes a distraction that young people have little chance of resisting on their own.' },
            { id: 'C', label: 'C', body: 'Banning phones may simply move the problem out of sight. Students who are not allowed to use devices at school still spend hours on them at home, often without any guidance. Rather than pretending the technology does not exist, schools should teach young people how to manage it. A ban may make lessons easier to run, but it leaves students no better prepared for adult life.' },
            { id: 'D', label: 'D', body: 'Much of the evidence offered for bans comes from the schools themselves, which is hardly neutral. Still, there is a reasonable case for limiting phone use during lessons, where distraction is obvious. The difficulty lies in enforcement: a policy that teachers must police all day risks turning them into security guards. Any restriction should therefore be simple, clear and supported by parents.' },
          ],
          options: [{ id: 'A', text: 'Writer A' }, { id: 'B', text: 'Writer B' }, { id: 'C', text: 'Writer C' }, { id: 'D', text: 'Writer D' }],
          items: [
            match('c1b-r6-1', 'reading', 'Which writer shares writer A’s doubts about who is providing the evidence in favour of bans?', 'D', 'D: evidence “comes from the schools themselves, which is hardly neutral”, like A’s point about head teachers.'),
            match('c1b-r6-2', 'reading', 'Which writer, unlike the others, does not support any kind of restriction?', 'C', 'C argues a ban moves the problem out of sight; A, B and D all accept some limit.'),
            match('c1b-r6-3', 'reading', 'Which writer expresses a similar view to writer B about the effect of phones on concentration?', 'D', 'D agrees distraction during lessons is obvious.'),
            match('c1b-r6-4', 'reading', 'Which writer takes a different view from writer C about whether young people can manage phones without outside control?', 'B', 'B says students have little chance of resisting on their own; C wants them taught to manage it.'),
          ],
        },
        {
          id: 'c1b-r7', section: 'reading', title: 'Part 7',
          instructions: 'You are going to read an article about a village that rebuilt its terraced fields. Six paragraphs have been removed from the article. Choose from the paragraphs A–G the one which fits each gap (41–46). There is one extra paragraph which you do not need to use.',
          texts: [
            { id: 'c1b-r7-text', label: 'Walls against the wind', body: 'For centuries, the people of a small village in the Anti-Atlas grew almonds, barley and argan on narrow terraces cut into the mountainside. Each terrace was held up by a dry-stone wall, built without mortar, and each wall needed repairing after every winter storm.\n\n(1)\n\nBy the time Brahim Oumouss returned from twenty years of working in Agadir, most of the terraces had collapsed. Soil had washed down into the valley, and the slopes that his grandfather had farmed were bare rock.\n\n(2)\n\nHe began with a single terrace behind his family’s house, working alone at weekends. The first wall fell down within a month. It was an elderly neighbour, one of the last people in the village who still knew the old technique, who finally showed him what he was doing wrong.\n\n(3)\n\nWord spread, and within two years a small group of returning migrants and young people from the village had joined him. They rebuilt more than fifty terraces and planted almond trees on each one.\n\n(4)\n\nThe effects went beyond farming. Because the terraces slow down rainwater, the village spring, which had dried up every summer for a decade, began to flow again all year round.\n\n(5)\n\nNot everything has gone smoothly. Some families who own land on the slopes now live in Europe and have been hard to contact, and a few have refused permission to rebuild.\n\n(6)\n\nBrahim is unbothered by the slow pace. “My grandfather’s walls lasted a hundred years,” he says. “If ours last half as long, that is enough.”' },
            { id: 'c1b-r7-options', label: 'Paragraphs', body: 'A — As young people left for the cities, however, there was nobody left to do this work, and one by one the walls began to fall.\nB — The secret, she explained, was to lean every stone slightly inwards, towards the mountain, so that the weight of the wall pushed against the slope rather than away from it.\nC — He had intended only to visit for a summer, but the sight of the ruined slopes made him decide to stay and try to repair them himself.\nD — The group has learnt to be patient, rebuilding only where agreement can be reached and leaving gaps where it cannot.\nE — The trees will take several years to produce a full harvest, but the first almonds were picked last autumn.\nF — Since then, two other villages in the region have asked the group to help them start similar projects.\nG — The government has now promised to pay for all the remaining terraces to be rebuilt by machine.' },
          ],
          options: 'ABCDEFG'.split('').map(id => ({ id, text: id })),
          items: [
            match('c1b-r7-1', 'reading', 'Gap (1)', 'A', 'The walls needed yearly repair; when young people left, nobody did it and the walls fell.'),
            match('c1b-r7-2', 'reading', 'Gap (2)', 'C', 'Brahim returns, sees the ruins and decides to stay; “He began with a single terrace” follows.'),
            match('c1b-r7-3', 'reading', 'Gap (3)', 'B', '“She explained” continues the elderly neighbour who showed him what he was doing wrong.'),
            match('c1b-r7-4', 'reading', 'Gap (4)', 'E', 'The almond trees they planted will take years; the first almonds were picked last autumn.'),
            match('c1b-r7-5', 'reading', 'Gap (5)', 'F', '“Since then” follows the spring flowing again: other villages want to copy the project.'),
            match('c1b-r7-6', 'reading', 'Gap (6)', 'D', 'Some owners refused, so the group rebuilds only where agreement is possible; Brahim accepts the slow pace. G contradicts the slow, manual work.'),
          ],
        },
        {
          id: 'c1b-r8', section: 'reading', title: 'Part 8',
          instructions: 'You are going to read about four people who changed their lives after a health scare. For questions 47–56, choose from the people (A–D). The people may be chosen more than once.',
          texts: [
            { id: 'A', label: 'A — Hassan, former taxi driver', body: 'For fifteen years I drove a taxi twelve hours a day and ate whatever I could find at petrol stations. When a mild heart attack put me in hospital at forty-four, the doctor was blunt: change, or the next one will be worse. I sold the taxi and now run a small café that serves the kind of food I should have been eating. My income has halved, and some days I miss the freedom of the road, but my children say I laugh more than I used to.' },
            { id: 'B', label: 'B — Nora, accountant', body: 'My problem was stress rather than diet. I was the person who answered emails at midnight and felt proud of it. After I fainted at a client meeting, I took a month off — the first real break in a decade — and realised that nobody had noticed how much I was doing because I had never said no. I kept the job but now leave at six, and I’ve started painting, something I loved as a child and had completely abandoned.' },
            { id: 'C', label: 'C — Karim, university lecturer', body: 'I was diagnosed with type 2 diabetes after a routine check-up, which came as a total surprise, since I felt fine. At first I treated it as a technical problem to be solved and read every study I could find. What actually made the difference was joining a walking group of people with the same condition. Their practical tips were more useful than all my research, and several of them have become close friends.' },
            { id: 'D', label: 'D — Laila, retired teacher', body: 'A fall on the stairs left me with a broken hip at sixty-eight, and I was told I might never walk without a stick. I refused to accept that. With the help of a physiotherapist who pushed me harder than any teacher ever pushed me, I walked unaided within a year. Last spring I completed a twenty-kilometre charity walk with my granddaughter — slowly, but all the way to the end.' },
          ],
          options: [{ id: 'A', text: 'Hassan' }, { id: 'B', text: 'Nora' }, { id: 'C', text: 'Karim' }, { id: 'D', text: 'Laila' }],
          items: [
            match('c1b-r8-1', 'reading', 'Which person was not expecting to have a health problem?', 'C', 'The diagnosis was “a total surprise, since I felt fine”.'),
            match('c1b-r8-2', 'reading', 'Which person accepted earning less money?', 'A', 'His income has halved.'),
            match('c1b-r8-3', 'reading', 'Which person returned to a childhood interest?', 'B', 'She started painting again.'),
            match('c1b-r8-4', 'reading', 'Which person rejected a professional’s prediction?', 'D', 'She was told she might never walk without a stick and refused to accept it.'),
            match('c1b-r8-5', 'reading', 'Which person learnt more from other people’s experience than from reading?', 'C', 'The walking group’s tips were more useful than his research.'),
            match('c1b-r8-6', 'reading', 'Which person realised that others were unaware of how hard they worked?', 'B', 'Nobody had noticed how much she was doing.'),
            match('c1b-r8-7', 'reading', 'Which person mentions a family member’s view of the change in them?', 'A', 'His children say he laughs more.'),
            match('c1b-r8-8', 'reading', 'Which person was helped by someone who was very demanding?', 'D', 'A physiotherapist pushed her harder than any teacher.'),
            match('c1b-r8-9', 'reading', 'Which person still sometimes misses their old life?', 'A', 'Some days he misses the freedom of the road.'),
            match('c1b-r8-10', 'reading', 'Which person made new friends as a result of their health problem?', 'C', 'Several people in the walking group became close friends.'),
          ],
        },
      ],
    },
    {
      id: 'writing', title: 'Writing', minutes: 90, weight: 20,
      parts: [
        {
          id: 'c1b-w1', section: 'writing', title: 'Part 1',
          instructions: 'You must answer this question. Write your answer in 220–260 words in an appropriate style.',
          texts: [{ id: 'c1b-w1-task', label: 'Essay task', body: 'Your class has watched a documentary about how young people can be prepared for the world of work. You have made the notes below.\n\nHow can schools best prepare young people for work?\n• work experience placements\n• teaching practical skills such as managing money\n• careers advice\n\nSome opinions expressed in the documentary:\n“A week in an office teaches you more than a year in a classroom.”\n“Schools should teach knowledge, not job skills.”\n“Most careers advice is out of date before it is given.”\n\nWrite an essay discussing TWO of the methods in your notes. You should explain which method is more effective, giving reasons in support of your answer. You may, if you wish, make use of the opinions expressed in the documentary, but you should use your own words as far as possible.' }],
          items: [{ id: 'c1b-w1', kind: 'writing', skill: 'writing', prompt: 'Write your essay.', points: ['Discuss two of the three methods.', 'Explain which method is more effective and why.', 'Use your own words, not the quoted opinions.'], minWords: 220, maxWords: 260, marks: 20 }],
        },
        {
          id: 'c1b-w2', section: 'writing', title: 'Part 2', chooseOne: true,
          instructions: 'Write an answer to ONE of the questions in this part. Write your answer in 220–260 words in an appropriate style.',
          items: [
            { id: 'c1b-w2-report', kind: 'writing', skill: 'writing', prompt: 'You recently took part in an international student exchange programme. The organisers have asked you to write a report evaluating the programme, saying what worked well and what could be improved, and recommending whether it should continue next year.', points: ['Evaluate the programme.', 'Say what worked and what could be improved.', 'Make a recommendation; use headings.'], minWords: 220, maxWords: 260, marks: 20 },
            { id: 'c1b-w2-review', kind: 'writing', skill: 'writing', prompt: 'A travel website has asked readers to review a place they visited that was very different from what they expected. Write a review describing the place, explaining how it differed from your expectations and saying who you would recommend it to.', points: ['Describe the place.', 'Explain how it differed from your expectations.', 'Say who it would suit, with reasons.'], minWords: 220, maxWords: 260, marks: 20 },
            { id: 'c1b-w2-proposal', kind: 'writing', skill: 'writing', prompt: 'Your town has received money to improve life for older residents and has asked for proposals. Write a proposal describing the needs of older people in your town, suggesting how the money should be spent and explaining the benefits for the whole community.', points: ['Describe the current needs.', 'Suggest how to spend the money.', 'Explain the wider benefits; use headings.'], minWords: 220, maxWords: 260, marks: 20 },
          ],
        },
      ],
    },
    {
      id: 'listening', title: 'Listening', minutes: 40, weight: 20,
      parts: [
        {
          id: 'c1b-l1', section: 'listening', title: 'Part 1', plays: 2,
          instructions: 'You will hear three different extracts. For questions 1–6, choose the answer (A, B or C) which fits best according to what you hear. There are two questions for each extract.',
          recordings: [{ id: 'c1b-l1', turns: [
            { speaker: 'Narrator', text: 'Extract one. You hear two friends talking about a novel they have both read.' },
            { speaker: 'Man', text: 'Everyone kept telling me the ending was shocking, so I spent the whole book waiting for it. When it came, it felt almost predictable — I’d guessed it by chapter ten.' },
            { speaker: 'Woman', text: 'That’s the danger of hearing too much in advance. For me the ending wasn’t the point anyway. What stayed with me was the grandmother — she only appears in three chapters, but she’s the one I keep thinking about.' },
            { speaker: 'Narrator', text: 'Extract two. You hear a researcher talking about a study on remote work.' },
            { speaker: 'Researcher', text: 'We expected people working from home to report feeling isolated, and many did. What surprised us was that productivity depended far less on location than on whether people had a clear end to their working day. Those who kept working into the evening were less productive overall, not more. If I had one message for employers, it would be to protect the boundaries of the day rather than worry about where the work happens.' },
            { speaker: 'Narrator', text: 'Extract three. You hear two colleagues discussing a training course.' },
            { speaker: 'Woman', text: 'Honestly, the content was fine, but most of it I already knew. I could have read it in an afternoon.' },
            { speaker: 'Man', text: 'I felt the same at first. But the discussions with people from other departments were worth the time on their own — I understood for the first time why sales and finance are always arguing. I’d go again just for that.' },
          ] }],
          items: [
            lc('c1b-l1-1', 'Extract 1 — Why was the man disappointed by the novel?', ['He found the ending too shocking.', 'He had worked out the ending early.', 'He did not like the characters.'], 1, 'He had guessed the ending by chapter ten.'),
            lc('c1b-l1-2', 'Extract 1 — What does the woman say about the grandmother?', ['She is the most memorable character for her.', 'She appears in too few chapters.', 'She makes the ending predictable.'], 0, 'She keeps thinking about the grandmother.'),
            lc('c1b-l1-3', 'Extract 2 — What did the study find about productivity?', ['It was higher in the office.', 'It depended mainly on having a clear end to the day.', 'It rose when people worked in the evening.'], 1, 'Productivity depended on a clear end to the working day.'),
            lc('c1b-l1-4', 'Extract 2 — What does the researcher advise employers to do?', ['bring staff back to the office', 'protect the limits of the working day', 'help staff feel less isolated'], 1, '“Protect the boundaries of the day.”'),
            lc('c1b-l1-5', 'Extract 3 — What is the woman’s opinion of the course?', ['It covered too much material.', 'It taught her little that was new.', 'It was badly organised.'], 1, 'She already knew most of it.'),
            lc('c1b-l1-6', 'Extract 3 — What did the man value most about the course?', ['learning from the trainer', 'the course materials', 'talking to colleagues from other departments'], 2, 'The discussions with other departments were worth the time.'),
          ],
        },
        {
          id: 'c1b-l2', section: 'listening', title: 'Part 2', plays: 2,
          instructions: 'You will hear a woman called Zineb talking about her work as a sound designer for films. For questions 7–14, complete the sentences with a word or short phrase.',
          recordings: [{ id: 'c1b-l2', turns: [{ speaker: 'Zineb', text: 'I’ve been a sound designer for nearly ten years, though I trained originally as a pianist. My move into film happened almost by chance, when a director friend needed someone to record street noise for a short documentary and couldn’t afford a professional. People assume the hardest sounds to create are explosions or monsters, but in my experience it’s silence. A truly silent room on film sounds false, so we add a very quiet layer of background noise that audiences never consciously notice. A lot of the sounds you hear aren’t what they seem. In my last film, the sound of footsteps in snow was actually made by squeezing a bag of cornflour. I keep a library of more than forty thousand recordings, which I’ve been collecting since I started. My favourite place to record is the old medina in Fez, because the narrow streets create a kind of natural echo you can’t find anywhere else. The tool I rely on most isn’t a microphone at all, it’s a good pair of headphones. Working conditions can be tough — on one project I spent a whole night in a forest waiting for a particular owl to call. For anyone hoping to do this job, my advice is to train your ears before you buy any equipment: go for a walk and try to name every sound you hear. My next project is a film about deep-sea fishermen, which means I’ll be spending a month at sea.' }] }],
          items: [
            gap('c1b-l2-1', 'listening', 'Zineb originally trained as a ______.', ['pianist', 'piano player'], '“I trained originally as a pianist.”'),
            gap('c1b-l2-2', 'listening', 'Her first film job was recording ______ for a documentary.', ['street noise', 'street noises', 'street sounds', 'noise'], '“To record street noise for a short documentary.”'),
            gap('c1b-l2-3', 'listening', 'She says the hardest sound to create is ______.', ['silence'], '“It’s silence.”'),
            gap('c1b-l2-4', 'listening', 'The sound of footsteps in snow was made with a bag of ______.', ['cornflour', 'corn flour', 'cornstarch'], '“Squeezing a bag of cornflour.”'),
            gap('c1b-l2-5', 'listening', 'Her library contains more than ______ recordings.', ['40,000', '40000', 'forty thousand', '40 000'], '“More than forty thousand recordings.”'),
            gap('c1b-l2-6', 'listening', 'She likes recording in Fez because the streets create a natural ______.', ['echo'], '“A kind of natural echo.”'),
            gap('c1b-l2-7', 'listening', 'The tool she relies on most is a good pair of ______.', ['headphones'], '“A good pair of headphones.”'),
            gap('c1b-l2-8', 'listening', 'Her next film is about deep-sea ______.', ['fishermen', 'fishing', 'fishers'], '“A film about deep-sea fishermen.”'),
          ],
        },
        {
          id: 'c1b-l3', section: 'listening', title: 'Part 3', plays: 2,
          instructions: 'You will hear an interview with a chef called Amine Tazi about reducing food waste in restaurants. For questions 15–20, choose the answer (A, B, C or D) which fits best according to what you hear.',
          recordings: [{ id: 'c1b-l3', turns: [
            { speaker: 'Interviewer', text: 'Amine, your restaurant claims to waste almost nothing. How did that start?' },
            { speaker: 'Amine', text: 'With embarrassment, really. A few years ago a student did a project in our kitchen and weighed everything we threw away for a week. When she showed me the figure, I couldn’t believe it. I had always thought of us as careful.' },
            { speaker: 'Interviewer', text: 'What was the first change you made?' },
            { speaker: 'Amine', text: 'We stopped printing the menu. Instead, we write it on a board every morning based on what we already have. It sounds small, but it reversed the whole logic of the kitchen: we cook from the fridge, not from a list.' },
            { speaker: 'Interviewer', text: 'Didn’t customers complain about not knowing what would be available?' },
            { speaker: 'Amine', text: 'A few did at first. But most of them found it exciting. Regulars now come back specifically because the menu is never the same twice. What I underestimated was how much it would demand from the cooks — they have to be far more creative than when they followed fixed recipes.' },
            { speaker: 'Interviewer', text: 'Is it more expensive to run a kitchen this way?' },
            { speaker: 'Amine', text: 'The opposite. Our food costs fell by about a fifth in the first year. The investment is in training and in time — planning takes longer. But financially it makes sense, which I think is the argument that persuades other restaurant owners more than any environmental one.' },
            { speaker: 'Interviewer', text: 'Are there things you still can’t avoid wasting?' },
            { speaker: 'Amine', text: 'Plate waste is the hardest. We can control what happens in the kitchen, but not what customers leave. We’ve reduced our portion sizes and offer extra bread for free, and that has helped, but it’s never zero.' },
            { speaker: 'Interviewer', text: 'What would you say to a young chef?' },
            { speaker: 'Amine', text: 'Learn to cook with what you have, not with what you want. Anyone can make a good meal with unlimited ingredients. The real skill is making something good from what’s left at the end of the week.' },
          ] }],
          items: [
            mc('c1b-l3-1', 'How did Amine feel when he learnt how much his kitchen wasted?', ['angry with his staff', 'surprised and embarrassed', 'unconvinced by the figures', 'proud of his progress'], 1, 'He couldn’t believe it; it started “with embarrassment”.'),
            mc('c1b-l3-2', 'What effect did stopping the printed menu have?', ['Customers ordered less food.', 'The kitchen began cooking from what was available.', 'The restaurant had to buy more ingredients.', 'Cooks followed recipes more closely.'], 1, '“We cook from the fridge, not from a list.”'),
            mc('c1b-l3-3', 'What did Amine underestimate?', ['how customers would react', 'how long the change would take', 'how much the menu would cost', 'how much creativity his cooks would need'], 3, 'It demanded far more creativity from the cooks.'),
            mc('c1b-l3-4', 'What argument does Amine think convinces other restaurant owners most?', ['the environmental one', 'the financial one', 'the effect on staff', 'customer demand'], 1, 'Financially it makes sense, which persuades owners more than environmental arguments.'),
            mc('c1b-l3-5', 'What does Amine say about plate waste?', ['It has been completely solved.', 'It is caused by large portions in other restaurants.', 'It has been reduced but cannot be eliminated.', 'It is the cooks’ responsibility.'], 2, 'Smaller portions and free bread helped, “but it’s never zero”.'),
            mc('c1b-l3-6', 'What is Amine’s advice to young chefs?', ['Use the best ingredients you can afford.', 'Plan menus a week in advance.', 'Learn to cook well with limited ingredients.', 'Follow classic recipes closely.'], 2, '“Learn to cook with what you have, not with what you want.”'),
          ].map(i => ({ ...i, skill: 'listening' as const })),
        },
        {
          id: 'c1b-l4a', section: 'listening', title: 'Part 4 — Task 1', plays: 2,
          instructions: 'You will hear five short extracts in which people talk about learning something new as an adult. For questions 21–25, choose from the list (A–H) the main reason each speaker gives for starting. Use each letter only once. There are three extra letters.',
          options: [
            { id: 'A', text: 'a medical recommendation' }, { id: 'B', text: 'to support their career' }, { id: 'C', text: 'a long-held ambition' }, { id: 'D', text: 'to be part of a family member’s interest' },
            { id: 'E', text: 'to meet a partner' }, { id: 'F', text: 'to earn extra money' }, { id: 'G', text: 'to have something of their own after a change in life' }, { id: 'H', text: 'a friend’s suggestion' },
          ],
          recordings: [{ id: 'c1b-l4a', turns: TURNS }],
          items: [
            match('c1b-l4-1', 'listening', 'Speaker 1', 'D', 'Her daughter started lessons and she signed up too.'),
            match('c1b-l4-2', 'listening', 'Speaker 2', 'A', 'His doctor told him he needed to move more.'),
            match('c1b-l4-3', 'listening', 'Speaker 3', 'C', 'She had always wanted to speak Japanese.'),
            match('c1b-l4-4', 'listening', 'Speaker 4', 'G', 'After her divorce she needed something that was hers.'),
            match('c1b-l4-5', 'listening', 'Speaker 5', 'B', 'He could see where the industry was heading.'),
          ],
        },
        {
          id: 'c1b-l4b', section: 'listening', title: 'Part 4 — Task 2', plays: 2,
          instructions: 'Listen to the same five speakers. For questions 26–30, choose from the list (A–H) what each speaker found most difficult. Use each letter only once. There are three extra letters.',
          options: [
            { id: 'A', text: 'the cost' }, { id: 'B', text: 'finding the time' }, { id: 'C', text: 'overcoming fear' }, { id: 'D', text: 'the slow progress at the start' },
            { id: 'E', text: 'remembering what they had learnt' }, { id: 'F', text: 'the teacher’s methods' }, { id: 'G', text: 'joining an established group' }, { id: 'H', text: 'physical pain' },
          ],
          recordings: [{ id: 'c1b-l4b', turns: TURNS }],
          items: [
            match('c1b-l4-6', 'listening', 'Speaker 1', 'D', 'It took a long time before she sounded anything other than terrible.'),
            match('c1b-l4-7', 'listening', 'Speaker 2', 'C', 'Trusting the rope: his body told him not to let go.'),
            match('c1b-l4-8', 'listening', 'Speaker 3', 'E', 'She keeps forgetting the characters she learnt last week.'),
            match('c1b-l4-9', 'listening', 'Speaker 4', 'G', 'Walking into a room where everyone already knew each other.'),
            match('c1b-l4-10', 'listening', 'Speaker 5', 'B', 'Finding the time with a full-time job and two children.'),
          ],
        },
      ],
    },
    {
      id: 'speaking', title: 'Speaking', minutes: 15, weight: 20,
      parts: [
        {
          id: 'c1b-s1', section: 'speaking', title: 'Part 1 — Interview',
          instructions: 'Answer the examiner’s questions. Develop your answers with reasons and examples.',
          items: [{ id: 'c1b-s1', kind: 'speaking', skill: 'speaking', prompt: 'Let’s talk about you.', questions: ['What has been the most useful thing you have learnt outside school or university?', 'How do you usually make important decisions?', 'Which period of history would you most like to have lived in, and why?'], prepSeconds: 20, speakSeconds: 120 }],
        },
        {
          id: 'c1b-s2', section: 'speaking', title: 'Part 2 — Long turn',
          instructions: 'Here are three situations. Choose two of them. Compare them, and say what the people might be finding difficult and how they might be feeling. Talk for about one minute.',
          texts: [{ id: 'c1b-s2-photos', label: 'The pictures', body: 'Picture 1: A young man practising a speech alone in front of a mirror the night before a wedding.\nPicture 2: A woman carrying a heavy backpack up a steep mountain path in thick fog.\nPicture 3: A family packing boxes in an empty flat on the day they move house.' }],
          items: [{ id: 'c1b-s2', kind: 'speaking', skill: 'speaking', prompt: 'Compare two of the situations. What might the people be finding difficult? How might they be feeling?', questions: ['Which two situations have you chosen?', 'What might the people be finding difficult?', 'How might they be feeling?', 'Which situation would you find hardest, and why?'], prepSeconds: 30, speakSeconds: 75 }],
        },
        {
          id: 'c1b-s3', section: 'speaking', title: 'Part 3 — Collaborative task',
          instructions: 'Some people say that young people today face more pressure than previous generations. Talk about how these things might put pressure on young people, then decide which causes the most pressure. (In the real exam you discuss this with a partner; here you answer alone.)',
          texts: [{ id: 'c1b-s3-ideas', label: 'Ideas', body: 'How might these things put pressure on young people?\n• exams and grades\n• social media\n• finding a job\n• the cost of housing\n• family expectations' }],
          items: [{ id: 'c1b-s3', kind: 'speaking', skill: 'speaking', prompt: 'Discuss the ideas and decide which causes the most pressure.', questions: ['How might each of these put pressure on young people?', 'Are some of these pressures new, or have they always existed?', 'Which causes the most pressure, and why?'], prepSeconds: 45, speakSeconds: 180 }],
        },
        {
          id: 'c1b-s4', section: 'speaking', title: 'Part 4 — Discussion',
          instructions: 'Answer the questions, giving and justifying your opinions.',
          items: [{ id: 'c1b-s4', kind: 'speaking', skill: 'speaking', prompt: 'Let’s discuss young people and the future.', questions: ['Is it harder to be young today than it was for your parents’ generation? Why?', 'Should schools spend more time teaching students how to cope with stress?', 'How far should parents influence their children’s choice of career?', 'What do you think will be the biggest challenge for the next generation?'], prepSeconds: 20, speakSeconds: 150 }],
        },
      ],
    },
  ],
};
