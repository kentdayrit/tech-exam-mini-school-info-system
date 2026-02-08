import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; reservationId: string }> }
) {
  try {
    await requireAuth();
    const { id: studentId, reservationId } = await params;

    const reservation = await prisma.subjectReservation.findFirst({
      where: { id: reservationId, studentId },
    });
    if (!reservation) {
      return NextResponse.json(
        { error: "Reservation not found" },
        { status: 404 }
      );
    }

    await prisma.subjectReservation.delete({
      where: { id: reservationId },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
