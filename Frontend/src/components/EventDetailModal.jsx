import Modal from './Modal';
import { getEventImage } from '../utils/eventMedia';
import {
  formatCurrency,
  formatEventDate,
  formatEventTime,
  getCategoryMeta,
} from '../utils/formatters';
import { CalendarIcon, ClockIcon, MapPinIcon, TicketIcon } from './Icons';

export default function EventDetailModal({ event, nowMs, isOpen, onClose, onBook }) {
  if (!event) return null;

  const meta = getCategoryMeta(event.category);
  const isPast = new Date(event.event_date).getTime() <= nowMs;
  const isSoldOut = event.seats_available <= 0;
  const isLow = !isPast && !isSoldOut && event.seats_available <= 15;
  const isDisabled = isPast || isSoldOut;

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-xl">
      <div className="-mx-6 -mt-5">
        <div className="relative h-56 overflow-hidden bg-[#111110] sm:h-64">
          <img
            src={getEventImage(event)}
            alt={event.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/15" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/70 active:scale-95"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>

          <div className="absolute bottom-4 left-6 right-6 text-white">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 uppercase tracking-wider backdrop-blur-sm">
                {meta.label}
              </span>
              <span className="font-mono text-white/75">{event.event_code}</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-semibold leading-tight sm:text-3xl">
              {event.name}
            </h2>
          </div>
        </div>

        <div className="px-6 py-5">
          <div className="grid grid-cols-1 gap-3 border-b border-[#E5E0D7] pb-5 text-sm text-[#44403C] sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <CalendarIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#78716C]" />
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#78716C]">Date</p>
                <p className="font-medium text-[#1C1917]">{formatEventDate(event.event_date)}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#78716C]" />
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#78716C]">Doors / Start</p>
                <p className="font-medium text-[#1C1917]">{formatEventTime(event.event_date)}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 sm:col-span-2">
              <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#78716C]" />
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#78716C]">Venue</p>
                <p className="font-medium text-[#1C1917]">{event.venue}</p>
              </div>
            </div>
          </div>

          <div className="py-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
              About this event
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#44403C]">
              {event.description ||
                'Join us live at the venue for an unforgettable experience. Reserve your seats now to guarantee entry.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E0D7] pt-5">
            <div>
              <p className="text-xs text-[#78716C]">
                {isPast
                  ? 'Event has started'
                  : isSoldOut
                    ? 'Sold out'
                    : isLow
                      ? `Only ${event.seats_available} seats remaining`
                      : `${event.seats_available} seats available`}
              </p>
              <p className="font-display text-2xl font-semibold text-[#1C1917]">
                {formatCurrency(event.ticket_price)}
                <span className="ml-1 font-sans text-xs font-normal text-[#78716C]">/ ticket</span>
              </p>
            </div>

            <button
              type="button"
              disabled={isDisabled}
              onClick={() => {
                onClose();
                onBook(event);
              }}
              className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition active:scale-95 ${
                isDisabled
                  ? 'cursor-not-allowed bg-[#EFEAE2] text-[#A8A29E]'
                  : 'bg-[#D92D20] text-white hover:bg-[#B42318]'
              }`}
            >
              <TicketIcon className="h-4 w-4" />
              {isPast ? 'Closed' : isSoldOut ? 'Sold out' : 'Book tickets'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
