import { useEffect, useState } from 'react';
import { getEventImage } from '../utils/eventMedia';
import {
  formatCurrency,
  formatEventDate,
  formatEventTime,
  getCategoryMeta,
} from '../utils/formatters';
import { CalendarIcon, MapPinIcon } from './Icons';

export default function FeaturedSpotlight({ events, onSelectBook, onSelectDetails }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = events.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (count <= 1 || paused) return undefined;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 6000);
    return () => window.clearInterval(id);
  }, [count, paused]);

  if (count === 0) return null;

  const current = events[safeIndex];
  const meta = getCategoryMeta(current.category);
  const isLow = current.seats_available > 0 && current.seats_available <= 15;

  return (
    <section
      aria-label="Featured upcoming events"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative mb-10 overflow-hidden rounded-2xl bg-[#111110] text-white shadow-[0_24px_60px_-24px_rgba(17,17,16,0.45)]"
    >
      {/* Cross-fading full-bleed photography */}
      <div className="relative h-[380px] sm:h-[440px] lg:h-[470px]">
        {events.map((ev, idx) => (
          <img
            key={ev.id}
            src={getEventImage(ev)}
            alt={ev.name}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-out ${
              idx === safeIndex
                ? 'scale-[1.03] opacity-100'
                : 'scale-100 opacity-0 pointer-events-none'
            }`}
          />
        ))}

        {/* Editorial natural vignette scrims */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C0A09]/92 via-[#0C0A09]/40 to-[#0C0A09]/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C0A09]/78 via-[#0C0A09]/25 to-transparent" />

        {/* Top strip: label + slide counter */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-6 pt-5 sm:px-9 sm:pt-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium tracking-wide text-white/95 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E11D48] animate-live-dot" />
            Featured this season
          </div>

          {count > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous featured event"
                onClick={() => setActiveIndex((safeIndex - 1 + count) % count)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white/90 backdrop-blur-md transition hover:bg-white hover:text-[#111110] active:scale-95"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Next featured event"
                onClick={() => setActiveIndex((safeIndex + 1) % count)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white/90 backdrop-blur-md transition hover:bg-white hover:text-[#111110] active:scale-95"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Bottom content */}
        <div
          key={current.id}
          className="page-enter absolute inset-x-0 bottom-0 px-6 pb-7 sm:px-9 sm:pb-9"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-white/85">
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                  {meta.label}
                </span>
                <span className="font-mono text-[11px] text-white/70">
                  {current.event_code}
                </span>
                {isLow && (
                  <span className="rounded-full bg-[#F59E0B]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#111110]">
                    Only {current.seats_available} left
                  </span>
                )}
              </div>

              <h1 className="mt-3 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl">
                {current.name}
              </h1>

              {current.description && (
                <p className="mt-2.5 line-clamp-2 max-w-xl text-sm leading-relaxed text-white/80">
                  {current.description}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-white/85 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarIcon className="h-4 w-4 text-white/70" />
                  {formatEventDate(current.event_date)} · {formatEventTime(current.event_date)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPinIcon className="h-4 w-4 text-white/70" />
                  {current.venue}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="mr-1 text-left lg:text-right">
                <p className="text-[11px] uppercase tracking-wider text-white/65">
                  From
                </p>
                <p className="font-display text-2xl font-semibold leading-none text-white sm:text-3xl">
                  {formatCurrency(current.ticket_price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectBook(current)}
                className="rounded-full bg-[#D92D20] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-black/30 transition hover:bg-[#B42318] active:scale-95"
              >
                Book tickets
              </button>
              <button
                type="button"
                onClick={() => onSelectDetails(current)}
                className="rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20 active:scale-95"
              >
                Details
              </button>
            </div>
          </div>

          {/* Slide indicators */}
          {count > 1 && (
            <div className="mt-6 flex items-center gap-2">
              {events.map((ev, idx) => (
                <button
                  key={ev.id}
                  type="button"
                  aria-label={`View featured event ${idx + 1}: ${ev.name}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    idx === safeIndex
                      ? 'w-10 bg-white'
                      : 'w-4 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
