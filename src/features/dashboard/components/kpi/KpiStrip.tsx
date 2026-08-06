import { useDashboardKPIs } from '../../hooks/useDashboardKPIs';
import KpiCard from './KpiCard';
import './kpi.css';

import {
  Pill,
  ClipboardList,
  AlertTriangle
} from 'lucide-react';

const KpiStrip = () => {
  const { data, isLoading, error } = useDashboardKPIs();

  if (isLoading) {
    return (
      <div className="kpi-strip">
        <div className="kpi-card">Loading...</div>
        <div className="kpi-card">Loading...</div>
        <div className="kpi-card">Loading...</div>
      </div>
    );
  }

  if (error) {
    return <div>Failed to load dashboard KPIs.</div>;
  }

  return (
    <div className="kpi-strip">

      <KpiCard
  title="Dispenses Today"
  value={data?.data?.dispensesToday ?? 0}
  icon={Pill}
  accentClass="kpi-blue"
/>

      <KpiCard
  title="Active Prescriptions"
  value={data?.data?.activePrescriptions ?? 0}
  icon={ClipboardList}
  accentClass="kpi-green"
/>

      <KpiCard
  title="Low Stock Items"
  value={data?.data?.lowStockItems ?? 0}
  icon={AlertTriangle}
  accentClass="kpi-orange"
/>

    </div>
  );
};

export default KpiStrip;