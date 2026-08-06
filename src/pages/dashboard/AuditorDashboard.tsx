import "./dashboard.css";

function AuditorDashboard() {

  return (

    <div className="dashboard-container">

      {/* HEADER */}
      <div className="dashboard-header">

        <h1>Auditor Dashboard</h1>

        <p className="dashboard-subtitle">
          Monitoring and compliance overview
        </p>

      </div>

      {/* STATS CARDS */}
      <div className="card-grid">

        <div className="card">
          <h3>Active Pharmacies</h3>
          <div className="card-value">128</div>
        </div>

        <div className="card critical-card">
          <h3>Suspicious Refills</h3>
          <div className="card-value">9</div>
        </div>

        <div className="card warning-card">
          <h3>Doctor Shopping Alerts</h3>
          <div className="card-value">4</div>
        </div>

        <div className="card">
          <h3>Dispenses Today</h3>
          <div className="card-value">942</div>
        </div>

      </div>

      {/* ALERTS */}
      <div className="dashboard-section">

        <div className="section-header">
          <h2>Suspicious Activity Feed</h2>
        </div>

        <div className="alert-list">

          <div className="alert-item critical-alert">

            <div>
              <strong>Potential Doctor Shopping</strong>
              <p>
                Patient received overlapping Ritalin prescriptions
              </p>
            </div>

          </div>

          <div className="alert-item warning-alert">

            <div>
              <strong>Early Refill Attempt</strong>
              <p>
                Refill requested before eligibility date
              </p>
            </div>

          </div>

        </div>

      </div>

    </div>

  );
}

export default AuditorDashboard;