"use client";

import emailjs from "@emailjs/browser";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { portfolioData } from "@/data/portfolioData";

const sectionClass = "relative mx-auto w-full max-w-6xl px-6 py-14 md:px-10 md:py-20 lg:py-22";
const cardClass =
  "group flex h-full flex-col justify-between rounded-3xl border border-white/16 bg-[#111112] p-6 sm:p-8 xl:p-9 transition-all duration-200 ease-out motion-safe:hover:-translate-y-0.5 hover:bg-[#151517]";
const actionButtonClass =
  "inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full border border-white/15 bg-white/[0.03] px-6 text-sm font-medium transition-all duration-200 hover:border-white/32 hover:bg-white/[0.07]";
const navItems = [
  { label: "About", id: "about" },
  { label: "Projects", id: "projects" },
  { label: "AI", id: "ai" },
  { label: "Contact", id: "contact" },
];
function SectionHeader({ eyebrow, title, description, align = "left" }) {
  const alignment =
    align === "center"
      ? "mx-auto text-center"
      : align === "right"
        ? "ml-auto text-right"
        : "text-left";

  return (
    <div className={`max-w-2xl ${alignment}`} data-reveal>
      {eyebrow ? (
        <p className="text-[11px] uppercase tracking-[0.32em] text-white/65">{eyebrow}</p>
      ) : null}
      <h2 className="mt-4 text-3xl font-medium tracking-[-0.03em] text-white md:text-4xl">{title}</h2>
      {description ? <p className="mt-4 text-sm leading-7 text-white/75 md:text-base">{description}</p> : null}
    </div>
  );
}

function AboutBio({ bio }) {
  const words = `${bio.join(" ")} Thanks for stopping by, and feel free to`.split(" ");

  return (
    <span className="about-words block" data-reveal>
      {words.map((word, index) => (
        <span key={index} style={{ "--word-index": index }}>{word + " "}</span>
      ))}
      <span style={{ "--word-index": words.length }}>
        <a
          href="#projects"
          className="text-white/90! underline! decoration-white/40! underline-offset-4 hover:text-white! hover:decoration-white!"
        >
          explore my projects
        </a>.
      </span>
    </span>
  );
}

