"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Book } from "@/sanity/lib/queries";
import BookCard from "@/components/BookCard";
import PdfViewerModal from "@/components/PdfViewerModal";

interface LibraryClientProps {
  books: Book[];
}

// প্রতি ধাপে কতটি করে বই দেখাবে
const BOOKS_PER_PAGE = 15;
const BOOKMARKS_STORAGE_KEY = "library_bookmarks";
const BOOKMARKS_EVENT = "library-bookmarks-change";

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

  // useEffect ছাড়াই নিরাপদভাবে localStorage থেকে বুকমার্ক পড়া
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

  // ডাটাবেসে থাকা বইগুলো থেকে ডায়নামিকভাবে ক্যাটাগরি তৈরি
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

  // সার্চ বা ফিল্টার পরিবর্তন হলে আবার প্রথম ১৫টি বইয়ে রিসেট করা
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
      {/* হেডার ও নেভিগেশন */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-lg font-bold text-white shadow-sm">
              জ্ঞা
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight text-slate-900">
                জ্ঞানকোষ লাইব্রেরি
              </h1>
              <p className="text-xs text-slate-500">ডিজিটাল ই-বুক সংগ্রহশালা</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleBookmarksView}
            className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
              showBookmarksOnly
                ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <svg
              className="h-4 w-4"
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
            <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-xs font-bold text-slate-800">
              {bookmarks.length}
            </span>
          </button>
        </div>
      </header>

      {/* হিরো ও সার্চ সেকশন */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-emerald-50/70 to-slate-50 px-4 py-10 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            আপনার পছন্দের বই খুঁজুন ও পড়ুন
          </h2>
          <p className="mt-2.5 text-sm text-slate-600 sm:text-base">
            বইয়ের নাম, লেখক অথবা বিষয় লিখে মুহূর্তেই খুঁজে বের করুন এবং সরাসরি
            ব্রাউজারে পড়ুন।
          </p>

          <div className="relative mt-6">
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
              className="w-full rounded-2xl border border-slate-300 bg-white py-3.5 pl-12 pr-12 text-base text-slate-900 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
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
            <p className="text-lg font-semibold text-slate-800">
              লাইব্রেরিতে এখনো কোনো বই প্রকাশ করা হয়নি
            </p>
            <p className="mt-1 text-sm text-slate-500">
              অ্যাডমিন প্যানেল থেকে আপনার প্রথম বই ও পিডিএফ আপলোড করুন।
            </p>
            <Link
              href="/studio"
              className="mt-5 inline-flex rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              অ্যাডমিন প্যানেলে যান (/studio)
            </Link>
          </div>
        ) : (
          <>
            {/* ক্যাটাগরি ফিল্টার ও সংখ্যা */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategoryChange(category)}
                      className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition ${
                        isActive
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <p className="text-sm text-slate-500">
                দেখানো হচ্ছে{" "}
                <strong className="text-slate-800">{visibleBooks.length}</strong>{" "}
                /{" "}
                <strong className="text-slate-800">
                  {filteredBooks.length}
                </strong>{" "}
                টি বই
              </p>
            </div>

            {visibleBooks.length > 0 ? (
              <>
                {/* বইয়ের রেসপনসিভ গ্রিড: মোবাইলে ১, sm-এ ৩, md-এ ৪, lg-এ ৫ */}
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

                {/* 'আরও বই দেখুন' (Load More) সেকশন */}
                {hasMoreBooks && (
                  <div className="mt-10 flex flex-col items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-600 bg-emerald-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
                    >
                      <span>আরও বই দেখুন</span>
                      <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium">
                        বাকি {remainingBooks}টি
                      </span>
                    </button>
                    <p className="text-xs text-slate-500">
                      মোট {filteredBooks.length}টি বইয়ের মধ্যে{" "}
                      {visibleBooks.length}টি দেখানো হচ্ছে
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <p className="text-lg font-semibold text-slate-800">
                  কোনো বই পাওয়া যায়নি
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  অন্য কোনো নাম বা ক্যাটাগরি দিয়ে আবার চেষ্টা করুন।
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 cursor-pointer rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  সব ফিল্টার রিসেট করুন
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* ফুটার */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        <div className="mx-auto max-w-7xl px-4">
          <p>
            © {new Date().getFullYear()} জ্ঞানকোষ অনলাইন লাইব্রেরি। সর্বস্বত্ব
            সংরক্ষিত।
          </p>
        </div>
      </footer>

      {/* পিডিএফ ভিউয়ার মডাল */}
      <PdfViewerModal book={activeBook} onClose={() => setActiveBook(null)} />
    </div>
  );
}
