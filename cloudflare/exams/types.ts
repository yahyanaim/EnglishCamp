/**
 * End-of-programme exam papers. These files are bundled only into the Worker: answer keys and
 * listening scripts must never be imported from src/, which ships to the browser.
 *
 * Each paper follows the published format of an official exam at the same level (parts, task
 * types, number of questions, timing). The content is original EnglishCamp writing: nothing is
 * copied from the providers. Papers start as drafts and are offered to learners only after the
 * owner approves them in the admin.
 */
export type ExamLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type ExamSkill = 'reading' | 'listening' | 'writing' | 'speaking' | 'grammar' | 'vocabulary';
export type SectionId = 'listening' | 'reading' | 'writing' | 'speaking';

export type Choice = { id: string; text: string };

/** A choice question. When the part has shared `options`, `choices` is omitted and the answer is an option id. */
export type ChoiceItem = { id: string; kind: 'choice'; skill: ExamSkill; prompt: string; choices?: Choice[]; answer: string; explanation: string };
/** A gap the learner types. `answers` lists every accepted spelling, compared without case or outer spaces. */
export type GapItem = { id: string; kind: 'gap'; skill: ExamSkill; prompt: string; answers: string[]; explanation: string };
export type WritingTask = { id: string; kind: 'writing'; skill: 'writing'; prompt: string; points: string[]; minWords: number; maxWords?: number; marks: number };
export type SpeakingTask = { id: string; kind: 'speaking'; skill: 'speaking'; prompt: string; questions: string[]; prepSeconds: number; speakSeconds: number };
export type ExamItem = ChoiceItem | GapItem | WritingTask | SpeakingTask;

/** One recording. Speakers are role labels; voices are chosen when the audio is generated. */
export type Recording = { id: string; turns: { speaker: string; text: string }[] };

export type ExamPart = {
  id: string;
  section: SectionId;
  title: string;
  instructions: string;
  /** Texts the learner reads (notices, messages, articles). Gaps in a text are written as (1), (2)… */
  texts?: { id: string; label?: string; body: string }[];
  /** Options shared by every item in the part (matching tasks). */
  options?: Choice[];
  /** Recordings for listening parts, played `plays` times. One per item, or one for the whole part. */
  recordings?: Recording[];
  plays?: number;
  /** The learner answers one of the items (e.g. article or story), as in the official format. */
  chooseOne?: boolean;
  items: ExamItem[];
};

export type ExamSection = { id: SectionId; title: string; minutes: number; weight: number; parts: ExamPart[] };

export type ExamPaper = {
  id: string;
  level: ExamLevel;
  version: number;
  title: string;
  /** The official exam whose published format this paper follows. Format only; no content is taken from it. */
  modelledOn: { exam: string; formatSource: string };
  sections: ExamSection[];
};
