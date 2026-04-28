'use client'
import Link from 'next/link'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { clsx } from 'clsx'
import WikiPanel from '@/components/WikiPanel'

const NAV = [
  { href: '/app/query', icon: 'search_insights', label: 'Query' },
  { href: '/app/explorer', icon: 'hub', label: 'Explorer' },
  { href: '/app/compare', icon: 'compare_arrows', label: 'Compare' },
  { href: '/app/architect', icon: 'architecture', label: 'Architect' },
]

export default function Sidebar() {
  const path = usePathname()
  const [wikiOpen, setWikiOpen] = useState(false)
  return (
    <aside className="fixed left-0 top-0 h-full w-[240px] border-r border-white/10 bg-white/5 backdrop-blur-3xl flex flex-col z-50 shadow-[20px_0_40px_rgba(0,0,0,0.5)]">
      <div className="p-6">
        <Link href="/" className="block text-lg font-black tracking-tighter text-white uppercase mb-1">Decision Platform</Link>
        <div className="text-xs font-semibold uppercase tracking-widest text-slate-300 opacity-50">Infrastructure Engine</div>
      </div>
      <nav className="px-2 space-y-1">
        {NAV.map(({ href, icon, label }) => {
          const active = path === href || path.startsWith(href)
          return (
            <Link key={href} href={href} className={active ? 'nav-item-active' : 'nav-item'}>
              <span className="ms text-xl">{icon}</span>
              <span className="text-sm font-medium tracking-tight">{label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="px-2 pt-3 pb-2 border-t border-white/10 mt-3">
        <button
          type="button"
          onClick={() => setWikiOpen(v => !v)}
          className={clsx('nav-item w-full', wikiOpen && 'nav-item-active')}
        >
          <span className="ms text-xl">library_books</span>
          <span className="text-sm font-medium tracking-tight">Wiki Tools</span>
          <span className="ms text-sm ml-auto">{wikiOpen ? 'expand_less' : 'expand_more'}</span>
        </button>
        {wikiOpen && <WikiPanel />}
      </div>

      <div className="p-4 mt-auto border-t border-white/10">
        {/* No authentication UI — app is public */}
      </div>
    </aside>
  )
}
