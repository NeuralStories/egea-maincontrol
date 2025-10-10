import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from './components/theme-provider'
import { Toaster } from '@/components/ui/sonner'

// Layouts y Páginas Principales
import AuthGuard from './components/AuthGuard'
import Auth from './pages/Auth'
import AdminLayout from './pages/AdminLayout'
import Index from './pages/Index'
import NotFound from './pages/NotFound'

// Páginas de la Aplicación
import Admin from './pages/Admin'
import Installations from './pages/Installations'
import DataEntry from './pages/DataEntry'
import Checkin from './pages/Checkin'
import Display from './pages/Display'
import GroupDisplay from './pages/GroupDisplay'
import ArchivePage from './pages/ArchivePage'
import TemplatesPage from './pages/TemplatesPage'
import UsersAndVehiclesPage from './pages/UsersAndVehiclesPage'
import SettingsPage from './pages/SettingsPage'
import MyTasksPage from './pages/MyTasksPage'
import SharedPlanPage from './pages/SharedPlanPage'
import PublicProfilePage from './pages/PublicProfilePage'
import { MetricsDashboard } from './pages/MetricsDashboard' // <-- 1. IMPORTAR la nueva página

const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <Router>
          <Routes>
            {/* Rutas Públicas */}
            <Route path="/auth" element={<Auth />} />
            <Route path="/shared/:shareId" element={<SharedPlanPage />} />
            <Route path="/profile/:profileId" element={<PublicProfilePage />} />

            {/* Rutas Protegidas */}
            <Route element={<AuthGuard />}>
              <Route path="/" element={<Index />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Admin />} />
                <Route path="installations" element={<Installations />} />
                <Route path="data-entry" element={<DataEntry />} />
                <Route path="checkin" element={<Checkin />} />
                <Route path="display" element={<Display />} />
                <Route path="group-display" element={<GroupDisplay />} />
                <Route path="templates" element={<TemplatesPage />} />
                <Route path="users" element={<UsersAndVehiclesPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="my-tasks" element={<MyTasksPage />} />
                <Route path="metrics" element={<MetricsDashboard />} /> {/* <-- 2. AÑADIR la nueva ruta */}
                <Route path="archive" element={<ArchivePage />} />
              </Route>
            </Route>

            {/* Ruta para Página no Encontrada */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
        <Toaster richColors />
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App
