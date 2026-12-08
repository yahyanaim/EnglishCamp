"use client";

import { PageWrapper } from "@/components/layout/PageWrapper";
import { BriefeSchreiben } from "@/components/learn/BriefeSchreiben";
import { HubContinue, HubHero } from "@/components/learn/HubHero";
import { useState } from "react";
import { BRIEFE } from "@/data/briefe";
import { useWritingDone } from "@/lib/writingProgress";

export default function BriefeSchreibenPage() {
  const { done } = useWritingDone();
  const practised = BRIEFE.filter(b => done.includes(`letter-${b.id}`)).length;
  const [request, setRequest] = useState<{ id: string; n: number } | null>(null);
  const next = BRIEFE.find(b => !done.includes(`letter-${b.id}`)) ?? BRIEFE[0];
  return (
    <PageWrapper>
      <div className="camp-hub-v2 space-y-6">
        <HubHero eyebrow="Writing" title="Letter Writing" art="FileText"
          description="Formal and informal letters and emails for B2-style tasks. Write your own, then compare it with the model and the useful phrases."
          stats={[
            { label: "Letters", value: BRIEFE.length },
            { label: "Practised", value: practised },
            { label: "Formal", value: BRIEFE.filter(b => b.type === "formal").length },
            { label: "Informal", value: BRIEFE.filter(b => b.type === "informal").length },
          ]}
          progress={{ value: practised, total: BRIEFE.length, label: "Letters practised" }}
          action={<HubContinue art="FileText" kicker={practised === BRIEFE.length ? "Practise again" : practised ? "Next letter" : "Start here"} title={next.subject} meta={next.type === "formal" ? "Formal letter" : "Informal letter"} onClick={() => setRequest(r => ({ id: next.id, n: (r?.n ?? 0) + 1 }))} />} />
        <BriefeSchreiben openRequest={request} />
      </div>
    </PageWrapper>
  );
}
