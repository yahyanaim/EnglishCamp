"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";
import { phrasalParticles } from "@/lib/practiceQuestions";

type SepEntry = { verb: string; particle: string; definition: string; example: string };

const VERBS: SepEntry[] = [
  { verb: "turn on", particle: "on", definition: "to activate / start", example: "Please turn on the light." },
  { verb: "turn off", particle: "off", definition: "to deactivate / stop", example: "Turn off the TV." },
  { verb: "pick up", particle: "up", definition: "to collect / lift", example: "I will pick you up at 5." },
  { verb: "put on", particle: "on", definition: "to begin wearing", example: "She puts on her coat." },
  { verb: "take off", particle: "off", definition: "to remove clothing or shoes", example: "Take off your shoes." },
  { verb: "get up", particle: "up", definition: "to rise from bed", example: "I get up at 7 am." },
  { verb: "go out", particle: "out", definition: "to leave the house", example: "Let's go out tonight." },
  { verb: "come back", particle: "back", definition: "to return", example: "She comes back tomorrow." },
  { verb: "look for", particle: "for", definition: "to search", example: "I am looking for my keys." },
  { verb: "wait for", particle: "for", definition: "to await", example: "Wait for me!" },
  { verb: "give up", particle: "up", definition: "to quit / stop trying", example: "Don't give up!" },
  { verb: "call back", particle: "back", definition: "to return a call", example: "Please call me back." },
  { verb: "find out", particle: "out", definition: "to discover", example: "I need to find out the truth." },
  { verb: "fill in", particle: "in", definition: "to complete (a form)", example: "Fill in this form." },
  { verb: "show up", particle: "up", definition: "to arrive / appear", example: "He didn't show up." },
  { verb: "break down", particle: "down", definition: "to stop functioning", example: "The car broke down." },
];

const PARTICLES = VERBS.map(v => v.particle).filter((p, i, all) => all.indexOf(p) === i);
/** Six particles: the right one and five others, picked the same way for each verb. */
const toChoice = (x: SepEntry) => { const others = PARTICLES.filter(p => p !== x.particle), start = VERBS.indexOf(x) % Math.max(others.length, 1);
  return { text: `${x.verb.slice(0, x.verb.lastIndexOf(" "))} ___`, detail: `(${x.definition})`, options: [x.particle, ...[...others.slice(start), ...others.slice(0, start)].slice(0, 5)], answer: x.particle, accept: phrasalParticles(x),
    why: `"${x.verb}" uses the particle "${x.particle}": ${x.example}`, key: x.verb }; };

/** Phrasal verbs: the shared liquid-glass practice screen; questions, progress keys and the mistake log are unchanged. */
export function SeparableVerbsTrainer() {
  return <ChoicePractice title="Phrasal verbs" instruction="Which particle completes this phrasal verb?" items={VERBS} toChoice={toChoice} count={10} xp={5}
    progressId={(_, x) => `phrasal-${x.key}`} error={{ question: x => `Particle of "${x.key}"`, source: "exercise", sourceId: (_, x) => `phrasal-${x.key}` }} />;
}
