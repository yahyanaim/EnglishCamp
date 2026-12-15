import type { CheatItem } from './grammar-cheat-sheet';
import type { GrammarLesson } from './grammar-reference-more';

/**
 * A1–B1 Grammar Reference lessons added to the curriculum in December 2026 (approved by Yahia on 2026-12-15 as
 * part of the A1–B1 content plan). Their points come from the British Council / EAQUALS Core Inventory and fill
 * the gaps the existing A1–B1 lessons left. Original EnglishCamp explanations and examples, in the same format
 * as the other Grammar Reference lessons. Each one carries `review: true` until the owner approves it in
 * Admin › Content; learners do not see it before then.
 */
const part = (title: string, formation: string, examples: string[], notes?: string[]): CheatItem => ({ title, formation, examples: examples.map(en => ({ en })), ...(notes ? { notes } : {}) });
const lesson = (id: string, level: 'A1' | 'A2' | 'B1', title: string, intro: string, content: CheatItem[], practice?: GrammarLesson['practice']): GrammarLesson =>
  ({ id, level, title, intro, content, ...(practice ? { practice } : {}), review: true });

export const GRAMMAR_CORE_NEW: GrammarLesson[] = [
  // ---------- A1 ----------
  lesson('id-like', 'A1', 'I’d like and would you like…?', 'I’d like is the polite way to ask for something in a café, a shop or a hotel. Would you like…? is how we offer something to another person.', [
    part('Asking for something', 'I’d like (= I would like) + a / an / some + noun.', ['I’d like a coffee, please.', 'We’d like a table for two.'], ['I want is correct but can sound rude to a waiter or a shop assistant. Use I’d like.']),
    part('Wanting to do something', 'I’d like + to + base verb.', ['I’d like to book a room for Friday.', 'She’d like to see the menu.']),
    part('Offering', 'Would you like + noun / to + verb? Answer: Yes, please. / No, thank you.', ['Would you like some tea? — Yes, please.', 'Would you like to sit down? — No, thank you. I’m fine.'], ['Do not answer Yes, I like. Say Yes, please or Yes, I would.']),
  ], { label: 'Useful phrases', href: '/useful-phrases' }),
  lesson('imperatives-a1', 'A1', 'Imperatives: open, turn left, don’t worry', 'The imperative gives instructions, directions and advice. It uses the base form of the verb, with no subject.', [
    part('Positive', 'Base verb + the rest of the sentence. No you at the start.', ['Turn left at the bank.', 'Open your books at page ten.']),
    part('Negative', 'Don’t (do not) + base verb.', ['Don’t forget your keys.', 'Don’t worry. Everything is fine.']),
    part('Polite and friendly', 'Add please, or use Let’s + verb for a suggestion that includes you.', ['Please sit down.', 'Let’s go to the beach on Sunday.'], ['Not: You go straight on. In directions, start with the verb: Go straight on.']),
  ]),
  lesson('like-love-hate-ing', 'A1', 'Like, love and hate + -ing', 'To talk about hobbies and free time, put the -ing form of a verb after like, love, enjoy and hate.', [
    part('Verb + -ing', 'like / love / enjoy / don’t like / hate + verb-ing.', ['I love cooking for my family.', 'She doesn’t like getting up early.']),
    part('Spelling of -ing', 'Most verbs add -ing. Final -e goes: make → making. A short verb ending consonant-vowel-consonant doubles the last letter: swim → swimming.', ['He enjoys swimming in the sea.', 'They hate waiting for the bus.']),
    part('Questions and short answers', 'Do you like + verb-ing? — Yes, I do. / No, I don’t.', ['Do you like reading? — Yes, I do.', 'Does your brother like playing football? — No, he doesn’t.'], ['Like + noun is fine too: I like music. I like tea.']),
  ]),
  lesson('was-were', 'A1', 'Was and were', 'Was and were are the past forms of be. Use them to say where people were and what things were like at a time in the past.', [
    part('Affirmative', 'I / he / she / it was · you / we / they were.', ['I was at home yesterday.', 'The shops were closed on Sunday.']),
    part('Negative', 'wasn’t (was not) · weren’t (were not).', ['The film wasn’t very good.', 'We weren’t at school last Friday.']),
    part('Questions and short answers', 'Was / Were + subject …? — Yes, I was. / No, they weren’t.', ['Were you tired after the trip? — Yes, I was.', 'Was it cold in Ifrane? — Yes, it was very cold.'], ['Not: I were. With I, he, she and it, always use was.']),
  ], { label: 'Past tense practice', href: '/past-tense-practice' }),
  // ---------- A2 ----------
  lesson('past-questions', 'A2', 'Questions in the past: did you…?', 'To ask about the past, use did + subject + the base form of the verb. The main verb does not change to the past form.', [
    part('Yes / no questions', 'Did + subject + base verb? — Yes, I did. / No, I didn’t.', ['Did you watch the match last night? — Yes, I did.', 'Did she call you? — No, she didn’t.']),
    part('Wh- questions', 'Question word + did + subject + base verb?', ['Where did you go on holiday?', 'What time did the train leave?'], ['Not: Where did you went? After did, use the base verb: go, leave, see.']),
    part('Questions about the subject', 'When who or what is the subject, there is no did: who / what + past verb?', ['Who called you this morning?', 'What happened at the party?']),
    part('Questions with was / were', 'With be, put was / were before the subject. Do not use did.', ['Where were you at eight o’clock?', 'Was the hotel expensive?']),
  ], { label: 'Questions practice', href: '/question-practice' }),
  lesson('present-perfect-experience', 'A2', 'Present perfect for experiences: ever and never', 'Use the present perfect to talk about experiences in your life when the exact time is not important.', [
    part('Form', 'have / has + past participle. Contractions: I’ve, she’s, I haven’t, he hasn’t.', ['I’ve visited Marrakech three times.', 'She’s never eaten sushi.']),
    part('Ever and never', 'Have you ever + past participle? Never = not at any time.', ['Have you ever been to Spain? — Yes, I have.', 'He has never flown in a plane.'], ['Never already means not: I have never seen it (not I haven’t never seen it).']),
    part('Been and gone', 'Been to = went and came back. Gone to = went and is still there.', ['I’ve been to Tangier. It was beautiful.', 'Sami isn’t here. He’s gone to the bank.']),
    part('Then give details in the past simple', 'Present perfect for the experience, past simple for when and how it happened.', ['I’ve climbed Toubkal. I climbed it in 2023 with my cousins.', 'Have you ever lost your phone? — Yes. I lost it on the bus last year.'], ['With a finished time (yesterday, in 2020, last week) use the past simple: I saw her yesterday.']),
  ]),
  lesson('zero-first-conditional', 'A2', 'Zero and first conditional', 'Conditionals connect a condition (if…) with its result. The zero conditional is for things that are always true; the first conditional is for a real possibility in the future.', [
    part('Zero conditional', 'If + present simple, present simple. If here means when or every time.', ['If you heat ice, it melts.', 'If I drink coffee at night, I can’t sleep.']),
    part('First conditional', 'If + present simple, will / won’t + base verb.', ['If it rains tomorrow, we’ll stay at home.', 'If you don’t hurry, you’ll miss the bus.'], ['Not: If it will rain. After if, use the present simple, even for the future.']),
    part('Changing the order', 'The result can come first. Then there is no comma.', ['We’ll stay at home if it rains.', 'I’ll call you if I have time.']),
    part('Unless', 'Unless = if not.', ['You won’t pass unless you study.', 'Unless the bus is late, I’ll be there at nine.']),
  ], { label: 'Conditionals practice', href: '/conditionals-and-wishes' }),
  lesson('phrasal-verbs-everyday', 'A2', 'Everyday phrasal verbs', 'A phrasal verb is a verb with a small word such as up, on, off or for. Together they often have a new meaning, so learn them as one piece.', [
    part('Daily routine', 'get up, wake up, put on, take off, turn on, turn off.', ['I wake up at seven, but I get up at half past.', 'Take off your shoes, please.']),
    part('Looking and finding', 'look for (try to find), look after (take care of), find out (learn information).', ['I’m looking for my glasses.', 'Can you look after my cat this weekend?']),
    part('Where the object goes', 'With many phrasal verbs, a noun can go before or after the small word; a pronoun (it, them) goes before it.', ['Turn on the light. / Turn the light on.', 'Turn it on. (not Turn on it.)'], ['Look for and look after never separate: I’m looking for it.']),
  ]),
  lesson('prepositions-of-movement', 'A2', 'Prepositions of movement', 'Prepositions of movement say where someone or something goes. They are very common in directions and stories.', [
    part('Into and out of', 'Into = from outside to inside. Out of = from inside to outside.', ['She walked into the shop.', 'He got out of the taxi.']),
    part('Across, along and through', 'Across = from one side to the other. Along = following a line. Through = from one end to the other of something with sides.', ['Walk across the bridge.', 'We drove through the tunnel and along the coast.']),
    part('Up, down, past and towards', 'Up and down for height, past = go next to and continue, towards = in the direction of.', ['Go past the mosque and turn right.', 'The children ran towards the beach.'], ['Use to for a destination: I went to the market (not I went at the market).']),
  ], { label: 'Prepositions guide', href: '/prepositions' }),
  lesson('articles-countable', 'A2', 'A, some and the with countable and uncountable nouns', 'The article you choose depends on whether the noun is countable or uncountable, and on whether the listener already knows which thing you mean.', [
    part('A / an and some', 'a / an + singular countable noun · some + plural noun or uncountable noun.', ['I bought a melon and some apples.', 'Can I have some water, please?'], ['Not: a water, a bread, an information. Say some water, a loaf of bread, some information.']),
    part('The for something known', 'Use the when the listener knows which one: it was mentioned before or there is only one.', ['I bought a melon and some apples. The melon was very sweet.', 'Can you close the door, please?']),
    part('No article for things in general', 'Plural or uncountable nouns with a general meaning take no article.', ['Cats are clean animals.', 'Water is important for life.'], ['Not: The life is beautiful. Speaking in general, say Life is beautiful.']),
  ]),
  // ---------- B1 ----------
  lesson('perfect-or-past', 'B1', 'Present perfect or past simple?', 'Both tenses talk about the past. The past simple places an action at a finished time; the present perfect connects the past with now.', [
    part('Finished time: past simple', 'Use the past simple with yesterday, last week, in 2019, ago, when I was a child.', ['I met Hamid two years ago.', 'We moved to Rabat in 2020.']),
    part('Connected to now: present perfect', 'Use the present perfect for results now, experiences and unfinished time (today, this week).', ['I’ve lost my keys. I can’t open the door.', 'She’s written three emails this morning.'], ['Not: I have seen him yesterday. With a finished time, use the past simple.']),
    part('Recent news with just, already and yet', 'just = a short time ago · already = sooner than expected · yet = in questions and negatives.', ['The film has just started.', 'Have you finished your report yet? — No, not yet.']),
    part('Changing tense in a conversation', 'Open with the present perfect, then give details in the past simple.', ['Have you seen the new museum? — Yes, I went last weekend. It was amazing.', 'I’ve broken my phone. I dropped it on the stairs.']),
  ], { label: 'Tenses quiz', href: '/tenses-quiz' }),
  lesson('predictions-modals', 'B1', 'Predictions: will, might, may and probably', 'When we talk about the future we show how sure we are. Will is very sure; might and may are less sure; probably and definitely change the strength of will.', [
    part('Very sure', 'will / won’t + base verb; definitely makes it stronger.', ['Prices will go up next year.', 'She definitely won’t forget your birthday.']),
    part('Quite sure', 'will probably + verb · probably won’t + verb.', ['It will probably rain this afternoon.', 'They probably won’t arrive before ten.'], ['Word order: will probably (positive) but probably won’t (negative).']),
    part('Not sure', 'might / may (not) + base verb.', ['I might go to the concert, but I’m not sure.', 'The shop may not be open on Friday.']),
    part('Asking about chances', 'Do you think + will…? / Is it likely to + verb?', ['Do you think it will snow tonight?', 'Is the team likely to win the cup?']),
  ]),
  lesson('present-deduction', 'B1', 'Must, can’t and might: guessing about now', 'Use modal verbs to make logical guesses about the present from the information you have.', [
    part('Must: almost sure it is true', 'must + base verb (or must be + -ing).', ['The lights are on. They must be at home.', 'You’ve worked all day. You must be tired.']),
    part('Can’t: almost sure it is not true', 'can’t + base verb.', ['That can’t be Leila. She’s in London this week.', 'He can’t be hungry. He has just eaten.'], ['For this meaning, the opposite of must is can’t, not mustn’t.']),
    part('Might, may, could: possible', 'might / may / could + base verb.', ['Rachid isn’t answering. He might be asleep.', 'This bag could be Nora’s. Ask her.']),
  ]),
  lesson('reported-speech-intro', 'B1', 'Reported speech: first steps', 'Reported speech tells someone what another person said, without quoting the exact words. After a past reporting verb the tense usually moves one step back.', [
    part('Said and told', 'say (that) + clause · tell + person + (that) + clause.', ['Amina said (that) she was busy.', 'He told me (that) the bus was late.'], ['Tell needs a person: He told me… (not He told that…). Say has no person: He said that…']),
    part('Tense changes', 'present simple → past simple · present continuous → past continuous · will → would · can → could.', ['“I work in a bank.” → She said she worked in a bank.', '“I’ll help you.” → He said he would help me.']),
    part('Pronouns and time words', 'Change I, my, here, today, tomorrow to fit the new situation.', ['“I’ll call you tomorrow.” → She said she would call me the next day.', '“We live here.” → They said they lived there.']),
    part('Requests and orders', 'ask / tell + person + (not) to + base verb.', ['“Please wait.” → She asked me to wait.', '“Don’t be late.” → He told us not to be late.']),
  ], { label: 'Indirect speech practice', href: '/reported-speech' }),
  lesson('tag-questions', 'B1', 'Question tags: isn’t it? don’t you?', 'A question tag is a short question at the end of a sentence. We use it to check information or to invite the other person to agree.', [
    part('Positive sentence, negative tag', 'Positive sentence + negative auxiliary + pronoun?', ['It’s cold today, isn’t it?', 'You live near the station, don’t you?']),
    part('Negative sentence, positive tag', 'Negative sentence + positive auxiliary + pronoun?', ['You aren’t from Fes, are you?', 'She didn’t call, did she?']),
    part('Choosing the auxiliary', 'Repeat the auxiliary or be. With no auxiliary, use do / does / did. I am → aren’t I?', ['They’ve finished, haven’t they?', 'I’m late, aren’t I?'], ['Falling intonation = you expect agreement. Rising intonation = a real question.']),
  ], { label: 'Questions guide', href: '/question-formation' }),
  lesson('phrasal-verbs-b1', 'B1', 'Phrasal verbs for everyday life', 'At B1 you meet phrasal verbs with three words and verbs whose meaning cannot be guessed from the parts. Learn each one with an example of your own.', [
    part('Plans and time', 'put off (postpone), call off (cancel), turn up (arrive), run out of (have none left).', ['They put off the meeting until Monday.', 'We’ve run out of milk. Can you buy some?']),
    part('People and relationships', 'get on with (have a good relationship), look up to (admire), fall out with (stop being friends), bring up (raise a child).', ['I get on well with my colleagues.', 'She was brought up by her grandparents in Essaouira.']),
    part('Three-word verbs', 'Verb + two particles + object. The words never separate.', ['I’m looking forward to the holidays.', 'He came up with a great idea.'], ['In look forward to, to is a preposition: I’m looking forward to seeing you.']),
    part('Formal or informal?', 'Phrasal verbs are common in speech and emails to friends. Formal writing often uses one verb instead.', ['find out → discover', 'put off → postpone']),
  ]),
  lesson('will-going-to-predictions', 'B1', 'Will or going to for predictions', 'Both forms make predictions. Going to is for a prediction based on something we can see now; will is for an opinion or belief about the future.', [
    part('Going to: evidence now', 'be going to + base verb, when something in the present shows the result.', ['Look at those clouds. It’s going to rain.', 'Watch out! That glass is going to fall.']),
    part('Will: opinion and belief', 'will + base verb, often after I think, I’m sure, probably.', ['I think Morocco will win the match.', 'I’m sure you’ll enjoy the trip.']),
    part('Decisions and plans are different', 'Will for a decision at the moment of speaking; going to for a plan made before.', ['The phone is ringing. I’ll answer it.', 'I’m going to study medicine next year. I decided last month.'], ['Not: Look at the sky! It will rain. With evidence you can see, use going to.']),
  ], { label: 'Future tenses', href: '/future-tenses' }),
];
