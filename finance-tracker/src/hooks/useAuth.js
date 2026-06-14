import { useState, useCallback } from 'react';
import api, { getErrorMessage } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';

/**
 * Pulls tokens out of a variety of possible backend response shapes.
 */
function extractTokens(data = {}) {
  const accessToken = data.accessToken || data.access_token || data.tokens?.accessToken || data.tokens?.access_token;
  const refreshToken = data.refreshToken || data.refresh_token || data.tokens?.refreshToken || data.tokens?.refresh_token;
  return { accessToken, refreshToken };
}

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const { setTokens, setUser, logout: clearAuth, user, isAuthenticated, accessToken } = useAuthStore();

  const run = useCallback(async (fn) => {
    setLoading(true);
    try {
      return await fn();
    } finally {
      setLoading(false);
    }
  }, []);

  const signup = useCallback(
    (payload) =>
      run(async () => {
        const res = await api.post('/auth/signup', payload);
        return res.data;
      }),
    [run]
  );

  const confirmEmail = useCallback(
    (payload) =>
      run(async () => {
        const res = await api.post('/auth/confirm-email', payload);
        return res.data;
      }),
    [run]
  );

  const login = useCallback(
    (payload) =>
      run(async () => {
        const res = await api.post('/auth/login', payload);
        const data = res.data?.data || {};
        const { accessToken, refreshToken } = extractTokens(data);
        if (accessToken) {
          setTokens(accessToken, refreshToken);
        }
        if (data.user) setUser(data.user);
        return res.data;
      }),
    [run, setTokens, setUser]
  );

  const forgetPassword = useCallback(
    (payload) =>
      run(async () => {
        const res = await api.post('/auth/forget-password', payload);
        return res.data;
      }),
    [run]
  );

  const resetPassword = useCallback(
    (payload) =>
      run(async () => {
        const res = await api.post('/auth/reset-password', payload);
        return res.data;
      }),
    [run]
  );

  const reactivateProfile = useCallback(
    (payload) =>
      run(async () => {
        const res = await api.post('/auth/reActive-profile', payload);
        return res.data;
      }),
    [run]
  );

  const fetchProfile = useCallback(
    () =>
      run(async () => {
        const res = await api.get('/user/profile');
        const profile = res.data?.data?.user || res.data?.data || res.data?.user;
        if (profile) setUser(profile);
        return profile;
      }),
    [run, setUser]
  );

  const logout = useCallback(() => {
    clearAuth();
  }, [clearAuth]);

  return {
    user,
    isAuthenticated,
    accessToken,
    loading,
    signup,
    confirmEmail,
    login,
    forgetPassword,
    resetPassword,
    reactivateProfile,
    fetchProfile,
    logout,
  };
}

export { getErrorMessage };
