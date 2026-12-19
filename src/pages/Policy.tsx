import { BadgeDollarSign, Clock, FileLock2, HandHeart, MessageSquareWarning, PackageCheck, RotateCcw, Scale, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router';
import { PageHero } from '../components/PageHero';
import { Reveal } from '../components/motion';
import { CONTACT } from '../lib/config';

const UPDATED = 'December 19, 2026';

const SECTIONS: { id: string; icon: LucideIcon; title: string; points: string[] }[] = [
  {
    id: 'pricing',
    icon: BadgeDollarSign,
    title: 'Clear, honest pricing',
    points: [
      'The price on your written quote is the price you pay. We never add hidden fees after you book.',
      'If an extra charge is ever needed (for example, a customs duty set by a government), we tell you first and wait for your approval before we continue.',
      'Every shipment comes with an itemised invoice you can view, print or download from the Track page at any time.',
      'Show us a lower written quote for the same service and we will match it.',
    ],
  },
  {
    id: 'refunds',
    icon: RotateCcw,
    title: 'Cancellations and refunds',
    points: [
      'Cancel before your package is picked up and you get a full refund, with no cancellation fee.',
      'Cancel after pickup but before departure and we refund everything except the cost of work already done, which we show you in writing.',
      'Approved refunds are paid back to your original payment method within 7 business days.',
      'If we cancel your shipment for any reason, you get a full refund.',
    ],
  },
  {
    id: 'delays',
    icon: Clock,
    title: 'On-time delivery promise',
    points: [
      'We give you an expected delivery date when you book, and we update you straight away if it changes.',
      'If your shipment arrives more than 48 hours late because of us, we refund 25% of the shipping charge. More than 5 days late, we refund 50%.',
      'Delays caused by customs, severe weather or other events outside our control are not compensated, but we keep you informed and never charge you for extra storage they cause.',
    ],
  },
  {
    id: 'damage',
    icon: PackageCheck,
    title: 'Loss and damage protection',
    points: [
      'Every shipment is covered against loss or damage while it is in our care, at no extra cost.',
      'Report a problem within 14 days of delivery. We confirm we have your claim within 48 hours and give you a decision within 10 business days.',
      'When a claim is approved, we pay it within 7 business days. When we are unsure, we decide in your favour.',
      'For a lost shipment, we refund the full shipping charge as well as the declared value of the goods.',
    ],
  },
  {
    id: 'privacy',
    icon: FileLock2,
    title: 'Your information and privacy',
    points: [
      'We use your name, address and contact details only to move, deliver and invoice your shipment and to keep you updated.',
      'We never sell or rent your information, and we never send you marketing unless you ask for it.',
      'Your shipment details are shown only to people who have your tracking ID. Keep it private as you would a receipt.',
      'You can ask us at any time to see, correct or delete the information we hold about you, and we will do it within 30 days.',
    ],
  },
  {
    id: 'service',
    icon: HandHeart,
    title: 'How we treat you',
    points: [
      'You can reach a real person by phone, email or live chat. We answer emails within one business day.',
      'Every client is treated with respect, whatever the size of the shipment.',
      'We send you an update at every important step: booking, pickup, transit, customs and delivery.',
    ],
  },
  {
    id: 'complaints',
    icon: MessageSquareWarning,
    title: 'Complaints',
    points: [
      'Tell us about any problem through the contact form, by email or by phone. We acknowledge every complaint within 48 hours.',
      'A senior team member reviews it and replies with a clear answer and, where we got something wrong, a fair remedy within 10 business days.',
      'Making a complaint never affects how we handle your current or future shipments.',
    ],
  },
  {
    id: 'disputes',
    icon: Scale,
    title: 'Fair dispute resolution',
    points: [
      'If you are not satisfied with our answer to a complaint, you can ask for an independent review at no cost to you.',
      'Nothing in this policy limits any right you have under the consumer protection laws of your country.',
      'If any part of our terms is unclear, it is read in the way that is most favourable to you.',
    ],
  },
];

export default function Policy() {
  return (
    <>
      <PageHero
        crumb="Client Protection Policy"
        image="/images/warehouse-racks.jpg"
        title={
          <>
            Our promise to <span className="text-signal-500">every client.</span>
          </>
        }
        subtitle="Plain-language commitments on pricing, refunds, delays, damage and your privacy. They apply to every shipment, member or not."
      />

      <section className="bg-sand-50 py-20 sm:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[260px_1fr]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-400">On this page</p>
            <nav className="mt-4 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              {SECTIONS.map((s) => (
                <a key={s.id} href={`#${s.id}`} className="rounded-lg px-3 py-2 text-sm text-ink-600 transition hover:bg-white hover:text-signal-600">
                  {s.title}
                </a>
              ))}
            </nav>
            <p className="mt-6 text-xs text-ink-400">Last updated {UPDATED}</p>
          </aside>

          <div className="space-y-6">
            {SECTIONS.map((s) => (
              <Reveal key={s.id}>
                <article id={s.id} className="scroll-mt-28 rounded-[1.75rem] border border-sand-200 bg-white p-7 shadow-sm sm:p-9">
                  <div className="flex items-center gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-signal-500/10 text-signal-600">
                      <s.icon className="h-6 w-6" />
                    </span>
                    <h2 className="text-2xl font-bold text-ink-900">{s.title}</h2>
                  </div>
                  <ul className="mt-6 space-y-3">
                    {s.points.map((p) => (
                      <li key={p} className="flex gap-3 leading-relaxed text-ink-600">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-500" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}

            <Reveal>
              <div className="rounded-[1.75rem] bg-ink-950 p-7 text-ink-300 sm:p-9">
                <h2 className="text-2xl font-bold text-white">Questions about this policy?</h2>
                <p className="mt-3">
                  Email{' '}
                  <a href={`mailto:${CONTACT.email}`} className="break-all text-signal-400 hover:underline">
                    {CONTACT.email}
                  </a>{' '}
                  or call{' '}
                  <a href={CONTACT.phoneHref} className="text-signal-400 hover:underline">
                    {CONTACT.phone}
                  </a>
                  . Members get extra benefits on top of these protections.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/contact" className="btn-primary">
                    Contact us
                  </Link>
                  <Link to="/membership" className="btn-ghost">
                    See membership plans
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
