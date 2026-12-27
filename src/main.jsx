import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './styles/motion.css'

// Start every fresh app load at the homepage, instead of restoring an old section hash.
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
if (window.location.hash && window.location.hash !== '#home') {
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
