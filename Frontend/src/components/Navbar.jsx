import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { LogOutIcon, MenuIcon, TicketIcon, XIcon } from './Icons';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/login');
  }

  const navLinkClass = ({ isActive }) =>
    `relative py-5 text-sm font-medium transition ${
      isActive
        ? 'text-[#1C1917] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#C8331D]'
        : 'text-[#57534E] hover:text-[#1C1917]'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `block rounded-md px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-[#F5F2EC] text-[#C8331D]'
        : 'text-[#44403C] hover:bg-[#F5F2EC]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E0D7] bg-[#FAF8F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Wordmark */}
        <Link
          to={user ? '/' : '/login'}
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2 text-[#1C1917]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#C8331D] text-white">
            <TicketIcon className="h-4.5 w-4.5" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">
            EventPass
          </span>
        </Link>

        {/* Desktop navigation */}
        {user ? (
          <nav className="hidden md:flex items-center gap-7">
            <NavLink to="/" end className={navLinkClass}>
              Events
            </NavLink>
            <NavLink to="/my-bookings" className={navLinkClass}>
              My Bookings
            </NavLink>
            {user.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass}>
                Manage
              </NavLink>
            )}
          </nav>
        ) : null}

        {/* Right section */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              <div className="text-right leading-tight">
                <p className="max-w-[160px] truncate text-sm font-medium text-[#1C1917]">
                  {user.name}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                  {user.role === 'admin' ? 'Admin' : 'Member'}
                </p>
              </div>
              <span className="h-6 w-px bg-[#E5E0D7]" aria-hidden="true" />
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D6CFC2] bg-white px-3 py-1.5 text-xs font-medium text-[#44403C] transition hover:border-[#1C1917] hover:text-[#1C1917]"
              >
                <LogOutIcon className="h-3.5 w-3.5" />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-[#44403C] transition hover:text-[#1C1917]"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-[#1C1917] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#C8331D]"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#D6CFC2] bg-white text-[#1C1917] md:hidden"
        >
          {menuOpen ? <XIcon className="h-4.5 w-4.5" /> : <MenuIcon className="h-4.5 w-4.5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="animate-drawer-down border-t border-[#E5E0D7] bg-white px-4 py-4 md:hidden">
          {user ? (
            <div className="space-y-1">
              <div className="mb-3 border-b border-[#E5E0D7] pb-3">
                <p className="text-sm font-semibold text-[#1C1917]">{user.name}</p>
                <p className="font-mono text-xs text-[#78716C]">
                  {user.email} ({user.role})
                </p>
              </div>
              <NavLink to="/" end onClick={() => setMenuOpen(false)} className={mobileLinkClass}>
                Events
              </NavLink>
              <NavLink to="/my-bookings" onClick={() => setMenuOpen(false)} className={mobileLinkClass}>
                My Bookings
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" onClick={() => setMenuOpen(false)} className={mobileLinkClass}>
                  Manage Events
                </NavLink>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex w-full items-center gap-2 rounded-md border border-[#E5E0D7] px-3 py-2 text-sm font-medium text-[#C8331D]"
              >
                <LogOutIcon className="h-4 w-4" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-md border border-[#D6CFC2] px-4 py-2 text-center text-sm font-medium text-[#1C1917]"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="rounded-md bg-[#1C1917] px-4 py-2 text-center text-sm font-medium text-white"
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
