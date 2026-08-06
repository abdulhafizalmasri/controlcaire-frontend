import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../../api/http";
import "./inventory-intelligence.css";

type PlanningItem = {
  med_id: number;
  brand_name: string;
  strength_mg: string;
  medication_name: string;
  current_stock: string;

  demand_30d: number;
  demand_90d: number;
  demand_180d: number;

  days_remaining: number | null;

  reorder_30d: number;
  reorder_90d: number;
  reorder_180d: number;

  risk_level: string;
};

type PlanningResponse = {
  status: string;
  count: number;
  data: PlanningItem[];
};

type IdleInventoryItem = {
  med_id: number;

  brand_name: string;
  strength_mg: string;
  medication_name: string;

  current_stock: number;

  last_dispensed: string;
  idle_days: number;

  recommendation: string;
};

type IdleInventoryResponse = {
  status: string;
  count: number;
  data: IdleInventoryItem[];
};
const formatDaysRemaining = (
  days: number | null
): string => {

  if (days == null) {
   return "No projected demand";
  }

  if (days < 60) {
    return `${days} days left`;
  }

  if (days < 730) {
    const months = Math.round(days / 30);
    return `${months} month${months === 1 ? "" : "s"} left`;
  }

  const years = Math.round(days / 365);
  return `${years} year${years === 1 ? "" : "s"} left`;
};

const InventoryIntelligencePage = () => {
  const [planningData, setPlanningData] = useState<PlanningItem[]>([]);
  const [idleInventory, setIdleInventory] =
  useState<IdleInventoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPlanning = async () => {
      try {
        setLoading(true);

        const response =
          await apiFetch(
            "/inventory-intelligence/planning"
          ) as PlanningResponse;

        setPlanningData(response.data || []);

        const idleResponse =
  await apiFetch(
    "/inventory-intelligence/idle-inventory"
  ) as IdleInventoryResponse;

setIdleInventory(idleResponse.data || []);

      } catch (err: any) {
        setError(
          err.message || "Failed to load inventory intelligence"
        );
      } finally {
        setLoading(false);
      }
    };

    loadPlanning();
  }, []);

  const criticalCount = planningData.filter(
    item => item.risk_level === "CRITICAL"
  ).length;

  const highCount = planningData.filter(
    item => item.risk_level === "HIGH"
  ).length;

  const moderateCount = planningData.filter(
    item => item.risk_level === "MODERATE"
  ).length;

  

  const severityRank: Record<string, number> = {
    CRITICAL: 1,
    HIGH: 2,
    MODERATE: 3,
    SAFE: 4
  };

  const filteredPlanningData = useMemo(() => {
    return planningData
      .filter(item => {

        const matchesSearch =
          item.medication_name
            .toLowerCase()
            .includes(
              searchTerm.toLowerCase()
            );

        const hasDemand =
          searchTerm.trim() === ""
            ? item.demand_30d > 0
            : true;

        return matchesSearch && hasDemand;
      })
      .sort((a, b) => {
  const riskDiff =
    severityRank[a.risk_level] -
    severityRank[b.risk_level];

  if (riskDiff !== 0) return riskDiff;

  if (a.days_remaining == null) return 1;
  if (b.days_remaining == null) return -1;

  return a.days_remaining - b.days_remaining;
});
  }, [planningData, searchTerm]);

  return (
    <div className="inventory-intelligence-page">

      <div className="page-header">
        <h1>Inventory Intelligence</h1>

        <p>
          Forecast refill demand and optimize
          pharmacy purchasing decisions.
        </p>
      </div>

      {/* KPI CARDS */}

      <div className="inventory-kpis">

        <div className="inventory-kpi-card kpi-critical">
          <span className="inventory-kpi-title">
            Critical
          </span>
          <h2>{criticalCount}</h2>
        </div>

        <div className="inventory-kpi-card kpi-shortage">
          <span className="inventory-kpi-title">
            High
          </span>
          <h2>{highCount}</h2>
        </div>

        <div className="inventory-kpi-card kpi-monitored">
          <span className="inventory-kpi-title">
            Moderate
          </span>
          <h2>{moderateCount}</h2>
        </div>

        <div className="inventory-kpi-card kpi-health">
  <span className="inventory-kpi-title">
    Idle Inventory
  </span>

  <h2>{idleInventory.length}</h2>
</div>

      </div>

      <div className="coverage-section">

        <div className="section-card">

          <div className="section-header">
            <h3>Reorder Planning</h3>

<p className="section-description">
  Forecast medication demand and recommended purchase quantities based on active prescriptions.
</p>
          </div>

          <div className="inventory-search">
            <input
              type="text"
              placeholder="🔍 Search medication by brand name..."
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
            />
          </div>

          {loading && (
            <div className="loading-message">
              Loading inventory intelligence...
            </div>
          )}

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {!loading && !error && (

            <table className="coverage-table">

              <thead>
  <tr>
    <th rowSpan={2}>Medication</th>
    <th rowSpan={2}>Current Stock</th>
    <th rowSpan={2}>Demand (30d)</th>
    <th rowSpan={2}>Days Remaining</th>
    <th rowSpan={2}>Risk</th>

    <th colSpan={3} className="recommendation-header">
      Recommended Order Quantity
    </th>
  </tr>

  <tr>
    <th>1 Month</th>
    <th>3 Months</th>
    <th>6 Months</th>
  </tr>
</thead>

              <tbody>

                {filteredPlanningData.map(item => (

                  <tr key={item.med_id}>

    <td>{item.medication_name}</td>

<td>{item.current_stock} boxes</td>

<td>{item.demand_30d}</td>

<td>
  <span className={`days-remaining ${item.risk_level.toLowerCase()}`}>
    {formatDaysRemaining(item.days_remaining)}
  </span>
</td>

<td>
  <span className={`status ${item.risk_level.toLowerCase()}`}>
    {item.risk_level}
  </span>
</td>

<td
  className={
    item.reorder_30d > 0
      ? "urgent-order"
      : ""
  }
>
  {item.reorder_30d} boxes
</td>

<td>{item.reorder_90d} boxes</td>

<td>{item.reorder_180d}</td>

                  </tr>

                ))}

              </tbody>

            </table>

          )}

        </div>

      </div>

<div className="section-card">

  <div className="section-header">
    <h3>Idle Inventory</h3>

    <p className="section-description">
  Identify controlled medications that have remained unused for at least
  180 days and have no projected future refill demand.
</p>
  </div>

  <table className="coverage-table">

    <thead>
      <tr>
        <th>Medication</th>
        <th>Current Stock</th>
        <th>Last Dispensed</th>
        <th>Idle Days</th>
        <th>Recommendation</th>
      </tr>
    </thead>

    <tbody>

      {idleInventory.length === 0 ? (

        <tr>
  <td colSpan={5} className="empty-table">

    <strong>No idle inventory requiring attention.</strong>

    <br />

    All controlled medications currently in stock have projected
    future demand or have been dispensed within the last 180 days.

  </td>
</tr>

      ) : (

        idleInventory.map(item => (

          <tr key={item.med_id}>

            <td>
              {item.medication_name}
            </td>

            <td>{item.current_stock} boxes</td>

            <td>
              {new Date(item.last_dispensed).toLocaleDateString(
  "en-GB",
  {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }
)}
            </td>

            <td>
              {item.idle_days} days
            </td>

            <td>

              <span className="status high">
                {item.recommendation}
              </span>

            </td>

          </tr>

        ))

      )}

    </tbody>

  </table>

</div>
    </div>
  );
};

export default InventoryIntelligencePage;