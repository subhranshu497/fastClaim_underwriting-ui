import { useMemo } from 'react'
import { formatDateTime } from '../../utils/formatters'
import StatusBadge from '../common/StatusBadge'
import './SummaryCards.css'

export default function SummaryCards({ claims }) {
  const stats = useMemo(() => {
    return {
      total: claims.length,
      pending: claims.filter((claim) => claim.status === 'HUMAN_REVIEW').length,
      approved: claims.filter((claim) => claim.status === 'STP_APPROVED' || claim.status === 'APPROVED').length,
      rejected: claims.filter((claim) => claim.status === 'REJECTED').length,
    }
  }, [claims])

  const recentActivity = useMemo(
    () =>
      [...claims]
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
        .slice(0, 4),
    [claims]
  )

  return (
    <section className="summary" aria-label="Account activity summary">
      <div className="summary__cards">
        <div className="summary-card">
          <span className="summary-card__value">{stats.total}</span>
          <span className="summary-card__label">Total Claims</span>
        </div>
        <div className="summary-card summary-card--warning">
          <span className="summary-card__value">{stats.pending}</span>
          <span className="summary-card__label">Pending Approvals</span>
        </div>
        <div className="summary-card summary-card--success">
          <span className="summary-card__value">{stats.approved}</span>
          <span className="summary-card__label">Approved</span>
        </div>
        <div className="summary-card summary-card--danger">
          <span className="summary-card__value">{stats.rejected}</span>
          <span className="summary-card__label">Rejected</span>
        </div>
      </div>

      <div className="summary__activity">
        <h3>Recent Activity</h3>
        {recentActivity.length === 0 ? (
          <p className="summary__empty">No claims submitted yet.</p>
        ) : (
          <ul>
            {recentActivity.map((claim) => (
              <li key={claim.claimId}>
                <div>
                  <strong>{claim.claimId}</strong>
                  <span className="summary__activity-meta">
                    {claim.claimantName} · {formatDateTime(claim.submittedAt)}
                  </span>
                </div>
                <StatusBadge status={claim.status} />
              </li>
            ))}
          </ul>
        )}
        {stats.pending > 0 && (
          <p className="summary__notification">
            🔔 You have {stats.pending} claim{stats.pending > 1 ? 's' : ''} awaiting your review.
          </p>
        )}
      </div>
    </section>
  )
}