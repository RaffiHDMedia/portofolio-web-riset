"use client";

import { MessageCircle } from "lucide-react";
import { getWhatsappConsultationUrl } from "./config";

export function DemoFloatingBar() {
  const waUrl = getWhatsappConsultationUrl();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div className="pointer-events-auto flex w-full max-w-2xl flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#CBD5E1] bg-white px-4 py-2.5 ring-1 ring-[#0F172A]/[0.04] transition-colors duration-150 dark:border-[#27272A] dark:bg-[#111113] dark:ring-white/[0.04]">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#10B981]" />
          <p className="truncate text-xs font-medium text-[#0F172A] dark:text-[#FAFAFA]">
            Interactive Demo{" "}
            <span className="mx-1 text-[#CBD5E1] dark:text-[#3F3F46]">•</span>{" "}
            <span className="text-[#64748B] dark:text-[#A1A1AA]">
              IoT &amp; Real-Time Monitoring
            </span>
          </p>
        </div>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#1E293B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7] dark:focus-visible:outline-[#3B82F6]"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[#10B981]" />
          <span>Konsultasi Skripsi/Tesis via WA</span>
        </a>
      </div>
    </div>
  );
}
