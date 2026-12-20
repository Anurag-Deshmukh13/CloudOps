
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import incidentService from "../services/incidentService";
import { useAuth } from "../context/AuthContext";

const IncidentDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [incident, setIncident] = useState(null);
  const [activities, setActivities] = useState([]);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [engineers, setEngineers] = useState([]);
  const [selectedEngineer, setSelectedEngineer] = useState("");

  const fetchDetails = useCallback(async () => {
    try {
      const data = await incidentService.getById(id);
      setIncident(data.incident);
      setActivities(data.activities || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load incident details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    incidentService.getById(id)
      .then((data) => {
        if (cancelled) return;
        setIncident(data.incident);
        setActivities(data.activities || []);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err.response?.data?.message ||
          "Unable to load incident details."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (user?.role !== "admin") return;

    incidentService.getEngineers()
      .then((data) => setEngineers(data.engineers))
      .catch((err) => {
        setError(
          err.response?.data?.message ||
          "Unable to load engineers."
        );
      });
  }, [user]);

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmitting(true);
    setError("");

    try {
      await incidentService.addComment(id, comment);
      setComment("");
      await fetchDetails();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to add comment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedEngineer) {
      setError("Please select an engineer.");
      return;
    }

    try {
      setError("");

      await incidentService.assign(id, selectedEngineer);

      setSelectedEngineer("");
      await fetchDetails();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to assign incident."
      );
    }
  };

  if (loading) return <p>Loading incident...</p>;
  if (!incident) return <p>{error || "Incident not found."}</p>;

  return (
    <div className="details-page">
      <Link to="/dashboard">← Back to Dashboard</Link>

      <div className="details-card">
        <div className="details-heading">
          <div>
            <p>INCIDENT DETAILS</p>
            <h1>{incident.title}</h1>
          </div>
          <span className={`priority ${incident.priority}`}>
            {incident.priority}
          </span>
        </div>

        <p className="incident-description">{incident.description}</p>

        <div className="details-grid">
          <div>
            <strong>Category</strong>
            <p>{incident.category}</p>
          </div>
          <div>
            <strong>Status</strong>
            <p>{incident.status.replace("_", " ")}</p>
          </div>
          <div>
            <strong>Reported By</strong>
            <p>{incident.createdBy?.name || "Unknown"}</p>
          </div>
          <div>
            <strong>Assigned To</strong>
            <p>{incident.assignedTo?.name || "Unassigned"}</p>
          </div>
          <div>
            <strong>Created</strong>
            <p>{new Date(incident.createdAt).toLocaleString()}</p>
          </div>
          <div>
            <strong>Last Updated</strong>
            <p>{new Date(incident.updatedAt).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {user?.role === "admin" && (
        <div className="assignment-card">
          <h3>Assign Incident</h3>

          <select
            value={selectedEngineer}
            onChange={(e) => setSelectedEngineer(e.target.value)}
          >
            <option value="">Select an engineer</option>

            {engineers.map((engineer) => (
              <option key={engineer._id} value={engineer._id}>
                {engineer.name} ({engineer.email})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleAssign}
            disabled={!selectedEngineer}
          >
            Assign Engineer
          </button>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}

      <section className="activity-section">
        <h2>Activity & Comments</h2>

        <form onSubmit={handleComment} className="comment-form">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={`Add a comment as ${user?.name || "user"}...`}
            maxLength={2000}
            rows={3}
            required
          />
          <button type="submit" disabled={submitting || !comment.trim()}>
            {submitting ? "Posting..." : "Add Comment"}
          </button>
        </form>

        <div className="activity-list">
          {activities.length === 0 ? (
            <p>No activity recorded yet.</p>
          ) : (
            activities.map((activity) => (
              <article className="activity-item" key={activity._id}>
                <div className="activity-dot" />
                <div>
                  <strong>{activity.actor?.name || "System"}</strong>
                  <span className="activity-type">
                    {activity.type.replace("_", " ")}
                  </span>
                  <p>{activity.message}</p>
                  <small>
                    {new Date(activity.createdAt).toLocaleString()}
                  </small>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default IncidentDetails;
