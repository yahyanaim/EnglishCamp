import type { ExamPaper } from './types';

/**
 * B1 end-of-programme exam, form 2 (Form B). Same format, timing and difficulty as form 1, new content.
 * Format follows Cambridge English B1 Preliminary (Reading: 6 parts, 32 questions; Writing: 2 parts;
 * Listening: 4 parts, 25 questions, each recording heard twice; Speaking: 4 parts). Paired speaking tasks
 * are answered alone. All material is original EnglishCamp writing.
 */
export const B1_PAPER_B: ExamPaper = {
  id: 'b1-form-2',
  level: 'B1',
  version: 1,
  title: 'B1 end-of-programme exam',
  modelledOn: { exam: 'Cambridge English B1 Preliminary', formatSource: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/preliminary/format/' },
  sections: [
    {
      id: 'reading', title: 'Reading', minutes: 45, weight: 25,
      parts: [
        {
          id: 'b1b-r1', section: 'reading', title: 'Part 1',
          instructions: 'For each question, choose the correct answer.',
          items: [
            { id: 'b1b-r1-1', kind: 'choice', skill: 'reading', prompt: 'CITY LIBRARY\nThe study rooms upstairs are for silent work only. If you need to work in a group, please book one of the meeting rooms on the ground floor at reception.', choices: [{ id: 'A', text: 'Groups who want to talk should use rooms downstairs.' }, { id: 'B', text: 'You must book the upstairs study rooms at reception.' }, { id: 'C', text: 'The meeting rooms are only for library staff.' }], answer: 'A', explanation: 'Group work goes in the ground-floor meeting rooms; upstairs is silent.' },
            { id: 'b1b-r1-2', kind: 'choice', skill: 'reading', prompt: 'Hi Sami, I’ve left the spare key with Mrs Hall at number 12, as you asked. She’s out until 6, so don’t go round before then. — Nora', choices: [{ id: 'A', text: 'Sami should collect the key from Nora after 6.' }, { id: 'B', text: 'Sami can get the key from a neighbour this evening.' }, { id: 'C', text: 'Mrs Hall will bring the key to Sami at 6.' }], answer: 'B', explanation: 'The key is with Mrs Hall, who is out until 6, so Sami can collect it after that.' },
            { id: 'b1b-r1-3', kind: 'choice', skill: 'reading', prompt: 'COURSE CHANGE\nThe Thursday photography class is full. Students who registered after 1 March have been moved to the Tuesday class at the same time.', choices: [{ id: 'A', text: 'The Thursday class has been cancelled.' }, { id: 'B', text: 'Students who registered late will have their class on a different day.' }, { id: 'C', text: 'The Tuesday class starts at a different time.' }], answer: 'B', explanation: 'Late registrations moved to Tuesday, same time.' },
            { id: 'b1b-r1-4', kind: 'choice', skill: 'reading', prompt: 'Dear customers, our online shop will be unavailable on Sunday from 2 a.m. to 6 a.m. while we update the website. Orders placed before then will be delivered as normal.', choices: [{ id: 'A', text: 'Orders made on Saturday may arrive late.' }, { id: 'B', text: 'Customers cannot buy anything online for a few hours.' }, { id: 'C', text: 'The website will look different from Sunday.' }], answer: 'B', explanation: 'The shop is unavailable for four hours; earlier orders are not affected.' },
            { id: 'b1b-r1-5', kind: 'choice', skill: 'reading', prompt: 'ROOM FOR RENT\nLarge room in a shared house, five minutes from the station. Rent includes internet and cleaning of shared areas. Non-smokers only.', choices: [{ id: 'A', text: 'You have to pay extra for the internet.' }, { id: 'B', text: 'You will share the room with another person.' }, { id: 'C', text: 'The shared parts of the house are cleaned for you.' }], answer: 'C', explanation: 'Rent includes cleaning of shared areas.' },
          ],
        },
        {
          id: 'b1b-r2', section: 'reading', title: 'Part 2',
          instructions: 'The people below all want to visit a museum. Read the descriptions of eight museums (A–H). Decide which museum would be the most suitable for each person.',
          texts: [
            { id: 'p1', label: '1 — Tariq', body: 'Tariq is a history student who wants to see old objects up close. He prefers quiet places and wants to visit on a weekday morning.' },
            { id: 'p2', label: '2 — Grace', body: 'Grace has two young children who get bored easily. She wants a place where they can touch things and play, with a café for lunch.' },
            { id: 'p3', label: '3 — Ahmed', body: 'Ahmed loves cars and machines. He would like to learn how they work and try driving something himself.' },
            { id: 'p4', label: '4 — Lucy', body: 'Lucy paints in her free time and wants to see modern art. She can only go in the evening after work and doesn’t want to pay much.' },
            { id: 'p5', label: '5 — Omar and Sofia', body: 'Omar and Sofia want to spend a whole day outside. They are interested in how people lived in the countryside in the past.' },
          ],
          options: [
            { id: 'A', text: 'The Transport Hall — Cars, trains and planes from the last 150 years. Watch engineers repair old engines, then drive a small electric car on our test track.' },
            { id: 'B', text: 'Discovery House — Hands-on science for children aged 3–10. Build, climb and experiment. Family café and picnic area. Open daily.' },
            { id: 'C', text: 'The Old Farm Village — Walk around 20 old farm buildings in open fields. See how farmers lived 200 years ago. Allow a full day.' },
            { id: 'D', text: 'City Art Space — New work by young artists. Free entry. Open late on Wednesdays and Fridays, until 10 p.m.' },
            { id: 'E', text: 'Museum of Ancient Coins — A small collection in a quiet building. Open Monday–Friday, 9 a.m.–1 p.m. Special glasses help you look closely at each coin.' },
            { id: 'F', text: 'The National Gallery of Painting — Famous paintings from the 15th–19th centuries. Tickets £18. Closes at 5 p.m.' },
            { id: 'G', text: 'Motor Show Museum — A large collection of racing cars. Look but don’t touch: visitors cannot enter the cars. Busy at weekends.' },
            { id: 'H', text: 'Toy Museum — Toys from the last 100 years, kept behind glass. Quiet galleries. No food or drink allowed.' },
          ],
          items: [
            { id: 'b1b-r2-1', kind: 'choice', skill: 'reading', prompt: 'Tariq', answer: 'E', explanation: 'Old objects close up, quiet, weekday mornings.' },
            { id: 'b1b-r2-2', kind: 'choice', skill: 'reading', prompt: 'Grace', answer: 'B', explanation: 'Hands-on for young children, with a family café. H is behind glass with no food.' },
            { id: 'b1b-r2-3', kind: 'choice', skill: 'reading', prompt: 'Ahmed', answer: 'A', explanation: 'How engines work, and he can drive a car on the test track. G doesn’t let visitors touch.' },
            { id: 'b1b-r2-4', kind: 'choice', skill: 'reading', prompt: 'Lucy', answer: 'D', explanation: 'Modern art, open late, free. F is old painting, expensive and closes at 5.' },
            { id: 'b1b-r2-5', kind: 'choice', skill: 'reading', prompt: 'Omar and Sofia', answer: 'C', explanation: 'Outdoors all day, and countryside life in the past.' },
          ],
        },
        {
          id: 'b1b-r3', section: 'reading', title: 'Part 3',
          instructions: 'Read the text and the questions. For each question, choose the correct answer.',
          texts: [{ id: 'b1b-r3-text', label: 'How I became a bus driver at 50 — by Karim Benjelloun', body: 'For twenty-five years I worked in a bank. The money was good and my job was safe, but I spent every day at a desk, looking at numbers on a screen. When the bank closed our office and offered me a job in another city, I realised I didn’t want to move. I also realised I didn’t want to sit at a desk any more.\n\nMy wife suggested I should take some time to think. During that summer I helped my brother, who runs a small tour company, by driving his minibus for tourists. I loved it. I enjoyed talking to people from different countries, and I liked being outside and seeing the city change through the day.\n\nGetting a licence to drive a bus was not easy. I had to study for a theory test, and the practical lessons were expensive. My driving teacher was twenty years younger than me, which felt strange at first, but he was patient and we became friends. I failed my first practical test because I drove too slowly on the motorway. I passed the second time.\n\nNow I drive the number 14 bus across the city. My salary is lower than at the bank, and I start very early, but I come home happier. Some passengers say good morning to me every day, and an old lady once brought me a cake on my birthday. My children laugh that I talk about the bus more than I ever talked about the bank.\n\nI would tell anyone thinking about a change: don’t wait for the perfect moment. It might never come.' }],
          items: [
            { id: 'b1b-r3-1', kind: 'choice', skill: 'reading', prompt: 'Why did Karim leave the bank?', choices: [{ id: 'A', text: 'He was not paid enough.' }, { id: 'B', text: 'He did not want to work in another city.' }, { id: 'C', text: 'He wanted to start his own company.' }, { id: 'D', text: 'His manager asked him to leave.' }], answer: 'B', explanation: 'The bank offered him a job in another city, and he didn’t want to move.' },
            { id: 'b1b-r3-2', kind: 'choice', skill: 'reading', prompt: 'What did Karim enjoy about driving his brother’s minibus?', choices: [{ id: 'A', text: 'meeting people and being out in the city' }, { id: 'B', text: 'earning extra money in the summer' }, { id: 'C', text: 'learning about the history of the city' }, { id: 'D', text: 'working with his brother every day' }], answer: 'A', explanation: 'He liked talking to people from different countries and being outside.' },
            { id: 'b1b-r3-3', kind: 'choice', skill: 'reading', prompt: 'What does Karim say about his driving teacher?', choices: [{ id: 'A', text: 'He was too young to teach well.' }, { id: 'B', text: 'He made the lessons cheaper.' }, { id: 'C', text: 'Karim got on well with him in the end.' }, { id: 'D', text: 'He failed Karim on purpose.' }], answer: 'C', explanation: 'It felt strange at first, but he was patient and they became friends.' },
            { id: 'b1b-r3-4', kind: 'choice', skill: 'reading', prompt: 'Why did Karim fail his first practical test?', choices: [{ id: 'A', text: 'He was too nervous.' }, { id: 'B', text: 'He did not know the theory.' }, { id: 'C', text: 'He drove too fast in the city.' }, { id: 'D', text: 'He was not fast enough on a big road.' }], answer: 'D', explanation: 'He drove too slowly on the motorway.' },
            { id: 'b1b-r3-5', kind: 'choice', skill: 'reading', prompt: 'What is the main message of the text?', choices: [{ id: 'A', text: 'Driving a bus is better paid than working in a bank.' }, { id: 'B', text: 'It is possible to change your life, even later on.' }, { id: 'C', text: 'Older people should not try to learn new skills.' }, { id: 'D', text: 'You should always plan a career change carefully.' }], answer: 'B', explanation: 'He changed career at 50 and is happier: “don’t wait for the perfect moment”.' },
          ],
        },
        {
          id: 'b1b-r4', section: 'reading', title: 'Part 4',
          instructions: 'Five sentences have been removed from the text. For each gap, choose the correct sentence (A–H). There are three extra sentences that you do not need.',
          texts: [{ id: 'b1b-r4-text', label: 'The repair café', body: 'Every second Saturday, a community hall in the town of Westbury becomes a busy workshop. People arrive carrying broken lamps, radios, bikes and clothes. (1) Volunteers with different skills sit at tables and help them fix their things for free.\n\nThe idea started in the Netherlands and has spread to many countries. In Westbury it was started by Helen Price, a retired engineer. (2) “It made me sad to see good things in the rubbish,” she says.\n\nThe volunteers don’t simply repair the items themselves. (3) That way, people learn how to repair things next time without help.\n\nThe café is popular with all ages. Older volunteers often know how to repair old machines, while teenagers are good at fixing phones and computers. (4) Last month, a sixteen-year-old taught an eighty-year-old man how to use video calls on his new tablet.\n\nHelen says the café is not only about saving money. (5) “People come for a broken toaster, and they leave with a new friend.”' }],
          options: [
            { id: 'A', text: 'Instead, they show the owners what to do.' },
            { id: 'B', text: 'She had noticed how much her neighbours threw away.' },
            { id: 'C', text: 'Sometimes the two groups learn from each other.' },
            { id: 'D', text: 'They are hoping that someone can make them work again.' },
            { id: 'E', text: 'It is also a place where people meet and talk.' },
            { id: 'F', text: 'Most of the items cannot be repaired.' },
            { id: 'G', text: 'She also sells new machines in her shop.' },
            { id: 'H', text: 'Young people rarely come to the café.' },
          ],
          items: [
            { id: 'b1b-r4-1', kind: 'choice', skill: 'reading', prompt: 'Gap (1)', answer: 'D', explanation: 'People bring broken things hoping they can be fixed; volunteers then help.' },
            { id: 'b1b-r4-2', kind: 'choice', skill: 'reading', prompt: 'Gap (2)', answer: 'B', explanation: 'Her neighbours threw things away, which links to “good things in the rubbish”.' },
            { id: 'b1b-r4-3', kind: 'choice', skill: 'reading', prompt: 'Gap (3)', answer: 'A', explanation: '“Instead” contrasts with “don’t simply repair them”, and “that way people learn” follows.' },
            { id: 'b1b-r4-4', kind: 'choice', skill: 'reading', prompt: 'Gap (4)', answer: 'C', explanation: 'The two groups (old and young) learn from each other; the example follows. H contradicts the text.' },
            { id: 'b1b-r4-5', kind: 'choice', skill: 'reading', prompt: 'Gap (5)', answer: 'E', explanation: 'Not only saving money: it is a place to meet people, as the quote shows.' },
          ],
        },
        {
          id: 'b1b-r5', section: 'reading', title: 'Part 5',
          instructions: 'Read the text. For each gap, choose the correct answer.',
          texts: [{ id: 'b1b-r5-text', label: 'Why we should all take more naps', body: 'In some countries, a short sleep after lunch is a normal part of the day. Scientists now say that a nap of twenty minutes can (1) our memory and make us feel more awake. The important thing is not to sleep for too long. After about thirty minutes, the body (2) a deeper sleep, and you may wake up feeling worse. Some companies have started to (3) quiet rooms where workers can rest. “At first people did not (4) to be seen sleeping at work,” says one manager, “but now the room is always (5).” Experts say the best (6) to nap is between one and three in the afternoon.' }],
          items: [
            { id: 'b1b-r5-1', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (1)', choices: [{ id: 'A', text: 'improve' }, { id: 'B', text: 'increase' }, { id: 'C', text: 'raise' }, { id: 'D', text: 'grow' }], answer: 'A', explanation: 'A nap can improve (make better) your memory.' },
            { id: 'b1b-r5-2', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (2)', choices: [{ id: 'A', text: 'enters' }, { id: 'B', text: 'goes' }, { id: 'C', text: 'falls' }, { id: 'D', text: 'gets' }], answer: 'A', explanation: '“enters a deeper sleep”. “Goes” and “falls” would need “into”; “gets” doesn’t fit.' },
            { id: 'b1b-r5-3', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (3)', choices: [{ id: 'A', text: 'provide' }, { id: 'B', text: 'give' }, { id: 'C', text: 'offer to' }, { id: 'D', text: 'let' }], answer: 'A', explanation: '“provide quiet rooms”; “give” would need a person (give workers rooms).' },
            { id: 'b1b-r5-4', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (4)', choices: [{ id: 'A', text: 'enjoy' }, { id: 'B', text: 'want' }, { id: 'C', text: 'mind' }, { id: 'D', text: 'avoid' }], answer: 'B', explanation: '“did not want to be seen”. Enjoy, mind and avoid are followed by -ing, not “to”.' },
            { id: 'b1b-r5-5', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (5)', choices: [{ id: 'A', text: 'full' }, { id: 'B', text: 'whole' }, { id: 'C', text: 'complete' }, { id: 'D', text: 'total' }], answer: 'A', explanation: '“the room is always full” = there are always people in it.' },
            { id: 'b1b-r5-6', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (6)', choices: [{ id: 'A', text: 'hour' }, { id: 'B', text: 'moment' }, { id: 'C', text: 'time' }, { id: 'D', text: 'period' }], answer: 'C', explanation: '“the best time to nap”.' },
          ],
        },
        {
          id: 'b1b-r6', section: 'reading', title: 'Part 6',
          instructions: 'Read the blog post. Write ONE word for each gap.',
          texts: [{ id: 'b1b-r6-text', label: 'Our camping disaster', body: 'Last weekend my friends and I went camping (1) the first time. We arrived late, so it was already dark when we started putting up the tent. Unfortunately, nobody had read the instructions, (2) it took us two hours! Then it started to rain. We discovered that the tent wasn’t waterproof, and by midnight all (3) sleeping bags were wet. We decided to sleep in the car instead. In the morning the sun came out, and the view of the lake was (4) beautiful that we forgot about the bad night. We cooked breakfast on a fire and went swimming. Would I go camping again? Yes, but next time I will check the tent before (5) leave home — and I’ll bring an umbrella, (6)!' }],
          items: [
            { id: 'b1b-r6-1', kind: 'gap', skill: 'grammar', prompt: 'Gap (1)', answers: ['for'], explanation: '“for the first time”.' },
            { id: 'b1b-r6-2', kind: 'gap', skill: 'grammar', prompt: 'Gap (2)', answers: ['so'], explanation: '“so” gives the result: it took two hours.' },
            { id: 'b1b-r6-3', kind: 'gap', skill: 'grammar', prompt: 'Gap (3)', answers: ['our', 'the'], explanation: '“all our sleeping bags”.' },
            { id: 'b1b-r6-4', kind: 'gap', skill: 'grammar', prompt: 'Gap (4)', answers: ['so'], explanation: '“so beautiful that…”.' },
            { id: 'b1b-r6-5', kind: 'gap', skill: 'grammar', prompt: 'Gap (5)', answers: ['I', 'we'], explanation: 'A subject is needed: “before I leave home”.' },
            { id: 'b1b-r6-6', kind: 'gap', skill: 'grammar', prompt: 'Gap (6)', answers: ['too', 'as well'], explanation: '“too” at the end adds something.' },
          ],
        },
      ],
    },
    {
      id: 'writing', title: 'Writing', minutes: 45, weight: 25,
      parts: [
        {
          id: 'b1b-w1', section: 'writing', title: 'Part 1',
          instructions: 'You must answer this question. Write about 100 words.',
          texts: [{ id: 'b1b-w1-email', label: 'Email from your English teacher, Ms Lee', body: 'Hello,\n\nOur class is organising an end-of-year party, and I’d like your help. [note: Yes, …]\n\nWould it be better to have the party at school or in a restaurant? [note: Say which and why]\n\nWhat kind of food should we have? [note: Suggest…]\n\nCould you also help with the music or the decorations? [note: Tell Ms Lee]\n\nThank you,\nMs Lee' }],
          items: [{ id: 'b1b-w1', kind: 'writing', skill: 'writing', prompt: 'Read Ms Lee’s email and the notes. Write your email to Ms Lee using all the notes.', points: ['Say you are happy to help.', 'Say where the party should be and why.', 'Suggest what food to have.', 'Tell Ms Lee whether you can help with the music or the decorations.'], minWords: 90, maxWords: 130, marks: 20 }],
        },
        {
          id: 'b1b-w2', section: 'writing', title: 'Part 2', chooseOne: true,
          instructions: 'Choose ONE of these questions. Write about 100 words.',
          items: [
            { id: 'b1b-w2-article', kind: 'writing', skill: 'writing', prompt: 'You see this notice on an English-language website: “Articles wanted! The best place in my town. Tell us about a place in your town that you love. What is it like, what do people do there, and why do you like it?” Write your article.', points: ['What is the place like?', 'What do people do there?', 'Why do you like it?'], minWords: 90, maxWords: 130, marks: 20 },
            { id: 'b1b-w2-story', kind: 'writing', skill: 'writing', prompt: 'Your English teacher has asked you to write a story. Your story must begin with this sentence: “The phone rang just as Adam was leaving the house.” Write your story.', points: ['Begin with the given sentence.', 'Say who was calling and what happened next.'], minWords: 90, maxWords: 130, marks: 20 },
          ],
        },
      ],
    },
    {
      id: 'listening', title: 'Listening', minutes: 25, weight: 25,
      parts: [
        {
          id: 'b1b-l1', section: 'listening', title: 'Part 1', plays: 2,
          instructions: 'For each question, choose the correct answer. You will hear each recording twice.',
          recordings: [
            { id: 'b1b-l1-1', turns: [{ speaker: 'Woman', text: 'Where shall we meet before the concert?' }, { speaker: 'Man', text: 'The café opposite the theatre will be packed. Let’s meet at the bus stop outside the bank — it’s only two minutes away.' }] },
            { id: 'b1b-l1-2', turns: [{ speaker: 'Man', text: 'Hi, it’s Ali. I’m calling about the jacket I ordered. You sent a medium, but I asked for a large. The colour’s fine, it’s just too small.' }] },
            { id: 'b1b-l1-3', turns: [{ speaker: 'Woman', text: 'How was the hotel?' }, { speaker: 'Man', text: 'The room was tiny and the breakfast was nothing special, but the view from the balcony was amazing. That made up for everything.' }] },
            { id: 'b1b-l1-4', turns: [{ speaker: 'Man', text: 'When does your course finish?' }, { speaker: 'Woman', text: 'The classes end on the thirtieth of May, but the final exam is on the fifth of June. I get my results at the end of June.' }] },
            { id: 'b1b-l1-5', turns: [{ speaker: 'Woman', text: 'Attention, shoppers. The store will close in thirty minutes, at nine o’clock. The pharmacy on the first floor is already closed. Please take your shopping to the checkouts on the ground floor.' }] },
            { id: 'b1b-l1-6', turns: [{ speaker: 'Man', text: 'Why are you so late?' }, { speaker: 'Woman', text: 'Sorry! The traffic was fine, but I couldn’t find anywhere to park. I drove round for twenty minutes.' }] },
            { id: 'b1b-l1-7', turns: [{ speaker: 'Woman', text: 'What are you getting your dad for his birthday?' }, { speaker: 'Man', text: 'I thought about a watch, but he’s got three. He’s just started gardening, so I’m buying him some good gloves. My sister’s getting him a book.' }] },
          ],
          items: [
            { id: 'b1b-l1-1', kind: 'choice', skill: 'listening', prompt: 'Where will they meet?', choices: [{ id: 'A', text: 'at a café' }, { id: 'B', text: 'at a bus stop' }, { id: 'C', text: 'outside the theatre' }], answer: 'B', explanation: 'The café will be full, so they meet at the bus stop outside the bank.' },
            { id: 'b1b-l1-2', kind: 'choice', skill: 'listening', prompt: 'What is the problem with the jacket?', choices: [{ id: 'A', text: 'the colour' }, { id: 'B', text: 'the size' }, { id: 'C', text: 'the price' }], answer: 'B', explanation: 'He ordered a large but got a medium.' },
            { id: 'b1b-l1-3', kind: 'choice', skill: 'listening', prompt: 'What did the man like about the hotel?', choices: [{ id: 'A', text: 'the room' }, { id: 'B', text: 'the breakfast' }, { id: 'C', text: 'the view' }], answer: 'C', explanation: 'The view from the balcony was amazing.' },
            { id: 'b1b-l1-4', kind: 'choice', skill: 'listening', prompt: 'When is the woman’s exam?', choices: [{ id: 'A', text: '30 May' }, { id: 'B', text: '5 June' }, { id: 'C', text: 'the end of June' }], answer: 'B', explanation: 'Classes end on 30 May; the exam is on 5 June; results come at the end of June.' },
            { id: 'b1b-l1-5', kind: 'choice', skill: 'listening', prompt: 'What is closed now?', choices: [{ id: 'A', text: 'the whole store' }, { id: 'B', text: 'the checkouts' }, { id: 'C', text: 'the pharmacy' }], answer: 'C', explanation: 'The store closes in thirty minutes; the pharmacy is already closed.' },
            { id: 'b1b-l1-6', kind: 'choice', skill: 'listening', prompt: 'Why is the woman late?', choices: [{ id: 'A', text: 'There was a lot of traffic.' }, { id: 'B', text: 'She couldn’t find a parking space.' }, { id: 'C', text: 'She got lost.' }], answer: 'B', explanation: 'The traffic was fine, but she couldn’t find anywhere to park.' },
            { id: 'b1b-l1-7', kind: 'choice', skill: 'listening', prompt: 'What is the man buying for his father?', choices: [{ id: 'A', text: 'a watch' }, { id: 'B', text: 'gardening gloves' }, { id: 'C', text: 'a book' }], answer: 'B', explanation: 'His dad has three watches; he is buying gloves. The book is from his sister.' },
          ],
        },
        {
          id: 'b1b-l2', section: 'listening', title: 'Part 2', plays: 2,
          instructions: 'For each question, choose the correct answer. You will hear each conversation twice.',
          recordings: [
            { id: 'b1b-l2-1', turns: [{ speaker: 'Man', text: 'How was your first week at university?' }, { speaker: 'Woman', text: 'The lectures are fine, and the campus is beautiful. But I haven’t really got to know anyone yet. Everyone seems to have friends already.' }] },
            { id: 'b1b-l2-2', turns: [{ speaker: 'Woman', text: 'Did you like the restaurant?' }, { speaker: 'Man', text: 'The food was delicious, but we waited forty minutes for our main course. I wouldn’t go on a busy night again.' }] },
            { id: 'b1b-l2-3', turns: [{ speaker: 'Man', text: 'Are you going to buy that flat?' }, { speaker: 'Woman', text: 'I love it, and the price is right. But it’s a long way from my parents, and my mum isn’t well. I need to think about it.' }] },
            { id: 'b1b-l2-4', turns: [{ speaker: 'Woman', text: 'How’s your running going?' }, { speaker: 'Man', text: 'Much better than I expected! I could only run for five minutes at the start. Now I can do half an hour without stopping.' }] },
            { id: 'b1b-l2-5', turns: [{ speaker: 'Man', text: 'Why did you change your phone company?' }, { speaker: 'Woman', text: 'The old one wasn’t expensive and the signal was OK. But every time I had a problem, it took days to get any help.' }] },
            { id: 'b1b-l2-6', turns: [{ speaker: 'Woman', text: 'Shall we paint the living room blue or green?' }, { speaker: 'Man', text: 'Blue might make it feel cold — it doesn’t get much sun. Green would be warmer. Or what about yellow?' }, { speaker: 'Woman', text: 'Yellow’s too bright for me. Let’s go with your second idea.' }] },
          ],
          items: [
            { id: 'b1b-l2-1', kind: 'choice', skill: 'listening', prompt: 'How does the woman feel about university?', choices: [{ id: 'A', text: 'She finds the lectures difficult.' }, { id: 'B', text: 'She hasn’t made friends yet.' }, { id: 'C', text: 'She doesn’t like the campus.' }], answer: 'B', explanation: 'She hasn’t got to know anyone yet.' },
            { id: 'b1b-l2-2', kind: 'choice', skill: 'listening', prompt: 'What was the problem at the restaurant?', choices: [{ id: 'A', text: 'the slow service' }, { id: 'B', text: 'the food' }, { id: 'C', text: 'the price' }], answer: 'A', explanation: 'They waited forty minutes for the main course.' },
            { id: 'b1b-l2-3', kind: 'choice', skill: 'listening', prompt: 'Why hasn’t the woman decided to buy the flat?', choices: [{ id: 'A', text: 'It is too expensive.' }, { id: 'B', text: 'She doesn’t like it very much.' }, { id: 'C', text: 'It is far from her family.' }], answer: 'C', explanation: 'It is a long way from her parents and her mum isn’t well.' },
            { id: 'b1b-l2-4', kind: 'choice', skill: 'listening', prompt: 'How does the man feel about his running?', choices: [{ id: 'A', text: 'pleased with his progress' }, { id: 'B', text: 'disappointed with his speed' }, { id: 'C', text: 'worried about an injury' }], answer: 'A', explanation: '“Much better than I expected”: from five minutes to half an hour.' },
            { id: 'b1b-l2-5', kind: 'choice', skill: 'listening', prompt: 'Why did the woman change her phone company?', choices: [{ id: 'A', text: 'It cost too much.' }, { id: 'B', text: 'The signal was bad.' }, { id: 'C', text: 'Customer service was slow.' }], answer: 'C', explanation: 'It took days to get help with problems.' },
            { id: 'b1b-l2-6', kind: 'choice', skill: 'listening', prompt: 'What colour will they paint the room?', choices: [{ id: 'A', text: 'blue' }, { id: 'B', text: 'green' }, { id: 'C', text: 'yellow' }], answer: 'B', explanation: 'His second idea was green; yellow is too bright for her.' },
          ],
        },
        {
          id: 'b1b-l3', section: 'listening', title: 'Part 3', plays: 2,
          instructions: 'You will hear a woman talking on the radio about a book festival. For each question, write the missing information in the gap: one or two words, a number, a date or a time. You will hear the recording twice.',
          recordings: [{ id: 'b1b-l3', turns: [{ speaker: 'Presenter', text: 'Book lovers, this one is for you. The Riverside Book Festival returns this year from Friday the sixteenth of October for three days. It takes place in the gardens of the old castle, with large tents for each event. More than forty writers will be there, and this year there is a special programme of poetry for teenagers. Tickets for each talk cost eight pounds, but students can get in for half price if they show their student card. On Saturday afternoon there is a free writing workshop for children, but you need to book because places are limited. If you want to buy books and have them signed, the festival bookshop is next to the main entrance. And one more thing — the car park is very small, so we recommend coming by bus. Number twenty-two stops right outside.' }] }],
          items: [
            { id: 'b1b-l3-1', kind: 'gap', skill: 'listening', prompt: 'The festival starts on Friday ______ October', answers: ['16', '16th', 'sixteenth', '16 th'], explanation: '“Friday the sixteenth of October.”' },
            { id: 'b1b-l3-2', kind: 'gap', skill: 'listening', prompt: 'Place: the gardens of the old ______', answers: ['castle'], explanation: '“In the gardens of the old castle.”' },
            { id: 'b1b-l3-3', kind: 'gap', skill: 'listening', prompt: 'Special programme this year: ______ for teenagers', answers: ['poetry', 'poems'], explanation: '“A special programme of poetry for teenagers.”' },
            { id: 'b1b-l3-4', kind: 'gap', skill: 'listening', prompt: 'Price of a talk for students: £ ______', answers: ['4', 'four'], explanation: 'Tickets are £8; students pay half price: £4.' },
            { id: 'b1b-l3-5', kind: 'gap', skill: 'listening', prompt: 'Saturday afternoon: free ______ for children', answers: ['writing workshop', 'workshop', 'writing workshops'], explanation: '“A free writing workshop for children.”' },
            { id: 'b1b-l3-6', kind: 'gap', skill: 'listening', prompt: 'Best way to get there: bus number ______', answers: ['22', 'twenty-two', 'twenty two'], explanation: '“Number twenty-two stops right outside.”' },
          ],
        },
        {
          id: 'b1b-l4', section: 'listening', title: 'Part 4', plays: 2,
          instructions: 'You will hear an interview with a young man called Yassine, who builds furniture from old wood. For each question, choose the correct answer. You will hear the interview twice.',
          recordings: [{ id: 'b1b-l4', turns: [
            { speaker: 'Interviewer', text: 'Yassine, your furniture sells all over the country now. How did you start?' },
            { speaker: 'Yassine', text: 'When I moved into my first flat, I had no money for furniture. A neighbour was throwing away some old wooden doors, so I asked if I could have them. I made a table from one, and friends kept asking where I bought it.' },
            { speaker: 'Interviewer', text: 'Had you done woodwork before?' },
            { speaker: 'Yassine', text: 'Only a little at school, and I wasn’t very good! But my grandfather was a carpenter, and I remembered watching him. I also watched a lot of videos and made plenty of mistakes.' },
            { speaker: 'Interviewer', text: 'Where do you find your wood now?' },
            { speaker: 'Yassine', text: 'Mostly from buildings that are being knocked down. The builders are happy to give it to me because otherwise they have to pay to throw it away.' },
            { speaker: 'Interviewer', text: 'What’s special about old wood?' },
            { speaker: 'Yassine', text: 'Every piece has a history. You can see old nail holes and paint. Customers love that — they often ask me where the wood came from, and I tell them its story.' },
            { speaker: 'Interviewer', text: 'Is there anything difficult about the job?' },
            { speaker: 'Yassine', text: 'Old wood can be hard to work with. Sometimes there are pieces of metal hidden inside, and I’ve broken a lot of tools that way. That’s the expensive part!' },
            { speaker: 'Interviewer', text: 'What are your plans?' },
            { speaker: 'Yassine', text: 'I’d like to teach. I’m starting weekend classes in the spring, so other people can learn to make something useful from things that others throw away.' },
          ] }],
          items: [
            { id: 'b1b-l4-1', kind: 'choice', skill: 'listening', prompt: 'Yassine made his first table because', choices: [{ id: 'A', text: 'he couldn’t afford to buy furniture.' }, { id: 'B', text: 'a friend asked him to make one.' }, { id: 'C', text: 'his grandfather gave him some wood.' }], answer: 'A', explanation: 'He had no money for furniture when he moved into his first flat.' },
            { id: 'b1b-l4-2', kind: 'choice', skill: 'listening', prompt: 'How did Yassine learn woodwork?', choices: [{ id: 'A', text: 'He took a course at school.' }, { id: 'B', text: 'His grandfather gave him lessons.' }, { id: 'C', text: 'He taught himself, partly with videos.' }], answer: 'C', explanation: 'He remembered his grandfather, but mostly watched videos and learnt from mistakes.' },
            { id: 'b1b-l4-3', kind: 'choice', skill: 'listening', prompt: 'Why do builders give Yassine their old wood?', choices: [{ id: 'A', text: 'They want to help young people.' }, { id: 'B', text: 'It saves them money.' }, { id: 'C', text: 'He pays them a good price.' }], answer: 'B', explanation: 'Otherwise they have to pay to throw it away.' },
            { id: 'b1b-l4-4', kind: 'choice', skill: 'listening', prompt: 'What do customers like about the furniture?', choices: [{ id: 'A', text: 'It is cheaper than new furniture.' }, { id: 'B', text: 'The wood has a story.' }, { id: 'C', text: 'It is painted in bright colours.' }], answer: 'B', explanation: 'They ask where the wood came from and love its history.' },
            { id: 'b1b-l4-5', kind: 'choice', skill: 'listening', prompt: 'What is the most expensive problem for Yassine?', choices: [{ id: 'A', text: 'Old wood is hard to find.' }, { id: 'B', text: 'Hidden metal breaks his tools.' }, { id: 'C', text: 'Delivering furniture costs a lot.' }], answer: 'B', explanation: 'Metal hidden in the wood has broken many tools: “that’s the expensive part”.' },
            { id: 'b1b-l4-6', kind: 'choice', skill: 'listening', prompt: 'What does Yassine plan to do next?', choices: [{ id: 'A', text: 'open a shop' }, { id: 'B', text: 'teach classes' }, { id: 'C', text: 'write a book' }], answer: 'B', explanation: 'He is starting weekend classes in the spring.' },
          ],
        },
      ],
    },
    {
      id: 'speaking', title: 'Speaking', minutes: 12, weight: 25,
      parts: [
        {
          id: 'b1b-s1', section: 'speaking', title: 'Part 1 — Interview',
          instructions: 'Answer the questions about yourself. Give reasons and examples.',
          items: [{ id: 'b1b-s1', kind: 'speaking', skill: 'speaking', prompt: 'Tell me about yourself and your daily life.', questions: ['Where do you live, and what do you like about it?', 'How do you usually travel around your town?', 'Tell me about a film or a series you enjoyed recently.', 'What would you like to learn in the future?'], prepSeconds: 20, speakSeconds: 120 }],
        },
        {
          id: 'b1b-s2', section: 'speaking', title: 'Part 2 — Long turn',
          instructions: 'Imagine the scene and describe it for about one minute: the place, the people, what they are doing and how they feel.',
          texts: [{ id: 'b1b-s2-scene', label: 'Scene', body: 'A train station early in the morning. People are waiting on the platform. A woman is looking at her watch, two students are sharing a snack, and a man is running with a large suitcase.' }],
          items: [{ id: 'b1b-s2', kind: 'speaking', skill: 'speaking', prompt: 'Describe the scene. Then say whether you like travelling by train and why.', questions: ['What can you see?', 'What are the people doing?', 'How do you think they feel?', 'Do you like travelling by train? Why or why not?'], prepSeconds: 30, speakSeconds: 90 }],
        },
        {
          id: 'b1b-s3', section: 'speaking', title: 'Part 3 — Making a choice',
          instructions: 'Your town wants to make life better for young people. Talk about the ideas, say what is good or bad about each one, and decide which is best.',
          texts: [{ id: 'b1b-s3-ideas', label: 'Ideas', body: '1. build a new sports centre\n2. open a free music studio\n3. make public transport cheaper for students\n4. organise a summer festival\n5. create more parks and green spaces' }],
          items: [{ id: 'b1b-s3', kind: 'speaking', skill: 'speaking', prompt: 'Talk about each idea and choose the best one.', questions: ['What is good about each idea?', 'Are there any problems with them?', 'Which is the best idea, and why?'], prepSeconds: 45, speakSeconds: 150 }],
        },
        {
          id: 'b1b-s4', section: 'speaking', title: 'Part 4 — Discussion',
          instructions: 'Answer the questions. Give your opinion and reasons.',
          items: [{ id: 'b1b-s4', kind: 'speaking', skill: 'speaking', prompt: 'Let’s talk about life in towns and cities.', questions: ['What do young people in your town do in their free time?', 'Is it better to grow up in a city or in the countryside? Why?', 'What would you change about your town?', 'Do you think more people will live in cities in the future?'], prepSeconds: 20, speakSeconds: 120 }],
        },
      ],
    },
  ],
};
