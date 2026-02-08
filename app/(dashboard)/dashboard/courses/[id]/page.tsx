import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function CourseViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const course = await prisma.course.findUnique({
    where: { id },
    include: { students: true, subjects: true },
  });
  if (!course) notFound();

  return (
    <div className="space-y-6">
      <Link href="/dashboard/courses" className="text-indigo-600 hover:underline">
        Back to Courses
      </Link>
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-bold text-slate-800">{course.name}</h1>
        <p className="mt-1 text-slate-600">Code: {course.code}</p>
        {course.description && (
          <p className="mt-2 text-slate-600">{course.description}</p>
        )}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <h2 className="font-medium text-slate-800">Students ({course.students.length})</h2>
            <ul className="mt-2 list-disc pl-4 text-sm text-slate-600">
              {course.students.slice(0, 5).map((s) => (
                <li key={s.id}>{s.firstName} {s.lastName} ({s.studentNo})</li>
              ))}
              {course.students.length > 5 && (
                <li>...and {course.students.length - 5} more</li>
              )}
            </ul>
          </div>
          <div>
            <h2 className="font-medium text-slate-800">Subjects ({course.subjects.length})</h2>
            <ul className="mt-2 list-disc pl-4 text-sm text-slate-600">
              {course.subjects.map((s) => (
                <li key={s.id}>{s.code} - {s.title}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
