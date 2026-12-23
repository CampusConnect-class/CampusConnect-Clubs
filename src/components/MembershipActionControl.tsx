"use client";

import { useState } from "react";
import Link from "next/link";
import type { Membership, MembershipStatus } from "@/types/membership";

export interface MembershipActionControlProps {
  clubId: string;
  clubName: string;
  initialStatus?: MembershipStatus | null;
  isAuthenticated?: boolean;
  onStatusChange?: (membership: Membership) => void;
}

const STATUS_LABELS: Record<MembershipStatus, string> = {
  pending: "Request Pending",
  approved: "Member",
  rejected: "Request Declined",
  withdrawn: "Request Withdrawn",
  left: "Left Club",
};

const STATUS_BADGE_STYLES: Record<MembershipStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  withdrawn: "bg-slate-100 text-slate-700 border-slate-200",
  left: "bg-slate-100 text-slate-700 border-slate-200",
};

/** Manages membership request, withdraw, and leave actions with feedback and duplicate-submit protection. */
export function MembershipActionControl({
  clubId,
  clubName,
  initialStatus = null,
  isAuthenticated = true,
  onStatusChange,
}: MembershipActionControlProps) {
  const [status, setStatus] = useState<MembershipStatus | null>(initialStatus);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const canRequest =
    status === null ||
    status === "rejected" ||
    status === "withdrawn" ||
    status === "left";
  const isWithdraw = status === "pending";
  const isLeave = status === "approved";

  async function handleAction() {
    if (isSubmitting) {
      return;
    }

    setFeedback(null);
    setIsSubmitting(true);

    const method = canRequest ? "POST" : "DELETE";

    try {
      const response = await fetch(`/api/clubs/${clubId}/membership`, {
        method,
        ...(method === "POST"
          ? {
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ reason: reason.trim() }),
            }
          : {}),
      });

      const payload = (await response.json().catch(() => null)) as {
        membership?: Membership;
        error?: { message?: string };
      } | null;

      if (!response.ok || !payload?.membership) {
        setFeedback({
          type: "error",
          message:
            payload?.error?.message ??
            "Unable to update membership right now. Please try again.",
        });
        return;
      }

      const updated = payload.membership;
      setStatus(updated.status);
      setReason("");
      onStatusChange?.(updated);

      if (updated.status === "pending") {
        setFeedback({
          type: "success",
          message: `Membership request sent to ${clubName}.`,
        });
      } else if (updated.status === "withdrawn") {
        setFeedback({
          type: "success",
          message: `Membership request for ${clubName} withdrawn.`,
        });
      } else if (updated.status === "left") {
        setFeedback({
          type: "success",
          message: `You have left ${clubName}.`,
        });
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Unable to update membership right now. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const buttonLabel = isSubmitting
    ? "Updating..."
    : isWithdraw
      ? "Withdraw Request"
      : isLeave
        ? "Leave Club"
        : "Request to Join";

  return (
    <div className="space-y-3">
      {canRequest && isAuthenticated ? (
        <div>
          <label
            htmlFor={`membership-reason-${clubId}`}
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            Why would you like to join? <span className="font-normal">(optional)</span>
          </label>
          <textarea
            id={`membership-reason-${clubId}`}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={500}
            rows={3}
            disabled={isSubmitting}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none disabled:bg-slate-50"
          />
          <p className="mt-1 text-right text-xs text-slate-500">
            {reason.length}/500
          </p>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        {status ? (
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_BADGE_STYLES[status]}`}
          >
            {STATUS_LABELS[status]}
          </span>
        ) : null}

        {isAuthenticated ? (
          <button
            type="button"
            onClick={handleAction}
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className={
              isWithdraw || isLeave
                ? "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                : "rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400"
            }
          >
            {buttonLabel}
          </button>
        ) : (
          <Link
            href="/login"
            className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            Sign in to request membership
          </Link>
        )}
      </div>

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={
            feedback.type === "error"
              ? "rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
              : "rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800"
          }
        >
          {feedback.message}
        </div>
      ) : null}
    </div>
  );
}
