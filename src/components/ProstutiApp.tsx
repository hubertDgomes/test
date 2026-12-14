"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as XLSX from "@e965/xlsx";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { chapters, faqs, initialAdminStudents, initialMessages, initialMistakes, initialPosts, initialQuestions, initialTasks, subjects, syllabusAnswers } from "@/data/mockData";
import { useStoredState } from "@/lib/storage";
import type { AdminStudent, BankQuestion, CommunityPost, StudentProfile, StudyTask, TutorMessage } from "@/types";

const routes = [
  { href: "/dashboard", label: "ড্যাশবোর্ড", icon: "⌂" },
  { href: "/learn", label: "শিখি", icon: "▤" },
  { href: "/exams", label: "পরীক্ষা", icon: "◷" },
  { href: "/mistakes", label: "ভুলের খাতা", icon: "✎" },
  { href: "/tutor", label: "AI টিউটর", icon: "✦" },
  { href: "/community", label: "কমিউনিটি", icon: "◎" }
];

const plans = [
  { name: "Free", price: "৳০", english: "শুরু করার জন্য", features: ["দৈনিক স্টাডি মিশন", "নির্বাচিত লেসন", "প্রতিদিন ৫টি AI প্রশ্ন", "সপ্তাহে ২টি মক টেস্ট"] },
  { name: "Standard", price: "৳২৯৯", english: "নিয়মিত প্রস্তুতির জন্য", features: ["সব Free সুবিধা", "সম্পূর্ণ লেসন লাইব্রেরি", "প্রতিদিন ৩০টি AI প্রশ্ন", "আনলিমিটেড মক টেস্ট"] },
  { name: "Premium", price: "৳৫৯৯", english: "সম্পূর্ণ প্রস্তুতির জন্য", features: ["সব Standard সুবিধা", "ব্যক্তিগত অগ্রগতি রিপোর্ট", "অগ্রাধিকার সাপোর্ট", "পরীক্ষার বিশেষ সেট"] }
];

function routeTitle(path: string) {
  const match = routes.find((route) => path.startsWith(route.href));
  if (match) return match.label;
  const titles: Record<string, string> = {
    "/": "পড়াশোনায় প্রতিদিন এক ধাপ এগিয়ে",
    "/pricing": "আপনার প্রস্তুতির জন্য সঠিক প্ল্যান",
    "/about": "আমাদের সম্পর্কে",
    "/contact": "যোগাযোগ করুন",
    "/faq": "সাধারণ প্রশ্ন",
    "/legal/privacy": "গোপনীয়তা নীতি",
    "/legal/terms": "ব্যবহারের শর্তাবলি",
    "/login": "আবার পড়াশোনা শুরু হোক",
    "/onboarding": "আপনার শেখার পরিকল্পনা",
    "/plans": "আপনার প্ল্যান",
    "/profile": "প্রোফাইল সেটিংস",
    "/admin": "অ্যাডমিন কন্ট্রোল প্যানেল"
  };
  if (path.startsWith("/learn/")) return "অধ্যায়ের পাঠ";
  if (path.startsWith("/exams/results/")) return "পরীক্ষার ফলাফল";
  if (path.startsWith("/exams/") && path !== "/exams") return "মক টেস্ট";
  return titles[path] || "Prostuti";
}

function ProgressBar({ value, color = "bg-forest" }: { value: number; color?: string }) {
  return <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>;
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`surface rounded-2xl border border-slate-100 bg-white p-5 shadow-soft ${className}`}>{children}</section>;
}

