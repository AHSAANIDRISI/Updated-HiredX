import { useAuth } from "@clerk/clerk-react";
import { Navigate, useLocation } from "react-router-dom";
import { ReactNode } from "react";
import { useRoleAccess } from "@/hooks/useRoleAccess";

interface ProtectedRouteProps {
  children: ReactNode;
  fallback?: string;
  requiredRole?: string;
}

export default function ProtectedRoute({ children, fallback = "/sign-in", requiredRole }: ProtectedRouteProps) {
  const { isSignedIn, isLoaded } = useAuth();
  const { roleData, loading: roleLoading } = useRoleAccess();
  const location = useLocation();

  // Show loading state while auth is being determined
  if (!isLoaded || roleLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Redirect to sign-in if not authenticated
  if (!isSignedIn) {
    return <Navigate to={fallback} state={{ from: location }} replace />;
  }

  // If a specific role is required, check role access
  if (requiredRole && roleData) {
    // Check if user has access to the required role
    if (!roleData.canAccessRole(requiredRole)) {
      // If user has the role but needs verification
      if (roleData.userType === requiredRole && !roleData.isVerified) {
        return <Navigate to={`/verification/${requiredRole}`} replace />;
      }
      // Otherwise redirect to appropriate dashboard
      return <Navigate to={`/${roleData.userType}`} replace />;
    }
  }

  return <>{children}</>;
}