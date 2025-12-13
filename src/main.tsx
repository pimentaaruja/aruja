import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import '@/styles/index.css'

// Suppress console warnings in development (after warnings are fixed, remove this)
if (import.meta.env.PROD) {
  console.log = (...args) => {
    if (args[0]?.includes?.('React.')) {
      return
    }
    console.log(...args)
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
