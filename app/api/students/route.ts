import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const courseId = searchParams.get("courseId") || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(10, parseInt(searchParams.get("limit") || "20", 10)));
    const skip = (page - 1) * limit;

    const where: {
      courseId?: string;
      OR?: { firstName?: { contains: string; mode: "insensitive" }; lastName?: { contains: string; mode: "insensitive" }; studentNo?: { contains: string; mode: "insensitive" } }[];
    } = {};
    if (courseId) where.courseId = courseId;
    if (search.trim()) {
      const term = search.trim();
      where.OR = [
        { firstName: { contains: term, mode: "insensitive" } },
        { lastName: { contains: term, mode: "insensitive" } },
        { studentNo: { contains: term, mode: "insensitive" } },
      ];
    }

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        include: { course: true },
        orderBy: [{ courseId: "asc" }, { studentNo: "asc" }],
        skip,
        take: limit,
      }),
      prisma.student.count({ where }),
    ]);

    return NextResponse.json({
      data: students,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAuth();
    const body = await request.json();
    const { studentNo, firstName, lastName, email, birthDate, courseId } = body;
    if (!studentNo || !firstName || !lastName || !courseId) {
      return NextResponse.json(
        { error: "Student number, first name, last name, and course required" },
        { status: 400 }
      );
    }

    const student = await prisma.student.create({
      data: {
        studentNo: String(studentNo).trim(),
        firstName: String(firstName).trim(),
        lastName: String(lastName).trim(),
        email: email ? String(email).trim() : null,
        birthDate: birthDate ? new Date(birthDate) : null,
        courseId: String(courseId),
      },
      include: { course: true },
    });
    return NextResponse.json(student);
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "P2002") {
      return NextResponse.json(
        { error: "Student number or email already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
