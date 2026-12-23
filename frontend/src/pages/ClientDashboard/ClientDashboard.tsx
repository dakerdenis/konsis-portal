import { Outlet } from 'react-router-dom'
import ClientHeader from './ClientHeader'
import ClientFooter from './ClientFooter'
import './ClientDashboard.css'

export default function ClientDashboard() {
  return (
    <div className="c-layout">
      <ClientHeader />
      <main className="c-content">
        <Outlet />
      </main>
      <ClientFooter />
    </div>
  )
}