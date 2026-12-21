import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initializeSheshatAuth } from './sheshatCloud'
import { workspaceActions } from './workspaceStore'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

void initializeSheshatAuth().then((auth) => {
  if (auth.status === 'signed-in') void workspaceActions.syncCloudNow()
})
