import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy | WeLearn Academy',
  description: 'How WeLearn Academy collects, uses, and safeguards student and inquiry information.',
};

export default function PrivacyPage() {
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
            <Link href="/privacy" className="text-[#f95738]">Privacy</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 py-12">
        <article className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-10 shadow-sm space-y-6 text-sm text-slate-600 leading-relaxed">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#f95738] mb-2">Legal</p>
            <h1 className="text-3xl font-extrabold text-[#0a1128]">Privacy Policy</h1>
            <p className="text-xs text-slate-400 mt-1">Last updated: December 29, 2026</p>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#0a1128]">1. Information We Collect</h2>
            <p>
              When you submit an admission application, demo class booking, event registration, or counseling inquiry,
              WeLearn Academy collects your name, email address, phone/WhatsApp number, selected course, and any optional
              details you provide (such as guardian name, preferred batch timing, or message).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#0a1128]">2. How We Use Your Information</h2>
            <p>
              We use this information solely to respond to counseling inquiries, schedule 1:1 lab demo sessions, process
              course enrollments, issue verifiable E-MAX INDIA &amp; ISO 9001:2015 certificates, and provide academic or
              placement support. We do not sell your personal information to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#0a1128]">3. Data Security &amp; Cookies</h2>
            <p>
              Staff access to student records is restricted via role-based authentication and encrypted HTTP-only session
              cookies. Public visitors do not need an account or tracking cookies to browse course information.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#0a1128]">4. Your Rights &amp; Contact</h2>
            <p>
              To request correction or deletion of your inquiry or student record, contact us at{' '}
              <a href="mailto:welearnacademyofficial@gmail.com" className="text-[#f95738] font-semibold hover:underline">
                welearnacademyofficial@gmail.com
              </a>{' '}
              or call <a href="tel:+916291124527" className="text-[#f95738] font-semibold hover:underline">+91 6291124527</a>.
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
