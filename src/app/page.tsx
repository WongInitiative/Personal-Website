import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { StarField } from "@/components/StarField"
import { ProjectsSection } from "@/components/ProjectsSection"
import {
  Lock,
  MapPin,
  GraduationCap,
  Briefcase,
  ChevronRight,
  Github,
  CalendarDays,
  ArrowDown,
} from "lucide-react"

// ─── Data ────────────────────────────────────────────────────────────────────

const workHistory = [
  {
    company: "RCSB Protein Data Bank",
    role: "Software Engineer Intern",
    period: "Summer 2020",
    description:
      "Organized, cleansed, and visualized large-scale protein data to power the PDB's public search tool. Built data pipelines and interactive charts to surface insights from biological datasets.",
    tech: ["MongoDB", "MongoDB Charts", "Python", "Data Visualization"],
    icon: "🔬",
  },
  {
    company: "Stoke Therapeutics",
    role: "Software Engineer Intern",
    period: "Summer 2018",
    description:
      "Automated oligonucleotide sequence design using Python and Snakemake, reducing manual processing time significantly. Built a secure internal frontend web application for the bioinformatics team.",
    tech: ["Python", "Snakemake", "HTML", "JavaScript", "jQuery", "Bootstrap"],
    icon: "🧬",
  },
  {
    company: "Baskin Robbins",
    role: "Crewmate",
    period: "2016–2017 · 2021–2022",
    description:
      "Delivered excellent customer service in a fast-paced retail environment. Developed strong communication, time management, and teamwork skills that carry over directly into collaborative engineering work.",
    tech: ["Communication", "Teamwork", "Time Management"],
    icon: "🍦",
  },
]

const skills = {
  Languages: [
    "Java", "C", "Python", "Pandas", "R", "SQL", "MongoDB",
    "HTML5", "CSS", "JavaScript", "TypeScript", "C#", "Scheme", "Prolog",
  ],
  Technologies: [
    "MongoDB Charts", "Snakemake", "Docker", "Google Cloud Platform",
    "GitHub", "Unix Terminal", "Next.js", "React", "Prisma", "Google Calendar API",
  ],
  General: [
    "Full Stack Development", "Mathematics", "Problem Solving", "Teamwork",
    "Communication", "Time Management", "3D Modeling", "3D Printing",
  ],
}

const coursework = [
  "Intro to Computer Science",
  "Data Structures",
  "Computer Architecture",
  "Discrete Structures I & II",
  "Systems Programming",
  "Principles of Programming Languages",
  "Principles of Database Management",
  "Internet Technology",
  "Design & Analysis of Algorithms",
  "Distributed Systems",
  "Intro to Artificial Intelligence",
  "Calculus I & II",
  "Linear Algebra",
  "Linear Optimization",
]

const skillColors: Record<string, string> = {
  Languages: "border-primary/30 text-primary bg-primary/5",
  Technologies: "border-accent/30 text-accent bg-accent/5",
  General: "border-emerald-500/30 text-emerald-400 bg-emerald-500/5",
}

// ─── Section Heading ─────────────────────────────────────────────────────────

