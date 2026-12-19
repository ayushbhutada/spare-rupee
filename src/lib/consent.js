// ---------------------------------------------------------------------------
// consent.js — a MOCK of Account Aggregator (AA) style consent.
//
// In the real AA framework, you approve a "consent artefact" in an AA app that
// says what data is shared, why, and for how long, and you can revoke it.
// Here we just save a small object in the browser (localStorage). Nothing is
// sent anywhere.
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'spare-rupee:consent'

// Create a new consent that lasts `durationMonths` from now.
export function createConsent(durationMonths) {
  const approvedAt = new Date()
  const expiresAt = new Date(approvedAt)
  expiresAt.setMonth(expiresAt.getMonth() + durationMonths)
  return {
    id: 'CNS-' + Math.random().toString(36).slice(2, 8).toUpperCase(), // fake reference
    status: 'ACTIVE',
    durationMonths,
    approvedAt: approvedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
  }
}

// Read the saved consent. Returns null if there is none, or it has expired.
export function loadConsent() {
  try {
    const consent = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!consent || consent.status !== 'ACTIVE') return null
    if (new Date(consent.expiresAt) < new Date()) return null
    return consent
  } catch {
    return null // storage blocked or corrupted: just act as if there's no consent
  }
}

export function saveConsent(consent) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(consent)) } catch { /* ignore */ }
}

// Revoking deletes the consent (and so access to the data) from this device.
export function revokeConsent() {
  try { localStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
}
