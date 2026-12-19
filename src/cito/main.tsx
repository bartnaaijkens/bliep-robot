import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CitoApp } from './CitoApp'
import './cito.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CitoApp />
  </StrictMode>,
)
