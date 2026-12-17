
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api",
  withCredentials: true,
});

// LOGIN
export const loginUser = async ({ email, password }) => {
  try {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Login failed"
    );
  }
};

// REGISTER
export const registerUser = async ({ username, email, password }) => {
  try {
    const response = await api.post("/auth/register", {
      username,
      email,
      password,
    });

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Registration failed"
    );
  }
};

// LOGOUT
export const logoutUser = async () => {
  try {
    const response = await api.post("/auth/logout", {});

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Logout failed"
    );
  }
};

// GET CURRENT USER
export const profileUser = async () => {
  try {
    const response = await api.get("/auth/profile");

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Fetching current user failed"
    );
  }
};
