import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  duration: z.number().int().positive().optional(),
  description: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  visibility: z.enum(["PUBLIC", "LINK_ONLY", "ALLOWLIST"]).optional(),
  allowedEmails: z.array(z.string().email()).optional(),
  bufferBefore: z.number().int().min(0).optional(),
  bufferAfter: z.number().int().min(0).optional(),
  minNotice: z.number().int().min(0).optional(),
  maxAdvance: z.number().int().min(1).optional(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existing = await db.schedulingLink.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Link not found" }, { status: 404 });
    }

    const data = parsed.data;
    const visibility = data.visibility ?? existing.visibility;

    const link = await db.schedulingLink.update({
      where: { id },
      data: {
        ...data,
        allowedEmails:
          visibility === "ALLOWLIST"
            ? (data.allowedEmails ?? existing.allowedEmails)
            : [],
      },
    });

    return NextResponse.json(link);
  } catch (error) {
    console.error("[PUT /api/scheduling-links/[id]]", error);
    return NextResponse.json(
      { error: "Failed to update scheduling link" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existing = await db.schedulingLink.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Link not found" }, { status: 404 });
    }

    await db.schedulingLink.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/scheduling-links/[id]]", error);
    return NextResponse.json(
      { error: "Failed to delete scheduling link" },
      { status: 500 }
    );
  }
}
