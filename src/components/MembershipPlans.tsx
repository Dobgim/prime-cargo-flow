import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router';
import { PLANS } from '../data/membership';
import { Stagger, StaggerItem } from './motion';

export const joinLink = (plan: string) => `/contact?inquiry=membership&plan=${encodeURIComponent(plan)}`;

/** Plan cards, shared by the home page section and the membership page. */
export function MembershipPlans() {
  return (
    <Stagger className="grid gap-6 lg:grid-cols-3">
      {PLANS.map((p) => (
        <StaggerItem key={p.id} className="h-full">
          <div
            className={`relative flex h-full flex-col rounded-[2rem] p-8 transition hover:-translate-y-1 ${
              p.featured ? 'bg-ink-950 text-white shadow-2xl shadow-signal-500/20 ring-2 ring-signal-500' : 'border border-sand-200 bg-white shadow-sm hover:shadow-lg'
            }`}
          >
            {p.featured && (
              <span className="absolute -top-3 left-8 rounded-full bg-signal-500 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">Most popular</span>
            )}
            <span className={`grid h-12 w-12 place-items-center rounded-2xl ${p.featured ? 'bg-signal-500 text-white' : 'bg-signal-500/10 text-signal-600'}`}>
              <p.icon className="h-6 w-6" />
            </span>
            <h3 className={`mt-5 text-2xl font-bold ${p.featured ? 'text-white' : 'text-ink-900'}`}>{p.name}</h3>
            <p className={`mt-1 text-sm ${p.featured ? 'text-ink-300' : 'text-ink-500'}`}>{p.blurb}</p>
            <p className="mt-6 flex items-baseline gap-2">
              <span className={`font-display text-4xl font-bold ${p.featured ? 'text-white' : 'text-ink-900'}`}>{p.price}</span>
              <span className={`text-sm ${p.featured ? 'text-ink-300' : 'text-ink-400'}`}>{p.period}</span>
            </p>
            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {p.perks.map((perk) => (
                <li key={perk} className="flex gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-mint-500" />
                  <span className={p.featured ? 'text-ink-100' : 'text-ink-700'}>{perk}</span>
                </li>
              ))}
            </ul>
            <Link to={joinLink(p.name)} className={`${p.featured ? 'btn-primary' : 'btn-dark'} mt-8 w-full`}>
              {p.price === 'Free' ? 'Join free' : `Choose ${p.name}`} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
