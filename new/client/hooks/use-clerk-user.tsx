import { useUser } from "@clerk/clerk-react";
import { useMemo } from "react";

/**
 * Custom hook that integrates Clerk user data with the existing user management system
 * Provides a unified interface for user information across the application
 */
export function useClerkUser() {
  const { user, isSignedIn, isLoaded } = useUser();

  const userData = useMemo(() => {
    if (!isSignedIn || !user) {
      return null;
    }

    return {
      id: user.id,
      email: user.primaryEmailAddress?.emailAddress || '',
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      fullName: user.fullName || '',
      imageUrl: user.imageUrl || '',
      username: user.username || '',
      createdAt: user.createdAt,
      lastSignInAt: user.lastSignInAt,
      // Additional fields that might be useful for the existing system
      emailVerified: user.primaryEmailAddress?.verification?.status === 'verified',
      phoneNumber: user.primaryPhoneNumber?.phoneNumber || '',
      // Custom metadata if needed
      publicMetadata: user.publicMetadata,
    };
  }, [user, isSignedIn]);

  return {
    user: userData,
    isSignedIn,
    isLoaded,
    clerkUser: user, // Raw Clerk user object if needed
  };
}

/**
 * Type definition for the unified user data
 */
export type UnifiedUser = NonNullable<ReturnType<typeof useClerkUser>['user']>;