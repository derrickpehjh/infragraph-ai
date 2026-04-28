'use client'
import { useEffect, useState } from 'react'
import { GlassCard } from './ui/GlassCard'

interface NodeData { title: string; content: string; tags: string[]; related: string[]; evidence: { tag: string; excerpt: string }[] }

export default function NodeDetailOverlay({ slug, onClose, onCompare, onDiscover }: {
  slug: string | null; onClose: () => void; onCompare: (slug: string) => void; onDiscover: (slug: string) => void
}) {
  const [data, setData] = useState<NodeData | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!slug) { setData(null); return }
    setLoading(true)
    fetch(`/api/graph/nodes/${slug}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [slug])

  if (!slug) return null

  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-20 flex items-center justify-center p-8" onClick={onClose}>
      <GlassCard floating className="w-[480px] max-h-[80vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
        {loading && <div className="text-slate-400 text-sm">Loading...</div>}
        {data && (
          <>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-white font-bold text-lg">{data.title}</h3>
                <div className="flex flex-wrap gap-1 mt-2">
                  {data.tags?.map(t => <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-primary-container/20 text-primary border border-primary-container/30">{t}</span>)}
                </div>
              </div>
              <button onClick={onClose} className="text-slate-400 hover:text-white ms">close</button>
            </div>

            <div className="prose prose-invert prose-sm max-w-none text-slate-300 text-sm leading-relaxed mb-4 whitespace-pre-wrap">
              {data.content?.slice(0, 800)}{data.content?.length > 800 ? '...' : ''}
            </div>

            {data.evidence?.length > 0 && (
              <div className="mb-4">
                <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">Evidence</div>
                <div className="space-y-2">
                  {data.evidence.map((e, i) => (
                    <div key={i} className="p-2 rounded bg-white/[0.02] border border-white/5">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 mr-2">{e.tag}</span>
                      <span className="text-[11px] text-slate-400 italic">{e.excerpt}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.related?.length > 0 && (
              <div className="mb-4">
                <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">Related</div>
                <div className="flex flex-wrap gap-1">
                  {data.related.map(r => <span key={r} className="text-[11px] px-2 py-1 rounded bg-white/5 text-slate-300 border border-white/10">{r}</span>)}
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-4 border-t border-white/10">
              <button onClick={() => onCompare(slug)} className="flex-1 btn-ghost py-2 text-xs">Compare</button>
              <button onClick={() => { onDiscover(slug); onClose() }} className="flex-1 btn-ghost py-2 text-xs">Discover Neighbors</button>
            </div>
          </>
        )}
      </GlassCard>
    </div>
  )
}
