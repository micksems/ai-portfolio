import Dashboard from "./DashboardClient";
import { jobSearchData } from "@/data/jobSearchData";
import { activeShortlist } from "@/lib/job-search-model.mjs";
import summary from "@/data/publicJobSearchSummary.json";
import verified from "@/data/publicJobSearchShortlist.json";

export const dynamic = "force-dynamic";

export default function JobSearchPage() {
  // Only the previously published shortlist fields and aggregate counts leave this route.
  const saved = new Map(activeShortlist(jobSearchData).map((job) => [job.canonicalKey, job]));
  const shortlist = verified.keys.map((key) => saved.get(key)).filter(Boolean)
    .map(({ canonicalKey, company, position, url }) => ({ canonicalKey, company, position, url }));
  return <Dashboard summary={summary} activeJobs={shortlist} shortlistCheckedAt={verified.checkedAt} />;
}
