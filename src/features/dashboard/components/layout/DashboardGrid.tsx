import type { ReactNode } from 'react';
import './dashboardGrid.css';

type DashboardGridProps = {
  children: ReactNode;
};

const DashboardGrid = ({ children }: DashboardGridProps) => {
  return (
    <div className="dashboard-grid">
      {children}
    </div>
  );
};

export default DashboardGrid;