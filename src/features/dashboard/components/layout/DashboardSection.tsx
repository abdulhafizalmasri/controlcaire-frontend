import './dashboardSection.css';
import type { ReactNode } from 'react';
import './dashboardSection.css';

type DashboardSectionProps = {
  title: string;
  children: ReactNode;
};

const DashboardSection = ({
  title,
  children
}: DashboardSectionProps) => {
  return (
    <section className="dashboard-section-card">
      <div className="dashboard-section-header">
        <h2>{title}</h2>
      </div>

      <div className="dashboard-section-content">
        {children}
      </div>
    </section>
  );
};

export default DashboardSection;