import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function SubjectViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const subject = await prisma.subject.findUnique({
    where: { id },
    include: { course: true },
  });
  if (!subject) notFound();

  return (
    <div className="space-y-6">
      <Link href="/dashboard/subjects" className="text-indigo-600 hover:underline">
        Back to Subjects
      </Link>
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-bold text-slate-800">{subject.title}</h1>
        <p className="mt-1 text-slate-600">Code: {subject.code}</p>
        <p className="mt-1 text-slate-600">Units: {subject.units}</p>
        <p className="mt-1 text-slate-600">Course: {subject.course.name}</p>
      </div>
    </div>
  );
}
