import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  duration: z.number().int().positive(),
  description: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  visibility: z.enum(["PUBLIC", "LINK_ONLY", "ALLOWLIST"]).default("LINK_ONLY"),
  allowedEmails: z.array(z.string().email()).default([]),
  bufferBefore: z.number().int().min(0).default(0),
  bufferAfter: z.number().int().min(0).default(0),
  minNotice: z.number().int().min(0).default(60),
  maxAdvance: z.number().int().min(1).default(60),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const links = await db.schedulingLink.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { bookings: true } },
      },
    });

    return NextResponse.json(links);
  } catch (error) {
    console.error("[GET /api/scheduling-links]", error);
    return NextResponse.json(
      { error: "Failed to fetch scheduling links" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const link = await db.schedulingLink.create({
      data: {
        name: data.name,
        duration: data.duration,
        description: data.description ?? null,
        location: data.location ?? null,
        isActive: data.isActive,
        visibility: data.visibility,
        allowedEmails:
          data.visibility === "ALLOWLIST" ? data.allowedEmails : [],
        bufferBefore: data.bufferBefore,
        bufferAfter: data.bufferAfter,
        minNotice: data.minNotice,
        maxAdvance: data.maxAdvance,
      },
    });

    return NextResponse.json(link, { status: 201 });
  } catch (error) {
    console.error("[POST /api/scheduling-links]", error);
    return NextResponse.json(
      { error: "Failed to create scheduling link" },
      { status: 500 }
    );
  }
}
