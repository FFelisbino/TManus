import React, { createContext, useContext, useState, useEffect } from 'react';
import { instagramAuthService } from '../services/instagramAuth';

interface AuthContextType {
  isAuthenticated: boolean;
  username: string | null;
  userId: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  restoreSession: (username: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const login = async (user: string, password: string): Promise<boolean> => {
    const success = await instagramAuthService.login(user, password);
    if (success) {
      setIsAuthenticated(true);
      setUsername(instagramAuthService.getUsername());
      setUserId(instagramAuthService.getUserId());
    }
    return success;
  };

  const logout = async () => {
    if (username) {
      await instagramAuthService.logout(username);
    }
    setIsAuthenticated(false);
    setUsername(null);
    setUserId(null);
  };

  const restoreSession = async (user: string): Promise<boolean> => {
    const success = await instagramAuthService.restoreSession(user);
    if (success) {
      setIsAuthenticated(true);
      setUsername(instagramAuthService.getUsername());
      setUserId(instagramAuthService.getUserId());
    }
    return success;
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        username,
        userId,
        login,
        logout,
        restoreSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
