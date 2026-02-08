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
    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        course: true,
        reservations: { include: { subject: true } },
        grades: { include: { subject: true } },
      },
    });
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    return NextResponse.json(student);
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
    const { studentNo, firstName, lastName, email, birthDate, courseId } = body;

    const data: Record<string, unknown> = {};
    if (studentNo !== undefined) data.studentNo = String(studentNo).trim();
    if (firstName !== undefined) data.firstName = String(firstName).trim();
    if (lastName !== undefined) data.lastName = String(lastName).trim();
    if (email !== undefined) data.email = email ? String(email).trim() : null;
    if (birthDate !== undefined) data.birthDate = birthDate ? new Date(birthDate) : null;
    if (courseId !== undefined) data.courseId = String(courseId);

    const student = await prisma.student.update({
      where: { id },
      data,
      include: { course: true },
    });
    return NextResponse.json(student);
  } catch (err) {
    if (err && typeof err === "object" && "code" in err) {
      if (err.code === "P2025") {
        return NextResponse.json({ error: "Student not found" }, { status: 404 });
      }
      if (err.code === "P2002") {
        return NextResponse.json(
          { error: "Student number or email already exists" },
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
    await prisma.student.delete({
      where: { id },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "P2025") {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
