export function formatCurrency(amount) {
  const value = Number(amount) || 0
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
}

export function formatDate(dateString) {
  if (!dateString) return '—'
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return dateString
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function formatDateTime(dateString) {
  if (!dateString) return '—'
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return dateString
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatLossType(lossType) {
  if (!lossType) return '—'
  return lossType
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export function formatStatusLabel(status) {
  const map = {
    STP_APPROVED: 'Auto-Approved',
    HUMAN_REVIEW: 'Pending Review',
    REJECTED: 'Rejected',
    APPROVED: 'Approved',
  }
  return map[status] || status
}