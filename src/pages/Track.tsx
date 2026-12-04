import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowRight, Download, Loader2, MapPin, Printer, Route, Search } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { PageHero } from '../components/PageHero';
import { ShipmentMap } from '../components/ShipmentMap';
import { getShipment } from '../lib/db';
import { PROGRESS_STEPS, STATUS_LABEL, STATUS_PCT, statusClasses } from '../lib/status';
import type { Shipment } from '../lib/types';

type View = { kind: 'idle' } | { kind: 'loading' } | { kind: 'notfound'; id: string } | { kind: 'found'; s: Shipment };

export default function Track() {
  const [params, setParams] = useSearchParams();
  const [input, setInput] = useState(params.get('id') ?? '');
  const [view, setView] = useState<View>({ kind: 'idle' });
  const [liveStatus, setLiveStatus] = useState('PENDING');
  const resultRef = useRef<HTMLDivElement>(null);

  const lookup = useCallback(async (raw: string) => {
    const id = raw.trim().toUpperCase();
    if (!id) return;
    setView({ kind: 'loading' });
    const [s] = await Promise.all([getShipment(id).catch(() => null), new Promise((r) => setTimeout(r, 600))]);
    if (!s) {
      setView({ kind: 'notfound', id });
      return;
    }
    setLiveStatus(s.status);
    setView({ kind: 'found', s });
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250);
  }, []);

  // Auto-track from ?id= (also used by links in notification emails).
  useEffect(() => {
    const id = params.get('id');
    if (id) lookup(id);
  }, [params, lookup]);

  // Poll for live status changes every 4 seconds.
  const foundId = view.kind === 'found' ? view.s.id : null;
  useEffect(() => {
    if (!foundId) return;
    const t = setInterval(async () => {
      const fresh = await getShipment(foundId).catch(() => null);
      if (fresh) setLiveStatus(fresh.status);
    }, 4000);
    return () => clearInterval(t);
  }, [foundId]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const id = input.trim().toUpperCase();
    if (!id) return;
    if (params.get('id')?.toUpperCase() === id) lookup(id);
    else setParams({ id });
  }

  return (
    <>
      <PageHero
        crumb="Track Package"
        image="/images/earth-network.jpg"
        title={
          <>
            Track your <span className="text-signal-500">shipment</span>
          </>
        }
        subtitle="Live route map, delivery progress and full tracking history."
      >
        <motion.form
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass mt-10 flex max-w-2xl flex-col gap-3 rounded-3xl p-3 sm:flex-row"
        >
          <label className="relative flex-1">
            <span className="sr-only">Tracking number</span>
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter tracking number, e.g. PC-2026-8NQ6K2"
              className="h-14 w-full rounded-2xl bg-white/5 pl-12 pr-4 font-mono text-white uppercase outline-none ring-1 ring-white/10 placeholder:font-sans placeholder:normal-case placeholder:text-ink-400 focus:ring-2 focus:ring-signal-500"
            />
          </label>
          <button type="submit" className="btn-primary h-14 !rounded-2xl !px-8">
            {view.kind === 'loading' ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Track <ArrowRight className="h-4 w-4" /></>}
          </button>
        </motion.form>
      </PageHero>

      <section ref={resultRef} className="scroll-mt-20 bg-sand-50 py-16 sm:py-20">
        <div className="container-x">
          <AnimatePresence mode="wait">
            {view.kind === 'idle' && <Idle key="idle" />}
            {view.kind === 'loading' && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center py-16 text-ink-500">
                <div className="relative h-16 w-16">
                  <span className="absolute inset-0 animate-ping rounded-full bg-signal-500/30" />
                  <span className="absolute inset-3 grid place-items-center rounded-full bg-signal-500 text-white">
                    <Route className="h-5 w-5" />
                  </span>
                </div>
                <p className="mt-6 font-medium">Locating your shipment on the global network...</p>
              </motion.div>
            )}
            {view.kind === 'notfound' && (
              <motion.div
                key="nf"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-auto flex max-w-xl gap-4 rounded-3xl border border-red-500/20 bg-white p-6 shadow-sm"
              >
                <AlertCircle className="h-6 w-6 shrink-0 text-red-500" />
                <div>
                  <p className="font-semibold">We could not find shipment “{view.id}”.</p>
                  <p className="mt-1 text-sm text-ink-500">
                    Please verify the tracking number and try again, or{' '}
                    <Link to="/contact" className="font-semibold text-signal-600 underline-offset-4 hover:underline">
                      contact support
                    </Link>
                    .
                  </p>
                </div>
              </motion.div>
            )}
            {view.kind === 'found' && <Receipt key={view.s.id} s={view.s} liveStatus={liveStatus} />}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}

