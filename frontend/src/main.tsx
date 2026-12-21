import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'geist/css/sans.css'
import 'geist/css/mono.css'
import App from '@/app/App'
import '@/styles/global.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element was not found')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
