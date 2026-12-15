import Dashboard from "./DashboardClient";
import summary from "@/data/publicJobSearchSummary.json";
import published from "@/data/publicJobSearchShortlist.json";
import { freshPublicJobs } from "@/lib/public-job-shortlist.mjs";

export const dynamic = "force-dynamic";

export default function JobSearchPage() {
  const shortlist = freshPublicJobs(published);
  return <Dashboard summary={summary} activeJobs={shortlist} />;
}
