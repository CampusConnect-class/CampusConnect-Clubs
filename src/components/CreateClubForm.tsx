"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { CLUB_CAMPUSES, CLUB_CATEGORIES } from "@/lib/club-constants";
import type { Club } from "@/types/club";

interface FormState {
  name: string;
  description: string;
  category: string;
  department: string;
  campus: string;
  contactDetails: string;
  membershipInfo: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  description: "",
  category: "",
  department: "",
  campus: "",
  contactDetails: "",
  membershipInfo: "",
};

export function CreateClubForm() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdClub, setCreatedClub] = useState<Club | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError(null);
    }
  }

  function validateClient(): Partial<Record<keyof FormState, string>> {
    const errors: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) {
      errors.name = "Club name is required.";
    }
    if (!form.description.trim()) {
      errors.description = "Description is required.";
    }
    if (!form.category.trim()) {
      errors.category = "Category is required.";
    }
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const errors = validateClient();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/clubs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim(),
          category: form.category.trim(),
          department: form.department.trim() || undefined,
          campus: form.campus.trim() || undefined,
          contactDetails: form.contactDetails.trim() || undefined,
          membershipInfo: form.membershipInfo.trim() || undefined,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { club?: Club; error?: { code?: string; message?: string } }
        | null;

      if (!response.ok) {
        setSubmitError(
          payload?.error?.message ??
            "Unable to create the club profile. Please try again.",
        );
        return;
      }

      if (payload?.club) {
        setCreatedClub(payload.club);
        setForm(INITIAL_FORM);
      } else {
        setSubmitError("Club was created, but no profile details were returned.");
      }
    } catch {
      setSubmitError(
        "Network error while creating the club profile. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (createdClub) {
    return (
      <section
        aria-live="polite"
        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8"
      >
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
          Draft Created
        </p>
        <h2 className="mt-2 text-2xl font-bold text-slate-950">
          {createdClub.name}
        </h2>
        <p className="mt-2 text-sm text-slate-700">
          Your club profile has been saved with status{" "}
          <span className="font-semibold text-slate-950">
            {createdClub.status}
          </span>
          . It will not appear in the public directory until it is published.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setCreatedClub(null)}
            className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Create another club
          </button>
          <Link
            href="/"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Back to directory
          </Link>
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      {submitError ? (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {submitError}
        </div>
      ) : null}

      <div>
        <label
          htmlFor="club-name"
          className="mb-1.5 block text-sm font-medium text-slate-900"
        >
          Club name <span className="text-rose-600">*</span>
        </label>
        <input
          id="club-name"
          name="name"
          type="text"
          value={form.name}
          onChange={(e) => updateField("name", e.target.value)}
          placeholder="e.g., Robotics Club"
          disabled={isSubmitting}
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? "club-name-error" : undefined}
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-2 focus:outline-indigo-600 disabled:bg-slate-100"
        />
        {fieldErrors.name ? (
          <p id="club-name-error" className="mt-1.5 text-sm text-rose-600">
            {fieldErrors.name}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="club-description"
          className="mb-1.5 block text-sm font-medium text-slate-900"
        >
          Description <span className="text-rose-600">*</span>
        </label>
        <textarea
          id="club-description"
          name="description"
          rows={4}
          value={form.description}
          onChange={(e) => updateField("description", e.target.value)}
          placeholder="Describe what your club does and who should join."
          disabled={isSubmitting}
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={
            fieldErrors.description ? "club-description-error" : undefined
          }
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-2 focus:outline-indigo-600 disabled:bg-slate-100"
        />
        {fieldErrors.description ? (
          <p
            id="club-description-error"
            className="mt-1.5 text-sm text-rose-600"
          >
            {fieldErrors.description}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <div>
          <label
            htmlFor="club-category"
            className="mb-1.5 block text-sm font-medium text-slate-900"
          >
            Category <span className="text-rose-600">*</span>
          </label>
          <select
            id="club-category"
            name="category"
            value={form.category}
            onChange={(e) => updateField("category", e.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.category)}
            aria-describedby={
              fieldErrors.category ? "club-category-error" : undefined
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-2 focus:outline-indigo-600 disabled:bg-slate-100"
          >
            <option value="">Select a category</option>
            {CLUB_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {fieldErrors.category ? (
            <p
              id="club-category-error"
              className="mt-1.5 text-sm text-rose-600"
            >
              {fieldErrors.category}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="club-department"
            className="mb-1.5 block text-sm font-medium text-slate-900"
          >
            Department
          </label>
          <input
            id="club-department"
            name="department"
            type="text"
            value={form.department}
            onChange={(e) => updateField("department", e.target.value)}
            placeholder="e.g., Engineering"
            disabled={isSubmitting}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-2 focus:outline-indigo-600 disabled:bg-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="club-campus"
            className="mb-1.5 block text-sm font-medium text-slate-900"
          >
            Campus
          </label>
          <select
            id="club-campus"
            name="campus"
            value={form.campus}
            onChange={(e) => updateField("campus", e.target.value)}
            disabled={isSubmitting}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-2 focus:outline-indigo-600 disabled:bg-slate-100"
          >
            <option value="">Select a campus</option>
            {CLUB_CAMPUSES.map((campus) => (
              <option key={campus} value={campus}>
                {campus}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="club-contact"
          className="mb-1.5 block text-sm font-medium text-slate-900"
        >
          Contact details
        </label>
        <input
          id="club-contact"
          name="contactDetails"
          type="text"
          value={form.contactDetails}
          onChange={(e) => updateField("contactDetails", e.target.value)}
          placeholder="e.g., robotics@campusconnect.example.edu"
          disabled={isSubmitting}
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-2 focus:outline-indigo-600 disabled:bg-slate-100"
        />
      </div>

      <div>
        <label
          htmlFor="club-membership-info"
          className="mb-1.5 block text-sm font-medium text-slate-900"
        >
          Membership information
        </label>
        <textarea
          id="club-membership-info"
          name="membershipInfo"
          rows={3}
          value={form.membershipInfo}
          onChange={(e) => updateField("membershipInfo", e.target.value)}
          placeholder="Share guidance for students interested in joining."
          disabled={isSubmitting}
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-2 focus:outline-indigo-600 disabled:bg-slate-100"
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
        <Link
          href="/clubs"
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating club..." : "Create Draft Club"}
        </button>
      </div>
    </form>
  );
}
