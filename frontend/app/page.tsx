'use client'
import QueryPage from './app/(shell)/query/page'

export default function LandingRedirectedQuery() {
  // Render the existing Query page UI directly at `/` so the landing
  // experience is the query UI without the app shell (no sidebar).
  return <QueryPage />
}
