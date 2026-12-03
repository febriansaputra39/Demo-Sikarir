
import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo
} from 'react';

import { authService } from '../services/authService';

// ==========================================
// AUTHENTICATION CONTEXT
// ==========================================

export const AuthContext = createContext(null);

// ==========================================
// AUTHENTICATION PROVIDER
// ==========================================

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // ========================================
  // LOAD USER SESSION
  // ========================================

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        const activeUser = authService.getCurrentUser();

        if (activeUser) {
          if (mounted) {
            setUser(activeUser);
          }
        } else {
          // Default demo account for presentation.
          const defaultUser = {
            id: 'usr_pk_1',
            name: 'Rizky Pratama, S.Kom',
            email: 'rizky.pratama@gmail.com',
            role: 'PencariKerja',
            avatar:
              'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80',
            phone: '082198765432',
            headline: 'Frontend Developer & UI/UX Specialist',
            statusKarir: 'Bekerja',
            location: 'Jakarta Selatan, DKI Jakarta',
            token: 'token_pk_mock'
          };

          if (mounted) {
            setUser(defaultUser);
          }

          localStorage.setItem(
            'sikarir_current_user',
            JSON.stringify(defaultUser)
          );

          if (!localStorage.getItem('sikarir_token')) {
            localStorage.setItem(
              'sikarir_token',
              defaultUser.token
            );
          }
        }
      } catch (error) {
        console.error(
          'Gagal memuat sesi pengguna:',
          error
        );

        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      mounted = false;
    };
  }, []);

  // ========================================
  // LOGIN
  // ========================================

  const login = useCallback(
    async (email, password, role) => {
      setIsLoading(true);

      try {
        const session = await authService.login(
          email,
          password,
          role
        );

        setUser(session);
        return session;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // ========================================
  // DEMO LOGIN
  // ========================================

  const loginDemo = useCallback(async (role) => {
    setIsLoading(true);

    try {
      const session = await authService.loginDemo(role);

      setUser(session);
      return session;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ========================================
  // REGISTER
  // ========================================

  const register = useCallback(async (formData) => {
    setIsLoading(true);

    try {
      const session = await authService.register(formData);

      setUser(session);
      return session;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ========================================
  // LOGOUT
  // ========================================

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  // ========================================
  // UPDATE PROFILE
  // ========================================

  const updateProfile = useCallback(async (updates) => {
    const updatedUser = await authService.updateProfile(
      updates
    );

    setUser(updatedUser);
    return updatedUser;
  }, []);

  // ========================================
  // CONTEXT VALUE
  // ========================================

  const value = useMemo(
    () => ({
      user,
      role: user?.role || null,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      loginDemo,
      register,
      logout,
      updateProfile
    }),
    [
      user,
      isLoading,
      login,
      loginDemo,
      register,
      logout,
      updateProfile
    ]
  );

  // ========================================
  // RENDER
  // ========================================

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
