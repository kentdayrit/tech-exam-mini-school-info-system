"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Subject = { id: string; code: string; title: string };
type Reservation = { id: string; subjectId: string; subject: Subject };

export function ReserveSubjectForm({
  studentId,
  availableSubjects,
  reservations,
}: {
  studentId: string;
  availableSubjects: Subject[];
  reservations: Reservation[];
}) {
  const router = useRouter();
  const [subjectId, setSubjectId] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleReserve(e: React.FormEvent) {
    e.preventDefault();
    if (!subjectId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/students/${studentId}/reservations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectId }),
      });
      if (res.ok) {
        setSubjectId("");
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to reserve");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(reservationId: string) {
    if (!confirm("Cancel this reservation?")) return;
    const res = await fetch(
      `/api/students/${studentId}/reservations/${reservationId}`,
      { method: "DELETE" }
    );
    if (res.ok) router.refresh();
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="font-medium text-slate-800">Subject Reservations</h2>
      <form onSubmit={handleReserve} className="mt-4 flex gap-2">
        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2"
        >
          <option value="">Select subject</option>
          {availableSubjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.code} - {s.title}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={loading || !subjectId}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Reserve
        </button>
      </form>
      <ul className="mt-4 space-y-2">
        {reservations.map((r) => (
          <li
            key={r.id}
            className="flex items-center justify-between rounded bg-slate-50 px-3 py-2"
          >
            <span>
              {r.subject.code} - {r.subject.title}
            </span>
            <button
              type="button"
              onClick={() => handleCancel(r.id)}
              className="text-sm text-red-600 hover:underline"
            >
              Cancel
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
