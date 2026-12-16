import type { TaskChecks } from "@/lib/taskFeedback";

/**
 * Phase 2: what the Text Analyzer checks for each A1–B1 writing task. The points are the items the task's own
 * instructions ask for, in the same order; the cues are words that usually show a point is there (a missing cue
 * only gives a hint, the learner ticks the point). The focus is the language the task's hints practise.
 */
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "weekend", "tomorrow", "today", "tonight"];
const TIMES = ["o'clock", "am", "pm", "morning", "afternoon", "evening", "noon", "half past", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];

export const WRITING_TASK_CHECKS: Record<string, TaskChecks> = {
  "a1-write-about-me": { focus: ["present-simple"], points: [
    { label: "Your name", cues: ["my name is", "i'm", "i am"] },
    { label: "Your age", cues: ["years old", "years"] },
    { label: "Where you live", cues: ["i live", "live in", "from"] },
    { label: "What you do", cues: ["i study", "i work", "student", "i am a", "i'm a", "job"] },
    { label: "One thing you like", cues: ["i like", "i love", "i enjoy", "favourite", "favorite"] },
  ] },
  "a1-my-family": { focus: ["present-simple"], points: [
    { label: "How many people", cues: ["people in my family", "there are", "we are"] },
    { label: "Their names", cues: ["name is", "names are", "called", "@name"] },
    { label: "One thing about each person", cues: ["he is", "she is", "he has", "she has", "he likes", "she likes", "he loves", "she loves", "is a"] },
  ] },
  "a1-my-day": { focus: ["time-prepositions", "frequency"], points: [
    { label: "The morning", cues: ["morning", "get up", "breakfast", "wake up"] },
    { label: "The afternoon", cues: ["afternoon", "lunch"] },
    { label: "The evening", cues: ["evening", "dinner", "night", "bed"] },
    { label: "Times", cues: ["o'clock", "at seven", "at eight", "at six", "at one", "at nine", "half past", "am", "pm", "at 7", "at 8", "at 6", "at 1"] },
  ] },
  "a1-postcard-holiday": { focus: ["present-simple", "frequency"], points: [
    { label: "Where you are", cues: ["i am in", "i'm in", "we are in", "we're in", "here in", "i am at", "i'm at"] },
    { label: "The weather", cues: ["sunny", "hot", "cold", "warm", "rain", "raining", "windy", "weather", "cloudy", "snow"] },
    { label: "What you do every day", cues: ["every day", "every morning", "we swim", "i swim", "we go", "i go", "we eat", "i eat", "we visit", "i visit"] },
  ] },
  "a1-my-room": { focus: ["there-is"], points: [
    { label: "What is in it", cues: ["there is", "there are", "bed", "desk", "chair", "table", "wardrobe", "window"] },
    { label: "Where things are", cues: ["next to", "under", "on the", "in the corner", "near", "behind", "in front of", "between", "opposite"] },
    { label: "What you like about it", cues: ["i like", "i love", "because"] },
  ] },
  "a1-invite-friend": { focus: ["time-prepositions", "question"], points: [
    { label: "The day", cues: DAYS },
    { label: "The time", cues: TIMES },
    { label: "The place", cues: ["café", "cafe", "near", "street", "station", "square", "at the", "in the"] },
  ] },
  "a2-email-weekend": { focus: ["past-simple", "question"], points: [
    { label: "Where you went", cues: ["went to", "visited", "we went", "i went", "travelled", "traveled", "drove to"] },
    { label: "Who you were with", cues: ["with my", "with friends", "with a friend", "with family", "with my family", "alone", "with"] },
    { label: "What you enjoyed most", cues: ["enjoyed", "the best", "my favourite", "my favorite", "loved", "liked", "most"] },
  ] },
  "a2-thank-you-note": { focus: ["going-to"], points: [
    { label: "Thank them for the present", cues: ["thank you", "thanks"] },
    { label: "What the present was", cues: ["for the", "present", "gift"] },
    { label: "Why you like it", cues: ["because", "i like", "i love", "perfect", "useful", "beautiful"] },
    { label: "How you are going to use it", cues: ["going to", "i will", "i'll", "use it", "wear it", "read it"] },
  ] },
  "a2-story-lost-phone": { focus: ["past-simple"], points: [
    { label: "Begin with the given sentence", cues: ["yesterday i lost my phone on the bus"] },
    { label: "What you did", cues: ["i called", "i went", "i asked", "i looked", "i ran", "i told", "i searched"] },
    { label: "How the story ended", cues: ["finally", "in the end", "at last", "at the end", "found", "got it back", "back"] },
  ] },
  "a2-plans-summer": { focus: ["going-to"], points: [
    { label: "Where you are going", cues: ["going to", "i'm going", "i am going", "we are going", "we're going", "travel to", "visit"] },
    { label: "Who with", cues: ["with my", "with friends", "with a friend", "with family", "alone", "with"] },
    { label: "What you are going to do there", cues: ["going to learn", "going to visit", "going to swim", "going to see", "going to stay", "going to go", "going to try", "going to"] },
  ] },
  "a2-favourite-place": { focus: ["can", "comparative"], points: [
    { label: "Where it is", cues: ["near", "opposite", "next to", "in the centre", "in the center", "behind", "on the", "in my town", "in the"] },
    { label: "What you can do there", cues: ["you can", "i can", "we can", "people can", "i play", "i go", "we go", "people go", "i walk"] },
    { label: "Why it is better than other places", cues: ["than", "because", "better", "best"] },
  ] },
  "a2-reply-classmate": { focus: ["time-prepositions"], points: [
    { label: "When the classes are", cues: [...DAYS, "from", "o'clock", "pm", "am"] },
    { label: "Where they are", cues: ["room", "floor", "building", "centre", "center", "school", "next to", "near", "street"] },
    { label: "What to bring", cues: ["bring", "need", "notebook", "pen", "book", "dictionary", "laptop"] },
  ] },
  "b1-email-visit-city": { focus: ["advice", "comparative"], points: [
    { label: "What to see", cues: ["see", "visit", "go to", "garden", "museum", "square", "market", "park"] },
    { label: "Where to eat", cues: ["eat", "restaurant", "food", "café", "cafe", "try the", "dinner", "lunch"] },
    { label: "How to get around", cues: ["walk", "taxi", "bus", "tram", "train", "metro", "bike", "getting around", "get around", "on foot"] },
  ] },
  "b1-article-hobby": { focus: ["past-simple", "present-perfect", "since-for"], points: [
    { label: "How you started", cues: ["started", "began", "ago", "first time", "when i was", "invited me"] },
    { label: "What you do", cues: ["every", "now i", "i usually", "i practise", "i practice", "each week", "on sundays", "on saturdays"] },
    { label: "How it changed you", cues: ["changed", "has made", "have become", "i have become", "has helped", "now i", "i feel"] },
  ] },
  "b1-story-door": { focus: ["past-simple", "past-continuous", "past-perfect"], points: [
    { label: "Begin with the given sentence", cues: ["when i opened the door, i couldn't believe my eyes", "when i opened the door i couldn't believe my eyes"] },
    { label: "Feelings and sounds", cues: ["felt", "scared", "happy", "surprised", "shocked", "embarrassed", "heard", "shouting", "noise", "laughing", "music", "screamed"] },
    { label: "An ending: a surprise or a lesson", cues: ["finally", "in the end", "later", "realised", "realized", "learned", "learnt", "lesson", "never again", "since that day"] },
  ] },
  "b1-email-wrong-order": { focus: ["formal-email", "contrast"], points: [
    { label: "The order number and date", cues: ["order number", "order no", "number", "placed on", "ordered on", "on 1", "on 2", "on 3", "march", "april", "may", "june"] },
    { label: "The problem: wrong size and colour", cues: ["size", "colour", "color", "wrong", "instead of", "however"] },
    { label: "What you want them to do", cues: ["exchange", "refund", "replace", "send me", "i would like", "i'd like", "money back"] },
  ] },
  "b1-opinion-phones-class": { focus: ["contrast"], points: [
    { label: "The question in your own words", cues: ["whether", "should", "allowed", "question"] },
    { label: "Reasons for phones", cues: ["on the one hand", "useful", "advantage", "can help", "helpful", "for example"] },
    { label: "Reasons against phones", cues: ["on the other hand", "however", "distracting", "disadvantage", "problem", "cheat"] },
    { label: "Your conclusion", cues: ["in my opinion", "i think", "i believe", "to conclude", "in conclusion", "overall"] },
  ] },
  "b1-review-film": { focus: ["contrast"], points: [
    { label: "What it is about", cues: ["about", "follows", "tells the story", "the story", "it is a", "it's a"] },
    { label: "What you liked", cues: ["i liked", "i loved", "liked most", "the best", "i enjoyed", "great", "brilliant"] },
    { label: "What you disliked", cues: ["however", "didn't like", "did not like", "disliked", "slow", "boring", "weak", "too"] },
    { label: "Who should watch it", cues: ["recommend", "anyone", "should watch", "if you like", "perfect for", "great for"] },
  ] },
  "a2-note-party": { focus: ["time-prepositions"], points: [
    { label: "Invite your classmate", cues: ["would you like", "come to", "invite", "join", "can you come", "do you want to come"] },
    { label: "When and where the party is", cues: [...DAYS, "o'clock", "pm", "evening", "at seven", "at eight", "at my house", "at my flat", "at my home", "my place", "at home"] },
    { label: "What they can bring", cues: ["bring", "you can bring"] },
  ] },
  "a2-email-sorry": { focus: ["past-simple", "question"], points: [
    { label: "Say sorry", cues: ["sorry", "apologise", "apologize"] },
    { label: "Why you did not come", cues: ["because", "i was", "had to", "i couldn't", "i could not", "ill", "sick", "busy"] },
    { label: "Another day to meet", cues: [...DAYS, "can we meet", "let's meet", "next week", "are you free", "how about", "what about"] },
  ] },
  "a2-message-study": { focus: ["can", "question"], points: [
    { label: "Suggest studying together", cues: ["shall we", "why don't we", "let's", "study together", "together", "with me", "do you want", "would you like"] },
    { label: "Where and when", cues: [...DAYS, "library", "café", "cafe", "my house", "my home", "after class", "at school", "after school", "pm", "o'clock"] },
    { label: "What you can practise", cues: ["practise", "practice", "revise", "study the", "learn", "grammar", "vocabulary", "words", "exercises", "review"] },
  ] },
  "a2-email-borrow": { focus: ["going-to"], points: [
    { label: "What you want to borrow", cues: ["borrow", "could i have", "can i use", "lend", "may i use", "could i use"] },
    { label: "Why you need it", cues: ["because", "i need", "for my", "so that", "broken", "i want to"] },
    { label: "When you are going to give it back", cues: ["give it back", "bring it back", "return", "back on", "back", "give back", "return it"] },
  ] },
  "a2-email-new-job": { focus: ["present-simple"], points: [
    { label: "Where you work", cues: ["i work at", "i work in", "i work for", "my office", "company", "hotel", "shop", "school", "hospital", "restaurant", "office", "bank", "factory", "café", "work as", "i'm a", "i am a"] },
    { label: "What you do every day", cues: ["every day", "every morning", "i answer", "i help", "i make", "i write", "i talk", "i serve", "i teach", "i clean", "i sell", "i check", "i work"] },
    { label: "What you like about the job", cues: ["i like", "i love", "i enjoy", "because", "the best", "great", "nice", "interesting", "favourite"] },
  ] },
  "a2-message-cancel": { focus: ["question"], points: [
    { label: "Say you can’t come", cues: ["can't come", "cannot come", "can not come", "won't be", "not be able", "can't go", "cannot go", "won't come", "can't be", "miss"] },
    { label: "Say why", cues: ["because", "i have to", "ill", "sick", "doctor", "dentist", "appointment"] },
    { label: "Ask for the homework", cues: ["homework", "notes", "send me", "could you", "can you", "email me", "exercises"] },
  ] },
  "a2-describe-person": { focus: ["present-simple"], points: [
    { label: "Who the person is", cues: ["my mother", "my father", "my aunt", "my uncle", "my sister", "my brother", "my grandmother", "my grandfather", "my cousin", "the person i admire", "my mum", "my mom", "my dad", "my grandma", "my grandpa", "my wife", "my husband", "my son", "my daughter", "my parents"] },
    { label: "What they are like", cues: ["kind", "patient", "funny", "friendly", "clever", "generous", "strong", "calm", "honest", "hard-working", "nice", "helpful", "lovely", "good", "smart", "brave", "hardworking", "hard working"] },
    { label: "Why you admire them", cues: ["because", "that's why", "the reason"] },
  ] },
  "a2-describe-neighbourhood": { focus: ["there-is", "can"], points: [
    { label: "Where it is", cues: ["i live in", "near", "in the centre", "in the center", "next to", "outside", "is in", "is near", "close to", "far from", "south of", "north of"] },
    { label: "What there is", cues: ["there is", "there are", "park", "shop", "café", "cafe", "market", "school", "there's", "it has", "we have", "shops", "parks", "cafés", "cafes", "bakery", "beach", "restaurant", "restaurants"] },
    { label: "What you can do there", cues: ["you can", "i can", "we can", "people can", "i play", "i go", "we go", "people go", "i walk"] },
  ] },
  "a2-story-picnic": { focus: ["past-simple"], points: [
    { label: "Picture 1: getting ready for a picnic on a sunny day", cues: ["picnic", "sunny", "sandwiches", "basket", "food", "sun"] },
    { label: "Picture 2: the rain in the park", cues: ["rain", "rained", "raining", "clouds", "wet", "storm"] },
    { label: "Picture 3: the picnic at home", cues: ["at home", "in the house", "living room", "on the floor", "blanket", "indoors", "inside"] },
  ] },
  "a2-story-lost-dog": { focus: ["past-simple"], points: [
    { label: "Picture 1: the dog runs after a ball in the park", cues: ["ball", "ran after", "park", "run away", "ran away", "chased", "played"] },
    { label: "Picture 2: a sad owner and a poster", cues: ["poster", "sad", "lost", "looked for", "searched", "worried", "cried", "put up"] },
    { label: "Picture 3: a neighbour brings the dog back", cues: ["neighbour", "neighbor", "brought", "brought him back", "next day", "returned", "gave", "found"] },
  ] },
  "a2-story-cake": { focus: ["past-simple"], points: [
    { label: "Picture 1: making a birthday cake", cues: ["made a cake", "make a cake", "baked", "bake", "kitchen", "decided to make", "mixed"] },
    { label: "Picture 2: the cake burns", cues: ["burnt", "burned", "black", "smoke", "forgot"] },
    { label: "Picture 3: a cake from the bakery and a party", cues: ["bakery", "bought", "buy", "shop", "new cake", "candles", "celebrated", "loved"] },
  ] },
  "a2-story-train": { focus: ["past-simple"], points: [
    { label: "Picture 1: running to the station", cues: ["ran to", "station", "hurry", "hurried", "eight", "o'clock"] },
    { label: "Picture 2: the train leaves", cues: ["missed", "train left", "left without", "without him", "without her", "didn't wait", "too late"] },
    { label: "Picture 3: a taxi and meeting a friend", cues: ["taxi", "cab", "met", "met his friend", "saw his friend", "shook hands"] },
  ] },
  "a2-story-bike": { focus: ["past-simple"], points: [
    { label: "Picture 1: riding a bike to school", cues: ["rode", "cycled", "riding", "on her bike", "by bike"] },
    { label: "Picture 2: a flat tyre", cues: ["flat", "tyre", "tire", "pushed", "push", "puncture", "wheel", "broke", "broken", "walked"] },
    { label: "Picture 3: late at school, the teacher reacts", cues: ["late for school", "arrived late", "teacher", "smiled", "don't worry", "sorry", "class"] },
  ] },
  "a2-story-hat": { focus: ["past-simple"], points: [
    { label: "Picture 1: a photo on the beach on a windy day", cues: ["beach", "photo", "picture", "windy", "wind"] },
    { label: "Picture 2: the hat goes into the sea", cues: ["blew", "blew away", "flew away", "into the sea", "into the water", "fell", "wind took"] },
    { label: "Picture 3: a boy brings the hat back", cues: ["boy", "brought", "brought it back", "gave", "returned", "child", "swam", "thanked"] },
  ] },
  // Phase 3, B1 batch: B1 Preliminary emails, articles and stories.
  "b1-email-english-course": { focus: ["present-perfect", "advice"], points: [
    { label: "What you have learned so far", cues: ["learned", "learnt", "practised", "practiced", "studied", "improved", "so far"] },
    { label: "What the teacher is like", cues: ["my teacher", "our teacher", "the teacher", "patient", "funny", "friendly", "strict", "kind"] },
    { label: "Whether you recommend the course", cues: ["recommend", "you should", "worth it", "go for it", "definitely", "sign up"] },
  ] },
  "b1-email-weekend-trip": { focus: ["going-to", "comparative"], points: [
    { label: "Where to go", cues: ["let's go", "we could go", "go to", "visit", "how about", "what about"] },
    { label: "How to travel", cues: ["bus", "train", "coach", "car", "taxi", "drive", "fly", "plane", "ticket", "tickets"] },
    { label: "What to bring", cues: ["bring", "don't forget", "take your", "you need", "pack"] },
  ] },
  "b1-email-sports-centre": { focus: ["formal-email", "question"], points: [
    { label: "What you want to do there", cues: ["interested in", "swimming", "swim", "yoga", "gym", "fitness", "tennis", "dance", "football"] },
    { label: "Prices", cues: ["cost", "costs", "price", "prices", "how much", "fee", "membership"] },
    { label: "Opening times", cues: ["opening times", "opening hours", "open", "close", "hours", "what time"] },
    { label: "Classes for beginners", cues: ["beginner", "beginners", "never done", "first time", "new to"] },
  ] },
  "b1-email-summer-job": { focus: ["formal-email", "present-perfect"], points: [
    { label: "Why you want the job", cues: ["would love", "would like to work", "enjoy", "i want to", "interested in", "because i"] },
    { label: "Your experience", cues: ["experience", "have worked", "worked in", "worked as", "worked at", "part-time", "volunteer", "know how"] },
    { label: "When you can start", cues: ["can start", "start on", "available from", "i am available", "i can begin", "from 1 july", "in july"] },
  ] },
  "b1-email-advice-choice": { focus: ["advice", "comparative", "contrast"], points: [
    { label: "The big city", cues: ["big city", "city", "far from"] },
    { label: "The university near home", cues: ["near home", "close to home", "local university", "live at home", "smaller university", "is smaller"] },
    { label: "Your advice", cues: ["if i were you", "you should", "my advice", "i think you should", "why don't you"] },
  ] },
  "b1-email-thank-host": { focus: ["past-simple", "present-perfect"], points: [
    { label: "Thank them", cues: ["thank", "thanks", "grateful"] },
    { label: "What you enjoyed most", cues: ["the best", "loved", "enjoyed", "favourite", "favorite", "i liked", "really liked"] },
    { label: "What you have done since you got home", cues: ["since i got home", "since i came back", "since i returned", "since i arrived", "since my return", "since then", "i have been", "have shown", "have started"] },
  ] },
  "b1-article-young-people": { focus: ["comparative", "can"], points: [
    { label: "The place", cues: ["centre", "center", "park", "club", "café", "cafe", "beach", "library", "stadium", "square"] },
    { label: "What you can do there", cues: ["you can", "can play", "can join", "can do", "can meet", "can watch"] },
    { label: "Why it is better than other places", cues: ["than", "better", "cheaper"] },
  ] },
  "b1-article-no-phone": { focus: ["past-simple", "contrast"], points: [
    { label: "Why you tried it", cues: ["decided", "wanted to", "discovered", "times a day", "too much time", "addicted"] },
    { label: "What was difficult", cues: ["hard", "difficult", "bored", "missed", "lost", "problem", "couldn't"] },
    { label: "What you learned", cues: ["i learned that", "i learnt that", "taught me", "realised", "realized", "lesson", "now i"] },
  ] },
  "b1-article-learn-outside": { focus: ["frequency", "advice"], points: [
    { label: "What you do", cues: ["listen", "watch", "read", "talk", "write", "podcast", "series", "app", "songs"] },
    { label: "How often", cues: ["every", "usually", "once a week", "twice", "sometimes", "always", "often"] },
    { label: "Which method helps you most", cues: ["helps me most", "most useful", "works best", "the best", "my favourite", "my favorite"] },
  ] },
  "b1-article-celebration": { focus: ["present-simple", "past-simple", "frequency"], points: [
    { label: "What people usually do", cues: ["usually", "always", "every year", "traditionally", "people wear", "people eat"] },
    { label: "What you did at the last one", cues: ["last year", "last time", "i spent", "we went", "i went", "we sat", "we had"] },
    { label: "Why it is special for you", cues: ["special for me", "special because", "for me", "important to me", "i love", "means a lot"] },
  ] },
  "b1-story-wrong-train": { focus: ["past-simple", "past-perfect"], points: [
    { label: "Begin with the given sentence", cues: ["as soon as the train left, i knew i had made a mistake", "as soon as the train left i knew i had made a mistake"] },
    { label: "Feelings and what you did next", cues: ["felt", "worried", "panic", "heart", "scared", "angry", "told", "asked", "called", "got off"] },
    { label: "A clear ending", cues: ["in the end", "finally", "luckily", "at last", "arrived", "never again"] },
  ] },
  "b1-story-phone-call": { focus: ["past-simple", "past-continuous"], points: [
    { label: "Begin with the given sentence", cues: ["the phone rang at three o'clock in the morning"] },
    { label: "Who called and what happened", cues: ["it was my", "i heard", "answered", "picked up", "on the phone", "a voice", "shouted", "told me"] },
    { label: "A surprise or a feeling at the end", cues: ["happy", "smiled", "surprised", "shocked", "relieved", "couldn't believe", "cried", "never forget"] },
  ] },
  "b1-story-wallet": { focus: ["past-simple"], points: [
    { label: "Begin with the given sentence", cues: ["i found the wallet on a bench outside the library"] },
    { label: "What was in it and what you decided", cues: ["inside", "there was", "there were", "money", "card", "decided", "took it", "i gave"] },
    { label: "What happened in the end", cues: ["finally", "in the end", "gave it back", "returned", "owner", "reward", "thanked"] },
  ] },
  "b1-story-power-cut": { focus: ["past-simple", "past-continuous"], points: [
    { label: "Begin with the given sentence", cues: ["everything went dark in the middle of the party"] },
    { label: "What people were doing and how they felt", cues: ["were dancing", "were eating", "were singing", "was playing", "screamed", "laughing", "scared", "surprised"] },
    { label: "How the problem was solved", cues: ["candles", "candle", "torch", "phone light", "power came back", "lights came back", "came back on", "fixed"] },
  ] },
};
