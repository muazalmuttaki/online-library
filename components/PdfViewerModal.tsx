"use client";

import { useEffect, useState } from "react";
import type { Book } from "@/sanity/lib/queries";

interface PdfViewerModalProps {
  book: Book | null;
  onClose: () => void;
}

export default function PdfViewerModal({ book, onClose }: PdfViewerModalProps) {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    if (!book) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [book, onClose]);

  if (!book) return null;

  const hasPdf = Boolean(book.pdfUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-2 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex flex-col overflow-hidden bg-white shadow-2xl transition-all ${
          isFullscreen
            ? "h-full w-full rounded-none"
            : "h-[92vh] w-full max-w-5xl rounded-2xl"
        }`}
      >
        {/* উপরের টুলবার */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-900 px-4 py-3 text-white">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold sm:text-lg">
              {book.title}
            </h2>
            <p className="truncate text-xs text-slate-300">
              {book.author}
              {book.category ? ` • ${book.category}` : ""}
              {book.pages > 0 ? ` • ${book.pages} পৃষ্ঠা` : ""}
              {book.publishedYear ? ` • প্রকাশ: ${book.publishedYear}` : ""}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {hasPdf && (
              <>
                <button
                  type="button"
                  onClick={() => setIsFullscreen((prev) => !prev)}
                  className="hidden cursor-pointer rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20 sm:inline-flex"
                >
                  {isFullscreen ? "সাধারণ ভিউ" : "ফুলস্ক্রিন"}
                </button>

                <a
                  href={`${book.pdfUrl}?dl=`}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
                >
                  ডাউনলোড
                </a>

                <a
                  href={book.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/25 sm:inline-flex"
                >
                  নতুন ট্যাবে পড়ুন
                </a>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="বন্ধ করুন"
              className="cursor-pointer rounded-lg bg-rose-600/90 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-600"
            >
              বন্ধ ✕
            </button>
          </div>
        </div>

        {/* সংক্ষিপ্ত পরিচিতি (যদি থাকে) */}
        {book.description && (
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-800">পরিচিতি: </span>
            {book.description}
          </div>
        )}

        {/* পিডিএফ প্রদর্শনের এলাকা */}
        <div className="relative flex-1 bg-slate-200">
          {hasPdf ? (
            <iframe
              src={`${book.pdfUrl}#toolbar=1&navpanes=0`}
              title={book.title}
              className="h-full w-full border-0"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center text-slate-600">
              <p className="text-base font-semibold text-slate-800">
                এই বইয়ের পিডিএফ ফাইল এখনো যুক্ত করা হয়নি
              </p>
              <p className="mt-1 text-sm text-slate-500">
                অ্যাডমিন প্যানেল (/studio) থেকে পিডিএফ আপলোড করলে এখানে পড়া যাবে।
              </p>
            </div>
          )}
        </div>

        {/* মোবাইল ব্রাউজার ফলব্যাক বার্তা */}
        {hasPdf && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-600">
            <span>
              মোবাইল ব্রাউজারে পিডিএফ লোড না হলে সরাসরি ডাউনলোড করে পড়ুন।
            </span>
            <a
              href={`${book.pdfUrl}?dl=`}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-700 underline hover:text-emerald-800"
            >
              পিডিএফ ডাউনলোড করুন
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
