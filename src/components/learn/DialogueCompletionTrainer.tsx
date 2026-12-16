"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

const DIALOGUES: { context: string; lines: string[]; blankIndex: number; answer: string; options: string[] }[] = [
  { context: "At the Restaurant", lines: ["Good evening, a table for two please.", "Of course. Right this way.", "The menu, please.", "Are you ready to order?", "I'll have the Margherita pizza.", null!, "And I'll have the salad.", "Very good."], blankIndex: 5, answer: "And for you?", options: ["And for you?", "How much is that?", "Is it good?", "Can I pay please?"] },
  { context: "On the Street", lines: ["Excuse me, where is the station?", "Go straight ahead.", null!, "About five minutes.", "Thank you very much!", "You're welcome."], blankIndex: 2, answer: "How far is it?", options: ["How far is it?", "Where is the cinema?", "Is it expensive?", "When does the bus come?"] },
  { context: "At the Hotel", lines: ["Good day, I have a reservation.", "Under what name?", "Smith.", null!, "Yes, here is your key. Room 304.", "Thank you."], blankIndex: 3, answer: "Oh yes, a single room for three nights.", options: ["Oh yes, a single room for three nights.", "The room is too small.", "I would like to pay please.", "Do you have another hotel?"] },
  { context: "At the Doctor's", lines: [null!, "I have a sore throat and a cough.", "How long has this been going on?", "For three days.", "Let's do a check-up.", null!], blankIndex: 0, answer: "Good morning, what seems to be the problem?", options: ["Good morning, what seems to be the problem?", "Sorry, we're closed.", "Please have a seat.", "Call the ambulance!"] },
  { context: "At the Supermarket", lines: ["Do you have fresh bread?", "Yes, over there in the bakery section.", null!, "That will be 2.50 pounds please.", "Here you go.", "Thank you and have a nice day!"], blankIndex: 2, answer: "I'll take four pieces.", options: ["I'll take four pieces.", "Those are expensive.", "Where is the cheese?", "Do you have cake too?"] },
  { context: "At School", lines: ["Mr. Smith, I forgot my homework.", "That's the third time.", null!, "I have a lot to do for other subjects.", "You need to organize yourself better.", "Yes, you're right."], blankIndex: 2, answer: "I'm sorry, I didn't have time.", options: ["I'm sorry, I didn't have time.", "Homework is boring.", "I don't feel like it.", "Can you help me?"] },
  { context: "At the Party", lines: ["Hi, I'm Lisa.", "Nice to meet you, I'm Tom.", "Do you come to parties like this often?", null!, "I study medicine.", "Oh, interesting!"], blankIndex: 3, answer: "Not very often. What do you do for work?", options: ["Not very often. What do you do for work?", "No, the music is too loud.", "I want to go home.", "Is that your car?"] },
  { context: "On the Train", lines: ["Is this seat free?", null!, "Great, thanks. Are you going to London too?", "Yes, I'm visiting my family.", "How long is the journey?", "About four hours."], blankIndex: 1, answer: "Yes, of course, please take a seat.", options: ["Yes, of course, please take a seat.", "No, it's taken.", "London is far away.", "I don't have a ticket."] },
  { context: "At a Job Interview", lines: ["Tell me about yourself.", "I studied business and worked at a bank for three years.", null!, "I want to make a career change.", "And why do you want to work for us?", "Because your company is very innovative."], blankIndex: 2, answer: "And why did you apply?", options: ["And why did you apply?", "That's not important.", "I don't like banks.", "Can we finish?"] },
  { context: "At the Café", lines: ["What can I get for you?", "A cappuccino and a piece of cheesecake, please.", null!, "Here you go.", "Thank you.", "Enjoy!"], blankIndex: 2, answer: "Coming right up. That's 6.50 pounds.", options: ["Coming right up. That's 6.50 pounds.", "Sorry, we don't have cake.", "There's no coffee.", "You have to wait outside."] },
];

const toChoice = (x: (typeof DIALOGUES)[number]) => ({ text: x.context, options: x.options, answer: x.answer, lines: x.lines, blank: x.blankIndex, why: `The missing line is: "${x.answer}"` });

/** Dialogue completion: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function DialogueCompletionTrainer() {
  return <ChoicePractice title="Dialogue completion" instruction="Choose the line that completes the conversation" items={DIALOGUES} toChoice={toChoice} count={10} xp={10}
    progressId={i => `dialogue-${i}`} error={{ question: x => `Dialogue: ${x.text}`, source: "dialogue", sourceId: i => `dialogue-${i}` }} />;
}
