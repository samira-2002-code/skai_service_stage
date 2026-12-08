import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { FavoritesProvider } from './context/FavoritesProvider'
import { AuthProvider } from './context/AuthProvider'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetails from './pages/ProductDetails'
import Login from './pages/Login'
import Register from './pages/Register'
import Favorites from './pages/Favorites'
import NotFound from './pages/NotFound'
import ProtectedRoute from './components/ProtectedRoute'
import SellerLayout from './layouts/SellerLayout'
import AdminLayout from './layouts/AdminLayout'
import SellerDashboard from './pages/SellerDashboard'
import SellerShop from './pages/SellerShop'
import SellerListings from './pages/SellerListings'
import SellerContacts from './pages/SellerContacts'
import AdminWorkspace from './pages/AdminWorkspace'
import PublicShop from './pages/PublicShop'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FavoritesProvider>
          <Routes>
            <Route element={<MainLayout />}>
              <Route index element={<Home />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:id" element={<ProductDetails />} />
              <Route path="/shops/:slug" element={<PublicShop />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/seller"
                element={<ProtectedRoute roles={['seller']}><SellerLayout /></ProtectedRoute>}
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<SellerDashboard />} />
                <Route path="shop" element={<SellerShop />} />
                <Route path="listings" element={<SellerListings />} />
                <Route path="listings/:id/edit" element={<SellerListings />} />
                <Route path="contacts" element={<SellerContacts />} />
              </Route>
              <Route
                path="/admin"
                element={<ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>}
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminWorkspace section="dashboard" />} />
                <Route path="users" element={<AdminWorkspace section="users" />} />
                <Route path="listings" element={<AdminWorkspace section="listings" />} />
                <Route path="categories" element={<AdminWorkspace section="categories" />} />
                <Route path="reports" element={<AdminWorkspace section="reports" />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </FavoritesProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
