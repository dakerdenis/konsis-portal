import { Outlet } from 'react-router-dom'
import ManagerSidebar from './ManagerSidebar'
import './ManagerDashboard.css'

export default function ManagerDashboard() {
  return (
    <div className="m-layout">
      <ManagerSidebar />
      <main className="m-content">
        <Outlet />
      </main>
    </div>
  )
}