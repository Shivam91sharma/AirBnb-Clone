"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import { CheckCircle2, XCircle } from "lucide-react";

type Toast = { id: number; msg: string; kind: "ok" | "err" };
type Ctx = {
  user: User | null; users: User[]; ready: boolean; switchUser: (id: number) => void;
  toast: (msg: string, kind?: "ok" | "err") => void;
};
const AppCtx = createContext<Ctx>({} as Ctx);
export const useApp = () => useContext(AppCtx);

export default function Providers({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((msg: string, kind: "ok" | "err" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  useEffect(() => {
    api<User[]>("/api/users").then((list) => {
      setUsers(list);
      const saved = Number(localStorage.getItem("uid"));
      const pick = list.find((u) => u.id === saved) || list.find((u) => u.name === "Demo Guest") || list[0];
      localStorage.setItem("uid", String(pick.id));
      setUser(pick);
      setReady(true);
    }).catch(() => { setReady(true); });
  }, []);

  const switchUser = (id: number) => {
    localStorage.setItem("uid", String(id));
    window.location.href = "/"; // full reload so every page refetches as the new user
  };

  return (
    <AppCtx.Provider value={{ user, users, ready, switchUser, toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-6 left-1/2 z-[100] flex -translate-x-1/2 flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast-in pointer-events-auto flex items-center gap-2 rounded-xl bg-ink px-5 py-3.5 text-sm font-medium text-white shadow-pop">
            {t.kind === "ok" ? <CheckCircle2 size={18} className="text-green-400" /> : <XCircle size={18} className="text-rausch" />}
            {t.msg}
          </div>
        ))}
      </div>
    </AppCtx.Provider>
  );
}
