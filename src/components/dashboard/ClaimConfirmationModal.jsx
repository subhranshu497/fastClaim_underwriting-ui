import { formatCurrency } from '../../utils/formatters'
import Modal from '../common/Modal'
import StatusBadge from '../common/StatusBadge'
import Button from '../common/Button'
import './ClaimConfirmationModal.css'

const TIMELINE_BY_STATUS = {
  STP_APPROVED: 'Approved instantly via straight-through processing. Payout will be issued within 1-2 business days.',
  HUMAN_REVIEW: 'Estimated review timeline: 2-3 business days. An underwriter will review the flagged details.',
  REJECTED: 'This claim did not meet coverage requirements. See the rationale below for details.',
}

export default function ClaimConfirmationModal({ claim, usedFallback, onClose, onViewStatus }) {
  return (
    <Modal
      title="Claim Submitted"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button onClick={onViewStatus}>View Claim Status</Button>
        </>
      }
    >
      <div className="claim-confirmation">
        <p className="claim-confirmation__lead">
          Claim <strong>{claim.claimId}</strong> was submitted successfully.
        </p>

        <div className="claim-confirmation__row">
          <span>Decision</span>
          <StatusBadge status={claim.status} />
        </div>
        <div className="claim-confirmation__row">
          <span>Claimed Amount</span>
          <strong>{formatCurrency(claim.amountClaimed)}</strong>
        </div>

        <p className="claim-confirmation__timeline">
          {TIMELINE_BY_STATUS[claim.status] || 'Your claim is being processed.'}
        </p>

        {usedFallback && (
          <p className="claim-confirmation__notice">
            Note: the underwriting engine was unreachable, so this result was estimated locally for demo purposes.
          </p>
        )}
      </div>
    </Modal>
  )
}