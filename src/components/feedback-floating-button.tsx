"use client";

import { useEffect, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { FeedbackForm, type FeedbackCopy } from "@/components/feedback-form";
import { FloatingAction } from "@/components/floating-action";

export function FeedbackFloatingButton({ copy, lang }: { copy: FeedbackCopy; lang: string }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const tooltip = lang === "ru" ? "Связаться со мной" : "Contact me";

  return (
    <>
      <FloatingAction baseBottom={80}>
        <button
          type="button"
          aria-label={tooltip}
          title={tooltip}
          onClick={() => setIsOpen(true)}
          className="inline-flex size-12 cursor-pointer items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-100 shadow-lg shadow-black/30 transition-all duration-200 hover:-translate-y-1 hover:border-violet-400 hover:bg-zinc-800 hover:text-violet-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
        >
          <MessageCircle className="size-5" aria-hidden />
        </button>
        <span className="pointer-events-none absolute bottom-full right-0 mb-3 whitespace-nowrap rounded-md bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-100 opacity-0 shadow-lg ring-1 ring-zinc-700 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
          {tooltip}
        </span>
      </FloatingAction>

      {isOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-modal-title"
            className="relative my-auto max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              aria-label={lang === "ru" ? "Закрыть" : "Close"}
              onClick={() => setIsOpen(false)}
              className="absolute right-4 top-4 inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <X className="size-5" aria-hidden />
            </button>
            <h2 id="feedback-modal-title" className="sr-only">
              {copy.title}
            </h2>
            <FeedbackForm copy={copy} />
          </div>
        </div>
      )}
    </>
  );
}
