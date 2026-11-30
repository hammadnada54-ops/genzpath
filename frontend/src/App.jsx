import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Quiz from './pages/Quiz'
import Resultats from './pages/Resultats'
import Etablissements from './pages/Etablissements'
import Metiers from './pages/Metiers'
import Evenements from './pages/Evenements'
import Comparer from './pages/Comparer'

function App() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/"               element={<Home />} />
          <Route path="/test"           element={<Quiz />} />
          <Route path="/resultats"      element={<Resultats />} />
          <Route path="/etablissements" element={<Etablissements />} />
          <Route path="/metiers"        element={<Metiers />} />
          <Route path="/evenements"     element={<Evenements />} />
          <Route path="/comparer"       element={<Comparer />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
