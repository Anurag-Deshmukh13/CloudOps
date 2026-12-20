
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import incidentService from "../services/incidentService";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();

  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const data = await incidentService.getAll({ limit: 50 });
        setIncidents(data.incidents);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load incidents."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();
  }, []);

  const openCount = incidents.filter(
    (item) => item.status === "open"
  ).length;

  const progressCount = incidents.filter(
    (item) => item.status === "in_progress"
  ).length;

  const resolvedCount = incidents.filter(
    (item) => item.status === "resolved"
  ).length;

  const criticalCount = incidents.filter(
    (item) => item.priority === "critical"
  ).length;

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, {user?.name}</p>
        </div>

        <Link to="/incidents/new" className="primary-button">
          + Create Incident
        </Link>
      </header>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <p>Loading incidents...</p>
      ) : (
        <>
          <section className="stats-grid">
            <div className="stat-card">
              <span>Total Incidents</span>
              <h2>{incidents.length}</h2>
            </div>

            <div className="stat-card">
              <span>Open</span>
              <h2>{openCount}</h2>
            </div>

            <div className="stat-card">
              <span>In Progress</span>
              <h2>{progressCount}</h2>
            </div>

            <div className="stat-card">
              <span>Resolved</span>
              <h2>{resolvedCount}</h2>
            </div>

            <div className="stat-card">
              <span>Critical</span>
              <h2>{criticalCount}</h2>
            </div>
          </section>

          <section className="incident-section">
            <h2>Recent Incidents</h2>

            {incidents.length === 0 ? (
              <p>No incidents found. Create your first incident.</p>
            ) : (
              <div className="incident-list">
                {incidents.map((incident) => (
                  <Link
                    to={`/incidents/${incident._id}`}
                    className="incident-row"
                    key={incident._id}
                  >
                    <div>
                      <h3>{incident.title}</h3>
                      <p>{incident.category}</p>
                    </div>

                    <div>
                      <span className={`priority ${incident.priority}`}>
                        {incident.priority}
                      </span>
                    </div>

                    <div>
                      <span className={`status ${incident.status}`}>
                        {incident.status.replace("_", " ")}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default Dashboard;
