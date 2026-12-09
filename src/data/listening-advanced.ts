import type { ListeningLesson } from "@/lib/listeningLessons";
import type { ComprehensionQuestion } from "@/lib/comprehension";

/**
 * C1 and C2 listening: real recordings at natural speed, all in the public domain.
 * - LibriVox readings of public-domain stories and speeches (archive.org). LibriVox recordings are in the public
 *   domain; the texts were published before 1929.
 * - President Kennedy's own voice, 20 January 1961 (White House Audio Collection, John F. Kennedy Presidential
 *   Library; a work of the US federal government, served from Wikimedia Commons).
 * Audio addresses and durations were checked by loading each file's metadata (9 December 2026). Evidence quotes are
 * copied from the Project Gutenberg texts. Questions, word lists and translations are EnglishCamp's and wait for the
 * owner's review (`status: "review"`): learners do not see these lessons before they are approved in Admin › Content.
 */
const LIBRIVOX_003 = "https://librivox.org/298";
const mc = (id: string, skill: ComprehensionQuestion["skill"], prompt: string, choices: string[], correct: number, evidence: string, feedback: string): ComprehensionQuestion =>
  ({ id, type: "multiple-choice", skill, prompt, choices, correct, evidence, feedback });
const tf = (id: string, prompt: string, correct: boolean, evidence: string, feedback: string): ComprehensionQuestion =>
  ({ id, type: "true-false", skill: "detail", prompt, correct, evidence, feedback });
const gap = (id: string, prompt: string, answers: string[], evidence: string, feedback: string): ComprehensionQuestion =>
  ({ id, type: "gap-fill", skill: "vocabulary", prompt, answers, evidence, feedback });
const librivox = (reader: string, work: string) => `Audio: LibriVox recording read by ${reader} (public domain). Text: ${work} (public domain). Questions and translations: EnglishCamp.`;

