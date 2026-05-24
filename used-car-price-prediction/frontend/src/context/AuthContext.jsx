import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const AuthContext = createContext();

const API_URL = "http://127.0.0.1:8000";

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(true);

  const isAuthenticated = Boolean(token);

  // Khi mở app, kiểm tra token đã lưu trong localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUsername = localStorage.getItem("username");

    if (savedToken) {
      setToken(savedToken);
      setUsername(savedUsername || "");
    }

    setLoading(false);
  }, []);

  // Gọi API đăng nhập
  const login = async (username, password) => {
    const response = await axios.post(`${API_URL}/auth/login`, {
      username,
      password
    });

    const accessToken = response.data.access_token;

    localStorage.setItem("token", accessToken);
    localStorage.setItem("username", username);

    setToken(accessToken);
    setUsername(username);

    return response.data;
  };

  // Gọi API đăng ký
  const register = async (username, password) => {
    const response = await axios.post(`${API_URL}/auth/register`, {
      username,
      password
    });

    return response.data;
  };

  // Đăng xuất
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");

    setToken(null);
    setUsername("");
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        username,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
        API_URL
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook để dùng AuthContext dễ hơn
export const useAuth = () => {
  return useContext(AuthContext);
};