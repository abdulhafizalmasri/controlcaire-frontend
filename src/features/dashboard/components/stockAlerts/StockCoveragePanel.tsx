import { useStockCoverageAlerts }
  from '../../hooks/useStockCoverageAlerts';

const StockCoveragePanel = () => {

  const {
    data,
    isLoading,
    error
  } = useStockCoverageAlerts();

  if (isLoading) {
    return (
      <div className="alert-list">
        <div className="alert-item">
          Loading...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert-list">
        <div className="alert-item">
          Failed to load stock alerts.
        </div>
      </div>
    );
  }

  const alerts = data?.data ?? [];

  if (alerts.length === 0) {
    return (
      <div className="alert-list">
        <div className="alert-item">
         <div className="stock-empty-state">

  <div className="stock-empty-icon">
    🟢
  </div>

  <div className="stock-empty-title">
    Inventory Healthy
  </div>

  <div className="stock-empty-text">
    No stock shortages detected.
  </div>

</div>
        </div>
      </div>
    );
  }

  return (
    <div className="alert-list">

      {alerts.map((alert: any) => (

        <div
          key={alert.med_id}
          className={`alert-item ${alert.severity}-alert`}
        >

          <div>

            <strong>
              {alert.medication}
            </strong>

            <p>
              Coverage:
              {" "}
              {alert.coverage_days}
              {" "}
              days
            </p>

          </div>

          <span
            className={`alert-badge ${alert.severity}-badge`}
          >
            {alert.severity}
          </span>

        </div>

      ))}

    </div>
  );
};

export default StockCoveragePanel;