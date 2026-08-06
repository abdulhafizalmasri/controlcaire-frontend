import { useQuery } from '@tanstack/react-query';
import { getRecentActivity } from '../api/dashboardApi';

export const useRecentActivity = () => {
  return useQuery({
    queryKey: ['recent-activity'],
    queryFn: () => getRecentActivity(5)
  });
};