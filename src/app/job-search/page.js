import Dashboard from "./DashboardClient";
import { jobSearchData } from "@/data/jobSearchData";
import { activeShortlist } from "@/lib/job-search-model.mjs";
import summary from "@/data/publicJobSearchSummary.json";

export const dynamic = "force-dynamic";

export default function JobSearchPage() {
  // Only the previously published shortlist fields and aggregate counts leave this route.
  const shortlist = activeShortlist(jobSearchData).map(
    ({ canonicalKey, company, position, status, url }) => ({ canonicalKey, company, position, status, url }),
  );
  return <Dashboard summary={summary} activeJobs={shortlist} />;
}
