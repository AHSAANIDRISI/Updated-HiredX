import { useUser } from '@clerk/clerk-react';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface UserRoleData {
  id: string;
  email: string;
  userType: 'student' | 'tpo' | 'recruiter' | 'admin';
  verificationStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
  isVerified: boolean;
  canAccessRole: (role: string) => boolean;
}

export function useRoleAccess() {
  const { user, isSignedIn, isLoaded } = useUser();
  const [roleData, setRoleData] = useState<UserRoleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded) return;
    
    if (!isSignedIn || !user) {
      setRoleData(null);
      setLoading(false);
      return;
    }

    fetchUserRoleData();
  }, [isSignedIn, user, isLoaded]);

  const fetchUserRoleData = async () => {
    try {
      setLoading(true);
      setError(null);

      // First check if user exists in our database
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id, email, user_type, verification_status')
        .eq('email', user?.primaryEmailAddress?.emailAddress)
        .single();

      if (userError && userError.code !== 'PGRST116') {
        throw userError;
      }

      // If user doesn't exist in our database, create them as a student
      if (!userData) {
        // Check if email is pre-verified for TPO role
        const preVerifiedTPOEmails = import.meta.env.VITE_PRE_VERIFIED_TPO_EMAILS?.split(',') || [];
        // Check if email is pre-verified for Recruiter role
        const preVerifiedRecruiterEmails = import.meta.env.VITE_PRE_VERIFIED_RECRUITER_EMAILS?.split(',') || [];
        const userEmail = user?.primaryEmailAddress?.emailAddress;
        const isPreVerifiedTPO = userEmail && preVerifiedTPOEmails.includes(userEmail.trim());
        const isPreVerifiedRecruiter = userEmail && preVerifiedRecruiterEmails.includes(userEmail.trim());

        let userType = 'student';
        if (isPreVerifiedTPO) userType = 'tpo';
        else if (isPreVerifiedRecruiter) userType = 'recruiter';

        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert({
            email: user?.primaryEmailAddress?.emailAddress,
            first_name: user?.firstName || '',
            last_name: user?.lastName || '',
            user_type: userType,
            verification_status: 'verified', // Students and pre-verified users are auto-verified
            email_verified: true,
            is_active: true,
            password_hash: 'clerk_managed' // Placeholder since we use Clerk for authentication
          })
          .select('id, email, user_type, verification_status')
          .single();

        if (createError) throw createError;
        
        setRoleData(createUserRoleData(newUser));
      } else {
        setRoleData(createUserRoleData(userData));
      }
    } catch (err) {
      console.error('Error fetching user role data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  };

  const createUserRoleData = (userData: any): UserRoleData => {
    const isVerified = userData.verification_status === 'verified';
    
    // Check if TPO email is pre-verified
    const preVerifiedEmails = import.meta.env.VITE_PRE_VERIFIED_TPO_EMAILS?.split(',') || [];
    const userEmail = user?.primaryEmailAddress?.emailAddress;
    const isPreVerifiedTPO = userData.user_type === 'tpo' && userEmail && preVerifiedEmails.includes(userEmail.trim());
    
    return {
      id: userData.id,
      email: userData.email,
      userType: userData.user_type,
      verificationStatus: userData.verification_status,
      isVerified,
      canAccessRole: (role: string) => {
        // Students can always access student features
        if (role === 'student') return true;
        
        // Admin can access everything
        if (userData.user_type === 'admin') return true;
        
        // For TPO role, check if email is pre-verified
        if (role === 'tpo') {
          if (userData.user_type !== 'tpo') return false;
          
          const preVerifiedEmails = import.meta.env.VITE_PRE_VERIFIED_TPO_EMAILS?.split(',') || [];
          const userEmail = user?.primaryEmailAddress?.emailAddress;
          
          if (userEmail && preVerifiedEmails.includes(userEmail.trim())) {
            return true; // Bypass verification for pre-verified emails
          }
          
          return isVerified;
        }
        
        if (role === 'recruiter') {
          if (userData.user_type !== 'recruiter') return false;
          
          const preVerifiedRecruiterEmails = import.meta.env.VITE_PRE_VERIFIED_RECRUITER_EMAILS?.split(',') || [];
          const userEmail = user?.primaryEmailAddress?.emailAddress;
          
          if (userEmail && preVerifiedRecruiterEmails.includes(userEmail.trim())) {
            return true; // Bypass verification for pre-verified emails
          }
          
          return isVerified;
        }
        
        // For any other role, check if user type matches
        return userData.user_type === role;
      }
    };
  };

  const refreshRoleData = () => {
    if (isSignedIn && user) {
      fetchUserRoleData();
    }
  };

  return {
    roleData,
    loading,
    error,
    refreshRoleData,
    isSignedIn,
    isLoaded
  };
}

// Helper hook for checking specific role access
export function useRequireRole(requiredRole: string) {
  const { roleData, loading, error, isSignedIn } = useRoleAccess();
  
  const hasAccess = roleData?.canAccessRole(requiredRole) ?? false;
  const needsVerification = roleData && 
    (requiredRole === 'tpo' || requiredRole === 'recruiter') && 
    roleData.userType === requiredRole && 
    !roleData.isVerified;
  
  return {
    hasAccess,
    needsVerification,
    verificationStatus: roleData?.verificationStatus,
    userType: roleData?.userType,
    loading,
    error,
    isSignedIn
  };
}

// Helper hook for role-based redirects
export function useRoleRedirect(requiredRole: string, redirectPath: string = '/sign-in') {
  const { hasAccess, needsVerification, loading, isSignedIn } = useRequireRole(requiredRole);
  
  const shouldRedirect = !loading && isSignedIn && !hasAccess && !needsVerification;
  const shouldShowVerification = !loading && isSignedIn && needsVerification;
  
  return {
    shouldRedirect,
    shouldShowVerification,
    redirectPath,
    verificationPath: `/verification/${requiredRole}`,
    loading
  };
}