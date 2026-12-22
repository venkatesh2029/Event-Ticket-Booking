import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/useAuth';
import { useToast } from '../context/useToast';
import Modal from '../components/Modal';
import { getEventImage } from '../utils/eventMedia';
import {
  formatCurrency,
  formatDateTimeFull,
  formatEventDate,
  formatEventTime,
  formatShortDateParts,
  getCategoryMeta,
} from '../utils/formatters';
import {
  AlertCircleIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
} from '../components/Icons';

// Deterministic barcode strip derived from booking id + event code
function TicketBarcode({ seed }) {
  const text = String(seed || 'EVENTPASS');
  const bars = Array.from({ length: 30 }, (_, i) => {
    const code = text.charCodeAt(i % text.length);
    const width = ((code + i * 7) % 3) + 1;
    const tall = (code + i) % 5 !== 0;
    return { width, tall };
  });

  return (
    <div className="flex h-11 items-end justify-center gap-[2px]" aria-hidden="true">
      {bars.map((bar, idx) => (
        <span
          key={idx}
          className="bg-[#1C1917]"
          style={{
            width: `${bar.width * 2}px`,
            height: bar.tall ? '100%' : '74%',
          }}
        />
      ))}
    </div>
  );
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [passBooking, setPassBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const { user } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await api.get('/bookings/me');
        if (active) {
          setBookings(res.data);
          setNowMs(Date.now());
        }
      } catch {
        if (active) showToast('error', 'Could not load your bookings.');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [showToast]);

  async function refreshBookings() {
    const res = await api.get('/bookings/me');
    setBookings(res.data);
    setNowMs(Date.now());
  }

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.post(`/bookings/${cancelTarget.id}/cancel`);
      showToast(
        'success',
        `Cancelled ${cancelTarget.tickets} ticket(s) for ${cancelTarget.event_name}.`,
        'Cancelled'
      );
      setCancelTarget(null);
      await refreshBookings();
    } catch (err) {
      showToast(
        'error',
        err.response?.data?.error || 'Could not cancel this booking.'
      );
    } finally {
      setCancelling(false);
    }
  }

  const stats = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === 'confirmed');
    const activeTickets = confirmed.reduce((sum, b) => sum + b.tickets, 0);
    const totalSpent = confirmed.reduce((sum, b) => sum + Number(b.total_price || 0), 0);
    const upcoming = confirmed.filter(
      (b) => new Date(b.event_date).getTime() > nowMs
    ).length;
    return { total: bookings.length, activeTickets, totalSpent, upcoming };
  }, [bookings, nowMs]);

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'all') return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

  return (
    <div className="page-enter mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#C8331D]">
            Ticket Wallet
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-[#1C1917]">
            My bookings
          </h1>
        </div>
        <Link
          to="/"
          className="inline-flex self-start rounded-md border border-[#D6CFC2] bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] transition hover:border-[#1C1917] sm:self-auto"
        >
          Browse events
        </Link>
      </div>

      {/* Single hairline-divided summary ledger */}
      <div className="mb-7 grid grid-cols-2 divide-x divide-y divide-[#E5E0D7] overflow-hidden rounded-xl border border-[#E5E0D7] bg-white sm:grid-cols-4 sm:divide-y-0">
        <div className="px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
            Bookings
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#1C1917]">
            {stats.total}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
            Active seats
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#1C1917]">
            {stats.activeTickets}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
            Upcoming
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#166534]">
            {stats.upcoming}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
            Total spend
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#1C1917]">
            {formatCurrency(stats.totalSpent)}
          </p>
        </div>
      </div>

      {/* Underline filter tabs */}
      <div className="mb-6 flex items-center gap-6 border-b border-[#E5E0D7]">
        {[
          { id: 'all', label: `All (${bookings.length})` },
          {
            id: 'confirmed',
            label: `Confirmed (${bookings.filter((b) => b.status === 'confirmed').length})`,
          },
          {
            id: 'cancelled',
            label: `Cancelled (${bookings.filter((b) => b.status === 'cancelled').length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`border-b-2 pb-2.5 text-sm font-medium transition ${
              statusFilter === tab.id
                ? 'border-[#C8331D] text-[#1C1917]'
                : 'border-transparent text-[#78716C] hover:text-[#1C1917]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="skeleton h-36 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D6CFC2] bg-white px-6 py-16 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            {statusFilter === 'all' ? 'No bookings yet' : `No ${statusFilter} bookings`}
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-[#57534E]">
            {statusFilter === 'all'
              ? 'Once you reserve seats for an event, your ticket stubs will show up here.'
              : 'Try another tab to view your other reservations.'}
          </p>
          {statusFilter === 'all' && (
            <Link
              to="/"
              className="mt-5 inline-block rounded-md bg-[#1C1917] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#C8331D]"
            >
              Browse upcoming events
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking, idx) => {
            const meta = getCategoryMeta(booking.category);
            const dateParts = formatShortDateParts(booking.event_date);
            const eventStarted = new Date(booking.event_date).getTime() <= nowMs;
            const isConfirmed = booking.status === 'confirmed';
            const canCancel = isConfirmed && !eventStarted;

            return (
              <article
                key={booking.id}
                style={{ animationDelay: `${Math.min(idx, 8) * 55}ms` }}
                className={`card-reveal overflow-hidden rounded-xl border border-[#E5E0D7] bg-white transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#C8C0B2] hover:shadow-[0_10px_24px_-12px_rgba(28,25,23,0.14)] ${
                  isConfirmed ? '' : 'opacity-75'
                }`}
              >
                <div className="flex flex-col md:flex-row">
                  {/* Left photographic stub */}
                  <div className="relative h-40 overflow-hidden bg-[#1C1917] md:h-auto md:w-44">
                    <img
                      src={getEventImage(booking)}
                      alt={booking.event_name}
                      className={`h-full w-full object-cover ${
                        isConfirmed ? '' : 'grayscale brightness-75'
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />
                    <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between text-white md:flex-col md:items-start md:gap-1">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-white/80">
                        {meta.label}
                      </span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-3xl font-semibold leading-none">
                          {dateParts.day}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-white/85">
                          {dateParts.month} {dateParts.year}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Middle body */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-[#78716C]">
                          {booking.event_code} · #{String(booking.id).padStart(4, '0')}
                        </span>
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                            isConfirmed
                              ? 'border-[#CBE0D4] bg-[#EFF6F2] text-[#166534]'
                              : 'border-[#EBD0C7] bg-[#FBF0EC] text-[#8C2D19]'
                          }`}
                        >
                          {isConfirmed && eventStarted ? 'Past' : booking.status}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-xl font-semibold text-[#1C1917]">
                        {booking.event_name}
                      </h3>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#57534E]">
                        <span className="inline-flex items-center gap-1">
                          <MapPinIcon className="h-3.5 w-3.5 text-[#78716C]" />
                          {booking.venue}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarIcon className="h-3.5 w-3.5 text-[#78716C]" />
                          {formatEventDate(booking.event_date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <ClockIcon className="h-3.5 w-3.5 text-[#78716C]" />
                          {formatEventTime(booking.event_date)}
                        </span>
                      </div>
                    </div>

                    <p className="mt-3 font-mono text-[11px] text-[#A8A29E]">
                      Booked {formatDateTimeFull(booking.booked_at)}
                    </p>
                  </div>

                  {/* Perforated tear-off stub */}
                  <div className="stub-seam flex flex-col justify-between gap-3 border-t border-dashed border-[#D6CFC2] bg-[#FAF8F5] p-5 md:w-48 md:border-l md:border-t-0">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                        {booking.tickets} {booking.tickets === 1 ? 'seat' : 'seats'}
                      </p>
                      <p className="mt-0.5 text-xl font-bold text-[#1C1917]">
                        {formatCurrency(booking.total_price)}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      {isConfirmed && (
                        <button
                          type="button"
                          onClick={() => setPassBooking(booking)}
                          className="w-full rounded-md bg-[#1C1917] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#C8331D]"
                        >
                          View pass
                        </button>
                      )}
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(booking)}
                          className="w-full rounded-md border border-[#D6CFC2] bg-white px-3 py-1.5 text-xs font-medium text-[#8C2D19] transition hover:border-[#8C2D19] hover:bg-[#FBF0EC]"
                        >
                          Cancel booking
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Printable ticket pass modal */}
      <Modal
        isOpen={Boolean(passBooking)}
        onClose={() => setPassBooking(null)}
        title="Entry pass"
        subtitle="Show this ticket at the venue entrance."
        maxWidth="max-w-sm"
      >
        {passBooking && (
          <div className="animate-stamp-in space-y-3">
            <div className="overflow-hidden rounded-xl border border-[#D6CFC2] bg-[#FAF8F5]">
              <div className="relative h-36 overflow-hidden bg-[#111110]">
                <img
                  src={getEventImage(passBooking)}
                  alt={passBooking.event_name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />
                <div className="absolute inset-x-5 bottom-4 text-white">
                  <div className="flex justify-between font-mono text-[10px] uppercase tracking-widest text-white/80">
                    <span>{getCategoryMeta(passBooking.category).label}</span>
                    <span>{passBooking.event_code}</span>
                  </div>
                  <h3 className="mt-1 font-display text-xl font-semibold leading-snug">
                    {passBooking.event_name}
                  </h3>
                  <p className="mt-0.5 text-xs text-white/80">{passBooking.venue}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 p-5 text-xs">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                    Holder
                  </p>
                  <p className="mt-0.5 font-semibold text-[#1C1917]">{user?.name}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                    Reference
                  </p>
                  <p className="mt-0.5 font-mono font-semibold text-[#1C1917]">
                    EP-{String(passBooking.id).padStart(4, '0')}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                    When
                  </p>
                  <p className="mt-0.5 font-semibold text-[#1C1917]">
                    {formatEventDate(passBooking.event_date)}
                  </p>
                  <p className="text-[#57534E]">{formatEventTime(passBooking.event_date)}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                    Admits
                  </p>
                  <p className="mt-0.5 font-semibold text-[#1C1917]">
                    {passBooking.tickets} {passBooking.tickets === 1 ? 'person' : 'people'}
                  </p>
                  <p className="text-[#57534E]">{formatCurrency(passBooking.total_price)}</p>
                </div>
              </div>

              <div className="border-t border-dashed border-[#D6CFC2] bg-white px-5 py-4 text-center">
                <TicketBarcode seed={`${passBooking.id}-${passBooking.event_code}`} />
                <p className="mt-2 font-mono text-[10px] tracking-[0.22em] text-[#78716C]">
                  {passBooking.event_code}-{String(passBooking.id).padStart(4, '0')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full rounded-full border border-[#D6CFC2] bg-white py-2.5 text-xs font-semibold text-[#1C1917] transition hover:border-[#1C1917] active:scale-95"
            >
              Print / Save pass
            </button>
          </div>
        )}
      </Modal>

      {/* Cancel confirmation modal */}
      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => !cancelling && setCancelTarget(null)}
        title="Cancel booking?"
        maxWidth="max-w-sm"
      >
        {cancelTarget && (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-md border border-[#EBD0C7] bg-[#FBF0EC] p-3.5 text-sm text-[#8C2D19]">
              <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Cancel <strong>{cancelTarget.tickets} ticket(s)</strong> for{' '}
                <strong>{cancelTarget.event_name}</strong>? Those seats will return to the event listing right away.
              </p>
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setCancelTarget(null)}
                className="rounded-md border border-[#D6CFC2] px-4 py-2 text-xs font-semibold text-[#44403C] hover:border-[#1C1917]"
              >
                Keep booking
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="rounded-md bg-[#C8331D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A52815] disabled:opacity-60"
              >
                {cancelling ? 'Cancelling...' : 'Confirm cancel'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
