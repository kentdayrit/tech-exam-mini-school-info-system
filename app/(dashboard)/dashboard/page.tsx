import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [studentsCount, coursesCount, subjectsCount] = await Promise.all([
    prisma.student.count(),
    prisma.course.count(),
    prisma.subject.count(),
  ]);

  const cards = [
    { label: "Students", count: studentsCount, href: "/dashboard/students" },
    { label: "Courses", count: coursesCount, href: "/dashboard/courses" },
    { label: "Subjects", count: subjectsCount, href: "/dashboard/subjects" },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-800">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-800">{card.count}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
