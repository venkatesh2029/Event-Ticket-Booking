import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/useAuth';
import { useToast } from '../context/useToast';
import AuthShowcase from '../components/AuthShowcase';
import { AlertCircleIcon } from '../components/Icons';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  async function submitCredentials(targetEmail, targetPassword) {
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/login', {
        email: targetEmail,
        password: targetPassword,
      });
      login(res.data.user, res.data.token);
      showToast('success', `Signed in as ${res.data.user.name}.`);
      navigate(res.data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not sign in. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    submitCredentials(email, password);
  }

  function fillDemo(type) {
    const creds =
      type === 'admin'
        ? { email: 'admin@eventpass.com', password: 'admin123' }
        : { email: 'user@eventpass.com', password: 'user123' };
    setEmail(creds.email);
    setPassword(creds.password);
    submitCredentials(creds.email, creds.password);
  }

  return (
    <div className="page-enter mx-auto flex min-h-[calc(100vh-8rem)] max-w-5xl items-center px-4 py-10 sm:px-6">
      <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-2">
        <AuthShowcase />

        <div className="flex items-center justify-center">
          <div className="w-full max-w-md rounded-xl border border-[#E5E0D7] bg-white p-7 sm:p-9">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#C8331D]">
              Account Sign In
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1C1917]">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-[#57534E]">
              Enter your email and password to access upcoming events and your bookings.
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-md border border-[#EBD0C7] bg-[#FBF0EC] px-3.5 py-2.5 text-sm text-[#8C2D19]">
                <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-[#44403C]">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition focus:border-[#1C1917] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="login-password" className="block text-xs font-semibold text-[#44403C]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-xs font-medium text-[#57534E] underline underline-offset-2 hover:text-[#1C1917]"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition focus:border-[#1C1917] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-[#C8331D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A52815] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <div className="mt-6 border-t border-dashed border-[#E5E0D7] pt-5">
              <p className="mb-2.5 font-mono text-[10px] uppercase tracking-widest text-[#78716C]">
                Demo accounts
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => fillDemo('user')}
                  className="rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#1C1917] transition hover:border-[#1C1917] hover:bg-white disabled:opacity-60"
                >
                  Sign in as Member
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => fillDemo('admin')}
                  className="rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#1C1917] transition hover:border-[#1C1917] hover:bg-white disabled:opacity-60"
                >
                  Sign in as Admin
                </button>
              </div>
            </div>

            <p className="mt-6 text-sm text-[#57534E]">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-semibold text-[#C8331D] underline underline-offset-2 hover:text-[#A52815]">
                Register here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
