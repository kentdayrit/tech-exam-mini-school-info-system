import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { ReserveSubjectForm } from "./ReserveSubjectForm";

export default async function StudentViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      course: true,
      reservations: { include: { subject: true }, where: { status: "reserved" } },
      grades: { include: { subject: true } },
    },
  });
  if (!student) notFound();

  const availableSubjects = await prisma.subject.findMany({
    where: {
      courseId: student.courseId,
      id: { notIn: student.reservations.map((r) => r.subjectId) },
    },
  });

  return (
    <div className="space-y-6">
      <Link href="/dashboard/students" className="text-indigo-600 hover:underline">
        Back to Students
      </Link>
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-bold text-slate-800">
          {student.firstName} {student.lastName}
        </h1>
        <p className="mt-1 text-slate-600">Student No: {student.studentNo}</p>
        {student.email && (
          <p className="mt-1 text-slate-600">Email: {student.email}</p>
        )}
        {student.birthDate && (
          <p className="mt-1 text-slate-600">
            Birth Date: {new Date(student.birthDate).toLocaleDateString()}
          </p>
        )}
        <p className="mt-1 text-slate-600">Course: {student.course.name}</p>
      </div>
      <ReserveSubjectForm
        studentId={student.id}
        availableSubjects={availableSubjects}
        reservations={student.reservations}
      />
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-medium text-slate-800">Grades (Grading Sheet)</h2>
        {student.grades.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead>
                <tr>
                  <th className="bg-slate-50 px-4 py-2 text-left text-sm font-medium text-slate-700">
                    Subject
                  </th>
                  <th className="bg-slate-50 px-4 py-2 text-left text-sm font-medium text-slate-700">
                    Prelim
                  </th>
                  <th className="bg-slate-50 px-4 py-2 text-left text-sm font-medium text-slate-700">
                    Midterm
                  </th>
                  <th className="bg-slate-50 px-4 py-2 text-left text-sm font-medium text-slate-700">
                    Finals
                  </th>
                  <th className="bg-slate-50 px-4 py-2 text-left text-sm font-medium text-slate-700">
                    Final Grade
                  </th>
                  <th className="bg-slate-50 px-4 py-2 text-left text-sm font-medium text-slate-700">
                    Remarks
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {student.grades.map((g) => (
                  <tr key={g.id}>
                    <td className="px-4 py-2 text-sm text-slate-800">
                      {g.subject.code} - {g.subject.title}
                    </td>
                    <td className="px-4 py-2 text-sm">{g.prelim?.toString() ?? "—"}</td>
                    <td className="px-4 py-2 text-sm">{g.midterm?.toString() ?? "—"}</td>
                    <td className="px-4 py-2 text-sm">{g.finals?.toString() ?? "—"}</td>
                    <td className="px-4 py-2 text-sm font-medium">
                      {g.finalGrade?.toString() ?? "—"}
                    </td>
                    <td className="px-4 py-2 text-sm text-slate-600">{g.remarks ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-500">No grades recorded yet.</p>
        )}
        <p className="mt-4 text-sm text-slate-500">
          <Link href="/dashboard/grades" className="text-indigo-600 hover:underline">
            Add or edit grades on the Grades page
          </Link>
        </p>
      </div>
    </div>
  );
}
