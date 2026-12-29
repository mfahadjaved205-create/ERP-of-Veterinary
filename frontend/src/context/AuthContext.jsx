
import {
  createContext,
  useContext,
  useState,
  useEffect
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

  useEffect(() => {
    const verifyUser = async () => {
      try {
        let response;

        const token = localStorage.getItem("vetcare_token");

        if (token) {
          response = await api.get("/auth/me");
          const currentUser = response.data.data;

          setUser(currentUser);

          localStorage.setItem(
            "vetcare_user",
            JSON.stringify(currentUser)
          );
        } else {
          // Try restoring session using HTTP-only refresh cookie
          response = await api.post("/auth/refresh");

          const { token: newToken, user: currentUser } =
            response.data.data;

          localStorage.setItem("vetcare_token", newToken);
          localStorage.setItem(
            "vetcare_user",
            JSON.stringify(currentUser)
          );

          setUser(currentUser);
        }
      } catch (error) {
        localStorage.removeItem("vetcare_token");
        localStorage.removeItem("vetcare_user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    const handleSessionExpired = () => {
      setUser(null);
      setLoading(false);
    };

    window.addEventListener(
      "vetcare:session-expired",
      handleSessionExpired
    );

    verifyUser();

    return () => {
      window.removeEventListener(
        "vetcare:session-expired",
        handleSessionExpired
      );
    };
  }, []);

  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const { token, user } = response.data.data;

    localStorage.setItem("vetcare_token", token);
    localStorage.setItem("vetcare_user", JSON.stringify(user));

    setUser(user);

    return user;
  };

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
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
