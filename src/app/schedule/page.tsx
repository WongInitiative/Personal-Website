import Link from "next/link";
import { db } from "@/lib/db";
import { ArrowLeft, Clock, MapPin, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Schedule a Meeting — Kelton Wong",
  description: "Book time with Kelton Wong.",
};

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default async function SchedulePage() {
  const links = await db.schedulingLink.findMany({
    where: {
      isActive: true,
      visibility: "PUBLIC",
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-12 sm:py-20">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-10 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to home
        </Link>

        {/* Profile header */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 mb-12">
          <div className="relative shrink-0">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/30 via-accent/20 to-primary/10 border border-border flex items-center justify-center ring-4 ring-primary/10">
              <span className="text-2xl font-bold text-primary select-none">KW</span>
            </div>
            <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-background" />
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              Kelton Wong
            </h1>
            <p className="text-muted-foreground mt-1 text-base">
              Software Engineer
            </p>
            <p className="text-muted-foreground/70 text-sm mt-2 max-w-sm">
              Pick a time that works for you. I look forward to connecting.
            </p>
          </div>
        </div>

        {/* Scheduling links */}
        {links.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-7 h-7 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-2">
              No public booking links available right now.
            </h2>
            <p className="text-muted-foreground text-sm">
              Contact me directly at{" "}
              <a
                href="mailto:hello@keltonwong.com"
                className="text-primary hover:underline"
              >
                hello@keltonwong.com
              </a>
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">
              Available meeting types
            </h2>
            {links.map((link) => (
              <div
                key={link.id}
                className="group rounded-2xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all duration-200 p-6 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                {/* Duration badge */}
                <div className="shrink-0 w-16 h-16 rounded-xl bg-primary/10 border border-primary/20 flex flex-col items-center justify-center gap-0.5 group-hover:bg-primary/15 transition-colors">
                  <span className="text-xl font-bold text-primary leading-none">
                    {link.duration < 60
                      ? link.duration
                      : Math.floor(link.duration / 60)}
                  </span>
                  <span className="text-[10px] font-semibold text-primary/70 uppercase tracking-wider leading-none">
                    {link.duration < 60
                      ? "min"
                      : link.duration % 60 === 0
                      ? "hr"
                      : "hr+"}
                  </span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                    {link.name}
                  </h3>
                  {link.description && (
                    <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
                      {link.description}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 mt-3">
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDuration(link.duration)}
                    </span>
                    {link.location && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="w-3.5 h-3.5" />
                        {link.location}
                      </span>
                    )}
                  </div>
                </div>

                {/* CTA */}
                <div className="shrink-0">
                  <Button asChild size="sm" className="font-semibold px-5">
                    <Link href={`/schedule/${link.token}`}>Book a time</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer note */}
        <p className="text-center text-xs text-muted-foreground/50 mt-14">
          All times are shown in your local timezone.
        </p>
      </div>
    </div>
  );
}
