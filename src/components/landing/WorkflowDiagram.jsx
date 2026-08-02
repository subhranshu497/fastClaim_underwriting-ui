import './WorkflowDiagram.css'

const STEPS = [
  { icon: '📝', title: 'Claim Submission', detail: 'Claimant or agent submits policy, loss, and evidence details.' },
  { icon: '📄', title: 'Document Extraction', detail: 'Agentic engine extracts and verifies loss type, cost, and severity.' },
  { icon: '🛡️', title: 'Underwriting Risk Audit', detail: 'Policy status, deductible, coverage limits, and fraud risk are audited.' },
  { icon: '⚖️', title: 'Resolution Engine', detail: 'Rules and confidence scoring determine the routing decision.' },
  { icon: '✅', title: 'Decision & Payout', detail: 'Straight-through approval, human review, or rejection with rationale.' },
]

export default function WorkflowDiagram() {
  return (
    <div className="workflow" role="img" aria-label="FastClaim underwriting workflow from claim submission to final decision">
      {STEPS.map((step, index) => (
        <div className="workflow__row" key={step.title}>
          <div className="workflow__node">
            <span className="workflow__icon" aria-hidden="true">{step.icon}</span>
            <div>
              <h4>{step.title}</h4>
              <p>{step.detail}</p>
            </div>
          </div>
          {index < STEPS.length - 1 && (
            <div className="workflow__arrow" aria-hidden="true">
              <span />
              <span className="workflow__arrowhead">▼</span>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}