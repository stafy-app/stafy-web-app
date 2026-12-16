import { RouterProvider } from '@tanstack/react-router'
import { useEffect } from 'react'
import './App.css'
import { AuthProvider } from './context/AuthProvider'
import { ToastHost } from './components/toast/ToastHost'
import { startChartGlow } from './lib/chartGlow'
import { startGlassSpotlight } from './lib/glassSpotlight'
import { router } from './routes'

function App() {
  useEffect(startGlassSpotlight, [])
  useEffect(startChartGlow, [])

  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <ToastHost />
    </AuthProvider>
  )
}

export default App
