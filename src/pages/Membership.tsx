import { ChevronDown, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import { MembershipPlans } from '../components/MembershipPlans';
import { PageHero } from '../components/PageHero';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal, Stagger, StaggerItem } from '../components/motion';
import { MEMBER_PROMISES, MEMBERSHIP_FAQ } from '../data/membership';
import { CtaBanner } from './Home';

export default function Membership() {
  return (
    <>
      <PageHero
        crumb="Membership"
        image="/images/business-team.jpg"
        title={
          <>
            Membership that puts <span className="text-signal-500">you first.</span>
          </>
        }
        subtitle="Save on every shipment, get insurance included and talk to real people. Start free, upgrade only if it saves you money, and cancel anytime."
      />

      <section className="bg-sand-50 py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Plans" title="Pick the plan that fits how you ship" text="Every plan, including the free one, is covered by our Client Protection Policy." />
          <div className="mt-14">
            <MembershipPlans />
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-ink-950 py-24 sm:py-28">
        <img src="/images/port-aerial.jpg" alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover opacity-15" />
        <div className="container-x">
          <SectionHeading dark eyebrow="Our promises to members" title="Fair terms, written down" text="These apply to every member, whatever the plan." />
          <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MEMBER_PROMISES.map((p) => (
              <StaggerItem key={p.title} className="h-full">
                <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-signal-500 text-white">
                    <p.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-white">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-300">{p.text}</p>
                </div>
              </StaggerItem>
            ))}
            <StaggerItem className="h-full">
              <Link to="/policy" className="group flex h-full flex-col justify-between rounded-2xl bg-signal-500 p-6 text-white transition hover:bg-signal-600">
                <ShieldCheck className="h-8 w-8" />
                <div>
                  <h3 className="mt-4 text-lg font-semibold">Client Protection Policy</h3>
                  <p className="mt-2 text-sm text-white/90">Read how we handle refunds, delays, damage and your data. →</p>
                </div>
              </Link>
            </StaggerItem>
          </Stagger>
        </div>
      </section>

      <section className="bg-sand-100 py-24 sm:py-28">
        <div className="container-x max-w-3xl">
          <SectionHeading eyebrow="Questions" title="Membership FAQ" />
          <Reveal className="mt-12 space-y-3">
            {MEMBERSHIP_FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-sand-200 bg-white p-5 open:shadow-md">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink-900">
                  {f.q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-signal-500 transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-500">{f.a}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
