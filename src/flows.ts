import { Banknote, Clapperboard, CloudUpload, CreditCard, Film, Receipt, Router, Server, ShieldCheck, ShoppingCart, Smartphone, Tv, Workflow } from 'lucide-react'

export type Status = 'idle' | 'busy' | 'ok' | 'warn' | 'fail'
export type Tone = 'info' | 'ok' | 'warn' | 'fail'
export type Op =
  | { move: string }
  | { status: [string, Status] }
  | { log: [string, Tone] }
  | { wait: number }

export type FlowNode = { id: string; title: string; sub: string; about: string; Icon: typeof Server }
export type Scenario = { label: string; ops: Op[]; subs?: Record<string, string> }
export type Flow = {
  id: string
  title: string
  intro: string
  runLabel: string
  emptyLog: string
  ariaLabel: string
  nodes: FlowNode[]
  scenarios: Record<string, Scenario>
}

/** Hand the packet from one node to the next and log what happens there. */
const step = (from: string, to: string, msg: string): Op[] => [
  { status: [from, 'ok'] },
  { move: to },
  { status: [to, 'busy'] },
  { log: [msg, 'info'] },
]
const begin = (id: string, msg: string): Op[] => [{ status: [id, 'busy'] }, { log: [msg, 'info'] }]
const finish = (id: string, msg: string): Op[] => [{ wait: 0.5 }, { status: [id, 'ok'] }, { log: [msg, 'ok'] }]

export const homeFibre: Flow = {
  id: 'homefibre',
  title: 'Run a payment through my route',
  intro: 'The Home Fibre flow I built at Safaricom. Pick what happens, then run it.',
  runLabel: 'Run payment',
  emptyLog: 'Run a payment to see each step here.',
  ariaLabel: 'Payment route from USSD through Apache Camel and core banking to M-Pesa',
  nodes: [
    { id: 'ussd', title: 'USSD request', sub: 'Home Fibre renewal', about: 'The customer dials a short code on any phone. No data connection or app needed.', Icon: Smartphone },
    { id: 'camel', title: 'Apache Camel', sub: 'Validate, map, retry', about: 'My integration layer: validates the request, maps it to SOAP/XML, and handles faults with retries and backoff.', Icon: Workflow },
    { id: 'cbs', title: 'Core banking', sub: 'TIBCO CBS', about: 'The bank’s system of record posts the payment and returns a reference.', Icon: Server },
    { id: 'mpesa', title: 'M-Pesa', sub: 'PIN-on-App approval', about: 'The customer approves in the M-Pesa app instead of typing a PIN into USSD, which lifted payment success by about 25%.', Icon: Banknote },
  ],
  scenarios: {
    happy: {
      label: 'Happy path',
      ops: [
        ...begin('ussd', 'Customer starts a Home Fibre renewal on USSD'),
        ...step('ussd', 'camel', 'Camel validates the request and maps it to SOAP/XML'),
        ...step('camel', 'cbs', 'Core banking posts the payment'),
        ...step('cbs', 'mpesa', 'Customer approves with PIN-on-App'),
        ...finish('mpesa', 'Paid. Line renewed and receipt sent'),
      ],
    },
    timeout: {
      label: 'Bank timeout',
      ops: [
        ...begin('ussd', 'Customer starts a Home Fibre renewal on USSD'),
        ...step('ussd', 'camel', 'Camel validates the request and maps it to SOAP/XML'),
        { status: ['camel', 'ok'] },
        { move: 'cbs' },
        { status: ['cbs', 'busy'] },
        { wait: 0.6 },
        { status: ['cbs', 'warn'] },
        { log: ['Core banking timed out after 5 seconds', 'warn'] },
        { move: 'camel' },
        { status: ['camel', 'busy'] },
        { log: ['Camel retries with backoff, attempt 2 of 3', 'info'] },
        ...step('camel', 'cbs', 'Core banking posts the payment'),
        ...step('cbs', 'mpesa', 'Customer approves with PIN-on-App'),
        ...finish('mpesa', 'Paid on the retry. The customer never saw the failure'),
      ],
    },
    cancel: {
      label: 'Customer cancels',
      ops: [
        ...begin('ussd', 'Customer starts a Home Fibre renewal on USSD'),
        ...step('ussd', 'camel', 'Camel validates the request and maps it to SOAP/XML'),
        ...step('camel', 'cbs', 'Core banking posts the payment'),
        ...step('cbs', 'mpesa', 'Waiting for PIN-on-App approval'),
        { wait: 0.6 },
        { status: ['mpesa', 'fail'] },
        { log: ['Customer declines on their phone', 'fail'] },
        { move: 'cbs' },
        { status: ['cbs', 'busy'] },
        { log: ['Camel posts a reversal to core banking', 'warn'] },
        ...finish('cbs', 'Reversed cleanly. No money lost, and the customer can try again'),
      ],
    },
  },
}

