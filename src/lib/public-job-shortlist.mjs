// The public queue expires independently of the publisher's schedule.
export const SHORTLIST_TTL_MS = 26 * 60 * 60 * 1000;
export const MAX_PUBLIC_JOBS = 6;

export function freshPublicJobs(snapshot, now = Date.now()) {
  if (snapshot?.version !== 1 || !Array.isArray(snapshot.jobs) || !Number.isFinite(now)) return [];
  const seen = new Set(), urls = new Set();
  return snapshot.jobs.flatMap((job) => {
    if (!job || typeof job.id !== "string" || !/^[\w.:-]{5,140}$/.test(job.id)) return [];
    const { id, company, position, url, verifiedAt } = job;
    if (![company, position].every((value) => typeof value === "string" && value.trim() === value && value.length > 0 && value.length <= 180)) return [];
    if (typeof url !== "string" || typeof verifiedAt !== "string" ||
        !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(verifiedAt)) return [];
    const age = now - Date.parse(verifiedAt);
    if (!Number.isFinite(age) || age < 0 || age >= SHORTLIST_TTL_MS) return [];
    try {
      const link = new URL(url);
      if (link.protocol !== "https:" || link.username || link.password || !link.hostname.includes(".") ||
          link.hash || [...link.searchParams.keys()].some((name) => /token|password|secret|referral|auth|session|email|signature|^sig$/i.test(name))) return [];
      if (seen.has(id) || urls.has(link.href)) return [];
      seen.add(id); urls.add(link.href);
      return [{ canonicalKey:id, company, position, url, verifiedAt }];
    } catch { return []; }
  }).slice(0, MAX_PUBLIC_JOBS);
}
