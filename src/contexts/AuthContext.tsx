import React, { createContext, useContext, useState } from 'react';
import { instagramAuthService, AuthResult } from '../services/instagramAuth';

interface AuthContextType {
  isAuthenticated: boolean;
  username: string | null;
  userId: string | null;
  login: (username: string, password: string) => Promise<AuthResult<void>>;
  logout: () => Promise<AuthResult<void>>;
  restoreSession: (username: string) => Promise<AuthResult<void>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const login = async (user: string, password: string): Promise<AuthResult<void>> => {
    const result = await instagramAuthService.login(user, password);
    if (result.ok) {
      setIsAuthenticated(true);
      setUsername(instagramAuthService.getUsername());
      setUserId(instagramAuthService.getUserId());
    }
    return result;
  };

  const logout = async (): Promise<AuthResult<void>> => {
    let result: AuthResult<void> = { ok: true, data: undefined };
    if (username) {
      result = await instagramAuthService.logout(username);
    }
    setIsAuthenticated(false);
    setUsername(null);
    setUserId(null);
    return result;
  };

  const restoreSession = async (user: string): Promise<AuthResult<void>> => {
    const result = await instagramAuthService.restoreSession(user);
    if (result.ok) {
      setIsAuthenticated(true);
      setUsername(instagramAuthService.getUsername());
      setUserId(instagramAuthService.getUserId());
    }
    return result;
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
