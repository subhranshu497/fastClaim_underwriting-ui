import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { buildFallbackResolution, submitClaim } from '../api/claimsApi'
import { SEED_CLAIMS } from '../utils/mockData'

const ClaimsContext = createContext(null)
const STORAGE_KEY = 'fastclaim.claims'

function loadInitialClaims() {
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      // fall through to seed data
    }
  }
  return SEED_CLAIMS
}

function nextClaimId(claims) {
  const highest = claims.reduce((max, claim) => {
    const numeric = Number(claim.claimId.replace('CLM-', ''))
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max
  }, 90800)
  return `CLM-${highest + 1}`
}

export function ClaimsProvider({ children }) {
  const [claims, setClaims] = useState(loadInitialClaims)
  const [lastSubmission, setLastSubmission] = useState(null)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(claims))
  }, [claims])

  async function submitNewClaim(formValues) {
    const claimId = nextClaimId(claims)
    const claimSubmission = {
      claim_id: claimId,
      policy_number: formValues.policyNumber,
      amount_claimed: Number(formValues.amountClaimed),
      loss_date: formValues.lossDate,
      loss_type: formValues.lossType,
      description: formValues.description,
      evidence_urls: formValues.evidenceUrls
        ? formValues.evidenceUrls.split(',').map((url) => url.trim()).filter(Boolean)
        : [],
    }

    let resolution
    let usedFallback = false
    try {
      resolution = await submitClaim(claimSubmission)
    } catch {
      resolution = buildFallbackResolution(claimSubmission)
      usedFallback = true
    }

    const newClaim = {
      claimId,
      policyNumber: formValues.policyNumber,
      claimantName: formValues.claimantName,
      amountClaimed: Number(formValues.amountClaimed),
      lossDate: formValues.lossDate,
      lossType: formValues.lossType,
      description: formValues.description,
      status: resolution.decision,
      confidenceScore: resolution.confidence_score,
      payoutAmount: resolution.payout_amount,
      rationale: resolution.rationale,
      auditNotes: resolution.audit_notes || [],
      submittedAt: new Date().toISOString(),
      comments: [],
    }

    setClaims((prev) => [newClaim, ...prev])
    setLastSubmission({ claim: newClaim, usedFallback })
    return { claim: newClaim, usedFallback }
  }

  function updateClaimStatus(claimId, status, comment) {
    setClaims((prev) =>
      prev.map((claim) =>
        claim.claimId === claimId
          ? {
              ...claim,
              status,
              comments: comment ? [...claim.comments, comment] : claim.comments,
            }
          : claim
      )
    )
  }

  function addComment(claimId, comment) {
    setClaims((prev) =>
      prev.map((claim) =>
        claim.claimId === claimId ? { ...claim, comments: [...claim.comments, comment] } : claim
      )
    )
  }

  function clearLastSubmission() {
    setLastSubmission(null)
  }

  const value = useMemo(
    () => ({ claims, lastSubmission, submitNewClaim, updateClaimStatus, addComment, clearLastSubmission }),
    [claims, lastSubmission, submitNewClaim]
  )

  return <ClaimsContext.Provider value={value}>{children}</ClaimsContext.Provider>
}

export function useClaims() {
  const context = useContext(ClaimsContext)
  if (!context) throw new Error('useClaims must be used within a ClaimsProvider')
  return context
}
