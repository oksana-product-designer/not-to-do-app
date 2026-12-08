import type { RouteObject } from 'react-router'
import { HomePage } from './home/HomePage.tsx'
import { NotFoundPage } from './not-found/NotFoundPage.tsx'

// The URL map from the IA (docs/ia.html). Each screen gets its own folder
// in src/routes/ as its story is built.
export const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '*', element: <NotFoundPage /> },
]
