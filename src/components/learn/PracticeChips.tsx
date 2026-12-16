"use client";
import { SelectField } from "@/components/ui/shadcn/select-field";

/** A row of glass chips above a practice card (a topic, a direction or a level); a selector when there are many. */
export function PracticeChips<V extends string>({ label, value, options, onChange }: {
  label: string; value: V; options: readonly { id: V; label: string }[]; onChange: (value: V) => void;
}) {
  const id = `practice-${label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  if (options.length > 8) return <div className="camp-practice-chips camp-typing-controls">
    <label htmlFor={id} className="camp-practice-chips-label">{label}</label>
    <SelectField id={id} value={value} onValueChange={v => onChange(v as V)}>{options.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}</SelectField>
  </div>;
  return <div className="camp-practice-chips" role="group" aria-label={label}>
    <span className="camp-practice-chips-label" aria-hidden="true">{label}</span>
    <div data-grid-free="">{options.map(option => <button key={option.id} type="button" aria-pressed={value === option.id} onClick={() => onChange(option.id)}>{option.label}</button>)}</div>
  </div>;
}
