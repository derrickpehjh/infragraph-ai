'use client'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import NodeDetailOverlay from '@/components/NodeDetailOverlay'
import { GlassCard, GlowDot } from '@/components/ui/GlassCard'

const GraphCanvas = dynamic(() => import('@/components/GraphCanvas'), { ssr: false })

interface Evidence { tag: string; relevance: number; excerpt: string }
interface Alternative { name: string; reason: string }
interface Tradeoff { type: 'pro' | 'con'; text: string }

const TOOL_STOPWORDS = new Set([
  'the', 'and', 'or', 'with', 'for', 'vs', 'best', 'recommended', 'recommendation', 'use', 'choose', 'option', 'pipeline', 'architecture', 'system',
])

const slugifyCandidate = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter(w => !TOOL_STOPWORDS.has(w))
    .join('-')

const deriveCompareTools = (d: any): string[] => {
  const raw: string[] = []
  if (typeof d?.recommendation === 'string') raw.push(d.recommendation)
  if (Array.isArray(d?.alternatives)) raw.push(...d.alternatives.map((a: any) => a?.name).filter(Boolean))
  if (Array.isArray(d?.graph_nodes)) {
    raw.push(
      ...d.graph_nodes
        .filter((n: any) => (n?.type || '').toLowerCase() === 'tool')
        .map((n: any) => n?.id || n?.label)
        .filter(Boolean),
    )
  }

  const slugs = raw
    .flatMap((v: string) => v.split(/,|\bvs\b|\bor\b|\band\b/gi))
    .map(v => slugifyCandidate(v.trim()))
    .filter(Boolean)
    .filter(s => /^[a-z0-9-]{2,40}$/.test(s))

  return Array.from(new Set(slugs)).slice(0, 4)
}

