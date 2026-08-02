import { useNavigate } from 'react-router-dom'
import WorkflowDiagram from '../components/landing/WorkflowDiagram'
import './LandingPage.css'

const FEATURES = [
  {
    title: 'Automated Risk Assessment',
    detail: 'Agentic evaluation extracts loss details and scores severity and fraud risk in seconds, not days.',
  },
  {
    title: 'Faster Claim Approvals',
    detail: 'Straight-through processing routes low-risk claims to instant approval, freeing underwriters for complex cases.',
  },
  {
    title: 'Improved Customer Satisfaction',
    detail: 'Claimants get transparent status updates and faster payouts, backed by a fully auditable decision trail.',
  },
  {
    title: 'Consistent, Auditable Decisions',
    detail: 'Every resolution includes a documented rationale and audit notes so decisions withstand scrutiny.',
  },
]

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="landing page-fade-in">
      <div className="landing__hero container">
        <h1 className="landing__title">FastClaim Underwriting Processing</h1>

        <div className="landing__split">
          <section className="landing__left" aria-label="About FastClaim Underwriting Processing">
            <p className="landing__lede">
              FastClaim brings agentic AI to commercial insurance underwriting — extracting claim details,
              auditing policy and fraud risk, and routing every claim to the right outcome automatically.
              Underwriters spend less time on routine claims and more time on the cases that truly need
              their judgment.
            </p>
            <ul className="landing__features" id="learn-more">
              {FEATURES.map((feature) => (
                <li key={feature.title}>
                  <span className="landing__feature-check" aria-hidden="true">✓</span>
                  <div>
                    <h3>{feature.title}</h3>
                    <p>{feature.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="landing__right" aria-label="FastClaim underwriting workflow">
            <h2 className="landing__right-title">How the workflow moves</h2>
            <WorkflowDiagram />
          </section>
        </div>

        <div className="landing__bottom-cta">
          <p>Ready to streamline your underwriting queue?</p>
          <button type="button" className="landing__get-started" onClick={() => navigate('/login')}>
            Get Started
          </button>
        </div>
      </div>
    </div>
  )
}