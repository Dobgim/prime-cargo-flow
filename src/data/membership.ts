import { BadgeCheck, Crown, Gift, HandCoins, Headset, ShieldCheck, Sparkles, Undo2, type LucideIcon } from 'lucide-react';

export interface Plan {
  id: string;
  name: string;
  price: string;
  period: string;
  blurb: string;
  perks: string[];
  icon: LucideIcon;
  featured?: boolean;
}

/** Membership plans. Edit names, prices and perks here; the home page and the membership page both read this list. */
export const PLANS: Plan[] = [
  {
    id: 'basic',
    name: 'Basic',
    price: 'Free',
    period: 'forever',
    blurb: 'For anyone who ships now and then. No card, no commitment.',
    icon: BadgeCheck,
    perks: [
      'Free online tracking with live map and invoice',
      'Email updates at every shipping milestone',
      'Saved sender and receiver details',
      'Price match on any written quote from a competitor',
      'Full Client Protection Policy cover',
    ],
  },
  {
    id: 'silver',
    name: 'Silver',
    price: '$9.99',
    period: 'per month',
    blurb: 'For regular senders who want to save on every shipment.',
    icon: Sparkles,
    featured: true,
    perks: [
      'Everything in Basic',
      '10% off every shipment',
      'Free packaging materials',
      'Free cargo insurance up to $1,000 per shipment',
      'Priority phone and chat support',
      'First month free, cancel anytime',
    ],
  },
  {
    id: 'gold',
    name: 'Gold',
    price: '$24.99',
    period: 'per month',
    blurb: 'For frequent shippers and small businesses.',
    icon: Crown,
    perks: [
      'Everything in Silver',
      '20% off every shipment',
      'Free cargo insurance up to $5,000 per shipment',
      'Free doorstep pickup',
      'Dedicated account manager',
      'Priority loading and customs handling',
    ],
  },
];

/** Promises that apply to every member, whatever the plan. */
export const MEMBER_PROMISES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Undo2, title: 'Cancel anytime', text: 'No contracts and no cancellation fees. Stop your plan in one message and keep your benefits until the end of the month.' },
  { icon: HandCoins, title: 'Savings guarantee', text: 'If your discounts in a year add up to less than you paid for your plan, we refund the difference.' },
  { icon: ShieldCheck, title: 'Price lock', text: 'Your monthly price never goes up while you stay a member.' },
  { icon: Gift, title: 'Welcome gift', text: 'Your first shipment as a member gets an extra 5% off, on top of your plan discount.' },
  { icon: Headset, title: 'Real people', text: 'Members reach a human agent, not a bot, 7 days a week.' },
];

export const MEMBERSHIP_FAQ: { q: string; a: string }[] = [
  { q: 'How do I join?', a: 'Choose a plan and send us the short request form. Our team activates your membership within one business day and confirms by email.' },
  { q: 'Is the Basic plan really free?', a: 'Yes. Basic has no fee and no card is needed. You can stay on it for as long as you like.' },
  { q: 'Can I change or cancel my plan?', a: 'Yes, at any time and without a fee. Upgrades apply straight away; cancellations take effect at the end of the month you have paid for.' },
  { q: 'Do discounts apply to every service?', a: 'Yes. Your plan discount applies to air, sea, land and customs services, and it stacks with seasonal offers.' },
  { q: 'What if I am not happy?', a: 'Tell us within 30 days of joining a paid plan and we refund your fees in full, no questions asked.' },
];