function SectionHeading({
  label,
  title,
  subtitle,
}: {
  label: string
  title: string
  subtitle?: string
}) {
  return (
    <div className="text-center mb-16">
      <span className="inline-block text-xs font-semibold tracking-[0.2em] uppercase text-primary mb-3 px-3 py-1 rounded-full border border-primary/20 bg-primary/5">
        {label}
      </span>
      <h2 className="text-3xl sm:text-4xl font-bold text-foreground mt-3 mb-4">
        {title}
      </h2>
      {subtitle && (
        <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  )
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground antialiased">

      {/* ── Navigation ──────────────────────────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-foreground hover:text-primary transition-colors"
          >
            <span className="text-primary">K</span>W
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-1">
            {[
              { label: "About", href: "#about" },
              { label: "Projects", href: "#projects" },
              { label: "Work", href: "#work" },
              { label: "Skills", href: "#skills" },
            ].map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground rounded-md hover:bg-secondary/50 transition-all"
              >
                {label}
              </a>
            ))}
            <Link href="/schedule">
              <Button
                size="sm"
                className="ml-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_-3px_hsl(217,91%,60%,0.4)] hover:shadow-[0_0_20px_-3px_hsl(217,91%,60%,0.6)] transition-all"
              >
                <CalendarDays className="h-3.5 w-3.5 mr-1.5" />
                Schedule a Meeting
              </Button>
            </Link>
            <Link
              href="/admin"
              className="ml-1 p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all"
              aria-label="Admin login"
            >
              <Lock className="h-3.5 w-3.5" />
            </Link>
          </nav>

          {/* Mobile: just the schedule button + admin */}
          <div className="flex md:hidden items-center gap-2">
            <Link href="/schedule">
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                <CalendarDays className="h-3.5 w-3.5" />
                <span className="sr-only">Schedule</span>
              </Button>
            </Link>
            <Link href="/admin" aria-label="Admin login" className="p-2 text-muted-foreground hover:text-foreground">
              <Lock className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Starfield background */}
        <StarField />

        {/* Radial gradient glow behind content */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 50%, hsl(217 91% 60% / 0.07) 0%, transparent 70%), radial-gradient(ellipse 60% 40% at 60% 40%, hsl(271 81% 66% / 0.05) 0%, transparent 60%)",
          }}
        />

        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-medium tracking-wide mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            Available for full-time opportunities
          </div>

          {/* Name */}
          <h1 className="text-5xl sm:text-7xl font-bold tracking-tight mb-6 leading-none">
            <span className="text-foreground">Kelton</span>
            <br />
            <span
              style={{
                background: "linear-gradient(135deg, hsl(217,91%,65%) 0%, hsl(271,81%,70%) 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Wong
            </span>
          </h1>

          {/* Title */}
          <p className="text-xl sm:text-2xl text-muted-foreground font-medium mb-6 tracking-wide">
            Software Engineer
          </p>

          {/* Bio */}
          <p className="text-muted-foreground max-w-2xl mx-auto text-base sm:text-lg leading-relaxed mb-10">
            CS grad from Rutgers University building full-stack web applications, developer tools,
            and the occasional game. I care about clean code, thoughtful design, and software
            that actually solves problems.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="#projects">
              <Button
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_30px_-5px_hsl(217,91%,60%,0.5)] hover:shadow-[0_0_40px_-5px_hsl(217,91%,60%,0.7)] transition-all gap-2 px-8"
              >
                View My Work
                <ChevronRight className="h-4 w-4" />
              </Button>
            </a>
            <Link href="/schedule">
              <Button
                size="lg"
                variant="outline"
                className="border-border hover:border-primary/50 hover:bg-primary/5 hover:text-primary gap-2 px-8 transition-all"
              >
                <CalendarDays className="h-4 w-4" />
                Schedule a Meeting
              </Button>
            </Link>
          </div>

          {/* Scroll hint */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-muted-foreground/40 animate-bounce">
            <ArrowDown className="h-5 w-5" />
          </div>
        </div>
      </section>

      {/* ── About / Education ───────────────────────────────────────────────── */}
      <section id="about" className="py-28 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <SectionHeading
            label="About"
            title="Education & Background"
            subtitle="Building things with code since high school — from bioinformatics pipelines to arcade games."
          />

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Education card */}
            <div className="group rounded-xl border border-border bg-card p-8 hover:border-primary/40 hover:shadow-[0_0_30px_-5px_hsl(217,91%,60%,0.15)] transition-all duration-300">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <GraduationCap className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">
                    Rutgers University
                  </h3>
                  <p className="text-primary text-sm font-medium mb-2">
                    B.S. Computer Science
                  </p>
                  <p className="text-muted-foreground text-sm mb-1">
                    Concentration: Computers &amp; Software Systems
                  </p>
                  <p className="text-muted-foreground text-sm mb-3">
                    Class of 2022
                  </p>
                  <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
                    <MapPin className="h-3.5 w-3.5" />
                    New Brunswick, NJ
                  </div>
                </div>
              </div>
            </div>

            {/* Quick facts card */}
            <div className="rounded-xl border border-border bg-card p-8 hover:border-accent/40 hover:shadow-[0_0_30px_-5px_hsl(271,81%,66%,0.15)] transition-all duration-300">
              <h3 className="text-lg font-semibold text-foreground mb-4">Quick Facts</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {[
                  { icon: "🇺🇸", text: "U.S. Citizen" },
                  { icon: "🌐", text: "Full-stack development across web & systems" },
                  { icon: "🎮", text: "Game dev & 3D printing hobbyist" },
                  { icon: "🔬", text: "Experience in bioinformatics tooling" },
                  { icon: "📍", text: "Open to remote & on-site opportunities" },
                ].map(({ icon, text }) => (
                  <li key={text} className="flex items-start gap-3">
                    <span className="text-base leading-5">{icon}</span>
                    <span className="leading-5">{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Projects ────────────────────────────────────────────────────────── */}
      <section id="projects" className="py-28 px-6 relative">
        {/* Subtle section background */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 100% 50% at 50% 0%, hsl(222 47% 8% / 1) 0%, transparent 100%)",
          }}
        />
        <div className="max-w-6xl mx-auto relative z-10">
          <SectionHeading
            label="Projects"
            title="Things I've Built"
            subtitle="A selection of personal and academic projects spanning game development, systems programming, and full-stack web apps."
          />
          <ProjectsSection />
        </div>
      </section>

      {/* ── Work History ────────────────────────────────────────────────────── */}
      <section id="work" className="py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <SectionHeading
            label="Experience"
            title="Work History"
            subtitle="Internships and jobs that shaped my technical skills and professional approach."
          />

          <div className="max-w-3xl mx-auto relative">
            {/* Timeline line */}
            <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-primary/40 via-border to-transparent" />

            <div className="space-y-10">
              {workHistory.map((job, idx) => (
                <div key={idx} className="relative flex gap-8 group">
                  {/* Timeline dot */}
                  <div className="relative flex-shrink-0 w-12 h-12 rounded-full border border-border bg-card flex items-center justify-center text-xl group-hover:border-primary/40 transition-colors z-10">
                    {job.icon}
                  </div>

                  {/* Content */}
                  <div className="flex-1 pb-2 rounded-xl border border-border bg-card p-6 group-hover:border-primary/30 hover:shadow-[0_0_20px_-5px_hsl(217,91%,60%,0.15)] transition-all duration-300">
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="font-semibold text-foreground">{job.company}</h3>
                        <p className="text-primary text-sm font-medium">{job.role}</p>
                      </div>
                      <span className="text-xs text-muted-foreground bg-secondary/60 px-2.5 py-1 rounded-full border border-border">
                        {job.period}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                      {job.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {job.tech.map((t) => (
                        <Badge
                          key={t}
                          variant="secondary"
                          className="text-xs font-normal bg-secondary/50"
                        >
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Skills ──────────────────────────────────────────────────────────── */}
      <section id="skills" className="py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <SectionHeading
            label="Skills"
            title="Technical Toolkit"
            subtitle="Languages, frameworks, and tools I've worked with across projects and internships."
          />

          <div className="grid md:grid-cols-3 gap-6">
            {(Object.entries(skills) as [keyof typeof skills, string[]][]).map(
              ([category, items]) => (
                <div
                  key={category}
                  className={`rounded-xl border bg-card p-6 hover:shadow-lg transition-all duration-300 ${
                    category === "Languages"
                      ? "hover:border-primary/40 hover:shadow-primary/10"
                      : category === "Technologies"
                      ? "hover:border-accent/40 hover:shadow-accent/10"
                      : "hover:border-emerald-500/40 hover:shadow-emerald-500/10"
                  } border-border`}
                >
                  <h3
                    className={`text-sm font-semibold uppercase tracking-widest mb-4 ${
                      category === "Languages"
                        ? "text-primary"
                        : category === "Technologies"
                        ? "text-accent"
                        : "text-emerald-400"
                    }`}
                  >
                    {category}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {items.map((skill) => (
                      <Badge
                        key={skill}
                        variant="outline"
                        className={`text-xs font-normal ${skillColors[category]}`}
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* ── Coursework ──────────────────────────────────────────────────────── */}
      <section className="py-20 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto">
          <SectionHeading
            label="Academics"
            title="Relevant Coursework"
          />

          <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {coursework.map((course) => (
              <div
                key={course}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-border bg-card/60 hover:border-primary/30 hover:bg-card transition-all text-xs text-muted-foreground hover:text-foreground"
              >
                <ChevronRight className="h-3 w-3 text-primary flex-shrink-0" />
                <span>{course}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="border-t border-border py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold">
                <span className="text-primary">K</span>W
              </span>
              <div className="h-4 w-px bg-border" />
              <span className="text-sm text-muted-foreground">
                Available for full-time opportunities · U.S. Citizen
              </span>
            </div>

            <div className="flex items-center gap-4">
              <a
                href="https://github.com/WongInitiative"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="GitHub"
              >
                <Github className="h-5 w-5" />
              </a>
              <Link href="/schedule">
                <Button
                  size="sm"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5 shadow-[0_0_15px_-3px_hsl(217,91%,60%,0.4)] hover:shadow-[0_0_20px_-3px_hsl(217,91%,60%,0.6)] transition-all"
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  Schedule a Meeting
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-border/50 text-center text-xs text-muted-foreground/50">
            Built with Next.js, TypeScript &amp; Tailwind CSS
          </div>
        </div>
      </footer>

    </div>
  )
}
