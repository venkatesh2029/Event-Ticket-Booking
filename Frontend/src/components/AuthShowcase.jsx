import { AUTH_HERO_IMAGE } from '../utils/eventMedia';

export default function AuthShowcase() {
  return (
    <aside className="relative hidden lg:flex min-h-[540px] flex-col justify-between overflow-hidden rounded-2xl bg-[#111110] text-white shadow-[0_24px_60px_-24px_rgba(17,17,16,0.4)]">
      <img
        src={AUTH_HERO_IMAGE}
        alt="Live outdoor music festival crowd at night"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0C0A09]/92 via-[#0C0A09]/40 to-[#0C0A09]/30" />

      <div className="relative z-10 p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium tracking-wide text-white/95 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
          Live Box Office
        </span>
      </div>

      <div className="relative z-10 p-8">
        <h2 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-white">
          Good nights start with the right ticket.
        </h2>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/80">
          Concerts, conferences, floodlit cricket, and stage drama across your city. Book directly, keep your digital passes ready, and cancel any time before doors open.
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-4 text-xs text-white/80">
          <span>Hyderabad · Visakhapatnam · Vijayawada</span>
          <span className="font-mono text-[11px] text-white/65">No booking fees</span>
        </div>
      </div>
    </aside>
  );
}
