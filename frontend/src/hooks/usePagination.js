import { useState, useCallback } from 'react';

/**
 * Hook for managing pagination state
 */
export default function usePagination(initialPage = 1, initialLimit = 10) {
  const [page, setPage] = useState(initialPage);
  const [limit] = useState(initialLimit);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const goToPage = useCallback(
    (newPage) => {
      if (newPage >= 1 && newPage <= totalPages) {
        setPage(newPage);
      }
    },
    [totalPages]
  );

  const nextPage = useCallback(() => {
    goToPage(page + 1);
  }, [page, goToPage]);

  const prevPage = useCallback(() => {
    goToPage(page - 1);
  }, [page, goToPage]);

  const updateFromResponse = useCallback((pagination) => {
    if (pagination) {
      setTotalPages(pagination.pages || 1);
      setTotal(pagination.total || 0);
      setPage(pagination.page || 1);
    }
  }, []);

  const resetPage = useCallback(() => {
    setPage(1);
  }, []);

  return {
    page,
    limit,
    totalPages,
    total,
    goToPage,
    nextPage,
    prevPage,
    updateFromResponse,
    resetPage,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}
