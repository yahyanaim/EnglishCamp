/** M10: the achievement certificate needs a share of the plan's sessions (admin setting, 75% of 156 = 117 by default). */
export type CertificateRule = { share: number; total: number; required: number };

/** The line learners see in the plan and on the final-exam card, and how many sessions are left. */
export function certificateProgress(rule: CertificateRule, done: number) {
  const left = Math.max(0, rule.required - done);
  return {
    left,
    line: `Certificate: ${rule.required} of ${rule.total} sessions needed · you have ${done}`,
    detail: left ? `${left} ${left === 1 ? 'session' : 'sessions'} left before the certificate can be issued.` : 'You have done enough sessions for the certificate.',
  };
}

export const validRule = (v: unknown): v is CertificateRule => {
  const r = v as CertificateRule;
  return !!r && typeof r === 'object' && [r.share, r.total, r.required].every(n => Number.isInteger(n) && n >= 0) && r.required <= r.total;
};
