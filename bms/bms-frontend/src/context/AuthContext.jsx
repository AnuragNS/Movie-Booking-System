import { createContext, useContext, useState, useEffect } from "react";
import { api } from "../apis/index.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("bms_user");
    if (stored) setUser(JSON.parse(stored));
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await api.post("/users/login", { email, password });
    setUser(res.data.user);
    localStorage.setItem("bms_user", JSON.stringify(res.data.user));
    if (res.data.accessToken) localStorage.setItem("bms_token", res.data.accessToken);
    return res.data;
  };

  const register = async (name, email, password, phone) => {
    const res = await api.post("/users/register", { name, email, password, phone });
    setUser(res.data.user);
    localStorage.setItem("bms_user", JSON.stringify(res.data.user));
    if (res.data.accessToken) localStorage.setItem("bms_token", res.data.accessToken);
    return res.data;
  };

  const logout = async () => {
    try { await api.post("/users/logout"); } catch {}
    setUser(null);
    localStorage.removeItem("bms_user");
    localStorage.removeItem("bms_token");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
