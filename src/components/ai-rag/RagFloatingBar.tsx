"use client";

import { MessageCircle } from "lucide-react";
import { getRagWhatsappUrl } from "./config";

export function RagFloatingBar() {
  const waUrl = getRagWhatsappUrl();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-2.5 z-40 flex justify-center px-3 sm:px-4">
      <div className="pointer-events-auto flex w-full max-w-2xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D4D4D8] bg-white px-3.5 py-2 transition-colors duration-150 sm:px-4 dark:border-[#27272A] dark:bg-[#111113]">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#10B981]" />
          <p className="truncate text-[11px] font-medium text-[#111113] sm:text-xs dark:text-[#FAFAFA]">
            Interactive Demo{" "}
            <span className="mx-1 text-[#D4D4D8] dark:text-[#3F3F46]">•</span>{" "}
            <span className="text-[#52525B] dark:text-[#A1A1AA]">
              AI &amp; RAG Analytics
            </span>
          </p>
        </div>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#111113] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors duration-150 hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:px-3.5 sm:py-2 sm:text-xs dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7] dark:focus-visible:outline-[#3B82F6]"
        >
          <MessageCircle className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
          <span>Konsultasi Skripsi/Tesis via WA</span>
        </a>
      </div>
    </div>
  );
}
