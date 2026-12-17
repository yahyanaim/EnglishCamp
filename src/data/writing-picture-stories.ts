import type { WritingPrompt } from "./writing";
import { task } from "./writing-task";
import { storyPhotos } from "./story-photos";

/**
 * Picture stories with real photos (Unsplash), A1 to B1: three photos in order, the learner writes the story they
 * show. A1 uses the present simple (25–40 words), A2 the past simple (35–55, like A2 Key Part 7) and B1 past
 * tenses in about 100 words. The A2 stories that came first are in writing-levels-a2.ts. Original texts; every
 * task waits for the owner's approval (`review: true`).
 */
type Story = { id: string; title: string; titleAr: string; alts: [string, string, string]; model: string; why: string[]; tags: string[] };

const A1 = {
  instructions: "Look at the three pictures. Write about what happens in them. Use the present simple. Write 25 words or more.",
  instructionsAr: "انظر إلى الصور الثلاث. اكتب عما يحدث فيها. استعمل المضارع البسيط. اكتب 25 كلمة أو أكثر.",
  hints: ["Write one or two sentences for each picture", "Use the present simple: he gets up, she buys, they play", "Use then, and, but to join ideas", "Give the person a name"],
  hintsAr: ["اكتب جملة أو جملتين لكل صورة", "استعمل المضارع البسيط: he gets up، she buys، they play", "استعمل then وand وbut لربط الأفكار", "أعطِ الشخص اسماً"],
};
const A2 = {
  instructions: "Look at the three pictures. Write the story shown in the pictures. Write 35 words or more.",
  instructionsAr: "انظر إلى الصور الثلاث. اكتب القصة التي تحكيها الصور، في 35 كلمة أو أكثر.",
  hints: ["Write one or two sentences for each picture, in order", "Use the past simple: went, saw, was, started", "Join ideas with then, but, so and when", "Finish with how people felt"],
  hintsAr: ["اكتب جملة أو جملتين لكل صورة، بالترتيب", "استعمل الماضي البسيط: went، saw، was، started", "اربط الأفكار بـ then وbut وso وwhen", "اختم بما شعر به الأشخاص"],
};
const B1 = {
  instructions: "Look at the three pictures. Write the story they show in about 100 words. Use past tenses and say how the people felt.",
  instructionsAr: "انظر إلى الصور الثلاث. اكتب القصة التي تحكيها في حوالي 100 كلمة. استعمل أزمنة الماضي وقل كيف شعر الناس.",
  hints: ["Set the scene: who, where and when", "Use the past continuous for the background: while they were sleeping …", "Use the past perfect for an earlier event: he had forgotten …", "Describe feelings and finish with a clear ending"],
  hintsAr: ["قدّم المشهد: من وأين ومتى", "استعمل الماضي المستمر للخلفية: while they were sleeping …", "استعمل الماضي التام لحدث سابق: he had forgotten …", "صف المشاعر واختم بنهاية واضحة"],
};

const a1 = (p: Story): WritingPrompt => ({
  ...task({ id: p.id, cefr: "A1", levelId: "band4-5", type: "description", title: p.title, titleAr: p.titleAr, ...A1, words: [25, 40], tags: ["story", "pictures", "present simple", ...p.tags], model: p.model }),
  modelWhy: p.why, pictures: storyPhotos(p.id, p.alts),
});
const a2 = (p: Story): WritingPrompt => ({
  ...task({ id: p.id, cefr: "A2", levelId: "band4-5", type: "description", title: p.title, titleAr: p.titleAr, ...A2, words: [35, 55], tags: ["story", "pictures", "past simple", ...p.tags], model: p.model }),
  modelWhy: p.why, pictures: storyPhotos(p.id, p.alts),
});
const b1 = (p: Story): WritingPrompt => ({
  ...task({ id: p.id, cefr: "B1", levelId: "band5-6", type: "description", title: p.title, titleAr: p.titleAr, ...B1, words: [90, 120], tags: ["story", "pictures", "narrative tenses", ...p.tags], model: p.model }),
  modelWhy: p.why, pictures: storyPhotos(p.id, p.alts),
});

