"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Item = { prompt: string; correct: string; options: string[]; explanation: string };

const ITEMS: Item[] = [
  { prompt: "drive → ___ (person who drives)", correct: "driver", options: ["driver", "drive", "driven", "driveman"], explanation: "-er suffix turns verb into noun: drive → driver" },
  { prompt: "teach → ___ (person who teaches)", correct: "teacher", options: ["teacher", "teache", "teachman", "taught"], explanation: "-er suffix: teach → teacher" },
  { prompt: "happy → ___ (state of being happy)", correct: "happiness", options: ["happiness", "happyness", "happies", "happing"], explanation: "-ness suffix turns adjective into noun: happy → happiness" },
  { prompt: "kind → ___ (state of being kind)", correct: "kindness", options: ["kindness", "kindly", "kindful", "kinding"], explanation: "-ness suffix: kind → kindness" },
  { prompt: "possible → ___ (state of being possible)", correct: "possibility", options: ["possibility", "possibleness", "possibleity", "possible"], explanation: "-ity suffix (y changes to i): possible → possibility" },
  { prompt: "active → ___ (state of being active)", correct: "activity", options: ["activity", "activeness", "activety", "activing"], explanation: "-ity suffix: active → activity" },
  { prompt: "decide → ___ (the act of deciding)", correct: "decision", options: ["decision", "deciding", "decided", "decidion"], explanation: "-ion suffix: decide → decision (de changes to s)" },
  { prompt: "inform → ___ (the act of informing)", correct: "information", options: ["information", "informtion", "informant", "informing"], explanation: "-ation suffix: inform → information" },
  { prompt: "create → ___ (the act of creating)", correct: "creation", options: ["creation", "creature", "create", "creatist"], explanation: "-ion suffix: create → creation" },
  { prompt: "friend → ___ (a close relationship between friends)", correct: "friendship", options: ["friendship", "friendness", "friendhood", "friendance"], explanation: "-ship suffix: friend → friendship" },
  { prompt: "owner → ___ (state of owning)", correct: "ownership", options: ["ownership", "ownerness", "ownerhood", "ownerage"], explanation: "-ship suffix: owner → ownership" },
  { prompt: "music → ___ (person who makes music)", correct: "musician", options: ["musician", "musical", "musicer", "musicist"], explanation: "-ian suffix: music → musician" },
  { prompt: "politics → ___ (person in politics)", correct: "politician", options: ["politician", "political", "politister", "politicser"], explanation: "-ian suffix: politics → politician" },
  { prompt: "govern → ___ (person who governs)", correct: "governor", options: ["governor", "governer", "government", "governant"], explanation: "-or suffix: govern → governor" },
  { prompt: "act → ___ (person who acts)", correct: "actor", options: ["actor", "acter", "action", "actist"], explanation: "-or suffix: act → actor" },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.prompt, options: x.options, answer: x.correct, why: x.explanation });

/** Word formation: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function WordFormationTrainer() {
  return <ChoicePractice title="Word formation" instruction="Choose the right form of the word" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `wordform-${i}`} error={{ question: x => `Word formation: "${x.text}"`, source: "wordform", sourceId: i => `wordform-${i}` }} />;
}
