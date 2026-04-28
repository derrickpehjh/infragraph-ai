import Sidebar from '@/components/Sidebar'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="ml-[240px] h-screen overflow-hidden">
        {children}
      </main>
    </div>
  )
}
