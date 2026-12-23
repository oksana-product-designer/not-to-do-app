import { Outlet, type RouteObject } from 'react-router'
import { AppLayout } from '../components/AppLayout/AppLayout.tsx'
import { AuthProvider } from '../features/auth/AuthProvider.tsx'
import { PublicOnly, RequireAuth } from '../features/auth/guards.tsx'
import { ForgotPage } from './auth/ForgotPage.tsx'
import { LogInPage } from './auth/LogInPage.tsx'
import { ResetPage } from './auth/ResetPage.tsx'
import { SignUpPage } from './auth/SignUpPage.tsx'
import { VerifyPage } from './auth/VerifyPage.tsx'
import { DashboardPage } from './dashboard/DashboardPage.tsx'
import { NewNotToDoDialog } from './dashboard/NewNotToDoDialog.tsx'
import { NotFoundPage } from './not-found/NotFoundPage.tsx'
import { PlaceholderPage } from './placeholder/PlaceholderPage.tsx'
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
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                element: <DashboardPage />,
                children: [
                  { path: '/', element: null },
                  // Opens over the dashboard, so a refresh lands in the same place (IA URL map).
                  { path: '/not-to-dos/new', element: <NewNotToDoDialog /> },
                ],
              },
              { path: '/not-to-dos', element: <PlaceholderPage title="Not-to-do’s" /> },
              { path: '/projects', element: <PlaceholderPage title="Projects" /> },
              { path: '/log', element: <PlaceholderPage title="Activity log" /> },
            ],
          },
        ],
      },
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
