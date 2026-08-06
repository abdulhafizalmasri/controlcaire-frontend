import { useQuery } from '@tanstack/react-query';
import { getDashboardKPIs } from '../api/dashboardApi';

export const useDashboardKPIs = () => {
  return useQuery({
    queryKey: ['dashboard-kpis'],
    queryFn: getDashboardKPIs,
  });
};