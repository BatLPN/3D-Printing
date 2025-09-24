import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { SidebarProvider, SidebarInset } from './components/ui/sidebar'
import AppSidebar from './Sidebar'
import Dashboard from './Dashboard'
import Projects from './Projects'
import CreateProject from './CreateProject'
import ProjectDetails from './ProjectDetails'
import PieceDetail from './PieceDetails'
import Public from './PublicProjects'
import AuthPage from './AuthPage'
import { AuthenticatedRoute, GuestRoute } from './components/auth/ProtectedRoute'
import AddPrinting from './AddPrinting'
import Home from './Home'
import Printers from './Printers'
import Layout from './Layout'

function App() {
  return (
    <Router>
      <Routes>

        <Route path='/home' element={<Home/>}/>
        
        {/* Route d'authentification - accessible uniquement aux non-connectés */}
        <Route
          path="/auth"
          element={
            <GuestRoute>
              <AuthPage />
            </GuestRoute>
          }
        />
        
        {/* Routes avec sidebar - nécessitent une authentification */}
        <Route path="/*" element={
          <AuthenticatedRoute>
            <SidebarProvider className='min-h-screen h-full'>
              <AppSidebar />
              <SidebarInset className="bg-gray-100 min-h-screen h-screen flex flex-col">
                <main className="w-full h-full flex-1 overflow-auto">
                  <Routes>
                    <Route path="/" element={<Layout />}>
                      <Route index element={<Dashboard />} />
                      <Route path="projects" element={<Projects />} />
                      <Route path="printers" element={<Printers />} />
                      <Route path="project/:uniqueId" element={<ProjectDetails />} />
                      <Route path="piece/:uniqueId" element={<PieceDetail />} />
                      <Route path="addPrinting" element={<AddPrinting />}/>
                      <Route path="create" element={<CreateProject />} />
                      <Route path="public" element={<Public />} />
                    </Route>
                  </Routes>
                </main>
              </SidebarInset>
            </SidebarProvider>
          </AuthenticatedRoute>
        } />
      </Routes>
    </Router>
  )
}

export default App
