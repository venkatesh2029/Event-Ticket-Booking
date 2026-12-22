import { getEventImage } from '../utils/eventMedia';
import {
  formatCurrency,
  formatEventTime,
  formatShortDateParts,
  getCategoryMeta,
} from '../utils/formatters';
import { MapPinIcon } from './Icons';

export default function EventCard({
  event,
  nowMs,
  onSelectBook,
  onSelectDetails,
  index = 0,
}) {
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
      className="card-reveal group flex flex-col overflow-hidden rounded-2xl border border-[#E7E2DA] bg-white transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#D4CCC0] hover:shadow-[0_18px_40px_-20px_rgba(28,25,23,0.22)]"
    >
      {/* Crisp photographic cover */}
      <button
        type="button"
        onClick={() => onSelectDetails?.(event)}
        aria-label={`View details for ${event.name}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-[#1C1917] text-left focus:outline-none"
      >
        <img
          src={getEventImage(event)}
          alt={event.name}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] ${
            isSoldOut || isPast ? 'grayscale-[35%] brightness-90' : ''
          }`}
        />

        {/* Subtle bottom scrim solely for legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />

        {/* Clean date tile */}
        <div className="absolute left-3.5 top-3.5 rounded-xl bg-white/95 px-2.5 py-1.5 text-center shadow-sm backdrop-blur-sm">
          <p className="font-mono text-[9px] font-semibold leading-none tracking-wider text-[#C8331D]">
            {dateParts.month}
          </p>
          <p className="mt-0.5 font-display text-lg font-semibold leading-none text-[#1C1917]">
            {dateParts.day}
          </p>
        </div>

        {/* Minimal status badge only when notable */}
        <div className="absolute right-3.5 top-3.5">
          {isPast ? (
            <span className="rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
              Started
            </span>
          ) : isSoldOut ? (
            <span className="rounded-full bg-[#111110]/85 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
              Sold out
            </span>
          ) : isLowSeats ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-2.5 py-1 text-[10px] font-bold text-[#111110] shadow-sm">
              <span className="h-1.5 w-1.5 animate-live-dot rounded-full bg-[#111110]" />
              {event.seats_available} left
            </span>
          ) : null}
        </div>

        {/* Subtle category label on bottom-left */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] font-medium text-white/95">
          <span className="rounded-full bg-black/45 px-2.5 py-0.5 text-[10px] uppercase tracking-wider backdrop-blur-sm">
            {meta.label}
          </span>
          <span className="font-mono text-[10px] text-white/80">
            {dateParts.weekday} · {formatEventTime(event.event_date)}
          </span>
        </div>
      </button>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-5">
        <button
          type="button"
          onClick={() => onSelectDetails?.(event)}
          className="text-left focus:outline-none"
        >
          <h3 className="font-display text-xl font-semibold leading-snug tracking-tight text-[#1C1917] transition group-hover:text-[#C8331D]">
            {event.name}
          </h3>
        </button>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#57534E]">
          <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-[#A8A29E]" />
          <span className="truncate">{event.venue}</span>
        </p>

        {event.description && (
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#78716C]">
            {event.description}
          </p>
        )}

        {/* Footer price + booking button */}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-3 border-t border-[#EFEAE2] pt-3.5">
            <div>
              <p className="font-display text-xl font-semibold leading-none text-[#1C1917]">
                {formatCurrency(event.ticket_price)}
              </p>
              <p
                className={`mt-1 text-[11px] font-medium ${
                  isPast
                    ? 'text-[#78716C]'
                    : isSoldOut
                      ? 'text-[#C8331D]'
                      : isLowSeats
                        ? 'text-[#B45309]'
                        : 'text-[#78716C]'
                }`}
              >
                {isPast
                  ? 'Event closed'
                  : isSoldOut
                    ? 'No seats left'
                    : `${event.seats_available} seats open`}
              </p>
            </div>

            <button
              type="button"
              disabled={isDisabled}
              onClick={() => onSelectBook(event)}
              className={`rounded-full px-5 py-2.5 text-xs font-semibold transition-all duration-200 ${
                isDisabled
                  ? 'cursor-not-allowed bg-[#F3EFE8] text-[#A8A29E]'
                  : 'bg-[#1C1917] text-white hover:bg-[#D92D20] active:scale-95'
              }`}
            >
              {isPast ? 'Closed' : isSoldOut ? 'Sold out' : 'Book now'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
