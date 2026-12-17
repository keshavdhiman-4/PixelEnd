import { createContext, useContext, useEffect, useState, useCallback } from "react";
import axios from "axios";
import { apiUrl } from "../api/client";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(localStorage.getItem("token")));
  const [username, setUsername] = useState("Guest");
  const [userId, setUserId] = useState(null);
  const [email, setEmail] = useState(null);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setIsLoggedIn(false);
    setUsername("Guest");
    setUserId(null);
    setEmail(null);
    delete axios.defaults.headers.common["Authorization"];
  }, []);

  const fetchUsername = useCallback(
    async (activeToken) => {
      if (!activeToken) return;
      try {
        const response = await fetch(apiUrl("/api/user"), {
          headers: { Authorization: `Bearer ${activeToken}` },
        });

        if (response.ok) {
          const data = await response.json();
          setUsername(data.username || "Guest");
          setUserId(data.id || null);
          setEmail(data.email || null);
          setIsLoggedIn(true);
        } else if (response.status === 401) {
          logout();
        } else {
          console.error("Failed to fetch username:", response.status);
          setUsername("Guest");
        }
      } catch (error) {
        console.error("Error fetching username:", error);
      }
    },
    [logout]
  );

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      setIsLoggedIn(true);
      fetchUsername(token);
    } else {
      delete axios.defaults.headers.common["Authorization"];
      setIsLoggedIn(false);
      setUsername("Guest");
      setUserId(null);
      setEmail(null);
    }
  }, [token, fetchUsername]);

  const login = useCallback((newToken) => {
    if (!newToken) return;
    localStorage.setItem("token", newToken);
    axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
    setToken(newToken);
    setIsLoggedIn(true);
  }, []);

  const user = isLoggedIn && token ? { id: userId, username, email, token } : null;

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        login,
        logout,
        username,
        setUsername,
        userId,
        email,
        token,
        user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
