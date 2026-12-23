import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import './i18n'
import './index.css'

import LoginPage from './pages/Login/LoginPage'
import ManagerDashboard from './pages/ManagerDashboard/ManagerDashboard'
import ClientsPage from './pages/ManagerDashboard/clients/ClientsPage'
import CatalogPage from './pages/ManagerDashboard/catalog/CatalogPage'
import ClientDetailPage from './pages/ManagerDashboard/clients/ClientDetailPage'
import ClientDashboard from './pages/ClientDashboard/ClientDashboard'
import ClientCatalogPage from './pages/ClientDashboard/ClientCatalogPage'
import ClientContactPage from './pages/ClientDashboard/ClientContactPage'
import ClientFaqPage from './pages/ClientDashboard/ClientFaqPage'
import ClientTermsPage from './pages/ClientDashboard/ClientTermsPage'
import ClientServicesPage from './pages/ClientDashboard/ClientServicesPage'
import ProtectedRoute from './routes/ProtectedRoute'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
      <BrowserRouter basename={import.meta.env.VITE_BASE_PATH || '/'}>
      <Routes>
        <Route path="/" element={<LoginPage />} />

        <Route
          path="/manager"
          element={
            <ProtectedRoute role="manager">
              <ManagerDashboard />
            </ProtectedRoute>
          }
        >
          <Route index element={<CatalogPage />} />
          <Route path="clients" element={<ClientsPage />} />
          <Route path="clients/:id" element={<ClientDetailPage />} />
          <Route path="catalog" element={<CatalogPage />} />
        </Route>

        <Route
          path="/client"
          element={
            <ProtectedRoute role="client">
              <ClientDashboard />
            </ProtectedRoute>
          }
        >
          <Route index element={<ClientCatalogPage />} />
          <Route path="contact" element={<ClientContactPage />} />
          <Route path="faq" element={<ClientFaqPage />} />
          <Route path="terms" element={<ClientTermsPage />} />
          <Route path="services" element={<ClientServicesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>
)
