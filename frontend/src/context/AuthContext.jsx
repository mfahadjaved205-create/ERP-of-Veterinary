
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("vetcare_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem("vetcare_user");
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  // Verify logged-in owner session
  useEffect(() => {
    let mounted = true;

    const verifyUser = async () => {
      try {
        const token = localStorage.getItem("vetcare_token");

        if (token) {
          const response = await api.get("/auth/me");
          const currentUser = response.data.data;

          if (!mounted) return;

          setUser(currentUser);

          localStorage.setItem(
            "vetcare_user",
            JSON.stringify(currentUser)
          );
        } else {
          const response = await api.post("/auth/refresh");

          const {
            token: newToken,
            user: currentUser,
          } = response.data.data;

          if (!mounted) return;

          localStorage.setItem("vetcare_token", newToken);

          localStorage.setItem(
            "vetcare_user",
            JSON.stringify(currentUser)
          );

          setUser(currentUser);
        }
      } catch (error) {
        if (!mounted) return;

        localStorage.removeItem("vetcare_token");
        localStorage.removeItem("vetcare_user");

        setUser(null);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    const handleSessionExpired = () => {
      localStorage.removeItem("vetcare_token");
      localStorage.removeItem("vetcare_user");

      setUser(null);
      setLoading(false);
    };

    window.addEventListener(
      "vetcare:session-expired",
      handleSessionExpired
    );

    verifyUser();

    return () => {
      mounted = false;

      window.removeEventListener(
        "vetcare:session-expired",
        handleSessionExpired
      );
    };
  }, []);

  // Login owner
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const { token, user: currentUser } = response.data.data;

    localStorage.setItem("vetcare_token", token);

    localStorage.setItem(
      "vetcare_user",
      JSON.stringify(currentUser)
    );

    setUser(currentUser);

    return currentUser;
  };

  // Update logged-in user in context and localStorage
  const updateUser = (updatedUser) => {
    if (!updatedUser) return;

    localStorage.setItem(
      "vetcare_user",
      JSON.stringify(updatedUser)
    );

    setUser(updatedUser);
  };

  // Logout owner
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout API Error:", error);
    } finally {
      localStorage.removeItem("vetcare_token");
      localStorage.removeItem("vetcare_user");

      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        updateUser,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom Auth Hook
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
