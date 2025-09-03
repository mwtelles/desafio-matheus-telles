import React from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { ThemeProvider } from 'styled-components'
import { GlobalStyle } from './styles/global'
import { theme } from './styles/theme'
import { AuthProvider, useAuth } from './contexts/Auth'
import { NotifyProvider } from './contexts/Notify'
import Toaster from './components/Toaster'
import HttpNotifyBridge from './bridges/HttpNotifyBridge'
import { router } from './router'

function AppRouterBridge() {
  const auth = useAuth()
  return <RouterProvider router={router} context={{ auth }} />
}

const root = createRoot(document.getElementById('root')!)
root.render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <NotifyProvider>
        <AuthProvider>
          <HttpNotifyBridge />
          <Toaster />
          <AppRouterBridge />
        </AuthProvider>
      </NotifyProvider>
    </ThemeProvider>
  </React.StrictMode>,
)
