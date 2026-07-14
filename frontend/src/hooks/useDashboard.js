import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../services/api/dashboard';

export const useDashboardOverview = () => {
  return useQuery({
    queryKey: ['dashboard', 'overview'],
    queryFn: dashboardApi.getOverview,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });
};

export const useDashboardStations = () => {
  return useQuery({
    queryKey: ['dashboard', 'stations'],
    queryFn: dashboardApi.getStations,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};

export const useDashboardTrends = () => {
  return useQuery({
    queryKey: ['dashboard', 'trends'],
    queryFn: dashboardApi.getTrends,
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 1,
  });
};
