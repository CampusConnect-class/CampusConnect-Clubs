"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { CLUB_CAMPUSES, CLUB_CATEGORIES } from "@/lib/club-constants";
import type { Club } from "@/types/club";

interface EditClubFormProps {
  club: Club;
}

export function EditClubForm({ club }: EditClubFormProps) {
  const [form, setForm] = useState({
    name: club.name,
    description: club.description,
    category: club.category,
    department: club.department ?? "",
    campus: club.campus === "North" ? "Main" : club.campus ?? "",
    contactDetails: club.contactDetails ?? "",
    membershipInfo: club.membershipInfo ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const categoryOptions = Array.from(
    new Set([
      ...CLUB_CATEGORIES,
      ...(CLUB_CATEGORIES.includes(
        form.category as (typeof CLUB_CATEGORIES)[number],
      )
        ? []
        : [form.category]),
    ]),
  );
  const campusOptions = Array.from(
    new Set([
      ...CLUB_CAMPUSES,
      ...(CLUB_CAMPUSES.includes(form.campus as (typeof CLUB_CAMPUSES)[number])
        ? []
        : form.campus
          ? [form.campus]
          : []),
    ]),
  );

  function updateField(field: keyof typeof form, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError(null);
    setSaved(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/clubs/${club.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim(),
          category: form.category.trim(),
          department: form.department,
          campus: form.campus,
          contactDetails: form.contactDetails,
          membershipInfo: form.membershipInfo,
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { club?: Club; error?: { message?: string } }
        | null;

      if (!response.ok) {
        setError(payload?.error?.message ?? "Unable to save the club profile.");
        return;
      }

      if (payload?.club) {
        setForm({
          name: payload.club.name,
          description: payload.club.description,
          category: payload.club.category,
          department: payload.club.department ?? "",
          campus: payload.club.campus ?? "",
          contactDetails: payload.club.contactDetails ?? "",
          membershipInfo: payload.club.membershipInfo ?? "",
        });
        setSaved(true);
      } else {
        setError("The profile was updated, but no updated details were returned.");
      }
    } catch {
      setError("Network error while saving the club profile.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {error ? (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      ) : null}
      {saved ? (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Club profile saved.
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-900">
          Club name
          <input
            name="name"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            required
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5"
          />
        </label>
        <label className="text-sm font-medium text-slate-900">
          Category
          <select
            name="category"
            value={form.category}
            onChange={(event) => updateField("category", event.target.value)}
            required
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5"
          >
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm font-medium text-slate-900">
        Description
        <textarea
          name="description"
          rows={4}
          value={form.description}
          onChange={(event) => updateField("description", event.target.value)}
          required
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5"
        />
      </label>

      {(["department", "campus", "contactDetails", "membershipInfo"] as const).map((field) => (
        <label key={field} className="block text-sm font-medium text-slate-900">
          {field === "contactDetails" ? "Contact details" : field === "membershipInfo" ? "Membership information" : field[0].toUpperCase() + field.slice(1)}
          {field === "campus" ? (
            <select
              name={field}
              value={form[field]}
              onChange={(event) => updateField(field, event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5"
            >
              <option value="">Select a campus</option>
              {campusOptions.map((campus) => (
                <option key={campus} value={campus}>
                  {campus}
                </option>
              ))}
            </select>
          ) : field === "membershipInfo" ? (
            <textarea
              name={field}
              rows={3}
              value={form[field]}
              onChange={(event) => updateField(field, event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5"
            />
          ) : (
            <input
              name={field}
              value={form[field]}
              onChange={(event) => updateField(field, event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5"
            />
          )}
        </label>
      ))}

      <div className="flex justify-end gap-3">
        <Link href="/clubs" className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">
          Cancel
        </Link>
        <button type="submit" disabled={isSubmitting} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
          {isSubmitting ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}
