 'use client'
import React, { useCallback, useEffect } from 'react'
import ReactFlow, {
  Background,
  useNodesState, useEdgesState,
  addEdge, Node, Edge, Connection,
  BackgroundVariant, MarkerType,
} from 'reactflow'
import dagre from 'dagre'
import 'reactflow/dist/style.css'

interface GraphNode { id: string; label: string; type?: string; x?: number; y?: number; discovered?: boolean }
interface GraphEdge { source: string; target: string; active?: boolean; label?: string; type?: string; relation?: string }

const normalizeKey = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

function buildNodeLookup(nodes: GraphNode[]) {
  const lookup = new Map<string, string>()
  nodes.forEach((n) => {
    lookup.set(n.id, n.id)
    lookup.set(normalizeKey(n.id), n.id)
    lookup.set(normalizeKey(n.label || ''), n.id)
  })
  return lookup
}

function resolveNodeId(raw: string, lookup: Map<string, string>) {
  if (!raw) return null
  return lookup.get(raw) || lookup.get(normalizeKey(raw)) || null
}

function hasUsablePositions(nodes: GraphNode[]) {
  if (nodes.length < 2) return false
  const provided = nodes.filter(n => Number.isFinite(n.x) && Number.isFinite(n.y))
  if (provided.length < Math.max(2, Math.floor(nodes.length * 0.6))) return false

  const uniquePos = new Set(provided.map(n => `${Math.round(Number(n.x))}:${Math.round(Number(n.y))}`))
  return uniquePos.size >= Math.max(2, Math.floor(provided.length * 0.6))
}

function autoLayoutPosition(index: number, total: number) {
  const cols = Math.max(2, Math.ceil(Math.sqrt(total)))
  const row = Math.floor(index / cols)
  const col = index % cols
  return {
    x: col * 220 + 100 + (row % 2) * 20,
    y: row * 160 + 90,
  }
}

const nodeStyle = (n: GraphNode) => ({
  background: n.discovered ? 'rgba(255,255,255,0.04)' : 'rgba(37,99,235,0.15)',
  border: n.discovered ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(37,99,235,0.5)',
  borderRadius: '12px',
  padding: '12px 16px',
  color: n.discovered ? '#94a3b8' : '#e5e1e5',
  fontSize: '12px',
  fontWeight: '600',
  fontFamily: 'Inter',
  boxShadow: n.discovered ? 'none' : '0 0 15px rgba(37,99,235,0.3)',
  minWidth: '100px',
  textAlign: 'center' as const,
})

function applyDagreLayout(nodes: GraphNode[], edges: GraphEdge[], nodeWidth = 180, nodeHeight = 48) {
  const g = new dagre.graphlib.Graph()
  g.setDefaultEdgeLabel(() => ({}))
  g.setGraph({ rankdir: 'LR', nodesep: 50, ranksep: 80 })

  nodes.forEach((n) => g.setNode(n.id, { width: nodeWidth, height: nodeHeight }))
  edges.forEach((e) => {
    if (e.source && e.target && e.source !== e.target) g.setEdge(e.source, e.target)
  })

  try {
    dagre.layout(g)
  } catch (err) {
    return null
  }

  const positions = new Map<string, { x: number; y: number }>()
  nodes.forEach((n) => {
    const d = g.node(n.id)
    if (d) positions.set(n.id, { x: d.x - nodeWidth / 2, y: d.y - nodeHeight / 2 })
  })
  return positions
}

