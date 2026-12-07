# Fredrick Ochieng, portfolio

Personal site of Fredrick Ochieng, a senior backend and integration engineer in Nairobi. It shows the payment and media systems he has built as small simulations you can run, rather than describing them.

**Live site:** https://fredrickochieng-d4efc.firebaseapp.com

![Preview of the site](public/og-image.png)

## What you can run on the page

| Simulation | Based on | Scenarios |
| --- | --- | --- |
| Run a payment through my route | Safaricom Home Fibre USSD payments: USSD, Apache Camel, TIBCO core banking, M-Pesa PIN-on-App | Happy path, bank timeout with retry, customer cancels and the payment is reversed |
| Stream a title on Viusasa | The Viusasa video pipeline on AWS: S3 upload, MediaConvert HLS transcoding, access check, adaptive player | Watch a film, slow network with bitrate step-down, no subscription and pay at the paywall |
| Pay through five gateways | The Viusasa checkout: one payment router with adapters for M-Pesa, Airtel Money, iVeri cards and PayPal, plus a ledger | Each provider, and a lost callback recovered by reconciliation |

Each step has a hover card explaining what it does, and every run writes to an event log announced to screen readers.

## Stack

- React 19, TypeScript and Vite
- Tailwind CSS v4, with colour tokens in `src/index.css`
- Radix UI for the dialog, tabs, toggle groups, tooltips and hover cards
- GSAP for the hero reveal and the simulation timelines, Framer Motion for UI transitions, Lenis for smooth scrolling
- Lucide icons and Plus Jakarta Sans
- Firebase Hosting

All motion is switched off when the visitor's system asks for reduced motion.

## Run it locally

Needs Node 20 or later.

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The build type-checks, bundles the site, then renders the page to static HTML with `scripts/prerender.mjs`. Search engines and link previews get the full content without running JavaScript. The output goes to `dist/`.

## Deploy

```bash
npx firebase-tools login
npm run build
npx firebase-tools deploy --only hosting
```

The Firebase project is set in `.firebaserc`.

## Where things live

| Path | Contents |
| --- | --- |
| `src/data.ts` | Jobs, projects, skills, education, earlier apps and contact links |
| `src/flows.ts` | The three simulations: their steps, scenarios and event messages |
| `src/components/RouteSimulator.tsx` | Runs any flow from `flows.ts` as an animated route |
| `src/components/` | Page sections, the ⌘K command menu and navigation |
| `src/index.css` | Colour palette for light and dark themes |
| `index.html` | Page title, social preview tags and structured data for search |
| `public/` | Favicon, share image, `robots.txt` and `sitemap.xml` |

To add a simulation, define a `Flow` in `src/flows.ts` and render `<RouteSimulator flow={yourFlow} />`.

## Contact

- Email: fredygenicho@gmail.com
- LinkedIn: https://www.linkedin.com/in/fredrick-ochieng/
- GitHub: https://github.com/freddygenicho
