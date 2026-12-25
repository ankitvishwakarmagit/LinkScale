import { useState, type ReactNode } from "react";
import { AuthContext } from "./auth-context";

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem("linkscale_token")
  );

  const login = (newToken: string) => {
    localStorage.setItem("linkscale_token", newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem("linkscale_token");
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}