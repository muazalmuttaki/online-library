"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Book } from "@/sanity/lib/queries";
import BookCard from "@/components/BookCard";
import PdfViewerModal from "@/components/PdfViewerModal";

interface LibraryClientProps {
  books: Book[];
}

const BOOKS_PER_PAGE = 15;
const BOOKMARKS_STORAGE_KEY = "library_bookmarks";
const BOOKMARKS_EVENT = "library-bookmarks-change";
const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

function toBanglaNumber(num: number): string {
  return String(num).replace(
    /\d/g,
    (digit) => BANGLA_DIGITS[Number(digit)] ?? digit
  );
}

function subscribeBookmarks(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(BOOKMARKS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(BOOKMARKS_EVENT, callback);
  };
}

function getBookmarksSnapshot(): string {
  try {
    return localStorage.getItem(BOOKMARKS_STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getServerBookmarksSnapshot(): string {
  return "[]";
}

export default function LibraryClient({ books }: LibraryClientProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("সব বই");
  const [showBookmarksOnly, setShowBookmarksOnly] = useState<boolean>(false);
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(BOOKS_PER_PAGE);

  const rawBookmarks = useSyncExternalStore(
    subscribeBookmarks,
    getBookmarksSnapshot,
    getServerBookmarksSnapshot
  );

  const bookmarks = useMemo<string[]>(() => {
    try {
      const parsed: unknown = JSON.parse(rawBookmarks);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === "string");
      }
      return [];
    } catch {
      return [];
    }
  }, [rawBookmarks]);

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(books.map((book) => book.category).filter(Boolean))
    );
    return ["সব বই", ...uniqueCategories];
  }, [books]);

  const handleToggleBookmark = (bookId: string) => {
    const updated = bookmarks.includes(bookId)
      ? bookmarks.filter((id) => id !== bookId)
      : [...bookmarks, bookId];

    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event(BOOKMARKS_EVENT));
    } catch {
      // ignore storage error
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setVisibleCount(BOOKS_PER_PAGE);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setVisibleCount(BOOKS_PER_PAGE);
  };

  const handleToggleBookmarksView = () => {
    setShowBookmarksOnly((prev) => !prev);
    setVisibleCount(BOOKS_PER_PAGE);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("সব বই");
    setShowBookmarksOnly(false);
    setVisibleCount(BOOKS_PER_PAGE);
  };

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return books.filter((book) => {
      const matchesCategory =
        selectedCategory === "সব বই" || book.category === selectedCategory;

      const matchesBookmark = !showBookmarksOnly || bookmarks.includes(book.id);

      const matchesSearch =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.category.toLowerCase().includes(query) ||
        book.description.toLowerCase().includes(query);

      return matchesCategory && matchesBookmark && matchesSearch;
    });
  }, [books, searchQuery, selectedCategory, showBookmarksOnly, bookmarks]);

  const visibleBooks = useMemo(
    () => filteredBooks.slice(0, visibleCount),
    [filteredBooks, visibleCount]
  );

  const hasMoreBooks = visibleCount < filteredBooks.length;
  const remainingBooks = filteredBooks.length - visibleCount;

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + BOOKS_PER_PAGE);
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* হেডার ও লোগো */}
      <header className="sticky top-0 z-30 border-t-4 border-t-amber-500 border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={resetFilters}
            className="flex cursor-pointer items-center focus:outline-none"
            title="হোমপেজে ফিরে যান"
          >
            <img
              src="/logo.png"
              alt="PATHAGAR — A World of Knowledge"
              className="h-12 w-auto object-contain sm:h-14"
            />
          </button>

          <button
            type="button"
            onClick={handleToggleBookmarksView}
            className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
              showBookmarksOnly
                ? "border-[#0b2559] bg-[#0b2559] text-white shadow-sm"
                : "border-slate-200 bg-white text-[#0b2559] hover:border-amber-400 hover:bg-amber-50/60"
            }`}
          >
            <svg
              className={`h-4 w-4 ${showBookmarksOnly ? "text-amber-400" : "text-amber-500"}`}
              viewBox="0 0 24 24"
              fill={showBookmarksOnly ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
              />
            </svg>
            <span className="hidden sm:inline">পছন্দের তালিকা</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                showBookmarksOnly
                  ? "bg-amber-400 text-[#0b2559]"
                  : "bg-[#0b2559]/10 text-[#0b2559]"
              }`}
            >
              {toBanglaNumber(bookmarks.length)}
            </span>
          </button>
        </div>
      </header>

      {/* হিরো ও সার্চ সেকশন (বুকশেলফ ব্যাকগ্রাউন্ডসহ) */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-[#081c44] px-4 py-12 text-white sm:px-6 sm:py-16">
        {/* বুকশেলফ ব্যাকগ্রাউন্ড ছবি */}
        <img
          src="/bookshelf-bg.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* বাম পাশে নেভি ব্লু, ডান পাশে বুকশেলফের উষ্ণ সোনালি-বাদামি টোন */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#071a3e]/85 via-[#0e1f3d]/55 to-[#241608]/25" />

        {/* মাঝখানের লেখা স্পষ্ট রাখার জন্য হালকা ডার্ক ভিনিয়েট */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,16,35,0.58)_0%,rgba(6,16,35,0.15)_70%,rgba(6,16,35,0.45)_100%)]" />

        {/* মূল কন্টেন্ট */}
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <span className="inline-block rounded-full bg-amber-300/95 px-4 py-1 text-xs font-semibold tracking-wide text-[#0b2559] shadow-sm">
            PATHAGAR — A World of Knowledge
          </span>

          <h1 className="mt-4 text-3xl font-bold leading-snug tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] sm:text-5xl">
            আপনার পছন্দের বই খুঁজুন ও পড়ুন
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-100 drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)] sm:text-base">
            বইয়ের নাম, লেখক অথবা বিষয় লিখে মুহূর্তেই খুঁজে বের করুন এবং সরাসরি
            ব্রাউজারে পড়ুন।
          </p>

          {/* গোলাকার সার্চ বার */}
          <div className="relative mx-auto mt-7 max-w-xl">
            <svg
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
              />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="বইয়ের নাম, লেখক বা বিষয় লিখুন..."
              className="w-full rounded-full border-2 border-transparent bg-white py-3.5 pl-12 pr-16 text-base text-slate-900 shadow-xl outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:ring-4 focus:ring-amber-400/25"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                মুছুন
              </button>
            )}
          </div>
        </div>
      </section>

      {/* মূল কন্টেন্ট */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        {books.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <p className="text-lg font-semibold text-[#0b2559]">
              পাঠাগারে এখনো কোনো বই প্রকাশ করা হয়নি
            </p>
            <p className="mt-1 text-sm text-slate-500">
              অ্যাডমিন প্যানেল থেকে আপনার প্রথম বই ও পিডিএফ আপলোড করুন।
            </p>
            <Link
              href="/studio"
              className="mt-5 inline-flex rounded-xl bg-[#0b2559] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#13357a]"
            >
              অ্যাডমিন প্যানেলে যান (/studio)
            </Link>
          </div>
        ) : (
          <>
            {/* ক্যাটাগরি ফিল্টার ও বইয়ের সংখ্যা */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategoryChange(category)}
                      className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition ${
                        isActive
                          ? "bg-[#0b2559] text-white shadow-sm ring-2 ring-amber-400/60"
                          : "border border-slate-200 bg-white text-slate-700 hover:border-[#0b2559]/40 hover:text-[#0b2559]"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <p className="text-sm text-slate-500">
                দেখানো হচ্ছে{" "}
                <strong className="text-[#0b2559]">
                  {toBanglaNumber(visibleBooks.length)}
                </strong>{" "}
                /{" "}
                <strong className="text-[#0b2559]">
                  {toBanglaNumber(filteredBooks.length)}
                </strong>{" "}
                টি বই
              </p>
            </div>

            {visibleBooks.length > 0 ? (
              <>
                {/* রেসপনসিভ গ্রিড: মোবাইলে ১, sm-এ ৩, md-এ ৪, lg-এ ৫ */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {visibleBooks.map((book) => (
                    <BookCard
                      key={book.id}
                      book={book}
                      isBookmarked={bookmarks.includes(book.id)}
                      onToggleBookmark={handleToggleBookmark}
                      onRead={(selected) => setActiveBook(selected)}
                    />
                  ))}
                </div>

                {/* 'আরও বই দেখুন' (Load More) বাটন */}
                {hasMoreBooks && (
                  <div className="mt-10 flex flex-col items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#0b2559] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#13357a] active:scale-[0.98]"
                    >
                      <span>আরও বই দেখুন</span>
                      <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-[#0b2559]">
                        বাকি {toBanglaNumber(remainingBooks)}টি
                      </span>
                    </button>
                    <p className="text-xs text-slate-500">
                      মোট {toBanglaNumber(filteredBooks.length)}টি বইয়ের মধ্যে{" "}
                      {toBanglaNumber(visibleBooks.length)}টি দেখানো হচ্ছে
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <p className="text-lg font-semibold text-[#0b2559]">
                  কোনো বই পাওয়া যায়নি
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  অন্য কোনো নাম বা ক্যাটাগরি দিয়ে আবার চেষ্টা করুন।
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 cursor-pointer rounded-xl bg-[#0b2559] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#13357a]"
                >
                  সব ফিল্টার রিসেট করুন
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* ফুটার */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-2.5 px-4">
          <img
            src="/logo.png"
            alt="PATHAGAR — A World of Knowledge"
            className="h-12 w-auto object-contain"
          />
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} PATHAGAR — A World of Knowledge. সর্বস্বত্ব
            সংরক্ষিত।
          </p>
          <p className="text-xs text-slate-500">
            Developed by{" "}
            <a
              href="https://muazalmuttaki.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0b2559] underline-offset-4 transition-colors hover:text-amber-600 hover:underline"
            >
              Muaz Al Muttaki
            </a>
          </p>
        </div>
      </footer>

      {/* পিডিএফ ভিউয়ার মডাল */}
      <PdfViewerModal book={activeBook} onClose={() => setActiveBook(null)} />
    </div>
  );
}
