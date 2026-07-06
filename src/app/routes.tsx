import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppShell from './AppShell'
import ProtectedRoute from './ProtectedRoute'
import LoginScreen from './LoginScreen'
import NotFound from './NotFound'
import { MODULES } from '../modules/registry'

// Flatten every module's routes under the single shell root route.
const moduleRoutes = MODULES.flatMap((m) => m.routes)

export const router = createBrowserRouter(
  [
    // Public route — outside the auth gate.
    { path: '/login', element: <LoginScreen /> },
    {
      path: '/',
      element: (
        <ProtectedRoute>
          <AppShell />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <Navigate to="kanban" replace /> },
        ...moduleRoutes,
        { path: '*', element: <NotFound /> },
      ],
    },
  ],
  // BASE_URL is '/wildalchemists-command-center/' in prod, '/' in dev.
  { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' },
)
