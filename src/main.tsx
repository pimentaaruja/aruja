import React from 'react'
import ReactDOM from 'react-dom/client'
import { FluentProvider } from '@fluentui/react-components'
import { appTheme } from './theme'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <FluentProvider theme={appTheme} style={{ height: '100vh', background: 'transparent' }}>
      <App />
    </FluentProvider>
  </React.StrictMode>,
)
