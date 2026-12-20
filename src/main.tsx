import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/base.css'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Missing #root element in index.html')
const root = createRoot(rootElement)

// The app can't start without its Supabase settings (src/lib/supabase.ts).
// Check first and say so on screen, instead of leaving a blank page when a
// build is missing them (for example a Vercel environment without the keys).
if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) {
  root.render(
    <StrictMode>
      <main style={{ display: 'grid', placeContent: 'center', minHeight: '100vh', padding: 'var(--space-5)', textAlign: 'center' }}>
        <h1 className="type-title-section">The app is missing its settings</h1>
        <p className="type-body-muted">
          This build has no VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY. Add both to the hosting environment and build again.
        </p>
      </main>
    </StrictMode>,
  )
} else {
  // Loaded only when the settings exist, so the Supabase client never throws here.
  const { App } = await import('./App.tsx')
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
