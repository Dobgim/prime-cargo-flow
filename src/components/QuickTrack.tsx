import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowRight, CalendarClock, Loader2, MapPin, PackageSearch } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { getShipment } from '../lib/db';
import { STATUS_LABEL, statusClasses } from '../lib/status';
import type { Shipment } from '../lib/types';

const STEPS = ['Picked Up', 'Processing', 'In Transit', 'Delivered'];
const STEP_OF: Record<string, number> = { PENDING: 0, 'PICKED UP': 1, 'IN TRANSIT': 2, 'OUT FOR DELIVERY': 2, DELIVERED: 3 };

type State = { kind: 'idle' } | { kind: 'loading' } | { kind: 'error'; msg: string } | { kind: 'found'; s: Shipment };

/** Glass tracking card used in the home hero. */
export function QuickTrack() {
  const [value, setValue] = useState('');
  const [state, setState] = useState<State>({ kind: 'idle' });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const id = value.trim().toUpperCase();
    if (!id) return;
    setState({ kind: 'loading' });
    const [s] = await Promise.all([getShipment(id).catch(() => null), new Promise((r) => setTimeout(r, 500))]);
    setState(s ? { kind: 'found', s } : { kind: 'error', msg: `No shipment found for "${id}". Please check the ID and try again.` });
  }

  return (
    <div className="glass relative overflow-hidden rounded-3xl p-6 shadow-2xl shadow-black/40 sm:p-7">
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-signal-500/30 blur-3xl" />
      <div className="relative">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-mint-400">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-mint-400" />
          </span>
          Live tracking
        </div>
        <h3 className="mt-3 text-2xl font-bold text-white">Track your shipment</h3>
        <p className="mt-1 text-sm text-ink-300">Enter your tracking number for real-time updates.</p>

        <form onSubmit={onSubmit} className="mt-5 flex gap-2">
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. PC-2026-8NQ6K2"
            className="field-dark font-mono uppercase placeholder:font-sans placeholder:normal-case"
            aria-label="Tracking number"
          />
          <button type="submit" className="btn-primary shrink-0 !px-5" aria-label="Track">
            {state.kind === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <div className="mt-5 min-h-[150px]">
          <AnimatePresence mode="wait">
            {state.kind === 'idle' && (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative overflow-hidden rounded-2xl">
                <img src="/images/earth-network.jpg" alt="Global shipping network at night" className="h-[150px] w-full object-cover opacity-70" />
                <div className="absolute inset-0 flex items-end bg-linear-to-t from-ink-950/90 to-transparent p-4">
                  <span className="flex items-center gap-2 text-sm text-ink-200">
                    <PackageSearch className="h-4 w-4 text-signal-400" /> Your shipment details will appear here
                  </span>
                </div>
              </motion.div>
            )}
            {state.kind === 'loading' && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                {[80, 60, 90].map((w) => (
                  <div
                    key={w}
                    style={{ width: `${w}%` }}
                    className="animate-shimmer h-4 rounded-full bg-[linear-gradient(90deg,rgba(255,255,255,0.05),rgba(255,255,255,0.15),rgba(255,255,255,0.05))] bg-[length:200%_100%]"
                  />
                ))}
                <p className="pt-2 text-xs text-ink-400">Locating shipment on the global network...</p>
              </motion.div>
            )}
            {state.kind === 'error' && (
              <motion.div
                key="error"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }}
                exit={{ opacity: 0 }}
                className="flex gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
              >
                <AlertCircle className="h-5 w-5 shrink-0" /> {state.msg}
              </motion.div>
            )}
            {state.kind === 'found' && <Result key={state.s.id} s={state.s} />}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Result({ s }: { s: Shipment }) {
  const active = STEP_OF[s.status] ?? 1;
  const latest = s.events[0];
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-sm font-semibold text-white">{s.id}</span>
        <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ${statusClasses(s.status, true)}`}>
          {STATUS_LABEL[s.status] ?? s.status}
        </span>
      </div>
      <div className="flex items-center gap-2 text-sm text-ink-200">
        <span className="font-semibold text-white">{s.origin}</span>
        <ArrowRight className="h-4 w-4 text-signal-400" />
        <span className="font-semibold text-white">{s.destination}</span>
      </div>

      <div className="flex items-center">
        {STEPS.map((label, i) => (
          <div key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1 * i }}
                className={`h-3 w-3 rounded-full ${i < active ? 'bg-mint-400' : i === active ? 'bg-signal-500 ring-4 ring-signal-500/30' : 'bg-white/15'}`}
              />
              <span className={`text-[10px] ${i === active ? 'font-semibold text-signal-400' : 'text-ink-400'}`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className="mx-1 mb-4 h-0.5 flex-1 overflow-hidden rounded bg-white/10">
                <motion.div
                  className="h-full bg-mint-400"
                  initial={{ width: 0 }}
                  animate={{ width: i < active ? '100%' : '0%' }}
                  transition={{ delay: 0.15 * i + 0.2, duration: 0.5 }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {latest && (
        <p className="flex gap-2 rounded-xl bg-white/5 p-3 text-xs text-ink-200">
          <MapPin className="h-4 w-4 shrink-0 text-signal-400" /> {latest.loc} — {latest.time}
        </p>
      )}
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 text-ink-300">
          <CalendarClock className="h-4 w-4" /> Est. delivery
        </span>
        <span className="font-semibold text-white">{s.eta || '—'}</span>
      </div>
      <Link to={`/track?id=${encodeURIComponent(s.id)}`} className="btn-primary w-full">
        View full tracking details <ArrowRight className="h-4 w-4" />
      </Link>
    </motion.div>
  );
}
