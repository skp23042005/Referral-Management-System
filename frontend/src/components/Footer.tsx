import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, ShieldCheck } from 'lucide-react';

interface Props {
  variant?: 'full' | 'simple';
}

export const Footer: React.FC<Props> = ({ variant = 'full' }) => {
  if (variant === 'simple') {
    return (
      <footer className="w-full py-6 px-4 bg-slate-950 text-slate-400 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="space-y-0.5">
            <p className="font-medium text-slate-300">
              © 2026 ReferralPro Systems Inc. All rights reserved.
            </p>
            <p className="text-slate-400 font-semibold tracking-wide">
              Real Dev eX - Production Project.
            </p>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>•</span>
            <Link to="/opportunities" className="hover:text-white transition-colors">
              Opportunities
            </Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-white transition-colors">
              Contact Desk
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Column 1: Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
                <Briefcase className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                Referral<span className="text-blue-500">Pro</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Enterprise Talent Referral Management Platform. Facilitating transparent, merit-driven
              hiring through trusted professional employee and industry networks.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 p-2 rounded-lg">
              <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>GDPR & Candidate Privacy Certified System</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-3">
              Referral Navigation
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/opportunities" className="hover:text-white transition-colors">
                  Explore Opportunities
                </Link>
              </li>
              <li>
                <Link to="/referral" className="hover:text-white transition-colors">
                  Submit Candidate Referral
                </Link>
              </li>
              <li>
                <Link to="/track-referral" className="hover:text-white transition-colors">
                  Live Status Tracking
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  How Referrals Work
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Corporate Info */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-3">
              Corporate Governance
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Fair Hiring & Anti-Bias Policy
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Referral Bonus Guidelines
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Talent Acquisition Desk
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-white transition-colors text-blue-400">
                  HR & Admin Dashboard →
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Hours */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-3">
              Talent Operations
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-2">
              100 Innovation Boulevard, Tech Park, Suite 400, San Francisco, CA
            </p>
            <p className="text-xs text-slate-300 font-semibold mb-1">
              Desk: careers@referralpro.com
            </p>
            <p className="text-xs text-slate-400">
              Operating Hours: Mon – Fri (9:00 AM – 6:00 PM EST)
            </p>
          </div>
        </div>

        {/* Bottom Bar with Required Exact Branding */}
        <div className="pt-8 border-t border-slate-800 text-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <p className="text-slate-300 font-medium">
              © 2026 ReferralPro Systems Inc. All rights reserved.
            </p>
            <p className="text-slate-400 font-semibold tracking-wide">
              Real Dev eX - Production Project.
            </p>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <Link to="/admin/login" className="hover:text-blue-400 transition-colors">
              Admin Sign-In
            </Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-white transition-colors">
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
