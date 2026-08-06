import KpiStrip from '../../features/dashboard/components/kpi/KpiStrip';
import DashboardSection from '../../features/dashboard/components/layout/DashboardSection';
import DashboardGrid from '../../features/dashboard/components/layout/DashboardGrid';
import ActivityPanel from '../../features/dashboard/components/activity/ActivityPanel';
import StockCoveragePanel from '../../features/dashboard/components/stockAlerts/StockCoveragePanel';

function PharmacistDashboard() {
  return (
    <div className="dashboard-container">

      <KpiStrip />

      <DashboardGrid>

        {/* STOCK COVERAGE ALERTS */}
        <DashboardSection title="Stock Coverage Alerts">
  <StockCoveragePanel />
</DashboardSection>

        {/* RECENT ACTIVITY */}
        <DashboardSection title="Recent Activity">
  <ActivityPanel />
</DashboardSection>
      </DashboardGrid>

    </div>
  );
}

export default PharmacistDashboard;