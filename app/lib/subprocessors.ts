/** The public sub-processor list for /sub-processors. */

export const REGISTER_UPDATED = { year: 2026, month: 12, day: 22 } as const;

/** A field that is stated, or one still being confirmed. */
export type Stated =
  { readonly state: 'stated'; readonly text: string } | { readonly state: 'being-confirmed' };

export const BEING_CONFIRMED: Stated = { state: 'being-confirmed' };

export function stated(text: string): Stated {
  return { state: 'stated', text };
}

export interface SubProcessor {
  /** Anchor and React key. Unique across the list. */
  readonly id: string;
  /** The supplier's name. */
  readonly name: string;
  /** What the supplier does for branchLeft. */
  readonly purpose: string;
  /** The personal data it handles. */
  readonly data: string;
  /** Country or region where it processes that data. */
  readonly location: Stated;
  /** Further statements a reader needs beside the fields above. */
  readonly notes: readonly string[];
}

export const SUBPROCESSORS: readonly SubProcessor[] = [
  {
    id: 'hetzner-online-gmbh',
    name: 'Hetzner Online GmbH',
    purpose:
      'Hosting for branchLeft services: Ghost instances, the database, media object storage, and the outbound-mail delivery host.',
    data: 'Data held in the Ghost instances and database, media files, and outbound mail while it is delivered.',
    location: stated('Germany (data centres in Germany)'),
    notes: [
      'Processing stays in the EEA: a German company with Germany-based data centres, so no international-transfer step applies to this hosting.',
    ],
  },
  {
    id: 'ovhcloud',
    name: 'OVHcloud',
    purpose: 'Object storage for the second copy of backups, held off the primary host.',
    data: 'Encrypted database dumps and copies of media files. OVHcloud holds only encrypted backups.',
    location: stated('London, United Kingdom'),
    notes: [
      'This is the second copy of backups, held in the United Kingdom. The first copy is held with Hetzner, in the European Union.',
    ],
  },
  {
    id: 'sweego',
    name: 'Sweego',
    purpose:
      "Outbound email provider for Ghost's transactional and newsletter email, for a tenant that chooses it.",
    data: 'Message data for the transactional and newsletter email sent through it.',
    location: stated('France (data centres in France)'),
    notes: [
      'Sweego does not publish how long it keeps message data. Its data processing agreement keeps personal data while the service runs, then deletes or returns it, as the customer chooses.',
    ],
  },
];

/** The required string fields of a listed entry that are empty or missing. */
export function missingFields(entry: SubProcessor): string[] {
  const missing: string[] = [];
  if (!entry.id.trim()) missing.push('id');
  if (!entry.name.trim()) missing.push('name');
  if (!entry.purpose.trim()) missing.push('purpose');
  if (!entry.data.trim()) missing.push('data');
  if (entry.location.state === 'stated' && !entry.location.text.trim()) missing.push('location');
  if (!Array.isArray(entry.notes)) missing.push('notes');
  return missing;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** The list's update date as shown on the page, for example 16 December 2026. */
export function formatRegisterUpdated(): string {
  const { day, month, year } = REGISTER_UPDATED;
  return `${day} ${MONTHS[month - 1]} ${year}`;
}
