// React se required hooks import kar rahe hain
import React, { createContext, useState } from "react";

// AuthContext create kar rahe hain
export const AuthContext = createContext();

// AuthProvider component jo poore app ko auth data provide karega
export const AuthProvider = ({ children }) => {
  // User state manage kar rahe hain
  // Page refresh hone par localStorage se user load hota hai
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });

  // Login ke time token aur user data set karne ke liye function
  const setAuth = (token, userObj) => {
    // Token aur user data localStorage me save kar rahe hain
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userObj));

    // React state update kar rahe hain
    setUser(userObj);
  };

  // Logout ke liye function
  const logout = () => {
    // LocalStorage se token aur user data remove kar rahe hain
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // User state clear kar rahe hain
    setUser(null);

    // Optional: home page par redirect kar sakte hain
    // window.location.href = "/";
  };

  // Context provider ke through values pass kar rahe hain
  return (
    <AuthContext.Provider value={{ user, setAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
