import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserPlus,
  Search,
  Briefcase,
  CheckCircle,
  Clock,
  Shield,
  Award,
  Users,
  ArrowRight,
  TrendingUp,
  Sparkles,
  ChevronRight,
  HelpCircle,
  FileCheck2
} from 'lucide-react';
import { publicApi } from '../services/api';
import { Job, FAQ } from '../types';
import { OpportunityCard } from '../components/OpportunityCard';
import { LiveCapacityBadge } from '../components/LiveCapacityBadge';

export const Home: React.FC = () => {
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobsRes, settingsRes] = await Promise.all([
          publicApi.getJobs({ limit: 4, sort: 'newest' }),
          publicApi.getSettings()
        ]);

        if (jobsRes.data?.success) {
          setFeaturedJobs(jobsRes.data.data);
        }
        if (settingsRes.data?.success && settingsRes.data.data?.faqs) {
          setFaqs(settingsRes.data.data.faqs.slice(0, 4));
        }
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white pt-20 pb-28 px-4 sm:px-6 lg:px-8">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="relative max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/30 text-blue-300 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Frictionless Talent Referral Platform — No User Account Required</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white max-w-4xl mx-auto leading-tight">
            Refer Great Talent. <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
              Build Great Teams.
            </span>
          </h1>

          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Submit and track candidate referrals through a transparent, high-integrity talent platform.
            Check live opening capacity, earn referral rewards, and monitor candidate hiring timelines.
          </p>

          {/* CTAs */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/referral"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30 transition-all hover:scale-105 flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Submit a Referral</span>
            </Link>

            <Link
              to="/opportunities"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700 transition-all flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Explore Opportunities</span>
            </Link>
          </div>

          {/* Quick Metrics Bar */}
          <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm p-4 rounded-xl">
              <div className="text-2xl sm:text-3xl font-black text-white">100%</div>
              <div className="text-xs text-slate-400 mt-1">Live Opening Capacity</div>
            </div>
            <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm p-4 rounded-xl">
              <div className="text-2xl sm:text-3xl font-black text-emerald-400">₹5,000+</div>
              <div className="text-xs text-slate-400 mt-1">Top Referral Bonus</div>
            </div>
            <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm p-4 rounded-xl">
              <div className="text-2xl sm:text-3xl font-black text-blue-400">24–48h</div>
              <div className="text-xs text-slate-400 mt-1">Candidate Review SLA</div>
            </div>
            <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm p-4 rounded-xl">
              <div className="text-2xl sm:text-3xl font-black text-white">Zero</div>
              <div className="text-xs text-slate-400 mt-1">Sign-Up Required</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            Frictionless Process
          </span>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight mt-3">
            How The Referral Process Works
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Nominate exceptional talent in under three minutes without creating an account or logging in.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative group hover:border-blue-400 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-black text-lg mb-4">
              01
            </div>
            <h3 className="font-bold text-slate-900 text-lg mb-2">Select Open Position</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Explore available job openings and check live referral capacity. Positions with available
              slots accept nominations instantly.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative group hover:border-blue-400 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-black text-lg mb-4">
              02
            </div>
            <h3 className="font-bold text-slate-900 text-lg mb-2">Submit Candidate Info</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Enter candidate qualifications, contact details, and upload their resume (PDF/DOCX). Our
              backend validates capacity and prevents duplicates.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative group hover:border-blue-400 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-black text-lg mb-4">
              03
            </div>
            <h3 className="font-bold text-slate-900 text-lg mb-2">Track & Earn Reward</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Receive your official Referral ID receipt. Track live candidate interview progress and earn
              your referral reward once placed.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Opportunities Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Live Opportunities
            </span>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight mt-1">
              Popular Referral Positions
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Positions currently open for candidate referral nominations.
            </p>
          </div>

          <Link
            to="/opportunities"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-4 py-2 rounded-lg border border-blue-200 transition-colors"
          >
            <span>View All Opportunities</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredJobs.map((job) => (
              <OpportunityCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </section>

      {/* Why Choose Section */}
      <section className="bg-slate-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Integrity & Governance
              </span>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight mt-2 mb-4">
                Why Professional Referrers Choose ReferralPro
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Traditional referral systems leave referrers and candidates in the dark. ReferralPro
                replaces backchannel emails with a transparent, capacity-protected system that honors your professional reputation.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Live Capacity Protection</h4>
                    <p className="text-xs text-slate-600">
                      We cap nominations per role so hiring managers thoroughly evaluate every single referred candidate.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blue-100 text-blue-700 shrink-0">
                    <FileCheck2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Official Acknowledgement Receipts</h4>
                    <p className="text-xs text-slate-600">
                      Every submission yields a verified, timestamped corporate receipt with a unique Referral ID.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-indigo-100 text-indigo-700 shrink-0">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Duplicate Candidate Safeguard</h4>
                    <p className="text-xs text-slate-600">
                      Automated candidate deduplication prevents collision and ensures original referrers are credited.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Live Tracking Preview Box */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="font-bold text-slate-900">Check Your Referral Progress</h3>
                <span className="text-xs bg-emerald-50 text-emerald-700 font-semibold px-2.5 py-1 rounded-full border border-emerald-200">
                  Instant Verification
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Track candidate review stages, interview schedules, and hiring outcomes in real-time.
              </p>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Sample Tracking:</span>
                  <span className="font-mono font-bold text-blue-600">REF-2026-100101</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-xs font-semibold text-slate-800">Shortlisted for Technical Screen</span>
                </div>
              </div>

              <Link
                to="/track-referral"
                className="w-full py-3 text-center text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors block"
              >
                Track a Referral Now →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Help & FAQs</span>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight mt-1">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2 mb-2">
                <HelpCircle className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{faq.question}</span>
              </h4>
              <p className="text-xs text-slate-600 pl-6 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Have Questions About Talent Openings?
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl leading-relaxed">
              Our Talent Acquisition and Referral Support teams are available to answer candidate qualification
              questions and corporate referral bonus queries.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/contact"
              className="px-6 py-3 rounded-xl text-xs font-bold bg-white text-blue-700 hover:bg-blue-50 shadow-md transition-colors text-center"
            >
              Contact Recruiting Desk
            </Link>
            <Link
              to="/referral"
              className="px-6 py-3 rounded-xl text-xs font-bold bg-blue-800 text-white hover:bg-blue-900 border border-blue-400/40 transition-colors text-center"
            >
              Submit Candidate Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