function ExplorerInner() {
  const params = useSearchParams()
  const router = useRouter()
  const query = params.get('q') || ''
  const [activeQuery, setActiveQuery] = useState(query)

  const [loading, setLoading] = useState(false)
  const [graphNodes, setGraphNodes] = useState<any[]>([])
  const [graphEdges, setGraphEdges] = useState<any[]>([])
  const [evidence, setEvidence] = useState<Evidence[]>([])
  const [recommendation, setRecommendation] = useState('')
  const [why, setWhy] = useState<string[]>([])
  const [alternatives, setAlternatives] = useState<Alternative[]>([])
  const [tradeoffs, setTradeoffs] = useState<Tradeoff[]>([])
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [compareSet, setCompareSet] = useState<string[]>([])
  const [refineQ, setRefineQ] = useState('')
  const [error, setError] = useState('')

  const cacheExplorerState = (q: string, d: any) => {
    try {
      localStorage.setItem('explorerState', JSON.stringify({
        query: q,
        graph_nodes: d.graph_nodes || [],
        graph_edges: d.graph_edges || [],
        evidence: d.evidence || [],
        recommendation: d.recommendation || '',
        why: d.why || [],
        alternatives: d.alternatives || [],
        tradeoffs: d.tradeoffs || [],
      }))
    } catch {}
  }

  const runQuery = async (q: string) => {
    if (!q) return
    setActiveQuery(q)
    setLoading(true); setError('')
    try {
      const r = await fetch('http://localhost:8001/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q }) })
      if (!r.ok) throw new Error(`${r.status}`)
      const d = await r.json()
      setGraphNodes(d.graph_nodes || [])
      setGraphEdges(d.graph_edges || [])
      setEvidence(d.evidence || [])
      setRecommendation(d.recommendation || '')
      setWhy(d.why || [])
      setAlternatives(d.alternatives || [])
      setTradeoffs(d.tradeoffs || [])
      const autoCompare = deriveCompareTools(d)
      if (autoCompare.length) {
        setCompareSet(autoCompare)
        try { localStorage.setItem('compareTools', JSON.stringify(autoCompare)) } catch {}
      }
      cacheExplorerState(q, d)
      try { localStorage.setItem('queryDraft', q) } catch {}
    } catch (e: any) { setError(e.message || 'Query failed') }
    setLoading(false)
  }

  const discover = async (slug: string) => {
    try {
      const r = await fetch(`http://localhost:8001/api/graph/discover/${slug}?depth=2`)
      const d = await r.json()
      setGraphNodes(prev => {
        const ids = new Set(prev.map((n: any) => n.id))
        const newNodes = (d.nodes || []).filter((n: any) => !ids.has(n.id)).map((n: any) => ({ ...n, discovered: true }))
        return [...prev, ...newNodes]
      })
      setGraphEdges(prev => {
        const eids = new Set(prev.map((e: any) => `${e.source}-${e.target}`))
        const newEdges = (d.edges || []).filter((e: any) => !eids.has(`${e.source}-${e.target}`))
        return [...prev, ...newEdges]
      })
    } catch {}
  }

  const handleCompare = (slug: string) => {
    const updated = compareSet.includes(slug) ? compareSet.filter(s => s !== slug) : [...compareSet, slug]
    setCompareSet(updated)
    try { localStorage.setItem('compareTools', JSON.stringify(updated)) } catch {}
  }

  useEffect(() => {
    if (query) {
      setActiveQuery(query)
      runQuery(query)
      return
    }

    try {
      const saved = JSON.parse(localStorage.getItem('explorerState') || 'null')
      if (!saved) return
      setActiveQuery(saved.query || '')
      setGraphNodes(saved.graph_nodes || [])
      setGraphEdges(saved.graph_edges || [])
      setEvidence(saved.evidence || [])
      setRecommendation(saved.recommendation || '')
      setWhy(saved.why || [])
      setAlternatives(saved.alternatives || [])
      setTradeoffs(saved.tradeoffs || [])
    } catch {}
  }, [query])

  useEffect(() => {
    try {
      const savedCompare = JSON.parse(localStorage.getItem('compareTools') || '[]')
      if (Array.isArray(savedCompare)) setCompareSet(savedCompare)
    } catch {}
  }, [])

  const evidenceColor = (tag: string) => {
    if (tag.startsWith('DOC')) return 'text-blue-400 bg-blue-500/10 border-blue-500/20'
    if (tag.startsWith('RFC')) return 'text-slate-400 bg-white/5 border-white/10'
    return 'text-orange-400 bg-orange-500/10 border-orange-500/20'
  }

  return (
    <div className="h-full flex overflow-hidden relative">
      {/* LEFT — Evidence */}
      <section className="w-80 border-r border-white/5 flex flex-col glass-surface overflow-y-auto flex-shrink-0">
        <div className="p-4 border-b border-white/5">
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <span className="ms text-sm text-blue-500">data_exploration</span> Evidence Chain
          </h3>
          {/* Pipeline trace */}
          <div className="space-y-2 mb-4">
            {[
              { label: 'Query Intent', value: activeQuery || '—' },
              { label: 'LLM Reader', value: 'llama3.2' },
              { label: 'Wiki Pages', value: graphNodes.length > 0 ? `${graphNodes.length} nodes loaded` : '—' },
            ].map((step, i) => (
              <div key={i}>
                {i > 0 && <div className="flex justify-center -my-0.5"><div className="h-3 w-px bg-blue-500/40" /></div>}
                <div className="flex items-center gap-2 p-2 rounded bg-white/5 border border-white/5">
                  <GlowDot color={i === 0 ? 'blue' : 'green'} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-slate-400">{step.label}</p>
                    <p className="text-xs text-white truncate">{step.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Context fragments */}
          <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">Context Fragments</p>
          <div className="space-y-2">
            {loading && <div className="text-xs text-slate-500">Retrieving evidence...</div>}
            {error && <div className="text-xs text-red-400">{error}</div>}
            {evidence.map((e, i) => (
              <div key={i} className="p-3 rounded bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all cursor-pointer">
                <div className="flex justify-between mb-2">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border ${evidenceColor(e.tag)}`}>{e.tag}</span>
                  <span className="text-[10px] text-slate-500">Rel: {Number.isFinite(Number(e.relevance)) ? Number(e.relevance).toFixed(2) : '0.90'}</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">"{e.excerpt}"</p>
              </div>
            ))}
            {!loading && evidence.length === 0 && !error && (
              <div className="text-xs text-slate-600 italic">Enter a query above to load evidence...</div>
            )}
          </div>
        </div>

      </section>

      {/* CENTER — Graph */}
      <section className="flex-1 relative bg-[#020203]">
        {/* View mode toggle removed (unused) */}

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="glass-floating p-6 rounded-xl text-center">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-300">LLM reading wiki pages...</p>
            </div>
          </div>
        )}

        {graphNodes.length > 0 ? (
          <GraphCanvas nodes={graphNodes} edges={graphEdges} onNodeClick={setSelectedNode} selectedNodes={compareSet} />
        ) : !loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <span className="ms text-6xl text-slate-800 block mb-4">hub</span>
              <p className="text-slate-600 text-sm">Submit a query to explore the knowledge graph</p>
            </div>
          </div>
        )}

        {/* Node overlay */}
        <NodeDetailOverlay slug={selectedNode} onClose={() => setSelectedNode(null)} onCompare={handleCompare} onDiscover={discover} />
      </section>

      {/* RIGHT — Decision */}
      <section className="w-80 border-l border-white/5 flex flex-col glass-surface overflow-y-auto flex-shrink-0">
        <div className="p-4 border-b border-white/5">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <span className="ms text-sm text-blue-500">vital_signs</span> Decision
          </h3>
        </div>

        <div className="p-4 flex-1 space-y-6 overflow-y-auto">
          {loading && <div className="text-xs text-slate-500">Synthesizing recommendation...</div>}

          {recommendation && (
            <div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">Recommendation</div>
              <div className="glass-surface p-4 rounded-xl">
                <div className="text-xl font-bold text-white mb-1">{recommendation}</div>
                <div className="flex items-center gap-2">
                  <GlowDot color="blue" />
                  <span className="text-[10px] text-blue-400 uppercase tracking-wider">High Confidence</span>
                </div>
              </div>
            </div>
          )}

          {why.length > 0 && (
            <div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">Why</div>
              <ul className="space-y-2">
                {why.map((w, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="ms text-blue-500 text-sm mt-0.5">check_circle</span>
                    <span className="text-sm text-slate-300">{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {alternatives.length > 0 && (
            <div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">Alternatives</div>
              <div className="space-y-2">
                {alternatives.map((a, i) => (
                  <div key={i} className="glass-surface p-3 rounded-lg">
                    <div className="text-sm font-bold text-white">{a.name}</div>
                    <div className="text-[11px] text-slate-400">{a.reason}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tradeoffs.length > 0 && (
            <div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">Tradeoffs</div>
              <ul className="space-y-2">
                {tradeoffs.map((t, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className={`ms text-sm mt-0.5 ${t.type === 'pro' ? 'text-emerald-500' : 'text-red-400'}`}>{t.type === 'pro' ? 'add_circle' : 'remove_circle'}</span>
                    <span className="text-sm text-slate-400 italic">{t.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Refine */}
          {recommendation && (
            <div className="pt-4 border-t border-white/10">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">Refine Query</div>
              <div className="flex gap-2">
                <input className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-blue-500/50"
                  placeholder="What if I need multi-cloud?" value={refineQ} onChange={e => setRefineQ(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && refineQ && runQuery(refineQ)} />
                <button onClick={() => refineQ && runQuery(refineQ)} className="px-3 py-2 bg-primary-container rounded-lg text-xs text-white">→</button>
              </div>
            </div>
          )}

          {/* Action buttons */}
          {recommendation && (
            <div className="space-y-2 pt-2">
              <button
                onClick={() => {
                  const next = compareSet.length
                    ? compareSet
                    : deriveCompareTools({ recommendation, alternatives, graph_nodes: graphNodes })
                  if (next.length) {
                    try { localStorage.setItem('compareTools', JSON.stringify(next)) } catch {}
                    router.push(`/app/compare?tools=${next.join(',')}`)
                    return
                  }
                  router.push('/app/compare')
                }}
                className="w-full btn-ghost py-2 text-xs"
              >
                Compare Top Tools
              </button>
              <button onClick={() => router.push('/app/architect')} className="w-full btn-primary py-2 text-xs">Generate Architecture →</button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default function ExplorerPage() {
  return <Suspense fallback={<div className="flex items-center justify-center h-full text-slate-400">Loading...</div>}><ExplorerInner /></Suspense>
}
