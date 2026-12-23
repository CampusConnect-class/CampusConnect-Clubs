"use client";

import { useEffect, useState } from "react";
import type {
  ClubMember,
  MembershipReviewStatus,
} from "@/types/membership";

export interface PendingMembershipRequest {
  id: string;
  studentName: string;
  requestedAt: string;
  reason?: string;
}

interface OfficerMembershipManagerProps {
  clubId: string;
  requests: PendingMembershipRequest[];
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function OfficerMembershipManager({
  clubId,
  requests: initialRequests,
}: OfficerMembershipManagerProps) {
  const [requests, setRequests] = useState(initialRequests);
  const [members, setMembers] = useState<ClubMember[]>([]);
  const [isLoadingMembers, setIsLoadingMembers] = useState(true);
  const [membersError, setMembersError] = useState<string | null>(null);
  const [membersRetryToken, setMembersRetryToken] = useState(0);
  const [reviewingRequestId, setReviewingRequestId] = useState<string | null>(
    null,
  );
  const [feedback, setFeedback] = useState<{
    requestId: string;
    message: string;
    isError: boolean;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadMembers() {
      setIsLoadingMembers(true);
      setMembersError(null);

      try {
        const response = await fetch(`/api/clubs/${clubId}/members`);
        const payload = (await response.json().catch(() => null)) as
          | { members?: ClubMember[]; error?: { message?: string } }
          | null;

        if (!response.ok || !Array.isArray(payload?.members)) {
          if (!cancelled) {
            setMembersError(
              payload?.error?.message ?? "Unable to load club members.",
            );
          }
          return;
        }

        if (!cancelled) {
          setMembers(payload.members);
        }
      } catch {
        if (!cancelled) {
          setMembersError("Network error while loading club members.");
        }
      } finally {
        if (!cancelled) {
          setIsLoadingMembers(false);
        }
      }
    }

    void loadMembers();
    return () => {
      cancelled = true;
    };
  }, [clubId, membersRetryToken]);

  async function reviewRequest(
    request: PendingMembershipRequest,
    status: MembershipReviewStatus,
  ) {
    setFeedback(null);
    setReviewingRequestId(request.id);

    try {
      const response = await fetch(
        `/api/clubs/${clubId}/membership/${request.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );
      const payload = (await response.json().catch(() => null)) as
        | { membership?: { status?: string }; error?: { message?: string } }
        | null;

      if (!response.ok) {
        setFeedback({
          requestId: request.id,
          message:
            payload?.error?.message ?? "Unable to review this request.",
          isError: true,
        });
        return;
      }

      if (payload?.membership?.status !== status) {
        setFeedback({
          requestId: request.id,
          message: "The request was updated, but no matching status was returned.",
          isError: true,
        });
        return;
      }

      setRequests((current) =>
        current.filter((item) => item.id !== request.id),
      );
      setFeedback({
        requestId: request.id,
        message:
          status === "approved"
            ? `Approved ${request.studentName}'s request.`
            : `Rejected ${request.studentName}'s request.`,
        isError: false,
      });

      if (status === "approved") {
        setMembersRetryToken((token) => token + 1);
      }
    } catch {
      setFeedback({
        requestId: request.id,
        message: "Network error while reviewing this request.",
        isError: true,
      });
    } finally {
      setReviewingRequestId(null);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section aria-labelledby="pending-requests-heading">
        <h2
          id="pending-requests-heading"
          className="text-xl font-semibold text-slate-950"
        >
          Pending Membership Requests
        </h2>
        {feedback && !feedback.isError ? (
          <p role="status" className="mt-4 text-sm text-emerald-800">
            {feedback.message}
          </p>
        ) : null}
        {requests.length === 0 ? (
          <p className="mt-4 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            No pending membership requests.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {requests.map((request) => (
              <li
                key={request.id}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <h3 className="font-semibold text-slate-950">
                  {request.studentName}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Requested {formatDate(request.requestedAt)}
                </p>
                <div className="mt-3 rounded-lg bg-slate-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Reason for joining
                  </p>
                  <p className="mt-1 whitespace-pre-line break-words text-sm text-slate-800">
                    {request.reason || "No reason provided."}
                  </p>
                </div>
                {feedback?.requestId === request.id ? (
                  <p
                    className="mt-3 text-sm text-rose-800"
                    role={feedback.isError ? "alert" : "status"}
                  >
                    {feedback.message}
                  </p>
                ) : null}
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => reviewRequest(request, "approved")}
                    disabled={reviewingRequestId !== null}
                    className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {reviewingRequestId === request.id
                      ? "Updating..."
                      : `Approve ${request.studentName}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewRequest(request, "rejected")}
                    disabled={reviewingRequestId !== null}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Reject {request.studentName}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="approved-members-heading">
        <h2
          id="approved-members-heading"
          className="text-xl font-semibold text-slate-950"
        >
          Approved Members
        </h2>
        {isLoadingMembers ? (
          <p role="status" className="mt-4 text-sm text-slate-600">
            Loading approved members...
          </p>
        ) : membersError ? (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800"
          >
            <p>{membersError}</p>
            <button
              type="button"
              onClick={() => setMembersRetryToken((token) => token + 1)}
              className="mt-3 rounded-lg border border-rose-300 bg-white px-3 py-1.5 font-semibold"
            >
              Try Again
            </button>
          </div>
        ) : members.length === 0 ? (
          <p className="mt-4 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            No approved members yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {members.map((member) => (
              <li
                key={member.id}
                className="flex items-center justify-between gap-4 p-4"
              >
                <span className="font-medium text-slate-900">{member.name}</span>
                <span className="text-right text-sm text-slate-600">
                  Joined {formatDate(member.joinedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
