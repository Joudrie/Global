import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { initI18n } from './i18n'
import { restoreDeviceBackup } from './utils/deviceBackup'

// The language (src/i18n) is picked and its dictionary loaded before the first
// render, so a German player never sees a flash of English. English loads
// nothing; initI18n never throws.
// A save wiped from localStorage comes back from this device's IndexedDB copy
// first (utils/deviceBackup.ts), so the app never starts on an empty profile.
Promise.allSettled([initI18n(), restoreDeviceBackup()]).finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
