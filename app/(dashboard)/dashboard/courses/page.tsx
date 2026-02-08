"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/app/components/DataTable";

type Course = {
  id: string;
  code: string;
  name: string;
  description: string | null;
};

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: "", name: "", description: "" });
  const [error, setError] = useState("");

  async function fetchCourses() {
    const res = await fetch("/api/courses");
    if (res.ok) {
      const data = await res.json();
      setCourses(data);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchCourses();
  }, []);

  const filtered = courses.filter(
    (c) =>
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase())
  );

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to create");
      return;
    }
    setCourses((prev) => [...prev, data]);
    setForm({ code: "", name: "", description: "" });
    setShowForm(false);
  }

  async function handleInlineEdit(id: string, field: string, value: unknown) {
    const res = await fetch(`/api/courses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    if (res.ok) {
      const updated = await res.json();
      setCourses((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updated } : c))
      );
    }
  }

  async function handleDelete(row: Course) {
    if (!confirm("Delete this course?")) return;
    const res = await fetch(`/api/courses/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      setCourses((prev) => prev.filter((c) => c.id !== row.id));
    } else {
      const data = await res.json();
      alert(data.error || "Delete failed");
    }
  }

  async function handleBulkDelete(ids: string[]) {
    if (!confirm(`Delete ${ids.length} courses?`)) return;
    for (const id of ids) {
      await fetch(`/api/courses/${id}`, { method: "DELETE" });
    }
    setCourses((prev) => prev.filter((c) => !ids.includes(c.id)));
  }

  if (loading) return <p className="text-slate-600">Loading...</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Courses</h1>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
        >
          {showForm ? "Cancel" : "Add Course"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-slate-200 bg-white p-6"
        >
          <h2 className="mb-4 font-medium text-slate-800">New Course</h2>
          <div className="grid gap-4 sm:grid-cols-3">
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
              <label className="mb-1 block text-sm text-slate-600">Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-600">Description</label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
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

      <DataTable<Course>
        data={filtered}
        columns={[
          { id: "code", header: "Code", accessor: "code", editable: true },
          { id: "name", header: "Name", accessor: "name", editable: true },
          { id: "description", header: "Description", accessor: "description" },
        ]}
        searchPlaceholder="Search courses..."
        onSearch={setSearch}
        onInlineEdit={handleInlineEdit}
        onView={(row) => window.location.assign(`/dashboard/courses/${row.id}`)}
        onEdit={(row) => window.location.assign(`/dashboard/courses/${row.id}`)}
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
      />
    </div>
  );
}
