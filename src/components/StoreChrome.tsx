"use client";

import { usePathname } from "next/navigation";

export default function StoreChrome({
  navbar,
  footer,
  children,
}: {
  navbar: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {navbar}
      <main className="flex-1">{children}</main>
      {footer}
    </div>
  );
}
