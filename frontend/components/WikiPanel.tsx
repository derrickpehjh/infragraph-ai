'use client'
import { useState } from 'react'
import { GlassCard } from './ui/GlassCard'

type Tab = 'url' | 'bulk' | 'text' | 'discover' | 'log'

const DEFAULT_BULK_URLS = ``

interface BulkResult { url: string; status: string; title?: string; pages_created?: number; pages_updated?: number; error?: string }

// ── Log parsing ───────────────────────────────────────────────────────────────

type LogKind = 'ok' | 'err' | 'skip' | 'start' | 'done' | 'ingest' | 'raw'

interface LogRow {
  kind: LogKind
  index?: number   // current position e.g. 4
  total?: number   // total e.g. 84
  title?: string
  created?: number
  updated?: number
  url?: string
  error?: string
  raw: string
}

function parseEntry(line: string): LogRow {
  // BULK OK [4/84] 'Apache Kafka...' → +3 created, 1 updated
  let m = line.match(/^BULK OK \[(\d+)\/(\d+)\] '(.+)' → \+(\d+) created, (\d+) updated/)
  if (m) return { kind: 'ok', index: +m[1], total: +m[2], title: m[3], created: +m[4], updated: +m[5], raw: line }

  // BULK ERR [5/84] https://... — error msg
  m = line.match(/^BULK ERR \[(\d+)\/(\d+)\] (.+?) — (.+)/)
  if (m) return { kind: 'err', index: +m[1], total: +m[2], url: m[3], error: m[4], raw: line }

  // BULK SKIP url — reason
  m = line.match(/^BULK SKIP (.+?) — (.+)/)
  if (m) return { kind: 'skip', url: m[1], error: m[2], raw: line }

  // BULK START — 84 URLs queued
  m = line.match(/^BULK START — (\d+) URLs queued/)
  if (m) return { kind: 'start', total: +m[1], raw: line }

  // BULK DONE — 84 URLs processed
  m = line.match(/^BULK DONE — (\d+) URLs processed/)
  if (m) return { kind: 'done', total: +m[1], raw: line }

  // INGEST 'title' from source → 3 created, 1 updated
  m = line.match(/^INGEST '(.+)' from .+ → (\d+) created, (\d+) updated/)
  if (m) return { kind: 'ingest', title: m[1], created: +m[2], updated: +m[3], raw: line }

  return { kind: 'raw', raw: line }
}

