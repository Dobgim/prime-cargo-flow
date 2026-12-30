import { Download, Loader2, Printer } from 'lucide-react';
import QRCode from 'qrcode';
import { forwardRef, useEffect, useRef, useState } from 'react';
import { CONTACT, SITE_DOMAIN } from '../lib/config';
import type { Shipment } from '../lib/types';

export const trackingLink = (id: string) => `${SITE_DOMAIN}/track?id=${encodeURIComponent(id)}`;

const money = (amount: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number.isFinite(amount) ? amount : 0);

function parseDate(v: string): Date | null {
  if (!v) return null;
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T12:00:00` : v);
  return Number.isNaN(d.getTime()) ? null : d;
}

function fmtShortDate(v: string): string {
  const d = parseDate(v) ?? new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

function fmtAcceptanceDate(v: string): string {
  const d = parseDate(v) ?? new Date();
  const day = d.toLocaleDateString('en-US', { weekday: 'short' });
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${day} ${mm}/${dd}/${yyyy}`;
}

function fmtTime(v: string): string {
  if (v && /^\d{1,2}:\d{2}/.test(v.trim())) {
    const [hStr, mStr] = v.trim().split(':');
    let h = Number(hStr);
    const m = mStr.slice(0, 2);
    if (!Number.isNaN(h)) {
      const ampm = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      return `${String(h).padStart(2, '0')}:${m} ${ampm}`;
    }
  }
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function fmtWeight(raw: string): string {
  const w = raw.trim();
  if (!w) return '--';
  return /[a-z]/i.test(w) ? w : `${w} kg`;
}

function fmtTrackingSpaced(id: string): string {
  const clean = id.trim();
  if (/^\d{10,}$/.test(clean)) {
    return clean.replace(/(.{4})(?=.)/g, '$1 ');
  }
  return clean;
}

function stableDigits(seed: string, length: number): string {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let out = '';
  let val = hash >>> 0;
  while (out.length < length) {
    out += String(val % 10);
    val = Math.imul(val ^ 0x9e3779b9, 1664525) >>> 0;
  }
  return out;
}

function useQr(text: string) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    QRCode.toDataURL(text, { width: 320, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#111111', light: '#fcfcfa' } })
      .then(setSrc)
      .catch(() => setSrc(''));
  }, [text]);
  return src;
}

const RECEIPT_FONT = { fontFamily: '"Courier New", Courier, "Liberation Mono", ui-monospace, monospace' };

