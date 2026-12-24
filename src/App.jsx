import './App.css'
import { Routes, Route } from 'react-router-dom'
import AuthProvider from "@/context/AuthContext.jsx"
import AdminRoute from "@/components/AdminRoute.jsx"
import HeroSection from '@/pages/shopPages/HeroSection.jsx'
import LoginPage from '@/pages/LoginPage/loginPage.jsx'
import OrdersPage from '@/pages/adminPages/OrdersPage.jsx'

export default function App() {

  return (
    <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/:slug" element={<HeroSection />} />
          <Route 
            path="/:slug/admin/orders" 
            element={<AdminRoute><OrdersPage /></AdminRoute> } 
          />     
        </Routes>
    </AuthProvider>
  )
}
