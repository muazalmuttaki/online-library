import { client } from "./client";

export interface Book {
  id: string;
  slug: string;
  title: string;
  author: string;
  category: string;
  pages: number;
  publishedYear: string;
  language: string;
  description: string;
  coverGradient: string;
  coverImage?: string;
  pdfUrl: string;
}

const BOOKS_QUERY = `*[_type == "book"] | order(_createdAt desc) {
  "id": _id,
  "slug": coalesce(slug.current, _id),
  title,
  author,
  "category": coalesce(category, "অন্যান্য"),
  "pages": coalesce(pages, 0),
  "publishedYear": coalesce(publishedYear, ""),
  "language": coalesce(language, "বাংলা"),
  "description": coalesce(description, ""),
  "coverGradient": coalesce(coverGradient, "from-emerald-700 via-teal-800 to-slate-900"),
  "coverImage": coverImage.asset->url,
  "pdfUrl": coalesce(pdfFile.asset->url, externalPdfUrl, "")
}`;

export async function getBooks(): Promise<Book[]> {
  return client.fetch<Book[]>(
    BOOKS_QUERY,
    {},
    {
      next: { revalidate: 60 }, // প্রতি ৬০ সেকেন্ডে নতুন প্রকাশিত বই আপডেট হবে
    }
  );
}
