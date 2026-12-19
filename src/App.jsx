// ---------------------------------------------------------------------------
// App.jsx — decides which screen to show.
//
//   landing  →  consent  →  dashboard
//
// If a consent was approved earlier and hasn't expired or been revoked, we
// skip straight to the data screen.
// ---------------------------------------------------------------------------
import { useState } from 'react'
import Landing from './screens/Landing.jsx'
import Consent from './screens/Consent.jsx'
import Dashboard from './screens/Dashboard.jsx'
import { createConsent, loadConsent, saveConsent, revokeConsent } from './lib/consent.js'

export default function App() {
  // The saved consent, if any (read once when the app opens).
  const [consent, setConsent] = useState(() => loadConsent())
  // Which screen is showing.
  const [screen, setScreen] = useState(() => (loadConsent() ? 'data' : 'landing'))
  // A one-off message for the landing screen, e.g. after revoking.
  const [notice, setNotice] = useState(null)

  // Move to a screen and jump back to the top of the page.
  function go(next) {
    setScreen(next)
    window.scrollTo(0, 0)
  }

  function handleApprove(durationMonths) {
    const c = createConsent(durationMonths)
    saveConsent(c)
    setConsent(c)
    setNotice(null)
    go('data')
  }

  function handleRevoke() {
    revokeConsent()
    setConsent(null)
    setNotice('Consent revoked. Your (dummy) transaction data has been removed from this device.')
    go('landing')
  }

  if (screen === 'consent') {
    return <Consent onApprove={handleApprove} onDecline={() => go('landing')} />
  }
  if (screen === 'data' && consent) {
    return <Dashboard consent={consent} onRevoke={handleRevoke} />
  }
  return <Landing notice={notice} onStart={() => { setNotice(null); go('consent') }} />
}
