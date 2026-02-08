import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id: studentId } = await params;
    const body = await request.json();
    const { subjectId } = body;
    if (!subjectId) {
      return NextResponse.json(
        { error: "subjectId required" },
        { status: 400 }
      );
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: { course: true },
    });
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const subject = await prisma.subject.findUnique({
      where: { id: subjectId },
    });
    if (!subject) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }

    if (subject.courseId !== student.courseId) {
      return NextResponse.json(
        { error: "Subject is not in student's course" },
        { status: 400 }
      );
    }

    const reservation = await prisma.subjectReservation.create({
      data: {
        studentId,
        subjectId: String(subjectId),
        status: "reserved",
      },
      include: { student: true, subject: true },
    });
    return NextResponse.json(reservation);
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "P2002") {
      return NextResponse.json(
        { error: "Student already has a reservation for this subject" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
