"use client";
import { TypingPractice } from "@/components/learn/TypingPractice";

type NumEntry = { prompt: string; answer: string };

const NUMBERS: NumEntry[] = [
  { prompt: "1", answer: "one" }, { prompt: "2", answer: "two" }, { prompt: "3", answer: "three" },
  { prompt: "4", answer: "four" }, { prompt: "5", answer: "five" }, { prompt: "6", answer: "six" },
  { prompt: "7", answer: "seven" }, { prompt: "8", answer: "eight" }, { prompt: "9", answer: "nine" },
  { prompt: "10", answer: "ten" }, { prompt: "11", answer: "eleven" }, { prompt: "12", answer: "twelve" },
  { prompt: "13", answer: "thirteen" }, { prompt: "14", answer: "fourteen" }, { prompt: "15", answer: "fifteen" },
  { prompt: "20", answer: "twenty" }, { prompt: "21", answer: "twenty-one" }, { prompt: "30", answer: "thirty" },
  { prompt: "50", answer: "fifty" }, { prompt: "100", answer: "one hundred" },
  { prompt: "22", answer: "twenty-two" }, { prompt: "33", answer: "thirty-three" },
  { prompt: "47", answer: "forty-seven" }, { prompt: "99", answer: "ninety-nine" },
];

function getNumberTip(prompt: string, answer: string): { tip: string; suggest: string } {
  const n = parseInt(prompt, 10);
  if (n <= 12) {
    return {
      tip: `Numbers 1-12 are unique forms you need to memorize: one, two, three, four, five, six, seven, eight, nine, ten, eleven, twelve. There's no pattern — just practice!`,
      suggest: "Review the Numbers lesson and try the Numbers category in Practice Hub for more repetition.",
    };
  }
  if (n >= 13 && n <= 19) {
    return {
      tip: `Numbers 13–19 end in -teen: ${prompt} → "${answer}". Watch the spelling of thirteen, fifteen and eighteen.`,
      suggest: "Practice teen numbers with the Numbers lesson and daily flashcards.",
    };
  }
  if (n >= 20 && n < 100) {
    if (answer.includes("-")) {
      const parts = answer.split("-");
      return {
        tip: `English tens use the pattern: tens + "-" + ones. For example, "${answer}" = "${parts[0]}" + "${parts[1]}". Always say the tens first!`,
        suggest: "Practice with the Numbers trainer and try writing numbers as words.",
      };
    }
    return {
      tip: `Tens in English end with "-ty": twenty, thirty, forty, fifty, sixty, seventy, eighty, ninety.`,
      suggest: "Master tens with repeated practice in the Numbers trainer.",
    };
  }
  if (n >= 100) {
    return {
      tip: `Hundreds in English: "one hundred" (100) or "two hundred" (200). Then add the tens and ones with and: "one hundred and twenty-three" = 123.`,
      suggest: "Review large numbers in the Numbers lesson section on hundreds and thousands.",
    };
  }
  return {
    tip: `"${answer}" is the English word for ${prompt}. Focus on the spelling.`,
    suggest: "Practice regularly with the Numbers trainer to build automatic recall.",
  };
}

const toTyping = (x: NumEntry) => ({ text: x.prompt, answer: x.answer, why: getNumberTip(x.prompt, x.answer).tip, detail: "Write this number in words", key: x.prompt });

/** Numbers: the shared liquid-glass practice screen (typing); questions, progress keys and the mistake log are unchanged. */
export function NumbersTrainer() {
  return <TypingPractice title="Numbers" heading="Write the number in words" items={NUMBERS} toTyping={toTyping} count={12} xp={3}
    progressId={(_, x) => `num-${x.key}`} error={{ question: x => `Write ${x.key} in words`, source: "numbers", sourceId: (_, x) => `numbers-${x.key}` }} />;
}
