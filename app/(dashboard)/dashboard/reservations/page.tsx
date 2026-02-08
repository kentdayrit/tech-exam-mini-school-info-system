import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
import Link from "next/link";

export default async function ReservationsPage() {
  const reservations = await prisma.subjectReservation.findMany({
    where: { status: "reserved" },
    include: {
      student: { include: { course: true } },
      subject: true,
    },
    orderBy: { reservedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Subject Reservations</h1>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200">
          <thead>
            <tr>
              <th className="bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700">
                Student
              </th>
              <th className="bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700">
                Subject
              </th>
              <th className="bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700">
                Course
              </th>
              <th className="bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700">
                Reserved At
              </th>
              <th className="bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {reservations.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/students/${r.studentId}`}
                    className="text-indigo-600 hover:underline"
                  >
                    {r.student.firstName} {r.student.lastName} ({r.student.studentNo})
                  </Link>
                </td>
                <td className="px-4 py-3 text-sm text-slate-800">
                  {r.subject.code} - {r.subject.title}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {r.student.course.name}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {new Date(r.reservedAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/students/${r.studentId}`}
                    className="text-sm text-indigo-600 hover:underline"
                  >
                    Manage
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {reservations.length === 0 && (
        <p className="text-slate-500">No reservations yet.</p>
      )}
    </div>
  );
}
