/**
 * Personal contact details are configured at build time, never committed.
 * Every value is optional; the site says "not available yet" for anything unset.
 * See .env.example. Remember that VITE_ values end up in the public site.
 */
const env = import.meta.env;
const clean = (v: string | undefined) => (v?.trim() ? v.trim() : null);

export interface ContactChannel {
  label: string;
  href: string;
  note?: string;
}

const email = clean(env.VITE_CONTACT_EMAIL);
const form = clean(env.VITE_CONTACT_FORM_URL);
const linkedin = clean(env.VITE_LINKEDIN_URL);

export const contactChannels: ContactChannel[] = [
  ...(email ? [{ label: 'Email', href: `mailto:${email}` }] : []),
  ...(form
    ? [{ label: 'Contact form', href: form, note: 'Handled by a third-party form service.' }]
    : []),
  ...(linkedin ? [{ label: 'LinkedIn', href: linkedin }] : []),
];

export const cvHref = clean(env.VITE_CV_URL);
export const availability =
  clean(env.VITE_AVAILABILITY) ??
  'Open to engineering roles. Freelance and consulting availability to be confirmed.';
