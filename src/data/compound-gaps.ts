/**
 * Compound words in context: each question is a sentence with a gap and four words from the same family (formal
 * "there-/where-" words, every-/any-/some- words, or linking words), so the learner chooses by meaning and grammar,
 * not by spotting the word in the question. Only one option fits each sentence; the other three are chosen so they
 * are wrong there (spec section 16: one key, plausible distractors of the same kind, nothing in the prompt gives the
 * answer away). Original sentences, based on the examples of the Compound Adverbs lesson.
 */
export type CompoundGap = { sentence: string; answer: string; options: [string, string, string, string]; why: string };

export const COMPOUND_GAPS: CompoundGap[] = [
  // Formal there-/where-/here- words
  { sentence: "The contract clearly states the terms and the consequences ___.", answer: "thereof", options: ["thereof", "thereby", "whereupon", "hereinafter"], why: "thereof = of it or of them: the consequences of the terms." },
  { sentence: "She invested in training for her staff, ___ improving overall productivity.", answer: "thereby", options: ["thereby", "thereof", "whereof", "hereinafter"], why: "thereby = by doing that: the training is how productivity improved." },
  { sentence: "The report lists the key areas ___ the company needs to improve.", answer: "wherein", options: ["wherein", "thereof", "thereafter", "henceforth"], why: "wherein = in which: the areas in which the company needs to improve." },
  { sentence: "We need a system ___ employees can give feedback anonymously.", answer: "whereby", options: ["whereby", "thereof", "thereafter", "whereupon"], why: "whereby = by which: the system by which employees give feedback." },
  { sentence: "The company (___ called 'the Client') agrees to the following terms.", answer: "hereinafter", options: ["hereinafter", "thereupon", "whereof", "therewith"], why: "hereinafter = from this point on in this document: the name used later in the contract." },
  { sentence: "The agreement was signed on 1 June. Shortly ___, work began on the project.", answer: "thereafter", options: ["thereafter", "thereof", "whereby", "wherein"], why: "thereafter = after that: shortly after the signing." },
  { sentence: "The manager gave the instruction, and ___ the team began making the changes.", answer: "thereupon", options: ["thereupon", "thereof", "whereby", "hereinafter"], why: "thereupon = immediately after that and because of it." },
  { sentence: "The application form and the documents sent ___ must arrive by Friday.", answer: "therewith", options: ["therewith", "thereby", "whereupon", "whereof"], why: "therewith = with it: the documents sent with the form." },
  { sentence: "The witness gave her evidence, ___ the court stopped for the day.", answer: "whereupon", options: ["whereupon", "whereof", "hereinafter", "therewith"], why: "whereupon = immediately after which: the court stopped right after her evidence." },
  { sentence: "In witness ___, the parties have signed this agreement.", answer: "whereof", options: ["whereof", "wherein", "thereafter", "henceforth"], why: "in witness whereof = as proof of this: a fixed phrase at the end of contracts." },
  { sentence: "___, all employees must send their timesheets by Friday at noon.", answer: "Henceforth", options: ["Henceforth", "Thereof", "Whereof", "Wherein"], why: "henceforth = from now on: a new rule that starts now." },
  { sentence: "___ the budget cuts, the project was finished on time.", answer: "Notwithstanding", options: ["Notwithstanding", "Moreover", "Therefore", "Meanwhile"], why: "notwithstanding = in spite of; only it can come straight before a noun (the budget cuts)." },
  // every-/any-/some- words and other everyday compounds
  { sentence: "___ in the office got an invitation to the conference.", answer: "Everyone", options: ["Everyone", "Everything", "Anywhere", "Somehow"], why: "everyone = all the people; an invitation goes to people." },
  { sentence: "I checked ___ on the list before we left for the airport.", answer: "everything", options: ["everything", "anywhere", "somehow", "throughout"], why: "everything = all the things on the list." },
  { sentence: "I can't find my keys ___. Have you seen them?", answer: "anywhere", options: ["anywhere", "somewhere", "everything", "everyone"], why: "In negative sentences (can't) we normally use anywhere, not somewhere." },
  { sentence: "We'll finish the project ___, even if we have to work late every night.", answer: "somehow", options: ["somehow", "anywhere", "everyone", "whereas"], why: "somehow = in some way, we don't know how yet." },
  { sentence: "___ you need for the trip is packed in this suitcase.", answer: "Everything", options: ["Everything", "Everyone", "Anywhere", "Somehow"], why: "everything = all the things; things go in a suitcase, people don't." },
  { sentence: "The company grew steadily ___ the 1990s.", answer: "throughout", options: ["throughout", "overall", "whereas", "meanwhile"], why: "throughout = during the whole of a period; it comes before a noun (the 1990s)." },
  { sentence: "___, the event was a great success despite a few small problems.", answer: "Overall", options: ["Overall", "Whereas", "Anywhere", "Everyone"], why: "overall = when you think about everything together." },
  // Linking words
  { sentence: "The evidence was clear. ___, the jury found him guilty.", answer: "Therefore", options: ["Therefore", "Nevertheless", "Otherwise", "Whereas"], why: "therefore = for that reason: clear evidence led to the decision." },
  { sentence: "The first offer was expensive, ___ the second one was quite cheap.", answer: "whereas", options: ["whereas", "therefore", "moreover", "otherwise"], why: "whereas shows a contrast between two facts in one sentence." },
  { sentence: "The director was meeting investors. ___, the team was preparing the launch.", answer: "Meanwhile", options: ["Meanwhile", "Therefore", "Otherwise", "Notwithstanding"], why: "meanwhile = at the same time." },
  { sentence: "The weather was terrible. ___, the festival went ahead as planned.", answer: "Nevertheless", options: ["Nevertheless", "Therefore", "Moreover", "Otherwise"], why: "nevertheless = but still: a surprising result after a problem." },
  { sentence: "The candidate has the right experience. ___, she speaks three languages.", answer: "Moreover", options: ["Moreover", "Nevertheless", "Otherwise", "Therefore"], why: "moreover adds another point that supports the first one." },
  { sentence: "You should leave now. ___, you'll be stuck in traffic for hours.", answer: "Otherwise", options: ["Otherwise", "Moreover", "Therefore", "Meanwhile"], why: "otherwise = if you don't: what happens if you stay." },
  { sentence: "The app is easy to use. ___, it works on all major smartphones.", answer: "Furthermore", options: ["Furthermore", "Otherwise", "Therefore", "Whereas"], why: "furthermore adds another point in the same direction." },
  { sentence: "He had little experience. ___, he was offered the job.", answer: "Nevertheless", options: ["Nevertheless", "Therefore", "Meanwhile", "Whereas"], why: "nevertheless = but still: he got the job although he had little experience." },
  { sentence: "The company started in 2010. ___, it grew quickly across Europe.", answer: "Thereafter", options: ["Thereafter", "Whereof", "Wherein", "Otherwise"], why: "thereafter = after that time." },
];
