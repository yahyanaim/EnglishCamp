import type { WritingPrompt } from "./writing";
import { task } from "./writing-task";

/**
 * Phase 3, batch 2: A2 writing tasks in the A2 Key style (spec section 6). Emails and notes of 25–40 words with three
 * points to include, and two short descriptions. Original tasks and model answers, each with notes on why the model
 * works. Drafts: hidden until the owner approves them in Admin › Content.
 */
const a2 = (p: Parameters<typeof task>[0] & { why: string[] }): WritingPrompt => ({ ...task(p), modelWhy: p.why });

export const WRITING_A2_BATCH: WritingPrompt[] = [
  a2({ id: "a2-note-party", cefr: "A2", levelId: "band4-5", type: "email", title: "Note: invite a classmate to a party", titleAr: "رسالة: دعوة زميل إلى حفلة",
    instructions: "You are having a birthday party. Write a note to a classmate. Invite them, say when and where the party is, and say what they can bring.",
    instructionsAr: "ستقيم حفلة عيد ميلاد. اكتب رسالة قصيرة لزميل في القسم: ادعُه، وقل متى وأين الحفلة، وماذا يمكنه أن يُحضر معه.",
    hints: ["Start with Hi … and invite: Would you like to come to …?", "Use on + day and at + time", "Say where: at my house, in …", "Say what to bring: You can bring …"],
    hintsAr: ["ابدأ بـ Hi … ثم ادعُه: Would you like to come to …?", "استعمل on مع اليوم وat مع الساعة", "قل أين: at my house، in …", "قل ماذا يُحضر معه: You can bring …"],
    words: [25, 40], tags: ["note", "invitation", "party"],
    model: "Hi Leila, would you like to come to my birthday party? It’s on Saturday at seven in the evening at my house in Maarif. You can bring some music or a cake. See you!",
    why: ["It answers the three points in order: the invitation, when and where, and what to bring.", "It uses on Saturday and at seven: on for days, at for times.", "It is friendly and short, like a real note to a classmate."] }),
  a2({ id: "a2-email-sorry", cefr: "A2", levelId: "band4-5", type: "email", title: "Email: sorry I missed your party", titleAr: "بريد: آسف لأنني غبت عن حفلتك",
    instructions: "You did not go to your friend’s party last night. Write an email to your friend. Say sorry, explain why you did not come and suggest another day to meet.",
    instructionsAr: "لم تذهب إلى حفلة صديقك ليلة أمس. اكتب له بريداً: اعتذر، واشرح لماذا لم تأتِ، واقترح يوماً آخر للقاء.",
    hints: ["Say sorry: I’m really sorry I didn’t come …", "Explain in the past simple: I was ill, I had to …", "Suggest: Can we meet on …? / Let’s …", "End warmly: Talk soon"],
    hintsAr: ["اعتذر: I’m really sorry I didn’t come …", "اشرح بالماضي البسيط: I was ill، I had to …", "اقترح: Can we meet on …? / Let’s …", "اختم بلطف: Talk soon"],
    words: [25, 40], tags: ["email", "apologising", "past simple"],
    model: "Dear Sami, I’m really sorry I didn’t come to your party last night. I was ill and I stayed in bed all day. Can we meet on Friday for a coffee? Talk soon, Hamza",
    why: ["It says sorry at the start, so the reader knows the reason for the email.", "The reason is in the past simple: I was ill, I stayed in bed.", "It ends with a clear suggestion and a question: Can we meet on Friday?"] }),
  a2({ id: "a2-message-study", cefr: "A2", levelId: "band4-5", type: "email", title: "Message: let’s study together", titleAr: "رسالة: لنراجع معاً",
    instructions: "You have an English test next week. Write a message to a classmate. Suggest studying together, say where and when, and say what you can practise.",
    instructionsAr: "لديك امتحان في الإنجليزية الأسبوع القادم. اكتب رسالة لزميل: اقترح أن تراجعا معاً، وقل أين ومتى، وماذا يمكنكما أن تتدربا عليه.",
    hints: ["Suggest: Shall we study together? / Why don’t we …?", "Say where and when: at the library on Wednesday", "Use can: We can practise …", "Ask for an answer: Is that OK for you?"],
    hintsAr: ["اقترح: Shall we study together? / Why don’t we …?", "قل أين ومتى: at the library on Wednesday", "استعمل can: We can practise …", "اطلب رداً: Is that OK for you?"],
    words: [25, 40], tags: ["message", "suggestions", "school"],
    model: "Hi Nour, shall we study together for the English test? We can meet at the library on Wednesday after class. We can practise the past simple and new words. Is that OK for you?",
    why: ["Shall we … ? is a polite way to suggest something.", "It gives a place and a time in one sentence: at the library on Wednesday after class.", "It uses can for what you will practise and finishes with a question, so the classmate replies."] }),
  a2({ id: "a2-email-borrow", cefr: "A2", levelId: "band4-5", type: "email", title: "Email: can I borrow…?", titleAr: "بريد: هل يمكنني أن أستعير…؟",
    instructions: "You want to borrow something from your neighbour. Write an email. Say what you want to borrow, why you need it and when you are going to give it back.",
    instructionsAr: "تريد أن تستعير شيئاً من جارك. اكتب بريداً: قل ماذا تريد أن تستعير، ولماذا تحتاجه، ومتى ستعيده.",
    hints: ["Ask politely: Could I borrow your …?", "Give the reason with because", "Use going to for the plan: I’m going to give it back on …", "Thank them: Thanks a lot"],
    hintsAr: ["اطلب بأدب: Could I borrow your …?", "أعطِ السبب بـ because", "استعمل going to للخطة: I’m going to give it back on …", "اشكره: Thanks a lot"],
    words: [25, 40], tags: ["email", "requests", "going to"],
    model: "Dear Mr Haddad, could I borrow your ladder, please? I need it because I want to paint my kitchen this weekend. I’m going to give it back on Sunday evening. Thank you, Karim",
    why: ["Could I borrow … , please? is a polite way to ask a neighbour.", "Because gives the reason in the same sentence.", "I’m going to give it back on Sunday answers the third point with a clear plan."] }),
  a2({ id: "a2-email-new-job", cefr: "A2", levelId: "band4-5", type: "email", title: "Email: my new job", titleAr: "بريد: عملي الجديد",
    instructions: "You started a new job last week. Write an email to an English friend. Say where you work, what you do every day and what you like about the job.",
    instructionsAr: "بدأت عملاً جديداً الأسبوع الماضي. اكتب بريداً لصديق إنجليزي: قل أين تعمل، وماذا تفعل كل يوم، وماذا يعجبك في العمل.",
    hints: ["Start with your news: Guess what? I have a new job!", "Use the present simple for every day: I answer, I help", "Say what you like and why: because …", "Ask about your friend at the end"],
    hintsAr: ["ابدأ بالخبر: Guess what? I have a new job!", "استعمل المضارع البسيط لكل يوم: I answer، I help", "قل ماذا يعجبك ولماذا: because …", "اسأل عن صديقك في النهاية"],
    words: [25, 40], tags: ["email", "work", "present simple"],
    model: "Hi Emma, I have a new job! I work at a hotel in Agadir. Every day I answer the phone and help the guests. I like it because my colleagues are really friendly. How are you? Salma",
    why: ["Every day + the present simple shows the daily tasks: I answer the phone and help the guests.", "It answers the three points with one short sentence each.", "Because explains what the writer likes, and the question at the end keeps the email friendly."] }),
  a2({ id: "a2-message-cancel", cefr: "A2", levelId: "band4-5", type: "email", title: "Message: I can’t come to class", titleAr: "رسالة: لا أستطيع الحضور إلى الدرس",
    instructions: "You can’t go to your English class tomorrow. Write a message to a classmate. Say that you can’t come, say why and ask them to send you the homework.",
    instructionsAr: "لا تستطيع الذهاب إلى درس الإنجليزية غداً. اكتب رسالة لزميل: قل إنك لا تستطيع الحضور، ولماذا، واطلب منه أن يرسل لك الواجب.",
    hints: ["Say it clearly: I can’t come to class tomorrow", "Give the reason: because I have to …", "Ask politely: Could you send me …?", "Thank them and close"],
    hintsAr: ["قلها بوضوح: I can’t come to class tomorrow", "أعطِ السبب: because I have to …", "اطلب بأدب: Could you send me …?", "اشكره واختم"],
    words: [25, 40], tags: ["message", "requests", "school"],
    model: "Hi Adam, I can’t come to class tomorrow because I have to go to the dentist. Could you send me the homework and a photo of your notes, please? Thanks a lot! Yasmine",
    why: ["The first sentence gives the news and the reason together, with because.", "Could you … , please? makes the request polite.", "It is short and clear, so a classmate can answer quickly."] }),
  a2({ id: "a2-describe-person", cefr: "A2", levelId: "band4-5", type: "description", title: "A person I admire", titleAr: "شخص أعجب به",
    instructions: "Write about a person in your family that you admire. Say who the person is, what they are like and why you admire them.",
    instructionsAr: "اكتب عن شخص من عائلتك تعجب به. قل من هو، وما صفاته، ولماذا تعجب به.",
    hints: ["Say who: The person I admire is my …", "Describe the character with adjectives: kind, patient, funny", "Use the present simple for what they do", "Give a reason: I admire her because …"],
    hintsAr: ["قل من هو: The person I admire is my …", "صف الشخصية بالصفات: kind، patient، funny", "استعمل المضارع البسيط لما يفعله", "أعطِ سبباً: I admire her because …"],
    words: [35, 60], tags: ["description", "people", "adjectives"],
    model: "The person I admire is my aunt Khadija. She is a nurse in Meknes. She is kind and very patient, and she always listens to people. I admire her because she works hard and she helps everyone in our family.",
    why: ["The first sentence says who the person is.", "Adjectives (kind, patient) describe the character, and always listens gives an example.", "Because gives the reason, so the text answers why."] }),
  a2({ id: "a2-describe-neighbourhood", cefr: "A2", levelId: "band4-5", type: "description", title: "My neighbourhood", titleAr: "حيّي",
    instructions: "Write about your neighbourhood. Say where it is, what there is in it and what you can do there.",
    instructionsAr: "اكتب عن حيّك. قل أين يقع، وماذا يوجد فيه، وماذا يمكنك أن تفعل هناك.",
    hints: ["Say where: I live in … , near …", "Use there is / there are for places", "Use can for things to do", "Finish with your opinion: I like it because …"],
    hintsAr: ["قل أين: I live in … ، near …", "استعمل there is / there are للأماكن", "استعمل can للأنشطة", "اختم برأيك: I like it because …"],
    words: [35, 60], tags: ["description", "places", "there is / there are"],
    model: "I live in Hay Riad, a quiet neighbourhood in the south of Rabat. There is a big park, and there are some cafés and a small market. You can walk in the park or meet friends for tea. I like it because it is green and safe.",
    why: ["It starts with where the neighbourhood is.", "There is / there are lists the places, and you can gives the activities.", "The last sentence gives an opinion with because."] }),
];

