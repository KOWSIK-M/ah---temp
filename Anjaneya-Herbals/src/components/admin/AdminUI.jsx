import React from 'react';
import { LeafSprig } from '../Apothecary';

/**
 * Shared admin UI — "the apothecary's ledger".
 * Presentational only: page heads, status stamp-pills,
 * empty / loading states in brand voice.
 */

export function LedgerHead({ eyebrow = "The apothecary's ledger", title, sub, children }) {
  return (
    <div className="ledger-head mb-5 lg:mb-7">
      <div className="min-w-0">
        <p className="eyebrow flex items-center gap-2">
          <LeafSprig className="h-4 w-4 shrink-0" /> {eyebrow}
        </p>
        <h1 className="ledger-title mt-1.5">{title}</h1>
        {sub && <p className="ledger-sub">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  );
}

const STATUS_TONES = {
  DELIVERED: 'status-moss', PAID: 'status-moss', ACTIVE: 'status-moss',
  IN_STOCK: 'status-moss', COMPLETED: 'status-moss', SUCCESS: 'status-moss',
  CONFIRMED: 'status-sage', PROCESSING: 'status-sage', SHIPPED: 'status-clay',
  PENDING: 'status-gold', LOW_STOCK: 'status-gold', PARTIAL: 'status-gold',
  COD: 'status-clay', UNPAID: 'status-terracotta', FAILED: 'status-red',
  CANCELLED: 'status-red', OUT_OF_STOCK: 'status-red', EXPIRED: 'status-red',
  REFUNDED: 'status-neutral', INACTIVE: 'status-neutral', DRAFT: 'status-neutral',
};

export function StatusPill({ status, label, className = '' }) {
  const key = String(status || '').toUpperCase().replace(/[\s-]+/g, '_');
  const tone = STATUS_TONES[key] || 'status-neutral';
  const text = label || String(status || '—').replace(/_/g, ' ');
  return <span className={`status-pill ${tone} ${className}`}>{text}</span>;
}

export function LedgerEmpty({ title, sub, children }) {
  return (
    <div className="letter-paper rounded-2xl px-6 py-12 text-center">
      <LeafSprig className="mx-auto h-11 w-11 text-brand-sage" />
      <h3 className="mt-4 font-serif text-2xl font-semibold text-brand-moss">{title}</h3>
      {sub && <p className="hand-note mx-auto mt-2 max-w-md text-[15px]">{sub}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
      <p className="label-caption mt-8">Anjaneya Herbals · Since 2003 · Mfg. Lic. No. A-1511/Ayur</p>
    </div>
  );
}

export function LedgerLoading({ label = 'Opening the ledger…' }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center" role="status" aria-live="polite">
      <LeafSprig className="h-10 w-10 animate-pulse text-brand-moss" />
      <p className="hand-note mt-4 text-lg">{label}</p>
    </div>
  );
}

export function StatLedgerCard({ label, value, sub, icon, tone = 'text-brand-moss bg-brand-moss/10 border-brand-moss/25', stamp }) {
  return (
    <div className="ledger-card ledger-lines relative overflow-hidden p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="label-caption">{label}</p>
        {icon && (
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border ${tone}`}>{icon}</span>
        )}
      </div>
      <p className="ledger-num mt-2 text-3xl leading-none sm:text-4xl">{value}</p>
      {sub && <p className="mt-2 text-[13px] text-brand-earth/60">{sub}</p>}
      {stamp && <span className="stamp stamp-moss absolute bottom-3 right-3 hidden sm:inline-flex">{stamp}</span>}
    </div>
  );
}
