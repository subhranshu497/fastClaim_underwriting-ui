import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useClaims } from '../context/ClaimsContext'
import SummaryCards from '../components/dashboard/SummaryCards'
import SearchBar from '../components/dashboard/SearchBar'
import NewClaimForm from '../components/dashboard/NewClaimForm'
import PendingClaimsList from '../components/dashboard/PendingClaimsList'
import ClaimConfirmationModal from '../components/dashboard/ClaimConfirmationModal'
import './DashboardPage.css'

export default function DashboardPage() {
  const { user } = useAuth()
  const { claims, lastSubmission, submitNewClaim, updateClaimStatus, clearLastSubmission } = useClaims()
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchTerm, setSearchTerm] = useState('')
  const [highlightClaimId, setHighlightClaimId] = useState(null)

  const panel = searchParams.get('panel')

  useEffect(() => {
    if (!panel) return
    const target = document.getElementById(panel === 'new-claim' ? 'new-claim' : panel === 'pending' ? 'pending' : 'settings')
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [panel])

  const filteredClaims = useMemo(() => {
    if (!searchTerm.trim()) return claims
    const term = searchTerm.trim().toLowerCase()
    return claims.filter(
      (claim) =>
        claim.claimId.toLowerCase().includes(term) ||
        claim.policyNumber.toLowerCase().includes(term) ||
        claim.claimantName.toLowerCase().includes(term)
    )
  }, [claims, searchTerm])

  async function handleSubmitClaim(formValues) {
    await submitNewClaim(formValues)
  }

  function handleDecision(claimId, status, comment) {
    updateClaimStatus(claimId, status, comment)
  }

  function handleViewStatus() {
    if (lastSubmission) setHighlightClaimId(lastSubmission.claim.claimId)
    clearLastSubmission()
    setSearchParams({ panel: 'pending' })
    document.getElementById('pending')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="dashboard page-fade-in">
      <div className="container">
        <div className="dashboard__welcome">
          <h1>Welcome back, {user.name}</h1>
          <p>{user.role} · Here is what needs your attention today.</p>
        </div>

        <SummaryCards claims={claims} />

        <SearchBar value={searchTerm} onChange={setSearchTerm} />

        {searchTerm.trim() ? (
          <PendingClaimsListSearchResults claims={filteredClaims} onDecision={handleDecision} />
        ) : (
          <>
            <NewClaimForm onSubmitClaim={handleSubmitClaim} />
            <PendingClaimsList claims={claims} onDecision={handleDecision} highlightClaimId={highlightClaimId} />
            <section id="settings" className="dashboard__settings" aria-label="Account settings">
              <h2>Account Settings</h2>
              <dl>
                <div>
                  <dt>Name</dt>
                  <dd>{user.name}</dd>
                </div>
                <div>
                  <dt>Username</dt>
                  <dd>{user.username}</dd>
                </div>
                <div>
                  <dt>Role</dt>
                  <dd>{user.role}</dd>
                </div>
              </dl>
            </section>
          </>
        )}
      </div>

      {lastSubmission && (
        <ClaimConfirmationModal
          claim={lastSubmission.claim}
          usedFallback={lastSubmission.usedFallback}
          onClose={clearLastSubmission}
          onViewStatus={handleViewStatus}
        />
      )}
    </div>
  )
}

function PendingClaimsListSearchResults({ claims, onDecision }) {
  return (
    <section className="dashboard__search-results" aria-label="Search results">
      <h2>Search Results ({claims.length})</h2>
      <PendingClaimsList claims={claims} onDecision={onDecision} defaultFilter="ALL" />
    </section>
  )
}
