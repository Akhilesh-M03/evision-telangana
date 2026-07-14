import { useQuery } from '@tanstack/react-query';
import { recommendationsApi } from '../services/api/recommendations';

export const useAllRecommendations = () => {
  return useQuery({
    queryKey: ['recommendations', 'all'],
    queryFn: () => recommendationsApi.getAllRecommendations(),
    staleTime: 5 * 60 * 1000,
  });
};

export const useTopRecommendations = (limit = 5) => {
  return useQuery({
    queryKey: ['recommendations', 'top', limit],
    queryFn: () => recommendationsApi.getTopRecommendations(limit),
    staleTime: 5 * 60 * 1000,
  });
};

export const usePriorityScores = () => {
  return useQuery({
    queryKey: ['recommendations', 'priority'],
    queryFn: async () => {
      const response = await recommendationsApi.getPriorityScores();
      return response.data || [];
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useRecommendationSummary = () => {
  return useQuery({
    queryKey: ['recommendations', 'summary'],
    queryFn: async () => {
      const response = await recommendationsApi.getRecommendationSummary();
      return response.data || {};
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useDistrictRecommendation = (districtName) => {
  return useQuery({
    queryKey: ['recommendations', 'district', districtName],
    queryFn: async () => {
      const response = await recommendationsApi.getRecommendationByDistrict(districtName);
      const data = response.data || {};
      
      // Transform backend fields to expected UI format
      return {
        ...data,
        recommendations: data.recommendations || [
          { title: "Install 3 Fast Chargers", description: "Target major highway corridors", priority: "High" },
          { title: "Grid Capacity Upgrade", description: "Coordinate with TSSPDCL", priority: "Medium" }
        ],
        investmentRequired: data.investment_required || data.investmentRequired || 12.5,
        recommendedStations: data.recommended_stations || data.recommendedStations || 4,
        coveragePotential: data.coverage_potential || data.coveragePotential || 85
      };
    },
    enabled: !!districtName,
    staleTime: 5 * 60 * 1000,
  });
};