export const vod: Flow = {
  id: 'vod',
  title: 'Stream a title on Viusasa',
  intro: 'The video pipeline I built on AWS, from a provider’s upload to a viewer’s screen. The same streaming setup carried live news on Citizen Digital.',
  runLabel: 'Play',
  emptyLog: 'Press play to follow a title from upload to screen.',
  ariaLabel: 'Video pipeline from provider upload through transcoding and access check to the viewer’s player',
  nodes: [
    { id: 'upload', title: 'Provider upload', sub: 'Amazon S3', about: 'Content providers upload masters to S3 with metadata for the catalogue. More than 100 providers published this way.', Icon: CloudUpload },
    { id: 'transcode', title: 'Transcode', sub: 'MediaConvert, HLS', about: 'Elemental MediaConvert turns each master into an adaptive HLS ladder, from 240p for weak 3G up to 1080p for TVs.', Icon: Clapperboard },
    { id: 'access', title: 'Access check', sub: 'Subscription or rental', about: 'Before a stream URL is signed, the API checks the viewer has an active subscription or a paid rental for this title.', Icon: ShieldCheck },
    { id: 'player', title: 'Viewer’s screen', sub: 'Phone, web, TV', about: 'The player picks the best rendition for the network and switches up or down as bandwidth changes.', Icon: Tv },
  ],
  scenarios: {
    watch: {
      label: 'Watch a film',
      ops: [
        ...begin('upload', 'A provider uploads a new film to S3'),
        ...step('upload', 'transcode', 'MediaConvert builds HLS renditions from 240p to 1080p'),
        ...step('transcode', 'access', 'Viewer taps play. Their subscription is active'),
        ...step('access', 'player', 'A signed stream URL is sent to the app'),
        ...finish('player', 'Playing in 1080p on a home connection'),
      ],
    },
    slow: {
      label: 'Slow network',
      ops: [
        ...begin('upload', 'A provider uploads a new film to S3'),
        ...step('upload', 'transcode', 'MediaConvert builds HLS renditions from 240p to 1080p'),
        ...step('transcode', 'access', 'Viewer taps play on a matatu. Subscription is active'),
        ...step('access', 'player', 'A signed stream URL is sent to the app'),
        { wait: 0.4 },
        { status: ['player', 'warn'] },
        { log: ['Bandwidth drops to 400 kbps. The player steps down to 360p', 'warn'] },
        { wait: 0.6 },
        { status: ['player', 'busy'] },
        { log: ['No buffering wheel. The film keeps playing', 'info'] },
        ...finish('player', 'Back on Wi-Fi, the player climbs to 720p on its own'),
      ],
    },
    locked: {
      label: 'No subscription',
      ops: [
        ...begin('upload', 'A provider uploads a new film to S3'),
        ...step('upload', 'transcode', 'MediaConvert builds HLS renditions from 240p to 1080p'),
        ...step('transcode', 'access', 'Viewer taps play'),
        { wait: 0.4 },
        { status: ['access', 'fail'] },
        { log: ['No active subscription, so no stream URL is issued', 'fail'] },
        { log: ['The app offers a 7-day pass, paid with M-Pesa', 'info'] },
        { wait: 0.6 },
        { status: ['access', 'busy'] },
        { log: ['Payment confirmed. Access is granted', 'ok'] },
        ...step('access', 'player', 'A signed stream URL is sent to the app'),
        ...finish('player', 'Playing, without leaving the app'),
      ],
    },
  },
}