function buildRFNodes(nodes: GraphNode[], edges: GraphEdge[] = []): Node[] {
  const useProvided = hasUsablePositions(nodes)
  let layout: Map<string, { x: number; y: number }> | null = null
  if (!useProvided) {
    layout = applyDagreLayout(nodes, edges)
  }

  const crowded = nodes.length > 12
  const nodeFontSize = crowded ? 10 : 12
  const nodeMaxWidth = crowded ? 120 : 180

  return nodes.map((n, i) => {
    const pos = useProvided
      ? { x: Number(n.x), y: Number(n.y) }
      : layout?.get(n.id) ?? autoLayoutPosition(i, nodes.length)

    const labelEl = (
      <div style={{
        maxWidth: nodeMaxWidth,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        fontSize: nodeFontSize,
        fontWeight: 600,
      }}>{n.label || n.id}</div>
    )

    return {
      id: n.id,
      position: pos,
      data: { label: labelEl },
      style: { ...nodeStyle(n), fontSize: `${nodeFontSize}px` },
    }
  })
}

function buildRFEdges(edges: GraphEdge[], nodes: GraphNode[]): Edge[] {
  const lookup = buildNodeLookup(nodes)
  const mapped = edges
    .map((e) => {
      const source = resolveNodeId(e.source, lookup)
      const target = resolveNodeId(e.target, lookup)
      if (!source || !target || source === target) return null
      return {
        source,
        target,
        active: e.active !== false,
        relation: (e.label || e.relation || e.type || '').trim() || 'depends on',
      }
    })
    .filter(Boolean) as Array<{ source: string; target: string; active: boolean; relation: string }>

  const validEdges = mapped.length
    ? mapped
    : nodes.slice(0, -1).map((n, i) => ({
        source: n.id,
        target: nodes[i + 1].id,
        active: true,
        relation: 'flow',
      }))

  const crowded = nodes.length > 12
  const edgeMaxLen = crowded ? 18 : 30

  return validEdges.map((e, i) => ({
    id: `e-${e.source}-${e.target}-${i}`,
    source: e.source,
    target: e.target,
    animated: e.active,
    label: e.relation.length > edgeMaxLen ? `${e.relation.slice(0, edgeMaxLen - 1)}…` : e.relation,
    labelStyle: { fill: '#93c5fd', fontSize: crowded ? 9 : 10, fontWeight: 600, pointerEvents: 'none' as const },
    labelBgStyle: { fill: 'rgba(2,6,23,0.75)' },
    labelBgPadding: crowded ? [3, 1] : [4, 2],
    labelBgBorderRadius: 4,
    style: {
      stroke: e.active ? '#60a5fa' : 'rgba(96,165,250,0.45)',
      strokeWidth: e.active ? 2.2 : 1.6,
    },
    markerEnd: { type: MarkerType.ArrowClosed, color: e.active ? '#60a5fa' : 'rgba(96,165,250,0.7)' },
  }))
}

export default function GraphCanvas({
  nodes: rawNodes,
  edges: rawEdges,
  onNodeClick,
  selectedNodes,
}: {
  nodes: GraphNode[]
  edges: GraphEdge[]
  onNodeClick: (id: string) => void
  selectedNodes: string[]
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState(buildRFNodes(rawNodes, rawEdges))
  const [edges, setEdges, onEdgesChange] = useEdgesState(buildRFEdges(rawEdges, rawNodes))

  useEffect(() => { setNodes(buildRFNodes(rawNodes, rawEdges)) }, [rawNodes, rawEdges])
  useEffect(() => { setEdges(buildRFEdges(rawEdges, rawNodes)) }, [rawEdges, rawNodes])

  const onConnect = useCallback((c: Connection) => setEdges(eds => addEdge(c, eds)), [])
  useEffect(() => {
    // Hide the React Flow attribution link for a cleaner UI
    const style = document.createElement('style')
    style.innerHTML = `.react-flow__attribution { display: none !important; }`
    document.head.appendChild(style)
    return () => { document.head.removeChild(style) }
  }, [])

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, node) => onNodeClick(node.id)}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.3}
        maxZoom={2}
      >
        <Background variant={BackgroundVariant.Dots} gap={32} size={1} color="rgba(255,255,255,0.03)" />
      </ReactFlow>
    </div>
  )
}
