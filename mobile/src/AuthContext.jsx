import { createContext, useContext, useState } from 'react';

import { apiPost } from './api';

/* Who is logged in. It lives in memory only: closing the app logs out, because MOB-1 leaves
   keeping the session out. Any screen reads it with useAuth(). */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // { token, user } once logged in; null otherwise.
  const [session, setSession] = useState(null);

  async function login(email, password) {
    const data = await apiPost('/api/auth/login', { email, password });
    setSession({ token: data.token, user: data.user });
  }

  function logout() {
    setSession(null);
  }

  return (
    <AuthContext.Provider value={{ session, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
