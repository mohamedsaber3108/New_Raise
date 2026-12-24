// src/hooks/useAuth.ts
// Drop-in replacement for the old Supabase-based useAuth.
import { useAuthContext } from '@/context/AuthContext';

export const useAuth = () => {
  const { user, loading, isAdmin, logout } = useAuthContext();

  return {
    user: user
      ? {
          id: user.id,
          email: user.email,
          user_metadata: { display_name: `${user.firstName} ${user.lastName}` },
          role: user.role,
          avatarUrl: user.avatarUrl,
        }
      : null,
    session: user ? { user } : null,
    loading,
    isAdmin,
    signOut: logout,
    authUser: user,
  };
};
