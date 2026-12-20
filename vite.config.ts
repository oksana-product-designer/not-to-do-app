/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Vite builds and serves the app; the `test` block configures Vitest.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    // Placeholder values so src/lib/supabase.ts loads in unit tests. Tests
    // that touch auth mock the client; nothing here reaches a server.
    env: {
      VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
    },
    include: ['src/**/*.test.{ts,tsx}', 'tests/privacy/**/*.test.ts'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
})
