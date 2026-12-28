import React from 'react';
import { siteConfig } from '../data/siteConfig.js';
import { Phone, Mail, MapPin, Award, Shield, CheckCircle, ExternalLink } from 'lucide-react';

export default function Footer({ onOpenAdmin }) {
  return (
    <footer className="bg-[#030712] text-slate-400 text-sm border-t border-white/10 pt-16 pb-12 relative overflow-hidden">
      <div className="container mx-auto max-w-7xl px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div className="space-y-4">
          <img
            src={siteConfig.logoWhite}
            alt={siteConfig.name}
            className="h-10 w-auto object-contain"
          />
          <p className="text-xs text-slate-400 leading-relaxed">
            WeLearn Academy is a premier ISO 9001:2015 certified computer training institution affiliated with E-MAX INDIA. Dedicated to empowering students, freshers, and professionals with future-ready tech skills.
          </p>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400 bg-amber-500/10 px-3 py-2 rounded-lg border border-amber-500/20">
            <Award className="w-4 h-4 shrink-0" />
            <span>Awarded Best Academy of 2025</span>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
            Quick Navigation
          </h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <a href="/#programs" className="hover:text-orange-400 transition">
                All Professional Courses
              </a>
            </li>
            <li>
              <a href="/#smartizen" className="hover:text-orange-400 transition">
                SmartIzen Kids (10-14 Yrs)
              </a>
            </li>
            <li>
              <a href="/#ai-automation" className="hover:text-orange-400 transition">
                AI & Business Automation
              </a>
            </li>
            <li>
              <a href="/#bootcamps" className="hover:text-orange-400 transition">
                Cybersecurity Bootcamp
              </a>
            </li>
            <li>
              <a href="/#placement" className="hover:text-orange-400 transition">
                Placement Roadmap
              </a>
            </li>
            <li>
              <a href="/#testimonials" className="hover:text-orange-400 transition">
                Student Success Stories
              </a>
            </li>
          </ul>
        </div>

        {/* Accreditations */}
        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
            Affiliations & Standards
          </h4>
          <div className="space-y-3 text-xs">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <div className="text-white font-bold mb-1">E-MAX INDIA Affiliated</div>
              <div className="text-slate-400">Branch Code: <strong className="text-amber-400">{siteConfig.contact.branchCode}</strong></div>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <div className="text-white font-bold mb-1">ISO 9001:2015 Certified</div>
              <div className="text-slate-400">Quality Management Educational Standard</div>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
            Amtala Campus
          </h4>
          <ul className="space-y-3 text-xs">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
              <span>{siteConfig.contact.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-orange-500 shrink-0" />
              <span>{siteConfig.contact.phoneDisplay}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-orange-500 shrink-0" />
              <span className="truncate">{siteConfig.contact.email}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs gap-4">
        <div>
          © {siteConfig.contact.copyrightYear} WeLearn Academy. All rights reserved.
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={onOpenAdmin}
            className="hover:text-white transition cursor-pointer text-slate-500"
          >
            Branch Admin Portal
          </button>
        </div>
      </div>
    </footer>
  );
}
