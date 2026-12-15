import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { getRoleHomePath } from './utils/rolePaths.js';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import RoleRoute from './routes/RoleRoute.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminTaskDetail from './pages/admin/AdminTaskDetail.jsx';
import SmeDashboard from './pages/sme/SmeDashboard.jsx';
import SmeTaskDetail from './pages/sme/SmeTaskDetail.jsx';
import DesignerDashboard from './pages/designer/DesignerDashboard.jsx';
import DesignerTaskDetail from './pages/designer/DesignerTaskDetail.jsx';

function RootRedirect() {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getRoleHomePath(user.role)} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/tasks/:id" element={<AdminTaskDetail />} />
              </Route>

              <Route element={<RoleRoute allowedRoles={['SME']} />}>
                <Route path="/sme" element={<SmeDashboard />} />
                <Route path="/sme/tasks/:id" element={<SmeTaskDetail />} />
              </Route>

              <Route element={<RoleRoute allowedRoles={['DES']} />}>
                <Route path="/designer" element={<DesignerDashboard />} />
                <Route path="/designer/tasks/:id" element={<DesignerTaskDetail />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
