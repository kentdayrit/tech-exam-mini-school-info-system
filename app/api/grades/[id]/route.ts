import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;
    const body = await request.json();
    const { prelim, midterm, finals, finalGrade, remarks } = body;

    const data: Record<string, unknown> = {};
    if (prelim !== undefined) data.prelim = prelim != null ? Number(prelim) : null;
    if (midterm !== undefined) data.midterm = midterm != null ? Number(midterm) : null;
    if (finals !== undefined) data.finals = finals != null ? Number(finals) : null;
    if (finalGrade !== undefined) data.finalGrade = finalGrade != null ? Number(finalGrade) : null;
    if (remarks !== undefined) data.remarks = remarks ? String(remarks) : null;

    const grade = await prisma.grade.update({
      where: { id },
      data,
      include: {
        student: true,
        subject: true,
        course: true,
      },
    });
    return NextResponse.json(grade);
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "P2025") {
      return NextResponse.json({ error: "Grade not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
