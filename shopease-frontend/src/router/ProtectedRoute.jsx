import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ redirectTo = '/auth/login' }) {
  const { token } = useAuth();
  if (!token) {
    return <Navigate to={redirectTo} replace />;
  }

  // Add role checking logic if needed here (fetch from localStorage or auth context)
  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : null;

  if (user && user.role === "ADMIN") {
    return <Outlet />;
  }

  // Redirect non-admin users to vendor home or another appropriate page
  return <Navigate to="/home/vendor" replace />;
}
