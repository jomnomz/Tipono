import './App.css'
import { Routes, Route, Link } from 'react-router-dom'
import HeroSection from './pages/shopPages/HeroSection.jsx'
import OrdersPage from './pages/adminPages/OrdersPage.jsx'
import NavBar from "@/components/NavBar.jsx"
function App() {

  return (
    <>

    <NavBar></NavBar>
    <Routes>
      <Route path="/" element={<HeroSection />} />
      <Route path="/adminOrders" element={<OrdersPage />} />     
    </Routes>
    </>
  )
}

export default App
