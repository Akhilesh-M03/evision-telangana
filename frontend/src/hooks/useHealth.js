import { useQuery } from '@tanstack/react-query';
import { healthApi } from '../services/api/health';

export const useHealthStatus = () => {
  return useQuery({
    queryKey: ['health'],
    queryFn: healthApi.getHealth,
    refetchInterval: 30000, // Poll every 30 seconds
    staleTime: 10000,
    retry: 3,
  });
};
