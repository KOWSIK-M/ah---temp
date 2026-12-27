import React from 'react';

/**
 * Signature motif — "A letter from the apothecary".
 * Shared pieces: a hand-drawn leaf sprig, the journey thread
 * (ground in Vijayawada → packed by hand → on its way → your door),
 * packet-label captions and falling leaves for order success.
 * Decorative only; all copy uses real facts.
 */

export function LeafSprig({ className = 'h-6 w-6', strokeWidth = 1.6 }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M24 44 C23 32 23 18 26 5" />
      <path d="M24.5 34 C17 33 12.5 28.5 11.5 21 C18.5 21.5 23 26 24.5 34 Z" />
      <path d="M25 26 C32.5 25.5 37 21 38 13.5 C31 14 26.5 18.5 25 26 Z" />
      <path d="M25.8 17 C20.5 15.5 17.5 11.5 17.2 6 C22 7.2 25 11.5 25.8 17 Z" />
    </svg>
  );
}

export function LeafMark({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.5c4.6 2.2 6.4 6.2 5.2 10.4C16 17.6 12.4 20 8.2 19.6 6.8 15.4 8.2 6.9 12 2.5Z" opacity="0.92" />
      <path d="M7.4 20.8c.8-5.4 3-10.4 6.8-14.6" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

/**
 * The herb's journey as a dashed hand-drawn thread with leaf nodes.
 * steps: [{label, sub}] · current: 1-based index of active step.
 * Completed nodes fill moss, active node pulses terracotta.
 */
export function JourneyThread({ steps, current = 1, className = '' }) {
  const n = steps.length;
  return (
    <ol className={`relative flex items-start justify-between ${className}`} aria-label="Order journey">
      {/* thread line behind nodes */}
      <svg className="pointer-events-none absolute left-[10%] right-[10%] top-[19px] h-3 w-[80%]" viewBox="0 0 400 12" preserveAspectRatio="none" aria-hidden="true">
        <path d="M2 8 C 90 2, 160 11, 230 6 S 360 3, 398 7" fill="none"
          stroke="rgb(126 155 122 / 0.55)" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
        <path d="M2 8 C 90 2, 160 11, 230 6 S 360 3, 398 7" fill="none"
          stroke="#B44A21" strokeWidth="2.4" strokeLinecap="round"
          strokeDasharray="420" strokeDashoffset={420 - (420 * Math.max(0, current - 1)) / Math.max(1, n - 1)}
          style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.22,1,0.36,1)' }} />
      </svg>
      {steps.map((s, i) => {
        const state = i + 1 < current ? 'done' : i + 1 === current ? 'active' : 'todo';
        return (
          <li key={s.label} className="relative z-10 flex w-1/3 flex-col items-center px-1 text-center" aria-current={state === 'active' ? 'step' : undefined}>
            <span className={`grid h-10 w-10 place-items-center rounded-full border-2 transition-all duration-500 ${
              state === 'done' ? 'border-brand-moss bg-brand-moss text-brand-cream'
              : state === 'active' ? 'border-brand-terracotta bg-[#FBEEE3] text-brand-terracotta shadow-[0_0_0_6px_rgb(180_74_33/0.14)]'
              : 'border-brand-sage/50 bg-brand-cream text-brand-sage'
            }`}>
              <LeafMark className="h-4.5 w-4.5" />
            </span>
            <span className={`mt-2.5 font-serif text-[15px] leading-tight sm:text-base ${state === 'todo' ? 'text-brand-earth/45' : 'text-brand-moss'}`}>{s.label}</span>
            {s.sub && <span className={`mt-0.5 text-[11px] leading-snug ${state === 'todo' ? 'text-brand-earth/40' : 'text-brand-earth/60'}`}>{s.sub}</span>}
          </li>
        );
      })}
    </ol>
  );
}

/** Packet-label header strip: brand + licence, like the printed packet. */
export function PacketLabelHead({ title = 'Anjaneya Herbals', right = 'Mfg. Lic. No. A-1511/Ayur' }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-brand-moss">
        <LeafSprig className="h-6 w-6 shrink-0" />
        <span className="font-serif text-lg font-semibold leading-none">{title}</span>
      </span>
      <span className="label-caption text-right">{right}</span>
    </div>
  );
}

/** Falling leaves for order success (CSS only, reduced-motion safe). */
export function FallingLeaves({ count = 14 }) {
  const leaves = Array.from({ length: count }, (_, i) => ({
    left: `${(i * 71) % 100}%`,
    delay: `${(i % 7) * 0.32}s`,
    fall: `${3.2 + (i % 5) * 0.55}s`,
    drift: `${((i % 5) - 2) * 34}px`,
    size: 13 + (i % 4) * 5,
    tone: ['text-brand-sage', 'text-brand-olive', 'text-brand-yellow', 'text-brand-terracotta/70'][i % 4],
  }));
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-64 overflow-hidden" aria-hidden="true">
      {leaves.map((l, i) => (
        <span key={i} className={`leaf-drift absolute top-0 ${l.tone}`}
          style={{ left: l.left, animationDelay: l.delay, '--fall': l.fall, '--drift': l.drift }}>
          <span style={{ display: 'block', width: l.size, height: l.size }}>
            <LeafMark className="h-full w-full" />
          </span>
        </span>
      ))}
    </div>
  );
}

/* The original spice scatter: cinnamon, cardamom, clove, star anise, black
   pepper cutouts drifting behind a section — brought back at the owner's
   request. Decorative only; parent section needs relative + overflow-hidden. */
const SPICES = [
  { src: '/cinnamon.webp', cls: 'left-[4%] top-[8%] w-20 rotate-[24deg] sm:w-28' },
  { src: '/star-anise.webp', cls: 'right-[6%] top-[6%] w-14 -rotate-12 sm:w-20' },
  { src: '/cardamom.webp', cls: 'left-[10%] bottom-[10%] w-16 rotate-12 sm:w-24' },
  { src: '/clove.webp', cls: 'right-[12%] bottom-[14%] w-12 rotate-[40deg] sm:w-16' },
  { src: '/black-pepper.jpg', cls: 'left-[46%] top-[4%] w-12 -rotate-45 mix-blend-multiply sm:w-16' },
  { src: '/turmeric.webp', cls: 'right-[38%] bottom-[4%] hidden w-20 rotate-[18deg] md:block' },
  { src: '/star-anise.webp', cls: 'left-[30%] bottom-[22%] hidden w-12 rotate-45 lg:block' },
  { src: '/cinnamon.webp', cls: 'right-[26%] top-[30%] hidden w-16 -rotate-[30deg] lg:block' },
];

export function SpiceScatter({ className = '', opacity = 'opacity-[0.13]' }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {SPICES.map((s, i) => (
        <img key={i} src={s.src} alt="" loading="lazy" decoding="async"
          className={`absolute select-none ${opacity} ${s.cls}`} />
      ))}
    </div>
  );
}
