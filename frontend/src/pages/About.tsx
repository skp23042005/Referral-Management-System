import React from 'react';
import {
  ShieldCheck,
  Award,
  Users2,
  Lock,
  CheckCircle2,
  Briefcase,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const About: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      {/* Hero Intro */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
          Our Philosophy
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Transforming Talent Acquisition Through Trust
        </h1>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          ReferralPro was engineered to replace inefficient referral spreadsheets and chaotic inbox threads
          with an enterprise-grade, transparent, and capacity-protected nomination engine.
        </p>
      </div>

      {/* Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base"><h1> Shivam kumar Pandey </h1>Backend, Database & Security Lead</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
             Node.js/Express, REST APIs, MongoDB/Mongoose, JWT & bcrypt, RBAC, 
              validation, duplicate prevention and capacity management.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base"><h1> Vivek Kumar Gupta  </h1>Frontend & UI/UX Lead</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
             React.js/TypeScript, Tailwind CSS, job pages, referral submission, admin 
dashboard, reusable components and navigation.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base"><h1>Abhishek Gupta </h1>Frontend & Responsive Design Lead</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
             Responsive design, React components, Axios API integration, referral 
tracking, admin pages and cross-browser usability.
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base"><h1>Suryadeep Singh</h1>Testing, Analytics & QA Lead</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
          API/system testing, analytics, performance monitoring, QA documentation 
             and frontend/backend integration testing.
          </p>
        </div>
      </div>

      {/* Workflow Section */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 space-y-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">The 5-Stage Hiring Lifecycle</h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Every candidate nominated on ReferralPro advances through a structured, auditable hiring pipeline:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 pt-4 border-t border-slate-800">
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-blue-400">01. SUBMITTED</span>
            <p className="text-xs text-slate-400">Verification check and deduplication.</p>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-indigo-400">02. REVIEW</span>
            <p className="text-xs text-slate-400">Hiring Manager qualification check.</p>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-purple-400">03. SHORTLIST</span>
            <p className="text-xs text-slate-400">Screening scheduled with candidate.</p>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-amber-400">04. INTERVIEW</span>
            <p className="text-xs text-slate-400">Technical & culture evaluations.</p>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-emerald-400">05. SELECTED</span>
            <p className="text-xs text-slate-400">Offer acceptance & referral reward payout.</p>
          </div>
        </div>
      </div>

      {/* CTA Box */}
      <div className="text-center pt-4">
        <Link
          to="/opportunities"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition-all"
        >
          <span>Explore Live Referral Opportunities</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
