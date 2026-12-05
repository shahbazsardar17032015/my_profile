import { Route, Routes } from 'react-router-dom'
import BackgroundFX from './components/BackgroundFX.jsx'
import Footer from './components/Footer.jsx'
import Glow from './components/Glow.jsx'
import Nav from './components/Nav.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import Home from './pages/Home.jsx'

export default function App() {
  return (
    <>
      <BackgroundFX />
      <ScrollProgress />
      <Glow />
      <Nav />
      <Routes>
        <Route path="*" element={<Home />} />
      </Routes>
      <Footer />
    </>
  )
}
