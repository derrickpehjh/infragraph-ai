'use client'
import { clsx } from 'clsx'

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  className?: string
  floating?: boolean
}

export function GlassCard({ children, className, floating, ...props }: GlassCardProps) {
  return (
    <div
      className={clsx(floating ? 'glass-floating' : 'glass-surface', 'rounded-xl', className)}
      {...props}
    >
      {children}
    </div>
  )
}

export function StatusChip({ label, status }: { label: string; status: 'online' | 'degraded' | 'offline' }) {
  const colors = { online: 'text-emerald-400 bg-emerald-400/10', degraded: 'text-yellow-400 bg-yellow-400/10', offline: 'text-red-400 bg-red-400/10' }
  return <span className={clsx('text-[10px] font-mono px-1.5 py-0.5 rounded uppercase tracking-wider', colors[status])}>{label}</span>
}

export function GlowDot({ color = 'blue' }: { color?: 'blue' | 'green' | 'red' }) {
  const c = { blue: 'bg-blue-500 shadow-[0_0_8px_#2563eb]', green: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]', red: 'bg-red-500' }
  return <span className={clsx('inline-block w-2 h-2 rounded-full', c[color])} />
}
