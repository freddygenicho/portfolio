export type Job = {
  id: string
  company: string
  role: string
  when: string
  short: string
  summary: string
  highlights: string[]
}

export const jobs: Job[] = [
  {
    id: 'techsavannah',
    company: 'Techsavannah Technology',
    role: 'Integration Engineer',
    when: 'Jan 2026 to now',
    short: 'Techsavannah',
    summary:
      'API-driven microservices for the "One Web One App" platform, serving home and enterprise customers on web, mobile and USSD.',
    highlights: [
      'Secured platform APIs with OAuth 2.0, OpenID Connect and JWT, plus role-based access and audit logging',
      'Ship services as Docker containers to Kubernetes through CI/CD on AWS, Azure and GCP',
      'Turn business needs into specs through stakeholder workshops, BRDs, and use case and sequence diagrams',
    ],
  },
  {
    id: 'safaricom',
    company: 'Safaricom PLC',
    role: 'Integration Engineer',
    when: 'Jul 2024 to Jan 2026',
    short: 'Safaricom',
    summary:
      'Integrations between telecom, billing and banking systems, kept at 99.9% uptime across 12 APIs.',
    highlights: [
      'Built the Apache Camel layer for routing, transformation and fault handling in front of the TIBCO Core Banking System',
      'Delivered Home Fibre USSD payments with PIN-on-App approval in the M-Pesa app, raising payment success by about 25%',
      'Maintained M-Ratiba recurring payments and DiY provisioning, exchanging SOAP/XML and REST/JSON',
    ],
  },
  {
    id: 'royalmedia',
    company: 'Royal Media Services',
    role: 'Software Engineer, Citizen Digital',
    when: 'Mar 2021 to Sep 2024',
    short: 'Royal Media',
    summary:
      'REST APIs, the CMS, real-time notifications and the front end for a news platform with about 2 million monthly readers.',
    highlights: [
      'Added role-based permissions and an audit log to the CMS, recording each edit against its author',
      'Moved services onto Docker and Kubernetes with automated pipelines, backups and disaster recovery',
      'Built Metabase dashboards on audience and content performance for editors and management',
    ],
  },
  {
    id: 'cal',
    company: 'CAL Kenya (Viusasa)',
    role: 'Head of Engineering',
    when: 'Feb 2020 to Sep 2024',
    short: 'CAL Kenya',
    summary:
      'Led 8 developers on Viusasa, a streaming platform with about 200,000 users, setting coding standards and running design and code reviews.',
    highlights: [
      'Built the AWS video pipeline: S3 storage, Elemental MediaConvert transcoding and Kinesis streaming',
      'Integrated 5 payment providers: M-Pesa, Airtel Money, Telkom, PayPal and iVeri card processing',
      'Automated revenue-share payouts for 100+ content providers, saving about 5 days of manual work a month',
    ],
  },
  {
    id: 'earlier',
    company: 'OPNET, Tospay, Grow Mobile, Afrinova',
    role: 'Android and web developer',
    when: 'May 2016 to May 2023',
    short: 'Earlier roles',
    summary:
      'Native Android apps in Kotlin and Java, and PHP web services, across fintech, e-learning and enterprise clients.',
    highlights: [
      'Payment apps at Tospay with Retrofit, Hilt, Coroutines and Room',
      'Offline sync over REST for users on patchy networks, plus OAuth 2.0 and biometric sign-in at OPNET',
      'An e-learning platform with real-time tutor booking on Firebase at Grow Mobile',
    ],
  },
]

export type Step = { title: string; detail: string }
export type Project = {
  id: string
  title: string
  org: string
  when: string
  outcome: string
  description: string
  stack: string[]
  steps: Step[]
  link?: { href: string; label: string }
}

export const projects: Project[] = [
  {
    id: 'homefibre',
    title: 'Home Fibre USSD payments',
    org: 'Safaricom',
    when: '2024 to 2026',
    outcome: 'About 25% higher payment success',
    description:
      'Customers renew their home internet from any phone and approve the payment in the M-Pesa app. Behind it, an Apache Camel layer routes, transforms and retries every request to the TIBCO Core Banking System.',
    stack: ['Java', 'Apache Camel', 'TIBCO', 'SOAP/XML', 'REST', 'USSD'],
    steps: [
      { title: 'Customer dials the USSD menu', detail: 'The account number and amount are captured on any phone, with no data connection needed.' },
      { title: 'Camel validates and transforms', detail: 'The route checks the request, maps it to the bank’s SOAP format and handles faults with retries and backoff.' },
      { title: 'Core banking posts the payment', detail: 'TIBCO CBS records the transaction and returns a reference.' },
      { title: 'Customer approves in M-Pesa', detail: 'PIN-on-App approval in the M-Pesa app replaces typing a PIN into USSD, so fewer payments are abandoned.' },
      { title: 'Service renewed', detail: 'Provisioning switches the line back on and the customer gets a receipt.' },
    ],
  },
  {
    id: 'viusasa',
    title: 'Viusasa streaming platform',
    org: 'CAL Kenya',
    when: '2020 to 2024',
    outcome: '5 days of manual payouts a month, automated',
    description:
      'A video streaming service with about 200,000 users, where I led an 8-person engineering team and built the pipeline from upload to payout.',
    stack: ['Laravel', 'Nuxt.js', 'AWS S3', 'MediaConvert', 'Kinesis', 'Kubernetes'],
    steps: [
      { title: 'Provider uploads a title', detail: 'Files land in S3 with metadata for the catalogue.' },
      { title: 'Transcoded for every device', detail: 'Elemental MediaConvert produces adaptive streams for phones, TVs and browsers.' },
      { title: 'Viewer pays and watches', detail: 'M-Pesa, Airtel Money, Telkom, PayPal or card through iVeri, with Kinesis for live streams.' },
      { title: 'Provider is paid their share', detail: 'Revenue share for 100+ providers is calculated and paid out automatically.' },
    ],
  },
  {
    id: 'citizen',
    title: 'Citizen Digital',
    org: 'Royal Media Services',
    when: '2021 to 2024',
    outcome: 'About 2 million readers a month',
    description:
      'Kenya’s real-time news platform, recognized by Google for letting citizens contribute to news reporting.',
    stack: ['REST APIs', 'Nuxt.js', 'HLS', 'Docker', 'Kubernetes', 'Metabase'],
    steps: [
      { title: 'Editor writes in the CMS', detail: 'Role-based permissions decide who can draft, edit and publish.' },
      { title: 'Every change is logged', detail: 'An audit trail records each edit against its author.' },
      { title: 'Story goes live', detail: 'Real-time notifications go out, with HLS for live video.' },
      { title: 'Performance reported back', detail: 'Metabase dashboards show editors what audiences read and watch.' },
    ],
    link: { href: 'https://www.citizen.digital', label: 'Visit citizen.digital' },
  },
]

