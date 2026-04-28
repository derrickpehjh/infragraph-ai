'use client'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Suggestion { label: string; description: string; type: string; route: string }

export default function TopBar({ title = 'Decision Intelligence', placeholder = 'Search architecture registry...' }: { title?: string; placeholder?: string }) {
  const [q, setQ] = useState('')
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const timer = useRef<NodeJS.Timeout>()

  useEffect(() => {
    if (q.length < 2) { setSuggestions([]); setOpen(false); return }
    clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      try {
        const r = await fetch(`http://localhost:8001/api/search/suggest?q=${encodeURIComponent(q)}`)
        const d = await r.json()
        setSuggestions(d)
        setOpen(d.length > 0)
      } catch {}
    }, 300)
  }, [q])

  const submit = async (query: string) => {
    setOpen(false)
    router.push(`/app/explorer?q=${encodeURIComponent(query)}`)
  }

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-black/20 backdrop-blur-2xl flex items-center justify-between px-6 ml-[240px]">
      <div className="flex items-center gap-4 flex-1">
        <div className="hidden md:block text-sm font-bold text-white/90 mr-4">{title}</div>
        <div className="relative w-96">
          <span className="ms absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">search</span>
          <input
            className="w-full bg-black/40 border border-white/10 rounded-lg py-1.5 pl-10 pr-4 text-xs focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none text-white placeholder:text-slate-600 transition-all"
            placeholder={placeholder}
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && q && submit(q)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            onFocus={() => suggestions.length > 0 && setOpen(true)}
          />
          {open && (
            <div className="absolute top-full mt-2 w-full glass-floating rounded-xl overflow-hidden z-50 py-1">
              {suggestions.map((s, i) => (
                <button key={i} className="w-full text-left px-4 py-2.5 hover:bg-white/5 transition-colors flex items-center gap-3" onMouseDown={() => submit(s.label)}>
                  <div className="w-8 h-8 rounded bg-primary-container/20 border border-primary-container/30 flex items-center justify-center flex-shrink-0">
                    <span className="ms text-primary text-sm">compare_arrows</span>
                  </div>
                  <div>
                    <div className="text-sm text-white">{s.label}</div>
                    <div className="text-[10px] text-slate-400">{s.description}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4 text-slate-400">
        <span className="ms hover:text-blue-400 cursor-pointer transition-colors">sensors</span>
        <span className="ms hover:text-blue-400 cursor-pointer transition-colors relative">
          notifications
          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-blue-500 rounded-full" />
        </span>
        <span className="ms hover:text-blue-400 cursor-pointer transition-colors">settings</span>
      </div>
    </header>
  )
}
