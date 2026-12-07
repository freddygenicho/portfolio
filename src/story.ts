/**
 * "Follow one payment": the Home Fibre renewal flow I built at Safaricom,
 * told as five scroll chapters. Amounts and timings are illustrative.
 */

export type PhoneScreen =
  | { kind: 'ussd'; title: string; lines: string[]; input?: string }
  | { kind: 'wait'; title: string; line: string }
  | { kind: 'approve'; amount: string; payee: string }
  | { kind: 'sms'; from: string; body: string }

export type Chapter = {
  id: string
  /** Short label for the progress bar. */
  label: string
  title: string
  body: string
  /** Seconds since the customer dialled, shown in the corner. */
  at: number
  phone: PhoneScreen
  /** Where the packet is on the route, from 0 (the phone) to 1 (the line back on). */
  route: number
}

export const chapters: Chapter[] = [
  {
    id: 'dial',
    label: 'Dial',
    title: 'Wanjiru renews her internet from a basic phone.',
    body: 'Her Home Fibre is about to expire. She dials the USSD menu, which works on any phone with no data bundle, and picks Renew.',
    at: 0,
    route: 0,
    phone: { kind: 'ussd', title: 'Home Fibre', lines: ['1. Renew subscription', '2. Check my package', '3. Report a fault'], input: '1' },
  },
  {
    id: 'camel',
    label: 'Validate',
    title: 'My integration layer checks the request first.',
    body: 'An Apache Camel route receives the session, validates the account and amount, and maps the request to the SOAP/XML the bank expects. Bad requests stop here, before any money moves.',
    at: 0.4,
    route: 0.3,
    phone: { kind: 'wait', title: 'Home Fibre', line: 'Your request is being processed. Please wait.' },
  },
  {
    id: 'bank',
    label: 'Post',
    title: 'Core banking posts the payment.',
    body: 'TIBCO core banking records the transaction and returns a reference. If it is slow, Camel retries with backoff, so a timeout never reaches Wanjiru as an error.',
    at: 1.3,
    route: 0.55,
    phone: { kind: 'wait', title: 'Home Fibre', line: 'Your request is being processed. Please wait.' },
  },
  {
    id: 'approve',
    label: 'Approve',
    title: 'She approves it in the M-Pesa app.',
    body: 'Instead of typing her PIN into a USSD screen, she gets a prompt in the M-Pesa app. This PIN-on-App step lifted payment success by about 25%.',
    at: 2.1,
    route: 0.8,
    phone: { kind: 'approve', amount: 'KES 2,999', payee: 'Home Fibre renewal' },
  },
  {
    id: 'done',
    label: 'Back online',
    title: 'Her line comes back on before she puts the phone down.',
    body: 'Provisioning switches the fibre line on and she gets a receipt by SMS. If she had declined, Camel would have reversed the posting so no money was lost.',
    at: 14.6,
    route: 1,
    phone: { kind: 'sms', from: 'M-PESA', body: 'Confirmed. KES 2,999 paid for Home Fibre renewal. Your internet is active until next month.' },
  },
]

/** Which chapter a scroll progress (0 to 1) falls in. */
export const chapterAt = (p: number) => Math.min(chapters.length - 1, Math.floor(p * chapters.length))
