import type { ExamPaper } from './types';

/**
 * A2 end-of-programme exam, form 2 (Form B). Same format, timing and difficulty as form 1, new content.
 * Format follows Cambridge English A2 Key (Reading and Writing: 60 minutes, 7 parts; Listening: 5 parts,
 * each recording heard twice; Speaking: 2 parts). All material is original EnglishCamp writing.
 */
export const A2_PAPER_B: ExamPaper = {
  id: 'a2-form-2',
  level: 'A2',
  version: 1,
  title: 'A2 end-of-programme exam',
  modelledOn: { exam: 'Cambridge English A2 Key', formatSource: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/key/format/' },
  sections: [
    {
      id: 'reading', title: 'Reading', minutes: 40, weight: 25,
      parts: [
        {
          id: 'a2b-r1', section: 'reading', title: 'Part 1',
          instructions: 'Read the six short texts. For each one, choose the sentence that says the same.',
          items: [
            { id: 'a2b-r1-1', kind: 'choice', skill: 'reading', prompt: 'LIBRARY\nBooks must be returned by the date on the card. You can renew them online once.', choices: [{ id: 'A', text: 'You can keep a book longer one time by going online.' }, { id: 'B', text: 'You must bring books back to the library online.' }, { id: 'C', text: 'You can only borrow books online.' }], answer: 'A', explanation: '“Renew them online once” means you can make the time longer one time.' },
            { id: 'a2b-r1-2', kind: 'choice', skill: 'reading', prompt: 'Omar — the plumber is coming between 2 and 4 to fix the kitchen tap. Please be home to open the door. Mum', choices: [{ id: 'A', text: 'Omar must fix the tap before 4.' }, { id: 'B', text: 'Omar needs to be at home in the afternoon.' }, { id: 'C', text: 'Mum will meet the plumber at 2.' }], answer: 'B', explanation: 'Mum asks Omar to be home between 2 and 4 to open the door.' },
            { id: 'a2b-r1-3', kind: 'choice', skill: 'reading', prompt: 'SWIMMING POOL\nChildren under 8 must swim with an adult.', choices: [{ id: 'A', text: 'Adults cannot swim with young children.' }, { id: 'B', text: 'Young children cannot use the pool.' }, { id: 'C', text: 'Young children need an adult in the water with them.' }], answer: 'C', explanation: 'Under-8s must swim “with an adult”.' },
            { id: 'a2b-r1-4', kind: 'choice', skill: 'reading', prompt: 'CLOTHES SHOP\nYou can change items within 30 days. Please keep your receipt.', choices: [{ id: 'A', text: 'You need your receipt to change something.' }, { id: 'B', text: 'The shop gives a receipt after 30 days.' }, { id: 'C', text: 'You cannot change items in this shop.' }], answer: 'A', explanation: 'Keep the receipt so you can change items within 30 days.' },
            { id: 'a2b-r1-5', kind: 'choice', skill: 'reading', prompt: 'Hi Yara, my train is 20 minutes late. Start dinner without me — I’ll eat when I arrive. Karim', choices: [{ id: 'A', text: 'Karim wants Yara to wait for him before eating.' }, { id: 'B', text: 'Karim is going to miss dinner completely.' }, { id: 'C', text: 'Karim tells Yara to eat before he arrives.' }], answer: 'C', explanation: '“Start dinner without me.”' },
            { id: 'a2b-r1-6', kind: 'choice', skill: 'reading', prompt: 'GYM\nThe changing rooms are being cleaned 1–2 p.m. Please use the ones on the first floor.', choices: [{ id: 'A', text: 'The gym is closed between 1 and 2.' }, { id: 'B', text: 'There are other changing rooms you can use.' }, { id: 'C', text: 'The first-floor changing rooms are being cleaned.' }], answer: 'B', explanation: 'People should use the first-floor changing rooms instead.' },
          ],
        },
        {
          id: 'a2b-r2', section: 'reading', title: 'Part 2',
          instructions: 'Read about three people and their hobbies. For each question, choose A, B or C.',
          texts: [
            { id: 'A', label: 'A — Youssef', body: 'I started taking photos when my grandfather gave me his old camera. Now I use my phone most of the time, because it’s lighter. Every weekend I go to the old town and take pictures of people and buildings. I put the best ones on a website, and last month a magazine bought one of them! I don’t spend much on my hobby, which is good because I’m a student.' },
            { id: 'B', label: 'B — Clara', body: 'My hobby is growing vegetables. I have a small garden behind my house, and in summer I grow tomatoes, beans and salad. It takes a lot of time — I water the plants every evening — but I love eating food that I grew myself. My neighbour taught me everything. This year I want to try growing strawberries with my little daughter.' },
            { id: 'C', label: 'C — Ali', body: 'I play the guitar in a band with three friends from work. We practise on Thursday evenings in a room above a café. We aren’t famous, but sometimes we play at weddings and birthday parties, and people pay us a little. I bought a new guitar last year and it was very expensive. I learnt to play by watching videos online.' },
          ],
          options: [{ id: 'A', text: 'Youssef' }, { id: 'B', text: 'Clara' }, { id: 'C', text: 'Ali' }],
          items: [
            { id: 'a2b-r2-1', kind: 'choice', skill: 'reading', prompt: 'Who learnt their hobby from someone who lives near them?', answer: 'B', explanation: 'Clara’s neighbour taught her everything.' },
            { id: 'a2b-r2-2', kind: 'choice', skill: 'reading', prompt: 'Who taught themselves using the internet?', answer: 'C', explanation: 'Ali learnt by watching videos online.' },
            { id: 'a2b-r2-3', kind: 'choice', skill: 'reading', prompt: 'Who sold something they made to a magazine?', answer: 'A', explanation: 'A magazine bought one of Youssef’s photos.' },
            { id: 'a2b-r2-4', kind: 'choice', skill: 'reading', prompt: 'Who does their hobby with people they work with?', answer: 'C', explanation: 'Ali’s band is with friends from work.' },
            { id: 'a2b-r2-5', kind: 'choice', skill: 'reading', prompt: 'Who wants to share their hobby with a family member?', answer: 'B', explanation: 'Clara wants to grow strawberries with her daughter.' },
            { id: 'a2b-r2-6', kind: 'choice', skill: 'reading', prompt: 'Who spent a lot of money on their hobby?', answer: 'C', explanation: 'Ali’s new guitar was very expensive.' },
            { id: 'a2b-r2-7', kind: 'choice', skill: 'reading', prompt: 'Who first used something that belonged to a relative?', answer: 'A', explanation: 'Youssef started with his grandfather’s old camera.' },
          ],
        },
        {
          id: 'a2b-r3', section: 'reading', title: 'Part 3',
          instructions: 'Read the article about a young runner. For each question, choose the correct answer.',
          texts: [{ id: 'a2b-r3-text', label: 'The girl who runs to school', body: 'Every morning at half past six, fourteen-year-old Hiba Mansour puts on her running shoes and runs eight kilometres to school. “The bus is slow and always full,” she says. “When I run, I arrive earlier and I feel awake in my first lesson.”\n\nHiba’s teachers noticed that she was very fast, and one of them, Mr Aziz, asked her to join the school running club. At first Hiba said no, because the club met after school and she helped at her parents’ shop then. But Mr Aziz changed the club to Saturday mornings so more students could come.\n\nLast spring Hiba ran in her first race in the city. She didn’t win — she finished fourth — but she was happy. “I learnt that I start too fast and get tired at the end,” she says. “Now I’m practising running at the same speed the whole time.”\n\nHiba keeps her school clothes in a bag on her back and changes when she arrives. “My friends think I’m a bit crazy,” she laughs. “But two of them now run with me on Fridays.”' }],
          items: [
            { id: 'a2b-r3-1', kind: 'choice', skill: 'reading', prompt: 'Why does Hiba run to school?', choices: [{ id: 'A', text: 'Her school is very near her home.' }, { id: 'B', text: 'It is quicker than the bus and helps her feel awake.' }, { id: 'C', text: 'Her parents want her to get fit.' }], answer: 'B', explanation: 'The bus is slow and full; running gets her there earlier and awake.' },
            { id: 'a2b-r3-2', kind: 'choice', skill: 'reading', prompt: 'Why didn’t Hiba join the running club at first?', choices: [{ id: 'A', text: 'She worked at her family’s shop after school.' }, { id: 'B', text: 'She didn’t like Mr Aziz.' }, { id: 'C', text: 'The club was only for older students.' }], answer: 'A', explanation: 'The club met after school, when she helped at her parents’ shop.' },
            { id: 'a2b-r3-3', kind: 'choice', skill: 'reading', prompt: 'What did Mr Aziz do?', choices: [{ id: 'A', text: 'He ran with Hiba every morning.' }, { id: 'B', text: 'He moved the club to a different day.' }, { id: 'C', text: 'He gave Hiba new running shoes.' }], answer: 'B', explanation: 'He changed the club to Saturday mornings.' },
            { id: 'a2b-r3-4', kind: 'choice', skill: 'reading', prompt: 'What did Hiba learn from her first race?', choices: [{ id: 'A', text: 'She needs to start the race more slowly.' }, { id: 'B', text: 'She needs to run longer distances.' }, { id: 'C', text: 'She runs best in the morning.' }], answer: 'A', explanation: 'She starts too fast and gets tired at the end.' },
            { id: 'a2b-r3-5', kind: 'choice', skill: 'reading', prompt: 'What do Hiba’s friends do now?', choices: [{ id: 'A', text: 'They laugh at her every day.' }, { id: 'B', text: 'They take the bus with her on Fridays.' }, { id: 'C', text: 'Some of them sometimes run with her.' }], answer: 'C', explanation: 'Two of them run with her on Fridays.' },
          ],
        },
        {
          id: 'a2b-r4', section: 'reading', title: 'Part 4',
          instructions: 'Read the text. Choose the correct word for each gap.',
          texts: [{ id: 'a2b-r4-text', label: 'A café with no waiters', body: 'A new café in the city of Leeds has no waiters. Customers (1) their food on a screen at the table, and a small robot brings it to them. The owner, Daniel Price, got the idea (2) a trip to Japan. “Some people think it is strange,” he says, “but most customers find it (3).” The café is (4) at weekends, and you often have to wait for a table. Daniel says the robots don’t (5) the jobs of people: four cooks work in the kitchen. Next year he wants to (6) a second café near the university.' }],
          items: [
            { id: 'a2b-r4-1', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (1)', choices: [{ id: 'A', text: 'order' }, { id: 'B', text: 'ask' }, { id: 'C', text: 'pay' }], answer: 'A', explanation: 'You order food; “ask” needs “for”.' },
            { id: 'a2b-r4-2', kind: 'choice', skill: 'grammar', prompt: 'Gap (2)', choices: [{ id: 'A', text: 'during' }, { id: 'B', text: 'while' }, { id: 'C', text: 'since' }], answer: 'A', explanation: '“During” comes before a noun (a trip); “while” needs a verb after it.' },
            { id: 'a2b-r4-3', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (3)', choices: [{ id: 'A', text: 'fun' }, { id: 'B', text: 'funny' }, { id: 'C', text: 'happy' }], answer: 'A', explanation: '“Find it fun” = enjoy it. “Funny” means it makes you laugh.' },
            { id: 'a2b-r4-4', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (4)', choices: [{ id: 'A', text: 'full' }, { id: 'B', text: 'busy' }, { id: 'C', text: 'crowd' }], answer: 'B', explanation: 'A busy café has a lot of customers; “crowd” is a noun.' },
            { id: 'a2b-r4-5', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (5)', choices: [{ id: 'A', text: 'take' }, { id: 'B', text: 'steal' }, { id: 'C', text: 'win' }], answer: 'A', explanation: 'Robots “take” people’s jobs.' },
            { id: 'a2b-r4-6', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (6)', choices: [{ id: 'A', text: 'open' }, { id: 'B', text: 'start' }, { id: 'C', text: 'begin' }], answer: 'A', explanation: 'You open a café or a shop.' },
          ],
        },
        {
          id: 'a2b-r5', section: 'reading', title: 'Part 5',
          instructions: 'Read the emails. Write ONE word for each gap.',
          texts: [{ id: 'a2b-r5-text', label: 'Emails', body: 'From: Lina\nHi Sam,\nAre you free (1) Sunday? My cousin is getting married and there is a party in the evening. I’d like you to come (2) you aren’t busy. It will be at a hotel near the beach.\n\nFrom: Sam\nHi Lina,\nThank you (3) inviting me! I’d love to come. What should I wear? I don’t (4) any smart clothes, so I need to go shopping. Can you tell me (5) the party starts? I think I can get there by bus. I’ve never (6) to a Moroccan wedding before!' }],
          items: [
            { id: 'a2b-r5-1', kind: 'gap', skill: 'grammar', prompt: 'Gap (1)', answers: ['on', 'this', 'next'], explanation: 'on + day: “on Sunday” (“this/next Sunday” also works).' },
            { id: 'a2b-r5-2', kind: 'gap', skill: 'grammar', prompt: 'Gap (2)', answers: ['if'], explanation: '“If you aren’t busy” gives a condition.' },
            { id: 'a2b-r5-3', kind: 'gap', skill: 'grammar', prompt: 'Gap (3)', answers: ['for'], explanation: 'thank you for + -ing.' },
            { id: 'a2b-r5-4', kind: 'gap', skill: 'grammar', prompt: 'Gap (4)', answers: ['have'], explanation: '“I don’t have any smart clothes.”' },
            { id: 'a2b-r5-5', kind: 'gap', skill: 'grammar', prompt: 'Gap (5)', answers: ['when'], explanation: '“when the party starts” asks about the time (“what time” would need two words).' },
            { id: 'a2b-r5-6', kind: 'gap', skill: 'grammar', prompt: 'Gap (6)', answers: ['been'], explanation: 'present perfect: “I’ve never been to…”.' },
          ],
        },
      ],
    },
    {
      id: 'writing', title: 'Writing', minutes: 20, weight: 25,
      parts: [
        {
          id: 'a2b-w6', section: 'writing', title: 'Part 6',
          instructions: 'Write an email of 25 words or more.',
          items: [{ id: 'a2b-w6', kind: 'writing', skill: 'writing', prompt: 'You can’t go to your English friend Alex’s football match on Saturday. Write an email to Alex.', points: ['Say sorry.', 'Explain why you can’t go.', 'Suggest another day to meet.'], minWords: 25, marks: 15 }],
        },
        {
          id: 'a2b-w7', section: 'writing', title: 'Part 7',
          instructions: 'Look at the three pictures. Write the story shown in the pictures. Write 35 words or more.',
          texts: [{ id: 'a2b-w7-scenes', label: 'The pictures', body: 'Picture 1: a park · a girl · reading on a bench · her phone next to her\nPicture 2: the girl · walking home · the phone · still on the bench\nPicture 3: an old man · at the girl’s door · holding the phone · the girl happy' }],
          items: [{ id: 'a2b-w7', kind: 'writing', skill: 'writing', prompt: 'Look at the three pictures. Write the story shown in the pictures.', points: ['Write about all three pictures.', 'Use the past tense: say what happened.', 'Say how the girl felt at the end.'], minWords: 35, marks: 20 }],
        },
      ],
    },
    {
      id: 'listening', title: 'Listening', minutes: 25, weight: 25,
      parts: [
        {
          id: 'a2b-l1', section: 'listening', title: 'Part 1', plays: 2,
          instructions: 'For each question, choose the correct answer. You will hear each conversation twice.',
          recordings: [
            { id: 'a2b-l1-1', turns: [{ speaker: 'Man', text: 'What time does the film start?' }, { speaker: 'Woman', text: 'The website said half past seven, but they changed it. It starts at eight now, and it finishes at ten.' }] },
            { id: 'a2b-l1-2', turns: [{ speaker: 'Woman', text: 'How did you come here today? By train?' }, { speaker: 'Man', text: 'Usually I take the train, but there were problems on the line. My brother drove me in his car.' }] },
            { id: 'a2b-l1-3', turns: [{ speaker: 'Man', text: 'Which room is the meeting in? Room four?' }, { speaker: 'Woman', text: 'Room four is too small. We’re in room nine, on the second floor, next to the kitchen.' }] },
            { id: 'a2b-l1-4', turns: [{ speaker: 'Woman', text: 'Do you want a sandwich?' }, { speaker: 'Man', text: 'No, thanks. I had a big breakfast. But I’d like some soup if they have it.' }, { speaker: 'Woman', text: 'They have tomato soup. I’ll get you some.' }] },
            { id: 'a2b-l1-5', turns: [{ speaker: 'Man', text: 'Did you buy the blue sofa in the end?' }, { speaker: 'Woman', text: 'No. The blue one was nice, but it was too big for the room. I bought a grey one. And a yellow cushion to go on it.' }] },
          ],
          items: [
            { id: 'a2b-l1-1', kind: 'choice', skill: 'listening', prompt: 'What time does the film start?', choices: [{ id: 'A', text: '7:30' }, { id: 'B', text: '8:00' }, { id: 'C', text: '10:00' }], answer: 'B', explanation: 'It changed from half past seven to eight. Ten is when it finishes.' },
            { id: 'a2b-l1-2', kind: 'choice', skill: 'listening', prompt: 'How did the man travel today?', choices: [{ id: 'A', text: 'by train' }, { id: 'B', text: 'by bus' }, { id: 'C', text: 'by car' }], answer: 'C', explanation: 'There were problems with the train, so his brother drove him.' },
            { id: 'a2b-l1-3', kind: 'choice', skill: 'listening', prompt: 'Where is the meeting?', choices: [{ id: 'A', text: 'room 4' }, { id: 'B', text: 'room 9' }, { id: 'C', text: 'the kitchen' }], answer: 'B', explanation: 'Room four is too small; the meeting is in room nine.' },
            { id: 'a2b-l1-4', kind: 'choice', skill: 'listening', prompt: 'What will the man have?', choices: [{ id: 'A', text: 'a sandwich' }, { id: 'B', text: 'soup' }, { id: 'C', text: 'breakfast' }], answer: 'B', explanation: 'He doesn’t want a sandwich; she will get him tomato soup.' },
            { id: 'a2b-l1-5', kind: 'choice', skill: 'listening', prompt: 'What colour is the woman’s new sofa?', choices: [{ id: 'A', text: 'blue' }, { id: 'B', text: 'yellow' }, { id: 'C', text: 'grey' }], answer: 'C', explanation: 'The blue one was too big; she bought a grey one. Yellow is the cushion.' },
          ],
        },
        {
          id: 'a2b-l2', section: 'listening', title: 'Part 2', plays: 2,
          instructions: 'You will hear a woman talking about a cooking course. Write one word or a number, or a date or time, in each gap. You will hear the recording twice.',
          recordings: [{ id: 'a2b-l2', turns: [{ speaker: 'Woman', text: 'Hello and welcome. I’m going to tell you about our summer cooking course for young people. The course is for teenagers from thirteen to seventeen years old. It starts on Monday the fourteenth of July and it lasts five days. Every day we start at ten o’clock and finish at three. You learn to make breakfast dishes, salads, bread and, on the last day, a cake. The course costs ninety-five pounds, and that includes all the food. You don’t need to bring anything, but please bring a bottle of water. We are in the community centre on Hill Road — that’s H-I-L-L. To book a place, visit our website or call us before the first of July.' }] }],
          items: [
            { id: 'a2b-l2-1', kind: 'gap', skill: 'listening', prompt: 'Course starts: Monday ______ July', answers: ['14', '14th', 'fourteenth', '14 th'], explanation: '“Monday the fourteenth of July.”' },
            { id: 'a2b-l2-2', kind: 'gap', skill: 'listening', prompt: 'Finishes every day at: ______', answers: ['3', '3:00', '3.00', 'three', 'three o’clock', 'three o\'clock', '3 pm', '3pm', '15:00'], explanation: 'It starts at ten and finishes at three.' },
            { id: 'a2b-l2-3', kind: 'gap', skill: 'listening', prompt: 'On the last day, students make a ______', answers: ['cake'], explanation: '“On the last day, a cake.”' },
            { id: 'a2b-l2-4', kind: 'gap', skill: 'listening', prompt: 'Cost: £ ______', answers: ['95', 'ninety-five', 'ninety five'], explanation: '“Ninety-five pounds.”' },
            { id: 'a2b-l2-5', kind: 'gap', skill: 'listening', prompt: 'Address: ______ Road', answers: ['Hill'], explanation: 'She spells H-I-L-L.' },
          ],
        },
        {
          id: 'a2b-l3', section: 'listening', title: 'Part 3', plays: 2,
          instructions: 'You will hear Adam talking to his friend Maya about his new job. For each question, choose the correct answer. You will hear the conversation twice.',
          recordings: [{ id: 'a2b-l3', turns: [
            { speaker: 'Maya', text: 'Hi Adam! How’s the new job at the hotel?' },
            { speaker: 'Adam', text: 'Good, thanks. I started three weeks ago. I work at the reception desk.' },
            { speaker: 'Maya', text: 'Do you work in the day or at night?' },
            { speaker: 'Adam', text: 'At first I worked nights, which was hard. But now I work from seven in the morning until three.' },
            { speaker: 'Maya', text: 'That’s better. What do you like most about it?' },
            { speaker: 'Adam', text: 'Meeting people from different countries. Yesterday I helped a family from Brazil find a good restaurant.' },
            { speaker: 'Maya', text: 'And is there anything you don’t like?' },
            { speaker: 'Adam', text: 'The uniform! It’s a dark suit and it’s very hot in summer. But the manager is kind, so that’s fine.' },
            { speaker: 'Maya', text: 'How do you get there?' },
            { speaker: 'Adam', text: 'It’s too far to walk, and the buses are early in the morning, so I cycle. It takes about twenty minutes.' },
            { speaker: 'Maya', text: 'Will you stay there long?' },
            { speaker: 'Adam', text: 'For a year, I think. Then I want to study tourism at university.' },
          ] }],
          items: [
            { id: 'a2b-l3-1', kind: 'choice', skill: 'listening', prompt: 'When does Adam work now?', choices: [{ id: 'A', text: 'at night' }, { id: 'B', text: 'in the morning and early afternoon' }, { id: 'C', text: 'in the evening' }], answer: 'B', explanation: 'He worked nights at first; now it is seven until three.' },
            { id: 'a2b-l3-2', kind: 'choice', skill: 'listening', prompt: 'What does Adam like most about his job?', choices: [{ id: 'A', text: 'meeting people from other countries' }, { id: 'B', text: 'his kind manager' }, { id: 'C', text: 'eating in good restaurants' }], answer: 'A', explanation: '“Meeting people from different countries.”' },
            { id: 'a2b-l3-3', kind: 'choice', skill: 'listening', prompt: 'What doesn’t Adam like?', choices: [{ id: 'A', text: 'the manager' }, { id: 'B', text: 'the hours' }, { id: 'C', text: 'his uniform' }], answer: 'C', explanation: 'The dark suit is very hot in summer.' },
            { id: 'a2b-l3-4', kind: 'choice', skill: 'listening', prompt: 'How does Adam get to work?', choices: [{ id: 'A', text: 'He walks.' }, { id: 'B', text: 'He goes by bike.' }, { id: 'C', text: 'He takes a bus.' }], answer: 'B', explanation: 'It is too far to walk and the buses don’t suit him, so he cycles.' },
            { id: 'a2b-l3-5', kind: 'choice', skill: 'listening', prompt: 'What does Adam want to do next?', choices: [{ id: 'A', text: 'become a hotel manager' }, { id: 'B', text: 'work in Brazil' }, { id: 'C', text: 'go to university' }], answer: 'C', explanation: 'After a year he wants to study tourism at university.' },
          ],
        },
        {
          id: 'a2b-l4', section: 'listening', title: 'Part 4', plays: 2,
          instructions: 'For each question, choose the correct answer. You will hear each recording twice.',
          recordings: [
            { id: 'a2b-l4-1', turns: [{ speaker: 'Man', text: 'Hi Sofia, it’s Rami. I’ve got two tickets for the concert on Friday. My friend can’t come now. Would you like to come with me? Call me back tonight.' }] },
            { id: 'a2b-l4-2', turns: [{ speaker: 'Woman', text: 'Good morning, passengers. The train to Manchester is now leaving from platform six, not platform two. Please go to platform six.' }] },
            { id: 'a2b-l4-3', turns: [{ speaker: 'Man', text: 'I didn’t enjoy school much, but I loved art. Now I paint pictures of the sea and sell them at the market every Saturday. It’s not a lot of money, but I’m happy.' }] },
            { id: 'a2b-l4-4', turns: [{ speaker: 'Woman', text: 'Can you help me carry these boxes to my car?' }, { speaker: 'Man', text: 'Sorry, I’ve hurt my back. But I can ask Tom — he’s in the office.' }, { speaker: 'Woman', text: 'Thanks, that would be great.' }] },
            { id: 'a2b-l4-5', turns: [{ speaker: 'Woman', text: 'The hotel was clean and the staff were friendly. Breakfast was good too. But our room was next to the lift, so it was very noisy at night.' }] },
          ],
          items: [
            { id: 'a2b-l4-1', kind: 'choice', skill: 'listening', prompt: 'Why is Rami calling?', choices: [{ id: 'A', text: 'to invite Sofia somewhere' }, { id: 'B', text: 'to buy a ticket' }, { id: 'C', text: 'to say a concert is cancelled' }], answer: 'A', explanation: 'He has a free ticket and asks her to come.' },
            { id: 'a2b-l4-2', kind: 'choice', skill: 'listening', prompt: 'What are passengers told?', choices: [{ id: 'A', text: 'Their train is late.' }, { id: 'B', text: 'Their train leaves from a different platform.' }, { id: 'C', text: 'The ticket office has moved.' }], answer: 'B', explanation: 'The train leaves from platform six, not two.' },
            { id: 'a2b-l4-3', kind: 'choice', skill: 'listening', prompt: 'What does the man do?', choices: [{ id: 'A', text: 'He teaches art at a school.' }, { id: 'B', text: 'He works at the sea.' }, { id: 'C', text: 'He sells his paintings.' }], answer: 'C', explanation: 'He paints the sea and sells the pictures at the market.' },
            { id: 'a2b-l4-4', kind: 'choice', skill: 'listening', prompt: 'What will the man do?', choices: [{ id: 'A', text: 'carry the boxes himself' }, { id: 'B', text: 'ask someone else to help' }, { id: 'C', text: 'drive the woman’s car' }], answer: 'B', explanation: 'He has hurt his back and will ask Tom.' },
            { id: 'a2b-l4-5', kind: 'choice', skill: 'listening', prompt: 'What was the problem with the hotel?', choices: [{ id: 'A', text: 'the noise' }, { id: 'B', text: 'the food' }, { id: 'C', text: 'the staff' }], answer: 'A', explanation: 'Their room was next to the lift, so it was noisy.' },
          ],
        },
        {
          id: 'a2b-l5', section: 'listening', title: 'Part 5', plays: 2,
          instructions: 'You will hear Karim talking to his friend about what his classmates did in the holidays. What did each person do? Choose from A–H. You will not need three of the letters. You will hear the conversation twice.',
          recordings: [{ id: 'a2b-l5', turns: [
            { speaker: 'Friend', text: 'So, what did everyone in your class do in the holidays?' },
            { speaker: 'Karim', text: 'Well, Hamza wanted to go camping, but his tent was broken. So he went to the beach with his cousins every day.' },
            { speaker: 'Friend', text: 'Lucky him! And Noor?' },
            { speaker: 'Karim', text: 'Noor got a job in a café to save money for a new computer.' },
            { speaker: 'Friend', text: 'What about Leila? Did she travel?' },
            { speaker: 'Karim', text: 'No, she stayed here. She took a dance class — salsa, I think.' },
            { speaker: 'Friend', text: 'And Rayan? He loves football.' },
            { speaker: 'Karim', text: 'He does, but he broke his leg in June! So he read lots of books instead.' },
            { speaker: 'Friend', text: 'Poor Rayan. And Sara?' },
            { speaker: 'Karim', text: 'She visited her grandparents in the mountains and learnt to ride a horse.' },
          ] }],
          options: [{ id: 'A', text: 'camping' }, { id: 'B', text: 'beach' }, { id: 'C', text: 'job' }, { id: 'D', text: 'dancing' }, { id: 'E', text: 'football' }, { id: 'F', text: 'reading' }, { id: 'G', text: 'horse riding' }, { id: 'H', text: 'travelling abroad' }],
          items: [
            { id: 'a2b-l5-1', kind: 'choice', skill: 'listening', prompt: 'Hamza', answer: 'B', explanation: 'His tent was broken, so he went to the beach.' },
            { id: 'a2b-l5-2', kind: 'choice', skill: 'listening', prompt: 'Noor', answer: 'C', explanation: 'She got a job in a café.' },
            { id: 'a2b-l5-3', kind: 'choice', skill: 'listening', prompt: 'Leila', answer: 'D', explanation: 'She took a salsa dance class.' },
            { id: 'a2b-l5-4', kind: 'choice', skill: 'listening', prompt: 'Rayan', answer: 'F', explanation: 'He broke his leg, so he read books instead of playing football.' },
            { id: 'a2b-l5-5', kind: 'choice', skill: 'listening', prompt: 'Sara', answer: 'G', explanation: 'She learnt to ride a horse.' },
          ],
        },
      ],
    },
    {
      id: 'speaking', title: 'Speaking', minutes: 10, weight: 25,
      parts: [
        {
          id: 'a2b-s1', section: 'speaking', title: 'Part 1 — Interview',
          instructions: 'Answer the examiner’s questions about yourself. Give reasons and examples.',
          items: [{ id: 'a2b-s1', kind: 'speaking', skill: 'speaking', prompt: 'Tell me about your free time.', questions: ['What do you like doing in your free time?', 'Who do you usually spend your weekends with?', 'Tell me about your favourite shop or market.', 'What did you do on your last birthday?'], prepSeconds: 20, speakSeconds: 120 }],
        },
        {
          id: 'a2b-s2', section: 'speaking', title: 'Part 2 — Discussion',
          instructions: 'Look at the five ideas and talk about them. Say which you like and why. Then answer the follow-up questions.',
          texts: [{ id: 'a2b-s2-ideas', label: 'Ways to learn English', body: '1. watching films in English\n2. taking a class at a school\n3. using an app on your phone\n4. talking to friends from other countries\n5. reading books and magazines' }],
          items: [{ id: 'a2b-s2', kind: 'speaking', skill: 'speaking', prompt: 'Talk about these ways to learn English.', questions: ['Which do you like? Which don’t you like? Why?', 'Which is the best way for a beginner?', 'Do you prefer learning alone or with other people? Why?', 'Tell me about something you learnt recently.'], prepSeconds: 30, speakSeconds: 150 }],
        },
      ],
    },
  ],
};
