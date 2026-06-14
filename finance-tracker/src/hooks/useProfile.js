import { useState, useCallback } from 'react';
import api from '@/services/api';
import { useAuthStore } from '@/stores/authStore';

export function useProfile() {
  const [loading, setLoading] = useState(false);
  const { setUser, updateUser, logout } = useAuthStore();

  const run = useCallback(async (fn) => {
    setLoading(true);
    try {
      return await fn();
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(
    (payload) =>
      run(async () => {
        const res = await api.put('/user/profile', payload);
        const profile = res.data?.data?.user || res.data?.data;
        if (profile) setUser(profile);
        else updateUser(payload);
        return res.data;
      }),
    [run, setUser, updateUser]
  );

  const updateSettings = useCallback(
    (payload) =>
      run(async () => {
        const res = await api.put('/user/profile/settings', payload);
        const profile = res.data?.data?.user || res.data?.data;
        if (profile) setUser(profile);
        else updateUser(payload);
        return res.data;
      }),
    [run, setUser, updateUser]
  );

  const changePassword = useCallback(
    (payload) =>
      run(async () => {
        const res = await api.patch('/user/profile/password', payload);
        return res.data;
      }),
    [run]
  );

  const deleteProfile = useCallback(
    () =>
      run(async () => {
        const res = await api.delete('/user/profile');
        logout();
        return res.data;
      }),
    [run, logout]
  );

  return { loading, updateProfile, updateSettings, changePassword, deleteProfile };
}
