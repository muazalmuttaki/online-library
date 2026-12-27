import { getBooks } from "@/sanity/lib/queries";
import LibraryClient from "@/components/LibraryClient";

export default async function HomePage() {
  const books = await getBooks();

  return <LibraryClient books={books} />;
}
