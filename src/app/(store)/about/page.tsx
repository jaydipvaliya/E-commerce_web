export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">About ShopKart</h1>
      <p className="leading-relaxed text-slate-600">
        ShopKart is a full-stack e-commerce storefront built with Next.js App Router, MongoDB, Auth.js, and Zustand. We curate dependable electronics, everyday apparel, and home goods backed by transparent Cash on Delivery pricing and 7-day return protection.
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Direct Pricing</h2>
          <p className="mt-1 text-sm text-slate-500">All totals and stock checks verified server-side.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Live Order Timeline</h2>
          <p className="mt-1 text-sm text-slate-500">Track every transition from Pending to Delivered.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Verified Reviews</h2>
          <p className="mt-1 text-sm text-slate-500">Feedback exclusively from delivered buyers.</p>
        </div>
      </div>
    </div>
  );
}