export default function ProstutiApp() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [dark, setDark] = useStoredState("prostuti-dark", false);
  const [tasks, setTasks] = useStoredState<StudyTask[]>("prostuti-tasks", initialTasks);
  const [posts, setPosts] = useStoredState<CommunityPost[]>("prostuti-posts", initialPosts);
  const [messages, setMessages] = useStoredState<TutorMessage[]>("prostuti-chat", initialMessages);
  const [profile, setProfile] = useStoredState<StudentProfile>("prostuti-profile", { name: "সাদিয়া রহমান", email: "sadia@example.com", className: "HSC 2026", group: "বিজ্ঞান · ঢাকা বোর্ড", examDate: "2026-06-15", target: "GPA 5.00", dailyHours: "৪ ঘণ্টা" });
  const [plan, setPlan] = useStoredState("prostuti-plan", "Free");
  const [bookmarks, setBookmarks] = useStoredState<string[]>("prostuti-bookmarks", []);
  const [notes, setNotes] = useStoredState<Record<string, string>>("prostuti-notes", {});
  const [mistakes, setMistakes] = useStoredState("prostuti-mistakes", initialMistakes);
  const [quizChoice, setQuizChoice] = useState("");
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [adminTab, setAdminTab] = useState("Overview");
  const [adminStudents, setAdminStudents] = useStoredState<AdminStudent[]>("prostuti-admin-students", initialAdminStudents);
  const [questions, setQuestions] = useStoredState<BankQuestion[]>("prostuti-question-bank", initialQuestions);
  const [toast, setToast] = useState("");
  const title = routeTitle(pathname);
  const completed = tasks.filter((task) => task.done).length;
  const completion = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const todayDate = useMemo(() => new Intl.DateTimeFormat("bn-BD", { weekday: "long", day: "numeric", month: "long" }).format(new Date()), []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((error: unknown) => console.error("Service worker registration failed.", error));
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = (message: string) => setToast(message);

  const saveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setProfile({
      name: String(form.get("name") || profile.name),
      email: String(form.get("email") || profile.email),
      className: String(form.get("className") || profile.className),
      group: String(form.get("group") || profile.group),
      examDate: String(form.get("examDate") || profile.examDate),
      target: String(form.get("target") || profile.target),
      dailyHours: String(form.get("dailyHours") || profile.dailyHours)
    });
    notify("আপনার তথ্য সংরক্ষণ হয়েছে");
    if (pathname === "/login" || pathname === "/onboarding") router.push("/dashboard");
  };

  const addPost = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = String(form.get("post") || "").trim();
    if (text.length < 8) { notify("পোস্টটি একটু বিস্তারিত লিখুন (কমপক্ষে ৮ অক্ষর)"); return; }
    if (/(গাধা|হারামি|idiot|stupid)/i.test(text)) { notify("অনুগ্রহ করে সম্মানজনক ভাষা ব্যবহার করুন"); return; }
    setPosts([{ id: `post-${Date.now()}`, author: profile.name, initials: profile.name.slice(0, 1), time: "এখনই", text, likes: 0, comments: [], reported: false }, ...posts]);
    event.currentTarget.reset();
    notify("আপনার পোস্ট শেয়ার হয়েছে");
  };

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = String(form.get("message") || "").trim();
    if (!text) return;
    const approved = syllabusAnswers.find((answer) => answer.match.some((word) => text.toLowerCase().includes(word.toLowerCase())));
    const reply: TutorMessage = {
      id: `msg-${Date.now()}`,
      role: "tutor",
      text: approved?.text || "এই প্রশ্নের জন্য অনুমোদিত সিলেবাসে সরাসরি উত্তর খুঁজে পাইনি। এটি ডেমো AI fallback উত্তর—নির্ভুলতার জন্য আপনার পাঠ্যবই বা শিক্ষককে যাচাই করুন।",
      source: approved?.source,
      fallback: !approved
    };
    setMessages([...messages, { id: `msg-${Date.now()}-user`, role: "student", text }, reply]);
    event.currentTarget.reset();
  };

  const submitQuiz = () => {
    setQuizSubmitted(true);
    if (quizChoice !== "b") {
      setMistakes([{ question: "দুটি ভেক্টরের ডট প্রোডাক্টের সূত্র কী?", subject: "পদার্থবিজ্ঞান", topic: "ভেক্টর", tag: "ধারণাগত ভুল", date: "আজ" }, ...mistakes]);
    }
  };

  const toggleTask = (id: string) => setTasks(tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task));

  return (
    <div className="min-h-screen">
      <header className="surface sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-xl font-black text-white">প</span>
            <span className="text-xl font-extrabold tracking-tight text-ink dark:text-white">Prostuti<span className="text-forest">.</span></span>
          </Link>
          <nav className="hidden items-center gap-6 lg:flex">
            <Link href="/#features" className="nav-link text-sm font-medium text-slate-600">ফিচার</Link>
            <Link href="/pricing" className="nav-link text-sm font-medium text-slate-600">প্ল্যান</Link>
            <Link href="/about" className="nav-link text-sm font-medium text-slate-600">আমাদের কথা</Link>
            <Link href="/faq" className="nav-link text-sm font-medium text-slate-600">FAQ</Link>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setDark(!dark)} className="rounded-lg px-2 py-2 text-lg hover:bg-slate-100" aria-label="Toggle dark mode">{dark ? "☀️" : "🌙"}</button>
            <Link href="/dashboard" className="hidden rounded-xl bg-forest px-4 py-2.5 text-sm font-bold text-white transition hover:bg-ink sm:inline-flex">শুরু করুন <span className="ml-1">↗</span></Link>
            <Link href="/login" className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-ink sm:hidden">লগইন</Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-5 sm:px-6 lg:grid-cols-[220px_1fr] lg:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-5">
            <div className="rounded-2xl bg-forest p-4 text-white">
              <p className="text-xs text-white/75">শুভ সকাল,</p><p className="mt-1 font-bold">{profile.name.split(" ")[0]} 👋</p>
              <div className="mt-3 flex items-center justify-between text-xs"><span>আজকের লক্ষ্য</span><span>{completion}%</span></div>
              <div className="mt-2 h-1.5 rounded-full bg-white/25"><div className="h-full rounded-full bg-gold" style={{ width: `${completion}%` }} /></div>
            </div>
            <nav className="space-y-1">
              {routes.map((route) => <Link key={route.href} href={route.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${pathname.startsWith(route.href) ? "bg-mint text-forest dark:bg-[#1d3129]" : "nav-link text-slate-600 hover:bg-slate-100"}`}><span className="w-5 text-center text-lg">{route.icon}</span>{route.label}</Link>)}
            </nav>
            <Link href="/plans" className="block rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:bg-[#302b1d]"><span className="text-xs font-bold uppercase tracking-wider text-amber-700">আপনার প্ল্যান</span><p className="mt-1 font-bold text-ink dark:text-white">{plan} প্ল্যান</p><p className="mt-1 text-xs text-slate-500">আরও শিখতে আপগ্রেড করুন →</p></Link>
            <Link href="/admin" className="block px-3 text-xs text-slate-400 hover:text-forest">অ্যাডমিন ভিউ ↗</Link>
          </div>
        </aside>

        <main className="min-w-0">
          {pathname === "/" ? <Landing onNotify={notify} />
            : pathname === "/dashboard" ? <Dashboard title={title} today={todayDate} tasks={tasks} setTasks={setTasks} toggleTask={toggleTask} completion={completion} onReschedule={(id) => { setTasks(tasks.map((task) => task.id === id ? { ...task, time: "আগামীকাল সকাল ৯:০০" } : task)); notify("কাজটি আগামীকালের জন্য রাখা হয়েছে"); }} onNotify={notify} />
            : pathname === "/learn" ? <Learn bookmarks={bookmarks} setBookmarks={setBookmarks} />
            : pathname.startsWith("/learn/") ? <ChapterPage pathname={pathname} bookmarks={bookmarks} setBookmarks={setBookmarks} notes={notes} setNotes={setNotes} onNotify={notify} />
            : pathname === "/exams" ? <Exams onNotify={notify} />
            : pathname.startsWith("/exams/results/") ? <Results />
            : pathname.startsWith("/exams/") ? <Quiz choice={quizChoice} setChoice={setQuizChoice} submitted={quizSubmitted} submit={submitQuiz} />
            : pathname === "/mistakes" ? <Mistakes mistakes={mistakes} onRevision={() => notify("দ্রুত রিভিশন মোড চালু হয়েছে")} />
            : pathname === "/tutor" ? <Tutor messages={messages} onSubmit={sendMessage} />
            : pathname === "/community" ? <Community posts={posts} onSubmit={addPost} setPosts={setPosts} onNotify={notify} />
            : pathname === "/plans" || pathname === "/pricing" ? <Pricing current={plan} setPlan={setPlan} onNotify={notify} />
            : pathname === "/profile" || pathname === "/onboarding" || pathname === "/login" ? <ProfilePage pathname={pathname} profile={profile} saveProfile={saveProfile} onLogin={() => router.push("/dashboard")} onNotify={notify} />
            : pathname === "/admin" ? <Admin tab={adminTab} setTab={setAdminTab} posts={posts} setPosts={setPosts} students={adminStudents} setStudents={setAdminStudents} questions={questions} setQuestions={setQuestions} onNotify={notify} />
            : pathname === "/contact" ? <Contact onNotify={notify} />
            : pathname === "/faq" ? <FAQ />
            : pathname === "/about" ? <About />
            : pathname.startsWith("/legal/") ? <Legal pathname={pathname} />
            : <Dashboard title={title} today={todayDate} tasks={tasks} setTasks={setTasks} toggleTask={toggleTask} completion={completion} onReschedule={() => notify("কাজটি রিশিডিউল হয়েছে")} onNotify={notify} />}
          <footer className="mt-12 border-t border-slate-200 py-6 text-center text-xs text-slate-400"><p>© ২০২6 Prostuti · শেখো নিজের গতিতে, এগিয়ে যাও আত্মবিশ্বাসে</p><div className="mt-2 flex justify-center gap-4"><Link href="/legal/privacy">গোপনীয়তা</Link><Link href="/legal/terms">শর্তাবলি</Link><Link href="/contact">যোগাযোগ</Link></div></footer>
        </main>
      </div>
      <nav className="surface fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white px-1 pb-[env(safe-area-inset-bottom)] pt-2 lg:hidden">
        {routes.slice(0, 5).map((route) => <Link key={route.href} href={route.href} className={`flex flex-col items-center gap-1 pb-2 text-[10px] ${pathname.startsWith(route.href) ? "font-bold text-forest" : "text-slate-500"}`}><span className="text-lg">{route.icon}</span>{route.label}</Link>)}
      </nav>
      {toast && <div role="status" className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white shadow-xl lg:bottom-6">{toast}</div>}
    </div>
  );
}

function PageHeading({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: string }) {
  return <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.18em] text-forest">{eyebrow || "PROSTUTI · শেখার সঙ্গী"}</p><h1 className="mt-2 text-2xl font-extrabold tracking-tight text-black dark:text-white sm:text-3xl">{title}</h1>{description && <p className="muted mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>}</div>;
}

function Landing({ onNotify }: { onNotify: (message: string) => void }) {
  return <div className="space-y-10">
    <section className="relative overflow-hidden rounded-[2rem] bg-[#eaf6ef] px-6 py-10 sm:px-10 sm:py-16 dark:bg-[#1d3129]">
      <div className="relative z-10 max-w-2xl">
        <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-forest shadow-sm">বাংলায় শেখো · নিজের গতিতে</span>
        <h1 className="mt-6 text-4xl font-black leading-[1.2] tracking-tight text-black dark:text-white sm:text-6xl">আজকের প্রস্তুতি,<br /><span className="text-forest">আগামীর আত্মবিশ্বাস।</span></h1>
        <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 dark:text-slate-300">পড়াশোনার পরিকল্পনা, সহজ পাঠ আর নিয়মিত মক টেস্ট—সবকিছু এক জায়গায়। তোমার লক্ষ্যে পৌঁছানোর পথ হোক আরও গুছানো।</p>
        <div className="mt-7 flex flex-wrap gap-3"><Link href="/onboarding" className="rounded-xl bg-forest px-5 py-3 font-bold text-white shadow-lg shadow-forest/20 hover:bg-ink">বিনামূল্যে শুরু করো →</Link><Link href="/learn" className="rounded-xl border border-forest/20 bg-white px-5 py-3 font-bold text-forest">লেসন দেখো</Link></div>
        <p className="mt-5 text-xs text-slate-500">✓ কোনো কার্ড লাগবে না &nbsp; ✓ নিজের গতিতে শেখো</p>
      </div>
      <div className="absolute -right-12 -top-10 hidden h-96 w-96 rounded-full bg-[#d2eadb] sm:block dark:bg-[#274438]" />
      <div className="absolute right-8 top-16 hidden w-64 rotate-3 rounded-2xl border border-white/80 bg-white p-5 shadow-soft sm:block dark:bg-[#182722]">
        <div className="flex items-center justify-between"><span className="text-sm font-bold">আজকের অগ্রগতি</span><span className="text-2xl">🌱</span></div><p className="mt-5 text-3xl font-black text-forest">৭৫%</p><div className="mt-3"><ProgressBar value={75} /></div><p className="mt-3 text-xs text-slate-500">৪টির মধ্যে ৩টি কাজ শেষ</p>
        <div className="mt-5 rounded-xl bg-mint p-3 text-xs text-ink dark:bg-[#1d3129]">🔥 ৭ দিনের স্ট্রিক চলছে!</div>
      </div>
    </section>
    <section id="features"><div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-forest">শিখতে যা যা দরকার</p><h2 className="mt-2 text-2xl font-extrabold">তোমার প্রস্তুতি, এক প্ল্যাটফর্মে</h2></div><Link href="/learn" className="hidden text-sm font-bold text-forest sm:block">সব ফিচার দেখো →</Link></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[
      ["✦", "ব্যক্তিগত স্টাডি প্ল্যান", "প্রতিদিনের লক্ষ্য আর সময়সূচি—তোমার রুটিন অনুযায়ী।", "bg-amber-50"],
      ["▤", "সহজ লেসন ও One Shot", "অধ্যায়ভিত্তিক পাঠ, উদাহরণ আর দ্রুত রিভিশন।", "bg-sky-50"],
      ["◷", "পরীক্ষার প্রস্তুতি", "সময় ধরে MCQ দাও, ভুল বুঝে নাও, আবার চেষ্টা করো।", "bg-violet-50"],
      ["✎", "ভুলের খাতা", "কোন বিষয়ে ভুল হচ্ছে বুঝে নিয়ে দুর্বলতা কাটিয়ে ওঠো।", "bg-rose-50"],
      ["✧", "AI Tutor", "অনুমোদিত কনটেন্টে উত্তর খোঁজো, উৎসসহ জানো।", "bg-emerald-50"],
      ["◎", "শেখার কমিউনিটি", "অগ্রগতি ভাগ করো, সহপাঠীদের উৎসাহ দাও।", "bg-orange-50"]
    ].map(([icon, name, desc, bg]) => <Card key={name}><span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${bg} text-xl text-forest`}>{icon}</span><h3 className="mt-4 font-extrabold">{name}</h3><p className="muted mt-2 text-sm leading-6 text-slate-500">{desc}</p></Card>)}</div></section>
    <section className="grid gap-5 rounded-3xl bg-ink p-6 text-white sm:grid-cols-[1fr_auto] sm:items-center sm:p-9"><div><p className="text-sm font-bold text-[#9bd2ae]">তোমার লক্ষ্য থেকেই শুরু</p><h2 className="mt-2 text-2xl font-extrabold">আজই শুরু করো, নিজের গতিতে এগিয়ে চলো।</h2></div><Link href="/onboarding" className="w-fit rounded-xl bg-gold px-5 py-3 font-extrabold text-ink">আমার প্ল্যান তৈরি করো →</Link></section>
    <section className="rounded-2xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">Demo prototype: তথ্য এই ডিভাইসেই সংরক্ষিত। <button onClick={() => onNotify("ডেমোতে কোনো পেমেন্ট নেওয়া হয় না")} className="font-bold text-forest">পেমেন্ট চালু নয়</button></section>
  </div>;
}

