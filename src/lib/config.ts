// Public, client-side configuration. Each value can be overridden in .env.local
// (see .env.example); otherwise the default below is used.
// These keys are public by design (Web3Forms access key, browser Maps key).
// Server secrets (DATABASE_URL, ADMIN_PASSWORD, AUTH_SECRET) are never read here.

const env = import.meta.env;


export const WEB3FORMS_ACCESS_KEY: string = env.VITE_WEB3FORMS_ACCESS_KEY || '9a78c7ea-7d21-43b3-a45e-d062f36cb73e';
export const GOOGLE_MAPS_KEY: string = env.VITE_GOOGLE_MAPS_KEY || 'AIzaSyBpxYpVUtQlXjQgBCJNDvLkADlgTQ9IbLs';

export const ADMIN_EMAIL: string = env.VITE_ADMIN_EMAIL || 'primecargoflow22@gmail.com';
export const SITE_DOMAIN: string = env.VITE_SITE_DOMAIN || 'https://primecargoflow.com';
export const ADMIN_PATH: string = env.VITE_ADMIN_PATH || '/prime-cargo-operations-c9372a6749e53331';

export const CONTACT = {
  address: '123 Cargo Avenue, Global Port District, New York, NY 10001, USA',
  addressShort: '123 Cargo Avenue, NY 10001',
  phone: '+1 (212) 555-0199',
  phoneHref: 'tel:+12125550199',
  tollFree: '+1 (800) 555-8899',
  email: ADMIN_EMAIL,
  hours: 'Mon – Sat: 8:00 AM – 8:00 PM',
};