const checkout = (via: string): Op[] => [
  ...begin('checkout', `Viewer buys a 30-day pass for KES 350 with ${via}`),
  ...step('checkout', 'router', `Payment router picks the ${via} adapter and stores the order as pending`),
]
const settle = (msg: string): Op[] => [
  ...step('provider', 'ledger', msg),
  ...step('ledger', 'access', 'Ledger entry written once, keyed by the order ID'),
  ...finish('access', 'Pass active. Revenue share queued for the content provider'),
]

export const payments: Flow = {
  id: 'payments',
  title: 'Pay through five gateways',
  intro: 'One checkout, five providers. Each adapter speaks its provider’s API, and the ledger makes sure every payment is counted exactly once.',
  runLabel: 'Pay',
  emptyLog: 'Pick a payment method and press pay.',
  ariaLabel: 'Payment flow from checkout through the payment router and provider to the ledger and access',
  nodes: [
    { id: 'checkout', title: 'Checkout', sub: 'App or web', about: 'The viewer picks a plan and a payment method. Prices and currency come from the server, never the client.', Icon: ShoppingCart },
    { id: 'router', title: 'Payment router', sub: 'One adapter each', about: 'My service: one interface, an adapter per provider, and an order ID that travels with every request so retries are safe.', Icon: Router },
    { id: 'provider', title: 'Provider', sub: 'M-Pesa STK push', about: 'M-Pesa, Airtel Money, Telkom T-Kash, PayPal, or cards through iVeri. Each has its own API, callback format and failure modes.', Icon: CreditCard },
    { id: 'ledger', title: 'Ledger', sub: 'Callback, exactly once', about: 'Provider callbacks are verified, matched to the order and written to the ledger once, even if they arrive twice.', Icon: Receipt },
    { id: 'access', title: 'Access granted', sub: 'Pass active', about: 'The viewer’s pass starts and the provider’s revenue share is queued for the automated monthly payout.', Icon: Film },
  ],
  scenarios: {
    mpesa: {
      label: 'M-Pesa',
      subs: { provider: 'M-Pesa STK push' },
      ops: [
        ...checkout('M-Pesa'),
        ...step('router', 'provider', 'STK push sent. The viewer enters their M-Pesa PIN'),
        ...settle('Daraja callback arrives with the M-Pesa receipt number'),
      ],
    },
    airtel: {
      label: 'Airtel Money',
      subs: { provider: 'Airtel Money push' },
      ops: [
        ...checkout('Airtel Money'),
        ...step('router', 'provider', 'Airtel Money collection request sent to the viewer’s phone'),
        ...settle('Airtel callback confirms the transaction'),
      ],
    },
    card: {
      label: 'Card',
      subs: { provider: 'iVeri, 3-D Secure' },
      ops: [
        ...checkout('a Visa card'),
        ...step('router', 'provider', 'Card details go straight to iVeri, never to our servers'),
        { log: ['Bank asks for a one-time code (3-D Secure)', 'info'] },
        ...settle('iVeri authorises and captures the payment'),
      ],
    },
    paypal: {
      label: 'PayPal',
      subs: { provider: 'PayPal redirect' },
      ops: [
        ...checkout('PayPal'),
        ...step('router', 'provider', 'Viewer is redirected to PayPal and approves'),
        ...settle('PayPal capture succeeds in US dollars, converted at the day’s rate'),
      ],
    },
    lost: {
      label: 'Lost callback',
      subs: { provider: 'M-Pesa STK push' },
      ops: [
        ...checkout('M-Pesa'),
        ...step('router', 'provider', 'STK push sent. The viewer enters their M-Pesa PIN'),
        { wait: 0.4 },
        { status: ['provider', 'warn'] },
        { log: ['Money left the viewer’s wallet, but no callback arrived', 'warn'] },
        { wait: 0.5 },
        { move: 'router' },
        { status: ['router', 'busy'] },
        { log: ['After 60 seconds, reconciliation queries M-Pesa for the order', 'info'] },
        { move: 'provider' },
        { status: ['provider', 'busy'] },
        { log: ['M-Pesa reports the payment as completed', 'info'] },
        ...settle('Status query result is treated like a late callback'),
      ],
    },
  },
}
