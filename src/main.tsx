import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './header.css'
import './spatial.css'
import './entrance.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
