import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initializeSheshatAuth } from './sheshatCloud'

if (window.location.pathname === '/home' && sessionStorage.getItem('sheshat.logout')) {
  sessionStorage.removeItem('sheshat.logout')
  window.history.replaceState(null, '', '/')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

void initializeSheshatAuth()