export const ADVANCED_LISTENING: ListeningLesson[] = [
  // ── C1 ──
  {
    id: "c1-open-window", status: "review", origin: "bundled", level: "C1", topic: "Short story",
    title: "The Open Window (Saki, 1914)",
    description: "A nervous visitor hears a tragic story from a calm teenage girl about an open window, but the story is not what it seems.",
    seconds: 388.94, audioUrl: "https://archive.org/download/stories_003_librivox/open_window_saki_mh_64kb.mp3",
    sourceUrl: LIBRIVOX_003, sourceName: "LibriVox", attribution: librivox("Marc", "Saki, “The Open Window”, 1914"),
    transcript: "“My aunt will be down presently, Mr. Nuttel,” said a very self-possessed young lady of fifteen; “in the meantime you must try and put up with me.”\n\nFramton Nuttel endeavoured to say the correct something which should duly flatter the niece of the moment without unduly discounting the aunt that was to come.",
    words: [
      { word: "self-possessed", arabic: "رابط الجأش، هادئ وواثق", example: "said a very self-possessed young lady of fifteen" },
      { word: "endeavour", arabic: "يحاول جاهداً", example: "Framton Nuttel endeavoured to say the correct something" },
      { word: "engulfed", arabic: "ابتُلِع، غمره شيء بالكامل", example: "they were all three engulfed in a treacherous piece of bog" },
      { word: "headlong", arabic: "متهوّر، بسرعة ودون تفكير", example: "dimly-noted stages in his headlong retreat" },
      { word: "speciality", arabic: "تخصّص، ما يُتقنه المرء", example: "Romance at short notice was her speciality." },
    ],
    questions: [
      mc("c1-open-window-main", "main-idea", "What is the story mainly about?", ["A girl invents a frightening story that makes a nervous visitor run away", "A family mourns three men who died while hunting", "A doctor prescribes a quiet holiday in the countryside", "A woman waits every evening for her lost dog to return"], 0, "Romance at short notice was her speciality.", "The men are alive: Vera invented the tragedy, and Framton flees when they walk in."),
      mc("c1-open-window-why", "detail", "Why has Framton Nuttel come to the countryside?", ["To find a house to buy", "To follow a nerve cure", "To visit his sister at the rectory", "To go shooting on the moor"], 1, "the nerve cure which he was supposed to be undergoing", "He is undergoing a cure for his nerves, and his sister gave him letters of introduction."),
      tf("c1-open-window-tf", "According to Vera, her aunt keeps the window open because she believes the men will come back.", true, "Poor aunt always thinks that they will come back some day", "Vera says her aunt expects her husband and brothers to walk in through the window."),
      mc("c1-open-window-infer", "inference", "Why does Framton run out of the house when the men appear?", ["He is afraid of the brown spaniel", "He is late for another visit", "He thinks he is seeing the ghosts of the dead men", "Mrs. Sappleton asks him to leave"], 2, "One would think he had seen a ghost.", "After Vera’s story, he believes the three men are dead, so their arrival terrifies him."),
      gap("c1-open-window-gap", "Romance at short notice was her ___.", ["speciality", "specialty"], "Romance at short notice was her speciality.", "Speciality (British) or specialty (American): something a person is especially good at."),
    ],
  },
  {
    id: "c1-gift-of-the-magi", status: "review", origin: "bundled", level: "C1", topic: "Short story",
    title: "The Gift of the Magi (O. Henry, 1905)",
    description: "A poor young couple each secretly sell their most precious possession to buy the other a Christmas present.",
    seconds: 845.69, audioUrl: "https://archive.org/download/stories_003_librivox/gift_of_the_magi_henry_rs_64kb.mp3",
    sourceUrl: LIBRIVOX_003, sourceName: "LibriVox", attribution: librivox("Roy Schreiber", "O. Henry, “The Gift of the Magi”, 1905"),
    transcript: "One dollar and eighty-seven cents. That was all. And sixty cents of it was in pennies. Pennies saved one and two at a time by bulldozing the grocer and the vegetable man and the butcher until one’s cheeks burned with the silent imputation of parsimony that such close dealing implied. Three times Della counted it. One dollar and eighty-seven cents. And the next day would be Christmas.",
    words: [
      { word: "parsimony", arabic: "بُخل، تقتير شديد", example: "the silent imputation of parsimony that such close dealing implied" },
      { word: "cascade", arabic: "شلّال، تدفّق متتابع", example: "rippling and shining like a cascade of brown waters" },
      { word: "falter", arabic: "يتردّد، يتعثّر", example: "Once she faltered for a minute and stood still" },
      { word: "ransack", arabic: "يفتّش بدقة في كل مكان", example: "She was ransacking the stores for Jim’s present." },
      { word: "sacrifice", arabic: "يضحّي بـ", example: "who most unwisely sacrificed for each other the greatest treasures of their house" },
    ],
    questions: [
      mc("c1-gift-of-the-magi-main", "main-idea", "What happens in the story?", ["A rich man buys his wife expensive combs", "Della and Jim each sell their greatest treasure to buy a gift for the other", "Della loses her money on the way to the shops", "Jim forgets that the next day is Christmas"], 1, "who most unwisely sacrificed for each other the greatest treasures of their house", "Della sells her hair to buy a watch chain; Jim sells his watch to buy her combs."),
      mc("c1-gift-of-the-magi-money", "detail", "How much money does Della have at the beginning?", ["$1.87", "$8.00", "$20.00", "$21.00"], 0, "One dollar and eighty-seven cents.", "She has only $1.87, and sixty cents of it is in pennies."),
      mc("c1-gift-of-the-magi-gift", "detail", "What does Della buy for Jim?", ["A new overcoat", "A pair of gloves", "A platinum chain for his watch", "A set of tortoise-shell combs"], 2, "It was a platinum fob chain simple and chaste in design", "She buys a fob chain to replace the old leather strap on his watch."),
      tf("c1-gift-of-the-magi-tf", "Jim sold his gold watch to buy Della’s present.", true, "I sold the watch to get the money to buy your combs.", "That is the twist: each gift is now useless, yet both show love."),
      gap("c1-gift-of-the-magi-gap", "Of all who give gifts these two were the ___.", ["wisest"], "Of all who give gifts these two were the wisest.", "The narrator calls them foolish, then says they were really the wisest givers of all."),
    ],
  },
  {
    id: "c1-lady-or-the-tiger", status: "review", origin: "bundled", level: "C1", topic: "Short story",
    title: "The Lady, or the Tiger? (Frank Stockton, 1882)",
    description: "In a strange royal court, a princess must decide whether her lover will open the door to a tiger or to another woman, and the story never says which.",
    seconds: 945.03, audioUrl: "https://archive.org/download/stories_003_librivox/lady_or_tiger_stockton_aa_64kb.mp3",
    sourceUrl: LIBRIVOX_003, sourceName: "LibriVox", attribution: librivox("Alys AtteWater", "Frank R. Stockton, “The Lady, or the Tiger?”, 1882"),
    transcript: "In the very olden time there lived a semi-barbaric king, whose ideas, though somewhat polished and sharpened by the progressiveness of distant Latin neighbors, were still large, florid, and untrammeled, as became the half of him which was barbaric.",
    words: [
      { word: "semi-barbaric", arabic: "نصف همجيّ", example: "there lived a semi-barbaric king" },
      { word: "impartial", arabic: "محايد، غير متحيّز", example: "the decrees of an impartial and incorruptible chance" },
      { word: "the accused", arabic: "المتّهم", example: "the accused subject stepped out into the amphitheater" },
      { word: "jealousy", arabic: "غيرة", example: "beneath the combined fires of despair and jealousy" },
      { word: "hesitation", arabic: "تردّد", example: "Without the slightest hesitation, he went to the door on the right" },
    ],
    questions: [
      mc("c1-lady-or-the-tiger-main", "main-idea", "What is the central question of the story?", ["Whether the king will forgive the young man", "Whether the princess sent her lover to the tiger or to the lady", "Whether the arena will be closed", "Whether the young man really loved the princess"], 1, "Which came out of the opened door,--the lady, or the tiger?", "The story ends by asking the reader to decide what the princess chose."),
      mc("c1-lady-or-the-tiger-lady", "detail", "What happens if the accused opens the door hiding the lady?", ["He is set free and leaves the kingdom", "He must fight the tiger anyway", "He is married to her immediately", "He becomes the king’s adviser"], 2, "to this lady he was immediately married, as a reward of his innocence", "The lady means innocence, and the wedding takes place at once in the arena."),
      tf("c1-lady-or-the-tiger-crime", "The young man’s ‘crime’ was loving the king’s daughter.", true, "He had loved the princess", "His only crime was daring to love the princess."),
      mc("c1-lady-or-the-tiger-sign", "detail", "Which way does the princess signal?", ["To the left", "To the right", "Straight ahead", "She does not signal"], 1, "made a slight, quick movement toward the right", "She moves her hand slightly to the right, and he opens the right-hand door."),
      mc("c1-lady-or-the-tiger-hate", "inference", "Why does the princess hate the lady behind the door?", ["The lady is the king’s favourite", "She believes the lady and her lover admired each other", "The lady once insulted her in public", "The lady knows the secret of the doors"], 1, "this fair creature throwing glances of admiration upon the person of her lover", "She has seen, or imagined, the lady looking at her lover with admiration."),
    ],
  },
  {
    id: "c1-danger-of-lying-in-bed", status: "review", origin: "bundled", level: "C1", topic: "Humour and numbers",
    title: "The Danger of Lying in Bed (Mark Twain)",
    description: "Using deliberately silly statistics, the writer ‘proves’ that beds are far more dangerous than trains.",
    seconds: 470.44, audioUrl: "https://archive.org/download/stories_003_librivox/danger_of_lying_in_bed_twain_km_64kb.mp3",
    sourceUrl: LIBRIVOX_003, sourceName: "LibriVox", attribution: librivox("Kevin McAsh", "Mark Twain, “The Danger of Lying in Bed”"),
    transcript: "The man in the ticket-office said:\n\n“Have an accident insurance ticket, also?”\n\n“No,” I said, after studying the matter over a little. “No, I believe not; I am going to be traveling by rail all day today. However, tomorrow I don’t travel. Give me one for tomorrow.”",
    words: [
      { word: "accident insurance", arabic: "تأمين ضد الحوادث", example: "But it is for accident insurance" },
      { word: "ciphering", arabic: "الحساب (قديم)", example: "I stopped buying accident tickets and went to ciphering." },
      { word: "appalling", arabic: "مروّع، صادم", example: "“This is appalling!” I said." },
      { word: "presume", arabic: "يفترض", example: "it was fair to presume that an average of 2,500 passengers a day" },
      { word: "grumble", arabic: "يتذمّر", example: "thoughtless people grumble more than is fair about railroad management" },
    ],
    questions: [
      mc("c1-danger-of-lying-in-bed-main", "main-idea", "What is the writer really doing in this piece?", ["Giving serious advice about sleep", "Using numbers in an absurd way to make readers laugh", "Complaining about a dangerous railway", "Explaining how insurance companies work"], 1, "THE PERIL LAY NOT IN TRAVELING, BUT IN STAYING AT HOME.", "Twain’s ‘proof’ is a joke: almost everyone dies in bed simply because that is where people die."),
      mc("c1-danger-of-lying-in-bed-ticket", "detail", "Why does he want insurance for the day he does NOT travel?", ["Because tomorrow is a holiday", "Because he is afraid of lying at home in bed", "Because the ticket is cheaper", "Because the clerk insists"], 1, "Lying at home in bed is the thing I am afraid of.", "He reverses common sense: home, not the train, is ‘dangerous’."),
      tf("c1-danger-of-lying-in-bed-accidents", "The writer had several railway accidents during his three years of travel.", false, "And never an accident.", "He travelled about sixty thousand miles without a single accident."),
      mc("c1-danger-of-lying-in-bed-number", "detail", "About how many people died in railroad disasters in the previous twelve months, according to his statistics?", ["Fewer than three hundred", "About three thousand", "Thirteen thousand", "One million"], 0, "less than three hundred people had really lost their lives by those disasters", "He compares fewer than 300 railway deaths with the huge number of deaths in bed."),
    ],
  },

  // ── C2 ──
  {
    id: "c2-gettysburg-address", status: "review", origin: "bundled", level: "C2", topic: "Historic speech",
    title: "The Gettysburg Address (Abraham Lincoln, 1863)",
    description: "Lincoln honours the soldiers who died at Gettysburg and asks the living to finish their work for a free nation governed by its people.",
    seconds: 157.88, audioUrl: "https://archive.org/download/gettysburg_johng_librivox/gettysburg_address_64kb.mp3",
    sourceUrl: "https://archive.org/details/gettysburg_johng_librivox", sourceName: "LibriVox", attribution: librivox("John Greenman", "Abraham Lincoln, the Gettysburg Address, 19 November 1863"),
    transcript: "Four score and seven years ago, our fathers brought forth upon this continent a new nation: conceived in liberty, and dedicated to the proposition that all men are created equal.",
    words: [
      { word: "four score", arabic: "ثمانون (score = عشرون)", example: "Four score and seven years ago" },
      { word: "conceived", arabic: "نشأ، تأسّس (فكرةً)", example: "a new nation, conceived in liberty" },
      { word: "consecrate", arabic: "يقدّس، يجعله مكاناً مقدساً", example: "The brave men, living and dead, who struggled here have consecrated it" },
      { word: "in vain", arabic: "عبثاً، دون جدوى", example: "that these dead shall not have died in vain" },
      { word: "perish", arabic: "يهلك، يزول", example: "shall not perish from the earth" },
    ],
    questions: [
      mc("c2-gettysburg-address-main", "main-idea", "What is Lincoln’s main purpose?", ["To announce the end of the war", "To honour the dead and ask the living to continue their cause", "To describe the battle in detail", "To criticise the enemy’s leaders"], 1, "It is for us the living, rather, to be dedicated here to the unfinished work", "He turns from honouring the dead to the task left for the living."),
      mc("c2-gettysburg-address-score", "vocabulary", "‘Four score and seven years ago’ means …", ["47 years ago", "87 years ago", "107 years ago", "a very long time ago"], 1, "Four score and seven years ago", "A score is twenty: four score and seven is 87 years, counting back to 1776."),
      tf("c2-gettysburg-address-tf", "Lincoln expects the world to remember his words for ever.", false, "The world will little note, nor long remember, what we say here", "He says the world will forget the speech but never what the soldiers did."),
      mc("c2-gettysburg-address-who", "detail", "According to Lincoln, who has truly made the ground sacred?", ["The president and his guests", "The brave men who fought there", "The people of Pennsylvania", "The priests at the ceremony"], 1, "The brave men, living and dead, who struggled here have consecrated it", "The soldiers, not the ceremony, have made the field sacred."),
      gap("c2-gettysburg-address-gap", "… government of the people, by the people, for the ___, shall not perish from the earth.", ["people"], "government of the people, by the people, for the people", "The famous triple phrase defines democracy."),
    ],
  },
  {
    id: "c2-jfk-inaugural", status: "review", origin: "bundled", level: "C2", topic: "Historic speech",
    title: "Kennedy’s Inaugural Address (1961, his own voice)",
    description: "A newly sworn-in president calls on Americans and the world to defend freedom, seek peace and work together against tyranny, poverty, disease and war.",
    seconds: 840.27, audioUrl: "https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d5/JFK_inaugural_address.ogg/JFK_inaugural_address.ogg.mp3",
    sourceUrl: "https://www.jfklibrary.org/asset-viewer/archives/jfkwha-001", sourceName: "John F. Kennedy Presidential Library",
    attribution: "Audio: President John F. Kennedy, 20 January 1961, White House Audio Collection, John F. Kennedy Presidential Library (public domain; file served by Wikimedia Commons). Questions and translations: EnglishCamp.",
    transcript: "We observe today not a victory of party but a celebration of freedom, symbolizing an end as well as a beginning, signifying renewal as well as change.",
    words: [
      { word: "pledge", arabic: "يتعهّد / تعهّد", example: "we pledge the loyalty of faithful friends" },
      { word: "adversary", arabic: "خصم", example: "to those nations who would make themselves our adversaries" },
      { word: "civility", arabic: "اللباقة، حسن التعامل", example: "civility is not a sign of weakness" },
      { word: "tyranny", arabic: "طغيان، استبداد", example: "the common enemies of man: tyranny, poverty, disease, and war itself" },
      { word: "endeavor", arabic: "مسعى، جهد", example: "The energy, the faith, the devotion which we bring to this endeavor" },
    ],
    questions: [
      mc("c2-jfk-inaugural-main", "main-idea", "What is the speech mainly about?", ["Reducing taxes at home", "A call to defend freedom and work for peace together", "The details of a new space programme", "Celebrating his party’s election victory"], 1, "We observe today not a victory of party but a celebration of freedom", "He says the day is about freedom, not his party, and calls for a shared struggle."),
      mc("c2-jfk-inaugural-ask", "detail", "What does Kennedy ask his fellow Americans to do?", ["Ask what their country can do for them", "Ask what they can do for their country", "Vote in every election", "Join the army"], 1, "ask not what your country can do for you. . .ask what you can do for your country", "This is the most quoted line of the speech."),
      tf("c2-jfk-inaugural-hundred", "Kennedy promises to finish all this work in his first hundred days.", false, "All this will not be finished in the first one hundred days.", "He says it may not even be finished in their lifetime: “But let us begin.”"),
      mc("c2-jfk-inaugural-negotiate", "detail", "What does he say about negotiating with rivals?", ["Never negotiate with enemies", "Negotiate only when you are stronger", "Never negotiate out of fear, but never fear to negotiate", "Leave negotiation to the United Nations"], 2, "Let us never negotiate out of fear, but let us never fear to negotiate.", "A chiasmus: the same words reversed to make a balanced point."),
      mc("c2-jfk-inaugural-tempered", "vocabulary", "A generation “tempered by war” is one that …", ["was made calmer by peace", "was hardened and strengthened by the experience of war", "has never known war", "wants to start a war"], 1, "born in this century, tempered by war", "To temper metal is to make it harder; here, war has hardened that generation."),
    ],
  },
  {
    id: "c2-tobermory", status: "review", origin: "bundled", level: "C2", topic: "Satire",
    title: "Tobermory (Saki, 1911)",
    description: "At a country-house party, a cat that has learned to speak repeats the guests’ private remarks, and panic follows.",
    seconds: 1133.56, audioUrl: "https://archive.org/download/stories_003_librivox/tobermory_saki_ianish_64kb.mp3",
    sourceUrl: LIBRIVOX_003, sourceName: "LibriVox", attribution: librivox("ianish", "Saki, “Tobermory”, 1911"),
    transcript: "“And do you really ask us to believe,” Sir Wilfrid was saying, “that you have discovered a means for instructing animals in the art of human speech, and that dear old Tobermory has proved your first successful pupil?”",
    words: [
      { word: "sceptical", arabic: "متشكّك", example: "Sir Wilfrid was more polite, but equally sceptical." },
      { word: "ventriloquism", arabic: "التكلّم البطني (إيهام بأن الصوت يأتي من مصدر آخر)", example: "some more or less adroit drawing-room ventriloquism" },
      { word: "rejoinder", arabic: "ردّ سريع وذكي", example: "was Tobermory’s rejoinder" },
      { word: "gossip", arabic: "يثرثر بأسرار الناس", example: "to go out and gossip about us in the servants’ hall" },
      { word: "crestfallen", arabic: "خائب الأمل، منكسر", example: "could hardly have felt more crestfallen than Cornelius Appin" },
    ],
    questions: [
      mc("c2-tobermory-main", "main-idea", "What is the story mainly about?", ["A scientist who cures a sick cat", "A talking cat that exposes what guests say about each other in private", "A dinner party ruined by bad food", "A hunting trip in late August"], 1, "do you mean to encourage that cat to go out and gossip about us", "Tobermory repeats private remarks, and the guests fear what else he knows."),
      mc("c2-tobermory-years", "detail", "How long has Mr. Appin worked on teaching animals to speak?", ["Eight or nine months", "One week", "Seventeen years", "Since childhood"], 2, "It is a problem at which I have worked for the last seventeen years", "Seventeen years of work; success only in the last eight or nine months."),
      tf("c2-tobermory-tf", "The guests are delighted that Tobermory can repeat what he has overheard.", false, "The panic had indeed become general.", "They are terrified, because the cat has seen and heard far too much."),
      mc("c2-tobermory-satire", "inference", "What is Saki mainly making fun of?", ["The cruelty of cats", "Polite society people who say unkind things in private and fear being exposed", "Scientists who refuse to share discoveries", "Country life in winter"], 1, "Sir Wilfrid protested that you were the most brainless woman of his acquaintance", "The comedy comes from the gap between the guests’ politeness and their private opinions."),
    ],
  },
];
