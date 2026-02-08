import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");

    const subjects = await prisma.subject.findMany({
      where: courseId ? { courseId } : undefined,
      include: { course: true },
      orderBy: [{ courseId: "asc" }, { code: "asc" }],
    });
    return NextResponse.json(subjects);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAuth();
    const body = await request.json();
    const { courseId, code, title, units } = body;
    if (!courseId || !code || !title) {
      return NextResponse.json(
        { error: "Course, code, and title required" },
        { status: 400 }
      );
    }
    const subject = await prisma.subject.create({
      data: {
        courseId: String(courseId),
        code: String(code).trim(),
        title: String(title).trim(),
        units: units != null ? Number(units) : 3,
      },
      include: { course: true },
    });
    return NextResponse.json(subject);
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "P2002") {
      return NextResponse.json(
        { error: "Subject code already exists for this course" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
