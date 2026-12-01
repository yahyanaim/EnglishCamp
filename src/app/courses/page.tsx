"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** The course library lives on the Dashboard (#courses). This address only forwards old links there. */
export default function CoursesPage() {
  const router = useRouter();
  useEffect(() => { router.replace("/dashboard#courses"); }, [router]);
  return <p className="p-6"><Link prefetch={false} href="/dashboard#courses">Open your courses on the Dashboard</Link></p>;
}