function Idle() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-6 md:grid-cols-3">
      {[
        { img: '/images/port-aerial.jpg', t: 'Find your tracking ID', d: 'It is on your shipping receipt and in your confirmation email.' },
        { img: '/images/land-transport.jpg', t: 'Follow it live', d: 'See your package move along its route at real-world speed.' },
        { img: '/images/warehouse-racks.jpg', t: 'Keep a receipt', d: 'Print or download a PDF receipt with the full history.' },
      ].map((c, n) => (
        <motion.div
          key={c.t}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: n * 0.1 }}
          className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-sand-200"
        >
          <div className="h-40 overflow-hidden">
            <img src={c.img} alt="" aria-hidden className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
          </div>
          <div className="p-6">
            <span className="font-display text-sm font-semibold text-signal-500">0{n + 1}</span>
            <h3 className="mt-1 text-lg font-semibold">{c.t}</h3>
            <p className="mt-1 text-sm text-ink-500">{c.d}</p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

function Info({ l, v, accent }: { l: string; v: string; accent?: boolean }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{l}</p>
      <p className={`mt-1 break-words font-medium ${accent ? 'text-signal-600' : 'text-ink-900'}`}>{v || '--'}</p>
    </div>
  );
}

function Receipt({ s, liveStatus }: { s: Shipment; liveStatus: string }) {
  const printRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const pct = STATUS_PCT[liveStatus] ?? 0;
  const stepIdx = PROGRESS_STEPS.indexOf(liveStatus as (typeof PROGRESS_STEPS)[number]);

  async function downloadPdf() {
    if (!printRef.current) return;
    setBusy(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas-pro'), import('jspdf')]);
      const canvas = await html2canvas(printRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        ignoreElements: (node) => node.classList?.contains('pdf-skip') ?? false,
      });
      const img = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const w = pdf.internal.pageSize.getWidth();
      const h = (canvas.height * w) / canvas.width;
      const ph = pdf.internal.pageSize.getHeight();
      let left = h;
      let pos = 0;
      pdf.addImage(img, 'PNG', 0, pos, w, h);
      left -= ph;
      while (left > 0) {
        pos -= ph;
        pdf.addPage();
        pdf.addImage(img, 'PNG', 0, pos, w, h);
        left -= ph;
      }
      pdf.save(`PrimeCargoFlow_${s.id}_Receipt.pdf`);
    } catch (err) {
      console.error(err);
      alert('PDF generation failed. Try using Print instead.');
    }
    setBusy(false);
  }

  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
      <div ref={printRef} className="overflow-hidden rounded-[2rem] bg-white shadow-xl ring-1 ring-sand-200">
        {/* Header */}
        <div className="relative overflow-hidden bg-ink-950 px-6 py-7 sm:px-10">
          <img src="/images/containers.jpg" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-20" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="Prime Cargo Flow" className="h-12 w-12 rounded-xl" />
              <div>
                <p className="font-display text-lg font-bold text-white">PRIME CARGO FLOW</p>
                <p className="text-xs uppercase tracking-[0.25em] text-signal-400">Global Logistics</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wider text-ink-300">Tracking ID</p>
              <p className="font-mono text-xl font-bold text-white">{s.id}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-6 py-4 sm:px-10">
          <p className="text-sm text-ink-500">
            Service: <span className="font-semibold text-ink-900">{s.service || '--'}</span>
          </p>
          <motion.span
            key={liveStatus}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide ring-1 ${statusClasses(liveStatus)}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" /> {STATUS_LABEL[liveStatus] ?? liveStatus}
          </motion.span>
        </div>

        <div className="space-y-10 px-6 py-8 sm:px-10">
          {/* Progress */}
          <div>
            <div className="h-2.5 overflow-hidden rounded-full bg-ink-100">
              <motion.div
                className="h-full rounded-full bg-linear-to-r from-signal-500 to-mint-400"
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1 text-center text-[11px] sm:text-xs">
              {PROGRESS_STEPS.map((st, i) => (
                <span key={st} className={i <= stepIdx ? 'font-semibold text-ink-900' : 'text-ink-300'}>
                  {STATUS_LABEL[st]}
                </span>
              ))}
            </div>
          </div>

          {/* People */}
          <div className="grid gap-5 md:grid-cols-2">
            {[
              { h: 'Sender', n: s.shipperName, p: s.shipperPhone, e: s.shipperEmail, a: s.shipperAddress },
              { h: 'Receiver', n: s.receiverName, p: s.receiverPhone, e: s.receiverEmail, a: s.receiverAddress },
            ].map((x) => (
              <div key={x.h} className="rounded-2xl bg-sand-50 p-5 ring-1 ring-sand-200">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-signal-600">{x.h}</p>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <Info l="Full name" v={x.n || 'Not provided'} />
                  <Info l="Phone" v={x.p} />
                  <Info l="Email" v={x.e} />
                  <Info l="Address" v={x.a} />
                </div>
              </div>
            ))}
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-6 rounded-2xl border border-ink-100 p-5 sm:grid-cols-3 lg:grid-cols-6">
            <Info l="Origin" v={s.origin} />
            <Info l="Destination" v={s.destination} />
            <Info l="Weight" v={s.weight} />
            <Info l="Piece type" v={s.pieceType} />
            <Info l="Ship date" v={s.shipDate} />
            <Info l="Expected delivery" v={[s.eta, s.deliveryTime].filter(Boolean).join(' ')} accent />
          </div>

          {s.description && (
            <div className="rounded-2xl bg-sand-50 p-5 ring-1 ring-sand-200">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Package description</p>
              <p className="mt-1 text-ink-700">{s.description}</p>
            </div>
          )}

          {/* Map */}
          <div className="pdf-skip">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-700">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal-500 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-signal-500" />
              </span>
              Live shipment route
            </p>
            {s.origin && s.destination && <ShipmentMap shipment={s} liveStatus={liveStatus} />}
          </div>

          {/* Timeline */}
          <div>
            <h4 className="text-lg font-bold">Tracking history</h4>
            {s.events.length ? (
              <ol className="mt-5">
                {s.events.map((ev, i) => {
                  const now = i === 0 && liveStatus !== 'DELIVERED';
                  return (
                    <motion.li
                      key={`${ev.time}-${i}`}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + i * 0.08 }}
                      className="relative flex gap-4 pb-6 last:pb-0"
                    >
                      <div className="flex flex-col items-center">
                        <span className={`relative mt-1 h-3.5 w-3.5 rounded-full ring-4 ${now ? 'bg-signal-500 ring-signal-500/20' : 'bg-mint-500 ring-mint-500/15'}`}>
                          {now && <span className="absolute inset-0 animate-ping rounded-full bg-signal-500" />}
                        </span>
                        {i < s.events.length - 1 && <span className="mt-1 w-px flex-1 bg-ink-100" />}
                      </div>
                      <div>
                        <p className="text-xs text-ink-400">{ev.time}</p>
                        <p className="font-semibold text-ink-900">{ev.title}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-500">
                          <MapPin className="h-3.5 w-3.5" /> {ev.loc}
                        </p>
                      </div>
                    </motion.li>
                  );
                })}
              </ol>
            ) : (
              <p className="mt-3 text-sm italic text-ink-400">No tracking events recorded yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="no-print mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" onClick={() => window.print()} className="btn border border-ink-200 bg-white text-ink-900 hover:border-ink-900">
          <Printer className="h-4 w-4" /> Print receipt
        </button>
        <button type="button" onClick={downloadPdf} disabled={busy} className="btn-primary">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {busy ? 'Generating...' : 'Download PDF'}
        </button>
      </div>
    </motion.div>
  );
}
