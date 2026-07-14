import { useQuery } from '@tanstack/react-query';
import { chargingStationsApi } from '../services/api/chargingStations';

export const useChargingStations = (page = 1, limit = 50, district = null) => {
  return useQuery({
    queryKey: ['charging-stations', { page, limit, district }],
    queryFn: () => chargingStationsApi.getAll(page, limit, district),
    staleTime: 5 * 60 * 1000,
  });
};

export const useChargingStation = (id) => {
  return useQuery({
    queryKey: ['charging-station', id],
    queryFn: () => chargingStationsApi.getOne(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};
