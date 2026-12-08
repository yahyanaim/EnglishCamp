"use client";
import { FLASHCARDS } from "@/data/flashcards";
import { EVERYDAY_FLASHCARDS } from "@/data/flashcards-everyday";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { HubHero } from "@/components/learn/HubHero";
import { FlashcardDeck } from "@/components/flashcard/FlashcardDeck";

const total = FLASHCARDS.length + EVERYDAY_FLASHCARDS.length;
const categories = new Set([...FLASHCARDS, ...EVERYDAY_FLASHCARDS].map(card => card.cat)).size;

export default function FlashcardsPage() {
  return (
    <PageWrapper>
      <div className="camp-hub-v2 space-y-6">
        <HubHero eyebrow="Vocabulary" title="Flashcards" art="Sparkles"
          description="Everyday English for General English learners and an IELTS & academic deck. Each card has British pronunciation, the Arabic meaning and an example."
          stats={[
            { label: "Cards", value: total },
            { label: "Everyday English", value: EVERYDAY_FLASHCARDS.length },
            { label: "IELTS & academic", value: FLASHCARDS.length },
            { label: "Categories", value: categories },
          ]} />
        <FlashcardDeck />
      </div>
    </PageWrapper>
  );
}
