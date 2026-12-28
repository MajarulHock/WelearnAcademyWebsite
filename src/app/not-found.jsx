import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#050a12] text-white flex items-center justify-center p-6">
      <div className="max-w-lg w-full text-center space-y-6">
        <a href="/" className="inline-flex items-center justify-center">
          <img
            src="/images/We_learn_symbol.png"
            alt="WeLearn Academy"
            className="w-20 h-20 rounded-full bg-white p-1 shadow-2xl shadow-orange-500/30 object-contain"
          />
        </a>
        <div className="space-y-2">
          <div className="text-7xl sm:text-8xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#f95738] via-[#fca311] to-[#ff6b4a]">
            404
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Page Not Found</h1>
          <p className="text-sm text-slate-400 leading-relaxed max-w-md mx-auto">
            The page you are looking for may have been moved, renamed, or does not exist. Let&apos;s get you back on track.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href="/"
            className="px-6 py-3 rounded-full bg-gradient-to-r from-[#f95738] to-[#e04124] text-white text-xs font-bold shadow-lg hover:opacity-95 transition"
          >
            ← Back to Home
          </a>
          <a
            href="/courses.html"
            className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition"
          >
            Explore Courses
          </a>
          <a
            href="/gallery.html"
            className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition"
          >
            Event Gallery
          </a>
          <a
            href="/verify.html"
            className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition"
          >
            Verify Certificate
          </a>
          <a
            href="/contact.html"
            className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition"
          >
            Contact Us
          </a>
        </div>

        <div className="pt-4 text-[11px] text-slate-500">
          © 2026 WeLearn Academy · ISO 9001:2015 Certified (EMAX/EK91131)
        </div>
      </div>
    </div>
  );
}