export type SkillGroup = 'Backend' | 'Integration' | 'Security' | 'Infrastructure' | 'Mobile'
export type Skill = { name: string; group: SkillGroup; usedIn: string[] }

export const skills: Skill[] = [
  { name: 'Java', group: 'Backend', usedIn: ['techsavannah', 'safaricom', 'earlier', 'homefibre'] },
  { name: 'Spring Boot', group: 'Backend', usedIn: ['techsavannah', 'safaricom'] },
  { name: 'Microservices', group: 'Backend', usedIn: ['techsavannah', 'royalmedia'] },
  { name: 'PHP and Laravel', group: 'Backend', usedIn: ['cal', 'earlier', 'viusasa'] },
  { name: 'REST APIs', group: 'Backend', usedIn: ['techsavannah', 'safaricom', 'royalmedia', 'earlier', 'homefibre', 'citizen'] },
  { name: 'Nuxt.js', group: 'Backend', usedIn: ['royalmedia', 'cal', 'viusasa', 'citizen'] },
  { name: 'Apache Camel', group: 'Integration', usedIn: ['safaricom', 'homefibre'] },
  { name: 'TIBCO', group: 'Integration', usedIn: ['safaricom', 'homefibre'] },
  { name: 'SOAP/XML', group: 'Integration', usedIn: ['safaricom', 'homefibre'] },
  { name: 'USSD', group: 'Integration', usedIn: ['techsavannah', 'safaricom', 'homefibre'] },
  { name: 'M-Pesa and payments', group: 'Integration', usedIn: ['safaricom', 'cal', 'earlier', 'homefibre', 'viusasa'] },
  { name: 'OAuth 2.0 and OIDC', group: 'Security', usedIn: ['techsavannah', 'earlier'] },
  { name: 'JWT', group: 'Security', usedIn: ['techsavannah'] },
  { name: 'Role-based access', group: 'Security', usedIn: ['techsavannah', 'safaricom', 'royalmedia', 'cal', 'citizen'] },
  { name: 'Audit logging', group: 'Security', usedIn: ['techsavannah', 'safaricom', 'royalmedia', 'cal', 'citizen'] },
  { name: 'Docker and Kubernetes', group: 'Infrastructure', usedIn: ['techsavannah', 'royalmedia', 'cal', 'viusasa', 'citizen'] },
  { name: 'AWS', group: 'Infrastructure', usedIn: ['techsavannah', 'cal', 'viusasa'] },
  { name: 'Azure and GCP', group: 'Infrastructure', usedIn: ['techsavannah'] },
  { name: 'CI/CD', group: 'Infrastructure', usedIn: ['techsavannah', 'royalmedia', 'cal'] },
  { name: 'Metabase', group: 'Infrastructure', usedIn: ['royalmedia', 'cal', 'citizen'] },
  { name: 'Kotlin', group: 'Mobile', usedIn: ['earlier'] },
  { name: 'Android SDK', group: 'Mobile', usedIn: ['earlier'] },
  { name: 'Firebase', group: 'Mobile', usedIn: ['earlier'] },
]

export const nameFor = (id: string) =>
  jobs.find((j) => j.id === id)?.short ?? projects.find((p) => p.id === id)?.title ?? id

export type App = { name: string; when: string; what: string }

/** Earlier Android apps, from the LinkedIn projects list. */
export const earlierApps: App[] = [
  { name: 'Chemsha Bongo', when: '2018 to 2022', what: 'KCPE revision quiz drawing on more than 10,000 past exam questions across five subjects.' },
  { name: 'Mjengo Tracker', when: '2022 to 2023', what: 'Tracks construction spending and compares it with what other builders spent on similar projects.' },
  { name: 'MORE Africa Series AR', when: '2019 to 2021', what: 'Scans illustrations in the Zuri, Jasiri and Toto children’s books and brings them up as 3D scenes.' },
  { name: 'Jenga Rider', when: '2022 to 2023', what: 'Rider app built in Kotlin.' },
  { name: 'SafiriPesa', when: '2018', what: 'On-demand delivery with live agent tracking and ratings after every delivery.' },
  { name: 'Malezi Tutor', when: '2017 to 2018', what: 'Parents find, book and pay for tutoring sessions.' },
]

export const education = {
  school: 'University of Kabianga',
  degree: 'BSc Information Technology, Computer Programming',
  when: '2013 to 2017',
  note: 'Second Class Honours, Upper Division',
}

export const contact = {
  email: 'fredygenicho@gmail.com',
  linkedin: 'https://www.linkedin.com/in/fredrick-ochieng/',
  github: 'https://github.com/freddygenicho',
}
