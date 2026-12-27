export interface Book {
  id: string;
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

export const CATEGORIES: string[] = [
  "সব বই",
  "ইসলামিক",
  "সাহিত্য",
  "ইতিহাস",
  "প্রযুক্তি",
  "ভাষা শিক্ষা",
];

// টেস্ট করার জন্য ফ্রি পাবলিক স্যাম্পল পিডিএফ
const SAMPLE_PDF =
  "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";

export const BOOKS: Book[] = [
  {
    id: "book-1",
    title: "সহজ আরবি ব্যাকরণ ও অনুবাদ শিক্ষা",
    author: "মাওলানা আবু তাহের",
    category: "ভাষা শিক্ষা",
    pages: 240,
    publishedYear: "২০২৪",
    language: "বাংলা ও আরবি",
    description:
      "নতুন শিক্ষার্থীদের জন্য ছরফ, নাহু এবং দৈনন্দিন ব্যবহারিক আরবি অনুবাদের সহজবোধ্য ও ধারাবাহিক সংকলন।",
    coverGradient: "from-emerald-700 via-teal-800 to-slate-900",
    coverImage: "",
    pdfUrl: SAMPLE_PDF,
  },
  {
    id: "book-2",
    title: "বাংলার ইতিহাস ও ঐতিহ্যের সন্ধানে",
    author: "ড. মাহবুবুর রহমান",
    category: "ইতিহাস",
    pages: 384,
    publishedYear: "২০২৩",
    language: "বাংলা",
    description:
      "প্রাচীন জনপদ থেকে শুরু করে মধ্যযুগ ও আধুনিক বাংলার সামাজিক, সাংস্কৃতিক এবং স্থাপত্য ঐতিহ্যের প্রামাণ্য বিবরণ।",
    coverGradient: "from-amber-700 via-orange-800 to-stone-900",
    coverImage: "",
    pdfUrl: SAMPLE_PDF,
  },
  {
    id: "book-3",
    title: "সাক্ষ্য ও বিচারব্যবস্থার মূলনীতি",
    author: "মুফতি আব্দুল্লাহ আল মামুন",
    category: "ইসলামিক",
    pages: 196,
    publishedYear: "২০২৫",
    language: "বাংলা",
    description:
      "ইসলামি ফিকহের আলোকে গ্রহণযোগ্য সাক্ষীর শর্তাবলি, ন্যায়বিচার প্রতিষ্ঠা এবং সামাজিক দায়বদ্ধতার বিশ্লেষণধর্মী গ্রন্থ।",
    coverGradient: "from-indigo-700 via-blue-800 to-slate-900",
    coverImage: "",
    pdfUrl: SAMPLE_PDF,
  },
  {
    id: "book-4",
    title: "আধুনিক ওয়েব ডেভেলপমেন্ট হ্যান্ডবুক",
    author: "তানভীর আহমেদ",
    category: "প্রযুক্তি",
    pages: 312,
    publishedYear: "২০২৫",
    language: "বাংলা",
    description:
      "HTML, Tailwind CSS, JavaScript এবং Next.js দিয়ে শূন্য থেকে প্রফেশনাল ওয়েব অ্যাপ্লিকেশন তৈরির ব্যবহারিক গাইড।",
    coverGradient: "from-cyan-700 via-sky-800 to-slate-900",
    coverImage: "",
    pdfUrl: SAMPLE_PDF,
  },
  {
    id: "book-5",
    title: "নগরের গল্প ও মানুষের দিনলিপি",
    author: "সাদমান সাকিব",
    category: "সাহিত্য",
    pages: 168,
    publishedYear: "২০২২",
    language: "বাংলা",
    description:
      "ব্যস্ত শহরের শ্রমজীবী মানুষ, ভোরের কুয়াশা আর অলিগলির না-বলা জীবনকথা নিয়ে সাজানো বারোটি ছোটগল্পের সংকলন।",
    coverGradient: "from-rose-700 via-pink-800 to-slate-900",
    coverImage: "",
    pdfUrl: SAMPLE_PDF,
  },
  {
    id: "book-6",
    title: "আত্মশুদ্ধি ও দৈনন্দিন আমল",
    author: "শায়খ মুহাম্মাদুল্লাহ",
    category: "ইসলামিক",
    pages: 220,
    publishedYear: "২০২৪",
    language: "বাংলা",
    description:
      "ব্যক্তিগত চরিত্র গঠন, সময় ব্যবস্থাপনা এবং দৈনন্দিন মাসনূন দোয়া ও আমলের নির্ভরযোগ্য সংকলন।",
    coverGradient: "from-violet-700 via-purple-800 to-slate-900",
    coverImage: "",
    pdfUrl: SAMPLE_PDF,
  },
];
