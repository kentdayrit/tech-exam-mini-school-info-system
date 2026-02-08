"use client";

import { useEffect, useState } from "react";

type Student = { id: string; firstName: string; lastName: string; studentNo: string; courseId: string };
type Subject = { id: string; code: string; title: string; courseId?: string };
type Course = { id: string; name: string };
type Grade = {
  id: string;
  studentId: string;
  subjectId: string;
  courseId: string;
  prelim: number | null;
  midterm: number | null;
  finals: number | null;
  finalGrade: number | null;
  remarks: string | null;
  student: Student;
  subject: Subject;
  course: Course;
};

export default function GradesPage() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    courseId: "",
    subjectId: "",
    studentId: "",
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    studentId: "",
    subjectId: "",
    courseId: "",
    prelim: "",
    midterm: "",
    finals: "",
    finalGrade: "",
    remarks: "",
  });

  async function fetchGrades() {
    const params = new URLSearchParams();
    if (filters.courseId) params.set("courseId", filters.courseId);
    if (filters.subjectId) params.set("subjectId", filters.subjectId);
    if (filters.studentId) params.set("studentId", filters.studentId);
    const res = await fetch(`/api/grades?${params}`);
    if (res.ok) setGrades(await res.json());
  }

  async function fetchOptions() {
    const [coursesRes, subjectsRes, studentsRes] = await Promise.all([
      fetch("/api/courses"),
      fetch("/api/subjects"),
      fetch("/api/students?limit=500"),
    ]);
    if (coursesRes.ok) setCourses(await coursesRes.json());
    if (subjectsRes.ok) setSubjects(await subjectsRes.json());
    if (studentsRes.ok) {
      const json = await studentsRes.json();
      setStudents(json.data ?? json);
    }
  }

  useEffect(() => {
    Promise.all([fetchGrades(), fetchOptions()]).finally(() =>
      setLoading(false)
    );
  }, [filters.courseId, filters.subjectId, filters.studentId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const courseId = form.courseId || students.find((s) => s.id === form.studentId)?.courseId;
    if (!courseId) {
      alert("Please select a student with a course");
      return;
    }
    const res = await fetch("/api/grades", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: form.studentId,
        subjectId: form.subjectId,
        courseId,
        prelim: form.prelim ? parseFloat(form.prelim) : null,
        midterm: form.midterm ? parseFloat(form.midterm) : null,
        finals: form.finals ? parseFloat(form.finals) : null,
        finalGrade: form.finalGrade ? parseFloat(form.finalGrade) : null,
        remarks: form.remarks || null,
      }),
    });
    if (res.ok) {
      const created = await res.json();
      setGrades((prev) => [...prev, created]);
      setForm({
        studentId: "",
        subjectId: "",
        courseId: "",
        prelim: "",
        midterm: "",
        finals: "",
        finalGrade: "",
        remarks: "",
      });
      setShowForm(false);
    } else {
      const data = await res.json();
      alert(data.error || "Failed");
    }
  }

  async function handleUpdate(id: string, field: string, value: number | string | null) {
    const grade = grades.find((g) => g.id === id);
    if (!grade) return;
    const payload: Record<string, unknown> = { [field]: value };
    const res = await fetch(`/api/grades/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const updated = await res.json();
      setGrades((prev) =>
        prev.map((g) => (g.id === id ? { ...g, ...updated } : g))
      );
    }
  }

  const activeCourseId = form.courseId || students.find((s) => s.id === form.studentId)?.courseId;
  const filteredSubjects = activeCourseId
    ? subjects.filter((s) => s.courseId === activeCourseId)
    : subjects;

  if (loading) return <p className="text-slate-600">Loading...</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Grades</h1>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
        >
          {showForm ? "Cancel" : "Add Grade"}
        </button>
      </div>

      <div className="flex flex-wrap gap-4">
        <select
          value={filters.courseId}
          onChange={(e) => setFilters({ ...filters, courseId: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All Courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={filters.subjectId}
          onChange={(e) => setFilters({ ...filters, subjectId: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All Subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.code} - {s.title}
            </option>
          ))}
        </select>
        <select
          value={filters.studentId}
          onChange={(e) => setFilters({ ...filters, studentId: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All Students</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.studentNo} - {s.firstName} {s.lastName}
            </option>
          ))}
        </select>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6"
        >
          <h2 className="mb-4 font-medium text-slate-800">Add / Update Grade</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm text-slate-600">Student</label>
              <select
                value={form.studentId}
                onChange={(e) => {
                  const sid = e.target.value;
                  const stu = students.find((s) => s.id === sid);
                  setForm({
                    ...form,
                    studentId: sid,
                    courseId: stu?.courseId ?? form.courseId,
                    subjectId: "",
                  });
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                required
              >
                <option value="">Select student</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.studentNo} - {s.firstName} {s.lastName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-600">Subject</label>
              <select
                value={form.subjectId}
                onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                required
              >
                <option value="">Select subject</option>
                {filteredSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} - {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-sm text-slate-600">Prelim</label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={100}
                value={form.prelim}
                onChange={(e) => setForm({ ...form, prelim: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-600">Midterm</label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={100}
                value={form.midterm}
                onChange={(e) => setForm({ ...form, midterm: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-600">Finals</label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={100}
                value={form.finals}
                onChange={(e) => setForm({ ...form, finals: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-600">Final Grade</label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={100}
                value={form.finalGrade}
                onChange={(e) => setForm({ ...form, finalGrade: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-sm text-slate-600">Remarks</label>
            <input
              type="text"
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <button
            type="submit"
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
          >
            Save
          </button>
        </form>
      )}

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
                Prelim
              </th>
              <th className="bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700">
                Midterm
              </th>
              <th className="bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700">
                Finals
              </th>
              <th className="bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700">
                Final Grade
              </th>
              <th className="bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700">
                Remarks
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {grades.map((g) => (
              <tr key={g.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-sm">
                  {g.student.studentNo} - {g.student.firstName} {g.student.lastName}
                </td>
                <td className="px-4 py-3 text-sm">
                  {g.subject.code} - {g.subject.title}
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    step="0.01"
                    value={g.prelim ?? ""}
                    onChange={(e) =>
                      handleUpdate(g.id, "prelim", e.target.value ? parseFloat(e.target.value) : null)
                    }
                    className="w-20 rounded border border-slate-300 px-2 py-1 text-sm"
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    step="0.01"
                    value={g.midterm ?? ""}
                    onChange={(e) =>
                      handleUpdate(g.id, "midterm", e.target.value ? parseFloat(e.target.value) : null)
                    }
                    className="w-20 rounded border border-slate-300 px-2 py-1 text-sm"
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    step="0.01"
                    value={g.finals ?? ""}
                    onChange={(e) =>
                      handleUpdate(g.id, "finals", e.target.value ? parseFloat(e.target.value) : null)
                    }
                    className="w-20 rounded border border-slate-300 px-2 py-1 text-sm"
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    step="0.01"
                    value={g.finalGrade ?? ""}
                    onChange={(e) =>
                      handleUpdate(
                        g.id,
                        "finalGrade",
                        e.target.value ? parseFloat(e.target.value) : null
                      )
                    }
                    className="w-20 rounded border border-slate-300 px-2 py-1 text-sm"
                  />
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {g.remarks ?? "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {grades.length === 0 && (
        <p className="text-slate-500">No grades yet. Add a grade to get started.</p>
      )}
    </div>
  );
}
