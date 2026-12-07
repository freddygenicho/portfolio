import { Section } from './Section'
import { RouteSimulator } from './RouteSimulator'
import { homeFibre, payments, vod } from '../flows'

export function Simulations() {
  return (
    <Section
      id="simulations"
      title="Run the systems I built"
      intro="Pick what goes wrong, then run it: a bank timeout, a cancelled payment, a slow network, a lost callback. Hover or tap a step to see what it does."
    >
      <div className="space-y-8">
        <RouteSimulator flow={homeFibre} heading="h3" />
        <RouteSimulator flow={vod} heading="h3" />
        <RouteSimulator flow={payments} heading="h3" />
      </div>
    </Section>
  )
}
