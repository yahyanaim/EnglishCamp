"use client";

import { LearningArt } from "@/components/brand/LearningArt";
import { PracticeFrame } from "@/components/ui/PracticeFrame";
import { useSessionProfile } from "@/components/session/SessionProvider";
import { DashboardArt } from "@/components/brand/DashboardArt";
import { CoursePreviewCard } from "@/components/course/CoursePreviewCard";
import { HubHero } from "@/components/learn/HubHero";
import "./dashboard.css";
import { motion } from "framer-motion";
import { useProgress } from "@/store/useProgress";
import { getLevelInfo } from "@/lib/xp";
import { hasModuleCredit, courseSnapshot } from "@/lib/courseProgress";
import { courseCatalogue as levels } from "@/data/course-catalogue";
import { XPBar } from "@/components/dashboard/XPBar";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { WordOfDay } from "@/components/ui/WordOfDay";
import { StudyTimer } from "@/components/ui/StudyTimer";
import { ProgressChart } from "@/components/ui/ProgressChart";
import { ActivityChart } from "@/components/ui/ActivityChart";
import { NounGenderTrainer } from "@/components/learn/NounGenderTrainer";
import { SentenceBuilder } from "@/components/learn/SentenceBuilder";
import { ErrorReview } from "@/components/learn/ErrorReview";
import { WeeklyGoalWidget } from "@/components/ui/WeeklyGoalWidget";
import { useDailyChallenge } from "@/store/useDailyChallenge";
import { useErrors } from "@/store/useErrors";
import { useVocabulary } from "@/store/useVocabulary";
import { useAchievements } from "@/store/useAchievements";
import Link from "next/link";
import {
  Zap, BookHeart, AlertTriangle, Trophy, Target, FileText,
  ArrowLeftRight, RotateCcw, Users, Mic, Calendar, Printer,
  Table2, Layout, CaseSensitive, Globe, GraduationCap, Brain,
  Sparkles, ChevronRight, BookOpen, Flame, BarChart3, Star,
  Hash, ScrollText,
} from "lucide-react";

const TROPHIES = [
  { xp: 50, label: "First Steps", icon: "🌱" },
  { xp: 200, label: "Dedicated Learner", icon: "📚" },
  { xp: 500, label: "Vocabulary Star", icon: "⭐" },
  { xp: 1000, label: "Grammar Hero", icon: "🦸" },
  { xp: 1500, label: "Quiz Master", icon: "🧠" },
  { xp: 2000, label: "B1 Warrior", icon: "⚔️" },
  { xp: 3000, label: "Streak King", icon: "🔥" },
  { xp: 4000, label: "B2 Champion", icon: "🏆" },
  { xp: 5000, label: "Polyglot", icon: "🌍" },
  { xp: 7500, label: "EnglishMaster", icon: "👑" },
];

const QUICK_LINKS = [
  { href: "/daily-challenge", label: "Daily Challenge", icon: Zap, hue: "primary" },
  { href: "/vocabulary", label: "Vocabulary", icon: BookHeart, hue: "sapphire" },
  { href: "/writing", label: "Writing", icon: FileText, hue: "amethyst" },
  { href: "/my-notes", label: "My notes", icon: FileText, hue: "amethyst" },
  { href: "/review", label: "Review Queue", icon: RotateCcw, hue: "ruby" },
  { href: "/study-plan", label: "Study Plan", icon: Target, hue: "emerald" },
  { href: "/grammar-compare", label: "Grammar Compare", icon: ArrowLeftRight, hue: "info" },
  { href: "/mock-exam", label: "Mock Exam", icon: GraduationCap, hue: "gold" },
  { href: "/conversation", label: "Conversations", icon: Users, hue: "emerald" },
  { href: "/pronunciation", label: "Pronunciation", icon: Mic, hue: "sapphire" },
  { href: "/badges", label: "Badges", icon: Trophy, hue: "warning" },
  { href: "/grammar/cheat-sheet", label: "Cheat Sheet", icon: Printer, hue: "primary" },
  { href: "/weekly-report", label: "Weekly Report", icon: Calendar, hue: "emerald" },
  { href: "/verb-tables", label: "Verb Tables", icon: Table2, hue: "info" },
  { href: "/sentence-patterns", label: "Sentence Patterns", icon: Layout, hue: "amethyst" },
  { href: "/tenses-guide", label: "Tenses Guide", icon: CaseSensitive, hue: "gold" },
  { href: "/study-strategies", label: "Study Strategies", icon: Brain, hue: "ruby" },
  { href: "/british-vs-american", label: "British vs American", icon: Globe, hue: "sapphire" },
];