function LogView({ entries, onRefresh }: { entries: string[]; onRefresh: () => void }) {
  const rows = entries.map(parseEntry)

  // Derive summary stats from parsed rows
  const startRow = rows.find(r => r.kind === 'start')
  const doneRow  = rows.find(r => r.kind === 'done')
  const okRows   = rows.filter(r => r.kind === 'ok')
  const errRows  = rows.filter(r => r.kind === 'err')
  const skipRows = rows.filter(r => r.kind === 'skip')
  const lastBulkRow = [...rows].reverse().find(r => r.kind === 'ok' || r.kind === 'err' || r.kind === 'skip')

  const total = startRow?.total ?? lastBulkRow?.total ?? 0
  const processed = okRows.length + errRows.length + skipRows.length
  const pct = total > 0 ? Math.round((processed / total) * 100) : 0
  const totalCreated = okRows.reduce((s, r) => s + (r.created ?? 0), 0)
  const isRunning = !!startRow && !doneRow

  return (
    <div className="space-y-2">
      {/* Summary bar — only shown once a bulk run has started */}
      {startRow && (
        <div className="bg-black/30 rounded-lg p-2 space-y-1.5">
          <div className="flex items-center justify-between text-[10px]">
            <span className={isRunning ? 'text-blue-400 animate-pulse' : 'text-emerald-400'}>
              {isRunning ? `⏳ Processing… ${processed}/${total}` : `✓ Done — ${processed}/${total} URLs`}
            </span>
            <div className="flex gap-2 text-slate-500">
              {okRows.length > 0   && <span className="text-emerald-500">✓ {okRows.length}</span>}
              {errRows.length > 0  && <span className="text-red-500">✗ {errRows.length}</span>}
              {skipRows.length > 0 && <span className="text-yellow-500">⚠ {skipRows.length}</span>}
              {totalCreated > 0    && <span className="text-slate-400">+{totalCreated} pages</span>}
            </div>
          </div>
          {/* Progress bar */}
          {total > 0 && (
            <div className="h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${doneRow ? 'bg-emerald-500' : 'bg-blue-500'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Row list */}
      <div className="max-h-44 overflow-y-auto space-y-0.5 pr-0.5">
        {rows.length === 0 && (
          <div className="text-[11px] text-slate-500 py-2 text-center">No log entries yet.</div>
        )}
        {rows.map((row, i) => <LogRowItem key={i} row={row} />)}
      </div>

      {/* Refresh button */}
      <button onClick={onRefresh}
        className="w-full text-[10px] text-slate-500 hover:text-slate-300 py-1 border border-white/5 rounded-md transition-colors">
        ↻ Refresh log
      </button>
    </div>
  )
}

function LogRowItem({ row }: { row: LogRow }) {
  if (row.kind === 'start') return (
    <div className="flex items-center gap-1.5 text-[10px] text-blue-400 py-0.5">
      <span>▶</span>
      <span className="font-semibold">Bulk start</span>
      <span className="text-slate-500 ml-1">{row.total} URLs queued</span>
    </div>
  )

  if (row.kind === 'done') return (
    <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 py-0.5 border-t border-white/5 mt-1 pt-1">
      <span>■</span>
      <span className="font-semibold">Bulk complete</span>
      <span className="text-slate-500 ml-1">{row.total} URLs processed</span>
    </div>
  )

  if (row.kind === 'ok') return (
    <div className="flex items-center gap-1.5 text-[10px] py-0.5">
      <span className="text-emerald-500 shrink-0">✓</span>
      <span className="text-slate-300 truncate flex-1">{row.title}</span>
      <span className="text-slate-600 shrink-0 ml-1">
        {row.index}/{row.total}
        {(row.created ?? 0) > 0 && <span className="text-emerald-700 ml-1">+{row.created}</span>}
      </span>
    </div>
  )

  if (row.kind === 'err') return (
    <div className="py-0.5">
      <div className="flex items-center gap-1.5 text-[10px]">
        <span className="text-red-500 shrink-0">✗</span>
        <span className="text-slate-400 truncate flex-1 font-mono text-[9px]">
          {row.url?.replace(/^https?:\/\//, '').slice(0, 48)}
        </span>
        <span className="text-slate-600 shrink-0">{row.index}/{row.total}</span>
      </div>
      {row.error && (
        <div className="text-[9px] text-red-400/70 ml-4 truncate">{row.error}</div>
      )}
    </div>
  )

  if (row.kind === 'skip') return (
    <div className="flex items-center gap-1.5 text-[10px] py-0.5">
      <span className="text-yellow-500 shrink-0">⚠</span>
      <span className="text-slate-500 truncate flex-1 font-mono text-[9px]">
        {row.url?.replace(/^https?:\/\//, '').slice(0, 52)}
      </span>
    </div>
  )

  if (row.kind === 'ingest') return (
    <div className="flex items-center gap-1.5 text-[10px] py-0.5">
      <span className="text-violet-400 shrink-0">↑</span>
      <span className="text-slate-300 truncate flex-1">{row.title}</span>
      <span className="text-slate-600 shrink-0">+{row.created}</span>
    </div>
  )

  // raw fallback — keep but de-emphasise
  return (
    <div className="text-[9px] font-mono text-slate-600 py-0.5 truncate">{row.raw}</div>
  )
}

export default function WikiPanel() {
  const [tab, setTab] = useState<Tab>('url')
  const [url, setUrl] = useState('')
  const [bulkUrls, setBulkUrls] = useState(DEFAULT_BULK_URLS)
  const [content, setContent] = useState('')
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [bulkResults, setBulkResults] = useState<BulkResult[]>([])
  const [bulkProgress, setBulkProgress] = useState('')
  const [logEntries, setLogEntries] = useState<string[]>([])

  const post = (path: string, body: object) =>
    fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

  const ingestUrl = async () => {
    if (!url.trim()) return
    setLoading(true); setResult(null)
    try {
      const r = await post('/api/wiki/ingest_url', { url: url.trim() })
      setResult(await r.json())
    } catch { setResult({ error: 'Failed' }) }
    setLoading(false)
  }

  const ingestBulk = async () => {
    const urls = bulkUrls.split('\n').map(u => u.trim()).filter(Boolean)
    if (!urls.length) return
    setLoading(true); setBulkResults([]); setBulkProgress(`Queuing ${urls.length} URLs...`)
    try {
      const r = await post('/api/wiki/ingest_bulk', { urls, delay_seconds: 3 })
      const d = await r.json()
      if (d.status === 'started') {
        setBulkProgress(`✓ ${d.url_count} URLs queued — processing in background. Switch to Log tab to watch progress.`)
        // auto-switch to log tab and start polling
        setTab('log')
        const poll = setInterval(async () => {
          const lr = await fetch('/api/wiki/log')
          const ld = await lr.json()
          setLogEntries(ld.entries || [])
          if ((ld.entries || []).some((e: string) => e.includes('BULK DONE'))) clearInterval(poll)
        }, 4000)
      } else {
        setBulkProgress(d.message || 'Started')
      }
    } catch { setBulkProgress('Failed to start bulk ingest — check backend is running') }
    setLoading(false)
  }

  const ingestText = async () => {
    if (!content.trim()) return
    setLoading(true); setResult(null)
    try {
      const r = await post('/api/wiki/ingest', { content, title: title || 'untitled', source: 'ui' })
      setResult(await r.json())
    } catch { setResult({ error: 'Failed' }) }
    setLoading(false)
  }

  const discover = async () => {
    setLoading(true); setResult(null)
    try {
      const r = await post('/api/wiki/lint', {})
      setResult(await r.json())
    } catch { setResult({ error: 'Failed' }) }
    setLoading(false)
  }

  const loadLog = async () => {
    try {
      const r = await fetch('/api/wiki/log')
      const d = await r.json()
      setLogEntries(d.entries || [])
    } catch {}
  }

  const TABS: { id: Tab; label: string }[] = [
    { id: 'url', label: 'URL' },
    { id: 'bulk', label: 'Bulk' },
    { id: 'text', label: 'Text' },
    { id: 'discover', label: 'Discover' },
    { id: 'log', label: 'Log' },
  ]

  return (
    <GlassCard className="p-4 mt-4">
      {/* Tab bar */}
      <div className="flex gap-1 mb-4 p-1 bg-black/20 rounded-lg">
        {TABS.map(t => (
          <button key={t.id} onClick={() => { setTab(t.id); setResult(null); if (t.id === 'log') loadLog() }}
            className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-colors ${tab === t.id ? 'bg-primary-container text-white' : 'text-slate-400 hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* URL tab */}
      {tab === 'url' && (
        <div className="space-y-3">
          <p className="text-[11px] text-slate-400">Fetch any URL — Medium, arxiv, docs, Reddit, engineering blogs.</p>
          <input
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-600 outline-none focus:border-blue-500/50"
            placeholder="https://..." value={url} onChange={e => setUrl(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && ingestUrl()}
          />
          <button onClick={ingestUrl} disabled={loading} className="w-full btn-primary py-2 text-xs disabled:opacity-50">
            {loading ? 'Fetching + LLM processing...' : 'Ingest URL'}
          </button>
          {result && (
            <div className={`text-[11px] rounded p-2 ${result.error ? 'text-red-400 bg-red-400/10' : 'text-emerald-400 bg-emerald-400/10'}`}>
              {result.error ? `✗ ${result.error}` : `✓ ${result.pages_created || 0} created, ${result.pages_updated || 0} updated`}
            </div>
          )}
        </div>
      )}

      {/* Bulk tab */}
      {tab === 'bulk' && (
        <div className="space-y-3">
          <p className="text-[11px] text-slate-400">One URL per line — paste any URLs to ingest in batch.</p>
          <textarea
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-[10px] text-white placeholder:text-slate-600 outline-none focus:border-blue-500/50 h-40 resize-none font-mono"
            value={bulkUrls} onChange={e => setBulkUrls(e.target.value)}
          />
          <button onClick={ingestBulk} disabled={loading} className="w-full btn-primary py-2 text-xs disabled:opacity-50">
            {loading ? 'Processing...' : `Ingest All (${bulkUrls.split('\n').filter(u => u.trim()).length} URLs)`}
          </button>
          {bulkProgress && (
            <div className="text-[11px] text-blue-400 bg-blue-400/10 rounded p-2">{bulkProgress}</div>
          )}
          {bulkResults.length > 0 && (
            <div className="max-h-40 overflow-y-auto space-y-1">
              {bulkResults.map((r, i) => (
                <div key={i} className="flex items-center gap-2 text-[10px] font-mono">
                  <span className={r.status === 'ok' ? 'text-emerald-500' : r.status === 'skipped' ? 'text-yellow-500' : 'text-red-500'}>
                    {r.status === 'ok' ? '✓' : r.status === 'skipped' ? '⚠' : '✗'}
                  </span>
                  <span className="text-slate-400 truncate">{r.title || r.url}</span>
                  {r.status === 'ok' && <span className="text-slate-600 ml-auto shrink-0">+{r.pages_created}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Text tab */}
      {tab === 'text' && (
        <div className="space-y-3">
          <input className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-600 outline-none focus:border-blue-500/50"
            placeholder="Source title..." value={title} onChange={e => setTitle(e.target.value)} />
          <textarea className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-600 outline-none focus:border-blue-500/50 h-32 resize-none"
            placeholder="Paste benchmark data, blog post, RFC, post-mortem..." value={content} onChange={e => setContent(e.target.value)} />
          <button onClick={ingestText} disabled={loading} className="w-full btn-primary py-2 text-xs disabled:opacity-50">
            {loading ? 'LLM processing...' : 'Ingest Text'}
          </button>
          {result && (
            <div className={`text-[11px] rounded p-2 ${result.error ? 'text-red-400 bg-red-400/10' : 'text-emerald-400 bg-emerald-400/10'}`}>
              {result.error ? `✗ ${result.error}` : `✓ ${result.pages_created || 0} created, ${result.pages_updated || 0} updated`}
            </div>
          )}
        </div>
      )}

      {/* Discover tab */}
      {tab === 'discover' && (
        <div className="space-y-3">
          <p className="text-[11px] text-slate-400 leading-relaxed">LLM scans all wiki pages — finds orphans, missing cross-references, contradictions, and data gaps.</p>
          <button onClick={discover} disabled={loading} className="w-full btn-primary py-2 text-xs disabled:opacity-50">
            {loading ? 'LLM scanning wiki...' : 'Run Discovery / Lint'}
          </button>
          {result && (
            <div className="space-y-2 text-[11px]">
              {result.orphans?.length > 0 && <div className="text-yellow-400 bg-yellow-400/10 rounded p-2">Orphans: {result.orphans.join(', ')}</div>}
              {result.missing_links?.length > 0 && <div className="text-blue-400 bg-blue-400/10 rounded p-2">Missing links: {result.missing_links.length} found</div>}
              {result.contradictions?.length > 0 && <div className="text-red-400 bg-red-400/10 rounded p-2">Contradictions: {result.contradictions.length}</div>}
              {result.gaps?.length > 0 && <div className="text-slate-400 bg-white/5 rounded p-2">Gaps: {result.gaps.join(', ')}</div>}
            </div>
          )}
        </div>
      )}

      {/* Log tab */}
      {tab === 'log' && <LogView entries={logEntries} onRefresh={loadLog} />}
    </GlassCard>
  )
}
