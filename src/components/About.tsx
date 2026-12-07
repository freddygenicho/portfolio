import { Section } from './Section'
import { education } from '../data'

export function About() {
  return (
    <Section id="about" title="About">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="max-w-[62ch] space-y-5 text-lg leading-relaxed">
          <p>
            I’ve spent nine years building web, mobile and backend systems, and the last few connecting them. My work sits between systems that weren’t designed to talk to each other: USSD gateways, billing platforms, core banking and mobile money.
          </p>
          <p>
            I’m currently an integration engineer at Techsavannah Technology, building secure microservices for a platform that serves home and enterprise customers on web, mobile and USSD. Before that I led an eight-person engineering team at CAL Kenya and kept 12 of Safaricom’s payment and provisioning APIs at 99.9% uptime.
          </p>
          <p className="text-slate">
            On systems that hold people’s money or data, I build in role-based access, audit trails, encryption and backups from the start rather than adding them later. I’ve integrated five payment providers, from M-Pesa to card processing, and mentored six junior developers along the way.
          </p>
          <p className="text-base text-slate">
            {education.degree}, {education.school}, {education.when}. {education.note}.
          </p>
        </div>
        <img
          src="https://avatars.githubusercontent.com/u/7162238?v=4"
          alt="Portrait of Fredrick Ochieng"
          width={256}
          height={256}
          loading="lazy"
          className="aspect-square w-40 rounded-2xl object-cover lg:w-full"
        />
      </div>
    </Section>
  )
}
