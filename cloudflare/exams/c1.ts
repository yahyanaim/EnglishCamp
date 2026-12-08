import type { ExamPaper } from './types';

/**
 * C1 end-of-programme exam, form 1.
 * Format follows Cambridge English C1 Advanced (Reading and Use of English: 1 hour 30 minutes, 8 parts, 56 questions;
 * Writing: 1 hour 30 minutes, a compulsory essay and one task chosen from three, 220–260 words; Listening: about
 * 40 minutes, 4 parts, 30 questions, heard twice; Speaking: 4 parts, about 15 minutes). Paper weights follow the
 * official exam: Reading and Use of English 40%, the other papers 20% each. In Listening Parts 1 and 4 the
 * extracts are played as one recording. Photos are replaced by written descriptions and the paired tasks are
 * answered alone. All texts, recordings and questions are original EnglishCamp material.
 */
const L = 'ABCDEFGH';
const mc = (id: string, prompt: string, options: string[], answer: number, explanation: string) =>
  ({ id, kind: 'choice' as const, skill: 'reading' as const, prompt, choices: options.map((text, i) => ({ id: L[i], text })), answer: L[answer], explanation });
const ue = (id: string, skill: 'grammar' | 'vocabulary', prompt: string, options: string[], answer: number, explanation: string) => ({ ...mc(id, prompt, options, answer, explanation), skill });
const gap = (id: string, skill: 'grammar' | 'vocabulary' | 'listening', prompt: string, answers: string[], explanation: string) => ({ id, kind: 'gap' as const, skill, prompt, answers, explanation });
const lc = (id: string, prompt: string, options: string[], answer: number, explanation: string) => ({ ...mc(id, prompt, options, answer, explanation), skill: 'listening' as const });
/** The five speakers of Listening Part 4, heard for both tasks. */
const TURNS = [
            { speaker: 'Speaker 1', text: 'My husband was offered a post at a hospital in Montreal, and it seemed too good for him to turn down, so I came along. The French was my real headache — I’d studied it at school, but Québécois French was another thing entirely. It took me a year before I stopped smiling and nodding at things I didn’t understand.' },
            { speaker: 'Speaker 2', text: 'After ten years in a bank in Casablanca, I was exhausted. I wanted a slower life, so I moved to a village in Portugal. People are friendly, but making real friends has been harder than I imagined — everyone already has their circle, and I’m still on the outside after three years.' },
            { speaker: 'Speaker 3', text: 'I went to Germany for a master’s degree and ended up staying. The course itself was fine. What nearly sent me home was the paperwork — residence permits, health insurance, registration — every office wanted a document from another office.' },
            { speaker: 'Speaker 4', text: 'Honestly, I couldn’t afford to keep living in London. Rents were eating most of my salary, so I moved to Lisbon, where my money goes much further. Finding a flat, though, was a nightmare — everything good went within hours, and landlords wanted references I didn’t have.' },
            { speaker: 'Speaker 5', text: 'My company opened an office in Dubai and asked if I’d lead the team — a promotion I’d never have got at home. The heat in summer is something else, but what really took adjusting to was the way people work: decisions take a long time, and relationships matter more than deadlines.' },
          ];
const match = (id: string, skill: 'reading' | 'listening', prompt: string, answer: string, explanation: string) => ({ id, kind: 'choice' as const, skill, prompt, answer, explanation });

