import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initializeSheshatAuth } from './sheshatCloud'
import { LANDING_ORIGIN, siteSurface } from './siteUrls'

const logoutReturnPath = window.location.pathname
const returnedFromLogout = logoutReturnPath === '/home' || (logoutReturnPath === '/' && siteSurface() === 'app')
if (returnedFromLogout && sessionStorage.getItem('sheshat.logout')) {
  sessionStorage.removeItem('sheshat.logout')
  if (siteSurface() === 'app') window.location.replace(`${LANDING_ORIGIN}/`)
  else window.history.replaceState(null, '', '/')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

void initializeSheshatAuth()
