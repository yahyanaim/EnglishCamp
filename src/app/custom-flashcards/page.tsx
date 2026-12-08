"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/shadcn/button";
import { SpeakerButton } from "@/components/ui/SpeakerButton";
import { EntryCard, HubEmpty, HubGroup, HubToolbar, VocabHubPage } from "@/components/learn/VocabHub";
import { useCustomFlashcards } from "@/store/useCustomFlashcards";

export default function CustomFlashcardsPage() {
  const { addCard, removeCard, getAll, importFromVocab } = useCustomFlashcards();
  const [de, setDe] = useState("");
  const [en, setEn] = useState("");
  const [category, setCategory] = useState("custom");
  const [flipped, setFlipped] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  function handleAdd() {
    if (!de.trim() || !en.trim()) return;
    addCard({ de: de.trim(), en: en.trim(), category });
    setDe(""); setEn(""); setShowForm(false);
  }

  const cardList = getAll();
  const categories = useMemo(() => Array.from(new Set(cardList.map(c => c.category))), [cardList]);
  const q = search.trim().toLowerCase();
  const shown = cardList.filter(c => (filter === "all" || c.category === filter) && (!q || c.de.toLowerCase().includes(q) || c.en.toLowerCase().includes(q)));
  const clear = () => { setFilter("all"); setSearch(""); };

  return (
    <VocabHubPage title="My flashcards" art="book"
      description="Make your own cards or bring in words from your vocabulary bank. Tap a card to see the meaning."
      stats={[{ label: "Cards", value: cardList.length }, { label: "Categories", value: categories.length }]}
      action={<div className="camp-vocab-actions">
        <Button onClick={() => setShowForm(v => !v)} aria-expanded={showForm}><Plus size={16} aria-hidden="true" />New card</Button>
        <Button variant="outline" onClick={importFromVocab}><Upload size={16} aria-hidden="true" />Import from vocabulary</Button>
      </div>}>
      {showForm && (
        <section className="camp-vocab-panel" aria-labelledby="new-card">
          <h2 id="new-card">New card</h2>
          <form className="camp-vocab-form" onSubmit={e => { e.preventDefault(); handleAdd(); }}>
            <label>English word<input type="text" value={de} onChange={e => setDe(e.target.value)} placeholder="e.g. reliable" /></label>
            <label>Meaning or Arabic<input type="text" value={en} onChange={e => setEn(e.target.value)} placeholder="e.g. can be trusted" /></label>
            <label>Category<input type="text" value={category} onChange={e => setCategory(e.target.value)} /></label>
            <Button type="submit" disabled={!de.trim() || !en.trim()}>Add card</Button>
          </form>
        </section>
      )}
      {cardList.length > 0 && (
        <HubToolbar label="Find a card"
          search={{ value: search, onChange: setSearch, placeholder: "Search your cards…", label: "Search my flashcards" }}
          chips={categories.length > 1 ? { label: "Category", value: filter, onChange: setFilter, options: [{ value: "all", label: "All" }, ...categories.map(c => ({ value: c, label: c, count: cardList.filter(x => x.category === c).length }))] } : undefined}
          count={{ shown: shown.length, noun: "card", active: !!q || filter !== "all", onClear: clear }} />
      )}
      {cardList.length === 0 ? <HubEmpty>No cards yet. Add one, or import the words saved in your vocabulary bank.</HubEmpty>
        : shown.length === 0 ? <HubEmpty onClear={clear}>No card matches.</HubEmpty> : (
          <HubGroup id="my-cards" title="Cards" count={shown.length}>
            {shown.map(card => {
              const isFlipped = flipped === card.id;
              return (
                <EntryCard key={card.id} className="camp-vocab-flash">
                  <button type="button" className="camp-vocab-flash-face" aria-pressed={isFlipped} aria-label={`Flip card: ${card.de}`} onClick={() => setFlipped(isFlipped ? null : card.id)}>
                    <small>{isFlipped ? "Meaning" : card.category}</small>
                    <strong>{isFlipped ? card.en : card.de}</strong>
                    {isFlipped && card.example && <span>{card.example}</span>}
                  </button>
                  <div className="camp-vocab-flash-foot">
                    <SpeakerButton text={card.de} />
                    <button type="button" className="camp-vocab-icon-btn" aria-label={`Remove card: ${card.de}`} onClick={() => removeCard(card.id)}><Trash2 size={16} aria-hidden="true" /></button>
                  </div>
                </EntryCard>
              );
            })}
          </HubGroup>
        )}
    </VocabHubPage>
  );
}
