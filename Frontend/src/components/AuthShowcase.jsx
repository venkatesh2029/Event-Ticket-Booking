import PosterArt from './PosterArt';

export default function AuthShowcase() {
  return (
    <aside className="hidden lg:flex flex-col justify-between overflow-hidden rounded-xl border border-[#E5E0D7] bg-[#1C1917] text-[#FAF8F5]">
      <div className="relative h-56 overflow-hidden border-b border-white/10">
        <PosterArt category="concert" className="h-full w-full" />
        <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-[#FAF8F5]/80">
          <span>Box Office · Est. 2026</span>
          <span>Admit One</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#E07A5F]">
            Live Ticket Desk
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-snug tracking-tight text-white">
            Find your seat before the lights go down.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#D6D3D1]">
            Browse upcoming concerts, conferences, stadium matches, and stage performances across your city. Book directly, keep your digital passes in one place, and cancel any time before doors open.
          </p>
        </div>

        <div className="mt-8 border-t border-dashed border-white/20 pt-5">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#A8A29E]">
              Featured categories
            </span>
            <span className="text-xs text-[#E7E5E4]">
              Concerts · Talks · Sports · Theatre
            </span>
          </div>
          <p className="mt-2 text-xs text-[#A8A29E]">
            Live seat counts update as soon as you book or cancel.
          </p>
        </div>
      </div>
    </aside>
  );
}
