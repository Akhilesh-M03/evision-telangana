import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

export const useGeojson = () => {
  return useQuery({
    queryKey: ['geojson'],
    queryFn: async () => {
      const response = await axios.get('/telangana.geojson');
      return response.data;
    },
    staleTime: Infinity, // Static file, never goes stale
    gcTime: Infinity,
  });
};
