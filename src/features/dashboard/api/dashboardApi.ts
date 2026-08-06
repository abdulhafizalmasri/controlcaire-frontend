import api from '../../../lib/axios';

export const getDashboardKPIs = async () => {
  const response = await api.get('/dashboard/kpis');
  return response.data;
};

export const getRecentActivity = async (
  limit = 5
) => {
  const response = await api.get(
    `/dashboard/recent-activity?limit=${limit}`
  );

  return response.data;
};

export const getStockCoverageAlerts = async () => {
  const response = await api.get(
    '/dashboard/stock-alerts'
  );

  return response.data;
};