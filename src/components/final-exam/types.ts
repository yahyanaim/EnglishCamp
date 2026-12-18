/** What the browser receives about the end-of-programme exam. Keys, explanations and scripts arrive only after submission. */
export type Choice = { id: string; text: string };
export type PublicItem =
  | { id: string; kind: 'choice'; prompt: string; choices?: Choice[] }
  | { id: string; kind: 'gap'; prompt: string }
  | { id: string; kind: 'writing'; skill: 'writing'; prompt: string; points: string[]; minWords: number; maxWords?: number; marks: number }
  | { id: string; kind: 'speaking'; skill: 'speaking'; prompt: string; questions: string[]; prepSeconds: number; speakSeconds: number };
export type PublicPart = {
  id: string; section: SectionId; title: string; instructions: string;
  texts?: { id: string; label?: string; body: string }[]; options?: Choice[]; plays?: number; chooseOne?: boolean;
  recordings?: { id: string }[]; items: PublicItem[];
};
export type SectionId = 'listening' | 'reading' | 'writing' | 'speaking';
export type PublicSection = { id: SectionId; title: string; minutes: number; weight: number; parts: PublicPart[] };
export type PublicPaper = { id: string; level: string; version: number; title: string; modelledOn: { exam: string; formatSource: string }; sections: PublicSection[] };

export type ExamLevelStatus =
  | { level: string; upcoming: true }
  | { level: string; upcoming?: false; title: string; modelledOn: string; minutes: number; sections: { id: SectionId; title: string; minutes: number }[]; available: boolean; paid: boolean; retake?: boolean; retakeAfterReview?: boolean; adminGranted: boolean; transferPending: boolean };
export type ExamAttemptSummary = { id: string; level: string; status: 'in_progress' | 'submitted' | 'confirmed'; startedAt: number; deadline: number; submittedAt: number | null; passed: number | null; certificateId: string | null; sessionsDone?: number | null; overall: number | null };
export type ExamStatus = {
  plan: { kind: string; startingLevel: string; target: string; startDate: string; examOpensAt: number | null } | null;
  levels: ExamLevelStatus[]; attempts: ExamAttemptSummary[];
  price: { usd: string; mad: number; attempts?: number }; paypal: boolean;
  transfer: { priceMad: number; holder: string; bank: string; rib: string; instructions: string } | null;
  pass: { overall: number; section: number }; writingAvailable: boolean;
  /** M10: sessions needed for the certificate, from the learner's CEFR plan; null without a plan. */
  certificate?: { share: number; total: number; required: number } | null;
  /** Done plan sessions counted on the server. */
  sessionsDone?: number;
};
export type PaperView = {
  attemptId: string; status: string; startedAt: number; deadline: number; now: number; paper: PublicPaper;
  answers: Record<string, string>; writing: Record<string, { text: string; assessed: boolean }>; speaking: Record<string, { assessed: boolean }>;
  assessmentsLeft: Record<string, number>;
};

type Scored = { taskAchievement: number; dimensions: Record<string, { score: number; evidence?: string }>; strengths?: string[]; nextSteps?: string[]; transcript?: string };
export type ReviewItem =
  | { id: string; kind: 'choice'; skill: string; prompt: string; choices?: Choice[]; answer: string; explanation: string }
  | { id: string; kind: 'gap'; skill: string; prompt: string; answers: string[]; explanation: string }
  | { id: string; kind: 'writing'; prompt: string; points: string[]; minWords: number }
  | { id: string; kind: 'speaking'; prompt: string; questions: string[] };
export type ExamReview = {
  attemptId: string; level: string; title: string; modelledOn: { exam: string; formatSource: string }; status: string;
  startedAt: number; submittedAt: number | null; confirmedAt: number | null; provisional: boolean; passed: boolean; certificateId: string | null; note: string | null;
  score: { sections: Record<SectionId, number>; skills: { grammar: number | null; vocabulary: number | null }; overall: number; passed: boolean; objective: { items: { id: string; correct: boolean }[] } } | null;
  paper: { sections: { id: SectionId; title: string; parts: (Omit<PublicPart, 'items' | 'recordings'> & { items: ReviewItem[]; recordings?: { id: string; turns: { speaker: string; text: string }[] }[] })[] }[] };
  answers: Record<string, string>;
  writing: Record<string, { text: string; assessment: Scored | null }>;
  speaking: Record<string, { assessment: Scored }>;
};

export async function examApi<T>(path: string, body?: object | FormData): Promise<T> {
  const form = typeof FormData !== 'undefined' && body instanceof FormData;
  const response = await fetch('/api/exam/' + path, {
    method: body ? 'POST' : 'GET', credentials: 'same-origin', cache: 'no-store',
    ...(body ? form ? { body } : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
  });
  const value = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof value.error === 'string' ? value.error : 'The exam service is unavailable. Please try again.');
  return value as T;
}

export const minutes = (seconds: number) => `${Math.floor(Math.max(0, seconds) / 60)}:${String(Math.max(0, seconds) % 60).padStart(2, '0')}`;
export const words = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);
