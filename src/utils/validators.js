export const LOSS_TYPES = [
  { value: 'property_damage', label: 'Property Damage' },
  { value: 'water_leak', label: 'Water Leak' },
  { value: 'fire', label: 'Fire' },
  { value: 'theft', label: 'Theft' },
]

export function validateLoginForm({ username, password }) {
  const errors = {}
  if (!username.trim()) errors.username = 'Username is required.'
  if (!password) errors.password = 'Password is required.'
  else if (password.length < 4) errors.password = 'Password must be at least 4 characters.'
  return errors
}

export function validateClaimForm(values) {
  const errors = {}

  if (!values.policyNumber.trim()) {
    errors.policyNumber = 'Policy number is required.'
  }

  if (!values.claimantName.trim()) {
    errors.claimantName = 'Claimant name is required.'
  }

  if (!values.amountClaimed) {
    errors.amountClaimed = 'Amount claimed is required.'
  } else if (Number.isNaN(Number(values.amountClaimed)) || Number(values.amountClaimed) <= 0) {
    errors.amountClaimed = 'Enter a valid amount greater than 0.'
  }

  if (!values.lossDate) {
    errors.lossDate = 'Loss date is required.'
  } else if (new Date(values.lossDate) > new Date()) {
    errors.lossDate = 'Loss date cannot be in the future.'
  }

  if (!values.lossType) {
    errors.lossType = 'Select a loss type.'
  }

  if (!values.description.trim()) {
    errors.description = 'Description is required.'
  } else if (values.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.'
  }

  return errors
}

export function isFormValid(errors) {
  return Object.keys(errors).length === 0
}