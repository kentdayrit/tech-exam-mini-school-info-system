"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/app/components/DataTable";

type Course = { id: string; code: string; name: string };
type Student = {
  id: string;
  studentNo: string;
  firstName: string;
  lastName: string;
  email: string | null;
  birthDate: string | null;
  courseId: string;
  course?: Course;
};

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    studentNo: "",
    firstName: "",
    lastName: "",
    email: "",
    birthDate: "",
    courseId: "",
  });
  const [error, setError] = useState("");

  async function fetchData() {
    const [studentsRes, coursesRes] = await Promise.all([
      fetch("/api/students?limit=500"),
      fetch("/api/courses"),
    ]);
    if (studentsRes.ok) {
      const json = await studentsRes.json();
      setStudents(json.data ?? json);
    }
    if (coursesRes.ok) setCourses(await coursesRes.json());
    setLoading(false);
  }

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = students.filter((s) => {
    const matchSearch =
      search === "" ||
      s.firstName.toLowerCase().includes(search.toLowerCase()) ||
      s.lastName.toLowerCase().includes(search.toLowerCase()) ||
      s.studentNo.toLowerCase().includes(search.toLowerCase());
    const matchCourse = !courseFilter || s.courseId === courseFilter;
    return matchSearch && matchCourse;
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        email: form.email || undefined,
        birthDate: form.birthDate || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to create");
      return;
    }
    setStudents((prev) => [...prev, data]);
    setForm({
      studentNo: "",
      firstName: "",
      lastName: "",
      email: "",
      birthDate: "",
      courseId: "",
    });
    setShowForm(false);
  }

  async function handleInlineEdit(id: string, field: string, value: unknown) {
    const res = await fetch(`/api/students/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    if (res.ok) {
      const updated = await res.json();
      setStudents((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updated } : s))
      );
    }
  }

  async function handleDelete(row: Student) {
    if (!confirm("Delete this student?")) return;
    const res = await fetch(`/api/students/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      setStudents((prev) => prev.filter((s) => s.id !== row.id));
    } else {
      const data = await res.json();
      alert(data.error || "Delete failed");
    }
  }

  async function handleBulkDelete(ids: string[]) {
    if (!confirm(`Delete ${ids.length} students?`)) return;
    for (const id of ids) {
      await fetch(`/api/students/${id}`, { method: "DELETE" });
    }
    setStudents((prev) => prev.filter((s) => !ids.includes(s.id)));
  }

  if (loading) return <p className="text-slate-600">Loading...</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Students</h1>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
        >
          {showForm ? "Cancel" : "Add Student"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-slate-200 bg-white p-6"
        >
          <h2 className="mb-4 font-medium text-slate-800">New Student</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm text-slate-600">Student No</label>
              <input
                type="text"
                value={form.studentNo}
                onChange={(e) => setForm({ ...form, studentNo: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-600">First Name</label>
              <input
                type="text"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-600">Last Name</label>
              <input
                type="text"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-600">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-600">Birth Date</label>
              <input
                type="date"
                value={form.birthDate}
                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-600">Course</label>
              <select
                value={form.courseId}
                onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                required
              >
                <option value="">Select course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} - {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
          >
            Create
          </button>
        </form>
      )}

      <DataTable<Student & { courseName?: string }>
        data={filtered.map((s) => ({
          ...s,
          courseName: s.course?.name ?? courses.find((c) => c.id === s.courseId)?.name ?? "",
        }))}
        columns={[
          { id: "studentNo", header: "Student No", accessor: "studentNo", editable: true },
          { id: "firstName", header: "First Name", accessor: "firstName", editable: true },
          { id: "lastName", header: "Last Name", accessor: "lastName", editable: true },
          { id: "email", header: "Email", accessor: "email" },
          { id: "courseName", header: "Course", accessor: "courseName" },
        ]}
        searchPlaceholder="Search students..."
        onSearch={setSearch}
        filterOptions={
          courses.length > 0
            ? {
                id: "courseId",
                label: "Course",
                options: courses.map((c) => ({ value: c.id, label: c.name })),
              }
            : undefined
        }
        filterValue={courseFilter}
        onFilter={(_, value) => setCourseFilter(value)}
        onInlineEdit={handleInlineEdit}
        onView={(row) => window.location.assign(`/dashboard/students/${row.id}`)}
        onEdit={(row) => window.location.assign(`/dashboard/students/${row.id}`)}
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
      />
    </div>
  );
}
