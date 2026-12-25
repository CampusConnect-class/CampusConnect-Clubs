import { Link } from "react-router-dom";
import type { Club } from "@/types/club";

export interface ClubCardProps {
  club: Club;
}

export function ClubCard({ club }: ClubCardProps) {
  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-md sm:p-6">
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
            {club.category}
          </span>

          {club.campus ? (
            <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
              {club.campus} Campus
            </span>
          ) : null}
        </div>

        <h3 className="text-lg font-semibold tracking-tight text-slate-950 sm:text-xl">
          {club.name}
        </h3>

        {club.department ? (
          <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">
            {club.department}
          </p>
        ) : null}

        <p className="mt-3 text-sm leading-6 text-slate-600">
          {club.description}
        </p>
      </div>

      {club.membershipInfo || club.contactDetails ? (
        <dl className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
          {club.membershipInfo ? (
            <div>
              <dt className="font-semibold text-slate-800">Membership</dt>
              <dd className="mt-0.5 leading-5">{club.membershipInfo}</dd>
            </div>
          ) : null}

          {club.contactDetails ? (
            <div>
              <dt className="font-semibold text-slate-800">Contact</dt>
              <dd className="mt-0.5 break-all">{club.contactDetails}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      <Link
        to={`/clubs/${club.id}`}
        className="mt-5 inline-flex items-center text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
      >
        View Club Profile
        <span aria-hidden="true" className="ml-2">
          →
        </span>
      </Link>
    </article>
  );
}
