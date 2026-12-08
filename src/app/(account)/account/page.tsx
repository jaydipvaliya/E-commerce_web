import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = await requireUser("/account");

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-500">Account details signed in via Auth.js</p>
      </div>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
        <div className="rounded-xl bg-slate-50 p-4">
          <dt className="text-xs uppercase text-slate-500">Name</dt>
          <dd className="mt-1 font-semibold text-slate-900">{user.name}</dd>
        </div>
        <div className="rounded-xl bg-slate-50 p-4">
          <dt className="text-xs uppercase text-slate-500">Email</dt>
          <dd className="mt-1 font-semibold text-slate-900">{user.email}</dd>
        </div>
        <div className="rounded-xl bg-slate-50 p-4">
          <dt className="text-xs uppercase text-slate-500">Role</dt>
          <dd className="mt-1 font-semibold text-slate-900">{user.role}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/orders"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          View My Orders
        </Link>
        {user.role === "ADMIN" && (
          <Link
            href="/admin"
            className="rounded-xl border border-indigo-300 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            Open Admin Panel
          </Link>
        )}
      </div>
    </div>
  );
}