export const WRITING_PICTURE_STORIES: WritingPrompt[] = [
  // ---------- A1: present simple ----------
  a1({ id: "a1-story-morning", title: "Picture story: Sami’s morning", titleAr: "قصة بالصور: صباح سامي", tags: ["daily routine", "time"],
    alts: ["An old alarm clock on a white bed", "Bread and jam for breakfast", "People wait at a bus stop in the morning"],
    model: "Sami’s alarm clock rings and he gets up. He has bread and jam for breakfast. Then he takes the bus to work. The bus is always full in the morning.",
    why: ["Each picture has one sentence, in order.", "The verbs are in the present simple with -s: rings, gets up, has, takes.", "Then joins the morning in the right order."] }),
  a1({ id: "a1-story-market", title: "Picture story: at the market", titleAr: "قصة بالصور: في السوق", tags: ["food", "shopping"],
    alts: ["Fruit and vegetables at a market stall", "A woman chooses fruit outside a small shop", "Someone lifts the lid off a hot pan on a gas cooker"],
    model: "Every Saturday, Amina goes to the market. She buys tomatoes, oranges and apples. In the evening, she cooks dinner for her family. Her children love her food.",
    why: ["Every Saturday shows that this happens again and again.", "She goes, she buys, she cooks: he, she and it take -s.", "A list uses commas and and: tomatoes, oranges and apples."] }),
  a1({ id: "a1-story-beach", title: "Picture story: a day at the beach", titleAr: "قصة بالصور: يوم على الشاطئ", tags: ["family", "summer"],
    alts: ["A family walks into the sea on a sunny day", "Children play in the waves", "A hand holds up an ice cream by the sea"],
    model: "It is Sunday and it is sunny. The Bennani family is at the beach. Lina plays in the waves and she laughs. Her little brother eats a big ice cream. They are very happy.",
    why: ["The first sentence says when and what the weather is like.", "The family is, Lina plays, they are: the verb agrees with the person.", "The last sentence says how they feel."] }),
  a1({ id: "a1-story-birthday", title: "Picture story: Maya’s birthday", titleAr: "قصة بالصور: عيد ميلاد مايا", tags: ["celebrations", "family"],
    alts: ["Colourful balloons for a party", "Hands hold a present with a red ribbon", "A chocolate birthday cake with colourful candles"],
    model: "Today is Maya’s birthday. She is seven years old. There are a lot of balloons at home. She opens her presents. Then she and her friends blow out the candles on the cake.",
    why: ["She is seven years old: age uses be, not have.", "There are a lot of balloons: there are with a plural.", "Then moves the story to the last picture."] }),
  a1({ id: "a1-story-football", title: "Picture story: the football match", titleAr: "قصة بالصور: مباراة كرة القدم", tags: ["sport", "free time"],
    alts: ["Two young players in blue and orange run after the ball", "The ball goes into the goal", "The players stand together in a circle on the pitch"],
    model: "Hamza plays football every Saturday. Today his team plays a big match. Hamza kicks the ball and it goes into the goal! His team wins, and all the players are happy.",
    why: ["Every Saturday and Today show the time of each sentence.", "plays, kicks, goes, wins: the present simple with -s.", "The exclamation mark shows the exciting moment."] }),
  a1({ id: "a1-story-rain", title: "Picture story: a rainy day", titleAr: "قصة بالصور: يوم ممطر", tags: ["weather", "home"],
    alts: ["A man with an umbrella walks past a red shutter in the rain", "Rain on a window", "A cup of tea on a windowsill in front of an open window"],
    model: "Today it is cold and it is raining. Samir walks home with his umbrella. At home, he sits next to the window. He drinks a cup of tea and watches the rain.",
    why: ["It is raining describes the weather now.", "next to and at home say where things happen.", "and joins two things Samir does: drinks … and watches."] }),
  a1({ id: "a1-story-school", title: "Picture story: Adam’s school day", titleAr: "قصة بالصور: يوم آدم الدراسي", tags: ["school", "daily routine"],
    alts: ["A boy with a backpack walks to school past a blue wall", "Children sit on the classroom floor and put up their hands", "A boy does his homework at a desk"],
    model: "Adam is ten years old. He walks to school every morning. In class, he puts up his hand and answers the teacher. After school, he does his homework at his desk.",
    why: ["The story follows the day: every morning, in class, after school.", "does his homework: we say do homework, not make homework.", "Each picture has one clear sentence."] }),
  a1({ id: "a1-story-weekend", title: "Picture story: Sunday", titleAr: "قصة بالصور: يوم الأحد", tags: ["free time", "family"],
    alts: ["A boy walks his dog in a park", "Two friends hold cups of coffee at a café table", "A woman reads a magazine on a sofa"],
    model: "On Sundays, Omar walks his dog in the park. Then he meets his friend at a café and they have a coffee. In the evening, his sister Nora reads a magazine on the sofa.",
    why: ["On Sundays uses on with days.", "they have a coffee: have is used for food and drinks.", "In the evening tells the reader the time of the last picture."] }),

  // ---------- A2: past simple (more stories are in writing-levels-a2.ts) ----------
  a2({ id: "a2-story-kitten", title: "Picture story: the kitten in the tree", titleAr: "قصة بالصور: القطة فوق الشجرة", tags: ["animals", "family"],
    alts: ["A tabby kitten sits high up in a tree", "A firefighter climbs a tall ladder", "Someone holds the kitten safely in her arms"],
    model: "On Saturday, Sara’s kitten climbed a tall tree in the garden, but it couldn’t come down. Sara was very worried, so her father called the firefighters. A firefighter climbed a ladder and got the kitten. Sara held it in her arms. She was so happy!",
    why: ["couldn’t is the past of can’t.", "so shows the result: Sara was worried, so her father called for help.", "held and got are irregular past verbs."] }),
  a2({ id: "a2-story-snow", title: "Picture story: the snow", titleAr: "قصة بالصور: الثلج", tags: ["weather", "travel"],
    alts: ["A blue car is stuck in deep snow", "A man brushes snow off a car", "Hands hold a hot drink in front of a fire"],
    model: "Last winter, Youssef drove to Ifrane with his family. On the way, it snowed a lot and the car got stuck. He took a brush and cleared the snow for an hour. It was very cold! In the evening, they drank hot tea in front of the fire.",
    why: ["Last winter and On the way tell the reader when.", "drove, got, took, drank: common irregular past verbs.", "In the evening moves to the last picture and ends the story calmly."] }),

  // ---------- B1: about 100 words, narrative tenses ----------
  b1({ id: "b1-photo-interview", title: "Picture story: the job interview", titleAr: "قصة بالصور: مقابلة العمل", tags: ["work", "feelings"],
    alts: ["A worried man in a shirt and tie sits on a sofa and talks to someone", "Two men shake hands across a desk with papers on it", "A smiling man talks on the phone at his desk"],
    model: "Last month, Mehdi had his first job interview at a big company in Casablanca. While he was waiting in reception, his hands were shaking and he kept checking his notes. When the manager called his name, he took a deep breath and walked in. The interview went better than he had expected. He answered every question clearly, and at the end the manager shook his hand and smiled. Two days later, Mehdi was working on his laptop when his phone rang. It was the company: he had got the job! He was so happy that he called his parents immediately.",
    why: ["While he was waiting sets the background with the past continuous.", "better than he had expected and he had got the job use the past perfect for something that happened earlier.", "so happy that … shows the result of a strong feeling."] }),
  b1({ id: "b1-photo-camping", title: "Picture story: the storm", titleAr: "قصة بالصور: العاصفة", tags: ["nature", "travel"],
    alts: ["An orange tent on a green hill with mountains behind it", "Lightning in a dark sky above the trees at night", "The sun rises over mountains and a lake, seen from beside a tent"],
    model: "Last summer, Karim and two friends went camping in the Atlas Mountains. They put up their tent on a green hill, and the view was amazing. That night, while they were sleeping, a terrible storm started. There was lightning everywhere and the wind was so strong that they thought the tent would fly away. Nobody slept, and they were really frightened. In the morning, however, the sky was clear and the sun was shining. They opened the tent and watched the sunrise over the mountains. It was the most beautiful morning they had ever seen.",
    why: ["while they were sleeping interrupts the night with the storm.", "however contrasts the frightening night with the calm morning.", "the most beautiful morning they had ever seen ends with a superlative and the past perfect."] }),
  b1({ id: "b1-photo-power-cut", title: "Picture story: the power cut", titleAr: "قصة بالصور: انقطاع الكهرباء", tags: ["family", "home"],
    alts: ["A single candle burns in a dark room", "A family plays a board game around a low table in the living room", "The lights of a big city at night"],
    model: "Last Friday evening, we were watching a film when suddenly all the lights went out. There was a power cut in the whole neighbourhood. At first my little brother was scared, so my mother lit a candle. As we couldn’t watch TV or use the internet, my father found an old board game in a cupboard. We sat around the table and played for two hours. We laughed a lot, and nobody looked at their phone. At ten o’clock, the lights came back on all over the city. We all agreed it had been the best evening for months.",
    why: ["we were watching … when suddenly: the past continuous, then a short action that interrupts it.", "As gives a reason at the start of a sentence.", "it had been the best evening looks back from the end of the story."] }),
  b1({ id: "b1-photo-flight", title: "Picture story: the delayed flight", titleAr: "قصة بالصور: الرحلة المتأخرة", tags: ["travel", "feelings"],
    alts: ["Departure boards in a large, quiet airport", "A tired traveller sleeps with her head on a bag at the gate", "A plane wing above white clouds, seen from the window"],
    model: "Last December, Salma was flying to Montreal to visit her aunt. When she arrived at the airport, she looked at the departure board and saw that her flight was delayed by six hours because of a storm. She was really disappointed. She bought a sandwich, read her book and called her family, but the time went very slowly. In the end, she fell asleep on her bag at the gate. A man woke her up just before boarding. When the plane finally took off, she looked out of the window at the clouds and felt relieved.",
    why: ["because of + noun gives the reason for the delay.", "In the end and finally show that something took a long time.", "disappointed and relieved show how her feelings changed."] }),
  b1({ id: "b1-photo-dinner", title: "Picture story: dinner for friends", titleAr: "قصة بالصور: عشاء للأصدقاء", tags: ["food", "friends"],
    alts: ["A young man cuts vegetables in a modern kitchen", "A tagine, bread and small salads on a tiled table", "Friends eat together outside under lights at night"],
    model: "Last weekend, Omar invited his friends for dinner for the first time. He had never cooked for so many people, so he spent the whole afternoon in the kitchen. He was cutting vegetables when he realised he had forgotten to buy bread, so he ran to the shop. When his friends arrived, the table was full of salads, bread and a meat tagine with prunes. Unfortunately, the meat was a bit too salty, but nobody minded. Everyone ate, talked and laughed until midnight. Before they left, his friends asked him to cook again next month.",
    why: ["He had never cooked and he had forgotten use the past perfect for things before the dinner.", "Unfortunately … but nobody minded turns a problem into a good ending.", "A list of three verbs (ate, talked and laughed) makes the evening lively."] }),
  b1({ id: "b1-photo-hiking", title: "Picture story: the wrong path", titleAr: "قصة بالصور: الطريق الخاطئ", tags: ["nature", "friends"],
    alts: ["Four hikers with big backpacks walk along a forest path", "Two hikers look at a map in the forest", "One hiker raises his arms on top of a rocky mountain while another climbs below"],
    model: "Last spring, Nadia and three friends decided to climb a mountain near Ifrane. They started early in the morning and walked along a path through the forest. After two hours, they realised they had taken the wrong path. They stopped and looked at the map, but nobody knew where they were. Nadia was starting to worry when she saw a sign for the top. They followed it and walked for another hour. When they finally reached the top, they shouted with joy. The view was incredible, and they felt very proud of themselves.",
    why: ["they had taken the wrong path: the past perfect for the mistake made earlier.", "was starting to worry when she saw: background, then the moment that changes things.", "proud of themselves ends the story with a feeling."] }),
  b1({ id: "b1-photo-beach-clean", title: "Picture story: cleaning the beach", titleAr: "قصة بالصور: تنظيف الشاطئ", tags: ["environment", "volunteering"],
    alts: ["Plastic and rubbish on a beach with palm trees", "Volunteers in blue T-shirts pick up rubbish on the beach", "The sun sets over a clean beach"],
    model: "Last summer, Youssef went to his favourite beach and was shocked. There were plastic bottles, bags and rubbish everywhere. He decided to do something about it, so he posted a message online asking for help. The next Saturday, more than twenty volunteers came with gloves and big bags. They worked for five hours in the hot sun and collected over two hundred kilos of rubbish. In the evening, the beach was clean again. They sat on the sand and watched the sunset together. Youssef felt tired but very proud of what they had done.",
    why: ["decided to do something shows the turning point.", "The next Saturday and In the evening move the story forward clearly.", "tired but very proud: two feelings joined with but."] }),
  b1({ id: "b1-photo-wallet", title: "Picture story: the lost wallet", titleAr: "قصة بالصور: المحفظة الضائعة", tags: ["honesty", "city"],
    alts: ["Someone holds a wallet in a city street at sunset", "A hand holds out a brown wallet to give it back", "A smiling man and woman stand together"],
    model: "One evening last week, Adam was walking home when he saw a wallet on the ground. Inside there was some money, a bank card and an ID card with the name Karim Haddad. At first Adam didn’t know what to do, but he decided to find the owner. He looked for the name online and sent a message. The next day, they met in the park, and Adam gave Karim his wallet. Karim was so grateful that he wanted to give Adam some money, but Adam refused. Later, Karim and his wife invited him to dinner to say thank you.",
    why: ["was walking … when he saw: the past continuous, then the surprise.", "At first … but he decided shows a change of mind.", "so grateful that … gives the result of a strong feeling."] }),
];
