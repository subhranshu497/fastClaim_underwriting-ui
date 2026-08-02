import { useState } from 'react'
import { validateClaimForm, isFormValid, LOSS_TYPES } from '../../utils/validators'
import Button from '../common/Button'
import './NewClaimForm.css'

const EMPTY_FORM = {
  claimantName: '',
  policyNumber: '',
  amountClaimed: '',
  lossDate: '',
  lossType: '',
  description: '',
  evidenceUrls: '',
}

export default function NewClaimForm({ onSubmitClaim }) {
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const validationErrors = validateClaimForm(values)
    setErrors(validationErrors)
    setSubmitError('')

    if (!isFormValid(validationErrors)) return

    setIsSubmitting(true)
    try {
      await onSubmitClaim(values)
      setValues(EMPTY_FORM)
      setErrors({})
    } catch (error) {
      setSubmitError(error.message || 'Something went wrong submitting the claim. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section id="new-claim" className="new-claim-form" aria-label="Submit a new claim">
      <h2>Submit a New Claim</h2>
      <p className="new-claim-form__subtitle">
        Provide claimant and loss details. The agentic pipeline will assess risk and route the claim automatically.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="new-claim-form__grid">
          <Field label="Claimant Name" name="claimantName" error={errors.claimantName}>
            <input
              id="claimantName"
              name="claimantName"
              type="text"
              value={values.claimantName}
              onChange={handleChange}
              aria-invalid={Boolean(errors.claimantName)}
            />
          </Field>

          <Field label="Policy Number" name="policyNumber" error={errors.policyNumber}>
            <input
              id="policyNumber"
              name="policyNumber"
              type="text"
              placeholder="POL-COMM-0000"
              value={values.policyNumber}
              onChange={handleChange}
              aria-invalid={Boolean(errors.policyNumber)}
            />
          </Field>

          <Field label="Amount Claimed (USD)" name="amountClaimed" error={errors.amountClaimed}>
            <input
              id="amountClaimed"
              name="amountClaimed"
              type="number"
              min="0.01"
              step="0.01"
              value={values.amountClaimed}
              onChange={handleChange}
              aria-invalid={Boolean(errors.amountClaimed)}
            />
          </Field>

          <Field label="Loss Date" name="lossDate" error={errors.lossDate}>
            <input
              id="lossDate"
              name="lossDate"
              type="date"
              value={values.lossDate}
              onChange={handleChange}
              aria-invalid={Boolean(errors.lossDate)}
            />
          </Field>

          <Field label="Loss Type" name="lossType" error={errors.lossType}>
            <select
              id="lossType"
              name="lossType"
              value={values.lossType}
              onChange={handleChange}
              aria-invalid={Boolean(errors.lossType)}
            >
              <option value="">Select loss type…</option>
              {LOSS_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Supporting Documentation (URLs, comma-separated)" name="evidenceUrls" optional>
            <input
              id="evidenceUrls"
              name="evidenceUrls"
              type="text"
              placeholder="https://…, https://…"
              value={values.evidenceUrls}
              onChange={handleChange}
            />
          </Field>
        </div>

        <Field label="Description of Loss" name="description" error={errors.description} fullWidth>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={values.description}
            onChange={handleChange}
            aria-invalid={Boolean(errors.description)}
          />
        </Field>

        {submitError && <div className="new-claim-form__error">{submitError}</div>}

        <div className="new-claim-form__actions">
          <Button type="submit" isLoading={isSubmitting}>
            Submit Claim
          </Button>
        </div>
      </form>
    </section>
  )
}

function Field({ label, name, error, optional, fullWidth, children }) {
  return (
    <div className={`field ${fullWidth ? 'field--full' : ''}`}>
      <label htmlFor={name}>
        {label} {optional && <span className="field__optional">(optional)</span>}
      </label>
      {children}
      {error && <span className="form-error">{error}</span>}
    </div>
  )
}