function getBadge(link: typeof QUICK_LINKS[number], vocabCount: number, unlockedBadges: number, isTodayDone: boolean) {
  switch (link.label) {
    case "Vocabulary": return `${vocabCount} words`;
    case "Badges": return `${unlockedBadges} unlocked`;
    case "Daily Challenge": return isTodayDone ? "Done ✓" : "Available";
    default: return undefined;
  }
}

/** Section head in the Practice Hub style: title, a count and, where it helps, a small progress bar. */
function GroupHead({ id, label, count, done, total, unit }: { id: string; label: string; count?: number; done?: number; total?: number; unit?: string }) {
  return (
    <div className="camp-hub-group-head">
      <h2 id={id}>{label}{count !== undefined && <span className="camp-hub-section-count">{count}</span>}</h2>
      {total !== undefined && done !== undefined && (
        <span className="camp-hub-group-progress">{done}/{total} {unit}<span className="camp-level-rail-bar" aria-hidden="true"><span style={{ width: `${total ? done / total * 100 : 0}%` }} /></span></span>
      )}
    </div>
  );
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const itemAnim = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0, 0, 0.2, 1] } },
};

export default function Dashboard() {
  const { profile } = useSessionProfile();
  const { xp, streak, modules, quizResults, exercisesDone, lessons } = useProgress();
  const { level, title, nextXP } = getLevelInfo(xp);
  const todayDone = useDailyChallenge(state => state.completed && state.lastDate === new Date().toISOString().split("T")[0]);
  const vocabCount = useVocabulary(state => Object.keys(state.words).length);
  const unreviewedErrors = useErrors(state => state.errors.filter(error => !error.reviewed).length);
  const unlockedBadges = useAchievements(state => Object.keys(state.unlocked).length);

  const doneLessons = Object.values(lessons).filter((l) => l.completed).length;
  const doneExercises = Object.values(exercisesDone).filter(Boolean).length;
  const quizzesTaken = Object.values(quizResults).reduce((s, arr) => s + arr.length, 0);
  const stats = [
    { value: doneLessons, label: "Lessons", hue: "primary" },
    { value: doneExercises, label: "Exercises", hue: "ruby" },
    { value: quizzesTaken, label: "Quizzes", hue: "info" },
  ] as const;

  const quickLinks = QUICK_LINKS.filter(link => link.href !== "/daily-challenge");
  const earned = TROPHIES.filter(t => xp >= t.xp).length;
  const coursePercents = levels.map(lv => courseSnapshot(lv.lessons.map(lesson => lesson.id), modules, lessons).percent);

  return (
    <motion.div variants={container} initial={false} animate="show" className="camp-hub-v2 camp-dashboard-hub learning-page">
      {/* ─── Header ─── */}
      <motion.div variants={itemAnim}>
        <HubHero eyebrow="Dashboard" art="BarChart3"
          title={profile ? `Welcome, ${profile.name}!` : "Welcome to EnglishCamp!"}
          description={xp > 0 ? <>Keep up the great work — you&apos;re making progress every day</> : "Start with one short lesson today. Every step counts."}
          stats={[
            ...stats.map(s => ({ label: s.label, value: s.value })),
            { label: "Day streak", value: <span className="camp-dash-streak" data-active={streak > 0}><LearningArt name="Flame" size={18} />{streak}</span> },
          ]}
          action={<div className="camp-dash-xp"><XPBar xp={xp} level={level} title={title} nextXP={nextXP} /></div>} />
      </motion.div>

      {/* ─── Today ─── */}
      <motion.section variants={itemAnim} className="camp-hub-today" aria-label="Today">
        <Link prefetch={false} href="/daily-challenge" className="camp-hub-today-tile" data-done={todayDone}>
          <span className="camp-hub-today-icon"><DashboardArt route="/daily-challenge" size={24} /></span>
          <span><small>Daily Challenge</small><strong>{todayDone ? "Done ✓" : "Available"}</strong></span>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
        {unreviewedErrors > 0 && (
          <Link prefetch={false} href="/weak-areas" className="camp-hub-today-tile" data-tone="error">
            <span className="camp-hub-today-icon"><AlertTriangle size={20} aria-hidden="true" /></span>
            <span><small>Weak Areas</small><strong>{unreviewedErrors} to fix</strong></span>
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
        )}
        <Link prefetch={false} href="/challenge" className="camp-hub-today-tile" data-tone="brand">
          <span className="camp-hub-today-icon"><Trophy size={20} aria-hidden="true" /></span>
          <span><small>Challenges</small><strong>Share & play</strong></span>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      </motion.section>

      {/* ─── Quick Access ─── */}
      <motion.section variants={itemAnim} className="camp-learning-library-group" aria-labelledby="dash-quick">
        <GroupHead id="dash-quick" label="Quick Access" count={quickLinks.length} />
        <div className="camp-dash-quick">
          {quickLinks.map((link) => {
            const badgeText = getBadge(link, vocabCount, unlockedBadges, todayDone);
            return (
              <Link prefetch={false} key={link.href} href={link.href} className="camp-learning-library-card camp-dash-quick-card">
                <span className="camp-library-card-icon"><DashboardArt route={link.href} size={24} /></span>
                <span className="camp-library-card-copy">
                  <strong>{link.label}</strong>
                  {badgeText && <span className="camp-hub-meta"><span className="camp-hub-level">{badgeText}</span></span>}
                </span>
                <ChevronRight className="camp-library-card-arrow" size={18} aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </motion.section>

      {/* ─── Widgets ─── */}
      <motion.div variants={itemAnim} className="camp-dash-widgets">
        <div className="camp-dash-widget-col">
          <WordOfDay />
          <ProgressChart />
        </div>
        <div className="camp-dash-widget-col">
          <StudyTimer />
          <WeeklyGoalWidget />
        </div>
      </motion.div>

      {/* ─── Activity Chart ─── */}
      <motion.div variants={itemAnim} className="camp-dash-panel">
        <ActivityChart />
      </motion.div>

      {/* ─── Level Progress ─── */}
      <motion.section variants={itemAnim} id="courses" className="camp-learning-library-group" aria-labelledby="dash-courses">
        <GroupHead id="dash-courses" label="Level Progress" count={levels.length} done={coursePercents.filter(p => p >= 100).length} total={levels.length} unit="completed" />
        <div className="camp-course-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {levels.map((lv, i) => {
            const best = Math.max(0, ...(quizResults[lv.id]?.map((r) => r.score) ?? []));
            return (
              <CoursePreviewCard key={lv.id} course={lv} progress={coursePercents[i]} best={best} />
            );
          })}
        </div>
      </motion.section>

      {/* ─── Training ─── */}
      <motion.div variants={itemAnim} className="camp-dash-training">
        <PracticeFrame illustration="none" layout="quiz"><NounGenderTrainer /></PracticeFrame>
        <PracticeFrame illustration="none" layout="quiz"><SentenceBuilder /></PracticeFrame>
      </motion.div>

      {/* ─── Error Review ─── */}
      <motion.div variants={itemAnim}>
        <PracticeFrame illustration="none" layout="quiz"><ErrorReview /></PracticeFrame>
      </motion.div>

      {/* ─── Achievements ─── */}
      <motion.section variants={itemAnim} className="camp-learning-library-group" aria-labelledby="dash-achievements">
        <GroupHead id="dash-achievements" label="Achievements" done={earned} total={TROPHIES.length} unit="earned" />
        <ul className="camp-dash-trophies">
          {TROPHIES.map((t) => {
            const got = xp >= t.xp;
            return (
              <li key={t.label} className="camp-dash-trophy" data-earned={got}>
                <span className="camp-dash-trophy-art"><LearningArt name={t.icon} size={24} className="" /></span>
                <strong>{t.label}</strong>
                <small>{t.xp} XP</small>
              </li>
            );
          })}
        </ul>
      </motion.section>

      {/* ─── Recent Activity ─── */}
      <motion.section variants={itemAnim} className="camp-learning-library-group" aria-label="Recent Activity">
        <RecentActivity lessonsDone={doneLessons} exercisesDone={doneExercises} quizzesTaken={quizzesTaken} />
      </motion.section>
    </motion.div>
  );
}
