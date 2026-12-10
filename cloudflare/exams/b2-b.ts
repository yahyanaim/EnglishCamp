import type { ExamPaper } from './types';

/**
 * B2 end-of-programme exam, form 2 (Form B). Same format, timing, weights and difficulty as form 1, new content.
 * Format follows Cambridge English B2 First (Reading and Use of English: 7 parts, 52 questions; Writing: essay plus
 * one task from three; Listening: 4 parts, 30 questions, each recording heard twice; Speaking: 4 parts).
 * Photos are replaced by written descriptions and the paired tasks are answered alone. All material is original
 * EnglishCamp writing.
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

export const B2_PAPER_B: ExamPaper = {
  id: 'b2-form-2',
  level: 'B2',
  version: 1,
  title: 'B2 end-of-programme exam',
  modelledOn: { exam: 'Cambridge English B2 First', formatSource: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/first/format/' },
  sections: [
    {
      id: 'reading', title: 'Reading and Use of English', minutes: 75, weight: 40,
      parts: [
        {
          id: 'b2b-r1', section: 'reading', title: 'Part 1',
          instructions: 'For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.',
          texts: [{ id: 'b2b-r1-text', label: 'The rise of the home cook', body: 'During the last few years, millions of people have (1) up cooking as a hobby. What started for many as a way to (2) themselves busy at home has become a real passion. Online videos have (3) a large part in this change, showing viewers that impressive dishes do not have to be complicated. Supermarkets have also noticed the (4) and now sell ingredients that were once hard to find. Experts say that cooking at home can (5) to a healthier diet, as people know exactly what goes into their food. However, not everyone is convinced. Some argue that the trend will soon (6) out, as busy lives leave little time for the kitchen. For now, though, home cooks show no (7) of losing interest, and cookery classes in many cities are fully (8) months in advance.' }],
          items: [
            ue('b2b-r1-1', 'vocabulary', 'Gap (1)', ['taken', 'picked', 'set', 'brought'], 0, 'Take up a hobby = start doing it.'),
            ue('b2b-r1-2', 'vocabulary', 'Gap (2)', ['keep', 'stay', 'make', 'hold'], 0, 'Keep yourself busy is the pattern; “stay busy” has no object.'),
            ue('b2b-r1-3', 'vocabulary', 'Gap (3)', ['made', 'played', 'had', 'done'], 1, 'Play a part in something is the collocation.'),
            ue('b2b-r1-4', 'vocabulary', 'Gap (4)', ['trend', 'fashion', 'habit', 'custom'], 0, 'A trend is a general change in what people do; the text calls it “the trend” later.'),
            ue('b2b-r1-5', 'vocabulary', 'Gap (5)', ['result', 'cause', 'lead', 'bring'], 2, 'Lead to = have as a result. Result needs “in”.'),
            ue('b2b-r1-6', 'vocabulary', 'Gap (6)', ['run', 'die', 'go', 'fall'], 1, 'Die out = gradually disappear.'),
            ue('b2b-r1-7', 'vocabulary', 'Gap (7)', ['sign', 'mark', 'evidence', 'proof'], 0, 'Show no sign of doing something is the fixed phrase.'),
            ue('b2b-r1-8', 'vocabulary', 'Gap (8)', ['booked', 'reserved', 'kept', 'ordered'], 0, 'Fully booked = no places left.'),
          ],
        },
        {
          id: 'b2b-r2', section: 'reading', title: 'Part 2',
          instructions: 'For questions 9–16, read the text below and think of the word which best fits each gap. Use only one word in each gap.',
          texts: [{ id: 'b2b-r2-text', label: 'The man who walked around Morocco', body: 'Two years ago, Yassir Haddad left his office job and set off (1) foot to walk all the way around Morocco. He had never done anything like it before, (2) he had always loved long walks in the mountains near his home. “People told me I was mad,” he says, “but I wanted to see my country slowly, the (3) people used to travel.” He carried everything he needed in one bag, and most nights he slept in small villages, where families often invited him to stay. “I was amazed (4) how generous people were,” he remembers. The journey took him (5) than fourteen months, and he wore out six pairs of boots. (6) the end, he had walked more than five thousand kilometres. Yassir is now writing a book about his experience, (7) he hopes will encourage others to explore. “You don’t have to go far,” he says. “Sometimes the most interesting places are the ones (8) are closest to home.”' }],
          items: [
            gap('b2b-r2-1', 'grammar', 'Gap (1)', ['on'], 'On foot = walking.'),
            gap('b2b-r2-2', 'grammar', 'Gap (2)', ['but', 'although', 'though'], 'Contrast: he had never done it, but he loved walking.'),
            gap('b2b-r2-3', 'grammar', 'Gap (3)', ['way'], 'The way people used to travel = how people travelled.'),
            gap('b2b-r2-4', 'grammar', 'Gap (4)', ['by', 'at'], 'Amazed by / at something.'),
            gap('b2b-r2-5', 'grammar', 'Gap (5)', ['more'], 'More than fourteen months.'),
            gap('b2b-r2-6', 'grammar', 'Gap (6)', ['by', 'in'], 'By the end = when the journey finished.'),
            gap('b2b-r2-7', 'grammar', 'Gap (7)', ['which'], 'Non-defining relative clause after a comma: which (not that).'),
            gap('b2b-r2-8', 'grammar', 'Gap (8)', ['that', 'which'], 'Defining relative clause: the ones that are closest.'),
          ],
        },
        {
          id: 'b2b-r3', section: 'reading', title: 'Part 3',
          instructions: 'For questions 17–24, read the text below. Use the word given in capitals after the text to form a word that fits in each gap.',
          texts: [
            { id: 'b2b-r3-text', label: 'Learning by teaching', body: 'Many students find that the most (1) way to learn something is to teach it to someone else. When you explain an idea, you quickly notice any (2) in your own understanding. Researchers call this the “protégé effect”, and its (3) has been shown in many studies. In one experiment, students who prepared to teach a lesson remembered far more than those who simply studied for a test. Teachers say the method also builds (4), because students feel proud when they help others. However, it is (5) to expect every student to enjoy it: some find speaking in front of others extremely (6). For them, writing a short guide for a classmate can work just as well. The key, experts say, is (7) to others what you have learnt, in your own words. Even a short (8) to a friend can make a difference.' },
            { id: 'b2b-r3-words', label: 'Words in capitals', body: '(1) EFFECT · (2) WEAK · (3) IMPORTANT · (4) CONFIDENT · (5) REAL · (6) STRESS · (7) EXPLAIN · (8) CONVERSE' }],
          items: [
            gap('b2b-r3-1', 'vocabulary', 'EFFECT', ['effective'], 'An adjective before “way”: effective.'),
            gap('b2b-r3-2', 'vocabulary', 'WEAK', ['weaknesses', 'weakness'], 'After “any” we need a noun: weaknesses.'),
            gap('b2b-r3-3', 'vocabulary', 'IMPORTANT', ['importance'], 'After “its” we need a noun: importance.'),
            gap('b2b-r3-4', 'vocabulary', 'CONFIDENT', ['confidence'], 'Build confidence (noun).'),
            gap('b2b-r3-5', 'vocabulary', 'REAL', ['unrealistic'], 'It is unrealistic (not sensible) to expect every student to enjoy it.'),
            gap('b2b-r3-6', 'vocabulary', 'STRESS', ['stressful'], 'Speaking in front of others is stressful (adjective).'),
            gap('b2b-r3-7', 'vocabulary', 'EXPLAIN', ['explaining'], 'After “is” as a subject complement: explaining (to others).'),
            gap('b2b-r3-8', 'vocabulary', 'CONVERSE', ['conversation'], 'A short conversation (noun).'),
          ],
        },
        {
          id: 'b2b-r4', section: 'reading', title: 'Part 4',
          instructions: 'For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between two and five words, including the word given.',
          items: [
            gap('b2b-r4-1', 'grammar', 'I last saw Rachid three years ago.\nSEEN\nI ______ three years.', ['haven’t seen Rachid for', 'have not seen Rachid for', 'haven\'t seen Rachid for', 'have not seen him for', 'haven’t seen him for', 'haven\'t seen him for'], 'Present perfect negative + for + a period.'),
            gap('b2b-r4-2', 'grammar', '“Don’t touch the paintings,” the guide told us.\nNOT\nThe guide told us ______ the paintings.', ['not to touch'], 'Reported command: tell someone not to do something.'),
            gap('b2b-r4-3', 'grammar', 'It was such a long film that I fell asleep.\nSO\nThe film ______ I fell asleep.', ['was so long that'], 'so + adjective + that.'),
            gap('b2b-r4-4', 'grammar', 'They are building a new bridge over the river.\nBEING\nA new bridge ______ over the river.', ['is being built'], 'Present continuous passive: is being built.'),
            gap('b2b-r4-5', 'grammar', 'I regret not studying harder at school.\nWISH\nI ______ harder at school.', ['wish I had studied', 'wish I’d studied', 'wish I\'d studied'], 'Wish + past perfect for a past regret.'),
            gap('b2b-r4-6', 'grammar', 'It’s possible that Amal forgot about the meeting.\nMIGHT\nAmal ______ about the meeting.', ['might have forgotten'], 'might have + past participle for a past possibility.'),
          ],
        },
        {
          id: 'b2b-r5', section: 'reading', title: 'Part 5',
          instructions: 'You are going to read an article about a young man who became a beekeeper. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.',
          texts: [{ id: 'b2b-r5-text', label: 'The city beekeeper', body: 'When Omar Lahlou was offered a place on a beekeeping course, his first reaction was to laugh. He was twenty-four, worked in marketing and had been stung only once in his life — an experience he had no wish to repeat. The course was a gift from his aunt, who kept bees on her farm in the Atlas mountains and had long hoped that someone in the family would continue her work. “I went to make her happy,” Omar admits. “I fully expected to spend the weekend hiding behind the other students.”\n\nWhat changed his mind was not the honey, which he had always liked, but the bees themselves. On the second morning, the instructor opened a hive and invited the group to watch. “I thought it would be chaos,” Omar says. “Instead, every bee seemed to know exactly what to do. Some were cleaning, some were feeding the young, some were guarding the entrance. It was like watching a city that ran perfectly.” By the end of the weekend, he had asked so many questions that the instructor jokingly offered him a job.\n\nBack in Casablanca, Omar faced a practical problem: he lived in a flat. Keeping bees in a city seemed impossible until he discovered a group of urban beekeepers who kept hives on rooftops. Their bees, he learnt, often produce more honey than those in the countryside, because city parks and gardens offer a wider variety of flowers and fewer chemicals than modern farms. The building manager took some persuading, but agreed after Omar promised to put the hive in a corner of the roof that nobody used.\n\nThe first year was a series of small disasters. He opened the hive too often, which disturbed the bees, and in late summer he lost almost half the colony to a disease he had not recognised. “I was ready to give up,” he says. “I felt I had let the bees down.” It was his aunt who persuaded him to continue. She reminded him that she had lost entire hives in her first years and told him that beekeepers learn more from their failures than from their successes.\n\nToday Omar looks after eleven hives on four buildings and has reduced his marketing work to three days a week. He sells honey to local cafés, but he insists the money is not the point. Much of his time is spent visiting schools, where he shows children how bees live and why they matter for the food we eat. “Children are usually afraid at first,” he says, “just like I was. Then they see how organised the bees are, and the fear turns into curiosity.”\n\nHis aunt, now in her seventies, still keeps bees on the farm. Last spring Omar spent a week there, and for the first time she let him manage her hives alone. “She didn’t say much,” he smiles. “But she didn’t check my work afterwards either. From her, that is the biggest compliment possible.”' }],
          items: [
            mc('b2b-r5-1', 'Why did Omar go on the beekeeping course?', ['He had always wanted to keep bees.', 'He wanted to please a relative.', 'He needed new skills for his job.', 'He hoped to overcome his fear of being stung.'], 1, '“I went to make her happy” — the course was a gift from his aunt.'),
            mc('b2b-r5-2', 'What impressed Omar most during the course?', ['the taste of the honey', 'the instructor’s knowledge', 'the way the bees worked together', 'the number of bees in one hive'], 2, 'Every bee knew what to do; it was like a city that ran perfectly.'),
            mc('b2b-r5-3', 'According to the article, city bees can produce more honey because', ['city hives are protected from bad weather.', 'cities have more kinds of flowers and fewer chemicals.', 'rooftops are warmer than the countryside.', 'urban beekeepers check their hives more often.'], 1, 'Parks and gardens offer a wider variety of flowers and fewer chemicals than modern farms.'),
            mc('b2b-r5-4', 'What does “I felt I had let the bees down” show about Omar?', ['He blamed himself for what happened.', 'He was angry with his aunt.', 'He thought the bees were too difficult to keep.', 'He was worried about losing money.'], 0, 'To let someone down = to disappoint them; he felt responsible for the losses.'),
            mc('b2b-r5-5', 'What does Omar say about his visits to schools?', ['He earns more from them than from honey.', 'Children are rarely interested at first.', 'Children’s feelings about bees change during his visits.', 'Teachers ask him to talk about healthy food.'], 2, 'The children’s fear “turns into curiosity”.'),
            mc('b2b-r5-6', 'Why does Omar describe his aunt’s behaviour as a compliment?', ['She praised his work in front of others.', 'She trusted him enough not to check his work.', 'She asked him to take over the farm.', 'She gave him her hives as a present.'], 1, 'She let him manage the hives alone and did not check his work afterwards.'),
          ],
        },
        {
          id: 'b2b-r6', section: 'reading', title: 'Part 6',
          instructions: 'You are going to read an article about a night school for adults. Six sentences have been removed from the article. Choose from the sentences A–G the one which fits each gap (37–42). There is one extra sentence which you do not need to use.',
          texts: [
            { id: 'b2b-r6-text', label: 'Second chances after dark', body: 'Every evening at seven, when the children have gone home, a primary school in Meknes fills up again. This time the students are adults, some of them in their sixties, and they have come to learn to read and write. (1) Many of them left school at a young age to work or to help their families.\n\nThe classes were started five years ago by Fatima Zahra, a retired teacher. She noticed that several parents at the school could not read the notes she sent home. (2) Instead, she put a small notice on the school gate offering free lessons, and waited to see who would come.\n\nOn the first evening, only three people arrived. (3) By the end of the first year, there were more than forty students and a waiting list.\n\nThe teachers are all volunteers, including two former students who now help beginners. Lessons are practical: students learn to read bus timetables, fill in forms and write messages on their phones. (4) “I don’t teach them poems,” Fatima says. “I teach them how to read their electricity bill.”\n\nFor many students, the biggest change is not in their reading but in their confidence. (5) One grandmother told Fatima that the best moment of her life was reading a bedtime story to her grandson for the first time.\n\nThe school now hopes to open a second class in the mornings, for people who work in the evenings. (6) Fatima is sure they will find a way. “There is always someone who wants to learn,” she says.' },
            { id: 'b2b-r6-options', label: 'Sentences', body: 'A — Word quickly spread, however, and the numbers grew every week.\nB — They no longer have to ask their children for help with official letters.\nC — For most of them, it is the first time they have sat in a classroom in decades.\nD — The aim is to make reading useful from the very first lesson.\nE — The difficulty will be finding enough teachers who are free during the day.\nF — She knew that asking them directly might embarrass them.\nG — The school receives money from the government for each student.' }],
          options: [{ id: 'A', text: 'A' }, { id: 'B', text: 'B' }, { id: 'C', text: 'C' }, { id: 'D', text: 'D' }, { id: 'E', text: 'E' }, { id: 'F', text: 'F' }, { id: 'G', text: 'G' }],
          items: [
            match('b2b-r6-1', 'reading', 'Gap (1)', 'C', 'Adults back in a classroom for the first time in decades; the next sentence explains they left school young.'),
            match('b2b-r6-2', 'reading', 'Gap (2)', 'F', 'She did not ask them directly; “Instead” she put up a notice.'),
            match('b2b-r6-3', 'reading', 'Gap (3)', 'A', '“However” contrasts with only three people; numbers then grew to forty.'),
            match('b2b-r6-4', 'reading', 'Gap (4)', 'D', 'Practical lessons make reading useful at once, as the quote about bills shows.'),
            match('b2b-r6-5', 'reading', 'Gap (5)', 'B', 'Confidence: they no longer depend on their children; the grandmother example follows.'),
            match('b2b-r6-6', 'reading', 'Gap (6)', 'E', 'A morning class needs teachers free in the day; Fatima is sure they will find a way. G is not mentioned.'),
          ],
        },
        {
          id: 'b2b-r7', section: 'reading', title: 'Part 7',
          instructions: 'You are going to read about four people who moved abroad for work. For questions 43–52, choose from the people (A–D). The people may be chosen more than once.',
          texts: [
            { id: 'A', label: 'A — Nabil, engineer in Germany', body: 'I moved to Munich for a job with a car company. Learning German was the hardest part; I had studied it for a year, but in real conversations people spoke much faster than my teacher. For the first six months I ate lunch alone because I couldn’t follow the jokes. What helped was joining a football team. On the pitch, nobody cares about your grammar. I still miss my mother’s cooking, but I don’t regret coming.' },
            { id: 'B', label: 'B — Salma, nurse in Canada', body: 'Hospitals in Canada were looking for nurses, and the salary was three times what I earned at home. The work itself was familiar, but the paperwork before I could start took almost a year, which was frustrating. The winters were a shock — minus thirty! My colleagues were very welcoming, though, and one of them invited me to spend my first Christmas with her family. I plan to stay another five years and then go home to open a clinic.' },
            { id: 'C', label: 'C — Driss, chef in Dubai', body: 'I was offered a job in a hotel kitchen with people from twenty countries. Everyone spoke English, so language wasn’t a problem, but the working hours were very long, and in my first year I hardly saw the city. What I gained was experience: I learnt dishes from India, Lebanon and the Philippines. My dream is to come back and open a restaurant that mixes all of them with Moroccan food.' },
            { id: 'D', label: 'D — Houda, teacher in Spain', body: 'I teach French in a secondary school in Valencia. I already spoke Spanish, so I settled in quickly, and the climate is very similar to home. The surprise was the timetable: lunch at three and dinner at ten! What I find hard is being far from my parents, who are getting older. I call them every day. I haven’t decided whether to stay; it depends on whether I get a permanent contract.' },
          ],
          options: [{ id: 'A', text: 'Nabil' }, { id: 'B', text: 'Salma' }, { id: 'C', text: 'Driss' }, { id: 'D', text: 'Houda' }],
          items: [
            match('b2b-r7-1', 'reading', 'Which person had to wait a long time before starting work?', 'B', 'The paperwork took almost a year.'),
            match('b2b-r7-2', 'reading', 'Which person found that classroom learning did not prepare them for real conversations?', 'A', 'People spoke much faster than his teacher.'),
            match('b2b-r7-3', 'reading', 'Which person was surprised by local habits around meals?', 'D', 'Lunch at three and dinner at ten.'),
            match('b2b-r7-4', 'reading', 'Which person had little free time at first?', 'C', 'Long hours: in his first year he hardly saw the city.'),
            match('b2b-r7-5', 'reading', 'Which person made friends through a sport?', 'A', 'Joining a football team helped.'),
            match('b2b-r7-6', 'reading', 'Which person mentions the money as a reason for moving?', 'B', 'The salary was three times what she earned at home.'),
            match('b2b-r7-7', 'reading', 'Which person is unsure about their future plans?', 'D', 'She hasn’t decided whether to stay.'),
            match('b2b-r7-8', 'reading', 'Which person wants to combine food from different cultures?', 'C', 'He wants a restaurant that mixes Indian, Lebanese and Filipino dishes with Moroccan food.'),
            match('b2b-r7-9', 'reading', 'Which person found the weather very different from home?', 'B', 'The winters were a shock: minus thirty.'),
            match('b2b-r7-10', 'reading', 'Which person worries about family members back home?', 'D', 'Her parents are getting older and she calls them every day.'),
          ],
        },
      ],
    },
    {
      id: 'writing', title: 'Writing', minutes: 80, weight: 20,
      parts: [
        {
          id: 'b2b-w1', section: 'writing', title: 'Part 1',
          instructions: 'You must answer this question. Write your answer in 140–190 words in an appropriate style.',
          texts: [{ id: 'b2b-w1-task', label: 'Essay question', body: 'In your English class you have been talking about work. Now your teacher has asked you to write an essay.\n\nIs it better to work from home or in an office?\n\nNotes — write about:\n1. getting work done\n2. relationships with colleagues\n3. ……………… (your own idea)' }],
          items: [{ id: 'b2b-w1', kind: 'writing', skill: 'writing', prompt: 'Write an essay using all the notes and giving reasons for your point of view.', points: ['Write about getting work done.', 'Write about relationships with colleagues.', 'Add an idea of your own.', 'Give your opinion with reasons.'], minWords: 140, maxWords: 190, marks: 20 }],
        },
        {
          id: 'b2b-w2', section: 'writing', title: 'Part 2', chooseOne: true,
          instructions: 'Write an answer to ONE of the questions in this part. Write your answer in 140–190 words in an appropriate style.',
          items: [
            { id: 'b2b-w2-article', kind: 'writing', skill: 'writing', prompt: 'You see this announcement on an English-language website:\n“Articles wanted: A person who taught me something important. Who was this person, what did they teach you, and how has it changed you? The best articles will appear on our site.”\nWrite your article.', points: ['Say who the person was.', 'Explain what they taught you.', 'Say how it changed you, with an example.'], minWords: 140, maxWords: 190, marks: 20 },
            { id: 'b2b-w2-email', kind: 'writing', skill: 'writing', prompt: 'You have received this email from your English-speaking friend, Lucy:\n“My cousin wants to visit your country for two weeks in winter. What is the best part of the country to go to at that time of year, and what should she pack? Also, is there any food she really must try? Thanks, Lucy”\nWrite your email.', points: ['Recommend a place for winter, with reasons.', 'Say what to pack.', 'Recommend food to try.'], minWords: 140, maxWords: 190, marks: 20 },
            { id: 'b2b-w2-report', kind: 'writing', skill: 'writing', prompt: 'Your college wants to improve its library. The director has asked students to write a report.\n“Describe how students use the library at the moment, say what problems there are, and suggest two changes that would make it more useful.”\nWrite your report.', points: ['Describe how students use the library now.', 'Explain the problems.', 'Suggest two changes, with reasons.'], minWords: 140, maxWords: 190, marks: 20 },
          ],
        },
      ],
    },
    {
      id: 'listening', title: 'Listening', minutes: 40, weight: 20,
      parts: [
        {
          id: 'b2b-l1', section: 'listening', title: 'Part 1', plays: 2,
          instructions: 'You will hear people talking in eight different situations. For questions 1–8, choose the best answer (A, B or C).',
          recordings: [
            { id: 'b2b-l1-1', turns: [{ speaker: 'Woman', text: 'I’d been looking forward to the course for months, and the content was excellent. But the room was so cold that half of us kept our coats on, and by the afternoon I could hardly concentrate. I’ve written to the organisers about it.' }] },
            { id: 'b2b-l1-2', turns: [{ speaker: 'Man', text: 'I know the flat’s smaller than the last one, and the kitchen is tiny. But I can walk to work in ten minutes now instead of sitting in traffic for an hour. That alone has changed my life.' }] },
            { id: 'b2b-l1-3', turns: [{ speaker: 'Woman', text: 'Could you check something for me? I ordered a blue lamp, but the one in the box is green. The size and the price are right, it’s just not the one I chose. I’d like to swap it rather than get my money back.' }] },
            { id: 'b2b-l1-4', turns: [{ speaker: 'Man', text: 'People think running a marathon is about strong legs, but honestly, the hardest part is in your head. Around kilometre thirty, your body is telling you to stop, and you have to find reasons to keep going.' }] },
            { id: 'b2b-l1-5', turns: [{ speaker: 'Woman', text: 'Our neighbours have been building an extension for six months. The noise starts at seven every morning. I’ve spoken to them politely twice, and they apologised, but nothing has changed. I don’t want to fall out with them, but I’m running out of patience.' }] },
            { id: 'b2b-l1-6', turns: [{ speaker: 'Man', text: 'The tickets weren’t cheap, and I nearly didn’t go. But from the first song, the atmosphere was incredible — everyone was singing along. I’d pay twice as much to see them again.' }] },
            { id: 'b2b-l1-7', turns: [{ speaker: 'Woman', text: 'Welcome, everyone. Before we start the tour, please switch your phones to silent. You’re welcome to take photos in all the rooms except the last one, where the old manuscripts are kept. The light can damage them.' }] },
            { id: 'b2b-l1-8', turns: [{ speaker: 'Man', text: 'I chose the cheaper phone in the end. The expensive one had a better camera, but I hardly take photos. What I really need is a battery that lasts, and this one goes for two days.' }] },
          ],
          items: [
            lc('b2b-l1-1', 'What problem does the woman mention about the course?', ['The content was poor.', 'The room was too cold.', 'The organisers were unhelpful.'], 1, 'The content was excellent, but the room was so cold she couldn’t concentrate.'),
            lc('b2b-l1-2', 'What does the man like most about his new flat?', ['its size', 'its kitchen', 'its location'], 2, 'He can walk to work in ten minutes.'),
            lc('b2b-l1-3', 'What does the woman want to do?', ['get a refund', 'exchange the lamp', 'complain about the price'], 1, 'She would like to swap it rather than get her money back.'),
            lc('b2b-l1-4', 'According to the man, the hardest part of a marathon is', ['staying mentally strong.', 'training your legs.', 'running the first thirty kilometres.'], 0, '“The hardest part is in your head.”'),
            lc('b2b-l1-5', 'How does the woman feel about her neighbours?', ['She has decided to stop speaking to them.', 'She is becoming impatient with them.', 'She thinks they have not apologised.'], 1, 'They apologised, but nothing changed and she is running out of patience.'),
            lc('b2b-l1-6', 'What does the man say about the concert?', ['It was too expensive.', 'He enjoyed it very much.', 'The singers were disappointing.'], 1, 'The atmosphere was incredible; he would pay twice as much to go again.'),
            lc('b2b-l1-7', 'What are the visitors told?', ['Photos are not allowed in one room.', 'Phones must be left at the entrance.', 'The last room is closed today.'], 0, 'Photos are allowed everywhere except the manuscripts room.'),
            lc('b2b-l1-8', 'Why did the man choose the cheaper phone?', ['It has a better camera.', 'Its battery lasts longer.', 'It is easier to use.'], 1, 'He needs a battery that lasts; this one goes for two days.'),
          ],
        },
        {
          id: 'b2b-l2', section: 'listening', title: 'Part 2', plays: 2,
          instructions: 'You will hear a man called Reda talking about his work as a wildlife photographer. For questions 9–18, complete the sentences with a word or short phrase.',
          recordings: [{ id: 'b2b-l2', turns: [{ speaker: 'Reda', text: 'I’ve been a wildlife photographer for twelve years now, but I actually started out studying biology. I picked up a camera during a field trip to the desert, when I wanted to record the animals we were counting, and I never put it down again. People imagine my job is all about exciting moments, but most of it is waiting. Last year I spent nineteen days in a small hide in the mountains to photograph a Barbary macaque family — and I got the picture I wanted on the very last morning. The most important piece of equipment I carry isn’t my camera, it’s a good pair of boots, because I walk long distances to reach the animals. I always work early in the morning, because the light is soft and the animals are most active. One thing I never do is feed animals to get a photo; it changes their behaviour and can make them dangerous. My favourite place to work is the Souss-Massa national park, near the coast, where you can see the northern bald ibis, a very rare bird. These days I also run workshops for young photographers. The first thing I teach them is patience, and the second is respect for the animals. My photos have appeared in several magazines, but what I’m proudest of is a children’s book about desert animals that I made with my sister, who wrote the text. Next year I’m planning a project about birds that live in cities, which I think people will find surprising.' }] }],
          items: [
            gap('b2b-l2-1', 'listening', 'Reda has worked as a wildlife photographer for ______ years.', ['12', 'twelve'], '“For twelve years now.”'),
            gap('b2b-l2-2', 'listening', 'Before photography, Reda studied ______.', ['biology'], '“I started out studying biology.”'),
            gap('b2b-l2-3', 'listening', 'He first used a camera during a field trip to the ______.', ['desert'], '“A field trip to the desert.”'),
            gap('b2b-l2-4', 'listening', 'He says most of his job involves ______.', ['waiting'], '“Most of it is waiting.”'),
            gap('b2b-l2-5', 'listening', 'He once stayed in a hide for ______ days.', ['19', 'nineteen'], '“Nineteen days in a small hide.”'),
            gap('b2b-l2-6', 'listening', 'The most important thing he carries is a pair of ______.', ['boots', 'good boots'], '“A good pair of boots.”'),
            gap('b2b-l2-7', 'listening', 'He prefers to work in the ______.', ['early morning', 'morning', 'mornings'], '“I always work early in the morning.”'),
            gap('b2b-l2-8', 'listening', 'He never ______ animals to get a photo.', ['feeds', 'feed'], '“One thing I never do is feed animals.”'),
            gap('b2b-l2-9', 'listening', 'In his workshops, the first thing he teaches is ______.', ['patience'], '“The first thing I teach them is patience.”'),
            gap('b2b-l2-10', 'listening', 'He is proudest of a children’s ______ he made with his sister.', ['book'], '“A children’s book about desert animals.”'),
          ],
        },
        {
          id: 'b2b-l3', section: 'listening', title: 'Part 3', plays: 2,
          instructions: 'You will hear five short extracts in which people talk about moving to a new city. For questions 19–23, choose from the list (A–H) what each speaker says. Use the letters only once. There are three extra letters which you do not need to use.',
          recordings: [
            { id: 'b2b-l3-1', turns: [{ speaker: 'Speaker 1', text: 'I expected the hardest thing to be finding a flat, but that was easy. What I didn’t expect was how lonely the evenings would be. Everyone at work went straight home, and it took me months to build a social life.' }] },
            { id: 'b2b-l3-2', turns: [{ speaker: 'Speaker 2', text: 'Honestly, I moved because the rent in my old city was impossible. Here I pay half as much for a flat twice the size. Everything else — the job, the friends — came later. Money was the reason, and I don’t mind admitting it.' }] },
            { id: 'b2b-l3-3', turns: [{ speaker: 'Speaker 3', text: 'I made a rule for myself: say yes to every invitation for the first three months, even if I was tired. I went to some very strange events, but that’s how I met the people who are now my closest friends.' }] },
            { id: 'b2b-l3-4', turns: [{ speaker: 'Speaker 4', text: 'Learning my way around was a nightmare at first. The bus routes made no sense to me, and I got lost almost every day. So I bought a bike, and suddenly I understood how the whole city fitted together.' }] },
            { id: 'b2b-l3-5', turns: [{ speaker: 'Speaker 5', text: 'I was sure I would hate leaving the coast. I’d lived by the sea all my life. But the mountains here have given me something new — I go walking every weekend now, which I never did before.' }] },
          ],
          options: [
            { id: 'A', text: 'I was surprised by how isolated I felt.' },
            { id: 'B', text: 'I moved mainly for financial reasons.' },
            { id: 'C', text: 'I made a deliberate effort to meet people.' },
            { id: 'D', text: 'Finding my way around was difficult at first.' },
            { id: 'E', text: 'I discovered a new interest.' },
            { id: 'F', text: 'I regret leaving my old city.' },
            { id: 'G', text: 'My employer helped me to settle in.' },
            { id: 'H', text: 'I found the local language hard to understand.' },
          ],
          items: [
            match('b2b-l3-1', 'listening', 'Speaker 1', 'A', 'The evenings were lonely, which she didn’t expect.'),
            match('b2b-l3-2', 'listening', 'Speaker 2', 'B', 'The rent was the reason: “Money was the reason.”'),
            match('b2b-l3-3', 'listening', 'Speaker 3', 'C', 'A rule to say yes to every invitation.'),
            match('b2b-l3-4', 'listening', 'Speaker 4', 'D', 'He got lost almost every day until he bought a bike.'),
            match('b2b-l3-5', 'listening', 'Speaker 5', 'E', 'She now goes walking in the mountains, which she never did before.'),
          ],
        },
        {
          id: 'b2b-l4', section: 'listening', title: 'Part 4', plays: 2,
          instructions: 'You will hear an interview with a woman called Sanaa Berrada, who started a business making clothes from recycled materials. For questions 24–30, choose the best answer (A, B or C).',
          recordings: [{ id: 'b2b-l4', turns: [
            { speaker: 'Interviewer', text: 'Sanaa, your clothes are now sold in six countries. Where did the idea come from?' },
            { speaker: 'Sanaa', text: 'From my grandmother, really. She never threw anything away. When a shirt wore out, she turned it into a bag or a cushion. When I studied fashion, I was shocked by how much fabric was wasted, and I remembered her.' },
            { speaker: 'Interviewer', text: 'Was it difficult to get started?' },
            { speaker: 'Sanaa', text: 'Finding materials was easy — factories were happy to give me their leftover fabric. The hard part was convincing shops. Many buyers assumed recycled meant poor quality, so I had to prove them wrong one piece at a time.' },
            { speaker: 'Interviewer', text: 'How did you do that?' },
            { speaker: 'Sanaa', text: 'I stopped talking about recycling in my first meetings. I just showed the clothes and let people touch them. Only when they said they liked them did I explain where the fabric came from.' },
            { speaker: 'Interviewer', text: 'Your prices are not low. Some people say that’s a problem.' },
            { speaker: 'Sanaa', text: 'I understand that. But every piece is made by hand by women in my workshop, and I pay them a fair wage. I would rather sell fewer clothes than pay people badly.' },
            { speaker: 'Interviewer', text: 'What has been your biggest mistake?' },
            { speaker: 'Sanaa', text: 'Growing too fast. In our second year we accepted a huge order from a chain store, and we couldn’t make it in time. We nearly lost the business. Now I only accept what we can really produce.' },
            { speaker: 'Interviewer', text: 'And what’s next?' },
            { speaker: 'Sanaa', text: 'A repair service. If one of our jackets tears, customers can send it back and we’ll fix it for free. I want people to keep clothes for years, not months.' },
          ] }],
          items: [
            lc('b2b-l4-1', 'Sanaa got the idea for her business from', ['a course she took at university.', 'the way a family member reused things.', 'a factory she visited.'], 1, 'Her grandmother never threw anything away and turned old clothes into new things.'),
            lc('b2b-l4-2', 'What was the main difficulty when Sanaa started?', ['getting enough fabric', 'persuading shops to sell her clothes', 'finding people to work for her'], 1, 'The hard part was convincing shops, which assumed recycled meant poor quality.'),
            lc('b2b-l4-3', 'In her first meetings with buyers, Sanaa', ['explained the benefits of recycling first.', 'let the clothes speak for themselves.', 'offered lower prices.'], 1, 'She showed the clothes and only explained the fabric after buyers said they liked them.'),
            lc('b2b-l4-4', 'Why are Sanaa’s prices high?', ['The recycled fabric is expensive.', 'She pays her workers fairly.', 'She sells in six countries.'], 1, 'Pieces are handmade and she pays a fair wage.'),
            lc('b2b-l4-5', 'What does Sanaa say about her biggest mistake?', ['She accepted more work than she could do.', 'She opened too many shops.', 'She refused an important order.'], 0, 'A huge order they could not make in time nearly ended the business.'),
            lc('b2b-l4-6', 'What does Sanaa do differently now?', ['She works only with chain stores.', 'She only takes orders she can complete.', 'She has hired more staff.'], 1, '“Now I only accept what we can really produce.”'),
            lc('b2b-l4-7', 'Sanaa’s new repair service aims to', ['make customers keep their clothes longer.', 'earn more money from each customer.', 'reduce the number of complaints.'], 0, '“I want people to keep clothes for years, not months.”'),
          ],
        },
      ],
    },
    {
      id: 'speaking', title: 'Speaking', minutes: 14, weight: 20,
      parts: [
        {
          id: 'b2b-s1', section: 'speaking', title: 'Part 1 — Interview',
          instructions: 'Answer the examiner’s questions about yourself. Give full answers with reasons and examples.',
          items: [{ id: 'b2b-s1', kind: 'speaking', skill: 'speaking', prompt: 'Let’s talk about you and your plans.', questions: ['What do you enjoy most about your work or studies? Why?', 'How do you usually relax after a busy day?', 'Tell me about a place you would really like to visit. Why there?', 'Do you prefer planning things carefully or deciding at the last minute? Why?'], prepSeconds: 20, speakSeconds: 120 }],
        },
        {
          id: 'b2b-s2', section: 'speaking', title: 'Part 2 — Long turn',
          instructions: 'Here are two photographs. They show people learning in different situations. Compare the photographs and say what you think the people are enjoying about learning in these ways.',
          texts: [{ id: 'b2b-s2-photos', label: 'The photographs', body: 'Photo 1: A group of adults in an evening cooking class, laughing as a teacher shows them how to make bread.\nPhoto 2: A teenager at home late at night, wearing headphones and following an online maths lesson on a laptop.' }],
          items: [{ id: 'b2b-s2', kind: 'speaking', skill: 'speaking', prompt: 'Compare the photographs. What do you think the people are enjoying about learning in these ways?', questions: ['What is similar and what is different?', 'What might be the advantages of each way of learning?', 'How do the people seem to be feeling?', 'Which way of learning would you prefer, and why?'], prepSeconds: 30, speakSeconds: 75 }],
        },
        {
          id: 'b2b-s3', section: 'speaking', title: 'Part 3 — Collaborative task',
          instructions: 'Imagine a company wants to make its employees happier at work. Here are some ideas. Talk about how much each idea might help, then decide which two ideas would make the biggest difference.',
          texts: [{ id: 'b2b-s3-ideas', label: 'Ideas', body: '1. letting staff work from home two days a week\n2. offering free healthy lunches\n3. giving everyone an extra week of holiday\n4. organising team trips and activities\n5. paying for courses that staff choose' }],
          items: [{ id: 'b2b-s3', kind: 'speaking', skill: 'speaking', prompt: 'Discuss the ideas and decide which two would make the biggest difference.', questions: ['What are the advantages of each idea?', 'Are there any problems with some of them?', 'Which two ideas would help most, and why?'], prepSeconds: 45, speakSeconds: 150 }],
        },
        {
          id: 'b2b-s4', section: 'speaking', title: 'Part 4 — Discussion',
          instructions: 'Answer these questions. Give your opinions and support them with reasons and examples.',
          items: [{ id: 'b2b-s4', kind: 'speaking', skill: 'speaking', prompt: 'Let’s talk about work and happiness.', questions: ['Is it more important to enjoy your job or to earn a good salary? Why?', 'Should young people choose a job they love even if it is hard to find work in that area?', 'How has the way people work changed in your country in recent years?', 'Do you think most people will work fewer hours in the future?'], prepSeconds: 20, speakSeconds: 120 }],
        },
      ],
    },
  ],
};
