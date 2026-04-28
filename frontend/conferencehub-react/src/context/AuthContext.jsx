import { createContext, useContext, useState } from 'react';
import { getUser, isLoggedIn, isAdmin, saveSession, clearSession } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(getUser());
  const [loggedIn, setLoggedIn] = useState(isLoggedIn());

  const login = (data) => {
    saveSession(data);
    setUser({ id: data.id, name: data.name, email: data.email, role: data.role });
    setLoggedIn(true);
  };

  const logout = () => {
    clearSession();
    setUser(null);
    setLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ user, loggedIn, admin: user?.role === 'ADMIN', login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
