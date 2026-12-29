import Link from 'next/link';

export const metadata = {
  title: 'Terms of Service | WeLearn Academy',
  description: 'Terms and conditions for using the WeLearn Academy website and enrolling in academy programs.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-[#050a12] text-white border-b border-white/10">
        <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-white no-underline">
            <img src="/images/logo_white.png" alt="WeLearn Academy" className="h-9 w-auto" />
          </Link>
          <nav className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-200">
            <Link href="/" className="hover:text-[#f95738] transition">Home</Link>
            <Link href="/about" className="hover:text-[#f95738] transition">About</Link>
            <Link href="/contact.html" className="hover:text-[#f95738] transition">Contact</Link>
            <Link href="/terms" className="text-[#f95738]">Terms</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 py-12">
        <article className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-10 shadow-sm space-y-6 text-sm text-slate-600 leading-relaxed">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#f95738] mb-2">Legal</p>
            <h1 className="text-3xl font-extrabold text-[#0a1128]">Terms of Service</h1>
            <p className="text-xs text-slate-400 mt-1">Last updated: December 29, 2026</p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#0a1128]">1. Program Enrollment &amp; Accuracy</h2>
            <p>
              Course schedules, durations, syllabus modules, and fee structures displayed on this website are subject to
              periodic updates to stay aligned with industry standards. Final enrollment terms are confirmed at our
              Amtala campus admissions desk.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#0a1128]">2. Attendance, Labs &amp; Certification</h2>
            <p>
              Certificates under E-MAX INDIA (Branch Code: EMAX/EK91131) and ISO 9001:2015 standards are issued upon
              meeting required attendance, practical lab work, and assessment criteria. All issued certificates can be
              verified online via our{' '}
              <Link href="/verify.html" className="text-[#f95738] font-semibold hover:underline">
                Verify Certificate
              </Link>{' '}
              portal.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#0a1128]">3. Placement Support</h2>
            <p>
              &quot;WE ASSIST&quot; provides structured career preparation, resume grooming, mock interviews, and job
              referrals with hiring partners. Final hiring decisions rest with individual employers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#0a1128]">4. Intellectual Property &amp; Contact</h2>
            <p>
              Course materials, branding, and website content belong to WeLearn Academy unless otherwise credited.
              Questions regarding these terms may be sent to{' '}
              <a href="mailto:welearnacademyofficial@gmail.com" className="text-[#f95738] font-semibold hover:underline">
                welearnacademyofficial@gmail.com
              </a>
              .
            </p>
          </section>
        </article>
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
