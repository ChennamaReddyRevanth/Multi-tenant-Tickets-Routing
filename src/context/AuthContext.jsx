// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useCallback } from "react";
import { Auth } from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(Auth.get());

  const login = useCallback((data) => {
    Auth.save(data);
    setUser(data);
  }, []);

  const logout = useCallback(() => {
    Auth.clear();
    setUser(null);
  }, []);

  const patchUser = useCallback((fields) => {
    Auth.patch(fields);
    setUser(Auth.get());
  }, []);

  const value = {
    user,
    login,
    logout,
    patchUser,
    isLoggedIn: !!user?.token,
    role: user?.role || "",
    isEmployee: user?.role === "EMPLOYEE",
    isSupport: user?.role === "SUPPORT",
    isAdmin: user?.role === "ADMIN",
    mustChangePassword: !!user?.must_change_password,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}