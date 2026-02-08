import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50">
      <main className="flex flex-col items-center gap-8 text-center">
        <h1 className="text-4xl font-bold text-slate-800">School Information System</h1>
        <p className="max-w-md text-lg text-slate-600">
          Manage students, courses, subjects, reservations, and grades in one place.
        </p>
        <Link
          href="/login"
          className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition-colors hover:bg-indigo-700"
        >
          Sign in
        </Link>
      </main>
    </div>
  );
}
