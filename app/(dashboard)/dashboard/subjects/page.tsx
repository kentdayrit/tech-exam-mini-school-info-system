"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/app/components/DataTable";

type Course = { id: string; code: string; name: string };
type Subject = {
  id: string;
  code: string;
  title: string;
  units: number;
  courseId: string;
  course?: Course;
};

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ courseId: "", code: "", title: "", units: "3" });
  const [error, setError] = useState("");

  async function fetchData() {
    const [subsRes, coursesRes] = await Promise.all([
      fetch("/api/subjects"),
      fetch("/api/courses"),
    ]);
    if (subsRes.ok) setSubjects(await subsRes.json());
    if (coursesRes.ok) setCourses(await coursesRes.json());
    setLoading(false);
  }

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = subjects.filter((s) => {
    const matchSearch =
      s.code.toLowerCase().includes(search.toLowerCase()) ||
      s.title.toLowerCase().includes(search.toLowerCase());
    const matchCourse = !courseFilter || s.courseId === courseFilter;
    return matchSearch && matchCourse;
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        units: parseInt(form.units, 10) || 3,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to create");
      return;
    }
    setSubjects((prev) => [...prev, data]);
    setForm({ courseId: "", code: "", title: "", units: "3" });
    setShowForm(false);
  }

  async function handleInlineEdit(id: string, field: string, value: unknown) {
    const payload: Record<string, unknown> = { [field]: value };
    if (field === "units") payload.units = Number(value);
    const res = await fetch(`/api/subjects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const updated = await res.json();
      setSubjects((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updated } : s))
      );
    }
  }

  async function handleDelete(row: Subject) {
    if (!confirm("Delete this subject?")) return;
    const res = await fetch(`/api/subjects/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      setSubjects((prev) => prev.filter((s) => s.id !== row.id));
    } else {
      const data = await res.json();
      alert(data.error || "Delete failed");
    }
  }

  async function handleBulkDelete(ids: string[]) {
    if (!confirm(`Delete ${ids.length} subjects?`)) return;
    for (const id of ids) {
      await fetch(`/api/subjects/${id}`, { method: "DELETE" });
    }
    setSubjects((prev) => prev.filter((s) => !ids.includes(s.id)));
  }

  if (loading) return <p className="text-slate-600">Loading...</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Subjects</h1>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
        >
          {showForm ? "Cancel" : "Add Subject"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-slate-200 bg-white p-6"
        >
          <h2 className="mb-4 font-medium text-slate-800">New Subject</h2>
          <div className="grid gap-4 sm:grid-cols-4">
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
            <div>
              <label className="mb-1 block text-sm text-slate-600">Code</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-600">Title</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-600">Units</label>
              <input
                type="number"
                min={1}
                value={form.units}
                onChange={(e) => setForm({ ...form, units: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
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

      <DataTable<Subject & { courseName?: string }>
        data={filtered.map((s) => ({
          ...s,
          courseName: s.course?.name ?? courses.find((c) => c.id === s.courseId)?.name ?? "",
        }))}
        columns={[
          { id: "code", header: "Code", accessor: "code", editable: true },
          { id: "title", header: "Title", accessor: "title", editable: true },
          { id: "units", header: "Units", accessor: "units", editable: true },
          { id: "courseName", header: "Course", accessor: "courseName" },
        ]}
        searchPlaceholder="Search subjects..."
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
        onView={(row) => window.location.assign(`/dashboard/subjects/${row.id}`)}
        onEdit={(row) => window.location.assign(`/dashboard/subjects/${row.id}`)}
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
      />
    </div>
  );
}
