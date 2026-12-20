import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E5E0D7] bg-[#FAF8F5]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-7 text-xs text-[#78716C] sm:flex-row sm:items-center sm:px-6">
        <p>
          <span className="font-display text-sm font-semibold text-[#1C1917]">EventPass</span>
          <span className="mx-2 text-[#D6CFC2]">—</span>
          Live concerts, conferences, sports &amp; theatre.
        </p>

        <div className="flex items-center gap-5">
          <Link to="/" className="transition hover:text-[#1C1917]">
            Events
          </Link>
          <Link to="/my-bookings" className="transition hover:text-[#1C1917]">
            My Bookings
          </Link>
          <span className="font-mono text-[11px]">© 2026 EventPass</span>
        </div>
      </div>
    </footer>
  );
}
