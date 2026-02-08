import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    await requireAuth();
    const courses = await prisma.course.findMany({
      orderBy: { code: "asc" },
    });
    return NextResponse.json(courses);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAuth();
    const body = await request.json();
    const { code, name, description } = body;
    if (!code || !name) {
      return NextResponse.json(
        { error: "Code and name required" },
        { status: 400 }
      );
    }
    const course = await prisma.course.create({
      data: {
        code: String(code).trim(),
        name: String(name).trim(),
        description: description ? String(description).trim() : null,
      },
    });
    return NextResponse.json(course);
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "P2002") {
      return NextResponse.json(
        { error: "Course code already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
