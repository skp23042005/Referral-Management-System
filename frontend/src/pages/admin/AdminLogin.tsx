import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Lock,
  Mail,
  Briefcase,
  AlertCircle,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { adminApi } from '../../services/api';
import { Footer } from '../../components/Footer';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await adminApi.login({ email, password });
      if (res.data?.success) {
        const token = res.data?.data?.token || res.data?.token;
        const admin = res.data?.data?.admin || res.data?.data?.user || res.data?.user;
        if (token) {
          localStorage.setItem('referral_admin_token', token);
        }
        if (admin) {
          localStorage.setItem('referral_admin_user', JSON.stringify(admin));
        }
        navigate('/admin');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Invalid administrator credentials. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-between relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="flex-1 flex flex-col justify-center py-12 sm:px-6 lg:px-8">

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 space-y-3 text-center">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/30">
            <Briefcase className="w-5 h-5" />
          </div>
          <span className="text-2xl font-black text-white tracking-tight">
            Referral<span className="text-blue-500">Pro</span>
          </span>
        </Link>
        <h2 className="text-xl font-bold text-slate-200">Admin & HR Management Console</h2>
        <p className="text-xs text-slate-400">
          Sign in to manage job requisitions, candidate referrals, and live capacity quotas.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className="bg-slate-900 border border-slate-800 py-8 px-6 sm:px-10 rounded-3xl shadow-2xl space-y-6">
          {/* Demo Credentials Helper Box */}
          <div className="p-3.5 rounded-xl bg-blue-950/60 border border-blue-800/60 text-xs space-y-1">
            <span className="font-bold text-blue-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
               Admin Shivam Kumar Pandey X Dev Ex:
            </span>
            {/* <div className="text-slate-300 font-mono text-[11px] pt-1">
              Email: <span className="text-white font-semibold">admin@referralpro.com</span>
            </div>
            <div className="text-slate-300 font-mono text-[11px]">
              Password: <span className="text-white font-semibold">Admin@123456</span>
            </div> */}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Admin Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to Console'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-800 text-center">
            <Link to="/" className="text-xs text-slate-400 hover:text-white transition-colors">
              ← Return to Public Referral Site
            </Link>
          </div>
        </div>
      </div>
      </div>

      {/* Corporate Footer */}
      <Footer variant="simple" />
    </div>
  );
};
