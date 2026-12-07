import { Section } from './Section'
import { RouteSimulator } from './RouteSimulator'
import { payments, vod } from '../flows'

export function Simulations() {
  return (
    <Section
      id="simulations"
      title="Run the systems I built"
      intro="Two more flows from Viusasa: streaming video to viewers on any network, and taking their money through five payment providers. Hover or tap a step to see what it does."
    >
      <div className="space-y-8">
        <RouteSimulator flow={vod} heading="h3" />
        <RouteSimulator flow={payments} heading="h3" />
      </div>
    </Section>
  )
}
