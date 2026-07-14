import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '../services/api/analytics';

export const useAnalyticsStatistics = () => {
  return useQuery({
    queryKey: ['analytics', 'statistics'],
    queryFn: analyticsApi.getStatistics,
    staleTime: 5 * 60 * 1000,
  });
};

export const useAnalyticsProfile = (district) => {
  return useQuery({
    queryKey: ['analytics', 'profile', district],
    queryFn: () => analyticsApi.getProfile(district),
    enabled: !!district, // Only run if district is provided
    staleTime: 5 * 60 * 1000,
  });
};

export const useAnalyticsTrends = () => {
  return useQuery({
    queryKey: ['analytics', 'trends'],
    queryFn: analyticsApi.getTrends,
    staleTime: 5 * 60 * 1000,
  });
};
