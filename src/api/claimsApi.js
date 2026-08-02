import { apiRequest } from './client'

// Backend contract: POST /api/v1/claims/submit — see spec/claims_v1.yaml (ClaimSubmission -> ClaimResolution)
export async function submitClaim(claimSubmission) {
  return apiRequest('/claims/submit', { method: 'POST', body: claimSubmission })
}

// Fallback used when the agentic backend is unreachable, so the UI stays demoable offline.
export function buildFallbackResolution(claimSubmission) {
  const amount = Number(claimSubmission.amount_claimed) || 0
  const decision = amount > 25000 ? 'HUMAN_REVIEW' : 'STP_APPROVED'
  return {
    claim_id: claimSubmission.claim_id,
    decision,
    confidence_score: decision === 'STP_APPROVED' ? 0.9 : 0.55,
    payout_amount: decision === 'STP_APPROVED' ? amount : 0,
    rationale:
      decision === 'STP_APPROVED'
        ? 'Low claimed amount within automated approval threshold.'
        : 'Claimed amount exceeds automated approval threshold and requires underwriter review.',
    audit_notes: ['Evaluated locally — agentic backend unreachable, using fallback rules.'],
  }
}