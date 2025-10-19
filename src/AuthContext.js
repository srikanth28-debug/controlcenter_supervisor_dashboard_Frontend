import React, { createContext, useContext, useState, useEffect } from "react";
import {
  signIn,
  signOut,
  signUp,
  confirmSignUp,
  resetPassword,
  confirmResetPassword,
  getCurrentUser,
} from "aws-amplify/auth";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [claims, setClaims] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [devUserOverride, setDevUserOverride] = useState(
    process.env.NODE_ENV === "development" ? "testadmin" : null
  );

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      // --- 1. Try to restore from sessionStorage ---
      const idToken = sessionStorage.getItem("id_token");
      if (idToken) {
        const decoded = jwtDecode(idToken);
        setClaims(decoded);
        setUser({ email: decoded.email, username: decoded["cognito:username"] });
        setLoading(false);
        return;
      }

      // --- 2. Fallback: Amplify getCurrentUser ---
      const currentUser = await getCurrentUser();
      setUser(currentUser);

      const session = currentUser?.signInUserSession;
      if (session?.idToken?.jwtToken) {
        const decoded = jwtDecode(session.idToken.jwtToken);
        setClaims(decoded);
        console.log("Decoded claims from AuthContext:", decoded);
      }
    } catch (error) {
      console.error("checkAuthState error:", error);
      setUser(null);
      setClaims(null);
    } finally {
      setLoading(false);
    }
  };

  // ----------------- Auth Handlers -----------------

  const handleSignIn = async (username, password) => {
    try {
      setError(null);
      const user = await signIn({ username, password });
      setUser(user);

      const session = user?.signInUserSession;
      if (session?.idToken?.jwtToken) {
        const decoded = jwtDecode(session.idToken.jwtToken);
        setClaims(decoded);
        sessionStorage.setItem("id_token", session.idToken.jwtToken);
        sessionStorage.setItem("access_token", session.accessToken.jwtToken);
      }

      return { success: true };
    } catch (error) {
      setError(error.message);
      return { success: false, error: error.message };
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setUser(null);
      setClaims(null);
      setError(null);
      sessionStorage.clear();
    } catch (error) {
      setError(error.message);
    }
  };

  const handleSignUp = async (username, email, phoneNumber, password) => {
    try {
      setError(null);
      await signUp({
        username,
        password,
        options: {
          userAttributes: {
            email,
            phone_number: phoneNumber,
          },
        },
      });
      return { success: true };
    } catch (error) {
      setError(error.message);
      return { success: false, error: error.message };
    }
  };

  const handleConfirmSignUp = async (username, code) => {
    try {
      setError(null);
      await confirmSignUp({ username, confirmationCode: code });
      return { success: true };
    } catch (error) {
      setError(error.message);
      return { success: false, error: error.message };
    }
  };

  const handleForgotPassword = async (username) => {
    try {
      setError(null);
      await resetPassword({ username });
      return { success: true };
    } catch (error) {
      setError(error.message);
      return { success: false, error: error.message };
    }
  };

  const handleConfirmForgotPassword = async (username, code, newPassword) => {
    try {
      setError(null);
      await confirmResetPassword({
        username,
        confirmationCode: code,
        newPassword,
      });
      return { success: true };
    } catch (error) {
      setError(error.message);
      return { success: false, error: error.message };
    }
  };

  // ----------------- Context Value -----------------

  const effectiveUser =
    process.env.NODE_ENV === "development" && devUserOverride
      ? { username: devUserOverride, userId: devUserOverride }
      : user;

  const value = {
    user: effectiveUser,
    claims,
    loading,
    error,
    signIn: handleSignIn,
    signOut: handleSignOut,
    signUp: handleSignUp,
    confirmSignUp: handleConfirmSignUp,
    forgotPassword: handleForgotPassword,
    confirmForgotPassword: handleConfirmForgotPassword,
    clearError: () => setError(null),
    setDevUser:
      process.env.NODE_ENV === "development" ? setDevUserOverride : () => {},
    // 👇 expose setters for Callback.js
    setUser,
    setClaims,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
