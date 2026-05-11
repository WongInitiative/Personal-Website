"use client"

import React, { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Github, ChevronDown, ChevronUp, ExternalLink } from "lucide-react"

interface Project {
  name: string
  description: string
  longDescription: string
  tech: string[]
  github: string
  highlight?: string
}

const projects: Project[] = [
  {
    name: "Spider Quest",
    description: "Arcade-style Unity game where you control a spider navigating treacherous environments.",
    longDescription:
      "Spider Quest is a fast-paced Unity arcade game built with C# featuring procedurally-influenced level elements, enemy AI, collision physics, and a scoring system. Developed as a personal project to explore game development fundamentals, animation state machines, and Unity's physics engine.",
    tech: ["C#", "Unity", "Game Dev", "3D Modeling"],
    github: "https://github.com/WongInitiative/Spider-Quest",
    highlight: "Game Development",
  },
  {
    name: "MyMalloc",
    description: "Custom C memory allocator implementing first-fit algorithm over a 4096-byte simulated heap.",
    longDescription:
      "MyMalloc is a low-level systems programming project that reimplements the C standard library's malloc/free functions from scratch. It uses a first-fit allocation strategy over a fixed 4096-byte heap buffer, complete with block header metadata, coalescing of freed blocks, and boundary tag validation. Built to deeply understand memory layout and dynamic allocation internals.",
    tech: ["C", "Systems Programming", "Memory Management", "Linux"],
    github: "https://github.com/WongInitiative/MyMalloc",
    highlight: "Systems Programming",
  },
  {
    name: "This Website",
    description: "Full-stack personal portfolio and scheduling platform with Google Calendar integration.",
    longDescription:
      "A modern full-stack personal website built with Next.js 15 (App Router), TypeScript, and Tailwind CSS. Features an admin dashboard protected by NextAuth.js (Google OAuth), a public-facing scheduling system integrated with the Google Calendar API to check availability and create bookings, Prisma ORM with a PostgreSQL database for appointment persistence, and this portfolio landing page.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Google Calendar API", "NextAuth.js", "Prisma", "PostgreSQL"],
    github: "https://github.com/WongInitiative/Personal-Website",
    highlight: "Full Stack",
  },
]

function ProjectCard({ project }: { project: Project }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="group relative rounded-xl border border-border bg-card transition-all duration-300 hover:border-primary/50 hover:shadow-[0_0_30px_-5px_hsl(217,91%,60%,0.2)] overflow-hidden">
      {/* Subtle top gradient accent */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="p-6">
        {/* Header row */}
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge
                variant="outline"
                className="text-xs border-primary/30 text-primary bg-primary/5 font-normal"
              >
                {project.highlight}
              </Badge>
            </div>
            <h3 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors duration-200">
              {project.name}
            </h3>
          </div>
          <Button
            variant="outline"
            size="icon"
            className="shrink-0 border-border hover:border-primary/50 hover:bg-primary/10 hover:text-primary transition-all"
            asChild
          >
            <a href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.name} on GitHub`}>
              <Github className="h-4 w-4" />
            </a>
          </Button>
        </div>

        {/* Description */}
        <p className="text-muted-foreground text-sm leading-relaxed mb-4">
          {project.description}
        </p>

        {/* Expanded content */}
        {expanded && (
          <div className="mb-4 pt-3 border-t border-border">
            <p className="text-sm text-muted-foreground leading-relaxed">
              {project.longDescription}
            </p>
          </div>
        )}

        {/* Tech badges */}
        <div className="flex flex-wrap gap-2 mb-4">
          {project.tech.map((t) => (
            <Badge
              key={t}
              variant="secondary"
              className="text-xs font-normal bg-secondary/60 hover:bg-secondary transition-colors"
            >
              {t}
            </Badge>
          ))}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground hover:bg-secondary/50 -ml-2 gap-1.5 text-xs"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                Less detail
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                More detail
              </>
            )}
          </Button>
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            View on GitHub
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  )
}

export function ProjectsSection() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard key={project.name} project={project} />
      ))}
    </div>
  )
}