/** The three pictures of an A2 Key story task (public/images/writing-stories, original EnglishCamp drawings). */
const pics = (name: string, alts: [string, string, string]) => alts.map((alt, i) => ({ src: `/images/writing-stories/${name}-${i + 1}.svg`, alt }));
const STORY_INSTRUCTIONS = "Look at the three pictures. Write the story shown in the pictures. Write 35 words or more.";
const STORY_INSTRUCTIONS_AR = "انظر إلى الصور الثلاث. اكتب القصة التي تحكيها الصور، في 35 كلمة أو أكثر.";
const STORY_HINTS = ["Write one or two sentences for each picture, in order", "Use the past simple: went, saw, was, started", "Join ideas with then, but, so and when", "Finish with how people felt"];
const STORY_HINTS_AR = ["اكتب جملة أو جملتين لكل صورة، بالترتيب", "استعمل الماضي البسيط: went، saw، was، started", "اربط الأفكار بـ then وbut وso وwhen", "اختم بما شعر به الأشخاص"];
const story = (p: { id: string; name: string; title: string; titleAr: string; alts: [string, string, string]; model: string; why: string[]; tags: string[] }) => ({
  ...a2({ id: p.id, cefr: "A2", levelId: "band4-5", type: "description", title: p.title, titleAr: p.titleAr, instructions: STORY_INSTRUCTIONS, instructionsAr: STORY_INSTRUCTIONS_AR,
    hints: STORY_HINTS, hintsAr: STORY_HINTS_AR, words: [35, 55], tags: ["story", "pictures", "past simple", ...p.tags], model: p.model, why: p.why }),
  pictures: pics(p.name, p.alts),
});

