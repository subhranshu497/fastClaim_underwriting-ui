import { formatStatusLabel } from '../../utils/formatters'
import './StatusBadge.css'

const STATUS_TONE = {
  STP_APPROVED: 'success',
  APPROVED: 'success',
  HUMAN_REVIEW: 'warning',
  REJECTED: 'danger',
}

export default function StatusBadge({ status }) {
  const tone = STATUS_TONE[status] || 'neutral'
  return <span className={`status-badge status-badge--${tone}`}>{formatStatusLabel(status)}</span>
}
