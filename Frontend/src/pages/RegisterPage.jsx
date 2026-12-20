import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/useAuth';
import { useToast } from '../context/useToast';
import AuthShowcase from '../components/AuthShowcase';
import { AlertCircleIcon } from '../components/Icons';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });
      login(res.data.user, res.data.token);
      showToast('success', 'Your account has been created.');
      navigate(res.data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-enter mx-auto flex min-h-[calc(100vh-8rem)] max-w-5xl items-center px-4 py-10 sm:px-6">
      <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-2">
        <AuthShowcase />

        <div className="flex items-center justify-center">
          <div className="w-full max-w-md rounded-xl border border-[#E5E0D7] bg-white p-7 sm:p-9">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#C8331D]">
              New Account
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#1C1917]">
              Create an account
            </h1>
            <p className="mt-1.5 text-sm text-[#57534E]">
              Register to reserve tickets or manage your event listings.
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-md border border-[#EBD0C7] bg-[#FBF0EC] px-3.5 py-2.5 text-sm text-[#8C2D19]">
                <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="reg-name" className="mb-1.5 block text-xs font-semibold text-[#44403C]">
                  Full name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ravi Kumar"
                  className="w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition focus:border-[#1C1917] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold text-[#44403C]">
                  Email address
                </label>
                <input
                  id="reg-email"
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
                  <label htmlFor="reg-password" className="block text-xs font-semibold text-[#44403C]">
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
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition focus:border-[#1C1917] focus:bg-white focus:outline-none"
                />
              </div>

              <fieldset>
                <legend className="mb-2 block text-xs font-semibold text-[#44403C]">
                  Account role
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  <label
                    className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium transition ${
                      role === 'user'
                        ? 'border-[#1C1917] bg-[#1C1917] text-white'
                        : 'border-[#D6CFC2] bg-[#FAF8F5] text-[#44403C] hover:border-[#1C1917]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="user"
                      checked={role === 'user'}
                      onChange={() => setRole('user')}
                      className="sr-only"
                    />
                    Member
                  </label>
                  <label
                    className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium transition ${
                      role === 'admin'
                        ? 'border-[#1C1917] bg-[#1C1917] text-white'
                        : 'border-[#D6CFC2] bg-[#FAF8F5] text-[#44403C] hover:border-[#1C1917]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="admin"
                      checked={role === 'admin'}
                      onChange={() => setRole('admin')}
                      className="sr-only"
                    />
                    Admin
                  </label>
                </div>
                <p className="mt-1.5 text-xs text-[#78716C]">
                  {role === 'admin'
                    ? 'Admins can create, edit, delete events, and add seats.'
                    : 'Members can search upcoming events, book tickets, and cancel bookings.'}
                </p>
              </fieldset>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-[#C8331D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A52815] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Creating account...' : 'Create account'}
              </button>
            </form>

            <p className="mt-6 text-sm text-[#57534E]">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#C8331D] underline underline-offset-2 hover:text-[#A52815]">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
