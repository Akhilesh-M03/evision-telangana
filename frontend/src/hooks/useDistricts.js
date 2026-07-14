import { useQuery } from '@tanstack/react-query';
import { districtsApi } from '../services/api/districts';
import { useState, useEffect } from 'react';

// Custom hook for debouncing search query
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export const useDistricts = (page = 1, limit = 100) => {
  return useQuery({
    queryKey: ['districts', { page, limit }],
    queryFn: () => districtsApi.getAll(page, limit),
    staleTime: 10 * 60 * 1000,
  });
};

export const useDistrict = (districtName) => {
  return useQuery({
    queryKey: ['district', districtName],
    queryFn: () => districtsApi.getOne(districtName),
    enabled: !!districtName,
    staleTime: 5 * 60 * 1000,
  });
};

export const useDistrictSearch = (query, page = 1, limit = 50, debounceMs = 300) => {
  const debouncedQuery = useDebounce(query, debounceMs);
  return useQuery({
    queryKey: ['districts', 'search', { query: debouncedQuery, page, limit }],
    queryFn: () => districtsApi.search(debouncedQuery, page, limit),
    enabled: debouncedQuery.length > 0,
    staleTime: 5 * 60 * 1000,
  });
};
