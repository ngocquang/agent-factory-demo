import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/patrick-hand/400.css'
import './styles/tokens.css'
import './index.css'
import App from './App.tsx'

const root = document.getElementById('root')
if (root === null) throw new Error('the page has no #root element')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
