import React, { createContext, useContext, useState, useEffect } from "react";
import { authService } from "../services/authService";
import api, { setAccessToken } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Clear persistent session on page load so user always lands at the login page
  useEffect(() => {
    localStorage.removeItem("nexus_session");
    setUser(null);
    setIsAuthenticated(false);
    setLoading(false);
  }, []);

  const login = async (role, email, password) => {
    setLoading(true);
    try {
      // Returns { accessToken, user: { id, name, role, ... } }
      const data = await authService.login(role, email, password);
      
      // Store access token in memory
      setAccessToken(data.accessToken);
      
      // Store user metadata (non-sensitive profile) in localStorage
      setUser(data.user);
      setIsAuthenticated(true);
      localStorage.setItem("nexus_session", JSON.stringify(data.user));
      
      return data.user;
    } catch (error) {
      setIsAuthenticated(false);
      setUser(null);
      setAccessToken(null);
      localStorage.removeItem("nexus_session");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      // Terminate cookie and revoke token backend-side
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout request failed:", err);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      setAccessToken(null);
      localStorage.removeItem("nexus_session");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
