import { Outlet } from 'react-router-dom'
import Header from '../components/common/Header'

// Shell for authenticated admin pages (sidebar / top bar etc. go here later).
const ProtectedLayout = () =>{
  
 return (
  <div className="admin-wrapper">
    <Header />

    <Outlet />
  </div>
)
}

export default ProtectedLayout
