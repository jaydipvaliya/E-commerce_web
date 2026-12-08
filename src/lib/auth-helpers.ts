import { redirect } from "next/navigation";
import { auth } from "@/auth";

export async function getSessionUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return session.user;
}

export async function requireUser(callbackUrl?: string) {
  const user = await getSessionUser();
  if (!user) {
    const dest = callbackUrl
      ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : "/login";
    redirect(dest);
  }
  return user;
}

export async function requireAdmin(callbackUrl = "/admin") {
  const user = await requireUser(callbackUrl);
  if (user.role !== "ADMIN") {
    return null;
  }
  return user;
}

export async function requireApiUser() {
  const user = await getSessionUser();
  if (!user) {
    return { ok: false as const, status: 401 as const, error: "Authentication required." };
  }
  return { ok: true as const, user };
}

export async function requireApiAdmin() {
  const res = await requireApiUser();
  if (!res.ok) return res;
  if (res.user.role !== "ADMIN") {
    return { ok: false as const, status: 403 as const, error: "Admin access required." };
  }
  return res;
}
