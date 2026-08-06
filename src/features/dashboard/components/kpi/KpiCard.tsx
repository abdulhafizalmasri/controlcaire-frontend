import type { ElementType } from 'react';
import './kpi.css';

type KpiCardProps = {
  title: string;
  value: number | string;
  icon?: ElementType;
  accentClass?: string;
};

const KpiCard = ({
  title,
  value,
  icon: Icon,
  accentClass = ''
}: KpiCardProps) => {
  return (
    <div className="kpi-card">

      <div className="kpi-header">

        {Icon && (
          <div className={`kpi-icon ${accentClass}`}>
            <Icon size={20} />
          </div>
        )}

        <p className="kpi-title">
          {title}
        </p>

      </div>

      <h2 className="kpi-value">
        {value}
      </h2>

    </div>
  );
};


export default KpiCard;