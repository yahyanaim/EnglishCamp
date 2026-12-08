import type { ExamPaper } from './types';

/**
 * B2 end-of-programme exam, form 1.
 * Format follows Cambridge English B2 First (Reading and Use of English: 1 hour 15 minutes, 7 parts, 52 questions;
 * Writing: 1 hour 20 minutes, a compulsory essay and one task chosen from three; Listening: about 40 minutes,
 * 4 parts, 30 questions, each recording heard twice; Speaking: 4 parts, about 14 minutes). Paper weights follow
 * the official exam: Reading and Use of English 40%, the other papers 20% each. Photos in the speaking test are
 * replaced by written descriptions and the paired tasks are answered alone. All texts, recordings and questions
 * are original EnglishCamp material.
 */
const mc = (id: string, prompt: string, options: string[], answer: number, explanation: string) =>
  ({ id, kind: 'choice' as const, skill: 'reading' as const, prompt, choices: options.map((text, i) => ({ id: 'ABCD'[i], text })), answer: 'ABCD'[answer], explanation });
const ue = (id: string, skill: 'grammar' | 'vocabulary', prompt: string, options: string[], answer: number, explanation: string) =>
  ({ ...mc(id, prompt, options, answer, explanation), skill });
const gap = (id: string, skill: 'grammar' | 'vocabulary' | 'listening', prompt: string, answers: string[], explanation: string) =>
  ({ id, kind: 'gap' as const, skill, prompt, answers, explanation });
const lc = (id: string, prompt: string, options: string[], answer: number, explanation: string) =>
  ({ ...mc(id, prompt, options, answer, explanation), skill: 'listening' as const });
const match = (id: string, skill: 'reading' | 'listening', prompt: string, answer: string, explanation: string) =>
  ({ id, kind: 'choice' as const, skill, prompt, answer, explanation });

