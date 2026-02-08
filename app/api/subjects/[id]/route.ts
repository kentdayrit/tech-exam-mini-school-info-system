import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;
    const subject = await prisma.subject.findUnique({
      where: { id },
      include: { course: true },
    });
    if (!subject) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }
    return NextResponse.json(subject);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;
    const body = await request.json();
    const { code, title, units } = body;

    const data: { code?: string; title?: string; units?: number } = {};
    if (code !== undefined) data.code = String(code).trim();
    if (title !== undefined) data.title = String(title).trim();
    if (units !== undefined) data.units = Number(units);

    const subject = await prisma.subject.update({
      where: { id },
      data,
      include: { course: true },
    });
    return NextResponse.json(subject);
  } catch (err) {
    if (err && typeof err === "object" && "code" in err) {
      if (err.code === "P2025") {
        return NextResponse.json({ error: "Subject not found" }, { status: 404 });
      }
      if (err.code === "P2002") {
        return NextResponse.json(
          { error: "Subject code already exists for this course" },
          { status: 409 }
        );
      }
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;
    await prisma.subject.delete({
      where: { id },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "P2025") {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
