import type { ShadowLesson } from "./shadowing";

/**
 * C1–C2 speech shadowing, approved by the owner on 10 December 2026 as the one exception to the short-conversation
 * rule: public-domain speech excerpts by one speaker, C1–C2 only, under a minute each, with every line timed.
 * Source: President Kennedy's inaugural address, 20 January 1961, uploaded by the John F. Kennedy Library
 * Foundation (video d6sGMV60Xc4, 15:30). Line timings come from that upload's human captions, read on
 * 10 December 2026; line text follows the official transcript. Each lesson waits for the owner's review.
 */
const base = { videoId: "d6sGMV60Xc4", sourceDuration: 930, kind: "speech" as const, review: true as const, channel: "John F. Kennedy Library Foundation", sourceUrl: "https://www.jfklibrary.org/asset-viewer/archives/jfkwha-001" };
const clip = (start: number, end: number) => ({ clipStart: start, clipEnd: end, duration: end - start });

export const SPEECH_SHADOW_LESSONS: ShadowLesson[] = [
  // ── C1 ──
  {
    ...base, ...clip(817, 864), id: "c1-ask-not", level: "C1", title: "JFK: “Ask not what your country can do for you”",
    topics: ["Historic speech", "Civic duty"],
    focus: "Hear a famous contrast built on reversed word order: ask not what …, ask what ….",
    task: "Shadow each line at the speaker’s pace, then make your own version: Ask not what … can do for you; ask what you can do for ….",
    lines: [
      { text: "The energy, the faith, the devotion which we bring to this endeavor will light our country and all who serve it.", ar: "الطاقة والإيمان والإخلاص التي نُقبل بها على هذا المسعى ستنير بلادنا وكل من يخدمها.", start: 817, end: 828 },
      { text: "And the glow from that fire can truly light the world.", ar: "ووهج تلك النار قادر حقاً على أن ينير العالم.", start: 828, end: 834 },
      { text: "And so, my fellow Americans, ask not what your country can do for you.", ar: "ولذلك، يا مواطنيّ الأمريكيين، لا تسألوا ماذا يمكن لبلدكم أن يفعل لكم.", start: 834, end: 842 },
      { text: "Ask what you can do for your country.", ar: "بل اسألوا ماذا يمكنكم أن تفعلوا لبلدكم.", start: 842, end: 844 },
      { text: "My fellow citizens of the world, ask not what America will do for you, but what together we can do for the freedom of man.", ar: "يا مواطني العالم، لا تسألوا ماذا ستفعل أمريكا لكم، بل ماذا يمكننا أن نفعل معاً من أجل حرية الإنسان.", start: 848, end: 864 },
    ],
  },
  {
    ...base, ...clip(216, 253), id: "c1-pay-any-price", level: "C1", title: "JFK: “Pay any price, bear any burden”",
    topics: ["Historic speech", "Rhythm and lists"],
    focus: "Hear a list of five short verb phrases with the same pattern and a steady, rising rhythm.",
    task: "Shadow the list without pausing between the phrases, then build your own five-part list about a goal you have.",
    lines: [
      { text: "Let every nation know, whether it wishes us well or ill,", ar: "لتعلم كل أمة، سواء تمنّت لنا الخير أو الشر،", start: 216, end: 226 },
      { text: "that we shall pay any price, bear any burden,", ar: "أننا سندفع أي ثمن، ونتحمّل أي عبء،", start: 226, end: 232 },
      { text: "meet any hardship, support any friend, oppose any foe, to assure the survival and the success of liberty.", ar: "ونواجه أي مشقة، وندعم أي صديق، ونتصدّى لأي عدو، لضمان بقاء الحرية ونجاحها.", start: 232, end: 244 },
      { text: "This much we pledge, and more.", ar: "هذا ما نتعهّد به، بل وأكثر.", start: 247, end: 253 },
    ],
  },
  {
    ...base, ...clip(660, 699), id: "c1-let-us-begin", level: "C1", title: "JFK: “But let us begin”",
    topics: ["Historic speech", "Patience"],
    focus: "Hear how a long build-up with nor … nor … ends in a very short sentence for effect.",
    task: "Shadow the long lines smoothly, pause, then say the short line slowly and clearly.",
    lines: [
      { text: "All this will not be finished in the first one hundred days, nor will it be finished in the first one thousand days,", ar: "لن يكتمل كل هذا في الأيام المئة الأولى، ولن يكتمل في الأيام الألف الأولى،", start: 660, end: 670 },
      { text: "nor in the life of this administration, nor even perhaps in our lifetime on this planet.", ar: "ولا في عمر هذه الإدارة، بل ربما ولا في حياتنا على هذا الكوكب.", start: 670, end: 678 },
      { text: "But let us begin.", ar: "لكن لنبدأ.", start: 678, end: 682 },
      { text: "In your hands, my fellow citizens, more than mine,", ar: "بين أيديكم، يا مواطنيّ، أكثر مما هو بين يديّ،", start: 685, end: 693 },
      { text: "will rest the final success or failure of our course.", ar: "سيتقرّر النجاح أو الفشل النهائي لمسيرتنا.", start: 693, end: 699 },
    ],
  },

  // ── C2 ──
  {
    ...base, ...clip(539, 574), id: "c2-never-fear-to-negotiate", level: "C2", title: "JFK: “Let us never fear to negotiate”",
    topics: ["Historic speech", "Diplomacy"],
    focus: "Hear chiasmus, the same words reversed for effect, and the stress on contrasting words such as unite and divide.",
    task: "Shadow each line, then explain in your own words why “never negotiate out of fear” and “never fear to negotiate” do not mean the same thing.",
    lines: [
      { text: "So let us begin anew, remembering on both sides that civility is not a sign of weakness, and sincerity is always subject to proof.", ar: "فلنبدأ من جديد، متذكّرين من الجانبين أن اللباقة ليست علامة ضعف، وأن الصدق يحتاج دائماً إلى برهان.", start: 539, end: 552 },
      { text: "Let us never negotiate out of fear, but let us never fear to negotiate.", ar: "لا نتفاوض أبداً بدافع الخوف، لكن لا نخاف أبداً من التفاوض.", start: 552, end: 559 },
      { text: "Let both sides explore what problems unite us instead of belaboring those problems which divide us.", ar: "ليبحث الجانبان في المشكلات التي توحّدنا بدل الإطالة في المشكلات التي تفرّقنا.", start: 563, end: 574 },
    ],
  },
  {
    ...base, ...clip(165, 212), id: "c2-torch-passed", level: "C2", title: "JFK: “The torch has been passed”",
    topics: ["Historic speech", "Generations"],
    focus: "Follow a long sentence built from stacked phrases: born in …, tempered by …, disciplined by …, proud of ….",
    task: "Shadow each phrase group, pausing only at the commas, then describe your own generation with three phrases like these.",
    lines: [
      { text: "Let the word go forth from this time and place, to friend and foe alike,", ar: "لتنطلق الكلمة من هذا الزمان والمكان، إلى الصديق والعدو على السواء،", start: 165, end: 173 },
      { text: "that the torch has been passed to a new generation of Americans, born in this century, tempered by war,", ar: "بأن الشعلة قد سُلّمت إلى جيل جديد من الأمريكيين، وُلد في هذا القرن، وصقلته الحرب،", start: 173, end: 185 },
      { text: "disciplined by a hard and bitter peace, proud of our ancient heritage, and unwilling to witness", ar: "وهذّبه سلامٌ قاسٍ ومرير، فخورٍ بإرثنا العريق، وغير مستعدٍ لأن يشهد", start: 185, end: 194 },
      { text: "or permit the slow undoing of those human rights", ar: "أو يسمح بالتآكل البطيء لحقوق الإنسان تلك", start: 194, end: 202 },
      { text: "to which this nation has always been committed, and to which we are committed today at home and around the world.", ar: "التي التزمت بها هذه الأمة دائماً، والتي نلتزم بها اليوم في الداخل وفي أنحاء العالم.", start: 202, end: 212 },
    ],
  },
  {
    ...base, ...clip(122, 165), id: "c2-world-very-different", level: "C2", title: "JFK: “The world is very different now”",
    topics: ["Historic speech", "Contrast"],
    focus: "Hear balanced contrasts (all forms of human poverty / all forms of human life; not from … but from …) and a long sentence held together by a dash.",
    task: "Shadow each line, then paraphrase the second line in simple English and say why it is both hopeful and frightening.",
    lines: [
      { text: "The world is very different now.", ar: "العالم مختلف جداً الآن.", start: 122, end: 125 },
      { text: "For man holds in his mortal hands the power to abolish all forms of human poverty and all forms of human life.", ar: "فالإنسان يملك بين يديه الفانيتين القدرة على القضاء على كل أشكال الفقر البشري وعلى كل أشكال الحياة البشرية.", start: 125, end: 138 },
      { text: "And yet the same revolutionary beliefs for which our forebears fought are still at issue around the globe, the belief that the rights of man come not from the generosity of the state, but from the hand of God.", ar: "ومع ذلك، فإن المعتقدات الثورية نفسها التي حارب من أجلها أسلافنا لا تزال موضع نقاش في أنحاء العالم: الاعتقاد بأن حقوق الإنسان لا تأتي من كرم الدولة، بل من يد الله.", start: 138, end: 158 },
      { text: "We dare not forget today that we are the heirs of that first revolution.", ar: "لا نجرؤ على أن ننسى اليوم أننا ورثة تلك الثورة الأولى.", start: 158, end: 165 },
    ],
  },
];
