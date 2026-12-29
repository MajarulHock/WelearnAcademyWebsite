import Link from 'next/link';
import { createConnection } from '@/lib/dbConnect';
import { initDatabase } from '@/lib/dbInit';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About Us | WeLearn Academy',
  description: 'Learn about WeLearn Academy — Best Academy of the Year 2025 (E-MAX INDIA Branch Code: EMAX/EK91131), our mission, vision, 1:1 PC labs, and placement support.',
};

const FALLBACK_ABOUT = {
  title: 'We Learn. We Assist. We Grow.',
  subtitle: 'WeLearn Academy is a premier technology institute offering 2026 industry-aligned diplomas, AI bootcamps, and professional career programs.',
  content: 'Founded with a mission to bridge the gap between academic learning and industry demands, WeLearn Academy provides practical, 1:1 lab-guided education with experienced faculties. Our curricula reflect the latest 2026 tech developments in AI, Full Stack Development, Data Analysis, Taxation, Networking, and E-Commerce.',
  mission: 'To deliver accessible, world-class technical education that enables learners to build meaningful tech careers.',
  vision: 'To become the leading global learning hub for future software engineers, data analysts, AI automation experts, and finance professionals.',
  stats_json: JSON.stringify([
    { label: 'Learners Trained', value: '15,000+' },
    { label: 'Hiring Partners', value: '350+' },
    { label: 'Placement Rate', value: '94%' },
    { label: 'Expert Mentors', value: '80+' },
  ]),
};

export default async function AboutPage() {
  let about = FALLBACK_ABOUT;
  try {
    const db = await createConnection();
    await initDatabase();
    const [rows] = await db.query("SELECT * FROM about_info WHERE section_key = 'main' LIMIT 1");
    if (rows && rows[0]) {
      about = { ...FALLBACK_ABOUT, ...rows[0] };
    }
  } catch {
    // Use fallback when DB is unreachable during build
  }

  let stats = [];
  try {
    stats = JSON.parse(about.stats_json || '[]');
  } catch {
    stats = [];
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-[#050a12] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-white no-underline">
            <img src="/images/logo_white.png" alt="WeLearn Academy" className="h-9 w-auto" />
          </Link>
          <nav className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-200">
            <Link href="/" className="hover:text-[#f95738] transition">Home</Link>
            <Link href="/courses.html" className="hover:text-[#f95738] transition">Courses</Link>
            <Link href="/about" className="text-[#f95738]">About</Link>
            <Link href="/contact.html" className="hover:text-[#f95738] transition">Contact</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-12 space-y-10">
        <section className="bg-[#0a1128] text-white rounded-3xl p-8 sm:p-12 shadow-xl">
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-3">
            E-MAX INDIA Affiliated · Branch Code: EMAX/EK91131 · ISO 9001:2015
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">{about.title}</h1>
          <p className="text-slate-300 text-sm sm:text-base mt-4 max-w-3xl leading-relaxed">{about.subtitle}</p>
        </section>

        {stats.length > 0 && (
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {stats.map((s, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5 text-center shadow-sm">
                <div className="text-2xl font-extrabold text-[#0a1128]">{s.value}</div>
                <div className="text-xs font-semibold text-slate-500 mt-1">{s.label}</div>
              </div>
            ))}
          </section>
        )}

        <section className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-10 shadow-sm space-y-4">
          <h2 className="text-xl font-extrabold text-[#0a1128]">Who We Are</h2>
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{about.content}</p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-7 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#0a1128] mb-2">Our Mission</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{about.mission}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-7 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#0a1128] mb-2">Our Vision</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{about.vision}</p>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-7 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-extrabold text-[#0a1128]">Visit Our Amtala Campus</h2>
            <p className="text-xs text-slate-600 mt-1">
              Top Floor, Mitra Market, Amtala, Bishnupur, South 24 Parganas, West Bengal 743503 · +91 6291124527
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/courses.html" className="px-4 py-2.5 rounded-xl bg-[#0a1128] text-white text-xs font-bold hover:bg-slate-800 transition">
              Explore Courses
            </Link>
            <Link href="/contact.html" className="px-4 py-2.5 rounded-xl bg-[#f95738] text-white text-xs font-bold hover:bg-[#e04829] transition">
              Contact Admissions
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-[#050b1a] text-slate-400 text-xs py-8 border-t border-white/10">
        <div className="max-w-5xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>© 2026 WeLearn Academy. All Rights Reserved.</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/about" className="hover:text-white transition">About</Link>
            <Link href="/contact.html" className="hover:text-white transition">Contact</Link>
            <Link href="/privacy" className="hover:text-white transition">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
