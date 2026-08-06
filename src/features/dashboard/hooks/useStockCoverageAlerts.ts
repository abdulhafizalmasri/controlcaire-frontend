import { useQuery } from '@tanstack/react-query';
import { getStockCoverageAlerts } from '../api/dashboardApi';

export const useStockCoverageAlerts = () => {
  return useQuery({
    queryKey: ['stock-coverage-alerts'],
    queryFn: getStockCoverageAlerts
  });
};