import Link from "next/link";
import styles from "./dashboard.module.css";

const checkTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles", month: "short", day: "numeric",
  hour: "numeric", minute: "2-digit", timeZoneName: "short",
});

export default function Dashboard({ summary, activeJobs }) {
  const metrics = [
    { label: "Applications", value: summary.applications, description: `${summary.cohort} in the tracked cohort` },
    { label: "Completed hiring steps", value: summary.interviews + summary.assessments, description: `${summary.interviews} live interviews/calls · ${summary.assessments} assessments or recorded screens` },
    { label: "Offers", value: summary.offers, description: `${summary.acceptedOffers} accepted` },
    { label: "Rejections", value: summary.rejections, description: "Confirmed applications that were rejected" },
  ];

  return (
    <main className={styles.page} aria-labelledby="job-search-heading">
      <div className={styles.shell}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Career Control Center</p>
            <h1 id="job-search-heading" className={styles.title}>Job search</h1>
            <p className={styles.subtitle}>Application totals updated {summary.updatedAt}</p>
          </div>
          <div className={styles.headerActions}>
            <Link href="/" className={styles.portfolioLink}><span aria-hidden="true">←</span> Portfolio</Link>
            <a href="https://docs.google.com/spreadsheets/d/1Kvb_4CM_FcOEVubMq8LTNFve6LOqw4uxU_SMDMVN44o/edit" target="_blank" rel="noopener noreferrer" className={styles.button}>
              Open source sheet <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </header>

        <dl className={styles.stats}>
          <div className={styles.feature}>
            <dt className={styles.featureLabel}>To apply</dt>
            <dd className={styles.featureCount}>{activeJobs.length}</dd>
            <dd className={styles.featureDetail}>
              {activeJobs.length > 0 ? "Refreshed automatically three times a day." : "No verified openings on the shortlist."}
            </dd>
          </div>
          {metrics.map(({ label, value, description }) => (
            <div className={styles.stat} key={label}>
              <dt className={styles.statLabel}>{label}</dt>
              <dd className={styles.statCount}>{value}</dd>
              <dd className={styles.statDetail}>{description}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.footnote}>Applications are unique confirmed submissions, including those rejected or closed. Live interviews and recruiter calls are counted separately from assessments and recorded screens.</p>

        <section className={styles.shortlist} aria-labelledby="active-jobs-heading">
          <p className={styles.eyebrow}>Application links</p>
          <h2 id="active-jobs-heading">Verified shortlist</h2>
          <p className={styles.shortlistIntro}>New jobs appear once the employer’s application route is verified. Closed jobs are removed, and unchecked links expire after 26 hours.</p>
          {activeJobs.length === 0 ? (
            <p className={styles.empty}>No saved roles passed the latest check.</p>
          ) : (
            <ul className={styles.jobList}>
              {activeJobs.map((job) => (
                <li className={styles.job} key={job.canonicalKey}>
                  <div className={styles.jobText}>
                    <p className={styles.company}>{job.company}</p>
                    <h3>{job.position}</h3>
                    <p className={styles.checked}>Application checked {checkTime.format(new Date(job.verifiedAt))}</p>
                  </div>
                  <a href={job.url} target="_blank" rel="noopener noreferrer" className={styles.button}>
                    View job <span aria-hidden="true">↗</span><span className="sr-only"> at {job.company} (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
