export default function ProductDetailLoading() {
  return (
    <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
      <div className="aspect-square animate-pulse rounded-2xl bg-slate-200" />
      <div className="space-y-4">
        <div className="h-6 w-24 animate-pulse rounded bg-slate-200" />
        <div className="h-10 w-3/4 animate-pulse rounded bg-slate-200" />
        <div className="h-8 w-32 animate-pulse rounded bg-slate-200" />
        <div className="h-28 w-full animate-pulse rounded bg-slate-200" />
      </div>
    </div>
  );
}
