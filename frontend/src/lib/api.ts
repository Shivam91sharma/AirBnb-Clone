const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export function getUserId(): number | null {
  if (typeof window === "undefined") return null;
  const v = window.localStorage.getItem("uid");
  return v ? Number(v) : null;
}

export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) };
  const uid = getUserId();
  if (uid) headers["X-User-Id"] = String(uid);
  if (init.json !== undefined) { headers["Content-Type"] = "application/json"; init.body = JSON.stringify(init.json); }
  const res = await fetch(`${BASE}${path}`, { ...init, headers, cache: "no-store" });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data?.detail;
    const msg = typeof d === "string" ? d : Array.isArray(d) ? d.map((e: { msg: string }) => e.msg.replace("Value error, ", "")).join(". ") : "Something went wrong";
    throw new ApiError(res.status, msg);
  }
  return data as T;
}

export const qs = (p: Record<string, string | number | string[] | undefined | null>) => {
  const u = new URLSearchParams();
  Object.entries(p).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    Array.isArray(v) ? v.forEach((x) => u.append(k, x)) : u.set(k, String(v));
  });
  const s = u.toString();
  return s ? `?${s}` : "";
};
