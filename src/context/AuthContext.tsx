import { createContext, useCallback, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from '@/types';
import { api, session, SESSION_EXPIRED_EVENT } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    setUser(null);
    session.clear();
    localStorage.removeItem('coursepay_user');
  }, []);

  useEffect(() => {
    // Check for saved session
    const savedUser = localStorage.getItem('coursepay_user');
    if (savedUser && session.get()) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);

    window.addEventListener(SESSION_EXPIRED_EVENT, logout);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, logout);
  }, [logout]);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const { token } = await api.login(username, password);
      session.set(token);
    } catch {
      return false;
    }
    const newUser = { username, isAuthenticated: true };
    setUser(newUser);
    localStorage.setItem('coursepay_user', JSON.stringify(newUser));
    return true;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