export const C1_PAPER: ExamPaper = {
  id: 'c1-form-1',
  level: 'C1',
  version: 1,
  title: 'C1 end-of-programme exam',
  modelledOn: { exam: 'Cambridge English C1 Advanced', formatSource: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/advanced/format/' },
  sections: [
    {
      id: 'reading', title: 'Reading and Use of English', minutes: 90, weight: 40,
      parts: [
        {
          id: 'c1-r1', section: 'reading', title: 'Part 1',
          instructions: 'For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.',
          texts: [{ id: 'c1-r1-text', label: 'The quiet power of boredom', body: 'We tend to (1) boredom as something to be avoided at all costs, filling every spare moment with a glance at our phones. Yet psychologists are increasingly (2) the view that a little boredom may be good for us. When the mind has nothing to (3) on, it starts to wander, and it is in these unplanned moments that many people (4) up with their most original ideas.\n\nOne study asked participants to copy numbers from a phone book before completing a creative task. (5) to expectations, those who had done the dull exercise produced more inventive answers than those who had not. The researchers stopped (6) of claiming that boredom guarantees creativity, but they suggested that constantly (7) our attention may come at a price. Perhaps, they concluded, we should (8) ourselves to do nothing more often.' }],
          items: [
            ue('c1-r1-1', 'vocabulary', 'Gap (1)', ['regard', 'consider', 'think', 'deem'], 0, 'Regard something as something: only regard takes “as” here without “to be”.'),
            ue('c1-r1-2', 'vocabulary', 'Gap (2)', ['taking', 'having', 'making', 'holding'], 0, 'Take the view that… is the fixed expression.'),
            ue('c1-r1-3', 'vocabulary', 'Gap (3)', ['focus', 'attend', 'look', 'aim'], 0, 'Nothing to focus on: only focus takes on with this meaning.'),
            ue('c1-r1-4', 'vocabulary', 'Gap (4)', ['come', 'think', 'bring', 'make'], 0, 'Come up with an idea.'),
            ue('c1-r1-5', 'vocabulary', 'Gap (5)', ['Contrary', 'Opposite', 'Against', 'Reverse'], 0, 'Contrary to expectations is the fixed phrase.'),
            ue('c1-r1-6', 'vocabulary', 'Gap (6)', ['short', 'far', 'away', 'apart'], 0, 'Stop short of doing something = not go as far as.'),
            ue('c1-r1-7', 'vocabulary', 'Gap (7)', ['dividing', 'cutting', 'breaking', 'parting'], 0, 'Dividing our attention between many things.'),
            ue('c1-r1-8', 'vocabulary', 'Gap (8)', ['allow', 'let', 'make', 'have'], 0, 'Allow ourselves to do: only allow takes the to-infinitive here.'),
          ],
        },
        {
          id: 'c1-r2', section: 'reading', title: 'Part 2',
          instructions: 'For questions 9–16, read the text below and think of the word which best fits each gap. Use only one word in each gap.',
          texts: [{ id: 'c1-r2-text', label: 'The language of bees', body: 'Honeybees have a remarkable way of telling one another (1) to find food. A bee that has discovered a good source of flowers returns to the hive and performs a so-called waggle dance. The angle of the dance shows the direction of the food in relation to the sun, (2) its length indicates the distance.\n\n(3) is particularly striking is that other bees seem to understand the dance even in the dark of the hive, (4) they follow it by touch. For a long time, scientists assumed this behaviour was entirely instinctive. Recent research, (5), suggests that young bees learn to dance more accurately by watching older ones. Bees that grow up (6) any experienced dancers around make more mistakes, although they improve with time.\n\nThe findings raise the possibility that (7) as tiny as an insect may pass on knowledge in a way not unlike culture. Few researchers would go (8) far as to call it a language, but the comparison is hard to resist.' }],
          items: [
            gap('c1-r2-1', 'grammar', 'Gap (1)', ['where'], 'Telling one another where to find food.'),
            gap('c1-r2-2', 'grammar', 'Gap (2)', ['while', 'whilst', 'whereas'], 'A contrast between two parts of the dance: while its length indicates the distance.'),
            gap('c1-r2-3', 'grammar', 'Gap (3)', ['what'], 'What is particularly striking is…: a cleft sentence.'),
            gap('c1-r2-4', 'grammar', 'Gap (4)', ['as', 'because', 'since'], 'A reason: as they follow it by touch.'),
            gap('c1-r2-5', 'grammar', 'Gap (5)', ['however'], 'Contrast with the earlier assumption, between commas.'),
            gap('c1-r2-6', 'grammar', 'Gap (6)', ['without'], 'Grow up without any experienced dancers around.'),
            gap('c1-r2-7', 'grammar', 'Gap (7)', ['something', 'creatures', 'animals', 'anything'], 'Something as tiny as an insect.'),
            gap('c1-r2-8', 'grammar', 'Gap (8)', ['so', 'as'], 'Go so far as to (or as far as to) call it a language.'),
          ],
        },
        {
          id: 'c1-r3', section: 'reading', title: 'Part 3',
          instructions: 'For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in each gap.',
          texts: [
            { id: 'c1-r3-text', label: 'Rethinking the open-plan office', body: 'Open-plan offices were once promoted as a way to encourage (1) between colleagues. In practice, many employees find them a source of constant (2). Studies have shown that when people can hear others talking, their (3) can fall significantly, especially on tasks that require careful reading or writing.\n\nThe problem is not simply noise. Workers in open spaces often feel (4) watched, and some respond by wearing headphones all day, which makes them even less (5) than before. Companies are now experimenting with (6) designs, combining shared areas with quiet rooms that can be booked in advance. Such changes may seem (7), but for many staff they make a (8) difference to how they feel at the end of the day.' },
            { id: 'c1-r3-words', label: 'Words in capitals', body: '(1) COLLABORATE · (2) DISTRACT · (3) PRODUCE · (4) CONSTANT · (5) APPROACH · (6) FLEX · (7) SIGNIFY · (8) MEASURE' },
          ],
          items: [
            gap('c1-r3-1', 'vocabulary', 'COLLABORATE', ['collaboration'], 'Encourage + noun: collaboration.'),
            gap('c1-r3-2', 'vocabulary', 'DISTRACT', ['distraction', 'distractions'], 'A source of constant distraction.'),
            gap('c1-r3-3', 'vocabulary', 'PRODUCE', ['productivity'], 'Their productivity can fall.'),
            gap('c1-r3-4', 'vocabulary', 'CONSTANT', ['constantly'], 'An adverb before watched: constantly.'),
            gap('c1-r3-5', 'vocabulary', 'APPROACH', ['approachable'], 'Less approachable = less easy to talk to.'),
            gap('c1-r3-6', 'vocabulary', 'FLEX', ['flexible'], 'Experimenting with flexible designs: adjective.'),
            gap('c1-r3-7', 'vocabulary', 'SIGNIFY', ['insignificant'], 'Such changes may seem insignificant, but… (contrast).'),
            gap('c1-r3-8', 'vocabulary', 'MEASURE', ['measurable', 'immeasurable'], 'A measurable difference (or an immeasurable one).'),
          ],
        },
        {
          id: 'c1-r4', section: 'reading', title: 'Part 4',
          instructions: 'For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between three and six words, including the word given.',
          items: [
            gap('c1-r4-1', 'grammar', 'I had no idea that the museum was closed on Mondays.\nAWARE\nI ______ the museum was closed on Mondays.', ['was not aware that', 'wasn’t aware that', 'wasn\'t aware that', 'was unaware that'], 'Be (not) aware that = know.'),
            gap('c1-r4-2', 'grammar', 'It’s possible that the parcel was delivered to the wrong address.\nMAY\nThe parcel ______ to the wrong address.', ['may have been delivered'], 'May have been + past participle: a possibility about the past, passive.'),
            gap('c1-r4-3', 'vocabulary', 'The rain was so heavy that the match was postponed.\nSUCH\nThere ______ that the match was postponed.', ['was such heavy rain', 'was such a heavy rain'], 'Such + (adjective) + noun + that.'),
            gap('c1-r4-4', 'grammar', 'She only realised how serious the problem was when she read the report.\nUNTIL\nIt ______ the report that she realised how serious the problem was.', ['was not until she read', 'wasn’t until she read', 'wasn\'t until she read', 'was not until she had read', 'wasn’t until she had read', 'wasn\'t until she had read'], 'It was not until… that: emphasis on the time.'),
            gap('c1-r4-5', 'vocabulary', 'Everyone agreed with the plan except Omar.\nEXCEPTION\nWith ______ Omar, everyone agreed with the plan.', ['the exception of'], 'With the exception of = except.'),
            gap('c1-r4-6', 'grammar', 'You should have told me you were coming.\nOUGHT\nYou ______ me you were coming.', ['ought to have told'], 'Ought to have + past participle = criticism of a past action.'),
          ],
        },
        {
          id: 'c1-r5', section: 'reading', title: 'Part 5',
          instructions: 'You are going to read an extract from a memoir by a translator. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.',
          texts: [{ id: 'c1-r5-text', label: 'Between two languages', body: 'People who learn that I translate novels for a living often ask whether I am a writer who failed or a reader who succeeded. The question is meant as a joke, but it touches on something I have never quite resolved. A translator is neither the author of the book nor simply its first reader; she occupies an uncomfortable middle ground, responsible for every word yet entitled to none of them.\n\nMy first commission came almost by accident. A small publisher needed someone to translate a collection of short stories from Arabic into English, and the person they had hired had withdrawn at the last minute. I had never translated anything longer than a letter, but I was young enough to mistake confidence for competence, and I said yes before I could think better of it. The first story took me a month. When I sent it to the editor, she returned it covered in comments, the most memorable of which read simply: “Accurate. Now make it sound like a person wrote it.”\n\nThat sentence has stayed with me for twenty years. In those early days I believed fidelity meant matching each word of the original with an equivalent in English. The result was faithful in the way a photograph of a meal is faithful to its taste. What I had to learn — slowly, and with a good deal of embarrassment — was that the real task is to recreate the effect of the text: its rhythm, its humour, the slight tension in a line of dialogue. Sometimes that means departing from the literal meaning in order to remain loyal to the intention.\n\nThis is where translators get into trouble. Readers who compare the two versions may accuse us of taking liberties, while authors occasionally feel that their voice has been replaced by ours. I have been on the receiving end of both complaints. The most painful came from a writer I admired enormously, who wrote to tell me that my translation of her novel was “very beautiful and not quite mine”. I spent weeks re-reading it, and eventually concluded that she was right about one chapter and wrong about the rest. We are still friends.\n\nThe question I am asked most often now is whether machines will soon make my job unnecessary. I am less worried than people expect. Automatic translation is astonishingly good at the sentence, but a novel is not a collection of sentences any more than a house is a collection of bricks. What a machine cannot yet do is decide which of a dozen correct versions is the right one for this character, on this page, at this moment in the story. Until it can, I suspect there will still be a place for someone who lives uncomfortably between two languages.' }],
          items: [
            mc('c1-r5-1', 'What does the writer suggest about the question in the first paragraph?', ['It is too personal to answer.', 'It reflects a real uncertainty about her role.', 'It shows that people misunderstand reading.', 'It is one she finds offensive.'], 1, 'It “touches on something I have never quite resolved”: the translator’s uncertain position.'),
            mc('c1-r5-2', 'Why did the writer accept her first commission?', ['She had translated many stories before.', 'She was more confident than experienced.', 'The publisher was a close friend.', 'She needed the money urgently.'], 1, '“Young enough to mistake confidence for competence.”'),
            mc('c1-r5-3', 'What did the editor’s comment mean?', ['The translation contained errors.', 'The translation was correct but sounded unnatural.', 'The translation was too long.', 'The writer should change the story.'], 1, '“Accurate. Now make it sound like a person wrote it.”'),
            mc('c1-r5-4', 'The comparison with “a photograph of a meal” in paragraph 3 shows that the early translations', ['were technically precise but lacked the original’s effect.', 'were attractive but inaccurate.', 'were too detailed.', 'were difficult to read quickly.'], 0, 'Faithful in form but missing the experience (the taste) of the original.'),
            mc('c1-r5-5', 'How did the writer respond to the novelist’s criticism?', ['She refused to discuss it.', 'She accepted it completely.', 'She decided it was partly justified.', 'She ended their friendship.'], 2, 'She concluded the novelist was right about one chapter and wrong about the rest.'),
            mc('c1-r5-6', 'What is the writer’s view of machine translation?', ['It will soon replace literary translators.', 'It is poor even at the level of sentences.', 'It cannot yet make the choices a novel requires.', 'It should not be used for novels at all.'], 2, 'It cannot yet choose the right version for this character, page and moment.'),
          ],
        },
        {
          id: 'c1-r6', section: 'reading', title: 'Part 6',
          instructions: 'You are going to read four extracts from articles about the four-day working week. For questions 37–40, choose from the writers A–D. The writers may be chosen more than once.',
          texts: [
            { id: 'A', label: 'A', body: 'Trials of a four-day week have produced impressive headlines, with staff reporting less stress and managers claiming no loss of output. Yet most trials have involved office-based firms that volunteered to take part, which makes the results less convincing than they appear. A hospital or a factory cannot simply close on Fridays, and the policy may widen the gap between those who can benefit and those who cannot.' },
            { id: 'B', label: 'B', body: 'The evidence from carefully designed trials is now strong enough to take seriously. Productivity held steady in most participating companies, and staff turnover fell sharply. The challenge is not whether the model works but how it can be adapted for sectors such as healthcare, where shifts would need to be reorganised rather than simply shortened.' },
            { id: 'C', label: 'C', body: 'Supporters of the four-day week often talk as though productivity were the only thing that mattered. But many people value the routine and social contact of work, and a compressed week can mean longer, more exhausting days. Before governments promote the idea, they should ask workers what they actually want, rather than assume that everyone longs for a three-day weekend.' },
            { id: 'D', label: 'D', body: 'Much of the scepticism comes from the voluntary nature of early trials, and the criticism is fair. However, later studies included companies of very different types, and the results were broadly similar. What remains unclear is whether the benefits last: a novelty that boosts morale for six months may not do so for five years.' },
          ],
          options: [{ id: 'A', text: 'Writer A' }, { id: 'B', text: 'Writer B' }, { id: 'C', text: 'Writer C' }, { id: 'D', text: 'Writer D' }],
          items: [
            match('c1-r6-1', 'reading', 'Which writer shares writer A’s concern about how participants in the trials were chosen?', 'D', 'D: “Much of the scepticism comes from the voluntary nature of early trials, and the criticism is fair.”'),
            match('c1-r6-2', 'reading', 'Which writer has a different view from the others about what workers want from their jobs?', 'C', 'C argues that many people value routine and social contact, not only free time.'),
            match('c1-r6-3', 'reading', 'Which writer, unlike writer A, believes the model could be adapted for hospitals?', 'B', 'A says a hospital cannot simply close; B says healthcare shifts could be reorganised.'),
            match('c1-r6-4', 'reading', 'Which writer raises a doubt about the long-term effects of a four-day week?', 'D', 'D asks whether the benefits last beyond the first months.'),
          ],
        },
        {
          id: 'c1-r7', section: 'reading', title: 'Part 7',
          instructions: 'You are going to read an article about restoring a wetland. Six paragraphs have been removed from the article. Choose from the paragraphs A–G the one which fits each gap (41–46). There is one extra paragraph which you do not need to use.',
          texts: [
            { id: 'c1-r7-text', label: 'Letting the water back in', body: 'For most of the twentieth century, the marshes near the mouth of the river were treated as wasted land. They were drained, ploughed and planted with wheat, and the birds that had once gathered there in their thousands disappeared.\n\n(1)\n\nThe farmers were not convinced. To them, flooding good farmland seemed like an act of madness, and the first public meeting ended without agreement.\n\n(2)\n\nThat compromise turned out to be the key. Once a few farmers saw that the flooded fields still earned them an income, others asked to join.\n\n(3)\n\nThe effect on wildlife was faster than anyone had predicted. Within three winters, more than forty species of bird had returned, some of which had not been recorded in the area for decades.\n\n(4)\n\nThis was the benefit that finally won over the town council. In the winter of the great storm, the restored marsh absorbed so much water that the town, for the first time in years, stayed dry.\n\n(5)\n\nNot everything has gone smoothly. Mosquitoes have increased, and some residents complain about the smell in late summer. The project team admits that these problems were underestimated.\n\n(6)\n\nPerhaps the most surprising change has been in attitudes. Children from the local school now monitor the bird populations, and several of the farmers who opposed the plan most strongly now give guided tours.' },
            { id: 'c1-r7-options', label: 'Paragraphs', body: 'A — It was a conservation group that first suggested reversing the process. Its plan was simple in principle: break the old sea walls in a few places and let the tide return.\nB — The breakthrough came when the group offered to pay farmers for each field they allowed to flood, while letting them graze sheep there in summer.\nC — The marsh has also brought visitors. Birdwatchers now come from across the country, and two new guesthouses have opened in the village.\nD — In the 1960s the river itself was straightened to carry water more quickly to the sea.\nE — Less visible, but no less important, was the marsh’s ability to hold back floodwater after heavy rain.\nF — Since then, the town has paid for a regular survey of insects and introduced fish that feed on mosquito larvae.\nG — Within five years, more than half the reclaimed land had been returned to the sea.' },
          ],
          options: 'ABCDEFG'.split('').map(id => ({ id, text: id })),
          items: [
            match('c1-r7-1', 'reading', 'Gap (1)', 'A', 'The plan to reverse the drainage is what the farmers “were not convinced” about.'),
            match('c1-r7-2', 'reading', 'Gap (2)', 'B', '“That compromise” refers to paying farmers and letting them graze sheep.'),
            match('c1-r7-3', 'reading', 'Gap (3)', 'G', 'Once others joined, more land was returned to the sea.'),
            match('c1-r7-4', 'reading', 'Gap (4)', 'E', '“This was the benefit” = holding back floodwater; the storm example follows.'),
            match('c1-r7-5', 'reading', 'Gap (5)', 'C', 'Another benefit (visitors) before the paragraph about problems: “Not everything has gone smoothly.”'),
            match('c1-r7-6', 'reading', 'Gap (6)', 'F', 'The response to the mosquito problem the team underestimated.'),
          ],
        },
        {
          id: 'c1-r8', section: 'reading', title: 'Part 8',
          instructions: 'You are going to read about four people who started businesses from home. For questions 47–56, choose from the people (A–D). The people may be chosen more than once.',
          texts: [
            { id: 'A', label: 'A — Kenza, natural cosmetics', body: 'I started making soap for friends during a long period of unemployment, and it was only when strangers began ordering that I took it seriously. The hardest part was the paperwork: cosmetics are heavily regulated, and I spent almost a year getting the certificates I needed. I still do every stage myself, which limits how much I can produce, but I am not prepared to compromise on quality by bringing in outside help.' },
            { id: 'B', label: 'B — Mehdi, translation agency', body: 'I had worked for a large agency for ten years, so I knew the market well before I left. What I underestimated was how isolating working from home would be. I now rent a desk in a shared office two days a week just to be around other people. My biggest clients came through former colleagues, which taught me never to burn bridges.' },
            { id: 'C', label: 'C — Salma, online cooking classes', body: 'The idea came during the pandemic, when my neighbours kept asking for my recipes. I filmed a class on my phone, and three hundred people watched it. Turning that into a business meant learning about lighting, editing and online payments, none of which I had touched before. The family were sceptical at first, especially my husband, but now he runs the technical side.' },
            { id: 'D', label: 'D — Youssef, furniture repair', body: 'People assume I chose to work from home, but in reality I couldn’t afford a workshop. My garage is far too small, and I have turned down large orders because I simply had nowhere to put the pieces. My plan is to move into a proper space next year, ideally with an apprentice, because I would like to pass on what I know before these skills disappear.' },
          ],
          options: [{ id: 'A', text: 'Kenza' }, { id: 'B', text: 'Mehdi' }, { id: 'C', text: 'Salma' }, { id: 'D', text: 'Youssef' }],
          items: [
            match('c1-r8-1', 'reading', 'Which person had to acquire several new technical skills?', 'C', 'Salma learnt lighting, editing and online payments.'),
            match('c1-r8-2', 'reading', 'Which person found official requirements the most difficult part?', 'A', 'Kenza spent almost a year getting certificates.'),
            match('c1-r8-3', 'reading', 'Which person has lost business because of a lack of space?', 'D', 'Youssef turned down large orders.'),
            match('c1-r8-4', 'reading', 'Which person was surprised by feelings of loneliness?', 'B', 'Mehdi underestimated how isolating home working would be.'),
            match('c1-r8-5', 'reading', 'Which person now works with a family member?', 'C', 'Salma’s husband runs the technical side.'),
            match('c1-r8-6', 'reading', 'Which person refuses to employ anyone else in the business?', 'A', 'Kenza is not prepared to bring in outside help.'),
            match('c1-r8-7', 'reading', 'Which person benefited from keeping good relations with former colleagues?', 'B', 'Mehdi’s biggest clients came through former colleagues.'),
            match('c1-r8-8', 'reading', 'Which person worked from home out of necessity rather than choice?', 'D', 'Youssef couldn’t afford a workshop.'),
            match('c1-r8-9', 'reading', 'Which person wants to teach their skills to someone younger?', 'D', 'Youssef wants an apprentice to pass on what he knows.'),
            match('c1-r8-10', 'reading', 'Which person did not consider the activity a business until people they did not know became customers?', 'A', 'Kenza took it seriously only when strangers began ordering.'),
          ],
        },
      ],
    },
    {
      id: 'writing', title: 'Writing', minutes: 90, weight: 20,
      parts: [
        {
          id: 'c1-w1', section: 'writing', title: 'Part 1',
          instructions: 'You must answer this question. Write your answer in 220–260 words in an appropriate style.',
          texts: [{ id: 'c1-w1-task', label: 'Essay task', body: 'Your class has attended a panel discussion on what governments could do to improve public health. You have made the notes below.\n\nWhich areas should governments invest in to improve public health?\n• sport facilities\n• healthy school meals\n• public information campaigns\n\nSome opinions expressed in the discussion:\n“Free sport facilities only help people who already exercise.”\n“Children’s eating habits last a lifetime.”\n“Nobody changes their behaviour because of an advert.”\n\nWrite an essay discussing TWO of the areas in your notes. You should explain which area is more important, giving reasons in support of your answer. You may, if you wish, make use of the opinions expressed in the discussion, but you should use your own words as far as possible.' }],
          items: [{ id: 'c1-w1', kind: 'writing', skill: 'writing', prompt: 'Write your essay.', points: ['Discuss two of the three areas.', 'Explain which area is more important and why.', 'Use your own words, not the quoted opinions.'], minWords: 220, maxWords: 260, marks: 20 }],
        },
        {
          id: 'c1-w2', section: 'writing', title: 'Part 2', chooseOne: true,
          instructions: 'Write an answer to ONE of the questions in this part. Write your answer in 220–260 words in an appropriate style.',
          items: [
            { id: 'c1-w2-proposal', kind: 'writing', skill: 'writing', prompt: 'The director of your college wants to make the campus more environmentally friendly and has asked students for proposals. Write a proposal describing the current situation, suggesting two or three changes and explaining how they would benefit the college.', points: ['Describe the current situation.', 'Suggest two or three practical changes.', 'Explain the benefits; use headings.'], minWords: 220, maxWords: 260, marks: 20 },
            { id: 'c1-w2-review', kind: 'writing', skill: 'writing', prompt: 'An international magazine has asked readers to review a book or film that changed the way they think about an important issue. Write a review describing the book or film, explaining how it changed your thinking and saying whether you would recommend it to others.', points: ['Describe the book or film briefly.', 'Explain how it changed your thinking.', 'Give a recommendation with reasons.'], minWords: 220, maxWords: 260, marks: 20 },
            { id: 'c1-w2-letter', kind: 'writing', skill: 'writing', prompt: 'Your local council plans to close the town’s only public library and replace it with an online service. Write a letter to the council explaining what the library offers the community, why an online service would not be enough, and what alternatives the council could consider.', points: ['Explain what the library offers.', 'Say why an online service is not enough.', 'Suggest alternatives; formal style.'], minWords: 220, maxWords: 260, marks: 20 },
          ],
        },
      ],
    },
    {
      id: 'listening', title: 'Listening', minutes: 40, weight: 20,
      parts: [
        {
          id: 'c1-l1', section: 'listening', title: 'Part 1', plays: 2,
          instructions: 'You will hear three different extracts. For questions 1–6, choose the answer (A, B or C) which fits best according to what you hear. There are two questions for each extract.',
          recordings: [{ id: 'c1-l1', turns: [
            { speaker: 'Narrator', text: 'Extract one. You hear two friends talking about a theatre production.' },
            { speaker: 'Woman', text: 'I’d read such glowing reviews that I was almost bound to be disappointed. The set was extraordinary, I’ll give them that, but the second half dragged terribly.' },
            { speaker: 'Man', text: 'I know what you mean, but I think the slow pace was deliberate — it made the ending hit much harder. What surprised me was how young the audience was. I’d assumed it would be a much older crowd.' },
            { speaker: 'Narrator', text: 'Extract two. You hear a scientist talking about her research on sleep.' },
            { speaker: 'Scientist', text: 'When we began, we expected the main factor to be screen use before bed. In fact, the strongest link was with irregular routines — people who went to bed at very different times each night slept worst, whatever they did beforehand. What I’d like people to take from this isn’t guilt about their phones, but the idea that consistency matters more than perfection.' },
            { speaker: 'Narrator', text: 'Extract three. You hear a man and a woman discussing a job offer.' },
            { speaker: 'Man', text: 'The salary’s better, obviously, and it’s a bigger company. But I keep thinking about the commute — it’s nearly two hours a day.' },
            { speaker: 'Woman', text: 'Couldn’t you negotiate working from home a couple of days a week? Lots of companies agree to that now. And honestly, you’ve been complaining about your current manager for a year — that’s worth something too.' },
          ] }],
          items: [
            lc('c1-l1-1', 'Extract 1 — What did the woman think of the production?', ['It did not live up to her expectations.', 'The set was disappointing.', 'It was better than the reviews suggested.'], 0, 'Glowing reviews made her “almost bound to be disappointed”; the second half dragged.'),
            lc('c1-l1-2', 'Extract 1 — What surprised the man?', ['the length of the play', 'the age of the audience', 'the quality of the set'], 1, 'He expected an older crowd.'),
            lc('c1-l1-3', 'Extract 2 — What did the research find?', ['Screens before bed are the main cause of poor sleep.', 'Irregular bedtimes were most closely linked to poor sleep.', 'Most people sleep better than they think.'], 1, 'The strongest link was with irregular routines.'),
            lc('c1-l1-4', 'Extract 2 — What does the scientist want people to understand?', ['They should stop using phones at night.', 'A regular routine is more important than a perfect one.', 'Sleep problems are rarely serious.'], 1, 'Consistency matters more than perfection.'),
            lc('c1-l1-5', 'Extract 3 — What is the man’s main concern about the new job?', ['the salary', 'the travelling time', 'the size of the company'], 1, 'The commute is nearly two hours a day.'),
            lc('c1-l1-6', 'Extract 3 — What does the woman suggest?', ['asking to work from home sometimes', 'staying in his current job', 'asking for a higher salary'], 0, 'Negotiate working from home a couple of days a week.'),
          ],
        },
        {
          id: 'c1-l2', section: 'listening', title: 'Part 2', plays: 2,
          instructions: 'You will hear a marine biologist called Hind talking about her work studying coral reefs. For questions 7–14, complete the sentences with a word or short phrase.',
          recordings: [{ id: 'c1-l2', turns: [{ speaker: 'Hind', text: 'I’ve been diving on reefs for fifteen years, but my interest started long before that, with a book about the ocean that my uncle gave me when I was nine. These days I lead a team monitoring reefs in the Red Sea. People imagine our work is mostly diving, but the largest part of it is actually data analysis back at the lab. Our main concern is coral bleaching, which happens when the water becomes too warm and the coral loses the algae that give it its colour. One thing that gives me hope is that some corals in the northern Red Sea seem unusually resistant to heat, and we’re trying to understand why. We’ve placed sensors on the reef that record the temperature every ten minutes, so we can link changes in the water to changes in the coral. We also work with local fishermen, who often notice problems before we do — they were the first to report the outbreak of starfish two years ago. The equipment I couldn’t do without is my underwater camera; photographs let us compare the same section of reef from year to year. If I could change one thing, it would be the amount of plastic reaching the sea, which is still increasing. For anyone hoping to work in this field, my advice is simple: learn statistics. Diving can be taught in a few weeks, but good analysis takes years.' }] }],
          items: [
            gap('c1-l2-1', 'listening', 'Hind became interested in the ocean after reading a ______ her uncle gave her.', ['book'], 'A book about the ocean from her uncle.'),
            gap('c1-l2-2', 'listening', 'Most of the team’s work consists of ______.', ['data analysis', 'analysis', 'analysing data', 'analyzing data'], '“The largest part of it is actually data analysis.”'),
            gap('c1-l2-3', 'listening', 'Bleaching happens when the water becomes too ______.', ['warm', 'hot'], '“When the water becomes too warm.”'),
            gap('c1-l2-4', 'listening', 'Some corals in the northern Red Sea appear to resist ______.', ['heat', 'high temperatures', 'warm water'], '“Unusually resistant to heat.”'),
            gap('c1-l2-5', 'listening', 'The sensors record the temperature every ______ minutes.', ['10', 'ten'], '“Every ten minutes.”'),
            gap('c1-l2-6', 'listening', 'Local fishermen first reported an outbreak of ______.', ['starfish'], '“The outbreak of starfish two years ago.”'),
            gap('c1-l2-7', 'listening', 'The piece of equipment Hind values most is her underwater ______.', ['camera'], '“My underwater camera.”'),
            gap('c1-l2-8', 'listening', 'Hind advises future marine biologists to learn ______.', ['statistics'], '“Learn statistics.”'),
          ],
        },
        {
          id: 'c1-l3', section: 'listening', title: 'Part 3', plays: 2,
          instructions: 'You will hear an interview with an architect called Driss Alami about designing schools. For questions 15–20, choose the answer (A, B, C or D) which fits best according to what you hear.',
          recordings: [{ id: 'c1-l3', turns: [
            { speaker: 'Interviewer', text: 'Driss, you’ve designed more than twenty schools. What first drew you to this kind of building?' },
            { speaker: 'Driss', text: 'Honestly, frustration. I spent my own school years in a building that felt like it had been designed to keep us in rather than to help us learn. When I started out, I didn’t set out to specialise, but the first school I designed taught me how much a building can change how people behave.' },
            { speaker: 'Interviewer', text: 'In what way?' },
            { speaker: 'Driss', text: 'We widened the corridors and added seating along them, almost as an afterthought. Within a term, the head teacher told me that fights between students had dropped dramatically. Narrow corridors create crowding, and crowding creates conflict. It sounds obvious, but nobody had thought about it.' },
            { speaker: 'Interviewer', text: 'You’re known for involving students in the design process. Isn’t that risky?' },
            { speaker: 'Driss', text: 'People expect children to ask for swimming pools and slides — and some do. But what they mostly ask for is quiet: places to be alone, to read, to think. Adults tend to design for supervision; children design for privacy. The challenge is finding a balance that keeps everyone safe.' },
            { speaker: 'Interviewer', text: 'What about budgets? Good design is often seen as a luxury.' },
            { speaker: 'Driss', text: 'That’s the biggest misconception in my field. The most effective changes are often the cheapest — natural light, good ventilation, acoustics that let a teacher be heard without shouting. What costs money is fixing bad decisions later.' },
            { speaker: 'Interviewer', text: 'Has anything ever gone wrong?' },
            { speaker: 'Driss', text: 'Plenty. In one school we built an open-plan library that looked wonderful in photographs, but the noise from the neighbouring classrooms made it impossible to use. We had to add glass walls a year later. I learnt that I’d been designing for the camera rather than for the people inside.' },
            { speaker: 'Interviewer', text: 'And what would you like to see change in school design?' },
            { speaker: 'Driss', text: 'I’d like teachers to be involved from the very beginning, not consulted at the end when the decisions have already been made. They know things about how a day really unfolds that no architect could guess.' },
          ] }],
          items: [
            mc('c1-l3-1', 'Why did Driss become interested in designing schools?', ['He had always planned to specialise in them.', 'He disliked the school building he had attended.', 'A teacher encouraged him.', 'He wanted to design swimming pools.'], 1, 'Frustration with his own school, designed “to keep us in”.'),
            mc('c1-l3-2', 'What does Driss say about the corridors in his first school?', ['They were too expensive.', 'Making them wider reduced conflict.', 'Students preferred narrow ones.', 'They were the head teacher’s idea.'], 1, 'Wider corridors with seating: fights dropped.'),
            mc('c1-l3-3', 'What do students mostly ask for, according to Driss?', ['sports facilities', 'places for quiet and privacy', 'more supervision', 'bigger classrooms'], 1, '“What they mostly ask for is quiet: places to be alone.”'),
            mc('c1-l3-4', 'What does Driss think about the cost of good design?', ['It is usually a luxury.', 'Effective improvements are often inexpensive.', 'It should be paid for by parents.', 'It is impossible to estimate.'], 1, 'The most effective changes are often the cheapest.'),
            mc('c1-l3-5', 'What did Driss learn from the library project?', ['Open-plan spaces always work well.', 'He had prioritised appearance over use.', 'Glass walls are too expensive.', 'Libraries should be near classrooms.'], 1, '“Designing for the camera rather than for the people inside.”'),
            mc('c1-l3-6', 'What change would Driss like to see?', ['Teachers should be involved from the start.', 'Students should make the final decisions.', 'Architects should visit more schools.', 'Schools should be built faster.'], 0, 'Teachers involved from the very beginning.'),
          ].map(i => ({ ...i, skill: 'listening' as const })),
        },
        {
          id: 'c1-l4a', section: 'listening', title: 'Part 4 — Task 1', plays: 2,
          instructions: 'You will hear five short extracts in which people talk about moving abroad. For questions 21–25, choose from the list (A–H) the main reason each speaker gives for moving. Use each letter only once. There are three extra letters.',
          options: [
            { id: 'A', text: 'a better career opportunity' }, { id: 'B', text: 'to be closer to family' }, { id: 'C', text: 'to study' }, { id: 'D', text: 'a partner’s job' },
            { id: 'E', text: 'a lower cost of living' }, { id: 'F', text: 'a desire for adventure' }, { id: 'G', text: 'health reasons' }, { id: 'H', text: 'to escape a stressful life' },
          ],
          recordings: [{ id: 'c1-l4a', turns: TURNS }],
          items: [
            match('c1-l4-1', 'listening', 'Speaker 1', 'D', 'Her husband’s job offer.'),
            match('c1-l4-2', 'listening', 'Speaker 2', 'H', 'To escape an exhausting job and find a slower life.'),
            match('c1-l4-3', 'listening', 'Speaker 3', 'C', 'A master’s degree.'),
            match('c1-l4-4', 'listening', 'Speaker 4', 'E', 'London was too expensive.'),
            match('c1-l4-5', 'listening', 'Speaker 5', 'A', 'A promotion to lead a team.'),
          ],
        },
        {
          id: 'c1-l4b', section: 'listening', title: 'Part 4 — Task 2', plays: 2,
          instructions: 'Listen to the same five speakers. For questions 26–30, choose from the list (A–H) what each speaker found most difficult. Use each letter only once. There are three extra letters.',
          options: [
            { id: 'A', text: 'the bureaucracy' }, { id: 'B', text: 'the climate' }, { id: 'C', text: 'making friends' }, { id: 'D', text: 'the language' },
            { id: 'E', text: 'the food' }, { id: 'F', text: 'missing home' }, { id: 'G', text: 'finding somewhere to live' }, { id: 'H', text: 'the working culture' },
          ],
          recordings: [{ id: 'c1-l4b', turns: TURNS }],
          items: [
            match('c1-l4-6', 'listening', 'Speaker 1', 'D', 'The language (Québécois French).'),
            match('c1-l4-7', 'listening', 'Speaker 2', 'C', 'Making real friends.'),
            match('c1-l4-8', 'listening', 'Speaker 3', 'A', 'The paperwork (bureaucracy).'),
            match('c1-l4-9', 'listening', 'Speaker 4', 'G', 'Finding a flat.'),
            match('c1-l4-10', 'listening', 'Speaker 5', 'H', 'The working culture; the heat is mentioned, but it is not the main difficulty.'),
          ],
        },
      ],
    },
    {
      id: 'speaking', title: 'Speaking', minutes: 15, weight: 20,
      parts: [
        {
          id: 'c1-s1', section: 'speaking', title: 'Part 1 — Interview',
          instructions: 'Answer the examiner’s questions. Develop your answers with reasons and examples.',
          items: [{ id: 'c1-s1', kind: 'speaking', skill: 'speaking', prompt: 'Let’s talk about you.', questions: ['What do you find most rewarding about your work or studies?', 'How has the place where you live changed in recent years?', 'If you could spend a year learning anything at all, what would it be?'], prepSeconds: 20, speakSeconds: 120 }],
        },
        {
          id: 'c1-s2', section: 'speaking', title: 'Part 2 — Long turn',
          instructions: 'Here are three situations. Choose two of them. Compare them, and say why the people might be doing these things and how they might be feeling. Talk for about one minute.',
          texts: [{ id: 'c1-s2-photos', label: 'The pictures', body: 'Picture 1: A young woman giving a presentation to a large audience at a conference.\nPicture 2: An older man teaching a child to fish at a quiet lake.\nPicture 3: A group of volunteers planting trees on a hillside in the rain.' }],
          items: [{ id: 'c1-s2', kind: 'speaking', skill: 'speaking', prompt: 'Compare two of the situations. Why might the people be doing these things? How might they be feeling?', questions: ['Which two situations have you chosen?', 'Why might the people be doing these things?', 'How might they be feeling?', 'Which situation would be most challenging for you?'], prepSeconds: 30, speakSeconds: 75 }],
        },
        {
          id: 'c1-s3', section: 'speaking', title: 'Part 3 — Collaborative task',
          instructions: 'Some people say that cities should be redesigned to improve people’s quality of life. Talk about how these changes might improve life in a city, then decide which change would have the greatest effect. (In the real exam you discuss this with a partner; here, give both sides yourself.)',
          texts: [{ id: 'c1-s3-ideas', label: 'Ideas', body: 'How might these changes improve people’s quality of life in a city?\n• more green spaces\n• car-free streets\n• cheaper public transport\n• more affordable housing\n• cultural centres in every neighbourhood' }],
          items: [{ id: 'c1-s3', kind: 'speaking', skill: 'speaking', prompt: 'Discuss the changes and decide which would have the greatest effect.', questions: ['How might each change improve quality of life?', 'Are there disadvantages or costs to consider?', 'Which change would have the greatest effect, and why?'], prepSeconds: 45, speakSeconds: 180 }],
        },
        {
          id: 'c1-s4', section: 'speaking', title: 'Part 4 — Discussion',
          instructions: 'Answer the questions, giving and justifying your opinions.',
          items: [{ id: 'c1-s4', kind: 'speaking', skill: 'speaking', prompt: 'Let’s discuss cities and the future.', questions: ['Do you think people will prefer to live in cities or in the countryside in the future? Why?', 'Who should be responsible for making cities better places to live — governments or citizens?', 'Is it possible to have economic growth without harming the environment?', 'How important is it for people to feel part of a community?'], prepSeconds: 20, speakSeconds: 150 }],
        },
      ],
    },
  ],
};
