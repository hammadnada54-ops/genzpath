import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import PathyChat from './components/PathyChat'
import Home from './pages/Home'
import Quiz from './pages/Quiz'
import Resultats from './pages/Resultats'
import Etablissements from './pages/Etablissements'
import Metiers from './pages/Metiers'
import Evenements from './pages/Evenements'
import Comparer from './pages/Comparer'
import Login from './pages/Login'
import StudentDashboard from './pages/StudentDashboard'
import Concours from './pages/Concours'
import ConcoursDetail from './pages/ConcoursDetail'
import Opportunites from './pages/Opportunites'
import Preparation from './pages/Preparation'
import Passeport from './pages/Passeport'
import Plans from './pages/Plans'
import Caravane from './pages/Caravane'
import Communaute from './pages/Communaute'
import AdminDashboard from './pages/AdminDashboard'
import GenzPass from './pages/GenzPass'

function App() {
  return (
    <AuthProvider>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <Routes>
            {/* Existing Routes (Preserved) */}
            <Route path="/"               element={<Home />} />
            <Route path="/test"           element={<Quiz />} />
            <Route path="/resultats"      element={<Resultats />} />
            <Route path="/etablissements" element={<Etablissements />} />
            <Route path="/metiers"        element={<Metiers />} />
            <Route path="/evenements"     element={<Evenements />} />
            <Route path="/comparer"       element={<Comparer />} />

            {/* New GENZ Path Ecosystem Routes */}
            <Route path="/login"          element={<Login />} />
            <Route path="/dashboard"      element={<StudentDashboard />} />
            <Route path="/concours"       element={<Concours />} />
            <Route path="/concours/:id"   element={<ConcoursDetail />} />
            <Route path="/opportunites"   element={<Opportunites />} />
            <Route path="/preparation"    element={<Preparation />} />
            <Route path="/passeport"      element={<Passeport />} />
            <Route path="/plans"          element={<Plans />} />
            <Route path="/caravane"       element={<Caravane />} />
            <Route path="/communaute"     element={<Communaute />} />
            <Route path="/genzpass"       element={<GenzPass />} />
            <Route path="/admin"          element={<AdminDashboard />} />
          </Routes>
        </main>
        <Footer />
        <PathyChat />
      </div>
    </AuthProvider>
  )
}

export default App
