'use client'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { GlassCard } from '@/components/ui/GlassCard'

interface Tool { name: string; latency_ms: number; throughput: string; cost_model: string; ecosystem_score: number; failure_scenario: string; tradeoffs: string[] }
interface CompareData { tools: Tool[] }

const withFallback = (value: unknown, fallback = 'N/A') => {
  const text = String(value ?? '').trim()
  return text ? text : fallback
}

const parseLatency = (value: unknown): number | null => {
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}

const parseScore = (value: unknown): number => {
  const n = Number(value)
  if (!Number.isFinite(n)) return 3
  return Math.min(5, Math.max(1, Math.round(n)))
}

function ComparePage() {
  const params = useSearchParams()
  const router = useRouter()
  const toolsFromUrl = params.get('tools')?.split(',').filter(Boolean) || []
  const [fallbackTools, setFallbackTools] = useState<string[]>([])
  const tools = toolsFromUrl.length ? toolsFromUrl : fallbackTools
  const [input, setInput] = useState('')
  const [data, setData] = useState<CompareData | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadedFromSavedSet, setLoadedFromSavedSet] = useState(false)
  const [aiAnswer, setAiAnswer] = useState('')
  const [aiQ, setAiQ] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [showAI, setShowAI] = useState(false)

  const addTool = (raw: string) => {
    const slug = raw.trim().toLowerCase().replace(/\s+/g, '-')
    if (!slug || tools.includes(slug)) return
    const next = [...tools, slug]
    setFallbackTools(next)
    router.push(`/app/compare?tools=${next.join(',')}`)
    setInput('')
    try { localStorage.setItem('compareTools', JSON.stringify(next)) } catch {}
  }

  const removeTool = (slug: string) => {
    const next = tools.filter(t => t !== slug)
    setLoadedFromSavedSet(false)
    setFallbackTools(next)
    router.push(next.length ? `/app/compare?tools=${next.join(',')}` : '/app/compare')
    try { localStorage.setItem('compareTools', JSON.stringify(next)) } catch {}
  }

  const clearSavedTools = () => {
    setLoadedFromSavedSet(false)
    setFallbackTools([])
    try { localStorage.removeItem('compareTools') } catch {}
    if (toolsFromUrl.length) {
      router.push('/app/compare')
    }
  }

  useEffect(() => {
    // If no tools in the URL, restore from localStorage and compare immediately.
    if (!toolsFromUrl.length) {
      try {
        const saved = JSON.parse(localStorage.getItem('compareTools') || '[]')
        if (Array.isArray(saved) && saved.length) {
          const normalized = saved
            .map((t: unknown) => String(t).trim().toLowerCase().replace(/\s+/g, '-'))
            .filter(Boolean)
          const deduped = Array.from(new Set(normalized))
          setFallbackTools(deduped)
          setLoadedFromSavedSet(deduped.length > 0)
        }
      } catch {}
    }
  }, [toolsFromUrl.length])

  useEffect(() => {
    if (!tools.length) { setData(null); return }
    setLoading(true)
    fetch(`http://localhost:8001/api/compare?tools=${tools.join(',')}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [tools.join(','), params])

  const exportReport = () => {
    if (!data) return
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'comparison-report.json'; a.click()
    URL.revokeObjectURL(url)
  }

  const askAI = async () => {
    if (!aiQ.trim()) return
    setAiLoading(true)
    const r = await fetch('http://localhost:8001/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: aiQ }) })
    const d = await r.json()
    setAiAnswer(d.recommendation ? `${d.recommendation}: ${d.why?.[0] || ''}` : 'No answer')
    setAiLoading(false)
  }

  const METRICS = [
    {
      key: 'latency_ms',
      label: 'Latency (p99)',
      sub: 'Tail latency in ms',
      render: (t: Tool) => {
        const latency = parseLatency(t.latency_ms)
        const pct = latency === null ? 0 : Math.min(100, ((30 - latency) / 30) * 100)

        return (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-slate-300">{latency === null ? 'N/A' : `${latency}ms`}</span>
              <span className={`text-[10px] ${latency !== null && latency < 5 ? 'text-emerald-500' : latency !== null && latency < 20 ? 'text-yellow-500' : 'text-slate-500'}`}>
                {latency === null ? 'Unknown' : latency < 5 ? 'Optimal' : latency < 20 ? 'Stable' : 'Varied'}
              </span>
            </div>
            <div className="w-full bg-white/10 h-1.5 rounded-full">
              <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )
      },
    },
    { key: 'throughput', label: 'Throughput', sub: 'GB/s per cluster', render: (t: Tool) => (
      <div><div className="text-xs text-white font-medium">{withFallback(t.throughput)}</div></div>
    )},
    { key: 'cost_model', label: 'Cost Model', sub: 'TCO Projection', render: (t: Tool) => (
      <div className="text-xs text-slate-400">{withFallback(t.cost_model)}</div>
    )},
    { key: 'ecosystem_score', label: 'Ecosystem Maturity', sub: 'Connectors & Tooling', render: (t: Tool) => (
      <div className="flex gap-1">
        {[1,2,3,4,5].map(i => <span key={i} className={`w-2 h-2 rounded-full ${i <= parseScore(t.ecosystem_score) ? 'bg-blue-500' : 'bg-slate-700'}`} />)}
      </div>
    )},
    { key: 'failure_scenario', label: 'Failure Scenarios', sub: 'Risk profile', render: (t: Tool) => (
      <div className="text-[11px] text-slate-400 leading-relaxed">{withFallback(t.failure_scenario, 'No failure scenario documented yet.')}</div>
    ), error: true},
  ]

  const TOOL_ICONS: Record<string, string> = { kafka: 'data_object', kinesis: 'cloud_done', redpanda: 'speed', qdrant: 'hub', pinecone: 'device_hub', weaviate: 'auto_graph', default: 'settings' }
  const TOOL_COLORS: Record<string, string> = { kafka: 'text-blue-500', kinesis: 'text-orange-400', redpanda: 'text-red-500', default: 'text-primary' }

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-[1440px] mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1">
            <h1 className="text-h1 text-white">Compare Tools</h1>
            {loadedFromSavedSet && !toolsFromUrl.length && (
              <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[11px] text-blue-200">
                <span className="ms text-xs">history</span>
                <span>Loaded saved compare set.</span>
                <button onClick={clearSavedTools} className="text-blue-100/90 hover:text-white underline underline-offset-2">
                  Clear
                </button>
              </div>
            )}
            <p className="text-slate-400 text-body-sm mt-1">
              {tools.length ? `Side-by-side technical evaluation of ${tools.join(', ')}.` : 'Add tools below to start a comparison.'}
            </p>
            {/* Tool picker */}
            <div className="flex items-center gap-2 mt-4 flex-wrap">
              {tools.map(t => (
                <span key={t} className="flex items-center gap-1.5 px-3 py-1 rounded-full glass-surface text-xs text-white capitalize">
                  {t}
                  <button onClick={() => removeTool(t)} className="ms text-slate-500 hover:text-red-400 text-xs leading-none transition-colors">close</button>
                </span>
              ))}
              <div className="flex items-center gap-2">
                <input
                  className="bg-black/40 border border-white/10 rounded-lg px-3 py-1 text-xs text-white placeholder:text-slate-600 outline-none focus:border-blue-500/50 w-40"
                  placeholder="Add tool (e.g. flink)"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') addTool(input) }}
                />
                <button onClick={() => addTool(input)} className="btn-ghost px-3 py-1 text-xs flex items-center gap-1">
                  <span className="ms text-sm">add</span> Add
                </button>
              </div>
            </div>
          </div>
          <div className="flex gap-3 ml-6 self-start">
            <button onClick={() => setShowAI(v => !v)} className="btn-ghost px-4 py-2 text-xs flex items-center gap-2">
              <span className="ms text-sm">auto_awesome</span> Ask Architect AI
            </button>
            <button onClick={exportReport} disabled={!data} className="btn-primary px-4 py-2 text-xs flex items-center gap-2 disabled:opacity-40">
              <span className="ms text-sm">export_notes</span> Export Report
            </button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Table */}
          <div className="col-span-9">
            <GlassCard className="overflow-hidden">
              {!tools.length ? (
                <div className="p-16 text-center space-y-4">
                  <span className="ms text-slate-600 text-5xl block">compare_arrows</span>
                  <p className="text-slate-400 text-sm">Add two or more tools above to start comparing.</p>
                  <div className="flex flex-wrap justify-center gap-2 pt-2">
                    {['kafka','kinesis','redpanda','flink','qdrant','pinecone'].map(s => (
                      <button key={s} onClick={() => { const next = [...tools, s]; router.push(`/app/compare?tools=${next.join(',')}`) }}
                        className="px-3 py-1 rounded-full glass-surface text-xs text-slate-400 hover:text-white capitalize transition-colors">
                        + {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : loading ? (
                <div className="p-8 text-center text-slate-400 text-sm">Loading comparison data...</div>
              ) : data ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/5">
                        <th className="p-6 text-[10px] text-slate-400 uppercase tracking-widest">Metric Cluster</th>
                        {data.tools.map(t => (
                          <th key={t.name} className="p-6 border-l border-white/5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded bg-slate-800 flex items-center justify-center border border-white/10">
                                <span className={`ms ${TOOL_COLORS[t.name.toLowerCase()] || TOOL_COLORS.default}`}>
                                  {TOOL_ICONS[t.name.toLowerCase()] || TOOL_ICONS.default}
                                </span>
                              </div>
                              <div>
                                <span className="block text-white font-bold capitalize">{t.name}</span>
                                <span className="block text-[10px] text-slate-500">{t.latency_ms}ms p99</span>
                              </div>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      {METRICS.map(m => (
                        <tr key={m.key} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-6">
                            <div className="flex items-center gap-2">
                              {m.error && <span className="ms text-error text-xs">report</span>}
                              <span className={`font-bold block ${m.error ? 'text-error' : 'text-white'}`}>{m.label}</span>
                            </div>
                            <span className="text-[10px] text-slate-500">{m.sub}</span>
                          </td>
                          {data.tools.map(t => (
                            <td key={t.name} className="p-6 border-l border-white/5">{m.render(t)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </GlassCard>

            {/* Bento cards */}
            {data && (
              <div className="grid grid-cols-3 gap-6 mt-6">
                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] text-slate-400 uppercase">Scaling Speed</span>
                    <span className="ms text-blue-500 text-sm">trending_up</span>
                  </div>
                  <div className="text-2xl font-bold text-white">Fast <span className="text-[10px] text-emerald-500">+40% vs Legacy</span></div>
                  <p className="text-[10px] text-slate-500 mt-2">{data.tools[0]?.name} leads in cluster expansion time.</p>
                </GlassCard>
                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] text-slate-400 uppercase">Op. Complexity</span>
                    <span className="ms text-blue-500 text-sm">settings_input_component</span>
                  </div>
                  <div className="text-2xl font-bold text-white">Medium <span className="text-[10px] text-slate-500">Normalized</span></div>
                  <p className="text-[10px] text-slate-500 mt-2">Managed options win for zero-ops workflows.</p>
                </GlassCard>
                <GlassCard className="p-6 border-l-2 border-l-blue-600">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] text-blue-500 uppercase">Architect's Pick</span>
                    <span className="ms text-blue-500 text-sm">star</span>
                  </div>
                  <div className="text-2xl font-bold text-white capitalize">{data.tools.sort((a, b) => a.latency_ms - b.latency_ms)[0]?.name}</div>
                  <p className="text-[10px] text-slate-400 mt-2">Recommended for lowest p99 tail latency.</p>
                </GlassCard>
              </div>
            )}
          </div>

          {/* Right panel */}
          <aside className="col-span-3 space-y-6">
            {/* AI Summary */}
            <GlassCard className="p-6 relative overflow-hidden">
              <div className="absolute top-2 right-2">
                <div className="flex h-2 w-2">
                  <div className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-blue-400 opacity-75" />
                  <div className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                </div>
              </div>
              <div className="flex items-center gap-2 mb-4">
                <span className="ms text-blue-500">auto_awesome</span>
                <span className="font-bold text-white text-sm">AI Summary & Tradeoffs</span>
              </div>
              <div className="space-y-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Primary Tradeoff</span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {data ? `${data.tools[0]?.name} offers the best latency profile at ${data.tools[0]?.latency_ms}ms p99, while managed options provide zero operational overhead.` : 'Run a comparison to see the AI summary.'}
                  </p>
                </div>
                {data && (
                  <div className="pt-3 border-t border-white/10">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Hard Constraints</span>
                    <ul className="space-y-2">
                      {data.tools.slice(0, 3).flatMap(t => t.tradeoffs || []).slice(0, 3).map((tr, i) => (
                        <li key={i} className="flex gap-2 items-start">
                          <span className="ms text-blue-500 text-xs mt-0.5">check_circle</span>
                          <span className="text-xs text-slate-400">{tr}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </GlassCard>

            {/* Ask Architect AI panel */}
            {showAI && (
              <GlassCard className="p-6">
                <div className="text-sm font-bold text-white mb-3">Ask Architect AI</div>
                <textarea className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-600 outline-none focus:border-blue-500/50 h-20 resize-none"
                  placeholder="Which option scales best past 1M events/sec?" value={aiQ} onChange={e => setAiQ(e.target.value)} />
                <button onClick={askAI} disabled={aiLoading} className="w-full btn-primary py-2 text-xs mt-2 disabled:opacity-50">
                  {aiLoading ? 'Thinking...' : 'Ask'}
                </button>
                {aiAnswer && <p className="text-xs text-slate-300 mt-3 leading-relaxed">{aiAnswer}</p>}
              </GlassCard>
            )}

            {/* Regional availability */}
            <GlassCard className="p-6">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4">Regional Availability</span>
              <div className="space-y-3">
                {[['US-East-1','online'],['EU-Central-1','online'],['AP-South-1','degraded']].map(([r, s]) => (
                  <div key={r} className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">{r}</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${s === 'online' ? 'text-emerald-500 bg-emerald-500/10' : 'text-yellow-500 bg-yellow-500/10'}`}>{s.toUpperCase()}</span>
                  </div>
                ))}
              </div>
            </GlassCard>

            <button onClick={() => router.push('/app/architect')} className="w-full btn-primary py-3 text-sm flex items-center justify-center gap-2">
              <span className="ms text-sm">architecture</span> Generate Architecture
            </button>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default function ComparePageWrapper() {
  return <Suspense fallback={<div className="flex items-center justify-center h-full text-slate-400">Loading...</div>}><ComparePage /></Suspense>
}
