import type { ExamPaper } from './types';

/**
 * A1 end-of-programme exam, form 2 (Form B). Same format, timing and difficulty as form 1, new content,
 * so a learner who retakes the exam meets a different paper.
 * Format follows LanguageCert International ESOL A1 Preliminary. All material is original EnglishCamp writing.
 */
export const A1_PAPER_B: ExamPaper = {
  id: 'a1-form-2',
  level: 'A1',
  version: 1,
  title: 'A1 end-of-programme exam',
  modelledOn: { exam: 'LanguageCert International ESOL A1 Preliminary', formatSource: 'https://languagecert.org/en/language-exams/english/languagecert-international-esol/a1-preliminary-2275' },
  sections: [
    {
      id: 'listening', title: 'Listening', minutes: 20, weight: 25,
      parts: [
        {
          id: 'a1b-l1', section: 'listening', title: 'Part 1', plays: 2,
          instructions: 'You will hear seven short recordings. You will hear each recording twice. For each question, choose the correct answer.',
          recordings: [
            { id: 'a1b-l1-1', turns: [{ speaker: 'Man', text: 'Hi, I’m Leo. I’m not eighteen, I’m nineteen. My brother is eighteen.' }] },
            { id: 'a1b-l1-2', turns: [{ speaker: 'Woman', text: 'The museum opens at ten o’clock, not nine. And it closes at five in the afternoon.' }] },
            { id: 'a1b-l1-3', turns: [{ speaker: 'Man', text: 'My email is sam dot green at mail dot com. Green, G-R-E-E-N.' }] },
            { id: 'a1b-l1-4', turns: [{ speaker: 'Woman', text: 'The pharmacy is between the bakery and the bank. It isn’t near the school.' }] },
            { id: 'a1b-l1-5', turns: [{ speaker: 'Man', text: 'The red T-shirt is eight pounds. The blue one is twelve pounds, and the shoes are twenty.' }] },
            { id: 'a1b-l1-6', turns: [{ speaker: 'Woman', text: 'I usually play tennis on Wednesday, but this week I’m playing on Friday afternoon.' }] },
            { id: 'a1b-l1-7', turns: [{ speaker: 'Man', text: 'The toilets are downstairs, next to the lift. The café is upstairs.' }] },
          ],
          items: [
            { id: 'a1b-l1-1', kind: 'choice', skill: 'listening', prompt: 'How old is Leo?', choices: [{ id: 'A', text: '18' }, { id: 'B', text: '19' }, { id: 'C', text: '9' }], answer: 'B', explanation: 'He is nineteen; eighteen is his brother.' },
            { id: 'a1b-l1-2', kind: 'choice', skill: 'listening', prompt: 'When is the museum open?', choices: [{ id: 'A', text: '9:00 – 5:00' }, { id: 'B', text: '10:00 – 5:00' }, { id: 'C', text: '10:00 – 7:00' }], answer: 'B', explanation: 'It opens at ten, “not nine”, and closes at five.' },
            { id: 'a1b-l1-3', kind: 'choice', skill: 'listening', prompt: 'What is the man’s email?', choices: [{ id: 'A', text: 'sam.green@mail.com' }, { id: 'B', text: 'sam.grean@mail.com' }, { id: 'C', text: 'green.sam@mail.com' }], answer: 'A', explanation: 'He says “sam dot green at mail dot com” and spells G-R-E-E-N.' },
            { id: 'a1b-l1-4', kind: 'choice', skill: 'listening', prompt: 'Where is the pharmacy?', choices: [{ id: 'A', text: 'Next to the school' }, { id: 'B', text: 'Between the bank and the school' }, { id: 'C', text: 'Between the bakery and the bank' }], answer: 'C', explanation: 'It is between the bakery and the bank, not near the school.' },
            { id: 'a1b-l1-5', kind: 'choice', skill: 'listening', prompt: 'How much is the blue T-shirt?', choices: [{ id: 'A', text: '£8' }, { id: 'B', text: '£12' }, { id: 'C', text: '£20' }], answer: 'B', explanation: 'The red one is £8, the blue one is £12 and the shoes are £20.' },
            { id: 'a1b-l1-6', kind: 'choice', skill: 'listening', prompt: 'When is the woman playing tennis this week?', choices: [{ id: 'A', text: 'Wednesday afternoon' }, { id: 'B', text: 'Friday morning' }, { id: 'C', text: 'Friday afternoon' }], answer: 'C', explanation: 'Wednesday is usual; this week it is Friday afternoon.' },
            { id: 'a1b-l1-7', kind: 'choice', skill: 'listening', prompt: 'Where are the toilets?', choices: [{ id: 'A', text: 'Downstairs, next to the lift' }, { id: 'B', text: 'Upstairs, next to the café' }, { id: 'C', text: 'Downstairs, next to the café' }], answer: 'A', explanation: 'The toilets are downstairs next to the lift; the café is upstairs.' },
          ],
        },
        {
          id: 'a1b-l2', section: 'listening', title: 'Part 2', plays: 2,
          instructions: 'You will hear seven sentences. You will hear each sentence twice. Choose the best reply.',
          recordings: [
            { id: 'a1b-l2-1', turns: [{ speaker: 'Woman', text: 'What’s your name?' }] },
            { id: 'a1b-l2-2', turns: [{ speaker: 'Man', text: 'How old are you?' }] },
            { id: 'a1b-l2-3', turns: [{ speaker: 'Woman', text: 'Can I open the window?' }] },
            { id: 'a1b-l2-4', turns: [{ speaker: 'Man', text: 'Sorry, I’m late.' }] },
            { id: 'a1b-l2-5', turns: [{ speaker: 'Woman', text: 'What do you do?' }] },
            { id: 'a1b-l2-6', turns: [{ speaker: 'Man', text: 'Have a nice weekend!' }] },
            { id: 'a1b-l2-7', turns: [{ speaker: 'Woman', text: 'How much is this bag?' }] },
          ],
          items: [
            { id: 'a1b-l2-1', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'I’m from Fez.' }, { id: 'B', text: 'It’s Amina.' }, { id: 'C', text: 'I’m very well.' }], answer: 'B', explanation: 'The question asks for a name.' },
            { id: 'a1b-l2-2', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'I’m twenty-two.' }, { id: 'B', text: 'I’m fine.' }, { id: 'C', text: 'Two years.' }], answer: 'A', explanation: 'We give our age with “I’m …”.' },
            { id: 'a1b-l2-3', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'Yes, of course.' }, { id: 'B', text: 'Yes, I am.' }, { id: 'C', text: 'It’s open.' }], answer: 'A', explanation: '“Yes, of course” says yes to a request.' },
            { id: 'a1b-l2-4', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'That’s OK.' }, { id: 'B', text: 'Thank you.' }, { id: 'C', text: 'Me too.' }], answer: 'A', explanation: 'We answer an apology with “That’s OK” or “No problem”.' },
            { id: 'a1b-l2-5', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'I’m reading.' }, { id: 'B', text: 'I’m a nurse.' }, { id: 'C', text: 'I do it every day.' }], answer: 'B', explanation: '“What do you do?” asks about your job.' },
            { id: 'a1b-l2-6', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'Yes, I have.' }, { id: 'B', text: 'Thanks, you too!' }, { id: 'C', text: 'It’s Saturday.' }], answer: 'B', explanation: 'We answer a good wish with “Thanks, you too!”.' },
            { id: 'a1b-l2-7', kind: 'choice', skill: 'listening', prompt: 'Choose the best reply.', choices: [{ id: 'A', text: 'It’s brown.' }, { id: 'B', text: 'It’s fifteen pounds.' }, { id: 'C', text: 'It’s very big.' }], answer: 'B', explanation: '“How much” asks for the price.' },
          ],
        },
        {
          id: 'a1b-l3', section: 'listening', title: 'Part 3', plays: 2,
          instructions: 'You will hear six short conversations. You will hear each conversation twice. For each question, choose the correct answer.',
          recordings: [
            { id: 'a1b-l3-1', turns: [{ speaker: 'Woman', text: 'Where are my keys? Are they on the table?' }, { speaker: 'Man', text: 'No, they aren’t. They’re in your coat, in the pocket.' }] },
            { id: 'a1b-l3-2', turns: [{ speaker: 'Man', text: 'What do you drink in the morning? Coffee?' }, { speaker: 'Woman', text: 'Not coffee. I have a glass of orange juice and then tea.' }] },
            { id: 'a1b-l3-3', turns: [{ speaker: 'Woman', text: 'What’s your sister’s job?' }, { speaker: 'Man', text: 'She was a teacher, but now she works in a hospital. She’s a doctor.' }] },
            { id: 'a1b-l3-4', turns: [{ speaker: 'Man', text: 'Is the party on Friday?' }, { speaker: 'Woman', text: 'No, Friday is the football match. The party is on Saturday, at eight.' }] },
            { id: 'a1b-l3-5', turns: [{ speaker: 'Woman', text: 'How many students are in your class?' }, { speaker: 'Man', text: 'There are fifteen. Eight boys and seven girls.' }] },
            { id: 'a1b-l3-6', turns: [{ speaker: 'Man', text: 'What’s your favourite animal?' }, { speaker: 'Woman', text: 'I like cats, but my favourite is the horse.' }] },
          ],
          items: [
            { id: 'a1b-l3-1', kind: 'choice', skill: 'listening', prompt: 'Where are the keys?', choices: [{ id: 'A', text: 'On the table' }, { id: 'B', text: 'In the coat' }, { id: 'C', text: 'In the bag' }], answer: 'B', explanation: '“They’re in your coat, in the pocket.”' },
            { id: 'a1b-l3-2', kind: 'choice', skill: 'listening', prompt: 'What does the woman drink first in the morning?', choices: [{ id: 'A', text: 'Coffee' }, { id: 'B', text: 'Tea' }, { id: 'C', text: 'Orange juice' }], answer: 'C', explanation: 'She has orange juice and “then” tea.' },
            { id: 'a1b-l3-3', kind: 'choice', skill: 'listening', prompt: 'What is the man’s sister’s job now?', choices: [{ id: 'A', text: 'Teacher' }, { id: 'B', text: 'Doctor' }, { id: 'C', text: 'Nurse' }], answer: 'B', explanation: 'She was a teacher; now she is a doctor.' },
            { id: 'a1b-l3-4', kind: 'choice', skill: 'listening', prompt: 'When is the party?', choices: [{ id: 'A', text: 'Friday at eight' }, { id: 'B', text: 'Saturday at eight' }, { id: 'C', text: 'Saturday at six' }], answer: 'B', explanation: 'Friday is the match; the party is on Saturday at eight.' },
            { id: 'a1b-l3-5', kind: 'choice', skill: 'listening', prompt: 'How many students are in the class?', choices: [{ id: 'A', text: '7' }, { id: 'B', text: '8' }, { id: 'C', text: '15' }], answer: 'C', explanation: 'Fifteen: eight boys and seven girls.' },
            { id: 'a1b-l3-6', kind: 'choice', skill: 'listening', prompt: 'What is the woman’s favourite animal?', choices: [{ id: 'A', text: 'The cat' }, { id: 'B', text: 'The horse' }, { id: 'C', text: 'The dog' }], answer: 'B', explanation: 'She likes cats, but her favourite is the horse.' },
          ],
        },
        {
          id: 'a1b-l4', section: 'listening', title: 'Part 4', plays: 2,
          instructions: 'You will hear a woman phoning a language school. You will hear the conversation twice. Complete the school’s form. Write one or two words or a number for each answer.',
          recordings: [{
            id: 'a1b-l4', turns: [
              { speaker: 'Man', text: 'Hello, Star Language School. Can I help you?' },
              { speaker: 'Woman', text: 'Yes, please. I want to learn Spanish.' },
              { speaker: 'Man', text: 'Great. What’s your name, please?' },
              { speaker: 'Woman', text: 'Salma Idrissi. That’s I-D-R-I-S-S-I.' },
              { speaker: 'Man', text: 'Thank you. And where do you live, Salma?' },
              { speaker: 'Woman', text: 'In Tangier.' },
              { speaker: 'Man', text: 'We have Spanish classes in the morning and in the evening. Which is better for you?' },
              { speaker: 'Woman', text: 'I work in the morning, so the evening, please.' },
              { speaker: 'Man', text: 'The evening class is on Monday and Wednesday, from six to half past seven. It’s forty pounds a month.' },
              { speaker: 'Woman', text: 'Forty pounds, OK. Do I need a book?' },
              { speaker: 'Man', text: 'Yes, the book is ten pounds. You can buy it here. Can I have your phone number?' },
              { speaker: 'Woman', text: 'Yes, it’s oh six seven seven, one nine four, five two three.' },
              { speaker: 'Man', text: 'Thank you, Salma. See you on Monday.' },
            ],
          }],
          items: [
            { id: 'a1b-l4-1', kind: 'gap', skill: 'listening', prompt: 'Family name: ______', answers: ['Idrissi'], explanation: 'She spells I-D-R-I-S-S-I.' },
            { id: 'a1b-l4-2', kind: 'gap', skill: 'listening', prompt: 'City: ______', answers: ['Tangier', 'Tanger', 'Tangiers'], explanation: '“In Tangier.”' },
            { id: 'a1b-l4-3', kind: 'gap', skill: 'listening', prompt: 'Language: ______', answers: ['Spanish'], explanation: '“I want to learn Spanish.”' },
            { id: 'a1b-l4-4', kind: 'gap', skill: 'listening', prompt: 'Class days: Monday and ______', answers: ['Wednesday', 'Wed', 'Weds'], explanation: 'The evening class is on Monday and Wednesday.' },
            { id: 'a1b-l4-5', kind: 'gap', skill: 'listening', prompt: 'Price of the book: £ ______', answers: ['10', '£10', 'ten', '10 pounds', 'ten pounds'], explanation: 'The class is £40 a month; the book is £10.' },
            { id: 'a1b-l4-6', kind: 'gap', skill: 'listening', prompt: 'Phone number: ______', answers: ['0677 194 523', '0677194523', '0677-194-523', '0677 194523', '06 77 19 45 23'], explanation: 'Oh six seven seven, one nine four, five two three.' },
          ],
        },
      ],
    },
    {
      id: 'reading', title: 'Reading', minutes: 50, weight: 25,
      parts: [
        {
          id: 'a1b-r1', section: 'reading', title: 'Part 1',
          instructions: 'Read the six short texts. Choose the word or words that complete each text.',
          items: [
            { id: 'a1b-r1-1', kind: 'choice', skill: 'vocabulary', prompt: 'SHOP — Please ______ your bags here.', choices: [{ id: 'A', text: 'leave' }, { id: 'B', text: 'make' }, { id: 'C', text: 'say' }], answer: 'A', explanation: 'You “leave” your bags in a place.' },
            { id: 'a1b-r1-2', kind: 'choice', skill: 'grammar', prompt: 'Hi Rita, there ______ two pizzas in the fridge for dinner. Dad', choices: [{ id: 'A', text: 'is' }, { id: 'B', text: 'are' }, { id: 'C', text: 'be' }], answer: 'B', explanation: '“Two pizzas” is plural: there are.' },
            { id: 'a1b-r1-3', kind: 'choice', skill: 'vocabulary', prompt: 'SCHOOL — Classes start ______ 8.30 a.m.', choices: [{ id: 'A', text: 'in' }, { id: 'B', text: 'on' }, { id: 'C', text: 'at' }], answer: 'C', explanation: 'We use “at” with a clock time.' },
            { id: 'a1b-r1-4', kind: 'choice', skill: 'grammar', prompt: 'Ben — I ______ at the gym. Back at 7. Kate', choices: [{ id: 'A', text: 'am' }, { id: 'B', text: 'is' }, { id: 'C', text: 'are' }], answer: 'A', explanation: 'With “I” the verb is “am”.' },
            { id: 'a1b-r1-5', kind: 'choice', skill: 'vocabulary', prompt: 'RESTAURANT — Table for four? Please ______ the waiter.', choices: [{ id: 'A', text: 'listen' }, { id: 'B', text: 'ask' }, { id: 'C', text: 'look' }], answer: 'B', explanation: 'You “ask” someone for something.' },
            { id: 'a1b-r1-6', kind: 'choice', skill: 'grammar', prompt: 'Hi Jo! ______ you free on Sunday? Let’s go to the beach. Mia', choices: [{ id: 'A', text: 'Do' }, { id: 'B', text: 'Is' }, { id: 'C', text: 'Are' }], answer: 'C', explanation: 'Questions with “free” use the verb be: “Are you free?”.' },
          ],
        },
        {
          id: 'a1b-r2', section: 'reading', title: 'Part 2',
          instructions: 'Read the message. Choose the best word (A–F) for each gap. There is one extra word that you do not need.',
          texts: [{ id: 'a1b-r2-text', label: 'Message', body: 'Hi Lucas,\n\nThis is my new (1) in Casablanca. It is on the fifth floor and it has a small (2) with plants. The living room is big and there is a new (3) where I watch films. My (4) is near my home, so I walk to work every day. On Saturdays I go to the (5) next to the sea to buy fish.\n\nCome and visit!\nNadia' }],
          options: [{ id: 'A', text: 'market' }, { id: 'B', text: 'flat' }, { id: 'C', text: 'office' }, { id: 'D', text: 'balcony' }, { id: 'E', text: 'television' }, { id: 'F', text: 'airport' }],
          items: [
            { id: 'a1b-r2-1', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (1)', answer: 'B', explanation: 'A flat is on the fifth floor and has rooms.' },
            { id: 'a1b-r2-2', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (2)', answer: 'D', explanation: 'A balcony is outside a flat and can have plants.' },
            { id: 'a1b-r2-3', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (3)', answer: 'E', explanation: 'You watch films on a television.' },
            { id: 'a1b-r2-4', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (4)', answer: 'C', explanation: 'Her office is where she works.' },
            { id: 'a1b-r2-5', kind: 'choice', skill: 'vocabulary', prompt: 'Gap (5)', answer: 'A', explanation: 'You buy fish at a market. “Airport” is the extra word.' },
          ],
        },
        {
          id: 'a1b-r3', section: 'reading', title: 'Part 3',
          instructions: 'Read the four texts (A–D) about a cooking class. Answer the questions: choose A, B, C or D.',
          texts: [
            { id: 'A', label: 'A — Poster', body: 'EASY COOKING FOR BEGINNERS\nEvery Tuesday, 6 p.m. – 8 p.m.\nGreen Street Community Centre, Room 3\n£15 a class. Bring an apron.' },
            { id: 'B', label: 'B — Text message', body: 'Hi Lina, it’s Rachid. I can’t come to the cooking class tonight. I’m ill. Can you tell the teacher? Thanks!' },
            { id: 'C', label: 'C — Email', body: 'Dear students, next week the class is not in Room 3. It is in the big kitchen on the ground floor. We are making soup and bread. Chef Paula' },
            { id: 'D', label: 'D — Note', body: 'Lina — Mum’s birthday is on Saturday. Can you make the cake? You can use my car to go to the shop. Keys are on the table. Sami' },
          ],
          options: [{ id: 'A', text: 'Text A' }, { id: 'B', text: 'Text B' }, { id: 'C', text: 'Text C' }, { id: 'D', text: 'Text D' }],
          items: [
            { id: 'a1b-r3-1', kind: 'choice', skill: 'reading', prompt: 'Which text says what the students will cook?', answer: 'C', explanation: 'Chef Paula says they are making soup and bread.' },
            { id: 'a1b-r3-2', kind: 'choice', skill: 'reading', prompt: 'Which text gives the price of a class?', answer: 'A', explanation: 'The poster says £15 a class.' },
            { id: 'a1b-r3-3', kind: 'choice', skill: 'reading', prompt: 'Which text is from someone who is sick?', answer: 'B', explanation: 'Rachid says “I’m ill”.' },
            { id: 'a1b-r3-4', kind: 'choice', skill: 'reading', prompt: 'Which text asks Lina to cook something for a family party?', answer: 'D', explanation: 'Sami asks her to make the cake for Mum’s birthday.' },
            { id: 'a1b-r3-5', kind: 'choice', skill: 'reading', prompt: 'Which text says the class is in a new place next week?', answer: 'C', explanation: 'It moves from Room 3 to the big kitchen.' },
            { id: 'a1b-r3-6', kind: 'choice', skill: 'reading', prompt: 'Which text tells students what to bring?', answer: 'A', explanation: '“Bring an apron.”' },
            { id: 'a1b-r3-7', kind: 'choice', skill: 'reading', prompt: 'Which text tells Lina where something is?', answer: 'D', explanation: '“Keys are on the table.”' },
          ],
        },
        {
          id: 'a1b-r4', section: 'reading', title: 'Part 4',
          instructions: 'Read the nine notices (A–I) and the eight sentences. Which notice has the same meaning as each sentence? There is one notice that you do not need.',
          texts: [
            { id: 'A', body: 'NO SMOKING IN THIS BUILDING' },
            { id: 'B', body: 'SHOP CLOSED ON SUNDAYS' },
            { id: 'C', body: 'PLEASE WAIT HERE FOR A TABLE' },
            { id: 'D', body: 'DOGS MUST STAY ON A LEAD' },
            { id: 'E', body: 'TICKETS FOR STUDENTS: £3' },
            { id: 'F', body: 'THIS DOOR IS ALARMED — EMERGENCY EXIT ONLY' },
            { id: 'G', body: 'FREE WI-FI — ASK FOR THE PASSWORD' },
            { id: 'H', body: 'PLEASE TAKE OFF YOUR SHOES' },
            { id: 'I', body: 'BREAKFAST SERVED 7–10 A.M.' },
          ],
          options: [{ id: 'A', text: 'A' }, { id: 'B', text: 'B' }, { id: 'C', text: 'C' }, { id: 'D', text: 'D' }, { id: 'E', text: 'E' }, { id: 'F', text: 'F' }, { id: 'G', text: 'G' }, { id: 'H', text: 'H' }, { id: 'I', text: 'I' }],
          items: [
            { id: 'a1b-r4-1', kind: 'choice', skill: 'reading', prompt: 'You can’t buy anything here on Sunday.', answer: 'B', explanation: 'The shop is closed on Sundays.' },
            { id: 'a1b-r4-2', kind: 'choice', skill: 'reading', prompt: 'You can use the internet here without paying.', answer: 'G', explanation: 'Free Wi-Fi.' },
            { id: 'a1b-r4-3', kind: 'choice', skill: 'reading', prompt: 'Don’t walk inside with your shoes on.', answer: 'H', explanation: 'Please take off your shoes.' },
            { id: 'a1b-r4-4', kind: 'choice', skill: 'reading', prompt: 'Use this door only when there is a fire.', answer: 'F', explanation: 'Emergency exit only.' },
            { id: 'a1b-r4-5', kind: 'choice', skill: 'reading', prompt: 'A student ticket is cheap.', answer: 'E', explanation: 'Tickets for students are £3.' },
            { id: 'a1b-r4-6', kind: 'choice', skill: 'reading', prompt: 'Don’t sit down at a table; someone will help you.', answer: 'C', explanation: 'Please wait here for a table.' },
            { id: 'a1b-r4-7', kind: 'choice', skill: 'reading', prompt: 'You can’t have a cigarette inside.', answer: 'A', explanation: 'No smoking in this building.' },
            { id: 'a1b-r4-8', kind: 'choice', skill: 'reading', prompt: 'Your dog can’t run free here.', answer: 'D', explanation: 'Dogs must stay on a lead. Notice I is not needed.' },
          ],
        },
      ],
    },
    {
      id: 'writing', title: 'Writing', minutes: 30, weight: 25,
      parts: [
        {
          id: 'a1b-w1', section: 'writing', title: 'Part 1',
          instructions: 'Write four sentences about your day (about 30 words). Answer the four questions.',
          items: [{ id: 'a1b-w1', kind: 'writing', skill: 'writing', prompt: 'Write about your day.', points: ['What time do you get up?', 'What do you have for breakfast?', 'What do you do in the afternoon?', 'What do you do in the evening?'], minWords: 20, maxWords: 40, marks: 12 }],
        },
        {
          id: 'a1b-w2', section: 'writing', title: 'Part 2',
          instructions: 'Write a short email to a friend (20–30 words).',
          items: [{ id: 'a1b-w2', kind: 'writing', skill: 'writing', prompt: 'You have a new bike. Write an email to your friend Sara. Tell her:', points: ['what your bike is like', 'where you want to go with it'], minWords: 20, maxWords: 35, marks: 12 }],
        },
      ],
    },
    {
      id: 'speaking', title: 'Speaking', minutes: 9, weight: 25,
      parts: [
        {
          id: 'a1b-s1', section: 'speaking', title: 'Part 1 — About you',
          instructions: 'Answer the questions. Speak about each question.',
          items: [{ id: 'a1b-s1', kind: 'speaking', skill: 'speaking', prompt: 'Tell me about yourself.', questions: ['What is your name and how do you spell it?', 'Where do you live?', 'Who is in your family?', 'What is your favourite day of the week?'], prepSeconds: 15, speakSeconds: 90 }],
        },
        {
          id: 'a1b-s2', section: 'speaking', title: 'Part 2 — Situations',
          instructions: 'Read each situation. Say what you say in English.',
          items: [{ id: 'a1b-s2', kind: 'speaking', skill: 'speaking', prompt: 'What do you say in these situations?', questions: ['You are in a shop. Ask the price of a jacket.', 'You are lost. Ask where the station is.', 'It is your friend’s birthday. Say something to your friend.'], prepSeconds: 20, speakSeconds: 60 }],
        },
        {
          id: 'a1b-s3', section: 'speaking', title: 'Part 3 — Information',
          instructions: 'Look at the timetable and answer the questions.',
          texts: [{ id: 'a1b-s3-poster', label: 'Timetable', body: 'SPORTS CLUB\nYoga: Monday, 6 p.m.\nFootball: Wednesday, 5 p.m.\nSwimming: Saturday, 10 a.m.\nPrice: £5 a class' }],
          items: [{ id: 'a1b-s3', kind: 'speaking', skill: 'speaking', prompt: 'Answer the questions about the Sports Club.', questions: ['When is yoga?', 'What sport is on Wednesday?', 'What time is swimming?', 'How much is one class?'], prepSeconds: 20, speakSeconds: 60 }],
        },
        {
          id: 'a1b-s4', section: 'speaking', title: 'Part 4 — Talk',
          instructions: 'Talk about the topic. Use the questions to help you.',
          items: [{ id: 'a1b-s4', kind: 'speaking', skill: 'speaking', prompt: 'Talk about your best friend.', questions: ['What is his or her name?', 'How old is he or she?', 'What do you do together?', 'Why do you like him or her?'], prepSeconds: 30, speakSeconds: 90 }],
        },
      ],
    },
  ],
};
