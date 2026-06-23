import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage         from './pages/LoginPage';
import RegisterPage      from './pages/RegisterPage';
import HomePage          from './pages/HomePage';
import AddRestaurantPage from './pages/AddRestaurantPage';
import RestaurantMenuPage from './pages/RestaurantMenuPage';
import AddProductPage    from './pages/AddProductPage';
import OrdersPage        from './pages/OrdersPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected routes */}
            <Route
              path="/owner/add-restaurant"
              element={
                <ProtectedRoute requiredRole="restaurant_owner">
                  <AddRestaurantPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/restaurant/:restaurantId"
              element={
                <ProtectedRoute>
                  <RestaurantMenuPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/restaurant/:restaurantId/add-product"
              element={
                <ProtectedRoute>
                  <AddProductPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <OrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}