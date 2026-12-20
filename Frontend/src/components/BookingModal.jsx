import { useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from './Modal';
import {
  formatCurrency,
  formatEventDate,
  formatEventTime,
  getCategoryMeta,
} from '../utils/formatters';
import {
  AlertCircleIcon,
  CalendarIcon,
  CheckCircleIcon,
  MapPinIcon,
  MinusIcon,
  PlusIcon,
} from './Icons';

export default function BookingModal({ event, isOpen, onClose, onConfirm }) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  if (!event) return null;

  const meta = getCategoryMeta(event.category);
  const maxSeats = Math.max(0, event.seats_available);
  const safeCount = Math.max(1, Math.min(maxSeats || 1, Number(tickets) || 1));
  const totalPrice = Number((safeCount * event.ticket_price).toFixed(2));

  function handleResetAndClose() {
    setTickets(1);
    setError('');
    setConfirmedBooking(null);
    setSubmitting(false);
    onClose();
  }

  async function handleConfirmBooking() {
    if (!Number.isInteger(safeCount) || safeCount < 1 || safeCount > maxSeats) {
      setError(`Please select between 1 and ${maxSeats} tickets.`);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const booking = await onConfirm(event.id, safeCount);
      setConfirmedBooking(booking);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not complete your booking.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleResetAndClose}
      title={confirmedBooking ? 'Tickets confirmed' : 'Book tickets'}
      subtitle={confirmedBooking ? 'Saved to your bookings list.' : event.event_code}
      maxWidth="max-w-md"
    >
      {confirmedBooking ? (
        <div className="animate-stamp-in space-y-5">
          <div className="flex items-start gap-3 rounded-md border border-[#CBE0D4] bg-[#EFF6F2] p-4 text-[#166534]">
            <CheckCircleIcon className="check-draw mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Reservation complete</p>
              <p className="mt-0.5 text-xs text-[#166534]/85">
                Reference #{String(confirmedBooking.id).padStart(4, '0')} for {event.name}.
              </p>
            </div>
          </div>

          <div className="divide-y divide-dashed divide-[#D6CFC2] rounded-md border border-[#E5E0D7] bg-[#FAF8F5] px-4 text-sm">
            <div className="flex justify-between py-2.5">
              <span className="text-[#57534E]">Date</span>
              <span className="font-medium text-[#1C1917]">
                {formatEventDate(event.event_date)}, {formatEventTime(event.event_date)}
              </span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-[#57534E]">Venue</span>
              <span className="font-medium text-[#1C1917]">{event.venue}</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-[#57534E]">Tickets</span>
              <span className="font-medium text-[#1C1917]">{confirmedBooking.tickets}</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="font-semibold text-[#1C1917]">Total paid</span>
              <span className="font-bold text-[#1C1917]">
                {formatCurrency(confirmedBooking.total_price)}
              </span>
            </div>
          </div>

          <div className="flex gap-2.5">
            <Link
              to="/my-bookings"
              onClick={handleResetAndClose}
              className="flex-1 rounded-md bg-[#1C1917] px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#C8331D]"
            >
              Go to My Bookings
            </Link>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="rounded-md border border-[#D6CFC2] px-4 py-2.5 text-sm font-medium text-[#44403C] transition hover:border-[#1C1917]"
            >
              Close
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="border-b border-dashed border-[#D6CFC2] pb-4">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#78716C]">
              {meta.label}
            </span>
            <h3 className="mt-1 font-display text-2xl font-semibold leading-snug text-[#1C1917]">
              {event.name}
            </h3>
            <div className="mt-2 space-y-1 text-xs text-[#57534E]">
              <p className="flex items-center gap-1.5">
                <MapPinIcon className="h-3.5 w-3.5 text-[#78716C]" />
                {event.venue}
              </p>
              <p className="flex items-center gap-1.5">
                <CalendarIcon className="h-3.5 w-3.5 text-[#78716C]" />
                {formatEventDate(event.event_date)} · {formatEventTime(event.event_date)}
              </p>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-md border border-[#EBD0C7] bg-[#FBF0EC] px-3 py-2 text-xs text-[#8C2D19]">
              <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#44403C]">Number of tickets</span>
              <span className="font-mono text-[#78716C]">{maxSeats} left</span>
            </div>

            <div className="flex items-center justify-between rounded-md border border-[#D6CFC2] bg-[#FAF8F5] p-1.5">
              <button
                type="button"
                disabled={safeCount <= 1 || submitting}
                onClick={() => setTickets(Math.max(1, safeCount - 1))}
                aria-label="Decrease tickets"
                className="flex h-9 w-9 items-center justify-center rounded border border-[#D6CFC2] bg-white text-[#1C1917] transition hover:border-[#1C1917] active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <MinusIcon className="h-4 w-4" />
              </button>

              <span
                key={safeCount}
                className="animate-qty-pop font-mono text-xl font-semibold tabular-nums text-[#1C1917]"
              >
                {safeCount}
              </span>

              <button
                type="button"
                disabled={safeCount >= maxSeats || submitting}
                onClick={() => setTickets(Math.min(maxSeats, safeCount + 1))}
                aria-label="Increase tickets"
                className="flex h-9 w-9 items-center justify-center rounded border border-[#D6CFC2] bg-white text-[#1C1917] transition hover:border-[#1C1917] active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <PlusIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-2 grid grid-cols-4 gap-2">
              {[1, 2, 4, 6].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={preset > maxSeats || submitting}
                  onClick={() => setTickets(preset)}
                  className={`rounded border py-1.5 font-mono text-xs transition active:scale-95 ${
                    safeCount === preset
                      ? 'border-[#1C1917] bg-[#1C1917] text-white'
                      : 'border-[#D6CFC2] bg-white text-[#57534E] hover:border-[#1C1917] disabled:cursor-not-allowed disabled:opacity-40'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-[#E5E0D7] bg-[#FAF8F5] px-4 py-3 text-sm">
            <div className="flex justify-between text-[#57534E]">
              <span>
                {formatCurrency(event.ticket_price)} × {safeCount}
              </span>
              <span>{formatCurrency(totalPrice)}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t border-dashed border-[#D6CFC2] pt-2">
              <span className="font-semibold text-[#1C1917]">Total</span>
              <span
                key={totalPrice}
                className="animate-qty-pop font-display text-2xl font-semibold text-[#1C1917]"
              >
                {formatCurrency(totalPrice)}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting || maxSeats < 1}
            onClick={handleConfirmBooking}
            className="w-full rounded-md bg-[#C8331D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#A52815] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? 'Booking...'
              : `Confirm booking — ${formatCurrency(totalPrice)}`}
          </button>
        </div>
      )}
    </Modal>
  );
}
