import type { RouteObject } from 'react-router'
import { HomePage } from './home/HomePage.tsx'
import { NotFoundPage } from './not-found/NotFoundPage.tsx'
import { AuthPreviewPage } from './preview/AuthPreviewPage.tsx'
import { ComponentsPage } from './preview/ComponentsPage.tsx'

// The URL map from the IA (docs/ia.html). Each screen gets its own folder
// in src/routes/ as its story is built.
export const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  // Design check pages, not linked from the app (not in the IA).
  { path: '/_components', element: <ComponentsPage /> },
  { path: '/_components/auth', element: <AuthPreviewPage /> },
  { path: '*', element: <NotFoundPage /> },
]
