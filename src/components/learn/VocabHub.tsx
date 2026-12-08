"use client";
import type { ReactNode } from "react";
import { CheckCircle2, ChevronRight, Search, X } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { BackButton } from "@/components/ui/BackButton";
import { LearningArt } from "@/components/brand/LearningArt";
import { HubContinue, HubHero, type HubStat } from "./HubHero";
import "./vocab-hub.css";

/**
 * Vocab & Speaking pages in the Practice hub style: the hub hero, a search and chip toolbar,
 * grouped glass cards. The pages keep their own data; only the shell is shared.
 */
export type HubNext = { kicker: string; title: string; meta?: string; art: string; onClick: () => void };

/** Same hero as the Practice, Grammar and Writing hubs: four numbers, the next step and a progress bar. */
export function VocabHubPage({ title, description, art, stats, eyebrow = "Vocab & Speaking", progress, next, onBack, backLabel = "Back", className = "", children }: {
  title: string; description: ReactNode; art: string; stats: [HubStat, HubStat, HubStat, HubStat]; eyebrow?: string;
  progress: { value: number; total: number; label: string }; next: HubNext;
  onBack?: () => void; backLabel?: string; className?: string; children: ReactNode;
}) {
  const back = onBack ? <nav className="camp-page-back" aria-label="Return navigation"><BackButton onClick={onBack}>{backLabel}</BackButton></nav> : undefined;
  return (
    <PageWrapper back={back}>
      <div className={`camp-hub-v2 camp-vocab-hub space-y-6 ${className}`.trim()}>
        <HubHero eyebrow={eyebrow} title={title} description={description} art={art} stats={stats} progress={progress}
          action={<HubContinue kicker={next.kicker} title={next.title} meta={next.meta} art={next.art} onClick={next.onClick} />} />
        {children}
      </div>
    </PageWrapper>
  );
}

type ChipOption<T extends string> = { value: T; label: ReactNode; count?: number };

/** Search box, optional chip filter and a live count with "Clear filters". */
export function HubToolbar<T extends string>({ label, search, chips, count }: {
  label: string;
  search?: { value: string; onChange: (value: string) => void; placeholder: string; label: string };
  chips?: { label: string; value: T; onChange: (value: T) => void; options: ChipOption<T>[] };
  count: { shown: number; noun: string; plural?: string; active: boolean; onClear: () => void };
}) {
  return (
    <section className="camp-hub-toolbar" aria-label={label}>
      {search && (
        <div className="camp-hub-toolbar-row">
          <label className="camp-hub-search">
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">{search.label}</span>
            <input type="search" value={search.value} onChange={e => search.onChange(e.target.value)} placeholder={search.placeholder} />
          </label>
        </div>
      )}
      <div className="camp-hub-toolbar-row">
        {chips && (
          <div className="camp-hub-chips" role="group" aria-label={chips.label}>
            {chips.options.map(option => (
              <button key={option.value} type="button" aria-pressed={chips.value === option.value} onClick={() => chips.onChange(option.value)}>
                {option.label}{option.count !== undefined && <span className="camp-vocab-chip-count">{option.count}</span>}
              </button>
            ))}
          </div>
        )}
        <p className="camp-hub-count" role="status">
          {count.shown} {count.shown === 1 ? count.noun : count.plural ?? `${count.noun}s`}
          {count.active ? <> · <button type="button" onClick={count.onClear}><X size={13} aria-hidden="true" />Clear filters</button></> : null}
        </p>
      </div>
    </section>
  );
}

/** A titled group of cards, with an optional note (for example an Arabic label). */
export function HubGroup({ id, title, count, note, layout = "cards", children }: {
  id: string; title: ReactNode; count?: number; note?: ReactNode; layout?: "cards" | "list" | "wide"; children: ReactNode;
}) {
  return (
    <section className="camp-learning-library-group camp-vocab-group" aria-labelledby={id}>
      <div className="camp-hub-group-head">
        <h2 id={id}>{title}{count !== undefined && <> <span className="camp-hub-section-count">{count}</span></>}</h2>
        {note && <span className="camp-vocab-group-note">{note}</span>}
      </div>
      <div className="camp-vocab-grid" data-layout={layout}>{children}</div>
    </section>
  );
}

/** Opens a detail view: icon, title, one or two lines and an arrow. */
export function LibraryCard({ art, title, lines, meta, onClick, done }: {
  art: string; title: ReactNode; lines?: ReactNode[]; meta?: ReactNode[]; onClick: () => void; done?: boolean;
}) {
  return (
    <button type="button" className="camp-learning-library-card" data-done={done ? "true" : undefined} onClick={onClick}>
      <span className="camp-library-card-icon"><LearningArt name={art} size={23} /></span>
      <span className="camp-library-card-copy">
        <strong>{title}</strong>
        {lines?.filter(Boolean).map((line, i) => <span key={i} className="camp-vocab-card-line">{line}</span>)}
        {(meta?.length || done) ? <span className="camp-hub-meta">{meta?.map((m, i) => <span key={i}>{m}</span>)}{done && <span className="camp-hub-done"><CheckCircle2 size={12} aria-hidden="true" />Studied</span>}</span> : null}
      </span>
      <ChevronRight className="camp-library-card-arrow" size={18} aria-hidden="true" />
    </button>
  );
}

/** A reference entry that is read in place (a phrase, a word, a collocation). */
export function EntryCard({ children, className = "", tone }: { children: ReactNode; className?: string; tone?: "accent" }) {
  return <article className={`camp-vocab-entry ${className}`.trim()} data-tone={tone}>{children}</article>;
}

export function HubEmpty({ children, onClear }: { children: ReactNode; onClear?: () => void }) {
  return <p className="camp-hub-empty">{children}{onClear && <> <button type="button" onClick={onClear}>Clear filters</button></>}</p>;
}

/** Arabic text inside an English card. */
export const Ar = ({ children }: { children: ReactNode }) => <span className="camp-vocab-ar" lang="ar" dir="rtl">{children}</span>;