function ProjectLinks({ project, onAsk }) {
  const projectUrl = project.link || "#";
  const codeUrl = project.codeLink || "#";
  const hasProjectUrl = projectUrl !== "#";
  const hasCodeUrl = codeUrl !== "#";
  const duplicateLinks = hasProjectUrl && hasCodeUrl && projectUrl === codeUrl;

  return (
    <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-[#dbdbde]">
      {project.question || project.action ? (
        <a href="#ai" className="project-action"
          aria-label={project.action || `Ask about ${project.title}`}
          onClick={() => onAsk(project.question)}>
          {project.action || "Ask about this project"}
        </a>
      ) : null}
      {hasProjectUrl && !duplicateLinks ? (
        <a
          href={projectUrl}
          aria-label={`View project materials for ${project.title}`}
          target="_blank"
          rel="noreferrer"
          className="project-action"
        >
          View project
        </a>
      ) : null}

      {hasCodeUrl ? (
        <a
          href={codeUrl}
          aria-label={`View code for ${project.title}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-2 text-sm transition-colors duration-200 hover:text-white"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
            <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.04c-3.34.72-4.04-1.41-4.04-1.41-.55-1.38-1.33-1.75-1.33-1.75-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.22 1.84 1.22 1.08 1.8 2.82 1.28 3.5.98.11-.76.42-1.28.77-1.58-2.67-.3-5.47-1.31-5.47-5.86 0-1.3.47-2.36 1.23-3.19-.12-.3-.53-1.52.12-3.17 0 0 1.01-.32 3.3 1.22a11.6 11.6 0 0 1 6 0c2.28-1.54 3.29-1.22 3.29-1.22.66 1.65.25 2.87.12 3.17.77.83 1.23 1.89 1.23 3.19 0 4.56-2.8 5.55-5.48 5.85.43.37.81 1.1.81 2.23v3.31c0 .32.21.69.83.58A12 12 0 0 0 12 .5Z" />
          </svg>
          <span>View code</span>
        </a>
      ) : null}
    </div>
  );
}

function ProjectCard({ project, hidden, onAsk }) {
  return (
    <article
      hidden={hidden}
      data-reveal
      className={cardClass}
    >
      <div>
        <p className="project-category">{project.subtitle}</p>
        <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">{project.title}</h3>
        <p className="mt-4 text-[15px] leading-6 text-[#d7d7dc] md:text-base md:leading-7 md:text-white/75">{project.description}</p>
        {project.outcome ? (
          <p className="mt-4 text-sm italic leading-6 text-white/48">{project.outcome}</p>
        ) : null}
      </div>

      <div className="mt-7">
        <div className="flex flex-wrap gap-2.5">
          {project.tools.map((tool) => (
            <span
              key={tool}
              className="inline-flex items-center rounded-md border border-white/5 bg-[#242425] px-[9px] py-1 text-xs text-[#d8d8dc]"
            >
              {tool}
            </span>
          ))}
        </div>

        <ProjectLinks project={project} onAsk={onAsk} />
      </div>
    </article>
  );
}

function StatCard({ item, index }) {
  return (
    <div
      key={item.label}
      data-reveal
      style={{ transitionDelay: `${index * 60}ms` }}
      className="flex h-full min-h-[112px] flex-col justify-start rounded-2xl border border-white/13 bg-[#0c0c0d]/70 px-4 py-5 text-center"
    >
      <p className="text-3xl leading-[1.2] font-semibold tracking-[-0.03em] text-white tabular-nums">{item.value}</p>
      <p className="mt-2 text-sm leading-5 text-balance text-[#c3c3c8]">{item.label}</p>
    </div>
  );
}

function CourseworkTicker({ coursework, workshops }) {
  const [expanded, setExpanded] = useState(false);
  const tickerRef = useRef(null);
  const playbackFrameRef = useRef(null);
  const subjects = [...coursework, ...workshops.map((title) => `${title} (Workshop)`)];
  const courseworkGroup = subjects;

  useEffect(() => {
    return () => {
      if (playbackFrameRef.current) {
        window.cancelAnimationFrame(playbackFrameRef.current);
      }
    };
  }, []);

  function easeTickerTo(targetRate) {
    const track = tickerRef.current;
    const animation = track?.getAnimations()[0];

    if (!animation) return;

    if (playbackFrameRef.current) {
      window.cancelAnimationFrame(playbackFrameRef.current);
    }

    const step = () => {
      const currentRate = animation.playbackRate;
      const nextRate = currentRate + (targetRate - currentRate) * 0.08;

      animation.playbackRate = Math.abs(targetRate - nextRate) < 0.01 ? targetRate : nextRate;

      if (animation.playbackRate !== targetRate) {
        playbackFrameRef.current = window.requestAnimationFrame(step);
      }
    };

    playbackFrameRef.current = window.requestAnimationFrame(step);
  }

  return (
    <section className="relative w-full overflow-x-hidden py-10 md:py-14">
      <p className="mx-auto max-w-6xl px-6 text-center text-sm font-semibold uppercase tracking-[0.34em] text-white/58 md:px-10 md:text-base" data-reveal>
        Coursework &amp; Workshops
      </p>
      <div
        className="coursework-ticker mt-7"
        id="course-list"
        data-expanded={expanded}
        role="group"
        aria-label="Fordham courses and workshops"
        onPointerEnter={() => easeTickerTo(0.28)}
        onPointerLeave={() => easeTickerTo(1)}
        data-reveal
      >
        <div className="coursework-track" ref={tickerRef}>
          {[0, 1].map((group) => (
            <div className="coursework-group" key={group} aria-hidden={group === 1}>
              {courseworkGroup.map((course, index) => (
                <span className="coursework-pill" key={`${group}-${course}-${index}`}>
                  {course}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <button type="button" className="course-toggle" aria-controls="course-list"
        aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? "Show ticker" : "View all courses"}
      </button>
    </section>
  );
}

const categories = ["All", "AI & automation", "Analytics", "Apps & design"];

export default function HomePage() {
  const [category, setCategory] = useState("All");
  const questionRef = useRef(null);
  const resumeDialog = useRef(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [profileImageError, setProfileImageError] = useState(false);
  const [resumeEmail, setResumeEmail] = useState("");
  const [resumeError, setResumeError] = useState("");
  const [resumeConfirmation, setResumeConfirmation] = useState("");
  const [resumeSending, setResumeSending] = useState(false);

  const { personal, about, contact, coursework, projects, metrics, ai, ux, apps } = portfolioData;

  useEffect(() => {
    const elements = document.querySelectorAll("[data-reveal]");

    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -8% 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);

    if (!sections.length) return undefined;

    const updateActiveSection = () => {
      const viewportTarget = window.innerHeight * 0.32;
      let currentSection = "home";

      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();

        if (rect.top <= viewportTarget) {
          currentSection = section.id;
        }
      });

      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setActiveSection(atBottom ? "contact" : currentSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  function chooseQuestion(prompt) {
    if (prompt && !loading) {
      setQuestion(prompt);
      setAnswer("");
    }
    questionRef.current?.focus({ preventScroll: true });
    document.getElementById("ai")?.scrollIntoView();
  }

  async function handleAsk(event) {
    event.preventDefault();

    if (loading || !question.trim()) return;

    setLoading(true);
    setAnswer("");

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
      });

      const data = await response.json();

      if (!response.ok || !data.answer) throw new Error();
      setAnswer(data.answer);
    } catch {
      setAnswer("The assistant is unavailable right now. Please try again or use the contact links below.");
    } finally {
      setLoading(false);
    }
  }

  function openResumeModal() {
    resumeDialog.current?.showModal();
    setResumeError("");
    setResumeConfirmation("");
  }

  function closeResumeModal() {
    resumeDialog.current?.close();
    setResumeError("");
  }

  async function handleResumeRequest(event) {
    event.preventDefault();
    if (resumeSending) return;
    const email = resumeEmail.trim();

    if (!email || !email.includes("@")) {
      setResumeError("Please enter a valid email.");
      return;
    }

    setResumeSending(true);
    setResumeError("");

    try {
      await emailjs.send(
        "service_wyr9isx",
        "template_7sua9lt",
        { from_email: email },
        "uBpLKSHkhcuEeOxsx"
      );

      resumeDialog.current?.close();
      setResumeEmail("");
      setResumeError("");
      setResumeConfirmation("Thanks. I’ll send my resume to your inbox.");
    } catch {
      setResumeError(`The request didn’t go through. Please email ${contact.publicEmail}.`);
    } finally {
      setResumeSending(false);
    }
  }

  return (
    <main className="portfolio relative min-h-screen bg-[#050505] text-white">
      <div className="hero-light" aria-hidden="true" />

      <header className="sticky top-0 z-50 border-b border-white/10 bg-black/55 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between px-4 py-2 md:flex-row md:px-10 md:py-4">
          <a
            href="#home"
            className="text-sm font-medium tracking-[0.2em] text-white/90 transition-colors duration-200 hover:text-white"
          >
            {personal.name}
          </a>

          <nav aria-label="Portfolio" className="flex items-center gap-1 text-sm text-white/60 md:gap-6">
            {navItems.map((item) => (
              <a
                key={item.id}
                aria-current={activeSection === item.id ? "location" : undefined}
                href={`#${item.id}`}
                className={`rounded-full px-2 py-2.5 md:px-3 md:py-1.5 transition-all duration-200 ${
                  activeSection === item.id
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:bg-white/8 hover:text-white"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <section id="home" className={sectionClass}>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.28fr_0.72fr]">
          <div className="max-w-3xl text-center lg:text-left" data-reveal>
            <p className="text-[11px] uppercase tracking-[0.32em] text-white/65">{personal.location}</p>
            <h1 className="mt-6 text-5xl font-semibold leading-[1.01] tracking-[-0.045em] text-white sm:text-6xl md:text-7xl lg:text-[clamp(3.5rem,5.8vw,4.375rem)]">
              <span className="block">{personal.heroTitle[0]}</span>
              <span className="block">{personal.heroTitle[1]}</span>
              <span className="sr-only">{personal.heroTitle[2].replace("->", "to")}</span>
              <span className="hero-word-wrap mt-1 block" aria-hidden="true">
                <span className="hero-roll">
                  <span>Numbers</span>
                  <span className="solutions-text">Solutions</span>
                  <span>Numbers</span>
                </span>
              </span>
            </h1>

            <div className="hero-actions mt-10 flex flex-wrap justify-center gap-3 lg:justify-start">
              <a href="#projects" aria-label="View projects" className={actionButtonClass}>
                View projects
              </a>
              <a href="#ai" aria-label="Ask the assistant" className={actionButtonClass}>
                Ask AI
              </a>
              <button type="button" aria-haspopup="dialog" onClick={openResumeModal} className={actionButtonClass}>
                Request resume
              </button>
            </div>

            {resumeConfirmation ? (
              <p role="status" className="mt-4 text-sm text-white/68">{resumeConfirmation}</p>
            ) : null}
          </div>

          <div className="hero-stats rounded-3xl border border-white/10 bg-white/[0.04] p-6 md:p-7" data-reveal>
            <div className="grid grid-cols-2 auto-rows-fr gap-4">
              {metrics.stats.map((item, index) => (
                <StatCard key={item.label} item={item} index={index} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="about" className={sectionClass}>
        <div className="grid items-center gap-10 lg:grid-cols-[0.62fr_1.38fr]">
          <div className="flex justify-center lg:justify-start" data-reveal>
            {!profileImageError ? (
              <div className="relative size-56 overflow-hidden rounded-full border border-white/10 bg-white/[0.04] shadow-[0_0_0_1px_rgba(255,255,255,0.04)] md:size-68">
                {/* Covering the circle with a 3:2 photo requires 1.5 times its width. */}
                <Image
                  src={about.image}
                  alt={about.name}
                  fill
                  sizes="(min-width: 48rem) 25.5rem, 21rem"
                  quality={90}
                  className="object-cover object-[72%_center]"
                  onError={() => setProfileImageError(true)}
                />
              </div>
            ) : (
              <div className="flex size-56 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-4xl font-semibold text-white/80 md:size-68">
                MS
              </div>
            )}
          </div>

          <div className="about-copy">
            <SectionHeader
              eyebrow="About Me"
              title="Hi, I'm Misha Semenov"
              description={<AboutBio bio={about.bio} />}
            />
          </div>
        </div>
      </section>

      <CourseworkTicker coursework={coursework} workshops={portfolioData.workshops} />

      <section id="projects" className={sectionClass}>
        <SectionHeader
          eyebrow="Projects"
          title="Selected work"
          align="center"
        />

        <div className="project-filters" role="group" aria-label="Filter projects">
          {categories.map((label) => (
            <button key={label} type="button" aria-pressed={category === label}
              onClick={() => setCategory(label)}>
              {label}
            </button>
          ))}
        </div>
        <div className="project-grid mt-9 grid grid-cols-1 gap-6 md:mt-11 md:gap-8 lg:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.title} project={project} onAsk={chooseQuestion}
              hidden={category !== "All" && category !== project.group} />
          ))}

          <article
            data-reveal
            hidden={category !== "All" && category !== "Apps & design"}
            className={cardClass}
          >
            <div>
              <p className="project-category">Design</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">{ux.heading}</h3>
              <p className="mt-4 text-[15px] leading-6 text-[#d7d7dc] md:text-base md:leading-7 md:text-white/75">{ux.body}</p>
            </div>

            <div className="mt-6">
              <a href={ux.link || "#"} target="_blank" rel="noreferrer" className="project-action">
                {ux.linkLabel}
              </a>
            </div>
          </article>

          <article
            data-reveal
            hidden={category !== "All" && category !== "Apps & design"}
            className={cardClass}
          >
            <div>
              <p className="project-category">Product Design</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white">Apps for New Yorkers</h3>
              <ul className="mt-5 divide-y divide-white/10">
                {apps.map((app) => (
                  <li key={app.name} className="py-4 first:pt-0 last:pb-0">
                    <a
                      href={app.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/app block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                      <span className="flex items-center justify-between gap-4 text-base font-medium text-white">
                        {app.name}
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
                          className="h-5 w-5 text-white/75 transition-transform motion-safe:group-hover/app:translate-x-0.5 motion-safe:group-hover/app:-translate-y-0.5">
                          <path d="M5 19 19 5M6 5h13v13" />
                        </svg>
                      </span>
                      <span className="mt-2 block text-[15px] leading-6 text-[#d7d7dc] md:text-base md:leading-7 md:text-white/75">{app.description}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      </section>

      <section id="ai" className={sectionClass}>
        <SectionHeader eyebrow="AI Assistant" title={ai.heading} description={ai.subtext} align="center" />

        <div className="assistant-panels mt-10 grid grid-cols-1 gap-6 md:mt-12 md:gap-8 lg:grid-cols-[1.12fr_0.88fr]">
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 md:p-8">
            <form onSubmit={handleAsk} className="flex flex-col gap-5">
              <label htmlFor="portfolio-question" className="text-sm text-[#c2c2c8]">
                Your question
              </label>

              <textarea
                id="portfolio-question"
                ref={questionRef}
                readOnly={loading}
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder={ai.sampleQuestions[0]}
                className="min-h-[160px] rounded-3xl portfolio-field border bg-black/40 px-5 py-4 text-white"
              />

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={loading || !question.trim()}
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition-all duration-200 hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Thinking..." : "Ask AI"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    questionRef.current?.focus();
                    setQuestion("");
                    setAnswer("");
                  }}
                  disabled={loading}
                  className={actionButtonClass}
                >
                  Clear
                </button>
              </div>
            </form>

            <div role="status" className="assistant-answer">
              {loading ? "Looking through my project notes…" : answer}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 md:p-8">
            <p className="text-[11px] uppercase tracking-[0.3em] text-white/65">Choose a question to edit</p>
            <div className="mt-6 flex flex-wrap gap-3.5">
              {ai.sampleQuestions.map((item, index) => (
                <button
                  key={item}
                  type="button"
                  data-reveal
                  style={{ transitionDelay: `${index * 60}ms` }}
                  disabled={loading}
                  onClick={() => chooseQuestion(item)}
                  className="inline-flex min-h-11 items-center rounded-full border border-white/10 bg-white/[0.05] px-4 py-2.5 text-left text-sm leading-6 text-white/72 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/22 hover:bg-white/[0.1] hover:text-white"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className={sectionClass}>
        <div data-reveal className="text-center">
          <p className="text-[11px] uppercase tracking-[0.32em] text-white/65">Contact</p>
          <h2 className="mt-4 text-3xl font-medium tracking-[-0.03em] text-white md:text-4xl">Let’s talk</h2>
        </div>

        <div className="mx-auto mt-10 flex w-full max-w-xl flex-col gap-4 sm:flex-row sm:gap-6">
          <a
            href={`mailto:${contact.publicEmail}`}
            data-reveal
            className="contact-button"
          >
            <svg aria-hidden="true" width="22" height="16.5" viewBox="0 0 44 33">
              <path fill="#4285f4" d="M3 33h7V16L0 8.5V30a3 3 0 0 0 3 3Z" />
              <path fill="#34a853" d="M34 33h7a3 3 0 0 0 3-3V8.5L34 16Z" />
              <path fill="#fbbc04" d="M34 3.5V16l10-7.5v-4a4.5 4.5 0 0 0-7.2-3.6Z" />
              <path fill="#ea4335" d="M10 16V3.5l12 9 12-9V16l-12 9Z" />
              <path fill="#c5221f" d="M0 4.5v4L10 16V3.5L7.2 1A4.5 4.5 0 0 0 0 4.5Z" />
            </svg>
            Email
          </a>

          <a
            href={contact.linkedin || "#"}
            target="_blank"
            rel="noreferrer"
            data-reveal
            style={{ transitionDelay: "60ms" }}
            className="contact-button"
          >
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
              <rect width="24" height="24" rx="2.6" fill="#0a66c2" />
              <circle cx="5.55" cy="5.55" r="2.05" fill="white" />
              <path fill="white" d="M3.8 9h3.5v11.2H3.8zM9.6 9h3.35v1.55H13a3.7 3.7 0 0 1 3.34-1.83c3.57 0 4.22 2.34 4.22 5.38v6.1h-3.49v-5.4c0-1.29-.02-2.95-1.8-2.95s-2.18 1.4-2.18 2.85v5.5H9.6Z" />
            </svg>
            LinkedIn
          </a>
        </div>
      </section>

      <footer className="pb-8 pt-4 text-center text-[13px] text-[#94949b]">
        &copy; 2026 Misha Semenov
      </footer>

      <dialog ref={resumeDialog} aria-labelledby="resume-title" className="resume-dialog">
          <form onSubmit={handleResumeRequest} className="rounded-3xl border border-white/10 bg-[#0b0b0c] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="resume-title" className="text-xl font-semibold text-white">Request my resume</h3>
                <p className="mt-2 text-sm leading-6 text-[#c2c2c8]">
                  Where should I send it?
                </p>
              </div>

              <button
                type="button"
                onClick={closeResumeModal}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 pb-[1px] text-xl leading-none text-[#c2c2c8] transition-colors duration-200 hover:text-white"
                aria-label="Close resume request modal"
              >
                ×
              </button>
            </div>

            <div className="mt-6">
              <input
                type="email"
                required
                autoComplete="email"
                aria-label="Email address"
                value={resumeEmail}
                onChange={(event) => {
                  setResumeEmail(event.target.value);
                  if (resumeError) setResumeError("");
                }}
                placeholder="Your email address"
                className="w-full rounded-2xl portfolio-field border bg-black/40 px-4 py-3 text-white"
              />
              {resumeError ? <p className="mt-2 text-sm text-red-300">{resumeError}</p> : null}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={resumeSending}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition-all duration-200 hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {resumeSending ? "Sending..." : "Send Request"}
              </button>
              <button
                type="button"
                onClick={closeResumeModal}
                className="text-sm text-[#c2c2c8] transition-colors duration-200 hover:text-white"
              >
                Cancel
              </button>
            </div>
          </form>
      </dialog>
    </main>
  );
}
