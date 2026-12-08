import type { ExamPaper } from './types';

/**
 * A2 end-of-programme exam, form 1.
 * Format follows Cambridge English A2 Key (Reading and Writing: 60 minutes, 7 parts, 32 questions;
 * Listening: 5 parts, 25 questions, each recording heard twice; Speaking: 2 parts, 8–10 minutes).
 * Picture options are replaced by written options, and the picture story by three described scenes.
 * All texts, recordings and questions are original EnglishCamp material.
 */
export const A2_PAPER: ExamPaper = {
  id: 'a2-form-1',
  level: 'A2',
  version: 2,
  title: 'A2 end-of-programme exam',
  modelledOn: { exam: 'Cambridge English A2 Key', formatSource: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/key/format/' },
  sections: [
    {
      id: 'reading', title: 'Reading', minutes: 40, weight: 25,
      parts: [
        {
          id: 'a2-r1', section: 'reading', title: 'Part 1',
          instructions: 'Read the six short texts. For each one, choose the sentence that says the same.',
          items: [
            { id: 'a2-r1-1', kind: 'choice', skill: 'reading', prompt: 'SPORTS HALL\nBasketball practice moved from Tuesday to Thursday this week only.', choices: [{ id: 'A', text: 'There is no basketball practice this week.' }, { id: 'B', text: 'This week, basketball practice is on a different day.' }, { id: 'C', text: 'Basketball practice is always on Thursday now.' }], answer: 'B', explanation: 'It moves to Thursday “this week only”; it still happens.' },
            { id: 'a2-r1-2', kind: 'choice', skill: 'reading', prompt: 'Leila — I’ve taken your umbrella because mine is broken. I’ll bring it back tonight. Sorry! Dina', choices: [{ id: 'A', text: 'Dina is returning Leila’s umbrella later today.' }, { id: 'B', text: 'Dina wants Leila to repair her umbrella.' }, { id: 'C', text: 'Dina has bought a new umbrella.' }], answer: 'A', explanation: 'She took it and will “bring it back tonight”.' },
            { id: 'a2-r1-3', kind: 'choice', skill: 'reading', prompt: 'MUSEUM SHOP\nStudents get 10% off — show your student card when you pay.', choices: [{ id: 'A', text: 'Students can enter the shop without a ticket.' }, { id: 'B', text: 'Students must buy a student card in the shop.' }, { id: 'C', text: 'Students pay less if they show their card.' }], answer: 'C', explanation: '10% off means they pay less; they must show the card.' },
            { id: 'a2-r1-4', kind: 'choice', skill: 'reading', prompt: 'To all staff: the kitchen fridge will be emptied every Friday at 5 p.m. Take your food home before then.', choices: [{ id: 'A', text: 'Staff should not leave food in the fridge after Friday at 5.' }, { id: 'B', text: 'Staff can only use the fridge on Fridays.' }, { id: 'C', text: 'The kitchen closes at 5 p.m. every day.' }], answer: 'A', explanation: 'Food left there on Friday at 5 will be thrown away.' },
            { id: 'a2-r1-5', kind: 'choice', skill: 'reading', prompt: 'Hi Max, the 6.30 film is sold out. Shall we see the 8.45 one instead and eat first? Jo', choices: [{ id: 'A', text: 'Jo has bought tickets for the 6.30 film.' }, { id: 'B', text: 'Jo suggests going to a later film.' }, { id: 'C', text: 'Jo doesn’t want to eat before the film.' }], answer: 'B', explanation: 'The early film is sold out, so she suggests the 8.45 film.' },
            { id: 'a2-r1-6', kind: 'choice', skill: 'reading', prompt: 'BEACH CAFÉ\nOpen until 10 p.m. in July and August. Closes at 6 p.m. the rest of the year.', choices: [{ id: 'A', text: 'The café opens later in summer.' }, { id: 'B', text: 'The café is only open in summer.' }, { id: 'C', text: 'The café closes later in summer.' }], answer: 'C', explanation: 'In July and August it closes at 10 p.m. instead of 6 p.m.' },
          ],
        },
        {
          id: 'a2-r2', section: 'reading', title: 'Part 2',
          instructions: 'Read about three young people and their summer jobs. For each question, choose A, B or C.',
          texts: [
            { id: 'A', label: 'A — Rania', body: 'Last summer I worked in a hotel near the sea. I cleaned rooms in the morning and helped at reception in the afternoon. The work was hard and I often finished late, but the other workers were friendly and we went swimming together on our day off. I earned enough money to buy a laptop for university.' },
            { id: 'B', label: 'B — Tom', body: 'I worked at my uncle’s farm for two months. I got up at five every morning to feed the animals, which I hated at first! I didn’t get much money because my uncle gave me free food and a room. The best part was learning to drive the tractor. Next summer I want to do something different, maybe in a city.' },
            { id: 'C', label: 'C — Mei', body: 'I had a job in a bookshop in the city centre. It was quiet most days, so I had time to read. I learnt a lot about books and helped customers choose presents. The shop was far from my home, and the bus journey took an hour each way, which was boring. I’m going to work there again next summer.' },
          ],
          options: [{ id: 'A', text: 'Rania' }, { id: 'B', text: 'Tom' }, { id: 'C', text: 'Mei' }],
          items: [
            { id: 'a2-r2-1', kind: 'choice', skill: 'reading', prompt: 'Who had a long trip to work?', answer: 'C', explanation: 'Mei’s bus took an hour each way.' },
            { id: 'a2-r2-2', kind: 'choice', skill: 'reading', prompt: 'Who used the money to buy something for their studies?', answer: 'A', explanation: 'Rania bought a laptop for university.' },
            { id: 'a2-r2-3', kind: 'choice', skill: 'reading', prompt: 'Who didn’t like starting work early at first?', answer: 'B', explanation: 'Tom got up at five and “hated” it at first.' },
            { id: 'a2-r2-4', kind: 'choice', skill: 'reading', prompt: 'Who plans to do the same job again?', answer: 'C', explanation: 'Mei will work at the bookshop again next summer.' },
            { id: 'a2-r2-5', kind: 'choice', skill: 'reading', prompt: 'Who spent free time with people from work?', answer: 'A', explanation: 'Rania went swimming with the other workers.' },
            { id: 'a2-r2-6', kind: 'choice', skill: 'reading', prompt: 'Who didn’t pay for a place to sleep?', answer: 'B', explanation: 'Tom’s uncle gave him a room and food.' },
            { id: 'a2-r2-7', kind: 'choice', skill: 'reading', prompt: 'Who often had little to do at work?', answer: 'C', explanation: 'The bookshop was quiet most days.' },
          ],
        },
        {
          id: 'a2-r3', section: 'reading', title: 'Part 3',
          instructions: 'Read the article about a young cook. For each question, choose the correct answer.',
          texts: [{ id: 'a2-r3-text', label: 'The boy who cooks for his street', body: 'When Samir Idrissi was twelve, his mother broke her arm and couldn’t cook for six weeks. Samir’s father worked late every day, so Samir decided to make dinner for the family. “At first I could only make eggs and pasta,” he says, “but I watched my grandmother and asked her lots of questions.”\n\nNow Samir is seventeen, and every Sunday he cooks a big meal for his neighbours. About twenty people come to his family’s garden. Everyone brings something — bread, fruit or drinks — and Samir makes the main dish. “My favourite is fish with lemon and vegetables,” he says. “It’s easy, and it doesn’t cost much.”\n\nLast year a local newspaper wrote about Samir’s Sunday dinners, and a restaurant owner invited him to work in her kitchen during the holidays. “It was very different from cooking at home,” Samir says. “Everything was fast and the kitchen was very hot. But I learnt how to cut vegetables quickly and how to work in a team.”\n\nSamir wants to study cooking after school. “My parents wanted me to be a doctor,” he laughs, “but now they eat my food every day, so they understand!”' }],
          items: [
            { id: 'a2-r3-1', kind: 'choice', skill: 'reading', prompt: 'Why did Samir start cooking?', choices: [{ id: 'A', text: 'His mother couldn’t cook for some weeks.' }, { id: 'B', text: 'His grandmother asked him to help her.' }, { id: 'C', text: 'His father wanted to learn to cook.' }], answer: 'A', explanation: 'His mother broke her arm and couldn’t cook for six weeks.' },
            { id: 'a2-r3-2', kind: 'choice', skill: 'reading', prompt: 'At the Sunday dinners,', choices: [{ id: 'A', text: 'Samir cooks all the food himself.' }, { id: 'B', text: 'the guests bring some of the food.' }, { id: 'C', text: 'people pay a little money.' }], answer: 'B', explanation: 'Everyone brings bread, fruit or drinks; Samir makes the main dish.' },
            { id: 'a2-r3-3', kind: 'choice', skill: 'reading', prompt: 'Samir likes cooking fish because', choices: [{ id: 'A', text: 'his grandmother taught him.' }, { id: 'B', text: 'everyone in the street likes it.' }, { id: 'C', text: 'it is simple and cheap.' }], answer: 'C', explanation: '“It’s easy, and it doesn’t cost much.”' },
            { id: 'a2-r3-4', kind: 'choice', skill: 'reading', prompt: 'What did Samir learn in the restaurant?', choices: [{ id: 'A', text: 'how to cook new dishes' }, { id: 'B', text: 'how to work quickly with other people' }, { id: 'C', text: 'how to keep a kitchen cool' }], answer: 'B', explanation: 'He learnt to cut vegetables quickly and to work in a team.' },
            { id: 'a2-r3-5', kind: 'choice', skill: 'reading', prompt: 'What do Samir’s parents think about his plans now?', choices: [{ id: 'A', text: 'They still want him to be a doctor.' }, { id: 'B', text: 'They want him to open a restaurant.' }, { id: 'C', text: 'They accept his choice.' }], answer: 'C', explanation: 'They eat his food every day, “so they understand”.' },
          ],
        },
        {
          id: 'a2-r4', section: 'reading', title: 'Part 4',
          instructions: 'Read the text. Choose the correct word for each gap.',
          texts: [{ id: 'a2-r4-text', label: 'The bicycle library', body: 'In the town of Ashford, people can now (1) a bicycle from the library, just like a book. The idea came from a group of students who wanted to (2) the number of cars in the town centre. You need a library card, and you can keep the bike for up to one week. Each bike has a lock and a (3) for the night. The service is (4) popular with visitors, who use the bikes to see the old castle. The library now plans to buy twenty more bikes, and it is looking for volunteers to (5) them when they break. “It’s a great way to (6) fit,” says librarian Ellen Ward.' }],
          items: [
            { id: 'a2-r4-1', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (1)', choices: [{ id: 'A', text: 'borrow' }, { id: 'B', text: 'lend' }, { id: 'C', text: 'spend' }], answer: 'A', explanation: 'You borrow something from a library; the library lends it to you.' },
            { id: 'a2-r4-2', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (2)', choices: [{ id: 'A', text: 'fall' }, { id: 'B', text: 'reduce' }, { id: 'C', text: 'lose' }], answer: 'B', explanation: 'You reduce the number of something; “fall” has no object.' },
            { id: 'a2-r4-3', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (3)', choices: [{ id: 'A', text: 'light' }, { id: 'B', text: 'mirror' }, { id: 'C', text: 'bell' }], answer: 'A', explanation: 'You need a light to ride at night.' },
            { id: 'a2-r4-4', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (4)', choices: [{ id: 'A', text: 'much' }, { id: 'B', text: 'especially' }, { id: 'C', text: 'many' }], answer: 'B', explanation: '“Especially popular with visitors” = more popular with them than others.' },
            { id: 'a2-r4-5', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (5)', choices: [{ id: 'A', text: 'repair' }, { id: 'B', text: 'change' }, { id: 'C', text: 'build' }], answer: 'A', explanation: 'When a bike breaks, you repair it.' },
            { id: 'a2-r4-6', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (6)', choices: [{ id: 'A', text: 'make' }, { id: 'B', text: 'do' }, { id: 'C', text: 'keep' }], answer: 'C', explanation: 'The phrase is “keep fit”.' },
          ],
        },
        {
          id: 'a2-r5', section: 'reading', title: 'Part 5',
          instructions: 'Read the emails. Write ONE word for each gap.',
          texts: [{ id: 'a2-r5-text', label: 'Emails', body: 'From: Hugo\nHi Amal,\nI’m going (1) the new swimming pool on Saturday morning. Do you want to come (2) me? It opens at nine, so we can go early before it gets busy.\n\nFrom: Amal\nHi Hugo,\nThanks for asking! I’d love to come, (3) I have a piano lesson at ten. Can we go in the afternoon instead? (4) you like, we can have lunch at my house first. My mum is making pizza. Tell me (5) time you want to meet. I haven’t been swimming (6) a long time!' }],
          items: [
            { id: 'a2-r5-1', kind: 'gap', skill: 'grammar', prompt: 'Gap (1)', answers: ['to'], explanation: 'go to a place.' },
            { id: 'a2-r5-2', kind: 'gap', skill: 'grammar', prompt: 'Gap (2)', answers: ['with'], explanation: 'come with someone.' },
            { id: 'a2-r5-3', kind: 'gap', skill: 'grammar', prompt: 'Gap (3)', answers: ['but'], explanation: '“but” introduces a problem: she has a lesson.' },
            { id: 'a2-r5-4', kind: 'gap', skill: 'grammar', prompt: 'Gap (4)', answers: ['if'], explanation: '“If you like” makes an offer.' },
            { id: 'a2-r5-5', kind: 'gap', skill: 'grammar', prompt: 'Gap (5)', answers: ['what'], explanation: '“what time” asks for the time.' },
            { id: 'a2-r5-6', kind: 'gap', skill: 'grammar', prompt: 'Gap (6)', answers: ['for'], explanation: 'present perfect + “for” + a period of time.' },
          ],
        },
      ],
    },
    {
      id: 'writing', title: 'Writing', minutes: 20, weight: 25,
      parts: [
        {
          id: 'a2-w6', section: 'writing', title: 'Part 6',
          instructions: 'Write an email of 25 words or more.',
          items: [{ id: 'a2-w6', kind: 'writing', skill: 'writing', prompt: 'You want to go shopping with your English friend Chris on Saturday. Write an email to Chris.', points: ['Say where you want to go shopping.', 'Say what you want to buy.', 'Say when you can meet.'], minWords: 25, marks: 15 }],
        },
        {
          id: 'a2-w7', section: 'writing', title: 'Part 7',
          instructions: 'Look at the three pictures. Write the story shown in the pictures. Write 35 words or more.',
          texts: [{ id: 'a2-w7-scenes', label: 'The pictures', body: 'Picture 1: bus stop · heavy rain · a boy · his watch · school bag\nPicture 2: a full bus · going past · the boy · no room\nPicture 3: a woman · her car · smiling · open door' }],
          items: [{ id: 'a2-w7', kind: 'writing', skill: 'writing', prompt: 'Look at the three pictures. Write the story shown in the pictures.', points: ['Write about all three pictures.', 'Use the past tense: say what happened.', 'Say how the boy felt.'], minWords: 35, marks: 20 }],
        },
      ],
    },
    {
      id: 'listening', title: 'Listening', minutes: 25, weight: 25,
      parts: [
        {
          id: 'a2-l1', section: 'listening', title: 'Part 1', plays: 2,
          instructions: 'For each question, choose the correct answer. You will hear each conversation twice.',
          recordings: [
            { id: 'a2-l1-1', turns: [{ speaker: 'Woman', text: 'Did you get the train tickets?' }, { speaker: 'Man', text: 'Yes. The train was full at seven, so I got seats on the nine fifteen. It arrives at eleven.' }, { speaker: 'Woman', text: 'That’s OK. The meeting is at half past twelve.' }] },
            { id: 'a2-l1-2', turns: [{ speaker: 'Man', text: 'What would you like for your birthday? A book?' }, { speaker: 'Woman', text: 'I’ve got too many books! I’d really like a plant for my balcony. Or some flowers — but they die so quickly. A plant, please.' }] },
            { id: 'a2-l1-3', turns: [{ speaker: 'Woman', text: 'Where shall we have lunch? The café by the river?' }, { speaker: 'Man', text: 'It’s closed on Mondays. Let’s try the new place in the market. My sister says the soup is great.' }, { speaker: 'Woman', text: 'OK, the market then.' }] },
            { id: 'a2-l1-4', turns: [{ speaker: 'Man', text: 'Excuse me, how much is this jacket?' }, { speaker: 'Woman', text: 'The blue one? It was eighty pounds, but today everything is half price, so it’s forty. The black one is sixty.' }, { speaker: 'Man', text: 'Sixty is too much. I’ll take the blue one.' }] },
            { id: 'a2-l1-5', turns: [{ speaker: 'Woman', text: 'What did you do at the weekend?' }, { speaker: 'Man', text: 'I wanted to play tennis, but it rained all day on Saturday. So I stayed at home and painted my bedroom. On Sunday I visited my grandparents.' }] },
          ],
          items: [
            { id: 'a2-l1-1', kind: 'choice', skill: 'listening', prompt: 'What time does their train leave?', choices: [{ id: 'A', text: '7:00' }, { id: 'B', text: '9:15' }, { id: 'C', text: '11:00' }], answer: 'B', explanation: 'The seven o’clock train was full; they have seats on the nine fifteen. It arrives at eleven.' },
            { id: 'a2-l1-2', kind: 'choice', skill: 'listening', prompt: 'What does the woman want for her birthday?', choices: [{ id: 'A', text: 'a book' }, { id: 'B', text: 'some flowers' }, { id: 'C', text: 'a plant' }], answer: 'C', explanation: 'She has too many books; flowers die quickly. “A plant, please.”' },
            { id: 'a2-l1-3', kind: 'choice', skill: 'listening', prompt: 'Where will they have lunch?', choices: [{ id: 'A', text: 'at the café by the river' }, { id: 'B', text: 'at a place in the market' }, { id: 'C', text: 'at his sister’s house' }], answer: 'B', explanation: 'The river café is closed on Mondays, so they go to the market.' },
            { id: 'a2-l1-4', kind: 'choice', skill: 'listening', prompt: 'How much does the man pay for the jacket?', choices: [{ id: 'A', text: '£40' }, { id: 'B', text: '£80' }, { id: 'C', text: '£60' }], answer: 'A', explanation: 'The blue jacket was £80 but is half price today: £40. £60 is the black one, which he doesn’t buy.' },
            { id: 'a2-l1-5', kind: 'choice', skill: 'listening', prompt: 'What did the man do on Saturday?', choices: [{ id: 'A', text: 'He played tennis.' }, { id: 'B', text: 'He painted his room.' }, { id: 'C', text: 'He visited his grandparents.' }], answer: 'B', explanation: 'It rained, so he stayed home and painted his bedroom. He visited his grandparents on Sunday.' },
          ],
        },
        {
          id: 'a2-l2', section: 'listening', title: 'Part 2', plays: 2,
          instructions: 'You will hear a teacher talking to students about a school trip. Write one word or a number, or a date or time, in each gap. You will hear the recording twice.',
          recordings: [{ id: 'a2-l2', turns: [{ speaker: 'Teacher', text: 'OK everyone, listen, please. Here is the information about our trip to the science museum. We’re going on Friday the twenty-first of March. Please be at the school gate at a quarter to eight — the coach leaves at eight o’clock exactly. The trip costs twelve pounds, and that includes the museum ticket. You don’t need to bring lunch: we’re eating in the museum restaurant. But please bring a notebook, because you will need to answer some questions about the exhibition. Oh, and wear comfortable shoes. We will walk a lot! We’ll be back at school at about half past four. If you have any questions, come and see me in room fifteen.' }] }],
          items: [
            { id: 'a2-l2-1', kind: 'gap', skill: 'listening', prompt: 'Date of trip: Friday ______ March', answers: ['21', '21st', 'twenty-first', 'twenty first', '21 st'], explanation: '“Friday the twenty-first of March.”' },
            { id: 'a2-l2-2', kind: 'gap', skill: 'listening', prompt: 'Meet at the school gate at: ______', answers: ['7:45', '7.45', 'quarter to eight', 'a quarter to eight', '07:45', '7 45'], explanation: '“Be at the school gate at a quarter to eight.” The coach leaves at 8.' },
            { id: 'a2-l2-3', kind: 'gap', skill: 'listening', prompt: 'Cost: £ ______', answers: ['12', 'twelve'], explanation: '“The trip costs twelve pounds.”' },
            { id: 'a2-l2-4', kind: 'gap', skill: 'listening', prompt: 'Bring: a ______', answers: ['notebook', 'note book'], explanation: '“Please bring a notebook.” Lunch is in the museum restaurant.' },
            { id: 'a2-l2-5', kind: 'gap', skill: 'listening', prompt: 'Back at school at about: ______', answers: ['4:30', '4.30', 'half past four', '16:30', '16.30', '4 30'], explanation: '“Back at school at about half past four.”' },
          ],
        },
        {
          id: 'a2-l3', section: 'listening', title: 'Part 3', plays: 2,
          instructions: 'You will hear Lucy talking to her friend Ben about a holiday. For each question, choose the correct answer. You will hear the conversation twice.',
          recordings: [{ id: 'a2-l3', turns: [
            { speaker: 'Ben', text: 'Hi Lucy! How was your holiday in Scotland?' },
            { speaker: 'Lucy', text: 'It was great, thanks. We stayed in a small cottage near a lake for ten days.' },
            { speaker: 'Ben', text: 'Ten days? I thought you were going for a week.' },
            { speaker: 'Lucy', text: 'We were, but my dad liked it so much that we stayed three more days.' },
            { speaker: 'Ben', text: 'And the weather? It’s often wet there.' },
            { speaker: 'Lucy', text: 'Actually, it only rained on the first day. After that it was sunny, but quite windy.' },
            { speaker: 'Ben', text: 'What did you do every day?' },
            { speaker: 'Lucy', text: 'We walked a lot. I wanted to go fishing, but you need a licence, and the shop that sells them was closed. So we took a boat trip on the lake instead. That was the best day.' },
            { speaker: 'Ben', text: 'Did you go to any towns?' },
            { speaker: 'Lucy', text: 'Just one. We went to Inverness to buy food, and I bought a scarf for my grandma there.' },
            { speaker: 'Ben', text: 'Would you go back?' },
            { speaker: 'Lucy', text: 'Definitely. But next time I want to go in autumn, when the trees are red and orange.' },
          ] }],
          items: [
            { id: 'a2-l3-1', kind: 'choice', skill: 'listening', prompt: 'How long did Lucy stay in Scotland?', choices: [{ id: 'A', text: 'one week' }, { id: 'B', text: 'ten days' }, { id: 'C', text: 'three days' }], answer: 'B', explanation: 'They planned a week but stayed three more days: ten days.' },
            { id: 'a2-l3-2', kind: 'choice', skill: 'listening', prompt: 'What was the weather like most of the time?', choices: [{ id: 'A', text: 'rainy' }, { id: 'B', text: 'sunny and windy' }, { id: 'C', text: 'cold and cloudy' }], answer: 'B', explanation: 'It rained only on the first day; after that it was sunny but windy.' },
            { id: 'a2-l3-3', kind: 'choice', skill: 'listening', prompt: 'Why didn’t Lucy go fishing?', choices: [{ id: 'A', text: 'She couldn’t get a licence.' }, { id: 'B', text: 'The lake was too windy.' }, { id: 'C', text: 'Her dad didn’t want to.' }], answer: 'A', explanation: 'The shop that sells licences was closed.' },
            { id: 'a2-l3-4', kind: 'choice', skill: 'listening', prompt: 'What did Lucy buy in Inverness?', choices: [{ id: 'A', text: 'some food for her grandma' }, { id: 'B', text: 'a fishing licence' }, { id: 'C', text: 'a scarf' }], answer: 'C', explanation: 'She bought a scarf for her grandma.' },
            { id: 'a2-l3-5', kind: 'choice', skill: 'listening', prompt: 'When does Lucy want to go back?', choices: [{ id: 'A', text: 'in summer' }, { id: 'B', text: 'in autumn' }, { id: 'C', text: 'in winter' }], answer: 'B', explanation: '“Next time I want to go in autumn.”' },
          ],
        },
        {
          id: 'a2-l4', section: 'listening', title: 'Part 4', plays: 2,
          instructions: 'For each question, choose the correct answer. You will hear each recording twice.',
          recordings: [
            { id: 'a2-l4-1', turns: [{ speaker: 'Woman', text: 'Hi Paul, it’s Grace. I’m calling about tomorrow. I’m really sorry, but my car has broken down, so I can’t pick you up. Can you take a taxi to the airport? I’ll pay you back.' }] },
            { id: 'a2-l4-2', turns: [{ speaker: 'Man', text: 'Attention please. The museum will close in fifteen minutes. Please make your way to the main entrance. The gift shop is open for another half an hour.' }] },
            { id: 'a2-l4-3', turns: [{ speaker: 'Woman', text: 'I started running two years ago because I wanted to feel healthier. Now I run three times a week, and I sleep much better. I don’t do races — I just enjoy it.' }] },
            { id: 'a2-l4-4', turns: [{ speaker: 'Man', text: 'Do you want to come to my party on Saturday? It starts at seven.' }, { speaker: 'Woman', text: 'I’d love to, but I’m working until eight. Can I come after that?' }, { speaker: 'Man', text: 'Of course!' }] },
            { id: 'a2-l4-5', turns: [{ speaker: 'Man', text: 'This phone is great. The camera is excellent and the battery lasts two days. The only problem is the size — it doesn’t fit in my pocket.' }] },
          ],
          items: [
            { id: 'a2-l4-1', kind: 'choice', skill: 'listening', prompt: 'Why is Grace calling?', choices: [{ id: 'A', text: 'to change a plan' }, { id: 'B', text: 'to ask for money' }, { id: 'C', text: 'to book a taxi' }], answer: 'A', explanation: 'She can’t pick him up and asks him to take a taxi.' },
            { id: 'a2-l4-2', kind: 'choice', skill: 'listening', prompt: 'What is the announcement about?', choices: [{ id: 'A', text: 'a new exhibition' }, { id: 'B', text: 'closing time' }, { id: 'C', text: 'a lost child' }], answer: 'B', explanation: 'The museum closes in fifteen minutes.' },
            { id: 'a2-l4-3', kind: 'choice', skill: 'listening', prompt: 'Why does the woman run?', choices: [{ id: 'A', text: 'to win races' }, { id: 'B', text: 'to meet friends' }, { id: 'C', text: 'for her health' }], answer: 'C', explanation: 'She wanted to feel healthier and sleeps better now.' },
            { id: 'a2-l4-4', kind: 'choice', skill: 'listening', prompt: 'What will the woman do?', choices: [{ id: 'A', text: 'arrive late at the party' }, { id: 'B', text: 'not go to the party' }, { id: 'C', text: 'help before the party' }], answer: 'A', explanation: 'She works until eight and will come after that.' },
            { id: 'a2-l4-5', kind: 'choice', skill: 'listening', prompt: 'What doesn’t the man like about the phone?', choices: [{ id: 'A', text: 'the camera' }, { id: 'B', text: 'the battery' }, { id: 'C', text: 'how big it is' }], answer: 'C', explanation: 'It doesn’t fit in his pocket.' },
          ],
        },
        {
          id: 'a2-l5', section: 'listening', title: 'Part 5', plays: 2,
          instructions: 'You will hear Sara talking to her brother about presents for their family. What present will each person get? Choose from A–H. You will not need three of the letters. You will hear the conversation twice.',
          recordings: [{ id: 'a2-l5', turns: [
            { speaker: 'Brother', text: 'So, have you finished buying the presents?' },
            { speaker: 'Sara', text: 'Almost. For Mum I got a cookbook — she always says she wants new ideas for dinner.' },
            { speaker: 'Brother', text: 'Good. What about Dad? A tie again?' },
            { speaker: 'Sara', text: 'No, he never wears them! He’s started walking every morning, so I bought him a warm hat.' },
            { speaker: 'Brother', text: 'And Grandpa? He loves music.' },
            { speaker: 'Sara', text: 'I know, but he can’t hear well now. I got him a jigsaw puzzle of a map of Morocco. He loves maps.' },
            { speaker: 'Brother', text: 'Nice. What about our little cousin, Adam?' },
            { speaker: 'Sara', text: 'I wanted to get him a football, but he’s got three already. So I bought him some colouring pens. He draws all the time.' },
            { speaker: 'Brother', text: 'And Aunt Nadia?' },
            { speaker: 'Sara', text: 'She’s just moved to a new flat, so I got her a lamp for the living room.' },
          ] }],
          options: [{ id: 'A', text: 'book' }, { id: 'B', text: 'tie' }, { id: 'C', text: 'hat' }, { id: 'D', text: 'music' }, { id: 'E', text: 'puzzle' }, { id: 'F', text: 'football' }, { id: 'G', text: 'pens' }, { id: 'H', text: 'lamp' }],
          items: [
            { id: 'a2-l5-1', kind: 'choice', skill: 'listening', prompt: 'Mum', answer: 'A', explanation: 'A cookbook.' },
            { id: 'a2-l5-2', kind: 'choice', skill: 'listening', prompt: 'Dad', answer: 'C', explanation: 'Not a tie — a warm hat for his morning walks.' },
            { id: 'a2-l5-3', kind: 'choice', skill: 'listening', prompt: 'Grandpa', answer: 'E', explanation: 'Not music — a jigsaw puzzle of a map.' },
            { id: 'a2-l5-4', kind: 'choice', skill: 'listening', prompt: 'Adam', answer: 'G', explanation: 'He has three footballs, so she bought colouring pens.' },
            { id: 'a2-l5-5', kind: 'choice', skill: 'listening', prompt: 'Aunt Nadia', answer: 'H', explanation: 'A lamp for her new flat.' },
          ],
        },
      ],
    },
    {
      id: 'speaking', title: 'Speaking', minutes: 10, weight: 25,
      parts: [
        {
          id: 'a2-s1', section: 'speaking', title: 'Part 1 — Interview',
          instructions: 'Answer the examiner’s questions about yourself. Give reasons and examples.',
          items: [{ id: 'a2-s1', kind: 'speaking', skill: 'speaking', prompt: 'Tell me about your daily life.', questions: ['Where do you live, and who do you live with?', 'What do you usually do in the evening?', 'Tell me about a place you like to visit in your town.', 'What did you do last weekend?'], prepSeconds: 20, speakSeconds: 120 }],
        },
        {
          id: 'a2-s2', section: 'speaking', title: 'Part 2 — Discussion',
          instructions: 'Look at the five ideas and talk about them. Say which you like and why. Then answer the follow-up questions.',
          texts: [{ id: 'a2-s2-ideas', label: 'Things to do on holiday', body: '1. going to the beach\n2. visiting museums\n3. camping in the mountains\n4. shopping in a big city\n5. staying at home with family' }],
          items: [{ id: 'a2-s2', kind: 'speaking', skill: 'speaking', prompt: 'Talk about these holiday activities.', questions: ['Which do you like? Which don’t you like? Why?', 'Which is the best for a family with children?', 'Do you prefer holidays in summer or in winter? Why?', 'Tell me about a holiday you enjoyed.'], prepSeconds: 30, speakSeconds: 150 }],
        },
      ],
    },
  ],
};
