import type { ExamPaper } from './types';

/**
 * B1 end-of-programme exam, form 1.
 * Format follows Cambridge English B1 Preliminary (Reading: 45 minutes, 6 parts, 32 questions;
 * Writing: 45 minutes, 2 parts; Listening: 4 parts, 25 questions, each recording heard twice;
 * Speaking: 4 parts, 10–12 minutes). Picture options are replaced by written options, and the paired
 * speaking tasks are answered alone. All texts, recordings and questions are original EnglishCamp material.
 */
export const B1_PAPER: ExamPaper = {
  id: 'b1-form-1',
  level: 'B1',
  version: 2,
  title: 'B1 end-of-programme exam',
  modelledOn: { exam: 'Cambridge English B1 Preliminary', formatSource: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/preliminary/format/' },
  sections: [
    {
      id: 'reading', title: 'Reading', minutes: 45, weight: 25,
      parts: [
        {
          id: 'b1-r1', section: 'reading', title: 'Part 1',
          instructions: 'For each question, choose the correct answer.',
          items: [
            { id: 'b1-r1-1', kind: 'choice', skill: 'reading', prompt: 'TO ALL GYM MEMBERS\nFrom Monday, you must book classes online at least 24 hours before they start. Members who don’t arrive for a booked class twice in one month cannot book for two weeks.', choices: [{ id: 'A', text: 'Members can now book classes on the day they happen.' }, { id: 'B', text: 'Missing two booked classes in a month will stop you booking for a while.' }, { id: 'C', text: 'Members must pay online for every class they book.' }], answer: 'B', explanation: 'Two missed bookings in a month means no booking for two weeks.' },
            { id: 'b1-r1-2', kind: 'choice', skill: 'reading', prompt: 'Hi Jamal, Can you still lend me your tent this weekend? Our trip is now on Sunday, not Saturday, because of the storm. I can collect it on Friday evening if that suits you. — Ines', choices: [{ id: 'A', text: 'Ines wants to return the tent earlier than planned.' }, { id: 'B', text: 'Ines wants to borrow the tent for a different day than planned.' }, { id: 'C', text: 'Ines has cancelled the trip because of the weather.' }], answer: 'B', explanation: 'The trip moved from Saturday to Sunday; she still wants the tent.' },
            { id: 'b1-r1-3', kind: 'choice', skill: 'reading', prompt: 'LOST PROPERTY\nItems found on our buses are kept at the central station for 30 days. After this, they are given to charity. Bring photo ID to collect anything.', choices: [{ id: 'A', text: 'You need identification to get back something you left on a bus.' }, { id: 'B', text: 'Lost items are sent to charity if nobody collects them within a week.' }, { id: 'C', text: 'You can collect lost items at any bus station.' }], answer: 'A', explanation: '“Bring photo ID to collect anything.” Items are kept for 30 days at the central station.' },
            { id: 'b1-r1-4', kind: 'choice', skill: 'reading', prompt: 'Dear Parents, The school concert has been moved to the main hall because more tickets were sold than expected. Doors open at 6.30; the concert starts at 7. — Ms Carter', choices: [{ id: 'A', text: 'The concert will start later than planned.' }, { id: 'B', text: 'Parents should buy more tickets for the concert.' }, { id: 'C', text: 'The concert needs a bigger room than first planned.' }], answer: 'C', explanation: 'More tickets were sold, so it moved to the main hall.' },
            { id: 'b1-r1-5', kind: 'choice', skill: 'reading', prompt: 'FLAT TO RENT\nTwo bedrooms, ten minutes’ walk from the university. Bills included except electricity. No pets. Available from September.', choices: [{ id: 'A', text: 'The rent includes the cost of electricity.' }, { id: 'B', text: 'The flat is close to the university.' }, { id: 'C', text: 'You can live in the flat now.' }], answer: 'B', explanation: 'It is a ten-minute walk away. Electricity is not included; it is available from September.' },
          ],
        },
        {
          id: 'b1-r2', section: 'reading', title: 'Part 2',
          instructions: 'The people below all want to do an evening course. Read the descriptions of eight courses (A–H). Decide which course would be the most suitable for each person.',
          texts: [
            { id: 'p1', label: '1 — Youssef', body: 'Youssef works long hours in an office and wants to do something physical outdoors. He can only come at weekends and doesn’t want to spend much money.' },
            { id: 'p2', label: '2 — Clara', body: 'Clara is going to work in a hotel in Spain next year and wants to learn useful language quickly. She prefers small groups and can study two evenings a week.' },
            { id: 'p3', label: '3 — Hamza', body: 'Hamza wants to make his own furniture for his new flat. He has never used tools and wants a course that provides everything he needs.' },
            { id: 'p4', label: '4 — Emma', body: 'Emma loves taking photos with her phone and wants to share them online. She would like to learn at home, at any time of day.' },
            { id: 'p5', label: '5 — Karim and Lina', body: 'Karim and Lina want to try a new activity together that they can also do on holiday. They want a course for complete beginners that includes a trip at the end.' },
          ],
          options: [
            { id: 'A', text: 'Spanish for Work — Tuesdays and Thursdays, 7–9 p.m. Maximum eight students. Practical language for hotels, restaurants and tourism. Ten weeks.' },
            { id: 'B', text: 'Weekend Hill Walking — Saturday mornings. Explore the hills near the city with an experienced guide. Just bring boots. £5 a walk.' },
            { id: 'C', text: 'Digital Photography Online — Short videos you can watch whenever you like, with weekly tasks. Learn to edit photos and post them on social media.' },
            { id: 'D', text: 'Woodwork for Beginners — Learn to build a small table and a shelf. No experience needed; tools and wood are provided. Wednesdays, 6–9 p.m.' },
            { id: 'E', text: 'Spanish Conversation — For students who already speak some Spanish. Groups of 15. Discuss films, news and culture. Mondays.' },
            { id: 'F', text: 'Learn to Sail — Six evening lessons on the lake for beginners, then a weekend sailing trip on the coast. Couples welcome.' },
            { id: 'G', text: 'Furniture Repair — Bring your old chairs and tables and learn to make them look new. Students must bring their own tools.' },
            { id: 'H', text: 'Photography in the City — Join our photographer on Sunday walks to take pictures of the city’s buildings. Professional cameras only.' },
          ],
          items: [
            { id: 'b1-r2-1', kind: 'choice', skill: 'reading', prompt: 'Youssef', answer: 'B', explanation: 'Outdoors, physical, weekends and cheap (£5 a walk).' },
            { id: 'b1-r2-2', kind: 'choice', skill: 'reading', prompt: 'Clara', answer: 'A', explanation: 'Hotel language, small groups (max eight), two evenings a week. E needs some Spanish and has groups of 15.' },
            { id: 'b1-r2-3', kind: 'choice', skill: 'reading', prompt: 'Hamza', answer: 'D', explanation: 'Making furniture, for beginners, tools provided. G is repair and needs your own tools.' },
            { id: 'b1-r2-4', kind: 'choice', skill: 'reading', prompt: 'Emma', answer: 'C', explanation: 'Online, any time, phone photos for social media. H needs professional cameras.' },
            { id: 'b1-r2-5', kind: 'choice', skill: 'reading', prompt: 'Karim and Lina', answer: 'F', explanation: 'Beginners, couples welcome, a trip at the end, and something to do on holiday.' },
          ],
        },
        {
          id: 'b1-r3', section: 'reading', title: 'Part 3',
          instructions: 'Read the text and the questions. For each question, choose the correct answer.',
          texts: [{ id: 'b1-r3-text', label: 'My year without a smartphone — by Nadia Fassi', body: 'Two years ago, I dropped my phone in the sea during a holiday. I was annoyed, of course, but when I got home I didn’t rush to buy a new one. I had been feeling tired of checking messages all day, so I decided to try living with an old phone that could only make calls and send texts. I told myself I would do it for one month. In the end, I did it for a whole year.\n\nThe first weeks were difficult. I didn’t know how to get anywhere without a map on my screen, and I missed several parties because the invitations were sent on group chats. My friends thought I was being strange. “It isn’t the nineteen-nineties,” my sister said. But slowly, I started to change my habits. I printed maps before long journeys and asked people to call me instead of messaging.\n\nWhat surprised me most was how much free time I suddenly had. I had always said I was too busy to read, but I finished more than thirty books that year. I also started going to a dance class on Thursday evenings, something I had wanted to do for years. I slept better, too, because there was no screen next to my bed.\n\nWhen the year ended, I bought a smartphone again, mainly because I needed it for my new job. But I use it differently now. I keep it in another room in the evening, and I have turned off all notifications except calls. I don’t think everyone needs to do what I did. However, I would recommend that people try just one week without their phone. You learn a lot about yourself.' }],
          items: [
            { id: 'b1-r3-1', kind: 'choice', skill: 'reading', prompt: 'Why did Nadia decide not to buy a new smartphone at first?', choices: [{ id: 'A', text: 'She couldn’t afford one after her holiday.' }, { id: 'B', text: 'She was already tired of using her phone so much.' }, { id: 'C', text: 'Her sister had given her an old phone.' }, { id: 'D', text: 'She wanted to see if she could do it for a year.' }], answer: 'B', explanation: 'She “had been feeling tired of checking messages all day”. She first planned one month, not a year.' },
            { id: 'b1-r3-2', kind: 'choice', skill: 'reading', prompt: 'What was a problem in the first weeks?', choices: [{ id: 'A', text: 'She didn’t hear about some social events.' }, { id: 'B', text: 'Her friends stopped calling her.' }, { id: 'C', text: 'Her old phone often stopped working.' }, { id: 'D', text: 'She couldn’t find printed maps.' }], answer: 'A', explanation: 'She missed parties because invitations were sent on group chats.' },
            { id: 'b1-r3-3', kind: 'choice', skill: 'reading', prompt: 'What does Nadia say about her free time?', choices: [{ id: 'A', text: 'She used it to look for a new job.' }, { id: 'B', text: 'She spent most of it with her sister.' }, { id: 'C', text: 'She was surprised how much she had.' }, { id: 'D', text: 'She found it hard to fill.' }], answer: 'C', explanation: '“What surprised me most was how much free time I suddenly had.”' },
            { id: 'b1-r3-4', kind: 'choice', skill: 'reading', prompt: 'Why did Nadia buy a smartphone again?', choices: [{ id: 'A', text: 'Her friends asked her to.' }, { id: 'B', text: 'Her old phone broke.' }, { id: 'C', text: 'She missed using maps.' }, { id: 'D', text: 'She needed one for work.' }], answer: 'D', explanation: '“Mainly because I needed it for my new job.”' },
            { id: 'b1-r3-5', kind: 'choice', skill: 'reading', prompt: 'What would Nadia say to a friend?', choices: [{ id: 'A', text: '“Everyone should live without a smartphone for a year.”' }, { id: 'B', text: '“Try a short time without your phone — it can teach you something.”' }, { id: 'C', text: '“Turn off your phone completely every evening.”' }, { id: 'D', text: '“Old phones are better than smartphones.”' }], answer: 'B', explanation: 'She does not think everyone needs a year, but recommends trying one week.' },
          ],
        },
        {
          id: 'b1-r4', section: 'reading', title: 'Part 4',
          instructions: 'Five sentences have been removed from the text. For each gap, choose the correct sentence (A–H). There are three extra sentences that you do not need.',
          texts: [{ id: 'b1-r4-text', label: 'The town that grows its own food', body: 'Ten years ago, a group of neighbours in the small town of Millbrook had an unusual idea. They planted vegetables in the empty spaces around the town — next to the station, outside the police station, even in front of the hospital. (1) Anyone who walked past could pick them for free.\n\nAt first, some people were worried. They thought the plants would be damaged or that nobody would look after them. (2) Volunteers took turns to water the plants, and local schools helped to grow new ones.\n\nToday, visitors come from all over the country to see what Millbrook has done. (3) Local cafés now use the vegetables in their dishes, and the town market has become much busier.\n\nThe project has also brought people together. Many older people who lived alone now spend their mornings working in the gardens. (4)\n\nThe group behind the idea says that any town could do the same. “You don’t need much money,” explains founder Grace Hill. (5)' }],
          options: [
            { id: 'A', text: 'Some of them have made new friends of all ages.' },
            { id: 'B', text: 'This has been good for local businesses as well.' },
            { id: 'C', text: 'However, this didn’t happen.' },
            { id: 'D', text: 'The vegetables were not for sale.' },
            { id: 'E', text: '“You just need people who care about where they live.”' },
            { id: 'F', text: 'The hospital closed a few years later.' },
            { id: 'G', text: 'Most visitors prefer to stay in the city.' },
            { id: 'H', text: 'The government paid for the whole project.' },
          ],
          items: [
            { id: 'b1-r4-1', kind: 'choice', skill: 'reading', prompt: 'Gap (1)', answer: 'D', explanation: '“Not for sale” links to “anyone could pick them for free”.' },
            { id: 'b1-r4-2', kind: 'choice', skill: 'reading', prompt: 'Gap (2)', answer: 'C', explanation: 'The worry did not come true: volunteers looked after the plants.' },
            { id: 'b1-r4-3', kind: 'choice', skill: 'reading', prompt: 'Gap (3)', answer: 'B', explanation: '“As well” adds businesses to the visitors; cafés and the market follow.' },
            { id: 'b1-r4-4', kind: 'choice', skill: 'reading', prompt: 'Gap (4)', answer: 'A', explanation: '“Some of them” refers to the older people who now meet others.' },
            { id: 'b1-r4-5', kind: 'choice', skill: 'reading', prompt: 'Gap (5)', answer: 'E', explanation: 'It continues her quote: not money, but people who care. H contradicts “you don’t need much money”.' },
          ],
        },
        {
          id: 'b1-r5', section: 'reading', title: 'Part 5',
          instructions: 'Read the text. For each gap, choose the correct answer.',
          texts: [{ id: 'b1-r5-text', label: 'Learning to swim as an adult', body: 'Many adults never learnt to swim as children, and some feel too (1) to start. Swimming teacher Paolo Rossi says this is a pity. “Adults often (2) faster than children because they understand the instructions,” he explains. In his classes, students first (3) used to putting their face in the water. Then they practise floating. “The most important thing is to (4) calm,” says Paolo. Most of his students can swim a short (5) after about ten lessons. “It’s never too late,” he says. “I once taught a woman who was seventy-five, and she (6) every lesson.”' }],
          items: [
            { id: 'b1-r5-1', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (1)', choices: [{ id: 'A', text: 'embarrassed' }, { id: 'B', text: 'bored' }, { id: 'C', text: 'annoyed' }, { id: 'D', text: 'interested' }], answer: 'A', explanation: 'Adults may feel embarrassed to start as beginners.' },
            { id: 'b1-r5-2', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (2)', choices: [{ id: 'A', text: 'teach' }, { id: 'B', text: 'progress' }, { id: 'C', text: 'grow' }, { id: 'D', text: 'win' }], answer: 'B', explanation: 'Adults progress (improve) faster because they understand instructions.' },
            { id: 'b1-r5-3', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (3)', choices: [{ id: 'A', text: 'make' }, { id: 'B', text: 'take' }, { id: 'C', text: 'get' }, { id: 'D', text: 'have' }], answer: 'C', explanation: '“get used to” = become familiar with.' },
            { id: 'b1-r5-4', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (4)', choices: [{ id: 'A', text: 'hold' }, { id: 'B', text: 'stay' }, { id: 'C', text: 'feel' }, { id: 'D', text: 'save' }], answer: 'B', explanation: '“stay calm” is the collocation.' },
            { id: 'b1-r5-5', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (5)', choices: [{ id: 'A', text: 'length' }, { id: 'B', text: 'distance' }, { id: 'C', text: 'way' }, { id: 'D', text: 'size' }], answer: 'B', explanation: '“swim a short distance”.' },
            { id: 'b1-r5-6', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (6)', choices: [{ id: 'A', text: 'enjoyed' }, { id: 'B', text: 'liked to' }, { id: 'C', text: 'pleased' }, { id: 'D', text: 'loved to' }], answer: 'A', explanation: '“enjoyed every lesson”; “liked to/loved to” need a verb after them.' },
          ],
        },
        {
          id: 'b1-r6', section: 'reading', title: 'Part 6',
          instructions: 'Read the blog post. Write ONE word for each gap.',
          texts: [{ id: 'b1-r6-text', label: 'My first marathon', body: 'Last Sunday I ran my first marathon! I (1) been training for six months, so I felt ready. The race started at eight o’clock, and there were (2) than five thousand runners. For the first twenty kilometres everything went well, (3) then my legs started to hurt. I wanted to stop, but my friends were waiting for me near the finish, and I didn’t want to disappoint (4). I finished in four hours and ten minutes, which was faster (5) I expected. Now I’m planning to run another one next year — if my legs agree, (6) course!' }],
          items: [
            { id: 'b1-r6-1', kind: 'gap', skill: 'grammar', prompt: 'Gap (1)', answers: ['had'], explanation: 'Past perfect continuous: “I had been training”.' },
            { id: 'b1-r6-2', kind: 'gap', skill: 'grammar', prompt: 'Gap (2)', answers: ['more'], explanation: '“more than five thousand”.' },
            { id: 'b1-r6-3', kind: 'gap', skill: 'grammar', prompt: 'Gap (3)', answers: ['but'], explanation: '“but” introduces the contrast: then it started to hurt.' },
            { id: 'b1-r6-4', kind: 'gap', skill: 'grammar', prompt: 'Gap (4)', answers: ['them'], explanation: 'Object pronoun for “my friends”.' },
            { id: 'b1-r6-5', kind: 'gap', skill: 'grammar', prompt: 'Gap (5)', answers: ['than'], explanation: 'Comparative: “faster than”.' },
            { id: 'b1-r6-6', kind: 'gap', skill: 'grammar', prompt: 'Gap (6)', answers: ['of'], explanation: 'The phrase is “of course”.' },
          ],
        },
      ],
    },
    {
      id: 'writing', title: 'Writing', minutes: 45, weight: 25,
      parts: [
        {
          id: 'b1-w1', section: 'writing', title: 'Part 1',
          instructions: 'You must answer this question. Write about 100 words.',
          texts: [{ id: 'b1-w1-email', label: 'Email from your English friend, Sam', body: 'Hi!\n\nI’m so happy you’re coming to stay with me next month! [note: Great!]\n\nThere’s a music festival on Saturday, or we could go to the coast for the day. Which would you prefer? [note: Tell Sam]\n\nAlso, is there any food you don’t eat? [note: Explain]\n\nAnd what would you like to see in my city? [note: Suggest…]\n\nLet me know!\nSam' }],
          items: [{ id: 'b1-w1', kind: 'writing', skill: 'writing', prompt: 'Read Sam’s email and the notes. Write your email to Sam using all the notes.', points: ['Say you are happy about the visit.', 'Tell Sam which day out you prefer and why.', 'Explain what food you don’t eat (or that you eat everything).', 'Suggest something you would like to see in Sam’s city.'], minWords: 90, maxWords: 130, marks: 20 }],
        },
        {
          id: 'b1-w2', section: 'writing', title: 'Part 2', chooseOne: true,
          instructions: 'Choose ONE of these questions. Write about 100 words.',
          items: [
            { id: 'b1-w2-article', kind: 'writing', skill: 'writing', prompt: 'You see this notice in an English-language magazine: “Articles wanted! A day I will never forget. Tell us about a special day in your life. What happened, who were you with, and why was it special?” Write your article.', points: ['What happened?', 'Who were you with?', 'Why was it special?'], minWords: 90, maxWords: 130, marks: 20 },
            { id: 'b1-w2-story', kind: 'writing', skill: 'writing', prompt: 'Your English teacher has asked you to write a story. Your story must begin with this sentence: “When Leila opened the door, she couldn’t believe her eyes.” Write your story.', points: ['Begin with the given sentence.', 'Say what Leila saw and what happened next.'], minWords: 90, maxWords: 130, marks: 20 },
          ],
        },
      ],
    },
    {
      id: 'listening', title: 'Listening', minutes: 25, weight: 25,
      parts: [
        {
          id: 'b1-l1', section: 'listening', title: 'Part 1', plays: 2,
          instructions: 'For each question, choose the correct answer. You will hear each recording twice.',
          recordings: [
            { id: 'b1-l1-1', turns: [{ speaker: 'Man', text: 'Are you driving to the conference?' }, { speaker: 'Woman', text: 'I was going to, but parking there costs a fortune. The train’s too slow, so I’ll take the coach — it goes straight to the door.' }] },
            { id: 'b1-l1-2', turns: [{ speaker: 'Woman', text: 'Hi, it’s me. I’m at the supermarket. They haven’t got any lemons, so I’ve got limes instead. I already have the rice and the chicken, so that’s everything.' }] },
            { id: 'b1-l1-3', turns: [{ speaker: 'Man', text: 'What did you think of the new sports centre?' }, { speaker: 'Woman', text: 'The pool’s lovely and the gym is huge, but the changing rooms are tiny. You can hardly move in there!' }] },
            { id: 'b1-l1-4', turns: [{ speaker: 'Woman', text: 'When’s your brother’s wedding? Next month?' }, { speaker: 'Man', text: 'It was going to be on the twelfth of June, but the hotel was full, so they’ve moved it to July. Same date — the twelfth. Just before my birthday on the twentieth!' }] },
            { id: 'b1-l1-5', turns: [{ speaker: 'Man', text: 'Good afternoon. This is a message for passengers on flight two-four-six to Lisbon. The flight is now leaving from gate eighteen, not gate eight. Boarding will begin in twenty minutes.' }] },
            { id: 'b1-l1-6', turns: [{ speaker: 'Woman', text: 'How did you get that cut on your hand?' }, { speaker: 'Man', text: 'I was cooking, and I was chopping onions while I talked on the phone. Stupid of me!' }] },
            { id: 'b1-l1-7', turns: [{ speaker: 'Man', text: 'Which flat did you decide on?' }, { speaker: 'Woman', text: 'Not the one by the park — it was lovely but too expensive. The one above the bakery was noisy. I chose the one near my office in the end. I can walk to work.' }] },
          ],
          items: [
            { id: 'b1-l1-1', kind: 'choice', skill: 'listening', prompt: 'How will the woman travel to the conference?', choices: [{ id: 'A', text: 'by car' }, { id: 'B', text: 'by train' }, { id: 'C', text: 'by coach' }], answer: 'C', explanation: 'Parking is expensive and the train is slow, so she takes the coach.' },
            { id: 'b1-l1-2', kind: 'choice', skill: 'listening', prompt: 'What did the woman buy instead of what she wanted?', choices: [{ id: 'A', text: 'limes' }, { id: 'B', text: 'rice' }, { id: 'C', text: 'chicken' }], answer: 'A', explanation: 'There were no lemons, so she got limes.' },
            { id: 'b1-l1-3', kind: 'choice', skill: 'listening', prompt: 'What does the woman not like about the sports centre?', choices: [{ id: 'A', text: 'the pool' }, { id: 'B', text: 'the gym' }, { id: 'C', text: 'the changing rooms' }], answer: 'C', explanation: 'The changing rooms are tiny.' },
            { id: 'b1-l1-4', kind: 'choice', skill: 'listening', prompt: 'When is the wedding?', choices: [{ id: 'A', text: '12 June' }, { id: 'B', text: '12 July' }, { id: 'C', text: '20 July' }], answer: 'B', explanation: 'It moved from 12 June to 12 July. The twentieth is his birthday.' },
            { id: 'b1-l1-5', kind: 'choice', skill: 'listening', prompt: 'Which gate does the flight leave from now?', choices: [{ id: 'A', text: 'gate 8' }, { id: 'B', text: 'gate 18' }, { id: 'C', text: 'gate 20' }], answer: 'B', explanation: '“Now leaving from gate eighteen, not gate eight.”' },
            { id: 'b1-l1-6', kind: 'choice', skill: 'listening', prompt: 'How did the man hurt his hand?', choices: [{ id: 'A', text: 'while he was cooking' }, { id: 'B', text: 'when he dropped his phone' }, { id: 'C', text: 'while he was shopping' }], answer: 'A', explanation: 'He was chopping onions while on the phone.' },
            { id: 'b1-l1-7', kind: 'choice', skill: 'listening', prompt: 'Which flat did the woman choose?', choices: [{ id: 'A', text: 'the one by the park' }, { id: 'B', text: 'the one above the bakery' }, { id: 'C', text: 'the one near her office' }], answer: 'C', explanation: 'The park flat was too expensive and the bakery flat noisy.' },
          ],
        },
        {
          id: 'b1-l2', section: 'listening', title: 'Part 2', plays: 2,
          instructions: 'For each question, choose the correct answer. You will hear each conversation twice.',
          recordings: [
            { id: 'b1-l2-1', turns: [{ speaker: 'Woman', text: 'Did you enjoy the film last night?' }, { speaker: 'Man', text: 'The actors were great, but honestly, it was far too long. I nearly fell asleep in the last hour.' }] },
            { id: 'b1-l2-2', turns: [{ speaker: 'Man', text: 'How’s your new job going?' }, { speaker: 'Woman', text: 'Well, the work itself is interesting, and I’m learning a lot. I just wish my manager explained things more clearly. I often don’t know what she wants.' }] },
            { id: 'b1-l2-3', turns: [{ speaker: 'Woman', text: 'Are you coming to the climbing trip on Saturday?' }, { speaker: 'Man', text: 'I’d like to, but I’ve hurt my shoulder. The doctor says no climbing for a month. Next time, definitely.' }] },
            { id: 'b1-l2-4', turns: [{ speaker: 'Man', text: 'I hear you’ve started learning the guitar.' }, { speaker: 'Woman', text: 'Yes! It’s harder than I thought — my fingers really hurt. But I practise every day, and I can already play two songs.' }] },
            { id: 'b1-l2-5', turns: [{ speaker: 'Woman', text: 'What do you think of the new café on the corner?' }, { speaker: 'Man', text: 'The coffee’s nothing special, and it’s quite expensive. But the staff are so friendly that I keep going back.' }] },
            { id: 'b1-l2-6', turns: [{ speaker: 'Man', text: 'Shall we take the children to the zoo or the science museum?' }, { speaker: 'Woman', text: 'They went to the zoo with school last month. And it’s going to rain, so let’s stay inside.' }] },
          ],
          items: [
            { id: 'b1-l2-1', kind: 'choice', skill: 'listening', prompt: 'What does the man think of the film?', choices: [{ id: 'A', text: 'The acting was poor.' }, { id: 'B', text: 'It was too long.' }, { id: 'C', text: 'The ending was exciting.' }], answer: 'B', explanation: '“It was far too long.” He liked the actors.' },
            { id: 'b1-l2-2', kind: 'choice', skill: 'listening', prompt: 'What is the woman’s problem at work?', choices: [{ id: 'A', text: 'The work is boring.' }, { id: 'B', text: 'Her manager’s instructions are unclear.' }, { id: 'C', text: 'She has too much to learn.' }], answer: 'B', explanation: 'She wishes her manager explained things more clearly.' },
            { id: 'b1-l2-3', kind: 'choice', skill: 'listening', prompt: 'Why isn’t the man going on the trip?', choices: [{ id: 'A', text: 'He has an injury.' }, { id: 'B', text: 'He doesn’t enjoy climbing.' }, { id: 'C', text: 'He has to work on Saturday.' }], answer: 'A', explanation: 'He hurt his shoulder.' },
            { id: 'b1-l2-4', kind: 'choice', skill: 'listening', prompt: 'How does the woman feel about learning the guitar?', choices: [{ id: 'A', text: 'She wants to give up.' }, { id: 'B', text: 'It is easier than she expected.' }, { id: 'C', text: 'It is difficult but she is making progress.' }], answer: 'C', explanation: 'It is harder than she thought, but she can already play two songs.' },
            { id: 'b1-l2-5', kind: 'choice', skill: 'listening', prompt: 'Why does the man go to the café?', choices: [{ id: 'A', text: 'because of the people who work there' }, { id: 'B', text: 'because the coffee is good' }, { id: 'C', text: 'because it is cheap' }], answer: 'A', explanation: 'The staff are friendly; the coffee is nothing special and expensive.' },
            { id: 'b1-l2-6', kind: 'choice', skill: 'listening', prompt: 'Where does the woman want to take the children?', choices: [{ id: 'A', text: 'to the zoo' }, { id: 'B', text: 'to the science museum' }, { id: 'C', text: 'to their school' }], answer: 'B', explanation: 'They went to the zoo recently and it will rain, so they stay inside: the museum.' },
          ],
        },
        {
          id: 'b1-l3', section: 'listening', title: 'Part 3', plays: 2,
          instructions: 'You will hear a man talking on the radio about a cycling event. For each question, write the missing information in the gap: one or two words, a number, a date or a time. You will hear the recording twice.',
          recordings: [{ id: 'b1-l3', turns: [{ speaker: 'Presenter', text: 'And now some news for anyone who likes cycling. The Green Valley Bike Ride is back this year, on Sunday the ninth of May. There are two routes: a short one of twenty-five kilometres for families, and a longer one of eighty kilometres for experienced riders. Both routes start at the old railway station, and riders should arrive by half past seven to collect their number. Last year, more than six hundred people took part. Entry costs fifteen pounds for adults, and children ride for free. All the money goes to the local hospital, which is using it to buy new equipment for its children’s ward. There will be food and drink stops along the way, but organisers say you should bring your own water bottle, as they want to avoid plastic cups. And don’t forget: everyone must wear a helmet. You can sign up on the website until the thirtieth of April.' }] }],
          items: [
            { id: 'b1-l3-1', kind: 'gap', skill: 'listening', prompt: 'Date of the bike ride: Sunday ______ May', answers: ['9', '9th', 'ninth', '9 th'], explanation: '“Sunday the ninth of May.”' },
            { id: 'b1-l3-2', kind: 'gap', skill: 'listening', prompt: 'Length of the family route: ______ km', answers: ['25', 'twenty-five', 'twenty five'], explanation: '“A short one of twenty-five kilometres for families.”' },
            { id: 'b1-l3-3', kind: 'gap', skill: 'listening', prompt: 'Starting point: the old ______', answers: ['railway station', 'station', 'train station'], explanation: '“Both routes start at the old railway station.”' },
            { id: 'b1-l3-4', kind: 'gap', skill: 'listening', prompt: 'Entry for adults: £ ______', answers: ['15', 'fifteen'], explanation: '“Entry costs fifteen pounds for adults.” Children ride free.' },
            { id: 'b1-l3-5', kind: 'gap', skill: 'listening', prompt: 'The money will help the local ______', answers: ['hospital'], explanation: '“All the money goes to the local hospital.”' },
            { id: 'b1-l3-6', kind: 'gap', skill: 'listening', prompt: 'Riders should bring their own ______', answers: ['water bottle', 'bottle', 'water bottles', 'bottles'], explanation: '“Bring your own water bottle.” A helmet is also required but was not the answer asked.' },
          ],
        },
        {
          id: 'b1-l4', section: 'listening', title: 'Part 4', plays: 2,
          instructions: 'You will hear an interview with a young woman called Amira, who makes videos about cooking. For each question, choose the correct answer. You will hear the interview twice.',
          recordings: [{ id: 'b1-l4', turns: [
            { speaker: 'Interviewer', text: 'Amira, your cooking videos have over a million views. How did it all start?' },
            { speaker: 'Amira', text: 'It was an accident, really. I was studying engineering, and I filmed myself making my grandmother’s soup to send to my cousin in Canada. She shared it with her friends, and suddenly lots of people wanted more.' },
            { speaker: 'Interviewer', text: 'Did you ever think about cooking as a career before that?' },
            { speaker: 'Amira', text: 'Never. I loved eating, of course! But I thought cooking was just something you did at home. I finished my engineering degree, actually — my parents insisted.' },
            { speaker: 'Interviewer', text: 'What makes your videos different?' },
            { speaker: 'Amira', text: 'I think it’s because I show my mistakes. Lots of cooking videos look perfect. Mine don’t! If something burns, I leave it in. People tell me it makes them feel less afraid to try.' },
            { speaker: 'Interviewer', text: 'What’s the hardest part of the job?' },
            { speaker: 'Amira', text: 'People imagine it’s the cooking, but it’s actually the editing. One ten-minute video can take me two whole days to edit.' },
            { speaker: 'Interviewer', text: 'Do you use your engineering knowledge at all?' },
            { speaker: 'Amira', text: 'More than you’d think! I designed the lights in my kitchen studio myself, and I’m very organised about planning each video.' },
            { speaker: 'Interviewer', text: 'And what’s next for you?' },
            { speaker: 'Amira', text: 'I’m writing a cookbook. Lots of people asked for one, and I want it to be useful for students who don’t have much money or time.' },
          ] }],
          items: [
            { id: 'b1-l4-1', kind: 'choice', skill: 'listening', prompt: 'Amira made her first video', choices: [{ id: 'A', text: 'as part of her studies.' }, { id: 'B', text: 'for a member of her family.' }, { id: 'C', text: 'to become famous online.' }], answer: 'B', explanation: 'She filmed it to send to her cousin in Canada.' },
            { id: 'b1-l4-2', kind: 'choice', skill: 'listening', prompt: 'Before her videos became popular, Amira', choices: [{ id: 'A', text: 'had planned to work as a cook.' }, { id: 'B', text: 'had not thought of cooking as a job.' }, { id: 'C', text: 'had left her engineering course.' }], answer: 'B', explanation: '“Never.” She thought cooking was something you did at home, and she finished her degree.' },
            { id: 'b1-l4-3', kind: 'choice', skill: 'listening', prompt: 'Amira thinks people like her videos because', choices: [{ id: 'A', text: 'the food always looks perfect.' }, { id: 'B', text: 'she uses her grandmother’s recipes.' }, { id: 'C', text: 'they show that she makes mistakes.' }], answer: 'C', explanation: 'She shows her mistakes, which makes viewers less afraid to try.' },
            { id: 'b1-l4-4', kind: 'choice', skill: 'listening', prompt: 'What does Amira find most difficult?', choices: [{ id: 'A', text: 'editing the videos' }, { id: 'B', text: 'thinking of new recipes' }, { id: 'C', text: 'cooking in front of a camera' }], answer: 'A', explanation: 'Editing: one video can take two days.' },
            { id: 'b1-l4-5', kind: 'choice', skill: 'listening', prompt: 'How does Amira use her engineering skills?', choices: [{ id: 'A', text: 'to design kitchen equipment for sale' }, { id: 'B', text: 'to set up her studio and plan her work' }, { id: 'C', text: 'to explain the science of cooking' }], answer: 'B', explanation: 'She designed her studio lights and plans each video carefully.' },
            { id: 'b1-l4-6', kind: 'choice', skill: 'listening', prompt: 'Amira’s cookbook is for', choices: [{ id: 'A', text: 'students with little money and time.' }, { id: 'B', text: 'people who want to cook perfect food.' }, { id: 'C', text: 'her viewers in Canada.' }], answer: 'A', explanation: 'She wants it to be useful for students without much money or time.' },
          ],
        },
      ],
    },
    {
      id: 'speaking', title: 'Speaking', minutes: 12, weight: 25,
      parts: [
        {
          id: 'b1-s1', section: 'speaking', title: 'Part 1 — Interview',
          instructions: 'Answer the questions about yourself. Give reasons and examples.',
          items: [{ id: 'b1-s1', kind: 'speaking', skill: 'speaking', prompt: 'Tell me about yourself and your interests.', questions: ['What do you do — do you work or study?', 'What do you enjoy doing in your free time?', 'Tell me about something you learnt recently.', 'What are your plans for next year?'], prepSeconds: 20, speakSeconds: 120 }],
        },
        {
          id: 'b1-s2', section: 'speaking', title: 'Part 2 — Long turn',
          instructions: 'Imagine the scene and describe it for about one minute: the place, the people, what they are doing and how they feel.',
          texts: [{ id: 'b1-s2-scene', label: 'Scene', body: 'A busy market on a Saturday morning. People are buying fruit and vegetables. A man is carrying boxes, a child is holding a balloon, and it looks like it might rain.' }],
          items: [{ id: 'b1-s2', kind: 'speaking', skill: 'speaking', prompt: 'Describe the scene. Then say whether you like going to markets and why.', questions: ['What can you see?', 'What are the people doing?', 'How do you think they feel?', 'Do you like markets? Why or why not?'], prepSeconds: 30, speakSeconds: 90 }],
        },
        {
          id: 'b1-s3', section: 'speaking', title: 'Part 3 — Making a choice',
          instructions: 'A friend is moving to a new city and wants to meet people. Talk about the ideas, say what is good or bad about each one, and decide which is best.',
          texts: [{ id: 'b1-s3-ideas', label: 'Ideas', body: '1. join a sports club\n2. take an evening class\n3. do volunteer work\n4. use a social app to meet people\n5. invite the neighbours for dinner' }],
          items: [{ id: 'b1-s3', kind: 'speaking', skill: 'speaking', prompt: 'Talk about each idea and choose the best one.', questions: ['What is good about each idea?', 'Are there any problems with them?', 'Which is the best idea, and why?'], prepSeconds: 45, speakSeconds: 150 }],
        },
        {
          id: 'b1-s4', section: 'speaking', title: 'Part 4 — Discussion',
          instructions: 'Answer the questions. Give your opinion and reasons.',
          items: [{ id: 'b1-s4', kind: 'speaking', skill: 'speaking', prompt: 'Let’s talk about meeting new people.', questions: ['Is it easy to make friends in a new place? Why?', 'Do you prefer to have a few close friends or many friends?', 'Is it better to meet people online or face to face?', 'How has technology changed friendships?'], prepSeconds: 20, speakSeconds: 120 }],
        },
      ],
    },
  ],
};
