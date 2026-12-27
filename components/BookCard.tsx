"use client";

import type { Book } from "@/sanity/lib/queries";

interface BookCardProps {
  book: Book;
  isBookmarked: boolean;
  onToggleBookmark: (bookId: string) => void;
  onRead: (book: Book) => void;
}

export default function BookCard({
  book,
  isBookmarked,
  onToggleBookmark,
  onRead,
}: BookCardProps) {
  return (
    <article
      onClick={() => onRead(book)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
    >
      {/* পোর্ট্রেট বইয়ের কভার (2:3 অনুপাত) */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-100">
        {book.coverImage ? (
          <img
            src={book.coverImage}
            alt={book.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          /* কভার ছবি না থাকলে ক্লিন ডিফল্ট বই কভার */
          <div
            className={`relative flex h-full w-full flex-col justify-between bg-gradient-to-br ${book.coverGradient} p-5 text-white`}
          >
            <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-black/25" />
            <span className="relative z-10 w-fit rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-sm">
              {book.category}
            </span>
            <div className="relative z-10 pl-1">
              <h4 className="line-clamp-3 text-lg font-bold leading-snug">
                {book.title}
              </h4>
              {book.author && (
                <p className="mt-1.5 text-xs text-white/85">{book.author}</p>
              )}
            </div>
          </div>
        )}

        {/* বুকমার্ক বাটন: সাধারণ অবস্থায় লুকানো থাকবে, হোভার বা সেভ করলে দেখাবে */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark(book.id);
          }}
          aria-label="পছন্দের তালিকায় রাখুন"
          title={
            isBookmarked
              ? "পছন্দের তালিকা থেকে সরান"
              : "পছন্দের তালিকায় রাখুন"
          }
          className={`absolute right-2.5 top-2.5 z-10 cursor-pointer rounded-full bg-black/55 p-2 text-white backdrop-blur-sm transition-opacity duration-200 hover:bg-black/75 ${
            isBookmarked
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100 focus:opacity-100"
          }`}
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill={isBookmarked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
            />
          </svg>
        </button>
      </div>

      {/* কভারের নিচে সাদা অংশে শুধু বইয়ের নাম ও লেখক */}
      <div className="flex flex-1 items-start bg-white px-3.5 py-3.5 sm:px-4">
        <h3 className="line-clamp-2 text-[15px] font-medium leading-snug text-slate-800 transition-colors group-hover:text-emerald-700">
          {book.title}
          {book.author && (
            <span className="font-normal text-slate-600">
              {" "}
              – {book.author}
            </span>
          )}
        </h3>
      </div>
    </article>
  );
}
