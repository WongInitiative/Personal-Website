import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { BookingFlow } from "./BookingFlow";

interface PageProps {
  params: Promise<{ token: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { token } = await params;
  const link = await db.schedulingLink.findUnique({ where: { token } });
  if (!link || !link.isActive) {
    return { title: "Not Found — Kelton Wong" };
  }
  return {
    title: `${link.name} — Kelton Wong`,
    description:
      link.description ?? `Book a ${link.duration}-minute meeting with Kelton Wong.`,
  };
}

export default async function ScheduleTokenPage({ params }: PageProps) {
  const { token } = await params;

  const link = await db.schedulingLink.findUnique({
    where: { token },
  });

  if (!link || !link.isActive) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-sm w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-card border border-border flex items-center justify-center mx-auto">
            <svg
              className="w-8 h-8 text-muted-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Link not found
            </h1>
            <p className="text-muted-foreground text-sm mt-2">
              This booking link is no longer active or doesn&apos;t exist.
            </p>
          </div>
          <a
            href="/schedule"
            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            View all booking options
          </a>
        </div>
      </div>
    );
  }

  // Serialize Prisma model to plain object for the client component
  const linkData = {
    id: link.id,
    token: link.token,
    name: link.name,
    duration: link.duration,
    description: link.description,
    location: link.location,
    visibility: link.visibility as "PUBLIC" | "LINK_ONLY" | "ALLOWLIST",
    allowedEmails: link.allowedEmails,
    maxAdvance: link.maxAdvance,
  };

  return <BookingFlow link={linkData} />;
}
