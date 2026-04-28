'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { GlowDot } from '@/components/ui/GlassCard'

const EXAMPLES = [
  { query: 'Low latency streaming on AWS for 10k events/sec', icon: 'bolt' },
  { query: 'Best vector DB for multi-tenant RAG', icon: 'hub' },
  { query: 'Kafka vs Kinesis cost comparison', icon: 'compare_arrows' },
  { query: 'Real-time fraud detection pipeline GCP', icon: 'security' },
]

const CARDS = [
  { icon: 'hub', title: 'Graph Reasoning Engine', desc: 'Trace dependencies across your entire stack with causal inference and latency propagation modeling.', route: '/app/explorer', stat: 'Active nodes: 14.2k' },
  { icon: 'database', title: 'RAG Evidence Layer', desc: 'Augment decisions with a curated wiki of cloud benchmarks, whitepapers, and real-world post-mortems.', route: '/app/explorer', stat: 'Karpathy LLM Wiki' },
  { icon: 'settings_input_component', title: 'Architecture Generator', desc: 'Convert reasoning paths into Infrastructure as Code. Export Terraform, Pulumi, or K8s manifests instantly.', route: '/app/architect', stat: 'IaC Export Ready' },
]

export default function QueryPage() {
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [showSug, setShowSug] = useState(false)
  const router = useRouter()

  const fetchSuggest = async (val: string) => {
    if (val.length < 2) { setSuggestions([]); return }
    try {
      const r = await fetch(`http://localhost:8001/api/search/suggest?q=${encodeURIComponent(val)}`)
      setSuggestions(await r.json())
      setShowSug(true)
    } catch {}
  }

  const submit = (query: string) => {
    if (!query.trim()) return
    setLoading(true)
    try { localStorage.setItem('queryDraft', query) } catch {}
    router.push(`/app/explorer?q=${encodeURIComponent(query)}`)
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem('queryDraft')
      if (saved) setQ(saved)
    } catch {}
  }, [])

  return (
    <div className="h-full overflow-y-auto">
      {/* Hero */}
      <section className="max-w-5xl mx-auto px-12 py-24 flex flex-col items-center text-center">
        <div className="mb-6 px-3 py-1 bg-primary-container/10 border border-primary-container/30 rounded-full inline-flex items-center gap-2">
          <GlowDot color="blue" />
          <span className="text-[10px] text-primary uppercase tracking-widest">Engine v2.4 Live</span>
        </div>
        <h1 className="text-display-lg text-white mb-6">
          Design AI systems with <span className="text-primary">real tradeoffs</span>, not guesses.
        </h1>
        <p className="text-on-surface-variant max-w-2xl mb-12 text-body-base">
          Graph-based reasoning + LLM Wiki + real-world evidence + architecture generation. Build production-grade infrastructure validated by empirical data.
        </p>

        {/* Search */}
        <div className="w-full max-w-2xl relative">
          <div className="glass-floating rounded-xl p-4 flex items-center gap-4 focus-within:ring-1 focus-within:ring-blue-500/50 transition-all">
            <span className="ms text-slate-400">search</span>
            <input
              className="bg-transparent border-none outline-none ring-0 w-full text-white placeholder:text-slate-600 text-body-base"
              placeholder="Compare Kafka vs Kinesis for 10k events/sec..."
              value={q}
              onChange={e => {
                setQ(e.target.value)
                try { localStorage.setItem('queryDraft', e.target.value) } catch {}
                fetchSuggest(e.target.value)
              }}
              onKeyDown={e => e.key === 'Enter' && submit(q)}
              onBlur={() => setTimeout(() => setShowSug(false), 150)}
            />
            <div className="flex items-center gap-1.5 shrink-0">
              <kbd className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[10px] font-bold text-slate-400">⌘</kbd>
              <kbd className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[10px] font-bold text-slate-400">K</kbd>
            </div>
          </div>

          {showSug && suggestions.length > 0 && (
            <div className="absolute top-full mt-2 w-full glass-floating rounded-xl overflow-hidden z-50 py-1">
              {suggestions.map((s: any, i: number) => (
                <button key={i} className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors" onMouseDown={() => submit(s.label)}>
                  <div className="text-sm text-white">{s.label}</div>
                  <div className="text-[10px] text-slate-400">{s.description}</div>
                </button>
              ))}
            </div>
          )}

          {/* Examples */}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {EXAMPLES.map(e => (
              <button key={e.query} onClick={() => {
                setQ(e.query)
                try { localStorage.setItem('queryDraft', e.query) } catch {}
              }}
                className="px-3 py-1.5 rounded-full border border-white/5 bg-white/[0.02] hover:bg-white/10 transition-colors flex items-center gap-2">
                <span className="text-[10px] font-bold text-primary uppercase">Example</span>
                <span className="text-slate-400 text-body-sm">{e.query}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="max-w-7xl mx-auto px-12 pb-32">
        <div className="grid md:grid-cols-3 gap-6">
          {CARDS.map(c => (
            <div key={c.title} onClick={() => router.push(c.route)}
              className="glass-surface rounded-xl p-8 flex flex-col gap-6 cursor-pointer group hover:bg-white/[0.06] transition-colors relative overflow-hidden">
              <div className="absolute inset-0 bg-primary-container/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-lg bg-primary-container/20 border border-primary-container/30 flex items-center justify-center mb-6">
                  <span className="ms text-primary">{c.icon}</span>
                </div>
                <h3 className="text-h2 text-white mb-2">{c.title}</h3>
                <p className="text-on-surface-variant text-body-sm">{c.desc}</p>
              </div>
              <div className="mt-auto relative z-10 flex items-center gap-2">
                <GlowDot color="blue" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{c.stat}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
