import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId") || "";
    const subjectId = searchParams.get("subjectId") || "";
    const studentId = searchParams.get("studentId") || "";

    const where: {
      courseId?: string;
      subjectId?: string;
      studentId?: string;
    } = {};
    if (courseId) where.courseId = courseId;
    if (subjectId) where.subjectId = subjectId;
    if (studentId) where.studentId = studentId;

    const grades = await prisma.grade.findMany({
      where,
      include: {
        student: true,
        subject: true,
        course: true,
      },
      orderBy: [{ courseId: "asc" }, { studentId: "asc" }],
    });
    return NextResponse.json(grades);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const {
      studentId,
      subjectId,
      courseId,
      prelim,
      midterm,
      finals,
      finalGrade,
      remarks,
    } = body;

    if (!studentId || !subjectId || !courseId) {
      return NextResponse.json(
        { error: "studentId, subjectId, and courseId required" },
        { status: 400 }
      );
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    if (student.courseId !== courseId) {
      return NextResponse.json(
        { error: "Course must match student's course" },
        { status: 400 }
      );
    }

    const grade = await prisma.grade.upsert({
      where: {
        studentId_subjectId_courseId: {
          studentId,
          subjectId: String(subjectId),
          courseId: String(courseId),
        },
      },
      create: {
        studentId,
        subjectId: String(subjectId),
        courseId: String(courseId),
        prelim: prelim != null ? Number(prelim) : null,
        midterm: midterm != null ? Number(midterm) : null,
        finals: finals != null ? Number(finals) : null,
        finalGrade: finalGrade != null ? Number(finalGrade) : null,
        remarks: remarks ? String(remarks) : null,
        encodedByUserId: user.id,
      },
      update: {
        prelim: prelim != null ? Number(prelim) : undefined,
        midterm: midterm != null ? Number(midterm) : undefined,
        finals: finals != null ? Number(finals) : undefined,
        finalGrade: finalGrade != null ? Number(finalGrade) : undefined,
        remarks: remarks !== undefined ? (remarks ? String(remarks) : null) : undefined,
      },
      include: {
        student: true,
        subject: true,
        course: true,
      },
    });
    return NextResponse.json(grade);
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "P2002") {
      return NextResponse.json(
        { error: "Grade already exists for this combination" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