export const WRITING_A2_STORIES: WritingPrompt[] = [
  story({ id: "a2-story-picnic", name: "rain-picnic", title: "Picture story: the picnic", titleAr: "قصة بالصور: النزهة", tags: ["weather", "family"],
    alts: ["A family puts sandwiches and fruit in a basket on a sunny morning", "Dark clouds and rain in the park; the family runs home with the basket", "The family eats the picnic on the living room floor and laughs. It is still raining outside the window"],
    model: "Last Sunday, the Alaoui family made sandwiches for a picnic because it was sunny. When they arrived at the park, it started to rain, so they ran back home. Then they had the picnic on the living room floor and laughed a lot.",
    why: ["Each picture has one sentence, in order, so the story is easy to follow.", "The verbs are in the past simple: made, arrived, started, ran, had.", "because, when, so and then join the ideas, and the last sentence says how they felt."] }),
  story({ id: "a2-story-lost-dog", name: "lost-dog", title: "Picture story: the lost dog", titleAr: "قصة بالصور: الكلب الضائع", tags: ["animals", "neighbours"],
    alts: ["A girl walks her dog in the park; the dog runs after a ball", "The girl is sad and puts a LOST DOG poster on a tree", "At the front door, a neighbour brings the dog back on a lead and the girl is very happy"],
    model: "Hiba took her dog Max to the park on Saturday. He ran after a ball and he didn’t come back. Hiba was very sad, so she put a poster on a tree. The next day, a neighbour brought Max home. Hiba was so happy!",
    why: ["The story starts with who, where and when: Hiba, the park, Saturday.", "Irregular past verbs are correct: took, ran, put, brought, was.", "The end shows a change of feeling: sad, then so happy."] }),
  story({ id: "a2-story-cake", name: "burnt-cake", title: "Picture story: the birthday cake", titleAr: "قصة بالصور: كعكة عيد الميلاد", tags: ["food", "celebrations"],
    alts: ["A boy mixes flour and eggs in a bowl to make a birthday cake", "Smoke comes out of the oven door; the cake is black", "The boy brings a new chocolate cake from the bakery and his friend Leila is happy"],
    model: "It was Leila’s birthday, so Rayan decided to make a cake for her. He put it in the oven, but he forgot about it. When he opened the oven, the cake was black! He went to the bakery and bought a new cake. Leila loved it.",
    why: ["so and but show why things happened; when shows the time.", "forgot, went and bought are common irregular verbs at A2.", "The short exclamation (the cake was black!) makes the story lively."] }),
  story({ id: "a2-story-train", name: "missed-train", title: "Picture story: the train", titleAr: "قصة بالصور: القطار", tags: ["travel", "time"],
    alts: ["A man runs to the station with a bag; the clock says eight o’clock", "The train leaves the station and the man is too late", "The man arrives by taxi and shakes hands with his friend in the city"],
    model: "Yesterday, Karim wanted to visit his friend in Casablanca. He ran to the station at eight o’clock, but the train left without him. He was very angry. Then he took a taxi to Casablanca and met his friend there. He was happy again.",
    why: ["Yesterday sets the story in the past from the first word.", "but shows the problem: he ran, but the train left.", "Then moves the story to the last picture, and the last sentence shows how Karim felt."] }),
  story({ id: "a2-story-bike", name: "flat-tyre", title: "Picture story: the bike", titleAr: "قصة بالصور: الدراجة", tags: ["school", "transport"],
    alts: ["A girl rides her bike to school at eight o’clock in the morning", "The back tyre is flat and the girl pushes her bike", "The girl arrives late at school at half past eight; the teacher smiles and says “Don’t worry!”"],
    model: "On Monday morning, Salma rode her bike to school. On the way, her bike had a flat tyre, so she pushed it for twenty minutes. She arrived at school late, but her teacher smiled and said, “Don’t worry, Salma!”",
    why: ["On Monday morning and On the way tell the reader when things happen.", "so links the problem to what Salma did next.", "A short line of speech at the end shows the teacher’s reaction."] }),
  story({ id: "a2-story-hat", name: "beach-hat", title: "Picture story: the hat", titleAr: "قصة بالصور: القبعة", tags: ["beach", "friends"],
    alts: ["Two friends take a photo on the beach on a windy day; the girl wears a sun hat", "The wind takes the hat into the sea", "A boy comes out of the sea holding the hat up, and the friends are happy"],
    model: "Last summer, Nora and Adam went to the beach. It was very windy. When Nora took a photo, the wind took her hat into the sea. Then a young boy swam into the water and brought it back. They thanked him and laughed.",
    why: ["It was very windy explains why the next thing happens.", "When joins two actions: Nora took a photo, and the wind took her hat.", "Then moves the story to the last picture, and the ending is clear."] }),
];
