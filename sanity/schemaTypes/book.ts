import { defineField, defineType } from "sanity";

export const bookType = defineType({
  name: "book",
  title: "বইসমূহ (Books)",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "বইয়ের নাম",
      type: "string",
      validation: (rule) => rule.required().error("বইয়ের নাম দেওয়া আবশ্যক"),
    }),
    defineField({
      name: "slug",
      title: "URL স্লাগ",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
      },
      validation: (rule) => rule.required().error("Generate বাটনে ক্লিক করে স্লাগ তৈরি করুন"),
    }),
    defineField({
      name: "author",
      title: "লেখকের নাম",
      type: "string",
      validation: (rule) => rule.required().error("লেখকের নাম দেওয়া আবশ্যক"),
    }),
    defineField({
      name: "category",
      title: "ক্যাটাগরি",
      type: "string",
      options: {
        list: [
          { title: "ইসলামিক", value: "ইসলামিক" },
          { title: "সাহিত্য", value: "সাহিত্য" },
          { title: "ইতিহাস", value: "ইতিহাস" },
          { title: "প্রযুক্তি", value: "প্রযুক্তি" },
          { title: "ভাষা শিক্ষা", value: "ভাষা শিক্ষা" },
          { title: "অন্যান্য", value: "অন্যান্য" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "coverImage",
      title: "বইয়ের কভার ছবি (ঐচ্ছিক)",
      type: "image",
      options: {
        hotspot: true,
      },
      description: "কভার ছবি না দিলে নিচের রঙের গ্রেডিয়েন্ট কভার হিসেবে দেখাবে।",
    }),
    defineField({
      name: "coverGradient",
      title: "ডিফল্ট কভার রঙ (ছবি না থাকলে)",
      type: "string",
      initialValue: "from-emerald-700 via-teal-800 to-slate-900",
      options: {
        list: [
          { title: "সবুজ (Emerald)", value: "from-emerald-700 via-teal-800 to-slate-900" },
          { title: "কমলা-সোনালি (Amber)", value: "from-amber-700 via-orange-800 to-stone-900" },
          { title: "নীল (Indigo)", value: "from-indigo-700 via-blue-800 to-slate-900" },
          { title: "আকাশি (Cyan)", value: "from-cyan-700 via-sky-800 to-slate-900" },
          { title: "গোলাপি-লাল (Rose)", value: "from-rose-700 via-pink-800 to-slate-900" },
          { title: "বেগুনি (Violet)", value: "from-violet-700 via-purple-800 to-slate-900" },
        ],
      },
    }),
    defineField({
      name: "pdfFile",
      title: "পিডিএফ ফাইল আপলোড করুন",
      type: "file",
      options: {
        accept: ".pdf",
      },
      description: "কম্পিউটার থেকে সরাসরি বইয়ের PDF ফাইল আপলোড করুন।",
    }),
    defineField({
      name: "externalPdfUrl",
      title: "অথবা এক্সটার্নাল পিডিএফ লিংক (ঐচ্ছিক)",
      type: "url",
      description: "ফাইল খুব বড় হলে সরাসরি আপলোডের বদলে এখানে ডাইরেক্ট PDF লিংক দিতে পারেন।",
    }),
    defineField({
      name: "pages",
      title: "পৃষ্ঠা সংখ্যা",
      type: "number",
      initialValue: 100,
    }),
    defineField({
      name: "publishedYear",
      title: "প্রকাশকাল",
      type: "string",
      initialValue: "২০২৬",
    }),
    defineField({
      name: "language",
      title: "ভাষা",
      type: "string",
      initialValue: "বাংলা",
    }),
    defineField({
      name: "description",
      title: "বইয়ের সংক্ষিপ্ত পরিচিতি",
      type: "text",
      rows: 4,
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "author",
      media: "coverImage",
    },
  },
});
