import React, { createContext, useContext, useState, useEffect } from "react";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check for active session on load
  useEffect(() => {
    const savedUser = localStorage.getItem("nexus_session");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setIsAuthenticated(true);
      } catch (e) {
        localStorage.removeItem("nexus_session");
      }
    }
    setLoading(false);
  }, []);

  const login = async (role, email, password) => {
    setLoading(true);
    try {
      const loggedInUser = await authService.login(role, email, password);
      setUser(loggedInUser);
      setIsAuthenticated(true);
      localStorage.setItem("nexus_session", JSON.stringify(loggedInUser));
      return loggedInUser;
    } catch (error) {
      setIsAuthenticated(false);
      setUser(null);
      localStorage.removeItem("nexus_session");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem("nexus_session");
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
