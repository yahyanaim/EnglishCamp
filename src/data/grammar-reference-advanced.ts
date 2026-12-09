import type { CheatItem } from './grammar-cheat-sheet';
import type { GrammarLesson } from './grammar-reference-more';

/**
 * C1 and C2 Grammar Reference lessons. Original EnglishCamp explanations and examples, written for the
 * advanced steps of the study plan. Each lesson carries `review: true` until the owner approves it in
 * Admin › Content; learners do not see it before then.
 */
const part = (title: string, formation: string, examples: string[], notes?: string[]): CheatItem => ({ title, formation, examples: examples.map(en => ({ en })), ...(notes ? { notes } : {}) });
const lesson = (id: string, level: 'C1' | 'C2', title: string, intro: string, content: CheatItem[]): GrammarLesson => ({ id, level, title, intro, content, review: true });

export const GRAMMAR_ADVANCED: GrammarLesson[] = [
  // ---------- C1 ----------
  lesson('c1-inversion', 'C1', 'Inversion for emphasis', 'After certain negative or limiting words at the start of a sentence, English swaps the subject and the auxiliary, as in a question. The effect is formal and emphatic, typical of speeches, essays and storytelling.', [
    part('Negative adverbials', 'Never / Rarely / Seldom / At no time + auxiliary + subject + verb.', ['Never have I seen such a crowd at a local match.', 'Rarely does the committee agree on anything so quickly.'], ['If there is no auxiliary, add do / does / did: Seldom did she complain.']),
    part('Not only … but also', 'Not only + auxiliary + subject …, but + subject + also …', ['Not only did the plan save money, but it also cut emissions.', 'Not only is the flat small, but it is also very noisy.']),
    part('Time sequences', 'Hardly / Scarcely … when; No sooner … than. Usually with the past perfect.', ['Hardly had we sat down when the fire alarm went off.', 'No sooner had the film started than the power failed.'], ['Do not mix the pairs: no sooner … than, hardly … when.']),
    part('Only and little', 'Only then / Only when … / Only after … / Little + auxiliary + subject.', ['Only when the results came out did we realise our mistake.', 'Little did they know that the meeting was being recorded.'], ['With only when / only after, the inversion is in the main clause, not in the time clause.']),
  ]),
  lesson('c1-cleft-sentences', 'C1', 'Cleft sentences: it-clefts and what-clefts', 'A cleft sentence splits one idea into two clauses to put the focus on a particular part. It is very common in speech and in writing that needs to correct, contrast or highlight information.', [
    part('It-clefts', 'It + be + focused part + that / who + rest of the sentence.', ['It was Samira who solved the problem, not her manager.', 'It’s the cost that worries me, not the timing.'], ['Use who for people and that for everything else; that is also possible for people in speech.']),
    part('What-clefts', 'What + clause + be + focused part.', ['What we need is a clear deadline.', 'What surprised me was how calm everyone stayed.']),
    part('Clefts focusing on actions', 'What + subject + do / did + be + (to) infinitive.', ['What she did was call every client personally.', 'What you should do is ask for the agreement in writing.']),
    part('Other focusing structures', 'All / The thing / The reason / The place + clause + be …', ['All I want is a quiet weekend.', 'The reason I left was the long commute.'], ['All (= the only thing) is stronger than what: All I said was hello.']),
  ]),
  lesson('c1-mixed-conditionals', 'C1', 'Mixed conditionals and alternatives to if', 'Real situations do not always fit the four basic conditionals. Mixed conditionals connect a past condition to a present result (or the reverse), and several formal words can replace if.', [
    part('Past condition, present result', 'If + past perfect, would + infinitive.', ['If I had accepted that job, I would be living in Dubai now.', 'If she hadn’t missed the train, she would be here already.']),
    part('Present condition, past result', 'If + past simple, would have + past participle.', ['If he were more organised, he wouldn’t have forgotten the meeting.', 'If I didn’t trust you, I wouldn’t have lent you the car.']),
    part('Alternatives to if', 'provided / providing (that), as long as, on condition that, unless, supposing, but for.', ['You can borrow the laptop provided that you return it by Friday.', 'But for your help, we would never have finished on time.'], ['Unless = if … not: We’ll miss the bus unless we leave now.']),
    part('Formal conditionals with inversion', 'Should / Were / Had + subject instead of if.', ['Should you need any further information, please contact me.', 'Had we known about the strike, we would have driven.'], ['Were + subject + to infinitive describes an unlikely future: Were the company to close, hundreds would lose their jobs.']),
  ]),
  lesson('c1-participle-clauses', 'C1', 'Participle clauses', 'Participle clauses pack information into fewer words. They are typical of written English and help you vary your sentences, but the subject of the participle must be the same as the subject of the main clause.', [
    part('Present participle (-ing)', 'Shows actions at the same time, or a reason.', ['Walking along the beach, we found an old bottle.', 'Feeling unwell, he went home early.']),
    part('Perfect participle', 'Having + past participle: one action finished before another.', ['Having finished the report, she sent it to her manager.', 'Having lived abroad for years, he speaks three languages.']),
    part('Past participle (passive meaning)', 'Past participle at the start or after a noun.', ['Built in 1920, the theatre is now a protected monument.', 'The evidence presented in court was convincing.']),
    part('Negatives and the dangling participle', 'Put not before the participle. Check that both clauses share the subject.', ['Not knowing the area, we used a map.', 'Arriving late, I found the door locked. (not: Arriving late, the door was locked.)'], ['A dangling participle sounds wrong or funny because the door cannot arrive.']),
  ]),
  lesson('c1-passive-reporting', 'C1', 'Reporting with the passive and causatives', 'Formal English often reports what people say or believe without naming them, and uses causative structures to show that someone else did a job for us.', [
    part('It + passive + that clause', 'It is said / believed / reported / thought that …', ['It is believed that the fire started in the kitchen.', 'It was reported that the talks had collapsed.']),
    part('Subject + passive + to infinitive', 'Subject + is said / thought / expected + to infinitive (or to have + past participle for the past).', ['The minister is expected to resign this week.', 'The painting is thought to have been stolen in 1990.'], ['Use to have + past participle when the belief is now but the event is past.']),
    part('Have / get something done', 'have / get + object + past participle: someone else does it for you.', ['We’re having the kitchen painted next month.', 'I need to get my passport renewed before the trip.'], ['Get is more informal and can suggest effort.']),
    part('Have something happen (experience)', 'have + object + past participle for unwanted events.', ['She had her bag stolen on the metro.', 'They had their flight cancelled twice.']),
  ]),
  lesson('c1-past-speculation', 'C1', 'Speculating about the past and hedging', 'Modal perfects let you draw conclusions about past events, and hedging language helps you sound careful and academic rather than over-confident.', [
    part('Certainty and impossibility', 'must have / can’t have / couldn’t have + past participle.', ['The road is wet: it must have rained in the night.', 'He can’t have seen us; he was looking the other way.'], ['The opposite of must have is can’t have, not mustn’t have.']),
    part('Possibility', 'may / might / could have + past participle.', ['She might have taken the earlier train.', 'The email could have gone to your spam folder.']),
    part('Criticism and regret', 'should / ought to have, needn’t have + past participle.', ['You should have told me you were ill.', 'We needn’t have booked: the restaurant was empty.'], ['Needn’t have done = you did it, but it was unnecessary. Didn’t need to = it was unnecessary (you may not have done it).']),
    part('Hedging', 'appear / seem to, tend to, is likely to, it would seem that, arguably.', ['The policy appears to have reduced unemployment.', 'Younger users tend to prefer video content.'], ['Hedging is expected in essays and reports, where absolute claims sound unreliable.']),
  ]),

  // ---------- C2 ----------
  lesson('c2-subjunctive-formal', 'C2', 'The subjunctive and formal structures', 'The subjunctive uses the base form of the verb for every subject. It survives mainly in formal English after words of demand or importance, and in a number of fixed expressions.', [
    part('Mandative subjunctive', 'insist / recommend / demand / propose + that + subject + base form.', ['The board insisted that the director resign immediately.', 'We recommend that every applicant be interviewed twice.'], ['No -s for he / she / it and no tense change: that he resign, that it be reviewed.']),
    part('After adjectives of importance', 'It is essential / vital / crucial / imperative that + subject + base form.', ['It is essential that the patient not eat before surgery.', 'It is vital that every vote be counted.'], ['The negative is not + base form: that he not be informed. British English often uses should instead: that he should not be informed.']),
    part('Were-subjunctive', 'were for all subjects in hypothetical clauses.', ['If I were in your position, I would decline the offer.', 'She acts as though she were the owner of the company.']),
    part('Fixed expressions', 'Formulaic phrases with the subjunctive.', ['Be that as it may, we must meet the deadline.', 'We can work at the weekend, if need be.'], ['Others: so be it, come what may, suffice it to say, God save the King.']),
  ]),
  lesson('c2-ellipsis-substitution', 'C2', 'Ellipsis and substitution', 'Fluent speakers avoid repeating words. They leave words out (ellipsis) or replace them with short forms (substitution), which makes speech and writing more natural and cohesive.', [
    part('Substituting clauses: so and not', 'think / hope / expect / suppose / be afraid + so / not.', ['Will the shop be open? — I think so.', 'Is it going to rain? — I hope not.'], ['With think and expect, I don’t think so is more common than I think not.']),
    part('Do so, do it, do that', 'Replace a verb phrase with do so (formal) or do it / that.', ['The council promised to repair the road, but it has yet to do so.', 'I asked him to call the bank, and he did that straight away.']),
    part('One and ones', 'Replace a countable noun already mentioned.', ['This laptop is too slow; I need a faster one.', 'The red apples are sweeter than the green ones.']),
    part('Ellipsis after auxiliaries and to', 'Keep the auxiliary or to and drop the rest.', ['She said she would help, and she has.', 'I didn’t want to go, but I had to.'], ['After a modal or to, do not repeat the verb: Can you come? — I’d love to (not I’d love to come, which is correct but less natural).']),
  ]),
  lesson('c2-nominalisation', 'C2', 'Nominalisation in academic and formal writing', 'Nominalisation turns verbs and adjectives into nouns. It makes writing denser, more objective and more formal, which is why it dominates academic articles, reports and official documents.', [
    part('From verb to noun', 'Change the verb into a noun phrase and build the sentence around it.', ['The government reduced taxes, which helped businesses. → The reduction in taxes helped businesses.', 'Prices rose quickly. → There was a rapid rise in prices.']),
    part('From adjective to noun', 'Turn a description into a concept.', ['The building was unsafe, so it was closed. → The building’s lack of safety led to its closure.', 'People are aware of the risk. → Awareness of the risk is high.']),
    part('Linking nominal phrases', 'Use verbs such as lead to, result in, cause, contribute to between noun phrases.', ['The introduction of the new law led to a sharp decline in accidents.', 'A lack of investment contributed to the failure of the project.']),
    part('Using it with judgement', 'Balance noun phrases with clear verbs to stay readable.', ['Too dense: The implementation of the improvement of the evaluation of staff performance …', 'Clearer: Improving how we evaluate staff performance …'], ['Too much nominalisation makes text heavy and vague. Ask who does what.']),
  ]),
  lesson('c2-fronting-emphasis', 'C2', 'Fronting and advanced emphasis', 'Moving an element to the front of a sentence, or using special structures, gives prominence to an idea and creates a strong, sophisticated style.', [
    part('Such and so', 'Such + be + noun phrase + that …; So + adjective + be + subject + that …', ['Such was the demand that the tickets sold out in an hour.', 'So severe was the storm that the airport closed.']),
    part('Concessive fronting', 'Adjective / adverb / verb + as / though + subject + verb.', ['Tired as she was, she finished the race.', 'Try as I might, I couldn’t open the jar.'], ['Much as I admire his work, I can’t agree with him. (= Although I admire his work very much)']),
    part('Fronting objects and complements', 'Put the object or complement first for contrast.', ['That kind of behaviour I simply will not accept.', 'Gone are the days when a degree guaranteed a job.'], ['With place and movement adverbials, the full verb can come before the subject: Into the room walked the director.']),
    part('Emphatic do and intensifiers', 'do / does / did + base form; the very, whatsoever, by no means.', ['I did warn you about the traffic.', 'There is no evidence whatsoever to support the claim.']),
  ]),
  lesson('c2-stance-markers', 'C2', 'Stance and attitude markers', 'Stance markers show the writer’s or speaker’s attitude: how certain they are, how they evaluate an idea and how they want it to be read. Using them precisely is a sign of a proficient user.', [
    part('Degree of certainty', 'undoubtedly, conceivably, presumably, in all likelihood.', ['Presumably the train was delayed by the snow.', 'In all likelihood, the merger will be approved.']),
    part('Evaluation', 'admittedly, arguably, regrettably, ironically, tellingly.', ['Admittedly, the plan is expensive, but the alternatives are worse.', 'Ironically, the anti-noise campaign was launched with a loud concert.'], ['Admittedly concedes a point before you argue against it.']),
    part('Framing and limiting claims', 'broadly speaking, by and large, to some extent, strictly speaking.', ['By and large, the reforms have been welcomed.', 'Strictly speaking, a tomato is a fruit.']),
    part('Signalling the obvious or the unexpected', 'needless to say, it goes without saying, oddly enough, surprisingly.', ['Needless to say, the results must remain confidential.', 'Oddly enough, sales rose during the strike.'], ['Do not overuse these markers: one or two per paragraph is usually enough.']),
  ]),
  lesson('c2-future-in-the-past', 'C2', 'The future seen from the past', 'Sometimes we describe events that were still in the future at a past moment: plans, predictions, and fates that we now know. English has several precise ways to express this.', [
    part('Was / were going to', 'Plans or predictions in the past, often unfulfilled.', ['We were going to fly, but the tickets were too expensive.', 'I knew it was going to rain.']),
    part('Would as future in the past', 'Reported predictions and narrative looking ahead.', ['She promised she would call as soon as she landed.', 'Little did he know that this meeting would change his life.']),
    part('Was / were to and was about to', 'Was / were to = what was destined or arranged; was about to = something very near.', ['He was to become the youngest mayor in the city’s history.', 'I was about to leave when the phone rang.'], ['Was / were to have + past participle = an arrangement that did not happen: The concert was to have taken place in May.']),
    part('Past continuous for arrangements', 'Fixed arrangements seen from the past.', ['She was meeting the client the next morning, so she went to bed early.', 'They were getting married in June, but they postponed the wedding.']),
  ]),
];
