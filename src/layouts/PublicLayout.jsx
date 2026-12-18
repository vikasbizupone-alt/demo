import { Outlet } from 'react-router-dom'
import Header from '../components/common/Header'

const PublicLayout = () => (
  <div className="main-wrapper">
    <Header />
    <main className="page-main">
      <Outlet />
    </main>
  </div>
)

export default PublicLayout
