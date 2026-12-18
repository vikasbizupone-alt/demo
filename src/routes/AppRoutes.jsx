import { Route, Routes } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout'
import ProtectedLayout from '../layouts/ProtectedLayout'
import ProtectedRoute from './ProtectedRoute'
import Login from '../features/auth/components/Login'
// import Register from '../features/auth/components/Register'
import AdminLogin from '../features/admin/components/AdminLogin'
import ProductList from '../features/website/components/ProductList'
import ProductDetails from '../features/website/pages/ProductDetails'
import BidRequestsPage from '../features/website/pages/BidRequestsPage'
import BidRequestDetailsPage from '../features/website/pages/BidRequestDetailsPage'
import NotFoundPage from '../features/website/pages/NotFoundPage'

const AppRoutes = () => (
  <Routes>
    {/* Public website (header + page content) */}
    <Route element={<PublicLayout />}>
      <Route path="/" element={<ProductList />} />
      <Route path="/product-list" element={<ProductList />} />
      <Route path="/product/:productId" element={<ProductDetails />} />
      <Route path="/login" element={<Login />} />
      {/* <Route path="/register" element={<Register />} /> */}
     

    </Route>

    {/* Admin login: standalone page, no website header */}
    <Route path="/admin/login" element={<AdminLogin />} />

    {/* Protected admin area */}
    <Route path="/admin" element={<ProtectedRoute />}>
      <Route element={<ProtectedLayout />}>
        <Route path="bid-requests" element={<BidRequestsPage />} />
      
        <Route path="bid-requests/:id" element={<BidRequestDetailsPage />} />
          
        

        {/* Add admin pages here, e.g.
            <Route path="dashboard" element={<DashboardHome />} /> */}
      </Route>
    </Route>

    {/* Any route that does not exist */}
    <Route element={<PublicLayout />}>
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>
)

export default AppRoutes
