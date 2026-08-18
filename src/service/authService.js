import axios from "axios";

const API_URL = "http://localhost:9001/api/auth";

// =========================================================
// AUTH CONFIG
// =========================================================

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "application/json"
  }
});

// =========================================================
// LOGIN
// =========================================================

export const login = async (credentials) => {

  const response = await axios.post(
    `${API_URL}/login`,
    credentials
  );

  return response.data;
};

// =========================================================
// CHANGE PASSWORD
// =========================================================

export const changePassword = async (passwordData) => {

  const response = await axios.put(
    `${API_URL}/change-password`,
    passwordData,
    getAuthConfig()
  );

  return response.data;
};