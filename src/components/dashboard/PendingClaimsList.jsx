import { useMemo, useState } from 'react'
import { formatCurrency, formatDate, formatDateTime, formatLossType } from '../../utils/formatters'
import StatusBadge from '../common/StatusBadge'
import Button from '../common/Button'
import './PendingClaimsList.css'

const FILTERS = [
  { key: 'HUMAN_REVIEW', label: 'Pending Review' },
  { key: 'ALL', label: 'All Claims' },
  { key: 'STP_APPROVED', label: 'Approved' },
  { key: 'REJECTED', label: 'Rejected' },
]

export default function PendingClaimsList({ claims, onDecision, highlightClaimId, defaultFilter = 'HUMAN_REVIEW' }) {
  const [activeFilter, setActiveFilter] = useState(defaultFilter)

  const visibleClaims = useMemo(() => {
    if (activeFilter === 'ALL') return claims
    return claims.filter((claim) => claim.status === activeFilter)
  }, [claims, activeFilter])

  return (
    <section id="pending" className="pending-claims" aria-label="Review claims">
      <div className="pending-claims__header">
        <h2>Review Claims</h2>
        <div className="pending-claims__filters" role="tablist" aria-label="Filter claims by status">
          {FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              role="tab"
              aria-selected={activeFilter === filter.key}
              className={activeFilter === filter.key ? 'is-active' : ''}
              onClick={() => setActiveFilter(filter.key)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {visibleClaims.length === 0 ? (
        <p className="pending-claims__empty">No claims in this view.</p>
      ) : (
        <div className="pending-claims__list">
          {visibleClaims.map((claim) => (
            <ClaimCard
              key={claim.claimId}
              claim={claim}
              onDecision={onDecision}
              isHighlighted={claim.claimId === highlightClaimId}
            />
          ))}
        </div>
      )}
    </section>
  )
}

function ClaimCard({ claim, onDecision, isHighlighted }) {
  const [isExpanded, setIsExpanded] = useState(isHighlighted)
  const [comment, setComment] = useState('')

  function handleDecision(status) {
    onDecision(claim.claimId, status, comment.trim())
    setComment('')
  }

  return (
    <article className={`claim-card ${isHighlighted ? 'claim-card--highlighted' : ''}`}>
      <button
        type="button"
        className="claim-card__summary"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
      >
        <div className="claim-card__summary-main">
          <strong>{claim.claimId}</strong>
          <span>{claim.claimantName}</span>
          <span className="claim-card__muted">{claim.policyNumber}</span>
        </div>
        <div className="claim-card__summary-side">
          <span>{formatCurrency(claim.amountClaimed)}</span>
          <StatusBadge status={claim.status} />
          <span className="claim-card__chevron" aria-hidden="true">{isExpanded ? '▲' : '▼'}</span>
        </div>
      </button>

      {isExpanded && (
        <div className="claim-card__details">
          <dl>
            <div>
              <dt>Loss Type</dt>
              <dd>{formatLossType(claim.lossType)}</dd>
            </div>
            <div>
              <dt>Loss Date</dt>
              <dd>{formatDate(claim.lossDate)}</dd>
            </div>
            <div>
              <dt>Submitted</dt>
              <dd>{formatDateTime(claim.submittedAt)}</dd>
            </div>
            <div>
              <dt>Confidence Score</dt>
              <dd>{claim.confidenceScore != null ? `${Math.round(claim.confidenceScore * 100)}%` : '—'}</dd>
            </div>
          </dl>

          <p className="claim-card__description">{claim.description}</p>

          {claim.rationale && (
            <p className="claim-card__rationale">
              <strong>Engine rationale:</strong> {claim.rationale}
            </p>
          )}

          {claim.comments?.length > 0 && (
            <div className="claim-card__comments">
              <h4>Comments</h4>
              <ul>
                {claim.comments.map((entry, index) => (
                  <li key={index}>{entry}</li>
                ))}
              </ul>
            </div>
          )}

          {claim.status === 'HUMAN_REVIEW' && (
            <div className="claim-card__review">
              <label htmlFor={`comment-${claim.claimId}`}>Comments / feedback</label>
              <textarea
                id={`comment-${claim.claimId}`}
                rows={2}
                placeholder="Add a note or request additional information…"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
              <div className="claim-card__review-actions">
                <Button variant="danger" onClick={() => handleDecision('REJECTED')}>
                  Reject
                </Button>
                <Button variant="success" onClick={() => handleDecision('APPROVED')}>
                  Approve
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  )
}
