import { useState, useEffect, useCallback } from 'react';

/**
 * Generic hook for fetching data with loading/error states
 * @param {Function} fetchFn - Async function that returns data
 * @param {Array} deps - Dependencies to re-trigger the fetch
 * @param {boolean} immediate - Whether to fetch on mount
 */
export default function useFetch(fetchFn, deps = [], immediate = true) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn(...args);
      setData(result.data || result);
      return result;
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || 'Something went wrong';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  const reset = useCallback(() => {
    setData(null);
    setLoading(false);
    setError(null);
  }, []);

  return { data, loading, error, execute, reset, setData };
}
