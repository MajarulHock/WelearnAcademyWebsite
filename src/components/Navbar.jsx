import React, { useState, useEffect } from 'react';
import { siteConfig } from '../data/siteConfig.js';
import { ChevronDown, ArrowRight, Menu, X, MessageCircle, Lock } from 'lucide-react';

export default function Navbar({ onOpenApply, onOpenAdmin }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Top Notice Marquee Bar */}
      <div className="relative bg-[#030712] text-slate-300 py-2 px-4 text-xs font-medium border-b border-white/10 z-50 overflow-hidden">
        {/* <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none opacity-50 z-0"
        >
          <source src="/videos/video-bg.mp4" type="video/mp4" />
        </video> */}
        <div className="absolute inset-0 bg-[#030712]/60 backdrop-blur-[1px] pointer-events-none z-0" />

        <div className="container mx-auto max-w-7xl relative z-10 flex flex-col md:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider whitespace-nowrap shadow-sm animate-pulse">
              ⭐ {siteConfig.announcement.badge}
            </span>
            <span className="text-slate-300 truncate">
              {siteConfig.announcement.text}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs shrink-0">
            <a
              href={`https://wa.me/${siteConfig.contact.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="text-green-400 hover:text-green-300 flex items-center gap-1 font-semibold transition hover:scale-105"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp: {siteConfig.contact.phoneDisplay}</span>
            </a>
            <span className="text-slate-700">|</span>
            <button
              onClick={onOpenAdmin}
              className="text-slate-400 hover:text-white flex items-center gap-1 transition cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin Panel</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <header
        id="main-nav"
        className={`sticky top-0 z-40 border-b transition-all duration-300 backdrop-blur-md ${isScrolled
            ? 'bg-[#050811]/95 border-white/10 shadow-2xl'
            : 'bg-[#050b10] border-white/10'
          }`}
      >
        <div className="container mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <a href="/" className="flex items-center gap-3 group">
            <img
              src={siteConfig.logoWhite}
              alt={siteConfig.name}
              className="h-9 sm:h-11 w-auto object-contain transition-all duration-300 group-hover:scale-105"
              onError={(e) => {
                e.target.src = siteConfig.logoDefault;
              }}
            />
          </a>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-300">
            <a href="/" className="hover:text-orange-400 transition-colors">
              Home
            </a>

            {/* Courses Dropdown */}
            <div className="relative group py-2">
              <a
                href="/#programs"
                className="flex items-center gap-1 hover:text-orange-400 transition-colors"
              >
                <span>Courses</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:rotate-180 transition-transform duration-300" />
              </a>
              <div className="absolute top-full left-0 w-72 bg-[#0a1128]/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/15 p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-3 group-hover:translate-y-0 z-50">
                <a
                  href="/#programs"
                  className="block p-2.5 rounded-xl hover:bg-white/10 transition group/item"
                >
                  <div className="font-bold text-white text-xs group-hover/item:text-orange-400 transition">
                    Professional Diplomas
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Data Analytics, Web Dev, E-Commerce
                  </div>
                </a>
                <a
                  href="/#smartizen"
                  className="block p-2.5 rounded-xl hover:bg-white/10 transition group/item"
                >
                  <div className="font-bold text-orange-400 text-xs group-hover/item:text-orange-300 transition">
                    SmartIzen Program (Kids 10-14)
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Coding, AI Basics & Life Skills
                  </div>
                </a>
                <a
                  href="/#ai-automation"
                  className="block p-2.5 rounded-xl hover:bg-white/10 transition group/item"
                >
                  <div className="font-bold text-amber-300 text-xs group-hover/item:text-amber-200 transition">
                    AI & Business Automation
                  </div>
                  <div className="text-[11px] text-slate-400">
                    n8n, Prompts, Autonomous Agents
                  </div>
                </a>
                <a
                  href="/#bootcamps"
                  className="block p-2.5 rounded-xl hover:bg-white/10 transition group/item"
                >
                  <div className="font-bold text-white text-xs group-hover/item:text-orange-400 transition">
                    Cybersecurity & AI Bootcamps
                  </div>
                  <div className="text-[11px] text-slate-400">
                    4-Week Weekend Intensive
                  </div>
                </a>
                <a
                  href="/#corporate"
                  className="block p-2.5 rounded-xl hover:bg-white/10 transition group/item"
                >
                  <div className="font-bold text-white text-xs group-hover/item:text-orange-400 transition">
                    Corporate Grooming & Leadership
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Public Speaking, Negotiation, Ikigai
                  </div>
                </a>
              </div>
            </div>

            <a href="/#placement" className="hover:text-orange-400 transition-colors">
              Placements
            </a>
            <a
              href="/#testimonials"
              className="hover:text-orange-400 transition-colors"
            >
              Success Stories
            </a>
            <a href="/#blogs" className="hover:text-orange-400 transition-colors">
              Blog
            </a>
            <a href="/#about" className="hover:text-orange-400 transition-colors">
              About Us
            </a>
            <a href="/contact.html" className="hover:text-orange-400 transition-colors">
              Contact
            </a>
          </nav>

          {/* Action Button */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              onClick={() => onOpenApply?.('Free Career Counselling')}
              className="btn-primary text-xs font-bold shadow-glow tracking-wide px-5 py-2.5 flex items-center gap-1.5"
            >
              <span>Book Free Counselling</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsDrawerOpen(true)}
            className="lg:hidden p-2 text-slate-300 hover:text-orange-400 transition"
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm transition-opacity duration-300">
          <div className="fixed top-0 right-0 bottom-0 w-80 bg-[#0a1128] text-white p-6 shadow-2xl flex flex-col justify-between overflow-y-auto border-l border-white/10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <img
                  src={siteConfig.logoWhite}
                  alt={siteConfig.name}
                  className="h-8 w-auto"
                />
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-2 text-slate-400 hover:text-white transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col gap-4 font-semibold text-slate-200 text-sm">
                <a
                  href="/"
                  onClick={() => setIsDrawerOpen(false)}
                  className="py-1 hover:text-orange-400 transition"
                >
                  Home
                </a>
                <a
                  href="/#programs"
                  onClick={() => setIsDrawerOpen(false)}
                  className="py-1 hover:text-orange-400 transition"
                >
                  All Courses
                </a>
                <a
                  href="/#placement"
                  onClick={() => setIsDrawerOpen(false)}
                  className="py-1 hover:text-orange-400 transition"
                >
                  Placements
                </a>
                <a
                  href="/#testimonials"
                  onClick={() => setIsDrawerOpen(false)}
                  className="py-1 hover:text-orange-400 transition"
                >
                  Success Stories
                </a>
                <a
                  href="/#blogs"
                  onClick={() => setIsDrawerOpen(false)}
                  className="py-1 hover:text-orange-400 transition"
                >
                  Blog
                </a>
                <a
                  href="/#about"
                  onClick={() => setIsDrawerOpen(false)}
                  className="py-1 hover:text-orange-400 transition"
                >
                  About Us
                </a>
                <a
                  href="/contact.html"
                  onClick={() => setIsDrawerOpen(false)}
                  className="text-orange-400 py-1 font-bold"
                >
                  Contact
                </a>
              </nav>
            </div>

            <div className="pt-6 border-t border-white/10">
              <button
                onClick={() => {
                  setIsDrawerOpen(false);
                  onOpenApply?.('Free Career Counselling');
                }}
                className="btn-primary w-full py-3 text-xs font-bold text-center"
              >
                Book Free Counselling
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
