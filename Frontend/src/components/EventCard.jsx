import PosterArt from './PosterArt';
import {
  formatCurrency,
  formatEventTime,
  formatShortDateParts,
  getCategoryMeta,
} from '../utils/formatters';
import { MapPinIcon } from './Icons';

export default function EventCard({ event, nowMs, onSelectBook, index = 0 }) {
  const meta = getCategoryMeta(event.category);
  const dateParts = formatShortDateParts(event.event_date);

  const isPast = new Date(event.event_date).getTime() <= nowMs;
  const isSoldOut = event.seats_available <= 0;
  const isLowSeats = !isPast && !isSoldOut && event.seats_available <= 15;
  const isDisabled = isPast || isSoldOut;
  const staggerDelay = Math.min(index, 8) * 55;

  return (
    <article
      style={{ animationDelay: `${staggerDelay}ms` }}
      className="card-reveal group flex flex-col overflow-hidden rounded-xl border border-[#E5E0D7] bg-white transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#C8C0B2] hover:shadow-[0_12px_28px_-12px_rgba(28,25,23,0.16)]"
    >
      {/* Matte letterpress poster block */}
      <div className="relative h-36 overflow-hidden border-b border-[#E5E0D7]">
        <PosterArt category={event.category} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]" />

        <div className="absolute inset-x-4 top-3.5 flex items-center justify-between">
          <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-[#FAF8F5]/90">
            {meta.label}
          </span>
          <span className="rounded bg-[#1C1917]/55 px-2 py-0.5 font-mono text-[10px] text-[#FAF8F5]">
            {event.event_code}
          </span>
        </div>

        <div className="absolute bottom-3.5 left-4 flex items-baseline gap-2 text-[#FAF8F5]">
          <span className="font-display text-3xl font-semibold leading-none">
            {dateParts.day}
          </span>
          <div className="leading-tight">
            <p className="font-mono text-[10px] uppercase tracking-widest">
              {dateParts.month} {dateParts.year}
            </p>
            <p className="text-[11px] text-[#FAF8F5]/80">
              {dateParts.weekday}, {formatEventTime(event.event_date)}
            </p>
          </div>
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-xl font-semibold leading-snug tracking-tight text-[#1C1917]">
            {event.name}
          </h3>
        </div>

        <p className="mt-2 flex items-center gap-1.5 text-xs text-[#57534E]">
          <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-[#78716C]" />
          <span className="truncate">{event.venue}</span>
        </p>

        {event.description && (
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#78716C]">
            {event.description}
          </p>
        )}

        {/* Printed stub dashed footer */}
        <div className="mt-auto pt-4">
          <div className="border-t border-dashed border-[#D6CFC2] pt-3.5">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span
                className={`inline-flex items-center gap-1.5 font-medium ${
                  isPast
                    ? 'text-[#78716C]'
                    : isSoldOut
                      ? 'text-[#C8331D]'
                      : isLowSeats
                        ? 'text-[#92400E]'
                        : 'text-[#166534]'
                }`}
              >
                {!isPast && !isSoldOut && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isLowSeats
                        ? 'animate-live-dot bg-[#D97706]'
                        : 'bg-[#166534]'
                    }`}
                  />
                )}
                {isPast
                  ? 'Event has started'
                  : isSoldOut
                    ? 'Sold out'
                    : isLowSeats
                      ? `Only ${event.seats_available} seats left`
                      : `${event.seats_available} seats available`}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                  Ticket
                </p>
                <p className="text-lg font-bold tracking-tight text-[#1C1917]">
                  {formatCurrency(event.ticket_price)}
                </p>
              </div>

              <button
                type="button"
                disabled={isDisabled}
                onClick={() => onSelectBook(event)}
                className={`rounded-md px-5 py-2 text-xs font-semibold tracking-wide transition-all duration-200 ${
                  isDisabled
                    ? 'cursor-not-allowed border border-[#E5E0D7] bg-[#F5F2EC] text-[#A8A29E]'
                    : 'bg-[#1C1917] text-white hover:bg-[#C8331D] active:scale-95'
                }`}
              >
                {isPast ? 'Closed' : isSoldOut ? 'Sold out' : 'Book tickets'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
