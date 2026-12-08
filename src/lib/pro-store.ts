"use client";

import { create } from "zustand";
import { getDeviceId, getStoredUser } from "@/lib/reporting";

const PRO_KEY = "chennai-one:pro";

type ProCache = { isPro: boolean; plan: string | null };

function loadProCache(): ProCache {
  if (typeof window === "undefined") return { isPro: false, plan: null };
  try {
    const raw = window.localStorage.getItem(PRO_KEY);
    if (!raw) return { isPro: false, plan: null };
    const parsed = JSON.parse(raw) as Partial<ProCache>;
    return { isPro: Boolean(parsed.isPro), plan: parsed.plan ?? null };
  } catch {
    return { isPro: false, plan: null };
  }
}

function saveProCache(cache: ProCache) {
  try {
    window.localStorage.setItem(PRO_KEY, JSON.stringify(cache));
  } catch {
    /* ignore */
  }
}

type ProState = {
  isPro: boolean;
  plan: string | null;
  paywallOpen: boolean;
  paywallFeature: string | null;
  busy: boolean;
  openPaywall: (feature?: string) => void;
  closePaywall: () => void;
  checkPro: () => Promise<void>;
  subscribe: (plan: "pro-monthly" | "pro-annual") => Promise<boolean>;
};

export const usePro = create<ProState>((set) => ({
  ...loadProCache(),
  paywallOpen: false,
  paywallFeature: null,
  busy: false,
  openPaywall: (feature) => set({ paywallOpen: true, paywallFeature: feature ?? null }),
  closePaywall: () => set({ paywallOpen: false, paywallFeature: null }),
  checkPro: async () => {
    const deviceId = getDeviceId();
    if (!deviceId) return;
    try {
      const res = await fetch(`/api/pro?deviceId=${encodeURIComponent(deviceId)}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { ok?: boolean; isPro?: boolean; plan?: string | null };
      if (data.ok && data.isPro) {
        const next = { isPro: true, plan: data.plan ?? "pro-monthly" };
        saveProCache(next);
        set(next);
      }
    } catch {
      /* keep local cache */
    }
  },
  subscribe: async (plan) => {
    set({ busy: true });
    try {
      const res = await fetch("/api/pro", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          deviceId: getDeviceId(),
          userId: getStoredUser()?.id,
          plan,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; isPro?: boolean; plan?: string };
      if (res.ok && data.ok) {
        const next = { isPro: true, plan: data.plan ?? plan };
        saveProCache(next);
        set({ ...next, paywallOpen: false, paywallFeature: null, busy: false });
        return true;
      }
    } catch {
      /* ignore */
    }
    set({ busy: false });
    return false;
  },
}));
