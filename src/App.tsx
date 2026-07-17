import { HashRouter, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './lib/theme'
import { Navbar, MobileTabBar } from './components/Navbar'
import { useHealthData } from './hooks/useHealthData'
import { Dashboard } from './pages/Dashboard'
import { LogPage } from './pages/LogPage'
import { Loader } from './components/ui'

function Shell() {
  const data = useHealthData()
  const loading = data.status === 'loading' && !data.entries.length

  return (
    <div className="noise-overlay min-h-screen bg-canvas">
      <Navbar
        entries={data.entries}
        onRefresh={data.refresh}
        refreshing={data.status === 'loading'}
      />
      <main className="mx-auto max-w-content px-4 pb-24 pt-6 md:pb-12">
        {loading ? (
          <Loader />
        ) : (
          <Routes>
            <Route path="/" element={<Dashboard data={data} />} />
            <Route path="/log" element={<LogPage data={data} />} />
          </Routes>
        )}
      </main>
      <MobileTabBar />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </ThemeProvider>
  )
}