function Dashboard({ title, today, tasks, setTasks, toggleTask, completion, onReschedule, onNotify }: { title: string; today: string; tasks: StudyTask[]; setTasks: (value: StudyTask[]) => void; toggleTask: (id: string) => void; completion: number; onReschedule: (id: string) => void; onNotify: (message: string) => void }) {
  const [newTask, setNewTask] = useState("");
  const [editingSchedule, setEditingSchedule] = useState(false);
  const addTask = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!newTask.trim()) return; setTasks([...tasks, { id: `task-${Date.now()}`, title: newTask.trim(), subject: "নিজের কাজ", time: "নতুন সময়", done: false }]); onNotify("নতুন কাজ যোগ হয়েছে"); setNewTask(""); };
  return <div><PageHeading title={title} description={`${today} · তোমার ছোট ছোট অগ্রগতিই বড় সাফল্য তৈরি করে।`} />
    <div className="grid gap-4 sm:grid-cols-3"><Card className="bg-forest text-white"><p className="text-sm text-white/75">আজকের পড়া</p><p className="mt-2 text-3xl font-black">{completion}%</p><div className="mt-3 h-2 rounded-full bg-white/20"><div className="h-full rounded-full bg-gold" style={{ width: `${completion}%` }} /></div><p className="mt-2 text-xs text-white/75">{tasks.filter((task) => task.done).length}/{tasks.length} কাজ সম্পন্ন</p></Card><StatCard icon="🔥" value="৭ দিন" label="চলমান স্ট্রিক" /><StatCard icon="⏱" value="২ঘ ২০মি" label="এই সপ্তাহে পড়া" /></div>
    <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_.7fr]"><Card><div className="flex items-start justify-between"><div><h2 className="font-extrabold">আজকের Study Mission</h2><p className="mt-1 text-xs text-slate-500">লক্ষ্য পূরণে আরেকটু এগিয়ে যাও</p></div><span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">{completion}%</span></div><div className="mt-4 space-y-3">{tasks.map((task) => <div key={task.id} className="divider flex items-center gap-3 border-b border-slate-100 py-3 last:border-0"><input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} className="h-5 w-5 accent-forest" /><div className="min-w-0 flex-1"><p className={`text-sm font-semibold ${task.done ? "text-slate-400 line-through" : ""}`}>{task.title}</p><p className="mt-1 text-xs text-slate-400">{task.subject} · {task.time}</p></div>{!task.done && <button onClick={() => onReschedule(task.id)} className="rounded-lg px-2 py-1 text-xs font-bold text-forest hover:bg-mint">পরে করব</button>}</div>)}</div><form onSubmit={addTask} className="mt-3 flex gap-2"><input value={newTask} onChange={(event) => setNewTask(event.target.value)} placeholder="নতুন পড়ার কাজ যোগ করুন" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm" /><button className="rounded-xl bg-forest px-4 py-2 text-sm font-bold text-white">যোগ</button></form></Card>
    <Card><div className="flex items-center justify-between"><h2 className="font-extrabold">পড়ার সময়সূচি</h2><button onClick={() => setEditingSchedule(!editingSchedule)} className="text-xs font-bold text-forest">{editingSchedule ? "সম্পন্ন" : "সম্পাদনা"}</button></div><div className="mt-4 space-y-4">{tasks.map((task, i) => <div key={task.id} className="flex gap-3"><div className="w-28 shrink-0 pt-0.5">{editingSchedule ? <select aria-label={`${task.title} সময়`} value={task.time} onChange={(event) => setTasks(tasks.map((item) => item.id === task.id ? { ...item, time: event.target.value } : item))} className="max-w-full rounded-lg border border-slate-200 px-1 py-1 text-[10px]"><option>{task.time}</option><option>সকাল ৯:০০</option><option>দুপুর ১২:০০</option><option>বিকাল ৪:০০</option><option>রাত ৮:০০</option><option>আগামীকাল সকাল ৯:০০</option></select> : <span className="text-xs font-bold text-slate-400">{task.time}</span>}</div><div className="relative border-l-2 border-forest/20 pb-2 pl-4"><span className={`absolute -left-[5px] top-1 h-2 w-2 rounded-full ${i === 0 ? "bg-forest" : "bg-slate-300"}`} /><p className="text-sm font-bold">{task.title}</p><p className="text-xs text-slate-400">{task.subject}</p></div></div>)}</div><div className="mt-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-[#302b1d]">🔔 পরের রিমাইন্ডার বিকাল ৪টায়</div></Card></div>
    <div className="mt-5"><div className="mb-3 flex items-end justify-between"><div><h2 className="font-extrabold">বিষয় অনুযায়ী অগ্রগতি</h2><p className="mt-1 text-xs text-slate-500">তোমার শেখার যাত্রা দেখো</p></div><Link href="/learn" className="text-xs font-bold text-forest">সব বিষয় →</Link></div><div className="grid gap-3 sm:grid-cols-2">{subjects.map((subject) => <Card key={subject.english} className="p-4"><div className="flex items-center gap-3"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${subject.color}`}>{subject.icon}</span><div className="flex-1"><div className="flex justify-between"><p className="text-sm font-bold">{subject.name}</p><p className="text-xs font-bold text-forest">{subject.progress}%</p></div><p className="mt-0.5 text-xs text-slate-400">{subject.english}</p><div className="mt-2"><ProgressBar value={subject.progress} /></div></div></div></Card>)}</div></div>
    <div className="mt-5"><Card><div className="flex items-center justify-between"><div><h2 className="font-extrabold">বিষয় → অধ্যায় → টপিক</h2><p className="mt-1 text-xs text-slate-500">যেখান থেকে পড়া শুরু করতে চাও</p></div><Link href="/learn" className="text-xs font-bold text-forest">সব দেখো →</Link></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{chapters.slice(0, 2).map((chapter) => <Link href={`/learn/${chapter.subject === "রসায়ন" ? "chemistry" : chapter.subject === "উচ্চতর গণিত" ? "math" : chapter.subject === "জীববিজ্ঞান" ? "biology" : "physics"}/${encodeURIComponent(chapter.title.toLowerCase().replaceAll(" ", "-"))}`} key={chapter.title} className="rounded-xl bg-paper p-4 hover:bg-mint dark:bg-[#1d3129]"><p className="text-xs font-semibold text-forest">{chapter.subject}</p><p className="mt-1 font-bold">{chapter.title}</p><div className="mt-3 flex items-center gap-2"><div className="flex-1"><ProgressBar value={chapter.progress} /></div><span className="text-xs text-slate-500">{chapter.progress}%</span></div></Link>)}</div></Card></div>
  </div>;
}

function StatCard({ icon, value, label }: { icon: string; value: string; label: string }) {
  return <Card className="flex items-center gap-4"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-2xl">{icon}</span><div><p className="text-xl font-black">{value}</p><p className="text-xs text-slate-500">{label}</p></div></Card>;
}

function Learn({ bookmarks, setBookmarks }: { bookmarks: string[]; setBookmarks: (value: string[]) => void }) {
  return <div><PageHeading title="শেখার লাইব্রেরি" description="বিষয় বেছে নাও, অধ্যায় ধরে এগিয়ে চলো। প্রতিটি পাঠ তোমার সিলেবাস অনুযায়ী সাজানো।" />
    <div className="mb-5 flex gap-2 overflow-auto pb-1">{["সব বিষয়", "পদার্থবিজ্ঞান", "রসায়ন", "উচ্চতর গণিত", "জীববিজ্ঞান"].map((item, index) => <button key={item} className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold ${index === 0 ? "bg-forest text-white" : "border border-slate-200 text-slate-600"}`}>{item}</button>)}</div>
    <div className="grid gap-4 sm:grid-cols-2">{subjects.map((subject) => <Card key={subject.english}><div className="flex items-center gap-3"><span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl ${subject.color}`}>{subject.icon}</span><div className="flex-1"><p className="font-extrabold">{subject.name}</p><p className="text-xs text-slate-500">{subject.english} · {chapters.filter((chapter) => chapter.subject === subject.name).length || 4} অধ্যায়</p></div><span className="text-xs font-bold text-forest">{subject.progress}%</span></div><div className="mt-4 space-y-2">{chapters.filter((chapter) => chapter.subject === subject.name).map((chapter) => <ChapterRow key={chapter.title} chapter={chapter} bookmarks={bookmarks} setBookmarks={setBookmarks} />)}{!chapters.some((chapter) => chapter.subject === subject.name) && <Link href="/learn/biology/cell" className="block rounded-xl bg-paper p-3 text-sm font-semibold dark:bg-[#1d3129]">কোষ ও এর গঠন <span className="float-right text-forest">শুরু করুন →</span></Link>}</div></Card>)}</div>
    <Card className="mt-5"><div className="flex items-center justify-between"><div><h2 className="font-extrabold">শুনে শিখি</h2><p className="mt-1 text-xs text-slate-500">অধ্যায়ভিত্তিক অডিও রিভিশন</p></div><span className="text-2xl">🎧</span></div><div className="mt-4 flex items-center gap-3 rounded-xl bg-mint p-4 dark:bg-[#1d3129]"><button className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-white" aria-label="Play audio">▶</button><div className="flex-1"><p className="text-sm font-bold">ভেক্টর: দ্রুত রিভিশন</p><div className="mt-2"><ProgressBar value={35} /></div></div><span className="text-xs text-slate-500">০২:১৪ / ০৬:২০</span></div></Card>
  </div>;
}

function ChapterRow({ chapter, bookmarks, setBookmarks }: { chapter: (typeof chapters)[number]; bookmarks: string[]; setBookmarks: (value: string[]) => void }) {
  const id = chapter.title;
  const subjectSlug = chapter.subject === "রসায়ন" ? "chemistry" : chapter.subject === "উচ্চতর গণিত" ? "math" : chapter.subject === "জীববিজ্ঞান" ? "biology" : "physics";
  const href = `/learn/${subjectSlug}/${encodeURIComponent(id.toLowerCase().replaceAll(" ", "-"))}`;
  return <div className="flex items-center gap-3 rounded-xl bg-paper p-3 dark:bg-[#1d3129]"><Link href={href} className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{chapter.title}</p><p className="mt-1 text-xs text-slate-500">{chapter.lessons}টি পাঠ · {chapter.progress ? `${chapter.progress}% সম্পন্ন` : "প্রায় ২০ মিনিট"}</p></Link><button onClick={() => setBookmarks(bookmarks.includes(id) ? bookmarks.filter((item) => item !== id) : [...bookmarks, id])} className="p-2 text-lg text-forest" aria-label="Bookmark chapter">{bookmarks.includes(id) ? "🔖" : "♧"}</button><Link href={href} className="text-xs font-bold text-forest">পড়ি →</Link></div>;
}

function ChapterPage({ pathname, bookmarks, setBookmarks, notes, setNotes, onNotify }: { pathname: string; bookmarks: string[]; setBookmarks: (value: string[]) => void; notes: Record<string, string>; setNotes: (value: Record<string, string>) => void; onNotify: (message: string) => void }) {
  const key = decodeURIComponent(pathname.split("/").pop() || "vector");
  const title = key.includes("vector") ? "ভেক্টর" : key.replaceAll("-", " ");
  const saved = bookmarks.includes(key);
  return <div><Link href="/learn" className="mb-4 inline-block text-sm font-semibold text-forest">← লাইব্রেরিতে ফিরুন</Link><PageHeading eyebrow="পদার্থবিজ্ঞান · অধ্যায় ১" title={title} description="মৌলিক ধারণা বুঝে নাও, উদাহরণে অনুশীলন করো, তারপর নিজের জ্ঞান যাচাই করো।" />
    <div className="grid gap-5 lg:grid-cols-[1fr_280px]"><div className="space-y-4"><Card><div className="flex items-start justify-between"><div><span className="rounded-full bg-mint px-2.5 py-1 text-xs font-bold text-forest">পাঠ ১ · ৮ মিনিট</span><h2 className="mt-4 text-xl font-extrabold">ভেক্টর কী?</h2></div><button onClick={() => { setBookmarks(saved ? bookmarks.filter((item) => item !== key) : [...bookmarks, key]); onNotify(saved ? "বুকমার্ক সরানো হয়েছে" : "অধ্যায়টি বুকমার্ক হয়েছে"); }} className="text-xl">{saved ? "🔖" : "♧"}</button></div><p className="mt-4 leading-8 text-slate-600 dark:text-slate-300">যে ভৌত রাশির মান ও দিক উভয়ই আছে তাকে <strong>ভেক্টর রাশি</strong> বলে। সরণ, বেগ, ত্বরণ ও বল ভেক্টর রাশির উদাহরণ। ভেক্টরকে সাধারণত একটি তীরচিহ্ন দিয়ে প্রকাশ করা হয়—তীরের দৈর্ঘ্য মান এবং দিকটি ভেক্টরের দিক নির্দেশ করে।</p><div className="mt-4 rounded-xl bg-mint p-4 dark:bg-[#1d3129]"><p className="font-bold text-forest">মনে রাখো</p><p className="mt-1 text-sm leading-6">দূরত্ব একটি স্কেলার রাশি, কিন্তু সরণ একটি ভেক্টর রাশি। কারণ সরণের ক্ষেত্রে দিকও গুরুত্বপূর্ণ।</p></div></Card><Card><h2 className="font-extrabold">Worked Example</h2><p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">একটি বস্তু ৩ মিটার পূর্বে এবং ৪ মিটার উত্তরে গেল। সরণের মান কত?<br /><strong>সমাধান:</strong> পিথাগোরাসের সূত্রে, সরণ = √(৩² + ৪²) = <strong>৫ মিটার</strong>।</p></Card><Card><h2 className="font-extrabold">নিজের নোট</h2><textarea value={notes[key] || ""} onChange={(event) => setNotes({ ...notes, [key]: event.target.value })} placeholder="এই অধ্যায় নিয়ে নিজের নোট লিখুন..." className="mt-3 min-h-28 w-full rounded-xl border border-slate-200 p-3 text-sm" /><p className="mt-2 text-xs text-slate-400">নোট স্বয়ংক্রিয়ভাবে এই ডিভাইসে সংরক্ষিত হয়</p></Card></div>
    <div className="space-y-4"><Card><p className="font-extrabold">অধ্যায়ের অগ্রগতি</p><p className="mt-4 text-3xl font-black text-forest">৩৮%</p><div className="mt-2"><ProgressBar value={38} /></div><p className="mt-2 text-xs text-slate-500">৮টির মধ্যে ৩টি পাঠ সম্পন্ন</p><button onClick={() => onNotify("পরের পাঠ শুরু হচ্ছে")} className="mt-4 w-full rounded-xl bg-forest py-3 text-sm font-bold text-white">পরের পাঠ →</button></Card><Card><p className="font-extrabold">One Shot Summary</p><p className="mt-2 text-sm leading-6 text-slate-500">ভেক্টর = মান + দিক<br />স্কেলার = শুধু মান<br />সমান ভেক্টরের মান ও দিক সমান</p><button onClick={() => onNotify("অধ্যায়ের অডিও চালু হয়েছে")} className="mt-4 w-full rounded-xl border border-slate-200 py-2.5 text-sm font-bold">▶ অডিও শুনুন</button></Card><Card><p className="font-extrabold">অধ্যায়ের বিষয়বস্তু</p>{["ভেক্টরের পরিচয়", "ভেক্টরের যোগ", "উপাংশে বিভাজন", "ডট প্রোডাক্ট"].map((item, index) => <p key={item} className="divider border-b border-slate-100 py-3 text-xs"><span className="mr-2 text-forest">{index < 2 ? "✓" : "○"}</span>{item}</p>)}</Card></div></div>
  </div>;
}

function Exams({ onNotify }: { onNotify: (message: string) => void }) {
  const [subject, setSubject] = useState("সব বিষয়");
  return <div><PageHeading title="পরীক্ষা ও অনুশীলন" description="ছোট ছোট টেস্টে নিজের প্রস্তুতি যাচাই করো। উত্তর ও ব্যাখ্যা পরীক্ষার শেষে দেখানো হবে।" />
    <div className="grid gap-4 sm:grid-cols-3"><StatCard icon="📝" value="২ / ৩" label="আজকের টেস্ট বাকি" /><StatCard icon="🎯" value="৮২%" label="গড় স্কোর" /><StatCard icon="🏆" value="১২টি" label="সম্পন্ন পরীক্ষা" /></div>
    <Card className="mt-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-extrabold">টেস্ট খুঁজুন</h2><p className="mt-1 text-xs text-slate-500">বিষয় ও কঠিনতার স্তর বেছে নাও</p></div><div className="flex gap-2"><select value={subject} onChange={(event) => setSubject(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm"><option>সব বিষয়</option>{subjects.map((item) => <option key={item.english}>{item.name}</option>)}</select><select className="rounded-xl border border-slate-200 px-3 py-2 text-sm"><option>সব স্তর</option><option>সহজ</option><option>মাঝারি</option><option>কঠিন</option></select></div></div></Card>
    <div className="mt-5 grid gap-4 sm:grid-cols-2">{[
      ["পদার্থবিজ্ঞান", "ভেক্টর · অধ্যায়ভিত্তিক MCQ", "১৫টি প্রশ্ন · ২০ মিনিট", "মাঝারি", "physics-vector"],
      ["রসায়ন", "রাসায়নিক বন্ধন · Quick Test", "১০টি প্রশ্ন · ১৫ মিনিট", "সহজ", "chemistry-bond"],
      ["উচ্চতর গণিত", "ত্রিকোণমিতি · মডেল টেস্ট", "২৫টি প্রশ্ন · ৩০ মিনিট", "কঠিন", "math-trig"],
      ["জীববিজ্ঞান", "কোষ ও এর গঠন · MCQ", "১২টি প্রশ্ন · ১৮ মিনিট", "মাঝারি", "biology-cell"]
    ].filter((item) => subject === "সব বিষয়" || item[0] === subject).map((exam) => <Card key={exam[4]}><div className="flex items-center justify-between"><span className="rounded-full bg-mint px-2.5 py-1 text-xs font-bold text-forest">{exam[0]}</span><span className="text-xs text-slate-400">{exam[3]}</span></div><h3 className="mt-4 font-extrabold">{exam[1]}</h3><p className="mt-1 text-xs text-slate-500">{exam[2]}</p><div className="mt-4 flex gap-2"><Link href={`/exams/${exam[4]}`} className="flex-1 rounded-xl bg-forest py-2.5 text-center text-sm font-bold text-white">পরীক্ষা শুরু করুন →</Link><button onClick={() => onNotify("পরীক্ষাটি বুকমার্ক হয়েছে")} className="rounded-xl border border-slate-200 px-3">♧</button></div></Card>)}</div>
    <Card className="mt-5"><h2 className="font-extrabold">সাম্প্রতিক ফলাফল</h2><div className="mt-3 space-y-3">{[["ভেক্টর · অধ্যায়ভিত্তিক MCQ", "৮৫%", "আজ"], ["কোষ ও এর গঠন · MCQ", "৭২%", "গতকাল"]].map((item) => <Link href="/exams/results/attempt-demo" key={item[0]} className="divider flex items-center justify-between border-b border-slate-100 py-3 last:border-0"><div><p className="text-sm font-semibold">{item[0]}</p><p className="text-xs text-slate-400">{item[2]} · ফলাফল দেখুন</p></div><span className="font-extrabold text-forest">{item[1]} →</span></Link>)}</div></Card>
  </div>;
}

function Quiz({ choice, setChoice, submitted, submit }: { choice: string; setChoice: (value: string) => void; submitted: boolean; submit: () => void }) {
  const [seconds, setSeconds] = useState(600);
  useEffect(() => { if (submitted) return; const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000); return () => window.clearInterval(timer); }, [submitted]);
  return <div><Link href="/exams" className="mb-4 inline-block text-sm font-semibold text-forest">← পরীক্ষা তালিকায় ফিরুন</Link><div className="mb-4 flex items-center justify-between rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-[#302b1d]"><span>● সংযোগ ঠিক আছে · উত্তর স্বয়ংক্রিয়ভাবে সংরক্ষিত</span><span className="font-bold">⏱ {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span></div>
    <Card><div className="flex items-center justify-between"><span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">প্রশ্ন ১ / ১০ · পদার্থবিজ্ঞান</span><span className="text-xs text-slate-500">দৈনিক ২/৩ টেস্ট</span></div><div className="mt-4"><ProgressBar value={10} /></div><h1 className="mt-6 text-xl font-extrabold text-black dark:text-white">দুটি ভেক্টর a ও b-এর মধ্যবর্তী কোণ θ হলে, তাদের ডট প্রোডাক্ট কোনটি?</h1><div className="mt-5 space-y-3">{[["a", "|a| + |b|"], ["b", "|a||b| cos θ"], ["c", "|a||b| sin θ"], ["d", "a × b"]].map(([key, text]) => <button key={key} disabled={submitted} onClick={() => setChoice(key)} className={`w-full rounded-xl border p-4 text-left text-sm font-semibold transition ${choice === key ? "border-forest bg-mint text-forest dark:bg-[#1d3129]" : "border-slate-200 hover:border-forest/50"} ${submitted && key === "b" ? "border-emerald-500 bg-emerald-50" : ""}`}><span className="mr-3 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-xs">{key.toUpperCase()}</span>{text}</button>)}</div>{submitted && <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm dark:bg-[#1d3129]"><p className="font-bold text-emerald-700">সঠিক উত্তর: |a||b| cos θ</p><p className="mt-1 text-slate-600 dark:text-slate-300">ডট প্রোডাক্টের সংজ্ঞা অনুযায়ী ভেক্টর দুটির মানের গুণফল এবং তাদের মধ্যবর্তী কোণের cosine-এর গুণফল নেওয়া হয়।</p></div>}<div className="mt-6 flex justify-between"><Link href="/exams" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold">পরীক্ষা ছাড়ুন</Link>{!submitted ? <button onClick={submit} disabled={!choice} className="rounded-xl bg-forest px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40">উত্তর জমা দিন</button> : <Link href="/exams/results/attempt-demo" className="rounded-xl bg-forest px-5 py-2.5 text-sm font-bold text-white">ফলাফল দেখুন →</Link>}</div></Card>
  </div>;
}

function Results() {
  return <div><PageHeading title="তোমার পরীক্ষার ফলাফল" description="ভুলগুলো বুঝে নাও—এটাই পরেরবার আরও ভালো করার প্রথম ধাপ।" /><Card className="text-center"><div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full border-[10px] border-forest/15 border-t-forest text-3xl font-black text-forest">৮৫%</div><h2 className="mt-4 text-xl font-extrabold">দারুণ চেষ্টা! 👏</h2><p className="mt-1 text-sm text-slate-500">ভেক্টর · অধ্যায়ভিত্তিক MCQ · ১২ মিনিট ৪২ সেকেন্ড</p><div className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-3"><div className="rounded-xl bg-emerald-50 p-3"><p className="text-xl font-black text-emerald-700">৮</p><p className="text-xs">সঠিক</p></div><div className="rounded-xl bg-rose-50 p-3"><p className="text-xl font-black text-rose-700">২</p><p className="text-xs">ভুল</p></div><div className="rounded-xl bg-slate-100 p-3"><p className="text-xl font-black">১০</p><p className="text-xs">মোট প্রশ্ন</p></div></div><div className="mt-5 flex justify-center gap-2"><Link href="/mistakes" className="rounded-xl bg-forest px-4 py-2.5 text-sm font-bold text-white">ভুলগুলো রিভিশন করুন</Link><Link href="/exams" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold">আরেকটি টেস্ট</Link></div></Card><Card className="mt-5"><h2 className="font-extrabold">উত্তর পর্যালোচনা</h2>{["১. ডট প্রোডাক্টের সূত্র কী?", "২. ভেক্টরের উপাংশ কীভাবে বের করি?", "৩. সমান ভেক্টরের শর্ত কী?"].map((item, i) => <div key={item} className="divider flex items-center justify-between border-b border-slate-100 py-4"><div><p className="text-sm font-semibold">{item}</p><p className="mt-1 text-xs text-slate-500">সঠিক উত্তর ও ব্যাখ্যা দেখুন</p></div><span className={i === 0 ? "text-emerald-600" : "text-rose-500"}>{i === 0 ? "✓ সঠিক" : "× ভুল"}</span></div>)}</Card></div>;
}

function Mistakes({ mistakes, onRevision }: { mistakes: typeof initialMistakes; onRevision: () => void }) {
  return <div><PageHeading title="ভুলের খাতা" description="ভুল মানেই শেখার সুযোগ। কোন ধরনের ভুল হচ্ছে বুঝে নিয়ে দুর্বল টপিকগুলো আবার দেখে নাও।" />
    <div className="grid gap-4 sm:grid-cols-3"><StatCard icon="✎" value={`${mistakes.length}টি`} label="রিভিশনের অপেক্ষায়" /><StatCard icon="🎯" value="৩টি" label="দুর্বল টপিক" /><StatCard icon="📈" value="+১২%" label="এই সপ্তাহে উন্নতি" /></div>
    <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]"><Card><div className="flex items-center justify-between"><h2 className="font-extrabold">সাম্প্রতিক ভুল</h2><button onClick={onRevision} className="rounded-xl bg-forest px-3 py-2 text-xs font-bold text-white">⚡ দ্রুত রিভিশন</button></div><div className="mt-3 space-y-3">{mistakes.map((item, i) => <div key={`${item.question}-${i}`} className="divider rounded-xl border-b border-slate-100 py-4 last:border-0"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">{item.tag}</span><span className="text-xs text-slate-400">{item.subject} · {item.topic} · {item.date}</span></div><p className="mt-2 text-sm font-semibold">{item.question}</p><button className="mt-2 text-xs font-bold text-forest">ব্যাখ্যা দেখুন →</button></div>)}</div></Card><Card><h2 className="font-extrabold">দুর্বল টপিক</h2><p className="mt-1 text-xs text-slate-500">আরেকটু অনুশীলন দরকার</p>{[["ভেক্টর", 42], ["রাসায়নিক বন্ধন", 58], ["দশমিক", 67]].map(([label, value]) => <div key={label} className="mt-5"><div className="mb-2 flex justify-between text-xs"><span className="font-bold">{label}</span><span className="text-slate-400">{value}%</span></div><ProgressBar value={Number(value)} color="bg-rose-400" /></div>)}<Link href="/learn" className="mt-5 block rounded-xl border border-slate-200 py-2.5 text-center text-xs font-bold">লেসনে ফিরে যাও →</Link></Card></div>
    <Card className="mt-5"><h2 className="font-extrabold">ভুলের ধরন</h2><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{[["ধারণাগত", 42], ["হিসাবের ভুল", 28], ["তাড়াহুড়ো", 18], ["সময় ব্যবস্থাপনা", 12]].map(([label, amount]) => <div key={label} className="rounded-xl bg-paper p-3 dark:bg-[#1d3129]"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-lg font-black">{amount}%</p></div>)}</div></Card>
  </div>;
}

function Tutor({ messages, onSubmit }: { messages: TutorMessage[]; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  return <div><PageHeading title="AI Tutor" description="প্রশ্ন করো বাংলায়। আগে অনুমোদিত সিলেবাস ও FAQ থেকে উত্তর খুঁজব; না পেলে ডেমো AI fallback জানিয়ে দেব।" />
    <div className="grid gap-5 lg:grid-cols-[1fr_250px]"><Card className="flex min-h-[550px] flex-col p-0"><div className="flex items-center gap-3 border-b border-slate-100 p-4"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-mint text-lg">✦</span><div><p className="font-bold">Prostuti AI Tutor</p><p className="text-xs text-emerald-600">● প্রস্তুত · দৈনিক ৩/৫ প্রশ্ন বাকি</p></div><span className="ml-auto rounded-full bg-mint px-2.5 py-1 text-[10px] font-bold text-forest">APPROVED CONTENT FIRST</span></div><div className="flex-1 space-y-4 overflow-auto bg-paper/70 p-4 dark:bg-[#13211c]">{messages.map((message) => <div key={message.id} className={`flex ${message.role === "student" ? "justify-end" : "justify-start"}`}><div className={`max-w-[85%] rounded-2xl p-3 text-sm leading-6 ${message.role === "student" ? "bg-forest text-white" : "surface border border-slate-100 bg-white"}`}><p>{message.text}</p>{message.source && <p className="mt-2 rounded-lg bg-mint px-2 py-1 text-[10px] font-semibold text-forest">📚 উৎস: {message.source}</p>}{message.fallback && <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800">⚠️ ডেমো AI fallback · উৎস যাচাই করুন</p>}{message.role === "tutor" && <div className="mt-2 flex gap-2 text-xs"><button onClick={() => setFeedback({ ...feedback, [message.id]: "up" })}>{feedback[message.id] === "up" ? "👍 ধন্যবাদ" : "👍"}</button><button onClick={() => setFeedback({ ...feedback, [message.id]: "down" })}>{feedback[message.id] === "down" ? "👎 নথিভুক্ত" : "👎"}</button></div>}</div></div>)}</div><form onSubmit={onSubmit} className="flex gap-2 border-t border-slate-100 p-3"><input name="message" placeholder="তোমার প্রশ্নটি লিখো..." className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm" /><button className="rounded-xl bg-forest px-4 py-3 text-sm font-bold text-white">পাঠাও ↑</button></form></Card>
    <div className="space-y-4"><Card><h2 className="font-extrabold">আজকের ব্যবহার</h2><div className="mt-4 flex items-end justify-between"><span className="text-2xl font-black text-forest">২ / ৫</span><span className="text-xs text-slate-500">প্রশ্ন</span></div><div className="mt-3"><ProgressBar value={40} /></div><p className="mt-3 text-xs leading-5 text-slate-500">ফ্রি প্ল্যানে প্রতিদিন ৫টি প্রশ্ন। Standard-এ প্রতিদিন ৩০টি প্রশ্ন।</p><Link href="/plans" className="mt-3 block text-xs font-bold text-forest">প্ল্যান দেখুন →</Link></Card><Card><h2 className="font-extrabold">সাম্প্রতিক চ্যাট</h2>{["ভেক্টর কীভাবে যোগ করি?", "আজকের স্টাডি প্ল্যান", "নিউটনের দ্বিতীয় সূত্র"].map((item) => <button key={item} className="divider w-full border-b border-slate-100 py-3 text-left text-xs text-slate-600 last:border-0">{item}</button>)}</Card><Card className="bg-amber-50 dark:bg-[#302b1d]"><p className="text-xs font-bold text-amber-800">নিরাপদে শিখি</p><p className="mt-1 text-xs leading-5 text-amber-800/80">AI উত্তর ভুল হতে পারে। পরীক্ষার আগে পাঠ্যবইয়ে যাচাই করে নিও।</p></Card></div></div>
  </div>;
}

function Community({ posts, onSubmit, setPosts, onNotify }: { posts: CommunityPost[]; onSubmit: (event: FormEvent<HTMLFormElement>) => void; setPosts: (value: CommunityPost[]) => void; onNotify: (message: string) => void }) {
  return <div><PageHeading title="শেখার কমিউনিটি" description="তোমার পড়ার লক্ষ্য ও অর্জন ভাগ করো। একে অন্যকে সম্মান ও উৎসাহ দিয়ে এগিয়ে যাই।" />
    <Card><form onSubmit={onSubmit}><textarea name="post" placeholder="আজ কী শিখলে? তোমার অগ্রগতির গল্প শেয়ার করো..." className="min-h-24 w-full resize-y rounded-xl border border-slate-200 p-3 text-sm" /><div className="mt-3 flex items-center justify-between"><span className="text-xs text-slate-400">ব্যক্তিগত তথ্য শেয়ার কোরো না · ৮ অক্ষর বা বেশি</span><button className="rounded-xl bg-forest px-4 py-2.5 text-sm font-bold text-white">শেয়ার করো</button></div></form></Card>
    <div className="mt-4 flex gap-2"><button className="rounded-full bg-forest px-4 py-2 text-xs font-bold text-white">সবার পোস্ট</button><button className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold">অর্জন</button><button className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold">পড়াশোনার টিপস</button></div>
    <div className="mt-4 space-y-4">{posts.map((post) => <Card key={post.id}><div className="flex items-start gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-mint font-bold text-forest">{post.initials}</span><div className="flex-1"><p className="text-sm font-extrabold">{post.author}</p><p className="text-xs text-slate-400">{post.time} · শিক্ষার্থী</p></div><button onClick={() => { setPosts(posts.map((item) => item.id === post.id ? { ...item, reported: true } : item)); onNotify("পোস্টটি মডারেশন টিমকে জানানো হয়েছে"); }} className="text-xs text-slate-400" aria-label="Report post">⋯</button></div><p className="mt-4 text-sm leading-7">{post.text}</p><div className="divider mt-4 flex items-center gap-5 border-t border-slate-100 pt-3"><button onClick={() => setPosts(posts.map((item) => item.id === post.id ? { ...item, likes: item.likes + 1 } : item))} className="text-xs font-semibold text-slate-500">💚 {post.likes} সমর্থন</button><button onClick={() => { const comment = window.prompt("আপনার মন্তব্য লিখুন"); if (comment?.trim()) setPosts(posts.map((item) => item.id === post.id ? { ...item, comments: [...item.comments, comment.trim()] } : item)); }} className="text-xs font-semibold text-slate-500">💬 {post.comments.length} মন্তব্য</button>{post.reported && <span className="ml-auto text-[10px] font-bold text-amber-700">রিপোর্ট করা হয়েছে</span>}</div>{post.comments.length > 0 && <div className="mt-3 space-y-2 border-l-2 border-mint pl-3">{post.comments.map((comment, index) => <p key={`${post.id}-${index}`} className="text-xs text-slate-500">{comment}</p>)}</div>}</Card>)}</div>
  </div>;
}

function Pricing({ current, setPlan, onNotify }: { current: string; setPlan: (value: string) => void; onNotify: (message: string) => void }) {
  const [yearly, setYearly] = useState(false);
  const choose = (name: string) => { setPlan(name); onNotify(`${name} প্ল্যান নির্বাচিত হয়েছে · ডেমোতে পেমেন্ট নেওয়া হয় না`); };
  return <div><PageHeading title={pathnameTitle(current)} description="নিজের লক্ষ্য ও শেখার গতির সঙ্গে মানানসই প্ল্যানটি বেছে নাও। কোনো পেমেন্ট গেটওয়ে সংযুক্ত নেই—এটি শুধু ডেমো।" />
    <div className="mb-6 flex justify-center"><div className="flex items-center gap-3 rounded-full bg-slate-100 p-1"><button onClick={() => setYearly(false)} className={`rounded-full px-4 py-2 text-xs font-bold ${!yearly ? "bg-white shadow" : "text-slate-500"}`}>মাসিক</button><button onClick={() => setYearly(true)} className={`rounded-full px-4 py-2 text-xs font-bold ${yearly ? "bg-white shadow" : "text-slate-500"}`}>বার্ষিক <span className="text-forest">· ২ মাস ফ্রি</span></button></div></div>
    <div className="grid gap-4 lg:grid-cols-3">{plans.map((item) => <Card key={item.name} className={item.name === "Standard" ? "border-2 border-forest" : ""}><div className="flex items-center justify-between"><p className="text-lg font-extrabold">{item.name}</p>{item.name === "Standard" && <span className="rounded-full bg-mint px-2 py-1 text-[10px] font-bold text-forest">জনপ্রিয়</span>}</div><p className="mt-1 text-xs text-slate-500">{item.english}</p><p className="mt-5 text-3xl font-black">{item.price}<span className="text-sm font-medium text-slate-500"> / {yearly ? "মাস (বার্ষিক বিল)" : "মাস"}</span></p>{yearly && item.name !== "Free" && <p className="mt-1 text-xs text-forest">বার্ষিক বিল {item.name === "Standard" ? "৳২,৯৯০" : "৳৫,৯৯০"}</p>}<button onClick={() => choose(item.name)} className={`mt-5 w-full rounded-xl py-3 text-sm font-bold ${current === item.name ? "border border-forest text-forest" : "bg-forest text-white"}`}>{current === item.name ? "বর্তমান প্ল্যান" : `${item.name} বেছে নিন`}</button><div className="mt-5 space-y-3">{item.features.map((feature) => <p key={feature} className="text-sm"><span className="mr-2 font-bold text-forest">✓</span>{feature}</p>)}</div></Card>)}</div><p className="mt-5 text-center text-xs text-slate-400">ডেমো প্রোটোটাইপ · কোনো চার্জ হবে না · প্রোডাকশনে পেমেন্ট গেটওয়ে অনুমোদনসাপেক্ষ</p></div>;
}

function pathnameTitle(current: string) {
  return current ? "আপনার প্রস্তুতির জন্য সঠিক প্ল্যান" : "আপনার প্রস্তুতির জন্য সঠিক প্ল্যান";
}

function ProfilePage({ pathname, profile, saveProfile, onLogin, onNotify }: { pathname: string; profile: StudentProfile; saveProfile: (event: FormEvent<HTMLFormElement>) => void; onLogin: () => void; onNotify: (message: string) => void }) {
  const onboarding = pathname === "/onboarding";
  const login = pathname === "/login";
  const [otp, setOtp] = useState(false);
  return <div className="mx-auto max-w-2xl"><Link href="/" className="mb-4 inline-block text-sm font-semibold text-forest">← Prostuti হোম</Link><PageHeading title={onboarding ? "তোমার শেখার পরিকল্পনা তৈরি করি" : login ? "আবার পড়াশোনা শুরু হোক" : "প্রোফাইল সেটিংস"} description={onboarding ? "কয়েকটি তথ্য দিলে তোমার জন্য ব্যক্তিগত স্টাডি প্ল্যান সাজাতে পারব।" : login ? "তোমার পড়াশোনার অগ্রগতি চালিয়ে যেতে লগইন করো।" : "তোমার লক্ষ্য বা পছন্দ বদলালে এখান থেকে আপডেট করো।"} />
    {login ? <Card><form onSubmit={(event) => { event.preventDefault(); if (otp) { if (new FormData(event.currentTarget).get("otp") !== "123456") { onNotify("ডেমো OTP ভুল · 123456 ব্যবহার করুন"); return; } onNotify("ডেমো OTP যাচাই সম্পন্ন"); onLogin(); } else { setOtp(true); onNotify("ডেমো OTP: 123456"); } }} className="space-y-4"><label className="block text-sm font-semibold">ইমেইল<input type="email" required defaultValue={profile.email} placeholder="you@example.com" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" /></label><label className="block text-sm font-semibold">পাসওয়ার্ড<input type="password" required placeholder="••••••••" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" /></label>{otp && <label className="block text-sm font-semibold">ডেমো OTP<input name="otp" required placeholder="123456" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" /></label>}<button className="w-full rounded-xl bg-forest py-3 font-bold text-white">{otp ? "OTP যাচাই করে প্রবেশ" : "ইমেইল দিয়ে লগইন"}</button><button type="button" onClick={() => { setOtp(true); onNotify("পাসওয়ার্ড রিকভারি কোড: 123456 (ডেমো)"); }} className="w-full text-sm font-semibold text-forest">পাসওয়ার্ড ভুলে গেছেন?</button><div className="flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" />অথবা<span className="h-px flex-1 bg-slate-200" /></div><button type="button" onClick={() => onNotify("Google login ডেমোতে সক্রিয় নয়")} className="w-full rounded-xl border border-slate-200 py-3 text-sm font-bold">G &nbsp; Google দিয়ে চালিয়ে যান</button></form></Card>
    : <Card><form onSubmit={saveProfile} className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">তোমার নাম<input name="name" defaultValue={profile.name} required className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3" /></label><label className="text-sm font-semibold">ইমেইল<input name="email" type="email" defaultValue={profile.email} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3" /></label><label className="text-sm font-semibold">ক্লাস<select name="className" defaultValue={profile.className} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3"><option>SSC 2026</option><option>SSC 2027</option><option>HSC 2026</option><option>HSC 2027</option></select></label><label className="text-sm font-semibold">গ্রুপ / বোর্ড<select name="group" defaultValue={profile.group} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3"><option>বিজ্ঞান · ঢাকা বোর্ড</option><option>মানবিক · ঢাকা বোর্ড</option><option>ব্যবসায় শিক্ষা · ঢাকা বোর্ড</option><option>বিজ্ঞান · চট্টগ্রাম বোর্ড</option></select></label><label className="text-sm font-semibold">পরীক্ষার তারিখ<input name="examDate" type="date" defaultValue={profile.examDate} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3" /></label><label className="text-sm font-semibold">লক্ষ্য<select name="target" defaultValue={profile.target} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3"><option>GPA 5.00</option><option>GPA 4.50+</option><option>নিজের সেরা ফল</option></select></label><label className="text-sm font-semibold sm:col-span-2">প্রতিদিন পড়ার সময়<select name="dailyHours" defaultValue={profile.dailyHours} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3"><option>২ ঘণ্টা</option><option>৩ ঘণ্টা</option><option>৪ ঘণ্টা</option><option>৫ ঘণ্টা</option><option>৬ ঘণ্টা</option></select></label><button className="rounded-xl bg-forest py-3 font-bold text-white sm:col-span-2">{onboarding ? "আমার স্টাডি প্ল্যান তৈরি করো →" : "পরিবর্তন সংরক্ষণ করুন"}</button></form></Card>}
  </div>;
}

function Admin({ tab, setTab, posts, setPosts, students, setStudents, questions, setQuestions, onNotify }: { tab: string; setTab: (value: string) => void; posts: CommunityPost[]; setPosts: (value: CommunityPost[]) => void; students: AdminStudent[]; setStudents: (value: AdminStudent[]) => void; questions: BankQuestion[]; setQuestions: (value: BankQuestion[]) => void; onNotify: (message: string) => void }) {
  const [preview, setPreview] = useState<string[]>([]);
  const [importRows, setImportRows] = useState<string[][]>([]);
  const tabs = ["Overview", "Students & Plans", "Content & Questions", "Exams", "AI Usage", "Moderation", "Support"];
  const readFile = async (file?: File) => {
    if (!file) return;
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const firstSheet = workbook.SheetNames[0];
      if (!firstSheet) { onNotify("ফাইলে কোনো worksheet পাওয়া যায়নি"); return; }
      const rows = XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[firstSheet], { header: 1, raw: false, defval: "" });
      const normalizedRows = rows.map((row) => row.map((cell) => String(cell ?? "").trim()));
      setImportRows(normalizedRows);
      setPreview(normalizedRows.slice(0, 5).map((row) => row.join(" | ")));
    } catch (error) {
      console.error("Could not read the spreadsheet preview.", error);
      onNotify("ফাইলটি পড়া যায়নি · CSV বা Excel ফাইল দিন");
    }
  };
  return <div><PageHeading title="অ্যাডমিন কন্ট্রোল প্যানেল" description="ডেমো অ্যাডমিন ভিউ · পরিবর্তনগুলো এই ব্রাউজারেই থাকে" /><div className="mb-5 flex gap-2 overflow-x-auto pb-2">{tabs.map((item) => <button key={item} onClick={() => setTab(item)} className={`whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold ${tab === item ? "bg-forest text-white" : "border border-slate-200"}`}>{item}</button>)}</div>
    {tab === "Overview" && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><StatCard icon="👩‍🎓" value="১,২৪৮" label="মোট শিক্ষার্থী" /><StatCard icon="📝" value="৩,৬৯২" label="পরীক্ষা সম্পন্ন" /><StatCard icon="✦" value="৮২%" label="AI quota ব্যবহার" /><StatCard icon="⚑" value={`${posts.filter((post) => post.reported).length}`} label="মডারেশন রিপোর্ট" /><Card className="sm:col-span-2 lg:col-span-4"><h2 className="font-extrabold">সাম্প্রতিক কার্যকলাপ</h2><div className="mt-3 space-y-3 text-sm text-slate-500"><p>● ২৪ জন শিক্ষার্থী আজ লগইন করেছে</p><p>● ৮টি নতুন পরীক্ষার ফলাফল জমা হয়েছে</p><p>● {posts.filter((post) => post.reported).length}টি কমিউনিটি রিপোর্ট পর্যালোচনার অপেক্ষায়</p></div></Card></div>}
    {tab === "Students & Plans" && <Card><div className="flex items-center justify-between"><h2 className="font-extrabold">শিক্ষার্থী ও প্ল্যান</h2><button onClick={() => { const name = window.prompt("শিক্ষার্থীর নাম"); const email = window.prompt("শিক্ষার্থীর ইমেইল"); if (name?.trim() && email?.trim()) { setStudents([...students, { id: `student-${Date.now()}`, name: name.trim(), email: email.trim(), plan: "Free" }]); onNotify("শিক্ষার্থী যোগ হয়েছে"); } }} className="rounded-xl bg-forest px-3 py-2 text-xs font-bold text-white">+ শিক্ষার্থী যোগ</button></div>{students.map((student) => <div key={student.id} className="divider flex items-center justify-between border-b border-slate-100 py-4 last:border-0"><div><p className="text-sm font-bold">{student.name}</p><p className="text-xs text-slate-500">{student.email}</p></div><select value={student.plan} onChange={(event) => { const value = event.currentTarget.value; if (value === "Free" || value === "Standard" || value === "Premium") setStudents(students.map((item) => item.id === student.id ? { ...item, plan: value } : item)); }} className="rounded-lg border border-slate-200 p-2 text-xs"><option>Free</option><option>Standard</option><option>Premium</option></select></div>)}</Card>}
    {tab === "Content & Questions" && <Card><div className="flex items-center justify-between"><h2 className="font-extrabold">কনটেন্ট ও প্রশ্ন ব্যাংক</h2><button onClick={() => { const prompt = window.prompt("প্রশ্ন লিখুন"); if (prompt?.trim()) setQuestions([...questions, { id: `question-${Date.now()}`, subject: "পদার্থবিজ্ঞান", prompt: prompt.trim(), answer: "পর্যালোচনা বাকি" }]); }} className="rounded-xl bg-forest px-3 py-2 text-xs font-bold text-white">+ প্রশ্ন যোগ</button></div><p className="mt-2 text-sm text-slate-500">CSV বা Excel ফাইল বেছে নিলে প্রথম ৫টি সারির প্রিভিউ দেখানো হবে। প্রথম কলামে প্রশ্ন, দ্বিতীয় কলামে উত্তর, তৃতীয় কলামে বিষয় রাখুন।</p><label className="mt-4 block rounded-xl border-2 border-dashed border-slate-300 p-6 text-center text-sm font-semibold">CSV / Excel ফাইল নির্বাচন করুন<input type="file" accept=".csv,.xlsx,.xls" onChange={(event) => readFile(event.target.files?.[0])} className="mt-3 block w-full text-xs" /></label>{preview.length > 0 && <div className="mt-4 overflow-auto rounded-xl bg-paper p-3 font-mono text-xs dark:bg-[#1d3129]">{preview.map((line, i) => <p key={i}>{line || "(খালি লাইন)"}</p>)}<button onClick={() => { const imported = importRows.filter((columns) => columns[0]?.trim() && !columns[0].toLowerCase().includes("question")).map((columns, index) => ({ id: `csv-${Date.now()}-${index}`, subject: columns[2]?.trim() || "CSV Import", prompt: columns[0].trim(), answer: columns[1]?.trim() || "পর্যালোচনা বাকি" })); if (!imported.length) { onNotify("ইমপোর্টের জন্য কোনো প্রশ্ন পাওয়া যায়নি"); return; } setQuestions([...questions, ...imported]); onNotify(`${imported.length}টি প্রশ্ন ইমপোর্ট হয়েছে`); }} className="mt-3 rounded-lg bg-forest px-3 py-2 font-sans font-bold text-white">প্রশ্নগুলো ইমপোর্ট করুন</button></div>}<div className="mt-5 space-y-3">{questions.map((question) => <div key={question.id} className="divider flex items-start justify-between gap-3 border-b border-slate-100 py-3 last:border-0"><div><p className="text-xs font-semibold text-forest">{question.subject}</p><p className="mt-1 text-sm font-bold">{question.prompt}</p><p className="mt-1 text-xs text-slate-500">{question.answer}</p></div><div className="flex shrink-0 gap-2"><button onClick={() => { const prompt = window.prompt("প্রশ্ন সম্পাদনা করুন", question.prompt); if (prompt?.trim()) setQuestions(questions.map((item) => item.id === question.id ? { ...item, prompt: prompt.trim() } : item)); }} className="text-xs font-bold text-forest">সম্পাদনা</button><button onClick={() => setQuestions(questions.filter((item) => item.id !== question.id))} className="text-xs font-bold text-rose-600">মুছুন</button></div></div>)}</div></Card>}
    {tab === "Exams" && <Card><h2 className="font-extrabold">পরীক্ষার সেটিংস</h2>{[["দৈনিক পরীক্ষার সীমা", "৩"], ["ডিফল্ট পরীক্ষার সময়", "৩০ মিনিট"], ["প্রশ্ন প্রকাশের অবস্থা", "পরীক্ষা শেষে"]].map(([label, value]) => <label key={label} className="divider flex items-center justify-between border-b border-slate-100 py-4 text-sm font-semibold last:border-0">{label}<input defaultValue={value} className="w-32 rounded-lg border border-slate-200 px-3 py-2 text-right" /></label>)}<button onClick={() => onNotify("পরীক্ষার সেটিংস সংরক্ষিত হয়েছে")} className="mt-4 rounded-xl bg-forest px-4 py-2.5 text-sm font-bold text-white">সেটিংস সংরক্ষণ</button></Card>}
    {tab === "AI Usage" && <Card><h2 className="font-extrabold">AI ব্যবহার ও কোটা</h2><div className="mt-4 grid gap-3 sm:grid-cols-3"><StatCard icon="✦" value="২,৪৮০" label="আজকের প্রশ্ন" /><StatCard icon="⏳" value="৬৮%" label="দৈনিক কোটা" /><StatCard icon="৳" value="৳১৮.২০" label="ডেমো ব্যয়" /></div><label className="mt-5 block text-sm font-bold">প্রতিদিনের Free quota<input type="number" defaultValue="5" className="mt-2 block w-full rounded-xl border border-slate-200 px-3 py-3" /></label><button onClick={() => onNotify("AI quota সংরক্ষিত হয়েছে")} className="mt-3 rounded-xl bg-forest px-4 py-2.5 text-sm font-bold text-white">কোটা আপডেট</button><p className="mt-3 text-xs text-slate-400">ডেমো ব্যবহারের লগ · কোনো live AI সংযোগ নেই</p></Card>}
    {tab === "Moderation" && <Card><h2 className="font-extrabold">রিপোর্ট করা পোস্ট</h2>{posts.filter((post) => post.reported).length === 0 ? <p className="mt-4 rounded-xl bg-paper p-5 text-sm text-slate-500 dark:bg-[#1d3129]">কোনো রিপোর্ট নেই—সব ঠিক আছে।</p> : posts.filter((post) => post.reported).map((post) => <div key={post.id} className="divider flex items-center justify-between gap-3 border-b border-slate-100 py-4"><div><p className="text-sm font-bold">{post.author}</p><p className="mt-1 text-xs text-slate-500">{post.text}</p></div><button onClick={() => setPosts(posts.map((item) => item.id === post.id ? { ...item, reported: false } : item))} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold">রিপোর্ট নিষ্পত্তি</button></div>)}</Card>}
    {tab === "Support" && <Card><div className="flex items-center justify-between"><h2 className="font-extrabold">সাপোর্ট টিকিট</h2><span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700">২টি অপেক্ষমাণ</span></div>{[["#PT-204", "লগইন OTP পাচ্ছি না", "উচ্চ"], ["#PT-203", "প্রশ্নের ব্যাখ্যায় ত্রুটি আছে", "সাধারণ"]].map((row) => <div key={row[0]} className="divider flex items-center justify-between border-b border-slate-100 py-4"><div><p className="text-sm font-bold">{row[1]}</p><p className="text-xs text-slate-400">{row[0]} · {row[2]}</p></div><button onClick={() => onNotify("টিকিটটি খোলা হয়েছে")} className="text-xs font-bold text-forest">দেখুন →</button></div>)}</Card>}
  </div>;
}

function Contact({ onNotify }: { onNotify: (message: string) => void }) {
  return <div className="mx-auto max-w-2xl"><PageHeading title="আমরা কথা শুনতে প্রস্তুত" description="কোনো প্রশ্ন, পরামর্শ বা সহায়তা দরকার? আমাদের লিখে পাঠাও।" /><Card><form onSubmit={(event) => { event.preventDefault(); event.currentTarget.reset(); onNotify("ধন্যবাদ! তোমার বার্তা ডেমোতে জমা হয়েছে"); }} className="space-y-4"><label className="block text-sm font-semibold">তোমার নাম<input required className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" /></label><label className="block text-sm font-semibold">ইমেইল<input required type="email" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" /></label><label className="block text-sm font-semibold">বার্তা<textarea required minLength={8} className="mt-2 min-h-32 w-full rounded-xl border border-slate-200 px-4 py-3" /></label><button className="w-full rounded-xl bg-forest py-3 font-bold text-white">বার্তা পাঠান →</button><p className="text-center text-xs text-slate-400">ডেমো ফর্ম · কোনো সার্ভারে পাঠানো হয় না</p></form></Card></div>;
}

function FAQ() {
  return <div className="mx-auto max-w-3xl"><PageHeading title="সাধারণ প্রশ্ন" description="Prostuti ব্যবহার সম্পর্কে কিছু জানতে চাও?" /><div className="space-y-3">{faqs.map((item) => <details key={item.q} className="surface group rounded-2xl border border-slate-100 bg-white p-5 shadow-soft"><summary className="cursor-pointer list-none font-bold">{item.q}<span className="float-right text-forest group-open:rotate-45">＋</span></summary><p className="mt-3 text-sm leading-7 text-slate-500">{item.a}</p></details>)}</div></div>;
}

function About() {
  return <div className="mx-auto max-w-3xl"><PageHeading title="পড়াশোনাকে আরও সহজ করতে Prostuti" description="প্রতিটি শিক্ষার্থীর শেখার যাত্রা আলাদা। আমরা চাই, প্রযুক্তি সেই যাত্রাকে আরও গুছানো, সহায়ক ও আত্মবিশ্বাসী করে তুলুক।" /><Card><h2 className="text-xl font-extrabold">আমাদের লক্ষ্য</h2><p className="mt-3 leading-8 text-slate-600 dark:text-slate-300">বাংলায় মানসম্মত শিক্ষা সহায়তা, ব্যক্তিগত স্টাডি পরিকল্পনা এবং অনুশীলনের সুযোগ এক জায়গায় নিয়ে আসা—যাতে প্রতিটি শিক্ষার্থী নিজের সম্ভাবনাকে কাজে লাগাতে পারে।</p><div className="mt-6 grid gap-3 sm:grid-cols-3">{[["সহজ", "জটিল বিষয় সহজ ভাষায়"], ["গুছানো", "পরিকল্পনা থেকে অগ্রগতি"], ["সবার জন্য", "শেখার সুযোগ বাংলায়"]].map(([a, b]) => <div key={a} className="rounded-xl bg-mint p-4 dark:bg-[#1d3129]"><p className="font-extrabold text-forest">{a}</p><p className="mt-1 text-xs">{b}</p></div>)}</div></Card><p className="mt-5 text-xs text-slate-400">এই ওয়েবসাইটটি একটি frontend-only product prototype; এখানে নমুনা কনটেন্ট ও ডেমো ডেটা ব্যবহৃত হয়েছে।</p></div>;
}

function Legal({ pathname }: { pathname: string }) {
  const privacy = pathname.endsWith("privacy");
  return <div className="mx-auto max-w-3xl"><PageHeading title={privacy ? "গোপনীয়তা নীতি" : "ব্যবহারের শর্তাবলি"} description="সর্বশেষ হালনাগাদ: ১৪ ডিসেম্বর ২০২৬ · প্রোটোটাইপ সংস্করণ" /><Card className="space-y-5 text-sm leading-7 text-slate-600 dark:text-slate-300"><section><h2 className="font-extrabold text-ink dark:text-white">{privacy ? "আপনার তথ্য" : "ডেমো সেবার ব্যবহার"}</h2><p className="mt-2">{privacy ? "এই ডেমোতে প্রোফাইল, পছন্দ ও অনুশীলনের তথ্য আপনার ব্রাউজারের localStorage-এ সংরক্ষিত হয়। কোনো সার্ভারে পাঠানো হয় না। আপনি ব্রাউজারের স্টোরেজ মুছে এই তথ্য সরাতে পারবেন।" : "Prostuti-এর এই সংস্করণটি শেখার অভিজ্ঞতা প্রদর্শনের জন্য তৈরি। নমুনা কনটেন্ট ও পরীক্ষার ফলাফল বাস্তব শিক্ষাগত মূল্যায়ন নয়।"}</p></section><section><h2 className="font-extrabold text-ink dark:text-white">{privacy ? "কমিউনিটি ও নিরাপত্তা" : "শিক্ষার্থী কনটেন্ট"}</h2><p className="mt-2">{privacy ? "কমিউনিটিতে ব্যক্তিগত তথ্য শেয়ার করবেন না। ডেমো মডারেশন কেবল এই ডিভাইসের নমুনা ডেটায় প্রযোজ্য।" : "কমিউনিটিতে সম্মানজনক আচরণ করুন এবং অন্যের ব্যক্তিগত তথ্য বা অধিকার ক্ষুণ্ণ হয় এমন কনটেন্ট পোস্ট করবেন না।"}</p></section><section><h2 className="font-extrabold text-ink dark:text-white">AI Tutor ও পেমেন্ট</h2><p className="mt-2">AI Tutor-এর fallback উত্তর নমুনা মাত্র; গুরুত্বপূর্ণ তথ্য পাঠ্যবই থেকে যাচাই করুন। এখানে কোনো বাস্তব পেমেন্ট বা সাবস্ক্রিপশন নেওয়া হয় না।</p></section></Card></div>;
}
