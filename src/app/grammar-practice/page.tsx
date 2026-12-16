"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { HubHero } from "@/components/learn/HubHero";
import { BackButton } from "@/components/ui/BackButton";
import { LessonExercise } from "@/components/learn/LessonExercise";
import { GRAMMAR_EXERCISES, isNegativeItem, isQuestionItem, type GrammarExercise } from "@/data/grammar-exercises";
import { useApproved } from "@/lib/reviewGate";

/**
 * Practise it from a grammar lesson that has its own exercise set: every question of the set in one liquid-glass
 * practice, a new order each time, with the reason after each answer. /grammar-practice?lesson=<lesson id>.
 */
export default function GrammarPracticePage() {
  const router = useRouter(), approved = useApproved();
  const [exercise, setExercise] = useState<GrammarExercise | null | undefined>(undefined);
  useEffect(() => { const id = new URLSearchParams(window.location.search).get("lesson"); setExercise(GRAMMAR_EXERCISES.find(e => e.lesson === id) ?? null); }, []);
  if (exercise === undefined) return <PageWrapper><p role="status">Preparing practice…</p></PageWrapper>;
  const open = exercise && approved(exercise);
  const back = exercise ? `/grammar#${exercise.lesson}` : "/grammar";
  return (
    <PageWrapper>
      <div className="camp-hub-v2 camp-grammar-practice-page space-y-5">
        <BackButton onClick={() => router.push(back)}>Back to the lesson</BackButton>
        {exercise && open ? <>
          <HubHero eyebrow={`Grammar practice · ${exercise.level}`} title={exercise.lessonTitle} art="BookOpen"
            description="Choose the right form. After each answer you see why it is right."
            stats={[
              { label: "Level", value: exercise.level },
              { label: "Questions", value: String(exercise.items.length) },
              { label: "Negatives", value: String(exercise.items.filter(isNegativeItem).length) },
              { label: "Questions & short answers", value: String(exercise.items.filter(isQuestionItem).length) },
            ]} />
          <LessonExercise exercise={exercise} count={exercise.items.length} eyebrow="Practice" />
        </> : <p className="camp-hub-empty" role="status">{exercise ? "This practice opens once it is approved." : "This lesson has no practice set yet."} <a href={back}>Back to the lesson</a></p>}
      </div>
    </PageWrapper>
  );
}
