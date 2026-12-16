"use client";
import { GRAMMAR_PRACTICE } from '@/data/grammar-practice';
import { exerciseForLesson, lessonPracticeHref } from '@/data/grammar-exercises';
import { useApproved } from '@/lib/reviewGate';

/**
 * "Practise it" for the older built-in grammar lessons, with the same rule as GrammarFoundationLesson: the lesson's own
 * practice set once approved, otherwise the trainer for the same rule (with its verb or tense), otherwise nothing.
 */
export function GrammarPracticeLink({ lessonId }: { lessonId: string }) {
  const approved = useApproved(), set = exerciseForLesson(lessonId), trainer = GRAMMAR_PRACTICE[lessonId];
  const practice = set && approved(set) ? { label: `${set.items.length} questions`, href: lessonPracticeHref(lessonId) }
    : trainer ? { label: trainer.label, href: `/practice?trainer=${trainer.trainer}${trainer.params ? `&${trainer.params}` : ''}` } : undefined;
  if (!practice) return null;
  return <p className="camp-legacy-practice"><a className="camp-grammar-practice-link" href={practice.href}>Practise it: {practice.label} →</a></p>;
}
