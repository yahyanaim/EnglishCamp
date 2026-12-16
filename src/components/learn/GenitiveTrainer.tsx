"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type GenitiveItem = { sentence: string; blank: string; options: string[]; explanation: string };

const ITEMS: GenitiveItem[] = [
  { sentence: "That is ___ car.", blank: "my father's", options: ["my father's", "my father", "fathers", "the father"], explanation: "Possessive with 's: 'my father's car' = the car of my father" },
  { sentence: "The roof ___ is red.", blank: "of the house", options: ["of the house", "the house", "houses", "the houses"], explanation: "'of' for possession: 'the roof of the house'" },
  { sentence: "___ name is Anna.", blank: "The neighbor's", options: ["The neighbor's", "The neighbor", "Neighbors", "A neighbor"], explanation: "Possessive with 's: 'The neighbor’s name' means the name of the neighbor" },
  { sentence: "That is ___ dog.", blank: "the child's", options: ["the child's", "the child", "the children", "childrens"], explanation: "Possessive with 's: 'the child's dog' = the dog of the child" },
  { sentence: "The books ___ are new.", blank: "of the students", options: ["of the students", "the students", "students", "student's"], explanation: "'of' for plural possession: 'the books of the students'" },
  { sentence: "___ room is very big.", blank: "My sister's", options: ["My sister's", "My sister", "Sisters", "A sister"], explanation: "Possessive with 's: 'my sister's room' = the room of my sister" },
  { sentence: "The opinion ___ is important.", blank: "of the doctor", options: ["of the doctor", "the doctor", "doctors", "a doctor"], explanation: "'of' for possession: 'the opinion of the doctor'" },
  { sentence: "This is the beginning ___", blank: "of the story", options: ["of the story", "the story", "the stories", "a story"], explanation: "'of' for abstract possession: 'the beginning of the story'" },
  { sentence: "The work ___ is hard.", blank: "of the teacher", options: ["of the teacher", "the teacher", "teachers", "a teacher"], explanation: "'of' for possession: 'the work of the teacher'" },
  { sentence: "___ cooking is great.", blank: "My girlfriend's", options: ["My girlfriend's", "My girlfriend", "Girlfriends", "A girlfriend"], explanation: "Possessive with 's: 'my girlfriend's cooking' = the cooking of my girlfriend" },
  { sentence: "The end ___ was sad.", blank: "of the film", options: ["of the film", "the film", "films", "a film"], explanation: "'of' for abstract possession: 'the end of the film'" },
  { sentence: "The windows ___ are open.", blank: "of the room", options: ["of the room", "the room", "rooms", "a room"], explanation: "'of' for possession: 'the windows of the room'" },
  { sentence: "I like ___ color.", blank: "the car's", options: ["the car's", "the car", "cars", "a car"], explanation: "Possessive with 's: 'the car's color' = the color of the car" },
  { sentence: "___ university is old.", blank: "The city's", options: ["The city's", "The city", "Cities", "A city"], explanation: "Possessive with 's: 'the city's university' = the university of the city" },
  { sentence: "That is ___ idea.", blank: "my friend's", options: ["my friend's", "my friend", "friends", "a friend"], explanation: "Possessive with 's: 'my friend's idea' = the idea of my friend" },
  { sentence: "The pages ___ are yellow.", blank: "of the book", options: ["of the book", "the book", "books", "a book"], explanation: "'of' for possession: 'the pages of the book'" },
  { sentence: "___ mother is a teacher.", blank: "Sarah's", options: ["Sarah's", "Sarah", "Sarahs", "A Sarah"], explanation: "Possessive with 's for names: 'Sarah's mother' = the mother of Sarah" },
  { sentence: "The garden ___ is beautiful.", blank: "of the house", options: ["of the house", "the house", "houses", "a house"], explanation: "'of' for possession: 'the garden of the house'" },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.sentence, options: x.options, answer: x.blank, why: x.explanation });

/** Possessive ’s and of: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function GenitiveTrainer() {
  return <ChoicePractice title="Possessive ’s and of" instruction="Fill in the possessive form" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `genitive-${i}`} error={{ question: x => `Genitive: "${x.text}"`, source: "genitive", sourceId: i => `genitive-${i}` }} />;
}
