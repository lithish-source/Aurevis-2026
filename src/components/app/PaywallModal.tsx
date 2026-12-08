"use client";

import { useState } from "react";
import { usePro } from "@/lib/pro-store";
import { cn } from "@/lib/utils";
import { TriangleLogo } from "@/components/app/TriangleLogo";

export function PaywallModal() {
  const { paywallOpen, paywallFeature, closePaywall, subscribe, busy } = usePro();
  const [selectedPlan, setSelectedPlan] = useState<"pro-monthly" | "pro-annual">("pro-annual");
  const [error, setError] = useState<string | null>(null);

  if (!paywallOpen) return null;

  const handleSubscribe = async () => {
    setError(null);
    const ok = await subscribe(selectedPlan);
    if (!ok) setError("Could not activate Pro. Please try again.");
  };

  return (
    <div
      className="absolute inset-0 z-[90] flex flex-col justify-end bg-black/60 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Chennai One Pro Paywall"
    >
      <div className="rounded-t-[28px] bg-white px-5 pb-7 pt-5 shadow-2xl animate-[sheetin_0.3s_cubic-bezier(0.22,1,0.36,1)]">
        {/* close */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <TriangleLogo className="h-11 w-11 shadow-md" />
            <div>
              <span className="inline-block rounded-full bg-gradient-to-r from-[#E3153A] to-[#D154D0] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white">
                Chennai One Pro
              </span>
              <h2 className="mt-0.5 text-[18px] font-extrabold leading-tight text-slate-900">
                {paywallFeature ? `Unlock ${paywallFeature}` : "Upgrade your commute"}
              </h2>
            </div>
          </div>
          <button
            onClick={closePaywall}
            aria-label="Close paywall"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition active:scale-90"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* benefits */}
        <ul className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-3.5 text-[12px] font-medium text-slate-700">
          <li className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] text-emerald-700">✓</span>
            <span><strong>City Pulse AI Radar</strong> — live verified disruption &amp; flood map</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] text-emerald-700">✓</span>
            <span><strong>Live Bus &amp; Metro Tracking</strong> — real-time ETAs &amp; route progress</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] text-emerald-700">✓</span>
            <span><strong>Priority Geo-Alerts</strong> — instant diversion &amp; all-clear pushes</span>
          </li>
        </ul>

        {/* plans */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setSelectedPlan("pro-monthly")}
            className={cn(
              "rounded-2xl border-2 p-3 text-left transition",
              selectedPlan === "pro-monthly"
                ? "border-[#E3153A] bg-rose-50/50"
                : "border-slate-200 bg-white",
            )}
          >
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Monthly</p>
            <p className="mt-1 text-[20px] font-extrabold text-slate-900">
              ₹49<span className="text-[11px] font-semibold text-slate-400">/mo</span>
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-slate-400">Cancel anytime</p>
          </button>

          <button
            type="button"
            onClick={() => setSelectedPlan("pro-annual")}
            className={cn(
              "relative rounded-2xl border-2 p-3 text-left transition",
              selectedPlan === "pro-annual"
                ? "border-[#E3153A] bg-rose-50/50"
                : "border-slate-200 bg-white",
            )}
          >
            <span className="absolute -top-2.5 right-2 rounded-full bg-[#1E9E5A] px-2 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wider text-white">
              Save 32%
            </span>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Annual</p>
            <p className="mt-1 text-[20px] font-extrabold text-slate-900">
              ₹399<span className="text-[11px] font-semibold text-slate-400">/yr</span>
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-slate-400">₹33/month · Best value</p>
          </button>
        </div>

        {error && <p className="mt-2.5 text-center text-[11.5px] font-semibold text-rose-600">{error}</p>}

        <button
          type="button"
          disabled={busy}
          onClick={() => void handleSubscribe()}
          className="mt-4 w-full rounded-full bg-[linear-gradient(90deg,#ED2A2B_0%,#E3153A_50%,#D154D0_100%)] py-3.5 text-[14px] font-extrabold text-white shadow-lg shadow-rose-500/30 transition active:scale-[0.98] disabled:opacity-60"
        >
          {busy
            ? "Activating Chennai One Pro…"
            : selectedPlan === "pro-annual"
              ? "Unlock Pro · ₹399/yr via UPI"
              : "Unlock Pro · ₹49/mo via UPI"}
        </button>

        <p className="mt-2.5 text-center text-[10px] font-medium text-slate-400">
          Synced securely to your Supabase account · Instant activation
        </p>
      </div>
    </div>
  );
}
