import { useState, useCallback } from 'react';
import api, { getErrorMessage } from '@/services/api';

function extractList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.categories)) return data.categories;
  if (Array.isArray(data.items)) return data.items;
  return [];
}

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async (type) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/category/all-categories', { params: type ? { type } : {} });
      const list = extractList(res.data?.data);
      setCategories(list);
      return list;
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createCategory = useCallback(
    async (payload) => {
      const res = await api.post('/category/create', payload);
      await fetchCategories();
      return res.data;
    },
    [fetchCategories]
  );

  const updateCategory = useCallback(
    async (categoryId, payload) => {
      const res = await api.patch(`/category/update-category/${categoryId}`, payload);
      await fetchCategories();
      return res.data;
    },
    [fetchCategories]
  );

  const deleteCategory = useCallback(
    async (categoryId) => {
      const res = await api.delete(`/category/delete-category/${categoryId}`);
      await fetchCategories();
      return res.data;
    },
    [fetchCategories]
  );

  return { categories, loading, error, fetchCategories, createCategory, updateCategory, deleteCategory };
}
