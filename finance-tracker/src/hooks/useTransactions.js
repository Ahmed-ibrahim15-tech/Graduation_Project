import { useState, useCallback } from 'react';
import api, { getErrorMessage } from '@/services/api';

function extractList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.transactions)) return data.transactions;
  if (Array.isArray(data.items)) return data.items;
  return [];
}

export function useTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTransactions = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/transaction/get-transactions', { params });
      const data = res.data?.data || {};
      const list = extractList(data);
      setTransactions(list);
      setPagination({
        page: data.page ?? params.page ?? 1,
        limit: data.limit ?? params.limit ?? 10,
        total: data.total ?? data.count ?? list.length,
        pages: data.pages ?? data.totalPages ?? 1,
      });
      return data;
    } catch (err) {
      setError(getErrorMessage(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getTransaction = useCallback(async (transactionId) => {
    const res = await api.get(`/transaction/specific-transaction/${transactionId}`);
    return res.data?.data?.transaction || res.data?.data;
  }, []);

  const createTransaction = useCallback(async (payload) => {
    const res = await api.post('/transaction/create-transaction', payload);
    return res.data;
  }, []);

  const updateTransaction = useCallback(async (transactionId, payload) => {
    const res = await api.patch(`/transaction/update-transaction/${transactionId}`, payload);
    return res.data;
  }, []);

  const deleteTransaction = useCallback(async (transactionId) => {
    const res = await api.delete(`/transaction/delete-transaction/${transactionId}`);
    return res.data;
  }, []);

  return {
    transactions,
    pagination,
    loading,
    error,
    fetchTransactions,
    getTransaction,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
