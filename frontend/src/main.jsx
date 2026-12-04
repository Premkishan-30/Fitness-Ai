import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/figtree'
import './index.css'
import './designSystem.css'
document.documentElement.classList.add('js')
if (import.meta.env.DEV) {
  import('./contrastAudit.js')
}
import App from './App.jsx'
import ScrollProvider from './ScrollProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ScrollProvider>
      <App />
    </ScrollProvider>
  </StrictMode>,
)