export const B2_PAPER: ExamPaper = {
  id: 'b2-form-1',
  level: 'B2',
  version: 1,
  title: 'B2 end-of-programme exam',
  modelledOn: { exam: 'Cambridge English B2 First', formatSource: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/first/format/' },
  sections: [
    {
      id: 'reading', title: 'Reading and Use of English', minutes: 75, weight: 40,
      parts: [
        {
          id: 'b2-r1', section: 'reading', title: 'Part 1',
          instructions: 'For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.',
          texts: [{ id: 'b2-r1-text', label: 'The return of the night train', body: 'For decades, night trains across Europe were (1) as a thing of the past, unable to compete with cheap flights. Recently, however, they have (2) a surprising comeback. Many travellers now (3) the idea of falling asleep in one city and waking up in another, and they are increasingly (4) of the environmental cost of flying.\n\nOperators have (5) advantage of this interest by introducing modern carriages with private cabins and proper beds. Tickets are not always cheap, but passengers point out that they (6) the price of a hotel room. Critics argue that night trains will never (7) up for the speed of air travel. Supporters reply that speed is not everything, and that the journey itself can be part of the (8).' }],
          items: [
            ue('b2-r1-1', 'vocabulary', 'Gap (1)', ['regarded', 'thought', 'believed', 'considered'], 0, 'Regarded as is the fixed pattern; thought and believed need of/to be, considered needs to be or no as.'),
            ue('b2-r1-2', 'vocabulary', 'Gap (2)', ['done', 'made', 'given', 'taken'], 1, 'Make a comeback is the collocation.'),
            ue('b2-r1-3', 'vocabulary', 'Gap (3)', ['enjoy', 'please', 'delight', 'amuse'], 0, 'Enjoy the idea of… fits; please, delight and amuse need a person as their object.'),
            ue('b2-r1-4', 'vocabulary', 'Gap (4)', ['careful', 'aware', 'interested', 'sensitive'], 1, 'Aware of the cost: aware takes of; careful of and sensitive to do not fit the meaning.'),
            ue('b2-r1-5', 'vocabulary', 'Gap (5)', ['made', 'had', 'taken', 'got'], 2, 'Take advantage of is the fixed phrase.'),
            ue('b2-r1-6', 'vocabulary', 'Gap (6)', ['keep', 'save', 'spare', 'prevent'], 1, 'Save the price of a hotel room = not have to pay it.'),
            ue('b2-r1-7', 'vocabulary', 'Gap (7)', ['make', 'catch', 'keep', 'put'], 0, 'Make up for = compensate for.'),
            ue('b2-r1-8', 'vocabulary', 'Gap (8)', ['experience', 'experiment', 'expedition', 'exercise'], 0, 'The journey is part of the experience.'),
          ],
        },
        {
          id: 'b2-r2', section: 'reading', title: 'Part 2',
          instructions: 'For questions 9–16, read the text below and think of the word which best fits each gap. Use only one word in each gap.',
          texts: [{ id: 'b2-r2-text', label: 'Learning to code at seventy', body: 'When Fatima Zahra retired, she decided to learn something completely new. Her grandson suggested programming, and although she was nervous at first, she soon became (1) enthusiastic that she spent several hours a day practising. “I had always assumed that coding was only (2) young people,” she says. “But it’s really about solving problems, and I’ve been doing that all my life.”\n\nShe started with free online lessons, (3) of which took more than twenty minutes. After six months she had built a simple app (4) helps her friends remember to take their medicine. (5) the app is not perfect, more than two hundred people now use it. Fatima Zahra is now working (6) a second project and says she has no intention (7) stopping. “The best thing,” she explains, “is that I never get bored. There is always something new (8) learn.”' }],
          items: [
            gap('b2-r2-1', 'grammar', 'Gap (1)', ['so'], 'So + adjective + that.'),
            gap('b2-r2-2', 'grammar', 'Gap (2)', ['for'], 'Only for young people.'),
            gap('b2-r2-3', 'grammar', 'Gap (3)', ['none', 'few', 'all', 'most', 'many', 'each', 'some'], 'A quantifier + of which: none of which took more than twenty minutes (few, all, most, many, each and some are also grammatical).'),
            gap('b2-r2-4', 'grammar', 'Gap (4)', ['that', 'which'], 'Defining relative pronoun for a thing.'),
            gap('b2-r2-5', 'grammar', 'Gap (5)', ['although', 'though', 'while', 'whilst'], 'A concession: although the app is not perfect.'),
            gap('b2-r2-6', 'grammar', 'Gap (6)', ['on'], 'Work on a project.'),
            gap('b2-r2-7', 'grammar', 'Gap (7)', ['of'], 'Have no intention of + -ing.'),
            gap('b2-r2-8', 'grammar', 'Gap (8)', ['to'], 'Something new to learn: infinitive of purpose after something.'),
          ],
        },
        {
          id: 'b2-r3', section: 'reading', title: 'Part 3',
          instructions: 'For questions 17–24, read the text below. Use the word given in capitals after the text to form a word that fits in each gap.',
          texts: [{ id: 'b2-r3-text', label: 'Why we should all take a nap', body: 'In many countries, taking a short sleep in the afternoon is seen as a sign of (1). Yet scientists say that a nap of twenty minutes can be (2) good for us. Research shows that people who nap regularly have better (3) and make fewer mistakes at work. A short rest also improves our ability to deal with (4) situations calmly.\n\nThe secret, experts say, is to keep the nap short. Sleeping for more than half an hour often leaves people feeling (5) and confused. It is also (6) to nap late in the afternoon, as this can make it harder to fall asleep at night. Some companies now offer quiet rooms where (7) can rest, believing that a well-rested team is a more (8) one.' },
            { id: 'b2-r3-words', label: 'Words in capitals', body: '(1) LAZY · (2) SURPRISE · (3) CONCENTRATE · (4) STRESS · (5) SLEEP · (6) ADVISE · (7) EMPLOY · (8) PRODUCE' }],
          items: [
            gap('b2-r3-1', 'vocabulary', 'LAZY', ['laziness'], 'After “a sign of” we need a noun: laziness.'),
            gap('b2-r3-2', 'vocabulary', 'SURPRISE', ['surprisingly'], 'An adverb before the adjective good: surprisingly.'),
            gap('b2-r3-3', 'vocabulary', 'CONCENTRATE', ['concentration'], 'After better we need a noun: concentration.'),
            gap('b2-r3-4', 'vocabulary', 'STRESS', ['stressful'], 'An adjective before situations: stressful.'),
            gap('b2-r3-5', 'vocabulary', 'SLEEP', ['sleepy'], 'Feeling + adjective: sleepy.'),
            gap('b2-r3-6', 'vocabulary', 'ADVISE', ['inadvisable', 'unadvisable'], 'It is inadvisable (not a good idea) to nap late: negative prefix needed by the meaning.'),
            gap('b2-r3-7', 'vocabulary', 'EMPLOY', ['employees'], 'Rooms where employees (the workers) can rest: plural noun.'),
            gap('b2-r3-8', 'vocabulary', 'PRODUCE', ['productive'], 'A more productive one: adjective.'),
          ],
        },
        {
          id: 'b2-r4', section: 'reading', title: 'Part 4',
          instructions: 'For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between two and five words, including the word given.',
          items: [
            gap('b2-r4-1', 'grammar', '“I’m sorry I didn’t call you,” said Karim.\nAPOLOGISED\nKarim ______ me.', ['apologised for not calling', 'apologised for not having called', 'apologized for not calling'], 'Apologise for + not + -ing.'),
            gap('b2-r4-2', 'grammar', 'It wasn’t necessary for us to bring food.\nNEED\nWe ______ food.', ['didn’t need to bring', 'did not need to bring', 'needn’t have brought', 'need not have brought', 'didn\'t need to bring', 'needn\'t have brought'], 'Didn’t need to / needn’t have + past participle.'),
            gap('b2-r4-3', 'grammar', 'I’m sure Sara forgot about the meeting.\nMUST\nSara ______ about the meeting.', ['must have forgotten'], 'Must have + past participle for a past deduction.'),
            gap('b2-r4-4', 'vocabulary', 'The concert was cancelled because of the storm.\nCALLED\nThe concert ______ because of the storm.', ['was called off'], 'Call off = cancel; passive: was called off.'),
            gap('b2-r4-5', 'grammar', 'They started building the bridge three years ago.\nBEEN\nThey ______ the bridge for three years.', ['have been building', '’ve been building', '\'ve been building'], 'Present perfect continuous for an action that started in the past and continues: have been building.'),
            gap('b2-r4-6', 'grammar', 'I regret not studying harder at school.\nWISH\nI ______ harder at school.', ['wish i had studied', 'wish i’d studied', 'wish i\'d studied'], 'Wish + past perfect for a past regret.'),
          ],
        },
        {
          id: 'b2-r5', section: 'reading', title: 'Part 5',
          instructions: 'You are going to read an article about a young woman who became a mountain guide. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.',
          texts: [{ id: 'b2-r5-text', label: 'Above the clouds', body: 'Nadia Benjelloun was fourteen when she first climbed Toubkal, North Africa’s highest mountain. It was a school trip, and she remembers being more interested in the picnic than the view. “I was the slowest in the group,” she laughs. “Our teacher had to wait for me at every bend. I promised myself I would never do anything so painful again.”\n\nTen years later, Nadia leads groups up the same mountain several times a month. The change came, she says, almost by accident. After failing her first-year university exams, she took a summer job carrying supplies for a trekking company. “I needed the money, and I thought it would be easy. It wasn’t. But somewhere on the third or fourth trip I noticed that I had stopped counting the steps and started looking around me.”\n\nThe company’s head guide, a man from a village at the foot of the mountain, saw something in her. He encouraged her to take the official guiding course, which few women had completed at the time. Nadia admits she nearly gave up twice. “The physical part was hard, but what really worried me was the first-aid exam. I was terrified of being responsible for someone else’s safety.” She passed, and now says that the moment she feels most proud is not reaching the top but bringing a nervous group safely back down.\n\nNot everyone in her family was pleased. Her parents had hoped she would become a lawyer, and her grandmother still asks when she is going to get “a proper job”. Nadia takes this with good humour. “I understand them. From the outside, it looks like a hobby. They don’t see the planning, the weather reports, the responsibility.”\n\nShe has noticed changes on the mountain too. More visitors come every year, and she worries about the rubbish they leave behind. Last spring she organised a clean-up day with other guides and local schools. “We collected over three hundred kilos in one weekend. It was depressing, but it also showed me that people want to help if you give them a reason.”\n\nAsked what advice she would give her fourteen-year-old self, Nadia thinks for a moment. “I’d tell her that being slow isn’t the same as being bad at something. The mountain doesn’t care how fast you are. It cares whether you’re paying attention.”' }],
          items: [
            mc('b2-r5-1', 'What does Nadia say about her first climb?', ['She enjoyed the view more than the food.', 'She found it so hard that she decided not to repeat it.', 'Her teacher was impatient with her.', 'She was the most enthusiastic member of the group.'], 1, '“I promised myself I would never do anything so painful again.”'),
            mc('b2-r5-2', 'Why did Nadia take the job with the trekking company?', ['She wanted to become a guide.', 'She had always loved the mountains.', 'She needed to earn some money.', 'Her university recommended it.'], 2, '“I needed the money, and I thought it would be easy.”'),
            mc('b2-r5-3', 'What does “something” in paragraph 3 refer to?', ['a talent for guiding', 'a problem with her fitness', 'a sign that she was nervous', 'an interest in first aid'], 0, 'The head guide saw potential in her and encouraged her to train as a guide.'),
            mc('b2-r5-4', 'What did Nadia find most worrying about the guiding course?', ['the physical training', 'being one of the few women', 'the first-aid exam', 'the cost of the course'], 2, '“What really worried me was the first-aid exam.”'),
            mc('b2-r5-5', 'How does Nadia feel about her family’s reaction to her job?', ['angry that they do not support her', 'understanding of their point of view', 'surprised by their interest', 'sad that she disappointed them'], 1, '“I understand them. From the outside, it looks like a hobby.”'),
            mc('b2-r5-6', 'What point does Nadia make in the last paragraph?', ['Speed is important in the mountains.', 'Young people should not climb mountains.', 'Paying attention matters more than being fast.', 'She regrets being slow as a teenager.'], 2, '“The mountain doesn’t care how fast you are. It cares whether you’re paying attention.”'),
          ],
        },
        {
          id: 'b2-r6', section: 'reading', title: 'Part 6',
          instructions: 'You are going to read an article about a community library. Six sentences have been removed from the article. Choose from the sentences A–G the one which fits each gap (37–42). There is one extra sentence which you do not need to use.',
          texts: [{ id: 'b2-r6-text', label: 'The library in the old bus', body: 'When the last bus company in the town of Oued Laou closed, one of its vehicles was left parked behind the market for almost a year. (1) Today it is a small library, painted bright blue and full of books in Arabic, French and English.\n\nThe idea came from Youssef Amrani, a retired teacher who had noticed that the nearest public library was more than forty kilometres away. (2) Instead, he asked the town council if he could use the bus, and they agreed on the condition that he paid for the repairs himself.\n\nThe first months were difficult. Youssef spent his savings on new windows and shelves, and he had very few books. (3) Within weeks, families from the town and visitors from abroad had donated more than two thousand books.\n\nThe bus now opens every afternoon after school. (4) Children come to do their homework, older people come to read the newspaper, and on Saturdays there is a reading club for teenagers.\n\nYoussef is especially proud of the club. (5) “Some of them didn’t enjoy reading at all,” he says. “Now they argue about which book we should read next.”\n\nThe council has now offered to help with the costs. Youssef is grateful, but he wants the library to stay in the bus. (6) “People notice it,” he explains. “And a library that people notice is a library that people use.”' },
            { id: 'b2-r6-options', label: 'Sentences', body: 'A — Then a local newspaper wrote about the project.\nB — Most of its members joined because their friends did.\nC — Many people thought it would simply be sold for scrap.\nD — He knew he could not afford to build a new one.\nE — Each child can borrow three books a week.\nF — It is usually busy until it closes at seven.\nG — He believes the unusual building is part of its success.' }],
          options: 'ABCDEFG'.split('').map(id => ({ id, text: id })),
          items: [
            match('b2-r6-1', 'reading', 'Gap (1)', 'C', 'Before it became a library, people expected the abandoned bus to be sold for scrap.'),
            match('b2-r6-2', 'reading', 'Gap (2)', 'D', '“Instead” follows: he could not build a new library, so he asked for the bus.'),
            match('b2-r6-3', 'reading', 'Gap (3)', 'A', 'The newspaper article explains the sudden donations that follow.'),
            match('b2-r6-4', 'reading', 'Gap (4)', 'F', 'It opens in the afternoon and is busy until seven; the next sentences describe who comes.'),
            match('b2-r6-5', 'reading', 'Gap (5)', 'B', '“Some of them didn’t enjoy reading” refers to the club members.'),
            match('b2-r6-6', 'reading', 'Gap (6)', 'G', '“People notice it” explains why the unusual building matters.'),
          ],
        },
        {
          id: 'b2-r7', section: 'reading', title: 'Part 7',
          instructions: 'You are going to read about four people who changed careers. For questions 43–52, choose from the people (A–D). The people may be chosen more than once.',
          texts: [
            { id: 'A', label: 'A — Hamid, from banker to baker', body: 'I spent twelve years in a bank and was good at my job, but I dreaded Monday mornings. Baking was my weekend hobby until a friend asked me to make bread for her café. Within a year I had more orders than I could manage, so I resigned. My income dropped by half at first, which frightened me, but I sleep better now than I have in years. The only thing I miss is the people I worked with.' },
            { id: 'B', label: 'B — Laila, from nurse to software tester', body: 'Nursing was exhausting, and after an injury to my back I could no longer do long shifts. A free online course introduced me to software testing, and I found that I enjoyed solving problems on a screen as much as on a ward. My first application was rejected, which hurt, but the second company took me on. I now test apps for hospitals, so in a way I am still helping patients.' },
            { id: 'C', label: 'C — Simo, from engineer to teacher', body: 'People thought I was mad to leave a well-paid engineering job to teach maths in a secondary school. To be honest, so did I on some days. The training was harder than I expected, especially managing a class of thirty-five teenagers. But when a student who hated maths tells you she wants to study engineering, nothing compares. My family has finally accepted my choice, although my father still sends me job adverts.' },
            { id: 'D', label: 'D — Rania, from lawyer to tour guide', body: 'I loved law at university, but the reality of long hours in an office was very different. I had always been the one who organised trips for friends, so I trained as a guide in my free time. Making the change took three years of planning, and I saved enough to live on for twelve months. Now I take small groups around my city, and I still use my legal skills when I check contracts with hotels.' },
          ],
          options: [{ id: 'A', text: 'Hamid' }, { id: 'B', text: 'Laila' }, { id: 'C', text: 'Simo' }, { id: 'D', text: 'Rania' }],
          items: [
            match('b2-r7-1', 'reading', 'Which person was forced to change jobs for health reasons?', 'B', 'Laila hurt her back and could no longer do long shifts.'),
            match('b2-r7-2', 'reading', 'Which person earned much less at the start of the new career?', 'A', 'Hamid’s income dropped by half at first.'),
            match('b2-r7-3', 'reading', 'Which person prepared for the change over a long period?', 'D', 'Rania spent three years planning and saved for twelve months.'),
            match('b2-r7-4', 'reading', 'Which person’s family still has doubts about the new career?', 'C', 'Simo’s father still sends him job adverts.'),
            match('b2-r7-5', 'reading', 'Which person started the new career after someone asked for their help?', 'A', 'A friend asked Hamid to make bread for her café.'),
            match('b2-r7-6', 'reading', 'Which person was not successful the first time they applied for a job?', 'B', 'Laila’s first application was rejected.'),
            match('b2-r7-7', 'reading', 'Which person found the training more difficult than expected?', 'C', 'Simo: “The training was harder than I expected.”'),
            match('b2-r7-8', 'reading', 'Which person still uses skills from the previous job?', 'D', 'Rania uses her legal skills to check contracts.'),
            match('b2-r7-9', 'reading', 'Which person misses former colleagues?', 'A', 'Hamid misses the people he worked with.'),
            match('b2-r7-10', 'reading', 'Which person feels the new job still helps the same group of people?', 'B', 'Laila tests apps for hospitals, so she is still helping patients.'),
          ],
        },
      ],
    },
    {
      id: 'writing', title: 'Writing', minutes: 80, weight: 20,
      parts: [
        {
          id: 'b2-w1', section: 'writing', title: 'Part 1',
          instructions: 'You must answer this question. Write your answer in 140–190 words in an appropriate style.',
          texts: [{ id: 'b2-w1-task', label: 'Essay question', body: 'In your English class you have been talking about cities. Now your teacher has asked you to write an essay.\n\nShould cars be banned from city centres?\n\nNotes — write about:\n1. air and noise\n2. shops and businesses\n3. ……………… (your own idea)' }],
          items: [{ id: 'b2-w1', kind: 'writing', skill: 'writing', prompt: 'Write an essay using all the notes and giving reasons for your point of view.', points: ['Write about air and noise.', 'Write about shops and businesses.', 'Add an idea of your own.', 'Give your opinion with reasons.'], minWords: 140, maxWords: 190, marks: 20 }],
        },
        {
          id: 'b2-w2', section: 'writing', title: 'Part 2', chooseOne: true,
          instructions: 'Write an answer to ONE of the questions in this part. Write your answer in 140–190 words in an appropriate style.',
          items: [
            { id: 'b2-w2-article', kind: 'writing', skill: 'writing', prompt: 'You see this announcement on an English-language website for young people:\n“Articles wanted: A skill I would like to learn. What skill would you like to learn and why? How would it change your life? The best articles will be published next month.”\nWrite your article.', points: ['Say which skill and why.', 'Explain how it would change your life.', 'Interest the reader (title, direct questions, examples).'], minWords: 140, maxWords: 190, marks: 20 },
            { id: 'b2-w2-email', kind: 'writing', skill: 'writing', prompt: 'You have received this email from your English-speaking friend, Daniel:\n“I’m planning to spend a month in your country next summer to improve my Arabic. Would it be better to stay in a big city or a small town? What should I do to meet local people? Thanks, Daniel”\nWrite your email.', points: ['Recommend a city or a small town, with reasons.', 'Suggest ways to meet local people.', 'Use a friendly, informal style.'], minWords: 140, maxWords: 190, marks: 20 },
            { id: 'b2-w2-review', kind: 'writing', skill: 'writing', prompt: 'You see this notice in an English-language magazine:\n“Reviews wanted: An app that changed my day. Tell us about an app you use every day. What does it do, what is good and bad about it, and would you recommend it to other readers?”\nWrite your review.', points: ['Describe what the app does.', 'Say what is good and bad about it.', 'Give a recommendation.'], minWords: 140, maxWords: 190, marks: 20 },
          ],
        },
      ],
    },
    {
      id: 'listening', title: 'Listening', minutes: 40, weight: 20,
      parts: [
        {
          id: 'b2-l1', section: 'listening', title: 'Part 1', plays: 2,
          instructions: 'You will hear people talking in eight different situations. For questions 1–8, choose the best answer (A, B or C).',
          recordings: [
            { id: 'b2-l1-1', turns: [{ speaker: 'Man', text: 'Honestly, I was expecting the new manager to change everything on day one. Instead she spent the first two weeks just asking questions and listening. Some people thought that was weak, but I think it was clever — when she did make changes, everyone understood why.' }] },
            { id: 'b2-l1-2', turns: [{ speaker: 'Woman', text: 'Did you see the documentary about the desert last night?' }, { speaker: 'Man', text: 'I did. The photography was stunning, but I felt they tried to cover too much — one minute it was about water, the next about tourism. I’d have preferred them to focus on one thing.' }] },
            { id: 'b2-l1-3', turns: [{ speaker: 'Woman', text: 'Hi, it’s Salma from Atlas Travel. I’m calling about your booking for the twelfth. Unfortunately the hotel you chose is now full, but we can offer you a room at its sister hotel nearby at no extra cost. Could you call me back to confirm?' }] },
            { id: 'b2-l1-4', turns: [{ speaker: 'Man', text: 'When I started running, I bought expensive shoes and a fancy watch, thinking they’d make me faster. They didn’t. What really helped was joining a club. Running with others on a Tuesday evening kept me going when I’d otherwise have stayed on the sofa.' }] },
            { id: 'b2-l1-5', turns: [{ speaker: 'Woman', text: 'So how was the cooking class?' }, { speaker: 'Man', text: 'The teacher was great, and the food was delicious, but there were twenty of us and only five cookers. I spent most of the evening watching other people chop onions.' }] },
            { id: 'b2-l1-6', turns: [{ speaker: 'Woman', text: 'Good morning, everyone. Before we start, a quick change: today’s talk on climate and farming has been moved to Room 4 because the projector in the main hall isn’t working. The talk will still begin at ten, so you’ve got about fifteen minutes.' }] },
            { id: 'b2-l1-7', turns: [{ speaker: 'Man', text: 'I’ve lived in this flat for six years and I love it, but now that we’ve got a baby, the stairs are a real problem — there’s no lift and we’re on the fifth floor. We’ve started looking at places on the ground floor, even though they’re further from the centre.' }] },
            { id: 'b2-l1-8', turns: [{ speaker: 'Woman', text: 'People ask why I volunteer at the animal shelter every weekend. It’s not that I don’t have other things to do. It’s simply that after a week in the office, spending a few hours with animals who don’t care about deadlines is the best way I know to switch off.' }] },
          ],
          items: [
            lc('b2-l1-1', 'What does the man think about the new manager?', ['She made changes too quickly.', 'Her approach was sensible.', 'She seemed unsure of herself.'], 1, 'He says it was clever: people understood her changes because she listened first.'),
            lc('b2-l1-2', 'What was the man’s criticism of the documentary?', ['The photography was poor.', 'It was too short.', 'It did not have a clear focus.'], 2, 'They tried to cover too much; he wanted one focus.'),
            lc('b2-l1-3', 'Why is the woman calling?', ['to offer a different hotel', 'to ask for an extra payment', 'to change the date of the trip'], 0, 'The chosen hotel is full, so she offers its sister hotel at no extra cost.'),
            lc('b2-l1-4', 'What helped the man most with his running?', ['new equipment', 'training with other people', 'running every morning'], 1, 'Joining a club and running with others kept him going.'),
            lc('b2-l1-5', 'What was the problem with the cooking class?', ['The teacher was not helpful.', 'The food was disappointing.', 'There was not enough equipment for everyone.'], 2, 'Twenty people and only five cookers.'),
            lc('b2-l1-6', 'What has changed about the talk?', ['the time', 'the room', 'the speaker'], 1, 'It has moved to Room 4; it still starts at ten.'),
            lc('b2-l1-7', 'Why does the man want to move?', ['The flat is too far from the centre.', 'There is no lift in the building.', 'The rent has gone up.'], 1, 'With a baby, the stairs to the fifth floor without a lift are a problem.'),
            lc('b2-l1-8', 'Why does the woman volunteer at the animal shelter?', ['It helps her relax after work.', 'She has nothing else to do.', 'She wants to work with animals in future.'], 0, 'It is the best way she knows to switch off after the office.'),
          ],
        },
        {
          id: 'b2-l2', section: 'listening', title: 'Part 2', plays: 2,
          instructions: 'You will hear a woman called Imane talking about her work restoring old houses in the medina. For questions 9–18, complete the sentences with a word or short phrase.',
          recordings: [{ id: 'b2-l2', turns: [{ speaker: 'Imane', text: 'Hello everyone. I’m Imane, and for the last eight years I’ve been restoring traditional houses in the medina of Fès. People often think I studied architecture, but in fact my degree was in history, which is probably why I care so much about how buildings were used, not just how they look. My first project was my own grandmother’s house, which had been empty for nearly twenty years. The roof had partly collapsed, and the biggest challenge was not the roof itself but getting materials through streets that are too narrow for cars. Everything — wood, tiles, even cement — had to be carried by donkey. The traditional houses have a courtyard in the middle, and the rooms open onto it rather than onto the street. That keeps them cool in summer, which is why I never install air conditioning. The decoration I find most difficult to repair is the carved plaster, because only a few craftsmen still know how to do it. I work with a team of six, and the youngest is just nineteen; training young people is a big part of what we do. Most of our clients are families who want to move back to the medina, though a few houses become small guesthouses. A typical project takes around eighteen months. If you’d like to see one of our houses, we open them to the public on the first Saturday of every month.' }] }],
          items: [
            gap('b2-l2-1', 'listening', 'Imane has been restoring houses for ______ years.', ['8', 'eight'], '“For the last eight years.”'),
            gap('b2-l2-2', 'listening', 'Imane’s degree was in ______.', ['history'], '“My degree was in history.”'),
            gap('b2-l2-3', 'listening', 'Her first project was her ______’s house.', ['grandmother', 'grandmother’s', 'grandmother\'s', 'grandma'], 'Her grandmother’s house.'),
            gap('b2-l2-4', 'listening', 'The biggest challenge was getting ______ through the narrow streets.', ['materials', 'the materials', 'building materials'], 'Getting materials through streets too narrow for cars.'),
            gap('b2-l2-5', 'listening', 'Materials had to be carried by ______.', ['donkey', 'donkeys'], '“Carried by donkey.”'),
            gap('b2-l2-6', 'listening', 'The rooms open onto the ______, not onto the street.', ['courtyard', 'the courtyard'], 'A courtyard in the middle.'),
            gap('b2-l2-7', 'listening', 'The hardest decoration to repair is the carved ______.', ['plaster'], '“The carved plaster.”'),
            gap('b2-l2-8', 'listening', 'The youngest member of the team is ______ years old.', ['19', 'nineteen'], '“The youngest is just nineteen.”'),
            gap('b2-l2-9', 'listening', 'A typical project takes about ______ months.', ['18', 'eighteen'], '“Around eighteen months.”'),
            gap('b2-l2-10', 'listening', 'The houses are open to the public on the first ______ of every month.', ['saturday'], '“The first Saturday of every month.”'),
          ],
        },
        {
          id: 'b2-l3', section: 'listening', title: 'Part 3', plays: 2,
          instructions: 'You will hear five short extracts in which people talk about learning a new language as an adult. For questions 19–23, choose from the list (A–H) what each speaker says. Use the letters only once. There are three extra letters which you do not need to use.',
          options: [
            { id: 'A', text: 'I was surprised how quickly I could hold a conversation.' },
            { id: 'B', text: 'I learnt more from my mistakes than from my books.' },
            { id: 'C', text: 'I needed the language for my job.' },
            { id: 'D', text: 'I found the pronunciation harder than the grammar.' },
            { id: 'E', text: 'I gave up once before starting again.' },
            { id: 'F', text: 'I prefer studying alone to studying in a class.' },
            { id: 'G', text: 'I was inspired by a member of my family.' },
            { id: 'H', text: 'I wish I had started when I was younger.' },
          ],
          recordings: [
            { id: 'b2-l3-1', turns: [{ speaker: 'Speaker 1', text: 'I tried Spanish when I was thirty and stopped after a month because I couldn’t see any progress. Five years later a colleague lent me some podcasts, and this time I stuck with it. The second time felt completely different, maybe because I wasn’t in a hurry.' }] },
            { id: 'b2-l3-2', turns: [{ speaker: 'Speaker 2', text: 'My grandfather spoke four languages and never went to university. He used to say a language is a key to another house. When he died, I decided to learn Italian, which was his favourite, and I think of him every time I open my notebook.' }] },
            { id: 'b2-l3-3', turns: [{ speaker: 'Speaker 3', text: 'The grammar of Turkish is logical, once you see the pattern. What nearly defeated me was the sounds. There are vowels we simply don’t have in Arabic, and for months people politely pretended to understand me.' }] },
            { id: 'b2-l3-4', turns: [{ speaker: 'Speaker 4', text: 'Classes never worked for me. I’d spend the whole hour worrying about the other students hearing me. With an app and a good dictionary, I can go at my own speed and repeat things as often as I like without feeling embarrassed.' }] },
            { id: 'b2-l3-5', turns: [{ speaker: 'Speaker 5', text: 'Every time I got something wrong in German, people corrected me, and I wrote the correction down. My textbook taught me rules, but those little notebooks full of my own mistakes taught me how people actually speak.' }] },
          ],
          items: [
            match('b2-l3-1', 'listening', 'Speaker 1', 'E', 'Stopped after a month, then started again five years later.'),
            match('b2-l3-2', 'listening', 'Speaker 2', 'G', 'Inspired by her grandfather.'),
            match('b2-l3-3', 'listening', 'Speaker 3', 'D', 'The sounds were harder than the logical grammar.'),
            match('b2-l3-4', 'listening', 'Speaker 4', 'F', 'Classes never worked; studying alone with an app is better.'),
            match('b2-l3-5', 'listening', 'Speaker 5', 'B', 'The notebooks of mistakes taught more than the textbook.'),
          ],
        },
        {
          id: 'b2-l4', section: 'listening', title: 'Part 4', plays: 2,
          instructions: 'You will hear an interview with a man called Anas Idrissi, who runs a project that repairs old phones and computers. For questions 24–30, choose the best answer (A, B or C).',
          recordings: [{ id: 'b2-l4', turns: [
            { speaker: 'Interviewer', text: 'Anas, how did the repair project begin?' },
            { speaker: 'Anas', text: 'Quite by chance. My own laptop broke during my final exams, and I couldn’t afford a new one. A neighbour showed me how to replace the screen, and I realised how many perfectly good machines people throw away because of one small fault.' },
            { speaker: 'Interviewer', text: 'And now you run workshops.' },
            { speaker: 'Anas', text: 'Every Saturday in the community centre. People bring their broken devices and we repair them together. I insist that the owners take part — the aim isn’t just to fix the phone, it’s to show people that they’re capable of fixing things themselves.' },
            { speaker: 'Interviewer', text: 'What’s the most common problem you see?' },
            { speaker: 'Anas', text: 'People expect it to be broken screens, but actually it’s batteries. Most batteries are designed to be replaced, but manufacturers make it difficult, so people assume the whole phone is finished.' },
            { speaker: 'Interviewer', text: 'Have the companies reacted to what you do?' },
            { speaker: 'Anas', text: 'One local shop was worried at first that we’d take their customers. Now they send us people who can’t afford their prices, and we send them people who need parts we don’t have. It’s become a partnership.' },
            { speaker: 'Interviewer', text: 'What has surprised you most?' },
            { speaker: 'Anas', text: 'How many older people come. I expected mainly students, but about half our visitors are over sixty. Many of them grew up repairing radios and bicycles, so they’re less afraid of opening a device than young people are.' },
            { speaker: 'Interviewer', text: 'What’s the biggest challenge now?' },
            { speaker: 'Anas', text: 'Space. We’ve outgrown the community centre — on some Saturdays people wait two hours. We’re looking for a bigger room, ideally one we could use during the week too.' },
            { speaker: 'Interviewer', text: 'And what would you like people to take away from the project?' },
            { speaker: 'Anas', text: 'That throwing something away should be the last option, not the first. If every family repaired just one device a year, the difference for the environment would be enormous.' },
          ] }],
          items: [
            lc('b2-l4-1', 'How did Anas become interested in repairing devices?', ['He studied electronics at university.', 'He had to repair his own laptop.', 'A shop offered him a job.'], 1, 'His laptop broke and a neighbour showed him how to fix it.'),
            lc('b2-l4-2', 'Why does Anas want owners to take part in the repairs?', ['to save time', 'to build their confidence', 'because he lacks volunteers'], 1, 'The aim is to show people they can fix things themselves.'),
            lc('b2-l4-3', 'What is the most common problem Anas sees?', ['broken screens', 'batteries', 'water damage'], 1, '“Actually it’s batteries.”'),
            lc('b2-l4-4', 'How would Anas describe his relationship with the local shop now?', ['They compete for customers.', 'They work together.', 'They have little contact.'], 1, 'It has become a partnership.'),
            lc('b2-l4-5', 'What surprised Anas about the people who come to the workshops?', ['Most of them are students.', 'Many of them are older people.', 'Few of them return.'], 1, 'About half are over sixty.'),
            lc('b2-l4-6', 'What is the main problem for the project now?', ['a lack of space', 'a lack of money', 'a lack of spare parts'], 0, 'They have outgrown the community centre.'),
            lc('b2-l4-7', 'What message does Anas want people to remember?', ['Buy the newest models.', 'Repair before you replace.', 'Recycle old devices quickly.'], 1, 'Throwing something away should be the last option.'),
          ],
        },
      ],
    },
    {
      id: 'speaking', title: 'Speaking', minutes: 14, weight: 20,
      parts: [
        {
          id: 'b2-s1', section: 'speaking', title: 'Part 1 — Interview',
          instructions: 'Answer the examiner’s questions about yourself. Give full answers with reasons and examples.',
          items: [{ id: 'b2-s1', kind: 'speaking', skill: 'speaking', prompt: 'Let’s talk about you and your free time.', questions: ['Where do you live, and what do you like about the area?', 'How do you usually spend your weekends?', 'What is something you would like to learn in the next few years? Why?', 'Do you prefer spending time with a large group of friends or a few close friends? Why?'], prepSeconds: 20, speakSeconds: 120 }],
        },
        {
          id: 'b2-s2', section: 'speaking', title: 'Part 2 — Long turn',
          instructions: 'Here are two photographs. They show people celebrating in different ways. Compare the photographs and say why you think the people have chosen to celebrate in these ways. Talk for about one minute.',
          texts: [{ id: 'b2-s2-photos', label: 'The photographs', body: 'Photo 1: A large family wedding outdoors at night: many guests, music, people dancing, long tables with food.\nPhoto 2: Two friends having a quiet birthday dinner in a small café, one candle on a cake, both smiling.' }],
          items: [{ id: 'b2-s2', kind: 'speaking', skill: 'speaking', prompt: 'Compare the photographs. Why do you think the people have chosen to celebrate in these ways?', questions: ['What is similar and what is different?', 'Why might people choose a big or a small celebration?', 'How do the people seem to be feeling?', 'Which kind of celebration would you prefer, and why?'], prepSeconds: 30, speakSeconds: 75 }],
        },
        {
          id: 'b2-s3', section: 'speaking', title: 'Part 3 — Collaborative task',
          instructions: 'Imagine your town wants to encourage young people to spend less time on their phones. Here are some ideas. Talk about how effective each idea might be, then decide which two would work best. (In the real exam you discuss this with a partner; here, give both sides yourself.)',
          texts: [{ id: 'b2-s3-ideas', label: 'Ideas', body: 'Question: How effective might these ideas be in getting young people to use their phones less?\n• free sports clubs after school\n• phone-free days at school\n• a town music festival\n• volunteering projects\n• a reward app that counts time away from the phone' }],
          items: [{ id: 'b2-s3', kind: 'speaking', skill: 'speaking', prompt: 'Discuss the ideas and decide which two would be most effective.', questions: ['What are the advantages of each idea?', 'Are there any problems with some of them?', 'Which two ideas would work best, and why?'], prepSeconds: 45, speakSeconds: 150 }],
        },
        {
          id: 'b2-s4', section: 'speaking', title: 'Part 4 — Discussion',
          instructions: 'Answer these questions. Give your opinions and support them with reasons and examples.',
          items: [{ id: 'b2-s4', kind: 'speaking', skill: 'speaking', prompt: 'Let’s talk about technology and free time.', questions: ['Do you think people today have less free time than in the past? Why?', 'Should parents limit the time their children spend online?', 'Is it better to learn new skills online or face to face?', 'How might technology change the way we relax in the future?'], prepSeconds: 20, speakSeconds: 120 }],
        },
      ],
    },
  ],
};
