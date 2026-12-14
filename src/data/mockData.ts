import type { AdminStudent, BankQuestion, CommunityPost, StudyTask, TutorMessage } from "@/types";

export const subjects = [
  { name: "পদার্থবিজ্ঞান", english: "Physics", color: "bg-sky-100 text-sky-800", progress: 68, icon: "⚛" },
  { name: "রসায়ন", english: "Chemistry", color: "bg-violet-100 text-violet-800", progress: 42, icon: "🧪" },
  { name: "উচ্চতর গণিত", english: "Higher Math", color: "bg-amber-100 text-amber-800", progress: 75, icon: "∑" },
  { name: "জীববিজ্ঞান", english: "Biology", color: "bg-emerald-100 text-emerald-800", progress: 54, icon: "🌿" }
];

export const chapters = [
  { title: "ভেক্টর", subject: "পদার্থবিজ্ঞান", lessons: 8, progress: 80, label: "চলছে" },
  { title: "নিউটনীয় বলবিদ্যা", subject: "পদার্থবিজ্ঞান", lessons: 12, progress: 35, label: "চলছে" },
  { title: "পরমাণুর গঠন", subject: "রসায়ন", lessons: 6, progress: 0, label: "শুরু করুন" },
  { title: "ত্রিকোণমিতি", subject: "উচ্চতর গণিত", lessons: 10, progress: 62, label: "চলছে" }
];

export const initialTasks: StudyTask[] = [
  { id: "task-1", title: "ভেক্টর: ডট প্রোডাক্ট রিভিশন", subject: "পদার্থবিজ্ঞান", time: "সকাল ৯:০০", done: true },
  { id: "task-2", title: "রাসায়নিক বন্ধন — লেসন ৩", subject: "রসায়ন", time: "বিকাল ৪:০০", done: false },
  { id: "task-3", title: "ত্রিকোণমিতির ১০টি MCQ", subject: "উচ্চতর গণিত", time: "রাত ৮:০০", done: false }
];

export const initialPosts: CommunityPost[] = [
  { id: "post-1", author: "নুসরাত জাহান", initials: "নু", time: "১২ মিনিট আগে", text: "আজকে ৭ দিনের স্টাডি স্ট্রিক complete! ছোট ছোট লক্ষ্য রাখলে পড়াশোনা অনেক সহজ লাগে 🌱", likes: 24, comments: ["দারুণ! চালিয়ে যাও 💚", "অভিনন্দন!"], reported: false },
  { id: "post-2", author: "আরিফ হাসান", initials: "আ", time: "১ ঘণ্টা আগে", text: "নিউটনের সূত্রগুলো মনে রাখার জন্য কেউ কি ভালো কোনো টিপস শেয়ার করবে?", likes: 8, comments: [], reported: false },
  { id: "post-3", author: "তানিয়া ইসলাম", initials: "তা", time: "গতকাল", text: "আজকের মক টেস্টে ৮৫% পেয়েছি। ভুলগুলো mistake book-এ যোগ করে আবার revise করছি।", likes: 31, comments: ["অসাধারণ!"], reported: false }
];

export const initialMessages: TutorMessage[] = [
  { id: "msg-1", role: "tutor", text: "হ্যালো! আজ কী পড়তে সাহায্য করতে পারি? সিলেবাসের approved content থেকে আগে উত্তর খুঁজব।", source: "Prostuti Physics · ভেক্টর অধ্যায়" }
];

export const faqs = [
  { q: "Prostuti কারা ব্যবহার করতে পারবে?", a: "SSC ও HSC শিক্ষার্থীদের জন্য Prostuti তৈরি। আপনার ক্লাস ও বোর্ড অনুযায়ী শেখার কনটেন্ট সাজানো যাবে।" },
  { q: "ফ্রি প্ল্যানে কী কী আছে?", a: "দৈনিক স্টাডি মিশন, নির্বাচিত লেসন, সীমিত মক টেস্ট এবং প্রতিদিন ৫টি AI Tutor প্রশ্ন ফ্রিতে ব্যবহার করতে পারবেন।" },
  { q: "আমার পড়ার অগ্রগতি কি সংরক্ষিত থাকবে?", a: "এই ডেমোতে আপনার পছন্দ ও অগ্রগতি এই ডিভাইসের localStorage-এ থাকে। প্রোডাকশন সংস্করণে নিরাপদ অ্যাকাউন্ট সংযোগ করা হবে।" }
];

export const syllabusAnswers = [
  { match: ["ভেক্টর", "vector", "ডট প্রোডাক্ট"], text: "দুটি ভেক্টরের ডট প্রোডাক্ট হলো তাদের মানের গুণফল ও মধ্যবর্তী কোণের cosine-এর গুণফল: a · b = |a||b| cos θ। একই দিকে হলে θ = 0° এবং ডট প্রোডাক্ট সর্বোচ্চ হয়।", source: "পদার্থবিজ্ঞান · ভেক্টর · পাঠ ২" },
  { match: ["নিউটন", "বল", "force"], text: "নিউটনের দ্বিতীয় সূত্র অনুযায়ী, কোনো বস্তুর ভরবেগের পরিবর্তনের হার প্রযুক্ত বলের সমানুপাতিক। ধ্রুব ভরের ক্ষেত্রে **F = ma**।", source: "পদার্থবিজ্ঞান · নিউটনীয় বলবিদ্যা · পাঠ ১" },
  { match: ["রাসায়নিক বন্ধন", "bond"], text: "রাসায়নিক বন্ধন পরমাণু বা আয়নকে একসঙ্গে ধরে রাখে। আয়নিক বন্ধনে ইলেকট্রন আদান-প্রদান হয়, আর সমযোজী বন্ধনে ইলেকট্রন ভাগাভাগি হয়।", source: "রসায়ন · রাসায়নিক বন্ধন · পাঠ ১" }
];

export const initialMistakes = [
  { question: "একটি ভেক্টরের উপাংশ নির্ণয়ে কোন সূত্রটি ব্যবহার হবে?", subject: "পদার্থবিজ্ঞান", topic: "ভেক্টর", tag: "ধারণাগত ভুল", date: "আজ" },
  { question: "০.২৫ × ১৬ = ?", subject: "উচ্চতর গণিত", topic: "দশমিক", tag: "হিসাবের ভুল", date: "গতকাল" },
  { question: "সমযোজী বন্ধনে কী ভাগাভাগি হয়?", subject: "রসায়ন", topic: "রাসায়নিক বন্ধন", tag: "তাড়াহুড়োর ভুল", date: "২ দিন আগে" }
];

export const initialAdminStudents: AdminStudent[] = [
  { id: "student-1", name: "সাদিয়া রহমান", email: "sadia@example.com", plan: "Standard" },
  { id: "student-2", name: "আরিফ হাসান", email: "arif@example.com", plan: "Free" },
  { id: "student-3", name: "নুসরাত জাহান", email: "nusrat@example.com", plan: "Premium" }
];

export const initialQuestions: BankQuestion[] = [
  { id: "question-1", subject: "পদার্থবিজ্ঞান", prompt: "ডট প্রোডাক্টের সূত্র কী?", answer: "a · b = |a||b| cos θ" },
  { id: "question-2", subject: "রসায়ন", prompt: "আয়নিক বন্ধনে কী ঘটে?", answer: "ইলেকট্রন আদান-প্রদান হয়" }
];
