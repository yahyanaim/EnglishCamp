import type { ExamPaper } from './types';

/**
 * A1 end-of-programme exam, form 1.
 * Format follows LanguageCert International ESOL A1 Preliminary (written exam: Listening 4 parts / 26 marks,
 * about 20 minutes; Reading 4 parts / 26 marks and Writing 2 parts, 1 hour 20 minutes together; spoken exam
 * 4 parts, about 8–9 minutes). Pictures, maps and plans in the original format are replaced by written options.
 * All texts, recordings and questions are original EnglishCamp material.
 */
export const A1_PAPER: ExamPaper = {
  id: 'a1-form-1',
  level: 'A1',
  version: 2,
  title: 'A1 end-of-programme exam',
  modelledOn: { exam: 'LanguageCert International ESOL A1 Preliminary', formatSource: 'https://languagecert.org/en/language-exams/english/languagecert-international-esol/a1-preliminary-2275' },
  sections: [
    {
      id: 'listening', title: 'Listening', minutes: 20, weight: 25,
      parts: [
        {
          id: 'a1-l1', section: 'listening', title: 'Part 1', plays: 2,
          instructions: 'You will hear seven short recordings. You will hear each recording twice. For each question, choose the correct answer.',
          recordings: [
            { id: 'a1-l1-1', turns: [{ speaker: 'Woman', text: 'Hello, I’m Hana Kato. My friend is in room twenty, but I’m in room twelve.' }] },
            { id: 'a1-l1-2', turns: [{ speaker: 'Man', text: 'The bus to the city centre doesn’t leave from stop fourteen. It leaves from stop four, at a quarter past eight.' }] },
            { id: 'a1-l1-3', turns: [{ speaker: 'Woman', text: 'Can you write down my phone number? It’s oh seven nine, four three two, six one five.' }] },
            { id: 'a1-l1-4', turns: [{ speaker: 'Man', text: 'The bank isn’t next to the park. It’s next to the post office, and it’s opposite the park.' }] },
            { id: 'a1-l1-5', turns: [{ speaker: 'Woman', text: 'The coffee is two pounds fifty. The cake is two pounds, and the sandwich is four pounds.' }] },
            { id: 'a1-l1-6', turns: [{ speaker: 'Man', text: 'My English class was on Monday, but now it’s on Tuesday and Thursday. It’s in the evening, at seven.' }] },
            { id: 'a1-l1-7', turns: [{ speaker: 'Woman', text: 'Our flat is on the third floor. When you come out of the lift, our door is on the left, not the right.' }] },
          ],
          items: [
            { id: 'a1-l1-1', kind: 'choice', skill: 'listening', prompt: 'What is the woman’s room number?', choices: [{ id: 'A', text: 'Room 12' }, { id: 'B', text: 'Room 20' }, { id: 'C', text: 'Room 2' }], answer: 'A', explanation: 'Room twenty is her friend’s room; she is in room twelve.' },
            { id: 'a1-l1-2', kind: 'choice', skill: 'listening', prompt: 'When and where does the bus leave?', choices: [{ id: 'A', text: '8:45, stop 4' }, { id: 'B', text: '8:15, stop 4' }, { id: 'C', text: '8:15, stop 14' }], answer: 'B', explanation: 'Not stop fourteen but stop four, and “a quarter past eight” is 8:15.' },
            { id: 'a1-l1-3', kind: 'choice', skill: 'listening', prompt: 'What is the woman’s phone number?', choices: [{ id: 'A', text: '079 432 615' }, { id: 'B', text: '079 423 615' }, { id: 'C', text: '097 432 651' }], answer: 'A', explanation: 'She says oh seven nine, four three two, six one five.' },
            { id: 'a1-l1-4', kind: 'choice', skill: 'listening', prompt: 'Where is the bank?', choices: [{ id: 'A', text: 'Next to the park, opposite the post office' }, { id: 'B', text: 'Next to the post office, opposite the park' }, { id: 'C', text: 'Opposite the post office, next to the station' }], answer: 'B', explanation: 'The bank is “next to the post office, opposite the park”.' },
            { id: 'a1-l1-5', kind: 'choice', skill: 'listening', prompt: 'How much do the coffee and the sandwich cost?', choices: [{ id: 'A', text: 'Coffee £2.50, sandwich £4' }, { id: 'B', text: 'Coffee £4, sandwich £2.50' }, { id: 'C', text: 'Coffee £2, sandwich £4' }], answer: 'A', explanation: 'The coffee is “two pounds fifty” and the sandwich is “four pounds”. Two pounds is the cake.' },
            { id: 'a1-l1-6', kind: 'choice', skill: 'listening', prompt: 'When is the man’s English class?', choices: [{ id: 'A', text: 'Tuesday and Thursday mornings' }, { id: 'B', text: 'Monday and Thursday evenings' }, { id: 'C', text: 'Tuesday and Thursday evenings' }], answer: 'C', explanation: 'Monday was the old day. Now it is Tuesday and Thursday, in the evening.' },
            { id: 'a1-l1-7', kind: 'choice', skill: 'listening', prompt: 'Where is the flat?', choices: [{ id: 'A', text: 'Third floor, door on the right' }, { id: 'B', text: 'Third floor, door on the left' }, { id: 'C', text: 'First floor, door on the left' }], answer: 'B', explanation: 'Third floor, and the door is “on the left, not the right”.' },
          ],
        },
        {
          id: 'a1-l2', section: 'listening', title: 'Part 2', plays: 2,
          instructions: 'You will hear seven sentences. You will hear each sentence twice. Choose the best reply.',
          recordings: [
            { id: 'a1-l2-1', turns: [{ speaker: 'Man', text: 'Hi! How are you today?' }] },
            { id: 'a1-l2-2', turns: [{ speaker: 'Woman', text: 'Where do you live?' }] },
            { id: 'a1-l2-3', turns: [{ speaker: 'Man', text: 'Would you like a cup of tea?' }] },
            { id: 'a1-l2-4', turns: [{ speaker: 'Woman', text: 'What time is it, please?' }] },
            { id: 'a1-l2-5', turns: [{ speaker: 'Man', text: 'Thank you for your help.' }] },
            { id: 'a1-l2-6', turns: [{ speaker: 'Woman', text: 'Do you have any brothers or sisters?' }] },
            { id: 'a1-l2-7', turns: [{ speaker: 'Man', text: 'Let’s go to the cinema on Saturday.' }] },
          ],
          items: [
            { id: 'a1-l2-1', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'I’m fine, thanks.' }, { id: 'B', text: 'I’m twenty.' }, { id: 'C', text: 'It’s Monday.' }], answer: 'A', explanation: '“How are you?” asks about how you feel.' },
            { id: 'a1-l2-2', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'By bus.' }, { id: 'B', text: 'In Rabat.' }, { id: 'C', text: 'At seven o’clock.' }], answer: 'B', explanation: '“Where” asks for a place.' },
            { id: 'a1-l2-3', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'Yes, please.' }, { id: 'B', text: 'Yes, I do.' }, { id: 'C', text: 'Yes, it is.' }], answer: 'A', explanation: 'We answer an offer (“Would you like…?”) with “Yes, please” or “No, thank you”.' },
            { id: 'a1-l2-4', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'It’s Tuesday.' }, { id: 'B', text: 'It’s half past three.' }, { id: 'C', text: 'It’s very hot.' }], answer: 'B', explanation: 'The question asks for the time.' },
            { id: 'a1-l2-5', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'You’re welcome.' }, { id: 'B', text: 'Nice to meet you.' }, { id: 'C', text: 'See you.' }], answer: 'A', explanation: '“You’re welcome” is the reply to “Thank you”.' },
            { id: 'a1-l2-6', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'Yes, I’m a student.' }, { id: 'B', text: 'Yes, two sisters.' }, { id: 'C', text: 'Yes, I can.' }], answer: 'B', explanation: 'The question is about brothers and sisters.' },
            { id: 'a1-l2-7', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'Good idea!' }, { id: 'B', text: 'I’m sorry to hear that.' }, { id: 'C', text: 'Here you are.' }], answer: 'A', explanation: '“Good idea!” accepts a suggestion.' },
          ],
        },
        {
          id: 'a1-l3', section: 'listening', title: 'Part 3', plays: 2,
          instructions: 'You will hear six short conversations. You will hear each conversation twice. For each question, choose the correct answer.',
          recordings: [
            { id: 'a1-l3-1', turns: [{ speaker: 'Man', text: 'Is this your bag?' }, { speaker: 'Woman', text: 'No, my bag is black. This one is blue. I think it’s Ali’s bag.' }] },
            { id: 'a1-l3-2', turns: [{ speaker: 'Woman', text: 'What do you want for lunch? Fish?' }, { speaker: 'Man', text: 'No, I don’t like fish. Can I have chicken and rice, please?' }] },
            { id: 'a1-l3-3', turns: [{ speaker: 'Man', text: 'How do you go to work?' }, { speaker: 'Woman', text: 'I don’t have a car, and the bus is slow. I go by bike every day.' }] },
            { id: 'a1-l3-4', turns: [{ speaker: 'Woman', text: 'When is your birthday?' }, { speaker: 'Man', text: 'My sister’s birthday is in March. Mine is in May — the fourteenth of May.' }] },
            { id: 'a1-l3-5', turns: [{ speaker: 'Man', text: 'Is the supermarket open now?' }, { speaker: 'Woman', text: 'Yes. It opens at eight in the morning and closes at ten at night.' }] },
            { id: 'a1-l3-6', turns: [{ speaker: 'Woman', text: 'What’s the weather like today?' }, { speaker: 'Man', text: 'It’s cold and it’s raining. Take your coat.' }] },
          ],
          items: [
            { id: 'a1-l3-1', kind: 'choice', skill: 'listening', prompt: 'What colour is the woman’s bag?', choices: [{ id: 'A', text: 'Blue' }, { id: 'B', text: 'Black' }, { id: 'C', text: 'Brown' }], answer: 'B', explanation: '“My bag is black.” The blue bag is Ali’s.' },
            { id: 'a1-l3-2', kind: 'choice', skill: 'listening', prompt: 'What does the man want for lunch?', choices: [{ id: 'A', text: 'Fish' }, { id: 'B', text: 'Chicken and rice' }, { id: 'C', text: 'Fish and rice' }], answer: 'B', explanation: 'He doesn’t like fish and asks for chicken and rice.' },
            { id: 'a1-l3-3', kind: 'choice', skill: 'listening', prompt: 'How does the woman go to work?', choices: [{ id: 'A', text: 'By car' }, { id: 'B', text: 'By bus' }, { id: 'C', text: 'By bike' }], answer: 'C', explanation: 'She has no car, the bus is slow, so she goes by bike.' },
            { id: 'a1-l3-4', kind: 'choice', skill: 'listening', prompt: 'When is the man’s birthday?', choices: [{ id: 'A', text: '4 May' }, { id: 'B', text: '14 May' }, { id: 'C', text: '14 March' }], answer: 'B', explanation: 'March is his sister’s birthday. His is “the fourteenth of May”.' },
            { id: 'a1-l3-5', kind: 'choice', skill: 'listening', prompt: 'When does the supermarket close?', choices: [{ id: 'A', text: 'At 8 p.m.' }, { id: 'B', text: 'At 10 a.m.' }, { id: 'C', text: 'At 10 p.m.' }], answer: 'C', explanation: 'It “closes at ten at night”.' },
            { id: 'a1-l3-6', kind: 'choice', skill: 'listening', prompt: 'What is the weather like?', choices: [{ id: 'A', text: 'Cold and rainy' }, { id: 'B', text: 'Hot and sunny' }, { id: 'C', text: 'Cold and sunny' }], answer: 'A', explanation: '“It’s cold and it’s raining.”' },
          ],
        },
        {
          id: 'a1-l4', section: 'listening', title: 'Part 4', plays: 2,
          instructions: 'You will hear a man phoning a sports centre. You will hear the conversation twice. Complete the sports centre’s form. Write one or two words or a number for each answer.',
          recordings: [{
            id: 'a1-l4', turns: [
              { speaker: 'Woman', text: 'Good morning, City Sports Centre. How can I help you?' },
              { speaker: 'Man', text: 'Hello. I want to join the swimming class, please.' },
              { speaker: 'Woman', text: 'Of course. What’s your name?' },
              { speaker: 'Man', text: 'Omar Benali. B-E-N-A-L-I.' },
              { speaker: 'Woman', text: 'Thank you. And how old are you, Omar?' },
              { speaker: 'Man', text: 'I’m twenty-six.' },
              { speaker: 'Woman', text: 'We have a class on Monday evening and a class on Saturday morning. Which one do you want?' },
              { speaker: 'Man', text: 'Monday is difficult for me. Saturday morning, please.' },
              { speaker: 'Woman', text: 'OK. The Saturday class starts at nine o’clock and finishes at ten. It costs thirty pounds a month.' },
              { speaker: 'Man', text: 'Thirty pounds. That’s fine. Can I pay by card?' },
              { speaker: 'Woman', text: 'Yes, you can pay by card at the desk. And what’s your phone number?' },
              { speaker: 'Man', text: 'It’s oh six six one, two five eight, three oh four.' },
              { speaker: 'Woman', text: 'Thank you, Omar. See you on Saturday.' },
            ],
          }],
          items: [
            { id: 'a1-l4-1', kind: 'gap', skill: 'listening', prompt: 'Family name: ______', answers: ['Benali'], explanation: 'He spells B-E-N-A-L-I.' },
            { id: 'a1-l4-2', kind: 'gap', skill: 'listening', prompt: 'Age: ______', answers: ['26', 'twenty-six', 'twenty six', '26 years old'], explanation: '“I’m twenty-six.”' },
            { id: 'a1-l4-3', kind: 'gap', skill: 'listening', prompt: 'Class (day): ______', answers: ['Saturday', 'Saturday morning', 'Sat', 'on Saturday'], explanation: 'Monday is difficult, so he chooses Saturday morning.' },
            { id: 'a1-l4-4', kind: 'gap', skill: 'listening', prompt: 'Class starts at: ______', answers: ['9', '9:00', '9.00', '09:00', 'nine', 'nine o’clock', 'nine o\'clock', '9 o’clock', '9 o\'clock', '9 am', '9am', '9 a.m.', '9:00 am'], explanation: 'It starts at nine and finishes at ten.' },
            { id: 'a1-l4-5', kind: 'gap', skill: 'listening', prompt: 'Price a month: £ ______', answers: ['30', '£30', 'thirty', '30 pounds', 'thirty pounds'], explanation: '“Thirty pounds a month.”' },
            { id: 'a1-l4-6', kind: 'gap', skill: 'listening', prompt: 'Phone number: ______', answers: ['0661 258 304', '0661258304', '0661-258-304', '0661 258304', '06 61 25 83 04'], explanation: 'Oh six six one, two five eight, three oh four.' },
          ],
        },
      ],
    },
    {
      id: 'reading', title: 'Reading', minutes: 50, weight: 25,
      parts: [
        {
          id: 'a1-r1', section: 'reading', title: 'Part 1',
          instructions: 'Read the six short texts. Choose the word or words that complete each text.',
          items: [
            { id: 'a1-r1-1', kind: 'choice', skill: 'vocabulary', prompt: 'NOTICE — Please ______ quiet. Students are studying.', choices: [{ id: 'A', text: 'be' }, { id: 'B', text: 'do' }, { id: 'C', text: 'go' }], answer: 'A', explanation: '“Please be quiet” is the fixed request.' },
            { id: 'a1-r1-2', kind: 'choice', skill: 'grammar', prompt: 'Hi Sam, I’m at the shop. Do you want ______ milk? Lina', choices: [{ id: 'A', text: 'a' }, { id: 'B', text: 'some' }, { id: 'C', text: 'many' }], answer: 'B', explanation: 'Milk is uncountable, so we say “some milk”.' },
            { id: 'a1-r1-3', kind: 'choice', skill: 'vocabulary', prompt: 'CAFÉ — Open every day ______ Sunday.', choices: [{ id: 'A', text: 'except' }, { id: 'B', text: 'with' }, { id: 'C', text: 'and' }], answer: 'A', explanation: '“Every day except Sunday” means it is closed on Sunday.' },
            { id: 'a1-r1-4', kind: 'choice', skill: 'grammar', prompt: 'Dear Mr Hill, My son ______ ill today, so he can’t come to school. Mrs Alaoui', choices: [{ id: 'A', text: 'are' }, { id: 'B', text: 'is' }, { id: 'C', text: 'be' }], answer: 'B', explanation: '“My son” is he, so the verb is “is”.' },
            { id: 'a1-r1-5', kind: 'choice', skill: 'vocabulary', prompt: 'TRAIN STATION — Tickets: please buy your ticket ______ you get on the train.', choices: [{ id: 'A', text: 'after' }, { id: 'B', text: 'before' }, { id: 'C', text: 'under' }], answer: 'B', explanation: 'You buy the ticket first: “before” you get on.' },
            { id: 'a1-r1-6', kind: 'choice', skill: 'grammar', prompt: 'Hi Nora! Meet me ______ the library at 4 o’clock. Tom', choices: [{ id: 'A', text: 'at' }, { id: 'B', text: 'on' }, { id: 'C', text: 'to' }], answer: 'A', explanation: 'We meet someone “at” a place.' },
          ],
        },
        {
          id: 'a1-r2', section: 'reading', title: 'Part 2',
          instructions: 'Read the email. Choose the best word (A–F) for each gap. There is one extra word that you do not need.',
          texts: [{ id: 'a1-r2-text', label: 'Email', body: 'Hi Maria,\n\nI’m in London with my family. We are at a small (1) near the river. Our room is nice and very clean. Every morning we have (2) in the hotel café. Today we are going to visit a big (3) with old paintings. My brother wants to go on the London Eye, but the (4) are expensive! The weather is good, but it is a bit (5) in the evening.\n\nSee you next week,\nYasmine' }],
          options: [{ id: 'A', text: 'breakfast' }, { id: 'B', text: 'cold' }, { id: 'C', text: 'hotel' }, { id: 'D', text: 'museum' }, { id: 'E', text: 'tickets' }, { id: 'F', text: 'kitchen' }],
          items: [
            { id: 'a1-r2-1', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (1)', answer: 'C', explanation: 'They stay at a small hotel; the next sentence talks about their room.' },
            { id: 'a1-r2-2', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (2)', answer: 'A', explanation: 'You have breakfast in the morning.' },
            { id: 'a1-r2-3', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (3)', answer: 'D', explanation: 'A museum has old paintings.' },
            { id: 'a1-r2-4', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (4)', answer: 'E', explanation: 'Tickets for the London Eye are expensive.' },
            { id: 'a1-r2-5', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (5)', answer: 'B', explanation: 'The weather is good, but cold in the evening. “Kitchen” is the extra word.' },
          ],
        },
        {
          id: 'a1-r3', section: 'reading', title: 'Part 3',
          instructions: 'Read the four texts (A–D) about a dentist. Answer the questions: choose A, B, C or D.',
          texts: [
            { id: 'A', label: 'A — Notice', body: 'SMILE DENTAL CENTRE\nOpen Monday to Friday, 8.30 a.m. – 6 p.m.\nSaturday, 9 a.m. – 1 p.m.\nNew patients: please bring your ID card.' },
            { id: 'B', label: 'B — Appointment card', body: 'Patient: Karim Haddad\nDentist: Dr Sara Lane\nDay: Wednesday 10 June\nTime: 4.15 p.m.\nPlease arrive ten minutes early.' },
            { id: 'C', label: 'C — Text message', body: 'Hi Karim, it’s Mum. Don’t forget the dentist on Wednesday! I can’t drive you. Take bus number 7 — it stops in front of the centre.' },
            { id: 'D', label: 'D — Email', body: 'Dear Mr Haddad, Dr Lane is not at work next week. Can you come on Thursday 11 June at the same time? Please call us on 020 555 0182. Thank you, Reception.' },
          ],
          options: [{ id: 'A', text: 'Text A' }, { id: 'B', text: 'Text B' }, { id: 'C', text: 'Text C' }, { id: 'D', text: 'Text D' }],
          items: [
            { id: 'a1-r3-1', kind: 'choice', skill: 'reading', prompt: 'Which text tells Karim how to get to the dentist?', answer: 'C', explanation: 'His mum tells him to take bus number 7.' },
            { id: 'a1-r3-2', kind: 'choice', skill: 'reading', prompt: 'Which text says the centre is open on Saturday morning?', answer: 'A', explanation: 'The notice gives Saturday hours, 9 a.m. – 1 p.m.' },
            { id: 'a1-r3-3', kind: 'choice', skill: 'reading', prompt: 'Which text asks Karim to change the day?', answer: 'D', explanation: 'Reception asks if he can come on Thursday instead.' },
            { id: 'a1-r3-4', kind: 'choice', skill: 'reading', prompt: 'Which text gives the dentist’s first name?', answer: 'B', explanation: 'Only the card gives her first name: “Dr Sara Lane”. Text D says “Dr Lane”.' },
            { id: 'a1-r3-5', kind: 'choice', skill: 'reading', prompt: 'Which text says that new patients need an ID card?', answer: 'A', explanation: '“New patients: please bring your ID card.”' },
            { id: 'a1-r3-6', kind: 'choice', skill: 'reading', prompt: 'Which text gives a phone number?', answer: 'D', explanation: 'The email asks him to call 020 555 0182.' },
            { id: 'a1-r3-7', kind: 'choice', skill: 'reading', prompt: 'Which text tells Karim to come before his time?', answer: 'B', explanation: '“Please arrive ten minutes early.”' },
          ],
        },
        {
          id: 'a1-r4', section: 'reading', title: 'Part 4',
          instructions: 'Read the nine notices (A–I) and the eight sentences. Which notice has the same meaning as each sentence? There is one notice that you do not need.',
          texts: [
            { id: 'A', body: 'NO PARKING IN FRONT OF THE GATE' },
            { id: 'B', body: 'LIFT OUT OF ORDER — PLEASE USE THE STAIRS' },
            { id: 'C', body: 'SWIMMING POOL CLOSED FOR CLEANING TODAY' },
            { id: 'D', body: 'CHILDREN UNDER 5 TRAVEL FREE' },
            { id: 'E', body: 'PLEASE TURN OFF YOUR PHONE IN THE CINEMA' },
            { id: 'F', body: 'SALE — ALL SHOES HALF PRICE' },
            { id: 'G', body: 'DO NOT FEED THE ANIMALS' },
            { id: 'H', body: 'LIBRARY BOOKS: RETURN WITHIN 2 WEEKS' },
            { id: 'I', body: 'WET PAINT — DO NOT TOUCH' },
          ],
          options: [{ id: 'A', text: 'A' }, { id: 'B', text: 'B' }, { id: 'C', text: 'C' }, { id: 'D', text: 'D' }, { id: 'E', text: 'E' }, { id: 'F', text: 'F' }, { id: 'G', text: 'G' }, { id: 'H', text: 'H' }, { id: 'I', text: 'I' }],
          items: [
            { id: 'a1-r4-1', kind: 'choice', skill: 'reading', prompt: 'You can’t swim here today.', answer: 'C', explanation: 'The pool is closed today.' },
            { id: 'a1-r4-2', kind: 'choice', skill: 'reading', prompt: 'Small children don’t need a ticket.', answer: 'D', explanation: 'Children under 5 travel free.' },
            { id: 'a1-r4-3', kind: 'choice', skill: 'reading', prompt: 'You can’t use the lift.', answer: 'B', explanation: 'The lift is out of order, so you use the stairs.' },
            { id: 'a1-r4-4', kind: 'choice', skill: 'reading', prompt: 'Your phone must be off when you watch a film.', answer: 'E', explanation: 'Turn off your phone in the cinema.' },
            { id: 'a1-r4-5', kind: 'choice', skill: 'reading', prompt: 'Don’t give food to the animals.', answer: 'G', explanation: '“Do not feed” means do not give food.' },
            { id: 'a1-r4-6', kind: 'choice', skill: 'reading', prompt: 'Shoes are cheaper this week.', answer: 'F', explanation: 'All shoes are half price.' },
            { id: 'a1-r4-7', kind: 'choice', skill: 'reading', prompt: 'Don’t leave your car here.', answer: 'A', explanation: 'No parking in front of the gate.' },
            { id: 'a1-r4-8', kind: 'choice', skill: 'reading', prompt: 'Bring your books back in fourteen days.', answer: 'H', explanation: 'Two weeks is fourteen days. Notice I is not needed.' },
          ],
        },
      ],
    },
    {
      id: 'writing', title: 'Writing', minutes: 30, weight: 25,
      parts: [
        {
          id: 'a1-w1', section: 'writing', title: 'Part 1',
          instructions: 'Write four sentences about your home (about 30 words). Answer the four questions.',
          items: [{ id: 'a1-w1', kind: 'writing', skill: 'writing', prompt: 'Write about your home.', points: ['Where is your home?', 'How many rooms are there?', 'Who lives with you?', 'What is your favourite room?'], minWords: 20, maxWords: 40, marks: 12 }],
        },
        {
          id: 'a1-w2', section: 'writing', title: 'Part 2',
          instructions: 'Write a short message to a friend (20–30 words).',
          items: [{ id: 'a1-w2', kind: 'writing', skill: 'writing', prompt: 'Your friend Adam wants to visit you on Sunday. Write a message to Adam. Tell him:', points: ['what time he can come', 'what you can do together'], minWords: 20, maxWords: 35, marks: 12 }],
        },
      ],
    },
    {
      id: 'speaking', title: 'Speaking', minutes: 9, weight: 25,
      parts: [
        {
          id: 'a1-s1', section: 'speaking', title: 'Part 1 — About you',
          instructions: 'Answer the questions. Speak about each question.',
          items: [{ id: 'a1-s1', kind: 'speaking', skill: 'speaking', prompt: 'Tell me about yourself.', questions: ['What is your name?', 'Where are you from?', 'What do you do?', 'What do you like doing at the weekend?'], prepSeconds: 15, speakSeconds: 90 }],
        },
        {
          id: 'a1-s2', section: 'speaking', title: 'Part 2 — Situations',
          instructions: 'Read each situation. Say what you say in English.',
          items: [{ id: 'a1-s2', kind: 'speaking', skill: 'speaking', prompt: 'What do you say in these situations?', questions: ['You are in a café. Ask for a drink.', 'You don’t understand your teacher. Ask her to repeat.', 'You meet a new neighbour. Say hello and say your name.'], prepSeconds: 20, speakSeconds: 60 }],
        },
        {
          id: 'a1-s3', section: 'speaking', title: 'Part 3 — Information',
          instructions: 'Look at the poster and answer the questions.',
          texts: [{ id: 'a1-s3-poster', label: 'Poster', body: 'CITY MARKET\nEvery Friday, 7 a.m. – 2 p.m.\nFruit, vegetables, bread, clothes\nPlace: Main Square\nCar park: £2' }],
          items: [{ id: 'a1-s3', kind: 'speaking', skill: 'speaking', prompt: 'Answer the questions about the City Market.', questions: ['When is the market?', 'What can you buy there?', 'Where is it?', 'How much is the car park?'], prepSeconds: 20, speakSeconds: 60 }],
        },
        {
          id: 'a1-s4', section: 'speaking', title: 'Part 4 — Talk',
          instructions: 'Talk about the topic. Use the questions to help you.',
          items: [{ id: 'a1-s4', kind: 'speaking', skill: 'speaking', prompt: 'Talk about your favourite food.', questions: ['What is it?', 'When do you eat it?', 'Who makes it?', 'Why do you like it?'], prepSeconds: 30, speakSeconds: 90 }],
        },
      ],
    },
  ],
};
