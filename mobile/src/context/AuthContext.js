import React, { createContext, useContext, useState, useEffect } from 'react';
import ApiService from '../services/ApiService';
import StorageService from '../services/StorageService';
import { API_CONFIG } from '../config/apiConfig';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDemoUser, setIsDemoUser] = useState(false);

  useEffect(() => {
    loadStoredSession();
  }, []);

  const loadStoredSession = async () => {
    try {
      const storedToken = await StorageService.getItem(API_CONFIG.storageKeys.AUTH_TOKEN);
      const storedUser = await StorageService.getItem(API_CONFIG.storageKeys.USER_DATA);

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(storedUser);
        await ApiService.setAuthToken(storedToken);
      }
    } catch (e) {
      console.warn('Failed to load auth session:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await ApiService.login(email, password);
    setToken(res.token);
    setUser(res.user);
    setIsDemoUser(false);
    return res;
  };

  const register = async (name, email, password) => {
    const res = await ApiService.register(name, email, password);
    setToken(res.token);
    setUser(res.user);
    setIsDemoUser(false);
    return res;
  };

  const continueAsDemoUser = async () => {
    const demoProfile = {
      id: 999,
      name: 'Campus Explorer',
      email: 'alex.student@habittwin.ai',
      current_streak: 150,
      best_streak: 180,
      streak_freezes_available: 2,
    };
    setUser(demoProfile);
    setIsDemoUser(true);
    await StorageService.setItem(API_CONFIG.storageKeys.USER_DATA, demoProfile);
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    setIsDemoUser(false);
    await ApiService.setAuthToken(null);
    await StorageService.removeItem(API_CONFIG.storageKeys.AUTH_TOKEN);
    await StorageService.removeItem(API_CONFIG.storageKeys.USER_DATA);
  };

  const reloadProfile = async () => {
    if (token) {
      try {
        const profile = await ApiService.getProfile();
        setUser(profile);
        await StorageService.setItem(API_CONFIG.storageKeys.USER_DATA, profile);
      } catch (err) {
        console.warn('Profile reload warning:', err);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        isDemoUser,
        login,
        register,
        continueAsDemoUser,
        logout,
        reloadProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
