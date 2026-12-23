import { Outlet, type RouteObject } from 'react-router'
import { AuthProvider } from '../features/auth/AuthProvider.tsx'
import { PublicOnly, RequireAuth } from '../features/auth/guards.tsx'
import { ForgotPage } from './auth/ForgotPage.tsx'
import { LogInPage } from './auth/LogInPage.tsx'
import { ResetPage } from './auth/ResetPage.tsx'
import { SignUpPage } from './auth/SignUpPage.tsx'
import { VerifyPage } from './auth/VerifyPage.tsx'
import { HomePage } from './home/HomePage.tsx'
import { NotFoundPage } from './not-found/NotFoundPage.tsx'
import { AuthPreviewPage } from './preview/AuthPreviewPage.tsx'
import { ComponentsPage } from './preview/ComponentsPage.tsx'

// The URL map from the IA (docs/ia.html). Each screen gets its own folder
// in src/routes/ as its story is built.
export const routes: RouteObject[] = [
  {
    element: (
      <AuthProvider>
        <Outlet />
      </AuthProvider>
    ),
    children: [
      // App pages: signed-in people only.
      { element: <RequireAuth />, children: [{ path: '/', element: <HomePage /> }] },
      // Auth forms: signed-out people only.
      {
        element: <PublicOnly />,
        children: [
          { path: '/signup', element: <SignUpPage /> },
          { path: '/login', element: <LogInPage /> },
          { path: '/forgot', element: <ForgotPage /> },
        ],
      },
      // Opened from email links, signed in or not.
      { path: '/verify', element: <VerifyPage /> },
      { path: '/reset', element: <ResetPage /> },
      // Design check pages, not linked from the app (not in the IA).
      { path: '/_components', element: <ComponentsPage /> },
      { path: '/_components/auth', element: <AuthPreviewPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
