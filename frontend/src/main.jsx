import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
document.documentElement.classList.add('js')
const themeColor = document.querySelector('meta[name="theme-color"]')
const paletteColor = (name) => getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim()
if (themeColor) {
  themeColor.setAttribute('content', paletteColor('deep-navy'))
}
const favicon = document.querySelector('link[rel="icon"]')
if (favicon) {
  const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="14" fill="${paletteColor('deep-navy')}"/><path d="M5 24h9l5-12 8 25 6-16 4 7h6" fill="none" stroke="${paletteColor('sky')}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  favicon.setAttribute('href', `data:image/svg+xml,${encodeURIComponent(icon)}`)
}
if (import.meta.env.DEV) {
  import('./contrastAudit.js')
  import('web-vitals').then(({ getCLS, getFCP, getFID, getLCP, getTTFB }) => {
    const logMetric = ({ name, value }) => {
      const unit = name === 'CLS' ? 'score' : 'ms'
      console.info(`[web-vitals] ${name}: ${value.toFixed(2)} ${unit}`)
    }

    getCLS(logMetric)
    getFCP(logMetric)
    getFID(logMetric)
    getLCP(logMetric)
    getTTFB(logMetric)
  })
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
