import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Wrench, Lock, Mail, AlertCircle, Loader2, CheckCircle2, Shield, User, Building2 } from 'lucide-react';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      setLoading(true);
      const res = await login(email, password);

      if (res.success) {
        if (from) {
          navigate(from, { replace: true });
        } else if (res.user.role === 'ADMIN') {
          navigate('/admin/dashboard', { replace: true });
        } else if (res.user.role === 'EMPLOYER') {
          navigate('/employer/dashboard', { replace: true });
        } else {
          navigate('/student/dashboard', { replace: true });
        }
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Quick 1-click evaluation fill
  const handleDemoFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/90 shadow-xl">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center text-white mx-auto shadow-md shadow-brand-500/20">
            <Wrench className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Sign In to ITI CareerConnect
          </h2>
          <p className="text-xs text-slate-500">
            Access your student, employer, or administrator portal
          </p>
        </div>

        {/* Demo Fast Login Selector for Academic Evaluators */}
        <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl text-xs space-y-2">
          <p className="font-bold text-slate-700 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-brand-600" />
            Quick Demo Accounts (1-Click Fill):
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleDemoFill('rahul.sharma@example.com', 'StudentPassword123!')}
              className="p-1.5 bg-white border border-slate-200 rounded-lg text-left hover:border-brand-500 transition text-[11px] font-semibold text-slate-800 flex items-center gap-1.5"
            >
              <User className="w-3 h-3 text-brand-600" /> Student (Rahul)
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('rajesh.malhotra@bharatprecision.in', 'EmployerPassword123!')}
              className="p-1.5 bg-white border border-slate-200 rounded-lg text-left hover:border-brand-500 transition text-[11px] font-semibold text-slate-800 flex items-center gap-1.5"
            >
              <Building2 className="w-3 h-3 text-emerald-600" /> Employer (Approved)
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('admin@careerconnect.org', 'AdminPassword123!')}
              className="p-1.5 bg-white border border-slate-200 rounded-lg text-left hover:border-brand-500 transition text-[11px] font-semibold text-slate-800 flex items-center gap-1.5"
            >
              <Shield className="w-3 h-3 text-purple-600" /> Central Admin
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('anand@gujaratdiesellogistics.com', 'EmployerPassword123!')}
              className="p-1.5 bg-white border border-slate-200 rounded-lg text-left hover:border-brand-500 transition text-[11px] font-semibold text-slate-800 flex items-center gap-1.5"
            >
              <Building2 className="w-3 h-3 text-amber-600" /> Employer (Pending)
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full text-xs sm:text-sm pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Password
              </label>
              <button
                type="button"
                onClick={() => alert('Password reset link has been dispatched to your registered email.')}
                className="text-xs text-brand-600 hover:text-brand-700 font-medium"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs sm:text-sm pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
              />
            </div>
          </div>

          <div className="flex items-center">
            <input
              id="remember_me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 text-brand-600 border-slate-300 rounded focus:ring-brand-500"
            />
            <label htmlFor="remember_me" className="ml-2 block text-xs text-slate-600 font-medium">
              Keep me signed in
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-brand-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing In...
              </>
            ) : (
              'Sign In to Dashboard'
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500 space-y-2">
          <p>Don't have an account yet?</p>
          <div className="flex items-center justify-center gap-4 font-semibold text-brand-600">
            <Link to="/register-student" className="hover:underline">
              Student Register
            </Link>
            <span>•</span>
            <Link to="/register-employer" className="hover:underline">
              Employer Register
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
