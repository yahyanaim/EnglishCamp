"use client";
import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/shadcn/button";
import { Input } from "@/components/ui/shadcn/input";
import { FruitAvatar } from "./FruitAvatar";
import { useCloudProgress } from "./CloudProgressProvider";
import { usePlacementRecord } from "@/components/placement/usePlacementRecord";
import { FRUITS, type Fruit, type SessionProfile } from "@/lib/sessionProfile";
import { isFixedPlan } from "@/lib/placement";
import "./profile-editor.css";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const fruitName = (fruit: Fruit) => fruit[0].toUpperCase() + fruit.slice(1);
const cleanName = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ");

/**
 * Edit the signed-in learner's profile from the session panel. Name and avatar are
 * saved online (they are part of signing in on another device); study time and rest
 * day only change the active plan on this device and never touch done sessions.
 */
export function ProfileEditor({ profile }: { profile: SessionProfile }) {
  const cloud = useCloudProgress();
  const { record, update } = usePlacementRecord();
  const schedule = record.schedule;
  const online = !!profile.cloudId;
  const restDay = schedule && schedule.days.length === 6 ? [0, 1, 2, 3, 4, 5, 6].find(day => !schedule.days.includes(day))! : null;
  const ids = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(profile.name), [fruit, setFruit] = useState<Fruit>(profile.fruit);
  const [time, setTime] = useState(schedule?.time ?? ""), [rest, setRest] = useState(restDay ?? 0);
  const [confirmName, setConfirmName] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; fruit?: string; time?: string; form?: string }>({});
  const [saved, setSaved] = useState("");

  const renamed = online && cleanName(name) !== profile.name;

  function start() {
    setName(profile.name); setFruit(profile.fruit); setTime(schedule?.time ?? ""); setRest(restDay ?? 0);
    setConfirmName(false); setErrors({}); setSaved(""); setOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaved("");
    const next: typeof errors = {};
    const finalName = cleanName(name);
    if (online && (!finalName || finalName.length > 40)) next.name = "Enter a name with 1–40 characters.";
    if (schedule && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) next.time = "Choose a time, for example 18:00.";
    setErrors(next);
    if (Object.keys(next).length) return;
    if (renamed && !confirmName) { setConfirmName(true); return; }

    const changes: { name?: string; fruit?: string } = {};
    if (online && finalName !== profile.name) changes.name = finalName;
    if (online && fruit !== profile.fruit) changes.fruit = fruit;
    if (Object.keys(changes).length) {
      const result = await cloud.editProfile(changes);
      if (!result.ok) { setErrors(result.field ? { [result.field]: result.error } : { form: result.error }); return; }
    }
    if (schedule) {
      const days = restDay !== null ? [0, 1, 2, 3, 4, 5, 6].filter(day => day !== rest) : schedule.days;
      const changedPlan = time !== schedule.time || days.join() !== schedule.days.join();
      // updatedAt is kept on purpose: it marks when the plan was built, which re-test checkpoints compare against.
      if (changedPlan && !update(r => r.schedule ? { ...r, schedule: { ...r.schedule, time, days, ...(isFixedPlan(r.schedule) ? { restDay: rest } : {}) } } : r)) { setErrors({ form: "Your study time could not be saved on this device." }); return; }
    }
    setConfirmName(false); setOpen(false);
    setSaved(changes.name ? `Saved. Restore your profile with “${changes.name}” and your recovery code from now on.` : "Your profile is saved.");
  }

  if (!open) return (
    <div className="camp-profile-edit-entry">
      <Button variant="outline" onClick={start}><Pencil size={15} aria-hidden="true" />Edit profile</Button>
      {saved && <p role="status" className="camp-profile-edit-saved">{saved}</p>}
    </div>
  );

  return (
    <form className="camp-profile-editor" onSubmit={save} noValidate aria-label="Edit your profile">
      <h2>Edit profile</h2>
      {online ? (
        <>
          <div className="camp-profile-field">
            <label htmlFor={`${ids}-name`}>Name</label>
            <Input id={`${ids}-name`} value={name} maxLength={60} autoComplete="nickname" dir="auto" aria-invalid={!!errors.name} aria-describedby={`${ids}-name-help${errors.name ? ` ${ids}-name-error` : ""}`} onChange={event => { setName(event.target.value); setConfirmName(false); }} />
            <small id={`${ids}-name-help`}>You sign in on other devices with this name and your recovery code.</small>
            {errors.name && <small id={`${ids}-name-error`} className="camp-profile-error">{errors.name}</small>}
          </div>
          <fieldset className="camp-profile-field">
            <legend>Avatar</legend>
            <div className="camp-profile-avatars">
              {FRUITS.map(option => (
                <label key={option} className="camp-profile-avatar">
                  <input type="radio" name={`${ids}-fruit`} value={option} checked={fruit === option} onChange={() => setFruit(option)} />
                  <FruitAvatar fruit={option} size={40} />
                  <span className="sr-only">{fruitName(option)}</span>
                </label>
              ))}
            </div>
            {errors.fruit && <small className="camp-profile-error">{errors.fruit}</small>}
          </fieldset>
        </>
      ) : (
        <p className="camp-profile-note">Name and avatar can be changed on an online profile. This profile is saved in this tab only.</p>
      )}
      {schedule ? (
        <div className="camp-profile-row">
          <div className="camp-profile-field">
            <label htmlFor={`${ids}-time`}>Study time</label>
            <Input id={`${ids}-time`} type="time" value={time} aria-invalid={!!errors.time} aria-describedby={errors.time ? `${ids}-time-error` : undefined} onChange={event => setTime(event.target.value)} />
            {errors.time && <small id={`${ids}-time-error`} className="camp-profile-error">{errors.time}</small>}
          </div>
          {restDay !== null ? (
            <div className="camp-profile-field">
              <label htmlFor={`${ids}-rest`}>Rest day</label>
              <select id={`${ids}-rest`} className="camp-profile-select flex min-h-10 w-full items-center rounded-[var(--radius-md)] border border-input bg-background px-3 py-2 text-sm text-foreground" value={rest} onChange={event => setRest(Number(event.target.value))}>
                {WEEKDAYS.map((day, index) => <option key={day} value={index}>{day}</option>)}
              </select>
            </div>
          ) : (
            <div className="camp-profile-field">
              <span className="camp-profile-label">Study days</span>
              <p className="camp-profile-static flex min-h-10 w-full items-center rounded-[var(--radius-md)] border border-input bg-background px-3 py-2 text-sm text-foreground">{schedule.days.length} days a week <Link href="/study-plan">Change</Link></p>
            </div>
          )}
        </div>
      ) : (
        <p className="camp-profile-note">Study time and rest day appear here once you have a <Link href="/study-plan">study plan</Link>.</p>
      )}
      {schedule && <small className="camp-profile-note">Your done sessions are kept when you change the time or rest day.</small>}
      {confirmName && (
        <p className="camp-profile-warning" role="alert">From now on, restore your profile with “{cleanName(name)}” and your recovery code. Select Save again to confirm.</p>
      )}
      {errors.form && <p className="camp-profile-error" role="alert">{errors.form}</p>}
      <div className="camp-profile-actions">
        <Button type="submit" disabled={cloud.busy}>{confirmName ? "Save new name" : "Save"}</Button>
        <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </form>
  );
}