/** Responsive thermal POS shipping receipt branded for Prime Cargo Flow. */
export const Invoice = forwardRef<HTMLDivElement, { s: Shipment }>(function Invoice({ s }, ref) {
  const qr = useQr(trackingLink(s.id));
  const price = Number.isFinite(s.invoiceTotal) ? Math.max(0, s.invoiceTotal) : 0;
  const priceLabel = money(price);
  const trackUrl = `${SITE_DOMAIN}/track`;
  const siteHost = SITE_DOMAIN.replace(/^https?:\/\//, '');
  const ufn = `${stableDigits(s.id + '-ufn', 6)}-${stableDigits(s.id + '-ufn2', 4)}`;
  const receiptNo = `${stableDigits(s.id + '-r1', 3)}-${stableDigits(s.id + '-r2', 8)}-1-${stableDigits(s.id + '-r3', 7)}-1`;

  return (
    <div
      ref={ref}
      id="invoice"
      style={RECEIPT_FONT}
      className="mx-auto w-full max-w-[400px] overflow-hidden bg-[#fcfcfa] px-4 py-6 text-[#1a1a1a] shadow-[0_14px_40px_-14px_rgba(12,19,34,0.35)] ring-1 ring-black/10 sm:px-6 sm:py-8"
    >
      {/* Logo & Brand Header */}
      <div className="flex items-center justify-center gap-3 pb-2">
        <img
          src="/logo.png"
          alt="Prime Cargo Flow logo"
          className="h-11 w-11 shrink-0 object-contain grayscale contrast-125 sm:h-12 sm:w-12"
        />
        <div className="leading-[0.95]">
          <p className="font-sans text-[19px] font-black italic tracking-tight text-[#111111] sm:text-[22px]">
            PRIME CARGO
          </p>
          <p className="font-sans text-[19px] font-black italic tracking-tight text-[#111111] sm:text-[22px]">
            FLOW.
          </p>
        </div>
      </div>

      {/* Office / Contact Block */}
      <div className="mt-1 text-center text-[11px] leading-[1.35] uppercase tracking-[0.02em] text-[#222222] sm:text-[12px]">
        <p className="font-bold">GLOBAL PORT HUB</p>
        <p>123 CARGO AVENUE</p>
        <p>NEW YORK, NY 10001-0000</p>
        <p>{CONTACT.tollFree}</p>
      </div>

      {/* Date / Time Row */}
      <div className="mt-4 flex items-center justify-between gap-2 text-[11px] font-bold tracking-[0.02em] sm:text-[12px]">
        <span>{fmtShortDate(s.shipDate)}</span>
        <span>{fmtTime(s.deliveryTime)}</span>
      </div>

      {/* Table Header */}
      <div className="mt-2 grid grid-cols-[minmax(0,1.55fr)_34px_56px_minmax(0,0.9fr)] items-end gap-1 border-b border-[#1a1a1a] pb-1.5 text-[11px] font-bold leading-tight sm:text-[12px]">
        <span>Product</span>
        <span className="text-center">Qty</span>
        <span className="text-center leading-[1.1]">
          Unit
          <br />
          Price
        </span>
        <span className="text-right">Price</span>
      </div>

      {/* Single Prepaid Mail / Shipment Line Item */}
      <div className="mt-3 text-[12px] leading-[1.45] sm:text-[13px]">
        <div className="grid grid-cols-[minmax(0,1.55fr)_34px_56px_minmax(0,0.9fr)] items-baseline gap-1">
          <span className="font-bold">Prepaid Mail</span>
          <span className="text-center font-bold">1</span>
          <span className="text-center text-[11px] text-[#333333]">{price > 0 ? priceLabel : ''}</span>
          <span className="text-right font-bold">{priceLabel}</span>
        </div>

        <div className="mt-0.5 pl-4 text-[11px] leading-[1.48] text-[#222222] sm:pl-5 sm:text-[12px]">
          {s.destination && <p className="break-words">{s.destination}</p>}
          <p className="break-words">Weight: {fmtWeight(s.weight)}</p>
          <p>Acceptance Date:</p>
          <p className="pl-3">{fmtAcceptanceDate(s.shipDate)}</p>
          <p>Tracking #:</p>
          <p className="break-all pl-3 font-bold tracking-[0.03em]">{fmtTrackingSpaced(s.id)}</p>
        </div>
      </div>

      {/* Grand Total */}
      <div className="mt-6 border-y border-[#1a1a1a] py-2.5 text-[12px] font-bold sm:text-[13px]">
        <div className="flex items-center justify-between gap-3">
          <span>Grand Total:</span>
          <span className="text-[13px] font-black sm:text-[14px]">{priceLabel}</span>
        </div>
      </div>

      {/* Tracking Instructions (No 2USPS - Prime Cargo Flow branded) */}
      <div className="mt-5 text-[11px] leading-[1.42] text-[#222222] sm:text-[12px]">
        <p>
          Track your shipment number at{' '}
          <span className="font-bold">{siteHost}</span> to get the latest status. Standard message and data rates may
          apply. You may also visit <span className="break-all">{trackUrl}</span> or call {CONTACT.tollFree}.
        </p>

        <div className="mt-4 text-center">
          <p>Preview your Mail</p>
          <p>Track your Packages</p>
          <p>Sign up for FREE @</p>
          <p className="break-all">{trackUrl}</p>
        </div>

        <div className="mt-4 text-center">
          <p>All sales final on shipping and postage.</p>
          <p>Refunds for guaranteed services only.</p>
          <p className="mt-0.5 font-bold">Thank you for your business.</p>
        </div>

        <div className="mt-4 text-center">
          <p>Tell us about your experience.</p>
          <p className="break-all">Go to: {trackUrl}</p>
          <p>or scan this code with your mobile device.</p>
        </div>

        {/* Centered QR Code */}
        <div className="my-4 flex flex-col items-center">
          {qr ? (
            <img
              src={qr}
              alt={`QR code to track shipment ${s.id}`}
              className="h-32 w-32 bg-[#fcfcfa] sm:h-36 sm:w-36"
            />
          ) : (
            <div className="h-32 w-32 sm:h-36 sm:w-36" />
          )}
        </div>

        <p className="text-center">or call {CONTACT.tollFree}.</p>
      </div>

      {/* Receipt Footer Metadata */}
      <div className="mt-5 border-t border-dashed border-[#888888] pt-3 text-[11px] leading-[1.45] text-[#222222] sm:text-[12px]">
        <p>UFN: {ufn}</p>
        <p className="break-all">Receipt #: {receiptNo}</p>
        <p>Clerk: 03</p>
      </div>
    </div>
  );
});

/** Print and PDF buttons for the POS receipt. */
export function InvoiceActions({ s, target }: { s: Shipment; target: React.RefObject<HTMLDivElement | null> }) {
  const [busy, setBusy] = useState(false);
  const frame = useRef<HTMLIFrameElement | null>(null);

  // Print only the receipt in a hidden frame at thermal receipt width.
  function print() {
    const el = target.current;
    if (!el) return;
    frame.current?.remove();
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    Object.assign(iframe.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
    document.body.appendChild(iframe);
    frame.current = iframe;
    const doc = iframe.contentDocument!;
    const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
      .map((n) => n.outerHTML)
      .join('');
    doc.open();
    doc.write(`<!doctype html><html><head><title>Receipt ${s.id}</title><base href="${location.origin}/">${styles}
      <style>@page{size:80mm auto;margin:0}html,body{background:#fff;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      #invoice{box-shadow:none!important;ring:0!important;max-width:80mm!important;width:100%!important;margin:0 auto!important;background:#fff!important}</style></head>
      <body>${el.outerHTML}</body></html>`);
    doc.close();
    const go = () => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    };
    const imgs = Array.from(doc.images);
    Promise.all(imgs.map((im) => (im.complete ? Promise.resolve() : new Promise((r) => ((im.onload = r), (im.onerror = r))))))
      .then(() => (doc.fonts ? doc.fonts.ready : undefined))
      .then(() => setTimeout(go, 300));
  }

  async function download() {
    const el = target.current;
    if (!el) return;
    setBusy(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas-pro'), import('jspdf')]);
      const canvas = await html2canvas(el, {
        scale: 3,
        useCORS: true,
        backgroundColor: '#fcfcfa',
        logging: false,
        windowWidth: 600,
        onclone: (doc) => {
          const c = doc.getElementById('invoice');
          if (c) Object.assign(c.style, { width: '380px', maxWidth: '380px', boxShadow: 'none', margin: '0' });
        },
      });
      // Generate a thermal receipt-sized PDF matching the aspect ratio cleanly.
      const pdfW = 88;
      const pdfH = Math.max(120, (canvas.height * pdfW) / canvas.width);
      const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: [pdfW, pdfH] });
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pdfW, pdfH);
      pdf.save(`PrimeCargoFlow_Receipt_${s.id}.pdf`);
    } catch (err) {
      console.error(err);
      alert('PDF generation failed. Please use Print instead.');
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-wrap gap-3">
      <button type="button" onClick={print} className="btn border border-ink-200 bg-white text-ink-900 hover:border-ink-900">
        <Printer className="h-4 w-4" /> Print receipt
      </button>
      <button type="button" onClick={download} disabled={busy} className="btn-primary">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        {busy ? 'Generating PDF...' : 'Download PDF'}
      </button>
    </div>
  );
}
